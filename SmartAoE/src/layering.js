// ————— LAYERING —————
// Which of an AoE's drawings and tokens lies on top. In Jumpgate a new object is not in the page's order (_zorder) when
// createObj returns. It joins a moment later, and within about 0.3 s Roll20 writes the order again with the new
// objects last, so a toFront or toBack made straight after drawing is lost. The last object made is left out of the
// order altogether, which puts it above everything. So the order is looked at again once Roll20 has finished.

import { sayLine } from './chat.js';
import { scriptName } from './constants.js';
import { getConfig } from './state.js';
import { tr } from './text.js';

/** Time between two looks at a page's order, in milliseconds: longer than Roll20 takes to write it again. */
export const CHECK_EVERY = 500;

/** Looks in a row that must find the order right before SmartAoE stops looking. */
const GOOD_LOOKS = 2;

/** The most looks after a draw, so that an order that never comes right cannot keep SmartAoE busy. */
const MAX_LOOKS = 8;

/** Whether the GM has been told, since the sandbox started, that this game has no foreground layer. */
let toldNoForeground = false;

/**
 * Whether the game runs on Jumpgate, as far as Roll20 tells a Mod. A game can say so and still be open in the Legacy
 * client, which does not show the foreground layer; nothing tells a Mod that, so the help and README do.
 *
 * @returns {boolean} True for Jumpgate.
 */
const isJumpgate = () => Campaign().get('_release') === 'jumpgate';

/**
 * The Roll20 layer to draw an AoE on: the one --aoeLayer asked for, or the AoE layer setting's. Only Jumpgate has a
 * foreground layer; elsewhere the map layer is used and the GM is told, once.
 *
 * @param {string} [asked] - Roll20 layer from --aoeLayer.
 * @returns {string} Roll20 layer.
 */
export const chooseLayer = function (asked) {
  const automatic = isJumpgate() ? 'map' : 'objects';
  const fromSetting = { auto: automatic, map: 'map', tokens: 'objects', foreground: 'foreground' };
  const layer = asked ?? fromSetting[getConfig().aoeLayer];
  if (layer !== 'foreground' || isJumpgate()) return layer;
  if (!toldNoForeground) {
    toldNoForeground = true;
    sayLine('/w gm', tr('messages.noForeground'));
  }
  return 'map';
};

/**
 * Whether an AoE's drawings share a layer with creatures, so that they can cover them.
 *
 * @param {object} link - The AoE link.
 * @returns {boolean} False on the map layer, below the creatures, and the foreground layer, above them.
 */
export const isAmongTokens = (link) => link.aoeLayer !== 'map' && link.aoeLayer !== 'foreground';

/** The looks under way: page id to { ids, looks, good, timer }. */
const watched = new Map();

/**
 * The tokens that move an AoE: its control token and, for a wall, the one at its other end.
 *
 * @param {object} link - The AoE link.
 * @returns {string[]} The tokens' ids.
 */
const controlTokensOf = (link) =>
  link.aoeType === 'wall' ? [link.originTokID, link.controlTokID] : [link.controlTokID];

/**
 * The AoEs on a page.
 *
 * @param {string} pageID - Page id.
 * @returns {object[]} Their links.
 */
const linksOn = (pageID) => state[scriptName].links.filter((link) => link.pageID === pageID);

/**
 * Brings tokens to the front, the last one highest.
 *
 * @param {string[]} ids - Token ids; those that are gone are left out.
 */
const raise = (ids) =>
  ids.forEach((id) => {
    const tok = getObj('graphic', id);
    if (tok) toFront(tok);
  });

/**
 * A page's order, bottom first.
 *
 * @param {string} pageID - Page id.
 * @returns {string[]|undefined} Object ids, or undefined when Roll20 does not give the order.
 */
const orderOf = function (pageID) {
  const order = getObj('page', pageID)?.get('_zorder');
  return order ? String(order).split(',') : undefined;
};

/**
 * Whether an object is above another. One that is not in the order yet is above everything.
 *
 * @param {string[]} order - The page's order.
 * @param {string} id - The object.
 * @param {string} otherID - The other object.
 * @returns {boolean} True when it is above.
 */
const isAbove = (order, id, otherID) => !order.includes(id) || order.indexOf(id) > order.indexOf(otherID);

/**
 * Puts an AoE's drawings where they belong: its image, and the first square of one that has not been moved yet, under
 * the caster (not on the map or foreground layer, where that would be under the art there), and any other drawing
 * Roll20 left out of the order into it.
 *
 * @param {object} link - The AoE link.
 * @param {string[]} order - The page's order.
 * @returns {boolean} True when something was moved.
 */
const placeDrawings = function (link, order) {
  const isNew = !link.boundingBox?.length;
  const place = (type, id, under) => {
    const obj = getObj(type, id);
    if (!obj) return false;
    if (under && isAmongTokens(link)) {
      if (!isAbove(order, id, link.originTokID)) return false;
      toBack(obj);
      return true;
    }
    if (order.includes(id)) return false;
    toFront(obj);
    return true;
  };
  const moved = (link.pathIDs ?? []).map((id) => place('path', id, isNew));
  if (link.imageTokID) moved.push(place('graphic', link.imageTokID, true));
  return moved.includes(true);
};

/**
 * Looks at a page's order and puts right what is wrong with it, then looks again until it stays right.
 *
 * @param {string} pageID - Page id.
 */
const look = function (pageID) {
  const watch = watched.get(pageID);
  const links = linksOn(pageID);
  const order = orderOf(pageID);
  const linked = new Set(links.flatMap(controlTokensOf));
  const ids = watch.ids.filter((id) => linked.has(id) && getObj('graphic', id));
  if (ids.length === 0) {
    watched.delete(pageID);
    return;
  }
  if (!order) {
    raise(ids);
    watched.delete(pageID);
    return;
  }
  const placed = links.map((link) => placeDrawings(link, order)).includes(true);
  const drawings = links.flatMap((link) => link.pathIDs ?? []).filter((id) => order.includes(id));
  const covered = ids.some((id) => drawings.some((drawing) => !isAbove(order, id, drawing)));
  if (placed || covered) {
    raise(ids);
    watch.good = 0;
  } else {
    watch.good += 1;
  }
  watch.looks += 1;
  if (watch.good >= GOOD_LOOKS || watch.looks >= MAX_LOOKS) {
    watched.delete(pageID);
    return;
  }
  watch.timer = setTimeout(() => look(pageID), CHECK_EVERY);
};

/**
 * Brings the control tokens of the AoEs on the redrawn AoEs' pages to the front, at once and again once Roll20 has
 * put the new drawings in the page's order. Otherwise the squares would cover the control tokens (another AoE's too)
 * and be picked up instead of them.
 *
 * @param {object[]} redrawn - The links that were just drawn; their tokens end up highest.
 * @returns {void}
 */
export const raiseControlTokens = function (redrawn) {
  new Set(redrawn.map((link) => link.pageID)).forEach((pageID) => {
    const last = new Set(redrawn.filter((link) => link.pageID === pageID).flatMap(controlTokensOf));
    const first = new Set(
      linksOn(pageID)
        .flatMap(controlTokensOf)
        .filter((id) => !last.has(id)),
    );
    const ids = [...first, ...last];
    raise(ids);
    clearTimeout(watched.get(pageID)?.timer);
    const timer = setTimeout(() => look(pageID), CHECK_EVERY);
    watched.set(pageID, { ids, looks: 0, good: 0, timer });
  });
};
