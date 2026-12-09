// Chat cards, one-line messages and buttons in the house style shared by
// MidNiteShadow7's Mods (see GMEyesOnly src/chat.js).

import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_CARD_BG_TOP,
  COLOR_ERROR_BG,
  COLOR_ERROR_BORDER,
  COLOR_ERROR_TEXT,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  COLOR_WARNING_BG,
  COLOR_WARNING_BORDER,
  COLOR_WARNING_TEXT,
  HANDOUT_ICON,
  SCRIPT_NAME,
} from './constants.js';
import { escapeHtml } from './utils.js';

const CHAT_CARD_STYLE = [
  'width:100%',
  'border-radius:4px',
  'box-shadow:1px 1px 3px rgba(0,0,0,0.4)',
  'text-align:left',
  'margin:2px auto',
  `border:1px solid ${COLOR_BORDER}`,
  `color:${COLOR_TEXT}`,
  `background-image:-webkit-linear-gradient(135deg,${COLOR_CARD_BG_TOP} 0%,${COLOR_CARD_BG_BOTTOM} 100%)`,
  `background-color:${COLOR_CARD_BG_BOTTOM}`,
  'overflow:hidden',
].join(';');

const CHAT_HEADER_STYLE = [
  `background:${COLOR_HEADER_BG}`,
  `color:${COLOR_HEADER_TEXT}`,
  'padding:4px 8px',
  `border-bottom:2px solid ${COLOR_ACCENT}`,
  'font-variant:small-caps',
  'font-weight:bold',
  'font-size:1.05em',
  'text-align:center',
  'letter-spacing:0.05em',
].join(';');

const CHAT_CONTENT_STYLE = 'padding:5px 8px;line-height:1.5';

// The Mod's icon at the left of every card header (house style).
const CHAT_ICON_STYLE =
  'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

// A one-line message: a small box with its own background and text colour, so it reads
// the same in Roll20's light and dark themes.
const LINE_STYLE = [
  `border:1px solid ${COLOR_BORDER}`,
  `border-left:3px solid ${COLOR_ACCENT}`,
  'border-radius:3px',
  'padding:3px 6px',
  'margin:2px 0',
  `background:${COLOR_CARD_BG_BOTTOM}`,
  `color:${COLOR_TEXT}`,
  'font-size:0.92em',
].join(';');

// How a button sits in a line of text, and how it fills a cell of a button grid.
const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';
const BUTTON_GRID_LAYOUT = 'display:block;margin:0;text-align:center';

const BUTTON_STYLE = [
  `background:${COLOR_BUTTON_BG}`,
  `color:${COLOR_BUTTON_TEXT}`,
  // Same width of border as the secondary button, so both are the same height.
  `border:1px solid ${COLOR_BUTTON_BG}`,
  'padding:2px 7px',
  'border-radius:3px',
  'text-decoration:none',
  'font-size:0.9em',
  BUTTON_INLINE_LAYOUT,
].join(';');

const BUTTON_SECONDARY_STYLE = [
  `background:${COLOR_BUTTON_ALT_BG}`,
  `color:${COLOR_TEXT}`,
  `border:1px solid ${COLOR_BUTTON_ALT_BORDER}`,
  'padding:2px 7px',
  'border-radius:3px',
  'text-decoration:none',
  'font-size:0.9em',
  BUTTON_INLINE_LAYOUT,
].join(';');

const SECTION_LABEL_STYLE = [
  `background:${COLOR_HEADER_BG}`,
  `color:${COLOR_ACCENT}`,
  `border-left:3px solid ${COLOR_ACCENT}`,
  'padding:2px 8px',
  'font-variant:small-caps',
  'font-weight:bold',
  'letter-spacing:0.05em',
  'margin:8px 0 3px 0',
].join(';');

const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

