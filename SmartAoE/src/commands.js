// ————— CHAT COMMANDS —————
//Finds the token to trigger from the chat selection. In Jumpgate the AoE squares can sit on top of the
//control token, so clicking it may select one of the squares instead: map a selected AoE square back to
//its link's control token. Returns undefined when nothing usable is selected.

import { sayError, sayLine } from './chat.js';
import { tr } from './text.js';
import { scriptName } from './constants.js';
import { handleCardButton, handleCardEdit } from './applied.js';
import { addStatusMarkers, applyDamage } from './damage.js';
import { deleteAoELinksAndControlToks, getLiveAoELinks } from './events.js';
import { getCaller } from './help.js';
import { updateMapWithAoE } from './map.js';
import { removedLayer, sendRemovedCard } from './removed.js';
import { splitBeforeFlag } from './utils.js';

/**
 * Picks the token to trigger from the chat selection. If an AoE grid square (path) is selected instead, as can
 * happen in Jumpgate where squares sit over the control token, it maps the path back to its link's control token.
 *
 * @param {object[]} selected - msg.selected entries ({_type, _id}).
 * @returns {object|undefined} Roll20 graphic to trigger, or undefined if nothing usable is selected.
 */
export const findTriggerToken = function (selected) {
  if (!selected || selected.length === 0) {
    return undefined;
  }
  for (const sel of selected) {
    if (sel._type === 'graphic') {
      const g = getObj('graphic', sel._id);
      if (g) {
        return g;
      }
    } else if (sel._type === 'path') {
      const link = state[scriptName].links.find((l) => (l.pathIDs || []).includes(sel._id));
      if (link) {
        const ctl = getObj('graphic', link.controlTokID);
        if (ctl) {
          return ctl;
        }
      }
    }
  }
  return undefined;
};

