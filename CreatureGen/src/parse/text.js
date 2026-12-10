// Small text tools the statblock parser shares.

/**
 * Splits text on separators that are not inside brackets.
 *
 * @param {string} text Text.
 * @param {string} [separators=','] Characters to split on.
 * @returns {string[]} Trimmed, non-empty parts.
 */
export function splitTopLevel(text, separators = ',') {
  const parts = [];
  let depth = 0;
  let start = 0;
  const s = String(text ?? '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') {
      depth++;
    } else if ((c === ')' || c === ']') && depth > 0) {
      depth--;
    } else if (depth === 0 && separators.includes(c)) {
      parts.push(s.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(s.slice(start));
  return parts.map((p) => p.trim()).filter((p) => p !== '');
}

/**
 * Splits text on a word ("or", "and") that is not inside brackets.
 *
 * @param {string} text Text.
 * @param {string} word Whole word to split on.
 * @returns {string[]} Trimmed, non-empty parts.
 */
export function splitOnWord(text, word) {
  const parts = [];
  let depth = 0;
  let start = 0;
  const s = String(text ?? '');
  const re = new RegExp(String.raw`^\b${word}\b`);
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') {
      depth++;
    } else if ((c === ')' || c === ']') && depth > 0) {
      depth--;
    } else if (depth === 0 && (i === 0 || /\s/.test(s[i - 1])) && re.test(s.slice(i))) {
      parts.push(s.slice(start, i));
      start = i + word.length;
    }
  }
  parts.push(s.slice(start));
  return parts.map((p) => p.trim()).filter((p) => p !== '');
}

/**
 * Escapes text for use inside a regular expression.
 *
 * @param {string} text Text.
 * @returns {string} Escaped text.
 */
export function escapeRegExp(text) {
  return String(text).replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

/**
 * Finds a labelled field in lines: the text after the label up to the next
 * top-level ";" (or the end of the line). The label must start the line or
 * follow a ";" or ",", and be a whole word.
 *
 * @param {string[]} lines Lines to search, in order.
 * @param {string} label Label, such as "Senses" or "DR".
 * @param {object} [options] Options.
 * @param {string} [options.until=';'] Characters that end the field.
 * @param {boolean} [options.anywhere=false] Also accept the label in the middle of a line after a space.
 * @returns {string|null} Field text (trimmed), or null when absent.
 */
export function findField(lines, label, { until = ';', anywhere = false } = {}) {
  const lead = anywhere ? String.raw`(?:^|[;,]\s*|\s)` : String.raw`(?:^|[;,]\s*)`;
  const re = new RegExp(String.raw`${lead}${escapeRegExp(label)}(?![\w-])`);
  for (const line of lines) {
    const m = re.exec(line);
    if (!m) {
      continue;
    }
    return firstTopLevel(line.slice(m.index + m[0].length), until).trim();
  }
  return null;
}

/**
 * Returns text up to the first top-level separator.
 *
 * @param {string} text Text.
 * @param {string} separators Characters that end it.
 * @returns {string} Text before the separator.
 */
function firstTopLevel(text, separators) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '(' || c === '[') {
      depth++;
    } else if ((c === ')' || c === ']') && depth > 0) {
      depth--;
    } else if (depth === 0 && separators.includes(c)) {
      return text.slice(0, i);
    }
  }
  return text;
}

/**
 * Reads the first signed number in text ("+5", "-1", "12").
 *
 * @param {string} text Text.
 * @returns {number|null} The number, or null.
 */
export function readNumber(text) {
  const s = String(text ?? '');
  const at = s.search(/\d/);
  if (at === -1) {
    return null;
  }
  const digits = /^\d+/.exec(s.slice(at))[0];
  // A sign may stand before the number, with spaces between: "- 5".
  let k = at;
  while (k > 0 && /\s/.test(s[k - 1])) {
    k--;
  }
  return Number((s[k - 1] === '-' ? '-' : '') + digits);
}

/**
 * Reads a whole number written with thousands separators ("19,200").
 *
 * @param {string} text Text.
 * @returns {number|null} The number, or null.
 */
export function readCount(text) {
  const m = /\d[\d,]*/.exec(String(text ?? ''));
  return m ? Number(m[0].replaceAll(',', '')) : null;
}

/**
 * Splits an item ("darkvision 60 ft." or "change shape (alter self)") into
 * its name and the text in brackets after it.
 *
 * @param {string} text Item text.
 * @returns {{name: string, riders: string}} Name and riders ('' when none).
 */
export function splitItem(text) {
  const s = String(text ?? '').trim();
  const i = s.indexOf('(');
  if (i <= 0) {
    return { name: s, riders: '' };
  }
  return { name: s.slice(0, i).trim(), riders: s.slice(i).trim() };
}

/**
 * Splits a comma list into items with riders.
 *
 * @param {string|null} text List text.
 * @returns {{name: string, riders: string}[]} Items.
 */
export function readItems(text) {
  if (!text) {
    return [];
  }
  return splitTopLevel(text, ',;').map(splitItem);
}

/**
 * Formats a number with its sign ("+3", "-1", "+0").
 *
 * @param {number} n Number.
 * @returns {string} Signed text.
 */
export function signed(n) {
  const v = Number(n) || 0;
  return v < 0 ? String(v) : `+${v}`;
}

// Source superscripts left on names by copying from the PRD or PDFs:
// "Power AttackAPG", "fireballUM", "mage armorD".
const SUPERSCRIPTS = [
  'APG',
  'ARG',
  'ACG',
  'UM',
  'UC',
  'UE',
  'UI',
  'OA',
  'TG',
  'MC',
  'B1',
  'B2',
  'B3',
  'B4',
  'B5',
  'B6',
  'MA',
  'ISM',
  'ISWG',
];

/**
 * Removes a source superscript or domain mark stuck to the end of a name
 * ("fireballUM" to "fireball", "cure light woundsD" to "cure light wounds").
 *
 * @param {string} name Name.
 * @returns {string} Clean name.
 */
export function cleanName(name) {
  let s = String(name ?? '').trim();
  for (const tag of SUPERSCRIPTS) {
    if (s.length > tag.length + 2 && s.endsWith(tag) && /[a-z)]$/.test(s.slice(0, -tag.length))) {
      return s.slice(0, -tag.length).trim();
    }
  }
  // Domain and bloodline spells are marked with a lone capital D or B.
  if (/[a-z][DB]$/.test(s)) {
    s = s.slice(0, -1);
  }
  return s.trim();
}
