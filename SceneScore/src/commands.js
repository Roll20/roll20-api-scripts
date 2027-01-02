// The !scenescore command, for the GM's typing, buttons and extension.

import { addListener } from './channels.js';
import { whisper, whisperError, whisperTarget, withoutCards } from './chat.js';
import {
  API_PLAYER_ID,
  COMMAND,
  MAX_NAME,
  MAX_PLAYLISTS,
  MAX_TRIGGERS,
  OVERALL,
  SOURCES,
  TRIGGERS,
} from './constants.js';
import { updateHelp } from './help.js';
import {
  extensionConnected,
  play,
  playAutomatically,
  refresh,
  setPaused,
  stop,
  stopAll,
} from './conductor.js';
import { lastDoor } from './events.js';
import {
  askChoices,
  askKind,
  askPlaylist,
  askSounds,
  sendBoard,
  sendExport,
  sendGroup,
  sendHelp,
  sendImport,
  sendMainMenu,
  sendPlaylist,
  sendPlaylists,
  sendSettingsMenu,
  sendStatus,
  sendTrigger,
  sendTriggers,
  sendVolumes,
} from './menu.js';
import { schedulePanel } from './panel.js';
import { applyLevels, forget, playSound, setOverall, stopWhere } from './player.js';
import {
  addSound,
  changePlaylist,
  changeSound,
  createPlaylist,
  deletePlaylist,
  findPlaylist,
} from './playlists.js';
import {
  addButtons,
  createGroup,
  findGroup,
  groupButtons,
  scheduleBoard,
  updateBoard,
} from './soundboard.js';
import {
  isConnected,
  lineLink,
  sendCue,
  sendJoin,
  sendLink,
  sentItem,
  setConnected,
} from './signals.js';
import { getState, resetConfig, setConfigValue } from './state.js';
import { rich, tr } from './text.js';
import { exportAll, importAll } from './transfer.js';
import { addTrigger, changeTrigger, deleteTrigger, findTrigger, readParams } from './triggers.js';
import { clampNumber, cleanName, escapeHtml, isGmOrMod, toText } from './utils.js';

// A players' link holds a session ID, never the GM's token.
const PLAYER_LINK = /^https:\/\/app\.syrinscape\.com\/([\w-]{1,100})\/player\/?$/;

const refuse = (key, vars) => whisperError(null, tr(`errors.${key}`, vars));

/** Shows why something failed. Returns whether it worked. */
function check(result) {
  if (!result.ok) {
    refuse(result.error, result.vars);
  }
  return result.ok;
}

/** Finds a playlist, or says that there is none. */
function wanted(name) {
  const playlist = findPlaylist(name);
  if (!playlist) {
    refuse('noPlaylist', { name: cleanName(name, 60) });
  }
  return playlist;
}

/** What a trigger can be about: the GM's selection and page, and the last door moved. */
function contextOf(msg) {
  const player = getObj('player', msg.playerid);
  return {
    selected: getObj('graphic', msg.selected?.[0]?._id || ''),
    here: player?.get('_lastpage') || Campaign().get('playerpageid'),
    lastDoor: lastDoor(),
  };
}

// ------------------------------------------------------------------ playing

function doPlay(words) {
  const playlist = wanted(words.join(' '));
  if (!playlist) {
    return;
  }
  const silent = playlist.sounds.every((s) => ['mood', 'element'].includes(s.source));
  if (!playlist.sounds.length) {
    refuse('emptyPlaylist', { name: playlist.name });
  } else if (silent && !isConnected()) {
    refuse('notConnected');
  }
  play(playlist);
}

function doStop(words) {
  const playlist = wanted(words.join(' '));
  if (playlist) {
    stop(playlist);
  }
}

/**
 * Sets how loud a source is for everyone, or changes it by an amount: 80, +10
 * or -10. Without a source it is Syrinscape's; with nothing, it shows them all.
 */
function doVolume(words) {
  if (!words.length) {
    sendVolumes();
    return;
  }
  const named = toText(words[0]).toLowerCase();
  const isNamed = Object.hasOwn(OVERALL, named);
  const source = isNamed ? named : 'syrinscape';
  const raw = words[Number(isNamed)];
  const { key, max } = OVERALL[source];
  const s = getState();
  const amount = clampNumber(raw, -max, max);
  const from = /^[+-]/.test(raw || '') ? s[key] : 0;
  const volume = clampNumber(from + amount, 0, max);
  if (amount === null) {
    refuse('badValue', { value: toText(raw) });
  } else if (source !== 'syrinscape') {
    setOverall(source, volume);
  } else if (isConnected()) {
    s.volume = volume;
    sendCue([{ action: 'volume', type: 'global', volume }]);
  } else {
    refuse('notConnected');
  }
  if (isNamed) {
    sendVolumes();
  }
}

