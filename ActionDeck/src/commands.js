// Chat commands: !actiondeck and its sub-commands.

import { whisper, whisperError } from './chat.js';
import { API_PLAYER_ID, COMMAND, ENTRY_KIND, ENTRY_MODE, SCRIPT_NAME } from './constants.js';
import { convertRow, revertRow } from './convert.js';
import {
  addCheckEntry,
  addCommandEntry,
  applyToSection,
  copyDeck,
  addResourceEntry,
  addRowEntry,
  entryLabel,
  listItems,
  ownQuantityAttr,
  removeEntry,
  scanSheet,
  undoRemove,
} from './deck.js';
import { packWord, t } from './i18n.js';
import { installHandouts } from './journals.js';
import { createMacro, removeMacro, removeMacrosFor } from './macros.js';
import {
  canEdit,
  showAddMenu,
  showChecks,
  showDeckInChat,
  showDeckMenu,
  showEntry,
  showHelp,
  showItems,
  showMacros,
  showMenu,
  showPacks,
  showRows,
  showSettings,
} from './menu.js';
import { allPacks, exportPack, importPack, packFor, removePack } from './packs.js';
import { drawDeck, queueDraws, removeDeckHandout } from './render.js';
import { controls, findCharacter, selectedCharacters } from './sheet.js';
import { dropDeck, getDeck, getEntry, getLang, getState, setSetting } from './state.js';
import { drawShared, handleShared } from './shared.js';
import { adjustEntry, useEntry } from './steps.js';
import { handleTemplates } from './templatecommands.js';
import { escapeForChat, ownValue, toText } from './utils.js';

/**
 * Splits a command line into words and --flags. A flag's value runs to the
 * next " --", so values can hold spaces. --q may be given many times and is
 * gathered into `answers` as key|answer. Row templates do the same with --a
 * (an answer, by its label), --p (a chosen row, by its section) and --calc (a
 * field a master works out, as field|text; `badCalc` says one was not written
 * that way).
 *
 * @param {string} content Message text.
 * @returns {{command: string, words: string[], flags: Record<string, string>, answers: Record<string, string>, ask: Record<string, string>, pick: Record<string, string>, calc: Record<string, string>, badCalc: boolean}} Parts.
 */
export function parseCommand(content) {
  // Split at "--" after a space; each value is trimmed, so extra spaces do not matter.
  const [head, ...rest] = String(content ?? '').split(/\s--/);
  const words = head.trim().split(/\s+/);
  const parsed = {
    command: (words.shift() || '').toLowerCase(),
    words,
    flags: {},
    answers: {},
    ask: {},
    pick: {},
    calc: {},
    badCalc: false,
  };
  for (const part of rest) {
    const space = part.search(/\s/);
    const name = (space < 0 ? part : part.slice(0, space)).toLowerCase();
    const value = space < 0 ? '' : part.slice(space + 1).trim();
    if (Object.hasOwn(FLAG_READERS, name)) {
      FLAG_READERS[name](parsed, value);
    } else if (name) {
      parsed.flags[name] = value;
    }
  }
  return parsed;
}

/**
 * Splits a flag value at its first bar.
 *
 * @param {string} value Flag value.
 * @returns {[string, string]|null} The text before and after the bar, or null when no text comes before one.
 */
function splitAtBar(value) {
  const bar = value.indexOf('|');
  return bar > 0 ? [value.slice(0, bar), value.slice(bar + 1)] : null;
}

// Flags that may be given many times, each gathered into its own record.
const FLAG_READERS = {
  q: (parsed, value) => {
    const parts = splitAtBar(value);
    if (parts) {
      parsed.answers[parts[0]] = parts[1];
    }
  },
  a: (parsed, value) => {
    const parts = splitAtBar(value);
    if (parts) {
      parsed.ask[parts[0].trim()] = parts[1];
    }
  },
  p: (parsed, value) => {
    const parts = splitAtBar(value);
    if (parts) {
      parsed.pick[parts[0].trim().toLowerCase()] = parts[1].trim();
    }
  },
  calc: (parsed, value) => {
    const parts = splitAtBar(value);
    const field = parts?.[0].trim();
    if (parts && /^[\w-]+$/.test(field)) {
      parsed.calc[field] = parts[1].trim();
    } else {
      parsed.badCalc = true;
    }
  },
};

