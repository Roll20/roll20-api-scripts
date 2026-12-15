import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_CARD_BG_TOP,
  COLOR_DANGER_BG,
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
import { chat, getObject } from './host.js';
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

const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

// Aligned buttons (house rule, 2026-12-09; Blood and Honor's method): every
// button in a grid or a column of rows has the same width and height and lines
// up with its neighbours. Each button is a one-cell table with a set height,
// inside a cell of a fixed width: labels wrap instead of widening a button
// (they are never cut short), the height is set once per table from the
// longest label so a wrapped label does not leave the others shorter, and a
// row made taller by its text does not stretch the button. Live-checked fixes
// from Blood and Honor (48d4fe63, 528f21ca).

// Usable width of a chat card's body and of the Dashboard handout; the usual
// character width at the buttons' font size (lower-case letters and digits,
// measured in Roll20, rounded up); and the border and padding around a
// button's text. Used to guess how many lines a label needs.
export const CHAT_BODY_PX = 250;
export const HANDOUT_BODY_PX = 600;
const CHAR_PX = 7.2;
const BUTTON_TEXT_INSET_PX = 12;
const BUTTON_LINE_EM = 1.35;
const BUTTON_CELL_PAD_EM = 0.45;

// The width of a button column in list rows, and of the Dashboard's action column.
export const LIST_BUTTON_PX = 80;
export const STACK_BUTTON_PX = 110;

// Rows and grids use the same spacing, so their buttons share a right-hand edge.
// Every table and cell sets border:none, as Roll20's handout styles otherwise
// draw a white frame round each one.
const BUTTON_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
const INNER_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

// The colours of each kind of button.
const BUTTON_TONES = {
  primary: { bg: COLOR_BUTTON_BG, border: COLOR_BUTTON_BG, text: COLOR_BUTTON_TEXT },
  secondary: { bg: COLOR_BUTTON_ALT_BG, border: COLOR_BUTTON_ALT_BORDER, text: COLOR_TEXT },
  danger: { bg: COLOR_DANGER_BG, border: COLOR_DANGER_BG, text: '#ffffff', bold: true },
  current: { bg: COLOR_ACCENT, border: COLOR_ACCENT, text: '#1d2a3a', bold: true },
};

const SECTION_LABEL_STYLE = [
  `color:${COLOR_MUTED}`,
  'font-size:0.8em',
  'text-transform:uppercase',
  'letter-spacing:0.08em',
  'margin-top:4px',
  'margin-bottom:2px',
].join(';');

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0`;

/**
 * Returns the whisper target for a player, falling back to all GMs.
 *
 * Double quotes are stripped so the name is safe inside /w "name".
 *
 * @param {string} [playerId] Roll20 player ID.
 * @returns {string} Whisper target text.
 */
function whisperTarget(playerId) {
  const player = playerId && playerId !== 'API' ? getObject('player', playerId) : null;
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
  chat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${buildCard(title, body)}`, { noarchive: true });
}

/**
 * Sends a styled card to everyone.
 *
 * @param {string} title Card header text.
 * @param {string} body HTML body content.
 * @returns {void}
 */
export function broadcast(title, body) {
  chat(SCRIPT_NAME, buildCard(title, body));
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
  const html = `<div style="${style}">${escapeHtml(message)}</div>`;
  chat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, { noarchive: true });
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
  const html = `<div style="${style}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`;
  chat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, { noarchive: true });
}

/**
 * Builds the Mod's icon for a chat card header (18 px, before the title).
 *
 * @returns {string} HTML image, or '' when there is no icon.
 */
export function buildIcon() {
  return HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
}

/**
 * Builds a styled chat card.
 *
 * @param {string} title Header text (escaped).
 * @param {string} body Body HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildCard(title, body) {
  return [
    `<div style="${CHAT_CARD_STYLE}">`,
    `<div style="${CHAT_HEADER_STYLE}">${buildIcon()}${escapeHtml(title)}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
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
  return `<div style="${style}">${html}</div>`;
}

/**
 * Describes a button for buildButtonGrid, buildButtonRows and buildButtonStack.
 * Used as text, it draws itself as a one-button grid.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @param {'primary'|'secondary'|'danger'|'current'} [tone='secondary'] Colours.
 * @returns {{label: string, command: string, tone: string}} Button.
 */
export function button(label, command, tone = 'secondary') {
  return {
    label: String(label),
    command,
    tone: BUTTON_TONES[tone] ? tone : 'secondary',
    toString() {
      return buildButtonGrid([this], 1);
    },
  };
}

