// Decides which playlist plays. Background music follows the game: the GM's
// own choice first, then the creature whose turn it is, combat, areas, a split
// party's page, and the page the players are on. Effects play over the top.

import { LASTING_TRIGGERS, MAX_EFFECTS_PER_SECOND, SLOTS } from './constants.js';
import { schedulePanel } from './panel.js';
import { catchUp, playOver, recallPlaying, setScene, stopEverything, stopWhere } from './player.js';
import { findPlaylist } from './playlists.js';
import { getConfig, getState } from './state.js';
import { matchesName, matchesToken } from './triggers.js';
import { isRecord } from './utils.js';

// The playlist the triggers call for, below the GM's own choice.
let auto = '';
// Lasting triggers that held when last looked at, so each starts once.
let holding = new Set();
const lastFired = new Map();
let effectTimes = [];

// ------------------------------------------------------------------ the game now

/** Reads the turn at the top of the tracker. */
export function topTurn() {
  return readTurns()[0];
}

/**
 * Reads the turn order.
 *
 * @returns {object[]} Turns, empty when there are none or they cannot be read.
 */
export function readTurns() {
  try {
    const turns = JSON.parse(Campaign().get('turnorder') || '[]');
    return Array.isArray(turns) ? turns : [];
  } catch {
    return [];
  }
}

const inCombat = () => Boolean(Campaign().get('initiativepage'));

/** Lists the pages that players moved apart from the others are on. */
export function splitPages() {
  const pages = Campaign().get('playerspecificpages');
  return isRecord(pages) ? Object.values(pages) : [];
}

/** Whether the players, or a player moved apart from the others, are on an area's page. */
function hasPlayersOnAreaPage(trigger) {
  const page = getObj('graphic', trigger.area)?.get('pageid');
  return Boolean(page) && [Campaign().get('playerpageid'), ...splitPages()].includes(page);
}

/** Whether a token's centre is inside an area token. */
function isInside(token, area) {
  return (
    Math.abs(token.get('left') - area.get('left')) <= area.get('width') / 2 &&
    Math.abs(token.get('top') - area.get('top')) <= area.get('height') / 2
  );
}

/**
 * Lists the tokens a trigger is about that are inside its area. The area is
 * read from its token each time, so it can be moved or resized.
 *
 * @param {object} trigger An area or leave trigger.
 * @returns {object[]} Tokens.
 */
export function tokensInArea(trigger) {
  const area = getObj('graphic', trigger.area);
  if (!area) {
    return [];
  }
  return findObjs({ _type: 'graphic', _pageid: area.get('pageid') }).filter(
    (token) => token.id !== area.id && matchesToken(trigger, token) && isInside(token, area)
  );
}

/** Whether it is the turn of whoever a trigger is about. */
function isTurn(trigger) {
  const turn = topTurn();
  if (!turn || !inCombat()) {
    return false;
  }
  const token = getObj('graphic', turn.id);
  return token
    ? matchesToken(trigger, token)
    : Boolean(trigger.name) && matchesName(turn.custom, trigger.name);
}

const HOLDS = {
  page: (t) => t.page === Campaign().get('playerpageid'),
  split: (t) => splitPages().includes(t.page),
  combat: (t) => inCombat() && isOnPage(t, Campaign().get('playerpageid')),
  turn: (t) => isTurn(t) && isOnPage(t, Campaign().get('playerpageid')),
  area: (t) => hasPlayersOnAreaPage(t) && tokensInArea(t).length > 0,
};

const isOnPage = (trigger, page) => !trigger.page || trigger.page === page;

// ------------------------------------------------------------------ playing

const playing = () => getState().playing;

function applyScene(again = false) {
  setScene(playing().manual || auto, again);
  schedulePanel();
}

/** Plays an effect, unless too many have just started. */
function playEffect(playlist) {
  const now = Date.now();
  effectTimes = effectTimes.filter((at) => now - at < 1000);
  if (effectTimes.length < MAX_EFFECTS_PER_SECOND) {
    effectTimes.push(now);
    playOver(playlist);
    schedulePanel();
  }
}

/**
 * Looks at the game and plays what its lasting triggers call for.
 *
 * @param {boolean} [silent] Start no effects: the triggers may have held for some time.
 * @returns {void}
 */
