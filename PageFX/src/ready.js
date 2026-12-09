// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, HANDOUT_HELP_NAME, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { getLang, getSettings, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Builds the Help button: it opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @param {string} lang Locale.
 * @returns {string} Button HTML.
 */
function helpButton(lang) {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
  return buildSecondaryButton(t('buttons.help', lang), target);
}

/**
 * Builds the ready card's body.
 *
 * @param {string} lang Locale.
 * @returns {string[]} HTML lines.
 */
export function buildReadyBody(lang) {
  return [
    `<div>${escapeHtml(t('ready.body', lang, { version: SCRIPT_VERSION }))}</div>`,
    buildButtonGrid(
      [
        buildButton(t('buttons.menu', lang), COMMAND),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
        buildSecondaryButton(t('buttons.hideReady', lang), `${COMMAND} set showReadyMessage off`),
      ],
      2
    ),
  ];
}

/**
 * Builds the welcome card's body, shown once on the first install.
 *
 * @param {string} lang Locale.
 * @param {string|null} adopted Note about version 1 tokens taken over, or null.
 * @returns {string[]} HTML lines.
 */
export function buildWelcomeBody(lang, adopted) {
  return [
    `<div>${escapeHtml(t('welcome.body', lang, { version: SCRIPT_VERSION }))}</div>`,
    adopted ? `<div style="margin-top:3px">${escapeHtml(adopted)}</div>` : '',
    buildButtonGrid(
      [
        buildButton(t('buttons.menu', lang), COMMAND),
        buildButton(t('buttons.presets', lang), `${COMMAND} presets`),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
      ],
      2
    ),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage.label', lang) })),
  ];
}

/**
 * Greets the GM at sandbox start: the welcome card once, then the ready card
 * only when the setting is on. Version 1 tokens taken over are always told.
 *
 * @param {string|null} adopted Note about version 1 tokens taken over, or null.
 * @returns {'welcome'|'ready'|'adopted'|''} What was sent.
 */
export function sendStartMessage(adopted) {
  const s = getState();
  const lang = getLang();
  if (!s.notices.installed) {
    s.notices.installed = true;
    whisper(null, SCRIPT_NAME, buildWelcomeBody(lang, adopted));
    return 'welcome';
  }
  if (getSettings().showReadyMessage) {
    const body = buildReadyBody(lang);
    if (adopted) {
      body.splice(1, 0, `<div style="margin-top:3px">${escapeHtml(adopted)}</div>`);
    }
    whisper(null, SCRIPT_NAME, body);
    return 'ready';
  }
  if (adopted) {
    whisper(null, SCRIPT_NAME, [`<div>${escapeHtml(adopted)}</div>`]);
    return 'adopted';
  }
  return '';
}
