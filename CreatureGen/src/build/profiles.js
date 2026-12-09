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
import { TEMPLATES } from './templates.js';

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
  return field in FIELDS || /^skill:.+/i.test(field);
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

/**
 * Reads a template's text.
 *
 * @param {string} text Handout notes (HTML or plain text), or a built-in template.
 * @returns {{map: Mapping[], unknown: string[], extends: string|null}} The mappings, lines that were not understood, and the built-in template it extends.
 */
export function readProfile(text) {
  const map = [];
  const unknown = [];
  let extended = null;
  for (const line of toLines(text)) {
    if (!line || /^(?:#|\/\/)/.test(line)) {
      continue;
    }
    const ext = /^extends\s*:?\s+(.+)$/i.exec(line);
    if (ext) {
      const key = templateKey(ext[1]);
      if (key && !extended && !map.length) {
        extended = key;
        map.push(...readProfile(TEMPLATES[key].text).map);
      } else {
        unknown.push(line);
      }
      continue;
    }
    const skip = /^skip\s+([^|]+?)\s*(\|\s*max)?$/i.exec(line);
    if (skip) {
      const attribute = skip[1].trim().toLowerCase();
      const max = !!skip[2];
      for (let i = map.length - 1; i >= 0; i--) {
        if (map[i].attribute.toLowerCase() === attribute && map[i].max === max) {
          map.splice(i, 1);
        }
      }
      continue;
    }
    const m =
      /^("[^"]*"|'[^']*'|skill:[^=:→]+?|[A-Za-z]+)\s*(?:=|:|->|→)\s*([^|]+?)\s*(\|\s*max)?$/i.exec(
        line
      );
    if (!m) {
      unknown.push(line);
      continue;
    }
    const left = m[1].trim();
    const entry = { field: '', attribute: m[2].trim(), max: !!m[3] };
    if (/^["']/.test(left)) {
      entry.value = left.slice(1, -1);
    } else if (isField(left)) {
      entry.field = left;
    } else {
      unknown.push(line);
      continue;
    }
    put(map, entry);
  }
  return { map, unknown, extends: extended };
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
  if (TEMPLATES[name]) {
    return { ...readProfile(TEMPLATES[name].text), missing: false };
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
