// ————— EVENT HANDLERS —————
//Move DL path to remain under source token

import { scriptName } from './constants.js';
import { forgetEvasion } from './evasion.js';
import { getAoELinks } from './links.js';
import { snapToGrid, updateMapWithAoE } from './map.js';
import { deleteLinkedPaths } from './paths.js';
import { forgetRemoved } from './removed.js';
import { offerGiveBack } from './resource.js';
import { modifyTurnTracker, playJukeboxTrack, removeToken } from './utils.js';

/**
 * Removes AoEs that lost a token without SmartAoE being told, such as a control token deleted while the API sandbox
 * was stopped. What is left of each goes, as it would have when the token was deleted: its drawing, turn and
 * remaining control tokens.
 *
 * @param {object[]} stale - Links whose control or origin token no longer exists.
 */
const removeStaleLinks = function (stale) {
  //out of state first, so that removing a control token below does not find its link again
  state[scriptName].links = state[scriptName].links.filter((link) => !stale.includes(link));
  stale.forEach((link) => {
    deleteLinkedPaths(link.pathIDs || []);
    removeToken(link.imageTokID);
    modifyTurnTracker('remove', '', '', '', link.controlTokID, '');
    if (link.controlTokID !== link.originTokID) {
      removeToken(link.controlTokID);
    }
    //a wall's origin is a second control token, not the caster
    if (link.aoeType === 'wall') {
      removeToken(link.originTokID);
    }
  });
  offerGiveBack(stale);
  log(`${scriptName}: removed ${stale.length} AoE(s) whose control or origin token no longer exists.`);
};

/**
 * As getAoELinks, but only gives AoEs that still have both their tokens, and removes any found that do not.
 *
 * @param {string} ID - Control/origin token id, or a target token id when fromTarget is true.
 * @param {boolean} [fromTarget=false] - Search by area overlap with the target token instead of by id.
 * @returns {{links:object[], indices:number[]}|undefined} As getAoELinks.
 */
export const getLiveAoELinks = function (ID, fromTarget = false) {
  const found = getAoELinks(ID, fromTarget);
  const stale = (found?.links ?? []).filter(
    (link) => !getObj('graphic', link.controlTokID) || !getObj('graphic', link.originTokID),
  );
  if (stale.length === 0) {
    return found;
  }
  removeStaleLinks(stale);
  return getAoELinks(ID, fromTarget);
};

/**
 * 'change:graphic' handler. When a token linked to an AoE is moved, optionally snaps it to a grid intersection,
 * plays the move sound and redraws the linked AoE(s) via updateMapWithAoE. Ignores changes that do not alter
 * left/top.
 *
 * @param {object} obj - Roll20 graphic (token) after the change.
 * @param {object} prev - Previous attribute values of the graphic (plain object).
 * @returns {Promise<void>}
 */
export async function smartAoE_handleTokenChange(obj, prev) {
  let whisperString;
  //find all paths linked to token, returns an array of aoeLinks objects or undefined
  //aoeLinks object looks like {links:[{aoeType, originTokID, controlTokID, pathIDs[], pageID}], indices:[]}

  //only trigger when token is moved
  if (obj.get('left') === prev.left && obj.get('top') === prev.top) {
    return;
  }

  const tokID = obj.get('id');
  const aoeLinks = getLiveAoELinks(tokID);

  //potentially force the AoEControlToken to snap to a grid intersection or square centre for floating AoEs
  let tempLinks = [];
  if (aoeLinks) {
    tempLinks = aoeLinks.links.filter((link) => {
      return (
        (link.forceIntersection || link.centreOnSquare) &&
        (link.controlTokID === tokID || (link.originTokID === tokID && obj.get('name') === 'AoEControlToken'))
      );
    });
  }

  if (tempLinks.length > 0) {
    snapToGrid(obj, !tempLinks[0].forceIntersection);
  }

  if (aoeLinks && obj) {
    //optional sound fx during move
    const trackName = aoeLinks.links[0].moveSound;
    if (trackName !== '') {
      whisperString = aoeLinks.links[0].whisperString || '';
      playJukeboxTrack(trackName, whisperString);
    }
    updateMapWithAoE(aoeLinks);
  }
}

