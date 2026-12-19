// Chat command parsing and handling.

import {
  announce,
  buildButtonGrid,
  buildNote,
  buildRow,
  primaryButton,
  whisper,
  whisperError,
  whisperWarning,
} from './chat.js';
import {
  API_PLAYER_ID,
  BUILTIN_MARKERS,
  COLOR_ACCENT,
  COMMAND,
  CONFLICTING_GLOBALS,
  DEFAULT_CONFIG,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_LOG_NAME,
  LONG_COMMAND,
  MAX_EXTRA_SHARES,
  MAX_TAGS_LENGTH,
  MAX_XP,
  SETTING_TYPES,
  SHORT_ALIAS,
} from './constants.js';
import { normalizeLocale, t } from './i18n.js';
import { archiveLog, installHandouts } from './journals.js';
import { confirmKill, ignoreKill, noticeDefeat } from './kills.js';
import { showLanguages, showMainMenu, showRoster, showSettings, showStatus } from './menu.js';
import { controllingPlayers, getEarners, isNonEarner } from './roster.js';
import {
  addBonus,
  addToPool,
  endSession,
  pay,
  resetCampaign,
  resetSession,
  setAbsent,
  undoLast,
  validXp,
} from './session.js';
import { readProgress } from './sheets.js';
import { coerceSetting, getCharacterRecord, getConfig, getSession, getState } from './state.js';
import {
  TRACK_SHEET,
  formatTrackPlan,
  levelForXp,
  parseLevelTable,
  parseTrackPlan,
  systemIds,
  xpForNextLevel,
} from './systems.js';
import {
  escapeForChat,
  formatNumber,
  isJumpgate,
  parseStrictInt,
  splitList,
  splitTags,
  toText,
} from './utils.js';

/**
 * Returns the command words this game answers to.
 *
 * @returns {string[]} Commands, the main one first.
 */
export function activeCommands() {
  const list = [COMMAND, LONG_COMMAND, ...getState().aliases];
  if (shortAliasAllowed()) {
    list.push(SHORT_ALIAS);
  }
  return [...new Set(list.map((c) => c.toLowerCase()))];
}

/**
 * Returns true when !xp can be used: no other XP mod that answers to it is installed.
 *
 * @returns {boolean} True when !xp is free.
 */
export function shortAliasAllowed() {
  return CONFLICTING_GLOBALS.every((name) => globalThis[name] === undefined);
}

/**
 * Splits a command line into words, keeping "quoted text" together.
 *
 * @param {string} text Command text.
 * @returns {string[]} Words.
 */
export function tokenize(text) {
  const words = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    words.push(m[1] ?? m[2] ?? m[3]);
  }
  return words;
}

/**
 * Pulls --flags out of a word list.
 *
 * @param {string[]} words Words.
 * @returns {{args: string[], flags: Record<string, string|true>}} Arguments and flags.
 */
export function parseFlags(words) {
  const args = [];
  const flags = {};
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (/^--[a-z]/i.test(w)) {
      const key = w.slice(2).toLowerCase();
      const next = words[i + 1];
      if (['ids', 'xp'].includes(key) && next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      args.push(w);
    }
  }
  return { args, flags };
}

/**
 * Works out the characters a command is for: --ids (character or token IDs), else
 * the selected tokens.
 *
 * @param {object} msg Chat message.
 * @param {object} flags Flags.
 * @returns {object[]} Roll20 characters.
 */
function targetCharacters(msg, flags) {
  const ids = typeof flags.ids === 'string' ? splitList(flags.ids) : [];
  const found = new Map();
  const addFromToken = (token) => {
    const c = token && getObj('character', toText(token.get('represents')));
    if (c) found.set(c.id, c);
  };
  if (ids.length > 0) {
    for (const id of ids) {
      const c = getObj('character', id);
      if (c) found.set(c.id, c);
      else addFromToken(getObj('graphic', id));
    }
  } else {
    for (const sel of msg.selected || []) {
      addFromToken(getObj('graphic', sel._id));
    }
  }
  return [...found.values()];
}

/**
 * Returns the selected tokens (or --ids tokens).
 *
 * @param {object} msg Chat message.
 * @param {object} flags Flags.
 * @returns {object[]} Roll20 graphics.
 */
