import { buildLine, gmLine, gmWhisper } from './chat.js';
import { SCRIPT_NAME } from './constants.js';
import { clearAllDeathSaveMarkers } from './deathsaves.js';
import { DEFAULTS } from './defaults.js';
import { normalizeFxSetting } from './fx.js';
import { normalizeLocale } from './i18n.js';
import {
  normalizeAttrName,
  normalizeBarKey,
  normalizeHex6,
  normalizeMarkerName,
  normalizePalette,
  normalizePercent,
  normalizePositiveNumber,
  normalizeTrackName,
  normalizeYesNoOff,
  parseBooleanOption,
} from './normalize.js';
import { clearOwnSquares, menuForceUpdate, modeSwitch } from './refresh.js';
import { normalizeShape } from './shapes.js';
import { ltr, rich, tr } from './text.js';
import { escapeForChat } from './utils.js';

/**
 * One-Click `useroptions` → state normalizers, keyed by DEFAULTS key (the option `name`
 * in script.json is the same key). Each takes (rawValue, currentSetting) and returns
 * the value to store, so invalid input keeps the current setting.
 */
export const ONE_CLICK_NORMALIZERS = {
  auraColorOn: parseBooleanOption,
  auraBar: normalizeBarKey,
  auraTint: parseBooleanOption,
  auraPercPC: normalizePercent,
  auraPerc: normalizePercent,
  PCAura: parseBooleanOption,
  NPCAura: parseBooleanOption,
  auraDeadPC: parseBooleanOption,
  auraDead: parseBooleanOption,
  GM_PCNames: normalizeYesNoOff,
  PCNames: normalizeYesNoOff,
  GM_NPCNames: normalizeYesNoOff,
  NPCNames: normalizeYesNoOff,
  AuraSize: normalizePositiveNumber,
  Aura1Shape: normalizeShape,
  auraOpacity: (value, current) => {
    const pct = normalizePercent(value, current);
    return pct >= 1 ? pct : current;
  },
  auraLockPlayers: parseBooleanOption,
  Aura1Color: normalizeHex6,
  Aura2Size: normalizePositiveNumber,
  Aura2Shape: (value, current) => normalizeShape(value, current, false),
  Aura2Color: normalizeHex6,
  OneOff: parseBooleanOption,
  FX: parseBooleanOption,
  HealFX: (value, current) => normalizeFxSetting(value, current, 'heal', DEFAULTS.HealFX),
  HurtFX: (value, current) => normalizeFxSetting(value, current, 'hurt', DEFAULTS.HurtFX),
  auraDeadFX: normalizeTrackName,
  colorPalette: normalizePalette,
  deathSavesOn: parseBooleanOption,
  dsSuccessAttr: normalizeAttrName,
  dsFailureAttr: normalizeAttrName,
  dsDyingMarker: normalizeMarkerName,
  dsStableMarker: normalizeMarkerName,
  language: (value, current) => normalizeLocale(value) || current,
  showReadyMessage: parseBooleanOption,
};
/**
 * Returns this script's One-Click options branch from Roll20's `globalconfig`, or null.
 * Roll20 keys the branch by the script.json name (lower-cased, punctuation varies), so the
 * lookup accepts any key that normalizes to a name ending in "healthcolors".
 *
 * @returns {object|null} The options object (includes `lastsaved`), or null when absent.
 */
export function getOneClickOptions() {
  if (typeof globalconfig !== 'object' || globalconfig === null) return null;
  const normalizeKey = (key) =>
    String(key)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  const key = Object.keys(globalconfig).find((k) => normalizeKey(k).endsWith('healthcolors'));
  const branch = key ? globalconfig[key] : null;
  return branch && typeof branch === 'object' ? branch : null;
}
/**
 * Applies One-Click install options to state when they are newer than the last applied
 * set (`globalconfig.<script>.lastsaved` vs `state.HealthColors.globalconfigCache.lastsaved`),
 * so in-game `!aura` changes survive restarts until the GM saves the One-Click dialog again.
 * Blank option values are ignored. Whispers the GM a summary of what changed and refreshes
 * tokens so the new settings take effect immediately.
 *
 * @returns {boolean} True when options were applied.
 */
export function applyOneClickOptions() {
  const s = state.HealthColors;
  if (!s.globalconfigCache || typeof s.globalconfigCache !== 'object') s.globalconfigCache = { lastsaved: 0 };
  const options = getOneClickOptions();
  if (!options) return false;
  const lastsaved = Number(options.lastsaved) || 0;
  if (lastsaved <= (Number(s.globalconfigCache.lastsaved) || 0)) return false;

  log(`${SCRIPT_NAME}: applying One-Click options saved ${new Date(lastsaved * 1000).toISOString()}`);
  const changed = [];
  Object.keys(ONE_CLICK_NORMALIZERS).forEach((key) => {
    const raw = options[key];
    if (raw === undefined || raw === null) return;
    // Roll20 sends an unticked checkbox as an empty string, so a blank boolean option means off;
    // other blank options are left alone.
    const isBoolean = ONE_CLICK_NORMALIZERS[key] === parseBooleanOption;
    if (typeof raw === 'string' && raw.trim() === '' && !isBoolean) return;
    const next = ONE_CLICK_NORMALIZERS[key](typeof raw === 'boolean' ? raw : String(raw), s[key]);
    if (next !== s[key]) {
      changed.push({ key, from: s[key], to: next });
      s[key] = next;
    }
  });
  s.globalconfigCache = { lastsaved };

  if (changed.length === 0) {
    gmLine(rich('oneClick.none'));
    return true;
  }
  const lines = changed.map(({ key, from, to }) =>
    ltr(`${key}: ${escapeForChat(String(from))} → <strong>${escapeForChat(String(to))}</strong>`),
  );
  gmWhisper(`${buildLine(rich('oneClick.applied'))}${lines.join('<br>')}`, tr('oneClick.title'));
  if (changed.some(({ key, to }) => key === 'deathSavesOn' && to === false)) clearAllDeathSaveMarkers();
  const shape = changed.find(({ key }) => key === 'Aura1Shape');
  if (shape) clearOwnSquares(shape.from);
  if (changed.some(({ key }) => key === 'auraTint')) {
    modeSwitch(s.auraTint);
  } else {
    menuForceUpdate();
  }
  return true;
}
