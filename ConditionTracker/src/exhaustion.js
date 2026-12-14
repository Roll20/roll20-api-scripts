// Exhaustion: one levelled Saved Effect per creature in D&D 5e, shown with a
// summary of what its level does under the rules the GM picked
// (exhaustionRules: 2024, 2014 or homebrew). Condition Tracker only shows
// the rules; the table, or a sheet integration the GM sets up as triggers,
// applies them.

import {
  CONDITION_EXHAUSTION,
  EXHAUSTION_MAX_LEVEL,
  EXHAUSTION_RULES_2014,
  EXHAUSTION_RULES_HOMEBREW,
} from './constants.js';
import { t } from './i18n.js';
import { getConfig } from './state.js';
import { toText } from './utils.js';

/**
 * Returns what an Exhaustion level does under the GM's chosen rules.
 *
 * @param {number} level Exhaustion level, 1 to 6.
 * @param {string} locale Locale.
 * @returns {string} Rules summary.
 */
export function exhaustionSummary(level, locale) {
  const config = getConfig();
  const n = Math.min(Math.max(Math.trunc(level) || 0, 0), EXHAUSTION_MAX_LEVEL);
  if (n === 0) return '';
  if (config.exhaustionRules === EXHAUSTION_RULES_HOMEBREW) {
    const text = toText(config.exhaustionHomebrew);
    return text
      ? text.replaceAll('{level}', String(n))
      : t('ui.exhaustion.noHomebrew', locale, { level: n });
  }
  if (n === EXHAUSTION_MAX_LEVEL) {
    return t('ui.exhaustion.death', locale);
  }
  if (config.exhaustionRules === EXHAUSTION_RULES_2014) {
    const steps = [];
    for (let step = 1; step <= n; step += 1) {
      steps.push(t(`ui.exhaustion.rules2014.l${step}`, locale));
    }
    return steps.join('; ');
  }
  return t('ui.exhaustion.rules2024', locale, { d20: 2 * n, speed: 5 * n });
}

/**
 * Returns the rules summary of a saved effect: Exhaustion's comes from its
 * level, any other's is the text the GM wrote.
 *
 * @param {object} effect Saved effect.
 * @param {string} locale Locale.
 * @returns {string} Summary, or ''.
 */
export function effectSummary(effect, locale) {
  if (effect.condition === CONDITION_EXHAUSTION && effect.level > 0) {
    return toText(effect.summary) || exhaustionSummary(effect.level, locale);
  }
  return toText(effect.summary);
}
