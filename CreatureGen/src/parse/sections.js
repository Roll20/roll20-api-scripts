// Finding a statblock's sections and putting wrapped lines back together.
//
// Statblocks are divided by headings: DEFENSE, OFFENSE, TACTICS, STATISTICS,
// SPECIAL ABILITIES, ECOLOGY. Copies differ in case ("Defense" on Archives of
// Nethys, "DEFENSE" in the PRD and on d20pfsrd), spelling ("Defence") and in
// extra words ("BASE STATISTICS"). Text copied from PDFs and Hero Lab wraps
// long lines; the parser wants one entry per line, so wrapped lines are
// joined to the line they belong to.

import { readLevelStart } from './levels.js';

// Heading text (lower case, without trailing punctuation) to section key.
const HEADINGS = {
  defense: 'defense',
  defence: 'defense',
  offense: 'offense',
  offence: 'offense',
  tactics: 'tactics',
  statistics: 'statistics',
  'base statistics': 'baseStatistics',
  'special abilities': 'specialAbilities',
  ecology: 'ecology',
  description: 'description',
};

export const SECTION_KEYS = [
  'header',
  'defense',
  'offense',
  'tactics',
  'statistics',
  'baseStatistics',
  'specialAbilities',
  'ecology',
  'description',
];

/**
 * Returns the section key when a line is a section heading.
 *
 * @param {string} line Line.
 * @returns {string|null} Section key, or null.
 */
export function headingKey(line) {
  const text = line.toLowerCase();
  let end = text.length;
  while (end > 0 && /[:.\s]/.test(text[end - 1])) {
    end--;
  }
  const heading = text.slice(0, end).trim();
  return Object.hasOwn(HEADINGS, heading) ? HEADINGS[heading] : null;
}

// Labels that start a line of their own in each section. A line starting with
// anything else may be the wrapped tail of the line before it.
const LINE_LABELS = [
  'XP',
  'Init',
  'Senses',
  'Aura',
  'AC',
  'hp',
  'HP',
  'Fort',
  'Defensive Abilities',
  'DR',
  'Immune',
  'Resist',
  'SR',
  'Weaknesses',
  'Weakness',
  'Speed',
  'Melee',
  'Ranged',
  'Space',
  'Special Attacks',
  'Spell-Like Abilities',
  'Spells Known',
  'Spells Prepared',
  'Extracts Prepared',
  'Psychic Magic',
  'Kineticist Wild Talents',
  'Domains',
  'Domain',
  'Bloodline',
  'Opposition Schools',
  'Patron',
  'Mystery',
  'Curse',
  'Before Combat',
  'During Combat',
  'Morale',
  'Base Statistics',
  'Str',
  'Base Atk',
  'Feats',
  'Skills',
  'Racial Modifiers',
  'Languages',
  'SQ',
  'Combat Gear',
  'Other Gear',
  'Gear',
  'Environment',
  'Organization',
  'Treasure',
  'Source',
];

const escapeLabel = (l) => l.replaceAll(/[.*+?^${}()|[\]\\-]/g, String.raw`\$&`);
const LABEL_START = new RegExp(String.raw`^(?:${LINE_LABELS.map(escapeLabel).join('|')})\b`);

