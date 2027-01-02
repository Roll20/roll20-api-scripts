// Persistent state: state.SwapTokenPositions. The settings sit at its top
// level, as they have since 1.0.0, next to the Mod's own notes (notices).

import {
  DEFAULT_SETTINGS,
  SCRIPT_VERSION,
  SETTING_CHOICES,
  STATE_KEY,
  TIME_KEYS,
  TIME_MAX,
  TIME_MIN,
  USEROPTIONS,
} from './constants.js';
import { getLocale, normalizeLocale } from './i18n.js';
import { isRecord, parseBoolean, parseSeconds, toText } from './utils.js';

/**
 * Returns fresh default settings.
 *
 * @returns {object} Settings.
 */
function defaults() {
  return { ...DEFAULT_SETTINGS, tokenInputUsers: [] };
}

/**
 * Loads the persistent state, filling in anything missing. Saved values are
 * kept as they are, so findBadSettings can report a damaged one.
 *
 * @returns {void}
 */
export function initialiseState() {
  const saved = isRecord(state[STATE_KEY]) ? state[STATE_KEY] : {};
  const notices = isRecord(saved.notices) ? saved.notices : {};
  state[STATE_KEY] = {
    ...defaults(),
    ...saved,
    version: SCRIPT_VERSION,
    // installed: the welcome card has been shown (see ready.js).
    notices: { installed: false, useroptions: {}, ...notices },
  };
}

/**
 * Returns the persistent state, creating it when missing.
 *
 * @returns {object} State branch, which holds the settings too.
 */
export function getState() {
  if (!isRecord(state[STATE_KEY]) || !isRecord(state[STATE_KEY].notices)) {
    initialiseState();
  }
  return state[STATE_KEY];
}

/**
 * Returns the GM's language.
 *
 * @returns {string} Locale code.
 */
export function getLang() {
  return getLocale(getState().language);
}

/**
 * Turns typed or One-Click input into a setting's value.
 *
 * @param {string} key Setting name.
 * @param {*} raw Input.
 * @returns {*} Value, or null when the setting does not accept it.
 */
function readValue(key, raw) {
  if (key === 'language') {
    return normalizeLocale(toText(raw)) || null;
  }
  if (key === 'showReadyMessage') {
    return parseBoolean(raw);
  }
  if (TIME_KEYS.includes(key)) {
    return parseSeconds(raw, TIME_MIN, TIME_MAX);
  }
  const value = toText(raw).toLowerCase();
  return SETTING_CHOICES[key]?.includes(value) ? value : null;
}

/**
 * Changes a setting after checking its value.
 *
 * @param {string} key Setting name.
 * @param {*} raw New value.
 * @returns {boolean} True when the value was accepted.
 */
export function setSetting(key, raw) {
  const value = readValue(key, raw);
  if (value === null) {
    return false;
  }
  getState()[key] = value;
  return true;
}

/**
 * Puts every setting back to its default.
 *
 * @returns {void}
 */
export function resetSettings() {
  Object.assign(getState(), defaults());
}

/**
 * Lists the saved settings whose value is not valid.
 *
 * @returns {string[]} Setting names.
 */
export function findBadSettings() {
  const saved = getState();
  return Object.keys(DEFAULT_SETTINGS).filter((key) => {
    if (key === 'tokenInputUsers') {
      const users = saved[key];
      return !Array.isArray(users) || users.some((id) => typeof id !== 'string' || id === '');
    }
    return (
      typeof saved[key] !== typeof DEFAULT_SETTINGS[key] || readValue(key, saved[key]) === null
    );
  });
}

/**
 * Applies the One-Click useroptions when the GM has changed them. Roll20 sends
 * every option at every start, so the last value seen is remembered; otherwise
 * a change made in chat would be lost at each restart.
 *
 * An option seen for the first time only replaces a setting that is still at
 * its default: versions before 2.2.0 never read these options, so a saved
 * setting must win over them.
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
  const saved = getState();
  const seen = saved.notices.useroptions;
  for (const [name, key] of Object.entries(USEROPTIONS)) {
    if (!(name in options) || options[name] === seen[name]) {
      continue;
    }
    if (name in seen || saved[key] === DEFAULT_SETTINGS[key]) {
      // Roll20 sends an unticked checkbox as an empty string
      const isUnticked = key === 'showReadyMessage' && toText(options[name]) === '';
      setSetting(key, isUnticked ? false : options[name]);
    }
    seen[name] = options[name];
  }
}
