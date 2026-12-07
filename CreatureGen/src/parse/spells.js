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

import { cleanName, readNumber, splitTopLevel } from './text.js';

const BLOCK_HEADING =
  /^(.*?)\b(spell-like abilities|spells known|spells prepared|extracts prepared|psychic magic|formulae known|extracts known)\b\s*(?:\(([^)]*)\))?\s*:?\s*(.*)$/i;

const LEVEL_LINE =
  /^((?:\d+(?:st|nd|rd|th)?|at will|constant|\d+\/(?:day|week|month|year|hour|round|minute)|\d+ (?:rounds?|minutes?|hours?)\/day)(?:\s*\([^)]*\))?)\s*(?:—|-(?!\d))\s*(.+)$/i;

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
    const heading = BLOCK_HEADING.exec(line);
    if (heading && !LEVEL_LINE.test(line)) {
      const bracket = readBlockBracket(heading[3]);
      const label = heading[2];
      block = {
        kind: /spell-like/i.test(label) ? 'sla' : /psychic/i.test(label) ? 'psychic' : 'spells',
        caster: heading[1].trim(),
        label: label.replace(/^./, (c) => c.toUpperCase()).replace(/-like/i, '-Like'),
        cl: bracket.cl,
        concentration: bracket.concentration,
        notes: bracket.notes,
        levels: [],
        extra: [],
      };
      blocks.push(block);
      // A level written on the same line as the heading (rare).
      const tail = heading[4].trim();
      const level = tail && LEVEL_LINE.exec(tail);
      if (level) {
        block.levels.push(readLevel(level));
      }
      continue;
    }
    if (!block) {
      continue;
    }
    const level = LEVEL_LINE.exec(line);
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
 * Builds a level entry from a matched level line.
 *
 * @param {RegExpExecArray} m Match of LEVEL_LINE.
 * @returns {{level: string, spells: object[]}} Level.
 */
function readLevel(m) {
  const level = m[1]
    .trim()
    .replace(/^at will/i, 'At will')
    .replace(/^constant/i, 'Constant');
  return {
    level,
    spells: splitTopLevel(m[2], ',')
      .map(readSpell)
      .filter((s) => s.name),
  };
}
