// The names of Resizer's handouts. They follow the GM's language, so a handout
// may still carry its name in the language used before.

import { HANDOUT_PREFIX } from './constants.js';
import { SUPPORTED_LOCALES, t } from './i18n.js';
import { getLang } from './state.js';

// Earlier translated names, before every Mod used one word per language for
// the Command Deck (Afrikaans, Japanese and Korean), so those handouts are
// still found and renamed.
const EARLIER_NAMES = {
  help: [],
  deck: ['Opdragdek', 'コマンド・デッキ', '명령 패널'],
};

/**
 * Returns a handout's name in a language.
 *
 * @param {'help'|'deck'} kind Which handout.
 * @param {string} [lang] Locale, the GM's by default.
 * @returns {string} Name such as "Resizer - Help".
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
    ...EARLIER_NAMES[kind].map((name) => HANDOUT_PREFIX + name),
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
