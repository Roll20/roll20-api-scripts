// Reads the options of a !swap-tokens command.

/**
 * Parses a comma-separated list flag, supporting quoted and bare entries.
 *
 * Each member may be single-quoted, double-quoted, or bare (no commas within).
 * Empty members and whitespace-only entries are filtered silently.
 *
 * @param {string} content Full command content.
 * @param {RegExp} flagRegex Regex for the flag name.
 * @returns {string[]} Values, empty when the flag has none.
 */
export function parseCommaListFlag(content, flagRegex) {
  const match = flagRegex.exec(content);
  if (!match) {
    return [];
  }
  const [list] = content.slice(match.index + match[0].length).split(/\s--/, 1);
  return list
    .split(',')
    .map((part) =>
      part
        .trim()
        .replace(/^(['"])(.*)\1$/, '$2')
        .trim()
    )
    .filter(Boolean);
}

/**
 * Parses a string flag whose value may be quoted (allowing spaces) or unquoted.
 *
 * @param {string} content Full command content.
 * @param {RegExp} flagRegex Regex for the flag name.
 * @returns {string} Value, or an empty string when there is none.
 */
export function parseFreeStringFlag(content, flagRegex) {
  const match = new RegExp(
    String.raw`${flagRegex.source}\s+(?:"([^"]+)"|'([^']+)'|(\S+))`,
    'i'
  ).exec(content);
  return match ? (match[1] ?? match[2] ?? match[3]).trim() : '';
}

/**
 * Returns the word after a flag, without quotes or closing punctuation.
 *
 * @param {string} content Full command content.
 * @param {RegExp} flagRegex Regex for the flag name.
 * @returns {string|null} Value as typed, or null when the flag is not there or has no value.
 */
export function parseWordFlag(content, flagRegex) {
  const match = new RegExp(String.raw`${flagRegex.source}\s+(\S+)`, 'i').exec(content);
  if (!match || match[1].startsWith('--')) {
    return null;
  }
  return match[1].replaceAll(/^['"]|['".,;]{1,9}$/g, '');
}
