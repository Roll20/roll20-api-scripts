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
import { getDirectionStyle, keepCodeLtr, sideStyle } from './i18n.js';
import { getLang } from './state.js';
import { escapeForChat, escapeHtml } from './utils.js';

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

// A one-line message: a small box with its own background and text colour, so
// it reads the same in Roll20's light and dark themes.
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

// How a button sits in a line of text.
const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';

// Aligned buttons (house rule, 2026-12-09, Blood and Honor's method): every
// button in a grid or a column of rows has the same width and height and lines
// up with its neighbours. The table cell draws the button (background, border),
// so all cells of a row share one height; widths are fixed, so a long label
// wraps inside its button and is never cut short; and the height is set from
// the longest label, worked out once for a card, so a wrapped label does not
// leave the other buttons shorter. Roll20's chat keeps width, height and
// padding on cells but drops display:flex and box-sizing, so this is how the
// size has to be set.

// Usable width of a chat card's body; the usual character width at the
// buttons' font size (lower-case letters and digits, measured in Roll20,
// rounded up); and the border and padding around a button's text. Used to
// guess how many lines a label needs.
const CHAT_BODY_PX = 250;
const CHAR_PX = 7.2;
const BUTTON_TEXT_INSET_PX = 12;
const BUTTON_LINE_EM = 1.35;
const BUTTON_CELL_PAD_EM = 0.45;
// The width of the button column in rows of a label and a button.
const VALUE_BUTTON_PX = 120;
// Rows and grids use the same spacing, so their buttons share a right-hand edge.
// border:none on every table and cell: Roll20's handout styles draw a frame
// round tables and cells otherwise.
const BUTTON_TABLE_STYLE =
  'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
// Each button is a one-cell table of its own, so a row made taller by a
// wrapped label does not stretch it.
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

