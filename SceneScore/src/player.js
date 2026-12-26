// Starts and stops sounds, and keeps the list of what is playing. It knows
// nothing about triggers: conductor.js decides which playlist plays.
//
// The Mod plays Jukebox tracks itself. Syrinscape and YouTube are played by
// the extension, so Syrinscape sounds that should be playing while no
// extension is connected wait until it is (sent: false). A sound with a delay
// is in the list from the start, with the time it is due.

import { MAX_OVER, OVERALL, STALE_VIDEO_MS } from './constants.js';
import { schedulePanel } from './panel.js';
import { findPlaylist } from './playlists.js';
import { isConnected, sendCue, sendTube } from './signals.js';
import { getState } from './state.js';
import { rich, tr } from './text.js';
import { escapeHtml } from './utils.js';

const TUBE_VOLUME_DELAY_MS = 1200;

/** What is playing, kept in the game so that a restarted sandbox knows it. */
const playing = () => getState().playing;
const isSyrinscape = (entry) => entry.source === 'mood' || entry.source === 'element';
const sameSound = (a) => (b) => a.source === b.source && a.ref === b.ref;

/**
 * How loud the Jukebox or YouTube plays a sound: its own volume, turned down by
 * the volume for everyone. Syrinscape does this itself.
 */
const levelOf = ({ source, volume }) =>
  Math.round((volume * getState()[OVERALL[source].key]) / 100);

// Syrinscape orders collected while something changes, sent as one cue.
let batch = [];
let tubeTimer = null;
const lastPicks = new Map();

const ORDER = { stop: 0, play: 1, volume: 2, loop: 3 };

/** Sends what was collected: stops, then the mood, then the other sounds. */
function flush() {
  if (batch.length) {
    const rank = (i) => ORDER[i.action] * 2 + Number(i.type !== 'mood');
    sendCue([...batch].sort((a, b) => rank(a) - rank(b)));
    batch = [];
  }
}

const order = (action, entry) =>
  batch.push({
    action,
    type: entry.source,
    ref: entry.ref,
    volume: entry.volume,
    loop: entry.loop,
  });

// ------------------------------------------------------------------ YouTube

/** Builds the link that players without the extension see. */
function tubeLink(entry) {
  const [video, list] = entry.ref.split('/');
  const query = [video && `v=${video}`, list && `list=${list}`].filter(Boolean).join('&amp;');
  const url = `https://www.youtube.com/${video ? 'watch' : 'playlist'}?${query}`;
  return `<a href="${url}">${escapeHtml(entry.name)}</a>`;
}

function startTube(entry) {
  const [video, list] = entry.ref.split('/');
  const { loop, ref } = entry;
  playing().tube = { ref, video, list, volume: levelOf(entry), loop, at: Date.now() };
  sendTube(
    'play',
    playing().tube,
    escapeHtml(tr('tube.playing')).replace('{video}', tubeLink(entry))
  );
}

/** Stops the video, if it is this one. */
function stopTube(ref) {
  if (playing().tube?.ref === ref) {
    playing().tube = null;
    sendTube('stop', null, escapeHtml(tr('tube.stopped')));
  }
}

/** Goes back to the background music's video after an effect's video ends. */
function resumeTube() {
  const entry = playing().scene.sounds.find((s) => s.source === 'youtube' && !s.due);
  if (entry && !playing().tube) {
    startTube(entry);
  }
}

/** Tells everyone a new volume once the GM has finished moving the slider. */
function changeTube(entry) {
  const { tube } = playing();
  if (tube?.ref !== entry.ref) {
    return;
  }
  tube.volume = levelOf(entry);
  tube.loop = entry.loop;
  clearTimeout(tubeTimer);
  tubeTimer = setTimeout(() => {
    if (playing().tube) {
      const html = rich('tube.volume', { volume: playing().tube.volume });
      sendTube('volume', playing().tube, html);
    }
  }, TUBE_VOLUME_DELAY_MS);
}

// ------------------------------------------------------------------ one sound

function startSound(entry) {
  if (entry.source === 'jukebox') {
    const track = getObj('jukeboxtrack', entry.ref);
    // A finished track can still say it is playing, and then would not start.
    track?.set({ playing: false, softstop: false });
    track?.set({ playing: true, softstop: false, volume: levelOf(entry), loop: entry.loop });
  } else if (entry.source === 'youtube') {
    startTube(entry);
  } else {
    entry.sent = isConnected();
    if (entry.sent) {
      order('play', entry);
    }
  }
}

/** Starts the sounds whose delay is over. */
function startDue() {
  const p = playing();
  const isDue = (e) => e.due && e.due <= Date.now();
  // Effects are not played late, so without the extension they are dropped.
  p.over = p.over.filter((e) => !isDue(e) || isConnected() || !isSyrinscape(e));
  for (const entry of [...p.scene.sounds, ...p.over].filter(isDue)) {
    delete entry.due;
    startSound(entry);
  }
  flush();
  schedulePanel();
}

