// Journal handouts: the Help handout and the Command Deck. Both are rebuilt on
// every start and when the language changes, so they always match the
// installed version.

import { buildLocaleFlag } from './chat.js';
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
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTINGS,
} from './constants.js';
import { getDirectionStyle, getLocale, LOCALE_DEFINITIONS, t, tRaw } from './i18n.js';
import { COMMAND_LIST } from './menu.js';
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
  code: 'font-family:monospace;color:#d9c2ff;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  // Language code buttons. Both have a 1px border so a primary and a secondary
  // button are the same height; the caller adds the layout.
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
  // Handout button grid. Roll20 strips box-sizing and flex from handout notes,
  // so a link can't fill its cell exactly; instead the cell is the button (its
  // background and border) and the link inside it fills the width. Cells in a
  // row always share the tallest one's height, and the text is centred in it.
  gridTable:
    'width:100%;border-collapse:separate;border-spacing:4px;border:none;table-layout:fixed;margin:0;',
  gridCell: `background:${COLOR_BUTTON_BG};border:1px solid ${COLOR_BUTTON_BG};border-radius:3px;padding:3px 6px;text-align:center;vertical-align:middle;font-size:0.9em;`,
  gridCellDark: `background:${COLOR_BUTTON_ALT_BG};border:1px solid ${COLOR_BUTTON_ALT_BORDER};border-radius:3px;padding:3px 6px;text-align:center;vertical-align:middle;font-size:0.9em;`,
  gridLink: `color:${COLOR_BUTTON_TEXT};font-weight:bold;text-decoration:none;display:block;`,
  gridLinkDark: `color:${COLOR_TEXT};text-decoration:none;display:block;`,
};

/**
 * Lays handout buttons out in equal columns. A button left over on the last
 * row takes the whole row.
 *
 * @param {{href: string, label: string, dark: boolean}[]} buttons Escaped href and label.
 * @param {number} [columns=2] Buttons per row.
 * @returns {string} HTML table.
 */
function handoutGrid(buttons, columns = 2) {
  const width = Math.floor(100 / columns);
  const rows = [];
  for (let i = 0; i < buttons.length; i += columns) {
    const row = buttons.slice(i, i + columns);
    const span = row.length === 1 && columns > 1 ? ` colspan="${columns}"` : '';
    const cells = row
      .map((b) => {
        const cell = b.dark ? STYLE.gridCellDark : STYLE.gridCell;
        const link = b.dark ? STYLE.gridLinkDark : STYLE.gridLink;
        return `<td${span} style="width:${span ? 100 : width}%;${cell}"><a href="${b.href}" style="${link}">${b.label}</a></td>`;
      })
      .join('');
    rows.push(`<tr>${cells}</tr>`);
  }
  return `<table style="${STYLE.gridTable}">${rows.join('')}</table>`;
}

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
 * Builds a handout's header: the title and a line of small print under it.
 * The Mod's icon is the handout's journal avatar, which Roll20 shows above
 * the notes and in the Journal list, so the header does not repeat it.
 *
 * @param {string} title Title text (escaped).
 * @param {string} subtitle Small print (escaped).
 * @returns {string} HTML.
 */
function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">✦ ${escapeHtml(title)} ✦</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds a Languages-table code cell: the flag and code as a button that
 * switches SyncPage to that language. The language in use is highlighted.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} set language ${locale.code}`;
  // Every code button fills its cell, so the column of buttons is one width.
  return `<a href="${escapeHtml(command)}" style="${style}white-space:nowrap;display:block;margin:0;text-align:center;">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
}

/**
 * Builds a section heading of the Help handout with its body.
 *
 * @param {string} heading Heading text (escaped).
 * @param {string} body Body HTML (trusted).
 * @returns {string} HTML.
 */
