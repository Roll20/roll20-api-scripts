// Turns Roll20's events into triggers.

import { API_PLAYER_ID, SCRIPT_NAME } from './constants.js';
import { fire, readTurns, refresh, tokensInArea } from './conductor.js';
import { getConfig, getState } from './state.js';
import { matchesName, matchesToken } from './triggers.js';
import { toText } from './utils.js';

// Roll20 raises no event when another Mod moves the players, opens the
// tracker or advances the turn, so the campaign is also looked at this often.
const POLL_MS = 1000;
// The same change can be reported by Roll20 and by another Mod.
const REPEAT_MS = 2000;
const OBSERVER_DELAY_MS = 1000;

const playersPage = () => Campaign().get('playerpageid');

// ------------------------------------------------------------------ pages and turns

let lastLook = '';
const round = { first: '', order: [], counter: null };

const turnKey = (turn) => (turn.id === '-1' ? `custom ${turn.custom}` : turn.id);

/** Reads a turn-order entry such as "Round 3" that counts up by itself. */
function readCounter(turns) {
  const entry = turns.find((t) => t.id === '-1' && t.formula && /round/i.test(toText(t.custom)));
  return entry ? Number(entry.pr) : null;
}

/**
 * Tells whether a new round has just begun: a round counter went up, or,
 * without one, the turn came back to whoever was first.
 *
 * @param {object[]} turns Turn order.
 * @returns {boolean} True when it has.
 */
export function isNewRound(turns) {
  const order = turns.map(turnKey);
  const counter = readCounter(turns);
  const before = { ...round };
  Object.assign(round, { order, counter });
  const { length } = order;
  if (!before.order.length || !length) {
    round.first = order[0] || '';
    return false;
  }
  if (counter !== null && before.counter !== null) {
    return counter > before.counter;
  }
  const advanced =
    length > 1 &&
    length === before.order.length &&
    order.every((key, i) => key === before.order[(i + 1) % length]);
  if (advanced) {
    return order[0] === round.first;
  }
  const sorted = length === before.order.length && order.every((k) => before.order.includes(k));
  const same = sorted && order[0] === before.order[0];
  if (!order.includes(round.first) || (sorted && !same)) {
    round.first = order[0];
  }
  return false;
}

/** Looks at the players' page, the split party and the tracker. */
function lookAtCampaign(silent = false) {
  const campaign = Campaign();
  const look = JSON.stringify(
    ['playerpageid', 'playerspecificpages', 'initiativepage', 'turnorder'].map((key) =>
      campaign.get(key)
    )
  );
  if (look === lastLook) {
    return;
  }
  lastLook = look;
  const begun = isNewRound(campaign.get('initiativepage') ? readTurns() : []);
  if (silent) {
    return;
  }
  refresh();
  if (begun) {
    fire('round', playersPage());
  }
}

// ------------------------------------------------------------------ tokens

const reported = new Map();

/** Whether this very change was reported a moment ago. */
function isRepeat(id, change) {
  const now = Date.now();
  const last = reported.get(id);
  if (reported.size > 500) {
    reported.clear();
  }
  reported.set(id, { change, at: now });
  return last?.change === change && now - last.at < REPEAT_MS;
}

/** Reads a hit point value, or null when the bar is empty or holds text. */
function readPoints(value) {
  const text = toText(value);
  const number = Number(text);
  return text === '' || !Number.isFinite(number) ? null : number;
}

function checkPoints(token, prev) {
  const bar = `bar${getConfig().hpBar}_value`;
  const was = readPoints(prev?.[bar]);
  const now = readPoints(token.get(bar));
  if (was === null || now === null || was === now || isRepeat(token.id, `${was} ${now}`)) {
    return;
  }
  const page = token.get('pageid');
  // DeathTracker may have moved the body to another layer already, so a hit
  // counts if the token was in sight before it.
  const layer = now < was ? prev.layer : undefined;
  const about = (trigger) => matchesToken(trigger, token, layer);
  if (was > 0 && now <= 0) {
    fire('death', page, about);
  } else if (was <= 0 && now > 0) {
    fire('revive', page, about);
  } else if (now < was) {
    fire('damage', page, (t) => was - now >= t.amount && about(t));
  }
}

