// Persistent state: state.ItsATrap. 3.x kept noticedTraps and userOptions
// here; both keep their names so a game can go back to 3.13.
//
// Trap settings stay in each trap token's GM notes (as in 3.x), because trap
// themes read and write them there. State holds what the Mod did to the map,
// so Reset Detection and Re-arm can undo it.

import {
  DEFAULT_SETTINGS,
  NUMBER_SETTINGS,
  RECENT_ACTIVATIONS,
  SCHEMA_VERSION,
  SCRIPT_VERSION,
  SETTING_CHOICES,
  STATE_KEY,
} from './constants.js';
import { getLocale, normalizeLocale } from './i18n.js';
import { clamp, isRecord, toNumber, toText } from './utils.js';

/**
 * Returns a fresh, empty state.
 *
 * @returns {object} State.
 */
export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    version: SCRIPT_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    // Trap ID → true when a character has spotted the trap (3.x name).
    noticedTraps: {},
    // 3.x's One-Click options, kept in step with settings.
    userOptions: { announcer: DEFAULT_SETTINGS.announcer, revealTrapsToMap: false },
    // Trap ID → the last trap settings that read correctly (JSON text).
    lastGood: {},
    // Trap ID → IDs of the circles drawn when the trap was spotted.
    indicators: {},
    // Trap ID → objects moved by a reveal: [{id, type, layer, via}] (via: detect|activate).
    reveals: {},
    // Trap ID → why the Mod switched the trap off ({by, at}).
    disarmed: {},
    // Trap ID → token ID → how scenery looked before the trap changed it.
    scenery: {},
    // Activation ID → a delayed activation still to fire.
    pending: {},
    // Trap ID → a copy of a trap token deleted after it went off.
    deleted: {},
    // Most recent activations, newest last.
    recent: [],
    notices: {},
  };
}

/**
 * Returns the Mod's state branch, creating it when missing.
 *
 * @returns {object} State.
 */
export function getState() {
  if (!isRecord(state[STATE_KEY])) {
    state[STATE_KEY] = createDefaultState();
  }
  return state[STATE_KEY];
}

/**
 * Brings stored state up to the current schema, keeping everything 3.x saved.
 *
 * @returns {{fresh: boolean, upgraded: boolean}} What happened.
 */
export function initialiseState() {
  const existing = state[STATE_KEY];
  const fresh = !isRecord(existing);
  const s = fresh ? createDefaultState() : existing;
  const upgraded = !fresh && !s.schemaVersion;
  const defaults = createDefaultState();
  for (const [key, value] of Object.entries(defaults)) {
    if (key === 'settings') {
      continue;
    }
    if (Array.isArray(value)) {
      if (!Array.isArray(s[key])) {
        s[key] = value;
      }
    } else if (isRecord(value)) {
      if (!isRecord(s[key])) {
        s[key] = value;
      }
    } else if (s[key] === undefined) {
      s[key] = value;
    }
  }
  s.settings = cleanSettings(s.settings, s.userOptions);
  s.userOptions.announcer = s.settings.announcer;
  s.schemaVersion = SCHEMA_VERSION;
  s.version = SCRIPT_VERSION;
  s.recent = s.recent.slice(-RECENT_ACTIVATIONS);
  state[STATE_KEY] = s;
  return { fresh, upgraded };
}

/**
 * Cleans stored settings, filling gaps with defaults. 3.x's announcer option
 * is carried over.
 *
 * @param {*} raw Stored settings.
 * @param {*} legacy 3.x userOptions.
 * @returns {object} Clean settings.
 */
export function cleanSettings(raw, legacy) {
  const r = isRecord(raw) ? raw : {};
  const out = { ...DEFAULT_SETTINGS };
  if (isRecord(legacy) && toText(legacy.announcer)) {
    out.announcer = toText(legacy.announcer);
  }
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (r[key] === undefined) {
      continue;
    }
    const value = normaliseSetting(key, r[key]);
    if (value !== undefined) {
      out[key] = value;
    }
  }
  return out;
}

