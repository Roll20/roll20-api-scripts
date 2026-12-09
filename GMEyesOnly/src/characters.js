// Characters and tokens: who controls them, who counts as a player
// character, and turning selected tokens or IDs into roll targets.

import { API_PLAYER_ID } from './constants.js';
import { findAttribute, readStore } from './sheet.js';
import { isToken, splitList, tokenName, toText } from './utils.js';

/**
 * Returns the player IDs in a controlledby list ("all" stays as "all").
 *
 * @param {*} raw controlledby value.
 * @returns {string[]} Player IDs.
 */
export function controllerList(raw) {
  return splitList(raw);
}

/**
 * Returns the players (not GMs) who control a character.
 *
 * @param {object} character Roll20 character.
 * @returns {string[]} Player IDs; "all" when everyone does.
 */
export function characterPlayers(character) {
  return controllerList(character?.get('controlledby')).filter(
    (id) => id === 'all' || !playerIsGM(id)
  );
}

/**
 * Says whether a character's D&D sheet calls it a player character: the 2024
 * sheet's layout is not a stat block, or the 2014 sheet's npc box is not
 * ticked. Sheets that say nothing either way give false.
 *
 * @param {object} character Roll20 character.
 * @returns {boolean} True when the sheet says PC.
 */
export function sheetSaysPc(character) {
  if (!character) {
    return false;
  }
  const store = readStore(character.id);
  if (store) {
    return store.settings?.layoutState !== 'Stat Block';
  }
  const npc = findAttribute(character.id, 'npc');
  return Boolean(npc) && toText(npc.get('current')) !== '1';
}

/**
 * Says whether a character is a player character: a player who is not a GM
 * controls it, or its sheet says so (as DeathTracker's "players or sheet").
 *
 * @param {object} character Roll20 character.
 * @returns {boolean} True for PCs.
 */
export function isPlayerCharacter(character) {
  return characterPlayers(character).length > 0 || sheetSaysPc(character);
}

/**
 * Says whether a player may roll for a character.
 *
 * @param {object} character Roll20 character.
 * @param {string} playerId Player ID.
 * @returns {boolean} True for the GM, Mods, and the character's players.
 */
export function canRollFor(character, playerId) {
  if (playerId === API_PLAYER_ID || playerIsGM(playerId)) {
    return true;
  }
  const list = controllerList(character?.get('controlledby'));
  return list.includes('all') || list.includes(playerId);
}

/**
 * Returns the characters a player controls, by name.
 *
 * @param {string} playerId Player ID.
 * @returns {object[]} Roll20 characters.
 */
export function controlledCharacters(playerId) {
  return findObjs({ _type: 'character' })
    .filter((c) => !c.get('archived') && canRollFor(c, playerId) && !playerIsGM(playerId))
    .sort((a, b) => toText(a.get('name')).localeCompare(toText(b.get('name'))));
}

/**
 * Returns every player character, by name.
 *
 * @returns {object[]} Roll20 characters.
 */
export function playerCharacters() {
  return findObjs({ _type: 'character' })
    .filter((c) => !c.get('archived') && isPlayerCharacter(c))
    .sort((a, b) => toText(a.get('name')).localeCompare(toText(b.get('name'))));
}

/**
 * Returns the player ribbon's page ID.
 *
 * @returns {string} Page ID.
 */
export function playerPageId() {
  return toText(Campaign().get('playerpageid'));
}

/**
 * Finds a character's token on a page (or any page).
 *
 * @param {string} charId Character ID.
 * @param {string} [pageId] Page to prefer.
 * @returns {object|null} Roll20 graphic.
 */
export function tokenFor(charId, pageId) {
  const tokens = findObjs({ _type: 'graphic', _subtype: 'token', represents: charId });
  return tokens.find((t) => t.get('_pageid') === pageId) || tokens[0] || null;
}

/**
 * A roll target: a token and its character, or a character alone.
 *
 * @typedef {{charId: string, tokenId: string, name: string, character: object|null, token: object|null}} Target
 */

/**
 * Makes a target from a token.
 *
 * @param {object} token Roll20 graphic.
 * @returns {Target} Target.
 */
export function targetFromToken(token) {
  const character = getObj('character', toText(token.get('represents')));
  return {
    charId: character ? character.id : '',
    tokenId: token.id,
    name: tokenName(token) || toText(character?.get('name')),
    character: character || null,
    token,
  };
}

/**
 * Makes a target from a character, with its token on the players' page.
 *
 * @param {object} character Roll20 character.
 * @returns {Target} Target.
 */
export function targetFromCharacter(character) {
  const token = tokenFor(character.id, playerPageId());
  return {
    charId: character.id,
    tokenId: token ? token.id : '',
    name: toText(character.get('name')),
    character,
    token,
  };
}

/**
 * Turns IDs (tokens or characters) into targets.
 *
 * @param {string[]} ids Token or character IDs.
 * @returns {Target[]} Targets, in order, without repeats.
 */
export function targetsFromIds(ids) {
  const out = [];
  const seen = new Set();
  for (const id of ids) {
    const token = getObj('graphic', id);
    let target = null;
    if (isToken(token)) {
      target = targetFromToken(token);
    } else {
      const character = getObj('character', id);
      target = character ? targetFromCharacter(character) : null;
    }
    const key = target ? target.tokenId || target.charId : '';
    if (target && !seen.has(key)) {
      seen.add(key);
      out.push(target);
    }
  }
  return out;
}

/**
 * Returns the targets of a chat message's selected tokens.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {Target[]} Targets.
 */
export function selectedTargets(msg) {
  return targetsFromIds((msg.selected || []).map((s) => s._id));
}
