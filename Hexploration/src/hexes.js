// Creating, removing and maintaining hexes on a page: fill, inverse fill,
// conceal, reset, rescan, calibrate and undo.

import {
  BATCH_SIZE,
  LAYER_GM,
  LAYER_TOKEN,
  LOCATION_MARKER,
  MAX_FILL_HEXES,
  RESCAN_CENTRE_TOLERANCE,
  RESCAN_LABEL_TOLERANCE,
} from './constants.js';
import { buildPageGrid } from './context.js';
import {
  calibrateGrid,
  hexCorners,
  hexesCoveringPage,
  hexesInBox,
  hexKey,
  hexToPixel,
  parseHexKey,
  pixelToHex,
} from './grid.js';
import {
  attachIcon,
  checkAreaLinks,
  detachIcon,
  findLocationTokens,
  getHexIcon,
  isIconHidden,
  isPin,
  linkArea,
  moveAreaLinks,
  removeFoundPlaces,
  removeLabel,
  removeReticle,
  repairLabelFont,
} from './locations.js';
import {
  createHexPath,
  getPagePaths,
  getPathObject,
  getPathRings,
  readPathProps,
  recreatePath,
  safeRemove,
  setPathStyle,
} from './paths.js';
import { boundingBox, distinctVertices, pointInShape, ringCentre } from './polygon.js';
import {
  deleteHexRecord,
  deletePageData,
  getConfig,
  getFoundPlaces,
  getPageIds,
  getHex,
  getHexByPathId,
  getLastFill,
  getPageData,
  getPageHexes,
  getPendingLocations,
  putHex,
  setCalibration,
  setLastFill,
  setPendingLocation,
} from './state.js';
import { runInBatches, tokenHasMarker } from './utils.js';

/**
 * Returns the hex style from the current config.
 *
 * @returns {{fill: string, stroke: string, strokeWidth: number, maxDistance: number|null}} Style.
 */
export function currentStyle() {
  const config = getConfig();
  return {
    fill: config.fillColor,
    stroke: config.strokeColor,
    strokeWidth: config.strokeWidth,
    maxDistance: config.maxDistance,
  };
}

/**
 * Draws one hex and stores its record.
 *
 * @param {object} ctx Page context.
 * @param {number} row Hex row.
 * @param {number} col Hex column.
 * @param {object} style Hex style.
 * @param {object} [extra] Extra record fields (name, iconId…).
 * @returns {{hex: object, fellBack: boolean}|null} New record, or null on failure.
 */
export function drawHex(ctx, row, col, style, extra = {}) {
  const created = createHexPath(ctx.pageId, hexCorners(ctx.grid, row, col), style);
  if (!created) {
    return null;
  }
  const hex = { id: created.obj.get('_id'), type: created.obj.get('_type'), row, col, ...extra };
  if (Number.isInteger(style.maxDistance)) {
    hex.maxDistance = style.maxDistance;
  }
  putHex(ctx.pageId, hex);
  return { hex, fellBack: created.fellBack };
}

/**
 * Removes a hex: its record, its path, its name label and its place reticle.
 * Its icon is shown again when `show` is true, otherwise left hidden.
 *
 * @param {string} pageId Page ID.
 * @param {string} key "row,col" key.
 * @param {boolean} [show=false] Show the icon again where it came from.
 * @returns {object|null} The removed record.
 */
export function removeHex(pageId, key, show = false) {
  const hex = deleteHexRecord(pageId, key);
  if (!hex) {
    return null;
  }
  removeLabel(hex);
  removeReticle(hex);
  if (show) {
    detachIcon(pageId, hex);
  }
  safeRemove(getPathObject(hex.id, hex.type));
  return hex;
}

/**
 * Forgets a hex whose path is gone, and clears up after it: its name label
 * and place reticle are removed, and its location comes out of hiding. A
 * reticle or location another hex uses is left alone, and so is a location
 * the GM has already shown or moved to another layer.
 *
 * @param {string} pageId Page ID.
 * @param {string} key "row,col" key.
 * @returns {void}
 */
export function forgetHex(pageId, key) {
  const hex = deleteHexRecord(pageId, key);
  if (!hex) {
    return;
  }
  const others = getPageHexes(pageId);
  removeLabel(hex);
  if (!others.some((other) => other.reticleId === hex.reticleId)) {
    removeReticle(hex);
  }
  const icon = getHexIcon(hex);
  const inUse = others.some((other) => other.iconId === hex.iconId);
  detachIcon(pageId, hex, !!icon && isIconHidden(icon) && !inUse);
}

