// Named hexes, hidden places and hidden location tokens or pins.
//
// A hex can carry:
//  - a name, shown to the GM as a label on the GM layer;
//  - a place reticle: a target drawn on the GM layer over a hidden place. It
//    stays (greyed) after the place is found, so the GM can see where it was;
//  - an icon: a token hidden on the GM layer, or a map pin hidden from the
//    players. A token covering several hexes is an area location: the hexes
//    around its centre hex link to it, and revealing any of them reveals them all.
// Names and icons are announced when the hex is revealed, and the icon is
// shown again.

import {
  ICON_RETURN_LAYERS,
  LABEL_FONT_FAMILY,
  LABEL_FONT_SIZE,
  LAYER_GM,
  LAYER_TOKEN,
  LOCATION_MARKER,
  MAX_NAME_LENGTH,
  OBJECT_GRAPHIC,
  OBJECT_PIN,
  PIN_VISIBLE_ALL,
  RETICLE_COLOR,
  RETICLE_FOUND_COLOR,
  RETICLE_INNER,
  RETICLE_POINTS,
  RETICLE_SIZE,
} from './constants.js';
import { hexesUnderToken, hexKey, hexToPixel, pixelToHex } from './grid.js';
import { createReticlePath, getPathObject, safeRemove, setPathStyle } from './paths.js';
import {
  getConfig,
  getFoundPlaces,
  getHex,
  getPageHexes,
  getPendingLocations,
  setPendingLocation,
} from './state.js';
import { tokenHasMarker, toText } from './utils.js';

// ---------------------------------------------------------------------------
// Location objects: tokens and pins
// ---------------------------------------------------------------------------

/**
 * Returns true when a Roll20 object is a map pin.
 *
 * @param {object} obj Roll20 object.
 * @returns {boolean} True for a pin.
 */
export function isPin(obj) {
  return obj?.get('_type') === OBJECT_PIN;
}

/**
 * Returns the page position of a token or pin.
 *
 * @param {object} obj Roll20 graphic or pin.
 * @returns {number[]} [x, y] in page pixels.
 */
export function objectCentre(obj) {
  return isPin(obj)
    ? [Number(obj.get('x')), Number(obj.get('y'))]
    : [Number(obj.get('left')), Number(obj.get('top'))];
}

/**
 * Returns the cell under a token's or pin's centre.
 *
 * @param {object} ctx Page context.
 * @param {object} obj Roll20 graphic or pin.
 * @returns {number[]} [row, col].
 */
export function cellOf(ctx, obj) {
  const [x, y] = objectCentre(obj);
  return pixelToHex(ctx.grid, x, y);
}

/**
 * Returns a location token or pin by ID.
 *
 * @param {string} id Object ID.
 * @returns {object|null} Roll20 graphic or pin.
 */
function getLocationObject(id) {
  return getObj(OBJECT_GRAPHIC, id) || getObj(OBJECT_PIN, id) || null;
}

/**
 * Returns the token or pin attached to a hex as its icon, if it still exists.
 *
 * @param {object} hex Hex record.
 * @returns {object|null} Roll20 graphic or pin.
 */
export function getHexIcon(hex) {
  if (!hex.iconId) {
    return null;
  }
  return getObj(hex.iconType === OBJECT_PIN ? OBJECT_PIN : OBJECT_GRAPHIC, hex.iconId) || null;
}

/**
 * Returns true when a location is hidden from the players: a token on the GM
 * layer, or a pin only the GM sees.
 *
 * @param {object} icon Roll20 graphic or pin.
 * @returns {boolean} True when hidden.
 */
export function isIconHidden(icon) {
  return isPin(icon) ? !toText(icon.get('visibleTo')) : icon.get('layer') === LAYER_GM;
}

/**
 * Returns the name announced when a hex is discovered: the icon's name (a
 * pin's title), or the hex's own name.
 *
 * @param {object} hex Hex record.
 * @returns {string} Discovery name (empty when the hex is unnamed).
 */
export function getDiscoveryName(hex) {
  const icon = getHexIcon(hex);
  if (!icon) {
    return toText(hex.name);
  }
  const iconName = toText(icon.get(isPin(icon) ? 'title' : 'name'));
  return iconName || toText(hex.name);
}

