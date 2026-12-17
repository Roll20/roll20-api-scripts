import { SCRIPT_NAME } from './constants.js';
import { handleToken } from './health.js';
import { deathTrackerInstalled, getOwner } from './owners.js';

// Tokens recently handled via change:attribute — suppresses duplicate FX in change:graphic and TokenMod observers.
const recentAttrFires = new Set();

/** How long after an attribute-driven HP change its token's change:graphic plays no FX. */
const ATTR_FIRE_WINDOW_MS = 250;

/**
 * Marks a token as just handled through change:attribute, so a change:graphic or
 * TokenMod/SmartAoE event for it in the next 250 ms is treated as a refresh (no FX).
 *
 * @param {string} tokenId - Roll20 token id.
 */
export function markAttrFire(tokenId) {
  recentAttrFires.add(tokenId);
  setTimeout(() => recentAttrFires.delete(tokenId), ATTR_FIRE_WINDOW_MS);
}
/**
 * Shared token-change wrapper used by both Roll20 change:graphic and TokenMod.
 * This keeps FX suppression consistent when a linked HP attribute update has
 * already been processed through the attribute listener.
 *
 * @param {object} obj - Roll20 token graphic object.
 * @param {object} prev - Previous token snapshot.
 */
export function handleTokenChange(obj, prev) {
  handleToken(obj, prev, recentAttrFires.has(obj.id) ? 'YES' : undefined);
}
/**
 * Mod scripts whose token changes HealthColors observes. Roll20 does not fire
 * change:graphic for changes made by another script, so without these hooks HP set by
 * `!token-mod` or SmartAoE damage would not re-colour the token. Both expose
 * `ObserveTokenChange(handler)` and call handler(token, prev) after changing a token.
 *
 * @returns {{name: string, api: object|undefined}[]} Integration name and its API object, if installed.
 */
export function getTokenObserverScripts() {
  return [
    { name: 'TokenMod', api: typeof TokenMod === 'undefined' ? undefined : TokenMod },
    { name: 'SmartAoE', api: typeof SmartAoE === 'undefined' ? undefined : SmartAoE },
  ];
}
/**
 * Returns true when the named observer script is installed and offers ObserveTokenChange.
 *
 * @param {string} name - 'TokenMod' or 'SmartAoE'.
 * @returns {boolean} Whether HealthColors can observe it.
 */
export function isObserverScriptAvailable(name) {
  const entry = getTokenObserverScripts().find((e) => e.name === name);
  return typeof entry?.api?.ObserveTokenChange === 'function';
}
let tokenObserversRegistered = false;
/**
 * Registers handleTokenChange with every installed observer script. Runs once per
 * sandbox start: checkInstall also runs after `!aura reset`, and registering again would
 * process (and play FX for) every change twice.
 */
export function registerTokenObservers() {
  if (tokenObserversRegistered) return;
  tokenObserversRegistered = true;
  const hooked = getTokenObserverScripts()
    .filter(({ name }) => isObserverScriptAvailable(name))
    .map(({ name, api }) => {
      api.ObserveTokenChange(handleTokenChange);
      return name;
    });
  if (hooked.length) log(`${SCRIPT_NAME}: observing token changes from ${hooked.join(', ')}`);
  if (deathTrackerInstalled())
    log(
      `${SCRIPT_NAME}: DeathTracker is installed. Death saves: ${getOwner('deathSaves')}, colours: ${getOwner('colours')}, effects: ${getOwner('effects')}`,
    );
  getSmartAoeZeroHpMarkers();
}
// SmartAoE 0 HP marker tags seen this session. Remembered after an AoE is deleted, so a
// later "apply damage" click from that AoE's chat card is still recognised.
export const knownSmartAoeZeroHpMarkers = new Set();
/**
 * Collects the 0 HP marker tags configured on SmartAoE AoEs (`zeroHPmarker`, stored per
 * AoE in `state.SmartAoE.links`), adding them to the session-wide set.
 *
 * @returns {Set<string>} Every SmartAoE 0 HP marker tag known this session.
 */
export function getSmartAoeZeroHpMarkers() {
  const addTags = (markerString) =>
    String(markerString || '')
      .split(',')
      .map((tag) => tag.trim().replace(/@\d+$/, ''))
      .filter(Boolean)
      .forEach((tag) => knownSmartAoeZeroHpMarkers.add(tag));
  // SmartAoE 1.0.0+ reports every 0 HP marker it has used this session, including --instant AoEs,
  // which are deleted before their damage is applied.
  if (typeof SmartAoE !== 'undefined' && typeof SmartAoE.ZeroHPMarkers === 'function') {
    try {
      SmartAoE.ZeroHPMarkers().forEach(addTags);
    } catch (err) {
      log(`${SCRIPT_NAME}: SmartAoE.ZeroHPMarkers() failed: ${err?.message || err}`);
    }
  }
  // Older SmartAoE versions: read the AoEs saved in SmartAoE's state.
  const links = state?.SmartAoE?.links;
  if (Array.isArray(links)) links.forEach((link) => addTags(link?.zeroHPmarker));
  return knownSmartAoeZeroHpMarkers;
}
/**
 * Returns the SmartAoE 0 HP marker on a token, if any. SmartAoE adds that marker just
 * before it lowers the HP bar, so it is already present when HealthColors sees 0 HP.
 * When it is there, HealthColors leaves the 0 HP marker to SmartAoE and adds none itself.
 *
 * @param {object} obj - Roll20 token graphic object.
 * @returns {string|null} The matching marker tag, or null.
 */
export function getSmartAoeZeroHpMarkerOn(obj) {
  if (!isObserverScriptAvailable('SmartAoE')) return null;
  const known = getSmartAoeZeroHpMarkers();
  if (!known.size) return null;
  const tags = String(obj.get('statusmarkers') || '')
    .split(',')
    .map((tag) => tag.trim().replace(/@\d+$/, ''))
    .filter(Boolean);
  return tags.find((tag) => known.has(tag)) || null;
}
