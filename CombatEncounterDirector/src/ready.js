// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern shared
// by MidNiteShadow7's Mods: off by default; Menu, Help, Settings and
// Hide-at-load buttons. CED has no Help handout: its Command Deck handout is
// the full reference, so the cards open that, and Help shows the command list.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, JOURNAL_PANEL_NAME, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { ensureState, getConfig } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Returns a button that opens the Command Deck handout, or rebuilds the
 * handouts when it is missing.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML anchor.
 */
function commandDeckButton(lang) {
  const handout = findObjs({ type: 'handout', name: JOURNAL_PANEL_NAME })[0];
  const target = handout
    ? `http://journal.roll20.net/handout/${handout.id}`
    : `${COMMAND} journal rebuild`;
  return buildButton(t('ui.commandDeck', lang), target);
}

/**
 * Builds the bold first line of a start card.
 *
 * @param {string} key Translation key.
 * @param {string} lang Locale code.
 * @returns {string} HTML.
 */
function headline(key, lang) {
  return `<div><strong>${escapeHtml(t(key, lang, { version: SCRIPT_VERSION }))}</strong></div>`;
}

/**
 * Builds the ready card's body.
 *
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody() {
  const lang = getConfig().language;
  return [
    headline('ready.body', lang),
    buildButtonGrid(
      [
        buildButton(t('ui.menu', lang), COMMAND),
        commandDeckButton(lang),
        buildSecondaryButton(t('ui.help', lang), `${COMMAND} help`),
        buildSecondaryButton(t('ui.settings', lang), `${COMMAND} config`),
        buildSecondaryButton(t('ui.hideReady', lang), `${COMMAND} config showReadyMessage off`),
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
  const lang = getConfig().language;
  return [
    headline('ready.body', lang),
    `<div style="margin:3px 0">${escapeHtml(t('ready.welcome', lang, { command: COMMAND }))}</div>`,
    buildButtonGrid(
      [
        buildButton(t('ui.menu', lang), COMMAND),
        commandDeckButton(lang),
        buildSecondaryButton(t('ui.help', lang), `${COMMAND} help`),
        buildSecondaryButton(t('ui.settings', lang), `${COMMAND} config`),
      ],
      2
    ),
    buildNote(t('ready.hint', lang, { setting: t('labels.showReadyMessage', lang) })),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on. Call once from the ready handler, after the handouts
 * are made (so the Command Deck button can open the handout).
 *
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage() {
  const s = ensureState();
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
