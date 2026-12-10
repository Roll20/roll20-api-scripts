// Persistent state: state.BloodAndHonor. Settings, blood levels and amounts,
// image choices, rules per character, pages switched off and the record of
// every blood graphic the Mod has made.

import {
  AMOUNT_FIELDS,
  AMOUNT_NAMES,
  AMOUNT_RANGES,
  BOOLEAN_SETTINGS,
  DEFAULT_AMOUNTS,
  DEFAULT_LEVELS,
  DEFAULT_SETTINGS,
  IMAGE_SLOTS,
  KINDS,
  LEVEL_AMOUNTS,
  MAX_EXTRA_IMAGES,
  MAX_LEVELS,
  NUMBER_SETTINGS,
  SCHEMA_VERSION,
  SCRIPT_VERSION,
  SETTING_CHOICES,
  STATE_KEY,
} from './constants.js';
import { getLocale, normalizeLocale } from './i18n.js';
import {
  isRecord,
  normaliseAddress,
  parseBoolean,
  parseColour,
  toNumber,
  toText,
  toWholeInRange,
} from './utils.js';

/**
 * @typedef {object} Level
 * @property {number} percent At or below this percentage of maximum hit points.
 * @property {string} amount 'light', 'moderate', 'heavy' or 'off'.
 */

/**
 * @typedef {object} Amount
 * @property {number} min Fewest spatters on a hit.
 * @property {number} max Most spatters on a hit.
 * @property {number} size Spatter size as a percentage of the token's width.
 * @property {number} hit Chance of blood on a hit (percent).
 * @property {number} move Chance of a trail on a move (percent).
 */

/**
 * @typedef {object} Decal
 * @property {string} id Graphic ID.
 * @property {string} kind 'spatter', 'trail' or 'pool'.
 * @property {number} at When it was made (ms).
 * @property {number} g The hit or move that made it, for undo.
 */

/**
 * Copies the default levels.
 *
 * @returns {Level[]} Levels.
 */
export function defaultLevels() {
  return DEFAULT_LEVELS.map((l) => ({ ...l }));
}

/**
 * Copies the default amounts.
 *
 * @returns {Record<string, Amount>} Amounts.
 */
export function defaultAmounts() {
  return Object.fromEntries(AMOUNT_NAMES.map((n) => [n, { ...DEFAULT_AMOUNTS[n] }]));
}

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
    images: { extra: { spatter: [], pool: [] } },
    levels: defaultLevels(),
    amounts: defaultAmounts(),
    rules: {},
    pages: {},
    decals: {},
    last: null,
    nextGroup: 1,
    notices: { useroptions: {}, noImages: false },
  };
}

/**
 * Checks one blood level.
 *
 * @param {*} percent Percentage as typed.
 * @param {*} amount Amount as typed.
 * @returns {Level|null} The level, or null when either part is not valid.
 */
export function checkLevel(percent, amount) {
  const p = toWholeInRange(percent, 1, 100);
  const a = toText(amount).toLowerCase();
  return p === null || !LEVEL_AMOUNTS.includes(a) ? null : { percent: p, amount: a };
}

/**
 * Cleans a list of levels: valid ones only, highest percentage first, one per
 * percentage, at most five. An empty result gives the defaults.
 *
 * @param {*} raw Stored levels.
 * @returns {Level[]} Levels.
 */
export function cleanLevels(raw) {
  const seen = new Set();
  const out = [];
  for (const item of Array.isArray(raw) ? raw : []) {
    const level = isRecord(item) ? checkLevel(item.percent, item.amount) : null;
    if (level && !seen.has(level.percent)) {
      seen.add(level.percent);
      out.push(level);
    }
  }
  out.sort((a, b) => b.percent - a.percent);
  return out.length ? out.slice(0, MAX_LEVELS) : defaultLevels();
}

/**
 * Reads levels written as text, such as "50:light, 30:moderate, 10:heavy".
 *
 * @param {*} raw Text.
 * @returns {Level[]|null} Levels, or null when any part is not valid.
 */
