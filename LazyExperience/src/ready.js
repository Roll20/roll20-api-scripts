// The welcome card (first install) and the ready card (each sandbox start, when
// the GM turns on "Show the ready message at load"). House pattern shared by
// MidNiteShadow7's Mods: off by default; Menu, Help, Settings and Hide-at-load
// buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, HANDOUT_HELP_NAME, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { getConfig, getState } from './state.js';
import { escapeForChat } from './utils.js';

/**
 * Returns a button that opens the Help handout, or runs `help` when the handout
 * is missing.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML anchor.
 */
function helpButton(lang) {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
  return buildSecondaryButton(t('buttons.help', lang), target);
}

/**
 * Returns the Mod's name and version in bold, for the card text.
 *
 * @returns {string} HTML.
 */
function boldName() {
  return `<strong>${SCRIPT_NAME} ${SCRIPT_VERSION}</strong>`;
}

/**
 * Builds the ready card's body.
 *
 * @param {string} lang Locale code.
 * @param {string[]} [notes=[]] Extra notes (trusted HTML), such as an alias in use elsewhere.
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody(lang, notes = []) {
  return [
    `<div>${t('ready.body', lang, { name: boldName() })}</div>`,
    buildButtonGrid([
      buildButton(t('buttons.menu', lang), COMMAND),
      helpButton(lang),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
      buildSecondaryButton(t('buttons.hideReady', lang), `${COMMAND} set showReadyMessage off`),
    ]),
    ...notes,
  ];
}

/**
 * Builds the welcome card's body (first install only).
 *
 * @param {string} lang Locale code.
 * @param {string[]} [notes=[]] Extra notes (trusted HTML).
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody(lang, notes = []) {
  const setting = t('settings.showReadyMessage.label', lang);
  return [
    `<div>${t('welcome.body', lang, { name: boldName() })}</div>`,
    buildButtonGrid([
      buildButton(t('buttons.menu', lang), COMMAND),
      buildButton(t('buttons.roster', lang), `${COMMAND} roster`),
      helpButton(lang),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
    ]),
    ...notes,
    buildNote(escapeForChat(t('ready.hint', lang, { setting }))),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when the
 * setting is on. Call once from the ready handler, after the handouts are made
 * (so the Help button can open the Help handout).
 *
 * @param {string[]} [notes=[]] Extra notes for the card (trusted HTML).
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage(notes = []) {
  const s = getState();
  const lang = getConfig().language;
  if (!s.notices.installed) {
    s.notices.installed = true;
    whisper(null, SCRIPT_NAME, buildWelcomeBody(lang, notes));
    return 'welcome';
  }
  if (getConfig().showReadyMessage) {
    whisper(null, SCRIPT_NAME, buildReadyBody(lang, notes));
    return 'ready';
  }
  return '';
}
