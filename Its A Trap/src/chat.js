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
import { getDirectionStyle, isolate, isRtl, keepCodeLtr } from './i18n.js';
import { getLang } from './state.js';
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

// Aligned buttons (house rule, Blood and Honor's method): every button is the
// same size as its neighbours and lines up with them. The button is drawn by
// its table cell (background, border and height on the td, the link filling
// it), so all cells of a row share one height. Widths are fixed, so a long
// label wraps instead of widening the button, and the height comes from the
// longest label, so a wrapped label does not leave its neighbours shorter.

// Usable width of a chat card's body and of a handout; the usual character
// width at the buttons' font size (lower-case letters and digits, measured in
// Roll20, rounded up); and the border and padding around a button's text.
// Used to guess how many lines a label needs.
export const CHAT_BODY_PX = 250;
export const HANDOUT_BODY_PX = 440;
const CHAR_PX = 7.2;
const BUTTON_TEXT_INSET_PX = 12;
const BUTTON_LINE_EM = 1.35;
const BUTTON_CELL_PAD_EM = 0.45;
// The fixed button column of TrapMaker's and the settings card's rows.
const ROW_BUTTON_PX = 120;
// A row button's height in lines, until buildCard knows the card's tallest.
const ROW_LINES_MARK = '%%ROW_LINES:';

// Roll20's handout styles draw a frame round every table and cell, so the
// button tables and their cells set border:none.
const BUTTON_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
const INNER_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

// Small print at the foot of a card.
const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

// Section labels use the Command Deck handout's band, so chat cards are split
// into sections the same way as the handouts.
const SECTION_LABEL_STYLE = [
  `background:${COLOR_HEADER_BG}`,
  `color:${COLOR_ACCENT}`,
  'padding:2px 6px',
  'font-variant:small-caps',
  'font-weight:bold',
  'letter-spacing:0.05em',
  `border-left:3px solid ${COLOR_ACCENT}`,
  'margin:8px 0 3px 0',
].join(';');

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0`;

/**
 * Adds the text direction of the language in use to a box's style. It goes
 * last, because it has to win over a card's own text-align.
 *
 * @param {string} style CSS declarations.
 * @returns {string} The same CSS, with the direction for a right-to-left language.
 */
function directed(style) {
  const direction = getDirectionStyle(getLang());
  return direction ? `${style};${direction}` : style;
}

/**
 * Gives a plain message the direction of the language in use.
 *
 * @param {string} html Message (trusted HTML).
 * @returns {string} The message, in a box for a right-to-left language.
 */
export function directedMessage(html) {
  const lang = getLang();
  const direction = getDirectionStyle(lang);
  return direction ? `<div style="${direction}">${keepCodeLtr(html, lang)}</div>` : html;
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
  const html = keepCodeLtr(
    `<div style="${directed(style)}">${escapeHtml(message)}</div>`,
    getLang()
  );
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
    getLang()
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
    `<div style="${CHAT_CONTENT_STYLE}">${alignRowButtons(body)}</div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(html, getLang());
}

/**
 * Guesses a character's width in pixels in a chat button (Roll20's Proxima
 * Nova at 12.3 px, measured in the browser; rounded up a little). CJK and
 * other wide characters are a full em.
 *
 * @param {string} c One character.
 * @returns {number} Width in pixels.
 */
