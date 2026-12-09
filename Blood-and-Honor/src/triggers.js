// When blood is laid: a spatter when a wounded token is hit, a trail when it
// moves, a pool when it drops. Also the same three laid by hand.

import {
  CELL_PX,
  HIT_SIZE_MAX,
  HIT_SIZE_MIN,
  KIND,
  POOL_SIZE,
  TRAIL_COOLDOWN_MS,
  TRAIL_SIZE,
} from './constants.js';
import { cellSize, layDecal, newGroup } from './decals.js';
import { chance, roll, rollBetween } from './dice.js';
import { readHp } from './hp.js';
import { deathTrackerBloodied, deathTrackerInstalled } from './integration.js';
import { bleeds, colourFor } from './rules.js';
import { getSettings, getState, isPageOff } from './state.js';
import { clamp, isToken, toNumber, toText } from './utils.js';

// The hit points last handled for each token. A change that arrives by two
// routes (an event and the watch, say) is handled once.
const seen = new Map();
// Distance moved since a token's last drop (pixels), and when it last left a trail.
const carried = new Map();
const trailedAt = new Map();

/**
 * Returns the hit points last handled for a token.
 *
 * @param {string} id Token ID.
 * @returns {number|null|undefined} Hit points, null for an empty bar, undefined when never seen.
 */
export function seenHp(id) {
  return seen.get(id);
}

/**
 * Remembers a token's hit points without judging it.
 *
 * @param {object} token Roll20 graphic.
 * @returns {void}
 */
export function noteHp(token) {
  seen.set(token.id, readHp(token).value);
}

/**
 * Forgets a token that has been deleted.
 *
 * @param {string} id Token ID.
 * @returns {void}
 */
export function forgetToken(id) {
  seen.delete(id);
  carried.delete(id);
  trailedAt.delete(id);
}

/**
 * Says whether blood is on for a page.
 *
 * @param {string} [pageId] Page ID; left out, only the master switch is checked.
 * @returns {boolean} True when blood is laid there.
 */
export function isEnabled(pageId) {
  return getSettings().enabled === true && !(pageId && isPageOff(pageId));
}

/**
 * Returns the blood levels in use, highest percentage first. With "follow
 * Bloodied" on, the first level starts at DeathTracker's Bloodied threshold.
 *
 * @returns {{percent: number, amount: string}[]} Levels.
 */
export function activeLevels() {
  const levels = getState().levels.map((l) => ({ ...l }));
  if (getSettings().followBloodied && levels.length) {
    const bloodied = deathTrackerBloodied();
    if (bloodied !== null) {
      levels[0].percent = bloodied;
      levels.sort((a, b) => b.percent - a.percent);
    }
  }
  return levels;
}

/**
 * Finds the amount of blood for a health percentage: the lowest level the
 * percentage has reached.
 *
 * @param {number} percent Hit points as a percentage of maximum.
 * @returns {string|null} 'light', 'moderate' or 'heavy'; null above the first level or when that level is off.
 */
export function levelFor(percent) {
  let amount = null;
  for (const level of activeLevels()) {
    if (percent <= level.percent) {
      amount = level.amount;
    }
  }
  return amount === 'off' ? null : amount;
}

/**
 * Reads where a token is and how big it is.
 *
 * @param {object} token Roll20 graphic.
 * @returns {{pageId: string, x: number, y: number, width: number, height: number}} Position and size in pixels.
 */
function footprint(token) {
  return {
    pageId: toText(token.get('_pageid')),
    x: toNumber(token.get('left')) ?? 0,
    y: toNumber(token.get('top')) ?? 0,
    width: toNumber(token.get('width')) ?? CELL_PX,
    height: toNumber(token.get('height')) ?? CELL_PX,
  };
}

/**
 * Says whether a token is one blood is laid for automatically.
 *
 * @param {object} token Roll20 graphic.
 * @param {boolean} [anyLayer=false] Skip the "on the token layer" test.
 * @returns {boolean} True when it may bleed.
 */
function mayBleed(token, anyLayer = false) {
  return (
    isToken(token) &&
    isEnabled(toText(token.get('_pageid'))) &&
    (anyLayer || token.get('layer') === 'objects') &&
    bleeds(token)
  );
}

/**
 * Lays spatters at a token.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} [o] Options.
 * @param {number} [o.count=1] How many.
 * @param {number} [o.size=100] Size as a percentage of the token's width.
 * @param {string} [o.colour] Colour; the token's own when left out.
 * @param {number} [o.group] Group number, for undo.
 * @returns {object[]} The graphics made.
 */
