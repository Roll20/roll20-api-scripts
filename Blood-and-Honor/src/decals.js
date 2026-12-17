// Blood graphics: making them on the map layer, the record of each one, the
// cap per page, the lifetime, clearing, undo, and bringing blood back in front
// of the map image.

import { whisperWarning } from './chat.js';
import {
  CAP_ORDER,
  CELL_PX,
  DECAL_NAME,
  DECAL_NOTE_PREFIX,
  KINDS,
  LEGACY_DECAL_NOTE,
  LIFETIME_CHECK_MS,
  REMOVE_BATCH,
  REMOVE_INTERVAL_MS,
  RESURFACE_DELAY_MS,
} from './constants.js';
import { roll } from './dice.js';
import { t } from './i18n.js';
import { pickImage } from './images.js';
import { getLang, getSettings, getState } from './state.js';
import { clamp, readNotes, toNumber, toText } from './utils.js';

// Graphics waiting to be removed, and the timer working through them.
const removeQueue = [];
let removeTimer = null;
// Pages waiting for their blood to be brought forward: page ID to timer.
const resurfaceTimers = new Map();
// Pages whose map images have been given a place in the draw order this session.
const anchoredPages = new Set();
let lifetimeTimer = null;

/**
 * Returns the size of a page's grid cell in pixels.
 *
 * @param {object|null} page Roll20 page.
 * @returns {number} Pixels.
 */
export function cellSize(page) {
  const increment = toNumber(page?.get('snapping_increment'));
  return CELL_PX * (increment !== null && increment > 0 ? increment : 1);
}

/**
 * Returns the record of blood on a page (oldest first).
 *
 * @param {string} pageId Page ID.
 * @param {boolean} [create=false] Make an empty record when there is none.
 * @returns {object[]} Records.
 */
function records(pageId, create = false) {
  const decals = getState().decals;
  if (!decals[pageId] && create) {
    decals[pageId] = [];
  }
  return decals[pageId] || [];
}

/**
 * Starts a new group: the blood made by one hit or one move, which `undo`
 * removes together.
 *
 * @returns {number} Group number.
 */
export function newGroup() {
  const s = getState();
  const g = s.nextGroup;
  s.nextGroup = g >= Number.MAX_SAFE_INTEGER ? 1 : g + 1;
  return g;
}

/**
 * Tells the GM, once, that no blood can be made because every image is
 * switched off.
 *
 * @returns {void}
 */
function warnNoImages() {
  const notices = getState().notices;
  if (!notices.noImages) {
    notices.noImages = true;
    whisperWarning(null, t('messages.noImages', getLang()));
  }
}

/**
 * Makes one blood graphic on the map layer, in front of the map image.
 *
 * @param {object} o Options.
 * @param {string} o.kind 'spatter', 'trail' or 'pool'.
 * @param {string} o.pageId Page ID.
 * @param {number} o.x Centre, pixels from the left.
 * @param {number} o.y Centre, pixels from the top.
 * @param {number} o.size Width and height in pixels.
 * @param {string} o.colour Colour name or #rrggbb.
 * @param {number} o.group Group number, for undo.
 * @returns {object|null} The graphic, or null when it could not be made.
 */
