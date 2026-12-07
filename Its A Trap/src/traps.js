// Finding traps. A trap is a graphic with the cobweb marker; it is armed while
// it sits on the GM layer, as in 3.x.

import { MARKER } from './constants.js';

/**
 * Returns true when a graphic is set up as a trap.
 *
 * @param {object} token Roll20 graphic.
 * @returns {boolean} True for traps.
 */
export function isTrap(token) {
  return !!token && token.get('_type') === 'graphic' && !!token.get(`status_${MARKER.TRAP}`);
}

/**
 * Returns true when a trap is switched off.
 *
 * @param {object} trap Trap token.
 * @returns {boolean} True when disabled.
 */
export function isDisabled(trap) {
  return !!trap.get(`status_${MARKER.DISABLED}`);
}

/**
 * Returns true when a trap can be set off by movement: on the GM layer and on.
 *
 * @param {object} trap Trap token.
 * @returns {boolean} True when armed.
 */
export function isArmed(trap) {
  return isTrap(trap) && trap.get('layer') === 'gmlayer' && !isDisabled(trap);
}

/**
 * Returns the armed and disabled traps on a page's GM layer (3.x's list).
 *
 * @param {string} pageId Page ID.
 * @returns {object[]} Trap tokens.
 */
export function getTrapsOnPage(pageId) {
  return findObjs({
    _pageid: pageId,
    _type: 'graphic',
    [`status_${MARKER.TRAP}`]: true,
    layer: 'gmlayer',
  });
}

/**
 * Returns every trap on a page, on any layer.
 *
 * @param {string} pageId Page ID.
 * @returns {object[]} Trap tokens.
 */
export function getAllTrapsOnPage(pageId) {
  return findObjs({ _pageid: pageId, _type: 'graphic' }).filter(isTrap);
}

/**
 * Finds a trap by token ID, or by name on a page.
 *
 * @param {string} idOrName Token ID or trap name.
 * @param {string} [pageId] Page to search by name.
 * @returns {object|null} Trap token.
 */
export function findTrap(idOrName, pageId) {
  if (!idOrName) {
    return null;
  }
  const byId = getObj('graphic', idOrName);
  if (byId) {
    return byId;
  }
  const named = findObjs({ _type: 'graphic', name: idOrName }).filter(
    (g) => isTrap(g) && (!pageId || g.get('_pageid') === pageId)
  );
  return named[0] || null;
}

/**
 * Returns a trap's display name.
 *
 * @param {object} trap Trap token.
 * @returns {string} Name.
 */
export function trapName(trap) {
  return String(trap?.get('name') || '').trim() || trap?.id || '?';
}
