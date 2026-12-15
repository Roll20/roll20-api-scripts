// ————— TOKENS & PATHS —————

import { sayError } from './chat.js';
import { tr } from './text.js';
import { distBetweenPts, get5eConePathPt, getAngle2ControlToken, normalizeTo360deg } from './geometry.js';
import { getCleanImgsrc, pt } from './points.js';

/**
 * Shows the requested side of a multi-sided control token: a 1-based number, or a non-number for a random side.
 * -999 (no --controlTokSide) leaves the token as it is.
 *
 * @param {object} baseObj - The token's properties (currentSide and imgsrc are set).
 * @param {number|string} currentSideNew - The side asked for.
 * @param {string} whisperString - Whisper prefix for the error.
 * @returns {boolean} False when the token has no such side (the reason is whispered).
 */
const chooseSide = function (baseObj, currentSideNew, whisperString) {
  if (!Object.hasOwn(baseObj, 'sides')) {
    return true;
  }
  const sidesArr = baseObj['sides'].split('|');
  if (currentSideNew === -999 || sidesArr[0] === '') {
    return true;
  }
  //check for random side; currentSide is 1-based for the user
  const side = Number.isNaN(Number(currentSideNew))
    ? randomInteger(sidesArr.length) - 1
    : Number.parseInt(currentSideNew) - 1;
  //set the current side, if it exists (was "> 0 ||", which let any number through and failed on a missing side)
  if (side < 0 || side > sidesArr.length - 1) {
    sayError(whisperString, tr('errors.noControlSide', { side: side + 1, count: sidesArr.length }));
    return false;
  }
  baseObj['currentSide'] = side;
  baseObj['imgsrc'] = getCleanImgsrc(sidesArr[side]); //URL of the image
  return true;
};

/**
 * Creates one or two control tokens on the objects layer from a default-token JSON, at the given position and size,
 * optionally setting tooltip and side.
 * Whispers an error and returns early if the image is not in a Roll20 library or the requested side is invalid.
 *
 * @param {object} spawn - What to create:
 * @param {string} spawn.who - Player name used in error whispers.
 * @param {string} spawn.tokenJSON - Default token JSON of the control token character.
 * @param {string} spawn.pageID - Page to create the token(s) on.
 * @param {number} spawn.spawnX - Left (centre x) in pixels.
 * @param {number} spawn.spawnY - Top (centre y) in pixels.
 * @param {number} spawn.size - Width and height in pixels.
 * @param {string} spawn.controlledby - Comma-separated player ids that control the token.
 * @param {boolean} spawn.isDrawing - Whether the token is marked as a drawing.
 * @param {number|string} spawn.currentSideNew - 1-based side to show, a non-number for a random side, or -999 to
 *   leave unchanged.
 * @param {string} spawn.tooltip - Tooltip text; '' for none.
 * @param {number} [spawn.numSpawns=1] - Number of tokens to create (1 or 2).
 * @returns {Promise<object[]|undefined>} The created Roll20 graphic (token) objects, or undefined on error.
 */
export const spawnTokenAtXY = async function ({
  who,
  tokenJSON,
  pageID,
  spawnX,
  spawnY,
  size,
  controlledby,
  isDrawing,
  currentSideNew,
  tooltip,
  numSpawns = 1,
}) {
  let controlTok;
  let controlTok2;
  const controlToks = [];
  const whisperString = `/w "${who}"`;

  try {
    const baseObj = JSON.parse(tokenJSON);

    //set token properties
    baseObj.pageid = pageID;
    baseObj.left = spawnX;
    baseObj.top = spawnY;
    baseObj.width = size;
    baseObj.height = size;
    baseObj.controlledby = controlledby;
    baseObj.isdrawing = isDrawing;
    baseObj.layer = 'objects';

    if (tooltip !== '') {
      baseObj.tooltip = tooltip;
      baseObj.show_tooltip = true;
    }

    baseObj.imgsrc = getCleanImgsrc(baseObj.imgsrc); //ensure that we're using the thumb.png

    //image must exist in personal Roll20 image library
    if (baseObj.imgsrc === undefined) {
      sayError(whisperString, tr('errors.noImage', { name: baseObj.name }));
      return;
    }

    if (!chooseSide(baseObj, currentSideNew, whisperString)) {
      return; //(previously returned an unrelated shared variable)
    }

    controlTok = await createObj('graphic', baseObj);
    controlToks.push(controlTok);
    if (numSpawns === 2) {
      controlTok2 = await createObj('graphic', baseObj);
      controlToks.push(controlTok2);
    }
    return controlToks;
  } catch (err) {
    sayError(whisperString, tr('errors.unexpected', { message: err.message }));
  }
};

