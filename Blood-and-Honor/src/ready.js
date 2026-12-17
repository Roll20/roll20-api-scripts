// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Ready message at load"). House pattern shared by
// MidNiteShadow7's Mods: off by default; Menu, Help, Settings and
// Hide-at-load buttons.

import { button, buildButtonGrid, buildNote, whisper } from './chat.js';
import { COMMAND, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { helpHandoutLink } from './journals.js';
import { getLang, getSettings, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @param {string} lang Locale.
 * @returns {object} Button from button().
 */
function helpButton(lang) {
  return button(t('buttons.help', lang), helpHandoutLink() || `${COMMAND} help`);
}

/**
 * Builds the "<Mod> <version> is ready." line.
 *
 * @param {string} lang Locale.
 * @returns {string} HTML.
 */
function readyLine(lang) {
  return `<div><strong>${escapeHtml(t('ready.body', lang, { version: SCRIPT_VERSION }))}</strong></div>`;
}

/**
 * Builds the ready card's body.
 *
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody() {
  const lang = getLang();
  return [
    readyLine(lang),
    buildButtonGrid(
      [
        button(t('buttons.menu', lang), COMMAND, { primary: true }),
        helpButton(lang),
        button(t('buttons.settings', lang), `${COMMAND} config`),
        button(t('buttons.hideReady', lang), `${COMMAND} config showReadyMessage off`),
      ],
      2
    ),
  ];
}

/**
 * Builds the welcome card's body (first install only).
 *
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody() {
  const lang = getLang();
  return [
    readyLine(lang),
    `<div>${t('messages.readyHint', lang, { command: COMMAND })}</div>`,
    buildButtonGrid(
      [
        button(t('buttons.menu', lang), COMMAND, { primary: true }),
        button(t('buttons.status', lang), `${COMMAND} status`, { primary: true }),
        helpButton(lang),
        button(t('buttons.settings', lang), `${COMMAND} config`),
      ],
      2
    ),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) })),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on. Call once from the ready handler, after the handouts
 * are made (so the Help button can open the Help handout).
 *
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage() {
  const s = getState();
  if (!s.notices.installed) {
    s.notices.installed = true;
    whisper(null, SCRIPT_NAME, buildWelcomeBody());
    return 'welcome';
  }
  if (getSettings().showReadyMessage) {
    whisper(null, SCRIPT_NAME, buildReadyBody());
    return 'ready';
  }
  return '';
}
