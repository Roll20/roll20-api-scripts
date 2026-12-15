// ————— WALLS —————
// `--blockedBy|walls` stops an AoE at dynamic lighting walls (pathv2 in Jumpgate, path in Legacy, on the walls
// layer) and at closed doors and windows. Doors and windows are placed by x and -y (y measured upwards), with two
// handles relative to that point. The wall geometry matches TokenController's.

import {
  convertPtPixels2Units,
  distBetweenPts,
  getAngle2ControlToken,
  getCircleLocations,
  getConeLocations,
  getIntersectionPt,
  getLineLocations,
  getNewControlPt,
  getSquareLocations,
  getWallLocations,
} from './geometry.js';
import { pt } from './points.js';

export const WALL_CURVE_SEGMENTS = 8;
export const WALL_ELLIPSE_SEGMENTS = 16;

/**
 * Converts points relative to a drawing's bounding box into page pixels, scaling and rotating them about the
 * drawing's centre.
 *
 * @param {number[][]} points - Points in the drawing's own coordinates.
 * @param {object} box - { width, height, cx, cy, scaleX, scaleY, rotation }.
 * @returns {{x:number, y:number}[]} Page points.
 */
export const placeWallPoints = function (points, box) {
  const angle = ((Number(box.rotation) || 0) * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return points.map(([x, y]) => {
    const lx = (x - box.width / 2) * (box.scaleX || 1);
    const ly = (y - box.height / 2) * (box.scaleY || 1);
    return { x: box.cx + lx * cos - ly * sin, y: box.cy + lx * sin + ly * cos };
  });
};

/**
 * Parses JSON, returning null when it is not valid.
 *
 * @param {string} text - JSON text.
 * @returns {*} Parsed value, or null.
 */
export const parseWallJson = function (text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/**
 * The outline of a Jumpgate pathv2 in its own coordinates: its points, or a rectangle or ellipse filling its box.
 *
 * @param {string} shape - The pathv2's shape ('rec', 'eli', or anything else for its points).
 * @param {number[][]} local - Its points, moved so the smallest x and y are 0.
 * @param {number} width - Width of its box.
 * @param {number} height - Height of its box.
 * @returns {number[][]} The outline's points.
 */
const pathv2Ring = function (shape, local, width, height) {
  if (shape === 'rec') {
    return [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
      [0, 0],
    ];
  }
  if (shape === 'eli') {
    const ring = [];
    for (let i = 0; i <= WALL_ELLIPSE_SEGMENTS; i++) {
      const a = (i / WALL_ELLIPSE_SEGMENTS) * Math.PI * 2;
      ring.push([width / 2 + (Math.cos(a) * width) / 2, height / 2 + (Math.sin(a) * height) / 2]);
    }
    return ring;
  }
  return local;
};

/**
 * Reads a Jumpgate pathv2 wall (points, shape, x, y, rotation) in page pixels.
 *
 * @param {object} wall - Roll20 pathv2 on the walls layer.
 * @returns {{x:number, y:number}[][]} Its one line, or none when it has fewer than two points.
 */
const pathv2Lines = function (wall) {
  const raw = (parseWallJson(wall.get('points')) || [])
    .filter((p) => Array.isArray(p) && p.length >= 2)
    .map(([x, y]) => [Number(x), Number(y)]);
  if (raw.length < 2) return [];
  const minX = Math.min(...raw.map((p) => p[0]));
  const minY = Math.min(...raw.map((p) => p[1]));
  const local = raw.map(([x, y]) => [x - minX, y - minY]);
  const width = Math.max(...local.map((p) => p[0]));
  const height = Math.max(...local.map((p) => p[1]));
  const box = {
    width,
    height,
    cx: Number(wall.get('x')) || 0,
    cy: Number(wall.get('y')) || 0,
    rotation: wall.get('rotation'),
  };
  return [placeWallPoints(pathv2Ring(wall.get('shape'), local, width, height), box)];
};

/**
 * Samples a Bezier curve at WALL_CURVE_SEGMENTS steps, given its weighted points at each t.
 *
 * @param {Function} weights - t => [[weight, point], ...].
 * @returns {number[][]} The sampled points (not including the start).
 */
const bezierPoints = function (weights) {
  const points = [];
  for (let i = 1; i <= WALL_CURVE_SEGMENTS; i++) {
    const w = weights(i / WALL_CURVE_SEGMENTS);
    points.push([w.reduce((sum, [k, p]) => sum + k * p[0], 0), w.reduce((sum, [k, p]) => sum + k * p[1], 0)]);
  }
  return points;
};

/**
 * The points a Legacy path command adds to the current line: L (or a repeated M) one point, Q and C a sampled curve
 * from the previous point.
 *
 * @param {string} type - The command letter.
 * @param {number[]} n - Its numbers.
 * @param {number[]|undefined} prev - The line's last point.
 * @returns {number[][]} The points to add.
 */
const commandPoints = function (type, n, prev) {
  if (type === 'L' || type === 'M') {
    return [[n[0], n[1]]];
  }
  if (type === 'Q' && prev) {
    const c = [n[0], n[1]];
    const e = [n[2], n[3]];
    return bezierPoints((t) => [
      [(1 - t) ** 2, prev],
      [2 * (1 - t) * t, c],
      [t * t, e],
    ]);
  }
  if (type === 'C' && prev) {
    const c1 = [n[0], n[1]];
    const c2 = [n[2], n[3]];
    const e = [n[4], n[5]];
    return bezierPoints((t) => [
      [(1 - t) ** 3, prev],
      [3 * (1 - t) ** 2 * t, c1],
      [3 * (1 - t) * t * t, c2],
      [t ** 3, e],
    ]);
  }
  return [];
};

/**
 * Reads a Legacy path wall (_path commands M, L, Q and C, placed by left/top and scaled by scaleX/scaleY) in page
 * pixels. An M after anything but another M starts a new line.
 *
 * @param {object} wall - Roll20 path on the walls layer.
 * @param {object} page - Roll20 page (for paths that use mapWidth/mapHeight).
 * @returns {{x:number, y:number}[][]} Its lines.
 */
const legacyPathLines = function (wall, page) {
  const text = String(wall.get('_path') || '')
    .replaceAll('mapWidth', String((Number(page?.get('width')) || 0) * 70))
    .replaceAll('mapHeight', String((Number(page?.get('height')) || 0) * 70));
  const commands = parseWallJson(text);
  if (!Array.isArray(commands)) return [];
  const lines = [];
  let line = [];
  let prevType = null;
  for (const cmd of commands.filter(Array.isArray)) {
    const [type, ...args] = cmd;
    const n = args.map(Number);
    if (type === 'M' && prevType !== 'M') {
      if (line.length > 0) lines.push(line);
      line = [[n[0], n[1]]];
    } else {
      line.push(...commandPoints(type, n, line.at(-1)));
    }
    prevType = type;
  }
  if (line.length > 0) lines.push(line);
  const box = {
    width: Number(wall.get('width')) || 0,
    height: Number(wall.get('height')) || 0,
    cx: Number(wall.get('left')) || 0,
    cy: Number(wall.get('top')) || 0,
    scaleX: Number(wall.get('scaleX')) || 1,
    scaleY: Number(wall.get('scaleY')) || 1,
    rotation: wall.get('rotation'),
  };
  return lines.map((l) => placeWallPoints(l, box));
};

/**
 * Reads the lines of a wall drawing in page pixels: a Jumpgate pathv2 (points, shape, x, y, rotation) or a Legacy
 * path (_path commands M, L, Q and C, placed by left/top and scaled by scaleX/scaleY).
 *
 * @param {object} wall - Roll20 path or pathv2 on the walls layer.
 * @param {object} page - Roll20 page (for Legacy paths that use mapWidth/mapHeight).
 * @returns {{x:number, y:number}[][]} Lines, each a list of points.
 */
export const wallLines = function (wall, page) {
  return wall.get('_type') === 'pathv2' ? pathv2Lines(wall) : legacyPathLines(wall, page);
};

/**
 * Returns the segments of every barrier on a page: walls of any kind (wall, one-way, transparent) and closed doors
 * and windows. Open doors and windows let an AoE through.
 *
 * @param {string} pageID - Page id.
 * @returns {{a:{x:number, y:number}, b:{x:number, y:number}}[]} Barrier segments in pixels.
 */
export const getBarrierSegments = function (pageID) {
  const page = getObj('page', pageID);
  const segments = [];
  for (const type of ['pathv2', 'path']) {
    for (const wall of findObjs({ _type: type, _pageid: pageID, layer: 'walls' })) {
      wallLines(wall, page).forEach((line) => {
        for (let i = 1; i < line.length; i++) {
          segments.push({ a: line[i - 1], b: line[i] });
        }
      });
    }
  }
  for (const type of ['door', 'window']) {
    findObjs({ _type: type, _pageid: pageID }).forEach((portal) => {
      const segment = portalSegment(portal);
      if (segment) segments.push(segment);
    });
  }
  return segments;
};

/**
 * The segment a closed door or window blocks, between its two handles. Doors and windows are placed by x and -y.
 *
 * @param {object} portal - Roll20 door or window.
 * @returns {{a:{x:number, y:number}, b:{x:number, y:number}}|undefined} The segment, or undefined when it is open
 *   or has no handles.
 */
const portalSegment = function (portal) {
  if (portal.get('isOpen') === true) return undefined;
  let handles = portal.get('path');
  if (typeof handles === 'string') handles = parseWallJson(handles);
  if (!handles?.handle0 || !handles.handle1) return undefined;
  const x = Number(portal.get('x')) || 0;
  const y = Number(portal.get('y')) || 0;
  const end = (h) => ({ x: x + (Number(h.x) || 0), y: -(y + (Number(h.y) || 0)) });
  return { a: end(handles.handle0), b: end(handles.handle1) };
};

/**
 * Returns true when a straight line between two points touches or crosses any barrier.
 *
 * @param {{x:number, y:number}} from - Start point.
 * @param {{x:number, y:number}} to - End point.
 * @param {object[]} segments - From getBarrierSegments.
 * @returns {boolean} True when blocked.
 */
export const isLineBlocked = function (from, to, segments) {
  return segments.some((s) => getIntersectionPt(from, to, s.a, s.b) !== null);
};

/**
 * Removes the grid cells an AoE cannot reach past walls and closed doors.
 *
 * 'line' keeps a cell when a straight line from the point of origin reaches it unblocked, as D&D 5e rules it. The
 * cell's centre and four points near its corners are tried, so a cell seen through a doorway counts. 'spread'
 * also lets the effect flow round corners from cell to cell, as the 2014 Fireball does, as long as the distance
 * travelled is no more than the AoE's reach.
 *
 * @param {{xVals:number[], yVals:number[]}} locations - Cell centres from getPathLocations.
 * @param {string} mode - 'line' or 'spread'.
 * @param {pt} originPt - Point of origin, in pixels.
 * @param {pt} casterPt - Centre of the origin token. The origin is nudged 1 px towards it, so an origin on the
 *   caster's edge is not blocked by a wall the caster stands against.
 * @param {string} pageID - Page id.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {{xVals:number[], yVals:number[]}} The cells left.
 */
export const filterLocationsByWalls = function (locations, mode, originPt, casterPt, pageID, pageGridIncrement) {
  const segments = getBarrierSegments(pageID);
  if (segments.length === 0 || !locations || locations.xVals.length === 0) return locations;

  const origin = nudgeTowards(originPt, casterPt);
  const half = 35 * pageGridIncrement;
  const inset = half * 0.8;
  const samples = [
    [0, 0],
    [-inset, -inset],
    [inset, -inset],
    [-inset, inset],
    [inset, inset],
  ];
  const cells = locations.xVals.map((x, i) => ({ x, y: locations.yVals[i] }));
  const seen = (c) => samples.some(([dx, dy]) => !isLineBlocked(origin, { x: c.x + dx, y: c.y + dy }, segments));

  const kept = new Set();
  const distance = new Map();
  for (const c of cells.filter(seen)) {
    kept.add(cellKey(c));
    distance.set(cellKey(c), Math.hypot(c.x - origin.x, c.y - origin.y));
  }
  if (mode === 'spread') {
    spreadRoundCorners(cells, { kept, distance }, origin, segments, 2 * half);
  }

  const left = cells.filter((c) => kept.has(cellKey(c)));
  return { xVals: left.map((c) => c.x), yVals: left.map((c) => c.y) };
};

/** A cell's key, by its rounded centre. */
const cellKey = (c) => `${Math.round(c.x)},${Math.round(c.y)}`;

/** The eight neighbouring cells, as steps in x and y. */
const NEIGHBOURS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

/**
 * Moves the point of origin 1 px towards the caster's centre, so an origin on the caster's edge is not blocked by a
 * wall the caster stands against.
 *
 * @param {pt} originPt - Point of origin.
 * @param {pt} casterPt - Centre of the origin token.
 * @returns {{x:number, y:number}} The nudged origin.
 */
const nudgeTowards = function (originPt, casterPt) {
  const toCaster = Math.hypot(casterPt.x - originPt.x, casterPt.y - originPt.y);
  if (toCaster <= 1) {
    return { x: originPt.x, y: originPt.y };
  }
  return {
    x: originPt.x + (casterPt.x - originPt.x) / toCaster,
    y: originPt.y + (casterPt.y - originPt.y) / toCaster,
  };
};

/**
 * Lets an effect flow from the cells the origin can see to their neighbours, round corners, as long as the distance
 * travelled is no more than the AoE's reach (its farthest cell).
 *
 * @param {{x:number, y:number}[]} cells - The AoE's cells.
 * @param {{kept: Set<string>, distance: Map<string, number>}} reached - Cells kept so far and how far each is
 *   (both added to).
 * @param {{x:number, y:number}} origin - Point of origin.
 * @param {object[]} segments - From getBarrierSegments.
 * @param {number} step - One cell in pixels.
 */
const spreadRoundCorners = function (cells, reached, origin, segments, step) {
  const { kept, distance } = reached;
  const reach = Math.max(...cells.map((c) => Math.hypot(c.x - origin.x, c.y - origin.y)));
  const byKey = new Map(cells.map((c) => [cellKey(c), c]));
  const queue = cells.filter((c) => kept.has(cellKey(c)));
  while (queue.length > 0) {
    queue.sort((p, q) => distance.get(cellKey(p)) - distance.get(cellKey(q)));
    const c = queue.shift();
    for (const [dx, dy] of NEIGHBOURS) {
      const next = byKey.get(cellKey({ x: c.x + dx * step, y: c.y + dy * step }));
      if (!next || isLineBlocked(c, next, segments)) continue;
      const d = distance.get(cellKey(c)) + step * Math.hypot(dx, dy);
      const k = cellKey(next);
      if (d <= reach + 1 && (!distance.has(k) || d < distance.get(k))) {
        distance.set(k, d);
        kept.add(k);
        queue.push(next);
      }
    }
  }
};

/**
 * Works out the grid cells covered by an AoE link by building the page's grid-cell centres and calling the
 * shape-specific function for link.aoeType (cone types, square, wall, circle types, otherwise line). For a
 * fixed-radius line the control point is first moved to the set length along the same bearing. Pixels throughout.
 *
 * @param {object} link - AoE link from state (aoeType, radius, coneWidth, minGridArea, aoeFloat, forceIntersection,
 *   pageID, ...).
 * @param {object} oTok - Roll20 graphic for the origin token.
 * @param {pt} originPtPx - Origin point.
 * @param {pt} controlPtPx - Control point.
 * @param {object} ctx - offsetX and offsetY (the origin's offset from the token centre), gridIncrement (page
 *   snapping_increment), scale (page scale_number) and wallParams (from getWallParams; needed only for walls).
 * @returns {{xVals:number[], yVals:number[]}|undefined} Pixel centres of the covered cells.
 */
export const getPathLocations = function (link, oTok, originPtPx, controlPtPx, ctx) {
  const page = getObj('page', link.pageID);
  if (!page) {
    return undefined;
  }
  const { offsetX, offsetY, gridIncrement: pageGridIncrement, scale: pageScaleNumber, wallParams } = ctx;
  const pageGridCenters = gridCentres(page, pageGridIncrement);
  const area = { pageGridCenters, pageGridIncrement, pageScaleNumber, offsetX, offsetY };
  const { aoeType, minGridArea } = link;

  switch (aoeType) {
    case '5econe':
    case 'PFcone':
    case 'cone': {
      //use pt in pixels for cones (higher resolution needed)
      const coneDirection = getAngle2ControlToken(originPtPx, controlPtPx);
      const rad = link.radius === 'variable' ? distBetweenPts(originPtPx, controlPtPx) : link.radius;
      const cone = { aoeType, minGridArea, coneDirection, coneWidth: link.coneWidth, rad };
      return getConeLocations(area, cone, originPtPx, { width: oTok.get('width'), height: oTok.get('height') });
    }
    case 'square': {
      let rad = link.radius;
      if (link.radius === 'variable' && !link.aoeFloat) {
        rad = Math.max(Math.abs(originPtPx.x - controlPtPx.x), Math.abs(originPtPx.y - controlPtPx.y));
      }
      return getSquareLocations(pageGridCenters, minGridArea, originPtPx, rad, pageGridIncrement, offsetX, offsetY);
    }
    case 'wall':
      //wallParams were worked out by the caller, radius included
      return getWallLocations(pageGridCenters, minGridArea, wallParams, pageGridIncrement);
    case 'PFcircle':
    case 'circle': {
      let rad = link.radius;
      if (link.radius === 'variable' && !link.aoeFloat) {
        rad = distBetweenPts(originPtPx, controlPtPx);
      }
      const circle = { aoeType, minGridArea, rad, forceIntersection: link.forceIntersection };
      return getCircleLocations(area, circle, originPtPx);
    }
    default:
      // 'line' is the default
      return lineLocations(link, originPtPx, controlPtPx, pageGridIncrement);
  }
};

/**
 * Every grid-cell centre on a page and a page's width and height beyond it on each side, in pixels.
 *
 * @param {object} page - Roll20 page.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {pt[]} The centres, column by column.
 */
const gridCentres = function (page, pageGridIncrement) {
  const pageWidth = page.get('width');
  const pageHeight = page.get('height');
  const centres = [];
  for (let i = 0 - pageWidth; i < 2 * pageWidth * (1 / pageGridIncrement); i++) {
    for (let j = 0 - pageHeight; j < 2 * pageHeight * (1 / pageGridIncrement); j++) {
      centres.push(
        new pt(
          35 * pageGridIncrement + i * 70 * pageGridIncrement,
          35 * pageGridIncrement + j * 70 * pageGridIncrement,
        ),
      );
    }
  }
  return centres;
};

/**
 * The cells a line covers. With a fixed length the control point is first moved to that length along the same
 * bearing (the origin stays where it is).
 *
 * @param {object} link - The AoE link (radius).
 * @param {pt} originPtPx - Origin point.
 * @param {pt} controlPtPx - Control point.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
 */
const lineLocations = function (link, originPtPx, controlPtPx, pageGridIncrement) {
  const originPtU = convertPtPixels2Units(originPtPx, pageGridIncrement);
  let endPx = controlPtPx;
  if (link.radius !== 'variable') {
    endPx = getNewControlPt(originPtPx, link.radius, getAngle2ControlToken(originPtPx, controlPtPx));
  }
  const controlPtU = convertPtPixels2Units(endPx, pageGridIncrement);
  return getLineLocations(originPtU.x, originPtU.y, controlPtU.x, controlPtU.y, pageGridIncrement);
};

/**
 * Finds the index of a point in an array of points by exact x/y equality.
 * Used to record which candidate origin point an AoE is currently using.
 *
 * @param {pt[]} arr - Array of points to search.
 * @param {pt} pt - Point to look for.
 * @returns {number} Index of the first matching point, or -1 if not found.
 */
export const getIndexFromPtArray = function (arr, pt) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].x === pt.x && arr[i].y === pt.y) {
      return i;
    }
  }
  return -1;
};
