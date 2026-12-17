// Chat commands: !blood and its subcommands.

import { whisper, whisperError } from './chat.js';
import {
  AMOUNT_FIELDS,
  AMOUNT_NAMES,
  API_PLAYER_ID,
  COMMAND,
  DEFAULT_SETTINGS,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  IMAGE_SLOTS,
  MAX_LEVELS,
} from './constants.js';
import { clearBlood, enforceCap, resurface, sweepLifetime, undoLast } from './decals.js';
import { t } from './i18n.js';
import { addExtraImage, removeExtraImage, resetImages } from './images.js';
import { installHandouts } from './journals.js';
import {
  colourLabel,
  describeValue,
  pageOf,
  showAmounts,
  showHelp,
  showImages,
  showLevels,
  showMenu,
  showSettings,
  showStatus,
} from './menu.js';
import { ruleKey } from './rules.js';
import {
  checkAmount,
  checkLevel,
  cleanLevels,
  defaultAmounts,
  defaultLevels,
  getLang,
  getSettings,
  getState,
  setImage,
  setPageOff,
  setPageOn,
  setRule,
  setSetting,
} from './state.js';
import { poolAt, spatterAt, trailAlong } from './triggers.js';
import { escapeForChat, isToken, parseBoolean, parseColour, toNumber, toText } from './utils.js';

/**
 * Splits a command line into words, keeping --flags apart.
 *
 * @param {string} content Message text.
 * @returns {{command: string, words: string[], flags: Record<string, string|true>}} Parts.
 */
export function parseCommand(content) {
  const parts = toText(content).split(/\s+/);
  const command = (parts.shift() || '').toLowerCase();
  const words = [];
  const flags = {};
  for (let i = 0; i < parts.length; i += 1) {
    const p = parts[i];
    if (p.startsWith('--')) {
      const name = p.slice(2).toLowerCase();
      if (name === 'ids' && parts[i + 1] && !parts[i + 1].startsWith('--')) {
        flags.ids = parts[i + 1];
        i += 1;
      } else {
        flags[name] = true;
      }
    } else if (p) {
      words.push(p);
    }
  }
  return { command, words, flags };
}

/**
 * Returns the graphics a command works on: --ids, else the selection.
 *
 * @param {object} msg Chat message.
 * @param {object} flags Parsed flags.
 * @returns {object[]} Roll20 graphics.
 */
function targets(msg, flags) {
  if (typeof flags.ids === 'string') {
    return flags.ids
      .split(',')
      .map((id) => getObj('graphic', id.trim()))
      .filter(Boolean);
  }
  return (msg.selected || [])
    .filter((s) => s._type === 'graphic')
    .map((s) => getObj('graphic', s._id))
    .filter(Boolean);
}

/**
 * Names the characters (or tokens) a rule was set for.
 *
 * @param {object[]} tokens Roll20 graphics.
 * @param {string} lang Locale.
 * @returns {string} Names, separated by commas.
 */
function ruleNames(tokens, lang) {
  const names = new Set();
  for (const token of tokens) {
    const character = getObj('character', toText(token.get('represents')));
    names.add(
      toText(character ? character.get('name') : token.get('name')) || t('status.unnamed', lang)
    );
  }
  return [...names].join(', ');
}

/**
 * Builds a failed result.
 *
 * @param {string} lang Locale.
 * @param {string} key Text key.
 * @param {object} [vars] Values for the text.
 * @returns {{ok: boolean, text: string}} Result.
 */
function failed(lang, key, vars) {
  return { ok: false, text: t(key, lang, vars) };
}

/**
 * Describes a level that was added or changed.
 *
 * @param {string} key Text key.
 * @param {{percent: number, amount: string}} level Level.
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Result.
 */
function levelDone(key, level, lang) {
  return {
    ok: true,
    text: t(key, lang, { percent: level.percent, amount: t(`amounts.${level.amount}`, lang) }),
  };
}

/**
 * Handles `!blood level add [percent] [amount]`.
 *
 * @param {string[]} words Words after "level".
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Result.
 */