function targetTokens(msg, flags) {
  const ids =
    typeof flags.ids === 'string' ? splitList(flags.ids) : (msg.selected || []).map((s) => s._id);
  return ids.map((id) => getObj('graphic', id)).filter(Boolean);
}

/**
 * Re-shows the card a button came from.
 *
 * @param {string} who GM to whisper.
 * @param {object} flags Flags.
 * @returns {void}
 */
function reshow(who, flags) {
  if (flags.menu) showMainMenu(who);
  if (flags.roster) showRoster(who);
  if (flags.settings) showSettings(who);
}

/**
 * Validates a setting value. Returns undefined when it cannot be used.
 *
 * @param {string} key Setting name.
 * @param {*} value Value (already coerced to the setting's type).
 * @returns {*} Value to store, or undefined.
 */
export function validateSetting(key, value) {
  if (value === undefined || value === null) return undefined;
  const type = SETTING_TYPES[key];
  if (Array.isArray(type)) {
    return type.find((v) => String(v).toLowerCase() === String(value).toLowerCase());
  }
  const check = SETTING_VALIDATORS[type];
  return check ? check(value) : value;
}

// How each kind of setting is checked: each returns the value to store, or undefined.
const SETTING_VALIDATORS = {
  locale: (value) => normalizeLocale(value) || undefined,
  boolean: (value) => (typeof value === 'boolean' ? value : undefined),
  system: (value) => (systemIds().includes(String(value)) ? String(value) : undefined),
  share: (value) => {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 1 ? n : undefined;
  },
  count: (value) => {
    const n = Number(value);
    return Number.isInteger(n) && n >= 0 && n <= MAX_EXTRA_SHARES ? n : undefined;
  },
  marker: (value) => resolveMarker(value),
  track: (value) => {
    const text = toText(value).toLowerCase();
    if (text === TRACK_SHEET) return TRACK_SHEET;
    const plan = parseTrackPlan(text);
    return plan ? formatTrackPlan(plan) : undefined;
  },
  levels: (value) => {
    const text = toText(value);
    return text === '' || parseLevelTable(text) ? text : undefined;
  },
  tags: (value) => {
    const text = toText(value);
    return text.length <= MAX_TAGS_LENGTH ? splitTags(text).join(', ') : undefined;
  },
  field: (value) => {
    const text = toText(value);
    return /^[\w\-.,\s]{0,120}$/.test(text) ? splitList(text).join(',') : undefined;
  },
};

/**
 * Turns a marker name or tag into the tag Roll20 stores (custom markers are "Name::id").
 *
 * @param {*} raw Marker name or tag.
 * @returns {string|undefined} Tag, or undefined when unknown.
 */
function resolveMarker(raw) {
  const text = toText(raw).replace(/^status_/, '');
  if (!text) return undefined;
  if (BUILTIN_MARKERS.includes(text.toLowerCase())) return text.toLowerCase();
  let custom = [];
  try {
    custom = JSON.parse(
      Campaign().get('_token_markers') || Campaign().get('token_markers') || '[]'
    );
  } catch {
    custom = [];
  }
  const lower = text.toLowerCase();
  const found = custom.find(
    (m) =>
      toText(m.tag) === text ||
      toText(m.name).toLowerCase() === lower ||
      toText(m.tag).split('::')[0].toLowerCase() === lower
  );
  return found ? toText(found.tag) : undefined;
}

/**
 * Handles `set <setting> <value>`.
 *
 * @param {string} who GM.
 * @param {string[]} args Arguments.
 * @returns {boolean} True when a setting changed.
 */
function handleSet(who, args) {
  const lang = getConfig().language;
  const key = Object.keys(DEFAULT_CONFIG).find(
    (k) => k.toLowerCase() === toText(args[0]).toLowerCase()
  );
  if (!key) {
    whisperError(
      who,
      t('errors.unknownSetting', lang, { name: toText(args[0]) }),
      t('errors.settingsHint', lang)
    );
    return false;
  }
  const raw = args.slice(1).join(' ');
  const value = validateSetting(key, coerceSetting(key, raw));
  if (value === undefined) {
    whisperError(
      who,
      t('errors.badValue', lang, { name: key, value: raw }),
      t(`settings.${key}.desc`, lang)
    );
    return false;
  }
  getConfig()[key] = value;
  if (key === 'language') {
    installHandouts();
  }
  return true;
}

