// Journal handouts: the Help handout and the Command Deck. Both are GM-only.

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
  DEFAULT_CONFIG,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  HELP_COMMANDS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { button, buildButtonGrid, buttonLines, HANDOUT_BODY_PX } from './buttons.js';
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
import { getConfig } from './state.js';
import { escapeAttr, escapeHtml } from './utils.js';

export const STYLE = {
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
  // Language buttons: both have the same border, so they are the same height.
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
};

/**
 * Builds a table.
 *
 * @param {string} lang Locale code, for the side the headings sit on.
 * @param {string[]} headings Column headings (escaped).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @returns {string} HTML string.
 */
function table(lang, headings, rows) {
  const thStyle = isRtl(lang) ? STYLE.th.replace('text-align:left', 'text-align:right') : STYLE.th;
  const head = headings.map((h) => `<th style="${thStyle}">${escapeHtml(h)}</th>`).join('');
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
  return `<a href="${escapeAttr(url)}" style="${STYLE.link}">${escapeHtml(label)}</a>`;
}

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
  return `<img src="${escapeAttr(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
}

// The language buttons share one width (zh-TW with its flag fits), so they
// form a straight column in the Languages table.
const LOCALE_BUTTON_LAYOUT =
  'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap;';

// The Command Deck's groups are grids of this many equal columns.
const DECK_COLUMNS = 3;

/**
 * Builds the first cell of a Languages table row: the flag and code as a
 * button that switches the Mod to that language. The language in use is a
 * primary button; the others are secondary ones.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use, which the handout is written in.
 * @param {string} command The command word, without "!".
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current, command) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  // The flag's gap is on its right, so it stays left of the code.
  const direction = isRtl(current) ? 'direction:ltr;' : '';
  const href = `!${command} config language|${locale.code}`;
  return `<a href="${escapeAttr(href)}" style="${style}${LOCALE_BUTTON_LAYOUT}${direction}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
}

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
 * Builds the Help handout HTML.
 *
 * @param {string} locale Locale code.
 * @param {string} command The command word, without "!".
 * @returns {string} HTML string.
 */
export function buildHelpHtml(locale, command) {
  const lang = getLocale(locale);
  const prefix = `!${command}`;
  const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
  const raw = (key) => tRaw(`handout.${key}`, lang);
  const code = (text) =>
    `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;

  const commands = HELP_COMMANDS.map(([text, key]) => [
    code(`${prefix} ${text}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);
  const settings = Object.keys(DEFAULT_CONFIG).map((key) => [
    code(key),
    escapeHtml(t(`settings.${key}.label`, lang)),
    escapeHtml(t(`settings.${key}.desc`, lang)),
  ]);
  const locales = LOCALE_DEFINITIONS.map((locale) => [
    buildLocaleButton(locale, lang, command),
    escapeHtml(locale.name),
    escapeHtml(locale.nativeName || locale.name),
  ]);
  const { original, maintainer } = AUTHOR_LINKS;

  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('concentrating', list(raw('concentrating.points')))}
    ${section('saves', list(raw('saves.points')))}
    ${section('automatic', list(raw('automatic.points')))}
    ${section('players', list(raw('players.points')))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p>${table(lang, [t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table(lang, [t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings)}`)}
    ${section('upgrading', list(raw('upgrading.points')))}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>${table(lang, [t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales)}`)}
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
 * @param {string} command The command word, without "!".
 * @returns {string} HTML string.
 */
export function buildDeckHtml(locale, command) {
  const lang = getLocale(locale);
  const tr = (key, vars) => t(key, lang, vars);
  const q = (key) => `?{${tr(key).replaceAll(/[|}]/g, '')}}`;
  const btn = (key, args, dark = false) =>
    button(tr('buttons.' + key), ('!' + command + ' ' + args).trim(), { primary: !dark });
  const groups = [
    [
      'deck.selected',
      'deck.selectedDesc',
      [btn('concentrate', q('prompts.spell')), btn('toggle', ''), btn('end', 'end', true)],
    ],
    [
      'deck.table',
      'deck.tableDesc',
      [btn('status', 'status'), btn('advantageMenu', 'advantage-menu')],
    ],
    [
      'deck.tools',
      'deck.toolsDesc',
      [btn('menu', 'menu', true), btn('help', 'help', true), btn('journal', 'journal', true)],
    ],
  ];
  // Every group is a grid of three equal columns, and every button has the
  // height of the longest label, so the buttons line up down the handout.
  const lines = buttonLines(
    groups.flatMap(([, , buttons]) => buttons),
    HANDOUT_BODY_PX / DECK_COLUMNS
  );
  const group = ([titleKey, descKey, buttons]) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, HANDOUT_BODY_PX, lines)}`;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${tr('deck.subtitle')} • v${SCRIPT_VERSION}`)}
    ${groups.map(group).join('')}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
}

/**
 * Creates or updates a GM-only handout, removing duplicates with the same name.
 *
 * @param {string} name Handout name.
 * @param {string} html Handout notes HTML.
 * @returns {void}
 */
function upsertHandout(name, html) {
  const existing = findObjs({ _type: 'handout', name });
  const [primary, ...duplicates] = existing;
  const handout = primary || createObj('handout', { name, avatar: HANDOUT_ICON });
  if (!handout) {
    return;
  }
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
 * Creates or refreshes the Help and Command Deck handouts in the current
 * language.
 *
 * @returns {void}
 */
export function installHandouts() {
  const { language, command } = getConfig();
  upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(language, command));
  upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(language, command));
}
