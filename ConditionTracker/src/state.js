import {
  DEFAULT_LOCALE,
  EXHAUSTION_RULES_2024,
  SCRIPT_VERSION,
  STATE_KEY,
  VALID_EXHAUSTION_RULES,
  VALID_HEALTH_BARS,
} from './constants.js';
import { normalizeLocale } from './i18n.js';
import { DEFAULT_GAME_SYSTEM, VALID_GAME_SYSTEMS, getSystemProfile } from './systems/index.js';
import { isRecord } from './utils.js';

const GLOBAL_CONFIG_KEY = STATE_KEY.toLowerCase();

/**
 * Creates a fresh default configuration object for the given game system.
 *
 * @param {string} [gameSystem] Game system id. Defaults to dnd5e.
 * @returns {object} Default configuration.
 */
export function createDefaultConfig(gameSystem = DEFAULT_GAME_SYSTEM) {
  const profile = getSystemProfile(gameSystem);
  return {
    gameSystem,
    useMarkers: true,
    useIcons: false,
    subjectPromptBypass: false,
    suppressPublicChat: false,
    enablePostApplyMacroButtons: false,
    moveDefeatedNpcsToMap: false,
    healthBar: VALID_HEALTH_BARS[0],
    language: DEFAULT_LOCALE,
    showReadyMessage: false,
    triggers: true,
    triggersLastOut: true,
    exhaustionRules: EXHAUSTION_RULES_2024,
    exhaustionHomebrew: '',
    markers: { ...profile.DEFAULT_MARKERS },
  };
}

// Settings that are true or false, in the order the settings card lists them.
export const BOOLEAN_SETTINGS = [
  'useMarkers',
  'useIcons',
  'subjectPromptBypass',
  'suppressPublicChat',
  'enablePostApplyMacroButtons',
  'moveDefeatedNpcsToMap',
  'showReadyMessage',
  'triggers',
  'triggersLastOut',
];

// One-Click settings that take one of a list of values, with that list.
const CHOICE_SETTINGS = [
  ['healthBar', VALID_HEALTH_BARS],
  ['exhaustionRules', VALID_EXHAUSTION_RULES],
];

/**
 * Creates a new runtime bookkeeping object.
 *
 * @returns {object} Runtime bookkeeping state.
 */
export function createRuntimeState() {
  return {
    previousFirstTurnId: '',
    previousTurnSignature: '',
    previousTokenIds: [],
    previousMisplacedConditionIds: [],
    lastApplyPayloads: {},
    hiddenSavedRows: {},
    promotedSavedRows: {},
  };
}

/**
 * Ensures the persistent Roll20 state exists and has required fields.
 *
 * @returns {object} The Condition Tracker state branch.
 */
export function ensureState() {
  const existing = state[STATE_KEY];
  if (
    isRecord(existing) &&
    existing.version === SCRIPT_VERSION &&
    isRecord(existing.config) &&
    Array.isArray(existing.active) &&
    isRecord(existing.runtime) &&
    isRecord(existing.notices) &&
    Array.isArray(existing.customConditions)
  ) {
    return existing;
  }

  if (!isRecord(state[STATE_KEY])) {
    state[STATE_KEY] = {};
  }

  const trackerState = state[STATE_KEY];
  trackerState.version = SCRIPT_VERSION;
  // A game that already ran an older version has its settings stored: it is
  // an upgrade, so it gets no welcome message.
  const upgrading = isRecord(trackerState.config) && !isRecord(trackerState.notices);

  if (!isRecord(trackerState.config)) {
    trackerState.config = createDefaultConfig();
  }

  trackerState.config = mergeConfig(trackerState.config);

  if (!Array.isArray(trackerState.active)) {
    trackerState.active = [];
  }

  if (!Array.isArray(trackerState.customConditions)) {
    trackerState.customConditions = [];
  }

  if (!isRecord(trackerState.runtime)) {
    trackerState.runtime = createRuntimeState();
  }

  if (!isRecord(trackerState.savedEffects)) {
    trackerState.savedEffects = {};
  }

  if (!isRecord(trackerState.notices)) {
    trackerState.notices = upgrading ? { installed: true } : {};
  }

  if (!isRecord(trackerState.actorOverrides)) {
    trackerState.actorOverrides = { tokens: {} };
  }

  if (!isRecord(trackerState.actorOverrides.tokens)) {
    trackerState.actorOverrides.tokens = {};
  }

  if (!isRecord(trackerState.triggers)) {
    trackerState.triggers = createTriggerState();
  }

  return trackerState;
}

/**
 * Merges a possibly incomplete config object with defaults.
 * Defaults (including markers) are derived from the config's game system.
 *
 * @param {object} config The current config.
 * @returns {object} A complete config.
 */
