// Journal handouts: the Help handout and the Command Deck. Both are rebuilt on
// every start and when the language changes, so they always match the
// installed version.

import {
  AUTHOR_LINKS,
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON2_BG,
  COLOR_BUTTON2_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  COMMAND,
  COMMAND_LIST,
  DECK_TITLE,
  DEFAULT_SETTINGS,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  PROFILE_HANDOUT_PREFIX,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { FIELDS } from './build/fields.js';
import { getDirectionStyle, getLocale, t, tRaw } from './i18n.js';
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
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON2_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON2_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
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
  const body = rows
    .map((cells) => `<tr>${cells.map((c) => `<td style="${STYLE.td}">${c}</td>`).join('')}</tr>`)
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
  const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
  const raw = (key) => tRaw(`handout.${key}`, lang);
  const p = (html) => `<p style="${STYLE.p}">${html}</p>`;
  const h2 = (key) => `<h2 style="${STYLE.h2}">${h(key)}</h2>`;
  const code = (text) => `<code style="${STYLE.code}">${escapeHtml(text)}</code>`;
  const commands = table(
    [t('handout.commands.command', lang), t('handout.commands.does', lang)],
    COMMAND_LIST.map(([args, key]) => [
      code(`${COMMAND} ${args}`.trim()),
      escapeHtml(t(`help.${key}`, lang)),
    ])
  );
  const settings = table(
    [
      t('handout.settings.setting', lang),
      t('handout.settings.default', lang),
      t('handout.settings.does', lang),
    ],
    Object.keys(DEFAULT_SETTINGS).map((key) => [
      `${escapeHtml(t(`settings.${key}`, lang))}<br>${code(key)}`,
      code(String(DEFAULT_SETTINGS[key])),
      escapeHtml(t(`handout.settings.rows.${key}`, lang)),
    ])
  );
  const fields = Object.keys(FIELDS)
    .map((f) => code(f))
    .join(', ');
  const o = AUTHOR_LINKS.original;
  const m = AUTHOR_LINKS.maintainer;
  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✦ ${SCRIPT_NAME} ✦</h1>
      <p style="${STYLE.subtitle}">${h('subtitle', { version: SCRIPT_VERSION })}</p>
    </div>
    ${p(h('intro'))}
    ${h2('quickStart.title')}
    ${list(raw('quickStart.steps'), true)}
    ${h2('statblocks.title')}
    ${list(raw('statblocks.items'))}
    ${h2('commands.title')}
    ${commands}
    ${h2('abilities.title')}
    ${p(h('abilities.intro'))}
    ${list(raw('abilities.items'))}
    ${h2('settings.title')}
    ${settings}
    ${h2('profiles.title')}
    ${p(h('profiles.intro'))}
    ${list(raw('profiles.builtIn'))}
    ${p(h('profiles.custom', { prefix: PROFILE_HANDOUT_PREFIX }))}
    <pre style="${STYLE.code}">extends pf1-roll20
hp = hp|max
"1" = npc
skill:Stealth = stealth
skip npc_dr</pre>
    ${p(h('profiles.rules'))}
    ${p(`${h('profiles.fields')} ${fields}`)}
    ${p(h('profiles.check'))}
    ${h2('upgrading.title')}
    ${list(raw('upgrading.items'))}
    ${h2('troubleshooting.title')}
    ${list(raw('troubleshooting.items'))}
    ${h2('credits.title')}
    ${p(`${h('credits.original')} ${link(o.thread, o.name)} · ${link(o.github, 'GitHub')}`)}
    ${p(`${h('credits.maintainer')} ${link(m.profile, m.name)} · ${link(m.github, 'GitHub')}`)}
    ${p(h('credits.fixes'))}
    ${p(h('credits.ogl'))}
    <div style="${STYLE.footer}">${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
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
  const btn = (key, cmd, dark = false) =>
    `<a href="${escapeHtml(`${COMMAND} ${cmd}`.trim())}" style="${dark ? STYLE.btnDark : STYLE.btn}">${escapeHtml(tr(`buttons.${key}`))}</a>`;
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div><div>${buttons.join('')}</div>`;
  const q = (key) => `?{${tr(key).replaceAll(/[|,{}]/g, ' ')}}`;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✦ ${SCRIPT_NAME} ✦</h1>
      <p style="${STYLE.subtitle}">${DECK_TITLE} • v${SCRIPT_VERSION}</p>
    </div>
    ${group('deck.importTitle', 'deck.importDesc', [btn('importSelected', ''), btn('importNamed', `--name ${q('prompts.name')}`, true), btn('importHandout', `--from-handout ${q('prompts.handout')}`, true)])}
    ${group('deck.updateTitle', 'deck.updateDesc', [btn('update', '--update')])}
    ${group('deck.menuTitle', 'deck.menuDesc', [btn('menu', 'menu'), btn('settings', 'config', true), btn('help', 'help', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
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
