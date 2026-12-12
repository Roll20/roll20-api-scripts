import {
  ALLOWED_PROFILE_CREATION_MODES,
  ALLOWED_STATES,
  DIRECTIONS,
  FACTORY_DEFAULTS,
  GRID_SIZE_RANGE,
  MOVE_DISTANCE_RANGE,
  MOVE_HISTORY_LENGTH,
} from './constants.js';

// ─── SAVED DATA CHECKS ───────────────────────────────────────────────────────

// Roll20 keeps whatever was saved, and another Mod or a hand edit can damage
// it, so saved data is checked when it is read.

const isBoolean = (value) => typeof value === 'boolean';
const isCount = (value) => Number.isInteger(value) && value >= 0;
const isText = (value) => typeof value === 'string' && value !== '';
const isWithin = (value, [min, max]) => Number.isFinite(value) && value >= min && value <= max;

const SETTING_CHECKS = {
  gridSize: (value) => isWithin(value, GRID_SIZE_RANGE),
  moveDistance: (value) => isWithin(value, MOVE_DISTANCE_RANGE),
  autoFace: isBoolean,
  humour: isBoolean,
  language: isText,
  profileCreationMode: (value) => ALLOWED_PROFILE_CREATION_MODES.includes(value),
  showReadyMessage: isBoolean,
};

const TOKEN_STATE_CHECKS = {
  currentState: (value) => ALLOWED_STATES.includes(value),
  currentDirection: (value) => DIRECTIONS.includes(value),
  moveHistory: (value) => Array.isArray(value),
  sneakCount: isCount,
  helpCount: isCount,
};

/**
 * Says whether a saved value is a set of named values (not a list or null).
 *
 * @param {*} value Saved value.
 * @returns {boolean} True for a plain object.
 */
export function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Returns saved text, or a fallback when the value saved there is not text.
 *
 * @param {*} value Saved value.
 * @param {*} fallback What to use instead.
 * @returns {*} The text, or the fallback.
 */
export function textOr(value, fallback) {
  return isText(value) ? value : fallback;
}

/**
 * Gives the default to each field of a record that is missing or not usable.
 *
 * @param {object} record Record to repair in place.
 * @param {object} defaults Default of each field.
 * @param {Record<string, function(*): boolean>} checks Whether each field's value is usable.
 * @param {string} [label] What to call a field in the log; left out, nothing is logged.
 * @returns {void}
 */
function repairFields(record, defaults, checks, label) {
  for (const [key, check] of Object.entries(checks)) {
    const value = record[key];
    if (check(value)) continue;
    record[key] = defaults[key];
    if (label && value !== undefined) {
      log(`ADAM: ${label} ${key} = ${JSON.stringify(value)} is not usable; using ${defaults[key]}`);
    }
  }
}

/**
 * Keeps a damaged value under `state.ADAM.damaged` before it is replaced, so
 * that anything in it can still be recovered by hand.
 *
 * @param {string} name Where the value was.
 * @param {*} value Damaged value.
 * @returns {void}
 */
function setAside(name, value) {
  if (value === undefined || value === null) return;
  if (!isRecord(state.ADAM.damaged)) {
    state.ADAM.damaged = {};
  }
  state.ADAM.damaged[name] = value;
  log(`ADAM: the saved ${name} could not be read; the old value is in state.ADAM.damaged`);
}

/**
 * Makes sure a part of ADAM's saved data is a record, setting aside anything
 * else that is there.
 *
 * @param {string} name Key in state.ADAM.
 * @returns {void}
 */
function ensureRecord(name) {
  const value = state.ADAM[name];
  if (isRecord(value)) return;
  setAside(name, value);
  state.ADAM[name] = {};
}

/**
 * Saves a profile or draft, setting aside a damaged one it replaces.
 *
 * @param {string} name Key in state.ADAM.
 * @param {string} id Profile ID.
 * @param {object} value Value to save.
 * @returns {void}
 */
function saveRecord(name, id, value) {
  const records = state.ADAM[name];
  const old = Object.hasOwn(records, id) ? records[id] : null;
  if (!isRecord(old)) {
    setAside(`${name}.${id}`, old);
  }
  records[id] = value;
}

