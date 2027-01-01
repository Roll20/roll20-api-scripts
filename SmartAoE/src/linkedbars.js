// ————— BARS LINKED TO A 2024 SHEET —————
// When a Mod changes a bar that is linked to a value of a Beacon sheet, such as the D&D 2024 sheet's hp, Roll20 leaves
// the sheet as it was, so the sheet is changed too. Roll20 then sets the bar to the value the sheet had before, a
// moment later, so the bar is put right again.

import { scriptName } from './constants.js';

/** How long a bar is watched after its sheet has changed, in milliseconds, and how often it is looked at. */
const WATCH_FOR = 1500;
const LOOK_EVERY = 25;

/** Bars with a change on its way to a sheet, by token and bar: the value wanted, those it may go back to, the queue. */
const underWay = new Map();

/**
 * The bars among some changes that are linked to a sheet value that a Mod can change. A bar linked to an attribute
 * holds the attribute's ID instead, and Roll20 passes its changes on by itself.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {object} changes - Properties and their new values.
 * @returns {{key: string, property: string}[]} The bars, such as bar1_value, and the sheet value behind each.
 */
const sheetBars = function (tok, changes) {
  if (!tok.get('represents') || typeof setComputed !== 'function') return [];
  const summary = Campaign().computedSummary;
  return Object.keys(changes)
    .filter((key) => /^bar\d_value$/.test(key))
    .map((key) => ({ key, property: tok.get(key.replace('_value', '_link')) }))
    .filter(({ property }) => property && summary?.[property]?.readonly === false);
};

/** What the sheet says now, as text, or undefined when it can't be read. */
const sheetValue = async function (characterId, property) {
  const value = await getComputed({ characterId, property });
  const current = value?.current ?? value;
  return current === undefined || current === null ? undefined : String(current);
};

/**
 * Notes the value a bar should have, with the values Roll20 may set it back to.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {string} key - The bar, such as bar1_value.
 * @param {*} value - Its new value.
 * @param {Array<string|undefined>} earlier - What the bar and the sheet said before.
 * @returns {object} The change under way.
 */
const expect = function (tok, key, value, earlier) {
  const id = `${tok.id} ${key}`;
  const change = underWay.get(id) ?? { id, tok, key, earlier: new Set(), queue: Promise.resolve(), looks: 0 };
  change.value = value;
  earlier.forEach((v) => change.earlier.add(v));
  underWay.set(id, change);
  return change;
};

/**
 * Watches a bar for a moment, and puts it right when it goes back to an earlier value. Any other value is someone
 * else's change, and is kept.
 *
 * @param {object} change - The change under way.
 */
const watch = function (change) {
  const { id, tok, key, earlier } = change;
  const running = change.looks > 0;
  change.looks = WATCH_FOR / LOOK_EVERY;
  if (running) return;
  const look = () => {
    const now = String(tok.get(key));
    if (now !== String(change.value) && earlier.has(now)) tok.set(key, change.value);
    change.looks -= 1;
    if (change.looks > 0) setTimeout(look, LOOK_EVERY);
    else underWay.delete(id);
  };
  look();
};

/** Changes one value of the sheet, after any change to it that is still on its way. */
const changeSheet = async function (change, property, value) {
  const { tok } = change;
  const characterId = tok.get('represents');
  try {
    change.earlier.add(await sheetValue(characterId, property));
    await setComputed({ characterId, property, args: [Number.parseInt(value) || 0] });
  } catch (err) {
    log(`${scriptName}: the sheet's ${property} was not changed for ${tok.get('name')}: ${err?.message ?? err}`);
  }
  watch(change);
};

/**
 * Changes a token, and the sheet behind any bar linked to it. The bar changes at once and the sheet a moment later.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {object} changes - Properties and their new values.
 */
export const setTokenAndSheet = function (tok, changes) {
  const bars = sheetBars(tok, changes).map((bar) => ({ ...bar, before: String(tok.get(bar.key)) }));
  tok.set(changes);
  bars.forEach(({ key, property, before }) => {
    const value = changes[key];
    const change = expect(tok, key, value, [before]);
    change.queue = change.queue.then(() => changeSheet(change, property, value));
  });
};

/**
 * Gets ready for TokenMod to change a token. TokenMod changes the sheet by itself, but leaves the bar to go back.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {object} changes - Properties and their new values.
 * @returns {Promise<Function>} Call it once TokenMod has made the change, to have the bars watched.
 */
export const readSheetBars = async function (tok, changes) {
  const bars = await Promise.all(
    sheetBars(tok, changes).map(async ({ key, property }) => {
      const before = String(tok.get(key));
      const sheet = await sheetValue(tok.get('represents'), property).catch(() => undefined);
      return { key, earlier: [before, sheet] };
    }),
  );
  return () => bars.forEach(({ key, earlier }) => watch(expect(tok, key, changes[key], earlier)));
};
