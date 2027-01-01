// Turns a Roll20 chat message into a plain description of what it contains:
// who sent it, its roll template and fields, its text, and every roll with
// its dice. Pure functions only, so the matcher and tests need no Roll20.

import { isBeaconCard, parseBeaconCard } from './beacon.js';
import { decodeEntities, isRecord, stripGmSuffix, stripTags, toText } from './utils.js';

// Marker Roll20 leaves in message content where each inline roll was.
const INLINE_MARKER = /\$\[\[(\d+)\]\]/g;

// Roll message types whose content is a JSON description of a /roll.
const ROLL_RESULT_TYPES = new Set([
  'rollresult',
  'gmrollresult',
  'secretrollresult',
  'supersecretrollresult',
]);

// Message properties every chat message may carry; anything else is shown
// by the inspector as extra data.
const STANDARD_KEYS = new Set([
  'who',
  'playerid',
  'type',
  'content',
  'origRoll',
  'inlinerolls',
  'rolltemplate',
  'target',
  'target_name',
  'selected',
  'avatar',
]);

// Template fields that hold the rolling character's name on common sheets.
const CHARACTER_FIELDS = ['charname', 'character_name', 'character', 'actor'];

/**
 * Reads the character name the D&D 5E by Roll20 (2014) sheet writes after its
 * template fields (`… {{range=150 feet}} charname=Alice`). Chat doesn't show
 * it, and the roll is sent under the player's name unless they speak as the
 * character.
 *
 * @param {string} content Message content with a roll template.
 * @returns {string} Name, or ''.
 */
function trailingCharacterName(content) {
  const tail = content.slice(content.lastIndexOf('}}') + 2);
  const at = ` ${tail}`.indexOf(' charname=');
  return at < 0 ? '' : tail.slice(at + 'charname='.length).trim();
}

/**
 * Compares two numbers with a Roll20 comparison operator.
 *
 * @param {number} value Value to test.
 * @param {string} comp Operator ('>=', '<=', '==', '=', '>', '<').
 * @param {number} point Value to compare against.
 * @returns {boolean} Result.
 */
export function compare(value, comp, point) {
  switch (comp) {
    case '>=':
      return value >= point;
    case '<=':
      return value <= point;
    case '>':
      return value > point;
    case '<':
      return value < point;
    case '=':
    case '==':
      return value === point;
    default:
      return false;
  }
}

/**
 * Returns true when a value meets any of Roll20's custom crit/fumble ranges.
 *
 * @param {number} value Die value.
 * @param {*} ranges Roll20 ranges ([{comp, point}]).
 * @returns {boolean} True when it meets one.
 */
function meetsAny(value, ranges) {
  return Array.isArray(ranges) && ranges.some((r) => compare(value, r?.comp, Number(r?.point)));
}

/**
 * Collects the dice and table results of one roll part, recursing into groups.
 *
 * @param {object} part Roll20 roll part (type R, G, M, C or L).
 * @param {object} out Accumulator: {dice, tableItems, targets}.
 * @returns {void}
 */
function collectPart(part, out) {
  if (!isRecord(part)) {
    return;
  }
  if (part.type === 'G' && Array.isArray(part.rolls)) {
    // A group's rolls are lists of parts (or single parts).
    for (const inner of part.rolls.flat()) {
      collectPart(inner, out);
    }
  } else if (part.type === 'R' && Array.isArray(part.results)) {
    if (part.table) {
      collectTableItems(part, out);
    } else {
      collectDice(part, out);
    }
  }
}

/**
 * Collects the item names a rollable table roll drew.
 *
 * @param {object} part Roll20 roll part with a table.
 * @param {object} out Accumulator: {dice, tableItems, targets}.
 * @returns {void}
 */
function collectTableItems(part, out) {
  for (const result of part.results) {
    const name = toText(result?.tableItem?.name);
    if (name && !result.d) {
      out.tableItems.push(name);
    }
  }
}

/**
 * Returns the value of a die that still counts: dropped (kh/kl, d) and
 * rerolled dice do not.
 *
 * @param {*} result Roll20 die result.
 * @returns {number|null} Value, or null when the die does not count.
 */
