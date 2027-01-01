// ————— HELP HANDOUT —————
// The GM-only Help & Reference handout, in the house style (reference: GMEyesOnly src/handouts.js and
// src/journals.js) and the GM's language.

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
  HANDOUT_HELP_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  scriptName,
  SETTINGS,
  version,
} from './constants.js';
import {
  getCodeDirectionStyle,
  getDirectionStyle,
  getLocale,
  getLtrBlockStyle,
  hasHebrew,
  isolate,
  isRtl,
  keepCodeLtr,
  LOCALE_DEFINITIONS,
  t,
  tRaw,
} from './i18n.js';
import { findSpellTemplate, SPELL_TEMPLATES, spellCommand, spellSize } from './spells.js';
import { getConfig } from './state.js';

/**
 * The Help handout's name in a language, such as "SmartAoE — Help & Reference".
 *
 * @param {string} [lang] - Locale (default: the Language setting).
 * @returns {string} Name.
 */
export const handoutName = (lang = getConfig().language) => `${scriptName} — ${t('handout.subtitle', lang)}`;

/**
 * Finds the Help handout under its name in any language, or the English name it always had, so switching the
 * language renames it rather than making another.
 *
 * @returns {object|undefined} The Roll20 handout.
 */
export const findHelpHandout = function () {
  const names = new Set([HANDOUT_HELP_NAME, ...LOCALE_DEFINITIONS.map((locale) => handoutName(locale.code))]);
  return findObjs({ _type: 'handout' }).find((h) => names.has(h.get('name')));
};

/** Chat commands for the help handout: [command, text key]. Keep in step with COMMAND_HANDLERS and the README. */
export const HANDOUT_COMMANDS = [
  [`${COMMAND} {{ --param|value … }}`, 'create'],
  [`${COMMAND} menu`, 'menu'],
  [`${COMMAND} spells [2014|2024|tce|all|macro]`, 'spells'],
  [`${COMMAND} spell <name> [--param|value …]`, 'spell'],
  [`${COMMAND} set [<setting> <value>]`, 'set'],
  [`${COMMAND} evasion`, 'evasion'],
  [`${COMMAND} removed`, 'removed'],
  [`${COMMAND} help`, 'help'],
  ['!smarttrigger [controlTokenID]', 'trigger'],
  ['!smartquery <tokenID>', 'query'],
  ['!smartrotateorigin cw|ccw', 'rotate'],
  ['!smartremove', 'remove'],
  ['!smartclearcache', 'clearCache'],
  ['!smarthelp', 'help'],
  ['!smartapply …', 'apply'],
];

/** `!smartaoe` parameters for the help handout, grouped: group key → text key → parameter. */
export const HANDOUT_PARAMS = {
  shape: {
    aoeType: '--aoeType',
    radius: '--radius',
    size: '--size',
    width: '--width',
    origin: '--origin',
    offset: '--offset',
    forceIntersection: '--forceIntersection',
    minArea: '--minGridArea / --minTokArea',
    instant: '--instant',
    affectsCaster: '--affectsCaster',
    blockedBy: '--blockedBy',
    aoeLayer: '--aoeLayer',
    ids: '--selectedID / --playerID',
    once: '--once',
  },
  control: {
    controlTokName: '--controlTokName',
    controlTokSize: '--controlTokSize / --controlTokSide',
    controlTokColor: '--controlTokColor',
    isDrawing: '--isDrawing / --tooltip',
    aoeColor: '--aoeColor / --aoeOutlineColor',
    gridColor: '--gridColor / --outlineOnly',
    aoeImage: '--aoeImage',
    fx: '--fx',
    sounds: '--spawnSound / --moveSound / --triggerSound / --deleteSound',
    turnorder: '--turnorder',
  },
  saves: {
    dc: '--dc',
    saveFormula: '--saveFormula',
    noSave: '--noSave / --ignore',
    evasion: '--saveType / --evasion',
    damageFormula: '--damageFormula1 … --damageFormula10',
    damageType: '--damageType1 … --damageType10',
    damageSaveRule: '--damageSaveRule',
    bar: '--bar / --autoApply',
    damageTo: '--damageTo',
    defences: '--resistAttr / --vulnerableAttr / --immunityAttr',
    rules: '--resistanceRule / --vulnerableRule',
    resource: '--resource',
    slot: '--slot',
    globalDamage: '--globalDamage',
    conditions: '--conditionFail / --conditionPass',
    zeroHP: '--zeroHPmarker / --removeAtZero',
    casterCondition: '--casterCondition',
  },
  card: {
    cardText: '--title / --leftSub / --rightSub / --desc',
    hideNames: '--hideNames',
    whisper: '--whisperAll / --whisperResults',
    styling: '--titleCardBackground …',
  },
};

