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

// The Mod's icon at the left of every chat card's header (house style).
// Handouts show it as their Journal avatar instead, so their cards have none.
const CHAT_ICON_STYLE =
  'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

// A one-line message: a small box with its own background and text colour,
// so it reads the same in Roll20's light and dark themes.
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

// Small print under an item or at the foot of a card.
const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

// How a button sits in a line of text, and how it fills a cell of a button grid.
export const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';
// In a grid or a button column a button fills its cell: the cell sets the
// width, and `height:100%` in a cell of `height:1px` makes every button in a
// row as tall as the tallest, so a label that wraps never leaves its
// neighbours short. Long labels wrap inside the button and never widen it.
const BUTTON_FILL_LAYOUT = [
  'display:block',
  'margin:0',
  'height:100%',
  'box-sizing:border-box',
  'text-align:center',
  'white-space:normal',
  'overflow-wrap:anywhere',
].join(';');
const BUTTON_CELL_STYLE = 'height:1px;padding:2px;vertical-align:top';

// Width of the button column in a label-and-button row: one width for every
// button in the card, so the buttons form one straight column.
export const BUTTON_COLUMN_WIDTH = '6.5em';

export const BUTTON_STYLE = [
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

export const BUTTON_SECONDARY_STYLE = [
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
  `color:${COLOR_MUTED}`,
  'font-size:0.8em',
  'text-transform:uppercase',
  'letter-spacing:0.08em',
  'margin-top:4px',
  'margin-bottom:2px',
].join(';');

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0`;

// Tables in handouts. Roll20's handout stylesheet gives tables borders and a white background,
// so every table part sets its own border and background to keep the chat card's look.
export const TABLE_RESET = 'border:none;background:transparent';
export const TABLE_STYLE = `width:100%;border-collapse:collapse;${TABLE_RESET};margin:0;font-size:0.9em`;
export const TH_STYLE = [
  TABLE_RESET,
  `border-bottom:1px solid ${COLOR_ACCENT}`,
  `color:${COLOR_MUTED}`,
  'padding:2px 5px',
  'text-align:left',
  'font-weight:normal',
  'font-size:0.8em',
  'text-transform:uppercase',
  'letter-spacing:0.08em',
].join(';');
export const TD_BASE_STYLE = `${TABLE_RESET};border-bottom:1px solid ${COLOR_BORDER};padding:3px 5px`;

/**
 * Sends a whisper to a specific player.
 *
 * @param {string} playerId Roll20 player ID.
 * @param {string} title Card header text.
 * @param {string|string[]} content HTML body content or array of HTML strings.
 * @returns {void}
 */
export function whisper(playerId, title, content) {
  const body = Array.isArray(content) ? content.join('') : content;
  const html = buildCard(title, body);
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, {
    noarchive: true,
  });
}

/**
 * Sends a warning card whispered to a player.
 *
 * @param {string} playerId Roll20 player ID.
 * @param {string} message Warning message.
 * @returns {void}
 */
export function whisperWarning(playerId, message) {
  const style = [
    `background:${COLOR_WARNING_BG}`,
    `color:${COLOR_WARNING_TEXT}`,
    `border:1px solid ${COLOR_WARNING_BORDER}`,
    'padding:4px 8px',
    'border-radius:4px',
    'font-size:0.95em',
  ].join(';');
  const html = `<div style="${style}"><strong>Warning:</strong> ${escapeHtml(message)}</div>`;
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, {
    noarchive: true,
  });
}

/**
 * Sends an error card whispered to a player.
 *
 * @param {string} playerId Roll20 player ID.
 * @param {string} message Error description.
 * @param {string} [hint] Optional hint explaining how to fix the error.
 * @returns {void}
 */
export function whisperError(playerId, message, hint) {
  const style = [
    `background:${COLOR_ERROR_BG}`,
    `color:${COLOR_ERROR_TEXT}`,
    `border:1px solid ${COLOR_ERROR_BORDER}`,
    'padding:4px 8px',
    'border-radius:4px',
    'font-size:0.95em',
  ].join(';');
  const hintHtml = hint
    ? `<div style="margin-top:3px;font-size:0.9em">${escapeHtml(hint)}</div>`
    : '';
  const html = `<div style="${style}"><strong>Error:</strong> ${escapeHtml(message)}${hintHtml}</div>`;
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, {
    noarchive: true,
  });
}

/**
 * Builds a styled chat card with a header and body.
 *
 * @param {string} title Header text.
 * @param {string} body HTML body content.
 * @returns {string} HTML string.
 */
export function buildCard(title, body) {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  return cardHtml(icon + escapeHtml(title), body);
}

/**
 * Builds the same card for a handout: no icon in the header, because Roll20
 * already shows the handout's avatar above its notes.
 *
 * @param {string} title Header text.
 * @param {string} body HTML body content.
 * @returns {string} HTML string.
 */
export function buildHandoutCard(title, body) {
  return cardHtml(escapeHtml(title), body);
}

/**
 * Wraps a header and a body in the card frame.
 *
 * @param {string} headerHtml Trusted header HTML.
 * @param {string} body Trusted body HTML.
 * @returns {string} HTML string.
 */
function cardHtml(headerHtml, body) {
  return [
    `<div style="${CHAT_CARD_STYLE}">`,
    `<div style="${CHAT_HEADER_STYLE}">${headerHtml}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
}

