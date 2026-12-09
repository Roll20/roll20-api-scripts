// Checking a trap: settings that cannot be read, fields with bad values,
// trigger lines and shapes that are missing, on another page, open or not
// filled, linked tokens that no longer exist. TrapMaker shows the problems
// and "!itsatrap check" lists them for a page.

import { parseConfig, validateConfig } from './config.js';
import { describeShape, getPath, isFilled } from './geometry.js';
import { getState } from './state.js';
import { asList } from './utils.js';

/**
 * Lists a trap's problems.
 *
 * @param {object} trap Trap token.
 * @returns {object[]} Problems {key, vars}.
 */
export function checkTrap(trap) {
  const problems = [];
  const parsed = parseConfig(trap);
  if (!parsed.ok) {
    problems.push({
      key: getState().lastGood[trap.id] ? 'checks.configFallback' : 'checks.configBroken',
      vars: { detail: parsed.error?.vars?.near ?? '' },
    });
  }
  const config = parsed.ok ? parsed.config : safeLastGood(trap.id);
  for (const field of validateConfig(config)) {
    problems.push({ key: 'checks.badField', vars: { field } });
  }
  const pageId = trap.get('_pageid');
  checkTriggerLines(config, pageId, problems);
  checkAreaShapes(config, pageId, problems);
  checkTokenLinks(config, problems);
  checkChainedTraps(config, pageId, problems);
  if (toNumberish(config.delay) && (config.stopAt || 'center') !== 'none') {
    problems.push({ key: 'checks.delayStops' });
  }
  return problems;
}

/**
 * Checks the trigger lines: each exists and is on the trap's page.
 *
 * @param {object} config Trap settings.
 * @param {string} pageId Trap's page.
 * @param {object[]} problems Problems found.
 */
function checkTriggerLines(config, pageId, problems) {
  if (!Array.isArray(config.triggerPaths)) {
    return;
  }
  if (!config.triggerPaths.length) {
    problems.push({ key: 'checks.noTriggerLines' });
  }
  for (const id of config.triggerPaths) {
    const path = getPath(id);
    if (!path) {
      problems.push({ key: 'checks.triggerMissing', vars: { id } });
    } else if (path.get('_pageid') !== pageId) {
      problems.push({ key: 'checks.triggerOtherPage', vars: { id } });
    }
  }
}

/**
 * Names the first problem with an activation shape, if any.
 *
 * @param {object} path Path, or null.
 * @param {string} pageId Trap's page.
 * @returns {string|null} Problem key.
 */
function areaShapeProblem(path, pageId) {
  if (!path) {
    return 'checks.areaMissing';
  }
  if (path.get('_pageid') !== pageId) {
    return 'checks.areaOtherPage';
  }
  if (!isFilled(path)) {
    return 'checks.areaNotFilled';
  }
  return describeShape(path).closed ? null : 'checks.areaNotClosed';
}

/**
 * Checks the activation shapes: each exists, is on the trap's page, and is
 * filled and closed.
 *
 * @param {object} config Trap settings.
 * @param {string} pageId Trap's page.
 * @param {object[]} problems Problems found.
 */
function checkAreaShapes(config, pageId, problems) {
  if (!Array.isArray(config.effectShape)) {
    return;
  }
  if (!config.effectShape.length) {
    problems.push({ key: 'checks.noAreaShapes' });
  }
  for (const id of config.effectShape) {
    const key = areaShapeProblem(getPath(id), pageId);
    if (key) {
      problems.push({ key, vars: { id } });
    }
  }
}

/**
 * Checks that the tokens the trap names (ignored tokens, action targets,
 * reveal artwork and scenery) still exist.
 *
 * @param {object} config Trap settings.
 * @param {object[]} problems Problems found.
 */
function checkTokenLinks(config, problems) {
  const missing = (ids) => asList(ids).filter((id) => !getObj('graphic', id));
  const tokenLists = [
    ['ignores', 'checks.ignoreMissing'],
    ['tokenModTokens', 'checks.tokenMissing'],
    ['apiTokens', 'checks.tokenMissing'],
  ];
  for (const [field, key] of tokenLists) {
    if (Array.isArray(config[field])) {
      for (const id of missing(config[field])) {
        problems.push({ key, vars: { id, field } });
      }
    }
  }
  for (const id of missing(config.reveal?.art)) {
    problems.push({ key: 'checks.artMissing', vars: { id } });
  }
  for (const action of Array.isArray(config.scenery) ? config.scenery : []) {
    for (const id of missing(action.tokens)) {
      problems.push({ key: 'checks.sceneryMissing', vars: { id } });
    }
  }
}

/**
 * Checks that each chained trap exists, by ID or by name on the trap's page.
 *
 * @param {object} config Trap settings.
 * @param {string} pageId Trap's page.
 * @param {object[]} problems Problems found.
 */
function checkChainedTraps(config, pageId, problems) {
  for (const ref of asList(config.triggers)) {
    const byId = getObj('graphic', ref);
    const byName = findObjs({ _type: 'graphic', _pageid: pageId, name: ref }).length > 0;
    if (!byId && !byName) {
      problems.push({ key: 'checks.chainMissing', vars: { id: ref } });
    }
  }
}

/**
 * Reads the last good settings for a trap.
 *
 * @param {string} trapId Trap ID.
 * @returns {object} Settings or {}.
 */
function safeLastGood(trapId) {
  try {
    return JSON.parse(getState().lastGood[trapId] || '{}');
  } catch {
    return {};
  }
}

/**
 * Returns true when a value is a positive number.
 *
 * @param {*} v Value.
 * @returns {boolean} True when positive.
 */
function toNumberish(v) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0;
}