/** Example macros for the help handout: [title key, macro text]. */
export const HANDOUT_EXAMPLES = [
  [
    'oneTarget',
    '!smartaoe {{\n  --title|Inflict Wounds\n  --aoeType|square, float\n  --size|5ft\n  --dc|@{selected|spell_save_dc}\n  --saveFormula|5eCON\n  --damageFormula1|[[2d10]]\n  --damageType1|necrotic\n  --instant|true\n}}',
  ],
  ['cube', '!smartaoe {{\n  --aoeType|square, float\n  --radius|10ft\n}}'],
  ['cone', '!smartaoe {{\n  --aoeType|5econe\n  --radius|30ft\n  --minGridArea|0.25\n  --origin|nearest, face\n}}'],
  [
    'fireball',
    '!smartaoe {{\n  --aoeType|circle, float\n  --radius|20ft\n  --dc|@{selected|spell_save_dc}\n  --saveFormula|5eDEX\n  --damageFormula1|[[8d6]]\n  --damageType1|fire\n  --zeroHPmarker|dead\n  --fx|burst-fire\n}}',
  ],
  [
    'extraDamage',
    '!smartaoe {{\n  --aoeType|line\n  --radius|30ft\n  --dc|15\n  --saveFormula|5eDEX\n  --damageFormula1|[[1d10 + 1d10 + 3d6 + 3 + 1d4 + 3]]\n  --damageType1|fire\n}}',
  ],
  [
    'healing',
    '!smartaoe {{\n  --aoeType|circle, float\n  --radius|15ft\n  --noSave|true\n  --damageFormula1|-10\n  --autoApply|true\n}}',
  ],
  [
    'sheetRoll',
    'D&D 2024, CRL 2.3.0+:\n!crl new Fireball area --fields title=Fireball Damage --commands /w "${player}" [Place Fireball (${total} damage)](!smartaoe spell fireball --selectedID|${characterid} --dc|spell_save_dc --saveFormula|5eDEX --damageFormula1|${total} --damageType1|fire)\n\nD&D 2014, CRL 2.3.0+:\n!crl new Fireball area --templates dmg atkdmg --text Fireball --commands /w "${player}" [Place Fireball (${field:dmg1} damage)](!smartaoe spell fireball --selectedID|${characterid} --dc|spell_save_dc --saveFormula|5eDEX --damageFormula1|${field:dmg1} --damageType1|fire)\n\nCRL 2.0.0+:\n!crl new Fireball area --fields title=Fireball Damage --commands /w "${player}" [Place Fireball (${total} damage)](!smartaoe spell fireball --selectedID|&#64;{${character}|character_id} --dc|&#64;{${character}|spell_save_dc} --saveFormula|5eDEX --damageFormula1|${total} --damageType1|fire)',
  ],
];

/**
 * Inline styles for the help handout (house layout: dark slate with light text, so it reads the same in Roll20's
 * light and dark themes; SmartAoE's orange accent). Roll20 strips <style> blocks, so every element sets its own.
 */
export const HANDOUT_STYLE = {
  outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;font-size:13px;line-height:1.5;`,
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
  code: 'font-family:monospace;color:#ffd58a;',
  pre: `font-family:monospace;color:#ffd58a;background:${COLOR_HEADER_BG};border:1px solid ${COLOR_BORDER};padding:6px;white-space:pre-wrap;margin:4px 0 10px 0;`,
  link: `color:${COLOR_ACCENT};`,
  footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
};

/**
 * Escapes text for handout HTML, including the characters Roll20 reads as attribute, ability and query syntax.
 *
 * @param {*} text - Value to escape.
 * @returns {string} HTML-safe text.
 */
export const escapeHandoutHtml = function (text) {
  return String(text ?? '').replaceAll(
    /[&<>"'{}|@]/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '{': '&#123;',
        '}': '&#125;',
        '|': '&#124;',
        '@': '&#64;',
      })[ch],
  );
};

/**
 * Builds a handout table.
 *
 * @param {string[]}   headings - Column headings (plain text).
 * @param {string[][]} rows     - Cell HTML per row.
 * @param {string} [lang]       - Locale, for the headings' direction.
 * @returns {string} Table HTML.
 */