/**
 * A soundboard button: plays a playlist or one of its sounds with no card, and
 * stops it if it is playing and would not stop by itself.
 */
function doPress([name, soundId], msg) {
  if (name === 'stopall' || name === 'auto') {
    withoutCards(() => runCommand([name], msg));
    return;
  }
  const playlist = wanted(name);
  if (!playlist) {
    return;
  }
  const { scene, over } = getState().playing;
  const isThis = (e) => e.playlist === playlist.id && (!soundId || e.sound === soundId);
  const isOn = soundId
    ? [...scene.sounds, ...over].some((e) => isThis(e) && (e.loop || e.source === 'mood'))
    : scene.playlist === playlist.id || over.some((e) => isThis(e) && e.loop);
  if (soundId) {
    withoutCards(() => doSound([playlist.id, soundId, isOn ? 'stop' : 'play']));
  } else if (isOn) {
    stop(playlist);
  } else {
    doPlay([playlist.id]);
  }
}

// ------------------------------------------------------------------ playlists

function doNew([kind, ...name]) {
  const result = createPlaylist(toText(kind), name.join(' '));
  if (check(result)) {
    sendPlaylist(result.playlist);
  }
}

function doPlaylist([name, field, ...rest]) {
  const playlist = wanted(name);
  if (!playlist || !field) {
    if (playlist) {
      sendPlaylist(playlist);
    }
    return;
  }
  if (field === 'from') {
    sendPlaylist(playlist, clampNumber(rest[0], 0, playlist.sounds.length) || 0);
    return;
  }
  if (field === 'delete') {
    if (rest[0] === 'yes') {
      stop(playlist);
      deletePlaylist(playlist);
      refresh();
      sendPlaylists();
    }
    return;
  }
  if (field === 'kind' && rest[0] !== playlist.kind) {
    // Music becomes an effect, or the reverse, so it starts afresh.
    stop(playlist);
  }
  if (check(changePlaylist(playlist, field, rest.join(' ')))) {
    applyLevels(playlist);
    sendPlaylist(playlist);
  }
}

function doAdd([name, source, ...rest]) {
  const playlist = wanted(name);
  if (playlist && check(addSound(playlist, SOURCES.includes(source) ? source : '', rest))) {
    sendPlaylist(playlist);
  }
}

function doSound([name, soundId, action, ...rest]) {
  const playlist = wanted(name);
  const sound = playlist?.sounds.find((s) => s.id === soundId);
  if (!playlist) {
    return;
  }
  if (!sound) {
    refuse('noSound');
    return;
  }
  const isThis = (e) => e.playlist === playlist.id && e.sound === sound.id;
  if (action === 'play') {
    if (['mood', 'element'].includes(sound.source) && !isConnected()) {
      refuse('notConnected');
      return;
    }
    playSound(playlist, sound);
  } else if (action === 'stop') {
    stopWhere(isThis);
  } else if (action === 'remove') {
    stopWhere(isThis);
    playlist.sounds = playlist.sounds.filter((s) => s !== sound);
  } else if (check(changeSound(sound, action, rest.join(' ')))) {
    applyLevels(playlist);
  } else {
    return;
  }
  // Back to the part of the list that holds the sound.
  sendPlaylist(playlist, Math.max(0, playlist.sounds.indexOf(sound)));
}

/** Makes a macro in the GM's bar that plays a playlist. */
function doMacro([name], msg) {
  const playlist = wanted(name);
  if (!playlist) {
    return;
  }
  const title = `Play-${playlist.name.replaceAll(/[^\p{L}\p{N}]+/gu, '-')}`;
  const action = `${COMMAND} play ${playlist.id}`;
  const [macro] = findObjs({ _type: 'macro', _playerid: msg.playerid, name: title });
  if (macro) {
    macro.set('action', action);
  } else {
    createObj('macro', { _playerid: msg.playerid, name: title, action });
  }
  whisper(null, tr('titles.menu'), `<div>${rich('macro.made', { name: title })}</div>`, {
    key: 'macro',
  });
}

// ------------------------------------------------------------------ soundboard

