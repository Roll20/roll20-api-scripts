// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import {
  DECK_TITLE,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { t } from './i18n.js';
import { getCommand, getLang, getSettings, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Returns a link that opens a handout, or a command when the handout is missing.
 *
 * @param {string} name Handout name.
 * @param {string} fallback Command to run when there is no such handout.
 * @returns {string} Link target.
 */
function handoutTarget(name, fallback) {
  const handout = findObjs({ _type: 'handout', name })[0];
  return handout ? `http://journal.roll20.net/handout/${handout.id}` : fallback;
}

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @param {string} lang Locale.
 * @returns {string} HTML anchor.
 */
function helpButton(lang) {
  return buildSecondaryButton(
    t('buttons.help', lang),
    handoutTarget(HANDOUT_HELP_NAME, `${getCommand()} help`)
  );
}

/**
 * Returns the "Resizer x.y.z is ready." line.
 *
 * @param {string} lang Locale.
 * @returns {string} HTML.
 */
function readyLine(lang) {
  return `<div><strong>${escapeHtml(t('ready.body', lang, { version: SCRIPT_VERSION }))}</strong></div>`;
}

/**
 * Builds the ready card's body.
 *
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody() {
  const lang = getLang();
  const cmd = getCommand();
  return [
    readyLine(lang),
    buildButtonGrid(
      [
        buildButton(t('buttons.menu', lang), cmd),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${cmd} settings`),
        buildSecondaryButton(t('buttons.hideReady', lang), `${cmd} set showReadyMessage off`),
      ],
      2
    ),
  ];
}

/**
 * Builds the welcome card's body (first install, or the first start after an
 * upgrade from 0.0.9).
 *
 * @param {boolean} upgraded True when the game had Resizer 0.0.9.
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody(upgraded) {
  const lang = getLang();
  const cmd = getCommand();
  const intro = upgraded
    ? t('messages.upgraded', lang, { command: cmd })
    : t('messages.welcome', lang);
  return [
    readyLine(lang),
    `<div style="margin-top:3px">${escapeHtml(intro)}</div>`,
    buildButtonGrid(
      [
        buildButton(t('buttons.menu', lang), cmd),
        buildButton(DECK_TITLE, handoutTarget(HANDOUT_DECK_NAME, `${cmd} journal rebuild`)),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${cmd} settings`),
      ],
      2
    ),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) })),
  ];
}

/**
 * Whispers the GM the welcome card on first install (or after an upgrade from
 * 0.0.9), or the ready card when the setting is on. Call once at start-up,
 * after the handouts are made (so the buttons can open them).
 *
 * @param {boolean} [upgraded=false] True when the game had Resizer 0.0.9.
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage(upgraded = false) {
  const s = getState();
  if (!s.notices.installed || upgraded) {
    s.notices.installed = true;
    whisper(null, SCRIPT_NAME, buildWelcomeBody(upgraded));
    return 'welcome';
  }
  if (getSettings().showReadyMessage) {
    whisper(null, SCRIPT_NAME, buildReadyBody());
    return 'ready';
  }
  return '';
}
