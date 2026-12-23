// ————— CHAT CARDS AND MESSAGES (house style) —————
// The same layout as MidNiteShadow7's other Mods (reference: GMEyesOnly src/chat.js), with SmartAoE's accent.

import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_CARD_BG_TOP,
  COLOR_ERROR_ON_CARD,
  COLOR_FAILURE,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  HANDOUT_ICON,
  scriptName,
} from './constants.js';
import { codeLtr, directed, escapeHtml, setApart } from './text.js';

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

const chatHeaderStyle = (accent) =>
  [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_HEADER_TEXT}`,
    'padding:4px 8px',
    `border-bottom:2px solid ${accent}`,
    'font-variant:small-caps',
    'font-weight:bold',
    'font-size:1.05em',
    'text-align:center',
    'letter-spacing:0.05em',
  ].join(';');

const CHAT_CONTENT_STYLE = 'padding:5px 8px;line-height:1.5';

// The Mod's icon at the left of every card header (house style).
export const CHAT_ICON_STYLE =
  'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

// Aligned buttons (house rule, 2026-12-09; Blood and Honor's method, commits 0fb6754b, 48d4fe63 and 528f21ca): every
// button in a grid or a column of rows has the same width and height and lines up with its neighbours. Each button
// is a one-cell table of a set height inside a cell of a fixed width: labels wrap instead of widening a button and
// are never cut short; the height comes from the longest label, worked out once for the whole card, so a wrapped
// label does not leave the other buttons shorter; and a row made taller by its label (a long setting name) does not
// stretch the button. The cell draws the button, so Roll20's rewriting of handout links cannot spoil it. Every
// button table and cell sets border:none, because Roll20's handout styles frame every table and cell.

// Usable width of a chat card's body; the usual character width at the buttons' font size (lower-case letters and
// digits, measured in Roll20, rounded up); and the border and padding around a button's text. Used to guess how
// many lines a label needs.
export const CHAT_BODY_PX = 250;
const CHAR_PX = 7.2;
const BUTTON_TEXT_INSET_PX = 12;
const BUTTON_LINE_EM = 1.35;
const BUTTON_CELL_PAD_EM = 0.45;

// The width of the button column in rows of a label and a button.
export const VALUE_BUTTON_PX = 120;

// Rows and grids use the same spacing, so their buttons share a right-hand edge.
const BUTTON_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
const INNER_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

/**
 * Describes a button for buildButtonGrid and buildButtonRows.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs (escaped when drawn).
 * @param {{primary?: boolean, title?: string, hrefHtml?: string}} [options] Main colour, a tooltip, and a trusted
 *   href that replaces the command (for an ability call written with HTML entities).
 * @returns {{label: string, command: string, primary: boolean, title: string, hrefHtml: string}} Button.
 */
export function button(label, command, options = {}) {
  return {
    label: String(label),
    command,
    primary: Boolean(options.primary),
    title: options.title || '',
    hrefHtml: options.hrefHtml || '',
  };
}

/**
 * Guesses a character's width in pixels in a chat button (Roll20's Proxima Nova at 12.3 px, measured in the
 * browser; rounded up a little).
 *
 * @param {string} c One character.
 * @returns {number} Width in pixels.
 */
function charWidth(c) {
  //CJK, Hangul, compatibility ideographs and full-width forms
  if (/[⺀-鿿가-힯豈-﫿＀-￯]/.test(c)) {
    return 12.5;
  }
  if (/[ijlI.,:;'!|]/.test(c)) {
    return 3;
  }
  if (/[\sftr()[\]\-1]/.test(c)) {
    return 4.2;
  }
  if (/[mwMWOQ%≤✕@]/.test(c)) {
    return 10.5;
  }
  if (/[A-Z]/.test(c)) {
    return 8.8;
  }
  return CHAR_PX;
}

/**
 * Guesses how many lines a label takes in a button whose text area is `room` pixels wide, wrapping between words
 * as the browser does (and inside a word that is longer than a line).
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
  const lines = buttons.filter(Boolean).map((b) => textLines(b.label, room));
  return Math.max(1, ...lines);
}

/**
 * The height, in lines, for every button of a card: the most any of its grids needs, so the whole card's buttons
 * are one height.
 *
 * @param {Array<{buttons: Array<object|null|undefined>, columns?: number, widthPx?: number}>} grids The card's grids
 *   (by columns) and columns of rows (by button width).
 * @returns {number} Lines, at least 1.
 */
export function cardButtonLines(grids) {
  return Math.max(1, ...grids.map((g) => buttonLines(g.buttons, g.widthPx ?? CHAT_BODY_PX / g.columns)));
}

/**
 * The height, in lines, for the buttons of label/button rows (their values in the fixed-width column).
 *
 * @param {Array<[string, object|null]>} rows Label text and a button from button().
 * @param {number} [widthPx] Width of the button column.
 * @returns {number} Lines, at least 1.
 */
export function rowsButtonLines(rows, widthPx = VALUE_BUTTON_PX) {
  return buttonLines(
    rows.map(([, b]) => b),
    widthPx,
  );
}

/**
 * Draws one button: a fixed-width cell holding a one-cell table of a set height.
 *
 * @param {object} b Button from button().
 * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
 * @returns {string} HTML table cell.
 */
function buttonCell(b, { lines, width = '', colspan = 1 }) {
  const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
  const cell = [
    `background:${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BG}`,
    `border:1px solid ${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BORDER}`,
    'border-radius:3px',
    'padding:0',
    'text-align:center',
    'vertical-align:middle',
    `height:${height}em`,
  ].join(';');
  const anchor = [
    `color:${b.primary ? COLOR_BUTTON_TEXT : COLOR_TEXT}`,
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
  const title = b.title ? ` title="${escapeHtml(b.title)}"` : '';
  const href = b.hrefHtml || escapeHtml(b.command);
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  // The button is a one-cell table of its own, so a row made taller by a wrapped label does not stretch it.
  return [
    `<td${span} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr>`,
    `<td style="${cell}"><a href="${href}"${title} style="${anchor}">${setApart(escapeHtml(b.label))}</a></td>`,
    '</tr></table></td>',
  ].join('');
}

// Matches the section headings of the Help and Command Deck handouts.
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

// A name inside a section, such as a character or a pool.
const ITEM_TITLE_STYLE = 'font-weight:bold;margin:6px 0 1px 0';

// Small print under an item or at the foot of a card.
const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

/**
 * Builds a styled chat card.
 *
 * @param {string} title Header text (escaped).
 * @param {string} body Body HTML (trusted).
 * @param {string} [accent=COLOR_ACCENT] Colour of the line under the header.
 * @returns {string} HTML string.
 */
export function buildCard(title, body, accent = COLOR_ACCENT) {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  const html = [
    `<div style="${directed(CHAT_CARD_STYLE)}">`,
    `<div style="${chatHeaderStyle(accent)}">${icon}${escapeHtml(title)}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
  return codeLtr(html);
}

