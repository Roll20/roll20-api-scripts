// Sheet templates ("profiles"): where a creature's values go on a character
// sheet, as well as the CGen_ attributes CreatureGen always writes.
//
// A template is a built-in one (templates.js) or a handout called
// "CreatureGen Profile: <name>". Its text has one line per mapping:
//
//   hp = hp                    a creature field, then the sheet's attribute
//   hp = hp|max                |max writes the attribute's maximum
//   skill:Stealth = stealth    one skill's bonus
//   "1" = npc                  a fixed value in quotes
//   extends pf1-roll20         start from a built-in template (first line)
//   skip npc_dr                leave out an attribute an earlier line wrote
//
// A later line for the same attribute replaces an earlier one, so a handout
// that extends a built-in template only needs the lines it changes. Lines
// starting with # or // are notes.

import { PROFILE_HANDOUT_PREFIX } from '../constants.js';
import { toLines } from '../input.js';
import { readField, toText } from '../utils.js';
import { FIELDS } from './fields.js';
import { builtInTemplate, TEMPLATES } from './templates.js';

/**
 * @typedef {object} Mapping
 * @property {string} field Creature field ('' for a fixed value).
 * @property {string} attribute Sheet attribute.
 * @property {boolean} max True to write the attribute's maximum.
 * @property {string} [value] The fixed value, for a quoted line.
 */

/**
 * Finds a built-in template's key from its key or its sheet name.
 *
 * @param {string} name Key ("pf1-roll20") or name ("Pathfinder by Roll20").
 * @returns {string|null} Key, or null when there is no such template.
 */
export function templateKey(name) {
  const wanted = toText(name).trim().toLowerCase();
  return (
    Object.keys(TEMPLATES).find(
      (k) => k === wanted || TEMPLATES[k].name.toLowerCase() === wanted
    ) || null
  );
}

/**
 * Says whether a field name is one a template can use.
 *
 * @param {string} field Field name.
 * @returns {boolean} True when it is.
 */
function isField(field) {
  return Object.hasOwn(FIELDS, field) || /^skill:.+/i.test(field);
}

/**
 * Puts a mapping into a list, replacing any earlier one for the same
 * attribute (and the same current or max).
 *
 * @param {Mapping[]} map Mappings so far.
 * @param {Mapping} entry New mapping.
 * @returns {void}
 */
function put(map, entry) {
  const at = map.findIndex(
    (m) => m.attribute.toLowerCase() === entry.attribute.toLowerCase() && m.max === entry.max
  );
  if (at >= 0) {
    map.splice(at, 1);
  }
  map.push(entry);
}

// The separators between the two sides of a mapping line.
const SEPARATORS = ['->', '=', ':', '→'];

/**
 * Reads an "extends <template>" line.
 *
 * @param {string} line Line.
 * @returns {string|null} The template named, or null when it is not such a line.
 */
function extendsTarget(line) {
  if (!/^extends\b/i.test(line)) {
    return null;
  }
  // "extends pf1-roll20" or "extends: pf1-roll20", with a space before the name.
  const after = line.slice('extends'.length);
  const trimmed = after.trimStart();
  const rest = trimmed.startsWith(':') ? trimmed.slice(1) : after;
  const target = rest.trim();
  return /^\s/.test(rest) && target ? target : null;
}

/**
 * Reads a "skip <attribute>[|max]" line.
 *
 * @param {string} line Line.
 * @returns {{attribute: string, max: boolean}|null} What to leave out, or null.
 */
function skipTarget(line) {
  const m = /^skip\s([^|]+)(\|\s*max)?$/i.exec(line);
  if (!m) {
    return null;
  }
  return { attribute: m[1].trim().toLowerCase(), max: !!m[2] };
}

/**
 * Finds where the left side of a mapping line ends: a quoted value, a
 * "skill:<name>" field or a field name.
 *
 * @param {string} line Line.
 * @returns {number} The index after the left side, or -1.
 */
function leftSideEnd(line) {
  const quote = line[0];
  if (quote === '"' || quote === "'") {
    return line.indexOf(quote, 1) + 1 || -1;
  }
  if (/^skill:/i.test(line)) {
    // The skill's name runs up to the first separator.
    const at = Math.min(
      ...SEPARATORS.map((sep) => line.indexOf(sep, 'skill:'.length + 1)).filter((n) => n >= 0)
    );
    const name = line.slice('skill:'.length, at);
    return Number.isFinite(at) && !/[=:→]/.test(name) ? at : -1;
  }
  return /^[A-Za-z]+/.exec(line)?.[0].length ?? -1;
}

/**
 * Reads a mapping line: "<field> = <attribute>[|max]", with =, :, -> or →.
 *
 * @param {string} line Line.
 * @returns {{left: string, attribute: string, max: boolean}|null} Its parts, or null.
 */
