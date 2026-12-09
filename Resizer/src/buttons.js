// Aligned buttons (house rule, 2026-12-09): every button in a grid or a column
// of label/button rows has the same width and height and lines up with its
// neighbours. The table cell draws the button (background, border), so a
// cell that is taller than its text still looks like one button; the link
// inside fills the cell. Long labels wrap inside the fixed width and are
// never cut short. Heights are worked out once for the whole card or
// handout: each grid marks the height its longest label needs, and
// unifyButtonHeights gives every button the tallest of those marks.
//
// Works on any <a href="…" style="…">…</a> made by chat.js or journals.js.

import { escapeHtml } from './utils.js';

// Style properties that make up a button's look and stay on its cell.
const LOOK_PROPS = new Set([
  'background',
  'background-color',
  'background-image',
  'border',
  'border-radius',
]);
// Style properties the link keeps (text).
const TEXT_PROPS = new Set(['color', 'font-size', 'font-weight']);

// Line height of a button's text, and the room its padding takes, in em.
const LINE_EM = 1.3;
const PADDING_EM = 0.6;

// Marks a button height until unifyButtonHeights settles it for the card.
const HEIGHT_MARK_RE = /height:\{\{button-height:([\d.]+)\}\}em/g;

const ANCHOR_RE = /^<a href="([^"]*)" style="([^"]*)">([\s\S]*)<\/a>$/;

/**
 * Splits a button made by buildButton (or a handout button) into its parts.
 *
 * @param {string} html Button HTML.
 * @returns {{href: string, look: string, text: string, inner: string}|null} Parts, or null
 *   when the HTML is not a single styled link.
 */
export function parseButton(html) {
  const match = ANCHOR_RE.exec(String(html).trim());
  if (!match) {
    return null;
  }
  const [, href, style, inner] = match;
  const look = [];
  const text = [];
  for (const declaration of style.split(';')) {
    const colon = declaration.indexOf(':');
    if (colon < 0) {
      continue;
    }
    const prop = declaration.slice(0, colon).trim().toLowerCase();
    if (LOOK_PROPS.has(prop)) {
      look.push(declaration.trim());
    } else if (TEXT_PROPS.has(prop)) {
      text.push(declaration.trim());
    }
  }
  return { href, look: look.join(';'), text: text.join(';'), inner };
}

/**
 * Returns how many characters of a button's label are shown (tags and
 * entities count as what they show; an image counts as two).
 *
 * @param {string} inner Label HTML.
 * @returns {number} Visible length.
 */
export function visibleLength(inner) {
  const images = (String(inner).match(/<img\b/g) || []).length;
  const text = String(inner)
    .replaceAll(/<[^>]*>/g, '')
    .replaceAll(/&[#\w]+;/g, '_');
  return text.length + images * 2;
}

/**
 * Returns the height, in em, that fits the longest of some labels.
 *
 * @param {string[]} inners Label HTML.
 * @param {number} charsPerLine Characters that fit on one line of a button.
 * @returns {number} Height in em.
 */
function commonHeight(inners, charsPerLine) {
  const lines = Math.max(
    1,
    ...inners.map((inner) => Math.ceil(visibleLength(inner) / Math.max(1, charsPerLine)))
  );
  return Math.round((lines * LINE_EM + PADDING_EM) * 100) / 100;
}

/**
 * Builds one button as a table cell of a fixed height.
 *
 * @param {string} html Button HTML.
 * @param {number} height Height in em.
 * @param {string} [cellStyle=''] More CSS for the cell (width).
 * @param {string} [attrs=''] More attributes for the cell (colspan).
 * @returns {string} HTML <td>.
 */
function buttonCell(html, height, cellStyle = '', attrs = '') {
  const parts = parseButton(html);
  if (!parts) {
    return `<td${attrs} style="${cellStyle}">${html}</td>`;
  }
  const style = [
    parts.look,
    'padding:0',
    'text-align:center',
    'vertical-align:middle',
    `height:{{button-height:${height}}}em`,
    cellStyle,
  ]
    .filter(Boolean)
    .join(';');
  const link = [
    'display:block',
    'padding:2px 6px',
    'text-decoration:none',
    `line-height:${LINE_EM}`,
    'white-space:normal',
    'overflow-wrap:anywhere',
    parts.text,
  ]
    .filter(Boolean)
    .join(';');
  return `<td${attrs} style="${style}"><a href="${parts.href}" style="${link}">${parts.inner}</a></td>`;
}

/**
 * Gives every button in a card or handout one height, the tallest any of its
 * grids or rows needs. Call it once on the finished card or handout.
 *
 * @param {string} html Card or handout HTML.
 * @returns {string} HTML with every button height settled.
 */
export function unifyButtonHeights(html) {
  const marks = [...String(html).matchAll(HEIGHT_MARK_RE)].map((m) => Number(m[1]));
  if (marks.length === 0) {
    return html;
  }
  const height = Math.max(...marks);
  return String(html).replaceAll(HEIGHT_MARK_RE, `height:${height}em`);
}

/**
 * Lays buttons out in equal columns, all the same height; a button left over
 * on the last row takes the whole row.
 *
 * @param {string[]} buttons Button HTML; empty items are skipped.
 * @param {object} [options] Options.
 * @param {number} [options.columns=2] Buttons per row.
 * @param {number} [options.charsPerLine=16] Characters that fit on one line of a button.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function alignedGrid(buttons, { columns = 2, charsPerLine = 16 } = {}) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const height = commonHeight(
    list.map((b) => parseButton(b)?.inner ?? ''),
    charsPerLine
  );
  const width = Math.floor(100 / columns);
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    const spans = row.length === 1 && columns > 1;
    const attrs = spans ? ` colspan="${columns}"` : '';
    const cellWidth = spans ? '' : `width:${width}%`;
    // A short last row keeps the grid's columns: empty cells fill it out.
    const filler = spans ? '' : `<td style="width:${width}%"></td>`.repeat(columns - row.length);
    rows.push(
      '<tr>' + row.map((b) => buttonCell(b, height, cellWidth, attrs)).join('') + filler + '</tr>'
    );
  }
  return `<table style="width:100%;table-layout:fixed;border-collapse:separate;border-spacing:3px;margin:1px 0">${rows.join('')}</table>`;
}

/**
 * Builds label/button rows in one table: every button has the same width,
 * the same right edge and the same height; a long value wraps inside it.
 *
 * @param {Array<[string, string]>} rows Label text (escaped here) and button HTML.
 * @param {object} [options] Options.
 * @param {string} [options.buttonWidth='110px'] Width of the button column.
 * @param {number} [options.charsPerLine=14] Characters that fit on one line of a button.
 * @param {number} [options.labelCharsPerLine=22] Characters that fit on one line of a label.
 * @param {string} [options.labelStyle=''] CSS for the labels.
 * @returns {string} HTML table, or an empty string when there are no rows.
 */
export function alignedRows(
  rows,
  { buttonWidth = '110px', charsPerLine = 14, labelCharsPerLine = 22, labelStyle = '' } = {}
) {
  if (rows.length === 0) {
    return '';
  }
  // A label that wraps makes its row taller, so the buttons take the height
  // of the tallest label or value.
  const height = Math.max(
    commonHeight(
      rows.map(([, b]) => parseButton(b)?.inner ?? ''),
      charsPerLine
    ),
    commonHeight(
      rows.map(([label]) => escapeHtml(label)),
      labelCharsPerLine
    )
  );
  const body = rows
    .map(
      ([label, button]) =>
        `<tr><td style="vertical-align:middle;padding:0 6px 0 0;${labelStyle}">${escapeHtml(label)}</td>` +
        buttonCell(button, height, `width:${buttonWidth}`) +
        '</tr>'
    )
    .join('');
  return `<table style="width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0 3px;margin:1px 0">${body}</table>`;
}
