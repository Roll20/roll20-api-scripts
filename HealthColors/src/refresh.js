import { gmLine, gmWhisper } from './chat.js';
import { handleToken } from './health.js';
import { hasSquareAura1, isAutoShape } from './shapes.js';
import { releaseAura1, releaseColours, releaseTint } from './tokens.js';
import { rich, tr } from './text.js';
import { deepClone, escapeForChat } from './utils.js';

/**
 * Handles the visual transition when switching between aura and tint modes.
 * Processes every token in a single drain queue pass: when switching to tint mode
 * it releases aura1 on each token (see releaseAura1) before re-evaluating health, ensuring no stale
 * HC-set aura rings remain. When switching to aura mode it clears the tint HealthColors
 * set, then re-evaluates health so tokenSet applies the aura ring.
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
    else releaseTint(token);
    const prev = deepClone(token);
    handleToken(token, prev, 'YES');
    setTimeout(drainQueue, 0);
  };
  drainQueue();
}
/**
 * Makes every token's Aura 1 round again when the Shape setting goes from Square or Square
 * Border to Auto or Auto Border. HealthColors made those tokens square itself, and Auto would
 * otherwise take each of them for a token the GM set to Square. Call it before repainting.
 *
 * @param {string} from - The Shape setting before the change.
 */
export function clearOwnSquares(from) {
  const s = state.HealthColors;
  if (!String(from).startsWith('Square') || !isAutoShape(s.Aura1Shape)) return;
  // In tint mode, or while HealthColors is off, the shape is the GM's.
  if (s.auraTint || s.auraColorOn !== true) return;
  findObjs({ type: 'graphic', subtype: 'token', layer: 'objects' })
    .filter(hasSquareAura1)
    .forEach((token) => token.set('aura1_options', 'circle'));
}
/**
 * Forces a re-evaluation of every token on the objects layer,
 * processing them one at a time via a setTimeout drain queue to avoid
 * blocking the Roll20 sandbox event loop. While HealthColors is off it takes its colours
 * off every token instead, so turning it off and refreshing leaves the tokens plain.
 */
export function menuForceUpdate() {
  const workQueue = findObjs({
    type: 'graphic',
    subtype: 'token',
    layer: 'objects',
  });
  gmLine(rich('refresh.start', { count: workQueue.length }));
  const enabled = state.HealthColors.auraColorOn === true;
  const drainQueue = () => {
    const token = workQueue.shift();
    if (token) {
      if (enabled) handleToken(token, deepClone(token), 'YES');
      else releaseColours(token);
      setTimeout(drainQueue, 0);
    } else {
      gmLine(rich('refresh.done'));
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
    gmLine(rich('refresh.selectFirst'));
    return;
  }
  const names = tokens.map((token) => {
    handleToken(token, deepClone(token), 'YES');
    return escapeForChat(token.get('name') || tr('common.unnamedToken'));
  });
  gmWhisper(`${rich('refresh.updated', { count: names.length })}<br>${names.join('<br>')}`);
}
