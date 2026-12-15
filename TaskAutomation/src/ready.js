// The start-up cards: the welcome card (first install) and the ready card
// (each sandbox start, when the GM turns on "Show the ready message at
// load"). House pattern for every Mod: off by default; Menu, Help, Settings
// and Hide-at-load buttons. News the GM must see (a migration, a recovery
// summary) is always sent, on the ready card.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { getConfig, getState } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @param {string} lang Locale.
 * @returns {string} HTML anchor.
 */
function helpButton(lang) {
  const id = getState().dashboard.helpHandoutId;
  const target = id ? `http://journal.roll20.net/handout/${id}` : `${COMMAND} help`;
  return buildSecondaryButton(t('buttons.help', lang), target);
}

/**
 * Builds the bold "is ready" line.
 *
 * @param {string} lang Locale.
 * @returns {string} HTML.
 */
function readyLine(lang) {
  const text = t('ready.body', lang, { name: SCRIPT_NAME, version: SCRIPT_VERSION });
  return `<div><strong>${escapeHtml(text)}</strong></div>`;
}

/**
 * Builds the ready card's body: the ready line, any news, and Menu, Help,
 * Settings and Hide at load buttons. When the card is only sent for news
 * (the setting is off), Hide at load becomes a note on turning it on.
 *
 * @param {string[]} notices Extra lines (trusted HTML) the GM must see.
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody(notices, lang) {
  const showing = getConfig().showReadyMessage === true;
  const buttons = [
    buildButton(t('buttons.menu', lang), COMMAND),
    helpButton(lang),
    buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} config show`),
  ];
  if (showing) {
    buttons.push(
      buildSecondaryButton(
        t('buttons.hideReady', lang),
        `${COMMAND} config set showReadyMessage off`
      )
    );
  }
  const parts = [readyLine(lang), ...notices, buildButtonGrid(buttons, 2)];
  if (!showing) {
    parts.push(buildNote(t('ready.hint', lang)));
  }
  return parts;
}

/**
 * Builds the welcome card's body (first install only): the ready line, the
 * getting-started hint, Menu, Templates, Help and Settings, and a note on
 * turning the ready card on.
 *
 * @param {string[]} notices Extra lines (trusted HTML) the GM must see.
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody(notices, lang) {
  return [
    readyLine(lang),
    ...notices,
    `<div>${escapeHtml(t('messages.readyHint', lang))}</div>`,
    buildButtonGrid(
      [
        buildButton(t('buttons.menu', lang), COMMAND),
        buildButton(t('buttons.templates', lang), `${COMMAND} template list`),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} config show`),
      ],
      2
    ),
    buildNote(t('ready.hint', lang)),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on or there is news to tell. Call once at the end of
 * start-up, after the handouts are made (so Help can open its handout).
 *
 * @param {{fresh: boolean, notices: string[]}} info Whether this is a first
 *   install, and lines the GM must see.
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage({ fresh, notices }) {
  const lang = getConfig().language;
  const title = `${SCRIPT_NAME} v${SCRIPT_VERSION}`;
  if (fresh) {
    whisper(null, title, buildWelcomeBody(notices, lang));
    return 'welcome';
  }
  if (getConfig().showReadyMessage === true || notices.length > 0) {
    whisper(null, title, buildReadyBody(notices, lang));
    return 'ready';
  }
  return '';
}
