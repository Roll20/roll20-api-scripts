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
    .replaceAll(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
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

/**
 * Returns the name of a pack roll in the Mod's language: "Dexterity save",
 * "Stealth", "Passive Perception".
 *
 * @param {string} groupId Group ID.
 * @param {object} roll Pack roll.
 * @returns {string} Name.
 */
export function rollName(groupId, roll) {
  if (roll.lore !== undefined) {
    return tr('rollLabels.lore', { name: roll.lore });
  }
  const own = trRaw(`rollNames.${groupId}_${roll.id}`);
  if (typeof own === 'string') {
    return own;
  }
  const base = trRaw(`rollNames.${roll.id}`);
  const name = typeof base === 'string' ? base : roll.label;
  const pattern = trRaw(`rollLabels.${groupId}`);
  return typeof pattern === 'string' ? pattern.replace('{name}', name) : name;
}

/**
 * Returns a game system's name in the Mod's language.
 *
 * @param {object} pack Pack.
 * @returns {string} Name.
 */
export function packName(pack) {
  const v = trRaw(`settings.pack.options.${pack.id}`);
  return typeof v === 'string' ? v : pack.label;
}

/**
 * Returns a group's name in the Mod's language.
 *
 * @param {string} groupId Group ID.
 * @returns {string} Name.
 */
export function groupName(groupId) {
  const v = trRaw(`groups.${groupId}`);
  return typeof v === 'string' ? v : groupId;
}
