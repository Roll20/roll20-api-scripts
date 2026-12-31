// Persistent state: global settings and each listener's rules. A listener's
// commands live in an ability on the store character (see store.js), and its
// rules are mirrored into that ability's description so they survive a game
// being copied (Roll20 does not copy the state object).

import {
  BUTTON_OPTIONS,
  CHECKBOX_USEROPTIONS,
  DEFAULT_CONFIG,
  DEFAULT_LISTENER,
  LISTENER_BUTTON_OPTIONS,
  LISTENER_HIDE_OPTIONS,
  LISTENER_SPEAKER_OPTIONS,
  MAX_COOLDOWN_SECONDS,
  MAX_LIST_ITEMS,
  MAX_TEXT_TERMS,
  MESSAGE_TYPES,
  RESULT_ALIASES,
  RULES_MARKER,
  SCHEMA_VERSION,
  SPEAKER_OPTIONS,
  STATE_KEY,
  USEROPTION_KEYS,
} from './constants.js';
import { getLocale, normalizeLocale } from './i18n.js';
import { ROLL_PLACEHOLDER } from './match.js';
import { isRecord, parseBoolean, parseStrictInt, toText } from './utils.js';

/**
 * Returns the mod's state branch, creating it when missing.
 *
 * @returns {object} State.
 */
export function getState() {
  if (!isRecord(state[STATE_KEY])) {
    state[STATE_KEY] = {};
  }
  return state[STATE_KEY];
}

/**
 * Brings the state up to the current schema.
 *
 * @returns {number|null} 1 when a version 1 install was upgraded, otherwise null.
 */
export function initialiseState() {
  const s = getState();
  const migratedFrom = s.schemaVersion === SCHEMA_VERSION ? null : migrateState(s);
  s.config = { ...DEFAULT_CONFIG, ...(isRecord(s.config) ? s.config : {}) };
  s.config.language = getLocale(s.config.language);
  s.listeners = isRecord(s.listeners) ? s.listeners : {};
  s.order = Array.isArray(s.order) ? s.order.filter((id) => Object.hasOwn(s.listeners, id)) : [];
  for (const id of Object.keys(s.listeners)) {
    s.listeners[id] = normaliseListener(s.listeners[id]);
    if (!s.order.includes(id)) {
      s.order.push(id);
    }
  }
  s.notices = isRecord(s.notices) ? s.notices : {};
  return migratedFrom;
}

/**
 * Rewrites an older state in the current schema, keeping what it can.
 *
 * @param {object} s State (changed in place).
 * @returns {number|null} 1 when it was a version 1 install, otherwise null.
 */
function migrateState(s) {
  // Version 1 kept {version: 1, help: characterId, listen: 'on'|'off'}.
  const fromV1 = s.schemaVersion === undefined && ('help' in s || 'listen' in s || 'version' in s);
  const config = { ...DEFAULT_CONFIG, ...(isRecord(s.config) ? s.config : {}) };
  if (fromV1) {
    config.enabled = s.listen !== 'off';
  }
  const fresh = {
    schemaVersion: SCHEMA_VERSION,
    config,
    characterId: toText(s.characterId || s.help),
    listeners: isRecord(s.listeners) ? s.listeners : {},
    order: Array.isArray(s.order) ? s.order : [],
    notices: isRecord(s.notices) ? s.notices : {},
  };
  for (const key of Object.keys(s)) {
    delete s[key];
  }
  Object.assign(s, fresh);
  return fromV1 ? 1 : null;
}

/**
 * Returns the global settings.
 *
 * @returns {object} Settings.
 */
export function getConfig() {
  return getState().config;
}

/**
 * Validates and stores a global setting.
 *
 * @param {string} key Setting key.
 * @param {*} raw Raw value.
 * @returns {boolean} True when stored, false when the value is invalid.
 */
export function setConfigValue(key, raw) {
  const config = getConfig();
  switch (key) {
    case 'language': {
      const lang = normalizeLocale(raw);
      if (!lang) {
        return false;
      }
      config.language = lang;
      return true;
    }
    case 'enabled':
    case 'hideButtonCommands':
    case 'listenToMods':
    case 'showReadyMessage': {
      const value = parseBoolean(raw);
      if (value === null) {
        return false;
      }
      config[key] = value;
      return true;
    }
    case 'speaker': {
      const value = toText(raw).toLowerCase();
      if (!SPEAKER_OPTIONS.includes(value)) {
        return false;
      }
      config.speaker = value;
      return true;
    }
    case 'buttonStyle': {
      const value = toText(raw).toLowerCase();
      if (!BUTTON_OPTIONS.includes(value)) {
        return false;
      }
      config.buttonStyle = value;
      return true;
    }
    default:
      return false;
  }
}

