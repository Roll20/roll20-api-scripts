// Every random choice goes through here, so tests can fix the rolls.

/**
 * Rolls a whole number from 1 to max with Roll20's own dice.
 *
 * @param {number} max Highest result (1 or more).
 * @returns {number} Result.
 */
export function roll(max) {
  const sides = Math.max(1, Math.floor(max));
  return sides === 1 ? 1 : randomInteger(sides);
}

/**
 * Rolls a chance.
 *
 * @param {number} percent Chance from 0 to 100.
 * @returns {boolean} True when it comes up.
 */
export function chance(percent) {
  if (percent >= 100) {
    return true;
  }
  return percent > 0 && roll(100) <= percent;
}

/**
 * Rolls a whole number between two bounds, both included.
 *
 * @param {number} min Lowest result.
 * @param {number} max Highest result.
 * @returns {number} Result.
 */
export function rollBetween(min, max) {
  return max > min ? min + roll(max - min + 1) - 1 : min;
}
