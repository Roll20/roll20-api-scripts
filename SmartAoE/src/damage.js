// ————— DAMAGE & MARKERS —————

import { setTokenAndSheet } from './linkedbars.js';
import { tr } from './text.js';
import { notifyObservers, tokenSnapshot } from './observers.js';
import { keepRemoved } from './removed.js';

/**
 * Takes damage from the bars in order: each bar goes no lower than 0, and only damage left over moves to the next.
 *
 * @param {number[]} currentHP - Each bar's value.
 * @param {number} damage - The damage (0 or more).
 * @param {number} barCount - How many bars take damage.
 * @returns {number[]} The new values of the bars that changed, in order.
 */
const damageBars = function (currentHP, damage, barCount) {
  const newHP = [];
  let remaining = damage;
  for (let i = 0; i < currentHP.length; i++) {
    newHP.push(Math.max(currentHP[i] - remaining, 0));
    if (remaining <= currentHP[i] || barCount <= i + 1) {
      break;
    }
    remaining -= currentHP[i];
  }
  return newHP;
};

/**
 * Heals the first bar up to its max, then moves only the leftover healing to the next bar. A bar already above its
 * max (e.g. temp HP) is left as it is rather than reduced to max.
 *
 * @param {number[]} currentHP - Each bar's value.
 * @param {number[]} maxHP - Each bar's max.
 * @param {number} heal - The healing (more than 0).
 * @returns {{newHP: number[], amountHealed: number}} The new values of the bars that changed, and the total healed.
 */
const healBars = function (currentHP, maxHP, heal) {
  const newHP = [];
  let remainingHeal = heal;
  let amountHealed = 0;
  for (let i = 0; i < currentHP.length; i++) {
    if (i > 0 && remainingHeal <= 0) {
      break;
    }
    const healed = Math.min(remainingHeal, Math.max(maxHP[i] - currentHP[i], 0));
    newHP.push(currentHP[i] + healed);
    amountHealed += healed;
    remainingHeal -= healed;
  }
  return { newHP, amountHealed };
};

/**
 * Works out what damage (or healing, if negative) does to a token's bars. Changes nothing.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {string} name - Name to show in the result message.
 * @param {Array<number|string>} bar - Bar numbers to apply to, in order.
 * @param {Array<number|string>} damageArr - Damage amounts to add together (negative heals).
 * @returns {{newHP: number[], text: string}} The new values of the bars that change, in order, and what to say.
 */
export const planDamage = function (tok, name, bar, damageArr) {
  //Damage will apply to the bars in order, cascading down if more damage remains.
  const currentHP = bar.length > 0 ? bar.map((b) => Number.parseInt(tok.get(`bar${b}_value`)) || 0) : [0];
  const maxHP = bar.length > 0 ? bar.map((b) => Number.parseInt(tok.get(`bar${b}_max`)) || 99999) : [0];
  const damage = damageArr.map((e) => Number.parseInt(e)).reduce((a, b) => a + b, 0);
  if (damage >= 0) {
    return {
      newHP: damageBars(currentHP, damage, bar.length),
      text: tr('messages.damageApplied', { amount: damage, name }),
    };
  }
  const { newHP, amountHealed } = healBars(currentHP, maxHP, Math.abs(damage));
  //newHP and maxHP are arrays, so compare bar by bar (newHP===maxHP was never true)
  const atMax = newHP.every((hp, idx) => hp >= maxHP[idx]);
  return { newHP, text: tr(atMax ? 'messages.healedMax' : 'messages.healed', { name, amount: amountHealed }) };
};

/**
 * Applies damage (or healing, if negative) to a token's bar(s), cascading leftover damage or healing to the next bar;
 * damage never goes below 0 and healing never goes above max. Adds or removes the 0 HP marker, updates the bars and
 * notifies observers. A token removed at 0 HP goes to the back of the map layer until the GM decides (removed.js).
 *
 * @param {string} tokID - Roll20 graphic (token) ID.
 * @param {string} name - Name to show in the result message.
 * @param {Array<number|string>} bar - Bar numbers (1-3) to apply to, in order.
 * @param {Array<number|string>} damageArr - Damage amounts to add together (negative heals).
 * @param {string} zeroHPmarker - Status marker(s) for 0 HP (comma-separated); also recorded via
 *   rememberZeroHPMarkers.
 * @param {boolean} [removeAtZero=false] - Remove the token when its last bar reaches 0.
 * @returns {string} Summary such as "Applied 12 damage to Goblin" or "Healed Goblin by 5".
 */
export const applyDamage = function (tokID, name, bar, damageArr, zeroHPmarker, removeAtZero = false) {
  rememberZeroHPMarkers(zeroHPmarker); //before the marker is added, so observers can recognise it
  const tok = getObj('graphic', tokID);
  const { newHP, text } = planDamage(tok, name, bar, damageArr);

  if (zeroHPmarker && newHP[bar.length - 1] === 0) {
    addStatusMarkers(tokID, zeroHPmarker);
  } else if (zeroHPmarker && newHP[bar.length - 1] > 0) {
    removeStatusMarkers(tokID, zeroHPmarker);
  }

  //grab the previous token settings before setting new ones
  const prevTok = tokenSnapshot(tok);
  const changes = Object.fromEntries(newHP.map((hp, idx) => [`bar${bar[idx]}_value`, hp]));
  //newHP is an array; like the zeroHPmarker check above, test the last bar (newHP===0 was never true)
  const remove = removeAtZero && newHP[bar.length - 1] === 0;
  if (remove) {
    Object.assign(changes, keepRemoved(tok));
  }
  setTokenAndSheet(tok, changes);
  if (remove) {
    toBack(tok);
  }
  //trigger tokenChange event for other api scripts
  notifyObservers('tokenChange', tok, prevTok);

  return text;
};

