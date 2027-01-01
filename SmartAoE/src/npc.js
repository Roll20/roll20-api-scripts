// ————— PLAYER CHARACTERS AND NPCS —————
// With damage going to NPCs only, Apply all and --autoApply leave a player character's hit points alone.

import { readCharacterValue } from './parsing.js';
import { getConfig } from './state.js';

/**
 * Whether an AoE's damage goes to NPCs only: its own --damageTo, or else the setting.
 *
 * @param {object} link - The AoE link.
 * @returns {boolean} True when player characters keep their hit points until their own Apply button is clicked.
 */
export const damagesOnlyNpcs = ({ damageTo }) => (damageTo ?? getConfig().damageTo) === 'npcs';

/** A sheet value that says yes, as text: a ticked box is 1 on the D&D sheets and "on" on some others. */
const isTicked = (raw) => ['1', 'on', 'true', 'yes'].includes(raw.trim().toLowerCase());

/** Whether a player who is not a GM controls a character. */
const hasPlayer = (character) =>
  (character?.get('controlledby') || '')
    .split(',')
    .map((id) => id.trim())
    .some((id) => id === 'all' || (id !== '' && !playerIsGM(id)));

/**
 * Whether a character is a player character. Both D&D 5e sheets say so in "npc". The 2024 sheet says 0 for a monster
 * from the compendium until its sheet is first opened, but has its challenge rating by then, which player characters
 * never have. A sheet that says nothing either way is a player character's when a player controls it.
 *
 * @param {string} charID - Roll20 character ID.
 * @returns {Promise<boolean>} True for a player character.
 */
export const isPlayerCharacter = async function (charID) {
  const npc = await readCharacterValue(charID, 'npc');
  if (!npc || npc.raw.trim() === '') return hasPlayer(getObj('character', charID));
  if (isTicked(npc.raw)) return false;
  if (npc.attr) return true; //the 2014 sheet: a challenge rating may be left from when it was an NPC
  const rating = await readCharacterValue(charID, 'npc_challenge');
  return !rating || rating.raw.trim() === '';
};
