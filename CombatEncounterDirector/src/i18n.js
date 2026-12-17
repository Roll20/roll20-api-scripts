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

/**
 * Names a party or boss preset in a language.
 *
 * @param {{key: string}} preset Preset from PARTY_PRESETS or BOSS_PRESETS.
 * @param {string} locale Locale code.
 * @returns {string} Preset name.
 */
export function presetName(preset, locale) {
  return t(`presets.${preset.key}`, locale);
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
const LTR_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

// A chat command with the plain words, numbers and options after it. The group
// keeps the command when text is split on it.
const COMMAND_IN_TEXT = /(![a-z][\w-]*(?: [+-]{0,2}\w[\w-]*)*)/gi;

// An option such as --dry-run or a number such as +2 (not a hyphen inside a word).
const OPTION_IN_TEXT = /(?<![\p{L}\p{N}])[+-]{1,2}[a-z\d][\w-]*/giu;

// Hebrew and Arabic letters.
const RTL_LETTER = /[֐-ࣿ]/;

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
 * Returns the CSS that keeps code left to right in a right-to-left locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getCodeDirectionStyle(locale) {
  return isRtl(locale) ? LTR_STYLE : '';
}

/**
 * Says whether text has to be kept left to right: it has no right-to-left
 * letters, such as a name, a number or English, but the locale around it is
 * right to left. Without this "+2" reads "2+" and "(x3)" loses a bracket.
 *
 * @param {string} text Text.
 * @param {string} locale Locale code.
 * @returns {boolean} True when the text needs its own direction.
 */
export function needsLtr(text, locale) {
  return isRtl(locale) && !RTL_LETTER.test(text);
}

/**
 * Keeps a name, a number or English text left to right in a right-to-left
 * locale. Anything else is returned unchanged.
 *
 * @param {string} html Trusted HTML.
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function keepLtr(html, locale) {
  return needsLtr(html, locale) ? ltr(html) : html;
}

/**
 * Keeps the chat commands, options and signed numbers shown in a message or
 * handout left to right, so a right-to-left language does not move a command's
 * "!" to its far end. Other languages get the HTML back unchanged.
 *
 * @param {string} html Trusted HTML.
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function keepCodeLtr(html, locale) {
  if (!isRtl(locale)) {
    return html;
  }
  const spans = (text) =>
    text
      .split(COMMAND_IN_TEXT)
      .map((part, i) => (i % 2 ? ltr(part) : part.replaceAll(OPTION_IN_TEXT, ltr)))
      .join('');
  // Only text is searched: a tag holds the commands of links
  const [start, ...rest] = html.split('<');
  const parts = rest.map((part) => {
    const end = part.indexOf('>') + 1;
    // Code sets its own direction
    const inCode = part.startsWith('code');
    return `<${part.slice(0, end)}${inCode ? part.slice(end) : spans(part.slice(end))}`;
  });
  return spans(start) + parts.join('');
}
