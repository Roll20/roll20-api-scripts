// The chat command parser.

import { whisper, whisperError } from './chat.js';
import { COMMAND, COMMAND_ALIASES, SWEEP_EVERY_MS } from './constants.js';
import {
  createGroup,
  deleteGroup,
  dropLink,
  findAny,
  findGroup,
  findPage,
  groupOfPage,
  linkOf,
  listGroups,
  markPageOnly,
  pageName,
  prune,
  removePage,
  setSource,
  unlinkPage,
} from './groups.js';
import { t } from './i18n.js';
import { installHandouts } from './journals.js';
import {
  showGroup,
  showHelp,
  showMenu,
  showPlayers,
  showRecycle,
  showRepair,
  showSettings,
  showStatus,
  showWhere,
} from './menu.js';
import { adoptPage, joinPage } from './pair.js';
import { gatherPlayers, movePlayer, restoreLayout, saveLayout } from './players.js';
import { restoreEntry } from './recycle.js';
import { repairGroup, repairTotal } from './repair.js';
import { sweepRequests, takeRequest } from './requests.js';
import {
  findSettingKey,
  getLang,
  getSetting,
  getState,
  gmMemory,
  resetSettings,
  setSetting,
} from './state.js';
import { mirrorNew, removeCopies } from './sync.js';
import { escapeHtml, splitList, splitWords, toText } from './utils.js';
import { hideCopy, showCopy } from './visibility.js';

let lastSweep = 0;
// Repairs that change more than this ask first.
const CONFIRM_REPAIR_OVER = 20;

/**
 * Returns the command words when a message is for SyncPage.
 *
 * @param {string} content Message text.
 * @returns {string[]|null} Words after the command, or null.
 */
export function parseCommand(content) {
  const words = splitWords(toText(content));
  const head = (words[0] || '').toLowerCase();
  const aliases = [...COMMAND_ALIASES, ...getState().aliases];
  return aliases.includes(head) ? words.slice(1) : null;
}

/**
 * Pulls `--flag value` options out of the words.
 *
 * @param {string[]} words Words.
 * @returns {{args: string[], flags: Record<string, string|true>}} Words left and flags.
 */
function takeFlags(words) {
  const args = [];
  const flags = {};
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w.startsWith('--')) {
      const name = w.slice(2).toLowerCase();
      if (['ids', 'page', 'group', 'back'].includes(name) && i + 1 < words.length) {
        flags[name] = words[++i];
      } else {
        flags[name] = true;
      }
    } else {
      args.push(w);
    }
  }
  return { args, flags };
}

/**
 * Builds the context for a command: who sent it, the page it is about, and
 * the objects it acts on.
 *
 * @param {object} msg Chat message.
 * @param {Record<string, string|true>} flags Flags.
 * @returns {object} Context.
 */
function buildContext(msg, flags) {
  const playerId = msg.playerid;
  const objects = [];
  if (typeof flags.ids === 'string') {
    for (const id of splitList(flags.ids)) {
      const obj = findAny(id);
      if (obj) {
        objects.push(obj);
      }
    }
  } else {
    for (const sel of msg.selected || []) {
      const obj = findAny(sel._id, sel._type);
      if (obj) {
        objects.push(obj);
      }
    }
  }
  const player = getObj('player', playerId);
  const lastPage = player ? toText(player.get('_lastpage')) : '';
  const pageId =
    (typeof flags.page === 'string' && findPage(flags.page)) ||
    objects[0]?.get('_pageid') ||
    lastPage ||
    Campaign().get('playerpageid');
  return { playerId, objects, pageId, flags, lang: getLang() };
}

/**
 * Finds the group a command is about: named, else the page's group, else
 * the last one this GM used.
 *
 * @param {object} ctx Context.
 * @param {string} [ref] Group ID or name.
 * @returns {object|null} Group.
 */
function resolveGroup(ctx, ref) {
  const named = ref ? findGroup(ref) : null;
  if (named) {
    return named;
  }
  if (typeof ctx.flags.group === 'string') {
    return findGroup(ctx.flags.group);
  }
  if (ref) {
    return null;
  }
  return groupOfPage(ctx.pageId) || findGroup(gmMemory(ctx.playerId).lastGroup);
}

/**
 * Tells the GM something short.
 *
 * @param {object} ctx Context.
 * @param {string} key Message key.
 * @param {object} [vars] Values.
 * @returns {void}
 */
