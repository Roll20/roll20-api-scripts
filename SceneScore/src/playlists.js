// Playlists: small named sets of sounds, each with its own volume and Play
// once or Loop. They are data only; player.js plays them.

import {
  CHANNELS,
  KINDS,
  MAX_DELAY,
  MAX_NAME,
  MAX_PLAYLISTS,
  MAX_SOUNDS,
  MAX_SOUNDS_IN_ALL,
  PICKS,
  SOURCES,
} from './constants.js';
import { getState, newId } from './state.js';
import { tr } from './text.js';
import { clampNumber, cleanName, parseBoolean, toText } from './utils.js';

const SYRINSCAPE_ID = /^\d{1,12}$/;
const YOUTUBE_HOST = /^https:\/\/(?:(?:www|m|music)\.)?(?:youtube\.com|youtu\.be)\//;
const YOUTUBE_VIDEO = /(?:[?&]v=|youtu\.be\/|\/(?:embed|shorts|live)\/)([\w-]{11})(?![\w-])/;
const YOUTUBE_LIST = /[?&]list=([\w-]{10,60})(?![\w-])/;

/** A result that says why something could not be done (an errors.* key). */
const fail = (error, vars = {}) => ({ ok: false, error, vars });

/**
 * Finds a playlist by its ID or its name.
 *
 * @param {*} wanted ID or name, in any case.
 * @returns {object|undefined} Playlist.
 */
export function findPlaylist(wanted) {
  const text = toText(wanted).toLowerCase();
  const all = getState().playlists;
  return text
    ? all.find((p) => p.id === text) || all.find((p) => p.name.toLowerCase() === text)
    : undefined;
}

/**
 * Makes a playlist.
 *
 * @param {string} kind background or effect.
 * @param {*} rawName Name.
 * @returns {{ok: boolean, playlist?: object, error?: string, vars?: object}} Result.
 */
export function createPlaylist(kind, rawName) {
  const name = cleanName(rawName, MAX_NAME);
  if (!KINDS.includes(kind) || !name) {
    return fail('newUsage');
  }
  if (findPlaylist(name)) {
    return fail('nameUsed', { name });
  }
  if (getState().playlists.length >= MAX_PLAYLISTS) {
    return fail('tooManyPlaylists', { max: MAX_PLAYLISTS });
  }
  const playlist = { id: newId('p'), name, kind, pick: 'all', volume: 100, sounds: [] };
  getState().playlists.push(playlist);
  return { ok: true, playlist };
}

/**
 * Deletes a playlist and every trigger that plays it.
 *
 * @param {object} playlist Playlist.
 * @returns {void}
 */
export function deletePlaylist(playlist) {
  const s = getState();
  s.playlists = s.playlists.filter((p) => p !== playlist);
  s.triggers = s.triggers.filter((t) => t.playlist !== playlist.id);
}

// The parts of a playlist the GM can change: how to check each.
const PLAYLIST_FIELDS = {
  volume: (raw) => clampNumber(raw, 0, 100),
  kind: (raw) => (KINDS.includes(toText(raw)) ? toText(raw) : null),
  pick: (raw) => (PICKS.includes(toText(raw)) ? toText(raw) : null),
  name: (raw) => cleanName(raw, MAX_NAME) || null,
};

/** Counts the sounds in all the playlists. */
const countSounds = () => getState().playlists.reduce((sum, p) => sum + p.sounds.length, 0);

/** Whether a playlist that plays everything would play two of a source at once. */
const hasTwo = (playlist, source) => playlist.sounds.filter((s) => s.source === source).length > 1;

/**
 * Changes one part of a playlist.
 *
 * @param {object} playlist Playlist.
 * @param {string} field volume, kind, pick or name.
 * @param {*} raw New value.
 * @returns {{ok: boolean, error?: string, vars?: object}} Result.
 */
export function changePlaylist(playlist, field, raw) {
  const value = Object.hasOwn(PLAYLIST_FIELDS, field) ? PLAYLIST_FIELDS[field](raw) : null;
  if (value === null) {
    return fail('badValue', { value: toText(raw) });
  }
  if (field === 'name') {
    const other = findPlaylist(value);
    if (other && other !== playlist) {
      return fail('nameUsed', { name: value });
    }
  }
  if (field === 'pick' && value === 'all') {
    if (hasTwo(playlist, 'mood')) {
      return fail('oneMood');
    }
    if (hasTwo(playlist, 'youtube')) {
      return fail('oneYoutube');
    }
  }
  playlist[field] = value;
  return { ok: true };
}

/**
 * Finds a Jukebox track by its ID or title.
 *
 * @param {*} wanted ID or title.
 * @returns {object|undefined} Track.
 */
