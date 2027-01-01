// Placeholders in a listener's commands, such as ${total} and ${field:key}.

import { expandMarkers } from './analyse.js';
import { toText } from './utils.js';

/**
 * Replaces ${name} and ${field:key} placeholders in a command. Unknown
 * placeholders are left alone, so roll template text is never changed.
 *
 * @param {string} command Command text.
 * @param {object} values Placeholder values.
 * @param {Function} [encode] Applied to each value, such as an HTML escape.
 * @returns {string} Command with values filled in.
 */
export function fillPlaceholders(command, values, encode = String) {
  const clean = (value) => encode(toText(value).replaceAll(/[\r\n]+/g, ' '));
  return String(command).replaceAll(/\$\{(\w+)(?::([^}]*))?\}/g, (match, name, arg) => {
    const key = name.toLowerCase();
    if (key === 'field') {
      const fields = values.fields || {};
      const wanted = toText(arg).toLowerCase();
      return Object.hasOwn(fields, wanted)
        ? clean(expandMarkers(fields[wanted], values.rolls || []))
        : '';
    }
    if (arg !== undefined || !Object.hasOwn(values, key) || key === 'fields' || key === 'rolls') {
      return match;
    }
    return clean(values[key]);
  });
}
