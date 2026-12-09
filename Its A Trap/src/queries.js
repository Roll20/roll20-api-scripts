// Roll20 query helpers for chat buttons. Values the GM types or picks are
// escaped so commas, pipes and braces cannot break the query.

import { escapeForQuery } from './utils.js';

// Separates the values a button sends after its command.
export const SEP = '&&';
// Joins a query option's label and value (see option()).
const PAIR = '\u001f';

/**
 * Joins a label and the value a query option sends.
 *
 * @param {string} label Shown label.
 * @param {string} value Sent value.
 * @returns {string} Option.
 */
export function pair(label, value) {
  return `${label}${PAIR}${value}`;
}

/**
 * Builds one query option. Options made with pair() show the label and send
 * the value; both parts are escaped separately.
 *
 * @param {string} raw Option, or a label and value from pair().
 * @returns {string} Option text.
 */
function option(raw) {
  const text = String(raw);
  const i = text.indexOf(PAIR);
  if (i < 0) {
    return escapeForQuery(text);
  }
  return `${escapeForQuery(text.slice(0, i))},${escapeForQuery(text.slice(i + 1))}`;
}

/**
 * Builds a Roll20 query.
 *
 * @param {string} prompt Prompt text.
 * @param {string[]|null} [options] Options; a free-text query when omitted.
 * @param {string} [defaultText=''] Default for free text.
 * @returns {string} Query text.
 */
export function query(prompt, options, defaultText = '') {
  if (options && options.length) {
    return `?{${escapeForQuery(prompt)}|${options.map(option).join('|')}}`;
  }
  return `?{${escapeForQuery(prompt)}|${escapeForQuery(String(defaultText ?? ''))}}`;
}
