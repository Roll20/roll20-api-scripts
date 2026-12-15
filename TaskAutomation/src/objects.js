// Reading Roll20 objects for tasks: binding resolution, targets, allowlisted
// property reads, control checks and multi-sided tokens (plan §4.1).

import {
  ATTRIBUTE_READ_PROPERTIES,
  CHARACTER_READ_PROPERTIES,
  PAGE_READ_PROPERTIES,
  PLAYER_READ_PROPERTIES,
  TOKEN_READ_PROPERTIES,
} from './constants.js';
import { findObjects, getObject, isGm } from './host.js';
import { isRecord, own, parseMarkers, toText } from './utils.js';

const READABLE = {
  graphic: TOKEN_READ_PROPERTIES,
  attribute: ATTRIBUTE_READ_PROPERTIES,
  character: CHARACTER_READ_PROPERTIES,
  player: PLAYER_READ_PROPERTIES,
  page: PAGE_READ_PROPERTIES,
  jukeboxtrack: ['title', 'playing', 'volume', 'loop'],
};

// Roll20 stores a few properties under other names.
const PROPERTY_ALIASES = {
  pageid: '_pageid',
  represents: 'represents',
  online: '_online',
  currentSide: 'currentSide',
};

/**
 * Returns a Roll20 object of a type, treating graphics that are not tokens
 * (cards, map images) as missing.
 *
 * @param {string} type Object type.
 * @param {string} id Object ID.
 * @returns {object|null} Object.
 */
export function getTarget(type, id) {
  const obj = getObject(type, id);
  if (obj && type === 'graphic' && obj.get('_subtype') !== 'token') {
    return null;
  }
  return obj;
}

/**
 * Finds the type of an object ID among the types tasks use.
 *
 * @param {string} id Object ID.
 * @returns {{type: string, obj: object}|null} Type and object.
 */
export function findAnyTarget(id) {
  for (const type of ['graphic', 'character', 'attribute', 'player', 'page', 'jukeboxtrack']) {
    const obj = getTarget(type, id);
    if (obj) {
      return { type, obj };
    }
  }
  return null;
}

/**
 * Reads an allowlisted property, returning plain data only.
 *
 * @param {object} obj Roll20 object.
 * @param {string} type Object type.
 * @param {string} prop Property.
 * @returns {{found: boolean, value?: *}} Result.
 */
export function readProperty(obj, type, prop) {
  if (prop === 'id') {
    return { found: true, value: obj.id };
  }
  if (!(READABLE[type] || []).includes(prop)) {
    return { found: false };
  }
  let value = obj.get(PROPERTY_ALIASES[prop] || prop);
  if (value === undefined && PROPERTY_ALIASES[prop]) {
    value = obj.get(prop);
  }
  if (value === undefined || value === null) {
    return { found: false };
  }
  if (typeof value === 'object') {
    return { found: false };
  }
  return { found: true, value };
}

/**
 * Takes a compact snapshot of a token's allowlisted properties.
 *
 * @param {object} obj Roll20 object or a plain attribute map.
 * @param {string} type Object type.
 * @returns {object} Snapshot.
 */
export function snapshot(obj, type) {
  const out = {};
  const get = typeof obj?.get === 'function' ? (k) => obj.get(k) : (k) => obj?.[k];
  for (const prop of READABLE[type] || []) {
    const value = readAliased(get, prop);
    if (value !== undefined && value !== null && typeof value !== 'object') {
      out[prop] = clipSnapshotValue(value);
    }
  }
  return out;
}

/**
 * Reads a property under its Roll20 alias, falling back to the plain name.
 *
 * @param {(key: string) => *} get Property reader.
 * @param {string} prop Property name.
 * @returns {*} Value.
 */
function readAliased(get, prop) {
  const value = get(PROPERTY_ALIASES[prop] || prop);
  if (value === undefined && PROPERTY_ALIASES[prop]) {
    return get(prop);
  }
  return value;
}

