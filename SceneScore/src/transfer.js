// Moves playlists, triggers and soundboard groups to another game, as text in a
// handout. IDs differ from game to game, so pages, characters and Jukebox tracks
// go by name. An import only adds: it changes and deletes nothing.

import { getConfig, getState } from './state.js';
import {
  HANDOUT_EXPORT_NAME,
  HANDOUT_IMPORT_NAME,
  MAX_NAME,
  MAX_PLAYLISTS,
  MAX_SOUNDS,
  MAX_TRIGGERS,
} from './constants.js';
import { handoutHeader, STYLE, upsertHandout } from './handouts.js';
import { getDirectionStyle, keepCodeLtr } from './i18n.js';
import {
  addSound,
  changePlaylist,
  changeSound,
  createPlaylist,
  findPlaylist,
  findTrack,
} from './playlists.js';
import { addButtons, createGroup } from './soundboard.js';
import { tr } from './text.js';
import { addTrigger, changeTrigger } from './triggers.js';
import { cleanName, encodeSafely, escapeHtml, isRecord, toText } from './utils.js';

const DATA = /SCENESCORE-EXPORT\|1\|([\w%.~-]+)\|END/;
const MAX_TEXT = 4_000_000;
const TRIGGER_PARTS = ['who', 'name', 'amount', 'text', 'moves'];

const listOf = (value, max) => (Array.isArray(value) ? value.filter(Boolean).slice(0, max) : []);

// ------------------------------------------------------------------ export

const nameOf = (type, id) => getObj(type, id || '')?.get('name') || '';

/** What another game can find a sound by. */
const refOf = (sound) =>
  sound.source === 'jukebox' ? getObj('jukeboxtrack', sound.ref)?.get('title') || '' : sound.ref;

/** Whether a trigger belongs to one token or door, which no other game has. */
const isTiedHere = (t) => Boolean(t.token || t.area || t.door);

/** Gathers everything in a form that holds no IDs of this game. */
function gather() {
  const { playlists, triggers, groups } = getState();
  const place = (id) => playlists.findIndex((p) => p.id === id);
  return {
    playlists: playlists.map(({ name, kind, pick, volume, sounds }) => ({
      name,
      kind,
      pick,
      volume,
      sounds: sounds.map((s) => ({
        source: s.source,
        ref: refOf(s),
        name: s.name,
        volume: s.volume,
        loop: s.loop,
        delay: s.delay || 0,
        channel: s.channel,
      })),
    })),
    triggers: triggers
      .filter((t) => !isTiedHere(t))
      .map((t) => ({
        ...Object.fromEntries(TRIGGER_PARTS.filter((key) => t[key]).map((key) => [key, t[key]])),
        type: t.type,
        on: t.on,
        chance: t.chance,
        cooldown: t.cooldown,
        playlist: place(t.playlist),
        character: nameOf('character', t.character),
        page: nameOf('page', t.page),
      })),
    groups: groups.map((g) => ({
      name: g.name,
      buttons: g.buttons.map((b) => [
        place(b.playlist),
        findPlaylist(b.playlist)?.sounds.findIndex((s) => s.id === b.sound) ?? -1,
      ]),
    })),
  };
}

/** Lays out one of the two handouts. */
function buildPage(titleKey, bodyKey, text) {
  return [
    `<div style="${STYLE.outer}${getDirectionStyle(getConfig().language)}">`,
    handoutHeader(tr(titleKey), tr('board.subtitle')),
    `<p style="${STYLE.p}">${keepCodeLtr(escapeHtml(tr(bodyKey)), getConfig().language)}</p>`,
    '</div>',
    text ? `<p style="word-break:break-all;font-size:0.8em">${text}</p>` : '',
  ].join('');
}

/**
 * Writes everything to the export handout.
 *
 * @returns {{handout: object|null, left: number}} The handout, and how many
 *   triggers were left out because they belong to one token or door.
 */
export function exportAll() {
  const text = `SCENESCORE-EXPORT|1|${encodeSafely(JSON.stringify(gather()))}|END`;
  return {
    handout: upsertHandout(
      HANDOUT_EXPORT_NAME,
      buildPage('titles.export', 'transfer.exportBody', text)
    ),
    left: getState().triggers.filter(isTiedHere).length,
  };
}

// ------------------------------------------------------------------ import

/** Reads the exported text out of a handout's notes. Returns null when there is none. */
function readData(notes) {
  const plain = toText(notes)
    .slice(0, MAX_TEXT)
    .replaceAll(/<[^<>]*>|&nbsp;|\s/g, '');
  try {
    const data = JSON.parse(decodeURIComponent(DATA.exec(plain)?.[1] || ''));
    return isRecord(data) ? data : null;
  } catch {
    return null;
  }
}

/** The words that `add` takes for a sound. */
function wordsFor({ source, ref, name }) {
  const words = toText(name).split(/\s+/);
  if (source === 'jukebox') {
    return [toText(ref)];
  }
  if (source === 'youtube') {
    const [video, list = ''] = toText(ref).split('/');
    const query = [video && `v=${video}`, list && `list=${list}`].filter(Boolean).join('&');
    return [`https://www.youtube.com/${video ? 'watch' : 'playlist'}?${query}`, ...words];
  }
  return [toText(ref), ...words];
}

const keysOf = (sounds) =>
  sounds
    .map((s) => `${s.source} ${s.ref}`)
    .sort((a, b) => a.localeCompare(b))
    .join();

/** Finds a playlist that an earlier import, or the GM, has already made here. */
function findSame({ name, kind, sounds }) {
  const here = sounds
    .map((s) => (s.source === 'jukebox' ? { ...s, ref: findTrack(s.ref)?.id } : s))
    .filter((s) => s.ref);
  const isNamed = (p) => p.name === name || p.name.replace(/ \d+$/, '') === name;
  return getState().playlists.find(
    (p) => isNamed(p) && p.kind === kind && keysOf(p.sounds) === keysOf(here)
  );
}

