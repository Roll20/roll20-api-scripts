// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// MidNiteShadow7's Mods: off by default; Menu, Help, Settings and
// Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { helpHandoutLink } from './journals.js';
import { getLang, getSettings } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @param {string} lang Locale.
 * @returns {string} HTML anchor.
 */
function helpButton(lang) {
  const link = helpHandoutLink();
  return link
    ? buildSecondaryButton(t('buttons.helpHandout', lang), link)
    : buildSecondaryButton(t('buttons.help', lang), `${COMMAND} help`);
}

/**
 * Builds the ready card's body.
 *
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody(lang) {
  return [
    `<div style="font-weight:bold">${escapeHtml(t('ready.body', lang, { version: SCRIPT_VERSION }))}</div>`,
    buildButtonGrid([
      buildButton(t('buttons.menu', lang), `${COMMAND} menu`),
      helpButton(lang),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} config`),
      buildSecondaryButton(t('buttons.hideReady', lang), `${COMMAND} config showReadyMessage off`),
    ]),
  ];
}

/**
 * Builds the welcome card's body: what to do first, the buttons, and how to
 * turn the ready card on.
 *
 * @param {string} lang Locale.
 * @param {boolean} legacy True when 1.32's settings were removed.
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody(lang, legacy) {
  return [
    `<div style="font-weight:bold">${escapeHtml(t('ready.body', lang, { version: SCRIPT_VERSION }))}</div>`,
    `<div>${escapeHtml(t('messages.readyHint', lang, { command: COMMAND }))}</div>`,
    legacy ? `<div>${escapeHtml(t('messages.legacyState', lang))}</div>` : '',
    buildButtonGrid([
      buildButton(t('buttons.menu', lang), `${COMMAND} menu`),
      buildButton(t('buttons.importSelected', lang), COMMAND),
      helpButton(lang),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} config`),
    ]),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) })),
  ];
}

/**
 * Whispers the GM the welcome card on a first install (or the first start
 * after 1.32), or the ready card when the setting is on. Called once at the
 * end of start-up, after the handouts are made, so the Help button can open
 * the Help handout.
 *
 * @param {boolean} fresh True the first time the Mod runs in a game.
 * @param {string[]} legacy 1.32 state keys dropped.
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage(fresh, legacy) {
  const lang = getLang();
  if (fresh || legacy.length > 0) {
    whisper(null, t('titles.menu', lang), buildWelcomeBody(lang, legacy.length > 0));
    return 'welcome';
  }
  if (getSettings().showReadyMessage) {
    whisper(null, t('titles.menu', lang), buildReadyBody(lang));
    return 'ready';
  }
  return '';
}
