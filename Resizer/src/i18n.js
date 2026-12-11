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

/**
 * Returns the CSS that keeps code left to right in a right-to-left locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getCodeDirectionStyle(locale) {
  return isRtl(locale) ? LTR_CODE_STYLE : '';
}

// What can come before a word and follows the sentence, not the code: an
// opening bracket or quote, or a Hebrew prefix and its hyphen.
const WORD_START = /^(?:&quot;|\(|\p{Script=Hebrew}+-)*/u;
// A bracketed word and the punctuation after it, as in "Hex (V):".
const BRACKETED = /^(\([\w-]+\))([.,:;]*)$/;

// What comes out in the wrong order in right-to-left text.
const NEEDS_LTR = [
  /![a-z]/i, // a chat command
  /(?:^| )[+-]{1,2}[a-z]/i, // an option
  /&lt;|\[|\(/, // a placeholder or a name with brackets
  /×/, // a size or a zoom factor
  /\d [a-z\d]|\d\/[a-z]/i, // a number and its unit, or two numbers
];

/**
 * Returns the length of the punctuation mark that ends a word, if one does.
 *
 * @param {string} word Word (escaped HTML text).
 * @returns {number} Characters, 0 when it ends in something else.
 */
function endMark(word) {
  if (word.endsWith('&quot;')) {
    return '&quot;'.length;
  }
  const isEntity = /&#?\w{1,9};$/.test(word);
  return !isEntity && /[).,:;]$/.test(word) ? 1 : 0;
}

/**
 * Splits a word into its opening punctuation, its core and its closing
 * punctuation. A bracketed word after another, as in "Hex (V)", stays whole.
 *
 * @param {string} word Word (escaped HTML text).
 * @param {boolean} follows True when it comes straight after a left-to-right word.
 * @returns {string[]} Start, core and end.
 */
function wordParts(word, follows) {
  const bracketed = follows && BRACKETED.exec(word);
  if (bracketed) {
    return ['', bracketed[1], bracketed[2]];
  }
  const start = WORD_START.exec(word)[0];
  const rest = word.slice(start.length);
  let length = rest.length;
  let mark = endMark(rest);
  while (mark > 0) {
    length -= mark;
    mark = endMark(rest.slice(0, length));
  }
  return [start, rest.slice(0, length), rest.slice(length)];
}

/**
 * Wraps the commands, options, placeholders and sizes in a piece of text, each
 * with the plain words next to it, so a command and its options stay together.
 *
 * @param {string} text Text between two tags (escaped HTML).
 * @returns {string} HTML.
 */
function wrapLtr(text) {
  let out = '';
  // Left-to-right words not written out yet, and the space after them
  let run = '';
  let space = '';
  const flush = () => {
    const wrap = NEEDS_LTR.some((pattern) => pattern.test(run));
    out += (wrap ? `<span style="${LTR_CODE_STYLE}">${run}</span>` : run) + space;
    run = '';
    space = '';
  };
  const pieces = text.split(/(\s+)/);
  for (const [i, piece] of pieces.entries()) {
    if (piece.trim() === '') {
      space += piece;
      continue;
    }
    const [start, core, end] = wordParts(piece, run !== '');
    if (/\p{Script=Hebrew}/u.test(core) || !/[\p{L}\p{N}×]/u.test(core)) {
      flush();
      out += piece;
      continue;
    }
    if (start !== '') {
      flush();
      out += start;
    }
    if (run === '') {
      out += space;
      space = '';
    }
    run += space + core;
    space = '';
    // A list of names after an option, as in "--pages Town, Docks", stays whole
    if (end === ',' && run.includes('--') && /^[a-z]/i.test(pieces[i + 2] ?? '')) {
      run += end;
    } else if (end !== '') {
      flush();
      out += end;
    }
  }
  flush();
  return out;
}

/**
 * Keeps the commands and sizes shown in a message or handout left to right, so
 * a right-to-left language does not turn them round. Other languages get the
 * HTML back unchanged.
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
  const [first, ...rest] = html.split('<');
  let inCode = false;
  const parts = rest.map((part) => {
    const end = part.indexOf('>');
    const tag = part.slice(0, end);
    const text = part.slice(end + 1);
    if (tag === 'code' || tag === '/code') {
      inCode = tag === 'code';
    }
    const opened = inCode && tag === 'code' ? `code style="${LTR_CODE_STYLE}"` : tag;
    const isLtr = inCode || tag.includes(LTR_CODE_STYLE);
    return `<${opened}>${isLtr ? text : wrapLtr(text)}`;
  });
  return wrapLtr(first) + parts.join('');
}

/**
 * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
 * Falls back to en-US when the key is missing in the requested locale. When
 * vars.count is 1, a sibling key ending in _one is used if it exists.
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
  // A count of 1 uses the key's "_one" form when there is one (in that
  // language, before falling back to its plain form).
  const single = [...parts.slice(0, -1), `${parts.at(-1)}_one`];
  const pick = (translations) =>
    (vars.count === 1 || vars.count === '1' ? getNestedValue(translations, single) : undefined) ??
    getNestedValue(translations, parts);
  let value = pick(TRANSLATIONS[lang]);

  if (value === undefined && lang !== DEFAULT_LOCALE) {
    value = pick(TRANSLATIONS[DEFAULT_LOCALE]);
  }

  if (typeof value !== 'string') {
    return key;
  }

  return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
