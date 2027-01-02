// The Help handout (GM only). Keep it in step with README.md.

import { button, buildButtonGrid } from './buttons.js';
import {
  AUTHOR_LINKS,
  COMMAND,
  DEFAULT_CONFIG,
  HANDOUT_HELP_NAME,
  HELP_COMMANDS,
  LASTING_TRIGGERS,
  MAX_EFFECTS_PER_SECOND,
  MAX_PLAYLISTS,
  MAX_SOUNDS,
  MAX_SOUNDS_IN_ALL,
  MAX_TRIGGERS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTINGS,
  TRIGGERS,
} from './constants.js';
import { codeBlock, handoutHeader, list, STYLE, table, upsertHandout } from './handouts.js';
import { getDirectionStyle, keepCodeLtr, LOCALE_DEFINITIONS } from './i18n.js';
import { getConfig, getState } from './state.js';
import { tr, trRaw } from './text.js';
import { escapeHtml } from './utils.js';

// Width of a language code button in the Languages table.
const LOCALE_BUTTON_PX = 80;

// Code shown in the For Mod Authors section (not translated).
const API_EXAMPLE = [
  "if (globalThis.SceneScore) SceneScore.play('Battle');",
  "SceneScore.stop('Battle');",
  'SceneScore.stopAll();',
  'SceneScore.list(); // [{ id, name, kind }]',
  "SceneScore.isReady(); // whether the GM's extension is connected",
].join('\n');

const LINKS = {
  extension: [
    'SceneScore for Roll20',
    'https://midniteshadow.online/projects/roll20-mods/scenescore/',
  ],
  extensionPrivacy: [
    'SceneScore for Roll20 Privacy Statement',
    'https://midniteshadow.online/privacy/scenescore/',
  ],
  terms: ['YouTube Terms of Service', 'https://www.youtube.com/t/terms'],
  privacy: ['Google Privacy Policy', 'https://policies.google.com/privacy'],
};

/** Builds a flag, as Roll20 on Windows shows emoji flags as letter pairs. */
function buildFlag(locale) {
  const codes = Array.from(locale.flag).map((c) => c.codePointAt(0).toString(16));
  const label = escapeHtml(locale.flagLabel);
  return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codes.join('-')}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
}

/** Builds the button that switches the Mod to a language. */
function buildLocaleButton(locale) {
  const code = button(locale.code, `${COMMAND} set language ${locale.code}`, {
    primary: locale.code === getConfig().language,
    prefixHtml: buildFlag(locale),
  });
  return `<div style="width:${LOCALE_BUTTON_PX}px">${buildButtonGrid([code], 1, LOCALE_BUTTON_PX)}</div>`;
}

const h = (key, vars) => escapeHtml(tr(`handout.${key}`, vars));
const p = (key, vars) => `<p style="${STYLE.p}">${h(key, vars)}</p>`;
const link = ([text, href]) => `<a href="${href}" style="${STYLE.link}">${text}</a>`;
const code = (text) =>
  `<span style="${STYLE.code}white-space:normal;direction:ltr;unicode-bidi:embed">${escapeHtml(text)}</span>`;
const section = (key, ...body) =>
  [`<h2 style="${STYLE.h2}">`, h(`${key}.heading`), '</h2>', ...body].join('');
const points = (key, ordered) => list(trRaw(`handout.${key}`), ordered);
const columns = (...keys) => keys.map((key) => tr(`handout.columns.${key}`));

/** Shows a setting's default: On or Off, or the value itself. */
function showDefault(key) {
  const value = DEFAULT_CONFIG[key];
  if (typeof value === 'boolean') {
    return tr(value ? 'values.on' : 'values.off');
  }
  return String(value);
}

/**
 * Builds the Help handout in the GM's language.
 *
 * @returns {string} HTML.
 */
export function buildHelpHtml() {
  const commands = HELP_COMMANDS.map(([text, key]) => [
    code(`${COMMAND} ${text}`.trim()),
    escapeHtml(tr(`help.${key}`)),
  ]);
  const settings = SETTINGS.map(([key]) => [
    code(key),
    escapeHtml(tr(`settings.${key}.label`)),
    escapeHtml(showDefault(key)),
    escapeHtml(tr(`settings.${key}.desc`)),
  ]);
  const triggers = TRIGGERS.map((type) => [
    escapeHtml(tr(`triggerKinds.${type}`)),
    h(`triggers.when.${type}`),
    h(`triggers.${LASTING_TRIGGERS.includes(type) ? 'lasting' : 'moment'}`),
  ]);
  const locales = LOCALE_DEFINITIONS.map((l) => [
    buildLocaleButton(l),
    escapeHtml(l.name),
    escapeHtml(l.nativeName || l.name),
  ]);
  const lang = getConfig().language;
  const { maintainer } = AUTHOR_LINKS;
  const html = [
    `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
    handoutHeader(SCRIPT_NAME, `${SCRIPT_VERSION} • ${tr('handout.subtitle')}`),
    section('overview', p('overview.body'), p('overview.needs')),
    section('start', points('start.steps', true)),
    `<p style="${STYLE.p}">${link(LINKS.extension)}</p>`,
    section('players', p('players.body'), points('players.points')),
    section(
      'playlists',
      p('playlists.body'),
      points('playlists.points'),
      p('playlists.limits', { playlists: MAX_PLAYLISTS, sounds: MAX_SOUNDS }),
      `<p style="${STYLE.p}">${escapeHtml(tr('errors.tooManySoundsInAll', { max: MAX_SOUNDS_IN_ALL }))}</p>`
    ),
    section(
      'triggers',
      p('triggers.body'),
      table(columns('trigger', 'when', 'kind'), triggers, lang),
      p('triggers.kinds'),
      points('triggers.points'),
      p('triggers.options', { triggers: MAX_TRIGGERS, effects: MAX_EFFECTS_PER_SECOND })
    ),
    section('board', p('board.body')),
    section('panel', points('panel.points')),
    section('transfer', points('transfer.steps', true), p('transfer.body')),
    section('trouble', points('trouble.points')),
    section('privacy', p('privacy.body'), p('privacy.youtube')),
    `<p style="${STYLE.p}">${link(LINKS.extensionPrivacy)} • ${link(LINKS.terms)} • ${link(LINKS.privacy)}</p>`,
    section('authors', p('authors.body'), codeBlock(API_EXAMPLE, lang), p('authors.ready')),
    section('commands', p('commands.body'), table(columns('command', 'does'), commands, lang)),
    section(
      'settings',
      table(columns('key', 'setting', 'default', 'does'), settings, lang),
      p('settings.body', {
        language: tr('settings.language.label'),
        ready: tr('settings.showReadyMessage.label'),
      })
    ),
    section(
      'languages',
      p('languages.body'),
      p('languages.panel'),
      table(columns('code', 'language', 'native'), locales, lang)
    ),
    section(
      'credits',
      `<p style="${STYLE.p}">${link([maintainer.name, maintainer.profile])} • ${link(['GitHub', maintainer.github])}</p>`,
      p('credits.unofficial')
    ),
    `<div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION}</div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(html, lang);
}

/**
 * Makes the Help handout, or brings it up to date for a new version or language.
 *
 * @param {boolean} [again] Write it even if it is up to date.
 * @returns {object|null} The handout.
 */
export function updateHelp(again = false) {
  const { notices } = getState();
  const [handout] = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME });
  const wanted = `${SCRIPT_VERSION} ${getConfig().language}`;
  if (handout && notices.help === wanted && !again) {
    return handout;
  }
  notices.help = wanted;
  return upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml());
}
