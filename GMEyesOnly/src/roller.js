// Sending real /sr and /ssr rolls and catching their results.
//
// Every roll is sent as a visible /sr or /ssr, so the GM sees Roll20's own
// secret card where the game's client has them. Roll20 then raises
// chat:message for the Mod's own roll (type secretrollresult or
// supersecretrollresult, playerid "API"), in every client; that is where the
// total is read. Rolls are matched by their expression, oldest first.
//
// If nothing comes back in time (the roll was refused), the same expression
// is rolled silently with an inline roll so the GM still gets a result, and
// the caller is told Roll20's card did not show.

import { API_PLAYER_ID, ROLL_TIMEOUT_MS, SCRIPT_NAME, SECRET_TYPES } from './constants.js';
import { matchKey, readResult } from './dice.js';

const pending = [];

/**
 * Rolls an expression silently with an inline roll.
 *
 * @param {string} expr Dice expression.
 * @returns {Promise<object|null>} Result (see readResult), or null.
 */
export function rollQuietly(expr) {
  return new Promise((resolve) => {
    try {
      sendChat('', `[[${expr}]]`, (ops) => {
        const roll = ops?.[0]?.inlinerolls?.[0];
        if (!roll?.results) {
          resolve(null);
          return;
        }
        resolve(readResult({ ...roll.results, total: roll.results.total }));
      });
    } catch (err) {
      log(`${SCRIPT_NAME}: inline roll failed: ${err?.message || err}`);
      resolve(null);
    }
  });
}

/**
 * Sends a secret roll and waits for its result.
 *
 * @param {object} options Options.
 * @param {string} options.speaker sendChat speaker (`character|<id>`, `player|<id>` or a name).
 * @param {string} options.expr Dice expression.
 * @param {string} options.mode sr or ssr.
 * @param {number} [options.timeout] How long to wait.
 * @returns {Promise<{result: object|null, viaRoll20: boolean}>} Result, and whether it came back through Roll20's secret roll.
 */
export function sendSecretRoll({ speaker, expr, mode, timeout = ROLL_TIMEOUT_MS }) {
  return new Promise((resolve) => {
    const entry = { key: matchKey(expr), mode, done: false };
    entry.finish = (result) => {
      if (entry.done) {
        return;
      }
      entry.done = true;
      clearTimeout(entry.timer);
      const i = pending.indexOf(entry);
      if (i >= 0) {
        pending.splice(i, 1);
      }
      if (result) {
        resolve({ result, viaRoll20: true });
        return;
      }
      rollQuietly(expr).then((quiet) => resolve({ result: quiet, viaRoll20: false }));
    };
    entry.timer = setTimeout(() => entry.finish(null), timeout);
    pending.push(entry);
    try {
      sendChat(speaker, `/${mode} ${expr}`);
    } catch (err) {
      log(`${SCRIPT_NAME}: /${mode} failed: ${err?.message || err}`);
      entry.finish(null);
    }
  });
}

/**
 * Takes a secret roll result if it answers one of the Mod's own rolls.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {boolean} True when it was the Mod's own roll.
 */
export function takeOwnRoll(msg) {
  if (msg.playerid !== API_PLAYER_ID || !SECRET_TYPES[msg.type]) {
    return false;
  }
  const key = matchKey(msg.origRoll);
  const mode = SECRET_TYPES[msg.type];
  const entry = pending.find((p) => p.key === key && p.mode === mode && !p.done);
  if (!entry) {
    return false;
  }
  entry.finish(readResult(msg.content));
  return true;
}

/**
 * Says how many rolls are waiting (for tests and status).
 *
 * @returns {number} Waiting rolls.
 */
export function pendingCount() {
  return pending.length;
}
