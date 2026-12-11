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

// Keeps code left to right inside right-to-left text: a block of code, and code in a sentence.
const LTR_BLOCK_STYLE = 'direction:ltr;text-align:left;';
const LTR_CODE_STYLE = `${LTR_BLOCK_STYLE}unicode-bidi:embed;display:inline-block;`;

/**
 * Returns the CSS that keeps code in a sentence left to right in a right-to-left locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getCodeDirectionStyle(locale) {
  return isRtl(locale) ? LTR_CODE_STYLE : '';
}

/**
 * Returns the CSS that keeps a block of code or English left to right in a right-to-left locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getLtrBlockStyle(locale) {
  return isRtl(locale) ? LTR_BLOCK_STYLE : '';
}

// Invisible marks: "the text up to the end mark runs left to right" or "runs the way its first letter does".
const LTR_ISOLATE = '\u2066';
const AUTO_ISOLATE = '\u2068';
const END_ISOLATE = '\u2069';
const LTR_MARK = '\u200E';

/**
 * Says whether text has any Hebrew in it.
 *
 * @param {*} text Text.
 * @returns {boolean} True when it has.
 */
export const hasHebrew = (text) => /\p{Script=Hebrew}/u.test(String(text));

/**
 * Sets a name, a number or other text apart from the sentence round it in a right-to-left locale, with invisible
 * marks, so that its brackets, signs and spaces stay in order: left to right when it has no Hebrew, otherwise the
 * way its first letter runs. Other languages get it back unchanged.
 *
 * @param {*} text Text or inline HTML.
 * @param {string} locale Locale code.
 * @returns {*} The same text, marked for a right-to-left locale.
 */
export function isolate(text, locale) {
  if (text === '' || !isRtl(locale)) {
    return text;
  }
  return `${hasHebrew(text) ? AUTO_ISOLATE : LTR_ISOLATE}${text}${END_ISOLATE}`;
}

/**
 * Sets a value apart from the sentence it goes in when it has English letters.
 *
 * @param {string} text Value.
 * @param {string} locale Locale code.
 * @returns {string} The value, marked for a right-to-left locale.
 */
const isolateWords = (text, locale) => (/[a-z]/i.test(text) ? isolate(text, locale) : text);

// Where code starts in escaped text: an option (--radius, also straight after a Hebrew letter), a command (!smartaoe),
// a colour (#ff0000, not an entity), a multiplication (*0.5), a roll (<<8d6>>, [[8d6]]) or a caster's attribute (a{…}).
const CODE_START = [
  '--(?=[a-z])',
  String.raw`(?<![\p{L}\p{N}])(?:!(?=[a-z])|a(?=&#123;))`,
  String.raw`(?<![\p{L}\p{N}&])#(?=[\da-fr])`,
  String.raw`[*](?=\d)`,
  '&lt;&lt;',
  '&#91;&#91;',
].join('|');

// The rest of a word of code. A full stop or comma at its end, and quotes, belong to the sentence.
const CODE_WORD = String.raw`(?:[\w:=|~/*…-]|[.,](?=\w)|&(?:[gl]t|amp|#(?!0?39;)\d+);)+`;

// Code, with the English words and options after it (--aoeType|circle, float --radius|15ft).
const CODE_IN_TEXT = new RegExp(`(?:${CODE_START})${CODE_WORD}(?:,? (?=[a-z]|--)${CODE_WORD})*`, 'giu');

// A number before an English word (20 ft) or another number (0–1), which right to left would turn round.
const NUMBER_IN_TEXT = /(?<![\p{L}\p{N}.])\d+(?= [a-z]|–\d)/giu;

/**
 * Keeps the commands, options and other code shown in a message or handout left to right, so a right-to-left
 * language does not move a command's "!" to its far end. Code that is left to right already is left alone, and other
 * languages get the HTML back unchanged.
 *
 * @param {string} html Trusted HTML, with "<" and ">" escaped in its text and attributes.
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function keepCodeLtr(html, locale) {
  if (!isRtl(locale)) {
    return html;
  }
  const marked = (text) =>
    text
      .replaceAll(NUMBER_IN_TEXT, `${LTR_MARK}$&`)
      .replaceAll(CODE_IN_TEXT, (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`);
  //only text is searched: a tag holds the commands of links
  const [start, ...rest] = html.split('<');
  let codeEnd = ''; //the closing tag of the code being passed over
  const parts = rest.map((part) => {
    const end = part.indexOf('>');
    const tag = part.slice(0, end);
    const text = part.slice(end + 1);
    if (codeEnd) {
      codeEnd = tag === codeEnd ? '' : codeEnd;
    } else if (tag.includes(LTR_BLOCK_STYLE)) {
      codeEnd = `/${tag.split(' ', 1)[0]}`;
    }
    return `<${tag}>${codeEnd ? text : marked(text)}`;
  });
  return marked(start) + parts.join('');
}

/**
 * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
 * Falls back to en-US when the key is missing in the requested locale.
 * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
 * In a right-to-left locale, values with English letters are set apart from the sentence (not an option's name after
 * "--", which keepCodeLtr keeps in one piece).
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

  return value.replaceAll(/(--)?\{(\w+)\}/g, (whole, dashes, k) => {
    if (!(k in vars)) {
      return whole;
    }
    const text = String(vars[k]);
    return dashes ? dashes + text : isolateWords(text, lang);
  });
}
