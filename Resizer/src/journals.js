// Journal handouts: the Help handout and the Command Deck. Both are rebuilt on
// every start and when the language changes, so they always match the
// installed version.

import { alignedGrid, unifyButtonHeights } from './buttons.js';
import { buildLocaleFlag } from './chat.js';
import { findHandouts, handoutName } from './handouts.js';
import {
  AUTHOR_LINKS,
  COMMAND_LIST,
  CREATURE_SIZES,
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
  DEFAULT_SETTINGS,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { getCommand, getLang } from './state.js';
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
  code: `font-family:monospace;color:${COLOR_ACCENT};`,
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
};

/**
 * Builds a handout's header: the title and a line of small print under it
 * (both escaped). The Mod's icon is the handout's journal avatar, which Roll20
 * shows above the notes and in the Journal list, so the header does not
 * repeat it.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML.
 */
export function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds the first cell of a Languages-table row: a button with the flag and
 * code that switches to that language. The language in use is highlighted.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Code of the language in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${getCommand()} set language ${locale.code}`;
  // One fixed width for every code, so the buttons form a straight column.
  const size = 'display:block;width:7em;box-sizing:border-box;margin:0;text-align:center;';
  return `<a href="${escapeHtml(command)}" style="${style}${size}white-space:nowrap;">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
}

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped here).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string} direction Direction CSS of the language, empty for left to right.
 * @returns {string} HTML string.
 */
function directedTable(headings, rows, direction) {
  const head = headings
    .map((h) => `<th style="${STYLE.th}${direction}">${escapeHtml(h)}</th>`)
    .join('');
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
 * Builds the Help handout HTML.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML string.
 */
export function buildHelpHtml(locale) {
  const lang = getLocale(locale);
  const command = getCommand();
  const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
  const raw = (key) => tRaw(`handout.${key}`, lang);
  const direction = getDirectionStyle(lang);
  const table = (headings, rows) => directedTable(headings, rows, direction);
  const code = (text) =>
    `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
  const p = (key, vars) => `<p style="${STYLE.p}">${h(key, vars)}</p>`;
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;
  const th = (key) => t(`handout.${key}`, lang);

  const commands = COMMAND_LIST.map(([cmd, key]) => [
    code(`${command} ${cmd}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);
  const settings = Object.keys(DEFAULT_SETTINGS).map((key) => [
    code(key),
    escapeHtml(t(`handout.settings.rows.${key}`, lang)),
  ]);
  const sizes = Object.entries(CREATURE_SIZES).map(([size, cells]) => [
    escapeHtml(t(`sizes.${size}`, lang)),
    code(`${command} size ${size}`),
    escapeHtml(t('handout.sizes.cells', lang, { cells })),
  ]);
  const legacy = [
    ['!resizer 50 50', `${command} size 50 50 px`],
    ['!resizer page 30 20', `${command} page 30 20 units`],
    ['!resizer page 2100 1400 pixels', `${command} page 2100 1400 px`],
    ['!resizer scale 2 up', `${command} zoom 2`],
    ['!resizer scale 2 down', `${command} zoom 1/2`],
    ['!resizer fit keep_ratio', `${command} fit --keep-ratio`],
    ['!resizer center h v', `${command} center both`],
    ['!resizer config command|name', `${command} set command name`],
  ].map(([a, b]) => [code(a), code(b)]);
  const api = [
    ['zoomPage(pageId, factor, options)', 'zoomPage'],
    ['undo()', 'undo'],
    ['onZoom((pageId, factor) => …)', 'onZoom'],
    ['history()', 'history'],
  ].map(([fn, key]) => [code(`Resizer.${fn}`), escapeHtml(t(`handout.api.rows.${key}`, lang))]);
  const locales = LOCALE_DEFINITIONS.map((locale) => [
    buildLocaleButton(locale, lang),
    escapeHtml(locale.name),
    escapeHtml(locale.nativeName || locale.name),
  ]);
  const { original, maintainer } = AUTHOR_LINKS;

  const zoomBody = p('zoom.intro') + list(raw('zoom.points'));
  const calibrateBody =
    p('calibrate.intro') + list(raw('calibrate.steps'), true) + list(raw('calibrate.points'));
  const sizesBody =
    p('sizes.intro') +
    table([th('sizes.colSize'), th('sizes.colCommand'), th('sizes.colCells')], sizes);
  const commandsBody =
    p('commands.intro', { command }) +
    table([th('commands.colCommand'), th('commands.colDesc')], commands);
  const settingsBody =
    p('settings.intro') + table([th('settings.colKey'), th('settings.colDesc')], settings);
  const apiBody = p('api.intro') + table([th('api.colFunction'), th('api.colDesc')], api);
  const upgradingBody =
    list(raw('upgrading.points')) + table([th('upgrading.colOld'), th('upgrading.colNew')], legacy);
  const languagesBody =
    p('languages.body') +
    p('languages.switch') +
    table(
      [th('languages.colCode'), th('languages.colLanguage'), th('languages.colNative')],
      locales
    );
  const creditsBody = [
    `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.thread, th('credits.thread'))}</p>`,
    `<p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>`,
    p('credits.support'),
  ].join('');
  const subtitle = `${th('versionLabel')} ${SCRIPT_VERSION} • ${th('subtitle')}`;

  const html = `<div style="${STYLE.outer}${direction}">
    ${handoutHeader(SCRIPT_NAME, subtitle)}
    ${section('overview', p('overview.body'))}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('zoom', zoomBody)}
    ${section('calibrate', calibrateBody)}
    ${section('sizes', sizesBody)}
    ${section('pages', list(raw('pages.points')))}
    ${section('undo', list(raw('undo.points')))}
    ${section('commands', commandsBody)}
    ${section('settings', settingsBody)}
    ${section('api', apiBody)}
    ${section('upgrading', upgradingBody)}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', languagesBody)}
    ${section('credits', creditsBody)}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: handoutName('deck', lang) })}</div>
  </div>`;
  return keepCodeLtr(html, lang);
}