export const handoutTable = function (headings, rows, lang = getConfig().language) {
  const S = HANDOUT_STYLE;
  const head = headings
    .map((h) => `<th style="${S.th}${getDirectionStyle(lang)}">${escapeHandoutHtml(h)}</th>`)
    .join('');
  const cell = (c) => `<td style="${S.td}">${c}</td>`;
  const body = rows.map((cells) => `<tr>${cells.map(cell).join('')}</tr>`).join('');
  return `<table style="${S.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
};

/**
 * Wraps text as inline code in the handout.
 *
 * @param {string} text - Plain text.
 * @param {string} [lang] - Locale.
 * @returns {string} HTML.
 */
export const handoutCode = function (text, lang = getConfig().language) {
  return `<span style="${HANDOUT_STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHandoutHtml(text)}</span>`;
};

/**
 * Escapes text for the handout, showing the parts in `backticks` as inline code that doesn't break across lines
 * and **bold** as bold.
 *
 * @param {string} text - Plain text with optional `code` spans.
 * @param {string} [lang] - Locale.
 * @returns {string} HTML.
 */
export const handoutText = function (text, lang = getConfig().language) {
  return String(text ?? '')
    .split('`')
    .map((part, i) =>
      i % 2 === 1
        ? `<span style="${HANDOUT_STYLE.code}white-space:nowrap;${getCodeDirectionStyle(lang)}">${escapeHandoutHtml(part)}</span>`
        : escapeHandoutHtml(part).replaceAll(/\*\*([^*]+)\*\*/g, '<b>$1</b>'),
    )
    .join('');
};

/**
 * Escapes the text of a handout table's cell. In a right-to-left language, text with no Hebrew (true, #RRGGBB) stays
 * left to right.
 *
 * @param {string} text - Plain text.
 * @param {string} lang - Locale.
 * @returns {string} HTML.
 */
const cellText = (text, lang) => {
  const html = escapeHandoutHtml(text);
  if (hasHebrew(text) || !isRtl(lang)) return html;
  return `<span style="${getCodeDirectionStyle(lang)}">${html}</span>`;
};

/**
 * Builds the handout's header: the title and a line of small print. The Mod's icon is the handout's journal avatar,
 * which Roll20 shows above the notes and in the Journal list, so the header does not repeat it.
 *
 * @param {string} title - Title text.
 * @param {string} subtitle - Small print.
 * @returns {string} HTML.
 */
export const handoutHeader = function (title, subtitle) {
  const S = HANDOUT_STYLE;
  return `<div style="${S.header}"><h1 style="${S.h1}">${escapeHandoutHtml(title)}</h1><p style="${S.subtitle}">${escapeHandoutHtml(subtitle)}</p></div>`;
};

// One width for every language button (room for a flag and "pt-BR"), after the button style so it wins.
const LOCALE_BUTTON_LAYOUT =
  'display:block;width:6.4em;box-sizing:border-box;margin:1px 0;text-align:center;white-space:nowrap;';

/**
 * Builds a flag image for a locale (Roll20 on Windows shows emoji flags as letter pairs).
 *
 * @param {object} locale - Locale metadata.
 * @returns {string} HTML.
 */
const buildLocaleFlag = function (locale) {
  const codepoints = Array.from(String(locale.flag || '').trim())
    .map((c) => c.codePointAt(0).toString(16))
    .join('-');
  if (!codepoints) return '';
  const label = escapeHandoutHtml(locale.flagLabel || locale.name);
  return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
};

/**
 * Builds the first cell of a Languages table row: the flag and code as a button that switches the Mod to that
 * language. The language in use is a primary button; the others are secondary ones. Every one has the same width
 * and border, so the column of buttons lines up whatever the code's length.
 *
 * @param {object} locale - Locale metadata.
 * @param {string} current - Locale code in use.
 * @returns {string} HTML anchor.
 */
export const buildLocaleButton = function (locale, current) {
  const style = locale.code === current ? HANDOUT_STYLE.btn : HANDOUT_STYLE.btnDark;
  //the flag and code stay left to right, or the flag's margin ends up on its far side
  const direction = isRtl(current) ? 'direction:ltr;' : '';
  const command = `${COMMAND} set language ${locale.code}`;
  return `<a href="${escapeHandoutHtml(command)}" style="${style}${LOCALE_BUTTON_LAYOUT}${direction}">${buildLocaleFlag(locale)}${escapeHandoutHtml(locale.code)}</a>`;
};

