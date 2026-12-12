// The !eyesonly command.

import {
  buildButton,
  buildButtonGrid,
  buildCommandHelp,
  buildNote,
  buildRow,
  whisper,
  whisperError,
} from './chat.js';
import {
  API_PLAYER_ID,
  COMMAND,
  HANDOUT_HELP_NAME,
  HANDOUT_LOG_NAME,
  HANDOUT_PARTY_NAME,
  HANDOUT_SUPER_TRAY_NAME,
  HANDOUT_TRAY_NAME,
  HELP_COMMANDS,
  MODE_SECRET,
  MODE_SUPER,
  SCRIPT_VERSION,
  SUPPORT_UNKNOWN,
} from './constants.js';
import {
  canRollFor,
  controlledCharacters,
  selectedTargets,
  targetFromCharacter,
  targetsFromIds,
} from './characters.js';
import { confirmToPlayer, revealRoll, sendGmCard } from './cards.js';
import { dyingTokens, settleDeathSave } from './deathsaves.js';
import { cleanDiceExpression } from './dice.js';
import { journalLink } from './handouts.js';
import { foundMods } from './integration.js';
import { installHandouts } from './journals.js';
import { refreshLog, scheduleLog } from './logbook.js';
import {
  secrecyChoices,
  sendKinds,
  sendMainMenu,
  sendOptions,
  sendPick,
  sendSettingsMenu,
} from './menu.js';
import { findRoll } from './packs.js';
import {
  changeParty,
  groupRoll,
  partyMode,
  partyPack,
  refreshParty,
  revealGroup,
} from './party.js';
import { cleanDc, makeDiceRoll, makeRoll, packFor, resolveRoll } from './rolls.js';
import {
  clearRolls,
  getConfig,
  getRoll,
  getTriggers,
  resetConfig,
  setConfigValue,
} from './state.js';
import { setSupportByGm, startCheck, statusText } from './support.js';
import { packName, rich, tr } from './text.js';
import { buildTrays, refreshTrayAccess } from './trays.js';
import { buildTriggerList, clearTriggers, resetTriggers, setTriggers } from './triggers.js';
import { escapeHtml, isGmOrMod, isToken, splitList, tokenize, toNumber, toText } from './utils.js';

const VALUE_FLAGS = new Set(['dc', 'mod', 'ids', 'char', 'once', 'radius', 'who']);

/**
 * Splits command words into positional words and --flags.
 *
 * @param {string[]} words Words after the command.
 * @returns {{args: string[], flags: object}} Parsed words.
 */
export function parseWords(words) {
  const args = [];
  const flags = {};
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    if (w.startsWith('--')) {
      const name = w.slice(2).toLowerCase();
      if (VALUE_FLAGS.has(name)) {
        flags[name] = words[i + 1] ?? '';
        i += 1;
      } else {
        flags[name] = true;
      }
    } else {
      args.push(w);
    }
  }
  return { args, flags };
}

/**
 * Returns the secrecy a command's flags ask for: --ssr, --sr, or the fallback.
 *
 * @param {object} flags Flags.
 * @param {string} fallback sr or ssr when neither flag is given.
 * @returns {string} sr or ssr.
 */
function flagSecrecy(flags, fallback) {
  if (flags.ssr) {
    return MODE_SUPER;
  }
  return flags.sr ? MODE_SECRET : fallback;
}

/**
 * Works out the secrecy asked for: --sr, --ssr, or the default, limited to
 * what the player may use.
 *
 * @param {object} flags Flags.
 * @param {string} playerId Player ID.
 * @returns {string} sr or ssr.
 */
function secrecyFrom(flags, playerId) {
  const allowed = playerId === API_PLAYER_ID ? [MODE_SECRET, MODE_SUPER] : secrecyChoices(playerId);
  const want = flagSecrecy(flags, getConfig().defaultMode);
  return allowed.includes(want) ? want : allowed[0];
}

/**
 * Works out the roll mode from --adv and --dis.
 *
 * @param {object} flags Flags.
 * @returns {string} normal, adv or dis.
 */
