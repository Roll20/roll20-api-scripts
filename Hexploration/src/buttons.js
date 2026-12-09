// Lines buttons up: equal grids, one fixed-width column for label rows, and
// one height for every button in a grid or column. Self-contained (no imports)
// so other Mods can copy it as it is.
//
// How it works in Roll20 (checked live in chat and handouts, 2026-12-09):
// a button is turned into `display:table;width:100%;height:…` with its label in
// a `display:table-cell;vertical-align:middle` span, inside a table cell with
// `height:1px`. The button then fills its cell, so buttons in one row stretch to
// the tallest of them, and the label stays centred. Rows of a table cannot be
// stretched to match each other by CSS, so every button in a grid or column is
// also given the same height, worked out from the longest label (an estimate:
// a button never gets shorter than its text, it can only grow). Roll20 strips
// `display:flex` from handouts, so it is not used.

/** How a button sits in a line of text. Button styles must end with it. */
export const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';

/** Line height of a button's label, in em. Button styles must set it. */
export const BUTTON_LINE_HEIGHT = 1.3;

/** Fixed width of the buttons in a column of label rows in a chat card, in px. */
export const ROW_BUTTON_WIDTH = 120;

/** Characters that fit on one line of a button {@link ROW_BUTTON_WIDTH} wide. */
export const ROW_BUTTON_CHARS = 15;

/** Characters that fit across a whole chat card; a grid column gets its share. */
export const CHAT_CARD_CHARS = 36;

/** Characters that fit across a whole handout; a grid column gets its share. */
export const HANDOUT_CHARS = 64;

// Padding and border above and below the label, in em.
const BUTTON_EXTRA_HEIGHT = 0.55;

/**
 * Returns the text of a button, as near as it matters for its length.
 *
 * @param {string} html Button HTML.
 * @returns {string} Label text.
 */
function labelText(html) {
  return String(html)
    .replace(/<[^>]*>/g, '')
    .replace(/&[^;\s]{1,10};/g, 'x')
    .trim();
}

/**
 * Estimates how many lines a label takes in a button.
 *
 * @param {string} text Label text.
 * @param {number} charsPerLine Characters that fit on one line.
 * @returns {number} Lines (at least 1).
 */
function labelLines(text, charsPerLine) {
  const words = text.split(/\s+/).filter(Boolean);
  let lines = 1;
  let used = 0;
  for (const word of words) {
    // A word longer than a line is broken over as many lines as it needs.
    const length = word.length;
    if (used === 0) {
      lines += Math.ceil(length / charsPerLine) - 1;
      used = length % charsPerLine || charsPerLine;
    } else if (used + 1 + length <= charsPerLine) {
      used += 1 + length;
    } else {
      lines += Math.ceil(length / charsPerLine);
      used = length % charsPerLine || charsPerLine;
    }
  }
  return lines;
}

/**
 * Works out one height for a set of buttons: enough for the longest label.
 *
 * @param {string[]} buttons Button HTML.
 * @param {number} charsPerLine Characters that fit on one line of a button.
 * @returns {string} CSS height, such as `1.85em`.
 */
export function buttonHeight(buttons, charsPerLine) {
  const lines = Math.max(
    1,
    ...buttons.map((b) => labelLines(labelText(b), Math.max(4, charsPerLine)))
  );
  return `${Math.round((lines * BUTTON_LINE_HEIGHT + BUTTON_EXTRA_HEIGHT) * 100) / 100}em`;
}

/**
 * Turns an inline button into one that fills its table cell: full width, the
 * given height (or the cell's, when the row is taller), label centred.
 *
 * @param {string} html Button HTML whose style ends with {@link BUTTON_INLINE_LAYOUT}.
 * @param {string} height CSS height from {@link buttonHeight}.
 * @returns {string} Button HTML.
 */
export function fillButton(html, height) {
  return String(html)
    .replace(
      BUTTON_INLINE_LAYOUT,
      `display:table;width:100%;height:${height};box-sizing:border-box;margin:0;text-align:center`
    )
    .replace(
      /^(<a\b[^>]*>)([\s\S]*)(<\/a>)$/,
      '$1<span style="display:table-cell;vertical-align:middle">$2</span>$3'
    );
}

/**
 * Lays buttons out in equal columns. Every button fills its cell and has the
 * same height; a button left over on its own on the last row takes the whole
 * row.
 *
 * @param {string[]} buttons Button HTML; empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @param {number} [width=CHAT_CARD_CHARS] Characters across the whole grid ({@link HANDOUT_CHARS} in a handout).
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2, width = CHAT_CARD_CHARS) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const cellWidth = Math.floor(100 / columns);
  const height = buttonHeight(list, Math.floor(width / columns) - 2);
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    const span = row.length === 1 && columns > 1 ? ` colspan="${columns}"` : '';
    const cells = row.map(
      (button) =>
        `<td${span} style="width:${span ? 100 : cellWidth}%;padding:2px;height:1px;vertical-align:middle">${fillButton(button, height)}</td>`
    );
    // An unfinished last row of two or more keeps the column widths.
    const blanks = span ? '' : '<td style="padding:2px"></td>'.repeat(columns - row.length);
    rows.push(`<tr>${cells.join('')}${blanks}</tr>`);
  }
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0">${rows.join('')}</table>`;
}

/**
 * Lays out rows of a label and a button, such as settings, as one table: the
 * buttons form one straight column of a fixed width with the same right edge
 * and the same height. Long values wrap inside the button.
 *
 * @param {Array<[string, string]>} rows Label HTML (escaped by the caller) and button HTML.
 * @param {object} [options] Options.
 * @param {string} [options.labelStyle=''] Style for the label cells.
 * @param {number} [options.buttonWidth=ROW_BUTTON_WIDTH] Button column width, px.
 * @param {number} [options.charsPerLine=ROW_BUTTON_CHARS] Characters on one line of a button.
 * @returns {string} HTML table, or an empty string when there are no rows.
 */
export function buildButtonRows(rows, options = {}) {
  const {
    labelStyle = '',
    buttonWidth = ROW_BUTTON_WIDTH,
    charsPerLine = ROW_BUTTON_CHARS,
  } = options;
  if (rows.length === 0) {
    return '';
  }
  const height = buttonHeight(
    rows.map(([, button]) => button),
    charsPerLine
  );
  const body = rows
    .map(
      ([label, button]) =>
        `<tr><td style="${labelStyle};padding:2px 4px 2px 0;vertical-align:middle">${label}</td><td style="width:${buttonWidth}px;padding:2px 0;height:1px;vertical-align:middle">${fillButton(button, height)}</td></tr>`
    )
    .join('');
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0">${body}</table>`;
}
