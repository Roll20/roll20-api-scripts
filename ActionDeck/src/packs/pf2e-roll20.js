// Pack: Pathfinder Second Edition by Roll20 (the legacy sheet).
//
// A pack is data only. Each button names one of the sheet's own rolls; the
// text of those rolls is in pf2e-roll20.rolls.js. ActionDeck resolves that
// text the way the sheet does, so its cards match the sheet's.

import defaults from './pf2e-roll20.defaults.js';
import rolls from './pf2e-roll20.rolls.js';

const STRIKE_BUTTONS = [
  { id: 'main', label: 'Strike', roll: 'ATTACK-DAMAGE', npcRoll: 'ATTACK-DAMAGE-NPC' },
  { id: '2', label: '#2', roll: 'ATTACK-DAMAGE2', npcRoll: 'ATTACK-DAMAGE-NPC2' },
  { id: '3', label: '#3', roll: 'ATTACK-DAMAGE3', npcRoll: 'ATTACK-DAMAGE-NPC3' },
  // `free` buttons use no ammunition.
  { id: 'dmg', label: 'Dmg', roll: 'DAMAGE', npcRoll: 'DAMAGE-NPC', free: true },
  // A sheet button: it always fires the sheet's own roll.
  {
    id: 'crit',
    label: 'Crit',
    roll: 'CRITICAL_DAMAGE',
    npcRoll: 'CRITICAL_DAMAGE_NPC',
    sheet: true,
  },
];

// `when` names a row field; the button is shown only when that field is set.
const SPELL_BUTTONS = [
  { id: 'main', label: 'Cast', roll: 'spellroll', npcRoll: 'npcspellroll' },
  { id: '2', label: '#2', roll: 'spellroll2', npcRoll: 'npcspellroll2', when: 'attack_checkbox' },
  { id: '3', label: '#3', roll: 'spellroll3', npcRoll: 'npcspellroll3', when: 'attack_checkbox' },
  { id: 'dmg', label: 'Dmg', roll: 'DAMAGE', when: 'damage_checkbox', free: true },
  { id: 'crit', label: 'Crit', roll: 'CRITICAL_DAMAGE', sheet: true, when: 'damage_checkbox' },
];

const skill = (label) => ({ label, group: 'Skills' });
const ability = (label) => ({ label, group: 'Abilities' });
const save = (label) => ({ label, group: 'Saves' });

