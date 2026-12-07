// CreatureGen: start-up, event wiring and the public CreatureGen object.
//
// Copyright (C) 2015 Ken L. and contributors; (C) 2026 MidNiteShadow7.
// SPDX-License-Identifier: GPL-3.0-or-later. See LICENSE.

import { storedCreature } from './build/character.js';
import { buildButton, buildDivider, buildSecondaryButton, whisper } from './chat.js';
import { handleChat } from './commands.js';
import {
  ADD_GRAPHIC_DELAY_MS,
  COMMAND,
  SCRIPT_LAST_UPDATED,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { t } from './i18n.js';
import { onCreatureTokenAdded, readStatblock } from './importer.js';
import { helpHandoutLink, installHandouts } from './journals.js';
import { applyGlobalConfig, getLang, getSettings, initialiseState } from './state.js';
import { escapeHtml, isToken, toText } from './utils.js';

let started = false;

/**
 * Wraps an event handler so one failure is logged instead of stopping the
 * sandbox. Handlers that return a promise have their failures logged too.
 *
 * @param {string} label Where the failure happened.
 * @param {Function} fn Handler.
 * @returns {Function} Wrapped handler.
 */
function guarded(label, fn) {
  return (...args) => {
    try {
      const result = fn(...args);
      if (result && typeof result.catch === 'function') {
        result.catch((e) => log(`${SCRIPT_NAME}: ${label} failed: ${e?.stack || e}`));
      }
      return result;
    } catch (e) {
      log(`${SCRIPT_NAME}: ${label} failed: ${e?.stack || e}`);
      return undefined;
    }
  };
}

/**
 * Looks at a token just added to the map. A journal dragged on gets its
 * represents a moment after the event (1.32 read it at once and missed it),
 * so the token is looked at after a short delay.
 *
 * @param {object} graphic Roll20 graphic.
 * @returns {void}
 */
function handleAddGraphic(graphic) {
  setTimeout(
    guarded('add:graphic', () => {
      const token = getObj('graphic', graphic.id);
      if (!isToken(token)) {
        return;
      }
      const charId = toText(token.get('represents'));
      const creature = charId ? storedCreature(charId) : null;
      if (creature) {
        onCreatureTokenAdded(token, creature);
      }
    }),
    ADD_GRAPHIC_DELAY_MS
  );
}

/**
 * The public CreatureGen object, for other Mods.
 */
const api = {
  version: SCRIPT_VERSION,
  /**
   * Reads a statblock without touching the game.
   *
   * @param {string} text Statblock text (plain, HTML or escaped GM notes).
   * @returns {object|null} The parsed creature, or null when the text has none.
   */
  parse: (text) => {
    try {
      return readStatblock(toText(text)).creature;
    } catch (e) {
      log(`${SCRIPT_NAME}: parse() failed: ${e?.stack || e}`);
      return null;
    }
  },
  /**
   * Returns the creature stored on a CreatureGen journal.
   *
   * @param {string} charId Character ID.
   * @returns {object|null} The parsed creature.
   */
  creature: (charId) => {
    try {
      return storedCreature(toText(charId));
    } catch {
      return null;
    }
  },
};

/**
 * Whispers the start-up card to the GM when the Start-up message setting is
 * on.
 *
 * @param {boolean} fresh True the first time the Mod runs in a game.
 * @param {string[]} legacy 1.32 state keys dropped.
 * @returns {void}
 */
function showStartup(fresh, legacy) {
  if (!getSettings().startupMessage) {
    return;
  }
  const lang = getLang();
  const help = helpHandoutLink();
  whisper(null, t('titles.ready', lang), [
    `<div>${escapeHtml(t('messages.startupVersion', lang, { version: SCRIPT_VERSION }))}</div>`,
    fresh ? `<div>${escapeHtml(t('messages.readyHint', lang, { command: COMMAND }))}</div>` : '',
    legacy.length ? `<div>${escapeHtml(t('messages.legacyState', lang))}</div>` : '',
    buildDivider(),
    buildButton(t('buttons.menu', lang), `${COMMAND} menu`),
    buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} config`),
    help ? buildSecondaryButton(t('buttons.helpHandout', lang), help) : '',
  ]);
}

/**
 * Starts CreatureGen once Roll20 is ready.
 *
 * @returns {void}
 */
function start() {
  if (started) {
    return;
  }
  started = true;
  const { fresh, legacy } = initialiseState();
  applyGlobalConfig();
  on('chat:message', guarded('chat:message', handleChat));
  on('add:graphic', guarded('add:graphic', handleAddGraphic));
  installHandouts();
  let sandbox = '';
  try {
    sandbox = toText(Campaign().sandboxVersion);
  } catch {
    sandbox = '';
  }
  log(
    `-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=- ${sandbox ? `Mod Script Sandbox v${sandbox}` : ''}`
  );
  showStartup(fresh, legacy);
}

on('ready', start);

globalThis.CreatureGen = api;