function mappingParts(line) {
  const end = leftSideEnd(line);
  if (end <= 0) {
    return null;
  }
  const rest = line.slice(end).trimStart();
  const sep = SEPARATORS.find((x) => rest.startsWith(x));
  if (!sep) {
    return null;
  }
  let right = rest.slice(sep.length);
  const max = /\|\s*max$/i.exec(right);
  if (max) {
    right = right.slice(0, max.index);
  }
  const attribute = right.trim();
  if (!attribute || right.includes('|')) {
    return null;
  }
  return { left: line.slice(0, end).trim(), attribute, max: !!max };
}

/**
 * Starts the mappings from a built-in template. Only the first line may do
 * this; anywhere else the line is not understood.
 *
 * @param {string} line Line.
 * @param {string} target The template named.
 * @param {{map: Mapping[], unknown: string[], extends: string|null}} out Mappings so far.
 * @returns {void}
 */
function readExtends(line, target, out) {
  const key = templateKey(target);
  if (key && !out.extends && !out.map.length) {
    out.extends = key;
    out.map.push(...readProfile(TEMPLATES[key].text).map);
  } else {
    out.unknown.push(line);
  }
}

/**
 * Reads one line of a template into the mappings so far.
 *
 * @param {string} line Line.
 * @param {{map: Mapping[], unknown: string[], extends: string|null}} out Mappings so far.
 * @returns {void}
 */
function readProfileLine(line, out) {
  const { map } = out;
  const ext = extendsTarget(line);
  if (ext !== null) {
    readExtends(line, ext, out);
    return;
  }
  const skip = skipTarget(line);
  if (skip) {
    for (let i = map.length - 1; i >= 0; i--) {
      if (map[i].attribute.toLowerCase() === skip.attribute && map[i].max === skip.max) {
        map.splice(i, 1);
      }
    }
    return;
  }
  const m = mappingParts(line);
  const entry = m && { field: '', attribute: m.attribute, max: m.max };
  if (m && /^["']/.test(m.left)) {
    entry.value = m.left.slice(1, -1);
  } else if (m && isField(m.left)) {
    entry.field = m.left;
  } else {
    out.unknown.push(line);
    return;
  }
  put(map, entry);
}

/**
 * Reads a template's text.
 *
 * @param {string} text Handout notes (HTML or plain text), or a built-in template.
 * @returns {{map: Mapping[], unknown: string[], extends: string|null}} The mappings, lines that were not understood, and the built-in template it extends.
 */
export function readProfile(text) {
  const out = { map: [], unknown: [], extends: null };
  for (const line of toLines(text)) {
    if (line && !/^(?:#|\/\/)/.test(line)) {
      readProfileLine(line, out);
    }
  }
  return out;
}

/**
 * Finds a template handout.
 *
 * @param {string} name Template name (without the prefix).
 * @returns {object|null} Roll20 handout.
 */
export function findProfileHandout(name) {
  const wanted = `${PROFILE_HANDOUT_PREFIX}${toText(name)}`.toLowerCase();
  return (
    findObjs({ _type: 'handout' }).find((h) => toText(h.get('name')).toLowerCase() === wanted) ||
    null
  );
}

/**
 * Loads the chosen template: "none", a built-in key, or a handout's name.
 *
 * @param {string} name Setting value.
 * @returns {Promise<{map: Mapping[], unknown: string[], missing: boolean}>} The mappings; missing is true when the handout is not there.
 */
export async function loadProfile(name) {
  if (!name || name === 'none') {
    return { map: [], unknown: [], missing: false };
  }
  const builtIn = builtInTemplate(name);
  if (builtIn) {
    return { ...readProfile(builtIn.text), missing: false };
  }
  const handout = findProfileHandout(name);
  if (!handout) {
    return { map: [], unknown: [], missing: true };
  }
  const text = await readField(handout, 'notes');
  return { ...readProfile(text), missing: false };
}

/**
 * Writes the notes of a new template handout that extends a built-in
 * template: the "extends" line, then every line of the template as a note,
 * ready to uncomment and change.
 *
 * @param {string} key Built-in template key.
 * @param {string[]} intro Notes for the top of the handout.
 * @returns {string} Handout HTML.
 */
export function templateHandoutHtml(key, intro) {
  const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const lines = [
    ...(Array.isArray(intro) ? intro : [])
      .map(toText)
      .filter(Boolean)
      .map((l) => `# ${l}`),
    `extends ${key}`,
    '',
    ...TEMPLATES[key].text.split('\n').map((l) => (l.startsWith('#') ? l : `# ${l}`)),
  ];
  return lines.map((l) => `<p>${esc(l) || '<br>'}</p>`).join('');
}
