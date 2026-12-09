// The GM-only Help handout, in the house style and the GM's chosen language. It is
// rebuilt when the script loads and after every setting change.

import {
  AUTHOR_LINKS,
  BEACON_SANDBOX_MIN_VERSION,
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_CARD_BG_BOTTOM,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  HANDOUT_NAME,
  SCRIPT_NAME,
  VERSION,
} from './constants.js';
import { button, buildButtonGrid, buttonLines } from './chat.js';
import { COLOR_PALETTES, DEFAULTS } from './defaults.js';
import { getDirectionStyle, LOCALE_DEFINITIONS } from './i18n.js';
import { getTokenObserverScripts, isObserverScriptAvailable } from './observers.js';
import { deathTrackerInstalled } from './owners.js';
import { describeSandbox, getSandboxVersion } from './sandbox.js';
import { currentLocale, rich, richList, tr } from './text.js';
import { escapeHtml } from './utils.js';

/**
 * Command reference for the Help handout, by section: [section key, [[command, description key], …]].
 * Keep this in step with the chat handler and the README.
 */
export const HANDOUT_COMMANDS = [
  [
    'general',
    [
      ['!aura', 'menu'],
      ['!aura settings', 'settings'],
      ['!aura handout', 'handout'],
      ['!aura on / !aura off', 'onOff'],
      ['!aura forceall', 'forceall'],
      ['!aura update', 'update'],
      ['!aura set <setting> <value>', 'set'],
      ['!aura reset', 'reset'],
      ['!aura reset-all', 'resetAll'],
    ],
  ],
  [
    'owners',
    [
      ['!aura owner deathsaves <HealthColors|DeathTracker|off>', 'ownerDeathSaves'],
      ['!aura owner colours <HealthColors|DeathTracker|off>', 'ownerColours'],
      ['!aura owner effects <HealthColors|DeathTracker|off>', 'ownerEffects'],
    ],
  ],
  [
    'health',
    [
      ['!aura bar <1-4>', 'bar'],
      ['!aura tint', 'tint'],
      ['!aura palette <default|colorblind>', 'palette'],
      ['!aura perc <PC> <NPC>', 'perc'],
      ['!aura pc / !aura npc', 'pcNpc'],
      ['!aura dead / !aura deadPC', 'dead'],
      ['!aura oneoff', 'oneoff'],
    ],
  ],
  [
    'aura',
    [
      ['!aura size <n>', 'size'],
      ['!aura a1shape <shape>', 'a1shape'],
      ['!aura opacity <1-100>', 'opacity'],
      ['!aura lock', 'lock'],
    ],
  ],
  [
    'reference',
    [
      ['!aura a1tint <hex>', 'a1tint'],
      ['!aura a2size <n>', 'a2size'],
      ['!aura a2shape <shape>', 'a2shape'],
      ['!aura a2tint <hex>', 'a2tint'],
    ],
  ],
  [
    'names',
    [
      ['!aura gmpc <Yes|No|Off>', 'gmpc'],
      ['!aura gmnpc <Yes|No|Off>', 'gmnpc'],
      ['!aura pcpc <Yes|No|Off>', 'pcpc'],
      ['!aura pcnpc <Yes|No|Off>', 'pcnpc'],
    ],
  ],
  [
    'fx',
    [
      ['!aura fx', 'fx'],
      ['!aura heal <effect>', 'heal'],
      ['!aura hurt <effect>', 'hurt'],
      ['!aura listfx', 'listfx'],
      ['!aura reset-fx', 'resetFx'],
      ['!aura deadfx <track>', 'deadfx'],
    ],
  ],
  [
    'deathSaves',
    [
      ['!aura deathsaves on / off / toggle', 'dsOnOff'],
      ['!aura deathsaves success <field,…>', 'dsSuccess'],
      ['!aura deathsaves failure <field,…>', 'dsFailure'],
      ['!aura deathsaves dyingmarker <tag>', 'dsDying'],
      ['!aura deathsaves stablemarker <tag>', 'dsStable'],
      ['!aura deathsaves markers', 'dsMarkers'],
      ['!aura deathsaves sync', 'dsSync'],
      ['!aura deathsaves debug', 'dsDebug'],
      ['!aura deathsaves watch [status|reset|off]', 'dsWatch'],
      ['!aura deathsaves watchstatus', 'dsWatchStatus'],
      ['!aura deathsaves attrs [filter]', 'dsAttrs'],
    ],
  ],
];

