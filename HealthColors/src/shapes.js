import { DEFAULTS } from './defaults.js';
import { normalizePercent } from './normalize.js';

/**
 * Roll20 aura shapes (Token Settings → Aura → Shape), keyed by display label, mapped to the
 * `aura1_options` / `aura2_options` API value. Roll20 keeps `aura1_square` in sync itself.
 */
export const AURA_SHAPES = Object.freeze({
  Circle: 'circle',
  Square: 'square',
  Hex: 'hex',
  'Circle Border': 'circleborder',
  'Square Border': 'squareborder',
  'Hex Border': 'hexborder',
});
/**
 * HealthColors-only Aura 1 choices: Auto keeps a token the GM set to Square square, and
 * otherwise picks hex on hex-grid pages and circle elsewhere (Auto Border uses the outline
 * versions); Keep never touches the token's shape.
 */
export const AURA1_SPECIAL_SHAPES = Object.freeze(['Auto', 'Auto Border', 'Keep']);
/** Roll-query option list for the Aura 1 shape prompt. */
export const AURA1_SHAPE_CHOICES = [...AURA1_SPECIAL_SHAPES, ...Object.keys(AURA_SHAPES)].join('|');
/** Roll-query option list for the Aura 2 (reference-only) shape prompt. */
export const AURA2_SHAPE_CHOICES = Object.keys(AURA_SHAPES).join('|');
/**
 * Normalizes an aura shape to its display label. Accepts the label, the API value or any
 * spacing/punctuation variant ("Circle Border", "circleborder", "circle-border", "circle_border").
 *
 * @param {string}  value            - Candidate shape value.
 * @param {string}  fallback         - Fallback shape.
 * @param {boolean} [allowSpecial]   - Also accept Auto, Auto Border and Keep (Aura 1 only).
 * @returns {string} A display label from AURA_SHAPES (or AURA1_SPECIAL_SHAPES).
 */
export function normalizeShape(value, fallback, allowSpecial = true) {
  const squash = (v) =>
    String(v ?? '')
      .toLowerCase()
      .replace(/[^a-z]/g, '');
  const wanted = squash(value);
  if (!wanted) return fallback;
  const labels = allowSpecial ? [...AURA1_SPECIAL_SHAPES, ...Object.keys(AURA_SHAPES)] : Object.keys(AURA_SHAPES);
  return labels.find((label) => squash(label) === wanted) || fallback;
}
/**
 * Returns true for the two settings that choose a shape for each token.
 *
 * @param {string} label - Shape label.
 * @returns {boolean} Whether it is Auto or Auto Border.
 */
export function isAutoShape(label) {
  return label === 'Auto' || label === 'Auto Border';
}
/**
 * Returns true when a token's own Aura 1 shape is Square or Square Border. Roll20 tells Mods
 * nothing about the shape of a token's artwork, so this is how a GM marks a square token for Auto.
 *
 * @param {object} obj - Roll20 token graphic object.
 * @returns {boolean} Whether the token has a square Aura 1.
 */
export function hasSquareAura1(obj) {
  const shape = String(obj.get('aura1_options') || '').toLowerCase();
  if (shape) return shape.startsWith('square');
  return obj.get('aura1_square') === true;
}
/**
 * Resolves the configured Aura 1 shape for a token into a Roll20 `aura1_options` value.
 * Auto / Auto Border keep a token with a square Aura 1 square (see hasSquareAura1). For the
 * others they look at the token's page grid (`hex` or `hexr` → hex shapes). Roll20 draws
 * hex auras in whole grid cells, so a radius under one cell (e.g. the default 0.35) would show
 * almost nothing; Auto then uses the circle shapes instead.
 *
 * @param {object} obj - Roll20 token graphic object.
 * @returns {string|null} API shape value, or null when the shape should be left alone (Keep).
 */
export function resolveAura1Shape(obj) {
  const label = normalizeShape(state.HealthColors.Aura1Shape, DEFAULTS.Aura1Shape);
  if (label === 'Keep') return null;
  if (isAutoShape(label)) {
    const border = label === 'Auto Border' ? 'border' : '';
    if (hasSquareAura1(obj)) return `square${border}`;
    const page = getObj('page', obj.get('_pageid'));
    const gridType = String(page?.get('grid_type') || '').toLowerCase();
    const cellUnits = (Number(page?.get('scale_number')) || 5) * (Number(page?.get('snapping_increment')) || 1);
    const fillsACell = Number(state.HealthColors.AuraSize) >= cellUnits;
    const base = gridType.startsWith('hex') && fillsACell ? 'hex' : 'circle';
    return `${base}${border}`;
  }
  return AURA_SHAPES[label] || 'circle';
}
/**
 * Applies the configured Aura 1 opacity to a `#rrggbb` colour by appending a two-digit
 * alpha channel (Roll20 accepts `#rrggbbaa` for auras). 100% returns the colour unchanged.
 *
 * @param {string} hex - Colour in `#rrggbb` form.
 * @returns {string} `#rrggbb` or `#rrggbbaa`.
 */
export function withAuraOpacity(hex) {
  const pct = normalizePercent(state.HealthColors.auraOpacity, 100);
  if (pct >= 100 || !/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const alpha = Math.round((pct / 100) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${alpha}`;
}