/**
 * Builds a one-line message: a small box with its own colours, for a line
 * that does not need a whole card.
 *
 * @param {string} html Trusted HTML.
 * @param {string} [extraStyle=''] More CSS, such as 'font-style:italic'.
 * @returns {string} HTML string.
 */
export function buildLine(html, extraStyle = '') {
  const style = extraStyle ? `${LINE_STYLE};${extraStyle}` : LINE_STYLE;
  return `<div style="${style}">${html}</div>`;
}

/**
 * Builds a line of small print.
 *
 * @param {string} text Text (escaped).
 * @returns {string} HTML string.
 */
export function buildNote(text) {
  return `<div style="${NOTE_STYLE}">${escapeHtml(text)}</div>`;
}

/**
 * Makes a button fill the cell it sits in (see BUTTON_FILL_LAYOUT).
 *
 * @param {string} button Button HTML from buildButton or buildSecondaryButton.
 * @returns {string} HTML anchor.
 */
export function fillCell(button) {
  return button.replace(BUTTON_INLINE_LAYOUT, BUTTON_FILL_LAYOUT);
}

/**
 * Lays buttons out in equal columns, each button filling its cell and every
 * button in a row the same height. A button left over on its own on the last
 * row takes the whole row; a shorter last row keeps the column widths.
 *
 * @param {string[]} buttons Button HTML from buildButton or buildSecondaryButton; empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const width = (100 / columns).toFixed(2);
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    if (row.length === 1 && columns > 1) {
      rows.push(
        `<tr><td colspan="${columns}" style="${BUTTON_CELL_STYLE}">${fillCell(row[0])}</td></tr>`
      );
      continue;
    }
    const cells = row.map(
      (button) => `<td style="width:${width}%;${BUTTON_CELL_STYLE}">${fillCell(button)}</td>`
    );
    const blanks = `<td style="width:${width}%;padding:2px"></td>`.repeat(columns - row.length);
    rows.push(`<tr>${cells.join('')}${blanks}</tr>`);
  }
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0">${rows.join('')}</table>`;
}

/**
 * Builds a row of a label (left) and one or more buttons (right). Every
 * button has the fixed BUTTON_COLUMN_WIDTH, so the buttons of all such rows
 * in a card line up in straight columns with one right edge.
 *
 * @param {string} labelHtml Trusted label HTML.
 * @param {string[]} buttons Button HTML from buildButton or buildSecondaryButton.
 * @returns {string} HTML table.
 */
