// Chat output in the house style shared by MidNiteShadow7's Mods: cards
// with the Mod's icon in the header, one-line messages, buttons and the
// warning and error boxes. Every message sets its own background and text
// colour, so it reads the same in Roll20's light and dark themes.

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
import { getCodeBlockDirectionStyle, getDirectionStyle, keepCodeLtr } from './i18n.js';
import { getConfig } from './state.js';
import { escapeAttr, escapeHtml } from './utils.js';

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

// A one-line message (a confirmation, a short notice): a small box with its
// own background and text colour.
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

// Aligned buttons (house rule, 2026-12-09; Blood and Honor's method): every
// button in a grid or a column of rows has the same width and height and
// lines up with its neighbours. Each button is a one-cell table with a set
// height, inside a cell of a fixed width: labels wrap instead of widening a
// button (never cut short), the height is set from the longest label, worked
// out once per card, so a wrapped label does not leave the other buttons
// shorter, and a row made taller by its label does not stretch the button.

// Usable width of a chat card's body; the usual character width at the
// buttons' font size (lower-case letters and digits, measured in Roll20,
// rounded up); and the border and padding around a button's text. Used to
// guess how many lines a label needs.
export const CHAT_BODY_PX = 250;
const CHAR_PX = 7.2;
const BUTTON_TEXT_INSET_PX = 12;
const BUTTON_LINE_EM = 1.35;
const BUTTON_CELL_PAD_EM = 0.45;

// The width of the button column in rows of a label and a button.
export const VALUE_BUTTON_PX = 90;

// Rows and grids use the same spacing, so their buttons share a right-hand edge.
// Handouts draw a frame round every table and cell, so these set border:none.
const BUTTON_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
const INNER_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

// Matches the section headings of the Command Deck handout.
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

// Small print under an item or at the foot of a card.
const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

const BOX_STYLE = 'padding:4px 8px;border-radius:4px;font-size:0.95em';

/**
 * Draws a message's box in the text direction of the language in use. The
 * direction goes last in the style, because it has to win over a card's own
 * text-align.
 *
 * @param {string} style CSS declarations.
 * @param {string} html Trusted HTML.
 * @returns {string} HTML string.
 */
function buildBox(style, html) {
  const lang = getConfig().language;
  const direction = getDirectionStyle(lang);
  const css = direction ? `${style};${direction}` : style;
  return keepCodeLtr(`<div style="${css}">${html}</div>`, lang);
}

/**
 * Returns the whisper target for a player, falling back to all GMs.
 *
 * Double quotes are stripped so the name is safe inside /w "name".
 *
 * @param {string} [playerId] Roll20 player ID.
 * @returns {string} Whisper target text.
 */
function whisperTarget(playerId) {
  const player = playerId ? getObj('player', playerId) : null;
  if (!player) {
    return 'gm';
  }
  return `"${String(player.get('displayname') || playerId).replaceAll('"', '')}"`;
}

/**
 * Keeps chat HTML on one line. Roll20 only whispers the first line of a
 * message and posts the rest publicly, so a stray line break would leak
 * the end of a GM card to the players.
 *
 * @param {string} html Chat HTML.
 * @returns {string} The same HTML without line breaks.
 */
export function oneLine(html) {
  return String(html).replaceAll(/\r?\n/g, ' ');
}

/**
 * Whispers HTML to a player, or to every GM when no player is given.
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} html Chat HTML.
 * @returns {void}
 */
