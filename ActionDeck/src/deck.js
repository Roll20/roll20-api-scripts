// The deck model: what each entry is called, whether its row still exists,
// and the buttons it has. The handout, the chat view and macros are all made
// from the same buttons, so they always send the same commands.

import { COMMAND, ENTRY_KIND, ENTRY_MODE, RECYCLE_LIMIT } from './constants.js';
import { buildCard } from './layout.js';
import { packFor } from './packs.js';
import { stripInjection } from './resolve.js';
import { getAttr, parseRowAttr, rowAttrName, rowExists, rowField, rowIds } from './sheet.js';
import { getDeck, getState } from './state.js';
import { ownValue, shortId, toNumber, toText } from './utils.js';

/**
 * @typedef {object} DeckButton
 * @property {string} id Button ID within its entry ("main", "2", "minus", "plus").
 * @property {string} label Text on the button.
 * @property {string} command Chat text the button sends.
 * @property {boolean} primary Shown as the entry's main button.
 * @property {boolean} sheetRoll True when the command is a sheet roll link (~character|roll).
 */

/**
 * Says whether a character uses the pack's NPC rolls.
 *
 * @param {string} charId Character ID.
 * @param {object} pack Pack.
 * @returns {boolean} True for an NPC.
 */
export function isNpc(charId, pack) {
  return !!pack.npc && toText(getAttr(charId, pack.npc.attr)) === pack.npc.value;
}

/**
 * Returns the name of the sheet roll behind a pack button.
 *
 * @param {string} charId Character ID.
 * @param {object} pack Pack.
 * @param {{roll: string, npcRoll?: string}} button Pack button.
 * @returns {string} Roll name.
 */
export function rollName(charId, pack, button) {
  return button.npcRoll && isNpc(charId, pack) ? button.npcRoll : button.roll;
}

/**
 * Returns the name of a sheet row, without any template text typed into it.
 *
 * @param {string} charId Character ID.
 * @param {object} pack Pack.
 * @param {string} section Section name.
 * @param {string} rowId Row ID.
 * @returns {string} Name, or an empty string.
 */
export function rowName(charId, pack, section, rowId) {
  const field = ownValue(pack.sections, section)?.nameField;
  return field ? stripInjection(rowField(charId, section, rowId, field) ?? '') : '';
}

/**
 * Says whether an entry can no longer work: its row has gone from the sheet,
 * or the pack no longer knows its section or check.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Deck entry.
 * @returns {boolean} True when it cannot.
 */
export function isStale(charId, entry) {
  if (entry.kind === ENTRY_KIND.ROW) {
    return !rowExists(charId, entry.section, entry.rowId);
  }
  if (entry.kind === ENTRY_KIND.CHECK) {
    return !packFor(charId).checks?.[entry.key];
  }
  return false;
}

/**
 * Returns the name shown for an entry.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Deck entry.
 * @returns {string} Name.
 */
export function entryLabel(charId, entry) {
  if (entry.label) {
    return entry.label;
  }
  if (entry.kind === ENTRY_KIND.ROW) {
    return rowName(charId, packFor(charId), entry.section, entry.rowId) || entry.rowName || '?';
  }
  if (entry.kind === ENTRY_KIND.CHECK) {
    return packFor(charId).checks?.[entry.key]?.label || entry.key;
  }
  return entry.attr || entry.command || '?';
}

/**
 * Returns a counter's value and limits.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Resource entry.
 * @returns {{value: number, min: number|null, max: number|null}} Value and limits.
 */
export function resourceValue(charId, entry) {
  const value = toNumber(getAttr(charId, entry.attr)) ?? 0;
  const max = entry.max ?? toNumber(getAttr(charId, entry.attr, 'max'));
  return { value, min: entry.min ?? null, max: max ?? null };
}

/**
 * Returns the pack buttons of a row or check entry that apply to it now.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Deck entry.
 * @param {object} pack Pack.
 * @returns {object[]} Pack buttons.
 */
export function packButtons(charId, entry, pack) {
  if (entry.kind === ENTRY_KIND.CHECK) {
    const check = pack.checks?.[entry.key];
    return check ? [{ id: 'main', label: 'Roll', roll: entry.key, sheet: !!check.sheet }] : [];
  }
  const set = (field) => {
    const value = toText(rowField(charId, entry.section, entry.rowId, field));
    return value !== '' && value !== '0';
  };
  return (pack.sections[entry.section]?.buttons || []).filter((b) => !b.when || set(b.when));
}

/**
 * Builds the link that fires a sheet roll.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Deck entry.
 * @param {string} roll Roll name.
 * @returns {string} "~character|roll".
 */
function sheetLink(charId, entry, roll) {
  return entry.kind === ENTRY_KIND.CHECK
    ? `~${charId}|${roll}`
    : `~${charId}|${rowAttrName(entry.section, entry.rowId, roll)}`;
}

