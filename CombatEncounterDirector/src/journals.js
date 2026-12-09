import {
  BOSS_PRESETS,
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_TEXT,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COMMAND,
  DECK_VIEW_KEYS,
  DECK_VIEWS,
  DEFAULT_DECK_VIEW,
  DUPLICATE_OPTIONS,
  HANDOUT_ICON,
  JOURNAL_PANEL_NAME,
  JOURNAL_STATUS_NAME,
  PARTY_PRESETS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  VALID_CLEAR_BLOOD,
} from './constants.js';
import {
  BUTTON_INLINE_LAYOUT,
  BUTTON_SECONDARY_STYLE,
  BUTTON_STYLE,
  buildButton,
  buildButtonGrid,
  fillCell,
  buildHandoutCard,
  buildSecondaryButton,
  buildTable,
} from './chat.js';
import { bloodInstalled } from './blood.js';
import { LOCALE_DEFINITIONS, t } from './i18n.js';
import { getConfig } from './state.js';
import { resolvePartyPresetBySize } from './scaling.js';
import { ensureHandoutIcon, escapeHtml, roundAtLeastOne } from './utils.js';

// ---------------------------------------------------------------------------
// Style constants shared across journal sections
// ---------------------------------------------------------------------------

// The active tab is a chat-style primary button that cannot be clicked
const BTN_TAB_ACTIVE = [
  `background:${COLOR_ACCENT}`,
  `color:${COLOR_BUTTON_TEXT}`,
  `border:1px solid ${COLOR_ACCENT}`,
  'padding:2px 7px',
  'border-radius:3px',
  'font-weight:bold',
  'font-size:0.9em',
  BUTTON_INLINE_LAYOUT,
].join(';');

// Each section is headed like a chat card's title bar
const SECTION_HEADER = [
  `background:${COLOR_HEADER_BG}`,
  `color:${COLOR_HEADER_TEXT}`,
  'padding:3px 8px',
  `border-bottom:2px solid ${COLOR_ACCENT}`,
  'font-variant:small-caps',
  'font-weight:bold',
  'text-align:center',
  'letter-spacing:0.05em',
  'margin:8px 0 3px 0',
].join(';');

const SECTION_BODY = 'padding:2px 4px 4px 4px';

// The Languages table's Code column: one width, so every code button is the same size.
const LANGUAGE_CODE_WIDTH = '6em';

const SECTION_DESC_STYLE = [
  `color:${COLOR_MUTED}`,
  'font-size:0.8em',
  'padding:1px 6px 5px 6px',
  'line-height:1.4',
].join(';');

const DIVIDER = `<hr style="border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0">`;

/**
 * Builds the small muted label above a group of buttons.
 *
 * @param {string} text Label text (escaped).
 * @returns {string} HTML div string.
 */
function groupLabel(text) {
  return `<div style="color:${COLOR_MUTED};font-size:0.8em;margin-top:3px">${escapeHtml(text)}</div>`;
}

/**
 * Builds a section header div.
 *
 * @param {string} title Section title.
 * @returns {string} HTML div string.
 */
function section(title) {
  return `<div style="${SECTION_HEADER}">${escapeHtml(title)}</div>`;
}

/**
 * Builds a section description paragraph — shown directly beneath the section
 * heading and above the first row of buttons.
 *
 * @param {string} text Description text (plain, will be escaped).
 * @returns {string} HTML div string.
 */
function desc(text) {
  return `<div style="${SECTION_DESC_STYLE}">${escapeHtml(text)}</div>`;
}

// ---------------------------------------------------------------------------
// Deck tab bar
// ---------------------------------------------------------------------------

/**
 * Returns the i18n label for a deck view key.
 *
 * @param {string} key Deck view key.
 * @param {string} lang Locale code.
 * @returns {string} Translated label.
 */
function deckViewLabel(key, lang) {
  const map = {
    all: t('ui.deckViewAll', lang),
    scaling: t('ui.deckViewScaling', lang),
    positioning: t('ui.deckViewPositioning', lang),
    admin: t('ui.deckViewAdmin', lang),
  };
  return map[key] || DECK_VIEWS[key]?.label || key;
}

