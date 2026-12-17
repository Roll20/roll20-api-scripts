// What RowForge does to sheets: making a row from a master, re-applying a
// master, and turning an existing row into a master. Nothing here talks to
// chat; commands.js and the public RowForge object call it.

import {
  DEFAULT_NAME_PATTERN,
  FORMAT_VERSION,
  MASTER_FIELD,
  RESERVED_FIELD_PREFIX,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  TRACK_FIELD,
} from './constants.js';
import {
  attrValue,
  fieldValue,
  findCharacter,
  findRow,
  forgetAttrs,
  getRow,
  listRows,
  nameFieldOf,
  newRowId,
  parseRowAttr,
  removeRow,
  rowName,
} from './sheet.js';
import { getSettings } from './state.js';
import { createAdopter, renderValue, scanValues } from './template.js';
import {
  globMatcher,
  hashKey,
  isRecord,
  ownValue,
  parseRecord,
  splitList,
  toText,
} from './utils.js';

/**
 * @typedef {object} Master
 * @property {object} character Roll20 character that holds the master.
 * @property {import('./sheet.js').Row} row The master row.
 * @property {string} section Section name.
 * @property {string} nameField The field that holds a row's name.
 * @property {string} name The master's name.
 * @property {{name: string, skip: string[]|null, once: string[]|null, calc: Record<string, string>}} options The master's options.
 */

/**
 * Returns the fields that can hold a row's name, most likely first.
 *
 * @returns {string[]} Field names.
 */
export function nameCandidates() {
  return splitList(getSettings().nameFields);
}

/**
 * Says whether a field belongs to the template format and not to the sheet.
 *
 * @param {string} field Field name.
 * @returns {boolean} True when it is never copied.
 */
function isReserved(field) {
  return field.toLowerCase().startsWith(RESERVED_FIELD_PREFIX);
}

/**
 * Reads a master's options from its row.
 *
 * @param {import('./sheet.js').Row} row Master row.
 * @returns {{name: string, skip: string[]|null, once: string[]|null}} Options, with defaults filled in.
 */