function say(ctx, key, vars) {
  whisper(ctx.playerId, 'SyncPage', `<div>${escapeHtml(t(key, ctx.lang, vars))}</div>`);
}

/**
 * Tells the GM about a mistake.
 *
 * @param {object} ctx Context.
 * @param {string} key Error key.
 * @param {object} [vars] Values.
 * @returns {void}
 */
function fail(ctx, key, vars) {
  whisperError(
    ctx.playerId,
    t(`errors.${key}`, ctx.lang, vars),
    t('errors.hint', ctx.lang, { command: COMMAND })
  );
}

/**
 * Handles `group create [name]`.
 *
 * @param {object} ctx Context.
 * @param {string[]} rest Words after `create`.
 * @returns {void}
 */
function groupCreate(ctx, rest) {
  const current = groupOfPage(ctx.pageId);
  if (current) {
    fail(ctx, 'pageInGroup', { page: pageName(ctx.pageId), group: current.name });
    return;
  }
  const name = rest.join(' ').trim() || pageName(ctx.pageId);
  if (findGroup(name)) {
    fail(ctx, 'groupExists', { name });
    return;
  }
  const group = createGroup(name, ctx.pageId);
  const n = adoptPage(group, ctx.pageId);
  gmMemory(ctx.playerId).lastGroup = group.id;
  say(ctx, 'messages.groupCreated', { name: group.name, count: n, page: pageName(ctx.pageId) });
  showGroup(ctx, group);
}

/**
 * Handles `group add <group>`.
 *
 * @param {object} ctx Context.
 * @param {string[]} rest Words after `add`.
 * @returns {void}
 */
function groupAdd(ctx, rest) {
  const group = findGroup(rest.join(' '));
  if (!group) {
    fail(ctx, 'noGroup', { name: rest.join(' ') });
    return;
  }
  const current = groupOfPage(ctx.pageId);
  if (current) {
    fail(ctx, 'pageInGroup', { page: pageName(ctx.pageId), group: current.name });
    return;
  }
  const r = joinPage(group, ctx.pageId, ctx.playerId);
  gmMemory(ctx.playerId).lastGroup = group.id;
  say(ctx, 'messages.pageAdded', {
    page: pageName(ctx.pageId),
    name: group.name,
    paired: r.paired,
    copied: r.copied,
    failed: r.failed,
    leftovers: r.leftovers,
  });
  showGroup(ctx, group);
}

/**
 * `group` sub-commands that act on an existing group, found by
 * resolveGroup (or this page's group for `remove`).
 */
const GROUP_ACTIONS = {
  show(ctx, group) {
    gmMemory(ctx.playerId).lastGroup = group.id;
    showGroup(ctx, group);
  },
  remove(ctx, group) {
    const name = group.name;
    const still = removePage(group, ctx.pageId);
    say(ctx, still ? 'messages.pageRemoved' : 'messages.groupDeleted', {
      page: pageName(ctx.pageId),
      name,
    });
    if (still) {
      showGroup(ctx, group);
    }
  },
  rename(ctx, group, rest) {
    const name = rest.slice(1).join(' ').trim();
    if (!name) {
      fail(ctx, 'noName');
      return;
    }
    const clash = findGroup(name);
    if (clash && clash.id !== group.id) {
      fail(ctx, 'groupExists', { name });
      return;
    }
    group.name = name;
    showGroup(ctx, group);
  },
  source(ctx, group) {
    if (!group.pages.includes(ctx.pageId)) {
      fail(ctx, 'pageNotInGroup', { page: pageName(ctx.pageId), name: group.name });
      return;
    }
    setSource(group, ctx.pageId);
    showGroup(ctx, group);
  },
  delete(ctx, group, rest) {
    if ((rest[1] || '').toLowerCase() !== 'yes') {
      say(ctx, 'messages.notConfirmed');
      return;
    }
    const name = group.name;
    deleteGroup(group);
    say(ctx, 'messages.groupDeleted', { name });
  },
};

/**
 * Handles `group …`.
 *
 * @param {object} ctx Context.
 * @param {string[]} args Words after `group`.
 * @returns {void}
 */