/**
 * Shows each party member's sheet XP and level.
 *
 * @param {string} who GM.
 * @returns {Promise<void>}
 */
async function showXp(who) {
  const lang = getConfig().language;
  const lines = [];
  const roster = getEarners();
  if (roster.length === 0) {
    lines.push(buildNote(escapeForChat(t('menu.noParty', lang))));
  }
  for (const c of roster) {
    const p = await readProgress(c);
    const level = p.level ?? levelForXp(p.profile.levels, p.xp ?? 0);
    const next = p.next ?? (level ? xpForNextLevel(p.profile.levels, level) : null);
    const parts = [
      p.xp === null ? t('show.noXp', lang) : `${formatNumber(p.xp)} XP`,
      level ? t('menu.levelTag', lang, { level }) : '',
      next ? t('show.next', lang, { xp: formatNumber(next) }) : '',
    ].filter(Boolean);
    lines.push(buildRow(c.get('name'), escapeForChat(parts.join(' • '))));
  }
  whisper(who, t('titles.partyXp', lang), lines);
}

/**
 * Shows the short help card.
 *
 * @param {string} who GM.
 * @returns {void}
 */
function showHelp(who) {
  const lang = getConfig().language;
  const rows = [
    ['', 'menu'],
    ['add <xp> [reason]', 'add'],
    ['bonus <xp> [--ids]', 'bonus'],
    ['give <xp> [--ids]', 'give'],
    ['kill [--xp n]', 'kill'],
    ['absent | present [--ids]', 'absent'],
    ['noxp | earn [--ids]', 'noxp'],
    ['end', 'end'],
    ['undo', 'undo'],
    ['show', 'show'],
    ['roster', 'roster'],
    ['party add | remove', 'party'],
    ['settings', 'settings'],
    ['set <setting> <value>', 'set'],
    ['status', 'status'],
    ['help', 'help'],
  ].map(([cmd, key]) =>
    buildRow(`${COMMAND} ${cmd}`.trim(), escapeForChat(t(`help.${key}`, lang)))
  );
  rows.push(
    buildNote(
      escapeForChat(t('help.handouts', lang, { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME }))
    )
  );
  whisper(who, t('titles.help', lang), rows);
}

/**
 * Handles a chat message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function handleInput(msg) {
  if (msg.type !== 'api') return;
  const words = tokenize(toText(msg.content));
  const head = toText(words.shift()).toLowerCase();
  if (!activeCommands().includes(head)) return;
  const fromApi = msg.playerid === API_PLAYER_ID;
  if (!fromApi && !playerIsGM(msg.playerid)) {
    whisperError(msg.playerid, t('errors.gmOnly', getConfig().language));
    return;
  }
  const who = fromApi ? null : msg.playerid;
  void run(msg, who, words).catch((err) => {
    log(`LazyExperience ERROR: ${err?.stack || err}`);
    whisperError(
      who,
      t('errors.failed', getConfig().language, { message: err?.message || String(err) })
    );
  });
}

/**
 * Re-shows the Party card after a change, or the card the button came from.
 *
 * @param {string|null} who GM.
 * @param {object} flags Flags.
 * @returns {void}
 */
function reshowRoster(who, flags) {
  reshow(who, flags.roster || flags.menu ? flags : { roster: true });
}

/**
 * Reads the XP amount at the front of the arguments, telling the GM when it is not
 * a whole number.
 *
 * @param {object} ctx Command context.
 * @returns {number|null} XP, or null when invalid.
 */
function takeXp(ctx) {
  return checkXp(ctx.who, ctx.args.shift(), true);
}

/**
 * Checks an XP amount typed by the GM, telling them when it cannot be used.
 *
 * @param {string|null} who GM.
 * @param {*} raw What was typed.
 * @param {boolean} [allowNegative=false] Accept amounts below 0.
 * @returns {number|null} XP, or null when refused.
 */
