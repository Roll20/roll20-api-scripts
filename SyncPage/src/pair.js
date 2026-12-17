// Joining pages to a group. Objects already on a page (from Roll20's
// Duplicate Page, which keeps marketplace art the API cannot copy) are paired
// with the group's objects; anything missing is copied; anything extra is a
// leftover, handled by the pairLeftovers setting.

import {
  buildButton,
  buildButtonGrid,
  buildButtonRows,
  buildSecondaryButton,
  whisper,
} from './chat.js';

// Width of the Copy and Keep here buttons beside each unmatched object.
const LEFTOVER_BUTTON_PX = 72;
import { COMMAND } from './constants.js';
import { createCopy, fingerprint, readProps } from './copy.js';
import {
  addPage,
  linkOf,
  markPageOnly,
  newLink,
  objectsOnPage,
  pageName,
  setLinkObject,
} from './groups.js';
import { t } from './i18n.js';
import { createRequest } from './requests.js';
import { getLang, getSetting } from './state.js';
import { copyPageSettings, layerExcluded, mirrorNew } from './sync.js';
import { escapeForChat, toText, truncate } from './utils.js';

/**
 * Returns the objects on a page that belong to no link and should be.
 *
 * @param {object} group Group.
 * @param {string} pageId Page ID.
 * @returns {object[]} Objects.
 */
export function unlinkedOn(group, pageId) {
  return objectsOnPage(pageId).filter(
    (o) => !linkOf(o.id) && !group.pageOnly.includes(o.id) && !layerExcluded(group, o.get('layer'))
  );
}

/**
 * Links every unlinked object on a page as a link of its own (no copies).
 * Used for the source page when a group is made.
 *
 * @param {object} group Group.
 * @param {string} pageId Page ID.
 * @returns {number} How many were linked.
 */
export function adoptPage(group, pageId) {
  let n = 0;
  for (const obj of unlinkedOn(group, pageId)) {
    newLink(
      group,
      obj.get('_type'),
      { [pageId]: obj.id },
      fingerprint(obj.get('_type'), readProps(obj))
    );
    n += 1;
  }
  return n;
}

/**
 * Returns the object that stands for a link: the source page's, or else the
 * first that still exists.
 *
 * @param {object} group Group.
 * @param {object} link Link.
 * @returns {object|null} Object.
 */
export function referenceOf(group, link) {
  const first = link.objects[group.source] ? getObj(link.type, link.objects[group.source]) : null;
  if (first) {
    return first;
  }
  for (const id of Object.values(link.objects)) {
    const obj = getObj(link.type, id);
    if (obj) {
      return obj;
    }
  }
  return null;
}

const distance = (a, b) =>
  Math.hypot(
    (Number(a.get('left')) || 0) - (Number(b.get('left')) || 0),
    (Number(a.get('top')) || 0) - (Number(b.get('top')) || 0)
  );

/**
 * Pairs a page's unlinked objects with the group's links, then copies what
 * is missing.
 *
 * @param {object} group Group.
 * @param {string} pageId Page to pair (not the source).
 * @param {object} [options] Options.
 * @param {boolean} [options.copyMissing=true] Copy links with no partner on the page.
 * @returns {{paired: number, copied: number, failed: number, leftovers: object[]}} Result.
 */
export function pairPage(group, pageId, { copyMissing = true } = {}) {
  const candidates = unlinkedOn(group, pageId);
  const taken = new Set();
  const unmatched = pairByFingerprint(group, pageId, candidates, taken);
  const stillUnmatched = unmatched.filter(
    (item) => !pairMovedToken(group, pageId, item, candidates, taken)
  );
  const paired = taken.size;
  const { copied, failed } = copyMissing
    ? copyUnmatched(group, pageId, stillUnmatched)
    : { copied: 0, failed: 0 };
  return { paired, copied, failed, leftovers: candidates.filter((o) => !taken.has(o.id)) };
}

/**
 * Pairs each link with no partner on the page to an unlinked object with the
 * same fingerprint.
 *
 * @param {object} group Group.
 * @param {string} pageId Page ID.
 * @param {object[]} candidates Unlinked objects on the page.
 * @param {Set<string>} taken IDs paired so far; updated.
 * @returns {{linkId: string, link: object, ref: object}[]} Links still unmatched.
 */
function pairByFingerprint(group, pageId, candidates, taken) {
  const byPrint = new Map();
  for (const obj of candidates) {
    const print = fingerprint(obj.get('_type'), readProps(obj));
    if (!byPrint.has(print)) {
      byPrint.set(print, []);
    }
    byPrint.get(print).push(obj);
  }
  const unmatched = [];
  for (const [linkId, link] of Object.entries(group.links)) {
    const ref =
      link.objects[pageId] || group.hidden[linkId]?.[pageId] ? null : referenceOf(group, link);
    if (!ref) {
      continue;
    }
    const print = fingerprint(link.type, readProps(ref));
    const match = (byPrint.get(print) || []).find((o) => !taken.has(o.id));
    if (match) {
      taken.add(match.id);
      setLinkObject(group, linkId, pageId, match.id);
    } else {
      unmatched.push({ linkId, link, ref });
    }
  }
  return unmatched;
}

