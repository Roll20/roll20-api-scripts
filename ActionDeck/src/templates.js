// Row templates: making a sheet row from a master row, re-applying a changed
// master, and turning an existing row into a master. The format is shared
// with the RowForge Mod (its TEMPLATE_FORMAT.md), so a master and the rows
// made from it work in both. Nothing here talks to chat, and nothing here
// knows a game system: a pack only supplies defaults.

import {
  SCRIPT_NAME,
  SCRIPT_VERSION,
  TEMPLATE_DEFAULT_NAME,
  TEMPLATE_FORMAT_VERSION,
  TEMPLATE_MASTER_FIELD,
  TEMPLATE_NAME_FIELDS,
  TEMPLATE_RESERVED_PREFIX,
  TEMPLATE_SKIP_FIELDS,
  TEMPLATE_TRACK_FIELD,
} from './constants.js';
import { packFor } from './packs.js';
import {
  fieldValue,
  findCharacter,
  forgetAttrs,
  getAttr,
  getRow,
  listRows,
  newRowId,
  parseRowAttr,
  removeRow,
  sectionNames,
  writeRowField,
} from './sheet.js';
import { getSettings } from './state.js';
import { createAdopter, renderValue, scanValues } from './template.js';
import { globMatcher, hashKey, isRecord, parseRecord, splitList, toText } from './utils.js';

/**
 * @typedef {import('./sheet.js').Row} Row
 */

/**
 * @typedef {object} Master
 * @property {object} character Roll20 character that holds the master.
 * @property {Row} row The master row.
 * @property {string} section Section name.
 * @property {string} nameField The field that holds a row's name.
 * @property {string} name The master's name.
 * @property {{name: string, skip: string[]|null, once: string[]|null, calc: Record<string, string>}} options The master's options.
 */

/**
 * Returns the fields that can hold the name of a row, most likely first: the
 * one the character's pack gives for the section, then the pack's or the
 * format's usual names.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @returns {string[]} Field names.
 */
export function nameCandidates(charId, section) {
  const pack = packFor(charId);
  const wanted = String(section).toLowerCase();
  const key = Object.keys(pack.sections || {}).find((k) => k.toLowerCase() === wanted);
  const own = key ? toText(pack.sections[key].nameField) : '';
  const usual = splitList(pack.templates?.nameFields);
  return [own, ...(usual.length ? usual : TEMPLATE_NAME_FIELDS)].filter(Boolean);
}

/**
 * Works out which field holds a row's name: the first candidate the row has.
 *
 * @param {string} charId Character ID.
 * @param {Row} row Row.
 * @returns {string} Field name as the row spells it, or an empty string.
 */
export function nameFieldOf(charId, row) {
  for (const candidate of nameCandidates(charId, row.section)) {
    for (const name of row.fields.keys()) {
      if (name.toLowerCase() === candidate.toLowerCase()) {
        return name;
      }
    }
  }
  return '';
}

/**
 * Returns a row's name.
 *
 * @param {string} charId Character ID.
 * @param {Row} row Row.
 * @returns {string} Name, or an empty string.
 */
export function templateRowName(charId, row) {
  const field = nameFieldOf(charId, row);
  return field ? toText(fieldValue(row, field)) : '';
}

/**
 * Finds a row by its ID or its name.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @param {string} ref Row ID or row name.
 * @returns {Row|undefined} Row.
 */
export function findRow(charId, section, ref) {
  const text = toText(ref);
  if (!text) {
    return undefined;
  }
  const wanted = text.toLowerCase();
  return (
    getRow(charId, section, text) ||
    listRows(charId, section).find((row) => templateRowName(charId, row).toLowerCase() === wanted)
  );
}

/**
 * Says whether a field belongs to the template format and not to the sheet.
 *
 * @param {string} field Field name.
 * @returns {boolean} True when it is never copied.
 */
function isReserved(field) {
  return field.toLowerCase().startsWith(TEMPLATE_RESERVED_PREFIX);
}

/**
 * Reads a master's options from its row.
 *
 * @param {Row} row Master row.
 * @returns {{name: string, skip: string[]|null, once: string[]|null, calc: Record<string, string>}} Options, with defaults filled in.
 */