const shapeInWords = (spell, rules, lang) =>
  t(`spells.shapes.${spell.shape}`, lang, { size: spellSize(spell, rules), width: spell.width ?? '' });

/**
 * A spell template's shape in words, such as "20-ft radius".
 *
 * @param {object} spell - Template.
 * @param {string} rules - '2014' or '2024'.
 * @param {string} lang - Locale.
 * @returns {string} Text.
 */
export const spellShapeText = (spell, rules, lang) =>
  isRtl(lang)
    ? shapeInWords(spell, rules, lang).replaceAll(/\d{1,4} ft/g, (size) => isolate(size, lang))
    : shapeInWords(spell, rules, lang);

/**
 * Builds the spell templates section: how to use them, the command one template makes, and a table of every
 * template.
 *
 * @param {string} lang - Locale.
 * @param {string} rules - The spellRules setting.
 * @returns {string} HTML.
 */
const buildSpellsSection = function (lang, rules) {
  const S = HANDOUT_STYLE;
  const usage = (tRaw('handout.spells.usage', lang) || []).map(
    (x) => `<li style="${S.li}">${handoutText(x, lang)}</li>`,
  );
  const rows = SPELL_TEMPLATES.map((spell) => {
    const sizes = typeof spell.size === 'number' ? '' : ` (2014: ${spell.size['2014']} ft)`;
    return [
      cellText(`${spell.name}${spell.lasting ? ' ⟳' : ''}`, lang),
      escapeHandoutHtml(spellShapeText(spell, '2024', lang) + sizes),
      escapeHandoutHtml(spell.books.map((b) => t(`spells.books.${b}`, lang)).join(', ')),
      handoutCode(`${COMMAND} spell ${spell.key}`, lang),
    ];
  });
  return (
    `<p style="${S.p}">${handoutText(t('handout.spells.intro', lang), lang)}</p>` +
    `<ul>${usage.join('')}</ul>` +
    `<pre style="${S.pre}${getLtrBlockStyle(lang)}">${escapeHandoutHtml(spellCommand(findSpellTemplate('fireball'), rules))}</pre>` +
    handoutTable(
      ['colSpell', 'colShape', 'colBooks', 'colCommand'].map((k) => t(`handout.spells.${k}`, lang)),
      rows,
    )
  );
};

/**
 * Generates the help handout HTML.
 *
 * @param {string} [locale] - Locale code (default: the language setting).
 * @returns {string} Handout notes HTML.
 */
