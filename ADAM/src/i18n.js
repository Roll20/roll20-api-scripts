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
 * Returns true when a locale renders right-to-left.
 *
 * @param {string} locale Locale code.
 * @returns {boolean} True for RTL locales.
 */
export function isRtlLocale(locale) {
  const lang = getLocale(locale);
  return LOCALE_DEFINITIONS.some((def) => def.code === lang && def.direction === 'rtl');
}

/**
 * Returns the text direction CSS for a locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getDirectionStyle(locale) {
  return isRtlLocale(locale) ? 'direction:rtl;text-align:right;' : '';
}

// Keeps code left to right inside right-to-left text.
const LTR_CODE_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

// A chat command with the words, --flags and <values> after it.
const COMMAND_IN_TEXT = /![a-z][\w-]*(?: [a-z&-][\w&;|-]*)*/gi;

// The Mod's name (and version), whose last full stop would move to the other end.
const NAME_IN_TEXT = /A\.D\.A\.M\.(?: v?\d[\d.]*)?/g;

/**
 * Returns the CSS that keeps code left to right in a right-to-left locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getCodeDirectionStyle(locale) {
  return isRtlLocale(locale) ? LTR_CODE_STYLE : '';
}

/**
 * Keeps a word or list that is not in the reader's language left to right.
 *
 * @param {string} html Trusted HTML.
 * @param {string} locale Locale code of the text around it.
 * @returns {string} HTML, unchanged for left-to-right locales.
 */
export function keepLtr(html, locale) {
  return isRtlLocale(locale) ? `<span style="${LTR_CODE_STYLE}">${html}</span>` : html;
}

/**
 * Keeps a block of English, such as the command reference, left to right.
 *
 * @param {string} html Trusted HTML.
 * @param {string} locale Locale code of the text around it.
 * @returns {string} HTML, unchanged for left-to-right locales.
 */
export function keepBlockLtr(html, locale) {
  return isRtlLocale(locale) ? `<div style="direction:ltr;text-align:left">${html}</div>` : html;
}

/**
 * Keeps the chat commands shown in a message or handout left to right, so a
 * right-to-left language does not move a command's "!" to its far end. Other
 * languages get the HTML back unchanged.
 *
 * @param {string} html Trusted HTML, in which text and attributes escape < and >.
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function keepCodeLtr(html, locale) {
  if (!isRtlLocale(locale)) return html;
  // Only text is searched: a tag holds the commands of links
  const ltr = (code) => keepLtr(code, locale);
  const spans = (text) => text.replaceAll(COMMAND_IN_TEXT, ltr).replaceAll(NAME_IN_TEXT, ltr);
  const [start, ...rest] = html.split('<');
  let inCode = false;
  const parts = rest.map((part) => {
    const end = part.indexOf('>');
    const tag = part.slice(0, end);
    const text = part.slice(end + 1);
    if (/^\/?code\b/.test(tag)) {
      inCode = !tag.startsWith('/');
    }
    return `<${tag}>${inCode ? text : spans(text)}`;
  });
  return spans(start) + parts.join('');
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
    if (current == null || typeof current !== 'object') return undefined;
    current = current[part];
  }
  return current;
}

/**
 * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
 * Falls back to en-US when the key is missing in the requested locale.
 * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
 *
 * @param {string} key Dot-separated translation key (e.g. 'errors.noTokenSelected').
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

  if (typeof value !== 'string') return key;

  return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