function addLevel(words, lang) {
  const s = getState();
  if (s.levels.length >= MAX_LEVELS) {
    return failed(lang, 'errors.levelsFull', { max: MAX_LEVELS });
  }
  const lowest = s.levels.at(-1);
  const level = checkLevel(
    words[1] ?? Math.max(1, Math.floor(lowest.percent / 2)),
    words[2] ?? 'heavy'
  );
  if (!level) {
    return failed(lang, 'errors.badLevel');
  }
  if (s.levels.some((l) => l.percent === level.percent)) {
    return failed(lang, 'errors.levelExists', { percent: level.percent });
  }
  s.levels = cleanLevels([...s.levels, level]);
  return levelDone('messages.levelAdded', level, lang);
}

/**
 * Handles `!blood level remove <n>`.
 *
 * @param {string[]} words Words after "level".
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Result.
 */
function removeLevel(words, lang) {
  const s = getState();
  const n = toNumber(words[1]);
  if (!Number.isInteger(n) || n < 1 || n > s.levels.length) {
    return failed(lang, 'errors.noSuchLevel', { n: toText(words[1]) });
  }
  if (s.levels.length === 1) {
    return failed(lang, 'errors.lastLevel');
  }
  s.levels.splice(n - 1, 1);
  return { ok: true, text: t('messages.levelRemoved', lang, { n }) };
}

/**
 * Handles `!blood level <n> <percent> <amount>`.
 *
 * @param {string[]} words Words after "level".
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Result.
 */
function setLevel(words, lang) {
  const s = getState();
  const sub = toText(words[0]).toLowerCase();
  const n = toNumber(sub);
  if (!Number.isInteger(n) || n < 1 || n > s.levels.length) {
    return failed(lang, 'errors.noSuchLevel', { n: sub });
  }
  const level = checkLevel(words[1], words[2]);
  if (!level) {
    return failed(lang, 'errors.badLevel');
  }
  if (s.levels.some((l, i) => i !== n - 1 && l.percent === level.percent)) {
    return failed(lang, 'errors.levelExists', { percent: level.percent });
  }
  s.levels[n - 1] = level;
  s.levels = cleanLevels(s.levels);
  return levelDone('messages.levelSet', level, lang);
}

/**
 * Handles `!blood level …`.
 *
 * @param {string[]} words Words after "level".
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Whether it worked, and what to say.
 */
function changeLevels(words, lang) {
  const sub = toText(words[0]).toLowerCase();
  if (sub === 'reset') {
    getState().levels = defaultLevels();
    return { ok: true, text: t('messages.levelsReset', lang) };
  }
  if (sub === 'add') {
    return addLevel(words, lang);
  }
  if (sub === 'remove') {
    return removeLevel(words, lang);
  }
  return setLevel(words, lang);
}

/**
 * Handles `!blood amount …`.
 *
 * @param {string[]} words Words after "amount".
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Whether it worked, and what to say.
 */
function changeAmounts(words, lang) {
  const s = getState();
  const name = toText(words[0]).toLowerCase();
  if (name === 'reset') {
    s.amounts = defaultAmounts();
    return { ok: true, text: t('messages.amountsReset', lang) };
  }
  if (!AMOUNT_NAMES.includes(name)) {
    return { ok: false, text: t('errors.badAmountName', lang, { name: toText(words[0]) }) };
  }
  const field = toText(words[1]).toLowerCase();
  // One field (`amount light size 75`), or all five in order.
  const proposed = AMOUNT_FIELDS.includes(field)
    ? { ...s.amounts[name], [field]: words[2] }
    : Object.fromEntries(AMOUNT_FIELDS.map((f, i) => [f, words[i + 1]]));
  const amount = checkAmount(proposed);
  if (!amount) {
    return { ok: false, text: t('errors.badAmount', lang) };
  }
  s.amounts[name] = amount;
  return {
    ok: true,
    text: t('messages.amountSet', lang, { name: t(`amounts.${name}`, lang), ...amount }),
  };
}

/**
 * Handles `!blood image set <slot> [address | default | off]`.
 *
 * @param {string[]} words Words after "image".
 * @param {object[]} selected Selected graphics.
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Result.
 */