function charWidth(c) {
  if (c.codePointAt(0) >= 0x1100) {
    return 12.5;
  }
  if (/[ijlI.,:;'!|]/.test(c)) {
    return 3;
  }
  if (/[\sftr()[\]\-1]/.test(c)) {
    return 4.2;
  }
  if (/[mwMWOQ%@]/.test(c)) {
    return 10.5;
  }
  if (/[A-Z]/.test(c)) {
    return 8.8;
  }
  return CHAR_PX;
}

/**
 * Guesses how many lines a label takes in a button whose text area is `room`
 * pixels wide, wrapping between words as the browser does (and inside a word
 * that is longer than a line).
 *
 * @param {string} text Plain label text.
 * @param {number} room Text width in pixels.
 * @returns {number} Lines, at least 1.
 */
export function textLines(text, room) {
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
 * Describes a button for buildButtonGrid and buildPropertyRow.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and
 *   trusted HTML before the label (a flag).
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
  const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
  const lines = buttons
    .filter(Boolean)
    .map((b) => textLines(b.label, b.prefixHtml ? room - 14 : room));
  return Math.max(1, ...lines);
}

/**
 * A button's height for a number of lines.
 *
 * @param {number} lines Lines.
 * @returns {string} CSS length.
 */
function cellHeight(lines) {
  return `${(lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2)}em`;
}

/**
 * Draws one button as a table cell.
 *
 * @param {object} b Button from button().
 * @param {{height: string, width?: string, colspan?: number}} layout Height, width and span.
 * @returns {string} HTML table cell.
 */
function buttonCell(b, { height, width = '', colspan = 1 }) {
  const cell = [
    `background:${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BG}`,
    `border:1px solid ${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BORDER}`,
    'border-radius:3px',
    'padding:0',
    'text-align:center',
    'vertical-align:middle',
    `height:${height}`,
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
    // A flag stays before its language code, with the gap between them
    ...(b.prefixHtml && isRtl(getLang()) ? ['direction:ltr'] : []),
  ].join(';');
  const span = colspan > 1 ? ` colspan="${colspan}"` : '';
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  // The button is a one-cell table of its own, so a row made taller by a
  // wrapped value does not stretch it.
  return [
    `<td${span} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr>`,
    `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
    '</tr></table></td>',
  ].join('');
}

/**
 * Gives every row button in a card the height of the tallest one: each row
 * button carries its own line count until the whole card is known.
 *
 * @param {string} html Card body.
 * @returns {string} Card body with the row buttons' heights set.
 */
function alignRowButtons(html) {
  const parts = html.split(ROW_LINES_MARK);
  if (parts.length === 1) {
    return html;
  }
  const lines = Math.max(...parts.slice(1).map((part) => Number.parseInt(part, 10) || 1));
  const height = cellHeight(lines);
  const rest = parts.slice(1).map((part) => part.slice(part.indexOf('%%') + 2));
  return [parts[0], ...rest].join(height);
}

/**
 * Lays buttons out in equal columns, every button the same size. A single
 * button left over on the last row takes the whole row; other short rows
 * keep the column widths. Works for chat cards and handouts.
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
  const height = cellHeight(buttonLines(list, widthPx / columns));
  const width = `${(100 / columns).toFixed(2)}%`;
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    if (row.length === 1 && columns > 1) {
      rows.push(`<tr>${buttonCell(row[0], { height, colspan: columns })}</tr>`);
      continue;
    }
    const cells = row.map((b) => buttonCell(b, { height, width }));
    while (cells.length < columns) {
      cells.push(`<td style="width:${width};border:none"></td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
}

/**
 * Builds a line of small print.
 *
 * @param {string} text Text (escaped here).
 * @returns {string} HTML string.
 */
export function buildNote(text) {
  return `<div style="${NOTE_STYLE}">${escapeHtml(text)}</div>`;
}

/**
 * Builds a Twemoji asset URL for a locale flag.
 *
 * @param {string} flag Unicode regional-indicator flag.
 * @returns {string} SVG asset URL or an empty string.
 */
function flagAssetUrl(flag) {
  const codepoints = Array.from(String(flag || '').trim())
    .map((character) => character.codePointAt(0).toString(16))
    .join('-');
  return codepoints
    ? `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg`
    : '';
}

/**
 * Builds a locale's flag as a Twemoji image. Roll20 on Windows shows emoji
 * flags as letter pairs, so the flag is drawn from an SVG instead.
 *
 * @param {object} locale Locale metadata.
 * @returns {string} Trusted flag HTML, or an empty string when there is no flag.
 */
export function buildLocaleFlag(locale) {
  const label = escapeHtml(locale?.flagLabel || locale?.name || '');
  const url = flagAssetUrl(locale?.flag);
  if (!url) {
    return '';
  }
  return `<img src="${escapeHtml(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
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
  const lang = getLang();
  // The value sits at the far edge from its label
  const valueAlign = isRtl(lang) ? 'left' : 'right';
  return [
    '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em">${escapeHtml(label)}</td>`,
    `<td style="text-align:${valueAlign};width:50%">${isolate(valueHtml, lang)}</td>`,
    '</tr></table>',
  ].join('');
}

/**
 * Builds a row with a button, or a label, in a fixed-width first column and its
 * value beside it. The cell draws the button, so in a card every row button
 * has the same width and right edge, and buildCard gives them all the height
 * of the longest label.
 *
 * @param {object|string} buttonOrLabel One button from button(), or label HTML (trusted).
 * @param {string} valueHtml Value HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildPropertyRow(buttonOrLabel, valueHtml) {
  const lang = getLang();
  // The gap between the button and the value
  const gap = isRtl(lang) ? '1px 6px 1px 0' : '1px 0 1px 6px';
  const first =
    typeof buttonOrLabel === 'string'
      ? `<td style="width:${ROW_BUTTON_PX}px;vertical-align:top;padding:1px 0;border:none">${isolate(buttonOrLabel, lang)}</td>`
      : buttonCell(buttonOrLabel, {
          height: `${ROW_LINES_MARK}${buttonLines([buttonOrLabel], ROW_BUTTON_PX)}%%`,
          width: `${ROW_BUTTON_PX}px`,
        });
  return [
    `<table style="width:100%;border-collapse:separate;border-spacing:0 2px;table-layout:fixed;margin:0;border-bottom:1px solid ${COLOR_BORDER}"><tr>`,
    first,
    `<td style="vertical-align:middle;font-size:0.85em;padding:${gap};word-break:break-word;border:none">${isolate(valueHtml, lang)}</td>`,
    '</tr></table>',
  ].join('');
}

/**
 * Builds muted text.
 *
 * @param {string} text Text (escaped here).
 * @returns {string} HTML string.
 */
export function buildMuted(text) {
  return `<span style="color:${COLOR_MUTED};font-size:0.9em">${escapeHtml(text)}</span>`;
}

/**
 * Builds a coloured problem line for menus.
 *
 * @param {string} text Text (escaped here).
 * @returns {string} HTML string.
 */
export function buildProblem(text) {
  return `<div style="color:${COLOR_WARNING_BG};font-size:0.85em;margin:1px 0">⚠ ${escapeHtml(text)}</div>`;
}

/**
 * Sends raw HTML to everyone as a named speaker. Trap themes build their own
 * HTML, so it is passed through unchanged, as in 3.x.
 *
 * @param {string} speaker Who says it.
 * @param {string} html Message HTML.
 * @returns {void}
 */
export function sendRaw(speaker, html) {
  sendChat(speaker, html);
}

/**
 * Whispers raw HTML to the GM. Trap themes build their own HTML.
 *
 * @param {string} html Message HTML.
 * @returns {void}
 */
export function whisperRawGM(html) {
  sendChat(SCRIPT_NAME, `/w gm ${html}`, null, { noarchive: true });
}
