// Translated text in the GM's chosen language.

import { markLtr, t, tRaw } from './i18n.js';
import { escapeForChat, escapeHtml } from './utils.js';

/**
 * Returns the language HealthColors speaks (the `language` setting).
 *
 * @returns {string} Locale code.
 */
export function currentLocale() {
  return state?.HealthColors?.language || 'en-US';
}

/**
 * Returns translated text in the Mod's language.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Values for {placeholders}.
 * @returns {string} Text.
 */
export function tr(key, vars = {}) {
  return t(key, currentLocale(), vars);
}

/**
 * Keeps a range, a pair or a value in its own order in a right-to-left language (see
 * markLtr).
 *
 * @param {*} text Text or HTML.
 * @returns {string} The same, marked when the Mod's language runs right to left.
 */
export function ltr(text) {
  return markLtr(text, currentLocale());
}

/**
 * Turns plain text into chat HTML: the text is escaped, the values are escaped for chat
 * (so a name with @{…} or [[…]] is shown, not run), then **bold** becomes <strong>.
 *
 * @param {string} text Text with {placeholders}.
 * @param {object} [vars] Values (plain text).
 * @returns {string} HTML.
 */
function formatRich(text, vars = {}) {
  return escapeHtml(text)
    .replaceAll(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? escapeForChat(vars[k]) : `{${k}}`));
}

/**
 * Returns translated text as HTML (see formatRich).
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Values (plain text).
 * @returns {string} HTML.
 */
export function rich(key, vars = {}) {
  return formatRich(tr(key), vars);
}

/**
 * Returns a translated list of lines as HTML, one string per line.
 *
 * @param {string} key Translation key of an array.
 * @param {object} [vars] Values (plain text).
 * @returns {string[]} HTML lines.
 */
export function richList(key, vars = {}) {
  const value = trRaw(key);
  const lines = Array.isArray(value) ? value : [String(value ?? key)];
  return lines.map((line) => formatRich(line, vars));
}

/**
 * Returns a raw translated value (string, array or object).
 *
 * @param {string} key Translation key.
 * @returns {*} Value.
 */
export function trRaw(key) {
  return tRaw(key, currentLocale());
}
