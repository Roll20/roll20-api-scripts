/**
 * Returns true when a value is a plain non-null, non-array object.
 *
 * @param {*} value Value to test.
 * @returns {boolean} True when the value is a record.
 */
export function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Converts a value to trimmed text, treating null and undefined as empty.
 *
 * @param {*} value Value to convert.
 * @returns {string} Trimmed string.
 */
export function toText(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

/**
 * Escapes HTML special characters.
 *
 * @param {*} text Text to escape.
 * @returns {string} Escaped text.
 */
export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// Characters Roll20's chat would act on: rolls, attribute and ability calls,
// queries and macros. Sheet values shown in menus go through this.
const CHAT_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;',
  '[': '&#91;',
  ']': '&#93;',
  '{': '&#123;',
  '}': '&#125;',
  '@': '&#64;',
  '%': '&#37;',
  '?': '&#63;',
  '#': '&#35;',
  '|': '&#124;',
  '`': '&#96;',
  '~': '&#126;',
};

/**
 * Escapes text so Roll20's chat shows it as written instead of running it.
 *
 * @param {*} text Text to escape.
 * @returns {string} Escaped text.
 */
export function escapeForChat(text) {
  return String(text).replaceAll(/[&<>"'[\]{}@%?#|`~]/g, (c) => CHAT_ENTITIES[c]);
}

/**
 * Escapes text for use as an option label inside a roll query. The characters
 * that would end the option or the query become HTML entities, which Roll20
 * shows as the characters themselves.
 *
 * @param {*} text Label text.
 * @returns {string} Safe label.
 */
export function escapeQueryLabel(text) {
  return String(text).replaceAll(/[|,{}&()]/g, (c) => `&#${c.codePointAt(0)};`);
}

/**
 * Parses a number. Roll20 keeps values as numbers or as text ("10").
 *
 * @param {*} raw Raw value.
 * @returns {number|null} Finite number, or null when the value is empty or not a number.
 */
export function toNumber(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  const text = toText(raw);
  if (text === '' || !/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(text)) {
    return null;
  }
  return Number(text);
}

/**
 * Shortens text to a maximum length.
 *
 * @param {*} text Text.
 * @param {number} max Maximum length.
 * @returns {string} Text, cut with an ellipsis when too long.
 */
export function truncate(text, max) {
  const s = toText(text);
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/**
 * Gives a handout ActionDeck's journal icon, unless it already has it or
 * there is no icon to give.
 *
 * @param {object} handout Roll20 handout.
 * @param {string} icon Icon URL.
 * @param {string} iconPath The part of the URL that identifies the image.
 * @returns {void}
 */
export function ensureIcon(handout, icon, iconPath) {
  if (handout && icon && !String(handout.get('avatar') || '').includes(iconPath)) {
    handout.set('avatar', icon);
  }
}

/**
 * Makes a short ID for a deck entry.
 *
 * @returns {string} Eight letters and digits.
 */
export function shortId() {
  let id = '';
  while (id.length < 8) {
    id += Math.floor(Math.random() * 36).toString(36);
  }
  return id;
}

/**
 * Makes a short, stable key for a piece of text (a prompt), so a button and
 * the card it runs can refer to the same prompt without storing it.
 *
 * @param {string} text Text to key.
 * @returns {string} Key such as "q1x9f3a".
 */
export function hashKey(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) {
    h = ((h << 5) + h + text.codePointAt(i)) >>> 0;
  }
  return `q${h.toString(36)}`;
}

/**
 * Splits a comma-separated list into trimmed, non-empty items.
 *
 * @param {*} text List text, or an array.
 * @returns {string[]} Items.
 */
export function splitList(text) {
  const parts = Array.isArray(text) ? text : String(text ?? '').split(',');
  return parts.map((item) => toText(item)).filter(Boolean);
}

/**
 * Builds a test for field names from patterns in which * stands for any run
 * of characters. Case is ignored.
 *
 * @param {string[]} patterns Patterns.
 * @returns {(name: string) => boolean} True when a name matches any pattern.
 */
export function globMatcher(patterns) {
  const tests = patterns.map(
    (pattern) =>
      new RegExp(
        `^${pattern
          .split('*')
          .map((part) => part.replaceAll(/[.+?^${}()|[\]\\]/g, String.raw`\$&`))
          .join('.*')}$`,
        'i'
      )
  );
  return (name) => tests.some((re) => re.test(name));
}

/**
 * Reads a record's own value for a key typed by a user, so that names such
 * as "constructor" never reach the object's built-in properties.
 *
 * @param {object|null|undefined} record The record.
 * @param {string} key The key.
 * @returns {*} The value, or undefined when the record has no such key of its own.
 */
export function ownValue(record, key) {
  return record && Object.hasOwn(record, key) ? record[key] : undefined;
}

/**
 * Reads JSON without throwing.
 *
 * @param {*} text JSON text.
 * @returns {object|null} The record, or null when the text is not a JSON object.
 */
export function parseRecord(text) {
  try {
    const value = JSON.parse(String(text ?? ''));
    return isRecord(value) ? value : null;
  } catch {
    // Text that is not JSON is simply not a record.
    return null;
  }
}
