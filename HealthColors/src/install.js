import { gmLine } from './chat.js';
import { SCHEMA_VERSION, SCRIPT_NAME, UPDATED, VERSION } from './constants.js';
import { DEFAULTS, DEFAULT_HEAL_FX, DEFAULT_HURT_FX } from './defaults.js';
import { resetDefaultFxObjects, syncDefaultFxObjects } from './fx.js';
import { normalizePalette } from './normalize.js';
import { registerTokenObservers } from './observers.js';
import { applyOneClickOptions } from './oneclick.js';
import { menuForceUpdate } from './refresh.js';
import { describeSandbox } from './sandbox.js';
import { normalizeShape } from './shapes.js';
import { rich } from './text.js';

/**
 * Migrates state from the interim HP-only "PC dying marker" build to Death Save
 * Integration: carries the prior enable flag / dying marker into the new keys and
 * removes the defunct `pcDying*` keys. Idempotent. (Missing `ds*` keys are filled
 * from DEFAULTS by the caller afterwards.)
 */
export function migrateDeathSaveState() {
  const s = state.HealthColors;
  if (!s) return;
  if (s.deathSavesOn === undefined && s.pcDyingOn !== undefined) s.deathSavesOn = !!s.pcDyingOn;
  if (s.dsDyingMarker === undefined && s.pcDyingMarker) s.dsDyingMarker = s.pcDyingMarker;
  delete s.pcDyingOn;
  delete s.pcDyingMarker;
}
/**
 * Before v2.4.0 the Aura 1 shape setting was display-only, so every existing game reports
 * the old default "Circle" without that ever having changed a token. On first load of
 * v2.4.0 an untouched "Circle" becomes "Keep" so upgrading does not reshape auras GMs set
 * by hand; any other stored shape (a deliberate choice) is kept and now applied.
 */
export function migrateAuraShapeState() {
  const s = state.HealthColors;
  if (!s || s.auraShapeApplied) return;
  if (s.Aura1Shape === 'Circle') s.Aura1Shape = 'Keep';
  if (s.Aura1Shape !== undefined) s.Aura1Shape = normalizeShape(s.Aura1Shape, DEFAULTS.Aura1Shape);
  if (s.Aura2Shape !== undefined) s.Aura2Shape = normalizeShape(s.Aura2Shape, DEFAULTS.Aura2Shape, false);
  s.auraShapeApplied = true;
}
/**
 * Initializes or migrates persisted state, applies all default values, applies any
 * newer One-Click install options, registers the TokenMod/SmartAoE observers if available, and
 * creates the default Hurt/Heal FX objects if they do not already exist in the campaign.
 * Safe to call multiple times (e.g. after a state reset).
 */
export function checkInstall() {
  log(`-=> ${SCRIPT_NAME} v${VERSION} [Updated: ${UPDATED}] <=- Mod Script Sandbox ${describeSandbox()}`);
  if (state?.HealthColors?.schemaVersion !== SCHEMA_VERSION) {
    log(`<${SCRIPT_NAME} Updating Schema to v${SCHEMA_VERSION}>`);
    state.HealthColors = { schemaVersion: SCHEMA_VERSION, version: VERSION };
  }
  migrateDeathSaveState();
  migrateAuraShapeState();
  Object.keys(DEFAULTS).forEach((key) => {
    if (state.HealthColors[key] === undefined) state.HealthColors[key] = DEFAULTS[key];
  });
  state.HealthColors.colorPalette = normalizePalette(state.HealthColors.colorPalette, DEFAULTS.colorPalette);
  applyOneClickOptions();
  registerTokenObservers();
  const fxHurt = findObjs({ _type: 'custfx', name: '-DefaultHurt' }, { caseInsensitive: true })[0];
  const fxHeal = findObjs({ _type: 'custfx', name: '-DefaultHeal' }, { caseInsensitive: true })[0];
  if (!fxHurt) {
    gmLine(rich('install.creatingHurt'));
    createObj('custfx', {
      name: '-DefaultHurt',
      definition: DEFAULT_HURT_FX,
    });
  }
  if (!fxHeal) {
    gmLine(rich('install.creatingHeal'));
    createObj('custfx', {
      name: '-DefaultHeal',
      definition: DEFAULT_HEAL_FX,
    });
  }
  syncDefaultFxObjects();
}
/**
 * Resets all persisted HealthColors settings back to DEFAULTS.
 * Keeps schema/version metadata aligned to current script constants. Also drops the
 * One-Click cache, so the following checkInstall re-applies the install-time options.
 */
export function resetAllSettingsToDefaults() {
  const notices = state.HealthColors?.notices;
  state.HealthColors = {
    schemaVersion: SCHEMA_VERSION,
    version: VERSION,
    ...DEFAULTS,
    ...(notices ? { notices } : {}),
  };
}
/**
 * Restores all state defaults, rebuilds default FX objects, and force-syncs tokens.
 */
export function runResetAllFlow() {
  resetAllSettingsToDefaults();
  gmLine(rich('install.resetAll'));
  resetDefaultFxObjects();
  menuForceUpdate();
}
