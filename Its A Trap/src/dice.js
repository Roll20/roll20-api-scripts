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
// Longer modifiers come first, so "ro", "sa" and "!p" are not read as "r",
// "s" and "!" with a letter left over.
const TOKEN_PATTERNS = [
  ['dice', /\d*d(?:\d+|F)/iy],
  ['number', /\d+(?:\.\d+)?/y],
  ['fn', /(?:floor|ceil|round|abs)\s*\(/iy],
  ['op', /[-+*/()]/y],
];
const DICE_MODIFIER = /(?:kh|kl|dh|dl|ro|cs|cf|sa|sd|!!|!p|[kdr!<>=s])\d*/iy;

/**
 * Reads one token of a dice expression.
 *
 * @param {string} expr Expression.
 * @param {number} at Where the token starts.
 * @returns {{kind: string, text: string, end: number}|null} Token, or null.
 */
function readToken(expr, at) {
  for (const [kind, pattern] of TOKEN_PATTERNS) {
    pattern.lastIndex = at;
    const m = pattern.exec(expr);
    if (m) {
      let end = at + m[0].length;
      if (kind === 'dice') {
        end = skipDiceModifiers(expr, end);
      }
      return { kind, text: m[0], end };
    }
  }
  return null;
}

/**
 * Skips the modifiers after dice ("kh3", "r<2", "cs>5").
 *
 * @param {string} expr Expression.
 * @param {number} at Where the modifiers start.
 * @returns {number} Where they end.
 */
function skipDiceModifiers(expr, at) {
  let end = at;
  for (;;) {
    DICE_MODIFIER.lastIndex = end;
    const m = DICE_MODIFIER.exec(expr);
    if (!m?.[0]) {
      return end;
    }
    end += m[0].length;
  }
}

/**
 * Applies an operator to the parser state.
 *
 * @param {{depth: number, expectValue: boolean}} state Parser state.
 * @param {string} op Operator.
 * @returns {boolean} False when the operator cannot come here.
 */
function applyOperator(state, op) {
  if (op === '(') {
    state.depth++;
    return state.expectValue;
  }
  if (op === ')') {
    if (state.expectValue || state.depth === 0) {
      return false;
    }
    state.depth--;
    return true;
  }
  if (op === '-' || op === '+') {
    // A sign before a value is fine.
    state.expectValue = true;
    return true;
  }
  const ok = !state.expectValue;
  state.expectValue = true;
  return ok;
}

/**
 * Applies a token to the parser state.
 *
 * @param {{depth: number, expectValue: boolean}} state Parser state.
 * @param {{kind: string, text: string}} token Token.
 * @returns {boolean} False when the token cannot come here.
 */
function applyToken(state, token) {
  if (token.kind === 'op') {
    return applyOperator(state, token.text);
  }
  if (!state.expectValue) {
    return false;
  }
  if (token.kind === 'fn') {
    state.depth++;
  } else {
    state.expectValue = false;
  }
  return true;
}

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
  const state = { depth: 0, expectValue: true };
  let i = 0;
  while (i < expr.length) {
    let start = i;
    while (start < expr.length && /\s/.test(expr[start])) {
      start++;
    }
    if (start === expr.length) {
      break;
    }
    const token = readToken(expr, start);
    if (!token) {
      return { ok: false, expr, at: start };
    }
    if (!applyToken(state, token)) {
      return { ok: false, expr, at: i };
    }
    i = token.end;
  }
  return state.depth === 0 && !state.expectValue
    ? { ok: true, expr }
    : { ok: false, expr, at: expr.length };
}