export function parseLevels(raw) {
  const parts = toText(raw)
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!parts.length || parts.length > MAX_LEVELS) {
    return null;
  }
  const levels = parts.map((part) => {
    const [percent, amount] = part.split(/[:=\s]+/);
    return checkLevel(percent, amount);
  });
  if (levels.some((l) => !l) || new Set(levels.map((l) => l.percent)).size !== levels.length) {
    return null;
  }
  return levels.sort((a, b) => b.percent - a.percent);
}

/**
 * Checks an amount: every field a whole number in its range, and the fewest
 * spatters no more than the most.
 *
 * @param {*} raw Fields by name.
 * @returns {Amount|null} The amount, or null when a field is not valid.
 */
export function checkAmount(raw) {
  if (!isRecord(raw)) {
    return null;
  }
  const out = {};
  for (const field of AMOUNT_FIELDS) {
    const [min, max] = AMOUNT_RANGES[field];
    const n = toWholeInRange(raw[field], min, max);
    if (n === null) {
      return null;
    }
    out[field] = n;
  }
  return out.min > out.max ? null : out;
}

/**
 * Reads an amount written as five numbers: fewest, most, size, hit chance,
 * move chance.
 *
 * @param {*} raw Text, or a list of words.
 * @returns {Amount|null} The amount, or null when not valid.
 */
export function parseAmount(raw) {
  const words = Array.isArray(raw) ? raw : toText(raw).split(/[\s,;/]+/);
  const values = words.map((w) => toText(w)).filter(Boolean);
  if (values.length !== AMOUNT_FIELDS.length) {
    return null;
  }
  return checkAmount(Object.fromEntries(AMOUNT_FIELDS.map((f, i) => [f, values[i]])));
}

/**
 * Cleans the stored image choices.
 *
 * @param {*} raw Stored images.
 * @returns {object} Clean images.
 */
function cleanImages(raw) {
  const r = isRecord(raw) ? raw : {};
  const out = { extra: { spatter: [], pool: [] } };
  for (const slot of IMAGE_SLOTS) {
    if (r[slot] === 'off') {
      out[slot] = 'off';
    } else if (typeof r[slot] === 'string' && normaliseAddress(r[slot])) {
      out[slot] = normaliseAddress(r[slot]);
    }
  }
  for (const kind of ['spatter', 'pool']) {
    const list = isRecord(r.extra) && Array.isArray(r.extra[kind]) ? r.extra[kind] : [];
    out.extra[kind] = [...new Set(list.map(normaliseAddress).filter(Boolean))].slice(
      0,
      MAX_EXTRA_IMAGES
    );
  }
  return out;
}

/**
 * Returns a stored value when it is a plain object, else an empty one.
 *
 * @param {*} value Stored value.
 * @returns {object} The object.
 */
function recordOf(value) {
  return isRecord(value) ? value : {};
}

/**
 * Cleans stored amounts: each valid one is kept, the rest are defaults.
 *
 * @param {*} raw Stored amounts.
 * @returns {Record<string, Amount>} Amounts.
 */
function cleanAmounts(raw) {
  const amounts = defaultAmounts();
  for (const name of AMOUNT_NAMES) {
    const amount = checkAmount(recordOf(raw)[name] ?? null);
    if (amount) {
      amounts[name] = amount;
    }
  }
  return amounts;
}

/**
 * Cleans the stored rules for characters and tokens.
 *
 * @param {*} raw Stored rules.
 * @returns {object} Rules that still say something.
 */
function cleanRules(raw) {
  const rules = {};
  for (const [id, rule] of Object.entries(recordOf(raw))) {
    const kept = cleanRule(rule);
    if (kept) {
      rules[id] = kept;
    }
  }
  return rules;
}

/**
 * Cleans the stored list of pages switched off.
 *
 * @param {*} raw Stored pages.
 * @returns {object} Pages switched off.
 */
function cleanPages(raw) {
  const pages = {};
  for (const [id, page] of Object.entries(recordOf(raw))) {
    if (isRecord(page) && page.off === true) {
      pages[id] = { off: true };
    }
  }
  return pages;
}

