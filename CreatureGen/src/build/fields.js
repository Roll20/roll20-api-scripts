// Creature fields: plain values read from a parsed creature. The CGen_
// attributes and sheet profiles are both written from these, so a profile
// handout can name any field listed here.

import { abilityMod, signed, wrapIf } from '../utils.js';

const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

/**
 * Joins a list of {name, riders} entries into text.
 *
 * @param {{name: string, riders: string}[]} list Entries.
 * @returns {string} Text, separated by commas.
 */
export function listText(list) {
  return (list || []).map((e) => (e.riders ? `${e.name} ${e.riders}` : e.name)).join(', ');
}

/**
 * Reads the darkvision range from a creature's senses.
 *
 * @param {object} creature Parsed creature.
 * @returns {number} Range in feet, 0 when it has none.
 */
export function darkvision(creature) {
  for (const sense of creature.senses || []) {
    const m = /\bdarkvision\s+(\d+)/i.exec(sense.name);
    if (m) {
      return Number(m[1]);
    }
  }
  return 0;
}

/**
 * Says whether a creature has low-light vision.
 *
 * @param {object} creature Parsed creature.
 * @returns {boolean} True when it has.
 */
export function lowLight(creature) {
  return (creature.senses || []).some((s) => /\blow-light vision\b/i.test(s.name));
}

/**
 * Writes a creature's attack options as statblock text: the attacks of one
 * option joined by commas, options joined by "or".
 *
 * @param {object[][]} options Melee or ranged options.
 * @returns {string} Text, such as "bite +17 (2d6+10), 2 claws +17 (1d8+7)".
 */
export function attackText(options) {
  return (options || [])
    .map((option) => option.map((a) => a.text || a.name).join(', '))
    .join(' or ');
}

/**
 * Writes a creature's spell blocks of one kind as statblock text: a heading,
 * then one line per spell level.
 *
 * @param {object} creature Parsed creature.
 * @param {(block: object) => boolean} pick Which blocks to write.
 * @returns {string} Text, lines separated by newlines.
 */
export function spellText(creature, pick) {
  const out = [];
  for (const block of (creature.spellBlocks || []).filter(pick)) {
    const bits = [];
    if (typeof block.cl === 'number') {
      bits.push(`CL ${block.cl}`);
    }
    if (typeof block.concentration === 'number') {
      bits.push(`concentration ${signed(block.concentration)}`);
    }
    out.push(((block.label || '') + wrapIf(bits.join('; '), ' (', ')')).trim());
    for (const level of block.levels || []) {
      out.push(`${level.level}—${listText(level.spells)}`);
    }
    if (block.notes) {
      out.push(block.notes);
    }
  }
  return out.join('\n');
}

/**
 * Finds a skill's bonus by name. "Knowledge (arcana)" matches that skill
 * only; "Craft" matches the first Craft skill.
 *
 * @param {object} creature Parsed creature.
 * @param {string} name Skill name.
 * @returns {number|undefined} Bonus, or undefined when the creature lacks it.
 */
export function skillBonus(creature, name) {
  const wanted = name.trim().toLowerCase();
  const skills = creature.skills || [];
  const found =
    skills.find((s) => s.name.toLowerCase() === wanted) ||
    (wanted.includes('(')
      ? undefined
      : skills.find((s) => s.name.toLowerCase().startsWith(`${wanted} (`)));
  return found ? found.bonus : undefined;
}

/**
 * The fields, by name. Each gives the value written for a creature; numbers
 * stay numbers.
 */