export function mergeConfig(config) {
  const nextConfig = isRecord(config) ? config : {};
  const systemId = VALID_GAME_SYSTEMS.has(nextConfig.gameSystem)
    ? nextConfig.gameSystem
    : DEFAULT_GAME_SYSTEM;
  const defaults = createDefaultConfig(systemId);
  const markers = isRecord(nextConfig.markers) ? nextConfig.markers : {};

  const booleans = Object.fromEntries(
    BOOLEAN_SETTINGS.map((key) => [
      key,
      typeof nextConfig[key] === 'boolean' ? nextConfig[key] : defaults[key],
    ])
  );

  return {
    gameSystem: systemId,
    ...booleans,
    healthBar: VALID_HEALTH_BARS.includes(nextConfig.healthBar)
      ? nextConfig.healthBar
      : defaults.healthBar,
    language: normalizeLocale(nextConfig.language) || defaults.language,
    exhaustionRules: VALID_EXHAUSTION_RULES.includes(nextConfig.exhaustionRules)
      ? nextConfig.exhaustionRules
      : defaults.exhaustionRules,
    exhaustionHomebrew:
      typeof nextConfig.exhaustionHomebrew === 'string' ? nextConfig.exhaustionHomebrew : '',
    markers: { ...defaults.markers, ...markers },
  };
}

/**
 * Returns a game system's default markers, with the ones the GM gave to
 * custom conditions, which belong to no system.
 *
 * @param {string} gameSystem Game system id.
 * @returns {object} Marker of each condition.
 */
export function defaultMarkers(gameSystem) {
  const { config, customConditions } = ensureState();
  const markers = { ...getSystemProfile(gameSystem).DEFAULT_MARKERS };
  for (const { name } of customConditions) {
    if (Object.hasOwn(config.markers, name)) markers[name] = config.markers[name];
  }
  return markers;
}

/**
 * Creates the cache of the triggers read from the Triggers handout.
 *
 * @returns {object} Empty trigger state.
 */
export function createTriggerState() {
  return { handoutId: '', blocks: [], errors: [], refused: '' };
}

/**
 * Returns the cached triggers (see triggers.js).
 *
 * @returns {object} Trigger state.
 */
export function getTriggerState() {
  return ensureState().triggers;
}

/**
 * Returns the current configuration.
 *
 * @returns {object} The current configuration.
 */
export function getConfig() {
  return ensureState().config;
}

/**
 * Replaces the current configuration.
 *
 * @param {object} config The next config.
 * @returns {object} The saved config.
 */
export function setConfig(config) {
  const trackerState = ensureState();
  trackerState.config = mergeConfig(config);
  return trackerState.config;
}

/**
 * Applies the One-Click marker options that changed.
 *
 * @param {object} nextConfig Config being built (changed in place).
 * @param {object} options One-Click options.
 * @param {(key: string) => boolean} changed Whether an option changed.
 * @returns {void}
 */
function applyMarkerOptions(nextConfig, options, changed) {
  const profile = getSystemProfile(nextConfig.gameSystem);
  for (const condition of Object.keys(profile.DEFAULT_MARKERS)) {
    const key = getMarkerOptionKey(options, condition);
    if (key && changed(key)) {
      nextConfig.markers[condition] = parseMarkerOption(
        options[key],
        nextConfig.markers[condition]
      );
    }
  }
}

/**
 * Imports Roll20 One-Click useroptions into persisted config when available.
 *
 * Only options whose value changed since they were last applied are used, so
 * a GM's later changes in chat (settings and markers) are not overwritten on
 * every restart. The values last applied are kept in
 * state.ConditionTracker.notices.useroptions.
 *
 * Supports both the common direct branch format and branches that nest values
 * under a useroptions object.
 *
 * @returns {object} The saved config.
 */
export function applyGlobalConfig() {
  const options = getGlobalConfigOptions();
  if (!options) {
    return getConfig();
  }

  const notices = ensureState().notices;
  const applied = isRecord(notices.useroptions) ? notices.useroptions : {};
  const changed = (key) => Object.hasOwn(options, key) && options[key] !== applied[key];
  const config = getConfig();
  const nextConfig = { ...config, markers: { ...config.markers } };

  if (changed('gameSystem') && VALID_GAME_SYSTEMS.has(options.gameSystem)) {
    nextConfig.gameSystem = options.gameSystem;
    nextConfig.markers = defaultMarkers(options.gameSystem);
  }

  for (const key of BOOLEAN_SETTINGS) {
    if (changed(key)) {
      nextConfig[key] = parseBooleanOption(options[key], config[key]);
    }
  }

  for (const [key, valid] of CHOICE_SETTINGS) {
    if (changed(key) && valid.includes(options[key])) {
      nextConfig[key] = options[key];
    }
  }

  const language = changed('language') ? normalizeLocale(options.language) : '';
  if (language) {
    nextConfig.language = language;
  }

  applyMarkerOptions(nextConfig, options, changed);

  notices.useroptions = { ...applied, ...options };
  return setConfig(nextConfig);
}

