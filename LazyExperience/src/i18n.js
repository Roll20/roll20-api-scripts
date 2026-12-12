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

// An invisible character that makes what is next to it run left to right.
const LTR_MARK = String.fromCodePoint(0x200e);

// One word of a command, in escaped text (so <xp> and [reason] are entities). A
// full stop or comma at its end belongs to the sentence.
const CODE_WORD = String.raw`(?:[\w-]|[,.](?=\w)|&lt;\w+&gt;|&#[1-9]\d*;)+`;

// A command (!lazyxp) or an option (--ids), with the words in Latin letters after
// it. The hyphen that joins a Hebrew "in" to an option is left out.
const CODE_IN_TEXT = new RegExp(
  String.raw`(?:--|(?<![\p{L}\p{N}])!)(?=[a-z])${CODE_WORD}(?: !?${CODE_WORD})*`,
  'giu'
);

// Option words in Latin letters, such as "end:" or "public, whisper", which a
// right-to-left sentence would otherwise read in the wrong order. Words in capitals
// (Roll20, XP) are names, and a word inside an entity (&amp;) is left alone.
const OPTION_IN_TEXT = new RegExp(
  String.raw`(?<![\p{L}\p{N}&#;-])[a-z](?:${CODE_WORD})?(?: [a-z](?:${CODE_WORD})?)*`,
  'gu'
);

// A signed number (+50, but not the "-0" of a word joined to a number), and a
// range of levels (1–3 or 14+).
const SIGNED_IN_TEXT = /(?<![\p{L}\p{N}])[+-]\d/gu;
const RANGE_IN_TEXT = /\d{1,3}(?:–\d{1,3}|\+)/g;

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
 * Returns what goes before a line that starts with an amount ("50 XP — Dragon") so
 * a right-to-left language does not move the amount to the far end.
 *
 * @param {string} locale Locale code.
 * @returns {string} An invisible mark, empty for left-to-right locales.
 */
export function getLtrMark(locale) {
  return isRtl(locale) ? LTR_MARK : '';
}

/**
 * Keeps the commands, option words, signed numbers and ranges in a piece of text
 * left to right.
 *
 * @param {string} text Escaped text (no tags).
 * @returns {string} HTML.
 */
function ltrParts(text) {
  const ltr = (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`;
  const words = (part) => part.replaceAll(OPTION_IN_TEXT, ltr);
  // Commands first, so their words are not marked twice; then the option words
  // between them.
  let html = '';
  let last = 0;
  for (const match of text.matchAll(CODE_IN_TEXT)) {
    html += words(text.slice(last, match.index)) + ltr(match[0]);
    last = match.index + match[0].length;
  }
  return (html + words(text.slice(last)))
    .replaceAll(SIGNED_IN_TEXT, (number) => LTR_MARK + number)
    .replaceAll(RANGE_IN_TEXT, (range) => LTR_MARK + range + LTR_MARK);
}

/**
 * Keeps the chat commands and numbers shown in a message or handout left to right,
 * so a right-to-left language does not move a command's "!" or a number's sign to
 * its far end. Other languages get the HTML back unchanged.
 *
 * @param {string} html Trusted HTML, with "<" and ">" escaped in its text and attributes.
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function keepCodeLtr(html, locale) {
  if (!isRtl(locale)) {
    return html;
  }
  // Only text is searched: a tag holds the commands of links. Text that is code
  // already (the handouts' tables) is left alone.
  const [start, ...rest] = html.split('<');
  const parts = rest.map((part) => {
    const end = part.indexOf('>') + 1;
    const tag = part.slice(0, end);
    const text = part.slice(end);
    return `<${tag}${tag.includes(LTR_CODE_STYLE) ? text : ltrParts(text)}`;
  });
  return ltrParts(start) + parts.join('');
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