// Matches the section headings of a deck handout.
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

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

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
 * @param {string} message What went wrong (plain text: made safe for chat here).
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
    ? `<div style="margin-top:3px;font-size:0.9em">${escapeForChat(hint)}</div>`
    : '';
  const html = keepCodeLtr(
    `<div style="${directed(style)}"><strong>${escapeForChat(message)}</strong>${hintHtml}</div>`,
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
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(html, getLang());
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
  return keepCodeLtr(`<div style="${directed(style)}">${html}</div>`, getLang());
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
 * Builds a primary action button.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @returns {string} HTML anchor.
 */
export function buildButton(label, command) {
  return `<a href="${escapeHtml(command)}" style="${BUTTON_STYLE}">${escapeHtml(label)}</a>`;
}

/**
 * Builds a secondary action button.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @param {string} [prefixHtml=''] Trusted HTML shown before the label, such as a flag.
 * @returns {string} HTML anchor.
 */
export function buildSecondaryButton(label, command, prefixHtml = '') {
  return `<a href="${escapeHtml(command)}" style="${BUTTON_SECONDARY_STYLE}">${prefixHtml}${escapeHtml(label)}</a>`;
}

/**
 * Lays buttons out in equal columns, every button the same size. A single
 * button left over on the last row takes the whole row; other short rows
 * keep the column widths. Items that are not buttons (a counter's value)
 * sit in a plain cell.
 *
 * @param {string[]} buttons Button HTML from buildButton or buildSecondaryButton; empty items are skipped.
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
      rows.push(`<tr>${itemCell(row[0], { lines, colspan: columns })}</tr>`);
      continue;
    }
    const cells = row.map((item) => itemCell(item, { lines, width }));
    while (cells.length < columns) {
      cells.push(`<td style="width:${width};border:none"></td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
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
 * Reads back a button made by buildButton or buildSecondaryButton: its link,
 * whether it is a primary button, and its label HTML (already escaped).
 *
 * @param {string} html HTML.
 * @returns {{href: string, primary: boolean, inner: string}|null} The button, or null for other HTML.
 */
function parseButton(html) {
  const text = String(html || '').trim();
  if (!text.startsWith('<a href="') || !text.endsWith('</a>') || text.includes('<a ', 1)) {
    return null;
  }
  const hrefEnd = text.indexOf('" style="');
  const styleEnd = text.indexOf('">', hrefEnd + 9);
  if (hrefEnd === -1 || styleEnd === -1) {
    return null;
  }
  return {
    href: text.slice(9, hrefEnd),
    primary: text.slice(hrefEnd + 9, styleEnd) === BUTTON_STYLE,
    inner: text.slice(styleEnd + 2, -4),
  };
}

/**
 * The text a reader sees in some HTML: tags are skipped and an entity counts
 * as one ordinary character.
 *
 * @param {string} html HTML.
 * @returns {string} Visible text.
 */
function visibleText(html) {
  const text = String(html || '');
  let out = '';
  let i = 0;
  while (i < text.length) {
    const semicolon = text[i] === '&' ? text.indexOf(';', i) : -1;
    if (text[i] === '<') {
      const end = text.indexOf('>', i);
      i = end === -1 ? text.length : end + 1;
    } else if (semicolon > i && semicolon - i < 10) {
      out += 'x';
      i = semicolon + 1;
    } else {
      out += text[i];
      i += 1;
    }
  }
  return out;
}

/**
 * Counts the characters a reader sees in some HTML.
 *
 * @param {string} html HTML.
 * @returns {number} Visible length.
 */
function visibleLength(html) {
  return visibleText(html).length;
}

/**
 * Guesses a character's width in pixels in a chat button (Roll20's Proxima
 * Nova at 12.3 px, measured in the browser by Blood and Honor; rounded up a
 * little).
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
 * @param {string[]} items Button HTML (other items are skipped).
 * @param {number} widthPx Button width in pixels.
 * @returns {number} Lines, at least 1.
 */
function buttonLines(items, widthPx) {
  const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
  const lines = items
    .map(parseButton)
    .filter(Boolean)
    .map((b) => textLines(visibleText(b.inner), b.inner.startsWith('<img') ? room - 14 : room));
  return Math.max(1, ...lines);
}

/**
 * Draws one button, or other HTML such as a counter's value, as a table cell.
 * For a button the cell draws the background and border and the link fills
 * it, so every cell of a row has one height.
 *
 * @param {string} item Button HTML or other HTML.
 * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
 * @returns {string} HTML table cell.
 */
function itemCell(item, { lines, width = '', colspan = 1 }) {
  const span = colspan > 1 ? ` colspan="${colspan}"` : '';
  const widthStyle = width ? `width:${width};` : '';
  const b = parseButton(item);
  if (!b) {
    return `<td${span} style="${widthStyle}text-align:center;vertical-align:middle;padding:0;border:none">${item}</td>`;
  }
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
  const outer = ['padding:0', 'border:none', 'vertical-align:middle', width ? `width:${width}` : '']
    .filter(Boolean)
    .join(';');
  // The button is a one-cell table of its own, so a row made taller by a
  // wrapped label does not stretch it.
  return [
    `<td${span} style="${outer}">`,
    `<table style="${INNER_TABLE_STYLE}"><tr>`,
    `<td style="${cell}"><a href="${b.href}" style="${anchor}">${b.inner}</a></td>`,
    '</tr></table></td>',
  ].join('');
}

/**
 * Draws the rows of a card that pair a label with a value: a button goes in a
 * fixed-width column at the far edge, so the buttons of every row form one
 * straight column of one width and height; text goes in a column of its own
 * there. The labels are shown as written, so sheet text in them
 * cannot run as chat commands.
 *
 * @param {Array<Array<string>>} rows Label (escaped) and value HTML of each row.
 * @param {number} lines Height of the buttons, in lines.
 * @returns {string} HTML table.
 */
function rowsTable(rows, lines) {
  const width = `${VALUE_BUTTON_PX}px`;
  const sided = (style) => sideStyle(style, getLang());
  const labelStyle = sided(
    `color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none`
  );
  const valueStyle = sided('text-align:right;vertical-align:middle;border:none');
  const body = rows.map(([label, value]) => {
    const labelCell = `<td style="${labelStyle}">${escapeForChat(label)}</td>`;
    if (parseButton(value) || !value || visibleLength(value) <= 2) {
      // A button, or a mark such as ✓ in its place, in the button column.
      return `<tr>${labelCell}${itemCell(value || '', { lines, width })}</tr>`;
    }
    return `<tr>${labelCell}<td style="${valueStyle}">${value}</td></tr>`;
  });
  return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
}

/**
 * Builds a label/value row. The value may be text, one button, or a list of
 * buttons. A list puts the label on its own line and the buttons under it in
 * equal columns across the card, as there is no room for several in the
 * button column. For several rows in one card use buildRows, so their
 * buttons share one height.
 *
 * @param {string} label Label text (escaped).
 * @param {string|string[]} value Value HTML, or the buttons of a row.
 * @returns {string} HTML string.
 */
export function buildRow(label, value) {
  if (Array.isArray(value)) {
    const items = value.filter(Boolean);
    return `<div style="color:${COLOR_MUTED};font-size:0.9em;margin-top:3px">${escapeForChat(label)}</div>${buildButtonGrid(items, items.length)}`;
  }
  return buildRows([[label, value]]).join('');
}

/**
 * Builds rows of a label and a value whose buttons all have the height of the
 * tallest, worked out once for the whole list from the longest label.
 *
 * @param {Array<Array<string>>} rows Label (escaped) and value HTML of each row.
 * @returns {string[]} HTML: one table holding every row, or nothing for no rows.
 */
export function buildRows(rows) {
  if (rows.length === 0) {
    return [];
  }
  const lines = buttonLines(
    rows.map(([, value]) => value),
    VALUE_BUTTON_PX
  );
  return [rowsTable(rows, lines)];
}
