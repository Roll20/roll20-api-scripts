import {
  ANCHOR_PAGE,
  ANCHOR_TOKEN,
  COMBAT_BEHAVIOUR_OPTIONS,
  COMBAT_DETECTION_OPTIONS,
  DEFAULT_CONFIG,
  FACING_OPTIONS,
  FOLLOW_MODE_OPTIONS,
  LOCK_MODE_OPTIONS,
  MANUAL_MOVE_OPTIONS,
  MARKER_ACTION_OPTIONS,
  MAX_BUTTON_STEP,
  MAX_INTERVAL,
  MAX_NAME_LENGTH,
  MAX_TOKENS_PER_ROUTE,
  MIN_INTERVAL,
  MOVEMENT_OPTIONS,
  ROUTE_KIND_AREA,
  ROUTE_KIND_CODE,
  ROUTE_KIND_WAYPOINTS,
  ROUTE_MODE_OPTIONS,
  SCHEMA_VERSION,
  SCRIPT_VERSION,
  STATE_KEY,
  USEROPTION_KEYS,
  WALL_CHECK_OPTIONS,
  WALL_MODE_OPTIONS,
  WALL_PASS_OPTIONS,
} from './constants.js';
import { normalizeLocale } from './i18n.js';
import { parseCode, stepsReturnToStart } from './routes.js';
import {
  clamp,
  isRecord,
  legacyRouteMode,
  parseBoolean,
  parseMarkerList,
  parseStrictInt,
  toText,
} from './utils.js';

// ---------------------------------------------------------------------------
// Value validation (pure)
// ---------------------------------------------------------------------------

/**
 * Parses an interval in milliseconds. Values under 10 are taken as seconds,
 * as v4 did.
 *
 * @param {*} raw Raw input.
 * @returns {number|null} Interval in ms, or null when invalid.
 */
export function parseInterval(raw) {
  const n = typeof raw === 'number' ? Math.trunc(raw) : parseStrictInt(raw);
  if (n === null || !Number.isFinite(n) || n < 1) {
    return null;
  }
  return clamp(n < 10 ? n * 1000 : n, MIN_INTERVAL, MAX_INTERVAL);
}

/**
 * Returns a valid validation result.
 *
 * @param {*} value Normalised value.
 * @returns {{valid: true, value: *}} Result.
 */
function valid(value) {
  return { valid: true, value };
}

/**
 * Returns an invalid validation result.
 *
 * @returns {{valid: false}} Result.
 */
function invalid() {
  return { valid: false };
}

/**
 * Matches a value against a list of options, ignoring case.
 *
 * @param {string[]} list Options.
 * @param {*} raw Raw value.
 * @returns {{valid: boolean, value?: string}} Result; `value` is the option as listed.
 */
function matchOption(list, raw) {
  const text = toText(raw).toLowerCase();
  const found = list.find((o) => o.toLowerCase() === text);
  return found ? valid(found) : invalid();
}

// Config keys whose value is one of a fixed list of options.
const CONFIG_OPTION_LISTS = {
  movement: MOVEMENT_OPTIONS,
  facing: FACING_OPTIONS,
  combatDetection: COMBAT_DETECTION_OPTIONS,
  combatBehaviour: COMBAT_BEHAVIOUR_OPTIONS,
  lockMode: LOCK_MODE_OPTIONS,
  followMode: FOLLOW_MODE_OPTIONS,
  manualMove: MANUAL_MOVE_OPTIONS,
  markerAction: MARKER_ACTION_OPTIONS,
  wallMode: WALL_MODE_OPTIONS,
  wallCheck: WALL_CHECK_OPTIONS,
  oneWayWalls: WALL_PASS_OPTIONS,
  transparentWalls: WALL_PASS_OPTIONS,
};

// Validators for the other config keys, each taking the raw value.
const CONFIG_VALIDATORS = {
  language(raw) {
    const lang = normalizeLocale(raw);
    return lang ? valid(lang) : invalid();
  },
  interval(raw) {
    const ms = parseInterval(raw);
    return ms === null ? invalid() : valid(ms);
  },
  lockMarker(raw) {
    const text = toText(raw);
    if (!text || ['none', 'off', '-'].includes(text.toLowerCase())) {
      return valid('none');
    }
    return /^[\w:-]{1,60}$/.test(text) ? valid(text) : invalid();
  },
  stopMarkers(raw) {
    const markers = parseMarkerList(raw);
    if (markers === null) {
      return invalid();
    }
    return valid(markers.length > 0 ? markers.join(';') : 'none');
  },
  showReadyMessage(raw) {
    const on = parseBoolean(raw);
    return on === null ? invalid() : valid(on);
  },
  buttonStep(raw) {
    const n = typeof raw === 'number' ? Math.trunc(raw) : parseStrictInt(raw);
    return n === null || n < 1 ? invalid() : valid(clamp(n, 1, MAX_BUTTON_STEP));
  },
};

