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
import { getDirectionStyle, isRtl, keepCodeLtr, keepLtr, needsLtr, t } from './i18n.js';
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
const TH_STYLE = [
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
 * Adds the text direction of the language in use to a box's style. It goes
 * last, because it has to win over a card's own text-align.
 *
 * @param {string} style CSS declarations.
 * @returns {string} The same CSS, with the direction for a right-to-left language.
 */
function directed(style) {
  const direction = getDirectionStyle(getConfig().language);
  return direction ? `${style};${direction}` : style;
}

/**
 * Returns the side a line ends on in the language in use, for a value that
 * sits at the far edge from its label.
 *
 * @returns {'left'|'right'} CSS text-align value.
 */
export function endSide() {
  return isRtl(getConfig().language) ? 'left' : 'right';
}

/**
 * Returns the style of a table heading, which lines up with its column.
 *
 * @returns {string} CSS declarations.
 */
export function headingStyle() {
  return isRtl(getConfig().language)
    ? TH_STYLE.replace('text-align:left', 'text-align:right')
    : TH_STYLE;
}

/**
 * Escapes text for a card, keeping a name, a number or English left to right
 * in a right-to-left language.
 *
 * @param {string} text Plain text.
 * @returns {string} HTML.
 */
export function textHtml(text) {
  return keepLtr(escapeHtml(text), getConfig().language);
}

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
  const html = keepCodeLtr(
    `<div style="${directed(style)}"><strong>Warning:</strong> ${textHtml(message)}</div>`,
    getConfig().language
  );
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
    ? `<div style="margin-top:3px;font-size:0.9em">${textHtml(hint)}</div>`
    : '';
  const lang = getConfig().language;
  const html = keepCodeLtr(
    `<div style="${directed(style)}"><strong>${textHtml(t('chat.error', lang))}</strong> ${textHtml(message)}${hintHtml}</div>`,
    lang
  );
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
  const html = [
    `<div style="${directed(CHAT_CARD_STYLE)}">`,
    `<div style="${CHAT_HEADER_STYLE}">${headerHtml}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(html, getConfig().language);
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
  return keepCodeLtr(`<div style="${directed(style)}">${html}</div>`, getConfig().language);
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

// Aligned buttons (house rule, 2026-12-09; Blood and Honor's method): every
// button in a grid or a column of rows has the same width and height and
// lines up with its neighbours. Each button is a one-cell table with a set
// height, inside a cell of a fixed width: labels wrap inside the button
// instead of widening it (never cut short), the height is set from the
// longest label, once per grid, so a wrapped label does not leave the other
// buttons shorter, and a row made taller by its label does not stretch the
// button.

// Usable width of a chat card's body; the usual character width at the
// buttons' font size (lower-case letters and digits, measured in Roll20,
// rounded up); and the border and padding around a button's text. Used to
// guess how many lines a label needs.
export const CHAT_BODY_PX = 250;
// Usable width of the Command Deck handout's body.
export const HANDOUT_BODY_PX = 460;
const CHAR_PX = 7.2;
const BUTTON_TEXT_INSET_PX = 12;
const BUTTON_LINE_EM = 1.35;
const BUTTON_CELL_PAD_EM = 0.45;

// The width of a button column in rows of a label and buttons.
export const VALUE_BUTTON_PX = 120;

// Rows and grids use the same spacing, so their buttons share a right-hand
// edge. border:none stops Roll20's handout styles framing every table and cell.
const BUTTON_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
const INNER_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

/**
 * Describes a button for buildButtonGrid and buildButtonRows.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label.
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
 * Guesses how many lines the longest label needs in a button of a given width.
 *
 * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Lines, at least 1.
 */
export function buttonLines(buttons, widthPx) {
  const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
  const lines = buttons
    .filter(Boolean)
    .map((b) => textLines(b.label, b.prefixHtml ? room - 14 : room));
  return Math.max(1, ...lines);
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
    needsLtr(b.label, getConfig().language) ? 'direction:ltr' : '',
  ]
    .filter(Boolean)
    .join(';');
  const span = colspan > 1 ? ` colspan="${colspan}"` : '';
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  // The button is a one-cell table of its own, so a row made taller by a
  // wrapped label does not stretch it.
  return [
    `<td${span} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr>`,
    `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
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
      `<td style="color:${COLOR_TEXT};font-size:0.9em;vertical-align:middle;padding-right:4px;overflow-wrap:anywhere;border:none">${label}</td>`,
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
      return `<th style="${headingStyle()}${width}">${escapeHtml(h)}</th>`;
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
    ? `color:${valueColor};font-weight:bold;text-align:${endSide()}`
    : `font-weight:bold;text-align:${endSide()}`;
  return [
    '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:55%">${escapeHtml(label)}</td>`,
    `<td style="${valueStyle};width:45%">${textHtml(String(value))}</td>`,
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
