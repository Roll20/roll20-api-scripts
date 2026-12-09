// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern shared
// by MidNiteShadow7's Mods: off by default; Menu, Help, Settings and
// Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import {
  COMMAND,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { t } from './i18n.js';
import { getConfig, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Translates a key in the active language.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Interpolation variables.
 * @returns {string} Text.
 */
function tr(key, vars) {
  return t(key, getConfig().language, vars);
}

/**
 * Translates a key and turns **bold** into <strong>, escaping everything else.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Interpolation variables.
 * @returns {string} HTML.
 */
function rich(key, vars) {
  return escapeHtml(tr(key, vars)).replaceAll(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

/**
 * Returns a button that opens a handout, or runs a command when the handout
 * is missing.
 *
 * @param {string} label Button label.
 * @param {string} name Handout name.
 * @param {string} fallback Command to run instead.
 * @param {boolean} [primary=false] Use the primary button look.
 * @returns {string} HTML anchor.
 */
function handoutButton(label, name, fallback, primary = false) {
  const handout = findObjs({ _type: 'handout', name })[0];
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : fallback;
  return primary ? buildButton(label, target) : buildSecondaryButton(label, target);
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
        handoutButton(tr('buttons.help'), HANDOUT_HELP_NAME, `${COMMAND} help`),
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
    `<div>${rich('welcome.body', { version: SCRIPT_VERSION, deck: HANDOUT_DECK_NAME })}</div>`,
    buildButtonGrid(
      [
        buildButton(tr('buttons.menu'), COMMAND),
        handoutButton(tr('buttons.deck'), HANDOUT_DECK_NAME, COMMAND, true),
        handoutButton(tr('buttons.help'), HANDOUT_HELP_NAME, `${COMMAND} help`),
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
 * are made (so the buttons can open them).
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
