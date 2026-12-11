// Journal handouts: the Help handout and the Command Deck. Both are GM-only.

import {
  AUTHOR_LINKS,
  COMMAND,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HELP_COMMANDS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTING_KEYS,
} from './constants.js';
import { button, buildButtonGrid } from './chat.js';
import { handoutHeader, link, list, STYLE, table, upsertHandout } from './handouts.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  isRtl,
  keepCodeLtr,
  keepLtr,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { getConfig } from './state.js';
import { escapeHtml, queryText } from './utils.js';

/**
 * Builds a Twemoji asset URL for a locale flag.
 *
 * @param {string} flag Unicode regional-indicator flag.
 * @returns {string} SVG asset URL or an empty string.
 */
function flagAssetUrl(flag) {
  const codepoints = Array.from(String(flag || '').trim())
    .map((character) => character.codePointAt(0).toString(16))
    .join('-');
  return codepoints
    ? `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg`
    : '';
}

// Aligned buttons: the Command Deck's groups are grids of four equal columns
// (the handout body is about 460 px wide), and every language button in the
// Help handout has one width.
const DECK_COLUMNS = 4;
const HANDOUT_BODY_PX = 460;
const LOCALE_BUTTON_LAYOUT =
  'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap;';

/**
 * Builds a flag image for a locale. An image is used because Roll20 on Windows
 * shows emoji flags as letter pairs.
 *
 * @param {object} locale Locale metadata.
 * @returns {string} Trusted locale flag HTML.
 */
function buildLocaleFlag(locale) {
  const label = escapeHtml(locale.flagLabel || locale.name);
  const url = flagAssetUrl(locale.flag);
  if (!url) {
    return '';
  }
  return `<img src="${escapeHtml(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
}

/**
 * Builds a Languages-table code cell that is also a button: it switches the
 * Mod to that language. The language in use has the primary look.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} set language ${locale.code}`;
  // One width for every code, so the buttons form a straight column.
  return `<a href="${escapeHtml(command)}" style="${style}${getCodeDirectionStyle(current)}${LOCALE_BUTTON_LAYOUT}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
}

/**
 * Builds the Help handout HTML.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML string.
 */
export function buildHelpHtml(locale) {
  const lang = getLocale(locale);
  const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
  const raw = (key) => tRaw(`handout.${key}`, lang);
  // Long commands wrap in a right-to-left language: the table would grow past
  // the handout's left edge, which cannot be scrolled to
  const codeStyle = isRtl(lang)
    ? `${STYLE.code}${getCodeDirectionStyle(lang)}white-space:normal;`
    : STYLE.code;
  const code = (text) => `<span style="${codeStyle}">${escapeHtml(text)}</span>`;
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;

  const commands = HELP_COMMANDS.map(([text, key]) => [
    code(`${COMMAND} ${text}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);

  const settings = SETTING_KEYS.map((key) => [
    code(key),
    escapeHtml(t(`settings.${key}.label`, lang)),
    escapeHtml(t(`settings.${key}.desc`, lang)),
  ]);

  const sheets = [
    [keepLtr(h('sheets.colSheet2014'), lang), h('sheets.where2014')],
    [keepLtr(h('sheets.colSheet2024'), lang), h('sheets.where2024')],
  ];

  const locales = LOCALE_DEFINITIONS.map((locale) => [
    buildLocaleButton(locale, lang),
    escapeHtml(locale.name),
    escapeHtml(locale.nativeName || locale.name),
  ]);
  const { original, maintainer } = AUTHOR_LINKS;

  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('sheets', `${table([t('handout.sheets.colSheet', lang), t('handout.sheets.colWhere', lang)], sheets, lang)}${list(raw('sheets.points'))}`)}
    ${section('players', list(raw('players.points')))}
    ${section('passOn', list(raw('passOn.points')))}
    ${section('party', list(raw('party.points')))}
    ${section('pools', list(raw('pools.points')))}
    ${section('markers', list(raw('markers.points')))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p><p style="${STYLE.p}">${h('commands.mods')}</p>${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands, lang)}`)}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings, lang)}`)}
    ${section('upgrading', list(raw('upgrading.points')))}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales, lang)}`)}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.patreon, 'Patreon')}</p>
       <p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>
       <p style="${STYLE.p}">${h('credits.support')}</p>`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
  </div>`;
  return keepCodeLtr(html, lang);
}

/**
 * Builds the Command Deck handout HTML.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML string.
 */
export function buildDeckHtml(locale) {
  const lang = getLocale(locale);
  const tr = (key, vars) => t(key, lang, vars);
  const btn = (key, args, dark = false) =>
    button(tr('buttons.' + key), `${COMMAND} ${args}`.trim(), { primary: !dark });
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, HANDOUT_BODY_PX)}`;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${tr('deck.subtitle')} • v${SCRIPT_VERSION}`)}
    ${group('menu.selected', 'deck.selectedDesc', [btn('give', 'give'), btn('remove', 'remove', true), btn('toggle', 'toggle', true), btn('spend', 'spend', true)])}
    ${group('deck.poolsTitle', 'deck.poolsDesc', [btn('give', `give ?{${queryText(tr('prompts.points'))}|1}`), btn('remove', `remove ?{${queryText(tr('prompts.points'))}|1}`, true), btn('spend', `spend ?{${queryText(tr('prompts.points'))}|1}`, true), btn('boost', `boost ?{${queryText(tr('prompts.bonus'))}|1}`, true), btn('pools', 'pools', true)])}
    ${group('menu.party', 'deck.partyDesc', [btn('party', 'party'), btn('partyAdd', 'party add', true), btn('partyRemove', 'party remove', true)])}
    ${group('menu.tools', 'deck.toolsDesc', [btn('menu', ''), btn('settings', 'set', true), btn('macro', 'macro', true), btn('sync', 'sync', true), btn('status', 'status', true), btn('help', 'help', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
}

/**
 * Creates or refreshes the Help and Command Deck handouts in the current
 * language.
 *
 * @returns {void}
 */
export function installHandouts() {
  const lang = getConfig().language;
  upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
  upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
}