export function readMasterOptions(row) {
  const raw = parseRecord(fieldValue(row, MASTER_FIELD)) || {};
  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : DEFAULT_NAME_PATTERN,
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
 * Writes one attribute of a row. A new attribute is created empty first and
 * then set, because the sheet's workers do not run for createObj.
 *
 * @param {string} charId Character ID.
 * @param {import('./sheet.js').Row|{section: string, id: string, fields: Map}} row Row, or the outline of a new one.
 * @param {string} field Field name.
 * @param {{current?: string, max?: string}} values What to write.
 * @param {boolean} [quiet=false] Write without running the sheet's workers.
 * @returns {void}
 */
function writeField(charId, row, field, values, quiet = false) {
  let attr = row.fields.get(field);
  if (!attr) {
    attr = createObj('attribute', {
      _characterid: charId,
      name: `repeating_${row.section}_${row.id}_${field}`,
      current: '',
      max: '',
    });
    if (!attr) {
      return;
    }
    row.fields.set(field, attr);
  }
  if (quiet || typeof attr.setWithWorker !== 'function') {
    attr.set(values);
  } else {
    attr.setWithWorker(values);
  }
}

/**
 * Changes a master's options.
 *
 * @param {Master} master Master.
 * @param {{name?: string, skip?: string[]|null, once?: string[]|null, calc?: Record<string, string>}} changes New values; a null list goes back to the Mod's own.
 * @returns {void}
 */
export function writeMasterOptions(master, changes) {
  const next = { ...master.options, ...changes };
  const stored = { v: FORMAT_VERSION };
  if (next.name && next.name !== DEFAULT_NAME_PATTERN) {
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
  writeField(
    master.character.id,
    master.row,
    MASTER_FIELD,
    { current: JSON.stringify(stored) },
    true
  );
  forgetAttrs(master.character.id);
  master.options = next;
}

/**
 * Splits "Character|section|Row" into its parts.
 *
 * @param {string|object} ref Reference text, or an object with the parts.
 * @returns {{character: string, section: string, row: string}} Parts (empty when missing).
 */
export function parseRowRef(ref) {
  if (isRecord(ref)) {
    return {
      character: toText(ref.character),
      section: toText(ref.section),
      row: toText(ref.row),
    };
  }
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
 * @param {string|object} ref "Character|section|Row", by names or IDs.
 * @returns {{character?: object, row?: import('./sheet.js').Row, error?: string}} The row, or which part was not found.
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
  const row = findRow(character.id, parts.section, parts.row, nameCandidates());
  return row ? { character, row } : { character, error: 'noRow' };
}

/**
 * Builds a master from its row.
 *
 * @param {object} character Roll20 character.
 * @param {import('./sheet.js').Row} row Master row.
 * @returns {Master} Master.
 */
export function toMaster(character, row) {
  const nameField = nameFieldOf(row, nameCandidates());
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
 * @param {string|object} ref "Character|section|Row", by names or IDs.
 * @returns {{master?: Master, error?: string}} The master, or why not.
 */
export function resolveMaster(ref) {
  const found = resolveRow(ref);
  if (found.error) {
    return { error: found.error };
  }
  const master = toMaster(found.character, found.row);
  return master.nameField ? { master } : { error: 'noNameField' };
}

/**
 * Lists the masters on the template character: its rows whose name starts
 * with the master prefix.
 *
 * @returns {{character?: object, masters: Master[]}} The template character and its masters.
 */
export function listMasters() {
  const settings = getSettings();
  const character = findCharacter(settings.template);
  if (!character) {
    return { masters: [] };
  }
  const prefix = settings.masterPrefix.toLowerCase();
  const candidates = nameCandidates();
  const sections = new Set();
  for (const attr of findObjs({ _type: 'attribute', _characterid: character.id })) {
    const parts = parseRowAttr(attr.get('name'));
    if (parts) {
      sections.add(parts.section.toLowerCase());
    }
  }
  const masters = [];
  for (const section of [...sections].sort()) {
    for (const row of listRows(character.id, section)) {
      const name = rowName(row, candidates);
      if (name?.toLowerCase().startsWith(prefix)) {
        masters.push(toMaster(character, row));
      }
    }
  }
  return { character, masters };
}

/**
 * Returns the test for fields a master does not copy.
 *
 * @param {Master} master Master.
 * @returns {(field: string) => boolean} True when a field is left to the sheet.
 */
function skipTest(master) {
  const matches = globMatcher(master.options.skip ?? splitList(getSettings().skipFields));
  return (field) => isReserved(field) || (field !== master.nameField && matches(field));
}

/**
 * Returns the test for fields a master writes when a row is made and never
 * again: what the sheet goes on to calculate for itself.
 *
 * @param {Master} master Master.
 * @returns {(field: string) => boolean} True when a field is written once only.
 */
function onceTest(master) {
  const matches = globMatcher(master.options.once ?? splitList(getSettings().onceFields));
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
  const candidates = nameCandidates();
  const readAttr = (name, which) => attrValue(target.id, name, which);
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
        ? rowName(picked, candidates)
        : (value ?? '');
    },
  };
}

/**
 * Works out every field of a row from its master.
 *
 * @param {Master} master Master.
 * @param {import('./template.js').RenderContext} ctx Context, with the row's name set.
 * @param {import('./sheet.js').Row} [existing] The row as it is now, when re-applying.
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
 * Checks that every chosen row exists on the target.
 *
 * @param {object} target Target character.
 * @param {{key: string, section: string}[]} picks Picks the master needs.
 * @param {Record<string, string>} chosen Chosen row IDs by key.
 * @returns {string[]} Keys whose row was not found.
 */
function badPicks(target, picks, chosen) {
  return picks
    .filter(({ key, section }) => {
      const rowId = ownValue(chosen, key);
      return rowId && !getRow(target.id, section, rowId);
    })
    .map(({ key }) => key);
}

/**
 * Builds the tracking record kept on a row.
 *
 * @param {Master} master Master.
 * @param {{name: string, ask: Record<string, string>, pick: Record<string, string>}} answers Answers used.
 * @param {Record<string, string>} applied Hashes of what was written.
 * @param {boolean} attached Whether the row existed before.
 * @returns {object} Tracking record.
 */
function trackingRecord(master, answers, applied, attached) {
  return {
    v: FORMAT_VERSION,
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
    attached,
  };
}

/**
 * Keeps only the answers a master uses, so stray ones are not stored.
 *
 * @param {{asks: {label: string}[], picks: {key: string}[]}} needs What the master needs.
 * @param {{ask?: Record<string, string>, pick?: Record<string, string>}} answers Answers given.
 * @returns {{ask: Record<string, string>, pick: Record<string, string>}} The answers used.
 */
function usedAnswers(needs, answers) {
  const ask = {};
  const pick = {};
  for (const { label } of needs.asks) {
    if (answers.ask && Object.hasOwn(answers.ask, label)) {
      ask[label] = String(answers.ask[label]);
    }
  }
  for (const { key } of needs.picks) {
    const chosen = ownValue(answers.pick, key);
    if (chosen) {
      pick[key] = String(chosen);
    }
  }
  return { ask, pick };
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
  const used = usedAnswers(needs, answers);
  const bad = badPicks(target, needs.picks, used.pick);
  if (bad.length) {
    return { ok: false, error: 'badPick', badPicks: bad };
  }
  const rowId = newRowId();
  const ctx = contextFor(target, rowId, { ...used, name: '' });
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
    writeField(target.id, row, field, values);
  }
  const record = trackingRecord(master, { ...used, name: ctx.name }, applied, false);
  writeField(target.id, row, TRACK_FIELD, { current: JSON.stringify(record) }, true);
  forgetAttrs(target.id);
  return { ok: true, rowId, name: ctx.name, written: fields.length, unknown: needs.unknown };
}

