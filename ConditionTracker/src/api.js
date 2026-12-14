// The API other Mods use to add, remove and read conditions. Condition
// Tracker's chat command only accepts GMs, so a Mod (a trap, a task, a
// card) cannot use it; these functions do the same work without a chat
// message. They are published on globalThis.ConditionTracker at start-up.
//
// Every record added here carries a `reference` (who added it, such as
// "ItsATrap:<activation id>") and an `origin` (the calling Mod), so a Mod
// can find and remove its own conditions, and observers can ignore changes
// they made themselves.
//
// apiVersion 2 (1.5.0) adds observe(), the character ids on each record, and
// Saved Effects: lasting afflictions such as a curse or a disease, which
// applySaved, updateSaved, getSaved and removeSaved work on, and
// refreshSavedEffects shows in the Turn Tracker.

import { announceHtml } from './chat.js';
import { applyConfiguredMarker, buildConditionRecord, findDuplicate } from './commands.js';
import { buildApplyMessage } from './conditions.js';
import { SCRIPT_VERSION } from './constants.js';
import { parseDuration } from './durations.js';
import { conditionStarted, observe, runBatch } from './lifecycle.js';
import { publicRecord, publicSaved } from './records.js';
import { removeConditionById } from './removal.js';
import { addSaved, endSaved, findSavedFor, updateSaved } from './savedEffectsCommands.js';
import { syncSavedEffects } from './savedSync.js';
import { addActiveCondition, getActiveConditions, getConfig } from './state.js';
import { getCurrentTurnTokenId, insertConditionRow } from './turnOrder.js';
import { toText } from './utils.js';
import { validateApplyArgs } from './validation.js';

const API_VERSION = 2;
const MAX_TEXT = 200;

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
  return runBatch(() => applyNow(spec));
}

/**
 * Does the work of apply.
 *
 * @param {object} spec See apply.
 * @returns {object} See apply.
 */
function applyNow(spec) {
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
    removeConditionById(duplicate.id, {
      publicAnnounce: false,
      whisperResult: false,
      endReason: 'replaced',
    });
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
  conditionStarted(record, { reason: duplicate ? 'reapplied' : 'api' });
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
  return runBatch(() => removeNow(which, options));
}

/**
 * Does the work of remove.
 *
 * @param {string|object} which See remove.
 * @param {object} options See remove.
 * @returns {object} See remove.
 */
function removeNow(which, options) {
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
      endReason: 'api',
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
 * Records a Saved Effect from another Mod: a lasting poison, curse, disease
 * or Exhaustion that is kept outside combat.
 *
 * @param {object} spec What to save.
 * @param {string} spec.targetId Token that has it.
 * @param {string} spec.condition Condition, or "Exhaustion" in D&D 5e.
 * @param {string} [spec.other] Effect text for Spell, Ability and Other.
 * @param {string} [spec.sourceId] Token that caused it.
 * @param {'public'|'masked'|'gm'} [spec.visibility] Who may see it (default gm).
 * @param {'character'|'token'} [spec.scope] Where it belongs (default as the wizard picks).
 * @param {string} [spec.gmLabel] Full name for the GM.
 * @param {string} [spec.publicLabel] Name players see when masked.
 * @param {string} [spec.summary] Rules summary for the players.
 * @param {string} [spec.recovery] How it ends.
 * @param {number} [spec.level] Level of a levelled effect.
 * @param {boolean} [spec.showInCombat] Show it in the Turn Tracker (default true).
 * @param {boolean} [spec.showMarkerOutside] Keep its marker on outside combat.
 * @param {string} [spec.reference] The caller's own reference for it.
 * @param {string} [spec.origin] The calling Mod's name.
 * @returns {{ok: boolean, id?: string, effect?: object, error?: string}} Result.
 */
export function applySaved(spec) {
  return runBatch(() => {
    const result = addSaved(spec && typeof spec === 'object' ? spec : {}, { fromApi: true });
    return result.ok
      ? { ok: true, id: result.effect.id, effect: publicSaved(result.effect) }
      : result;
  });
}

/**
 * Changes a Saved Effect. Its text and level are its mechanics: changing
 * them is a "change" event that runs the GM's change triggers.
 *
 * @param {string} id Saved Effect id.
 * @param {object} changes Fields as for applySaved (not targetId or condition).
 * @returns {{ok: boolean, effect?: object, error?: string}} Result.
 */
export function updateSavedApi(id, changes) {
  return runBatch(() => {
    const result = updateSaved(toText(id), changes && typeof changes === 'object' ? changes : {});
    return result.ok ? { ok: true, effect: publicSaved(result.effect) } : result;
  });
}

/**
 * Returns Saved Effects: all of them, or those matching a filter.
 *
 * @param {object} [filter] {id, targetId, characterId, condition, reference, origin}.
 * @returns {object[]} Copies of the records.
 */
export function getSaved(filter = {}) {
  return findSavedFor(filter && typeof filter === 'object' ? filter : {}).map(publicSaved);
}

/**
 * Ends Saved Effects, as removed or as recovered (cured, rested off).
 *
 * @param {string|object} which A Saved Effect id, or a filter as for getSaved.
 * @param {object} [options] {reason: 'removed' (default) or 'recovered'}.
 * @returns {{ok: boolean, removed: number}} Result.
 */
export function removeSaved(which, options = {}) {
  return runBatch(() => {
    const filter = typeof which === 'string' ? { id: which } : which || {};
    if (!Object.values(filter).some((v) => toText(v) !== '')) {
      return { ok: false, removed: 0 };
    }
    const reason = options.reason === 'recovered' ? 'recovered' : 'removed';
    let removed = 0;
    for (const effect of findSavedFor(filter)) {
      if (endSaved(effect.id, reason)) removed += 1;
    }
    return { ok: true, removed };
  });
}

/**
 * Brings the Saved Effects of the creatures in the Turn Tracker in or out.
 *
 * @returns {{ok: boolean, added: number, removed: number}} Result.
 */
export function refreshSavedEffects() {
  return runBatch(() => {
    const result = syncSavedEffects();
    return { ok: true, added: result.added.length, removed: result.removed };
  });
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
    observe,
    applySaved,
    updateSaved: updateSavedApi,
    getSaved,
    removeSaved,
    refreshSavedEffects,
    /**
     * It's a Trap! 4.0's name for apply.
     *
     * @param {object} spec See apply.
     * @returns {object} See apply.
     */
    addCondition: (spec) => apply({ origin: 'ItsATrap', ...spec }),
  });
}
