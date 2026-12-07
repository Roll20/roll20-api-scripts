// GMEyesOnly: secret and super-secret rolls for any game system, with menus,
// group rolls, reveals, a log, dice trays and trap triggers.

import { buildButton, whisper } from './chat.js';
import {
  API_PLAYER_ID,
  COMMAND,
  MODE_SECRET,
  MODE_SUPER,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SECRET_TYPES,
} from './constants.js';
import { isPlayerCharacter } from './characters.js';
import { revealRoll, sendGmCard } from './cards.js';
import { handleCommand } from './commands.js';
import { promptDeathSave } from './deathsaves.js';
import { readResult } from './dice.js';
import { deathStatus, deathTracker } from './integration.js';
import { ensureHandoutIcons } from './handouts.js';
import { installHandouts } from './journals.js';
import { scheduleLog } from './logbook.js';
import { findRoll } from './packs.js';
import { takeOwnRoll } from './roller.js';
import { cleanDc, makeRoll, onRoll, packFor, recordTypedRoll, resolveRoll } from './rolls.js';
import {
  applyGlobalConfig,
  getConfig,
  getRoll,
  getState,
  getSupport,
  getTriggers,
} from './state.js';
import { isCheckRoll, noteSecretMessage } from './support.js';
import { rich, tr } from './text.js';
import { handleMove } from './triggers.js';
import { targetsFromIds } from './characters.js';
import { tokenName, toText } from './utils.js';

let started = false;
let lastTurnToken = '';

/**
 * Handles a secret roll result: the Mod's own, the client check, or one
 * someone typed by hand.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
function handleSecretResult(msg) {
  if (takeOwnRoll(msg)) {
    return;
  }
  if (msg.playerid === API_PLAYER_ID) {
    return;
  }
  noteSecretMessage(msg);
  if (isCheckRoll(msg)) {
    return;
  }
  const result = readResult(msg.content);
  if (!result) {
    return;
  }
  const record = recordTypedRoll(msg, result, SECRET_TYPES[msg.type]);
  if (getConfig().revealEvery) {
    sendGmCard(record);
  }
  scheduleLog();
}

/**
 * Handles every chat message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
function onChat(msg) {
  if (SECRET_TYPES[msg.type]) {
    handleSecretResult(msg);
    return;
  }
  if (msg.type !== 'api') {
    return;
  }
  const content = toText(msg.content);
  if (content !== COMMAND && !content.startsWith(`${COMMAND} `)) {
    return;
  }
  handleCommand(msg).catch((err) => {
    log(`${SCRIPT_NAME}: ${err?.stack || err}`);
    whisper(null, SCRIPT_NAME, `<div>${tr('errors.internal')}</div>`);
  });
}

/**
 * Handles a token move for triggers.
 *
 * @param {object} obj Roll20 graphic.
 * @param {object} [prev] Previous attributes.
 * @returns {void}
 */
function onMove(obj, prev) {
  if (!Object.keys(getTriggers()).length) {
    return;
  }
  handleMove(obj, prev).catch((err) =>
    log(`${SCRIPT_NAME}: trigger failed: ${err?.message || err}`)
  );
}

/**
 * Prompts a death save when the turn comes to a dying character (setting
 * "Ask at the start of their turn", needs DeathTracker).
 *
 * @returns {void}
 */
function onTurnOrder() {
  const config = getConfig();
  if (!config.deathSaveTurn || !deathTracker()) {
    return;
  }
  let order = [];
  try {
    order = JSON.parse(Campaign().get('turnorder') || '[]');
  } catch {
    return;
  }
  const top = order[0];
  const id = toText(top?.id);
  if (!id || id === lastTurnToken) {
    return;
  }
  lastTurnToken = id;
  const token = getObj('graphic', id);
  if (token && deathStatus(token) === 'dying') {
    promptDeathSave(token, tokenName(token));
  }
}

/**
 * Publishes GMEyesOnly's API for other Mods (plan §8.2).
 *
 * @returns {void}
 */
