// Catches hit point damage that Roll20 never reports. Roll20 raises no
// change:graphic event when another Mod (AlterBars, for example) sets a token
// bar, so the hit points of tokens on the pages someone is on are remembered
// and looked at again shortly after each Mod command, and when a linked
// attribute changes.

import { BAR_CHECK_DELAYS_MS } from './constants.js';
import { hpBar, readHp } from './hp.js';
import { getSettings, isPageOff } from './state.js';
import { judgeHp, noteHp, seenHp } from './triggers.js';
import { isRecord, isToken, toNumber, toText } from './utils.js';

// Checks already waiting, by the time they fall due, so a burst of commands
// does not queue a check each.
const pending = new Set();

/**
 * Lists the pages someone is on: the players' page, each page a player has
 * been moved to on their own, and the page each GM who is online is looking at.
 *
 * @returns {string[]} Page IDs.
 */
function watchedPages() {
  const campaign = Campaign();
  const pages = new Set([toText(campaign.get('playerpageid'))]);
  const own = campaign.get('playerspecificpages');
  if (isRecord(own)) {
    Object.values(own).forEach((id) => pages.add(toText(id)));
  }
  for (const player of findObjs({ _type: 'player', _online: true })) {
    if (playerIsGM(player.id)) {
      pages.add(toText(player.get('_lastpage')));
    }
  }
  pages.delete('');
  return [...pages].filter((id) => !isPageOff(id));
}

/**
 * Lists the tokens being watched.
 *
 * @returns {object[]} Tokens on the token layer of the pages someone is on.
 */
function watchedTokens() {
  return watchedPages().flatMap((pageId) =>
    findObjs({ _type: 'graphic', _pageid: pageId, _subtype: 'token', layer: 'objects' })
  );
}

/**
 * Looks for hit points that changed without an event and judges each change.
 *
 * @returns {void}
 */
export function checkBars() {
  const settings = getSettings();
  if (!settings.enabled || !settings.watch) {
    return;
  }
  for (const token of watchedTokens()) {
    const before = seenHp(token.id);
    if (before === undefined) {
      noteHp(token);
    } else if (readHp(token).value !== before) {
      judgeHp(token, before);
    }
  }
}

/**
 * After a Mod command, looks again once other Mods have had time to act
 * (AlterBars waits for a dice roll before it sets the bar).
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function handleApiCommand(msg) {
  const settings = getSettings();
  if (msg?.type !== 'api' || !settings.enabled || !settings.watch) {
    return;
  }
  // Remember tokens not seen yet, before the other Mod changes them.
  for (const token of watchedTokens()) {
    if (seenHp(token.id) === undefined) {
      noteHp(token);
    }
  }
  for (const delay of BAR_CHECK_DELAYS_MS) {
    if (!pending.has(delay)) {
      pending.add(delay);
      setTimeout(() => {
        pending.delete(delay);
        try {
          checkBars();
        } catch (e) {
          log(`BloodAndHonor: bar check failed: ${e?.stack || e}`);
        }
      }, delay);
    }
  }
}

/**
 * A linked hit point attribute changed (by a Mod, a sheet or a person):
 * judges the tokens that show it. The bar may not show the new value yet, so
 * the attribute's value is used.
 *
 * @param {object} attr Roll20 attribute.
 * @param {object} prev Previous attribute values.
 * @returns {void}
 */
export function handleAttributeChange(attr, prev) {
  const settings = getSettings();
  if (!settings.enabled || !settings.watch) {
    return;
  }
  const characterId = toText(attr.get('_characterid'));
  const before = toNumber(prev?.current);
  const after = toNumber(attr.get('current'));
  if (!characterId || before === null || after === null || before === after) {
    return;
  }
  const link = `bar${hpBar()}_link`;
  const name = toText(attr.get('name'));
  for (const token of findObjs({ _type: 'graphic', represents: characterId })) {
    const linked = toText(token.get(link));
    if (isToken(token) && linked && (linked === attr.id || linked === name)) {
      judgeHp(token, before, { now: after });
    }
  }
}
