// The API other Mods use to add, remove and read conditions. Condition
// Tracker's chat command only accepts GMs, so a Mod (a trap, a task, a
// card) cannot use it; these functions do the same work without a chat
// message. They are published on globalThis.ConditionTracker at start-up.
//
// Every record added here carries a `reference` (who added it, such as
// "ItsATrap:<activation id>") and an `origin` (the calling Mod), so a Mod
// can find and remove its own conditions, and observers can ignore changes
// they made themselves.

import { announceHtml } from './chat.js';
import { applyConfiguredMarker, buildConditionRecord, findDuplicate } from './commands.js';
import { buildApplyMessage } from './conditions.js';
import { SCRIPT_VERSION } from './constants.js';
import { parseDuration } from './durations.js';
import { removeConditionById } from './removal.js';
import { addActiveCondition, getActiveConditions, getConfig } from './state.js';
import { getCurrentTurnTokenId, insertConditionRow } from './turnOrder.js';
import { toText } from './utils.js';
import { validateApplyArgs } from './validation.js';

const API_VERSION = 1;
const MAX_TEXT = 200;

/**
 * Returns a copy of a record that is safe to hand to another Mod.
 *
 * @param {object} c Active condition.
 * @returns {object} Plain copy.
 */
function publicRecord(c) {
  return JSON.parse(
    JSON.stringify({
      id: c.id,
      condition: c.condition,
      customText: c.customText || '',
      sourceTokenId: c.sourceTokenId,
      targetTokenId: c.targetTokenId,
      sourceName: c.sourceName,
      targetName: c.targetName,
      displayText: c.displayText,
      marker: c.marker || '',
      duration: c.duration,
      reference: c.reference || '',
      origin: c.origin || '',
      createdAt: c.createdAt,
    })
  );
}

/**
 * Adds a condition from another Mod.
 *
 * @param {object} spec What to add.
 * @param {string} spec.sourceId Token that caused it (a trap, a caster).
 * @param {string} spec.targetId Token that gets it.
 * @param {string} spec.condition Condition name, such as "Poisoned".
 * @param {string} [spec.duration] "Until removed" (default), "3 rounds",
 *   "End of target's next turn" and the other durations the menu offers.
 * @param {string} [spec.other] Details for custom effects.
 * @param {string} [spec.reference] The caller's own reference for the record.
 * @param {string} [spec.origin] The calling Mod's name.
 * @param {boolean} [spec.announce] Show the apply message in chat (default true).
 * @returns {{ok: boolean, id?: string, condition?: object, error?: string}} Result.
 */
export function apply(spec) {
  const s = spec && typeof spec === 'object' ? spec : {};
  const validation = validateApplyArgs({
    source: toText(s.sourceId),
    target: toText(s.targetId),
    condition: toText(s.condition),
    other: toText(s.other).slice(0, MAX_TEXT),
  });
  if (!validation.valid) {
    return { ok: false, error: validation.message };
  }
  const durationResult = parseDuration(s.duration, {
    sourceTokenId: validation.sourceToken.id,
    targetTokenId: validation.targetToken.id,
    currentTurnTokenId: getCurrentTurnTokenId(),
  });
  if (!durationResult.valid) {
    return { ok: false, error: durationResult.message };
  }

  // The same condition from the same source replaces the old one, as it does
  // when a GM applies it again.
  const duplicate = findDuplicate({
    sourceTokenId: validation.sourceToken.id,
    targetTokenId: validation.targetToken.id,
    condition: validation.condition,
    customText: validation.customText,
  });
  if (duplicate) {
    removeConditionById(duplicate.id, { publicAnnounce: false, whisperResult: false });
  }

  const config = getConfig();
  const locale = config.language;
  const record = buildConditionRecord(validation, config, durationResult.duration, locale);
  record.reference = toText(s.reference).slice(0, MAX_TEXT);
  record.origin = toText(s.origin).slice(0, 48);
  const markerToken =
    record.markerTokenId === validation.sourceToken.id
      ? validation.sourceToken
      : validation.targetToken;
  applyConfiguredMarker(markerToken, record, config, locale);
  addActiveCondition(record);
  insertConditionRow(record);
  if (s.announce !== false) {
    announceHtml(buildApplyMessage(record, locale));
  }
  return { ok: true, id: record.id, condition: publicRecord(record) };
}

/**
 * Removes conditions added by any Mod or GM.
 *
 * @param {string|object} which A condition ID, or a filter:
 *   {id, reference, targetId, condition, origin}. Every field given must match.
 * @param {object} [options] {announce: show the removal message (default false)}.
 * @returns {{ok: boolean, removed: number}} Result.
 */
export function remove(which, options = {}) {
  const filter = typeof which === 'string' ? { id: which } : which || {};
  const keys = ['id', 'reference', 'targetId', 'condition', 'origin'].filter(
    (k) => toText(filter[k]) !== ''
  );
  if (!keys.length) {
    return { ok: false, removed: 0 };
  }
  const field = {
    id: 'id',
    reference: 'reference',
    targetId: 'targetTokenId',
    condition: 'condition',
    origin: 'origin',
  };
  const matches = getActiveConditions().filter((c) =>
    keys.every((k) =>
      k === 'condition'
        ? toText(c.condition).toLowerCase() === toText(filter.condition).toLowerCase()
        : toText(c[field[k]]) === toText(filter[k])
    )
  );
  let removed = 0;
  for (const c of matches.map((m) => m.id)) {
    const result = removeConditionById(c, {
      publicAnnounce: Boolean(options.announce),
      whisperResult: false,
    });
    if (result.removed) {
      removed++;
    }
  }
  return { ok: true, removed };
}

/**
 * Returns the conditions on a token, or every active condition.
 *
 * @param {string} [tokenId] Target token ID.
 * @returns {object[]} Copies of the records.
 */
export function getConditions(tokenId) {
  const id = toText(tokenId);
  return getActiveConditions()
    .filter((c) => !id || c.targetTokenId === id)
    .map(publicRecord);
}

/**
 * Builds the object published on globalThis.ConditionTracker.
 *
 * @returns {object} API.
 */
export function buildApi() {
  return Object.freeze({
    version: SCRIPT_VERSION,
    apiVersion: API_VERSION,
    apply,
    remove,
    getConditions,
    /**
     * It's a Trap! 4.0's name for apply.
     *
     * @param {object} spec See apply.
     * @returns {object} See apply.
     */
    addCondition: (spec) => apply({ origin: 'ItsATrap', ...spec }),
  });
}
