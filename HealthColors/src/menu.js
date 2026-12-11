// The GM settings menu (`!aura`) and the read-only settings snapshot (`!aura settings`),
// built from one panel so the two always show the same settings in the same layout.

import {
  button,
  buildButtonGrid,
  buildButtonRows,
  buildCard,
  buildNote,
  buildSectionLabel,
  buttonLines,
  CHAT_BODY_PX,
  gmWhisper,
  rowLines,
} from './chat.js';
import { SCRIPT_NAME, VERSION } from './constants.js';
import { handoutLink } from './handout.js';
import { isRtl, LOCALE_DEFINITIONS } from './i18n.js';
import { deathTrackerInstalled, describeOwner, ownsArea } from './owners.js';
import { sandboxDeathSaveIntegrationNote } from './sandbox.js';
import { AURA1_SHAPE_CHOICES, AURA2_SHAPE_CHOICES } from './shapes.js';
import { currentLocale, rich, tr } from './text.js';
import { escapeForChat, isHex6, queryText } from './utils.js';

/**
 * A row of the panel: a label with one or two buttons at the right-hand edge.
 *
 * @param {string} label - Label text.
 * @param {...object} buttons - Buttons from button().
 * @returns {{label: string, buttons: object[]}} Row.
 */
function row(label, ...buttons) {
  return { label, buttons };
}

/**
 * A grid of buttons in the panel.
 *
 * @param {object[]} buttons - Buttons from button().
 * @param {number} [columns=2] - Buttons per row.
 * @returns {{grid: object[], columns: number}} Grid.
 */
function grid(buttons, columns = 2) {
  return { grid: buttons, columns };
}

/**
 * Builds a Roll20 query for a button: `?{Prompt|default}` or `?{Prompt|a|b|…}`.
 *
 * @param {string} promptKey - Key under prompts.*.
 * @param {string} options - What follows the prompt (a default or a list of choices).
 * @returns {string} Query text.
 */
function query(promptKey, options) {
  const prompt = queryText(tr('prompts.' + promptKey));
  return `?{${prompt}|${options}}`;
}

/**
 * Makes the controls for one panel: buttons for the menu, read-only values of the same
 * shape for the public snapshot.
 *
 * @param {boolean} interactive - True for buttons.
 * @returns {object} Control builders.
 */
function controlsFor(interactive) {
  const control = (labelHtml, command, options = {}) => button(labelHtml, interactive ? command : '', options);
  const yesNo = (value) => rich(value ? 'common.yes' : 'common.no');
  const nameplateQuery = [
    queryText(tr('prompts.setting')),
    `${queryText(tr('common.yes'))},Yes`,
    `${queryText(tr('common.no'))},No`,
    `${queryText(tr('common.off'))},Off`,
  ].join('|');
  return {
    control,
    toggle: (value, command) => control(yesNo(value), command, { tone: value ? 'primary' : 'off' }),
    nameplate: (value, command) => {
      const tones = { No: 'off', Off: 'neutral' };
      const labels = { Yes: 'common.yes', No: 'common.no', Off: 'common.off' };
      return control(rich(labels[value] || 'common.off'), `${command} ?{${nameplateQuery}}`, {
        tone: tones[value] || 'primary',
        title: tr('tips.names'),
      });
    },
    colour: (labelHtml, command, hex) => control(labelHtml, command, { swatch: isHex6(hex) ? hex : '' }),
  };
}

/**
 * Short label for a comma-separated list setting, e.g. "3 fields"; the full value goes in the tooltip.
 *
 * @param {string} list - Comma-separated names.
 * @returns {string} Summary label (HTML).
 */
