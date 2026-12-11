// ————— CHAT CARDS AND MESSAGES (house style) —————
// The same layout as MidNiteShadow7's other Mods (reference: GMEyesOnly src/chat.js), with SmartAoE's accent.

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
  scriptName,
} from './constants.js';
import { codeLtr, directed, escapeHtml, setApart } from './text.js';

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

// A one-line message (a GM extras line, a player's confirmation, the ready
// line): a small card with its own background and text colour, so it reads
// the same in Roll20's light and dark themes.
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

// Aligned buttons (house rule, 2026-12-09; Blood and Honor's method, commits 0fb6754b, 48d4fe63 and 528f21ca): every
// button in a grid or a column of rows has the same width and height and lines up with its neighbours. Each button
// is a one-cell table of a set height inside a cell of a fixed width: labels wrap instead of widening a button and
// are never cut short; the height comes from the longest label, worked out once for the whole card, so a wrapped
// label does not leave the other buttons shorter; and a row made taller by its label (a long setting name) does not
// stretch the button. The cell draws the button, so Roll20's rewriting of handout links cannot spoil it. Every
// button table and cell sets border:none, because Roll20's handout styles frame every table and cell.

// Usable width of a chat card's body; the usual character width at the buttons' font size (lower-case letters and
// digits, measured in Roll20, rounded up); and the border and padding around a button's text. Used to guess how
// many lines a label needs.
export const CHAT_BODY_PX = 250;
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

/**
 * Describes a button for buildButtonGrid and buildButtonRows.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs (escaped when drawn).
 * @param {{primary?: boolean, title?: string, hrefHtml?: string}} [options] Main colour, a tooltip, and a trusted
 *   href that replaces the command (for an ability call written with HTML entities).
 * @returns {{label: string, command: string, primary: boolean, title: string, hrefHtml: string}} Button.
 */
export function button(label, command, options = {}) {
  return {
    label: String(label),
    command,
    primary: Boolean(options.primary),
    title: options.title || '',
    hrefHtml: options.hrefHtml || '',
  };
}

/**
 * Guesses a character's width in pixels in a chat button (Roll20's Proxima Nova at 12.3 px, measured in the
 * browser; rounded up a little).
 *
 * @param {string} c One character.
 * @returns {number} Width in pixels.
 */
