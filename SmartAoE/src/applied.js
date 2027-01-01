// ————— STORED RESULTS: APPLY, APPLY ALL AND UNDO —————
// Each results card is kept in state, with one result per target. The card's badges, Apply all, --autoApply and Undo
// all work from that, so a result is applied once and undoing it takes back exactly what it did.

import { buildButtonGrid, buildButtonRows, buildMessageCard, buildSecondaryButton, sayError, sayLine } from './chat.js';
import { scriptName } from './constants.js';
import {
  addStatusMarkers,
  applyDamage,
  markerTag,
  planDamage,
  rememberZeroHPMarkers,
  splitStatusMarkers,
  withMarkers,
  withoutMarkers,
} from './damage.js';
import { getCaller } from './help.js';
import { setTokenAndSheet } from './linkedbars.js';
import { notifyObservers, tokenSnapshot } from './observers.js';
import { forgetRemoved, keepRemoved, removedLayer, sendRemovedCard } from './removed.js';
import { getState } from './state.js';
import { queryText, tr } from './text.js';
import { changeThroughTokenMod, inTurn, usesTokenMod } from './tokenmod.js';

/** How many results cards are kept. The buttons of an older one say that it is too old. */
export const MAX_CARDS = 30;

/** Width of the Undo and Apply buttons beside a damage line. */
const LINE_BUTTON_PX = 84;

/**
 * Starts the stored results of one card.
 *
 * @param {object} link - The AoE link.
 * @param {string} whisperString - Whisper prefix of the public card, '' for a public one.
 * @returns {object} The stored card, with no targets yet.
 */
export const newCard = function (link, whisperString) {
  const results = getState().results;
  const card = {
    id: `r${results.next}`,
    casterID: link.casterPlayerID,
    bars: link.damageBar,
    zeroHPmarker: link.zeroHPmarker,
    removeAtZero: link.removeAtZero,
    whisperString,
    targets: [],
  };
  results.next += 1;
  results.cards.push(card);
  results.cards.splice(0, results.cards.length - MAX_CARDS);
  return card;
};

/**
 * The command that applies or undoes a card's results.
 *
 * @param {object} card - The stored card.
 * @param {number|string} which - A target's number, 'all' for the public card's targets or 'gm' for the GM's.
 * @param {boolean} [undo] - Whether to undo.
 * @returns {string} Command.
 */
export const cardCommand = (card, which, undo = false) => `!smartapply ${undo ? 'undo ' : ''}${card.id} ${which}`;

/** The damage of a stored result, all types together. */
const totalOf = (target) => target.damage.reduce((sum, d) => sum + d, 0);

/**
 * The command behind a target's damage on the results card: it asks for another amount, or x to leave the target out
 * of Apply all.
 *
 * @param {object} card - The stored card.
 * @param {number} index - The target's number.
 * @returns {string} Command.
 */
export const editCommand = function (card, index) {
  const target = card.targets[index];
  return `!smartapply set ${card.id} ${index} ?{${queryText(tr('card.editQuery', { name: target.name }))}|${totalOf(target)}}`;
};

/** A bar's value as a number: blank and text count as 0, as when damage is applied. */
const barNumber = (value) => Number.parseInt(value) || 0;

/** The values of a token that applying a result can change. */
const readToken = (tok, bars) => ({
  bars: bars.map((bar) => tok.get(`bar${bar}_value`)),
  markers: splitStatusMarkers(tok.get('statusmarkers')),
});

/**
 * Whether a result is still to be applied, or can be undone. Once Apply all has passed over a player character's damage,
 * the target's own button can still apply it.
 *
 * @param {object} target - The target's stored result.
 * @param {{undo: boolean, single: boolean}} how - Whether to undo, and whether it is for this target alone.
 * @returns {boolean} True when there is something to do.
 */
const isDue = function ({ applied }, { undo, single }) {
  if (undo) return Boolean(applied) && !(applied.held && applied.added.length === 0);
  return !applied || (single && applied.held === true);
};

/**
 * Applies what Apply all and --autoApply give a player character when damage goes to NPCs only: the pass or fail
 * marker. The damage is left for the player, or for the target's own Apply button.
 *
 * @param {object} target - The target's stored result.
 * @returns {Promise<string>|string} What happened, for chat; a promise when it goes through TokenMod.
 */
