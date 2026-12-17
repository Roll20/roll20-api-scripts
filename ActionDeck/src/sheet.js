// Reading and writing character sheets: attributes, repeating rows and who
// controls a character. Nothing here knows about any game system.

import { ATTR_CACHE_MS } from './constants.js';
import { toText } from './utils.js';

// repeating_<section>_<row id>_<field>. Row IDs are 20 characters, start with
// "-" and can themselves hold "_" and "-".
const ROW_ATTR = /^repeating_([^_]+)_(-[A-Za-z0-9_-]{19})_(.+)$/;

const cache = new Map();

// What Roll20 gave for attributes a character does not have (the sheet's
// defaults), by character and attribute. Roll20 takes several milliseconds to
// look one up, and a deck asks for the same few again for every button.
const sheetDefaults = new Map();

/**
 * Returns the sheet's default for an attribute a character does not have.
 *
 * @param {string} charId Character ID.
 * @param {string} name Attribute name.
 * @param {'current'|'max'} which Which value.
 * @returns {string|undefined} Default, or undefined when there is none.
 */
function sheetDefault(charId, name, which) {
  const key = `${charId}|${String(name).toLowerCase()}|${which}`;
  if (!sheetDefaults.has(key)) {
    let value;
    try {
      value = getAttrByName(charId, name, which);
    } catch (e) {
      // No sheet default.
    }
    const none = value === undefined || value === null || value === '';
    sheetDefaults.set(key, none ? undefined : String(value));
  }
  return sheetDefaults.get(key);
}

/**
 * Forgets the sheet's default for an attribute that has come or gone.
 *
 * @param {object} attr Roll20 attribute.
 * @returns {void}
 */
function forgetDefault(attr) {
  const key = `${attr.get('_characterid')}|${String(attr.get('name') || '').toLowerCase()}`;
  sheetDefaults.delete(`${key}|current`);
  sheetDefaults.delete(`${key}|max`);
}

/**
 * Reads every attribute of a character once and indexes it by lower-cased
 * name. Kept for a moment so one button press does one read.
 *
 * @param {string} charId Character ID.
 * @returns {{byName: Map<string, object>, list: object[]}} Index.
 */