/**
 * Validates one configuration value.
 *
 * @param {string} key Config key.
 * @param {*} raw Raw value.
 * @returns {{valid: boolean, value?: *}} Result; `value` is the normalised value when valid.
 */
export function validateConfigValue(key, raw) {
  if (Object.hasOwn(CONFIG_OPTION_LISTS, key)) {
    return matchOption(CONFIG_OPTION_LISTS[key], raw);
  }
  if (Object.hasOwn(CONFIG_VALIDATORS, key)) {
    return CONFIG_VALIDATORS[key](raw);
  }
  return invalid();
}

/**
 * Merges a possibly incomplete or invalid config with defaults.
 *
 * @param {object} config Config to merge.
 * @param {object} [defaults] Defaults to fall back on.
 * @returns {object} Complete config.
 */
export function mergeConfig(config, defaults = DEFAULT_CONFIG) {
  const c = isRecord(config) ? config : {};
  const merged = {};
  for (const key of Object.keys(DEFAULT_CONFIG)) {
    const result = key in c ? validateConfigValue(key, c[key]) : { valid: false };
    merged[key] = result.valid ? result.value : defaults[key];
  }
  return merged;
}

/**
 * Cleans a route name: trims it, drops characters that break chat buttons and
 * limits its length.
 *
 * @param {*} raw Raw name.
 * @returns {string} Clean name (may be empty).
 */