/**
 * Shortens long strings for a snapshot.
 *
 * @param {*} value Scalar value.
 * @returns {*} Value, with strings cut to 500 characters.
 */
function clipSnapshotValue(value) {
  return typeof value === 'string' && value.length > 500 ? value.slice(0, 500) : value;
}

/**
 * Returns the player IDs that control an object. `all` means everyone.
 * Journal visibility is not control.
 *
 * @param {object} obj Roll20 graphic or character.
 * @param {string} type Object type.
 * @returns {string[]} Controller IDs (may include 'all').
 */
export function controllersOf(obj, type) {
  const split = (raw) =>
    toText(raw)
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
  if (type === 'character') {
    return split(obj.get('controlledby'));
  }
  if (type === 'graphic') {
    const own = split(obj.get('controlledby'));
    const charId = toText(obj.get('represents'));
    const character = charId ? getObject('character', charId) : null;
    return [...new Set([...own, ...(character ? split(character.get('controlledby')) : [])])];
  }
  if (type === 'attribute') {
    const character = getObject('character', toText(obj.get('_characterid')));
    return character ? split(character.get('controlledby')) : [];
  }
  return [];
}

/**
 * Returns true when a player may act on an object. GMs control everything.
 *
 * @param {string} playerId Player ID.
 * @param {object} obj Roll20 object.
 * @param {string} type Object type.
 * @returns {boolean} True when controlled.
 */
export function playerControls(playerId, obj, type) {
  if (isGm(playerId)) {
    return true;
  }
  const controllers = controllersOf(obj, type);
  return controllers.includes('all') || controllers.includes(playerId);
}

/**
 * Returns the character an object stands for: the character itself, or the
 * character a token represents.
 *
 * @param {object} obj Roll20 object.
 * @param {string} type Object type.
 * @returns {object|null} Character.
 */
export function characterOf(obj, type) {
  if (type === 'character') {
    return obj;
  }
  if (type === 'graphic') {
    const id = toText(obj.get('represents'));
    return id ? getObject('character', id) : null;
  }
  return null;
}

/**
 * Finds a character's attribute by exact name.
 *
 * @param {string} characterId Character ID.
 * @param {string} name Attribute name.
 * @returns {object|null} Attribute.
 */
export function findAttribute(characterId, name) {
  return findObjects({ _type: 'attribute', _characterid: characterId, name })[0] || null;
}

/**
 * Runs a bounded binding query against the game.
 *
 * @param {object} query Query spec {name, pageId, represents, layer, marker, max}.
 * @param {string} objectType Object type.
 * @returns {string[]} Matching IDs (at most query.max).
 */
export function runQuery(query, objectType) {
  const filter = { _type: objectType };
  if (objectType === 'graphic') {
    filter._subtype = 'token';
  }
  if (query.pageId) {
    filter._pageid = query.pageId;
  }
  if (query.name) {
    filter.name = query.name;
  }
  if (query.represents) {
    filter.represents = query.represents;
  }
  if (query.layer) {
    filter.layer = query.layer;
  }
  let found = findObjects(filter);
  if (query.marker) {
    found = found.filter((o) =>
      parseMarkers(o.get('statusmarkers')).some((m) => m.tag === query.marker)
    );
  }
  return found.slice(0, query.max).map((o) => o.id);
}

/**
 * Resolves the bindings of a definition for a new run.
 *
 * @param {object} def Definition snapshot.
 * @param {object} sources Where values come from.
 * @param {string[]} [sources.selected] Selected IDs from the start command.
 * @param {string|null} [sources.eventObjectId] Object of the triggering event.
 * @param {object} [sources.explicit] Explicit IDs per binding (`--bind name=id,id`).
 * @param {object} [sources.params] Resolved parameters.
 * @param {boolean} [sources.unattended] True for schedule/event starts.
 * @returns {{ok: boolean, bindings?: object, errors?: object[]}} Result.
 */
