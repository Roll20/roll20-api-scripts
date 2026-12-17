// Copies of Condition Tracker's records for other Mods and for triggers.
//
// Active conditions are the rows of the Turn Tracker. Saved Effects are the
// lasting afflictions recorded outside combat. Both go through the same
// lifecycle (lifecycle.js), which hands other Mods and the GM's triggers a
// "lifecycle record": the fields the two have in common.

import { SAVED_SCOPE_CHARACTER } from './constants.js';
import { getGraphicToken, getPublicTokenName, toText } from './utils.js';

/**
 * Returns the character a token represents, or ''.
 *
 * @param {string} tokenId Roll20 graphic id.
 * @returns {string} Character id.
 */
export function characterOf(tokenId) {
  const token = getGraphicToken(tokenId);
  return token ? toText(token.get('represents')) : '';
}

/**
 * Fills in the character ids of a record made before 1.5.0, from its tokens
 * if they still exist. Records made since store them when they are built.
 *
 * @param {object} record Active condition.
 * @returns {object} The same record.
 */
export function fillCharacterIds(record) {
  for (const role of ['source', 'target', 'subject']) {
    const key = `${role}CharacterId`;
    if (!toText(record[key])) {
      const id = characterOf(record[`${role}TokenId`]);
      if (id) {
        record[key] = id;
      }
    }
  }
  return record;
}

/**
 * Drops the fields that are undefined, as a JSON copy would.
 *
 * @param {object} record Plain record.
 * @returns {object} Record without undefined fields.
 */
function withoutUndefined(record) {
  return Object.fromEntries(Object.entries(record).filter(([, value]) => value !== undefined));
}

/**
 * Returns a copy of an active condition that is safe to hand to another Mod.
 *
 * @param {object} c Active condition.
 * @returns {object} Plain copy.
 */
export function publicRecord(c) {
  return withoutUndefined({
    id: c.id,
    kind: 'condition',
    condition: c.condition,
    customText: c.customText || '',
    sourceTokenId: c.sourceTokenId,
    targetTokenId: c.targetTokenId,
    subjectTokenId: c.subjectTokenId || undefined,
    sourceCharacterId: c.sourceCharacterId || characterOf(c.sourceTokenId),
    targetCharacterId: c.targetCharacterId || characterOf(c.targetTokenId),
    subjectCharacterId: c.subjectCharacterId || characterOf(c.subjectTokenId) || undefined,
    sourceName: c.sourceName,
    targetName: c.targetName,
    displayText: c.displayText,
    marker: c.marker || '',
    duration: c.duration ? { ...c.duration } : undefined,
    level: c.level || undefined,
    savedEffectId: c.savedEffectId || undefined,
    reference: c.reference || '',
    origin: c.origin || '',
    createdAt: c.createdAt,
  });
}

/**
 * Returns a copy of a Saved Effect that is safe to hand to another Mod.
 *
 * @param {object} e Saved Effect.
 * @returns {object} Plain copy.
 */
export function publicSaved(e) {
  return withoutUndefined({
    id: e.id,
    kind: 'saved',
    condition: e.condition,
    customText: e.other || '',
    scope: e.scope,
    visibility: e.visibility,
    targetTokenId: e.targetTokenId,
    targetCharacterId: e.targetCharacterId,
    sourceTokenId: e.sourceTokenId,
    sourceCharacterId: e.sourceCharacterId,
    gmLabel: e.gmLabel,
    publicLabel: e.publicLabel,
    summary: e.summary || '',
    recovery: e.recovery || '',
    level: e.level || 0,
    showInCombat: Boolean(e.showInCombat),
    showMarkerOutside: Boolean(e.showMarkerOutside),
    marker: e.marker || '',
    reference: e.reference || '',
    origin: e.origin || '',
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  });
}

/**
 * Returns every token that represents a character, on any page.
 *
 * @param {string} characterId Roll20 character id.
 * @returns {Graphic[]} Tokens.
 */
export function characterTokens(characterId) {
  if (!characterId) return [];
  return findObjs({ _type: 'graphic', _subtype: 'token', represents: characterId }) || [];
}

/**
 * Finds the token a character-scoped effect is best shown on: a token of the
 * character on the players' page, else any token of it, else the one stored.
 *
 * @param {object} effect Saved Effect.
 * @returns {string} Token id, or '' when the character has no token.
 */
export function savedEffectTokenId(effect) {
  if (effect.scope !== SAVED_SCOPE_CHARACTER || !effect.targetCharacterId) {
    return getGraphicToken(effect.targetTokenId) ? effect.targetTokenId : '';
  }
  const tokens = characterTokens(effect.targetCharacterId);
  const pageId = toText(Campaign().get('playerpageid'));
  const onPage = tokens.find((t) => toText(t.get('_pageid')) === pageId);
  if (onPage) return onPage.id;
  if (getGraphicToken(effect.targetTokenId)) return effect.targetTokenId;
  return tokens[0]?.id || '';
}

/**
 * Returns a character's name.
 *
 * @param {string} characterId Roll20 character id.
 * @returns {string} Name, or ''.
 */
function characterName(characterId) {
  return toText(characterId && getObj('character', characterId)?.get('name'));
}

/**
 * Turns a Saved Effect into a lifecycle record, the shape triggers and
 * observers read for both kinds.
 *
 * @param {object} effect Saved Effect.
 * @returns {object} Lifecycle record.
 */
export function savedToRecord(effect) {
  const tokenId = savedEffectTokenId(effect);
  const token = getGraphicToken(tokenId);
  const source = getGraphicToken(effect.sourceTokenId);
  return {
    id: effect.id,
    kind: 'saved',
    savedEffectId: effect.id,
    scope: effect.scope,
    condition: effect.condition,
    customText: effect.other || '',
    targetTokenId: tokenId,
    targetCharacterId: effect.targetCharacterId || '',
    sourceTokenId: effect.sourceTokenId || '',
    sourceCharacterId: effect.sourceCharacterId || '',
    subjectTokenId: effect.subjectTokenId || '',
    subjectCharacterId: '',
    targetName: token ? getPublicTokenName(token) : characterName(effect.targetCharacterId),
    sourceName: source ? getPublicTokenName(source) : '',
    subjectName: '',
    level: effect.level || 0,
    duration: effect.duration,
    reference: effect.reference || '',
    origin: effect.origin || '',
    effect,
  };
}
