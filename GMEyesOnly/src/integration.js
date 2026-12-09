// Other Mods GMEyesOnly works with. Every link is optional: each Mod is
// looked for when it is needed, never required.
//
// - DeathTracker 1.0+: getStatus(token), onStatusChange(fn), check(token),
//   isManagingDeathSaves(); state.ModOwners.deathSaves says which Mod counts
//   death saves (shared with HealthColors 2.5+).
// - TokenMod: ObserveTokenChange, so triggers see moves made by TokenMod.

import { isRecord } from './utils.js';

/**
 * Returns DeathTracker's API when it is installed.
 *
 * @returns {object|null} API.
 */
export function deathTracker() {
  const dt = globalThis.DeathTracker;
  return dt && typeof dt.getStatus === 'function' ? dt : null;
}

/**
 * Returns HealthColors' API when it is installed.
 *
 * @returns {object|null} API.
 */
export function healthColors() {
  return globalThis.HealthColors || null;
}

/**
 * Says which Mod counts death saves: 'DeathTracker', 'HealthColors', 'off',
 * or '' when neither is installed.
 *
 * @returns {string} Owner.
 */
export function deathSaveOwner() {
  const owners = typeof state !== 'undefined' && isRecord(state.ModOwners) ? state.ModOwners : {};
  if (typeof owners.deathSaves === 'string' && owners.deathSaves) {
    return owners.deathSaves;
  }
  if (deathTracker()) {
    return 'DeathTracker';
  }
  return healthColors() ? 'HealthColors' : '';
}

/**
 * Returns a token's DeathTracker status, or null.
 *
 * @param {object|string} token Token or its ID.
 * @returns {string|null} healthy, bloodied, dying, stable, dead, or null.
 */
export function deathStatus(token) {
  const dt = deathTracker();
  if (!dt) {
    return null;
  }
  try {
    return dt.getStatus(token) || null;
  } catch {
    return null;
  }
}

/**
 * Asks DeathTracker to judge a token now (after a death save was written to
 * the sheet: a Mod's own attribute change raises no event for other Mods).
 *
 * @param {object} token Roll20 graphic.
 * @returns {string|null} New status.
 */
export function deathCheck(token) {
  const dt = deathTracker();
  if (!dt || typeof dt.check !== 'function' || !token) {
    return null;
  }
  try {
    return dt.check(token) || null;
  } catch {
    return null;
  }
}

/**
 * Lists the other Mods found, for the status card.
 *
 * @returns {string[]} Names with versions.
 */
export function foundMods() {
  const out = [];
  for (const name of ['DeathTracker', 'HealthColors', 'TokenMod', 'Concentration', 'CRL']) {
    const api = globalThis[name];
    if (api) {
      out.push(api.version ? `${name} ${api.version}` : name);
    }
  }
  return out;
}
