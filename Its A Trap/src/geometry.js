// Map geometry: finding paths on Legacy and Jumpgate, checking trigger lines
// and activation shapes, distances and line of sight.
//
// Jumpgate draws with "pathv2" objects (shape rec, eli, pol or free); Legacy
// with "path". PathMath 1.7 reads both.

import { PATH_TYPES, UNIT_PX } from './constants.js';
import { toNumber, toText } from './utils.js';

let jumpgate = null;

/**
 * Returns true when the game runs on Jumpgate.
 *
 * @returns {boolean} True on Jumpgate.
 */
export function isJumpgate() {
  if (jumpgate === null) {
    try {
      jumpgate = Campaign().get('_release') === 'jumpgate';
    } catch {
      return false;
    }
  }
  return jumpgate;
}

/**
 * Returns a path by ID, whichever kind it is.
 *
 * @param {string} id Path ID.
 * @returns {object|undefined} Roll20 path or pathv2.
 */
export function getPath(id) {
  if (!id) {
    return undefined;
  }
  return getObj('pathv2', id) || getObj('path', id) || undefined;
}

/**
 * Returns true when an object is a path of either kind.
 *
 * @param {object} obj Roll20 object.
 * @returns {boolean} True for paths.
 */
export function isPath(obj) {
  return !!obj && PATH_TYPES.includes(obj.get('_type'));
}

/**
 * Returns a token's centre as a PathMath point.
 *
 * @param {object} token Roll20 graphic.
 * @returns {number[]} [x, y, 1].
 */
export function centreOf(token) {
  return [Number(token.get('left')) || 0, Number(token.get('top')) || 0, 1];
}

/**
 * Reads a pathv2's points.
 *
 * @param {object} path Roll20 pathv2.
 * @returns {number[][]} Points.
 */
function pathV2Points(path) {
  try {
    const points = JSON.parse(path.get('points') || '[]');
    return Array.isArray(points) ? points : [];
  } catch {
    return [];
  }
}

/**
 * Returns true when a path has a fill colour. Roll20 writes "transparent" or
 * leaves it empty when there is none.
 *
 * @param {object} path Roll20 path.
 * @returns {boolean} True when filled.
 */
export function isFilled(path) {
  const fill = toText(path.get('fill')).toLowerCase();
  return (
    fill !== '' && fill !== 'transparent' && fill !== 'none' && !/^#?[0-9a-f]{6}00$/.test(fill)
  );
}

/**
 * Returns the path's outline as line segments, or [] when PathMath cannot read it.
 *
 * @param {object} path Roll20 path.
 * @returns {Array} Segments [[x,y,1],[x,y,1]].
 */
export function segmentsOf(path) {
  try {
    return (typeof PathMath !== 'undefined' && PathMath.toSegments(path)) || [];
  } catch {
    return [];
  }
}

/**
 * Describes a path's shape for checks and messages.
 *
 * @param {object} path Roll20 path.
 * @returns {{kind: string, closed: boolean, points: number}} Shape summary.
 */
export function describeShape(path) {
  if (path.get('_type') === 'pathv2') {
    const shape = toText(path.get('shape')) || 'pol';
    const points = pathV2Points(path);
    if (shape === 'rec' || shape === 'eli') {
      return { kind: shape, closed: true, points: points.length };
    }
    const first = points[0];
    const last = points[points.length - 1];
    const joined =
      points.length > 2 && first && last && Math.hypot(first[0] - last[0], first[1] - last[1]) < 1;
    // Roll20 closes a filled polygon on the table even when the last point is
    // not repeated, so three points and a fill make an area.
    return {
      kind: shape,
      closed: joined || (points.length > 2 && isFilled(path)),
      points: points.length,
    };
  }
  const segments = segmentsOf(path);
  let raw = [];
  try {
    raw = JSON.parse(path.get('_path') || '[]');
  } catch {
    raw = [];
  }
  const hasZ = raw.some((tuple) => Array.isArray(tuple) && tuple[0] === 'Z');
  const first = segments[0]?.[0];
  const last = segments[segments.length - 1]?.[1];
  const joined = !!first && !!last && Math.hypot(first[0] - last[0], first[1] - last[1]) < 1;
  return {
    kind: 'path',
    closed: hasZ || (segments.length > 1 && joined) || (segments.length > 1 && isFilled(path)),
    points: segments.length + 1,
  };
}