/**
 * Returns the cells whose centres lie inside any of the given paths.
 *
 * @param {object} ctx Page context.
 * @param {object[]} paths Roll20 path objects on the page.
 * @returns {number[][]} Array of [row, col], without duplicates.
 */
export function cellsInPaths(ctx, paths) {
  const seen = new Set();
  const cells = [];
  for (const path of paths) {
    const rings = getPathRings(path);
    if (rings.length === 0) {
      continue;
    }
    const box = boundingBox(rings.flat());
    for (const [row, col] of hexesInBox(ctx.grid, box)) {
      const key = hexKey(row, col);
      if (!seen.has(key) && pointInShape(hexToPixel(ctx.grid, row, col), rings)) {
        seen.add(key);
        cells.push([row, col]);
      }
    }
  }
  return cells;
}

/**
 * Returns every cell on the page except those inside the given paths.
 *
 * @param {object} ctx Page context.
 * @param {object[]} paths Roll20 path objects to leave uncovered.
 * @returns {number[][]} Array of [row, col].
 */
export function cellsOutsidePaths(ctx, paths) {
  const omit = new Set(cellsInPaths(ctx, paths).map(([r, c]) => hexKey(r, c)));
  const width = Number(ctx.page.get('width')) * 70;
  const height = Number(ctx.page.get('height')) * 70;
  return hexesCoveringPage(ctx.grid, width, height).filter(([r, c]) => !omit.has(hexKey(r, c)));
}

/**
 * Records what undo needs to show a location token or pin again.
 *
 * @param {string} pageId Page ID.
 * @param {object} obj Roll20 graphic or pin about to be hidden.
 * @returns {object} Undo entry.
 */
function iconUndoRecord(pageId, obj) {
  const id = obj.get('_id');
  const pending = getPendingLocations(pageId).includes(id);
  return isPin(obj)
    ? { id, type: 'pin', visibleTo: obj.get('visibleTo') ?? '', pending }
    : { id, layer: obj.get('layer'), pending };
}

/**
 * Covers cells with hexes. Existing hexes are restyled rather than replaced,
 * so their names and icons are kept. Location tokens in a covered cell are
 * attached as icons. Work is batched; `onDone` receives a summary.
 *
 * @param {object} ctx Page context.
 * @param {number[][]} cells Cells to cover.
 * @param {object} options Fill options.
 * @param {object[]} [options.paths] Drawn shapes to use up, once the fill can start.
 * @param {string} options.kind Fill kind for undo ('fill', 'fillInverse', 'conceal').
 * @param {(summary: object) => void} options.onDone Completion callback.
 * @returns {{started: boolean, reason?: string}} Whether the fill started.
 */
export function fillCells(ctx, cells, { paths = [], kind, onDone }) {
  if (cells.length > MAX_FILL_HEXES) {
    return { started: false, reason: 'tooMany' };
  }

  const style = currentStyle();
  const locations = findLocationTokens(ctx);
  const record = {
    pageId: ctx.pageId,
    kind,
    time: Date.now(),
    created: [],
    restyled: [],
    icons: [],
    sources: consumeSourcePaths(paths),
  };
  const summary = { created: 0, restyled: 0, icons: 0, failed: 0, fellBack: false };
  // Area locations are linked once every hex of the fill exists.
  const attached = [];

  runInBatches(
    cells,
    BATCH_SIZE,
    ([row, col]) => {
      const key = hexKey(row, col);
      let hex = getHex(ctx.pageId, key);
      const existingPath = hex ? getPathObject(hex.id, hex.type) : null;

      if (hex && existingPath) {
        record.restyled.push({
          key,
          id: hex.id,
          fill: existingPath.get('fill'),
          stroke: existingPath.get('stroke'),
          strokeWidth: existingPath.get('stroke_width'),
          maxDistance: hex.maxDistance ?? null,
          glimpsed: hex.glimpsed === true,
        });
        setPathStyle(existingPath, {
          fill: style.fill,
          stroke: style.stroke,
          stroke_width: style.strokeWidth,
        });
        delete hex.glimpsed;
        if (Number.isInteger(style.maxDistance)) {
          hex.maxDistance = style.maxDistance;
        } else {
          delete hex.maxDistance;
        }
        summary.restyled++;
      } else {
        if (hex) {
          // The record outlived its path (deleted while the API was off).
          deleteHexRecord(ctx.pageId, key);
        }
        const drawn = drawHex(ctx, row, col, style);
        if (!drawn) {
          summary.failed++;
          return;
        }
        hex = drawn.hex;
        summary.fellBack = summary.fellBack || drawn.fellBack;
        record.created.push({ key, id: hex.id });
        summary.created++;
      }

      const obj = locations.get(key);
      if (obj && !hex.iconId) {
        // Remember a Mark Location token or pin so undo can mark it again
        record.icons.push(iconUndoRecord(ctx.pageId, obj));
        attachIcon(hex, obj);
        attached.push([hex, obj]);
        summary.icons++;
      }
    },
    (errors) => {
      for (const [hex, obj] of attached) {
        linkArea(ctx, hex, obj);
      }
      summary.failed += errors;
      setLastFill(record);
      onDone(summary);
    }
  );

  return { started: true };
}

