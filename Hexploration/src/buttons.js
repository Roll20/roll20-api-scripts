// Aligned buttons (house rule, 2026-12-09), after Blood and Honor 1.1.0
// (`Blood-and-Honor/src/chat.js`, commit 0fb6754b): every button in a grid or
// a column of rows has the same width and height and lines up with its
// neighbours. The button is drawn by its table cell, so all cells of a row
// share one height; widths are fixed, so labels wrap instead of widening a
// button (never cut short); and the height is set once per table from the
// longest label, so a wrapped label does not leave the other buttons shorter.

import {
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
} from './constants.js';
import { escapeHtml } from './utils.js';

// Usable width of a chat card's body, and a character's width at the
// buttons' font size, used to guess how many lines a label needs.
export const CHAT_BODY_PX = 250;

/** Usable width of a handout, for grids in the Command Deck. */
export const HANDOUT_BODY_PX = 560;

const CHAR_PX = 6.5;
const BUTTON_LINE_EM = 1.35;
const BUTTON_CELL_PAD_EM = 0.45;

/** The width of the button column in rows of a label and a button. */
export const VALUE_BUTTON_PX = 120;

// Rows and grids use the same spacing, so their buttons share a right-hand edge.
// Roll20's handout CSS frames tables and cells, so the table and every cell
// that is not a button say border:none.
const BUTTON_TABLE_STYLE =
  'width:100%;border:none;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0';

/**
 * Describes a button for buildButtonGrid and buildButtonRows.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label (a flag or swatch).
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
 * Guesses how many lines the longest label needs in a button of a given width.
 *
 * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Lines, at least 1.
 */
export function buttonLines(buttons, widthPx) {
  const perLine = Math.max(3, Math.floor((widthPx - 10) / CHAR_PX));
  const lengths = buttons.filter(Boolean).map((b) => b.label.length + (b.prefixHtml ? 2 : 0));
  return Math.max(1, ...lengths.map((n) => Math.ceil(n / perLine)));
}

/**
 * Draws one button as a table cell.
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
    width ? `width:${width}` : '',
  ]
    .filter(Boolean)
    .join(';');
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
  return `<td${span} style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`;
}

/**
 * Lays buttons out in equal columns, every button the same size. A single
 * button left over on the last row takes the whole row; other short rows
 * keep the column widths.
 *
 * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @param {number} [widthPx=CHAT_BODY_PX] Width the grid has, to work out the height.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2, widthPx = CHAT_BODY_PX) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const lines = buttonLines(list, widthPx / columns);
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
      cells.push(`<td style="width:${width};border:none"></td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
}

/**
 * Builds rows of a label with buttons in fixed-width columns at the
 * right-hand edge, so the buttons of every row form straight columns of one
 * width and height. A row may leave a column empty.
 *
 * @param {Array<{label: string, labelHtml?: string, buttons?: Array<object|null|undefined>}>} rows
 *   Rows: label text (escaped), or trusted labelHtml; buttons from button().
 * @param {{widths?: number[], lines?: number}} [layout] Button column widths in pixels, and a
 *   height in lines (worked out from the labels when left out).
 * @returns {string} HTML table.
 */
export function buildButtonRows(rows, layout = {}) {
  const widths = layout.widths || [VALUE_BUTTON_PX];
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
    const label = row.labelHtml ?? escapeHtml(row.label);
    const cells = [
      `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${label}</td>`,
    ];
    widths.forEach((w, i) => {
      const b = (row.buttons || [])[i];
      cells.push(
        b
          ? buttonCell(b, { lines, width: `${w}px` })
          : `<td style="width:${w}px;padding:0;border:none"></td>`
      );
    });
    return `<tr>${cells.join('')}</tr>`;
  });
  return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
}
