// The GM-only Help handout, in the house handout style (from GMEyesOnly): a
// dark box with its own colours, a header with the title and small print,
// accent headings, and a Languages table whose code cells switch the
// language. The ADAM icon is the handout's journal avatar.

import {
  ADAM_VERSION,
  AUTHOR_LINKS,
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_CODE,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  COMMAND,
  FACTORY_DEFAULTS,
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
} from './constants.js';
import { helpSections } from './help.js';
import { escapeHtml } from './messages.js';
import { getSettings } from './state.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  isRtlLocale,
  keepCodeLtr,
  keepLtr,
  LOCALE_DEFINITIONS,
  t,
} from './i18n.js';

export const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
  h3: `color:${COLOR_ACCENT};margin:12px 0 4px 0;font-size:1.05em;`,
  p: `color:${COLOR_TEXT};margin:6px 0;`,
  note: `color:${COLOR_MUTED};margin:4px 0;font-size:0.9em;`,
  table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  code: `font-family:monospace;color:${COLOR_CODE};`,
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  // Both buttons share one border width, so they are the same size; the
  // language buttons add one fixed width (localeBtn) so the column lines up.
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
  // As Blood and Honor: one block width for every code.
  localeBtn:
    'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap;',
};

/**
 * Builds a handout's header: the title and a line of small print (both
 * escaped). The ADAM icon is the journal avatar, so it is not repeated here.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML.
 */
export function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds a table.
 *
 * @param {string[]} headings Column headings (escaped here).
 * @param {string[][]} rows Row cells (trusted HTML).
 * @param {string} [lang] Locale code of the table; left to right when left out.
 * @returns {string} HTML.
 */
