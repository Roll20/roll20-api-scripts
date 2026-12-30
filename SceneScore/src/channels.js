// Channels: music, ambience, effects and voice. Each sound has one, and each
// listener's extension has a volume for each, which changes only what they hear.
//
// The extensions need to know the channel of every sound. Each one that asks is
// sent the whole list once, then only what changes. They are told in whispers,
// as a hidden message to everyone would be a blank line for players without the
// extension.

import { whisperTarget } from './chat.js';
import { CHANNELS } from './constants.js';
import { sendChannels } from './signals.js';
import { getState } from './state.js';

// Changes that come together are sent together.
const DELAY_MS = 300;
const LETTERS = { mood: 'm', element: 'e', jukebox: 'j', youtube: 'y' };
let timer = null;
let sent = new Map();

/**
 * Returns a sound's channel: the GM's choice, or the usual one for its playlist.
 *
 * @param {object} playlist Playlist.
 * @param {object} sound Sound.
 * @returns {string} music, ambience, effects or voice.
 */
export function channelOf(playlist, sound) {
  return sound.channel || (playlist.kind === 'background' ? 'music' : 'effects');
}

/** Maps every sound to its channel. One in two playlists follows the one that played last. */
function buildMap() {
  const { playlists, playing } = getState();
  const map = new Map();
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
    targets().forEach((target) => sendChannels(target, 'some', byChannel(changed)));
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
  sendChannels(whisperTarget(playerId), 'all', byChannel(sent));
}

/**
 * Sends everyone who was listening the whole list again, after the sandbox restarts.
 *
 * @returns {void}
 */
export function recallListeners() {
  sent = buildMap();
  targets().forEach((target) => sendChannels(target, 'all', byChannel(sent)));
}
