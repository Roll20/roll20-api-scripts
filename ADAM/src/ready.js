// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

import { ADAM_VERSION, COMMAND } from './constants.js';
import { buildButtonGrid, buildNote, button, whisperGMCard } from './messages.js';
import { helpHandoutUrl } from './help.js';
import { getSettings } from './state.js';
import { t } from './i18n.js';

/**
 * Returns a button that opens the Help handout, or runs `--help` when the
 * handout is missing.
 *
 * @param {string} lang Locale code.
 * @returns {object} Button for buildButtonGrid.
 */
function helpButton(lang) {
  return button(t('buttons.help', lang), helpHandoutUrl() || `${COMMAND} --help`);
}

/**
 * Builds the ready card's body.
 *
 * @returns {string} HTML.
 */
export function buildReadyBody() {
  const lang = getSettings().language;
  return [
    `<div>${t('ready.body', lang, { version: ADAM_VERSION })}</div>`,
    buildButtonGrid(
      [
        button(t('buttons.menu', lang), `${COMMAND} --menu`, { primary: true }),
        helpButton(lang),
        button(t('buttons.settings', lang), `${COMMAND} --config`),
        button(t('buttons.hideReady', lang), `${COMMAND} --config show-ready-message off`),
      ],
      2
    ),
  ].join('');
}

/**
 * Builds the welcome card's body (first install only).
 *
 * @returns {string} HTML.
 */
export function buildWelcomeBody() {
  const lang = getSettings().language;
  return [
    `<div>${t('welcome.body', lang, { version: ADAM_VERSION })}</div>`,
    buildButtonGrid(
      [
        button(t('buttons.menu', lang), `${COMMAND} --menu`, { primary: true }),
        button(t('buttons.installMacro', lang), `${COMMAND} --install-macro`, { primary: true }),
        helpButton(lang),
        button(t('buttons.settings', lang), `${COMMAND} --config`),
      ],
      2
    ),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage.label', lang) })),
  ].join('');
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on. Call once from the ready handler, after the Help
 * handout is made (so the Help button can open it).
 *
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage() {
  const notices = state.ADAM.notices;
  const lang = getSettings().language;
  if (!notices.installed) {
    notices.installed = true;
    whisperGMCard(buildWelcomeBody(), t('titles.welcome', lang));
    return 'welcome';
  }
  if (getSettings().showReadyMessage) {
    whisperGMCard(buildReadyBody(), t('titles.scriptReady', lang));
    return 'ready';
  }
  return '';
}