export function readMasterOptions(row) {
  const raw = parseRecord(fieldValue(row, TEMPLATE_MASTER_FIELD)) || {};
  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : TEMPLATE_DEFAULT_NAME,
    skip: Array.isArray(raw.skip) ? splitList(raw.skip) : null,
    once: Array.isArray(raw.once) ? splitList(raw.once) : null,
    calc: readCalc(raw.calc),
  };
}

/**
 * Reads the "calc" option: for each field named, the text the master gives it
 * in place of what its row holds.
 *
 * @param {unknown} raw Stored value.
 * @returns {Record<string, string>} Text by field name.
 */
function readCalc(raw) {
  const calc = {};
  if (isRecord(raw)) {
    for (const [field, text] of Object.entries(raw)) {
      if (/^[\w-]+$/.test(field) && typeof text === 'string' && text !== '') {
        calc[field] = text;
      }
    }
  }
  return calc;
}

/**
 * Changes a master's options.
 *
 * @param {Master} master Master.
 * @param {{name?: string, skip?: string[]|null, once?: string[]|null, calc?: Record<string, string>}} changes New values; a null list goes back to the usual one.
 * @returns {void}
 */
export function writeMasterOptions(master, changes) {
  const next = { ...master.options, ...changes };
  const stored = { v: TEMPLATE_FORMAT_VERSION };
  if (next.name && next.name !== TEMPLATE_DEFAULT_NAME) {
    stored.name = next.name;
  }
  if (Array.isArray(next.skip)) {
    stored.skip = next.skip;
  }
  if (Array.isArray(next.once)) {
    stored.once = next.once;
  }
  next.calc = readCalc(next.calc);
  if (Object.keys(next.calc).length) {
    stored.calc = next.calc;
  }
  writeRowField(
    master.character.id,
    master.row,
    TEMPLATE_MASTER_FIELD,
    { current: JSON.stringify(stored) },
    true
  );
  forgetAttrs(master.character.id);
  master.options = next;
}

/**
 * Splits "Character|section|Row" into its parts.
 *
 * @param {string} ref Reference text.
 * @returns {{character: string, section: string, row: string}} Parts (empty when missing).
 */
export function parseRowRef(ref) {
  const text = toText(ref);
  const first = text.indexOf('|');
  const second = first < 0 ? -1 : text.indexOf('|', first + 1);
  if (second < 0) {
    return { character: '', section: '', row: '' };
  }
  return {
    character: text.slice(0, first).trim(),
    section: text.slice(first + 1, second).trim(),
    row: text.slice(second + 1).trim(),
  };
}

/**
 * Finds a row from a reference.
 *
 * @param {string} ref "Character|section|Row", by names or IDs.
 * @returns {{character?: object, row?: Row, error?: string}} The row, or which part was not found.
 */
export function resolveRow(ref) {
  const parts = parseRowRef(ref);
  if (!parts.character || !parts.section || !parts.row) {
    return { error: 'badRef' };
  }
  const character = findCharacter(parts.character);
  if (!character) {
    return { error: 'noCharacter' };
  }
  const row = findRow(character.id, parts.section, parts.row);
  return row ? { character, row } : { character, error: 'noRow' };
}

/**
 * Builds a master from its row.
 *
 * @param {object} character Roll20 character.
 * @param {Row} row Master row.
 * @returns {Master} Master.
 */
export function toMaster(character, row) {
  const nameField = nameFieldOf(character.id, row);
  return {
    character,
    row,
    section: row.section,
    nameField,
    name: nameField ? toText(fieldValue(row, nameField)) : '',
    options: readMasterOptions(row),
  };
}

/**
 * Finds a master from a reference.
 *
 * @param {string} ref "Character|section|Row", by names or IDs.
 * @returns {{master?: Master, error?: string}} The master, or why not.
 */
export function resolveMaster(ref) {
  const found = resolveRow(ref);
  if (found.error) {
    return { error: found.error === 'noRow' ? 'noMaster' : found.error };
  }
  const master = toMaster(found.character, found.row);
  return master.nameField ? { master } : { error: 'noNameField' };
}

