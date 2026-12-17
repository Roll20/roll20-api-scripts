// Shared look of the Mod's handouts and chat sections. The Help handout, the
// Command Deck and the Check handout are built from the same page, header and
// section styles, and chat cards use the same section band, so every heading
// looks alike wherever it appears.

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
  SCRIPT_NAME,
} from './constants.js';
import { getDirectionStyle, isRtl, keepCodeLtr } from './i18n.js';
import { getLang } from './state.js';
import { escapeHtml } from './utils.js';

// The section band: a dark band in small capitals, in the accent colour, with
// a bar on the left. Each place adds its own size and margins. The font is
// set because Roll20 gives handout headings a font without small capitals.
export const SECTION_BAND = `font-family:Arial,sans-serif;background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};line-height:1.4;`;

export const HANDOUT_STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `${SECTION_BAND}margin:16px 0 6px 0;font-size:1.15em;`,
  h3: `color:${COLOR_ACCENT};margin:12px 0 4px 0;font-size:1em;font-weight:bold;`,
  p: `color:${COLOR_TEXT};margin:6px 0;`,
  li: `color:${COLOR_TEXT};margin:3px 0;`,
  table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  // Roll20 gives handout code a light background of its own, so set one here
  code: `font-family:monospace;color:#d9c2ff;background:${COLOR_HEADER_BG};border:1px solid ${COLOR_BORDER};border-radius:3px;padding:1px 5px;white-space:pre-wrap;`,
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
  section: `${SECTION_BAND}margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
};

/**
 * Builds a handout table.
 *
 * @param {string[]} headings Column headings (escaped here).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @returns {string} HTML string.
 */
export function handoutTable(headings, rows) {
  const s = HANDOUT_STYLE;
  const th = isRtl(getLang()) ? `${s.th}text-align:right;` : s.th;
  const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
  const body = rows
    .map((cells) => '<tr>' + cells.map((c) => `<td style="${s.td}">${c}</td>`).join('') + '</tr>')
    .join('');
  return `<table style="${s.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/**
 * Builds a section heading for a handout.
 *
 * @param {string} text Heading text (escaped here).
 * @returns {string} HTML string.
 */
export function handoutSection(text) {
  return `<h2 style="${HANDOUT_STYLE.h2}">${escapeHtml(text)}</h2>`;
}

/**
 * Builds a handout's header band: the title, then the subtitle. The Mod's icon
 * is the handout's journal avatar, which Roll20 already shows above the notes.
 *
 * @param {string} title Title text (escaped here).
 * @param {string} subtitle Subtitle text (escaped here).
 * @returns {string} HTML string.
 */
export function handoutHeader(title, subtitle) {
  const s = HANDOUT_STYLE;
  return `<div style="${s.header}"><h1 style="${s.h1}">${escapeHtml(title)}</h1><p style="${s.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds a whole handout: the header band with the Mod's name and a subtitle,
 * the body, and a footer.
 *
 * @param {string} lang Locale code (for right-to-left languages).
 * @param {string} subtitle Subtitle text (escaped here).
 * @param {string} body Body HTML (trusted).
 * @param {string} [footer] Footer text (escaped here).
 * @returns {string} HTML string.
 */
export function handoutPage(lang, subtitle, body, footer = '') {
  const s = HANDOUT_STYLE;
  const html = `<div style="${s.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, subtitle)}
    ${body}
    ${footer ? `<div style="${s.footer}">${escapeHtml(footer)}</div>` : ''}
  </div>`;
  return keepCodeLtr(html, lang);
}