/**
 * Builds the Roll20 path JSON for a D&D 5e flat cone (a triangle from the origin), adding invisible corner points
 * so the path's bounding box stays square and centred on the origin.
 *
 * @param {number} rad - Cone length in pixels.
 * @param {number} z - Extra radius so the cone's far corners fit (rad/(2*sin(atan(0.5))) - rad).
 * @param {number} coneWidth - Cone angle in degrees.
 * @param {number} coneDirection - Direction in degrees (0 = up, clockwise).
 * @returns {string} Path JSON string for createObj('path').
 */
export const build5eCone = function (rad, z, coneWidth, coneDirection) {
  let pointsJSON = '';
  const deg2rad = Math.PI / 180;
  //see above for details of what "z" is

  const ptOrigin = new pt(rad + z, rad + z);
  const ptUL = new pt(0, 0);
  const ptUR = new pt(2 * (rad + z), 0);
  const ptLR = new pt(2 * (rad + z), 2 * (rad + z));
  const ptLL = new pt(0, 2 * (rad + z));

  //normalize rotation to 360deg and find defining angles (converted to radians)

  coneDirection = normalizeTo360deg(coneDirection);

  //define "cone" angles (in degrees)
  const th1 = deg2rad * (coneDirection - coneWidth / 2); //angle of trailing cone side
  const th2 = deg2rad * (coneDirection + coneWidth / 2); //angle of leading cone side

  //a 5e cone is defined by the orgin and two pts
  const pt1 = get5eConePathPt(rad + z, th1);
  const pt2 = get5eConePathPt(rad + z, th2);

  //start path at the origin pt, connect to pts 1&2, then back to origin
  pointsJSON = `[["M",${ptOrigin.x},${ptOrigin.y}],["L",${pt1.x},${pt1.y}],["L",${pt2.x},${pt2.y}],["L",${ptOrigin.x},${ptOrigin.y}],`;
  //add "phantom" single points to path corresponding to the four corners to keep the size computations correct
  pointsJSON =
    pointsJSON +
    `["M",${ptUL.x},${ptUL.y}],["L",${ptUL.x},${ptUL.y}],["M",${ptUR.x},${ptUR.y}],["L",${ptUR.x},${ptUR.y}],["M",${ptLR.x},${ptLR.y}],["L",${ptLR.x},${ptLR.y}],["M",${ptLL.x},${ptLL.y}],["L",${ptLL.x},${ptLL.y}],["M",${ptUL.x},${ptUL.y}],["L",${ptUL.x},${ptUL.y}]]`;

  return pointsJSON;
};

/**
 * Converts degrees to radians.
 *
 * @param {number} degrees - Angle in degrees.
 * @returns {number} Angle in radians.
 */
export const degreesToRadians = function (degrees) {
  const pi = Math.PI;
  return degrees * (pi / 180);
};

//cx, cy = coordinates of the center of rotation
/**
 * Rotates a point around a centre by the given angle. Changes the passed point in place and also returns it.
 *
 * @param {number} cX - X of the centre of rotation.
 * @param {number} cY - Y of the centre of rotation.
 * @param {number} angle - Rotation in radians.
 * @param {{x:number, y:number}} p - Point to rotate (changed in place).
 * @returns {{x:number, y:number}} The same, rotated, point.
 */
export const rotatePoint = function (cX, cY, angle, p) {
  let s, c, newX, newY;
  s = Math.sin(angle);
  c = Math.cos(angle);

  // translate point back to origin:
  p.x -= cX;
  p.y -= cY;

  // rotate point
  newX = p.x * c - p.y * s;
  newY = p.x * s + p.y * c;

  // translate point back:
  p.x = newX + cX;
  p.y = newY + cY;

  return p;
};

