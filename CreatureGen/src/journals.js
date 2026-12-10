// Journal handouts: the Help handout and the Command Deck. Both are rebuilt on
// every start and when the language changes, so they always match the
// installed version.

import {
  AUTHOR_LINKS,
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
import { TEMPLATES } from './build/templates.js';
import { button, buildButtonGrid, buildLocaleFlag } from './chat.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getEnglishDirectionStyle,
  getLocale,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { getLang } from './state.js';
import { HANDOUT_STYLE, handoutHeader, handoutTable } from './styles.js';
import { escapeHtml, toText } from './utils.js';

const STYLE = HANDOUT_STYLE;
const table = handoutTable;

/**
 * Turns text into something safe inside a roll query option.
 *
 * @param {string} text Text.
 * @returns {string} Text without characters a query would split on.
 */
export function queryText(text) {
  return toText(text)
    .replaceAll(/[|,{}]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

/**
 * Builds the command that copies a built-in sheet template into a handout,
 * with queries for the template and the new handout's name.
 *
 * @param {string} lang Locale.
 * @returns {string} Command.
 */
export function templateCommand(lang) {
  const sheets = Object.entries(TEMPLATES)
    .map(([key, def]) => `${queryText(def.name)},${key}`)
    .join('|');
  return `${COMMAND} template ?{${queryText(t('prompts.template', lang))}|${sheets}} ?{${queryText(t('prompts.templateName', lang))}|${queryText(t('prompts.templateDefault', lang))}}`;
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

// Aligned buttons: the Command Deck's groups are grids of three equal
// columns (the handout body is about 460 px wide), and every language button
// in the Help handout has one width.
const HANDOUT_BODY_PX = 460;
const DECK_COLUMNS = 3;
const LOCALE_BUTTON_LAYOUT =
  'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap;';

/**
 * Builds a language's switch button for the Help handout's Languages table:
 * its flag and code, highlighted for the language in use.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Code of the language in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} config language ${locale.code}`;
  // One width for every code, so the buttons form a straight column.
  return `<a href="${escapeHtml(command)}" style="${style}${LOCALE_BUTTON_LAYOUT}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
}

/**
 * Builds the Help handout's Languages table: Code (a switch button), the
 * English name and the native name.
 *
 * @param {string} lang Locale in use.
 * @returns {string} HTML table.
 */
function languagesTable(lang) {
  return table(
    [
      t('handout.languages.colCode', lang),
      t('handout.languages.colName', lang),
      t('handout.languages.colNative', lang),
    ],
    LOCALE_DEFINITIONS.map((l) => [
      buildLocaleButton(l, lang),
      escapeHtml(l.name),
      escapeHtml(l.nativeName || l.name),
    ])
  );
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
  const code = (text) =>
    `<code style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</code>`;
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
      `${escapeHtml(t('settings.' + key, lang))}<br>${code(key)}`,
      code(String(DEFAULT_SETTINGS[key])),
      escapeHtml(t(`handout.settings.rows.${key}`, lang)),
    ])
  );
  const fields = Object.keys(FIELDS)
    .map((f) => code(f))
    .join(', ');
  const languagesIntro = [
    h('languages.body', { command: COMMAND + ' config language' }),
    h('languages.switch'),
  ].join(' ');
  const o = AUTHOR_LINKS.original;
  const m = AUTHOR_LINKS.maintainer;
  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, t('handout.subtitle', lang, { version: SCRIPT_VERSION }))}
    ${p(h('intro'))}
    ${h2('quickStart.title')}
    ${list(raw('quickStart.steps'), true)}
    ${p(h('quickStart.shared'))}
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
    <pre style="${STYLE.code}${getEnglishDirectionStyle(lang)}">extends pf1-roll20
hp = hp|max
"1" = npc
skill:Stealth = stealth
skip npc_dr</pre>
    ${p(h('profiles.rules'))}
    ${p(`${h('profiles.fields')} ${fields}`)}
    ${p(h('profiles.check'))}
    ${h2('languages.title')}
    ${p(languagesIntro)}
    ${languagesTable(lang)}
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
  const btnRaw = (key, command, dark = false) =>
    button(tr('buttons.' + key), command, { primary: !dark });
  const btn = (key, cmd, dark = false) => btnRaw(key, (COMMAND + ' ' + cmd).trim(), dark);
  const group = (titleKey, descKey, buttons) =>
    `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, HANDOUT_BODY_PX)}`;
  const q = (key) => `?{${tr(key).replaceAll(/[|,{}]/g, ' ')}}`;

  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${DECK_TITLE} • v${SCRIPT_VERSION}`)}
    ${group('deck.importTitle', 'deck.importDesc', [btn('importSelected', ''), btn('importNamed', `--name ${q('prompts.name')}`, true), btn('importHandout', `--from-handout ${q('prompts.handout')}`, true)])}
    ${group('deck.updateTitle', 'deck.updateDesc', [btn('update', '--update')])}
    ${group('deck.templatesTitle', 'deck.templatesDesc', [btnRaw('copyTemplate', templateCommand(lang), true), btn('check', 'check', true)])}
    ${group('deck.menuTitle', 'deck.menuDesc', [btn('menu', 'menu'), btn('settings', 'config', true), btn('help', 'help', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
  return keepCodeLtr(html, lang);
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
