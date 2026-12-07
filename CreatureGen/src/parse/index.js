// Reading a Pathfinder 1e statblock into a creature.
//
// parseStatblock() is pure: it takes the pasted text and returns a plain
// object (the creature model) with everything the Mod builds from. Nothing
// here touches Roll20. Fields that are not in the statblock are null or
// empty; problems are listed in `warnings` as translation keys with values.

import { toLines } from '../input.js';
import { readAttackLine } from './attacks.js';
import { splitSections } from './sections.js';
import { readSpellBlocks } from './spells.js';
import { findField, readCount, readItems, readNumber, splitItem, splitTopLevel } from './text.js';

export const SIZES = [
  'Fine',
  'Diminutive',
  'Tiny',
  'Small',
  'Medium',
  'Large',
  'Huge',
  'Gargantuan',
  'Colossal',
];

const ALIGNMENTS =
  '(?:LG|NG|CG|LN|N|CN|LE|NE|CE|Any alignment|any alignment|Any|Always [A-Za-z ]+?|Usually [A-Za-z ]+?)';
const TYPE_LINE = new RegExp(`^${ALIGNMENTS}\\s+(${SIZES.join('|')})\\s+(.+)$`, 'i');
const NAME_LINE = /^(.+?)\s+CR\s+(\d+\/\d+|\d+|—|-)(?:\s*\/\s*MR\s*(\d+))?\s*$/i;

const ABILITIES = ['Str', 'Dex', 'Con', 'Int', 'Wis', 'Cha'];

/**
 * Returns the lines of the named sections in order, or every line when the
 * statblock has none of those sections (some NPC blocks have no headings).
 *
 * @param {Record<string,string[]>} sections Lines by section.
 * @param {string[]} keys Section keys to search.
 * @returns {string[]} Lines.
 */
function linesOf(sections, keys) {
  const found = keys.filter((k) => sections[k]);
  if (found.length === 0) {
    return Object.values(sections).flat();
  }
  return found.flatMap((k) => sections[k]);
}

/**
 * Reads a value with an optional bracketed rider: "+11 (+15 grapple)".
 *
 * @param {string|null} text Field text.
 * @returns {{value: number|null, riders: string}|null} Value and riders, or null.
 */
function readValueWithRiders(text) {
  if (text === null || text === undefined) {
    return null;
  }
  const { name, riders } = splitItem(text);
  return { value: /—|^-$|^–$/.test(name.trim()) ? null : readNumber(name), riders };
}

/**
 * Reads the header: name, CR, XP, flavour text, class and type lines.
 *
 * @param {string[]} header Header lines.
 * @returns {object} Header fields.
 */
function readHeader(header) {
  const out = {
    name: '',
    cr: '',
    mr: null,
    xp: null,
    flavour: '',
    source: '',
    classes: '',
    alignment: '',
    size: '',
    type: '',
  };
  let nameIndex = header.findIndex((l) => NAME_LINE.test(l));
  if (nameIndex >= 0) {
    const m = NAME_LINE.exec(header[nameIndex]);
    out.name = m[1].trim();
    out.cr = m[2] === '-' ? '—' : m[2];
    out.mr = m[3] ? Number(m[3]) : null;
  } else {
    nameIndex = 0;
    out.name = header[0] || '';
  }
  // Text above the name line: a page title and the description sentence(s).
  out.flavour = header
    .slice(0, nameIndex)
    .filter((l) => /[.!?]$/.test(l) && l.split(' ').length > 4)
    .join(' ');
  const typeIndex = header.findIndex((l, i) => i > nameIndex && TYPE_LINE.test(l));
  const between = header.slice(nameIndex + 1, typeIndex >= 0 ? typeIndex : nameIndex + 1);
  for (const line of between) {
    if (/^XP\b/.test(line)) {
      out.xp = readCount(line);
    } else if (/^Source\b/.test(line)) {
      out.source = line.replace(/^Source\s*/, '');
    } else if (!/^Init\b/.test(line)) {
      out.classes = out.classes ? `${out.classes}; ${line}` : line;
    }
  }
  if (typeIndex >= 0) {
    const line = header[typeIndex];
    const m = TYPE_LINE.exec(line);
    out.size = SIZES.find((s) => s.toLowerCase() === m[1].toLowerCase()) || '';
    out.alignment = line.slice(0, line.toLowerCase().indexOf(m[1].toLowerCase())).trim();
    out.type = m[2].trim();
  }
  return out;
}

/**
 * Reads the "Name (Ex) text" entries of the special abilities section.
 *
 * @param {string[]} lines Section lines.
 * @returns {{name: string, kind: string, text: string}[]} Special abilities.
 */