/**
 * Handles `!smartremove [tokenID]`. Deletes the AoE links, paths and control tokens for the given token, or the
 * first selected token if no ID is passed; whispers an error if neither is available.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handleRemoveCommand = async function (msg) {
  let tok;

  const { whisperString } = getCaller(msg);
  let tokID;

  const args = msg.content.split(/\s+/);

  if (args.length > 1) {
    tokID = args[1];
  } else if (msg.selected) {
    tokID = msg.selected[0]._id;
  } else {
    sayError(whisperString, tr('errors.selectToken'));
    return;
  }

  tok = getObj('graphic', tokID);
  if (!tok) {
    sayError(whisperString, tr('errors.noToken', { id: tokID }));
    return;
  }
  deleteAoELinksAndControlToks(tok);
};

/**
 * Handles `!smartquery [targetTokenID]`. Finds every AoE that covers the target token (or the first selected
 * token) and sends `!smarttrigger controlTokenID targetTokenID` for each one, so the target alone is resolved.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handleQueryCommand = async function (msg) {
  const { whisperString } = getCaller(msg);
  let targetTok;
  let targetTokID;

  const args = msg.content.split(/\s+/);

  if (args.length > 1) {
    targetTokID = args[1];
  } else if (msg.selected && msg.selected.length > 0) {
    targetTokID = msg.selected[0]._id;
  } else {
    sayError(whisperString, tr('errors.selectToken'));
    return;
  }
  targetTok = getObj('graphic', targetTokID);

  if (targetTok) {
    const aoeLinks = getLiveAoELinks(targetTokID, true);

    if (aoeLinks) {
      aoeLinks.links.forEach((link) => {
        sendChat('', `!smarttrigger ${link.controlTokID} ${targetTok.get('_id')}`);
      });
    }
  } else {
    sayError(whisperString, tr('errors.noToken', { id: targetTokID }));
  }
};

/**
 * Handles the buttons of results cards posted before 1.2.0, which carry the result themselves: `!smartapply
 * --args|tokenID|"name"|bars|damage|marker|zeroHPmarker|removeAtZero|gmWhisper|whisperString`.
 * Restores %apostrophe%/%backtick% escapes and %% as ::, applies the damage via applyDamage, adds the condition
 * marker, and reports the result in chat (GM whisper if gmWhisper is true). "n/a" means no marker; damage is
 * "/"-separated.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
const applyFromArgs = function (msg) {
  //Before parsing, Un-replace any temporary special character replacements made when the button event text was created
  let args = splitBeforeFlag(msg.content.replaceAll('%apostrophe%', "'").replaceAll('%backtick%', '`'), '--args');
  if (args.length > 1) {
    args = args[1].split(/\|/);
  }
  let damageMsg = '';

  const tokenID = args[1];
  const name = args[2];
  const bar = args[3].split(',').map((b) => b.trim());
  const damageArr = args[4].split('/').map((e) => Number.parseInt(e));
  const marker = args[5].replaceAll('%%', '::').replace('n/a', '') || ''; //not all commands will include status marker(s)
  const zeroHPmarker = args[6].replaceAll('%%', '::').replace('n/a', '') || ''; //not all commands will include seroHPmarker(s)
  const removeAtZero = args[7].includes('true');
  const gmWhisper = args[8].includes('true');
  const whisperString = args[9];

  const token = getObj('graphic', tokenID);
  if (token) {
    const wasRemoved = removedLayer(tokenID) !== undefined;
    damageMsg = applyDamage(tokenID, name, bar, damageArr, zeroHPmarker, removeAtZero);

    sayLine(gmWhisper ? '/w gm' : whisperString, damageMsg);

    if (marker) {
      addStatusMarkers(tokenID, marker);
    }
    if (!wasRemoved && removedLayer(tokenID) !== undefined) {
      sendRemovedCard([tokenID]);
    }
  } else {
    sayError(whisperString, tr('errors.noTokenMaybeDeleted', { id: tokenID }));
  }
};

/**
 * Handles `!smartapply`: `[undo] <card> <target number|all|gm>` and `set <card> <target number> <amount|x>` from a
 * results card, or the longer form of an older card.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handleApplyCommand = async function (msg) {
  const m = /^!smartapply\s+(undo\s+)?(r\d+)\s+(all|gm|\d+)\s*$/i.exec(msg.content);
  if (m) {
    handleCardButton(msg, { undo: Boolean(m[1]), cardID: m[2].toLowerCase(), which: m[3].toLowerCase() });
    return;
  }
  const edit = /^!smartapply\s+set\s+(r\d+)\s+(\d+)\s+(\S+)\s*$/i.exec(msg.content);
  if (edit) {
    handleCardEdit(msg, { cardID: edit[1].toLowerCase(), which: edit[2], value: edit[3] });
  } else if (msg.content.includes('--args|')) {
    applyFromArgs(msg);
  }
};

/**
 * Handles `!smartpinggm tokenID` and `!smartpingall tokenID`. Pings the token's location and moves the view there,
 * for all players (pingall) or only the caller (pinggm).
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handlePingCommand = async function (msg) {
  const { whisperString } = getCaller(msg);

  const args = msg.content.split(/\s+/);
  //the chat card buttons pass the token id; typed by hand, the selected token is pinged
  const tokenID = args[1] || msg.selected?.[0]?._id;
  if (tokenID === undefined) {
    sayError(whisperString, tr('errors.selectTokenToPing'));
    return;
  }

  const token = getObj('graphic', tokenID);
  if (token) {
    const page = getObj('page', token.get('_pageid'));
    if (msg.content.includes('smartpingall')) {
      sendPing(token.get('left'), token.get('top'), page.get('_id'), msg.playerid, true);
    } else {
      sendPing(token.get('left'), token.get('top'), page.get('_id'), msg.playerid, true, msg.playerid);
    }
  } else {
    sayError(whisperString, tr('errors.noTokenMaybeDeleted', { id: tokenID }));
  }
};

/**
 * Handles `!smartrotateorigin cw|ccw` with a token selected. Moves each linked non-floating AoE (or wall) to the
 * next or previous candidate origin point and redraws it. "ccw" rotates counter-clockwise; anything else rotates
 * clockwise.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handleRotateOriginCommand = async function (msg) {
  const { whisperString } = getCaller(msg);
  const cmd = msg.content.split(/\s+/);
  if (cmd.length <= 1) {
    return;
  }
  const tok = msg.selected?.[0] ? getObj('graphic', msg.selected[0]._id) : undefined;
  if (!tok) {
    sayError(whisperString, tr('errors.selectTokenToRotate'));
    return;
  }
  //"ccw" rotates the originPt counter-clockwise; anything else clockwise
  const direction = /ccw/i.exec(cmd[1]) ? -1 : 1;
  const aoeLinks = getLiveAoELinks(tok.get('id'));
  if (!aoeLinks) {
    return;
  }
  //for each link associated with selected token (could be originTok or controlTok)
  aoeLinks.links.forEach((link, a) => {
    //if floating AoE, rotating the origin point has no meaning (unless it is a wall, lol)
    if (link.aoeFloat !== false && !/wall/i.exec(link.aoeType)) {
      return;
    }
    //find new index (recycle through array of potential originPts)
    const count = link.originPts.length;
    link.originIndex = (((link.originIndex + direction) % count) + count) % count;

    const oTok = getObj('graphic', link.originTokID);
    const offsetX = link.originPts[link.originIndex].x - oTok.get('left');
    const offsetY = link.originPts[link.originIndex].y - oTok.get('top');
    //Re-draw this AoE only (it used to redraw every linked AoE with this one's offsets)
    updateMapWithAoE({ links: [link], indices: [aoeLinks.indices[a]] }, false, offsetX, offsetY);
  });
};