/** Per-character attributes for the Help handout: [name, key under handout.attributes]. */
export const HANDOUT_ATTRIBUTES = [
  ['USECOLOR', 'useColor'],
  ['USEBLOOD', 'useBlood'],
  ['USEHEAL', 'useHeal'],
];

/** Inline styles for the Help handout: the house dark slate (Roll20 strips <style> blocks). */
export const STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
  h3: `color:${COLOR_ACCENT};margin:12px 0 4px 0;font-size:1.05em;`,
  p: `color:${COLOR_TEXT};margin:6px 0;`,
  li: `color:${COLOR_TEXT};margin:3px 0;`,
  table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
  th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
  td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
  code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
};

/**
 * Builds the handout header: the title and a line of small print. The Mod's icon is the
 * handout's journal avatar, so the header does not repeat it.
 *
 * @param {string} title - Title text.
 * @param {string} subtitle - Small print.
 * @returns {string} HTML.
 */
export function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Builds one handout table heading.
 *
 * @param {string} text - Heading text (escaped here).
 * @param {string} [width] - CSS width ('' for none).
 * @returns {string} HTML cell.
 */
function handoutHeading(text, width = '') {
  const size = width ? `width:${width};` : '';
  return `<th style="${STYLE.th}${size}">${escapeHtml(text)}</th>`;
}

/**
 * Builds a handout table. Give a column of buttons a fixed width so they line up.
 *
 * @param {string[]} headings - Column headings (escaped here).
 * @param {string[][]} rows - Cell HTML per row (trusted).
 * @param {string[]} [widths] - CSS width per column ('' or missing for automatic).
 * @returns {string} Table HTML.
 */
