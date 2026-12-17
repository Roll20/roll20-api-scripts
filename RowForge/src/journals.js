// The Help handout, rebuilt on every start so it always matches the
// installed version.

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
  DEFAULT_SETTINGS,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { getDirectionStyle, getLocale, t, tRaw } from './i18n.js';
import { COMMAND_LIST, settingText } from './menu.js';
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
  table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  code: 'font-family:monospace;color:#ffd0a8;',
  pre: `font-family:monospace;color:#ffd0a8;background:${COLOR_HEADER_BG};border:1px solid ${COLOR_BORDER};border-radius:4px;padding:6px 8px;margin:6px 0;white-space:pre-wrap;word-break:break-all;font-size:0.9em;`,
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
};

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
  const pre = (text) => `<div style="${STYLE.pre}">${escapeHtml(text)}</div>`;
  const p = (key) => `<p style="${STYLE.p}">${h(key)}</p>`;
  const section = (key, body) => {
    const heading = h(`${key}.heading`);
    return `<h2 style="${STYLE.h2}">${heading}</h2>${body}`;
  };
  const pairs = (key) =>
    (Array.isArray(raw(key)) ? raw(key) : []).map(([a, b]) => [code(a), escapeHtml(b)]);
  const commands = COMMAND_LIST.map(([cmd, key]) => [
    code(`${COMMAND} ${cmd}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);
  const settings = Object.keys(DEFAULT_SETTINGS)
    .filter((key) => key !== 'language')
    .map((key) => [
      code(key),
      escapeHtml(t(`settings.${key}.help`, lang)),
      code(settingText(key, DEFAULT_SETTINGS[key], lang)),
    ]);
  const { maintainer } = AUTHOR_LINKS;
  const example = raw('example') || {};
  const adoptCommand = `${COMMAND} ${t('handout.adopt.command', lang)}`;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✦ ${SCRIPT_NAME} ✦</h1>
      <p style="${STYLE.subtitle}">${h('versionLabel')} ${SCRIPT_VERSION} • ${h('subtitle')}</p>
    </div>
    ${section('overview', `${p('overview.body')}${list(raw('overview.points'))}`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('placeholders', `${p('placeholders.intro')}${table([t('handout.placeholders.colWrite', lang), t('handout.placeholders.colGet', lang)], pairs('placeholders.rows'))}${list(raw('placeholders.points'))}`)}
    ${section(
      'example',
      `${p('example.intro')}${p('example.before')}${pre(example.beforeText || '')}${p('example.after')}${pre(example.afterText || '')}${list(example.steps, true)}${p('example.result')}${pre(example.resultText || '')}`
    )}
    ${section('reapply', list(raw('reapply.points')))}
    ${section('adopt', `${p('adopt.intro')}${pre(adoptCommand)}${list(raw('adopt.points'))}`)}
    ${section('skipped', list(raw('skipped.points')))}
    ${section('commands', `${p('commands.intro')}${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('settings', `${p('settings.intro')}${table([t('handout.settings.colKey', lang), t('handout.settings.colDesc', lang), t('handout.settings.colDefault', lang)], settings)}`)}
    ${section('limits', list(raw('limits.points')))}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.maintainer')} <a href="${escapeHtml(maintainer.profile)}" style="${STYLE.link}">${escapeHtml(maintainer.name)}</a> • <a href="${escapeHtml(maintainer.github)}" style="${STYLE.link}">GitHub</a></p>`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION}</div>
  </div>`;
}

/**
 * Creates or refreshes the Help handout in the GM's language.
 *
 * @returns {void}
 */
export function installHandouts() {
  const [primary, ...duplicates] = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME });
  const handout = primary || createObj('handout', { name: HANDOUT_HELP_NAME });
  if (!handout) {
    return;
  }
  ensureIcon(handout, HANDOUT_ICON, HANDOUT_ICON_PATH);
  handout.set('notes', buildHelpHtml(getLang()));
  for (const dup of duplicates) {
    dup.remove();
  }
}
