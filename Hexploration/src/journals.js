// Journal handouts: the Help handout and the Command Deck.

import {
  AUTHOR_LINKS,
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_CARD_BG_BOTTOM,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  COMMAND,
  DEFAULT_CONFIG,
  DEMO_GIF_URL,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  PAGE_SETTING_KEYS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { button, buildButtonGrid, HANDOUT_BODY_PX } from './buttons.js';
import { buildLocaleFlag } from './chat.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  isRtl,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  SUPPORTED_LOCALES,
  t,
  tRaw,
} from './i18n.js';
import { getConfig } from './state.js';
import { escapeHtml } from './utils.js';

const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
  p: `color:${COLOR_TEXT};margin:6px 0;`,
  li: `color:${COLOR_TEXT};margin:3px 0;`,
  table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
  descRtl: `color:${COLOR_MUTED};font-size:0.85em;margin:0 8px 4px 0;`,
};

// The text that names each handout after "Hexploration - ".
const HANDOUT_NAME_KEYS = { help: 'buttons.help', deck: 'buttons.deck' };
const ENGLISH_HANDOUT_NAMES = { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME };

// Command Deck names that earlier 2.1.0 translations gave the handout, before
// every Mod settled on one word per language (2026-12-12); still found and
// renamed.
const FORMER_DECK_NAMES = [
  'Opdragdek',
  'Befehlsdeck',
  'Tableau de commandes',
  'Plancia comandi',
  'Opdrachtendeck',
];

/**
 * Returns a handout's name in a language, such as "Hexploration - Hilfe".
 *
 * @param {'help'|'deck'} kind Which handout.
 * @param {string} [locale] Locale code; the GM's language when left out.
 * @returns {string} Handout name.
 */
export function handoutName(kind, locale = getConfig().language) {
  return `${SCRIPT_NAME} - ${t(HANDOUT_NAME_KEYS[kind], getLocale(locale))}`;
}

/**
 * Returns every name a handout may have, in any language.
 *
 * @param {'help'|'deck'} kind Which handout.
 * @returns {Set<string>} Handout names.
 */
function knownHandoutNames(kind) {
  return new Set([
    ENGLISH_HANDOUT_NAMES[kind],
    ...SUPPORTED_LOCALES.map((locale) => handoutName(kind, locale)),
    ...(kind === 'deck' ? FORMER_DECK_NAMES.map((name) => `${SCRIPT_NAME} - ${name}`) : []),
  ]);
}

/**
 * Builds a handout's header: the title and a line of small print under it
 * (both escaped). The Mod's icon is the handout's journal avatar, which Roll20
 * shows above the notes and in the Journal list, so the header does not repeat it.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML string.
 */
function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

// Width of the Languages table's code column, used to size its buttons.
const LOCALE_CODE_PX = 90;

/**
 * Builds a language's code cell in the Languages table: a button that
 * switches to that language, highlighted for the language in use. Every
 * code button fills the column's width and has the same one-line height.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale in use.
 * @returns {string} HTML table holding the button.
 */
