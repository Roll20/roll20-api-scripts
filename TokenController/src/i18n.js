import {
  DEFAULT_LOCALE,
  LOCALE_ALIASES,
  LOCALE_DEFINITIONS,
  TRANSLATIONS,
  VALID_LOCALES,
} from './locales/index.js';

export {
  DEFAULT_LOCALE,
  LOCALE_DEFINITIONS,
  LOCALE_LABELS,
  SUPPORTED_LOCALE_LIST,
  SUPPORTED_LOCALES,
  VALID_LOCALES,
} from './locales/index.js';

/**
 * Returns the canonical locale for a supported locale string or alias.
 * Matching is case-insensitive after exact matches are checked.
 *
 * @param {string} lang Locale string or alias (e.g. 'en', 'fr', 'zh-TW').
 * @returns {string} Canonical locale code, or an empty string when unsupported.
 */
export function normalizeLocale(lang) {
  const s = typeof lang === 'string' ? lang.trim() : '';
  if (VALID_LOCALES.has(s)) {
    return s;
  }
  if (Object.hasOwn(LOCALE_ALIASES, s)) {
    return LOCALE_ALIASES[s];
  }
  const normalized = s.toLowerCase();
  const found = Array.from(VALID_LOCALES).find((locale) => locale.toLowerCase() === normalized);
  return (
    found ||
    Object.entries(LOCALE_ALIASES).find(([alias]) => alias.toLowerCase() === normalized)?.[1] ||
    ''
  );
}

/**
 * Returns a valid canonical locale, falling back to the default when unsupported.
 *
 * @param {string} lang Locale string to validate.
 * @returns {string} Validated canonical locale.
 */
export function getLocale(lang) {
  return normalizeLocale(lang) || DEFAULT_LOCALE;
}

/**
 * Navigates a nested object following dot-separated key path segments.
 *
 * @param {object} obj Root object.
 * @param {string[]} parts Key path segments.
 * @returns {*} Value at the path, or undefined.
 */
function getNestedValue(obj, parts) {
  let current = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') {
      return undefined;
    }
    current = current[part];
  }
  return current;
}

/**
 * Returns the raw translated value (string, array or object) for a key,
 * falling back to en-US when the key is missing in the requested locale.
 *
 * @param {string} key Dot-separated translation key.
 * @param {string} locale Locale code.
 * @returns {*} Raw value, or undefined when not found.
 */
export function tRaw(key, locale) {
  const lang = getLocale(locale);
  const parts = key.split('.');
  const value = getNestedValue(TRANSLATIONS[lang], parts);
  return value === undefined && lang !== DEFAULT_LOCALE
    ? getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts)
    : value;
}

/**
 * Says whether a locale is written from right to left.
 *
 * @param {string} locale Locale code.
 * @returns {boolean} True for a right-to-left locale.
 */
export function isRtl(locale) {
  const lang = getLocale(locale);
  return LOCALE_DEFINITIONS.find((d) => d.code === lang)?.direction === 'rtl';
}

/**
 * Returns the text direction CSS for a locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getDirectionStyle(locale) {
  return isRtl(locale) ? 'direction:rtl;text-align:right;' : '';
}

// Keeps code left to right inside right-to-left text.
const LTR_CODE_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

// Letters of the right-to-left scripts (Hebrew, Arabic and their neighbours).
const RTL_LETTER = /[\u0590-\u08FF]/;

// A chat command with the words, options and <placeholders> after it. In one
// group, so that splitting text by it keeps the commands.
const COMMAND_IN_TEXT =
  /(![a-z](?:&lt;[^&<>]*&gt;|[\w#|/;\u2026[\]-]|&[lg]t;| (?=[\w#|/![-]|&lt;))*)/i;

// An option such as --ids, or #id (not a hyphen inside a word, nor &#039;).
const OPTION_IN_TEXT = /(?<![\p{L}\p{N}&])(?:--?|#)[a-z][\w-]*/giu;

