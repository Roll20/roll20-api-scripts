// Chat cards: the menu, the settings and the command list. Buttons run the
// same commands a player can type; Roll20 queries (?{…}) ask for the values.

import {
  buildButton,
  buildButtonGrid,
  buildButtonRows,
  buildDivider,
  buildLocaleFlag,
  buildNote,
  buildRow,
  buildSecondaryButton,
  buildSectionLabel,
  whisper,
} from './chat.js';
import {
  ALLOWED_PRESETS,
  COMMAND,
  COMMAND_LIST,
  GM_COMMAND_LIST,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTING_CHOICES,
  SWAP_KEYS,
  TIME_KEYS,
} from './constants.js';
import { handoutName, handoutTarget } from './handouts.js';
import { LOCALE_DEFINITIONS, t } from './i18n.js';
import { getLang, getState } from './state.js';
import { escapeForChat, escapeHtml, toText } from './utils.js';

// Values shown in words; effects keep the names Roll20 gives them.
const VALUE_KEYS = {
  normal: 'values.visible',
  invisible: 'values.hidden',
  'gm-only': 'values.gmOnly',
  'all-players': 'values.allPlayers',
  'selected-users': 'values.chosenPlayers',
  none: 'values.none',
};

/**
 * Makes text safe inside a Roll20 query, where | , { and } have meaning.
 *
 * @param {string} text Label.
 * @returns {string} Safe label.
 */