/**
 * Checks objects chosen as a trap's trigger: any line or shape on the trap's page.
 *
 * @param {object} trap Trap token.
 * @param {object[]} objects Selected Roll20 objects.
 * @returns {{ids: string[], problems: object[]}} Usable IDs and problems ({key, vars}).
 */
export function checkTriggerSelection(trap, objects) {
  const ids = [];
  const problems = [];
  for (const obj of objects) {
    if (!obj || obj.id === trap.id) {
      continue;
    }
    if (!isPath(obj)) {
      problems.push({ key: 'geometry.notAPath', vars: { type: obj.get('_type') } });
    } else if (obj.get('_pageid') !== trap.get('_pageid')) {
      problems.push({ key: 'geometry.otherPage', vars: { id: obj.id } });
    } else {
      ids.push(obj.id);
    }
  }
  if (!ids.length && !problems.length) {
    problems.push({ key: 'geometry.noLines' });
  }
  return { ids, problems };
}

/**
 * Checks objects chosen as a trap's activation area: closed, filled shapes on
 * the trap's page.
 *
 * @param {object} trap Trap token.
 * @param {object[]} objects Selected Roll20 objects.
 * @returns {{ids: string[], problems: object[]}} Usable IDs and problems.
 */
export function checkAreaSelection(trap, objects) {
  const ids = [];
  const problems = [];
  for (const obj of objects) {
    if (!obj || obj.id === trap.id) {
      continue;
    }
    if (!isPath(obj)) {
      problems.push({ key: 'geometry.notAPath', vars: { type: obj.get('_type') } });
      continue;
    }
    if (obj.get('_pageid') !== trap.get('_pageid')) {
      problems.push({ key: 'geometry.otherPage', vars: { id: obj.id } });
      continue;
    }
    const shape = describeShape(obj);
    if (!isFilled(obj)) {
      problems.push({ key: 'geometry.notFilled', vars: { id: obj.id } });
    } else if (!shape.closed) {
      problems.push({ key: 'geometry.notClosed', vars: { id: obj.id } });
    } else {
      ids.push(obj.id);
    }
  }
  if (!ids.length && !problems.length) {
    problems.push({ key: 'geometry.noShapes' });
  }
  return { ids, problems };
}

/**
 * Returns true when a point is inside a closed ring of segments.
 *
 * @param {number[]} pt Point.
 * @param {Array} segments Outline segments.
 * @returns {boolean} True when inside.
 */
export function pointInSegments(pt, segments) {
  const ring = segments.map((s) => s[0]);
  if (ring.length < 3) {
    return false;
  }
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/**
 * Returns the distance from a point to a segment.
 *
 * @param {number[]} pt Point.
 * @param {Array} seg Segment.
 * @returns {number} Distance in pixels.
 */
export function distanceToSegment(pt, seg) {
  const [[x1, y1], [x2, y2]] = seg;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((pt[0] - x1) * dx + (pt[1] - y1) * dy) / len)) : 0;
  return Math.hypot(pt[0] - (x1 + t * dx), pt[1] - (y1 + t * dy));
}

/**
 * Returns true when a token is in an activation shape: its centre is inside a
 * filled shape, or its body touches the outline. An unfilled shape only
 * catches tokens on its outline, as in 3.x.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} path Roll20 path.
 * @returns {boolean} True when the token is affected.
 */
