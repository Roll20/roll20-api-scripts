import { gmLine, gmWarning } from './chat.js';
import {
  debugDeathSaves,
  watchDeathSaveAttrs,
  whisperCharacterAttrs,
  whisperDeathSaveWatchStatus,
} from './deathsave-debug.js';
import { countDeathSaves, resolveDeathSaveSnapshotEntry } from './deathsave-fields.js';
import {
  collectDeathSaveWatchValues,
  collectDeathSaveWatchValuesWithFallback,
  ensureDeathSaveWatchForCharacter,
  getConfiguredDeathSaveWatchAttrs,
  resetDeathSaveFieldStatus,
} from './deathsave-probe.js';
import { DEFAULTS } from './defaults.js';
import { playDeath } from './fx.js';
import { describeMarkerSetting, markerTagExists, whisperMarkerList } from './markers.js';
import { normalizeAttrName, normalizeMarkerName, parseAttrList } from './normalize.js';
import { getSmartAoeZeroHpMarkerOn } from './observers.js';
import { deathSavesActive, describeOwner, ownsArea } from './owners.js';
import { menuForceUpdate } from './refresh.js';
import { refuseSetting } from './refusals.js';
import { rich } from './text.js';

/**
 * Clears the configured dying/stable markers from all objects-layer tokens.
 * Called when the feature is disabled or a marker is reconfigured.
 */
export function clearAllDeathSaveMarkers() {
  findObjs({ type: 'graphic', subtype: 'token', layer: 'objects' }).forEach((t) =>
    t.set(buildDeathSaveMarkerPatch(false, false, false)),
  );
}
/**
 * Builds a token patch for death-save marker channels, skipping channels whose
 * marker tag is intentionally blank (disabled).
 *
 * @param {boolean} dyingOn  - Whether dying marker should be on.
 * @param {boolean} stableOn - Whether stable marker should be on.
 * @param {boolean} deadOn   - Whether status_dead should be on.
 * @returns {object} token.set-compatible patch.
 */
export function buildDeathSaveMarkerPatch(dyingOn, stableOn, deadOn) {
  const s = state.HealthColors;
  const patch = { status_dead: !!deadOn };
  if (s.dsDyingMarker) patch[`status_${s.dsDyingMarker}`] = !!dyingOn;
  if (s.dsStableMarker) patch[`status_${s.dsStableMarker}`] = !!stableOn;
  return patch;
}
/**
 * Enables/disables Death Save Integration and refreshes tokens. On disable, lingering
 * dying/stable markers are cleared.
 *
 * @param {boolean} enable - Desired state.
 */
export function setDeathSaves(enable) {
  const s = state.HealthColors;
  s.deathSavesOn = enable;
  if (enable) {
    gmLine(rich('deathSaves.enabled'));
    // Flag a dying or stable marker that will not show (such as a bare 'unconscious').
    [
      ['markerMissingDying', s.dsDyingMarker],
      ['markerMissingStable', s.dsStableMarker],
    ].forEach(([key, tag]) => {
      if (tag && !markerTagExists(tag)) gmWarning(rich(`deathSaves.${key}`, { tag }));
    });
  } else {
    clearAllDeathSaveMarkers();
    gmLine(rich('deathSaves.disabled'));
  }
  menuForceUpdate();
}
/**
 * Tells the GM a marker setting changed, with a warning when the marker is not in this game.
 *
 * @param {'dying'|'stable'} kind - Which marker.
 * @param {string} tag - The new tag ('' when turned off).
 */