function readSpecialAbilities(lines) {
  const out = [];
  for (const line of lines) {
    const m = /^([^()]{1,60}?)\s*\(((?:Ex|Su|Sp)(?:,\s*(?:Ex|Su|Sp))*)\)\s*(.*)$/.exec(line);
    if (m) {
      out.push({ name: m[1].trim(), kind: m[2].replaceAll(/\s+/g, ''), text: m[3].trim() });
    } else if (out.length) {
      out[out.length - 1].text += ` ${line}`;
    }
  }
  return out;
}

/**
 * Reads the AC line: "AC 20, touch 13, flat-footed 17 (+3 Dex, +7 natural)".
 *
 * @param {string|null} text AC field text (after "AC").
 * @returns {{ac: number|null, touch: number|null, flatFooted: number|null, details: string}} Armour class.
 */
function readArmourClass(text) {
  if (!text) {
    return { ac: null, touch: null, flatFooted: null, details: '' };
  }
  const parts = splitTopLevel(text, ',');
  const ac = readNumber(parts[0]);
  const touchPart = parts.find((p) => /^touch\b/i.test(p));
  const ffPart = parts.find((p) => /^flat-?footed\b/i.test(p));
  const details = (/\(([^)]*)\)\s*$/.exec(text) || ['', ''])[1];
  return {
    ac,
    touch: touchPart ? readNumber(touchPart) : null,
    flatFooted: ffPart ? readNumber(ffPart) : null,
    details,
  };
}

/**
 * Reads a statblock.
 *
 * @param {string} raw Statblock text (plain, HTML or escaped GM notes).
 * @returns {object} Creature model.
 */
