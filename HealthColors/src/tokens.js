import { DEFAULTS } from './defaults.js';
import { normalizeShape, resolveAura1Shape, withAuraOpacity } from './shapes.js';

/**
 * Hard-clears all health-indicator visual settings (aura/tint).
 * Used for dead tokens or when the script/aura is disabled for a type.
 *
 * @param {object} obj - Roll20 token graphic object.
 */
export function clearAuras(obj) {
  const changes = { tint_color: 'transparent' };
  if (!state.HealthColors.auraTint) {
    changes.aura1_color = 'transparent';
    changes.aura1_radius = 0;
  }
  obj.set(changes);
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
    tint_color: 'transparent',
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
 * Hands Aura 1 back to the GM when the script stops managing it (switching to tint mode):
 * clears the ring, restores Roll20's default circle shape (unless Shape is Keep) and lets
 * controlling players edit it again.
 *
 * @param {object} obj - Roll20 token graphic object.
 */
export function releaseAura1(obj) {
  const changes = { aura1_color: 'transparent', aura1_radius: 0, playersedit_aura1: true };
  if (normalizeShape(state.HealthColors.Aura1Shape, DEFAULTS.Aura1Shape) !== 'Keep') {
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
