// ————— ONE AOE FOR EACH --once ID —————
// Several chat buttons can offer the same effect, such as one for the player who rolled and one for the GM. The ids
// already used are kept in state.SmartAoE.once, so that the first click places it and later ones are refused.

import { getState } from './state.js';

/** How many used ids are kept; the oldest are forgotten. */
export const MAX_ONCE = 200;

/**
 * Takes an id for the AoE about to be made.
 *
 * @param {string} id - The --once id, '' for an AoE without one.
 * @returns {boolean} False when an AoE was already made with it.
 */
export const claimOnce = function (id) {
  if (!id) return true;
  const { once } = getState();
  if (once.includes(id)) return false;
  once.push(id);
  once.splice(0, once.length - MAX_ONCE);
  return true;
};

/**
 * Gives an id back when its AoE was not made after all.
 *
 * @param {string} id - The --once id.
 */
export const releaseOnce = function (id) {
  const s = getState();
  s.once = s.once.filter((used) => used !== id);
};
