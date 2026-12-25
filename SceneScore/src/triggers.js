// Triggers: what in the game plays which playlist. This file holds the data,
// how each is described, and which tokens it is about; conductor.js runs them.

import { MAX_NAME, MAX_TRIGGERS, TRIGGERS, WHO } from './constants.js';
import { findPlaylist } from './playlists.js';
import { getConfig, getState, newId } from './state.js';
import { tr } from './text.js';
import { clampNumber, cleanName, parseBoolean, toText } from './utils.js';

const PARAM_NAMES = ['who', 'name', 'page', 'amount', 'text', 'door', 'moves'];
const PARAMS = new RegExp(String.raw`(?:^|\s)(${PARAM_NAMES.join('|')})=`, 'g');
const ABOUT_TOKENS = new Set(['turn', 'death', 'revive', 'damage', 'area', 'leave']);
const ABOUT_ROLLS = new Set(['crit', 'fumble']);
const NEEDS_PAGE = new Set(['page', 'split']);
const NEEDS_AREA = new Set(['area', 'leave']);
const DOOR_MOVES = new Set(['opens', 'closes', 'either']);
const DEFAULT_DAMAGE = 10;

const fail = (error, vars = {}) => ({ ok: false, error, vars });

/**
 * Reads "who=players amount=10" into its parts. A value runs up to the next
 * name, so it may hold spaces.
 *
 * @param {string} text Words after the playlist.
 * @returns {object} Values by name.
 */
export function readParams(text) {
  const found = [...text.matchAll(PARAMS)];
  return Object.fromEntries(
    found.map((m, i) => [m[1], text.slice(m.index + m[0].length, found[i + 1]?.index).trim()])
  );
}

/** Works out whom a trigger is about: anyone, players, others, a name or the selected token. */
function readWho(type, params, selected) {
  if (params.name) {
    const name = cleanName(params.name, MAX_NAME);
    return name ? { ok: true, name } : fail('badValue', { value: '' });
  }
  if (params.who === 'selected') {
    if (!selected || !ABOUT_TOKENS.has(type) || NEEDS_AREA.has(type)) {
      return fail('selectToken');
    }
    const character = selected.get('represents');
    return { ok: true, name: '', ...(character ? { character } : { token: selected.id }) };
  }
  const usual = NEEDS_AREA.has(type) ? 'players' : 'any';
  const who = params.who || usual;
  return WHO.includes(who) ? { ok: true, who } : fail('badValue', { value: who });
}

/** Works out the page a trigger is limited to, if any. */
function readPage(type, params, here) {
  const page = params.page === 'here' ? here : '';
  return NEEDS_PAGE.has(type) && !page ? fail('needsPage') : { ok: true, page };
}

/** Reads the parts that only one kind of trigger has. */
const EXTRAS = {
  damage(params) {
    const amount = clampNumber(params.amount ?? DEFAULT_DAMAGE, 1, 9999);
    return amount === null ? fail('badValue', { value: params.amount }) : { amount };
  },
  text(params) {
    const text = cleanName(params.text, MAX_NAME);
    return text ? { text } : fail('needsText');
  },
  door(params, context) {
    const moves = params.moves || 'opens';
    if (!DOOR_MOVES.has(moves)) {
      return fail('badValue', { value: moves });
    }
    if (params.door === 'last' && !context.lastDoor) {
      return fail('noDoor');
    }
    return { moves, door: params.door === 'last' ? context.lastDoor : '' };
  },
  area: (_params, context) =>
    context.selected ? { area: context.selected.id } : fail('selectArea'),
};
EXTRAS.leave = EXTRAS.area;

/**
 * Adds a trigger.
 *
 * @param {string} type Kind of trigger.
 * @param {object} playlist Playlist it plays.
 * @param {object} params From readParams().
 * @param {{selected?: object, here?: string, lastDoor?: string}} context The
 *   selected token, the page the GM is looking at, and the last door moved.
 * @returns {{ok: boolean, trigger?: object, error?: string, vars?: object}} Result.
 */
export function addTrigger(type, playlist, params, context) {
  if (!TRIGGERS.includes(type)) {
    return fail('unknownTrigger');
  }
  if (getState().triggers.length >= MAX_TRIGGERS) {
    return fail('tooManyTriggers', { max: MAX_TRIGGERS });
  }
  const about = ABOUT_TOKENS.has(type) || ABOUT_ROLLS.has(type);
  const who = about ? readWho(type, params, context.selected) : { ok: true };
  const page = readPage(type, params, context.here);
  const extra = EXTRAS[type]?.(params, context) || {};
  const problem = [who, page, extra].find((part) => part.ok === false);
  if (problem) {
    return problem;
  }
  const trigger = {
    id: newId('t'),
    on: true,
    type,
    playlist: playlist.id,
    chance: 100,
    cooldown: null,
    ...who,
    ...page,
    ...extra,
  };
  delete trigger.ok;
  getState().triggers.push(trigger);
  return { ok: true, trigger };
}

/**
 * Finds a trigger.
 *
 * @param {*} id Trigger ID.
 * @returns {object|undefined} Trigger.
 */