function checkXp(who, raw, allowNegative = false) {
  const lang = getConfig().language;
  const typed = parseStrictInt(raw);
  const xp = validXp(typed, allowNegative);
  if (xp === null) {
    const tooHigh = typed !== null && Math.abs(typed) > MAX_XP && (typed > 0 || allowNegative);
    const text = tooHigh
      ? t('errors.xpTooHigh', lang, { max: formatNumber(MAX_XP) })
      : t('errors.badXp', lang);
    whisperError(who, text);
  }
  return xp;
}

/**
 * Returns the characters a command is for, telling the GM when there are none.
 *
 * @param {object} ctx Command context.
 * @returns {object[]} Roll20 characters (empty when none).
 */
function takeCharacters(ctx) {
  const chars = targetCharacters(ctx.msg, ctx.flags);
  if (chars.length === 0) whisperError(ctx.who, t('errors.noCharacters', ctx.lang));
  return chars;
}

/**
 * Returns the characters a command for XP is for, leaving out non-earners (and
 * telling the GM about them).
 *
 * @param {object} ctx Command context.
 * @param {object[]} [chars] Characters (defaults to the command's targets).
 * @returns {object[]} Characters who earn XP (empty when none).
 */
function takeEarners(ctx, chars = takeCharacters(ctx)) {
  const skipped = chars.filter((c) => isNonEarner(c.id));
  if (skipped.length > 0) {
    whisperWarning(ctx.who, t('messages.nonEarnersSkipped', ctx.lang, { names: namesOf(skipped) }));
  }
  return chars.filter((c) => !isNonEarner(c.id));
}

/**
 * Joins character names for a message.
 *
 * @param {object[]} chars Roll20 characters.
 * @returns {string} Names.
 */
function namesOf(chars) {
  return chars.map((c) => c.get('name')).join(', ');
}

/**
 * `lang [code]`: the language picker, or a new language.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdLanguage({ who, args }) {
  if (!args[0]) {
    showLanguages(who);
    return;
  }
  if (handleSet(who, ['language', args[0]])) showSettings(who);
}

/**
 * `set <setting> <value>`.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdSet({ who, args, flags }) {
  if (!handleSet(who, args)) return;
  if (!flags.settings) {
    const lang = getConfig().language;
    whisper(who, t('titles.settings', lang), escapeForChat(t('messages.saved', lang)));
  }
  reshow(who, flags);
}

/**
 * `journal`: rebuilds the handouts.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdJournal({ who, lang }) {
  installHandouts();
  whisper(who, t('titles.help', lang), escapeForChat(t('messages.handouts', lang)));
}

/**
 * `log`: links to the Session Log handout.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdLog({ who, lang }) {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_LOG_NAME })[0];
  const body = handout
    ? `<a href="http://journal.roll20.net/handout/${handout.id}" style="color:${COLOR_ACCENT}">${escapeForChat(HANDOUT_LOG_NAME)}</a>`
    : escapeForChat(t('messages.noLog', lang));
  whisper(who, t('titles.log', lang), body);
}

/**
 * `add <xp> [reason]`, and 0.1's `add session <xp>` and `add <characterid> <xp>`.
 *
 * @param {object} ctx Command context.
 * @returns {Promise<void>}
 */
async function cmdAdd(ctx) {
  const { who, args, flags, lang, config } = ctx;
  if (toText(args[0]).toLowerCase() === 'session') args.shift();
  const character = getObj('character', toText(args[0]));
  if (character) {
    args.shift();
    await addLegacyBonus(ctx, character);
    return;
  }
  const xp = takeXp(ctx);
  if (xp === null) return;
  await addToPool(xp, args.join(' ').trim());
  if (config.payout === 'end' && !flags.menu) {
    whisper(
      who,
      t('titles.pool', lang),
      escapeForChat(t('messages.poolAdded', lang, { xp: formatNumber(xp) }))
    );
  }
  reshow(who, flags);
}

/**
 * 0.1's `add <characterid> <xp>`: bonus XP for one character.
 *
 * @param {object} ctx Command context.
 * @param {object} character Roll20 character.
 * @returns {Promise<void>}
 */
async function addLegacyBonus(ctx, character) {
  const { who, args, flags, lang, config } = ctx;
  const xp = takeXp(ctx);
  if (xp === null || takeEarners(ctx, [character]).length === 0) return;
  await addBonus([character.id], xp, args.join(' '));
  if (config.payout === 'end') {
    whisper(
      who,
      t('titles.bonus', lang),
      escapeForChat(
        t('messages.bonusAdded', lang, { xp: formatNumber(xp), names: character.get('name') })
      )
    );
  }
  reshow(who, flags);
}