export function tokenInArea(token, path) {
  const segments = segmentsOf(path);
  if (!segments.length) {
    return false;
  }
  const pt = centreOf(token);
  const radius = Math.max(
    1,
    Math.min(Number(token.get('width')), Number(token.get('height'))) / 2 - 1
  );
  if (isFilled(path) && pointInSegments(pt, segments)) {
    return true;
  }
  const ring = [...segments];
  const first = segments[0][0];
  const last = segments[segments.length - 1][1];
  if (isFilled(path) && Math.hypot(first[0] - last[0], first[1] - last[1]) >= 1) {
    ring.push([last, first]);
  }
  return ring.some((seg) => distanceToSegment(pt, seg) < radius);
}

/**
 * Returns the distance between a token and a token or path, in page units.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} other Roll20 graphic or path.
 * @returns {number} Distance.
 */
export function searchDistance(token, other) {
  const p1 = centreOf(token);
  const page = getObj('page', token.get('_pageid'));
  const scale = toNumber(page?.get('scale_number')) || 5;
  let px;
  if (isPath(other)) {
    const segments = segmentsOf(other);
    px = segments.length
      ? Math.min(...segments.map((s) => distanceToSegment(p1, s)))
      : Number.POSITIVE_INFINITY;
  } else {
    const p2 = centreOf(other);
    px = Math.max(
      0,
      Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) -
        Number(token.get('width')) / 2 -
        Number(other.get('width')) / 2
    );
  }
  return (px / UNIT_PX) * scale;
}

/**
 * Converts a distance in page units to pixels.
 *
 * @param {string} pageId Page ID.
 * @param {number} units Distance in page units.
 * @returns {number} Pixels.
 */
export function unitsToPixels(pageId, units) {
  const page = getObj('page', pageId);
  const scale = toNumber(page?.get('scale_number')) || 5;
  return (units * UNIT_PX) / scale;
}

/**
 * Returns the wall segments on a page (Legacy paths and Jumpgate pathv2 on the
 * walls layer).
 *
 * @param {string} pageId Page ID.
 * @returns {Array} Segments.
 */
export function wallSegments(pageId) {
  const walls = [
    ...findObjs({ _type: 'path', _pageid: pageId, layer: 'walls' }),
    ...findObjs({ _type: 'pathv2', _pageid: pageId, layer: 'walls' }),
  ];
  return walls.flatMap((w) => segmentsOf(w));
}

/**
 * Returns true when two segments cross.
 *
 * @param {Array} a Segment.
 * @param {Array} b Segment.
 * @returns {boolean} True when they cross.
 */
export function segmentsCross(a, b) {
  const [[x1, y1], [x2, y2]] = a;
  const [[x3, y3], [x4, y4]] = b;
  const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
  if (d === 0) {
    return false;
  }
  const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d;
  const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

/**
 * Returns the tokens a token can see, within a range (3.x LineOfSight).
 *
 * @param {object} token Roll20 graphic.
 * @param {object[]} others Other graphics.
 * @param {number} [range=Infinity] Range in pixels.
 * @param {boolean} [square=false] Measure a square range instead of a circle.
 * @returns {object[]} Visible tokens.
 */
export function filterInSight(token, others, range = Number.POSITIVE_INFINITY, square = false) {
  const pt = centreOf(token);
  const rw = Number(token.get('width')) / 2 - 1;
  const rh = Number(token.get('height')) / 2 - 1;
  const walls = wallSegments(token.get('_pageid'));
  return others.filter((other) => {
    if (!other) {
      return false;
    }
    const op = centreOf(other);
    const orw = Number(other.get('width')) / 2;
    const orh = Number(other.get('height')) / 2;
    if (square) {
      if (
        Math.abs(pt[0] - op[0]) >= range + orw + rw ||
        Math.abs(pt[1] - op[1]) >= range + orh + rh
      ) {
        return false;
      }
    } else if (Math.hypot(pt[0] - op[0], pt[1] - op[1]) >= range + rw + orw) {
      return false;
    }
    const sight = [pt, op];
    return !walls.some((wall) => segmentsCross(sight, wall));
  });
}
