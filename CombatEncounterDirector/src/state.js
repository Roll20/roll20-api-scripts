import {
  DECK_VIEW_KEYS,
  DEFAULT_AC_BAR,
  DEFAULT_CLEAR_BLOOD,
  DEFAULT_DECK_VIEW,
  DEFAULT_HP_BAR,
  DEFAULT_LOCALE,
  SCRIPT_VERSION,
  STATE_KEY,
  VALID_AC_BARS,
  VALID_CLEAR_BLOOD,
  VALID_HP_BARS,
} from './constants.js';
import { normalizeLocale } from './i18n.js';
import { isRecord } from './utils.js';

/**
 * Creates a fresh default deck state object.
 *
 * @returns {object} Default deck state.
 */
export function createDefaultDeck() {
  return { view: DEFAULT_DECK_VIEW };
}

/**
 * Merges a possibly incomplete deck state with defaults, preserving valid values.
 *
 * @param {object} deck Existing deck state to merge.
 * @returns {object} Complete deck state object.
 */
export function mergeDeckState(deck) {
  const d = isRecord(deck) ? deck : {};
  return {
    view: DECK_VIEW_KEYS.includes(d.view) ? d.view : DEFAULT_DECK_VIEW,
  };
}

/**
 * Creates a fresh default configuration object.
 *
 * @returns {object} Default configuration.
 */
export function createDefaultConfig() {
  return {
    hpBar: DEFAULT_HP_BAR,
    acBar: DEFAULT_AC_BAR,
    clearBlood: DEFAULT_CLEAR_BLOOD,
    language: DEFAULT_LOCALE,
    // Off by default (house style): the GM sees the welcome card once, at install.
    showReadyMessage: false,
  };
}

/**
 * Ensures the persistent Roll20 state exists and has all required fields.
 *
 * @returns {object} The CombatEncounterDirector state branch.
 */
export function ensureState() {
  if (!isRecord(state[STATE_KEY])) {
    state[STATE_KEY] = {};
  }

  const s = state[STATE_KEY];
  // A game that already has settings was set up by an earlier version, so it
  // gets no welcome card on upgrade.
  const upgrading = isRecord(s.config);

  if (!isRecord(s.notices)) {
    s.notices = { installed: upgrading };
  }

  if (isRecord(s.config)) {
    s.config = mergeConfig(s.config);
  } else {
    s.config = createDefaultConfig();
  }

  if (!isRecord(s.tokens)) {
    s.tokens = {};
  }

  if (!isRecord(s.encounters)) {
    s.encounters = {};
  }

  if (isRecord(s.deck)) {
    s.deck = mergeDeckState(s.deck);
  } else {
    s.deck = createDefaultDeck();
  }

  if (!Array.isArray(s.lastReinforcementIds)) {
    s.lastReinforcementIds = [];
  }

  s.version = SCRIPT_VERSION;

  return s;
}

/**
 * Removes the damageModifier field that earlier versions stored on token
 * records and saved encounter snapshots. Damage scaling never changed anything
 * on the token, so it was removed; old values are simply discarded. Called once at
 * start-up, not from ensureState(), which runs on every command.
 *
 * @returns {void}
 */
export function dropLegacyDamageModifiers() {
  const s = ensureState();
  for (const record of Object.values(s.tokens)) {
    if (isRecord(record)) delete record.damageModifier;
  }
  for (const encounter of Object.values(s.encounters)) {
    if (!isRecord(encounter) || !Array.isArray(encounter.tokens)) continue;
    for (const snapshot of encounter.tokens) {
      if (isRecord(snapshot)) delete snapshot.damageModifier;
    }
  }
}

/**
 * Merges a possibly incomplete config with defaults, preserving valid values.
 *
 * @param {object} config Existing config to merge.
 * @returns {object} Complete config object.
 */