/**
 * Returns the Condition Tracker One-Click options branch when present.
 *
 * @returns {object|null} One-Click options or null.
 */
function getGlobalConfigOptions() {
  if (!isRecord(globalconfig)) {
    return null;
  }

  const branch = globalconfig[GLOBAL_CONFIG_KEY] || globalconfig[STATE_KEY];
  if (!isRecord(branch)) {
    return null;
  }

  if (isRecord(branch.useroptions)) {
    return branch.useroptions;
  }

  return branch;
}

/**
 * Normalizes Roll20 checkbox-style option values to booleans.
 *
 * @param {*} value Option value.
 * @param {boolean} fallback Value to use when the option is absent/invalid.
 * @returns {boolean} Parsed boolean option.
 */
function parseBooleanOption(value, fallback) {
  if (typeof value === 'boolean') {
    return value;
  }

  if (value === undefined || value === null) {
    return fallback;
  }

  const normalized = String(value).trim().toLowerCase();
  if (['true', '1', 'checked', 'on', 'yes'].includes(normalized)) {
    return true;
  }

  if (['false', '0', '', 'off', 'no'].includes(normalized)) {
    return false;
  }

  return fallback;
}

/**
 * Finds the One-Click option key that holds a marker override.
 *
 * Supports several key formats for compatibility with prior local builds.
 *
 * @param {object} options One-Click options object.
 * @param {string} condition Condition/effect name.
 * @returns {string} The key present in options, or an empty string.
 */
function getMarkerOptionKey(options, condition) {
  const keyVariants = [`marker${condition}`, `marker.${condition}`, `markers.${condition}`];
  return keyVariants.find((key) => Object.hasOwn(options, key)) || '';
}

/**
 * Normalizes marker option values.
 *
 * @param {*} value Option value.
 * @param {string} fallback Value to use when absent/invalid.
 * @returns {string} Parsed marker name.
 */
function parseMarkerOption(value, fallback) {
  if (typeof value !== 'string') {
    return fallback;
  }

  const marker = value.trim();
  if (marker) {
    return marker;
  }

  return fallback;
}

/**
 * Adds an active condition to persistent state.
 *
 * @param {object} condition The condition record to add.
 * @returns {object} The saved condition record.
 */
export function addActiveCondition(condition) {
  const trackerState = ensureState();
  trackerState.active.push(condition);
  return condition;
}

/**
 * Returns the current active condition list.
 *
 * @returns {object[]} Active conditions.
 */
export function getActiveConditions() {
  return ensureState().active;
}

/**
 * Returns active conditions matching a predicate.
 *
 * @param {(condition: object) => boolean} predicate Match function.
 * @returns {object[]} Matching active conditions.
 */
export function filterActiveConditions(predicate) {
  return getActiveConditions().filter(predicate);
}

/**
 * Returns true when any active condition matches a predicate.
 *
 * @param {(condition: object) => boolean} predicate Match function.
 * @returns {boolean} True when a matching condition exists.
 */
export function someActiveCondition(predicate) {
  return getActiveConditions().some(predicate);
}

/**
 * Splits active conditions into kept and matched groups.
 *
 * @param {(condition: object) => boolean} predicate Match function.
 * @returns {{ matched: object[], unmatched: object[] }} Partitioned conditions.
 */
export function partitionActiveConditions(predicate) {
  const matched = [];
  const unmatched = [];

  for (const condition of getActiveConditions()) {
    if (predicate(condition)) {
      matched.push(condition);
    } else {
      unmatched.push(condition);
    }
  }

  return { matched, unmatched };
}

/**
 * Finds an active condition by id.
 *
 * @param {string} conditionId The condition id.
 * @returns {object|null} The matching condition or null.
 */
export function findActiveCondition(conditionId) {
  return filterActiveConditions((condition) => condition.id === conditionId)[0] || null;
}

/**
 * Replaces the active condition list.
 *
 * @param {object[]} active The next active list.
 * @returns {object[]} The saved active list.
 */
export function setActiveConditions(active) {
  const trackerState = ensureState();
  trackerState.active = Array.isArray(active) ? active : [];
  return trackerState.active;
}