function modeFrom(flags) {
  if (flags.adv && !flags.dis) {
    return 'adv';
  }
  if (flags.dis && !flags.adv) {
    return 'dis';
  }
  return 'normal';
}

/**
 * Turns flags into roll targets: --ids, --char, or the selected tokens.
 *
 * @param {object} flags Flags.
 * @param {object} msg Chat message.
 * @returns {object[]} Targets.
 */
function targetsFrom(flags, msg) {
  if (flags.ids) {
    return targetsFromIds(splitList(flags.ids));
  }
  if (flags.char) {
    const character = getObj('character', flags.char);
    return character ? [targetFromCharacter(character)] : [];
  }
  return selectedTargets(msg);
}

/**
 * Names a list of targets.
 *
 * @param {object[]} targets Targets.
 * @returns {string} Names.
 */
function names(targets) {
  return targets.map((t) => t.name).join(', ');
}

/**
 * Turns targets into a menu spec.
 *
 * @param {object[]} targets Targets.
 * @returns {object} Spec.
 */
function specFor(targets) {
  return { kind: 'ids', ids: targets.map((t) => t.tokenId || t.charId) };
}

/**
 * Works out who a menu step is for, or tells the player how to choose.
 *
 * @param {object} flags Flags.
 * @param {object} msg Chat message.
 * @returns {{spec: object, who: string}|null} Spec and names, or null.
 */
function menuTarget(flags, msg) {
  const pid = msg.playerid;
  if (flags.group) {
    if (!playerIsGM(pid)) {
      return null;
    }
    return { spec: { kind: 'group', ids: [] }, who: tr('menu.theParty') };
  }
  let targets = targetsFrom(flags, msg).filter((t) => t.character && canRollFor(t.character, pid));
  if (!targets.length && !playerIsGM(pid) && !flags.ids && !flags.char) {
    const mine = controlledCharacters(pid);
    if (mine.length === 1) {
      targets = [targetFromCharacter(mine[0])];
    }
  }
  if (!targets.length) {
    askWho(msg);
    return null;
  }
  return { spec: specFor(targets), who: names(targets) };
}

/**
 * Tells a player (or the GM) that nobody was chosen. A player with several
 * characters gets a button for each, which runs the same command for it.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
function askWho(msg) {
  const pid = msg.playerid;
  const mine = playerIsGM(pid) ? [] : controlledCharacters(pid);
  if (mine.length > 1) {
    const base = toText(msg.content).replaceAll(/\s--(selected|ids \S+|char \S+)/g, '');
    whisper(pid, tr('titles.menu'), [
      `<div>${escapeHtml(tr('menu.pickCharacter'))}</div>`,
      buildButtonGrid(mine.map((c) => buildButton(c.get('name'), `${base} --char ${c.id}`))),
    ]);
    return;
  }
  whisperError(playerIsGM(pid) ? null : pid, tr('errors.noTarget'), tr('errors.noTargetHint'));
}

/**
 * Makes rolls for targets and sends the cards. Several targets make a group
 * roll with one group card.
 *
 * @param {object} msg Chat message.
 * @param {string[]} args Group and roll.
 * @param {object} flags Flags.
 * @returns {Promise<void>}
 */