/** A name that no playlist has: "Tavern", then "Tavern 2". */
function freeName(name) {
  let free = name;
  let n = 1;
  while (findPlaylist(free)) {
    n += 1;
    free = `${name.slice(0, MAX_NAME - 5)} ${n}`;
  }
  return free;
}

/** Adds one playlist. Returns it with its sounds in their old order, some of them missing. */
function importPlaylist(raw, report) {
  const name = cleanName(raw.name, MAX_NAME);
  const sounds = listOf(raw.sounds, MAX_SOUNDS).filter(isRecord);
  const same = findSame({ name, kind: raw.kind, sounds });
  if (same) {
    report.same += 1;
    const find = (s) =>
      same.sounds.find(
        (have) =>
          have.source === s.source &&
          have.ref === (s.source === 'jukebox' ? findTrack(s.ref)?.id : s.ref)
      );
    return { playlist: same, sounds: sounds.map(find) };
  }
  const made = createPlaylist(raw.kind, freeName(name));
  if (!made.ok) {
    report.left.push(name || '?');
    return null;
  }
  const { playlist } = made;
  report.playlists += 1;
  changePlaylist(playlist, 'pick', raw.pick);
  changePlaylist(playlist, 'volume', raw.volume);
  const added = sounds.map((s) => {
    const result = addSound(playlist, s.source, wordsFor(s));
    if (!result.ok) {
      report.left.push(`${playlist.name}: ${cleanName(s.name || s.ref, MAX_NAME)}`);
      return undefined;
    }
    ['name', 'volume', 'loop', 'delay', 'channel'].forEach((key) =>
      changeSound(result.sound, key, s[key])
    );
    return result.sound;
  });
  return { playlist, sounds: added };
}

const findNamed = (type, name) => findObjs({ _type: type, name })[0];

const isSameTrigger = (a) => (b) =>
  a !== b &&
  ['type', 'playlist', 'page', 'character', ...TRIGGER_PARTS].every(
    (key) => (a[key] || '') === (b[key] || '')
  );

/** Adds one trigger, unless its page or character is not in this game. */
function importTrigger(raw, playlist, report) {
  const page = raw.page ? findNamed('page', raw.page) : undefined;
  const character = raw.character ? findNamed('character', raw.character) : undefined;
  const leave = () =>
    report.left.push(
      [tr(`triggerKinds.${cleanName(raw.type, 20)}`), raw.character, raw.page]
        .filter(Boolean)
        .map((part) => cleanName(part, MAX_NAME))
        .join(', ')
    );
  if (!playlist || (raw.page && !page) || (raw.character && !character)) {
    leave();
    return;
  }
  const params = Object.fromEntries(
    TRIGGER_PARTS.filter((key) => raw[key]).map((key) => [key, toText(raw[key])])
  );
  const result = addTrigger(
    raw.type,
    playlist,
    { ...params, page: page ? 'here' : '' },
    { here: page?.id }
  );
  if (!result.ok) {
    leave();
    return;
  }
  const { trigger } = result;
  if (character) {
    delete trigger.who;
    Object.assign(trigger, { name: '', character: character.id });
  }
  const s = getState();
  if (s.triggers.some(isSameTrigger(trigger))) {
    s.triggers = s.triggers.filter((t) => t !== trigger);
    report.same += 1;
    return;
  }
  ['on', 'chance', 'cooldown'].forEach((key) => changeTrigger(trigger, key, raw[key], {}));
  report.triggers += 1;
}

/** Adds one soundboard group, unless there is one with its name. */
function importGroup(raw, made, report) {
  const name = cleanName(raw.name, MAX_NAME);
  if (getState().groups.some((g) => g.name === name)) {
    report.same += 1;
    return;
  }
  const result = createGroup(name);
  if (!result.ok) {
    report.left.push(name || '?');
    return;
  }
  report.groups += 1;
  for (const [place, sound] of listOf(raw.buttons, MAX_SOUNDS * 2).filter(Array.isArray)) {
    const found = made[place];
    const wanted = sound >= 0 ? found?.sounds[sound]?.id : '';
    if (found && wanted !== undefined) {
      addButtons(result.group, found.playlist, wanted);
    }
  }
}

/** Adds everything in the exported data. */
function addAll(data) {
  const report = { playlists: 0, triggers: 0, groups: 0, same: 0, left: [] };
  const made = listOf(data.playlists, MAX_PLAYLISTS)
    .filter(isRecord)
    .map((p) => importPlaylist(p, report));
  listOf(data.triggers, MAX_TRIGGERS)
    .filter(isRecord)
    .forEach((t) => importTrigger(t, made[t.playlist]?.playlist, report));
  listOf(data.groups, MAX_PLAYLISTS)
    .filter(isRecord)
    .forEach((g) => importGroup(g, made, report));
  return report;
}

/**
 * Adds what is in the import handout, or makes that handout for the GM to paste into.
 *
 * @param {Function} done Gets {handout, report}. With no report, there was nothing to read.
 * @returns {void}
 */
export function importAll(done) {
  const [handout] = findObjs({ _type: 'handout', name: HANDOUT_IMPORT_NAME });
  if (!handout) {
    const page = buildPage('titles.import', 'transfer.importBody', '');
    done({ handout: upsertHandout(HANDOUT_IMPORT_NAME, page), report: null });
    return;
  }
  handout.get('notes', (notes) => {
    const data = readData(notes);
    done({ handout, report: data && addAll(data) });
  });
}