/**
 * Finds the character a command names, and checks the sender may see it.
 * Whispers the reason when it cannot go ahead.
 *
 * @param {object} msg Chat message.
 * @param {string} ref Character ID or name.
 * @param {boolean} [editing=false] The command changes the deck.
 * @returns {object|null} Roll20 character.
 */
function characterFor(msg, ref, editing = false) {
  const lang = getLang();
  const character = findCharacter(ref);
  if (!character) {
    whisperError(msg.playerid, t('errors.noCharacter', lang), t('errors.noCharacterHint', lang));
    return null;
  }
  const allowed = editing ? canEdit(msg.playerid, character) : controls(msg.playerid, character);
  if (!allowed) {
    whisperError(
      msg.playerid,
      t(editing ? 'errors.notAllowed' : 'errors.notYours', lang, {
        character: character.get('name'),
      })
    );
    return null;
  }
  return character;
}

/**
 * Handles `create`: makes decks for the named character or the selected
 * tokens, filled from the sheet.
 *
 * @param {object} msg Chat message.
 * @param {string[]} words Words after the sub-command.
 * @returns {void}
 */
function handleCreate(msg, words) {
  const lang = getLang();
  const characters = words.length > 0 ? [findCharacter(words.join(' '))] : selectedCharacters(msg);
  const made = [];
  for (const character of characters.filter(Boolean)) {
    if (!canEdit(msg.playerid, character)) {
      continue;
    }
    getDeck(character.id, true);
    scanSheet(character.id);
    drawDeck(character.id);
    made.push(character);
  }
  if (made.length === 0) {
    whisperError(msg.playerid, t('errors.noCharacter', lang), t('errors.noCharacterHint', lang));
    return;
  }
  for (const character of made) {
    showDeckMenu(msg, character);
  }
}

// The wizard's lists, by the word after `add <character>`.
const ADD_LISTS = {
  rows: (msg, character, a) => showRows(msg, character, a),
  items: (msg, character) => showItems(msg, character),
  checks: (msg, character, a) => showChecks(msg, character, a),
};

// The kinds of button `add <character> <kind>` makes. Each returns the new entry or null.
const ADD_KINDS = {
  row: (id, a, b) => addRowEntry(id, a, b),
  check: (id, a) => addCheckEntry(id, a),
  resource: (id, a) => {
    const def = ownValue(packFor(id).resources, a);
    return def
      ? addResourceEntry(id, {
          attr: a,
          label: def.label,
          min: def.min ?? 0,
          max: def.maxFromSheet ? null : (def.max ?? null),
        })
      : null;
  },
  item: (id, a) => {
    const item = listItems(id).find((i) => i.rowId === a);
    return item
      ? addResourceEntry(id, { attr: item.attr, label: item.name, group: 'Items' })
      : null;
  },
  attr: (id, a, b, flags) =>
    toText(flags.attr)
      ? addResourceEntry(id, {
          attr: toText(flags.attr),
          label: toText(flags.label) || toText(flags.attr),
        })
      : null,
  command: (id, a, b, flags) =>
    toText(flags.cmd)
      ? addCommandEntry(id, toText(flags.label) || toText(flags.cmd), toText(flags.cmd))
      : null,
};

/**
 * Handles `add <character> ...`: the wizard's steps.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @param {string[]} words Words after the character.
 * @param {Record<string, string>} flags Flags.
 * @returns {void}
 */