const BOX_STYLE = 'padding:4px 8px;border-radius:4px;font-size:0.95em';
const WARNING_STYLE = `background:${COLOR_WARNING_BG};color:${COLOR_WARNING_TEXT};border:1px solid ${COLOR_WARNING_BORDER};${BOX_STYLE}`;
const ERROR_STYLE = `background:${COLOR_ERROR_BG};color:${COLOR_ERROR_TEXT};border:1px solid ${COLOR_ERROR_BORDER};${BOX_STYLE}`;

/**
 * Sends HTML to every GM, without archiving it.
 *
 * @param {string} html Message HTML.
 */
function toGm(html) {
  sendChat(SCRIPT_NAME, `/w gm ${html}`, null, { noarchive: true });
}

/**
 * Adds extra CSS and a hover title to a button style.
 *
 * @param {string} base Base CSS.
 * @param {string} extraStyle More CSS ('' for none).
 * @param {string} title Hover text ('' for none).
 * @returns {{style: string, tip: string}} CSS and title attribute.
 */
function buttonParts(base, extraStyle, title) {
  return {
    style: extraStyle ? `${base};${extraStyle}` : base,
    tip: title ? ` title="${escapeHtml(title)}"` : '',
  };
}

/**
 * Builds a styled chat card: a header with the Mod's icon and a title, then the body.
 *
 * @param {string} title Header text (escaped here).
 * @param {string} body Body HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildCard(title, body) {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  return [
    `<div style="${CHAT_CARD_STYLE}">`,
    `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
}

/**
 * Sends the GM a card. Part of the public API (HealthColors.gmWhisper / GMW).
 *
 * @param {string|string[]} body Body HTML (trusted).
 * @param {string} [title] Header text; the Mod's name when omitted.
 */
export function gmWhisper(body, title = SCRIPT_NAME) {
  toGm(buildCard(title, Array.isArray(body) ? body.join('') : body));
}

/**
 * Builds a one-line message: a small box with its own colours, for a line that does not
 * need a whole card.
 *
 * @param {string} html Trusted HTML.
 * @param {string} [extraStyle=''] More CSS.
 * @returns {string} HTML string.
 */
export function buildLine(html, extraStyle = '') {
  const style = extraStyle ? `${LINE_STYLE};${extraStyle}` : LINE_STYLE;
  return `<div style="${style}">${html}</div>`;
}

/**
 * Sends the GM a one-line message.
 *
 * @param {string} html Trusted HTML.
 */
export function gmLine(html) {
  toGm(buildLine(html));
}

/**
 * Sends the GM a warning: a light amber box with dark text.
 *
 * @param {string} html Trusted HTML.
 */
export function gmWarning(html) {
  toGm(`<div style="${WARNING_STYLE}">⚠ ${html}</div>`);
}

/**
 * Sends the GM an error: a light red box with dark text, and how to fix it.
 *
 * @param {string} html What went wrong (trusted HTML).
 * @param {string} [hintHtml] How to fix it (trusted HTML).
 */
export function gmError(html, hintHtml = '') {
  const hint = hintHtml ? `<div style="margin-top:3px;font-size:0.9em">${hintHtml}</div>` : '';
  toGm(`<div style="${ERROR_STYLE}"><strong>${html}</strong>${hint}</div>`);
}

/**
 * Sends a player an error whispered to their quoted display name.
 *
 * @param {string} playerId Roll20 player id.
 * @param {string} fallbackName Name from the chat message, used when the player is not found.
 * @param {string} html What went wrong (trusted HTML).
 */
export function playerError(playerId, fallbackName, html) {
  const player = getObj('player', playerId);
  const name = String(player?.get('displayname') || fallbackName || '')
    .replace(/ \(GM\)$/, '')
    .replaceAll('"', '');
  sendChat(SCRIPT_NAME, `/w "${name}" <div style="${ERROR_STYLE}">${html}</div>`, null, { noarchive: true });
}

/**
 * Builds a primary action button.
 *
 * @param {string} labelHtml Button label (trusted HTML).
 * @param {string} command Chat command or URL the button runs.
 * @param {string} [extraStyle=''] More CSS.
 * @param {string} [title=''] Hover text.
 * @returns {string} HTML anchor.
 */