function groupCommand(ctx, args) {
  const sub = (args[0] || 'list').toLowerCase();
  const rest = args.slice(1);
  if (sub === 'list') {
    showMenu(ctx);
    return;
  }
  if (sub === 'create') {
    groupCreate(ctx, rest);
    return;
  }
  if (sub === 'add') {
    groupAdd(ctx, rest);
    return;
  }
  const group = sub === 'remove' ? groupOfPage(ctx.pageId) : resolveGroup(ctx, rest[0]);
  if (!group) {
    fail(ctx, 'noGroup', { name: rest[0] || pageName(ctx.pageId) });
    return;
  }
  const action = Object.hasOwn(GROUP_ACTIONS, sub) ? GROUP_ACTIONS[sub] : null;
  if (action) {
    action(ctx, group, rest);
  } else {
    fail(ctx, 'unknownCommand', { command: `group ${sub}` });
  }
}

/**
 * Works out which of a group's pages `hide`/`show` acts on.
 *
 * @param {object} group Group.
 * @param {string} where `here`, `others`, `all` or `page=<ref,ref>`.
 * @param {string} pageId The object's page.
 * @returns {string[]} Page IDs.
 */
function targetPages(group, where, pageId) {
  const w = toText(where).toLowerCase() || 'here';
  if (w === 'others') {
    return group.pages.filter((p) => p !== pageId);
  }
  if (w === 'all') {
    return [...group.pages];
  }
  if (w.startsWith('page=')) {
    return splitList(where.slice(5))
      .map((ref) => findPage(ref, group))
      .filter(Boolean);
  }
  return [pageId];
}

/**
 * Hides or shows one object's copies on the target pages.
 *
 * @param {object} found The object's link, from linkOf.
 * @param {boolean} hide True to hide.
 * @param {string[]} pages Pages to act on.
 * @returns {{done: number, fallback: number}} Copies changed, and how many of
 *   them fell back to the GM layer.
 */
function changeVisibility(found, hide, pages) {
  let done = 0;
  let fallback = 0;
  for (const p of pages) {
    const r = hide
      ? hideCopy(found.group, found.linkId, p)
      : showCopy(found.group, found.linkId, p);
    if (r.ok) {
      done += 1;
      fallback += r.fallback ? 1 : 0;
    }
  }
  return { done, fallback };
}

/**
 * Handles `hide` and `show`.
 *
 * @param {object} ctx Context.
 * @param {boolean} hide True to hide.
 * @param {string} where Target.
 * @returns {void}
 */
function visibilityCommand(ctx, hide, where) {
  if (!ctx.objects.length) {
    fail(ctx, 'nothingSelected');
    return;
  }
  let done = 0;
  let fallback = 0;
  let skipped = 0;
  let lastGroup = null;
  for (const obj of ctx.objects) {
    const found = linkOf(obj.id);
    if (!found) {
      skipped += 1;
      continue;
    }
    lastGroup = found.group;
    const r = changeVisibility(found, hide, targetPages(found.group, where, obj.get('_pageid')));
    done += r.done;
    fallback += r.fallback;
  }
  if (ctx.flags.back === 'players' && lastGroup) {
    showPlayers(ctx, lastGroup);
  } else {
    say(ctx, hide ? 'messages.hidden' : 'messages.shown', { count: done, skipped });
  }
  if (fallback) {
    say(ctx, 'messages.hideFallback', { count: fallback });
  }
}

/** Handlers for `request <id> [answer]`, by request kind. */
const REQUEST_HANDLERS = {
  deleteAll(ctx, group, p, answer) {
    if (answer === 'keep') {
      say(ctx, 'messages.keptOthers');
      return;
    }
    const n = removeCopies(group, p.linkId, null, 'delete');
    dropLink(group, p.linkId);
    // One entry for the whole delete, so the card's Undo puts everything back.
    const first = group.recycle.findIndex((e) => e.id === p.entry);
    if (n > 0 && first > 0) {
      group.recycle[first].items.push(...group.recycle[0].items);
      group.recycle.shift();
    }
    say(ctx, 'messages.deletedEverywhere', { count: n });
  },
  restore(ctx, group, p) {
    const n = group.recycle.findIndex((e) => e.id === p.entry);
    if (n < 0) {
      fail(ctx, 'requestUnknown');
      return;
    }
    const res = restoreEntry(group, n);
    say(ctx, 'messages.restored', { count: res.restored, failed: res.failed });
  },
  leftover(ctx, group, p, answer) {
    if (!Array.isArray(p.ids)) {
      return;
    }
    let n = 0;
    for (const id of p.ids) {
      const obj = findAny(id);
      if (!obj || linkOf(id)) {
        continue;
      }
      if (answer === 'copy') {
        mirrorNew(group, obj);
      } else {
        markPageOnly(group, id);
      }
      n += 1;
    }
    say(ctx, answer === 'copy' ? 'messages.leftoversCopied' : 'messages.leftoversKept', {
      count: n,
    });
  },
};

