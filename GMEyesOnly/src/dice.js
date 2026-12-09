// Dice expressions sent with /sr and /ssr, and reading their results.
//
// Found live (23 Nov 2026): /sr takes a plain dice expression with Roll20
// labels (`1d20+7[Stealth]`); roll templates and @{...} are dropped, and an
// inline roll inside it is rolled first, so none of those are used.

import { MAX_DICE, MAX_MODIFIER, MAX_SIDES } from './constants.js';
import { labelText, signed, toText } from './utils.js';

export const ROLL_MODES = ['normal', 'adv', 'dis'];

/**
 * Builds the dice part of a roll.
 *
 * @param {string} dice Base die ('d20') or a fixed expression ('2d6').
 * @param {string} [mode] normal, adv or dis (d20 only).
 * @returns {string} Dice expression.
 */
export function baseDice(dice, mode = 'normal') {
  if (dice === 'd20') {
    if (mode === 'adv') {
      return '2d20kh1';
    }
    if (mode === 'dis') {
      return '2d20kl1';
    }
    return '1d20';
  }
  return dice;
}

/**
 * Builds the expression sent after /sr or /ssr.
 *
 * @param {object} parts Parts.
 * @param {string} parts.dice Base die or expression.
 * @param {string} [parts.mode] Roll mode.
 * @param {number} [parts.mod] Modifier from the sheet.
 * @param {number} [parts.extra] Extra modifier asked for.
 * @param {string} [parts.label] Label shown on Roll20's card.
 * @returns {string} Expression, such as `2d20kh1+5[Stealth]`.
 */
export function buildExpression({ dice, mode = 'normal', mod = 0, extra = 0, label = '' }) {
  let expr = baseDice(dice, mode);
  for (const n of [mod, extra]) {
    if (n) {
      expr += signed(n);
    }
  }
  const text = labelText(label);
  return text ? `${expr}[${text}]` : expr;
}

/**
 * Checks a dice expression typed by a person or sent by a tray link: dice
 * terms (`3d6`, `2d20kh1`, `4dF`), whole numbers and + or - between them.
 *
 * @param {string} raw Expression.
 * @returns {string|null} Cleaned expression, or null when it is not allowed.
 */
export function cleanDiceExpression(raw) {
  // A modifier query answered with "-2" gives "1d20+-2".
  const text = toText(raw)
    .replaceAll(/\s+/g, '')
    .toLowerCase()
    .replaceAll('+-', '-')
    .replaceAll('-+', '-')
    .replaceAll('--', '+')
    .replaceAll('++', '+');
  if (!text || text.length > 80) {
    return null;
  }
  const kinds = text.split(/(?=[+-])/).map(termKind);
  if (kinds.includes(null) || !kinds.includes('dice')) {
    return null;
  }
  return text.replaceAll('df', 'dF');
}

/**
 * Says what one term of a dice expression is.
 *
 * @param {string} term Term with its sign, such as "+2d6" or "-3".
 * @returns {'dice'|'number'|null} Dice, a whole number, or null when it is not allowed.
 */
function termKind(term) {
  const body = term.replace(/^[+-]/, '');
  const dice = /^(\d{0,3})d(\d{1,4}|f)(k[hl]\d{1,3}|d[hl]\d{1,3})?$/.exec(body);
  if (dice) {
    const count = dice[1] === '' ? 1 : Number(dice[1]);
    const sides = dice[2] === 'f' ? 3 : Number(dice[2]);
    return count < 1 || count > MAX_DICE || sides < 2 || sides > MAX_SIDES ? null : 'dice';
  }
  return /^\d{1,4}$/.test(body) && Number(body) <= MAX_MODIFIER ? 'number' : null;
}

/**
 * Describes one dice group, dropped dice between tildes: "2d20 (4, ~17~)".
 *
 * @param {{count: number, sides: number, values: object[]}} group Dice group.
 * @returns {string} Text.
 */
function diceGroupText(group) {
  const values = group.values.map((v) => (v.dropped ? '~' + v.v + '~' : String(v.v)));
  return `${group.count}d${group.sides} (${values.join(', ')})`;
}

/**
 * Normalises an expression for matching what Roll20 echoes back in origRoll.
 *
 * @param {string} expr Expression.
 * @returns {string} Lower case, without spaces or brackets.
 */
export function matchKey(expr) {
  return toText(expr)
    .toLowerCase()
    .replaceAll(/[\s[\](){}]/g, '');
}

/**
 * Reads a /sr result's roll JSON.
 *
 * @param {string|object} content The message content.
 * @returns {{total: number, dice: object[], natural: number|null, text: string}|null} Total, each dice group's kept and dropped values, the first kept d20, and a short "[4, 17]" text; null when it cannot be read.
 */
export function readResult(content) {
  let data = content;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }
  const total = Number(data?.total);
  if (!Number.isFinite(total)) {
    return null;
  }
  const dice = [];
  let natural = null;
  for (const part of data.rolls || []) {
    if (part?.type !== 'R') {
      continue;
    }
    const values = (part.results || []).map((r) => ({ v: Number(r.v), dropped: r.d === true }));
    dice.push({ sides: part.sides, count: part.dice, values });
    if (natural === null && Number(part.sides) === 20) {
      const kept = values.find((v) => !v.dropped);
      natural = kept ? kept.v : null;
    }
  }
  const text = dice.map(diceGroupText).join(' ');
  return { total, dice, natural, text };
}
