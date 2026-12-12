// What happens when a deck button is pressed: post a card, use ammunition,
// change a counter.

import { buildButton, whisper, whisperError, whisperWarning } from './chat.js';
import { ENTRY_KIND, ENTRY_MODE, SCRIPT_NAME } from './constants.js';
import { entryButtons, entryLabel, isStale, packButtons, resourceValue, rollName } from './deck.js';
import { packWord, t } from './i18n.js';
import { buildCard, whisperPrefix } from './layout.js';
import { TAG_KEY, tagFor } from './outcome.js';
import { packFor } from './packs.js';
import { drawDeck } from './render.js';
import { controls, getAttr, setAttr } from './sheet.js';
import { getEntry, getLang, getSettings } from './state.js';
import { escapeForChat, toNumber, toText } from './utils.js';

/**
 * Finds the character and entry a button refers to, and checks the presser
 * may act for the character. Whispers the reason when it cannot go ahead.
 *
 * @param {object} msg Chat message.
 * @param {string} charId Character ID.
 * @param {string} entryId Entry ID.
 * @returns {{character: object, entry: object}|null} Parts, or null.
 */
function locate(msg, charId, entryId) {
  const lang = getLang();
  const character = getObj('character', charId);
  const entry = character && getEntry(charId, entryId);
  if (!entry) {
    whisperError(msg.playerid, t('errors.noEntry', lang), t('errors.noEntryHint', lang));
    return null;
  }
  if (!controls(msg.playerid, character)) {
    whisperError(msg.playerid, t('errors.notYours', lang, { character: character.get('name') }));
    return null;
  }
  return { character, entry };
}

/**
 * Takes one from an entry's ammunition and tells the presser what is left.
 *
 * @param {object} msg Chat message.
 * @param {string} charId Character ID.
 * @param {object} entry Row entry.
 * @returns {void}
 */
function useAmmo(msg, charId, entry) {
  if (!entry.ammoAttr) {
    return;
  }
  const lang = getLang();
  const have = toNumber(getAttr(charId, entry.ammoAttr)) ?? 0;
  const item = escapeForChat(entry.ammoLabel || '?');
  if (have <= 0) {
    whisperWarning(msg.playerid, t('messages.ammoNone', lang, { item: entry.ammoLabel || '?' }));
    return;
  }
  setAttr(charId, entry.ammoAttr, have - 1);
  whisper(msg.playerid, SCRIPT_NAME, t('messages.ammoUsed', lang, { item, left: have - 1 }));
}

/**
 * Runs a row or check entry: posts its card and uses its ammunition.
 *
 * @param {object} msg Chat message.
 * @param {string} charId Character ID.
 * @param {string} entryId Entry ID.
 * @param {string} [buttonId] Which of the entry's buttons; the main one when omitted.
 * @param {Record<string, string>} [answers] Prompt answers by key.
 * @param {string} [targetId] Token the player picked as the target.
 * @returns {boolean} True when a card was posted.
 */
export function useEntry(msg, charId, entryId, buttonId, answers = {}, targetId = '') {
  const found = locate(msg, charId, entryId);
  if (!found) {
    return false;
  }
  const { entry } = found;
  const lang = getLang();
  const rolls = entry.kind === ENTRY_KIND.ROW || entry.kind === ENTRY_KIND.CHECK;
  if (!rolls || isStale(charId, entry)) {
    whisperError(
      msg.playerid,
      t('errors.stale', lang, { name: packWord(entryLabel(charId, entry), lang) })
    );
    return false;
  }
  const pack = packFor(charId);
  const wanted = buttonId || 'main';
  const button = packButtons(charId, entry, pack).find((b) => b.id === wanted);
  if (!button) {
    whisperError(msg.playerid, t('errors.noEntry', lang), t('errors.noEntryHint', lang));
    return false;
  }
  if (entry.mode === ENTRY_MODE.SHEET || button.sheet) {
    // A Mod cannot fire a sheet roll, so the presser gets the button for it.
    const link = entryButtons(charId, entry).find((b) => b.id === wanted);
    whisper(
      msg.playerid,
      packWord(entryLabel(charId, entry), lang),
      `<a href="${escapeForChat(link.command)}">${escapeForChat(packWord(link.label, lang))}</a>`
    );
    return false;
  }
  const card = buildCard({
    pack,
    charId,
    section: entry.section || '',
    rowId: entry.rowId || '',
    roll: rollName(charId, pack, button),
    answers,
  });
  if (!card.text) {
    whisperError(msg.playerid, t('errors.noLayout', lang));
    return false;
  }
  const speaker =
    getSettings().speakAs === 'player' && getObj('player', msg.playerid)
      ? `player|${msg.playerid}`
      : `character|${charId}`;
  const prefix = whisperPrefix(pack, charId);
  const tag =
    entry.target && !button.free && targetId
      ? tagFor({ charId, tokenId: targetId, playerId: msg.playerid })
      : '';
  const tagText = tag ? ` {{${TAG_KEY}=${tag}}}` : '';
  sendChat(speaker, `${prefix}${card.text}${tagText}`);
  if (prefix && !playerIsGM(msg.playerid)) {
    whisper(msg.playerid, SCRIPT_NAME, t('messages.sentToGm', lang));
  }
  // Buttons marked free (damage on its own) use nothing up.
  if (entry.ammoAttr && !button.free) {
    useAmmo(msg, charId, entry);
    drawDeck(charId);
  }
  return true;
}

/**
 * Changes a counter: "+1", "-1" or "=3".
 *
 * @param {object} msg Chat message.
 * @param {string} charId Character ID.
 * @param {string} entryId Entry ID.
 * @param {string} by Change.
 * @returns {number|null} The new value, or null when nothing changed.
 */
export function adjustEntry(msg, charId, entryId, by) {
  const found = locate(msg, charId, entryId);
  if (!found) {
    return null;
  }
  const { entry } = found;
  const lang = getLang();
  const text = toText(by);
  const amount = toNumber(text.replace(/^=/, ''));
  if (entry.kind !== ENTRY_KIND.RESOURCE || amount === null) {
    whisperError(msg.playerid, t('errors.badAdjust', lang));
    return null;
  }
  const { value, min, max } = resourceValue(charId, entry);
  let next = text.startsWith('=') ? amount : value + amount;
  if (min !== null) {
    next = Math.max(min, next);
  }
  if (max !== null) {
    next = Math.min(max, next);
  }
  const name = packWord(entryLabel(charId, entry), lang);
  if (next === value) {
    whisperWarning(msg.playerid, t('messages.atLimit', lang, { name, value }));
    return null;
  }
  setAttr(charId, entry.attr, next);
  drawDeck(charId);
  whisper(
    msg.playerid,
    SCRIPT_NAME,
    t('messages.adjusted', lang, {
      name: escapeForChat(name),
      value: max === null ? next : `${next} / ${max}`,
    })
  );
  return next;
}

/**
 * Builds a chat button that runs a deck button.
 *
 * @param {{label: string, command: string}} button Deck button.
 * @returns {string} HTML anchor.
 */
export function chatButton(button) {
  return buildButton(button.label, button.command);
}