/** What can be done with a group of buttons. */
const GROUP_ACTIONS = {
  add(group, [name, which]) {
    const playlist = wanted(name);
    return playlist ? addButtons(group, playlist, which) : null;
  },
  remove(group, [number]) {
    const buttons = groupButtons(group);
    buttons.splice((clampNumber(number, 1, buttons.length + 1) || 0) - 1, 1);
    group.buttons = buttons.map(({ playlist, sound }) => ({ playlist, sound }));
    return { ok: true };
  },
  name(group, words) {
    group.name = cleanName(words.join(' '), MAX_NAME) || group.name;
    return { ok: true };
  },
};

function deleteGroup(group, answer) {
  if (answer === 'yes') {
    const s = getState();
    s.groups = s.groups.filter((g) => g !== group);
  }
  sendBoard(updateBoard());
}

function pickSounds(group, name) {
  const playlist = wanted(name);
  if (playlist) {
    askSounds(group, playlist);
  }
}

function doBoard([first, action, ...rest]) {
  if (first === 'new') {
    const result = createGroup([action, ...rest].join(' '));
    if (check(result)) {
      sendGroup(result.group);
    }
    return;
  }
  const group = findGroup(first);
  if (!first) {
    sendBoard(updateBoard());
  } else if (!group) {
    refuse('noGroup');
  } else if (action === 'delete') {
    deleteGroup(group, rest[0]);
  } else if (action === 'from') {
    pickSounds(group, rest[0]);
  } else if (Object.hasOwn(GROUP_ACTIONS, action || '')) {
    const result = GROUP_ACTIONS[action](group, rest);
    if (result && check(result)) {
      sendGroup(group);
    }
  } else {
    sendGroup(group);
  }
}

// ------------------------------------------------------------------ moving to another game

function doImport() {
  importAll(({ handout, report }) => {
    if (report) {
      refresh(true);
      schedulePanel();
      scheduleBoard();
    }
    sendImport(handout, report);
  });
}

// ------------------------------------------------------------------ triggers

function askTrigger([type, name]) {
  const playlist = name ? wanted(name) : null;
  if (name && !playlist) {
    return;
  }
  if (!TRIGGERS.includes(type)) {
    askKind(playlist?.id);
  } else if (playlist) {
    askChoices(type, playlist);
  } else {
    askPlaylist(type);
  }
}

function doTrigger([first, ...rest], msg) {
  if (first === 'new') {
    askTrigger(rest);
    return;
  }
  const context = contextOf(msg);
  if (first === 'add') {
    const [type, name, ...params] = rest;
    const playlist = wanted(name);
    const result = playlist && addTrigger(type, playlist, readParams(params.join(' ')), context);
    if (result && check(result)) {
      refresh();
      sendTrigger(result.trigger);
    }
    return;
  }
  const trigger = findTrigger(first);
  const [field, value, then] = rest;
  if (!trigger) {
    refuse('noTrigger');
  } else if (field === 'test') {
    const playlist = findPlaylist(trigger.playlist);
    doPlay([playlist?.id]);
  } else if (field === 'delete') {
    stopWhere((e) => e.loop && e.playlist === trigger.playlist, true);
    const place = getState().triggers.indexOf(trigger);
    deleteTrigger(trigger);
    refresh();
    sendTriggers(place);
  } else if (!field || check(changeTrigger(trigger, field, value, context))) {
    refresh();
    if (then === 'list') {
      sendTriggers(getState().triggers.indexOf(trigger));
    } else {
      sendTrigger(trigger);
    }
  }
}

// ------------------------------------------------------------------ settings and players

function doSet([key, ...rest]) {
  const value = rest.join(' ');
  if (key === 'reset') {
    resetConfig();
  } else if (key && !setConfigValue(key, value).ok) {
    refuse('badSetting', { key: cleanName(key, 40), value: cleanName(value, 40) });
    return;
  }
  updateHelp();
  sendSettingsMenu();
}

/** Writes the Help and Soundboard handouts again. */
function doHandouts() {
  updateHelp(true);
  updateBoard(true);
  sendHelp();
}

/** Saves the players' link and sends it to them; with no link, sends it again. */
function doLink([url]) {
  const s = getState();
  if (url === 'off') {
    s.session = '';
    whisper(null, tr('titles.link'), `<div>${escapeHtml(tr('link.removed'))}</div>`, {
      key: 'link',
    });
    return;
  }
  const session = PLAYER_LINK.exec(url || '')?.[1] || '';
  if (url && !session) {
    refuse('badLink');
    return;
  }
  s.session = session || s.session;
  if (!s.session) {
    refuse('noLink');
    return;
  }
  const address = `https://app.syrinscape.com/${s.session}/player/`;
  const open = lineLink(address, tr('link.open'));
  sendLink(s.session, rich('link.join').replace('{open}', open));
}

