import { lookupUseColor } from './attributes.js';
import { SCRIPT_NAME, VERSION } from './constants.js';
import { ensureDeathSaveWatchForCharacter } from './deathsave-probe.js';
import { buildDeathSaveMarkerPatch } from './deathsaves.js';
import { maybeSpawnFX, playDeath } from './fx.js';
import { checkInstall } from './install.js';
import { getSmartAoeZeroHpMarkerOn } from './observers.js';
import { deathSavesActive, ownsArea } from './owners.js';
import { withAuraOpacity } from './shapes.js';
import { clearAuras, setShowNames, tokenSet } from './tokens.js';
import { percentToHex } from './utils.js';

/**
 * Reads a prior token value from either a plain snapshot object or a Roll20 object.
 * Supports external scripts that pass JSON-cloned snapshots (no .get method).
 *
 * @param {object} prev - Previous token snapshot.
 * @param {string} key  - Property key to read (e.g. 'bar1_value').
 * @returns {string|number|undefined} Raw previous value when available.
 */
export function getPrevBarValue(prev, key) {
  if (!prev) return undefined;
  if (Object.hasOwn(prev, key)) return prev[key];
  if (typeof prev.get === 'function') return prev.get(key);
  return undefined;
}
/**
 * Reports whether the health bar's max, its attribute link, or the token's character
 * changed in this event. Any of these can turn a token that was previously skipped
 * (empty max, no character) into one that should be coloured, without the bar's
 * current value moving at all — e.g. the 5e Shaped sheet computes HP max from the
 * sheet after the token is placed, or the GM links the bar in token settings.
 *
 * @param {object} obj     - Roll20 token graphic object.
 * @param {object} prev    - Previous token snapshot.
 * @param {string} barUsed - Configured health bar property name (e.g. 'bar1').
 * @returns {boolean} True when max, link, or represents differs from the snapshot.
 */
export function barLinkageChanged(obj, prev, barUsed) {
  return [`${barUsed}_max`, `${barUsed}_link`, 'represents'].some(
    (key) => String(getPrevBarValue(prev, key) ?? '') !== String(obj.get(key) ?? ''),
  );
}
/**
 * Reads the configured health bar from a token and its previous snapshot,
 * validates all three values are numeric, and returns a health data object.
 * Returns null if any value is missing or non-numeric.
 *
 * @param {object} obj  - Roll20 token graphic object.
 * @param {object} prev - Snapshot of the token's previous attribute values.
 * @returns {{ maxValue: number, curValue: number, prevValue: number,
 *             hasPrevValue: boolean, percReal: number, markerColor: string }|null}
 */
export function getBarHealth(obj, prev) {
  const barUsed = state.HealthColors.auraBar;
  if (obj.get(`${barUsed}_max`) === '' && obj.get(`${barUsed}_value`) === '') return null;
  const maxValue = Number.parseInt(obj.get(`${barUsed}_max`), 10);
  const curValue = Number.parseInt(obj.get(`${barUsed}_value`), 10);
  const prevRawValue = getPrevBarValue(prev, `${barUsed}_value`);
  const prevValue = Number.parseInt(prevRawValue, 10);
  const hasPrevValue = !Number.isNaN(prevValue);
  if (Number.isNaN(maxValue) || Number.isNaN(curValue)) return null;
  // The colour uses the real percentage, so above max HP (temporary HP) it is blue; the
  // show-at-or-below threshold compares the percentage capped at 100, as 1.7.1 did.
  const percent = Math.max(0, Math.round((curValue / maxValue) * 100));
  const percReal = Math.min(percent, 100);
  const markerColor = percentToHex(percent);
  return { maxValue, curValue, prevValue, hasPrevValue, percReal, markerColor };
}
/**
 * Determines Player vs Monster and returns all type-specific config in one object.
 *
 * @param {object|undefined} oCharacter - Roll20 character object (may be undefined).
 * @returns {{ gm: string, pc: string, isTypeOn: boolean, percentOn: number,
 *             showDead: boolean, isPlayer: boolean }}
 */
export function resolveTypeConfig(oCharacter) {
  const isPlayer = !!(oCharacter && oCharacter.get('controlledby') !== '');
  if (isPlayer) {
    return {
      gm: state.HealthColors.GM_PCNames,
      pc: state.HealthColors.PCNames,
      isTypeOn: state.HealthColors.PCAura,
      percentOn: state.HealthColors.auraPercPC,
      showDead: state.HealthColors.auraDeadPC,
      isPlayer: true,
    };
  }
  return {
    gm: state.HealthColors.GM_NPCNames,
    pc: state.HealthColors.NPCNames,
    isTypeOn: state.HealthColors.NPCAura,
    percentOn: state.HealthColors.auraPerc,
    showDead: state.HealthColors.auraDead,
    isPlayer: false,
  };
}
/**
 * Manages the dead-status marker and plays a death sound when a token reaches 0 HP.
 * Extracted from applyAuraAndDead to reduce nesting depth.
 *
 * @param {object}        obj       - Roll20 token graphic object.
 * @param {number}        curValue  - Current bar value.
 * @param {number}        prevValue - Previous bar value.
 * @param {boolean}       hasPrevValue - Whether a valid previous bar value was provided.
 * @param {boolean}       [soundOnly]  - Play the death sound but add no marker (SmartAoE already marked it).
 */
