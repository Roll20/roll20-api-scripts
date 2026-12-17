// Events for other Mods: one "activated" event when a trap actually fires and
// one "outcome" event per target once the trap theme has resolved it.
//
// Listeners run inside try/catch, so a failing companion never stops a trap.
// A listener may activate another trap; activation.js guards against loops.

import { diagnose } from './diagnostics.js';

const listeners = {
  activated: [],
  outcome: [],
};

/**
 * Adds a listener.
 *
 * @param {'activated'|'outcome'} name Event name.
 * @param {Function} fn Listener, called with the event object.
 * @returns {Function} Call it to remove the listener.
 */
export function addListener(name, fn) {
  if (!listeners[name] || typeof fn !== 'function') {
    throw new TypeError(`It's a Trap!: unknown event "${name}" or listener is not a function.`);
  }
  listeners[name].push(fn);
  return () => {
    const i = listeners[name].indexOf(fn);
    if (i >= 0) {
      listeners[name].splice(i, 1);
    }
  };
}

/**
 * Calls every listener of an event with a frozen copy of the event.
 *
 * @param {'activated'|'outcome'} name Event name.
 * @param {object} event Event data.
 * @returns {void}
 */
export function emit(name, event) {
  const frozen = Object.freeze(JSON.parse(JSON.stringify(event)));
  for (const fn of listeners[name].slice()) {
    try {
      fn(frozen);
    } catch (err) {
      diagnose(
        'diagnostics.listenerFailed',
        { event: name, error: err?.message || String(err) },
        err
      );
    }
  }
}

/**
 * Returns how many listeners an event has (for status and tests).
 *
 * @param {'activated'|'outcome'} name Event name.
 * @returns {number} Count.
 */
export function listenerCount(name) {
  return listeners[name]?.length || 0;
}
