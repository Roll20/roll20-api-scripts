// Reading Melee and Ranged lines into attacks.
//
// A line holds one or more attack options separated by "or"; each option is
// a list of attacks made together, separated by commas (and sometimes "and"):
//
//   Melee +1 longsword +10/+5 (1d8+4/19-20), bite +4 (1d6+1 plus grab) or slam +9 (1d4+3)
//
// Each attack has an optional count ("2 claws"), a name, one bonus per
// iterative attack ("+10/+5"), "touch" for touch attacks, and damage in
// brackets: dice, critical range and multiplier, a damage type, and riders
// after "plus" (more damage, or a named effect such as grab or poison).

import { cleanName, splitOnWord, splitTopLevel } from './text.js';

const NUMBER_WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, eight: 8 };

/**
 * Strips a word from the end of text when a space comes before it.
 *
 * @param {string} text Text.
 * @param {string[]} words Words.
 * @returns {string|null} The text before the space, or null when it does not end with one of the words.
 */
function stripLastWord(text, words) {
  const word = words.find((w) => text.endsWith(w) && /\s/.test(text[text.length - w.length - 1]));
  return word ? text.slice(0, -word.length).trimEnd() : null;
}

/**
 * Finds the attack bonus group at the end of an attack's text (before its
 * damage bracket): "+10/+5", "+5 touch", "+10 melee" ("sting +10 melee
 * (1d6+4)", as some copies write it), "+5 ranged touch".
 *
 * @param {string} head Trimmed attack text before the bracket.
 * @returns {{index: number, bonuses: string, touch: boolean}|null} Where the bonuses start, the bonuses, and whether it is a touch attack.
 */
export function findBonusGroup(head) {
  let rest = stripLastWord(head, ['melee', 'ranged']) ?? head;
  const touchless = stripLastWord(rest, ['touch']);
  const touch = touchless !== null;
  if (touch) {
    rest = stripLastWord(touchless, ['melee', 'ranged']) ?? touchless;
  }
  // Read the bonuses back from the end: "+10", then " / +5" and so on.
  let start = -1;
  let at = rest.length;
  for (;;) {
    let i = at;
    while (i > 0 && /\d/.test(rest[i - 1])) {
      i--;
    }
    if (i === at || i === 0 || !'+-'.includes(rest[i - 1])) {
      break;
    }
    start = i - 1;
    const before = rest.slice(0, start).trimEnd();
    if (!before.endsWith('/')) {
      break;
    }
    at = before.slice(0, -1).trimEnd().length;
  }
  if (start === -1) {
    return null;
  }
  return { index: start, bonuses: rest.slice(start), touch };
}

/**
 * Reads a damage expression's dice and modifier: "2d6+4", "1d8-1", "5".
 *
 * @param {string} text Text that starts with the expression.
 * @returns {{dice: string, rest: string}|null} Expression and the text after it.
 */
function readDiceExpression(text) {
  const m = /^\s*(\d+(?:d\d+)?(?:\s*[+-]\s*\d+(?:d\d+)?)*)/.exec(text);
  if (!m) {
    return null;
  }
  return { dice: m[1].replaceAll(/\s+/g, ''), rest: text.slice(m[0].length) };
}

/**
 * Reads the critical part after damage dice: "/19-20", "/×3", "/18-20/×3".
 *
 * @param {string} text Text after the dice.
 * @returns {{range: number, multi: number, rest: string}} Threat range start, multiplier and the text after.
 */
function readCritical(text) {
  let range = 20;
  let multi = 2;
  let rest = text;
  for (;;) {
    const r = /^\s*\/\s*(\d+)\s*-\s*20\b/.exec(rest);
    if (r) {
      range = Number(r[1]);
      rest = rest.slice(r[0].length);
      continue;
    }
    const x = /^\s*\/\s*×\s*(\d+)/.exec(rest);
    if (x) {
      multi = Number(x[1]);
      rest = rest.slice(x[0].length);
      continue;
    }
    return { range, multi, rest };
  }
}