/**
 * `bonus <xp> [reason]`: bonus XP for the selected characters.
 *
 * @param {object} ctx Command context.
 * @returns {Promise<void>}
 */
async function cmdBonus(ctx) {
  const { who, args, flags, lang, config } = ctx;
  const xp = takeXp(ctx);
  if (xp === null) return;
  const chars = takeEarners(ctx);
  if (chars.length === 0) return;
  await addBonus(
    chars.map((c) => c.id),
    xp,
    args.join(' ').trim()
  );
  if (config.payout === 'end' && !flags.menu) {
    whisper(
      who,
      t('titles.bonus', lang),
      escapeForChat(t('messages.bonusAdded', lang, { xp: formatNumber(xp), names: namesOf(chars) }))
    );
  }
  reshow(who, flags);
}

/**
 * `give <xp> [reason]`: pays the selected characters now.
 *
 * @param {object} ctx Command context.
 * @returns {Promise<void>}
 */
async function cmdGive(ctx) {
  const { who, args, flags, lang, config } = ctx;
  const xp = takeXp(ctx);
  if (xp === null) return;
  const chars = takeEarners(ctx);
  if (chars.length === 0) return;
  const reason = args.join(' ').trim();
  const results = await pay(chars.map((c) => ({ id: c.id, xp })));
  const names = `<strong>${results.map((r) => escapeForChat(r.name)).join(', ')}</strong>`;
  const lines = [`<div>${t('instant.bonus', lang, { names, xp: formatNumber(xp) })}</div>`];
  if (reason) lines.push(buildNote(escapeForChat(reason)));
  announce(
    config.announce,
    chars.flatMap((c) => controllingPlayers(c)),
    t('titles.xpAwarded', lang),
    lines
  );
  reshow(who, flags);
}

/**
 * `absent` and `present`.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdAbsent(ctx) {
  const { who, flags, lang, sub } = ctx;
  const chars = takeCharacters(ctx);
  if (chars.length === 0) return;
  setAbsent(
    chars.map((c) => c.id),
    sub === 'absent'
  );
  if (!flags.menu && !flags.roster) {
    whisper(
      who,
      t('titles.roster', lang),
      escapeForChat(t(`messages.${sub}`, lang, { names: namesOf(chars) }))
    );
  }
  reshow(who, flags);
}

/**
 * `noxp` and `earn`: marks party members that gain no XP (familiars, pets, steeds,
 * followers), or that earn XP again.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdNonEarner(ctx) {
  const { who, flags, lang, sub } = ctx;
  const chars = takeCharacters(ctx);
  if (chars.length === 0) return;
  for (const c of chars) getCharacterRecord(c.id).nonEarner = sub === 'noxp';
  if (!flags.menu && !flags.roster) {
    whisper(
      who,
      t('titles.roster', lang),
      escapeForChat(t(`messages.nonEarner.${sub}`, lang, { names: namesOf(chars) }))
    );
  }
  reshow(who, flags);
}

/**
 * `share <n>`: a character's own share.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdShare(ctx) {
  const { who, args, flags, lang } = ctx;
  // A decimal comma (0,5) as many languages write it, as well as 0.5
  const text = toText(args[0]).replace(',', '.');
  const share = Number(text.replace('%', '')) / (text.endsWith('%') ? 100 : 1);
  if (!Number.isFinite(share) || share < 0 || share > 10) {
    whisperError(who, t('errors.badShare', lang));
    return;
  }
  const chars = takeCharacters(ctx);
  for (const c of chars) getCharacterRecord(c.id).share = share;
  if (chars.length > 0) reshowRoster(who, flags);
}

/**
 * `exclude` and `include`.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdExclude(ctx) {
  const { who, flags, sub, config } = ctx;
  const chars = takeCharacters(ctx);
  for (const c of chars) {
    const rec = getCharacterRecord(c.id);
    rec.excluded = sub === 'exclude';
    if (sub === 'include' && config.roster === 'manual') rec.member = true;
  }
  if (chars.length > 0) reshowRoster(who, flags);
}

/**
 * `undo`: takes back the latest award, unless it has been paid.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdUndo({ who, flags, lang }) {
  const award = undoLast();
  const nothingKey = award ? 'messages.nothingToUndoInstant' : 'messages.nothingToUndo';
  const text = award?.undone
    ? t('messages.undone', lang, {
        xp: formatNumber(award.xp),
        reason: award.reason || t(`awardKinds.${award.kind}`, lang),
      })
    : t(nothingKey, lang);
  whisper(who, t('titles.undo', lang), escapeForChat(text));
  reshow(who, flags);
}

/**
 * `end [yes|no]`: ends the session (the End Session query answers yes or no).
 *
 * @param {object} ctx Command context.
 * @returns {Promise<void>}
 */
