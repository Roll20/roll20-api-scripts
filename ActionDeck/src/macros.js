// Turning deck buttons into Roll20 macros or token actions.

import { whisper, whisperError } from './chat.js';
import { SCRIPT_NAME } from './constants.js';
import { entryButtons, entryLabel } from './deck.js';
import { t } from './i18n.js';
import { controls } from './sheet.js';
import { getEntry, getLang, getSettings, getState } from './state.js';
import { escapeForChat } from './utils.js';

/**
 * Makes a name Roll20 accepts for a macro: no spaces, as it is called with #name.
 *
 * @param {string} text Wanted name.
 * @returns {string} Macro name.
 */
export function macroName(text) {
  return (
    String(text)
      .replace(/[^\p{L}\p{N}#+-]+/gu, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-/, '')
      .replace(/-$/, '')
      .slice(0, 60) || 'ActionDeck'
  );
}

/**
 * Turns a deck button's command into macro text. A sheet roll link
 * (~character|roll) becomes an ability call, which is what macros use.
 *
 * @param {{command: string, sheetRoll: boolean}} button Deck button.
 * @param {object} character Roll20 character.
 * @returns {string} Macro text.
 */
export function macroAction(button, character) {
  if (!button.sheetRoll) {
    return button.command;
  }
  const roll = button.command.slice(button.command.indexOf('|') + 1);
  return `%{${character.get('name')}|${roll}}`;
}

/**
 * Updates the macro or token action made before, or makes a new one.
 *
 * @param {object} spec What to write.
 * @param {object} [spec.known] The record of the one made before.
 * @param {boolean} spec.asAction A token action rather than a macro.
 * @param {string} spec.playerId Player the macro is for.
 * @param {string} spec.charId Character the token action is on.
 * @param {string} spec.name Name.
 * @param {string} spec.action Macro text.
 * @returns {object|null} The macro or ability.
 */
function writeMacro({ known, asAction, playerId, charId, name, action }) {
  const type = asAction ? 'ability' : 'macro';
  const old = known ? getObj(type, known.id) : null;
  if (old) {
    old.set({ name, action });
    return old;
  }
  if (asAction) {
    return createObj('ability', { _characterid: charId, name, action, istokenaction: true });
  }
  return createObj('macro', {
    _playerid: playerId,
    name,
    action,
    visibleto: playerId,
    istokenaction: false,
  });
}

/**
 * Records a macro or token action in state, so it can be updated or removed later.
 *
 * @param {object} spec What was made.
 * @returns {void}
 */
function rememberMacro({ known, obj, asAction, playerId, charId, ref, name }) {
  if (known) {
    known.id = obj.id;
    known.name = name;
    return;
  }
  getState().macros.push({
    id: obj.id,
    kind: asAction ? 'action' : 'macro',
    playerId,
    charId,
    ref,
    name,
  });
}

/**
 * Creates or updates a macro (or token action) for a deck button.
 *
 * @param {object} msg Chat message.
 * @param {string} charId Character ID.
 * @param {string} ref "<entry id>:<button id>".
 * @param {string} kind "macro" or "action".
 * @returns {object|null} The macro or ability, or null when it was not made.
 */
export function createMacro(msg, charId, ref, kind) {
  const lang = getLang();
  const character = getObj('character', charId);
  const [entryId, buttonId = 'main'] = String(ref || '').split(':');
  const entry = character && getEntry(charId, entryId);
  const button = entry && entryButtons(charId, entry).find((b) => b.id === buttonId);
  if (!button) {
    whisperError(msg.playerid, t('errors.noEntry', lang), t('errors.noEntryHint', lang));
    return null;
  }
  const allowed =
    playerIsGM(msg.playerid) ||
    (getSettings().macroAccess === 'players' && controls(msg.playerid, character));
  if (!allowed) {
    whisperError(msg.playerid, t('errors.macroNotAllowed', lang));
    return null;
  }
  const label = entryLabel(charId, entry);
  const suffix = buttonId === 'main' ? '' : `-${button.label}`;
  const action = macroAction(button, character);
  const asAction = kind === 'action';
  const name = macroName(
    asAction ? `${label}${suffix}` : `${character.get('name')}-${label}${suffix}`
  );
  const macroRef = `${entryId}:${buttonId}`;
  const known = getState().macros.find(
    (m) =>
      m.charId === charId &&
      m.ref === macroRef &&
      m.kind === kind &&
      (asAction || m.playerId === msg.playerid)
  );
  const obj = writeMacro({ known, asAction, playerId: msg.playerid, charId, name, action });
  if (!obj) {
    whisperError(msg.playerid, t('errors.macroFailed', lang));
    return null;
  }
  rememberMacro({
    known,
    obj,
    asAction,
    playerId: msg.playerid,
    charId,
    ref: macroRef,
    name,
  });
  whisper(
    msg.playerid,
    SCRIPT_NAME,
    t(asAction ? 'messages.actionMade' : 'messages.macroMade', lang, {
      name: escapeForChat(name),
      character: escapeForChat(character.get('name')),
    })
  );
  return obj;
}

/**
 * Removes a macro ActionDeck made.
 *
 * @param {string} id Macro or ability ID.
 * @returns {boolean} True when it was known.
 */
export function removeMacro(id) {
  const macros = getState().macros;
  const index = macros.findIndex((m) => m.id === id);
  if (index < 0) {
    return false;
  }
  const [known] = macros.splice(index, 1);
  const obj = getObj(known.kind === 'action' ? 'ability' : 'macro', known.id);
  if (obj) {
    obj.remove();
  }
  return true;
}

/**
 * Removes the macros made for an entry.
 *
 * @param {string} charId Character ID.
 * @param {string} [entryId] Entry ID; every entry of the deck when omitted.
 * @returns {number} How many were removed.
 */
export function removeMacrosFor(charId, entryId) {
  const ids = getState()
    .macros.filter(
      (m) => m.charId === charId && (!entryId || String(m.ref).startsWith(`${entryId}:`))
    )
    .map((m) => m.id);
  ids.forEach(removeMacro);
  return ids.length;
}