export function findTrack(wanted) {
  const text = toText(wanted);
  const tracks = findObjs({ _type: 'jukeboxtrack' });
  return (
    tracks.find((t) => t.id === text) ||
    tracks.find((t) => toText(t.get('title')).toLowerCase() === text.toLowerCase())
  );
}

/**
 * Reads a YouTube link.
 *
 * @param {string} url Link.
 * @returns {{video: string, list: string}|null} IDs, or null when it is not one.
 */
export function readYoutube(url) {
  if (!YOUTUBE_HOST.test(url)) {
    return null;
  }
  const video = YOUTUBE_VIDEO.exec(url)?.[1] || '';
  const list = YOUTUBE_LIST.exec(url)?.[1] || '';
  return video || list ? { video, list } : null;
}

/** Reads the ID and name of a Syrinscape mood or element. */
function readSyrinscape(source, [ref, ...name]) {
  const kind = tr(`sources.${source}`);
  return SYRINSCAPE_ID.test(ref || '')
    ? { ok: true, ref, name: name.join(' ') || `${kind} ${ref}` }
    : fail('badSyrinscapeId');
}

/** Finds the Jukebox track named. */
function readJukebox(words) {
  const title = words.join(' ');
  const track = findTrack(title);
  return track
    ? { ok: true, ref: track.id, name: track.get('title') }
    : fail('noTrack', { title: cleanName(title, MAX_NAME) });
}

/** Reads a YouTube link and an optional name. */
function readTube([url, ...name]) {
  const found = readYoutube(url || '');
  if (!found) {
    return fail('badYoutube');
  }
  const usual = tr(found.video ? 'names.video' : 'names.list');
  return { ok: true, ref: `${found.video}/${found.list}`, name: name.join(' ') || usual };
}

/** Reads what follows the source in `add`. */
function readSound(source, words) {
  if (source === 'jukebox') {
    return readJukebox(words);
  }
  return source === 'youtube' ? readTube(words) : readSyrinscape(source, words);
}

/**
 * Adds a sound to a playlist. A playlist that plays everything holds one
 * Syrinscape mood, because a mood takes over from the one before, and one
 * YouTube item, because YouTube allows one to start by itself.
 *
 * @param {object} playlist Playlist.
 * @param {string} source mood, element, jukebox or youtube.
 * @param {string[]} words What follows it: an ID, a title or a link, then a name.
 * @returns {{ok: boolean, sound?: object, error?: string, vars?: object}} Result.
 */
export function addSound(playlist, source, words) {
  if (!SOURCES.includes(source)) {
    return fail('addUsage');
  }
  if (playlist.sounds.length >= MAX_SOUNDS) {
    return fail('tooManySounds', { max: MAX_SOUNDS });
  }
  if (countSounds() >= MAX_SOUNDS_IN_ALL) {
    return fail('tooManySoundsInAll', { max: MAX_SOUNDS_IN_ALL });
  }
  const read = readSound(source, words);
  if (!read.ok) {
    return read;
  }
  const same = playlist.sounds.filter((s) => s.source === source);
  if (same.some((s) => s.ref === read.ref)) {
    return fail('soundUsed');
  }
  if (playlist.pick === 'all' && same.length && source === 'mood') {
    return fail('oneMood');
  }
  if (playlist.pick === 'all' && same.length && source === 'youtube') {
    return fail('oneYoutube');
  }
  const sound = {
    id: newId('s'),
    source,
    ref: read.ref,
    name: cleanName(read.name, MAX_NAME) || source,
    volume: 100,
    loop: playlist.kind === 'background',
    delay: 0,
  };
  playlist.sounds.push(sound);
  return { ok: true, sound };
}

// The parts of a sound the GM can change: how to check each.
const SOUND_FIELDS = {
  volume: (raw) => clampNumber(raw, 0, 100),
  loop: (raw) => parseBoolean(raw),
  delay: (raw) => clampNumber(raw, 0, MAX_DELAY),
  channel: (raw) => (CHANNELS.includes(toText(raw)) ? toText(raw) : null),
  name: (raw) => cleanName(raw, MAX_NAME) || null,
};

/**
 * Changes one part of a sound.
 *
 * @param {object} sound Sound.
 * @param {string} field volume, loop, delay (seconds), channel or name.
 * @param {*} raw New value.
 * @returns {{ok: boolean, error?: string, vars?: object}} Result.
 */
export function changeSound(sound, field, raw) {
  const value = Object.hasOwn(SOUND_FIELDS, field) ? SOUND_FIELDS[field](raw) : null;
  if (value === null) {
    return fail('badValue', { value: toText(raw) });
  }
  sound[field] = value;
  return { ok: true };
}
