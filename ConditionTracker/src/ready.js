// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on showReadyMessage). House pattern for every Mod: off by
// default; Menu, Help, Settings and Hide-at-load buttons.

import {
  buildButton,
  buildButtonGrid,
  buildNote,
  buildSecondaryButton,
  whisperGms,
} from './chat.js';
import {
  COMMAND,
  COMMAND_HELP,
  COMMAND_PROMPT,
  HANDOUT_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { t } from './i18n.js';
import { ensureState, getConfig } from './state.js';
import { queryObjects } from './utils.js';

/**
 * Returns a button that opens the Help handout, or shows the help card when
 * the handout is missing.
 *
 * @param {string} locale Output locale.
 * @returns {object} Trusted button HTML.
 */
function helpButton(locale) {
  const [handout] = queryObjects({ _type: 'handout', name: HANDOUT_NAME });
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : COMMAND_HELP;
  return buildSecondaryButton(t('ui.btn.showHelp', locale), target);
}

/**
 * Builds the ready card's body.
 *
 * @param {string} locale Output locale.
 * @returns {object[]} Body lines.
 */
export function buildReadyBody(locale) {
  return [
    t('ui.msg.scriptReady', locale, { name: SCRIPT_NAME, version: SCRIPT_VERSION }),
    buildButtonGrid([
      buildButton(t('ui.title.menu', locale), `${COMMAND} --menu`),
      helpButton(locale),
      buildSecondaryButton(t('ui.btn.showConfig', locale), `${COMMAND} --config`),
      buildSecondaryButton(
        t('ui.btn.hideReady', locale),
        `${COMMAND} --config showReadyMessage false`
      ),
    ]),
  ];
}

/**
 * Builds the welcome card's body (first install only).
 *
 * @param {string} locale Output locale.
 * @returns {object[]} Body lines.
 */
export function buildWelcomeBody(locale) {
  return [
    t('ui.ready.welcome', locale, { name: SCRIPT_NAME, version: SCRIPT_VERSION }),
    buildButtonGrid([
      buildButton(t('ui.title.menu', locale), `${COMMAND} --menu`),
      buildButton(t('ui.btn.openWizard', locale), COMMAND_PROMPT),
      helpButton(locale),
      buildSecondaryButton(t('ui.btn.showConfig', locale), `${COMMAND} --config`),
    ]),
    buildNote(t('ui.ready.hint', locale)),
  ];
}

/**
 * Whispers the GMs the welcome card on first install, or the ready card when
 * showReadyMessage is on. Call once from the ready handler, after the Help
 * handout is made (so the Help button can open it).
 *
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage() {
  const notices = ensureState().notices;
  const locale = getConfig().language;
  if (!notices.installed) {
    notices.installed = true;
    whisperGms(SCRIPT_NAME, buildWelcomeBody(locale));
    return 'welcome';
  }
  if (getConfig().showReadyMessage) {
    whisperGms(SCRIPT_NAME, buildReadyBody(locale));
    return 'ready';
  }
  return '';
}
