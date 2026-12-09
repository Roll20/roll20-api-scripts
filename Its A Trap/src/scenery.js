// Scenery actions: hide, reveal or turn over chosen map tokens once per
// activation (a sturdy bridge swapped for a rickety one, a pit cover removed).
// How each token looked first is kept, so Re-arm can put back the ones whose
// action opts in to being reset.

import { REVEAL_LAYERS } from './constants.js';
import { diagnose } from './diagnostics.js';
import { getState } from './state.js';
import { cleanImgsrc, toNumber } from './utils.js';

/**
 * Reads a multi-sided token's side images.
 *
 * @param {object} token Roll20 graphic.
 * @returns {string[]} Side image URLs.
 */
export function sidesOf(token) {
  const raw = String(token.get('sides') || '');
  return raw
    ? raw.split('|').map((s) => {
        try {
          return decodeURIComponent(s);
        } catch {
          return s;
        }
      })
    : [];
}

/**
 * Keeps how a token looked before the trap first changed it.
 *
 * @param {string} trapId Trap ID.
 * @param {object} token Roll20 graphic.
 * @returns {void}
 */
function remember(trapId, token) {
  const s = getState();
  s.scenery[trapId] = s.scenery[trapId] || {};
  if (!s.scenery[trapId][token.id]) {
    s.scenery[trapId][token.id] = {
      layer: token.get('layer'),
      currentSide: token.get('currentSide'),
      imgsrc: token.get('imgsrc'),
    };
  }
}

/**
 * Turns a token to one of its sides.
 *
 * @param {object} token Roll20 graphic.
 * @param {number} side Side number, counted from 1.
 * @returns {boolean} True when it was turned.
 */
export function setSide(token, side) {
  const sides = sidesOf(token);
  const index = Math.round(side) - 1;
  if (index < 0 || index >= sides.length) {
    diagnose('diagnostics.noSide', {
      name: token.get('name') || token.id,
      side,
      count: sides.length,
    });
    return false;
  }
  const imgsrc = cleanImgsrc(sides[index]);
  if (!imgsrc) {
    diagnose('diagnostics.marketplaceImage', { name: token.get('name') || token.id });
    return false;
  }
  token.set({ currentSide: index, imgsrc });
  return true;
}

/**
 * Hides, shows or turns one scenery token.
 *
 * @param {object} token Scenery token.
 * @param {object} action {op, layer, side}.
 * @returns {boolean} True when the token changed.
 */
function applySceneryOp(token, action) {
  if (action.op === 'hide') {
    token.set('layer', 'gmlayer');
    return true;
  }
  if (action.op === 'reveal') {
    const layer = REVEAL_LAYERS.includes(action.layer) ? action.layer : 'map';
    token.set('layer', layer);
    if (layer === 'map') {
      toBack(token);
    }
    return true;
  }
  if (action.op === 'side') {
    return !!setSide(token, toNumber(action.side) ?? 1);
  }
  return false;
}

/**
 * Runs one scenery action.
 *
 * @param {object} trap Trap token.
 * @param {object} action {tokens, op, layer, side, reset}.
 * @returns {number} Tokens changed.
 */
export function runScenery(trap, action) {
  let changed = 0;
  for (const id of action.tokens || []) {
    const token = getObj('graphic', id);
    if (!token) {
      diagnose('diagnostics.sceneryMissing', { trap: trap.get('name') || trap.id, id });
      continue;
    }
    remember(trap.id, token);
    if (applySceneryOp(token, action)) {
      changed++;
    }
  }
  return changed;
}

/**
 * Puts back the scenery a trap changed, for the actions that opt in.
 *
 * @param {object} trap Trap token (or a stand-in with an id).
 * @param {object[]} actions The trap's scenery actions.
 * @returns {number} Tokens put back.
 */
export function resetScenery(trap, actions) {
  const s = getState();
  const saved = s.scenery[trap.id] || {};
  const resettable = new Set((actions || []).filter((a) => a.reset).flatMap((a) => a.tokens || []));
  let restored = 0;
  for (const [id, before] of Object.entries(saved)) {
    if (!resettable.has(id)) {
      continue;
    }
    const token = getObj('graphic', id);
    if (token) {
      const changes = { layer: before.layer };
      if (before.imgsrc && before.imgsrc !== token.get('imgsrc')) {
        changes.imgsrc = before.imgsrc;
        changes.currentSide = before.currentSide;
      }
      token.set(changes);
      restored++;
    }
    delete saved[id];
  }
  if (Object.keys(saved).length) {
    s.scenery[trap.id] = saved;
  } else {
    delete s.scenery[trap.id];
  }
  return restored;
}
