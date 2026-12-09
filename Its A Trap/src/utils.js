// Small helpers with no Roll20 state of their own.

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
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// Characters Roll20's chat would act on: rolls, attribute and ability calls,
// queries and macros.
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
  return String(text ?? '').replaceAll(/[&<>"'[\]{}@%?#|`~]/g, (c) => CHAT_ENTITIES[c]);
}

// Characters that end a Roll20 query (?{...|...}) or split its options.
const QUERY_ENTITIES = {
  '|': '&#124;',
  ',': '&#44;',
  '}': '&#125;',
  '{': '&#123;',
  '(': '&#40;',
  ')': '&#41;',
  '[': '&#91;',
  ']': '&#93;',
  '&': '&amp;',
  '"': '&quot;',
};

/**
 * Escapes text for use inside a Roll20 query's prompt or option: the
 * characters that end a query or an option, and [ ] (inline rolls).
 *
 * @param {*} text Text to escape.
 * @returns {string} Escaped text.
 */
export function escapeForQuery(text) {
  return String(text ?? '').replaceAll(/[|,{}[\]]/g, (c) => QUERY_ENTITIES[c]);
}

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  '#39': "'",
};

/**
 * Turns HTML entities (named and numeric) back into characters.
 *
 * @param {*} text Text with entities.
 * @returns {string} Decoded text.
 */
export function decodeEntities(text) {
  return String(text ?? '').replaceAll(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (match, code) => {
    if (code[0] === '#') {
      const n =
        code[1] === 'x' || code[1] === 'X'
          ? Number.parseInt(code.slice(2), 16)
          : Number(code.slice(1));
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match;
  });
}

/**
 * Returns a setting that may be one value or a list as a list.
 *
 * @param {*} value A list, one value, or nothing.
 * @returns {Array} List.
 */
export function asList(value) {
  if (Array.isArray(value)) {
    return value;
  }
  return value ? [value] : [];
}

/**
 * Parses a number. Empty text is not a number.
 *
 * @param {*} raw Raw value.
 * @returns {number|null} Finite number, or null.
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
 * Parses a yes/no style value.
 *
 * @param {*} raw Raw input.
 * @returns {boolean|null} Parsed boolean, or null when not recognised.
 */
export function parseBoolean(raw) {
  if (typeof raw === 'boolean') {
    return raw;
  }
  const text = toText(raw).toLowerCase();
  if (['on', 'true', 'yes', '1', 'checked', 'y'].includes(text)) {
    return true;
  }
  if (['off', 'false', 'no', '0', 'n'].includes(text)) {
    return false;
  }
  return null;
}

/**
 * Clamps a number to a range.
 *
 * @param {number} value Value.
 * @param {number} min Lower bound.
 * @param {number} max Upper bound.
 * @returns {number} Clamped value.
 */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Splits a comma-separated list, dropping blanks.
 *
 * @param {*} raw List text or array.
 * @returns {string[]} Items.
 */
export function splitList(raw) {
  if (Array.isArray(raw)) {
    return raw.map(toText).filter(Boolean);
  }
  return toText(raw)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Returns the unique values of a list, keeping the first of each.
 *
 * @param {Array} list Values.
 * @returns {Array} Unique values.
 */
export function unique(list) {
  return [...new Set(list)];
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
 * Parses a two-number vector written as [x,y] or x,y.
 *
 * @param {*} raw Raw input.
 * @returns {number[]|undefined} The vector, or undefined when blank or invalid.
 */
export function parseVector(raw) {
  if (Array.isArray(raw)) {
    return raw.length >= 2 && raw.every((n) => Number.isFinite(Number(n)))
      ? [Number(raw[0]), Number(raw[1])]
      : undefined;
  }
  const text = toText(raw).replace(/^\[|\]$/g, '');
  if (!text) {
    return undefined;
  }
  const parts = text
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((s) => toNumber(s));
  return parts.length === 2 && parts.every((n) => n !== null) ? parts : undefined;
}

let counter = 0;

/**
 * Makes an ID that is unique within this sandbox run and sorts by time.
 *
 * @param {string} prefix Prefix.
 * @returns {string} ID.
 */
export function makeId(prefix) {
  counter = (counter + 1) % 1679616;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36).padStart(4, '0')}`;
}

/**
 * Returns a copy of a JSON value.
 *
 * @param {*} value JSON value.
 * @returns {*} Copy.
 */
export function cloneJson(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

const IMAGE_SIZES = ['thumb', 'med', 'original', 'max'];

/**
 * Splits an image URL around its last size word after "/images/", as
 * "…/images/…<size>…[?query]". The part after the size holds at most one
 * "?", which starts a query of at least one character.
 *
 * @param {string} text URL.
 * @returns {{before: string, after: string, query: string}|null} Parts, or null.
 */
function splitImageUrl(text) {
  const images = text.indexOf('/images/');
  if (images === -1) {
    return null;
  }
  const from = images + '/images/'.length;
  const found = [];
  for (const size of IMAGE_SIZES) {
    for (let at = text.indexOf(size, from); at !== -1; at = text.indexOf(size, at + 1)) {
      found.push({ at, size });
    }
  }
  found.sort((a, b) => b.at - a.at);
  for (const { at, size } of found) {
    const rest = text.slice(at + size.length);
    const q = rest.indexOf('?');
    if (q === -1) {
      return { before: text.slice(0, at), after: rest, query: '' };
    }
    if (q < rest.length - 1 && !rest.includes('?', q + 1)) {
      return { before: text.slice(0, at), after: rest.slice(0, q), query: rest.slice(q) };
    }
  }
  return null;
}

/**
 * Turns an image URL into one the API may set on a token: Roll20's own file
 * store, at the "thumb" size. Marketplace images cannot be set by Mods.
 *
 * @param {*} src Image URL.
 * @returns {string|null} Usable URL, or null.
 */
export function cleanImgsrc(src) {
  let text = toText(src);
  try {
    text = decodeURIComponent(text);
  } catch {
    // Keep the text as it is.
  }
  const parts = splitImageUrl(text);
  if (!parts) {
    return null;
  }
  const query = parts.query || `?${Math.round(Math.random() * 9999999)}`;
  return `${parts.before}thumb${parts.after}${query}`;
}
