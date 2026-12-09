// System packs: which rolls each game system has, where each roll's modifier
// lives on the sheet, and how its result is judged.
//
// A roll is { id, dice, mod, npc, fallback, outcome, passive, dc, label }:
// - dice: the base die ('d20'), or a fixed expression ('1d100'); 'none' for a
//   passive value, which is read, not rolled.
// - mod: sheet names to try in order (getSheetItem first, then getAttrByName);
//   the first number found is the modifier.
// - npc: names tried first for NPCs, before mod; fallback: names tried last.
// - outcome: how the total is judged (see outcomes.js).
// - dc: a fixed DC the roll always uses (flat checks, death saves).
// - label: English name, used when the language has no translation.
//
// Checked live on 23 Nov 2026 (sandbox v1.5, Jumpgate): the D&D 2024 sheet's
// getSheetItem answers the 2014 OGL sheet's names (strength_save_bonus,
// stealth_bonus, strength_mod, initiative_bonus, passive_wisdom,
// death_save_bonus, npc, npc_dex_save …), so one pack covers both sheets.

import { readStore } from './sheet.js';

const ABILITIES = [
  ['str', 'strength', 'Strength'],
  ['dex', 'dexterity', 'Dexterity'],
  ['con', 'constitution', 'Constitution'],
  ['int', 'intelligence', 'Intelligence'],
  ['wis', 'wisdom', 'Wisdom'],
  ['cha', 'charisma', 'Charisma'],
];

const DND_SKILLS = [
  ['acrobatics', 'dexterity', 'Acrobatics'],
  ['animal_handling', 'wisdom', 'Animal Handling'],
  ['arcana', 'intelligence', 'Arcana'],
  ['athletics', 'strength', 'Athletics'],
  ['deception', 'charisma', 'Deception'],
  ['history', 'intelligence', 'History'],
  ['insight', 'wisdom', 'Insight'],
  ['intimidation', 'charisma', 'Intimidation'],
  ['investigation', 'intelligence', 'Investigation'],
  ['medicine', 'wisdom', 'Medicine'],
  ['nature', 'intelligence', 'Nature'],
  ['perception', 'wisdom', 'Perception'],
  ['performance', 'charisma', 'Performance'],
  ['persuasion', 'charisma', 'Persuasion'],
  ['religion', 'intelligence', 'Religion'],
  ['sleight_of_hand', 'dexterity', 'Sleight of Hand'],
  ['stealth', 'dexterity', 'Stealth'],
  ['survival', 'wisdom', 'Survival'],
];

const PF2_SKILLS = [
  ['acrobatics', 'Acrobatics'],
  ['arcana', 'Arcana'],
  ['athletics', 'Athletics'],
  ['crafting', 'Crafting'],
  ['deception', 'Deception'],
  ['diplomacy', 'Diplomacy'],
  ['intimidation', 'Intimidation'],
  ['medicine', 'Medicine'],
  ['nature', 'Nature'],
  ['occultism', 'Occultism'],
  ['performance', 'Performance'],
  ['religion', 'Religion'],
  ['society', 'Society'],
  ['stealth', 'Stealth'],
  ['survival', 'Survival'],
  ['thievery', 'Thievery'],
];

/** Generic pack: plain dice for any game, no sheet needed. */
const GENERIC = {
  id: 'generic',
  label: 'Generic',
  groups: [
    {
      id: 'check',
      rolls: [
        { id: 'd20', label: 'd20 + modifier', dice: 'd20', outcome: 'd20', ask: ['mod'] },
        { id: 'd100', label: 'd100 under target', dice: '1d100', outcome: 'under', ask: ['dc'] },
        { id: '2d6', label: '2d6 + modifier', dice: '2d6', outcome: 'over', ask: ['mod'] },
        { id: '3d6', label: '3d6 under target', dice: '3d6', outcome: 'under', ask: ['dc'] },
        { id: 'xin6', label: 'X in 6', dice: '1d6', outcome: 'under', ask: ['dc'] },
      ],
    },
  ],
};