const applyHeld = function (target) {
  const tok = getObj('graphic', target.id);
  if (!tok) {
    return tr('messages.tokenGone', { name: target.name });
  }
  const before = splitStatusMarkers(tok.get('statusmarkers'));
  const after = withMarkers(before, target.marker);
  const added = after.filter((m) => !before.includes(m));
  const total = totalOf(target);
  target.applied = { bars: [], added, taken: [], hidden: false, held: total !== 0 };
  const said = { name: target.name, amount: Math.abs(total) };
  let text = tr('messages.damageApplied', said);
  if (total !== 0) text = tr(total > 0 ? 'messages.heldDamage' : 'messages.heldHealing', said);
  if (added.length === 0) return text;
  const changes = { statusmarkers: after.join(',') };
  if (usesTokenMod()) return changeThroughTokenMod(tok, changes).then(() => text);
  const prevTok = tokenSnapshot(tok);
  tok.set(changes);
  notifyObservers('tokenChange', tok, prevTok);
  return text;
};

/**
 * Applies one stored result: the pass or fail marker, then the damage. What changed is kept for Undo, with a marker
 * that Apply all had given a player character before.
 *
 * @param {object} card - The stored card.
 * @param {object} target - The target's stored result.
 * @returns {string} What happened, for chat.
 */
const applyTarget = function (card, target) {
  const tok = getObj('graphic', target.id);
  if (!tok) {
    return tr('messages.tokenGone', { name: target.name });
  }
  const before = readToken(tok, card.bars);
  const alreadyRemoved = removedLayer(target.id) !== undefined;
  addStatusMarkers(target.id, target.marker);
  const text = applyDamage(target.id, target.name, card.bars, target.damage, card.zeroHPmarker, card.removeAtZero);
  const after = readToken(tok, card.bars);
  target.applied = {
    bars: card.bars.map((bar, i) => [bar, before.bars[i], after.bars[i]]),
    added: [...(target.applied?.added ?? []), ...after.markers.filter((m) => !before.markers.includes(m))],
    taken: before.markers.filter((m) => !after.markers.includes(m)),
    hidden: !alreadyRemoved && removedLayer(target.id) !== undefined,
  };
  return target.note ? `${text} (${target.note})` : text;
};

/**
 * Applies one stored result as applyTarget does, but as one change made by TokenMod (tokenmod.js), so that whoever
 * listens to TokenMod hears of the damage and the markers together, once.
 *
 * @param {object} card - The stored card.
 * @param {object} target - The target's stored result.
 * @returns {Promise<string>} What happened, for chat.
 */
const applyThroughTokenMod = async function (card, target) {
  const tok = getObj('graphic', target.id);
  if (!tok) {
    return tr('messages.tokenGone', { name: target.name });
  }
  rememberZeroHPMarkers(card.zeroHPmarker); //before the marker is added, so observers can recognise it
  const before = readToken(tok, card.bars);
  const { newHP, text } = planDamage(tok, target.name, card.bars, target.damage);
  const lastHP = newHP[card.bars.length - 1];
  let markers = withMarkers(before.markers, target.marker);
  if (lastHP === 0) markers = withMarkers(markers, card.zeroHPmarker);
  else if (lastHP > 0) markers = withoutMarkers(markers, card.zeroHPmarker);
  //a bar that is blank or text counts as 0, and is left as it is when nothing changes
  const after = card.bars.map((bar, i) =>
    newHP[i] === undefined || newHP[i] === barNumber(before.bars[i]) ? before.bars[i] : newHP[i],
  );
  const changes = Object.fromEntries(card.bars.map((bar, i) => [`bar${bar}_value`, after[i]]));
  if (markers.length !== before.markers.length || markers.some((m) => !before.markers.includes(m))) {
    changes.statusmarkers = markers.join(',');
  }
  const remove = card.removeAtZero && lastHP === 0;
  const hidden = remove && removedLayer(target.id) === undefined;
  if (remove) Object.assign(changes, keepRemoved(tok));
  const earlier = target.applied?.added ?? []; //a player character's marker, from Apply all
  target.applied = {
    bars: card.bars.map((bar, i) => [bar, before.bars[i], after[i]]),
    added: earlier,
    taken: [],
    hidden,
  };
  await changeThroughTokenMod(tok, changes);
  if (remove) toBack(tok);
  //read again: a Mod that heard of the change may have added a marker of its own, which Undo takes off too
  const now = splitStatusMarkers(tok.get('statusmarkers'));
  target.applied.added = [...earlier, ...now.filter((m) => !before.markers.includes(m))];
  target.applied.taken = before.markers.filter((m) => !now.includes(m));
  return target.note ? `${text} (${target.note})` : text;
};

