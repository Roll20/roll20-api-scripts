// Chat output in the house style shared by MidNiteShadow7's Mods: cards
// with the Mod's icon in the header, one-line messages, buttons and the
// warning and error boxes. Every message sets its own background and text
// colour, so it reads the same in Roll20's light and dark themes.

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
import { escapeAttr, escapeHtml, stripTags } from './utils.js';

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

// A one-line message (a confirmation, a short notice): a small box with its
// own background and text colour.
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

// How a button sits in a line of text, and how it fills a cell of a button grid.
const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';
const BUTTON_GRID_LAYOUT =
  'display:block;margin:0;text-align:center;white-space:normal;overflow-wrap:break-word;line-height:1.3';

// Rows with a label and a button: every button sits in one column of this
// width, so they share one width and one right edge.
const BUTTON_COLUMN_WIDTH = '84px';

// Roughly how many characters of button text fit on one line: across a whole
// chat card, and in the fixed button column.
const CARD_LINE_CHARS = 28;
const COLUMN_LINE_CHARS = 10;

/**
 * Lays buttons out to fill their cells, all as tall as the one with the most
 * lines of text, so a wrapped label never leaves its neighbours short.
 *
 * @param {string[]} buttons Button HTML.
 * @param {number} lineChars Characters that fit on one line of a button.
 * @returns {string[]} Button HTML.
 */
function fillCells(buttons, lineChars) {
  const lines = Math.max(
    1,
    ...buttons.map((button) => Math.ceil(stripTags(button, '').length / lineChars))
  );
  const layout = `${BUTTON_GRID_LAYOUT};min-height:${(lines * 1.3).toFixed(1)}em`;
  return buttons.map((button) => button.replace(BUTTON_INLINE_LAYOUT, layout));
}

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

// Matches the section headings of the Command Deck handout.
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

// Small print under an item or at the foot of a card.
const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

const BOX_STYLE = 'padding:4px 8px;border-radius:4px;font-size:0.95em';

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
 * Keeps chat HTML on one line. Roll20 only whispers the first line of a
 * message and posts the rest publicly, so a stray line break would leak
 * the end of a GM card to the players.
 *
 * @param {string} html Chat HTML.
 * @returns {string} The same HTML without line breaks.
 */
export function oneLine(html) {
  return String(html).replaceAll(/\r?\n/g, ' ');
}

/**
 * Whispers HTML to a player, or to every GM when no player is given.
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} html Chat HTML.
 * @returns {void}
 */
function whisperHtml(playerId, html) {
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${oneLine(html)}`, null, {
    noarchive: true,
  });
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
  whisperHtml(playerId, buildCard(title, body));
}

/**
 * Sends a one-line message whispered to a player (or every GM).
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} html Trusted HTML.
 * @returns {void}
 */
export function whisperLine(playerId, html) {
  whisperHtml(playerId, buildLine(html));
}

/**
 * Sends a styled card to everyone.
 *
 * @param {string} title Card header text.
 * @param {string} body HTML body content.
 * @returns {void}
 */
export function broadcast(title, body) {
  sendChat(SCRIPT_NAME, oneLine(buildCard(title, body)));
}

/**
 * Sends a warning whispered to a player (or every GM).
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} message Warning text.
 * @returns {void}
 */
export function whisperWarning(playerId, message) {
  const style = `background:${COLOR_WARNING_BG};color:${COLOR_WARNING_TEXT};border:1px solid ${COLOR_WARNING_BORDER};${BOX_STYLE}`;
  whisperHtml(playerId, `<div style="${style}">${escapeHtml(message)}</div>`);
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
  const style = `background:${COLOR_ERROR_BG};color:${COLOR_ERROR_TEXT};border:1px solid ${COLOR_ERROR_BORDER};${BOX_STYLE}`;
  const hintHtml = hint
    ? `<div style="margin-top:3px;font-size:0.9em">${escapeHtml(hint)}</div>`
    : '';
  whisperHtml(
    playerId,
    `<div style="${style}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`
  );
}

/**
 * Builds a styled chat card, with the Mod's icon before the title.
 *
 * @param {string} title Header text (escaped).
 * @param {string} body Body HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildCard(title, body) {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  return [
    `<div style="${CHAT_CARD_STYLE}">`,
    `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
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
 * Builds a primary action button.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @returns {string} HTML anchor.
 */
export function buildButton(label, command) {
  return `<a href="${escapeAttr(command)}" style="${BUTTON_STYLE}">${escapeHtml(label)}</a>`;
}

/**
 * Builds a secondary action button.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @returns {string} HTML anchor.
 */
export function buildSecondaryButton(label, command) {
  return `<a href="${escapeAttr(command)}" style="${BUTTON_SECONDARY_STYLE}">${escapeHtml(label)}</a>`;
}

/**
 * Lays buttons out in equal columns, each button filling its cell. A button
 * left over on the last row takes the whole row.
 *
 * @param {string[]} buttons Button HTML; empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const width = Math.floor(100 / columns);
  const filled = fillCells(list, Math.max(4, Math.floor(CARD_LINE_CHARS / columns) - 1));
  const rows = [];
  for (let i = 0; i < filled.length; i += columns) {
    const row = filled.slice(i, i + columns);
    const span = row.length === 1 && columns > 1 ? ` colspan="${columns}"` : '';
    const cellWidth = span ? 100 : width;
    const cells = row.map(
      (button) => `<td${span} style="width:${cellWidth}%;padding:2px">${button}</td>`
    );
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0">${rows.join('')}</table>`;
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
 * Builds rows of a label (with an optional value under it) and a button. The
 * buttons form one column of a fixed width, so they line up on one right edge
 * and share one height; long labels wrap inside the button.
 *
 * @param {{label: string, value?: string, button: string}[]} rows Label and
 *        value text (escaped here) and button HTML.
 * @returns {string} HTML table.
 */
export function buildButtonRows(rows) {
  const buttons = fillCells(
    rows.map((row) => row.button),
    COLUMN_LINE_CHARS
  );
  const cells = rows.map((row, i) => {
    const value = row.value
      ? `<div style="color:${COLOR_TEXT}">${escapeHtml(row.value)}</div>`
      : '';
    return [
      '<tr>',
      `<td style="font-size:0.9em;vertical-align:middle;padding:2px 4px 2px 0;overflow-wrap:anywhere">`,
      `<div style="color:${COLOR_MUTED}">${escapeHtml(row.label)}</div>${value}</td>`,
      `<td style="width:${BUTTON_COLUMN_WIDTH};vertical-align:middle;padding:2px 0">${buttons[i]}</td>`,
      '</tr>',
    ].join('');
  });
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0">${cells.join('')}</table>`;
}

/**
 * Builds a block of monospace text, keeping line breaks.
 *
 * @param {string} text Text (escaped here).
 * @returns {string} HTML string.
 */
export function buildCode(text) {
  const style = `font-family:monospace;font-size:0.85em;white-space:pre-wrap;word-break:break-word;background:rgba(0,0,0,0.25);color:${COLOR_TEXT};padding:3px 5px;border-radius:3px;margin:2px 0`;
  return `<div style="${style}">${escapeHtml(text).replaceAll(/\r?\n/g, '<br>')}</div>`;
}
