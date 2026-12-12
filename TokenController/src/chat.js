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
import { getDirectionStyle, isRtl, keepCodeLtr, keepLtr } from './i18n.js';
import { getConfig } from './state.js';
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

// A one-line message: a small box with its own background and text colour, so
// it reads the same in Roll20's light and dark themes.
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

// Aligned buttons (house rule, 2026-12-09; method and live-check fixes from
// Blood and Honor 1.1.0): every button in a grid or a column of rows has the
// same width and height and lines up with its neighbours. Each button is a
// one-cell table with a set height, inside a cell of a fixed width: labels
// wrap instead of widening a button (never cut short), the height is set
// from the longest label so a wrapped label does not leave the other buttons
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
export const VALUE_BUTTON_PX = 120;

// Rows and grids use the same spacing, so their buttons share a right-hand
// edge. Every table and cell sets border:none: Roll20's handout styles draw a
// white frame round tables and cells otherwise.
const BUTTON_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
const INNER_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';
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

// Small print under an item or at the foot of a card.
const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

/**
 * Returns the language cards are drawn in.
 *
 * @returns {string} Locale code.
 */
function lang() {
  return getConfig().language;
}

/**
 * Adds the text direction of the language in use to a box's style. It goes
 * last, because it has to win over a card's own text-align.
 *
 * @param {string} style CSS declarations.
 * @returns {string} The same CSS, with the direction for a right-to-left language.
 */
function directed(style) {
  const direction = getDirectionStyle(lang());
  return direction ? `${style};${direction}` : style;
}

/**
 * Returns the side a row's value or button sits at: the far edge from its
 * label, which starts the line.
 *
 * @returns {'left'|'right'} Side.
 */
function farSide() {
  return isRtl(lang()) ? 'left' : 'right';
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
 * Sends a styled card whispered to a player, or to every GM when no player is given.
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} title Card header text.
 * @param {string|string[]} content HTML body content.
 * @returns {void}
 */
export function whisper(playerId, title, content) {
  const body = Array.isArray(content) ? content.join('') : content;
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${buildCard(title, body)}`, null, {
    noarchive: true,
  });
}

/**
 * Sends a styled card to everyone.
 *
 * @param {string} title Card header text.
 * @param {string} body HTML body content.
 * @returns {void}
 */
export function broadcast(title, body) {
  sendChat(SCRIPT_NAME, buildCard(title, body));
}

/**
 * Sends a warning whispered to a player (or every GM).
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} message Warning text.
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
  const html = keepCodeLtr(`<div style="${directed(style)}">${escapeHtml(message)}</div>`, lang());
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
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
  const html = keepCodeLtr(
    `<div style="${directed(style)}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`,
    lang()
  );
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
}

/**
 * Builds a styled chat card.
 *
 * @param {string} title Header text (escaped).
 * @param {string} body Body HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildCard(title, body) {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  const html = [
    `<div style="${directed(CHAT_CARD_STYLE)}">`,
    `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(html, lang());
}

/**
 * Builds a one-line message: a small box with its own colours, shown inside a card.
 *
 * @param {string} html Trusted HTML.
 * @param {string} [extraStyle=''] More CSS.
 * @returns {string} HTML string.
 */
export function buildLine(html, extraStyle = '') {
  const style = extraStyle ? `${LINE_STYLE};${extraStyle}` : LINE_STYLE;
  return `<div style="${directed(style)}">${html}</div>`;
}

/**
 * Describes a button for buildButtonGrid and buildButtonRows.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @param {{primary?: boolean}} [options] Main colour (blue) rather than the plain one.
 * @returns {{label: string, command: string, primary: boolean}} Button.
 */
export function button(label, command, options = {}) {
  return { label: String(label), command, primary: Boolean(options.primary) };
}

/**
 * Describes a button in the main colour (blue).
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @returns {{label: string, command: string, primary: boolean}} Button.
 */
