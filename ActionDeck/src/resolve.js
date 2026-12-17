// Turning sheet text into finished text. A Mod's chat messages cannot use
// @{...} on repeating rows and cannot ask ?{...} prompts, so ActionDeck reads
// every reference itself and takes prompt answers from the button that was
// pressed.

import { RESOLVE_DEPTH } from './constants.js';
import { findCharacter, getAttr, parseRowAttr, rowAttrName, rowIds } from './sheet.js';
import { hashKey } from './utils.js';

const REF = /@\{([^{}@]+)\}/;
const QUERY = /\?\{[^{}]*\}/g;
const INDEXED_ROW = /^repeating_([^_]+)_\$(\d+)_(.+)$/i;
// An ability call with no character and no row, as sheets write them:
// ~repeating_melee-strikes_CRITICAL_DAMAGE
const RELATIVE_ROLL = /~repeating_([^_|)\s]+)_(?!-[A-Za-z0-9_-]{19}_)(?!\$\d+_)([A-Za-z0-9_-]+)/g;

/**
 * @typedef {object} ResolveContext
 * @property {string} charId The character the text belongs to.
 * @property {string} [section] The entry's repeating section.
 * @property {string} [rowId] The entry's row.
 * @property {Record<string, Record<string, string>>} [defaults] Starting values of row fields, by section.
 * @property {Record<string, Record<string, string>>} [defaults] Starting values of row fields, by section.
 * @property {Record<string, string>} [answers] Prompt answers by prompt key.
 * @property {{key: string, text: string}[]} [queries] Filled with each prompt found.
 * @property {(field: string, value: string) => string} [onRowField] Lets the caller alter a row field's value.
 */

/**
 * Returns the default answer of a prompt: its first option's value.
 *
 * @param {string} query Prompt text, such as ?{Bonus|0}.
 * @returns {string} Default answer.
 */
export function queryDefault(query) {
  const parts = query.slice(2, -1).split('|');
  if (parts.length < 2) {
    return '';
  }
  const first = parts[1];
  const comma = first.indexOf(',');
  return parts.length > 2 || comma >= 0 ? first.slice(comma + 1) : first;
}

/**
 * Splits a reference into the character, the name and which value.
 *
 * @param {string} inner Text between the braces.
 * @param {ResolveContext} ctx Context.
 * @returns {{charId: string, sameCharacter: boolean, name: string, which: 'current'|'max'}|null} The parts, or null when the character cannot be read.
 */
function splitReference(inner, ctx) {
  const parts = inner.split('|').map((p) => p.trim());
  let which = 'current';
  if (parts.length > 1 && parts.at(-1).toLowerCase() === 'max') {
    which = 'max';
    parts.pop();
  }
  if (parts.length === 1) {
    return { charId: ctx.charId, sameCharacter: true, name: parts[0], which };
  }
  const who = parts.shift();
  // Selected and targeted tokens cannot be read from a Mod's message.
  const character = /^(selected|target)$/i.test(who) ? null : findCharacter(who);
  if (!character) {
    return null;
  }
  return {
    charId: character.id,
    sameCharacter: character.id === ctx.charId,
    name: parts.join('|'),
    which,
  };
}

/**
 * Reads a name as a field of the row being resolved: the stored value, or the
 * starting value of a field the row has not stored yet.
 *
 * @param {string} name Field name.
 * @param {'current'|'max'} which Which value.
 * @param {ResolveContext} ctx Context.
 * @returns {string|undefined} Value, or undefined when the row has no such field.
 */
function rowField(name, which, ctx) {
  const inRow = getAttr(ctx.charId, rowAttrName(ctx.section, ctx.rowId, name), which);
  if (inRow !== undefined) {
    return ctx.onRowField ? ctx.onRowField(name, inRow) : inRow;
  }
  return which === 'current' ? ctx.defaults?.[ctx.section]?.[name.toLowerCase()] : undefined;
}

/**
 * Looks up one @{...} reference.
 *
 * @param {string} inner Text between the braces.
 * @param {ResolveContext} ctx Context.
 * @returns {string} Value, or an empty string when there is none.
 */
