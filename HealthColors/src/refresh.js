import { gmWhisper } from './chat.js';
import { handleToken } from './health.js';
import { releaseAura1 } from './tokens.js';
import { deepClone, escapeForChat } from './utils.js';

/**
 * Handles the visual transition when switching between aura and tint modes.
 * Processes every token in a single drain queue pass: when switching to tint mode
 * it releases aura1 on each token (see releaseAura1) before re-evaluating health, ensuring no stale
 * HC-set aura rings remain. When switching to aura mode it re-evaluates health
 * directly so tokenSet clears the tint and applies the aura ring in one step.
 *
 * @param {boolean} toTint - True when switching into tint mode, false when switching out.
 */
export function modeSwitch(toTint) {
  const workQueue = findObjs({
    type: 'graphic',
    subtype: 'token',
    layer: 'objects',
  });
  const drainQueue = () => {
    const token = workQueue.shift();
    if (!token) return;
    if (toTint) releaseAura1(token);
    const prev = deepClone(token);
    handleToken(token, prev, 'YES');
    setTimeout(drainQueue, 0);
  };
  drainQueue();
}
/**
 * Forces a re-evaluation of every token on the objects layer,
 * processing them one at a time via a setTimeout drain queue to avoid
 * blocking the Roll20 sandbox event loop.
 */
export function menuForceUpdate() {
  const workQueue = findObjs({
    type: 'graphic',
    subtype: 'token',
    layer: 'objects',
  });
  gmWhisper(`Refreshing ${workQueue.length} Tokens`);
  const drainQueue = () => {
    const token = workQueue.shift();
    if (token) {
      const prev = deepClone(token);
      handleToken(token, prev, 'YES');
      setTimeout(drainQueue, 0);
    } else {
      gmWhisper('Finished Refreshing Tokens');
    }
  };
  drainQueue();
}
/**
 * Forces a health-color update on all currently selected tokens.
 * Whispers the list of updated token names to the GM.
 *
 * @param {object} msg - Roll20 chat message object with a populated `selected` array.
 */
export function manUpdate(msg) {
  const tokens = (msg.selected || [])
    .filter((sel) => sel._type === 'graphic')
    .map((sel) => getObj('graphic', sel._id))
    .filter(Boolean);
  if (tokens.length === 0) {
    gmWhisper('Select one or more tokens first, then press <b>Update Selected</b> (or run <code>!aura update</code>).');
    return;
  }
  const names = tokens.map((token) => {
    handleToken(token, deepClone(token), 'YES');
    return escapeForChat(token.get('name') || '(unnamed token)');
  });
  gmWhisper(`Updated ${names.length} token${names.length === 1 ? '' : 's'}:<br>${names.join('<br>')}`);
}