/**
 * Builds the command that runs a card, carrying the prompts its card needs
 * so the player is asked when the button is pressed.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Row or check entry.
 * @param {object} pack Pack.
 * @param {object} button Pack button.
 * @returns {string} Chat command.
 */
function useCommand(charId, entry, pack, button) {
  const { queries } = buildCard({
    pack,
    charId,
    section: entry.section || '',
    rowId: entry.rowId || '',
    roll: rollName(charId, pack, button),
  });
  const parts = [`${COMMAND} use ${charId} ${entry.id}`];
  if (button.id !== 'main') {
    parts.push(`--v ${button.id}`);
  }
  for (const q of queries) {
    parts.push(`--q ${q.key}|${q.text}`);
  }
  // Roll20 asks the player to click a token and puts its ID here.
  if (entry.target && !button.free && pack.outcome) {
    parts.push('--t @{target|token_id}');
  }
  return parts.join(' ');
}

/**
 * Returns the buttons of an entry.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Deck entry.
 * @returns {DeckButton[]} Buttons, main one first.
 */
export function entryButtons(charId, entry) {
  if (entry.kind === ENTRY_KIND.COMMAND) {
    return [
      {
        id: 'main',
        label: entryLabel(charId, entry),
        command: entry.command,
        primary: true,
        sheetRoll: false,
      },
    ];
  }
  if (entry.kind === ENTRY_KIND.RESOURCE) {
    const adjust = (id, label, by) => ({
      id,
      label,
      command: `${COMMAND} adjust ${charId} ${entry.id} ${by}`,
      primary: false,
      sheetRoll: false,
    });
    return [adjust('minus', '−', '-1'), adjust('plus', '+', '+1')];
  }
  if (isStale(charId, entry)) {
    return [];
  }
  const pack = packFor(charId);
  const allSheet = entry.mode === ENTRY_MODE.SHEET;
  return packButtons(charId, entry, pack).map((button) => {
    const asSheet = allSheet || !!button.sheet;
    return {
      id: button.id,
      label: button.label,
      command: asSheet
        ? sheetLink(charId, entry, rollName(charId, pack, button))
        : useCommand(charId, entry, pack, button),
      primary: button.id === 'main',
      sheetRoll: asSheet,
    };
  });
}

/**
 * Adds an entry for a sheet row.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @param {string} rowId Row ID.
 * @returns {object|null} The new entry, or the one already there; null when the section is not in the pack.
 */
export function addRowEntry(charId, section, rowId) {
  const pack = packFor(charId);
  const def = ownValue(pack.sections, section);
  if (!def || !rowExists(charId, section, rowId)) {
    return null;
  }
  const deck = getDeck(charId, true);
  const existing = deck.entries.find(
    (e) =>
      e.kind === ENTRY_KIND.ROW &&
      e.section === section &&
      e.rowId.toLowerCase() === rowId.toLowerCase()
  );
  if (existing) {
    return existing;
  }
  const entry = {
    id: shortId(),
    kind: ENTRY_KIND.ROW,
    group: def.group || def.label,
    label: '',
    section,
    rowId,
    rowName: rowName(charId, pack, section, rowId),
    mode: ENTRY_MODE.CARD,
    ammoAttr: '',
    ammoLabel: '',
  };
  deck.entries.push(entry);
  return entry;
}

/**
 * Adds an entry for a roll of the character as a whole (a skill, a save).
 *
 * @param {string} charId Character ID.
 * @param {string} key The check's key in the pack.
 * @returns {object|null} The new entry, or the one already there; null when the pack has no such check.
 */
export function addCheckEntry(charId, key) {
  const check = packFor(charId).checks?.[key];
  if (!check) {
    return null;
  }
  const deck = getDeck(charId, true);
  const existing = deck.entries.find((e) => e.kind === ENTRY_KIND.CHECK && e.key === key);
  if (existing) {
    return existing;
  }
  const entry = {
    id: shortId(),
    kind: ENTRY_KIND.CHECK,
    group: check.group || 'Checks',
    label: '',
    key,
    mode: ENTRY_MODE.CARD,
  };
  deck.entries.push(entry);
  return entry;
}

/**
 * Adds a counter for an attribute.
 *
 * @param {string} charId Character ID.
 * @param {object} o Options.
 * @param {string} o.attr Attribute name.
 * @param {string} o.label Name shown.
 * @param {number|null} [o.min=0] Lowest value.
 * @param {number|null} [o.max=null] Highest value; null reads the sheet's max.
 * @param {string} [o.group='Resources'] Heading.
 * @returns {object} The new entry, or the one already there.
 */
