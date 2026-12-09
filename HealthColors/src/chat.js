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
  COLOR_OFF_BG,
  COLOR_OFF_BORDER,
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

// How a lone button sits in a line of text.
const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';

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

// Aligned buttons (house rule, 2026-12-09, Blood and Honor's method): every button in a
// grid or a column of rows has the same width and height and lines up with its
// neighbours. Each button is a one-cell table with a set height, inside a cell of a
// fixed width: a label wraps instead of widening its button (never cut short), the
// height is set from the longest label, once per card, so a wrapped label does not
// leave the other buttons shorter, and a row made taller by its label does not stretch
// the button. Every table and cell sets border:none, because Roll20's handout styles
// frame tables and cells. (Blood and Honor 0fb6754b, 48d4fe63 and 528f21ca.)

// Usable width of a chat card's body; the usual character width at the buttons' font
// size (lower-case letters and digits, measured in Roll20, rounded up); and the border
// and padding around a button's text. Used to guess how many lines a label needs.
export const CHAT_BODY_PX = 250;
const CHAR_PX = 7.2;
const BUTTON_TEXT_INSET_PX = 12;
const BUTTON_LINE_EM = 1.35;
const BUTTON_CELL_PAD_EM = 0.45;

// The width of the button column in rows of a label and buttons; two buttons share it.
export const VALUE_BUTTON_PX = 120;
const BUTTON_SPACING_PX = 3;

// Rows and grids use the same spacing, so their buttons share a right-hand edge.
const BUTTON_TABLE_STYLE = `width:100%;border-collapse:separate;border-spacing:${BUTTON_SPACING_PX}px;table-layout:fixed;margin:0;border:none`;
const INNER_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

// Cell colours by tone: the Mod's colour, the dark secondary colour, off (red) and not in
// use (grey). A colour swatch uses the colour itself.
const TONES = {
  primary: { bg: COLOR_BUTTON_BG, border: COLOR_BUTTON_BG, text: COLOR_BUTTON_TEXT },
  secondary: { bg: COLOR_BUTTON_ALT_BG, border: COLOR_BUTTON_ALT_BORDER, text: COLOR_TEXT },
  off: { bg: COLOR_OFF_BG, border: COLOR_OFF_BORDER, text: COLOR_BUTTON_TEXT },
  neutral: { bg: '#4a5562', border: '#6b7682', text: COLOR_TEXT },
};

/**
 * Describes a button for buildButtonGrid and buildButtonRows.
 *
 * @param {string} labelHtml Button label (trusted HTML, already escaped).
 * @param {string} [command] Chat command or link; empty for a read-only value.
 * @param {{tone?: string, swatch?: string, title?: string}} [options] Tone (primary, secondary,
 *   off or neutral; primary by default), a 6-digit hex colour to fill the button with, and hover text.
 * @returns {{labelHtml: string, command: string, tone: string, swatch: string, title: string}} Button.
 */
export function button(labelHtml, command = '', options = {}) {
  return {
    labelHtml: String(labelHtml),
    command: command || '',
    tone: TONES[options.tone] ? options.tone : 'primary',
    swatch: options.swatch || '',
    title: options.title || '',
  };
}

/**
 * The text a label shows: tags left out, an entity counted as one letter.
 *
 * @param {string} html Label HTML.
 * @returns {string} Visible text.
 */
