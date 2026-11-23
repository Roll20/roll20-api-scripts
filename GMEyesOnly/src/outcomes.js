// Judging a total: pass or fail, degrees of success, and special results.
//
// Models:
// - d20: total vs DC; natural 20 and 1 are flagged, not automatic (D&D 5e).
// - pf2: four degrees, ±10 from the DC, natural 20 and 1 shift one step.
// - flat: the natural die alone vs the DC (PF2 flat checks).
// - over / under: total at least / at most the target (generic packs).
// - death5e: D&D 5e death save (10+ succeeds, natural 1 is two failures,
//   natural 20 brings the character back with 1 hit point).

import { COLOR_FAILURE, COLOR_MUTED, COLOR_SPECIAL, COLOR_SUCCESS } from './constants.js';

export const DEGREES = {
  critSuccess: { pass: true, colour: COLOR_SPECIAL },
  success: { pass: true, colour: COLOR_SUCCESS },
  failure: { pass: false, colour: COLOR_FAILURE },
  critFailure: { pass: false, colour: COLOR_FAILURE },
  revive: { pass: true, colour: COLOR_SPECIAL },
  twoFailures: { pass: false, colour: COLOR_FAILURE },
  none: { pass: null, colour: COLOR_MUTED },
};

const PF2_ORDER = ['critFailure', 'failure', 'success', 'critSuccess'];

/**
 * Judges a result.
 *
 * @param {string} model Outcome model.
 * @param {object} result Result.
 * @param {number} result.total Total.
 * @param {number|null} [result.natural] First kept d20.
 * @param {number|null} [result.dc] DC or target; none means no judgement.
 * @returns {{degree: string, pass: boolean|null, margin: number|null, flag: string, colour: string}} Degree key (see DEGREES), pass/fail, total minus DC, a natural 20/1 flag, and the colour to show it in.
 */
export function judge(model, { total, natural = null, dc = null }) {
  const pack = (degree, flag = '') => ({
    degree,
    pass: DEGREES[degree].pass,
    margin: dc === null || dc === undefined ? null : total - dc,
    flag,
    colour: DEGREES[degree].colour,
  });
  const natFlag = natural === 20 ? 'nat20' : natural === 1 ? 'nat1' : '';
  if (model === 'death5e') {
    if (natural === 20) {
      return pack('revive', 'nat20');
    }
    if (natural === 1) {
      return pack('twoFailures', 'nat1');
    }
    return pack(total >= (dc ?? 10) ? 'success' : 'failure');
  }
  if (dc === null || dc === undefined || !Number.isFinite(dc)) {
    return pack('none', natFlag);
  }
  if (model === 'pf2') {
    let step;
    if (total >= dc + 10) {
      step = 3;
    } else if (total >= dc) {
      step = 2;
    } else if (total <= dc - 10) {
      step = 0;
    } else {
      step = 1;
    }
    if (natural === 20) {
      step = Math.min(3, step + 1);
    } else if (natural === 1) {
      step = Math.max(0, step - 1);
    }
    return pack(PF2_ORDER[step], natFlag);
  }
  if (model === 'flat') {
    return pack((natural ?? total) >= dc ? 'success' : 'failure');
  }
  if (model === 'under') {
    return pack(total <= dc ? 'success' : 'failure');
  }
  // d20 and over.
  return pack(total >= dc ? 'success' : 'failure', model === 'd20' ? natFlag : '');
}

/**
 * Works out how a D&D 5e death save changes the count.
 *
 * @param {string} degree Degree from judge('death5e').
 * @param {{s: number, f: number}} before Counts before.
 * @returns {{s: number, f: number, revive: boolean}} Counts after, and whether the character regains 1 hit point.
 */
export function applyDeathSave(degree, before) {
  if (degree === 'revive') {
    return { s: 0, f: 0, revive: true };
  }
  if (degree === 'twoFailures') {
    return { s: before.s, f: before.f + 2, revive: false };
  }
  if (degree === 'success') {
    return { s: before.s + 1, f: before.f, revive: false };
  }
  return { s: before.s, f: before.f + 1, revive: false };
}