export function addResourceEntry(
  charId,
  { attr, label, min = 0, max = null, group = 'Resources' }
) {
  const deck = getDeck(charId, true);
  const existing = deck.entries.find(
    (e) => e.kind === ENTRY_KIND.RESOURCE && e.attr.toLowerCase() === attr.toLowerCase()
  );
  if (existing) {
    return existing;
  }
  const entry = { id: shortId(), kind: ENTRY_KIND.RESOURCE, group, label, attr, min, max };
  deck.entries.push(entry);
  return entry;
}

/**
 * Adds a button that sends a chat command.
 *
 * @param {string} charId Character ID.
 * @param {string} label Name shown.
 * @param {string} command Chat text.
 * @param {string} [group='Commands'] Heading.
 * @returns {object} The new entry.
 */
export function addCommandEntry(charId, label, command, group = 'Commands') {
  const entry = { id: shortId(), kind: ENTRY_KIND.COMMAND, group, label, command };
  getDeck(charId, true).entries.push(entry);
  return entry;
}

/**
 * Adds an entry for every row of some sections, and the pack's usual counters.
 *
 * @param {string} charId Character ID.
 * @param {string} [which] A section name, or "all"; the pack's own choice (its `scan` sections) when omitted.
 * @returns {number} How many entries were added.
 */
export function scanSheet(charId, which) {
  const pack = packFor(charId);
  const deck = getDeck(charId, true);
  const before = deck.entries.length;
  for (const [section, def] of Object.entries(pack.sections)) {
    const wanted = which ? which === 'all' || which === section : def.scan;
    if (wanted) {
      for (const rowId of rowIds(charId, section)) {
        addRowEntry(charId, section, rowId);
      }
    }
  }
  // The pack's usual counters are for player characters.
  if (!which && !isNpc(charId, pack)) {
    for (const key of pack.scanResources || []) {
      const def = pack.resources[key];
      addResourceEntry(charId, {
        attr: key,
        label: def.label,
        min: def.min ?? 0,
        max: def.maxFromSheet ? null : (def.max ?? null),
      });
    }
  }
  return deck.entries.length - before;
}

/**
 * Lists the countable items of a character (ammunition and the like).
 *
 * @param {string} charId Character ID.
 * @returns {{rowId: string, name: string, attr: string, quantity: string}[]} Items.
 */
export function listItems(charId) {
  const items = packFor(charId).items;
  if (!items) {
    return [];
  }
  return rowIds(charId, items.section).map((rowId) => ({
    rowId,
    name: toText(rowField(charId, items.section, rowId, items.nameField)) || '?',
    attr: rowAttrName(items.section, rowId, items.quantityField),
    quantity: toText(rowField(charId, items.section, rowId, items.quantityField)),
  }));
}

/**
 * Returns the attribute that counts how many of a row's own item are left
 * (a bomb's quantity), when its section has one.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Row entry.
 * @returns {string} Attribute name, or an empty string.
 */
export function ownQuantityAttr(charId, entry) {
  const field = packFor(charId).sections[entry.section]?.quantityField;
  return field ? rowAttrName(entry.section, entry.rowId, field) : '';
}

/**
 * Returns a deck's entries under their headings, in the order the headings
 * first appear.
 *
 * @param {string} charId Character ID.
 * @returns {{group: string, entries: object[]}[]} Groups.
 */
export function groupedEntries(charId) {
  const groups = new Map();
  for (const entry of getDeck(charId)?.entries || []) {
    const key = entry.group || '';
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(entry);
  }
  return [...groups].map(([group, entries]) => ({ group, entries }));
}

/**
 * Takes an entry off a deck and keeps it for Undo.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Deck entry.
 * @returns {{charId: string, entry: object}[]} Older removed entries that can no longer be undone.
 */
export function removeEntry(charId, entry) {
  const deck = getDeck(charId);
  const index = deck.entries.indexOf(entry);
  if (index < 0) {
    return [];
  }
  deck.entries.splice(index, 1);
  const recycle = getState().recycle;
  recycle.push({ charId, index, entry });
  const dropped = [];
  while (recycle.length > RECYCLE_LIMIT) {
    dropped.push(recycle.shift());
  }
  return dropped;
}

/**
 * Puts back the entry most recently removed from a character's deck.
 *
 * @param {string} charId Character ID.
 * @returns {object|null} The entry, or null when there is nothing to undo.
 */
export function undoRemove(charId) {
  const recycle = getState().recycle;
  const at = recycle.findLastIndex((r) => r.charId === charId);
  const deck = getDeck(charId);
  if (at < 0 || !deck) {
    return null;
  }
  const [{ index, entry }] = recycle.splice(at, 1);
  deck.entries.splice(Math.min(index, deck.entries.length), 0, entry);
  return entry;
}

