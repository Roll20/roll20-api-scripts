// The Help handout (GM only).

import {
  AUTHOR_LINKS,
  COMMAND,
  HANDOUT_HELP_NAME,
  HELP_COMMANDS,
  MARKER_PREFIX,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTINGS,
  STORE_LINKS,
} from './constants.js';
import { button, buildButtonGrid } from './buttons.js';
import { STYLE, codeBlock, handoutHeader, list, table, upsertHandout } from './handouts.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { getConfig } from './state.js';
import { escapeHtml } from './utils.js';

// Width of a language code button in the Help handout's Languages table.
const LOCALE_BUTTON_PX = 80;

// Code shown in the For Mod Authors section (not translated).
const MARKER_EXAMPLE = `<span style="display:none">${MARKER_PREFIX}|<mod>|<key>|<title></span>`;
const API_EXAMPLE = [
  "const marker = ModPanel.tag('mymod', 'turn-prompt', 'Turn prompt');",
  "sendChat('MyMod', '/w gm <div style=\"…\">' + marker + '…card…</div>');",
].join('\n');
const FALLBACK_EXAMPLE = [
  "const panelTag = (mod, key = '', title = '') =>",
  '  globalThis.ModPanel',
  '    ? globalThis.ModPanel.tag(mod, key, title)',
  `    : '<span style="display:none">${MARKER_PREFIX}|' + mod + '|' + key + '|' + title + '</span>';`,
].join('\n');

/**
 * Builds a flag image for a locale (Roll20 on Windows shows emoji flags as
 * letter pairs).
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
 * button that switches the Mod to that language. The language in use is a
 * primary button; the others are secondary ones.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML holding the button.
 */
export function buildLocaleButton(locale, current) {
  const code = button(locale.code, `${COMMAND} set language ${locale.code}`, {
    primary: locale.code === current,
    prefixHtml: buildLocaleFlag(locale),
  });
  // A one-button grid in a fixed-width box, so every code button is one size.
  return `<div style="width:${LOCALE_BUTTON_PX}px">${buildButtonGrid([code], 1, LOCALE_BUTTON_PX)}</div>`;
}

/**
 * Builds the list of store pages for the extension, one per browser.
 *
 * @returns {string} HTML.
 */
function buildStoreList() {
  const items = STORE_LINKS.map(
    ({ browser, name, url }) =>
      `<li style="${STYLE.li}">${browser}: <a href="${url}" style="${STYLE.link}">${name}</a></li>`
  );
  return `<ul>${items.join('')}</ul>`;
}

/**
 * Builds the Help handout.
 *
 * @param {string} locale Locale code.
 * @returns {string} HTML.
 */
export function buildHelpHtml(locale) {
  const lang = getLocale(locale);
  const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
  const raw = (key) => tRaw(`handout.${key}`, lang);
  const p = (key) => `<p style="${STYLE.p}">${h(key)}</p>`;
  const code = (text) =>
    `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
  const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;
  const commands = HELP_COMMANDS.map(([text, key]) => [
    code(`${COMMAND} ${text}`.trim()),
    escapeHtml(t(`help.${key}`, lang)),
  ]);
  const settings = SETTINGS.map(([key]) => [
    code(key),
    escapeHtml(t(`settings.${key}.label`, lang)),
    escapeHtml(t(`settings.${key}.desc`, lang)),
  ]);
  const locales = LOCALE_DEFINITIONS.map((l) => [
    buildLocaleButton(l, lang),
    escapeHtml(l.name),
    escapeHtml(l.nativeName || l.name),
  ]);
  const { maintainer } = AUTHOR_LINKS;
  const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', p('overview.body') + p('overview.unchanged'))}
    ${section('install', p('install.stores') + buildStoreList() + list(raw('install.steps'), true) + p('install.update') + p('install.mod'))}
    ${section('using', list(raw('using.points')))}
    ${section('testing', p('testing.intro') + list(raw('testing.points')))}
    ${section('authors', p('authors.intro') + codeBlock(MARKER_EXAMPLE, lang) + list(raw('authors.points')) + p('authors.apiIntro') + codeBlock(API_EXAMPLE, lang) + p('authors.fallbackIntro') + codeBlock(FALLBACK_EXAMPLE, lang))}
    ${section('privacy', p('privacy.body'))}
    ${section('commands', `${p('commands.intro')}${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands, lang)}`)}
    ${section('settings', `${p('settings.intro')}${table([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings, lang)}`)}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales, lang)}`)}
    ${section('credits', `<p style="${STYLE.p}">${h('credits.maintainer')} <a href="${maintainer.profile}" style="${STYLE.link}">${maintainer.name}</a> • <a href="${maintainer.github}" style="${STYLE.link}">GitHub</a></p>`)}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer')}</div>
  </div>`;
  return keepCodeLtr(html, lang);
}

/**
 * Creates or refreshes the Help handout.
 *
 * @returns {object|null} The handout.
 */
export function installHandouts() {
  return upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(getConfig().language));
}
