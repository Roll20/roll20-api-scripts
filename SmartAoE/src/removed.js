// ————— TOKENS REMOVED AT 0 HP —————
// --removeAtZero does not delete a token: it goes to the back of the map layer, where no AoE hits it, until the GM
// deletes it or brings it back.

import {
  buildButton,
  buildButtonGrid,
  buildCard,
  buildItemTitle,
  buildSecondaryButton,
  chatText,
  sayError,
  sayLine,
} from './chat.js';
import { COMMAND, scriptName } from './constants.js';
import { getCaller } from './help.js';
import { notifyObservers, tokenSnapshot } from './observers.js';
import { getState } from './state.js';
import { tr } from './text.js';
import { removeToken } from './utils.js';

/**
 * The layer a token was on before it was removed at 0 HP.
 *
 * @param {string} tokID - Token id.
 * @returns {string|undefined} The layer, or undefined when the token is not waiting for the GM.
 */
export const removedLayer = (tokID) => getState().removed[tokID];

/**
 * Stops keeping a token for the GM's decision.
 *
 * @param {string} tokID - Token id.
 */
export const forgetRemoved = function (tokID) {
  delete getState().removed[tokID];
};

/**
 * Notes that a token is being removed at 0 HP. One that is waiting already keeps the layer it first had.
 *
 * @param {object} tok - Roll20 graphic, still on its own layer.
 * @returns {{layer: string}} The change to make to the token.
 */
export const keepRemoved = function (tok) {
  const { removed } = getState();
  removed[tok.id] ??= tok.get('layer');
  return { layer: 'map' };
};

/**
 * The tokens waiting for the GM. One that has gone, or that the GM moved off the map layer by hand, is forgotten.
 *
 * @returns {object[]} Roll20 graphics.
 */
export const removedTokens = function () {
  const waiting = [];
  Object.keys(getState().removed).forEach((id) => {
    const tok = getObj('graphic', id);
    if (tok?.get('layer') === 'map') {
      waiting.push(tok);
    } else {
      forgetRemoved(id);
    }
  });
  return waiting;
};

/** The Delete and Bring back buttons for some tokens. */
const decisionButtons = (ids, many) =>
  buildButtonGrid(
    [
      buildButton(tr(many ? 'buttons.deleteAll' : 'buttons.delete'), `${COMMAND} removed delete ${ids.join(' ')}`),
      buildSecondaryButton(
        tr(many ? 'buttons.bringAllBack' : 'buttons.bringBack'),
        `${COMMAND} removed restore ${ids.join(' ')}`,
      ),
    ],
    2,
  );

/**
 * Asks the GM what to do with tokens that reached 0 HP.
 *
 * @param {string[]} ids - Token ids; nothing is sent when there are none.
 */
export const sendRemovedCard = function (ids) {
  const tokens = ids.map((id) => getObj('graphic', id)).filter(Boolean);
  if (tokens.length === 0) {
    return;
  }
  const parts = [`<div>${chatText(tr('removed.body'))}</div>`];
  tokens.forEach((tok) => {
    parts.push(buildItemTitle(tok.get('name') || tr('removed.unnamed')), decisionButtons([tok.id], false));
  });
  if (tokens.length > 1) {
    parts.push(
      buildItemTitle(tr('removed.all')),
      decisionButtons(
        tokens.map((tok) => tok.id),
        true,
      ),
    );
  }
  sendChat(scriptName, `/w gm ${buildCard(tr('titles.removed'), parts.join(''))}`);
};

/** Puts a token back on the layer it came from, above the others there. */
const bringBack = function (tok) {
  const prevTok = tokenSnapshot(tok);
  tok.set('layer', removedLayer(tok.id));
  toFront(tok);
  forgetRemoved(tok.id);
  notifyObservers('tokenChange', tok, prevTok);
};

/**
 * Handles `!smartaoe removed [delete|restore <token ids>]` (GM only): lists the tokens waiting, deletes some for
 * good, or brings some back. Only tokens that SmartAoE removed can be named.
 *
 * @param {object} msg - Roll20 chat message.
 */
export const handleRemovedCommand = function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  if (msg.playerid !== 'API' && !playerIsGM(msg.playerid)) {
    sayError(whisperString, tr('errors.gmOnly'));
    return;
  }
  const [, action, ...ids] = msg.content.trim().split(/\s+/).slice(1);
  const waiting = removedTokens();
  if (action === undefined) {
    if (waiting.length === 0) sayLine(whisperString, tr('removed.none'));
    sendRemovedCard(waiting.map((tok) => tok.id));
    return;
  }
  const chosen = waiting.filter((tok) => ids.includes(tok.id));
  const remove = action.toLowerCase() === 'delete';
  if (chosen.length === 0 || (!remove && action.toLowerCase() !== 'restore')) {
    sayError(whisperString, tr('removed.notWaiting'));
    return;
  }
  const names = chosen.map((tok) => tok.get('name') || tr('removed.unnamed')).join(', ');
  chosen.forEach((tok) => {
    if (remove) {
      forgetRemoved(tok.id);
      removeToken(tok.id);
    } else {
      bringBack(tok);
    }
  });
  sayLine(whisperString, tr(remove ? 'removed.deleted' : 'removed.restored', { names }));
};
