// A trap's settings: JSON in the trap token's GM notes, as in 3.x, because
// trap themes read and write them there.
//
// 3.x failed with "invalid TrapEffect JSON" whenever the notes were not plain
// JSON. Jumpgate's GM notes editor wraps text in <p> tags and turns quotes
// into &quot;, and Legacy stored notes URI-encoded, so the reader below tries
// each form. The last settings that read correctly are kept in state, so a bad
// edit never loses a trap.

import {
  COMMAND_TARGETS,
  REVEAL_LAYERS,
  SCENERY_OPS,
  TOKENMOD_TARGETS,
  WHEN_LIST,
} from './constants.js';
import { getState } from './state.js';
import { decodeEntities, isRecord, toNumber, toText } from './utils.js';

/**
 * Removes HTML tags. Only real tags are removed (a letter after "<"), so text
 * such as "a < b" inside a message is kept.
 *
 * @param {string} text Text.
 * @returns {string} Text without tags.
 */
function stripTags(text) {
  return text
    .replaceAll(/<br\s*\/?>/gi, ' ')
    .replaceAll(/<\/p>\s*<p[^>]*>/gi, ' ')
    .replaceAll(/<\/?[a-z][^>]*>/gi, '');
}

/**
 * Undoes JavaScript's old escape() (%XX and %uXXXX), which some 3.x notes
 * were stored with, without the deprecated unescape().
 *
 * @param {string} text Text.
 * @returns {string} Unescaped text.
 */
function unescapeLegacy(text) {
  return String(text).replaceAll(/%u([0-9a-f]{4})|%([0-9a-f]{2})/gi, (match, wide, narrow) =>
    String.fromCodePoint(Number.parseInt(wide || narrow, 16))
  );
}

/**
 * Returns the forms the notes may be stored in, most likely first.
 *
 * @param {string} notes Raw GM notes.
 * @returns {string[]} Candidate JSON texts.
 */
function candidates(notes) {
  const out = [];
  const add = (text) => {
    const clean = decodeEntities(stripTags(text)).replaceAll(' ', ' ').trim();
    if (!out.includes(clean)) {
      out.push(clean);
    }
  };
  add(notes);
  try {
    add(decodeURIComponent(notes));
  } catch {
    // Not URI-encoded.
  }
  try {
    add(unescapeLegacy(notes));
  } catch {
    // Not escaped.
  }
  // Some editors turn straight quotes into curly ones.
  for (const text of out.slice()) {
    if (/[“”]/.test(text)) {
      add(text.replaceAll(/[“”]/g, '"'));
    }
  }
  return out;
}

/**
 * Describes where JSON.parse gave up, for the GM.
 *
 * @param {string} text JSON text.
 * @param {Error} err Parse error.
 * @returns {{position: number|null, near: string}} Where and nearby text.
 */
function whereFailed(text, err) {
  const match = /position (\d+)/i.exec(String(err?.message));
  const position = match ? Number(match[1]) : null;
  const near =
    position === null ? text.slice(0, 40) : text.slice(Math.max(0, position - 20), position + 20);
  return { position, near };
}

/**
 * Reads a trap's settings from its GM notes.
 *
 * @param {object} trap Trap token.
 * @returns {{ok: boolean, config: object, error?: object, text?: string}} Result.
 */
export function parseConfig(trap) {
  const notes = toText(trap.get('gmnotes'));
  if (!notes) {
    return { ok: true, config: {}, text: '' };
  }
  let firstError = null;
  for (const text of candidates(notes)) {
    if (!text) {
      return { ok: true, config: {}, text: '' };
    }
    try {
      const config = JSON.parse(text);
      if (!isRecord(config)) {
        firstError = firstError || { key: 'config.notObject' };
        continue;
      }
      return { ok: true, config, text };
    } catch (err) {
      firstError = firstError || { key: 'config.badJson', vars: whereFailed(text, err) };
    }
  }
  return { ok: false, config: {}, error: firstError };
}

/**
 * Reads a trap's settings. When the notes cannot be read, the last settings
 * that read correctly are used instead.
 *
 * @param {object} trap Trap token.
 * @returns {{config: object, ok: boolean, fallback: boolean, error?: object}} Result.
 */
export function readConfig(trap) {
  const result = parseConfig(trap);
  const s = getState();
  if (result.ok) {
    const text = JSON.stringify(result.config);
    if (s.lastGood[trap.id] !== text) {
      s.lastGood[trap.id] = text;
    }
    return { config: result.config, ok: true, fallback: false };
  }
  const saved = s.lastGood[trap.id];
  if (saved) {
    try {
      return { config: JSON.parse(saved), ok: false, fallback: true, error: result.error };
    } catch {
      // Fall through.
    }
  }
  return { config: {}, ok: false, fallback: false, error: result.error };
}

