// ————— MAP UPDATES —————

import { scriptName } from './constants.js';
import { distBetweenPts, getAngle2ControlToken, getNearestOriginPt, getPossibleOriginPts } from './geometry.js';
import { updateAoELink } from './links.js';
import { sayError } from './chat.js';
import { notifyObservers, tokenSnapshot } from './observers.js';
import {
  build5eCone,
  buildCirclePath,
  buildSquarePath,
  buildWallPath,
  createPath,
  deleteLinkedPaths,
  getWallParams,
} from './paths.js';
import { pt } from './points.js';
import { tr } from './text.js';
import { gridIncrementOf } from './utils.js';
import { filterLocationsByWalls, getIndexFromPtArray, getPathLocations } from './walls.js';

/** Floating AoEs of these shapes are centred on the control token rather than the caster. */
const CENTRED_ON_CONTROL = new Set(['square', 'circle', 'PFcircle']);

/**
 * Finds where an AoE starts. A floating circle or square starts at its control token. With recalcNearest a cone, or
 * a wall that does not snap to intersections, with --originType|nearest starts at the corner (or face) of the caster
 * nearest the control token; the offset from the caster's centre is then kept in ctx. Without recalcNearest the
 * origin stored in the link is reused.
 *
 * @param {object} link - The AoE link (its originPts and originIndex may be updated).
 * @param {object} oTok - The origin (caster) token.
 * @param {pt} controlPtPx - The control token's centre.
 * @param {boolean} recalcNearest - Whether to pick the origin again.
 * @param {object} ctx - Shared across the links: offsetX, offsetY, gridIncrement and scale (set from the page).
 * @returns {pt} The origin in pixels.
 */
const findAoEOrigin = function (link, oTok, controlPtPx, recalcNearest, ctx) {
  let originPtPx = new pt(oTok.get('left'), oTok.get('top'));
  if (link.aoeFloat === true && CENTRED_ON_CONTROL.has(link.aoeType)) {
    originPtPx.x = controlPtPx.x;
    originPtPx.y = controlPtPx.y;
  }
  const page = getObj('page', link.pageID);
  if (!page) {
    return originPtPx;
  }
  ctx.gridIncrement = gridIncrementOf(page);
  ctx.scale = page.get('scale_number');
  if (!recalcNearest) {
    //use the originPt found in state object link
    return link.originPts[link.originIndex];
  }
  const nearest =
    /nearest/i.exec(link.originType) &&
    (/cone/i.exec(link.aoeType) || (/wall/i.exec(link.aoeType) && link.forceIntersection === false));
  if (!nearest) {
    link.originPts = [originPtPx];
    link.originIndex = 0;
    return originPtPx;
  }
  const oWidth = oTok.get('width');
  const oHeight = oTok.get('height');
  const possibleOrigins = getPossibleOriginPts(
    originPtPx,
    oHeight,
    oWidth,
    ctx.gridIncrement,
    /face/i.exec(link.originType),
  );
  link.originPts = possibleOrigins.map((x) => x);
  const oX = originPtPx.x;
  const oY = originPtPx.y;
  originPtPx = getNearestOriginPt(
    controlPtPx,
    oX - oWidth / 2,
    oY - oHeight / 2,
    oX + oWidth / 2,
    oY + oHeight / 2,
    possibleOrigins,
  );
  link.originIndex = getIndexFromPtArray(possibleOrigins, originPtPx);
  ctx.offsetX = originPtPx.x - oX;
  ctx.offsetY = originPtPx.y - oY;
  return originPtPx;
};

/**
 * The corner points [UL, UR, LR, LL] of the grid squares an AoE covers.
 *
 * @param {{xVals: number[], yVals: number[]}} locations - Centres of the squares.
 * @param {number} gridIncrement - Page snapping increment.
 * @returns {pt[]} The bounding box.
 */
const boundingBoxOf = function (locations, gridIncrement) {
  const half = 35 * gridIncrement;
  const left = Math.min(...locations.xVals) - half;
  const right = Math.max(...locations.xVals) + half;
  const top = Math.min(...locations.yVals) - half;
  const bottom = Math.max(...locations.yVals) + half;
  return [new pt(left, top), new pt(right, top), new pt(right, bottom), new pt(left, bottom)];
};

