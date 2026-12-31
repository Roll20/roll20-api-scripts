// Listens to chat: checks every message against the listeners, runs the
// commands of those that match, and feeds the inspector.

import {
  buildPlaceholderValues,
  isCoolingDown,
  recordFire,
  resetFires,
  resolveSpeaker,
  runCommands,
} from './actions.js';
import { analyseMessage } from './analyse.js';
import {
  buildButton,
  buildButtonGrid,
  buildCode,
  buildSectionLabel,
  whisper,
  whisperLine,
  whisperWarning,
} from './chat.js';
import {
  COMMAND,
  COLOR_MUTED,
  COLOR_FAILURE,
  COLOR_SUCCESS,
  CRL_SPEAKER,
  INSPECT_CONTENT_LIMIT,
  MESSAGE_TYPES,
  SCRIPT_NAME,
} from './constants.js';
import { t } from './i18n.js';
import { matchListener } from './match.js';
import { getConfig, getListeners } from './state.js';
import { getCommands, mirrorRules } from './store.js';
import { escapeHtml, getGmPlayerIds, toText } from './utils.js';

// Player waiting for the next chat message to be inspected.
let inspectFor = null;

// Callbacks registered through the public API.
const observers = [];

// Listeners the GM has already been told skip API commands (this session).
const apiHinted = new Set();

/**
 * Translates a key in the active locale.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Interpolation variables.
 * @returns {string} Translated text.
 */
function tr(key, vars) {
  return t(key, getConfig().language, vars);
}

/**
 * Sets (or clears) the player waiting for the next message to be inspected.
 *
 * @param {string|null} playerId Player ID, or null to stop.
 * @returns {void}
 */
export function setInspector(playerId) {
  inspectFor = playerId;
}

/**
 * Returns the player waiting for an inspection, if any.
 *
 * @returns {string|null} Player ID.
 */
export function getInspector() {
  return inspectFor;
}

/**
 * Registers a callback run whenever a listener matches.
 *
 * @param {Function} fn Callback, given {listener, id, message, verdict}.
 * @returns {void}
 */
export function addObserver(fn) {
  if (typeof fn === 'function') {
    observers.push(fn);
  }
}

/**
 * Returns true for messages CRL sent itself: menus, and listener commands sent as CRL.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {boolean} True when the message came from CRL.
 */
function isOwnMessage(msg) {
  return msg.playerid === 'API' && [CRL_SPEAKER, SCRIPT_NAME].includes(toText(msg.who));
}

/**
 * Returns the display name of the player who sent a message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {string} Display name, or an empty string.
 */
function playerNameOf(msg) {
  const player = msg.playerid && msg.playerid !== 'API' ? getObj('player', msg.playerid) : null;
  return toText(player?.get('displayname'));
}

/**
 * Shortens embedded data such as a Beacon card's weapon icon
 * (src="data:image/svg+xml,…"), which can fill the inspector's limit before
 * the attributes a GM may want to match.
 *
 * @param {string} text Raw content.
 * @returns {string} Content with each quoted data: URI cut to its type.
 */