function handleAdd(msg, character, words, flags) {
  const lang = getLang();
  const id = character.id;
  const [what, a, b] = words;
  if (!what) {
    showAddMenu(msg, character);
    return;
  }
  if (Object.hasOwn(ADD_LISTS, what)) {
    ADD_LISTS[what](msg, character, a);
    return;
  }
  const entry = Object.hasOwn(ADD_KINDS, what) ? ADD_KINDS[what](id, a, b, flags) : null;
  if (!entry) {
    whisperError(msg.playerid, t('errors.cannotAdd', lang));
    return;
  }
  drawDeck(id);
  whisper(
    msg.playerid,
    SCRIPT_NAME,
    t('messages.added', lang, { name: escapeForChat(packWord(entryLabel(id, entry), lang)) })
  );
  if (what === 'row') {
    showRows(msg, character, a);
  } else if (what === 'check') {
    showChecks(msg, character, ownValue(packFor(id).checks, a)?.group || 'Checks');
  }
}

/**
 * @typedef {object} EntryContext
 * @property {object} msg Chat message.
 * @property {string} sub Sub-command.
 * @property {object} character Roll20 character.
 * @property {string} id The character's ID.
 * @property {object} deck The deck.
 * @property {object} entry The entry.
 * @property {string} arg The word after the entry ID.
 * @property {Record<string, string>} flags Flags.
 * @property {string} lang Language.
 */

/**
 * Handles `ammo`: shows the items, or sets where the ammunition comes from.
 *
 * @param {EntryContext} ctx The command.
 * @returns {boolean} True when the deck is redrawn and the entry shown again.
 */
function setAmmo({ msg, character, id, entry, arg }) {
  if (!arg) {
    showItems(msg, character, entry.id);
    return false;
  }
  const own = arg === 'own' && ownQuantityAttr(id, entry);
  if (own) {
    // The row counts itself down, as a bomb does.
    entry.ammoAttr = own;
    entry.ammoLabel = entryLabel(id, entry);
    return true;
  }
  const item = listItems(id).find((i) => i.rowId === arg);
  entry.ammoAttr = item ? item.attr : '';
  entry.ammoLabel = item ? item.name : '';
  return true;
}

/**
 * Handles `convert` and `revert`: rewrites the sheet row, or puts it back.
 *
 * @param {EntryContext} ctx The command.
 * @returns {boolean} True when the deck is redrawn and the entry shown again.
 */
function convertEntry({ msg, sub, id, entry, arg, lang }) {
  if (!playerIsGM(msg.playerid) || entry.kind !== ENTRY_KIND.ROW) {
    whisperError(msg.playerid, t('errors.gmOnly', lang));
    return false;
  }
  const done = sub === 'convert' ? convertRow(id, entry, arg) : revertRow(id, entry);
  if (!done) {
    whisperError(msg.playerid, t('errors.cannotConvert', lang));
    return false;
  }
  whisper(
    msg.playerid,
    SCRIPT_NAME,
    t(sub === 'convert' ? 'messages.converted' : 'messages.reverted', lang, {
      name: escapeForChat(packWord(entryLabel(id, entry), lang)),
    })
  );
  return true;
}

/**
 * Handles `move`: moves past the next button of the same section, so the move always shows.
 *
 * @param {EntryContext} ctx The command.
 * @returns {boolean} Always true.
 */
function moveEntry({ deck, entry, arg }) {
  const from = deck.entries.indexOf(entry);
  const step = arg === 'up' ? -1 : 1;
  let to = from + step;
  while (deck.entries[to] && deck.entries[to].group !== entry.group) {
    to += step;
  }
  if (deck.entries[to]) {
    deck.entries.splice(from, 1);
    deck.entries.splice(to, 0, entry);
  }
  return true;
}

// The commands that change one entry. Each returns true when the deck is
// redrawn and the entry shown again afterwards.
const ENTRY_ACTIONS = {
  entry: ({ msg, character, entry }) => {
    showEntry(msg, character, entry);
    return false;
  },
  remove: ({ msg, character, id, entry }) => {
    // The button's macros are kept while it can still be put back with Undo.
    for (const gone of removeEntry(id, entry)) {
      removeMacrosFor(gone.charId, gone.entry.id);
    }
    drawDeck(id);
    showDeckMenu(msg, character);
    return false;
  },
  ammo: setAmmo,
  convert: convertEntry,
  revert: convertEntry,
  mode: ({ entry, arg }) => {
    if (entry.kind === ENTRY_KIND.ROW || entry.kind === ENTRY_KIND.CHECK) {
      entry.mode = arg === ENTRY_MODE.SHEET ? ENTRY_MODE.SHEET : ENTRY_MODE.CARD;
    }
    return true;
  },
  target: ({ entry, arg }) => {
    if (entry.kind === ENTRY_KIND.ROW) {
      entry.target = arg === 'on';
    }
    return true;
  },
  likesection: ({ msg, id, entry, lang }) => {
    const changed = applyToSection(id, entry);
    whisper(msg.playerid, SCRIPT_NAME, t('messages.sectionSet', lang, { count: changed }));
    return true;
  },
  rename: ({ entry, flags }) => {
    entry.label = toText(flags.label);
    return true;
  },
  group: ({ entry, flags }) => {
    entry.group = toText(flags.label);
    return true;
  },
  move: moveEntry,
};