/**
 * Builds the pseudo-tab row shown at the top of every Command Deck view.
 * The active tab is a non-clickable highlighted span; inactive tabs are buttons.
 *
 * @param {string} activeView Currently active deck view key.
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildDeckTabs(activeView, lang) {
  const tabs = DECK_VIEW_KEYS.map((key) => {
    const label = deckViewLabel(key, lang);
    if (key === activeView) {
      return `<span style="${BTN_TAB_ACTIVE}">${escapeHtml(label)}</span>`;
    }
    return buildSecondaryButton(label, `${COMMAND} deck ${key}`);
  });
  return `<div style="padding:4px 4px 2px 4px">${buildButtonGrid(tabs, tabs.length)}</div>`;
}

// ---------------------------------------------------------------------------
// Section renderers
// ---------------------------------------------------------------------------

/**
 * Builds the quick-actions section with preset scaling and boss buttons.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildQuickActionsSection(lang) {
  const partyPresetButtons = Object.entries(PARTY_PRESETS).map(([key, preset]) =>
    buildButton(preset.label, `${COMMAND} scale preset ${key}`)
  );
  const bossPresetButtons = Object.entries(BOSS_PRESETS).map(([key, preset]) =>
    buildButton(preset.label, `${COMMAND} boss ${key}`)
  );

  return [
    section(t('ui.quickActions', lang)),
    desc(t('ui.quickActionsDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    buildButtonGrid(partyPresetButtons, 2),
    buildButtonGrid(bossPresetButtons, 4),
    '</div>',
  ].join('');
}

/**
 * Builds the party scaling section with preset and party-size controls.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildPartyScalingSection(lang) {
  const presetButtons = Object.entries(PARTY_PRESETS).map(([key, preset]) =>
    buildButton(preset.label, `${COMMAND} scale preset ${key}`)
  );
  const sizeButtons = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((size) =>
    buildSecondaryButton(String(size), `${COMMAND} scale party ${size}`)
  );

  return [
    section(t('ui.partyScaling', lang)),
    desc(t('ui.partyScalingDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    buildButtonGrid(presetButtons, 2),
    groupLabel(t('ui.partySizeLabel', lang)),
    buildButtonGrid(sizeButtons, 6),
    '</div>',
  ].join('');
}

/**
 * Builds the custom scaling section for HP/AC adjustments.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildCustomScalingSection(lang) {
  const hpButtons = [25, 50, 75, 100, 125, 150, 175, 200, 300].map((pct) =>
    (pct === 100 ? buildSecondaryButton : buildButton)(`${pct}%`, `${COMMAND} scale hp ${pct}`)
  );
  const acButtons = [-3, -2, -1, 0, 1, 2, 3, 4, 5].map((mod) => {
    const label = mod >= 0 ? `+${mod}` : String(mod);
    return (mod === 0 ? buildSecondaryButton : buildButton)(label, `${COMMAND} scale ac ${mod}`);
  });

  return [
    section(t('ui.customScaling', lang)),
    desc(t('ui.customScalingDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    groupLabel(t('ui.hpPercentLabel', lang)),
    buildButtonGrid(hpButtons, 3),
    groupLabel(t('ui.acModLabel', lang)),
    buildButtonGrid(acButtons, 3),
    '</div>',
  ].join('');
}

/**
 * Builds the boss tools section.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildBossToolsSection(lang) {
  const bossButtons = Object.entries(BOSS_PRESETS).map(([key, preset]) =>
    buildButton(preset.label, `${COMMAND} boss ${key}`)
  );

  return [
    section(t('ui.bossTools', lang)),
    desc(t('ui.bossToolsDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    buildButtonGrid(bossButtons, 4),
    `<div style="color:${COLOR_MUTED};font-size:0.75em;margin-top:2px">${escapeHtml(t('ui.bossPresetHint', lang))}</div>`,
    '</div>',
  ].join('');
}

/**
 * Builds reinforcement controls for duplication and numbering.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildReinforcementsSection(lang) {
  const duplicateButtons = DUPLICATE_OPTIONS.map((count) =>
    buildButton(`×${count}`, `${COMMAND} reinforce duplicate ${count}`)
  );
  const customDuplicateButton = buildButton(
    t('ui.customDuplicate', lang),
    `${COMMAND} reinforce duplicate ?{Copies|3}`
  );
  const autoNumberButton = buildSecondaryButton(
    t('ui.autoNumber', lang),
    `${COMMAND} reinforce enumerate`
  );

  return [
    section(t('ui.reinforcements', lang)),
    desc(t('ui.reinforcementsDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    groupLabel(t('ui.duplicateSelected', lang)),
    buildButtonGrid(duplicateButtons, 4),
    buildButtonGrid([customDuplicateButton, autoNumberButton], 2),
    '</div>',
  ].join('');
}

/**
 * Builds layer and visibility controls.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildLayerVisibilitySection(lang) {
  const layerButtons = [
    buildButton(t('ui.tokenLayer', lang), `${COMMAND} layer token`),
    buildButton(t('ui.gmLayer', lang), `${COMMAND} layer gm`),
    buildButton(t('ui.mapLayer', lang), `${COMMAND} layer map`),
  ];
  const visibilityButtons = [
    buildButton(t('ui.hideSelected', lang), `${COMMAND} hide`),
    buildButton(t('ui.revealSelected', lang), `${COMMAND} reveal`),
  ];

  return [
    section(t('ui.layerVisibility', lang)),
    desc(t('ui.layerVisibilityDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    groupLabel(t('ui.moveToLayer', lang)),
    buildButtonGrid(layerButtons, 3),
    buildButtonGrid(visibilityButtons, 2),
    '</div>',
  ].join('');
}

/**
 * Builds position save/restore controls.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildPositionSavingSection(lang) {
  return [
    section(t('ui.positionSaving', lang)),
    desc(t('ui.positionSavingDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    buildButtonGrid([
      buildSecondaryButton(t('ui.savePositions', lang), `${COMMAND} position save`),
      buildSecondaryButton(t('ui.restorePositions', lang), `${COMMAND} position restore`),
    ]),
    '</div>',
  ].join('');
}

/**
 * Builds encounter template controls.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildEncounterTemplatesSection(lang) {
  return [
    section(t('ui.encounterTemplates', lang)),
    desc(t('ui.encounterTemplatesDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    buildButtonGrid([
      buildButton(
        t('ui.saveEncounter', lang),
        `${COMMAND} encounter save ?{${t('ui.encounterTemplates', lang)}|my-encounter}`
      ),
      buildButton(
        t('ui.loadEncounter', lang),
        `${COMMAND} encounter load ?{${t('ui.encounterTemplates', lang)}}`
      ),
      buildSecondaryButton(
        t('ui.deleteEncounter', lang),
        `${COMMAND} encounter delete ?{${t('ui.encounterTemplates', lang)}}`
      ),
      buildSecondaryButton(t('ui.listEncounters', lang), `${COMMAND} encounter list`),
    ]),
    '</div>',
  ].join('');
}

/**
 * Builds reset and recovery controls.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildResetRecoverySection(lang) {
  return [
    section(t('ui.resetRecovery', lang)),
    desc(t('ui.resetRecoveryDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    buildButtonGrid([
      buildButton(t('ui.resetSelected', lang), `${COMMAND} reset selected`),
      buildButton(t('ui.resetPage', lang), `${COMMAND} reset page`),
      buildButton(t('ui.resetAll', lang), `${COMMAND} reset all`),
      // Shown only when the Blood and Honor Mod is installed
      bloodInstalled()
        ? buildSecondaryButton(t('labels.clearBlood', lang), `${COMMAND} blood clear page`)
        : '',
    ]),
    '</div>',
  ].join('');
}

/**
 * Builds reporting controls.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildReportingSection(lang) {
  return [
    section(t('ui.reporting', lang)),
    desc(t('ui.reportingDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    buildButtonGrid([
      buildButton(t('ui.refreshReport', lang), `${COMMAND} report refresh`),
      buildSecondaryButton(t('ui.selectedReport', lang), `${COMMAND} report selected`),
      buildSecondaryButton(t('ui.changedReport', lang), `${COMMAND} report changed`),
      buildSecondaryButton(t('ui.clearReport', lang), `${COMMAND} report clear`),
    ]),
    '</div>',
  ].join('');
}

/**
 * Builds configuration controls for HP/AC bars.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildConfigSection(lang) {
  const hpBarButtons = [
    buildSecondaryButton('Bar 1', `${COMMAND} config hp-bar bar1`),
    buildSecondaryButton('Bar 2', `${COMMAND} config hp-bar bar2`),
    buildSecondaryButton('Bar 3', `${COMMAND} config hp-bar bar3`),
  ];
  const acBarButtons = [
    buildSecondaryButton('Bar 1', `${COMMAND} config ac-bar bar1`),
    buildSecondaryButton('Bar 2', `${COMMAND} config ac-bar bar2`),
    buildSecondaryButton('Bar 3', `${COMMAND} config ac-bar bar3`),
    buildSecondaryButton(t('ui.disableAc', lang), `${COMMAND} config ac-bar none`),
  ];
  // One button opens a drop-down of every language; the list below it shows what is available
  const languageQuery = LOCALE_DEFINITIONS.map((l) => `${l.nativeName || l.name},${l.code}`).join(
    '|'
  );
  // The same table as the other MidNite Shadow mods: Code (flag and code), Language, Native
  // name. The code is a button that switches to that language; the one in use is bold and
  // has the primary button colour.
  const languageTable = buildTable(
    [t('ui.languageCode', lang), t('ui.languageName', lang), t('ui.languageNative', lang)],
    LOCALE_DEFINITIONS.map((l) => {
      const bold = (html) => (l.code === lang ? `<b>${html}</b>` : html);
      return [
        buildLocaleButton(l, lang),
        bold(escapeHtml(l.name)),
        bold(escapeHtml(l.nativeName || l.name)),
      ];
    }),
    [LANGUAGE_CODE_WIDTH]
  );
  const ready = getConfig().showReadyMessage;

  return [
    section(t('ui.config', lang)),
    desc(t('ui.configDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    groupLabel(t('labels.hpBar', lang)),
    buildButtonGrid(hpBarButtons, 4),
    groupLabel(t('labels.acBar', lang)),
    buildButtonGrid(acBarButtons, 4),
    groupLabel(t('labels.language', lang)),
    buildButtonGrid(
      [
        buildSecondaryButton(
          `${t('labels.language', lang)} (${LOCALE_DEFINITIONS.length})`,
          `${COMMAND} config language ?{${t('labels.language', lang)}|${languageQuery}}`
        ),
      ],
      1
    ),
    ...(bloodInstalled()
      ? [
          `<div style="color:${COLOR_MUTED};font-size:0.8em;margin-top:3px">${escapeHtml(t('labels.clearBlood', lang))}: <b>${escapeHtml(t('ui.clearBlood_' + getConfig().clearBlood, lang))}</b></div>`,
          buildButtonGrid(
            VALID_CLEAR_BLOOD.map((mode) =>
              buildSecondaryButton(
                t('ui.clearBlood_' + mode, lang),
                `${COMMAND} config clear-blood ${mode}`
              )
            ),
            3
          ),
          `<div style="font-size:0.8em">${escapeHtml(t('ui.clearBloodDesc', lang))}</div>`,
        ]
      : []),
    `<div style="color:${COLOR_MUTED};font-size:0.8em;margin-top:3px">${escapeHtml(t('labels.showReadyMessage', lang))}: <b>${escapeHtml(ready ? t('ui.on', lang) : t('ui.off', lang))}</b></div>`,
    buildButtonGrid([
      (ready ? buildSecondaryButton : buildButton)(
        t('ui.on', lang),
        `${COMMAND} config ready-message on`
      ),
      (ready ? buildButton : buildSecondaryButton)(
        t('ui.off', lang),
        `${COMMAND} config ready-message off`
      ),
    ]),
    `<div style="font-size:0.8em">${escapeHtml(t('ui.showReadyMessageDesc', lang))}</div>`,
    `<div style="font-size:0.8em;margin-top:4px">${escapeHtml(t('ui.languageSwitch', lang))}</div>`,
    `<div style="margin-top:2px">${languageTable}</div>`,
    '</div>',
  ].join('');
}

/**
 * Builds the first cell of a Languages-table row: the flag and code as a
 * button that switches to that language (house pattern). The language in use
 * has the primary style, the others the secondary one.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale in use.
 * @returns {string} HTML anchor.
 */
