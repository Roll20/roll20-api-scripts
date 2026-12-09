// The Help and Command Deck handouts (GM only).

import {
  AUTHOR_LINKS,
  COMMAND,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_LOG_NAME,
  HANDOUT_PARTY_NAME,
  HANDOUT_SUPER_TRAY_NAME,
  HANDOUT_TRAY_NAME,
  HELP_COMMANDS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTINGS,
} from './constants.js';
import { STYLE, handoutButton, list, table, upsertHandout } from './handouts.js';
import { getDirectionStyle, getLocale, LOCALE_DEFINITIONS, t, tRaw } from './i18n.js';
import { getConfig } from './state.js';
import { escapeHtml, queryText } from './utils.js';

/**
 * Builds a flag image for a locale (Roll20 on Windows shows emoji flags as
 * letter pairs).
 *
 * @param {object} locale Locale metadata.
 * @returns {string} HTML.
 */
function buildLocaleFlag(locale) {
  const codepoints = Array.from(String(locale.flag || '').trim())
    .map((c) => c.codePointAt(0).toString(16))
    .join('-');
  if (!codepoints) {
    return '';
  }
  const label = escapeHtml(locale.flagLabel || locale.name);
  return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
}

/**
 * Builds the Help handout.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function buildHelpHtml(locale) {
  const lang = getLocale(locale);
  const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
  const raw = (key) => tRaw(`handout.${key}`, lang);
  const code = (text) => `<span style="${STYLE.code}">${escapeHtml(text)}</span>`;
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(`${key}.heading`)}</h2>${body}`;
  const commands = HELP_COMMANDS.map(([text, key]) => [
    code(`${COMMAND} ${text}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);
  const settings = SETTINGS.map(([key]) => [
    code(key),
    escapeHtml(t(`settings.${key}.label`, lang)),
    escapeHtml(t(`settings.${key}.desc`, lang)),
  ]);
  const locales = LOCALE_DEFINITIONS.map((l) => [
    `${buildLocaleFlag(l)}${code(l.code)}`,
    escapeHtml(l.name),
    escapeHtml(l.nativeName || l.name),
  ]);
  const handouts = [
    [HANDOUT_PARTY_NAME, 'handouts.party'],
    [HANDOUT_SUPER_TRAY_NAME, 'handouts.superTray'],
    [HANDOUT_TRAY_NAME, 'handouts.tray'],
    [HANDOUT_LOG_NAME, 'handouts.log'],
    [HANDOUT_DECK_NAME, 'handouts.deck'],
  ].map(([name, key]) => [escapeHtml(name), h(key)]);
  const { maintainer } = AUTHOR_LINKS;
  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✥ ${SCRIPT_NAME} ✥</h1>
      <p style="${STYLE.subtitle}">${h('versionLabel')} ${SCRIPT_VERSION} • ${h('subtitle')}</p>
    </div>
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('cards', list(raw('cards.points')))}
    ${section('players', list(raw('players.points')))}
    ${section('group', list(raw('group.points')))}
    ${section('deathSaves', list(raw('deathSaves.points')))}
    ${section('trays', list(raw('trays.points')))}
    ${section('triggers', list(raw('triggers.points')))}
    ${section('systems', list(raw('systems.points')))}
    ${section('handouts', table([t('handout.handouts.colName', lang), t('handout.handouts.colDesc', lang)], handouts))}
    ${section('mods', list(raw('mods.points')))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p>${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings)}`)}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales)}`)}
    ${section('credits', `<p style="${STYLE.p}">${h('credits.maintainer')} <a href="${maintainer.profile}" style="${STYLE.link}">${maintainer.name}</a> • <a href="${maintainer.github}" style="${STYLE.link}">GitHub</a></p><p style="${STYLE.p}">${h('credits.thanks')}</p>`)}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
  </div>`;
}

/**
 * Builds the Command Deck handout.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function buildDeckHtml(locale) {
  const lang = getLocale(locale);
  const tr = (key, vars) => t(key, lang, vars);
  const btn = (key, args, dark = false) =>
    handoutButton(tr(`buttons.${key}`), `${COMMAND} ${args}`.trim(), dark);
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div><div>${buttons.join('')}</div>`;
  const dice = queryText(tr('prompts.dice'));
  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✥ ${SCRIPT_NAME} ✥</h1>
      <p style="${STYLE.subtitle}">${escapeHtml(tr('deck.subtitle'))} • v${SCRIPT_VERSION}</p>
    </div>
    ${group('menu.rolls', 'deck.rollsDesc', [btn('menu', ''), btn('rollSelected', 'kinds --selected', true), btn('groupRoll', 'kinds --group', true), btn('deathSaves', 'deathsaves', true)])}
    ${group('deck.diceTitle', 'deck.diceDesc', [btn('diceSecret', `dice ?{${dice}|1d20} --sr`), btn('diceSuper', `dice ?{${dice}|1d20} --ssr`, true), btn('trays', 'tray', true)])}
    ${group('deck.partyTitle', 'deck.partyDesc', [btn('party', 'party'), btn('log', 'log', true)])}
    ${group('deck.triggersTitle', 'deck.triggersDesc', [btn('triggers', 'trigger list'), btn('triggerReset', 'trigger reset', true)])}
    ${group('menu.tools', 'deck.toolsDesc', [btn('settings', 'set', true), btn('check', 'check', true), btn('status', 'status', true), btn('help', 'help', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
}

/**
 * Creates or refreshes the Help and Command Deck handouts.
 *
 * @returns {void}
 */
export function installHandouts() {
  const lang = getConfig().language;
  upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
  upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
}
