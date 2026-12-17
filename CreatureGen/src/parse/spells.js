// Reading spell blocks: spell-like abilities, spells known, spells prepared,
// extracts and psychic magic.
//
//   Spell-Like Abilities (CL 12th)
//   Constant—detect good, tongues
//   At will—charm monster (DC 22), suggestion (DC 21)
//   1/day—dominate person (DC 23)
//
//   Cleric Spells Prepared (CL 6th; concentration +9)
//   3rd—dispel magic, magic vestment, prayerD
//   0 (at will)—bleed (DC 13), guidance
//   D Domain spell; Domains Death, Evil
//
// The block heading is matched without regard to case ("Spell-like
// Abilities" is common), and a level line may use an em dash or a hyphen.

import { readLevelLine } from './levels.js';
import { cleanName, readNumber, splitTopLevel } from './text.js';

const BLOCK_WORDS =
  /\b(spell-like abilities|spells known|spells prepared|extracts prepared|psychic magic|formulae known|extracts known)\b/i;

/**
 * Reads a spell block heading: "Sorcerer Spells Known (CL 8th; concentration
 * +12)", with anything after a colon.
 *
 * @param {string} line Line.
 * @returns {{caster: string, label: string, bracket: string, tail: string}|null} Its parts, or null when it is not a heading.
 */
function readBlockHeading(line) {
  const m = BLOCK_WORDS.exec(line);
  if (!m) {
    return null;
  }
  let rest = line.slice(m.index + m[0].length).trimStart();
  let bracket = '';
  const close = rest.startsWith('(') ? rest.indexOf(')') : -1;
  if (close !== -1) {
    bracket = rest.slice(1, close);
    rest = rest.slice(close + 1).trimStart();
  }
  if (rest.startsWith(':')) {
    rest = rest.slice(1).trimStart();
  }
  return { caster: line.slice(0, m.index), label: m[1], bracket, tail: rest };
}

/**
 * Says what kind of block a heading starts.
 *
 * @param {string} label Heading words, such as "Spell-Like Abilities".
 * @returns {'sla'|'psychic'|'spells'} Kind.
 */
function blockKind(label) {
  if (/spell-like/i.test(label)) {
    return 'sla';
  }
  return /psychic/i.test(label) ? 'psychic' : 'spells';
}

/**
 * Starts a spell block from its heading.
 *
 * @param {{caster: string, label: string, bracket: string, tail: string}} heading Heading.
 * @returns {object} Block.
 */
function newBlock(heading) {
  const bracket = readBlockBracket(heading.bracket);
  const { label } = heading;
  const block = {
    kind: blockKind(label),
    caster: heading.caster.trim(),
    label: label.replace(/^./, (c) => c.toUpperCase()).replace(/-like/i, '-Like'),
    cl: bracket.cl,
    concentration: bracket.concentration,
    notes: bracket.notes,
    levels: [],
    extra: [],
  };
  // A level written on the same line as the heading (rare).
  const level = heading.tail && readLevelLine(heading.tail.trim());
  if (level) {
    block.levels.push(readLevel(level));
  }
  return block;
}

// Lines that belong to a spell block but list no spells.
const NOTE_LINE =
  /^(?:D |B |Domain|Domains|Bloodline|Opposition Schools|Patron|Mystery|Curse|S |M |Spirit|Spirit Animal|Inquisition|Mythic)/;

/**
 * Reads the bracket after a block heading: "CL 12th; concentration +20".
 *
 * @param {string} text Bracket text.
 * @returns {{cl: number|null, concentration: number|null, notes: string}} Caster level, concentration bonus and any other text.
 */
function readBlockBracket(text) {
  const parts = splitTopLevel(text || '', ';,');
  let cl = null;
  let concentration = null;
  const notes = [];
  for (const part of parts) {
    if (/^CL\b/i.test(part)) {
      cl = readNumber(part);
    } else if (/^concentration\b/i.test(part)) {
      concentration = readNumber(part);
    } else {
      notes.push(part);
    }
  }
  return { cl, concentration, notes: notes.join('; ') };
}

/**
 * Reads one spell entry: "fireball (DC 19)", "wall of ice (2)",
 * "summon (level 3, 1 babau 50%)", "magic missile (3, DC 15)".
 *
 * @param {string} text Entry.
 * @returns {{name: string, riders: string, count: number}} Spell.
 */
function readSpell(text) {
  const s = text.trim();
  const i = s.indexOf('(');
  const name = cleanName(i > 0 ? s.slice(0, i) : s);
  const riders = i > 0 ? s.slice(i).trim() : '';
  const count = /^\((\d+)(?:[,)])/.exec(riders);
  return { name, riders, count: count ? Number(count[1]) : 1 };
}

/**
 * Finds every spell block in a list of lines.
 *
 * @param {string[]} lines Lines (the offense section, or the whole statblock).
 * @returns {object[]} Blocks: {kind, caster, label, cl, concentration, notes, levels: [{level, spells}]}.
 */
export function readSpellBlocks(lines) {
  const blocks = [];
  let block = null;
  for (const line of lines) {
    const heading = readBlockHeading(line);
    const level = readLevelLine(line);
    if (heading && !level) {
      block = newBlock(heading);
      blocks.push(block);
      continue;
    }
    if (!block) {
      continue;
    }
    if (level) {
      block.levels.push(readLevel(level));
    } else if (NOTE_LINE.test(line)) {
      block.extra.push(line);
    } else {
      block = null;
    }
  }
  return blocks.filter((b) => b.levels.length > 0);
}

/**
 * Builds a level entry from a level line.
 *
 * @param {{label: string, spells: string}} m The line's level label and spells.
 * @returns {{level: string, spells: object[]}} Level.
 */
function readLevel(m) {
  const level = m.label
    .trim()
    .replace(/^at will/i, 'At will')
    .replace(/^constant/i, 'Constant');
  return {
    level,
    spells: splitTopLevel(m.spells, ',')
      .map(readSpell)
      .filter((s) => s.name),
  };
}
