import { gmWhisper } from './chat.js';
import { SCRIPT_NAME } from './constants.js';
import { installHandout } from './handout.js';
import { handleToken } from './health.js';
import { deepClone } from './utils.js';

// HealthColors and DeathTracker 1.0+ can both do three things: death saves with the dying,
// stable and dead markers; colouring tokens by health; and hurt/heal effects. Each is done
// by one of them or by neither. The choice lives in state.ModOwners, which DeathTracker
// reads and writes too, so changing it in either Mod's settings changes it for both.

/** Areas both Mods can handle, with the words accepted for them in `!aura owner`. */
export const OWNER_AREAS = {
  deathSaves: { words: ['deathsaves', 'saves', 'markers'], label: 'Death saves &amp; 0 HP markers' },
  colours: { words: ['colours', 'colors', 'colour', 'color', 'tint', 'aura'], label: 'Health colours' },
  effects: { words: ['effects', 'fx'], label: 'Hurt &amp; heal effects' },
};
/** Who can handle an area: one of the two Mods, or 'off' for neither. */
export const OWNERS = ['HealthColors', 'DeathTracker', 'off'];
/**
 * Returns true when DeathTracker 1.0 or later is installed (0.1 has no isManagingDeathSaves
 * and knows nothing of the shared choice).
 *
 * @returns {boolean} Whether DeathTracker 1.0+ is installed.
 */
export function deathTrackerInstalled() {
  return (
    typeof DeathTracker !== 'undefined' && !!DeathTracker && typeof DeathTracker.isManagingDeathSaves === 'function'
  );
}
/**
 * Who handles an area until the GM chooses: with DeathTracker installed it does death saves
 * and HealthColors the colours and effects; otherwise HealthColors does them all.
 * DeathTracker works this out the same way.
 *
 * @param {string} area - Key of OWNER_AREAS.
 * @returns {string} One of OWNERS.
 */
export function defaultOwner(area) {
  if (!deathTrackerInstalled()) return 'HealthColors';
  return area === 'deathSaves' ? 'DeathTracker' : 'HealthColors';
}
/**
 * Who handles an area now.
 *
 * @param {string} area - Key of OWNER_AREAS.
 * @returns {string} One of OWNERS.
 */
export function getOwner(area) {
  const chosen = state.ModOwners && typeof state.ModOwners === 'object' ? state.ModOwners[area] : undefined;
  return OWNERS.includes(chosen) ? chosen : defaultOwner(area);
}
/**
 * Returns true when HealthColors handles an area.
 *
 * @param {string} area - Key of OWNER_AREAS.
 * @returns {boolean} Whether HealthColors does it.
 */
export function ownsArea(area) {
  return getOwner(area) === 'HealthColors';
}
/**
 * Describes who handles an area for menus: the Mod's name, "Off", or the name marked
 * "(not installed)" when DeathTracker is chosen but missing.
 *
 * @param {string} area - Key of OWNER_AREAS.
 * @returns {string} Label.
 */
export function describeOwner(area) {
  const owner = getOwner(area);
  if (owner === 'off') return 'Off';
  if (owner === 'DeathTracker' && !deathTrackerInstalled()) return 'DeathTracker (not installed)';
  return owner;
}
/**
 * Brings every token up to date after the shared choice changed (no chat messages), and
 * the help handout with it. DeathTracker calls this through the public API.
 */
export function ownersChanged() {
  const workQueue = findObjs({ type: 'graphic', subtype: 'token', layer: 'objects' });
  const drainQueue = () => {
    const token = workQueue.shift();
    if (!token) return;
    handleToken(token, deepClone(token), 'YES');
    setTimeout(drainQueue, 0);
  };
  drainQueue();
  installHandout();
}
/**
 * `!aura owner <area> <HealthColors|DeathTracker|off>`: chooses who handles an area, for
 * both Mods, then refreshes HealthColors' tokens and asks DeathTracker to refresh its own.
 *
 * @param {string[]} parts - Command parts.
 * @returns {boolean} True when the choice changed.
 */
export function setOwnerFromChat(parts) {
  const word = String(parts[2] || '').toLowerCase();
  const area = Object.keys(OWNER_AREAS).find((key) => OWNER_AREAS[key].words.includes(word));
  const value = String(parts[3] || '').toLowerCase();
  const owner = ['none', 'disabled', 'disable', 'no'].includes(value)
    ? 'off'
    : OWNERS.find((o) => o.toLowerCase() === value);
  if (!area || !owner) {
    gmWhisper('Use !aura owner &lt;deathsaves|colours|effects&gt; &lt;HealthColors|DeathTracker|off&gt;.');
    return false;
  }
  if (!state.ModOwners || typeof state.ModOwners !== 'object') state.ModOwners = {};
  state.ModOwners[area] = owner;
  ownersChanged();
  if (deathTrackerInstalled() && typeof DeathTracker.ownersChanged === 'function') {
    try {
      DeathTracker.ownersChanged();
    } catch (e) {
      log(`${SCRIPT_NAME}: DeathTracker could not refresh: ${e?.message || e}`);
    }
  }
  return true;
}
/**
 * Returns true when HealthColors' own Death Save Integration should run: it is switched on
 * and HealthColors is chosen to handle death saves.
 *
 * @param {object} [s] - HealthColors state.
 * @returns {boolean} Whether to track death saves here.
 */
export function deathSavesActive(s = state.HealthColors) {
  return !!s?.deathSavesOn && ownsArea('deathSaves');
}