function attrIndex(charId) {
  const hit = cache.get(charId);
  if (hit && Date.now() - hit.at < ATTR_CACHE_MS) {
    return hit;
  }
  const list = findObjs({ _type: 'attribute', _characterid: charId });
  const byName = new Map();
  for (const attr of list) {
    const key = String(attr.get('name') || '').toLowerCase();
    if (!byName.has(key)) {
      byName.set(key, attr);
    }
  }
  const entry = { byName, list, at: Date.now() };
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
 * Rebuilds the name index of a remembered character from its list, without
 * reading the game again.
 *
 * @param {{byName: Map<string, object>, list: object[], sections?: Map}} entry Index.
 * @returns {void}
 */
function reindex(entry) {
  entry.byName.clear();
  for (const attr of entry.list) {
    const key = String(attr.get('name') || '').toLowerCase();
    if (!entry.byName.has(key)) {
      entry.byName.set(key, attr);
    }
  }
  entry.sections = undefined;
}

/**
 * Keeps what is remembered about a character in step with one attribute that
 * was added, renamed or changed, instead of forgetting the character.
 *
 * Reading a character's attributes means Roll20 looks at every object in the
 * game. Forgetting on each event made a row of forty fields cost forty of
 * those reads inside one chat command, which is long enough in a large game
 * for Roll20 to stop the sandbox as a possible infinite loop.
 *
 * @param {object} attr Roll20 attribute.
 * @returns {void}
 */
export function noteAttr(attr) {
  forgetDefault(attr);
  const entry = cache.get(attr.get('_characterid'));
  if (!entry) {
    return;
  }
  const key = String(attr.get('name') || '').toLowerCase();
  if (entry.byName.get(key) === attr) {
    // Values are read from the attribute itself, so a changed value needs nothing.
    return;
  }
  if (!entry.list.includes(attr)) {
    entry.list.push(attr);
    if (!entry.byName.has(key)) {
      entry.byName.set(key, attr);
    }
    entry.sections = undefined;
    return;
  }
  // Renamed, or a second attribute of the same name.
  reindex(entry);
}

/**
 * Takes a removed attribute out of what is remembered about its character.
 *
 * @param {object} attr Roll20 attribute.
 * @returns {void}
 */
export function dropAttr(attr) {
  forgetDefault(attr);
  const entry = cache.get(attr.get('_characterid'));
  const at = entry ? entry.list.indexOf(attr) : -1;
  if (at >= 0) {
    entry.list.splice(at, 1);
    reindex(entry);
  }
}

/**
 * Returns an attribute object by name, ignoring case.
 *
 * @param {string} charId Character ID.
 * @param {string} name Attribute name.
 * @returns {object|undefined} Roll20 attribute.
 */
export function getAttrObj(charId, name) {
  return attrIndex(charId).byName.get(String(name).toLowerCase());
}

/**
 * Says whether a character has an attribute.
 *
 * @param {string} charId Character ID.
 * @param {string} name Attribute name.
 * @returns {boolean} True when it exists.
 */
export function hasAttr(charId, name) {
  return !!getAttrObj(charId, name);
}

/**
 * Returns an attribute's value as text. An attribute the character does not
 * have falls back to the sheet's default, when the sheet has one.
 *
 * @param {string} charId Character ID.
 * @param {string} name Attribute name.
 * @param {'current'|'max'} [which='current'] Which value.
 * @returns {string|undefined} Value, or undefined when there is none.
 */
export function getAttr(charId, name, which = 'current') {
  const obj = getAttrObj(charId, name);
  if (obj) {
    const value = obj.get(which);
    return value === null || value === undefined ? '' : String(value);
  }
  if (!String(name).toLowerCase().startsWith('repeating_')) {
    return sheetDefault(charId, name, which);
  }
  return undefined;
}

/**
 * Sets an attribute so the sheet's own workers run, creating it when needed.
 *
 * @param {string} charId Character ID.
 * @param {string} name Attribute name.
 * @param {string|number} value New value.
 * @returns {void}
 */
export function setAttr(charId, name, value) {
  const obj = getAttrObj(charId, name);
  if (obj) {
    if (typeof obj.setWithWorker === 'function') {
      obj.setWithWorker({ current: value });
    } else {
      obj.set('current', value);
    }
  } else {
    const made = createObj('attribute', { _characterid: charId, name, current: value, max: '' });
    if (made) {
      noteAttr(made);
    }
  }
}

/**
 * Lists the row IDs of a repeating section in the order the sheet shows
 * them: the saved order first, then the rest as created.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name without "repeating_".
 * @returns {string[]} Row IDs as the attributes spell them.
 */
export function rowIds(charId, section) {
  const wanted = section.toLowerCase();
  const seen = new Map();
  for (const attr of attrIndex(charId).list) {
    const m = ROW_ATTR.exec(String(attr.get('name') || ''));
    if (m?.[1].toLowerCase() === wanted && !seen.has(m[2].toLowerCase())) {
      seen.set(m[2].toLowerCase(), m[2]);
    }
  }
  const order = toText(getAttr(charId, `_reporder_repeating_${section}`))
    .split(',')
    .map((id) => id.trim().toLowerCase())
    .filter(Boolean);
  const ids = [];
  for (const id of order) {
    if (seen.has(id)) {
      ids.push(seen.get(id));
      seen.delete(id);
    }
  }
  return [...ids, ...seen.values()];
}

/**
 * Builds the full attribute name of a row field.
 *
 * @param {string} section Section name.
 * @param {string} rowId Row ID.
 * @param {string} field Field name.
 * @returns {string} Attribute name.
 */
export function rowAttrName(section, rowId, field) {
  return `repeating_${section}_${rowId}_${field}`;
}

/**
 * Returns a row field's value.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @param {string} rowId Row ID.
 * @param {string} field Field name.
 * @returns {string|undefined} Value.
 */
export function rowField(charId, section, rowId, field) {
  const obj = getAttrObj(charId, rowAttrName(section, rowId, field));
  return obj ? String(obj.get('current') ?? '') : undefined;
}

/**
 * Says whether a row still exists.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @param {string} rowId Row ID.
 * @returns {boolean} True when it does.
 */
export function rowExists(charId, section, rowId) {
  return rowIds(charId, section).some((id) => id.toLowerCase() === String(rowId).toLowerCase());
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
 * Lists the players who control a character.
 *
 * @param {object} character Roll20 character.
 * @returns {string[]} Player IDs, or ["all"].
 */
export function controllers(character) {
  return toText(character?.get('controlledby'))
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
}

/**
 * Says whether a player may act for a character: the GM, or a controller.
 *
 * @param {string} playerId Player ID.
 * @param {object} character Roll20 character.
 * @returns {boolean} True when they may.
 */
export function controls(playerId, character) {
  if (!character) {
    return false;
  }
  if (playerIsGM(playerId)) {
    return true;
  }
  const list = controllers(character);
  return list.includes('all') || list.includes(playerId);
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

/**
 * @typedef {object} Row
 * @property {string} section Section name as the attributes spell it.
 * @property {string} id Row ID as the attributes spell it.
 * @property {Map<string, object>} fields Roll20 attributes by field name, in the order Roll20 lists them.
 */

/**
 * Sorts a character's repeating attributes into rows, by section.
 *
 * @param {string} charId Character ID.
 * @returns {Map<string, Map<string, Row>>} Rows by lower-cased section, then lower-cased row ID.
 */
function rowIndex(charId) {
  const index = attrIndex(charId);
  if (!index.sections) {
    index.sections = new Map();
    for (const attr of index.list) {
      const m = ROW_ATTR.exec(String(attr.get('name') || ''));
      if (!m) {
        continue;
      }
      const sectionKey = m[1].toLowerCase();
      if (!index.sections.has(sectionKey)) {
        index.sections.set(sectionKey, new Map());
      }
      const rows = index.sections.get(sectionKey);
      const rowKey = m[2].toLowerCase();
      if (!rows.has(rowKey)) {
        rows.set(rowKey, { section: m[1], id: m[2], fields: new Map() });
      }
      const { fields } = rows.get(rowKey);
      if (!fields.has(m[3])) {
        fields.set(m[3], attr);
      }
    }
  }
  return index.sections;
}

/**
 * Lists the repeating sections a character has rows in.
 *
 * @param {string} charId Character ID.
 * @returns {string[]} Section names as the attributes spell them.
 */
export function sectionNames(charId) {
  return [...rowIndex(charId).values()]
    .map((rows) => rows.values().next().value?.section)
    .filter(Boolean);
}

/**
 * Returns one row with all its fields.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @param {string} rowId Row ID.
 * @returns {Row|undefined} Row.
 */
export function getRow(charId, section, rowId) {
  return rowIndex(charId).get(String(section).toLowerCase())?.get(String(rowId).toLowerCase());
}

/**
 * Lists the rows of a section, with all their fields, in the order the sheet
 * shows them.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @returns {Row[]} Rows.
 */
export function listRows(charId, section) {
  return rowIds(charId, section)
    .map((id) => getRow(charId, section, id))
    .filter(Boolean);
}

/**
 * Returns a value of a row's field, whatever the case of its name.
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
 * Makes a new row ID in Roll20's form: "-", seven characters of the time and
 * twelve random ones. It has no "_" in it, because Roll20 splits attribute
 * names on that. Roll20 reads row IDs without regard to case, so an ID never
 * repeats one made before, whatever its case.
 *
 * @returns {string} Row ID.
 */
export const newRowId = (() => {
  const TIME_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
  const CHARS = TIME_CHARS.replace('_', '');
  const issued = new Set();
  return () => {
    let now = Date.now();
    const stamp = new Array(7);
    for (let i = 6; i >= 0; i -= 1) {
      stamp[i] = TIME_CHARS.charAt(now % 64);
      now = Math.floor(now / 64);
    }
    const time = stamp.join('').replaceAll('_', 'Z');
    let id;
    do {
      let random = '';
      for (let i = 0; i < 12; i += 1) {
        random += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
      }
      id = `-${time}${random}`;
    } while (issued.has(id.toLowerCase()));
    issued.add(id.toLowerCase());
    return id;
  };
})();

/**
 * Writes one field of a row. A new attribute is created empty first and then
 * set, because the sheet's workers do not run for createObj.
 *
 * @param {string} charId Character ID.
 * @param {Row} row Row, or the outline of a new one.
 * @param {string} field Field name.
 * @param {{current?: string, max?: string}} values What to write.
 * @param {boolean} [quiet=false] Write without running the sheet's workers.
 * @returns {void}
 */
export function writeRowField(charId, row, field, values, quiet = false) {
  let attr = row.fields.get(field);
  if (!attr) {
    attr = createObj('attribute', {
      _characterid: charId,
      name: rowAttrName(row.section, row.id, field),
      current: '',
      max: '',
    });
    if (!attr) {
      return;
    }
    noteAttr(attr);
    row.fields.set(field, attr);
  }
  if (quiet || typeof attr.setWithWorker !== 'function') {
    attr.set(values);
  } else {
    attr.setWithWorker(values);
  }
}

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
  const orderAttr = getAttrObj(charId, `_reporder_repeating_${section}`);
  let count = 0;
  for (const attr of row.fields.values()) {
    attr.remove();
    count += 1;
  }
  if (orderAttr) {
    const kept = toText(orderAttr.get('current'))
      .split(',')
      .filter((id) => id.trim() && id.trim().toLowerCase() !== String(rowId).toLowerCase());
    orderAttr.set('current', kept.join(','));
  }
  forgetAttrs(charId);
  return count;
}