/**
 * Puts a trap's last good settings back into its GM notes.
 *
 * @param {object} trap Trap token.
 * @returns {boolean} True when there were settings to put back.
 */
export function restoreLastGood(trap) {
  const saved = getState().lastGood[trap.id];
  if (!saved) {
    return false;
  }
  trap.set('gmnotes', saved);
  return true;
}

const isString = (v) => v === undefined || typeof v === 'string';
const isBool = (v) => v === undefined || typeof v === 'boolean';
const isIdList = (v) =>
  v === undefined || (Array.isArray(v) && v.every((id) => typeof id === 'string'));
const isNumberish = (v) => v === undefined || v === '' || toNumber(v) !== null;
const isVector = (v) =>
  v === undefined || (Array.isArray(v) && v.length >= 2 && v.every((n) => toNumber(n) !== null));
const oneOf = (list) => (v) => v === undefined || list.includes(v);

// Checks for the fields the core reads. Theme fields are left to the theme.
const FIELD_CHECKS = {
  type: isString,
  message: isString,
  notes: isString,
  detectMessage: isString,
  sound: isString,
  tokenMod: isString,
  gmOnly: isBool,
  destroyable: isBool,
  revealWhenSpotted: isBool,
  delay: isNumberish,
  searchDist: isNumberish,
  stopAt: oneOf(['center', 'edge', 'none']),
  revealLayer: oneOf(['map', 'objects', '', null]),
  triggerPaths: (v) => v === undefined || v === 'none' || isIdList(v),
  effectShape: (v) =>
    v === undefined ||
    ['self', 'burst', 'circle', 'rectangle', 'square'].includes(v) ||
    (Array.isArray(v) && v.every((id) => typeof id === 'string')),
  ignores: isIdList,
  triggers: (v) => v === undefined || typeof v === 'string' || isIdList(v),
  api: (v) => v === undefined || typeof v === 'string' || isIdList(v),
  fx: (v) =>
    v === undefined ||
    (isRecord(v) && typeof v.name === 'string' && isVector(v.offset) && isVector(v.direction)),
  areaOfEffect: (v) =>
    v === undefined || (isRecord(v) && typeof v.name === 'string' && isVector(v.direction)),
  kaboom: (v) => v === undefined || isRecord(v),
  tokenModTarget: oneOf(TOKENMOD_TARGETS),
  tokenModTokens: isIdList,
  tokenModWhen: oneOf(WHEN_LIST),
  apiTarget: oneOf(COMMAND_TARGETS),
  apiTokens: isIdList,
  apiWhen: oneOf(WHEN_LIST),
  reveal: (v) =>
    v === undefined ||
    (isRecord(v) &&
      isIdList(v.art) &&
      isBool(v.onDetect) &&
      isBool(v.onActivate) &&
      oneOf([...REVEAL_LAYERS, undefined])(v.layer)),
  scenery: (v) =>
    v === undefined ||
    (Array.isArray(v) &&
      v.every(
        (a) =>
          isRecord(a) &&
          isIdList(a.tokens) &&
          SCENERY_OPS.includes(a.op) &&
          isBool(a.reset) &&
          (a.op !== 'side' || toNumber(a.side) !== null)
      )),
  task: (v) => v === undefined || (isRecord(v) && typeof v.name === 'string'),
  condition: (v) =>
    v === undefined ||
    (isRecord(v) &&
      typeof v.name === 'string' &&
      isNumberish(v.rounds) &&
      oneOf(WHEN_LIST)(v.when)),
  locks: (v) =>
    v === undefined ||
    (Array.isArray(v) &&
      v.every((l) => isRecord(l) && typeof l.id === 'string' && isNumberish(l.margin))),
};

/**
 * Checks the core fields of a trap's settings.
 *
 * @param {*} config Settings.
 * @returns {string[]} Names of fields with values the Mod cannot use.
 */
export function validateConfig(config) {
  if (!isRecord(config)) {
    return ['(settings)'];
  }
  return Object.entries(FIELD_CHECKS)
    .filter(([field, check]) => {
      try {
        return !check(config[field]);
      } catch {
        return true;
      }
    })
    .map(([field]) => field);
}

/**
 * Saves a trap's settings when they pass the checks.
 *
 * @param {object} trap Trap token.
 * @param {object} config Settings.
 * @returns {{ok: boolean, fields: string[]}} Result; fields lists the bad ones.
 */
export function writeConfig(trap, config) {
  const fields = validateConfig(config);
  if (fields.length) {
    return { ok: false, fields };
  }
  const text = JSON.stringify(config);
  trap.set('gmnotes', text);
  getState().lastGood[trap.id] = text;
  return { ok: true, fields: [] };
}
