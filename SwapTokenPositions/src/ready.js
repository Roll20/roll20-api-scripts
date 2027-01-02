// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { handoutTarget } from './handouts.js';
import { t } from './i18n.js';
import { getLang, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Returns the "SwapTokenPositions x.y.z is ready." line.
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
function buildReadyBody() {
  const lang = getLang();
  return [
    readyLine(lang),
    buildButtonGrid([
      buildButton(t('buttons.menu', lang), `${COMMAND} --menu`),
      buildSecondaryButton(t('buttons.help', lang), handoutTarget('help', `${COMMAND} --help`)),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} --settings`),
      buildSecondaryButton(t('buttons.hideReady', lang), `${COMMAND} --set showReadyMessage off`),
    ]),
  ];
}

/**
 * Builds the welcome card's body.
 *
 * @returns {string[]} HTML parts.
 */
function buildWelcomeBody() {
  const lang = getLang();
  return [
    readyLine(lang),
    `<div style="margin-top:3px">${escapeHtml(t('messages.welcome', lang))}</div>`,
    buildButtonGrid([
      buildButton(t('buttons.menu', lang), `${COMMAND} --menu`),
      buildButton(t('names.deck', lang), handoutTarget('deck', `${COMMAND} --rebuild-handouts`)),
      buildSecondaryButton(t('buttons.help', lang), handoutTarget('help', `${COMMAND} --help`)),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} --settings`),
    ]),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) })),
  ];
}

/**
 * Whispers the GM the welcome card on the first start of 2.2.0 or later, or
 * the ready card when the setting is on. Call once at start-up, after the
 * handouts are made (so the buttons can open them).
 *
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage() {
  const saved = getState();
  if (!saved.notices.installed) {
    saved.notices.installed = true;
    whisper(null, SCRIPT_NAME, buildWelcomeBody());
    return 'welcome';
  }
  if (saved.showReadyMessage === true) {
    whisper(null, SCRIPT_NAME, buildReadyBody());
    return 'ready';
  }
  return '';
}
