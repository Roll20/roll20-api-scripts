// Persistent state: state.ActionDeck. Settings, one deck per character and
// the macros ActionDeck has made. A deck's handout is only a drawing of what
// is kept here.

import {
  BOOLEAN_SETTINGS,
  DEFAULT_SETTINGS,
  ENTRY_KIND,
  ENTRY_MODE,
  SCHEMA_VERSION,
  SCRIPT_VERSION,
  SETTING_CHOICES,
  STATE_KEY,
  USEROPTION_KEYS,
} from './constants.js';
import { getLocale, normalizeLocale } from './i18n.js';
import { isRecord, shortId, toText } from './utils.js';

/**
 * @typedef {object} DeckEntry
 * @property {string} id Short ID.
 * @property {'row'|'check'|'resource'|'command'} kind What the entry is.
 * @property {string} [key] Checks: the check's key in the pack.
 * @property {string} group Heading the entry sits under.
 * @property {string} label Name shown; empty to use the sheet's own name.
 * @property {string} [section] Row entries: repeating section.
 * @property {string} [rowId] Row entries: row ID.
 * @property {string} [rowName] Row entries: the row's name when added.
 * @property {'card'|'sheet'} [mode] Row entries: how it rolls.
 * @property {string} [ammoAttr] Row entries: attribute reduced by 1 on each use.
 * @property {string} [ammoLabel] Row entries: what the ammunition is called.
 * @property {boolean} [target] Row entries: ask for a target and say how the roll went.
 * @property {string} [attr] Resources: attribute name.
 * @property {number|null} [min] Resources: lowest value.
 * @property {number|null} [max] Resources: highest value; null reads the sheet's max.
 * @property {string} [command] Commands: chat text to send.
 */

/**
 * Returns a fresh, empty state.
 *
 * @returns {object} State.
 */
export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    version: SCRIPT_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    decks: {},
    macros: [],
    // Removed buttons, newest last, for Undo.
    recycle: [],
    // Packs loaded from handouts, by pack ID.
    packs: {},
    // Row fields as they were before a conversion, for Revert.
    converted: {},
    // Decks of command buttons that belong to no character, by ID.
    shared: {},
    // installed: the welcome card was shown. useroptions: the One-Click
    // options last applied, so a later change in chat is not undone at start.
    notices: { installed: false, useroptions: {} },
  };
}

const entryMode = (raw) => (raw.mode === ENTRY_MODE.SHEET ? ENTRY_MODE.SHEET : ENTRY_MODE.CARD);

// The fields each kind of entry keeps, or null when a stored entry lacks what it needs.
const ENTRY_FIELDS = {
  [ENTRY_KIND.ROW]: (raw) =>
    toText(raw.section) && toText(raw.rowId)
      ? {
          section: toText(raw.section),
          rowId: toText(raw.rowId),
          rowName: toText(raw.rowName),
          mode: entryMode(raw),
          ammoAttr: toText(raw.ammoAttr),
          ammoLabel: toText(raw.ammoLabel),
          target: raw.target === true,
        }
      : null,
  [ENTRY_KIND.CHECK]: (raw) =>
    toText(raw.key) ? { key: toText(raw.key), mode: entryMode(raw) } : null,
  [ENTRY_KIND.RESOURCE]: (raw) =>
    toText(raw.attr)
      ? {
          attr: toText(raw.attr),
          min: Number.isFinite(raw.min) ? raw.min : null,
          max: Number.isFinite(raw.max) ? raw.max : null,
        }
      : null,
  [ENTRY_KIND.COMMAND]: (raw) => (toText(raw.command) ? { command: toText(raw.command) } : null),
};

/**
 * Cleans one stored entry.
 *
 * @param {*} raw Stored entry.
 * @returns {DeckEntry|null} Clean entry, or null when it cannot be used.
 */
export function cleanEntry(raw) {
  if (!isRecord(raw) || !Object.values(ENTRY_KIND).includes(raw.kind)) {
    return null;
  }
  const fields = ENTRY_FIELDS[raw.kind](raw);
  if (!fields) {
    return null;
  }
  return {
    id: toText(raw.id) || shortId(),
    kind: raw.kind,
    group: toText(raw.group),
    label: toText(raw.label),
    ...fields,
  };
}

const listOf = (value) => (Array.isArray(value) ? value : []);
const recordOf = (value) => (isRecord(value) ? value : {});

/**
 * Keeps the stored settings that are still valid. A setting added by a newer
 * version is not in older state: it keeps its default.
 *
 * @param {object} settings Settings to fill in.
 * @param {*} raw Stored settings.
 * @returns {void}
 */
function migrateSettings(settings, raw) {
  for (const key of Object.keys(DEFAULT_SETTINGS).filter((k) => k in recordOf(raw))) {
    const checked = checkSetting(key, raw[key]);
    if (checked.ok) {
      settings[key] = checked.value;
    }
  }
}

/**
 * Cleans the stored character decks.
 *
 * @param {*} raw Stored decks.
 * @returns {object} Decks by character ID.
 */
function migrateDecks(raw) {
  const decks = {};
  for (const [charId, deck] of Object.entries(recordOf(raw)).filter(([, d]) => isRecord(d))) {
    decks[charId] = {
      handoutId: toText(deck.handoutId),
      entries: listOf(deck.entries).map(cleanEntry).filter(Boolean),
    };
  }
  return decks;
}

