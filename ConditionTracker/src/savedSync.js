// Carries Saved Effects into the Turn Tracker and back out.
//
// A Saved Effect set to show in combat gets a row under each of its
// creatures whenever they are in the Turn Tracker: a token-scoped effect
// under its token, a character's effect under every token of that
// character. The row is a "carried" active condition: a view of the saved
// record, linked to it by savedEffectId, that sends no start or end events.
//
// syncSavedEffects() compares the rows there are with the rows there should
// be, and adds and removes the difference, so running it again after the
// Turn Tracker is reopened, reordered or rerolled, or the sandbox restarts,
// still leaves one row per effect and token. Removing a carried row by hand
// hides that effect on that token for the rest of the combat.

import { htmlTable, whisperGms } from './chat.js';
import {
  SAVED_SCOPE_CHARACTER,
  SAVED_VISIBILITY_GM,
  SAVED_VISIBILITY_MASKED,
} from './constants.js';
import { getConditionLabel } from './conditions.js';
import { t } from './i18n.js';
import {
  applyMarker,
  getTokenMarkers,
  isMarkerStillRequired,
  removeMarkerIfUnused,
  setTokenMarkers,
} from './markers.js';
import { characterTokens } from './records.js';
import {
  effectMarker,
  findSavedEffect,
  getAllSavedEffects,
  getSavedEffectsForToken,
  updateSavedEffect,
} from './savedEffects.js';
import {
  addActiveCondition,
  ensureState,
  getActiveConditions,
  getConfig,
  getRuntimeMap,
  setActiveConditions,
} from './state.js';
import {
  getConditionIdFromRow,
  getTokenRowId,
  getTurnOrder,
  insertConditionRows,
  refreshConditionRows,
  removeConditionRows,
  setTurnOrder,
} from './turnOrder.js';
import { createId, escapeHtml, getGraphicToken, getPublicTokenName, toText } from './utils.js';

let syncing = false;

/**
 * Returns the key of one effect on one token.
 *
 * @param {string} effectId Saved-effect id.
 * @param {string} tokenId Token id.
 * @returns {string} Key.
 */
export function carriedKey(effectId, tokenId) {
  return `${effectId}|${tokenId}`;
}

/**
 * Returns the label a saved effect shows the GM, with its level.
 *
 * @param {object} effect Saved effect.
 * @param {string} [locale] Locale.
 * @returns {string} Label.
 */
export function savedGmLabel(effect, locale = getConfig().language) {
  const label = effect.gmLabel || effect.other || getConditionLabel(effect.condition, locale);
  return effect.level > 0 ? `${label} ${effect.level}` : label;
}

/**
 * Returns the label a saved effect's row shows the players: a masked
 * effect's public label, else its GM label.
 *
 * @param {object} effect Saved effect.
 * @param {string} [visibility] Visibility to show it with (a promotion may differ).
 * @returns {string} Label.
 */
export function savedRowLabel(effect, visibility = effect.visibility) {
  if (visibility === SAVED_VISIBILITY_MASKED && effect.publicLabel) {
    return effect.level > 0 ? `${effect.publicLabel} ${effect.level}` : effect.publicLabel;
  }
  return savedGmLabel(effect);
}

/**
 * Returns the tokens in the Turn Tracker, in order and without repeats.
 *
 * @param {object[]} rows Turn Tracker rows.
 * @returns {string[]} Token ids.
 */
function trackerTokenIds(rows) {
  return [...new Set(rows.map(getTokenRowId).filter(Boolean))];
}

/**
 * Builds the carried row record of an effect on a token.
 *
 * @param {object} effect Saved effect.
 * @param {Graphic} token Token the row sits under.
 * @param {string} visibility Visibility the row shows.
 * @returns {object} Active condition record.
 */
export function buildCarriedRecord(effect, token, visibility) {
  const targetName = getPublicTokenName(token);
  const source = effect.sourceTokenId ? getGraphicToken(effect.sourceTokenId) : null;
  const id = createId();
  const shown = { ...effect, visibility };
  return {
    id,
    carried: true,
    savedEffectId: effect.id,
    rowVisibility: visibility,
    sourceTokenId: token.id,
    subjectTokenId: '',
    targetTokenId: token.id,
    sourceCharacterId: effect.sourceCharacterId || '',
    targetCharacterId: toText(token.get('represents')),
    subjectCharacterId: '',
    sourceName: source ? getPublicTokenName(source) : targetName,
    subjectName: '',
    targetName,
    condition: effect.condition,
    customText: effect.other || '',
    displayText: savedRowLabel(effect, visibility),
    marker: effectMarker(shown),
    markerTokenId: token.id,
    markerOwned: false,
    level: effect.level || 0,
    turnOrderCustomId: id,
    duration: { type: 'untilRemoved' },
    createdAt: Date.now(),
  };
}