export function buildButton(labelHtml, command, extraStyle = '', title = '') {
  const { style, tip } = buttonParts(BUTTON_STYLE, extraStyle, title);
  return `<a href="${escapeHtml(command)}" style="${style}"${tip}>${labelHtml}</a>`;
}

/**
 * Builds a secondary action button: dark, with a border, the same height.
 *
 * @param {string} labelHtml Button label (trusted HTML).
 * @param {string} command Chat command or URL the button runs.
 * @param {string} [extraStyle=''] More CSS.
 * @param {string} [title=''] Hover text.
 * @returns {string} HTML anchor.
 */
export function buildSecondaryButton(labelHtml, command, extraStyle = '', title = '') {
  const { style, tip } = buttonParts(BUTTON_SECONDARY_STYLE, extraStyle, title);
  return `<a href="${escapeHtml(command)}" style="${style}"${tip}>${labelHtml}</a>`;
}

/**
 * Builds a read-only value in the shape of a secondary button (for the posted settings).
 *
 * @param {string} labelHtml Text (trusted HTML).
 * @param {string} [extraStyle=''] More CSS.
 * @param {string} [title=''] Hover text.
 * @returns {string} HTML span.
 */
export function buildPill(labelHtml, extraStyle = '', title = '') {
  const { style, tip } = buttonParts(BUTTON_SECONDARY_STYLE, extraStyle, title);
  return `<span style="${style}"${tip}>${labelHtml}</span>`;
}

/**
 * Lays buttons out in equal columns, each button filling its cell. A button left over on
 * the last row takes the whole row.
 *
 * @param {string[]} buttons Button HTML; empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) return '';
  const width = Math.floor(100 / columns);
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    const span = row.length === 1 && columns > 1 ? ` colspan="${columns}"` : '';
    const cellWidth = span ? 100 : width;
    const cells = row.map((button) => {
      const filled = button.replace(BUTTON_INLINE_LAYOUT, BUTTON_GRID_LAYOUT);
      return `<td${span} style="width:${cellWidth}%;padding:2px">${filled}</td>`;
    });
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0">${rows.join('')}</table>`;
}

/**
 * Builds a line of small print.
 *
 * @param {string} html Text (trusted HTML).
 * @returns {string} HTML string.
 */
export function buildNote(html) {
  return `<div style="${NOTE_STYLE}">${html}</div>`;
}

/**
 * Builds a section label.
 *
 * @param {string} text Label text (escaped here).
 * @returns {string} HTML string.
 */
export function buildSectionLabel(text) {
  return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
}

const TABLE_STYLE = `width:100%;border-collapse:collapse;margin:3px 0;color:${COLOR_TEXT};background:${COLOR_CARD_BG_BOTTOM}`;
const TH_STYLE = `padding:2px 4px;text-align:left;background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER}`;
const TD_STYLE = `padding:2px 4px;vertical-align:middle;border-bottom:1px solid ${COLOR_BORDER}`;

/**
 * Builds a small table for a chat card.
 *
 * @param {string[]} headers Column headings (escaped here).
 * @param {string[][]} rows Cell HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildTable(headers, rows) {
  const head = headers.map((h) => `<th style="${TH_STYLE}">${escapeHtml(h)}</th>`).join('');
  const body = rows
    .map((cells) => `<tr>${cells.map((c) => `<td style="${TD_STYLE}">${c}</td>`).join('')}</tr>`)
    .join('');
  return `<table style="${TABLE_STYLE}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/**
 * Builds a label and value row for a menu.
 *
 * @param {string} label Label text (escaped here).
 * @param {string} valueHtml Value or controls (trusted HTML).
 * @returns {string} HTML string.
 */
export function buildRow(label, valueHtml) {
  return [
    '<table style="width:100%;border-collapse:collapse;margin:2px 0"><tr>',
    `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle">${escapeHtml(label)}</td>`,
    `<td style="text-align:right;white-space:nowrap;vertical-align:middle">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
}
