// Translated text in the GM's chosen language.

import { t, tRaw } from './i18n.js';
import { getConfig } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Returns translated text in the Mod's language.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Values for {placeholders}.
 * @returns {string} Text.
 */
export function tr(key, vars = {}) {
  return t(key, getConfig().language, vars);
}

/**
 * Returns translated text with **bold** turned into <strong>, the values
 * escaped first.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Values.
 * @returns {string} HTML.
 */
export function rich(key, vars = {}) {
  const safe = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, escapeHtml(v)]));
  return escapeHtml(tr(key, safe))
    .replaceAll('&amp;', '&')
    .replaceAll(/\*\*([^*]{1,200})\*\*/g, '<strong>$1</strong>');
}

/**
 * Returns a raw translated value (string, array or object).
 *
 * @param {string} key Translation key.
 * @returns {*} Value.
 */
export function trRaw(key) {
  return tRaw(key, getConfig().language);
}
