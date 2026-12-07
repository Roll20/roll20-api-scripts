// 3.x's ItsATrap.Chat: trap themes send their HTML through these, spoken by
// the announcer ("Admiral Ackbar" unless the GM changes it).

import { diagnose } from './diagnostics.js';
import { getSettings } from './state.js';

/**
 * Returns the announcer's name.
 *
 * @returns {string} Name.
 */
export function getAnnouncer() {
  try {
    return getSettings().announcer || 'Admiral Ackbar';
  } catch {
    return 'Admiral Ackbar';
  }
}

/**
 * Sends a message to everyone, spoken by the announcer.
 *
 * @param {string} msg Message HTML.
 * @returns {void}
 */
export function broadcastAsAnnouncer(msg) {
  sendChat(getAnnouncer(), String(msg));
}

/**
 * Whispers a message to the GM (3.x speaker name kept for chat filters).
 *
 * @param {string} msg Message HTML.
 * @returns {void}
 */
export function whisperGM(msg) {
  sendChat('Its A Trap! script', `/w gm ${msg}`);
}

/**
 * Tells the GM about an error and logs its stack.
 *
 * @param {Error|string} err Error.
 * @returns {void}
 */
export function reportError(err) {
  const message = err?.message || String(err);
  diagnose('diagnostics.error', { error: message }, err instanceof Error ? err : undefined);
}

export const Chat = Object.freeze({
  broadcast: broadcastAsAnnouncer,
  whisperGM,
  error: reportError,
  getAnnouncer,
});