export function listSummary(list) {
  const items = String(list || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  if (items.length === 0) return rich('common.none');
  return items.length === 1 ? escapeForChat(items[0]) : rich('common.fields', { count: items.length });
}

/**
 * The "Who handles what" section.
 *
 * @param {object} ui - Control builders.
 * @returns {Array<string|object>} Panel items: HTML, rows and grids.
 */
function ownersSection(ui) {
  const choices = `HealthColors|DeathTracker|${queryText(tr('common.off'))},off`;
  const ownerRow = (area, word, promptKey) =>
    row(
      tr(`owners.areas.${area}`),
      ui.control(escapeForChat(describeOwner(area)), `!aura owner ${word} ${query(promptKey, choices)}`, {
        tone: ownsArea(area) ? 'primary' : 'neutral',
      }),
    );
  return [
    buildSectionLabel(tr('menu.sections.owners')),
    ownerRow('deathSaves', 'deathsaves', 'ownerDeathSaves'),
    ownerRow('colours', 'colours', 'ownerColours'),
    ownerRow('effects', 'effects', 'ownerEffects'),
    buildNote(rich(deathTrackerInstalled() ? 'menu.notes.ownersShared' : 'menu.notes.ownersAlone')),
  ];
}

/**
 * The "General" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @returns {Array<string|object>} Panel items: HTML, rows and grids.
 */
function generalSection(s, ui) {
  const languages = LOCALE_DEFINITIONS.map((def) => `${queryText(def.nativeName || def.name)},${def.code}`).join('|');
  const language = LOCALE_DEFINITIONS.find((def) => def.code === currentLocale());
  return [
    buildSectionLabel(tr('menu.sections.general')),
    row(tr('menu.rows.enabled'), ui.toggle(s.auraColorOn, s.auraColorOn ? '!aura off' : '!aura on')),
    row(tr('menu.rows.healthBar'), ui.control(escapeForChat(s.auraBar), `!aura bar ${query('healthBar', '1|2|3|4')}`)),
    row(
      tr('menu.rows.colourWith'),
      ui.control(rich(s.auraTint ? 'common.tint' : 'common.aura1'), '!aura tint', { title: tr('tips.tint') }),
    ),
    row(
      tr('menu.rows.palette'),
      ui.control(escapeForChat(s.colorPalette), `!aura palette ${query('palette', 'default|colorblind')}`),
    ),
    row(
      tr('menu.rows.showAtOrBelow'),
      ui.control(
        rich('menu.rows.percValue', { pc: s.auraPercPC, npc: s.auraPerc }),
        `!aura perc ${query('pcPercent', s.auraPercPC)} ${query('npcPercent', s.auraPerc)}`,
        { title: tr('tips.perc') },
      ),
    ),
    row(tr('menu.rows.oneOff'), ui.toggle(s.OneOff, '!aura oneoff')),
    row(
      tr('menu.rows.language'),
      ui.control(
        escapeForChat(language?.nativeName || language?.name || currentLocale()),
        `!aura set language ${query('language', languages)}`,
      ),
    ),
    row(
      tr('menu.rows.showReady'),
      ui.toggle(s.showReadyMessage, `!aura set showReadyMessage ${s.showReadyMessage ? 'off' : 'on'}`),
    ),
  ];
}

/**
 * The "Tracking and markers" and "Nameplates" sections.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @returns {Array<string|object>} Panel items: HTML, rows and grids.
 */
function trackingSections(s, ui) {
  // The buttons run right to left in Hebrew, so their column names do too
  const slash = isRtl(currentLocale()) ? ' \u200f/\u200f ' : ' / ';
  return [
    buildSectionLabel(tr('menu.sections.tracking')),
    row(tr('menu.rows.trackPcNpc'), ui.toggle(s.PCAura, '!aura pc'), ui.toggle(s.NPCAura, '!aura npc')),
    row(tr('menu.rows.deadPcNpc'), ui.toggle(s.auraDeadPC, '!aura deadPC'), ui.toggle(s.auraDead, '!aura dead')),
    buildSectionLabel(tr('menu.sections.names')),
    buildNote(rich('menu.rows.pcs') + slash + rich('menu.rows.npcs')),
    row(tr('menu.rows.gmSees'), ui.nameplate(s.GM_PCNames, '!aura gmpc'), ui.nameplate(s.GM_NPCNames, '!aura gmnpc')),
    row(tr('menu.rows.playersSee'), ui.nameplate(s.PCNames, '!aura pcpc'), ui.nameplate(s.NPCNames, '!aura pcnpc')),
  ];
}

/**
 * The "Aura 1 ring" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @returns {Array<string|object>} Panel items: HTML, rows and grids.
 */
function auraSection(s, ui) {
  return [
    buildSectionLabel(tr('menu.sections.aura')),
    row(tr('menu.rows.radius'), ui.control(escapeForChat(s.AuraSize), `!aura size ${query('radius', s.AuraSize)}`)),
    row(
      tr('menu.rows.shape'),
      ui.control(escapeForChat(s.Aura1Shape), `!aura a1shape ${query('shape', AURA1_SHAPE_CHOICES)}`),
    ),
    row(
      tr('menu.rows.opacity'),
      ui.control(escapeForChat(s.auraOpacity), `!aura opacity ${query('opacity', s.auraOpacity)}`),
    ),
    row(tr('menu.rows.lock'), ui.toggle(s.auraLockPlayers, '!aura lock')),
    s.auraTint ? buildNote(rich('menu.notes.tintOn')) : '',
  ];
}

/**
 * The "Effects and sound" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @param {boolean} interactive - Whether to add the List FX button.
 * @returns {Array<string|object>} Panel items: HTML, rows and grids.
 */
function fxSection(s, ui, interactive) {
  const fxControl = (value, word, promptKey) =>
    ui.colour(escapeForChat(value), `!aura ${word} ${query(promptKey, value)}`, value);
  return [
    buildSectionLabel(tr('menu.sections.fx')),
    row(tr('menu.rows.fx'), ui.toggle(s.FX, '!aura fx')),
    row(tr('menu.rows.healFx'), fxControl(s.HealFX, 'heal', 'healFx')),
    row(tr('menu.rows.hurtFx'), fxControl(s.HurtFX, 'hurt', 'hurtFx')),
    row(
      tr('menu.rows.deathSound'),
      ui.control(escapeForChat(s.auraDeadFX), `!aura deadfx ${query('deathSound', s.auraDeadFX)}`),
    ),
    interactive ? row(tr('menu.rows.fxList'), ui.control(rich('buttons.listFx'), '!aura listfx')) : '',
  ];
}

/**
 * The "Death Save Integration" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @param {boolean} interactive - Whether to add the tools and the sandbox note.
 * @returns {Array<string|object>} Panel items: HTML, rows and grids.
 */
function deathSavesSection(s, ui, interactive) {
  const sandboxNote = interactive ? sandboxDeathSaveIntegrationNote() : '';
  const marker = (tag, word, promptKey) =>
    ui.control(escapeForChat(tag || tr('common.none')), `!aura deathsaves ${word} ${query(promptKey, tag)}`);
  return [
    buildSectionLabel(tr('menu.sections.deathSaves')),
    sandboxNote ? buildNote(`⚠ ${sandboxNote}`) : '',
    ownsArea('deathSaves')
      ? ''
      : buildNote(`⚠ ${rich('menu.notes.deathSavesElsewhere', { owner: describeOwner('deathSaves') })}`),
    row(tr('menu.rows.enabled'), ui.toggle(s.deathSavesOn, '!aura deathsaves toggle')),
    row(
      tr('menu.rows.successFields'),
      ui.control(listSummary(s.dsSuccessAttr), `!aura deathsaves success ${query('successFields', s.dsSuccessAttr)}`, {
        title: s.dsSuccessAttr,
      }),
    ),
    row(
      tr('menu.rows.failureFields'),
      ui.control(listSummary(s.dsFailureAttr), `!aura deathsaves failure ${query('failureFields', s.dsFailureAttr)}`, {
        title: s.dsFailureAttr,
      }),
    ),
    row(
      tr('menu.rows.dyingStable'),
      marker(s.dsDyingMarker, 'dyingmarker', 'dyingMarker'),
      marker(s.dsStableMarker, 'stablemarker', 'stableMarker'),
    ),
    row(tr('menu.rows.deadMarker'), button(rich('common.redX'), '', { tone: 'neutral' })),
    interactive ? buildNote(rich('menu.rows.tools')) : '',
    interactive
      ? grid([
          ui.control(rich('buttons.syncSelected'), '!aura deathsaves sync'),
          ui.control(rich('buttons.markers'), '!aura deathsaves markers'),
        ])
      : '',
  ];
}

/**
 * The "Reference values" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @returns {Array<string|object>} Panel items: HTML, rows and grids.
 */
function referenceSection(s, ui) {
  const colour = (hex, word) => ui.colour(escapeForChat(hex), `!aura ${word} ${query('colour', hex)}`, hex);
  return [
    buildSectionLabel(tr('menu.sections.reference')),
    row(tr('menu.rows.aura1Colour'), colour(s.Aura1Color, 'a1tint')),
    row(
      tr('menu.rows.aura2RadiusShape'),
      ui.control(escapeForChat(s.Aura2Size), `!aura a2size ${query('radius', s.Aura2Size)}`),
      ui.control(escapeForChat(s.Aura2Shape), `!aura a2shape ${query('shape', AURA2_SHAPE_CHOICES)}`),
    ),
    row(tr('menu.rows.aura2Colour'), colour(s.Aura2Color, 'a2tint')),
  ];
}

/**
 * Builds the settings panel shared by the GM menu (interactive) and the `!aura settings`
 * snapshot (read-only).
 *
 * @param {boolean} interactive - True for the whispered GM menu, false for the public snapshot.
 * @returns {string} Panel body HTML.
 */
export function buildSettingsPanel(interactive) {
  const s = state.HealthColors;
  const ui = controlsFor(interactive);
  const actions = interactive
    ? grid([
        button(rich('buttons.updateSelected'), '!aura update', { title: tr('tips.updateSelected') }),
        button(rich('buttons.refreshAll'), '!aura forceall', { title: tr('tips.refreshAll') }),
        button(rich('buttons.postSettings'), '!aura settings', { tone: 'secondary', title: tr('tips.postSettings') }),
        button(rich('buttons.openHelp'), handoutLink(), { tone: 'secondary' }),
      ])
    : '';
  const footer = interactive
    ? grid([button(rich('buttons.rebuildHelp'), '!aura handout', { tone: 'secondary' })], 1)
    : '';
  return renderPanel([
    actions,
    ...ownersSection(ui),
    ...generalSection(s, ui),
    ...trackingSections(s, ui),
    ...auraSection(s, ui),
    ...fxSection(s, ui, interactive),
    ...deathSavesSection(s, ui, interactive),
    ...referenceSection(s, ui),
    footer,
  ]);
}

/**
 * Draws the panel's items with one button height for the whole card: the lines the
 * longest label needs in its row or grid column.
 *
 * @param {Array<string|object>} items - HTML, rows from row() and grids from grid().
 * @returns {string} Panel body HTML.
 */
function renderPanel(items) {
  const rows = items.filter((item) => item?.buttons);
  const grids = items.filter((item) => item?.grid);
  const lines = Math.max(rowLines(rows), ...grids.map((g) => buttonLines(g.grid, CHAT_BODY_PX / g.columns)));
  return items
    .map((item) => {
      if (item?.grid) return buildButtonGrid(item.grid, item.columns, { lines });
      if (item?.buttons) return buildButtonRows([item], { lines });
      return typeof item === 'string' ? item : '';
    })
    .join('');
}

/**
 * Whispers the interactive settings menu to the GM.
 */
export function showMenu() {
  gmWhisper(buildSettingsPanel(true), `${tr('menu.title')} ${VERSION}`);
}

/**
 * Posts a read-only settings snapshot to game chat (everyone). Run with `!aura settings`.
 */
export function showSettingsInGameChat() {
  sendChat(SCRIPT_NAME, buildCard(`${tr('menu.snapshotTitle')} ${VERSION}`, buildSettingsPanel(false)));
}