export function cleanName(raw) {
  return toText(raw)
    .replaceAll(/["|{}[\]\\]/g, '')
    .replaceAll(/\s+/g, ' ')
    .slice(0, MAX_NAME_LENGTH)
    .trim();
}

/**
 * Returns true when a route option's text turns the option off (back to the
 * default).
 *
 * @param {string} text Lower-case option text.
 * @returns {boolean} True when the option is off.
 */
function routeOptionOff(text) {
  return ['', '0', 'off', 'none', 'default', '-'].includes(text);
}

// Validators for each route option, taking the raw value and its lower-case text.
const ROUTE_OPTION_VALIDATORS = {
  mode(raw, text) {
    return ROUTE_MODE_OPTIONS.includes(text) ? valid(text) : invalid();
  },
  interval(raw, text) {
    if (routeOptionOff(text)) {
      return valid(null);
    }
    const ms = parseInterval(raw);
    return ms === null ? invalid() : valid(ms);
  },
  maxTokens(raw, text) {
    if (routeOptionOff(text)) {
      return valid(null);
    }
    const n = parseStrictInt(raw);
    return n === null || n < 1 ? invalid() : valid(Math.min(n, MAX_TOKENS_PER_ROUTE));
  },
  randomStart(raw) {
    const b = parseBoolean(raw);
    return b === null ? invalid() : valid(b);
  },
  walls(raw, text) {
    // Empty or "default" follows the Walls setting; "off" means walk through.
    if (['', 'default', '-'].includes(text)) {
      return valid(null);
    }
    if (['off', 'none', '0'].includes(text)) {
      return valid('ignore');
    }
    return WALL_MODE_OPTIONS.includes(text) ? valid(text) : invalid();
  },
};

/**
 * Validates one route option.
 *
 * @param {string} key Option: mode, interval, maxTokens, randomStart or walls.
 * @param {*} raw Raw value.
 * @returns {{valid: boolean, value?: *}} Result.
 */
export function validateRouteOption(key, raw) {
  const text = toText(raw).toLowerCase();
  if (!Object.hasOwn(ROUTE_OPTION_VALIDATORS, key)) {
    return invalid();
  }
  return ROUTE_OPTION_VALIDATORS[key](raw, text);
}

/**
 * Normalises a stored waypoint list.
 *
 * @param {*} raw Stored points.
 * @returns {object[]} Clean points.
 */
function normalisePoints(raw) {
  if (!Array.isArray(raw)) {
    return [];
  }
  const points = [];
  for (const p of raw) {
    if (isRecord(p) && Number.isFinite(p.x) && Number.isFinite(p.y)) {
      points.push({ x: p.x, y: p.y });
    } else if (isRecord(p) && Number.isInteger(p.wait) && p.wait > 0) {
      points.push({ wait: p.wait });
    } else if (isRecord(p) && p.stealth === true) {
      points.push({ stealth: true });
    }
  }
  return points;
}

/**
 * Normalises a fixed start position.
 *
 * @param {*} raw Stored start.
 * @returns {object|null} { pageId, left, top, rotation } or null.
 */
function normaliseStart(raw) {
  if (!isRecord(raw) || !toText(raw.pageId)) {
    return null;
  }
  const left = Number(raw.left);
  const top = Number(raw.top);
  if (!Number.isFinite(left) || !Number.isFinite(top)) {
    return null;
  }
  return {
    pageId: toText(raw.pageId),
    left,
    top,
    rotation: Number.isFinite(Number(raw.rotation)) ? Number(raw.rotation) : null,
  };
}

/**
 * Adds the fields for a route's kind (step code, area or waypoints) to a clean
 * route.
 *
 * @param {object} route Clean route so far; changed in place.
 * @param {object} raw Stored route.
 * @returns {boolean} True when the route's path is usable.
 */
function normaliseRoutePath(route, raw) {
  if (route.kind === ROUTE_KIND_CODE) {
    if (!parseCode(raw.code).ok) {
      return false;
    }
    route.code = toText(raw.code);
    return true;
  }
  if (route.kind === ROUTE_KIND_AREA) {
    // An area is a polygon fixed to the page it was drawn on.
    route.anchor = ANCHOR_PAGE;
    route.pageId = toText(raw.pageId);
    route.points = normalisePoints(raw.points).filter((p) => 'x' in p);
    return route.points.length >= 3;
  }
  route.anchor = raw.anchor === ANCHOR_PAGE ? ANCHOR_PAGE : ANCHOR_TOKEN;
  route.points = normalisePoints(raw.points);
  if (route.anchor === ANCHOR_PAGE) {
    route.pageId = toText(raw.pageId);
  }
  return route.points.filter((p) => 'x' in p).length >= 2;
}

/**
 * Normalises one stored route, or returns null when it is unusable.
 *
 * @param {*} raw Stored route.
 * @returns {object|null} Clean route.
 */
export function normaliseRoute(raw) {
  if (!isRecord(raw) || !toText(raw.id) || !cleanName(raw.name)) {
    return null;
  }
  const route = {
    id: toText(raw.id),
    name: cleanName(raw.name),
    kind: [ROUTE_KIND_WAYPOINTS, ROUTE_KIND_AREA].includes(raw.kind) ? raw.kind : ROUTE_KIND_CODE,
    mode: ROUTE_MODE_OPTIONS.includes(raw.mode) ? raw.mode : 'pingpong',
    interval: validateRouteOption('interval', raw.interval ?? '').value ?? null,
    maxTokens: validateRouteOption('maxTokens', raw.maxTokens ?? '').value ?? null,
    randomStart: raw.randomStart === true,
    walls: validateRouteOption('walls', raw.walls ?? '').value ?? null,
    start: normaliseStart(raw.start),
  };
  return normaliseRoutePath(route, raw) ? route : null;
}

// ---------------------------------------------------------------------------
// State shape and migration (pure)
// ---------------------------------------------------------------------------

/**
 * Creates an empty v5 state object.
 *
 * @returns {object} Fresh state.
 */
export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    version: SCRIPT_VERSION,
    config: { ...DEFAULT_CONFIG },
    routes: {},
    nextId: 1,
    patrols: {},
    locks: {},
    follows: {},
    leaders: {},
    recordings: {},
    calibrations: {},
    combat: { manual: false, active: false, turnId: null },
    paused: false,
    notices: {},
  };
}

/**
 * Normalises a saved token position.
 *
 * @param {*} raw Stored position.
 * @returns {object|null} { left, top, rotation, layer? } or null.
 */
function normalisePosition(raw) {
  if (!isRecord(raw)) {
    return null;
  }
  const left = Number(raw.left);
  const top = Number(raw.top);
  if (!Number.isFinite(left) || !Number.isFinite(top)) {
    return null;
  }
  const pos = { left, top, rotation: Number(raw.rotation) || 0 };
  if (toText(raw.layer)) {
    pos.layer = toText(raw.layer);
  }
  return pos;
}

/**
 * Normalises one stored patrol.
 *
 * @param {*} raw Stored patrol.
 * @param {object} routes Clean routes by ID.
 * @returns {object|null} Clean patrol.
 */
