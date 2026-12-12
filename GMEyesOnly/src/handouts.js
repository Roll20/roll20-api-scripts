// Shared look and saving for GMEyesOnly's handouts.

import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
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
import { button } from './buttons.js';
import { isRtl } from './i18n.js';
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
  tdCenter: `padding:3px;border:1px solid ${COLOR_BORDER};text-align:center;vertical-align:middle;color:${COLOR_TEXT};`,
  code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  cell: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:4px 0;border-radius:3px;text-decoration:none;display:block;font-weight:bold;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
};

/**
 * Builds a handout's header: the title (escaped) and a line of small print
 * under it (escaped). Every GMEyesOnly handout uses it. The Mod's icon is the
 * handout's journal avatar, which Roll20 shows above the notes and in the
 * Journal list, so the header does not repeat it.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML.
 */
export function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Describes a handout button, for buildButtonGrid with HANDOUT_BODY_PX.
 *
 * @param {string} label Text.
 * @param {string} command Chat command.
 * @param {boolean} [dark] Secondary look.
 * @returns {object} Button from button().
 */
export function handoutButton(label, command, dark = false) {
  return button(label, command, { primary: !dark });
}

/**
 * Returns the style of a table heading, which starts at the same side as the
 * language.
 *
 * @param {string} locale Locale code.
 * @returns {string} CSS declarations.
 */
export function headingStyle(locale) {
  return isRtl(locale) ? `${STYLE.th}text-align:right;` : STYLE.th;
}

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string} locale Locale code.
 * @param {boolean} [narrow] Less padding, for a table of many columns.
 * @returns {string} HTML.
 */
export function table(headings, rows, locale, narrow = false) {
  const pad = (style) => (narrow ? `${style}padding:4px 3px;` : style);
  const th = pad(headingStyle(locale));
  const td = pad(STYLE.td);
  const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
  const body = rows
    .map((cells) => '<tr>' + cells.map((c) => `<td style="${td}">${c}</td>`).join('') + '</tr>')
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