/**
 * Works out the geometry of a rectangular wall AoE that runs from the origin towards the control token: its rotated
 * corners, centre, circumscribing box size, extreme points, and a slightly enlarged polygon for hit tests.
 *
 * @param {pt} originPtPx - Wall origin in pixels.
 * @param {pt} controlPtPx - Control token position in pixels; sets the wall angle (and length when variable).
 * @param {number|string} radius - Wall length in pixels, or 'variable' to use the origin-to-control distance.
 * @param {number} wallWidth - Wall thickness in pixels.
 * @returns {object} {width, angle, radius, pt1..pt4, pMinX, pMaxX, pMinY, pMaxY, pCenter, widthBB, heightBB,
 *   expandedPolygon}.
 */
export const getWallParams = function (originPtPx, controlPtPx, radius, wallWidth) {
  let rad = radius;
  if (radius === 'variable') {
    rad = distBetweenPts(originPtPx, controlPtPx);
  }

  const wallAngle = getAngle2ControlToken(originPtPx, controlPtPx);
  const wallAngleRad = degreesToRadians(wallAngle);

  //get map coords of wall boundary, rotated around the originPt
  //first, get unrotated rectangle corner and center points
  const pt1_0 = new pt(originPtPx.x, originPtPx.y - wallWidth / 2);
  const pt2_0 = new pt(originPtPx.x + rad, originPtPx.y - wallWidth / 2);
  const pt3_0 = new pt(originPtPx.x + rad, originPtPx.y + wallWidth / 2);
  const pt4_0 = new pt(originPtPx.x, originPtPx.y + wallWidth / 2);
  const pCenter_0 = new pt(originPtPx.x + rad / 2, originPtPx.y);

  //then rotate these points around the originPt
  const pt1 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pt1_0);
  const pt2 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pt2_0);
  const pt3 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pt3_0);
  const pt4 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pt4_0);
  const pCenter = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, pCenter_0);

  //now, get dimensions of the rectangle circumscribing the rotated wall rectangle
  const minX = Math.min(pt1.x, pt2.x, pt3.x, pt4.x);
  const maxX = Math.max(pt1.x, pt2.x, pt3.x, pt4.x);
  const minY = Math.min(pt1.y, pt2.y, pt3.y, pt4.y);
  const maxY = Math.max(pt1.y, pt2.y, pt3.y, pt4.y);
  const widthBB = maxX - minX;
  const heightBB = maxY - minY;

  //find pts with minX, maxX, minY, MaxY
  const ptsArr = [pt1, pt2, pt3, pt4];
  const pMinX = ptsArr.reduce(function (prev, curr) {
    return prev.x < curr.x ? prev : curr;
  }, pt1);
  const pMaxX = ptsArr.reduce(function (prev, curr) {
    return prev.x > curr.x ? prev : curr;
  }, pt1);
  const pMinY = ptsArr.reduce(function (prev, curr) {
    return prev.y < curr.y ? prev : curr;
  }, pt1);
  const pMaxY = ptsArr.reduce(function (prev, curr) {
    return prev.y > curr.y ? prev : curr;
  }, pt1);

  //here we are going to create a new polygon that is s (10px) wider on each side.
  //      This is to help overcome the floating point error issues with the isPointInPolygon function
  const s = 10;
  let tempPt1 = { x: pt1_0.x - s, y: pt1_0.y - s };
  let tempPt2 = { x: pt2_0.x + s, y: pt2_0.y - s };
  let tempPt3 = { x: pt3_0.x + s, y: pt3_0.y + s };
  let tempPt4 = { x: pt4_0.x - s, y: pt4_0.y + s };
  tempPt1 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, tempPt1);
  tempPt2 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, tempPt2);
  tempPt3 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, tempPt3);
  tempPt4 = rotatePoint(originPtPx.x, originPtPx.y, wallAngleRad - (90 * Math.PI) / 180, tempPt4);
  const expandedPolygon = [tempPt1, tempPt2, tempPt3, tempPt4, tempPt1];

  return {
    width: wallWidth,
    angle: wallAngle,
    radius: rad,
    pt1: pt1, //the corner pts
    pt2: pt2,
    pt3: pt3,
    pt4: pt4,
    pMinX: pMinX, //corner pt with smallest X value
    pMaxX: pMaxX, //corner pt with largest X value
    pMinY: pMinY, //corner pt with smallest Y value
    pMaxY: pMaxY, //corner pt with largest Y value
    pCenter: pCenter, //the geometric center of the rotated wall
    widthBB: widthBB, //the width of the rectangle circumscribing the wall
    heightBB: heightBB, //the height of the rectangle circumscribing the wall
    expandedPolygon: expandedPolygon, //a rectangle that is s (10px) wider on each side. This polygon is rotated already
  };
};

