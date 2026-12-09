// Rolling dice in the sandbox and checking dice expressions typed in TrapMaker.

import { toText } from './utils.js';

/**
 * Rolls a dice expression without posting it to chat.
 *
 * @param {string} expr Dice expression, such as "2d6+3".
 * @returns {Promise<object>} Roll20's roll results ({total, rolls, ...}).
 */
export function rollExpression(expr) {
  return new Promise((resolve, reject) => {
    try {
      sendChat('ItsATrap', `/w gm [[${expr}]]`, (msgs) => {
        try {
          resolve(msgs[0].inlinerolls[0].results);
        } catch (err) {
          reject(new Error(`Could not roll "${expr}": ${err?.message || err}`));
        }
      });
    } catch (err) {
      reject(err);
    }
  });
}

// Plain dice maths: numbers, NdM with Roll20's common modifiers, + - * / and
// brackets, floor/ceil/round/abs. No attribute calls, queries or macros.
const TOKEN =
  /\s*(?:(\d*d(?:\d+|F)(?:(?:kh|kl|dh|dl|k|d|r|ro|cs|cf|!|!!|!p|>|<|=|s|sa|sd)\d*)*)|(\d+(?:\.\d+)?)|(floor|ceil|round|abs)\s*\(|([-+*/()]))/iy;

/**
 * Checks a dice expression typed by the GM.
 *
 * @param {*} raw Expression.
 * @returns {{ok: boolean, expr: string, at?: number}} Result; at is where it went wrong.
 */
export function checkDice(raw) {
  const expr = toText(raw);
  if (!expr) {
    return { ok: false, expr, at: 0 };
  }
  let depth = 0;
  let expectValue = true;
  let i = 0;
  TOKEN.lastIndex = 0;
  while (i < expr.length) {
    TOKEN.lastIndex = i;
    const m = TOKEN.exec(expr);
    if (!m) {
      if (/\s/.test(expr[i])) {
        i++;
        continue;
      }
      return { ok: false, expr, at: i };
    }
    const [whole, dice, num, fn, op] = m;
    if (dice || num) {
      if (!expectValue) {
        return { ok: false, expr, at: i };
      }
      expectValue = false;
    } else if (fn) {
      if (!expectValue) {
        return { ok: false, expr, at: i };
      }
      depth++;
    } else if (op === '(') {
      if (!expectValue) {
        return { ok: false, expr, at: i };
      }
      depth++;
    } else if (op === ')') {
      if (expectValue || depth === 0) {
        return { ok: false, expr, at: i };
      }
      depth--;
    } else if (op === '-' || op === '+') {
      // A sign before a value is fine.
      expectValue = true;
    } else {
      if (expectValue) {
        return { ok: false, expr, at: i };
      }
      expectValue = true;
    }
    i += whole.length;
  }
  return depth === 0 && !expectValue ? { ok: true, expr } : { ok: false, expr, at: expr.length };
}
