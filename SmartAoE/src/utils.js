// ————— UTILITIES —————

import { sayError } from './chat.js';
import { tr } from './text.js';

/** A problem to tell the person who sent the command, word for word: thrown on purpose, so no stack trace is logged. */
export class ChatError extends Error {}

/**
 * Checks whether a value is a finite number (excludes NaN, Infinity and numeric strings).
 *
 * @param {*} value - Value to test.
 * @returns {boolean} True if value is a finite number.
 */
export const isNumber = function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
};

//Jukebox function taken from Kurt J.'s Scriptcards script'
/**
 * Starts playing the jukebox track with the given title. Whispers an error to chat if no such track exists.
 * Adapted from Kurt J.'s ScriptCards script.
 *
 * @param {string} trackname - Title of the Roll20 jukebox track.
 * @param {string} whisperString - Whisper prefix (e.g. '/w gm') used for the error message.
 */
export const playJukeboxTrack = function (trackname, whisperString) {
  const track = findObjs({ type: 'jukeboxtrack', title: trackname })[0];
  if (track) {
    track.set('softstop', false);
    track.set('playing', true);
  } else {
    sayError(whisperString, tr('errors.jukebox', { name: trackname }));
  }
};

/**
 * Adds a custom entry to, or removes a SmartAoE entry from, the Campaign turn order and writes it back to Campaign().
 * Added turns are inserted directly after the current turn and, when linked, tagged with a smartaoeid so they can
 * be removed when the control token is deleted.
 *
 * @param {string} operation - 'add' or 'remove'; anything else is a no-op.
 * @param {string} turnName - Custom name shown in the turn tracker (add only).
 * @param {number|string} turnValue - Initial turn value 'pr' (add only).
 * @param {string} turnFormula - Turn tracker formula applied each round (add only).
 * @param {string} controlTokID - Control token id stored as smartaoeid (add) or used to find the turn to remove
 *   (remove).
 * @param {string} pageID - Page id stored on the turn entry (add only).
 * @param {boolean} [linkToToken=true] - Whether to tag the added turn with smartaoeid so it is removed with the
 *   control token.
 */
export const modifyTurnTracker = function (
  operation,
  turnName,
  turnValue,
  turnFormula,
  controlTokID,
  pageID,
  linkToToken = true,
) {
  let turnOrder;
  if (Campaign().get('turnorder') !== '') {
    turnOrder = JSON.parse(Campaign().get('turnorder'));
  } else {
    turnOrder = [];
  }

  switch (operation) {
    case 'add': {
      //Add custom turn immediately after the current turn.
      //      NOTE: we add an additional parameter "smartaoeid". This is to allow removal of the turn when the controlTok is deleted
      //      We could have used the normal "id" parameter, but the turn tracker won't allow us to override the name if we do so. Defaulting to the name of the controlTok rather than the AoE effect name
      let newTurn;
      if (linkToToken) {
        newTurn = {
          id: '-1',
          pr: turnValue,
          custom: turnName,
          _pageid: pageID,
          formula: turnFormula,
          smartaoeid: controlTokID,
        };
      } else {
        newTurn = { id: '-1', pr: turnValue, custom: turnName, _pageid: pageID, formula: turnFormula };
      }
      turnOrder.splice(1, 0, newTurn);
      Campaign().set('turnorder', JSON.stringify(turnOrder));
      break;
    }
    case 'remove': {
      const turnIndex = turnOrder.findIndex((t) => t.smartaoeid === controlTokID);
      if (turnIndex > -1) {
        turnOrder.splice(turnIndex, 1);
        Campaign().set('turnorder', JSON.stringify(turnOrder));
      }
      break;
    }
    default:
      break;
  }
};

/**
 * Splits text wherever a run of whitespace is followed by a flag such as `--`, dropping the whitespace and the flag.
 * The same as `text.split(/\s+--/)`, without the regex's backtracking on long runs of spaces.
 *
 * @param {string} text - Text to split.
 * @param {string} flag - Flag that starts each new part, e.g. '--' or '--args'.
 * @returns {string[]} The parts, the first being any text before the first flag.
 */
export const splitBeforeFlag = function (text, flag) {
  const parts = [];
  let start = 0;
  let at = text.indexOf(flag);
  while (at !== -1) {
    let space = at;
    while (space > start && /\s/.test(text[space - 1])) {
      space -= 1;
    }
    if (space < at) {
      parts.push(text.slice(start, space));
      start = at + flag.length;
      at = text.indexOf(flag, start);
    } else {
      at = text.indexOf(flag, at + 1);
    }
  }
  parts.push(text.slice(start));
  return parts;
};

/**
 * Replaces each `{{…}}` on one line with its contents padded by a space, as `replaceAll(/\{\{(.*?)\}\}/g, ' $1 ')`
 * does, without the regex's backtracking.
 *
 * @param {string} text - Text such as a !smartaoe command.
 * @returns {string} The text with the double braces taken away.
 */
export const unwrapDoubleBraces = function (text) {
  let out = '';
  let pos = 0;
  let open = text.indexOf('{{');
  while (open !== -1) {
    const close = text.indexOf('}}', open + 2);
    if (close === -1) {
      break;
    }
    const newline = text.indexOf('\n', open + 2);
    if (newline !== -1 && newline < close) {
      open = text.indexOf('{{', open + 1);
      continue;
    }
    out += `${text.slice(pos, open)} ${text.slice(open + 2, close)} `;
    pos = close + 2;
    open = text.indexOf('{{', pos);
  }
  return out + text.slice(pos);
};

/**
 * The size of a page's grid squares, in units of 70 pixels. A page with no grid has a snapping_increment of 0; it is
 * treated as having 70 pixel squares, because stepping across it 0 pixels at a time would never end.
 *
 * @param {object} page - Roll20 page.
 * @returns {number} The snapping increment, always more than 0.
 */
export const gridIncrementOf = function (page) {
  const increment = Number(page.get('snapping_increment'));
  return increment > 0 ? increment : 1;
};

/**
 * Deletes a graphic from the board if it still exists.
 *
 * @param {string} tokID - Roll20 graphic ID.
 */
export const removeToken = function (tokID) {
  const tok = getObj('graphic', tokID);

  if (tok) {
    tok.remove();
  }
};
