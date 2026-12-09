// Carrying a 0.1.x set-up over: pages named "<name>_synced" become a group
// named <name>, 0.1.x's object links are kept where both objects still
// exist, and its show/hide flags in GM Notes become per-copy visibility.

import { COMMAND_ALIASES, LEGACY_STATE_KEY, SYNC_TYPES } from './constants.js';
import { createGroup, findAny, groupOfPage, linkOf, newLink, setLinkObject } from './groups.js';
import { adoptPage, pairPage } from './pair.js';
import { fingerprint, readProps } from './copy.js';
import { getState, setSetting } from './state.js';
import { isRecord, toText } from './utils.js';
import { hideCopy } from './visibility.js';

const SUFFIX = /_synced$/i;
const FLAG_TEXT = /(%3Cbr%3E|<br\s*\/?>)?(show|hide)_(here|others)(undefined)?/gi;

/**
 * Reads 0.1.x's flags from a token's GM Notes.
 *
 * @param {string} notes GM Notes.
 * @returns {Set<string>} Flags such as `hide_here`.
 */
function readFlags(notes) {
  const out = new Set();
  const text = toText(notes);
  for (const m of text.matchAll(/(show|hide)_(here|others)/gi)) {
    out.add(`${m[1].toLowerCase()}_${m[2].toLowerCase()}`);
  }
  return out;
}

/**
 * Removes 0.1.x's flags (and the "undefined" its bug wrote) from GM Notes.
 *
 * @param {string} notes GM Notes.
 * @returns {string} Clean notes.
 */
export function stripFlags(notes) {
  return toText(notes)
    .replaceAll(FLAG_TEXT, '')
    .replace(/^(%3Cbr%3E)+/i, '');
}

/**
 * Migrates 0.1.x's set-up once.
 *
 * @returns {{groups: number, links: number, hidden: number, trueCopy: boolean}|null}
 *   What was carried over, or null when there was nothing (or it was done before).
 */
export function migrateLegacy() {
  const s = getState();
  if (s.notices.migrated) {
    return null;
  }
  const legacy = isRecord(state[LEGACY_STATE_KEY]) ? state[LEGACY_STATE_KEY] : null;
  const pages = findObjs({ _type: 'page' });
  const copies = pages.filter((p) => SUFFIX.test(toText(p.get('name'))));
  if (!legacy && !copies.length) {
    s.notices.migrated = true;
    return null;
  }
  const result = { groups: 0, links: 0, hidden: 0, trueCopy: false };
  applyLegacyConfig(s, legacy, result);
  for (const entry of legacyGroups(pages, copies)) {
    migrateGroup(entry, legacy, result);
  }
  // Links the loops above may have made point at objects from every page.
  for (const group of Object.values(s.groups)) {
    for (const [linkId, link] of Object.entries(group.links)) {
      for (const [pageId, objId] of Object.entries(link.objects)) {
        setLinkObject(group, linkId, pageId, objId);
      }
    }
  }
  s.notices.migrated = true;
  return result;
}

/**
 * Carries over 0.1.x's config: its custom command, Reload Refresh and True
 * Copy.
 *
 * @param {object} s State.
 * @param {object|null} legacy 0.1.x state.
 * @param {object} result Migration result; updated.
 * @returns {void}
 */
function applyLegacyConfig(s, legacy, result) {
  const config = isRecord(legacy?.config) ? legacy.config : {};
  const command = toText(config.command).toLowerCase();
  if (command && !COMMAND_ALIASES.includes(`!${command}`) && /^[a-z0-9_-]+$/.test(command)) {
    s.aliases.push(`!${command}`);
  }
  if (config.refresh_sync === false) {
    setSetting('repairOnStart', 'off');
  }
  if (config.true_copy === true) {
    result.trueCopy = true;
    s.notices.trueCopy = true;
  }
}

/**
 * Groups "<name>_synced" pages with the page called exactly <name>.
 *
 * @param {object[]} pages Every page.
 * @param {object[]} copies Pages named "<name>_synced".
 * @returns {{base: string, original: object, copies: object[]}[]} Groups to make.
 */
