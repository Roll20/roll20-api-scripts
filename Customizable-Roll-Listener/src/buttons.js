// Buttons in a listener's commands, written [label](!command): draws them in
// CRL's own style, and keeps their commands out of the players' sight.

import {
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_TEXT,
  COMMAND,
  CRL_SPEAKER,
  MAX_HIDDEN_BUTTONS,
} from './constants.js';
import { fillPlaceholders } from './placeholders.js';
import { getState } from './state.js';
import { decodeEntities, escapeAttr, escapeHtml, newCode, toText } from './utils.js';

// A chat button, read as Roll20 reads one: the command ends at the first ")".
const BUTTON = /\[([^[\]]+)\]\(([!~][^)]*)\)/g;

// Between the answers a hidden button sends back.
const ANSWER_SEPARATOR = ';;';

const BUTTON_STYLE = [
  'display:inline-block',
  `background:${COLOR_BUTTON_ALT_BG}`,
  `border:1px solid ${COLOR_BUTTON_ALT_BORDER}`,
  'border-radius:3px',
  `color:${COLOR_TEXT}`,
  'padding:2px 8px',
  'margin:1px 0',
  'text-decoration:none',
  'font-weight:bold',
].join(';');

/**
 * Lists the buttons in a message.
 *
 * @param {string} text Message.
 * @returns {string[]} Each button's command.
 */
export function buttonCommands(text) {
  return Array.from(String(text).matchAll(BUTTON), (match) => match[2].trim());
}

/**
 * Fills in a message's placeholders and draws its buttons as asked. The
 * buttons are found before the placeholders are filled in, so text from a
 * player's roll can never become a button of its own.
 *
 * @param {string} text Message from the listener's commands.
 * @param {object} values Placeholder values.
 * @param {{style?: string, hide?: boolean}} options Button style ('roll20' or
 *        'crl') and whether to hide the commands.
 * @returns {string} Message to send.
 */
export function renderMessage(text, values, { style = 'roll20', hide = false } = {}) {
  // An API command's text belongs to the Mod it is for.
  if (text.startsWith('!') || (style !== 'crl' && !hide)) {
    return fillPlaceholders(text, values);
  }
  // The GM may see what a button does, and an unhidden one passes on the
  // GM's selected token.
  const hideHere = hide && !/^\/w(?:hisper)?\s+"?gm"?\s/i.test(text);
  let out = '';
  let from = 0;
  for (const match of text.matchAll(BUTTON)) {
    out += fillPlaceholders(text.slice(from, match.index), values);
    out += drawButton(match[1], match[2], values, { style, hide: hideHere });
    from = match.index + match[0].length;
  }
  return out + fillPlaceholders(text.slice(from), values);
}

/**
 * Draws one button.
 *
 * @param {string} label Label, with placeholders.
 * @param {string} command Command, with placeholders.
 * @param {object} values Placeholder values.
 * @param {{style: string, hide: boolean}} options Style, and whether to hide the command.
 * @returns {string} Button for the message.
 */
function drawButton(label, command, values, { style, hide }) {
  const hidden = hide && command.startsWith('!') ? hideCommand(command, values) : null;
  if (style !== 'crl') {
    return `[${fillPlaceholders(label, values)}](${hidden ?? fillPlaceholders(command, values)})`;
  }
  const href = hidden ?? fillPlaceholders(quoteSafe(command), values, escapeAttr);
  const text = fillPlaceholders(quoteSafe(label), values, escapeHtml);
  return `<a href="${href}" style="${BUTTON_STYLE}">${text}</a>`;
}

/**
 * Makes the GM's own text safe in HTML. Entities are left alone, because
 * macros use them for characters Roll20 would act on.
 *
 * @param {string} text Text.
 * @returns {string} Text without quotes or angle brackets.
 */
function quoteSafe(text) {
  return text.replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/**
 * Splits a command at the parts only the person clicking can answer: queries
 * and references to the selected or target token.
 *
 * @param {string} command Command.
 * @returns {{parts: string[], asks: string[]}} The text around the questions, and the questions.
 */
function splitQuestions(command) {
  const parts = [];
  const asks = [];
  let from = 0;
  const start = /\?\{|@\{(?:selected|target)\|/gi;
  for (let match = start.exec(command); match; match = start.exec(command)) {
    const end = closingBrace(command, match.index + 1);
    if (end < 0) {
      break;
    }
    parts.push(command.slice(from, match.index));
    asks.push(command.slice(match.index, end + 1));
    from = end + 1;
    start.lastIndex = from;
  }
  parts.push(command.slice(from));
  return { parts, asks };
}

/**
 * Finds the brace that closes another.
 *
 * @param {string} text Text.
 * @param {number} open Position of the opening brace.
 * @returns {number} Position, or -1 when it is never closed.
 */
function closingBrace(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '{') {
      depth += 1;
    } else if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * Keeps a button's command in state and returns the command its button runs
 * instead, which says nothing about it. Only the questions stay in the
 * button, because Roll20 has to ask them when it is clicked.
 *
 * @param {string} command Command, with placeholders.
 * @param {object} values Placeholder values.
 * @returns {string} The button's command, escaped for an attribute.
 */
function hideCommand(command, values) {
  const { parts, asks } = splitQuestions(decodeEntities(command));
  const code = newCode();
  const s = getState();
  s.hiddenButtons = [
    ...(Array.isArray(s.hiddenButtons) ? s.hiddenButtons : []),
    { code, parts: parts.map((part) => fillPlaceholders(part, values)) },
  ].slice(-MAX_HIDDEN_BUTTONS);
  const questions = asks
    .map((ask) => escapeAttr(fillPlaceholders(ask, values)).replaceAll('@', '&#64;'))
    .join(` ${ANSWER_SEPARATOR} `);
  return `${COMMAND} press ${code} ${questions}`.trim();
}

/**
 * Runs the command behind a hidden button.
 *
 * @param {string} text Text after "press": the button's code, then the answers.
 * @returns {boolean} False when CRL no longer has the button.
 */
export function pressButton(text) {
  const [code] = text.split(/\s/, 1);
  const buttons = getState().hiddenButtons;
  const button = Array.isArray(buttons) ? buttons.find((b) => b.code === code) : null;
  if (!button) {
    return false;
  }
  // A reference typed as an answer would be looked up with the Mod's rights.
  const answers = text
    .slice(code.length)
    .split(ANSWER_SEPARATOR)
    .map((answer) => decodeEntities(toText(answer)).replaceAll(/[@%]\{/g, ''));
  const command = button.parts.map((part, i) => (i === 0 ? part : (answers[i - 1] ?? '') + part));
  sendChat(CRL_SPEAKER, command.join(''));
  return true;
}