export function findTrigger(id) {
  return getState().triggers.find((t) => t.id === toText(id).toLowerCase());
}

/**
 * Deletes a trigger.
 *
 * @param {object} trigger Trigger.
 * @returns {void}
 */
export function deleteTrigger(trigger) {
  const s = getState();
  s.triggers = s.triggers.filter((t) => t !== trigger);
}

// The parts of a trigger the GM can change afterwards: how to check each.
const FIELDS = {
  on: (raw) => parseBoolean(raw),
  chance: (raw) => clampNumber(raw, 1, 100),
  cooldown: (raw) => clampNumber(raw, 0, 600),
  playlist: (raw) => findPlaylist(raw)?.id ?? null,
  page: (raw, { here }) => ({ here, any: '' })[raw] ?? null,
};

/**
 * Changes one part of a trigger.
 *
 * @param {object} trigger Trigger.
 * @param {string} field on, chance, cooldown, playlist or page.
 * @param {*} raw New value.
 * @param {{here?: string}} context The page the GM is looking at.
 * @returns {{ok: boolean, error?: string, vars?: object}} Result.
 */
export function changeTrigger(trigger, field, raw, context) {
  const value = Object.hasOwn(FIELDS, field) ? FIELDS[field](toText(raw), context) : null;
  if (value === null || value === undefined) {
    return fail('badValue', { value: toText(raw) });
  }
  if (field === 'page' && !value && NEEDS_PAGE.has(trigger.type)) {
    return fail('needsPage');
  }
  trigger[field] = value;
  return { ok: true };
}

const pageName = (id) => getObj('page', id)?.get('name') || tr('triggers.deletedPage');

/** Names whom a trigger is about. */
function describeWho(trigger) {
  if (trigger.name) {
    return trigger.name;
  }
  if (trigger.character) {
    return getObj('character', trigger.character)?.get('name') || tr('triggers.deletedToken');
  }
  if (trigger.token) {
    return getObj('graphic', trigger.token)?.get('name') || tr('triggers.oneToken');
  }
  const rolls = ABOUT_ROLLS.has(trigger.type) ? 'Rolls' : '';
  return tr(`who.${trigger.who}${rolls}`);
}

/** Says what each kind is about, after its name. */
const DETAILS = {
  damage: (t) => tr('triggers.damageDetail', { amount: t.amount, who: describeWho(t) }),
  text: (t) => tr('triggers.textDetail', { text: t.text }),
  door: (t) => tr(`triggers.${t.moves}${t.door ? 'One' : 'Any'}`),
};

/**
 * Describes a trigger in one line.
 *
 * @param {object} trigger Trigger.
 * @returns {string} Text (not escaped).
 */
export function describeTrigger(trigger) {
  const parts = [];
  if (DETAILS[trigger.type]) {
    parts.push(DETAILS[trigger.type](trigger));
  } else if (ABOUT_TOKENS.has(trigger.type) || ABOUT_ROLLS.has(trigger.type)) {
    parts.push(describeWho(trigger));
  }
  if (trigger.page) {
    const name = pageName(trigger.page);
    parts.push(NEEDS_PAGE.has(trigger.type) ? name : tr('triggers.onPage', { page: name }));
  }
  const kind = tr(`triggerKinds.${trigger.type}`);
  return parts.length ? `${kind}: ${parts.join(', ')}` : kind;
}

/** Whether a player, and not only the GM, controls something. */
function hasPlayer(controlledby) {
  return toText(controlledby)
    .split(',')
    .some((id) => id === 'all' || (id && !playerIsGM(id)));
}

/**
 * Whether a token belongs to a player: its character's controllers count
 * when it has a character, and its own when it does not.
 *
 * @param {object} token Token.
 * @returns {boolean} True for players' tokens.
 */
export function isPlayerToken(token) {
  const character = getObj('character', token.get('represents') || '');
  return hasPlayer((character || token).get('controlledby'));
}

/** Whether a name is the wanted one, or a numbered copy of it ("Goblin 3"). */
export function matchesName(name, wanted) {
  const have = toText(name).toLowerCase();
  const want = wanted.toLowerCase();
  return have === want || have.startsWith(`${want} `);
}

/**
 * Whether a trigger is about a token. Hidden tokens never count, unless the
 * GM allows it, so a sound does not give an ambush away.
 *
 * @param {object} trigger Trigger.
 * @param {object} token Token.
 * @param {string} [layer] The layer to judge it by, if not the one it is on now.
 * @returns {boolean} True when it is.
 */
export function matchesToken(trigger, token, layer = token.get('layer')) {
  if (layer !== 'objects' && !getConfig().hiddenTokens) {
    return false;
  }
  if (trigger.name) {
    return matchesName(token.get('name'), trigger.name);
  }
  if (trigger.character) {
    return token.get('represents') === trigger.character;
  }
  if (trigger.token) {
    return token.id === trigger.token;
  }
  return trigger.who === 'any' || isPlayerToken(token) === (trigger.who === 'players');
}