//The bounding box of the path will be a square with side lengths equal to the diagonal of the wall rectangle
/**
 * Builds the Roll20 path JSON for a wall: a closed rectangle through the four corner points from getWallParams.
 *
 * @param {object} wallParams - Result of getWallParams (uses pt1..pt4).
 * @returns {string} Path JSON string for createObj('path').
 */
export const buildWallPath = function (wallParams) {
  const pt1 = wallParams.pt1;
  const pt2 = wallParams.pt2;
  const pt3 = wallParams.pt3;
  const pt4 = wallParams.pt4;
  //Full rectangle (5 pts - wraps back around to pt1 again)
  const wallPointsJSON = `[["M",${pt1.x},${pt1.y}],["L",${pt2.x},${pt2.y}],["L",${pt3.x},${pt3.y}],["L",${pt4.x},${pt4.y}],["L",${pt1.x},${pt1.y}]]`;

  return wallPointsJSON;
};

/**
 * Builds the Roll20 path JSON for a closed square with sides of 2*rad, starting at the local origin (0,0).
 *
 * @param {number} rad - Half the side length in pixels.
 * @returns {string} Path JSON string for createObj('path').
 */
export const buildSquarePath = function (rad) {
  const ptUL = new pt(0, 0);
  const ptUR = new pt(2 * rad, 0);
  const ptLR = new pt(2 * rad, 2 * rad);
  const ptLL = new pt(0, 2 * rad);

  //Full square
  const squarePointsJSON = `[["M",${ptUL.x},${ptUL.y}],["L",${ptUR.x},${ptUR.y}],["L",${ptLR.x},${ptLR.y}],["L",${ptLL.x},${ptLL.y}],["L",${ptUL.x},${ptUL.y}]]`;

  return squarePointsJSON;
};

//Circle building portion of function is modified from TheAaron's "dlcircle" script
/**
 * Builds the Roll20 path JSON for a circle (coneWidth 360) or a round-ended cone of the given angle, inside a 2*rad
 * square. Cones get invisible corner points to keep the bounding box square.
 * Circle code is adapted from TheAaron's dlcircle script.
 *
 * @param {number} rad - Radius in pixels.
 * @param {number} coneWidth - Cone angle in degrees; 360 draws a full circle.
 * @param {number} coneDirection - Cone direction in degrees (0 = up, clockwise); ignored for circles.
 * @returns {string} Path JSON string for createObj('path').
 */
