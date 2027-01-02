// The Mod Panel marker: a hidden span that tells the Mod Panel for Roll20
// browser extension to move a card from chat into its side panel.
//
//   <span style="display:none">MODPANEL|<mod>|<key>|<title></span>
//
// mod groups the cards; a card with a key replaces the earlier card with the
// same mod and key; cards with no key stack; the title is shown in the
// panel's card header. Without the extension the span is invisible.

import { MARKER_PREFIX, MAX_MARKER_ID, MAX_MARKER_INPUT, MAX_MARKER_TITLE } from './constants.js';
import { escapeHtml } from './utils.js';

/**
 * Keeps an id to letters, digits, "-" and "_", at most MAX_MARKER_ID long.
 *
 * @param {*} value Mod id or key.
 * @returns {string} Clean id (may be empty).
 */
export function cleanId(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value)
    .slice(0, MAX_MARKER_INPUT)
    .replaceAll(/[^\w-]/g, '')
    .slice(0, MAX_MARKER_ID);
}

/**
 * Makes a title safe for the marker: one line, no "|", HTML-escaped, and
 * with "[", "]" and "*" written as entities, so Roll20 never reads "[[…]]"
 * as an inline roll, "[text](link)" as a link or "*…*" as italics.
 *
 * @param {*} value Title.
 * @returns {string} Escaped title.
 */
export function cleanTitle(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const text = String(value)
    .slice(0, MAX_MARKER_INPUT)
    .replaceAll('|', ' ')
    .replaceAll(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_MARKER_TITLE)
    .trim();
  return escapeHtml(text)
    .replaceAll('[', '&#91;')
    .replaceAll(']', '&#93;')
    .replaceAll('*', '&#42;');
}

/**
 * Builds the hidden marker span for a card.
 *
 * @param {string} mod Mod id: groups the cards in the panel.
 * @param {string} [key] Cards with the same mod and key replace each other.
 * @param {string} [title] Shown in the panel's card header.
 * @returns {string} The span, or an empty string when the mod id is empty.
 */
export function tag(mod, key = '', title = '') {
  const modId = cleanId(mod);
  if (!modId) {
    return '';
  }
  return `<span style="display:none">${MARKER_PREFIX}|${modId}|${cleanId(key)}|${cleanTitle(title)}</span>`;
}
