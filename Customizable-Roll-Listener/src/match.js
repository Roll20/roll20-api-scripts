// Decides whether a listener matches an analysed chat message. Pure
// functions only, so the inspector can explain a verdict and tests need no
// Roll20.

import { compare, readField } from './analyse.js';
import { TEMPLATE_NONE } from './constants.js';
import { escapeRegExp, toText } from './utils.js';

// Placeholder a listener's text uses for "an inline roll goes here".
export const ROLL_PLACEHOLDER = '##';

const MARKER_PATTERN = String.raw`\$\[\[\d+\]\]`;
const MARKER_GLOBAL = /\$\[\[(\d+)\]\]/g;

/**
 * Parses a comparison typed by the GM: "15", "=15", ">=15", ">15", "<=5",
 * "<5" or a range "19-20".
 *
 * @param {*} raw Raw text.
 * @returns {{test: (n: number) => boolean, text: string}|null} Parsed check, or
 *          null when the text is empty or invalid.
 */
export function parseComparison(raw) {
  const text = toText(raw).replaceAll(/\s+/g, '');
  if (!text) {
    return null;
  }
  const range = /^(-?\d+)(?:\.\.|-)(-?\d+)$/.exec(text);
  if (range) {
    const low = Number(range[1]);
    const high = Number(range[2]);
    const [min, max] = low <= high ? [low, high] : [high, low];
    return { test: (n) => n >= min && n <= max, text: `${min}-${max}` };
  }
  const single = /^(>=|<=|==|=|>|<)?(-?\d+)$/.exec(text);
  if (!single) {
    return null;
  }
  const comp = single[1] || '=';
  const point = Number(single[2]);
  return {
    test: (n) => compare(n, comp, point),
    text: `${comp === '==' ? '=' : comp}${point}`,
  };
}

/**
 * Parses a die-size filter: "auto", "any", "20" or "d20".
 *
 * @param {*} raw Raw text.
 * @returns {string|number|null} 'auto', 'any', a die size, or null when invalid.
 */
export function parseDice(raw) {
  const text = toText(raw).toLowerCase();
  if (!text || text === 'auto') {
    return 'auto';
  }
  if (text === 'any' || text === 'all') {
    return 'any';
  }
  const match = /^d?(\d+)$/.exec(text);
  return match && Number(match[1]) > 1 ? Number(match[1]) : null;
}

/**
 * Compiles one text term into a regular expression. In plain mode the term
 * is literal text; in either mode "##" stands for an inline roll.
 *
 * @param {string} term Term typed by the GM.
 * @param {boolean} regex Whether the term is a regular expression.
 * @returns {RegExp} Compiled pattern (case-insensitive, global).
 * @throws {SyntaxError} When a regular expression is invalid.
 */
export function compileTerm(term, regex) {
  const pieces = String(term).split(ROLL_PLACEHOLDER);
  const source = pieces.map((piece) => (regex ? piece : escapeRegExp(piece))).join(MARKER_PATTERN);
  return new RegExp(source, 'gi');
}

/**
 * Returns the first invalid regular expression in a list of terms.
 *
 * @param {string[]} terms Terms.
 * @returns {{term: string, error: string}|null} The problem, or null when all compile.
 */
export function findInvalidTerm(terms) {
  for (const term of terms) {
    try {
      compileTerm(term, true);
    } catch (err) {
      return { term, error: err?.message || String(err) };
    }
  }
  return null;
}

/**
 * Looks for every text term in a message.
 *
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @returns {{ok: boolean, rollIndexes: Set<number>, usedPlaceholder: boolean}}
 *          Whether every term was found, and the inline rolls the terms' "##"
 *          placeholders matched.
 */
export function matchText(listener, message) {
  const rollIndexes = new Set();
  let usedPlaceholder = false;
  for (const term of listener.text) {
    const hasPlaceholder = term.includes(ROLL_PLACEHOLDER);
    usedPlaceholder ||= hasPlaceholder;
    if (!termFound(term, hasPlaceholder, listener.regex, message, rollIndexes)) {
      return { ok: false, rollIndexes, usedPlaceholder };
    }
  }
  return { ok: true, rollIndexes, usedPlaceholder };
}

/**
 * Looks for one text term in a message. A term with "##" is searched in the
 * raw content and adds the inline rolls it matched to rollIndexes; a term
 * without one may also be found in the readable text, so roll totals and
 * rollable table results can be matched.
 *
 * @param {string} term Term typed by the GM.
 * @param {boolean} hasPlaceholder Whether the term contains "##".
 * @param {boolean} regex Whether the term is a regular expression.
 * @param {object} message Analysed message.
 * @param {Set<number>} rollIndexes Matched inline rolls (added to).
 * @returns {boolean} True when the term was found.
 */