/**
 * Returns the template character: the one named in the settings.
 *
 * @returns {object|undefined} Roll20 character.
 */
export function templateCharacter() {
  return findCharacter(getSettings().templateCharacter);
}

/**
 * Lists the masters on the template character: its rows whose name starts
 * with the master prefix.
 *
 * @returns {{character?: object, masters: Master[]}} The template character and its masters.
 */
export function listMasters() {
  const character = templateCharacter();
  if (!character) {
    return { masters: [] };
  }
  const prefix = toText(getSettings().masterPrefix).toLowerCase();
  const masters = [];
  const sections = sectionNames(character.id).sort((a, b) => a.localeCompare(b));
  for (const section of sections) {
    for (const row of listRows(character.id, section)) {
      const name = templateRowName(character.id, row);
      if (name?.toLowerCase().startsWith(prefix)) {
        masters.push(toMaster(character, row));
      }
    }
  }
  return { character, masters };
}

/**
 * Returns the usual list of fields that are not copied, for a master with no
 * list of its own: the pack's, or the format's.
 *
 * @param {string} charId The master's character.
 * @returns {string[]} Field patterns.
 */
function usualSkip(charId) {
  const fromPack = packFor(charId).templates?.skip;
  return Array.isArray(fromPack) ? splitList(fromPack) : TEMPLATE_SKIP_FIELDS;
}

/**
 * Returns the test for fields a master does not copy.
 *
 * @param {Master} master Master.
 * @returns {(field: string) => boolean} True when a field is left to the sheet.
 */
function skipTest(master) {
  const matches = globMatcher(master.options.skip ?? usualSkip(master.character.id));
  return (field) => isReserved(field) || (field !== master.nameField && matches(field));
}

/**
 * Returns the test for fields a master writes when a row is made and never
 * again: what the sheet goes on to calculate for itself. A master's own list,
 * or the pack's.
 *
 * @param {Master} master Master.
 * @returns {(field: string) => boolean} True when a field is written once only.
 */
function onceTest(master) {
  const fromPack = packFor(master.character.id).templates?.once;
  const usual = Array.isArray(fromPack) ? splitList(fromPack) : [];
  const matches = globMatcher(master.options.once ?? usual);
  return (field) => field !== master.nameField && matches(field);
}

/**
 * Lists the fields of a master that are written once only.
 *
 * @param {Master} master Master.
 * @returns {string[]} Field names.
 */
export function onceFields(master) {
  const once = onceTest(master);
  return masterFields(master)
    .map(({ field }) => field)
    .filter(once);
}

/**
 * Lists the fields a master copies, as typed.
 *
 * @param {Master} master Master.
 * @returns {{field: string, current: string, max: string}[]} Fields in sheet order.
 */
export function masterFields(master) {
  const skipped = skipTest(master);
  const fields = [];
  for (const [field, attr] of master.row.fields) {
    if (!skipped(field)) {
      fields.push({
        field,
        current: String(attr.get('current') ?? ''),
        max: String(attr.get('max') ?? ''),
      });
    }
  }
  // What the master's options give a field wins over what its row holds, so
  // the sheet may overwrite the row's own copy without harm.
  for (const [name, text] of Object.entries(master.options.calc || {})) {
    const known = fields.find((f) => f.field.toLowerCase() === name.toLowerCase());
    if (known) {
      if (known.field !== master.nameField) {
        known.current = text;
      }
    } else if (!skipped(name)) {
      fields.push({ field: name, current: text, max: '' });
    }
  }
  return fields;
}

/**
 * Moves every calculation typed into a field of the master's row into the
 * master's options, where the sheet cannot overwrite it.
 *
 * @param {Master} master Master.
 * @returns {string[]} The fields moved.
 */
export function storeCalcs(master) {
  const calc = { ...master.options.calc };
  const moved = [];
  for (const [field, attr] of master.row.fields) {
    const text = String(attr.get('current') ?? '');
    if (field !== master.nameField && !isReserved(field) && /%%(calc|field):/i.test(text)) {
      calc[field] = text;
      moved.push(field);
    }
  }
  if (moved.length) {
    writeMasterOptions(master, { calc });
  }
  return moved;
}