export function mergeConfig(config) {
  const c = isRecord(config) ? config : {};
  const defaults = createDefaultConfig();

  return {
    hpBar: VALID_HP_BARS.includes(c.hpBar) ? c.hpBar : defaults.hpBar,
    acBar: VALID_AC_BARS.includes(c.acBar) ? c.acBar : defaults.acBar,
    clearBlood: VALID_CLEAR_BLOOD.includes(c.clearBlood) ? c.clearBlood : defaults.clearBlood,
    language: normalizeLocale(c.language) || defaults.language,
    showReadyMessage:
      typeof c.showReadyMessage === 'boolean' ? c.showReadyMessage : defaults.showReadyMessage,
  };
}

/**
 * Reads an on/off value: a boolean, or text such as 'on', 'true' or 'yes'.
 * Roll20 sends an unticked One-Click checkbox as an empty string, which is off.
 *
 * @param {*} raw Value to read.
 * @returns {boolean|null} The value, or null when it is not on or off.
 */
export function parseOnOff(raw) {
  if (typeof raw === 'boolean') {
    return raw;
  }
  const text = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (['on', 'true', 'yes', '1'].includes(text)) {
    return true;
  }
  if (['off', 'false', 'no', '0', ''].includes(text)) {
    return false;
  }
  return null;
}

/**
 * Returns the current configuration.
 *
 * @returns {object} Current configuration.
 */
export function getConfig() {
  return ensureState().config;
}

/**
 * Replaces the current configuration with merged values.
 *
 * @param {object} config Partial or full config to apply.
 * @returns {object} The saved configuration.
 */
export function setConfig(config) {
  const s = ensureState();
  s.config = mergeConfig({ ...s.config, ...config });
  return s.config;
}

// The One-Click options in script.json.
const USEROPTION_KEYS = new Set(['hpBar', 'acBar', 'clearBlood', 'language', 'showReadyMessage']);

/**
 * Turns the One-Click useroptions into config updates, skipping values that
 * are not valid.
 *
 * @param {object} options Useroptions, by name.
 * @returns {object} Config updates.
 */
function useroptionUpdates(options) {
  const updates = {};
  if (VALID_HP_BARS.includes(options.hpBar)) {
    updates.hpBar = options.hpBar;
  }
  if (VALID_AC_BARS.includes(options.acBar)) {
    updates.acBar = options.acBar;
  }
  if (VALID_CLEAR_BLOOD.includes(options.clearBlood)) {
    updates.clearBlood = options.clearBlood;
  }
  const lang = normalizeLocale(options.language);
  if (lang) {
    updates.language = lang;
  }
  if ('showReadyMessage' in options) {
    const on = parseOnOff(options.showReadyMessage);
    if (on !== null) {
      updates.showReadyMessage = on;
    }
  }
  return updates;
}

/**
 * Imports Roll20 One-Click useroptions into persisted config when available.
 * Only an option whose One-Click value changed since it was last applied is
 * applied, so a setting the GM changed in chat is not undone at every restart.
 *
 * @returns {object} The saved configuration.
 */
export function applyGlobalConfig() {
  if (!isRecord(globalconfig)) {
    return getConfig();
  }

  const branch =
    globalconfig[STATE_KEY.toLowerCase()] ||
    globalconfig['combatencounterdirector'] ||
    globalconfig[STATE_KEY];

  if (!isRecord(branch)) {
    return getConfig();
  }

  const options = isRecord(branch.useroptions) ? branch.useroptions : branch;
  const s = ensureState();
  const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
  const changed = {};
  for (const [key, value] of Object.entries(options)) {
    if (USEROPTION_KEYS.has(key) && value !== applied[key]) {
      changed[key] = value;
      applied[key] = value;
    }
  }
  s.notices.useroptions = applied;

  return setConfig(useroptionUpdates(changed));
}

/**
 * Returns the currently stored Command Deck view key.
 *
 * @returns {string} Deck view key.
 */
export function getDeckView() {
  return ensureState().deck.view;
}

/**
 * Saves the active Command Deck view key.
 *
 * @param {string} view Deck view key to persist.
 * @returns {string} The saved view key.
 */
export function setDeckView(view) {
  const s = ensureState();
  s.deck.view = DECK_VIEW_KEYS.includes(view) ? view : DEFAULT_DECK_VIEW;
  return s.deck.view;
}