/**
 * A bar's value once a change to it is taken back. Damage or healing since then is kept: only the amount this change
 * made is reversed, never below 0 or above the bar's maximum (or the value it had, if that was higher).
 *
 * @param {object} tok - Roll20 graphic.
 * @param {Array} change - [bar, value before, value after].
 * @returns {*} The value to set.
 */
const barUndone = function (tok, [bar, before, after]) {
  const current = tok.get(`bar${bar}_value`);
  if (String(current) === String(after)) {
    return before;
  }
  const value = barNumber(current) + barNumber(before) - barNumber(after);
  const max = Number.parseInt(tok.get(`bar${bar}_max`)) || Infinity;
  return Math.max(0, Math.min(value, Math.max(max, barNumber(before), barNumber(current))));
};

/**
 * The markers a token should have once a result is undone: without those it added and with those it took away. A 0 HP
 * marker from another result goes too when the token is back above 0.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {object} applied - What the result changed.
 * @param {string[]} zeroTags - 0 HP marker tags to take off, if any.
 * @returns {string} Status markers.
 */
const markersUndone = function (tok, applied, zeroTags) {
  const drop = new Set([...applied.added.map(markerTag), ...zeroTags]);
  const kept = splitStatusMarkers(tok.get('statusmarkers')).filter((m) => !drop.has(markerTag(m)));
  const tags = new Set(kept.map(markerTag));
  return [...kept, ...applied.taken.filter((m) => !tags.has(markerTag(m)))].join(',');
};

/**
 * What to change to undo one applied result: its damage or healing, its markers, and the token's removal at 0 HP.
 *
 * @param {object} card - The stored card.
 * @param {object} target - The target's stored result, applied.
 * @param {object} tok - Its token.
 * @returns {object} Properties and their new values.
 */
const undoChanges = function (card, target, tok) {
  const { applied } = target;
  const changes = {};
  applied.bars.forEach((change) => {
    if (String(change[1]) !== String(change[2])) {
      changes[`bar${change[0]}_value`] = barUndone(tok, change);
    }
  });
  const lastBar = card.bars.at(-1);
  const lastValue = changes[`bar${lastBar}_value`] ?? tok.get(`bar${lastBar}_value`);
  const zeroTags = barNumber(lastValue) > 0 ? splitStatusMarkers(card.zeroHPmarker).map(markerTag) : [];
  changes.statusmarkers = markersUndone(tok, applied, zeroTags);
  const layer = applied.hidden ? removedLayer(target.id) : undefined;
  if (layer !== undefined) {
    changes.layer = layer;
    forgetRemoved(target.id);
  }
  return changes;
};

/**
 * Undoes one applied result.
 *
 * @param {object} card - The stored card.
 * @param {object} target - The target's stored result.
 * @returns {string} What happened, for chat.
 */
const undoTarget = function (card, target) {
  const tok = getObj('graphic', target.id);
  if (!tok) {
    return tr('messages.tokenGone', { name: target.name });
  }
  const prevTok = tokenSnapshot(tok);
  const changes = undoChanges(card, target, tok);
  setTokenAndSheet(tok, changes);
  if (changes.layer !== undefined) {
    toFront(tok); //it was put at the back of the map layer
  }
  notifyObservers('tokenChange', tok, prevTok);
  target.applied = null;
  return tr('messages.undone', { name: target.name });
};

/**
 * Undoes one applied result as undoTarget does, through TokenMod.
 *
 * @param {object} card - The stored card.
 * @param {object} target - The target's stored result.
 * @returns {Promise<string>} What happened, for chat.
 */