function setImageSlot(words, selected, lang) {
  const slot = toText(words[1]).toLowerCase();
  if (!IMAGE_SLOTS.includes(slot)) {
    return failed(lang, 'errors.badSlot', { slot: toText(words[1]) });
  }
  // No address: take the image of the selected graphic.
  let value = toText(words[2]);
  if (!value) {
    if (selected.length !== 1) {
      return failed(lang, 'errors.selectOneImage');
    }
    value = toText(selected[0].get('imgsrc'));
  }
  if (!setImage(slot, value)) {
    return failed(lang, 'errors.badAddress');
  }
  getState().notices.noImages = false;
  const key = { default: 'imageDefault', off: 'imageOff' }[value.toLowerCase()] || 'imageSet';
  return { ok: true, text: t(`messages.${key}`, lang, { slot }) };
}

/**
 * Handles `!blood image add <spatter | pool> [address]`.
 *
 * @param {string} kind 'spatter' or 'pool'.
 * @param {string[]} words Words after "image".
 * @param {object[]} selected Selected graphics.
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Result.
 */
function addImages(kind, words, selected, lang) {
  const addresses = words[2] ? [words[2]] : selected.map((g) => g.get('imgsrc'));
  if (!addresses.length) {
    return failed(lang, 'errors.selectImages');
  }
  const results = addresses.map((a) => addExtraImage(kind, a));
  const added = results.filter((r) => r === 'added').length;
  if (!added) {
    if (results.includes('bad')) {
      return failed(lang, 'errors.badAddress');
    }
    return failed(lang, results.includes('full') ? 'errors.imagesFull' : 'errors.imageDuplicate');
  }
  getState().notices.noImages = false;
  return { ok: true, text: t('messages.imagesAdded', lang, { count: added }) };
}

/**
 * Handles `!blood image …`.
 *
 * @param {string[]} words Words after "image".
 * @param {object[]} selected Selected graphics.
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}|null} What to say; null when only the card is wanted.
 */
function changeImages(words, selected, lang) {
  const sub = toText(words[0]).toLowerCase();
  if (sub === '' || sub === 'list') {
    return null;
  }
  if (sub === 'reset') {
    resetImages();
    getState().notices.noImages = false;
    return { ok: true, text: t('messages.imagesReset', lang) };
  }
  if (sub === 'set') {
    return setImageSlot(words, selected, lang);
  }
  if (sub !== 'add' && sub !== 'remove') {
    return failed(lang, 'errors.unknownCommand', { command: `image ${sub}` });
  }
  const kind = toText(words[1]).toLowerCase();
  if (kind !== 'spatter' && kind !== 'pool') {
    return failed(lang, 'errors.badKind');
  }
  if (sub === 'add') {
    return addImages(kind, words, selected, lang);
  }
  if (!removeExtraImage(kind, toNumber(words[2]))) {
    return failed(lang, 'errors.noSuchImage', { n: toText(words[2]) });
  }
  return { ok: true, text: t('messages.imageRemoved', lang) };
}

/**
 * Changes a setting from chat.
 *
 * @param {string} rawKey Setting name as typed.
 * @param {string} rawValue Value as typed.
 * @returns {{ok: boolean, text: string, key?: string}} Whether it worked, and what to say.
 */
function changeSetting(rawKey, rawValue) {
  const lang = getLang();
  const key = Object.keys(DEFAULT_SETTINGS).find(
    (k) => k.toLowerCase() === toText(rawKey).toLowerCase()
  );
  if (!key) {
    return { ok: false, text: t('errors.unknownSetting', lang, { setting: rawKey }) };
  }
  if (!setSetting(key, rawValue)) {
    return {
      ok: false,
      text: t('errors.settingRejected', lang, { setting: key, value: rawValue }),
    };
  }
  const newLang = getLang();
  return {
    ok: true,
    key,
    text: t('messages.settingChanged', newLang, {
      setting: t(`settings.${key}`, newLang),
      value: describeValue(key, getSettings()[key], newLang),
    }),
  };
}

