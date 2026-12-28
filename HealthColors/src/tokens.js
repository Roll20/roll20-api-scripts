import { DEFAULTS } from './defaults.js';
import { hasSquareAura1, isAutoShape, normalizeShape, resolveAura1Shape, withAuraOpacity } from './shapes.js';

/**
 * Clears the health indicator HealthColors draws: the tint in tint mode, Aura 1 in aura mode.
 * Used for dead tokens or when the script/aura is disabled for a type. The other one is left
 * alone, so a tint set by the GM or another Mod (such as a TokenMod trigger from Condition
 * Tracker) survives in aura mode.
 *
 * @param {object} obj - Roll20 token graphic object.
 */
export function clearAuras(obj) {
  if (state.HealthColors.auraTint) obj.set({ tint_color: 'transparent' });
  else obj.set({ aura1_color: 'transparent', aura1_radius: 0 });
}
/**
 * Applies a health color to a token via aura or tint depending on configuration.
 * When in tint mode, sets tint_color. When in aura mode, sets the Aura 1 radius, colour
 * (with the configured opacity), shape (unless Keep) and player-edit lock.
 * Roll20 measures aura1_radius from the token edge, so sizeSet maps directly.
 *
 * @param {object} obj         - Roll20 token object.
 * @param {number} sizeSet     - Page units the ring extends beyond the token edge (e.g. 0.35).
 * @param {string} markerColor - Hex color string derived from health percentage.
 */
export function tokenSet(obj, sizeSet, markerColor) {
  const s = state.HealthColors;
  if (s.auraTint) {
    obj.set({ tint_color: markerColor });
    return;
  }
  const changes = {
    aura1_radius: sizeSet,
    aura1_color: withAuraOpacity(markerColor),
    showplayers_aura1: true,
    playersedit_aura1: s.auraLockPlayers !== true,
  };
  const shape = resolveAura1Shape(obj);
  if (shape) changes.aura1_options = shape;
  obj.set(changes);
}
/**
 * Hands the tint back to the GM when the script stops managing it (switching to aura mode).
 *
 * @param {object} obj - Roll20 token graphic object.
 */
export function releaseTint(obj) {
  obj.set({ tint_color: 'transparent' });
}
/**
 * Takes HealthColors' colour off a token: the tint in tint mode, Aura 1 in aura mode.
 *
 * @param {object} obj - Roll20 token graphic object.
 */
export function releaseColours(obj) {
  if (state.HealthColors.auraTint) releaseTint(obj);
  else releaseAura1(obj);
}
/**
 * Hands Aura 1 back to the GM when the script stops managing it (switching to tint mode):
 * clears the ring, restores Roll20's default circle shape and lets controlling players edit it
 * again. The shape stays when Shape is Keep, and on a token the GM set to Square for Auto.
 *
 * @param {object} obj - Roll20 token graphic object.
 */
export function releaseAura1(obj) {
  const changes = { aura1_color: 'transparent', aura1_radius: 0, playersedit_aura1: true };
  const label = normalizeShape(state.HealthColors.Aura1Shape, DEFAULTS.Aura1Shape);
  if (label !== 'Keep' && !(isAutoShape(label) && hasSquareAura1(obj))) {
    changes.aura1_options = 'circle';
  }
  obj.set(changes);
}
/**
 * Sets token name-visibility flags for the GM and players.
 * 'Yes' → true, 'No' → false, 'Off' → leave unchanged.
 *
 * @param {string} gm  - GM name-display setting: 'Yes', 'No', or 'Off'.
 * @param {string} pc  - Player name-display setting: 'Yes', 'No', or 'Off'.
 * @param {object} obj - Roll20 token object.
 */
export function setShowNames(gm, pc, obj) {
  if (gm !== 'Off' && gm !== '') obj.set({ showname: gm === 'Yes' });
  if (pc !== 'Off' && pc !== '') obj.set({ showplayers_name: pc === 'Yes' });
}