async function doRoll(msg, args, flags) {
  const pid = msg.playerid;
  const [groupArg, rollArg] = args;
  const reply = playerIsGM(pid) || pid === API_PLAYER_ID ? null : pid;
  if (!groupArg || !rollArg) {
    whisperError(reply, tr('errors.rollUsage'), `${COMMAND} roll save dex --dc 15`);
    return;
  }
  let targets = targetsFrom(flags, msg);
  if (!targets.length && !playerIsGM(pid)) {
    const mine = controlledCharacters(pid);
    if (mine.length === 1) {
      targets = [targetFromCharacter(mine[0])];
    }
  }
  const allowed = targets.filter((t) => t.character && canRollFor(t.character, pid));
  if (!allowed.length) {
    if (targets.length || pid === API_PLAYER_ID) {
      whisperError(reply, tr('errors.noTarget'), tr('errors.noTargetHint'));
    } else {
      askWho(msg);
    }
    return;
  }
  const dc = cleanDc(flags.dc);
  const extra = toNumber(flags.mod) ?? 0;
  const secrecy = secrecyFrom(flags, pid);
  const mode = modeFrom(flags);
  if (allowed.length > 1) {
    const group = await groupRoll({
      groupId: groupArg,
      rollId: rollArg,
      dc,
      mode,
      extra,
      secrecy,
      targets: allowed,
      requestedBy: pid,
    });
    if (group === null) {
      whisperError(reply, tr('errors.unknownRoll', { roll: `${groupArg} ${rollArg}` }));
    }
    scheduleLog();
    return;
  }
  const target = allowed[0];
  const found = resolveRoll(target.charId, groupArg, rollArg);
  if (!found) {
    whisperError(
      reply,
      tr('errors.unknownRoll', { roll: `${groupArg} ${rollArg}` }),
      tr('errors.unknownRollHint')
    );
    return;
  }
  const record = await makeRoll({
    target,
    pack: found.pack,
    groupId: found.group.id,
    roll: found.roll,
    dc,
    mode,
    extra,
    secrecy,
    requestedBy: pid,
    source: 'menu',
  });
  const extraHtml = record.death ? settleDeathSave(record) : '';
  sendGmCard(record, extraHtml);
  confirmToPlayer(record);
  scheduleLog();
}

/**
 * Rolls a plain dice expression secretly.
 *
 * @param {object} msg Chat message.
 * @param {string[]} args Expression words.
 * @param {object} flags Flags.
 * @returns {Promise<void>}
 */
async function doDice(msg, args, flags) {
  const pid = msg.playerid;
  const reply = playerIsGM(pid) ? null : pid;
  const expr = cleanDiceExpression(args.join(''));
  if (!expr) {
    whisperError(reply, tr('errors.badDice', { dice: args.join(' ') }), tr('errors.badDiceHint'));
    return;
  }
  const record = await makeDiceRoll({
    expr,
    secrecy: secrecyFrom(flags, pid),
    requestedBy: pid,
    dc: cleanDc(flags.dc),
  });
  sendGmCard(record);
  confirmToPlayer(record);
  scheduleLog();
}

/**
 * Re-rolls a kept roll with the same choices.
 *
 * @param {object} record Roll record.
 * @returns {Promise<void>}
 */
async function doReroll(record) {
  const targets = targetsFromIds([record.tokenId || record.charId].filter(Boolean));
  const target = targets[0];
  const found = target ? resolveRoll(target.charId, record.groupId, record.rollId) : null;
  if (!found) {
    whisperError(null, tr('errors.cannotReroll'));
    return;
  }
  const again = await makeRoll({
    target,
    pack: found.pack,
    groupId: found.group.id,
    roll: found.roll,
    dc: record.dc,
    mode: record.mode,
    extra: record.extra,
    secrecy: record.secrecy,
    requestedBy: record.requestedBy,
    source: 'reroll',
  });
  sendGmCard(again, record.death ? settleDeathSave(again) : '', true);
  scheduleLog();
}

/**
 * Rolls death saves (or PF2 recovery checks) for the dying.
 *
 * @param {object} msg Chat message.
 * @param {object} flags Flags.
 * @returns {Promise<void>}
 */
async function doDeathSaves(msg, flags) {
  let targets = flags.ids ? targetsFromIds(splitList(flags.ids)) : selectedTargets(msg);
  if (!targets.length) {
    targets = dyingTokens()
      .map((t) => targetsFromIds([t.id])[0])
      .filter(Boolean);
  }
  if (!targets.length) {
    whisper(null, tr('titles.deathSave'), `<div>${rich('death.nobody')}</div>`);
    return;
  }
  for (const target of targets) {
    const pack = packFor(target.charId);
    const roll = findRoll(pack, 'other', pack.id === 'pf2e' ? 'recovery' : 'death', target.charId);
    if (!roll) {
      whisperError(null, tr('errors.noDeathSave', { name: target.name }));
      continue;
    }
    const record = await makeRoll({
      target,
      pack,
      groupId: 'other',
      roll,
      secrecy: secrecyFrom(flags, msg.playerid),
      requestedBy: msg.playerid,
      source: 'deathsaves',
    });
    sendGmCard(record, settleDeathSave(record));
  }
  scheduleLog();
}