function buildLocaleButton(locale, current) {
  const style = locale.code === current ? BUTTON_STYLE : BUTTON_SECONDARY_STYLE;
  const command = `${COMMAND} config language ${locale.code}`;
  return fillCell(
    `<a href="${escapeHtml(command)}" style="${style}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`
  );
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
 * Builds help and journal-maintenance controls.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildHelpSection(lang) {
  return [
    section(t('ui.help', lang)),
    desc(t('ui.helpDesc', lang)),
    `<div style="${SECTION_BODY}">`,
    buildButtonGrid([
      buildSecondaryButton(t('ui.help', lang), `${COMMAND} help`),
      buildSecondaryButton(t('ui.rebuildJournals', lang), `${COMMAND} journal rebuild`),
    ]),
    '</div>',
  ].join('');
}

// ---------------------------------------------------------------------------
// Preset reference
// ---------------------------------------------------------------------------

// The example monster in the preset tables. Every result below is a whole number,
// so the tables show exactly what the presets write to a token.
const EXAMPLE_HP = 40;
const EXAMPLE_AC = 15;

/**
 * Formats an AC modifier with its sign, using a true minus sign.
 *
 * @param {number} mod AC modifier.
 * @returns {string} Signed modifier, e.g. '+2', '0' or '−1'.
 */
function signed(mod) {
  if (mod > 0) return `+${mod}`;
  if (mod < 0) return `−${Math.abs(mod)}`;
  return '0';
}

/**
 * Returns the party sizes that `!ced scale party <size>` maps to each party preset.
 *
 * @returns {Map<object, string>} Preset → size range, e.g. '6–8'.
 */
function partySizeRanges() {
  const sizes = new Map();
  for (let size = 1; size <= 30; size += 1) {
    const preset = resolvePartyPresetBySize(size);
    const range = sizes.get(preset) || [size, size];
    range[1] = size;
    sizes.set(preset, range);
  }
  return new Map(
    [...sizes].map(([preset, [from, to]]) => [preset, from === to ? `${from}` : `${from}–${to}`])
  );
}

/**
 * Builds the Changes and Example cells for one preset. HP follows the same rounding as
 * scaling (nearest whole number, at least 1).
 *
 * @param {object} preset Party or boss preset.
 * @param {string} lang Locale code.
 * @returns {string[]} The two cells, as trusted HTML.
 */
function presetCells(preset, lang) {
  const hpLabel = escapeHtml(t('labels.hp', lang));
  const acLabel = escapeHtml(t('labels.ac', lang));
  const setHp = preset.hpMode === 'set';
  const hpChange = setHp
    ? escapeHtml(t('ui.presetHpSet', lang, { hp: preset.hp }))
    : `${preset.hp}%`;
  const newHp = setHp ? preset.hp : roundAtLeastOne((EXAMPLE_HP * preset.hp) / 100);
  const lines = (rows) => rows.join('<br>');
  return [
    lines([`${hpLabel} ${hpChange}`, `${acLabel} ${signed(preset.ac)}`]),
    lines([
      `${hpLabel} ${EXAMPLE_HP} → ${newHp}`,
      `${acLabel} ${EXAMPLE_AC} → ${EXAMPLE_AC + preset.ac}`,
    ]),
  ];
}

/**
 * Builds the reference tables of every party and boss preset, with worked examples.
 *
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildPresetReferenceSection(lang) {
  const sizes = partySizeRanges();
  const subheading = (text) =>
    `<div style="color:${COLOR_MUTED};font-size:0.8em;margin:4px 0 2px 0">${escapeHtml(text)}</div>`;
  const partyTable = buildTable(
    [
      t('labels.preset', lang),
      t('ui.presetPlayers', lang),
      t('ui.presetChanges', lang),
      t('ui.presetExample', lang),
    ],
    Object.values(PARTY_PRESETS).map((preset) => [
      escapeHtml(preset.label),
      sizes.get(preset) || '',
      ...presetCells(preset, lang),
    ])
  );
  const bossTable = buildTable(
    [t('labels.preset', lang), t('ui.presetChanges', lang), t('ui.presetExample', lang)],
    Object.values(BOSS_PRESETS).map((preset) => [
      escapeHtml(preset.label),
      ...presetCells(preset, lang),
    ])
  );

  return [
    section(t('ui.presetReference', lang)),
    desc(t('ui.presetReferenceDesc', lang, { hp: EXAMPLE_HP, ac: EXAMPLE_AC })),
    `<div style="${SECTION_BODY}">`,
    subheading(t('ui.partyPresets', lang)),
    partyTable,
    subheading(t('ui.bossPresets', lang)),
    bossTable,
    '</div>',
  ].join('');
}

// ---------------------------------------------------------------------------
// Section registry — maps section keys to renderer functions
// ---------------------------------------------------------------------------

const SECTION_RENDERERS = {
  quickActions: buildQuickActionsSection,
  partyScaling: buildPartyScalingSection,
  customScaling: buildCustomScalingSection,
  bossTools: buildBossToolsSection,
  reinforcements: buildReinforcementsSection,
  layerVisibility: buildLayerVisibilitySection,
  positionSaving: buildPositionSavingSection,
  encounterTemplates: buildEncounterTemplatesSection,
  resetRecovery: buildResetRecoverySection,
  reporting: buildReportingSection,
  config: buildConfigSection,
  help: buildHelpSection,
  presetReference: buildPresetReferenceSection,
};

const DECK_VIEW_SECTIONS = {
  all: [
    'quickActions',
    'partyScaling',
    'customScaling',
    'bossTools',
    'reinforcements',
    'layerVisibility',
    'positionSaving',
    'encounterTemplates',
    'resetRecovery',
    'reporting',
    'config',
    'help',
    'presetReference',
  ],
  scaling: ['quickActions', 'partyScaling', 'customScaling', 'bossTools', 'presetReference'],
  positioning: ['reinforcements', 'layerVisibility', 'positionSaving', 'encounterTemplates'],
  admin: ['resetRecovery', 'reporting', 'config', 'help'],
};

// ---------------------------------------------------------------------------
// Command Deck builder
// ---------------------------------------------------------------------------

/**
 * Builds the header block for the Command Deck.
 *
 * @param {string} activeView Currently active deck view key.
 * @param {string} lang Locale code.
 * @returns {string} HTML string.
 */
function buildDeckHeader(activeView, lang) {
  const viewLabel = deckViewLabel(activeView, lang);
  return [
    `<div style="font-size:0.75em;color:${COLOR_MUTED};text-align:right">`,
    `${escapeHtml(t('ui.deckViewLabel', lang))} ${escapeHtml(viewLabel)}`,
    '</div>',
  ].join('');
}

/**
 * Builds the full HTML for the Command Deck journal in the given view.
 *
 * @param {string} [view] Deck view key. Defaults to DEFAULT_DECK_VIEW.
 * @returns {string} HTML string.
 */
export function buildCommandDeck(view = DEFAULT_DECK_VIEW) {
  const lang = getConfig().language;
  const activeView = DECK_VIEW_KEYS.includes(view) ? view : DEFAULT_DECK_VIEW;
  const sectionKeys = DECK_VIEW_SECTIONS[activeView];

  const sectionHtml = sectionKeys
    .map((key, i) => {
      const renderer = SECTION_RENDERERS[key];
      if (!renderer) return '';
      const html = renderer(lang);
      // Add a divider between sections (not after the last one)
      return i < sectionKeys.length - 1 ? html + DIVIDER : html;
    })
    .join('');

  // The deck is one chat card: the same frame, title bar and buttons as CED's chat replies
  return buildHandoutCard(
    `${SCRIPT_NAME} v${SCRIPT_VERSION}`,
    [buildDeckHeader(activeView, lang), buildDeckTabs(activeView, lang), sectionHtml].join('')
  );
}

// ---------------------------------------------------------------------------
// Journal installation
// ---------------------------------------------------------------------------

/**
 * Creates or updates the Command Deck handout.
 * Migrates the old 'Combat Encounter Director' handout name if found.
 *
 * @param {string} [view] Deck view to render. Defaults to DEFAULT_DECK_VIEW.
 * @returns {void}
 */
export function installControlPanelHandout(view = DEFAULT_DECK_VIEW) {
  const html = buildCommandDeck(view);

  // Migrate old journal name from before the Command Deck rename.
  const OLD_PANEL_NAME = 'Combat Encounter Director';
  const legacy = findObjs({ type: 'handout', name: OLD_PANEL_NAME })[0];
  if (legacy) {
    legacy.set('name', JOURNAL_PANEL_NAME);
    legacy.set('notes', html);
    ensureHandoutIcon(legacy);
    return;
  }

  const existing = findObjs({ type: 'handout', name: JOURNAL_PANEL_NAME })[0];
  if (existing) {
    existing.set('notes', html);
    ensureHandoutIcon(existing);
  } else {
    createObj('handout', { name: JOURNAL_PANEL_NAME, notes: html, avatar: HANDOUT_ICON });
  }
}

/**
 * Creates or clears the status journal handout with placeholder content.
 *
 * @returns {void}
 */
export function installStatusHandout() {
  const placeholder = buildHandoutCard(
    t('report.summary', getConfig().language),
    `<div style="color:${COLOR_MUTED};font-style:italic">Run <strong>!ced report refresh</strong> to populate this report.</div>`
  );
  const existing = findObjs({ type: 'handout', name: JOURNAL_STATUS_NAME })[0];
  if (existing) {
    ensureHandoutIcon(existing);
  } else {
    createObj('handout', { name: JOURNAL_STATUS_NAME, notes: placeholder, avatar: HANDOUT_ICON });
  }
}
