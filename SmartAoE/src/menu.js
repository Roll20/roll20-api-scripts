// ————— MENU, SETTINGS, SPELL TEMPLATES AND HELP COMMANDS —————
// `!smartaoe menu | spells | spell | set | help` (and `!smarthelp`). A `!smartaoe` with --parameters still creates
// an AoE (create.js).

import {
  buildButton,
  buildButtonGrid,
  buildCard,
  buildMessageCard,
  buildNote,
  buildButtonRows,
  cardButtonLines,
  rowsButtonLines,
  buildSecondaryButton,
  buildSectionLabel,
  chatText,
  sayError,
  sayLine,
} from './chat.js';
import { COLOR_ACCENT, COMMAND, scriptName, SETTINGS, SPELL_RULES_OPTIONS } from './constants.js';
import { handleCreateAoeCommand } from './create.js';
import { findHelpHandout, getCaller, installHandout, spellShapeText } from './help.js';
import { LOCALE_DEFINITIONS } from './i18n.js';
import { handleEvasionCommand } from './evasion.js';
import { resetLinks } from './links.js';
import { readAoeOptions } from './options.js';
import { parseArgs } from './parsing.js';
import { handleRemovedCommand, removedTokens } from './removed.js';
import { handleGiveBackCommand } from './resource.js';
import { askForSlot, closeAsk, findAsk, readSlot, reopenAsk, slotQuestion } from './slots.js';
import { findSpellTemplate, SPELL_TEMPLATES, spellParameterLines, spellsForRules } from './spells.js';
import { getConfig, resetConfig, setConfigValue } from './state.js';
import { escapeHtml, queryText, tr } from './text.js';
import { hasTokenMod } from './tokenmod.js';

/** Name of the GM macro that opens the spell templates menu. */
export const SPELL_MACRO_NAME = 'AoESpells';

/** Lists the spell templates menu can show, besides a rules edition. */
const SPELL_LISTS = new Set(['2014', '2024', 'tce', 'all']);

/**
 * Sends a card to the caller of a command.
 *
 * @param {string} whisperString - '/w "name"', '/w gm' or ''.
 * @param {string} title - Card title.
 * @param {string[]} parts - Body HTML parts.
 * @returns {void}
 */
const sayCard = function (whisperString, title, parts) {
  sendChat(scriptName, `${whisperString} ${buildCard(title, parts.join(''))}`.trim(), null, { noarchive: true });
};

/**
 * Whether the command came from a GM (or from another Mod).
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {boolean} True for a GM or the API.
 */
const fromGM = (msg) => msg.playerid === 'API' || playerIsGM(msg.playerid);

/**
 * The words after `!smartaoe` (or another command word).
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {string[]} Words, the sub-command first.
 */
const commandWords = (msg) => msg.content.trim().split(/\s+/).slice(1);

/**
 * A button that opens the Help handout, or runs `help` when the handout is missing.
 *
 * @returns {object} Button.
 */
export const helpButton = function () {
  const handout = findHelpHandout();
  const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
  return buildSecondaryButton(tr('buttons.help'), target);
};

/**
 * Sends the main menu: spell templates, the plain shapes macro, settings and help.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {void}
 */
