// RowForge: start-up, event wiring and the public RowForge object.

import { handleChat } from './commands.js';
import { SCRIPT_LAST_UPDATED, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import {
  createRow,
  listMasters,
  reapplyRow,
  requirements,
  resolveMaster,
  resolveRow,
  trackedRows,
} from './forge.js';
import { installHandouts } from './journals.js';
import { findCharacter, forgetAttrs } from './sheet.js';
import { sendStartMessage } from './ready.js';
import { applyGlobalConfig, initialiseState } from './state.js';
import { renderValue, scanValues } from './template.js';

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
      log(`${SCRIPT_NAME}: ${label} failed: ${e?.stack || e}`);
    }
  };
}

/**
 * Forgets what is remembered about a character when its sheet changes.
 *
 * @param {object} attr Roll20 attribute.
 * @returns {void}
 */
function handleAttribute(attr) {
  forgetAttrs(attr.get('_characterid'));
}

/**
 * Starts RowForge once Roll20 is ready.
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
  on('change:attribute', guarded('change:attribute', handleAttribute));
  on('add:attribute', guarded('add:attribute', handleAttribute));
  on('destroy:attribute', guarded('destroy:attribute', handleAttribute));
  guarded('handouts', installHandouts)();

  log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);
  guarded('ready message', sendStartMessage)();
}

on('ready', start);

/** The public RowForge object, for other Mods. */
globalThis[SCRIPT_NAME] = {
  version: SCRIPT_VERSION,
  /** Lists what a piece of master text asks for. */
  scan: (values) => scanValues(Array.isArray(values) ? values : [values]),
  /** Replaces the placeholders in a piece of text. */
  render: (value, context) => renderValue(value, context || {}),
  /** Lists the masters on the template character: { character, section, row, name }. */
  masters: () =>
    listMasters().masters.map((m) => ({
      character: m.character.id,
      section: m.section,
      row: m.row.id,
      name: m.name,
    })),
  /** Lists what a master asks for before it can make a row. */
  requirements: (masterRef) => {
    const { master } = resolveMaster(masterRef);
    return master ? requirements(master) : null;
  },
  /**
   * Makes a row from a master. `masterRef` is "Character|section|Row" by
   * names or IDs; `answers` is { name, ask: {Label: value}, pick: {section: rowId} }.
   */
  create: (masterRef, target, answers) => {
    const found = resolveMaster(masterRef);
    const character = findCharacter(target);
    if (!found.master || !character) {
      return { ok: false, error: found.error || 'noCharacter' };
    }
    return createRow(found.master, character, answers || {});
  },
  /** Re-applies its master to one row: "Character|section|Row". */
  reapply: (rowRef, options) => {
    const found = resolveRow(rowRef);
    return found.error
      ? { ok: false, error: found.error }
      : reapplyRow(found.character, found.row, options || {});
  },
  /** Lists the rows made from masters: { character, section, row, master }. */
  rows: () =>
    trackedRows().map(({ character, row, tracking }) => ({
      character: character.id,
      section: row.section,
      row: row.id,
      master: tracking.master,
    })),
};
