// Rolling dice with Roll20, so results are Roll20's own (and the dice show
// in its roll history), then reading them back to build a card.

import { SCRIPT_NAME } from './constants.js';

/**
 * @typedef {object} RollResult
 * @property {string} expr The expression rolled.
 * @property {number} total Total.
 * @property {number|null} natural The first die's face (the d20 of an attack or save).
 * @property {string} detail The dice as rolled, such as "(14)+11".
 */

/**
 * Describes the dice of one inline roll as text: "(3+5)+4".
 *
 * @param {object} inline One entry of a message's inlinerolls.
 * @returns {{detail: string, natural: number|null}} Text, and the first die's face.
 */
export function describeInline(inline) {
  const parts = [];
  let natural = null;
  for (const roll of inline?.results?.rolls || []) {
    if (roll.type === 'R') {
      const faces = (roll.results || []).filter((r) => !r.d).map((r) => r.v);
      if (natural === null && faces.length) {
        natural = faces[0];
      }
      parts.push(`(${faces.join('+')})`);
    } else if (roll.type === 'M') {
      parts.push(String(roll.expr));
    }
  }
  return { detail: parts.join(''), natural };
}

/**
 * Works out which inline roll belongs to each [[ ]] of a message. Roll20 does
 * not keep the text's order in inlinerolls: the message content says which
 * one is where ("$[[0]] $[[2]] $[[1]]").
 *
 * @param {string} content The rolled message's content.
 * @param {number} count How many rolls were sent.
 * @returns {number[]} The inlinerolls index of each roll, in the order sent.
 */
export function inlineOrder(content, count) {
  const found = [...String(content ?? '').matchAll(/\$\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));
  return found.length === count ? found : Array.from({ length: count }, (_, i) => i);
}

/**
 * Rolls a list of dice expressions in one message and gives their results in
 * the same order.
 *
 * @param {string[]} exprs Expressions such as "1d20+11".
 * @returns {Promise<RollResult[]>} Results.
 */
export function rollAll(exprs) {
  if (!exprs.length) {
    return Promise.resolve([]);
  }
  const text = exprs.map((e) => `[[${e}]]`).join(' ');
  return new Promise((resolve) => {
    sendChat(SCRIPT_NAME, text, (ops) => {
      const inline = ops?.[0]?.inlinerolls || [];
      const order = inlineOrder(ops?.[0]?.content, exprs.length);
      resolve(
        exprs.map((expr, i) => {
          const roll = inline[order[i]];
          const { detail, natural } = describeInline(roll);
          return { expr, total: Number(roll?.results?.total ?? 0), natural, detail };
        })
      );
    });
  });
}

/**
 * Writes "1d20" plus a bonus as an expression: "1d20+5", "1d20-1".
 *
 * @param {string} dice Dice.
 * @param {number} bonus Bonus.
 * @returns {string} Expression.
 */
export function withBonus(dice, bonus) {
  const n = Number(bonus) || 0;
  if (n === 0) {
    return dice;
  }
  return n > 0 ? `${dice}+${n}` : `${dice}${n}`;
}

/**
 * Repeats damage dice for a critical hit: the dice and modifiers are rolled
 * (multiplier - 1) more times, as the rules multiply them.
 *
 * @param {string} dice Damage expression, such as "1d8+4".
 * @param {number} multi Critical multiplier.
 * @returns {string} The extra expression for the critical ("1d8+4+1d8+4" for ×3), or "" for none.
 */
export function critExtra(dice, multi) {
  const times = Math.max(0, (Number(multi) || 2) - 1);
  return Array.from({ length: times }, () => `(${dice})`).join('+');
}