function reportMarkerSetting(kind, tag) {
  const { html, ok } = describeMarkerSetting(kind, tag);
  if (ok) gmLine(html);
  else gmWarning(html);
}
/**
 * Applies the dying/stable/dead marker to a token from synced save counts.
 * Above 0 HP all death markers are cleared. Otherwise: 3+ failures → dead (Red X,
 * plays the death sound once on entering dead); 3+ successes → stable; else dying.
 * When the token carries a SmartAoE 0 HP marker, that marker stands in for dying (no dying
 * marker is added) and is left in place.
 *
 * @param {object} token - Roll20 token graphic object.
 * @param {number} succ  - Number of recorded successes.
 * @param {number} fail  - Number of recorded failures.
 * @returns {string} The resulting state label ('alive' | 'dead' | 'stable' | 'dying').
 */
export function applyDeathSaveMarker(token, succ, fail) {
  const s = state.HealthColors;
  const cur = Number.parseInt(token.get(`${s.auraBar}_value`), 10);
  if (Number.isFinite(cur) && cur > 0) {
    token.set(buildDeathSaveMarkerPatch(false, false, false));
    return 'alive';
  }
  // A SmartAoE 0 HP marker stands in for "dying", and is never removed by HealthColors.
  const smartAoeMarker = getSmartAoeZeroHpMarkerOn(token);
  const patch = (dyingOn, stableOn, deadOn) => {
    const changes = buildDeathSaveMarkerPatch(dyingOn && !smartAoeMarker, stableOn, deadOn);
    if (smartAoeMarker) delete changes[`status_${smartAoeMarker}`];
    return changes;
  };
  if (fail >= 3) {
    if (s.auraDeadFX !== 'None' && !token.get('status_dead')) playDeath(s.auraDeadFX);
    token.set(patch(false, false, true));
    return 'dead';
  }
  if (succ >= 3) {
    token.set(patch(false, true, false));
    return 'stable';
  }
  token.set(patch(true, false, false));
  return 'dying';
}
/**
 * Forces an immediate death-save marker resync for selected tokens.
 * Useful after imports, sheet migrations, or when external updates did not
 * emit a legacy `change:attribute` event.
 *
 * @param {object} msg - Roll20 chat message with a populated `selected` array.
 */
export function syncDeathSavesNow(msg) {
  const s = state.HealthColors;
  if (!s.deathSavesOn) {
    gmLine(rich('deathSaves.isOff'));
    return;
  }
  if (!ownsArea('deathSaves')) {
    gmLine(rich('deathSaves.handledBy', { owner: describeOwner('deathSaves') }));
    return;
  }

  const selected = msg.selected || [];
  if (!selected.length) {
    gmLine(rich('deathSaves.selectForSync'));
    return;
  }

  const seen = {};
  let synced = 0;
  let skippedNpc = 0;
  let skippedNoCharacter = 0;

  for (const sel of selected) {
    const token = getObj('graphic', sel._id);
    if (!token) continue;

    const characterId = token.get('represents');
    if (!characterId) {
      skippedNoCharacter += 1;
      continue;
    }
    if (seen[characterId]) continue;
    seen[characterId] = true;

    const character = getObj('character', characterId);
    if (!character) {
      skippedNoCharacter += 1;
      continue;
    }

    const isPlayer = String(character.get('controlledby') || '') !== '';
    if (!isPlayer) {
      skippedNpc += 1;
      continue;
    }

    ensureDeathSaveWatchForCharacter(character, s);
    syncDeathSaveMarkersForCharacter(characterId, s);
    synced += 1;
  }

  gmLine(rich('deathSaves.syncQueued', { synced, npcs: skippedNpc, unlinked: skippedNoCharacter }));
}
/**
 * Builds resolved success/failure counts from a character's watch snapshot.
 *
 * @param {string} characterId - Roll20 character id.
 * @param {object} s           - HealthColors state object.
 * @param {object} [snapshotOverride] - Optional pre-resolved watch snapshot map.
 * @returns {{succ:number, fail:number}} Parsed death-save counters.
 */
