// One place where conditions start, change and end.
//
// Every path that adds or ends an active condition or a Saved Effect reports
// it here: the apply wizard, expiry, 0 HP, cleanup, a deleted token or Turn
// Tracker row, the Saved Effects commands and the API for other Mods. Each
// event runs the GM's triggers (triggers.js) and tells the Mods observing
// (ConditionTracker.observe), after Condition Tracker has finished its own
// work: events are queued while a command or Roll20 event is handled and
// sent when it is done, so triggers and observers see the final state.
//
// Rows that show a Saved Effect in the Turn Tracker ("carried" rows) are only
// a view of the saved record. They send no events of their own.

import { whisperGms } from './chat.js';
import { MAX_TRIGGER_DEPTH, SCRIPT_NAME, TRIGGER_CHAIN_MS } from './constants.js';
import { t } from './i18n.js';
import { fillCharacterIds, publicRecord, publicSaved } from './records.js';
import { getConfig } from './state.js';
import { runTriggers } from './triggers.js';

const observers = new Set();
const queue = [];
let batchDepth = 0;
let dispatchDepth = 0;
let gmAction = false;
// Changes that arrive soon after a trigger's commands were sent count as
// caused by them, since those commands reach other Mods as chat messages.
let chain = { depth: 0, until: 0 };
let loopWarned = false;
// How many trigger commands each record's last event sent (for the apply
// summary). Only the latest records are kept.
const lastRun = new Map();
const LAST_RUN_KEPT = 100;

/**
 * Registers a handler for condition events (ConditionTracker.observe).
 *
 * @param {Function} handler Called with {type, reason, kind, condition, previous?, origin}.
 * @returns {Function} Call it to stop observing.
 */
export function observe(handler) {
  if (typeof handler !== 'function') {
    return () => {};
  }
  observers.add(handler);
  return () => {
    observers.delete(handler);
  };
}

/**
 * Runs work as one batch: its events are sent when the outermost batch ends.
 *
 * @param {Function} work Work to run.
 * @param {object} [options] Options.
 * @param {boolean} [options.gm] The work is a GM's own command, so it starts a new chain.
 * @returns {*} What the work returns.
 */
export function runBatch(work, { gm = false } = {}) {
  const previousGm = gmAction;
  batchDepth += 1;
  if (gm) {
    gmAction = true;
    loopWarned = false;
  }
  try {
    return work();
  } finally {
    gmAction = previousGm;
    batchDepth -= 1;
    if (batchDepth === 0) {
      flushEvents();
    }
  }
}

/**
 * Returns how deep in a chain of triggers an event raised now is.
 *
 * @returns {number} Depth: 0 for a GM's own action.
 */
function currentDepth() {
  if (dispatchDepth > 0) return dispatchDepth;
  if (gmAction) return 0;
  return Date.now() < chain.until ? chain.depth : 0;
}

/**
 * Returns true for a carried row, which is a view of a Saved Effect.
 *
 * @param {object} record Active condition.
 * @returns {boolean} True when carried.
 */
export function isCarried(record) {
  return Boolean(record?.carried);
}

/**
 * Queues an event, or sends it at once outside a batch.
 *
 * @param {object} event Event.
 * @returns {void}
 */
function enqueue(event) {
  event.depth = currentDepth();
  queue.push(event);
  if (batchDepth === 0) {
    flushEvents();
  }
}

/**
 * Reports that a condition or Saved Effect started.
 *
 * @param {object} record Active condition, or a lifecycle record of a Saved Effect.
 * @param {object} [options] Options.
 * @param {string} [options.reason] Why: applied, reapplied, api.
 * @returns {void}
 */
export function conditionStarted(record, { reason = 'applied' } = {}) {
  if (!record || isCarried(record)) return;
  enqueue({ type: 'start', reason, record: snapshot(record) });
}