/**
 * Lists the usable records, leaving damaged ones where they are.
 *
 * @param {string} name Key in state.ADAM.
 * @returns {Array<[string, object]>} IDs and records.
 */
function listRecords(name) {
  return Object.entries(state.ADAM[name]).filter(([, record]) => isRecord(record));
}

/**
 * Ensures persisted ADAM state exists and backfills missing or damaged keys
 * with defaults.
 *
 * @returns {void}
 */
export function initializeState() {
  if (!isRecord(state.ADAM)) {
    const old = state.ADAM;
    state.ADAM = {};
    setAside('ADAM', old);
  }
  // A game that already has ADAM settings is an upgrade, not a first install.
  const installed = Boolean(state.ADAM.settings);
  ensureRecord('notices');
  state.ADAM.notices.installed ??= installed;
  for (const name of ['tokenStates', 'profiles', 'tokenProfiles', 'profileDrafts', 'playerStats']) {
    ensureRecord(name);
  }
  for (const name of ['profiles', 'profileDrafts']) {
    const records = state.ADAM[name];
    const skipped = Object.keys(records).filter((id) => !isRecord(records[id]));
    if (skipped.length > 0) {
      log(
        `ADAM: skipped unreadable ${name} ${skipped.join(', ')}; they are left in state.ADAM.${name}`
      );
    }
  }
  getSettings();
}

/**
 * Returns the live settings object from Roll20 state. A setting that is
 * missing or not usable gets its default.
 *
 * @returns {object} ADAM settings.
 */
export function getSettings() {
  ensureRecord('settings');
  repairFields(state.ADAM.settings, FACTORY_DEFAULTS, SETTING_CHECKS, 'the saved setting');
  return state.ADAM.settings;
}

/**
 * Resets all settings to factory defaults.
 * The caller is responsible for notifying the user.
 *
 * @returns {void}
 */
export function resetSettings() {
  state.ADAM.settings = { ...FACTORY_DEFAULTS };
}

// ─── TOKEN STATE ─────────────────────────────────────────────────────────────

/**
 * Returns persisted per-token state, creating a default entry when absent and
 * giving damaged fields their defaults.
 *
 * @param {string} tokenId Roll20 token ID.
 * @returns {object} Token state record.
 */
export function getTokenState(tokenId) {
  const { tokenStates } = state.ADAM;
  if (!isRecord(tokenStates[tokenId])) {
    tokenStates[tokenId] = {};
  }
  const defaults = {
    currentState: 'idle',
    currentDirection: 's',
    moveHistory: [],
    sneakCount: 0,
    helpCount: 0,
  };
  repairFields(tokenStates[tokenId], defaults, TOKEN_STATE_CHECKS);
  return tokenStates[tokenId];
}

/**
 * Merges updates into the persisted token state record.
 *
 * @param {string} tokenId Roll20 token ID.
 * @param {object} updates Partial state to merge.
 * @returns {void}
 */
export function setTokenState(tokenId, updates) {
  const current = getTokenState(tokenId);
  state.ADAM.tokenStates[tokenId] = { ...current, ...updates };
}

/**
 * Appends a direction to the token's move history, capping at MOVE_HISTORY_LENGTH.
 * Also updates currentDirection.
 *
 * @param {string} tokenId Roll20 token ID.
 * @param {string} direction Canonical direction ('n', 'ne', etc.).
 * @returns {string[]} Updated move history array.
 */
export function recordTokenMove(tokenId, direction) {
  const ts = getTokenState(tokenId);
  const history = [...ts.moveHistory, direction];
  if (history.length > MOVE_HISTORY_LENGTH) {
    history.shift();
  }
  setTokenState(tokenId, { moveHistory: history, currentDirection: direction });
  return history;
}

// ─── PROFILE CRUD ─────────────────────────────────────────────────────────────

/**
 * Looks a player's word up in a record, ignoring names such as "constructor"
 * and "__proto__" that every JavaScript object has, and damaged entries.
 *
 * @param {object} record Record to look in.
 * @param {string} key Key to find.
 * @returns {object|null} The record's own entry, or null when it has no usable one.
 */