const waitFor = (entry) => setTimeout(startDue, Math.max(0, entry.due - Date.now()));

/** Starts a sound of a playlist now, or once its delay is over. */
function beginSound(entry) {
  const { delay } = entry;
  delete entry.delay;
  if (delay) {
    entry.due = Date.now() + delay * 1000;
    entry.sent = false;
    waitFor(entry);
  } else {
    startSound(entry);
  }
}

function stopSound(entry) {
  if (entry.due) {
    return;
  }
  if (entry.source === 'jukebox') {
    getObj('jukeboxtrack', entry.ref)?.set({ playing: false, softstop: false });
  } else if (entry.source === 'youtube') {
    stopTube(entry.ref);
  } else if (entry.sent && isConnected()) {
    order('stop', entry);
  } else if (entry.sent) {
    playing().owed.push({ source: entry.source, ref: entry.ref });
  }
}

/** Gives a playing sound a new volume or loop, without restarting it. */
function adjustSound(entry, { volume, loop }) {
  const louder = entry.volume !== volume;
  const looped = entry.loop !== loop;
  Object.assign(entry, { volume, loop });
  if (entry.due || (!louder && !looped)) {
    return;
  }
  if (entry.source === 'jukebox') {
    getObj('jukeboxtrack', entry.ref)?.set({ volume: levelOf(entry), loop });
  } else if (entry.source === 'youtube') {
    changeTube(entry);
  } else if (entry.sent && isConnected()) {
    order(louder ? 'volume' : 'loop', entry);
  }
}

// ------------------------------------------------------------------ playlists

const makeEntry = (playlist, sound) => ({
  playlist: playlist.id,
  sound: sound.id,
  source: sound.source,
  ref: sound.ref,
  name: sound.name,
  volume: Math.round((playlist.volume * sound.volume) / 100),
  loop: sound.loop,
  delay: sound.delay || 0,
});

/** Lists the sounds to play: all of them, or one that differs from last time. */
function chooseSounds(playlist) {
  let { sounds } = playlist;
  if (playlist.pick === 'one' && sounds.length > 1) {
    const others = sounds.filter((s) => s.id !== lastPicks.get(playlist.id));
    sounds = [others[randomInteger(others.length) - 1]];
    lastPicks.set(playlist.id, sounds[0].id);
  }
  return sounds.map((s) => makeEntry(playlist, s));
}

/**
 * Changes the background music. Sounds in both the old and the new playlist
 * carry on without restarting.
 *
 * @param {string} id Playlist ID, or an empty string for silence.
 * @param {boolean} [again] Start sounds that have ended, even if this playlist is already playing.
 * @returns {void}
 */
export function setScene(id, again = false) {
  const { scene } = playing();
  if (scene.playlist === id && !again) {
    return;
  }
  const playlist = findPlaylist(id);
  const old = scene.sounds;
  const wanted = playlist ? chooseSounds(playlist) : [];
  const newMood = isConnected() && wanted.some((s) => s.source === 'mood' && !s.delay);
  scene.playlist = playlist ? playlist.id : '';
  scene.sounds = wanted;
  for (const entry of old) {
    // A new Syrinscape mood takes over from the old one by itself.
    const replaced = newMood && entry.source === 'mood';
    if (entry.due || (!replaced && !wanted.some(sameSound(entry)))) {
      stopSound(entry);
    }
  }
  wanted.forEach((entry, i) => {
    const before = old.find((e) => sameSound(entry)(e) && !e.due);
    if (before) {
      delete entry.delay;
      scene.sounds[i] = { ...entry, sent: before.sent, volume: before.volume, loop: before.loop };
      adjustSound(scene.sounds[i], entry);
    } else {
      beginSound(entry);
    }
  });
  resumeTube();
  flush();
}

/** Adds an effect to the list, in place of the same sound started earlier. */
function addOver(entry) {
  const p = playing();
  p.over = [...p.over.filter((e) => !sameSound(entry)(e)), entry].slice(-MAX_OVER);
}

/**
 * Plays a playlist, or one of its sounds, over the top of everything. While
 * no extension is connected its Syrinscape sounds are dropped, not played late.
 *
 * @param {object} playlist Playlist.
 * @param {object} [sound] One sound; all of them when left out.
 * @returns {void}
 */
export function playOver(playlist, sound) {
  // One sound on its own plays at once: the GM pressed its button.
  const entries = sound ? [{ ...makeEntry(playlist, sound), delay: 0 }] : chooseSounds(playlist);
  for (const entry of entries) {
    const inScene = playing().scene.sounds.some(sameSound(entry));
    if (!inScene && (isConnected() || !isSyrinscape(entry))) {
      beginSound(entry);
      addOver(entry);
    }
  }
  flush();
}

/**
 * Starts one sound of a playlist: as part of the background music when that
 * playlist is playing, otherwise over the top.
 *
 * @param {object} playlist Playlist.
 * @param {object} sound Sound.
 * @returns {void}
 */
