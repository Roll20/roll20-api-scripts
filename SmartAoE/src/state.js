// ————— SETTINGS AND NOTICES IN STATE —————
// state.SmartAoE holds the AoE links (links.js) plus the GM's settings (config) and one-off notices (notices).

import { DEFAULT_CONFIG, scriptName, SETTINGS, USEROPTION_KEYS } from './constants.js';
import { normalizeLocale } from './i18n.js';

/**
 * Checks whether a value is a plain object.
 *
 * @param {*} value - Value to test.
 * @returns {boolean} True for a non-null, non-array object.
 */
export const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Converts a value to trimmed text, treating null and undefined as empty.
 *
 * @param {*} value - Value to convert.
 * @returns {string} Trimmed string.
 */
export const toText = (value) => (value === null || value === undefined ? '' : String(value).trim());

/**
 * Parses an on/off style value.
 *
 * @param {*} raw - Raw input.
 * @returns {boolean|null} The value, or null when it is not a yes/no word.
 */
export const parseBoolean = function (raw) {
  if (typeof raw === 'boolean') return raw;
  const text = toText(raw).toLowerCase();
  if (['on', 'true', 'yes', '1'].includes(text)) return true;
  if (['off', 'false', 'no', '0'].includes(text)) return false;
  return null;
};

/**
 * Checks a setting value.
 *
 * @param {string} key - Setting name.
 * @param {*} raw - Value given.
 * @returns {{ok: boolean, value?: *}} The checked value.
 */
export const validateConfigValue = function (key, raw) {
  const entry = SETTINGS.find(([k]) => k === key);
  if (!entry) return { ok: false };
  const kind = entry[1];
  if (kind === 'boolean') {
    const b = parseBoolean(raw);
    return b === null ? { ok: false } : { ok: true, value: b };
  }
  if (kind === 'locale') {
    const locale = normalizeLocale(toText(raw));
    return locale ? { ok: true, value: locale } : { ok: false };
  }
  if (kind === 'parameters') {
    const value = toText(raw);
    if (value.toLowerCase() === 'none') return { ok: true, value: '' };
    return value === '' || value.startsWith('--') ? { ok: true, value } : { ok: false };
  }
  const text = toText(raw).toLowerCase();
  const found = kind.find((o) => o.toLowerCase() === text);
  return found ? { ok: true, value: found } : { ok: false };
};

/**
 * Fills in missing or broken settings with their defaults.
 *
 * @param {object} config - Stored settings.
 * @returns {object} Settings.
 */
export const mergeConfig = function (config) {
  const out = { ...DEFAULT_CONFIG };
  if (isRecord(config)) {
    for (const [key] of SETTINGS) {
      if (key in config) {
        const checked = validateConfigValue(key, config[key]);
        if (checked.ok) out[key] = checked.value;
      }
    }
  }
  return out;
};

/**
 * Returns SmartAoE's state, adding the settings, notices and stored results when they are missing. The AoE links are left to
 * checkInstall (links.js), which owns their schema.
 *
 * @returns {object} state.SmartAoE.
 */
export const getState = function () {
  if (!isRecord(state[scriptName])) state[scriptName] = { links: [] };
  const s = state[scriptName];
  if (!Array.isArray(s.links)) s.links = [];
  s.config = mergeConfig(s.config);
  if (!isRecord(s.notices)) s.notices = {};
  if (!isRecord(s.results)) s.results = { next: 1, cards: [] }; //results cards, for Apply and Undo (applied.js)
  if (!isRecord(s.removed)) s.removed = {}; //tokens removed at 0 HP and the layer each was on (removed.js)
  if (!isRecord(s.evasion)) s.evasion = { characters: {}, tokens: {}, markers: {} }; //who has Evasion (evasion.js)
  if (!Array.isArray(s.once)) s.once = []; //--once ids already used (once.js)
  return s;
};

/**
 * Returns the settings.
 *
 * @returns {object} Settings.
 */
export const getConfig = () => getState().config;

/**
 * Changes one setting.
 *
 * @param {string} key - Setting name.
 * @param {*} raw - Value.
 * @returns {{ok: boolean, value?: *}} The result.
 */
export const setConfigValue = function (key, raw) {
  const checked = validateConfigValue(key, raw);
  if (checked.ok) getConfig()[key] = checked.value;
  return checked;
};

/** Puts every setting back to its default. */
export const resetConfig = function () {
  getState().config = { ...DEFAULT_CONFIG };
};

/**
 * Reads a One-Click useroption: an unticked checkbox comes through as an empty value, which means off.
 *
 * @param {string} key - Setting name.
 * @param {*} raw - Value from globalconfig.
 * @returns {*} Value for setConfigValue.
 */
export const useroptionValue = function (key, raw) {
  const entry = SETTINGS.find(([k]) => k === key);
  return entry?.[1] === 'boolean' && toText(raw) === '' ? false : raw;
};

/**
 * Applies the One-Click useroptions that changed since they were last applied, so a GM's later chat changes are not
 * overwritten at every restart.
 */
export const applyGlobalConfig = function () {
  if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) return;
  const branch = globalconfig[scriptName.toLowerCase()] || globalconfig[scriptName];
  if (!isRecord(branch)) return;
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
};