/**
 * @typedef {object} Context
 * @property {string} playerId Who sent the command.
 * @property {string|null} replyTo Who gets the reply (null for the GMs).
 * @property {boolean} fromMod True when another Mod sent the command.
 * @property {string} lang Locale.
 * @property {string[]} words Words after the sub-command.
 * @property {object} flags --flags.
 * @property {object[]} selected Selected (or --ids) graphics.
 * @property {object[]} tokens The tokens among them.
 * @property {string} pageId The page the command is for.
 * @property {(text: string, title?: string) => void} say Sends a reply.
 * @property {(text: string) => void} fail Sends an error.
 * @property {() => boolean} needTokens Says so and returns false when no token is selected.
 * @property {(result: object, card: Function, title: string) => void} report Shows a result.
 */

/**
 * Shows the menu again after a switch, unless another Mod sent the command.
 *
 * @param {Context} ctx Context.
 * @returns {void}
 */
function menuAfterSwitch(ctx) {
  if (!ctx.fromMod) {
    showMenu(ctx.playerId);
  }
}

/**
 * `!blood on` and `!blood off`.
 *
 * @param {Context} ctx Context.
 * @param {boolean} on True for on.
 * @returns {void}
 */
function switchBlood(ctx, on) {
  getSettings().enabled = on;
  menuAfterSwitch(ctx);
}

/**
 * `!blood page on | off`.
 *
 * @param {Context} ctx Context.
 * @returns {void}
 */
function switchPage(ctx) {
  const on = parseBoolean(ctx.words[0]);
  if (on === null) {
    ctx.fail(t('errors.onOrOff', ctx.lang));
    return;
  }
  if (on) {
    setPageOn(ctx.pageId);
  } else {
    setPageOff(ctx.pageId);
  }
  menuAfterSwitch(ctx);
}

/**
 * `!blood clear [page | selected | all] [--sweep]`.
 *
 * @param {Context} ctx Context.
 * @returns {void}
 */
function clearCommand(ctx) {
  const scope = toText(ctx.words[0]).toLowerCase() || 'page';
  const sweep = ctx.flags.sweep === true;
  let n;
  if (scope === 'none') {
    return;
  } else if (scope === 'page') {
    n = clearBlood({ pageId: ctx.pageId, sweep });
  } else if (scope === 'all') {
    n = clearBlood({ all: true, sweep });
  } else if (scope === 'selected') {
    if (!ctx.needTokens()) {
      return;
    }
    n = ctx.tokens.reduce((sum, tok) => sum + clearBlood({ tokenId: tok.id, sweep }), 0);
  } else {
    ctx.fail(t('errors.badScope', ctx.lang));
    return;
  }
  ctx.say(t('messages.cleared', ctx.lang, { count: n }));
}

/**
 * `!blood spatter [light | moderate | heavy]`.
 *
 * @param {Context} ctx Context.
 * @returns {void}
 */
function spatterCommand(ctx) {
  if (!ctx.needTokens()) {
    return;
  }
  const name = toText(ctx.words[0]).toLowerCase() || 'moderate';
  if (!AMOUNT_NAMES.includes(name)) {
    ctx.fail(t('errors.badAmountName', ctx.lang, { name: ctx.words[0] }));
    return;
  }
  const size = getState().amounts[name].size;
  ctx.tokens.forEach((tok) => spatterAt(tok, { size }));
}

/**
 * Runs a blood maker on each selected token.
 *
 * @param {Context} ctx Context.
 * @param {(token: object) => *} make poolAt or trailAlong.
 * @returns {void}
 */
function eachToken(ctx, make) {
  if (ctx.needTokens()) {
    ctx.tokens.forEach((tok) => make(tok));
  }
}

/**
 * `!blood set bleed on | off` for the selected tokens.
 *
 * @param {Context} ctx Context.
 * @param {string} names Their names.
 * @returns {void}
 */
function setBleedRule(ctx, names) {
  const on = parseBoolean(ctx.words[1]);
  if (on === null) {
    ctx.fail(t('errors.onOrOff', ctx.lang));
    return;
  }
  ctx.tokens.forEach((tok) => setRule(ruleKey(tok), { bleed: on }));
  ctx.say(t(on ? 'messages.bleedOn' : 'messages.bleedOff', ctx.lang, { names }));
}

/**
 * `!blood set colour <colour | default>` for the selected tokens.
 *
 * @param {Context} ctx Context.
 * @param {string} names Their names.
 * @returns {void}
 */