/**
 * Handles `request <id> [answer]`: a button on an earlier card.
 *
 * @param {object} ctx Context.
 * @param {string[]} args Words.
 * @returns {void}
 */
function requestCommand(ctx, args) {
  const r = takeRequest(args[0]);
  if (!r.ok) {
    fail(ctx, r.reason === 'expired' ? 'requestExpired' : 'requestUnknown');
    return;
  }
  const p = r.payload || {};
  const group = getState().groups[p.groupId];
  if (!group) {
    fail(ctx, 'noGroup', { name: p.groupId || '' });
    return;
  }
  const handler = Object.hasOwn(REQUEST_HANDLERS, r.kind) ? REQUEST_HANDLERS[r.kind] : null;
  if (handler) {
    handler(ctx, group, p, (args[1] || '').toLowerCase());
  }
}

/**
 * Handles `repair`.
 *
 * @param {object} ctx Context.
 * @param {string[]} args Words.
 * @returns {void}
 */
function repairCommand(ctx, args) {
  const dryRun = ctx.flags['dry-run'] === true || ctx.flags.dryrun === true;
  const yes = args.some((a) => a.toLowerCase() === 'yes');
  const refs = args.filter((a) => a.toLowerCase() !== 'yes');
  const groups =
    refs[0]?.toLowerCase() === 'all'
      ? listGroups()
      : [resolveGroup(ctx, refs.join(' ') || undefined)].filter(Boolean);
  if (!groups.length) {
    fail(ctx, 'noGroup', { name: refs.join(' ') || pageName(ctx.pageId) });
    return;
  }
  for (const group of groups) {
    if (dryRun) {
      showRepair(ctx, group, repairGroup(group, { dryRun: true }), true);
      continue;
    }
    if (!yes) {
      const preview = repairGroup(group, { dryRun: true });
      if (repairTotal(preview) > CONFIRM_REPAIR_OVER) {
        showRepair(ctx, group, preview, true);
        continue;
      }
    }
    showRepair(ctx, group, repairGroup(group, { gm: ctx.playerId }), false);
  }
}

/**
 * Handles `set`.
 *
 * @param {object} ctx Context.
 * @param {string[]} args Words.
 * @returns {void}
 */
function setCommand(ctx, args) {
  let group = null;
  let rest = args;
  if ((args[0] || '').toLowerCase() === 'group') {
    group = findGroup(args[1]);
    if (!group) {
      fail(ctx, 'noGroup', { name: args[1] || '' });
      return;
    }
    rest = args.slice(2);
  }
  const key = findSettingKey(rest[0]);
  if (!key) {
    fail(ctx, 'unknownSetting', { key: rest[0] || '' });
    return;
  }
  const value = rest.slice(1).join(' ');
  const result = setSetting(key, value, group);
  if (!result.ok) {
    fail(ctx, result.reason === 'globalOnly' ? 'globalOnly' : 'badValue', { key, value });
    return;
  }
  if (key === 'language') {
    installHandouts();
    ctx.lang = getLang();
  }
  showSettings(ctx, group);
}

/**
 * Handles `players [group]`.
 *
 * @param {object} ctx Context.
 * @param {string[]} rest Words.
 * @returns {void}
 */
function playersCommand(ctx, rest) {
  const group = resolveGroup(ctx, rest.join(' ') || undefined);
  if (!group) {
    fail(ctx, 'noGroup', { name: rest.join(' ') || pageName(ctx.pageId) });
    return;
  }
  gmMemory(ctx.playerId).lastGroup = group.id;
  showPlayers(ctx, group);
}

/**
 * Finds a player by ID or display name.
 *
 * @param {string} ref Player ID or name.
 * @returns {object|undefined} Player.
 */
function findPlayer(ref) {
  return (
    getObj('player', ref) ||
    findObjs({ _type: 'player' }).find(
      (p) => toText(p.get('displayname')).toLowerCase() === toText(ref).toLowerCase()
    )
  );
}