function whisperHtml(playerId, html) {
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${oneLine(html)}`, null, {
    noarchive: true,
  });
}

/**
 * Sends a styled card whispered to a player, or to every GM when no player is given.
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} title Card header text.
 * @param {string|string[]} content HTML body content.
 * @returns {void}
 */
export function whisper(playerId, title, content) {
  const body = Array.isArray(content) ? content.join('') : content;
  whisperHtml(playerId, buildCard(title, body));
}

/**
 * Sends a one-line message whispered to a player (or every GM).
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} html Trusted HTML.
 * @returns {void}
 */
export function whisperLine(playerId, html) {
  whisperHtml(playerId, buildLine(html));
}

/**
 * Sends a styled card to everyone.
 *
 * @param {string} title Card header text.
 * @param {string} body HTML body content.
 * @returns {void}
 */
export function broadcast(title, body) {
  sendChat(SCRIPT_NAME, oneLine(buildCard(title, body)));
}

/**
 * Sends a warning whispered to a player (or every GM).
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} message Warning text.
 * @returns {void}
 */
export function whisperWarning(playerId, message) {
  const style = `background:${COLOR_WARNING_BG};color:${COLOR_WARNING_TEXT};border:1px solid ${COLOR_WARNING_BORDER};${BOX_STYLE}`;
  whisperHtml(playerId, buildBox(style, escapeHtml(message)));
}

/**
 * Sends an error whispered to a player (or every GM).
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} message What went wrong.
 * @param {string} [hint] How to fix it.
 * @returns {void}
 */
export function whisperError(playerId, message, hint) {
  const style = `background:${COLOR_ERROR_BG};color:${COLOR_ERROR_TEXT};border:1px solid ${COLOR_ERROR_BORDER};${BOX_STYLE}`;
  const hintHtml = hint
    ? `<div style="margin-top:3px;font-size:0.9em">${escapeHtml(hint)}</div>`
    : '';
  whisperHtml(playerId, buildBox(style, `<strong>${escapeHtml(message)}</strong>${hintHtml}`));
}

/**
 * Builds a styled chat card, with the Mod's icon before the title.
 *
 * @param {string} title Header text (escaped).
 * @param {string} body Body HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildCard(title, body) {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  const header = `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`;
  const content = `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`;
  return buildBox(CHAT_CARD_STYLE, `${header}${content}`);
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
  return buildBox(style, html);
}

/**
 * Describes a primary action button, for buildButtonGrid and buildButtonRows.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @returns {{label: string, command: string, primary: boolean}} Button.
 */
export function buildButton(label, command) {
  return { label: String(label), command, primary: true };
}

/**
 * Describes a secondary action button, for buildButtonGrid and buildButtonRows.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @returns {{label: string, command: string, primary: boolean}} Button.
 */
export function buildSecondaryButton(label, command) {
  return { label: String(label), command, primary: false };
}

/**
 * Guesses how many lines the longest label needs in a button of a given width.
 *
 * @param {Array<object|null|undefined|false|''>} buttons Buttons; empty items are skipped.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Lines, at least 1.
 */
export function buttonLines(buttons, widthPx) {
  const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
  const lines = buttons.filter(Boolean).map((b) => textLines(b.label, room));
  return Math.max(1, ...lines);
}

/**
 * Guesses a character's width in pixels in a chat button (Roll20's Proxima
 * Nova at 12.3 px, measured in the browser; rounded up a little).
 *
 * @param {string} c One character.
 * @returns {number} Width in pixels.
 */
function charWidth(c) {
  // CJK, Hangul and full-width forms.
  if (/[⺀-鿿가-힯豈-﫿＀-￯]/.test(c)) {
    return 12.5;
  }
  if (/[ijlI.,:;'!|]/.test(c)) {
    return 3;
  }
  if (/[\sftr()[\]\-1]/.test(c)) {
    return 4.2;
  }
  if (/[mwMWOQ%≤✕@▲▼]/.test(c)) {
    return 10.5;
  }
  if (/[A-Z]/.test(c)) {
    return 8.8;
  }
  return CHAR_PX;
}

/**
 * Guesses how many lines a label takes in a button whose text area is
 * `room` pixels wide, wrapping between words as the browser does (and inside
 * a word that is longer than a line).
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
 * Draws one button as a table cell.
 *
 * @param {{label: string, command: string, primary: boolean}} b Button.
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
    'overflow-wrap:break-word',
  ].join(';');
  const span = colspan > 1 ? ` colspan="${colspan}"` : '';
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  // The button is a one-cell table of its own, so a row made taller by a
  // wrapped label does not stretch it.
  return [
    `<td${span} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr>`,
    `<td style="${cell}"><a href="${escapeAttr(b.command)}" style="${anchor}">${escapeHtml(b.label)}</a></td>`,
    '</tr></table></td>',
  ].join('');
}

/**
 * Lays buttons out in equal columns, every button the same size. A single
 * button left over on the last row takes the whole row; other short rows
 * keep the column widths.
 *
 * @param {Array<object|null|undefined|false|''>} buttons Buttons; empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @param {{widthPx?: number, lines?: number}} [layout] Width the grid has, and a
 *        height in lines for the whole card (worked out from the labels when left out).
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2, layout = {}) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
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
    while (cells.length < columns) {
      cells.push(`<td style="width:${width};padding:0;border:none"></td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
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
 * Builds rows of a label (with an optional value under it) and a button. The
 * buttons form one column of a fixed width at the right-hand edge, so they
 * line up and share one height; long labels wrap inside the button.
 *
 * @param {{label: string, value?: string, button: object}[]} rows Label and
 *        value text (escaped here) and a button.
 * @param {{lines?: number}} [layout] Height in lines for the whole card
 *        (worked out from the labels when left out).
 * @returns {string} HTML table.
 */
export function buildButtonRows(rows, layout = {}) {
  const lines =
    layout.lines ||
    buttonLines(
      rows.map((row) => row.button),
      VALUE_BUTTON_PX
    );
  const body = rows.map((row) => {
    const value = row.value
      ? `<div style="color:${COLOR_TEXT}">${escapeHtml(row.value)}</div>`
      : '';
    return [
      '<tr>',
      `<td style="font-size:0.9em;vertical-align:middle;padding:0 4px 0 0;overflow-wrap:anywhere;border:none">`,
      `<div style="color:${COLOR_MUTED}">${escapeHtml(row.label)}</div>${value}</td>`,
      buttonCell(row.button, { lines, width: `${VALUE_BUTTON_PX}px` }),
      '</tr>',
    ].join('');
  });
  return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
}

/**
 * Builds a block of monospace text, keeping line breaks. It is code, so it
 * stays left to right in every language.
 *
 * @param {string} text Text (escaped here).
 * @returns {string} HTML string.
 */
export function buildCode(text) {
  const style = `font-family:monospace;font-size:0.85em;white-space:pre-wrap;word-break:break-word;background:rgba(0,0,0,0.25);color:${COLOR_TEXT};padding:3px 5px;border-radius:3px;margin:2px 0`;
  const direction = getCodeBlockDirectionStyle(getConfig().language);
  const css = direction ? `${style};${direction}` : style;
  return `<div style="${css}">${escapeHtml(text).replaceAll(/\r?\n/g, '<br>')}</div>`;
}
