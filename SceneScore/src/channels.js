// Channels: music, ambience, effects and voice. Each sound has one, and each
// listener's extension has a volume for each, which changes only what they hear.
//
// The extensions need to know the channel of every sound. Each one that asks is
// sent the whole list once, then only what changes. They are told in whispers,
// as a hidden message to everyone would be a blank line for players without the
// extension.

import { whisperTarget } from './chat.js';
import { CHANNELS, SCRIPT_NAME } from './constants.js';
import { sendChannels } from './signals.js';
import { getState } from './state.js';

// Changes that come together are sent together.
const DELAY_MS = 300;
const LETTERS = { mood: 'm', element: 'e', jukebox: 'j', youtube: 'y' };
// Another Mod can have hundreds of voices, so a long list goes in parts.
const PART_SIZE = 200;
// Listing the voices looks through the whole Jukebox, so the list is kept this long.
const VOICES_MS = 200;
let voices = { at: 0, ids: new Set() };
let timer = null;
let sent = new Map();

/** The Jukebox tracks that are voice recordings of the Parley Mod, by ID. */
function parleyVoices() {
  const now = Date.now();
  if (Math.abs(now - voices.at) >= VOICES_MS) {
    let ids = [];
    try {
      ids = globalThis.Parley?.voices?.() || [];
    } catch (err) {
      log(`${SCRIPT_NAME}: ${err?.stack || err}`);
    }
    voices = { at: now, ids: new Set(ids) };
  }
  return voices.ids;
}

const usualChannel = (playlist, sound) => {
  if (sound.source === 'jukebox' && parleyVoices().has(sound.ref)) {
    return 'voice';
  }
  return playlist.kind === 'background' ? 'music' : 'effects';
};

/**
 * Returns a sound's channel: the GM's choice, or the usual one. That is voice
 * for a recording of the Parley Mod, and otherwise depends on the playlist.
 *
 * @param {object} playlist Playlist.
 * @param {object} sound Sound.
 * @returns {string} music, ambience, effects or voice.
 */
export function channelOf(playlist, sound) {
  return sound.channel || usualChannel(playlist, sound);
}

/** Maps every sound to its channel. One in two playlists follows the one that played last. */
function buildMap() {
  const { playlists, playing } = getState();
  const map = new Map([...parleyVoices()].map((id) => [`${LETTERS.jukebox}${id}`, 'voice']));
  const add = (playlist, sound) =>
    map.set(`${LETTERS[sound.source]}${sound.ref}`, channelOf(playlist, sound));
  playlists.forEach((playlist) => playlist.sounds.forEach((sound) => add(playlist, sound)));
  for (const entry of [...playing.scene.sounds, ...playing.over].filter((e) => !e.due)) {
    const playlist = playlists.find((p) => p.id === entry.playlist);
    const sound = playlist?.sounds.find((s) => s.id === entry.sound);
    if (sound) {
      add(playlist, sound);
    }
  }
  return map;
}

/** Lists the sounds of a map by channel. */
const byChannel = (map) =>
  Object.fromEntries(
    CHANNELS.map((channel) => [
      channel,
      [...map].filter(([, its]) => its === channel).map(([key]) => key),
    ]).filter(([, keys]) => keys.length)
  );

/** Sends sounds and their channels, in parts when there are many. */
function sendMap(target, part, map) {
  const all = [...map];
  for (let at = 0; at === 0 || at < all.length; at += PART_SIZE) {
    sendChannels(target, at ? 'some' : part, byChannel(new Map(all.slice(at, at + PART_SIZE))));
  }
}

/** The whisper targets of those who asked and are still in the game. */
function targets() {
  const s = getState();
  s.listeners = s.listeners.filter((id) => getObj('player', id)?.get('online'));
  return new Set(s.listeners.map(whisperTarget));
}

function sendChanges() {
  timer = null;
  const map = buildMap();
  const changed = new Map([...map].filter(([key, channel]) => sent.get(key) !== channel));
  sent = map;
  if (changed.size) {
    targets().forEach((target) => sendMap(target, 'some', changed));
  }
}

/**
 * Tells the extensions about changed channels, shortly.
 *
 * @returns {void}
 */
export function scheduleChannels() {
  if (!timer && getState().listeners.length) {
    timer = setTimeout(sendChanges, DELAY_MS);
  }
}

/**
 * Sends one listener's extension every sound's channel, and the changes from now on.
 *
 * @param {string} playerId Roll20 player ID.
 * @returns {void}
 */
export function addListener(playerId) {
  const { listeners } = getState();
  if (!getObj('player', playerId)) {
    return;
  }
  if (!listeners.includes(playerId)) {
    listeners.push(playerId);
  }
  // Anything new since the last change goes to the others first.
  if (listeners.length > 1) {
    sendChanges();
  }
  sent = buildMap();
  sendMap(whisperTarget(playerId), 'all', sent);
}

/**
 * Sends everyone who was listening the whole list again, after the sandbox restarts.
 *
 * @returns {void}
 */
export function recallListeners() {
  sent = buildMap();
  targets().forEach((target) => sendMap(target, 'all', sent));
}
