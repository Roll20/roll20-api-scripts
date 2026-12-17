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
import { HANDOUT_BODY_PX, button, buildButtonGrid } from './buttons.js';
import { STYLE, handoutButton, handoutHeader, list, table, upsertHandout } from './handouts.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { getConfig } from './state.js';
import { escapeHtml, queryText } from './utils.js';

// Width of a language code button in the Help handout's Languages table.
const LOCALE_BUTTON_PX = 80;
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
 * Builds the first cell of a Languages table row: the flag and code as a
 * button that switches the Mod to that language. The language in use is a
 * primary button; the others are secondary ones. Each fills its table cell,
 * so the column of buttons is one width and one height.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML table holding the button.
 */
export function buildLocaleButton(locale, current) {
  const code = button(locale.code, `${COMMAND} set language ${locale.code}`, {
    primary: locale.code === current,
    prefixHtml: buildLocaleFlag(locale),
  });
  // A one-button grid in a fixed-width box, so every code button is one size.
  return `<div style="width:${LOCALE_BUTTON_PX}px">${buildButtonGrid([code], 1, LOCALE_BUTTON_PX)}</div>`;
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
  const code = (text) =>
    `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;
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
    buildLocaleButton(l, lang),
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
  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('cards', list(raw('cards.points')))}
    ${section('players', list(raw('players.points')))}
    ${section('group', list(raw('group.points')))}
    ${section('deathSaves', list(raw('deathSaves.points')))}
    ${section('trays', list(raw('trays.points')))}
    ${section('triggers', list(raw('triggers.points')))}
    ${section('systems', list(raw('systems.points')))}
    ${section('handouts', table([t('handout.handouts.colName', lang), t('handout.handouts.colDesc', lang)], handouts, lang))}
    ${section('mods', list(raw('mods.points')))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p>${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands, lang)}`)}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings, lang)}`)}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales, lang)}`)}
    ${section('credits', `<p style="${STYLE.p}">${h('credits.maintainer')} <a href="${maintainer.profile}" style="${STYLE.link}">${maintainer.name}</a> • <a href="${maintainer.github}" style="${STYLE.link}">GitHub</a></p><p style="${STYLE.p}">${h('credits.thanks')}</p>`)}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
  </div>`;
  return keepCodeLtr(html, lang);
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
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, 3, HANDOUT_BODY_PX)}`;
  const dice = queryText(tr('prompts.dice'));
  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${tr('deck.subtitle')} • v${SCRIPT_VERSION}`)}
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
