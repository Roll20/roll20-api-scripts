// Journal handouts: the Help handout and the Command Deck. Both are rebuilt on
// every start and when the language changes, so they always match the
// installed version.

import { alignedGrid, unifyButtonHeights } from './buttons.js';
import { buildLocaleFlag } from './chat.js';
import {
  ALLOWED_PRESETS,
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
  COMMAND_LIST,
  DEFAULT_SETTINGS,
  GM_COMMAND_LIST,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  HOWTO_VIDEO_URL,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { findHandouts, handoutName } from './handouts.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { choiceQuery, presetOptions } from './menu.js';
import { getLang } from './state.js';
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
  code: `font-family:monospace;overflow-wrap:anywhere;color:${COLOR_ACCENT};`,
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
  const command = `${COMMAND} --set language ${locale.code}`;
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
  const text = (key, vars) => t(`handout.${key}`, lang, vars);
  const direction = getDirectionStyle(lang);
  const table = (headings, rows) => directedTable(headings.map(text), rows, direction);
  const code = (words) =>
    `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(words)}</span>`;
  const p = (key) => `<p style="${STYLE.p}">${escapeHtml(text(key))}</p>`;
  const points = (key, ordered) => list(tRaw(`handout.${key}`, lang), ordered);
  const section = (heading, body) => `<h2 style="${STYLE.h2}">${escapeHtml(heading)}</h2>${body}`;

  const commands = [...COMMAND_LIST, ...GM_COMMAND_LIST].map(([options, key]) => [
    code(`${COMMAND} ${options}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);
  const presets = ALLOWED_PRESETS.map((name) => [
    code(name),
    escapeHtml(t(`presets.${name}`, lang)),
    escapeHtml(t(`handout.presets.rows.${name}`, lang)),
  ]);
  const settings = Object.keys(DEFAULT_SETTINGS)
    .filter((key) => key !== 'tokenInputUsers')
    .map((key) => [code(key), escapeHtml(t(`settings.${key}`, lang))]);
  const old = [
    ['--mode beams', '--preset lightning'],
    ['--mode transport', '--preset transport'],
    ['--beam-fx', '--travel-fx'],
    ['--burst-fx', '--destination-fx'],
    ['--duration', '--swap-delay'],
  ].map((row) => row.map(code));
  const locales = LOCALE_DEFINITIONS.map((entry) => [
    buildLocaleButton(entry, lang),
    escapeHtml(entry.name),
    escapeHtml(entry.nativeName || entry.name),
  ]);
  const examples = [
    '--preset portal --travel-time 3',
    '--token1 "Goblin A" --token2 "Goblin B"',
    '--token1 @{selected|token_id} --token2 @{target|token_id} --preset portal',
  ]
    .map((options) => code(`${COMMAND} ${options}`))
    .map((example) => `<li style="${STYLE.li}">${example}</li>`)
    .join('');
  const credits = [
    `${escapeHtml(text('credits.author'))} ${link(AUTHOR_LINKS.profile, AUTHOR_LINKS.name)}`,
    link(AUTHOR_LINKS.thread, text('credits.thread')),
    link(AUTHOR_LINKS.github, 'GitHub'),
    link(HOWTO_VIDEO_URL, 'YouTube'),
  ].join(' • ');
  const subtitle = `${text('versionLabel')} ${SCRIPT_VERSION} • ${text('subtitle')}`;

  const html = [
    `<div style="${STYLE.outer}${direction}">`,
    handoutHeader(SCRIPT_NAME, subtitle),
    section(text('overview.heading'), p('overview.body')),
    section(text('quickStart.heading'), points('quickStart.steps', true)),
    section(text('stages.heading'), points('stages.points')),
    section(
      text('presets.heading'),
      p('presets.intro') +
        table(['presets.colName', 'presets.heading', 'commands.colDesc'], presets)
    ),
    section(t('menu.access', lang), points('names.points')),
    section(
      text('commands.heading'),
      table(['commands.colCommand', 'commands.colDesc'], commands) + `<ul>${examples}</ul>`
    ),
    section(
      text('settings.heading'),
      p('settings.intro') + table(['settings.colKey', 'settings.colDesc'], settings)
    ),
    section(
      text('upgrading.heading'),
      p('upgrading.intro') + table(['upgrading.colOld', 'upgrading.colNew'], old)
    ),
    section(text('troubleshooting.heading'), points('troubleshooting.points')),
    section(
      text('languages.heading'),
      p('languages.body') +
        p('languages.switch') +
        table(['languages.colCode', 'languages.colLanguage', 'languages.colNative'], locales)
    ),
    section(text('credits.heading'), `<p style="${STYLE.p}">${credits}</p>${p('credits.support')}`),
    `<div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${escapeHtml(text('footer', { deck: handoutName('deck', lang) }))}</div>`,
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
  const btn = (key, options, dark = true) => {
    const href = escapeHtml(`${COMMAND} ${options}`.trim());
    return `<a href="${href}" style="${dark ? STYLE.btnDark : STYLE.btn}">${escapeHtml(tr(key))}</a>`;
  };
  const group = (title, desc, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(title))}</div><div style="${STYLE.desc}">${escapeHtml(tr(desc))}</div>${alignedGrid(buttons, { columns: 3, widthPx: 520 })}`;
  const presetQuery = choiceQuery(tr('queries.preset'), presetOptions(lang));
  const swaps = [
    btn('buttons.swap', '', false),
    btn('buttons.instant', '--instant', false),
    ...ALLOWED_PRESETS.filter((name) => name !== 'none').map((name) =>
      btn(`presets.${name}`, `--preset ${name}`)
    ),
  ];
  const setup = [
    btn('buttons.menu', '--menu', false),
    btn('buttons.settings', '--settings'),
    btn('buttons.help', '--help'),
    btn('buttons.savePreset', `--set preset ${presetQuery} --settings`),
    btn('buttons.installMacro', '--install-macro'),
    btn('buttons.checkSettings', '--check-settings'),
  ];
  const html = [
    `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
    handoutHeader(SCRIPT_NAME, `${tr('names.deck')} • v${SCRIPT_VERSION}`),
    group('menu.swapTitle', 'menu.swapHint', swaps),
    group('deck.setupTitle', 'deck.setupDesc', setup),
    `<div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: handoutName('help', lang) }))}</div>`,
    '</div>',
  ].join('');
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
  if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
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
