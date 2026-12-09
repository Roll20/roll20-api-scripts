// Aiming: where a beam-like layer ends when it has a target instead of a
// fixed or random direction (2.1). A target is a chosen token's centre, a
// random point in a chosen token's area, the nearest player token, or the
// token that last set off one of the effect's triggers.

import { randomPointIn, tokenArea } from './geometry.js';
import { getEffects, getNullAreas } from './state.js';
import { toNumber, toText } from './utils.js';

/** @type {Map<string, string>} Token that last set off a trigger, by effect ID. */
const triggerTokens = new Map();

/**
 * Reads the values the area maths needs from a token.
 *
 * @param {object} token Roll20 graphic.
 * @returns {object} Token values.
 */
export function tokenValues(token) {
  return {
    left: token.get('left'),
    top: token.get('top'),
    width: token.get('width'),
    height: token.get('height'),
    aura1_radius: token.get('aura1_radius'),
    aura1_square: token.get('aura1_square'),
  };
}

/**
 * Reads the values the area maths needs from a page.
 *
 * @param {object} page Roll20 page.
 * @returns {object} Page values.
 */
export function pageValues(page) {
  return {
    width: page.get('width'),
    height: page.get('height'),
    snapping_increment: page.get('snapping_increment'),
    scale_number: page.get('scale_number'),
  };
}

/**
 * Returns true when a token is controlled by a player who is not a GM, or by
 * everyone, directly or through the character it represents.
 *
 * @param {object} token Roll20 graphic.
 * @returns {boolean} True for player tokens.
 */
export function isPlayerToken(token) {
  const controllers = [toText(token.get('controlledby'))];
  const character = token.get('represents') && getObj('character', token.get('represents'));
  if (character) {
    controllers.push(toText(character.get('controlledby')));
  }
  return controllers
    .join(',')
    .split(',')
    .map((id) => id.trim())
    .some((id) => id === 'all' || (id !== '' && !playerIsGM(id)));
}

/**
 * Remembers the token that set off one of an effect's triggers, for layers
 * aimed at the trigger token.
 *
 * @param {string} effectId Effect ID.
 * @param {string|null} tokenId Token ID, or null to forget.
 * @returns {void}
 */
export function setTriggerToken(effectId, tokenId) {
  if (tokenId) {
    triggerTokens.set(effectId, tokenId);
  } else {
    triggerTokens.delete(effectId);
  }
}

/**
 * Returns a token's centre.
 *
 * @param {object} token Roll20 graphic.
 * @returns {{x: number, y: number}} Point in pixels.
 */
function centreOf(token) {
  return { x: toNumber(token.get('left')) || 0, y: toNumber(token.get('top')) || 0 };
}

/**
 * Finds the player token on a page nearest to a point. Effect and no-effect
 * area tokens, and tokens off the token layer, never count.
 *
 * @param {string} pageId Page ID.
 * @param {{x: number, y: number}} from Point.
 * @returns {object|null} Roll20 graphic, or null when there is none.
 */
export function nearestPlayerToken(pageId, from) {
  const effects = getEffects();
  const nulls = getNullAreas();
  let best = null;
  let bestDistance = Infinity;
  for (const token of findObjs({ _type: 'graphic', _pageid: pageId, layer: 'objects' })) {
    if (effects[token.id] || nulls[token.id] || !isPlayerToken(token)) {
      continue;
    }
    const c = centreOf(token);
    const distance = Math.hypot(c.x - from.x, c.y - from.y);
    if (distance < bestDistance) {
      best = token;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Returns the token a target names, when it is on the given page.
 *
 * @param {string} id Token ID.
 * @param {string} pageId Page the effect is on.
 * @returns {object|null} Roll20 graphic.
 */
function tokenOnPage(id, pageId) {
  const token = id ? getObj('graphic', id) : null;
  return token && token.get('_pageid') === pageId ? token : null;
}

/**
 * Works out where a beam aimed at a target ends.
 *
 * @param {object|null} target Layer target.
 * @param {string} effectId Effect ID.
 * @param {string} pageId Page the effect is on.
 * @param {{x: number, y: number}} start Where the beam starts.
 * @param {import('./geometry.js').PageMetrics} metrics Page metrics.
 * @param {() => number} [random=Math.random] Random source.
 * @returns {{x: number, y: number}|null} End point, or null when the target
 *   cannot be found on the page (the layer's direction is used instead).
 */
export function targetPoint(target, effectId, pageId, start, metrics, random = Math.random) {
  if (!target) {
    return null;
  }
  let token;
  switch (target.type) {
    case 'token':
      token = tokenOnPage(target.id, pageId);
      return token ? centreOf(token) : null;
    case 'area':
      token = tokenOnPage(target.id, pageId);
      return token ? randomPointIn(tokenArea(tokenValues(token), metrics), random) : null;
    case 'nearest':
      token = nearestPlayerToken(pageId, start);
      return token ? centreOf(token) : null;
    case 'trigger':
      token = tokenOnPage(triggerTokens.get(effectId), pageId);
      return token ? centreOf(token) : null;
    default:
      return null;
  }
}