export function shortenDataUris(text) {
  const source = String(text);
  let out = '';
  let from = 0;
  for (const start of source.matchAll(/(["'])data:/gi)) {
    if (start.index < from) {
      continue;
    }
    const quote = start[1];
    const bodyStart = start.index + start[0].length;
    const end = nextQuote(source, bodyStart);
    // A data: URI ends at the same quote it started with.
    if (end < 0 || source[end] !== quote) {
      continue;
    }
    const body = source.slice(bodyStart, end);
    const typeEnd = body.search(/[,;]/);
    const type = typeEnd < 0 ? body : body.slice(0, typeEnd);
    out += `${source.slice(from, start.index)}${quote}data:${type},…${quote}`;
    from = end + 1;
  }
  return out + source.slice(from);
}

/**
 * Returns the position of the next single or double quote.
 *
 * @param {string} text Text.
 * @param {number} from Position to search from.
 * @returns {number} Position, or -1 when there is none.
 */
function nextQuote(text, from) {
  const double = text.indexOf('"', from);
  const single = text.indexOf("'", from);
  if (double < 0 || single < 0) {
    return Math.max(double, single);
  }
  return Math.min(double, single);
}

/**
 * Shortens text for display.
 *
 * @param {string} text Text.
 * @returns {string} Text, cut to the inspector limit.
 */
function truncate(text) {
  return text.length > INSPECT_CONTENT_LIMIT ? `${text.slice(0, INSPECT_CONTENT_LIMIT)}…` : text;
}

/**
 * Describes one roll for the inspector.
 *
 * @param {object} roll Roll description.
 * @returns {string} Plain text.
 */
function describeRollLine(roll) {
  const dice = roll.dice
    .map((d) => {
      const flags = [d.crit && tr('inspect.crit'), d.fumble && tr('inspect.fumble')]
        .filter(Boolean)
        .join(', ');
      const die = d.sides ? `d${d.sides}` : '?';
      const note = flags ? ' (' + flags + ')' : '';
      return `${die}:${d.value}${note}`;
    })
    .join(' ');
  const label = roll.name ? `${roll.name}: ` : `$[[${roll.index}]] `;
  const parts = [`${label}${roll.expression || '?'} = ${roll.total ?? '?'}`];
  if (dice) {
    parts.push(`${tr('inspect.dice')}: ${dice}`);
  }
  if (roll.tableItems.length > 0) {
    parts.push(`${tr('inspect.table')}: ${roll.tableItems.join(', ')}`);
  }
  if (roll.hasTarget) {
    parts.push(tr('inspect.target'));
  }
  if (roll.unkept) {
    parts.push(tr('inspect.notKept'));
  }
  return parts.join(' • ');
}

/**
 * Whispers a breakdown of a message and how every listener judged it.
 *
 * @param {string} playerId Player to whisper.
 * @param {object} message Analysed message.
 * @returns {void}
 */
function sendInspection(playerId, message) {
  const row = (label, value) =>
    `<div><span style="color:${COLOR_MUTED}">${escapeHtml(label)}:</span> ${escapeHtml(value || tr('values.none'))}</div>`;
  const lines = [
    row(tr('inspect.type'), message.type),
    row(tr('inspect.who'), message.who),
    row(tr('inspect.character'), message.character),
    row(tr('inspect.player'), message.playerName || (message.playerId === 'API' ? 'API' : '')),
    row(tr('inspect.template'), message.template),
  ];
  lines.push(row(tr('inspect.keys'), (message.keys || []).join(', ')));
  const fieldNames = Object.keys(message.fields);
  if (fieldNames.length > 0) {
    lines.push(
      row(
        tr('inspect.fields'),
        fieldNames.map((k) => `${k}=${message.fields[k].slice(0, 40)}`).join(', ')
      )
    );
  }
  lines.push(
    buildSectionLabel(tr('inspect.rolls')),
    message.rolls.length > 0
      ? buildCode(message.rolls.map(describeRollLine).join('\n'))
      : `<div>${escapeHtml(tr('values.none'))}</div>`,
    buildSectionLabel(tr('inspect.text')),
    buildCode(truncate(message.text)),
    buildSectionLabel(tr('inspect.raw')),
    buildCode(truncate(shortenDataUris(message.raw))),
    buildSectionLabel(tr('inspect.listeners'))
  );
  const listeners = getListeners();
  if (listeners.length === 0) {
    lines.push(`<div>${escapeHtml(tr('menu.noListeners'))}</div>`);
  }
  for (const { listener } of listeners) {
    const verdict = matchListener(listener, message);
    const mark = verdict.ok
      ? `<span style="color:${COLOR_SUCCESS}">✔</span>`
      : `<span style="color:${COLOR_FAILURE}">✘</span>`;
    const why = verdict.ok
      ? tr('inspect.matched', { result: verdict.result ? tr(`results.${verdict.result}`) : '' })
      : tr(`inspect.reasons.${verdict.reason}`);
    lines.push(
      `<div>${mark} <strong>${escapeHtml(listener.name)}</strong> — ${escapeHtml(why)}</div>`
    );
  }
  const again = buildButton(tr('buttons.inspect'), `${COMMAND} inspect`);
  lines.push(buildButtonGrid([again]));
  whisper(playerId, tr('titles.inspect'), lines);
  // Extra data (Beacon's roll objects and so on) goes in its own whisper to
  // keep each message a reasonable size.
  const extras = JSON.stringify(message.extras || {}, null, 1);
  if (extras !== '{}') {
    whisper(playerId, tr('inspect.extras'), buildCode(truncate(extras)));
  }
}

/**
 * Switches off a listener that keeps triggering, and tells the GM.
 *
 * @param {string} id Listener ID.
 * @param {object} listener Listener rules.
 * @returns {void}
 */
function stopLoop(id, listener) {
  listener.enabled = false;
  mirrorRules(id);
  resetFires(id);
  const text = tr('messages.loopStopped', { name: listener.name });
  const gms = getGmPlayerIds();
  for (const gm of gms.length > 0 ? gms : [null]) {
    whisperWarning(gm, text);
  }
  log(`${SCRIPT_NAME}: ${text}`);
}

/**
 * Checks a chat message against every listener and runs those that match.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function handleChatMessage(msg) {
  if (isOwnMessage(msg)) {
    return;
  }
  const config = getConfig();
  const message = analyseMessage(msg, { playerName: playerNameOf(msg) });

  if (inspectFor) {
    const playerId = inspectFor;
    inspectFor = null;
    sendInspection(playerId, message);
  }

  if (!config.enabled || (!config.listenToMods && msg.playerid === 'API')) {
    return;
  }

  const now = Date.now();
  for (const { id, listener } of getListeners()) {
    const verdict = matchListener(listener, message);
    if (verdict.ok && !isCoolingDown(id, listener.cooldown, now)) {
      const fired = fireListener(id, listener, message, verdict, now);
      if (fired && listener.stop) {
        break;
      }
    } else if (verdict.reason === 'type') {
      hintApiCommands(id, listener, message);
    }
  }
}

/**
 * Tells the GM, once a session, about a listener that would have matched an
 * API command (such as "!splay fireballsound") if it checked API commands.
 * Listeners upgraded by 2.0.0 to 2.1.0 lost version 1's habit of checking
 * every message, so this points at the one-click fix, and at
 * "!crl allowapi" when more listeners skip API commands.
 *
 * @param {string} id Listener ID.
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @returns {void}
 */
function hintApiCommands(id, listener, message) {
  if (
    message.type !== 'api' ||
    listener.types.length > 0 ||
    apiHinted.has(id) ||
    /^!crl\b/i.test(message.text) ||
    !matchListener({ ...listener, types: ['api'] }, message).ok
  ) {
    return;
  }
  apiHinted.add(id);
  const text = escapeHtml(tr('messages.apiSkipped', { name: listener.name }));
  const buttons = [
    buildButton(tr('buttons.allowApi'), `${COMMAND} edit ${id} --types ${MESSAGE_TYPES.join(',')}`),
  ];
  // Upgraded games usually have many such listeners: offer to fix them all.
  if (getListeners().filter((entry) => entry.listener.types.length === 0).length > 1) {
    buttons.push(buildButton(tr('buttons.allowApiAll'), `${COMMAND} allowapi`));
  }
  const gms = getGmPlayerIds();
  for (const gm of gms.length > 0 ? gms : [null]) {
    whisperLine(gm, `${text}${buildButtonGrid(buttons)}`);
  }
}

/**
 * Sends a listener's commands, with its own options or the settings.
 *
 * @param {string} id Listener ID.
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @param {object} verdict Match verdict.
 * @returns {number} Number of messages sent.
 */
function sendCommands(id, listener, message, verdict) {
  const config = getConfig();
  const pick = (value, setting) => (value === 'default' ? setting : value);
  return runCommands(
    getCommands(id),
    resolveSpeaker(pick(listener.speaker, config.speaker), message),
    buildPlaceholderValues(message, verdict, listener.name),
    {
      style: pick(listener.buttons, config.buttonStyle),
      hide: pick(listener.hide, config.hideButtonCommands ? 'on' : 'off') === 'on',
    }
  );
}

/**
 * Runs a matched listener's commands and tells the observers, unless it
 * keeps triggering itself, in which case it is switched off.
 *
 * @param {string} id Listener ID.
 * @param {object} listener Listener rules.
 * @param {object} message Analysed message.
 * @param {object} verdict Match verdict.
 * @param {number} now Time in milliseconds.
 * @returns {boolean} True when its commands ran.
 */
function fireListener(id, listener, message, verdict, now) {
  if (recordFire(id, now)) {
    stopLoop(id, listener);
    return false;
  }
  sendCommands(id, listener, message, verdict);
  for (const fn of observers) {
    try {
      fn({ id, listener: { ...listener }, message, verdict });
    } catch (err) {
      log(`${SCRIPT_NAME}: observer failed: ${err?.message || err}`);
    }
  }
  return true;
}

/**
 * Runs a listener's commands straight away with sample values, so the GM can
 * check them without rolling.
 *
 * @param {string} id Listener ID.
 * @param {object} listener Listener rules.
 * @param {string} playerId Player who asked.
 * @returns {number} Number of messages sent.
 */
export function testListener(id, listener, playerId) {
  const player = getObj('player', playerId);
  const name = toText(player?.get('displayname')) || CRL_SPEAKER;
  const sample = {
    type: 'general',
    who: name,
    playerId,
    playerName: name,
    character: name,
    template: listener.templates[0] || '',
    fields: {},
    raw: '',
    text: '',
    rolls: [
      {
        index: 0,
        expression: '1d20',
        total: 20,
        dice: [{ sides: 20, value: 20, crit: true, fumble: false, success: null }],
        tableItems: [],
        hasTarget: false,
      },
    ],
  };
  const verdict = { roll: sample.rolls[0], result: listener.results[0] || '' };
  return sendCommands(id, listener, sample, verdict);
}
