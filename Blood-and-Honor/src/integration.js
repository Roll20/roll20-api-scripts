// Other Mods: DeathTracker and HealthColors (read-only: which bar holds hit
// points, what counts as Bloodied, when a token is dead), and the Mods that
// tell observers about the token changes they make.

import { isRecord, toNumber } from './utils.js';

// Mods that offer ObserveTokenChange(fn) and call fn(token, prev) after they
// change a token. Roll20 raises no event for changes made by a Mod.
const OBSERVED_MODS = ['TokenMod', 'SmartAoE'];

/**
 * Returns another Mod's public object. Most Mods declare theirs with `const`
 * at the top of their script, which makes a name every script can see but no
 * property of globalThis, so each is looked up by its own name. A Mod that
 * loads after this one cannot be read until it has started (hence the catch).
 *
 * @param {string} name Global name.
 * @returns {object|null} The object, or null when the Mod is not installed.
 */
function modObject(name) {
  let obj = null;
  try {
    switch (name) {
      case 'DeathTracker':
        obj = typeof DeathTracker !== 'undefined' ? DeathTracker : null;
        break;
      case 'HealthColors':
        obj = typeof HealthColors !== 'undefined' ? HealthColors : null;
        break;
      case 'TokenMod':
        obj = typeof TokenMod !== 'undefined' ? TokenMod : null;
        break;
      case 'SmartAoE':
        obj = typeof SmartAoE !== 'undefined' ? SmartAoE : null;
        break;
      case 'AlterBars':
        obj = typeof AlterBars !== 'undefined' ? AlterBars : null;
        break;
      default:
        obj = null;
    }
  } catch {
    obj = null;
  }
  return obj && (typeof obj === 'object' || typeof obj === 'function') ? obj : null;
}

/**
 * Says whether DeathTracker 1.0 or later is installed (the version with
 * status listeners).
 *
 * @returns {boolean} True when it is.
 */
export function deathTrackerInstalled() {
  return typeof modObject('DeathTracker')?.onStatusChange === 'function';
}

/**
 * Says whether HealthColors is installed.
 *
 * @returns {boolean} True when it is.
 */
export function healthColorsInstalled() {
  return !!modObject('HealthColors');
}

/**
 * Reads DeathTracker's settings.
 *
 * @returns {object|null} Settings, or null when DeathTracker is not installed.
 */
function deathTrackerSettings() {
  if (!deathTrackerInstalled() || typeof state === 'undefined') {
    return null;
  }
  const s = state.DeathTracker;
  return isRecord(s) && isRecord(s.settings) ? s.settings : null;
}

/**
 * Finds the hit point bar another Mod uses: DeathTracker's first, then
 * HealthColors'.
 *
 * @returns {{bar: number, from: string}|null} Bar number and the Mod it came from.
 */
export function sharedHpBar() {
  const dt = toNumber(deathTrackerSettings()?.hpBar);
  if (dt !== null && [1, 2, 3].includes(dt)) {
    return { bar: dt, from: 'DeathTracker' };
  }
  if (healthColorsInstalled() && typeof state !== 'undefined' && isRecord(state.HealthColors)) {
    const m = /^bar([123])$/.exec(String(state.HealthColors.auraBar || ''));
    if (m) {
      return { bar: Number(m[1]), from: 'HealthColors' };
    }
  }
  return null;
}

/**
 * Reads DeathTracker's Bloodied threshold.
 *
 * @returns {number|null} Percentage of maximum hit points, or null when unknown or off.
 */
export function deathTrackerBloodied() {
  const n = toNumber(deathTrackerSettings()?.bloodiedPercent);
  return n !== null && n > 0 && n <= 100 ? n : null;
}

/**
 * Asks DeathTracker to tell us when a token's status changes.
 *
 * @param {(change: {token: object, status: string, previous: string|null}) => void} fn Listener.
 * @returns {boolean} True when DeathTracker took it.
 */
export function listenToDeathTracker(fn) {
  if (!deathTrackerInstalled()) {
    return false;
  }
  modObject('DeathTracker').onStatusChange(fn);
  return true;
}

/**
 * Registers a token-change handler with every installed Mod that reports its
 * own changes.
 *
 * @param {(token: object, prev: object) => void} fn Handler.
 * @returns {string[]} Names of the Mods found.
 */
export function observeOtherMods(fn) {
  const found = [];
  for (const name of OBSERVED_MODS) {
    const mod = modObject(name);
    if (typeof mod?.ObserveTokenChange === 'function') {
      mod.ObserveTokenChange(fn);
      found.push(name);
    }
  }
  return found;
}

/**
 * Lists the Mods we work with that are installed.
 *
 * @returns {string[]} Names.
 */
export function modsFound() {
  const found = [];
  if (deathTrackerInstalled()) {
    found.push('DeathTracker');
  }
  if (healthColorsInstalled()) {
    found.push('HealthColors');
  }
  for (const name of [...OBSERVED_MODS, 'AlterBars']) {
    if (modObject(name)) {
      found.push(name);
    }
  }
  return found;
}