export function resolveBindings(def, sources) {
  const bindings = {};
  const errors = [];
  for (const [name, spec] of Object.entries(def.bindings || {})) {
    const source = pickBindingSource(name, spec, sources);
    if (!source) {
      errors.push({ binding: name, code: 'selectionUnavailable' });
      continue;
    }
    const ids = bindingIds(source.from, source.ids, spec, sources);
    const valid = validTargets(name, spec, ids, errors);
    const max = spec.max ?? 20;
    if (valid.length > max) {
      errors.push({ binding: name, code: 'tooManyTargets', max });
      continue;
    }
    if (valid.length < minTargets(spec, source.from)) {
      errors.push({ binding: name, code: 'noTargets' });
      continue;
    }
    bindings[name] = [...new Set(valid)];
  }
  return errors.length ? { ok: false, errors } : { ok: true, bindings };
}

/**
 * Chooses where a binding's targets come from: explicit IDs, the declared
 * source, or the alternate when a selection is not available.
 *
 * @param {string} name Binding name.
 * @param {object} spec Binding spec.
 * @param {object} sources Where values come from.
 * @returns {{from: string, ids: *}|null} Source and any IDs it already fixes,
 *   or null when a selection is needed but unavailable.
 */
function pickBindingSource(name, spec, sources) {
  const explicit = own(sources.explicit, name);
  if (explicit !== undefined && explicit !== 'selected') {
    return { from: 'explicit', ids: explicit };
  }
  if (spec.from === 'selected' && (sources.unattended || !sources.selected)) {
    if (!spec.alternate) {
      return null;
    }
    const from = spec.alternate.from;
    return { from, ids: from === 'ids' ? spec.alternate.ids || [] : [] };
  }
  return { from: spec.from, ids: [] };
}

/**
 * Returns the candidate IDs for a binding source.
 *
 * @param {string} from Source.
 * @param {*} ids IDs already fixed by the source.
 * @param {object} spec Binding spec.
 * @param {object} sources Where values come from.
 * @returns {*} Candidate IDs.
 */
function bindingIds(from, ids, spec, sources) {
  switch (from) {
    case 'selected':
      return sources.selected || [];
    case 'ids':
      return ids.length ? ids : spec.ids || [];
    case 'event':
      return sources.eventObjectId ? [sources.eventObjectId] : [];
    case 'param': {
      const value = own(sources.params, spec.param);
      return typeof value === 'string' && value ? [value] : [];
    }
    case 'query':
      // Snapshot at start unless the definition asks for per-step evaluation.
      return spec.query.evaluate === 'step' ? [] : runQuery(spec.query, spec.objectType);
    default:
      return ids;
  }
}

/**
 * Checks candidate IDs against the game, recording missing targets.
 *
 * @param {string} name Binding name.
 * @param {object} spec Binding spec.
 * @param {*[]} ids Candidate IDs.
 * @param {object[]} errors Error list to add to.
 * @returns {string[]} Valid IDs.
 */
function validTargets(name, spec, ids, errors) {
  const unique = [...new Set(ids.filter((id) => typeof id === 'string' && id))];
  const valid = [];
  for (const id of unique) {
    const resolved = resolveTargetId(spec.objectType, id);
    if (resolved === null) {
      errors.push({ binding: name, code: 'targetMissing', id });
    } else {
      valid.push(resolved);
    }
  }
  return valid;
}

/**
 * Resolves one candidate ID. A selected token stands for the character it
 * represents when the binding wants characters.
 *
 * @param {string} objectType Object type.
 * @param {string} id Candidate ID.
 * @returns {string|null} Target ID, or null when missing.
 */
function resolveTargetId(objectType, id) {
  const obj = getTarget(objectType, id);
  if (!obj && objectType === 'character' && getTarget('graphic', id)) {
    const character = characterOf(getTarget('graphic', id), 'graphic');
    if (character) {
      return character.id;
    }
  }
  return obj ? id : null;
}