export const buildHandoutHtml = function (locale = getConfig().language) {
  const lang = getLocale(locale);
  const S = HANDOUT_STYLE;
  const tx = (key, vars) => t(`handout.${key}`, lang, vars);
  const p = (key) => `<p style="${S.p}">${handoutText(tx(key), lang)}</p>`;
  const li = (x) => `<li style="${S.li}">${handoutText(x, lang)}</li>`;
  const list = (key, tag = 'ul') => {
    const items = (tRaw('handout.' + key, lang) || []).map(li).join('');
    return `<${tag}>${items}</${tag}>`;
  };
  const h3 = (text) => `<h3 style="${S.h3}">${escapeHandoutHtml(text)}</h3>`;
  const section = (key, body) => `<h2 style="${S.h2}">${escapeHandoutHtml(tx(key + '.heading'))}</h2>${body}`;
  const pairs = (key) => tRaw(`handout.${key}`, lang) || [];

  const commands = handoutTable(
    [tx('commands.colCommand'), tx('commands.colDesc')],
    HANDOUT_COMMANDS.map(([cmd, key]) => [handoutCode(cmd, lang), handoutText(tx('commands.' + key), lang)]),
  );
  const params =
    p('params.intro') +
    Object.entries(HANDOUT_PARAMS)
      .map(
        ([group, rows]) =>
          h3(tx('params.groups.' + group)) +
          handoutTable(
            [tx('params.colParameter'), tx('params.colValues'), tx('params.colDefault')],
            Object.entries(rows).map(([key, name]) => [
              handoutCode(name, lang),
              cellText(tx('params.rows.' + key + '.values'), lang),
              cellText(tx('params.rows.' + key + '.def'), lang),
            ]),
          ),
      )
      .join('');
  const examples = HANDOUT_EXAMPLES.map(
    ([key, macro]) =>
      h3(tx('examples.' + key)) + `<pre style="${S.pre}${getLtrBlockStyle(lang)}">${escapeHandoutHtml(macro)}</pre>`,
  ).join('');
  const grid =
    p('grid.intro') +
    handoutTable(
      [tx('grid.colRules'), tx('grid.colSettings')],
      pairs('grid.rows').map(([rules, settings]) => [handoutText(rules, lang), handoutText(settings, lang)]),
    ) +
    p('grid.ruling') +
    p('grid.size') +
    p('grid.note');
  const tips = `<ul>${pairs('tips.rows')
    .map(([title, text]) => `<li style="${S.li}"><b>${escapeHandoutHtml(title)}:</b> ${handoutText(text, lang)}</li>`)
    .join('')}</ul>`;
  const settings =
    p('settings.intro') +
    handoutTable(
      [tx('settings.colKey'), tx('settings.colName'), tx('settings.colDesc')],
      SETTINGS.map(([key]) => [
        handoutCode(key, lang),
        escapeHandoutHtml(t(`settings.${key}.label`, lang)),
        escapeHandoutHtml(t(`settings.${key}.desc`, lang)),
      ]),
    );
  const languages =
    `<p style="${S.p}">${handoutText(tx('languages.body'), lang)} ${handoutText(tx('languages.switch'), lang)}</p>` +
    handoutTable(
      [tx('languages.colCode'), tx('languages.colName'), tx('languages.colNative')],
      LOCALE_DEFINITIONS.map((l) => [
        buildLocaleButton(l, lang),
        escapeHandoutHtml(l.name),
        escapeHandoutHtml(l.nativeName || l.name),
      ]),
    );
  const { original, maintainer } = AUTHOR_LINKS;
  const credits =
    `<p style="${S.p}">${escapeHandoutHtml(tx('credits.original'))} <a href="${original.profile}" style="${S.link}">${escapeHandoutHtml(original.name)}</a></p>` +
    `<p style="${S.p}">${escapeHandoutHtml(tx('credits.maintainer'))} <a href="${maintainer.profile}" style="${S.link}">${maintainer.name}</a> • <a href="${maintainer.github}" style="${S.link}">GitHub</a></p>`;

  const html = [
    `<div style="${S.outer}${getDirectionStyle(lang)}">`,
    handoutHeader(scriptName, `${tx('versionLabel')} ${version} • ${tx('subtitle')}`),
    section('overview', p('overview.body')),
    section('quickStart', list('quickStart.steps', 'ol')),
    section('spells', buildSpellsSection(lang, getConfig().spellRules)),
    section('commands', commands),
    section('params', params),
    section('examples', examples),
    section('grid', grid),
    section('integration', p('integration.body')),
    section('tips', tips),
    section('settings', settings),
    section('languages', languages),
    section('credits', credits),
    `<div style="${S.footer}">${scriptName} ${version} • ${escapeHandoutHtml(tx('footer'))}</div>`,
    '</div>',
  ].join('');
  return keepCodeLtr(html, lang);
};

/**
 * Creates the GM-only help handout, or rewrites its notes when it already exists. It keeps the Mod's icon as its
 * journal avatar. Extra handouts with the same name are left alone (only the first is updated).
 *
 * @returns {object|undefined} The Roll20 handout, or undefined if it could not be written.
 */
export const installHandout = function () {
  try {
    const handout =
      findHelpHandout() ||
      createObj('handout', {
        name: handoutName(),
        inplayerjournals: '',
        controlledby: '',
        ...(HANDOUT_ICON ? { avatar: HANDOUT_ICON } : {}),
      });
    if (!handout) return undefined;
    handout.set({ name: handoutName(), inplayerjournals: '', controlledby: '' });
    if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', buildHandoutHtml());
    return handout;
  } catch (err) {
    log(`${scriptName}: could not update the help handout: ${err?.message || err}`);
    return undefined;
  }
};

/**
 * Identifies who sent a chat command, for whispering replies back to them.
 *
 * @param {object} msg - Roll20 chat message.
 * @param {string} [fallback=''] - Whisper prefix to use when the player can't be found (e.g. '/w gm').
 * @returns {{who:(string|undefined), whisperString:string}} The player's display name and '/w "name"' prefix.
 */
export const getCaller = function (msg, fallback = '') {
  const player = getObj('player', msg.playerid);
  const who = player ? player.get('_displayname') : undefined;
  return { who, whisperString: who === undefined ? fallback : `/w "${who}"` };
};
