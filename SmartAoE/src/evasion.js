// ————— EVASION AND IMPROVED EVASION —————
// Which creatures have it (set by the GM for a character or a token, or shown by a token marker), when it counts, and
// the GM's card for setting it.

import {
  buildButtonGrid,
  buildCard,
  buildNote,
  buildSecondaryButton,
  buildSectionLabel,
  cardButtonLines,
  chatText,
  sayError,
} from './chat.js';
import { COMMAND, scriptName } from './constants.js';
import { applyMathRule, markerTag, splitStatusMarkers } from './damage.js';
import { getCaller } from './help.js';
import { getConfig, getState } from './state.js';
import { queryText, tr } from './text.js';

const HALF = '*0.5';

/**
 * Conditions that stop Evasion, by save type and rules. The 2024 rogue and monk can't use it while Incapacitated,
 * which these conditions include; the 2014 text has no such limit. A helpless Pathfinder character can't use it.
 */
const BLOCKED_BY = {
  dex2024: new Set(['incapacitated', 'paralyzed', 'petrified', 'stunned', 'unconscious']),
  dex2014: new Set(),
  ref: new Set(['helpless', 'paralyzed', 'petrified', 'unconscious', 'asleep', 'sleeping']),
};

/** Roll20's plain markers, which the game's own marker list may leave out. */
const PLAIN_MARKERS = ['red', 'blue', 'green', 'brown', 'purple', 'pink', 'yellow', 'dead'];

/**
 * The Evasion a token has: its own setting first, else the better of its character's and its markers'.
 *
 * @param {object} tok - Roll20 graphic.
 * @returns {string} 'evasion', 'improved' or ''.
 */
export const evasionOf = function (tok) {
  const { tokens, characters, markers } = getState().evasion;
  const own = tokens[tok.id];
  if (own) {
    return own === 'none' ? '' : own;
  }
  const found = [
    characters[tok.get('represents')],
    ...splitStatusMarkers(tok.get('statusmarkers')).map((m) => markers[markerTag(m)]),
  ].filter(Boolean);
  return found.includes('improved') ? 'improved' : (found[0] ?? '');
};

/**
 * Whether Evasion can count against an AoE: one with a Dexterity save (D&D 5e) or a Reflex save (Pathfinder 1e) that
 * halves the damage. --evasion|true or false decides it instead.
 *
 * @param {object} link - The AoE link.
 * @returns {boolean} True when it can.
 */
const allowsEvasion = function (link) {
  if (link.noSave || link.evasion === false) return false;
  if (link.evasion === true) return true;
  return ['dex', 'ref'].includes(link.saveType) && applyMathRule(100, link.damageSaveRule) === 50;
};

/**
 * The condition that stops a token's Evasion, from the Condition Tracker Mod when it is installed.
 *
 * @param {string} tokID - Token id.
 * @param {string} saveType - 'dex' or 'ref'.
 * @returns {string} The condition's name, or ''.
 */
const blockingCondition = function (tokID, saveType) {
  const tracker = globalThis.ConditionTracker;
  if (typeof tracker?.getConditions !== 'function') return '';
  const names = BLOCKED_BY[saveType === 'ref' ? 'ref' : `dex${getConfig().spellRules}`];
  try {
    const found = tracker.getConditions(tokID).find((c) => names.has(String(c.condition).toLowerCase()));
    return found ? String(found.condition) : '';
  } catch (err) {
    log(`${scriptName}: could not read Condition Tracker: ${err?.message ?? err}`);
    return '';
  }
};

/**
 * Works out what a target takes after its save, with Evasion where it has it and can use it. A success then does
 * nothing. A failure does half in D&D 5e, and with Improved Evasion in Pathfinder. Healing is never evaded.
 *
 * @param {string} tokID - Token id.
 * @param {number[]} damages - Each type's damage after resistances.
 * @param {boolean} success - Whether the save succeeded.
 * @param {object} link - The AoE link.
 * @returns {{damages: number[], note: string, reasons: string[]}} The damage taken, what to say about Evasion ('' for
 *   nothing), and the text key of what decided each type's damage ('' for a failed save, which changes nothing).
 */
