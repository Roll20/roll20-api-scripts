// The GM's menu, the settings card and the command list.

import {
  buildButton,
  buildButtonGrid,
  buildButtonRows,
  buildCommandHelp,
  buildSecondaryButton,
  whisper,
} from './chat.js';
import { COMMAND, HANDOUT_HELP_NAME, HELP_COMMANDS, SETTINGS } from './constants.js';
import { journalLink } from './handouts.js';
import { LOCALE_DEFINITIONS } from './i18n.js';
import { getConfig } from './state.js';
import { tr } from './text.js';
import { escapeHtml, queryText } from './utils.js';

/**
 * Returns a button that opens the Help handout, or runs `help` when the
 * handout is missing.
 *
 * @returns {object} Button from button().
 */
export function helpHandoutButton() {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
  return buildSecondaryButton(tr('buttons.help'), target);
}

/**
 * Sends the GM's menu.
 *
 * @returns {void}
 */
export function sendMainMenu() {
  whisper(
    null,
    tr('titles.menu'),
    [
      `<div>${escapeHtml(tr('menu.body'))}</div>`,
      buildButtonGrid(
        [
          buildButton(tr('buttons.test'), `${COMMAND} test`),
          buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`),
          buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
        ],
        2
      ),
    ],
    { key: 'menu' }
  );
}

/**
 * Returns the button that changes one setting.
 *
 * @param {string} key Setting.
 * @param {string} kind Setting kind (boolean or locale).
 * @param {*} value Current value.
 * @returns {object} Button from button().
 */
function settingButton(key, kind, value) {
  if (kind === 'boolean') {
    return buildSecondaryButton(
      tr(value ? 'values.on' : 'values.off'),
      `${COMMAND} set ${key} ${value ? 'off' : 'on'}`
    );
  }
  const label = queryText(tr(`settings.${key}.label`));
  const options = LOCALE_DEFINITIONS.map(
    (l) => `${queryText(l.nativeName || l.name)},${l.code}`
  ).join('|');
  return buildSecondaryButton(value, `${COMMAND} set ${key} ?{${label}|${options}}`);
}

/**
 * Sends the settings card.
 *
 * @returns {void}
 */
export function sendSettingsMenu() {
  const config = getConfig();
  const rows = SETTINGS.map(([key, kind]) => ({
    label: tr(`settings.${key}.label`),
    buttons: [settingButton(key, kind, config[key])],
  }));
  whisper(
    null,
    tr('titles.settings'),
    [
      buildButtonRows(rows),
      buildButtonGrid([buildSecondaryButton(tr('buttons.menu'), COMMAND)], 1),
    ],
    { key: 'settings' }
  );
}

/**
 * Sends the command list, with a link to the Help handout.
 *
 * @returns {void}
 */
export function sendHelp() {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  whisper(
    null,
    tr('titles.help'),
    [
      ...HELP_COMMANDS.map(([text, key]) =>
        buildCommandHelp(`${COMMAND} ${text}`.trim(), tr(`help.${key}`))
      ),
      // The translation keeps {handout}, which is then swapped for the link.
      `<div style="margin-top:6px">${escapeHtml(tr('help.handout')).replace('{handout}', journalLink(handout, HANDOUT_HELP_NAME))}</div>`,
    ],
    { key: 'help' }
  );
}