function ownValue(record, key) {
  return Object.hasOwn(record, key) && isRecord(record[key]) ? record[key] : null;
}

/**
 * Returns a profile by ID, or null when not found.
 *
 * @param {string} profileId Profile ID.
 * @returns {object|null} Profile object or null.
 */
export function getProfile(profileId) {
  return ownValue(state.ADAM.profiles, profileId);
}

/**
 * Returns a summary list of all configured profiles.
 *
 * @returns {Array<{id:string, displayName:string, ownerId:string|null}>} Profile summary list.
 */
export function listProfiles() {
  return listRecords('profiles').map(([id, p]) => ({
    id,
    displayName: textOr(p.displayName, id),
    ownerId: textOr(p.ownerId, null),
  }));
}

/**
 * Saves (creates or replaces) a profile.
 * The caller is responsible for permission checks.
 *
 * @param {string} profileId Profile ID.
 * @param {object} profile Profile data.
 * @returns {void}
 */
export function saveProfile(profileId, profile) {
  saveRecord('profiles', profileId, profile);
}

/**
 * Deletes a profile and removes all token assignments that reference it.
 * The caller is responsible for permission checks.
 *
 * @param {string} profileId Profile ID.
 * @returns {void}
 */
export function deleteProfile(profileId) {
  delete state.ADAM.profiles[profileId];
  for (const tokenId of Object.keys(state.ADAM.tokenProfiles)) {
    if (state.ADAM.tokenProfiles[tokenId] === profileId) {
      delete state.ADAM.tokenProfiles[tokenId];
    }
  }
}

/**
 * Returns true when the profile exists and the player is allowed to modify it.
 *
 * A GM may always modify any profile.
 * A non-GM may only modify profiles that carry their player ID as ownerId.
 *
 * @param {string} profileId Profile ID.
 * @param {string} playerId Roll20 player ID.
 * @param {boolean} isGM Whether the player is a GM.
 * @returns {boolean} True when modification is permitted.
 */
export function canModifyProfile(profileId, playerId, isGM) {
  if (isGM) return true;
  const profile = getProfile(profileId);
  if (!profile) return false;
  return profile.ownerId === playerId;
}

/**
 * Returns true when the profile exists and has no ownerId (is a global/GM profile).
 *
 * @param {string} profileId Profile ID.
 * @returns {boolean} True for global profiles.
 */
export function isGlobalProfile(profileId) {
  const profile = getProfile(profileId);
  return profile != null && !profile.ownerId;
}

// ─── TOKEN ↔ PROFILE ASSIGNMENT ──────────────────────────────────────────────

/**
 * Returns the profile assigned to a token, or null if none.
 *
 * @param {string} tokenId Roll20 token ID.
 * @returns {object|null} Profile object or null.
 */
export function getTokenProfile(tokenId) {
  const profileId = getTokenProfileId(tokenId);
  return profileId ? getProfile(profileId) : null;
}

/**
 * Returns the profile ID assigned to a token, or null.
 *
 * @param {string} tokenId Roll20 token ID.
 * @returns {string|null} Profile ID or null.
 */
export function getTokenProfileId(tokenId) {
  const profileId = state.ADAM.tokenProfiles[tokenId];
  return isText(profileId) ? profileId : null;
}

/**
 * Assigns a profile to a token. Returns false when the profileId does not exist.
 *
 * @param {string} tokenId Roll20 token ID.
 * @param {string} profileId Profile ID to assign.
 * @returns {boolean} True when assignment succeeded.
 */
export function assignTokenProfile(tokenId, profileId) {
  if (!getProfile(profileId)) return false;
  state.ADAM.tokenProfiles[tokenId] = profileId;
  return true;
}

/**
 * Removes the profile assignment from a token.
 *
 * @param {string} tokenId Roll20 token ID.
 * @returns {void}
 */
export function removeTokenProfile(tokenId) {
  delete state.ADAM.tokenProfiles[tokenId];
}

/**
 * Parses a Roll20 controlledby string and returns true when it grants access
 * to the given player ID.
 *
 * @param {string} controlledBy Raw controlledby value from a token or character.
 * @param {string} playerId Roll20 player ID to check.
 * @returns {boolean} True when access is granted.
 */