function termFound(term, hasPlaceholder, regex, message, rollIndexes) {
  let pattern;
  try {
    pattern = compileTerm(term, regex);
  } catch {
    return false;
  }
  const hits = [...message.raw.matchAll(pattern)].filter((hit) => hit[0].length > 0);
  if (hasPlaceholder) {
    for (const hit of hits) {
      for (const marker of hit[0].matchAll(MARKER_GLOBAL)) {
        rollIndexes.add(Number(marker[1]));
      }
    }
    return hits.length > 0;
  }
  pattern.lastIndex = 0;
  return hits.length > 0 || pattern.test(message.text);
}

/**
 * Returns true when any of a listener's excluded pieces of text appears in
 * a message, searched like its text: the raw content, then the readable
 * text.
 *
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @returns {boolean} True when an excluded piece is found.
 */
export function matchExclude(listener, message) {
  return listener.exclude.some((term) => {
    let pattern;
    try {
      pattern = compileTerm(term, listener.regex);
    } catch {
      return false;
    }
    const found = (source) => [...source.matchAll(pattern)].some((hit) => hit[0].length > 0);
    return found(message.raw) || found(message.text);
  });
}

/**
 * Parses a template field condition such as "subcategory=Attack" or
 * "title~sword".
 *
 * @param {string} term Condition typed by the GM.
 * @returns {{name: string, op: string, value: string}|null} Parsed condition,
 *          or null when it has no field name or operator.
 */
export function parseFieldTerm(term) {
  // Name, operator (= is, != is not, ~ contains, !~ does not contain) and value.
  const text = toText(term).trim();
  const at = text.search(/[=~!]/);
  if (at < 1) {
    return null;
  }
  let op = text[at];
  if (op === '!') {
    op += text[at + 1] ?? '';
    if (op !== '!=' && op !== '!~') {
      return null;
    }
  }
  return { name: text.slice(0, at).trim(), op, value: text.slice(at + op.length).trim() };
}

/**
 * Returns the first field condition that cannot be used: one without a
 * field name and operator, or, in regular expression mode, a ~ value that
 * does not compile.
 *
 * @param {string[]} terms Conditions.
 * @param {boolean} regex Whether ~ values are regular expressions.
 * @returns {{term: string, error: string}|null} The problem (error is empty
 *          when the condition cannot be read at all), or null.
 */
export function findInvalidField(terms, regex) {
  for (const term of terms) {
    const parsed = parseFieldTerm(term);
    if (!parsed) {
      return { term, error: '' };
    }
    if (regex && parsed.op.endsWith('~')) {
      try {
        new RegExp(parsed.value, 'i');
      } catch (err) {
        return { term: parsed.value, error: err?.message || String(err) };
      }
    }
  }
  return null;
}

/**
 * Checks every template field condition of a listener. A missing field
 * counts as empty, and comparisons ignore case.
 *
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @returns {boolean} True when every condition holds.
 */
export function matchFields(listener, message) {
  return listener.fields.every((term) => {
    const parsed = parseFieldTerm(term);
    if (!parsed) {
      return false;
    }
    const actual = readField(message, parsed.name).toLowerCase();
    const value = parsed.value.toLowerCase();
    let found;
    if (parsed.op.endsWith('=')) {
      found = actual === value;
    } else if (listener.regex) {
      try {
        found = new RegExp(parsed.value, 'i').test(actual);
      } catch {
        return false;
      }
    } else {
      found = actual.includes(value);
    }
    return parsed.op.startsWith('!') ? !found : found;
  });
}

/**
 * Returns true when a name list contains a name (case-insensitive).
 *
 * @param {string[]} list Names.
 * @param {...string} names Names to look for.
 * @returns {boolean} True when one is listed.
 */
function listHas(list, ...names) {
  const wanted = new Set(list.map((n) => n.toLowerCase()));
  return names.some((name) => name && wanted.has(name.toLowerCase()));
}

/**
 * Returns the dice of a roll a listener's checks look at.
 *
 * @param {object} roll Roll description.
 * @param {string|number} dice Die-size filter ('any' or a size).
 * @returns {object[]} Dice.
 */
function diceFor(roll, dice) {
  return dice === 'any' ? roll.dice : roll.dice.filter((d) => d.sides === dice);
}

/**
 * Checks one roll against a listener's roll conditions.
 *
 * @param {object} roll Roll description.
 * @param {object} checks Parsed checks.
 * @returns {string|null} The matched result ('' when none was asked for), or
 *          null when the roll fails.
 */