function setColourRule(ctx, names) {
  const { lang } = ctx;
  const raw = toText(ctx.words[1]).toLowerCase();
  const colour = raw === 'default' ? null : parseColour(raw);
  if (raw !== 'default' && !colour) {
    ctx.fail(t('errors.badColour', lang, { colour: toText(ctx.words[1]) }));
    return;
  }
  ctx.tokens.forEach((tok) => setRule(ruleKey(tok), { colour }));
  ctx.say(
    colour
      ? t('messages.colourSet', lang, { names, colour: colourLabel(colour, lang) })
      : t('messages.colourDefault', lang, { names })
  );
}

/**
 * `!blood set colour | bleed | clear` for the selected tokens.
 *
 * @param {Context} ctx Context.
 * @returns {void}
 */
function setCommand(ctx) {
  const what = toText(ctx.words[0]).toLowerCase();
  if (!['colour', 'color', 'bleed', 'clear'].includes(what)) {
    ctx.fail(t('errors.badSet', ctx.lang));
    return;
  }
  if (!ctx.needTokens()) {
    return;
  }
  const names = ruleNames(ctx.tokens, ctx.lang);
  if (what === 'clear') {
    ctx.tokens.forEach((tok) => setRule(ruleKey(tok), { bleed: null, colour: null }));
    ctx.say(t('messages.ruleCleared', ctx.lang, { names }));
  } else if (what === 'bleed') {
    setBleedRule(ctx, names);
  } else {
    setColourRule(ctx, names);
  }
}

/**
 * `!blood level …`, `!blood amount …`: the card with no words, else a change.
 *
 * @param {Context} ctx Context.
 * @param {Function} card Card to show.
 * @param {Function} change changeLevels or changeAmounts.
 * @param {string} title Title key of the reply.
 * @returns {void}
 */
function cardCommand(ctx, card, change, title) {
  if (!ctx.words.length) {
    card(ctx.playerId);
    return;
  }
  ctx.report(change(ctx.words, ctx.lang), card, title);
}

/**
 * `!blood image …`.
 *
 * @param {Context} ctx Context.
 * @returns {void}
 */
function imageCommand(ctx) {
  const result = changeImages(ctx.words, ctx.selected, ctx.lang);
  if (!result) {
    showImages(ctx.playerId);
    return;
  }
  ctx.report(result, showImages, 'titles.images');
}

// What else to do when one of these settings changes.
const AFTER_SETTING = {
  language: () => installHandouts(),
  pageCap: () => Object.keys(getState().decals).forEach((id) => enforceCap(id)),
  lifetime: () => sweepLifetime(),
};

/**
 * `!blood config [setting value | reset]`.
 *
 * @param {Context} ctx Context.
 * @returns {void}
 */
function configCommand(ctx) {
  const { words, lang } = ctx;
  const key = toText(words[0]).toLowerCase();
  if (!key) {
    showSettings(ctx.playerId);
    return;
  }
  if (key === 'none') {
    return;
  }
  if (key === 'reset') {
    getState().settings = { ...DEFAULT_SETTINGS, language: getSettings().language };
    ctx.report({ ok: true, text: t('messages.resetDone', lang) }, showSettings, 'titles.settings');
    return;
  }
  const result = changeSetting(words[0], words.slice(1).join(' '));
  if (result.ok) {
    AFTER_SETTING[result.key]?.();
  }
  ctx.report(result, showSettings, 'titles.settings');
}

/**
 * `!blood journal rebuild`.
 *
 * @param {Context} ctx Context.
 * @returns {void}
 */
function journalCommand(ctx) {
  installHandouts();
  ctx.say(
    t('messages.journalRebuilt', ctx.lang, { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME })
  );
}