/**
 * Works out the grid squares an AoE covers (cut off at walls with --blockedBy) and records their bounding box. Hits
 * and effects are decided from these, whether or not the squares are drawn.
 *
 * @param {object} link - The AoE link (its boundingBox is set).
 * @param {object} oTok - The origin token.
 * @param {pt} originPtPx - The AoE's origin.
 * @param {pt} controlPtPx - The control token's centre.
 * @param {object} wallParams - From getWallParams, for a wall.
 * @param {object} ctx - offsetX, offsetY, gridIncrement and scale.
 * @returns {number[][]} The squares' centres [x, y] in pixels.
 */
const coveredSquares = function (link, oTok, originPtPx, controlPtPx, wallParams, ctx) {
  //This function returns the coords of the grid area paths (the individual squares)
  let pathLocations = getPathLocations(link, oTok, originPtPx, controlPtPx, { ...ctx, wallParams });
  //cut the AoE off at walls and closed doors (--blockedBy|walls)
  if (link.blockedBy === 'line' || link.blockedBy === 'spread') {
    pathLocations = filterLocationsByWalls(
      pathLocations,
      link.blockedBy,
      originPtPx,
      new pt(oTok.get('left'), oTok.get('top')),
      link.pageID,
      ctx.gridIncrement,
    );
  }
  link.boundingBox = boundingBoxOf(pathLocations, ctx.gridIncrement);

  return pathLocations.xVals.map((x, p) => [x, pathLocations.yVals[p]]);
};

/**
 * Draws the grid squares an AoE covers.
 *
 * @param {object} link - The AoE link.
 * @param {number[][]} squares - The squares' centres [x, y].
 * @param {number} gridIncrement - Page snapping increment.
 * @returns {string[]} The new squares' path ids.
 */
const drawSquares = function (link, squares, gridIncrement) {
  const square = 70 * gridIncrement;
  return squares.map(([left, top]) =>
    createPath({
      pathstring: buildSquarePath(35 * gridIncrement),
      pageID: link.pageID,
      layer: link.aoeLayer,
      fillColor: link.aoeColor,
      strokeColor: link.gridColor,
      strokeWidth: 2,
      height: square,
      width: square,
      left,
      top,
    }).get('_id'),
  );
};

/**
 * The AoE's radius: the distance to the control token for a variable radius, else the fixed one.
 *
 * @param {object} link - The AoE link.
 * @param {pt} originPtPx - The AoE's origin.
 * @param {pt} controlPtPx - The control token's centre.
 * @returns {number} The radius in pixels.
 */
const radiusOf = (link, originPtPx, controlPtPx) =>
  link.radius === 'variable' ? distBetweenPts(originPtPx, controlPtPx) : link.radius;

/**
 * Works out the path that outlines an AoE's true shape.
 *
 * @param {object} link - The AoE link.
 * @param {pt} originPtPx - The AoE's origin.
 * @param {pt} controlPtPx - The control token's centre.
 * @param {object} wallParams - From getWallParams, for a wall.
 * @returns {{pathstring: string, height: number, width: number, left: number, top: number}|undefined} The outline,
 *   or undefined for a line (which has none).
 */
