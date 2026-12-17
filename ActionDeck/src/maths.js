// Working out simple rolls that have no dice in them.
//
// Roll20 reads a roll nested inside another ("[[ [[2+1]]d6 ]]") from the
// inside out, but a Mod's chat message fails when the nested roll comes
// straight after a "[", as in a table roll: [[1t[[[{1,0}>1]]Name]]]. Such
// nested rolls are sums and comparisons with fixed numbers, so ActionDeck
// works them out itself before sending.

const FUNCTIONS = { ceil: Math.ceil, floor: Math.floor, round: Math.round, abs: Math.abs };

/**
 * Works out an expression of numbers, + - * /, brackets, ceil(), floor(),
 * round() and abs(), or a group with a target such as {1,0}>1 (how many of
 * the group meet the target).
 *
 * @param {string} text Expression.
 * @returns {number|null} Result, or null when it is anything else (dice, labels, text).
 */
export function evaluate(text) {
  const src = String(text).replace(/\s+/g, '');
  let pos = 0;
  const fail = () => {
    throw new Error('not simple');
  };
  const number = () => {
    const m = /^\d+(\.\d+)?/.exec(src.slice(pos));
    if (!m) {
      fail();
    }
    pos += m[0].length;
    return Number(m[0]);
  };
  let sum;
  const atom = () => {
    if (src[pos] === '-') {
      pos += 1;
      return -atom();
    }
    if (src[pos] === '+') {
      pos += 1;
      return atom();
    }
    if (src[pos] === '(') {
      pos += 1;
      const value = sum();
      if (src[pos] !== ')') {
        fail();
      }
      pos += 1;
      return value;
    }
    const fn = /^(ceil|floor|round|abs)\(/.exec(src.slice(pos));
    if (fn) {
      pos += fn[0].length;
      const value = sum();
      if (src[pos] !== ')') {
        fail();
      }
      pos += 1;
      return FUNCTIONS[fn[1]](value);
    }
    return number();
  };
  const product = () => {
    let value = atom();
    while (src[pos] === '*' || src[pos] === '/') {
      const op = src[pos];
      pos += 1;
      const right = atom();
      value = op === '*' ? value * right : value / right;
    }
    return value;
  };
  sum = () => {
    let value = product();
    while (src[pos] === '+' || src[pos] === '-') {
      const op = src[pos];
      pos += 1;
      const right = product();
      value = op === '+' ? value + right : value - right;
    }
    return value;
  };
  try {
    let result;
    if (src[pos] === '{') {
      pos += 1;
      const items = [sum()];
      while (src[pos] === ',') {
        pos += 1;
        items.push(sum());
      }
      if (src[pos] !== '}' || !/[<>]/.test(src[pos + 1] || '')) {
        fail();
      }
      const above = src[pos + 1] === '>';
      pos += 2;
      const target = sum();
      result = items.filter((v) => (above ? v >= target : v <= target)).length;
    } else {
      result = sum();
    }
    return pos === src.length && Number.isFinite(result) ? result : null;
  } catch {
    // A parse error means the text is not plain arithmetic: leave it to Roll20.
    return null;
  }
}

/**
 * Replaces nested rolls that come straight after a "[" with their results,
 * when they have no dice in them.
 *
 * @param {string} text Chat text.
 * @returns {string} Text a Mod can send.
 */
export function settleNestedRolls(text) {
  let out = String(text);
  for (let i = 0; i < 20; i += 1) {
    let changed = false;
    // Exactly three brackets: one that belongs to the outer roll, then the
    // nested roll. Four is a nested roll leading a roll, which Roll20 reads.
    out = out.replace(/(?<!\[)\[\[\[(?!\[)([^[\]]*)\]\]/g, (whole, inner) => {
      const value = evaluate(inner);
      if (value === null) {
        return whole;
      }
      changed = true;
      return `[${value}`;
    });
    if (!changed) {
      break;
    }
  }
  return out;
}
