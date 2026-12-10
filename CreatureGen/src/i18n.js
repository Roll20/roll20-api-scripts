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

// Keeps a block of English, such as a creature's own text, left to right.
const LTR_BLOCK_STYLE = 'direction:ltr;text-align:left;';

// Keeps code left to right inside right-to-left text.
const LTR_CODE_STYLE = `${LTR_BLOCK_STYLE}unicode-bidi:embed;display:inline-block;`;

// A chat command, with the plain words and options after it.
const COMMAND_IN_TEXT = /(![a-z][\w-]*(?: -{0,2}[a-z][\w-]*)*)/i;

// An option such as --update (not a hyphen inside a word).
const OPTION_IN_TEXT = /(?<![\p{L}\p{N}])--?[a-z][\w-]*/giu;

// A bonus such as +3 (not a range such as 19-20). Right to left would show
// its sign on the wrong side; an invisible left-to-right mark stops that.
const BONUS_IN_TEXT = /(?<![\p{L}\p{N}])[+-]\d/gu;

/**
 * Returns the CSS that keeps a block of English left to right in a
 * right-to-left locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getEnglishDirectionStyle(locale) {
  return isRtl(locale) ? LTR_BLOCK_STYLE : '';
}

/**
 * Keeps a piece of English left to right inside right-to-left text, with
 * invisible isolate marks, so it works in button labels and escaped text too.
 * Other languages get it back unchanged.
 *
 * @param {string} text Text or inline HTML.
 * @param {string} locale Locale code.
 * @returns {string} The same text, marked for a right-to-left locale.
 */
export function isolateEnglish(text, locale) {
  return text && isRtl(locale) ? `\u2066${text}\u2069` : text;
}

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
 * Keeps the commands, options and bonuses in a piece of text left to right.
 *
 * @param {string} text Text between two tags.
 * @returns {string} HTML.
 */
function ltrSpans(text) {
  const ltr = (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`;
  // split keeps the commands it splits on, at the odd places
  return text
    .split(COMMAND_IN_TEXT)
    .map((part, i) =>
      i % 2 ? ltr(part) : part.replaceAll(OPTION_IN_TEXT, ltr).replaceAll(BONUS_IN_TEXT, '\u200E$&')
    )
    .join('');
}

/**
 * Keeps the chat commands and bonuses shown in a message or handout left to
 * right, so a right-to-left language does not move a command's "!" or a
 * bonus's "+" to its far end. Other languages get the HTML back unchanged.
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
  let inCode = false;
  const parts = rest.map((part) => {
    const end = part.indexOf('>');
    const tag = part.slice(0, end);
    const text = part.slice(end + 1);
    if (/^\/?code\b/.test(tag)) {
      inCode = !tag.startsWith('/');
    }
    const opened = tag === 'code' ? `code style="${LTR_CODE_STYLE}"` : tag;
    return `<${opened}>${inCode ? text : ltrSpans(text)}`;
  });
  return ltrSpans(start) + parts.join('');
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
