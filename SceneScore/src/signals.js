// The hidden messages between the Mod and the SceneScore browser extension.
//
// To the GM's extension, as whispers that are not archived:
//   SCENESCORE|1|<run>|<number>|<sent>|<item>;<item>…
//     One cue. Each item is action,type,id,volume,loop. The actions are play,
//     stop, volume, loop, stopall and ready. IDs only, never an address.
//   SCENESCORESTATE|1|<run>|<part>|<encoded JSON>
//     What the extension's panel shows.
// To everyone's extension:
//   SCENESCORETUBE|1|<run>|<number>|<action>|<video>|<list>|<loop>|<volume>|<seconds>
//   SCENESCORELINK|1|<session>
// To each extension that asked, as whispers:
//   SCENESCORECHANNELS|1|<run>|<all or some>|<encoded JSON>
//     The sounds of each channel: {"music":["m12","e34"],"voice":["j-Nabc"]}. The
//     letter is the source: mood, element, jukebox or youtube.
//
// <run> is new each time the sandbox starts, so the extension can tell a
// restart from a replay. The extension answers with !scenescore ext …

import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_CARD_BG_BOTTOM,
  COLOR_TEXT,
  MAX_SENT_CUES,
  SCRIPT_NAME,
  SIGNAL_CLASS,
  SIGNAL_FORMAT,
} from './constants.js';
import { directed, ltrCode } from './chat.js';
import { encodeSafely, escapeHtml } from './utils.js';

const LINE_STYLE = [
  `border:1px solid ${COLOR_BORDER}`,
  `border-left:3px solid ${COLOR_ACCENT}`,
  'border-radius:3px',
  'padding:3px 6px',
  `background:${COLOR_CARD_BG_BOTTOM}`,
  `color:${COLOR_TEXT}`,
].join(';');

const runtime = { run: '', cues: 0, tubes: 0, connected: false, version: '', sent: new Map() };

/** Starts a new run. Call once, when the sandbox is ready. */
export function startRun() {
  runtime.run = `${Date.now().toString(36)}${randomInteger(1679615).toString(36)}`;
}

/**
 * Whether the GM's extension is connected.
 *
 * @returns {boolean} True once it has said hello.
 */
export function isConnected() {
  return runtime.connected;
}

/**
 * Notes that the extension has connected or gone.
 *
 * @param {boolean} connected Connected.
 * @param {string} [version] The extension's version.
 * @returns {void}
 */
export function setConnected(connected, version = '') {
  runtime.connected = connected;
  runtime.version = version;
}

/**
 * Returns the connected extension's version.
 *
 * @returns {string} Version, or an empty string.
 */
export function extensionVersion() {
  return runtime.version;
}

/** Wraps a signal so that the extension's stylesheet hides its message. */
const hidden = (text) => `<span class="${SIGNAL_CLASS}" style="display:none">${text}</span>`;

/** Whispers a signal to a target, without archiving it. */
const whisperSignal = (target, parts) =>
  sendChat(SCRIPT_NAME, `/w ${target} ${hidden(parts.join('|'))}`, null, { noarchive: true });

/**
 * Sends one cue to the GM's extension.
 *
 * @param {Array<{action: string, type?: string, ref?: string, volume?: number, loop?: boolean}>} items What to do, in order.
 * @returns {number} The cue's number.
 */
export function sendCue(items) {
  runtime.cues += 1;
  const number = runtime.cues;
  runtime.sent.set(number, items);
  runtime.sent.delete(number - MAX_SENT_CUES);
  const text = items
    .map((i) =>
      [
        i.action,
        i.type || '',
        i.ref || '',
        i.volume ?? '',
        i.loop === undefined ? '' : Number(i.loop),
      ].join(',')
    )
    .join(';');
  whisperSignal('gm', ['SCENESCORE', SIGNAL_FORMAT, runtime.run, number, Date.now(), text]);
  return number;
}

/**
 * Returns one item of a cue the extension is reporting on.
 *
 * @param {number} number Cue number.
 * @param {number} index Item, from 0.
 * @returns {object|undefined} Item.
 */
export function sentItem(number, index) {
  return runtime.sent.get(number)?.[index];
}

/**
 * Sends the panel's data. It is percent-encoded, so nothing in a name can be
 * read by Roll20 as a roll, a link or HTML.
 *
 * @param {string} part setup or now.
 * @param {object} data Data.
 * @returns {void}
 */
export function sendPanelData(part, data) {
  const text = encodeSafely(JSON.stringify(data));
  whisperSignal('gm', ['SCENESCORESTATE', SIGNAL_FORMAT, runtime.run, part, text]);
}

/**
 * Sends an extension the channels of sounds.
 *
 * @param {string} target Whisper target.
 * @param {string} part all, or some when it only adds to what was sent before.
 * @param {object} channels The sounds of each channel.
 * @returns {void}
 */
export function sendChannels(target, part, channels) {
  const text = encodeSafely(JSON.stringify(channels));
  whisperSignal(target, ['SCENESCORECHANNELS', SIGNAL_FORMAT, runtime.run, part, text]);
}

/** Lays out a YouTube signal. Sends how long it has run, as clocks differ. */
const tubeParts = (action, tube) => [
  'SCENESCORETUBE',
  SIGNAL_FORMAT,
  runtime.run,
  runtime.tubes,
  action,
  tube?.video || '',
  tube?.list || '',
  Number(Boolean(tube?.loop)),
  tube?.volume ?? '',
  tube ? Math.max(0, Math.round((Date.now() - tube.at) / 1000)) : 0,
];

/**
 * Builds a link for a line of text in chat. It has a colour of its own, as
 * Roll20's is hard to read on the dark background in light mode.
 *
 * @param {string} url Address (trusted).
 * @param {string} text Text (escaped).
 * @returns {string} HTML anchor.
 */
export function lineLink(url, text) {
  return `<a href="${url}" style="color:${COLOR_ACCENT}">${escapeHtml(text)}</a>`;
}

/**
 * Sends a YouTube signal to everyone, with a line of text, so that players
 * without the extension see the text instead of a blank message.
 *
 * @param {string} action play, stop or volume.
 * @param {object|null} tube What is playing.
 * @param {string} html The line of text (trusted HTML).
 * @returns {void}
 */
export function sendTube(action, tube, html) {
  runtime.tubes += 1;
  sendChat(
    SCRIPT_NAME,
    `<div style="${directed(LINE_STYLE)}">${ltrCode(html)}</div><span style="display:none">${tubeParts(action, tube).join('|')}</span>`,
    null,
    { noarchive: true }
  );
}

/**
 * Whispers a player's extension what is needed to join: the YouTube item
 * playing, and the session to listen to. It is answered even when there is
 * neither, so that the player's panel knows the Mod is there.
 *
 * @param {string} target Whisper target.
 * @param {object|null} tube YouTube item playing.
 * @param {string} session Syrinscape session, or an empty string.
 * @returns {void}
 */
export function sendJoin(target, tube, session) {
  if (tube) {
    whisperSignal(target, tubeParts('play', tube));
  }
  whisperSignal(target, ['SCENESCORELINK', SIGNAL_FORMAT, session]);
}

/**
 * Sends everyone the way to listen. It is archived, so players can find it
 * later.
 *
 * @param {string} session Syrinscape session.
 * @param {string} html What to do (trusted HTML).
 * @returns {void}
 */
export function sendLink(session, html) {
  sendChat(
    SCRIPT_NAME,
    `<div style="${directed(LINE_STYLE)}">${ltrCode(html)}</div><span style="display:none">SCENESCORELINK|${SIGNAL_FORMAT}|${session}</span>`
  );
}
