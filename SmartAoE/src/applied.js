// ————— STORED RESULTS: APPLY, APPLY ALL AND UNDO —————
// Each results card is kept in state, with one result per target. The card's badges, Apply all, --autoApply and Undo
// all work from that, so a result is applied once and undoing it takes back exactly what it did.

import { buildButtonGrid, buildButtonRows, buildMessageCard, buildSecondaryButton, sayError, sayLine } from './chat.js';
import { scriptName } from './constants.js';
import { addStatusMarkers, applyDamage, markerTag, splitStatusMarkers } from './damage.js';
import { getCaller } from './help.js';
import { notifyObservers, tokenSnapshot } from './observers.js';
import { forgetRemoved, removedLayer, sendRemovedCard } from './removed.js';
import { getState } from './state.js';
import { queryText, tr } from './text.js';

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

/**
 * The command behind a target's damage on the results card: it asks for another amount, or x to leave the target out
 * of Apply all.
 *
 * @param {object} card - The stored card.
 * @param {number} index - The target's number.
 * @returns {string} Command.
 */
export const editCommand = function (card, index) {
  const { name, damage } = card.targets[index];
  const total = damage.reduce((sum, d) => sum + d, 0);
  return `!smartapply set ${card.id} ${index} ?{${queryText(tr('card.editQuery', { name }))}|${total}}`;
};

/** A bar's value as a number: blank and text count as 0, as when damage is applied. */
const barNumber = (value) => Number.parseInt(value) || 0;

/** The values of a token that applying a result can change. */
const readToken = (tok, bars) => ({
  bars: bars.map((bar) => tok.get(`bar${bar}_value`)),
  markers: splitStatusMarkers(tok.get('statusmarkers')),
});

/**
 * Applies one stored result: the pass or fail marker, then the damage. What changed is kept for Undo.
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
    added: after.markers.filter((m) => !before.markers.includes(m)),
    taken: before.markers.filter((m) => !after.markers.includes(m)),
    hidden: !alreadyRemoved && removedLayer(target.id) !== undefined,
  };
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
 * Undoes one applied result: its damage or healing, its markers, and the token's removal at 0 HP.
 *
 * @param {object} card - The stored card.
 * @param {object} target - The target's stored result.
 * @returns {string} What happened, for chat.
 */
const undoTarget = function (card, target) {
  const { applied } = target;
  const tok = getObj('graphic', target.id);
  if (!tok) {
    return tr('messages.tokenGone', { name: target.name });
  }
  const prevTok = tokenSnapshot(tok);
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
  tok.set(changes);
  if (layer !== undefined) {
    toFront(tok); //it was put at the back of the map layer
  }
  notifyObservers('tokenChange', tok, prevTok);
  target.applied = null;
  return tr('messages.undone', { name: target.name });
};

/**
 * Builds the message about applied or undone results: a line for each target with a button to reverse it, and one
 * for all of them when there are several.
 *
 * @param {object} card - The stored card.
 * @param {{index: number, text: string}[]} lines - What happened to each target.
 * @param {string} scope - 'all' or 'gm', for the button that covers them all.
 * @param {boolean} undone - Whether the results were undone, so the buttons apply them again.
 * @returns {string} HTML.
 */
const linesCard = function (card, lines, scope, undone) {
  const label = undone ? 'buttons.apply' : 'buttons.undo';
  const rows = lines.map(({ index, text }) => [
    text,
    getObj('graphic', card.targets[index].id)
      ? buildSecondaryButton(tr(label), cardCommand(card, index, !undone))
      : null,
  ]);
  const all =
    rows.filter(([, b]) => b).length > 1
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
 * Applies or undoes some of a card's results and says what happened, on the public card's side or the GM's.
 *
 * @param {object} card - The stored card.
 * @param {number[]} indexes - Target numbers, all public or all the GM's.
 * @param {boolean} [undo] - Whether to undo.
 */
const runTargets = function (card, indexes, undo = false) {
  const run = undo ? undoTarget : applyTarget;
  const lines = indexes.map((index) => ({ index, text: run(card, card.targets[index]) }));
  const { gm } = card.targets[indexes[0]];
  const html = linesCard(card, lines, gm ? 'gm' : 'all', undo);
  sendChat(scriptName, `${gm ? '/w gm' : card.whisperString} ${html}`.trim());
  if (!undo) {
    sendRemovedCard(
      indexes
        .map((i) => card.targets[i])
        .filter((t) => t.applied?.hidden)
        .map((t) => t.id),
    );
  }
};

/**
 * Applies every result of a card at once (--autoApply), the public ones and then the GM's.
 *
 * @param {object} card - The stored card.
 */
export const applyCard = function (card) {
  [false, true].forEach((gm) => {
    const indexes = indexesFor(card, gm);
    if (indexes.length > 0) runTargets(card, indexes);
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
  if (!problem && target.applied) problem = tr('errors.undoFirst', { name });
  if (!problem && !leaveOut && !/^-?\d+$/.test(value)) problem = tr('errors.damageNumber', { value });
  if (problem) {
    sayError(whisperString, problem);
    return;
  }
  target.skip = leaveOut;
  if (!leaveOut) {
    const amount = Number.parseInt(value);
    if (amount !== target.damage.reduce((sum, d) => sum + d, 0)) {
      target.damage = [amount];
      target.note = ''; //the amount is no longer Evasion's
    }
  }
  const text = leaveOut
    ? tr('messages.leftOut', { name })
    : tr('messages.damageSet', { name, amount: target.damage.reduce((sum, d) => sum + d, 0) });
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
  const gm = single ? card.targets[Number(which)].gm : which === 'gm';
  const reason = refusal(msg, card, { gm, single, undo });
  if (reason) {
    sayError(whisperString, reason);
    return;
  }
  const indexes = (single ? [Number(which)] : indexesFor(card, gm)).filter(
    (i) => Boolean(card.targets[i].applied) === undo && (single || undo || !card.targets[i].skip),
  );
  if (indexes.length === 0) {
    sayLine(whisperString, tr(undo ? 'messages.nothingToUndo' : 'messages.alreadyApplied'));
    return;
  }
  runTargets(card, indexes, undo);
};