/**
 * Handles the commands that change one entry.
 *
 * @param {object} msg Chat message.
 * @param {string} sub Sub-command.
 * @param {object} character Roll20 character.
 * @param {string[]} words Words after the character.
 * @param {Record<string, string>} flags Flags.
 * @returns {void}
 */
function handleEntry(msg, sub, character, words, flags) {
  const lang = getLang();
  const id = character.id;
  const deck = getDeck(id);
  const entry = getEntry(id, words[0]);
  if (!deck || !entry) {
    whisperError(msg.playerid, t('errors.noEntry', lang), t('errors.noEntryHint', lang));
    return;
  }
  const ctx = { msg, sub, character, id, deck, entry, arg: toText(words[1]), flags, lang };
  if (ENTRY_ACTIONS[sub](ctx)) {
    drawDeck(id);
    showEntry(msg, character, entry);
  }
}

/**
 * Whispers that a command is for the GM only.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
function gmOnly(msg) {
  whisperError(msg.playerid, t('errors.gmOnly', getLang()));
}

/**
 * Redraws every deck, one at a time.
 *
 * @returns {void}
 */
function redrawDecks() {
  queueDraws(Object.keys(getState().decks), drawDeck);
}

/**
 * Handles `set <key> <value>`, then shows the settings.
 *
 * @param {object} msg Chat message.
 * @param {string[]} words Words after the sub-command.
 * @returns {void}
 */
function handleSet(msg, words) {
  const [key, ...rest] = words;
  const value = rest.join(' ');
  const unknownPack = key === 'pack' && value !== 'auto' && !ownValue(allPacks(), value);
  if (unknownPack || !setSetting(key, value)) {
    whisperError(msg.playerid, t('errors.badSetting', getLang()));
    return;
  }
  if (key === 'language') {
    installHandouts();
  }
  redrawDecks();
  queueDraws(Object.keys(getState().shared), drawShared);
  showSettings(msg.playerid);
}

/**
 * Handles `rebuild [character|all]`.
 *
 * @param {object} msg Chat message.
 * @param {string[]} words Words after the sub-command.
 * @returns {void}
 */
function handleRebuild(msg, words) {
  const all = !words[0] || words[0].toLowerCase() === 'all';
  const ids = all ? Object.keys(getState().decks) : [findCharacter(words.join(' '))?.id];
  const drawn = ids.filter((id) => {
    const character = id && getObj('character', id);
    return character && controls(msg.playerid, character) && getDeck(id);
  });
  if (all) {
    queueDraws(drawn, drawDeck);
  } else {
    drawn.forEach(drawDeck);
  }
  whisper(msg.playerid, SCRIPT_NAME, t('messages.rebuilt', getLang(), { count: drawn.length }));
}

/**
 * Handles `pack export|load|remove <id>`, or lists the packs.
 *
 * @param {object} msg Chat message.
 * @param {string[]} words Words after the sub-command.
 * @returns {void}
 */