export function getDeathSaveCountsFromSnapshot(characterId, s, snapshotOverride) {
  const watched = getConfiguredDeathSaveWatchAttrs(s);
  const snapshot =
    snapshotOverride || s.dsAttrWatch?.[characterId] || collectDeathSaveWatchValues(characterId, watched);

  const valueFor = (name) => {
    const entry = resolveDeathSaveSnapshotEntry(snapshot, name);
    return entry.exists ? String(entry.value ?? '') : '';
  };

  const succRaw = parseAttrList(s.dsSuccessAttr)
    .map((name) => valueFor(name))
    .join(',');
  const failRaw = parseAttrList(s.dsFailureAttr)
    .map((name) => valueFor(name))
    .join(',');

  return {
    succ: countDeathSaves(succRaw),
    fail: countDeathSaves(failRaw),
  };
}
/**
 * Resolves whether a watched attribute belongs to success/failure tracking.
 *
 * @param {string} attrName - Lowercase attribute name.
 * @param {object} s        - HealthColors state object.
 * @returns {('success'|'failure'|null)} Attribute bucket kind.
 */
export function getDeathSaveAttrKind(attrName, s) {
  const lowered = String(attrName || '')
    .trim()
    .toLowerCase();
  if (!lowered) return null;
  if (
    parseAttrList(s.dsSuccessAttr)
      .map((n) => n.toLowerCase())
      .includes(lowered)
  ) {
    return 'success';
  }
  if (
    parseAttrList(s.dsFailureAttr)
      .map((n) => n.toLowerCase())
      .includes(lowered)
  ) {
    return 'failure';
  }
  return null;
}
/**
 * Applies current watched death-save counts to all objects-layer tokens for a character.
 *
 * @param {string} characterId                         - Roll20 character id.
 * @param {object} s                                   - HealthColors state object.
 * @param {{kind:('success'|'failure'|null),becameChecked:boolean}} [changeHint]
 *        Hint from the current watched-attribute event. When a new check is registered,
 *        this helps decide whether to show stable (new success) or dying (new failure)
 *        without relying solely on aggregate counts.
 */
export function syncDeathSaveMarkersForCharacter(characterId, s, changeHint) {
  if (!deathSavesActive(s)) return;

  const character = getObj('character', characterId);
  if (!character) return;

  const isPlayer = String(character.get('controlledby') || '') !== '';
  if (!isPlayer) return;

  const watched = getConfiguredDeathSaveWatchAttrs(s);
  collectDeathSaveWatchValuesWithFallback(character, watched, (resolvedSnapshot) => {
    if (!deathSavesActive()) return;
    if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) s.dsAttrWatch = {};
    s.dsAttrWatch[characterId] = resolvedSnapshot;

    const { succ, fail } = getDeathSaveCountsFromSnapshot(characterId, s, resolvedSnapshot);
    let desired = '';
    if (fail >= 3) desired = 'dead';
    else if (changeHint?.becameChecked && changeHint.kind === 'failure') desired = 'dying';
    else if (succ >= 3) desired = 'stable';
    else if (succ === 0 && fail === 0) desired = 'keep';
    else desired = 'dying';

    findObjs({ type: 'graphic', represents: characterId, layer: 'objects' }).forEach((token) => {
      const hp = Number.parseInt(token.get(`${s.auraBar}_value`), 10);

      if (desired === 'keep') {
        // A mass clear at 0 HP (e.g., sheet reset) should not force a state transition.
        // Keep whichever state marker is currently present for downed tokens.
        if (Number.isFinite(hp) && hp > 0) {
          applyDeathSaveMarker(token, 0, 0);
          return;
        }
        const hasDying = s.dsDyingMarker ? token.get(`status_${s.dsDyingMarker}`) : false;
        const hasStable = s.dsStableMarker ? token.get(`status_${s.dsStableMarker}`) : false;
        const hasDead = token.get('status_dead');
        if (!(hasDying || hasStable || hasDead)) applyDeathSaveMarker(token, 0, 1);
        return;
      }

      if (desired === 'dead') {
        applyDeathSaveMarker(token, 0, 3);
        return;
      }
      if (desired === 'stable') {
        applyDeathSaveMarker(token, 3, 0);
        return;
      }
      applyDeathSaveMarker(token, 0, 1);
    });
  });
}
/**
 * Sets the death-save success or failure fields; a blank value keeps them, and one that
 * cannot be used is refused.
 *
 * @param {string} key - 'dsSuccessAttr' or 'dsFailureAttr'.
 * @param {string} arg - Field name or comma-separated list.
 * @returns {boolean} False when the value was refused.
 */