/**
 * Describes a primary (accent) button for buildButtonGrid or buildButtonRows.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command or link the button runs.
 * @param {object} [options] As button().
 * @returns {object} Button.
 */
export function buildButton(label, command, options = {}) {
  return button(label, command, { ...options, primary: true });
}

/**
 * Describes a secondary (dark) button for buildButtonGrid or buildButtonRows.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command or link the button runs.
 * @param {object} [options] As button().
 * @returns {object} Button.
 */
export function buildSecondaryButton(label, command, options = {}) {
  return button(label, command, { ...options, primary: false });
}

/**
 * Lays buttons out in equal columns, every button the same size. A single button left over on the last row takes
 * the whole row; other short rows keep the column widths.
 *
 * @param {Array<object|null|undefined|string>} buttons Buttons from button(); empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @param {number} [lines] Height in lines (from cardButtonLines, so a whole card shares one height); worked out
 *   from these labels when left out.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2, lines = 0) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const height = lines || buttonLines(list, CHAT_BODY_PX / columns);
  const width = `${(100 / columns).toFixed(2)}%`;
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    if (row.length === 1 && columns > 1) {
      rows.push(`<tr>${buttonCell(row[0], { lines: height, colspan: columns })}</tr>`);
      continue;
    }
    const cells = row.map((b) => buttonCell(b, { lines: height, width }));
    while (cells.length < columns) {
      cells.push(`<td style="width:${width};border:none"></td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
}

/**
 * Builds the name of one item in a section, such as a character, with its
 * value (a tick, or a number of points) at the right-hand edge.
 *
 * @param {string} text Name (escaped).
 * @param {string} [valueHtml=''] Trusted HTML for the right-hand edge.
 * @param {string} [afterHtml=''] Trusted HTML after the name, such as a muted tag.
 * @returns {string} HTML string.
 */
