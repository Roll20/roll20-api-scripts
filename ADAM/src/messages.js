// Chat output in the house style shared by MidNiteShadow7's Mods (from
// GMEyesOnly): a dark gradient card with the Mod's icon in the header, a
// one-line message for short confirmations, light red boxes for errors, and
// primary/secondary buttons. Every message sets its own background and text
// colour, so it reads the same in Roll20's light and dark themes. Whispers
// are not kept in the chat archive.

import {
  SCRIPT_NAME,
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_CARD_BG_TOP,
  COLOR_CODE,
  COLOR_ERROR_BG,
  COLOR_ERROR_BORDER,
  COLOR_ERROR_TEXT,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_SUCCESS,
  COLOR_TEXT,
  HANDOUT_ICON,
} from './constants.js';
import { getCodeDirectionStyle, getDirectionStyle, isRtlLocale, keepCodeLtr } from './i18n.js';
import { getSettings } from './state.js';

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

// A one-line message: a small box with its own background and text colour.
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

const ERROR_STYLE = [
  `background:${COLOR_ERROR_BG}`,
  `color:${COLOR_ERROR_TEXT}`,
  `border:1px solid ${COLOR_ERROR_BORDER}`,
  'padding:4px 8px',
  'border-radius:4px',
  'font-size:0.95em',
].join(';');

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

const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

// Code samples inside messages: their own colour, so Roll20's theme does not
// pick one that cannot be read on the card.
const CODE_STYLE = `font-family:monospace;color:${COLOR_CODE};background:transparent`;
const CODE_ON_LIGHT_STYLE = 'font-family:monospace;color:inherit;background:transparent';

/**
 * Escapes HTML-sensitive characters for safe chat rendering.
 *
 * @param {string} value Text to escape.
 * @returns {string} Escaped text.
 */
export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Builds a safe display name for a token in chat output.
 *
 * @param {object} token Roll20 graphic token object.
 * @param {string} fallback Fallback label when token has no name.
 * @returns {string} Escaped token display name.
 */
export function getSafeTokenName(token, fallback) {
  const name = token.get('name');
  return escapeHtml(name?.trim() ? name : fallback);
}

/**
 * Adds the text direction of a language to a box's style. It goes last,
 * because it has to win over a card's own text-align.
 *
 * @param {string} style CSS declarations.
 * @param {string} lang Locale code.
 * @returns {string} The same CSS, with the direction for a right-to-left language.
 */
function directed(style, lang) {
  const direction = getDirectionStyle(lang);
  return direction ? `${style};${direction}` : style;
}

/**
 * Returns the edge a value sits at, opposite its label.
 *
 * @returns {string} CSS text-align value.
 */
function valueAlign() {
  return isRtlLocale(getSettings().language) ? 'left' : 'right';
}

/**
 * Gives every `<code>` in translated text its own colours.
 *
 * @param {string} html Trusted HTML.
 * @param {string} lang Locale code of the text.
 * @param {boolean} [onLight=false] True inside a light box (errors).
 * @returns {string} HTML.
 */
function styleCode(html, lang, onLight = false) {
  const direction = getCodeDirectionStyle(lang);
  const colours = onLight ? CODE_ON_LIGHT_STYLE : CODE_STYLE;
  const style = direction ? `${colours};${direction}` : colours;
  return String(html).replaceAll('<code>', `<code style="${style}">`);
}

/**
 * Builds a styled chat card.
 *
 * @param {string} title Header text (escaped here).
 * @param {string} body Body HTML (trusted).
 * @param {string} [lang] Locale code of the text, when it is not the language in use.
 * @returns {string} HTML string.
 */
