// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// MidNiteShadow7's Mods: off by default; Menu, Help, Settings and Hide at
// load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, HANDOUT_HELP_NAME, HANDOUT_URL, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { getLang, getSettings, getState } from './state.js';

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML anchor.
 */
function helpButton(lang) {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const target = handout ? `${HANDOUT_URL}${handout.id}` : `${COMMAND} help`;
  return buildSecondaryButton(t('buttons.help', lang), target);
}

/**
 * Builds the ready card's body.
 *
 * @param {string} lang Locale code.
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody(lang) {
  return [
    `<div>${t('ready.body', lang, { version: SCRIPT_VERSION })}</div>`,
    buildButtonGrid([
      buildButton(t('buttons.menu', lang), COMMAND),
      helpButton(lang),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
      buildSecondaryButton(t('buttons.hideReady', lang), `${COMMAND} set showReadyMessage off`),
    ]),
  ];
}

/**
 * Builds the welcome card's body (first install only). Its first step is
 * choosing the template character.
 *
 * @param {string} lang Locale code.
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody(lang) {
  return [
    `<div>${t('welcome.body', lang, { version: SCRIPT_VERSION })}</div>`,
    buildButtonGrid([
      buildButton(t('buttons.menu', lang), COMMAND),
      buildButton(t('buttons.useSelectedShort', lang), `${COMMAND} set template selected`),
      helpButton(lang),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
    ]),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage.label', lang) })),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on. Called once from the ready handler, after the Help
 * handout is made, so the Help button can open it.
 *
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage() {
  const s = getState();
  const lang = getLang();
  if (!s.notices.installed) {
    s.notices.installed = true;
    whisper(null, t('titles.ready', lang), buildWelcomeBody(lang));
    return 'welcome';
  }
  if (getSettings().showReadyMessage) {
    whisper(null, t('titles.ready', lang), buildReadyBody(lang));
    return 'ready';
  }
  return '';
}