/**
 * Reads the text in an attack's damage bracket.
 *
 * @param {string} text Bracket text without the brackets.
 * @returns {{dice: string, type: string, crit: {range: number, multi: number}, extra: {dice: string, type: string}[], effects: string[]}} Damage.
 */
export function readDamage(text) {
  const parts = splitOnWord(text, 'plus');
  const main = parts.shift() || '';
  const damage = { dice: '', type: '', crit: { range: 20, multi: 2 }, extra: [], effects: [] };
  const expr = readDiceExpression(main);
  if (expr) {
    damage.dice = expr.dice;
    const crit = readCritical(expr.rest);
    damage.crit = { range: crit.range, multi: crit.multi };
    damage.type = crit.rest.replace(/^[\s,]+/, '').trim();
    // A critical part can also follow the type: "1d6 fire/19-20".
    const slash = damage.type.indexOf('/');
    if (slash !== -1) {
      const late = readCritical(damage.type.slice(slash));
      damage.crit = { range: late.range, multi: late.multi };
      damage.type = damage.type.slice(0, slash).trim();
    }
  } else if (main.trim()) {
    // No dice: the bracket names an effect only ("grab", "swallow whole").
    damage.effects.push(main.trim());
  }
  for (const part of parts) {
    for (const piece of splitOnWord(part, 'and').flatMap((p) => splitTopLevel(p, ','))) {
      const more = readDiceExpression(piece);
      if (more && /\dd\d/.test(more.dice)) {
        damage.extra.push({ dice: more.dice, type: more.rest.trim() });
      } else {
        damage.effects.push(piece.trim());
      }
    }
  }
  return damage;
}

/**
 * Reads a bracket to its matching close (or the end of the text).
 *
 * @param {string} raw Text.
 * @param {number} open Index of the "(".
 * @returns {string} Trimmed text inside the bracket.
 */
function bracketText(raw, open) {
  let depth = 0;
  for (let i = open; i < raw.length; i++) {
    if (raw[i] === '(') {
      depth++;
    } else if (raw[i] === ')') {
      depth--;
      if (depth === 0) {
        return raw.slice(open + 1, i).trim();
      }
    }
  }
  return raw.slice(open + 1).trim();
}

/**
 * Reads one attack: "2 claws +11 (1d6+1)", "+1 longsword +10/+5 (1d8+4/19-20)",
 * "touch +5 (1d8+5 plus paralyzing touch)", "swarm (2d6)".
 *
 * @param {string} text Attack text.
 * @returns {object|null} Attack, or null when nothing can be read.
 */
export function readAttack(text) {
  const raw = String(text ?? '').trim();
  if (!raw) {
    return null;
  }
  const open = raw.indexOf('(');
  const head = (open === -1 ? raw : raw.slice(0, open)).trim();
  const bracket = open === -1 ? '' : bracketText(raw, open);

  let name = head;
  let bonuses = [];
  let touch = false;
  const m = findBonusGroup(head);
  // The bonus must follow a name; a leading "+1" is part of the weapon name.
  if (m && m.index > 0) {
    name = head.slice(0, m.index).trim();
    bonuses = m.bonuses.split('/').map((b) => Number(b.replaceAll(/\s+/g, '')));
    touch = m.touch;
  }

  let count = 1;
  const c = /^(\d+|two|three|four|five|six|eight)\s+(?=[a-z])/i.exec(name);
  if (c) {
    count = NUMBER_WORDS[c[1].toLowerCase()] || Number(c[1]);
    name = name.slice(c[0].length);
  }
  name = cleanName(name) || 'attack';
  const damage = bracket ? readDamage(bracket) : readDamage('');
  return { name, count, bonuses, touch, damage, text: raw };
}

/**
 * Reads a Melee or Ranged line's value into attack options.
 *
 * @param {string|null} text Line value after "Melee" or "Ranged".
 * @returns {object[][]} Options; each a list of attacks made together.
 */
export function readAttackLine(text) {
  if (!text) {
    return [];
  }
  return splitOnWord(text, 'or')
    .map((option) =>
      splitOnWord(option, 'and')
        .flatMap((p) => splitTopLevel(p, ','))
        .map(readAttack)
        .filter(Boolean)
    )
    .filter((option) => option.length > 0);
}
