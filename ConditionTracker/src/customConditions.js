// Custom conditions: the ones a GM adds to the game system's own. They are
// kept in state.ConditionTracker.customConditions, apart from the settings,
// so resetting those or changing game system does not lose them. Their
// markers are in config.markers, beside every other condition's.

import { CANONICAL_CUSTOM_TYPES, CONDITION_EXHAUSTION } from './constants.js';
import { ensureState } from './state.js';
import { normalizeKey } from './utils.js';

/**
 * @typedef {object} CustomCondition
 * @property {string} name Name, as the GM typed it; also its canonical name.
 * @property {string} emoji Emoji for its rows, or '' for the usual one.
 * @property {string} duration Duration it is applied with, or '' to ask.
 */

// Letters and digits of any script, with what names join them by. Nothing
// that would end a chat button, a Roll20 query or a [Trigger] header.
const NAME = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} '’.+-]*$/u;
const NAME_MAX = 40;
const EMOJI_MAX = 8;

/**
 * Returns the GM's custom conditions, by name.
 *
 * @returns {CustomCondition[]} Custom conditions.
 */
export function getCustomConditions() {
  return [...ensureState().customConditions].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Finds a custom condition by name.
 *
 * @param {*} name Name, in any case.
 * @returns {CustomCondition|null} Custom condition, or null.
 */
export function findCustomCondition(name) {
  const key = normalizeKey(name);
  return ensureState().customConditions.find((c) => normalizeKey(c.name) === key) || null;
}

/**
 * Returns the names of the custom conditions to offer in a game system: all
 * but those the system has a condition of its own for.
 *
 * @param {object} profile Active system profile.
 * @returns {string[]} Names.
 */
export function customConditionNames(profile) {
  const own = new Set(
    [...profile.STANDARD_CONDITIONS, ...CANONICAL_CUSTOM_TYPES, CONDITION_EXHAUSTION].map(
      normalizeKey
    )
  );
  return getCustomConditions()
    .map((c) => c.name)
    .filter((name) => !own.has(normalizeKey(name)));
}

/**
 * Returns the duration a condition is applied with when none is given.
 *
 * @param {string} condition Canonical condition.
 * @returns {string} Duration, or ''.
 */
export function defaultDuration(condition) {
  return findCustomCondition(condition)?.duration || '';
}

/**
 * Whether a name can be used in commands, buttons and trigger headers.
 *
 * @param {string} name Name.
 * @returns {boolean} True when it can.
 */
export function isUsableName(name) {
  // A name such as "constructor" would find something in every plain object
  return name.length <= NAME_MAX && NAME.test(name) && !name.includes('--') && !(name in {});
}

/**
 * Whether a text can stand as a condition's emoji.
 *
 * @param {string} emoji Text.
 * @returns {boolean} True for a short text without letters, spaces or markup.
 */
export function isUsableEmoji(emoji) {
  return [...emoji].length <= EMOJI_MAX && !/[\p{L}\s<>&"'{}|[\]]/u.test(emoji);
}

/**
 * Adds a custom condition.
 *
 * @param {CustomCondition} condition Custom condition.
 * @returns {void}
 */
export function addCustomCondition(condition) {
  ensureState().customConditions.push(condition);
}

/**
 * Deletes a custom condition.
 *
 * @param {string} name Name.
 * @returns {void}
 */
export function deleteCustomCondition(name) {
  const trackerState = ensureState();
  const key = normalizeKey(name);
  trackerState.customConditions = trackerState.customConditions.filter(
    (c) => normalizeKey(c.name) !== key
  );
}