/**
 * Puts a numbered or plain marker on a token, replacing the same marker with
 * another number.
 *
 * @param {Graphic} token Token.
 * @param {string} marker Marker, maybe "name@3".
 * @returns {boolean} True when Condition Tracker added or changed it.
 */
export function putMarker(token, marker) {
  if (!token || !marker) return false;
  const base = marker.split('@')[0];
  if (!marker.includes('@')) {
    return applyMarker(token, marker);
  }
  const markers = getTokenMarkers(token);
  if (markers.includes(marker)) return false;
  const others = markers.filter((m) => m.split('@')[0] !== base);
  setTokenMarkers(token, [...others, marker]);
  return true;
}

/**
 * Returns the effects that should have a row on a token, and how each shows.
 *
 * @param {string} tokenId Token id.
 * @param {object} hidden Effects hidden this combat, by key.
 * @param {object} promoted Effects promoted by hand this combat, by key.
 * @returns {Map<string, {effect: object, visibility: string}>} Wanted rows by key.
 */
function wantedOnToken(tokenId, hidden, promoted) {
  const wanted = new Map();
  for (const effect of getSavedEffectsForToken(tokenId)) {
    const key = carriedKey(effect.id, tokenId);
    if (hidden[key]) continue;
    if (promoted[key]) {
      wanted.set(key, { effect, visibility: promoted[key] });
    } else if (effect.showInCombat && effect.visibility !== SAVED_VISIBILITY_GM) {
      wanted.set(key, { effect, visibility: effect.visibility });
    }
  }
  return wanted;
}

/**
 * Returns the rows that should be in the Turn Tracker now.
 *
 * @param {object[]} rows Turn Tracker rows.
 * @returns {Map<string, {effect: object, visibility: string, tokenId: string}>} Wanted rows.
 */
function wantedRows(rows) {
  const hidden = getRuntimeMap('hiddenSavedRows');
  const promoted = getRuntimeMap('promotedSavedRows');
  const tokenIds = new Set(trackerTokenIds(rows));
  // A row promoted by hand stays while its token is on the map, even if the
  // token has no turn of its own.
  for (const key of Object.keys(promoted)) {
    tokenIds.add(key.split('|')[1]);
  }
  const wanted = new Map();
  for (const tokenId of tokenIds) {
    if (!getGraphicToken(tokenId)) continue;
    for (const [key, entry] of wantedOnToken(tokenId, hidden, promoted)) {
      wanted.set(key, { ...entry, tokenId });
    }
  }
  return wanted;
}

/**
 * Makes the carried rows match the Turn Tracker and the Saved Effects.
 *
 * @param {object} [options] Options.
 * @param {boolean} [options.report] Whisper the GM what changed.
 * @param {boolean} [options.restoreHidden] Bring back rows the GM removed by hand this combat.
 * @returns {{added: object[], removed: number, updated: number}} What changed.
 */
export function syncSavedEffects({ report = false, restoreHidden = false } = {}) {
  const result = { added: [], removed: 0, updated: 0 };
  if (syncing) return result;
  syncing = true;
  if (restoreHidden) {
    ensureState().runtime.hiddenSavedRows = {};
  }
  try {
    const rows = getTurnOrder();
    const wanted = wantedRows(rows);
    const rowIds = new Set(rows.map(getConditionIdFromRow).filter(Boolean));
    const kept = new Set();
    const drop = [];
    const refresh = [];

    for (const record of getActiveConditions().filter((c) => c.carried)) {
      const key = carriedKey(record.savedEffectId, record.targetTokenId);
      const entry = wanted.get(key);
      if (!entry || kept.has(key) || !rowIds.has(record.id)) {
        drop.push(record);
        continue;
      }
      kept.add(key);
      if (updateCarried(record, entry)) refresh.push(record);
    }

    result.removed = dropCarried(drop);
    result.updated = refreshConditionRows(refresh);
    result.added = addCarried([...wanted].filter(([key]) => !kept.has(key)));
    removeDuplicateRows();
  } finally {
    syncing = false;
  }
  if (report || result.added.length > 0) {
    whisperSyncSummary(result, report);
  }
  return result;
}

/**
 * Brings a carried record up to date with its effect.
 *
 * @param {object} record Carried record.
 * @param {object} entry Wanted row.
 * @returns {boolean} True when its row text or value changed.
 */
