// Journal handouts: Help, Command Deck and the Session Log.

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
  HANDOUT_LOG_NAME,
  LONG_COMMAND,
  MAX_LOGGED_SESSIONS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SHORT_ALIAS,
} from './constants.js';
import { button, buildButtonGrid, buildLocaleFlag } from './chat.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  getLtrMark,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { getConfig, getState } from './state.js';
import { PROFILES, profileLabel } from './systems.js';
import { escapeForChat, escapeHtml, formatNumber } from './utils.js';

// How a handout button (a language code) sits in text.
const HANDOUT_BUTTON_LAYOUT = 'display:inline-block;margin:2px 3px;';

const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
  h3: `color:${COLOR_HEADER_TEXT};margin:12px 0 4px 0;font-size:1.05em;`,
  p: `color:${COLOR_TEXT};margin:6px 0;`,
  li: `color:${COLOR_TEXT};margin:3px 0;`,
  table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  // Both kinds have a 1px border, so they are the same height.
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;${HANDOUT_BUTTON_LAYOUT}font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;${HANDOUT_BUTTON_LAYOUT}`,
  section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
  desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
};

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function table(headings, rows, lang) {
  const style = STYLE.th + getDirectionStyle(lang);
  const head = headings.map((h) => `<th style="${style}">${escapeHtml(h)}</th>`).join('');
  const cell = (c) => `<td style="${STYLE.td}">${c}</td>`;
  const body = rows.map((cells) => `<tr>${cells.map(cell).join('')}</tr>`).join('');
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
 * Builds a handout's header: the title (escaped) and a line of small print under
 * it (escaped). Every LazyExperience handout uses it. The Mod's icon is the
 * handout's journal avatar, which Roll20 already shows above the notes.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML.
 */
export function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds the first cell of a row in the Help handout's Languages table: the flag
 * and code as a button that switches to that language. The language in use is
 * highlighted.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} set language ${locale.code}`;
  // One fixed width, so the codes line up in a straight column.
  return `<a href="${escapeHtml(command)}" style="${style}white-space:nowrap;width:5.6em;box-sizing:border-box;text-align:center;">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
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
  const codeStyle = STYLE.code + getCodeDirectionStyle(lang);
  const code = (text) => `<span style="${codeStyle}">${escapeHtml(text)}</span>`;
  const tableOf = (headings, rows) => table(headings, rows, lang);
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;
  const para = (key, vars) => `<p style="${STYLE.p}">${h(key, vars)}</p>`;

  const commands = [
    ['', 'menu'],
    ['add <xp> [reason]', 'add'],
    ['bonus <xp> [reason] [--ids …]', 'bonus'],
    ['give <xp> [reason] [--ids …]', 'give'],
    ['kill [--xp <n>]', 'kill'],
    ['kill confirm <token> [xp]', 'killConfirm'],
    ['absent [--ids …]', 'absent'],
    ['present [--ids …]', 'present'],
    ['noxp | earn [--ids …]', 'noxp'],
    ['share <n> [--ids …]', 'share'],
    ['exclude | include [--ids …]', 'exclude'],
    ['undo', 'undo'],
    ['end', 'end'],
    ['reset session', 'resetSession'],
    ['reset campaign', 'resetCampaign'],
    ['show', 'show'],
    ['roster', 'roster'],
    ['party add | remove', 'party'],
    ['settings', 'settings'],
    ['set <setting> <value>', 'set'],
    ['lang [code]', 'lang'],
    ['status', 'status'],
    ['log', 'log'],
    ['journal', 'journal'],
    ['help', 'help'],
  ].map(([cmd, key]) => [code(`${COMMAND} ${cmd}`.trim()), escapeHtml(t(`help.${key}`, lang))]);

  const settings = Object.keys(DEFAULT_CONFIG).map((key) => [
    code(key),
    escapeHtml(t(`settings.${key}.label`, lang)),
    escapeHtml(t(`settings.${key}.desc`, lang)),
  ]);

  const systems = PROFILES.map((p) => systemRow(p, lang));

  const legacyCommands = [
    ['!xp add session <xp>', `${COMMAND} add <xp>`],
    ['!xp add <characterid> <xp>', `${COMMAND} bonus <xp> --ids <characterid>`],
    ['!xp end', `${COMMAND} end`],
    ['!xp resetxp', `${COMMAND} reset session`],
    ['!xp config', `${COMMAND} settings`],
    ['!xp refresh', `${COMMAND} roster`],
  ].map(([v1, v2]) => [code(v1), code(v2)]);

  const locales = LOCALE_DEFINITIONS.map((locale) => [
    buildLocaleButton(locale, lang),
    escapeHtml(locale.name),
    escapeHtml(locale.nativeName || locale.name),
  ]);
  const heads = (...keys) => keys.map((key) => t(`handout.${key}`, lang));
  const { original, maintainer } = AUTHOR_LINKS;
  const commandsIntro = para('commands.intro', { long: LONG_COMMAND, short: SHORT_ALIAS });
  const credits = [
    `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.github, 'GitHub')} • ${link(original.patreon, 'Patreon')}</p>`,
    `<p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>`,
    para('credits.support'),
  ].join('');
  const subtitle = `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`;

  const html = [
    `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
    handoutHeader(SCRIPT_NAME, subtitle),
    section('overview', para('overview.body')),
    section('quickStart', list(raw('quickStart.steps'), true)),
    section(
      'commands',
      commandsIntro +
        para('commands.targets') +
        tableOf(heads('commands.colCommand', 'commands.colDesc'), commands)
    ),
    section('party', list(raw('party.points'))),
    section('splitting', list(raw('splitting.points'))),
    section('kills', list(raw('kills.points'))),
    section('levels', list(raw('levels.points'))),
    section(
      'systems',
      para('systems.intro') +
        tableOf(
          heads('systems.colSystem', 'systems.colId', 'systems.colSheets', 'systems.colChecked'),
          systems
        ) +
        list(raw('systems.points'))
    ),
    section(
      'settings',
      para('settings.intro') +
        tableOf(heads('settings.colKey', 'settings.colName', 'settings.colDesc'), settings)
    ),
    section(
      'upgrading',
      list(raw('upgrading.points')) +
        tableOf(heads('upgrading.colV1', 'upgrading.colV2'), legacyCommands)
    ),
    section('troubleshooting', list(raw('troubleshooting.points'))),
    section(
      'languages',
      `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>` +
        tableOf(heads('languages.colCode', 'languages.colName', 'languages.colNative'), locales)
    ),
    section('credits', credits),
    `<div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(html, lang);
}

/**
 * Builds one row of the Help handout's Game systems table.
 *
 * @param {object} profile Game-system profile.
 * @param {string} lang Locale code.
 * @returns {string[]} Cells (trusted HTML).
 */
function systemRow(profile, lang) {
  // Long sheet names must wrap, or the table is wider than the handout.
  const wrapStyle =
    STYLE.code.replace('white-space:nowrap;', 'word-break:break-all;') +
    getCodeDirectionStyle(lang);
  const wrapCode = (text) => `<span style="${wrapStyle}">${escapeHtml(text)}</span>`;
  const sheets = profile.sheets.join(', ');
  // Roll20's name for the sheet (as in Game Settings), then the name Mods see.
  const sheetCell = profile.roll20Name
    ? `${escapeHtml(profile.roll20Name)}<br>${wrapCode(sheets)}`
    : escapeHtml(sheets || '—');
  return [
    escapeHtml(profileLabel(profile, (key) => t(key, lang))),
    wrapCode(profile.id),
    sheetCell,
    escapeHtml(t(`handout.systems.verified.${profile.verified}`, lang)),
  ];
}

/**
 * Builds a Command Deck button that runs a LazyExperience command.
 *
 * @param {string} label Button text.
 * @param {string} command Words after the main command ('' for the menu).
 * @param {boolean} [dark=false] Secondary look.
 * @returns {object} Button for buildButtonGrid.
 */
export function handoutButton(label, command, dark = false) {
  return button(label, `${COMMAND} ${command}`.trim(), { primary: !dark });
}

// Usable width of a handout, to work out the Command Deck buttons' height.
const DECK_WIDTH_PX = 480;

/**
 * Builds the Command Deck handout HTML.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML string.
 */
export function buildDeckHtml(locale) {
  const lang = getLocale(locale);
  const tr = (key, vars) => t(key, lang, vars);
  const btn = (key, cmd, dark = false) => handoutButton(tr('buttons.' + key), cmd, dark);
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, 3, DECK_WIDTH_PX)}`;
  const xp = `?{${tr('prompts.xp')}}`;
  const reason = `?{${tr('prompts.reason')}| }`;
  const confirmEnd = `?{${tr('prompts.confirmEnd')}|${tr('options.yesNo.yes')},yes|${tr('options.yesNo.no')},no}`;

  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${tr('deck.title')} • v${SCRIPT_VERSION}`)}
    ${group('deck.session', 'deck.sessionDesc', [btn('menu', ''), btn('addXp', 'add ' + xp + ' ' + reason), btn('undo', 'undo', true), btn('show', 'show', true), btn('endSession', 'end ' + confirmEnd)])}
    ${group('deck.selected', 'deck.selectedDesc', [btn('killSelected', 'kill'), btn('bonusSelected', 'bonus ' + xp + ' ' + reason), btn('giveSelected', 'give ' + xp + ' ' + reason, true), btn('absent', 'absent', true), btn('present', 'present', true)])}
    ${group('deck.party', 'deck.partyDesc', [btn('roster', 'roster'), btn('partyAdd', 'party add', true), btn('partyRemove', 'party remove', true), btn('noXp', 'noxp', true), btn('earnXp', 'earn', true)])}
    ${group('deck.tools', 'deck.toolsDesc', [btn('settings', 'settings', true), btn('status', 'status', true), btn('log', 'log', true), btn('newCampaign', 'reset campaign', true), btn('help', 'help', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
  return keepCodeLtr(html, lang);
}

/**
 * Builds one award in a logged session's list.
 *
 * @param {object} award Logged award.
 * @param {string} lang Locale code.
 * @returns {string} HTML list item.
 */
function awardItem(award, lang) {
  const reason = escapeForChat(award.reason || t('awardKinds.' + award.kind, lang));
  const names = award.names ? ' (' + escapeForChat(award.names) + ')' : '';
  return `<li style="${STYLE.li}">${getLtrMark(lang)}${formatNumber(award.xp)} XP — ${reason}${names}</li>`;
}

/**
 * Builds the HTML for one logged session.
 *
 * @param {object} entry Logged session.
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function sessionHtml(entry, lang) {
  const tr = (key, vars) => t(key, lang, vars);
  const date = new Date(entry.ended).toISOString().slice(0, 16).replace('T', ' ');
  const parts = [
    `<h3 style="${STYLE.h3}">${escapeHtml(tr('log.sessionHeading', { number: entry.number, date }))}</h3>`,
  ];
  if (entry.totals.length > 0) {
    parts.push(
      table(
        [tr('log.colCharacter'), tr('log.colXp')],
        entry.totals.map((r) => [escapeForChat(r.name), formatNumber(r.xp)]),
        lang
      )
    );
  } else {
    parts.push(`<p style="${STYLE.p}">${escapeHtml(tr('end.nothing'))}</p>`);
  }
  if (entry.awards.length > 0) {
    const items = entry.awards.map((a) => awardItem(a, lang)).join('');
    parts.push(
      `<p style="${STYLE.p}"><strong>${escapeHtml(tr('log.awards'))}</strong></p>`,
      `<ul>${items}</ul>`
    );
  }
  if (entry.levelUps.length > 0) {
    parts.push(
      `<p style="${STYLE.p}"><strong>${escapeHtml(tr('log.levelUps'))}</strong> ${entry.levelUps
        .map((u) => escapeForChat(tr('end.levelLine', { name: u.name, level: u.level })))
        .join('; ')}</p>`
    );
  }
  if (entry.remainder > 0) {
    parts.push(
      `<p style="${STYLE.desc}">${escapeHtml(tr('end.remainder', { xp: formatNumber(entry.remainder) }))}</p>`
    );
  }
  return parts.join('');
}

/**
 * Builds the Session Log handout HTML.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML string.
 */
export function buildLogHtml(locale) {
  const lang = getLocale(locale);
  const history = getState().history || [];
  const body =
    history.length > 0
      ? history
          .map((entry) => sessionHtml(entry, lang))
          .join(`<hr style="border:none;border-top:1px solid ${COLOR_BORDER}">`)
      : `<p style="${STYLE.p}">${escapeHtml(t('log.empty', lang))}</p>`;
  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(t('log.title', lang), `${SCRIPT_NAME} v${SCRIPT_VERSION}`)}
    ${body}
  </div>`;
  return keepCodeLtr(html, lang);
}

