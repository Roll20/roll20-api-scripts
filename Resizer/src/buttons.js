// Aligned buttons (house rule, 2026-12-09; Blood and Honor's method): every
// button in a grid or a column of label/button rows has the same width and
// height and lines up with its neighbours.
//
// - Each button is a one-cell table of a set height, inside a cell of a fixed
//   width: the inner cell draws the button (background, border) and the link
//   fills it, so a row made taller by a wrapped label does not stretch it.
// - Long labels wrap inside the fixed width and are never cut short.
// - The height is guessed from the longest label, using Roll20's measured
//   font widths and wrapping by word, and is worked out once for the whole
//   card or handout: each grid marks the height it needs, and
//   unifyButtonHeights gives every button the tallest of those marks.
// - Every table and cell sets border:none, because Roll20's handout styles
//   draw a frame round tables.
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

// Usable width of a chat card's body, in pixels; the border and padding
// round a button's text; and the room a flag before the label takes.
export const CHAT_BODY_PX = 250;
const TEXT_INSET_PX = 14;
const IMAGE_PX = 16;

// Marks a button height until unifyButtonHeights settles it for the card.
const HEIGHT_MARK_RE = /height:\{\{button-height:([\d.]+)\}\}em/g;

const ANCHOR_RE = /^<a href="([^"]*)" style="([^"]*)">([\s\S]*)<\/a>$/;

const TABLE_STYLE = 'width:100%;table-layout:fixed;border-collapse:separate;border:none';
const INNER_TABLE_STYLE = `${TABLE_STYLE};border-spacing:0;margin:0`;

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
 * Returns the text a button's label shows (tags dropped, entities as one
 * character).
 *
 * @param {string} inner Label HTML.
 * @returns {string} Visible text.
 */
export function visibleText(inner) {
  // Drops tags by scanning, not with a regular expression, so the time stays linear.
  let text = '';
  let inTag = false;
  for (const c of String(inner)) {
    if (c === '<') {
      inTag = true;
    } else if (c === '>' && inTag) {
      inTag = false;
    } else if (!inTag) {
      text += c;
    }
  }
  return text.replaceAll(/&[#\w]+;/g, '_');
}

/**
 * Guesses a character's width in pixels in a button (Roll20's Proxima Nova
 * at the buttons' size, measured in the browser and rounded up a little).
 *
 * @param {string} c One character.
 * @returns {number} Width in pixels.
 */
export function charWidth(c) {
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
  if (/[mwMWOQ%≤✕@×☐☑]/.test(c)) {
    return 10.5;
  }
  if (/[A-Z]/.test(c)) {
    return 8.8;
  }
  return 7.2;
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
  for (const word of String(text).split(/\s+/)) {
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
 * longer than that still breaks. Same method as DeathTracker's.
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
 * @param {string} inner Label HTML.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Text width in pixels.
 */
function textRoom(inner, widthPx) {
  const room = Math.max(20, widthPx - TEXT_INSET_PX);
  return /<img\b/.test(inner) ? room - IMAGE_PX : room;
}

/**
 * Guesses how many lines a label takes in a text area `room` pixels wide,
 * wrapping between words as the browser does (and inside a word that is
 * longer than a line).
 *
 * @param {string} text Label.
 * @param {number} room Text width in pixels.
 * @returns {number} Lines, at least 1.
 */
export function textLines(text, room) {
  // A shrunk label fits more of itself on a line
  room /= labelScale(text, room);
  const space = charWidth(' ');
  let lines = 1;
  let used = 0;
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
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
 * Returns the height, in em, that fits the longest of some labels.
 *
 * @param {string[]} inners Label HTML.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Height in em.
 */
function commonHeight(inners, widthPx) {
  const lines = Math.max(
    1,
    ...inners.map((inner) => textLines(visibleText(inner), textRoom(inner, widthPx)))
  );
  return Math.round((lines * LINE_EM * 0.9 + PADDING_EM) * 100) / 100;
}

/**
 * Builds one button: a cell of a fixed width holding a one-cell table of a
 * set height, which draws the button.
 *
 * @param {string} html Button HTML.
 * @param {{height: number, px: number}} size Height in em, and width in pixels (to fit the label).
 * @param {string} [width=''] Width of the outer cell.
 * @param {string} [attrs=''] More attributes for the outer cell (colspan).
 * @returns {string} HTML <td>.
 */
function buttonCell(html, { height, px }, width = '', attrs = '') {
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  const parts = parseButton(html);
  if (!parts) {
    return `<td${attrs} style="${outer}">${html}</td>`;
  }
  const scale = labelScale(visibleText(parts.inner), textRoom(parts.inner, px));
  const cell = [
    parts.look,
    'padding:0',
    'text-align:center',
    'vertical-align:middle',
    `height:{{button-height:${height}}}em`,
  ]
    .filter(Boolean)
    .join(';');
  // Roll20's chat styles draw their own button on a link; the cell draws it here.
  const link = [
    'background:transparent',
    'border:none',
    'display:block',
    'padding:2px 6px',
    'text-decoration:none',
    `line-height:${LINE_EM}`,
    'white-space:normal',
    'overflow-wrap:anywhere',
    scaledText(parts.text, scale),
  ]
    .filter(Boolean)
    .join(';');
  return [
    `<td${attrs} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr>`,
    `<td style="${cell}"><a href="${parts.href}" style="${link}">${parts.inner}</a></td>`,
    '</tr></table></td>',
  ].join('');
}

/**
 * Shrinks a link's text style by a scale.
 *
 * @param {string} text Text declarations (color, font-size, font-weight).
 * @param {number} scale Scale, 1 to leave them alone.
 * @returns {string} Declarations.
 */
function scaledText(text, scale) {
  if (scale === 1) {
    return text;
  }
  const size = /font-size:\s*([\d.]+)em/.exec(text);
  const em = ((size ? Number(size[1]) : 1) * scale).toFixed(2);
  const rest = text
    .split(';')
    .filter((d) => d && !/^\s*font-size/.test(d))
    .join(';');
  return [rest, `font-size:${em}em`].filter(Boolean).join(';');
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
 * @param {number} [options.widthPx=CHAT_BODY_PX] Width the grid has, to work out the height.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function alignedGrid(buttons, { columns = 2, widthPx = CHAT_BODY_PX } = {}) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const height = commonHeight(
    list.map((b) => parseButton(b)?.inner ?? ''),
    widthPx / columns
  );
  const width = `${(100 / columns).toFixed(2)}%`;
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    if (row.length === 1 && columns > 1) {
      const span = ` colspan="${columns}"`;
      rows.push(`<tr>${buttonCell(row[0], { height, px: widthPx }, '', span)}</tr>`);
      continue;
    }
    // A short last row keeps the grid's columns: empty cells fill it out.
    const filler = `<td style="width:${width};border:none"></td>`.repeat(columns - row.length);
    rows.push(
      `<tr>${row.map((b) => buttonCell(b, { height, px: widthPx / columns }, width)).join('')}${filler}</tr>`
    );
  }
  return `<table style="${TABLE_STYLE};border-spacing:3px;margin:1px 0">${rows.join('')}</table>`;
}

/**
 * Builds label/button rows in one table: every button has the same width,
 * the same right edge and the same height; a long value wraps inside it, and
 * a long label makes its row taller without stretching the button.
 *
 * @param {Array<[string, string]>} rows Label text (escaped here) and button HTML.
 * @param {object} [options] Options.
 * @param {number} [options.buttonPx=110] Width of the button column, in pixels.
 * @param {string} [options.labelStyle=''] CSS for the labels.
 * @returns {string} HTML table, or an empty string when there are no rows.
 */
export function alignedRows(rows, { buttonPx = 110, labelStyle = '' } = {}) {
  if (rows.length === 0) {
    return '';
  }
  const height = commonHeight(
    rows.map(([, b]) => parseButton(b)?.inner ?? ''),
    buttonPx
  );
  const body = rows
    .map(
      ([label, button]) =>
        `<tr><td style="vertical-align:middle;padding:0 6px 0 0;border:none;${labelStyle}">${escapeHtml(label)}</td>` +
        buttonCell(button, { height, px: buttonPx }, `${buttonPx}px`) +
        '</tr>'
    )
    .join('');
  return `<table style="${TABLE_STYLE};border-spacing:0 3px;margin:1px 0">${body}</table>`;
}