function normalisePatrol(raw, routes) {
  if (!isRecord(raw) || !routes[raw.routeId]) {
    return null;
  }
  const anchor =
    Array.isArray(raw.anchor) && raw.anchor.length === 2 && raw.anchor.every(Number.isFinite)
      ? [raw.anchor[0], raw.anchor[1]]
      : null;
  return {
    routeId: raw.routeId,
    pageId: toText(raw.pageId),
    index: Number.isInteger(raw.index) && raw.index >= 0 ? raw.index : 0,
    dir: raw.dir === -1 ? -1 : 1,
    anchor,
    origin: normalisePosition(raw.origin),
    dueAt: Number(raw.dueAt) || 0,
    // Bounce routes: the bearing the token travels on and where that line began.
    heading: Number.isFinite(raw.heading) ? raw.heading : null,
    line:
      Array.isArray(raw.line) && raw.line.length === 2 && raw.line.every(Number.isFinite)
        ? [raw.line[0], raw.line[1]]
        : null,
  };
}

/**
 * Returns a v4 array, or an empty array when the value is not one.
 *
 * @param {*} value Stored value.
 * @returns {Array} The array.
 */
function v4List(value) {
  return Array.isArray(value) ? value : [];
}

/**
 * Converts v4 settings into a v5 config.
 *
 * @param {object} vars v4 storedVariables.
 * @returns {object} Config.
 */
function migrateV4Config(vars) {
  const v4Interval = parseInterval(vars.interval);
  return {
    ...DEFAULT_CONFIG,
    interval: v4Interval ?? 5000,
    movement: vars.subStepMovement === true ? 'cell' : 'segment',
    facing: vars.rotateTokens === true ? 'down' : 'off',
    combatBehaviour: vars.combatPatrol === true ? 'step' : 'pause',
    combatDetection: 'tracker',
    lockMode: 'revert',
    lockMarker: 'red',
    followMode: 'trail',
    buttonStep: validateConfigValue('buttonStep', vars.unitPerClick).value ?? 1,
  };
}

/**
 * Converts one v4 path record into route fields.
 *
 * @param {object} p v4 path.
 * @returns {object} Route fields for normaliseRoute.
 */
function v4PathRoute(p) {
  // 4.0.0 could store the path record itself in `path` by mistake.
  const code = typeof p.path === 'string' ? p.path : toText(p.path?.path);
  // v4 worked out isCycle when a path was first started if it was missing.
  const parsed = parseCode(code);
  const cycles = p.isCycle ?? (parsed.ok && stepsReturnToStart(parsed.steps));
  return {
    name: p.name,
    kind: ROUTE_KIND_CODE,
    code,
    mode: legacyRouteMode(p.runOnce === true, cycles),
    interval: p.intervalOverride,
    maxTokens: p.maxTokens,
    randomStart: p.randomStart === true,
    start:
      p.fixedStart === true
        ? {
            pageId: p.startPageId,
            left: p.startLeft,
            top: p.startTop,
            rotation: p.startRotation,
          }
        : null,
  };
}

/**
 * Converts one v4 path draft into route fields.
 *
 * @param {object} d v4 draft with a path.
 * @returns {object} Route fields for normaliseRoute.
 */
function v4DraftRoute(d) {
  const code = toText(d.path);
  const parsed = parseCode(code);
  return {
    name: `${cleanName(d.name)} (draft)`,
    kind: ROUTE_KIND_CODE,
    code,
    mode: parsed.ok && stepsReturnToStart(parsed.steps) ? 'loop' : 'pingpong',
  };
}

/**
 * Adds v4 tokens on paths to a v5 state as patrols.
 *
 * @param {object} fresh v5 state; changed in place.
 * @param {*} activeTokenPaths v4 activeTokenPaths.
 * @param {object} byName Migrated routes by lower-case name.
 * @returns {void}
 */
function migrateV4Patrols(fresh, activeTokenPaths, byName) {
  for (const tp of v4List(activeTokenPaths)) {
    const route = isRecord(tp) ? byName[cleanName(tp.pathName).toLowerCase()] : null;
    const tokenId = toText(tp?.tokenId);
    // v4 allowed several paths per token; v5 keeps the first.
    if (!route || !tokenId || fresh.patrols[tokenId]) {
      continue;
    }
    fresh.patrols[tokenId] = {
      routeId: route.id,
      pageId: toText(tp.pageId),
      index: 0,
      dir: 1,
      // Re-anchored at the token's current position on startup.
      anchor: null,
      origin: normalisePosition({
        left: tp.initialLeft,
        top: tp.initialTop,
        rotation: tp.initialRotation,
      }),
      dueAt: 0,
    };
  }
}

