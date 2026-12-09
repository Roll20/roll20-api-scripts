// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern shared
// by MidNiteShadow7's Mods: off by default; Menu, Help and Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { HANDOUT_DECK_NAME, HANDOUT_HELP_NAME, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { getConfig, getState } from './state.js';
import { dirStyle, rich, tr } from './text.js';

/**
 * Builds a command line from the configured command and arguments.
 *
 * @param {string} args Arguments.
 * @returns {string} Command.
 */
function cmd(args) {
  return `!${getConfig().command} ${args}`.trim();
}

/**
 * Returns a button that opens a handout, or runs a command when the handout
 * is missing.
 *
 * @param {string} label Button label.
 * @param {string} name Handout name.
 * @param {string} fallback Command arguments to run instead.
 * @returns {string} HTML anchor.
 */
function handoutButton(label, name, fallback) {
  const handout = findObjs({ _type: 'handout', name })[0];
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : cmd(fallback);
  return buildSecondaryButton(label, target);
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
        buildButton(tr('buttons.menu'), cmd('menu')),
        handoutButton(tr('buttons.help'), HANDOUT_HELP_NAME, 'help'),
        buildSecondaryButton(tr('buttons.status'), cmd('status')),
        buildSecondaryButton(tr('buttons.hideReady'), cmd('config showReadyMessage|off')),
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
    `<div>${rich('welcome.body', { version: SCRIPT_VERSION, command: cmd('Bless') })}</div>`,
    buildButtonGrid(
      [
        buildButton(tr('buttons.menu'), cmd('menu')),
        buildSecondaryButton(tr('buttons.status'), cmd('status')),
        handoutButton(tr('buttons.help'), HANDOUT_HELP_NAME, 'help'),
        handoutButton(tr('buttons.deck'), HANDOUT_DECK_NAME, 'journal'),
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
    whisper(null, SCRIPT_NAME, buildWelcomeBody(), dirStyle());
    return 'welcome';
  }
  if (getConfig().showReadyMessage) {
    whisper(null, SCRIPT_NAME, buildReadyBody(), dirStyle());
    return 'ready';
  }
  return '';
}