function helpSection(heading, body) {
  return `<h2 style="${STYLE.h2}">${escapeHtml(heading)}</h2>${body}`;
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
  const section = (key, body) => helpSection(t(`handout.${key}.heading`, lang), body);
  const tableOf = (prefix, cols, rows) =>
    table(
      cols.map((c) => t(`handout.${prefix}.${c}`, lang)),
      rows
    );

  const commands = COMMAND_LIST.map(([cmd, key]) => [
    code(`${COMMAND} ${cmd}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);
  commands.push(
    [code('--ids id1,id2'), escapeHtml(t('help.ids', lang))],
    [code('--page <page>'), escapeHtml(t('help.page', lang))]
  );
  const settings = SETTINGS.map((def) => [
    code(def.key),
    escapeHtml(t(`settings.${def.key}`, lang)),
    escapeHtml(t(`settingsHelp.${def.key}`, lang)),
    escapeHtml(
      def.scope === 'group'
        ? t('handout.settings.scopeGroup', lang)
        : t('handout.settings.scopeGlobal', lang)
    ),
  ]);
  const api = [
    ['getGroup(pageId)', 'getGroup'],
    ['getLinked(obj)', 'getLinked'],
    ['notify(obj, prev)', 'notify'],
    ['isHidden(obj, pageId)', 'isHidden'],
    ['onSync(fn)', 'onSync'],
    ['repair(groupId)', 'repair'],
  ].map(([fn, key]) => [code(`SyncPage.${fn}`), escapeHtml(t(`handout.api.rows.${key}`, lang))]);
  const locales = LOCALE_DEFINITIONS.map((locale) => [
    buildLocaleButton(locale, lang),
    escapeHtml(locale.name),
    escapeHtml(locale.nativeName || locale.name),
  ]);
  const { original, maintainer } = AUTHOR_LINKS;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `${p('overview.body')}${p('overview.why')}`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('mirroring', list(raw('mirroring.points')))}
    ${section('visibility', list(raw('visibility.points')))}
    ${section('players', list(raw('players.points')))}
    ${section('repair', list(raw('repair.points')))}
    ${section('memory', list(raw('memory.points')))}
    ${section('commands', p('commands.intro') + tableOf('commands', ['colCommand', 'colDesc'], commands))}
    ${section('settings', p('settings.intro') + tableOf('settings', ['colKey', 'colName', 'colDesc', 'colScope'], settings))}
    ${section('api', p('api.intro') + tableOf('api', ['colFunction', 'colDesc'], api))}
    ${section('upgrading', list(raw('upgrading.points')))}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>` + tableOf('languages', ['colCode', 'colLanguage', 'colNative'], locales))}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.github, 'GitHub')} • ${link(original.patreon, 'Patreon')}</p>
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
    return { href, label, dark };
  };
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${handoutGrid(buttons)}`;
  const groupName = '?{' + tr('queries.groupName').replaceAll(/[|,}{]/g, ' ') + '}';

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${DECK_TITLE} • v${SCRIPT_VERSION}`)}
    ${group('deck.menuTitle', 'deck.menuDesc', [btn('menu', ''), btn('players', 'players'), btn('settings', 'settings', true), btn('help', 'help', true)])}
    ${group('deck.groupsTitle', 'deck.groupsDesc', [btn('createGroup', `group create ${groupName}`), btn('addToGroup', `group add ${groupName}`), btn('removePage', 'group remove', true)])}
    ${group('deck.selectedTitle', 'deck.selectedDesc', [btn('hideHere', 'hide here'), btn('showHere', 'show here'), btn('hideOthers', 'hide others', true), btn('showOthers', 'show others', true), btn('status', 'status', true), btn('unlink', 'unlink', true)])}
    ${group('deck.toolsTitle', 'deck.toolsDesc', [btn('dryRun', 'repair --dry-run'), btn('repair', 'repair'), btn('undo', 'undo', true), btn('recycle', 'recycle', true), btn('pause', 'pause', true), btn('resume', 'resume', true), btn('rebuild', 'handouts', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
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
 * Creates or refreshes the Help and Command Deck handouts in the GM's language.
 *
 * @returns {void}
 */
export function installHandouts() {
  const lang = getLang();
  upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
  upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
}