const undoThroughTokenMod = async function (card, target) {
  const tok = getObj('graphic', target.id);
  if (!tok) {
    return tr('messages.tokenGone', { name: target.name });
  }
  const changes = undoChanges(card, target, tok);
  target.applied = null;
  await changeThroughTokenMod(tok, changes);
  if (changes.layer !== undefined) toFront(tok);
  return tr('messages.undone', { name: target.name });
};

/**
 * Builds the message about applied or undone results: a line for each target with a button to reverse it, and one
 * for all of them when there are several. A player character whose damage was left has a button that applies it.
 *
 * @param {object} card - The stored card.
 * @param {{index: number, text: string}[]} lines - What happened to each target.
 * @param {string} scope - 'all' or 'gm', for the button that covers them all.
 * @param {boolean} undone - Whether the results were undone, so the buttons apply them again.
 * @returns {string} HTML.
 */
const linesCard = function (card, lines, scope, undone) {
  const targets = lines.map(({ index }) => card.targets[index]);
  const rows = lines.map(({ index, text }, i) => {
    const apply = undone || targets[i].applied?.held === true;
    const button = buildSecondaryButton(tr(apply ? 'buttons.apply' : 'buttons.undo'), cardCommand(card, index, !apply));
    return [text, getObj('graphic', targets[i].id) ? button : null];
  });
  //a player character's marker has no button of its own, so the one for all takes it off
  const several =
    rows.filter(([, b]) => b).length > 1 || targets.some((t) => t.applied?.held && t.applied.added.length > 0);
  const all =
    several && targets.some((t) => isDue(t, { undo: !undone, single: false }))
      ? buildButtonGrid(
          [
            buildSecondaryButton(
              tr(undone ? 'buttons.applyAll' : 'buttons.undoAll'),
              cardCommand(card, scope, !undone),
            ),
          ],
          1,
        )
      : '';
  return buildMessageCard(buildButtonRows(rows, 0, LINE_BUTTON_PX) + all);
};

/** The numbers of a card's targets on the GM's card, or on the public one. */
const indexesFor = (card, gm) => card.targets.map((t, i) => (t.gm === gm ? i : -1)).filter((i) => i >= 0);

/**
 * Says what happened to some of a card's results, on the public card's side or the GM's, and asks the GM about the
 * tokens removed at 0 HP.
 *
 * @param {object} card - The stored card.
 * @param {{index: number, text: string}[]} lines - What happened to each target, all public or all the GM's.
 * @param {boolean} undo - Whether they were undone.
 */
const reportTargets = function (card, lines, undo) {
  const { gm } = card.targets[lines[0].index];
  const html = linesCard(card, lines, gm ? 'gm' : 'all', undo);
  sendChat(scriptName, `${gm ? '/w gm' : card.whisperString} ${html}`.trim());
  if (!undo) {
    sendRemovedCard(
      lines
        .map(({ index }) => card.targets[index])
        .filter((t) => t.applied?.hidden)
        .map((t) => t.id),
    );
  }
};

/**
 * Applies or undoes some of a card's results and says what happened. Through TokenMod this takes a moment, so it is
 * done in turn, and a result that an earlier click has dealt with by then is passed over.
 *
 * @param {object} card - The stored card.
 * @param {number[]} indexes - Target numbers, all public or all the GM's.
 * @param {{undo: boolean, single: boolean}} how - Whether to undo, and whether it is one target's own button.
 */
const runTargets = function (card, indexes, how) {
  const { undo, single } = how;
  const runWith = (apply, reverse) => (target) => {
    if (undo) return reverse(card, target);
    return target.held && !single ? applyHeld(target) : apply(card, target);
  };
  if (!usesTokenMod()) {
    const run = runWith(applyTarget, undoTarget);
    const lines = indexes.map((index) => ({ index, text: run(card.targets[index]) }));
    reportTargets(card, lines, undo);
    return;
  }
  inTurn(async () => {
    const run = runWith(applyThroughTokenMod, undoThroughTokenMod);
    const lines = [];
    for (const index of indexes) {
      const target = card.targets[index];
      if (isDue(target, how)) lines.push({ index, text: await run(target) });
    }
    if (lines.length > 0) reportTargets(card, lines, undo);
  });
};

