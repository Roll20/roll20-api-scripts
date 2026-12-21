// ————— AOE LINKS (STATE) —————

import { schemaVersion, scriptName } from './constants.js';
import { rememberZeroHPMarkers } from './damage.js';
import { calcRectangleOverlapArea, getCellCoords } from './geometry.js';
import { gridIncrementOf } from './utils.js';

/**
 * Expands a hex colour (#rgb, #rgba, #rrggbb or #rrggbbaa) to the full 8-digit #rrggbbaa form.
 *
 * @param {string} htmlstring - Hex colour string, with or without '#'.
 * @param {string} [defaultAlpha='ff'] - Alpha to append when the input has none.
 * @returns {string} Colour in '#rrggbbaa' form (other lengths are returned unchanged with '#').
 */
export const toFullColor = function (htmlstring, defaultAlpha = 'ff') {
  let s = htmlstring.toLowerCase().replaceAll(/[^0-9a-f]/g, ''); //strip every non-hex character (was the first only)
  switch (s.length) {
    case 3:
      s = `${s[0]}${s[0]}${s[1]}${s[1]}${s[2]}${s[2]}${defaultAlpha}`;
      break;
    case 4:
      s = `${s[0]}${s[0]}${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
      break;
    case 6:
      s = `${s}${defaultAlpha}`;
      break;
  }
  return `#${s}`;
};

/**
 * Empties SmartAoE's links: every AoE in the campaign is unlinked (paths and control tokens are left on the board).
 * Used on first install, when the stored schema is unknown, and by !smartclearcache.
 */
export const resetLinks = function () {
  const old = state[scriptName] || {};
  state[scriptName] = {
    version: schemaVersion,
    links: [],
  };
  //the GM's settings and one-off notices are not part of the links, so they survive a reset
  if (old.config) state[scriptName].config = old.config;
  if (old.notices) state[scriptName].notices = old.notices;
};

/**
 * Writes recalculated path ids, origin index and bounding box back to an existing AoE link in state.
 *
 * @param {number} linkIndex - Index of the link in state[scriptName].links.
 * @param {string[]} pathIDs - Ids of the AoE's current Roll20 paths (copied).
 * @param {number} originIndex - Index into the link's originPts of the active origin.
 * @param {pt[]} boundingBox - Corner points [UL, UR, LR, LL] of the affected grid area.
 */
export const updateAoELink = function (linkIndex, pathIDs, originIndex, boundingBox) {
  //clear old paths from memory

  state[scriptName].links[linkIndex].pathIDs = pathIDs.map((x) => x);
  state[scriptName].links[linkIndex].originIndex = originIndex;
  state[scriptName].links[linkIndex].boundingBox = boundingBox;
};

/** The link keys copied unchanged from the options, in the order they are stored (saved state keeps this order). */
const LINK_KEYS_HEAD = [
  'controlTokName',
  'aoeType',
  'coneWidth',
  'aoeFloat',
  'instant',
  'forceIntersection',
  'aoeColor',
  'aoeOutlineColor',
  'gridColor',
  'radius',
  'wallWidth',
  'fxType',
  'minGridArea',
  'minTokArea',
  'pageID',
  'originTokID',
  'controlTokID',
];
const LINK_KEYS_TAIL = [
  'saveFormula',
  'saveName',
  'ignoreAttr',
  'ignoreVal',
  'DC',
  'noSave',
  'damageBar',
  'autoApply',
  'damageFormula1',
  'damageFormula2',
  'damageBase1',
  'damageBase2',
  'damageType1',
  'damageType2',
  'rollDamage1',
  'rollDamage2',
  'damageSaveRule',
  'resistanceRule',
  'vulnerableRule',
  'immunityRule',
  'resistAttrs',
  'vulnerableAttrs',
  'immunityAttrs',
  'conditionPass',
  'conditionFail',
  'zeroHPmarker',
  'removeAtZero',
  'hideNames',
  'spawnSound',
  'moveSound',
  'triggerSound',
  'deleteSound',
  'cardParameters',
  'whisperString',
  'whisperAll',
  'whisperResults',
  'outlineOnly',
  'aoeLayer',
  'casterCondition',
  'casterConditionOnFail',
  'affectsCaster',
  'blockedBy',
];

/**
 * Creates a new AoE link record from the parsed !smartaoe options and saves it to state[scriptName].links.
 * Also records the zero-HP markers via rememberZeroHPMarkers.
 *
 * @param {object} o - The AoE options (see options.js), plus controlTokID, originPt (the starting origin, stored
 *   as originPts[0]), originTokID, pathID (the first drawn path), pageID and whisperString.
 * @returns {object} The new link object.
 */
export const makeAoELink = function (o) {
  const link = {};
  LINK_KEYS_HEAD.forEach((key) => {
    link[key] = o[key];
  });
  link.boundingBox = []; //will be array of pts [UL, UR, LR, LL], defined by the min/max x/y of the affected grid squares
  link.originType = o.originType;
  link.originPts = [o.originPt];
  link.originIndex = 0;
  link.pathIDs = [o.pathID];
  LINK_KEYS_TAIL.forEach((key) => {
    link[key] = o[key];
  });

  state[scriptName].links.push(link);
  rememberZeroHPMarkers(o.zeroHPmarker);
  return link;
};

//Return object containing arrays of {[linkObj], [indices]} from state object, given tokenID or pathID based on searchType. Returns undefined if none found.
//normally an AoEControlToken id is passed, but a potential target token_id can also be passed (fromTarget=true) to find all AoE's that overlap the target's square
/**
 * Finds AoE links in state. Normally matches links whose control or origin token is the given id. With fromTarget,
 * treats the id as a target token and returns the links on its page whose grid squares cover at least minTokArea of
 * the token.
 * Grid-square paths that no longer exist are skipped.
 *
 * @param {string} ID - Control/origin token id, or a target token id when fromTarget is true.
 * @param {boolean} [fromTarget=false] - Search by area overlap with the target token instead of by id.
 * @returns {{links:object[], indices:number[]}|undefined} Matching links and their indices in state, or undefined
 *   if none are found.
 */
export const getAoELinks = function (ID, fromTarget = false) {
  const linkObjs = [];
  const indices = [];

  if (fromTarget) {
    const tok = getObj('graphic', ID);
    if (!tok) {
      return undefined;
    }
    const tokX = tok.get('left');
    const tokY = tok.get('top');
    const tokWidth = tok.get('width');
    const tokHeight = tok.get('height');
    const tokArea = tokWidth * tokHeight;
    const tokCorners = getCellCoords(tokX, tokY, tokWidth, tokHeight);
    const pageID = tok.get('_pageid');
    const page = getObj('page', pageID);
    if (!page) {
      return undefined;
    }
    const pageGridIncrement = gridIncrementOf(page);

    state[scriptName].links.forEach((link, index) => {
      if (link.pageID === pageID) {
        let totalOverlapArea = 0;
        (link.pathIDs || []).forEach((pid) => {
          const path = getObj('path', pid);

          //skip paths that no longer exist (deleted by hand, page copied, etc.). A stale AoE used to
          //throw "Cannot read properties of undefined (reading 'get')" and break every Trigger-Target
          //only check grid squares, not the outer AoE boundary path
          if (path && path.get('width') * path.get('height') <= 4900 * pageGridIncrement) {
            const gridSq = getCellCoords(path.get('left'), path.get('top'), path.get('width'), path.get('height'));
            const overlapArea = calcRectangleOverlapArea(gridSq, tokCorners);
            totalOverlapArea += overlapArea;
          }
        });
        if (totalOverlapArea >= link.minTokArea * tokArea) {
          linkObjs.push(link);
          indices.push(index);
        }
      }
    });
  } else {
    state[scriptName].links.forEach((link, index) => {
      if (link.controlTokID === ID || link.originTokID === ID) {
        linkObjs.push(link);
        indices.push(index);
      }
    });
  }

  if (linkObjs.length > 0) {
    const retVal = {
      links: linkObjs,
      indices: indices,
    };
    return retVal;
  } else {
    return undefined;
  }
};
