import { JOURNAL_PANEL_NAME, JOURNAL_STATUS_NAME, SCRIPT_NAME } from './constants.js';
import { t } from './i18n.js';
import { TRANSLATIONS } from './locales/index.js';
import { getConfig } from './state.js';

// The Mod's two handouts: the word after the Mod's name, and the English name
// they had before they were translated. The Command Deck keeps its English
// name in every language (key null); only its label is translated.
const HANDOUTS = {
  panel: { key: null, english: JOURNAL_PANEL_NAME },
  status: { key: 'report.statusHandout', english: JOURNAL_STATUS_NAME },
};

// Before version 1.0.2 the Command Deck was called after the Mod alone.
const OLD_PANEL_NAME = 'Combat Encounter Director';

/**
 * Names one of the Mod's handouts in a language.
 *
 * @param {'panel'|'status'} kind Which handout.
 * @param {string} [lang] Locale code; the GM's language when left out.
 * @returns {string} Handout name.
 */
export function handoutName(kind, lang = getConfig().language) {
  const { key, english } = HANDOUTS[kind];
  return key ? `${SCRIPT_NAME} - ${t(key, lang)}` : english;
}

/**
 * Lists every name the handout may have: in each language, in English and,
 * for the Command Deck, its name from before version 1.0.2.
 *
 * @param {'panel'|'status'} kind Which handout.
 * @returns {Set<string>} Names.
 */
function knownNames(kind) {
  const names = new Set([HANDOUTS[kind].english]);
  for (const code of Object.keys(TRANSLATIONS)) {
    names.add(handoutName(kind, code));
  }
  if (kind === 'panel') {
    names.add(OLD_PANEL_NAME);
  }
  return names;
}

/**
 * Finds one of the Mod's handouts by its name in the GM's language, or by any
 * name it had before (another language, or English).
 *
 * @param {'panel'|'status'} kind Which handout.
 * @returns {object|undefined} Roll20 handout.
 */
export function findHandout(kind) {
  const current = findObjs({ type: 'handout', name: handoutName(kind) })[0];
  if (current) {
    return current;
  }
  const names = knownNames(kind);
  return findObjs({ type: 'handout' }).find((h) => names.has(h.get('name')));
}

/**
 * Gives a handout its name in the GM's language.
 *
 * @param {object} handout Roll20 handout.
 * @param {'panel'|'status'} kind Which handout.
 * @returns {void}
 */
export function nameHandout(handout, kind) {
  const name = handoutName(kind);
  if (handout.get('name') !== name) {
    handout.set('name', name);
  }
}

/**
 * Gives the Status handout its name in the GM's language, when it exists.
 *
 * @returns {void}
 */
export function renameStatusHandout() {
  const handout = findHandout('status');
  if (handout) {
    nameHandout(handout, 'status');
  }
}
