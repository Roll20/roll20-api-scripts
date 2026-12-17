import { getActorTokenOverride, getConfig } from './state.js';
import { queryObjects, toText } from './utils.js';

/** @type {'pc'} */
export const ACTOR_TYPE_PC = 'pc';
/** @type {'npc'} */
export const ACTOR_TYPE_NPC = 'npc';
/** @type {'ignored'} */
export const ACTOR_TYPE_IGNORED = 'ignored';
/** @type {'unknown'} */
export const ACTOR_TYPE_UNKNOWN = 'unknown';
/** @type {'auto'} */
export const ACTOR_TYPE_AUTO = 'auto';

/** Valid types accepted by --classify (excludes unknown which is auto-detected only). */
export const VALID_ACTOR_CLASSIFY_TYPES = Object.freeze(
  new Set([ACTOR_TYPE_PC, ACTOR_TYPE_NPC, ACTOR_TYPE_IGNORED, ACTOR_TYPE_AUTO])
);

/** Character attribute name used for explicit character-level overrides. */
export const ACTOR_OVERRIDE_ATTR = 'ct_mod_actor_type';

/**
 * NPC detection adapters keyed by game system id.
 * npcAttr: attribute name; npcValue: value that indicates NPC.
 */
const SHEET_ADAPTERS = {
  dnd5e: { npcAttr: 'npc', npcValue: '1' },
  dnd4e: { npcAttr: 'npc', npcValue: '1' },
  dnd35: { npcAttr: 'npc', npcValue: '1' },
  pathfinder1e: { npcAttr: 'is_npc', npcValue: '1' },
  pathfinder2e: { npcAttr: 'npc', npcValue: '1' },
  starfinder: { npcAttr: 'npc', npcValue: '1' },
};

/** Common NPC indicator attribute names checked when no adapter matches. */
const GENERIC_NPC_ATTRS = ['npc', 'is_npc', 'npcflag', 'sheet_type', 'character_type'];

const FINAL_TYPES = new Set([ACTOR_TYPE_PC, ACTOR_TYPE_NPC, ACTOR_TYPE_IGNORED]);

/**
 * Returns true when value is a storable final classification.
 *
 * @param {*} value Value to test.
 * @returns {boolean} True for pc, npc, or ignored.
 */
function isFinalType(value) {
  return FINAL_TYPES.has(String(value || '').toLowerCase());
}

/**
 * Returns the current value of the ct_mod_actor_type attribute for a character,
 * or null when the attribute is absent or set to auto.
 *
 * @param {string} characterId Roll20 character id.
 * @returns {string|null} pc, npc, ignored, or null.
 */
export function getCharacterOverrideAttr(characterId) {
  const attrs = queryObjects({
    _type: 'attribute',
    _characterid: characterId,
    name: ACTOR_OVERRIDE_ATTR,
  });
  if (attrs.length === 0) return null;
  const value = toText(attrs[0].get('current')).toLowerCase();
  if (value === ACTOR_TYPE_AUTO) return null;
  return isFinalType(value) ? value : null;
}

/**
 * Creates or updates the ct_mod_actor_type attribute on a character.
 *
 * @param {string} characterId Roll20 character id.
 * @param {string} type Actor type value to store (pc, npc, ignored, or auto).
 * @returns {void}
 */
export function setCharacterOverrideAttr(characterId, type) {
  const attrs = queryObjects({
    _type: 'attribute',
    _characterid: characterId,
    name: ACTOR_OVERRIDE_ATTR,
  });
  if (attrs.length > 0) {
    attrs[0].set('current', type);
  } else {
    createObj('attribute', {
      _characterid: characterId,
      name: ACTOR_OVERRIDE_ATTR,
      current: type,
    });
  }
}

/**
 * Removes the ct_mod_actor_type attribute from a character (resets to auto).
 *
 * @param {string} characterId Roll20 character id.
 * @returns {void}
 */
export function clearCharacterOverrideAttr(characterId) {
  const attrs = queryObjects({
    _type: 'attribute',
    _characterid: characterId,
    name: ACTOR_OVERRIDE_ATTR,
  });
  for (const attr of attrs) {
    attr.remove();
  }
}