export const damageAfterSave = function (tokID, damages, success, link) {
  const usual = success ? damages.map((d) => applyMathRule(d, link.damageSaveRule)) : damages;
  const usualReasons = damages.map(() => (success ? 'card.savePassed' : ''));
  const tok = getObj('graphic', tokID);
  const kind = tok && allowsEvasion(link) && damages.some((d) => d > 0) ? evasionOf(tok) : '';
  if (!kind) {
    return { damages: usual, note: '', reasons: usualReasons };
  }
  const name = tr(`evasion.${kind}`);
  const condition = blockingCondition(tokID, link.saveType);
  if (condition) {
    return { damages: usual, note: tr('evasion.blocked', { name, condition }), reasons: usualReasons };
  }
  if (!success && link.saveType === 'ref' && kind !== 'improved') {
    return { damages: usual, note: '', reasons: usualReasons }; //Pathfinder's Evasion does nothing on a failed save
  }
  const evaded = (d) => (success ? 0 : applyMathRule(d, HALF));
  return {
    damages: damages.map((d, i) => (d > 0 ? evaded(d) : usual[i])),
    note: name,
    reasons: damages.map((d, i) => (d > 0 ? `evasion.${kind}` : usualReasons[i])),
  };
};

/**
 * Forgets a deleted token's own setting.
 *
 * @param {string} tokID - Token id.
 */
export const forgetEvasion = function (tokID) {
  delete getState().evasion.tokens[tokID];
};

/**
 * Finds a token marker by its name or tag.
 *
 * @param {string} text - What the GM typed.
 * @returns {string|undefined} The marker's tag.
 */
const findMarkerTag = function (text) {
  const wanted = markerTag(text.trim()).toLowerCase();
  const markers = JSON.parse(Campaign().get('token_markers') || '[]');
  const found =
    markers.find((m) => m.tag.toLowerCase() === wanted) ?? markers.find((m) => m.name.toLowerCase() === wanted);
  return found?.tag ?? PLAIN_MARKERS.find((m) => m === wanted);
};

/** A marker's name without the number Roll20 adds to its tag. */
const markerName = (tag) => tag.split('::')[0];

/** Says what a token has and where it comes from, such as "Goblin: Evasion (this token)". */
const statusLine = function (tok) {
  const { tokens, characters } = getState().evasion;
  const name = tok.get('name') || tr('removed.unnamed');
  const own = tokens[tok.id];
  if (own) return tr('evasion.fromToken', { name, value: tr(`evasion.${own}`) });
  const kind = evasionOf(tok);
  if (!kind) return tr('evasion.has', { name, value: tr('evasion.none') });
  const source = characters[tok.get('represents')] === kind ? 'evasion.fromCharacter' : 'evasion.fromMarker';
  return tr(source, { name, value: tr(`evasion.${kind}`) });
};

/**
 * Whispers the Evasion card: what the selected tokens have, buttons to set it, and the markers that show it.
 *
 * @param {string} whisperString - Whisper prefix.
 * @param {object[]} tokens - Tokens to set it for.
 */