/**
 * Lists the fields of a master that are left to the sheet.
 *
 * @param {Master} master Master.
 * @returns {string[]} Field names.
 */
export function skippedFields(master) {
  const skipped = skipTest(master);
  return [...master.row.fields.keys()].filter((field) => !isReserved(field) && skipped(field));
}

/**
 * Lists what must be answered before a master can make a row.
 *
 * @param {Master} master Master.
 * @param {boolean} [named=false] The row's name is already given, so the name pattern asks nothing.
 * @returns {{asks: {label: string, options: string[]}[], picks: {key: string, section: string}[], unknown: string[]}} What is needed.
 */
export function requirements(master, named = false) {
  const values = [];
  if (!named) {
    values.push(master.options.name);
  }
  for (const { field, current, max } of masterFields(master)) {
    if (field !== master.nameField) {
      values.push(current, max);
    }
  }
  return scanValues(values);
}

/**
 * Builds what placeholders are replaced with for one target row.
 *
 * @param {object} target Target character.
 * @param {string} rowId The row's ID.
 * @param {{name?: string, ask?: Record<string, string>, pick?: Record<string, string>}} answers Answers.
 * @returns {import('./template.js').RenderContext} Context.
 */
function contextFor(target, rowId, answers) {
  const readAttr = (name, which) => getAttr(target.id, name, which);
  return {
    readAttr,
    // Until the row's own fields are known (computeFields), a reference in a
    // calculation is an attribute of the character.
    lookup: readAttr,
    row: rowId,
    name: answers.name ?? '',
    character: target.get('name') || '',
    characterId: target.id,
    ask: answers.ask || {},
    pick: answers.pick || {},
    readField: (section, pickedId, field) => {
      const picked = getRow(target.id, section, pickedId);
      if (!picked) {
        return '';
      }
      const value = fieldValue(picked, field);
      // "name" reads the row's name whatever its name field is called.
      return value === undefined && field.toLowerCase() === 'name'
        ? templateRowName(target.id, picked)
        : (value ?? '');
    },
  };
}

/**
 * Works out every field of a row from its master.
 *
 * @param {Master} master Master.
 * @param {import('./template.js').RenderContext} ctx Context, with the row's name set.
 * @param {Row} [existing] The row as it is now, when re-applying.
 * @returns {{fields: {field: string, current: string, max: string}[], missing: string[], problems: string[]}} Values to write, what had no answer, and calculations that failed.
 */
function computeFields(master, ctx, existing) {
  const missing = new Set();
  const problems = new Set();
  const source = masterFields(master);
  // In a calculation @{name} is first a field of the row itself, as the sheet
  // reads it: the row's present value when re-applying, otherwise what the
  // master gives that field. Failing that it is an attribute of the character.
  const byName = new Map(source.map((f) => [f.field.toLowerCase(), f]));
  const worked = new Map();
  const busy = new Set();
  const rowField = (name) => {
    const key = name.toLowerCase();
    const present = existing ? fieldValue(existing, name) : undefined;
    if (present !== undefined) {
      return present;
    }
    const own = byName.get(key);
    if (!own) {
      return undefined;
    }
    if (own.field === master.nameField) {
      return ctx.name;
    }
    if (!worked.has(key)) {
      if (busy.has(key)) {
        throw new Error(`"${name}" refers to itself`);
      }
      busy.add(key);
      try {
        worked.set(key, renderValue(own.current, ctx, missing, problems));
      } finally {
        busy.delete(key);
      }
    }
    return worked.get(key);
  };
  const readAttr = ctx.readAttr || (() => undefined);
  // %%field:name%%: what another field of the row itself will hold.
  ctx.field = (name) => rowField(name);
  ctx.lookup = (name, which) => {
    const own = which === 'max' ? undefined : rowField(name);
    return own === undefined ? readAttr(name, which) : own;
  };
  const fields = source.map(({ field, current, max }) =>
    field === master.nameField
      ? { field, current: ctx.name, max: '' }
      : {
          field,
          current: renderValue(current, ctx, missing, problems),
          max: renderValue(max, ctx, missing, problems),
        }
  );
  return { fields, missing: [...missing], problems: [...problems] };
}

