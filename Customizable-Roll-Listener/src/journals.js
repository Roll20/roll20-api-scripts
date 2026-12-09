// Journal handouts: the Help handout and the Command Deck.

import {
  AUTHOR_LINKS,
  COMMON_TEMPLATES,
  TEMPLATE_LINKS,
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  COMMAND,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  MESSAGE_TYPES,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTING_KEYS,
  STORE_CHARACTER_NAME,
} from './constants.js';
import {
  getDirectionStyle,
  getLocale,
  LOCALE_DEFINITIONS,
  SUPPORTED_LOCALES,
  t,
  tRaw,
} from './i18n.js';
import { getConfig } from './state.js';
import { escapeAttr, escapeHtml, stripTags } from './utils.js';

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
  code: 'font-family:monospace;color:#f3d48b;',
  pre: 'font-family:monospace;color:#f3d48b;background:rgba(0,0,0,0.25);padding:6px 8px;border-radius:3px;white-space:pre-wrap;margin:6px 0;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
};

// Makes a handout button fill its cell (grid cells and the Languages table's
// code column), so every button in a column has the same width.
const HANDOUT_BUTTON_FILL = 'display:block;margin:0;text-align:center;';

// Columns of the Command Deck's button grids, and roughly how many characters
// of button text fit on one line of a cell.
const HANDOUT_GRID_COLUMNS = 3;
const HANDOUT_GRID_LINE_CHARS = 18;

/**
 * Lays handout buttons out in equal columns, all as tall as the one with the
 * most lines of text. A button left over on the last row takes the whole row.
 *
 * @param {string[]} buttons Button HTML (styled with STYLE.btn or STYLE.btnDark).
 * @returns {string} HTML table.
 */
function handoutButtonGrid(buttons) {
  const columns = HANDOUT_GRID_COLUMNS;
  const lines = Math.max(
    1,
    ...buttons.map((button) => Math.ceil(stripTags(button, '').length / HANDOUT_GRID_LINE_CHARS))
  );
  const fill = `${HANDOUT_BUTTON_FILL}white-space:normal;line-height:1.3;min-height:${(lines * 1.3).toFixed(1)}em;`;
  const filled = buttons.map((button) =>
    button.replace('display:inline-block;margin:2px 3px;', fill)
  );
  const rows = [];
  for (let i = 0; i < filled.length; i += columns) {
    const row = filled.slice(i, i + columns);
    const span = row.length === 1 ? ` colspan="${columns}"` : '';
    const width = span ? 100 : Math.floor(100 / columns);
    const cells = row.map((b) => `<td${span} style="width:${width}%;padding:2px">${b}</td>`);
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0">${rows.join('')}</table>`;
}

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string[]} [widths] Fixed widths of the first columns (CSS lengths).
 * @returns {string} HTML string.
 */