const sendEvasionCard = function (whisperString, tokens) {
  const ids = tokens.map((tok) => tok.id).join(' ');
  const set = (scope, value, label) => buildSecondaryButton(tr(label), `${COMMAND} evasion ${scope} ${value} ${ids}`);
  const markerButton = (kind) =>
    buildSecondaryButton(
      tr(`evasion.${kind}`),
      `${COMMAND} evasion marker ${kind} ?{${queryText(tr('evasion.markerQuery'))}}`,
    );
  const markers = Object.entries(getState().evasion.markers);
  const character = [
    set('character', 'evasion', 'evasion.evasion'),
    set('character', 'improved', 'evasion.improved'),
    set('character', 'clear', 'evasion.none'),
  ];
  const token = [
    set('token', 'evasion', 'evasion.evasion'),
    set('token', 'improved', 'evasion.improved'),
    set('token', 'none', 'evasion.none'),
    set('token', 'clear', 'evasion.follow'),
  ];
  const marker = [
    markerButton('evasion'),
    markerButton('improved'),
    ...markers.map(([tag]) =>
      buildSecondaryButton(
        tr('evasion.markerClear', { marker: markerName(tag) }),
        `${COMMAND} evasion marker clear ${tag}`,
      ),
    ),
  ];
  const lines = cardButtonLines([character, token, marker].map((buttons) => ({ buttons, columns: 2 })));
  const parts = [];
  if (tokens.length === 0) {
    parts.push(`<div>${chatText(tr('evasion.select'))}</div>`);
  } else {
    parts.push(...tokens.map((tok) => `<div>${chatText(statusLine(tok))}</div>`));
    if (tokens.some((tok) => tok.get('represents'))) {
      parts.push(buildSectionLabel(tr('evasion.character')), buildButtonGrid(character, 2, lines));
    }
    parts.push(buildSectionLabel(tr('evasion.token')), buildButtonGrid(token, 2, lines));
  }
  parts.push(buildSectionLabel(tr('evasion.marker')), buildNote(tr('evasion.markerNote')));
  markers.forEach(([tag, kind]) => {
    const value = tr(`evasion.${kind}`);
    parts.push(`<div>${chatText(tr('evasion.has', { name: markerName(tag), value }))}</div>`);
  });
  parts.push(buildButtonGrid(marker, 2, lines), buildNote(tr('evasion.rules')));
  sendChat(scriptName, `${whisperString} ${buildCard(tr('titles.evasion'), parts.join(''))}`.trim(), null, {
    noarchive: true,
  });
};

/** Sets or clears one entry of a map. */
const assign = function (map, key, value) {
  if (value === 'clear') {
    delete map[key];
  } else {
    map[key] = value;
  }
};

/** The words each command takes. */
const VALUES = {
  character: ['evasion', 'improved', 'clear'],
  token: ['evasion', 'improved', 'none', 'clear'],
  marker: ['evasion', 'improved', 'clear'],
};

/**
 * Changes who has Evasion.
 *
 * @param {string} scope - 'character', 'token' or 'marker'.
 * @param {string} value - 'evasion', 'improved', 'none' or 'clear'.
 * @param {object[]} tokens - The tokens, for a character or token.
 * @param {string} marker - The marker typed, for a marker.
 * @returns {string} What is wrong with the command, or ''.
 */
const changeEvasion = function (scope, value, tokens, marker) {
  if (!Object.hasOwn(VALUES, scope) || !VALUES[scope].includes(value)) {
    return tr('evasion.badCommand');
  }
  const { characters, tokens: own, markers } = getState().evasion;
  if (scope === 'marker') {
    const tag = Object.hasOwn(markers, marker) ? marker : findMarkerTag(marker);
    if (!tag) return tr('evasion.noMarker', { marker });
    assign(markers, tag, value);
  } else if (scope === 'token') {
    tokens.forEach((tok) => assign(own, tok.id, value));
  } else {
    tokens
      .map((tok) => tok.get('represents'))
      .filter(Boolean)
      .forEach((id) => assign(characters, id, value));
  }
  return '';
};

/**
 * Handles `!smartaoe evasion [character|token <evasion|improved|none|clear> [token ids] | marker
 * <evasion|improved|clear> <marker>]` (GM only): changes who has Evasion, and shows the card.
 *
 * @param {object} msg - Roll20 chat message.
 */
export const handleEvasionCommand = function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  if (msg.playerid !== 'API' && !playerIsGM(msg.playerid)) {
    sayError(whisperString, tr('errors.gmOnly'));
    return;
  }
  const words = msg.content.trim().split(/\s+/).slice(2);
  const scope = words[0]?.toLowerCase();
  const value = words[1]?.toLowerCase();
  const rest = words.slice(2);
  const selected = (msg.selected || []).filter((s) => s._type === 'graphic').map((s) => s._id);
  const tokens = (scope !== 'marker' && rest.length > 0 ? rest : selected)
    .map((id) => getObj('graphic', id))
    .filter(Boolean);
  const problem = scope === undefined ? '' : changeEvasion(scope, value, tokens, rest.join(' '));
  if (problem) {
    sayError(whisperString, problem);
    return;
  }
  sendEvasionCard(whisperString, tokens);
};