/**
 * Builds the record kept on a row that says what made it.
 *
 * @param {Master} master Master.
 * @param {{name: string, ask: Record<string, string>, pick: Record<string, string>}} answers Answers used.
 * @param {Record<string, string>} applied Hashes of what was written.
 * @returns {object} Tracking record.
 */
function trackingRecord(master, answers, applied) {
  return {
    v: TEMPLATE_FORMAT_VERSION,
    by: `${SCRIPT_NAME} ${SCRIPT_VERSION}`,
    master: {
      character: master.character.get('name') || '',
      characterId: master.character.id,
      section: master.section,
      row: master.row.id,
      name: master.name,
    },
    name: answers.name,
    ask: answers.ask,
    pick: answers.pick,
    applied,
    attached: false,
  };
}

/**
 * Makes a new row on a character from a master.
 *
 * @param {Master} master Master.
 * @param {object} target Target character.
 * @param {{name?: string, ask?: Record<string, string>, pick?: Record<string, string>}} [answers] Answers.
 * @returns {{ok: boolean, error?: string, missing?: string[], badPicks?: string[], rowId?: string, name?: string, written?: number, unknown?: string[]}} Result.
 */
export function createRow(master, target, answers = {}) {
  const given = toText(answers.name);
  const needs = requirements(master, !!given);
  // Only the answers the master uses are kept.
  const ask = {};
  const pick = {};
  for (const { label } of needs.asks) {
    if (answers.ask && Object.hasOwn(answers.ask, label)) {
      ask[label] = String(answers.ask[label]);
    }
  }
  for (const { key, section } of needs.picks) {
    if (answers.pick?.[key]) {
      // A row can be chosen by its name; its ID is what is kept.
      const chosen = String(answers.pick[key]);
      pick[key] = findRow(target.id, section, chosen)?.id ?? chosen;
    }
  }
  const bad = needs.picks
    .filter(({ key, section }) => pick[key] && !getRow(target.id, section, pick[key]))
    .map(({ key }) => key);
  if (bad.length) {
    return { ok: false, error: 'badPick', badPicks: bad };
  }
  const rowId = newRowId();
  const ctx = contextFor(target, rowId, { ask, pick, name: '' });
  const nameMissing = new Set();
  const nameProblems = new Set();
  ctx.name = given || renderValue(master.options.name, ctx, nameMissing, nameProblems).trim();
  const { fields, missing, problems } = computeFields(master, ctx);
  const allMissing = [...new Set([...nameMissing, ...missing])];
  if (allMissing.length) {
    return { ok: false, error: 'missing', missing: allMissing };
  }
  const allProblems = [...new Set([...nameProblems, ...problems])];
  if (allProblems.length) {
    return { ok: false, error: 'badCalc', problems: allProblems };
  }
  if (!ctx.name) {
    return { ok: false, error: 'noName' };
  }
  const row = { section: master.section, id: rowId, fields: new Map() };
  const applied = {};
  for (const { field, current, max } of fields) {
    const values = { current };
    applied[field] = hashKey(current);
    if (max !== '') {
      values.max = max;
      applied[`${field}|max`] = hashKey(max);
    }
    writeRowField(target.id, row, field, values);
  }
  const record = trackingRecord(master, { ask, pick, name: ctx.name }, applied);
  writeRowField(target.id, row, TEMPLATE_TRACK_FIELD, { current: JSON.stringify(record) }, true);
  forgetAttrs(target.id);
  return { ok: true, rowId, name: ctx.name, written: fields.length, unknown: needs.unknown };
}

/**
 * Reads the tracking record of a row.
 *
 * @param {Row} row Row.
 * @returns {object|null} Tracking record, or null when the row was not made from a master.
 */
export function readTracking(row) {
  const record = parseRecord(fieldValue(row, TEMPLATE_TRACK_FIELD));
  return record && isRecord(record.master) ? record : null;
}

