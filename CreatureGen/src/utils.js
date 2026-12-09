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

/**
 * Writes a bonus with its sign: 3 → "+3", -1 → "-1", 0 → "+0".
 *
 * @param {number|null} n Bonus.
 * @returns {string} Signed text, or "" when there is no number.
 */
export function signed(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) {
    return '';
  }
  return n < 0 ? String(n) : `+${n}`;
}

/**
 * Puts text between a prefix and a suffix, or returns "" when there is no
 * text: `wrapIf('fly', ' (', ')')` → " (fly)".
 *
 * @param {string|null|undefined} text Text.
 * @param {string} [before] Prefix.
 * @param {string} [after] Suffix.
 * @returns {string} Wrapped text, or "".
 */
export function wrapIf(text, before = ' ', after = '') {
  return text ? before + text + after : '';
}

/**
 * Returns the modifier for an ability score.
 *
 * @param {number|null} score Score, or null for a creature without the ability.
 * @returns {number} Modifier (0 for no score).
 */
export function abilityMod(score) {
  return typeof score === 'number' ? Math.floor((score - 10) / 2) : 0;
}

/**
 * Finds a player by display name, without regard to case.
 *
 * @param {string} name Display name.
 * @returns {object|null} Roll20 player.
 */
export function findPlayer(name) {
  const wanted = toText(name).toLowerCase();
  if (!wanted) {
    return null;
  }
  return (
    findObjs({ _type: 'player' }).find(
      (p) => toText(p.get('_displayname') || p.get('displayname')).toLowerCase() === wanted
    ) || null
  );
}

/**
 * Says whether a player is a GM. Commands from other Mods count as the GM.
 *
 * @param {string} playerId Roll20 player ID.
 * @returns {boolean} True for a GM or a Mod.
 */
export function isGm(playerId) {
  return playerId === 'API' || (typeof playerIsGM === 'function' && playerIsGM(playerId));
}

/**
 * Reads an object's text field that Roll20 only gives through a callback
 * (notes, gmnotes, bio).
 *
 * @param {object} obj Roll20 character or handout.
 * @param {string} field Field name.
 * @returns {Promise<string>} The field's text ("" when empty).
 */
export function readField(obj, field) {
  return new Promise((resolve) => {
    obj.get(field, (text) => resolve(text === 'null' || text == null ? '' : String(text)));
  });
}