function charWidth(c) {
  //CJK, Hangul, compatibility ideographs and full-width forms
  if (/[⺀-鿿가-힯豈-﫿＀-￯]/.test(c)) {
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
 * Guesses how many lines a label takes in a button whose text area is `room` pixels wide, wrapping between words
 * as the browser does (and inside a word that is longer than a line).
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
  const lines = buttons.filter(Boolean).map((b) => textLines(b.label, room));
  return Math.max(1, ...lines);
}

/**
 * The height, in lines, for every button of a card: the most any of its grids needs, so the whole card's buttons
 * are one height.
 *
 * @param {Array<{buttons: Array<object|null|undefined>, columns?: number, widthPx?: number}>} grids The card's grids
 *   (by columns) and columns of rows (by button width).
 * @returns {number} Lines, at least 1.
 */
export function cardButtonLines(grids) {
  return Math.max(1, ...grids.map((g) => buttonLines(g.buttons, g.widthPx ?? CHAT_BODY_PX / g.columns)));
}

/**
 * The height, in lines, for the buttons of label/button rows (their values in the fixed-width column).
 *
 * @param {Array<[string, object]>} rows Label text and a button from button().
 * @returns {number} Lines, at least 1.
 */
export function rowsButtonLines(rows) {
  return buttonLines(
    rows.map(([, b]) => b),
    VALUE_BUTTON_PX,
  );
}

/**
 * Draws one button: a fixed-width cell holding a one-cell table of a set height.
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
  ].join(';');
  const span = colspan > 1 ? ` colspan="${colspan}"` : '';
  const title = b.title ? ` title="${escapeHtml(b.title)}"` : '';
  const href = b.hrefHtml || escapeHtml(b.command);
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  // The button is a one-cell table of its own, so a row made taller by a wrapped label does not stretch it.
  return [
    `<td${span} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr>`,
    `<td style="${cell}"><a href="${href}"${title} style="${anchor}">${setApart(escapeHtml(b.label))}</a></td>`,
    '</tr></table></td>',
  ].join('');
}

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

// A name inside a section, such as a character or a pool.
const ITEM_TITLE_STYLE = 'font-weight:bold;margin:6px 0 1px 0';

// Small print under an item or at the foot of a card.
const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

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
  sendChat(scriptName, `/w ${whisperTarget(playerId)} ${buildCard(title, body)}`, null, {
    noarchive: true,
  });
}

/**
 * Sends the same card to several players, once each.
 *
 * @param {string[]} playerIds Roll20 player IDs.
 * @param {string} title Card header text.
 * @param {string|string[]} content HTML body content.
 * @returns {void}
 */
export function whisperEach(playerIds, title, content) {
  for (const id of new Set(playerIds)) {
    whisper(id, title, content);
  }
}

/**
 * Sends a styled card to everyone.
 *
 * @param {string} title Card header text.
 * @param {string} body HTML body content.
 * @returns {void}
 */
export function broadcast(title, body) {
  sendChat(scriptName, buildCard(title, body));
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
  const html = codeLtr(`<div style="${directed(style)}">${escapeHtml(message)}</div>`);
  sendChat(scriptName, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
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
  const hintHtml = hint ? `<div style="margin-top:3px;font-size:0.9em">${escapeHtml(hint)}</div>` : '';
  const html = codeLtr(`<div style="${directed(style)}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`);
  sendChat(scriptName, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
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
  return codeLtr(html);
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
  return codeLtr(`<div style="${directed(style)}">${html}</div>`);
}

/**
 * Describes a primary (accent) button for buildButtonGrid or buildButtonRows.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command or link the button runs.
 * @param {object} [options] As button().
 * @returns {object} Button.
 */
export function buildButton(label, command, options = {}) {
  return button(label, command, { ...options, primary: true });
}

/**
 * Describes a secondary (dark) button for buildButtonGrid or buildButtonRows.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command or link the button runs.
 * @param {object} [options] As button().
 * @returns {object} Button.
 */
export function buildSecondaryButton(label, command, options = {}) {
  return button(label, command, { ...options, primary: false });
}

/**
 * Lays buttons out in equal columns, every button the same size. A single button left over on the last row takes
 * the whole row; other short rows keep the column widths.
 *
 * @param {Array<object|null|undefined|string>} buttons Buttons from button(); empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @param {number} [lines] Height in lines (from cardButtonLines, so a whole card shares one height); worked out
 *   from these labels when left out.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2, lines = 0) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const height = lines || buttonLines(list, CHAT_BODY_PX / columns);
  const width = `${(100 / columns).toFixed(2)}%`;
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    if (row.length === 1 && columns > 1) {
      rows.push(`<tr>${buttonCell(row[0], { lines: height, colspan: columns })}</tr>`);
      continue;
    }
    const cells = row.map((b) => buttonCell(b, { lines: height, width }));
    while (cells.length < columns) {
      cells.push(`<td style="width:${width};border:none"></td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
}

/**
 * Builds the name of one item in a section, such as a character, with its
 * value (a tick, or a number of points) at the right-hand edge.
 *
 * @param {string} text Name (escaped).
 * @param {string} [valueHtml=''] Trusted HTML for the right-hand edge.
 * @param {string} [afterHtml=''] Trusted HTML after the name, such as a muted tag.
 * @returns {string} HTML string.
 */
export function buildItemTitle(text, valueHtml = '', afterHtml = '') {
  if (!valueHtml) {
    return `<div style="${ITEM_TITLE_STYLE}">${escapeHtml(text)}${afterHtml}</div>`;
  }
  return [
    `<table style="width:100%;border-collapse:collapse;${ITEM_TITLE_STYLE}"><tr>`,
    `<td style="vertical-align:middle">${escapeHtml(text)}${afterHtml}</td>`,
    `<td style="text-align:right;white-space:nowrap;vertical-align:middle;padding-left:6px">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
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
 * Builds one entry of a command list: the command in the accent colour, with
 * what it does underneath.
 *
 * @param {string} command Command text (escaped).
 * @param {string} description What it does (escaped).
 * @returns {string} HTML string.
 */
export function buildCommandHelp(command, description) {
  return [
    `<div style="margin:7px 0 1px 0;font-family:monospace;font-size:0.85em;color:${COLOR_ACCENT};word-break:break-word">${escapeHtml(command)}</div>`,
    `<div style="font-size:0.9em;line-height:1.35">${escapeHtml(description)}</div>`,
  ].join('');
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
 * Builds rows of a label and a button, such as the settings card, as one table: every button sits in the same
 * fixed-width column at the right-hand edge with one height, and a long value wraps inside its button.
 *
 * @param {Array<[string, object]>} rows Label text (escaped) and a button from button().
 * @param {number} [lines] Height in lines (from cardButtonLines); worked out from these labels when left out.
 * @returns {string} HTML table, or an empty string when there are no rows.
 */
export function buildButtonRows(rows, lines = 0) {
  if (rows.length === 0) {
    return '';
  }
  const layout = { lines: lines || rowsButtonLines(rows), width: `${VALUE_BUTTON_PX}px` };
  const body = rows
    .map(
      ([label, b]) =>
        `<tr><td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${escapeHtml(label)}</td>` +
        `${buttonCell(b, layout)}</tr>`,
    )
    .join('');
  return `<table style="${BUTTON_TABLE_STYLE}">${body}</table>`;
}

/**
 * Escapes text for a chat message: HTML characters, plus square brackets, because sendChat would try to roll a
 * literal [[formula]] and crash the sandbox.
 *
 * @param {*} text - Text.
 * @returns {string} Safe HTML text.
 */
export function chatText(text) {
  return escapeHtml(text).replaceAll('[', '&#91;').replaceAll(']', '&#93;');
}

/**
 * Builds an error box: light red with dark text, so it reads in both themes.
 *
 * @param {string} message - What went wrong (plain text).
 * @returns {string} HTML.
 */
export function buildErrorBox(message) {
  const style = [
    `background:${COLOR_ERROR_BG}`,
    `color:${COLOR_ERROR_TEXT}`,
    `border:1px solid ${COLOR_ERROR_BORDER}`,
    'padding:4px 8px',
    'border-radius:4px',
    'font-size:0.95em',
  ].join(';');
  return codeLtr(`<div style="${directed(style)}">${chatText(message)}</div>`);
}

/**
 * Sends a one-line message to the caller of a command: whispered when whisperString is a /w prefix, public when it
 * is empty (as the command's other output).
 *
 * @param {string} whisperString - '/w "name"', '/w gm' or ''.
 * @param {string} text - Plain text.
 * @returns {void}
 */
export function sayLine(whisperString, text) {
  sendChat(scriptName, `${whisperString} ${buildLine(chatText(text))}`.trim(), null, { noarchive: true });
}

/**
 * Sends an error box to the caller of a command (see sayLine).
 *
 * @param {string} whisperString - '/w "name"', '/w gm' or ''.
 * @param {string} text - Plain text.
 * @returns {void}
 */
export function sayError(whisperString, text) {
  sendChat(scriptName, `${whisperString} ${buildErrorBox(text)}`.trim(), null, { noarchive: true });
}
