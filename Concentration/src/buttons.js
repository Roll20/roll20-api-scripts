// Aligned buttons (house rule, 2026-12-09): every button in a grid or a
// column of rows has the same width and height and lines up with its
// neighbours. Each button is a one-cell table with a set height, inside a
// cell of a fixed width: labels wrap instead of widening a button, the
// height is set from the longest label so a wrapped label does not leave the
// other buttons shorter, and a row made taller by its label does not stretch
// the button. Ported from Blood and Honor (sr/bloodandhonor-v1-1-0, commits
// 0fb6754b, 48d4fe63 and 528f21ca).

import {
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
} from './constants.js';
import { escapeAttr, escapeHtml } from './utils.js';

// Usable width of a chat card's body and of a handout's body; the usual
// character width at the buttons' font size (lower-case letters and digits,
// measured in Roll20, rounded up); and the border and padding around a
// button's text. Used to guess how many lines a label needs.
export const CHAT_BODY_PX = 250;
export const HANDOUT_BODY_PX = 460;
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

// An empty cell keeps a column's width; Roll20's handout styles would otherwise
// draw a border round it.
const EMPTY_CELL_STYLE = 'padding:0;border:none;background:transparent';

/**
 * Describes a button for buildButtonGrid and buildButtonRows.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label (a flag).
 * @returns {{label: string, command: string, primary: boolean, prefixHtml: string}} Button.
 */
export function button(label, command, options = {}) {
  return {
    label: String(label),
    command,
    primary: Boolean(options.primary),
    prefixHtml: options.prefixHtml || '',
  };
}

/**
 * Guesses a character's width in pixels in a chat button (Roll20's Proxima
 * Nova at 12.3 px, measured in the browser; rounded up a little).
 *
 * @param {string} c One character.
 * @returns {number} Width in pixels.
 */
function charWidth(c) {
  // CJK, Hangul, CJK compatibility and full-width forms.
  if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/.test(c)) {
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
 * "Einstellungen" in a narrow button). Never below MIN_LABEL_SCALE: a word
 * longer than that still breaks.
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
 * Returns the width a button has for its label.
 *
 * @param {object} b Button from button().
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Text width in pixels.
 */
function textRoom(b, widthPx) {
  const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
  return b.prefixHtml ? room - 14 : room;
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
 * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Lines, at least 1.
 */
export function buttonLines(buttons, widthPx) {
  const lines = buttons.filter(Boolean).map((b) => textLines(b.label, textRoom(b, widthPx)));
  return Math.max(1, ...lines);
}

/**
 * Draws one button as a table cell.
 *
 * @param {object} b Button from button().
 * @param {{lines: number, px: number, width?: string, colspan?: number}} layout Height in lines,
 *   width in pixels (to fit the label), width and span.
 * @returns {string} HTML table cell.
 */
function buttonCell(b, { lines, px, width = '', colspan = 1 }) {
  const scale = labelScale(b.label, textRoom(b, px));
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
    `font-size:${scale === 1 ? '0.9' : (0.9 * scale).toFixed(2)}em`,
    `line-height:${BUTTON_LINE_EM}`,
    'white-space:normal',
    'overflow-wrap:anywhere',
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
    `<td style="${cell}"><a href="${escapeAttr(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
    '</tr></table></td>',
  ].join('');
}

/**
 * Lays buttons out in equal columns, every button the same size. A single
 * button left over on the last row takes the whole row; other short rows
 * keep the column widths.
 *
 * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @param {number} [widthPx=CHAT_BODY_PX] Width the grid has, to work out the height.
 * @param {number} [lines=0] Height in lines, to share one height with the rest of a card (worked out from the labels when 0).
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2, widthPx = CHAT_BODY_PX, lines = 0) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const height = lines || buttonLines(list, widthPx / columns);
  const width = `${(100 / columns).toFixed(2)}%`;
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    if (row.length === 1 && columns > 1) {
      rows.push(`<tr>${buttonCell(row[0], { lines: height, px: widthPx, colspan: columns })}</tr>`);
      continue;
    }
    const cells = row.map((b) => buttonCell(b, { lines: height, px: widthPx / columns, width }));
    while (cells.length < columns) {
      cells.push(`<td style="width:${width};${EMPTY_CELL_STYLE}"></td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
}

/**
 * Works out the height in lines for rows of buttons: enough for the longest
 * label in any column.
 *
 * @param {Array<{buttons?: Array<object|null|undefined>}>} rows Rows for buildButtonRows.
 * @param {number[]} [widths] Button column widths in pixels.
 * @returns {number} Lines, at least 1.
 */
export function rowLines(rows, widths = [VALUE_BUTTON_PX]) {
  return Math.max(
    1,
    ...widths.map((w, i) =>
      buttonLines(
        rows.map((r) => (r.buttons || [])[i]),
        w
      )
    )
  );
}

/**
 * Builds rows of a label with buttons in fixed-width columns at the right-hand
 * edge, so the buttons of every row form straight columns of one width and
 * height. A row may leave a column empty.
 *
 * @param {Array<{label?: string, labelHtml?: string, buttons?: Array<object|null|undefined>}>} rows
 *   Rows: label text (escaped), or trusted labelHtml; buttons from button().
 * @param {{widths?: number[], lines?: number, rtl?: boolean}} [layout] Button column widths in pixels,
 *   a height in lines (worked out from the labels when left out), and whether the text runs from right
 *   to left, which puts the buttons at the left-hand edge.
 * @returns {string} HTML table, or an empty string when there are no rows.
 */
export function buildButtonRows(rows, layout = {}) {
  if (rows.length === 0) {
    return '';
  }
  const widths = layout.widths || [VALUE_BUTTON_PX];
  const lines = layout.lines || rowLines(rows, widths);
  const labelPadding = layout.rtl ? '0 0 0 4px' : '0 4px 0 0';
  const body = rows.map((row) => {
    const label = row.labelHtml ?? escapeHtml(row.label);
    const cells = [
      `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding:${labelPadding};border:none">${label}</td>`,
    ];
    widths.forEach((w, i) => {
      const b = (row.buttons || [])[i];
      cells.push(
        b
          ? buttonCell(b, { lines, px: w, width: `${w}px` })
          : `<td style="width:${w}px;${EMPTY_CELL_STYLE}"></td>`
      );
    });
    return `<tr>${cells.join('')}</tr>`;
  });
  return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
}