/**
 * Handles trigger commands.
 *
 * @param {object} msg Chat message.
 * @param {string[]} args Words after "trigger".
 * @param {object} flags Flags.
 * @returns {void}
 */
function doTrigger(msg, args, flags) {
  const [sub, groupArg, rollArg] = args;
  const ids = flags.ids ? splitList(flags.ids) : (msg.selected || []).map((s) => s._id);
  if (sub === 'set') {
    const tokens = ids.map((id) => getObj('graphic', id)).filter(isToken);
    if (!tokens.length || !groupArg || !rollArg) {
      whisperError(
        null,
        tr('errors.triggerUsage'),
        `${COMMAND} trigger set save dex --dc 13 --once each`
      );
      return;
    }
    const n = setTriggers(tokens, {
      groupId: groupArg,
      rollId: rollArg,
      dc: cleanDc(flags.dc),
      once: toText(flags.once).toLowerCase(),
      radius: toNumber(flags.radius),
      who: toText(flags.who).toLowerCase(),
      secrecy: flags.sr ? MODE_SECRET : MODE_SUPER,
    });
    whisper(
      null,
      tr('titles.trigger'),
      `<div>${rich('trigger.set', { count: n })}</div>${buildTriggerList()}`
    );
    return;
  }
  if (sub === 'clear') {
    const n = clearTriggers(ids);
    whisper(
      null,
      tr('titles.trigger'),
      `<div>${rich('trigger.cleared', { count: n })}</div>${buildTriggerList()}`
    );
    return;
  }
  if (sub === 'reset') {
    const n = resetTriggers(flags.ids || msg.selected?.length ? ids : []);
    whisper(
      null,
      tr('titles.trigger'),
      `<div>${rich('trigger.reset', { count: n })}</div>${buildTriggerList()}`
    );
    return;
  }
  whisper(null, tr('titles.triggers'), buildTriggerList());
}

/**
 * Handles `set`.
 *
 * @param {string[]} args Setting and value.
 * @returns {void}
 */
function doSet(args) {
  const [key, ...rest] = args;
  if (!key) {
    sendSettingsMenu();
    return;
  }
  if (key === 'reset') {
    resetConfig();
    installHandouts();
    sendSettingsMenu();
    return;
  }
  const result = setConfigValue(key, rest.join(' '));
  if (!result.ok) {
    whisperError(
      null,
      tr('errors.badSetting', { key, value: rest.join(' ') }),
      tr('errors.badSettingHint')
    );
    return;
  }
  if (key === 'language') {
    installHandouts();
  }
  if (key === 'playerTray') {
    refreshTrayAccess();
  }
  if (key === 'language' || key === 'pack' || key === 'askDc') {
    if (findObjs({ _type: 'handout', name: HANDOUT_PARTY_NAME }).length) {
      refreshParty();
    }
  }
  sendSettingsMenu();
}

/**
 * Sends the status card.
 *
 * @returns {void}
 */
function doStatus() {
  const mods = foundMods();
  whisper(null, tr('titles.status'), [
    buildRow(tr('status.version'), escapeHtml(SCRIPT_VERSION)),
    buildRow(tr('status.support'), escapeHtml(statusText())),
    buildRow(tr('status.pack'), escapeHtml(tr(`settings.pack.options.${getConfig().pack}`))),
    buildRow(tr('status.partyPack'), escapeHtml(packName(partyPack()))),
    buildRow(tr('status.triggers'), String(Object.keys(getTriggers()).length)),
    buildRow(tr('status.mods'), escapeHtml(mods.length ? mods.join(', ') : tr('status.noMods'))),
  ]);
}

/**
 * Sends the command list.
 *
 * @returns {void}
 */
