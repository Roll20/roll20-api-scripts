// Works out how one swap looks: the saved settings, then a preset, then the
// old options, then the options typed with the command.

import { whisperError, whisperWarning } from './chat.js';
import {
  ALLOWED_PRESETS,
  FLAG_DESTINATION_DELAY,
  FLAG_DESTINATION_FX,
  FLAG_DESTINATION_TIME,
  FLAG_LEGACY_BEAM_FX,
  FLAG_LEGACY_BURST_FX,
  FLAG_LEGACY_DURATION,
  FLAG_LEGACY_MODE,
  FLAG_ORIGIN_FX,
  FLAG_ORIGIN_TIME,
  FLAG_PRESET,
  FLAG_SWAP_DELAY,
  FLAG_TRAVEL_FX,
  FLAG_TRAVEL_MODE,
  FLAG_TRAVEL_TIME,
  FX_PRESETS,
  SETTING_CHOICES,
  SWAP_KEYS,
  TIME_KEYS,
  TIME_MAX,
  TIME_MIN,
} from './constants.js';
import { t } from './i18n.js';
import { parseWordFlag } from './parsers.js';
import { getLang, getState } from './state.js';
import { parseSeconds } from './utils.js';

const LEGACY_MODES = { beams: 'lightning', transport: 'transport' };

// Options from version 1 and what replaced them.
const LEGACY_FLAGS = [
  [FLAG_LEGACY_BEAM_FX, '--beam-fx', 'travelFx', '--travel-fx'],
  [FLAG_LEGACY_BURST_FX, '--burst-fx', 'destinationFx', '--destination-fx'],
  [FLAG_LEGACY_DURATION, '--duration', 'swapDelay', '--swap-delay'],
];

const FLAGS = [
  [FLAG_ORIGIN_FX, '--origin-fx', 'originFx'],
  [FLAG_TRAVEL_FX, '--travel-fx', 'travelFx'],
  [FLAG_TRAVEL_MODE, '--travel-mode', 'travelMode'],
  [FLAG_DESTINATION_FX, '--destination-fx', 'destinationFx'],
  [FLAG_ORIGIN_TIME, '--origin-time', 'originTime'],
  [FLAG_TRAVEL_TIME, '--travel-time', 'travelTime'],
  [FLAG_DESTINATION_TIME, '--destination-time', 'destinationTime'],
  [FLAG_SWAP_DELAY, '--swap-delay', 'swapDelay'],
  [FLAG_DESTINATION_DELAY, '--destination-delay', 'destinationDelay'],
];

/**
 * Reads one option into the swap's look, or whispers what is wrong with it.
 *
 * @param {object} ctx Command context (see buildSwapConfig).
 * @param {RegExp} flag Option to look for.
 * @param {string} name Option as typed, for messages.
 * @param {string} key Setting it changes.
 * @returns {void}
 */
function applyFlag(ctx, flag, name, key) {
  const typed = parseWordFlag(ctx.content, flag);
  if (typed === null) {
    return;
  }
  if (TIME_KEYS.includes(key)) {
    const seconds = parseSeconds(typed, TIME_MIN, TIME_MAX);
    if (seconds === null) {
      ctx.refuse(t('errors.range', ctx.lang, { option: name, min: TIME_MIN, max: TIME_MAX }));
      return;
    }
    ctx.accept({ [key]: seconds });
    return;
  }
  ctx.choose(name, typed, SETTING_CHOICES[key], (value) => ({ [key]: value }));
}

/**
 * Works out the look of a swap.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {{config: object, valid: number, invalid: number}} The look, and how many
 *   options were accepted and refused.
 */
export function buildSwapConfig(msg) {
  const lang = getLang();
  const saved = getState();
  const result = {
    config: Object.fromEntries(SWAP_KEYS.map((key) => [key, saved[key]])),
    valid: 0,
    invalid: 0,
  };
  const ctx = {
    content: msg.content,
    lang,
    accept(values) {
      Object.assign(result.config, values);
      result.valid++;
    },
    refuse(text) {
      result.invalid++;
      whisperError(msg.playerid, text);
    },
    choose(option, typed, choices, toValues) {
      const value = typed.toLowerCase();
      if (choices.includes(value)) {
        ctx.accept(toValues(value));
        return;
      }
      ctx.refuse(t('errors.invalid', lang, { value: typed, option, choices: choices.join(', ') }));
    },
  };
  const deprecated = (old, replacement) =>
    whisperWarning(msg.playerid, t('messages.deprecated', lang, { old, new: replacement }));

  const preset = parseWordFlag(msg.content, FLAG_PRESET);
  if (preset !== null) {
    ctx.choose('--preset', preset, ALLOWED_PRESETS, (name) => FX_PRESETS[name]);
  }

  const mode = parseWordFlag(msg.content, FLAG_LEGACY_MODE);
  if (mode !== null) {
    ctx.choose('--mode', mode, Object.keys(LEGACY_MODES), (name) => {
      deprecated('--mode', `--preset ${LEGACY_MODES[name]}`);
      return FX_PRESETS[LEGACY_MODES[name]];
    });
  }
  for (const [flag, old, key, replacement] of LEGACY_FLAGS) {
    if (parseWordFlag(msg.content, flag) !== null) {
      deprecated(old, replacement);
      applyFlag(ctx, flag, old, key);
    }
  }
  for (const [flag, name, key] of FLAGS) {
    applyFlag(ctx, flag, name, key);
  }
  return result;
}
