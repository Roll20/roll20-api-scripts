// Persistent state: state.CreatureGen. Settings, and a few notices.

import {
  BOOLEAN_SETTINGS,
  DEFAULT_SETTINGS,
  LEGACY_STATE_KEYS,
  SCHEMA_VERSION,
  SCRIPT_VERSION,
  SETTING_CHOICES,
  STATE_KEY,
} from './constants.js';
import { getLocale, normalizeLocale } from './i18n.js';
import { isBuiltInName, isRecord, parseBoolean, toText } from './utils.js';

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
    notices: { useroptions: {}, legacyMigrated: false },
  };
}

/**
 * Cleans a stored state, filling in anything missing.
 *
 * @param {*} raw Stored state.
 * @returns {{state: object, fresh: boolean}} Clean state, and whether it is new.
 */
export function migrateState(raw) {
  const base = createDefaultState();
  if (!isRecord(raw)) {
    return { state: base, fresh: true };
  }
  const clean = {
    ...base,
    settings: { ...base.settings, ...(isRecord(raw.settings) ? raw.settings : {}) },
    notices: { ...base.notices, ...(isRecord(raw.notices) ? raw.notices : {}) },
  };
  // Anything a hand edit broke goes back to its default.
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const checked = checkSetting(key, clean.settings[key]);
    clean.settings[key] = checked.ok ? checked.value : DEFAULT_SETTINGS[key];
  }
  for (const key of Object.keys(clean.settings)) {
    if (!(key in DEFAULT_SETTINGS)) {
      delete clean.settings[key];
    }
  }
  return { state: clean, fresh: false };
}

/**
 * Drops the state keys 1.32 left behind. They named card designs that are
 * gone, so nothing in them is kept.
 *
 * @param {object} store The Roll20 state object.
 * @returns {string[]} Keys dropped.
 */
export function dropLegacyState(store) {
  const dropped = [];
  for (const key of LEGACY_STATE_KEYS) {
    if (key in store) {
      delete store[key];
      dropped.push(key);
    }
  }
  return dropped;
}

/**
 * Loads and cleans state.CreatureGen.
 *
 * @returns {{fresh: boolean, legacy: string[]}} Whether this is a new install, and the 1.32 keys dropped.
 */
export function initialiseState() {
  const { state: clean, fresh } = migrateState(state[STATE_KEY]);
  clean.version = SCRIPT_VERSION;
  state[STATE_KEY] = clean;
  const legacy = dropLegacyState(state);
  return { fresh, legacy };
}

/**
 * Returns the persistent state, creating it when missing.
 *
 * @returns {object} State branch.
 */
export function getState() {
  if (!isRecord(state[STATE_KEY]) || state[STATE_KEY].schemaVersion !== SCHEMA_VERSION) {
    initialiseState();
  }
  return state[STATE_KEY];
}

/**
 * Returns the settings.
 *
 * @returns {object} Settings.
 */
export function getSettings() {
  return getState().settings;
}

/**
 * Returns the GM's language.
 *
 * @returns {string} Locale code.
 */
export function getLang() {
  return getLocale(getSettings().language);
}

/**
 * Checks a sheet template's name: "none", a built-in template's key, or the
 * name of a template handout (without its prefix).
 *
 * @param {*} value Proposed name.
 * @returns {{ok: boolean, value?: string}} The clean name when accepted.
 */
function checkProfile(value) {
  const v = toText(value);
  if (!v || v.toLowerCase() === 'none') {
    return { ok: true, value: 'none' };
  }
  return v.length <= 80 && !isBuiltInName(v) ? { ok: true, value: v } : { ok: false };
}

/**
 * Checks and cleans a setting value.
 *
 * @param {string} key Setting name.
 * @param {*} value Proposed value.
 * @returns {{ok: boolean, value?: *}} The clean value when accepted.
 */
export function checkSetting(key, value) {
  if (!(key in DEFAULT_SETTINGS)) {
    return { ok: false };
  }
  if (key === 'language') {
    const locale = normalizeLocale(value);
    return locale ? { ok: true, value: locale } : { ok: false };
  }
  if (BOOLEAN_SETTINGS.includes(key)) {
    const b = parseBoolean(value);
    return b === null ? { ok: false } : { ok: true, value: b };
  }
  if (key in SETTING_CHOICES) {
    const v = toText(value)
      .toLowerCase()
      .replace(/^bar\s*/, '');
    return SETTING_CHOICES[key].includes(v) ? { ok: true, value: v } : { ok: false };
  }
  if (key === 'profile') {
    return checkProfile(value);
  }
  return { ok: false };
}

/**
 * Changes a setting after checking its value.
 *
 * @param {string} key Setting name.
 * @param {*} value New value.
 * @returns {boolean} True when the value was accepted.
 */
export function setSetting(key, value) {
  const checked = checkSetting(key, value);
  if (!checked.ok) {
    return false;
  }
  getSettings()[key] = checked.value;
  return true;
}

/**
 * Finds the One-Click useroptions branch for this Mod. Roll20 keys it by the
 * lower-cased script name.
 *
 * @returns {object|null} The options, or null when there are none.
 */
function oneClickOptions() {
  if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
    return null;
  }
  const key = Object.keys(globalconfig).find(
    (k) => k.toLowerCase().replaceAll(/[^a-z]/g, '') === 'creaturegen'
  );
  const branch = key ? globalconfig[key] : null;
  if (!isRecord(branch)) {
    return null;
  }
  return isRecord(branch.useroptions) ? branch.useroptions : branch;
}

/**
 * Applies the One-Click useroptions the GM has changed since they were last
 * applied, so settings changed in chat survive a restart.
 *
 * @returns {string[]} Options applied.
 */
export function applyGlobalConfig() {
  const options = oneClickOptions();
  if (!options) {
    return [];
  }
  const s = getState();
  const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
  const changed = [];
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (!(key in options)) {
      continue;
    }
    // An unticked checkbox arrives as false or ''; a ticked one as its value string.
    const unticked = options[key] === false || options[key] === '';
    const raw = unticked && BOOLEAN_SETTINGS.includes(key) ? 'off' : options[key];
    if (raw === applied[key]) {
      continue;
    }
    applied[key] = raw;
    if (toText(raw) !== '' && setSetting(key, raw)) {
      changed.push(key);
    }
  }
  s.notices.useroptions = applied;
  return changed;
}