export function queryText(text) {
  return String(text)
    .replaceAll(/[|,{}]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

/**
 * Builds a Roll20 drop-down query.
 *
 * @param {string} prompt Question.
 * @param {Array<[string, string]>} options Label and value pairs.
 * @param {string} [current] Value to offer first.
 * @returns {string} Query text.
 */
export function choiceQuery(prompt, options, current) {
  const sorted = [
    ...options.filter(([, value]) => value === current),
    ...options.filter(([, value]) => value !== current),
  ];
  const list = sorted.map(([label, value]) => `${queryText(label)},${value}`).join('|');
  return `?{${queryText(prompt)}|${list}}`;
}

/**
 * Lists the presets for a query.
 *
 * @param {string} lang Locale.
 * @returns {Array<[string, string]>} Label and value pairs.
 */
export function presetOptions(lang) {
  return ALLOWED_PRESETS.map((name) => [t(`presets.${name}`, lang), name]);
}

/**
 * Returns a player's name, or the ID when the player is not in the game.
 *
 * @param {string} id Player ID.
 * @returns {string} Name.
 */
export function playerName(id) {
  return toText(getObj('player', id)?.get('_displayname')) || id;
}

/**
 * Says what a setting's value is, as cards show it.
 *
 * @param {string} key Setting name.
 * @param {*} value Value.
 * @param {string} lang Locale.
 * @returns {string} Text such as "On", "Deutsch", "0.5 s" or "nova-magic".
 */
export function valueText(key, value, lang) {
  if (key === 'language') {
    const locale = LOCALE_DEFINITIONS.find((d) => d.code === value);
    return locale?.nativeName || locale?.name || String(value);
  }
  if (key === 'showReadyMessage') {
    return t(value ? 'menu.on' : 'menu.off', lang);
  }
  if (key === 'tokenInputUsers') {
    const names = Array.isArray(value) ? value.map(playerName) : [];
    return names.join(', ') || t('values.nobody', lang);
  }
  if (TIME_KEYS.includes(key)) {
    return t('values.seconds', lang, { count: value });
  }
  return VALUE_KEYS[value] ? t(VALUE_KEYS[value], lang) : String(value);
}

/**
 * Builds the buttons that swap the selected tokens: as saved, at once, and
 * with each preset.
 *
 * @param {string} lang Locale.
 * @returns {string[]} Buttons.
 */
function swapButtons(lang) {
  return [
    buildButton(t('buttons.swap', lang), COMMAND),
    buildButton(t('buttons.instant', lang), `${COMMAND} --instant`),
    ...presetOptions(lang)
      .filter(([, name]) => name !== 'none')
      .map(([label, name]) => buildSecondaryButton(label, `${COMMAND} --preset ${name}`)),
  ];
}

/**
 * Shows the menu.
 *
 * @param {string} playerId Who to show it to.
 * @param {boolean} isGM True to add the GM's buttons.
 * @returns {void}
 */
export function showMenu(playerId, isGM) {
  const lang = getLang();
  const help = buildSecondaryButton(t('buttons.help', lang), `${COMMAND} --help`);
  const gmButtons = [
    buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} --settings`),
    buildSecondaryButton(t('buttons.installMacro', lang), `${COMMAND} --install-macro`),
  ];
  whisper(playerId, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, [
    buildSectionLabel(t('menu.swapTitle', lang)),
    buildNote(t('menu.swapHint', lang)),
    buildButtonGrid(swapButtons(lang)),
    buildDivider(),
    buildButtonGrid(isGM ? [...gmButtons, help] : [help]),
  ]);
}

/**
 * Shows the look of one swap when it differs from the saved settings.
 *
 * @param {string} playerId Who to show it to.
 * @param {object} config Look of the swap.
 * @returns {void}
 */
export function showOverrides(playerId, config) {
  const lang = getLang();
  whisper(
    playerId,
    t('titles.override', lang),
    SWAP_KEYS.map((key) =>
      buildRow(t(`settings.${key}`, lang), escapeHtml(valueText(key, config[key], lang)))
    )
  );
}

/**
 * Builds the button that changes a setting, labelled with its value.
 *
 * @param {string} key Setting name.
 * @param {string} lang Locale.
 * @returns {string} Button.
 */
function settingButton(key, lang) {
  const value = getState()[key];
  const label = t(`settings.${key}`, lang);
  const text = valueText(key, value, lang);
  const set = (answer) => `${COMMAND} --set ${key} ${answer} --settings`;
  if (key === 'language') {
    const options = LOCALE_DEFINITIONS.map((d) => [d.nativeName || d.name, d.code]);
    const flag = buildLocaleFlag(LOCALE_DEFINITIONS.find((d) => d.code === lang));
    return buildSecondaryButton(text, set(choiceQuery(label, options, lang)), flag);
  }
  if (key === 'showReadyMessage') {
    return buildSecondaryButton(text, set(value ? 'off' : 'on'));
  }
  if (key === 'tokenInputUsers') {
    return buildSecondaryButton(
      text,
      `${COMMAND} --token-input-users ?{${queryText(t('queries.players', lang))}} --settings`
    );
  }
  if (TIME_KEYS.includes(key)) {
    return buildSecondaryButton(text, set(`?{${queryText(t('queries.seconds', lang))}|${value}}`));
  }
  const options = SETTING_CHOICES[key].map((choice) => [valueText(key, choice, lang), choice]);
  return buildSecondaryButton(text, set(choiceQuery(label, options, value)));
}

/**
 * Shows the settings.
 *
 * @param {string} playerId Who to show it to.
 * @returns {void}
 */
export function showSettings(playerId) {
  const lang = getLang();
  const rows = (keys) =>
    buildButtonRows(keys.map((key) => [t(`settings.${key}`, lang), settingButton(key, lang)]));
  const access = ['tokenInputAccess'];
  if (getState().tokenInputAccess === 'selected-users') {
    access.push('tokenInputUsers');
  }
  const presetQuery = choiceQuery(t('queries.preset', lang), presetOptions(lang));
  whisper(playerId, t('titles.settings', lang), [
    buildSectionLabel(t('menu.look', lang)),
    rows(SWAP_KEYS),
    buildButtonGrid([
      buildButton(
        t('buttons.savePreset', lang),
        `${COMMAND} --set preset ${presetQuery} --settings`
      ),
    ]),
    buildSectionLabel(t('menu.access', lang)),
    rows(access),
    buildSectionLabel(t('menu.general', lang)),
    rows(['language', 'showReadyMessage']),
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(t('buttons.checkSettings', lang), `${COMMAND} --check-settings`),
      buildSecondaryButton(t('buttons.resetSettings', lang), `${COMMAND} --reset-settings`),
      buildSecondaryButton(t('buttons.rebuild', lang), `${COMMAND} --rebuild-handouts`),
      buildSecondaryButton(t('buttons.menu', lang), `${COMMAND} --menu`),
    ]),
  ]);
}

/**
 * Shows the command list, with links to the handouts for the GM.
 *
 * @param {string} playerId Who to show it to.
 * @param {boolean} isGM True to add the GM's commands.
 * @returns {void}
 */
export function showHelp(playerId, isGM) {
  const lang = getLang();
  const rebuild = `${COMMAND} --rebuild-handouts`;
  const link = (kind) =>
    `<a href="${handoutTarget(kind, rebuild)}" style="color:inherit">${escapeHtml(handoutName(kind, lang))}</a>`;
  const rows = [...COMMAND_LIST, ...(isGM ? GM_COMMAND_LIST : [])].map(([options, key]) => {
    const command = escapeForChat(`${COMMAND} ${options}`.trim());
    const description = escapeHtml(t(`help.${key}`, lang));
    return `<div style="margin-bottom:4px"><code>${command}</code> – ${description}</div>`;
  });
  const handouts = [
    buildDivider(),
    `<div style="font-size:0.85em">${escapeHtml(t('menu.handouts', lang))} ${link('help')} • ${link('deck')}</div>`,
  ];
  whisper(playerId, t('titles.help', lang), [
    `<div style="font-size:0.9em">${rows.join('')}</div>`,
    ...(isGM ? handouts : []),
  ]);
}