/**
 * Makes text safe inside a Roll20 query, where | , { and } have meaning.
 *
 * @param {string} text Label.
 * @returns {string} Safe label.
 */
function queryText(text) {
  return String(text)
    .replaceAll(/[|,{}]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

/**
 * Builds the Command Deck handout HTML.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML string.
 */
export function buildDeckHtml(locale) {
  const lang = getLocale(locale);
  const command = getCommand();
  const tr = (key, vars) => t(key, lang, vars);
  const q = (key, answer) => `?{${queryText(tr('queries.' + key))}|${answer}}`;
  const btn = (label, cmd, dark = false) => {
    const href = escapeHtml((command + ' ' + cmd).trim());
    return `<a href="${href}" style="${dark ? STYLE.btnDark : STYLE.btn}">${escapeHtml(label)}</a>`;
  };
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${alignedGrid(buttons, { columns: 3, widthPx: 520 })}`;
  const sizeButtons = Object.keys(CREATURE_SIZES)
    .filter((s) => s !== 'small')
    .map((s) => btn(tr('sizes.' + s), 'size ' + s, true));
  const boxQueries = `${q('across', 1)} ${q('downCount', 1)}`;
  const menuButtons = [
    btn(tr('buttons.menu'), ''),
    btn(tr('buttons.settings'), 'settings', true),
    btn(tr('buttons.help'), 'help', true),
  ];
  const selectedButtons = [
    btn(tr('buttons.resize'), `size ${q('width', 70)} ${q('height', 70)} px`),
    btn(tr('buttons.fit'), 'fit --keep-ratio'),
    btn(tr('buttons.centre'), 'center both', true),
    ...sizeButtons,
  ];
  const mapButtons = [
    btn(tr('buttons.calibrate'), `calibrate ${boxQueries}`),
    btn(tr('buttons.calibrateFit'), `calibrate ${boxQueries} --fit-page`, true),
    btn(tr('buttons.calibratePx'), `calibrate --cell ${q('squarePx', 100)}`, true),
  ];
  const pageButtons = [
    btn(tr('buttons.zoomIn'), 'zoom 2'),
    btn(tr('buttons.zoomOut'), 'zoom 1/2'),
    btn(tr('buttons.zoom'), `zoom ${q('factor', 2)}`, true),
    btn(tr('buttons.pageSize'), 'page', true),
    btn(tr('buttons.pages'), 'pages', true),
  ];
  const historyButtons = [
    btn(tr('buttons.undo'), 'undo'),
    btn(tr('buttons.history'), 'history', true),
  ];
  const deckSubtitle = `${tr('names.deck')} • v${SCRIPT_VERSION}`;

  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, deckSubtitle)}
    ${group('deck.menuTitle', 'deck.menuDesc', menuButtons)}
    ${group('deck.selectedTitle', 'deck.selectedDesc', selectedButtons)}
    ${group('deck.mapTitle', 'deck.mapDesc', mapButtons)}
    ${group('deck.pageTitle', 'deck.pageDesc', pageButtons)}
    ${group('deck.historyTitle', 'deck.historyDesc', historyButtons)}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: handoutName('help', lang) }))}</div>
  </div>`;
  return keepCodeLtr(html, lang);
}

/**
 * Creates or updates a handout, removing duplicates with the same name.
 *
 * @param {'help'|'deck'} kind Which handout.
 * @param {string} html Handout notes HTML.
 * @returns {void}
 */
function upsertHandout(kind, html) {
  const name = handoutName(kind);
  const [primary, ...duplicates] = findHandouts(kind);
  const handout = primary || createObj('handout', { name, avatar: HANDOUT_ICON });
  if (!handout) {
    return;
  }
  // A handout named in the language used before takes the new language's name
  if (handout.get('name') !== name) {
    handout.set('name', name);
  }
  handout.set({ inplayerjournals: '', controlledby: '' });
  if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
    handout.set('avatar', HANDOUT_ICON);
  }
  handout.set('notes', unifyButtonHeights(html));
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
  upsertHandout('help', buildHelpHtml(lang));
  upsertHandout('deck', buildDeckHtml(lang));
}
