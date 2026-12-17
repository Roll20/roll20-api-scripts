// Who bleeds, and in what colour: the GM's setting for the whole game, a
// stored rule per character (or per token with no character), and 0.8's words
// in a token's GM notes.

import { COLOUR_NAMES } from './constants.js';
import { getRule, getSettings } from './state.js';
import { parseColour, readNotes, toText } from './utils.js';

/**
 * Returns the ID rules are stored against: the token's character, or the
 * token itself when it represents none. Every copy of a monster then follows
 * one rule.
 *
 * @param {object} token Roll20 graphic.
 * @returns {string} Character or token ID.
 */
export function ruleKey(token) {
  return toText(token.get('represents')) || token.id;
}

/**
 * Lists the players who control a token: its character's controllers when it
 * represents one, else the token's own.
 *
 * @param {object} token Roll20 graphic.
 * @returns {string[]} Player IDs, or 'all'.
 */
function controllers(token) {
  const characterId = toText(token.get('represents'));
  const character = characterId ? getObj('character', characterId) : null;
  const raw = character ? character.get('controlledby') : token.get('controlledby');
  return toText(raw)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Says whether a token belongs to a player: a player (not a GM) controls it
 * or its character, or everyone does.
 *
 * @param {object} token Roll20 graphic.
 * @returns {boolean} True for a player's token.
 */
export function isPlayerToken(token) {
  return controllers(token).some((id) => id === 'all' || !playerIsGM(id));
}

/**
 * Says whether a token bleeds.
 *
 * @param {object} token Roll20 graphic.
 * @returns {boolean} True when it does.
 */
export function bleeds(token) {
  const rule = getRule(ruleKey(token));
  if (rule?.bleed === false) {
    return false;
  }
  if (/\bnoblood\b/i.test(readNotes(token))) {
    return false;
  }
  switch (getSettings().bleeders) {
    case 'players':
      return isPlayerToken(token);
    case 'npcs':
      return !isPlayerToken(token);
    case 'selected':
      return rule?.bleed === true;
    default:
      return true;
  }
}

/**
 * Returns a token's blood colour: its stored rule, then `bloodcolor_<name>`
 * in its GM notes (0.8's way), then the game's default.
 *
 * @param {object} token Roll20 graphic.
 * @returns {string} Colour name or #rrggbb.
 */
export function colourFor(token) {
  const rule = getRule(ruleKey(token));
  if (rule?.colour) {
    return rule.colour;
  }
  const m = /\bbloodcolou?r_(#?\w+)/i.exec(readNotes(token));
  const noted = m ? parseColour(m[1]) : null;
  if (noted && (Object.hasOwn(COLOUR_NAMES, noted) || m[1].startsWith('#'))) {
    return noted;
  }
  return getSettings().colour;
}
