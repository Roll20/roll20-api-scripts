// Persistent state: settings, playlists, triggers and what is playing.

import {
  DEFAULT_CONFIG,
  SCHEMA_VERSION,
  SETTINGS,
  STATE_KEY,
  USEROPTION_KEYS,
} from './constants.js';
import { normalizeLocale } from './i18n.js';
import { clampNumber, isRecord, parseBoolean, toText } from './utils.js';

const CHECKS = {
  language: (raw) => normalizeLocale(toText(raw)) || null,
  boolean: (raw) => parseBoolean(raw),
  bar: (raw) => (['1', '2', '3'].includes(toText(raw)) ? toText(raw) : null),
  seconds: (raw) => clampNumber(raw, 0, 600),
};

/**
 * Checks a setting value.
 *
 * @param {string} key Setting.
 * @param {*} raw Value given.
 * @returns {{ok: boolean, value?: *}} Checked value.
 */
export function validateConfigValue(key, raw) {
  const entry = SETTINGS.find(([k]) => k === key);
  const value = entry ? CHECKS[entry[1]](raw) : null;
  return value === null ? { ok: false } : { ok: true, value };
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
 * Returns what is saved about playing when nothing plays.
 *
 * @returns {object} manual: the playlist the GM chose; scene: the background
 *   music and its sounds; over: effects; owed: Syrinscape sounds still to be
 *   stopped once the extension connects; tube: the YouTube item playing;
 *   muted: lasting triggers that Stop all silenced until they next start.
 */
export function freshPlaying() {
  return {
    manual: '',
    scene: { playlist: '', sounds: [] },
    over: [],
    owed: [],
    tube: null,
    muted: [],
  };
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
    nextId: 1,
    paused: false,
    session: '',
    playlists: [],
    triggers: [],
    groups: [],
    // The players whose extensions asked for the sounds' channels.
    listeners: [],
    // How loud each source is for everyone. The first is Syrinscape's.
    volume: 100,
    jukeboxVolume: 100,
    youtubeVolume: 100,
    playing: freshPlaying(),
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
    const same = typeof s[key] === typeof fresh[key] && s[key] !== null;
    if (!same || Array.isArray(s[key]) !== Array.isArray(fresh[key])) {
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
 * Makes a short ID that is easy to type: a letter and a number.
 *
 * @param {string} letter p for a playlist, s for a sound, t for a trigger.
 * @returns {string} ID.
 */
export function newId(letter) {
  const s = getState();
  const id = `${letter}${s.nextId}`;
  s.nextId += 1;
  return id;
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
 * Applies One-Click useroptions that changed since they were last applied, so
 * a GM's later chat changes are not overwritten on every restart. An unticked
 * checkbox comes through as an empty value, which means off.
 *
 * @returns {void}
 */
export function applyGlobalConfig() {
  const all = typeof globalconfig === 'undefined' ? null : globalconfig;
  const branch = isRecord(all) ? all[STATE_KEY.toLowerCase()] || all[STATE_KEY] : null;
  if (!isRecord(branch)) {
    return;
  }
  const options = isRecord(branch.useroptions) ? branch.useroptions : branch;
  const s = getState();
  const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
  for (const key of USEROPTION_KEYS) {
    if (key in options && options[key] !== applied[key]) {
      setConfigValue(key, toText(options[key]) === '' ? false : options[key]);
      applied[key] = options[key];
    }
  }
  s.notices.useroptions = applied;
}
