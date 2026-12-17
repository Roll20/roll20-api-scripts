// Setting up a creature's token: name, bars, size and vision.

import { CELL_PX, SIZE_SQUARES } from '../constants.js';
import { darkvision, lowLight } from './fields.js';

/**
 * Reads a Space in feet: "10 ft.", "2-1/2 ft.", "1/2 ft.".
 *
 * @param {string} space Space text.
 * @returns {number} Feet, 0 when there is none.
 */
export function spaceFeet(space) {
  const text = String(space || '');
  const unit = /ft|feet|'/i.exec(text);
  if (!unit) {
    return 0;
  }
  // Read the number back from the unit: "10", "2-1/2", "2 1/2" or "1/2".
  const last = trailingDigits(text.slice(0, unit.index).trimEnd());
  if (!last.digits) {
    return 0;
  }
  const top = last.before.endsWith('/') ? trailingDigits(last.before.slice(0, -1)) : null;
  if (!top?.digits) {
    return Number(last.digits);
  }
  const { whole, numerator } = splitWhole(top.before, top.digits);
  return (whole ? Number(whole) : 0) + Number(numerator) / Number(last.digits);
}

/**
 * Splits the digits at the end of text from the text before them.
 *
 * @param {string} text Text.
 * @returns {{digits: string, before: string}} The digits ('' for none) and the rest.
 */
function trailingDigits(text) {
  let i = text.length;
  while (i > 0 && text[i - 1] >= '0' && text[i - 1] <= '9') {
    i--;
  }
  return { digits: text.slice(i), before: text.slice(0, i) };
}

/**
 * Finds the whole number before a fraction's numerator: "2-1/2", "2 1/2".
 * With nothing between them ("21/2", a lost hyphen) the last digit is the
 * numerator, as 1.32 read it.
 *
 * @param {string} before Text before the numerator.
 * @param {string} numerator The numerator's digits.
 * @returns {{whole: string, numerator: string}} Whole number ('' for none) and numerator.
 */
function splitWhole(before, numerator) {
  // The numerator's digits run back to the first non-digit, so only a gap
  // can stand between it and a whole number.
  if (!/[\s-]$/.test(before)) {
    return leadingSplit(numerator);
  }
  // Up to one hyphen between spaces: "2 - 1/2".
  const trimmed = before.trimEnd();
  const dashless = trimmed.endsWith('-') ? trimmed.slice(0, -1).trimEnd() : trimmed;
  return { whole: trailingDigits(dashless).digits, numerator };
}

/**
 * Splits a numerator with no gap before it: "21" → whole 2, numerator 1.
 *
 * @param {string} numerator The numerator's digits.
 * @returns {{whole: string, numerator: string}} Whole number and numerator.
 */
function leadingSplit(numerator) {
  if (numerator.length < 2) {
    return { whole: '', numerator };
  }
  return { whole: numerator.slice(0, -1), numerator: numerator.slice(-1) };
}

/**
 * Works out how many squares wide a creature is: from its Space when the
 * statblock gives one, else from its size.
 *
 * @param {object} creature Parsed creature.
 * @returns {number} Squares (0.5 for creatures that share a square).
 */
export function squaresFor(creature) {
  const ft = spaceFeet(creature.space);
  if (ft > 0) {
    return Math.max(0.5, ft / 5);
  }
  return SIZE_SQUARES[creature.size] || 1;
}

/**
 * Works out the token changes for a creature.
 *
 * @param {object} creature Parsed creature.
 * @param {object} settings Mod settings.
 * @param {{charId?: string, hp?: number}} [extra] Character to link, and hit points (the creature's own when left out).
 * @returns {object} Token attributes to set.
 */
export function tokenPlan(creature, settings, extra = {}) {
  const changes = {};
  if (extra.charId) {
    changes.represents = extra.charId;
  }
  changes.name = creature.name;
  changes.showname = !!settings.showName;
  const hp = extra.hp ?? creature.hp.hp;
  if (settings.hpBar !== 'none' && typeof hp === 'number') {
    const bar = `bar${settings.hpBar}`;
    changes[`${bar}_value`] = hp;
    changes[`${bar}_max`] = hp;
    changes[`${bar}_link`] = '';
    changes[`showplayers_${bar}`] = !!settings.playersSeeHp;
  }
  if (settings.acBar !== 'none' && settings.acBar !== settings.hpBar) {
    const bar = `bar${settings.acBar}`;
    changes[`${bar}_value`] = creature.ac.ac ?? '';
    changes[`${bar}_max`] = '';
    changes[`${bar}_link`] = '';
    changes[`showplayers_${bar}`] = false;
  }
  if (settings.resize) {
    const px = Math.round(squaresFor(creature) * CELL_PX);
    changes.width = px;
    changes.height = px;
  }
  if (settings.vision) {
    // Updated Dynamic Lighting. 1.32 set light_hassight, which only the old
    // lighting reads; it is set too, for games still on it.
    changes.has_bright_light_vision = true;
    changes.light_hassight = true;
    const range = darkvision(creature);
    if (range > 0) {
      changes.has_night_vision = true;
      changes.night_vision_distance = range;
    }
    if (lowLight(creature)) {
      // Low-light vision sees twice as far by any light: Updated Dynamic
      // Lighting's Light Multiplier at 200%, and the old lighting's at 2.
      changes.light_sensitivity_multiplier = 200;
      changes.light_multiplier = 2;
    }
  }
  return changes;
}

/**
 * Sets a token up for a creature.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} creature Parsed creature.
 * @param {object} settings Mod settings.
 * @param {{charId?: string, hp?: number}} [extra] Character to link, and hit points.
 * @returns {void}
 */
export function setUpToken(token, creature, settings, extra = {}) {
  token.set(tokenPlan(creature, settings, extra));
}
