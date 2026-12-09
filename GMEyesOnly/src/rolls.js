// Making a secret roll: working out the modifier, sending /sr or /ssr,
// judging the result and keeping it for Reveal and the log.

import { MAX_DC, MODE_SECRET, MODE_SUPER } from './constants.js';
import { buildExpression } from './dice.js';
import { judge } from './outcomes.js';
import { detectPack, findRoll, getPack, matchGroup, matchRoll } from './packs.js';
import { rollQuietly, sendSecretRoll } from './roller.js';
import { readDying, rollModifier } from './sheet.js';
import { getConfig, keepRoll } from './state.js';
import { rollName } from './text.js';
import { clamp, toText } from './utils.js';

const listeners = [];

/**
 * Adds a function called with every roll GMEyesOnly records.
 *
 * @param {Function} fn Listener.
 * @returns {void}
 */
export function onRoll(fn) {
  if (typeof fn === 'function') {
    listeners.push(fn);
  }
}

/**
 * Tells the listeners about a roll.
 *
 * @param {object} record Roll record.
 * @returns {void}
 */
export function notifyRoll(record) {
  for (const fn of listeners) {
    try {
      fn({ ...record });
    } catch (err) {
      log(`GMEyesOnly: a roll listener failed: ${err?.message || err}`);
    }
  }
}

/**
 * Returns the pack used for a character.
 *
 * @param {string} [charId] Character ID.
 * @returns {object} Pack.
 */
export function packFor(charId) {
  const chosen = getConfig().pack;
  return getPack(chosen === 'auto' ? detectPack(charId) : chosen);
}

/**
 * Finds a roll for a character from a group and roll name.
 *
 * @param {string} charId Character ID.
 * @param {string} groupName Group name or ID.
 * @param {string} rollNameText Roll name or ID.
 * @returns {{pack: object, group: object, roll: object}|null} What was found.
 */
export function resolveRoll(charId, groupName, rollNameText) {
  const pack = packFor(charId);
  const group = matchGroup(pack, groupName);
  if (!group) {
    return null;
  }
  const roll =
    findRoll(pack, group.id, rollNameText, charId) ||
    matchRoll(pack, group.id, rollNameText, charId);
  return roll ? { pack, group, roll } : null;
}

/**
 * Checks a DC.
 *
 * @param {*} raw DC given.
 * @returns {number|null} DC, or null for none.
 */
export function cleanDc(raw) {
  const n = Number(toText(raw));
  if (toText(raw) === '' || !Number.isFinite(n)) {
    return null;
  }
  return clamp(Math.round(n), -MAX_DC, MAX_DC);
}

/**
 * Makes one secret roll.
 *
 * @param {object} request Request.
 * @param {object} request.target Target (see characters.js).
 * @param {object} request.pack Pack.
 * @param {string} request.groupId Group ID.
 * @param {object} request.roll Pack roll.
 * @param {number|null} [request.dc] DC asked for.
 * @param {string} [request.mode] normal, adv or dis.
 * @param {number} [request.extra] Extra modifier.
 * @param {string} [request.secrecy] sr or ssr.
 * @param {string} request.requestedBy Player who asked.
 * @param {string} [request.groupKey] Group roll this belongs to.
 * @param {string} [request.source] menu, command, tray, trigger, api.
 * @returns {Promise<object>} Roll record.
 */
