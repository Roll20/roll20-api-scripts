// ————— GEOMETRY —————

import { pt } from './points.js';

/**
 * Wraps an angle in degrees into the range [0, 360).
 *
 * @param {number} deg - Angle in degrees (may be negative or above 360).
 * @returns {number} Equivalent angle in [0, 360).
 */
export const normalizeTo360deg = function (deg) {
  deg = deg % 360;
  if (deg < 0) {
    deg += 360;
  }
  return deg;
};

/**
 * Projects a point at a given distance and bearing from an origin, used to place a line's end point when the AoE
 * has a fixed length. Pixel coordinates; bearing in degrees, 0 = straight up, increasing clockwise (Roll20 y grows
 * downward).
 *
 * @param {pt} oPt - Origin point in pixels.
 * @param {number} rad - Distance from the origin in pixels.
 * @param {number} angle - Bearing in degrees; must be in [0, 360) or nothing is returned.
 * @returns {pt|undefined} The projected point, or undefined if angle is outside [0, 360).
 */
export const getNewControlPt = function (oPt, rad, angle) {
  const deg2rad = Math.PI / 180;
  let smallAngle;
  let retPt;
  angle = normalizeTo360deg(angle); //angles outside 0-360 used to return undefined

  if (angle === 0) {
    retPt = new pt(oPt.x, oPt.y - rad);
  } else if (angle > 0 && angle < 90) {
    smallAngle = angle * deg2rad;
    retPt = new pt(oPt.x + rad * Math.sin(smallAngle), oPt.y - rad * Math.cos(smallAngle));
  } else if (angle === 90) {
    retPt = new pt(oPt.x + rad, oPt.y);
  } else if (angle > 90 && angle < 180) {
    smallAngle = angle * deg2rad - 90 * deg2rad;
    retPt = new pt(oPt.x + rad * Math.cos(smallAngle), oPt.y + rad * Math.sin(smallAngle));
  } else if (angle === 180) {
    retPt = new pt(oPt.x, oPt.y + rad);
  } else if (angle > 180 && angle < 270) {
    smallAngle = angle * deg2rad - 180 * deg2rad;
    retPt = new pt(oPt.x - rad * Math.sin(smallAngle), oPt.y + rad * Math.cos(smallAngle));
  } else if (angle === 270) {
    retPt = new pt(oPt.x - rad, oPt.y);
  } else if (angle > 270 && angle < 360) {
    smallAngle = angle * deg2rad - 270 * deg2rad;
    retPt = new pt(oPt.x - rad * Math.cos(smallAngle), oPt.y - rad * Math.sin(smallAngle));
  }

  return retPt;
};

/**
 * The bearing from one point to another in radians, 0 = straight up, increasing clockwise (Roll20 y grows
 * downward). The angle from the horizontal is added to or taken from 90 degrees (right) or 270 (left) depending on
 * the quadrant. The points must differ.
 *
 * @param {{x:number, y:number}} oPt - From.
 * @param {{x:number, y:number}} cPt - To.
 * @returns {number} Bearing in radians in [0, 2 pi).
 */
const bearingRadians = function (oPt, cPt) {
  const deg2rad = Math.PI / 180;
  const down = cPt.y > oPt.y;
  if (cPt.x === oPt.x) {
    return (down ? 180 : 0) * deg2rad; //straight down or up
  }
  const smallAngle = Math.atan(Math.abs(cPt.y - oPt.y) / Math.abs(cPt.x - oPt.x));
  const right = cPt.x > oPt.x;
  const sign = right === down ? 1 : -1;
  return (right ? 90 : 270) * deg2rad + sign * smallAngle;
};

/**
 * Returns the bearing from the origin point to the control point, used as the AoE direction. Degrees, 0 = straight
 * up, increasing clockwise (Roll20 y grows downward).
 *
 * @param {{x:number, y:number}} oPt - Origin point in pixels.
 * @param {{x:number, y:number}} cPt - Control point in pixels.
 * @returns {number} Bearing in degrees in [0, 360); NaN if the two points coincide.
 */
export const getAngle2ControlToken = function (oPt, cPt) {
  if (cPt.x === oPt.x && cPt.y === oPt.y) {
    return 0; //same point: no direction, treat as straight up (was NaN)
  }
  return bearingRadians(oPt, cPt) / (Math.PI / 180); //angle expressed in degrees
};

/**
 * Snaps a pixel point to the centre of the grid cell that contains it and expresses that centre in grid units (cell
 * index minus 0.5, so the first cell's centre is 0.5). A cell is 70 * pageGridIncrement pixels wide.
 *
 * @param {{x:number, y:number}} Pt - Point in pixels.
 * @param {number} pageGridIncrement - Page snapping_increment (cells per 70px unit).
 * @returns {pt} Centre of the containing cell, in grid units.
 */
export const convertPtPixels2Units = function (Pt, pageGridIncrement) {
  const closestCellX = Math.ceil(Pt.x / (70 * pageGridIncrement)) * 70 * pageGridIncrement - 35 * pageGridIncrement;
  const closestCellY = Math.ceil(Pt.y / (70 * pageGridIncrement)) * 70 * pageGridIncrement - 35 * pageGridIncrement;

  const newX = closestCellX / (70 * pageGridIncrement);
  const newY = closestCellY / (70 * pageGridIncrement);

  const PtInUnits = new pt(newX, newY);
  return PtInUnits;
};

/**
 * Converts parallel arrays of x and y coordinates from grid units to pixels (multiplies by 70 * pageGridIncrement).
 *
 * @param {{xVals:number[], yVals:number[]}} obj - Coordinates in grid units.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {{xVals:number[], yVals:number[]}} New object with coordinates in pixels.
 */
export const convertLocationsArrUnits2Pixels = function (obj, pageGridIncrement) {
  const newX = obj.xVals.map((val) => val * 70 * pageGridIncrement);
  const newY = obj.yVals.map((val) => val * 70 * pageGridIncrement);
  return { xVals: newX, yVals: newY };
};

/**
 * One Bresenham walk along a line's major axis, one cell at a time, stepping the minor axis when the error says so.
 *
 * @param {number} startA - Start on the major axis.
 * @param {number} startB - Start on the minor axis.
 * @param {number} endA - End on the major axis (not less than startA).
 * @param {number} majorDelta - Length along the major axis (positive).
 * @param {number} minorDelta - Length along the minor axis (positive).
 * @param {boolean} sameSign - Whether both axes move the same way (the minor axis then steps +1, else -1).
 * @param {boolean} strict - Keep the minor axis while the error is below 0 (x-dominant) rather than at most 0.
 * @returns {number[][]} The cells as [major, minor] pairs, the start included.
 */
const walkMajorAxis = function (startA, startB, endA, majorDelta, minorDelta, sameSign, strict) {
  const cells = [[startA, startB]];
  const minorStep = sameSign ? 1 : -1;
  let a = startA;
  let b = startB;
  let err = 2 * minorDelta - majorDelta;
  while (a < endA) {
    a += 1;
    const keep = strict ? err < 0 : err <= 0;
    if (keep) {
      err += 2 * minorDelta;
    } else {
      b += minorStep;
      err += 2 * (minorDelta - majorDelta);
    }
    cells.push([a, b]);
  }
  return cells;
};