export const sendMainMenu = function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  const gm = fromGM(msg);
  const main = [
    buildButton(tr('buttons.spells'), `${COMMAND} spells`),
    buildSecondaryButton(tr('buttons.generator'), `${COMMAND} shapes`),
    helpButton(),
    gm ? buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`) : null,
  ];
  const tools = gm
    ? [
        buildSecondaryButton(tr('buttons.evasion'), `${COMMAND} evasion`),
        removedTokens().length > 0 ? buildSecondaryButton(tr('titles.removed'), `${COMMAND} removed`) : null,
        buildSecondaryButton(tr('buttons.macro'), `${COMMAND} spells macro`),
        buildSecondaryButton(tr('buttons.clearCache'), `!smartclearcache ?{${queryText(tr('menu.clearConfirm'))}|NO}`),
      ]
    : [];
  //one height for every button of the card
  const lines = cardButtonLines([
    { buttons: main, columns: 2 },
    { buttons: tools, columns: 2 },
  ]);
  const parts = [`<div>${chatText(tr('menu.body'))}</div>`, buildButtonGrid(main, 2, lines)];
  if (gm) {
    parts.push(buildSectionLabel(tr('menu.tools')), buildButtonGrid(tools, 2, lines));
  }
  sayCard(whisperString, tr('titles.menu'), parts);
};

/**
 * Sends the settings menu (GM only).
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {void}
 */
export const sendSettingsMenu = function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  const config = getConfig();
  const rows = SETTINGS.map(([key, kind]) => {
    const value = config[key];
    const label = tr(`settings.${key}.label`);
    const ask = (choices) => `${COMMAND} set ${key} ?{${queryText(label)}|${choices}}`;
    let control;
    if (kind === 'boolean') {
      control = buildSecondaryButton(
        tr(value ? 'values.on' : 'values.off'),
        `${COMMAND} set ${key} ${value ? 'off' : 'on'}`,
      );
    } else if (kind === 'locale') {
      const options = LOCALE_DEFINITIONS.map((l) => `${queryText(l.nativeName || l.name)},${l.code}`).join('|');
      control = buildSecondaryButton(value, ask(options));
    } else if (kind === 'parameters') {
      const question = `${label} (${tr('settings.defaultParameters.hint')})`;
      control = buildSecondaryButton(value || tr('values.none'), `${COMMAND} set ${key} ?{${queryText(question)}}`);
    } else {
      const optionLabel = (o) => tr(`settings.${key}.options.${o}`);
      const options = kind.map((o) => `${queryText(optionLabel(o))},${o}`).join('|');
      control = buildSecondaryButton(optionLabel(value), ask(options));
    }
    return [label, control];
  });
  const footer = [buildButton(tr('buttons.menu'), `${COMMAND} menu`), helpButton()];
  //one height for every button of the card
  const lines = Math.max(rowsButtonLines(rows), cardButtonLines([{ buttons: footer, columns: 2 }]));
  sayCard(whisperString, tr('titles.settings'), [buildButtonRows(rows, lines), buildButtonGrid(footer, 2, lines)]);
};

/**
 * Finds what is wrong with parameters typed for the defaultParameters setting: they are read as a !smartaoe command
 * would read them.
 *
 * @param {object} msg - Roll20 chat message.
 * @param {string} value - What was typed.
 * @param {string} whisperString - Whisper prefix.
 * @returns {string} The problem, or ''.
 */
const parametersProblem = function (msg, value, whisperString) {
  if (msg.inlinerolls?.length > 0) {
    return tr('errors.defaultRolls'); //the roll would be made now, once, and not for each AoE
  }
  const player = getObj('player', msg.playerid);
  const args = parseArgs({ content: `${COMMAND} ${value}`, playerid: msg.playerid });
  return readAoeOptions(args, { msg, player, whisperString }).errors.join(' ');
};

/**
 * Handles `!smartaoe set [<setting> <value>]` (GM only): shows the settings, or changes one and shows them again.
 * Changing the language or the spell rules rebuilds the Help handout.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {void}
 */
export const handleSetCommand = function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  if (!fromGM(msg)) {
    sayError(whisperString, tr('errors.gmOnly'));
    return;
  }
  const [, key, ...rest] = commandWords(msg);
  if (key === 'reset') {
    resetConfig();
    installHandout();
  } else if (key) {
    const value = rest.join(' ');
    const problem = key === 'defaultParameters' ? parametersProblem(msg, value, whisperString) : '';
    if (problem) {
      sayError(whisperString, problem);
      return;
    }
    if (!setConfigValue(key, value).ok) {
      sayError(whisperString, `${tr('errors.badSetting', { key, value })} ${tr('errors.badSettingHint')}`);
      return;
    }
    if (key === 'language' || key === 'spellRules') installHandout();
    if (key === 'useTokenMod' && getConfig().useTokenMod && !hasTokenMod()) {
      sayError(whisperString, tr('errors.noTokenMod'));
    }
  }
  sendSettingsMenu(msg);
};

/**
 * Builds one spell template's button for the menu: its name (⟳ when it lasts) and its shape as the tooltip. With the
 * Spell slots setting on, clicking it asks which slot to spend.
 *
 * @param {object} spell - Template.
 * @param {string} rules - '2014' or '2024'.
 * @returns {object} Button.
 */
const spellButton = function (spell, rules) {
  const slot = spell.level !== undefined && getConfig().spellSlots ? ` ${slotQuestion(spell)}` : '';
  return buildSecondaryButton(`${spell.name}${spell.lasting ? ' ⟳' : ''}`, `${COMMAND} spell ${spell.key}${slot}`, {
    title: spellShapeText(spell, rules, getConfig().language),
  });
};

/**
 * Sends the spell templates menu for a list: a rules edition (its Player's Handbook and Tasha's), Tasha's alone, or
 * every book.
 *
 * @param {object} msg - Roll20 chat message.
 * @param {string} [list] - '2014', '2024', 'tce' or 'all' (default: the spellRules setting).
 * @returns {void}
 */
export const sendSpellsMenu = function (msg, list) {
  const { whisperString } = getCaller(msg, '/w gm');
  const rules = getConfig().spellRules;
  const chosen = SPELL_LISTS.has(list) ? list : rules;
  let spells;
  if (chosen === 'all') spells = SPELL_TEMPLATES;
  else if (chosen === 'tce') spells = SPELL_TEMPLATES.filter((s) => s.books.includes('tce'));
  else spells = spellsForRules(chosen);
  const shownRules = SPELL_RULES_OPTIONS.includes(chosen) ? chosen : rules;
  const listName = chosen === 'tce' ? tr('spells.books.tce') : tr(`spells.lists.${chosen}`);
  const spellButtons = spells.map((s) => spellButton(s, shownRules));
  const listButtons = [
    buildSecondaryButton(tr('buttons.rules2024'), `${COMMAND} spells 2024`),
    buildSecondaryButton(tr('buttons.rules2014'), `${COMMAND} spells 2014`),
    buildSecondaryButton(tr('spells.books.tce'), `${COMMAND} spells tce`),
    buildSecondaryButton(tr('buttons.allBooks'), `${COMMAND} spells all`),
  ];
  const lines = cardButtonLines([
    { buttons: spellButtons, columns: 2 },
    { buttons: listButtons, columns: 4 },
  ]);
  sayCard(whisperString, tr('titles.spells'), [
    `<div>${chatText(tr('spells.intro'))}</div>`,
    buildNote(tr('spells.listFor', { list: listName })),
    buildButtonGrid(spellButtons, 2, lines),
    buildButtonGrid(listButtons, 4, lines),
  ]);
};

/**
 * Creates or updates the GM's AoESpells macro, which opens the spell templates menu.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {void}
 */
export const makeSpellMacro = function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  if (!fromGM(msg)) {
    sayError(whisperString, tr('errors.gmOnly'));
    return;
  }
  const action = `${COMMAND} spells`;
  const existing = findObjs({ _type: 'macro', name: SPELL_MACRO_NAME })[0];
  if (existing) {
    existing.set('action', action);
    sayLine(whisperString, tr('spells.macroUpdated', { macro: SPELL_MACRO_NAME }));
    return;
  }
  const playerid =
    msg.playerid === 'API' ? findObjs({ _type: 'player' }).find((p) => playerIsGM(p.id))?.id : msg.playerid;
  if (!playerid) return;
  createObj('macro', { playerid, name: SPELL_MACRO_NAME, visibleto: playerid, action, istokenaction: true });
  sayLine(whisperString, tr('spells.macroMade', { macro: SPELL_MACRO_NAME }));
};

/**
 * Handles `!smartaoe spells [2014|2024|tce|all|macro]`.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {void}
 */
export const handleSpellsCommand = function (msg) {
  const [, list] = commandWords(msg);
  if (list?.toLowerCase() === 'macro') {
    makeSpellMacro(msg);
    return;
  }
  sendSpellsMenu(msg, list?.toLowerCase());
};

/**
 * Handles `!smartaoe spell <name> [--param|value …]`: creates the template's AoE for the selected token, with the
 * GM's default parameters and then the extra ones after the template's own (the last of each one wins). --slot spends a
 * spell slot, or asks which one (slots.js).
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<boolean>} Whether the AoE was made.
 */
export const handleSpellCommand = async function (msg) {
  const { whisperString } = getCaller(msg);
  const rest = msg.content.trim().replace(/^\S+\s+spell\s*/i, '');
  const flag = rest.indexOf('--');
  const name = (flag === -1 ? rest : rest.slice(0, flag)).trim();
  const extra = flag === -1 ? '' : rest.slice(flag);
  const spell = findSpellTemplate(name);
  if (!spell) {
    sayError(whisperString, tr('spells.unknown', { name }));
    return false;
  }
  const slot = readSlot(extra, spell);
  if (slot.error) {
    sayError(whisperString || '/w gm', slot.error);
    return false;
  }
  if (slot.ask) {
    //another Mod names the player it casts for
    const playerID = msg.playerid === 'API' ? /--playerid\s*\|\s*([^\s|]+)/i.exec(extra)?.[1] : msg.playerid;
    askForSlot(msg, spell, getCaller({ playerid: playerID }, '/w gm').whisperString, playerID);
    return false;
  }
  //one line: the parser only unwraps {{ }} that has no line breaks inside
  const params = spellParameterLines(spell, getConfig().spellRules).join(' ');
  const { defaultParameters } = getConfig();
  const content = `${COMMAND} ${params} ${defaultParameters} ${slot.params}`.trim();
  return handleCreateAoeCommand({ ...msg, content });
};

/**
 * Handles `!smartaoe slot <question> <level|none>`, the buttons of the card that asks which slot to use: runs the
 * command that asked, with the answer. A question can be answered until its AoE is made.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handleSlotCommand = async function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  const [, id, answer] = commandWords(msg);
  const ask = findAsk(id);
  if (!ask) {
    sayError(whisperString, tr('errors.slotGone'));
    return;
  }
  if (!fromGM(msg) && msg.playerid !== ask.playerID) {
    sayError(whisperString, tr('errors.casterOnly'));
    return;
  }
  closeAsk(id); //before anything is waited for, so a second click can't place another
  const content = `${ask.msg.content.trimEnd()} --slot|${answer}`;
  if (!(await handleSpellCommand({ ...ask.msg, content }))) reopenAsk(id, ask);
};

/**
 * Handles `!smartaoe shape <a !smartaoe command>`, sent by the shapes menu when there are default parameters: runs the
 * shape's own command with them after it.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handleShapeCommand = async function (msg) {
  const { whisperString } = getCaller(msg);
  const shape = msg.content.trim().replace(/^\S+\s+shape\s*/i, '');
  if (!/^!smartaoe\s/i.test(shape)) {
    sayError(whisperString, tr('errors.noShape'));
    return;
  }
  await handleCreateAoeCommand({ ...msg, content: `${shape} ${getConfig().defaultParameters}`.trim() });
};

/**
 * Handles `!smartaoe help` and `!smarthelp`: rebuilds the help handout and whispers the caller a link to it.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {void}
 */
export const handleHelpCommand = function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  const handout = installHandout();
  if (!handout) {
    sayError(whisperString, tr('messages.helpMissing'));
    return;
  }
  const link = `<a href="http://journal.roll20.net/handout/${handout.id}" style="color:${COLOR_ACCENT};background:transparent">${chatText(tr('messages.helpLink'))}</a>`;
  sendChat(scriptName, `${whisperString} ${buildMessageCard(link)}`.trim(), null, { noarchive: true });
};

/**
 * Handles `!smartclearcache`. Resets SmartAoE's links, unlinking every AoE in the campaign (existing paths and control
 * tokens are left on the board), and tells the caller. From the menu's button the GM must type YES first.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {void}
 */
export const handleClearCacheCommand = function (msg) {
  const { whisperString } = getCaller(msg);
  const [answer] = commandWords(msg);
  if (answer !== undefined && answer.toUpperCase() !== 'YES') return;
  resetLinks();
  sayLine(whisperString, tr('messages.cacheCleared'));
};

/** Character whose abilities draw the plain shapes (made at install, see install.js). */
const SHAPES_CHARACTER = 'AoEControlToken';

/**
 * The plain shapes menu: for each group, its shapes, and for each shape the sizes and the ability suffix (the
 * ability is "<size>-<suffix>", or "Variable-<variable>"). The same abilities as the AoEGenerator macro.
 */
const SHAPE_GROUPS = [
  {
    label: 'atRange',
    shapes: [
      { label: 'square', suffix: 'Square', sizes: [5, 10, 20, 30, 40] },
      { label: 'circle', suffix: 'Circle', sizes: [5, 10, 20, 30, 40] },
      { label: 'pfCircle', suffix: 'PF-Circle', sizes: [5, 10, 20, 30, 40] },
    ],
  },
  {
    label: 'fromCaster',
    shapes: [
      { label: 'square', suffix: 'Square-Caster', sizes: [5, 10, 15, 20, 30, 40], variable: 'Square' },
      { label: 'circle', suffix: 'Circle-Caster', sizes: [5, 10, 15, 20, 30, 40], variable: 'Circle' },
      { label: 'pfCircle', suffix: 'PF-Circle-Caster', sizes: [5, 10, 15, 20, 30, 40], variable: 'PF-Circle' },
      { label: 'line', suffix: 'Line', sizes: [30, 60, 100], variable: 'Line' },
      { label: 'cone', suffix: 'Cone', sizes: [15, 30, 60], variable: 'Cone' },
      { label: 'cone5e', suffix: '5eCone', sizes: [15, 30, 60], variable: '5eCone' },
      { label: 'conePF', suffix: 'PFCone', sizes: [15, 30, 60], variable: 'PFCone' },
    ],
  },
];

/**
 * Builds a button that runs one of the shapes character's abilities for the selected token.
 *
 * @param {string} label - Button text.
 * @param {string} ability - Ability name.
 * @returns {object} Button.
 */
const shapeButton = function (label, ability) {
  //"!" then a line break then %{…}: Roll20 runs the ability when the button is clicked (as the macro's [x](~…) did).
  //With default parameters the ability's command goes to `!smartaoe shape`, which adds them
  const before = getConfig().defaultParameters ? `${COMMAND} shape ` : '!&#13;';
  return buildSecondaryButton(label, '', {
    hrefHtml: `${before}&#37;{${SHAPES_CHARACTER}|${escapeHtml(ability)}}`,
  });
};