const outlineOf = function (link, originPtPx, controlPtPx, wallParams) {
  switch (link.aoeType) {
    case '5econe': {
      const rad = radiusOf(link, originPtPx, controlPtPx);
      const z = rad / (2 * Math.sin(Math.atan(0.5))) - rad;
      const pathstring = build5eCone(rad, z, 53.14, getAngle2ControlToken(originPtPx, controlPtPx));
      return { pathstring, height: rad * 2, width: rad * 2, left: originPtPx.x - z, top: originPtPx.y - z };
    }
    case 'cone':
    case 'PFcone': {
      const coneDirection = getAngle2ControlToken(originPtPx, controlPtPx);
      const rad = radiusOf(link, originPtPx, controlPtPx);
      const pathstring = buildCirclePath(rad, link.coneWidth, coneDirection);
      return { pathstring, height: rad * 2, width: rad * 2, left: originPtPx.x, top: originPtPx.y };
    }
    case 'square': {
      let rad = link.radius;
      if (link.radius === 'variable' && !link.aoeFloat) {
        rad = Math.max(Math.abs(originPtPx.x - controlPtPx.x), Math.abs(originPtPx.y - controlPtPx.y));
      }
      return {
        pathstring: buildSquarePath(rad),
        height: rad * 2,
        width: rad * 2,
        left: originPtPx.x,
        top: originPtPx.y,
      };
    }
    case 'circle':
    case 'PFcircle': {
      const rad = radiusOf(link, originPtPx, controlPtPx);
      const pathstring = buildCirclePath(rad, 360, 0);
      return { pathstring, height: rad * 2, width: rad * 2, left: originPtPx.x, top: originPtPx.y };
    }
    case 'wall':
      return {
        pathstring: buildWallPath(wallParams),
        height: wallParams.heightBB,
        width: wallParams.widthBB,
        left: wallParams.pCenter.x,
        top: wallParams.pCenter.y,
      };
    default:
      return undefined;
  }
};

/**
 * Puts an AoE's image (--aoeImage) over its true shape, making it the first time. It goes under the creatures; on the
 * map layer it stays above the map. If Roll20 will not use the image, the AoE goes back to drawn squares.
 *
 * @param {object} link - The AoE link (imageTokID is set, or aoeImage emptied).
 * @param {object} outline - From outlineOf.
 */
const placeImage = function (link, outline) {
  const { left, top } = outline;
  const place = { left, top, width: Math.max(outline.width, 1), height: Math.max(outline.height, 1) };
  const old = getObj('graphic', link.imageTokID);
  if (old) {
    old.set(place);
    return;
  }
  const image = createObj('graphic', {
    ...place,
    pageid: link.pageID,
    layer: link.aoeLayer,
    imgsrc: link.aoeImage,
    isdrawing: true,
  });
  if (!image) {
    link.aoeImage = '';
    sayError(link.whisperString || '/w gm', tr('errors.imageSource'));
    return;
  }
  link.imageTokID = image.get('_id');
  if (link.aoeLayer !== 'map') {
    toBack(image);
  }
};

/**
 * The tokens that move an AoE: its control token and, for a wall, the one at its other end.
 *
 * @param {object} link - The AoE link.
 * @returns {string[]} The tokens' ids.
 */
const controlTokensOf = (link) =>
  link.aoeType === 'wall' ? [link.originTokID, link.controlTokID] : [link.controlTokID];

/**
 * Brings the control tokens of the AoEs on the redrawn AoEs' pages to the front. Roll20 puts new drawings on top, so
 * the squares would otherwise cover the control tokens (another AoE's too) and be picked up instead of them.
 *
 * @param {object[]} redrawn - The links that were just redrawn; their tokens end up highest.
 * @returns {void}
 */
const raiseControlTokens = function (redrawn) {
  const pages = new Set(redrawn.map((link) => link.pageID));
  const others = state[scriptName].links.filter((link) => pages.has(link.pageID) && !redrawn.includes(link));
  const last = new Set(redrawn.flatMap(controlTokensOf));
  const first = new Set(others.flatMap(controlTokensOf).filter((id) => !last.has(id)));
  [...first, ...last].forEach((id) => {
    const tok = getObj('graphic', id);
    if (tok) toFront(tok);
  });
};