/**
 * Adds one v4 token memory entry to a v5 state as a lock or a follower.
 *
 * @param {object} fresh v5 state; changed in place.
 * @param {string} tokenId Token ID.
 * @param {object} tm v4 tokenMemory entry.
 * @returns {void}
 */
function migrateV4TokenMemory(fresh, tokenId, tm) {
  if (tm.isLocked === true) {
    const pos = normalisePosition(tm);
    if (pos) {
      fresh.locks[tokenId] = {
        pageId: toText(tm.pageId),
        ...pos,
        marker: 'red',
        mode: 'revert',
        native: false,
      };
    }
  } else if (tm.isFollowing === true && toText(tm.followingTokenId)) {
    fresh.follows[tokenId] = { leaderId: toText(tm.followingTokenId), offset: null };
  }
}

/**
 * Converts v4 state (`storedVariables`) into a clean v5 state.
 *
 * v4 kept everything in arrays keyed by name: `paths` (name, path code,
 * isCycle and the 4.x options), `activeTokenPaths` (tokens on paths, by path
 * name), `tokenMemory` (locked and following tokens) and `pathDrafts`
 * (unfinished paths built with the menu buttons). Drafts with any steps are
 * kept as routes so no work is lost.
 *
 * @param {object} vars v4 storedVariables.
 * @returns {object} Clean v5 state.
 */
function migrateV4(vars) {
  const fresh = createDefaultState();
  fresh.config = migrateV4Config(vars);

  const byName = {};
  const addRoute = (route) => {
    const clean = normaliseRoute({ ...route, id: `r${fresh.nextId}` });
    if (!clean || byName[clean.name.toLowerCase()]) {
      return null;
    }
    fresh.nextId++;
    fresh.routes[clean.id] = clean;
    byName[clean.name.toLowerCase()] = clean;
    return clean;
  };

  for (const p of v4List(vars.paths)) {
    if (isRecord(p)) {
      addRoute(v4PathRoute(p));
    }
  }

  for (const d of v4List(vars.pathDrafts)) {
    if (isRecord(d) && toText(d.path)) {
      addRoute(v4DraftRoute(d));
    }
  }

  migrateV4Patrols(fresh, vars.activeTokenPaths, byName);

  for (const tm of v4List(vars.tokenMemory)) {
    const tokenId = toText(tm?.tokenId);
    if (tokenId) {
      migrateV4TokenMemory(fresh, tokenId, tm);
    }
  }

  fresh.notices.migratedV4 = {
    routes: Object.keys(fresh.routes).length,
    patrols: Object.keys(fresh.patrols).length,
    unitPx: Number(vars.unitPx) || 70,
  };
  return fresh;
}

/**
 * Calls a function for each entry of a stored record; does nothing when the
 * value is not a record.
 *
 * @param {*} raw Stored record.
 * @param {Function} fn Called with (key, value).
 * @returns {void}
 */
function forEachStored(raw, fn) {
  if (!isRecord(raw)) {
    return;
  }
  for (const [key, value] of Object.entries(raw)) {
    fn(key, value);
  }
}

/**
 * Adds stored routes to a clean state, moving nextId past their IDs.
 *
 * @param {object} fresh Clean state; changed in place.
 * @param {*} routes Stored routes.
 * @returns {void}
 */
function restoreRoutes(fresh, routes) {
  if (!isRecord(routes)) {
    return;
  }
  for (const value of Object.values(routes)) {
    const route = normaliseRoute(value);
    if (!route) {
      continue;
    }
    fresh.routes[route.id] = route;
    const n = Number(route.id.replace(/^r/, ''));
    if (Number.isInteger(n) && n >= fresh.nextId) {
      fresh.nextId = n + 1;
    }
  }
}

/**
 * Normalises one stored lock.
 *
 * @param {*} value Stored lock.
 * @returns {object|null} Clean lock, or null when unusable.
 */
function normaliseLock(value) {
  const pos = normalisePosition(value);
  if (!pos) {
    return null;
  }
  return {
    pageId: toText(value.pageId),
    ...pos,
    marker: toText(value.marker) || 'none',
    // Locks saved before modes were stored undo moves, unless native.
    mode: savedLockMode(value),
    native: value.native === true,
  };
}

/**
 * Normalises one stored follower.
 *
 * @param {string} tokenId Following token ID.
 * @param {*} value Stored follow.
 * @returns {object|null} Clean follow, or null when unusable.
 */
