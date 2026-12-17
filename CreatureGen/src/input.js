// Turning pasted statblock text into clean lines.
//
// A statblock reaches the Mod in one of several shapes:
// - token GM notes from before 2018: escape()d text with <br> between lines;
// - token GM notes from the rich-text editor: HTML paragraphs, sometimes
//   escape()d as well, with entities such as &nbsp; and &amp;;
// - GM notes formatted as "code": one <pre> block with real line breaks;
// - handout or character notes: HTML;
// - plain text with line breaks.
// All of them end as an array of trimmed, non-empty lines of plain text with
// the dashes and signs the parser expects.

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  minus: '−',
  times: '×',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
  frac12: '½',
  frac14: '¼',
  frac34: '¾',
  deg: '°',
  shy: '',
};

// Tags that end a line where they open or close.
const BLOCK_TAG = /<\/?(?:p|div|br|li|ul|ol|h[1-6]|tr|table|pre|blockquote|hr)\b[^>]*>/gi;

/**
 * Undoes escape() and percent-encoding when the text is encoded.
 *
 * @param {string} text Raw text.
 * @returns {string} Decoded text.
 */
function decodeEscapes(text) {
  // Encoded GM notes have no raw spaces or angle brackets, only %20 and %3C.
  const looksEncoded = /%(?:[0-9A-F]{2}|u[0-9A-F]{4})/i.test(text) && !/[ <>]/.test(text);
  if (!looksEncoded) {
    return text;
  }
  // escape() writes %uXXXX, which decodeURIComponent cannot read; %XX is
  // one Latin-1 character, as unescape() reads it.
  return text.replaceAll(/%u([0-9a-f]{4})|%([0-9a-f]{2})/gi, (_, wide, byte) =>
    String.fromCodePoint(Number.parseInt(wide ?? byte, 16))
  );
}

/**
 * Decodes HTML entities.
 *
 * @param {string} text Text with entities.
 * @returns {string} Decoded text.
 */
export function decodeEntities(text) {
  return text.replaceAll(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (whole, code) => {
    if (code[0] === '#') {
      const n =
        code[1] === 'x' || code[1] === 'X'
          ? Number.parseInt(code.slice(2), 16)
          : Number(code.slice(1));
      return Number.isFinite(n) && n > 0 ? String.fromCodePoint(n) : whole;
    }
    const name = code.toLowerCase();
    return Object.hasOwn(NAMED_ENTITIES, name) ? NAMED_ENTITIES[name] : whole;
  });
}

/**
 * Normalises the characters statblocks use in many spellings.
 *
 * - Minus signs and en dashes become "-" ("Perception –1", "19–20").
 * - Em dashes stay: they separate spell levels from spells ("3rd—fireball").
 * - "x" or "X" straight after a slash or before a number in a critical
 *   multiplier becomes "×" ("/x3").
 * - Curly quotes become straight; non-breaking and odd spaces become spaces.
 * - Footnote stars and invisible characters go.
 *
 * @param {string} line One line.
 * @returns {string} Normalised line.
 */
export function normaliseLine(line) {
  return line
    .replaceAll(/[  -   　\t]/g, ' ')
    .replaceAll(/[​-‍⁠﻿­]/g, '')
    .replaceAll(/[‐-–−﹣－]/g, '-')
    .replaceAll('―', '—')
    .replaceAll(/[‘’‛′]/g, "'")
    .replaceAll(/[“”‟″]/g, '"')
    .replaceAll(/\/\s*[xX](?=\d)/g, '/×')
    .replaceAll(/\(\s*[xX](?=\d)/g, '(×')
    .replaceAll('*', '')
    .replaceAll(/ {2,}/g, ' ')
    .trim();
}

/**
 * Removes HTML tags: everything from a "<" to the next ">".
 *
 * @param {string} text Text.
 * @returns {string} Text without tags.
 */
function stripTags(text) {
  let out = '';
  let at = 0;
  for (;;) {
    const open = text.indexOf('<', at);
    const close = open === -1 ? -1 : text.indexOf('>', open);
    if (close === -1) {
      return out + text.slice(at);
    }
    out += text.slice(at, open);
    at = close + 1;
  }
}

/**
 * Turns pasted statblock text (any of the shapes above) into lines.
 *
 * @param {string} raw GM notes, handout notes or plain text.
 * @returns {string[]} Trimmed, non-empty, normalised lines.
 */
export function toLines(raw) {
  let text = decodeEscapes(String(raw ?? ''));
  text = text
    .replaceAll(/\r\n?/g, '\n')
    .replaceAll(/<!--[\s\S]*?-->/g, '')
    .replaceAll(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
    .replaceAll(BLOCK_TAG, '\n');
  text = stripTags(text);
  text = decodeEntities(text);
  return text
    .split('\n')
    .map(normaliseLine)
    .filter((line) => line !== '');
}