/**
 * Returns the fewest targets a binding needs.
 *
 * @param {object} spec Binding spec.
 * @param {string} from Source actually used.
 * @returns {number} Minimum.
 */
function minTargets(spec, from) {
  if (spec.min !== undefined && spec.min !== null) {
    return spec.min;
  }
  return from === 'none' || spec.from === 'none' || spec.query?.evaluate === 'step' ? 0 : 1;
}

/**
 * Parses a token's `sides` into image URLs.
 *
 * @param {object} token Roll20 graphic.
 * @returns {string[]} Side image URLs.
 */
export function tokenSides(token) {
  return toText(token.get('sides'))
    .split('|')
    .filter(Boolean)
    .map((side) => {
      try {
        return decodeURIComponent(side);
      } catch {
        return side;
      }
    });
}

/**
 * Converts a library image URL into the form the API may write to `imgsrc`
 * (the `thumb` size). Marketplace and external images cannot be set by the
 * API, so they return null.
 *
 * @param {string} url Image URL.
 * @returns {string|null} Writable URL, or null.
 */
export function writableImage(url) {
  const match =
    /^(https:\/\/s3\.amazonaws\.com\/files\.d20\.io\/images\/(?:.*?)\/)(?:thumb|med|original|max)([^?]*)(\?[^?]+)?$/.exec(
      toText(url)
    );
  if (!match) {
    const alt =
      /^(https:\/\/files\.d20\.io\/images\/(?:.*?)\/)(?:thumb|med|original|max)([^?]*)(\?[^?]+)?$/.exec(
        toText(url)
      );
    if (!alt) {
      return null;
    }
    const altQuery = alt[3] || `?${Date.now()}`;
    return `${alt[1]}thumb${alt[2]}${altQuery}`;
  }
  const query = match[3] || `?${Date.now()}`;
  return `${match[1]}thumb${match[2]}${query}`;
}

/**
 * Returns a token's current side as a 0-based index.
 *
 * @param {object} token Roll20 graphic.
 * @returns {number} Index.
 */
export function currentSideIndex(token) {
  const raw = Number(token.get('currentSide'));
  return Number.isInteger(raw) && raw >= 0 ? raw : 0;
}

/**
 * Returns a compact label for an object.
 *
 * @param {string} id Object ID.
 * @returns {string} Name, or the ID.
 */
export function targetLabel(id) {
  const found = findAnyTarget(id);
  if (!found) {
    return id;
  }
  const name = toText(found.obj.get(labelProperty(found.type)));
  return name || id;
}

/**
 * Returns the property that holds an object's display label.
 *
 * @param {string} type Object type.
 * @returns {string} Property name.
 */
function labelProperty(type) {
  if (type === 'player') {
    return 'displayname';
  }
  if (type === 'jukeboxtrack') {
    return 'title';
  }
  return 'name';
}

/**
 * Normalises a recipients spec into whisper names and player IDs.
 *
 * @param {object} to Recipients spec.
 * @param {object} inst Instance (for bindings and initiator).
 * @returns {{gm: boolean, players: string[]}} Recipients.
 */
export function resolveRecipients(to, inst) {
  const result = { gm: Boolean(to?.gm), players: [] };
  if (!isRecord(to)) {
    return result;
  }
  if (Array.isArray(to.players)) {
    result.players.push(...to.players.filter((p) => getObject('player', p)));
  }
  if (to.initiator && inst.initiatorPlayerId) {
    result.players.push(inst.initiatorPlayerId);
  }
  for (const key of ['binding', 'controllers']) {
    if (to[key]) {
      for (const id of own(inst.bindings, to[key]) || []) {
        const found = findAnyTarget(id);
        if (found?.type === 'player') {
          result.players.push(id);
        } else if (found) {
          result.players.push(...controllersOf(found.obj, found.type).filter((p) => p !== 'all'));
        }
      }
    }
  }
  result.players = [...new Set(result.players)];
  return result;
}