export function layDecal({ kind, pageId, x, y, size, colour, group }) {
  const page = getObj('page', pageId);
  if (!page || !KINDS.includes(kind)) {
    return null;
  }
  const image = pickImage(kind, colour, roll);
  if (!image) {
    warnNoImages();
    return null;
  }
  const side = Math.max(8, Math.round(size));
  const half = side / 2;
  const pageWidth = (toNumber(page.get('width')) ?? 25) * CELL_PX;
  const pageHeight = (toNumber(page.get('height')) ?? 25) * CELL_PX;
  try {
    anchorMapImages(pageId);
  } catch (e) {
    // Never let the draw order stop blood being laid.
    log(`BloodAndHonor: could not place the map images: ${e?.message || e}`);
  }
  const graphic = createObj('graphic', {
    _subtype: 'token',
    _pageid: pageId,
    layer: 'map',
    imgsrc: image.imgsrc,
    left: clamp(Math.round(x), half, Math.max(half, pageWidth - half)),
    top: clamp(Math.round(y), half, Math.max(half, pageHeight - half)),
    width: side,
    height: side,
    rotation: roll(360) - 1,
    name: DECAL_NAME,
    gmnotes: `${DECAL_NOTE_PREFIX}${kind}`,
    tint_color: image.tint,
    controlledby: '',
    isdrawing: true,
  });
  if (!graphic) {
    return null;
  }
  // A new graphic is drawn last, so it is in front already; toFront makes
  // sure of it. Blood is never sent to the back: that puts it under the map image.
  toFront(graphic);
  records(pageId, true).push({ id: graphic.id, kind, at: Date.now(), g: group });
  getState().last = { pageId, g: group };
  enforceCap(pageId);
  return graphic;
}

/**
 * Works through the removal queue, a batch at a time.
 *
 * @returns {void}
 */
function pumpRemovals() {
  removeTimer = null;
  for (const id of removeQueue.splice(0, REMOVE_BATCH)) {
    const graphic = getObj('graphic', id);
    if (graphic) {
      graphic.remove();
    }
  }
  if (removeQueue.length) {
    removeTimer = setTimeout(pumpRemovals, REMOVE_INTERVAL_MS);
  }
}

/**
 * Queues graphics for removal. The first batch goes at once.
 *
 * @param {string[]} ids Graphic IDs.
 * @returns {void}
 */
function queueRemoval(ids) {
  if (!ids.length) {
    return;
  }
  removeQueue.push(...ids);
  if (removeTimer === null) {
    pumpRemovals();
  }
}

/**
 * Forgets and removes blood on a page.
 *
 * @param {string} pageId Page ID.
 * @param {string[]} ids Graphic IDs.
 * @returns {number} How many were recorded and are being removed.
 */
function removeDecals(pageId, ids) {
  const gone = new Set(ids);
  if (!gone.size) {
    return 0;
  }
  const decals = getState().decals;
  const list = records(pageId);
  const kept = list.filter((d) => !gone.has(d.id));
  const n = list.length - kept.length;
  if (kept.length) {
    decals[pageId] = kept;
  } else {
    delete decals[pageId];
  }
  queueRemoval([...gone]);
  return n;
}

/**
 * Drops the record of a graphic that has been deleted, by us or by hand.
 *
 * @param {object} graphic Roll20 graphic.
 * @returns {void}
 */
export function forgetDecal(graphic) {
  const pageId = toText(graphic.get('_pageid'));
  const decals = getState().decals;
  const list = decals[pageId];
  if (!list) {
    return;
  }
  const kept = list.filter((d) => d.id !== graphic.id);
  if (kept.length === list.length) {
    return;
  }
  if (kept.length) {
    decals[pageId] = kept;
  } else {
    delete decals[pageId];
  }
}

/**
 * Drops everything recorded for a page that has been deleted.
 *
 * @param {string} pageId Page ID.
 * @returns {void}
 */
export function forgetPage(pageId) {
  const s = getState();
  delete s.decals[pageId];
  delete s.pages[pageId];
  if (s.last?.pageId === pageId) {
    s.last = null;
  }
}

/**
 * Keeps a page under its cap: the oldest trail drops go first, then the
 * oldest spatters, then the oldest pools.
 *
 * @param {string} pageId Page ID.
 * @returns {number} How many were removed.
 */
export function enforceCap(pageId) {
  const over = records(pageId).length - getSettings().pageCap;
  if (over <= 0) {
    return 0;
  }
  const list = records(pageId);
  const ids = [];
  for (const kind of CAP_ORDER) {
    for (const d of list) {
      if (ids.length >= over) {
        break;
      }
      if (d.kind === kind) {
        ids.push(d.id);
      }
    }
  }
  return removeDecals(pageId, ids);
}

/**
 * Removes blood older than the lifetime setting.
 *
 * @returns {number} How many were removed.
 */