/**
 * Adds an ended session to the history (newest first) and rewrites the Session Log.
 *
 * @param {object} summary Session summary from endSession.
 * @returns {void}
 */
export function logSession(summary) {
  const s = getState();
  if (!Array.isArray(s.history)) s.history = [];
  s.history.unshift({
    number: summary.number,
    ended: summary.ended,
    totals: summary.totals.map((r) => ({ name: r.name, xp: r.xp })),
    awards: summary.awards.map((a) => ({
      xp: a.xp,
      kind: a.kind,
      reason: a.reason,
      names: a.targets
        ? a.targets.map((id) => getObj('character', id)?.get('name') || id).join(', ')
        : '',
    })),
    levelUps: summary.levelUps.map((u) => ({ name: u.name, level: u.level })),
    remainder: summary.remainder,
  });
  s.history.splice(MAX_LOGGED_SESSIONS);
  upsertHandout(HANDOUT_LOG_NAME, buildLogHtml(getConfig().language));
}

/**
 * Renames the Session Log handout so that the next ended session starts a new
 * one. The old log stays in the journal.
 *
 * @returns {string|null} The old log's new name, or null when there was no log.
 */
export function archiveLog() {
  const logs = findObjs({ _type: 'handout', name: HANDOUT_LOG_NAME });
  if (logs.length === 0) {
    return null;
  }
  const name = `${HANDOUT_LOG_NAME} to ${new Date().toISOString().slice(0, 10)}`;
  for (const handout of logs) {
    handout.set('name', name);
  }
  return name;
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
 * Creates or refreshes the handouts in the current language.
 *
 * @returns {void}
 */
export function installHandouts() {
  const lang = getConfig().language;
  upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
  upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
  if ((getState().history || []).length > 0) {
    upsertHandout(HANDOUT_LOG_NAME, buildLogHtml(lang));
  }
}
