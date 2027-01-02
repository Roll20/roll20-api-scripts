// The names of SwapTokenPositions' handouts. They follow the GM's language, so a handout
// may still carry its name in the language used before.

import { HANDOUT_PREFIX } from './constants.js';
import { SUPPORTED_LOCALES, t } from './i18n.js';
import { getLang } from './state.js';

/**
 * Returns a handout's name in a language.
 *
 * @param {'help'|'deck'} kind Which handout.
 * @param {string} [lang] Locale, the GM's by default.
 * @returns {string} Name such as "SwapTokenPositions - Help".
 */
export function handoutName(kind, lang = getLang()) {
  const key = `names.${kind}`;
  return HANDOUT_PREFIX + t(key, lang);
}

/**
 * Lists the handouts of a kind, under their name in any language: the one
 * named in the GM's language first.
 *
 * @param {'help'|'deck'} kind Which handout.
 * @returns {object[]} Roll20 handouts.
 */
export function findHandouts(kind) {
  const names = new Set([
    handoutName(kind),
    ...SUPPORTED_LOCALES.map((lang) => handoutName(kind, lang)),
  ]);
  return [...names].flatMap((name) => findObjs({ _type: 'handout', name }));
}

/**
 * Returns a handout whatever language its name is in.
 *
 * @param {'help'|'deck'} kind Which handout.
 * @returns {object|null} Roll20 handout.
 */
export function findHandout(kind) {
  return findHandouts(kind)[0] || null;
}

/**
 * Returns a link that opens a handout, or a command when the handout is missing.
 *
 * @param {'help'|'deck'} kind Which handout.
 * @param {string} fallback Command to run when there is no such handout.
 * @returns {string} Link target.
 */
export function handoutTarget(kind, fallback) {
  const handout = findHandout(kind);
  return handout ? `http://journal.roll20.net/handout/${handout.id}` : fallback;
}