export const buildCirclePath = function (rad, coneWidth, coneDirection) {
  let circlePoints;
  let steps, stepSize;
  const deg2rad = Math.PI / 180;

  steps = Math.min(Math.max(Math.round((Math.PI * 2 * Math.sqrt((2 * rad * rad) / 2)) / 35), 4), 20);

  const at = (theta) => ({ x: Math.cos(theta) * rad, y: Math.sin(theta) * rad });

  if (coneWidth === 360) {
    //Build a full circle
    stepSize = Math.PI / (2 * steps);

    let acc = [[], [], [], []];
    let th = 0;
    _.times(steps + 1, () => {
      const pt = at(th);
      acc[0].push([pt.x, pt.y]);
      acc[1].push([-pt.x, pt.y]);
      acc[2].push([-pt.x, -pt.y]);
      acc[3].push([pt.x, -pt.y]);
      th += stepSize;
    });
    const [first, second, third, fourth] = acc;
    second.reverse();
    fourth.reverse();
    acc = first.concat(second.slice(1), third.slice(1), fourth.slice(1));

    //Some js wizardry from TheAaron with the array map function. I couldn't make it work without returning the outer (1st & last) square brackets
    //So, we will take this string, strip the last "]", then append the grid points to the path
    circlePoints = JSON.stringify(acc.map((v, i) => [i ? 'L' : 'M', rad + v[0], rad + v[1]]));
    circlePoints = circlePoints.substring(0, circlePoints.length - 1);
  } else {
    //build a cone instead
    steps = 50;
    stepSize = deg2rad * (coneWidth / steps);

    const oX = rad;
    const oY = rad;
    let x, y;
    const startAngle = deg2rad * (coneDirection - coneWidth / 2);
    const endAngle = deg2rad * (coneDirection + coneWidth / 2);
    const ptUL = new pt(0, 0);
    const ptUR = new pt(2 * rad, 0);
    const ptLR = new pt(2 * rad, 2 * rad);
    const ptLL = new pt(0, 2 * rad);

    //start path at the origin pt
    circlePoints = `[["M",${oX},${oY}],`;

    //for loop takes into account cumulative floating point precision error
    for (let th = startAngle; th < endAngle + Number.EPSILON * steps; th += stepSize) {
      //change in "normal" polar coord conversion due to 0deg being straight up and positive Y being "down"
      x = oX + oX * Math.sin(th);
      y = oY + oY * Math.cos(th + deg2rad * 180);
      circlePoints = circlePoints + `["L",${x},${y}],`;
    }

    //connect back to the origin pt
    circlePoints = circlePoints + `["L",${oX},${oY}],`;
    //add "phantom" single points to path corresponding to the four corners to keep the size computations correct
    circlePoints =
      circlePoints +
      `["M",${ptUL.x},${ptUL.y}],["L",${ptUL.x},${ptUL.y}],["M",${ptUR.x},${ptUR.y}],["L",${ptUR.x},${ptUR.y}],["M",${ptLR.x},${ptLR.y}],["L",${ptLR.x},${ptLR.y}],["M",${ptLL.x},${ptLL.y}],["L",${ptLL.x},${ptLL.y}],["M",${ptUL.x},${ptUL.y}],["L",${ptUL.x},${ptUL.y}]`;
  }

  return circlePoints + ']';
};

/**
 * Removes the Roll20 path objects with the given ids from the board, skipping any that no longer exist. Does not
 * change the link stored in state.
 *
 * @param {string[]} pathIDs - Ids of the paths to remove.
 * @returns {Promise<void>} Resolves once all removals have been requested.
 */
export async function deleteLinkedPaths(pathIDs) {
  //delete the linked paths and clear the pathIDs array from the state object
  //uses its own variable: it used to overwrite the shared "path" that AoE creation was still using
  pathIDs.forEach((pathID) => {
    const oldPath = getObj('path', pathID);
    if (oldPath) {
      oldPath.remove();
    }
  });
}

/**
 * Creates a Roll20 path object on the given page with the supplied geometry and styling. Side effect: adds a new
 * path to the tabletop.
 *
 * @param {object} spec - The path:
 * @param {string} spec.pathstring - Roll20 path data (JSON-encoded array of SVG-like commands, e.g.
 *   [["M",x,y],["L",x,y]]).
 * @param {string} spec.pageID - ID of the page to draw on.
 * @param {string} spec.layer - Layer name ('objects', 'map', 'gmlayer', 'walls').
 * @param {string} spec.fillColor - Fill colour (hex or 'transparent').
 * @param {string} spec.strokeColor - Stroke colour (hex or 'transparent').
 * @param {number} spec.strokeWidth - Stroke width in pixels.
 * @param {number} spec.height - Bounding-box height in pixels.
 * @param {number} spec.width - Bounding-box width in pixels.
 * @param {number} spec.left - X of the path centre in pixels.
 * @param {number} spec.top - Y of the path centre in pixels.
 * @returns {object} The created Roll20 path object.
 */
export const createPath = function ({
  pathstring,
  pageID,
  layer,
  fillColor,
  strokeColor,
  strokeWidth,
  height,
  width,
  left,
  top,
}) {
  const path = createObj('path', {
    pageid: pageID,
    path: pathstring,
    fill: fillColor,
    stroke: strokeColor,
    layer: layer,
    stroke_width: strokeWidth,
    width: width,
    height: height,
    left: left,
    top: top,
  });
  return path;
};
