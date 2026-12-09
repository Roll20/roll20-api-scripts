// Persistent state: defaults, migration from 0.1.x and One-Click options.

import {
  DEFAULT_CONFIG,
  LEGACY_STATE_KEY,
  MAX_EXTRA_SHARES,
  SCHEMA_VERSION,
  SCRIPT_VERSION,
  STATE_KEY,
} from './constants.js';
import { isRecord, parseBoolean, parseStrictInt, toText } from './utils.js';

/**
 * Makes an empty session.
 *
 * @param {number} number Session number.
 * @returns {object} Session record.
 */
export function newSession(number) {
  return {
    number,
    started: Date.now(),
    pool: 0,
    carried: 0,
    bonuses: {},
    kills: {},
    awards: [],
    paid: {},
    levelUps: [],
  };
}

/**
 * Returns the mod's state, creating it when missing.
 *
 * @returns {object} State.
 */
export function getState() {
  if (!isRecord(state[STATE_KEY])) {
    state[STATE_KEY] = freshState();
  }
  return state[STATE_KEY];
}

/**
 * Returns the configuration.
 *
 * @returns {object} Config.
 */
export function getConfig() {
  return getState().config;
}

/**
 * Returns the current session.
 *
 * @returns {object} Session.
 */
export function getSession() {
  return getState().session;
}

/**
 * Returns the stored record for a character, creating it when missing.
 *
 * @param {string} characterId Character ID.
 * @returns {{member: boolean, excluded: boolean, absent: boolean, nonEarner: boolean|null, share: number, level: number|null, notified: number|null}} Record.
 */
export function getCharacterRecord(characterId) {
  const chars = getState().characters;
  if (!isRecord(chars[characterId])) {
    chars[characterId] = newCharacterRecord();
  }
  return chars[characterId];
}

/**
 * Makes the stored record for a character the Mod has not seen before.
 *
 * @returns {object} Record.
 */
function newCharacterRecord() {
  return {
    member: false,
    excluded: false,
    absent: false,
    // A familiar, pet, steed or follower: in the party, but gains no XP.
    nonEarner: null,
    share: 1,
    level: null,
    notified: null,
  };
}

/**
 * Builds a brand-new state.
 *
 * @returns {object} State.
 */
function freshState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    version: SCRIPT_VERSION,
    config: { ...DEFAULT_CONFIG },
    characters: {},
    session: newSession(1),
    aliases: [],
    history: [],
    globalconfigCache: { lastsaved: 0 },
    warned: {},
    notices: { installed: false },
  };
}

/**
 * Converts 0.1.x state into the 1.0 shape. 0.1.x is left in place so a rollback works.
 *
 * @param {object} old The 0.1.x state.
 * @returns {object} New state.
 */
export function migrateLegacy(old) {
  const next = freshState();
  migrateLegacyConfig(next, isRecord(old.config) ? old.config : {});
  next.config.extraShares = clampShares(parseStrictInt(old.extra_players) ?? 0);
  next.session.pool = Math.max(0, Math.floor(Number(old.session_experience) || 0));
  const players = isRecord(old.players) ? old.players : {};
  for (const player of Object.values(players)) {
    if (isRecord(player) && Array.isArray(player.characters)) {
      migrateLegacyPlayer(next, player);
    }
  }
  next.migratedFrom = '0.1';
  return next;
}

/**
 * Brings 0.1.x settings across.
 *
 * @param {object} next New state.
 * @param {object} cfg The 0.1.x config.
 * @returns {void}
 */
function migrateLegacyConfig(next, cfg) {
  const command = toText(cfg.command).replace(/^!/, '');
  if (command && !['xp', 'lazyxp', 'lazyexperience'].includes(command.toLowerCase())) {
    next.aliases.push(`!${command}`);
  }
  if (toText(cfg.marker) && toText(cfg.marker) !== '-') {
    next.config.marker = toText(cfg.marker);
  }
  const xpName = toText(cfg.experience_attribute_name);
  const npcName = toText(cfg.npc_experience_attribute_name);
  if ((xpName && xpName !== 'experience') || (npcName && npcName !== 'npc_xp')) {
    next.config.system = 'custom';
    next.config.customXp = xpName || DEFAULT_CONFIG.customXp;
    next.config.customNpcXp = npcName || DEFAULT_CONFIG.customNpcXp;
  }
  next.config.payout = cfg.directxp === true ? 'instant' : 'end';
  // 0.1.x only wrote sheets when asked to.
  next.config.updateSheets = cfg.updatesheet === true;
}

/**
 * Brings one 0.1.x player's characters across: who was left out, and each
 * character's extra XP as a bonus.
 *
 * @param {object} next New state.
 * @param {object} player The 0.1.x player record.
 * @returns {void}
 */