function legacyGroups(pages, copies) {
  const byBase = new Map();
  for (const copy of copies) {
    const base = toText(copy.get('name')).replace(SUFFIX, '').trim();
    const original = pages.find(
      (p) =>
        toText(p.get('name')).toLowerCase() === base.toLowerCase() &&
        !SUFFIX.test(toText(p.get('name')))
    );
    if (!original || groupOfPage(copy.id)) {
      continue;
    }
    if (!byBase.has(original.id)) {
      byBase.set(original.id, { base, original, copies: [] });
    }
    byBase.get(original.id).copies.push(copy);
  }
  return [...byBase.values()];
}

/**
 * Makes one group from 0.1.x pages: keeps 0.1.x's links, pairs the rest and
 * turns GM Notes flags into hides.
 *
 * @param {{base: string, original: object, copies: object[]}} entry Group to make.
 * @param {object|null} legacy 0.1.x state.
 * @param {object} result Migration result; updated.
 * @returns {void}
 */
function migrateGroup({ base, original, copies: list }, legacy, result) {
  const group = groupOfPage(original.id) || createGroup(base, original.id);
  result.groups += 1;
  for (const copy of list) {
    if (!group.pages.includes(copy.id)) {
      group.pages.push(copy.id);
    }
  }
  // 0.1.x's own links, where every object still exists.
  const old = isRecord(legacy?.synced_pages) ? legacy.synced_pages[base.toLowerCase()] : null;
  for (const ids of Array.isArray(old) ? old : []) {
    if (Array.isArray(ids) && keepLegacyLink(group, original.id, ids)) {
      result.links += 1;
    }
  }
  // Everything else is matched the 1.0 way. Copies 0.1.x rebuilt on every
  // start sit where their originals are, so they pair by fingerprint.
  adoptPage(group, original.id);
  for (const copy of list) {
    pairPage(group, copy.id, { copyMissing: true });
  }
  // GM Notes flags become per-copy visibility.
  for (const [linkId, link] of Object.entries(group.links)) {
    if (link.type !== 'graphic') {
      continue;
    }
    for (const [pageId, objId] of Object.entries({ ...link.objects })) {
      result.hidden += migrateFlags(group, linkId, pageId, getObj('graphic', objId));
    }
  }
}

/**
 * Keeps one of 0.1.x's links when its original and at least one copy still
 * exist.
 *
 * @param {object} group Group.
 * @param {string} originalId Original page ID.
 * @param {string[]} ids 0.1.x object IDs.
 * @returns {boolean} Whether a link was made.
 */
function keepLegacyLink(group, originalId, ids) {
  const objs = ids
    .map((id) => findAny(toText(id)))
    .filter(
      (o) =>
        o &&
        SYNC_TYPES.includes(o.get('_type')) &&
        group.pages.includes(o.get('_pageid')) &&
        !linkOf(o.id)
    );
  const first = objs.find((o) => o.get('_pageid') === originalId);
  if (!first) {
    return false;
  }
  const type = first.get('_type');
  const objects = {};
  for (const o of objs) {
    if (!objects[o.get('_pageid')] && o.get('_type') === type) {
      objects[o.get('_pageid')] = o.id;
    }
  }
  if (Object.keys(objects).length < 2) {
    return false;
  }
  newLink(group, type, objects, fingerprint(type, readProps(first)));
  return true;
}

/**
 * Turns a token's 0.1.x Show/Hide flags into hides, and removes them from its
 * GM Notes.
 *
 * @param {object} group Group.
 * @param {string} linkId Link ID.
 * @param {string} pageId Page the token is on.
 * @param {object|undefined} obj Token.
 * @returns {number} Copies hidden.
 */
function migrateFlags(group, linkId, pageId, obj) {
  if (!obj) {
    return 0;
  }
  const notes = toText(obj.get('gmnotes'));
  const flags = readFlags(notes);
  if (!flags.size) {
    return 0;
  }
  const targets = [];
  if (flags.has('hide_here')) {
    targets.push(pageId);
  }
  if (flags.has('hide_others') && !flags.has('show_here')) {
    targets.push(...group.pages.filter((p) => p !== pageId));
  }
  const hidden = targets.filter((p) => hideCopy(group, linkId, p).ok).length;
  obj.set('gmnotes', stripFlags(notes));
  return hidden;
}