function normaliseFollow(tokenId, value) {
  if (!isRecord(value) || !toText(value.leaderId) || value.leaderId === tokenId) {
    return null;
  }
  const offset =
    Array.isArray(value.offset) && value.offset.every(Number.isFinite)
      ? [value.offset[0], value.offset[1]]
      : null;
  return { leaderId: toText(value.leaderId), offset };
}

/**
 * Normalises one stored recording.
 *
 * @param {string} id Recording ID.
 * @param {*} rec Stored recording.
 * @returns {object|null} Clean recording, or null when unusable.
 */
function normaliseRecording(id, rec) {
  if (
    !isRecord(rec) ||
    !toText(rec.tokenId) ||
    !cleanName(rec.name) ||
    !Array.isArray(rec.entries)
  ) {
    return null;
  }
  return {
    id,
    name: cleanName(rec.name),
    tokenId: toText(rec.tokenId),
    pageId: toText(rec.pageId),
    entries: normalisePoints(rec.entries),
  };
}

/**
 * Normalises one stored page calibration.
 *
 * @param {*} cal Stored calibration.
 * @returns {object|null} { dx, dy, scale }, or null when unusable.
 */
function normaliseCalibration(cal) {
  if (isRecord(cal) && [cal.dx, cal.dy, cal.scale].every(Number.isFinite) && cal.scale > 0) {
    return { dx: cal.dx, dy: cal.dy, scale: cal.scale };
  }
  return null;
}

/**
 * Adds stored token records (patrols, locks, follows and leaders) to a clean state.
 *
 * @param {object} fresh Clean state with its routes; changed in place.
 * @param {object} raw Stored state.
 * @returns {void}
 */
function restoreTokenRecords(fresh, raw) {
  forEachStored(raw.patrols, (tokenId, value) => {
    const patrol = normalisePatrol(value, fresh.routes);
    if (patrol) {
      fresh.patrols[tokenId] = patrol;
    }
  });
  forEachStored(raw.locks, (tokenId, value) => {
    const lock = normaliseLock(value);
    if (lock) {
      fresh.locks[tokenId] = lock;
    }
  });
  forEachStored(raw.follows, (tokenId, value) => {
    const follow = normaliseFollow(tokenId, value);
    if (follow) {
      fresh.follows[tokenId] = follow;
    }
  });
  forEachStored(raw.leaders, (playerId, tokenId) => {
    if (toText(tokenId)) {
      fresh.leaders[playerId] = toText(tokenId);
    }
  });
}

/**
 * Adds stored recordings and page calibrations to a clean state.
 *
 * @param {object} fresh Clean state; changed in place.
 * @param {object} raw Stored state.
 * @returns {void}
 */
function restorePageRecords(fresh, raw) {
  forEachStored(raw.recordings, (id, rec) => {
    const recording = normaliseRecording(id, rec);
    if (recording) {
      fresh.recordings[id] = recording;
    }
  });
  forEachStored(raw.calibrations, (pageId, cal) => {
    const calibration = normaliseCalibration(cal);
    if (calibration) {
      fresh.calibrations[pageId] = calibration;
    }
  });
}

/**
 * Converts any stored state (v4, v5 or damaged) into a clean v5 state.
 *
 * @param {*} raw Stored state.
 * @returns {{state: object, migratedFrom: number|null}} Clean state and the
 *          major version it was migrated from (null when no migration was needed).
 */
export function migrateState(raw) {
  if (!isRecord(raw)) {
    return { state: createDefaultState(), migratedFrom: null };
  }
  if (isRecord(raw.storedVariables) && raw.schemaVersion !== SCHEMA_VERSION) {
    return { state: migrateV4(raw.storedVariables), migratedFrom: 4 };
  }

  const fresh = createDefaultState();
  fresh.config = mergeConfig(raw.config);
  fresh.nextId = Number.isInteger(raw.nextId) && raw.nextId > 0 ? raw.nextId : 1;
  restoreRoutes(fresh, raw.routes);
  restoreTokenRecords(fresh, raw);
  restorePageRecords(fresh, raw);
  if (isRecord(raw.combat)) {
    fresh.combat = {
      manual: raw.combat.manual === true,
      active: raw.combat.active === true,
      turnId: toText(raw.combat.turnId) || null,
    };
  }
  fresh.paused = raw.paused === true;
  if (isRecord(raw.notices)) {
    fresh.notices = { ...raw.notices };
  }
  return { state: fresh, migratedFrom: null };
}

