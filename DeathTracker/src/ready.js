// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

import { button, buildButtonGrid, buildNote, whisper } from './chat.js';
import { COMMAND, HANDOUT_HELP_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { healthColorsShares } from './owners.js';
import { getLang, getSettings, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Translates a text and turns its **bold** parts into <strong>.
 *
 * @param {string} key Text key.
 * @param {string} lang Locale.
 * @param {object} [vars] Placeholder values.
 * @returns {string} HTML.
 */
function rich(key, lang, vars) {
  return escapeHtml(t(key, lang, vars)).replaceAll(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @param {string} lang Locale.
 * @returns {string} HTML anchor.
 */
function helpButton(lang) {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
  return button(t('buttons.help', lang), target);
}

/**
 * Builds the ready card's body.
 *
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody(lang) {
  return [
    `<div>${rich('ready.body', lang, { version: SCRIPT_VERSION })}</div>`,
    buildButtonGrid([
      button(t('buttons.menu', lang), COMMAND, { primary: true }),
      helpButton(lang),
      button(t('buttons.settings', lang), `${COMMAND} settings`),
      button(t('buttons.hideReady', lang), `${COMMAND} set showReadyMessage off`),
    ]),
  ];
}

/**
 * Builds the welcome card's body (first install only), with a line when 0.1
 * settings were carried over and one when HealthColors shares the work.
 *
 * @param {string} lang Locale.
 * @param {boolean} migrated True when 0.1 settings were carried over.
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody(lang, migrated) {
  const lines = [rich('ready.body', lang, { version: SCRIPT_VERSION })];
  lines.push(escapeHtml(t('messages.readyHint', lang)));
  if (migrated) {
    lines.push(escapeHtml(t('messages.migrated', lang)));
  }
  if (healthColorsShares()) {
    lines.push(escapeHtml(t('messages.healthColors', lang)));
  }
  return [
    ...lines.map((line) => `<div style="margin:2px 0">${line}</div>`),
    buildButtonGrid([
      button(t('buttons.menu', lang), COMMAND, { primary: true }),
      button(t('buttons.checkPage', lang), `${COMMAND} check all`, { primary: true }),
      helpButton(lang),
      button(t('buttons.settings', lang), `${COMMAND} settings`),
    ]),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) })),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on. Call once from the ready handler, after the handouts
 * are made (so the Help button can open the Help handout).
 *
 * @param {boolean} [migrated=false] True when 0.1 settings were carried over.
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage(migrated = false) {
  const s = getState();
  const lang = getLang();
  if (!s.notices.installed) {
    s.notices.installed = true;
    whisper(null, t('titles.menu', lang), buildWelcomeBody(lang, migrated));
    return 'welcome';
  }
  if (getSettings().showReadyMessage) {
    whisper(null, t('titles.menu', lang), buildReadyBody(lang));
    return 'ready';
  }
  return '';
}
