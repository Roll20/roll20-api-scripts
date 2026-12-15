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
  COMMAND,
  DEFAULT_CONFIG,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  HELP_COMMANDS,
  LEGACY_HANDOUT_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { buildButtonGrid, button, buttonLines } from './chat.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  isRtl,
  keepCodeLtr,
  keepLtr,
  localiseArgs,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { getConfig } from './state.js';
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
  code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  // Button looks; both have the same width of border, so the same height.
  btnLook: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};border-radius:3px;font-size:0.9em;font-weight:bold;`,
  btnDarkLook: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};border-radius:3px;font-size:0.9em;`,
  // A button that fills its table cell: same width as the others in its column.
  btnFill: 'display:block;text-align:center;padding:3px 6px;text-decoration:none;',
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
};

// The Command Deck's button grids: columns, and the usable width of a handout.
const DECK_COLUMNS = 3;
const HANDOUT_BODY_PX = 460;

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string} lang Locale code of the table.
 * @returns {string} HTML string.
 */
function table(headings, rows, lang) {
  const th = isRtl(lang) ? STYLE.th.replace('text-align:left', 'text-align:right') : STYLE.th;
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
  return `<a href="${escapeHtml(url)}" style="${STYLE.link}">${escapeHtml(label)}</a>`;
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
  return `<img src="${escapeHtml(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
}

/**
 * Builds a handout's header: the title and a line of small print under it.
 * The Mod's icon is the handout's journal avatar, which Roll20 shows above
 * the notes, so the header does not repeat it.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML.
 */
function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds the first cell of a Languages-table row: a button with the flag and
 * code that switches the Mod to that language. The language in use has the
 * primary look.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML anchor.
 */
function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btnLook : STYLE.btnDarkLook;
  const command = `${COMMAND} set language ${locale.code}`;
  // The flag stays before its code, where its gap is
  const direction = isRtl(current) ? 'direction:ltr;' : '';
  return `<a href="${escapeHtml(command)}" style="${style}${STYLE.btnFill}white-space:nowrap;${direction}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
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
  const code = (text) =>
    `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
  const tableOf = (headings, rows) => table(headings, rows, lang);
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;

  const commands = HELP_COMMANDS.map(([text, key]) => [
    code(`${COMMAND} ${localiseArgs(text, lang)}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);

  const codes = [
    ['U D L R', 'move'],
    ['UL UR DL DR', 'diagonal'],
    ['U3, R10', 'distance'],
    ['U0', 'face'],
    ['W, W3', 'wait'],
    ['S', 'stealth'],
  ].map(([c, key]) => [code(c), escapeHtml(t(`handout.codes.${key}`, lang))]);

  const routeOptions = ['mode', 'interval', 'max', 'random', 'walls', 'start'].map((key) => [
    code(key),
    escapeHtml(t(`handout.routeOptions.${key}`, lang)),
  ]);

  const settings = Object.keys(DEFAULT_CONFIG).map((key) => [
    code(key),
    escapeHtml(t(`settings.${key}.label`, lang)),
    escapeHtml(t(`settings.${key}.desc`, lang)),
  ]);

  const legacyCommands = [
    ['!tc / !token-control', `${COMMAND}`],
    ['!tc set <path> <code>', `${COMMAND} edit <route> <code>`],
    ['!tc set <setting> <value>', `${COMMAND} set <setting> <value>`],
    ['!tc setstart / clearstart <path>', `${COMMAND} route <route> start set|clear`],
    ['!tc build, !tc draft', `${COMMAND} record`],
    ['!tc tick <ms>', `${COMMAND} set interval <ms>`],
    ['!tc rotate / combat / substeps', `${COMMAND} set facing / combatBehaviour / movement`],
    ['!tc combat on / off', `${COMMAND} combat on / off`],
    ['!tc pathinterval / maxtokens', `${COMMAND} route <route> interval / max`],
    ['!tc runonce / cycle / randomstart', `${COMMAND} route <route> mode / random`],
    ['!tc duplicate', `${COMMAND} copy`],
    ['!tc exportpaths / importpaths', `${COMMAND} export / import`],
    ['!tc follow <follower> <leader>', `${COMMAND} follow <leader>`],
  ].map(([v4, v5]) => [code(localiseArgs(v4, lang)), code(localiseArgs(v5, lang))]);

  const locales = LOCALE_DEFINITIONS.map((locale) => [
    buildLocaleButton(locale, lang),
    keepLtr(escapeHtml(locale.name), lang),
    keepLtr(escapeHtml(locale.nativeName || locale.name), lang),
  ]);
  const { original, maintainer } = AUTHOR_LINKS;

  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('routes', `${list(raw('routes.points'))}${tableOf([t('handout.codes.colCode', lang), t('handout.codes.colMeaning', lang)], codes)}`)}
    ${section('routeOptions', tableOf([t('handout.routeOptions.colOption', lang), t('handout.routeOptions.colMeaning', lang)], routeOptions))}
    ${section('tokens', list(raw('tokens.points')))}
    ${section('grids', list(raw('grids.points')))}
    ${section('combat', list(raw('combat.points')))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p><p style="${STYLE.p}">${h('commands.mods')}</p>${tableOf([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${tableOf([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings)}`)}
    ${section('upgrading', `${list(raw('upgrading.points'))}${tableOf([t('handout.upgrading.colV4', lang), t('handout.upgrading.colV5', lang)], legacyCommands)}`)}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>${tableOf([t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales)}`)}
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
 * Builds the Command Deck handout HTML. Its buttons sit in grids of equal
 * columns with one height for the whole handout.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML string.
 */
export function buildDeckHtml(locale) {
  const lang = getLocale(locale);
  const tr = (key, vars) => t(key, lang, vars);
  const q = (key, fallback = '') => `?{${tr(key).replaceAll(/[|}]/g, '')}|${fallback}}`;
  const btn = (key, args, dark = false) =>
    button(tr('buttons.' + key), `${COMMAND} ${args}`.trim(), { primary: !dark });
  const groups = [
    [
      'menu.patrols',
      'deck.patrolsDesc',
      [
        btn('menu', ''),
        btn('startRoute', `start ${q('prompts.route')}`),
        btn('stop', 'stop', true),
        btn('reset', 'reset', true),
        btn('stopAll', 'stop all', true),
        btn('pause', 'pause', true),
        btn('resume', 'resume', true),
      ],
    ],
    [
      'menu.create',
      'deck.createDesc',
      [
        btn('add', `add ${q('prompts.name')} ${q('prompts.code', 'U2R2D2L2')}`),
        btn('draw', `draw ${q('prompts.name')}`),
        btn('bounce', `bounce ${q('prompts.name')}`),
        btn('record', `record ${q('prompts.name')}`),
        btn('examples', 'examples', true),
        btn('list', 'list', true),
      ],
    ],
    [
      'menu.selected',
      'deck.selectedDesc',
      [
        btn('lock', 'lock'),
        btn('unlock', 'unlock', true),
        btn('leader', 'leader'),
        btn('follow', 'follow'),
        btn('unfollow', 'unfollow', true),
      ],
    ],
    [
      'menu.tools',
      'deck.toolsDesc',
      [
        btn('combatOn', 'combat on', true),
        btn('combatOff', 'combat off', true),
        btn('settings', 'set', true),
        btn('status', 'status', true),
        btn('calibrate', 'calibrate', true),
        btn('help', 'help', true),
      ],
    ],
  ];
  const lines = buttonLines(
    groups.flatMap(([, , buttons]) => buttons),
    HANDOUT_BODY_PX / DECK_COLUMNS
  );
  const sections = groups.map(
    ([titleKey, descKey, buttons]) =>
      `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, { widthPx: HANDOUT_BODY_PX, lines })}`
  );

  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${tr('deck.subtitle')} • v${SCRIPT_VERSION}`)}
    ${sections.join('\n    ')}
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
  const lang = getConfig().language;
  upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
  upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
}

/**
 * Removes v4's usage guide, which every player could see.
 *
 * @returns {number} Number of handouts removed.
 */
export function removeLegacyHandout() {
  const old = findObjs({ _type: 'handout', name: LEGACY_HANDOUT_NAME });
  for (const handout of old) {
    handout.remove();
  }
  return old.length;
}
