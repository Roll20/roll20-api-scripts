// Dice the Mod rolls itself (hit points), and dice expressions for Roll20.

/**
 * Splits a dice expression such as "8d10+40" or "2d6+1d4-1" into terms.
 *
 * @param {string} expr Expression.
 * @returns {{sign: number, count: number, sides: number}[]|null} Terms (sides 0 for a plain number), or null when it is not dice.
 */
export function diceTerms(expr) {
  const text = String(expr || '').replaceAll(/\s+/g, '');
  if (!/^[+-]?(?:\d+d\d+|\d+)(?:[+-](?:\d+d\d+|\d+))*$/i.test(text)) {
    return null;
  }
  const terms = [];
  for (const m of text.matchAll(/([+-]?)(\d+)(?:d(\d+))?/gi)) {
    terms.push({
      sign: m[1] === '-' ? -1 : 1,
      count: Number(m[2]),
      sides: m[3] ? Number(m[3]) : 0,
    });
  }
  return terms;
}

/**
 * Rolls a dice expression with Roll20's randomInteger.
 *
 * @param {string} expr Expression such as "8d10+40".
 * @returns {number|null} Total, or null when it is not dice.
 */
export function rollDice(expr) {
  const terms = diceTerms(expr);
  if (!terms) {
    return null;
  }
  let total = 0;
  for (const { sign, count, sides } of terms) {
    if (!sides) {
      total += sign * count;
      continue;
    }
    for (let i = 0; i < count; i += 1) {
      total += sign * randomInteger(sides);
    }
  }
  return total;
}

/**
 * Rolls hit points from the statblock's dice, never below 1.
 *
 * @param {object} creature Parsed creature.
 * @returns {number|null} Hit points, or null when the dice cannot be read.
 */
export function rollHitPoints(creature) {
  const total = rollDice(creature.hp.dice);
  return total === null ? null : Math.max(1, total);
}

/**
 * Says whether text is a dice expression Roll20 can roll inline.
 *
 * @param {string} expr Expression.
 * @returns {boolean} True when it is.
 */
export function isDice(expr) {
  return diceTerms(expr) !== null;
}