/**
 * Removes every hex on a page, returning icons to their own layer. Page
 * settings and calibration are kept.
 *
 * @param {object} ctx Page context.
 * @param {(count: number) => void} onDone Completion callback.
 * @returns {void}
 */
export function clearPage(ctx, onDone) {
  const keys = getPageHexes(ctx.pageId).map((hex) => hexKey(hex.row, hex.col));
  for (const tokenId of getPendingLocations(ctx.pageId)) {
    setPendingLocation(tokenId, null);
  }
  const last = getLastFill();
  if (last?.pageId === ctx.pageId) {
    setLastFill(null);
  }
  removeFoundPlaces(ctx.pageId);
  runInBatches(
    keys,
    BATCH_SIZE,
    (key) => removeHex(ctx.pageId, key, true),
    () => onDone(keys.length)
  );
}

/**
 * Finds a hex a fill recorded. Hexes are found by their path, as a rescan can
 * file them under another cell. Fills saved by older versions recorded only
 * the cell of the hexes they restyled.
 *
 * @param {object} record Fill record.
 * @param {{key: string, id?: string}} entry Hex the fill recorded.
 * @returns {{key: string, hex: object}|null} The hex and the cell it is filed under now.
 */
function findFilledHex(record, { key, id }) {
  if (!id) {
    const hex = getHex(record.pageId, key);
    return hex ? { key, hex } : null;
  }
  const found = getHexByPathId(id);
  return found?.pageId === record.pageId ? found : null;
}

/**
 * Removes the hexes a fill created, if they are still the same hexes.
 *
 * @param {object} record Fill record.
 * @returns {number} Number removed.
 */
function undoCreatedHexes(record) {
  let removed = 0;
  for (const entry of record.created || []) {
    const found = findFilledHex(record, entry);
    if (found) {
      removeHex(record.pageId, found.key, false);
      removed++;
    }
  }
  return removed;
}

/**
 * Puts back the style of the hexes a fill restyled.
 *
 * @param {object} record Fill record.
 * @returns {number} Number restored.
 */
function undoRestyledHexes(record) {
  let restored = 0;
  for (const prev of record.restyled || []) {
    const hex = findFilledHex(record, prev)?.hex;
    const path = hex ? getPathObject(hex.id, hex.type) : null;
    if (!path) {
      continue;
    }
    setPathStyle(path, { fill: prev.fill, stroke: prev.stroke, stroke_width: prev.strokeWidth });
    if (Number.isInteger(prev.maxDistance)) {
      hex.maxDistance = prev.maxDistance;
    } else {
      delete hex.maxDistance;
    }
    if (prev.glimpsed) {
      hex.glimpsed = true;
    }
    restored++;
  }
  return restored;
}

/**
 * Shows the location icons a fill hid, and marks them again when they were
 * waiting for a fill.
 *
 * @param {object} record Fill record.
 * @returns {void}
 */
function undoHiddenIcons(record) {
  for (const { id, type, layer, visibleTo, pending } of record.icons || []) {
    const obj = getObj(type === 'pin' ? 'pin' : 'graphic', id);
    if (!obj) {
      continue;
    }
    for (const hex of getPageHexes(record.pageId)) {
      if (hex.iconId === id) {
        detachIcon(record.pageId, hex, false);
      }
    }
    if (type === 'pin') {
      obj.set('visibleTo', visibleTo ?? '');
    } else {
      obj.set('layer', layer || LAYER_TOKEN);
    }
    // Hiding it used up its Mark Location; mark it again so the next fill hides it
    if (pending) {
      setPendingLocation(id, record.pageId);
    }
  }
}