export const FIELDS = {
  name: (c) => c.name,
  cr: (c) => c.cr || '',
  mr: (c) => c.mr || '',
  xp: (c) => c.xp ?? '',
  alignment: (c) => c.alignment,
  size: (c) => c.size,
  sizeLower: (c) => (c.size || '').toLowerCase(),
  type: (c) => c.type,
  classes: (c) => c.classes,
  init: (c) => c.init ?? 0,
  senses: (c) => listText(c.senses),
  darkvision: (c) => darkvision(c),
  perception: (c) => c.perception ?? '',
  aura: (c) => listText(c.aura),
  ac: (c) => c.ac.ac ?? '',
  touch: (c) => c.ac.touch ?? '',
  flatFooted: (c) => c.ac.flatFooted ?? '',
  acDetails: (c) => c.ac.details,
  acLine: (c) =>
    `${c.ac.ac ?? ''}, touch ${c.ac.touch ?? ''}, flat-footed ${c.ac.flatFooted ?? ''}${wrapIf(c.ac.details, ' (', ')')}`,
  hp: (c) => c.hp.hp ?? '',
  hpDice: (c) => c.hp.dice,
  hitDice: (c) => /^\s*(\d+d\d+)/i.exec(c.hp.dice || '')?.[1] || '',
  hpNotes: (c) =>
    [
      c.hp.extra.replace(/^;\s*/, ''),
      c.defensive.regeneration && !/regeneration/i.test(c.hp.extra)
        ? `regeneration ${c.defensive.regeneration}`
        : '',
      c.defensive.fastHealing && !/fast healing/i.test(c.hp.extra)
        ? `fast healing ${c.defensive.fastHealing}`
        : '',
    ]
      .filter(Boolean)
      .join('; '),
  hpLine: (c) => `${c.hp.hp ?? ''}${wrapIf(c.hp.dice, ' (', ')')}${wrapIf(c.hp.extra)}`,
  fort: (c) => c.saves.fort.value ?? 0,
  ref: (c) => c.saves.ref.value ?? 0,
  will: (c) => c.saves.will.value ?? 0,
  saveNotes: (c) => c.saves.riders,
  defensiveAbilities: (c) => listText(c.defensive.abilities),
  dr: (c) => c.defensive.dr,
  sr: (c) => c.defensive.sr,
  immune: (c) => listText(c.defensive.immune),
  resist: (c) => listText(c.defensive.resist),
  weaknesses: (c) => listText(c.defensive.weaknesses),
  regeneration: (c) => c.defensive.regeneration,
  fastHealing: (c) => c.defensive.fastHealing,
  speed: (c) => listText(c.speed),
  space: (c) => c.space,
  reach: (c) => c.reach,
  specialAttacks: (c) => listText(c.specialAttacks),
  meleeText: (c) => attackText(c.melee),
  rangedText: (c) => attackText(c.ranged),
  spellLikeText: (c) => spellText(c, (b) => b.kind === 'sla'),
  spellsKnownText: (c) => spellText(c, (b) => b.kind !== 'sla' && /known/i.test(b.label || '')),
  spellsPreparedText: (c) => spellText(c, (b) => b.kind !== 'sla' && !/known/i.test(b.label || '')),
  ...Object.fromEntries(ABILITIES.map((a) => [a, (c) => c.abilities[a] ?? ''])),
  ...Object.fromEntries(ABILITIES.map((a) => [`${a}Mod`, (c) => abilityMod(c.abilities[a])])),
  bab: (c) => c.bab ?? 0,
  cmb: (c) => c.cmb.value ?? 0,
  cmd: (c) => c.cmd.value ?? '',
  feats: (c) => listText(c.feats),
  skills: (c) => (c.skills || []).map((s) => `${s.name} ${signed(s.bonus)}`).join(', '),
  racialModifiers: (c) => c.racialModifiers,
  languages: (c) => c.languages,
  sq: (c) => listText(c.sq),
  environment: (c) => c.ecology.environment,
  organization: (c) => c.ecology.organization,
  treasure: (c) => c.ecology.treasure,
  flavour: (c) => c.flavour,
  source: (c) => c.source,
};

/**
 * Returns a field's value for a creature.
 *
 * @param {object} creature Parsed creature.
 * @param {string} field Field name, or "skill:<skill name>".
 * @returns {string|number|undefined} Value, or undefined for an unknown field
 *   or a skill the creature does not have.
 */
export function fieldValue(creature, field) {
  const skill = /^skill:(.+)$/i.exec(field);
  if (skill) {
    return skillBonus(creature, skill[1]);
  }
  const fn = Object.hasOwn(FIELDS, field) ? FIELDS[field] : null;
  if (!fn) {
    return undefined;
  }
  try {
    const value = fn(creature);
    return value === null || value === undefined ? '' : value;
  } catch {
    return '';
  }
}