export function buildCard(title, body, lang = getSettings().language) {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  const html = [
    `<div style="${directed(CHAT_CARD_STYLE, lang)}">`,
    `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${styleCode(body, lang)}</div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(html, lang);
}

/**
 * Builds a one-line message: a small box with its own colours, for a line
 * that does not need a whole card.
 *
 * @param {string} html Trusted HTML.
 * @param {string} [extraStyle=''] More CSS, such as a border colour.
 * @param {string} [lang] Locale code of the text, when it is not the language in use.
 * @returns {string} HTML string.
 */
export function buildLine(html, extraStyle = '', lang = getSettings().language) {
  const style = extraStyle ? `${LINE_STYLE};${extraStyle}` : LINE_STYLE;
  return keepCodeLtr(`<div style="${directed(style, lang)}">${styleCode(html, lang)}</div>`, lang);
}

/**
 * Builds an error box: a light red box with dark text, the title in bold.
 *
 * @param {string} title Short title (escaped here).
 * @param {string} html What went wrong (trusted HTML).
 * @param {string} [lang] Locale code of the text, when it is not the language in use.
 * @returns {string} HTML string.
 */
export function buildError(title, html, lang = getSettings().language) {
  const heading = title ? `<strong>${escapeHtml(title)}</strong><br>` : '';
  const body = `${heading}${styleCode(html, lang, true)}`;
  return keepCodeLtr(`<div style="${directed(ERROR_STYLE, lang)}">${body}</div>`, lang);
}

// Aligned buttons (house rule, 2026-12-09; Blood and Honor's method, with its
// live-check fixes 48d4fe63 and 528f21ca): every button in a grid or a
// column of rows has the same width and height and lines up with its
// neighbours. Each button is a one-cell table with a set height, inside a
// cell of a fixed width: labels wrap instead of widening a button, the
// height is set from the longest label so a wrapped label does not leave the
// other buttons shorter, and a row made taller by its label does not stretch
// the button.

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

// Rows and grids use the same spacing, so their buttons share a right-hand edge.
export const BUTTON_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
const INNER_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

/**
 * Describes a button for buildButtonGrid and buildButtonRows.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label (a swatch).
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
export function buttonCell(b, { lines, width = '', colspan = 1 }) {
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
 * Builds rows of a label (and an optional value) with buttons in fixed-width
 * columns at the right-hand edge, so the buttons of every row form straight
 * columns of one width and height. A row may leave a column empty.
 *
 * @param {Array<{label: string, value?: string, buttons?: Array<object|null|undefined>}>} rows
 *   Rows: label text (escaped), trusted value HTML and buttons from button().
 * @param {{widths?: number[], lines?: number}} [layout] Button column widths in pixels,
 *   and a height in lines (worked out from the labels when left out).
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
  const align = valueAlign();
  const body = rows.map((row) => {
    const cells = [
      `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${escapeHtml(row.label)}</td>`,
    ];
    widths.forEach((w, i) => {
      const b = (row.buttons || [])[i];
      if (b) {
        cells.push(buttonCell(b, { lines, width: `${w}px` }));
      } else {
        cells.push(
          `<td style="width:${w}px;padding:0;text-align:${align};vertical-align:middle;border:none">${row.value || ''}</td>`
        );
      }
    });
    return `<tr>${cells.join('')}</tr>`;
  });
  return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
}

/**
 * Builds a line of small print.
 *
 * @param {string} html Trusted HTML.
 * @returns {string} HTML string.
 */
export function buildNote(html) {
  return `<div style="${NOTE_STYLE}">${html}</div>`;
}

/**
 * Builds one entry of a command list: the command in the accent colour, with
 * what it does underneath.
 *
 * @param {string} command Command text (escaped here).
 * @param {string} description What it does (trusted HTML from the locale files).
 * @returns {string} HTML string.
 */
export function buildCommandHelp(command, description) {
  return [
    `<div style="margin:7px 0 1px 0;font-family:monospace;font-size:0.85em;color:${COLOR_ACCENT};word-break:break-word">${escapeHtml(command)}</div>`,
    `<div style="font-size:0.9em;line-height:1.35">${description}</div>`,
  ].join('');
}

/**
 * Builds a section label.
 *
 * @param {string} text Label text (escaped here).
 * @returns {string} HTML string.
 */
export function buildSectionLabel(text) {
  return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
}

/**
 * Builds a label/value row.
 *
 * @param {string} label Label text (escaped here).
 * @param {string} valueHtml Value HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildRow(label, valueHtml) {
  return [
    '<table style="width:100%;border-collapse:collapse;margin:2px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em;vertical-align:middle">${escapeHtml(label)}</td>`,
    `<td style="text-align:${valueAlign()};width:50%;vertical-align:middle;padding:0">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
}

/**
 * Returns the Roll20 whisper target for the player who sent a message.
 * Double quotes are removed so the name is safe inside /w "name".
 *
 * @param {object} msgObj Roll20 chat message object.
 * @returns {string} Whisper target text, quoted.
 */
function getWhisperTarget(msgObj) {
  const player = getObj('player', msgObj.playerid);
  const name = player ? player.get('_displayname') : msgObj.who;
  return `"${String(name ?? '').replaceAll('"', '')}"`;
}

/**
 * Whispers HTML to the sender of a message, not archived.
 *
 * @param {object} msgObj Roll20 chat message object.
 * @param {string} html HTML.
 * @returns {void}
 */
function whisperHtml(msgObj, html) {
  sendChat(SCRIPT_NAME, `/w ${getWhisperTarget(msgObj)} ${html}`, null, { noarchive: true });
}

/**
 * Whispers HTML to every GM, not archived.
 *
 * @param {string} html HTML.
 * @returns {void}
 */
function whisperGMHtml(html) {
  sendChat(SCRIPT_NAME, `/w gm ${html}`, null, { noarchive: true });
}

/**
 * Whispers a card to every GM, or a one-line message when there is no header.
 *
 * @param {string} html Message body as HTML.
 * @param {string} [header=""] Card header.
 * @returns {void}
 */
export function whisperGMCard(html, header = '') {
  whisperGMHtml(header ? buildCard(header, html) : buildLine(html));
}

/**
 * Whispers a card to the user that sent the command, or a one-line message
 * when there is no header.
 *
 * @param {object} msgObj Roll20 chat message object.
 * @param {string} html Message body as HTML.
 * @param {string} [header=""] Card header.
 * @param {string} [lang] Locale code of the text, when it is not the language in use.
 * @returns {void}
 */
export function whisperSender(msgObj, html, header = '', lang = getSettings().language) {
  whisperHtml(msgObj, header ? buildCard(header, html, lang) : buildLine(html, '', lang));
}

/**
 * Whispers an error to the user that sent the command.
 *
 * @param {object} msgObj Roll20 chat message object.
 * @param {string} html What went wrong, as HTML.
 * @param {string} [header="Error"] Short title.
 * @param {string} [lang] Locale code of the text, when it is not the language in use.
 * @returns {void}
 */
export function whisperSenderError(msgObj, html, header = '', lang = getSettings().language) {
  whisperHtml(msgObj, buildError(header || t('titles.error', lang), html, lang));
}

/**
 * Builds a success line: the title in bold, then the message, with a green
 * left border.
 *
 * @param {string} html Message as HTML.
 * @param {string} header Short title.
 * @returns {string} HTML string.
 */
function buildSuccess(html, header) {
  const heading = header ? `<strong>${escapeHtml(header)}:</strong> ` : '';
  return buildLine(`${heading}${html}`, `border-left-color:${COLOR_SUCCESS}`);
}

/**
 * Whispers a success line to the user that sent the command.
 *
 * @param {object} msgObj Roll20 chat message object.
 * @param {string} html Message as HTML.
 * @param {string} [header="Success"] Short title.
 * @returns {void}
 */
export function whisperSenderSuccess(msgObj, html, header = 'Success') {
  whisperHtml(msgObj, buildSuccess(html, header));
}

/**
 * Whispers a success line to every GM.
 *
 * @param {string} html Message as HTML.
 * @param {string} [header="Success"] Short title.
 * @returns {void}
 */
export function whisperGMSuccess(html, header = 'Success') {
  whisperGMHtml(buildSuccess(html, header));
}
