import { COLOR_PALETTES } from './defaults.js';

/**
 * Normalizes a 6-digit hex color string (without '#').
 * Returns fallback when input is invalid.
 *
 * @param {string} value    - Candidate hex string.
 * @param {string} fallback - Fallback value when invalid.
 * @returns {string} Uppercase 6-digit hex.
 */
export function normalizeHex6(value, fallback) {
  const cleaned = (value || '').replace('#', '').trim().toUpperCase();
  return /^[0-9A-F]{6}$/.test(cleaned) ? cleaned : fallback;
}
/**
 * Normalizes a palette name to one of the supported keys.
 *
 * @param {string} value    - Candidate palette key.
 * @param {string} fallback - Fallback palette key when invalid.
 * @returns {string} A valid palette key from COLOR_PALETTES.
 */
export function normalizePalette(value, fallback) {
  const p = (value || '').trim().toLowerCase();
  return Object.hasOwn(COLOR_PALETTES, p) ? p : fallback;
}
/**
 * Normalizes a percentage setting to an integer between 0 and 100.
 *
 * @param {string|number} value    - Candidate percentage.
 * @param {number}        fallback - Fallback percentage when invalid.
 * @returns {number} A valid percentage value.
 */
export function normalizePercent(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed >= 0 && parsed <= 100 ? parsed : fallback;
}
/**
 * Normalizes a positive numeric setting. A decimal comma is read as a point.
 *
 * @param {string|number} value    - Candidate numeric value.
 * @param {number}        fallback - Fallback value when invalid.
 * @returns {number} A valid non-negative number.
 */
export function normalizePositiveNumber(value, fallback) {
  // Many languages write 0.35 as 0,35, and the Help handout does too
  const parsed = Number.parseFloat(String(value ?? '').replace(',', '.'));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}
/**
 * Normalizes a Yes/No/Off style setting.
 *
 * @param {string} value    - Candidate setting value.
 * @param {string} fallback - Fallback value when invalid.
 * @returns {string} One of Yes, No, or Off.
 */
export function normalizeYesNoOff(value, fallback) {
  const normalized = (value || '').trim().toUpperCase();
  if (normalized === 'YES') return 'Yes';
  if (normalized === 'NO') return 'No';
  if (normalized === 'OFF') return 'Off';
  return fallback;
}
/**
 * Normalizes a death sound track name.
 *
 * @param {string} value    - Candidate track name.
 * @param {string} fallback - Fallback track name when invalid.
 * @returns {string} A trimmed track name or None.
 */
export function normalizeTrackName(value, fallback) {
  const normalized = (value || '').trim();
  if (!normalized) return fallback;
  return normalized.toUpperCase() === 'NONE' ? 'None' : normalized;
}
/**
 * Normalizes a Roll20 status-marker tag. Trims and strips a leading 'status_' prefix
 * but PRESERVES case and any `::id` suffix — custom/library markers (e.g. the D&D
 * "Unconscious" condition) carry exact tags like `Unconscious::1234567` that must not
 * be lowercased, or the marker won't render. An empty value is allowed and means the
 * marker channel is disabled.
 *
 * @param {string} value    - Candidate marker tag (e.g. 'skull', 'status_green', 'Unconscious::123').
 * @param {string} fallback - Fallback marker tag when value is omitted.
 * @returns {string} A bare marker tag suitable for `status_<tag>`, or empty when disabled.
 */
export function normalizeMarkerName(value, fallback) {
  if (value === undefined || value === null) return fallback;
  return String(value)
    .trim()
    .replace(/^status_/i, '');
}
/**
 * Splits a comma-separated list into trimmed, non-empty names.
 *
 * @param {string} config - Single name or comma-separated list.
 * @returns {string[]} Names.
 */
function splitNames(config) {
  return String(config || '')
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
}
/**
 * Returns true for a name every JavaScript object has (such as constructor). Field names
 * are looked up in plain objects, in lower case, so such a name would find the built-in.
 *
 * @param {string} name - Field name.
 * @returns {boolean} Whether the name is a built-in one.
 */
function isBuiltInName(name) {
  return name.toLowerCase() in Object.prototype;
}
/**
 * Splits a death-save attribute setting into individual attribute names, leaving out
 * JavaScript's built-in names (an older version may have saved one).
 *
 * @param {string} config - Single name or comma-separated list.
 * @returns {string[]} Trimmed, non-empty attribute names.
 */
export function parseAttrList(config) {
  return splitNames(config).filter((name) => !isBuiltInName(name));
}
/**
 * Normalizes a death-save attribute setting (single name or comma-separated list),
 * trimming whitespace and dropping empty entries. Returns fallback when blank or when
 * any name is one of JavaScript's built-in names.
 *
 * @param {string} value    - Candidate attribute name or list.
 * @param {string} fallback - Fallback when invalid.
 * @returns {string} Cleaned, comma-joined setting or the fallback.
 */
export function normalizeAttrName(value, fallback) {
  const names = splitNames(value);
  return names.some(isBuiltInName) ? fallback : names.join(',') || fallback;
}
/**
 * Parses a One-Click checkbox/boolean option. Roll20 delivers a ticked checkbox as the
 * option's `value` string ('true' here) and an unticked one as false/'false'.
 *
 * @param {*}       value    - Raw option value.
 * @param {boolean} fallback - Current setting, kept when the value is unrecognised.
 * @returns {boolean} Parsed boolean.
 */
export function parseBooleanOption(value, fallback) {
  if (typeof value === 'boolean') return value;
  if (value === undefined || value === null) return fallback;
  const normalized = String(value).trim().toLowerCase();
  if (['true', '1', 'checked', 'on', 'yes'].includes(normalized)) return true;
  if (['false', '0', '', 'off', 'no'].includes(normalized)) return false;
  return fallback;
}
/**
 * Normalizes a One-Click health-bar option ('bar1' | 'bar2' | 'bar3' | 'bar4', any case).
 * bar4 needs the game's "Maximum Token Bubbles/Bars" setting raised to 4.
 *
 * @param {string} value    - Raw option value.
 * @param {string} fallback - Current setting.
 * @returns {string} A valid bar key.
 */
export function normalizeBarKey(value, fallback) {
  const bar = String(value ?? '')
    .trim()
    .toLowerCase();
  return /^bar[1-4]$/.test(bar) ? bar : fallback;
}