/**
 * Reverses the last fill: removes the hexes it created, restores the style
 * of hexes it restyled, returns icons it hid, and redraws the polygons it used.
 *
 * @returns {{ok: boolean, reason?: string, removed?: number, restored?: number, pageId?: string}} Result.
 */
export function undoLastFill() {
  const record = getLastFill();
  if (!record) {
    return { ok: false, reason: 'nothingToUndo' };
  }
  setLastFill(null);
  if (!getObj('page', record.pageId)) {
    return { ok: false, reason: 'noPage' };
  }
  const removed = undoCreatedHexes(record);
  const restored = undoRestyledHexes(record);
  undoHiddenIcons(record);
  for (const props of record.sources || []) {
    recreatePath(props);
  }
  return { ok: true, removed, restored, pageId: record.pageId };
}

/**
 * Captures the polygons used for a fill so undo can redraw them, then deletes them.
 *
 * @param {object[]} paths Roll20 path objects.
 * @returns {object[]} Saved properties.
 */
export function consumeSourcePaths(paths) {
  // A selected path may itself be a hex; only plain drawings are consumed.
  const drawings = paths.filter((path) => !getHexByPathId(path.get('_id')));
  const sources = drawings.map(readPathProps);
  for (const path of drawings) {
    safeRemove(path);
  }
  return sources;
}

/**
 * Returns the cell whose centre a point is on, or very near.
 *
 * @param {object} ctx Page context.
 * @param {number[]} point [x, y].
 * @returns {number[]|null} [row, col], or null when the point is off every centre.
 */
function cellCentredOn(ctx, [x, y]) {
  const [row, col] = pixelToHex(ctx.grid, x, y);
  const [cx, cy] = hexToPixel(ctx.grid, row, col);
  const distance = Math.hypot(x - cx, y - cy);
  return distance <= ctx.grid.colStep * RESCAN_CENTRE_TOLERANCE ? [row, col] : null;
}

/**
 * Returns the hex a path draws, judged by its shape: a six-cornered polygon
 * centred on a hex cell and roughly the size of a hex.
 *
 * @param {object} ctx Page context.
 * @param {object} path Roll20 path object.
 * @returns {number[]|null} [row, col], or null when the path is not a hex.
 */
function matchHexShape(ctx, path) {
  const rings = getPathRings(path);
  if (rings.length !== 1) {
    return null;
  }
  const vertices = distinctVertices(rings[0]);
  if (vertices.length !== 6) {
    return null;
  }
  const cell = cellCentredOn(ctx, ringCentre(vertices));
  if (!cell) {
    return null;
  }
  const [row, col] = cell;
  const actual = boundingBox(vertices);
  const expected = boundingBox(hexCorners(ctx.grid, row, col));
  const ratioW = (actual.right - actual.left) / (expected.right - expected.left);
  const ratioH = (actual.bottom - actual.top) / (expected.bottom - expected.top);
  if (ratioW < 0.75 || ratioW > 1.25 || ratioH < 0.75 || ratioH > 1.25) {
    return null;
  }
  return [row, col];
}

/**
 * Forgets a hex's label, icon and reticle when they were deleted by hand.
 *
 * @param {string} pageId Page ID.
 * @param {object} hex Hex record.
 * @returns {void}
 */
function dropBrokenLinks(pageId, hex) {
  if (hex.nameId && !getObj('text', hex.nameId)) {
    delete hex.nameId;
  }
  if (hex.iconId && !getHexIcon(hex)) {
    detachIcon(pageId, hex, false);
  }
  if (hex.reticleId && !getPathObject(hex.reticleId)) {
    delete hex.reticleId;
  }
}

/**
 * Decides which cell everything filed on a page ends up under. Everything
 * moves at once, so a whole run can shift along and neighbours can swap. Only
 * something whose new cell is kept by another stays where it is.
 *
 * @param {Map<string, string>} wanted Current key to the key it should have.
 * @returns {Map<string, string>} Current key to the key it gets.
 */
function settleKeys(wanted) {
  const movers = new Map();
  const staying = [];
  for (const [key, target] of wanted) {
    if (key === target || movers.has(target)) {
      staying.push(key);
    } else {
      movers.set(target, key);
    }
  }
  // Whatever wanted the cell of something that stays has to stay as well.
  const settled = new Map();
  while (staying.length > 0) {
    const key = staying.pop();
    settled.set(key, key);
    if (movers.has(key)) {
      staying.push(movers.get(key));
      movers.delete(key);
    }
  }
  for (const [target, key] of movers) {
    settled.set(key, target);
  }
  return settled;
}