/**
 * Handles `move <player> <page>` and `move all <page>`.
 *
 * @param {object} ctx Context.
 * @param {string[]} rest Words.
 * @returns {void}
 */
function moveCommand(ctx, rest) {
  const group = resolveGroup(ctx);
  const pageRef = rest.slice(1).join(' ');
  const pageId = findPage(pageRef, group || undefined);
  if ((rest[0] || '').toLowerCase() === 'all') {
    if (!group || !pageId) {
      fail(ctx, 'noPage', { page: pageRef });
      return;
    }
    const n = gatherPlayers(group, pageId);
    say(ctx, 'messages.movedAll', { count: n, page: pageName(pageId) });
    showPlayers(ctx, group);
    return;
  }
  const player = findPlayer(rest[0]);
  if (!player || !pageId) {
    fail(ctx, player ? 'noPage' : 'noPlayer', { page: pageRef, player: rest[0] || '' });
    return;
  }
  movePlayer(player.id, pageId);
  if (group) {
    showPlayers(ctx, group);
  } else {
    say(ctx, 'messages.moved', { player: player.get('displayname'), page: pageName(pageId) });
  }
}

/**
 * Handles `layout save|restore|reset [group]`.
 *
 * @param {object} ctx Context.
 * @param {string[]} rest Words.
 * @returns {void}
 */
function layoutCommand(ctx, rest) {
  const action = (rest[0] || 'save').toLowerCase();
  const group = resolveGroup(ctx, rest.slice(1).join(' ') || undefined);
  if (!group) {
    fail(ctx, 'noGroup', { name: rest.slice(1).join(' ') });
    return;
  }
  if (action === 'restore') {
    say(ctx, 'messages.layoutRestored', { count: restoreLayout(group) });
  } else if (action === 'reset') {
    group.layout = {};
    say(ctx, 'messages.layoutReset');
  } else {
    say(ctx, 'messages.layoutSaved', { count: saveLayout(group) });
  }
}

/**
 * Handles `unlink`: keeps the selected objects on this page only.
 *
 * @param {object} ctx Context.
 * @returns {void}
 */
function unlinkCommand(ctx) {
  let n = 0;
  for (const obj of ctx.objects) {
    const found = linkOf(obj.id);
    if (found) {
      unlinkPage(found.group, found.linkId, obj.get('_pageid'));
      markPageOnly(found.group, obj.id);
      n += 1;
    }
  }
  say(ctx, 'messages.unlinked', { count: n });
}

/**
 * Handles `pause` and `resume`.
 *
 * @param {object} ctx Context.
 * @param {string[]} rest Words.
 * @param {string} sub `pause` or `resume`.
 * @returns {void}
 */
function pauseCommand(ctx, rest, sub) {
  const group = resolveGroup(
    ctx,
    rest.filter((w) => !['sync', 'keep'].includes(w.toLowerCase())).join(' ') || undefined
  );
  if (!group) {
    fail(ctx, 'noGroup', { name: rest.join(' ') });
    return;
  }
  group.paused = sub === 'pause';
  if (group.paused) {
    say(ctx, 'messages.paused', { name: group.name });
    return;
  }
  const preview = repairGroup(group, { dryRun: true });
  say(ctx, 'messages.resumed', { name: group.name, count: repairTotal(preview) });
  if (repairTotal(preview) > 0) {
    showRepair(ctx, group, preview, true);
  }
}

/**
 * Handles `undo [group]`.
 *
 * @param {object} ctx Context.
 * @param {string[]} rest Words.
 * @returns {void}
 */
function undoCommand(ctx, rest) {
  const group = resolveGroup(ctx, rest.join(' ') || undefined);
  if (!group?.recycle.length) {
    say(ctx, 'messages.nothingToUndo');
    return;
  }
  const res = restoreEntry(group, 0);
  say(ctx, 'messages.restored', { count: res.restored, failed: res.failed });
}

/**
 * Handles `recycle [group] [restore <n>|empty yes]`.
 *
 * @param {object} ctx Context.
 * @param {string[]} rest Words.
 * @returns {void}
 */