function doHelp() {
  const help = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  whisper(null, tr('titles.help'), [
    ...HELP_COMMANDS.map(([text, key]) =>
      buildCommandHelp(`${COMMAND} ${text}`.trim(), tr(`help.${key}`))
    ),
    `<div style="margin-top:6px">${journalLink(help, HANDOUT_HELP_NAME)}</div>`,
  ]);
}

/**
 * Says whether a command word asks for everyone ("all").
 *
 * @param {*} word Word.
 * @returns {boolean} True for "all", or when Reveal shows to everyone.
 */
function revealToAll(word) {
  return toText(word).toLowerCase() === 'all' || getConfig().revealTo === 'all';
}

/**
 * Runs `menu`, `kinds`, `pick` or `opts`: the menu steps anyone may use.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function doOpts({ msg, args, flags, pid, reply }) {
  const t = menuTarget(flags, msg);
  if (!t) {
    return;
  }
  const isGroup = t.spec.kind === 'group';
  const charId = isGroup ? '' : targetsFromIds(t.spec.ids)[0]?.charId;
  const pack = isGroup ? partyPack() : packFor(charId);
  const roll = findRoll(pack, args[0], args[1], charId);
  if (!roll) {
    whisperError(reply, tr('errors.unknownRoll', { roll: args.join(' ') }));
    return;
  }
  sendOptions(pid, t.spec, args[0], roll, t.who);
}

// Commands anyone may use; a handler gets {msg, args, flags, pid, reply}.
const PUBLIC_COMMANDS = {
  '': ({ pid }) => sendMainMenu(pid),
  menu: ({ pid }) => sendMainMenu(pid),
  kinds: ({ msg, flags, pid }) => {
    const t = menuTarget(flags, msg);
    if (t) {
      sendKinds(pid, t.spec, t.who);
    }
  },
  pick: ({ msg, args, flags, pid, reply }) => {
    const t = menuTarget(flags, msg);
    if (t && !sendPick(pid, t.spec, toText(args[0]).toLowerCase(), t.who)) {
      whisperError(reply, tr('errors.unknownGroup', { group: args[0] || '' }));
    }
  },
  opts: doOpts,
  roll: ({ msg, args, flags }) => doRoll(msg, args, flags),
  dice: ({ msg, args, flags }) => doDice(msg, args, flags),
};

/**
 * Handles `group`.
 *
 * @param {object} ctx Command context.
 * @returns {Promise<void>}
 */
async function doGroup({ args, flags, pid }) {
  const [groupArg, rollArg] = args;
  if (!groupArg || !rollArg) {
    sendKinds(pid, { kind: 'group', ids: [] }, tr('menu.theParty'));
    return;
  }
  const group = await groupRoll({
    groupId: groupArg,
    rollId: rollArg,
    dc: cleanDc(flags.dc),
    mode: modeFrom(flags),
    extra: toNumber(flags.mod) ?? 0,
    secrecy: flagSecrecy(flags, partyMode()),
    targets: flags.ids ? targetsFromIds(splitList(flags.ids)) : undefined,
    requestedBy: pid,
  });
  if (group === null) {
    whisperError(null, tr('errors.nobodyRolled'), tr('errors.nobodyRolledHint'));
  }
  scheduleLog();
}

/**
 * Handles `party`.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function doParty({ args }) {
  const how = toText(args[0]).toLowerCase();
  if (how) {
    changeParty(how, args[1]);
  }
  const handout = refreshParty();
  if (!how) {
    whisper(
      null,
      tr('titles.party'),
      `<div>${rich('party.open')}</div><div>${journalLink(handout, HANDOUT_PARTY_NAME)}</div>`
    );
  }
}

/**
 * Handles `reveal <roll> [all]` and `reveal group <group> [all]`.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function doReveal({ args }) {
  if (toText(args[0]).toLowerCase() === 'group') {
    if (revealGroup(args[1], revealToAll(args[2])) < 0) {
      whisperError(null, tr('errors.rollGone'));
    }
    scheduleLog();
    return;
  }
  const record = getRoll(args[0]);
  if (!record) {
    whisperError(null, tr('errors.rollGone'));
    return;
  }
  revealRoll(record, revealToAll(args[1]));
  scheduleLog();
}

/**
 * Handles `reroll <roll>`.
 *
 * @param {object} ctx Command context.
 * @returns {Promise<void>}
 */