/**
 * Removes one active condition by id.
 *
 * @param {string} conditionId The condition id to remove.
 * @returns {object|null} The removed condition or null.
 */
export function removeActiveCondition(conditionId) {
  const trackerState = ensureState();
  const remaining = [];
  let removed = null;

  for (const condition of trackerState.active) {
    if (condition.id === conditionId) {
      removed = condition;
    } else {
      remaining.push(condition);
    }
  }

  trackerState.active = remaining;
  return removed;
}

/**
 * Returns all active conditions for one target token.
 *
 * @param {string} targetTokenId The target token id.
 * @returns {object[]} Matching active conditions.
 */
export function getActiveByTarget(targetTokenId) {
  return filterActiveConditions((condition) => condition.targetTokenId === targetTokenId);
}

/**
 * Returns all active conditions where a token is the source.
 *
 * @param {string} sourceTokenId The source token id.
 * @returns {object[]} Matching active conditions.
 */
export function getActiveBySource(sourceTokenId) {
  return filterActiveConditions((condition) => condition.sourceTokenId === sourceTokenId);
}

/**
 * Returns the token-level actor override from state, or null when absent.
 *
 * @param {string} tokenId Roll20 graphic id.
 * @returns {string|null} pc, npc, ignored, or null.
 */
export function getActorTokenOverride(tokenId) {
  const overrides = ensureState().actorOverrides;
  if (!isRecord(overrides?.tokens)) return null;
  const value = overrides.tokens[tokenId];
  return typeof value === 'string' ? value : null;
}

/**
 * Stores a token-level actor type override in state.
 *
 * @param {string} tokenId Roll20 graphic id.
 * @param {string} type Actor type to store (pc, npc, or ignored).
 * @returns {void}
 */
export function setActorTokenOverride(tokenId, type) {
  const trackerState = ensureState();
  if (!isRecord(trackerState.actorOverrides)) {
    trackerState.actorOverrides = { tokens: {} };
  }
  if (!isRecord(trackerState.actorOverrides.tokens)) {
    trackerState.actorOverrides.tokens = {};
  }
  trackerState.actorOverrides.tokens[tokenId] = type;
}

/**
 * Removes a token-level actor type override from state.
 *
 * @param {string} tokenId Roll20 graphic id.
 * @returns {void}
 */
export function clearActorTokenOverride(tokenId) {
  const trackerState = ensureState();
  if (isRecord(trackerState.actorOverrides?.tokens)) {
    delete trackerState.actorOverrides.tokens[tokenId];
  }
}

/**
 * Returns the last-apply payload for a GM, or null when absent.
 *
 * @param {string} playerId GM player id.
 * @returns {object|null} Last-apply payload or null.
 */
export function getLastApplyPayload(playerId) {
  const runtime = ensureState().runtime;
  if (!isRecord(runtime.lastApplyPayloads)) return null;
  const payload = runtime.lastApplyPayloads[playerId];
  return isRecord(payload) ? payload : null;
}

/**
 * Stores the last-apply payload for a GM.
 *
 * @param {string} playerId GM player id.
 * @param {object} payload Payload to store.
 * @returns {void}
 */
export function setLastApplyPayload(playerId, payload) {
  const runtime = ensureState().runtime;
  if (!isRecord(runtime.lastApplyPayloads)) {
    runtime.lastApplyPayloads = {};
  }
  runtime.lastApplyPayloads[playerId] = isRecord(payload) ? payload : null;
}

/**
 * Returns a runtime map, creating it when an older state lacks it.
 *
 * @param {'hiddenSavedRows'|'promotedSavedRows'} key Runtime key.
 * @returns {object} The map.
 */
export function getRuntimeMap(key) {
  const runtime = ensureState().runtime;
  if (!isRecord(runtime[key])) {
    runtime[key] = {};
  }
  return runtime[key];
}

/**
 * Updates runtime turn tracker bookkeeping.
 *
 * @param {string} firstTurnId The current first turn id.
 * @param {string} signature The current turn signature.
 * @param {string[]} [tokenIds] Ordered token ids from the current turn order.
 * @param {string[]} [misplacedConditionIds] Condition ids currently misplaced in the turn order.
 * @returns {void}
 */
export function updateTurnRuntime(firstTurnId, signature, tokenIds, misplacedConditionIds) {
  const runtime = ensureState().runtime;
  runtime.previousFirstTurnId = firstTurnId || '';
  runtime.previousTurnSignature = signature || '';
  runtime.previousTokenIds = Array.isArray(tokenIds) ? tokenIds : [];
  runtime.previousMisplacedConditionIds = Array.isArray(misplacedConditionIds)
    ? misplacedConditionIds
    : [];
}