const insideBefore = new Map();

/** Fires for each token that was in a trigger's area and has moved out. */
function checkLeaving(silent = false) {
  for (const trigger of getState().triggers.filter((t) => t.on && t.type === 'leave')) {
    const inside = new Set(tokensInArea(trigger).map((t) => t.id));
    const before = insideBefore.get(trigger.id) || new Set();
    insideBefore.set(trigger.id, inside);
    // A deleted token has not walked out.
    const left = [...before].some((id) => !inside.has(id) && getObj('graphic', id));
    if (left && !silent) {
      fire('leave', getObj('graphic', trigger.area)?.get('pageid'), (t) => t === trigger);
    }
  }
}

function checkAreas() {
  const { triggers } = getState();
  if (triggers.some((t) => t.type === 'leave')) {
    checkLeaving();
  }
  if (triggers.some((t) => t.type === 'area')) {
    refresh();
  }
}

const AREA_KEYS = ['left', 'top', 'width', 'height', 'layer', 'pageid', '_pageid'];

function onToken(token, prev) {
  checkPoints(token, prev);
  const moved = AREA_KEYS.some((key) => prev?.[key] !== undefined && prev[key] !== token.get(key));
  if (moved) {
    checkAreas();
  }
}

// ------------------------------------------------------------------ doors

let doorMoved = '';

/**
 * Returns the last door that was opened or closed, so a trigger can be about
 * one door: Roll20 does not let a GM select a door for a Mod.
 *
 * @returns {string} Door ID, or an empty string.
 */
export function lastDoor() {
  return doorMoved;
}

function onDoor(door, prev) {
  const open = Boolean(door.get('isOpen'));
  if (prev?.isOpen === undefined || Boolean(prev.isOpen) === open) {
    return;
  }
  doorMoved = door.id;
  const moves = open ? 'opens' : 'closes';
  fire(
    'door',
    door.get('pageid'),
    (t) => (t.moves === 'either' || t.moves === moves) && (!t.door || t.door === door.id)
  );
}

// ------------------------------------------------------------------ chat

/** Finds the d20 results that count anywhere in a roll, whatever its shape. */
function findD20s(value, found = []) {
  if (value && typeof value === 'object') {
    if (value.sides === 20 && Array.isArray(value.results)) {
      found.push(...value.results.filter((r) => r && !r.d).map((r) => r.v));
    }
    Object.values(value).forEach((child) => findD20s(child, found));
  }
  return found;
}

/** Reads a template's parts: {{name=Fireball}} {{r1=$[[0]]}}. */
function readTemplate(content) {
  return Object.fromEntries(
    [...content.matchAll(/\{\{([\w-]{1,40})=([^}]{0,400})\}\}/g)].map((m) => [m[1], m[2].trim()])
  );
}

/**
 * Lists the d20 results that count. The D&D 5E sheet always rolls two dice,
 * r1 and r2, and says separately whether the roll had advantage.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {number[]} Results.
 */
export function readD20s(msg) {
  const content = toText(msg.content);
  // The D&D 2024 sheet and others like it. Dice that advantage drops are marked.
  if (msg.type === 'advancedroll') {
    return findD20s(msg.rolls);
  }
  if (msg.type === 'rollresult') {
    try {
      return findD20s(JSON.parse(content));
    } catch {
      return [];
    }
  }
  const rolls = msg.inlinerolls || [];
  const fields = msg.rolltemplate ? readTemplate(content) : {};
  const pair = ['r1', 'r2'].map((key) => {
    const index = /^\$\[\[(\d+)\]\]$/.exec(fields[key] || '')?.[1];
    return index === undefined ? undefined : findD20s(rolls[Number(index)])[0];
  });
  if (pair[0] === undefined) {
    return findD20s(rolls);
  }
  const both = pair.filter((v) => v !== undefined);
  if (fields.advantage) {
    return [Math.max(...both)];
  }
  return [fields.disadvantage ? Math.min(...both) : pair[0]];
}

