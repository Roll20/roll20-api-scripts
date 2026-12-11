import { ATTACKER_ANY, CONDITION_ADVANTAGE } from './constants.js';
import { t } from './i18n.js';

/**
 * One-click effect presets. Each preset pre-fills wizard arguments so the GM
 * only picks the tokens involved. `reasonKey` is the translation key for the
 * reason label shown in the Turn Tracker row.
 */
const PRESETS = Object.freeze({
  help: Object.freeze({
    id: 'help',
    labelKey: 'ui.preset.help.label',
    reasonKey: 'ui.preset.help.reason',
    condition: CONDITION_ADVANTAGE,
    args: Object.freeze({
      attacker: ATTACKER_ANY,
      once: 'true',
      duration: 'Start of source next turn',
    }),
  }),
});

// Reason labels of the Help preset that 1.4.0 retranslated. Conditions applied
// by an earlier version still carry the old word.
const RENAMED_REASONS = new Map([
  ['Auttaa', 'fi'],
  ['Довідка', 'uk'],
  ['עֶזרָה', 'he'],
  ['ヘルプ', 'ja'],
  ['돕다', 'ko'],
  ['幫助', 'zh-TW'],
]);

/**
 * Returns the present wording of a reason label, so that a condition saved
 * with an earlier translation still matches.
 *
 * @param {string} reason Reason label, may be empty.
 * @returns {string} Present label; unchanged unless it was retranslated.
 */
export function getPresentReason(reason) {
  const locale = RENAMED_REASONS.get(reason);
  return locale ? t(PRESETS.help.reasonKey, locale) : reason || '';
}

/**
 * Returns a preset by id.
 *
 * @param {string} id Preset id (case-insensitive).
 * @returns {object|null} Preset definition or null.
 */
export function getPreset(id) {
  return PRESETS[String(id || '').toLowerCase()] || null;
}

/**
 * Returns the presets usable with a game-system profile.
 *
 * @param {object} profile Active system profile.
 * @returns {object[]} Preset definitions whose effect type the system supports.
 */
export function getPresetsForProfile(profile) {
  const types = profile?.CUSTOM_EFFECT_TYPES || [];
  return Object.values(PRESETS).filter((preset) => types.includes(preset.condition));
}