// A spell block heading, with or without a class before it:
// "Sorcerer Spells Known (CL 8th)", "Domain Spell-Like Abilities (CL 6th)".
const SPELL_BLOCK_START =
  /^[a-z' ()-]{0,40}?\b(?:Spell-Like Abilities|Spells Known|Spells Prepared|Extracts Prepared|Psychic Magic)\b/i;

// The name line: "Succubus CR 7".
const NAME_CR = /\bCR\s+(?:\d+\/\d+|\d+|—|-)\s*(?:\/\s*MR\s*\d+)?$/;

// A special ability paragraph: "Energy Drain (Su) A succubus ...".
const SPECIAL_ABILITY_START = /^[A-Z][^()]{0,60}\((?:Ex|Su|Sp|Ex, Su|Su, Sp)\)/;

/**
 * Says whether a line starts a statblock entry of its own.
 *
 * @param {string} line Line.
 * @param {string} section Section key the line is in.
 * @returns {boolean} True when the line is not a wrapped tail.
 */
function startsEntry(line, section) {
  if (
    headingKey(line) ||
    LABEL_START.test(line) ||
    readLevelStart(line, true) !== null ||
    SPELL_BLOCK_START.test(line)
  ) {
    return true;
  }
  return section === 'specialAbilities' && SPECIAL_ABILITY_START.test(line);
}

/**
 * Says whether a line in an attack section is a further attack written on a
 * line of its own, as Hero Lab does ("Bite +2 (1d4)").
 *
 * @param {string} line Line.
 * @returns {boolean} True for an attack line.
 */
function isAttackLine(line) {
  // Hero Lab starts each one with a capital ("Bite +2 (1d4)", "+1 Longsword
  // +5 (...)"); the wrapped tail of a long line usually does not.
  return /^(?:[+-]\d+\s+)?[A-Z][^(]*?\s[+-]\d+(?:\/[+-]\d+)*\s*(?:touch\s*)?\(/.test(line);
}

/**
 * Splits lines into sections and joins wrapped lines.
 *
 * The header runs from the first line to the first heading. In the header and
 * in every section a line that does not start an entry is joined to the line
 * before it, except that the header's first lines (name, flavour text, CR,
 * class and type lines) are left alone. In the offense section a separate
 * attack line after Melee or Ranged is joined with " or ", as an alternative
 * attack.
 *
 * @param {string[]} lines Clean lines.
 * @returns {{sections: Record<string,string[]>, order: string[]}} Lines by section, and the sections in the order found.
 */
export function splitSections(lines) {
  const sections = { header: [] };
  const order = ['header'];
  let current = 'header';
  let headerDone = false;
  let lastLabel = '';
  for (const line of lines) {
    const key = headingKey(line);
    if (key) {
      current = key;
      headerDone = true;
      if (!sections[current]) {
        sections[current] = [];
        order.push(current);
      }
      lastLabel = '';
      continue;
    }
    const list = sections[current];
    const previous = list.length ? list.at(-1) : null;
    lastLabel = LABEL_START.exec(line)?.[0] || lastLabel;
    // The header holds free text (name, flavour, class lines) before Init.
    const freeText = current === 'header' && !headerDone && !/\bInit\b/.test(list.join('\n'));
    if (previous !== null && continues(line, previous, current, freeText)) {
      list[list.length - 1] = joinLines(previous, line, current, lastLabel);
    } else {
      list.push(line);
    }
  }
  return { sections, order };
}

/**
 * Says whether a line carries on the line before it.
 *
 * @param {string} line Line.
 * @param {string} previous The line before.
 * @param {string} section Section key.
 * @param {boolean} freeText The header's free text, before Init.
 * @returns {boolean} True for a wrapped tail.
 */
function continues(line, previous, section, freeText) {
  if (startsEntry(line, section)) {
    return false;
  }
  if (!freeText) {
    return true;
  }
  // In the free text a line is only a wrapped tail when it plainly carries
  // on: the line before ends with a comma or open bracket, or this one
  // starts in lower case ("CE Medium outsider (chaotic, demon, evil," /
  // "extraplanar)").
  return !NAME_CR.test(line) && (/[,(]$|\b(?:and|or)$/.test(previous) || /^[a-z)]/.test(line));
}

/**
 * Joins a wrapped line onto the line before it. In the offense section a
 * separate attack line after Melee or Ranged is joined with " or ", as an
 * alternative attack.
 *
 * @param {string} previous The line before.
 * @param {string} line Wrapped line.
 * @param {string} section Section key.
 * @param {string} lastLabel The last line label seen.
 * @returns {string} The joined line.
 */
function joinLines(previous, line, section, lastLabel) {
  if (
    section === 'offense' &&
    (lastLabel === 'Melee' || lastLabel === 'Ranged') &&
    isAttackLine(line) &&
    !/[,(]$|\b(?:and|or|plus)$/.test(previous)
  ) {
    return `${previous} or ${line}`;
  }
  if (/[a-z]-$/.test(previous) && /^[a-z]/.test(line)) {
    // A word broken with a hyphen at the end of a PDF line: "fire-" "ball".
    return previous.slice(0, -1) + line;
  }
  return `${previous} ${line}`;
}