function table(headings, rows, lang) {
  const th = isRtlLocale(lang) ? STYLE.th.replace('text-align:left', 'text-align:right') : STYLE.th;
  const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
  const cell = (c) => `<td style="${STYLE.td}">${c}</td>`;
  const body = rows.map((cells) => '<tr>' + cells.map(cell).join('') + '</tr>').join('');
  return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/**
 * Wraps text as code.
 *
 * @param {string} text Text (escaped here).
 * @param {string} [lang] Locale code of the text around it.
 * @returns {string} HTML.
 */
function code(text, lang) {
  return `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
}

/**
 * Gives the commands in a description from the locale files the look of the
 * handout's other commands.
 *
 * @param {string} html Trusted HTML, with commands in `<code>`.
 * @param {string} lang Locale code of the text around it.
 * @returns {string} HTML.
 */
function codeSpans(html, lang) {
  const style = `${STYLE.code}${getCodeDirectionStyle(lang)}`;
  return html.replaceAll(
    /<code>([^<]*)<\/code>/g,
    (_, text) => `<span style="${style}">${text}</span>`
  );
}

/**
 * Builds the twemoji flag image for a locale.
 *
 * @param {object} locale Locale metadata.
 * @returns {string} HTML.
 */
function buildLocaleFlag(locale) {
  const codepoints = Array.from(String(locale.flag || '').trim())
    .map((c) => c.codePointAt(0).toString(16))
    .join('-');
  if (!codepoints) {
    return '';
  }
  const label = escapeHtml(locale.flagLabel || locale.name);
  return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
}

/**
 * Builds the first cell of a Languages table row: the flag and code as a
 * button that switches ADAM to that language. The language in use is a
 * primary button; the others are secondary ones.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML anchor.
 */
export function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} --config language ${locale.code}`;
  return `<a href="${escapeHtml(command)}" style="${style}${STYLE.localeBtn}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
}

/**
 * Returns the default of a setting as shown in the Help handout.
 *
 * @param {*} value Default value.
 * @param {string} lang Locale code.
 * @returns {string} Text.
 */
function defaultText(value, lang) {
  if (typeof value === 'boolean') return t(value ? 'settings.on' : 'settings.off', lang);
  return String(value);
}

// Settings rows of the Help handout: label key, `--config` option, default.
const SETTINGS_ROWS = [
  ['settings.gridSize', 'grid-size <n>', 'gridSize'],
  ['settings.moveDistance', 'move-distance <n>', 'moveDistance'],
  ['settings.autoFace', 'auto-face <on|off>', 'autoFace'],
  ['settings.humour', 'humour <on|off>', 'humour'],
  ['settings.language', 'language <code>', 'language'],
  ['settings.profileCreationMode', 'profile-creation-mode <mode>', 'profileCreationMode'],
  ['settings.showReadyMessage.label', 'show-ready-message <on|off>', 'showReadyMessage'],
];

/**
 * Builds the Help handout.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function buildHelpHtml(locale) {
  const lang = getLocale(locale);
  const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));

  const commands = helpSections(lang)
    .map(([title, note, rows]) => {
      const noteHtml = note ? `<p style="${STYLE.note}">${escapeHtml(note)}</p>` : '';
      const list = table(
        [h('commands.colCommand'), h('commands.colDescription')],
        rows.map(([command, description]) => [code(command, lang), codeSpans(description, lang)]),
        lang
      );
      return `<h3 style="${STYLE.h3}">${escapeHtml(title)}</h3>${noteHtml}${list}`;
    })
    .join('');

  const settings = table(
    [h('settings.colSetting'), h('settings.colCommand'), h('settings.colDefault')],
    SETTINGS_ROWS.map(([labelKey, option, key]) => [
      escapeHtml(t(labelKey, lang)),
      code(`${COMMAND} --config ${option}`, lang),
      escapeHtml(defaultText(FACTORY_DEFAULTS[key], lang)),
    ]),
    lang
  );

  const languages = table(
    [h('languages.colCode'), h('languages.colName'), h('languages.colNative')],
    LOCALE_DEFINITIONS.map((locale) => [
      buildLocaleButton(locale, lang),
      keepLtr(escapeHtml(locale.name), lang),
      keepLtr(escapeHtml(locale.nativeName || locale.name), lang),
    ]),
    lang
  );

  const { name, profile, github } = AUTHOR_LINKS;
  const intro = [
    `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
    handoutHeader('A.D.A.M.', `${t('info.subtitle', lang)} • v${ADAM_VERSION}`),
    `<p style="${STYLE.p}">${h('intro')}</p>`,
    `<h2 style="${STYLE.h2}">${h('commands.heading')}</h2>`,
    `<p style="${STYLE.note}">${h('commands.note')}</p>`,
  ].join('');
  const rest = [
    `<h2 style="${STYLE.h2}">${h('settings.heading')}</h2>`,
    `<p style="${STYLE.p}">${h('settings.body')}</p>`,
    settings,
    `<h2 style="${STYLE.h2}">${h('languages.heading')}</h2>`,
    `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>`,
    languages,
    `<div style="${STYLE.footer}">A.D.A.M. v${ADAM_VERSION} • <a href="${profile}" style="${STYLE.link}">${name}</a> • <a href="${github}" style="${STYLE.link}">GitHub</a></div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(intro + commands + rest, lang);
}

/**
 * Creates or updates a GM-only handout, removing duplicates with the same name.
 *
 * @param {string} name Handout name.
 * @param {string} html Notes HTML.
 * @returns {object|null} The handout.
 */
export function upsertHandout(name, html) {
  const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
  const attrs = { name, inplayerjournals: '', archived: false };
  if (HANDOUT_ICON) attrs.avatar = HANDOUT_ICON;
  const handout = primary || createObj('handout', attrs);
  if (!handout) {
    return null;
  }
  if (handout.get('inplayerjournals')) {
    handout.set('inplayerjournals', '');
  }
  if (handout.get('controlledby')) {
    handout.set('controlledby', '');
  }
  if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
    handout.set('avatar', HANDOUT_ICON);
  }
  handout.set('notes', html);
  for (const dup of duplicates) {
    dup.remove();
  }
  return handout;
}

/**
 * Rebuilds the Help handout in the current language.
 *
 * @returns {object|null} The handout.
 */
export function updateHelpHandout() {
  return upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(getSettings().language));
}