/**
 * Cleans the stored shared decks.
 *
 * @param {*} raw Stored shared decks.
 * @returns {object} Shared decks by ID.
 */
function migrateShared(raw) {
  const shared = {};
  for (const [id, deck] of Object.entries(recordOf(raw))) {
    if (isRecord(deck) && toText(deck.name)) {
      shared[id] = {
        name: toText(deck.name),
        handoutId: toText(deck.handoutId),
        audience: deck.audience === 'all' ? 'all' : 'gm',
        entries: listOf(deck.entries).filter(
          (e) => isRecord(e) && toText(e.id) && toText(e.command)
        ),
      };
    }
  }
  return shared;
}

/**
 * Cleans the stored list of removed buttons.
 *
 * @param {*} raw Stored list.
 * @returns {object[]} Removed buttons, newest last.
 */
function migrateRecycle(raw) {
  return listOf(raw)
    .filter(isRecord)
    .map((r) => ({
      charId: toText(r.charId),
      index: Number(r.index) || 0,
      entry: cleanEntry(r.entry),
    }))
    .filter((r) => r.charId && r.entry);
}

/**
 * Brings stored state up to date, keeping what is valid.
 *
 * @param {*} raw Stored state.
 * @returns {object} Clean state.
 */
export function migrateState(raw) {
  const clean = createDefaultState();
  if (!isRecord(raw)) {
    return clean;
  }
  migrateSettings(clean.settings, raw.settings);
  clean.decks = migrateDecks(raw.decks);
  clean.recycle = migrateRecycle(raw.recycle);
  clean.packs = recordOf(raw.packs);
  clean.shared = migrateShared(raw.shared);
  clean.converted = recordOf(raw.converted);
  clean.macros = listOf(raw.macros).filter((m) => isRecord(m) && toText(m.id));
  // State that already exists comes from an earlier install, so the welcome
  // card is not shown again.
  clean.notices = { installed: true, useroptions: recordOf(recordOf(raw.notices).useroptions) };
  return clean;
}

/**
 * Loads state at start-up.
 *
 * @returns {{fresh: boolean}} Whether this is the first run.
 */
export function initialiseState() {
  const fresh = !isRecord(state[STATE_KEY]);
  state[STATE_KEY] = migrateState(state[STATE_KEY]);
  return { fresh };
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
 * Checks a value for a setting.
 *
 * @param {string} key Setting name.
 * @param {*} value Proposed value.
 * @returns {{ok: boolean, value?: *}} Result with the cleaned value.
 */
export function checkSetting(key, value) {
  if (!Object.hasOwn(DEFAULT_SETTINGS, key)) {
    return { ok: false };
  }
  const text = toText(value);
  if (key === 'language') {
    const locale = normalizeLocale(text);
    return locale ? { ok: true, value: locale } : { ok: false };
  }
  if (BOOLEAN_SETTINGS.includes(key)) {
    const flag = readFlag(value);
    return flag === null ? { ok: false } : { ok: true, value: flag };
  }
  if (Object.hasOwn(TEXT_SETTINGS, key)) {
    return TEXT_SETTINGS[key](text) ? { ok: true, value: text } : { ok: false };
  }
  const choices = SETTING_CHOICES[key];
  const found = choices?.find((c) => c.toLowerCase() === text.toLowerCase());
  return found ? { ok: true, value: found } : { ok: false };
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
  return ['off', 'false', 'no', '0'].includes(text) ? false : null;
}

/**
 * Turns a One-Click option into a setting value. Roll20 sends an unticked
 * checkbox as an empty string, which means off.
 *
 * @param {string} key Setting name.
 * @param {*} raw Option value.
 * @returns {*} Value for setSetting.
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
  for (const key of USEROPTION_KEYS.filter((k) => k in options)) {
    if (applied[key] !== options[key]) {
      setSetting(key, useroptionValue(key, options[key]));
      applied[key] = options[key];
    }
  }
  s.notices.useroptions = applied;
}

// Settings that hold free text, and what makes the text acceptable.
const TEXT_SETTINGS = {
  deckName: (text) => text.includes('{character}') && text.length <= 80,
  deckFolder: (text) => text.length <= 40 && !/[|,{}]/.test(text),
  // Shown inside a prompt, so it cannot hold the characters that end one.
  templateCharacter: (text) => text.length <= 100 && !/[|{}]/.test(text),
  masterPrefix: (text) => text.length <= 40 && !/[|,{}]/.test(text),
  // Checked against the packs that exist when it is used (packs.js).
  pack: (text) => /^[\w-]{1,40}$/.test(text),
};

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

/**
 * Returns a character's deck.
 *
 * @param {string} charId Character ID.
 * @param {boolean} [create=false] Make an empty deck when there is none.
 * @returns {{handoutId: string, entries: DeckEntry[]}|null} Deck.
 */
export function getDeck(charId, create = false) {
  const decks = getState().decks;
  if (!decks[charId] && create) {
    decks[charId] = { handoutId: '', entries: [] };
  }
  return decks[charId] || null;
}

/**
 * Forgets a character's deck.
 *
 * @param {string} charId Character ID.
 * @returns {void}
 */
export function dropDeck(charId) {
  delete getState().decks[charId];
}

/**
 * Finds an entry in a deck.
 *
 * @param {string} charId Character ID.
 * @param {string} entryId Entry ID.
 * @returns {DeckEntry|null} Entry.
 */
export function getEntry(charId, entryId) {
  return getDeck(charId)?.entries.find((e) => e.id === entryId) || null;
}