/**
 * Returns a saved lock's mode. Locks saved before modes were stored undo
 * moves, unless they used Roll20's own lock.
 *
 * @param {object} lock Saved lock.
 * @returns {string} Lock mode.
 */
function savedLockMode(lock) {
  if (LOCK_MODE_OPTIONS.includes(lock.mode)) {
    return lock.mode;
  }
  return lock.native === true ? 'native' : 'revert';
}

// ---------------------------------------------------------------------------
// Persistent state access (Roll20)
// ---------------------------------------------------------------------------

/**
 * Loads, migrates and validates the persistent state. Call once on ready.
 *
 * @returns {number|null} The major version migrated from, or null.
 */
export function initialiseState() {
  const { state: clean, migratedFrom } = migrateState(state[STATE_KEY]);
  clean.version = SCRIPT_VERSION;
  state[STATE_KEY] = clean;
  return migratedFrom;
}

/**
 * Returns the persistent state, creating it when missing.
 *
 * @returns {object} State branch.
 */
export function getState() {
  if (!isRecord(state[STATE_KEY]) || state[STATE_KEY].schemaVersion !== SCHEMA_VERSION) {
    initialiseState();
  }
  return state[STATE_KEY];
}

/**
 * Returns the global configuration.
 *
 * @returns {object} Config.
 */
export function getConfig() {
  return getState().config;
}

/**
 * Sets one global configuration value.
 *
 * @param {string} key Config key.
 * @param {*} raw Raw value.
 * @returns {{valid: boolean, value?: *}} Validation result.
 */
export function setConfigValue(key, raw) {
  if (!(key in DEFAULT_CONFIG)) {
    return { valid: false };
  }
  const result = validateConfigValue(key, raw);
  if (result.valid) {
    getState().config[key] = result.value;
  }
  return result;
}

/**
 * Returns a One-Click useroption's value as a setting takes it. Roll20 sends
 * an unticked checkbox as an empty string, which means off.
 *
 * @param {string} key Config key.
 * @param {*} raw Value from globalconfig.
 * @returns {*} Value for setConfigValue.
 */
function useroptionValue(key, raw) {
  return typeof DEFAULT_CONFIG[key] === 'boolean' && toText(raw) === '' ? false : raw;
}

/**
 * Imports Roll20 One-Click useroptions into the persisted config. Options are
 * only re-applied when the GM changes them, so chat changes survive restarts.
 *
 * @returns {void}
 */
export function applyGlobalConfig() {
  if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
    return;
  }
  const branch = globalconfig[STATE_KEY.toLowerCase()] || globalconfig[STATE_KEY];
  if (!isRecord(branch)) {
    return;
  }
  const options = isRecord(branch.useroptions) ? branch.useroptions : branch;
  const s = getState();
  const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
  for (const key of USEROPTION_KEYS) {
    if (key in options && options[key] !== applied[key]) {
      setConfigValue(key, useroptionValue(key, options[key]));
      applied[key] = options[key];
    }
  }
  s.notices.useroptions = applied;
}

/**
 * Returns whether a one-time notice has been shown, and marks it shown.
 *
 * @param {string} key Notice key.
 * @returns {boolean} True the first time it is called for a key.
 */
export function takeNotice(key) {
  const notices = getState().notices;
  if (notices[key]) {
    return false;
  }
  notices[key] = true;
  return true;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

/**
 * Returns every route, sorted by name.
 *
 * @returns {object[]} Routes.
 */
export function listRoutes() {
  return Object.values(getState().routes).sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
  );
}

/**
 * Finds a route by `#id` or by name (case-insensitive).
 *
 * @param {string} ref Route reference.
 * @returns {object|null} Route.
 */
export function findRoute(ref) {
  const text = toText(ref);
  if (!text) {
    return null;
  }
  const routes = getState().routes;
  if (text.startsWith('#')) {
    const id = text.slice(1);
    return Object.hasOwn(routes, id) ? routes[id] : null;
  }
  const lower = cleanName(text).toLowerCase();
  return Object.values(routes).find((r) => r.name.toLowerCase() === lower) || null;
}

/**
 * Adds a route, giving it a new ID.
 *
 * @param {object} fields Route fields (name, kind, code or points, options).
 * @returns {object|null} The stored route, or null when invalid.
 */
export function addRoute(fields) {
  const s = getState();
  const route = normaliseRoute({ ...fields, id: `r${s.nextId}` });
  if (!route) {
    return null;
  }
  s.nextId++;
  s.routes[route.id] = route;
  return route;
}