/** Reads the words of a message, without its HTML and template names. */
function readWords(content) {
  return content
    .replaceAll(/\{\{[\w-]{1,40}=/g, ' ')
    .replaceAll(/<[^>]{0,2000}>/g, ' ')
    .replaceAll(/[{}]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .toLowerCase();
}

const isLetter = (c) => /[\p{L}\p{N}]/u.test(c || '');

/**
 * Whether text holds some words, as whole words: "fire" is not in "campfire".
 *
 * @param {string} text Lower-case text.
 * @param {string} words Words to find.
 * @returns {boolean} True when it does.
 */
export function hasWords(text, words) {
  const wanted = words.toLowerCase();
  let at = text.indexOf(wanted);
  while (at !== -1) {
    if (!isLetter(text[at - 1]) && !isLetter(text[at + wanted.length])) {
      return true;
    }
    at = text.indexOf(wanted, at + 1);
  }
  return false;
}

/** Whether a roll trigger is about whoever sent a message. */
function matchesSpeaker(trigger, msg) {
  if (trigger.name) {
    // Newer sheets speak as the player, and give the character apart.
    const character = getObj('character', msg.rolledByCharacterId || msg.characterId || '');
    return [msg.who, character?.get('name')].some((name) => matchesName(name, trigger.name));
  }
  if (trigger.who === 'any') {
    return true;
  }
  const isPlayer = msg.playerid !== API_PLAYER_ID && !playerIsGM(msg.playerid);
  return isPlayer === (trigger.who === 'players');
}

/** Whether only some people can see a message. Newer sheets' whispers are not of the type whisper. */
function isSecret(msg) {
  return (
    ['whisper', 'gmrollresult'].includes(msg.type) ||
    Boolean(msg.whisper || msg.secret || msg.targetID) ||
    (msg.secrecy ?? 'public') !== 'public'
  );
}

/**
 * Handles a chat message that is not a command. Whispers and rolls to the GM
 * are secret, so they never play a sound.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function onTalk(msg) {
  if (isSecret(msg) || msg.who === SCRIPT_NAME) {
    return;
  }
  const types = new Set(
    getState()
      .triggers.filter((t) => t.on)
      .map((t) => t.type)
  );
  const speaks = (t) => matchesSpeaker(t, msg);
  if (types.has('crit') || types.has('fumble')) {
    const results = readD20s(msg);
    if (results.includes(20)) {
      fire('crit', playersPage(), speaks);
    } else if (results.includes(1)) {
      fire('fumble', playersPage(), speaks);
    }
  }
  if (types.has('text') && msg.type !== 'rollresult') {
    const words = readWords(toText(msg.content));
    fire('text', playersPage(), (t) => hasWords(words, t.text));
  }
}

// ------------------------------------------------------------------ start

/** Asks Mods that change tokens to say so, because Roll20 does not. */
function watchOtherMods() {
  // Not from globalThis: most Mods declare themselves with const, which it does not hold.
  const watch = {
    TokenMod: typeof TokenMod === 'undefined' ? null : TokenMod,
    SmartAoE: typeof SmartAoE === 'undefined' ? null : SmartAoE,
    DeathTracker: typeof DeathTracker === 'undefined' ? null : DeathTracker,
  };
  for (const [name, mod] of Object.entries(watch)) {
    try {
      mod?.ObserveTokenChange?.(onToken);
    } catch (err) {
      log(`${SCRIPT_NAME}: ${name}: ${err?.message || err}`);
    }
  }
}

/**
 * Starts listening. Call once, from the ready handler.
 *
 * @returns {void}
 */
export function startEvents() {
  lookAtCampaign(true);
  checkLeaving(true);
  for (const key of ['playerpageid', 'playerspecificpages', 'initiativepage', 'turnorder']) {
    on(`change:campaign:${key}`, () => lookAtCampaign());
  }
  on('change:graphic', onToken);
  on('add:graphic', checkAreas);
  on('destroy:graphic', checkAreas);
  on('change:door', onDoor);
  setInterval(lookAtCampaign, POLL_MS);
  setTimeout(watchOtherMods, OBSERVER_DELAY_MS);
}