function keptValue(result) {
  if (!isRecord(result) || result.d || result.r) {
    return null;
  }
  const value = Number(result.v);
  return Number.isFinite(value) ? value : null;
}

/**
 * Decides whether a die is a crit or a fumble. Beacon rolls mark that
 * themselves; otherwise Roll20's cs/cf ranges or the plain face decide.
 *
 * @param {*} marked The die's own isCrit/isFumble flag, if any.
 * @param {boolean} numeric Whether the die has numbered faces.
 * @param {number} value Die value.
 * @param {*} ranges Roll20 custom ranges (customCrit/customFumble).
 * @param {number} face The face that counts without ranges.
 * @returns {boolean} True when it is.
 */
function judgeFace(marked, numeric, value, ranges, face) {
  if (typeof marked === 'boolean') {
    return marked;
  }
  if (!numeric) {
    return false;
  }
  return ranges ? meetsAny(value, ranges) : value === face;
}

/**
 * Collects the dice of a plain roll part.
 *
 * @param {object} part Roll20 roll part (type R, not a table).
 * @param {object} out Accumulator: {dice, tableItems, targets}.
 * @returns {void}
 */
function collectDice(part, out) {
  const mods = isRecord(part.mods) ? part.mods : {};
  const sides = Number(part.sides);
  // Fate dice and other non-numeric dice have no crit or fumble face.
  const numeric = Number.isFinite(sides) && sides > 1 && !part.fate;
  const success = isRecord(mods.success) ? mods.success : null;
  if (success) {
    out.targets.push({ comp: success.comp, point: Number(success.point) });
  }
  for (const result of part.results) {
    const value = keptValue(result);
    if (value === null) {
      continue;
    }
    out.dice.push({
      sides: numeric ? sides : null,
      value,
      crit: judgeFace(result.isCrit, numeric, value, mods.customCrit, sides),
      fumble: judgeFace(result.isFumble, numeric, value, mods.customFumble, 1),
      success: success ? compare(value, success.comp, Number(success.point)) : null,
    });
  }
}

/**
 * Describes one Roll20 roll result object.
 *
 * @param {number} index Inline roll index (0 for /roll messages).
 * @param {string} expression Roll expression as typed.
 * @param {object} results Roll20 results object ({total, rolls}).
 * @returns {object} Roll description.
 */
export function describeRoll(index, expression, results) {
  const out = { dice: [], tableItems: [], targets: [] };
  for (const part of Array.isArray(results?.rolls) ? results.rolls : []) {
    collectPart(part, out);
  }
  const total = Number(results?.total);
  return {
    index,
    expression: toText(expression),
    total: Number.isFinite(total) ? total : null,
    dice: out.dice,
    tableItems: out.tableItems,
    hasTarget: out.targets.length > 0,
  };
}

/**
 * Parses the {{key=value}} fields of a roll template message.
 *
 * @param {string} content Message content.
 * @returns {object} Fields keyed by lower-case name.
 */
export function parseTemplateFields(content) {
  // No prototype, so a field may have any name, such as "constructor".
  const fields = Object.create(null);
  const text = String(content);
  let from = 0;
  for (let open = text.indexOf('{{'); open >= 0; open = text.indexOf('{{', from)) {
    const close = text.indexOf('}}', open + 2);
    if (close < 0) {
      break;
    }
    const inner = text.slice(open + 2, close);
    const equals = inner.indexOf('=');
    const name = equals < 0 ? inner : inner.slice(0, equals);
    // A name is at least one character and never contains "}".
    if (!name || name.includes('}')) {
      from = open + 1;
      continue;
    }
    const key = (name.trim() || name).toLowerCase();
    if (!(key in fields)) {
      fields[key] = equals < 0 ? '' : toText(inner.slice(equals + 1));
    }
    from = close + 2;
  }
  return { ...fields };
}

/**
 * Replaces inline roll markers with each roll's visible result: table item
 * names for table rolls, otherwise the total.
 *
 * @param {string} text Text with $[[n]] markers.
 * @param {object[]} rolls Roll descriptions.
 * @returns {string} Text with results.
 */
