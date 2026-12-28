// ————— WHY A TARGET TAKES LESS OR MORE DAMAGE —————
// The hover text of a target's damage on the results card: what was rolled, and each thing that changed it.

import { isRtl } from './i18n.js';
import { getConfig } from './state.js';
import { setApart, tr } from './text.js';

/**
 * One damage type of a target: what was rolled, and what each rule made of it, in the order they were applied.
 *
 * @typedef {object} DamagePart
 * @property {number} rolled - The damage rolled.
 * @property {string} type - The damage type as the caster wrote it, or '' for none.
 * @property {Array<{amount: number, reason: string}>} steps - The damage after each rule, and the rule's text key.
 */

/**
 * The steps that changed the damage: a resistance to damage that is 0 already explains nothing.
 *
 * @param {DamagePart} part - One damage type.
 * @returns {Array<{amount: number, reason: string}>} The steps to show.
 */
const changesOf = ({ rolled, steps }) =>
  steps.filter((step, i) => step.amount !== (i === 0 ? rolled : steps[i - 1].amount));

/**
 * Explains a target's damage, such as "32 fire → 16 (resistance) → 8 (save passed)". Two damage types are explained
 * one after the other.
 *
 * @param {DamagePart[]} parts - The damage types of the target.
 * @returns {string} Plain text, or '' when the target takes exactly what was rolled.
 */
export const explainDamage = function (parts) {
  if (parts.every(({ rolled, steps }) => (steps.at(-1)?.amount ?? rolled) === rolled)) {
    return '';
  }
  const rtl = isRtl(getConfig().language);
  const arrow = rtl ? ' ← ' : ' → ';
  const text = parts
    .filter((part) => part.rolled !== 0 || changesOf(part).length > 0)
    .map((part) =>
      [
        `${setApart(part.rolled)} ${setApart(part.type)}`.trim(),
        ...changesOf(part).map(({ amount, reason }) => `${setApart(amount)} (${tr(reason)})`),
      ].join(arrow),
    )
    .join('; ');
  //the hover box itself runs left to right, whatever the language of the card
  return rtl ? `\u2067${text}\u2069` : text;
};
