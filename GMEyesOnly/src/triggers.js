// Triggers (plan §3.4): a token the GM marks, usually hidden on the GM layer,
// that rolls super-secretly for a character whose token stops inside it.
//
// once: "each" — each character rolls once; "first" — the first character in
// rolls, then the trigger is spent; "always" — every time a token enters.
// Moves made by other Mods raise no events, so TokenMod's observer is used too.

import { buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, MODE_SECRET, MODE_SUPER, TRIGGER_ONCE_OPTIONS } from './constants.js';
import { isPlayerCharacter, targetFromToken } from './characters.js';
import { sendGmCard } from './cards.js';
import { makeRoll, resolveRoll } from './rolls.js';
import { getConfig, getTriggers } from './state.js';
import { rich, tr } from './text.js';
import { escapeHtml, isToken, toNumber, tokenName } from './utils.js';
import { scheduleLog } from './logbook.js';

/**
 * Marks tokens as triggers.
 *
 * @param {object[]} tokens Roll20 graphics.
 * @param {object} options Trigger options.
 * @returns {number} How many were set.
 */
export function setTriggers(tokens, options) {
  const triggers = getTriggers();
  const once = TRIGGER_ONCE_OPTIONS.includes(options.once) ? options.once : getConfig().triggerOnce;
  for (const token of tokens) {
    triggers[token.id] = {
      pageId: token.get('_pageid'),
      groupId: options.groupId,
      rollId: options.rollId,
      dc: options.dc ?? null,
      once,
      radius: options.radius ?? null,
      who: options.who === 'all' ? 'all' : 'pcs',
      secrecy: options.secrecy === MODE_SECRET ? MODE_SECRET : MODE_SUPER,
      fired: [],
      inside: [],
      spent: false,
    };
  }
  return tokens.length;
}

/**
 * Removes triggers.
 *
 * @param {string[]} ids Trigger token IDs.
 * @returns {number} How many were removed.
 */
export function clearTriggers(ids) {
  const triggers = getTriggers();
  let n = 0;
  for (const id of ids) {
    if (triggers[id]) {
      delete triggers[id];
      n += 1;
    }
  }
  return n;
}

/**
 * Makes triggers ready to fire again.
 *
 * @param {string[]} [ids] Trigger token IDs; all when empty.
 * @returns {number} How many were reset.
 */
export function resetTriggers(ids) {
  const triggers = getTriggers();
  const list = ids?.length ? ids : Object.keys(triggers);
  let n = 0;
  for (const id of list) {
    if (triggers[id]) {
      Object.assign(triggers[id], { fired: [], inside: [], spent: false });
      n += 1;
    }
  }
  return n;
}

/**
 * Says whether a token's centre is inside a trigger's area.
 *
 * @param {object} token Moving token.
 * @param {object} trigger Trigger token.
 * @param {number|null} radius Radius in grid squares, or null for the token's own area.
 * @returns {boolean} True when inside.
 */
export function isInside(token, trigger, radius) {
  const x = Number(token.get('left'));
  const y = Number(token.get('top'));
  const tx = Number(trigger.get('left'));
  const ty = Number(trigger.get('top'));
  if (radius !== null && radius !== undefined) {
    const page = getObj('page', trigger.get('_pageid'));
    const unit = 70 * (toNumber(page?.get('snapping_increment')) || 1);
    return Math.hypot(x - tx, y - ty) <= radius * unit + 0.5;
  }
  const w = Number(trigger.get('width')) / 2;
  const h = Number(trigger.get('height')) / 2;
  return Math.abs(x - tx) <= w && Math.abs(y - ty) <= h;
}

/**
 * Notes whether a token is inside a trigger, and says whether it has just
 * come in and should set the trigger off.
 *
 * @param {object} trig Trigger record (its inside list is updated).
 * @param {object} area Trigger token.
 * @param {object} token Token that moved.
 * @returns {boolean} True when the trigger should fire for this token.
 */
