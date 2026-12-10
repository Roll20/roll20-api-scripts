// What a creature's journal holds: its CGen_ attributes and its abilities.
// Pure: nothing here touches Roll20, so the tests can check it directly.

import { ATTR_DATA, ATTR_MARK, COMMAND } from '../constants.js';
import { t } from '../i18n.js';
import { signed } from '../utils.js';
import { fieldValue } from './fields.js';

/**
 * Lists the CGen_ attributes for a creature. The names are 1.32's, so macros
 * written against them keep working; bonuses are written with their sign
 * ("+3") as 1.32 wrote them.
 *
 * @param {object} creature Parsed creature.
 * @param {number} hp Hit points to give it (average or rolled).
 * @returns {{name: string, current: string|number, max?: string|number}[]} Attributes.
 */
export function attributePlan(creature, hp) {
  const f = (field) => fieldValue(creature, field);
  const both = (name, value) => ({ name, current: value, max: value });
  return [
    { name: ATTR_MARK, current: 'true' },
    { name: 'CGen_name', current: f('name') },
    { name: 'CGen_CR', current: f('cr') },
    { name: 'CGen_xp', current: f('xp') },
    both('CGen_Size', f('size')),
    { name: 'CGen_Type', current: f('type') },
    { name: 'CGen_Alignment', current: f('alignment') },
    both('CGen_Init', signed(f('init'))),
    { name: 'CGen_Perception', current: signed(Number(f('perception')) || 0) },
    both('CGen_Str', f('str')),
    both('CGen_Dex', f('dex')),
    both('CGen_Con', f('con')),
    both('CGen_Int', f('int')),
    both('CGen_Wis', f('wis')),
    both('CGen_Cha', f('cha')),
    both('CGen_Base Atk', signed(f('bab'))),
    both('CGen_CMB', signed(f('cmb'))),
    both('CGen_CMD', f('cmd')),
    both('CGen_AC', f('ac')),
    both('CGen_touch', f('touch')),
    both('CGen_flat-footed', f('flatFooted')),
    both('CGen_hp', hp),
    both('CGen_Fort', signed(f('fort'))),
    both('CGen_Ref', signed(f('ref'))),
    both('CGen_Will', signed(f('will'))),
    { name: 'CGen_Speed', current: f('speed') },
    { name: 'CGen_SR', current: f('sr') },
    { name: 'CGen_DR', current: f('dr') },
    { name: ATTR_DATA, current: JSON.stringify(creature) },
  ];
}

/**
 * Lists the abilities for a creature. Each is a short Mod command naming the
 * character by its ID, so renaming the journal breaks nothing (1.32's
 * abilities called each other by name).
 *
 * @param {object} creature Parsed creature.
 * @param {string} charId Character ID.
 * @param {string} lang Locale for the ability names.
 * @returns {{name: string, action: string, istokenaction: boolean}[]} Abilities.
 */
export function abilityPlan(creature, charId, lang) {
  const act = (what) => `${COMMAND} act ${charId} ${what}`;
  const list = [
    { key: 'init', what: 'init' },
    { key: 'fort', what: 'save fort' },
    { key: 'ref', what: 'save ref' },
    { key: 'will', what: 'save will' },
  ];
  if (creature.melee.length || creature.ranged.length) {
    list.push({ key: 'attacks', what: 'attacks' });
  }
  list.push({ key: 'skills', what: 'skills' });
  if (creature.spellBlocks.length) {
    list.push({ key: 'spells', what: 'spells' });
  }
  if (
    creature.specialAbilities.length ||
    creature.specialAttacks.length ||
    creature.defensive.abilities.length ||
    creature.sq.length
  ) {
    list.push({ key: 'specials', what: 'specials' });
  }
  list.push({ key: 'statblock', what: 'statblock' });
  if (creature.flavour) {
    list.push({ key: 'describe', what: 'describe' });
  }
  return list.map(({ key, what }) => ({
    name: t(`abilities.${key}`, lang),
    action: act(what),
    istokenaction: true,
  }));
}

// Ability names 1.32 made. --update removes these from an old journal before
// adding the new abilities. Names a GM gave their own abilities are unlikely
// to match these.
const LEGACY_ABILITY = [
  /^(?:INIT|F|R|W|ATK|RNG|CMB|CL|Attacks|Skills|Feats|SQ|Defenses|Abilities|Specials|Items|Gear|Tactics)$/,
  /^(?:ATK(?:\[[A-Z]\])?|RNG(?:\[[A-Z]\])?|SK|SP|SA|Gear|Tactics)[-_]/,
];

/**
 * Says whether an ability name is one 1.32 made.
 *
 * @param {string} name Ability name.
 * @returns {boolean} True for a 1.32 ability.
 */
export function isLegacyAbility(name) {
  return LEGACY_ABILITY.some((re) => re.test(name));
}