async function cmdEnd({ args }) {
  if (toText(args[0]).toLowerCase() === 'no') return;
  await endSession();
}

/**
 * Clears the session XP without paying it, and says so.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function clearSession({ who, lang }) {
  resetSession();
  whisper(who, t('titles.pool', lang), escapeForChat(t('messages.sessionReset', lang)));
}

/**
 * 0.1's `resetxp`.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdResetXp(ctx) {
  clearSession(ctx);
  reshow(ctx.who, ctx.flags.menu ? ctx.flags : { menu: true });
}

/**
 * `reset campaign`: asks first, then `reset campaign yes` goes back to session 1.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdResetCampaign({ who, lang, args }) {
  const title = t('buttons.newCampaign', lang);
  if (toText(args[1]).toLowerCase() !== 'yes') {
    whisper(who, title, [
      `<div>${escapeForChat(t('messages.campaignConfirm', lang))}</div>`,
      buildButtonGrid([primaryButton(title, `${COMMAND} reset campaign yes`)], 1),
    ]);
    return;
  }
  const name = archiveLog();
  resetCampaign();
  const lines = [`<div>${escapeForChat(t('messages.campaignReset', lang))}</div>`];
  if (name) {
    lines.push(buildNote(escapeForChat(t('messages.campaignLogKept', lang, { name }))));
  }
  whisper(who, title, lines);
}

/**
 * `reset session`, `reset campaign`, and 0.1's `reset` (the settings). Any other
 * word is refused, so a typing mistake does not reset the settings.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function cmdReset(ctx) {
  const what = toText(ctx.args[0]).toLowerCase();
  if (what === 'session') {
    clearSession(ctx);
    return;
  }
  if (what === 'campaign') {
    cmdResetCampaign(ctx);
    return;
  }
  if (what) {
    whisperError(
      ctx.who,
      t('errors.unknownCommand', ctx.lang, { name: `reset ${what}` }),
      t('errors.helpHint', ctx.lang, { command: COMMAND })
    );
    return;
  }
  getState().config = { ...DEFAULT_CONFIG, language: ctx.config.language };
  installHandouts();
  showSettings(ctx.who);
}

// Subcommands and their handlers. Each handler gets the command context.
const SUBCOMMANDS = {
  '': ({ who }) => showMainMenu(who),
  menu: ({ who }) => showMainMenu(who),
  help: ({ who }) => showHelp(who),
  config: ({ who }) => showSettings(who),
  settings: ({ who }) => showSettings(who),
  status: ({ who }) => showStatus(who, activeCommands().slice(1)),
  lang: cmdLanguage,
  language: cmdLanguage,
  set: cmdSet,
  roster: ({ who }) => showRoster(who),
  refresh: ({ who }) => showRoster(who),
  refreshcharacters: ({ who }) => showRoster(who),
  show: ({ who }) => showXp(who),
  journal: cmdJournal,
  log: cmdLog,
  add: cmdAdd,
  bonus: cmdBonus,
  give: cmdGive,
  absent: cmdAbsent,
  present: cmdAbsent,
  noxp: cmdNonEarner,
  earn: cmdNonEarner,
  share: cmdShare,
  exclude: cmdExclude,
  include: cmdExclude,
  party: ({ msg, who, args, flags }) => handleParty(msg, who, args, flags),
  kill: ({ msg, who, args, flags }) => handleKill(msg, who, args, flags),
  undo: cmdUndo,
  end: cmdEnd,
  resetxp: cmdResetXp,
  reset: cmdReset,
};

/**
 * Runs a subcommand.
 *
 * @param {object} msg Chat message.
 * @param {string|null} who GM to answer.
 * @param {string[]} words Words after the command.
 * @returns {Promise<void>}
 */