/**
 * Cleans the stored record of blood graphics.
 *
 * @param {*} raw Stored decals by page.
 * @returns {Record<string, Decal[]>} Decals by page.
 */
function cleanDecals(raw) {
  const decals = {};
  for (const [pageId, list] of Object.entries(recordOf(raw))) {
    const kept = (Array.isArray(list) ? list : [])
      .filter((d) => isRecord(d) && typeof d.id === 'string' && KINDS.includes(d.kind))
      .map((d) => ({ id: d.id, kind: d.kind, at: toNumber(d.at) ?? 0, g: toNumber(d.g) ?? 0 }));
    if (kept.length) {
      decals[pageId] = kept;
    }
  }
  return decals;
}

/**
 * Cleans stored settings: anything a hand edit broke goes back to its
 * default, and unknown settings are dropped.
 *
 * @param {*} raw Stored settings.
 * @returns {object} Settings.
 */
function cleanSettings(raw) {
  const stored = { ...recordOf(raw) };
  // 1.0.0 called the ready message "startupMessage".
  if (!('showReadyMessage' in stored) && 'startupMessage' in stored) {
    stored.showReadyMessage = stored.startupMessage;
  }
  const settings = {};
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const checked = checkSetting(key, key in stored ? stored[key] : DEFAULT_SETTINGS[key]);
    settings[key] = checked.ok ? checked.value : DEFAULT_SETTINGS[key];
  }
  return settings;
}

/**
 * Cleans a stored state, filling in anything missing.
 *
 * @param {*} raw Stored state.
 * @returns {{state: object, fresh: boolean}} Clean state, and whether it is new.
 */
export function migrateState(raw) {
  const base = createDefaultState();
  if (!isRecord(raw)) {
    return { state: base, fresh: true };
  }
  const clean = {
    ...base,
    schemaVersion: SCHEMA_VERSION,
    settings: cleanSettings(raw.settings),
    images: cleanImages(raw.images),
    levels: cleanLevels(raw.levels),
    amounts: cleanAmounts(raw.amounts),
    rules: cleanRules(raw.rules),
    pages: cleanPages(raw.pages),
    decals: cleanDecals(raw.decals),
    // A stored state means the Mod has run here before: no welcome card.
    notices: { ...base.notices, installed: true, ...recordOf(raw.notices) },
    nextGroup: Number.isInteger(raw.nextGroup) && raw.nextGroup > 0 ? raw.nextGroup : 1,
    last: isRecord(raw.last) && typeof raw.last.pageId === 'string' ? raw.last : null,
  };
  return { state: clean, fresh: false };
}

/**
 * Cleans one stored rule.
 *
 * @param {*} raw Stored rule.
 * @returns {{bleed?: boolean, colour?: string}|null} Rule, or null when it says nothing.
 */
function cleanRule(raw) {
  if (!isRecord(raw)) {
    return null;
  }
  const out = {};
  if (typeof raw.bleed === 'boolean') {
    out.bleed = raw.bleed;
  }
  const colour = parseColour(raw.colour);
  if (colour) {
    out.colour = colour;
  }
  return Object.keys(out).length ? out : null;
}

/**
 * Loads and cleans state.BloodAndHonor.
 *
 * @returns {{fresh: boolean}} Whether this is a new install.
 */
export function initialiseState() {
  const { state: clean, fresh } = migrateState(state[STATE_KEY]);
  clean.version = SCRIPT_VERSION;
  state[STATE_KEY] = clean;
  return { fresh };
}

/**
 * Returns the persistent state, creating it when missing.
 *
 * @returns {object} State branch.
 */