export function buildItemTitle(text, valueHtml = '', afterHtml = '') {
  if (!valueHtml) {
    return `<div style="${ITEM_TITLE_STYLE}">${escapeHtml(text)}${afterHtml}</div>`;
  }
  return [
    `<table style="width:100%;border-collapse:collapse;${ITEM_TITLE_STYLE}"><tr>`,
    `<td style="vertical-align:middle">${escapeHtml(text)}${afterHtml}</td>`,
    `<td style="text-align:right;white-space:nowrap;vertical-align:middle;padding-left:6px">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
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
 * Builds one entry of a command list: the command in the accent colour, with
 * what it does underneath.
 *
 * @param {string} command Command text (escaped).
 * @param {string} description What it does (escaped).
 * @returns {string} HTML string.
 */
export function buildCommandHelp(command, description) {
  return [
    `<div style="margin:7px 0 1px 0;font-family:monospace;font-size:0.85em;color:${COLOR_ACCENT};word-break:break-word">${escapeHtml(command)}</div>`,
    `<div style="font-size:0.9em;line-height:1.35">${escapeHtml(description)}</div>`,
  ].join('');
}

/**
 * Builds a section label.
 *
 * @param {string} text Label text.
 * @returns {string} HTML string.
 */
export function buildSectionLabel(text) {
  return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
}

/**
 * Builds a horizontal divider.
 *
 * @returns {string} HTML string.
 */
export function buildDivider() {
  return `<hr style="${DIVIDER_STYLE}">`;
}

/**
 * Builds rows of a label and a button, such as the settings card, as one table: every button sits in the same
 * fixed-width column at the right-hand edge with one height, and a long value wraps inside its button.
 *
 * @param {Array<[string, object|null]>} rows Label text (escaped) and a button from button(), or null for none.
 * @param {number} [lines] Height in lines (from cardButtonLines); worked out from these labels when left out.
 * @param {number} [widthPx] Width of the button column.
 * @returns {string} HTML table, or an empty string when there are no rows.
 */
export function buildButtonRows(rows, lines = 0, widthPx = VALUE_BUTTON_PX) {
  if (rows.length === 0) {
    return '';
  }
  const layout = { lines: lines || rowsButtonLines(rows, widthPx), width: `${widthPx}px` };
  const body = rows
    .map(
      ([label, b]) =>
        `<tr><td${b ? '' : ' colspan="2"'} style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${chatText(label)}</td>` +
        `${b ? buttonCell(b, layout) : ''}</tr>`,
    )
    .join('');
  return `<table style="${BUTTON_TABLE_STYLE}">${body}</table>`;
}

/**
 * Escapes text for a chat message: HTML characters, plus square brackets, because sendChat would try to roll a
 * literal [[formula]] and crash the sandbox.
 *
 * @param {*} text - Text.
 * @returns {string} Safe HTML text.
 */
export function chatText(text) {
  return escapeHtml(text).replaceAll('[', '&#91;').replaceAll(']', '&#93;');
}

/**
 * Builds the card for a message that is only text: a notice, or the damage applied.
 *
 * @param {string} html - Trusted HTML.
 * @returns {string} HTML.
 */
export const buildMessageCard = (html) => buildCard(scriptName, html);

/**
 * Builds the card for an error: the message card with its header line and text in the error colours.
 *
 * @param {string} html - Trusted HTML.
 * @returns {string} HTML.
 */
const buildErrorCard = (html) =>
  buildCard(scriptName, `<div style="color:${COLOR_ERROR_ON_CARD}">${html}</div>`, COLOR_FAILURE);

/**
 * Sends a message to the caller of a command, as a card: whispered when whisperString is a /w prefix, public when it
 * is empty (as the command's other output).
 *
 * @param {string} whisperString - '/w "name"', '/w gm' or ''.
 * @param {string} text - Plain text.
 * @returns {void}
 */
export function sayLine(whisperString, text) {
  sendChat(scriptName, `${whisperString} ${buildMessageCard(chatText(text))}`.trim(), null, { noarchive: true });
}

/**
 * Sends an error card to the caller of a command (see sayLine).
 *
 * @param {string} whisperString - '/w "name"', '/w gm' or ''.
 * @param {string} text - Plain text.
 * @returns {void}
 */
export function sayError(whisperString, text) {
  const card = buildErrorCard(chatText(text));
  sendChat(scriptName, `${whisperString} ${card}`.trim(), null, { noarchive: true });
}
