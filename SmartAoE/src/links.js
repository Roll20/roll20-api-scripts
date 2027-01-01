// ————— AOE LINKS (STATE) —————

import { schemaVersion, scriptName } from './constants.js';
import { rememberZeroHPMarkers } from './damage.js';
import { calcRectangleOverlapArea, getCellCoords } from './geometry.js';
import { pt } from './points.js';
import { gridIncrementOf } from './utils.js';

/**
 * The centres of the grid squares an AoE covers, as last worked out (updateMapWithAoE). An AoE drawn by a version
 * before 1.2.0 has none stored until it is next moved: its drawn squares are read instead.
 *
 * @param {object} link - The AoE link.
 * @param {number} gridIncrement - Page snapping increment.
 * @returns {pt[]} Centres in pixels.
 */
export const squaresOf = function (link, gridIncrement) {
  if (link.squares) {
    return link.squares.map(([x, y]) => new pt(x, y));
  }
  return (link.pathIDs || [])
    .map((id) => getObj('path', id))
    .filter((path) => path && path.get('width') <= 70 * gridIncrement) //not the AoE's outline
    .map((path) => new pt(path.get('left'), path.get('top')));
};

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
  //what the GM set, one-off notices, results on cards and offers in chat are not part of the links, so they survive
  ['config', 'notices', 'results', 'removed', 'evasion', 'giveBack'].forEach((key) => {
    if (old[key]) state[scriptName][key] = old[key];
  });
};

/**
 * Writes recalculated path ids, origin index, bounding box and covered squares back to an AoE link in state.
 *
 * @param {number} linkIndex - Index of the link in state[scriptName].links.
 * @param {string[]} pathIDs - Ids of the AoE's current Roll20 paths (copied).
 * @param {number} originIndex - Index into the link's originPts of the active origin.
 * @param {pt[]} boundingBox - Corner points [UL, UR, LR, LL] of the affected grid area.
 * @param {number[][]} squares - Centres [x, y] of the covered grid squares, drawn or not.
 */
export const updateAoELink = function (linkIndex, pathIDs, originIndex, boundingBox, squares) {
  //clear old paths from memory

  state[scriptName].links[linkIndex].pathIDs = pathIDs.map((x) => x);
  state[scriptName].links[linkIndex].originIndex = originIndex;
  state[scriptName].links[linkIndex].boundingBox = boundingBox;
  state[scriptName].links[linkIndex].squares = squares;
};

/** The link keys copied unchanged from the options, in the order they are stored (saved state keeps this order). */
const LINK_KEYS_HEAD = [
  'controlTokName',
  'aoeType',
  'coneWidth',
  'aoeFloat',
  'instant',
  'forceIntersection',
  'centreOnSquare',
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
  'damageTo',
  'whisperResults',
  'outlineOnly',
  'aoeLayer',
  'casterCondition',
  'casterConditionOnFail',
  'affectsCaster',
  'blockedBy',
  'aoeImage',
  'saveType',
  'evasion',
  'casterPlayerID',
  'moreDamage',
  'spent',
  'globalDamage',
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
 * Finds AoE links in state. Normally matches links whose control or origin token, or image, is the given id. With fromTarget,
 * treats the id as a target token and returns the links on its page whose grid squares cover at least minTokArea of
 * the token.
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
        squaresOf(link, pageGridIncrement).forEach((centre) => {
          const gridSq = getCellCoords(centre.x, centre.y, 70 * pageGridIncrement);
          totalOverlapArea += calcRectangleOverlapArea(gridSq, tokCorners);
        });
        if (totalOverlapArea >= link.minTokArea * tokArea) {
          linkObjs.push(link);
          indices.push(index);
        }
      }
    });
  } else {
    state[scriptName].links.forEach((link, index) => {
      if (link.controlTokID === ID || link.originTokID === ID || link.imageTokID === ID) {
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
