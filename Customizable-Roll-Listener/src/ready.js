// The welcome card (first install), the ready card (each sandbox start, when
// the GM turns on "Show the ready message at load") and the start-up notices.
// House pattern shared by MidNiteShadow7's Mods: the ready card is off by
// default and has Menu, Help, Settings and Hide-at-load buttons.

import {
  buildButton,
  buildButtonGrid,
  buildLine,
  buildNote,
  buildSecondaryButton,
  whisper,
} from './chat.js';
import { textQuery } from './commands.js';
import { COMMAND, HANDOUT_HELP_NAME, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { getConfig, getListeners, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Translates a key in the active locale.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Interpolation variables.
 * @returns {string} Translated text.
 */
function tr(key, vars) {
  return t(key, getConfig().language, vars);
}

/**
 * Translates a key and turns its **bold** parts into <strong>.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Interpolation variables.
 * @returns {string} HTML.
 */
export function rich(key, vars) {
  return escapeHtml(tr(key, vars)).replaceAll(/\*\*([^*]{1,200})\*\*/g, '<strong>$1</strong>');
}

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @returns {string} HTML anchor.
 */
function helpButton() {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const target = handout ? `https://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
  return buildSecondaryButton(tr('buttons.help'), target);
}

/**
 * Builds the ready card's body.
 *
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody() {
  const parts = [`<div>${rich('ready.body', { version: SCRIPT_VERSION })}</div>`];
  if (!getConfig().enabled) {
    parts.push(buildNote(tr('messages.listeningOff')));
  }
  parts.push(
    buildNote(tr('messages.readyHint', { count: getListeners().length })),
    buildButtonGrid([
      buildButton(tr('buttons.menu'), COMMAND),
      helpButton(),
      buildSecondaryButton(tr('buttons.settings'), `${COMMAND} config`),
      buildSecondaryButton(tr('buttons.hideReady'), `${COMMAND} config showReadyMessage off`),
    ])
  );
  return parts;
}

/**
 * Builds the welcome card's body (first install only).
 *
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody() {
  return [
    `<div>${rich('welcome.body', { version: SCRIPT_VERSION, button: tr('buttons.new') })}</div>`,
    buildButtonGrid([
      buildButton(tr('buttons.menu'), COMMAND),
      buildButton(tr('buttons.new'), `${COMMAND} new ${textQuery('newName')}`),
      helpButton(),
      buildSecondaryButton(tr('buttons.settings'), `${COMMAND} config`),
    ]),
    buildNote(tr('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
  ];
}

/**
 * Lists what start-up changed that the GM should know about: listeners
 * upgraded from version 1, restored from their abilities, adopted or removed.
 *
 * @param {{upgraded: number, restored: number, adopted: number, removed: number}} counts
 *        What syncListeners did.
 * @param {number|null} migratedFrom 1 when a version 1 install was upgraded.
 * @returns {string[]} One-line messages (HTML).
 */
export function buildStartNotices(counts, migratedFrom) {
  const notices = [];
  if (migratedFrom === 1 || counts.upgraded > 0) {
    notices.push(['messages.upgraded', counts.upgraded]);
  }
  for (const key of ['restored', 'adopted', 'removed']) {
    if (counts[key] > 0) {
      notices.push([`messages.${key}`, counts[key]]);
    }
  }
  return notices.map(([key, count]) => buildLine(escapeHtml(tr(key, { count }))));
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on. Start-up notices go on that card, or on a card of their
 * own when neither is shown. Call once from the ready handler, after the
 * handouts are made (so the Help button can open the Help handout).
 *
 * @param {object} counts What syncListeners did.
 * @param {number|null} migratedFrom 1 when a version 1 install was upgraded.
 * @returns {'welcome'|'ready'|'notices'|''} Which card was sent.
 */
export function sendStartMessage(counts, migratedFrom) {
  const s = getState();
  const notices = buildStartNotices(counts, migratedFrom);
  if (!s.notices.installed) {
    s.notices.installed = true;
    whisper(null, SCRIPT_NAME, [...buildWelcomeBody(), ...notices]);
    return 'welcome';
  }
  if (getConfig().showReadyMessage) {
    whisper(null, SCRIPT_NAME, [...buildReadyBody(), ...notices]);
    return 'ready';
  }
  if (notices.length > 0) {
    whisper(null, SCRIPT_NAME, notices);
    return 'notices';
  }
  return '';
}