function handlePack(msg, words) {
  const lang = getLang();
  const [action, id] = words;
  if (action === 'export') {
    const handout = exportPack(id);
    if (handout) {
      whisper(
        msg.playerid,
        SCRIPT_NAME,
        t('messages.packExported', lang, { name: escapeForChat(handout.get('name')) })
      );
    } else {
      whisperError(msg.playerid, t('errors.noPack', lang));
    }
    return;
  }
  if (action === 'load') {
    importPack(toText(id), (result) => {
      if (result.pack) {
        redrawDecks();
        whisper(
          msg.playerid,
          SCRIPT_NAME,
          t('messages.packLoaded', lang, { name: escapeForChat(result.pack.name) })
        );
      } else {
        whisperError(
          msg.playerid,
          t('errors.badPack', lang, { problem: packWord(result.error, lang) }),
          t('errors.badPackHint', lang)
        );
      }
    });
    return;
  }
  if (action === 'remove' && removePack(id)) {
    redrawDecks();
  }
  showPacks(msg.playerid);
}

/**
 * Handles `macro <character> <entry> <button> [action]` and `macro remove <id>`.
 *
 * @param {object} msg Chat message.
 * @param {string[]} words Words after the sub-command.
 * @param {boolean} isGm The sender is the GM.
 * @returns {void}
 */
function handleMacro(msg, words, isGm) {
  if (words[0] === 'remove') {
    if (isGm && removeMacro(words[1])) {
      showMacros(msg.playerid);
    }
    return;
  }
  const character = characterFor(msg, words[0]);
  if (character) {
    createMacro(msg, character.id, words[1], words[2] === 'action' ? 'action' : 'macro');
  }
}

/**
 * @typedef {object} ChatCommand
 * @property {object} msg Chat message.
 * @property {string} sub Sub-command.
 * @property {string[]} words Words after the sub-command.
 * @property {Record<string, string>} flags Flags.
 * @property {boolean} isGm The sender is the GM, or another Mod.
 * @property {object} parsed Everything parseCommand read.
 */

// Sub-commands that do not name a character first. `gm` marks the GM-only ones.
const COMMANDS = {
  menu: { run: ({ msg }) => showMenu(msg) },
  help: { run: ({ msg }) => showHelp(msg.playerid) },
  settings: { gm: true, run: ({ msg }) => showSettings(msg.playerid) },
  set: { gm: true, run: ({ msg, words }) => handleSet(msg, words) },
  create: { run: ({ msg, words }) => handleCreate(msg, words) },
  rebuild: { run: ({ msg, words }) => handleRebuild(msg, words) },
  pack: { gm: true, run: ({ msg, words }) => handlePack(msg, words) },
  shared: { gm: true, run: ({ msg, words, flags }) => handleShared(msg, words, flags) },
  templates: { gm: true, run: templateCommand },
  template: { gm: true, run: templateCommand },
  macros: { gm: true, run: ({ msg }) => showMacros(msg.playerid) },
  macro: { run: ({ msg, words, isGm }) => handleMacro(msg, words, isGm) },
  use: {
    run: ({ msg, words, flags, parsed }) =>
      useEntry(msg, words[0], words[1], toText(flags.v), parsed.answers, toText(flags.t)),
  },
  adjust: { run: ({ msg, words }) => adjustEntry(msg, words[0], words[1], words[2]) },
};

/**
 * Hands `template` and `templates` to the row template commands.
 *
 * @param {ChatCommand} cmd The command.
 * @returns {void}
 */
function templateCommand({ msg, sub, words, flags, parsed }) {
  const { ask, pick, calc, badCalc } = parsed;
  handleTemplates(msg, sub, { words, flags, ask, pick, calc, badCalc });
}

/**
 * Handles `scan <character> [section]`.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @param {string[]} words Words after the character.
 * @returns {void}
 */
function handleScan(msg, character, words) {
  getDeck(character.id, true);
  const added = scanSheet(character.id, toText(words[0]) || undefined);
  drawDeck(character.id);
  whisper(msg.playerid, SCRIPT_NAME, t('messages.scanned', getLang(), { count: added }));
  showDeckMenu(msg, character);
}

/**
 * Handles `delete <character> yes`.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @param {string[]} words Words after the character.
 * @returns {void}
 */