/**
 * Finds the master a tracking record names: the character by ID then by name
 * (IDs change when a game is copied), the row by ID then by name.
 *
 * @param {object} tracking Tracking record.
 * @returns {Master|null} Master, or null when it is gone.
 */
export function masterOf(tracking) {
  const ref = tracking.master;
  const character = findCharacter(ref.characterId) || findCharacter(ref.character);
  if (!character) {
    return null;
  }
  const row =
    findRow(character.id, ref.section, ref.row) || findRow(character.id, ref.section, ref.name);
  const master = row ? toMaster(character, row) : null;
  return master?.nameField ? master : null;
}

/**
 * Lists every row made from a master, in the whole game.
 *
 * @param {Master} [master] Only rows made from this master.
 * @returns {{character: object, row: Row, tracking: object}[]} Rows.
 */
export function trackedRows(master) {
  const suffix = `_${TEMPLATE_TRACK_FIELD}`;
  const found = [];
  for (const attr of findObjs({ _type: 'attribute' })) {
    const name = String(attr.get('name') || '');
    if (!name.toLowerCase().endsWith(suffix)) {
      continue;
    }
    const parts = parseRowAttr(name);
    const character = parts && getObj('character', attr.get('_characterid'));
    const row = character && getRow(character.id, parts.section, parts.rowId);
    const tracking = row && parts.field.toLowerCase() === TEMPLATE_TRACK_FIELD && readTracking(row);
    if (!tracking) {
      continue;
    }
    if (master) {
      const ref = tracking.master;
      const sameRow = toText(ref.row).toLowerCase() === master.row.id.toLowerCase();
      const sameName =
        toText(ref.name).toLowerCase() === master.name.toLowerCase() &&
        toText(ref.section).toLowerCase() === master.section.toLowerCase() &&
        (ref.characterId === master.character.id ||
          toText(ref.character) === master.character.get('name'));
      if (!sameRow && !sameName) {
        continue;
      }
    }
    found.push({ character, row, tracking });
  }
  return found;
}

/**
 * Decides whether one value of a field is re-applied: the same text is left,
 * a value changed by hand is kept unless forced, anything else is written.
 *
 * @param {{applied: Record<string, string>, written: string[], kept: string[], same: number}} plan What is done so far; updated here.
 * @param {Record<string, string>} values Values to write to the field; updated here.
 * @param {{row: Row, field: string, which: 'current'|'max', value: string, force: boolean}} spec The value.
 * @returns {void}
 */
function planValue(plan, values, { row, field, which, value, force }) {
  const key = which === 'max' ? `${field}|max` : field;
  const now = fieldValue(row, field, which);
  if (which === 'max' && value === '' && !now) {
    return;
  }
  if (now === value) {
    plan.same += 1;
    plan.applied[key] = hashKey(value);
    return;
  }
  const untouched = !now || (plan.applied[key] && plan.applied[key] === hashKey(now));
  if (force || untouched) {
    values[which] = value;
    plan.written.push(key);
    plan.applied[key] = hashKey(value);
    return;
  }
  plan.kept.push(key);
}

/**
 * Pushes a master's current text to a row made from it. Fields changed by
 * hand since they were last written are left alone unless forced.
 *
 * @param {object} character The row's character.
 * @param {Row} row The row.
 * @param {{preview?: boolean, force?: boolean}} [options] Preview only; overwrite hand-made changes.
 * @returns {{ok: boolean, error?: string, missing?: string[], written?: string[], kept?: string[], same?: number, name?: string}} Result.
 */
