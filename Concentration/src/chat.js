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
import { button, buildButtonRows, rowLines } from './buttons.js';
import { isRtl, keepCodeLtr } from './i18n.js';
import { dirStyle, lang } from './text.js';
import { escapeHtml, toText } from './utils.js';

export { buildButtonGrid, buttonLines, CHAT_BODY_PX, rowLines } from './buttons.js';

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

const CHAT_SUBTITLE_STYLE = `color:${COLOR_MUTED};font-size:0.8em;font-variant:normal;font-weight:normal;letter-spacing:0`;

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

// A small hint under a row's label.
const ROW_HINT_STYLE = `font-size:0.8em;color:${COLOR_MUTED};line-height:1.2`;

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

// Small print at the foot of a card.
const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0`;

/**
 * Adds the text direction of the language in use to a box's style. It goes
 * last, because it has to win over a card's own text-align.
 *
 * @param {string} style CSS declarations.
 * @returns {string} The same CSS, with the direction for a right-to-left language.
 */
function directed(style) {
  const direction = dirStyle();
  return direction ? `${style};${direction}` : style;
}

/**
 * Keeps chat HTML on one line. Roll20 only whispers the first line of a
 * message and posts the rest publicly, so a stray line break would leak the
 * end of a whispered card to everyone.
 *
 * @param {string} html Chat HTML.
 * @returns {string} The same HTML without line breaks.
 */
export function oneLine(html) {
  return String(html).replaceAll(/\r?\n/g, ' ');
}

/**
 * Returns the whisper target for a player, falling back to all GMs.
 * Double quotes are stripped so the name is safe inside /w "name".
 *
 * @param {string} [playerId] Roll20 player ID.
 * @returns {string} Whisper target text.
 */
export function playerTarget(playerId) {
  const player = playerId ? getObj('player', playerId) : null;
  if (!player) {
    return 'gm';
  }
  return `"${String(player.get('displayname') || playerId).replaceAll('"', '')}"`;
}

/**
 * Returns the whisper target for a character's players: Roll20 whispers to
 * a character by name reach everyone who controls it.
 *
 * @param {string} name Character name.
 * @returns {string} Whisper target text.
 */
export function characterTarget(name) {
  const clean = toText(name).replaceAll('"', '');
  return clean ? `"${clean}"` : 'gm';
}

/**
 * Sends HTML to a target: '' for everyone, otherwise a whisper.
 *
 * @param {string} target Whisper target, or '' for everyone.
 * @param {string} html Chat HTML.
 * @returns {void}
 */
export function sendTo(target, html) {
  const text = oneLine(html);
  if (target) {
    sendChat(SCRIPT_NAME, `/w ${target} ${text}`, null, { noarchive: true });
  } else {
    sendChat(SCRIPT_NAME, text);
  }
}

/**
 * Builds a styled chat card.
 *
 * @param {string} title Header text (escaped).
 * @param {string} body Body HTML (trusted).
 * @param {string} [subtitle] Second header line (escaped).
 * @returns {string} HTML string.
 */
export function buildCard(title, body, subtitle = '') {
  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  const sub = subtitle
    ? `<br><span style="${CHAT_SUBTITLE_STYLE}">${escapeHtml(subtitle)}</span>`
    : '';
  const html = [
    `<div style="${directed(CHAT_CARD_STYLE)}">`,
    `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}${sub}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(html, lang());
}

/**
 * Builds a one-line message: a small box with its own colours, for a line
 * that does not need a whole card.
 *
 * @param {string} html Trusted HTML.
 * @returns {string} HTML string.
 */
export function buildLine(html) {
  return keepCodeLtr(`<div style="${directed(LINE_STYLE)}">${html}</div>`, lang());
}

/**
 * Whispers a one-line message to a player, or to every GM when no player is given.
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} html Trusted HTML.
 * @returns {void}
 */
export function whisperLine(playerId, html) {
  sendTo(playerTarget(playerId), buildLine(html));
}

/**
 * Lays out rows of a label and a button, such as settings: the buttons form
 * one straight column of one width and height (see buildButtonRows).
 *
 * @param {Array<[string, object, string?]>} rows Label text (escaped here), a button from buildButton or buildSecondaryButton, and an optional hint under the label (escaped here).
 * @param {number} [lines=0] Height in lines, to share one height with the rest of a card (worked out from the labels when 0).
 * @returns {string} HTML table, or an empty string when there are no rows.
 */
export function buildButtonColumn(rows, lines = 0) {
  return buildButtonRows(
    rows.map(([label, b, hint]) => ({
      labelHtml:
        escapeHtml(label) +
        (hint ? `<div style="${ROW_HINT_STYLE}">${escapeHtml(hint)}</div>` : ''),
      buttons: [b],
    })),
    { lines, rtl: isRtl(lang()) }
  );
}

/**
 * Works out the height in lines of a button column built by buildButtonColumn,
 * so a card can give its grid the same height.
 *
 * @param {Array<[string, object, string?]>} rows Rows as for buildButtonColumn.
 * @returns {number} Lines, at least 1.
 */
export function columnLines(rows) {
  return rowLines(rows.map(([, b]) => ({ buttons: [b] })));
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
 * Sends a styled card whispered to a player, or to every GM when no player is given.
 *
 * @param {string|null} playerId Roll20 player ID.
 * @param {string} title Card header text.
 * @param {string|string[]} content HTML body content.
 * @returns {void}
 */
export function whisper(playerId, title, content) {
  const body = Array.isArray(content) ? content.join('') : content;
  sendTo(playerTarget(playerId), buildCard(title, body));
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
  sendTo(
    playerTarget(playerId),
    keepCodeLtr(`<div style="${directed(style)}">${escapeHtml(message)}</div>`, lang())
  );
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
  sendTo(
    playerTarget(playerId),
    keepCodeLtr(
      `<div style="${directed(style)}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`,
      lang()
    )
  );
}

/**
 * Describes a primary action button, for buildButtonGrid or buildButtonColumn.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @returns {object} Button.
 */
export function buildButton(label, command) {
  return button(label, command, { primary: true });
}

/**
 * Describes a secondary action button, for buildButtonGrid or buildButtonColumn.
 *
 * @param {string} label Button label.
 * @param {string} command Chat command the button runs.
 * @returns {object} Button.
 */
export function buildSecondaryButton(label, command) {
  return button(label, command);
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
 * Builds a row of a label and a value at opposite edges of the card.
 *
 * @param {string} labelHtml Label HTML (trusted).
 * @param {string} valueHtml Value HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildRow(labelHtml, valueHtml) {
  // The value sits at the far edge from its label
  const valueAlign = isRtl(lang()) ? 'padding-right:6px;text-align:left' : 'text-align:right';
  return [
    '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:55%;font-size:0.9em;vertical-align:middle">${labelHtml}</td>`,
    `<td style="${valueAlign};width:45%;vertical-align:middle">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
}
