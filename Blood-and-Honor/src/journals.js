// Journal handouts: the Help handout and the Command Deck. Both are rebuilt on
// every start and when the language changes, so they always match the
// installed version.

import { button, buildButtonGrid, buildLocaleFlag } from './chat.js';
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
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  isRtl,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { COMMAND_LIST } from './menu.js';
import { getLang } from './state.js';
import { escapeHtml } from './utils.js';

const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  // Section headers match the Command Deck's (STYLE.section).
  h2: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:16px 0 6px 0;font-size:1.15em;line-height:1.4;`,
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

// Aligned buttons: the Command Deck's groups are grids of four equal columns
// (the handout body is about 460 px wide), and every language button in the
// Help handout has one width.
const DECK_COLUMNS = 4;
const HANDOUT_BODY_PX = 460;
const LOCALE_BUTTON_LAYOUT =
  'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap;';

// Settings rows in the Help handout: every setting, then the three kinds of
// setting that have their own cards.
const SETTING_ROWS = [...Object.keys(DEFAULT_SETTINGS), 'levels', 'amounts', 'images'];

// The public functions, with the key of each description under handout.api.rows.*.
const API_ROWS = [
  ['spatter(token, {size, colour})', 'spatter'],
  ['pool(token, {colour})', 'pool'],
  ['trail(token, points)', 'trail'],
  ['check(token, previousHp)', 'check'],
  ['clear({pageId, all, tokenId, sweep})', 'clear'],
  ['count(pageId)', 'count'],
  ['isEnabled(pageId)', 'isEnabled'],
];

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped here).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string} lang Locale.
 * @returns {string} HTML string.
 */
function table(headings, rows, lang) {
  // A heading starts the line, over its column
  const th = isRtl(lang) ? `${STYLE.th}text-align:right;` : STYLE.th;
  const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
  const body = rows
    .map(
      (cells) => '<tr>' + cells.map((c) => `<td style="${STYLE.td}">${c}</td>`).join('') + '</tr>'
    )
    .join('');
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
 * Builds a handout's header: the title and a line of small print under it
 * (both escaped here). The Mod's icon is the handout's journal avatar, which
 * Roll20 shows above the notes, so the header does not repeat it.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML string.
 */
export function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds the first cell of a Languages-table row: the flag and code, as a
 * button that switches to that language. The language in use has the main
 * button colour; the others are dark.
 *
 * @param {object} locale Locale definition.
 * @param {string} current Locale in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} config language ${locale.code}`;
  // One width for every code, so the buttons form a straight column.
  return `<a href="${escapeHtml(command)}" style="${style}${LOCALE_BUTTON_LAYOUT}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
}

/**
 * Builds the Help handout's credits.
 *
 * @param {(key: string) => string} h Escaped handout text by key.
 * @returns {string} HTML string.
 */
function credits(h) {
  const { original, patches, maintainer } = AUTHOR_LINKS;
  const para = (html) => `<p style="${STYLE.p}">${html}</p>`;
  return [
    para(
      [
        h('credits.original'),
        link(original.profile, original.name),
        '•',
        link(original.github, 'Gist'),
        '•',
        link(original.thread, h('credits.thread')),
      ].join(' ')
    ),
    para(h('credits.patches') + ' ' + link(patches.profile, patches.name)),
    para(
      [
        h('credits.maintainer'),
        link(maintainer.profile, maintainer.name),
        '•',
        link(maintainer.github, 'GitHub'),
      ].join(' ')
    ),
    para(h('credits.support')),
  ].join('');
}

/**
 * Builds the Help handout HTML.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML string.
 */
export function buildHelpHtml(locale) {
  const lang = getLocale(locale);
  const h = (key, vars) => escapeHtml(t('handout.' + key, lang, vars));
  const raw = (key) => tRaw('handout.' + key, lang);
  const code = (text) =>
    `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
  const p = (key) => `<p style="${STYLE.p}">${h(key)}</p>`;
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;
  const points = (key) => section(key, list(raw(key + '.points')));
  const heads = (...keys) => keys.map((key) => t('handout.' + key, lang));

  const commands = COMMAND_LIST.map(([cmd, key]) => [
    code((COMMAND + ' ' + cmd).trim()),
    escapeHtml(t('help.' + key, lang)),
  ]);
  commands.push([code('--ids id1,id2'), escapeHtml(t('help.ids', lang))]);
  const settings = SETTING_ROWS.map((key) => [
    code(key),
    escapeHtml(t('handout.settings.rows.' + key, lang)),
  ]);
  const api = API_ROWS.map(([fn, key]) => [
    code('BloodAndHonor.' + fn),
    escapeHtml(t('handout.api.rows.' + key, lang)),
  ]);
  // Code (the switch button) | Language | Native name, as in every Mod.
  const locales = LOCALE_DEFINITIONS.map((def) => [
    buildLocaleButton(def, lang),
    escapeHtml(def.name),
    escapeHtml(def.nativeName || def.name),
  ]);

  const html = [
    `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
    handoutHeader(
      SCRIPT_NAME,
      `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`
    ),
    section('overview', p('overview.body')),
    section('quickStart', list(raw('quickStart.steps'), true)),
    points('bleeding'),
    points('levels'),
    points('clearing'),
    points('rules'),
    points('images'),
    points('otherMods'),
    section(
      'commands',
      p('commands.intro') + table(heads('commands.colCommand', 'commands.colDesc'), commands, lang)
    ),
    section(
      'settings',
      p('settings.intro') + table(heads('settings.colKey', 'settings.colDesc'), settings, lang)
    ),
    section('api', p('api.intro') + table(heads('api.colFunction', 'api.colDesc'), api, lang)),
    points('upgrading'),
    points('troubleshooting'),
    section(
      'languages',
      `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>` +
        table(
          heads('languages.colCode', 'languages.colLanguage', 'languages.colNative'),
          locales,
          lang
        )
    ),
    section('credits', credits(h)),
    `<div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>`,
    '</div>',
  ].join('');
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
    button(tr('buttons.' + key), (COMMAND + ' ' + cmd).trim(), { primary: !dark });
  // Every group is a grid of four equal columns, so the buttons line up down the handout.
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, HANDOUT_BODY_PX)}`;

  return [
    `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
    handoutHeader(SCRIPT_NAME, `${DECK_TITLE} • v${SCRIPT_VERSION}`),
    group('deck.menuTitle', 'deck.menuDesc', [
      btn('menu', ''),
      btn('status', 'status', true),
      btn('settings', 'config', true),
      btn('help', 'help', true),
    ]),
    group('deck.switchTitle', 'deck.switchDesc', [
      btn('bloodOn', 'on'),
      btn('bloodOff', 'off'),
      btn('pageOn', 'page on', true),
      btn('pageOff', 'page off', true),
    ]),
    group('deck.clearTitle', 'deck.clearDesc', [
      btn('clearPage', 'clear page'),
      btn('clearSelected', 'clear selected'),
      btn('undo', 'undo', true),
      btn('front', 'front', true),
    ]),
    group('deck.byHandTitle', 'deck.byHandDesc', [
      btn('spatter', 'spatter'),
      btn('pool', 'pool'),
      btn('trail', 'trail'),
    ]),
    group('deck.selectedTitle', 'deck.selectedDesc', [
      btn('bleedOn', 'set bleed on'),
      btn('bleedOff', 'set bleed off'),
      btn('clearRule', 'set clear', true),
    ]),
    group('deck.toolsTitle', 'deck.toolsDesc', [
      btn('levels', 'level', true),
      btn('amounts', 'amount', true),
      btn('images', 'image list', true),
      btn('rebuild', 'journal rebuild', true),
    ]),
    `<div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>`,
    '</div>',
  ].join('');
}

/**
 * Creates or updates a handout, removing duplicates with the same name. When
 * the Mod has a journal icon the handout gets it, and it is put back on older
 * handouts that have no icon or another one.
 *
 * @param {string} name Handout name.
 * @param {string} html Handout notes HTML.
 * @returns {void}
 */
function upsertHandout(name, html) {
  const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
  const handout =
    primary || createObj('handout', HANDOUT_ICON ? { name, avatar: HANDOUT_ICON } : { name });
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
 * Finds the address that opens the Help handout from a chat button.
 *
 * @returns {string} Journal link, or '' when the handout does not exist.
 */
export function helpHandoutLink() {
  const [handout] = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME });
  return handout ? `http://journal.roll20.net/handout/${handout.id}` : '';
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