function publishApi() {
  globalThis.GMEyesOnly = Object.freeze({
    version: SCRIPT_VERSION,
    /**
     * Makes a secret roll for a token or character.
     *
     * @param {object} options Options.
     * @param {string} options.id Token or character ID.
     * @param {string} options.group Group name ("save", "skill" …).
     * @param {string} options.roll Roll name ("dex", "stealth" …).
     * @param {number} [options.dc] DC.
     * @param {string} [options.mode] normal, adv or dis.
     * @param {string} [options.secrecy] sr or ssr (default ssr).
     * @param {boolean} [options.card] Send the GM card (default true).
     * @returns {Promise<object|null>} Roll record, or null when the roll is unknown.
     */
    async roll({ id, group, roll, dc, mode, secrecy, card = true } = {}) {
      const target = targetsFromIds([toText(id)])[0];
      const found = target ? resolveRoll(target.charId, group, roll) : null;
      if (!found) {
        return null;
      }
      const record = await makeRoll({
        target,
        pack: found.pack,
        groupId: found.group.id,
        roll: found.roll,
        dc: cleanDc(dc),
        mode,
        secrecy: secrecy === MODE_SECRET ? MODE_SECRET : MODE_SUPER,
        requestedBy: API_PLAYER_ID,
        source: 'api',
      });
      if (card) {
        sendGmCard(record);
      }
      scheduleLog();
      return { ...record };
    },
    /** @param {Function} fn Called with each roll record. */
    onRoll(fn) {
      onRoll(fn);
    },
    /**
     * Reveals a roll.
     *
     * @param {string} rollId Roll ID.
     * @param {boolean} [toAll] To everyone.
     * @returns {boolean} False when the roll is gone.
     */
    reveal(rollId, toAll = false) {
      const record = getRoll(rollId);
      if (!record) {
        return false;
      }
      revealRoll(record, Boolean(toAll));
      return true;
    },
    /** @returns {string} 'yes', 'no' or 'unknown'. */
    secretRollSupport() {
      return getSupport().status;
    },
    /**
     * Lists the rolls a character's pack offers.
     *
     * @param {string} [charId] Character ID.
     * @returns {object[]} Groups with roll IDs.
     */
    rolls(charId) {
      const pack = packFor(charId);
      return pack.groups.map((g) => ({
        group: g.id,
        rolls: g.rolls.map((r) => r.id).filter((r) => findRoll(pack, g.id, r, charId)),
      }));
    },
  });
}

/**
 * Starts GMEyesOnly once Roll20 is ready.
 *
 * @returns {void}
 */
function start() {
  if (started) {
    return;
  }
  started = true;
  const s = getState();
  applyGlobalConfig();
  const firstRun = !s.notices.installed;
  if (s.notices.handoutVersion !== SCRIPT_VERSION) {
    installHandouts();
    s.notices.handoutVersion = SCRIPT_VERSION;
  }
  ensureHandoutIcons();
  on('chat:message', onChat);
  on('change:graphic', onMove);
  on('change:campaign:turnorder', onTurnOrder);
  on('destroy:graphic', (obj) => {
    delete getTriggers()[obj.id];
  });
  if (typeof TokenMod !== 'undefined' && typeof TokenMod?.ObserveTokenChange === 'function') {
    TokenMod.ObserveTokenChange(onMove);
  }
  const dt = deathTracker();
  if (dt && typeof dt.onStatusChange === 'function') {
    dt.onStatusChange(({ token, status, isPc }) => {
      const character = token ? getObj('character', token.get('represents')) : null;
      if (
        status === 'dying' &&
        getConfig().deathSavePrompt &&
        (isPc || isPlayerCharacter(character))
      ) {
        promptDeathSave(token, tokenName(token));
      }
    });
  }
  publishApi();
  if (firstRun) {
    s.notices.installed = true;
    whisper(null, SCRIPT_NAME, [
      `<div>${rich('welcome.body', { version: SCRIPT_VERSION })}</div>`,
      `<div style="text-align:center;margin-top:4px">${buildButton(tr('buttons.menu'), COMMAND)}${buildButton(tr('buttons.check'), `${COMMAND} check`)}</div>`,
    ]);
  }
  log(`${SCRIPT_NAME} ${SCRIPT_VERSION} ready (secret roll support: ${getSupport().status}).`);
}

on('ready', start);