export function playSound(playlist, sound) {
  const { scene } = playing();
  if (scene.playlist !== playlist.id) {
    playOver(playlist, sound);
    return;
  }
  const entry = { ...makeEntry(playlist, sound), delay: 0 };
  scene.sounds = [...scene.sounds.filter((s) => !sameSound(entry)(s)), entry];
  beginSound(entry);
  flush();
}

/**
 * Stops the sounds that match, wherever they are playing.
 *
 * @param {Function} match Tells whether to stop an entry.
 * @param {boolean} [effectsOnly] Leave the background music alone.
 * @returns {void}
 */
export function stopWhere(match, effectsOnly = false) {
  const p = playing();
  const stopping = p.over.filter(match);
  p.over = p.over.filter((e) => !match(e));
  if (!effectsOnly) {
    stopping.push(...p.scene.sounds.filter(match));
    p.scene.sounds = p.scene.sounds.filter((e) => !match(e));
  }
  stopping.forEach(stopSound);
  resumeTube();
  flush();
}

/**
 * Stops everything this Mod started, and everything Syrinscape is playing.
 *
 * @returns {void}
 */
export function stopEverything() {
  const p = playing();
  const jukeboxAndTube = [...p.scene.sounds, ...p.over].filter((e) => !isSyrinscape(e));
  p.scene = { playlist: '', sounds: [] };
  p.over = [];
  p.owed = [];
  jukeboxAndTube.forEach(stopSound);
  batch = [];
  if (isConnected()) {
    sendCue([{ action: 'stopall' }]);
  }
}

/**
 * Applies a playlist's changed volumes and loops to its sounds that are playing.
 *
 * @param {object} playlist Playlist.
 * @returns {void}
 */
export function applyLevels(playlist) {
  const p = playing();
  for (const entry of [...p.scene.sounds, ...p.over]) {
    const sound = playlist.sounds.find((s) => s.id === entry.sound);
    if (entry.playlist === playlist.id && sound) {
      adjustSound(entry, makeEntry(playlist, sound));
    }
  }
  flush();
}

/**
 * Sets how loud the Jukebox or YouTube is for everyone, at once for what is playing.
 *
 * @param {string} source jukebox or youtube.
 * @param {number} volume 0 to 100.
 * @returns {void}
 */
export function setOverall(source, volume) {
  getState()[OVERALL[source].key] = volume;
  const { scene, over } = playing();
  const live = [...scene.sounds, ...over].filter((e) => e.source === source && !e.due);
  for (const entry of live) {
    if (source === 'jukebox') {
      getObj('jukeboxtrack', entry.ref)?.set({ volume: levelOf(entry) });
    } else {
      changeTube(entry);
    }
  }
}

/**
 * Forgets a sound that has ended, or that failed to start.
 *
 * @param {string} source mood, element or youtube.
 * @param {string} ref Its ID.
 * @returns {boolean} Whether it was in the list.
 */
export function forget(source, ref) {
  const p = playing();
  const match = sameSound({ source, ref });
  const known = p.over.some(match) || p.scene.sounds.some(match);
  p.over = p.over.filter((e) => !match(e));
  p.scene.sounds = p.scene.sounds.filter((e) => !match(e));
  if (source === 'youtube' && p.tube?.ref === ref) {
    p.tube = null;
    resumeTube();
  }
  return known;
}

// ------------------------------------------------------------------ restarts

/**
 * Tidies the saved list after the sandbox restarts. The Mod cannot tell
 * whether Syrinscape is still playing what it left, so that is stopped and
 * started afresh once the extension connects. Sounds that play once are not
 * played again.
 *
 * @returns {void}
 */
export function recallPlaying() {
  const p = playing();
  for (const entry of [...p.scene.sounds, ...p.over]) {
    if (isSyrinscape(entry) && entry.sent) {
      p.owed.push({ source: entry.source, ref: entry.ref });
    }
    entry.sent = false;
  }
  p.over = [];
  p.scene.sounds = p.scene.sounds.filter((e) => e.loop || e.due || e.source === 'mood');
  p.scene.sounds.filter((e) => e.due).forEach(waitFor);
  for (const entry of p.scene.sounds.filter((e) => e.source === 'jukebox' && !e.due)) {
    const track = getObj('jukeboxtrack', entry.ref);
    if (track && (!track.get('playing') || track.get('softstop'))) {
      startSound(entry);
    }
  }
  if (p.tube && Date.now() - p.tube.at > STALE_VIDEO_MS) {
    p.tube = null;
  }
  resumeTube();
}

/**
 * Catches up when the extension connects: stops what was left playing, then
 * starts the background sounds that were waiting.
 *
 * @returns {void}
 */
export function catchUp() {
  const p = playing();
  p.owed
    .filter((e, i, all) => all.findIndex(sameSound(e)) === i)
    .forEach((entry) => order('stop', entry));
  p.owed = [];
  p.scene.sounds.filter((e) => isSyrinscape(e) && !e.sent && !e.due).forEach(startSound);
  flush();
}