function recycleCommand(ctx, rest) {
  const i = rest.findIndex((w) => ['restore', 'empty'].includes(w.toLowerCase()));
  const ref = (i >= 0 ? rest.slice(0, i) : rest).join(' ');
  const group = resolveGroup(ctx, ref || undefined);
  if (!group) {
    fail(ctx, 'noGroup', { name: ref });
    return;
  }
  const action = i >= 0 ? rest[i].toLowerCase() : '';
  if (action === 'restore') {
    const n = Math.max(1, Number(rest[i + 1]) || 1) - 1;
    const res = restoreEntry(group, n);
    say(ctx, res.ok ? 'messages.restored' : 'messages.nothingToUndo', {
      count: res.restored,
      failed: res.failed,
    });
  } else if (action === 'empty') {
    const confirmed = (rest[i + 1] || '').toLowerCase() === 'yes';
    if (confirmed) {
      group.recycle = [];
    }
    say(ctx, confirmed ? 'messages.recycleEmptied' : 'messages.notConfirmed');
  }
  showRecycle(ctx, group);
}

/**
 * Handles `settings [group <group>]`, `settings reset [group <group>] yes`
 * and 0.1.x's `config command|<word>`.
 *
 * @param {object} ctx Context.
 * @param {string[]} rest Words.
 * @param {string} sub `settings` or `config`.
 * @returns {void}
 */
function settingsCommand(ctx, rest, sub) {
  const words = rest.map((w) => w.toLowerCase());
  if (sub === 'config' && rest[0]?.includes('|')) {
    // 0.1.x: config key|value
    const [k, v] = rest[0].split('|');
    if (k === 'command' && /^[a-z0-9_-]+$/i.test(v || '')) {
      getState().aliases.push(`!${v.toLowerCase()}`);
    }
  }
  if (words[0] === 'reset') {
    const group = words[1] === 'group' ? findGroup(rest[2]) : null;
    const confirmed = words.includes('yes');
    if (confirmed) {
      resetSettings(group);
    }
    say(ctx, confirmed ? 'messages.settingsReset' : 'messages.notConfirmed');
    showSettings(ctx, group);
    return;
  }
  const group = words[0] === 'group' ? findGroup(rest[1]) : null;
  if (words[0] === 'group' && !group) {
    fail(ctx, 'noGroup', { name: rest[1] || '' });
    return;
  }
  showSettings(ctx, group);
}

/** GM commands: the first word, then a handler taking (ctx, rest, sub). */
const COMMANDS = {
  menu: (ctx) => showMenu(ctx),
  help: (ctx) => showHelp(ctx),
  handouts: (ctx) => {
    installHandouts();
    say(ctx, 'messages.handouts');
  },
  group: groupCommand,
  players: playersCommand,
  move: moveCommand,
  layout: layoutCommand,
  hide: (ctx, rest) => visibilityCommand(ctx, true, rest[0]),
  show: (ctx, rest) => visibilityCommand(ctx, false, rest[0]),
  status: (ctx) => showStatus(ctx),
  unlink: unlinkCommand,
  repair: repairCommand,
  pause: pauseCommand,
  resume: pauseCommand,
  undo: undoCommand,
  recycle: recycleCommand,
  settings: settingsCommand,
  config: settingsCommand,
  set: setCommand,
  reset: (ctx) => say(ctx, 'messages.resetMoved', { command: `${COMMAND} settings reset` }),
  request: requestCommand,
  prune: (ctx) => {
    const r = prune();
    say(ctx, 'messages.pruned', { links: r.links, pages: r.pages });
  },
};
COMMANDS.journal = COMMANDS.handouts;

/**
 * Handles a chat message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function handleChat(msg) {
  if (msg.type !== 'api') {
    return;
  }
  const words = parseCommand(msg.content);
  if (!words) {
    return;
  }
  if (Date.now() - lastSweep > SWEEP_EVERY_MS) {
    lastSweep = Date.now();
    sweepRequests();
  }
  const { args, flags } = takeFlags(words);
  const ctx = buildContext(msg, flags);
  const sub = (args[0] || 'menu').toLowerCase();
  const rest = args.slice(1);

  if (!playerIsGM(msg.playerid)) {
    if (['players', 'where', 'menu'].includes(sub) && getSetting('playerMenu') === 'players') {
      showWhere(ctx);
    } else {
      fail(ctx, 'gmOnly');
    }
    return;
  }
  const handler = Object.hasOwn(COMMANDS, sub) ? COMMANDS[sub] : null;
  if (handler) {
    handler(ctx, rest, sub);
  } else {
    fail(ctx, 'unknownCommand', { command: sub });
  }
}