export function spatterAt(token, { count = 1, size = 100, colour, group = newGroup() } = {}) {
  const at = footprint(token);
  const made = [];
  for (let i = 0; i < count; i += 1) {
    const g = layDecal({
      kind: KIND.SPATTER,
      pageId: at.pageId,
      // Somewhere inside the token's footprint.
      x: at.x + roll(Math.round(at.width) + 1) - 1 - at.width / 2,
      y: at.y + roll(Math.round(at.height) + 1) - 1 - at.height / 2,
      size: (at.width * size) / 100,
      colour: colour || colourFor(token),
      group,
    });
    if (g) {
      made.push(g);
    }
  }
  return made;
}

/**
 * Lays a pool under a token.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} [o] Options.
 * @param {string} [o.colour] Colour; the token's own when left out.
 * @param {number} [o.group] Group number, for undo.
 * @returns {object|null} The graphic made.
 */
export function poolAt(token, { colour, group = newGroup() } = {}) {
  const at = footprint(token);
  return layDecal({
    kind: KIND.POOL,
    pageId: at.pageId,
    x: at.x,
    y: at.y,
    size: Math.max(at.width, at.height) * POOL_SIZE,
    colour: colour || colourFor(token),
    group,
  });
}

/**
 * Reads a `lastmove` value: a flat list `x0,y0,x1,y1,…` of the points a move
 * passed through before its end.
 *
 * @param {*} raw Value of the token's lastmove.
 * @returns {{x: number, y: number}[]} Points.
 */
export function parseLastMove(raw) {
  const numbers = toText(raw)
    .split(',')
    .map((n) => toNumber(n));
  const points = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) {
    if (numbers[i] !== null && numbers[i + 1] !== null) {
      points.push({ x: numbers[i], y: numbers[i + 1] });
    }
  }
  return points;
}

/**
 * Returns the path of a token's last move, ending where it is now.
 *
 * @param {object} token Roll20 graphic.
 * @returns {{x: number, y: number}[]} Points.
 */
export function lastPath(token) {
  const at = footprint(token);
  return [...parseLastMove(token.get('lastmove')), { x: at.x, y: at.y }];
}

/**
 * Measures a path.
 *
 * @param {{x: number, y: number}[]} path Points.
 * @returns {number} Length in pixels.
 */
function pathLength(path) {
  let total = 0;
  for (let i = 1; i < path.length; i += 1) {
    total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  }
  return total;
}

/**
 * Finds the points along a path at a first distance and then every so often.
 *
 * @param {{x: number, y: number}[]} path Points.
 * @param {number} first Distance of the first point from the start (pixels).
 * @param {number} spacing Distance between points (pixels).
 * @param {number} most Most points to return.
 * @returns {{x: number, y: number}[]} Points on the path.
 */
function pointsAlong(path, first, spacing, most) {
  const out = [];
  let next = Math.max(0, first);
  let walked = 0;
  for (let i = 1; i < path.length && out.length < most; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    while (length > 0 && next <= walked + length && out.length < most) {
      const share = (next - walked) / length;
      out.push({ x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share });
      next += spacing;
    }
    walked += length;
  }
  return out;
}

/**
 * Lays drops at points.
 *
 * @param {object} token Roll20 graphic.
 * @param {{x: number, y: number}[]} points Where.
 * @param {string} [colour] Colour; the token's own when left out.
 * @param {number} [group] Group number, for undo.
 * @returns {object[]} The graphics made.
 */
function dropsAt(token, points, colour, group = newGroup()) {
  const at = footprint(token);
  const size = Math.max(at.width * TRAIL_SIZE, 12);
  const wobble = Math.max(1, Math.round(size / 2));
  const made = [];
  for (const p of points) {
    const g = layDecal({
      kind: KIND.TRAIL,
      pageId: at.pageId,
      x: p.x + roll(wobble + 1) - 1 - wobble / 2,
      y: p.y + roll(wobble + 1) - 1 - wobble / 2,
      size,
      colour: colour || colourFor(token),
      group,
    });
    if (g) {
      made.push(g);
    }
  }
  return made;
}

/**
 * Lays a trail along a path, by hand: a drop every `trailSpacing` cells, up
 * to `trailMax`, with no roll.
 *
 * @param {object} token Roll20 graphic.
 * @param {{x: number, y: number}[]} [points] The path; the token's last move when left out.
 * @param {object} [o] Options.
 * @param {string} [o.colour] Colour; the token's own when left out.
 * @returns {object[]} The graphics made.
 */
export function trailAlong(token, points, { colour } = {}) {
  const path = Array.isArray(points) && points.length ? points : lastPath(token);
  const clean = path.filter(
    (p) => p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y))
  );
  if (!clean.length) {
    return [];
  }
  const settings = getSettings();
  const spacing = settings.trailSpacing * cellSize(getObj('page', toText(token.get('_pageid'))));
  const spots =
    clean.length === 1 || pathLength(clean) < spacing / 2
      ? [clean.at(-1)]
      : pointsAlong(clean, spacing / 2, spacing, settings.trailMax);
  return dropsAt(token, spots, colour);
}

