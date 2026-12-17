// Spell level lines: "3rd—", "0 (at will)—", "At will—", "1/day—",
// "Constant—", "3 rounds/day—". A hyphen counts as the dash only when no
// digit follows, so "1-2 brown bears" is not a level.

// The level labels, in the order they are tried.
const LEVEL_LABELS = [
  /^\d+(?:st|nd|rd|th)?/i,
  /^at will/i,
  /^constant/i,
  /^\d+\/(?:day|week|month|year|hour|round|minute)/i,
  /^\d+ (?:rounds?|minutes?|hours?)\/day/i,
];

// Line starts that also mark a level when lines are joined: "1/bloodrage".
const LOOSE_LEVEL_LABELS = [...LEVEL_LABELS, /^1\/[a-z]+/i];

/**
 * Skips white space.
 *
 * @param {string} text Text.
 * @param {number} from Where to start.
 * @returns {number} The index of the first other character.
 */
function skipSpace(text, from) {
  let i = from;
  while (i < text.length && /\s/.test(text[i])) {
    i++;
  }
  return i;
}

/**
 * Reads what follows a level label: an optional bracket, then the dash.
 *
 * @param {string} line Line.
 * @param {number} from The index after the label.
 * @returns {{labelEnd: number, rest: string}|null} Where the label (with its bracket) ends and the text after the dash, or null.
 */
function afterLabel(line, from) {
  let labelEnd = from;
  let i = skipSpace(line, from);
  if (line[i] === '(') {
    const close = line.indexOf(')', i);
    if (close >= 0) {
      labelEnd = close + 1;
      i = skipSpace(line, labelEnd);
    }
  }
  const dash = line[i] === '—' || (line[i] === '-' && !/\d/.test(line[i + 1] ?? ''));
  return dash ? { labelEnd, rest: line.slice(i + 1) } : null;
}

/**
 * Reads the start of a spell level line.
 *
 * @param {string} line Line.
 * @param {boolean} [loose] Also accept "1/<word>" labels.
 * @returns {{label: string, rest: string}|null} The level label (with any bracket) and the text after the dash, or null.
 */
export function readLevelStart(line, loose = false) {
  for (const re of loose ? LOOSE_LEVEL_LABELS : LEVEL_LABELS) {
    const m = re.exec(line);
    const after = m && afterLabel(line, m[0].length);
    if (after) {
      return { label: line.slice(0, after.labelEnd), rest: after.rest };
    }
  }
  return null;
}

/**
 * Reads a spell level line with spells after the dash.
 *
 * @param {string} line Line.
 * @returns {{label: string, spells: string}|null} Level label and the spell list, or null.
 */
export function readLevelLine(line) {
  const start = readLevelStart(line);
  const spells = start ? start.rest.trimStart() : '';
  return spells ? { label: start.label, spells } : null;
}
