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
  COLOR_WARNING_BG,
  COLOR_WARNING_BORDER,
  COLOR_WARNING_TEXT,
  HANDOUT_ICON,
  SCRIPT_NAME,
} from './constants.js';
import { button } from './buttons.js';
import { getDirectionStyle, isRtl, keepCodeLtr } from './i18n.js';
import { getConfig } from './state.js';
import { escapeHtml } from './utils.js';

export { button, buildButtonGrid, buildButtonRows } from './buttons.js';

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
 * Builds a box in the direction of the language in use, with the code inside
 * it kept left to right.
 *
 * @param {string} style CSS declarations.
 * @param {string} html Trusted HTML.
 * @returns {string} HTML string.
 */
function directedBox(style, html) {
  return keepCodeLtr(`<div style="${directed(style)}">${html}</div>`, getConfig().language);
}

/**
 * Returns the side a row's value sits at: the far edge from its label.
 *
 * @returns {'left'|'right'} Side.
 */
function farSide() {
  return isRtl(getConfig().language) ? 'left' : 'right';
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
  const html = directedBox(style, escapeHtml(message));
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
  const html = directedBox(style, `<strong>${escapeHtml(message)}</strong>${hintHtml}`);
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
  return directedBox(
    CHAT_CARD_STYLE,
    [
      `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    ].join('')
  );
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
  return directedBox(style, html);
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
    `<td style="text-align:${farSide()};white-space:nowrap;vertical-align:middle;padding-left:6px">${valueHtml}</td>`,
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
  // The whole command reads left to right, with its [options] and <values>
  const direction = isRtl(getConfig().language) ? ';direction:ltr;text-align:right' : '';
  return [
    `<div style="margin:7px 0 1px 0;font-family:monospace;font-size:0.85em;color:${COLOR_ACCENT};word-break:break-word${direction}">${escapeHtml(command)}</div>`,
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
 * Builds a label/value row. The value may be trusted HTML. For rows whose
 * value is a button use buildButtonRows, which lines the buttons up.
 *
 * @param {string} label Label text (escaped).
 * @param {string} valueHtml Value HTML.
 * @returns {string} HTML string.
 */
export function buildRow(label, valueHtml) {
  return [
    '<table style="width:100%;border-collapse:collapse;margin:2px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em;vertical-align:middle">${escapeHtml(label)}</td>`,
    `<td style="text-align:${farSide()};width:50%;vertical-align:middle">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
}