/** D&D 5e: the 2014 OGL sheet and the 2024 (5E & 5.5E) sheet. */
const DND5E = {
  id: 'dnd5e',
  label: 'D&D 5e (2014 and 2024)',
  modes: true,
  groups: [
    {
      id: 'save',
      rolls: ABILITIES.map(([id, name, label]) => ({
        id,
        label,
        dice: 'd20',
        outcome: 'd20',
        mod: [`${name}_save_bonus`],
        npc: [`npc_${id}_save`],
        fallback: [`${name}_mod`],
      })),
    },
    {
      id: 'ability',
      rolls: ABILITIES.map(([id, name, label]) => ({
        id,
        label,
        dice: 'd20',
        outcome: 'd20',
        mod: [`${name}_mod`],
      })),
    },
    {
      id: 'skill',
      rolls: DND_SKILLS.map(([id, ability, label]) => ({
        id,
        label,
        dice: 'd20',
        outcome: 'd20',
        mod: [`${id}_bonus`],
        npc: [`npc_${id}`],
        fallback: [`${ability}_mod`],
      })),
    },
    {
      id: 'passive',
      rolls: [
        {
          id: 'perception',
          label: 'Passive Perception',
          dice: 'none',
          passive: true,
          outcome: 'd20',
          mod: ['passive_wisdom'],
          base: 0,
          fallbackBase: 10,
          fallback: ['perception_bonus', 'npc_perception', 'wisdom_mod'],
        },
        {
          id: 'investigation',
          label: 'Passive Investigation',
          dice: 'none',
          passive: true,
          outcome: 'd20',
          base: 10,
          mod: ['investigation_bonus'],
          npc: ['npc_investigation'],
          fallback: ['intelligence_mod'],
        },
        {
          id: 'insight',
          label: 'Passive Insight',
          dice: 'none',
          passive: true,
          outcome: 'd20',
          base: 10,
          mod: ['insight_bonus'],
          npc: ['npc_insight'],
          fallback: ['wisdom_mod'],
        },
      ],
    },
    {
      id: 'other',
      rolls: [
        {
          id: 'death',
          label: 'Death Save',
          dice: 'd20',
          outcome: 'death5e',
          dc: 10,
          mod: ['death_save_bonus'],
          death: true,
        },
        {
          id: 'initiative',
          label: 'Initiative',
          dice: 'd20',
          outcome: 'd20',
          mod: ['initiative_bonus'],
          fallback: ['dexterity_mod'],
        },
        {
          id: 'concentration',
          label: 'Concentration',
          dice: 'd20',
          outcome: 'd20',
          dcDefault: 10,
          mod: ['constitution_save_bonus'],
          npc: ['npc_con_save'],
          fallback: ['constitution_mod'],
        },
      ],
    },
  ],
};

/** Pathfinder 2e: the Roll20 PF2 sheet (by Roll20). */
const PF2E = {
  id: 'pf2e',
  label: 'Pathfinder 2e',
  groups: [
    {
      id: 'save',
      rolls: [
        ['fortitude', 'Fortitude'],
        ['reflex', 'Reflex'],
        ['will', 'Will'],
      ].map(([id, label]) => ({
        id,
        label,
        dice: 'd20',
        outcome: 'pf2',
        mod: [`saving_throws_${id}`, id],
      })),
    },
    {
      id: 'skill',
      rolls: [
        { id: 'perception', label: 'Perception', dice: 'd20', outcome: 'pf2', mod: ['perception'] },
        ...PF2_SKILLS.map(([id, label]) => ({
          id,
          label,
          dice: 'd20',
          outcome: 'pf2',
          mod: [id],
        })),
      ],
      lore: true,
    },
    {
      id: 'flat',
      rolls: [
        { id: 'concealed', label: 'Flat check: concealed', dice: '1d20', outcome: 'flat', dc: 5 },
        { id: 'hidden', label: 'Flat check: hidden', dice: '1d20', outcome: 'flat', dc: 11 },
        {
          id: 'persistent',
          label: 'Flat check: persistent damage',
          dice: '1d20',
          outcome: 'flat',
          dc: 15,
        },
        { id: 'custom', label: 'Flat check', dice: '1d20', outcome: 'flat', ask: ['dc'] },
      ],
    },
    {
      id: 'other',
      rolls: [
        {
          id: 'recovery',
          label: 'Recovery check',
          dice: '1d20',
          outcome: 'pf2',
          recovery: true,
          death: true,
        },
      ],
    },
  ],
};

export const PACKS = { generic: GENERIC, dnd5e: DND5E, pf2e: PF2E };
export const PACK_IDS = Object.keys(PACKS);

/**
 * Says which pack fits a character's sheet.
 *
 * @param {string} charId Character ID.
 * @returns {string} Pack ID.
 */