async function doRerollCommand({ args }) {
  const record = getRoll(args[0]);
  if (!record) {
    whisperError(null, tr('errors.rollGone'));
    return;
  }
  await doReroll(record);
}

/**
 * Handles `log [clear]`.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function doLog({ args }) {
  if (toText(args[0]).toLowerCase() === 'clear') {
    clearRolls();
  }
  const handout = refreshLog();
  whisper(null, tr('titles.log'), `<div>${journalLink(handout, HANDOUT_LOG_NAME)}</div>`);
}

/**
 * Handles `tray`.
 *
 * @returns {void}
 */
function doTray() {
  const { superTray, tray } = buildTrays();
  whisper(null, tr('titles.trays'), [
    `<div>${journalLink(superTray, HANDOUT_SUPER_TRAY_NAME)}</div>`,
    `<div>${journalLink(tray, HANDOUT_TRAY_NAME)}</div>`,
    buildNote(tr(getConfig().playerTray ? 'tray.shared' : 'tray.notShared')),
  ]);
}

/**
 * Handles `support yes|no|unknown`.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
function doSupport({ args }) {
  const status = toText(args[0]).toLowerCase() || SUPPORT_UNKNOWN;
  if (!setSupportByGm(status)) {
    whisperError(null, tr('errors.badSupport'));
    return;
  }
  whisper(
    null,
    tr('titles.check'),
    `<div>${rich('check.recorded', { status: statusText() })}</div>`
  );
}

/**
 * Handles `journal rebuild`.
 *
 * @returns {void}
 */
function doJournal() {
  installHandouts();
  refreshLog();
  if (findObjs({ _type: 'handout', name: HANDOUT_PARTY_NAME }).length) {
    refreshParty();
  }
  refreshTrayAccess();
  whisper(null, tr('titles.journal'), `<div>${escapeHtml(tr('journal.rebuilt'))}</div>`);
}

// Commands only the GM (or another Mod) may use.
const GM_COMMANDS = {
  group: doGroup,
  party: doParty,
  deathsaves: ({ msg, flags }) => doDeathSaves(msg, flags),
  deathsave: ({ msg, flags }) => doDeathSaves(msg, flags),
  reveal: doReveal,
  reroll: doRerollCommand,
  log: doLog,
  tray: doTray,
  trays: doTray,
  trigger: ({ msg, args, flags }) =>
    doTrigger(
      msg,
      args.map((a) => a.toLowerCase()),
      flags
    ),
  check: ({ pid }) => startCheck(pid === API_PLAYER_ID ? '' : pid),
  support: doSupport,
  set: ({ args }) => doSet(args),
  status: doStatus,
  journal: doJournal,
  help: doHelp,
};
GM_COMMANDS.triggers = GM_COMMANDS.trigger;
GM_COMMANDS.config = GM_COMMANDS.set;
GM_COMMANDS.settings = GM_COMMANDS.set;

/**
 * Handles one !eyesonly message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {Promise<void>}
 */
export async function handleCommand(msg) {
  const words = tokenize(msg.content).slice(1);
  const { args, flags } = parseWords(words);
  const sub = toText(args.shift()).toLowerCase();
  const pid = msg.playerid;
  const gm = isGmOrMod(pid, API_PLAYER_ID);
  const ctx = { msg, args, flags, pid, reply: gm ? null : pid };

  if (Object.hasOwn(PUBLIC_COMMANDS, sub)) {
    await PUBLIC_COMMANDS[sub](ctx);
    return;
  }
  if (!gm) {
    whisperError(pid, tr('errors.gmOnly'));
    return;
  }
  if (Object.hasOwn(GM_COMMANDS, sub)) {
    await GM_COMMANDS[sub](ctx);
    return;
  }
  whisperError(null, tr('errors.unknownCommand', { command: sub }), `${COMMAND} help`);
  whisper(null, tr('titles.menu'), buildButtonGrid([buildButton(tr('buttons.menu'), COMMAND)]));
}
