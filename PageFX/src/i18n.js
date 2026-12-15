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

// Keeps left-to-right text in order inside right-to-left text.
const LTR_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

// What ends a left-to-right run: Hebrew, or a quotation mark (as escapeHtml
// writes it). The group makes split() keep them.
const RTL_TEXT = /(\p{Script=Hebrew}+|&quot;)/u;
const HEBREW = /\p{Script=Hebrew}/u;

// Spaces and punctuation before and after a run, which belong to the sentence.
const BEFORE_RUN = ' \n\t.,:;•·✦)';
const AFTER_RUN = ' \n\t.,:;•·✦(';

/**
 * Says whether every bracket in a piece of text is both opened and closed.
 *
 * @param {string} text Text.
 * @returns {boolean} True when they pair up.
 */
function isBalanced(text) {
  return text.split('(').length === text.split(')').length;
}

/**
 * Says whether a run comes out in the wrong order inside right-to-left text.
 * Words and plain numbers do not; commands, ranges, "-1" and "15 ft" do.
 *
 * @param {string} run Text with no Hebrew in it.
 * @returns {boolean} True when the run needs its own direction.
 */
function needsLtr(run) {
  if (!/[\p{L}\p{N}]/u.test(run) || /^[\d.,]+$/.test(run) || !isBalanced(run)) {
    return false;
  }
  return !/^\p{L}/u.test(run) || !/[\p{L}\p{N}]$/u.test(run);
}

/**
 * Gives a run of text its own left-to-right direction if it needs one.
 *
 * @param {string} text Text between two pieces of Hebrew.
 * @param {string} before The piece before it.
 * @returns {string} HTML.
 */
function keepRunLtr(text, before) {
  // A Hebrew prefix is joined to a command by a hyphen, which is not the command's
  let start = text.startsWith('-') && HEBREW.test(before) ? 1 : 0;
  let end = text.length;
  const balanced = isBalanced(text);
  const leading = balanced ? BEFORE_RUN : `${BEFORE_RUN}(`;
  const trailing = balanced ? AFTER_RUN : `${AFTER_RUN})`;
  const isEntity = () => /&#?\w+;$/.test(text.slice(0, end));
  while (start < end && leading.includes(text[start])) {
    start++;
  }
  while (end > start && trailing.includes(text[end - 1]) && !isEntity()) {
    end--;
  }
  const run = text.slice(start, end);
  return needsLtr(run)
    ? `${text.slice(0, start)}<span style="${LTR_STYLE}">${run}</span>${text.slice(end)}`
    : text;
}

/**
 * Keeps the commands, numbers and English in a message or handout left to
 * right, so a right-to-left language does not move a command's "!" to its far
 * end. Other languages get the HTML back unchanged.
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
  const runs = (text) =>
    text
      .split(RTL_TEXT)
      .map((run, i, all) => (i % 2 ? run : keepRunLtr(run, all[i - 1] || '')))
      .join('');
  const parts = rest.map((part) => {
    const end = part.indexOf('>');
    const tag = part.slice(0, end);
    const opened = tag === 'code' ? `code style="${LTR_STYLE}"` : tag;
    const text = part.slice(end + 1);
    // Code already runs left to right
    return `<${opened}>${opened.includes('direction:ltr') ? text : runs(text)}`;
  });
  return runs(start) + parts.join('');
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

// Placeholders of the command syntax that are words; their texts are under args.
const ARG_WORDS = new Set([
  'name',
  'id',
  'count',
  'effect',
  'shortest',
  'longest',
  'across',
  'down',
  'radius',
  'n',
  'text',
  'event',
  'action',
  'options',
  'setting',
  'value',
]);

/**
 * Translates the word placeholders of a command's syntax, such as <radius> or
 * [name]. The words typed around them, such as circle|square, stay as they are.
 *
 * @param {string} text Command syntax.
 * @param {string} locale Locale code.
 * @returns {string} The syntax with its placeholders in the language.
 */
export function localiseArgs(text, locale) {
  // In a right-to-left language each word is followed by a left-to-right mark,
  // so its closing bracket, and a placeholder after it, stay in the command's
  // order: without it "<across> <down>" in Hebrew reads backwards.
  const mark = isRtl(locale) ? '\u200E' : '';
  return text.replaceAll(/([<[])([a-z]+)([>\]])/g, (whole, open, word, close) =>
    ARG_WORDS.has(word) ? open + t(`args.${word}`, locale) + mark + close : whole
  );
}