// The GM's sub-commands.
const HANDLERS = {
  menu: (ctx) => showMenu(ctx.playerId),
  help: (ctx) => showHelp(ctx.replyTo),
  status: (ctx) => showStatus(ctx.replyTo),
  on: (ctx) => switchBlood(ctx, true),
  off: (ctx) => switchBlood(ctx, false),
  page: switchPage,
  clear: clearCommand,
  undo: (ctx) => {
    const n = undoLast();
    ctx.say(t(n ? 'messages.undone' : 'messages.nothingToUndo', ctx.lang, { count: n }));
  },
  front: (ctx) => {
    const n = resurface(ctx.pageId, true);
    ctx.say(t('messages.front', ctx.lang, { count: n }));
  },
  spatter: spatterCommand,
  pool: (ctx) => eachToken(ctx, (tok) => poolAt(tok)),
  trail: (ctx) => eachToken(ctx, (tok) => trailAlong(tok)),
  set: setCommand,
  level: (ctx) => cardCommand(ctx, showLevels, changeLevels, 'titles.levels'),
  amount: (ctx) => cardCommand(ctx, showAmounts, changeAmounts, 'titles.amounts'),
  image: imageCommand,
  config: configCommand,
  journal: journalCommand,
};
HANDLERS.levels = HANDLERS.level;
HANDLERS.amounts = HANDLERS.amount;
HANDLERS.images = HANDLERS.image;
HANDLERS.settings = HANDLERS.config;
HANDLERS.handouts = HANDLERS.journal;

/**
 * Handles a player's command: players may only clear the page they are on,
 * and only when the GM allows it.
 *
 * @param {string} sub Sub-command.
 * @param {string[]} words Words after it.
 * @param {string} playerId Player ID.
 * @param {string} lang Locale.
 * @returns {void}
 */
function handlePlayer(sub, words, playerId, lang) {
  const scope = toText(words[0]).toLowerCase();
  if (sub === 'clear' && getSettings().playersClear && (scope === '' || scope === 'page')) {
    const n = clearBlood({ pageId: pageOf(playerId) });
    whisper(
      playerId,
      t('titles.menu', getLang()),
      escapeForChat(t('messages.cleared', lang, { count: n }))
    );
    return;
  }
  whisperError(playerId, t('errors.gmOnly', lang));
}

/**
 * Builds the context a GM's command runs in.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} words Words after the sub-command.
 * @param {object} flags --flags.
 * @returns {Context} Context.
 */
function buildContext(msg, words, flags) {
  const playerId = msg.playerid;
  const lang = getLang();
  const fromMod = playerId === API_PLAYER_ID;
  // Replies to another Mod go to the GM.
  const replyTo = fromMod ? null : playerId;
  const selected = targets(msg, flags);
  const tokens = selected.filter(isToken);
  // The title is looked up when the reply is sent, so a change of language
  // shows in the reply to it.
  const say = (text, title = 'titles.menu') =>
    whisper(replyTo, t(title, getLang()), escapeForChat(text));
  const fail = (text) => whisperError(replyTo, text, t('errors.hint', lang));
  const needTokens = () => {
    if (!tokens.length) {
      fail(t('errors.noTokens', lang));
      return false;
    }
    return true;
  };
  // Shows a result: the card again when the button came from one, else a line.
  const report = (result, card, title) => {
    if (!result.ok) {
      fail(result.text);
    } else if (flags.menu && replyTo) {
      card(playerId);
    } else {
      say(result.text, title);
    }
  };
  return {
    playerId,
    replyTo,
    fromMod,
    lang,
    words,
    flags,
    selected,
    tokens,
    pageId: fromMod ? toText(Campaign().get('playerpageid')) : pageOf(playerId),
    say,
    fail,
    needTokens,
    report,
  };
}

/**
 * Handles a chat message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function handleChat(msg) {
  if (msg.type !== 'api') {
    return;
  }
  const { command, words, flags } = parseCommand(msg.content);
  if (command !== COMMAND) {
    return;
  }
  const sub = (words.shift() || 'menu').toLowerCase();
  const playerId = msg.playerid;
  if (playerId !== API_PLAYER_ID && !playerIsGM(playerId)) {
    handlePlayer(sub, words, playerId, getLang());
    return;
  }
  const ctx = buildContext(msg, words, flags);
  const handler = Object.hasOwn(HANDLERS, sub) ? HANDLERS[sub] : null;
  if (handler) {
    handler(ctx);
  } else {
    ctx.fail(t('errors.unknownCommand', ctx.lang, { command: sub }));
  }
}
