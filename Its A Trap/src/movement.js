// Movement: when a token on the token layer moves, find the traps it crossed
// (in the order it met them), stop it where the trap says, set the traps off,
// then let the theme passively search for traps it can see.

import { activate } from './activation.js';
import { readConfig } from './config.js';
import { ADD_GRACE_MS, MARKER, SOURCES } from './constants.js';
import { diagnose } from './diagnostics.js';
import { checkPassiveSearch } from './detection.js';
import { getPath, isPath } from './geometry.js';
import { getTrapsOnPage, isDisabled, isTrap } from './traps.js';
import { toNumber } from './utils.js';

/* global TokenCollisions */

const justAdded = new Map();

/**
 * Notes a token that was just dropped on the table, so the drop does not
 * count as a move (3.x did the same).
 *
 * @param {object} token Roll20 graphic.
 * @returns {void}
 */
export function noteAdded(token) {
  justAdded.set(token.id, Date.now());
  setTimeout(() => justAdded.delete(token.id), ADD_GRACE_MS);
}

/**
 * Lists what a moving token can collide with: each trap, or its trigger
 * lines, skipping traps with no trigger and, for a flying token, traps
 * that only catch walkers.
 *
 * @param {object} token Moving token.
 * @returns {{pathOwners: object, targets: object[]}} Targets, and the traps
 *   each trigger line belongs to.
 */
function collisionTargets(token) {
  const flying = !!token.get(`status_${MARKER.FLYING}`);
  const pathOwners = {};
  const targets = [];
  for (const trap of getTrapsOnPage(token.get('_pageid'))) {
    if (flying && !trap.get(`status_${MARKER.FLYING}`)) {
      continue;
    }
    const { config } = readConfig(trap);
    if (config.triggerPaths === 'none') {
      continue;
    }
    if (!Array.isArray(config.triggerPaths)) {
      targets.push(trap);
      continue;
    }
    for (const id of config.triggerPaths) {
      const path = getPath(id);
      if (path) {
        pathOwners[id] = pathOwners[id] || [];
        pathOwners[id].push(trap);
        targets.push(path);
      }
    }
  }
  return { pathOwners, targets };
}

/**
 * Returns the trap collisions for a token's last move, in the order met.
 * Traps with trigger lines collide through their lines.
 *
 * @param {object} token Moving token.
 * @returns {object[]} Collisions {token, other: trap, pt, dist, triggeredByPath}.
 */
export function getTrapCollisions(token) {
  const { pathOwners, targets } = collisionTargets(token);
  if (!targets.length || typeof TokenCollisions === 'undefined') {
    return [];
  }
  const collisions = TokenCollisions.getCollisions(token, targets, { detailed: true }) || [];
  return collisions.flatMap((c) => {
    if (c?.other && isPath(c.other)) {
      return (pathOwners[c.other.id] || []).map((trap) => ({
        token: c.token,
        other: trap,
        pt: c.pt,
        dist: c.dist,
        triggeredByPath: true,
      }));
    }
    return c ? [c] : [];
  });
}

/**
 * Stops a token that set a trap off, at the trap's edge or centre.
 *
 * @param {object} token Moving token.
 * @param {object} trap Trap token.
 * @param {object} config Trap settings.
 * @param {object} collision The collision.
 * @returns {string} Where the trap stops tokens: edge, center or none.
 */
function stopToken(token, trap, config, collision) {
  // 3.x: a trap with a delay never stops the token that set it off.
  const stopAt = toNumber(config.delay) > 0 ? 'none' : config.stopAt || 'center';
  if (config.gmOnly) {
    return stopAt;
  }
  if (stopAt === 'edge' && collision.pt) {
    token.set({ lastmove: '', left: collision.pt[0], top: collision.pt[1] });
  } else if (stopAt === 'center' && !Array.isArray(config.effectShape)) {
    token.set({ lastmove: '', left: trap.get('left'), top: trap.get('top') });
  }
  return stopAt;
}

/**
 * Sets off the traps a token crossed, stopping at the first trap that stops it.
 *
 * @param {object} token Moving token.
 * @returns {string[]} Activation IDs.
 */
function checkActivations(token) {
  const started = [];
  for (const collision of getTrapCollisions(token)) {
    const trap = collision.other;
    if (!trap || isDisabled(trap)) {
      continue;
    }
    const { config } = readConfig(trap);
    if (Array.isArray(config.ignores) && config.ignores.includes(token.id)) {
      continue;
    }
    const stopAt = stopToken(token, trap, config, collision);
    const result = activate(trap, {
      source: SOURCES.MOVEMENT,
      triggerToken: token,
      // 3.x: crossing a trigger line does not by itself make the token a target.
      triggerIsTarget: !collision.triggeredByPath,
    });
    if (result.ok) {
      started.push(result.activationId);
    }
    if (stopAt !== 'none') {
      break;
    }
  }
  return started;
}

/**
 * Handles a token's move.
 *
 * @param {object} token Roll20 graphic.
 * @returns {void}
 */
export function handleMove(token) {
  if (!token || token.get('_subtype') === 'card' || isTrap(token)) {
    return;
  }
  if (justAdded.has(token.id) || token.get('layer') !== 'objects') {
    return;
  }
  try {
    checkActivations(token);
    checkPassiveSearch(token);
  } catch (err) {
    diagnose('diagnostics.error', { error: err?.message || String(err) }, err);
  }
}