export default {
  id: 'pf2e-roll20',
  name: 'Pathfinder Second Edition by Roll20',
  // A character is on this sheet when it has any of these attributes.
  detect: ['text_ability_modifier', 'roll_option_critical_damage'],
  // Holds "/w gm" when the sheet is set to whisper rolls to the GM.
  whisperAttr: 'whispertype',
  // A character is an NPC, with its own roll buttons, when this attribute has this value.
  npc: { attr: 'sheet_type', value: 'npc' },
  rolls,
  // Starting values of row fields, by section.
  defaults,
  sections: {
    'melee-strikes': {
      label: 'Melee strikes',
      group: 'Strikes',
      nameField: 'weapon',
      buttons: STRIKE_BUTTONS,
      scan: true,
      targets: true,
    },
    'ranged-strikes': {
      label: 'Ranged strikes',
      group: 'Strikes',
      nameField: 'weapon',
      buttons: STRIKE_BUTTONS,
      scan: true,
      ammo: true,
      targets: true,
    },
    cantrip: {
      label: 'Cantrips',
      group: 'Cantrips',
      nameField: 'name',
      buttons: SPELL_BUTTONS,
    },
    normalspells: {
      label: 'Spells',
      group: 'Spells',
      nameField: 'name',
      buttons: SPELL_BUTTONS,
    },
    spellfocus: {
      label: 'Focus spells',
      group: 'Focus spells',
      nameField: 'name',
      buttons: SPELL_BUTTONS,
    },
    bombs: {
      label: 'Bombs',
      group: 'Alchemy',
      nameField: 'name',
      quantityField: 'quantity',
      buttons: [
        { id: 'main', label: 'Throw', roll: 'bombroll' },
        { id: '2', label: '#2', roll: 'bombroll2' },
        { id: '3', label: '#3', roll: 'bombroll3' },
      ],
    },
    elixirs: {
      label: 'Elixirs',
      group: 'Alchemy',
      nameField: 'name',
      quantityField: 'quantity',
      buttons: [{ id: 'main', label: 'Drink', roll: 'elixirroll' }],
    },
    poisons: {
      label: 'Poisons',
      group: 'Alchemy',
      nameField: 'name',
      quantityField: 'quantity',
      buttons: [{ id: 'main', label: 'Use', roll: 'poisonroll' }],
    },
    actions: {
      label: 'Actions',
      group: 'Actions',
      nameField: 'name',
      buttons: [{ id: 'main', label: 'Use', roll: 'action' }],
    },
    lore: {
      label: 'Lore skills',
      group: 'Skills',
      nameField: 'lore_name',
      buttons: [{ id: 'main', label: 'Roll', roll: 'LORE' }],
    },
    'items-readied': {
      label: 'Readied items',
      group: 'Items',
      nameField: 'readied_item',
      quantityField: 'readied_quantity',
      buttons: [{ id: 'main', label: 'Show', roll: 'action' }],
    },
  },
  // Rolls that belong to the character as a whole. The key is the roll's name.
  checks: {
    PERCEPTION: { label: 'Perception', group: 'Checks' },
    // Adds the selected token to the turn order, which only the sheet's own roll can do.
    INITIATIVE: { label: 'Initiative', group: 'Checks', sheet: true },
    FORT: save('Fortitude'),
    REF: save('Reflex'),
    WILL: save('Will'),
    ACROBATICS: skill('Acrobatics'),
    ARCANA: skill('Arcana'),
    ATHLETICS: skill('Athletics'),
    CRAFTING: skill('Crafting'),
    DECEPTION: skill('Deception'),
    DIPLOMACY: skill('Diplomacy'),
    INTIMIDATION: skill('Intimidation'),
    MEDICINE: skill('Medicine'),
    NATURE: skill('Nature'),
    OCCULTISM: skill('Occultism'),
    PERFORMANCE: skill('Performance'),
    RELIGION: skill('Religion'),
    SOCIETY: skill('Society'),
    STEALTH: skill('Stealth'),
    SURVIVAL: skill('Survival'),
    THIEVERY: skill('Thievery'),
    STR: ability('Strength'),
    DEX: ability('Dexterity'),
    CON: ability('Constitution'),
    INT: ability('Intelligence'),
    WIS: ability('Wisdom'),
    CHA: ability('Charisma'),
  },
  // Where ammunition and other counted items live.
  items: {
    section: 'items-readied',
    nameField: 'readied_item',
    quantityField: 'readied_quantity',
  },
  resources: {
    hero_points: { label: 'Hero Points', min: 0, max: 3 },
    focus_points: { label: 'Focus Points', min: 0, maxFromSheet: true },
  },
  // Counters a scan adds to a new deck.
  scanResources: ['hero_points'],
  // How an attack is judged against a target: the roll's pair on the card, the
  // target's defence attribute, and the four results from worst to best. Ten
  // over or under is a critical result; a natural 20 or 1 moves it one step.
  outcome: {
    roll: 'roll01',
    defence: 'armor_class',
    critMargin: 10,
    natural: true,
    labels: ['Critical miss', 'Miss', 'Hit', 'Critical hit'],
  },
  // Row templates: fields that are not copied from a master row (* stands for
  // any run of characters), and the fields that can hold a row's name in
  // sections not listed above. Nothing is left out on this sheet. It does not
  // recalculate a row when a Mod writes to it (checked in a live game, with
  // ChatSetAttr too), and the roll formulas it stores in a row are not the
  // ones in its HTML: a row without them rolls a first attack that ignores
  // the row's "other" modifier. So a new row gets every field of its master.
  templates: {
    skip: [],
    nameFields: ['name', 'weapon', 'lore_name', 'readied_item'],
  },
  // Row conversions: text written into a row's fields. <<old:field>> is the
  // field's value before, <<row>> the row's ID, <<character>> its name.
  recipes: {
    'traits-line': {
      label: 'Traits on their own line, attack buttons by row ID',
      sections: ['melee-strikes', 'ranged-strikes'],
      fields: {
        weapon_traits: '}} {{info10_name=Traits}} {{info10=<<old:weapon_traits>>',
        weapon_notes:
          '<<old:weapon_notes>>\n}} {{roll01misc=[ATTACK #2](~<<character>>|repeating_<<section>>_<<row>>_ATTACK-DAMAGE2) [ATTACK #3](~<<character>>|repeating_<<section>>_<<row>>_ATTACK-DAMAGE3)',
      },
    },
  },
};