/**
 * Rasterises a line AoE onto the grid using Bresenham's algorithm, stepping one cell at a time between the two end
 * cells, then converts the result to pixels. Inputs are in grid units (as returned by convertPtPixels2Units) so the
 * output is the pixel centre of each covered cell.
 *
 * @param {number} x1 - Start x in grid units.
 * @param {number} y1 - Start y in grid units.
 * @param {number} x2 - End x in grid units.
 * @param {number} y2 - End y in grid units.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the cells the line passes through.
 */
export const getLineLocations = function (x1, y1, x2, y2, pageGridIncrement) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dx1 = Math.abs(dx);
  const dy1 = Math.abs(dy);
  const sameSign = (dx < 0 && dy < 0) || (dx > 0 && dy > 0);
  let lineCoords;
  if (dy1 <= dx1) {
    // The line is X-axis dominant, drawn left to right
    const [sx, sy, ex] = dx >= 0 ? [x1, y1, x2] : [x2, y2, x1];
    const cells = walkMajorAxis(sx, sy, ex, dx1, dy1, sameSign, true);
    lineCoords = { xVals: cells.map((c) => c[0]), yVals: cells.map((c) => c[1]) };
  } else {
    // The line is Y-axis dominant, drawn top to bottom
    const [sx, sy, ey] = dy >= 0 ? [x1, y1, y2] : [x2, y2, y1];
    const cells = walkMajorAxis(sy, sx, ey, dy1, dx1, sameSign, false);
    lineCoords = { xVals: cells.map((c) => c[1]), yVals: cells.map((c) => c[0]) };
  }
  return convertLocationsArrUnits2Pixels(lineCoords, pageGridIncrement);
};

/**
 * Distance between two points in pixels. By default this is straight-line (Euclidean); with calcType 'PF' it
 * applies Pathfinder diagonal rules (every other diagonal counts 1.5 squares), rounded down to whole scale units
 * and converted back to pixels.
 *
 * @param {{x:number, y:number}} pt1 - First point in pixels.
 * @param {{x:number, y:number}} pt2 - Second point in pixels.
 * @param {string} [calcType='Euclidean'] - 'Euclidean' or 'PF'.
 * @param {number} [gridIncrement=-999] - Page snapping_increment; required for 'PF'.
 * @param {number} [scaleNumber=-999] - Page scale_number (units per cell); required for 'PF'.
 * @returns {number} Distance in pixels.
 */
export const distBetweenPts = function (pt1, pt2, calcType = 'Euclidean', gridIncrement = -999, scaleNumber = -999) {
  let distPx; //distance in Pixels
  let distUnits; //distance in units (gridded maps only)
  if (calcType === 'PF' && gridIncrement !== -999 && scaleNumber !== -999) {
    //using 'Pathfinder' distance rules, where every other diagonal unit counts as 1.5 units.
    //..or using 5e diagonal rules where each diag only counts 1 square.
    //..5e is special due to how t is constructed. We use Euclidean distance to determine if in cone, but we can display in 5e units.
    //Only compatible with gridded maps
    //convert from pixels to units, do the funky pathfinder math, then convert back to pixels
    const dX = (Math.abs(pt1.x - pt2.x) * scaleNumber) / 70 / gridIncrement;
    const dY = (Math.abs(pt1.y - pt2.y) * scaleNumber) / 70 / gridIncrement;
    const maxDelta = Math.max(dX, dY);
    const minDelta = Math.min(dX, dY);
    let minFloor1pt5Delta;
    if (calcType === 'PF') {
      //every other diagonal counts as 1.5 squares
      minFloor1pt5Delta = Math.floor(1.5 * minDelta);
    }

    //convert dist back to pixels
    distUnits = Math.floor((maxDelta - minDelta + minFloor1pt5Delta) / scaleNumber) * scaleNumber;
    distPx = (distUnits * 70 * gridIncrement) / scaleNumber;
    //floor( ( maxDelta-minDelta + minFloor1pt5Delta ) /5  )*5

    //  [[ floor((([[{abs((@{position-x}-@{target|Target|position-x})*5/70),abs((@{position-y}-@{target|Target|position-y})*5/70)}kh1]]-
    //  [[{abs((@{position-x}-@{target|Target|position-x})*5/70),abs((@{position-y}-@{target|Target|position-y})*5/70)}kl1]])+
    //  floor(1.5*([[{abs((@{position-x}-@{target|Target|position-x})*5/70),abs((@{position-y}-@{target|Target|position-y})*5/70)}kl1]])))/5)*5]]
  } else {
    //default Pythagorean theorem
    distPx = Math.sqrt(Math.pow(pt1.x - pt2.x, 2) + Math.pow(pt1.y - pt2.y, 2));
  }

  return distPx;
};

/**
 * Calculates the area of a simple polygon with the shoelace formula. Vertices must already be ordered (clockwise or
 * anticlockwise); the polygon is closed automatically.
 *
 * @param {pt[]} vertices - Ordered polygon vertices.
 * @returns {number} Absolute area in square pixels (or the squared units of the input).
 */
export function calcPolygonArea(vertices) {
  //vertices is an array of pts
  //NOTE: vertices must be in clockwise or counter-clockwise order for this to work!!!
  let total = 0;

  for (let i = 0, l = vertices.length; i < l; i++) {
    const addX = vertices[i].x;
    const addY = vertices[i == vertices.length - 1 ? 0 : i + 1].y;
    const subX = vertices[i == vertices.length - 1 ? 0 : i + 1].x;
    const subY = vertices[i].y;

    total += addX * addY * 0.5;
    total -= subX * subY * 0.5;
  }

  return Math.abs(total);
}

/**
 * Calculates the overlap area of two axis-aligned rectangles, used to work out how much of a token a grid-cell path
 * covers.
 *
 * @param {pt[]} rect1 - Corners in the order [UL, UR, LR, LL] (as from getCellCoords).
 * @param {pt[]} rect2 - Corners in the same order.
 * @returns {number} Overlap area in square pixels, 0 if they do not overlap.
 */
export const calcRectangleOverlapArea = function (rect1, rect2) {
  //rect 1&2 are arrays of pts [UL, UR, LR, LL], in that order!
  const x_overlap = Math.max(0, Math.min(rect1[1].x, rect2[1].x) - Math.max(rect1[0].x, rect2[0].x));
  const y_overlap = Math.max(0, Math.min(rect1[3].y, rect2[3].y) - Math.max(rect1[0].y, rect2[0].y));
  return x_overlap * y_overlap;
};

/**
 * Tests whether two axis-aligned rectangles overlap or touch. Pixel coordinates, y grows downward.
 *
 * @param {{x:number, y:number}} topLeft1 - Upper-left corner of the first rectangle.
 * @param {{x:number, y:number}} bottomRight1 - Lower-right corner of the first rectangle.
 * @param {{x:number, y:number}} topLeft2 - Upper-left corner of the second rectangle.
 * @param {{x:number, y:number}} bottomRight2 - Lower-right corner of the second rectangle.
 * @returns {boolean} True if the rectangles overlap or share an edge.
 */
export const rectanglesOverlap = function (topLeft1, bottomRight1, topLeft2, bottomRight2) {
  if (topLeft1.x > bottomRight2.x || topLeft2.x > bottomRight1.x) {
    return false;
  }
  if (topLeft1.y > bottomRight2.y || topLeft2.y > bottomRight1.y) {
    return false;
  }
  return true;
};

//adapted from https://stackoverflow.com/posts/63436180/revisions
/**
 * Tests whether a point lies inside a polygon using ray casting. Points on a vertex or an edge count as inside.
 * Adapted from https://stackoverflow.com/posts/63436180/revisions.
 *
 * @param {{x:number, y:number}} P - Point to test.
 * @param {{x:number, y:number}[]} polygon - Polygon vertices in order (closing vertex optional).
 * @returns {boolean} True if inside or on the boundary.
 */
