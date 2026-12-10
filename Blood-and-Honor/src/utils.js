import { COLOUR_NAMES, GREY_MID, IMAGE_BASE } from './constants.js';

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
// queries and macros. Token and page names are shown through this.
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
 * Parses a number. Roll20 keeps bar values as numbers or as text ("10"), so
 * everything goes through here. Empty text is not a number (0.8 read an empty
 * bar as 0 and laid a pool).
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
 * Parses a whole number inside a range.
 *
 * @param {*} raw Raw value (a trailing % is allowed).
 * @param {number} min Lowest value allowed.
 * @param {number} max Highest value allowed.
 * @returns {number|null} The number, or null when it is not a whole number in the range.
 */
export function toWholeInRange(raw, min, max) {
  const n = toNumber(toText(raw).replace(/%$/, ''));
  return n === null || !Number.isInteger(n) || n < min || n > max ? null : n;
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
  if (['on', 'true', 'yes', '1', 'checked'].includes(text)) {
    return true;
  }
  if (['off', 'false', 'no', '0'].includes(text)) {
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
 * Reads a colour: one of the named colours or #rgb / #rrggbb (the # may be
 * left out).
 *
 * @param {*} raw Colour as typed.
 * @returns {string|null} A colour name or a lower-case #rrggbb, or null when not a colour.
 */
export function parseColour(raw) {
  const text = toText(raw).toLowerCase();
  if (Object.hasOwn(COLOUR_NAMES, text)) {
    return text;
  }
  const hex = text.replace(/^#/, '');
  if (/^[0-9a-f]{3}$/.test(hex)) {
    return `#${[...hex].map((c) => c + c).join('')}`;
  }
  return /^[0-9a-f]{6}$/.test(hex) ? `#${hex}` : null;
}

/**
 * Returns the #rrggbb of a colour name or hex colour.
 *
 * @param {string} colour Colour name or #rrggbb.
 * @returns {string} #rrggbb.
 */
export function colourHex(colour) {
  return Object.hasOwn(COLOUR_NAMES, colour) ? COLOUR_NAMES[colour] : colour;
}

/**
 * Works out the tint that turns the dark-grey image set into a colour. Roll20
 * shows the even mix of image and tint, so tint = 2 x wanted - grey.
 *
 * @param {string} hex Wanted colour as #rrggbb.
 * @returns {string} Tint as #rrggbb.
 */
export function greyTint(hex) {
  const channel = (i) => {
    const wanted = Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    return clamp(2 * wanted - GREY_MID, 0, 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(0)}${channel(1)}${channel(2)}`;
}

/**
 * Reads a graphic's GM notes as plain text. Roll20 keeps them
 * URL-escaped, and the notes editor wraps them in HTML.
 *
 * @param {object} graphic Roll20 graphic.
 * @returns {string} Notes text.
 */
export function readNotes(graphic) {
  const raw = toText(graphic.get('gmnotes'));
  let text;
  try {
    text = decodeURIComponent(raw);
  } catch {
    text = unescapeLegacy(raw);
  }
  return stripTags(text).replaceAll('&nbsp;', ' ').trim();
}

/**
 * Decodes the old %XX and %uXXXX escapes that decodeURIComponent refuses,
 * leaving anything else as it is.
 *
 * @param {string} raw Escaped text.
 * @returns {string} Decoded text.
 */
export function unescapeLegacy(raw) {
  return raw.replaceAll(/%u([0-9a-f]{4})|%([0-9a-f]{2})/gi, (_, wide, narrow) =>
    String.fromCodePoint(Number.parseInt(wide || narrow, 16))
  );
}

/**
 * Replaces each HTML tag with a space. A "<" with no ">" after it is kept as
 * text.
 *
 * @param {string} text HTML.
 * @returns {string} Text.
 */
export function stripTags(text) {
  let out = '';
  let from = 0;
  let open = text.indexOf('<');
  let close = open === -1 ? -1 : text.indexOf('>', open);
  while (close !== -1) {
    out += `${text.slice(from, open)} `;
    from = close + 1;
    open = text.indexOf('<', from);
    close = open === -1 ? -1 : text.indexOf('>', open);
  }
  return out + text.slice(from);
}

/**
 * Says whether a graphic is a token (not a card or a drawing).
 *
 * @param {*} obj Anything.
 * @returns {boolean} True for a token.
 */
export function isToken(obj) {
  return (
    !!obj &&
    typeof obj.get === 'function' &&
    obj.get('_type') === 'graphic' &&
    obj.get('_subtype') === 'token'
  );
}

// A Roll20 library image: files.d20.io (or its old s3 form), an image ID, a
// key, a size name and a file type. Marketplace art has another path and
// cannot be used by Mods.
const LIBRARY_ADDRESS =
  /^https:\/\/(?:s3\.amazonaws\.com\/)?files\.d20\.io\/images\/(\d+)\/([\w-]+)\/(?:thumb|med|max|original)\.(png|jpe?g|gif|webp)(\?\d*)?$/i;

/**
 * Turns an image address into the form Roll20's createObj keeps: the `thumb`
 * size of a library image. Anything else (Marketplace art, another site) is
 * refused.
 *
 * @param {*} raw Address as pasted, or read from a graphic.
 * @returns {string|null} The thumb address, or null when the image cannot be used.
 */
export function normaliseAddress(raw) {
  const m = LIBRARY_ADDRESS.exec(toText(raw));
  if (!m) {
    return null;
  }
  return `${IMAGE_BASE}${m[1]}/${m[2]}/thumb.${m[3].toLowerCase()}${m[4] || ''}`;
}