//0 HP marker tags (--zeroHPmarker) used this session. Kept after an AoE is deleted (e.g. --instant AoEs are
//removed before their damage is applied) so other scripts can tell SmartAoE's 0 HP markers apart.
export const knownZeroHPMarkers = new Set();
/**
 * Records 0 HP marker tags used this session in knownZeroHPMarkers, so other scripts (via the public ZeroHPMarkers
 * accessor) can recognise SmartAoE's markers even after the AoE is deleted.
 *
 * @param {string} markerString - Comma-separated status markers.
 */
export const rememberZeroHPMarkers = function (markerString) {
  splitStatusMarkers(markerString).forEach((m) => knownZeroHPMarkers.add(markerTag(m)));
};

//Splits a statusmarkers string into trimmed, non-empty entries
/**
 * Splits a statusmarkers string into trimmed, non-empty entries.
 *
 * @param {string} markerString - Comma-separated status markers (falsy is treated as empty).
 * @returns {string[]} Marker entries.
 */
export const splitStatusMarkers = function (markerString) {
  return (markerString || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '');
};

//Marker tag without its optional @number badge, e.g. "red@2" -> "red", "Down::123@1" -> "Down::123"
/**
 * Strips the optional @number badge from a marker, e.g. "red@2" becomes "red".
 *
 * @param {string} marker - Status marker entry.
 * @returns {string} Marker tag without the badge.
 */
export const markerTag = function (marker) {
  return marker.replace(/@\d+$/, '');
};

/**
 * A list of markers with others added. Whole tags are compared, ignoring any @number badge, so that none is there twice.
 *
 * @param {string[]} markers - Marker entries.
 * @param {string} markerString - Comma-separated markers to add.
 * @returns {string[]} The new list.
 */
export const withMarkers = function (markers, markerString) {
  const tags = new Set(markers.map(markerTag));
  //Filtering avoids the skipped entries of splicing inside forEach, and substring matches such as "red" in "red@2".
  const added = splitStatusMarkers(markerString).filter(
    (m, idx, arr) => !tags.has(markerTag(m)) && arr.findIndex((x) => markerTag(x) === markerTag(m)) === idx,
  );
  return [...markers, ...added];
};

/**
 * A list of markers without some. Whole tags are compared, so "red@2" is removed by "red".
 *
 * @param {string[]} markers - Marker entries.
 * @param {string} markerString - Comma-separated markers to take off.
 * @returns {string[]} The new list.
 */
export const withoutMarkers = function (markers, markerString) {
  const tags = new Set(splitStatusMarkers(markerString).map(markerTag));
  return markers.filter((m) => !tags.has(markerTag(m)));
};

/**
 * Adds status markers to a token, skipping any whose tag is already present (badges ignored) and duplicates within
 * the input. Notifies observers only if the markers actually changed.
 *
 * @param {string} tokID - Roll20 graphic (token) ID.
 * @param {string} markerString - Comma-separated markers to add.
 */
export const addStatusMarkers = function (tokID, markerString) {
  if (!markerString) {
    return;
  }

  const tok = getObj('graphic', tokID);
  if (!tok) {
    return;
  }
  const currentMarkers = splitStatusMarkers(tok.get('statusmarkers'));
  const markers = withMarkers(currentMarkers, markerString);
  if (markers.length === currentMarkers.length) {
    return;
  }

  //grab the previous token settings before setting new ones
  const prevTok = tokenSnapshot(tok);
  //set new tok settings (no stray leading/trailing commas)
  tok.set('statusmarkers', markers.join(','));
  //trigger tokenChange event for other api scripts
  notifyObservers('tokenChange', tok, prevTok);
};

/**
 * Removes status markers from a token by tag (so "red" also removes "red@2"). Notifies observers only if
 * something was removed.
 *
 * @param {string} tokID - Roll20 graphic (token) ID.
 * @param {string} markerString - Comma-separated markers to remove.
 */
export const removeStatusMarkers = function (tokID, markerString) {
  if (!markerString) {
    return;
  }
  const tok = getObj('graphic', tokID);
  if (!tok) {
    return;
  }
  const allMarkers = splitStatusMarkers(tok.get('statusmarkers'));

  const currentMarkers = withoutMarkers(allMarkers, markerString);
  if (currentMarkers.length === allMarkers.length) {
    return;
  }

  //grab the previous token settings before setting new ones
  const prevTok = tokenSnapshot(tok);
  //set new tok settings
  tok.set('statusmarkers', currentMarkers.join(','));
  //trigger tokenChange event for other api scripts
  notifyObservers('tokenChange', tok, prevTok);
};

/**
 * Applies a simple arithmetic rule such as "*0.5", "/2", "+5" or "-10" to a value. Multiplication and division
 * are rounded down. Used for save, resistance, vulnerability and immunity adjustments.
 *
 * @param {number} val - Value to adjust.
 * @param {string} rule - Operator followed by a number; whitespace is ignored.
 * @returns {number} Adjusted value.
 */
export const applyMathRule = function (val, rule) {
  //rule should look like "*2", "-10", "/2", etc.
  rule = rule.replaceAll(/\s+/g, '');

  const operator = rule.substring(0, 1);
  const operand = Number.parseFloat(rule.replace(operator, ''));

  let retVal = val; //unknown operator: leave the value unchanged
  switch (operator) {
    case '*':
      retVal = Math.floor(val * operand);
      break;
    case '/':
      retVal = Math.floor(val / operand);
      break;
    case '+':
      retVal = val + operand;
      break;
    case '-':
      retVal = val - operand;
      break;
  }
  return retVal;
};