/**
 * Returns the CSS that keeps code left to right in a right-to-left locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getCodeDirectionStyle(locale) {
  return isRtl(locale) ? LTR_CODE_STYLE : '';
}

/**
 * Keeps a piece of text left to right in a right-to-left locale, when none
 * of it is in a right-to-left script: "English (English)" would otherwise
 * have its last bracket at the wrong end.
 *
 * @param {string} html Trusted HTML of one piece of text.
 * @param {string} locale Locale code.
 * @returns {string} HTML, unchanged for left-to-right locales.
 */
export function keepLtr(html, locale) {
  return isRtl(locale) && !RTL_LETTER.test(html)
    ? `<span style="${LTR_CODE_STYLE}">${html}</span>`
    : html;
}

/**
 * Keeps the commands and options in some text left to right.
 *
 * @param {string} text Text between two HTML tags.
 * @returns {string} HTML.
 */
function commandsLtr(text) {
  const ltr = (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`;
  // Every second part is a command; its own options stay in its piece
  return text
    .split(COMMAND_IN_TEXT)
    .map((part, i) => (i % 2 ? ltr(part) : part.replaceAll(OPTION_IN_TEXT, ltr)))
    .join('');
}

/**
 * Keeps the chat commands and step codes shown in a message or handout left
 * to right, so a right-to-left language does not move a command's "!" to its
 * far end. Other languages get the HTML back unchanged.
 *
 * @param {string} html Trusted HTML.
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function keepCodeLtr(html, locale) {
  if (!isRtl(locale)) {
    return html;
  }
  // Only text is searched: a tag holds the commands of links
  const [start, ...rest] = html.split('<');
  const parts = rest.map((part) => {
    const end = part.indexOf('>');
    const tag = part.slice(0, end);
    const text = part.slice(end + 1);
    if (tag === 'code') {
      // A route's step code, or a description of it in words
      return `<code>${keepLtr(text, locale)}`;
    }
    // Text already kept left to right is whole as it is
    return `<${tag}>${tag.includes('unicode-bidi') ? text : commandsLtr(text)}`;
  });
  return commandsLtr(start) + parts.join('');
}

/**
 * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
 * Falls back to en-US when the key is missing in the requested locale.
 * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
 *
 * @param {string} key Dot-separated translation key (e.g. 'errors.noTokensSelected').
 * @param {string} locale Locale code.
 * @param {object} [vars] Interpolation variables mapped to {placeholder} names.
 * @returns {string} Translated and interpolated string. Returns the key when not found.
 */
export function t(key, locale, vars = {}) {
  return translate(key, locale, vars);
}

// Placeholders of the command syntax that are words, and their keys under args
const ARG_KEYS = {
  route: 'route',
  name: 'name',
  code: 'code',
  leader: 'leader',
  follower: 'follower',
  option: 'option',
  value: 'value',
  setting: 'setting',
  'new name': 'newName',
  json: 'json',
  ms: 'ms',
  path: 'path',
};

/**
 * Translates the word placeholders of a command's syntax, such as <route>.
 * The command words around them stay as they are typed.
 *
 * @param {string} text Command syntax.
 * @param {string} locale Locale code.
 * @returns {string} The syntax with its placeholders in the language.
 */
export function localiseArgs(text, locale) {
  return text.replaceAll(/<([a-z ]+)>/g, (whole, word) =>
    Object.hasOwn(ARG_KEYS, word) ? `<${translate('args.' + ARG_KEYS[word], locale)}>` : whole
  );
}

/**
 * Looks a text up and fills in its placeholders.
 *
 * @param {string} key Dot path of the text.
 * @param {string} locale Locale code.
 * @param {object} vars Values for the placeholders.
 * @returns {string} The text, or the key when there is none.
 */
function translate(key, locale, vars = {}) {
  const lang = getLocale(locale);
  const parts = key.split('.');
  let value = getNestedValue(TRANSLATIONS[lang], parts);

  if (value === undefined && lang !== DEFAULT_LOCALE) {
    value = getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts);
  }

  if (typeof value !== 'string') {
    return key;
  }

  return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