export function applyDeadStatus(obj, curValue, prevValue, hasPrevValue, soundOnly = false) {
  if (curValue > 0) {
    obj.set('status_dead', false);
    return;
  }
  const deadSfx = state.HealthColors.auraDeadFX;
  if (deadSfx !== 'None' && hasPrevValue && curValue !== prevValue) playDeath(deadSfx);
  if (!soundOnly) obj.set('status_dead', true);
}
/**
 * Death Save Integration marker handling driven by HP (PC-only).
 * This HP-path manages the baseline:
 *
 *  - HP > 0                       → clear dying/stable/dead (alive again).
 *  - HP <= 0 and no marker yet    → fresh down: set the dying marker and prompt to sync.
 *  - HP <= 0 and a marker present → leave it (so a token move / forced refresh, or an
 *                                   already-synced stable/dead PC, isn't reset to dying).
 *
 * This deliberately does NOT depend on the previous HP value: on the D&D 2024 (linked-
 * attribute) sheet, `change:graphic`'s `prev` is unreliable when a PC drops to 0, so a
 * "prev > 0" check would miss the transition. Checking for an existing marker instead
 * makes adding the dying marker as robust as clearing it.
 *
 * @param {object}  obj      - Roll20 token graphic object.
 * @param {number}  curValue - Current bar value.
 * @param {boolean} isPlayer - Whether the token represents a player character.
 * @returns {boolean} True when this handling owned the marker state.
 */
export function applyDeathSaveStatus(obj, curValue, isPlayer) {
  const s = state.HealthColors;
  if (!deathSavesActive(s) || !isPlayer) return false;

  if (curValue > 0) {
    obj.set(buildDeathSaveMarkerPatch(false, false, false));
    return true;
  }
  if (!s.dsDyingMarker && !s.dsStableMarker) return true;
  const hasDying = s.dsDyingMarker ? obj.get(`status_${s.dsDyingMarker}`) : false;
  const hasStable = s.dsStableMarker ? obj.get(`status_${s.dsStableMarker}`) : false;
  const hasMarker = hasDying || hasStable || obj.get('status_dead');
  if (!hasMarker) {
    obj.set(buildDeathSaveMarkerPatch(true, false, false));
  }
  return true;
}
/**
 * Sets the 0 HP markers this event calls for: none when DeathTracker (or nobody) handles
 * them (the death sound still plays), only the sound when a SmartAoE 0 HP marker is on the
 * token, and otherwise the Death Save Integration markers for PCs or the dead marker.
 *
 * @param {object} obj        - Roll20 token graphic object.
 * @param {object} typeConfig - Config returned by resolveTypeConfig.
 * @param {object} health     - Health data returned by getBarHealth.
 */
function applyZeroHpMarkers(obj, typeConfig, health) {
  const { curValue, prevValue, hasPrevValue } = health;
  const { showDead, isPlayer } = typeConfig;
  if (!ownsArea('deathSaves')) {
    // DeathTracker (or nobody) sets the 0 HP markers: HealthColors only plays its death sound.
    if (showDead && curValue <= 0) applyDeadStatus(obj, curValue, prevValue, hasPrevValue, true);
    return;
  }
  // SmartAoE added its own 0 HP marker: let that stand and add no HealthColors marker.
  const smartAoeMarker = curValue <= 0 ? getSmartAoeZeroHpMarkerOn(obj) : null;
  if (smartAoeMarker) {
    const deathSaveActive = deathSavesActive() && isPlayer;
    if (!deathSaveActive && showDead) applyDeadStatus(obj, curValue, prevValue, hasPrevValue, true);
    return;
  }
  // Death Save Integration (PC-only) owns the dying/stable/dead markers when enabled.
  const deathSaveHandled = applyDeathSaveStatus(obj, curValue, isPlayer);
  if (!deathSaveHandled && showDead) applyDeadStatus(obj, curValue, prevValue, hasPrevValue);
}

/**
 * Returns true when the health colour should show at this percentage: always at 0 HP or
 * below, never when the threshold is 0, otherwise at or below the threshold.
 *
 * @param {number} curValue  - Current bar value.
 * @param {number} percReal  - Health percentage, capped at 100.
 * @param {number} percentOn - Show-at-or-below threshold for this token type.
 * @returns {boolean} Whether to colour the token.
 */