function table(headings, rows, widths = []) {
  const width = (i) => (widths[i] ? `width:${widths[i]};` : '');
  const head = headings
    .map((h, i) => `<th style="${STYLE.th}${width(i)}">${escapeHtml(h)}</th>`)
    .join('');
  const cell = (c, i) => `<td style="${STYLE.td}${width(i)}">${c}</td>`;
  const body = rows.map((cells) => `<tr>${cells.map((c, i) => cell(c, i)).join('')}</tr>`).join('');
  return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/**
 * Builds a handout's header: the title and a line of small print under it
 * (both escaped). The Mod's icon is the handout's journal avatar, which
 * Roll20 shows above the notes, so the header does not repeat it.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML string.
 */
function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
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
 * Builds a Twemoji asset URL for a locale flag. Roll20 does not draw flag
 * emoji (Windows shows them as letters), so handouts use the image instead.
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
 * Builds an accessible flag image for a locale.
 *
 * @param {object} locale Locale metadata.
 * @returns {string} Flag HTML, or an empty string when the locale has no flag.
 */
function localeFlag(locale) {
  const url = flagAssetUrl(locale.flag);
  if (!url) {
    return '';
  }
  const label = escapeAttr(locale.flagLabel || locale.name);
  return `<img src="${escapeAttr(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
}

/**
 * Builds the first cell of a Languages table row: the flag and code as a
 * button that switches CRL to that language. The language in use is a
 * primary button; the others are secondary ones.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} config language ${locale.code}`;
  return `<a href="${escapeAttr(command)}" style="${style}${HANDOUT_BUTTON_FILL}white-space:nowrap;">${localeFlag(locale)}${escapeHtml(locale.code)}</a>`;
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
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;

  const commands = [
    ['', 'menu'],
    ['new <name> [--option value …] [--commands …]', 'new'],
    ['show <name>', 'show'],
    ['edit <name> --option value …', 'edit'],
    [String.raw`edit <name> --commands line 1 \\ line 2`, 'commands'],
    ['enable <name> / disable <name>', 'enable'],
    ['up <name> / down <name>', 'move'],
    ['test <name>', 'test'],
    ['delete <name>', 'delete'],
    ['allowapi', 'allowApi'],
    ['inspect', 'inspect'],
    ['inspect off', 'inspectOff'],
    ['on / off', 'onOff'],
    ['config [setting value]', 'config'],
    ['journal', 'journal'],
    ['help', 'help'],
  ].map(([cmd, key]) => [code(`${COMMAND} ${cmd}`.trim()), escapeHtml(t(`help.${key}`, lang))]);

  const options = [
    ['--templates', 'templates'],
    ['--types', 'types'],
    ['--text', 'text'],
    ['--exclude', 'exclude'],
    ['--regex', 'regex'],
    ['--who', 'who'],
    ['--players', 'players'],
    ['--fields', 'fields'],
    ['--results', 'results'],
    ['--total', 'total'],
    ['--natural', 'natural'],
    ['--dice', 'dice'],
    ['--cooldown', 'cooldown'],
    ['--stop', 'stop'],
    ['--speaker', 'speaker'],
    ['--enabled', 'enabled'],
    ['--name', 'name'],
    ['--commands', 'commands'],
  ].map(([opt, key]) => [
    code(opt),
    escapeHtml(t(`handout.options.${key}`, lang, { types: MESSAGE_TYPES.join(', ') })),
  ]);

  const placeholders = [
    'who',
    'character',
    'player',
    'template',
    'total',
    'natural',
    'result',
    'expression',
    'table',
    'listener',
  ]
    .map((name) => [code(`\${${name}}`), escapeHtml(t(`handout.placeholders.${name}`, lang))])
    .concat([[code('${field:key}'), escapeHtml(t('handout.placeholders.field', lang))]]);

  const settings = SETTING_KEYS.map((key) => [
    code(key),
    escapeHtml(t(`settings.${key}.label`, lang)),
    escapeHtml(t(`settings.${key}.desc`, lang)),
  ]);

  const legacy = [
    [
      String.raw`!crl \\create,name=N,text=T,template=a b,roll=critical \\cmd`,
      `${COMMAND} new N --text T --templates a b --results crit --commands cmd`,
    ],
    [String.raw`!crl \\edit,name=N,…`, `${COMMAND} edit N --…`],
    [String.raw`!crl \\delete,name=N`, `${COMMAND} delete N`],
    [String.raw`!crl \\config[,menu=N]`, `${COMMAND} / ${COMMAND} show N`],
    [String.raw`!crl \\set,listen=on|off`, `${COMMAND} on / ${COMMAND} off`],
  ].map(([v1, v2]) => [code(v1), code(v2)]);

  const templates = COMMON_TEMPLATES.map(({ sheet, names }) => [
    escapeHtml(sheet),
    names
      .split(', ')
      .map((name) => code(name))
      .join(' '),
  ]);
  const templateLinks = Object.entries(TEMPLATE_LINKS)
    .map(([key, url]) => link(url, t(`handout.templates.${key}`, lang)))
    .join(' • ');

  const locales = SUPPORTED_LOCALES.map((c) => LOCALE_DEFINITIONS.find((d) => d.code === c)).map(
    (locale) => [
      buildLocaleButton(locale, lang),
      escapeHtml(locale.name),
      escapeHtml(locale.nativeName || locale.name),
    ]
  );
  const { original, maintainer } = AUTHOR_LINKS;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('examples', `${list(raw('examples.points'))}${pre(raw('examples.code')?.join?.('\n') || '')}`)}
    ${section('matching', list(raw('matching.points')))}
    ${section(
      'templates',
      `${list(raw('templates.points'))}${table([t('handout.templates.colSheet', lang), t('handout.templates.colNames', lang)], templates)}
       <p style="${STYLE.p}">${h('templates.links')} ${templateLinks}</p>`
    )}
    ${section('rolls', list(raw('rolls.points')))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p><p style="${STYLE.p}">${h('commands.mods')}</p>${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('options', `<p style="${STYLE.p}">${h('options.intro')}</p>${table([t('handout.options.colOption', lang), t('handout.options.colDesc', lang)], options)}`)}
    ${section('placeholders', `<p style="${STYLE.p}">${h('placeholders.intro')}</p>${table([t('handout.placeholders.colName', lang), t('handout.placeholders.colDesc', lang)], placeholders)}`)}
    ${section('running', list(raw('running.points')))}
    ${section('inspector', list(raw('inspector.points')))}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings)}`)}
    ${section('storage', `<p style="${STYLE.p}">${h('storage.body', { character: STORE_CHARACTER_NAME })}</p>`)}
    ${section('upgrading', `${list(raw('upgrading.points'))}${table([t('handout.upgrading.colV1', lang), t('handout.upgrading.colV2', lang)], legacy)}`)}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')}</p><p style="${STYLE.p}">${h('languages.switch')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales, ['7.5em'])}`)}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.wiki, t('handout.credits.wiki', lang))}</p>
       <p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>
       <p style="${STYLE.p}">${h('credits.support')}</p>`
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
  const q = (key) => {
    const prompt = tr('prompts.' + key).replaceAll(/[|{},]/g, ' ');
    return `?{${prompt}|}`;
  };
  const btn = (key, cmd, dark = false) => {
    const href = escapeAttr((COMMAND + ' ' + cmd).trim());
    const label = escapeHtml(tr('buttons.' + key));
    return `<a href="${href}" style="${dark ? STYLE.btnDark : STYLE.btn}">${label}</a>`;
  };
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${handoutButtonGrid(buttons)}`;

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${tr('deck.subtitle')} • v${SCRIPT_VERSION}`)}
    ${group('deck.listeners', 'deck.listenersDesc', [btn('menu', ''), btn('new', `new ${q('newName')}`), btn('edit', `show ${q('target')}`, true), btn('test', `test ${q('target')}`, true)])}
    ${group('deck.listening', 'deck.listeningDesc', [btn('turnOn', 'on'), btn('turnOff', 'off', true)])}
    ${group('deck.tools', 'deck.toolsDesc', [btn('inspect', 'inspect'), btn('inspectOff', 'inspect off', true), btn('settings', 'config', true), btn('rebuildJournal', 'journal', true), btn('help', 'help', true)])}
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
 * Creates or refreshes the Help and Command Deck handouts in the current language.
 *
 * @returns {void}
 */
export function installHandouts() {
  const lang = getConfig().language;
  upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
  upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
}