function checkRoll(roll, checks) {
  const dice = diceFor(roll, checks.dice);
  if (checks.total && (roll.total === null || !checks.total.test(roll.total))) {
    return null;
  }
  if (checks.natural && !dice.some((d) => checks.natural.test(d.value))) {
    return null;
  }
  if (checks.results.length === 0) {
    return '';
  }
  const scored = dice.filter((d) => d.success !== null);
  const found = checks.results.find((result) => {
    switch (result) {
      case 'crit':
        return dice.some((d) => d.crit);
      case 'fumble':
        return dice.some((d) => d.fumble);
      case 'success':
        return scored.some((d) => d.success);
      case 'fail':
        return roll.hasTarget && !scored.some((d) => d.success);
      default:
        return false;
    }
  });
  return found ?? null;
}

/**
 * Returns true when a message's type is one a listener listens to. Without a
 * list, every type but 'api' (Mod commands) counts.
 *
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @returns {boolean} True when the type matches.
 */
function typeMatches(listener, message) {
  return listener.types.length > 0 ? listener.types.includes(message.type) : message.type !== 'api';
}

/**
 * Returns true when a message uses one of a listener's roll templates.
 *
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @returns {boolean} True when it does, or when the listener has no list.
 */
function templateMatches(listener, message) {
  if (listener.templates.length === 0) {
    return true;
  }
  const template = message.template.toLowerCase();
  return listener.templates.some((t) =>
    t.toLowerCase() === TEMPLATE_NONE ? !template : t.toLowerCase() === template
  );
}

/**
 * Returns the first of a listener's message filters (everything but text and
 * roll checks) that a message fails.
 *
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @returns {string} The failed filter's reason, or '' when all pass.
 */
function failedFilter(listener, message) {
  const filters = [
    ['disabled', () => listener.enabled],
    ['type', () => typeMatches(listener, message)],
    ['template', () => templateMatches(listener, message)],
    [
      'who',
      () => listener.who.length === 0 || listHas(listener.who, message.who, message.character),
    ],
    [
      'player',
      () => listener.players.length === 0 || listHas(listener.players, message.playerName),
    ],
    ['field', () => listener.fields.length === 0 || matchFields(listener, message)],
  ];
  return filters.find(([, passes]) => !passes())?.[0] ?? '';
}

/**
 * Picks the die size auto checks look at. Most crit and fumble rules are
 * about the d20, so when the rolls include one, damage dice rolling their
 * highest face do not count as crits. Beacon sheets post damage on its own
 * card; its dice are never crits.
 *
 * @param {object} message Analysed message.
 * @param {object[]} scope Rolls being checked.
 * @returns {number|string} 20 or 'any'.
 */
function autoDice(message, scope) {
  const damageCard = /^damage$/i.test(message.fields?.subcategory || '');
  return damageCard || scope.some((r) => r.dice.some((d) => d.sides === 20)) ? 20 : 'any';
}

/**
 * Tests a listener against an analysed message.
 *
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @returns {{ok: boolean, reason: string, roll: object|null, result: string}}
 *          Verdict. `reason` names the first filter that failed.
 */
export function matchListener(listener, message) {
  const fail = (reason) => ({ ok: false, reason, roll: null, result: '' });

  const failed = failedFilter(listener, message);
  if (failed) {
    return fail(failed);
  }

  const text = matchText(listener, message);
  if (!text.ok) {
    return fail('text');
  }
  if (listener.exclude.length > 0 && matchExclude(listener, message)) {
    return fail('exclude');
  }

  const checks = {
    results: listener.results,
    total: parseComparison(listener.total),
    natural: parseComparison(listener.natural),
    dice: parseDice(listener.dice) ?? 'auto',
  };
  const needsRoll = checks.results.length > 0 || checks.total || checks.natural;
  // A listener that names a roll with "##" checks that roll; otherwise rolls
  // the sheet did not keep (the hidden or losing d20 of a 2014 sheet) are left out.
  const scope = text.usedPlaceholder
    ? message.rolls.filter((r) => text.rollIndexes.has(r.index))
    : message.rolls.filter((r) => !r.unkept);
  if (!needsRoll) {
    return { ok: true, reason: '', roll: scope[0] || null, result: '' };
  }
  if (checks.dice === 'auto') {
    checks.dice = autoDice(message, scope);
  }
  for (const roll of scope) {
    const result = checkRoll(roll, checks);
    if (result !== null) {
      return { ok: true, reason: '', roll, result };
    }
  }
  return fail('roll');
}
