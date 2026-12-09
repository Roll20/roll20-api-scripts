// Journal handouts: the Help handout and the Command Deck. Both are rebuilt on
// every start and when the language changes, so they always match the
// installed version.

import { buildButtonGrid, buildLocaleFlag, HANDOUT_LINE_CHARS } from './chat.js';
import {
  AUTHOR_LINKS,
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  COMMAND,
  DECK_TITLE,
  DEFAULT_SETTINGS,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  MACRO_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { getDirectionStyle, getLocale, LOCALE_DEFINITIONS, t, tRaw } from './i18n.js';
import { COMMAND_LIST } from './menu.js';
import { getLang } from './state.js';
import { escapeHtml } from './utils.js';

// Buttons in a row of the Command Deck. With 2, the groups of 6, 5 and 1
// buttons leave no gaps: a single last button spans the row.
const DECK_COLUMNS = 2;

const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
  h3: `color:${COLOR_HEADER_TEXT};margin:12px 0 4px 0;font-size:1.05em;`,
  p: `color:${COLOR_TEXT};margin:6px 0;`,
  li: `color:${COLOR_TEXT};margin:3px 0;`,
  table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  code: 'font-family:monospace;color:#d9c2ff;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
};

// Sections of the Help handout, in order. Each has a heading and either a
// body paragraph or a list of points in the locale (handout.<key>).
const SECTIONS = [
  ['overview', 'body'],
  ['quickStart', 'steps'],
  ['trapMaker', 'points'],
  ['triggers', 'points'],
  ['activation', 'points'],
  ['targets', 'points'],
  ['scenery', 'points'],
  ['detection', 'points'],
  ['rearm', 'points'],
  ['chains', 'points'],
  ['companions', 'points'],
  ['themes', 'points'],
];

// The public functions listed in the handout's API table.
const API_ROWS = [
  ['activate(trap, options)', 'activate'],
  ['on(event, fn)', 'on'],
  ['rearm(trap, options)', 'rearm'],
  ['resetDetection(trap)', 'resetDetection'],
  ['lockPickFailed(report)', 'lockPickFailed'],
  ['getTrapsOnPage(pageId)', 'getTrapsOnPage'],
  ['registerTheme(theme)', 'registerTheme'],
];

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped here).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @returns {string} HTML string.
 */