function isControlledBy(controlledBy, playerId) {
  const value = (controlledBy ?? '').trim();
  if (value === 'all') return true;
  return value
    .split(',')
    .map((s) => s.trim())
    .includes(playerId);
}

/**
 * Returns true when a player controls a given token.
 *
 * Checks in order:
 * 1. The token's own controlledby field.
 * 2. The controlledby field of the character the token represents (if any).
 *
 * This covers the common case where control is granted on the character sheet
 * rather than on the token directly.
 *
 * @param {object} token Roll20 graphic token object.
 * @param {string} playerId Roll20 player ID.
 * @returns {boolean} True when the player controls the token.
 */
export function playerControlsToken(token, playerId) {
  if (isControlledBy(token.get('controlledby'), playerId)) return true;

  const characterId = token.get('represents');
  if (!characterId) return false;

  const character = getObj('character', characterId);
  if (!character) return false;

  return isControlledBy(character.get('controlledby'), playerId);
}

// ─── DRAFT MANAGEMENT ────────────────────────────────────────────────────────

/**
 * Returns a pending profile draft by profile ID, or null when not found.
 *
 * @param {string} profileId Profile ID used as the draft key.
 * @returns {object|null} Draft object or null.
 */
export function getDraft(profileId) {
  return ownValue(state.ADAM.profileDrafts, profileId);
}

/**
 * Persists a profile draft. Overwrites any existing draft for the same profileId.
 *
 * @param {string} profileId Profile ID used as the draft key.
 * @param {object} draft Draft data.
 * @returns {void}
 */
export function saveDraft(profileId, draft) {
  saveRecord('profileDrafts', profileId, draft);
}

/**
 * Deletes a pending draft.
 *
 * @param {string} profileId Profile ID used as the draft key.
 * @returns {void}
 */
export function deleteDraft(profileId) {
  delete state.ADAM.profileDrafts[profileId];
}

/**
 * Returns a summary list of all pending drafts.
 *
 * @returns {Array<{profileId:string, displayName:string, submittedBy:string, submittedAt:string}>}
 */
export function listDrafts() {
  return listRecords('profileDrafts').map(([profileId, d]) => ({
    profileId,
    displayName: textOr(d.displayName, profileId),
    submittedBy: textOr(d.submittedBy, '?'),
    submittedAt: d.submittedAt ?? '',
  }));
}

/**
 * Promotes a draft into the active profiles store and removes the draft entry.
 * Returns the promoted draft object, or null when the draft does not exist.
 *
 * @param {string} profileId Profile ID used as the draft key.
 * @returns {object|null} The approved profile data, or null.
 */
export function approveDraft(profileId) {
  const draft = getDraft(profileId);
  if (!draft) return null;
  const { submittedBy, submittedAt, ...profileData } = draft;
  // Preserve the submitter as ownerId so the player can assign their approved
  // profile without GM intervention in gm-approved mode.
  const approvedProfile = { ...profileData, ownerId: submittedBy };
  saveProfile(profileId, approvedProfile);
  deleteDraft(profileId);
  return approvedProfile;
}

// ─── PLAYER STATS ─────────────────────────────────────────────────────────────

/**
 * Returns persisted per-player stats, creating defaults when absent or damaged.
 *
 * @param {string} playerId Roll20 player ID.
 * @returns {object} Player stats record.
 */
export function getPlayerStats(playerId) {
  const { playerStats } = state.ADAM;
  if (!isRecord(playerStats[playerId])) {
    playerStats[playerId] = {};
  }
  repairFields(playerStats[playerId], { noTokenCount: 0 }, { noTokenCount: isCount });
  return playerStats[playerId];
}

/**
 * Increments and returns the no-token-selected counter for a player.
 *
 * @param {string} playerId Roll20 player ID.
 * @returns {number} Updated count.
 */
export function incrementNoTokenCount(playerId) {
  const stats = getPlayerStats(playerId);
  stats.noTokenCount += 1;
  state.ADAM.playerStats[playerId] = stats;
  return stats.noTokenCount;
}