function migrateLegacyPlayer(next, player) {
  for (const character of player.characters) {
    if (!isRecord(character) || !toText(character.id)) {
      continue;
    }
    const rec = next.characters[character.id] || newCharacterRecord();
    // 0.1.x "not active" left the player or character out of every share.
    if (player.active === false || character.active === false) {
      rec.excluded = true;
    }
    next.characters[character.id] = rec;
    const extra = Math.floor(Number(character.experience) || 0);
    if (extra > 0) {
      next.session.bonuses[character.id] = (next.session.bonuses[character.id] || 0) + extra;
    }
  }
}

/**
 * Keeps extra shares within limits.
 *
 * @param {number} value Raw value.
 * @returns {number} Clamped value.
 */
function clampShares(value) {
  return Math.min(MAX_EXTRA_SHARES, Math.max(0, Math.floor(Number(value) || 0)));
}

/**
 * Creates or upgrades the state. Returns '0.1' when 0.1.x state was migrated.
 *
 * @returns {string|null} The version migrated from, or null.
 */
export function initialiseState() {
  let migrated = null;
  if (!isRecord(state[STATE_KEY])) {
    if (isRecord(state[LEGACY_STATE_KEY])) {
      state[STATE_KEY] = migrateLegacy(state[LEGACY_STATE_KEY]);
      migrated = '0.1';
    } else {
      state[STATE_KEY] = freshState();
    }
  }
  repairState(state[STATE_KEY]);
  return migrated;
}

/**
 * Fills in anything missing from the state and drops settings that no longer exist.
 *
 * @param {object} s State.
 * @returns {void}
 */
function repairState(s) {
  s.config = { ...DEFAULT_CONFIG, ...(isRecord(s.config) ? s.config : {}) };
  for (const key of Object.keys(s.config)) {
    if (!(key in DEFAULT_CONFIG)) {
      delete s.config[key];
    }
  }
  if (!isRecord(s.characters)) s.characters = {};
  if (!isRecord(s.session)) s.session = newSession(1);
  const fresh = newSession(s.session.number || 1);
  for (const key of Object.keys(fresh)) {
    if (s.session[key] === undefined) s.session[key] = fresh[key];
  }
  if (!Array.isArray(s.aliases)) s.aliases = [];
  if (!Array.isArray(s.history)) s.history = [];
  if (!isRecord(s.globalconfigCache)) s.globalconfigCache = { lastsaved: 0 };
  if (!isRecord(s.warned)) s.warned = {};
  if (!isRecord(s.notices)) s.notices = { installed: false };
  s.schemaVersion = SCHEMA_VERSION;
  s.version = SCRIPT_VERSION;
}

/**
 * Coerces a raw setting value to the type of its default. Returns undefined when the
 * value cannot be used.
 *
 * @param {string} key Setting name.
 * @param {*} raw Raw value.
 * @returns {*} Value, or undefined.
 */
export function coerceSetting(key, raw) {
  const fallback = DEFAULT_CONFIG[key];
  if (typeof fallback === 'boolean') {
    return parseBoolean(raw) ?? undefined;
  }
  if (typeof fallback === 'number') {
    const text = toText(raw).replace('%', '');
    const value = Number(text);
    if (!Number.isFinite(value)) {
      return undefined;
    }
    return toText(raw).endsWith('%') ? value / 100 : value;
  }
  return toText(raw);
}

/**
 * Applies One-Click install options when they are newer than the last ones applied,
 * so changes made in game survive restarts (the TokenMod pattern).
 *
 * @param {object} [validate] Function (key, value) => value|undefined that checks a value.
 * @returns {string[]} Keys that changed.
 */
export function applyGlobalConfig(validate = (k, v) => v) {
  const gc = typeof globalconfig === 'object' && globalconfig ? globalconfig : {};
  const branchKey = Object.keys(gc).find(
    (k) => k.toLowerCase().replace(/[^a-z]/g, '') === 'lazyexperience'
  );
  const branch = branchKey ? gc[branchKey] : null;
  const s = getState();
  if (!isRecord(branch)) {
    return [];
  }
  const saved = Number(branch.lastsaved);
  if (!Number.isFinite(saved) || saved <= Number(s.globalconfigCache.lastsaved)) {
    return [];
  }
  const changed = [];
  for (const key of Object.keys(DEFAULT_CONFIG)) {
    if (!(key in branch)) {
      continue;
    }
    const value = validate(key, coerceSetting(key, useroptionValue(key, branch[key])));
    if (value !== undefined && value !== s.config[key]) {
      s.config[key] = value;
      changed.push(key);
    }
  }
  s.globalconfigCache = { lastsaved: saved };
  return changed;
}

/**
 * Turns a One-Click value into a setting value. Roll20 sends an unticked
 * checkbox as an empty string (older games as false) and a ticked one as its
 * value text.
 *
 * @param {string} key Setting name.
 * @param {*} raw Value from globalconfig.
 * @returns {*} Value to coerce.
 */
export function useroptionValue(key, raw) {
  if (typeof DEFAULT_CONFIG[key] !== 'boolean') {
    return raw;
  }
  return raw !== false && toText(raw) !== '';
}
