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

// How a button sits in a line of text.
const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';

// Aligned buttons (house rule): a button in a grid cell or in the button column
// of a row fills it, so every button there has the same width and the same
// right edge. A long label wraps inside the button and never widens it. All
// buttons of one grid, and all row buttons of one card, get the same
// min-height: the most lines any of their labels needs (estimated from its
// length, as Roll20 gives no way to measure text).
const BUTTON_LINE_EM = 1.3;
// Flex centres a short label in a taller button; display:block comes first,
// so the button still fills its cell if a client drops the flex declarations.
const BUTTON_BLOCK_LAYOUT = `display:block;display:flex;align-items:center;justify-content:center;margin:0;text-align:center;white-space:normal;overflow-wrap:anywhere;line-height:${BUTTON_LINE_EM}em`;
// Characters of button text that fit on one line across a whole chat card,
// and across a handout; a grid column or the row button column gets its share.
export const CHAT_LINE_CHARS = 30;
export const HANDOUT_LINE_CHARS = 64;
// The button column of a label/value row, and the characters that fit in it.
const ROW_BUTTON_WIDTH = '46%';
const ROW_LINE_CHARS = 15;
// Marks a row button until buildCard knows the card's tallest one.
const ROW_HEIGHT_MARK = 'min-height:ROW_LINES';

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
    `<div style="${CHAT_CONTENT_STYLE}">${alignRowButtons(body)}</div>`,
    '</div>',
  ].join('');
}

/**
 * Width of a text in narrow characters: CJK and other wide characters count
 * twice.
 *
 * @param {string} text Plain text.
 * @returns {number} Width.
 */
function textWidth(text) {
  let width = 0;
  for (const ch of text) {
    width += ch.codePointAt(0) >= 0x1100 ? 2 : 1;
  }
  return width;
}

/**
 * Estimates how many lines a label wraps to, word by word; a word longer than a
 * line breaks inside it.
 *
 * @param {string} text Plain label text.
 * @param {number} perLine Characters that fit on a line.
 * @returns {number} Lines, at least 1.
 */
export function estimateLines(text, perLine) {
  const limit = Math.max(1, perLine);
  let lines = 1;
  let used = 0;
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const width = textWidth(word);
    const needed = used ? used + 1 + width : width;
    if (needed <= limit) {
      used = needed;
      continue;
    }
    if (used) {
      lines += 1;
    }
    lines += Math.ceil(width / limit) - 1;
    used = width % limit || limit;
  }
  return lines;
}

/**
 * The visible text of a button: its content without tags and entities.
 *
 * @param {string} buttonHtml HTML anchor.
 * @returns {string} Label text.
 */
export function buttonLabel(buttonHtml) {
  const open = buttonHtml.indexOf('>');
  const close = buttonHtml.lastIndexOf('</a>');
  const inner = buttonHtml.slice(open + 1, close < 0 ? undefined : close);
  // One pass: tags are dropped, and an entity counts as one character.
  let text = '';
  let inTag = false;
  let inEntity = false;
  for (const ch of inner) {
    if (inTag) {
      inTag = ch !== '>';
    } else if (inEntity) {
      inEntity = ch !== ';';
    } else if (ch === '<') {
      inTag = true;
    } else if (ch === '&') {
      inEntity = true;
      text += 'x';
    } else {
      text += ch;
    }
  }
  return text;
}

/**
 * Makes a button fill its cell, with a given minimum height in lines. The
 * layout is added at the end of the button's style, so it wins over the
 * inline layout.
 *
 * @param {string} buttonHtml HTML anchor with a style attribute.
 * @param {string} heightCss The min-height declaration.
 * @returns {string} HTML anchor.
 */
function blockButton(buttonHtml, heightCss) {
  return buttonHtml.replace('">', `;${BUTTON_BLOCK_LAYOUT};${heightCss}">`);
}

/**
 * The min-height for a number of button lines.
 *
 * @param {number} lines Lines.
 * @returns {string} CSS declaration.
 */
function linesHeight(lines) {
  return `min-height:${Math.round(lines * BUTTON_LINE_EM * 100) / 100}em`;
}

/**
 * Gives every row button in a card the height of the tallest one.
 *
 * @param {string} html Card body.
 * @returns {string} Card body with the row buttons' heights set.
 */
function alignRowButtons(html) {
  const parts = html.split(ROW_HEIGHT_MARK);
  if (parts.length === 1) {
    return html;
  }
  let lines = 1;
  for (const part of parts.slice(1)) {
    const close = part.indexOf('</a>');
    lines = Math.max(lines, estimateLines(buttonLabel(part.slice(0, close + 4)), ROW_LINE_CHARS));
  }
  return parts.join(linesHeight(lines));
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
 * Lays buttons out in a table of equal columns, so they line up. A last button
 * on its own spans the whole row. Every button fills its cell and all of them
 * share the height of the tallest label. Works for chat cards and handouts.
 *
 * @param {string[]} buttons HTML anchors with a style attribute.
 * @param {number} [columns=2] Buttons in a row.
 * @param {number} [lineChars=CHAT_LINE_CHARS] Characters that fit across the whole grid.
 * @returns {string} HTML table, or '' when there are no buttons.
 */
export function buildButtonGrid(buttons, columns = 2, lineChars = CHAT_LINE_CHARS) {
  const list = buttons.filter(Boolean);
  if (list.length === 0) {
    return '';
  }
  const perLine = Math.floor(lineChars / columns);
  const lines = Math.max(...list.map((button) => estimateLines(buttonLabel(button), perLine)));
  const height = linesHeight(lines);
  const width = Math.floor(100 / columns);
  const rows = [];
  for (let i = 0; i < list.length; i += columns) {
    const row = list.slice(i, i + columns);
    const span = row.length === 1 && columns > 1 ? ` colspan="${columns}"` : '';
    const cellWidth = span ? 100 : width;
    const cells = row.map(
      (button) =>
        `<td${span} style="width:${cellWidth}%;padding:2px;vertical-align:top">${blockButton(button, height)}</td>`
    );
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
 * Builds a row with a button, or a label, in a fixed-width left column and its
 * value beside it. Row buttons fill the column, so in a card they all have the
 * same width and right edge, and buildCard gives them one height.
 *
 * @param {string} buttonOrLabelHtml One button from buildButton or
 *   buildSecondaryButton, or label HTML (trusted).
 * @param {string} valueHtml Value HTML (trusted).
 * @returns {string} HTML string.
 */
export function buildPropertyRow(buttonOrLabelHtml, valueHtml) {
  const left = buttonOrLabelHtml.startsWith('<a ')
    ? blockButton(buttonOrLabelHtml, ROW_HEIGHT_MARK)
    : buttonOrLabelHtml;
  return [
    `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:1px 0;border-bottom:1px solid ${COLOR_BORDER}"><tr>`,
    `<td style="width:${ROW_BUTTON_WIDTH};vertical-align:top;padding:1px 0">${left}</td>`,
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
