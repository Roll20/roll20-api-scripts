// The welcome card (first install, upgrade from 3.x) and the ready card (each
// sandbox start, when the GM turns on "Show the ready message at load"). House
// pattern shared by MidNiteShadow7's Mods: off by default; Menu, Help,
// Settings and Hide-at-load buttons.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import {
  COMMAND,
  HANDOUT_HELP_NAME,
  MACRO_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { t } from './i18n.js';
import { getLang, getSettings, getState } from './state.js';
import { escapeHtml } from './utils.js';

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
 * @returns {string} HTML.
 */
export function buildReadyBody(lang) {
  const grid = buildButtonGrid(
    [
      buildButton(t('buttons.menu', lang), COMMAND),
      helpButton(lang),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
      buildSecondaryButton(
        t('buttons.hideReady', lang),
        `${COMMAND} set-setting showReadyMessage off`
      ),
    ],
    2
  );
  const body = escapeHtml(t('ready.body', lang, { version: SCRIPT_VERSION }));
  return `<div>${body}</div>${grid}`;
}

/**
 * Builds the welcome card's body.
 *
 * @param {string} lang Locale code.
 * @param {object} start What happened at start.
 * @param {boolean} start.upgraded The game was upgraded from 3.x.
 * @returns {string} HTML.
 */
export function buildWelcomeBody(lang, { upgraded }) {
  const lines = [t('messages.readyHint', lang, { macro: MACRO_NAME })];
  if (getSettings().theme === 'auto') {
    lines.push(t('messages.chooseTheme', lang));
  }
  if (upgraded) {
    lines.push(t('messages.upgraded', lang, { version: SCRIPT_VERSION }));
  }
  const grid = buildButtonGrid(
    [
      buildButton(t('buttons.menu', lang), COMMAND),
      buildButton(t('buttons.trapMaker', lang), `${COMMAND} trapmaker`),
      helpButton(lang),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
    ],
    2
  );
  const hint = t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) });
  const text = lines.map((l) => '<div>' + l + '</div>').join('');
  return `${text}${grid}${buildNote(hint)}`;
}

/**
 * Whispers the GM the welcome card on first install, after an upgrade or when
 * the 3.x macro was replaced; otherwise the ready card when the setting is on.
 * Call once from the ready handler, after the handouts are made (so the Help
 * button can open the Help handout).
 *
 * @param {object} start What happened at start.
 * @param {boolean} start.fresh A new game.
 * @param {boolean} start.upgraded The game was upgraded from 3.x.
 * @param {boolean} start.hadOldMacro The 3.x macro was replaced.
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage({ fresh, upgraded, hadOldMacro }) {
  const lang = getLang();
  const s = getState();
  if (fresh || upgraded || hadOldMacro || !s.notices.installed) {
    s.notices.installed = true;
    whisper(null, t('titles.ready', lang), buildWelcomeBody(lang, { upgraded }));
    return 'welcome';
  }
  if (getSettings().showReadyMessage === 'on') {
    whisper(null, SCRIPT_NAME, buildReadyBody(lang));
    return 'ready';
  }
  return '';
}
