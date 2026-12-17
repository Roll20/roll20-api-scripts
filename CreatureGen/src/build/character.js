// Making and rebuilding a creature's journal: the character, its attributes,
// its abilities, its notes, and the sheet profile's attributes.

import { ATTR_DATA, ATTR_MARK } from '../constants.js';
import { rollHitPoints } from '../dice.js';
import { escapeHtml, isRecord, readField, toText } from '../utils.js';
import { fieldValue } from './fields.js';
import { abilityPlan, attributePlan, isLegacyAbility } from './plan.js';

/**
 * Sets an attribute on a character, making it when missing.
 *
 * @param {string} charId Character ID.
 * @param {string} name Attribute name.
 * @param {string|number|undefined} current Current value, left alone when undefined.
 * @param {string|number} [max] Maximum, left alone when undefined.
 * @returns {object} The attribute.
 */
export function setAttribute(charId, name, current, max) {
  const [found] = findObjs({ _type: 'attribute', _characterid: charId, name });
  const values = {};
  if (current !== undefined) {
    values.current = current ?? '';
  }
  if (max !== undefined) {
    values.max = max ?? '';
  }
  if (found) {
    found.set(values);
    return found;
  }
  return createObj('attribute', { characterid: charId, name, current: '', ...values });
}

/**
 * Reads the creature stored on a character by CreatureGen 2.
 *
 * @param {string} charId Character ID.
 * @returns {object|null} Parsed creature, or null when the character has none.
 */
export function storedCreature(charId) {
  const [attr] = findObjs({ _type: 'attribute', _characterid: charId, name: ATTR_DATA });
  if (!attr) {
    return null;
  }
  try {
    const creature = JSON.parse(toText(attr.get('current')));
    return isRecord(creature) && creature.name !== undefined ? creature : null;
  } catch {
    return null;
  }
}

/**
 * Says whether CreatureGen (any version) made a character.
 *
 * @param {string} charId Character ID.
 * @returns {boolean} True when it did.
 */
export function isCreatureGenCharacter(charId) {
  return findObjs({ _type: 'attribute', _characterid: charId, name: ATTR_MARK }).length > 0;
}

/**
 * Turns statblock text into HTML for the GM notes, one paragraph per line.
 *
 * @param {string[]} lines Statblock lines.
 * @returns {string} HTML.
 */
export function statblockHtml(lines) {
  return lines.map((l) => `<p>${escapeHtml(l)}</p>`).join('');
}

/**
 * Builds the bio: the flavour text and the statblock's source.
 *
 * @param {object} creature Parsed creature.
 * @returns {string} HTML.
 */
export function bioHtml(creature) {
  const parts = [];
  if (creature.flavour) {
    parts.push(`<p><em>${escapeHtml(creature.flavour)}</em></p>`);
  }
  const line = [creature.alignment, creature.size, creature.type].filter(Boolean).join(' ');
  if (line) {
    parts.push(`<p>${escapeHtml(line)}</p>`);
  }
  if (creature.source) {
    parts.push(`<p>${escapeHtml(creature.source)}</p>`);
  }
  return parts.join('');
}

/**
 * Works out the hit points a new creature gets.
 *
 * @param {object} creature Parsed creature.
 * @param {object} settings Mod settings.
 * @returns {number|null} Hit points.
 */
export function hitPointsFor(creature, settings) {
  if (settings.hitPoints === 'roll') {
    const rolled = rollHitPoints(creature);
    if (rolled !== null) {
      return rolled;
    }
  }
  return creature.hp.hp;
}

/**
 * Writes the attributes, abilities and profile fields onto a character,
 * removing the abilities this Mod made before (its own, listed in the old
 * data, or 1.32's by name). Abilities the GM added are kept.
 *
 * @param {object} character Roll20 character.
 * @param {object} creature Parsed creature.
 * @param {{hp: number|null, lang: string, profile: object[]}} options Hit points, ability-name locale and profile mapping.
 * @returns {{abilities: string[]}} The names of the abilities made.
 */
export function fillCharacter(character, creature, { hp, lang, profile = [] }) {
  const charId = character.id;
  const old = storedCreature(charId);
  const oldNames = new Set(Array.isArray(old?.meta?.abilities) ? old.meta.abilities : []);
  const legacy = !old && isCreatureGenCharacter(charId);
  for (const ability of findObjs({ _type: 'ability', _characterid: charId })) {
    const name = toText(ability.get('name'));
    if (oldNames.has(name) || (legacy && isLegacyAbility(name))) {
      ability.remove();
    }
  }
  const abilities = abilityPlan(creature, charId, lang);
  const stored = { ...creature, meta: { abilities: abilities.map((a) => a.name) } };
  for (const attr of attributePlan(stored, hp ?? '')) {
    setAttribute(charId, attr.name, attr.current, attr.max);
  }
  for (const ability of abilities) {
    createObj('ability', { characterid: charId, ...ability });
  }
  for (const mapping of profile) {
    writeMapping(charId, creature, mapping, hp);
  }
  return { abilities: abilities.map((a) => a.name) };
}

/**
 * Writes one sheet template mapping onto a character.
 *
 * @param {string} charId Character ID.
 * @param {object} creature Parsed creature.
 * @param {{field: string, attribute: string, max: boolean, value?: string}} mapping Mapping.
 * @param {number|null} hp Hit points chosen for the import.
 * @returns {void}
 */
function writeMapping(charId, creature, { field, attribute, max, value: fixed }, hp) {
  let value = fixed;
  if (value === undefined) {
    value = field === 'hp' && hp !== null ? hp : fieldValue(creature, field);
  }
  if (value === undefined) {
    // A skill the creature does not have: clear it if an earlier import
    // wrote it, otherwise leave the sheet's attribute alone.
    if (!findObjs({ _type: 'attribute', _characterid: charId, name: attribute }).length) {
      return;
    }
    value = '';
  }
  // Sheets keep text: the Pathfinder Community sheet's Parse stops at a
  // number where it expects text (fort_compendium 11, not "11").
  value = String(value ?? '');
  if (max) {
    setAttribute(charId, attribute, undefined, value);
  } else {
    setAttribute(charId, attribute, value);
  }
}

/**
 * Makes a new character for a creature.
 *
 * @param {object} creature Parsed creature.
 * @param {string[]} lines The statblock's lines, kept in the GM notes for --update.
 * @param {{name?: string, playerId?: string, avatar?: string, hp: number|null, lang: string, profile: object[]}} options Options.
 * @returns {object} Roll20 character.
 */
export function createCharacter(creature, lines, options) {
  const named = { ...creature, name: options.name || creature.name };
  const character = createObj('character', {
    name: named.name,
    inplayerjournals: options.playerId || '',
    controlledby: options.playerId || '',
    ...(options.avatar ? { avatar: options.avatar } : {}),
  });
  character.set('gmnotes', statblockHtml(lines));
  character.set('bio', bioHtml(named));
  fillCharacter(character, named, options);
  return character;
}

/**
 * Reads the statblock kept in a character's GM notes.
 *
 * @param {object} character Roll20 character.
 * @returns {Promise<string>} The notes.
 */
export function characterStatblock(character) {
  return readField(character, 'gmnotes');
}
