import { DEFAULT_LOCALE, LOCALE_ALIASES, LOCALE_DEFINITIONS, TRANSLATIONS, VALID_LOCALES } from './locales/index.js';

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
  return found || Object.entries(LOCALE_ALIASES).find(([alias]) => alias.toLowerCase() === normalized)?.[1] || '';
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
  return value === undefined && lang !== DEFAULT_LOCALE ? getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts) : value;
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

/**
 * Keeps a range, a pair or a value ("0–100", "50 / 75", "#FF0000") in its own order in a
 * right-to-left language, with an invisible left-to-right mark at each end. Other
 * languages get the text back unchanged.
 *
 * @param {*} text Text or HTML.
 * @param {string} locale Locale code.
 * @returns {string} The same, marked for a right-to-left locale.
 */
export function markLtr(text, locale) {
  const mark = isRtl(locale) ? String.fromCodePoint(0x200e) : '';
  return `${mark}${text}${mark}`;
}

// Keeps code left to right inside right-to-left text.
const LTR_CODE_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

// The same for an id, which may be too long for its table cell and so has to wrap.
const LTR_ID_STYLE = 'direction:ltr;unicode-bidi:embed;';

// A chat command with the words, numbers, <values> and [choices] after it (escaped). The
// group makes split() keep the commands.
const COMMAND_IN_TEXT = /(![a-z][\w-]*(?: (?:[\w-]+|&lt;[^&]*&gt;|\[[^\]]*\]))*)/i;

// A word with a hyphen before it, such as an effect's id (not a hyphen inside a word).
const HYPHENED_IN_TEXT = /(?<![\p{L}\p{N}])-[a-z][\w-]*/giu;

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
 * Marks the commands and ids in a piece of text as left to right.
 *
 * @param {string} text Text (no tags).
 * @returns {string} HTML.
 */
function codeSpans(text) {
  const ltr = (style) => (code) => `<span style="${style}">${code}</span>`;
  // Every second part is a command
  return text
    .split(COMMAND_IN_TEXT)
    .map((part, i) => (i % 2 ? ltr(LTR_CODE_STYLE)(part) : part.replaceAll(HYPHENED_IN_TEXT, ltr(LTR_ID_STYLE))))
    .join('');
}

/**
 * Keeps the chat commands shown in a message or handout left to right, so a right-to-left
 * language does not move a command's "!" to its far end. Other languages get the HTML back unchanged.
 *
 * @param {string} html Trusted HTML.
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function keepCodeLtr(html, locale) {
  if (!isRtl(locale)) return html;
  // Only text is searched: a tag holds the commands of links
  const [start, ...rest] = html.split('<');
  const parts = rest.map((part) => {
    const end = part.indexOf('>');
    const tag = part.slice(0, end + 1);
    const text = part.slice(end + 1);
    // Code that already runs left to right is left alone
    return `<${tag}${tag.includes('direction:ltr;') ? text : codeSpans(text)}`;
  });
  return codeSpans(start) + parts.join('');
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
