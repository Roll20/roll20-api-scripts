// Keeps the extension's panel up to date with the playlists, the triggers and
// what is playing.

import { scheduleChannels } from './channels.js';
import { MAX_TRACKS_SENT, SCRIPT_VERSION } from './constants.js';
import { isConnected, sendPanelData } from './signals.js';
import { getState } from './state.js';
import { describeTrigger } from './triggers.js';
import { cleanName } from './utils.js';

// Changes that come together are sent together.
const DELAY_MS = 300;
let timer = null;
let sentSetup = '';

/** Gathers the playlists, triggers and Jukebox tracks. */
function buildSetup() {
  const s = getState();
  return {
    version: SCRIPT_VERSION,
    session: s.session,
    playlists: s.playlists,
    triggers: s.triggers.map((t) => ({
      id: t.id,
      on: t.on,
      type: t.type,
      playlist: t.playlist,
      text: describeTrigger(t),
    })),
    tracks: findObjs({ _type: 'jukeboxtrack' })
      .slice(0, MAX_TRACKS_SENT)
      .map((t) => [t.id, cleanName(t.get('title'), 80)]),
  };
}

/** Gathers what is playing. */
function buildNow() {
  const { paused, playing, volume, jukeboxVolume, youtubeVolume } = getState();
  const { manual, scene, over, tube } = playing;
  return { paused, manual, scene, over, tube, volume, jukeboxVolume, youtubeVolume };
}

function send() {
  timer = null;
  if (!isConnected()) {
    return;
  }
  const setup = buildSetup();
  const text = JSON.stringify(setup);
  if (text !== sentSetup) {
    sentSetup = text;
    sendPanelData('setup', setup);
  }
  sendPanelData('now', buildNow());
}

/**
 * Sends the panel what is playing, shortly, and the rest if it has changed.
 *
 * @param {boolean} [everything] Send the rest too: the panel has just opened.
 * @returns {void}
 */
export function schedulePanel(everything = false) {
  sentSetup = everything ? '' : sentSetup;
  scheduleChannels();
  if (!timer && isConnected()) {
    timer = setTimeout(send, DELAY_MS);
  }
}
