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

// Words of code or plain Latin text with single spaces between them, with any
// <placeholders> (escaped): the whole of "!eyesonly trigger set save dex --dc 13".
const LATIN_WORDS =
  /(?:[!/\w+-][\w+,-]*|&lt;[\w,;]+&gt;)(?: (?:[!/\w+-][\w+,-]*|&lt;[\w,;]+&gt;))*/g;

// What makes such words code: a !command, a --option or a /sr.
const CODE_MARK = /(?:^| )(?:[!/]|--)[a-z]/;

// An API call such as GMEyesOnly.roll(), or dice such as "2d20 (4, ~17~)".
const CALL_OR_DICE = /GMEyesOnly\.\w+\(\)|\d{1,3}d\w{1,4} \([\d~, -]+\)/g;

// A number with a sign, but not the hyphen that joins a word to a number.
const SIGNED_NUMBER = /(?<![\p{L}\p{N}])[+-]\d/gu;

const LTR_MARK = String.fromCodePoint(0x200e);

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
 * Marks the code and the signed numbers in a piece of text as left to right.
 *
 * @param {string} text Escaped text, no tags.
 * @returns {string} HTML.
 */
function markCode(text) {
  const ltr = (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`;
  return text
    .replaceAll(LATIN_WORDS, (words) => (CODE_MARK.test(words) ? ltr(words) : words))
    .replaceAll(CALL_OR_DICE, ltr)
    .replaceAll(SIGNED_NUMBER, (number) => LTR_MARK + number);
}

/**
 * Keeps the commands, dice and signed numbers shown in a message or handout
 * left to right, so a right-to-left language does not move a command's "!"
 * or a number's "+" to its far end. Other languages get the HTML back
 * unchanged.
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
    const end = part.indexOf('>') + 1;
    return `<${part.slice(0, end)}${markCode(part.slice(end))}`;
  });
  return markCode(start) + parts.join('');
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
