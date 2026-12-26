// Persistent state: settings and one-time notices.

import {
  DEFAULT_CONFIG,
  SCHEMA_VERSION,
  SETTINGS,
  STATE_KEY,
  USEROPTION_KEYS,
} from './constants.js';
import { normalizeLocale } from './i18n.js';
import { isRecord, parseBoolean, toText } from './utils.js';

/**
 * Checks a setting value.
 *
 * @param {string} key Setting.
 * @param {*} raw Value given.
 * @returns {{ok: boolean, value?: *}} Checked value.
 */
export function validateConfigValue(key, raw) {
  const entry = SETTINGS.find(([k]) => k === key);
  if (!entry) {
    return { ok: false };
  }
  if (entry[1] === 'boolean') {
    const b = parseBoolean(raw);
    return b === null ? { ok: false } : { ok: true, value: b };
  }
  const locale = normalizeLocale(toText(raw));
  return locale ? { ok: true, value: locale } : { ok: false };
}

/**
 * Fills in missing or broken settings with defaults.
 *
 * @param {object} config Stored settings.
 * @returns {object} Settings.
 */
export function mergeConfig(config) {
  const out = { ...DEFAULT_CONFIG };
  if (isRecord(config)) {
    for (const [key] of SETTINGS) {
      const checked = key in config ? validateConfigValue(key, config[key]) : { ok: false };
      if (checked.ok) {
        out[key] = checked.value;
      }
    }
  }
  return out;
}

/**
 * Returns a fresh state.
 *
 * @returns {object} State.
 */
function freshState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    config: { ...DEFAULT_CONFIG },
    notices: {},
  };
}

/**
 * Returns the Mod's state, creating or repairing it.
 *
 * @returns {object} State.
 */
export function getState() {
  if (!isRecord(state[STATE_KEY])) {
    state[STATE_KEY] = freshState();
  }
  const s = state[STATE_KEY];
  const fresh = freshState();
  for (const key of Object.keys(fresh)) {
    if (!(key in s) || typeof s[key] !== typeof fresh[key] || s[key] === null) {
      s[key] = fresh[key];
    }
  }
  return s;
}

/**
 * Returns the settings.
 *
 * @returns {object} Settings.
 */
export function getConfig() {
  const s = getState();
  s.config = mergeConfig(s.config);
  return s.config;
}

/**
 * Changes one setting.
 *
 * @param {string} key Setting.
 * @param {*} raw Value.
 * @returns {{ok: boolean, value?: *}} Result.
 */
export function setConfigValue(key, raw) {
  const checked = validateConfigValue(key, raw);
  if (checked.ok) {
    getConfig()[key] = checked.value;
  }
  return checked;
}

/**
 * Puts every setting back to its default.
 *
 * @returns {void}
 */
export function resetConfig() {
  getState().config = { ...DEFAULT_CONFIG };
}

/**
 * Reads a One-Click useroption: an unticked checkbox comes through as an
 * empty value, which means off.
 *
 * @param {string} key Setting.
 * @param {*} raw Value from globalconfig.
 * @returns {*} Value for setConfigValue.
 */
function useroptionValue(key, raw) {
  const entry = SETTINGS.find(([k]) => k === key);
  return entry?.[1] === 'boolean' && toText(raw) === '' ? false : raw;
}

/**
 * Applies One-Click useroptions that changed since they were last applied, so
 * a GM's later chat changes are not overwritten on every restart.
 *
 * @returns {void}
 */
export function applyGlobalConfig() {
  if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
    return;
  }
  const branch = globalconfig[STATE_KEY.toLowerCase()] || globalconfig[STATE_KEY];
  if (!isRecord(branch)) {
    return;
  }
  const options = isRecord(branch.useroptions) ? branch.useroptions : branch;
  const s = getState();
  const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
  for (const key of USEROPTION_KEYS) {
    if (key in options && options[key] !== applied[key]) {
      setConfigValue(key, useroptionValue(key, options[key]));
      applied[key] = options[key];
    }
  }
  s.notices.useroptions = applied;
}
