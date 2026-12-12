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
 * Gives a built-in pack's English word (a button, heading, skill or result)
 * in a language. The pack and the saved deck keep the English, so a word the
 * locales do not know, such as a row's name or a word from a GM's own pack,
 * is shown as it is.
 *
 * @param {string} text English text.
 * @param {string} locale Locale code.
 * @returns {string} Text to show.
 */
export function packWord(text, locale) {
  const key = String(text ?? '')
    .replaceAll(/[^A-Za-z\d]+(.?)/g, (_, next) => next.toUpperCase())
    .replace(/^./, (first) => first.toLowerCase());
  const found = key ? tRaw(`packWords.${key}`, locale) : undefined;
  return typeof found === 'string' ? found : text;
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

// Keeps text left to right inside right-to-left text.
const LTR_STYLE = 'direction:ltr;unicode-bidi:embed;display:inline-block;';

// Hebrew and Arabic letters.
const RTL_LETTER = /[\u0590-\u08FF]/;

// What is not a letter, in text that has to look the same as code.
const NOT_PLAIN = /[^\w\s]/;

// The entities escapeHtml and escapeForChat use for what is part of code (not quotes).
const ENTITY = '&(?:[gl]t|amp|#(?:35|37|6[34]|9[136]|12[3-6]));';
const ENTITIES = new RegExp(ENTITY, 'g');

// A word in Latin letters, numbers or code, in escaped text. A full stop,
// comma or colon at its end, quotes and round brackets belong to the sentence,
// and so does a hyphen that joins it to a Hebrew word.
const LATIN_WORD = String.raw`(?:(?<![֐-ࣿ])-|[\w!$%@{}|=+*/~…]|[.,:](?=[\w%&@{…])|${ENTITY})+`;
const LATIN_WORDS = new RegExp(`${LATIN_WORD}(?: ${LATIN_WORD})*`, 'gu');

// What right-to-left text would turn round: a command, an option, a
// placeholder, a signed number or a sum such as 1 / 3.
const CODE = new RegExp(String.raw`[!$%@{}|=+]|(?<!\w)--?\w|\d / \d|${ENTITY}`);

/**
 * Wraps HTML so that it reads from left to right.
 *
 * @param {string} html Trusted HTML.
 * @returns {string} HTML.
 */
function ltr(html) {
  return `<span style="${LTR_STYLE}">${html}</span>`;
}

/**
 * Keeps what is not Hebrew in a piece of text left to right, where it
 * matters.
 *
 * @param {string} text Escaped text without tags.
 * @returns {string} HTML.
 */
function keepTextLtr(text) {
  if (RTL_LETTER.test(text)) {
    return text.replaceAll(LATIN_WORDS, (words) =>
      /[a-z\d]/i.test(words.replaceAll(ENTITIES, '')) && CODE.test(words) ? ltr(words) : words
    );
  }
  // A name, a number, English: whole, but for what joins it to its neighbours
  const core = text.replace(/^[\s:,]+/, '');
  return /[a-z\d]/i.test(core) && NOT_PLAIN.test(core)
    ? text.slice(0, text.length - core.length) + ltr(core)
    : text;
}

/**
 * Keeps the commands, sums, numbers and English in a message or handout left
 * to right, so a right-to-left language does not move a command's "!" to its
 * far end or turn "1 / 3" round. Other languages get the HTML back unchanged.
 *
 * @param {string} html Trusted HTML, with "<" and ">" escaped in its text and attributes.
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
    return `<${part.slice(0, end)}${keepTextLtr(part.slice(end))}`;
  });
  return keepTextLtr(start) + parts.join('');
}

/**
 * Turns a style round in a right-to-left locale: what sits at the left goes
 * to the right, and the other way about.
 *
 * @param {string} style CSS declarations.
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, unchanged for left-to-right locales.
 */
export function sideStyle(style, locale) {
  return isRtl(locale)
    ? style.replaceAll(/\b(?:left|right)\b/g, (side) => (side === 'left' ? 'right' : 'left'))
    : style;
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