export function refresh(silent = false) {
  const s = getState();
  if (s.paused) {
    return;
  }
  const lasting = s.triggers.filter((t) => t.on && LASTING_TRIGGERS.includes(t.type));
  const active = lasting.filter((t) => HOLDS[t.type](t));
  const now = new Set(active.map((t) => t.id));
  s.playing.muted = s.playing.muted.filter((id) => now.has(id));
  const slots = {};
  for (const trigger of active) {
    const playlist = findPlaylist(trigger.playlist);
    if (playlist?.kind === 'background' && !s.playing.muted.includes(trigger.id)) {
      slots[trigger.type] = playlist.id;
    } else if (playlist?.kind === 'effect' && !silent && !holding.has(trigger.id)) {
      playEffect(playlist);
    }
  }
  for (const trigger of s.triggers.filter((t) => holding.has(t.id) && !now.has(t.id))) {
    // An effect that loops ends with its trigger.
    stopWhere((e) => e.loop && e.playlist === trigger.playlist, true);
  }
  holding = now;
  auto = SLOTS.map((slot) => slots[slot]).find(Boolean) || '';
  applyScene();
}

/**
 * Plays a playlist: background music becomes the GM's own choice, and an
 * effect plays over the top.
 *
 * @param {object} playlist Playlist.
 * @returns {void}
 */
export function play(playlist) {
  if (playlist.kind === 'effect') {
    playEffect(playlist);
    return;
  }
  playing().manual = playlist.id;
  applyScene(true);
}

/** Keeps the lasting triggers that hold now quiet, until they next start. */
function mute(match) {
  const holdingNow = getState().triggers.filter((t) => holding.has(t.id) && match(t));
  playing().muted = [...new Set([...playing().muted, ...holdingNow.map((t) => t.id)])];
}

/**
 * Stops a playlist. If a trigger started it, that trigger stays quiet until
 * it next starts.
 *
 * @param {object} playlist Playlist.
 * @returns {void}
 */
export function stop(playlist) {
  const p = playing();
  if (p.manual === playlist.id) {
    p.manual = '';
  }
  mute((t) => t.playlist === playlist.id);
  auto = auto === playlist.id ? '' : auto;
  stopWhere((e) => e.playlist === playlist.id, true);
  refresh(true);
  applyScene();
}

/**
 * Gives the music back to the triggers.
 *
 * @returns {void}
 */
export function playAutomatically() {
  playing().manual = '';
  playing().muted = [];
  refresh(true);
  applyScene();
}

/**
 * Stops everything. Triggers that hold now stay quiet until they next start.
 *
 * @returns {void}
 */
export function stopAll() {
  playing().manual = '';
  mute(() => true);
  auto = '';
  stopEverything();
  schedulePanel();
}

/**
 * Pauses or resumes the triggers. What is playing carries on.
 *
 * @param {boolean} paused Paused.
 * @returns {void}
 */
export function setPaused(paused) {
  getState().paused = paused;
  refresh(true);
  schedulePanel();
}

/**
 * Runs the triggers of one kind that match something that has just happened.
 *
 * @param {string} type Kind of trigger.
 * @param {string} page The page it happened on.
 * @param {Function} [matches] Tells whether a trigger is about it.
 * @returns {void}
 */
export function fire(type, page, matches = () => true) {
  const s = getState();
  if (s.paused) {
    return;
  }
  const now = Date.now();
  for (const trigger of s.triggers.filter((t) => t.on && t.type === type)) {
    const playlist = findPlaylist(trigger.playlist);
    const wait = (trigger.cooldown ?? getConfig().cooldown) * 1000;
    const rested = now - (lastFired.get(trigger.id) ?? -Infinity) >= wait;
    const due = playlist && rested && isOnPage(trigger, page) && matches(trigger);
    if (due && (trigger.chance >= 100 || randomInteger(100) <= trigger.chance)) {
      lastFired.set(trigger.id, now);
      play(playlist);
    }
  }
}

/**
 * Starts after the sandbox does: works out what should be playing, without
 * starting effects for things that happened earlier.
 *
 * @returns {void}
 */
export function startConductor() {
  recallPlaying();
  if (getState().paused) {
    auto = playing().manual ? '' : playing().scene.playlist;
  }
  refresh(true);
}

/**
 * Catches up when the extension connects.
 *
 * @returns {void}
 */
export function extensionConnected() {
  catchUp();
  schedulePanel(true);
}
