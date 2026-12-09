import { gmWhisper } from './chat.js';
import { handleInput } from './commands.js';
import { DEATH_SAVE_POLL_INTERVAL_MS } from './constants.js';
import { isTruthyAttr } from './deathsave-fields.js';
import { getConfiguredDeathSaveWatchAttrs } from './deathsave-probe.js';
import { getDeathSaveAttrKind, syncDeathSaveMarkersForCharacter } from './deathsaves.js';
import { handleToken } from './health.js';
import { handleTokenChange, recentAttrFires } from './observers.js';
import { deathSavesActive } from './owners.js';
import { deepClone, escapeForChat } from './utils.js';

export let deathSavePollTimer = null;
/**
 * Public entry point for external scripts to request a token color update.
 * Validates that the object is a graphic before delegating to handleToken.
 *
 * @param {object} obj  - Roll20 object to update.
 * @param {object} prev - Previous attribute snapshot (passed through to handleToken).
 */
export function updateToken(obj, prev = {}) {
  if (obj?.get('type') === 'graphic') {
    handleToken(obj, prev || {});
  } else {
    gmWhisper('Script sent non-Token to be updated!');
  }
}
/**
 * Processes one token when its linked HP attribute changes via an external script.
 * Constructs a fakePrev with the old HP value so handleToken sees a real delta
 * (enabling FX), then marks the token in recentAttrFires so any subsequent
 * change:graphic for the same token skips redundant particle spawning.
 *
 * Waits 50 ms before acting so Roll20 has time to propagate the attribute change
 * to the token bar. At fire time the live bar value is compared against the expected
 * old and new values: if Roll20 already propagated it (liveVal === newVal) we skip
 * the redundant set; if a concurrent change moved it to a third value we bail
 * entirely to avoid overwriting that later change.
 *
 * @param {string}        barUsed - Configured health bar property name (e.g. 'bar1').
 * @param {string|number} oldVal  - Previous attribute current value.
 * @param {string|number} newVal  - New attribute current value; written to the token bar
 *                                  only when Roll20 has not yet propagated it.
 * @param {object}        token   - Roll20 token graphic object (snapshot at event time).
 */
export function applyAttrHpChange(barUsed, oldVal, newVal, token) {
  const fakePrev = deepClone(token);
  fakePrev[`${barUsed}_value`] = oldVal;

  recentAttrFires.add(token.id);

  setTimeout(() => {
    const liveToken = getObj('graphic', token.id);
    if (!liveToken) return;
    const liveVal = Number(liveToken.get(`${barUsed}_value`));
    const expectedOld = Number(oldVal);
    const expectedNew = Number(newVal);
    // A concurrent change resolved to a third value — bail to avoid overwriting it.
    if (liveVal !== expectedNew && liveVal !== expectedOld) return;
    if (liveVal === expectedOld) liveToken.set(`${barUsed}_value`, expectedNew);
    handleToken(liveToken, fakePrev);
  }, 50);

  setTimeout(() => recentAttrFires.delete(token.id), 250);
}
/**
 * Forces a silent (no FX) re-evaluation of a token once Roll20 has propagated a
 * linked attribute's new max to the token bar. Used when only the max changed, which
 * is how sheets that calculate HP max (e.g. 5e Shaped) first make a new token
 * colourable; change:graphic's prev is not reliable for attribute-driven updates, so
 * the attribute event is the trustworthy trigger.
 *
 * @param {object} token - Roll20 token graphic object (snapshot at event time).
 */
export function refreshAfterAttrMaxChange(token) {
  recentAttrFires.add(token.id);
  setTimeout(() => {
    const liveToken = getObj('graphic', token.id);
    if (!liveToken) return;
    handleToken(liveToken, deepClone(liveToken), 'YES');
  }, 50);
  setTimeout(() => recentAttrFires.delete(token.id), 250);
}
/**
 * Registers a change:attribute listener that catches HP changes made by scripts
 * such as AlterBars that modify character attributes directly rather than the
 * token bar. Those scripts fire change:attribute but may not fire change:graphic
 * with a correct prev value, so we construct a fakePrev from attr's own prev.current
 * and call handleToken ourselves with a real HP delta (enabling FX).
 * The token ID is added to recentAttrFires so that if change:graphic fires
 * afterwards it receives update='YES', skipping duplicate particle spawning.
 * A change to the attribute's max alone (sheet workers computing HP max) triggers a
 * silent refresh so newly placed tokens are coloured without a value change.
 */
export function registerAttributeListener() {
  on('change:attribute', (attr, prev) => {
    const s = state.HealthColors;
    if (!s?.auraColorOn) return;

    handleWatchedDeathsaveAttrChange(attr, prev, s);

    const barUsed = s.auraBar;
    const charId = attr.get('characterid');
    if (!charId) return;
    const oldVal = prev.current;
    const newVal = attr.get('current');
    const valueChanged = oldVal !== newVal;
    const maxChanged = String(prev.max ?? '') !== String(attr.get('max') ?? '');
    if (!valueChanged && !maxChanged) return;
    findObjs({ type: 'graphic', represents: charId })
      .filter((t) => t.get('layer') === 'objects' && t.get(`${barUsed}_link`) === attr.id)
      .forEach((token) => {
        if (valueChanged) applyAttrHpChange(barUsed, oldVal, newVal, token);
        else refreshAfterAttrMaxChange(token);
      });
  });
}
/**
 * Watches configured death-save attributes for active characters and keeps
 * marker sync snapshots up to date.
 *
 * @param {object} attr - Roll20 attribute object.
 * @param {object} prev - Previous attribute snapshot.
 * @param {object} s    - HealthColors state object.
 */
