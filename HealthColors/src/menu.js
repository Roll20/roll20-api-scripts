// The GM settings menu (`!aura`) and the read-only settings snapshot (`!aura settings`),
// built from one panel so the two always show the same settings in the same layout.

import {
  buildButton,
  buildButtonGrid,
  buildCard,
  buildNote,
  buildPill,
  buildRow,
  buildSecondaryButton,
  buildSectionLabel,
  gmWhisper,
} from './chat.js';
import { COLOR_OFF_BG, COLOR_OFF_BORDER, SCRIPT_NAME, VERSION } from './constants.js';
import { handoutLink } from './handout.js';
import { LOCALE_DEFINITIONS } from './i18n.js';
import { deathTrackerInstalled, describeOwner, ownsArea } from './owners.js';
import { sandboxDeathSaveIntegrationNote } from './sandbox.js';
import { AURA1_SHAPE_CHOICES, AURA2_SHAPE_CHOICES } from './shapes.js';
import { currentLocale, rich, tr } from './text.js';
import { escapeForChat, isHex6, queryText } from './utils.js';

/** Extra CSS for a control that is off (red) and for one that is not in use (grey). */
const OFF_STYLE = `background:${COLOR_OFF_BG};border-color:${COLOR_OFF_BORDER}`;
const NEUTRAL_STYLE = 'background:#4a5562;border-color:#6b7682';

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
 * Makes the controls for one panel: chat buttons for the menu, read-only pills for the
 * public snapshot.
 *
 * @param {boolean} interactive - True for buttons.
 * @returns {object} Control builders.
 */
