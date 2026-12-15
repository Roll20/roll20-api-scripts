// ————— WELCOME AND READY CARDS —————
// The welcome card (first install) and the ready card (each sandbox start, when the GM turns on "Show the ready
// message at load"). House pattern for every Mod (reference: GMEyesOnly src/ready.js): off by default; Menu, Help,
// Settings and Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildCard, buildNote, buildSecondaryButton } from './chat.js';
import { COMMAND, scriptName, version } from './constants.js';
import { helpButton } from './menu.js';
import { getConfig, getState } from './state.js';
import { rich, tr } from './text.js';

/**
 * Builds the ready card's body.
 *
 * @returns {string} HTML.
 */
export const buildReadyBody = function () {
  return [
    `<div>${rich('ready.body', { version })}</div>`,
    buildButtonGrid(
      [
        buildButton(tr('buttons.menu'), `${COMMAND} menu`),
        helpButton(),
        buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
        buildSecondaryButton(tr('buttons.hideReady'), `${COMMAND} set showReadyMessage off`),
      ],
      2,
    ),
  ].join('');
};

/**
 * Builds the welcome card's body (first install only).
 *
 * @returns {string} HTML.
 */
export const buildWelcomeBody = function () {
  return [
    `<div>${rich('welcome.body', { version })}</div>`,
    buildButtonGrid(
      [
        buildButton(tr('buttons.menu'), `${COMMAND} menu`),
        buildButton(tr('buttons.spells'), `${COMMAND} spells`),
        helpButton(),
        buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
      ],
      2,
    ),
    buildNote(tr('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
  ].join('');
};

/**
 * Whispers the GM the welcome card on first install, or the ready card when the setting is on. Call once from the
 * ready handler, after the Help handout is made (so the Help button can open it).
 *
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export const sendStartMessage = function () {
  const s = getState();
  let body = '';
  let sent = '';
  if (!s.notices.installed) {
    s.notices.installed = true;
    body = buildWelcomeBody();
    sent = 'welcome';
  } else if (getConfig().showReadyMessage) {
    body = buildReadyBody();
    sent = 'ready';
  }
  if (body) sendChat(scriptName, `/w gm ${buildCard(scriptName, body)}`, null, { noarchive: true });
  return sent;
};
