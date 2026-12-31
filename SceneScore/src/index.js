// SceneScore: plays Syrinscape, Jukebox and YouTube playlists from what
// happens in the game. The SceneScore for Roll20 browser extension plays
// Syrinscape and YouTube; this Mod decides what to play, and when.

import { recallListeners, scheduleChannels } from './channels.js';
import { whisperError } from './chat.js';
import { API_VERSION, COMMAND, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { handleCommand } from './commands.js';
import { play, startConductor, stop, stopAll } from './conductor.js';
import { onTalk, startEvents } from './events.js';
import { updateHelp } from './help.js';
import { findPlaylist } from './playlists.js';
import { sendStartMessage } from './ready.js';
import { isConnected, sendCue, startRun } from './signals.js';
import { updateBoard } from './soundboard.js';
import { applyGlobalConfig, getState } from './state.js';
import { tr } from './text.js';
import { toText } from './utils.js';

const PARLEY = '!parley';

let started = false;

/**
 * Handles every chat message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
function onChat(msg) {
  try {
    if (msg.type !== 'api') {
      onTalk(msg);
      return;
    }
    const content = toText(msg.content);
    if (content === COMMAND || content.startsWith(`${COMMAND} `)) {
      handleCommand(msg);
    } else if (content.startsWith(PARLEY)) {
      // Its voices may have changed: there is no event for that.
      scheduleChannels();
    }
  } catch (err) {
    log(`${SCRIPT_NAME}: ${err?.stack || err}`);
    whisperError(null, tr('errors.internal'));
  }
}

/** Runs something with a playlist, for another Mod. Returns whether it exists. */
function withPlaylist(name, action) {
  const playlist = started ? findPlaylist(name) : undefined;
  if (playlist) {
    action(playlist);
  }
  return Boolean(playlist);
}

/**
 * Publishes SceneScore's API for other Mods, as soon as the script loads.
 *
 * @returns {void}
 */
function publishApi() {
  globalThis.SceneScore = Object.freeze({
    version: SCRIPT_VERSION,
    apiVersion: API_VERSION,
    /** Plays a playlist by name or ID. Returns false when there is none. */
    play: (name) => withPlaylist(name, play),
    /** Stops a playlist by name or ID. Returns false when there is none. */
    stop: (name) => withPlaylist(name, stop),
    /** Stops everything. */
    stopAll() {
      if (started) {
        stopAll();
      }
    },
    /** Lists the playlists: id, name and kind. */
    list: () =>
      started ? getState().playlists.map(({ id, name, kind }) => ({ id, name, kind })) : [],
    /** Whether the GM's extension is connected, so Syrinscape can play. */
    isReady: () => isConnected(),
  });
}

/**
 * Starts SceneScore once Roll20 is ready.
 *
 * @returns {void}
 */
function start() {
  if (started) {
    return;
  }
  started = true;
  const { notices } = getState();
  applyGlobalConfig();
  startRun();
  recallListeners();
  // The Parley Mod may start after this one, and only then knows its voices.
  scheduleChannels();
  startConductor();
  startEvents();
  on('chat:message', onChat);
  if (notices.extensionSeen) {
    // Tells an extension that is already open that the sandbox has restarted.
    sendCue([{ action: 'ready' }]);
  }
  updateHelp();
  updateBoard();
  sendStartMessage();
  log(`${SCRIPT_NAME} ${SCRIPT_VERSION} ready: ${COMMAND}`);
}

publishApi();
on('ready', start);