export async function makeRoll(request) {
  const { target, pack, groupId, roll } = request;
  const secrecy = request.secrecy === MODE_SUPER ? MODE_SUPER : MODE_SECRET;
  const mode = pack.modes && roll.dice === 'd20' ? request.mode || 'normal' : 'normal';
  const extra = Number(request.extra) || 0;
  const { mod, base, found } = await rollModifier(roll, target.charId);
  let dc = request.dc ?? roll.dc ?? null;
  let dying = null;
  if (roll.recovery) {
    dying = target.charId ? await readDying(target.charId) : null;
    dc = 10 + (dying ?? 1);
  }
  const label = rollName(groupId, roll);
  const base_ = {
    charId: target.charId,
    tokenId: target.tokenId,
    name: target.name,
    packId: pack.id,
    groupId,
    rollId: roll.id,
    label,
    secrecy,
    mode,
    extra,
    mod,
    found,
    dc,
    dying,
    outcomeModel: roll.outcome,
    death: Boolean(roll.death),
    requestedBy: request.requestedBy,
    groupKey: request.groupKey || '',
    source: request.source || 'menu',
  };
  if (roll.passive) {
    const total = base + mod + extra;
    const judged = judge(roll.outcome, { total, natural: null, dc });
    const record = keepRoll({
      ...base_,
      passive: true,
      expr: '',
      total,
      natural: null,
      diceText: '',
      viaRoll20: false,
      ...judged,
    });
    notifyRoll(record);
    return record;
  }
  const expr = buildExpression({ dice: roll.dice, mode, mod: mod + base, extra, label });
  const speaker = target.charId ? `character|${target.charId}` : target.name || 'GMEyesOnly';
  // A group roll can skip Roll20's cards (one per character) and roll quietly.
  const { result, viaRoll20 } = request.quiet
    ? { result: await rollQuietly(expr), viaRoll20: false }
    : await sendSecretRoll({ speaker, expr, mode: secrecy });
  const total = result ? result.total : null;
  const judged =
    total === null
      ? { degree: 'none', pass: null, margin: null, flag: '', colour: '' }
      : judge(roll.outcome, { total, natural: result.natural, dc });
  const record = keepRoll({
    ...base_,
    passive: false,
    expr,
    total,
    natural: result ? result.natural : null,
    diceText: result ? result.text : '',
    viaRoll20,
    failed: total === null,
    ...judged,
  });
  notifyRoll(record);
  return record;
}

/**
 * Rolls a plain dice expression secretly (dice trays and `dice`).
 *
 * @param {object} request Request.
 * @param {string} request.expr Checked expression.
 * @param {string} request.secrecy sr or ssr.
 * @param {string} request.requestedBy Player who rolled.
 * @param {number|null} [request.dc] DC.
 * @returns {Promise<object>} Roll record.
 */
export async function makeDiceRoll({ expr, secrecy, requestedBy, dc = null }) {
  const player = getObj('player', requestedBy);
  const name = player ? toText(player.get('displayname')) : 'GM';
  const speaker = player ? `player|${requestedBy}` : 'GMEyesOnly';
  const mode = secrecy === MODE_SUPER ? MODE_SUPER : MODE_SECRET;
  const { result, viaRoll20 } = await sendSecretRoll({ speaker, expr, mode });
  const total = result ? result.total : null;
  const judged =
    total === null || dc === null
      ? { degree: 'none', pass: null, margin: null, flag: '', colour: '' }
      : judge('over', { total, natural: result.natural, dc });
  const record = keepRoll({
    charId: '',
    tokenId: '',
    name,
    packId: '',
    groupId: 'dice',
    rollId: '',
    label: expr,
    secrecy: mode,
    mode: 'normal',
    extra: 0,
    mod: 0,
    found: false,
    dc,
    outcomeModel: 'over',
    death: false,
    requestedBy,
    groupKey: '',
    source: 'tray',
    passive: false,
    expr,
    total,
    natural: result ? result.natural : null,
    diceText: result ? result.text : '',
    viaRoll20,
    failed: total === null,
    ...judged,
  });
  notifyRoll(record);
  return record;
}

/**
 * Records a secret roll someone typed by hand (or made with Roll20's Dice
 * Roller or a token Reaction), so it is logged and can be revealed.
 *
 * @param {object} msg Roll20 chat message.
 * @param {object} result Result (see readResult).
 * @param {string} secrecy sr or ssr.
 * @returns {object} Roll record.
 */
export function recordTypedRoll(msg, result, secrecy) {
  const record = keepRoll({
    charId: '',
    tokenId: '',
    name: toText(msg.who).replace(/ \(GM\)$/, ''),
    packId: '',
    groupId: 'typed',
    rollId: '',
    label: toText(msg.origRoll),
    secrecy,
    mode: 'normal',
    extra: 0,
    mod: 0,
    found: false,
    dc: null,
    outcomeModel: 'over',
    death: false,
    requestedBy: msg.playerid,
    groupKey: '',
    source: 'typed',
    passive: false,
    expr: toText(msg.origRoll),
    total: result.total,
    natural: result.natural,
    diceText: result.text,
    viaRoll20: true,
    failed: false,
    degree: 'none',
    pass: null,
    margin: null,
    flag: '',
    colour: '',
  });
  notifyRoll(record);
  return record;
}