function visibleText(html) {
  let text = '';
  let inTag = false;
  let inEntity = false;
  for (const ch of String(html)) {
    if (inTag) {
      inTag = ch !== '>';
    } else if (inEntity) {
      inEntity = ch !== ';' && /[#\w]/.test(ch);
    } else if (ch === '<') {
      inTag = true;
    } else if (ch === '&') {
      inEntity = true;
      text += 'x';
    } else {
      text += ch;
    }
  }
  return text;
}

/**
 * Guesses a character's width in pixels in a chat button (Roll20's Proxima Nova at
 * 12.3 px, measured in the browser; rounded up a little).
 *
 * @param {string} c One character.
 * @returns {number} Width in pixels.
 */
function charWidth(c) {
  if (/[⺀-鿿가-힯豈-﫿＀-￯]/.test(c)) return 12.5;
  if (/[ijlI.,:;'!|]/.test(c)) return 3;
  if (/[\sftr()[\]\-1/]/.test(c)) return 4.2;
  if (/[mwMWOQ%@]/.test(c)) return 10.5;
  if (/[A-Z]/.test(c)) return 8.8;
  return CHAR_PX;
}

/**
 * Guesses how many lines a label takes in a button whose text area is `room` pixels wide,
 * wrapping between words as the browser does (and inside a word longer than a line).
 *
 * @param {string} text Label.
 * @param {number} room Text width in pixels.
 * @returns {number} Lines, at least 1.
 */
function textLines(text, room) {
  const space = charWidth(' ');
  let lines = 1;
  let used = 0;
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const width = Array.from(word).reduce((sum, c) => sum + charWidth(c), 0);
    const needed = used ? used + space + width : width;
    if (needed <= room) {
      used = needed;
    } else if (width <= room) {
      lines += used ? 1 : 0;
      used = width;
    } else {
      lines += (used ? 1 : 0) + Math.ceil(width / room) - 1;
      used = width % room;
    }
  }
  return lines;
}

/**
 * Guesses how many lines the longest label needs in a button of a given width.
 *
 * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Lines, at least 1.
 */
export function buttonLines(buttons, widthPx) {
  const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
  const lines = buttons.filter(Boolean).map((b) => textLines(visibleText(b.labelHtml), room));
  return Math.max(1, ...lines);
}

/**
 * The widths of the button columns of a row with a given number of buttons: one column
 * of VALUE_BUTTON_PX, or that width shared out, so every row has the same right-hand part.
 *
 * @param {number} count Buttons in the row.
 * @returns {number[]} Widths in pixels.
 */
export function rowButtonWidths(count) {
  const n = Math.max(1, count);
  const each = (VALUE_BUTTON_PX - BUTTON_SPACING_PX * (n - 1)) / n;
  return new Array(n).fill(Number(each.toFixed(2)));
}

/**
 * Draws one button as a table cell.
 *
 * @param {object} b Button from button().
 * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
 * @returns {string} HTML table cell.
 */
function buttonCell(b, { lines, width = '', colspan = 1 }) {
  const tone = TONES[b.tone];
  const colours = b.swatch ? { bg: `#${b.swatch}`, border: '#555', text: '#111' } : tone;
  const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
  const cell = [
    `background:${colours.bg}`,
    `border:1px solid ${colours.border}`,
    'border-radius:3px',
    'padding:0',
    'text-align:center',
    'vertical-align:middle',
    `height:${height}em`,
  ].join(';');
  const inner = [
    `color:${colours.text}`,
    'background:transparent',
    'border:none',
    'display:block',
    'padding:1px 4px',
    'text-decoration:none',
    'font-size:0.9em',
    `line-height:${BUTTON_LINE_EM}`,
    'white-space:normal',
    'overflow-wrap:anywhere',
  ].join(';');
  const span = colspan > 1 ? ` colspan="${colspan}"` : '';
  const tip = b.title ? ` title="${escapeHtml(b.title)}"` : '';
  const content = b.command
    ? `<a href="${escapeHtml(b.command)}" style="${inner}"${tip}>${b.labelHtml}</a>`
    : `<span style="${inner}"${tip}>${b.labelHtml}</span>`;
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  // The button is a one-cell table of its own, so a row made taller by a wrapped label
  // does not stretch it.
  return [
    `<td${span} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr><td style="${cell}">${content}</td></tr></table>`,
    '</td>',
  ].join('');
}

/**
 * Lays buttons out in equal columns, every button the same size. A single button left
 * over on the last row takes the whole row; other short rows keep the column widths.
 *
 * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @param {{widthPx?: number, lines?: number}} [layout] Width the grid has (to work out the
 *   height), or a height in lines shared with the rest of the card.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2, layout = {}) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) return '';
  const lines = layout.lines || buttonLines(list, (layout.widthPx || CHAT_BODY_PX) / columns);
  const width = `${(100 / columns).toFixed(2)}%`;
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    if (row.length === 1 && columns > 1) {
      rows.push(`<tr>${buttonCell(row[0], { lines, colspan: columns })}</tr>`);
      continue;
    }
    const cells = row.map((b) => buttonCell(b, { lines, width }));
    while (cells.length < columns) cells.push(`<td style="width:${width};border:none"></td>`);
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
}

/**
 * Works out one height for every row of a card: the lines the longest label needs in
 * its column.
 *
 * @param {Array<{buttons: Array<object>}>} rows Rows for buildButtonRows.
 * @returns {number} Lines, at least 1.
 */
export function rowLines(rows) {
  const counts = rows.map((row) => {
    const widths = rowButtonWidths(row.buttons.length);
    return buttonLines(row.buttons, widths[0]);
  });
  return Math.max(1, ...counts);
}

/**
 * Builds rows of a label with buttons at the right-hand edge, so the buttons of every row
 * form straight columns of one width and height. A row has one button in a column of
 * VALUE_BUTTON_PX, or two sharing it.
 *
 * @param {Array<{label?: string, labelHtml?: string, buttons: Array<object>}>} rows Rows: label
 *   text (escaped), or trusted labelHtml, and buttons from button().
 * @param {{lines?: number}} [layout] Height in lines (worked out from the labels when left out).
 * @returns {string} HTML table.
 */
export function buildButtonRows(rows, layout = {}) {
  const lines = layout.lines || rowLines(rows);
  const body = rows.map((row) => {
    const label = row.labelHtml ?? escapeHtml(row.label);
    const widths = rowButtonWidths(row.buttons.length);
    const cells = [
      `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;overflow-wrap:anywhere;padding-right:4px;border:none">${label}</td>`,
      ...row.buttons.map((b, i) => buttonCell(b, { lines, width: `${widths[i]}px` })),
    ];
    return `<tr>${cells.join('')}</tr>`;
  });
  return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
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
 * Builds one table heading.
 *
 * @param {string} text Heading text (escaped here).
 * @param {string} [width] CSS width ('' for none).
 * @returns {string} HTML cell.
 */
function tableHeading(text, width = '') {
  const size = width ? `;width:${width}` : '';
  return `<th style="${TH_STYLE}${size}">${escapeHtml(text)}</th>`;
}

/**
 * Builds one table row.
 *
 * @param {string[]} cells Cell HTML (trusted).
 * @returns {string} HTML row.
 */
function tableRow(cells) {
  const tds = cells.map((c) => '<td style="' + TD_STYLE + '">' + c + '</td>');
  return `<tr>${tds.join('')}</tr>`;
}

/**
 * Builds a small table for a chat card. Give a column of buttons a fixed width (and its
 * cells from buildButtonGrid with one height for the table) so the buttons line up.
 *
 * @param {string[]} headers Column headings (escaped here).
 * @param {string[][]} rows Cell HTML (trusted).
 * @param {string[]} [widths] CSS width per column ('' or missing for automatic).
 * @returns {string} HTML string.
 */
export function buildTable(headers, rows, widths = []) {
  const head = headers.map((h, i) => tableHeading(h, widths[i])).join('');
  const body = rows.map(tableRow).join('');
  return `<table style="${TABLE_STYLE};table-layout:fixed"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}