function updateCarried(record, entry) {
  const label = savedRowLabel(entry.effect, entry.visibility);
  const marker = effectMarker({ ...entry.effect, visibility: entry.visibility });
  if (marker !== record.marker) {
    if (record.marker) removeMarkerIfUnused(record);
    record.marker = marker;
    record.markerOwned = putMarker(getGraphicToken(record.targetTokenId), marker);
  }
  const token = getGraphicToken(record.targetTokenId);
  if (token) record.targetName = getPublicTokenName(token);
  if (label === record.displayText && (entry.effect.level || 0) === (record.level || 0)) {
    return false;
  }
  record.displayText = label;
  record.level = entry.effect.level || 0;
  record.rowVisibility = entry.visibility;
  return true;
}

/**
 * Adds rows for wanted effects that have none, in one Turn Tracker write.
 *
 * @param {Array<[string, object]>} entries Wanted rows by key.
 * @returns {object[]} The records added.
 */
function addCarried(entries) {
  const records = [];
  for (const [, entry] of entries) {
    const token = getGraphicToken(entry.tokenId);
    if (!token) continue;
    const record = buildCarriedRecord(entry.effect, token, entry.visibility);
    if (getConfig().useMarkers && record.marker) {
      record.markerOwned = putMarker(token, record.marker);
    }
    addActiveCondition(record);
    records.push(record);
  }
  insertConditionRows(records);
  return records;
}

/**
 * Takes carried records and their rows away, and their markers where no one
 * else needs them. Their Saved Effects stay.
 *
 * @param {object[]} records Carried records.
 * @returns {number} Records removed.
 */
export function dropCarried(records) {
  if (records.length === 0) return 0;
  const ids = new Set(records.map((r) => r.id));
  setActiveConditions(getActiveConditions().filter((c) => !ids.has(c.id)));
  removeConditionRows(ids);
  for (const record of records) {
    removeMarkerIfUnused(record);
  }
  return records.length;
}

/**
 * Removes second rows of one record, left by racing Turn Tracker writes.
 *
 * @returns {void}
 */