/**
 * Returns a One-Click useroption's value for setConfigValue. Roll20 sends an
 * unticked checkbox as an empty string, which means off.
 *
 * @param {string} key Setting key.
 * @param {*} raw Value from globalconfig.
 * @returns {*} Value to store.
 */
function useroptionValue(key, raw) {
  return CHECKBOX_USEROPTIONS.has(key) && toText(raw) === '' ? false : raw;
}

/**
 * Applies the One-Click useroptions when the GM has changed them.
 *
 * @returns {void}
 */
export function applyGlobalConfig() {
  if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
    return;
  }
  const branch =
    globalconfig.crl ||
    globalconfig.CRL ||
    globalconfig['customizable roll listener'] ||
    globalconfig['Customizable Roll Listener'];
  if (!isRecord(branch)) {
    return;
  }
  const options = isRecord(branch.useroptions) ? branch.useroptions : branch;
  const s = getState();
  // useroptions only change when the GM edits them, so remember what was last
  // applied and only re-apply on change; otherwise chat changes would be
  // overwritten on every restart.
  const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
  for (const key of USEROPTION_KEYS) {
    if (key in options && options[key] !== applied[key]) {
      setConfigValue(key, useroptionValue(key, options[key]));
      applied[key] = options[key];
    }
  }
  s.notices.useroptions = applied;
}

/**
 * Returns a cleaned list of strings.
 *
 * @param {*} value Raw list.
 * @param {number} [limit] Maximum items.
 * @returns {string[]} Items.
 */
function cleanList(value, limit = MAX_LIST_ITEMS) {
  let items = [];
  if (Array.isArray(value)) {
    items = value;
  } else if (toText(value)) {
    items = [value];
  }
  return [...new Set(items.map(toText).filter(Boolean))].slice(0, limit);
}

/**
 * Returns the known roll results in a list, under their usual names.
 *
 * @param {*} value Raw list.
 * @returns {string[]} Results.
 */
function knownResults(value) {
  const names = cleanList(value).map((r) => r.toLowerCase());
  const known = names.filter((r) => Object.hasOwn(RESULT_ALIASES, r));
  return [...new Set(known.map((r) => RESULT_ALIASES[r]))];
}

/**
 * Returns a listener record with every field present and valid.
 *
 * @param {*} raw Stored or imported rules.
 * @returns {object} Listener rules.
 */
export function normaliseListener(raw) {
  const src = isRecord(raw) ? raw : {};
  const cooldown = Number(src.cooldown);
  const results = knownResults(src.results);
  // Without its roll results a listener would fire on every message, so one
  // saved with none that CRL knows is switched off.
  const lostResults = results.length === 0 && (src.results?.length ?? 0) > 0;
  return {
    name: toText(src.name),
    enabled: src.enabled !== false && !lostResults,
    templates: cleanList(src.templates),
    types: cleanList(src.types).map((t) => t.toLowerCase()),
    text: cleanList(src.text, MAX_TEXT_TERMS),
    exclude: cleanList(src.exclude, MAX_TEXT_TERMS),
    regex: src.regex === true,
    who: cleanList(src.who),
    players: cleanList(src.players),
    fields: cleanList(src.fields, MAX_TEXT_TERMS),
    results,
    total: toText(src.total),
    natural: toText(src.natural),
    dice: toText(src.dice) || DEFAULT_LISTENER.dice,
    cooldown: Number.isFinite(cooldown) ? Math.min(MAX_COOLDOWN_SECONDS, Math.max(0, cooldown)) : 0,
    stop: src.stop === true,
    speaker: LISTENER_SPEAKER_OPTIONS.includes(src.speaker) ? src.speaker : 'default',
    buttons: LISTENER_BUTTON_OPTIONS.includes(src.buttons) ? src.buttons : 'default',
    hide: LISTENER_HIDE_OPTIONS.includes(src.hide) ? src.hide : 'default',
  };
}

