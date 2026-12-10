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
 * Returns the text direction CSS for a locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations, empty for left-to-right locales.
 */
export function getDirectionStyle(locale) {
  const lang = getLocale(locale);
  const def = LOCALE_DEFINITIONS.find((d) => d.code === lang);
  return def?.direction === 'rtl' ? 'direction:rtl;text-align:right;' : '';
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