/**
 * Redraws every AoE in the given link set: deletes the old grid-square and outline paths, recalculates the origin
 * point (optionally re-picking the nearest corner/face), creates new Roll20 paths for the affected cells and the true
 * outline, then saves the new path IDs, origin index and bounding box to state via updateAoELink, and brings the
 * control tokens back to the front.
 *
 * @param {{links: object[], indices: number[]}} aoeLinks - Links (and their state indices) returned by getAoELinks.
 * @param {boolean} [recalcNearest=true] - Re-compute candidate origin points and pick the nearest; false reuses the
 *   stored originIndex.
 * @param {number} [offsetX=0] - X offset (px) of the origin from the origin token centre; overwritten when the
 *   nearest origin is recalculated.
 * @param {number} [offsetY=0] - Y offset (px) of the origin from the origin token centre; overwritten when the
 *   nearest origin is recalculated.
 * @returns {Promise<void>} Resolves once all paths have been created and state updated.
 */
export async function updateMapWithAoE(aoeLinks, recalcNearest = true, offsetX = 0, offsetY = 0) {
  //the offsets (and the page's grid, if a link's page is missing) carry from one link to the next
  const ctx = { offsetX, offsetY, gridIncrement: undefined, scale: undefined };
  aoeLinks.links.forEach((link, a) => {
    const oTok = getObj('graphic', link.originTokID);
    const cTok = getObj('graphic', link.controlTokID);
    //the control pt of the effect (in pixels) - this may be different than the control token center
    const controlPtPx = new pt(cTok.get('left'), cTok.get('top'));

    //physically delete existing paths
    deleteLinkedPaths(link.pathIDs);
    const originPtPx = findAoEOrigin(link, oTok, controlPtPx, recalcNearest, ctx);

    //walls are pre-calculated once, for both the grid area paths and the outline path
    const wallParams =
      link.aoeType === 'wall' ? getWallParams(originPtPx, controlPtPx, link.radius, link.wallWidth) : undefined;
    const squares = coveredSquares(link, oTok, originPtPx, controlPtPx, wallParams, ctx);
    const outline = outlineOf(link, originPtPx, controlPtPx, wallParams);
    if (link.aoeImage) {
      placeImage(link, outline);
    }
    const newPaths = link.outlineOnly || link.aoeImage ? [] : drawSquares(link, squares, ctx.gridIncrement);

    //create a path with the true outline of the AoE; with an image only if --outlineOnly asks for it
    if (outline && (link.outlineOnly || !link.aoeImage)) {
      const path = createPath({
        ...outline,
        pageID: link.pageID,
        layer: link.aoeLayer,
        fillColor: 'transparent',
        strokeColor: link.aoeOutlineColor,
        strokeWidth: 3,
      });
      newPaths.push(path.get('_id'));
    }

    //Update the State object with new paths, originIndex, bounding box array and covered squares
    updateAoELink(aoeLinks.indices[a], newPaths, link.originIndex, link.boundingBox, squares);
  });
  raiseControlTokens(aoeLinks.links);
}

/**
 * The grid line nearest a position along one side of the page. Halfway between two lines gives the lower one, and a
 * position off the page gives the line at that edge.
 *
 * @param {number} position - Position in pixels.
 * @param {number} pageSize - The page's width or height in pixels.
 * @param {number} square - Size of a grid square in pixels.
 * @returns {number} The grid line's position in pixels.
 */
const nearestGridLine = function (position, pageSize, square) {
  const line = Math.ceil(position / square - 0.5);
  return Math.min(Math.max(line, 0), Math.floor(pageSize / square)) * square;
};

/**
 * Moves a token to the nearest grid intersection on its page, then notifies observers of the change.
 * Used for floating AoEs whose control token must sit on grid lines (forceIntersection).
 *
 * @param {object} tok - Roll20 graphic (token) to snap; its left/top are updated.
 */
export const snapToIntersection = function (tok) {
  const pageID = tok.get('_pageid');
  const page = getObj('page', pageID);
  const square = 70 * gridIncrementOf(page);
  const newPt = new pt(
    nearestGridLine(tok.get('left'), page.get('width') * 70, square),
    nearestGridLine(tok.get('top'), page.get('height') * 70, square),
  );

  //grab the previous token settings before setting new ones
  const prevTok = tokenSnapshot(tok);
  //set new tok settings
  tok.set({ left: newPt.x, top: newPt.y });
  //trigger tokenChange event for other api scripts
  notifyObservers('tokenChange', tok, prevTok);
};