function removeDuplicateRows() {
  const rows = getTurnOrder();
  const seen = new Set();
  const remaining = rows.filter((row) => {
    const id = getConditionIdFromRow(row);
    if (!id) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  if (remaining.length !== rows.length) {
    setTurnOrder(remaining);
  }
}

/**
 * Hides a carried row's effect on its token for the rest of this combat,
 * after the GM removed the row by hand.
 *
 * @param {object} record Carried record.
 * @returns {void}
 */
export function hideCarried(record) {
  const key = carriedKey(record.savedEffectId, record.targetTokenId);
  getRuntimeMap('hiddenSavedRows')[key] = true;
  delete getRuntimeMap('promotedSavedRows')[key];
}

/**
 * Shows a saved effect in this combat on a token, as the GM's promotion asked.
 *
 * @param {object} effect Saved effect.
 * @param {string} tokenId Token id.
 * @param {string} visibility Visibility the row shows.
 * @returns {object|null} The carried record, or null when the token is gone.
 */
export function promoteSaved(effect, tokenId, visibility) {
  const key = carriedKey(effect.id, tokenId);
  delete getRuntimeMap('hiddenSavedRows')[key];
  getRuntimeMap('promotedSavedRows')[key] = visibility;
  syncSavedEffects();
  return (
    getActiveConditions().find(
      (c) => c.carried && c.savedEffectId === effect.id && c.targetTokenId === tokenId
    ) || null
  );
}

/**
 * Forgets the GM's promotions of an effect, so it shows as its own settings say.
 *
 * @param {string} effectId Saved-effect id.
 * @returns {void}
 */
export function forgetPromotions(effectId) {
  const promoted = getRuntimeMap('promotedSavedRows');
  for (const key of Object.keys(promoted)) {
    if (key.startsWith(`${effectId}|`)) delete promoted[key];
  }
}

/**
 * Forgets the combat's hidden and promoted rows, when combat ends.
 *
 * @returns {void}
 */
export function endCombat() {
  const runtime = ensureState().runtime;
  runtime.hiddenSavedRows = {};
  runtime.promotedSavedRows = {};
  syncSavedEffects();
  refreshOutsideMarkers();
}

/**
 * Returns the tokens a saved effect is on.
 *
 * @param {object} effect Saved effect.
 * @returns {Graphic[]} Tokens.
 */
export function effectTokens(effect) {
  if (effect.scope === SAVED_SCOPE_CHARACTER) {
    return characterTokens(effect.targetCharacterId);
  }
  const token = getGraphicToken(effect.targetTokenId);
  return token ? [token] : [];
}

/**
 * Puts the effect's marker on its tokens when it is shown outside combat,
 * and takes it away where Condition Tracker put it when it no longer is.
 *
 * @param {object} effect Saved effect.
 * @returns {object} The effect as stored afterwards.
 */
export function updateOutsideMarkers(effect) {
  const marker = effectMarker(effect);
  const wanted = effect.showMarkerOutside && marker && getConfig().useMarkers;
  const owned = new Set(effect.ownedMarkerTokens || []);
  const tokens = effectTokens(effect);
  if (wanted) {
    for (const token of tokens) {
      if (putMarker(token, marker)) owned.add(token.id);
    }
  } else {
    clearOwnedMarkers(effect, marker || effect.lastMarker || '');
    owned.clear();
  }
  return (
    updateSavedEffect(effect.id, { ownedMarkerTokens: [...owned], lastMarker: marker }) || effect
  );
}

/**
 * Gives a token its character's saved-effect markers shown outside combat,
 * when it is placed (dragged in from the Journal on a new map) or linked to
 * the character. In combat the Turn Tracker brings the rows and markers.
 *
 * @param {Graphic} token Token.
 * @returns {void}
 */
export function markNewToken(token) {
  const characterId = toText(token?.get?.('represents'));
  if (!characterId) return;
  for (const effect of getAllSavedEffects()) {
    if (
      effect.showMarkerOutside &&
      effect.scope === SAVED_SCOPE_CHARACTER &&
      effect.targetCharacterId === characterId
    ) {
      updateOutsideMarkers(effect);
    }
  }
}

/**
 * Takes an effect's marker off the tokens where Condition Tracker put it,
 * unless something else still needs it there.
 *
 * @param {object} effect Saved effect.
 * @param {string} marker Marker to take off.
 * @returns {void}
 */
export function clearOwnedMarkers(effect, marker) {
  if (!marker) return;
  for (const tokenId of effect.ownedMarkerTokens || []) {
    const token = getGraphicToken(tokenId);
    if (!token || isMarkerStillRequired(tokenId, marker, '', effect.id)) continue;
    const base = marker.split('@')[0];
    const markers = getTokenMarkers(token);
    const next = markers.filter((m) => m.split('@')[0] !== base);
    if (next.length !== markers.length) setTokenMarkers(token, next);
  }
}

/**
 * Puts back the outside-combat markers of every saved effect (at start-up
 * and when combat ends, since other combat Mods may take markers off).
 *
 * @returns {void}
 */
export function refreshOutsideMarkers() {
  for (const effect of getAllSavedEffects()) {
    if (effect.showMarkerOutside) updateOutsideMarkers(effect);
  }
}

/**
 * Takes away an ended effect's rows and markers.
 *
 * @param {object} effect The saved effect, already removed from the store.
 * @returns {void}
 */
export function clearSavedPresence(effect) {
  const carried = getActiveConditions().filter((c) => c.carried && c.savedEffectId === effect.id);
  dropCarried(carried);
  clearOwnedMarkers(effect, effectMarker(effect) || effect.lastMarker || '');
  const hidden = getRuntimeMap('hiddenSavedRows');
  const promoted = getRuntimeMap('promotedSavedRows');
  for (const key of Object.keys({ ...hidden, ...promoted })) {
    if (key.startsWith(`${effect.id}|`)) {
      delete hidden[key];
      delete promoted[key];
    }
  }
}

/**
 * Returns the saved effect a carried record shows, or null.
 *
 * @param {object} record Carried record.
 * @returns {object|null} Saved effect.
 */
export function effectOfCarried(record) {
  return record?.savedEffectId ? findSavedEffect(record.savedEffectId) : null;
}

/**
 * Tells the GM which saved effects were brought into the Turn Tracker.
 *
 * @param {object} result Sync result.
 * @param {boolean} always Whisper even when nothing changed.
 * @returns {void}
 */
function whisperSyncSummary(result, always) {
  const locale = getConfig().language;
  const body = [];
  if (result.added.length === 0) {
    if (!always) return;
    body.push(t('ui.saved.sync.nothing', locale));
  } else {
    body.push(
      t('ui.saved.sync.added', locale, { count: result.added.length }),
      htmlTable(
        [t('ui.col.token', locale), t('ui.col.effect', locale)],
        result.added.map((record) => {
          const effect = findSavedEffect(record.savedEffectId);
          return [
            escapeHtml(record.targetName),
            escapeHtml(effect ? savedGmLabel(effect, locale) : record.displayText),
          ];
        })
      )
    );
  }
  if (always && result.removed > 0) {
    body.push(t('ui.saved.sync.removed', locale, { count: result.removed }));
  }
  whisperGms(t('ui.title.savedSync', locale), body);
}