/**
 * Judges a token whose hit points changed: a pool when it dropped to 0, a
 * spatter when it was hit inside a blood level.
 *
 * @param {object} token Roll20 graphic.
 * @param {number|null} [prevHp] Hit points before; when left out, the value last seen.
 * @param {object} [o] Options.
 * @param {number} [o.now] Hit points now, when the bar may not show them yet.
 * @returns {object[]} The graphics made.
 */
export function judgeHp(token, prevHp, { now } = {}) {
  if (!isToken(token)) {
    return [];
  }
  const { value: read, max } = readHp(token);
  const value = now ?? read;
  const before = seen.get(token.id);
  seen.set(token.id, value);
  if (value === null || max === null || before === value) {
    return [];
  }
  const prev = prevHp === undefined ? (before ?? null) : prevHp;
  if (prev === null || value >= prev || !mayBleed(token)) {
    return [];
  }
  const settings = getSettings();
  if (value <= 0) {
    // Once per fall. With "pool on dead", DeathTracker says when.
    const ours = settings.poolOn === 'zero' || !deathTrackerInstalled();
    if (prev > 0 && settings.pool && ours) {
      const pool = poolAt(token);
      return pool ? [pool] : [];
    }
    return [];
  }
  const name = levelFor((value / max) * 100);
  if (!name || !settings.spatter) {
    return [];
  }
  const amount = getState().amounts[name];
  if (!chance(amount.hit)) {
    return [];
  }
  // Inside the level's size, a bigger hit makes a bigger spatter.
  const share = clamp((prev - value) / max, 0, 1);
  return spatterAt(token, {
    count: rollBetween(amount.min, amount.max),
    size: amount.size * (HIT_SIZE_MIN + (HIT_SIZE_MAX - HIT_SIZE_MIN) * share),
  });
}

/**
 * Judges a token that moved: drops along its path when it is inside a blood
 * level. The distance since its last drop is carried from move to move, since
 * arrow keys report one cell at a time.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} prev Previous attributes from the change event.
 * @returns {object[]} The graphics made.
 */
export function judgeMove(token, prev) {
  if (!isToken(token) || !prev || !getSettings().trail || !mayBleed(token)) {
    return [];
  }
  const { value, max } = readHp(token);
  if (value === null || max === null || value <= 0) {
    return [];
  }
  const name = levelFor((value / max) * 100);
  if (!name) {
    return [];
  }
  const settings = getSettings();
  const amount = getState().amounts[name];
  const cell = cellSize(getObj('page', toText(token.get('_pageid'))));
  // Heavy bleeding leaves its drops closer together.
  const spacing = settings.trailSpacing * cell * (name === 'heavy' ? 0.5 : 1);
  // A move made by a person rewrites lastmove; one made by a Mod may not, and
  // then the path is from where the token was.
  const moved = toText(token.get('lastmove')) !== toText(prev.lastmove);
  const start = { x: toNumber(prev.left) ?? 0, y: toNumber(prev.top) ?? 0 };
  const at = footprint(token);
  const path = moved ? lastPath(token) : [start, { x: at.x, y: at.y }];
  const length = pathLength(path);
  if (length <= 0) {
    return [];
  }
  const before = carried.get(token.id) || 0;
  const total = Math.min(before + length, spacing * settings.trailMax);
  const time = Date.now();
  if (total < spacing || time - (trailedAt.get(token.id) ?? -Infinity) < TRAIL_COOLDOWN_MS) {
    carried.set(token.id, total);
    return [];
  }
  carried.set(token.id, 0);
  if (!chance(amount.move)) {
    return [];
  }
  trailedAt.set(token.id, time);
  const first = clamp(spacing - before, 0, length);
  return dropsAt(token, pointsAlong(path, first, spacing, settings.trailMax));
}

/**
 * Hears from DeathTracker that a token's status changed. With "pool on
 * dead", a pool is laid when the status becomes dead: for a PC that is after
 * three failed death saves. DeathTracker may already have moved the token to
 * another layer, so the layer is not tested.
 *
 * @param {{token: object, status: string, previous: string|null}} change The change.
 * @returns {object|null} The pool made.
 */
export function onDeathTrackerStatus(change) {
  const settings = getSettings();
  if (
    !change ||
    change.status !== 'dead' ||
    change.previous === 'dead' ||
    !settings.pool ||
    settings.poolOn !== 'dead' ||
    !mayBleed(change.token, true)
  ) {
    return null;
  }
  return poolAt(change.token);
}
