// Reading and writing character sheets: attributes and repeating rows.
// Nothing here knows about any game system.

import { ATTR_CACHE_MS } from './constants.js';
import { globMatcher, toText } from './utils.js';

// repeating_<section>_<row id>_<field>. Row IDs are 20 characters, start with
// "-" and can themselves hold "_" and "-".
const ROW_ATTR = /^repeating_([^_]+)_(-[A-Za-z0-9_-]{19})_(.+)$/;

const cache = new Map();

/**
 * @typedef {object} Row
 * @property {string} section Section name as the attributes spell it.
 * @property {string} id Row ID as the attributes spell it.
 * @property {Map<string, object>} fields Roll20 attributes by field name, in the order Roll20 lists them.
 */

/**
 * Reads every attribute of a character once and sorts the repeating ones into
 * rows. Kept for a moment so one command does one read.
 *
 * @param {string} charId Character ID.
 * @returns {{byName: Map<string, object>, sections: Map<string, Map<string, Row>>}} Index.
 */
function attrIndex(charId) {
  const hit = cache.get(charId);
  if (hit && Date.now() - hit.at < ATTR_CACHE_MS) {
    return hit;
  }
  const byName = new Map();
  const sections = new Map();
  for (const attr of findObjs({ _type: 'attribute', _characterid: charId })) {
    const name = String(attr.get('name') || '');
    if (!byName.has(name.toLowerCase())) {
      byName.set(name.toLowerCase(), attr);
    }
    const m = ROW_ATTR.exec(name);
    if (!m) {
      continue;
    }
    const sectionKey = m[1].toLowerCase();
    if (!sections.has(sectionKey)) {
      sections.set(sectionKey, new Map());
    }
    const rows = sections.get(sectionKey);
    const rowKey = m[2].toLowerCase();
    if (!rows.has(rowKey)) {
      rows.set(rowKey, { section: m[1], id: m[2], fields: new Map() });
    }
    const { fields } = rows.get(rowKey);
    if (!fields.has(m[3])) {
      fields.set(m[3], attr);
    }
  }
  const entry = { byName, sections, at: Date.now() };
  cache.set(charId, entry);
  return entry;
}

/**
 * Forgets what is remembered about a character's attributes.
 *
 * @param {string} [charId] Character ID; every character when omitted.
 * @returns {void}
 */
export function forgetAttrs(charId) {
  if (charId) {
    cache.delete(charId);
  } else {
    cache.clear();
  }
}

/**
 * Splits a repeating attribute name into its parts.
 *
 * @param {string} name Attribute name.
 * @returns {{section: string, rowId: string, field: string}|null} Parts, or null.
 */
export function parseRowAttr(name) {
  const m = ROW_ATTR.exec(String(name || ''));
  return m ? { section: m[1], rowId: m[2], field: m[3] } : null;
}

/**
 * Lists the repeating sections a character has rows in.
 *
 * @param {string} charId Character ID.
 * @returns {string[]} Section names as the attributes spell them.
 */
export function sectionNames(charId) {
  return [...attrIndex(charId).sections.values()]
    .map((rows) => rows.values().next().value?.section)
    .filter(Boolean);
}

/**
 * Lists the rows of a repeating section in the order the sheet shows them:
 * the saved order first, then the rest as created.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name without "repeating_".
 * @returns {Row[]} Rows.
 */
export function listRows(charId, section) {
  const index = attrIndex(charId);
  const rows = new Map(index.sections.get(String(section).toLowerCase()) || []);
  const orderAttr = index.byName.get(`_reporder_repeating_${String(section).toLowerCase()}`);
  const ordered = [];
  for (const id of toText(orderAttr?.get('current')).split(',')) {
    const key = id.trim().toLowerCase();
    if (rows.has(key)) {
      ordered.push(rows.get(key));
      rows.delete(key);
    }
  }
  return [...ordered, ...rows.values()];
}

/**
 * Returns one row.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @param {string} rowId Row ID.
 * @returns {Row|undefined} Row.
 */
export function getRow(charId, section, rowId) {
  return attrIndex(charId)
    .sections.get(String(section).toLowerCase())
    ?.get(String(rowId).toLowerCase());
}

/**
 * Returns a row field's current value.
 *
 * @param {Row} row Row.
 * @param {string} field Field name.
 * @param {'current'|'max'} [which='current'] Which value.
 * @returns {string|undefined} Value, or undefined when the row has no such field.
 */
export function fieldValue(row, field, which = 'current') {
  let attr = row?.fields.get(field);
  if (!attr && row) {
    const wanted = String(field).toLowerCase();
    for (const [name, candidate] of row.fields) {
      if (name.toLowerCase() === wanted) {
        attr = candidate;
        break;
      }
    }
  }
  if (!attr) {
    return undefined;
  }
  const value = attr.get(which);
  return value === null || value === undefined ? '' : String(value);
}

