// Shared look and saving for GMEyesOnly's handouts.

import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  HANDOUT_LOG_NAME,
  HANDOUT_PARTY_NAME,
  HANDOUT_SUPER_TRAY_NAME,
  HANDOUT_TRAY_NAME,
} from './constants.js';
import { escapeHtml } from './utils.js';

export const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  icon: 'width:40px;height:40px;display:block;margin:0 auto 6px auto;border:none;border-radius:6px;',
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
  p: `color:${COLOR_TEXT};margin:6px 0;`,
  li: `color:${COLOR_TEXT};margin:3px 0;`,
  table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  tdCenter: `padding:3px;border:1px solid ${COLOR_BORDER};text-align:center;vertical-align:middle;color:${COLOR_TEXT};`,
  code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
  cell: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:4px 0;border-radius:3px;text-decoration:none;display:block;font-weight:bold;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
};

/**
 * Builds a handout's header: the Mod's icon, the title (escaped) and a line
 * of small print under it (escaped). Every GMEyesOnly handout uses it.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML.
 */
export function handoutHeader(title, subtitle) {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${STYLE.icon}">` : '';
  return `<div style="${STYLE.header}">${icon}<h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds a handout link button.
 *
 * @param {string} label Text.
 * @param {string} command Chat command.
 * @param {boolean} [dark] Secondary look.
 * @returns {string} HTML.
 */
export function handoutButton(label, command, dark = false) {
  return `<a href="${escapeHtml(command)}" style="${dark ? STYLE.btnDark : STYLE.btn}">${escapeHtml(label)}</a>`;
}

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @returns {string} HTML.
 */
export function table(headings, rows) {
  const head = headings.map((h) => `<th style="${STYLE.th}">${escapeHtml(h)}</th>`).join('');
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
 * Gives every GMEyesOnly handout that already exists the journal icon, so
 * handouts made before the icon (or by an older version) get it at start-up.
 *
 * @returns {number} How many handouts were changed.
 */
export function ensureHandoutIcons() {
  if (!HANDOUT_ICON) {
    return 0;
  }
  let changed = 0;
  for (const name of [
    HANDOUT_HELP_NAME,
    HANDOUT_DECK_NAME,
    HANDOUT_PARTY_NAME,
    HANDOUT_LOG_NAME,
    HANDOUT_TRAY_NAME,
    HANDOUT_SUPER_TRAY_NAME,
  ]) {
    for (const handout of findObjs({ _type: 'handout', name })) {
      if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
        handout.set('avatar', HANDOUT_ICON);
        changed += 1;
      }
    }
  }
  return changed;
}

/**
 * Creates or updates a handout, removing duplicates with the same name.
 *
 * @param {string} name Handout name.
 * @param {string} html Notes HTML.
 * @param {object} [options] Options.
 * @param {boolean} [options.players] Show it in every player's journal.
 * @returns {object|null} The handout.
 */
export function upsertHandout(name, html, { players = false } = {}) {
  const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
  const handout =
    primary || createObj('handout', HANDOUT_ICON ? { name, avatar: HANDOUT_ICON } : { name });
  if (!handout) {
    return null;
  }
  const journals = players ? 'all' : '';
  if (handout.get('inplayerjournals') !== journals) {
    handout.set('inplayerjournals', journals);
  }
  if (handout.get('controlledby')) {
    handout.set('controlledby', '');
  }
  if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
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
