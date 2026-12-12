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
  COMMAND,
  HANDOUT_ICON,
  SCRIPT_NAME,
} from './constants.js';
import { isRtlLocale, t } from './i18n.js';
import { getConfig } from './state.js';
import { escapeHtml, getGmPlayerIds, toText } from './utils.js';

// House chat style shared by MidNiteShadow7's Mods (GMEyesOnly src/chat.js):
// every message starts with a box that sets its own background and text
// colour, so it reads the same in Roll20's light and dark themes.

const DEFAULT_WHISPER_TARGET = 'gm';

const CHAT_CARD_STYLE = [
  'width:100%',
  'border-radius:4px',
  'box-shadow:1px 1px 3px rgba(0,0,0,0.4)',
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

// A one-line message (a public announcement): a small box with its own
// background and text colour.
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

const WARNING_BOX_STYLE = [
  `background:${COLOR_WARNING_BG}`,
  `color:${COLOR_WARNING_TEXT}`,
  `border:1px solid ${COLOR_WARNING_BORDER}`,
  'padding:4px 8px',
  'border-radius:4px',
  'font-size:0.95em',
].join(';');

const ERROR_BOX_STYLE = [
  `background:${COLOR_ERROR_BG}`,
  `color:${COLOR_ERROR_TEXT}`,
  `border:1px solid ${COLOR_ERROR_BORDER}`,
  'padding:4px 8px',
  'border-radius:4px',
  'font-size:0.95em',
].join(';');

// Matches the section headings of the Help handout.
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

const TABLE_HEADER_STYLE = [
  'text-align:left',
  'padding:2px 4px',
  `color:${COLOR_MUTED}`,
  `border-bottom:1px solid ${COLOR_BORDER}`,
].join(';');

// How a button sits in a line of text (the fallback when it is not laid out).
const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';

// Aligned buttons (house rule, 2026-12-09; Blood and Honor's method): every
// button in a grid or a column has the same width and height and lines up
// with its neighbours. Each button is a one-cell table with a set height,
// inside a cell of a fixed width: labels wrap instead of widening a button and
// are never cut short, the height is set from the longest label so a wrapped
// label does not leave the other buttons shorter, and a row made taller by its
// label does not stretch the button.

// Usable width of a chat card's body; the usual character width at the
// buttons' font size (lower-case letters and digits, measured in Roll20,
// rounded up); and the border and padding around a button's text. Used to
// guess how many lines a label needs.
// Commands read left to right, also in a right-to-left language: there the
// "!" of !condition-tracker would otherwise move to the end.
export const CODE_STYLE = 'display:inline-block;direction:ltr;unicode-bidi:embed';

const CHAT_BODY_PX = 250;
const CHAR_PX = 7.2;
const BUTTON_TEXT_INSET_PX = 12;
const BUTTON_LINE_EM = 1.35;
const BUTTON_CELL_PAD_EM = 0.45;

// The width of a button column beside text, and of a column of icon buttons.
const VALUE_BUTTON_PX = 120;
const ICON_BUTTON_PX = 34;
const ICON_LABEL_MAX = 2;

// Consecutive button lines form a grid of two columns, or one when a label is
// too long to sit comfortably in half a card.
const AUTO_GRID_LONG_LABEL = 26;

// border:none, because Roll20's handout styles frame every table and cell.
const BUTTON_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
const INNER_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

const BUTTON_STYLE = [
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

const BUTTON_SECONDARY_STYLE = [
  `background:${COLOR_BUTTON_ALT_BG}`,
  `color:${COLOR_TEXT}`,
  `border:1px solid ${COLOR_BUTTON_ALT_BORDER}`,
  'padding:2px 7px',
  'border-radius:3px',
  'text-decoration:none',
  'font-size:0.9em',
  BUTTON_INLINE_LAYOUT,
].join(';');

/**
 * Builds inline text direction styles for the active chat locale.
 *
 * @param {string} locale Locale code.
 * @returns {string} Inline CSS direction and alignment.
 */
function getDirectionStyle(locale) {
  return isRtlLocale(locale) ? 'direction:rtl;text-align:right' : 'direction:ltr;text-align:left';
}

/**
 * Returns the table header style adjusted for locale direction.
 *
 * @param {string} locale Locale code.
 * @returns {string} Inline CSS for table headers.
 */
function getTableHeaderStyle(locale) {
  return isRtlLocale(locale)
    ? TABLE_HEADER_STYLE.replace('text-align:left', 'text-align:right')
    : TABLE_HEADER_STYLE;
}

/**
 * Marks a string as trusted HTML for controlled chat rendering.
 *
 * @param {string} value Trusted HTML fragment.
 * @returns {object} Trusted HTML wrapper.
 */
export function rawHtml(value) {
  return { __trustedHtml: String(value) };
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
  const locale = getConfig().language;
  const style = [LINE_STYLE, getDirectionStyle(locale), extraStyle].filter(Boolean).join(';');
  return `<div style="${style}">${html}</div>`;
}

/**
 * Sends a public chat message (plain text, HTML-escaped) as a one-line message.
 * Skipped when suppressPublicChat is enabled in config.
 *
 * @param {string} message Message body.
 * @returns {void}
 */
export function announce(message) {
  if (getConfig().suppressPublicChat) return;
  sendChat(SCRIPT_NAME, buildLine(escapeHtml(message)));
}

/**
 * Sends a public chat message from trusted HTML as a one-line message.
 * Skipped when suppressPublicChat is enabled in config.
 *
 * @param {string} html Trusted HTML message body.
 * @returns {void}
 */
export function announceHtml(html) {
  if (getConfig().suppressPublicChat) return;
  sendChat(SCRIPT_NAME, buildLine(html));
}

/**
 * Whispers a card to a GM or player.
 *
 * @param {string} playerId Player id.
 * @param {string} title Message title.
 * @param {string|string[]} body Message body lines.
 * @returns {void}
 */
export function whisper(playerId, title, body) {
  whisperWithBox(playerId, body, (lines, locale) => buildBox(title, lines, locale));
}

/**
 * Whispers a card to every GM in the game.
 *
 * @param {string} title Message title.
 * @param {string|string[]} body Message body lines.
 * @returns {void}
 */
export function whisperGms(title, body) {
  const gmIds = getGmPlayerIds();
  for (const gmId of gmIds) {
    whisper(gmId, title, body);
  }
}

/**
 * Builds a house-style chat card: a header with the Mod's icon and the title,
 * then the body lines.
 *
 * @param {string} title Message title.
 * @param {(string|object)[]} lines Message body lines.
 * @param {string} [locale] Locale for text direction.
 * @returns {string} Chat HTML.
 */
export function buildBox(title, lines, locale = getConfig().language) {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  const directionStyle = getDirectionStyle(locale);
  return [
    `<div style="${CHAT_CARD_STYLE};${directionStyle}">`,
    `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
    `<div style="${CHAT_CONTENT_STYLE};${directionStyle}">${buildBody(lines)}</div>`,
    '</div>',
  ].join('');
}

/**
 * Builds a warning or error box: a light box with dark text, its title in
 * bold, then the body lines.
 *
 * @param {string} style Box style.
 * @param {string} title Title text.
 * @param {(string|object)[]} lines Message body lines.
 * @param {string} locale Locale for text direction.
 * @returns {string} Chat HTML.
 */
function buildNoticeBox(style, title, lines, locale) {
  return [
    `<div style="${style};${getDirectionStyle(locale)}">`,
    `<div style="font-weight:bold;margin-bottom:2px">${escapeHtml(title)}</div>`,
    buildBody(lines),
    '</div>',
  ].join('');
}

/**
 * Whispers a warning message to a GM or player.
 *
 * @param {string} playerId Player id.
 * @param {string|string[]} body Message body lines.
 * @returns {void}
 */
export function whisperWarning(playerId, body) {
  whisperWithBox(playerId, body, (lines, locale) =>
    buildNoticeBox(WARNING_BOX_STYLE, `⚠️ ${t('ui.title.warning', locale)}`, lines, locale)
  );
}

/**
 * Whispers an error message to a GM or player.
 *
 * @param {string} playerId Player id.
 * @param {string|string[]} body Message body lines.
 * @returns {void}
 */
export function whisperError(playerId, body) {
  whisperWithBox(playerId, body, (lines, locale) =>
    buildNoticeBox(ERROR_BOX_STYLE, `❌ ${t('ui.title.error', locale)}`, lines, locale)
  );
}

/**
 * Normalizes whisper input, builds a box, and sends it.
 *
 * @param {string} playerId Player id.
 * @param {string|string[]} body Message body lines.
 * @param {(lines: string[], locale: string) => string} boxBuilder Chat box builder.
 * @returns {void}
 */
function whisperWithBox(playerId, body, boxBuilder) {
  const lines = Array.isArray(body) ? body : [body];
  const locale = getConfig().language;
  sendWhisperHtml(playerId, boxBuilder(lines, locale));
}

/**
 * Sends prebuilt whisper HTML to a player or GM target. Whispers are not
 * kept in the chat archive.
 *
 * @param {string} playerId Player id.
 * @param {string} html Prebuilt chat card HTML.
 * @returns {void}
 */
function sendWhisperHtml(playerId, html) {
  const target = getWhisperTarget(playerId);
  sendChat(SCRIPT_NAME, `/w "${target}" ${html}`, null, { noarchive: true });
}

/**
 * Builds escaped chat body HTML.
 *
 * @param {(string|object)[]} lines Body lines.
 * @returns {string} Body HTML.
 */
function buildBody(lines) {
  const parts = [];
  let run = [];
  const flush = () => {
    if (run.length > 0) {
      parts.push(`<div>${getTrustedHtml(buildAutoGrid(run))}</div>`);
      run = [];
    }
  };
  for (const line of lines) {
    if (asButton(line)) {
      run.push(line);
      continue;
    }
    flush();
    parts.push(`<div>${formatChatLine(line)}</div>`);
  }
  flush();
  return parts.join('');
}

/**
 * Formats one line for chat body rendering.
 *
 * @param {*} line Chat line value.
 * @returns {string} Escaped or trusted HTML content.
 */
function formatChatLine(line) {
  if (isTrustedHtmlLine(line)) {
    return getTrustedHtml(line);
  }

  return escapeHtml(line);
}

/**
 * Returns true for internally generated chat HTML fragments.
 *
 * @param {*} line Chat line value.
 * @returns {boolean} True when the line is trusted HTML.
 */
function isTrustedHtmlLine(line) {
  return Boolean(line) && typeof line === 'object' && hasValue(line.__trustedHtml);
}

/**
 * Returns the HTML payload from a trusted chat line.
 *
 * @param {*} line Chat line value.
 * @returns {string} Trusted HTML.
 */
function getTrustedHtml(line) {
  if (line === null || line === undefined) return '';
  if (typeof line === 'object') {
    return hasValue(line.__trustedHtml) ? String(line.__trustedHtml) : '';
  }
  return String(line);
}

/**
 * Returns true when a value exists.
 *
 * @param {*} value The value to inspect.
 * @returns {boolean} True when the value is neither undefined nor null.
 */
function hasValue(value) {
  return value !== undefined && value !== null;
}

/**
 * Describes a button for the aligned layouts.
 *
 * @param {string} label Button label (escaped when drawn).
 * @param {string} command Chat command or link the button runs.
 * @param {boolean} primary Main colour (true) or the dark secondary colour.
 * @returns {{label: string, command: string, primary: boolean}} Button.
 */
function button(label, command, primary) {
  return { label: String(label), command: String(command), primary };
}

/**
 * Builds a primary Roll20 API command button. A card lays it out in a grid or
 * a table column; elsewhere it is drawn inline.
 *
 * @param {string} label Button label.
 * @param {string} command Command text.
 * @returns {object} Trusted button HTML carrying its button description.
 */
export function buildButton(label, command) {
  return {
    __trustedHtml: `<a style="${BUTTON_STYLE}" href="${escapeHtml(command)}">${escapeHtml(label)}</a>`,
    __button: button(label, command, true),
  };
}

/**
 * Builds a secondary Roll20 API command button (dark, with a border).
 *
 * @param {string} label Button label.
 * @param {string} command Command text.
 * @returns {object} Trusted button HTML carrying its button description.
 */
export function buildSecondaryButton(label, command) {
  return {
    __trustedHtml: `<a style="${BUTTON_SECONDARY_STYLE}" href="${escapeHtml(command)}">${escapeHtml(label)}</a>`,
    __button: button(label, command, false),
  };
}

/**
 * Returns the button description of a value from buildButton, or null.
 *
 * @param {*} value Chat line or table cell.
 * @returns {{label: string, command: string, primary: boolean}|null} Button.
 */
function asButton(value) {
  return value && typeof value === 'object' && value.__button ? value.__button : null;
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
  if (/[mwMWOQ%@]/.test(c)) {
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
 * @param {Array<object|null>} buttons Button descriptions; empty items are skipped.
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Lines, at least 1.
 */
function buttonLines(buttons, widthPx) {
  const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
  const lines = buttons.filter(Boolean).map((b) => textLines(b.label, room));
  return Math.max(1, ...lines);
}

/**
 * Draws one button as a table cell.
 *
 * @param {object} b Button description.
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
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  // The button is a one-cell table of its own, so a row made taller by a
  // wrapped label does not stretch it.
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
 * @param {object[]} buttons Buttons from buildButton or buildSecondaryButton; empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @returns {object|string} Trusted table HTML, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2) {
  const list = buttons.map(asButton).filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const lines = buttonLines(list, CHAT_BODY_PX / columns);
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
  return rawHtml(`<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`);
}

/**
 * Lays out a run of consecutive button lines as one grid: two columns, or one
 * when a label is long.
 *
 * @param {object[]} run Buttons from buildButton or buildSecondaryButton.
 * @returns {object|string} Trusted table HTML.
 */
function buildAutoGrid(run) {
  const long = run.some((b) => Array.from(asButton(b).label).length > AUTO_GRID_LONG_LABEL);
  return buildButtonGrid(run, long ? 1 : 2);
}

/**
 * Builds an in-card section heading, matching the Help handout's headings.
 *
 * @param {string} text Heading text.
 * @returns {object} Trusted HTML line.
 */
export function heading(text) {
  return rawHtml(`<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`);
}

/**
 * Builds a line of small print.
 *
 * @param {string} text Text (escaped).
 * @returns {object} Trusted HTML line.
 */
export function buildNote(text) {
  return rawHtml(`<div style="${NOTE_STYLE}">${escapeHtml(text)}</div>`);
}

/**
 * Builds a remove button for an active condition.
 *
 * @param {object} condition Active condition record.
 * @returns {object} Trusted button HTML.
 */
export function buildRemoveButton(condition) {
  return buildButton(
    t('ui.btn.removeCondition', getConfig().language, { name: condition.displayText }),
    `${COMMAND} --remove ${condition.id}`
  );
}

/**
 * Works out how each column of a table draws its buttons: a column with a
 * button gets one fixed width (equal shares when every cell is a button or
 * empty), and every button in the table one height from the longest label.
 *
 * @param {Array<Array<*>>} rows Table rows.
 * @param {number} columns Number of columns.
 * @returns {Array<{width: string, lines: number}|null>} Layout per column, null for text columns.
 */
function buttonColumnLayouts(rows, columns) {
  const allButtons = rows.every((cells) => cells.every((cell) => !cell || asButton(cell)));
  const layouts = Array.from({ length: columns }, (_, index) => {
    const buttons = rows.map((cells) => asButton(cells[index])).filter(Boolean);
    if (buttons.length === 0) {
      return null;
    }
    if (allButtons) {
      return {
        width: `${(100 / columns).toFixed(2)}%`,
        lines: buttonLines(buttons, CHAT_BODY_PX / columns),
      };
    }
    const icons = buttons.every((b) => Array.from(b.label).length <= ICON_LABEL_MAX);
    const px = icons ? ICON_BUTTON_PX : VALUE_BUTTON_PX;
    return { width: `${px}px`, lines: buttonLines(buttons, px) };
  });
  // One height for every button in the table, from its longest label.
  const lines = Math.max(1, ...layouts.filter(Boolean).map((layout) => layout.lines));
  return layouts.map((layout) => layout && { ...layout, lines });
}

/**
 * Creates a compact HTML table for chat output. The buttons in a column share
 * one width and height and line up.
 *
 * @param {string[]} headers Column labels.
 * @param {Array<Array<*>>} rows Table rows with trusted cell HTML or buttons.
 * @returns {object} Trusted HTML line.
 */
export function htmlTable(headers, rows) {
  const locale = getConfig().language;
  const tableHeaderStyle = getTableHeaderStyle(locale);
  const directionStyle = getDirectionStyle(locale);
  const layouts = buttonColumnLayouts(rows, headers.length);
  const headerCells = headers
    .map((header, index) => {
      const width = layouts[index] ? `;width:${layouts[index].width}` : '';
      return `<th style="${tableHeaderStyle}${width}"><strong>${escapeHtml(header)}</strong></th>`;
    })
    .join('');

  const cellBorder = layouts.some(Boolean) ? 'border:none;' : '';
  const cellHtml = (cell, index) => {
    const layout = layouts[index];
    const b = asButton(cell);
    if (layout && b) {
      return buttonCell(b, layout);
    }
    const width = layout ? `width:${layout.width};` : '';
    return `<td style="${width}${cellBorder}padding:2px 4px;vertical-align:middle;${directionStyle}">${getTrustedHtml(cell)}</td>`;
  };
  const bodyRows = rows
    .map((cells) => `<tr>${headers.map((_, index) => cellHtml(cells[index], index)).join('')}</tr>`)
    .join('');

  // A fixed layout keeps the table inside the card: Roll20 strips overflow-wrap
  // from chat styles, but its own break-word then wraps long setting names and
  // codes within each column, where an automatic layout would widen the table.
  const tableStyle = layouts.some(Boolean)
    ? `${BUTTON_TABLE_STYLE};${directionStyle}`
    : `width:100%;border-collapse:collapse;table-layout:fixed;${directionStyle}`;
  return rawHtml(
    `<table style="${tableStyle}"><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table>`
  );
}

/**
 * Resolves a player whisper target.
 *
 * @param {string} playerId Player id.
 * @returns {string} Display name suitable for /w.
 */
function getWhisperTarget(playerId) {
  const player = getObj('player', playerId);
  const displayName = player ? toText(player.get('_displayname')).replaceAll('"', '') : '';
  if (displayName) {
    return displayName;
  }

  return DEFAULT_WHISPER_TARGET;
}