export function expandMarkers(text, rolls) {
  return String(text).replaceAll(INLINE_MARKER, (marker, index) => {
    const roll = rolls.find((r) => r.index === Number(index));
    if (!roll) {
      return marker;
    }
    if (roll.tableItems.length > 0) {
      return roll.tableItems.join(', ');
    }
    return roll.total === null ? marker : String(roll.total);
  });
}

/**
 * Returns the roll a template field holds when the field is just one inline
 * roll, such as {{r1=$[[0]]}}.
 *
 * @param {string|undefined} value Field value.
 * @param {object[]} rolls Roll descriptions.
 * @returns {object|null} Roll description, or null.
 */
function soleRollIn(value, rolls) {
  const match = /^\s{0,20}\$\[\[(\d{1,4})\]\]\s{0,20}$/.exec(toText(value));
  return match ? rolls.find((r) => r.index === Number(match[1])) || null : null;
}

/**
 * Marks the r2 roll the D&D 5E by Roll20 (2014) sheet did not keep. That
 * sheet always rolls the d20 twice ({{r1}} and {{r2}}) and says which counts
 * with {{normal=1}} (r1 only; r2 is hidden), {{advantage=1}} (the higher) or
 * {{disadvantage=1}} (the lower). With {{always=1}} both are shown and the
 * player chooses, so both count.
 *
 * @param {object} fields Template fields.
 * @param {object[]} rolls Roll descriptions (changed in place).
 * @returns {void}
 */
export function markUnkeptRolls(fields, rolls) {
  const r1 = soleRollIn(fields.r1, rolls);
  const r2 = soleRollIn(fields.r2, rolls);
  if (!r1 || !r2 || r1 === r2 || r1.total === null || r2.total === null) {
    return;
  }
  if ('normal' in fields) {
    r2.unkept = 'normal';
  } else if ('advantage' in fields) {
    (r2.total > r1.total ? r1 : r2).unkept = 'advantage';
  } else if ('disadvantage' in fields) {
    (r2.total < r1.total ? r1 : r2).unkept = 'disadvantage';
  }
}

/**
 * Converts message HTML to searchable plain text.
 *
 * @param {string} text Content.
 * @returns {string} Plain text.
 */
function toPlainText(text) {
  // Each line trimmed, blank lines dropped, runs of spaces made one.
  return decodeEntities(stripTags(String(text).replaceAll(/<br\s*\/?>/gi, '\n')))
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')
    .replaceAll(/[ \t]+/g, ' ');
}

/**
 * Returns a template field of an analysed message as readable text, with its
 * inline rolls replaced by their results. Field names ignore case.
 *
 * @param {object} message Analysed message.
 * @param {string} name Field name.
 * @returns {string} Field text, or an empty string when the field is missing.
 */
export function readField(message, name) {
  const fields = message?.fields || {};
  const wanted = toText(name).toLowerCase();
  const key = Object.keys(fields).find((k) => k.toLowerCase() === wanted);
  return key === undefined ? '' : toPlainText(expandMarkers(fields[key], message.rolls || []));
}

/**
 * Parses JSON, or returns null.
 *
 * @param {string} text JSON text.
 * @returns {*} Parsed value, or null when it is not JSON.
 */
function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Reads the classic rolls of a message: a /roll result, or inline rolls.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} type Message type.
 * @param {string} content Message content.
 * @returns {{rolls: object[], raw: string}} Rolls, and the content with a
 *          $[[0]] marker for a /roll result.
 */
function readRolls(msg, type, content) {
  if (ROLL_RESULT_TYPES.has(type)) {
    const parsed = parseJson(content);
    return isRecord(parsed)
      ? {
          rolls: [describeRoll(0, msg.origRoll, parsed)],
          raw: `${toText(msg.origRoll)} = $[[0]]`,
        }
      : { rolls: [], raw: content };
  }
  const rolls = Array.isArray(msg?.inlinerolls)
    ? msg.inlinerolls.map((roll, index) => describeRoll(index, roll?.expression, roll?.results))
    : [];
  return { rolls, raw: content };
}