/**
 * Rescan step 1: checks the stored records against the page. Drops records
 * whose path is gone and broken label/icon links, and re-files hexes whose
 * cell changed (after calibration), with the area links between them.
 *
 * @param {object} ctx Page context.
 * @param {object} counts Counts to update (kept, dropped, moved).
 * @returns {void}
 */
function rescanRecords(ctx, counts) {
  const wanted = new Map();
  for (const hex of Object.values(getPageData(ctx.pageId, true).hexes)) {
    const key = hexKey(hex.row, hex.col);
    const path = getPathObject(hex.id, hex.type);
    if (!path) {
      forgetHex(ctx.pageId, key);
      counts.dropped++;
      continue;
    }
    hex.type = path.get('_type');
    dropBrokenLinks(ctx.pageId, hex);
    const cell = matchHexShape(ctx, path);
    wanted.set(key, cell ? hexKey(cell[0], cell[1]) : key);
  }

  const settled = settleKeys(wanted);
  const moves = [...settled].filter(([from, to]) => from !== to);
  const moving = moves.map(([from, to]) => [deleteHexRecord(ctx.pageId, from), to]);
  for (const [hex, to] of moving) {
    const [row, col] = parseHexKey(to);
    putHex(ctx.pageId, { ...hex, row, col });
  }
  moveAreaLinks(ctx.pageId, settled);
  counts.moved += moves.length;
  counts.kept += settled.size - moves.length;
}

/**
 * Rescan step 2: adopts hex-shaped paths the Mod does not know about
 * (duplicated pages, Legacy games copied to Jumpgate).
 *
 * @param {object} ctx Page context.
 * @returns {number} Number adopted.
 */
function rescanAdoptPaths(ctx) {
  let adopted = 0;
  for (const path of getPagePaths(ctx.pageId)) {
    const id = path.get('_id');
    if (getHexByPathId(id)) {
      continue;
    }
    const cell = matchHexShape(ctx, path);
    if (!cell || getHex(ctx.pageId, hexKey(cell[0], cell[1]))) {
      continue;
    }
    putHex(ctx.pageId, { id, type: path.get('_type'), row: cell[0], col: cell[1] });
    adopted++;
  }
  return adopted;
}

/**
 * Returns the IDs a page's hexes link to in one field.
 *
 * @param {string} pageId Page ID.
 * @param {string} field 'nameId' or 'iconId'.
 * @returns {Set<string>} Linked IDs.
 */
function linkedIds(pageId, field) {
  return new Set(
    getPageHexes(pageId)
      .map((hex) => hex[field])
      .filter(Boolean)
  );
}

/**
 * Rescan step 3: re-links GM-layer labels sitting on hex centres.
 *
 * @param {object} ctx Page context.
 * @returns {number} Number re-linked.
 */
function rescanLabels(ctx) {
  const linked = linkedIds(ctx.pageId, 'nameId');
  for (const place of Object.values(getFoundPlaces(ctx.pageId))) {
    linked.add(place.labelId);
  }
  let count = 0;
  for (const text of findObjs({ _type: 'text', _pageid: ctx.pageId, layer: LAYER_GM })) {
    if (linked.has(text.get('_id'))) {
      continue;
    }
    const x = Number(text.get('left'));
    const y = Number(text.get('top'));
    const [row, col] = pixelToHex(ctx.grid, x, y);
    const [cx, cy] = hexToPixel(ctx.grid, row, col);
    const hex = getHex(ctx.pageId, hexKey(row, col));
    if (hex && !hex.nameId && Math.hypot(x - cx, y - cy) <= RESCAN_LABEL_TOLERANCE) {
      repairLabelFont(text);
      hex.nameId = text.get('_id');
      hex.name = String(text.get('text') || '').trim() || hex.name;
      count++;
    }
  }
  return count;
}

/**
 * Rescan step 4: re-links hidden white-tower icons.
 *
 * @param {object} ctx Page context.
 * @returns {number} Number re-linked.
 */
function rescanIcons(ctx) {
  const linked = linkedIds(ctx.pageId, 'iconId');
  let count = 0;
  for (const token of findObjs({ _type: 'graphic', _pageid: ctx.pageId, layer: LAYER_GM })) {
    if (linked.has(token.get('_id')) || !tokenHasMarker(token, LOCATION_MARKER)) {
      continue;
    }
    const [row, col] = pixelToHex(ctx.grid, token.get('left'), token.get('top'));
    const hex = getHex(ctx.pageId, hexKey(row, col));
    if (hex && !hex.iconId) {
      hex.iconId = token.get('_id');
      count++;
    }
  }
  return count;
}