export function primaryButton(label, command) {
  return button(label, command, { primary: true });
}

/**
 * Guesses a character's width in pixels in a chat button (Roll20's Proxima
 * Nova at 12.3 px, measured in the browser; rounded up a little).
 *
 * @param {string} c One character.
 * @returns {number} Width in pixels.
 */
function charWidth(c) {
  if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/.test(c)) {
    return 12.5;
  }
  if (/[ijlI.,:;'!|]/.test(c)) {
    return 3;
  }
  if (/[\sftr()[\]\-1]/.test(c)) {
    return 4.2;
  }
  if (/[mwMWOQ%\u2264\u2715@\u22EF]/.test(c)) {
    return 10.5;
  }
  if (/[A-Z]/.test(c)) {
    return 8.8;
  }
  return CHAR_PX;
}

// Letters of scripts that may wrap between any two of them (Chinese,
// Japanese and Korean), so a run of them is never one long word.
const WRAPS_ANYWHERE = /[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/u;

// The smallest a label may shrink to, to keep its longest word whole.
const MIN_LABEL_SCALE = 0.75;

// Share of a button's text width a word may fill before it shrinks.
const LABEL_FIT = 0.94;

/**
 * Measures the widest word of a label: the part that cannot wrap.
 *
 * @param {string} text Label.
 * @returns {number} Width in pixels.
 */
function widestWord(text) {
  let widest = 0;
  for (const word of text.split(/\s+/)) {
    let run = 0;
    for (const c of word) {
      run = WRAPS_ANYWHERE.test(c) ? 0 : run + charWidth(c);
      widest = Math.max(widest, WRAPS_ANYWHERE.test(c) ? charWidth(c) : run);
    }
  }
  return widest;
}

/**
 * Works out how much a label has to shrink so that its longest word fits on
 * one line, rather than breaking in the middle (a German label such as
 * "Einstellungen" in a narrow menu button). Never below MIN_LABEL_SCALE: a
 * word longer than that still breaks.
 *
 * @param {string} text Label.
 * @param {number} room Text width in pixels.
 * @returns {number} Scale, 1 when the label fits as it is.
 */
export function labelScale(text, room) {
  // The widths are a guess: leave a little to spare
  const fit = room * LABEL_FIT;
  const widest = widestWord(text);
  return widest > fit ? Math.max(MIN_LABEL_SCALE, Math.floor((fit / widest) * 100) / 100) : 1;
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
  // A shrunk label fits more of itself on a line
  room /= labelScale(text, room);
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
 * @param {Array<object|null|undefined|''>} buttons Buttons from button(); empty items are skipped.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Lines, at least 1.
 */
export function buttonLines(buttons, widthPx) {
  const room = textRoom(widthPx);
  const lines = buttons.filter(Boolean).map((b) => textLines(b.label, room));
  return Math.max(1, ...lines);
}

/**
 * Returns the width a button of a given width has for its label.
 *
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Text width in pixels.
 */
function textRoom(widthPx) {
  return Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
}

/**
 * Draws one button as a table cell. The button is a one-cell table of its
 * own, so a row made taller by a wrapped label does not stretch it. Roll20
 * gives chat links its own button look (pink, white border) unless the link
 * sets its own, so the link is see-through over the cell's look.
 *
 * @param {object} b Button from button().
 * @param {{lines: number, room: number, width?: string, colspan?: number}} layout Height in lines,
 *   width the label has in pixels, width and span.
 * @returns {string} HTML table cell.
 */
function buttonCell(b, { lines, room, width = '', colspan = 1 }) {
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
    'border-radius:0',
    'margin:0',
    'display:block',
    'padding:1px 4px',
    'font-weight:normal',
    'text-decoration:none',
    `font-size:${(0.9 * labelScale(b.label, room)).toFixed(2)}em`,
    `line-height:${BUTTON_LINE_EM}`,
    'white-space:normal',
    'overflow-wrap:anywhere',
  ].join(';');
  const span = colspan > 1 ? ` colspan="${colspan}"` : '';
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  return [
    `<td${span} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr>`,
    `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${keepLtr(escapeHtml(b.label), lang())}</a></td>`,
    '</tr></table></td>',
  ].join('');
}

/**
 * Lays buttons out in equal columns, every button the same size. A single
 * button left over on the last row takes the whole row; other short rows
 * keep the column widths.
 *
 * @param {Array<object|null|undefined|''>} buttons Buttons from button(); empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @param {{widthPx?: number, lines?: number, compass?: boolean}} [layout] Width the grid has, a height
 *   in lines (worked out from the labels when left out; pass one to share a height across a card), and
 *   whether the buttons point the way they sit, so left stays on the left in every language.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2, layout = {}) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const columnPx = (layout.widthPx || CHAT_BODY_PX) / columns;
  const lines = layout.lines || buttonLines(list, columnPx);
  const width = `${(100 / columns).toFixed(2)}%`;
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    if (row.length === 1 && columns > 1) {
      rows.push(
        `<tr>${buttonCell(row[0], { lines, room: textRoom(columnPx * columns), colspan: columns })}</tr>`
      );
      continue;
    }
    const cells = row.map((b) => buttonCell(b, { lines, room: textRoom(columnPx), width }));
    while (cells.length < columns) {
      cells.push(`<td style="width:${width};border:none"></td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  const direction = layout.compass && isRtl(lang()) ? ';direction:ltr' : '';
  return `<table style="${BUTTON_TABLE_STYLE}${direction}">${rows.join('')}</table>`;
}

/**
 * Builds rows of a label (and an optional value) with buttons in fixed-width
 * columns at the far edge, so the buttons of every row form straight
 * columns of one width and height. A row may leave a column empty.
 *
 * @param {Array<{label: string, value?: string, buttons?: Array<object|null|undefined|''>}>} rows
 *   Rows: label text (escaped), trusted value HTML, buttons from button().
 * @param {{widths?: number[], valuePx?: number, lines?: number}} [layout] Button column widths in pixels,
 *   the value column's width (0 for none) and a height in lines (worked out from the labels when left out).
 * @returns {string} HTML table.
 */
export function buildButtonRows(rows, layout = {}) {
  const widths = layout.widths || [VALUE_BUTTON_PX];
  const valuePx = layout.valuePx || 0;
  const side = farSide();
  const gap = (px) => (side === 'left' ? `0 0 0 ${px}px` : `0 ${px}px 0 0`);
  const lines =
    layout.lines ||
    Math.max(
      1,
      ...widths.map((w, i) =>
        buttonLines(
          rows.map((r) => (r.buttons || [])[i]),
          w
        )
      )
    );
  const body = rows.map((row) => {
    const cells = [
      `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding:${gap(4)};border:none;overflow-wrap:anywhere">${escapeHtml(row.label)}</td>`,
    ];
    if (valuePx) {
      cells.push(
        `<td style="width:${valuePx}px;text-align:${side};vertical-align:middle;padding:${gap(6)};border:none">${row.value || ''}</td>`
      );
    }
    widths.forEach((w, i) => {
      const b = (row.buttons || [])[i];
      cells.push(
        b
          ? buttonCell(b, { lines, room: textRoom(w), width: `${w}px` })
          : `<td style="width:${w}px;padding:0;border:none"></td>`
      );
    });
    return `<tr>${cells.join('')}</tr>`;
  });
  return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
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
 * Builds a label/value row. The value may be trusted HTML (e.g. a button).
 *
 * @param {string} label Label text (escaped).
 * @param {string} valueHtml Value HTML.
 * @returns {string} HTML string.
 */
export function buildRow(label, valueHtml) {
  return [
    '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em">${escapeHtml(label)}</td>`,
    `<td style="text-align:${farSide()};width:50%">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
}