/**
 * Returns the explicit classification for a token from overrides, or null when
 * no override is set.
 *
 * Checks token-level state override first (Step 1), then the character's
 * ct_mod_actor_type attribute (Step 2).
 *
 * @param {object} token Roll20 graphic token.
 * @returns {string|null} pc, npc, ignored, or null.
 */
export function getExplicitClassification(token) {
  if (!token) return null;

  const tokenId = token.id;
  if (!tokenId) return null;

  const tokenOverride = getActorTokenOverride(tokenId);
  if (tokenOverride) return tokenOverride;

  const characterId = toText(token.get?.('represents'));
  if (!characterId) return null;

  return getCharacterOverrideAttr(characterId);
}

/**
 * Returns true when a token is eligible for automatic classification.
 *
 * In Roll20's API, 'objects' is the token layer where character tokens live.
 * Tokens on other layers (map, gmlayer, walls) are excluded. Unlinked tokens
 * (no represents value) also default to ignored unless explicitly overridden.
 *
 * @param {object} token Roll20 graphic token.
 * @returns {boolean} True when eligible.
 */
export function isAutoEligibleToken(token) {
  if (!token) return false;

  // Only classify tokens on the token layer ('objects'); exclude map tiles,
  // GM-layer graphics, and dynamic-lighting walls.
  const layer = toText(token.get?.('_layer'));
  if (layer && layer !== 'objects') return false;

  return Boolean(toText(token.get?.('represents')));
}

// Values of the generic NPC attributes and what they mean.
const GENERIC_ATTR_VALUES = new Map([
  ['1', ACTOR_TYPE_NPC],
  ['true', ACTOR_TYPE_NPC],
  ['npc', ACTOR_TYPE_NPC],
  ['0', ACTOR_TYPE_PC],
  ['false', ACTOR_TYPE_PC],
  ['pc', ACTOR_TYPE_PC],
  ['character', ACTOR_TYPE_PC],
]);

/**
 * Reads the first attribute of a character with the given name.
 *
 * @param {string} characterId Roll20 character id.
 * @param {string} name Attribute name.
 * @returns {object|undefined} Roll20 attribute, if there is one.
 */
function findCharacterAttr(characterId, name) {
  return queryObjects({ _type: 'attribute', _characterid: characterId, name })[0];
}

/**
 * Checks the game-system adapter attribute for the configured system.
 *
 * @param {string} characterId Roll20 character id.
 * @param {string} systemId Active game system id.
 * @returns {{type: string, source: string, reason: string}|null} Detail, or null when the attribute is absent.
 */
function adapterDetail(characterId, systemId) {
  const adapter = SHEET_ADAPTERS[systemId];
  const attr = adapter ? findCharacterAttr(characterId, adapter.npcAttr) : undefined;
  if (!attr) return null;

  const val = attr.get('current');
  return {
    type: String(val) === adapter.npcValue ? ACTOR_TYPE_NPC : ACTOR_TYPE_PC,
    source: 'game-system adapter',
    reason: `${adapter.npcAttr}=${val} (${systemId})`,
  };
}

/**
 * Checks a list of common NPC indicator attributes as a system-agnostic fallback.
 *
 * @param {string} characterId Roll20 character id.
 * @returns {{type: string, source: string, reason: string}|null} Detail, or null when no matching attribute is found.
 */
function genericAttrDetail(characterId) {
  for (const attrName of GENERIC_NPC_ATTRS) {
    const attr = findCharacterAttr(characterId, attrName);
    const val = attr ? toText(attr.get('current')).toLowerCase() : '';
    const type = GENERIC_ATTR_VALUES.get(val);
    if (type) {
      return { type, source: 'generic attribute', reason: `${attrName}=${val}` };
    }
  }
  return null;
}

/**
 * Uses the character's controlledby field: pc when a non-GM player (or
 * everyone) controls the character, npc otherwise.
 *
 * @param {object} character Roll20 character object.
 * @returns {{type: string, source: string, reason: string}|null} Detail, or null when nobody controls it.
 */
