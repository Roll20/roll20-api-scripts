// Targets and outcomes: when a button asks for a target, ActionDeck compares
// the roll with the target's defence and says how it went, without showing
// the defence itself.
//
// A Mod cannot see a roll it sends until Roll20 has made it, so each card
// carries a tag. When the finished message comes back through chat, the tag
// says which target it was for.

import { buildLine, whisper } from './chat.js';
import { SCRIPT_NAME } from './constants.js';
import { packWord, t } from './i18n.js';
import { packFor } from './packs.js';
import { getAttr } from './sheet.js';
import { getLang, getSettings } from './state.js';
import { escapeForChat, shortId, toNumber } from './utils.js';

// The pair a tagged card carries. Roll templates ignore keys they do not know.
export const TAG_KEY = 'actiondeck';
const PENDING_MS = 60_000;
const pending = new Map();

/**
 * Remembers who a card is aimed at and returns the tag to put on the card.
 *
 * @param {object} o Options.
 * @param {string} o.charId The acting character.
 * @param {string} o.tokenId The targeted token.
 * @param {string} o.playerId Who pressed the button.
 * @returns {string} Tag, or an empty string when there is nothing to compare.
 */
export function tagFor({ charId, tokenId, playerId }) {
  const rule = packFor(charId).outcome;
  const token = tokenId ? getObj('graphic', tokenId) : null;
  if (!rule || !token || getSettings().outcomes === 'off') {
    return '';
  }
  const now = Date.now();
  for (const [key, item] of pending) {
    if (now - item.at > PENDING_MS) {
      pending.delete(key);
    }
  }
  const tag = shortId();
  pending.set(tag, { charId, tokenId, playerId, at: now });
  return tag;
}

/**
 * Works out how a roll went against a defence.
 *
 * @param {object} rule The pack's outcome rule.
 * @param {number} total The roll's total.
 * @param {number|null} natural The number on the die.
 * @param {number} defence The target's defence.
 * @returns {number} 0 for the worst result up to 3 for the best.
 */
export function degree(rule, total, natural, defence) {
  const margin = rule.critMargin ?? 10;
  let step = 1;
  if (total >= defence + margin) {
    step = 3;
  } else if (total >= defence) {
    step = 2;
  } else if (total <= defence - margin) {
    step = 0;
  }
  if (rule.natural && natural === (rule.dieSize ?? 20)) {
    step = Math.min(3, step + 1);
  } else if (rule.natural && natural === 1) {
    step = Math.max(0, step - 1);
  }
  return step;
}

/**
 * Looks at a chat message. When it is one of ActionDeck's tagged cards with
 * its roll made, says how the roll went against the target.
 *
 * @param {object} msg Chat message.
 * @returns {boolean} True when an outcome was posted.
 */
export function watchForOutcome(msg) {
  const content = String(msg.content || '');
  const tag = new RegExp(String.raw`\{\{${TAG_KEY}=(\w+)\}\}`).exec(content)?.[1];
  const item = tag && pending.get(tag);
  if (!item) {
    return false;
  }
  pending.delete(tag);
  const rule = packFor(item.charId).outcome;
  const token = getObj('graphic', item.tokenId);
  const index = new RegExp(String.raw`\{\{${rule.roll}=\$\[\[(\d+)\]\]`).exec(content)?.[1];
  const roll = index === undefined ? null : msg.inlinerolls?.[Number(index)];
  const targetChar = token?.get('represents');
  const defence = targetChar ? toNumber(getAttr(targetChar, rule.defence)) : null;
  if (!roll || defence === null) {
    return false;
  }
  const total = toNumber(roll.results?.total);
  const natural = toNumber(roll.results?.rolls?.[0]?.results?.[0]?.v);
  if (total === null) {
    return false;
  }
  const lang = getLang();
  const step = degree(rule, total, natural, defence);
  const text = t('messages.outcome', lang, {
    character: escapeForChat(getObj('character', item.charId)?.get('name') || '?'),
    target: escapeForChat(token.get('name') || getObj('character', targetChar)?.get('name') || '?'),
    result: escapeForChat(rule.labels?.[step] ? packWord(rule.labels[step], lang) : String(step)),
  });
  if (getSettings().outcomes === 'public') {
    sendChat(SCRIPT_NAME, buildLine(text));
  } else {
    whisper(null, SCRIPT_NAME, `<div>${text}</div>`);
    if (!playerIsGM(item.playerId)) {
      whisper(item.playerId, SCRIPT_NAME, `<div>${text}</div>`);
    }
  }
  return true;
}