export function handleWatchedDeathsaveAttrChange(attr, prev, s) {
  const attrName = String(attr.get('name') || '').toLowerCase();
  const watched = getConfiguredDeathSaveWatchAttrs(s);
  if (!watched.includes(attrName)) return;

  const charId = attr.get('characterid');
  if (!charId) return;

  // Watch toggle controls debug chat output only; marker sync should continue.
  const watchEnabled = s.dsAttrWatchActive?.[charId] === true;

  if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) s.dsAttrWatch = {};
  if (!s.dsAttrWatch[charId] || typeof s.dsAttrWatch[charId] !== 'object') s.dsAttrWatch[charId] = {};

  const prevValue = String(prev.current ?? '');
  const nowValue = String(attr.get('current') ?? '');
  const prior = s.dsAttrWatch[charId][attrName];
  const priorValue = prior ? String(prior.value ?? '') : prevValue;
  const priorExists = prior ? !!prior.exists : Object.hasOwn(prev || {}, 'current');
  const priorChecked = isTruthyAttr(priorValue);
  const nowChecked = isTruthyAttr(nowValue);
  const character = getObj('character', charId);
  const charName = escapeForChat(character ? character.get('name') : `Unknown Character (${charId})`);

  whisperWatchedAttrDelta(watchEnabled, charName, attrName, priorExists, priorValue, nowValue);

  s.dsAttrWatch[charId][attrName] = { exists: true, value: nowValue };
  syncDeathSaveMarkersForCharacter(charId, s, {
    kind: getDeathSaveAttrKind(attrName, s),
    becameChecked: !priorChecked && nowChecked,
  });
}
/**
 * Emits live watch chatter for a single watched death-save attribute delta.
 *
 * @param {boolean} watchEnabled - Whether live watch chat output is enabled.
 * @param {string} charName      - Escaped character name.
 * @param {string} attrName      - Raw attribute name.
 * @param {boolean} priorExists  - Whether the attribute previously existed.
 * @param {string} priorValue    - Previous attribute value.
 * @param {string} nowValue      - Current attribute value.
 */
export function whisperWatchedAttrDelta(watchEnabled, charName, attrName, priorExists, priorValue, nowValue) {
  if (!watchEnabled) return;
  const safeAttrName = escapeForChat(attrName);
  if (!priorExists || priorValue === '') {
    if (nowValue !== '') {
      gmWhisper(`<strong>${charName}:</strong> ${safeAttrName} new value registered "${escapeForChat(nowValue)}"`);
    }
    return;
  }
  if (priorValue === nowValue) return;
  if (nowValue === '') {
    gmWhisper(`<strong>${charName}:</strong> ${safeAttrName} value cleared (was "${escapeForChat(priorValue)}")`);
    return;
  }
  gmWhisper(
    `<strong>${charName}:</strong> ${safeAttrName} "${escapeForChat(priorValue)}" -> "${escapeForChat(nowValue)}"`,
  );
}
/**
 * Returns true when the character has at least one objects-layer token at 0 HP or lower.
 *
 * @param {string} characterId - Roll20 character id.
 * @param {object} s           - HealthColors state object.
 * @returns {boolean} True when a downed objects-layer token exists.
 */
export function hasDownedObjectToken(characterId, s) {
  return findObjs({ type: 'graphic', represents: characterId, layer: 'objects' }).some((token) => {
    const hp = Number.parseInt(token.get(`${s.auraBar}_value`), 10);
    return Number.isFinite(hp) && hp <= 0;
  });
}
/**
 * Starts a lightweight periodic sync loop so Beacon/2024 death-save fields (which do
 * not fire change:attribute) still update markers while characters are downed.
 */
export function startDeathSavePoller() {
  if (deathSavePollTimer) return;
  deathSavePollTimer = setInterval(() => {
    const s = state.HealthColors;
    if (!deathSavesActive(s)) return;
    const active = s.dsAttrWatchActive && typeof s.dsAttrWatchActive === 'object' ? s.dsAttrWatchActive : {};
    const activeIds = Object.keys(active).filter((id) => active[id]);
    if (!activeIds.length) return;

    activeIds.forEach((charId) => {
      const character = getObj('character', charId);
      if (!character) return;
      if (String(character.get('controlledby') || '') === '') return;
      if (!hasDownedObjectToken(charId, s)) return;
      syncDeathSaveMarkersForCharacter(charId, s);
    });
  }, DEATH_SAVE_POLL_INTERVAL_MS);
}
/**
 * Registers all Roll20 event listeners for the script.
 * - chat:message     → handleInput       (command processing)
 * - change:graphic   → handleTokenChange (live HP changes, token resizes, and bar max /
 *                                         link / represents changes; suppresses FX when
 *                                         the attribute listener already fired)
 * - change:attribute → registerAttributeListener (AlterBars / indirect HP changes and
 *                                                 max-only changes from sheet workers)
 * - add:graphic      → handleToken       (with 400ms delay to allow token data to settle)
 */
export function registerEventHandlers() {
  on('chat:message', handleInput);
  on('change:graphic', handleTokenChange);
  on('add:graphic', (t) => {
    setTimeout(() => {
      const token = getObj('graphic', t.id);
      if (!token) return;
      const prev = deepClone(token);
      handleToken(token, prev, 'YES');
    }, 400);
  });
  registerAttributeListener();
  startDeathSavePoller();
}