export function getState() {
  if (!isRecord(state[STATE_KEY]) || state[STATE_KEY].schemaVersion !== SCHEMA_VERSION) {
    initialiseState();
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
 * Returns the GM's language.
 *
 * @returns {string} Locale code.
 */
export function getLang() {
  return getLocale(getSettings().language);
}

/**
 * Checks and cleans a setting value.
 *
 * @param {string} key Setting name.
 * @param {*} value Proposed value.
 * @returns {{ok: boolean, value?: *}} The clean value when accepted.
 */
export function checkSetting(key, value) {
  if (!Object.hasOwn(DEFAULT_SETTINGS, key)) {
    return { ok: false };
  }
  return accepted(settingChecker(key)(key, value));
}

/**
 * Wraps a checked value: null means rejected.
 *
 * @param {*} value Clean value, or null.
 * @returns {{ok: boolean, value?: *}} Result.
 */
function accepted(value) {
  return value === null || value === undefined ? { ok: false } : { ok: true, value };
}

/**
 * Checks the hit point bar setting: auto, or a bar number ("bar 2" allowed).
 *
 * @param {string} key Setting name.
 * @param {*} value Proposed value.
 * @returns {string|number|null} Clean value, or null.
 */
function checkHpBar(key, value) {
  const v = toText(value)
    .toLowerCase()
    .replace(/^bar\s*/, '');
  if (!SETTING_CHOICES.hpBar.includes(v)) {
    return null;
  }
  return v === 'auto' ? 'auto' : Number(v);
}

/**
 * Checks a setting with a list of choices.
 *
 * @param {string} key Setting name.
 * @param {*} value Proposed value.
 * @returns {string|null} Clean value, or null.
 */
function checkChoice(key, value) {
  const v = toText(value).toLowerCase();
  return SETTING_CHOICES[key].includes(v) ? v : null;
}

/**
 * Checks a whole-number setting. "off" is how a lifetime of 0 is written.
 *
 * @param {string} key Setting name.
 * @param {*} value Proposed value.
 * @returns {number|null} Clean value, or null.
 */
function checkNumber(key, value) {
  const [min, max] = NUMBER_SETTINGS[key];
  const text = toText(value).toLowerCase();
  return key === 'lifetime' && text === 'off' ? 0 : toWholeInRange(text, min, max);
}

/**
 * Picks the checker for a setting.
 *
 * @param {string} key Setting name.
 * @returns {(key: string, value: *) => *} Checker giving the clean value or null.
 */
function settingChecker(key) {
  if (key === 'language') {
    return (_, value) => normalizeLocale(value) || null;
  }
  if (BOOLEAN_SETTINGS.includes(key)) {
    return (_, value) => parseBoolean(value);
  }
  if (key === 'hpBar') {
    return checkHpBar;
  }
  if (key in SETTING_CHOICES) {
    return checkChoice;
  }
  if (key in NUMBER_SETTINGS) {
    return checkNumber;
  }
  if (key === 'colour') {
    return (_, value) => parseColour(value);
  }
  return () => null;
}

/**
 * Changes a setting after checking its value.
 *
 * @param {string} key Setting name.
 * @param {*} value New value.
 * @returns {boolean} True when the value was accepted.
 */
export function setSetting(key, value) {
  const checked = checkSetting(key, value);
  if (!checked.ok) {
    return false;
  }
  getSettings()[key] = checked.value;
  return true;
}

/**
 * Finds the One-Click useroptions branch for this Mod. Roll20 keys it by the
 * lower-cased script name.
 *
 * @returns {object|null} The options, or null when there are none.
 */
function oneClickOptions() {
  if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
    return null;
  }
  const key = Object.keys(globalconfig).find(
    (k) => k.toLowerCase().replaceAll(/[^a-z]/g, '') === 'bloodandhonor'
  );
  const branch = key ? globalconfig[key] : null;
  if (!isRecord(branch)) {
    return null;
  }
  return isRecord(branch.useroptions) ? branch.useroptions : branch;
}

// One-Click options that are not plain settings, and how each is applied.
const SPECIAL_OPTIONS = {
  levels: (raw) => {
    const levels = parseLevels(raw);
    if (levels) {
      getState().levels = levels;
    }
    return !!levels;
  },
  ...Object.fromEntries(
    AMOUNT_NAMES.map((name) => [
      `amount${name[0].toUpperCase()}${name.slice(1)}`,
      (raw) => {
        const amount = parseAmount(raw);
        if (amount) {
          getState().amounts[name] = amount;
        }
        return !!amount;
      },
    ])
  ),
  ...Object.fromEntries(IMAGE_SLOTS.map((slot) => [slot, (raw) => setImage(slot, raw)])),
};

/**
 * Reads one One-Click value. A ticked checkbox arrives as its value string;
 * an unticked one as an empty string (or false), which means "off".
 *
 * @param {string} key Option name.
 * @param {*} value Value from globalconfig.
 * @returns {*} The value to apply.
 */
export function oneClickValue(key, value) {
  if (BOOLEAN_SETTINGS.includes(key) && (value === false || toText(value) === '')) {
    return 'off';
  }
  return value;
}

/**
 * Applies the One-Click useroptions the GM has changed since they were last
 * applied, so settings changed in chat survive a restart.
 *
 * @returns {string[]} Options applied.
 */
export function applyGlobalConfig() {
  const options = oneClickOptions();
  if (!options) {
    return [];
  }
  const s = getState();
  const applied = recordOf(s.notices.useroptions);
  const keys = [...Object.keys(DEFAULT_SETTINGS), ...Object.keys(SPECIAL_OPTIONS)].filter(
    (key) => key in options
  );
  const changed = [];
  for (const key of keys) {
    const raw = oneClickValue(key, options[key]);
    if (raw !== applied[key]) {
      applied[key] = raw;
      if (applyOption(key, raw)) {
        changed.push(key);
      }
    }
  }
  s.notices.useroptions = applied;
  return changed;
}

/**
 * Applies one One-Click option. A blank image or text option means "leave
 * as it is".
 *
 * @param {string} key Option name.
 * @param {*} raw Value.
 * @returns {boolean} True when it changed something.
 */
function applyOption(key, raw) {
  if (key in SPECIAL_OPTIONS) {
    return toText(raw) !== '' && SPECIAL_OPTIONS[key](raw);
  }
  return setSetting(key, raw);
}

/**
 * Sets, restores or switches off one of the nine default image slots.
 *
 * @param {string} slot Slot name, such as 'spatter3'.
 * @param {*} raw An image address, 'default' or 'off'.
 * @returns {boolean} True when the value was accepted.
 */
export function setImage(slot, raw) {
  if (!IMAGE_SLOTS.includes(slot)) {
    return false;
  }
  const images = getState().images;
  const text = toText(raw);
  if (text.toLowerCase() === 'default') {
    delete images[slot];
    return true;
  }
  if (text.toLowerCase() === 'off') {
    images[slot] = 'off';
    return true;
  }
  const address = normaliseAddress(text);
  if (!address) {
    return false;
  }
  images[slot] = address;
  return true;
}

/**
 * Returns the rule for a character or token.
 *
 * @param {string} id Character ID, or token ID for a token with no character.
 * @returns {{bleed?: boolean, colour?: string}|null} Rule.
 */
export function getRule(id) {
  return getState().rules[id] || null;
}

/**
 * Changes part of the rule for a character or token. A null value removes
 * that part; a rule with nothing left is dropped.
 *
 * @param {string} id Character or token ID.
 * @param {{bleed?: boolean|null, colour?: string|null}} changes Parts to change.
 * @returns {void}
 */
export function setRule(id, changes) {
  const rules = getState().rules;
  const rule = { ...rules[id] };
  for (const [key, value] of Object.entries(changes)) {
    if (value === null || value === undefined) {
      delete rule[key];
    } else {
      rule[key] = value;
    }
  }
  if (Object.keys(rule).length) {
    rules[id] = rule;
  } else {
    delete rules[id];
  }
}

/**
 * Says whether blood is switched off for a page.
 *
 * @param {string} pageId Page ID.
 * @returns {boolean} True when the page is off.
 */
export function isPageOff(pageId) {
  return getState().pages[pageId]?.off === true;
}

/**
 * Switches blood off for a page.
 *
 * @param {string} pageId Page ID.
 * @returns {void}
 */
export function setPageOff(pageId) {
  getState().pages[pageId] = { off: true };
}

/**
 * Switches blood back on for a page.
 *
 * @param {string} pageId Page ID.
 * @returns {void}
 */
export function setPageOn(pageId) {
  delete getState().pages[pageId];
}