/**
 * The tokens that go when one of an AoE's tokens is deleted.
 *
 * @param {object} link - The AoE link.
 * @param {string} tokID - The deleted token's id.
 * @returns {string[]} Token ids; the deleted one may be among them.
 */
const tokensToRemove = function (link, tokID) {
  const ids = [];
  //the control token goes with the source token, and with the AoE's image, but never a caster that is its own
  //control token
  if ((tokID === link.originTokID || tokID === link.imageTokID) && link.controlTokID !== link.originTokID) {
    ids.push(link.controlTokID);
  }
  if (link.imageTokID) {
    ids.push(link.imageTokID);
  }
  //for walls (for which we spawned *two* controlToks), delete the "origin tok" also
  if (/wall/i.test(link.aoeType)) {
    ids.push(link.originTokID);
  }
  return ids;
};

/**
 * Whether a token was only made for its AoE: a control token, either end of a wall, or the AoE's image. A caster that
 * is its own control token is not.
 *
 * @param {string} tokID - Token id.
 * @returns {boolean} True when the token should go with its AoE.
 */
const madeForAoE = (tokID) =>
  (getAoELinks(tokID)?.links ?? []).some(
    (link) =>
      link.imageTokID === tokID ||
      (link.controlTokID === tokID && link.controlTokID !== link.originTokID) ||
      (link.originTokID === tokID && /wall/i.test(link.aoeType)),
  );

/**
 * Removes a token's AoEs on request (!smartremove). Nobody has deleted the token itself, so it goes too when it was
 * only made for an AoE; a caster stays.
 *
 * @param {object} tok - Roll20 graphic: a caster or an AoE's own token.
 */
export const removeAoEsOf = function (tok) {
  const goes = madeForAoE(tok.id);
  deleteAoELinksAndControlToks(tok);
  if (goes) {
    removeToken(tok.id);
  }
};

/**
 * Tears down every AoE linked to a token: removes any turn-tracker entry for it, deletes the linked paths,
 * splices the links out of state, removes associated control tokens (and the second token spawned for walls),
 * and plays the delete sound.
 *
 * @param {object} obj - Roll20 graphic (token) being removed; may be an origin or control token.
 */
export const deleteAoELinksAndControlToks = function (obj) {
  const controlToks = [];
  const tokID = obj['id'];

  //Possibly remove a value from the turn tracker
  modifyTurnTracker('remove', '', '', '', tokID, '');

  const aoeLinks = getAoELinks(obj.get('id'));

  if (aoeLinks) {
    //aoeLinks.indices.forEach((index) => {
    for (let i = aoeLinks.indices.length - 1; i > -1; i--) {
      //delete the linked paths and clear the the associated links arrays from the state object
      const stateLinkIndex = aoeLinks.indices[i];
      deleteLinkedPaths(state[scriptName].links[stateLinkIndex].pathIDs);

      controlToks.push(...tokensToRemove(aoeLinks.links[i], tokID));

      state[scriptName].links.splice(stateLinkIndex, 1);
    }
    controlToks.forEach((id) => {
      removeToken(id);
    });
    offerGiveBack(aoeLinks.links);
    const trackName = aoeLinks.links[0].deleteSound;
    if (trackName !== '') {
      const whisperString = aoeLinks.links[0].whisperString || '';
      playJukeboxTrack(trackName, whisperString);
    }
  }
};

/**
 * 'destroy:graphic' handler. Cleans up any AoE links, paths and control tokens tied to the deleted token.
 *
 * @param {object} obj - Roll20 graphic (token) that was destroyed.
 */
export const smartAoE_handleRemoveToken = function (obj) {
  deleteAoELinksAndControlToks(obj);
  forgetRemoved(obj.id);
  forgetEvasion(obj.id);
};