/**
 * Reports that a Saved Effect's mechanics (its text or level) changed.
 *
 * @param {object} record Lifecycle record of the Saved Effect after the change.
 * @param {object} options Options.
 * @param {object} options.previous The changed fields' values before.
 * @param {string} [options.reason] Why: updated.
 * @returns {void}
 */
export function conditionChanged(record, { previous, reason = 'updated' }) {
  if (!record || isCarried(record)) return;
  enqueue({ type: 'change', reason, record: snapshot(record), previous: { ...previous } });
}

/**
 * Reports that a condition or Saved Effect ended.
 *
 * @param {object} record The ended record.
 * @param {object} options Options.
 * @param {string} options.reason Why: expired, removed, used, zeroHp, tokenDeleted,
 *   rowDeleted, cleanup, replaced, recovered, api.
 * @returns {void}
 */
export function conditionEnded(record, { reason }) {
  if (!record || isCarried(record)) return;
  enqueue({ type: 'end', reason, record: snapshot(record) });
}

/**
 * Copies a record as it is now, with its character ids filled in.
 *
 * @param {object} record Record.
 * @returns {object} Copy.
 */
function snapshot(record) {
  const copy = { ...record };
  if (copy.kind !== 'saved') {
    fillCharacterIds(copy);
  }
  return copy;
}

/**
 * Sends every queued event.
 *
 * @returns {void}
 */
export function flushEvents() {
  while (queue.length > 0) {
    dispatch(queue.shift());
  }
}

/**
 * Runs the triggers and observers of one event.
 *
 * @param {object} event Event.
 * @returns {void}
 */
function dispatch(event) {
  if (event.depth > MAX_TRIGGER_DEPTH) {
    warnLoop(event);
    return;
  }
  const previousDepth = dispatchDepth;
  dispatchDepth = event.depth + 1;
  try {
    const sent = runTriggers(event);
    lastRun.delete(event.record.id);
    lastRun.set(event.record.id, sent);
    if (lastRun.size > LAST_RUN_KEPT) {
      lastRun.delete(lastRun.keys().next().value);
    }
    if (sent > 0) {
      chain = { depth: event.depth + 1, until: Date.now() + TRIGGER_CHAIN_MS };
    }
    notifyObservers(event);
  } finally {
    dispatchDepth = previousDepth;
  }
}

/**
 * Tells each observer about an event. A broken observer is logged and skipped.
 *
 * @param {object} event Event.
 * @returns {void}
 */
function notifyObservers(event) {
  if (observers.size === 0) return;
  const { record } = event;
  const payload = {
    type: event.type,
    reason: event.reason,
    kind: record.kind === 'saved' ? 'saved' : 'condition',
    condition: record.kind === 'saved' ? publicSaved(record.effect) : publicRecord(record),
    origin: record.origin || '',
  };
  if (event.previous) {
    payload.previous = { ...event.previous };
  }
  const current = Array.from(observers);
  for (const handler of current) {
    try {
      handler(Object.freeze({ ...payload }));
    } catch (error) {
      log(`${SCRIPT_NAME}: an observer failed: ${error.message}`);
    }
  }
}

/**
 * Tells the GM once that a chain of triggers was stopped.
 *
 * @param {object} event The event that was not sent.
 * @returns {void}
 */
function warnLoop(event) {
  log(`${SCRIPT_NAME}: trigger loop stopped at ${event.type} of ${event.record.condition}.`);
  if (loopWarned) return;
  loopWarned = true;
  const locale = getConfig().language;
  whisperGms(t('ui.title.triggers', locale), [
    t('ui.triggers.loopStopped', locale, { depth: MAX_TRIGGER_DEPTH }),
  ]);
}

/**
 * Returns how many trigger commands the last event of a record sent.
 *
 * @param {string} recordId Record id.
 * @returns {number} Commands sent.
 */
export function triggersRunFor(recordId) {
  return lastRun.get(recordId) || 0;
}