function lookup(inner, ctx) {
  const ref = splitReference(inner, ctx);
  if (!ref) {
    return '';
  }
  const { charId, which } = ref;
  let name = ref.name;
  const lower = name.toLowerCase();
  if (lower === 'character_name') {
    return getObj('character', charId)?.get('name') || '';
  }
  if (lower === 'character_id') {
    return charId;
  }
  const indexed = INDEXED_ROW.exec(name);
  if (indexed) {
    const id = rowIds(charId, indexed[1])[Number(indexed[2])];
    if (!id) {
      return '';
    }
    name = rowAttrName(indexed[1], id, indexed[3]);
  } else if (ref.sameCharacter && ctx.rowId && !lower.startsWith('repeating_')) {
    const inRow = rowField(name, which, ctx);
    if (inRow !== undefined) {
      return inRow;
    }
  }
  const value = getAttr(charId, name, which);
  const row = parseRowAttr(name);
  if (value === undefined) {
    return (which === 'current' && row && ctx.defaults?.[row.section]?.[row.field]) || '';
  }
  return row && ctx.onRowField ? ctx.onRowField(row.field, value) : value;
}

/**
 * Replaces every attribute reference in a text, following references inside
 * the values it finds, then answers the prompts.
 *
 * @param {string} text Text to resolve.
 * @param {ResolveContext} ctx Context.
 * @returns {string} Text with no @{...} and no ?{...} left.
 */
export function resolveText(text, ctx) {
  let out = String(text ?? '');
  // A value can refer to itself; the count stops that going on for ever.
  for (let i = 0; i < RESOLVE_DEPTH * 40; i += 1) {
    const m = REF.exec(out);
    if (!m) {
      break;
    }
    out = out.slice(0, m.index) + lookup(m[1], ctx) + out.slice(m.index + m[0].length);
  }
  out = out.replace(REF, '');
  if (ctx.rowId) {
    // "$#" is a row number left unfilled in typed-in text. It can only mean
    // the row the text is in.
    out = out.replaceAll(`repeating_${ctx.section}_$#_`, `repeating_${ctx.section}_${ctx.rowId}_`);
  }
  if (ctx.rowId) {
    out = out.replace(
      RELATIVE_ROLL,
      (_, section, roll) => `~${ctx.charId}|repeating_${section}_${ctx.rowId}_${roll}`
    );
  }
  // Roll20 asks a prompt once per name and uses that answer wherever the
  // name appears again, even with other options. The first one found is the
  // one that is asked.
  const asked = new Map();
  return out.replace(QUERY, (query) => {
    const name = query.slice(2, -1).split('|')[0].trim().toLowerCase();
    const key = hashKey(name);
    if (!asked.has(key)) {
      asked.set(key, query);
    }
    if (ctx.queries && !ctx.queries.some((q) => q.key === key)) {
      ctx.queries.push({ key, text: query });
    }
    const answer = ctx.answers?.[key];
    return answer === undefined ? queryDefault(asked.get(key)) : answer;
  });
}

/**
 * Reads roll-template text into its {{key=value}} pairs the way Roll20 does:
 * a value ends at the first "}}", anything between pairs is ignored, and a
 * key given twice keeps its last value. This is what makes template text
 * typed into a sheet field ("}} {{info10=...") behave as it does on the
 * sheet's own roll.
 *
 * @param {string} text Template text.
 * @returns {Map<string, string>} Pairs in the order their keys first appear.
 */
export function parsePairs(text) {
  const pairs = new Map();
  const chunks = String(text ?? '').split('{{');
  chunks.shift();
  for (const chunk of chunks) {
    // A single "{...}" inside a value, such as ^{attack}, is part of the
    // value, so "^{attack}}}" ends after the third brace, not the first two.
    let depth = 0;
    let end = chunk.length;
    for (let i = 0; i < chunk.length; i += 1) {
      if (chunk[i] === '{') {
        depth += 1;
      } else if (chunk[i] === '}') {
        if (depth > 0) {
          depth -= 1;
        } else if (chunk[i + 1] === '}') {
          end = i;
          break;
        }
      }
    }
    const body = chunk.slice(0, end);
    const eq = body.indexOf('=');
    if (eq > 0) {
      pairs.set(body.slice(0, eq).trim(), body.slice(eq + 1).trim());
    }
  }
  return pairs;
}

/**
 * Removes template text typed into a field, keeping what comes before it.
 *
 * @param {string} value Field value.
 * @returns {string} Value with no template text.
 */
export function stripInjection(value) {
  const cut = String(value ?? '').split('}}')[0];
  return cut.split('{{')[0].trim();
}
