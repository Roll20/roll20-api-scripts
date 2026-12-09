// Passive detection: characters spotting traps as they move, the circle drawn
// round a spotted trap, and Reset Detection, which lets the same character
// spot the trap again.

import { readConfig } from './config.js';
import { diagnose } from './diagnostics.js';
import { filterInSight, getPath, searchDistance } from './geometry.js';
import { getTheme } from './registry.js';
import { revealGeometry, revealTrap, undoReveals } from './reveal.js';
import { broadcastAsAnnouncer } from './announce.js';
import { getSettings, getState } from './state.js';
import { getTrapsOnPage } from './traps.js';
import { toNumber } from './utils.js';

/**
 * Returns true when a trap has been spotted.
 *
 * @param {string} trapId Trap ID.
 * @returns {boolean} True when spotted.
 */
export function isNoticed(trapId) {
  return !!getState().noticedTraps[trapId];
}

/**
 * Draws the mark round a spotted trap and shows its trigger and area.
 *
 * @param {object} trap Trap token.
 * @param {object} config Trap settings.
 * @returns {void}
 */
function markTrap(trap, config) {
  const settings = getSettings();
  const pageId = trap.get('_pageid');
  const x = Number(trap.get('left'));
  const y = Number(trap.get('top'));
  if (settings.indicator === 'circle' && typeof PathMath !== 'undefined') {
    try {
      const circle = new PathMath.Circle([x, y, 1], Number(trap.get('width')) / 2);
      const drawn = circle.render(pageId, 'objects', {
        stroke: settings.indicatorColour,
        stroke_width: 5,
      });
      if (drawn?.id) {
        const s = getState();
        s.indicators[trap.id] = [...(s.indicators[trap.id] || []), drawn.id];
      }
    } catch (err) {
      diagnose('diagnostics.indicatorFailed', { error: err?.message || String(err) }, err);
    }
  }
  revealGeometry(trap, config, 'detect');
  if (settings.indicator !== 'none') {
    sendPing(x, y, pageId);
  }
}

/**
 * Marks a trap as spotted (3.x's ItsATrap.noticeTrap, called by themes).
 *
 * @param {object} trap Trap token.
 * @param {string} noticeMessage HTML announced to everyone.
 * @returns {boolean} True when the trap had not been spotted before.
 */
export function noticeTrap(trap, noticeMessage) {
  const s = getState();
  if (s.noticedTraps[trap.id]) {
    return false;
  }
  s.noticedTraps[trap.id] = true;
  if (noticeMessage) {
    broadcastAsAnnouncer(noticeMessage);
  }
  const { config } = readConfig(trap);
  if (config.revealWhenSpotted || config.reveal?.onDetect) {
    revealTrap(trap, 'detect');
  } else {
    markTrap(trap, config);
  }
  return true;
}

/**
 * Clears a trap's spotted mark: the stored notice, the circle and what the
 * detection revealed. The same character can then spot it again.
 *
 * @param {object|string} trap Trap token or ID.
 * @returns {{indicators: number, moved: number, wasNoticed: boolean}} What was cleared.
 */
export function resetDetection(trap) {
  const id = typeof trap === 'string' ? trap : trap.id;
  const s = getState();
  const wasNoticed = !!s.noticedTraps[id];
  delete s.noticedTraps[id];
  let indicators = 0;
  for (const pathId of s.indicators[id] || []) {
    const path = getPath(pathId);
    if (path) {
      path.remove();
      indicators++;
    }
  }
  delete s.indicators[id];
  const moved = undoReveals(id, 'detect');
  return { indicators, moved, wasNoticed };
}

/**
 * Returns how far a token is from a trap or the nearest of its trigger lines.
 *
 * @param {object} token Moving token.
 * @param {object} trap Trap token.
 * @param {object} config Trap settings.
 * @returns {number} Distance.
 */
function nearestDistance(token, trap, config) {
  let dist = searchDistance(token, trap);
  if (Array.isArray(config.triggerPaths)) {
    for (const path of config.triggerPaths.map((id) => getPath(id)).filter(Boolean)) {
      dist = Math.min(dist, searchDistance(token, path));
    }
  }
  return dist;
}

/**
 * Runs the theme's passive search, reporting its errors, thrown or rejected.
 *
 * @param {object} theme Trap theme.
 * @param {object} trap Trap token.
 * @param {object} token Searching token.
 * @returns {void}
 */
function themePassiveSearch(theme, trap, token) {
  const report = (err) =>
    diagnose(
      'diagnostics.themeFailed',
      { theme: theme.name, error: err?.message || String(err) },
      err
    );
  try {
    const result = theme.passiveSearch(trap, token);
    if (typeof result?.catch === 'function') {
      result.catch(report);
    }
  } catch (err) {
    report(err);
  }
}

/**
 * Lets the theme passively search for the traps a token can see and is near.
 *
 * @param {object} token Moving token.
 * @returns {void}
 */
export function checkPassiveSearch(token) {
  const theme = getTheme();
  if (!theme || typeof theme.passiveSearch !== 'function') {
    return;
  }
  const traps = getTrapsOnPage(token.get('_pageid')).filter((trap) => !isNoticed(trap.id));
  for (const trap of filterInSight(token, traps)) {
    const { config } = readConfig(trap);
    const limit = toNumber(trap.get('aura2_radius')) || toNumber(config.searchDist);
    if (!limit || nearestDistance(token, trap, config) < limit) {
      themePassiveSearch(theme, trap, token);
    }
  }
}