function table(headings, rows) {
  const head = headings.map((h) => `<th style="${STYLE.th}">${escapeHtml(h)}</th>`).join('');
  const cell = (c) => `<td style="${STYLE.td}">${c}</td>`;
  const body = rows.map((cells) => `<tr>${cells.map(cell).join('')}</tr>`).join('');
  return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/**
 * Builds a list from a translated array.
 *
 * @param {*} items Translated value (an array of strings).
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
 * Builds a handout's header: the Mod's name and a subtitle. The Mod icon is
 * the handout's journal avatar, which Roll20 shows above the notes, so it is
 * not repeated here (house style).
 *
 * @param {string} subtitle Subtitle HTML (trusted).
 * @returns {string} HTML string.
 */
function handoutHeader(subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">✦ ${SCRIPT_NAME} ✦</h1><p style="${STYLE.subtitle}">${subtitle}</p></div>`;
}

/**
 * Builds the first cell of a Languages table row: the flag and code as a
 * button that switches the Mod to that language. The language in use is a
 * primary button; the others are secondary ones.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} lang ${locale.code}`;
  const label = escapeHtml(locale.code);
  // Fills the Code column, so every code button has the same width.
  return `<a href="${escapeHtml(command)}" style="${style}white-space:nowrap;display:block;margin:0;text-align:center;">${buildLocaleFlag(locale)}${label}</a>`;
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
  const code = (text) => `<span style="${STYLE.code}">${escapeHtml(text)}</span>`;
  const p = (key, vars) => `<p style="${STYLE.p}">${h(key, vars)}</p>`;
  const section = (key, body) => {
    const heading = h(`${key}.heading`);
    return `<h2 style="${STYLE.h2}">${heading}</h2>${body}`;
  };

  const sections = SECTIONS.map(([key, kind]) =>
    section(
      key,
      kind === 'body'
        ? p(`${key}.body`, { macro: MACRO_NAME })
        : list(raw(`${key}.${kind}`), kind === 'steps')
    )
  ).join('');
  const commands = COMMAND_LIST.map(([cmd, key]) => [
    code(`${COMMAND} ${cmd}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);
  const settings = Object.keys(DEFAULT_SETTINGS).map((key) => [
    code(key),
    escapeHtml(t(`handout.settings.rows.${key}`, lang)),
  ]);
  const api = API_ROWS.map(([fn, key]) => [
    code(`ItsATrap.${fn}`),
    escapeHtml(t(`handout.api.rows.${key}`, lang)),
  ]);
  const keywords = [
    'TRAP_ID',
    'VICTIM_ID',
    'VICTIM_CHAR_ID',
    'VICTIM_CHAR_NAME',
    'TARGET_ID',
    'TRIGGER_ID',
    'ACTIVATION_ID',
    'AFFECTED_IDS',
    'PAGE_ID',
  ].map((k) => [code(k), escapeHtml(t(`handout.keywords.rows.${k}`, lang))]);
  const locales = LOCALE_DEFINITIONS.map((def) => [
    buildLocaleButton(def, lang),
    escapeHtml(def.name),
    escapeHtml(def.nativeName || def.name),
  ]);
  const languageColumns = [
    t('handout.languages.colCode', lang),
    t('handout.languages.colLanguage', lang),
    t('handout.languages.colNative', lang),
  ];
  const languages = `${p('languages.body')}${p('languages.switch')}${table(languageColumns, locales)}`;
  const { original, jumpgate, maintainer } = AUTHOR_LINKS;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(`${h('versionLabel')} ${SCRIPT_VERSION} • ${h('subtitle')}`)}
    ${sections}
    ${section('keywords', `${p('keywords.intro')}${table([t('handout.keywords.colKeyword', lang), t('handout.keywords.colDesc', lang)], keywords)}`)}
    ${section('commands', `${p('commands.intro')}${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('settings', `${p('settings.intro')}${table([t('handout.settings.colKey', lang), t('handout.settings.colDesc', lang)], settings)}`)}
    ${section('api', `${p('api.intro')}${table([t('handout.api.colFunction', lang), t('handout.api.colDesc', lang)], api)}${list(raw('api.events'))}`)}
    ${section('upgrading', list(raw('upgrading.points')))}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', languages)}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.marketplace, 'Marketplace')}</p>
       <p style="${STYLE.p}">${h('credits.jumpgate')} ${link(jumpgate.profile, jumpgate.name)}</p>
       <p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>
       ${p('credits.support')}`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
  </div>`;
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
  const btn = (key, cmd, dark = false) => {
    const href = escapeHtml(`${COMMAND} ${cmd}`.trim());
    const label = escapeHtml(tr(`buttons.${key}`));
    return `<a href="${href}" style="${dark ? STYLE.btnDark : STYLE.btn}">${label}</a>`;
  };
  // Equal columns, as in chat cards (house rule: aligned buttons).
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, HANDOUT_LINE_CHARS)}`;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(`${DECK_TITLE} • v${SCRIPT_VERSION}`)}
    ${group('deck.menuTitle', 'deck.menuDesc', [btn('menu', ''), btn('traps', 'traps', true), btn('checkPage', 'check', true), btn('pending', 'pending', true), btn('settings', 'settings', true), btn('help', 'help', true)])}
    ${group('deck.selectedTitle', 'deck.selectedDesc', [btn('trapMaker', 'trapmaker'), btn('activate', 'activate'), btn('rearm', 'rearm'), btn('rearmAll', 'rearm --detection', true), btn('resetDetection', 'reset', true)])}
    ${group('deck.toolsTitle', 'deck.toolsDesc', [btn('rebuild', 'journal rebuild', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME, macro: MACRO_NAME }))}</div>
  </div>`;
}

/**
 * Creates or updates a handout, removing duplicates with the same name.
 *
 * @param {string} name Handout name.
 * @param {string} html Handout notes HTML.
 * @returns {void}
 */
function upsertHandout(name, html) {
  const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
  const handout =
    primary || createObj('handout', { name, ...(HANDOUT_ICON ? { avatar: HANDOUT_ICON } : {}) });
  if (!handout) {
    return;
  }
  handout.set({ inplayerjournals: '', controlledby: '' });
  if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
    handout.set('avatar', HANDOUT_ICON);
  }
  handout.set('notes', html);
  for (const dup of duplicates) {
    dup.remove();
  }
}

/**
 * Creates or refreshes the Help and Command Deck handouts in the GM's language.
 *
 * @returns {void}
 */
export function installHandouts() {
  const lang = getLang();
  upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
  upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
}
