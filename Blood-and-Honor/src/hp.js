// Hit points from the bar the GM chose (or, on "auto", the bar DeathTracker
// or HealthColors uses). A blank value, or a blank or zero maximum, means the
// token's hit points are not tracked and it never bleeds.

import { sharedHpBar } from './integration.js';
import { getSettings } from './state.js';
import { toNumber, toText } from './utils.js';

/**
 * @typedef {object} HitPoints
 * @property {number|null} value Current hit points, or null when the bar is empty or not a number.
 * @property {number|null} max Maximum, or null when blank, zero or not a number.
 */

/**
 * Returns the hit point bar in use and where the choice came from.
 *
 * @returns {{bar: number, from: string}} Bar number (1 to 3) and 'setting', 'default' or a Mod's name.
 */
export function hpBarSource() {
  const setting = getSettings().hpBar;
  if (setting !== 'auto') {
    return { bar: setting, from: 'setting' };
  }
  return sharedHpBar() || { bar: 1, from: 'default' };
}

/**
 * Returns the hit point bar in use.
 *
 * @returns {number} Bar number (1 to 3).
 */
export function hpBar() {
  return hpBarSource().bar;
}

/**
 * Reads the maximum of the attribute a bar is linked to. Legacy sheets link by
 * attribute ID; the 2024 sheet links by name.
 *
 * @param {object} token Roll20 graphic.
 * @param {string} link Bar link.
 * @returns {number|null} Maximum.
 */
function linkedMax(token, link) {
  const byId = getObj('attribute', link);
  if (byId) {
    return toNumber(byId.get('max'));
  }
  const characterId = toText(token.get('represents'));
  if (!characterId) {
    return null;
  }
  const [attr] = findObjs({ _type: 'attribute', _characterid: characterId, name: link });
  return attr ? toNumber(attr.get('max')) : null;
}

/**
 * Reads a token's hit points.
 *
 * @param {object} token Roll20 graphic.
 * @param {number} [bar] Bar number; the bar in use when left out.
 * @returns {HitPoints} Hit points.
 */
export function readHp(token, bar = hpBar()) {
  const value = toNumber(token.get(`bar${bar}_value`));
  let max = toNumber(token.get(`bar${bar}_max`));
  if (max === null || max <= 0) {
    const link = toText(token.get(`bar${bar}_link`));
    max = link ? linkedMax(token, link) : null;
  }
  return { value, max: max !== null && max > 0 ? max : null };
}

/**
 * Returns the bar value a change event saw before, as a number.
 *
 * @param {object|null} prev Previous attributes from a change event.
 * @param {number} [bar] Bar number; the bar in use when left out.
 * @returns {number|null} Previous hit points.
 */
export function previousHp(prev, bar = hpBar()) {
  return prev ? toNumber(prev[`bar${bar}_value`]) : null;
}