// ---------------------------------------------------------------------------
// Name labels
// ---------------------------------------------------------------------------

/**
 * Removes a hex's GM-layer name label.
 *
 * @param {object} hex Hex record.
 * @returns {void}
 */
export function removeLabel(hex) {
  if (hex.nameId) {
    getObj('text', hex.nameId)?.remove();
    delete hex.nameId;
  }
}

/**
 * Gives a name label a font Jumpgate can draw. A text created through the API
 * without one gets the font "unset", and Jumpgate stops drawing the whole
 * tabletop ("Something Went Wrong") when it meets it. Labels made by 2.0.0 and
 * 2.0.1 have that font.
 *
 * @param {object} text Roll20 text object.
 * @returns {boolean} Whether the font was changed.
 */
export function repairLabelFont(text) {
  const font = toText(text.get('font_family'));
  if (font && font !== 'unset') {
    return false;
  }
  text.set('font_family', LABEL_FONT_FAMILY);
  return true;
}

/**
 * Repairs the font of every name label Hexploration knows about.
 *
 * @param {string[]} pageIds Pages with hexes.
 * @returns {number} Number of labels repaired.
 */
export function repairLabelFonts(pageIds) {
  let count = 0;
  for (const pageId of pageIds) {
    const labelIds = [
      ...getPageHexes(pageId).map((hex) => hex.nameId),
      ...Object.values(getFoundPlaces(pageId)).map((place) => place.labelId),
    ];
    for (const id of labelIds) {
      const text = id ? getObj('text', id) : null;
      if (text && repairLabelFont(text)) {
        count++;
      }
    }
  }
  return count;
}

/**
 * Sets or clears a hex's name and redraws its GM-layer label. Clearing the
 * name also removes the hex's place reticle.
 *
 * @param {object} ctx Page context.
 * @param {object} hex Hex record.
 * @param {string} name New name (empty to clear).
 * @returns {void}
 */
export function setHexName(ctx, hex, name) {
  removeLabel(hex);
  const clean = toText(name).slice(0, MAX_NAME_LENGTH);
  if (!clean) {
    delete hex.name;
    removeReticle(hex);
    return;
  }
  hex.name = clean;
  const [x, y] = hexToPixel(ctx.grid, hex.row, hex.col);
  const label = createObj('text', {
    _pageid: ctx.pageId,
    layer: LAYER_GM,
    left: x,
    top: y,
    text: clean,
    color: getConfig().labelColor,
    font_family: LABEL_FONT_FAMILY,
    font_size: LABEL_FONT_SIZE,
  });
  if (label) {
    hex.nameId = label.get('_id');
  }
}

// ---------------------------------------------------------------------------
// Place reticles
// ---------------------------------------------------------------------------

/**
 * Returns the outline of a place reticle: a ring with four ticks pointing in
 * towards the centre, leaving the middle clear for the name label.
 *
 * @param {number} cx Centre x.
 * @param {number} cy Centre y.
 * @param {number} radius Ring radius.
 * @returns {number[][]} Closed outline as [x, y] points.
 */
