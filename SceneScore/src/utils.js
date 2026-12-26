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
  if (['on', 'true', 'yes', '1'].includes(text)) {
    return true;
  }
  if (['off', 'false', 'no', '0'].includes(text)) {
    return false;
  }
  return null;
}

/**
 * Returns true when a player may act as GM: a real GM, or another Mod
 * sending commands with sendChat.
 *
 * @param {string} playerId Roll20 player ID.
 * @param {string} apiId The ID Roll20 gives Mod messages.
 * @returns {boolean} True for GMs and Mods.
 */
export function isGmOrMod(playerId, apiId) {
  return playerId === apiId || playerIsGM(playerId);
}

/**
 * Makes text safe inside a Roll20 roll query option (`?{Q|label,value}`).
 *
 * @param {string} text Text.
 * @returns {string} Text without the characters that end a query option.
 */
export function queryText(text) {
  return toText(text)
    .replaceAll(/[|,{}]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

/**
 * Makes a name safe to keep, show on a card and put in a chat button: one
 * line, without the characters Roll20 reads as rolls, links or queries.
 *
 * @param {*} value Name.
 * @param {number} max Longest length kept.
 * @returns {string} Clean name (may be empty).
 */
export function cleanName(value, max) {
  return toText(value)
    .slice(0, 400)
    .replaceAll('[', '(')
    .replaceAll(']', ')')
    .replaceAll(/[{}|@%*<>`\\]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim();
}

/**
 * Percent-encodes text, so that Roll20 can read nothing in it as a roll, a link or HTML.
 *
 * @param {string} text Text.
 * @returns {string} Letters, digits and % - _ . ~ only.
 */
export function encodeSafely(text) {
  return encodeURIComponent(text).replaceAll(
    /[!'()*]/g,
    (c) => `%${c.codePointAt(0).toString(16).toUpperCase()}`
  );
}

/**
 * Keeps a number between two limits.
 *
 * @param {*} value Number or text.
 * @param {number} low Lowest.
 * @param {number} high Highest.
 * @returns {number|null} Whole number, or null when it is not a number.
 */
export function clampNumber(value, low, high) {
  const text = toText(value);
  const number = Number(text);
  return text === '' || !Number.isFinite(number)
    ? null
    : Math.min(high, Math.max(low, Math.round(number)));
}