/**
 * Reads an on/off value. One-Click sends a ticked checkbox as "true" and an
 * unticked one as an empty string.
 *
 * @param {*} raw Value.
 * @returns {'on'|'off'|undefined} The value, or undefined when it is neither.
 */
function onOff(raw) {
  const text = toText(raw).toLowerCase();
  if (raw === true || ['on', 'true', 'yes', '1'].includes(text)) {
    return 'on';
  }
  if (raw === false || ['', 'off', 'false', 'no', '0'].includes(text)) {
    return 'off';
  }
  return undefined;
}

/**
 * Checks one setting value.
 *
 * @param {string} key Setting name.
 * @param {*} raw Value.
 * @returns {*} Clean value, or undefined when it is not allowed.
 */
export function normaliseSetting(key, raw) {
  if (!Object.hasOwn(DEFAULT_SETTINGS, key)) {
    return undefined;
  }
  if (key === 'language') {
    return normalizeLocale(raw) || undefined;
  }
  if (key === 'showReadyMessage') {
    return onOff(raw);
  }
  if (SETTING_CHOICES[key]) {
    const text = toText(raw).toLowerCase();
    return SETTING_CHOICES[key].includes(text) ? text : undefined;
  }
  if (NUMBER_SETTINGS[key]) {
    const n = toNumber(raw);
    return n === null ? undefined : clamp(Math.round(n), ...NUMBER_SETTINGS[key]);
  }
  if (key === 'indicatorColour') {
    const text = toText(raw);
    return /^#[0-9a-f]{6}$/i.test(text) ? text.toLowerCase() : undefined;
  }
  const text = toText(raw);
  return text || undefined;
}

/**
 * Returns the current settings.
 *
 * @returns {object} Settings.
 */
export function getSettings() {
  return getState().settings;
}

/**
 * Changes one setting.
 *
 * @param {string} key Setting name.
 * @param {*} raw New value.
 * @returns {*} The stored value, or undefined when rejected.
 */
export function setSetting(key, raw) {
  const value = normaliseSetting(key, raw);
  if (value === undefined) {
    return undefined;
  }
  const s = getState();
  s.settings[key] = value;
  if (key === 'announcer') {
    s.userOptions.announcer = value;
  }
  return value;
}

/**
 * Puts every setting back to its default.
 *
 * @returns {void}
 */
export function resetSettings() {
  const s = getState();
  s.settings = { ...DEFAULT_SETTINGS };
  s.userOptions.announcer = DEFAULT_SETTINGS.announcer;
}

/**
 * Returns the GM's language (English until the settings are ready).
 *
 * @returns {string} Locale code.
 */
export function getLang() {
  return getLocale(getSettings()?.language);
}

/**
 * Applies One-Click useroptions that the GM changed since the last start.
 *
 * @returns {void}
 */
export function applyGlobalConfig() {
  const config = typeof globalconfig !== 'undefined' && globalconfig ? globalconfig.itsatrap : null;
  if (!isRecord(config)) {
    return;
  }
  const s = getState();
  const seen = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (config[key] === undefined || seen[key] === config[key]) {
      continue;
    }
    seen[key] = config[key];
    setSetting(key, config[key]);
  }
  s.notices.useroptions = seen;
}

/**
 * Remembers an activation.
 *
 * @param {object} record Activation summary.
 * @returns {void}
 */
export function rememberActivation(record) {
  const s = getState();
  s.recent.push(record);
  if (s.recent.length > RECENT_ACTIVATIONS) {
    s.recent.splice(0, s.recent.length - RECENT_ACTIVATIONS);
  }
}

/**
 * Forgets everything stored about a trap (after it is deleted for good).
 *
 * @param {string} trapId Trap token ID.
 * @param {object} [options] Options.
 * @param {boolean} [options.keepDeleted=false] Keep the deleted-trap copy.
 * @returns {void}
 */
export function forgetTrap(trapId, { keepDeleted = false } = {}) {
  const s = getState();
  for (const key of ['noticedTraps', 'lastGood', 'indicators', 'reveals', 'disarmed', 'scenery']) {
    delete s[key][trapId];
  }
  if (!keepDeleted) {
    delete s.deleted[trapId];
  }
}
