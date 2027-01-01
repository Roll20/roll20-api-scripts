// ————— CHANGING TOKENS THROUGH TOKENMOD —————
// With the useTokenMod setting on, damage, healing and markers go to a token as one !token-mod command, so that Mods
// which only listen to TokenMod, such as ScriptCards' triggers, see them. A Mod that listens to both hears of each
// change once: from TokenMod here, and from SmartAoE's own observers only when TokenMod did not make the change.

import { sayError } from './chat.js';
import { scriptName } from './constants.js';
import { markerTag, splitStatusMarkers } from './damage.js';
import { setTokenAndSheet, readSheetBars } from './linkedbars.js';
import { notifyObservers, tokenSnapshot } from './observers.js';
import { getConfig } from './state.js';
import { tr } from './text.js';

/** How long TokenMod has to make a change before SmartAoE makes it itself, in milliseconds. */
export const ANSWER_WITHIN = 3000;

/** The same, once it has failed to answer. */
const ANSWER_AGAIN = 500;

/** Changes to one token within LOOP_WINDOW that look like a trigger setting itself off. */
export const LOOP_LIMIT = 10;
const LOOP_WINDOW = 60000;

/** How often, and how many times, to look for a linked bar that has not caught up with its attribute. */
const SETTLE_EVERY = 50;
const SETTLE_LOOKS = 10;

/** Token id to the function that says TokenMod has changed it. */
const waiting = new Map();

/** Token id to the times of its latest changes. */
const recent = new Map();

/** Whether SmartAoE listens to TokenMod yet, whether it has stopped answering, and the problems the GM was told of. */
let listening = false;
let silent = false;
const told = new Set();

/** Whether TokenMod is installed, in a version that says when it changes a token. */
export const hasTokenMod = () => typeof TokenMod !== 'undefined' && typeof TokenMod?.ObserveTokenChange === 'function';

/**
 * Tells the GM about a problem, once until the sandbox restarts.
 *
 * @param {string} key - Text key.
 * @param {object} [vars] - Placeholder values.
 * @param {string} [about] - What the problem is about, when it can happen to several things.
 */
const tellOnce = function (key, vars, about = '') {
  if (told.has(key + about)) return;
  told.add(key + about);
  sayError('/w gm', tr(key, vars));
};

/**
 * Whether results are to go through TokenMod. The GM is told when the setting is on without TokenMod.
 *
 * @returns {boolean} True when they are.
 */
export const usesTokenMod = function () {
  if (!getConfig().useTokenMod) return false;
  if (hasTokenMod()) return true;
  tellOnce('errors.noTokenMod');
  return false;
};

/** Listens to TokenMod, for its answer to each command. */
const listen = function () {
  if (listening) return;
  listening = true;
  TokenMod.ObserveTokenChange((tok) => {
    silent = false;
    waiting.get(tok.id)?.();
  });
};

/** The latest change of all: each one waits for those before it, so it starts from the values they left. */
let last = Promise.resolve();

/**
 * Runs a task once every earlier one has finished. TokenMod answers a moment after it is asked, so two results applied
 * at the same time would otherwise both start from the same HP, and one would be lost.
 *
 * @param {Function} task - Resolves when it is done.
 * @returns {Promise<void>} Resolves when the task is done.
 */
export const inTurn = function (task) {
  last = last.then(task).catch((err) => log(`${scriptName}: ${err?.message || err}`));
  return last;
};

/** The marker changes that turn one list of markers into another: tags to take off and markers to put on. */
const markerChanges = function (now, wanted) {
  const nowTags = new Set(now.map(markerTag));
  const wantedTags = new Set(wanted.map(markerTag));
  return {
    off: now.map(markerTag).filter((tag) => !wantedTags.has(tag)),
    on: wanted.filter((marker) => !nowTags.has(markerTag(marker))),
  };
};

/**
 * The !token-mod command for some changes to a token. "=" keeps a minus value from being read as "take away". A marker
 * whose name has a space in it would be read as another one, so it is left for settle.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {object} changes - Properties and their new values.
 * @returns {string|undefined} Command, or undefined when there is nothing TokenMod can do.
 */