/**
 * Converts the rules version 1 kept as JSON in an ability description:
 * {txt, templates, roll}. Version 1 turned the first "##" of each text into
 * the pattern \$\[\[\d\]\] and matched text as a regular expression; text
 * that only holds plain characters becomes plain text, anything else stays
 * a regular expression. Version 1 checked every message, API commands such
 * as "!splay fireballsound" included, so the listener gets every type.
 *
 * @param {object} rules Version 1 rules.
 * @param {string} name Listener name.
 * @returns {object} Listener rules.
 */
export function convertV1Rules(rules, name) {
  const toList = (value) => (Array.isArray(value) ? value : []);
  const text = toList(rules.txt)
    .map((term) => toText(term).replaceAll(String.raw`\$\[\[\d\]\]`, ROLL_PLACEHOLDER))
    .filter(Boolean);
  const regex = text.some((term) =>
    /[\\^$.|?*+()[\]{}]/.test(term.replaceAll(ROLL_PLACEHOLDER, ''))
  );
  return normaliseListener({
    name,
    templates: toList(rules.templates),
    types: [...MESSAGE_TYPES],
    text,
    regex,
    // Unknown names are left out first, so an upgrade never switches a listener off.
    results: knownResults(toList(rules.roll)),
  });
}

/**
 * Reads listener rules from an ability description: version 2 JSON, or the
 * version 1 JSON this mod used to store there.
 *
 * @param {string} description Ability description.
 * @param {string} name Ability name.
 * @returns {{rules: object, version: number}|null} Rules, or null when none are stored.
 */
export function parseStoredRules(description, name) {
  let parsed;
  try {
    parsed = JSON.parse(toText(description));
  } catch {
    return null;
  }
  if (!isRecord(parsed)) {
    return null;
  }
  if (parsed[RULES_MARKER] === SCHEMA_VERSION) {
    return { rules: normaliseListener({ ...parsed, name }), version: 2 };
  }
  if ('txt' in parsed || 'templates' in parsed || 'roll' in parsed) {
    return { rules: convertV1Rules(parsed, name), version: 1 };
  }
  return null;
}

/**
 * Serialises listener rules for an ability description.
 *
 * @param {object} listener Listener rules.
 * @returns {string} JSON text.
 */
export function serialiseRules(listener) {
  const rules = { ...listener };
  delete rules.name;
  return JSON.stringify({ [RULES_MARKER]: SCHEMA_VERSION, ...rules });
}

/**
 * Returns every listener in evaluation order.
 *
 * @returns {{id: string, listener: object}[]} Listeners.
 */
export function getListeners() {
  const s = getState();
  return s.order
    .filter((id) => Object.hasOwn(s.listeners, id))
    .map((id) => ({ id, listener: s.listeners[id] }));
}

/**
 * Returns a listener by ability ID.
 *
 * @param {string} id Ability ID.
 * @returns {object|null} Listener rules.
 */
export function getListener(id) {
  const { listeners } = getState();
  // A name typed in chat may be one every object has, such as "constructor".
  return Object.hasOwn(listeners, id) ? listeners[id] : null;
}

/**
 * Stores a listener's rules.
 *
 * @param {string} id Ability ID.
 * @param {object} listener Listener rules.
 * @returns {object} Stored rules.
 */
export function putListener(id, listener) {
  const s = getState();
  s.listeners[id] = normaliseListener(listener);
  if (!s.order.includes(id)) {
    s.order.push(id);
  }
  return s.listeners[id];
}

/**
 * Forgets a listener.
 *
 * @param {string} id Ability ID.
 * @returns {void}
 */
export function deleteListener(id) {
  const s = getState();
  delete s.listeners[id];
  s.order = s.order.filter((other) => other !== id);
}

/**
 * Moves a listener one place up or down the evaluation order.
 *
 * @param {string} id Ability ID.
 * @param {number} step -1 to move up, 1 to move down.
 * @returns {boolean} True when it moved.
 */
export function moveListener(id, step) {
  const s = getState();
  const from = s.order.indexOf(id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= s.order.length) {
    return false;
  }
  [s.order[from], s.order[to]] = [s.order[to], s.order[from]];
  return true;
}

/**
 * Parses a cooldown typed by the GM.
 *
 * @param {*} raw Seconds.
 * @returns {number|null} Seconds, or null when invalid.
 */
export function parseCooldown(raw) {
  if (!toText(raw)) {
    return 0;
  }
  const value = parseStrictInt(toText(raw).replace(/s$/i, ''));
  return value === null || value < 0 || value > MAX_COOLDOWN_SECONDS ? null : value;
}
