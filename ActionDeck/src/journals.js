// The Help handout, rebuilt on every start and when the language changes so
// it always matches the installed version.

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
  DEFAULT_SETTINGS,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { buildLocaleFlag } from './chat.js';
import {
  getDirectionStyle,
  getLocale,
  isRtl,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  sideStyle,
  t,
  tRaw,
} from './i18n.js';
import { COMMAND_LIST } from './menu.js';
import { getLang } from './state.js';
import { ensureIcon, escapeHtml } from './utils.js';

const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
  p: `color:${COLOR_TEXT};margin:6px 0;`,
  li: `color:${COLOR_TEXT};margin:3px 0;`,
  table: 'width:100%;border-collapse:collapse;border:none;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  code: 'font-family:monospace;color:#d9c2ff;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 4px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;box-sizing:border-box;width:5.6em;text-align:center;white-space:nowrap;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 4px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;box-sizing:border-box;width:5.6em;text-align:center;white-space:nowrap;margin:2px 3px;`,
};

/**
 * Builds the code cell of a row of the Languages table: a button with the
 * flag and code that switches to the language. The language in use has the
 * primary look.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} set language ${locale.code}`;
  // The flag goes before the code, with its margin between them
  const direction = isRtl(current) ? 'direction:ltr;' : '';
  return `<a href="${escapeHtml(command)}" style="${style}white-space:nowrap;${direction}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
}

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped here).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function table(headings, rows, lang) {
  const th = sideStyle(STYLE.th, lang);
  const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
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
  const p = (key) => `<p style="${STYLE.p}">${h(key)}</p>`;
  const section = (key, body) => {
    const heading = h(`${key}.heading`);
    return `<h2 style="${STYLE.h2}">${heading}</h2>${body}`;
  };
  const commands = COMMAND_LIST.map(([cmd, key]) => [
    code(`${COMMAND} ${cmd}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);
  const settings = Object.keys(DEFAULT_SETTINGS).map((key) => [
    code(key),
    escapeHtml(t(`settings.${key}.help`, lang)),
  ]);
  const locales = LOCALE_DEFINITIONS.map((locale) => [
    buildLocaleButton(locale, lang),
    escapeHtml(locale.name),
    escapeHtml(locale.nativeName || locale.name),
  ]);
  const { maintainer } = AUTHOR_LINKS;

  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✦ ${SCRIPT_NAME} ✦</h1>
      <p style="${STYLE.subtitle}">${h('versionLabel')} ${SCRIPT_VERSION} • ${h('subtitle')}</p>
    </div>
    ${section('overview', p('overview.body'))}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('buttons', list(raw('buttons.points')))}
    ${section('macros', list(raw('macros.points')))}
    ${section('sharing', list(raw('sharing.points')))}
    ${section('packs', list(raw('packs.points')))}
    ${section('convert', list(raw('convert.points')))}
    ${section(
      'templates',
      `${list(raw('templates.points'))}${table(
        [t('handout.templates.colPlaceholder', lang), t('handout.templates.colMeaning', lang)],
        raw('templates.placeholders').map(([text, meaning]) => [code(text), escapeHtml(meaning)]),
        lang
      )}`
    )}
    ${section('commands', `${p('commands.intro')}${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands, lang)}`)}
    ${section('settings', `${p('settings.intro')}${table([t('handout.settings.colKey', lang), t('handout.settings.colDesc', lang)], settings, lang)}`)}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colLanguage', lang), t('handout.languages.colNative', lang)], locales, lang)}`)}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.maintainer')} <a href="${escapeHtml(maintainer.profile)}" style="${STYLE.link}">${escapeHtml(maintainer.name)}</a> • <a href="${escapeHtml(maintainer.github)}" style="${STYLE.link}">GitHub</a></p>`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION}</div>
  </div>`;
  return keepCodeLtr(html, lang);
}

/**
 * Creates or refreshes the Help handout in the GM's language. It is in the
 * GM's journal only: players get the command list from `help` in chat.
 *
 * @returns {void}
 */
export function installHandouts() {
  const [primary, ...duplicates] = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME });
  const handout = primary || createObj('handout', { name: HANDOUT_HELP_NAME });
  if (!handout) {
    return;
  }
  handout.set({ inplayerjournals: '', controlledby: '' });
  ensureIcon(handout, HANDOUT_ICON, HANDOUT_ICON_PATH);
  handout.set('notes', buildHelpHtml(getLang()));
  for (const dup of duplicates) {
    dup.remove();
  }
}
