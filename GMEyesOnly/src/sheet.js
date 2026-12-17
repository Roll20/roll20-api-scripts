// Reading sheets: modifiers by name on any sheet, the D&D 2024 sheet's
// "store" attribute, and D&D 5e death saves.
//
// Mods cannot use @{...} inside /sr (Roll20 drops the roll silently), so every
// modifier is read here and sent as a plain number.

import {
  BEACON_STORE_ATTR,
  DEATH_SAVES_NEEDED,
  DND_FAILURE_FIELDS,
  DND_SUCCESS_FIELDS,
  SCRIPT_NAME,
} from './constants.js';
import { isRecord, toNumber, toText } from './utils.js';

/**
 * Finds a character's attribute by name, whatever its case.
 *
 * @param {string} charId Character ID.
 * @param {string} name Attribute name.
 * @returns {object|null} Roll20 attribute.
 */
export function findAttribute(charId, name) {
  const exact = findObjs({ _type: 'attribute', _characterid: charId, name });
  if (exact.length) {
    return exact[0];
  }
  const wanted = name.toLowerCase();
  return (
    findObjs({ _type: 'attribute', _characterid: charId }).find(
      (a) => toText(a.get('name')).toLowerCase() === wanted
    ) || null
  );
}

/**
 * Returns the D&D 2024 sheet's store, or null for other sheets.
 *
 * @param {string} charId Character ID.
 * @returns {object|null} Store contents.
 */
export function readStore(charId) {
  const attr = findObjs({ _type: 'attribute', _characterid: charId, name: BEACON_STORE_ATTR })[0];
  if (!attr) {
    return null;
  }
  let value = attr.get('current');
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  return isRecord(value) ? value : null;
}

/**
 * Reads one value from a sheet: getSheetItem (D&D 2024 and other Beacon
 * sheets, sandbox v1.5), then getAttrByName, then the attribute itself.
 *
 * @param {string} charId Character ID.
 * @param {string} name Sheet name.
 * @returns {Promise<*>} Value, or undefined.
 */
export async function readValue(charId, name) {
  if (typeof getSheetItem === 'function') {
    try {
      const v = await getSheetItem(charId, name);
      if (v !== undefined && v !== null && v !== '') {
        return v;
      }
    } catch (err) {
      log(`${SCRIPT_NAME}: getSheetItem(${name}) failed: ${err?.message || err}`);
    }
  }
  if (typeof getAttrByName === 'function') {
    try {
      const v = getAttrByName(charId, name);
      if (v !== undefined && v !== null && v !== '') {
        return v;
      }
    } catch {
      // A sheet without this name.
    }
  }
  const attr = findAttribute(charId, name);
  const v = attr ? attr.get('current') : undefined;
  return v === '' ? undefined : v;
}

/**
 * Reads the first of several names that holds a number.
 *
 * @param {string} charId Character ID.
 * @param {string[]} names Sheet names in order.
 * @returns {Promise<{value: number, name: string}|null>} Number and where it came from.
 */
export async function readFirstNumber(charId, names = []) {
  for (const name of names) {
    const n = toNumber(await readValue(charId, name));
    if (n !== null) {
      return { value: Math.trunc(n), name };
    }
  }
  return null;
}

/**
 * Says whether a character is an NPC on a D&D sheet.
 *
 * @param {string} charId Character ID.
 * @returns {Promise<boolean>} True for NPCs.
 */
export async function isNpc(charId) {
  const n = toNumber(await readValue(charId, 'npc'));
  if (n !== null) {
    return n > 0;
  }
  const store = readStore(charId);
  return store?.settings?.layoutState === 'Stat Block';
}

/**
 * Works out a roll's modifier for a character.
 *
 * @param {object} roll Pack roll.
 * @param {string} [charId] Character ID.
 * @returns {Promise<{mod: number, base: number, found: boolean, name: string}>} Modifier, the base added for passive values, whether the sheet had it, and its sheet name.
 */
