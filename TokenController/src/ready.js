// The welcome card (first install), the ready card (each sandbox start, when
// the GM turns on "Show the ready message at load") and the start-up notices.
// House pattern for MidNiteShadow7's Mods: the ready card is off by default,
// with Menu, Help, Settings and Hide-at-load buttons.

import { buildButtonGrid, buildLine, buildNote, button, primaryButton, whisper } from './chat.js';
import { COMMAND, HANDOUT_HELP_NAME, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { getConfig, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Translates a key into the configured language.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Interpolation variables.
 * @returns {string} Text.
 */
function tr(key, vars) {
  return t(key, getConfig().language, vars);
}

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @returns {object} Button.
 */
function helpButton() {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
  return button(tr('buttons.help'), target);
}

/**
 * Builds the ready card's body.
 *
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody() {
  return [
    `<div>${escapeHtml(tr('ready.body', { version: SCRIPT_VERSION }))}</div>`,
    buildButtonGrid(
      [
        primaryButton(tr('buttons.menu'), COMMAND),
        helpButton(),
        button(tr('buttons.settings'), `${COMMAND} set`),
        button(tr('buttons.hideReady'), `${COMMAND} set showReadyMessage off`),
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
    `<div><strong>${escapeHtml(tr('titles.ready'))}</strong></div>`,
    `<div>${escapeHtml(tr('messages.readyHint'))}</div>`,
    buildButtonGrid(
      [
        primaryButton(tr('buttons.menu'), COMMAND),
        primaryButton(tr('buttons.examples'), `${COMMAND} examples`),
        helpButton(),
        button(tr('buttons.settings'), `${COMMAND} set`),
      ],
      2
    ),
    buildNote(tr('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on. Start-up notices (an upgrade from version 4, patrols
 * dropped because their tokens are gone) are always sent, as one-line
 * messages. Call once from the ready handler, after the handouts are made
 * (so the Help button can open the Help handout).
 *
 * @param {string[]} [notices=[]] Notice texts to send.
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage(notices = []) {
  const s = getState();
  let sent = '';
  if (!s.notices.installed) {
    s.notices.installed = true;
    whisper(null, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, buildWelcomeBody());
    sent = 'welcome';
  } else if (getConfig().showReadyMessage) {
    whisper(null, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, buildReadyBody());
    sent = 'ready';
  }
  if (notices.length > 0) {
    whisper(
      null,
      `${SCRIPT_NAME} v${SCRIPT_VERSION}`,
      notices.map((text) => buildLine(escapeHtml(text)))
    );
  }
  return sent;
}
