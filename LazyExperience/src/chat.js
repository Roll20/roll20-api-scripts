// Chat cards and one-line messages in the house style shared by
// MidNiteShadow7's Mods (see GMEyesOnly src/chat.js), with LazyExperience's
// gold accent.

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

// A one-line message: a small box with its own background and text colour, so it
// reads the same in Roll20's light and dark themes.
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

// How a button sits in a line of text, and how it fills a cell of a button grid:
// the whole cell, at the row's full height (the cell is height:1px, which a table
// row stretches), label centred and wrapped inside it. display:block comes first
// in case Roll20 drops flex.
const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';
export const BUTTON_GRID_LAYOUT =
  'display:block;display:flex;align-items:center;justify-content:center;height:100%;box-sizing:border-box;margin:0;text-align:center;white-space:normal';
export const GRID_CELL_STYLE = 'padding:2px;height:1px';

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

// A name inside a section, such as a character.
const ITEM_TITLE_STYLE = 'font-weight:bold;margin:6px 0 1px 0';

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
 * Sends HTML whispered to a player, or to every GM when no player is given.
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} html HTML.
 * @returns {void}
 */
function sendWhisper(playerId, html) {
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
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
  sendWhisper(playerId, buildCard(title, body));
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
 * @param {string|string[]} content HTML body content.
 * @returns {void}
 */
export function broadcast(title, content) {
  const body = Array.isArray(content) ? content.join('') : content;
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
    BOX_STYLE,
  ].join(';');
  sendWhisper(playerId, `<div style="${style}">${escapeHtml(message)}</div>`);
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
    BOX_STYLE,
  ].join(';');
  const hintHtml = hint
    ? `<div style="margin-top:3px;font-size:0.9em">${escapeHtml(hint)}</div>`
    : '';
  sendWhisper(
    playerId,
    `<div style="${style}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`
  );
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
  return [
    `<div style="${CHAT_CARD_STYLE}">`,
    `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
}

/**
 * Builds a one-line message: a small box with its own colours, for a line that
 * does not need a whole card.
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
 * @param {string} [prefixHtml=''] Trusted HTML shown before the label, such as a flag.
 * @returns {string} HTML anchor.
 */
export function buildButton(label, command, prefixHtml = '') {
  return `<a href="${escapeHtml(command)}" style="${BUTTON_STYLE}">${prefixHtml}${escapeHtml(label)}</a>`;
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
 * Builds one row of a button grid.
 *
 * @param {string[]} row Buttons in the row.
 * @param {number} columns Buttons per row.
 * @returns {string} HTML table row.
 */
function buildGridRow(row, columns) {
  const single = row.length === 1 && columns > 1;
  const span = single ? ` colspan="${columns}"` : '';
  const width = single ? 100 : Math.floor(100 / columns);
  const cells = row.map(
    (button) =>
      `<td${span} style="width:${width}%;${GRID_CELL_STYLE}">${button.replace(BUTTON_INLINE_LAYOUT, BUTTON_GRID_LAYOUT)}</td>`
  );
  return `<tr>${cells.join('')}</tr>`;
}

/**
 * Lays buttons out in equal columns, each button filling its cell, so a set of
 * buttons lines up instead of wrapping wherever the labels happen to end. A
 * button left over on the last row takes the whole row.
 *
 * @param {string[]} buttons Button HTML from buildButton or buildSecondaryButton; empty items are skipped.
 * @param {number} [columns=2] Buttons per row.
 * @returns {string} HTML table, or an empty string when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    rows.push(buildGridRow(list.slice(i, i + columns), columns));
  }
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0">${rows.join('')}</table>`;
}

/**
 * Builds the name of one item in a section, such as a character, with small
 * print after it.
 *
 * @param {string} text Name (escaped for chat).
 * @param {string} [afterText=''] Small print after the name (escaped for chat).
 * @returns {string} HTML string.
 */
export function buildItemTitle(text, afterText = '') {
  const after = afterText
    ? ` <span style="font-weight:normal;font-size:0.85em;color:${COLOR_MUTED}">${escapeForChat(afterText)}</span>`
    : '';
  return `<div style="${ITEM_TITLE_STYLE}">${escapeForChat(text)}${after}</div>`;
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
 * @param {string} label Label text (escaped for chat, as names come from sheets).
 * @param {string} valueHtml Value HTML.
 * @returns {string} HTML string.
 */
export function buildRow(label, valueHtml) {
  return [
    '<table style="width:100%;border-collapse:collapse;margin:2px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em;vertical-align:middle">${escapeForChat(label)}</td>`,
    `<td style="text-align:right;width:50%;vertical-align:middle">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
}

/**
 * Builds a row with a label on the left and its buttons on the right. The
 * buttons fill the right half in equal columns, so every button row in a card
 * has the same width and right edge; a long value wraps inside its button.
 *
 * @param {string} label Label text (escaped for chat, as names come from sheets).
 * @param {string[]} buttons Button HTML from buildButton or buildSecondaryButton.
 * @param {string} [detail=''] Small print after the label (escaped for chat).
 * @returns {string} HTML string.
 */
export function buildButtonRow(label, buttons, detail = '') {
  const list = buttons.filter(Boolean);
  const after = detail
    ? ` <span style="font-size:0.9em;color:${COLOR_TEXT}">${escapeForChat(detail)}</span>`
    : '';
  return [
    '<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:1px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em;vertical-align:middle;padding:0 4px 0 0">${escapeForChat(label)}${after}</td>`,
    `<td style="width:50%;vertical-align:middle;padding:0">${buildButtonGrid(list, list.length).replace('margin:2px 0', 'margin:0')}</td>`,
    '</tr></table>',
  ].join('');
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
 * Sends a card the way an announce-style setting says: to everyone ('public'), to
 * the players concerned and the GM ('whisper'), to the GM only ('gm'), or not at all.
 *
 * @param {string} mode 'public', 'whisper', 'gm' or 'off'.
 * @param {string[]} playerIds Players concerned (for 'whisper').
 * @param {string} title Card header text.
 * @param {string|string[]} content HTML body content.
 * @returns {void}
 */
export function announce(mode, playerIds, title, content) {
  if (mode === 'off') {
    return;
  }
  if (mode === 'public') {
    broadcast(title, content);
    return;
  }
  if (mode === 'whisper') {
    whisperEach(playerIds, title, content);
  }
  whisper(null, title, content);
}

/**
 * Builds a small line of muted text.
 *
 * @param {string} html Trusted HTML.
 * @returns {string} HTML string.
 */
export function buildNote(html) {
  return `<div style="${NOTE_STYLE}">${html}</div>`;
}