/**
 * Reads the tracking record of a row.
 *
 * @param {import('./sheet.js').Row} row Row.
 * @returns {object|null} Tracking record, or null when the row was not made from a master.
 */
export function readTracking(row) {
  const record = parseRecord(fieldValue(row, TRACK_FIELD));
  return record && isRecord(record.master) ? record : null;
}

/**
 * Finds the master a tracking record names: the character by ID then by name,
 * the row by ID then by name.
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
  const candidates = nameCandidates();
  const row =
    findRow(character.id, ref.section, ref.row, candidates) ||
    findRow(character.id, ref.section, ref.name, candidates);
  const master = row ? toMaster(character, row) : null;
  return master?.nameField ? master : null;
}

/**
 * Lists every row made from a master, in the whole game.
 *
 * @param {Master} [master] Only rows made from this master.
 * @returns {{character: object, row: import('./sheet.js').Row, tracking: object}[]} Rows.
 */
export function trackedRows(master) {
  const suffix = `_${TRACK_FIELD}`;
  const found = [];
  for (const attr of findObjs({ _type: 'attribute' })) {
    const name = String(attr.get('name') || '');
    if (!name.toLowerCase().endsWith(suffix)) {
      continue;
    }
    const parts = parseRowAttr(name);
    const character = parts && getObj('character', attr.get('_characterid'));
    const row = character && getRow(character.id, parts.section, parts.rowId);
    const tracking = row && parts.field.toLowerCase() === TRACK_FIELD && readTracking(row);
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
 * Decides what a re-apply does with one value of one field: leave it (it
 * already holds the master's text), write it, or keep a hand-made change.
 *
 * @param {import('./sheet.js').Row} row The row.
 * @param {string} field Field name.
 * @param {'current'|'max'} which Which value.
 * @param {string} value The master's text for it.
 * @param {Record<string, string>} applied Hashes of what was last written; updated here.
 * @param {boolean} force Overwrite hand-made changes.
 * @returns {'same'|'write'|'keep'|'skip'} What to do.
 */
function compareValue(row, field, which, value, applied, force) {
  const key = which === 'max' ? `${field}|max` : field;
  const now = fieldValue(row, field, which);
  if (which === 'max' && value === '' && !now) {
    return 'skip';
  }
  if (now === value) {
    applied[key] = hashKey(value);
    return 'same';
  }
  if (force || !now || applied[key] === hashKey(now)) {
    applied[key] = hashKey(value);
    return 'write';
  }
  return 'keep';
}

/**
 * Works out, field by field, what a re-apply writes and keeps.
 *
 * @param {Master} master Master.
 * @param {import('./sheet.js').Row} row The row.
 * @param {{field: string, current: string, max: string}[]} fields The master's text for each field.
 * @param {Record<string, string>} applied Hashes of what was last written; updated here.
 * @param {boolean} force Overwrite hand-made changes.
 * @returns {{writes: {field: string, values: object}[], written: string[], kept: string[], same: number}} The plan.
 */
function planReapply(master, row, fields, applied, force) {
  const plan = { writes: [], written: [], kept: [], same: 0 };
  const once = onceTest(master);
  for (const { field, current, max } of fields.filter(({ field: f }) => !once(f))) {
    const values = {};
    for (const [which, value] of [
      ['current', current],
      ['max', max],
    ]) {
      const key = which === 'max' ? `${field}|max` : field;
      const action = compareValue(row, field, which, value, applied, force);
      if (action === 'same') {
        plan.same += 1;
      } else if (action === 'write') {
        values[which] = value;
        plan.written.push(key);
      } else if (action === 'keep') {
        plan.kept.push(key);
      }
    }
    if (Object.keys(values).length) {
      plan.writes.push({ field, values });
    }
  }
  return plan;
}

/**
 * Pushes a master's current text to a row made from it. Fields changed by
 * hand since they were last written are left alone unless forced.
 *
 * @param {object} character The row's character.
 * @param {import('./sheet.js').Row} row The row.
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
    return { ok: false, error: 'noMaster', name: toText(tracking.name) };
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
  const applied = isRecord(tracking.applied) ? { ...tracking.applied } : {};
  const { writes, written, kept, same } = planReapply(master, row, fields, applied, force);
  if (!preview) {
    for (const { field, values } of writes) {
      writeField(character.id, row, field, values);
    }
    const record = { ...tracking, applied, by: `${SCRIPT_NAME} ${SCRIPT_VERSION}` };
    record.master = trackingRecord(master, {}, {}, false).master;
    writeField(character.id, row, TRACK_FIELD, { current: JSON.stringify(record) }, true);
    forgetAttrs(character.id);
  }
  return { ok: true, written, kept, same, name: ctx.name };
}

/**
 * Links an existing row to a master, so the master can be re-applied to it.
 * Nothing but the tracking record is written.
 *
 * @param {Master} master Master.
 * @param {object} character The row's character.
 * @param {import('./sheet.js').Row} row The row.
 * @param {{ask?: Record<string, string>, pick?: Record<string, string>}} [answers] Answers.
 * @returns {{ok: boolean, error?: string, missing?: string[], badPicks?: string[], name?: string}} Result.
 */
export function attachRow(master, character, row, answers = {}) {
  if (row.section.toLowerCase() !== master.section.toLowerCase()) {
    return { ok: false, error: 'wrongSection' };
  }
  const name = rowName(row, nameCandidates());
  const needs = requirements(master, true);
  const used = usedAnswers(needs, answers);
  const bad = badPicks(character, needs.picks, used.pick);
  if (bad.length) {
    return { ok: false, error: 'badPick', badPicks: bad };
  }
  const missing = [
    ...needs.asks
      .filter(({ label }) => !Object.hasOwn(used.ask, label))
      .map((a) => `ask:${a.label}`),
    ...needs.picks.filter(({ key }) => !ownValue(used.pick, key)).map((p) => `pick:${p.key}`),
  ];
  if (missing.length) {
    return { ok: false, error: 'missing', missing };
  }
  const record = trackingRecord(master, { ...used, name }, {}, true);
  writeField(character.id, row, TRACK_FIELD, { current: JSON.stringify(record) }, true);
  forgetAttrs(character.id);
  return { ok: true, name };
}

/**
 * Stops tracking a row. The row itself is left as it is.
 *
 * @param {object} character The row's character.
 * @param {import('./sheet.js').Row} row The row.
 * @returns {boolean} True when it was tracked.
 */
export function forgetRow(character, row) {
  const attr = row.fields.get(TRACK_FIELD);
  if (!attr) {
    return false;
  }
  attr.remove();
  forgetAttrs(character.id);
  return true;
}

/**
 * Deletes a row that was made from a master. Rows that were only linked, and
 * rows RowForge knows nothing about, are never deleted.
 *
 * @param {object} character The row's character.
 * @param {import('./sheet.js').Row} row The row.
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
  const name = rowName(row, nameCandidates());
  removeRow(character.id, row.section, row.id);
  return { ok: true, name };
}

/**
 * Turns an existing row into a master on the template character, swapping its
 * references by position for placeholders (TEMPLATE_FORMAT.md, section 9).
 *
 * @param {object} sourceCharacter The row's character.
 * @param {import('./sheet.js').Row} sourceRow The row to copy.
 * @param {object} template The template character.
 * @param {string} masterName The new master's name.
 * @param {string[]} [links] Sections whose references become picks.
 * @returns {{ok: boolean, error?: string, master?: Master, report?: object}} Result.
 */
export function adoptRow(sourceCharacter, sourceRow, template, masterName, links = []) {
  const candidates = nameCandidates();
  const nameField = nameFieldOf(sourceRow, candidates);
  if (!nameField) {
    return { ok: false, error: 'noNameField' };
  }
  if (findRow(template.id, sourceRow.section, masterName, candidates)) {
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
  const skipped = globMatcher(splitList(getSettings().skipFields));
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
    writeField(template.id, row, field, values);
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
