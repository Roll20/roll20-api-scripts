// Revealing traps and putting them back.
//
// 3.x revealed a trap by moving its own token off the GM layer, which also
// switched the trap off. A trap can now have separate artwork: the artwork is
// shown when the trap is spotted or goes off, and the hidden trap token stays
// armed. Every object moved is recorded, so Reset Detection and Re-arm can
// move it back.

import { REVEAL_LAYERS } from './constants.js';
import { readConfig } from './config.js';
import { diagnose } from './diagnostics.js';
import { getPath } from './geometry.js';
import { getState } from './state.js';
import { trapName } from './traps.js';

/**
 * Returns the layer a trap reveals to.
 *
 * @param {object} config Trap settings.
 * @returns {string} 'map' or 'objects'.
 */
export function revealLayerOf(config) {
  const layer = config.reveal?.layer || config.revealLayer;
  return REVEAL_LAYERS.includes(layer) ? layer : 'map';
}

/**
 * Returns the artwork tokens linked to a trap.
 *
 * @param {object} config Trap settings.
 * @returns {string[]} Token IDs.
 */
export function artOf(config) {
  return Array.isArray(config.reveal?.art) ? config.reveal.art : [];
}

/**
 * Moves an object to a layer and records where it was.
 *
 * @param {object} trap Trap token.
 * @param {object} obj Roll20 object.
 * @param {string} layer Layer.
 * @param {string} via 'detect' or 'activate'.
 * @returns {void}
 */
function moveRecorded(trap, obj, layer, via) {
  const s = getState();
  const list = (s.reveals[trap.id] = s.reveals[trap.id] || []);
  if (!list.some((r) => r.id === obj.id)) {
    list.push({ id: obj.id, type: obj.get('_type'), layer: obj.get('layer'), via });
  }
  if (obj.get('layer') !== layer) {
    obj.set('layer', layer);
    if (layer === 'objects') {
      toBack(obj);
    } else {
      toFront(obj);
    }
  }
}

/**
 * Reveals a trap's trigger lines and activation shapes.
 *
 * @param {object} trap Trap token.
 * @param {object} config Trap settings.
 * @param {string} via 'detect' or 'activate'.
 * @returns {void}
 */
export function revealGeometry(trap, config, via) {
  const layer = revealLayerOf(config);
  const groups = [
    ['triggerPaths', 'diagnostics.triggerMissing'],
    ['effectShape', 'diagnostics.areaMissing'],
  ];
  for (const [field, missingKey] of groups) {
    if (!Array.isArray(config[field])) {
      continue;
    }
    for (const id of config[field]) {
      const path = getPath(id);
      if (path) {
        moveRecorded(trap, path, layer, via);
      } else {
        diagnose(missingKey, { trap: trapName(trap), id });
      }
    }
  }
}

/**
 * Reveals a trap: its artwork if it has some (the trap stays armed), or the
 * trap token itself as 3.x did. Trigger lines and shapes are shown too.
 *
 * @param {object} trap Trap token.
 * @param {string} [via='activate'] 'detect' or 'activate'.
 * @returns {void}
 */
export function revealTrap(trap, via = 'activate') {
  const { config } = readConfig(trap);
  const layer = revealLayerOf(config);
  const art = artOf(config);
  if (art.length) {
    for (const id of art) {
      const token = getObj('graphic', id);
      if (token) {
        moveRecorded(trap, token, layer, via);
      } else {
        diagnose('diagnostics.artMissing', { trap: trapName(trap), id });
      }
    }
  } else {
    moveRecorded(trap, trap, layer, via);
  }
  revealGeometry(trap, config, via);
  sendPing(trap.get('left'), trap.get('top'), trap.get('_pageid'));
}

/**
 * Moves back what a trap's reveals moved.
 *
 * @param {string} trapId Trap ID.
 * @param {string|null} via Only undo reveals of this kind, or null for all.
 * @returns {number} Objects moved back.
 */
export function undoReveals(trapId, via) {
  const s = getState();
  const list = s.reveals[trapId] || [];
  const keep = [];
  let moved = 0;
  for (const r of list) {
    if (via && r.via !== via) {
      keep.push(r);
      continue;
    }
    const obj = getObj(r.type, r.id) || (r.type.startsWith('path') ? getPath(r.id) : null);
    if (obj) {
      obj.set('layer', r.layer || 'gmlayer');
      moved++;
    }
  }
  if (keep.length) {
    s.reveals[trapId] = keep;
  } else {
    delete s.reveals[trapId];
  }
  return moved;
}