// ------------------------------------------------------------------ the extension

function onFail([number, index, code]) {
  const item = sentItem(Number(number), Number(index));
  if (!item || code === 'replaced') {
    return;
  }
  if (item.action === 'play') {
    forget(item.type, item.ref);
  }
  const reason = cleanName(code, 40) || 'unknown';
  const known = tr(`failures.${reason}`);
  const why = known.startsWith('failures.') ? tr('failures.other', { reason }) : known;
  const source = tr(`sources.${item.type || 'syrinscape'}`);
  const what = `${source} ${item.ref || ''}`.trim();
  getState().notices.lastProblem = `${what}: ${why}`;
  whisperError(null, `${what}: ${why}`);
}

const FROM_EXTENSION = {
  hello([version]) {
    const isNew = !isConnected();
    getState().notices.extensionSeen = true;
    setConnected(true, cleanName(version, 20));
    sendCue([{ action: 'ready' }]);
    if (isNew) {
      extensionConnected();
    } else {
      schedulePanel(true);
    }
  },
  bye: () => setConnected(false),
  done: () => {},
  fail: onFail,
  ended: ([source, ref]) => forget(source, ref),
  data: () => schedulePanel(true),
  // The GM has moved the panel's volume slider, which works without this Mod.
  level([raw]) {
    getState().volume = clampNumber(raw, 0, 150) ?? getState().volume;
  },
  do: (words, msg) => withoutCards(() => runCommand(words, msg)),
};

/** Answers a player's extension, which asks when the game opens. */
function onJoin(playerId) {
  const { playing, session } = getState();
  sendJoin(whisperTarget(playerId), playing.tube, session);
}

// ------------------------------------------------------------------ the command

const COMMANDS = {
  '': sendMainMenu,
  menu: sendMainMenu,
  help: sendHelp,
  status: sendStatus,
  playlists: ([from]) => sendPlaylists(clampNumber(from, 0, MAX_PLAYLISTS) || 0),
  triggers: ([from]) => sendTriggers(clampNumber(from, 0, MAX_TRIGGERS) || 0),
  play: doPlay,
  stop: doStop,
  auto: () => playAutomatically(),
  stopall: () => stopAll(),
  pause: () => setPaused(true),
  resume: () => setPaused(false),
  volume: doVolume,
  new: doNew,
  playlist: doPlaylist,
  add: doAdd,
  sound: doSound,
  macro: doMacro,
  board: doBoard,
  press: doPress,
  export: () => sendExport(exportAll()),
  import: doImport,
  handouts: doHandouts,
  trigger: doTrigger,
  link: doLink,
  set: doSet,
  settings: doSet,
};
// These change what is playing, so the menu is shown again afterwards.
const SHOWS_MENU = new Set(['auto', 'stopall', 'pause', 'resume']);

function runCommand([word, ...rest], msg) {
  const name = toText(word).toLowerCase();
  if (!Object.hasOwn(COMMANDS, name)) {
    whisperError(
      null,
      tr('errors.unknownCommand', { command: cleanName(name, 40) }),
      `${COMMAND} help`
    );
    return;
  }
  COMMANDS[name](rest, msg);
  if (SHOWS_MENU.has(name)) {
    sendMainMenu();
  }
  schedulePanel();
  scheduleBoard();
}

/**
 * Handles one !scenescore message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function handleCommand(msg) {
  const words = toText(msg.content).split(/\s+/).slice(1);
  const fromExtension = words[0] === 'ext';
  if (fromExtension && words[1] === 'link') {
    // Players may ask for this, and for the channels below.
    onJoin(msg.playerid);
    return;
  }
  if (fromExtension && words[1] === 'channels') {
    addListener(msg.playerid);
    return;
  }
  if (!isGmOrMod(msg.playerid, API_PLAYER_ID)) {
    // Every extension says hello, as it cannot tell a GM from a player. Only a
    // GM's is answered, and a player must not be sent an error they did not cause.
    if (!fromExtension) {
      whisperError(msg.playerid, tr('errors.gmOnly'));
    }
    return;
  }
  if (!fromExtension) {
    runCommand(words, msg);
  } else if (Object.hasOwn(FROM_EXTENSION, words[1])) {
    FROM_EXTENSION[words[1]](words.slice(2), msg);
    schedulePanel();
  }
}
