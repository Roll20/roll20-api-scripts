// ActionDeck: start-up, event wiring and the public ActionDeck object.

import { buildButton, whisper } from './chat.js';
import { addRowEntry } from './deck.js';
import { handleChat } from './commands.js';
import {
  COMMAND,
  ENTRY_KIND,
  SCRIPT_LAST_UPDATED,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { t } from './i18n.js';
import { installHandouts } from './journals.js';
import { removeMacrosFor } from './macros.js';
import { watchForOutcome } from './outcome.js';
import { ensurePackIcons, packFor } from './packs.js';
import { drawDeck, queueDraws, removeDeckHandout, scheduleDraw } from './render.js';
import { dropAttr, noteAttr, parseRowAttr } from './sheet.js';
import { drawShared } from './shared.js';
import { sendStartMessage } from './ready.js';
import {
  applyGlobalConfig,
  dropDeck,
  getDeck,
  getLang,
  getSettings,
  getState,
  initialiseState,
} from './state.js';
import { escapeForChat } from './utils.js';

let started = false;

/**
 * Wraps an event handler so one failure is logged instead of stopping the sandbox.
 *
 * @param {string} label Where the failure happened.
 * @param {Function} fn Handler.
 * @returns {Function} Wrapped handler.
 */
function guarded(label, fn) {
  return (...args) => {
    try {
      fn(...args);
    } catch (e) {
      log(`ActionDeck: ${label} failed: ${e?.stack || e}`);
    }
  };
}

/**
 * Says whether a change to an attribute alters what a deck shows: a counter,
 * an entry's ammunition, or the name of a row on the deck.
 *
 * @param {string} charId Character ID.
 * @param {string} name Attribute name.
 * @returns {boolean} True when the deck should be redrawn.
 */
function affectsDeck(charId, name) {
  const lower = String(name || '').toLowerCase();
  const row = parseRowAttr(name);
  const pack = packFor(charId);
  return getDeck(charId).entries.some((entry) => {
    if (entry.kind === ENTRY_KIND.RESOURCE) {
      return entry.attr.toLowerCase() === lower;
    }
    if (entry.kind !== ENTRY_KIND.ROW) {
      return false;
    }
    if (entry.ammoAttr?.toLowerCase() === lower) {
      return true;
    }
    // The row's name, or a field that decides which of its buttons are shown.
    const section = pack.sections[entry.section];
    return (
      !!row &&
      !!section &&
      row.rowId.toLowerCase() === entry.rowId.toLowerCase() &&
      (row.field === section.nameField || section.buttons.some((b) => b.when === row.field))
    );
  });
}

/**
 * Handles a sheet change: keeps remembered attributes in step and redraws the deck
 * when what it shows has changed.
 *
 * @param {object} attr Roll20 attribute.
 * @returns {void}
 */
function handleAttribute(attr) {
  const charId = attr.get('_characterid');
  noteAttr(attr);
  if (getDeck(charId) && affectsDeck(charId, attr.get('name'))) {
    scheduleDraw(charId);
  }
}

/**
 * Handles a new attribute: when it names a new row in a section the deck
 * already draws from, adds a button for it, or asks the GM, as set.
 *
 * @param {object} attr Roll20 attribute.
 * @returns {void}
 */
function handleNewAttribute(attr) {
  handleAttribute(attr);
  const charId = attr.get('_characterid');
  const deck = getDeck(charId);
  const row = parseRowAttr(attr.get('name'));
  const mode = getSettings().deckSync;
  if (!deck || !row || mode === 'off') {
    return;
  }
  const section = packFor(charId).sections[row.section];
  const drawsFrom = deck.entries.some(
    (e) => e.kind === ENTRY_KIND.ROW && e.section === row.section
  );
  const known = deck.entries.some(
    (e) => e.kind === ENTRY_KIND.ROW && e.rowId.toLowerCase() === row.rowId.toLowerCase()
  );
  if (row.field !== section?.nameField || !drawsFrom || known) {
    return;
  }
  const lang = getLang();
  const character = getObj('character', charId);
  const vars = {
    name: escapeForChat(String(attr.get('current') || '?')),
    character: escapeForChat(character?.get('name') || '?'),
  };
  if (mode === 'auto') {
    if (addRowEntry(charId, row.section, row.rowId)) {
      scheduleDraw(charId);
      whisper(null, SCRIPT_NAME, t('messages.rowAdded', lang, vars));
    }
    return;
  }
  whisper(null, SCRIPT_NAME, [
    `<div>${t('messages.rowFound', lang, vars)}</div>`,
    buildButton(
      t('buttons.addThis', lang),
      `${COMMAND} add ${charId} row ${row.section} ${row.rowId}`
    ),
  ]);
}

/**
 * Starts ActionDeck once Roll20 is ready.
 *
 * @returns {void}
 */
function start() {
  if (started) {
    return;
  }
  started = true;
  initialiseState();
  applyGlobalConfig();
  on('chat:message', guarded('chat:message', handleChat));
  on('chat:message', guarded('outcome', watchForOutcome));
  on('change:attribute', guarded('change:attribute', handleAttribute));
  on('add:attribute', guarded('add:attribute', handleNewAttribute));
  on(
    'destroy:attribute',
    guarded('destroy:attribute', (attr) => {
      dropAttr(attr);
      handleAttribute(attr);
    })
  );
  on(
    'change:character',
    guarded('change:character', (character) => {
      if (getDeck(character.id)) {
        scheduleDraw(character.id);
      }
    })
  );
  on(
    'destroy:character',
    guarded('destroy:character', (character) => {
      if (getDeck(character.id)) {
        removeMacrosFor(character.id);
        removeDeckHandout(character.id);
        dropDeck(character.id);
      }
    })
  );
  // Changes made by other Mods raise no events. ChatSetAttr tells its observers,
  // so decks follow the changes it makes.
  if (typeof ChatSetAttr !== 'undefined' && typeof ChatSetAttr.registerObserver === 'function') {
    for (const event of ['add', 'change', 'destroy']) {
      ChatSetAttr.registerObserver(event, guarded('ChatSetAttr', handleAttribute));
    }
  }
  installHandouts();
  ensurePackIcons();
  queueDraws(Object.keys(getState().decks), drawDeck);
  queueDraws(Object.keys(getState().shared), drawShared);

  log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);
  guarded('ready message', sendStartMessage)();
}

on('ready', start);

/** The public ActionDeck object, for other Mods. */
globalThis.ActionDeck = {
  version: SCRIPT_VERSION,
  /** Redraws a character's deck. */
  redraw: (charId) => !!drawDeck(charId),
  /** Says whether a character has a deck. */
  hasDeck: (charId) => !!getDeck(charId),
};