/**
 * Reads the rolls Beacon sheets send as msg.rolls, keyed by roll name.
 *
 * @param {object} rolls msg.rolls.
 * @returns {object[]} Roll descriptions.
 */
function readNamedRolls(rolls) {
  return Object.values(rolls)
    .filter(isRecord)
    .map((roll, index) => ({
      ...describeRoll(index, roll.expression, roll.results),
      name: toText(roll.rollName),
    }));
}

/**
 * Adds what a Beacon sheet says was rolled, such as
 * {action: 'repeating_attack', args: [id, 'attack', 'dmg']}, as the fields
 * "action" and "args".
 *
 * @param {object} msg Roll20 chat message.
 * @param {object} fields Template fields (changed in place).
 * @returns {void}
 */
function addActionFields(msg, fields) {
  if (!isRecord(msg?.action)) {
    return;
  }
  fields.action = toText(msg.action.action);
  if (Array.isArray(msg.action.args)) {
    fields.args = msg.action.args.map(toText).join(' ');
  }
}

/**
 * Combines a message's rolls with those read from its Beacon card. The
 * card's headline result includes the sheet's bonuses; the Base roll's own
 * total is only the dice.
 *
 * @param {object[]} rolls Rolls from the message.
 * @param {object[]} cardRolls Rolls read from the card.
 * @returns {object[]} Rolls to use.
 */
function mergeCardRolls(rolls, cardRolls) {
  if (rolls.length === 0) {
    return cardRolls;
  }
  const isBase = (roll) => toText(roll.name).toLowerCase() === 'base';
  const base = cardRolls.find(isBase);
  if (base) {
    for (const roll of rolls.filter(isBase)) {
      roll.total = base.total;
    }
  }
  return rolls;
}

/**
 * Describes a chat message.
 *
 * @param {object} msg Roll20 chat message.
 * @param {object} [extra] Facts only Roll20 can supply.
 * @param {string} [extra.playerName] Display name of the sending player.
 * @returns {object} Message description.
 */
export function analyseMessage(msg, extra = {}) {
  const type = toText(msg?.type);
  const content = typeof msg?.content === 'string' ? msg.content : '';
  const read = readRolls(msg, type, content);
  const raw = read.raw;
  let rolls = read.rolls;

  let template = toText(msg?.rolltemplate);
  let fields = template ? parseTemplateFields(content) : {};
  if (template) {
    markUnkeptRolls(fields, rolls);
  }
  const who = stripGmSuffix(msg?.who);
  const characterField =
    CHARACTER_FIELDS.map((key) => fields[key]).find(Boolean) ||
    (template && trailingCharacterName(content));
  let character = characterField ? toPlainText(expandMarkers(characterField, rolls)) : who;

  if (rolls.length === 0 && isRecord(msg?.rolls)) {
    rolls = readNamedRolls(msg.rolls);
  }
  addActionFields(msg, fields);
  if (isBeaconCard(content)) {
    const card = parseBeaconCard(content);
    template = template || card.template;
    fields = { ...card.fields, ...fields };
    character = card.character || character;
    rolls = mergeCardRolls(rolls, card.rolls);
  }

  return {
    type,
    who,
    playerId: toText(msg?.playerid),
    playerName: toText(extra.playerName),
    characterId: toText(msg?.characterId || msg?.rolledByCharacterId),
    character,
    template,
    fields,
    // Content with $[[n]] markers, used to find which rolls a text matched.
    raw,
    // Readable text: markers replaced by results, HTML removed.
    text: toPlainText(expandMarkers(raw, rolls)),
    rolls,
    // Every property Roll20 sent, so the inspector can show unexpected ones.
    keys: Object.keys(msg || {}).sort(),
    // Properties beyond the classic ones (Beacon sends rolls, action, …), for the inspector.
    extras: Object.fromEntries(
      Object.entries(msg || {}).filter(([key]) => !STANDARD_KEYS.has(key))
    ),
  };
}