export const isPointInPolygon = function (P, polygon) {
  let inside = false;
  for (let i = polygon.length - 1, j = 0; j < polygon.length; i = j, j++) {
    const verdict = edgeVerdict(P, polygon[i], polygon[j]);
    if (verdict === 'on') return true;
    if (verdict === 'cross') inside = !inside;
  }
  return inside;
};

//*******************************************************************************************************************************
/* The following is an alternative to the isPointInPolygon function, which appears to be more sensitive to floating point errors
  //*******************************************************************************************************************************
  *
  *       
  *       
  *       
  *       
  */
//
/**
 * Squares a number.
 *
 * @param {number} x - Value to square.
 * @returns {number} x * x.
 */
export function sqr(x) {
  return x * x;
}
/**
 * Squared Euclidean distance between two points (avoids a square root).
 *
 * @param {{x:number, y:number}} v - First point.
 * @param {{x:number, y:number}} w - Second point.
 * @returns {number} Squared distance.
 */
export function distSquared(v, w) {
  return sqr(v.x - w.x) + sqr(v.y - w.y);
}
/**
 * Squared distance from a point to the nearest point on a line segment.
 *
 * @param {{x:number, y:number}} P - Point to test.
 * @param {{x:number, y:number}} endPt1 - First end of the segment.
 * @param {{x:number, y:number}} endPt2 - Second end of the segment.
 * @returns {number} Squared distance to the segment.
 */