/**
 * Rescan step 5: forgets found places whose reticle was deleted by hand, and
 * re-files the others under the cells their reticles are in.
 *
 * @param {object} ctx Page context.
 * @returns {void}
 */
function rescanFoundPlaces(ctx) {
  const places = getFoundPlaces(ctx.pageId);
  const wanted = new Map();
  for (const [key, place] of Object.entries(places)) {
    const reticle = getPathObject(place.reticleId);
    if (!reticle) {
      if (place.labelId) {
        safeRemove(getObj('text', place.labelId));
      }
      delete places[key];
      continue;
    }
    const box = boundingBox(getPathRings(reticle).flat());
    const cell = cellCentredOn(ctx, [(box.left + box.right) / 2, (box.top + box.bottom) / 2]);
    wanted.set(key, cell ? hexKey(cell[0], cell[1]) : key);
  }

  const settled = [...settleKeys(wanted)].map(([from, to]) => [places[from], to]);
  for (const key of wanted.keys()) {
    delete places[key];
  }
  for (const [place, to] of settled) {
    places[to] = place;
  }
}

/**
 * Rebuilds a page's hex list from what is actually on the page:
 *  - drops records whose path is gone, and label/icon links that are broken;
 *  - re-files hexes whose cell changed (after calibration);
 *  - adopts hex-shaped paths the mod does not know about (duplicated pages,
 *    Legacy games copied to Jumpgate);
 *  - re-links GM-layer labels and white-tower icons sitting on hexes.
 *
 * @param {object} ctx Page context.
 * @returns {{kept: number, dropped: number, moved: number, adopted: number, labels: number, icons: number}} Counts.
 */
export function rescanPage(ctx) {
  const counts = { kept: 0, dropped: 0, moved: 0, adopted: 0, labels: 0, icons: 0 };
  rescanRecords(ctx, counts);
  counts.adopted = rescanAdoptPaths(ctx);
  counts.labels = rescanLabels(ctx);
  counts.icons = rescanIcons(ctx);
  checkAreaLinks(ctx.pageId);
  rescanFoundPlaces(ctx);
  return counts;
}

/**
 * Calibrates a page's grid from tokens snapped to hex centres, then rescans
 * so existing hexes are filed under their corrected cells.
 *
 * @param {object} ctx Page context.
 * @param {object[]} tokens One or two Roll20 graphics.
 * @returns {{ok: boolean, calibration?: object, counts?: object}} Result.
 */
export function calibratePage(ctx, tokens) {
  const points = tokens.slice(0, 2).map((t) => [Number(t.get('left')), Number(t.get('top'))]);
  // Calibrate against the uncalibrated profile so repeated calibration does not drift.
  const previous = getPageData(ctx.pageId)?.calibration;
  setCalibration(ctx.pageId, null);
  const base = buildPageGrid(ctx.page);
  const calibration = calibrateGrid(base, points);
  if (!calibration) {
    setCalibration(ctx.pageId, previous);
    return { ok: false };
  }
  setCalibration(ctx.pageId, calibration);
  const fresh = { ...ctx, grid: buildPageGrid(ctx.page) };
  return { ok: true, calibration, counts: rescanPage(fresh) };
}

/**
 * Clears a page's calibration and rescans.
 *
 * @param {object} ctx Page context.
 * @returns {object} Rescan counts.
 */
export function resetCalibration(ctx) {
  setCalibration(ctx.pageId, null);
  return rescanPage({ ...ctx, grid: buildPageGrid(ctx.page) });
}

/**
 * Forgets stored hexes whose paths no longer exist, on every page. Run on
 * startup, since paths deleted while the API was off fire no events.
 *
 * @returns {{dropped: number, pages: number}} Counts.
 */
export function pruneMissingHexes() {
  let dropped = 0;
  let pages = 0;
  for (const pageId of getPageIds()) {
    if (!getObj('page', pageId)) {
      dropped += getPageHexes(pageId).length;
      deletePageData(pageId);
      pages++;
      continue;
    }
    for (const hex of getPageHexes(pageId)) {
      if (!getPathObject(hex.id, hex.type)) {
        forgetHex(pageId, hexKey(hex.row, hex.col));
        dropped++;
      }
    }
    checkAreaLinks(pageId);
  }
  return { dropped, pages };
}
