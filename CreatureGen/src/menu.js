// Chat cards: the main menu, settings and help.

import {
  button,
  buildButtonGrid,
  buildButtonRows,
  buildDivider,
  buttonLines,
  VALUE_BUTTON_PX,
  buildSectionLabel,
  whisper,
} from './chat.js';
import { noteLine } from './cards.js';
import {
  BOOLEAN_SETTINGS,
  COMMAND,
  COMMAND_LIST,
  PROFILE_HANDOUT_PREFIX,
  SCRIPT_VERSION,
  SETTING_CHOICES,
} from './constants.js';
import { builtInTemplate, TEMPLATES } from './build/templates.js';
import { LOCALE_DEFINITIONS, t } from './i18n.js';
import { helpHandoutLink, queryText, templateCommand } from './journals.js';
import { getLang, getSettings } from './state.js';
import { toText } from './utils.js';

// The settings card's sections and what is in each.
export const SETTING_SECTIONS = [
  ['general', ['language', 'profile', 'showReadyMessage']],
  [
    'token',
    [
      'hpBar',
      'acBar',
      'hitPoints',
      'playersSeeHp',
      'showName',
      'resize',
      'vision',
      'defaultToken',
      'shareJournals',
    ],
  ],
  ['cards', ['rollsTo', 'cardStyle', 'critConfirm', 'links']],
];

/**
 * Lists the profile handouts in the game.
 *
 * @returns {string[]} Profile names.
 */
export function profileNames() {
  const prefix = PROFILE_HANDOUT_PREFIX.toLowerCase();
  return findObjs({ _type: 'handout' })
    .map((h) => toText(h.get('name')))
    .filter((n) => n.toLowerCase().startsWith(prefix))
    .map((n) => n.slice(PROFILE_HANDOUT_PREFIX.length).trim())
    .filter(Boolean);
}

/**
 * Describes a setting's value.
 *
 * @param {string} key Setting.
 * @param {*} value Value.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
export function describeValue(key, value, lang) {
  if (BOOLEAN_SETTINGS.includes(key)) {
    return t(value ? 'buttons.on' : 'buttons.off', lang);
  }
  if (key === 'hpBar' || key === 'acBar') {
    return value === 'none'
      ? t('choices.bar.none', lang)
      : t('choices.bar.bar', lang, { bar: value });
  }
  if (key in SETTING_CHOICES) {
    return t(`choices.${key}.${value}`, lang);
  }
  if (key === 'profile') {
    if (value === 'none') {
      return t('choices.profile.none', lang);
    }
    return (
      builtInTemplate(value)?.name || t('choices.profile.custom', lang, { name: toText(value) })
    );
  }
  if (key === 'language') {
    const def = LOCALE_DEFINITIONS.find((d) => d.code === value);
    return def?.nativeName || def?.name || value;
  }
  return toText(value);
}

/**
 * Builds the command a setting's button runs (with a query for its value).
 *
 * @param {string} key Setting.
 * @param {*} value Current value.
 * @param {string} lang Locale.
 * @returns {string} Command.
 */
function settingCommand(key, value, lang) {
  const set = `${COMMAND} config ${key}`;
  const label = queryText(t(`settings.${key}`, lang));
  if (BOOLEAN_SETTINGS.includes(key)) {
    return `${set} ${value ? 'off' : 'on'}`;
  }
  if (key in SETTING_CHOICES) {
    const options = SETTING_CHOICES[key]
      .map((v) => `${queryText(describeValue(key, v, lang))},${v}`)
      .join('|');
    return `${set} ?{${label}|${options}}`;
  }
  if (key === 'profile') {
    const options = ['none', ...Object.keys(TEMPLATES), ...profileNames()]
      .map((v) => `${queryText(describeValue(key, v, lang))},${queryText(v)}`)
      .join('|');
    return `${set} ?{${label}|${options}}`;
  }
  if (key === 'language') {
    const options = LOCALE_DEFINITIONS.map(
      (d) => `${queryText(d.nativeName || d.name)},${d.code}`
    ).join('|');
    return `${set} ?{${label}|${options}}`;
  }
  return set;
}

/**
 * Sends the main menu.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showMenu(playerId) {
  const lang = getLang();
  const help = helpHandoutLink();
  const handoutQuery = `?{${queryText(t('prompts.handout', lang))}}`;
  whisper(playerId, t('titles.menu', lang), [
    noteLine(t('menu.intro', lang)),
    buildSectionLabel(t('deck.importTitle', lang)),
    buildButtonGrid([
      button(t('buttons.importSelected', lang), COMMAND, { primary: true }),
      button(
        t('buttons.importNamed', lang),
        `${COMMAND} --name ?{${queryText(t('prompts.name', lang))}}`
      ),
      button(t('buttons.importHandout', lang), `${COMMAND} --from-handout ${handoutQuery}`),
    ]),
    buildSectionLabel(t('deck.updateTitle', lang)),
    buildButtonGrid([button(t('buttons.update', lang), `${COMMAND} --update`)]),
    buildSectionLabel(t('deck.templatesTitle', lang)),
    buildButtonGrid([
      button(t('buttons.copyTemplate', lang), templateCommand(lang)),
      button(t('buttons.check', lang), `${COMMAND} check`),
    ]),
    buildSectionLabel(t('menu.settingsTitle', lang)),
    buildButtonGrid([
      button(t('buttons.settings', lang), `${COMMAND} config`),
      button(t('buttons.help', lang), `${COMMAND} help`),
      help ? button(t('buttons.helpHandout', lang), help) : '',
    ]),
    buildDivider(),
    noteLine(t('menu.version', lang, { version: SCRIPT_VERSION })),
  ]);
}

/**
 * Sends the settings card.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showSettings(playerId) {
  const lang = getLang();
  const s = getSettings();
  const valueButton = (key) =>
    button(describeValue(key, s[key], lang), settingCommand(key, s[key], lang));
  // One height for every value button in the card, so they form one column
  const lines = buttonLines(
    SETTING_SECTIONS.flatMap(([, keys]) => keys.map(valueButton)),
    VALUE_BUTTON_PX
  );
  const parts = SETTING_SECTIONS.flatMap(([section, keys]) => [
    buildSectionLabel(t(`sections.${section}`, lang)),
    buildButtonRows(
      keys.map((key) => ({ label: t(`settings.${key}`, lang), button: valueButton(key) })),
      { lines }
    ),
  ]);
  parts.push(
    buildDivider(),
    buildButtonGrid([button(t('buttons.back', lang), `${COMMAND} menu`, { primary: true })])
  );
  whisper(playerId, t('titles.settings', lang), parts);
}

/**
 * Sends the help card: every command, and a link to the Help handout.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showHelp(playerId) {
  const lang = getLang();
  const help = helpHandoutLink();
  const parts = [buildSectionLabel(t('handout.commands.title', lang))];
  for (const [args, key] of COMMAND_LIST) {
    const command = (COMMAND + ' ' + args).trim().replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    parts.push(
      `<div style="margin:3px 0"><code>${command}</code></div>`,
      noteLine(t(`help.${key}`, lang))
    );
  }
  parts.push(
    buildDivider(),
    buildButtonGrid([
      help ? button(t('buttons.helpHandout', lang), help) : '',
      button(t('buttons.back', lang), `${COMMAND} menu`, { primary: true }),
    ])
  );
  whisper(playerId, t('titles.help', lang), parts);
}