export async function rollModifier(roll, charId) {
  const base = roll.base ?? 0;
  if (!charId || (!roll.mod && !roll.npc && !roll.fallback)) {
    return { mod: 0, base, found: false, name: '' };
  }
  const npc = roll.npc ? await isNpc(charId) : false;
  if (npc) {
    const hit = await readFirstNumber(charId, roll.npc);
    if (hit) {
      return { mod: hit.value, base, found: true, name: hit.name };
    }
  }
  const hit = await readFirstNumber(charId, roll.mod || []);
  if (hit) {
    return { mod: hit.value, base, found: true, name: hit.name };
  }
  const fb = await readFirstNumber(charId, roll.fallback || []);
  if (fb) {
    return { mod: fb.value, base: roll.fallbackBase ?? base, found: true, name: fb.name };
  }
  return { mod: 0, base, found: false, name: '' };
}

/**
 * Returns true when a checkbox-style value is ticked.
 *
 * @param {*} raw Attribute value.
 * @returns {boolean} True when ticked.
 */
export function isTicked(raw) {
  if (raw === true) {
    return true;
  }
  const text = toText(raw).toLowerCase();
  if (['on', 'true', 'yes', 'checked'].includes(text)) {
    return true;
  }
  const n = toNumber(text);
  return n !== null && n > 0;
}

/**
 * Reads a character's D&D 5e death saves from the sheet.
 *
 * @param {string} charId Character ID.
 * @returns {{s: number, f: number, source: string}|null} Counts, or null when the sheet has none.
 */
export function readDeathSaves(charId) {
  const store = readStore(charId);
  if (store) {
    const saves = isRecord(store.hitpoints?.deathSaves) ? store.hitpoints.deathSaves : {};
    return {
      s: Math.max(0, Math.round(toNumber(saves.successes) ?? 0)),
      f: Math.max(0, Math.round(toNumber(saves.failures) ?? 0)),
      source: 'store',
    };
  }
  const count = (fields) => {
    let found = false;
    let n = 0;
    for (const name of fields) {
      const attr = findAttribute(charId, name);
      if (attr) {
        found = true;
        n += isTicked(attr.get('current')) ? 1 : 0;
      }
    }
    return found ? n : null;
  };
  const s = count(DND_SUCCESS_FIELDS);
  const f = count(DND_FAILURE_FIELDS);
  if (s === null && f === null && !findAttribute(charId, 'hit_dice')) {
    return null;
  }
  return { s: s ?? 0, f: f ?? 0, source: 'attributes' };
}

/**
 * Writes D&D 5e death saves to the sheet: the 2024 sheet's store (a changed
 * copy, as the sheet itself does), or the 2014 sheet's six checkboxes
 * (created when the sheet has not made them yet).
 *
 * @param {string} charId Character ID.
 * @param {{s: number, f: number}} counts New counts.
 * @returns {boolean} True when the sheet was written.
 */
export function writeDeathSaves(charId, counts) {
  const s = Math.min(DEATH_SAVES_NEEDED, Math.max(0, counts.s));
  const f = Math.min(DEATH_SAVES_NEEDED, Math.max(0, counts.f));
  const attr = findObjs({ _type: 'attribute', _characterid: charId, name: BEACON_STORE_ATTR })[0];
  const store = readStore(charId);
  if (attr && store) {
    // A new object along the changed path only; the rest is not changed.
    const hitpoints = isRecord(store.hitpoints) ? store.hitpoints : {};
    const old = isRecord(hitpoints.deathSaves) ? hitpoints.deathSaves : {};
    const copy = {
      ...store,
      hitpoints: { ...hitpoints, deathSaves: { ...old, successes: s, failures: f, open: true } },
    };
    attr.set('current', copy);
    return true;
  }
  const tick = (fields, n) => {
    fields.forEach((name, i) => {
      const value = i < n ? 'on' : '0';
      const a = findAttribute(charId, name);
      if (a) {
        a.set('current', value);
      } else if (i < n) {
        createObj('attribute', { characterid: charId, name, current: value });
      }
    });
  };
  tick(DND_SUCCESS_FIELDS, s);
  tick(DND_FAILURE_FIELDS, f);
  return true;
}

/**
 * Reads the PF2 sheet's Dying value.
 *
 * @param {string} charId Character ID.
 * @returns {Promise<number|null>} Dying value, or null when the sheet has none.
 */
export async function readDying(charId) {
  const hit = await readFirstNumber(charId, ['dying', 'condition_dying', 'dying_value']);
  return hit ? hit.value : null;
}
