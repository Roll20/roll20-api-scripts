// Chat cards and one-line messages in the house style. Every card ModPanel
// whispers carries its own Mod Panel marker (mod id "modpanel"), so the
// extension shows it in the panel; a card with a key replaces the one before.

import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_CARD_BG_BOTTOM,
  COLOR_CARD_BG_TOP,
  COLOR_ERROR_BG,
  COLOR_ERROR_BORDER,
  COLOR_ERROR_TEXT,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  HANDOUT_ICON,
  PANEL_MOD_ID,
  PLAIN_SENDER,
  SCRIPT_NAME,
} from './constants.js';
import { button, buildButtonRows as buildRows } from './buttons.js';
import { getDirectionStyle, isRtl, keepCodeLtr } from './i18n.js';
import { tag } from './marker.js';
import { getConfig } from './state.js';
import { escapeHtml } from './utils.js';

export { button, buildButtonGrid } from './buttons.js';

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

// A one-line message: a small card with its own background and text colour,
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

/**
 * Adds the language's text direction to the style of a card or message. It
 * goes last, as the card's own text-align would win otherwise.
 *
 * @param {string} style CSS declarations.
 * @returns {string} CSS declarations, unchanged for left-to-right languages.
 */
export function directed(style) {
  const direction = getDirectionStyle(getConfig().language);
  return direction ? `${style};${direction}` : style;
}

/**
 * Keeps the commands in a message left to right. Never give it a marker, as
 * the extension reads that text as it is.
 *
 * @param {string} html Trusted HTML.
 * @returns {string} HTML, unchanged for left-to-right languages.
 */
export const ltrCode = (html) => keepCodeLtr(html, getConfig().language);

/**
 * Lays out rows of a label and its buttons, in the language's direction.
 *
 * @param {object[]} rows Rows, as for buildButtonRows() in buttons.js.
 * @param {object} [layout] Layout, as for buildButtonRows() in buttons.js.
 * @returns {string} HTML table.
 */
export function buildButtonRows(rows, layout = {}) {
  return buildRows(rows, { ...layout, rtl: isRtl(getConfig().language) });
}

/**
 * Returns the whisper target for a player: `gm` for every GM (or when no
 * player is given), or the player's display name in double quotes.
 *
 * Double quotes are stripped so the name is safe inside /w "name".
 *
 * @param {string|null} [playerId] Roll20 player ID.
 * @returns {string} Whisper target text.
 */
export function whisperTarget(playerId) {
  const player = playerId ? getObj('player', playerId) : null;
  if (!player || playerIsGM(playerId)) {
    return 'gm';
  }
  return `"${String(player.get('displayname') || playerId).replaceAll('"', '')}"`;
}

/**
 * Builds a styled chat card.
 *
 * @param {string} title Header text (escaped).
 * @param {string} body Body HTML (trusted).
 * @param {string} [markerHtml=''] The Mod Panel marker, from tag().
 * @returns {string} HTML string.
 */
export function buildCard(title, body, markerHtml = '') {
  const icon = `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`;
  return [
    `<div style="${directed(CHAT_CARD_STYLE)}">`,
    markerHtml,
    `<div style="${CHAT_HEADER_STYLE}">${icon}${ltrCode(escapeHtml(title))}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${ltrCode(body)}</div>`,
    '</div>',
  ].join('');
}

/**
 * Sends a styled card, marked for Mod Panel for Roll20, whispered to a player, or to
 * every GM when no player (or a GM) is given.
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} title Card header text.
 * @param {string|string[]} content HTML body content.
 * @param {{key?: string, panelTitle?: string}} [panel] Mod Panel key (cards
 *   with a key replace each other; cards without one stack) and title (the
 *   card's title when left out).
 * @returns {void}
 */
export function whisper(playerId, title, content, panel = {}) {
  const body = Array.isArray(content) ? content.join('') : content;
  const marker = tag(PANEL_MOD_ID, panel.key || '', panel.panelTitle ?? title);
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${buildCard(title, body, marker)}`, null, {
    noarchive: true,
  });
}

/**
 * Sends a styled card to everyone. It has no marker, so it stays in chat
 * unless the extension is set to include Mods' public messages.
 *
 * @param {string} title Card header text.
 * @param {string} body HTML body content.
 * @returns {void}
 */
export function broadcast(title, body) {
  sendChat(SCRIPT_NAME, buildCard(title, body));
}

/**
 * Builds a one-line message: a small box with its own colours.
 *
 * @param {string} html Trusted HTML.
 * @returns {string} HTML string.
 */
export function buildLine(html) {
  return `<div style="${directed(LINE_STYLE)}">${ltrCode(html)}</div>`;
}

/**
 * Sends a one-line message with no marker, from a second sender name and kept
 * in the chat archive, as an existing Mod would send it.
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} html Trusted HTML.
 * @returns {void}
 */
export function whisperPlain(playerId, html) {
  sendChat(PLAIN_SENDER, `/w ${whisperTarget(playerId)} ${buildLine(html)}`);
}

/**
 * Sends an error whispered to a player (or every GM), marked for the panel
 * with no key, so notices stack.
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
  const marker = tag(PANEL_MOD_ID, '', SCRIPT_NAME);
  const html = `<div style="${directed(style)}">${marker}${ltrCode(`<strong>${escapeHtml(message)}</strong>${hintHtml}`)}</div>`;
  sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
}

/**
 * Describes a primary action button, for buildButtonGrid or buildButtonRows.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @returns {object} Button from button().
 */
export function buildButton(label, command) {
  return button(label, command, { primary: true });
}

/**
 * Describes a secondary action button, for buildButtonGrid or buildButtonRows.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @returns {object} Button from button().
 */
export function buildSecondaryButton(label, command) {
  return button(label, command);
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
  // The whole line, as [a|b] would swap places with the words before it.
  const ltr = isRtl(getConfig().language) ? ';direction:ltr;text-align:right' : '';
  return [
    `<div style="margin:7px 0 1px 0;font-family:monospace;font-size:0.85em;color:${COLOR_ACCENT};word-break:break-word${ltr}">${escapeHtml(command)}</div>`,
    `<div style="font-size:0.9em;line-height:1.35">${escapeHtml(description)}</div>`,
  ].join('');
}
