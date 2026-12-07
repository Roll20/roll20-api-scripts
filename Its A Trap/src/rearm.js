// Re-arm: put a trap back as it was before it went off, so it can go off
// again. Moves back what the activation revealed, switches back on a trap
// that the Mod switched off for its delay, and optionally puts back scenery
// whose actions opt in. A one-shot trap whose token was deleted can be made
// again from the copy kept when it was deleted.

import { readConfig } from './config.js';
import { MARKER } from './constants.js';
import { resetDetection } from './detection.js';
import { undoReveals } from './reveal.js';
import { resetScenery } from './scenery.js';
import { getState } from './state.js';

/**
 * Re-arms a trap.
 *
 * @param {object|string} trapOrId Trap token or ID.
 * @param {object} [options] Options.
 * @param {boolean} [options.scenery=true] Put back opted-in scenery.
 * @param {boolean} [options.detection=false] Also reset detection.
 * @returns {object} What was done: {ok, reason?, moved, enabled, scenery, detection, stillDisabled, deleted?}.
 */
export function rearm(trapOrId, { scenery = true, detection = false } = {}) {
  const id = typeof trapOrId === 'string' ? trapOrId : trapOrId?.id;
  const trap = typeof trapOrId === 'string' ? getObj('graphic', trapOrId) : trapOrId;
  const s = getState();
  if (!trap) {
    const copy = s.deleted[id];
    return { ok: false, reason: copy ? 'deleted' : 'notFound', deleted: copy || null };
  }
  const { config } = readConfig(trap);
  const moved = undoReveals(trap.id, 'activate');
  if (trap.get('layer') !== 'gmlayer') {
    trap.set('layer', 'gmlayer');
  }
  let enabled = false;
  if (s.disarmed[trap.id]) {
    trap.set(`status_${MARKER.DISABLED}`, false);
    delete s.disarmed[trap.id];
    enabled = true;
  }
  const sceneryCount = scenery ? resetScenery(trap, config.scenery) : 0;
  const detectionResult = detection ? resetDetection(trap) : null;
  return {
    ok: true,
    moved,
    enabled,
    scenery: sceneryCount,
    detection: detectionResult,
    stillDisabled: !!trap.get(`status_${MARKER.DISABLED}`),
  };
}

/**
 * Makes a deleted one-shot trap again from the copy kept when it went off.
 * The new token has a new ID: chained traps and links that named the old ID
 * need setting again.
 *
 * @param {string} oldId The deleted trap's ID.
 * @returns {{ok: boolean, trap?: object, reason?: string}} Result.
 */
export function recreate(oldId) {
  const s = getState();
  const copy = s.deleted[oldId];
  if (!copy) {
    return { ok: false, reason: 'noCopy' };
  }
  const { pageid, deletedAt, ...props } = copy;
  let trap = null;
  try {
    trap = createObj('graphic', { ...props, _pageid: pageid, pageid, layer: 'gmlayer' });
  } catch {
    trap = null;
  }
  if (!trap) {
    return { ok: false, reason: 'createFailed' };
  }
  delete s.deleted[oldId];
  s.lastGood[trap.id] = s.lastGood[oldId];
  delete s.lastGood[oldId];
  for (const key of ['scenery', 'reveals', 'indicators', 'noticedTraps']) {
    if (s[key][oldId] !== undefined) {
      s[key][trap.id] = s[key][oldId];
      delete s[key][oldId];
    }
  }
  return { ok: true, trap };
}