// ---------------------------------------------------------------------------
// Reinforcement tracking
// ---------------------------------------------------------------------------

/**
 * Returns the Roll20 IDs of tokens created by the most recent duplicate operation.
 * Used by the 'reinforce show' command to move that batch to the token layer.
 *
 * @returns {string[]} Array of token IDs.
 */
export function getLastReinforcementIds() {
  return ensureState().lastReinforcementIds;
}

/**
 * Persists the IDs of a newly created reinforcement batch.
 *
 * @param {string[]} ids Roll20 token IDs to store.
 */
export function setLastReinforcementIds(ids) {
  ensureState().lastReinforcementIds = Array.isArray(ids) ? [...ids] : [];
}

// ---------------------------------------------------------------------------
// Token state
// ---------------------------------------------------------------------------

/**
 * Returns the tracked state record for a token, or null when not tracked.
 *
 * @param {string} tokenId Roll20 graphic ID.
 * @returns {object|null} Token record or null.
 */
export function getTokenRecord(tokenId) {
  const tokens = ensureState().tokens;
  return isRecord(tokens[tokenId]) ? tokens[tokenId] : null;
}

/**
 * Returns all tracked token records as an array.
 *
 * @returns {object[]} Array of token records.
 */
export function getAllTokenRecords() {
  return Object.values(ensureState().tokens).filter(isRecord);
}

/**
 * Returns tracked token records filtered by a predicate.
 *
 * @param {(record: object) => boolean} predicate Filter function.
 * @returns {object[]} Matching token records.
 */
export function filterTokenRecords(predicate) {
  return getAllTokenRecords().filter(predicate);
}

/**
 * Saves or updates a token record in state.
 *
 * @param {string} tokenId Roll20 graphic ID.
 * @param {object} record Token record to save.
 * @returns {object} The saved record.
 */
export function setTokenRecord(tokenId, record) {
  const s = ensureState();
  s.tokens[tokenId] = record;
  return record;
}

/**
 * Removes a token record from state.
 *
 * @param {string} tokenId Roll20 graphic ID.
 * @returns {object|null} The removed record, or null.
 */
export function removeTokenRecord(tokenId) {
  const s = ensureState();
  const record = s.tokens[tokenId] || null;
  delete s.tokens[tokenId];
  return record;
}

/**
 * Creates a new token record capturing original values.
 *
 * @param {string} tokenId Roll20 graphic ID.
 * @param {object} original Snapshot of original token values.
 * @param {string} pageId Page the token belongs to.
 * @returns {object} New token record.
 */
export function createTokenRecord(tokenId, original, pageId) {
  return {
    tokenId,
    pageId,
    original,
    hpModifier: 100,
    acModifier: 0,
    preset: null,
    lastModified: Date.now(),
    lastOperation: '',
  };
}

// ---------------------------------------------------------------------------
// Encounter templates
// ---------------------------------------------------------------------------

/**
 * Returns a named encounter template, or null when not found.
 *
 * @param {string} name Encounter template name.
 * @returns {object|null} Encounter template or null.
 */
export function getEncounter(name) {
  const encounters = ensureState().encounters;
  return isRecord(encounters[name]) ? encounters[name] : null;
}

/**
 * Returns all saved encounter templates.
 *
 * @returns {object[]} Array of encounter template objects.
 */
export function getAllEncounters() {
  return Object.values(ensureState().encounters).filter(isRecord);
}

/**
 * Saves an encounter template under a given name.
 *
 * @param {string} name Template name.
 * @param {object} template Encounter template to save.
 * @returns {object} The saved template.
 */
export function setEncounter(name, template) {
  const s = ensureState();
  s.encounters[name] = template;
  return template;
}

/**
 * Deletes a named encounter template.
 *
 * @param {string} name Template name.
 * @returns {boolean} True when the template existed and was deleted.
 */
export function deleteEncounter(name) {
  const s = ensureState();
  if (!isRecord(s.encounters[name])) {
    return false;
  }
  delete s.encounters[name];
  return true;
}