export function sweepLifetime() {
  const minutes = getSettings().lifetime;
  if (!minutes) {
    return 0;
  }
  const cutoff = Date.now() - minutes * 60000;
  let n = 0;
  for (const [pageId, list] of Object.entries(getState().decals)) {
    n += removeDecals(
      pageId,
      list.filter((d) => d.at < cutoff).map((d) => d.id)
    );
  }
  return n;
}

/**
 * Starts the once-a-minute lifetime check.
 *
 * @returns {void}
 */
export function startLifetimeTimer() {
  if (lifetimeTimer !== null) {
    return;
  }
  const tick = () => {
    try {
      sweepLifetime();
    } catch (e) {
      log(`BloodAndHonor: lifetime check failed: ${e?.stack || e}`);
    }
    lifetimeTimer = setTimeout(tick, LIFETIME_CHECK_MS);
  };
  lifetimeTimer = setTimeout(tick, LIFETIME_CHECK_MS);
}

/**
 * Says whether a graphic is blood by its GM notes: ours, or 0.8's.
 *
 * @param {object} graphic Roll20 graphic.
 * @returns {boolean} True for blood.
 */
function looksLikeBlood(graphic) {
  const notes = readNotes(graphic);
  return notes.startsWith(DECAL_NOTE_PREFIX) || notes === LEGACY_DECAL_NOTE;
}

/**
 * Removes blood.
 *
 * @param {object} [o] What to clear.
 * @param {string} [o.pageId] Clear this page.
 * @param {boolean} [o.all] Clear every page.
 * @param {string} [o.tokenId] Clear the blood around this token.
 * @param {boolean} [o.sweep] Also remove graphics that are blood by their GM notes but not in the record (after a state reset, or left by 0.8).
 * @returns {number} How many graphics are being removed.
 */
export function clearBlood({ pageId, all = false, tokenId, sweep = false } = {}) {
  const decals = getState().decals;
  if (tokenId) {
    const token = getObj('graphic', tokenId);
    if (!token) {
      return 0;
    }
    const page = toText(token.get('_pageid'));
    const x = toNumber(token.get('left')) ?? 0;
    const y = toNumber(token.get('top')) ?? 0;
    const reach =
      1.5 *
      Math.max(toNumber(token.get('width')) ?? CELL_PX, toNumber(token.get('height')) ?? CELL_PX);
    const near = (g) =>
      Math.hypot((toNumber(g.get('left')) ?? 0) - x, (toNumber(g.get('top')) ?? 0) - y) <= reach;
    const ids = records(page)
      .filter((d) => {
        const g = getObj('graphic', d.id);
        return !g || near(g);
      })
      .map((d) => d.id);
    let n = removeDecals(page, ids);
    if (sweep) {
      const extra = findObjs({ _type: 'graphic', _pageid: page })
        .filter((g) => !ids.includes(g.id) && looksLikeBlood(g) && near(g))
        .map((g) => g.id);
      queueRemoval(extra);
      n += extra.length;
    }
    return n;
  }

  let pageIds = [];
  if (all) {
    pageIds = Object.keys(decals);
  } else if (pageId) {
    pageIds = [pageId];
  }
  let n = 0;
  const taken = new Set();
  for (const id of pageIds) {
    const ids = records(id).map((d) => d.id);
    ids.forEach((i) => taken.add(i));
    n += removeDecals(id, ids);
  }
  if (sweep && (all || pageId)) {
    const filter = all ? { _type: 'graphic' } : { _type: 'graphic', _pageid: pageId };
    const extra = findObjs(filter)
      .filter((g) => !taken.has(g.id) && looksLikeBlood(g))
      .map((g) => g.id);
    queueRemoval(extra);
    n += extra.length;
  }
  if (all || getState().last?.pageId === pageId) {
    getState().last = null;
  }
  return n;
}

/**
 * Removes the blood made by the last hit or move.
 *
 * @returns {number} How many graphics are being removed.
 */
export function undoLast() {
  const s = getState();
  const last = s.last;
  if (!last) {
    return 0;
  }
  s.last = null;
  return removeDecals(
    last.pageId,
    records(last.pageId)
      .filter((d) => d.g === last.g)
      .map((d) => d.id)
  );
}