export function buildButtonRow(labelHtml, buttons) {
  const cells = buttons
    .filter(Boolean)
    .map(
      (button) =>
        `<td style="width:${BUTTON_COLUMN_WIDTH};${BUTTON_CELL_STYLE}">${fillCell(button)}</td>`
    )
    .join('');
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:1px 0"><tr><td style="vertical-align:middle;padding:2px 4px 2px 0;overflow-wrap:anywhere">${labelHtml}</td>${cells}</tr></table>`;
}

/**
 * Builds a primary action button (red/accent).
 *
 * @param {string} label Button label.
 * @param {string} command Roll20 chat command the button triggers.
 * @returns {string} HTML anchor string.
 */
export function buildButton(label, command) {
  return `<a href="${escapeHtml(command)}" style="${BUTTON_STYLE}">${escapeHtml(label)}</a>`;
}

/**
 * Builds a secondary action button (dark/outline).
 *
 * @param {string} label Button label.
 * @param {string} command Roll20 chat command the button triggers.
 * @returns {string} HTML anchor string.
 */
export function buildSecondaryButton(label, command) {
  return `<a href="${escapeHtml(command)}" style="${BUTTON_SECONDARY_STYLE}">${escapeHtml(label)}</a>`;
}

/**
 * Builds a section label (small caps, muted).
 *
 * @param {string} text Section label text.
 * @returns {string} HTML string.
 */
export function buildSectionLabel(text) {
  return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
}

/**
 * Builds a table styled like the chat cards, safe inside a handout.
 *
 * @param {string[]} headings Column headings (plain text — will be escaped).
 * @param {string[][]} rows Cells of each row (trusted HTML).
 * @param {string[]} [widths=[]] CSS widths of the first columns, such as a button column.
 * @returns {string} HTML table string.
 */
export function buildTable(headings, rows, widths = []) {
  const head = headings
    .map((h, i) => {
      const width = widths[i] ? `;width:${widths[i]}` : '';
      return `<th style="${TH_STYLE}${width}">${escapeHtml(h)}</th>`;
    })
    .join('');
  const cellOpen = `<td style="${TD_BASE_STYLE};color:${COLOR_TEXT}">`;
  const body = rows
    .map(
      (cells) =>
        `<tr style="${TABLE_RESET}">${cells.map((c) => cellOpen + c + '</td>').join('')}</tr>`
    )
    .join('');
  return `<table style="${TABLE_STYLE}"><thead><tr style="${TABLE_RESET}">${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/**
 * Builds a horizontal divider.
 *
 * @returns {string} HTML hr string.
 */
export function buildDivider() {
  return `<hr style="${DIVIDER_STYLE}">`;
}

/**
 * Builds an inline key-value row for status display.
 * Both label and value are HTML-escaped. Use buildRowHtml() when the value
 * is already trusted HTML that must not be double-escaped.
 *
 * @param {string} label Label text.
 * @param {string} value Value text (plain text — will be escaped).
 * @param {string} [valueColor] Optional color for the value.
 * @returns {string} HTML string.
 */
export function buildRow(label, value, valueColor) {
  const valueStyle = valueColor
    ? `color:${valueColor};font-weight:bold;text-align:right`
    : 'font-weight:bold;text-align:right';
  return [
    '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:55%">${escapeHtml(label)}</td>`,
    `<td style="${valueStyle};width:45%">${escapeHtml(String(value))}</td>`,
    '</tr></table>',
  ].join('');
}

/**
 * Returns the whisper target for a player: their quoted display name, or
 * `gm` when no player is given (a message for every GM).
 *
 * Double quotes are stripped so the name is safe inside /w "name".
 *
 * @param {string|null} playerId Roll20 player ID.
 * @returns {string} Whisper target text.
 */
function whisperTarget(playerId) {
  if (!playerId) {
    return 'gm';
  }
  const player = getObj('player', playerId);
  const raw = player ? player.get('displayname') || playerId : playerId;
  return `"${String(raw).replaceAll('"', '')}"`;
}