function entersAndCounts(trig, area, token) {
  const inside = isInside(token, area, trig.radius);
  const was = trig.inside.includes(token.id);
  trig.inside = inside
    ? [...new Set([...trig.inside, token.id])]
    : trig.inside.filter((t) => t !== token.id);
  if (!inside || was || trig.spent) {
    return false;
  }
  const character = getObj('character', token.get('represents'));
  if (!character || (trig.who === 'pcs' && !isPlayerCharacter(character))) {
    return false;
  }
  return !(trig.once === 'each' && trig.fired.includes(character.id));
}

/**
 * Checks a moved token against every trigger on its page.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} [prev] Previous attributes.
 * @returns {Promise<number>} How many triggers fired.
 */
export async function handleMove(token, prev) {
  if (!isToken(token) || !token.get('represents')) {
    return 0;
  }
  if (prev && prev.left === token.get('left') && prev.top === token.get('top')) {
    return 0;
  }
  const triggers = getTriggers();
  let fired = 0;
  for (const [id, trig] of Object.entries(triggers)) {
    if (id === token.id || trig.pageId !== token.get('_pageid')) {
      continue;
    }
    const area = getObj('graphic', id);
    if (!area) {
      delete triggers[id];
      continue;
    }
    if (entersAndCounts(trig, area, token)) {
      await fire(trig, area, token);
      fired += 1;
    }
  }
  return fired;
}

/**
 * Fires a trigger for a token.
 *
 * @param {object} trig Trigger record.
 * @param {object} area Trigger token.
 * @param {object} token Token that entered.
 * @returns {Promise<void>}
 */
async function fire(trig, area, token) {
  const target = targetFromToken(token);
  trig.fired.push(target.charId);
  if (trig.once === 'first') {
    trig.spent = true;
  }
  const found = resolveRoll(target.charId, trig.groupId, trig.rollId);
  if (!found) {
    whisper(
      null,
      tr('titles.trigger'),
      rich('trigger.noRoll', { name: target.name, roll: trig.rollId })
    );
    return;
  }
  const record = await makeRoll({
    target,
    pack: found.pack,
    groupId: found.group.id,
    roll: found.roll,
    dc: trig.dc,
    secrecy: trig.secrecy,
    requestedBy: 'API',
    source: 'trigger',
  });
  const areaName = tokenName(area) || tr('trigger.unnamed');
  sendGmCard(record, `<div>${rich('trigger.fired', { area: areaName })}</div>`, true);
  scheduleLog();
}

/**
 * Builds the trigger list for the GM.
 *
 * @returns {string} HTML.
 */
export function buildTriggerList() {
  const triggers = getTriggers();
  const ids = Object.keys(triggers);
  if (!ids.length) {
    return `<div>${escapeHtml(tr('trigger.none'))}</div>${buildNote(tr('trigger.howTo'))}`;
  }
  return ids.map((id) => buildTriggerEntry(id, triggers[id])).join('');
}

/**
 * Builds one trigger's entry in the trigger list.
 *
 * @param {string} id Trigger token ID.
 * @param {object} trig Trigger record.
 * @returns {string} HTML.
 */
function buildTriggerEntry(id, trig) {
  const area = getObj('graphic', id);
  const page = area ? getObj('page', area.get('_pageid')) : null;
  const name = (area && tokenName(area)) || tr('trigger.unnamed');
  const details = [
    trig.groupId + ' ' + trig.rollId,
    trig.dc === null ? '' : tr('card.dcValue', { dc: trig.dc }),
    tr('modes.' + trig.secrecy),
    trig.spent ? tr('trigger.spent') : tr('trigger.once_' + trig.once),
    tr('trigger.firedCount', { count: trig.fired.length }),
  ]
    .filter(Boolean)
    .map((part) => escapeHtml(part))
    .join(' · ');
  const reset = buildSecondaryButton(tr('buttons.reset'), `${COMMAND} trigger reset --ids ${id}`);
  const remove = buildSecondaryButton(tr('buttons.remove'), `${COMMAND} trigger clear --ids ${id}`);
  return [
    `<div style="margin:4px 0"><strong>${escapeHtml(name)}</strong> · ${escapeHtml(page ? page.get('name') : '?')}</div>`,
    `<div style="font-size:0.9em">${details}</div>`,
    buildButtonGrid([reset, remove]),
  ].join('');
}
