import {
  DURATION_UNTIL_REMOVED,
  SAVED_CHARACTER_PREFIX,
  SAVED_SCOPE_CHARACTER,
  SAVED_SCOPE_TOKEN,
  SAVED_VISIBILITY_GM,
  VALID_SAVED_SCOPES,
} from './constants.js';
import { ensureState } from './state.js';
import { createId, getGraphicToken, isRecord, toText } from './utils.js';

/**
 * @typedef {object} SavedEffect
 * @property {string} id Unique identifier prefixed with "ct_".
 * @property {"public"|"masked"|"gm"} visibility Visibility mode.
 * @property {string} condition Canonical condition type key.
 * @property {string} other Custom effect free-text (for Spell / Ability / Other types).
 * @property {"token"|"character"} scope Where it belongs: one token, or every token of a character.
 * @property {string} targetTokenId Target token id (for a character's effect, the last token it was on).
 * @property {string} targetCharacterId Target character id.
 * @property {string} sourceTokenId Source token id, may be empty.
 * @property {string} sourceCharacterId Source character id, may be empty.
 * @property {string} subjectTokenId Subject token id, may be empty.
 * @property {object} duration Duration object.
 * @property {string} publicLabel Vague public label shown in Turn Tracker for masked effects.
 * @property {string} gmLabel Full GM-only description.
 * @property {object|null} snooze Active snooze state, or null when not snoozed.
 * @property {string} lastReminderTurnKey Turn signature when the GM reminder was last shown.
 * @property {boolean} showInCombat Shown in the Turn Tracker under its creature in every combat.
 * @property {boolean} showMarkerOutside Its marker stays on the token outside combat too.
 * @property {string} marker Marker of its own; '' uses the condition's marker.
 * @property {string} summary Rules summary the players may be told.
 * @property {string} recovery How it ends (a note for the GM).
 * @property {string} gmNotes GM notes.
 * @property {number} level Level of a levelled effect (Exhaustion); 0 for none.
 * @property {string[]} ownedMarkerTokens Tokens that carry its marker because Condition Tracker put it there.
 * @property {string} reference Caller's reference (another Mod's own id for it).
 * @property {string} origin The Mod that added it, or ''.
 * @property {number} createdAt Creation epoch timestamp.
 * @property {number} updatedAt Last update epoch timestamp.
 */

/**
 * Returns the savedEffects map from state, initialising it if absent.
 *
 * @returns {object} savedEffects map keyed by targetTokenId.
 */
function getSavedEffectsMap() {
  const trackerState = ensureState();
  if (!isRecord(trackerState.savedEffects)) {
    trackerState.savedEffects = {};
  }
  return trackerState.savedEffects;
}

/**
 * Returns the key of the bucket a saved effect is kept in: its token's id, or
 * "char:" and its character's id.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @returns {string} Bucket key.
 */
export function bucketKey(effect) {
  return effect.scope === SAVED_SCOPE_CHARACTER && effect.targetCharacterId
    ? `${SAVED_CHARACTER_PREFIX}${effect.targetCharacterId}`
    : effect.targetTokenId;
}

/**
 * Gives a saved effect made before 1.5.0 the fields it lacks. It keeps its id
 * and its token scope, and is not shown in combat until the GM says so.
 *
 * @param {SavedEffect} effect Saved-effect record (changed in place).
 * @returns {boolean} True when a field was added.
 */
function upgradeSavedEffect(effect) {
  const defaults = {
    scope: SAVED_SCOPE_TOKEN,
    showInCombat: false,
    showMarkerOutside: false,
    marker: '',
    summary: '',
    recovery: '',
    gmNotes: '',
    level: 0,
    ownedMarkerTokens: [],
    reference: '',
    origin: '',
  };
  let changed = false;
  for (const [key, value] of Object.entries(defaults)) {
    if (effect[key] === undefined) {
      effect[key] = Array.isArray(value) ? [] : value;
      changed = true;
    }
  }
  if (!VALID_SAVED_SCOPES.has(effect.scope)) {
    effect.scope = SAVED_SCOPE_TOKEN;
    changed = true;
  }
  return changed;
}

/**
 * Upgrades every stored saved effect and files each in its scope's bucket.
 *
 * @returns {number} Number of effects changed.
 */