function setDeathSaveFields(key, arg) {
  const s = state.HealthColors;
  const fields = arg ? normalizeAttrName(arg, undefined) : s[key];
  if (fields === undefined) {
    refuseSetting(key, arg, DEFAULTS[key]);
    return false;
  }
  s[key] = fields;
  return true;
}
/**
 * Routes the `!aura deathsaves ...` configuration subcommands (all GM-only):
 *   on | off | toggle      - enable/disable Death Save Integration
 *   success | failure <a>  - set the attribute name(s) (single or comma-separated list)
 *   dyingmarker | stablemarker - set the dying / stable status markers
 *   markers                - list the campaign's available status-marker tags
 *   attrs [filter]         - list the selected character's legacy attributes (debug)
 *   watch [status|reset|off] - status/arm/refresh/disable live watcher for ds attrs
 *   watchstatus            - alias for `watch status`
 *   sync                   - immediately resync selected PCs from configured ds fields
 *   debug                  - per-token diagnostic for the current selection
 *
 * @param {object}   msg   - Roll20 chat message object.
 * @param {string[]} parts - Whitespace-split message content.
 * @returns {boolean} True when the GM configuration menu should be re-shown afterwards.
 */
export function handleDeathSaves(msg, parts) {
  const s = state.HealthColors;
  const sub = (parts[2] || '').toLowerCase();
  const arg = parts.slice(3).join(' ').trim();

  switch (sub) {
    case 'on':
      setDeathSaves(true);
      break;
    case 'off':
      setDeathSaves(false);
      break;
    case 'toggle':
      setDeathSaves(!s.deathSavesOn);
      break;
    case 'success':
      if (!setDeathSaveFields('dsSuccessAttr', arg)) return false;
      resetDeathSaveFieldStatus();
      gmLine(rich('deathSaves.successSet', { fields: s.dsSuccessAttr }));
      break;
    case 'failure':
      if (!setDeathSaveFields('dsFailureAttr', arg)) return false;
      resetDeathSaveFieldStatus();
      gmLine(rich('deathSaves.failureSet', { fields: s.dsFailureAttr }));
      break;
    case 'dyingmarker':
      clearAllDeathSaveMarkers();
      s.dsDyingMarker = normalizeMarkerName(arg, s.dsDyingMarker);
      reportMarkerSetting('dying', s.dsDyingMarker);
      menuForceUpdate();
      break;
    case 'stablemarker':
      clearAllDeathSaveMarkers();
      s.dsStableMarker = normalizeMarkerName(arg, s.dsStableMarker);
      reportMarkerSetting('stable', s.dsStableMarker);
      menuForceUpdate();
      break;
    case 'markers':
      whisperMarkerList();
      return false;
    case 'attrs':
      whisperCharacterAttrs(msg, arg);
      return false;
    case 'watch':
      watchDeathSaveAttrs(msg, arg);
      return false;
    case 'watchstatus':
      whisperDeathSaveWatchStatus();
      return false;
    case 'sync':
      // Manual resync is the escape hatch after a sheet change: drop learned
      // field-name knowledge so detection runs fresh.
      resetDeathSaveFieldStatus();
      syncDeathSavesNow(msg);
      return false;
    case 'debug':
      debugDeathSaves(msg);
      return false;
    default:
      gmLine(rich('deathSaves.usage'));
  }
  return true;
}