function shouldShowColour(curValue, percReal, percentOn) {
  if (curValue <= 0) return true;
  return percentOn > 0 && percReal <= percentOn;
}

/**
 * Applies or removes the health aura/tint and manages the dead-status marker.
 *
 * @param {object}           obj        - Roll20 token graphic object.
 * @param {object|undefined} oCharacter - Roll20 character object.
 * @param {object}           typeConfig - Config returned by resolveTypeConfig.
 * @param {object}           health     - Health data returned by getBarHealth.
 */
export function applyAuraAndDead(obj, oCharacter, typeConfig, health) {
  const { curValue, percReal, markerColor } = health;
  applyZeroHpMarkers(obj, typeConfig, health);

  const useAura = oCharacter ? lookupUseColor(oCharacter) : undefined;
  if (typeConfig.isTypeOn && useAura !== 'NO' && ownsArea('colours')) {
    if (shouldShowColour(curValue, percReal, typeConfig.percentOn)) {
      tokenSet(obj, state.HealthColors.AuraSize, markerColor);
    } else {
      clearAuras(obj);
    }
    return;
  }
  // Not ours to colour: take off a colour HealthColors put on earlier, and nothing else.
  const useTint = state.HealthColors.auraTint;
  const colorType = useTint ? 'tint' : 'aura1';
  const appliedColor = useTint ? markerColor : withAuraOpacity(markerColor);
  if (String(obj.get(`${colorType}_color`) || '').toLowerCase() === appliedColor.toLowerCase()) {
    clearAuras(obj);
  }
}
/**
 * Core token handler — called on token change, token add, and forced updates.
 * Delegates to specialized helpers for health reading, type resolution,
 * aura management, and FX spawning.
 * Clears aura/tint when the selected health bar has no max value.
 *
 * @param {object} obj      - The Roll20 token graphic object.
 * @param {object} prev     - Snapshot of the token's previous attribute values.
 * @param {string} [update] - Pass 'YES' to indicate a forced refresh (suppresses FX).
 */
export function handleToken(obj, prev = {}, update = undefined) {
  prev = prev || {};
  if (state.HealthColors === undefined) {
    log(`${SCRIPT_NAME} ${VERSION}: state missing, reverting to defaults`);
    checkInstall();
  }
  if (state.HealthColors.auraColorOn !== true || obj.get('layer') !== 'objects') return;
  if (obj.get('represents') === '' && state.HealthColors.OneOff !== true) return;
  const barUsed = state.HealthColors.auraBar;
  if (obj.get(`${barUsed}_max`) === '') {
    clearAuras(obj);
    return;
  }

  const health = getBarHealth(obj, prev);
  if (!health) return;

  const { maxValue, curValue, prevValue, hasPrevValue } = health;
  const sizeChanged = prev.width !== obj.get('width') || prev.height !== obj.get('height');
  const linkageChanged = barLinkageChanged(obj, prev, barUsed);
  // Saving token settings can overwrite an aura applied while the dialog was open.
  // Reconcile visual changes even when HP, size and bar linkage stayed the same.
  const indicatorKeys = state.HealthColors.auraTint
    ? ['tint_color']
    : ['aura1_radius', 'aura1_color', 'aura1_options', 'aura1_square', 'showplayers_aura1', 'tint_color'];
  const indicatorChanged = indicatorKeys.some(
    (key) => String(getPrevBarValue(prev, key) ?? '') !== String(obj.get(key) ?? ''),
  );

  // Only skip when nothing relevant changed. The `curValue > 0` clause means we never
  // skip while a token is at/below 0 HP: on linked-attribute sheets (D&D 2024) a drop
  // can arrive with prev === cur (unreliable prev), and we still need the death-save /
  // dead marker logic to run. Re-processing at 0 HP is idempotent and cheap.
  if (
    hasPrevValue &&
    curValue === prevValue &&
    curValue > 0 &&
    update !== 'YES' &&
    !sizeChanged &&
    !linkageChanged &&
    !indicatorChanged
  ) {
    return;
  }

  const oCharacter = getObj('character', obj.get('represents'));
  const typeConfig = resolveTypeConfig(oCharacter);

  if (deathSavesActive() && typeConfig.isPlayer && oCharacter) {
    ensureDeathSaveWatchForCharacter(oCharacter, state.HealthColors);
  }

  applyAuraAndDead(obj, oCharacter, typeConfig, health);
  setShowNames(typeConfig.gm, typeConfig.pc, obj);
  maybeSpawnFX(obj, oCharacter, curValue, prevValue, maxValue, update);
}
