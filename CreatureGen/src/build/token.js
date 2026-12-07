// Setting up a creature's token: name, bars, size and vision.

import { CELL_PX, SIZE_SQUARES } from '../constants.js';
import { darkvision } from './fields.js';

/**
 * Reads a Space in feet: "10 ft.", "2-1/2 ft.", "1/2 ft.".
 *
 * @param {string} space Space text.
 * @returns {number} Feet, 0 when there is none.
 */
export function spaceFeet(space) {
  const m = /(\d+)?(?:\s*-?\s*(\d+)\/(\d+))?\s*(?:ft|feet|')/i.exec(String(space || ''));
  if (!m || (!m[1] && !m[2])) {
    return 0;
  }
  return (m[1] ? Number(m[1]) : 0) + (m[2] ? Number(m[2]) / Number(m[3]) : 0);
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
