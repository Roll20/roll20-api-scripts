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

// The attack bonus group just before the damage bracket, or at the end.
// Some copies add the word "melee" or "ranged" after it ("sting +10 melee (1d6+4)").
const BONUS_GROUP =
  /([+-]\d+(?:\s*\/\s*[+-]\d+)*)(\s+(?:melee\s+|ranged\s+)?touch)?(?:\s+(?:melee|ranged))?\s*(?=\(|$)/;

/**
 * Reads a damage expression's dice and modifier: "2d6+4", "1d8-1", "5".
 *
 * @param {string} text Text that starts with the expression.
 * @returns {{dice: string, rest: string}|null} Expression and the text after it.
 */
function readDiceExpression(text) {
  const m = /^\s*((?:\d+d\d+|\d+)(?:\s*[+-]\s*(?:\d+d\d+|\d+))*)/.exec(text);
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
    const tail = /\s*(\/.*)$/.exec(damage.type);
    if (tail) {
      const late = readCritical(tail[1]);
      damage.crit = { range: late.range, multi: late.multi };
      damage.type = damage.type.slice(0, tail.index).trim();
    }
  } else if (main.trim()) {
    // No dice: the bracket names an effect only ("grab", "swallow whole").
    damage.effects.push(main.trim());
  }
  for (const part of parts) {
    for (const piece of splitOnWord(part, 'and').flatMap((p) => splitTopLevel(p, ','))) {
      const more = readDiceExpression(piece);
      if (more && /\d+d\d+/.test(more.dice)) {
        damage.extra.push({ dice: more.dice, type: more.rest.trim() });
      } else {
        damage.effects.push(piece.trim());
      }
    }
  }
  return damage;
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
  let bracket = '';
  if (open !== -1) {
    // The damage bracket runs to its matching close.
    let depth = 0;
    let end = raw.length;
    for (let i = open; i < raw.length; i++) {
      if (raw[i] === '(') {
        depth++;
      } else if (raw[i] === ')') {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    bracket = raw.slice(open + 1, end).trim();
  }

  let name = head;
  let bonuses = [];
  let touch = false;
  const m = BONUS_GROUP.exec(head);
  // The bonus must follow a name; a leading "+1" is part of the weapon name.
  if (m && m.index > 0) {
    name = head.slice(0, m.index).trim();
    bonuses = m[1].split('/').map((b) => Number(b.replaceAll(/\s+/g, '')));
    touch = Boolean(m[2]);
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