export function migrateSavedEffects() {
  const map = getSavedEffectsMap();
  let changed = 0;
  for (const [key, list] of Object.entries(map)) {
    if (!Array.isArray(list)) {
      delete map[key];
      continue;
    }
    const effects = list.slice();
    for (const effect of effects) {
      if (upgradeSavedEffect(effect)) changed += 1;
      if (bucketKey(effect) !== key) {
        list.splice(list.indexOf(effect), 1);
        fileEffect(map, effect);
        changed += 1;
      }
    }
    if (list.length === 0) delete map[key];
  }
  return changed;
}

/**
 * Puts an effect in its bucket.
 *
 * @param {object} map Saved-effects map.
 * @param {SavedEffect} effect Saved-effect record.
 * @returns {void}
 */
function fileEffect(map, effect) {
  const key = bucketKey(effect);
  if (!Array.isArray(map[key])) {
    map[key] = [];
  }
  map[key].push(effect);
}

/**
 * Creates a new saved-effect record with all required fields populated.
 *
 * @param {object} fields Effect field overrides.
 * @returns {SavedEffect} Fully initialised saved-effect record.
 */
export function createSavedEffect(fields) {
  const now = Date.now();
  return {
    id: createId(),
    visibility: fields.visibility || SAVED_VISIBILITY_GM,
    scope: VALID_SAVED_SCOPES.has(fields.scope) ? fields.scope : SAVED_SCOPE_TOKEN,
    condition: fields.condition || 'Other',
    other: fields.other || '',
    targetTokenId: fields.targetTokenId || '',
    targetCharacterId: fields.targetCharacterId || '',
    sourceTokenId: fields.sourceTokenId || '',
    sourceCharacterId: fields.sourceCharacterId || '',
    subjectTokenId: fields.subjectTokenId || '',
    duration: isRecord(fields.duration) ? fields.duration : { type: DURATION_UNTIL_REMOVED },
    publicLabel: fields.publicLabel || '',
    gmLabel: fields.gmLabel || fields.other || '',
    snooze: null,
    lastReminderTurnKey: '',
    showInCombat: Boolean(fields.showInCombat),
    showMarkerOutside: Boolean(fields.showMarkerOutside),
    marker: toText(fields.marker),
    summary: toText(fields.summary),
    recovery: toText(fields.recovery),
    gmNotes: toText(fields.gmNotes),
    level: Number.isInteger(fields.level) && fields.level > 0 ? fields.level : 0,
    ownedMarkerTokens: [],
    reference: toText(fields.reference),
    origin: toText(fields.origin),
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Returns the saved effects on a token: its own and those of the character
 * it represents.
 *
 * @param {string} targetTokenId Target token id.
 * @returns {SavedEffect[]} Saved effects for that token.
 */
export function getSavedEffectsForToken(targetTokenId) {
  const map = getSavedEffectsMap();
  const own = Array.isArray(map[targetTokenId]) ? map[targetTokenId] : [];
  const token = getGraphicToken(targetTokenId);
  const characterId = token ? toText(token.get('represents')) : '';
  return characterId ? [...own, ...getSavedEffectsForCharacter(characterId)] : own;
}

/**
 * Returns the character-scoped saved effects of a character.
 *
 * @param {string} characterId Character id.
 * @returns {SavedEffect[]} Saved effects.
 */
export function getSavedEffectsForCharacter(characterId) {
  const list = getSavedEffectsMap()[`${SAVED_CHARACTER_PREFIX}${characterId}`];
  return Array.isArray(list) ? list : [];
}

/**
 * Returns the token-scoped saved effects kept for one token id.
 *
 * @param {string} tokenId Token id.
 * @returns {SavedEffect[]} Saved effects.
 */
export function getTokenScopedEffects(tokenId) {
  const list = getSavedEffectsMap()[tokenId];
  return Array.isArray(list) ? list : [];
}

/**
 * Returns all saved effects across every token.
 *
 * @returns {SavedEffect[]} All saved effects in state.
 */
export function getAllSavedEffects() {
  const effects = [];
  for (const list of Object.values(getSavedEffectsMap())) {
    if (Array.isArray(list)) {
      effects.push(...list);
    }
  }
  return effects;
}

/**
 * Finds a saved effect by its unique id, searching all token buckets.
 *
 * @param {string} id Saved-effect id.
 * @returns {SavedEffect|null} Matching effect, or null when not found.
 */
export function findSavedEffect(id) {
  for (const list of Object.values(getSavedEffectsMap())) {
    if (!Array.isArray(list)) continue;
    const effect = list.find((e) => e.id === id);
    if (effect) return effect;
  }
  return null;
}

/**
 * Adds a saved effect to persistent state.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @returns {SavedEffect} The saved effect.
 */
export function addSavedEffect(effect) {
  fileEffect(getSavedEffectsMap(), effect);
  return effect;
}

/**
 * Applies a partial update to an existing saved effect.
 *
 * @param {string} id Saved-effect id.
 * @param {object} updates Fields to merge onto the existing record.
 * @returns {SavedEffect|null} Updated record, or null when not found.
 */
export function updateSavedEffect(id, updates) {
  const map = getSavedEffectsMap();
  for (const [key, list] of Object.entries(map)) {
    if (!Array.isArray(list)) continue;
    const idx = list.findIndex((e) => e.id === id);
    if (idx !== -1) {
      const updated = { ...list[idx], ...updates, updatedAt: Date.now() };
      if (bucketKey(updated) === key) {
        list[idx] = updated;
      } else {
        list.splice(idx, 1);
        if (list.length === 0) delete map[key];
        fileEffect(map, updated);
      }
      return updated;
    }
  }
  return null;
}

/**
 * Removes a saved effect from state by id.
 *
 * @param {string} id Saved-effect id.
 * @returns {SavedEffect|null} The removed record, or null when not found.
 */
export function removeSavedEffect(id) {
  const map = getSavedEffectsMap();
  for (const [tokenId, list] of Object.entries(map)) {
    if (!Array.isArray(list)) continue;
    const idx = list.findIndex((e) => e.id === id);
    if (idx !== -1) {
      const [removed] = list.splice(idx, 1);
      if (list.length === 0) {
        delete map[tokenId];
      }
      return removed;
    }
  }
  return null;
}

/**
 * Removes the token-scoped saved effects of a token, when it is deleted.
 * A character's effects stay: they belong to the character, not the token.
 *
 * @param {string} tokenId Target token id.
 * @returns {SavedEffect[]} The removed effects.
 */
export function removeSavedEffectsForToken(tokenId) {
  const map = getSavedEffectsMap();
  const list = map[tokenId];
  if (!Array.isArray(list)) return [];
  delete map[tokenId];
  return list;
}

/**
 * Clears combat-scoped snoozes from all saved effects.
 *
 * Called when the Turn Tracker becomes empty (combat ends) so effects
 * snoozed for "this combat" resume reminders at the start of the next combat.
 *
 * @returns {number} Number of snoozes cleared.
 */
export function clearCombatSnoozes() {
  let cleared = 0;
  for (const effect of getAllSavedEffects()) {
    if (effect.snooze?.scope === 'combat') {
      updateSavedEffect(effect.id, { snooze: null });
      cleared += 1;
    }
  }
  return cleared;
}

/**
 * Returns a marker without the number Roll20 shows on it ("poison@3" → "poison").
 *
 * @param {string} marker Marker text.
 * @returns {string} Marker without its number.
 */
function markerBase(marker) {
  return toText(marker).split('@')[0];
}

/**
 * Returns the marker a saved effect shows, numbered with its level. A GM-only
 * effect shows none, since a marker would give it away.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @returns {string} Marker, or ''.
 */
export function effectMarker(effect) {
  if (!effect || effect.visibility === SAVED_VISIBILITY_GM) return '';
  const config = ensureState().config;
  const marker = toText(effect.marker) || toText(config.markers?.[effect.condition]);
  if (!marker) return '';
  return effect.level > 0 ? `${marker.split('@')[0]}@${effect.level}` : marker;
}

/**
 * Returns true when a saved effect keeps a marker on a token outside combat.
 *
 * @param {string} tokenId Token id.
 * @param {string} marker Marker name or tag.
 * @param {string} [ignoredEffectId] Saved effect to leave out.
 * @returns {boolean} True when one still needs it.
 */
export function isMarkerNeededBySavedEffect(tokenId, marker, ignoredEffectId = '') {
  const base = markerBase(marker);
  return getSavedEffectsForToken(tokenId).some(
    (effect) =>
      effect.id !== ignoredEffectId &&
      effect.showMarkerOutside &&
      markerBase(effectMarker(effect)) === base &&
      base !== ''
  );
}
