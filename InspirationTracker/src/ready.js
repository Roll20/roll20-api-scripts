// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, HANDOUT_HELP_NAME, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { getConfig, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Translates a text and turns its **bold** parts into <strong>.
 *
 * @param {string} key Text key.
 * @param {string} lang Locale code.
 * @param {object} [vars] Values for the placeholders.
 * @returns {string} HTML.
 */
function rich(key, lang, vars = {}) {
  return escapeHtml(t(key, lang, vars)).replaceAll(/\*\*([^*]{1,200})\*\*/g, '<strong>$1</strong>');
}

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML anchor.
 */
function helpButton(lang) {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
  return buildSecondaryButton(t('buttons.help', lang), target);
}

/**
 * Builds the ready card's body.
 *
 * @param {string} lang Locale code.
 * @param {string[]} [notes] Lines of small print, such as how many sheets were read.
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody(lang, notes = []) {
  return [
    `<div>${rich('ready.body', lang, { version: SCRIPT_VERSION })}</div>`,
    ...notes.map(buildNote),
    buildButtonGrid(
      [
        buildButton(t('buttons.menu', lang), COMMAND),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} set`),
        buildSecondaryButton(t('buttons.hideReady', lang), `${COMMAND} set showReadyMessage off`),
      ],
      2
    ),
  ];
}

/**
 * Builds the welcome card's body (first install only).
 *
 * @param {string} lang Locale code.
 * @param {string[]} [lines] One-time lines, such as what was kept from 0.1.x.
 * @param {string[]} [notes] Lines of small print, such as how many sheets were read.
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody(lang, lines = [], notes = []) {
  return [
    `<div>${rich('welcome.body', lang, { version: SCRIPT_VERSION })}</div>`,
    ...lines.map((line) => `<div style="margin-top:3px">${escapeHtml(line)}</div>`),
    ...notes.map(buildNote),
    buildButtonGrid(
      [
        buildButton(t('buttons.menu', lang), COMMAND),
        buildButton(t('buttons.party', lang), `${COMMAND} party`),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} set`),
      ],
      2
    ),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage.label', lang) })),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on. Call once at the end of start-up, after the handouts are
 * made (so the Help button can open the Help handout).
 *
 * @param {object} [extra] What start-up found.
 * @param {string[]} [extra.welcomeLines] One-time lines for the welcome card.
 * @param {string[]} [extra.notes] Small print for either card.
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage({ welcomeLines = [], notes = [] } = {}) {
  const s = getState();
  const lang = getConfig().language;
  if (!s.notices.installed) {
    s.notices.installed = true;
    whisper(null, SCRIPT_NAME, buildWelcomeBody(lang, welcomeLines, notes));
    return 'welcome';
  }
  if (getConfig().showReadyMessage) {
    whisper(null, SCRIPT_NAME, buildReadyBody(lang, notes));
    return 'ready';
  }
  return '';
}