/**
 * Applies every result of a card at once (--autoApply), the public ones and then the GM's.
 *
 * @param {object} card - The stored card.
 */
export const applyCard = function (card) {
  [false, true].forEach((gm) => {
    const indexes = indexesFor(card, gm);
    if (indexes.length > 0) runTargets(card, indexes, { undo: false, single: false });
  });
};

/**
 * Why a player may not use a button: the GM's results are the GM's alone, and Apply all and Undo are for the GM and
 * the player who cast the AoE. Anyone may click a single public result, as before.
 *
 * @param {object} msg - Roll20 chat message.
 * @param {object} card - The stored card.
 * @param {{gm: boolean, single: boolean, undo: boolean}} what - What the button does.
 * @returns {string} The reason, or '' when they may.
 */
const refusal = function (msg, card, { gm, single, undo }) {
  if (msg.playerid === 'API' || playerIsGM(msg.playerid)) return '';
  if (gm) return tr('errors.gmOnly');
  if ((single && !undo) || msg.playerid === card.casterID) return '';
  return tr('errors.casterOnly');
};

/**
 * Handles `!smartapply set <card> <target number> <amount|x>`: changes a target's damage before it is applied, or
 * leaves the target out of Apply all. A minus amount heals.
 *
 * @param {object} msg - Roll20 chat message.
 * @param {{cardID: string, which: string, value: string}} request - What was asked for.
 */
export const handleCardEdit = function (msg, { cardID, which, value }) {
  const { whisperString } = getCaller(msg, '/w gm');
  const card = getState().results.cards.find((c) => c.id === cardID);
  const target = card?.targets[Number(which)];
  if (!target) {
    sayError(whisperString, tr('errors.cardGone', { count: MAX_CARDS }));
    return;
  }
  const { name, gm } = target;
  const leaveOut = value.toLowerCase() === 'x';
  let problem = refusal(msg, card, { gm, single: true, undo: true });
  if (!problem && target.applied && !target.applied.held) problem = tr('errors.undoFirst', { name });
  if (!problem && !leaveOut && !/^-?\d+$/.test(value)) problem = tr('errors.damageNumber', { value });
  if (problem) {
    sayError(whisperString, problem);
    return;
  }
  target.skip = leaveOut;
  if (!leaveOut) {
    const amount = Number.parseInt(value);
    if (amount !== totalOf(target)) {
      target.damage = [amount];
      target.note = ''; //the amount is no longer Evasion's
    }
  }
  const text = leaveOut
    ? tr('messages.leftOut', { name })
    : tr('messages.damageSet', { name, amount: totalOf(target) });
  sayLine(gm ? '/w gm' : card.whisperString, text);
};

/**
 * Handles `!smartapply [undo] <card> <target number|all|gm>`, the buttons of the results card and the damage lines.
 *
 * @param {object} msg - Roll20 chat message.
 * @param {{undo: boolean, cardID: string, which: string}} request - What was asked for.
 */
export const handleCardButton = function (msg, { undo, cardID, which }) {
  const { whisperString } = getCaller(msg, '/w gm');
  const card = getState().results.cards.find((c) => c.id === cardID);
  const single = which !== 'all' && which !== 'gm';
  if (!card || (single && !card.targets[Number(which)])) {
    sayError(whisperString, tr('errors.cardGone', { count: MAX_CARDS }));
    return;
  }
  //when every result is the GM's, as with --whisperAll|gm, "all" means those
  const gm = single ? card.targets[Number(which)].gm : which === 'gm' || card.targets.every((t) => t.gm);
  const reason = refusal(msg, card, { gm, single, undo });
  if (reason) {
    sayError(whisperString, reason);
    return;
  }
  const indexes = (single ? [Number(which)] : indexesFor(card, gm)).filter(
    (i) => isDue(card.targets[i], { undo, single }) && (single || undo || !card.targets[i].skip),
  );
  if (indexes.length === 0) {
    sayLine(whisperString, tr(undo ? 'messages.nothingToUndo' : 'messages.alreadyApplied'));
    return;
  }
  runTargets(card, indexes, { undo, single });
};