function controlsFor(interactive) {
  const control = (labelHtml, command, style = '', title = '') =>
    interactive && command ? buildButton(labelHtml, command, style, title) : buildPill(labelHtml, style, title);
  const yesNo = (value) => rich(value ? 'common.yes' : 'common.no');
  return {
    control,
    toggle: (value, command) => control(yesNo(value), command, value ? '' : OFF_STYLE),
    nameplate: (value, command) => {
      const styles = { No: OFF_STYLE, Off: NEUTRAL_STYLE };
      const labels = { Yes: 'common.yes', No: 'common.no', Off: 'common.off' };
      return control(
        rich(labels[value] || 'common.off'),
        `${command} ?{${queryText(tr('prompts.setting'))}|${queryText(tr('common.yes'))},Yes|${queryText(tr('common.no'))},No|${queryText(tr('common.off'))},Off}`,
        styles[value] || '',
        tr('tips.names'),
      );
    },
    swatch: (hex) => `background:#${hex};color:#111;border-color:#555`,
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
 * @returns {string} HTML.
 */
function ownersSection(ui) {
  const choices = `HealthColors|DeathTracker|${queryText(tr('common.off'))},off`;
  const row = (area, word, promptKey) =>
    buildRow(
      tr(`owners.areas.${area}`),
      ui.control(
        escapeForChat(describeOwner(area)),
        `!aura owner ${word} ${query(promptKey, choices)}`,
        ownsArea(area) ? '' : NEUTRAL_STYLE,
      ),
    );
  return [
    buildSectionLabel(tr('menu.sections.owners')),
    row('deathSaves', 'deathsaves', 'ownerDeathSaves'),
    row('colours', 'colours', 'ownerColours'),
    row('effects', 'effects', 'ownerEffects'),
    buildNote(rich(deathTrackerInstalled() ? 'menu.notes.ownersShared' : 'menu.notes.ownersAlone')),
  ].join('');
}

/**
 * The "General" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @returns {string} HTML.
 */
function generalSection(s, ui) {
  const languages = LOCALE_DEFINITIONS.map((def) => `${queryText(def.nativeName || def.name)},${def.code}`).join('|');
  const language = LOCALE_DEFINITIONS.find((def) => def.code === currentLocale());
  return [
    buildSectionLabel(tr('menu.sections.general')),
    buildRow(tr('menu.rows.enabled'), ui.toggle(s.auraColorOn, s.auraColorOn ? '!aura off' : '!aura on')),
    buildRow(
      tr('menu.rows.healthBar'),
      ui.control(escapeForChat(s.auraBar), `!aura bar ${query('healthBar', '1|2|3|4')}`),
    ),
    buildRow(
      tr('menu.rows.colourWith'),
      ui.control(rich(s.auraTint ? 'common.tint' : 'common.aura1'), '!aura tint', '', tr('tips.tint')),
    ),
    buildRow(
      tr('menu.rows.palette'),
      ui.control(escapeForChat(s.colorPalette), `!aura palette ${query('palette', 'default|colorblind')}`),
    ),
    buildRow(
      tr('menu.rows.showAtOrBelow'),
      ui.control(
        rich('menu.rows.percValue', { pc: s.auraPercPC, npc: s.auraPerc }),
        `!aura perc ${query('pcPercent', s.auraPercPC)} ${query('npcPercent', s.auraPerc)}`,
        '',
        tr('tips.perc'),
      ),
    ),
    buildRow(tr('menu.rows.oneOff'), ui.toggle(s.OneOff, '!aura oneoff')),
    buildRow(
      tr('menu.rows.language'),
      ui.control(
        escapeForChat(language?.nativeName || language?.name || currentLocale()),
        `!aura set language ${query('language', languages)}`,
      ),
    ),
    buildRow(
      tr('menu.rows.showReady'),
      ui.toggle(s.showReadyMessage, `!aura set showReadyMessage ${s.showReadyMessage ? 'off' : 'on'}`),
    ),
  ].join('');
}

/**
 * The "Tracking and markers" and "Nameplates" sections.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @returns {string} HTML.
 */
function trackingSections(s, ui) {
  const pair = (pcHtml, npcHtml) => [pcHtml, npcHtml];
  return [
    buildSectionLabel(tr('menu.sections.tracking')),
    buildRow(tr('menu.rows.trackPcNpc'), pair(ui.toggle(s.PCAura, '!aura pc'), ui.toggle(s.NPCAura, '!aura npc'))),
    buildRow(
      tr('menu.rows.deadPcNpc'),
      pair(ui.toggle(s.auraDeadPC, '!aura deadPC'), ui.toggle(s.auraDead, '!aura dead')),
    ),
    buildSectionLabel(tr('menu.sections.names')),
    buildNote(`${rich('menu.rows.pcs')} / ${rich('menu.rows.npcs')}`),
    buildRow(
      tr('menu.rows.gmSees'),
      pair(ui.nameplate(s.GM_PCNames, '!aura gmpc'), ui.nameplate(s.GM_NPCNames, '!aura gmnpc')),
    ),
    buildRow(
      tr('menu.rows.playersSee'),
      pair(ui.nameplate(s.PCNames, '!aura pcpc'), ui.nameplate(s.NPCNames, '!aura pcnpc')),
    ),
  ].join('');
}

/**
 * The "Aura 1 ring" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @returns {string} HTML.
 */
function auraSection(s, ui) {
  return [
    buildSectionLabel(tr('menu.sections.aura')),
    buildRow(
      tr('menu.rows.radius'),
      ui.control(escapeForChat(s.AuraSize), `!aura size ${query('radius', s.AuraSize)}`),
    ),
    buildRow(
      tr('menu.rows.shape'),
      ui.control(escapeForChat(s.Aura1Shape), `!aura a1shape ${query('shape', AURA1_SHAPE_CHOICES)}`),
    ),
    buildRow(
      tr('menu.rows.opacity'),
      ui.control(escapeForChat(s.auraOpacity), `!aura opacity ${query('opacity', s.auraOpacity)}`),
    ),
    buildRow(tr('menu.rows.lock'), ui.toggle(s.auraLockPlayers, '!aura lock')),
    s.auraTint ? buildNote(rich('menu.notes.tintOn')) : '',
  ].join('');
}

/**
 * The "Effects and sound" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @param {boolean} interactive - Whether to add the List FX button.
 * @returns {string} HTML.
 */
function fxSection(s, ui, interactive) {
  const fxControl = (value, word, promptKey) =>
    ui.control(escapeForChat(value), `!aura ${word} ${query(promptKey, value)}`, isHex6(value) ? ui.swatch(value) : '');
  return [
    buildSectionLabel(tr('menu.sections.fx')),
    buildRow(tr('menu.rows.fx'), ui.toggle(s.FX, '!aura fx')),
    buildRow(tr('menu.rows.healFx'), fxControl(s.HealFX, 'heal', 'healFx')),
    buildRow(tr('menu.rows.hurtFx'), fxControl(s.HurtFX, 'hurt', 'hurtFx')),
    buildRow(
      tr('menu.rows.deathSound'),
      ui.control(escapeForChat(s.auraDeadFX), `!aura deadfx ${query('deathSound', s.auraDeadFX)}`),
    ),
    interactive ? buildRow(tr('menu.rows.fxList'), ui.control(rich('buttons.listFx'), '!aura listfx')) : '',
  ].join('');
}

/**
 * The "Death Save Integration" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @param {boolean} interactive - Whether to add the tools and the sandbox note.
 * @returns {string} HTML.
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
    buildRow(tr('menu.rows.enabled'), ui.toggle(s.deathSavesOn, '!aura deathsaves toggle')),
    buildRow(
      tr('menu.rows.successFields'),
      ui.control(
        listSummary(s.dsSuccessAttr),
        `!aura deathsaves success ${query('successFields', s.dsSuccessAttr)}`,
        '',
        s.dsSuccessAttr,
      ),
    ),
    buildRow(
      tr('menu.rows.failureFields'),
      ui.control(
        listSummary(s.dsFailureAttr),
        `!aura deathsaves failure ${query('failureFields', s.dsFailureAttr)}`,
        '',
        s.dsFailureAttr,
      ),
    ),
    buildRow(tr('menu.rows.dyingStable'), [
      marker(s.dsDyingMarker, 'dyingmarker', 'dyingMarker'),
      marker(s.dsStableMarker, 'stablemarker', 'stableMarker'),
    ]),
    buildRow(tr('menu.rows.deadMarker'), buildPill(rich('common.redX'), NEUTRAL_STYLE)),
    interactive
      ? buildNote(rich('menu.rows.tools')) +
        buildButtonGrid([
          ui.control(rich('buttons.syncSelected'), '!aura deathsaves sync'),
          ui.control(rich('buttons.markers'), '!aura deathsaves markers'),
        ])
      : '',
  ].join('');
}

/**
 * The "Reference values" section.
 *
 * @param {object} s - HealthColors state.
 * @param {object} ui - Control builders.
 * @returns {string} HTML.
 */
function referenceSection(s, ui) {
  const colour = (hex, word) =>
    ui.control(escapeForChat(hex), `!aura ${word} ${query('colour', hex)}`, isHex6(hex) ? ui.swatch(hex) : '');
  return [
    buildSectionLabel(tr('menu.sections.reference')),
    buildRow(tr('menu.rows.aura1Colour'), colour(s.Aura1Color, 'a1tint')),
    buildRow(tr('menu.rows.aura2RadiusShape'), [
      ui.control(escapeForChat(s.Aura2Size), `!aura a2size ${query('radius', s.Aura2Size)}`),
      ui.control(escapeForChat(s.Aura2Shape), `!aura a2shape ${query('shape', AURA2_SHAPE_CHOICES)}`),
    ]),
    buildRow(tr('menu.rows.aura2Colour'), colour(s.Aura2Color, 'a2tint')),
  ].join('');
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
    ? buildButtonGrid(
        [
          buildButton(rich('buttons.updateSelected'), '!aura update', '', tr('tips.updateSelected')),
          buildButton(rich('buttons.refreshAll'), '!aura forceall', '', tr('tips.refreshAll')),
          buildSecondaryButton(rich('buttons.postSettings'), '!aura settings', '', tr('tips.postSettings')),
          buildSecondaryButton(rich('buttons.openHelp'), handoutLink()),
        ],
        2,
      )
    : '';
  const footer = interactive
    ? buildButtonGrid([buildSecondaryButton(rich('buttons.rebuildHelp'), '!aura handout')], 1)
    : '';
  return [
    actions,
    ownersSection(ui),
    generalSection(s, ui),
    trackingSections(s, ui),
    auraSection(s, ui),
    fxSection(s, ui, interactive),
    deathSavesSection(s, ui, interactive),
    referenceSection(s, ui),
    footer,
  ].join('');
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