function controlledByDetail(character) {
  const controlledBy = toText(character.get('controlledby'));
  if (!controlledBy) return null;

  const isPlayerControlled =
    controlledBy === 'all' ||
    controlledBy
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)
      .some((id) => !playerIsGM(id));
  return {
    type: isPlayerControlled ? ACTOR_TYPE_PC : ACTOR_TYPE_NPC,
    source: 'controlledby fallback',
    reason: `character.controlledby = "${controlledBy}"`,
  };
}

/**
 * Automatically classifies a linked token using adapter then generic then
 * controlledby detection in order.
 *
 * @param {object} token Roll20 graphic token.
 * @returns {string} pc, npc, ignored, or unknown.
 */
export function classifyAutomatically(token) {
  const characterId = toText(token.get?.('represents'));
  if (!characterId) return ACTOR_TYPE_IGNORED;

  const character = getObj('character', characterId);
  if (!character) return ACTOR_TYPE_UNKNOWN;

  const systemId = getConfig().gameSystem;

  const detail =
    adapterDetail(characterId, systemId) ||
    genericAttrDetail(characterId) ||
    controlledByDetail(character);
  return detail ? detail.type : ACTOR_TYPE_NPC;
}

/**
 * Classifies a token as pc, npc, ignored, or unknown.
 *
 * Detection order:
 *   1. Token-level state override
 *   2. Character ct_mod_actor_type attribute
 *   3. Automatic eligibility (unlinked → ignored)
 *   4. Game-system adapter attribute
 *   5. Generic NPC attribute scan
 *   6. controlledby fallback
 *
 * @param {object} token Roll20 graphic token.
 * @returns {'pc'|'npc'|'ignored'|'unknown'} Actor classification.
 */
export function classifyToken(token) {
  const explicit = getExplicitClassification(token);
  if (explicit) return explicit;

  if (!isAutoEligibleToken(token)) return ACTOR_TYPE_IGNORED;

  return classifyAutomatically(token);
}

/**
 * Returns classification details for the --classify show diagnostic.
 *
 * @param {object} token Roll20 graphic token.
 * @param {string} tokenName Human-readable token name.
 * @returns {{type: string, source: string, reason: string}} Classification detail.
 */
export function classifyTokenDetail(token, tokenName) {
  if (!token) {
    return {
      type: ACTOR_TYPE_IGNORED,
      source: 'eligibility',
      reason: 'no token object',
      reasonKey: 'noToken',
    };
  }

  const tokenId = token.id;
  const tokenOverride = getActorTokenOverride(tokenId);
  if (tokenOverride) {
    return {
      type: tokenOverride,
      source: 'token override',
      reason: `state override for token ${tokenName || tokenId}`,
      reasonKey: 'tokenOverride',
      reasonArgs: { name: tokenName || tokenId },
    };
  }

  const characterId = toText(token.get?.('represents'));
  if (!characterId) {
    return {
      type: ACTOR_TYPE_IGNORED,
      source: 'eligibility',
      reason: 'unlinked token — no character sheet',
      reasonKey: 'unlinked',
    };
  }

  return characterDetail(characterId);
}

/**
 * Classifies the character a token represents, with the reason, for
 * classifyTokenDetail.
 *
 * @param {string} characterId Roll20 character id.
 * @returns {{type: string, source: string, reason: string}} Classification detail.
 */
function characterDetail(characterId) {
  const charOverride = getCharacterOverrideAttr(characterId);
  if (charOverride) {
    return {
      type: charOverride,
      source: 'character override',
      reason: `${ACTOR_OVERRIDE_ATTR} attribute on character`,
      reasonKey: 'characterOverride',
      reasonArgs: { attr: ACTOR_OVERRIDE_ATTR },
    };
  }

  const character = getObj('character', characterId);
  if (!character) {
    return {
      type: ACTOR_TYPE_UNKNOWN,
      source: 'eligibility',
      reason: 'character record not found',
      reasonKey: 'noCharacter',
    };
  }

  return (
    adapterDetail(characterId, getConfig().gameSystem) ||
    genericAttrDetail(characterId) ||
    controlledByDetail(character) || {
      type: ACTOR_TYPE_NPC,
      source: 'final fallback',
      reason: 'linked token, no detection data found',
      reasonKey: 'fallback',
    }
  );
}
