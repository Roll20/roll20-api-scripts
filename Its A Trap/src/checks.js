// Checking a trap: settings that cannot be read, fields with bad values,
// trigger lines and shapes that are missing, on another page, open or not
// filled, linked tokens that no longer exist. TrapMaker shows the problems
// and "!itsatrap check" lists them for a page.

import { parseConfig, validateConfig } from './config.js';
import { describeShape, getPath, isFilled } from './geometry.js';
import { getState } from './state.js';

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
  if (Array.isArray(config.triggerPaths)) {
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
  if (Array.isArray(config.effectShape)) {
    if (!config.effectShape.length) {
      problems.push({ key: 'checks.noAreaShapes' });
    }
    for (const id of config.effectShape) {
      const path = getPath(id);
      if (!path) {
        problems.push({ key: 'checks.areaMissing', vars: { id } });
      } else if (path.get('_pageid') !== pageId) {
        problems.push({ key: 'checks.areaOtherPage', vars: { id } });
      } else if (!isFilled(path)) {
        problems.push({ key: 'checks.areaNotFilled', vars: { id } });
      } else if (!describeShape(path).closed) {
        problems.push({ key: 'checks.areaNotClosed', vars: { id } });
      }
    }
  }
  const tokenLists = [
    ['ignores', 'checks.ignoreMissing'],
    ['tokenModTokens', 'checks.tokenMissing'],
    ['apiTokens', 'checks.tokenMissing'],
  ];
  for (const [field, key] of tokenLists) {
    for (const id of Array.isArray(config[field]) ? config[field] : []) {
      if (!getObj('graphic', id)) {
        problems.push({ key, vars: { id, field } });
      }
    }
  }
  for (const id of config.reveal?.art || []) {
    if (!getObj('graphic', id)) {
      problems.push({ key: 'checks.artMissing', vars: { id } });
    }
  }
  for (const action of Array.isArray(config.scenery) ? config.scenery : []) {
    for (const id of action.tokens || []) {
      if (!getObj('graphic', id)) {
        problems.push({ key: 'checks.sceneryMissing', vars: { id } });
      }
    }
  }
  const chained = Array.isArray(config.triggers)
    ? config.triggers
    : config.triggers
      ? [config.triggers]
      : [];
  for (const ref of chained) {
    const byId = getObj('graphic', ref);
    const byName = findObjs({ _type: 'graphic', _pageid: pageId, name: ref }).length > 0;
    if (!byId && !byName) {
      problems.push({ key: 'checks.chainMissing', vars: { id: ref } });
    }
  }
  if (toNumberish(config.delay) && (config.stopAt || 'center') !== 'none') {
    problems.push({ key: 'checks.delayStops' });
  }
  return problems;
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
