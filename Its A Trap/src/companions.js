// Optional companion Mods. Each adapter checks the Mod is installed and has
// the interface it needs; when it is missing, the trap's other effects still
// run and the GM gets a diagnostic. Saved settings are kept either way.
//
// - TaskAutomation: started through its JS API (it ignores chat commands sent
//   by Mods), once per activation, deduplicated by activation ID.
// - Condition Tracker: 1.3.0 and later publish ConditionTracker.apply (and
//   addCondition, the same function). Its chat command only accepts GMs, so
//   earlier versions cannot take conditions from a Mod.
// - Locksmith: 1.0.2 and later report a failed pick with
//   ItsATrap.lockPickFailed() (any Mod can), which fires the armed traps
//   linked to that lock.

import { activate } from './activation.js';
import { readConfig } from './config.js';
import { SOURCES } from './constants.js';
import { diagnose } from './diagnostics.js';
import { getState } from './state.js';
import { isArmed, isTrap, trapName } from './traps.js';
import { isRecord, toNumber, toText } from './utils.js';

/**
 * Returns which companions are installed and usable.
 *
 * @returns {object} {taskAutomation, conditionTracker, locksmith, tokenMod, scriptCards}.
 */
export function companionStatus() {
  const g = globalThis;
  return {
    taskAutomation: typeof g.TaskAutomation?.start === 'function',
    conditionTracker: typeof conditionApply() === 'function',
    conditionTrackerNoApi:
      g.ConditionTracker !== undefined && typeof conditionApply() !== 'function',
    locksmith: g.Locksmith !== undefined,
    // Declared with const, so not on globalThis.
    tokenMod: typeof TokenMod !== 'undefined',
    scriptCards: typeof ScriptCards !== 'undefined',
  };
}

/**
 * Returns Condition Tracker's apply function, when it has one.
 *
 * @returns {Function|undefined} apply.
 */
function conditionApply() {
  const api = globalThis.ConditionTracker;
  return typeof api?.apply === 'function' ? api.apply : api?.addCondition;
}

const startedTasks = new Set();

/**
 * Starts a TaskAutomation task once per activation.
 *
 * @param {object} trap Trap token.
 * @param {object} task {name, params}.
 * @param {object} activation Activation event data.
 * @returns {string|null} Run ID, or null when it did not start.
 */
export function startTask(trap, task, activation) {
  const key = `${activation.activationId}:${task.name}`;
  if (startedTasks.has(key)) {
    return null;
  }
  startedTasks.add(key);
  const api = globalThis.TaskAutomation;
  if (typeof api?.start !== 'function') {
    diagnose('diagnostics.companionMissing', { mod: 'TaskAutomation' });
    return null;
  }
  const params = {
    trapId: trap.id,
    activationId: activation.activationId,
    triggerTokenId: activation.triggerTokenId || '',
    affectedTokenIds: (activation.affectedTokenIds || []).join(','),
    pageId: activation.pageId,
    ...(isRecord(task.params) ? task.params : {}),
  };
  const bindings = {
    trap: [trap.id],
    trigger: activation.triggerTokenId ? [activation.triggerTokenId] : [],
    affected: activation.affectedTokenIds || [],
  };
  let runId = null;
  try {
    runId = api.start(task.name, { params, bindings });
  } catch (err) {
    diagnose(
      'diagnostics.companionFailed',
      { mod: 'TaskAutomation', error: err?.message || String(err) },
      err
    );
    return null;
  }
  if (!runId) {
    diagnose('diagnostics.taskRefused', { task: task.name, trap: trapName(trap) });
  }
  return runId || null;
}

/**
 * Applies a Condition Tracker condition to one target.
 *
 * @param {object} trap Trap token.
 * @param {object} condition {name, rounds, when}.
 * @param {object} target Target token.
 * @param {object} activation Activation.
 * @returns {boolean} True when it was applied.
 */
export function applyCondition(trap, condition, target, activation) {
  const apply = conditionApply();
  if (typeof apply !== 'function') {
    diagnose(
      globalThis.ConditionTracker ? 'diagnostics.conditionNoApi' : 'diagnostics.companionMissing',
      {
        mod: 'Condition Tracker',
      }
    );
    return false;
  }
  const rounds = toNumber(condition.rounds);
  try {
    const result = apply({
      sourceId: trap.id,
      targetId: target.id,
      condition: toText(condition.name),
      duration: rounds ? `${rounds} rounds` : 'Until removed',
      reference: `ItsATrap:${activation.id}`,
      origin: 'ItsATrap',
    });
    if (result?.ok === false) {
      diagnose('diagnostics.companionFailed', {
        mod: 'Condition Tracker',
        error: toText(result.error) || toText(condition.name),
      });
      return false;
    }
    return true;
  } catch (err) {
    diagnose(
      'diagnostics.companionFailed',
      { mod: 'Condition Tracker', error: err?.message || String(err) },
      err
    );
    return false;
  }
}

/**
 * Returns the armed traps linked to a lock (a door or window ID). A trap that
 * has gone off and been revealed, or is switched off, is left out until the
 * GM re-arms it, so later failed picks do nothing.
 *
 * @param {string} lockId Door or window ID.
 * @returns {{trap: object, margin: number}[]} Linked traps and their margins.
 */
export function trapsForLock(lockId) {
  const out = [];
  for (const g of findObjs({ _type: 'graphic' })) {
    if (!isTrap(g) || !isArmed(g)) {
      continue;
    }
    const { config } = readConfig(g);
    for (const link of Array.isArray(config.locks) ? config.locks : []) {
      if (link.id === lockId) {
        out.push({ trap: g, margin: Math.max(0, toNumber(link.margin) ?? 0) });
      }
    }
  }
  return out;
}

/**
 * Handles a failed lock-picking check: fires each trap linked to the lock
 * whose margin the check failed by. A trap with margin 0 fires on any failure.
 *
 * @param {object} report {lockId, tokenId, total, dc, reason}. Leave out
 *   total and dc when no roll was made (an unpickable or magic-sealed lock).
 * @returns {{ok: boolean, fired: string[], reason?: string}} Result.
 */
export function lockPickFailed(report) {
  const r = isRecord(report) ? report : {};
  const lockId = toText(r.lockId);
  const total = toNumber(r.total);
  const dc = toNumber(r.dc);
  if (!lockId) {
    return { ok: false, fired: [], reason: 'noLock' };
  }
  const failedBy = total !== null && dc !== null ? dc - total : null;
  if (failedBy !== null && failedBy <= 0) {
    return { ok: true, fired: [], reason: 'succeeded' };
  }
  const fired = [];
  for (const { trap, margin } of trapsForLock(lockId)) {
    if (margin > 0 && (failedBy === null || failedBy < margin)) {
      continue;
    }
    const result = activate(trap, {
      source: SOURCES.LOCK,
      triggerToken: toText(r.tokenId) || null,
      origin: { lockId, total, dc, failedBy, reason: toText(r.reason).slice(0, 48) },
    });
    if (result.ok) {
      fired.push(result.activationId);
    }
  }
  const s = getState();
  s.notices.lastLockReport = { lockId, total, dc, at: Date.now(), fired: fired.length };
  return { ok: true, fired };
}