/**
 * Replaces a route's fields, keeping its ID.
 *
 * @param {string} id Route ID.
 * @param {object} fields Fields to change.
 * @returns {object|null} The updated route, or null when the result is invalid.
 */
export function updateRoute(id, fields) {
  const s = getState();
  const current = s.routes[id];
  if (!current) {
    return null;
  }
  const route = normaliseRoute({ ...current, ...fields, id });
  if (route) {
    s.routes[id] = route;
  }
  return route;
}

/**
 * Removes a route and any patrols on it.
 *
 * @param {string} id Route ID.
 * @returns {string[]} IDs of tokens that were on the route.
 */
export function deleteRoute(id) {
  const s = getState();
  delete s.routes[id];
  const stopped = [];
  for (const [tokenId, patrol] of Object.entries(s.patrols)) {
    if (patrol.routeId === id) {
      delete s.patrols[tokenId];
      stopped.push(tokenId);
    }
  }
  return stopped;
}

// ---------------------------------------------------------------------------
// Patrols, locks, follows and recordings
// ---------------------------------------------------------------------------

/**
 * Returns all patrols keyed by token ID.
 *
 * @returns {object} Patrols.
 */
export function getPatrols() {
  return getState().patrols;
}

/**
 * Returns all locks keyed by token ID.
 *
 * @returns {object} Locks.
 */
export function getLocks() {
  return getState().locks;
}

/**
 * Returns all follows keyed by follower token ID.
 *
 * @returns {object} Follows.
 */
export function getFollows() {
  return getState().follows;
}

/**
 * Returns all recordings keyed by ID.
 *
 * @returns {object} Recordings.
 */
export function getRecordings() {
  return getState().recordings;
}

/**
 * Creates a recording session.
 *
 * @param {string} name Route name to save as.
 * @param {string} tokenId Token being recorded.
 * @param {string} pageId Token's page.
 * @param {number[]} start [x, y] start position.
 * @returns {object} Recording.
 */
export function addRecording(name, tokenId, pageId, start) {
  const s = getState();
  const id = `d${s.nextId++}`;
  s.recordings[id] = {
    id,
    name,
    tokenId,
    pageId,
    entries: [{ x: start[0], y: start[1] }],
  };
  return s.recordings[id];
}

/**
 * Finds a recording by `#id` or by name (case-insensitive).
 *
 * @param {string} ref Recording reference.
 * @returns {object|null} Recording.
 */
export function findRecording(ref) {
  const text = toText(ref);
  const recordings = getState().recordings;
  if (text.startsWith('#')) {
    const id = text.slice(1);
    return Object.hasOwn(recordings, id) ? recordings[id] : null;
  }
  const lower = cleanName(text).toLowerCase();
  return Object.values(recordings).find((r) => r.name.toLowerCase() === lower) || null;
}

/**
 * Returns the recording a token is being recorded in.
 *
 * @param {string} tokenId Token ID.
 * @returns {object|null} Recording.
 */
export function getRecordingForToken(tokenId) {
  return Object.values(getState().recordings).find((r) => r.tokenId === tokenId) || null;
}

/**
 * Returns a page's grid calibration.
 *
 * @param {string} pageId Page ID.
 * @returns {object|null} Calibration.
 */
export function getCalibration(pageId) {
  return getState().calibrations[pageId] || null;
}

/**
 * Stores or clears a page's grid calibration.
 *
 * @param {string} pageId Page ID.
 * @param {object|null} calibration Calibration, or null to clear.
 * @returns {void}
 */
export function setCalibration(pageId, calibration) {
  const calibrations = getState().calibrations;
  if (calibration) {
    calibrations[pageId] = { ...calibration };
  } else {
    delete calibrations[pageId];
  }
}

/**
 * Forgets everything stored about a token.
 *
 * @param {string} tokenId Token ID.
 * @returns {void}
 */
export function forgetToken(tokenId) {
  const s = getState();
  delete s.patrols[tokenId];
  delete s.locks[tokenId];
  delete s.follows[tokenId];
  for (const [followerId, follow] of Object.entries(s.follows)) {
    if (follow.leaderId === tokenId) {
      delete s.follows[followerId];
    }
  }
  for (const [playerId, leaderId] of Object.entries(s.leaders)) {
    if (leaderId === tokenId) {
      delete s.leaders[playerId];
    }
  }
  for (const [id, rec] of Object.entries(s.recordings)) {
    if (rec.tokenId === tokenId) {
      delete s.recordings[id];
    }
  }
}
