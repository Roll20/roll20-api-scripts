// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, HANDOUT_HELP_NAME, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { getConfig, getState } from './state.js';
import { rich, tr } from './text.js';

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @returns {string} HTML anchor.
 */
function helpButton() {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
  return buildSecondaryButton(tr('buttons.help'), target);
}

/**
 * Builds the ready card's body.
 *
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody() {
  return [
    `<div>${rich('ready.body', { version: SCRIPT_VERSION })}</div>`,
    buildButtonGrid(
      [
        buildButton(tr('buttons.menu'), COMMAND),
        helpButton(),
        buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
        buildSecondaryButton(tr('buttons.hideReady'), `${COMMAND} set showReadyMessage off`),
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
  return [
    `<div>${rich('welcome.body', { version: SCRIPT_VERSION })}</div>`,
    buildButtonGrid(
      [
        buildButton(tr('buttons.menu'), COMMAND),
        buildButton(tr('buttons.check'), `${COMMAND} check`),
        helpButton(),
        buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
      ],
      2
    ),
    buildNote(tr('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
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
  if (getConfig().showReadyMessage) {
    whisper(null, SCRIPT_NAME, buildReadyBody());
    return 'ready';
  }
  return '';
}