export function detectPack(charId) {
  if (!charId) {
    return 'generic';
  }
  const attrs = findObjs({ _type: 'attribute', _characterid: charId });
  const names = new Set(attrs.map((a) => String(a.get('name') || '').toLowerCase()));
  if (names.has('saving_throws_fortitude') || names.has('ancestry_heritage')) {
    return 'pf2e';
  }
  if (
    readStore(charId) ||
    names.has('strength_save_bonus') ||
    names.has('npc_str_save') ||
    names.has('deathsave_succ1') ||
    names.has('hit_dice')
  ) {
    return 'dnd5e';
  }
  return 'generic';
}

/**
 * Returns a pack by ID, or the generic pack.
 *
 * @param {string} id Pack ID.
 * @returns {object} Pack.
 */
export function getPack(id) {
  return PACKS[id] || GENERIC;
}

/**
 * Returns a character's Lore rows on the PF2 sheet, as rolls.
 *
 * @param {string} charId Character ID.
 * @returns {object[]} Rolls.
 */
export function loreRolls(charId) {
  if (!charId) {
    return [];
  }
  const rows = new Map();
  for (const attr of findObjs({ _type: 'attribute', _characterid: charId })) {
    const m = /^repeating_lore_([^_]+)_(lore_name|lore)$/i.exec(String(attr.get('name') || ''));
    if (m) {
      const row = rows.get(m[1]) || {};
      row[m[2].toLowerCase()] = attr.get('current');
      rows.set(m[1], row);
    }
  }
  const out = [];
  for (const [rowId, row] of rows) {
    const name = String(row.lore_name || '').trim();
    if (!name) {
      continue;
    }
    out.push({
      id: `lore-${rowId}`,
      label: `Lore: ${name}`,
      plainLabel: true,
      dice: 'd20',
      outcome: 'pf2',
      mod: [`repeating_lore_${rowId}_lore`],
    });
  }
  return out;
}

/**
 * Returns the rolls of one group for a character, including sheet rows such
 * as PF2 Lore.
 *
 * @param {object} pack Pack.
 * @param {string} groupId Group ID.
 * @param {string} [charId] Character ID.
 * @returns {object[]} Rolls.
 */
export function groupRolls(pack, groupId, charId) {
  const group = pack.groups.find((g) => g.id === groupId);
  if (!group) {
    return [];
  }
  return group.lore ? [...group.rolls, ...loreRolls(charId)] : group.rolls;
}

/**
 * Finds a roll in a pack.
 *
 * @param {object} pack Pack.
 * @param {string} groupId Group ID.
 * @param {string} rollId Roll ID.
 * @param {string} [charId] Character, for sheet rows such as Lore.
 * @returns {object|null} Roll.
 */
export function findRoll(pack, groupId, rollId, charId) {
  return groupRolls(pack, groupId, charId).find((r) => r.id === rollId) || null;
}

/**
 * Finds a roll by a loose name, for typed commands: "dex", "dexterity",
 * "Sleight of Hand" and "sleight_of_hand" all work.
 *
 * @param {object} pack Pack.
 * @param {string} groupId Group ID.
 * @param {string} name Typed name.
 * @param {string} [charId] Character.
 * @returns {object|null} Roll.
 */
export function matchRoll(pack, groupId, name, charId) {
  const want = String(name || '')
    .toLowerCase()
    .replaceAll(/[\s-]+/g, '_');
  if (!want) {
    return null;
  }
  const rolls = groupRolls(pack, groupId, charId);
  return (
    rolls.find((r) => r.id === want) ||
    rolls.find((r) => r.label.toLowerCase().replaceAll(/[\s-]+/g, '_') === want) ||
    rolls.find((r) => (r.mod || []).some((m) => m.toLowerCase().startsWith(want))) ||
    null
  );
}

/**
 * Finds a group by a loose name ("save", "saves", "skill", "skills" …).
 *
 * @param {object} pack Pack.
 * @param {string} name Typed name.
 * @returns {object|null} Group.
 */
export function matchGroup(pack, name) {
  const want = String(name || '')
    .toLowerCase()
    .replace(/s$/, '');
  const alias = { check: 'ability', abilitie: 'ability', death: 'other', dice: 'check' };
  return (
    pack.groups.find((g) => g.id === want) || pack.groups.find((g) => g.id === alias[want]) || null
  );
}
