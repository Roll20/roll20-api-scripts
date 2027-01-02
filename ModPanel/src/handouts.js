// Shared look and saving for ModPanel's handouts.

import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_CARD_BG_BOTTOM,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
} from './constants.js';
import { getDirectionStyle, isRtl } from './i18n.js';
import { escapeHtml } from './utils.js';

export const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
  p: `color:${COLOR_TEXT};margin:6px 0;`,
  li: `color:${COLOR_TEXT};margin:3px 0;`,
  table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
  pre: `font-family:monospace;font-size:0.88em;color:#ffd58a;background:${COLOR_HEADER_BG};border:1px solid ${COLOR_BORDER};border-left:3px solid ${COLOR_ACCENT};border-radius:3px;padding:6px 8px;margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere;`,
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
};

/**
 * Builds a handout's header: the title (escaped) and a line of small print
 * under it (escaped). The Mod's icon is the handout's journal avatar, so the
 * header does not repeat it.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML.
 */
export function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string} locale Locale code, for the side the headings are on.
 * @returns {string} HTML.
 */
export function table(headings, rows, locale) {
  const th = `${STYLE.th}${getDirectionStyle(locale)}`;
  const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
  const body = rows
    .map(
      (cells) => '<tr>' + cells.map((c) => `<td style="${STYLE.td}">${c}</td>`).join('') + '</tr>'
    )
    .join('');
  return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/**
 * Builds a list from a translated array.
 *
 * @param {*} items Strings.
 * @param {boolean} [ordered] Numbered list.
 * @returns {string} HTML.
 */
export function list(items, ordered = false) {
  const tag = ordered ? 'ol' : 'ul';
  const lis = (Array.isArray(items) ? items : [])
    .map((item) => `<li style="${STYLE.li}">${escapeHtml(item)}</li>`)
    .join('');
  return `<${tag}>${lis}</${tag}>`;
}

/**
 * Builds a block of code (escaped).
 *
 * @param {string} code Code text.
 * @param {string} locale Locale code of the text around it.
 * @returns {string} HTML.
 */
export function codeBlock(code, locale) {
  const ltr = isRtl(locale) ? 'direction:ltr;text-align:left;' : '';
  return `<div style="${STYLE.pre}${ltr}">${escapeHtml(code)}</div>`;
}

/**
 * Gives the Help handout the journal icon, so a handout made before the icon
 * (or by an older version) gets it at start-up.
 *
 * @returns {number} How many handouts were changed.
 */
export function ensureHandoutIcons() {
  let changed = 0;
  for (const handout of findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })) {
    if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
      changed += 1;
    }
  }
  return changed;
}

/**
 * Creates or updates a GM-only handout, removing duplicates with the same name.
 *
 * @param {string} name Handout name.
 * @param {string} html Notes HTML.
 * @returns {object|null} The handout.
 */
export function upsertHandout(name, html) {
  const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
  const handout = primary || createObj('handout', { name, avatar: HANDOUT_ICON });
  if (!handout) {
    return null;
  }
  if (handout.get('inplayerjournals')) {
    handout.set('inplayerjournals', '');
  }
  if (handout.get('controlledby')) {
    handout.set('controlledby', '');
  }
  if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
    handout.set('avatar', HANDOUT_ICON);
  }
  handout.set('notes', html);
  for (const dup of duplicates) {
    dup.remove();
  }
  return handout;
}

/**
 * Returns a handout's link for chat.
 *
 * @param {object} handout Roll20 handout.
 * @param {string} label Text.
 * @returns {string} HTML anchor.
 */
export function journalLink(handout, label) {
  return handout
    ? `<a href="http://journal.roll20.net/handout/${handout.id}" style="${STYLE.link}">${escapeHtml(label)}</a>`
    : escapeHtml(label);
}