export function parseStatblock(raw) {
  const lines = toLines(raw);
  const { sections } = splitSections(lines);
  const header = sections.header || [];
  const top = readHeader(header);
  const warnings = [];

  const headerLines = linesOf(sections, ['header']);
  const defense = linesOf(sections, ['defense']);
  const offense = linesOf(sections, ['offense']);
  const stats = linesOf(sections, ['statistics', 'baseStatistics']);
  const all = lines;

  // Init line: "Init +3; Senses darkvision 60 ft., detect good; Perception +21".
  const init = readNumber(findField(headerLines, 'Init') ?? findField(all, 'Init'));
  const sensesText = findField(headerLines, 'Senses');
  const senses = readItems(sensesText);
  const perceptionField = findField(headerLines, 'Perception');
  const auraText = findField(headerLines, 'Aura');

  // Defense.
  const ac = readArmourClass(findField(defense, 'AC', { until: ';' }));
  const hpText = findField(defense, 'hp') ?? findField(defense, 'HP');
  const hpMatch = hpText ? /^(\d+)\s*(?:\(([^)]*)\))?\s*(.*)$/.exec(hpText) : null;
  // "111 (11d6+55 plus 15 false life)": the dice, then anything after "plus".
  const [hpDice, ...hpPlus] = (hpMatch?.[2] || '').split(/\s+plus\s+/);
  const hp = {
    hp: hpMatch ? Number(hpMatch[1]) : null,
    dice: hpDice.trim(),
    extra: [hpPlus.length ? `plus ${hpPlus.join(' plus ')}` : '', hpMatch?.[3]?.trim() || '']
      .filter(Boolean)
      .join(' '),
  };
  const saveLine =
    defense.find((l) => /^Fort\b/.test(l)) || all.find((l) => /^Fort\b/.test(l)) || '';
  const [saveMain, ...saveRest] = splitTopLevel(saveLine, ';');
  const saveField = (label) => {
    const f = findField([saveMain || ''], label, { until: ',' });
    return f === null ? null : readValueWithRiders(f);
  };
  const saves = {
    fort: saveField('Fort'),
    ref: saveField('Ref'),
    will: saveField('Will'),
    riders: saveRest.join('; '),
  };
  const regenerationText =
    findField(defense, 'regeneration', { anywhere: true }) ??
    findField(headerLines, 'regeneration', { anywhere: true });
  const fastHealingText =
    findField(defense, 'fast healing', { anywhere: true }) ??
    findField(headerLines, 'fast healing', { anywhere: true });
  const defensive = {
    abilities: readItems(findField(defense, 'Defensive Abilities')),
    dr: findField(defense, 'DR') || '',
    sr: findField(defense, 'SR') || '',
    immune: readItems(findField(defense, 'Immune')),
    resist: readItems(findField(defense, 'Resist')),
    weaknesses: readItems(findField(defense, 'Weaknesses') ?? findField(defense, 'Weakness')),
    regeneration: regenerationText || '',
    fastHealing: fastHealingText || '',
  };

  // Offense.
  const melee = readAttackLine(findField(offense, 'Melee', { until: '' }));
  const ranged = readAttackLine(findField(offense, 'Ranged', { until: '' }));
  const spaceText = findField(offense, 'Space', { until: ',;' });
  const reachText = findField(offense, 'Reach');
  const specialAttacks = readItems(findField(offense, 'Special Attacks', { until: '' }));
  const spellBlocks = readSpellBlocks(offense.length ? offense : all);

  // Tactics.
  const tacticsLines = sections.tactics || [];
  const tactics = {
    before: findField(tacticsLines, 'Before Combat', { until: '' }) || '',
    during: findField(tacticsLines, 'During Combat', { until: '' }) || '',
    morale: findField(tacticsLines, 'Morale', { until: '' }) || '',
  };

  // Statistics.
  const scoreLine = stats.find((l) => /^Str\b/.test(l)) || all.find((l) => /^Str\b/.test(l)) || '';
  const abilities = {};
  for (const name of ABILITIES) {
    const f = findField([scoreLine], name, { until: ',;' });
    abilities[name.toLowerCase()] = f === null || /^[—-]/.test(f) ? null : readNumber(f);
  }
  const babText = findField(stats, 'Base Atk');
  const cmb = readValueWithRiders(findField(stats, 'CMB'));
  const cmd = readValueWithRiders(findField(stats, 'CMD'));
  const skillsText = findField(stats, 'Skills');
  const skills = readItems(skillsText).map(({ name, riders }) => {
    // "Knowledge (arcana) +12" keeps its bracket as part of the name.
    const full = riders ? `${name} ${riders}` : name;
    const m = /^(.*?)\s*([+-]\d+)\s*(\(.*\))?\s*$/.exec(full);
    return m
      ? { name: m[1].trim(), bonus: Number(m[2]), riders: (m[3] || '').trim() }
      : { name: full.trim(), bonus: null, riders: '' };
  });
  const perception =
    readNumber(perceptionField) ?? skills.find((s) => /^Perception$/i.test(s.name))?.bonus ?? null;

  const creature = {
    ...top,
    init,
    senses,
    perception,
    aura: readItems(auraText),
    ac,
    hp,
    saves,
    defensive,
    speed: readItems(findField(offense, 'Speed')),
    melee,
    ranged,
    space: spaceText || '',
    reach: reachText || '',
    specialAttacks,
    spellBlocks,
    tactics,
    abilities,
    bab: babText === null ? null : readNumber(babText),
    cmb,
    cmd,
    feats: readItems(findField(stats, 'Feats')),
    skills,
    racialModifiers: findField(stats, 'Racial Modifiers') || '',
    languages: findField(stats, 'Languages', { until: '' }) || '',
    sq: readItems(findField(stats, 'SQ')),
    gear: {
      combat: readItems(findField(stats, 'Combat Gear')),
      other: readItems(findField(stats, 'Other Gear')),
      gear: readItems(findField(stats, 'Gear')),
    },
    specialAbilities: readSpecialAbilities(sections.specialAbilities || []),
    ecology: {
      environment: findField(sections.ecology || [], 'Environment', { until: '' }) || '',
      organization: findField(sections.ecology || [], 'Organization', { until: '' }) || '',
      treasure: findField(sections.ecology || [], 'Treasure', { until: '' }) || '',
    },
    warnings,
  };

  if (!creature.size) {
    creature.size = sizeFromSpace(creature.space) || 'Medium';
    warnings.push({ key: 'warnings.noSize', vars: { size: creature.size } });
  }
  if (!creature.name) {
    warnings.push({ key: 'warnings.noName', vars: {} });
  }
  if (creature.hp.hp === null) {
    warnings.push({ key: 'warnings.missing', vars: { field: 'hp' } });
  }
  if (creature.ac.ac === null) {
    warnings.push({ key: 'warnings.missing', vars: { field: 'AC' } });
  }
  if (!saveLine) {
    warnings.push({ key: 'warnings.missing', vars: { field: 'Fort, Ref, Will' } });
  }
  if (!scoreLine) {
    warnings.push({ key: 'warnings.missing', vars: { field: 'Str, Dex, Con, Int, Wis, Cha' } });
  }
  return creature;
}

/**
 * Guesses a size from the space a creature takes up.
 *
 * @param {string} space Space text ("10 ft.").
 * @returns {string} Size, or '' when unknown.
 */
export function sizeFromSpace(space) {
  const ft = readNumber(space);
  if (ft === null) {
    return '';
  }
  if (ft >= 30) {
    return 'Colossal';
  }
  return { 20: 'Gargantuan', 15: 'Huge', 10: 'Large', 5: 'Medium' }[ft] || '';
}