export function reticlePoints(cx, cy, radius) {
  const points = [];
  const quarter = RETICLE_POINTS / 4;
  for (let i = 0; i < RETICLE_POINTS; i++) {
    const angle = (2 * Math.PI * i) / RETICLE_POINTS;
    const onRing = [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
    points.push(onRing);
    if (i % quarter === 0) {
      const inner = radius * RETICLE_INNER;
      points.push([cx + inner * Math.cos(angle), cy + inner * Math.sin(angle)], onRing);
    }
  }
  return points;
}

/**
 * Draws a hex's place reticle on the GM layer, unless it already has one.
 *
 * @param {object} ctx Page context.
 * @param {object} hex Hex record.
 * @returns {boolean} True when a reticle was drawn.
 */
function drawReticle(ctx, hex) {
  if (hex.reticleId && getPathObject(hex.reticleId)) {
    return false;
  }
  const [x, y] = hexToPixel(ctx.grid, hex.row, hex.col);
  const radius = (Math.min(ctx.grid.colStep, ctx.grid.rowStep) * RETICLE_SIZE) / 2;
  const reticle = createReticlePath(ctx.pageId, reticlePoints(x, y, radius), RETICLE_COLOR);
  if (!reticle) {
    return false;
  }
  hex.reticleId = reticle.get('_id');
  return true;
}

/**
 * Removes a hex's place reticle, if it has one.
 *
 * @param {object} hex Hex record.
 * @returns {void}
 */
export function removeReticle(hex) {
  if (hex.reticleId) {
    safeRemove(getPathObject(hex.reticleId));
    delete hex.reticleId;
  }
}

/**
 * Makes a hex a hidden place: names it and draws a reticle on the GM layer.
 * An empty name removes the place (and the name).
 *
 * @param {object} ctx Page context.
 * @param {object} hex Hex record.
 * @param {string} name Place name (empty to remove).
 * @returns {void}
 */
export function setHexPlace(ctx, hex, name) {
  setHexName(ctx, hex, name);
  if (hex.name) {
    drawReticle(ctx, hex);
  }
}

/**
 * Keeps a hex's place for the GM once the hex is revealed: the reticle turns
 * grey and it and the name label stay on the GM layer. Call before the hex is
 * removed (removing a hex removes its label).
 *
 * @param {string} pageId Page ID.
 * @param {string} key "row,col" key.
 * @param {object} hex Hex record.
 * @returns {boolean} True when the hex was a place.
 */
export function keepFoundPlace(pageId, key, hex) {
  const reticle = hex.reticleId ? getPathObject(hex.reticleId) : null;
  if (!reticle) {
    delete hex.reticleId;
    return false;
  }
  setPathStyle(reticle, { stroke: RETICLE_FOUND_COLOR });
  const place = { reticleId: hex.reticleId };
  if (hex.nameId) {
    place.labelId = hex.nameId;
    getObj('text', hex.nameId)?.set('color', RETICLE_FOUND_COLOR);
  }
  if (hex.name) {
    place.name = hex.name;
  }
  getFoundPlaces(pageId, true)[key] = place;
  delete hex.reticleId;
  delete hex.nameId;
  return true;
}

/**
 * Removes found places (reticle and label) from a page.
 *
 * @param {string} pageId Page ID.
 * @param {string[]|null} [keys] Cells to clear; null for every found place.
 * @returns {number} Number removed.
 */
export function removeFoundPlaces(pageId, keys = null) {
  const places = getFoundPlaces(pageId);
  let count = 0;
  for (const key of keys || Object.keys(places)) {
    const place = places[key];
    if (!place) {
      continue;
    }
    safeRemove(getPathObject(place.reticleId));
    if (place.labelId) {
      safeRemove(getObj('text', place.labelId));
    }
    delete places[key];
    count++;
  }
  return count;
}

// ---------------------------------------------------------------------------
// Icons and areas
// ---------------------------------------------------------------------------

/**
 * Attaches a token or pin to a hex as its hidden icon. A token goes to the GM
 * layer; a pin is made visible to the GM only.
 *
 * @param {object} hex Hex record.
 * @param {object} obj Roll20 graphic or pin.
 * @returns {void}
 */
export function attachIcon(hex, obj) {
  hex.iconId = obj.get('_id');
  delete hex.iconType;
  delete hex.iconLayer;
  delete hex.iconVisibleTo;
  if (isPin(obj)) {
    hex.iconType = OBJECT_PIN;
    // A pin the players could not see is shown to everyone when found.
    const visibleTo = toText(obj.get('visibleTo'));
    if (visibleTo) {
      hex.iconVisibleTo = visibleTo;
    }
    obj.set('visibleTo', '');
  } else {
    // Remember a layer other than the token layer (such as the map layer), so
    // the token goes back there when it is found. A token already on the GM
    // layer (a v1 white-tower location) comes out on the token layer.
    const previousLayer = obj.get('layer');
    if (ICON_RETURN_LAYERS.includes(previousLayer) && previousLayer !== LAYER_TOKEN) {
      hex.iconLayer = previousLayer;
    }
    obj.set('layer', LAYER_GM);
  }
  setPendingLocation(hex.iconId, null);
}

/**
 * Returns the layer a hex's token icon goes back to when it is shown.
 *
 * @param {object} hex Hex record.
 * @returns {string} Roll20 layer.
 */
export function iconReturnLayer(hex) {
  return hex.iconLayer || LAYER_TOKEN;
}

/**
 * Shows a hex's icon again: a token returns to its layer, a pin gets its
 * visibility back.
 *
 * @param {object} hex Hex record.
 * @param {object} icon Roll20 graphic or pin.
 * @param {boolean} [found=false] The location was discovered: show the token's name too.
 * @returns {void}
 */
export function showIcon(hex, icon, found = false) {
  if (isPin(icon)) {
    icon.set('visibleTo', hex.iconVisibleTo || PIN_VISIBLE_ALL);
  } else if (found) {
    icon.set({ layer: iconReturnLayer(hex), showname: true });
  } else {
    icon.set('layer', iconReturnLayer(hex));
  }
}

/**
 * Links the hexes an area location token covers to the hex at its centre, so
 * revealing any of them reveals them all. Hexes that already belong to another
 * location are left alone. Pins are points and have no area.
 *
 * @param {object} ctx Page context.
 * @param {object} hex Centre hex record (holding the icon).
 * @param {object} obj Roll20 graphic or pin.
 * @returns {number} Number of hexes linked.
 */
export function linkArea(ctx, hex, obj) {
  if (isPin(obj)) {
    return 0;
  }
  const primaryKey = hexKey(hex.row, hex.col);
  const members = hexesUnderToken(
    ctx.grid,
    Number(obj.get('left')),
    Number(obj.get('top')),
    Number(obj.get('width')) || 0,
    Number(obj.get('height')) || 0
  )
    .map(([r, c]) => hexKey(r, c))
    .filter((key) => {
      const member = key === primaryKey ? null : getHex(ctx.pageId, key);
      return member && !member.iconId && !member.areaKey;
    });
  for (const key of members) {
    getHex(ctx.pageId, key).areaKey = primaryKey;
  }
  if (members.length > 0) {
    hex.area = members;
  } else {
    delete hex.area;
  }
  return members.length;
}

/**
 * Unlinks an area location's hexes from its centre hex.
 *
 * @param {string} pageId Page ID.
 * @param {object} hex Centre hex record.
 * @returns {void}
 */
export function unlinkArea(pageId, hex) {
  const primaryKey = hexKey(hex.row, hex.col);
  for (const key of hex.area || []) {
    const member = getHex(pageId, key);
    if (member?.areaKey === primaryKey) {
      delete member.areaKey;
    }
  }
  delete hex.area;
}

/**
 * Returns the key of the centre hex an area hex belongs to, when that hex
 * still holds a location. A stale link is removed.
 *
 * @param {string} pageId Page ID.
 * @param {object} hex Hex record.
 * @returns {string|null} Centre hex key.
 */
export function areaCentreKey(pageId, hex) {
  if (!hex.areaKey) {
    return null;
  }
  const primary = getHex(pageId, hex.areaKey);
  if (primary?.iconId && primary.area?.includes(hexKey(hex.row, hex.col))) {
    return hex.areaKey;
  }
  delete hex.areaKey;
  return null;
}

/**
 * Points a page's area links at the cells its hexes are filed under after a
 * rescan. Links to hexes that are gone are removed.
 *
 * @param {string} pageId Page ID.
 * @param {Map<string, string>} newKeys Old hex key to new hex key, for every hex kept.
 * @returns {void}
 */
export function moveAreaLinks(pageId, newKeys) {
  for (const hex of getPageHexes(pageId)) {
    if (newKeys.has(hex.areaKey)) {
      hex.areaKey = newKeys.get(hex.areaKey);
    } else {
      delete hex.areaKey;
    }
    if (hex.area) {
      hex.area = hex.area.filter((key) => newKeys.has(key)).map((key) => newKeys.get(key));
    }
  }
}

/**
 * Removes area links that no longer hold: hexes linked to a centre hex that
 * has gone or lost its location, and centre hexes listing hexes that are gone.
 *
 * @param {string} pageId Page ID.
 * @returns {void}
 */
export function checkAreaLinks(pageId) {
  for (const hex of getPageHexes(pageId)) {
    if (hex.area) {
      const primaryKey = hexKey(hex.row, hex.col);
      hex.area = hex.area.filter((key) => getHex(pageId, key)?.areaKey === primaryKey);
      if (hex.area.length === 0 || !hex.iconId) {
        unlinkArea(pageId, hex);
      }
    }
  }
  for (const hex of getPageHexes(pageId)) {
    areaCentreKey(pageId, hex);
  }
}

/**
 * Detaches a hex's icon and shows it again where it came from.
 *
 * @param {string} pageId Page ID.
 * @param {object} hex Hex record.
 * @param {boolean} [show=true] Show the icon again.
 * @returns {void}
 */
export function detachIcon(pageId, hex, show = true) {
  const icon = getHexIcon(hex);
  if (icon && show) {
    showIcon(hex, icon);
  }
  unlinkArea(pageId, hex);
  delete hex.iconId;
  delete hex.iconType;
  delete hex.iconLayer;
  delete hex.iconVisibleTo;
}

/**
 * Returns the hex records on a page keyed by the ID of their icon.
 *
 * @param {string} pageId Page ID.
 * @returns {Map<string, object>} Map of icon ID to hex record.
 */
function hexesByIcon(pageId) {
  const map = new Map();
  for (const hex of getPageHexes(pageId)) {
    if (hex.iconId) {
      map.set(hex.iconId, hex);
    }
  }
  return map;
}

/**
 * Returns location tokens and pins waiting for a hex on a page, keyed by hex
 * cell: those marked with `mark`, plus (as in v1) tokens with the white-tower
 * status marker. Objects already attached to a hex are ignored.
 *
 * @param {object} ctx Page context.
 * @returns {Map<string, object>} Map of "row,col" to Roll20 graphic or pin.
 */
export function findLocationTokens(ctx) {
  const attached = hexesByIcon(ctx.pageId);
  const found = new Map();
  const consider = (obj) => {
    if (!obj || attached.has(obj.get('_id'))) {
      return;
    }
    const [row, col] = cellOf(ctx, obj);
    found.set(hexKey(row, col), obj);
  };

  for (const id of getPendingLocations(ctx.pageId)) {
    const obj = getLocationObject(id);
    if (obj) {
      consider(obj);
    } else {
      setPendingLocation(id, null);
    }
  }
  for (const token of findObjs({ _type: OBJECT_GRAPHIC, _pageid: ctx.pageId })) {
    if (tokenHasMarker(token, LOCATION_MARKER)) {
      consider(token);
    }
  }
  return found;
}

/**
 * Marks tokens and pins as hidden locations. One already under a hex is
 * attached immediately; otherwise it waits for the next fill that covers it.
 *
 * @param {object} ctx Page context.
 * @param {object[]} objects Roll20 graphics and pins.
 * @returns {{attached: number, pending: number}} Counts.
 */
export function markLocations(ctx, objects) {
  const attached = hexesByIcon(ctx.pageId);
  let attachedCount = 0;
  let pendingCount = 0;
  for (const obj of objects) {
    if (attached.has(obj.get('_id'))) {
      continue;
    }
    const [row, col] = cellOf(ctx, obj);
    const hex = getHex(ctx.pageId, hexKey(row, col));
    if (hex && !hex.iconId) {
      attachIcon(hex, obj);
      linkArea(ctx, hex, obj);
      attachedCount++;
    } else {
      setPendingLocation(obj.get('_id'), ctx.pageId);
      pendingCount++;
    }
  }
  return { attached: attachedCount, pending: pendingCount };
}

/**
 * Stops tokens and pins being hidden locations. Attached ones are shown again.
 *
 * @param {object} ctx Page context.
 * @param {object[]} objects Roll20 graphics and pins.
 * @returns {number} Number unmarked.
 */
export function unmarkLocations(ctx, objects) {
  const attached = hexesByIcon(ctx.pageId);
  const pending = new Set(getPendingLocations(ctx.pageId));
  let count = 0;
  for (const obj of objects) {
    const id = obj.get('_id');
    const hex = attached.get(id);
    if (hex) {
      detachIcon(ctx.pageId, hex);
      count++;
    } else if (pending.has(id)) {
      setPendingLocation(id, null);
      count++;
    }
  }
  return count;
}