/** Character widths in pixels in a chat button, by kind (Proxima Nova at 12.3 px, measured in Roll20). */
const CHAR_WIDTHS = [
  [/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/, 12.5],
  [/[ijlI.,:;'!|]/, 3],
  [/[\sftr()[\]\-1]/, 4.2],
  [/[mwMWOQ%≤✕@…]/, 10.5],
  [/[A-Z]/, 8.8],
];

/**
 * Guesses a character's width in pixels in a chat button, rounded up a little.
 *
 * @param {string} c One character.
 * @returns {number} Width in pixels.
 */
function charWidth(c) {
  const kind = CHAR_WIDTHS.find(([pattern]) => pattern.test(c));
  return kind ? kind[1] : CHAR_PX;
}

/**
 * Guesses how many lines a label takes in a button whose text area is `room`
 * pixels wide, wrapping between words as the browser does (and inside a word
 * that is longer than a line).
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
 * @param {Array<object|string|null|undefined>} buttons Buttons from button(); other items are skipped.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Lines, at least 1.
 */
export function buttonLines(buttons, widthPx) {
  const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
  const lines = buttons
    .filter((b) => b && typeof b === 'object')
    .map((b) => textLines(b.label, room));
  return Math.max(1, ...lines);
}

/**
 * Draws one button: a cell of the layout's width holding a one-cell table of
 * the set height, so a row made taller by its text does not stretch it.
 *
 * @param {object} b Button from button().
 * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
 * @returns {string} HTML table cell.
 */
function buttonCell(b, { lines, width = '', colspan = 1 }) {
  const tone = BUTTON_TONES[b.tone];
  const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
  const cell = [
    `background:${tone.bg}`,
    `border:1px solid ${tone.border}`,
    'border-radius:3px',
    'padding:0',
    'text-align:center',
    'vertical-align:middle',
    `height:${height}em`,
  ].join(';');
  const anchor = [
    `color:${tone.text}`,
    'background:transparent',
    'border:none',
    'display:block',
    'padding:1px 4px',
    'text-decoration:none',
    'font-size:0.9em',
    tone.bold ? 'font-weight:bold' : '',
    `line-height:${BUTTON_LINE_EM}`,
    'white-space:normal',
    'overflow-wrap:anywhere',
  ]
    .filter(Boolean)
    .join(';');
  const span = colspan > 1 ? ` colspan="${colspan}"` : '';
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  return [
    `<td${span} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr>`,
    `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${escapeHtml(b.label)}</a></td>`,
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
 * Builds the rows of a list: text on the left, buttons in fixed-width columns
 * at the right-hand edge, so the buttons of every row form straight columns of
 * one width and height. A row may leave a column empty, or put plain HTML in it;
 * a column that no row uses is left out, so it does not squeeze the text.
 *
 * @param {Array<{labelHtml: string, buttons?: Array<object|string|null|undefined>}>} rows
 *   Rows: trusted label HTML; buttons from button(), or trusted HTML for a column.
 * @param {{widths?: number[]}} [layout] Button column widths in pixels.
 * @returns {string} HTML table, or an empty string when there are no rows.
 */
export function buildButtonRows(rows, layout = {}) {
  if (rows.length === 0) {
    return '';
  }
  const used = (layout.widths || [LIST_BUTTON_PX])
    .map((width, i) => ({ width, i }))
    .filter(({ i }) => rows.some((r) => (r.buttons || [])[i]));
  const widths = used.map((c) => c.width);
  rows = rows.map((r) => ({
    labelHtml: r.labelHtml,
    buttons: used.map(({ i }) => (r.buttons || [])[i]),
  }));
  const lines = Math.max(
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
      `<td style="font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${row.labelHtml}</td>`,
    ];
    widths.forEach((w, i) => {
      const b = (row.buttons || [])[i];
      if (b && typeof b === 'object') {
        cells.push(buttonCell(b, { lines, width: `${w}px` }));
      } else {
        cells.push(
          `<td style="width:${w}px;padding:0;border:none;text-align:center;vertical-align:middle">${typeof b === 'string' ? b : ''}</td>`
        );
      }
    });
    return `<tr>${cells.join('')}</tr>`;
  });
  return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
}

/**
 * Stacks buttons in one column of fixed width and one height, for a table's
 * action cell in the Dashboard.
 *
 * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
 * @param {number} [widthPx=STACK_BUTTON_PX] Button width in pixels.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonStack(buttons, widthPx = STACK_BUTTON_PX) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const lines = buttonLines(list, widthPx);
  const width = `${widthPx}px`;
  const rows = list.map((b) => `<tr>${buttonCell(b, { lines, width })}</tr>`);
  return `<table style="border-collapse:separate;border-spacing:0 3px;margin:0;border:none">${rows.join('')}</table>`;
}

/**
 * Builds a small muted note.
 *
 * @param {string} text Note text (escaped).
 * @returns {string} HTML string.
 */
export function buildNote(text) {
  return `<div style="${NOTE_STYLE}">${escapeHtml(text)}</div>`;
}

/**
 * Describes a primary action button.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @returns {object} Button from button().
 */
export function buildButton(label, command) {
  return button(label, command, 'primary');
}

/**
 * Describes a secondary action button.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @returns {object} Button from button().
 */
export function buildSecondaryButton(label, command) {
  return button(label, command, 'secondary');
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
    `<td style="text-align:right;width:50%">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
}