function handleDelete(msg, character, words) {
  if (words[0] !== 'yes') {
    return;
  }
  removeMacrosFor(character.id);
  removeDeckHandout(character.id);
  dropDeck(character.id);
  whisper(
    msg.playerid,
    SCRIPT_NAME,
    t('messages.deleted', getLang(), { character: escapeForChat(character.get('name')) })
  );
}

/**
 * Handles `copy <character> --to <other>`.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @param {Record<string, string>} flags Flags.
 * @returns {void}
 */
function handleCopy(msg, character, flags) {
  const lang = getLang();
  const to = findCharacter(toText(flags.to));
  if (!to || !canEdit(msg.playerid, to) || !getDeck(character.id)) {
    whisperError(msg.playerid, t('errors.noCharacter', lang), t('errors.noCharacterHint', lang));
    return;
  }
  const result = copyDeck(character.id, to.id);
  drawDeck(to.id);
  whisper(
    msg.playerid,
    SCRIPT_NAME,
    t(result.missing.length ? 'messages.copiedSome' : 'messages.copied', lang, {
      count: result.copied,
      character: escapeForChat(to.get('name')),
      missing: escapeForChat(result.missing.join(', ')),
    })
  );
  showDeckMenu(msg, to);
}

/**
 * Handles `undo <character>`: puts back the last button removed.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @returns {void}
 */
function handleUndo(msg, character) {
  if (undoRemove(character.id)) {
    drawDeck(character.id);
  }
  showDeckMenu(msg, character);
}

// Sub-commands that name a character first.
const CHARACTER_COMMANDS = {
  deck: (msg, character) => showDeckMenu(msg, character),
  show: (msg, character) => showDeckInChat(msg, character),
  scan: (msg, character, words) => handleScan(msg, character, words),
  add: (msg, character, words, flags) => {
    getDeck(character.id, true);
    handleAdd(msg, character, words, flags);
  },
  delete: (msg, character, words) => handleDelete(msg, character, words),
  copy: (msg, character, words, flags) => handleCopy(msg, character, flags),
  undo: (msg, character) => handleUndo(msg, character),
};

/**
 * Finds how many of the first words name a character: the longest run that
 * names one, so a character can be named with spaces.
 *
 * @param {string[]} words Words after the sub-command.
 * @returns {number} How many words the name takes (at least one).
 */
function nameLength(words) {
  for (let n = words.length; n > 1; n -= 1) {
    if (findCharacter(words.slice(0, n).join(' '))) {
      return n;
    }
  }
  return 1;
}

/**
 * Runs a sub-command that names a character first.
 *
 * @param {object} msg Chat message.
 * @param {string} sub Sub-command.
 * @param {string[]} words Words after the sub-command.
 * @param {Record<string, string>} flags Flags.
 * @returns {void}
 */
function runCharacterCommand(msg, sub, words, flags) {
  const editing = !['deck', 'show'].includes(sub);
  const character = characterFor(msg, words.splice(0, nameLength(words)).join(' '), editing);
  if (!character) {
    return;
  }
  if (Object.hasOwn(CHARACTER_COMMANDS, sub)) {
    CHARACTER_COMMANDS[sub](msg, character, words, flags);
  } else if (Object.hasOwn(ENTRY_ACTIONS, sub)) {
    handleEntry(msg, sub, character, words, flags);
  } else {
    whisperError(msg.playerid, t('errors.unknown', getLang(), { command: COMMAND }));
  }
}

/**
 * Handles a chat message.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
export function handleChat(msg) {
  if (msg.type !== 'api') {
    return;
  }
  const parsed = parseCommand(msg.content);
  if (parsed.command !== COMMAND) {
    return;
  }
  const { words, flags } = parsed;
  // Commands sent by other Mods have no player, so they run as the GM would.
  const isGm = msg.playerid === API_PLAYER_ID || playerIsGM(msg.playerid);
  const sub = (words.shift() || 'menu').toLowerCase();
  if (!Object.hasOwn(COMMANDS, sub)) {
    runCharacterCommand(msg, sub, words, flags);
    return;
  }
  const command = COMMANDS[sub];
  if (command.gm && !isGm) {
    gmOnly(msg);
    return;
  }
  command.run({ msg, sub, words, flags, isGm, parsed });
}