export function distToSegmentSquared(P, endPt1, endPt2) {
  const l2 = distSquared(endPt1, endPt2);
  if (l2 === 0) return distSquared(P, endPt1);
  let t = ((P.x - endPt1.x) * (endPt2.x - endPt1.x) + (P.y - endPt1.y) * (endPt2.y - endPt1.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return distSquared(P, { x: endPt1.x + t * (endPt2.x - endPt1.x), y: endPt1.y + t * (endPt2.y - endPt1.y) });
}
/**
 * Distance from a point to the nearest point on a line segment.
 *
 * @param {{x:number, y:number}} P - Point to test.
 * @param {{x:number, y:number}} endPt1 - First end of the segment.
 * @param {{x:number, y:number}} endPt2 - Second end of the segment.
 * @returns {number} Distance to the segment.
 */
export function distToSegment(P, endPt1, endPt2) {
  return Math.sqrt(distToSegmentSquared(P, endPt1, endPt2));
}
/**
 * Tests whether a point is inside a wall polygon, treating anything within 0.1px of an edge as inside. More
 * tolerant of floating-point error than isPointInPolygon alone.
 *
 * @param {{x:number, y:number}} P - Point to test, in pixels.
 * @param {{x:number, y:number}[]} polygon - Closed polygon (first vertex repeated at the end).
 * @returns {boolean} True if on an edge or inside.
 */
export const isPointInWall = function (P, polygon) {
  //first, look for cases where P lies on one of line segments of the polygon
  for (let i = 0; i < polygon.length - 1; i += 1) {
    const a = polygon[i];
    const b = polygon[i + 1];

    if (distToSegment(P, a, b) < 0.1) {
      return true;
    }
  }
  //If not on a line segment, use normal algorithm
  return isPointInPolygon(P, polygon);
};

/** Whether p lies between a and b, inclusive, in either order. */
const between = (p, a, b) => (p >= a && p <= b) || (p <= a && p >= b);

/**
 * How a point relates to one polygon edge A-B for the ray-casting test: on the edge (or a corner), crossed by the
 * point's ray, or neither. A ray through a vertex is treated as passing a little lower.
 *
 * @param {{x:number, y:number}} P - The point.
 * @param {{x:number, y:number}} A - Edge start.
 * @param {{x:number, y:number}} B - Edge end.
 * @returns {string} 'on', 'cross' or 'none'.
 */
const edgeVerdict = function (P, A, B) {
  // corner cases
  if ((P.x === A.x && P.y === A.y) || (P.x === B.x && P.y === B.y)) return 'on';
  if (A.y === B.y && P.y === A.y && between(P.x, A.x, B.x)) return 'on';
  // only edges whose vertical range holds P count, less the "ray passes a vertex" cases
  if (!between(P.y, A.y, B.y)) return 'none';
  if ((P.y === A.y && B.y >= A.y) || (P.y === B.y && A.y >= B.y)) return 'none';
  // calc cross product `PA X PB`, P lays on left side of AB if c > 0
  const c = (A.x - P.x) * (B.y - P.y) - (B.x - P.x) * (A.y - P.y);
  if (c === 0) return 'on';
  return A.y < B.y === c > 0 ? 'cross' : 'none';
};

/**
 * Tests whether a point lies within a cone AoE. Angles are in degrees, 0 = straight up, increasing clockwise;
 * distances in pixels. A 3% tolerance is applied to the radius, and a point at the origin always counts as inside.
 * For flat (5e) cones the limit is the straight outer edge rather than the arc.
 *
 * @param {{x:number, y:number}} p - Point to test.
 * @param {{x:number, y:number}} oPt - Cone origin.
 * @param {object} cone - rad (length in pixels), coneDirection (centre-line bearing in degrees), coneWidth (full
 *   angle in degrees) and isFlatCone (true for a 5e-style triangular cone).
 * @returns {boolean} True if the point is inside the cone.
 */
export const isPointInCone = function (p, oPt, cone) {
  const { rad, coneDirection, coneWidth, isFlatCone } = cone;
  const deg2rad = Math.PI / 180;
  const startAngle = deg2rad * Math.floor(normalizeTo360deg(coneDirection - coneWidth / 2)); //round down to nearest degree to account for flotaing pt errors
  let endAngle = deg2rad * Math.ceil(normalizeTo360deg(coneDirection + coneWidth / 2)); //round down to nearest degree to account for flotaing pt errors
  const centerAngle = deg2rad * normalizeTo360deg(coneDirection);
  let criticalDist;

  //special case: Angle calcs will fail when the pt to check is same as origin point - count this as in the cone.
  if (Math.round(p.x) === Math.round(oPt.x) && Math.round(p.y) === Math.round(oPt.y)) {
    return true;
  }

  // Calculate polar co-ordinates
  const polarRadius = distBetweenPts(oPt, p);
  const pAngle = bearingRadians(oPt, p); //the angle between the cone origin and the test pt

  //2nd test angle: Add 360deg to pAngle (to handle cases where startAngle is a negative value and endAngle is positive)
  const pAngle360 = pAngle + 360 * deg2rad;
  if (endAngle < startAngle) {
    endAngle = endAngle + 360 * deg2rad;
  }

  if (isFlatCone) {
    //for 5e-style cones. Basically a triangle (no rounded outer face)
    //angle between the point and the cone's centre line, the short way round (e.g. 350deg and 10deg are 20deg apart)
    const diff = Math.abs(pAngle - centerAngle);
    const dTheta = Math.min(diff, 2 * Math.PI - diff);
    criticalDist = rad / Math.cos(dTheta);
  } else {
    //compare to full radius cone
    criticalDist = rad;
  }

  const err = 1.03;
  //test pAngle and pAngle360 against start/end Angles
  //        (pAngle360*err >= startAngle) && (pAngle360 <= endAngle*err) && (polarRadius <= criticalDist*err) ) {
  return (
    (pAngle >= startAngle && pAngle <= endAngle && polarRadius <= criticalDist * err) ||
    (pAngle360 >= startAngle && pAngle360 <= endAngle && polarRadius <= criticalDist * err)
  );
};

// Returns intersection of two line segments.
/**
 * Finds the point where two line segments cross, used to clip grid cells against AoE edges.
 *
 * @param {{x:number, y:number}} p0 - Segment 1 start.
 * @param {{x:number, y:number}} p1 - Segment 1 end.
 * @param {{x:number, y:number}} p2 - Segment 2 start.
 * @param {{x:number, y:number}} p3 - Segment 2 end.
 * @returns {{x:number, y:number}|null} The intersection, or null if the segments do not cross (parallel or
 *   overlapping segments also give null).
 */
export const getIntersectionPt = function (p0, p1, p2, p3) {
  const s1_x = p1.x - p0.x;
  const s1_y = p1.y - p0.y;
  const s2_x = p3.x - p2.x;
  const s2_y = p3.y - p2.y;

  const s = (-s1_y * (p0.x - p2.x) + s1_x * (p0.y - p2.y)) / (-s2_x * s1_y + s1_x * s2_y);
  const t = (s2_x * (p0.y - p2.y) - s2_y * (p0.x - p2.x)) / (-s2_x * s1_y + s1_x * s2_y);

  if (s >= 0 && s <= 1 && t >= 0 && t <= 1) {
    // intersection at one point
    return { x: p0.x + t * s1_x, y: p0.y + t * s1_y };
  }
  // No intersection
  return null;
};

/**
 * Projects the end of a cone side from the origin at a given angle and length, rounded to whole pixels. Angle in
 * radians, 0 = straight up, increasing clockwise (Roll20 y grows downward).
 *
 * @param {{x:number, y:number}} oPt - Cone origin in pixels.
 * @param {number} rad - Length in pixels.
 * @param {number} theta - Bearing in radians.
 * @returns {pt} The end point.
 */
export const getConeEndPt = function (oPt, rad, theta) {
  const deg2rad = Math.PI / 180;
  //change in "normal" polar coord conversion due to 0deg being straight up and positive Y being "down"
  const x = Math.round(oPt.x + rad * Math.sin(theta));
  const y = Math.round(oPt.y + rad * Math.cos(theta + deg2rad * 180));
  return new pt(x, y);
};

/**
 * Returns the three vertices of a cone: the origin and the ends of its two sides. For a 5e cone the sides are
 * lengthened by z so the flat outer edge sits at the right distance.
 *
 * @param {string} aoeType - AoE type; '5econe' uses the flat-cone geometry.
 * @param {pt} oPt - Cone origin in pixels.
 * @param {number} coneDirection - Centre-line bearing in degrees (0 = up, clockwise).
 * @param {number} coneWidth - Full cone angle in degrees.
 * @param {number} rad - Cone length in pixels.
 * @param {number} z - Extra side length in pixels for 5e cones (0 otherwise).
 * @returns {pt[]} [origin, trailing-side end, leading-side end].
 */
export const getConeEndPts2 = function (aoeType, oPt, coneDirection, coneWidth, rad, z) {
  const deg2rad = Math.PI / 180;
  coneDirection = normalizeTo360deg(coneDirection);
  const th1 = deg2rad * (coneDirection - coneWidth / 2); //angle of trailing cone side
  const th2 = deg2rad * (coneDirection + coneWidth / 2); //angle of leading cone side
  const sideLength = aoeType === '5econe' ? rad + z : rad; //a 5e cone's sides reach past rad to its flat end
  return [oPt, getConeEndPt(oPt, sideLength, th1), getConeEndPt(oPt, sideLength, th2)];
};

/**
 * Projects a 5e cone side end relative to a local origin at (rad, rad), for building the cone outline path inside
 * its own bounding box. Not rounded. Angle in radians, 0 = straight up, clockwise.
 *
 * @param {number} rad - Side length in pixels; also the local origin offset.
 * @param {number} theta - Bearing in radians.
 * @returns {pt} The end point in path-local pixel coordinates.
 */
export const get5eConePathPt = function (rad, theta) {
  const deg2rad = Math.PI / 180;
  //change in "normal" polar coord conversion due to 0deg being straight up and positive Y being "down"
  const x = rad + rad * Math.sin(theta);
  const y = rad + rad * Math.cos(theta + deg2rad * 180);
  return new pt(x, y);
};

//clockwise ordering of corner points of cell
/**
 * Returns the corners of a rectangle centred on (i, j), in clockwise order starting at the upper-left, with the
 * first corner repeated to close the shape. Used for grid cells and token footprints.
 *
 * @param {number} i - Centre x in pixels.
 * @param {number} j - Centre y in pixels.
 * @param {number} width - Width in pixels.
 * @param {number} [height=-999] - Height in pixels; defaults to width (a square).
 * @returns {pt[]} [UL, UR, LR, LL, UL].
 */
export const getCellCoords = function (i, j, width, height = -999) {
  if (height === -999) {
    height = width;
  }
  const ptUL = new pt(i - width / 2, j - height / 2);
  const ptUR = new pt(i + width / 2, j - height / 2);
  const ptLR = new pt(i + width / 2, j + height / 2);
  const ptLL = new pt(i - width / 2, j + height / 2);
  const ptUL2 = new pt(i - width / 2, j - height / 2);

  const points = [ptUL, ptUR, ptLR, ptLL, ptUL2]; //note the repeat of ptUL to close the cell
  return points;
};

//returns the grid corner that is the farthest away from the origin pt
/**
 * Returns whichever of the given points is farthest (Euclidean) from the origin. Used for Pathfinder distance
 * checks on grid cells.
 *
 * @param {{x:number, y:number}} oPt - Origin point.
 * @param {pt[]} cornerPts - Candidate points (e.g. a cell's corners).
 * @returns {pt} The farthest point.
 */
export const getFarthestCorner = function (oPt, cornerPts) {
  let maxDist = -999999;
  let farthestPt;
  cornerPts.forEach((pt) => {
    const d = distBetweenPts(oPt, pt);
    if (d > maxDist) {
      maxDist = d;
      farthestPt = pt;
    }
  });
  return farthestPt;
};

/**
 * Appends a point to an array only if no point with the same x and y is already there. Mutates arr.
 *
 * @param {{x:number, y:number}[]} arr - Array to add to.
 * @param {{x:number, y:number}} obj - Point to add.
 * @returns {number} 1 if added, 0 if it was a duplicate.
 */
export const pushUniquePtToArray = function (arr, obj) {
  const index = arr.findIndex((e) => e.x === obj.x && e.y === obj.y);
  if (index === -1) {
    arr.push(obj);
    return 1;
  } else {
    return 0;
  }
};

/**
 * Appends a value to an array only if it is not already present (strict equality). Mutates arr.
 *
 * @param {Array} arr - Array to add to.
 * @param {*} element - Value to add.
 * @returns {number} 1 if added, 0 if it was a duplicate.
 */
export const pushUniqueElementToArray = function (arr, element) {
  const index = arr.indexOf(element);
  if (index === -1) {
    arr.push(element);
    return 1;
  } else {
    return 0;
  }
};

/**
 * Orders Roll20 path IDs by the distance of each path's centre from a point, nearest first. IDs of paths that no
 * longer exist are dropped.
 *
 * @param {string[]} pathsArr - Roll20 path object IDs.
 * @param {{x:number, y:number}} oPt - Reference point in pixels.
 * @returns {string[]} The surviving IDs, sorted by distance.
 */
export const sortPathsByDistanceToOrigin = function (pathsArr, oPt) {
  let tempPath;
  let tempPt;
  let dist;

  //populate temp array of objects with pathIDs & dist
  const pathDistID = [];
  pathsArr.forEach((pathID) => {
    tempPath = getObj('path', pathID);
    if (!tempPath) {
      return; //path no longer exists
    }
    tempPt = new pt(tempPath.get('left'), tempPath.get('top'));
    dist = distBetweenPts(tempPt, oPt);
    pathDistID.push({ id: pathID, dist: dist });
  });

  //sort temp array by dist
  pathDistID.sort((a, b) => a.dist - b.dist);

  //copy the sorted xy coords to a return array
  const retArr = pathDistID.map((e) => e.id);
  return retArr;
};

/**
 * Sorts points by angle around their centroid so they form a non-self-intersecting polygon (needed before
 * calcPolygonArea). Uses atan2 ascending, which is clockwise on screen because Roll20 y grows downward.
 *
 * @param {{x:number, y:number}[]} ptsArr - Points to sort.
 * @returns {{x:number, y:number}[]} New array of plain {x, y} objects in clockwise order.
 */
export const sortPtsClockwise = function (ptsArr) {
  const center = ptsArr.reduce(
    (acc, { x, y }) => {
      acc.x += x / ptsArr.length;
      acc.y += y / ptsArr.length;
      return acc;
    },
    { x: 0, y: 0 },
  );

  // Add an angle property to each point using tan(angle) = y/x
  const angles = ptsArr.map(({ x, y }) => {
    return { x, y, angle: (Math.atan2(y - center.y, x - center.x) * 180) / Math.PI };
  });

  // Sort your points by angle
  angles.sort((a, b) => a.angle - b.angle);

  //copy the sorted xy coords to a return array
  const retArr = angles.map((pt) => {
    return { x: pt.x, y: pt.y };
  });
  return retArr;
};

/**
 * The grid cells an AoE may cover: those on a page and a page's width and height beyond it on each side.
 *
 * @param {object} page - Roll20 page.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {{columns:{first:number, last:number}, rows:{first:number, last:number}}} The first and last column and
 *   row, counted in cells from the page's left and top edges.
 */
export const getPageGrid = function (page, pageGridIncrement) {
  //whole numbers, even when the page's size is not: the grid starts at the page's left and top edges
  const cells = (pageSize) => {
    const first = 0 - Math.ceil(pageSize);
    const last = Math.ceil(2 * pageSize * (1 / pageGridIncrement)) - 1;
    return { first, last: Math.max(first, last) };
  };
  return { columns: cells(Number(page.get('width'))), rows: cells(Number(page.get('height'))) };
};

/**
 * The centres of the column (or row) of cells a position is in and of its neighbours, lowest first. A position
 * beyond the grid gives the outermost one.
 *
 * @param {number} position - Position in pixels.
 * @param {{first:number, last:number}} cells - The columns (or rows), from getPageGrid.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {number[]} The centres' positions in pixels.
 */
const centresAround = function (position, cells, pageGridIncrement) {
  const { first, last } = cells;
  const steps = Math.floor(position / (70 * pageGridIncrement) - first);
  return [steps - 1, steps, steps + 1].map((step) => {
    const cell = Math.min(Math.max(first + step, first), last);
    return 35 * pageGridIncrement + cell * 70 * pageGridIncrement;
  });
};

/**
 * Finds the grid-cell centre nearest to a point; of two as near, the one further left, then the one higher up. A
 * point beyond the grid gives the nearest cell at its edge, so an AoE that reaches far off the page is cut off there.
 *
 * @param {{x:number, y:number}} testPt - Point in pixels.
 * @param {object} pageGrid - The page's cells, from getPageGrid.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {pt} The nearest centre.
 */
export const getClosestGridPt = function (testPt, pageGrid, pageGridIncrement) {
  const rows = centresAround(testPt.y, pageGrid.rows, pageGridIncrement);
  const centres = centresAround(testPt.x, pageGrid.columns, pageGridIncrement).flatMap((x) =>
    rows.map((y) => new pt(x, y)),
  );
  return centres.reduce(
    (nearest, centre) => (distBetweenPts(centre, testPt) < distBetweenPts(nearest, testPt) ? centre : nearest),
    centres[0],
  );
};

//function taken from https://stackoverflow.com/questions/37224912/circle-line-segment-collision/37225895
/**
 * Finds where a line segment crosses a circle's circumference. Adapted from
 * https://stackoverflow.com/questions/37224912/circle-line-segment-collision/37225895.
 *
 * @param {{x:number, y:number}} pt1 - Segment start.
 * @param {{x:number, y:number}} pt2 - Segment end.
 * @param {{x:number, y:number}} centerPt - Circle centre.
 * @param {number} rad - Circle radius (same units as the points).
 * @returns {{x:number, y:number}[]} Zero, one or two intersection points lying on the segment.
 */
export const getLineCircleIntersections = function (pt1, pt2, centerPt, rad) {
  let b, c, d, u1, u2, ret, retP1, retP2, v1, v2;

  const circle = {
    radius: rad,
    center: centerPt,
  };

  const line = {
    p1: pt1,
    p2: pt2,
  };

  v1 = {};
  v2 = {};
  v1.x = line.p2.x - line.p1.x;
  v1.y = line.p2.y - line.p1.y;
  v2.x = line.p1.x - circle.center.x;
  v2.y = line.p1.y - circle.center.y;
  b = v1.x * v2.x + v1.y * v2.y;
  c = 2 * (v1.x * v1.x + v1.y * v1.y);
  b *= -2;
  d = Math.sqrt(b * b - 2 * c * (v2.x * v2.x + v2.y * v2.y - circle.radius * circle.radius));
  if (Number.isNaN(d)) {
    // no intercept
    return [];
  }
  u1 = (b - d) / c; // these represent the unit distance of point one and two on the line
  u2 = (b + d) / c;
  retP1 = {}; // return points
  retP2 = {};
  ret = []; // return array
  if (u1 <= 1 && u1 >= 0) {
    // add point if on the line segment
    retP1.x = line.p1.x + v1.x * u1;
    retP1.y = line.p1.y + v1.y * u1;
    ret[0] = retP1;
  }
  if (u2 <= 1 && u2 >= 0) {
    // second add point if on the line segment
    retP2.x = line.p1.x + v1.x * u2;
    retP2.y = line.p1.y + v1.y * u2;
    ret[ret.length] = retP2;
  }
  return ret;
};

/**
 * Tests whether a point is within a circle, flooring the distance to the nearest pixel to absorb floating-point
 * error.
 *
 * @param {{x:number, y:number}} pt - Point to test, in pixels.
 * @param {{x:number, y:number}} centerPt - Circle centre, in pixels.
 * @param {number} rad - Radius in pixels.
 * @returns {boolean} True if inside or on the circle.
 */
export const isPointInCircle = function (pt, centerPt, rad) {
  const d = Math.floor(distBetweenPts(pt, centerPt)); //rounded down to nearest pixel to account for floating point errors
  return d <= rad;
};

/**
 * Grid-cell bounds of a search box: the centres of the cells nearest its two corners.
 *
 * @param {pt} minPt - Upper-left corner of the box, in pixels.
 * @param {pt} maxPt - Lower-right corner of the box, in pixels.
 * @param {object} pageGrid - The page's cells, from getPageGrid.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {{minX:number, maxX:number, minY:number, maxY:number}} Centre coordinates of the outermost cells.
 */
export const getGridBounds = function (minPt, maxPt, pageGrid, pageGridIncrement) {
  const min = getClosestGridPt(minPt, pageGrid, pageGridIncrement);
  const max = getClosestGridPt(maxPt, pageGrid, pageGridIncrement);
  return { minX: min.x, maxX: max.x, minY: min.y, maxY: max.y };
};

/**
 * Grid-cell bounds of the box around an AoE origin, widened by the origin offset on each axis so it covers the whole
 * AoE (circles, squares and cones).
 *
 * @param {pt} oPt - AoE origin (already including any offset from the token centre).
 * @param {number} radX - Horizontal half-size of the AoE, in pixels.
 * @param {number} radY - Vertical half-size of the AoE, in pixels.
 * @param {number} offsetX - Horizontal origin offset, in pixels.
 * @param {number} offsetY - Vertical origin offset, in pixels.
 * @param {object} pageGrid - The page's cells, from getPageGrid.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {{minX:number, maxX:number, minY:number, maxY:number}} Centre coordinates of the outermost cells.
 */
export const getOriginGridBounds = function (oPt, radX, radY, offsetX, offsetY, pageGrid, pageGridIncrement) {
  const searchX = radX + Math.abs(offsetX || 0);
  const searchY = radY + Math.abs(offsetY || 0);
  return getGridBounds(
    new pt(oPt.x - searchX, oPt.y - searchY),
    new pt(oPt.x + searchX, oPt.y + searchY),
    pageGrid,
    pageGridIncrement,
  );
};

/**
 * Works out which grid cells inside the given bounds an AoE covers. This is the shared engine behind the circle,
 * square, wall and cone shapes, which differ only in the tests they pass in:
 *  - a cell whose four corners are all inside is kept;
 *  - otherwise the points where the AoE's edge crosses each side of the cell (top, right, bottom, left) are added to
 *    the cell, plus any AoE vertices inside the cell. With fewer than two such points the cell is dropped (unless
 *    keepUncrossed keeps it); otherwise the cell is clipped to the AoE and kept if the covered area is at least
 *    minGridArea of a cell.
 *
 * @param {object} shape - The AoE's tests.
 * @param {function(pt):boolean} shape.isCornerInside - Whether a cell corner is inside the AoE.
 * @param {function(pt):boolean} [shape.isPointInside=shape.isCornerInside] - Whether a clipped point is kept.
 * @param {function(pt, pt):pt[]} shape.edgeCrossings - Where the AoE's edge crosses the cell side from a to b.
 *   (called with the side index as a third argument).
 * @param {pt[]} [shape.vertices=[]] - AoE corner points to add when they fall inside a cell.
 * @param {function(pt[]):boolean} [shape.keepUncrossed] - For a partly covered cell with fewer than two crossing
 *   points: return true to keep it anyway (gets the cell's corner points). Used for circles smaller than a cell.
 * @param {pt} [shape.farFrom] - If given, each cell records its corner farthest from this point (PF distances).
 * @param {{minX:number, maxX:number, minY:number, maxY:number}} bounds - Centres of the outermost cells to test.
 * @param {number} minGridArea - Minimum covered fraction of a cell (0-1).
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {{center:pt, farthestCorner:(pt|undefined)}[]} The covered cells.
 */
export const getCoveredCells = function (shape, bounds, minGridArea, pageGridIncrement) {
  const cellSize = 70 * pageGridIncrement;
  const minArea = minGridArea * 70 * 70 * pageGridIncrement * pageGridIncrement;
  const covered = [];

  //columns, then rows, as the shapes always did (the order of the returned cells is kept)
  for (let i = bounds.minX; i <= bounds.maxX; i = i + cellSize) {
    for (let j = bounds.minY; j <= bounds.maxY; j = j + cellSize) {
      const corners = getCellCoords(i, j, cellSize); //[UL, UR, LR, LL, UL] (UL repeated to close the cell)
      const cell = {
        center: new pt(i, j),
        farthestCorner: shape.farFrom ? getFarthestCorner(shape.farFrom, corners) : undefined,
      };

      if (isCellCovered(shape, corners, minArea)) {
        covered.push(cell);
      }
    }
  }
  return covered;
};

/**
 * Whether the AoE covers a cell: wholly, or enough of it (the cell clipped to the AoE has at least minArea). A cell
 * the AoE crosses fewer than twice is kept only when shape.keepUncrossed says so.
 *
 * @param {object} shape - As for getCoveredCells.
 * @param {pt[]} corners - The cell's corners [UL, UR, LR, LL, UL].
 * @param {number} minArea - The area in pixels that must be covered.
 * @returns {boolean} True when the cell is covered.
 */
const isCellCovered = function (shape, corners, minArea) {
  if (corners.slice(0, 4).every((c) => shape.isCornerInside(c))) {
    return true; //fully inside
  }
  //partly covered (or not at all): collect the AoE edge crossings on each side of the cell
  let points = corners.slice();
  let numAddedPts = 0;
  for (let side = 0; side < 4; side++) {
    const sideCrossings = [];
    shape.edgeCrossings(corners[side], corners[side + 1], side).forEach((p) => {
      if (p) pushUniquePtToArray(sideCrossings, p);
    });
    sideCrossings.forEach((p) => points.push(p));
    numAddedPts += sideCrossings.length;
  }
  //and the AoE's own corners that sit inside this cell
  (shape.vertices || []).forEach((v) => {
    if (isPointInPolygon(v, corners)) {
      numAddedPts += pushUniquePtToArray(points, v); //1 if added, 0 if already there
    }
  });
  points = sortPtsClockwise(points);
  if (numAddedPts < 2) {
    //must have two crossing points to calculate an area
    return Boolean(shape.keepUncrossed?.(corners));
  }
  //clip the cell to the AoE, then measure what is left
  const isPointInside = shape.isPointInside || shape.isCornerInside;
  points = sortPtsClockwise(points.filter((p) => isPointInside(p)));
  return calcPolygonArea(points) >= minArea;
};

/**
 * Crossing points of the cell side a-b with each of the given straight AoE edges.
 *
 * @param {pt} a - Start of the cell side.
 * @param {pt} b - End of the cell side.
 * @param {pt[][]} edges - AoE edges as [start, end] pairs.
 * @returns {Array<pt|null>} One entry per edge (null where they don't cross).
 */
export const getSegmentCrossings = function (a, b, edges) {
  return edges.map(([p, q]) => getIntersectionPt(a, b, p, q));
};

/**
 * Turns a list of covered cells into the {xVals, yVals} lists of cell centres that the path drawing uses.
 *
 * @param {{center:pt}[]} cells - Covered cells, in order.
 * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the cells.
 */
export const cellsToCoords = function (cells) {
  return {
    xVals: cells.map((c) => c.center.x),
    yVals: cells.map((c) => c.center.y),
  };
};

/**
 * Works out which grid cells a circle AoE covers. Cells fully inside are kept; partly covered cells are clipped to
 * the circle and kept if the covered area is at least minGridArea of a cell. A circle smaller than a cell that sits
 * inside it keeps that cell. For 'PFcircle', cells must also pass a Pathfinder distance check (cell centre, or
 * farthest corner if forceIntersection). All values in pixels.
 *
 * @param {object} area - The page: pageGrid (its cells, from getPageGrid), pageGridIncrement, pageScaleNumber (for
 *   PF distances), and offsetX and offsetY (the origin's offset from the token centre, which widens the search box).
 * @param {object} circle - aoeType ('circle' or 'PFcircle'), minGridArea (minimum covered fraction of a cell, 0-1),
 *   rad (radius in pixels) and forceIntersection (for 'PFcircle', test the farthest corner instead of the centre).
 * @param {pt} oPt - Circle centre.
 * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
 */
export const getCircleLocations = function (area, circle, oPt) {
  const { pageGrid, pageGridIncrement, pageScaleNumber, offsetX, offsetY } = area;
  const { aoeType, minGridArea, rad, forceIntersection } = circle;
  const cellArea = 70 * 70 * pageGridIncrement * pageGridIncrement;
  const bounds = getOriginGridBounds(oPt, rad, rad, offsetX, offsetY, pageGrid, pageGridIncrement);
  let cells = getCoveredCells(
    {
      isCornerInside: (p) => isPointInCircle(p, oPt, rad),
      edgeCrossings: (a, b) => getLineCircleIntersections(a, b, oPt, rad),
      //a circle smaller than a cell can sit inside it without crossing an edge: keep that cell if enough is covered
      keepUncrossed: (corners) =>
        oPt.x - rad >= corners[0].x &&
        oPt.x + rad <= corners[2].x &&
        oPt.y - rad >= corners[0].y &&
        oPt.y + rad <= corners[2].y &&
        Math.PI * rad * rad >= minGridArea * cellArea,
      farFrom: oPt,
    },
    bounds,
    minGridArea,
    pageGridIncrement,
  );

  if (aoeType === 'PFcircle') {
    //one last check to see if the grid square satisfies PF-style distance rules (every other diag counts as 2sq)
    cells = cells.filter((c) => {
      const testPt = forceIntersection ? c.farthestCorner : c.center;
      return distBetweenPts(oPt, testPt, 'PF', pageGridIncrement, pageScaleNumber) <= rad;
    });
  }
  return cellsToCoords(cells);
};

/**
 * Works out which grid cells a wall AoE (a rotated rectangle from getWallParams) covers. Cells fully inside are
 * kept; partly covered cells are clipped against the wall polygon and kept if the covered area is at least
 * minGridArea of a cell. All values in pixels.
 *
 * @param {object} pageGrid - The page's cells, from getPageGrid.
 * @param {number} minGridArea - Minimum covered fraction of a cell (0-1).
 * @param {object} wallParams - From getWallParams: corners pt1-pt4 and extreme points pMinX, pMaxX, pMinY, pMaxY.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
 */
export const getWallLocations = function (pageGrid, minGridArea, wallParams, pageGridIncrement) {
  const wallAoEPolygon = [wallParams.pt1, wallParams.pt2, wallParams.pt3, wallParams.pt4, wallParams.pt1];
  const wallEdges = [0, 1, 2, 3].map((k) => [wallAoEPolygon[k], wallAoEPolygon[k + 1]]);
  const bounds = {
    minX: getClosestGridPt(wallParams.pMinX, pageGrid, pageGridIncrement).x,
    maxX: getClosestGridPt(wallParams.pMaxX, pageGrid, pageGridIncrement).x,
    minY: getClosestGridPt(wallParams.pMinY, pageGrid, pageGridIncrement).y,
    maxY: getClosestGridPt(wallParams.pMaxY, pageGrid, pageGridIncrement).y,
  };
  const cells = getCoveredCells(
    {
      isCornerInside: (p) => isPointInPolygon(p, wallAoEPolygon),
      isPointInside: (p) => isPointInWall(p, wallAoEPolygon), //tolerant of floating-point error on the edges
      edgeCrossings: (a, b) => getSegmentCrossings(a, b, wallEdges),
      vertices: wallAoEPolygon.slice(0, 4),
    },
    bounds,
    minGridArea,
    pageGridIncrement,
  );
  return cellsToCoords(cells);
};

/**
 * Works out which grid cells a square AoE covers. The square is centred on the origin with half-width rad, widened
 * by the offsets on each side. Cells fully inside are kept; partly covered cells are clipped and kept if the
 * covered area is at least minGridArea of a cell. All values in pixels.
 *
 * @param {object} pageGrid - The page's cells, from getPageGrid.
 * @param {number} minGridArea - Minimum covered fraction of a cell (0-1).
 * @param {pt} oPt - Square centre.
 * @param {number} rad - Half the side length in pixels.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @param {number} offsetX - Horizontal widening, in pixels (also widens the search box).
 * @param {number} offsetY - Vertical widening, in pixels.
 * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
 */
export const getSquareLocations = function (pageGrid, minGridArea, oPt, rad, pageGridIncrement, offsetX, offsetY) {
  const squareAoEPolygon = [
    new pt(oPt.x - rad - offsetX, oPt.y - rad - offsetY),
    new pt(oPt.x + rad + offsetX, oPt.y - rad - offsetY),
    new pt(oPt.x + rad + offsetX, oPt.y + rad + offsetY),
    new pt(oPt.x - rad - offsetX, oPt.y + rad + offsetY),
    new pt(oPt.x - rad - offsetX, oPt.y - rad - offsetY),
  ];
  //a horizontal cell side can only cross the square's vertical edges, and a vertical side its horizontal edges
  const verticalEdges = [
    [squareAoEPolygon[1], squareAoEPolygon[2]],
    [squareAoEPolygon[3], squareAoEPolygon[4]],
  ];
  const horizontalEdges = [
    [squareAoEPolygon[0], squareAoEPolygon[1]],
    [squareAoEPolygon[2], squareAoEPolygon[3]],
  ];
  const bounds = getOriginGridBounds(oPt, rad, rad, offsetX, offsetY, pageGrid, pageGridIncrement);
  const cells = getCoveredCells(
    {
      isCornerInside: (p) => isPointInPolygon(p, squareAoEPolygon),
      edgeCrossings: (a, b, side) => getSegmentCrossings(a, b, side % 2 === 0 ? verticalEdges : horizontalEdges),
      vertices: squareAoEPolygon.slice(0, 4),
    },
    bounds,
    minGridArea,
    pageGridIncrement,
  );
  return cellsToCoords(cells);
};

/**
 * Works out which grid cells a cone covers. Supports 'cone' (round-ended), '5econe' (flat-ended triangle, 53deg)
 * and 'PFcone' (round-ended, then filtered by Pathfinder distance to each cell's farthest corner). Cells fully
 * inside are kept; partly covered cells are clipped to the cone and kept if the covered area is at least
 * minGridArea of a cell. All values in pixels.
 *
 * @param {object} area - The page, as for getCircleLocations.
 * @param {object} cone - aoeType ('cone', '5econe' or 'PFcone'), minGridArea (minimum covered fraction of a cell,
 *   0-1), coneDirection (centre-line bearing in degrees, 0 = up, clockwise), coneWidth (full angle in degrees) and
 *   rad (length in pixels).
 * @param {pt} oPt - Cone origin.
 * @param {{width:number, height:number}} oSize - Origin token size in pixels (pads the search box for round cones).
 * @returns {{xVals:number[], yVals:number[]}} Pixel centres of the covered cells.
 */
export const getConeLocations = function (area, cone, oPt, oSize) {
  const { pageGrid, pageGridIncrement, pageScaleNumber, offsetX, offsetY } = area;
  const { aoeType, minGridArea, coneDirection, coneWidth, rad } = cone;
  const isFlatCone = aoeType === '5econe';
  let bbRadX;
  let bbRadY;
  let coneEndPts; //[origin, trailing-side end, leading-side end]

  if (isFlatCone) {
    const z = rad / (2 * Math.sin(Math.atan(0.5))) - rad;
    coneEndPts = getConeEndPts2(aoeType, oPt, coneDirection, coneWidth, rad, z);
    const sizeX = Math.max(
      Math.abs(coneEndPts[0].x - coneEndPts[1].x),
      Math.abs(coneEndPts[1].x - coneEndPts[2].x),
      Math.abs(coneEndPts[2].x - coneEndPts[0].x),
    );
    const sizeY = Math.max(
      Math.abs(coneEndPts[0].y - coneEndPts[1].y),
      Math.abs(coneEndPts[1].y - coneEndPts[2].y),
      Math.abs(coneEndPts[2].y - coneEndPts[0].y),
    );
    //Extend the bounding box by 1.5 times
    bbRadX = Math.ceil((sizeX * 1.5) / (70 * pageGridIncrement)) * 70 * pageGridIncrement;
    bbRadY = Math.ceil((sizeY * 1.5) / (70 * pageGridIncrement)) * 70 * pageGridIncrement;
  } else {
    coneEndPts = getConeEndPts2(aoeType, oPt, coneDirection, coneWidth, rad, 0);
    bbRadX = rad + oSize.width / 2;
    bbRadY = rad + oSize.height / 2;
  }

  const inCone = (p) => isPointInCone(p, oPt, { rad, coneDirection, coneWidth, isFlatCone });
  const coneSides = [
    [oPt, coneEndPts[1]],
    [oPt, coneEndPts[2]],
  ];
  const flatEnd = [[coneEndPts[1], coneEndPts[2]]];

  //where a cell side crosses the cone: its two straight sides, then the flat end (5e) or the arc (round cones)
  const edgeCrossings = (a, b) => {
    const crossings = getSegmentCrossings(a, b, coneSides);
    if (isFlatCone) {
      return crossings.concat(getSegmentCrossings(a, b, flatEnd));
    }
    if (coneWidth !== 360) {
      return crossings.concat(getLineCircleIntersections(a, b, oPt, rad).filter(inCone));
    }
    return crossings; //a full circle has no arc ends to clip against
  };

  const bounds = getOriginGridBounds(oPt, bbRadX, bbRadY, offsetX, offsetY, pageGrid, pageGridIncrement);
  let cells = getCoveredCells(
    { isCornerInside: inCone, edgeCrossings, vertices: coneEndPts, farFrom: oPt },
    bounds,
    minGridArea,
    pageGridIncrement,
  );

  if (aoeType === 'PFcone') {
    //one last check to see if the grid square satisfies PF-style distance rules (every other diag counts as 2sq)
    cells = cells.filter((c) => distBetweenPts(oPt, c.farthestCorner, 'PF', pageGridIncrement, pageScaleNumber) <= rad);
  }
  return cellsToCoords(cells);
};

//The following finds the intersection of the control line with the origin token (always thru center of token)
//      then finds the closest possiblePt (corners or faces) to that intersection pt
/**
 * Where the line from a point to a box's centre crosses the box's edge. The sides are tried left, right, top,
 * bottom, and the last crossing found wins.
 *
 * @param {{x:number, y:number}} cPt - The point.
 * @param {number} minX - Left edge.
 * @param {number} minY - Top edge.
 * @param {number} maxX - Right edge.
 * @param {number} maxY - Bottom edge.
 * @returns {{x:number, y:number}|undefined} The crossing; the point itself when it is the centre.
 */
const boxCrossing = function (cPt, minX, minY, maxX, maxY) {
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  // edge case when finding midpoint intersection: m = 0/0 = NaN
  if (cPt.x === midX && cPt.y === midY) {
    return { x: cPt.x, y: cPt.y };
  }
  const m = (midY - cPt.y) / (midX - cPt.x);
  const inX = (x) => minX <= x && x <= maxX;
  const inY = (y) => minY <= y && y <= maxY;
  const candidates = [
    cPt.x <= midX && { x: minX, y: m * (minX - cPt.x) + cPt.y }, // "left" side
    cPt.x >= midX && { x: maxX, y: m * (maxX - cPt.x) + cPt.y }, // "right" side
    cPt.y <= midY && { x: (minY - cPt.y) / m + cPt.x, y: minY }, // "top" side
    cPt.y >= midY && { x: (maxY - cPt.y) / m + cPt.x, y: maxY }, // "bottom" side
  ];
  return candidates.findLast((c) => c && inX(c.x) && inY(c.y));
};

/**
 * For 'nearest' origin modes: finds where the line from the control point to the token's centre crosses the token's
 * bounding box, then returns the candidate origin point closest to that crossing. Pixels.
 *
 * @param {{x:number, y:number}} cPt - Control point.
 * @param {number} minX - Left edge of the origin token.
 * @param {number} minY - Top edge of the origin token.
 * @param {number} maxX - Right edge of the origin token.
 * @param {number} maxY - Bottom edge of the origin token.
 * @param {{x:number, y:number}[]} possiblePts - Candidate origins (from getPossibleOriginPts).
 * @returns {{x:number, y:number}} The chosen origin point.
 */
export const getNearestOriginPt = function (cPt, minX, minY, maxX, maxY, possiblePts) {
  //no edge crossing found (floating-point edge case): use the control point
  const intersectPt = boxCrossing(cPt, minX, minY, maxX, maxY) || { x: cPt.x, y: cPt.y };

  //Now, find the nearest "possiblePt" to this intersection pt
  let minDist = 99999;
  let nearestPt;
  possiblePts.forEach((possible, i) => {
    const dist = distBetweenPts(intersectPt, possible);
    if (dist < minDist || i === 0) {
      nearestPt = possible;
      minDist = dist;
    }
  });
  return nearestPt;
};

/**
 * Lists candidate origin points around the edge of a token: its grid corners, plus half-cell face midpoints when
 * allowFaces is true. Pixels.
 *
 * @param {{x:number, y:number}} oPt - Token centre.
 * @param {number} height - Token height in pixels.
 * @param {number} width - Token width in pixels.
 * @param {number} pageGridIncrement - Page snapping_increment.
 * @param {boolean} [allowFaces=false] - Also include points every half cell.
 * @returns {{x:number, y:number}[]} Unique edge points sorted clockwise.
 */
export const getPossibleOriginPts = function (oPt, height, width, pageGridIncrement, allowFaces = false) {
  //gets all the corner points and 1/2 grid width faces around an origin pt
  let allPts = [];

  let incr;
  if (allowFaces) {
    incr = 35 * pageGridIncrement;
  } else {
    incr = 70 * pageGridIncrement;
  }

  for (let i = oPt.x - width / 2; i <= oPt.x + width / 2; i += incr) {
    pushUniquePtToArray(allPts, { x: i, y: oPt.y - height / 2 });
    pushUniquePtToArray(allPts, { x: i, y: oPt.y + height / 2 });
  }
  for (let j = oPt.y - height / 2; j <= oPt.y + height / 2; j += incr) {
    pushUniquePtToArray(allPts, { x: oPt.x - width / 2, y: j });
    pushUniquePtToArray(allPts, { x: oPt.x + width / 2, y: j });
  }
  //sort the points clockwise
  allPts = sortPtsClockwise(allPts);
  return allPts;
};