async function run(msg, who, words) {
  const config = getConfig();
  const lang = config.language;
  const { args, flags } = parseFlags(words);
  const sub = toText(args.shift()).toLowerCase();
  const handler = Object.hasOwn(SUBCOMMANDS, sub) ? SUBCOMMANDS[sub] : null;
  if (!handler) {
    whisperError(
      who,
      t('errors.unknownCommand', lang, { name: sub }),
      t('errors.helpHint', lang, { command: COMMAND })
    );
    return;
  }
  await handler({ msg, who, args, flags, sub, config, lang });
}

/**
 * Handles `party add|remove`, which ticks Roll20's own Party Member box.
 *
 * @param {object} msg Chat message.
 * @param {string|null} who GM.
 * @param {string[]} args Arguments.
 * @param {object} flags Flags.
 * @returns {Promise<void>}
 */
async function handleParty(msg, who, args, flags) {
  const lang = getConfig().language;
  const action = toText(args[0]).toLowerCase();
  if (!['add', 'remove'].includes(action)) {
    showRoster(who);
    return;
  }
  const chars = targetCharacters(msg, flags);
  if (chars.length === 0) return whisperError(who, t('errors.noCharacters', lang));
  for (const c of chars) {
    c.set('inParty', action === 'add');
    const rec = getCharacterRecord(c.id);
    rec.member = action === 'add';
    if (action === 'add') rec.excluded = false;
  }
  if (!isJumpgate()) whisperWarning(who, t('warnings.partyLegacy', lang));
  if (!flags.roster)
    whisper(
      who,
      t('titles.roster', lang),
      escapeForChat(
        t(`messages.party.${action}`, lang, { names: chars.map((c) => c.get('name')).join(', ') })
      )
    );
  reshow(who, flags);
}

/**
 * Tells the GM what became of a defeat after a prompt's button.
 *
 * @param {string|null} who GM.
 * @param {string} tokenId Token ID.
 * @param {string|false} message Message key, or false when nothing could be done.
 * @returns {void}
 */
function reportKill(who, tokenId, message) {
  const lang = getConfig().language;
  if (!message) {
    whisperWarning(who, t('messages.killGone', lang));
    return;
  }
  const { name, xp } = getSession().kills[toText(tokenId)];
  whisper(
    who,
    t('titles.defeated', lang),
    escapeForChat(t(`messages.${message}`, lang, { name, xp: formatNumber(xp) }))
  );
}

/**
 * Handles `kill`, `kill confirm <token> [xp]` and `kill ignore <token>`.
 *
 * @param {object} msg Chat message.
 * @param {string|null} who GM.
 * @param {string[]} args Arguments.
 * @param {object} flags Flags.
 * @returns {Promise<void>}
 */
async function handleKill(msg, who, args, flags) {
  const config = getConfig();
  const lang = config.language;
  const action = toText(args[0]).toLowerCase();
  if (action === 'confirm') {
    const xp = args[2] === undefined ? undefined : checkXp(who, args[2]);
    if (xp === null) return;
    reportKill(who, args[1], confirmKill(toText(args[1]), xp) && 'killAdded');
    return;
  }
  if (action === 'ignore') {
    reportKill(who, args[1], ignoreKill(toText(args[1])) && 'killIgnored');
    return;
  }
  const tokens = targetTokens(msg, flags);
  if (tokens.length === 0) return whisperError(who, t('errors.noTokens', lang));
  const xp = flags.xp === undefined ? null : checkXp(who, flags.xp);
  if (flags.xp !== undefined && xp === null) return;
  const outcomes = [];
  for (const token of tokens) {
    const result = await noticeDefeat(token, { xp, manual: true });
    const name = escapeForChat(toText(token.get('name')) || '?');
    const outcome = escapeForChat(t('kills.result.' + result, lang));
    outcomes.push(`${name}: ${outcome}`);
  }
  whisper(who, t('titles.defeated', lang), outcomes.map((o) => `<div>${o}</div>`).join(''));
  reshow(who, flags);
}
