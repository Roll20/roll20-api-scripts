// Persistent state: settings, the game's secret roll support, the party,
// recent rolls (for Reveal, Re-roll and the log), group rolls and triggers.

import {
  DEFAULT_CONFIG,
  MAX_KEPT_ROLLS,
  MAX_LOG_SIZE,
  MODES,
  SCHEMA_VERSION,
  SETTINGS,
  STATE_KEY,
  SUPPORT_NO,
  SUPPORT_UNKNOWN,
  SUPPORT_YES,
  USEROPTION_KEYS,
} from './constants.js';
import { normalizeLocale } from './i18n.js';
import { isRecord, parseBoolean, shortId, toNumber, toText } from './utils.js';

const MAX_GROUPS = 30;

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
  const kind = entry[1];
  if (kind === 'boolean') {
    const b = parseBoolean(raw);
    return b === null ? { ok: false } : { ok: true, value: b };
  }
  if (kind === 'number') {
    const n = toNumber(raw);
    return n === null || n < 1 || n > MAX_LOG_SIZE
      ? { ok: false }
      : { ok: true, value: Math.round(n) };
  }
  if (kind === 'locale') {
    const locale = normalizeLocale(toText(raw));
    return locale ? { ok: true, value: locale } : { ok: false };
  }
  const text = toText(raw).toLowerCase();
  const found = kind.find((o) => o.toLowerCase() === text);
  return found ? { ok: true, value: found } : { ok: false };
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
      if (key in config) {
        const checked = validateConfigValue(key, config[key]);
        if (checked.ok) {
          out[key] = checked.value;
        }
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
    support: { status: SUPPORT_UNKNOWN, at: 0, by: '' },
    party: { ticked: {} },
    rolls: [],
    groups: {},
    triggers: {},
    check: { madeMacro: false },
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
    if (!(key in s) || typeof s[key] !== typeof fresh[key]) {
      s[key] = fresh[key];
    }
  }
  if (!Array.isArray(s.rolls)) {
    s.rolls = [];
  }
  if (!isRecord(s.party.ticked)) {
    s.party.ticked = {};
  }
  if (![SUPPORT_UNKNOWN, SUPPORT_YES, SUPPORT_NO].includes(s.support.status)) {
    s.support = fresh.support;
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

// ---------------------------------------------------------------------------
// Secret roll support (§4.3–4.4 of the plan): does this game's client show
// Roll20's own secret roll cards?
// ---------------------------------------------------------------------------

/**
 * Returns the game's secret roll support.
 *
 * @returns {{status: string, at: number, by: string}} Status, when it was found, and how.
 */
export function getSupport() {
  return getState().support;
}

/**
 * Records the game's secret roll support.
 *
 * @param {string} status yes, no or unknown.
 * @param {string} by How it was found (passive, check, gm).
 * @param {number} [now] Time.
 * @returns {boolean} True when it changed.
 */
export function setSupport(status, by, now = Date.now()) {
  const s = getState();
  const changed = s.support.status !== status;
  s.support = { status, at: now, by };
  return changed;
}

// ---------------------------------------------------------------------------
// The party: which characters group rolls are for.
// ---------------------------------------------------------------------------

/**
 * Says whether a character is ticked for group rolls. Characters not seen
 * before count as ticked.
 *
 * @param {string} charId Character ID.
 * @returns {boolean} True when ticked.
 */
export function isTicked(charId) {
  return getState().party.ticked[charId] !== false;
}

/**
 * Ticks or unticks a character.
 *
 * @param {string} charId Character ID.
 * @param {boolean} on Ticked.
 * @returns {void}
 */
export function setTicked(charId, on) {
  getState().party.ticked[charId] = Boolean(on);
}

// ---------------------------------------------------------------------------
// Recent rolls.
// ---------------------------------------------------------------------------

/**
 * Stores a roll and returns it with its ID.
 *
 * @param {object} roll Roll record.
 * @returns {object} The stored roll.
 */
export function keepRoll(roll) {
  const s = getState();
  const stored = { id: shortId(), at: Date.now(), revealed: false, ...roll };
  s.rolls.push(stored);
  const max = Math.max(MAX_KEPT_ROLLS, getConfig().logSize);
  if (s.rolls.length > max) {
    s.rolls.splice(0, s.rolls.length - max);
  }
  return stored;
}

/**
 * Finds a kept roll.
 *
 * @param {string} id Roll ID.
 * @returns {object|null} Roll.
 */
export function getRoll(id) {
  return getState().rolls.find((r) => r.id === id) || null;
}

/**
 * Returns the newest rolls, newest first.
 *
 * @param {number} n How many.
 * @returns {object[]} Rolls.
 */
export function recentRolls(n) {
  return getState().rolls.slice(-n).reverse();
}

/**
 * Forgets every kept roll.
 *
 * @returns {void}
 */
export function clearRolls() {
  const s = getState();
  s.rolls = [];
  s.groups = {};
}

/**
 * Stores a group roll.
 *
 * @param {object} group Group record ({label, dc, mode, rollIds}).
 * @returns {object} Stored group with its ID.
 */
export function keepGroup(group) {
  const s = getState();
  const stored = { id: shortId(), at: Date.now(), ...group };
  s.groups[stored.id] = stored;
  const ids = Object.keys(s.groups).sort((a, b) => s.groups[a].at - s.groups[b].at);
  while (ids.length > MAX_GROUPS) {
    delete s.groups[ids.shift()];
  }
  return stored;
}

/**
 * Finds a group roll.
 *
 * @param {string} id Group ID.
 * @returns {object|null} Group.
 */
export function getGroup(id) {
  return getState().groups[id] || null;
}

// ---------------------------------------------------------------------------
// Triggers.
// ---------------------------------------------------------------------------

/**
 * Returns every trigger, by token ID.
 *
 * @returns {object} Triggers.
 */
export function getTriggers() {
  return getState().triggers;
}

/**
 * Says whether a mode is one GMEyesOnly knows.
 *
 * @param {string} mode Mode.
 * @returns {boolean} True for sr and ssr.
 */
export function isMode(mode) {
  return MODES.includes(mode);
}

/**
 * Returns true the first time a notice key is seen.
 *
 * @param {string} key Notice key.
 * @returns {boolean} True on the first call.
 */
export function takeNoticeOnce(key) {
  const s = getState();
  if (s.notices[key]) {
    return false;
  }
  s.notices[key] = true;
  return true;
}
