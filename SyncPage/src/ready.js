// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, HANDOUT_HELP_NAME, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { t } from './i18n.js';
import { getLang, getSetting, getState } from './state.js';
import { escapeForChat, queryText } from './utils.js';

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
  return buildSecondaryButton(t('buttons.help', lang), target);
}

/**
 * Builds the lines that report a carried-over 0.1 set-up.
 *
 * @param {object|null} migrated What migrateLegacy carried over.
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
function migratedLines(migrated, lang) {
  if (!migrated) {
    return [];
  }
  const lines = [
    t('messages.migrated', lang, {
      groups: migrated.groups,
      links: migrated.links,
      hidden: migrated.hidden,
    }),
  ];
  if (migrated.trueCopy) {
    lines.push(t('messages.trueCopyGone', lang));
  }
  return lines.map((l) => `<div style="margin-top:4px">${escapeForChat(l)}</div>`);
}

/**
 * Builds the ready card's body.
 *
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
export function buildReadyBody(lang) {
  return [
    `<div>${escapeForChat(t('ready.body', lang, { version: SCRIPT_VERSION }))}</div>`,
    buildButtonGrid(
      [
        buildButton(t('buttons.menu', lang), COMMAND),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
        buildSecondaryButton(t('buttons.hideReady', lang), `${COMMAND} set showReadyMessage off`),
      ],
      2
    ),
  ];
}

/**
 * Builds the welcome card's body (first install only).
 *
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
export function buildWelcomeBody(lang) {
  const nameQuery = `?{${queryText(t('queries.groupName', lang))}}`;
  return [
    `<div>${escapeForChat(t('welcome.body', lang, { version: SCRIPT_VERSION }))}</div>`,
    buildButtonGrid(
      [
        buildButton(t('buttons.menu', lang), COMMAND),
        buildButton(t('buttons.createGroup', lang), `${COMMAND} group create ${nameQuery}`),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
      ],
      2
    ),
    buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) })),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on. A carried-over 0.1 set-up is always reported. Call once
 * from the ready handler, after the handouts are made (so the Help button
 * can open the Help handout).
 *
 * @param {object|null} [migrated] What migrateLegacy carried over.
 * @returns {'welcome'|'ready'|'migrated'|''} Which card was sent.
 */
export function sendStartMessage(migrated = null) {
  const s = getState();
  const lang = getLang();
  if (!s.notices.installed) {
    s.notices.installed = true;
    whisper(null, SCRIPT_NAME, [...buildWelcomeBody(lang), ...migratedLines(migrated, lang)]);
    return 'welcome';
  }
  if (getSetting('showReadyMessage')) {
    whisper(null, SCRIPT_NAME, [...buildReadyBody(lang), ...migratedLines(migrated, lang)]);
    return 'ready';
  }
  if (migrated) {
    whisper(null, SCRIPT_NAME, migratedLines(migrated, lang));
    return 'migrated';
  }
  return '';
}