/**
 * Gives every other row entry of the same section this entry's section
 * heading, way of rolling, target choice and ammunition (when that is another
 * item, not its own count).
 *
 * @param {string} charId Character ID.
 * @param {object} entry The entry to copy from.
 * @returns {number} How many entries were changed.
 */
export function applyToSection(charId, entry) {
  if (entry.kind !== ENTRY_KIND.ROW) {
    return 0;
  }
  const own = ownQuantityAttr(charId, entry);
  const others = getDeck(charId).entries.filter(
    (e) => e !== entry && e.kind === ENTRY_KIND.ROW && e.section === entry.section
  );
  for (const other of others) {
    other.group = entry.group;
    other.mode = entry.mode;
    other.target = entry.target;
    if (entry.ammoAttr && entry.ammoAttr === own) {
      other.ammoAttr = ownQuantityAttr(charId, other);
      other.ammoLabel = entryLabel(charId, other);
    } else {
      other.ammoAttr = entry.ammoAttr;
      other.ammoLabel = entry.ammoLabel;
    }
  }
  return others.length;
}

/**
 * Copies a deck's buttons to another character. Rows are matched by name,
 * so a button is only copied when the other sheet has a row called the same.
 *
 * @param {string} fromId Character the deck belongs to.
 * @param {string} toId Character to copy it to.
 * @returns {{copied: number, missing: string[]}} How many buttons were copied, and the names with no match.
 */
export function copyDeck(fromId, toId) {
  const source = getDeck(fromId);
  const missing = [];
  let copied = 0;
  if (!source || fromId === toId) {
    return { copied, missing };
  }
  getDeck(toId, true);
  for (const entry of source.entries) {
    const made = COPY_ENTRY[entry.kind](fromId, toId, entry);
    if (made) {
      made.group = entry.group;
      if (entry.label && entry.kind !== ENTRY_KIND.ROW) {
        made.label = entry.label;
      }
      copied += 1;
    } else {
      missing.push(entryLabel(fromId, entry));
    }
  }
  return { copied, missing };
}

const sameName = (a, b) => toText(a).toLowerCase() === toText(b).toLowerCase();

/**
 * Finds the attribute of a counted item on a character by the item's name.
 *
 * @param {string} charId Character ID.
 * @param {string} label Item name.
 * @returns {string} Attribute name, or empty when the character has no such item.
 */
function itemAttrByName(charId, label) {
  return listItems(charId).find((i) => sameName(i.name, label))?.attr || '';
}

/**
 * Copies a row button to the row of the same name on another character.
 *
 * @param {string} fromId Character the button belongs to.
 * @param {string} toId Character to copy it to.
 * @param {object} entry Row entry.
 * @returns {object|null} The new entry, or null when the other sheet has no such row.
 */
function copyRowEntry(fromId, toId, entry) {
  const pack = packFor(toId);
  const name = entryRowName(fromId, entry);
  const rowId = rowIds(toId, entry.section).find((id) =>
    sameName(rowName(toId, pack, entry.section, id), name)
  );
  const made = rowId ? addRowEntry(toId, entry.section, rowId) : null;
  if (!made) {
    return null;
  }
  made.mode = entry.mode;
  made.target = entry.target;
  if (!entry.ammoAttr) {
    return made;
  }
  if (entry.ammoAttr === ownQuantityAttr(fromId, entry)) {
    made.ammoAttr = ownQuantityAttr(toId, made);
    made.ammoLabel = entryLabel(toId, made);
  } else {
    made.ammoAttr = itemAttrByName(toId, entry.ammoLabel);
    made.ammoLabel = made.ammoAttr ? entry.ammoLabel : '';
  }
  return made;
}

// How each kind of button is copied to another character; null when it cannot be.
const COPY_ENTRY = {
  [ENTRY_KIND.ROW]: copyRowEntry,
  [ENTRY_KIND.CHECK]: (fromId, toId, entry) => addCheckEntry(toId, entry.key),
  [ENTRY_KIND.RESOURCE]: (fromId, toId, entry) => {
    // A counted item is found by name; any other counter has the same attribute.
    const attr = parseRowAttr(entry.attr) ? itemAttrByName(toId, entry.label) : entry.attr;
    return attr
      ? addResourceEntry(toId, {
          attr,
          label: entry.label,
          min: entry.min,
          max: entry.max,
          group: entry.group,
        })
      : null;
  },
  [ENTRY_KIND.COMMAND]: (fromId, toId, entry) =>
    addCommandEntry(toId, entry.label, entry.command, entry.group),
};

/**
 * Returns the sheet's own name for a row entry, whatever the entry was renamed to.
 *
 * @param {string} charId Character ID.
 * @param {object} entry Row entry.
 * @returns {string} Name.
 */
function entryRowName(charId, entry) {
  return rowName(charId, packFor(charId), entry.section, entry.rowId) || entry.rowName;
}