/**
 * Counts the blood recorded on a page.
 *
 * @param {string} pageId Page ID.
 * @returns {number} Count.
 */
export function countBlood(pageId) {
  return records(pageId).length;
}

/**
 * Counts the blood recorded on every page.
 *
 * @returns {{pageId: string, count: number}[]} Counts, for pages that have any.
 */
export function countAll() {
  return Object.entries(getState().decals).map(([pageId, list]) => ({
    pageId,
    count: list.length,
  }));
}

/**
 * Gives a place at the back of the draw order to map-layer graphics that have
 * none. On a page nobody has opened yet, Jumpgate leaves the map image out of
 * the page's draw order and then draws it over everything that is in it, so
 * blood laid there (by a command, or after damage from another Mod) could not
 * be seen, and bringing the blood forward did not help. Graphics that already
 * have a place are left where they are.
 *
 * @param {string} pageId Page ID.
 * @param {boolean} [again=false] Look again even if the page was done this session.
 * @returns {number} How many map graphics were given a place.
 */
export function anchorMapImages(pageId, again = false) {
  if (anchoredPages.has(pageId) && !again) {
    return 0;
  }
  const page = getObj('page', pageId);
  if (!page) {
    return 0;
  }
  anchoredPages.add(pageId);
  const order = new Set(toText(page.get('_zorder')).split(',').filter(Boolean));
  const ours = new Set(records(pageId).map((d) => d.id));
  const unplaced = findObjs({ _type: 'graphic', _pageid: pageId, layer: 'map' }).filter(
    (g) => !order.has(g.id) && !ours.has(g.id)
  );
  // The last one sent to the back ends up lowest, so go through them backwards
  // to keep the order they were found in.
  for (const g of unplaced.reverse()) {
    toBack(g);
  }
  return unplaced.length;
}

/**
 * Brings blood back in front of the map image. Jumpgate can add the map
 * image to a page's draw order after blood was made (when a client first
 * opens the page), which hides the blood under it. Any of our blood that sits
 * behind a map-layer graphic that is not ours is brought to the front again,
 * oldest first so newer blood stays on top.
 *
 * @param {string} pageId Page ID.
 * @param {boolean} [force=false] Bring all blood forward whatever the order says.
 * @returns {number} How many graphics were brought forward.
 */
export function resurface(pageId, force = false) {
  const page = getObj('page', pageId);
  const list = records(pageId);
  if (!page || !list.length) {
    return 0;
  }
  anchorMapImages(pageId, force);
  const order = toText(page.get('_zorder')).split(',').filter(Boolean);
  const ours = new Set(list.map((d) => d.id));
  const position = new Map();
  let lastForeign = -1;
  order.forEach((id, i) => {
    position.set(id, i);
    if (!ours.has(id)) {
      // IDs of removed graphics can linger in the order; they find nothing.
      const g = getObj('graphic', id);
      if (g?.get('layer') === 'map') {
        lastForeign = i;
      }
    }
  });
  if (lastForeign < 0 && !force) {
    return 0;
  }
  let n = 0;
  for (const d of list) {
    if (force || (position.get(d.id) ?? -1) < lastForeign) {
      const g = getObj('graphic', d.id);
      if (g) {
        toFront(g);
        n += 1;
      }
    }
  }
  return n;
}

/**
 * Brings a page's blood forward shortly, once however many changes arrive.
 *
 * @param {string} pageId Page ID.
 * @returns {void}
 */
export function scheduleResurface(pageId) {
  if (resurfaceTimers.has(pageId) || !records(pageId).length) {
    return;
  }
  resurfaceTimers.set(
    pageId,
    setTimeout(() => {
      resurfaceTimers.delete(pageId);
      try {
        resurface(pageId);
      } catch (e) {
        log(`BloodAndHonor: could not bring blood forward: ${e?.stack || e}`);
      }
    }, RESURFACE_DELAY_MS)
  );
}