/**
 * Pairs a token moved since the copy was made: same character and name,
 * nearest wins.
 *
 * @param {object} group Group.
 * @param {string} pageId Page ID.
 * @param {{linkId: string, link: object, ref: object}} item Unmatched link.
 * @param {object[]} candidates Unlinked objects on the page.
 * @param {Set<string>} taken IDs paired so far; updated.
 * @returns {boolean} Whether it was paired.
 */
function pairMovedToken(group, pageId, item, candidates, taken) {
  const { ref } = item;
  if (item.link.type !== 'graphic' || !toText(ref.get('represents'))) {
    return false;
  }
  const options = candidates.filter(
    (o) =>
      !taken.has(o.id) &&
      o.get('_type') === 'graphic' &&
      o.get('represents') === ref.get('represents') &&
      o.get('name') === ref.get('name')
  );
  options.sort((a, b) => distance(a, ref) - distance(b, ref));
  if (!options[0]) {
    return false;
  }
  taken.add(options[0].id);
  setLinkObject(group, item.linkId, pageId, options[0].id);
  return true;
}

/**
 * Copies links that found no partner onto the page, skipping excluded layers.
 *
 * @param {object} group Group.
 * @param {string} pageId Page ID.
 * @param {{linkId: string, link: object, ref: object}[]} items Unmatched links.
 * @returns {{copied: number, failed: number}} Counts.
 */
function copyUnmatched(group, pageId, items) {
  let copied = 0;
  let failed = 0;
  for (const { linkId, link, ref } of items) {
    if (layerExcluded(group, ref.get('layer'))) {
      continue;
    }
    const { obj } = createCopy(link.type, readProps(ref), pageId);
    if (obj) {
      setLinkObject(group, linkId, pageId, obj.id);
      copied += 1;
    } else {
      failed += 1;
    }
  }
  return { copied, failed };
}

/**
 * Deals with objects that matched nothing, following pairLeftovers.
 *
 * @param {object} group Group.
 * @param {string} pageId Page ID.
 * @param {object[]} leftovers Objects.
 * @param {string} [gm] GM to ask.
 * @returns {{copied: number, kept: number, asked: number}} What happened.
 */
export function handleLeftovers(group, pageId, leftovers, gm) {
  const out = { copied: 0, kept: 0, asked: 0 };
  if (!leftovers.length) {
    return out;
  }
  const mode = getSetting('pairLeftovers', group);
  if (mode === 'copy') {
    leftovers.forEach((o) => mirrorNew(group, o));
    out.copied = leftovers.length;
    return out;
  }
  if (mode === 'leave') {
    leftovers.forEach((o) => markPageOnly(group, o.id));
    out.kept = leftovers.length;
    return out;
  }
  const lang = getLang();
  const ids = leftovers.map((o) => o.id);
  const all = createRequest('leftover', gm, { groupId: group.id, ids });
  const rows = leftovers.slice(0, 10).map((o) => {
    const one = createRequest('leftover', gm, { groupId: group.id, ids: [o.id] });
    const label = truncate(
      o.get('name') || o.get('text') || t(`types.${o.get('_type')}`, lang),
      30
    );
    return {
      label,
      buttons: [
        buildSecondaryButton(t('buttons.copy', lang), `${COMMAND} request ${one} copy`),
        buildSecondaryButton(t('buttons.keepHere', lang), `${COMMAND} request ${one} keep`),
      ],
    };
  });
  const more =
    leftovers.length > 10
      ? `<div>${escapeForChat(t('messages.andMore', lang, { count: leftovers.length - 10 }))}</div>`
      : '';
  whisper(gm || null, t('titles.leftovers', lang), [
    `<div>${escapeForChat(t('messages.leftovers', lang, { count: leftovers.length, page: pageName(pageId) }))}</div>`,
    // Two columns of buttons, Copy and Keep here, one width and height each
    buildButtonRows(rows, [LEFTOVER_BUTTON_PX, LEFTOVER_BUTTON_PX]),
    more,
    buildButtonGrid([
      buildButton(t('buttons.copyAll', lang), `${COMMAND} request ${all} copy`),
      buildSecondaryButton(t('buttons.keepAll', lang), `${COMMAND} request ${all} keep`),
    ]),
  ]);
  out.asked = leftovers.length;
  return out;
}

/**
 * Adds a page to a group: pairs, copies what is missing and deals with
 * leftovers.
 *
 * @param {object} group Group.
 * @param {string} pageId Page ID.
 * @param {string} [gm] GM to ask about leftovers.
 * @returns {object} Counts.
 */
export function joinPage(group, pageId, gm) {
  addPage(group, pageId);
  // Objects made on the source while it was alone have no link yet.
  adoptPage(group, group.source);
  copyPageSettings(group, { only: pageId });
  const result = pairPage(group, pageId);
  const left = handleLeftovers(group, pageId, result.leftovers, gm);
  return {
    ...result,
    leftovers: result.leftovers.length,
    leftoversCopied: left.copied,
    leftoversKept: left.kept,
  };
}
