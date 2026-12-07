// Chat cards: the main menu, settings and help.

import {
  buildButton,
  buildDivider,
  buildRow,
  buildSecondaryButton,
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
import { TEMPLATES } from './build/templates.js';
import { LOCALE_DEFINITIONS, t } from './i18n.js';
import { helpHandoutLink } from './journals.js';
import { getLang, getSettings } from './state.js';
import { toText, truncate } from './utils.js';

// The settings card's sections and what is in each.
export const SETTING_SECTIONS = [
  ['general', ['language', 'profile', 'startupMessage']],
  [
    'token',
    ['hpBar', 'acBar', 'hitPoints', 'playersSeeHp', 'showName', 'resize', 'vision', 'defaultToken'],
  ],
  ['cards', ['rollsTo', 'cardStyle', 'critConfirm', 'links']],
];

/**
 * Turns text into something safe inside a roll query option.
 *
 * @param {string} text Text.
 * @returns {string} Text without characters a query would split on.
 */
function queryText(text) {
  return toText(text)
    .replaceAll(/[|,{}]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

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
    return TEMPLATES[value]
      ? TEMPLATES[value].name
      : t('choices.profile.custom', lang, { name: toText(value) });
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
 * Builds the command that copies a built-in sheet template into a handout,
 * with queries for the template and the new handout's name.
 *
 * @param {string} lang Locale.
 * @returns {string} Command.
 */
export function templateCommand(lang) {
  const sheets = Object.entries(TEMPLATES)
    .map(([key, def]) => `${queryText(def.name)},${key}`)
    .join('|');
  return `${COMMAND} template ?{${queryText(t('prompts.template', lang))}|${sheets}} ?{${queryText(t('prompts.templateName', lang))}|${queryText(t('prompts.templateDefault', lang))}}`;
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
    buildButton(t('buttons.importSelected', lang), COMMAND),
    buildSecondaryButton(
      t('buttons.importNamed', lang),
      `${COMMAND} --name ?{${queryText(t('prompts.name', lang))}}`
    ),
    buildSecondaryButton(
      t('buttons.importHandout', lang),
      `${COMMAND} --from-handout ${handoutQuery}`
    ),
    buildSecondaryButton(t('buttons.update', lang), `${COMMAND} --update`),
    buildDivider(),
    buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} config`),
    buildSecondaryButton(t('buttons.copyTemplate', lang), templateCommand(lang)),
    buildSecondaryButton(t('buttons.check', lang), `${COMMAND} check`),
    buildSecondaryButton(t('buttons.help', lang), `${COMMAND} help`),
    help ? buildSecondaryButton(t('buttons.helpHandout', lang), help) : '',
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
  const parts = [];
  for (const [section, keys] of SETTING_SECTIONS) {
    parts.push(buildSectionLabel(t(`sections.${section}`, lang)));
    for (const key of keys) {
      parts.push(
        buildRow(
          t(`settings.${key}`, lang),
          buildSecondaryButton(
            truncate(describeValue(key, s[key], lang), 26),
            settingCommand(key, s[key], lang)
          )
        )
      );
    }
  }
  parts.push(buildDivider());
  parts.push(buildButton(t('buttons.back', lang), `${COMMAND} menu`));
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
  const parts = [];
  for (const [args, key] of COMMAND_LIST) {
    parts.push(
      `<div style="margin:3px 0"><code>${`${COMMAND} ${args}`.trim().replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</code></div>`
    );
    parts.push(noteLine(t(`help.${key}`, lang)));
  }
  parts.push(buildDivider());
  if (help) {
    parts.push(buildSecondaryButton(t('buttons.helpHandout', lang), help));
  }
  parts.push(buildButton(t('buttons.back', lang), `${COMMAND} menu`));
  whisper(playerId, t('titles.help', lang), parts);
}
