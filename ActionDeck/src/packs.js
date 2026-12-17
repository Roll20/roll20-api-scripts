// Packs: the data that describes one character sheet. The engine reads
// everything game-specific from here. Packs are built in, or loaded by the
// GM from a handout, which is how a pack is changed or a new sheet is
// supported without a new version of ActionDeck.

import { HANDOUT_ICON, HANDOUT_ICON_PATH, HANDOUT_PACK_PREFIX } from './constants.js';
import generic from './packs/generic.js';
import pf2eRoll20 from './packs/pf2e-roll20.js';
import { hasAttr } from './sheet.js';
import { getSettings, getState } from './state.js';
import { ensureIcon, escapeHtml, isRecord, ownValue, toText } from './utils.js';

export const BUILT_IN_PACKS = Object.freeze({
  [pf2eRoll20.id]: pf2eRoll20,
  [generic.id]: generic,
});

/**
 * Returns every pack: the built-in ones, with packs loaded from handouts
 * added. A loaded pack replaces a built-in pack with the same ID.
 *
 * @returns {Record<string, object>} Packs by ID.
 */
export function allPacks() {
  return { ...BUILT_IN_PACKS, ...getState().packs };
}

/**
 * Returns the pack for a character: the one chosen in settings, or the first
 * pack whose marker attributes the character has.
 *
 * @param {string} charId Character ID.
 * @returns {object} Pack.
 */
export function packFor(charId) {
  const packs = allPacks();
  const chosen = getSettings().pack;
  if (chosen !== 'auto' && ownValue(packs, chosen)) {
    return packs[chosen];
  }
  const found = Object.values(packs).find((pack) =>
    pack.detect.some((name) => hasAttr(charId, name))
  );
  return found || packs.generic;
}

/**
 * Checks the sections of a pack read from a handout.
 *
 * @param {*} raw The pack's sections.
 * @returns {{sections?: object, error?: string}} The sections, or which one is wrong.
 */
function checkSections(raw) {
  const sections = {};
  for (const [key, def] of Object.entries(isRecord(raw) ? raw : {})) {
    if (!isRecord(def) || !toText(def.nameField) || !Array.isArray(def.buttons)) {
      return { error: `sections.${key}` };
    }
    const buttons = def.buttons.filter(
      (b) => isRecord(b) && toText(b.id) && toText(b.label) && toText(b.roll)
    );
    if (buttons.length !== def.buttons.length || !buttons.some((b) => b.id === 'main')) {
      return { error: `sections.${key}.buttons` };
    }
    sections[key] = { ...def, label: toText(def.label) || key, buttons };
  }
  return { sections };
}

/**
 * Checks a pack read from a handout and fills in the parts it leaves out.
 *
 * @param {*} raw Parsed JSON.
 * @returns {{pack?: object, error?: string}} The pack, or what is wrong with it.
 */
export function checkPack(raw) {
  if (!isRecord(raw)) {
    return { error: 'not an object' };
  }
  const id = toText(raw.id);
  if (!/^[\w-]{1,40}$/.test(id) || id === 'auto') {
    return { error: 'id' };
  }
  const { sections, error } = checkSections(raw.sections);
  if (error) {
    return { error };
  }
  const record = (value) => (isRecord(value) ? value : {});
  return {
    pack: {
      id,
      name: toText(raw.name) || id,
      detect: Array.isArray(raw.detect) ? raw.detect.map(toText).filter(Boolean) : [],
      whisperAttr: toText(raw.whisperAttr),
      npc: isRecord(raw.npc) && toText(raw.npc.attr) ? raw.npc : null,
      rolls: record(raw.rolls),
      defaults: record(raw.defaults),
      sections,
      checks: record(raw.checks),
      items: isRecord(raw.items) && toText(raw.items.section) ? raw.items : null,
      resources: record(raw.resources),
      scanResources: Array.isArray(raw.scanResources) ? raw.scanResources.map(toText) : [],
      recipes: record(raw.recipes),
      outcome: isRecord(raw.outcome) && toText(raw.outcome.roll) ? raw.outcome : null,
      templates: isRecord(raw.templates) ? raw.templates : null,
    },
  };
}

/**
 * Drops every tag: each "<" up to the next ">". A "<" with no ">" after it is kept.
 *
 * @param {string} text HTML.
 * @returns {string} Text without tags.
 */
function stripTags(text) {
  let out = '';
  let at = 0;
  for (;;) {
    const open = text.indexOf('<', at);
    const close = open < 0 ? -1 : text.indexOf('>', open);
    if (close < 0) {
      return out + text.slice(at);
    }
    out += text.slice(at, open);
    at = close + 1;
  }
}

/**
 * Turns a handout's notes back into the text typed into them.
 *
 * @param {string} html Handout notes.
 * @returns {string} Plain text.
 */
export function notesToText(html) {
  return stripTags(String(html ?? '').replaceAll(/<br ?\/?>|<\/p>|<\/div>/gi, '\n'))
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll(/&#0?39;/g, "'")
    .replaceAll('&amp;', '&');
}

/**
 * Writes a pack into a GM-only handout as JSON, for reading or editing.
 *
 * @param {string} id Pack ID.
 * @returns {object|null} The handout, or null when there is no such pack.
 */
export function exportPack(id) {
  const pack = ownValue(allPacks(), id);
  if (!pack) {
    return null;
  }
  const name = `${HANDOUT_PACK_PREFIX}${id}`;
  const handout =
    findObjs({ _type: 'handout', name })[0] || createObj('handout', { name, archived: false });
  if (!handout) {
    return null;
  }
  handout.set({ inplayerjournals: '', controlledby: '' });
  ensureIcon(handout, HANDOUT_ICON, HANDOUT_ICON_PATH);
  handout.set(
    'notes',
    `<pre style="white-space:pre-wrap;font-family:monospace;">${escapeHtml(JSON.stringify(pack, null, 2))}</pre>`
  );
  return handout;
}

/**
 * Loads a pack from its handout. Reading a handout's notes is not instant,
 * so the result is given to a callback.
 *
 * @param {string} id Pack ID (the handout is "ActionDeck Pack - <id>").
 * @param {(result: {pack?: object, error?: string}) => void} done Called with the outcome.
 * @returns {void}
 */
export function importPack(id, done) {
  const handout = findObjs({ _type: 'handout', name: `${HANDOUT_PACK_PREFIX}${id}` })[0];
  if (!handout) {
    done({ error: 'no handout' });
    return;
  }
  handout.get('notes', (notes) => {
    let result;
    try {
      result = checkPack(JSON.parse(notesToText(notes)));
    } catch (e) {
      result = { error: 'JSON' };
    }
    if (result.pack) {
      getState().packs[result.pack.id] = result.pack;
    }
    done(result);
  });
}

/**
 * Forgets a pack loaded from a handout, going back to the built-in one when
 * there is one.
 *
 * @param {string} id Pack ID.
 * @returns {boolean} True when a loaded pack was removed.
 */
export function removePack(id) {
  const packs = getState().packs;
  if (!packs[id]) {
    return false;
  }
  delete packs[id];
  return true;
}

/**
 * Gives pack handouts made by an older version the journal icon.
 *
 * @returns {void}
 */
export function ensurePackIcons() {
  if (!HANDOUT_ICON) {
    return;
  }
  for (const handout of findObjs({ _type: 'handout' })) {
    if (String(handout.get('name') || '').startsWith(HANDOUT_PACK_PREFIX)) {
      ensureIcon(handout, HANDOUT_ICON, HANDOUT_ICON_PATH);
    }
  }
}