/**
 * Returns an attribute of a character as text, falling back to the sheet's
 * default when the character has not stored it.
 *
 * @param {string} charId Character ID.
 * @param {string} name Attribute name.
 * @param {'current'|'max'} [which='current'] Which value.
 * @returns {string|undefined} Value, or undefined when there is none.
 */
export function attrValue(charId, name, which = 'current') {
  const attr = attrIndex(charId).byName.get(String(name).toLowerCase());
  if (attr) {
    const value = attr.get(which);
    return value === null || value === undefined ? '' : String(value);
  }
  if (!String(name).toLowerCase().startsWith('repeating_')) {
    try {
      const value = getAttrByName(charId, name, which);
      if (value !== undefined && value !== null && value !== '') {
        return String(value);
      }
    } catch (e) {
      // No sheet default: fall through.
    }
  }
  return undefined;
}

/**
 * Works out which field holds a row's name: the first of the candidates the
 * row has.
 *
 * @param {Row} row Row.
 * @param {string[]} candidates Field names or patterns (* for any run of characters), most likely first.
 * @returns {string} Field name as the row spells it, or an empty string.
 */
export function nameFieldOf(row, candidates) {
  for (const candidate of candidates) {
    const matches = globMatcher([candidate]);
    for (const name of row.fields.keys()) {
      if (matches(name)) {
        return name;
      }
    }
  }
  return '';
}

/**
 * Returns a row's name.
 *
 * @param {Row} row Row.
 * @param {string[]} candidates Name field candidates.
 * @returns {string} Name, or an empty string.
 */
export function rowName(row, candidates) {
  const field = nameFieldOf(row, candidates);
  return field ? toText(fieldValue(row, field)) : '';
}

/**
 * Finds a row by its ID or its name.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @param {string} ref Row ID or row name.
 * @param {string[]} candidates Name field candidates.
 * @returns {Row|undefined} Row.
 */
export function findRow(charId, section, ref, candidates) {
  const text = toText(ref);
  if (!text) {
    return undefined;
  }
  const wanted = text.toLowerCase();
  return (
    getRow(charId, section, text) ||
    listRows(charId, section).find((row) => rowName(row, candidates).toLowerCase() === wanted)
  );
}

/**
 * Makes a new row ID in Roll20's time-ordered form, with no "_" in it.
 *
 * @returns {string} Row ID.
 */
export const newRowId = (() => {
  const CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
  let lastTime = 0;
  let lastRandom = [];
  return () => {
    let now = Date.now();
    const repeat = now === lastTime;
    lastTime = now;
    const stamp = new Array(8);
    for (let i = 7; i >= 0; i -= 1) {
      stamp[i] = CHARS.charAt(now % 64);
      now = Math.floor(now / 64);
    }
    if (repeat) {
      let i = 11;
      while (i >= 0 && lastRandom[i] === 63) {
        lastRandom[i] = 0;
        i -= 1;
      }
      if (i >= 0) {
        lastRandom[i] += 1;
      }
    } else {
      lastRandom = Array.from({ length: 12 }, () => Math.floor(Math.random() * 64));
    }
    const id = `${stamp.join('')}${lastRandom.map((n) => CHARS.charAt(n)).join('')}`;
    return `-${id.slice(1)}`.replaceAll('_', 'Z');
  };
})();

/**
 * Deletes a row: every attribute it has, and its place in the saved order.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @param {string} rowId Row ID.
 * @returns {number} How many attributes were removed.
 */
export function removeRow(charId, section, rowId) {
  const row = getRow(charId, section, rowId);
  if (!row) {
    return 0;
  }
  let count = 0;
  for (const attr of row.fields.values()) {
    attr.remove();
    count += 1;
  }
  const orderAttr = attrIndex(charId).byName.get(
    `_reporder_repeating_${String(section).toLowerCase()}`
  );
  if (orderAttr) {
    const kept = toText(orderAttr.get('current'))
      .split(',')
      .filter((id) => id.trim() && id.trim().toLowerCase() !== String(rowId).toLowerCase());
    orderAttr.set('current', kept.join(','));
  }
  forgetAttrs(charId);
  return count;
}

/**
 * Finds a character by ID or by exact name.
 *
 * @param {string} ref Character ID or name.
 * @returns {object|undefined} Roll20 character.
 */
export function findCharacter(ref) {
  const text = toText(ref);
  if (!text) {
    return undefined;
  }
  return getObj('character', text) || findObjs({ _type: 'character', name: text })[0];
}

/**
 * Returns the characters represented by the selected tokens.
 *
 * @param {object} msg Chat message.
 * @returns {object[]} Characters, without repeats.
 */
export function selectedCharacters(msg) {
  const found = new Map();
  for (const sel of msg.selected || []) {
    const token = getObj('graphic', sel._id);
    const character = token && getObj('character', token.get('represents'));
    if (character) {
      found.set(character.id, character);
    }
  }
  return [...found.values()];
}