/**
 * Handles `!smartaoe shapes`: whispers the menu of plain shapes, the same abilities as the AoEGenerator macro, as a
 * card of equal buttons.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {void}
 */
export const sendShapesMenu = function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  const groups = SHAPE_GROUPS.map((group) => ({
    label: group.label,
    shapes: group.shapes.map((shape) => {
      const buttons = shape.sizes.map((size) =>
        shapeButton(tr('shapesMenu.size', { size }), `${size}ft-${shape.suffix}`),
      );
      if (shape.variable) buttons.push(shapeButton(tr('shapesMenu.variable'), `Variable-${shape.variable}`));
      return { label: shape.label, buttons };
    }),
  }));
  //one height for every button of the card
  const lines = cardButtonLines(groups.flatMap((g) => g.shapes.map((s) => ({ buttons: s.buttons, columns: 4 }))));
  const parts = [`<div>${chatText(tr('shapesMenu.body'))}</div>`];
  for (const group of groups) {
    parts.push(buildSectionLabel(tr(`shapesMenu.${group.label}`)));
    for (const shape of group.shapes) {
      parts.push(buildNote(tr(`shapesMenu.${shape.label}`)), buildButtonGrid(shape.buttons, 4, lines));
    }
  }
  sayCard(whisperString, tr('buttons.generator'), parts);
};

/** Sub-commands of `!smartaoe`, matched on the first word after it. */
export const SUB_COMMANDS = {
  menu: sendMainMenu,
  shapes: sendShapesMenu,
  shape: handleShapeCommand,
  evasion: handleEvasionCommand,
  removed: handleRemovedCommand,
  spells: handleSpellsCommand,
  spell: handleSpellCommand,
  slot: handleSlotCommand,
  giveback: handleGiveBackCommand,
  set: handleSetCommand,
  settings: handleSetCommand,
  help: handleHelpCommand,
};

/**
 * The `!smartaoe` sub-command a message asks for, if any.
 *
 * @param {string} content - Lower-cased message text.
 * @returns {Function|undefined} Its handler.
 */
export const findSubCommand = function (content) {
  const m = /^!smartaoe\s+([a-z]+)(?:\s|$)/.exec(content);
  return m && Object.hasOwn(SUB_COMMANDS, m[1]) ? SUB_COMMANDS[m[1]] : undefined;
};
