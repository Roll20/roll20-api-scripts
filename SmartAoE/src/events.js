// ————— EVENT HANDLERS —————
//Move DL path to remain under source token

import { scriptName } from './constants.js';
import { removeToken } from './damage.js';
import { getAoELinks } from './links.js';
import { snapToIntersection, updateMapWithAoE } from './map.js';
import { deleteLinkedPaths } from './paths.js';
import { modifyTurnTracker, playJukeboxTrack } from './utils.js';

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
  const aoeLinks = getAoELinks(tokID);

  //potentially force the AoEControlToken to snap to grid intersection for floating AoE squares
  let tempLinks = [];
  if (aoeLinks) {
    tempLinks = aoeLinks.links.filter((link) => {
      return (
        link.forceIntersection &&
        (link.controlTokID === tokID || (link.originTokID === tokID && obj.get('name') === 'AoEControlToken'))
      );
    });
  }

  if (tempLinks.length > 0) {
    snapToIntersection(obj);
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

      //If deleted token is a source token, remove all control tokens associated with that source token
      if (tokID === aoeLinks.links[i].originTokID && tokID !== aoeLinks.links[i].controlTokID) {
        controlToks.push(aoeLinks.links[i].controlTokID);
      }

      //for walls (for which we spawned *two* controlToks), delete the "origin tok" also
      if (aoeLinks.links[i].aoeType.match(/wall/i)) {
        controlToks.push(aoeLinks.links[i].originTokID);
      }

      state[scriptName].links.splice(stateLinkIndex, 1);
    }
    controlToks.forEach((id) => {
      removeToken(id);
    });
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
};