export function reapplyRow(character, row, { preview = false, force = false } = {}) {
  const tracking = readTracking(row);
  if (!tracking) {
    return { ok: false, error: 'notTracked' };
  }
  const master = masterOf(tracking);
  if (!master) {
    return { ok: false, error: 'masterGone', name: toText(tracking.name) };
  }
  const ctx = contextFor(character, row.id, {
    name: toText(tracking.name),
    ask: isRecord(tracking.ask) ? tracking.ask : {},
    pick: isRecord(tracking.pick) ? tracking.pick : {},
  });
  const { fields, missing, problems } = computeFields(master, ctx, row);
  if (missing.length) {
    return { ok: false, error: 'missing', missing, name: ctx.name };
  }
  if (problems.length) {
    return { ok: false, error: 'badCalc', problems, name: ctx.name };
  }
  const plan = {
    applied: isRecord(tracking.applied) ? { ...tracking.applied } : {},
    written: [],
    kept: [],
    same: 0,
  };
  const once = onceTest(master);
  // Fields written once when the row was made belong to the sheet's own sums now.
  for (const { field, current, max } of fields.filter((f) => !once(f.field))) {
    const values = {};
    planValue(plan, values, { row, field, which: 'current', value: current, force });
    planValue(plan, values, { row, field, which: 'max', value: max, force });
    if (!preview && Object.keys(values).length) {
      writeRowField(character.id, row, field, values);
    }
  }
  const { applied, written, kept, same } = plan;
  if (!preview) {
    const record = { ...tracking, applied, by: `${SCRIPT_NAME} ${SCRIPT_VERSION}` };
    record.master = trackingRecord(master, {}, {}).master;
    writeRowField(
      character.id,
      row,
      TEMPLATE_TRACK_FIELD,
      { current: JSON.stringify(record) },
      true
    );
    forgetAttrs(character.id);
  }
  return { ok: true, written, kept, same, name: ctx.name };
}

/**
 * Deletes a row that was made from a master. Rows that were only linked to a
 * master, and rows no master made, are never deleted.
 *
 * @param {object} character The row's character.
 * @param {Row} row The row.
 * @returns {{ok: boolean, error?: string, name?: string}} Result.
 */
export function deleteRow(character, row) {
  const tracking = readTracking(row);
  if (!tracking) {
    return { ok: false, error: 'notTracked' };
  }
  if (tracking.attached) {
    return { ok: false, error: 'attached' };
  }
  const name = templateRowName(character.id, row);
  removeRow(character.id, row.section, row.id);
  return { ok: true, name };
}

/**
 * Turns an existing row into a master on the template character, swapping its
 * references by position ($n) and by row ID for placeholders.
 *
 * @param {object} sourceCharacter The row's character.
 * @param {Row} sourceRow The row to copy.
 * @param {object} template The character that will hold the master.
 * @param {string} masterName The new master's name.
 * @param {string[]} [links] Sections whose references become picks.
 * @returns {{ok: boolean, error?: string, master?: Master, report?: object}} Result.
 */
export function adoptRow(sourceCharacter, sourceRow, template, masterName, links = []) {
  const nameField = nameFieldOf(sourceCharacter.id, sourceRow);
  if (!nameField) {
    return { ok: false, error: 'noNameField' };
  }
  if (findRow(template.id, sourceRow.section, masterName)) {
    return { ok: false, error: 'masterExists' };
  }
  const index = listRows(sourceCharacter.id, sourceRow.section).findIndex(
    (row) => row.id === sourceRow.id
  );
  const adopter = createAdopter({
    section: sourceRow.section,
    rowId: sourceRow.id,
    index,
    name: toText(fieldValue(sourceRow, nameField)),
    links: links.map((section) => ({
      section,
      rowIds: listRows(sourceCharacter.id, section).map((row) => row.id),
    })),
  });
  const skipped = globMatcher(usualSkip(sourceCharacter.id));
  const row = { section: sourceRow.section, id: newRowId(), fields: new Map() };
  let copied = 0;
  for (const [field, attr] of sourceRow.fields) {
    if (isReserved(field) || (field !== nameField && skipped(field))) {
      continue;
    }
    const values =
      field === nameField
        ? { current: masterName }
        : { current: adopter.swap(String(attr.get('current') ?? '')) };
    const max = String(attr.get('max') ?? '');
    if (max !== '' && field !== nameField) {
      values.max = adopter.swap(max);
    }
    writeRowField(template.id, row, field, values);
    copied += 1;
  }
  forgetAttrs(template.id);
  const made = getRow(template.id, row.section, row.id);
  return {
    ok: true,
    master: toMaster(template, made),
    report: { ...adopter.report(), copied },
  };
}
