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

// How a button sits in a line of text, and how it fills a cell of a button grid.
const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';
const BUTTON_GRID_LAYOUT = 'display:block;margin:0;text-align:center';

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

// Small print at the foot of a card.
const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

const GRID_STYLE = 'width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0';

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
  const html = `<div style="${style}">${escapeHtml(message)}</div>`;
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
  const html = `<div style="${style}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`;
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
  return [
    `<div style="${CHAT_CARD_STYLE}">`,
    `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
    `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
    '</div>',
  ].join('');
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
 * Lays buttons out in a table, so they line up in columns. A last button on
 * its own spans the whole row.
 *
 * @param {string[]} buttons Buttons from buildButton or buildSecondaryButton.
 * @param {number} [columns=2] Buttons in a row.
 * @returns {string} HTML table, or '' when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const width = Math.floor(100 / columns);
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    const span = row.length === 1 && columns > 1 ? ` colspan="${columns}"` : '';
    const cellWidth = span ? 100 : width;
    const cells = row.map((button) => {
      const block = button.replace(BUTTON_INLINE_LAYOUT, BUTTON_GRID_LAYOUT);
      return `<td${span} style="width:${cellWidth}%;padding:2px">${block}</td>`;
    });
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="${GRID_STYLE}">${rows.join('')}</table>`;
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
  return [
    '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em">${escapeHtml(label)}</td>`,
    `<td style="text-align:right;width:50%">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
}

/**
 * Builds a label/value row whose value can wrap under a long label.
 *
 * @param {string} labelHtml Label HTML (trusted).
 * @param {string} valueHtml Value HTML (trusted).
 * @param {string} [buttonHtml=''] Button HTML (trusted) shown on the right.
 * @returns {string} HTML string.
 */
export function buildPropertyRow(labelHtml, valueHtml, buttonHtml = '') {
  return [
    `<table style="width:100%;border-collapse:collapse;margin:1px 0;border-bottom:1px solid ${COLOR_BORDER}"><tr>`,
    `<td style="width:38%;vertical-align:top;padding:1px 0">${buttonHtml || labelHtml}</td>`,
    `<td style="vertical-align:top;font-size:0.85em;padding:2px 0 2px 4px;word-break:break-word">${valueHtml}</td>`,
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