export function buildLocaleButton(locale, current) {
  const command = `${COMMAND} set language ${locale.code}`;
  const code = button(locale.code, command, {
    primary: locale.code === current,
    prefixHtml: buildLocaleFlag(locale),
  });
  return buildButtonGrid([code], 1, LOCALE_CODE_PX);
}

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function table(headings, rows, lang) {
  // A heading starts the line, over its column
  const th = isRtl(lang) ? `${STYLE.th}text-align:right;` : STYLE.th;
  const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
  const body = rows
    .map((cells) => cells.map((c) => `<td style="${STYLE.td}">${c}</td>`).join(''))
    .map((cellsHtml) => `<tr>${cellsHtml}</tr>`)
    .join('');
  return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/**
 * Builds a paragraph list from a translated array.
 *
 * @param {*} items Translated value (array of strings expected).
 * @param {boolean} [ordered=false] Use a numbered list.
 * @returns {string} HTML string.
 */
function list(items, ordered = false) {
  const tag = ordered ? 'ol' : 'ul';
  const lis = (Array.isArray(items) ? items : [])
    .map((item) => `<li style="${STYLE.li}">${escapeHtml(item)}</li>`)
    .join('');
  return `<${tag}>${lis}</${tag}>`;
}

/**
 * Builds a link.
 *
 * @param {string} url URL.
 * @param {string} label Link text.
 * @returns {string} HTML anchor.
 */
function link(url, label) {
  return `<a href="${escapeHtml(url)}" style="${STYLE.link}">${escapeHtml(label)}</a>`;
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
  const code = (text) =>
    `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
  const section = (key, body) => {
    const heading = h(`${key}.heading`);
    return `<h2 style="${STYLE.h2}">${heading}</h2>${body}`;
  };

  const commands = [
    ['', 'menu'],
    ['fill', 'fill'],
    ['fill inverse', 'fillInverse'],
    ['undo', 'undo'],
    ['reveal', 'reveal'],
    ['reveal page', 'revealPage'],
    ['conceal', 'conceal'],
    ['explore', 'explore'],
    ['reset page', 'resetPage'],
    ['name <text>', 'name'],
    ['mark', 'mark'],
    ['unmark', 'unmark'],
    ['place <name>', 'place'],
    ['explorer', 'explorer'],
    ['explorer off', 'explorerOff'],
    ['set <setting> <value>', 'set'],
    ['page set <setting> <value>', 'pageSet'],
    ['page clear', 'pageClear'],
    ['rescan', 'rescan'],
    ['calibrate', 'calibrate'],
    ['calibrate reset', 'calibrateReset'],
    ['status', 'status'],
    ['journal rebuild', 'journal'],
    ['help', 'help'],
  ].map(([cmd, key]) => [code(`${COMMAND} ${cmd}`.trim()), escapeHtml(t(`help.${key}`, lang))]);

  const settings = Object.keys(DEFAULT_CONFIG).map((key) => [
    code(key),
    escapeHtml(t(`settings.${key}.label`, lang)),
    escapeHtml(t(`settings.${key}.desc`, lang)) +
      (PAGE_SETTING_KEYS.includes(key) ? ` <em>${h('settings.perPage')}</em>` : ''),
  ]);

  const legacyCommands = [
    ['!hexploration_showMenuMain', `${COMMAND}`],
    ['!hexploration_fillPoly', `${COMMAND} fill`],
    ['!hexploration_fillInversePoly', `${COMMAND} fill inverse`],
    ['!hexploration_hexModifyProperty name&&…', `${COMMAND} name …`],
    ['!hexploration_configModifyProperty …', `${COMMAND} set …`],
  ].map(([v1, v2]) => [code(v1), code(v2)]);

  const locales = LOCALE_DEFINITIONS.map((locale) => [
    buildLocaleButton(locale, lang),
    escapeHtml(locale.name),
    escapeHtml(locale.nativeName || locale.name),
  ]);
  const { original, maintainer } = AUTHOR_LINKS;

  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(`⬢ ${SCRIPT_NAME} ⬢`, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p><p style="${STYLE.p}">${link(DEMO_GIF_URL, t('handout.overview.demo', lang))}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p><p style="${STYLE.p}">${h('commands.mods')}</p>${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands, lang)}`)}
    ${section('revealing', list(raw('revealing.points')))}
    ${section('locations', list(raw('locations.points')))}
    ${section('places', list(raw('places.points')))}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings, lang)}`)}
    ${section('jumpgate', list(raw('jumpgate.points')))}
    ${section('upgrading', `${list(raw('upgrading.points'))}${table([t('handout.upgrading.colV1', lang), t('handout.upgrading.colV2', lang)], legacyCommands, lang)}`)}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')}</p><p style="${STYLE.p}">${h('languages.switch')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colLanguage', lang), t('handout.languages.colNative', lang)], locales, lang)}`)}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.marketplace, t('handout.credits.marketplace', lang))}</p>
       <p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>
       <p style="${STYLE.p}">${h('credits.support')}</p>`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: handoutName('deck', lang) })}</div>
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
  const btn = (key, cmd, dark = false) =>
    button(tr(`buttons.${key}`), `${COMMAND} ${cmd}`.trim(), { primary: !dark });
  const namePrompt = `name ?{${tr('prompts.name')}}`;
  const placePrompt = `place ?{${tr('prompts.place')}}`;
  const descStyle = isRtl(lang) ? STYLE.descRtl : STYLE.desc;
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${descStyle}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, 3, HANDOUT_BODY_PX)}`;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(`⬢ ${SCRIPT_NAME} ⬢`, `${tr('buttons.deck')} • v${SCRIPT_VERSION}`)}
    ${group('menu.draw', 'deck.drawDesc', [btn('fill', 'fill'), btn('fillInverse', 'fill inverse'), btn('undo', 'undo', true)])}
    ${group('menu.reveal', 'deck.revealDesc', [btn('reveal', 'reveal'), btn('conceal', 'conceal'), btn('explore', 'explore'), btn('revealPage', 'reveal page', true), btn('resetPage', 'reset page', true)])}
    ${group('menu.locations', 'deck.placesDesc', [btn('mark', 'mark'), btn('unmark', 'unmark', true), btn('name', namePrompt), btn('place', placePrompt), btn('explorer', 'explorer'), btn('explorerOff', 'explorer off', true)])}
    ${group('menu.tools', 'deck.toolsDesc', [btn('settings', 'set', true), btn('pageSettings', 'page', true), btn('status', 'status', true), btn('rescan', 'rescan', true), btn('calibrate', 'calibrate', true), btn('calibrateReset', 'calibrate reset', true), btn('help', 'help', true), btn('menu', '', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: handoutName('help', lang) }))}</div>
  </div>`;
}

/**
 * Creates or updates a handout under its name in the GM's language. The
 * handout is found under its name in any language, and renamed; copies are
 * removed.
 *
 * @param {'help'|'deck'} kind Which handout.
 * @param {string} html Handout notes HTML.
 * @param {string} lang Locale code.
 * @returns {void}
 */
function upsertHandout(kind, html, lang) {
  const name = handoutName(kind, lang);
  const known = knownHandoutNames(kind);
  const existing = findObjs({ _type: 'handout' })
    .filter((handout) => known.has(handout.get('name')))
    .sort((a, b) => Number(b.get('name') === name) - Number(a.get('name') === name));
  const [primary, ...duplicates] = existing;
  const handout = primary || createObj('handout', { name, avatar: HANDOUT_ICON });
  if (!handout) {
    return;
  }
  handout.set('name', name);
  handout.set({ inplayerjournals: '', controlledby: '' });
  if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
    handout.set('avatar', HANDOUT_ICON);
  }
  handout.set('notes', html);
  for (const dup of duplicates) {
    dup.remove();
  }
}

/**
 * Creates or refreshes the Help and Command Deck handouts in the current language.
 *
 * @returns {void}
 */
export function installHandouts() {
  const lang = getConfig().language;
  upsertHandout('help', buildHelpHtml(lang), lang);
  upsertHandout('deck', buildDeckHtml(lang), lang);
}
