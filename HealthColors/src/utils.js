import { SCRIPT_NAME } from './constants.js';
import { COLOR_PALETTES } from './defaults.js';

/**
 * Converts a health percentage (0–100+) to a hex color using the active palette.
 * Values above 100% return blue; 0% uses dead; 1–100 interpolate low→mid→high.
 *
 * @param {number} pct - Health percentage.
 * @returns {string} A 6-digit hex color string, e.g. '#FF0000'.
 */
export function percentToHex(pct) {
  const normalizedPct = Math.max(0, Number(pct) || 0);
  if (normalizedPct > 100) return '#0000ff';
  const paletteName = state?.HealthColors?.colorPalette || 'default';
  const { high, mid, low, dead } = COLOR_PALETTES[Object.hasOwn(COLOR_PALETTES, paletteName) ? paletteName : 'default'];
  const rgbToHex = (rgb) =>
    // eslint-disable-next-line no-bitwise
    `#${((1 << 24) + (rgb[0] << 16) + (rgb[1] << 8) + rgb[2]).toString(16).slice(1)}`;

  if (normalizedPct === 0) {
    return rgbToHex(dead);
  }

  const t = normalizedPct >= 50 ? (normalizedPct - 50) / 50 : normalizedPct / 50;
  const from = normalizedPct >= 50 ? mid : low;
  const to = normalizedPct >= 50 ? high : mid;
  const r = Math.round(from[0] + (to[0] - from[0]) * t);
  const g = Math.round(from[1] + (to[1] - from[1]) * t);
  const b = Math.round(from[2] + (to[2] - from[2]) * t);
  return rgbToHex([r, g, b]);
}
/**
 * Parses a hex color string into an RGBA array suitable for Roll20 FX definitions.
 * Returns [0,0,0,0] when the input is invalid.
 *
 * @param {string} hex - Hex color string with or without leading '#'.
 * @returns {number[]} Array of [r, g, b, a] where a is always 1.0 on success.
 */
export function hexToRgb(hex) {
  const cleanHex = (hex || '').replace('#', '').trim();
  const parts = /^([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(cleanHex);
  if (parts) {
    const rgb = parts.slice(1).map((d) => Number.parseInt(d, 16));
    rgb.push(1);
    return rgb;
  }
  // Log invalid hex attempts if they appear non-empty
  if (cleanHex) log(`${SCRIPT_NAME}: hexToRgb received invalid hex: "${hex}"`);
  return [0, 0, 0, 0];
}
/**
 * Returns a random integer between min and max inclusive.
 *
 * @param {number} min - Lower bound (inclusive).
 * @param {number} max - Upper bound (inclusive).
 * @returns {number} Random integer in [min, max].
 */
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min; // NOSONAR — cosmetic FX variance, not security-sensitive
}
/**
 * Creates a plain-object snapshot of a Roll20 API object or any serialisable value.
 * Uses JSON round-trip rather than structuredClone so that Roll20 proxy objects have
 * their toJSON() method called, producing a plain object whose properties are
 * accessible directly (e.g. prev.bar1_value) rather than through .get().
 *
 * @param {object} obj - Roll20 API object or plain object to snapshot.
 * @returns {object} Plain object deep copy.
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj)); // NOSONAR — intentional: triggers Roll20 proxy toJSON()
}
/**
 * Returns true when the value is a 6-digit hex colour, with or without a leading '#'.
 *
 * @param {string} value - Candidate value.
 * @returns {boolean} True for a 6-digit hex colour.
 */
export function isHex6(value) {
  return /^#?[0-9A-Fa-f]{6}$/.test(
    String(value ?? '')
      .trim()
      .replace('#', ''),
  );
}
/**
 * Escapes text for safe display in a chat whisper. Converts HTML-significant and
 * Roll20-parser-significant characters to HTML entities so arbitrary sheet content
 * (attribute names/values that contain `@{}`, `%{}`, `[[ ]]`, `?{}`, `#macro`, etc.)
 * is shown literally instead of being executed — which would emit "Unable to find
 * ability …" / roll SyntaxError noise. Use for any sheet/marker-derived debug output.
 *
 * @param {string|number|undefined} text - Raw text to display.
 * @returns {string} Entity-escaped, display-safe text.
 */
export function escapeForChat(text) {
  const entities = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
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
  // Single pass: each source char is replaced once, so the inserted entities (which
  // themselves contain '&' and '#') are not re-escaped.
  return String(text ?? '').replace(/[&<>[\]{}@%?#|`~]/g, (ch) => entities[ch]);
}

/**
 * Escapes text for HTML (handouts, attribute values and button labels).
 *
 * @param {*} text - Value to escape.
 * @returns {string} HTML-safe text.
 */
export function escapeHtml(text) {
  return String(text ?? '').replaceAll(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
}

/**
 * Makes text safe inside a Roll20 query (?{…}): drops the characters that end or split it.
 *
 * @param {*} text - Text.
 * @returns {string} Query-safe text.
 */
export function queryText(text) {
  return String(text ?? '')
    .replaceAll(/[|,{}]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}
