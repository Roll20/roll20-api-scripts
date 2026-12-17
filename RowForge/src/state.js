// Persistent state: the settings only. Masters, their options and what made
// each row are kept on the character sheets themselves (TEMPLATE_FORMAT.md),
// so they survive a game copy and travel with a character.

import {
  BOOLEAN_SETTINGS,
  DEFAULT_SETTINGS,
  SCHEMA_VERSION,
  SCRIPT_VERSION,
  STATE_KEY,
  USEROPTION_KEYS,
} from './constants.js';
import { getLocale, normalizeLocale } from './i18n.js';
import { isRecord, splitList, toText } from './utils.js';

/**
 * Returns a fresh state.
 *
 * @returns {object} State.
 */
export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    version: SCRIPT_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    // installed: the welcome card was shown. useroptions: the One-Click
    // options last applied, so a later change in chat is not undone at start.
    notices: { installed: false, useroptions: {} },
  };
}

const REFUSED = Object.freeze({ ok: false });

/**
 * Checks a field list: field names or patterns separated by commas. "none"
 * empties a list that may be empty.
 *
 * @param {string} text Typed list.
 * @param {boolean} mayBeEmpty Whether the list may be empty.
 * @returns {{ok: boolean, value?: string}} Result with the cleaned list.
 */
function checkFieldList(text, mayBeEmpty) {
  if (text.toLowerCase() === 'none') {
    return mayBeEmpty ? { ok: true, value: '' } : REFUSED;
  }
  const items = splitList(text);
  const valid = items.every((item) => /^[\w*-]+$/.test(item));
  if (!valid || (!mayBeEmpty && items.length === 0)) {
    return REFUSED;
  }
  return { ok: true, value: items.join(', ') };
}

/**
 * Accepts text up to a length.
 *
 * @param {number} max Longest text allowed.
 * @returns {(text: string) => {ok: boolean, value?: string}} Checker.
 */
const textUpTo = (max) => (text) => (text.length <= max ? { ok: true, value: text } : REFUSED);

// How each setting that is not on or off checks its typed text.
const SETTING_CHECKS = {
  language: (text) => {
    const locale = normalizeLocale(text);
    return locale ? { ok: true, value: locale } : REFUSED;
  },
  template: textUpTo(200),
  masterPrefix: textUpTo(40),
  nameFields: (text) => checkFieldList(text, false),
  skipFields: (text) => checkFieldList(text, true),
  onceFields: (text) => checkFieldList(text, true),
};

/**
 * Checks a value for a setting.
 *
 * @param {string} key Setting name.
 * @param {*} value Proposed value.
 * @returns {{ok: boolean, value?: string|boolean}} Result with the cleaned value.
 */
export function checkSetting(key, value) {
  if (BOOLEAN_SETTINGS.includes(key)) {
    const flag = readFlag(value);
    return flag === null ? REFUSED : { ok: true, value: flag };
  }
  if (!Object.hasOwn(DEFAULT_SETTINGS, key) || !Object.hasOwn(SETTING_CHECKS, key)) {
    return REFUSED;
  }
  return SETTING_CHECKS[key](toText(value));
}

/**
 * Reads an on/off value typed in chat or sent by a One-Click option.
 *
 * @param {*} value The value.
 * @returns {boolean|null} The value, or null when it is not on or off.
 */
function readFlag(value) {
  if (typeof value === 'boolean') {
    return value;
  }
  const text = toText(value).toLowerCase();
  if (['on', 'true', 'yes', '1'].includes(text)) {
    return true;
  }
  if (['off', 'false', 'no', '0'].includes(text)) {
    return false;
  }
  return null;
}

/**
 * Brings stored state up to date, keeping what is valid.
 *
 * @param {*} raw Stored state.
 * @returns {object} Clean state.
 */
export function migrateState(raw) {
  const clean = createDefaultState();
  if (isRecord(raw) && isRecord(raw.settings)) {
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      // A setting added by a newer version is not in older state: it keeps its default.
      if (!Object.hasOwn(raw.settings, key)) {
        continue;
      }
      const checked = checkSetting(key, raw.settings[key]);
      if (checked.ok) {
        clean.settings[key] = checked.value;
      }
    }
  }
  if (isRecord(raw)) {
    // State that already exists comes from an earlier install, so the welcome
    // card is not shown again.
    const notices = isRecord(raw.notices) ? raw.notices : {};
    clean.notices = {
      installed: true,
      useroptions: isRecord(notices.useroptions) ? { ...notices.useroptions } : {},
    };
  }
  return clean;
}

/**
 * Loads state at start-up.
 *
 * @returns {void}
 */
export function initialiseState() {
  state[STATE_KEY] = migrateState(state[STATE_KEY]);
}

/**
 * Reads a One-Click option. Roll20 sends an unticked checkbox as an empty
 * string, which means off.
 *
 * @param {string} key Setting name.
 * @param {*} raw Value from globalconfig.
 * @returns {*} The value to set.
 */
function useroptionValue(key, raw) {
  return BOOLEAN_SETTINGS.includes(key) && toText(raw) === '' ? false : raw;
}

/**
 * Applies One-Click install options that changed since they were last
 * applied, so a GM's later chat changes are not overwritten at every start.
 *
 * @returns {void}
 */
export function applyGlobalConfig() {
  if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
    return;
  }
  const options = globalconfig[STATE_KEY.toLowerCase()] || globalconfig[STATE_KEY];
  if (!isRecord(options)) {
    return;
  }
  const s = getState();
  const applied = { ...s.notices.useroptions };
  for (const key of USEROPTION_KEYS.filter((k) => Object.hasOwn(options, k))) {
    if (applied[key] !== options[key]) {
      setSetting(key, useroptionValue(key, options[key]));
      applied[key] = options[key];
    }
  }
  s.notices.useroptions = applied;
}

/**
 * Returns the live state object.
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
 * Returns the settings.
 *
 * @returns {object} Settings.
 */
export function getSettings() {
  return getState().settings;
}

/**
 * Returns the language menus and handouts are written in.
 *
 * @returns {string} Locale code.
 */
export function getLang() {
  return getLocale(getSettings().language);
}

/**
 * Changes a setting.
 *
 * @param {string} key Setting name.
 * @param {*} value New value.
 * @returns {boolean} True when it was accepted.
 */
export function setSetting(key, value) {
  const checked = checkSetting(key, value);
  if (checked.ok) {
    getSettings()[key] = checked.value;
  }
  return checked.ok;
}
