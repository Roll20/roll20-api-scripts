// Building a chat card from one of a sheet's own rolls.

import { settleNestedRolls } from './maths.js';
import { parsePairs, resolveText, stripInjection } from './resolve.js';
import { getAttr } from './sheet.js';
import { getSettings } from './state.js';
import { toText } from './utils.js';

const TEMPLATE = /&\{template:([^}]+)\}/;

/**
 * Says whether a field's value starts with roll-template text someone typed
 * in to change the card ("}} {{info10=..."). Template text the sheet itself
 * keeps in a field opens a pair before it closes one, so it is left alone.
 *
 * @param {string} value Field value.
 * @returns {boolean} True when it is typed-in template text.
 */
export function isInjection(value) {
  const close = value.indexOf('}}');
  const open = value.indexOf('{{');
  return close >= 0 && (open < 0 || close < open);
}

/**
 * Builds the text of a card from a roll's text.
 *
 * @param {object} o Options.
 * @param {object} o.pack Pack.
 * @param {string} o.charId Character ID.
 * @param {string} [o.section] Section name; empty for a roll of the character as a whole.
 * @param {string} [o.rowId] Row ID.
 * @param {string} o.roll The roll's name in the pack.
 * @param {Record<string, string>} [o.answers] Prompt answers by key.
 * @returns {{text: string, queries: {key: string, text: string}[], pairs: Map<string, string>}} Card text (no whisper prefix), the prompts it uses, and its pairs.
 */
export function buildCard({ pack, charId, section = '', rowId = '', roll, answers = {} }) {
  const queries = [];
  let raw = pack.rolls?.[`${section}|${roll}`];
  if (!raw) {
    return { text: '', queries, pairs: new Map() };
  }
  // The sheet's whisper choice is applied by whisperPrefix, not from the text.
  if (pack.whisperAttr) {
    raw = raw.replace(`@{${pack.whisperAttr}}`, '');
  }
  const template = TEMPLATE.exec(raw)?.[1] || 'default';
  raw = raw.replace(TEMPLATE, '');
  const strip = getSettings().injections === 'strip';
  const ctx = {
    charId,
    section,
    rowId,
    answers,
    queries,
    defaults: pack.defaults || {},
    onRowField: (field, value) => (strip && isInjection(value) ? stripInjection(value) : value),
  };
  const pairs = parsePairs(settleNestedRolls(resolveText(raw, ctx)));
  const body = [...pairs]
    .map(([key, value]) => `{{${key}=${value.replace(/\r?\n/g, '<br>')}}}`)
    .join(' ');
  return { text: `&{template:${template}} ${body}`, queries, pairs };
}

/**
 * Returns the chat prefix that whispers a card, from the visibility setting.
 *
 * @param {object} pack Pack.
 * @param {string} charId Character ID.
 * @returns {string} "/w gm " or an empty string.
 */
export function whisperPrefix(pack, charId) {
  const mode = getSettings().visibility;
  if (mode === 'gm') {
    return '/w gm ';
  }
  if (mode === 'sheet' && pack.whisperAttr) {
    return /^\/w\b/i.test(toText(getAttr(charId, pack.whisperAttr))) ? '/w gm ' : '';
  }
  return '';
}