const commandFor = function (tok, changes) {
  const parts = Object.entries(changes).map(([key, value]) => {
    if (key === 'statusmarkers') {
      const { off, on } = markerChanges(splitStatusMarkers(tok.get(key)), splitStatusMarkers(value));
      const markers = [...off.map((tag) => `-${tag}`), ...on.map((marker) => marker.replace(/@(\d+)$/, ':$1'))];
      const readable = markers.filter((part) => /^[^\s|'"]+$/.test(part));
      return readable.length > 0 ? [key, ...readable].join('|') : '';
    }
    if (key === 'layer') return `${key}|${value}`;
    if (value === '') return `${key}|`;
    return /^-?\d+(\.\d+)?$/.test(value) ? `${key}|=${value}` : `${key}|'${value}'`;
  });
  const set = parts.filter(Boolean);
  if (set.length === 0) return undefined;
  //whoever clicked, the change is SmartAoE's, so it is made as a GM: TokenMod only lets a GM name tokens
  const gm = findObjs({ _type: 'player' }).find((p) => playerIsGM(p.id));
  const as = gm ? ` --api-as ${gm.id}` : '';
  return `!token-mod${as} --ignore-selected --ids ${tok.id} --set ${set.join(' ')}`;
};

/** Whether a token has been changed so often in the last minute that a trigger must be setting itself off. */
const isLooping = function (tokID) {
  const now = Date.now();
  const times = (recent.get(tokID) ?? []).filter((time) => now - time < LOOP_WINDOW);
  times.push(now);
  recent.set(tokID, times);
  return times.length > LOOP_LIMIT;
};

/** Makes the changes without TokenMod, and tells the Mods that listen to SmartAoE. */
const changeDirectly = function (tok, changes) {
  const prevTok = tokenSnapshot(tok);
  setTokenAndSheet(tok, changes);
  notifyObservers('tokenChange', tok, prevTok);
};

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * What TokenMod left undone, looked at in the moment it says it has changed the token: whatever changes after that is
 * another Mod's work, such as a trigger that moves damage to another bar, and is not to be put back.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {object} changes - What was asked for.
 * @param {object} before - The same properties before the command.
 * @returns {{bars: string[], off: string[], on: string[], layer: string}} Bars that still have their old value, tags of
 *   markers that are still there, markers that are not, and the layer if the token is not on it.
 */
const leftUndone = function (tok, changes, before) {
  const { statusmarkers, layer, ...bars } = changes;
  const tags = new Set(splitStatusMarkers(tok.get('statusmarkers')).map(markerTag));
  const { off, on } =
    statusmarkers === undefined
      ? { off: [], on: [] }
      : markerChanges(splitStatusMarkers(before.statusmarkers), splitStatusMarkers(statusmarkers));
  return {
    bars: Object.keys(bars).filter((key) => tok.get(key) === before[key]),
    off: off.filter((tag) => tags.has(tag)),
    on: on.filter((marker) => !tags.has(markerTag(marker))),
    layer: tok.get('layer') === layer ? undefined : layer,
  };
};

/**
 * Puts right what TokenMod left undone. It passes over a marker whose name it can't read, such as one with a space, and
 * can't read a bar's text with a quote in it. A linked bar only takes a moment to follow its attribute.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {object} changes - What was asked for.
 * @param {object} before - The same properties before the command.
 * @param {object} undone - What leftUndone found.
 */
const settle = async function (tok, changes, before, { bars, off, on, layer }) {
  if (off.length + on.length > 0) {
    const kept = splitStatusMarkers(tok.get('statusmarkers')).filter((marker) => !off.includes(markerTag(marker)));
    tok.set('statusmarkers', [...kept, ...on].join(','));
  }
  if (layer !== undefined) tok.set('layer', layer);
  const behind = () => bars.filter((key) => tok.get(key) === before[key]);
  for (let look = 0; look < SETTLE_LOOKS && behind().length > 0; look++) {
    await pause(SETTLE_EVERY);
  }
  behind().forEach((key) => tok.set(key, changes[key]));
};

/**
 * Changes a token with one !token-mod command, and waits until TokenMod has done it. What is the same already is left
 * out; with nothing left, no command is sent. SmartAoE makes the change itself when TokenMod doesn't answer, or when
 * a trigger seems to be setting itself off: triggers don't see that change, so the loop ends.
 *
 * @param {object} tok - Roll20 graphic.
 * @param {object} wanted - Properties and their new values.
 * @returns {Promise<void>} Resolves once the token has changed.
 */
export const changeThroughTokenMod = async function (tok, wanted) {
  const changes = Object.fromEntries(
    Object.entries(wanted).filter(([key, value]) => String(tok.get(key) ?? '') !== String(value)),
  );
  if (Object.keys(changes).length === 0) return;
  const command = commandFor(tok, changes);
  if (!command) {
    changeDirectly(tok, changes);
    return;
  }
  if (isLooping(tok.id)) {
    tellOnce('errors.tokenModLoop', { name: tok.get('name') }, tok.id);
    changeDirectly(tok, changes);
    return;
  }
  listen();
  const watchBars = await readSheetBars(tok, changes);
  const before = Object.fromEntries(Object.keys(changes).map((key) => [key, tok.get(key)]));
  const undone = await new Promise((resolve) => {
    const timer = setTimeout(resolve, silent ? ANSWER_AGAIN : ANSWER_WITHIN);
    waiting.set(tok.id, () => {
      clearTimeout(timer);
      resolve(leftUndone(tok, changes, before));
    });
    sendChat(scriptName, command);
  });
  waiting.delete(tok.id);
  if (!getObj('graphic', tok.id)) return;
  if (undone) {
    await settle(tok, changes, before, undone);
    watchBars();
    return;
  }
  silent = true;
  tellOnce('errors.tokenModSilent');
  changeDirectly(tok, changes);
};
