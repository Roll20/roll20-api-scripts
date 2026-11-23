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
 * Reads a number from a value, accepting "+3" and " 4 ".
 *
 * @param {*} value Value.
 * @returns {number|null} Number, or null when it is not one.
 */
export function toNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  const text = toText(value).replace(/^\+/, '');
  if (!/^-?\d+(\.\d+)?$/.test(text)) {
    return null;
  }
  return Number(text);
}

/**
 * Keeps a number between two limits.
 *
 * @param {number} n Number.
 * @param {number} lo Lowest.
 * @param {number} hi Highest.
 * @returns {number} Clamped number.
 */
export function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

/**
 * Formats a modifier with its sign.
 *
 * @param {number} n Modifier.
 * @returns {string} "+3", "-1" or "+0".
 */
export function signed(n) {
  return n < 0 ? String(n) : `+${n}`;
}

/**
 * Makes text safe inside a Roll20 roll label (`1d20+3[Label]`).
 *
 * @param {string} text Text.
 * @returns {string} Text without brackets, braces or bars.
 */
export function labelText(text) {
  return toText(text)
    .replaceAll(/[[\]{}|]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

/**
 * Splits command text into words, keeping "double quoted" phrases together.
 *
 * @param {string} text Command text.
 * @returns {string[]} Words in order.
 */
export function tokenize(text) {
  const words = [];
  const pattern = /"([^"]*)"?|(\S+)/g;
  for (const match of toText(text).matchAll(pattern)) {
    words.push(match[1] === undefined ? match[2] : match[1].trim());
  }
  return words;
}

/**
 * Splits a list written with commas or semicolons.
 *
 * @param {string} text List.
 * @returns {string[]} Items.
 */
export function splitList(text) {
  return toText(text)
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Returns true when a graphic is a token (not a card or map image).
 *
 * @param {object} obj Roll20 object.
 * @returns {boolean} True for tokens.
 */
export function isToken(obj) {
  return Boolean(obj) && obj.get('_type') === 'graphic' && obj.get('_subtype') === 'token';
}

/**
 * Returns a token's name, or its character's name.
 *
 * @param {object} token Roll20 graphic.
 * @returns {string} Name.
 */
export function tokenName(token) {
  const name = toText(token?.get('name'));
  if (name) {
    return name;
  }
  const ch = token ? getObj('character', token.get('represents')) : null;
  return ch ? toText(ch.get('name')) : '';
}

/**
 * Returns the IDs of every GM in the game.
 *
 * @returns {string[]} GM player IDs.
 */
export function getGmPlayerIds() {
  return findObjs({ _type: 'player' })
    .filter((player) => playerIsGM(player.id))
    .map((player) => player.id);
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
 * Returns a short random ID.
 *
 * @returns {string} ID.
 */
export function shortId() {
  return Math.random().toString(36).slice(2, 8);
}