export function handoutTable(headings, rows, widths = []) {
  const head = headings.map((h, i) => handoutHeading(h, widths[i])).join('');
  const cell = (c) => `<td style="${STYLE.td}">${c}</td>`;
  const body = rows.map((cells) => `<tr>${cells.map(cell).join('')}</tr>`).join('');
  return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/**
 * Wraps text as inline code in the handout.
 *
 * @param {string} text - Plain text.
 * @returns {string} HTML.
 */
export function handoutCode(text) {
  return `<span style="${STYLE.code}">${escapeHtml(text)}</span>`;
}

/**
 * A handout paragraph.
 *
 * @param {string} html - Paragraph HTML.
 * @returns {string} HTML.
 */
function para(html) {
  return `<p style="${STYLE.p}">${html}</p>`;
}

/**
 * A handout section heading.
 *
 * @param {string} key - Translation key of the heading.
 * @returns {string} HTML.
 */
function heading(key) {
  return `<h2 style="${STYLE.h2}">${rich(key)}</h2>`;
}

/**
 * Builds a flag picture for a locale (Roll20 on Windows shows emoji flags as letter pairs).
 *
 * @param {object} locale - Locale metadata.
 * @returns {string} HTML.
 */
function localeFlag(locale) {
  const codepoints = Array.from(String(locale.flag || '').trim())
    .map((c) => c.codePointAt(0).toString(16))
    .join('-');
  if (!codepoints) return '';
  const label = escapeHtml(locale.flagLabel || locale.name);
  return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;">`;
}

/** Width of the Languages table's Code column, which holds the language buttons. */
const LOCALE_COLUMN_PX = 104;
/** Left and right padding of a handout table cell (STYLE.td). */
const LOCALE_CELL_PADDING_PX = 16;
/** The flag picture before each code: 1.1em plus a 4px gap. */
const LOCALE_FLAG_PX = 20;

/**
 * The first cell of a Languages row: the flag and code as a button that switches the Mod
 * to that language (the language in use is a primary button, the others secondary).
 *
 * @param {object} locale - Locale metadata.
 * @param {number} [lines=1] Height in lines, shared by every language button.
 * @returns {string} HTML table drawing the button.
 */
export function localeButton(locale, lines = 1) {
  return buildButtonGrid([localeButtonSpec(locale)], 1, { lines });
}

/**
 * @param {object} locale - Locale metadata.
 * @returns {object} The button for a language, from button().
 */
function localeButtonSpec(locale) {
  const tone = locale.code === currentLocale() ? 'primary' : 'secondary';
  const label = `${localeFlag(locale)}${escapeHtml(locale.code)}`;
  return button(label, `!aura set language ${locale.code}`, { tone });
}

/**
 * Lines the longest language code needs in the Code column: the column width less the
 * cell padding and the flag picture (which the label measure does not count).
 *
 * @returns {number} Lines, at least 1.
 */
export function localeButtonLines() {
  return buttonLines(LOCALE_DEFINITIONS.map(localeButtonSpec), LOCALE_COLUMN_PX - LOCALE_CELL_PADDING_PX - LOCALE_FLAG_PX);
}

/**
 * A colour swatch with its hex code.
 *
 * @param {number[]} rgb - Red, green and blue (0-255).
 * @returns {string} HTML.
 */
function swatch(rgb) {
  const hex = `#${rgb
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
  return `<span style="display:inline-block;width:14px;height:14px;border:1px solid #888;vertical-align:middle;background-color:${hex};"></span> ${hex}`;
}

/** @returns {string} The Commands section. */
function commandsSection() {
  const sections = HANDOUT_COMMANDS.map(([section, rows]) => {
    const body = rows.map(([cmd, key]) => [handoutCode(cmd), rich(`handout.commands.${key}`)]);
    const title = rich('handout.commands.sections.' + section);
    return `<h3 style="${STYLE.h3}">${title}</h3>${handoutTable(
      [tr('handout.commands.colCommand'), tr('handout.commands.colDesc')],
      body,
    )}`;
  });
  return heading('handout.commands.heading') + sections.join('');
}

/** @returns {string} The Aura shapes section. */
function shapesSection() {
  const row = (key, cmd) => [rich(`handout.shapes.${key}`), handoutCode(cmd), rich(`handout.shapes.${key}Desc`)];
  return (
    heading('handout.shapes.heading') +
    para(rich('handout.shapes.intro')) +
    handoutTable(
      [tr('handout.shapes.colSetting'), tr('handout.shapes.colCommand'), tr('handout.shapes.colDesc')],
      [
        row('radius', '!aura size <n>'),
        row('shape', '!aura a1shape <shape>'),
        row('opacity', '!aura opacity <1-100>'),
        row('lock', '!aura lock'),
      ],
    ) +
    para(rich('handout.shapes.after'))
  );
}

/**
 * @param {object} s - HealthColors state.
 * @returns {string} The Colour palettes section.
 */
function palettesSection(s) {
  const rows = Object.entries(COLOR_PALETTES).map(([name, c]) => {
    const inUse = name === s.colorPalette ? ` <strong>${rich('handout.palettes.inUse')}</strong>` : '';
    return [`${handoutCode(name)}${inUse}`, swatch(c.high), swatch(c.mid), swatch(c.low), swatch(c.dead)];
  });
  const headings = ['colPalette', 'colHigh', 'colMid', 'colLow', 'colDead'].map((k) => tr(`handout.palettes.${k}`));
  return (
    heading('handout.palettes.heading') +
    para(rich('handout.palettes.intro')) +
    handoutTable(headings, rows) +
    para(`${rich('handout.palettes.above')} ${swatch([0, 0, 255])}`)
  );
}

/** @returns {string} The Attribute reference section. */
function attributesSection() {
  const rows = HANDOUT_ATTRIBUTES.map(([name, key]) => [
    handoutCode(name),
    rich(`handout.attributes.${key}`),
    rich(`handout.attributes.${key}Values`),
  ]);
  return (
    heading('handout.attributes.heading') +
    para(rich('handout.attributes.intro')) +
    handoutTable(
      [tr('handout.attributes.colAttribute'), tr('handout.attributes.colControls'), tr('handout.attributes.colValues')],
      rows,
    ) +
    para(rich('handout.attributes.after'))
  );
}

/**
 * Whether an optional Mod is installed, as a short note.
 *
 * @param {boolean} installed - Whether it is installed.
 * @returns {string} HTML.
 */
function detectedNote(installed) {
  return rich(installed ? 'handout.integrations.detected' : 'handout.integrations.notInstalled');
}

/**
 * @param {object} s - HealthColors state.
 * @returns {string} The Optional integrations section.
 */
function integrationsSection(s) {
  const h3 = (title, note = '') => `<h3 style="${STYLE.h3}">${title}${note ? ' ' + note : ''}</h3>`;
  const observerNote = (name) =>
    getTokenObserverScripts().some((e) => e.name === name) ? detectedNote(isObserverScriptAvailable(name)) : '';
  const version = getSandboxVersion();
  const parts = [
    heading('handout.integrations.heading'),
    h3(
      rich('handout.integrations.deathSaves'),
      rich(s.deathSavesOn ? 'handout.integrations.on' : 'handout.integrations.off'),
    ),
    para(rich('handout.integrations.deathSavesBody')),
    para(
      rich('handout.integrations.deathSavesFields', {
        success: s.dsSuccessAttr,
        failure: s.dsFailureAttr,
        version: BEACON_SANDBOX_MIN_VERSION,
        sandbox: version ? describeSandbox() : tr('sandbox.unknown'),
      }),
    ),
    h3('TokenMod', observerNote('TokenMod')),
    para(rich('handout.integrations.tokenMod')),
    h3('SmartAoE', observerNote('SmartAoE')),
    para(rich('handout.integrations.smartAoe')),
    h3('DeathTracker', detectedNote(deathTrackerInstalled())),
    para(rich('handout.integrations.deathTracker')),
    h3(rich('handout.integrations.attributeScripts')),
    para(rich('handout.integrations.attributeScriptsBody')),
    h3(rich('handout.integrations.oneClick')),
    para(rich('handout.integrations.oneClickBody')),
    h3(rich('handout.integrations.api')),
    para(rich('handout.integrations.apiBody')),
  ];
  return parts.join('');
}

/** @returns {string} The Tips and troubleshooting section. */
function tipsSection() {
  const items = richList('handout.tips.items')
    .map((item) => `<li style="${STYLE.li}">${item}</li>`)
    .join('');
  return `${heading('handout.tips.heading')}<ul>${items}</ul>`;
}

/**
 * @param {object} s - HealthColors state.
 * @returns {string} The Current settings section.
 */
function currentSection(s) {
  const yesNo = (v) => tr(v ? 'common.yes' : 'common.no');
  const locale = LOCALE_DEFINITIONS.find((def) => def.code === currentLocale());
  const rows = [
    ['enabled', yesNo(s.auraColorOn)],
    ['healthBar', s.auraBar],
    ['mode', tr(s.auraTint ? 'common.tint' : 'common.aura1')],
    ['palette', s.colorPalette],
    ['perc', `${s.auraPercPC} / ${s.auraPerc}`],
    ['track', `${yesNo(s.PCAura)} / ${yesNo(s.NPCAura)}`],
    ['dead', `${yesNo(s.auraDeadPC)} / ${yesNo(s.auraDead)}`],
    ['radius', s.AuraSize],
    ['shape', s.Aura1Shape],
    ['opacity', s.auraOpacity],
    ['lock', yesNo(s.auraLockPlayers)],
    ['oneOff', yesNo(s.OneOff)],
    ['fx', `${yesNo(s.FX)} (${s.HealFX} / ${s.HurtFX})`],
    ['deathSound', s.auraDeadFX],
    ['deathSaves', yesNo(s.deathSavesOn)],
    ['language', locale ? `${locale.name} (${locale.code})` : currentLocale()],
    ['showReady', yesNo(s.showReadyMessage)],
  ].map(([key, value]) => [rich(`handout.current.${key}`), escapeHtml(value)]);
  return (
    heading('handout.current.heading') +
    handoutTable([tr('handout.current.colSetting'), tr('handout.current.colValue')], rows)
  );
}

/** @returns {string} The Languages section, with a button per language. */
function languagesSection() {
  const lines = localeButtonLines();
  const rows = LOCALE_DEFINITIONS.map((locale) => [
    localeButton(locale, lines),
    escapeHtml(locale.name),
    escapeHtml(locale.nativeName || locale.name),
  ]);
  return (
    heading('handout.languages.heading') +
    para(rich('handout.languages.body')) +
    para(rich('handout.languages.switch')) +
    handoutTable(
      [tr('handout.languages.colCode'), tr('handout.languages.colName'), tr('handout.languages.colNative')],
      rows,
      [`${LOCALE_COLUMN_PX}px`],
    )
  );
}

/** @returns {string} The Credits section and footer. */
function creditsSection() {
  const { maintainer } = AUTHOR_LINKS;
  const link = `<a href="${escapeHtml(maintainer.profile)}" style="${STYLE.link}">${escapeHtml(maintainer.name)}</a>`;
  return (
    heading('handout.credits.heading') +
    para(rich('handout.credits.body')) +
    para(`${rich('handout.credits.maintainer')} ${link}`) +
    `<p style="${STYLE.footer}">${escapeHtml(SCRIPT_NAME)} ${escapeHtml(VERSION)}</p>`
  );
}

/**
 * Generates the Help handout HTML, including a snapshot of the current settings.
 *
 * @returns {string} Handout notes HTML.
 */
export function buildHandoutHtml() {
  const s = state.HealthColors || DEFAULTS;
  const direction = getDirectionStyle(currentLocale());
  return [
    `<div style="${STYLE.outer}${direction}">`,
    handoutHeader(SCRIPT_NAME, `${tr('handout.versionLabel')} ${VERSION} · ${tr('handout.subtitle')}`),
    heading('handout.overview.heading'),
    para(rich('handout.overview.body')),
    commandsSection(),
    shapesSection(),
    palettesSection(s),
    attributesSection(),
    integrationsSection(s),
    tipsSection(),
    currentSection(s),
    languagesSection(),
    creditsSection(),
    '</div>',
  ].join('');
}

/**
 * Gives every HealthColors Help handout that already exists the journal icon, so one made
 * by an older version gets it at start-up.
 *
 * @returns {number} How many handouts were changed.
 */
export function ensureHandoutIcons() {
  let changed = 0;
  for (const handout of findObjs({ _type: 'handout', name: HANDOUT_NAME })) {
    if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
      changed += 1;
    }
  }
  return changed;
}

/**
 * Creates the GM-only Help handout, or rewrites its notes when it already exists.
 * Extra handouts with the same name are left alone (only the first is updated).
 *
 * @returns {object|undefined} The handout object.
 */
export function installHandout() {
  try {
    const html = buildHandoutHtml();
    const handout =
      findObjs({ _type: 'handout', name: HANDOUT_NAME })[0] ||
      createObj('handout', {
        name: HANDOUT_NAME,
        inplayerjournals: '',
        controlledby: '',
        avatar: HANDOUT_ICON,
      });
    if (!handout) return undefined;
    handout.set({ inplayerjournals: '', controlledby: '' });
    if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', html);
    return handout;
  } catch (err) {
    log(`${SCRIPT_NAME}: could not update the Help handout: ${err?.message || err}`);
    return undefined;
  }
}

/**
 * Journal link to the Help handout for chat buttons.
 *
 * @returns {string} URL, or the rebuild command when the handout cannot be found.
 */
export function handoutLink() {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_NAME })[0];
  return handout ? `http://journal.roll20.net/handout/${handout.id}` : '!aura handout';
}
