/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: ADAM
 * Script: ADAM.js
 * Version: 1.0.0
 * Built: 2026-12-12T13:14:25.460Z
 */
const ADAMMod = (() => {
  'use strict';

  const SCRIPT_NAME = 'ADAM';
  const ADAM_VERSION = '1.0.0';
  const ADAM_LAST_UPDATED = '2026-12-12T13:14:25.460Z';

  // House colours shared by MidNiteShadow7's Mods: the dark-slate layout from
  // GMEyesOnly, with ADAM's own teal as the accent and button colour.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#00c896';
  const COLOR_BUTTON_BG = '#006b4f';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_SUCCESS = '#5fd38d';
  const COLOR_CODE = '#ffd58a';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';

  const COMMAND = '!adam';

  // Handouts.
  const HANDOUT_HELP_NAME = 'ADAM - Help';
  // Journal icon (the handouts' avatar and the chat card icon): the plain
  // 100 px ADAM icon in Roll20's file store.
  const HANDOUT_ICON_PATH = '/images/506991601/5Okp4ynzErAVOyNL9QPlSg/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;
  const AUTHOR_LINKS = {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  };

  const DIRECTIONS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

  const DIRECTION_ALIASES = {
    north: 'n',
    northeast: 'ne',
    east: 'e',
    southeast: 'se',
    south: 's',
    southwest: 'sw',
    west: 'w',
    northwest: 'nw',
  };

  // Grid unit deltas — multiply by pixels-per-move to get pixel offsets.
  const DIRECTION_DELTA = {
    n: { dx: 0, dy: -1 },
    ne: { dx: 1, dy: -1 },
    e: { dx: 1, dy: 0 },
    se: { dx: 1, dy: 1 },
    s: { dx: 0, dy: 1 },
    sw: { dx: -1, dy: 1 },
    w: { dx: -1, dy: 0 },
    nw: { dx: -1, dy: -1 },
  };

  // Token rotation in degrees (0 = north / facing up on the map).
  const DIRECTION_ROTATION = {
    n: 0,
    ne: 45,
    e: 90,
    se: 135,
    s: 180,
    sw: -135,
    w: -90,
    nw: -45,
  };

  // Which animation sprite set to use when facing each direction.
  // Based on tokens supplied with north-facing and south-facing variants.
  const DIRECTION_ANIMATION_SET = {
    n: 'north',
    ne: 'north',
    e: 'south',
    se: 'south',
    s: 'south',
    sw: 'south',
    w: 'south',
    nw: 'north',
  };

  const ALLOWED_STATES = [
    'idle',
    'combat',
    'walk',
    'dash',
    'sneak',
    'rage',
    'spellcasting',
    'help',
  ];

  // Maps action command names to their resolved state values.
  const ACTION_STATE_MAP = {
    help: 'help',
    spellcast: 'spellcasting',
    spellcasting: 'spellcasting',
    'mage-hand': 'spellcasting',
    rage: 'rage',
    dash: 'dash',
    sneak: 'sneak',
    idle: 'idle',
    combat: 'combat',
    walk: 'walk',
  };

  const ALLOWED_PROFILE_CREATION_MODES = ['gm-only', 'gm-approved', 'all-users'];

  // Profile IDs must be alphanumeric, hyphens, and underscores only (max 50 chars).
  const PROFILE_ID_PATTERN = /^[\w-]{1,50}$/;

  const FACTORY_DEFAULTS = {
    gridSize: 70,
    moveDistance: 1,
    autoFace: true,
    humour: true,
    language: 'en-US',
    profileCreationMode: 'gm-only',
    showReadyMessage: false,
  };

  // Lowest and highest grid size (pixels) and move distance (squares) allowed.
  const GRID_SIZE_RANGE = [10, 1000];
  const MOVE_DISTANCE_RANGE = [1, 20];

  const MOVE_HISTORY_LENGTH = 6;

  // Roll20 page width and height are in units of 70 px.
  const PAGE_UNIT_PX = 70;

  const NO_TOKEN_SELECTED_FUNNY_THRESHOLD_1 = 20;
  const NO_TOKEN_SELECTED_FUNNY_THRESHOLD_2 = 100;
  const SNEAK_SPAM_THRESHOLD = 10;
  const HELP_SPAM_THRESHOLD = 3;
  const VERSION_EASTER_EGG_CHANCE = 0.1;

  const CMD_ADAM = /^!adam\b/i;
  const CMD_SIMON = /^!simon\b/i;

  const FLAG_HELP = /--help\b/i;
  const FLAG_VERSION = /--version\b/i;
  const FLAG_CREDITS = /--credits\b/i;
  const FLAG_MOVE = /--move\b/i;
  const FLAG_FACE = /--face\b/i;
  const FLAG_STATE = /--state\b/i;
  const FLAG_ACTION = /--action\b/i;
  const FLAG_MENU = /--menu\b/i;
  const FLAG_CONFIG = /--config\b/i;
  const FLAG_PROFILE = /--profile\b/i;
  const FLAG_INSTALL_MACRO = /--install-macro\b/i;
  const FLAG_SHOW_SETTINGS = /--show-settings\b/i;
  const FLAG_RESET_SETTINGS = /--reset-settings\b/i;

  /**
   * Normalizes a direction input string to a canonical direction key.
   * Accepts short forms ('n', 'nw') and long forms ('north', 'northwest').
   *
   * @param {string} input Raw direction input.
   * @returns {string|null} Canonical direction or null when unrecognized.
   */
  function normalizeDirection(input) {
    if (!input) return null;
    const lower = input.trim().toLowerCase();
    if (DIRECTIONS.includes(lower)) return lower;
    return Object.hasOwn(DIRECTION_ALIASES, lower) ? DIRECTION_ALIASES[lower] : null;
  }

  /**
   * Calculates the pixel offset for one move step in the given direction.
   *
   * @param {string} direction Canonical direction ('n', 'ne', etc.).
   * @param {number} pixelsPerMove Total pixel distance per move.
   * @returns {{dx:number, dy:number}|null} Pixel offset or null for unknown direction.
   */
  function getMovementDelta(direction, pixelsPerMove) {
    const delta = DIRECTION_DELTA[direction];
    if (!delta) return null;
    return {
      dx: delta.dx * pixelsPerMove,
      dy: delta.dy * pixelsPerMove,
    };
  }

  /**
   * Returns the rotation angle in degrees for facing a given direction.
   * 0° is north (up), increasing clockwise.
   *
   * @param {string} direction Canonical direction.
   * @returns {number} Rotation degrees.
   */
  function getRotationForDirection(direction) {
    return DIRECTION_ROTATION[direction] ?? 0;
  }

  /**
   * Returns the animation sprite set name for a direction.
   *
   * @param {string} direction Canonical direction.
   * @returns {string} 'north' or 'south'.
   */
  function getAnimationSetForDirection(direction) {
    return DIRECTION_ANIMATION_SET[direction] ?? 'south';
  }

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
  function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  /**
   * Returns saved text, or a fallback when the value saved there is not text.
   *
   * @param {*} value Saved value.
   * @param {*} fallback What to use instead.
   * @returns {*} The text, or the fallback.
   */
  function textOr(value, fallback) {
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
        log(
          `ADAM: ${label} ${key} = ${JSON.stringify(value)} is not usable; using ${defaults[key]}`
        );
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
  function initializeState() {
    if (!isRecord(state.ADAM)) {
      const old = state.ADAM;
      state.ADAM = {};
      setAside('ADAM', old);
    }
    // A game that already has ADAM settings is an upgrade, not a first install.
    const installed = Boolean(state.ADAM.settings);
    ensureRecord('notices');
    state.ADAM.notices.installed ??= installed;
    for (const name of [
      'tokenStates',
      'profiles',
      'tokenProfiles',
      'profileDrafts',
      'playerStats',
    ]) {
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
  function getSettings() {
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
  function resetSettings() {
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
  function getTokenState(tokenId) {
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
  function setTokenState(tokenId, updates) {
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
  function recordTokenMove(tokenId, direction) {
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
  function getProfile(profileId) {
    return ownValue(state.ADAM.profiles, profileId);
  }

  /**
   * Returns a summary list of all configured profiles.
   *
   * @returns {Array<{id:string, displayName:string, ownerId:string|null}>} Profile summary list.
   */
  function listProfiles() {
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
  function saveProfile(profileId, profile) {
    saveRecord('profiles', profileId, profile);
  }

  /**
   * Deletes a profile and removes all token assignments that reference it.
   * The caller is responsible for permission checks.
   *
   * @param {string} profileId Profile ID.
   * @returns {void}
   */
  function deleteProfile(profileId) {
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
  function canModifyProfile(profileId, playerId, isGM) {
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
  function isGlobalProfile(profileId) {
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
  function getTokenProfile(tokenId) {
    const profileId = getTokenProfileId(tokenId);
    return profileId ? getProfile(profileId) : null;
  }

  /**
   * Returns the profile ID assigned to a token, or null.
   *
   * @param {string} tokenId Roll20 token ID.
   * @returns {string|null} Profile ID or null.
   */
  function getTokenProfileId(tokenId) {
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
  function assignTokenProfile(tokenId, profileId) {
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
  function removeTokenProfile(tokenId) {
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
  function playerControlsToken(token, playerId) {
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
  function getDraft(profileId) {
    return ownValue(state.ADAM.profileDrafts, profileId);
  }

  /**
   * Persists a profile draft. Overwrites any existing draft for the same profileId.
   *
   * @param {string} profileId Profile ID used as the draft key.
   * @param {object} draft Draft data.
   * @returns {void}
   */
  function saveDraft(profileId, draft) {
    saveRecord('profileDrafts', profileId, draft);
  }

  /**
   * Deletes a pending draft.
   *
   * @param {string} profileId Profile ID used as the draft key.
   * @returns {void}
   */
  function deleteDraft(profileId) {
    delete state.ADAM.profileDrafts[profileId];
  }

  /**
   * Returns a summary list of all pending drafts.
   *
   * @returns {Array<{profileId:string, displayName:string, submittedBy:string, submittedAt:string}>}
   */
  function listDrafts() {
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
  function approveDraft(profileId) {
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
  function getPlayerStats(playerId) {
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
  function incrementNoTokenCount(playerId) {
    const stats = getPlayerStats(playerId);
    stats.noTokenCount += 1;
    state.ADAM.playerStats[playerId] = stats;
    return stats.noTokenCount;
  }

  /**
   * Applies a rollable token side based on the configured animation profile,
   * current state and animation set (north/south).
   * Does nothing when the token has no profile or the state is not mapped.
   *
   * @param {string} tokenId Roll20 token ID.
   * @param {object} token Roll20 graphic token object.
   * @param {string} stateName Current token state (e.g. 'idle', 'walk').
   * @param {string} animSet Animation direction set ('north' or 'south').
   * @returns {void}
   */
  function applyAnimationSide(tokenId, token, stateName, animSet) {
    const profile = getTokenProfile(tokenId);
    if (!profile?.states) return;

    const stateMapping = profile.states[stateName];
    if (!stateMapping) return;

    // Profile stores 1-based side numbers; Roll20 currentSide is 0-based.
    const sideNumber = stateMapping[animSet] ?? stateMapping['south'];
    if (!Number.isInteger(sideNumber) || sideNumber < 1) return;

    token.set({ currentSide: sideNumber - 1 });
  }

  /**
   * Clamps a value between a low and a high bound.
   *
   * @param {number} value Value.
   * @param {number} low Lowest value.
   * @param {number} high Highest value.
   * @returns {number} Clamped value.
   */
  function clamp(value, low, high) {
    return Math.min(Math.max(value, low), Math.max(low, high));
  }

  /**
   * Keeps a token's new centre inside its page, so a move never pushes it off
   * the map. Pages are measured in 70 px units.
   *
   * @param {object} token Roll20 graphic token object.
   * @param {{left:number, top:number}} position Proposed centre.
   * @returns {{left:number, top:number}} Position inside the page.
   */
  function keepOnPage(token, position) {
    const page = getObj('page', token.get('_pageid'));
    const pageWidth = Number(page?.get('width')) * PAGE_UNIT_PX;
    const pageHeight = Number(page?.get('height')) * PAGE_UNIT_PX;
    if (!Number.isFinite(pageWidth) || pageWidth <= 0) return position;
    if (!Number.isFinite(pageHeight) || pageHeight <= 0) return position;
    const halfWidth = (Number(token.get('width')) || 0) / 2;
    const halfHeight = (Number(token.get('height')) || 0) / 2;
    return {
      left: clamp(position.left, halfWidth, pageWidth - halfWidth),
      top: clamp(position.top, halfHeight, pageHeight - halfHeight),
    };
  }

  /**
   * Moves a token one step in the given direction.
   * Also updates token rotation (when autoFace is enabled) and animation side.
   *
   * @param {object} token Roll20 graphic token object.
   * @param {string} direction Canonical direction ('n', 'ne', etc.).
   * @returns {{moved:boolean, moveHistory:string[]}} Result object.
   */
  function moveToken(token, direction) {
    const settings = getSettings();
    const pixelsPerMove = settings.gridSize * settings.moveDistance;
    const delta = getMovementDelta(direction, pixelsPerMove);
    if (!delta) return { moved: false, moveHistory: [] };

    token.set(
      keepOnPage(token, {
        left: token.get('left') + delta.dx,
        top: token.get('top') + delta.dy,
      })
    );

    if (settings.autoFace) {
      token.set({ rotation: getRotationForDirection(direction) });
    }

    const tokenId = token.get('_id');
    const moveHistory = recordTokenMove(tokenId, direction);

    const tokenState = getTokenState(tokenId);
    const animSet = getAnimationSetForDirection(direction);
    applyAnimationSide(tokenId, token, tokenState.currentState, animSet);

    return { moved: true, moveHistory };
  }

  /**
   * Sets a token's facing direction by updating its rotation.
   * Also updates the persisted direction and animation side when configured.
   *
   * @param {object} token Roll20 graphic token object.
   * @param {string} direction Canonical direction ('n', 'ne', etc.).
   * @returns {void}
   */
  function faceToken(token, direction) {
    token.set({ rotation: getRotationForDirection(direction) });

    const tokenId = token.get('_id');
    const tokenState = getTokenState(tokenId);
    setTokenState(tokenId, { currentDirection: direction });

    const animSet = getAnimationSetForDirection(direction);
    applyAnimationSide(tokenId, token, tokenState.currentState, animSet);
  }

  /**
   * Updates a token's state and triggers animation side switching if a profile is set.
   * Tracks consecutive sneak/help counts and rage-while-raging for easter eggs.
   *
   * @param {string} tokenId Roll20 token ID.
   * @param {object} token Roll20 graphic token object.
   * @param {string} newState New state name ('idle', 'combat', etc.).
   * @returns {{previousState:string, sneakCount:number, helpCount:number, wasAlreadyRaging:boolean}} Result.
   */
  function updateTokenState(tokenId, token, newState) {
    const current = getTokenState(tokenId);
    const wasAlreadyRaging = current.currentState === 'rage' && newState === 'rage';

    const sneakCount = newState === 'sneak' ? (current.sneakCount || 0) + 1 : 0;
    const helpCount = newState === 'help' ? (current.helpCount || 0) + 1 : 0;

    setTokenState(tokenId, {
      currentState: newState,
      sneakCount,
      helpCount,
    });

    const animSet = getAnimationSetForDirection(current.currentDirection || 's');
    applyAnimationSide(tokenId, token, newState, animSet);

    return {
      previousState: current.currentState,
      sneakCount,
      helpCount,
      wasAlreadyRaging,
    };
  }

  const TRANSLATION$n = {
    titles: {
      error: 'Fout',
      noTokenSelected: 'Geen token gekies nie',
      tokenError: 'Tokenfout',
      missingDirection: 'Rigting ontbreek',
      invalidDirection: 'Ongeldige rigting',
      missingState: 'Toestand ontbreek',
      invalidState: 'Ongeldige toestand',
      missingAction: 'Aksie ontbreek',
      invalidAction: 'Ongeldige aksie',
      accessDenied: 'Toegang geweier',
      invalidValue: 'Ongeldige waarde',
      unknownCommand: 'Onbekende opdrag',
      moveError: 'Skuiffout',
      macroExists: 'Makro bestaan reeds',
      macroInstalled: 'Makro geïnstalleer',
      invalidUsage: 'Ongeldige gebruik',
      profileAssigned: 'Profiel toegewys',
      profileRemoved: 'Profiel verwyder',
      unknownProfile: 'Onbekende profiel',
      configuration: 'Konfigurasie',
      settingsReset: 'Instellings teruggestel',
      scriptReady: 'Mod gereed',
      versionInfo: 'Weergawe-inligting',
      creditsTitle: 'Erkennings',
      adamsMenu: 'A.D.A.M. Beheerpaneel',
      adamsHelp: 'A.D.A.M. Hulp',
      adamsSettings: 'A.D.A.M. Instellings',
      profiles: 'Opgestelde profiele',
      tokenProfile: 'Tokenprofiel',
      success: 'Sukses',
      langSet: 'Taal gestel',
      langInvalid: 'Ongeldige taal',
      profileCreated: 'Profiel geskep',
      profileUpdated: 'Profiel opgedateer',
      profileDeleted: 'Profiel uitgevee',
      profileRenamed: 'Profiel hernoem',
      draftSubmitted: 'Konsep ingedien',
      draftApproved: 'Konsep goedgekeur',
      draftRejected: 'Konsep afgekeur',
      pendingDrafts: 'Hangende profielkonsepte',
      profileCreationMode: 'Profielskeppingsmodus',
      draftNotification: 'Profielkonsep hangende',
      welcome: 'Welkom by A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        "Geen token gekies nie. Kies asseblief eers 'n token en klik dan op 'n rigtingknoppie.",
      noTokenSelectedStill: 'Steeds geen token gekies nie.',
      noTokenSelectedPersistent: "Ek bewonder jou volharding. Kies eers 'n token.",
      tokenNotFound: 'Die gekose token kon nie gevind word nie.',
      missingDirection:
        "Gee asseblief 'n rigting. Voorbeeld: <code>!adam --move n</code><br><em>Rigtings: n, ne, e, se, s, sw, w, nw</em>",
      invalidDirection:
        'Onbekende rigting: <strong>{value}</strong><br><br>Geldig: n, ne, e, se, s, sw, w, nw (of volle name soos north, northeast)',
      missingState: "Gee asseblief 'n toestand.<br>Geldig: {states}",
      invalidState: 'Onbekende toestand: <strong>{value}</strong><br><br>Geldig: {states}',
      missingAction:
        "Gee asseblief 'n aksie. Voorbeelde: help, spellcast, rage, dash, sneak, idle, combat",
      invalidAction: 'Onbekende aksie: <strong>{value}</strong><br><br>Bekende aksies: {actions}',
      accessDeniedConfig: 'Slegs die GM kan die konfigurasie verander.',
      accessDeniedProfileAssign: 'Slegs die GM kan profiele toewys.',
      accessDeniedProfileRemove: 'Slegs die GM kan profiele verwyder.',
      accessDeniedMacro: 'Slegs die GM kan makro’s installeer.',
      accessDeniedReset: 'Slegs die GM kan die instellings terugstel.',
      unknownCommand:
        "Onbekende opdrag. Probeer <code>!adam --help</code> vir 'n lys van beskikbare opdragte.",
      moveFailed: 'Die skuif het misluk.',
      gridSizeInvalid: "Roostergrootte moet 'n heelgetal tussen 10 en 1000 (pixels) wees.",
      moveDistanceInvalid: "Skuifafstand moet 'n heelgetal tussen 1 en 20 (blokkies) wees.",
      autoFaceInvalid: 'Die waarde vir outomaties draai moet on of off wees.',
      humourInvalid: 'Die waarde vir humor moet on of off wees.',
      langInvalid: 'Ongeldige taal. Ondersteun: {locales}',
      profileUsage:
        'Gebruik: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Gebruik: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Profiel <strong>{id}</strong> bestaan nie. Gebruik <code>!adam --profile list</code> om die beskikbare profiele te sien.',
      profileUnknownSub:
        'Onbekende profiel-subopdrag: <strong>{sub}</strong><br><br>Geldig: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Ongeldige profiel-ID: <strong>{id}</strong>. Gebruik slegs letters, syfers, koppeltekens en onderstrepe (hoogstens 50 karakters).',
      profileAlreadyExists:
        'Profiel <strong>{id}</strong> bestaan reeds. Gebruik <code>!adam --profile edit-side</code> om dit te wysig, of vee dit eers uit.',
      profileNotFound: 'Profiel <strong>{id}</strong> nie gevind nie.',
      profileCreateUsage:
        'Gebruik: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Gebruik: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Gebruik: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Gebruik: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Gebruik: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Gebruik: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Geen hangende konsep vir <strong>{id}</strong> gevind nie. Dien een in met <code>!adam --profile draft</code>.',
      profileGmOnly: 'Slegs die GM kan profiele skep.',
      profileEditGmOnly: 'Slegs die GM kan hierdie profiel wysig.',
      profileDeleteGmOnly: 'Slegs die GM kan hierdie profiel uitvee.',
      profileGlobalReadOnly:
        "Profiel <strong>{id}</strong> is 'n globale profiel en kan slegs deur die GM gewysig word.",
      profileNotOwned:
        'Profiel <strong>{id}</strong> behoort nie aan jou nie en jy kan dit nie wysig nie.',
      profileModeRequiresDraft:
        "Om profiele te skep, is GM-goedkeuring in hierdie spel nodig. Gebruik <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> om 'n konsep in te dien.",
      profileAssignNoControl: 'Jy kan persoonlike profiele net aan tokens toewys wat jy beheer.',
      profileAssignNotOwned:
        "Jy kan net jou eie profiele aan tokens toewys wat jy beheer. Profiel <strong>{id}</strong> behoort aan 'n ander speler.",
      profileCreationModeInvalid:
        'Ongeldige profielskeppingsmodus. Geldig: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Slegs die GM kan hangende konsepte hersien.',
      profileApproveGmOnly: 'Slegs die GM kan profielkonsepte goedkeur.',
      profileRejectGmOnly: 'Slegs die GM kan profielkonsepte afkeur.',
      invalidAnimSet: 'Die animasiestel moet north of south wees.',
      invalidSideNumber: "Die kantnommer moet 'n positiewe heelgetal wees (1 of groter).",
      noDrafts: 'Geen hangende profielkonsepte nie.',
      profileDraftConflict:
        "'n Hangende konsep vir <strong>{id}</strong> bestaan reeds en behoort aan 'n ander speler.",
      profileDraftNotGmApproved:
        'Konsepte kan slegs ingedien word wanneer die profielskeppingsmodus <code>gm-approved</code> is.',
      profileApproveConflict:
        "'n Aktiewe profiel genaamd <strong>{id}</strong> bestaan reeds. Vee dit eers uit voordat jy hierdie konsep goedkeur.",
      macroExists: "'n Makro genaamd '<strong>{name}</strong>' bestaan reeds.",
      showReadyMessageInvalid: 'Die waarde vir die gereed-boodskap moet on of off wees.',
      simonUnknown:
        'Simon weet nie hoe om dit te doen nie: <em>{command}</em><br><br>Probeer: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> kyk nou na <strong>{direction}</strong>.',
      stateSet: '<strong>{token}</strong> se toestand is op <strong>{state}</strong> gestel.',
      actionSet:
        '<strong>{token}</strong> aksie: <strong>{action}</strong> → toestand: <strong>{state}</strong>.',
      profileAssigned: 'Profiel <strong>{id}</strong> is aan <strong>{token}</strong> toegewys.',
      profileRemoved: 'Profiel van <strong>{token}</strong> verwyder.',
      profileCreated: 'Profiel <strong>{id}</strong> geskep.',
      profileSideSet: 'Profiel <strong>{id}</strong>: {state}/{animSet} → kant {number}.',
      profileRenamed: 'Profiel <strong>{id}</strong> hernoem na <strong>{name}</strong>.',
      profileDeleted: 'Profiel <strong>{id}</strong> is uitgevee.',
      profileDraftSubmitted:
        'Konsep vir profiel <strong>{id}</strong> is vir GM-goedkeuring ingedien.',
      profileDraftApproved:
        'Profielkonsep <strong>{id}</strong> is goedgekeur en by die aktiewe profiele gevoeg.',
      profileDraftRejected: 'Profielkonsep <strong>{id}</strong> is afgekeur.',
      macroInstalled:
        "Globale makro '<strong>{name}</strong>' is geskep en is vir alle spelers sigbaar.",
      configUpdated: 'Instellings opgedateer.',
      settingsReset: '<strong>Instellings is na die fabrieksinstellings teruggestel.</strong>',
      langSet: 'Taal op {locale} gestel.',
    },
    settings: {
      gridSize: 'Roostergrootte',
      gridSizeDesc: '{size}px per blokkie',
      moveDistance: 'Skuifafstand',
      moveDistanceDesc: '{squares} blokkie(s) — {pixels}px per skuif',
      autoFace: 'Draai outomaties by beweging',
      humour: 'Humor (paaseiers)',
      language: 'Taal',
      profileCreationMode: 'Profielskeppingsmodus',
      on: 'Aan',
      off: 'Af',
      showReadyMessage: {
        label: 'Wys die gereed-boodskap by laai',
        desc: "Fluister die GM 'n kort kaart met Kieslys-, Hulp- en Instellings-knoppies elke keer as die API-sandbak begin.",
      },
      moreInHelp: 'Die Hulp-uitdeelstuk lys elke opdrag en instelling.',
    },
    profiles: {
      none: 'Geen geanimeerde tokenprofiele is opgestel nie.',
      noProfile: 'Die gekose token het geen profiel nie.',
      id: 'Profiel-ID',
      displayName: 'Vertoonnaam',
      mappedStates: 'Gekoppelde toestande',
      noneValue: '(geen)',
      personal: 'persoonlik',
      owner: 'Eienaar',
      submittedBy: 'ingedien deur',
      approveHint:
        'Gebruik !adam --profile approve &lt;id&gt; om goed te keur, of reject &lt;id&gt; om af te keur.',
    },
    menu: {
      title: 'A.D.A.M. Beheerpaneel',
      movement: 'Beweging',
      facing: 'Kykrigting',
      state: 'Toestand',
      stateLabel: 'Toestand',
      facingLabel: 'Kykrigting',
      profileLabel: 'Profiel',
      noProfile: 'Geen profiel',
      help: 'Hulp',
      config: 'Instellings',
      states: {
        idle: 'Rus',
        combat: 'Geveg',
        walk: 'Loop',
        dash: 'Hardloop',
        sneak: 'Sluip',
        rage: 'Raserny',
        spellcasting: 'Toor',
        help: 'Help',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Weergawe',
      updatedLabel: 'Opgedateer',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Aangedryf deur SIMON.<br>Beslis nie Simon genoem nie.',
      ready: 'MOD GEREED',
    },
    buttons: {
      menu: 'Kieslys',
      help: 'Hulp',
      settings: 'Instellings',
      hideReady: 'Versteek by laai',
      installMacro: 'Installeer makro',
      helpHandout: 'Maak die Hulp-uitdeelstuk oop',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> is gereed.',
      hint: 'Skakel "{setting}" in Instellings aan om elke keer as die API-sandbak begin \'n kort gereed-kaart te sien.',
    },
    welcome: {
      body: "<strong>A.D.A.M. {version}</strong> is gereed. Kies 'n token en maak die kieslys oop om dit te skuif, te draai en te animeer, of installeer die ADAM-Menu-makro vir jou spelers.",
    },
    handout: {
      intro:
        'A.D.A.M. skuif, draai en animeer tokens met kletsopdragte, die beheerpaneel-kieslys of knoppies in jou eie joernaalinskrywings.',
      commands: {
        heading: 'Opdragte',
        note: 'Tik die opdragte presies soos hulle hier staan: hul woorde bly in elke taal Engels.',
        colCommand: 'Opdrag',
        colDescription: 'Wat dit doen',
      },
      settings: {
        heading: 'Instellings',
        body: 'Slegs die GM kan instellings verander. Die meeste kan ook in die Mod se One-Click-opsies gestel word.',
        colSetting: 'Instelling',
        colCommand: 'Opdrag',
        colDefault: 'Verstek',
      },
      languages: {
        heading: 'Tale',
        body: 'Kies die taal met !adam --config language <kode>.',
        switch: "Klik op 'n kode om na daardie taal oor te skakel.",
        colCode: 'Kode',
        colName: 'Taal',
        colNative: 'Eie naam',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Onbekende token',
    },
    reference: {
      movement: {
        title: 'Beweging',
        note: 'Rigtings: {directions} (of volle name: north, northeast, ens.)',
        move: 'Skuif die gekose token een blokkie.',
      },
      facing: {
        title: 'Kykrigting',
        face: 'Draai die token sonder om dit te skuif.',
      },
      state: {
        title: 'Toestand',
        note: 'Toestande: {states}',
        state: 'Stel die token se bewegings- of aksietoestand.',
        action: "'n Ander naam vir <code>--state</code>. Aanvaar ook spellcast en mage-hand.",
      },
      menu: {
        title: 'Kieslys',
        menu: 'Maak die A.D.A.M.-beheerpaneel vir die gekose token oop.',
      },
      config: {
        title: 'Instellings (GM)',
        show: 'Wys die huidige instellings.',
        gridSize: 'Pixels per roosterblokkie (verstek: 70).',
        moveDistance: 'Blokkies per skuif (verstek: 1).',
        autoFace: 'Draai die token wanneer dit beweeg (verstek: on).',
        humour: 'Paaseier-antwoorde (verstek: on).',
        language: 'Taal van die boodskappe (byvoorbeeld fr, de, ja).',
        profileCreationMode: 'Wie profiele kan skep: gm-only (verstek), gm-approved of all-users.',
        reset: 'Stel elke instelling terug na sy verstekwaarde.',
      },
      profiles: {
        title: 'Geanimeerde tokenprofiele',
        note: "'n Profiel koppel 'n token se toestand en kykrigting aan die kante van 'n token uit 'n rollable table.",
        list: 'Lys al die profiele.',
        show: 'Wys die profiel van die gekose token.',
        create: "Skep 'n nuwe, leë profiel.",
        editSide: "Kies die kant wat vir 'n toestand en kykrigting gewys word.",
        rename: "Hernoem 'n profiel.",
        delete: "Vee 'n profiel uit.",
        assign: "Gee die gekose token 'n profiel.",
        remove: 'Haal die profiel van die gekose token af.',
      },
      drafts: {
        title: 'Konsepte vir GM-goedkeuring',
        draft: "Stuur 'n profielkonsep vir die GM om te hersien.",
        draftSide: "Kies in 'n konsep die kant wat vir 'n toestand en kykrigting gewys word.",
        review: 'Lys die konsepte wat op hersiening wag (slegs GM).',
        approve: "Keur 'n konsep goed (slegs GM).",
        reject: "Keur 'n konsep af (slegs GM).",
      },
      info: {
        title: 'Inligting',
        version: 'Wys die weergawe.',
        credits: 'Wys die erkennings.',
        help: 'Wys hierdie hulp.',
        installMacro: 'Installeer die ADAM-Menu-makro (slegs GM).',
      },
      simon: {
        title: 'Paaseier-alias',
        move: 'Dieselfde as <code>{command} --move</code>.',
        state: 'Dieselfde as <code>{command} --state</code>.',
        face: 'Dieselfde as <code>{command} --face</code>.',
        action: 'Dieselfde as <code>{command} --action</code>.',
      },
      journal: {
        title: 'Knoppiepanele in die joernaal',
        note: 'Sit knoppies in jou eie joernaalinskrywings om knoppiepanele te maak. Byvoorbeeld:',
        moveN: 'Skuif noord.',
        moveNw: 'Skuif noordwes.',
        menu: 'Maak die beheerpaneel oop.',
      },
    },
  };

  const TRANSLATION$m = {
    titles: {
      error: 'Error',
      noTokenSelected: 'Cap fitxa seleccionada',
      tokenError: 'Error de fitxa',
      missingDirection: 'Falta la direcció',
      invalidDirection: 'Direcció no vàlida',
      missingState: "Falta l'estat",
      invalidState: 'Estat no vàlid',
      missingAction: "Falta l'acció",
      invalidAction: 'Acció no vàlida',
      accessDenied: 'Accés denegat',
      invalidValue: 'Valor no vàlid',
      unknownCommand: 'Ordre desconeguda',
      moveError: 'Error de moviment',
      macroExists: 'La macro ja existeix',
      macroInstalled: 'Macro instal·lada',
      invalidUsage: 'Ús no vàlid',
      profileAssigned: 'Perfil assignat',
      profileRemoved: 'Perfil eliminat',
      unknownProfile: 'Perfil desconegut',
      configuration: 'Configuració',
      settingsReset: 'Configuració restablerta',
      scriptReady: 'Mod a punt',
      versionInfo: 'Informació de la versió',
      creditsTitle: 'Crèdits',
      adamsMenu: 'A.D.A.M. Tauler de control',
      adamsHelp: 'A.D.A.M. Ajuda',
      adamsSettings: 'A.D.A.M. Configuració',
      profiles: 'Perfils configurats',
      tokenProfile: 'Perfil de la fitxa',
      success: 'Fet',
      langSet: 'Idioma establert',
      langInvalid: 'Idioma no vàlid',
      profileCreated: 'Perfil creat',
      profileUpdated: 'Perfil actualitzat',
      profileDeleted: 'Perfil suprimit',
      profileRenamed: 'Perfil reanomenat',
      draftSubmitted: 'Esborrany enviat',
      draftApproved: 'Esborrany aprovat',
      draftRejected: 'Esborrany rebutjat',
      pendingDrafts: 'Esborranys de perfil pendents',
      profileCreationMode: 'Mode de creació de perfils',
      draftNotification: 'Esborrany de perfil pendent',
      welcome: 'Us donem la benvinguda a A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'No hi ha cap fitxa seleccionada. Selecciona primer una fitxa i després fes clic en un botó de direcció.',
      noTokenSelectedStill: 'Encara no hi ha cap fitxa seleccionada.',
      noTokenSelectedPersistent: 'Admiro la teva perseverança. Selecciona primer una fitxa.',
      tokenNotFound: "No s'ha trobat la fitxa seleccionada.",
      missingDirection:
        'Indica una direcció. Exemple: <code>!adam --move n</code><br><em>Direccions: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Direcció desconeguda: <strong>{value}</strong><br><br>Vàlides: n, ne, e, se, s, sw, w, nw (o noms complets com north, northeast)',
      missingState: 'Indica un estat.<br>Vàlids: {states}',
      invalidState: 'Estat desconegut: <strong>{value}</strong><br><br>Vàlids: {states}',
      missingAction: 'Indica una acció. Exemples: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Acció desconeguda: <strong>{value}</strong><br><br>Accions conegudes: {actions}',
      accessDeniedConfig: 'Només el DJ pot canviar la configuració.',
      accessDeniedProfileAssign: 'Només el DJ pot assignar perfils.',
      accessDeniedProfileRemove: 'Només el DJ pot eliminar perfils.',
      accessDeniedMacro: 'Només el DJ pot instal·lar macros.',
      accessDeniedReset: 'Només el DJ pot restablir la configuració.',
      unknownCommand:
        "Ordre desconeguda. Prova <code>!adam --help</code> per veure una llista d'ordres disponibles.",
      moveFailed: 'El moviment ha fallat.',
      gridSizeInvalid: 'La mida de la graella ha de ser un nombre enter entre 10 i 1000 (píxels).',
      moveDistanceInvalid:
        'La distància de moviment ha de ser un nombre enter entre 1 i 20 (caselles).',
      autoFaceInvalid: "El valor de l'orientació automàtica ha de ser on o off.",
      humourInvalid: "El valor de l'humor ha de ser on o off.",
      langInvalid: 'Idioma no vàlid. Admesos: {locales}',
      profileUsage:
        'Ús: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Ús: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'El perfil <strong>{id}</strong> no existeix. Fes servir <code>!adam --profile list</code> per veure els perfils disponibles.',
      profileUnknownSub:
        'Subordre de perfil desconeguda: <strong>{sub}</strong><br><br>Vàlides: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Identificador de perfil no vàlid: <strong>{id}</strong>. Fes servir només lletres, números, guions i guions baixos (màxim 50 caràcters).',
      profileAlreadyExists:
        'El perfil <strong>{id}</strong> ja existeix. Fes servir <code>!adam --profile edit-side</code> per modificar-lo, o suprimeix-lo primer.',
      profileNotFound: "No s'ha trobat el perfil <strong>{id}</strong>.",
      profileCreateUsage:
        'Ús: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Ús: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Ús: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Ús: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Ús: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Ús: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        "No s'ha trobat cap esborrany pendent per a <strong>{id}</strong>. Envia'n un amb <code>!adam --profile draft</code>.",
      profileGmOnly: 'Només el DJ pot crear perfils.',
      profileEditGmOnly: 'Només el DJ pot modificar aquest perfil.',
      profileDeleteGmOnly: 'Només el DJ pot suprimir aquest perfil.',
      profileGlobalReadOnly:
        'El perfil <strong>{id}</strong> és un perfil global i només el pot modificar el DJ.',
      profileNotOwned: 'El perfil <strong>{id}</strong> no és teu i no el pots modificar.',
      profileModeRequiresDraft:
        "En aquesta partida, crear perfils requereix l'aprovació del DJ. Fes servir <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> per enviar un esborrany.",
      profileAssignNoControl: 'Només pots assignar perfils personals a fitxes que controles.',
      profileAssignNotOwned:
        'Només pots assignar els teus propis perfils a fitxes que controles. El perfil <strong>{id}</strong> pertany a un altre jugador.',
      profileCreationModeInvalid:
        'Mode de creació de perfils no vàlid. Vàlids: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Només el DJ pot revisar els esborranys pendents.',
      profileApproveGmOnly: 'Només el DJ pot aprovar esborranys de perfil.',
      profileRejectGmOnly: 'Només el DJ pot rebutjar esborranys de perfil.',
      invalidAnimSet: "El conjunt d'animació ha de ser north o south.",
      invalidSideNumber: 'El número de cara ha de ser un enter positiu (1 o més).',
      noDrafts: 'No hi ha cap esborrany de perfil pendent.',
      profileDraftConflict:
        'Ja existeix un esborrany pendent per a <strong>{id}</strong> i pertany a un altre jugador.',
      profileDraftNotGmApproved:
        'Només es poden enviar esborranys quan el mode de creació de perfils és <code>gm-approved</code>.',
      profileApproveConflict:
        "Ja existeix un perfil actiu anomenat <strong>{id}</strong>. Suprimeix-lo abans d'aprovar aquest esborrany.",
      macroExists: 'Ja existeix una macro anomenada «<strong>{name}</strong>».',
      showReadyMessageInvalid: 'El valor del missatge «a punt» ha de ser on o off.',
      simonUnknown:
        'Simon no sap com fer això: <em>{command}</em><br><br>Prova: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> ara mira cap a <strong>{direction}</strong>.',
      stateSet: "L'estat de <strong>{token}</strong> ara és <strong>{state}</strong>.",
      actionSet:
        '<strong>{token}</strong> acció: <strong>{action}</strong> → estat: <strong>{state}</strong>.',
      profileAssigned: 'Perfil <strong>{id}</strong> assignat a <strong>{token}</strong>.',
      profileRemoved: "S'ha eliminat el perfil de <strong>{token}</strong>.",
      profileCreated: "S'ha creat el perfil <strong>{id}</strong>.",
      profileSideSet: 'Perfil <strong>{id}</strong>: {state}/{animSet} → cara {number}.',
      profileRenamed: 'Perfil <strong>{id}</strong> reanomenat a <strong>{name}</strong>.',
      profileDeleted: "S'ha suprimit el perfil <strong>{id}</strong>.",
      profileDraftSubmitted:
        "S'ha enviat l'esborrany del perfil <strong>{id}</strong> perquè l'aprovi el DJ.",
      profileDraftApproved:
        "S'ha aprovat l'esborrany de perfil <strong>{id}</strong> i s'ha afegit als perfils actius.",
      profileDraftRejected: "S'ha rebutjat l'esborrany de perfil <strong>{id}</strong>.",
      macroInstalled:
        "S'ha creat la macro global «<strong>{name}</strong>» i és visible per a tots els jugadors.",
      configUpdated: "S'ha actualitzat la configuració.",
      settingsReset: "<strong>S'ha restablert la configuració als valors de fàbrica.</strong>",
      langSet: "S'ha establert l'idioma a {locale}.",
    },
    settings: {
      gridSize: 'Mida de la graella',
      gridSizeDesc: '{size}px per casella',
      moveDistance: 'Distància de moviment',
      moveDistanceDesc: '{squares} casella(es) — {pixels}px per moviment',
      autoFace: 'Orientació automàtica en moure',
      humour: 'Humor (ous de Pasqua)',
      language: 'Idioma',
      profileCreationMode: 'Mode de creació de perfils',
      on: 'Activat',
      off: 'Desactivat',
      showReadyMessage: {
        label: 'Mostra el missatge «a punt» en carregar',
        desc: "Xiuxiueja al DJ una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s'inicia el sandbox de l'API.",
      },
      moreInHelp: "El document d'Ajuda recull totes les ordres i opcions de configuració.",
    },
    profiles: {
      none: 'No hi ha cap perfil de fitxa animada configurat.',
      noProfile: 'La fitxa seleccionada no té cap perfil assignat.',
      id: 'ID del perfil',
      displayName: 'Nom visible',
      mappedStates: 'Estats assignats',
      noneValue: '(cap)',
      personal: 'personal',
      owner: 'Propietari',
      submittedBy: 'enviat per',
      approveHint:
        'Fes servir !adam --profile approve &lt;id&gt; per aprovar-lo o reject &lt;id&gt; per rebutjar-lo.',
    },
    menu: {
      title: 'A.D.A.M. Tauler de control',
      movement: 'Moviment',
      facing: 'Orientació',
      state: 'Estat',
      stateLabel: 'Estat',
      facingLabel: 'Orientació',
      profileLabel: 'Perfil',
      noProfile: 'Sense perfil',
      help: 'Ajuda',
      config: 'Configuració',
      states: {
        idle: 'En repòs',
        combat: 'Combat',
        walk: 'Caminar',
        dash: 'Córrer',
        sneak: 'Sigil',
        rage: 'Fúria',
        spellcasting: 'Conjurar',
        help: 'Ajudar',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Versió',
      updatedLabel: 'Actualitzat',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Funciona amb SIMON.<br>Segur que no es diu Simon.',
      ready: 'MOD A PUNT',
    },
    buttons: {
      menu: 'Menú',
      help: 'Ajuda',
      settings: 'Configuració',
      hideReady: 'Amaga en carregar',
      installMacro: 'Instal·la la macro',
      helpHandout: "Obre el document d'Ajuda",
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> està a punt.',
      hint: "Per veure una targeta breu cada vegada que s'inicia el sandbox de l'API, activa «{setting}» a Configuració.",
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> està a punt. Selecciona una fitxa i obre el menú per moure-la, orientar-la i animar-la, o instal·la la macro ADAM-Menu per als teus jugadors.',
    },
    handout: {
      intro:
        'A.D.A.M. mou, gira i anima fitxes amb ordres de xat, el menú del tauler de control o botons a les teves pròpies entrades del diari.',
      commands: {
        heading: 'Ordres',
        note: 'Escriu les ordres exactament com es mostren: les seves paraules són en anglès en tots els idiomes.',
        colCommand: 'Ordre',
        colDescription: 'Què fa',
      },
      settings: {
        heading: 'Configuració',
        body: 'Només el DJ pot canviar la configuració. La majoria també es poden definir a les opcions One-Click del Mod.',
        colSetting: 'Opció',
        colCommand: 'Ordre',
        colDefault: 'Per defecte',
      },
      languages: {
        heading: 'Idiomes',
        body: "Tria l'idioma amb !adam --config language <codi>.",
        switch: 'Fes clic en un codi per canviar a aquest idioma.',
        colCode: 'Codi',
        colName: 'Idioma',
        colNative: 'Nom original',
      },
    },
    names: {
      token: 'Fitxa',
      unknownToken: 'Fitxa desconeguda',
    },
    reference: {
      movement: {
        title: 'Moviment',
        note: 'Direccions: {directions} (o noms complets: north, northeast, etc.)',
        move: 'Mou la fitxa seleccionada una casella.',
      },
      facing: {
        title: 'Orientació',
        face: 'Gira la fitxa sense moure-la.',
      },
      state: {
        title: 'Estat',
        note: 'Estats: {states}',
        state: "Estableix l'estat de moviment o d'acció de la fitxa.",
        action: 'Un altre nom per a <code>--state</code>. També accepta spellcast i mage-hand.',
      },
      menu: {
        title: 'Menú',
        menu: "Obre el tauler de control d'A.D.A.M. per a la fitxa seleccionada.",
      },
      config: {
        title: 'Configuració (DJ)',
        show: 'Mostra la configuració actual.',
        gridSize: 'Píxels per casella de la graella (per defecte: 70).',
        moveDistance: 'Caselles per moviment (per defecte: 1).',
        autoFace: 'Gira la fitxa quan es mou (per defecte: on).',
        humour: 'Respostes amb ous de Pasqua (per defecte: on).',
        language: 'Idioma dels missatges (per exemple fr, de, ja).',
        profileCreationMode:
          'Qui pot crear perfils: gm-only (per defecte), gm-approved o all-users.',
        reset: 'Torna totes les opcions als valors per defecte.',
      },
      profiles: {
        title: 'Perfils de fitxa animada',
        note: "Un perfil vincula l'estat i l'orientació d'una fitxa a les cares d'una fitxa de taula aleatòria (rollable table).",
        list: 'Mostra tots els perfils.',
        show: 'Mostra el perfil de la fitxa seleccionada.',
        create: 'Crea un perfil nou i buit.',
        editSide: 'Tria la cara que es mostra per a un estat i una orientació.',
        rename: "Canvia el nom d'un perfil.",
        delete: 'Suprimeix un perfil.',
        assign: 'Assigna un perfil a la fitxa seleccionada.',
        remove: 'Treu el perfil de la fitxa seleccionada.',
      },
      drafts: {
        title: "Esborranys per a l'aprovació del DJ",
        draft: 'Envia un esborrany de perfil perquè el revisi el DJ.',
        draftSide: 'Tria la cara que es mostra per a un estat i una orientació en un esborrany.',
        review: 'Mostra els esborranys pendents de revisió (només DJ).',
        approve: 'Aprova un esborrany (només DJ).',
        reject: 'Rebutja un esborrany (només DJ).',
      },
      info: {
        title: 'Informació',
        version: 'Mostra la versió.',
        credits: 'Mostra els crèdits.',
        help: 'Mostra aquesta ajuda.',
        installMacro: 'Instal·la la macro ADAM-Menu (només DJ).',
      },
      simon: {
        title: "Àlies d'ou de Pasqua",
        move: 'El mateix que <code>{command} --move</code>.',
        state: 'El mateix que <code>{command} --state</code>.',
        face: 'El mateix que <code>{command} --face</code>.',
        action: 'El mateix que <code>{command} --action</code>.',
      },
      journal: {
        title: 'Panells de botons al diari',
        note: 'Posa botons a les teves pròpies entrades del diari per fer panells de botons. Per exemple:',
        moveN: 'Mou cap al nord.',
        moveNw: 'Mou cap al nord-oest.',
        menu: 'Obre el tauler de control.',
      },
    },
  };

  const TRANSLATION$l = {
    titles: {
      error: '錯誤',
      noTokenSelected: '未選取指示物',
      tokenError: '指示物錯誤',
      missingDirection: '缺少方向',
      invalidDirection: '無效的方向',
      missingState: '缺少狀態',
      invalidState: '無效的狀態',
      missingAction: '缺少動作',
      invalidAction: '無效的動作',
      accessDenied: '權限不足',
      invalidValue: '無效的值',
      unknownCommand: '未知的指令',
      moveError: '移動錯誤',
      macroExists: '巨集已存在',
      macroInstalled: '巨集已安裝',
      invalidUsage: '用法錯誤',
      profileAssigned: '已指派設定檔',
      profileRemoved: '已移除設定檔',
      unknownProfile: '未知的設定檔',
      configuration: '設定',
      settingsReset: '重設設定',
      scriptReady: '模組已就緒',
      versionInfo: '版本資訊',
      creditsTitle: '製作人員',
      adamsMenu: 'A.D.A.M. 控制面板',
      adamsHelp: 'A.D.A.M. 說明',
      adamsSettings: 'A.D.A.M. 設定',
      profiles: '已建立的設定檔',
      tokenProfile: '指示物設定檔',
      success: '完成',
      langSet: '已設定語言',
      langInvalid: '無效的語言',
      profileCreated: '已建立設定檔',
      profileUpdated: '已更新設定檔',
      profileDeleted: '已刪除設定檔',
      profileRenamed: '已重新命名設定檔',
      draftSubmitted: '已提交草稿',
      draftApproved: '已核准草稿',
      draftRejected: '已退回草稿',
      pendingDrafts: '待審核的設定檔草稿',
      profileCreationMode: '設定檔建立模式',
      draftNotification: '設定檔草稿待審核',
      welcome: '歡迎使用 A.D.A.M.',
    },
    errors: {
      noTokenSelected: '未選取指示物。請先選取一個指示物，再點選方向按鈕。',
      noTokenSelectedStill: '還是沒有選取指示物。',
      noTokenSelectedPersistent: '真佩服你的毅力。請先選取一個指示物。',
      tokenNotFound: '找不到所選的指示物。',
      missingDirection:
        '請指定方向。範例：<code>!adam --move n</code><br><em>方向：n、ne、e、se、s、sw、w、nw</em>',
      invalidDirection:
        '未知的方向：<strong>{value}</strong><br><br>有效值：n、ne、e、se、s、sw、w、nw（或完整名稱，例如 north、northeast）',
      missingState: '請指定狀態。<br>有效值：{states}',
      invalidState: '未知的狀態：<strong>{value}</strong><br><br>有效值：{states}',
      missingAction: '請指定動作。範例：help、spellcast、rage、dash、sneak、idle、combat',
      invalidAction: '未知的動作：<strong>{value}</strong><br><br>可用的動作：{actions}',
      accessDeniedConfig: '只有 GM 可以變更設定。',
      accessDeniedProfileAssign: '只有 GM 可以指派設定檔。',
      accessDeniedProfileRemove: '只有 GM 可以移除設定檔。',
      accessDeniedMacro: '只有 GM 可以安裝巨集。',
      accessDeniedReset: '只有 GM 可以重設設定。',
      unknownCommand: '未知的指令。請輸入 <code>!adam --help</code> 查看可用的指令。',
      moveFailed: '移動失敗。',
      gridSizeInvalid: '網格大小必須是 10 到 1000 之間的整數（像素）。',
      moveDistanceInvalid: '移動距離必須是 1 到 20 之間的整數（格）。',
      autoFaceInvalid: '移動時自動轉向的值必須是 on 或 off。',
      humourInvalid: '幽默的值必須是 on 或 off。',
      langInvalid: '無效的語言。支援的語言：{locales}',
      profileUsage:
        '用法：<code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: '用法：<code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        '設定檔 <strong>{id}</strong> 不存在。請使用 <code>!adam --profile list</code> 查看可用的設定檔。',
      profileUnknownSub:
        '未知的設定檔子指令：<strong>{sub}</strong><br><br>有效值：list、show、create、edit-side、rename、delete、assign、remove、draft、draft-side、review、approve、reject',
      profileIdInvalid:
        '無效的設定檔 ID：<strong>{id}</strong>。只能使用英文字母、數字、連字號和底線（最多 50 個字元）。',
      profileAlreadyExists:
        '設定檔 <strong>{id}</strong> 已存在。請使用 <code>!adam --profile edit-side</code> 修改，或先將其刪除。',
      profileNotFound: '找不到設定檔 <strong>{id}</strong>。',
      profileCreateUsage:
        '用法：<code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        '用法：<code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        '用法：<code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: '用法：<code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        '用法：<code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        '用法：<code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        '找不到 <strong>{id}</strong> 的待審核草稿。請使用 <code>!adam --profile draft</code> 提交草稿。',
      profileGmOnly: '只有 GM 可以建立設定檔。',
      profileEditGmOnly: '只有 GM 可以修改此設定檔。',
      profileDeleteGmOnly: '只有 GM 可以刪除此設定檔。',
      profileGlobalReadOnly: '設定檔 <strong>{id}</strong> 是共用設定檔，只有 GM 可以修改。',
      profileNotOwned: '設定檔 <strong>{id}</strong> 不屬於你，因此無法修改。',
      profileModeRequiresDraft:
        '在此遊戲中，建立設定檔需要 GM 核准。請使用 <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> 提交草稿。',
      profileAssignNoControl: '你只能將個人設定檔指派給你控制的指示物。',
      profileAssignNotOwned:
        '你只能將自己的設定檔指派給你控制的指示物。設定檔 <strong>{id}</strong> 屬於其他玩家。',
      profileCreationModeInvalid: '無效的設定檔建立模式。有效值：gm-only、gm-approved、all-users。',
      profileReviewGmOnly: '只有 GM 可以審核待審核的草稿。',
      profileApproveGmOnly: '只有 GM 可以核准設定檔草稿。',
      profileRejectGmOnly: '只有 GM 可以退回設定檔草稿。',
      invalidAnimSet: '動畫組必須是 north 或 south。',
      invalidSideNumber: '面的編號必須是 1 或以上的整數。',
      noDrafts: '沒有待審核的設定檔草稿。',
      profileDraftConflict: '<strong>{id}</strong> 已有一份待審核的草稿，且屬於其他玩家。',
      profileDraftNotGmApproved: '只有在設定檔建立模式為 <code>gm-approved</code> 時才能提交草稿。',
      profileApproveConflict:
        '已有名為 <strong>{id}</strong> 的啟用中設定檔。請先將其刪除，再核准此草稿。',
      macroExists: '名為「<strong>{name}</strong>」的巨集已存在。',
      showReadyMessageInvalid: '載入時顯示就緒訊息的值必須是 on 或 off。',
      simonUnknown:
        'Simon 不知道怎麼做：<em>{command}</em><br><br>試試看：<code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> 現在面向 <strong>{direction}</strong>。',
      stateSet: '<strong>{token}</strong> 的狀態已設為 <strong>{state}</strong>。',
      actionSet:
        '<strong>{token}</strong> 動作：<strong>{action}</strong> → 狀態：<strong>{state}</strong>。',
      profileAssigned: '已將設定檔 <strong>{id}</strong> 指派給 <strong>{token}</strong>。',
      profileRemoved: '已從 <strong>{token}</strong> 移除設定檔。',
      profileCreated: '已建立設定檔 <strong>{id}</strong>。',
      profileSideSet: '設定檔 <strong>{id}</strong>：{state}/{animSet} → 第 {number} 面。',
      profileRenamed: '已將設定檔 <strong>{id}</strong> 重新命名為 <strong>{name}</strong>。',
      profileDeleted: '已刪除設定檔 <strong>{id}</strong>。',
      profileDraftSubmitted: '設定檔 <strong>{id}</strong> 的草稿已提交，等待 GM 核准。',
      profileDraftApproved: '設定檔草稿 <strong>{id}</strong> 已核准，並加入啟用中的設定檔。',
      profileDraftRejected: '設定檔草稿 <strong>{id}</strong> 已被退回。',
      macroInstalled: '已建立共用巨集「<strong>{name}</strong>」，所有玩家都看得到。',
      configUpdated: '設定已更新。',
      settingsReset: '<strong>所有設定已恢復為預設值。</strong>',
      langSet: '語言已設為 {locale}。',
    },
    settings: {
      gridSize: '網格大小',
      gridSizeDesc: '每格 {size}px',
      moveDistance: '移動距離',
      moveDistanceDesc: '{squares} 格 — 每次移動 {pixels}px',
      autoFace: '移動時自動轉向',
      humour: '幽默（彩蛋）',
      language: '語言',
      profileCreationMode: '設定檔建立模式',
      on: '開啟',
      off: '關閉',
      showReadyMessage: {
        label: '載入時顯示就緒訊息',
        desc: '每次 API 沙盒啟動時，向 GM 密語一張附有選單、說明和設定按鈕的簡短卡片。',
      },
      moreInHelp: '說明講義列出了所有指令和設定。',
    },
    profiles: {
      none: '尚未設定任何動畫指示物設定檔。',
      noProfile: '所選的指示物沒有指派設定檔。',
      id: '設定檔 ID',
      displayName: '顯示名稱',
      mappedStates: '已對應的狀態',
      noneValue: '（無）',
      personal: '個人',
      owner: '擁有者',
      submittedBy: '提交者',
      approveHint: '使用 !adam --profile approve &lt;id&gt; 核准，或使用 reject &lt;id&gt; 退回。',
    },
    menu: {
      title: 'A.D.A.M. 控制面板',
      movement: '移動',
      facing: '面向',
      state: '狀態',
      stateLabel: '狀態',
      facingLabel: '面向',
      profileLabel: '設定檔',
      noProfile: '無設定檔',
      help: '說明',
      config: '設定',
      states: {
        idle: '待機',
        combat: '戰鬥',
        walk: '行走',
        dash: '疾走',
        sneak: '潛行',
        rage: '狂暴',
        spellcasting: '施法',
        help: '協助',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: '版本',
      updatedLabel: '更新日期',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>由 SIMON 驅動。<br>絕對不叫 Simon。',
      ready: '模組已就緒',
    },
    buttons: {
      menu: '選單',
      help: '說明',
      settings: '設定',
      hideReady: '載入時隱藏',
      installMacro: '安裝巨集',
      helpHandout: '開啟說明講義',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> 已就緒。',
      hint: '若要在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> 已就緒。選取一個指示物並開啟選單，即可移動、轉向及播放動畫，也可以為玩家安裝 ADAM-Menu 巨集。',
    },
    handout: {
      intro:
        'A.D.A.M. 透過聊天指令、控制面板選單，或你自己日誌條目中的按鈕，來移動指示物、讓指示物轉向並播放動畫。',
      commands: {
        heading: '指令',
        note: '請完全照所示輸入指令：無論使用哪種語言，指令中的字詞都維持英文。',
        colCommand: '指令',
        colDescription: '功能',
      },
      settings: {
        heading: '設定',
        body: '只有 GM 可以變更設定。大多數設定也可以在模組的 One-Click 選項中設定。',
        colSetting: '設定',
        colCommand: '指令',
        colDefault: '預設值',
      },
      languages: {
        heading: '語言',
        body: '用 !adam --config language <code> 選擇語言。',
        switch: '點選代碼即可切換到該語言。',
        colCode: '代碼',
        colName: '語言',
        colNative: '原文名稱',
      },
    },
    names: {
      token: '指示物',
      unknownToken: '未知的指示物',
    },
    reference: {
      movement: {
        title: '移動',
        note: '方向：{directions}（或完整名稱：north、northeast 等）',
        move: '將所選指示物移動一步。',
      },
      facing: {
        title: '面向',
        face: '讓指示物轉向，但不移動。',
      },
      state: {
        title: '狀態',
        note: '狀態：{states}',
        state: '設定指示物的移動或動作狀態。',
        action: '<code>--state</code> 的另一個名稱。也接受 spellcast 和 mage-hand。',
      },
      menu: {
        title: '選單',
        menu: '開啟所選指示物的 A.D.A.M. 控制面板。',
      },
      config: {
        title: '設定（GM）',
        show: '顯示目前的設定。',
        gridSize: '每個網格的像素數（預設：70）。',
        moveDistance: '每次移動的格數（預設：1）。',
        autoFace: '指示物移動時自動轉向（預設：on）。',
        humour: '彩蛋回覆（預設：on）。',
        language: '訊息使用的語言（例如 fr、de、ja）。',
        profileCreationMode: '誰可以建立設定檔：gm-only（預設）、gm-approved 或 all-users。',
        reset: '將所有設定恢復為預設值。',
      },
      profiles: {
        title: '動畫指示物設定檔',
        note: '設定檔會將指示物的狀態和面向，對應到可擲表格指示物的各個面。',
        list: '列出所有設定檔。',
        show: '顯示所選指示物的設定檔。',
        create: '建立一個新的空白設定檔。',
        editSide: '選擇某個狀態和面向要顯示的面。',
        rename: '重新命名設定檔。',
        delete: '刪除設定檔。',
        assign: '為所選指示物指派設定檔。',
        remove: '移除所選指示物的設定檔。',
      },
      drafts: {
        title: '送交 GM 核准的草稿',
        draft: '提交設定檔草稿給 GM 審核。',
        draftSide: '在草稿中選擇某個狀態和面向要顯示的面。',
        review: '列出等待審核的草稿（僅限 GM）。',
        approve: '核准草稿（僅限 GM）。',
        reject: '退回草稿（僅限 GM）。',
      },
      info: {
        title: '資訊',
        version: '顯示版本。',
        credits: '顯示製作人員。',
        help: '顯示此說明。',
        installMacro: '安裝 ADAM-Menu 巨集（僅限 GM）。',
      },
      simon: {
        title: '彩蛋別名',
        move: '與 <code>{command} --move</code> 相同。',
        state: '與 <code>{command} --state</code> 相同。',
        face: '與 <code>{command} --face</code> 相同。',
        action: '與 <code>{command} --action</code> 相同。',
      },
      journal: {
        title: '日誌中的控制面板',
        note: '在你自己的日誌條目中放入按鈕，就能做出控制面板。例如：',
        moveN: '往北移動。',
        moveNw: '往西北移動。',
        menu: '開啟控制面板。',
      },
    },
  };

  const TRANSLATION$k = {
    titles: {
      error: 'Chyba',
      noTokenSelected: 'Není vybrán žádný žeton',
      tokenError: 'Chyba žetonu',
      missingDirection: 'Chybí směr',
      invalidDirection: 'Neplatný směr',
      missingState: 'Chybí stav',
      invalidState: 'Neplatný stav',
      missingAction: 'Chybí akce',
      invalidAction: 'Neplatná akce',
      accessDenied: 'Přístup odepřen',
      invalidValue: 'Neplatná hodnota',
      unknownCommand: 'Neznámý příkaz',
      moveError: 'Chyba pohybu',
      macroExists: 'Makro již existuje',
      macroInstalled: 'Makro nainstalováno',
      invalidUsage: 'Neplatné použití',
      profileAssigned: 'Profil přiřazen',
      profileRemoved: 'Profil odebrán',
      unknownProfile: 'Neznámý profil',
      configuration: 'Nastavení',
      settingsReset: 'Nastavení obnoveno',
      scriptReady: 'Mod připraven',
      versionInfo: 'Informace o verzi',
      creditsTitle: 'Autoři',
      adamsMenu: 'Ovládací panel A.D.A.M.',
      adamsHelp: 'Nápověda A.D.A.M.',
      adamsSettings: 'Nastavení A.D.A.M.',
      profiles: 'Nastavené profily',
      tokenProfile: 'Profil žetonu',
      success: 'Hotovo',
      langSet: 'Jazyk nastaven',
      langInvalid: 'Neplatný jazyk',
      profileCreated: 'Profil vytvořen',
      profileUpdated: 'Profil aktualizován',
      profileDeleted: 'Profil smazán',
      profileRenamed: 'Profil přejmenován',
      draftSubmitted: 'Koncept odeslán',
      draftApproved: 'Koncept schválen',
      draftRejected: 'Koncept zamítnut',
      pendingDrafts: 'Čekající koncepty profilů',
      profileCreationMode: 'Režim vytváření profilů',
      draftNotification: 'Koncept profilu čeká na schválení',
      welcome: 'Vítá vás A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Není vybrán žádný žeton. Nejprve prosím vyberte žeton a poté klikněte na tlačítko směru.',
      noTokenSelectedStill: 'Stále není vybrán žádný žeton.',
      noTokenSelectedPersistent: 'Obdivuji vaši vytrvalost. Nejprve vyberte žeton.',
      tokenNotFound: 'Vybraný žeton nebyl nalezen.',
      missingDirection:
        'Zadejte prosím směr. Příklad: <code>!adam --move n</code><br><em>Směry: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Neznámý směr: <strong>{value}</strong><br><br>Platné: n, ne, e, se, s, sw, w, nw (nebo celé názvy, např. north, northeast)',
      missingState: 'Zadejte prosím stav.<br>Platné: {states}',
      invalidState: 'Neznámý stav: <strong>{value}</strong><br><br>Platné: {states}',
      missingAction:
        'Zadejte prosím akci. Příklady: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: 'Neznámá akce: <strong>{value}</strong><br><br>Známé akce: {actions}',
      accessDeniedConfig: 'Nastavení může měnit pouze PJ.',
      accessDeniedProfileAssign: 'Profily může přiřazovat pouze PJ.',
      accessDeniedProfileRemove: 'Profily může odebírat pouze PJ.',
      accessDeniedMacro: 'Makra může instalovat pouze PJ.',
      accessDeniedReset: 'Nastavení může obnovit pouze PJ.',
      unknownCommand:
        'Neznámý příkaz. Seznam dostupných příkazů zobrazíte pomocí <code>!adam --help</code>.',
      moveFailed: 'Pohyb se nezdařil.',
      gridSizeInvalid: 'Velikost mřížky musí být celé číslo od 10 do 1000 (pixelů).',
      moveDistanceInvalid: 'Vzdálenost pohybu musí být celé číslo od 1 do 20 (políček).',
      autoFaceInvalid: 'Hodnota automatického natočení musí být on nebo off.',
      humourInvalid: 'Hodnota humoru musí být on nebo off.',
      langInvalid: 'Neplatný jazyk. Podporované: {locales}',
      profileUsage:
        'Použití: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Použití: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Profil <strong>{id}</strong> neexistuje. Dostupné profily zobrazíte pomocí <code>!adam --profile list</code>.',
      profileUnknownSub:
        'Neznámý podpříkaz profilu: <strong>{sub}</strong><br><br>Platné: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Neplatné ID profilu: <strong>{id}</strong>. Používejte pouze písmena, číslice, spojovníky a podtržítka (max. 50 znaků).',
      profileAlreadyExists:
        'Profil <strong>{id}</strong> již existuje. Upravte jej pomocí <code>!adam --profile edit-side</code>, nebo jej nejprve smažte.',
      profileNotFound: 'Profil <strong>{id}</strong> nebyl nalezen.',
      profileCreateUsage:
        'Použití: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Použití: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Použití: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Použití: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Použití: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Použití: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Pro <strong>{id}</strong> nebyl nalezen žádný čekající koncept. Odešlete jej pomocí <code>!adam --profile draft</code>.',
      profileGmOnly: 'Profily může vytvářet pouze PJ.',
      profileEditGmOnly: 'Tento profil může upravovat pouze PJ.',
      profileDeleteGmOnly: 'Tento profil může smazat pouze PJ.',
      profileGlobalReadOnly:
        'Profil <strong>{id}</strong> je globální a může jej upravovat pouze PJ.',
      profileNotOwned: 'Profil <strong>{id}</strong> vám nepatří a nemůžete jej upravovat.',
      profileModeRequiresDraft:
        'V této hře vyžaduje vytvoření profilu schválení PJ. Koncept odešlete pomocí <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl: 'Osobní profily můžete přiřazovat pouze žetonům, které ovládáte.',
      profileAssignNotOwned:
        'Své vlastní profily můžete přiřazovat pouze žetonům, které ovládáte. Profil <strong>{id}</strong> patří jinému hráči.',
      profileCreationModeInvalid:
        'Neplatný režim vytváření profilů. Platné: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Čekající koncepty může procházet pouze PJ.',
      profileApproveGmOnly: 'Koncepty profilů může schvalovat pouze PJ.',
      profileRejectGmOnly: 'Koncepty profilů může zamítat pouze PJ.',
      invalidAnimSet: 'Sada animací musí být north nebo south.',
      invalidSideNumber: 'Číslo strany musí být kladné celé číslo (1 nebo větší).',
      noDrafts: 'Žádné čekající koncepty profilů.',
      profileDraftConflict:
        'Čekající koncept pro <strong>{id}</strong> již existuje a patří jinému hráči.',
      profileDraftNotGmApproved:
        'Koncepty lze odesílat pouze v režimu vytváření profilů <code>gm-approved</code>.',
      profileApproveConflict:
        'Aktivní profil s názvem <strong>{id}</strong> již existuje. Před schválením tohoto konceptu jej nejprve smažte.',
      macroExists: 'Makro s názvem „<strong>{name}</strong>“ již existuje.',
      showReadyMessageInvalid: 'Hodnota zprávy o připravenosti musí být on nebo off.',
      simonUnknown:
        'Simon neumí: <em>{command}</em><br><br>Zkuste: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> je nyní natočen směrem <strong>{direction}</strong>.',
      stateSet: 'Stav žetonu <strong>{token}</strong> nastaven na <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> akce: <strong>{action}</strong> → stav: <strong>{state}</strong>.',
      profileAssigned: 'Profil <strong>{id}</strong> přiřazen žetonu <strong>{token}</strong>.',
      profileRemoved: 'Profil odebrán z žetonu <strong>{token}</strong>.',
      profileCreated: 'Profil <strong>{id}</strong> byl vytvořen.',
      profileSideSet: 'Profil <strong>{id}</strong>: {state}/{animSet} → strana {number}.',
      profileRenamed: 'Profil <strong>{id}</strong> byl přejmenován na <strong>{name}</strong>.',
      profileDeleted: 'Profil <strong>{id}</strong> byl smazán.',
      profileDraftSubmitted: 'Koncept profilu <strong>{id}</strong> byl odeslán ke schválení PJ.',
      profileDraftApproved:
        'Koncept profilu <strong>{id}</strong> byl schválen a přidán mezi aktivní profily.',
      profileDraftRejected: 'Koncept profilu <strong>{id}</strong> byl zamítnut.',
      macroInstalled:
        'Globální makro „<strong>{name}</strong>“ bylo vytvořeno a je viditelné pro všechny hráče.',
      configUpdated: 'Nastavení aktualizováno.',
      settingsReset: '<strong>Nastavení bylo obnoveno na tovární hodnoty.</strong>',
      langSet: 'Jazyk nastaven na {locale}.',
    },
    settings: {
      gridSize: 'Velikost mřížky',
      gridSizeDesc: '{size}px na políčko',
      moveDistance: 'Vzdálenost pohybu',
      moveDistanceDesc: 'Políček: {squares} — {pixels}px na pohyb',
      autoFace: 'Automatické natočení při pohybu',
      humour: 'Humor (easter eggy)',
      language: 'Jazyk',
      profileCreationMode: 'Režim vytváření profilů',
      on: 'Zapnuto',
      off: 'Vypnuto',
      showReadyMessage: {
        label: 'Zobrazit zprávu o připravenosti při načtení',
        desc: 'Při každém spuštění sandboxu API pošle PJ šeptem krátkou kartu s tlačítky Nabídka, Nápověda a Nastavení.',
      },
      moreInHelp: 'Podklad Nápověda obsahuje všechny příkazy a nastavení.',
    },
    profiles: {
      none: 'Nejsou nastaveny žádné profily animovaných žetonů.',
      noProfile: 'Vybraný žeton nemá přiřazen žádný profil.',
      id: 'ID profilu',
      displayName: 'Zobrazovaný název',
      mappedStates: 'Přiřazené stavy',
      noneValue: '(žádné)',
      personal: 'osobní',
      owner: 'Vlastník',
      submittedBy: 'odeslal',
      approveHint:
        'Použijte !adam --profile approve &lt;id&gt; ke schválení nebo reject &lt;id&gt; k zamítnutí.',
    },
    menu: {
      title: 'Ovládací panel A.D.A.M.',
      movement: 'Pohyb',
      facing: 'Natočení',
      state: 'Stav',
      stateLabel: 'Stav',
      facingLabel: 'Natočení',
      profileLabel: 'Profil',
      noProfile: 'Žádný profil',
      help: 'Nápověda',
      config: 'Nastavení',
      states: {
        idle: 'Klid',
        combat: 'Boj',
        walk: 'Chůze',
        dash: 'Sprint',
        sneak: 'Plížení',
        rage: 'Zuřivost',
        spellcasting: 'Kouzlení',
        help: 'Pomoc',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Verze',
      updatedLabel: 'Aktualizováno',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Pohání ho SIMON.<br>A rozhodně se nejmenuje Simon.',
      ready: 'MOD PŘIPRAVEN',
    },
    buttons: {
      menu: 'Nabídka',
      help: 'Nápověda',
      settings: 'Nastavení',
      hideReady: 'Skrýt při načtení',
      installMacro: 'Nainstalovat makro',
      helpHandout: 'Otevřít podklad Nápověda',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> je připraven.',
      hint: 'Chcete-li při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapněte v Nastavení „{setting}“.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> je připraven. Vyberte žeton a otevřete nabídku, abyste jím mohli pohybovat, natáčet jej a animovat, nebo nainstalujte svým hráčům makro ADAM-Menu.',
    },
    handout: {
      intro:
        'A.D.A.M. pohybuje žetony, natáčí je a animuje pomocí příkazů v chatu, nabídky ovládacího panelu nebo tlačítek ve vašich vlastních položkách deníku.',
      commands: {
        heading: 'Příkazy',
        note: 'Příkazy pište přesně tak, jak jsou uvedeny: jejich slova zůstávají ve všech jazycích anglicky.',
        colCommand: 'Příkaz',
        colDescription: 'Co dělá',
      },
      settings: {
        heading: 'Nastavení',
        body: 'Nastavení může měnit pouze PJ. Většinu lze nastavit i v možnostech One-Click tohoto Modu.',
        colSetting: 'Nastavení',
        colCommand: 'Příkaz',
        colDefault: 'Výchozí',
      },
      languages: {
        heading: 'Jazyky',
        body: 'Jazyk vyberte příkazem !adam --config language <code>.',
        switch: 'Kliknutím na kód přepnete na daný jazyk.',
        colCode: 'Kód',
        colName: 'Jazyk',
        colNative: 'Vlastní název',
      },
    },
    names: {
      token: 'Žeton',
      unknownToken: 'Neznámý žeton',
    },
    reference: {
      movement: {
        title: 'Pohyb',
        note: 'Směry: {directions} (nebo celé názvy: north, northeast atd.)',
        move: 'Posune vybraný žeton o jeden krok.',
      },
      facing: {
        title: 'Natočení',
        face: 'Natočí žeton, aniž by se pohnul.',
      },
      state: {
        title: 'Stav',
        note: 'Stavy: {states}',
        state: 'Nastaví žetonu stav pohybu nebo akce.',
        action: 'Jiný název pro <code>--state</code>. Přijímá také spellcast a mage-hand.',
      },
      menu: {
        title: 'Nabídka',
        menu: 'Otevře ovládací panel A.D.A.M. pro vybraný žeton.',
      },
      config: {
        title: 'Nastavení (PJ)',
        show: 'Zobrazí aktuální nastavení.',
        gridSize: 'Počet pixelů na políčko mřížky (výchozí: 70).',
        moveDistance: 'Počet políček na jeden pohyb (výchozí: 1).',
        autoFace: 'Natáčí žeton při pohybu (výchozí: on).',
        humour: 'Vtipné odpovědi a easter eggy (výchozí: on).',
        language: 'Jazyk zpráv (například fr, de, ja).',
        profileCreationMode:
          'Kdo smí vytvářet profily: gm-only (výchozí), gm-approved nebo all-users.',
        reset: 'Vrátí všechna nastavení na výchozí hodnoty.',
      },
      profiles: {
        title: 'Profily animovaných žetonů',
        note: 'Profil propojuje stav a natočení žetonu se stranami žetonu z náhodné tabulky.',
        list: 'Vypíše všechny profily.',
        show: 'Zobrazí profil vybraného žetonu.',
        create: 'Vytvoří nový, prázdný profil.',
        editSide: 'Vybere stranu zobrazenou pro daný stav a natočení.',
        rename: 'Přejmenuje profil.',
        delete: 'Smaže profil.',
        assign: 'Přiřadí vybranému žetonu profil.',
        remove: 'Odebere profil z vybraného žetonu.',
      },
      drafts: {
        title: 'Koncepty ke schválení PJ',
        draft: 'Odešle koncept profilu PJ ke kontrole.',
        draftSide: 'Vybere v konceptu stranu zobrazenou pro daný stav a natočení.',
        review: 'Vypíše koncepty čekající na kontrolu (pouze PJ).',
        approve: 'Schválí koncept (pouze PJ).',
        reject: 'Zamítne koncept (pouze PJ).',
      },
      info: {
        title: 'Informace',
        version: 'Zobrazí verzi.',
        credits: 'Zobrazí autory.',
        help: 'Zobrazí tuto nápovědu.',
        installMacro: 'Nainstaluje makro ADAM-Menu (pouze PJ).',
      },
      simon: {
        title: 'Vtipný alias',
        move: 'Totéž co <code>{command} --move</code>.',
        state: 'Totéž co <code>{command} --state</code>.',
        face: 'Totéž co <code>{command} --face</code>.',
        action: 'Totéž co <code>{command} --action</code>.',
      },
      journal: {
        title: 'Ovládací panely v deníku',
        note: 'Vložte tlačítka do svých položek deníku a vytvořte si z nich ovládací panely. Například:',
        moveN: 'Pohyb na sever.',
        moveNw: 'Pohyb na severozápad.',
        menu: 'Otevře ovládací panel.',
      },
    },
  };

  const TRANSLATION$j = {
    titles: {
      error: 'Fejl',
      noTokenSelected: 'Intet token valgt',
      tokenError: 'Token-fejl',
      missingDirection: 'Manglende retning',
      invalidDirection: 'Ugyldig retning',
      missingState: 'Manglende tilstand',
      invalidState: 'Ugyldig tilstand',
      missingAction: 'Manglende handling',
      invalidAction: 'Ugyldig handling',
      accessDenied: 'Adgang nægtet',
      invalidValue: 'Ugyldig værdi',
      unknownCommand: 'Ukendt kommando',
      moveError: 'Flyttefejl',
      macroExists: 'Makroen findes allerede',
      macroInstalled: 'Makro installeret',
      invalidUsage: 'Ugyldig brug',
      profileAssigned: 'Profil tildelt',
      profileRemoved: 'Profil fjernet',
      unknownProfile: 'Ukendt profil',
      configuration: 'Konfiguration',
      settingsReset: 'Indstillinger nulstillet',
      scriptReady: 'Mod klar',
      versionInfo: 'Versionsinfo',
      creditsTitle: 'Krediteringer',
      adamsMenu: 'A.D.A.M. Kontrolpanel',
      adamsHelp: 'A.D.A.M. Hjælp',
      adamsSettings: 'A.D.A.M. Indstillinger',
      profiles: 'Konfigurerede profiler',
      tokenProfile: 'Token-profil',
      success: 'Udført',
      langSet: 'Sprog indstillet',
      langInvalid: 'Ugyldigt sprog',
      profileCreated: 'Profil oprettet',
      profileUpdated: 'Profil opdateret',
      profileDeleted: 'Profil slettet',
      profileRenamed: 'Profil omdøbt',
      draftSubmitted: 'Udkast indsendt',
      draftApproved: 'Udkast godkendt',
      draftRejected: 'Udkast afvist',
      pendingDrafts: 'Afventende profiludkast',
      profileCreationMode: 'Tilstand for profiloprettelse',
      draftNotification: 'Profiludkast afventer',
      welcome: 'Velkommen til A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Intet token valgt. Vælg først et token, og klik derefter på en retningsknap.',
      noTokenSelectedStill: 'Stadig intet token valgt.',
      noTokenSelectedPersistent: 'Jeg beundrer din vedholdenhed. Vælg først et token.',
      tokenNotFound: 'Det valgte token blev ikke fundet.',
      missingDirection:
        'Angiv en retning. Eksempel: <code>!adam --move n</code><br><em>Retninger: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Ukendt retning: <strong>{value}</strong><br><br>Gyldige: n, ne, e, se, s, sw, w, nw (eller fulde navne som north, northeast)',
      missingState: 'Angiv en tilstand.<br>Gyldige: {states}',
      invalidState: 'Ukendt tilstand: <strong>{value}</strong><br><br>Gyldige: {states}',
      missingAction:
        'Angiv en handling. Eksempler: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Ukendt handling: <strong>{value}</strong><br><br>Kendte handlinger: {actions}',
      accessDeniedConfig: 'Kun GM kan ændre konfigurationen.',
      accessDeniedProfileAssign: 'Kun GM kan tildele profiler.',
      accessDeniedProfileRemove: 'Kun GM kan fjerne profiler.',
      accessDeniedMacro: 'Kun GM kan installere makroer.',
      accessDeniedReset: 'Kun GM kan nulstille indstillingerne.',
      unknownCommand:
        'Ukendt kommando. Prøv <code>!adam --help</code> for at se en liste over tilgængelige kommandoer.',
      moveFailed: 'Bevægelsen mislykkedes.',
      gridSizeInvalid: 'Gitterstørrelsen skal være et heltal mellem 10 og 1000 (pixels).',
      moveDistanceInvalid: 'Flytteafstanden skal være et heltal mellem 1 og 20 (felter).',
      autoFaceInvalid: 'Værdien for automatisk vending skal være on eller off.',
      humourInvalid: 'Værdien for humor skal være on eller off.',
      langInvalid: 'Ugyldigt sprog. Understøttede: {locales}',
      profileUsage:
        'Brug: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Brug: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Profilen <strong>{id}</strong> findes ikke. Brug <code>!adam --profile list</code> for at se de tilgængelige profiler.',
      profileUnknownSub:
        'Ukendt profilunderkommando: <strong>{sub}</strong><br><br>Gyldige: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Ugyldigt profil-id: <strong>{id}</strong>. Brug kun bogstaver, tal, bindestreger og understregninger (maks. 50 tegn).',
      profileAlreadyExists:
        'Profilen <strong>{id}</strong> findes allerede. Brug <code>!adam --profile edit-side</code> til at ændre den, eller slet den først.',
      profileNotFound: 'Profilen <strong>{id}</strong> blev ikke fundet.',
      profileCreateUsage:
        'Brug: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Brug: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Brug: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Brug: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Brug: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Brug: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Der blev ikke fundet noget afventende udkast for <strong>{id}</strong>. Indsend et med <code>!adam --profile draft</code>.',
      profileGmOnly: 'Kun GM kan oprette profiler.',
      profileEditGmOnly: 'Kun GM kan ændre denne profil.',
      profileDeleteGmOnly: 'Kun GM kan slette denne profil.',
      profileGlobalReadOnly:
        'Profilen <strong>{id}</strong> er en global profil og kan kun ændres af GM.',
      profileNotOwned: 'Du ejer ikke profilen <strong>{id}</strong> og kan ikke ændre den.',
      profileModeRequiresDraft:
        'I dette spil kræver oprettelse af profiler GM’s godkendelse. Brug <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> til at indsende et udkast.',
      profileAssignNoControl: 'Du kan kun tildele personlige profiler til tokens, du styrer.',
      profileAssignNotOwned:
        'Du kan kun tildele dine egne profiler til tokens, du styrer. Profilen <strong>{id}</strong> tilhører en anden spiller.',
      profileCreationModeInvalid:
        'Ugyldig tilstand for profiloprettelse. Gyldige: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Kun GM kan gennemgå afventende udkast.',
      profileApproveGmOnly: 'Kun GM kan godkende profiludkast.',
      profileRejectGmOnly: 'Kun GM kan afvise profiludkast.',
      invalidAnimSet: 'Animationssættet skal være north eller south.',
      invalidSideNumber: 'Sidenummeret skal være et positivt heltal (1 eller højere).',
      noDrafts: 'Ingen afventende profiludkast.',
      profileDraftConflict:
        'Der findes allerede et afventende udkast for <strong>{id}</strong>, og det tilhører en anden spiller.',
      profileDraftNotGmApproved:
        'Udkast kan kun indsendes, når tilstanden for profiloprettelse er <code>gm-approved</code>.',
      profileApproveConflict:
        'Der findes allerede en aktiv profil ved navn <strong>{id}</strong>. Slet den først, før du godkender dette udkast.',
      macroExists: "Der findes allerede en makro ved navn '<strong>{name}</strong>'.",
      showReadyMessageInvalid: 'Værdien for klar-beskeden skal være on eller off.',
      simonUnknown:
        'Simon ved ikke, hvordan man gør det her: <em>{command}</em><br><br>Prøv: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> vender nu mod <strong>{direction}</strong>.',
      stateSet: '<strong>{token}</strong> har fået tilstanden <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> handling: <strong>{action}</strong> → tilstand: <strong>{state}</strong>.',
      profileAssigned: 'Profilen <strong>{id}</strong> er tildelt <strong>{token}</strong>.',
      profileRemoved: 'Profil fjernet fra <strong>{token}</strong>.',
      profileCreated: 'Profilen <strong>{id}</strong> er oprettet.',
      profileSideSet: 'Profil <strong>{id}</strong>: {state}/{animSet} → side {number}.',
      profileRenamed: 'Profilen <strong>{id}</strong> er omdøbt til <strong>{name}</strong>.',
      profileDeleted: 'Profilen <strong>{id}</strong> er slettet.',
      profileDraftSubmitted:
        'Udkast til profilen <strong>{id}</strong> er sendt til GM’s godkendelse.',
      profileDraftApproved:
        'Profiludkastet <strong>{id}</strong> er godkendt og føjet til de aktive profiler.',
      profileDraftRejected: 'Profiludkastet <strong>{id}</strong> er blevet afvist.',
      macroInstalled:
        "Den globale makro '<strong>{name}</strong>' er oprettet og er synlig for alle spillere.",
      configUpdated: 'Indstillinger opdateret.',
      settingsReset: '<strong>Indstillingerne er nulstillet til fabriksindstillinger.</strong>',
      langSet: 'Sproget er indstillet til {locale}.',
    },
    settings: {
      gridSize: 'Gitterstørrelse',
      gridSizeDesc: '{size}px pr. felt',
      moveDistance: 'Flytteafstand',
      moveDistanceDesc: '{squares} felt(er) — {pixels}px pr. flytning',
      autoFace: 'Vend automatisk ved bevægelse',
      humour: 'Humor (påskeæg)',
      language: 'Sprog',
      profileCreationMode: 'Tilstand for profiloprettelse',
      on: 'Til',
      off: 'Fra',
      showReadyMessage: {
        label: 'Vis klar-beskeden ved indlæsning',
        desc: 'Hvisker et lille kort med knapperne Menu, Hjælp og Indstillinger til GM, hver gang API-sandkassen starter.',
      },
      moreInHelp: 'Hjælp-handoutet viser alle kommandoer og indstillinger.',
    },
    profiles: {
      none: 'Der er ikke konfigureret nogen animerede token-profiler.',
      noProfile: 'Det valgte token har ingen profil tildelt.',
      id: 'Profil-id',
      displayName: 'Vist navn',
      mappedStates: 'Tilknyttede tilstande',
      noneValue: '(ingen)',
      personal: 'personlig',
      owner: 'Ejer',
      submittedBy: 'indsendt af',
      approveHint:
        'Brug !adam --profile approve &lt;id&gt; for at godkende eller reject &lt;id&gt; for at afvise.',
    },
    menu: {
      title: 'A.D.A.M. Kontrolpanel',
      movement: 'Bevægelse',
      facing: 'Retning',
      state: 'Tilstand',
      stateLabel: 'Tilstand',
      facingLabel: 'Retning',
      profileLabel: 'Profil',
      noProfile: 'Ingen profil',
      help: 'Hjælp',
      config: 'Indstillinger',
      states: {
        idle: 'Hvile',
        combat: 'Kamp',
        walk: 'Gå',
        dash: 'Spurt',
        sneak: 'Snige',
        rage: 'Raseri',
        spellcasting: 'Besværgelse',
        help: 'Hjælpe',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Version',
      updatedLabel: 'Opdateret',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Drevet af SIMON.<br>Hedder bestemt ikke Simon.',
      ready: 'MOD KLAR',
    },
    buttons: {
      menu: 'Menu',
      help: 'Hjælp',
      settings: 'Indstillinger',
      hideReady: 'Skjul ved indlæsning',
      installMacro: 'Installer makro',
      helpHandout: 'Åbn Hjælp-handoutet',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> er klar.',
      hint: 'Slå "{setting}" til under Indstillinger for at se et lille klar-kort, hver gang API-sandkassen starter.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> er klar. Vælg et token, og åbn menuen for at flytte, vende og animere det, eller installer makroen ADAM-Menu til dine spillere.',
    },
    handout: {
      intro:
        'A.D.A.M. flytter, vender og animerer tokens med chatkommandoer, kontrolpanelets menu eller knapper i dine egne journalposter.',
      commands: {
        heading: 'Kommandoer',
        note: 'Skriv kommandoerne præcis, som de står her: ordene i dem er engelske på alle sprog.',
        colCommand: 'Kommando',
        colDescription: 'Hvad den gør',
      },
      settings: {
        heading: 'Indstillinger',
        body: 'Kun GM kan ændre indstillinger. De fleste kan også sættes i Mod’ens One-Click-indstillinger.',
        colSetting: 'Indstilling',
        colCommand: 'Kommando',
        colDefault: 'Standard',
      },
      languages: {
        heading: 'Sprog',
        body: 'Vælg sproget med !adam --config language <kode>.',
        switch: 'Klik på en kode for at skifte til det sprog.',
        colCode: 'Kode',
        colName: 'Sprog',
        colNative: 'Eget navn',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Ukendt token',
    },
    reference: {
      movement: {
        title: 'Bevægelse',
        note: 'Retninger: {directions} (eller fulde navne: north, northeast osv.)',
        move: 'Flytter det valgte token ét felt.',
      },
      facing: {
        title: 'Retning',
        face: 'Vender tokenet uden at flytte det.',
      },
      state: {
        title: 'Tilstand',
        note: 'Tilstande: {states}',
        state: 'Sætter tokenets bevægelses- eller handlingstilstand.',
        action: 'Et andet navn for <code>--state</code>. Tager også spellcast og mage-hand.',
      },
      menu: {
        title: 'Menu',
        menu: 'Åbner A.D.A.M.-kontrolpanelet for det valgte token.',
      },
      config: {
        title: 'Indstillinger (GM)',
        show: 'Viser de nuværende indstillinger.',
        gridSize: 'Pixels pr. gitterfelt (standard: 70).',
        moveDistance: 'Felter pr. flytning (standard: 1).',
        autoFace: 'Vender tokenet, når det flytter sig (standard: on).',
        humour: 'Svar med påskeæg (standard: on).',
        language: 'Sproget i beskederne (for eksempel fr, de, ja).',
        profileCreationMode:
          'Hvem der må oprette profiler: gm-only (standard), gm-approved eller all-users.',
        reset: 'Sætter alle indstillinger tilbage til standard.',
      },
      profiles: {
        title: 'Animerede token-profiler',
        note: 'En profil knytter et tokens tilstand og retning til siderne på et token fra en rollable table.',
        list: 'Viser alle profiler.',
        show: 'Viser profilen for det valgte token.',
        create: 'Opretter en ny, tom profil.',
        editSide: 'Vælger den side, der vises for en tilstand og retning.',
        rename: 'Omdøber en profil.',
        delete: 'Sletter en profil.',
        assign: 'Giver det valgte token en profil.',
        remove: 'Fjerner profilen fra det valgte token.',
      },
      drafts: {
        title: 'Udkast til GM’s godkendelse',
        draft: 'Sender et profiludkast, som GM skal gennemgå.',
        draftSide: 'Vælger den side, der vises for en tilstand og retning i et udkast.',
        review: 'Viser de udkast, der venter på gennemgang (kun GM).',
        approve: 'Godkender et udkast (kun GM).',
        reject: 'Afviser et udkast (kun GM).',
      },
      info: {
        title: 'Oplysninger',
        version: 'Viser versionen.',
        credits: 'Viser krediteringerne.',
        help: 'Viser denne hjælp.',
        installMacro: 'Installerer makroen ADAM-Menu (kun GM).',
      },
      simon: {
        title: 'Påskeæg-alias',
        move: 'Det samme som <code>{command} --move</code>.',
        state: 'Det samme som <code>{command} --state</code>.',
        face: 'Det samme som <code>{command} --face</code>.',
        action: 'Det samme som <code>{command} --action</code>.',
      },
      journal: {
        title: 'Knappaneler i journalen',
        note: 'Sæt knapper i dine egne journalposter for at lave knappaneler. For eksempel:',
        moveN: 'Flytter mod nord.',
        moveNw: 'Flytter mod nordvest.',
        menu: 'Åbner kontrolpanelet.',
      },
    },
  };

  const TRANSLATION$i = {
    titles: {
      error: 'Fout',
      noTokenSelected: 'Geen token geselecteerd',
      tokenError: 'Tokenfout',
      missingDirection: 'Richting ontbreekt',
      invalidDirection: 'Ongeldige richting',
      missingState: 'Status ontbreekt',
      invalidState: 'Ongeldige status',
      missingAction: 'Actie ontbreekt',
      invalidAction: 'Ongeldige actie',
      accessDenied: 'Toegang geweigerd',
      invalidValue: 'Ongeldige waarde',
      unknownCommand: 'Onbekend commando',
      moveError: 'Verplaatsingsfout',
      macroExists: 'Macro bestaat al',
      macroInstalled: 'Macro geïnstalleerd',
      invalidUsage: 'Ongeldig gebruik',
      profileAssigned: 'Profiel toegewezen',
      profileRemoved: 'Profiel losgekoppeld',
      unknownProfile: 'Onbekend profiel',
      configuration: 'Configuratie',
      settingsReset: 'Instellingen teruggezet',
      scriptReady: 'Mod klaar',
      versionInfo: 'Versie-informatie',
      creditsTitle: 'Credits',
      adamsMenu: 'A.D.A.M. Bedieningspaneel',
      adamsHelp: 'A.D.A.M. Help',
      adamsSettings: 'A.D.A.M. Instellingen',
      profiles: 'Geconfigureerde profielen',
      tokenProfile: 'Tokenprofiel',
      success: 'Gelukt',
      langSet: 'Taal ingesteld',
      langInvalid: 'Ongeldige taal',
      profileCreated: 'Profiel aangemaakt',
      profileUpdated: 'Profiel bijgewerkt',
      profileDeleted: 'Profiel verwijderd',
      profileRenamed: 'Profiel hernoemd',
      draftSubmitted: 'Concept ingediend',
      draftApproved: 'Concept goedgekeurd',
      draftRejected: 'Concept afgewezen',
      pendingDrafts: 'Openstaande profielconcepten',
      profileCreationMode: 'Modus voor profielen aanmaken',
      draftNotification: 'Profielconcept wacht op goedkeuring',
      welcome: 'Welkom bij A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Geen token geselecteerd. Selecteer eerst een token en klik daarna op een richtingknop.',
      noTokenSelectedStill: 'Nog steeds geen token geselecteerd.',
      noTokenSelectedPersistent: 'Ik bewonder je doorzettingsvermogen. Selecteer eerst een token.',
      tokenNotFound: 'Het geselecteerde token kan niet worden gevonden.',
      missingDirection:
        'Geef een richting op. Voorbeeld: <code>!adam --move n</code><br><em>Richtingen: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Onbekende richting: <strong>{value}</strong><br><br>Geldig: n, ne, e, se, s, sw, w, nw (of volledige namen zoals north, northeast)',
      missingState: 'Geef een status op.<br>Geldig: {states}',
      invalidState: 'Onbekende status: <strong>{value}</strong><br><br>Geldig: {states}',
      missingAction:
        'Geef een actie op. Voorbeelden: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: 'Onbekende actie: <strong>{value}</strong><br><br>Bekende acties: {actions}',
      accessDeniedConfig: 'Alleen de GM kan de configuratie wijzigen.',
      accessDeniedProfileAssign: 'Alleen de GM kan profielen toewijzen.',
      accessDeniedProfileRemove: 'Alleen de GM kan profielen loskoppelen.',
      accessDeniedMacro: "Alleen de GM kan macro's installeren.",
      accessDeniedReset: 'Alleen de GM kan de instellingen terugzetten.',
      unknownCommand:
        'Onbekend commando. Probeer <code>!adam --help</code> voor een lijst met beschikbare commando’s.',
      moveFailed: 'Verplaatsen mislukt.',
      gridSizeInvalid: 'De rastergrootte moet een geheel getal tussen 10 en 1000 (pixels) zijn.',
      moveDistanceInvalid:
        'De verplaatsingsafstand moet een geheel getal tussen 1 en 20 (vakjes) zijn.',
      autoFaceInvalid: 'De waarde voor automatisch draaien moet on of off zijn.',
      humourInvalid: 'De waarde voor humor moet on of off zijn.',
      langInvalid: 'Ongeldige taal. Ondersteund: {locales}',
      profileUsage:
        'Gebruik: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Gebruik: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Profiel <strong>{id}</strong> bestaat niet. Gebruik <code>!adam --profile list</code> om de beschikbare profielen te bekijken.',
      profileUnknownSub:
        'Onbekend profielsubcommando: <strong>{sub}</strong><br><br>Geldig: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Ongeldige profiel-ID: <strong>{id}</strong>. Gebruik alleen letters, cijfers, koppeltekens en underscores (max. 50 tekens).',
      profileAlreadyExists:
        'Profiel <strong>{id}</strong> bestaat al. Gebruik <code>!adam --profile edit-side</code> om het te wijzigen, of verwijder het eerst.',
      profileNotFound: 'Profiel <strong>{id}</strong> niet gevonden.',
      profileCreateUsage:
        'Gebruik: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Gebruik: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Gebruik: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Gebruik: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Gebruik: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Gebruik: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Geen openstaand concept gevonden voor <strong>{id}</strong>. Dien er een in met <code>!adam --profile draft</code>.',
      profileGmOnly: 'Alleen de GM kan profielen aanmaken.',
      profileEditGmOnly: 'Alleen de GM kan dit profiel wijzigen.',
      profileDeleteGmOnly: 'Alleen de GM kan dit profiel verwijderen.',
      profileGlobalReadOnly:
        'Profiel <strong>{id}</strong> is een globaal profiel en kan alleen door de GM worden gewijzigd.',
      profileNotOwned:
        'Profiel <strong>{id}</strong> is niet van jou, dus je kunt het niet wijzigen.',
      profileModeRequiresDraft:
        'In dit spel is voor het aanmaken van profielen goedkeuring van de GM nodig. Gebruik <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> om een concept in te dienen.',
      profileAssignNoControl:
        'Je kunt persoonlijke profielen alleen toewijzen aan tokens die je bestuurt.',
      profileAssignNotOwned:
        'Je kunt alleen je eigen profielen toewijzen aan tokens die je bestuurt. Profiel <strong>{id}</strong> is van een andere speler.',
      profileCreationModeInvalid:
        'Ongeldige modus voor profielen aanmaken. Geldig: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Alleen de GM kan openstaande concepten beoordelen.',
      profileApproveGmOnly: 'Alleen de GM kan profielconcepten goedkeuren.',
      profileRejectGmOnly: 'Alleen de GM kan profielconcepten afwijzen.',
      invalidAnimSet: 'De animatieset moet north of south zijn.',
      invalidSideNumber: 'Het zijdenummer moet een positief geheel getal zijn (1 of hoger).',
      noDrafts: 'Geen openstaande profielconcepten.',
      profileDraftConflict:
        'Er bestaat al een openstaand concept voor <strong>{id}</strong> en dat is van een andere speler.',
      profileDraftNotGmApproved:
        'Concepten indienen kan alleen als de modus voor profielen aanmaken <code>gm-approved</code> is.',
      profileApproveConflict:
        'Er bestaat al een actief profiel met de naam <strong>{id}</strong>. Verwijder dat eerst voordat je dit concept goedkeurt.',
      macroExists: "Er bestaat al een macro met de naam '<strong>{name}</strong>'.",
      showReadyMessageInvalid: 'De waarde voor het klaarbericht moet on of off zijn.',
      simonUnknown:
        'Simon weet niet hoe hij dit moet doen: <em>{command}</em><br><br>Probeer: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> kijkt nu naar <strong>{direction}</strong>.',
      stateSet: 'Status van <strong>{token}</strong> ingesteld op <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> actie: <strong>{action}</strong> → status: <strong>{state}</strong>.',
      profileAssigned: 'Profiel <strong>{id}</strong> toegewezen aan <strong>{token}</strong>.',
      profileRemoved: 'Profiel losgekoppeld van <strong>{token}</strong>.',
      profileCreated: 'Profiel <strong>{id}</strong> aangemaakt.',
      profileSideSet: 'Profiel <strong>{id}</strong>: {state}/{animSet} → zijde {number}.',
      profileRenamed: 'Profiel <strong>{id}</strong> hernoemd naar <strong>{name}</strong>.',
      profileDeleted: 'Profiel <strong>{id}</strong> verwijderd.',
      profileDraftSubmitted:
        'Concept voor profiel <strong>{id}</strong> ingediend ter goedkeuring door de GM.',
      profileDraftApproved:
        'Profielconcept <strong>{id}</strong> goedgekeurd en toegevoegd aan de actieve profielen.',
      profileDraftRejected: 'Profielconcept <strong>{id}</strong> is afgewezen.',
      macroInstalled:
        "De globale macro '<strong>{name}</strong>' is aangemaakt en is zichtbaar voor alle spelers.",
      configUpdated: 'Instellingen bijgewerkt.',
      settingsReset: '<strong>Instellingen teruggezet naar de fabrieksinstellingen.</strong>',
      langSet: 'Taal ingesteld op {locale}.',
    },
    settings: {
      gridSize: 'Rastergrootte',
      gridSizeDesc: '{size}px per vakje',
      moveDistance: 'Verplaatsingsafstand',
      moveDistanceDesc: '{squares} vakje(s) — {pixels}px per verplaatsing',
      autoFace: 'Automatisch draaien bij verplaatsen',
      humour: 'Humor (paaseieren)',
      language: 'Taal',
      profileCreationMode: 'Modus voor profielen aanmaken',
      on: 'Aan',
      off: 'Uit',
      showReadyMessage: {
        label: 'Klaarbericht tonen bij laden',
        desc: 'Fluistert de GM elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
      },
      moreInHelp: 'De Help-handout bevat alle commando’s en instellingen.',
    },
    profiles: {
      none: 'Er zijn geen geanimeerde tokenprofielen geconfigureerd.',
      noProfile: 'Aan het geselecteerde token is geen profiel toegewezen.',
      id: 'Profiel-ID',
      displayName: 'Weergavenaam',
      mappedStates: 'Gekoppelde statussen',
      noneValue: '(geen)',
      personal: 'persoonlijk',
      owner: 'Eigenaar',
      submittedBy: 'ingediend door',
      approveHint:
        'Gebruik !adam --profile approve &lt;id&gt; om goed te keuren of reject &lt;id&gt; om af te wijzen.',
    },
    menu: {
      title: 'A.D.A.M. Bedieningspaneel',
      movement: 'Beweging',
      facing: 'Kijkrichting',
      state: 'Status',
      stateLabel: 'Status',
      facingLabel: 'Kijkrichting',
      profileLabel: 'Profiel',
      noProfile: 'Geen profiel',
      help: 'Help',
      config: 'Instellingen',
      states: {
        idle: 'Rust',
        combat: 'Gevecht',
        walk: 'Lopen',
        dash: 'Sprinten',
        sneak: 'Sluipen',
        rage: 'Razernij',
        spellcasting: 'Toveren',
        help: 'Helpen',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Versie',
      updatedLabel: 'Bijgewerkt',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Aangedreven door SIMON.<br>Heet absoluut geen Simon.',
      ready: 'MOD KLAAR',
    },
    buttons: {
      menu: 'Menu',
      help: 'Help',
      settings: 'Instellingen',
      hideReady: 'Verbergen bij laden',
      installMacro: 'Macro installeren',
      helpHandout: 'Help-handout openen',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> is klaar.',
      hint: 'Zet "{setting}" aan bij Instellingen om elke keer dat de API-sandbox start een korte klaarkaart te zien.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> is klaar. Selecteer een token en open het menu om het te verplaatsen, te draaien en te animeren, of installeer de ADAM-Menu-macro voor je spelers.',
    },
    handout: {
      intro:
        'A.D.A.M. verplaatst, draait en animeert tokens met chatcommando’s, het menu van het bedieningspaneel of knoppen in je eigen journaalitems.',
      commands: {
        heading: 'Commando’s',
        note: 'Typ de commando’s precies zoals ze hier staan: de woorden ervan blijven in elke taal Engels.',
        colCommand: 'Commando',
        colDescription: 'Wat het doet',
      },
      settings: {
        heading: 'Instellingen',
        body: 'Alleen de GM kan instellingen wijzigen. De meeste kun je ook instellen in de One-Click-opties van de Mod.',
        colSetting: 'Instelling',
        colCommand: 'Commando',
        colDefault: 'Standaard',
      },
      languages: {
        heading: 'Talen',
        body: 'Kies de taal met !adam --config language <code>.',
        switch: 'Klik op een code om naar die taal over te schakelen.',
        colCode: 'Code',
        colName: 'Taal',
        colNative: 'Eigen naam',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Onbekend token',
    },
    reference: {
      movement: {
        title: 'Beweging',
        note: 'Richtingen: {directions} (of voluit: north, northeast, enz.)',
        move: 'Verplaatst het geselecteerde token één vakje.',
      },
      facing: {
        title: 'Kijkrichting',
        face: 'Draait het token zonder het te verplaatsen.',
      },
      state: {
        title: 'Status',
        note: 'Statussen: {states}',
        state: 'Stelt de bewegings- of actiestatus van het token in.',
        action: 'Andere naam voor <code>--state</code>. Accepteert ook spellcast en mage-hand.',
      },
      menu: {
        title: 'Menu',
        menu: 'Opent het A.D.A.M.-bedieningspaneel voor het geselecteerde token.',
      },
      config: {
        title: 'Instellingen (GM)',
        show: 'Toont de huidige instellingen.',
        gridSize: 'Pixels per rastervakje (standaard: 70).',
        moveDistance: 'Vakjes per verplaatsing (standaard: 1).',
        autoFace: 'Draait het token mee als het beweegt (standaard: on).',
        humour: 'Antwoorden met paaseieren (standaard: on).',
        language: 'Taal van de berichten (bijvoorbeeld fr, de, ja).',
        profileCreationMode:
          'Wie profielen mag aanmaken: gm-only (standaard), gm-approved of all-users.',
        reset: 'Zet alle instellingen terug naar de standaardwaarden.',
      },
      profiles: {
        title: 'Geanimeerde tokenprofielen',
        note: 'Een profiel koppelt de status en kijkrichting van een token aan de zijden van een token uit een rollable table.',
        list: 'Toont alle profielen.',
        show: 'Toont het profiel van het geselecteerde token.',
        create: 'Maakt een nieuw, leeg profiel aan.',
        editSide: 'Kiest de zijde die bij een status en kijkrichting wordt getoond.',
        rename: 'Geeft een profiel een andere naam.',
        delete: 'Verwijdert een profiel.',
        assign: 'Geeft het geselecteerde token een profiel.',
        remove: 'Koppelt het profiel los van het geselecteerde token.',
      },
      drafts: {
        title: 'Concepten ter goedkeuring door de GM',
        draft: 'Dient een profielconcept in dat de GM beoordeelt.',
        draftSide:
          'Kiest in een concept de zijde die bij een status en kijkrichting wordt getoond.',
        review: 'Toont de concepten die op beoordeling wachten (alleen GM).',
        approve: 'Keurt een concept goed (alleen GM).',
        reject: 'Wijst een concept af (alleen GM).',
      },
      info: {
        title: 'Informatie',
        version: 'Toont de versie.',
        credits: 'Toont de credits.',
        help: 'Toont deze hulp.',
        installMacro: 'Installeert de ADAM-Menu-macro (alleen GM).',
      },
      simon: {
        title: 'Paasei-alias',
        move: 'Hetzelfde als <code>{command} --move</code>.',
        state: 'Hetzelfde als <code>{command} --state</code>.',
        face: 'Hetzelfde als <code>{command} --face</code>.',
        action: 'Hetzelfde als <code>{command} --action</code>.',
      },
      journal: {
        title: 'Knoppenpanelen in het journaal',
        note: 'Zet knoppen in je eigen journaalitems om knoppenpanelen te maken. Bijvoorbeeld:',
        moveN: 'Naar het noorden.',
        moveNw: 'Naar het noordwesten.',
        menu: 'Opent het bedieningspaneel.',
      },
    },
  };

  const TRANSLATION$h = {
    titles: {
      error: 'Error',
      noTokenSelected: 'No Token Selected',
      tokenError: 'Token Error',
      missingDirection: 'Missing Direction',
      invalidDirection: 'Invalid Direction',
      missingState: 'Missing State',
      invalidState: 'Invalid State',
      missingAction: 'Missing Action',
      invalidAction: 'Invalid Action',
      accessDenied: 'Access Denied',
      invalidValue: 'Invalid Value',
      unknownCommand: 'Unknown Command',
      moveError: 'Move Error',
      macroExists: 'Macro Exists',
      macroInstalled: 'Macro Installed',
      invalidUsage: 'Invalid Usage',
      profileAssigned: 'Profile Assigned',
      profileRemoved: 'Profile Removed',
      unknownProfile: 'Unknown Profile',
      configuration: 'Configuration',
      settingsReset: 'Settings Reset',
      scriptReady: 'Script Ready',
      versionInfo: 'Version Info',
      creditsTitle: 'Credits',
      adamsMenu: 'A.D.A.M. Control Deck',
      adamsHelp: 'A.D.A.M. Help',
      adamsSettings: 'A.D.A.M. Settings',
      profiles: 'Configured Profiles',
      tokenProfile: 'Token Profile',
      success: 'Success',
      langSet: 'Language Set',
      langInvalid: 'Invalid Language',
      profileCreated: 'Profile Created',
      profileUpdated: 'Profile Updated',
      profileDeleted: 'Profile Deleted',
      profileRenamed: 'Profile Renamed',
      draftSubmitted: 'Draft Submitted',
      draftApproved: 'Draft Approved',
      draftRejected: 'Draft Rejected',
      pendingDrafts: 'Pending Profile Drafts',
      profileCreationMode: 'Profile Creation Mode',
      draftNotification: 'Profile Draft Pending',
      welcome: 'Welcome to A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'No token selected. Please select a token first, then click a direction button.',
      noTokenSelectedStill: 'Still no token selected.',
      noTokenSelectedPersistent: 'I admire your persistence. Select a token first.',
      tokenNotFound: 'Selected token could not be found.',
      missingDirection:
        'Please provide a direction. Example: <code>!adam --move n</code><br><em>Directions: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Unknown direction: <strong>{value}</strong><br><br>Valid: n, ne, e, se, s, sw, w, nw (or full names such as north, northeast)',
      missingState: 'Please provide a state.<br>Valid: {states}',
      invalidState: 'Unknown state: <strong>{value}</strong><br><br>Valid: {states}',
      missingAction:
        'Please provide an action. Examples: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: 'Unknown action: <strong>{value}</strong><br><br>Known actions: {actions}',
      accessDeniedConfig: 'Configuration changes are restricted to the GM.',
      accessDeniedProfileAssign: 'Profile assignment is restricted to the GM.',
      accessDeniedProfileRemove: 'Profile removal is restricted to the GM.',
      accessDeniedMacro: 'Macro installation is restricted to the GM.',
      accessDeniedReset: 'Settings reset is restricted to the GM.',
      unknownCommand:
        'Unknown command. Try <code>!adam --help</code> for a list of available commands.',
      moveFailed: 'Movement failed.',
      gridSizeInvalid: 'Grid size must be an integer between 10 and 1000 (pixels).',
      moveDistanceInvalid: 'Move distance must be an integer between 1 and 20 (squares).',
      autoFaceInvalid: 'Auto-face value must be: on or off.',
      humourInvalid: 'Humour value must be: on or off.',
      langInvalid: 'Invalid locale. Supported: {locales}',
      profileUsage:
        'Usage: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Usage: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Profile <strong>{id}</strong> does not exist. Use <code>!adam --profile list</code> to see available profiles.',
      profileUnknownSub:
        'Unknown profile subcommand: <strong>{sub}</strong><br><br>Valid: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Invalid profile ID: <strong>{id}</strong>. Use only letters, numbers, hyphens, and underscores (max 50 characters).',
      profileAlreadyExists:
        'Profile <strong>{id}</strong> already exists. Use <code>!adam --profile edit-side</code> to modify it, or delete it first.',
      profileNotFound: 'Profile <strong>{id}</strong> not found.',
      profileCreateUsage:
        'Usage: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Usage: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Usage: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Usage: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Usage: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Usage: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'No pending draft found for <strong>{id}</strong>. Submit one with <code>!adam --profile draft</code>.',
      profileGmOnly: 'Profile creation is restricted to the GM.',
      profileEditGmOnly: 'Modifying this profile is restricted to the GM.',
      profileDeleteGmOnly: 'Deleting this profile is restricted to the GM.',
      profileGlobalReadOnly:
        'Profile <strong>{id}</strong> is a global profile and can only be modified by the GM.',
      profileNotOwned: 'You do not own profile <strong>{id}</strong> and cannot modify it.',
      profileModeRequiresDraft:
        'Profile creation requires GM approval in this game. Use <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> to submit a draft.',
      profileAssignNoControl: 'You can only assign personal profiles to tokens you control.',
      profileAssignNotOwned:
        'You can only assign your own profiles to tokens you control. Profile <strong>{id}</strong> belongs to another player.',
      profileCreationModeInvalid:
        'Invalid profile creation mode. Valid: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Only the GM can review pending drafts.',
      profileApproveGmOnly: 'Only the GM can approve profile drafts.',
      profileRejectGmOnly: 'Only the GM can reject profile drafts.',
      invalidAnimSet: 'Animation set must be: north or south.',
      invalidSideNumber: 'Side number must be a positive integer (1 or greater).',
      noDrafts: 'No pending profile drafts.',
      profileDraftConflict:
        'A pending draft for <strong>{id}</strong> already exists and belongs to another player.',
      profileDraftNotGmApproved:
        'Draft submissions are only available when profile creation mode is <code>gm-approved</code>.',
      profileApproveConflict:
        'An active profile named <strong>{id}</strong> already exists. Delete it first before approving this draft.',
      macroExists: "A macro named '<strong>{name}</strong>' already exists.",
      showReadyMessageInvalid: 'Show ready message value must be: on or off.',
      simonUnknown:
        "Simon doesn't know how to: <em>{command}</em><br><br>Try: <code>!simon says move n</code>",
    },
    confirm: {
      facing: '<strong>{token}</strong> now faces <strong>{direction}</strong>.',
      stateSet: '<strong>{token}</strong> state set to <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> action: <strong>{action}</strong> → state: <strong>{state}</strong>.',
      profileAssigned: 'Profile <strong>{id}</strong> assigned to <strong>{token}</strong>.',
      profileRemoved: 'Profile removed from <strong>{token}</strong>.',
      profileCreated: 'Profile <strong>{id}</strong> created.',
      profileSideSet: 'Profile <strong>{id}</strong>: {state}/{animSet} → side {number}.',
      profileRenamed: 'Profile <strong>{id}</strong> renamed to <strong>{name}</strong>.',
      profileDeleted: 'Profile <strong>{id}</strong> deleted.',
      profileDraftSubmitted: 'Draft for profile <strong>{id}</strong> submitted for GM approval.',
      profileDraftApproved:
        'Profile draft <strong>{id}</strong> approved and added to active profiles.',
      profileDraftRejected: 'Profile draft <strong>{id}</strong> has been rejected.',
      macroInstalled:
        "Global macro '<strong>{name}</strong>' has been created and is visible to all players.",
      configUpdated: 'Settings updated.',
      settingsReset: '<strong>Settings reset to factory defaults.</strong>',
      langSet: 'Language set to {locale}.',
    },
    settings: {
      gridSize: 'Grid Size',
      gridSizeDesc: '{size}px per square',
      moveDistance: 'Move Distance',
      moveDistanceDesc: '{squares} square(s) — {pixels}px per move',
      autoFace: 'Auto-Face on Move',
      humour: 'Humour (Easter Eggs)',
      language: 'Language',
      profileCreationMode: 'Profile Creation Mode',
      on: 'On',
      off: 'Off',
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
      },
      moreInHelp: 'The Help handout lists every command and setting.',
    },
    profiles: {
      none: 'No animated token profiles are configured.',
      noProfile: 'Selected token has no profile assigned.',
      id: 'Profile ID',
      displayName: 'Display Name',
      mappedStates: 'Mapped States',
      noneValue: '(none)',
      personal: 'personal',
      owner: 'Owner',
      submittedBy: 'submitted by',
      approveHint:
        'Use !adam --profile approve &lt;id&gt; to approve or reject &lt;id&gt; to reject.',
    },
    menu: {
      title: 'A.D.A.M. Control Deck',
      movement: 'Movement',
      facing: 'Facing',
      state: 'State',
      stateLabel: 'State',
      facingLabel: 'Facing',
      profileLabel: 'Profile',
      noProfile: 'No profile',
      help: 'Help',
      config: 'Config',
      states: {
        idle: 'Idle',
        combat: 'Combat',
        walk: 'Walk',
        dash: 'Dash',
        sneak: 'Sneak',
        rage: 'Rage',
        spellcasting: 'Spellcast',
        help: 'Help',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Version',
      updatedLabel: 'Updated',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Powered by SIMON.<br>Definitely not called Simon.',
      ready: 'MOD READY',
    },
    buttons: {
      menu: 'Menu',
      help: 'Help',
      settings: 'Settings',
      hideReady: 'Hide at load',
      installMacro: 'Install macro',
      helpHandout: 'Open the Help handout',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> is ready. Select a token and open the menu to move, face and animate it, or install the ADAM-Menu macro for your players.',
    },
    handout: {
      intro:
        'A.D.A.M. moves, turns and animates tokens with chat commands, the control deck menu or buttons in your own journal entries.',
      commands: {
        heading: 'Commands',
        note: 'Type the commands exactly as shown: their words stay in English in every language.',
        colCommand: 'Command',
        colDescription: 'What it does',
      },
      settings: {
        heading: 'Settings',
        body: "Only the GM can change settings. Most can also be set in the Mod's One-Click options.",
        colSetting: 'Setting',
        colCommand: 'Command',
        colDefault: 'Default',
      },
      languages: {
        heading: 'Languages',
        body: 'Choose the language with !adam --config language <code>.',
        switch: 'Click a code to switch to that language.',
        colCode: 'Code',
        colName: 'Language',
        colNative: 'Native name',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Unknown token',
    },
    reference: {
      movement: {
        title: 'Movement',
        note: 'Directions: {directions} (or full names: north, northeast, etc.)',
        move: 'Move the selected token one step.',
      },
      facing: {
        title: 'Facing',
        face: 'Turn the token without moving it.',
      },
      state: {
        title: 'State',
        note: 'States: {states}',
        state: "Set the token's movement or action state.",
        action: 'Another name for <code>--state</code>. Also accepts spellcast and mage-hand.',
      },
      menu: {
        title: 'Menu',
        menu: 'Open the A.D.A.M. control deck for the selected token.',
      },
      config: {
        title: 'Settings (GM)',
        show: 'Show the current settings.',
        gridSize: 'Pixels per grid square (default: 70).',
        moveDistance: 'Squares per move (default: 1).',
        autoFace: 'Turn the token when it moves (default: on).',
        humour: 'Easter egg replies (default: on).',
        language: 'Language of the messages (for example fr, de, ja).',
        profileCreationMode:
          'Who can create profiles: gm-only (default), gm-approved or all-users.',
        reset: 'Put every setting back to its default.',
      },
      profiles: {
        title: 'Animated token profiles',
        note: "A profile links a token's state and facing to the sides of a rollable table token.",
        list: 'List every profile.',
        show: 'Show the profile of the selected token.',
        create: 'Create a new, empty profile.',
        editSide: 'Choose the side shown for a state and facing.',
        rename: 'Rename a profile.',
        delete: 'Delete a profile.',
        assign: 'Give the selected token a profile.',
        remove: 'Take the profile off the selected token.',
      },
      drafts: {
        title: 'Drafts for GM approval',
        draft: 'Send a profile draft for the GM to review.',
        draftSide: 'Choose the side shown for a state and facing in a draft.',
        review: 'List the drafts waiting for review (GM only).',
        approve: 'Approve a draft (GM only).',
        reject: 'Reject a draft (GM only).',
      },
      info: {
        title: 'Information',
        version: 'Show the version.',
        credits: 'Show the credits.',
        help: 'Show this help.',
        installMacro: 'Install the ADAM-Menu macro (GM only).',
      },
      simon: {
        title: 'Easter egg alias',
        move: 'The same as <code>{command} --move</code>.',
        state: 'The same as <code>{command} --state</code>.',
        face: 'The same as <code>{command} --face</code>.',
        action: 'The same as <code>{command} --action</code>.',
      },
      journal: {
        title: 'Control panels in the journal',
        note: 'Put buttons in your own journal entries to make control panels. For example:',
        moveN: 'Move north.',
        moveNw: 'Move north-west.',
        menu: 'Open the control deck.',
      },
    },
    easter: {
      toTheLeft: 'To the left, to the left...',
      notGoingAnywhere: 'A.D.A.M. has determined you are not actually going anywhere.',
      areWeThereYet: 'Are we there yet?',
      sneakSpam: 'Nobody has seen you.<br>Nobody has seen you.<br>Nobody has seen you.',
      helpSpam: "Who's a good owl?",
      rageRage: 'Dorn would approve.',
      simonResponse: "...and don't call me Simon!",
      simonNoSays: 'Simon says what?',
      versionEgg: 'A.D.A.M. v{version}<br><br>Definitely not SIMON.',
    },
  };

  const TRANSLATION$g = {
    titles: {
      error: 'Virhe',
      noTokenSelected: 'Tokenia ei ole valittu',
      tokenError: 'Token-virhe',
      missingDirection: 'Suunta puuttuu',
      invalidDirection: 'Virheellinen suunta',
      missingState: 'Tila puuttuu',
      invalidState: 'Virheellinen tila',
      missingAction: 'Toiminto puuttuu',
      invalidAction: 'Virheellinen toiminto',
      accessDenied: 'Ei oikeuksia',
      invalidValue: 'Virheellinen arvo',
      unknownCommand: 'Tuntematon komento',
      moveError: 'Siirtovirhe',
      macroExists: 'Makro on jo olemassa',
      macroInstalled: 'Makro asennettu',
      invalidUsage: 'Virheellinen käyttö',
      profileAssigned: 'Profiili liitetty',
      profileRemoved: 'Profiili irrotettu',
      unknownProfile: 'Tuntematon profiili',
      configuration: 'Asetukset',
      settingsReset: 'Asetukset palautettu',
      scriptReady: 'Modi valmis',
      versionInfo: 'Versiotiedot',
      creditsTitle: 'Tekijät',
      adamsMenu: 'A.D.A.M.-ohjauspaneeli',
      adamsHelp: 'A.D.A.M.-ohje',
      adamsSettings: 'A.D.A.M.-asetukset',
      profiles: 'Määritetyt profiilit',
      tokenProfile: 'Tokenin profiili',
      success: 'Valmis',
      langSet: 'Kieli asetettu',
      langInvalid: 'Virheellinen kieli',
      profileCreated: 'Profiili luotu',
      profileUpdated: 'Profiili päivitetty',
      profileDeleted: 'Profiili poistettu',
      profileRenamed: 'Profiili nimetty uudelleen',
      draftSubmitted: 'Luonnos lähetetty',
      draftApproved: 'Luonnos hyväksytty',
      draftRejected: 'Luonnos hylätty',
      pendingDrafts: 'Hyväksyntää odottavat profiililuonnokset',
      profileCreationMode: 'Profiilien luontitila',
      draftNotification: 'Profiililuonnos odottaa hyväksyntää',
      welcome: 'Tervetuloa käyttämään A.D.A.M.:ia',
    },
    errors: {
      noTokenSelected:
        'Tokenia ei ole valittu. Valitse ensin token ja napsauta sitten suuntapainiketta.',
      noTokenSelectedStill: 'Tokenia ei ole vieläkään valittu.',
      noTokenSelectedPersistent: 'Sinnikkyytesi on ihailtavaa. Valitse silti ensin token.',
      tokenNotFound: 'Valittua tokenia ei löytynyt.',
      missingDirection:
        'Anna suunta. Esimerkki: <code>!adam --move n</code><br><em>Suunnat: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Tuntematon suunta: <strong>{value}</strong><br><br>Sallitut arvot: n, ne, e, se, s, sw, w, nw (tai koko nimet, kuten north, northeast)',
      missingState: 'Anna tila.<br>Sallitut arvot: {states}',
      invalidState: 'Tuntematon tila: <strong>{value}</strong><br><br>Sallitut arvot: {states}',
      missingAction: 'Anna toiminto. Esimerkkejä: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Tuntematon toiminto: <strong>{value}</strong><br><br>Tunnetut toiminnot: {actions}',
      accessDeniedConfig: 'Vain pelinjohtaja voi muuttaa asetuksia.',
      accessDeniedProfileAssign: 'Vain pelinjohtaja voi liittää profiileja.',
      accessDeniedProfileRemove: 'Vain pelinjohtaja voi irrottaa profiileja.',
      accessDeniedMacro: 'Vain pelinjohtaja voi asentaa makron.',
      accessDeniedReset: 'Vain pelinjohtaja voi palauttaa asetukset.',
      unknownCommand:
        'Tuntematon komento. Kirjoita <code>!adam --help</code>, niin näet käytettävissä olevat komennot.',
      moveFailed: 'Siirto epäonnistui.',
      gridSizeInvalid: 'Ruudukon koon on oltava kokonaisluku väliltä 10–1000 (pikseliä).',
      moveDistanceInvalid: 'Siirtomatkan on oltava kokonaisluku väliltä 1–20 (ruutua).',
      autoFaceInvalid: 'Automaattisen kääntymisen arvon on oltava on tai off.',
      humourInvalid: 'Huumorin arvon on oltava on tai off.',
      langInvalid: 'Virheellinen kieli. Tuetut kielet: {locales}',
      profileUsage:
        'Käyttö: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Käyttö: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Profiilia <strong>{id}</strong> ei ole olemassa. Näet käytettävissä olevat profiilit komennolla <code>!adam --profile list</code>.',
      profileUnknownSub:
        'Tuntematon profiilin alikomento: <strong>{sub}</strong><br><br>Sallitut arvot: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Virheellinen profiilin tunniste: <strong>{id}</strong>. Käytä vain kirjaimia a–z, numeroita, yhdysmerkkejä ja alaviivoja (enintään 50 merkkiä).',
      profileAlreadyExists:
        'Profiili <strong>{id}</strong> on jo olemassa. Muokkaa sitä komennolla <code>!adam --profile edit-side</code> tai poista se ensin.',
      profileNotFound: 'Profiilia <strong>{id}</strong> ei löytynyt.',
      profileCreateUsage:
        'Käyttö: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Käyttö: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Käyttö: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Käyttö: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Käyttö: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Käyttö: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Profiilille <strong>{id}</strong> ei löytynyt hyväksyntää odottavaa luonnosta. Lähetä luonnos komennolla <code>!adam --profile draft</code>.',
      profileGmOnly: 'Vain pelinjohtaja voi luoda profiileja.',
      profileEditGmOnly: 'Vain pelinjohtaja voi muokata tätä profiilia.',
      profileDeleteGmOnly: 'Vain pelinjohtaja voi poistaa tämän profiilin.',
      profileGlobalReadOnly:
        'Profiili <strong>{id}</strong> on yhteinen profiili, ja vain pelinjohtaja voi muokata sitä.',
      profileNotOwned: 'Profiili <strong>{id}</strong> ei ole sinun, joten et voi muokata sitä.',
      profileModeRequiresDraft:
        'Tässä pelissä profiilin luominen vaatii pelinjohtajan hyväksynnän. Lähetä luonnos komennolla <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl:
        'Voit liittää henkilökohtaisia profiileja vain tokeneihin, joita hallitset.',
      profileAssignNotOwned:
        'Voit liittää omia profiilejasi vain tokeneihin, joita hallitset. Profiili <strong>{id}</strong> kuuluu toiselle pelaajalle.',
      profileCreationModeInvalid:
        'Virheellinen profiilien luontitila. Sallitut arvot: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Vain pelinjohtaja voi tarkastaa hyväksyntää odottavat luonnokset.',
      profileApproveGmOnly: 'Vain pelinjohtaja voi hyväksyä profiililuonnoksia.',
      profileRejectGmOnly: 'Vain pelinjohtaja voi hylätä profiililuonnoksia.',
      invalidAnimSet: 'Animaatiosarjan on oltava north tai south.',
      invalidSideNumber: 'Puolen numeron on oltava kokonaisluku, vähintään 1.',
      noDrafts: 'Hyväksyntää odottavia profiililuonnoksia ei ole.',
      profileDraftConflict:
        'Profiilille <strong>{id}</strong> on jo hyväksyntää odottava luonnos, ja se kuuluu toiselle pelaajalle.',
      profileDraftNotGmApproved:
        'Luonnoksia voi lähettää vain, kun profiilien luontitila on <code>gm-approved</code>.',
      profileApproveConflict:
        'Aktiivinen profiili nimeltä <strong>{id}</strong> on jo olemassa. Poista se ennen kuin hyväksyt tämän luonnoksen.',
      macroExists: 'Makro nimeltä ”<strong>{name}</strong>” on jo olemassa.',
      showReadyMessageInvalid: 'Valmis-viestin näyttämisen arvon on oltava on tai off.',
      simonUnknown:
        'Simon ei osaa tehdä tätä: <em>{command}</em><br><br>Kokeile: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> katsoo nyt suuntaan <strong>{direction}</strong>.',
      stateSet: 'Tokenin <strong>{token}</strong> tilaksi asetettiin <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> toiminto: <strong>{action}</strong> → tila: <strong>{state}</strong>.',
      profileAssigned:
        'Profiili <strong>{id}</strong> liitettiin tokeniin <strong>{token}</strong>.',
      profileRemoved: 'Profiili irrotettiin tokenista <strong>{token}</strong>.',
      profileCreated: 'Profiili <strong>{id}</strong> luotiin.',
      profileSideSet: 'Profiili <strong>{id}</strong>: {state}/{animSet} → puoli {number}.',
      profileRenamed: 'Profiilin <strong>{id}</strong> uusi nimi on <strong>{name}</strong>.',
      profileDeleted: 'Profiili <strong>{id}</strong> poistettiin.',
      profileDraftSubmitted:
        'Profiilin <strong>{id}</strong> luonnos lähetettiin pelinjohtajan hyväksyttäväksi.',
      profileDraftApproved:
        'Profiililuonnos <strong>{id}</strong> hyväksyttiin ja lisättiin aktiivisiin profiileihin.',
      profileDraftRejected: 'Profiililuonnos <strong>{id}</strong> hylättiin.',
      macroInstalled:
        'Yhteinen makro ”<strong>{name}</strong>” on luotu, ja se näkyy kaikille pelaajille.',
      configUpdated: 'Asetukset päivitetty.',
      settingsReset: '<strong>Kaikki asetukset palautettiin oletusarvoihin.</strong>',
      langSet: 'Kieleksi asetettiin {locale}.',
    },
    settings: {
      gridSize: 'Ruudukon koko',
      gridSizeDesc: '{size}px ruutua kohden',
      moveDistance: 'Siirtomatka',
      moveDistanceDesc: '{squares} ruutu(a) — {pixels}px siirtoa kohden',
      autoFace: 'Käänny automaattisesti liikkuessa',
      humour: 'Huumori (pääsiäismunat)',
      language: 'Kieli',
      profileCreationMode: 'Profiilien luontitila',
      on: 'Päällä',
      off: 'Pois',
      showReadyMessage: {
        label: 'Näytä valmis-viesti latauksessa',
        desc: 'Kuiskaa pelinjohtajalle lyhyen kortin Valikko-, Ohje- ja Asetukset-painikkeineen aina, kun API-hiekkalaatikko käynnistyy.',
      },
      moreInHelp: 'Ohjemoniste luettelee kaikki komennot ja asetukset.',
    },
    profiles: {
      none: 'Animoitujen tokenien profiileja ei ole määritetty.',
      noProfile: 'Valitulle tokenille ei ole liitetty profiilia.',
      id: 'Profiilin tunniste',
      displayName: 'Näyttönimi',
      mappedStates: 'Liitetyt tilat',
      noneValue: '(ei mitään)',
      personal: 'henkilökohtainen',
      owner: 'Omistaja',
      submittedBy: 'lähettäjä',
      approveHint:
        'Hyväksy komennolla !adam --profile approve &lt;id&gt; tai hylkää komennolla reject &lt;id&gt;.',
    },
    menu: {
      title: 'A.D.A.M.-ohjauspaneeli',
      movement: 'Liike',
      facing: 'Katsesuunta',
      state: 'Tila',
      stateLabel: 'Tila',
      facingLabel: 'Katsesuunta',
      profileLabel: 'Profiili',
      noProfile: 'Ei profiilia',
      help: 'Ohje',
      config: 'Asetukset',
      states: {
        idle: 'Lepo',
        combat: 'Taistelu',
        walk: 'Kävely',
        dash: 'Ryntäys',
        sneak: 'Hiiviskely',
        rage: 'Raivo',
        spellcasting: 'Loitsiminen',
        help: 'Auttaminen',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Versio',
      updatedLabel: 'Päivitetty',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Voimanlähteenä SIMON.<br>Ei todellakaan nimeltään Simon.',
      ready: 'MODI VALMIS',
    },
    buttons: {
      menu: 'Valikko',
      help: 'Ohje',
      settings: 'Asetukset',
      hideReady: 'Piilota latauksessa',
      installMacro: 'Asenna makro',
      helpHandout: 'Avaa ohjemoniste',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> on valmis.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> on valmis. Valitse token ja avaa valikko siirtääksesi, kääntääksesi ja animoidaksesi sitä, tai asenna pelaajillesi ADAM-Menu-makro.',
    },
    handout: {
      intro:
        'A.D.A.M. siirtää, kääntää ja animoi tokeneita chat-komennoilla, ohjauspaneelin valikolla tai omiin päiväkirjamerkintöihisi lisätyillä painikkeilla.',
      commands: {
        heading: 'Komennot',
        note: 'Kirjoita komennot täsmälleen niin kuin ne näkyvät: niiden sanat pysyvät englanniksi kaikilla kielillä.',
        colCommand: 'Komento',
        colDescription: 'Mitä se tekee',
      },
      settings: {
        heading: 'Asetukset',
        body: 'Vain pelinjohtaja voi muuttaa asetuksia. Useimmat voi asettaa myös Modin One-Click-asetuksissa.',
        colSetting: 'Asetus',
        colCommand: 'Komento',
        colDefault: 'Oletus',
      },
      languages: {
        heading: 'Kielet',
        body: 'Valitse kieli komennolla !adam --config language <code>.',
        switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
        colCode: 'Koodi',
        colName: 'Kieli',
        colNative: 'Nimi omalla kielellä',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Tuntematon token',
    },
    reference: {
      movement: {
        title: 'Liike',
        note: 'Suunnat: {directions} (tai koko nimet: north, northeast jne.)',
        move: 'Siirtää valittua tokenia yhden askeleen.',
      },
      facing: {
        title: 'Katsesuunta',
        face: 'Kääntää tokenia siirtämättä sitä.',
      },
      state: {
        title: 'Tila',
        note: 'Tilat: {states}',
        state: 'Asettaa tokenin liike- tai toimintatilan.',
        action:
          'Toinen nimi valinnalle <code>--state</code>. Hyväksyy myös arvot spellcast ja mage-hand.',
      },
      menu: {
        title: 'Valikko',
        menu: 'Avaa valitun tokenin A.D.A.M.-ohjauspaneelin.',
      },
      config: {
        title: 'Asetukset (pelinjohtaja)',
        show: 'Näyttää nykyiset asetukset.',
        gridSize: 'Pikseliä ruudukon ruutua kohden (oletus: 70).',
        moveDistance: 'Ruutuja siirtoa kohden (oletus: 1).',
        autoFace: 'Kääntää tokenin, kun se liikkuu (oletus: on).',
        humour: 'Pääsiäismunavastaukset (oletus: on).',
        language: 'Viestien kieli (esimerkiksi fr, de, ja).',
        profileCreationMode:
          'Kuka voi luoda profiileja: gm-only (oletus), gm-approved tai all-users.',
        reset: 'Palauttaa kaikki asetukset oletusarvoihin.',
      },
      profiles: {
        title: 'Animoitujen tokenien profiilit',
        note: 'Profiili yhdistää tokenin tilan ja katsesuunnan rollable table -tokenin puoliin.',
        list: 'Luettelee kaikki profiilit.',
        show: 'Näyttää valitun tokenin profiilin.',
        create: 'Luo uuden, tyhjän profiilin.',
        editSide: 'Valitsee puolen, joka näytetään tietyllä tilalla ja katsesuunnalla.',
        rename: 'Nimeää profiilin uudelleen.',
        delete: 'Poistaa profiilin.',
        assign: 'Liittää valittuun tokeniin profiilin.',
        remove: 'Irrottaa profiilin valitusta tokenista.',
      },
      drafts: {
        title: 'Luonnokset pelinjohtajan hyväksyttäviksi',
        draft: 'Lähettää profiililuonnoksen pelinjohtajan tarkastettavaksi.',
        draftSide:
          'Valitsee luonnokseen puolen, joka näytetään tietyllä tilalla ja katsesuunnalla.',
        review: 'Luettelee tarkastusta odottavat luonnokset (vain pelinjohtaja).',
        approve: 'Hyväksyy luonnoksen (vain pelinjohtaja).',
        reject: 'Hylkää luonnoksen (vain pelinjohtaja).',
      },
      info: {
        title: 'Tiedot',
        version: 'Näyttää version.',
        credits: 'Näyttää tekijät.',
        help: 'Näyttää tämän ohjeen.',
        installMacro: 'Asentaa ADAM-Menu-makron (vain pelinjohtaja).',
      },
      simon: {
        title: 'Pääsiäismuna-alias',
        move: 'Sama kuin <code>{command} --move</code>.',
        state: 'Sama kuin <code>{command} --state</code>.',
        face: 'Sama kuin <code>{command} --face</code>.',
        action: 'Sama kuin <code>{command} --action</code>.',
      },
      journal: {
        title: 'Ohjauspaneelit päiväkirjassa',
        note: 'Lisää painikkeita omiin päiväkirjamerkintöihisi, niin saat ohjauspaneeleita. Esimerkiksi:',
        moveN: 'Liiku pohjoiseen.',
        moveNw: 'Liiku luoteeseen.',
        menu: 'Avaa ohjauspaneeli.',
      },
    },
  };

  const TRANSLATION$f = {
    titles: {
      error: 'Erreur',
      noTokenSelected: 'Aucun jeton sélectionné',
      tokenError: 'Erreur de jeton',
      missingDirection: 'Direction manquante',
      invalidDirection: 'Direction invalide',
      missingState: 'État manquant',
      invalidState: 'État invalide',
      missingAction: 'Action manquante',
      invalidAction: 'Action invalide',
      accessDenied: 'Accès refusé',
      invalidValue: 'Valeur invalide',
      unknownCommand: 'Commande inconnue',
      moveError: 'Erreur de déplacement',
      macroExists: 'Macro déjà existante',
      macroInstalled: 'Macro installée',
      invalidUsage: 'Syntaxe incorrecte',
      profileAssigned: 'Profil attribué',
      profileRemoved: 'Profil retiré',
      unknownProfile: 'Profil inconnu',
      configuration: 'Réglages',
      settingsReset: 'Réglages réinitialisés',
      scriptReady: 'Mod prêt',
      versionInfo: 'Informations de version',
      creditsTitle: 'Crédits',
      adamsMenu: 'Pupitre de commande A.D.A.M.',
      adamsHelp: 'Aide A.D.A.M.',
      adamsSettings: 'Réglages A.D.A.M.',
      profiles: 'Profils configurés',
      tokenProfile: 'Profil du jeton',
      success: 'C’est fait',
      langSet: 'Langue modifiée',
      langInvalid: 'Langue invalide',
      profileCreated: 'Profil créé',
      profileUpdated: 'Profil mis à jour',
      profileDeleted: 'Profil supprimé',
      profileRenamed: 'Profil renommé',
      draftSubmitted: 'Brouillon envoyé',
      draftApproved: 'Brouillon approuvé',
      draftRejected: 'Brouillon refusé',
      pendingDrafts: 'Brouillons de profil en attente',
      profileCreationMode: 'Création de profils',
      draftNotification: 'Brouillon de profil en attente',
      welcome: 'Bienvenue dans A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Aucun jeton sélectionné. Sélectionnez d’abord un jeton, puis cliquez sur une direction.',
      noTokenSelectedStill: 'Toujours aucun jeton sélectionné.',
      noTokenSelectedPersistent: 'J’admire votre persévérance. Sélectionnez d’abord un jeton.',
      tokenNotFound: 'Le jeton sélectionné est introuvable.',
      missingDirection:
        'Indiquez une direction. Exemple : <code>!adam --move n</code><br><em>Directions : n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Direction inconnue : <strong>{value}</strong><br><br>Valeurs possibles : n, ne, e, se, s, sw, w, nw (ou en toutes lettres, comme north, northeast)',
      missingState: 'Indiquez un état.<br>Valeurs possibles : {states}',
      invalidState: 'État inconnu : <strong>{value}</strong><br><br>Valeurs possibles : {states}',
      missingAction:
        'Indiquez une action. Exemples : help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Action inconnue : <strong>{value}</strong><br><br>Actions connues : {actions}',
      accessDeniedConfig: 'Seul le MJ peut modifier les réglages.',
      accessDeniedProfileAssign: 'Seul le MJ peut attribuer des profils.',
      accessDeniedProfileRemove: 'Seul le MJ peut retirer des profils.',
      accessDeniedMacro: 'Seul le MJ peut installer la macro.',
      accessDeniedReset: 'Seul le MJ peut réinitialiser les réglages.',
      unknownCommand:
        'Commande inconnue. Tapez <code>!adam --help</code> pour voir la liste des commandes.',
      moveFailed: 'Le déplacement a échoué.',
      gridSizeInvalid:
        'La taille de la grille doit être un nombre entier compris entre 10 et 1000 (pixels).',
      moveDistanceInvalid:
        'La distance de déplacement doit être un nombre entier compris entre 1 et 20 (cases).',
      autoFaceInvalid: 'L’orientation automatique accepte seulement on ou off.',
      humourInvalid: 'L’humour accepte seulement on ou off.',
      langInvalid: 'Langue invalide. Langues disponibles : {locales}',
      profileUsage:
        'Syntaxe : <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Syntaxe : <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Le profil <strong>{id}</strong> n’existe pas. Tapez <code>!adam --profile list</code> pour voir les profils disponibles.',
      profileUnknownSub:
        'Sous-commande de profil inconnue : <strong>{sub}</strong><br><br>Valeurs possibles : list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'ID de profil invalide : <strong>{id}</strong>. Utilisez uniquement des lettres, des chiffres, des traits d’union et des tirets bas (50 caractères maximum).',
      profileAlreadyExists:
        'Le profil <strong>{id}</strong> existe déjà. Modifiez-le avec <code>!adam --profile edit-side</code> ou supprimez-le d’abord.',
      profileNotFound: 'Profil <strong>{id}</strong> introuvable.',
      profileCreateUsage:
        'Syntaxe : <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Syntaxe : <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Syntaxe : <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Syntaxe : <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Syntaxe : <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Syntaxe : <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Aucun brouillon en attente pour <strong>{id}</strong>. Envoyez-en un avec <code>!adam --profile draft</code>.',
      profileGmOnly: 'Seul le MJ peut créer des profils.',
      profileEditGmOnly: 'Seul le MJ peut modifier ce profil.',
      profileDeleteGmOnly: 'Seul le MJ peut supprimer ce profil.',
      profileGlobalReadOnly:
        'Le profil <strong>{id}</strong> est un profil global : seul le MJ peut le modifier.',
      profileNotOwned:
        'Le profil <strong>{id}</strong> ne vous appartient pas : vous ne pouvez pas le modifier.',
      profileModeRequiresDraft:
        'Dans cette partie, les nouveaux profils doivent être approuvés par le MJ. Envoyez un brouillon avec <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl:
        'Vous ne pouvez attribuer des profils personnels qu’aux jetons que vous contrôlez.',
      profileAssignNotOwned:
        'Vous ne pouvez attribuer que vos propres profils, et seulement aux jetons que vous contrôlez. Le profil <strong>{id}</strong> appartient à un autre joueur.',
      profileCreationModeInvalid:
        'Mode de création de profils invalide. Valeurs possibles : gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Seul le MJ peut examiner les brouillons en attente.',
      profileApproveGmOnly: 'Seul le MJ peut approuver les brouillons de profil.',
      profileRejectGmOnly: 'Seul le MJ peut refuser les brouillons de profil.',
      invalidAnimSet: 'Le jeu d’animation doit être north ou south.',
      invalidSideNumber: 'Le numéro de face doit être un nombre entier positif (1 ou plus).',
      noDrafts: 'Aucun brouillon de profil en attente.',
      profileDraftConflict:
        'Un brouillon en attente existe déjà pour <strong>{id}</strong> et appartient à un autre joueur.',
      profileDraftNotGmApproved:
        'On ne peut envoyer de brouillons que si le mode de création de profils est <code>gm-approved</code>.',
      profileApproveConflict:
        'Un profil actif nommé <strong>{id}</strong> existe déjà. Supprimez-le avant d’approuver ce brouillon.',
      macroExists: 'Une macro nommée « <strong>{name}</strong> » existe déjà.',
      showReadyMessageInvalid: 'Le message « prêt » accepte seulement on ou off.',
      simonUnknown:
        'Simon ne sait pas faire ça : <em>{command}</em><br><br>Essayez : <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> regarde maintenant vers <strong>{direction}</strong>.',
      stateSet: 'État de <strong>{token}</strong> : <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> – action : <strong>{action}</strong> → état : <strong>{state}</strong>.',
      profileAssigned: 'Profil <strong>{id}</strong> attribué à <strong>{token}</strong>.',
      profileRemoved: 'Profil retiré de <strong>{token}</strong>.',
      profileCreated: 'Profil <strong>{id}</strong> créé.',
      profileSideSet: 'Profil <strong>{id}</strong> : {state}/{animSet} → face {number}.',
      profileRenamed: 'Profil <strong>{id}</strong> renommé en <strong>{name}</strong>.',
      profileDeleted: 'Profil <strong>{id}</strong> supprimé.',
      profileDraftSubmitted:
        'Brouillon du profil <strong>{id}</strong> envoyé au MJ pour approbation.',
      profileDraftApproved:
        'Brouillon de profil <strong>{id}</strong> approuvé et ajouté aux profils actifs.',
      profileDraftRejected: 'Le brouillon du profil <strong>{id}</strong> a été refusé.',
      macroInstalled:
        'La macro globale « <strong>{name}</strong> » a été créée et est visible par tous les joueurs.',
      configUpdated: 'Réglages enregistrés.',
      settingsReset: '<strong>Tous les réglages ont repris leurs valeurs par défaut.</strong>',
      langSet: 'Langue réglée sur {locale}.',
    },
    settings: {
      gridSize: 'Taille de la grille',
      gridSizeDesc: '{size} px par case',
      moveDistance: 'Distance de déplacement',
      moveDistanceDesc: '{squares} case(s) — {pixels} px par déplacement',
      autoFace: 'Orientation automatique en se déplaçant',
      humour: 'Humour (easter eggs)',
      language: 'Langue',
      profileCreationMode: 'Création de profils',
      on: 'Activé',
      off: 'Désactivé',
      showReadyMessage: {
        label: 'Afficher le message « prêt » au chargement',
        desc: 'Chuchote au MJ une petite carte avec les boutons Menu, Aide et Réglages à chaque démarrage du bac à sable de l’API.',
      },
      moreInHelp: 'Le document d’aide liste toutes les commandes et tous les réglages.',
    },
    profiles: {
      none: 'Aucun profil de jeton animé n’est configuré.',
      noProfile: 'Aucun profil n’est attribué au jeton sélectionné.',
      id: 'ID du profil',
      displayName: 'Nom affiché',
      mappedStates: 'États associés',
      noneValue: '(aucun)',
      personal: 'personnel',
      owner: 'Propriétaire',
      submittedBy: 'envoyé par',
      approveHint:
        'Tapez !adam --profile approve &lt;id&gt; pour approuver ou reject &lt;id&gt; pour refuser.',
    },
    menu: {
      title: 'Pupitre de commande A.D.A.M.',
      movement: 'Déplacement',
      facing: 'Orientation',
      state: 'État',
      stateLabel: 'État',
      facingLabel: 'Orientation',
      profileLabel: 'Profil',
      noProfile: 'Aucun profil',
      help: 'Aide',
      config: 'Réglages',
      states: {
        idle: 'Repos',
        combat: 'Combat',
        walk: 'Marche',
        dash: 'Foncer',
        sneak: 'Discrétion',
        rage: 'Rage',
        spellcasting: 'Lancer un sort',
        help: 'Aider',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Version',
      updatedLabel: 'Mis à jour',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Propulsé par SIMON.<br>Qui ne s’appelle surtout pas Simon.',
      ready: 'MOD PRÊT',
    },
    buttons: {
      menu: 'Menu',
      help: 'Aide',
      settings: 'Réglages',
      hideReady: 'Masquer au chargement',
      installMacro: 'Installer la macro',
      helpHandout: 'Ouvrir le document d’aide',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> est prêt.',
      hint: 'Pour voir une petite carte « prêt » à chaque démarrage du bac à sable de l’API, activez « {setting} » dans les Réglages.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> est prêt. Sélectionnez un jeton et ouvrez le menu pour le déplacer, l’orienter et l’animer, ou installez la macro ADAM-Menu pour vos joueurs.',
    },
    handout: {
      intro:
        'A.D.A.M. déplace, oriente et anime les jetons grâce aux commandes de chat, au pupitre de commande ou à des boutons placés dans vos propres entrées de journal.',
      commands: {
        heading: 'Commandes',
        note: 'Tapez les commandes exactement comme indiqué : leurs mots restent en anglais dans toutes les langues.',
        colCommand: 'Commande',
        colDescription: 'Effet',
      },
      settings: {
        heading: 'Réglages',
        body: 'Seul le MJ peut modifier les réglages. La plupart se règlent aussi dans les options One-Click du Mod.',
        colSetting: 'Réglage',
        colCommand: 'Commande',
        colDefault: 'Par défaut',
      },
      languages: {
        heading: 'Langues',
        body: 'Choisissez la langue avec !adam --config language <code>.',
        switch: 'Cliquez sur un code pour passer à cette langue.',
        colCode: 'Code',
        colName: 'Langue',
        colNative: 'Nom d’origine',
      },
    },
    names: {
      token: 'Jeton',
      unknownToken: 'Jeton inconnu',
    },
    reference: {
      movement: {
        title: 'Déplacement',
        note: 'Directions : {directions} (ou en toutes lettres : north, northeast, etc.)',
        move: 'Fait avancer le jeton sélectionné d’un pas.',
      },
      facing: {
        title: 'Orientation',
        face: 'Tourne le jeton sans le déplacer.',
      },
      state: {
        title: 'État',
        note: 'États : {states}',
        state: 'Règle l’état de déplacement ou d’action du jeton.',
        action: 'Autre nom de <code>--state</code>. Accepte aussi spellcast et mage-hand.',
      },
      menu: {
        title: 'Menu',
        menu: 'Ouvre le pupitre de commande A.D.A.M. pour le jeton sélectionné.',
      },
      config: {
        title: 'Réglages (MJ)',
        show: 'Affiche les réglages actuels.',
        gridSize: 'Pixels par case de la grille (par défaut : 70).',
        moveDistance: 'Cases par déplacement (par défaut : 1).',
        autoFace: 'Tourne le jeton dans le sens de son déplacement (par défaut : on).',
        humour: 'Réponses easter eggs (par défaut : on).',
        language: 'Langue des messages (par exemple fr, de, ja).',
        profileCreationMode:
          'Qui peut créer des profils : gm-only (par défaut), gm-approved ou all-users.',
        reset: 'Remet tous les réglages à leur valeur par défaut.',
      },
      profiles: {
        title: 'Profils de jetons animés',
        note: 'Un profil relie l’état et l’orientation d’un jeton aux faces d’un jeton de table aléatoire.',
        list: 'Liste tous les profils.',
        show: 'Affiche le profil du jeton sélectionné.',
        create: 'Crée un nouveau profil vide.',
        editSide: 'Choisit la face affichée pour un état et une orientation.',
        rename: 'Renomme un profil.',
        delete: 'Supprime un profil.',
        assign: 'Attribue un profil au jeton sélectionné.',
        remove: 'Retire le profil du jeton sélectionné.',
      },
      drafts: {
        title: 'Brouillons à faire approuver par le MJ',
        draft: 'Envoie un brouillon de profil au MJ pour examen.',
        draftSide: 'Choisit, dans un brouillon, la face affichée pour un état et une orientation.',
        review: 'Liste les brouillons en attente d’examen (MJ seulement).',
        approve: 'Approuve un brouillon (MJ seulement).',
        reject: 'Refuse un brouillon (MJ seulement).',
      },
      info: {
        title: 'Informations',
        version: 'Affiche la version.',
        credits: 'Affiche les crédits.',
        help: 'Affiche cette aide.',
        installMacro: 'Installe la macro ADAM-Menu (MJ seulement).',
      },
      simon: {
        title: 'Alias easter egg',
        move: 'Identique à <code>{command} --move</code>.',
        state: 'Identique à <code>{command} --state</code>.',
        face: 'Identique à <code>{command} --face</code>.',
        action: 'Identique à <code>{command} --action</code>.',
      },
      journal: {
        title: 'Panneaux de commande dans le journal',
        note: 'Placez des boutons dans vos propres entrées de journal pour vous créer des panneaux de commande. Par exemple :',
        moveN: 'Aller vers le nord.',
        moveNw: 'Aller vers le nord-ouest.',
        menu: 'Ouvrir le pupitre de commande.',
      },
    },
  };

  const TRANSLATION$e = {
    titles: {
      error: 'Fehler',
      noTokenSelected: 'Kein Token ausgewählt',
      tokenError: 'Token-Fehler',
      missingDirection: 'Richtung fehlt',
      invalidDirection: 'Ungültige Richtung',
      missingState: 'Zustand fehlt',
      invalidState: 'Ungültiger Zustand',
      missingAction: 'Aktion fehlt',
      invalidAction: 'Ungültige Aktion',
      accessDenied: 'Zugriff verweigert',
      invalidValue: 'Ungültiger Wert',
      unknownCommand: 'Unbekannter Befehl',
      moveError: 'Bewegungsfehler',
      macroExists: 'Makro schon vorhanden',
      macroInstalled: 'Makro installiert',
      invalidUsage: 'Falsche Verwendung',
      profileAssigned: 'Profil zugewiesen',
      profileRemoved: 'Profil entfernt',
      unknownProfile: 'Unbekanntes Profil',
      configuration: 'Einstellungen',
      settingsReset: 'Einstellungen zurückgesetzt',
      scriptReady: 'Mod bereit',
      versionInfo: 'Versionsinfo',
      creditsTitle: 'Credits',
      adamsMenu: 'A.D.A.M.-Steuerpult',
      adamsHelp: 'A.D.A.M.-Hilfe',
      adamsSettings: 'A.D.A.M.-Einstellungen',
      profiles: 'Eingerichtete Profile',
      tokenProfile: 'Token-Profil',
      success: 'Erledigt',
      langSet: 'Sprache geändert',
      langInvalid: 'Ungültige Sprache',
      profileCreated: 'Profil erstellt',
      profileUpdated: 'Profil aktualisiert',
      profileDeleted: 'Profil gelöscht',
      profileRenamed: 'Profil umbenannt',
      draftSubmitted: 'Entwurf eingereicht',
      draftApproved: 'Entwurf genehmigt',
      draftRejected: 'Entwurf abgelehnt',
      pendingDrafts: 'Offene Profilentwürfe',
      profileCreationMode: 'Wer darf Profile erstellen?',
      draftNotification: 'Neuer Profilentwurf',
      welcome: 'Willkommen bei A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Kein Token ausgewählt. Wähle zuerst einen Token aus und klicke dann auf eine Richtung.',
      noTokenSelectedStill: 'Immer noch kein Token ausgewählt.',
      noTokenSelectedPersistent:
        'Ich bewundere deine Hartnäckigkeit. Wähle zuerst einen Token aus.',
      tokenNotFound: 'Der ausgewählte Token wurde nicht gefunden.',
      missingDirection:
        'Bitte gib eine Richtung an. Beispiel: <code>!adam --move n</code><br><em>Richtungen: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Unbekannte Richtung: <strong>{value}</strong><br><br>Möglich sind: n, ne, e, se, s, sw, w, nw (oder ausgeschrieben, etwa north, northeast)',
      missingState: 'Bitte gib einen Zustand an.<br>Möglich sind: {states}',
      invalidState: 'Unbekannter Zustand: <strong>{value}</strong><br><br>Möglich sind: {states}',
      missingAction:
        'Bitte gib eine Aktion an. Beispiele: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Unbekannte Aktion: <strong>{value}</strong><br><br>Bekannte Aktionen: {actions}',
      accessDeniedConfig: 'Nur die SL kann die Einstellungen ändern.',
      accessDeniedProfileAssign: 'Nur die SL kann Profile zuweisen.',
      accessDeniedProfileRemove: 'Nur die SL kann Profile entfernen.',
      accessDeniedMacro: 'Nur die SL kann das Makro installieren.',
      accessDeniedReset: 'Nur die SL kann die Einstellungen zurücksetzen.',
      unknownCommand:
        'Unbekannter Befehl. Mit <code>!adam --help</code> bekommst du eine Liste aller Befehle.',
      moveFailed: 'Die Bewegung hat nicht geklappt.',
      gridSizeInvalid: 'Die Rastergröße muss eine ganze Zahl zwischen 10 und 1000 (Pixel) sein.',
      moveDistanceInvalid:
        'Die Bewegungsweite muss eine ganze Zahl zwischen 1 und 20 (Felder) sein.',
      autoFaceInvalid: 'Für automatisches Ausrichten gilt nur on oder off.',
      humourInvalid: 'Für Humor gilt nur on oder off.',
      langInvalid: 'Ungültige Sprache. Verfügbar: {locales}',
      profileUsage:
        'Verwendung: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Verwendung: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Das Profil <strong>{id}</strong> gibt es nicht. Mit <code>!adam --profile list</code> siehst du alle Profile.',
      profileUnknownSub:
        'Unbekannter Profil-Unterbefehl: <strong>{sub}</strong><br><br>Möglich sind: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Ungültige Profil-ID: <strong>{id}</strong>. Erlaubt sind nur Buchstaben, Ziffern, Binde- und Unterstriche (höchstens 50 Zeichen).',
      profileAlreadyExists:
        'Das Profil <strong>{id}</strong> gibt es schon. Ändere es mit <code>!adam --profile edit-side</code> oder lösche es zuerst.',
      profileNotFound: 'Profil <strong>{id}</strong> nicht gefunden.',
      profileCreateUsage:
        'Verwendung: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Verwendung: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Verwendung: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Verwendung: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Verwendung: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Verwendung: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Für <strong>{id}</strong> gibt es keinen offenen Entwurf. Reiche einen mit <code>!adam --profile draft</code> ein.',
      profileGmOnly: 'Nur die SL kann Profile erstellen.',
      profileEditGmOnly: 'Nur die SL kann dieses Profil ändern.',
      profileDeleteGmOnly: 'Nur die SL kann dieses Profil löschen.',
      profileGlobalReadOnly:
        'Das Profil <strong>{id}</strong> ist ein globales Profil und kann nur von der SL geändert werden.',
      profileNotOwned:
        'Das Profil <strong>{id}</strong> gehört dir nicht, daher kannst du es nicht ändern.',
      profileModeRequiresDraft:
        'In dieser Runde muss die SL neue Profile genehmigen. Reiche mit <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> einen Entwurf ein.',
      profileAssignNoControl: 'Du kannst persönliche Profile nur Tokens zuweisen, die du steuerst.',
      profileAssignNotOwned:
        'Du kannst nur deine eigenen Profile zuweisen, und nur Tokens, die du steuerst. Das Profil <strong>{id}</strong> gehört jemand anderem.',
      profileCreationModeInvalid:
        'Ungültiger Wert dafür, wer Profile erstellen darf. Möglich sind: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Nur die SL kann offene Entwürfe prüfen.',
      profileApproveGmOnly: 'Nur die SL kann Profilentwürfe genehmigen.',
      profileRejectGmOnly: 'Nur die SL kann Profilentwürfe ablehnen.',
      invalidAnimSet: 'Der Animationssatz muss north oder south sein.',
      invalidSideNumber: 'Die Seitennummer muss eine positive ganze Zahl sein (ab 1).',
      noDrafts: 'Keine offenen Profilentwürfe.',
      profileDraftConflict:
        'Für <strong>{id}</strong> gibt es schon einen offenen Entwurf, und der gehört jemand anderem.',
      profileDraftNotGmApproved:
        'Entwürfe lassen sich nur einreichen, wenn die Profilerstellung auf <code>gm-approved</code> steht.',
      profileApproveConflict:
        'Ein aktives Profil namens <strong>{id}</strong> gibt es schon. Lösche es, bevor du diesen Entwurf genehmigst.',
      macroExists: 'Ein Makro namens „<strong>{name}</strong>“ gibt es schon.',
      showReadyMessageInvalid: 'Für die Bereit-Meldung gilt nur on oder off.',
      simonUnknown:
        'Simon weiß nicht, wie das geht: <em>{command}</em><br><br>Versuch es mit: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> blickt jetzt nach <strong>{direction}</strong>.',
      stateSet: 'Zustand von <strong>{token}</strong> ist jetzt <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> – Aktion: <strong>{action}</strong> → Zustand: <strong>{state}</strong>.',
      profileAssigned: 'Profil <strong>{id}</strong> wurde <strong>{token}</strong> zugewiesen.',
      profileRemoved: 'Profil von <strong>{token}</strong> entfernt.',
      profileCreated: 'Profil <strong>{id}</strong> erstellt.',
      profileSideSet: 'Profil <strong>{id}</strong>: {state}/{animSet} → Seite {number}.',
      profileRenamed: 'Profil <strong>{id}</strong> wurde in <strong>{name}</strong> umbenannt.',
      profileDeleted: 'Profil <strong>{id}</strong> gelöscht.',
      profileDraftSubmitted:
        'Entwurf für das Profil <strong>{id}</strong> wurde der SL zur Genehmigung geschickt.',
      profileDraftApproved:
        'Profilentwurf <strong>{id}</strong> genehmigt und zu den aktiven Profilen hinzugefügt.',
      profileDraftRejected: 'Der Profilentwurf <strong>{id}</strong> wurde abgelehnt.',
      macroInstalled:
        'Das globale Makro „<strong>{name}</strong>“ wurde erstellt und ist für alle Spieler sichtbar.',
      configUpdated: 'Einstellungen gespeichert.',
      settingsReset: '<strong>Alle Einstellungen auf die Standardwerte zurückgesetzt.</strong>',
      langSet: 'Sprache auf {locale} umgestellt.',
    },
    settings: {
      gridSize: 'Rastergröße',
      gridSizeDesc: '{size} px pro Feld',
      moveDistance: 'Bewegungsweite',
      moveDistanceDesc: '{squares} Feld(er) – {pixels} px pro Bewegung',
      autoFace: 'Beim Bewegen automatisch ausrichten',
      humour: 'Humor (Easter Eggs)',
      language: 'Sprache',
      profileCreationMode: 'Wer darf Profile erstellen?',
      on: 'An',
      off: 'Aus',
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Optionen.',
      },
      moreInHelp: 'Im Hilfe-Handout stehen alle Befehle und Einstellungen.',
    },
    profiles: {
      none: 'Es sind keine Profile für animierte Tokens eingerichtet.',
      noProfile: 'Dem ausgewählten Token ist kein Profil zugewiesen.',
      id: 'Profil-ID',
      displayName: 'Anzeigename',
      mappedStates: 'Zugeordnete Zustände',
      noneValue: '(keine)',
      personal: 'persönlich',
      owner: 'Besitzer',
      submittedBy: 'eingereicht von',
      approveHint:
        'Genehmige mit !adam --profile approve &lt;id&gt; oder lehne mit reject &lt;id&gt; ab.',
    },
    menu: {
      title: 'A.D.A.M.-Steuerpult',
      movement: 'Bewegung',
      facing: 'Blickrichtung',
      state: 'Zustand',
      stateLabel: 'Zustand',
      facingLabel: 'Blickrichtung',
      profileLabel: 'Profil',
      noProfile: 'Kein Profil',
      help: 'Hilfe',
      config: 'Optionen',
      states: {
        idle: 'Ruhe',
        combat: 'Kampf',
        walk: 'Gehen',
        dash: 'Spurt',
        sneak: 'Schleichen',
        rage: 'Kampfrausch',
        spellcasting: 'Zaubern',
        help: 'Helfen',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Version',
      updatedLabel: 'Aktualisiert',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Angetrieben von SIMON.<br>Heißt ganz bestimmt nicht Simon.',
      ready: 'MOD BEREIT',
    },
    buttons: {
      menu: 'Menü',
      help: 'Hilfe',
      settings: 'Optionen',
      hideReady: 'Beim Laden ausblenden',
      installMacro: 'Makro installieren',
      helpHandout: 'Hilfe-Handout öffnen',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> ist bereit.',
      hint: 'Wenn du bei jedem Start der API-Sandbox eine kurze Bereit-Karte sehen willst, schalte „{setting}“ in den Einstellungen ein.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> ist bereit. Wähle einen Token aus und öffne das Menü, um ihn zu bewegen, auszurichten und zu animieren, oder installiere das Makro ADAM-Menu für deine Spieler.',
    },
    handout: {
      intro:
        'A.D.A.M. bewegt, dreht und animiert Tokens per Chatbefehl, über das Steuerpult oder über Schaltflächen in deinen eigenen Journaleinträgen.',
      commands: {
        heading: 'Befehle',
        note: 'Gib die Befehle genau so ein, wie sie hier stehen: Ihre Wörter bleiben in jeder Sprache Englisch.',
        colCommand: 'Befehl',
        colDescription: 'Was er macht',
      },
      settings: {
        heading: 'Einstellungen',
        body: 'Nur die SL kann Einstellungen ändern. Die meisten lassen sich auch in den One-Click-Optionen der Mod festlegen.',
        colSetting: 'Einstellung',
        colCommand: 'Befehl',
        colDefault: 'Standard',
      },
      languages: {
        heading: 'Sprachen',
        body: 'Wähle die Sprache mit !adam --config language <code>.',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
        colCode: 'Code',
        colName: 'Sprache',
        colNative: 'Eigenname',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Unbekannter Token',
    },
    reference: {
      movement: {
        title: 'Bewegung',
        note: 'Richtungen: {directions} (oder ausgeschrieben: north, northeast usw.)',
        move: 'Bewegt den ausgewählten Token einen Schritt weiter.',
      },
      facing: {
        title: 'Blickrichtung',
        face: 'Dreht den Token, ohne ihn zu bewegen.',
      },
      state: {
        title: 'Zustand',
        note: 'Zustände: {states}',
        state: 'Setzt den Bewegungs- oder Aktionszustand des Tokens.',
        action: 'Anderer Name für <code>--state</code>. Versteht außerdem spellcast und mage-hand.',
      },
      menu: {
        title: 'Menü',
        menu: 'Öffnet das A.D.A.M.-Steuerpult für den ausgewählten Token.',
      },
      config: {
        title: 'Einstellungen (SL)',
        show: 'Zeigt die aktuellen Einstellungen.',
        gridSize: 'Pixel pro Rasterfeld (Standard: 70).',
        moveDistance: 'Felder pro Bewegung (Standard: 1).',
        autoFace: 'Dreht den Token beim Bewegen in die Laufrichtung (Standard: on).',
        humour: 'Antworten mit Easter Eggs (Standard: on).',
        language: 'Sprache der Meldungen (zum Beispiel fr, de, ja).',
        profileCreationMode:
          'Wer Profile erstellen darf: gm-only (Standard), gm-approved oder all-users.',
        reset: 'Setzt alle Einstellungen auf ihre Standardwerte zurück.',
      },
      profiles: {
        title: 'Profile für animierte Tokens',
        note: 'Ein Profil verknüpft Zustand und Blickrichtung eines Tokens mit den Seiten eines Rollable-Table-Tokens.',
        list: 'Listet alle Profile auf.',
        show: 'Zeigt das Profil des ausgewählten Tokens.',
        create: 'Erstellt ein neues, leeres Profil.',
        editSide: 'Legt fest, welche Seite für einen Zustand und eine Blickrichtung gezeigt wird.',
        rename: 'Benennt ein Profil um.',
        delete: 'Löscht ein Profil.',
        assign: 'Weist dem ausgewählten Token ein Profil zu.',
        remove: 'Entfernt das Profil vom ausgewählten Token.',
      },
      drafts: {
        title: 'Entwürfe zur Genehmigung durch die SL',
        draft: 'Schickt der SL einen Profilentwurf zur Prüfung.',
        draftSide:
          'Legt in einem Entwurf fest, welche Seite für einen Zustand und eine Blickrichtung gezeigt wird.',
        review: 'Listet die Entwürfe auf, die auf Prüfung warten (nur SL).',
        approve: 'Genehmigt einen Entwurf (nur SL).',
        reject: 'Lehnt einen Entwurf ab (nur SL).',
      },
      info: {
        title: 'Informationen',
        version: 'Zeigt die Version.',
        credits: 'Zeigt die Credits.',
        help: 'Zeigt diese Hilfe.',
        installMacro: 'Installiert das Makro ADAM-Menu (nur SL).',
      },
      simon: {
        title: 'Easter-Egg-Alias',
        move: 'Dasselbe wie <code>{command} --move</code>.',
        state: 'Dasselbe wie <code>{command} --state</code>.',
        face: 'Dasselbe wie <code>{command} --face</code>.',
        action: 'Dasselbe wie <code>{command} --action</code>.',
      },
      journal: {
        title: 'Steuerfelder im Journal',
        note: 'Lege Schaltflächen in deinen eigenen Journaleinträgen an und baue dir so Steuerfelder. Zum Beispiel:',
        moveN: 'Nach Norden bewegen.',
        moveNw: 'Nach Nordwesten bewegen.',
        menu: 'Steuerpult öffnen.',
      },
    },
  };

  const TRANSLATION$d = {
    titles: {
      error: 'Σφάλμα',
      noTokenSelected: 'Δεν επιλέχθηκε πιόνι',
      tokenError: 'Σφάλμα πιονιού',
      missingDirection: 'Λείπει η κατεύθυνση',
      invalidDirection: 'Μη έγκυρη κατεύθυνση',
      missingState: 'Λείπει η κατάσταση',
      invalidState: 'Μη έγκυρη κατάσταση',
      missingAction: 'Λείπει η ενέργεια',
      invalidAction: 'Μη έγκυρη ενέργεια',
      accessDenied: 'Άρνηση πρόσβασης',
      invalidValue: 'Μη έγκυρη τιμή',
      unknownCommand: 'Άγνωστη εντολή',
      moveError: 'Σφάλμα μετακίνησης',
      macroExists: 'Η μακροεντολή υπάρχει ήδη',
      macroInstalled: 'Η μακροεντολή εγκαταστάθηκε',
      invalidUsage: 'Μη έγκυρη χρήση',
      profileAssigned: 'Το προφίλ ανατέθηκε',
      profileRemoved: 'Το προφίλ αφαιρέθηκε',
      unknownProfile: 'Άγνωστο προφίλ',
      configuration: 'Ρυθμίσεις',
      settingsReset: 'Επαναφορά ρυθμίσεων',
      scriptReady: 'Το Mod είναι έτοιμο',
      versionInfo: 'Πληροφορίες έκδοσης',
      creditsTitle: 'Συντελεστές',
      adamsMenu: 'Πίνακας ελέγχου A.D.A.M.',
      adamsHelp: 'Βοήθεια A.D.A.M.',
      adamsSettings: 'Ρυθμίσεις A.D.A.M.',
      profiles: 'Διαμορφωμένα προφίλ',
      tokenProfile: 'Προφίλ πιονιού',
      success: 'Επιτυχία',
      langSet: 'Η γλώσσα ορίστηκε',
      langInvalid: 'Μη έγκυρη γλώσσα',
      profileCreated: 'Το προφίλ δημιουργήθηκε',
      profileUpdated: 'Το προφίλ ενημερώθηκε',
      profileDeleted: 'Το προφίλ διαγράφηκε',
      profileRenamed: 'Το προφίλ μετονομάστηκε',
      draftSubmitted: 'Το πρόχειρο υποβλήθηκε',
      draftApproved: 'Το πρόχειρο εγκρίθηκε',
      draftRejected: 'Το πρόχειρο απορρίφθηκε',
      pendingDrafts: 'Εκκρεμή πρόχειρα προφίλ',
      profileCreationMode: 'Λειτουργία δημιουργίας προφίλ',
      draftNotification: 'Εκκρεμεί πρόχειρο προφίλ',
      welcome: 'Καλώς ήρθατε στο A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Δεν επιλέχθηκε πιόνι. Επιλέξτε πρώτα ένα πιόνι και μετά κάντε κλικ σε ένα κουμπί κατεύθυνσης.',
      noTokenSelectedStill: 'Ακόμα δεν έχει επιλεγεί πιόνι.',
      noTokenSelectedPersistent: 'Θαυμάζω την επιμονή σας. Επιλέξτε πρώτα ένα πιόνι.',
      tokenNotFound: 'Το επιλεγμένο πιόνι δεν βρέθηκε.',
      missingDirection:
        'Δώστε μια κατεύθυνση. Παράδειγμα: <code>!adam --move n</code><br><em>Κατευθύνσεις: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Άγνωστη κατεύθυνση: <strong>{value}</strong><br><br>Έγκυρες: n, ne, e, se, s, sw, w, nw (ή πλήρη ονόματα όπως north, northeast)',
      missingState: 'Δώστε μια κατάσταση.<br>Έγκυρες: {states}',
      invalidState: 'Άγνωστη κατάσταση: <strong>{value}</strong><br><br>Έγκυρες: {states}',
      missingAction:
        'Δώστε μια ενέργεια. Παραδείγματα: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Άγνωστη ενέργεια: <strong>{value}</strong><br><br>Γνωστές ενέργειες: {actions}',
      accessDeniedConfig: 'Μόνο ο GM μπορεί να αλλάξει τις ρυθμίσεις.',
      accessDeniedProfileAssign: 'Μόνο ο GM μπορεί να αναθέσει προφίλ.',
      accessDeniedProfileRemove: 'Μόνο ο GM μπορεί να αφαιρέσει προφίλ.',
      accessDeniedMacro: 'Μόνο ο GM μπορεί να εγκαταστήσει τη μακροεντολή.',
      accessDeniedReset: 'Μόνο ο GM μπορεί να επαναφέρει τις ρυθμίσεις.',
      unknownCommand:
        'Άγνωστη εντολή. Δοκιμάστε <code>!adam --help</code> για μια λίστα με τις διαθέσιμες εντολές.',
      moveFailed: 'Η μετακίνηση απέτυχε.',
      gridSizeInvalid:
        'Το μέγεθος του πλέγματος πρέπει να είναι ακέραιος αριθμός μεταξύ 10 και 1000 (pixel).',
      moveDistanceInvalid:
        'Η απόσταση μετακίνησης πρέπει να είναι ακέραιος αριθμός μεταξύ 1 και 20 (τετράγωνα).',
      autoFaceInvalid: 'Η τιμή του αυτόματου προσανατολισμού πρέπει να είναι: on ή off.',
      humourInvalid: 'Η τιμή του χιούμορ πρέπει να είναι: on ή off.',
      langInvalid: 'Μη έγκυρη γλώσσα. Υποστηρίζονται: {locales}',
      profileUsage:
        'Χρήση: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Χρήση: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Το προφίλ <strong>{id}</strong> δεν υπάρχει. Χρησιμοποιήστε <code>!adam --profile list</code> για να δείτε τα διαθέσιμα προφίλ.',
      profileUnknownSub:
        'Άγνωστη υποεντολή προφίλ: <strong>{sub}</strong><br><br>Έγκυρες: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Μη έγκυρο αναγνωριστικό προφίλ: <strong>{id}</strong>. Χρησιμοποιήστε μόνο γράμματα, αριθμούς, παύλες και κάτω παύλες (έως 50 χαρακτήρες).',
      profileAlreadyExists:
        'Το προφίλ <strong>{id}</strong> υπάρχει ήδη. Χρησιμοποιήστε <code>!adam --profile edit-side</code> για να το τροποποιήσετε ή διαγράψτε το πρώτα.',
      profileNotFound: 'Το προφίλ <strong>{id}</strong> δεν βρέθηκε.',
      profileCreateUsage:
        'Χρήση: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Χρήση: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Χρήση: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Χρήση: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Χρήση: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Χρήση: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Δεν βρέθηκε εκκρεμές πρόχειρο για το <strong>{id}</strong>. Υποβάλετε ένα με <code>!adam --profile draft</code>.',
      profileGmOnly: 'Μόνο ο GM μπορεί να δημιουργήσει προφίλ.',
      profileEditGmOnly: 'Μόνο ο GM μπορεί να τροποποιήσει αυτό το προφίλ.',
      profileDeleteGmOnly: 'Μόνο ο GM μπορεί να διαγράψει αυτό το προφίλ.',
      profileGlobalReadOnly:
        'Το προφίλ <strong>{id}</strong> είναι καθολικό προφίλ και μπορεί να τροποποιηθεί μόνο από τον GM.',
      profileNotOwned:
        'Το προφίλ <strong>{id}</strong> δεν σας ανήκει και δεν μπορείτε να το τροποποιήσετε.',
      profileModeRequiresDraft:
        'Σε αυτό το παιχνίδι η δημιουργία προφίλ απαιτεί έγκριση του GM. Χρησιμοποιήστε <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> για να υποβάλετε ένα πρόχειρο.',
      profileAssignNoControl: 'Μπορείτε να αναθέσετε προσωπικά προφίλ μόνο σε πιόνια που ελέγχετε.',
      profileAssignNotOwned:
        'Μπορείτε να αναθέσετε τα δικά σας προφίλ μόνο σε πιόνια που ελέγχετε. Το προφίλ <strong>{id}</strong> ανήκει σε άλλον παίκτη.',
      profileCreationModeInvalid:
        'Μη έγκυρη λειτουργία δημιουργίας προφίλ. Έγκυρες: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Μόνο ο GM μπορεί να ελέγξει τα εκκρεμή πρόχειρα.',
      profileApproveGmOnly: 'Μόνο ο GM μπορεί να εγκρίνει πρόχειρα προφίλ.',
      profileRejectGmOnly: 'Μόνο ο GM μπορεί να απορρίψει πρόχειρα προφίλ.',
      invalidAnimSet: 'Το σετ κινήσεων πρέπει να είναι: north ή south.',
      invalidSideNumber: 'Ο αριθμός πλευράς πρέπει να είναι θετικός ακέραιος (1 ή μεγαλύτερος).',
      noDrafts: 'Δεν υπάρχουν εκκρεμή πρόχειρα προφίλ.',
      profileDraftConflict:
        'Υπάρχει ήδη εκκρεμές πρόχειρο για το <strong>{id}</strong> και ανήκει σε άλλον παίκτη.',
      profileDraftNotGmApproved:
        'Η υποβολή πρόχειρων είναι διαθέσιμη μόνο όταν η λειτουργία δημιουργίας προφίλ είναι <code>gm-approved</code>.',
      profileApproveConflict:
        'Υπάρχει ήδη ενεργό προφίλ με το όνομα <strong>{id}</strong>. Διαγράψτε το πρώτα πριν εγκρίνετε αυτό το πρόχειρο.',
      macroExists: 'Υπάρχει ήδη μακροεντολή με το όνομα «<strong>{name}</strong>».',
      showReadyMessageInvalid: 'Η τιμή του μηνύματος ετοιμότητας πρέπει να είναι: on ή off.',
      simonUnknown:
        'Ο Simon δεν ξέρει να κάνει: <em>{command}</em><br><br>Δοκιμάστε: <code>!simon says move n</code>',
    },
    confirm: {
      facing: 'Το <strong>{token}</strong> κοιτάζει τώρα προς <strong>{direction}</strong>.',
      stateSet: 'Η κατάσταση του <strong>{token}</strong> ορίστηκε σε <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> ενέργεια: <strong>{action}</strong> → κατάσταση: <strong>{state}</strong>.',
      profileAssigned: 'Το προφίλ <strong>{id}</strong> ανατέθηκε στο <strong>{token}</strong>.',
      profileRemoved: 'Το προφίλ αφαιρέθηκε από το <strong>{token}</strong>.',
      profileCreated: 'Το προφίλ <strong>{id}</strong> δημιουργήθηκε.',
      profileSideSet: 'Προφίλ <strong>{id}</strong>: {state}/{animSet} → πλευρά {number}.',
      profileRenamed: 'Το προφίλ <strong>{id}</strong> μετονομάστηκε σε <strong>{name}</strong>.',
      profileDeleted: 'Το προφίλ <strong>{id}</strong> διαγράφηκε.',
      profileDraftSubmitted:
        'Το πρόχειρο για το προφίλ <strong>{id}</strong> υποβλήθηκε για έγκριση από τον GM.',
      profileDraftApproved:
        'Το πρόχειρο προφίλ <strong>{id}</strong> εγκρίθηκε και προστέθηκε στα ενεργά προφίλ.',
      profileDraftRejected: 'Το πρόχειρο προφίλ <strong>{id}</strong> απορρίφθηκε.',
      macroInstalled:
        'Η καθολική μακροεντολή «<strong>{name}</strong>» δημιουργήθηκε και είναι ορατή σε όλους τους παίκτες.',
      configUpdated: 'Οι ρυθμίσεις ενημερώθηκαν.',
      settingsReset: '<strong>Οι ρυθμίσεις επανήλθαν στις εργοστασιακές προεπιλογές.</strong>',
      langSet: 'Η γλώσσα ορίστηκε σε {locale}.',
    },
    settings: {
      gridSize: 'Μέγεθος πλέγματος',
      gridSizeDesc: '{size}px ανά τετράγωνο',
      moveDistance: 'Απόσταση μετακίνησης',
      moveDistanceDesc: '{squares} τετράγωνο/α — {pixels}px ανά μετακίνηση',
      autoFace: 'Αυτόματος προσανατολισμός κατά τη μετακίνηση',
      humour: 'Χιούμορ (κρυφές εκπλήξεις)',
      language: 'Γλώσσα',
      profileCreationMode: 'Λειτουργία δημιουργίας προφίλ',
      on: 'Ενεργό',
      off: 'Ανενεργό',
      showReadyMessage: {
        label: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
        desc: 'Ψιθυρίζει στον GM μια σύντομη κάρτα με τα κουμπιά Μενού, Βοήθεια και Ρυθμίσεις κάθε φορά που ξεκινά το sandbox του API.',
      },
      moreInHelp: 'Το φυλλάδιο Βοήθειας παραθέτει κάθε εντολή και ρύθμιση.',
    },
    profiles: {
      none: 'Δεν έχουν διαμορφωθεί προφίλ κινούμενων πιονιών.',
      noProfile: 'Στο επιλεγμένο πιόνι δεν έχει ανατεθεί προφίλ.',
      id: 'Αναγνωριστικό προφίλ',
      displayName: 'Εμφανιζόμενο όνομα',
      mappedStates: 'Αντιστοιχισμένες καταστάσεις',
      noneValue: '(καμία)',
      personal: 'προσωπικό',
      owner: 'Κάτοχος',
      submittedBy: 'υποβλήθηκε από',
      approveHint:
        'Χρησιμοποιήστε !adam --profile approve &lt;id&gt; για έγκριση ή reject &lt;id&gt; για απόρριψη.',
    },
    menu: {
      title: 'Πίνακας ελέγχου A.D.A.M.',
      movement: 'Κίνηση',
      facing: 'Προσανατολισμός',
      state: 'Κατάσταση',
      stateLabel: 'Κατάσταση',
      facingLabel: 'Προσανατολισμός',
      profileLabel: 'Προφίλ',
      noProfile: 'Χωρίς προφίλ',
      help: 'Βοήθεια',
      config: 'Ρυθμίσεις',
      states: {
        idle: 'Αδράνεια',
        combat: 'Μάχη',
        walk: 'Βάδισμα',
        dash: 'Τρέξιμο',
        sneak: 'Αθόρυβη κίνηση',
        rage: 'Οργή',
        spellcasting: 'Μαγεία',
        help: 'Βοήθεια',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Έκδοση',
      updatedLabel: 'Ενημερώθηκε',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Τον κινεί ο SIMON.<br>Σίγουρα δεν τον λένε Simon.',
      ready: 'ΤΟ MOD ΕΙΝΑΙ ΕΤΟΙΜΟ',
    },
    buttons: {
      menu: 'Μενού',
      help: 'Βοήθεια',
      settings: 'Ρυθμίσεις',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
      installMacro: 'Εγκατάσταση μακροεντολής',
      helpHandout: 'Άνοιγμα φυλλαδίου Βοήθειας',
    },
    ready: {
      body: 'Το <strong>A.D.A.M. {version}</strong> είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    welcome: {
      body: 'Το <strong>A.D.A.M. {version}</strong> είναι έτοιμο. Επιλέξτε ένα πιόνι και ανοίξτε το μενού για να το μετακινήσετε, να το στρέψετε και να το ζωντανέψετε, ή εγκαταστήστε τη μακροεντολή ADAM-Menu για τους παίκτες σας.',
    },
    handout: {
      intro:
        'Το A.D.A.M. μετακινεί, στρέφει και ζωντανεύει πιόνια με εντολές στη συνομιλία, με το μενού του πίνακα ελέγχου ή με κουμπιά στις δικές σας καταχωρίσεις ημερολογίου.',
      commands: {
        heading: 'Εντολές',
        note: 'Πληκτρολογήστε τις εντολές ακριβώς όπως φαίνονται: οι λέξεις τους μένουν στα Αγγλικά σε κάθε γλώσσα.',
        colCommand: 'Εντολή',
        colDescription: 'Τι κάνει',
      },
      settings: {
        heading: 'Ρυθμίσεις',
        body: 'Μόνο ο GM μπορεί να αλλάξει τις ρυθμίσεις. Οι περισσότερες ορίζονται επίσης στις επιλογές One-Click του Mod.',
        colSetting: 'Ρύθμιση',
        colCommand: 'Εντολή',
        colDefault: 'Προεπιλογή',
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Επιλέξτε τη γλώσσα με !adam --config language <code>.',
        switch: 'Κάντε κλικ σε έναν κωδικό για να περάσετε σε αυτή τη γλώσσα.',
        colCode: 'Κωδικός',
        colName: 'Γλώσσα',
        colNative: 'Τοπική ονομασία',
      },
    },
    names: {
      token: 'Πιόνι',
      unknownToken: 'Άγνωστο πιόνι',
    },
    reference: {
      movement: {
        title: 'Κίνηση',
        note: 'Κατευθύνσεις: {directions} (ή πλήρη ονόματα: north, northeast κ.λπ.)',
        move: 'Μετακινεί το επιλεγμένο πιόνι κατά ένα βήμα.',
      },
      facing: {
        title: 'Προσανατολισμός',
        face: 'Στρέφει το πιόνι χωρίς να το μετακινήσει.',
      },
      state: {
        title: 'Κατάσταση',
        note: 'Καταστάσεις: {states}',
        state: 'Ορίζει την κατάσταση κίνησης ή ενέργειας του πιονιού.',
        action: 'Άλλο όνομα για το <code>--state</code>. Δέχεται επίσης spellcast και mage-hand.',
      },
      menu: {
        title: 'Μενού',
        menu: 'Ανοίγει τον πίνακα ελέγχου του A.D.A.M. για το επιλεγμένο πιόνι.',
      },
      config: {
        title: 'Ρυθμίσεις (GM)',
        show: 'Εμφανίζει τις τρέχουσες ρυθμίσεις.',
        gridSize: 'Pixel ανά τετράγωνο του πλέγματος (προεπιλογή: 70).',
        moveDistance: 'Τετράγωνα ανά μετακίνηση (προεπιλογή: 1).',
        autoFace: 'Στρέφει το πιόνι όταν κινείται (προεπιλογή: on).',
        humour: 'Αστείες απαντήσεις, κρυφές εκπλήξεις (προεπιλογή: on).',
        language: 'Γλώσσα των μηνυμάτων (για παράδειγμα fr, de, ja).',
        profileCreationMode:
          'Ποιος μπορεί να δημιουργεί προφίλ: gm-only (προεπιλογή), gm-approved ή all-users.',
        reset: 'Επαναφέρει όλες τις ρυθμίσεις στις προεπιλογές.',
      },
      profiles: {
        title: 'Προφίλ κινούμενων πιονιών',
        note: 'Ένα προφίλ συνδέει την κατάσταση και τον προσανατολισμό ενός πιονιού με τις πλευρές ενός πιονιού από πίνακα ζαριών.',
        list: 'Εμφανίζει όλα τα προφίλ.',
        show: 'Εμφανίζει το προφίλ του επιλεγμένου πιονιού.',
        create: 'Δημιουργεί ένα νέο, κενό προφίλ.',
        editSide: 'Επιλέγει την πλευρά που φαίνεται για μια κατάσταση και έναν προσανατολισμό.',
        rename: 'Μετονομάζει ένα προφίλ.',
        delete: 'Διαγράφει ένα προφίλ.',
        assign: 'Αναθέτει ένα προφίλ στο επιλεγμένο πιόνι.',
        remove: 'Αφαιρεί το προφίλ από το επιλεγμένο πιόνι.',
      },
      drafts: {
        title: 'Πρόχειρα για έγκριση από τον GM',
        draft: 'Στέλνει ένα πρόχειρο προφίλ στον GM για έλεγχο.',
        draftSide:
          'Επιλέγει σε ένα πρόχειρο την πλευρά που φαίνεται για μια κατάσταση και έναν προσανατολισμό.',
        review: 'Εμφανίζει τα πρόχειρα που περιμένουν έλεγχο (μόνο ο GM).',
        approve: 'Εγκρίνει ένα πρόχειρο (μόνο ο GM).',
        reject: 'Απορρίπτει ένα πρόχειρο (μόνο ο GM).',
      },
      info: {
        title: 'Πληροφορίες',
        version: 'Εμφανίζει την έκδοση.',
        credits: 'Εμφανίζει τους συντελεστές.',
        help: 'Εμφανίζει αυτή τη βοήθεια.',
        installMacro: 'Εγκαθιστά τη μακροεντολή ADAM-Menu (μόνο ο GM).',
      },
      simon: {
        title: 'Αστείο ψευδώνυμο',
        move: 'Το ίδιο με το <code>{command} --move</code>.',
        state: 'Το ίδιο με το <code>{command} --state</code>.',
        face: 'Το ίδιο με το <code>{command} --face</code>.',
        action: 'Το ίδιο με το <code>{command} --action</code>.',
      },
      journal: {
        title: 'Πίνακες ελέγχου στο ημερολόγιο',
        note: 'Βάλτε κουμπιά στις δικές σας καταχωρίσεις ημερολογίου για να φτιάξετε πίνακες ελέγχου. Για παράδειγμα:',
        moveN: 'Κίνηση βόρεια.',
        moveNw: 'Κίνηση βορειοδυτικά.',
        menu: 'Ανοίγει τον πίνακα ελέγχου.',
      },
    },
  };

  const TRANSLATION$c = {
    titles: {
      error: 'שגיאה',
      noTokenSelected: 'לא נבחר אסימון',
      tokenError: 'שגיאת אסימון',
      missingDirection: 'חסר כיוון',
      invalidDirection: 'כיוון לא תקין',
      missingState: 'חסר מצב',
      invalidState: 'מצב לא תקין',
      missingAction: 'חסרה פעולה',
      invalidAction: 'פעולה לא תקינה',
      accessDenied: 'אין הרשאה',
      invalidValue: 'ערך לא תקין',
      unknownCommand: 'פקודה לא מוכרת',
      moveError: 'שגיאת תנועה',
      macroExists: 'המאקרו כבר קיים',
      macroInstalled: 'המאקרו הותקן',
      invalidUsage: 'שימוש שגוי',
      profileAssigned: 'הפרופיל הוקצה',
      profileRemoved: 'הפרופיל הוסר',
      unknownProfile: 'פרופיל לא מוכר',
      configuration: 'הגדרות',
      settingsReset: 'ההגדרות אופסו',
      scriptReady: 'המוד מוכן',
      versionInfo: 'פרטי גרסה',
      creditsTitle: 'קרדיטים',
      adamsMenu: 'לוח הבקרה של A.D.A.M.',
      adamsHelp: 'עזרה ל-A.D.A.M.',
      adamsSettings: 'הגדרות A.D.A.M.',
      profiles: 'פרופילים מוגדרים',
      tokenProfile: 'פרופיל האסימון',
      success: 'בוצע',
      langSet: 'השפה הוגדרה',
      langInvalid: 'שפה לא תקינה',
      profileCreated: 'הפרופיל נוצר',
      profileUpdated: 'הפרופיל עודכן',
      profileDeleted: 'הפרופיל נמחק',
      profileRenamed: 'שם הפרופיל שונה',
      draftSubmitted: 'הטיוטה נשלחה',
      draftApproved: 'הטיוטה אושרה',
      draftRejected: 'הטיוטה נדחתה',
      pendingDrafts: 'טיוטות פרופיל שממתינות לאישור',
      profileCreationMode: 'מצב יצירת פרופילים',
      draftNotification: 'טיוטת פרופיל ממתינה לאישור',
      welcome: 'ברוכים הבאים ל-A.D.A.M.',
    },
    errors: {
      noTokenSelected: 'לא נבחר אסימון. בחרו קודם אסימון, ואז לחצו על כפתור כיוון.',
      noTokenSelectedStill: 'עדיין לא נבחר אסימון.',
      noTokenSelectedPersistent: 'ההתמדה שלכם מעוררת הערכה. אבל קודם בחרו אסימון.',
      tokenNotFound: 'האסימון שנבחר לא נמצא.',
      missingDirection:
        'ציינו כיוון. דוגמה: <code>!adam --move n</code><br><em>כיוונים: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'כיוון לא מוכר: <strong>{value}</strong><br><br>ערכים תקינים: n, ne, e, se, s, sw, w, nw (או שמות מלאים כמו north, northeast)',
      missingState: 'ציינו מצב.<br>ערכים תקינים: {states}',
      invalidState: 'מצב לא מוכר: <strong>{value}</strong><br><br>ערכים תקינים: {states}',
      missingAction: 'ציינו פעולה. דוגמאות: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: 'פעולה לא מוכרת: <strong>{value}</strong><br><br>פעולות מוכרות: {actions}',
      accessDeniedConfig: 'רק המנחה יכול לשנות את ההגדרות.',
      accessDeniedProfileAssign: 'רק המנחה יכול להקצות פרופילים.',
      accessDeniedProfileRemove: 'רק המנחה יכול להסיר פרופילים.',
      accessDeniedMacro: 'רק המנחה יכול להתקין את המאקרו.',
      accessDeniedReset: 'רק המנחה יכול לאפס את ההגדרות.',
      unknownCommand:
        'פקודה לא מוכרת. הקלידו <code>!adam --help</code> כדי לראות את רשימת הפקודות הזמינות.',
      moveFailed: 'התנועה נכשלה.',
      gridSizeInvalid: 'גודל הרשת חייב להיות מספר שלם בין 10 ל-1000 (פיקסלים).',
      moveDistanceInvalid: 'מרחק התנועה חייב להיות מספר שלם בין 1 ל-20 (משבצות).',
      autoFaceInvalid: 'ערך הפנייה האוטומטית חייב להיות on או off.',
      humourInvalid: 'ערך ההומור חייב להיות on או off.',
      langInvalid: 'שפה לא תקינה. שפות נתמכות: {locales}',
      profileUsage:
        'שימוש: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'שימוש: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'הפרופיל <strong>{id}</strong> לא קיים. השתמשו ב-<code>!adam --profile list</code> כדי לראות את הפרופילים הזמינים.',
      profileUnknownSub:
        'פקודת משנה לא מוכרת לפרופיל: <strong>{sub}</strong><br><br>ערכים תקינים: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'מזהה פרופיל לא תקין: <strong>{id}</strong>. השתמשו רק באותיות לועזיות, ספרות, מקפים וקווים תחתונים (עד 50 תווים).',
      profileAlreadyExists:
        'הפרופיל <strong>{id}</strong> כבר קיים. השתמשו ב-<code>!adam --profile edit-side</code> כדי לשנות אותו, או מחקו אותו קודם.',
      profileNotFound: 'הפרופיל <strong>{id}</strong> לא נמצא.',
      profileCreateUsage:
        'שימוש: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'שימוש: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'שימוש: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'שימוש: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'שימוש: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'שימוש: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'לא נמצאה טיוטה שממתינה לאישור עבור <strong>{id}</strong>. שלחו טיוטה עם <code>!adam --profile draft</code>.',
      profileGmOnly: 'רק המנחה יכול ליצור פרופילים.',
      profileEditGmOnly: 'רק המנחה יכול לשנות את הפרופיל הזה.',
      profileDeleteGmOnly: 'רק המנחה יכול למחוק את הפרופיל הזה.',
      profileGlobalReadOnly:
        'הפרופיל <strong>{id}</strong> הוא פרופיל משותף, ורק המנחה יכול לשנות אותו.',
      profileNotOwned: 'הפרופיל <strong>{id}</strong> אינו שלכם, ולכן אי אפשר לשנות אותו.',
      profileModeRequiresDraft:
        'במשחק הזה יצירת פרופיל דורשת אישור של המנחה. השתמשו ב-<code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> כדי לשלוח טיוטה.',
      profileAssignNoControl: 'אפשר להקצות פרופילים אישיים רק לאסימונים שבשליטתכם.',
      profileAssignNotOwned:
        'אפשר להקצות את הפרופילים שלכם רק לאסימונים שבשליטתכם. הפרופיל <strong>{id}</strong> שייך לשחקן אחר.',
      profileCreationModeInvalid:
        'מצב יצירת פרופילים לא תקין. ערכים תקינים: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'רק המנחה יכול לעבור על טיוטות שממתינות לאישור.',
      profileApproveGmOnly: 'רק המנחה יכול לאשר טיוטות פרופיל.',
      profileRejectGmOnly: 'רק המנחה יכול לדחות טיוטות פרופיל.',
      invalidAnimSet: 'סט האנימציה חייב להיות north או south.',
      invalidSideNumber: 'מספר הצד חייב להיות מספר שלם, 1 ומעלה.',
      noDrafts: 'אין טיוטות פרופיל שממתינות לאישור.',
      profileDraftConflict:
        'כבר קיימת טיוטה שממתינה לאישור עבור <strong>{id}</strong>, והיא שייכת לשחקן אחר.',
      profileDraftNotGmApproved:
        'אפשר לשלוח טיוטות רק כאשר מצב יצירת הפרופילים הוא <code>gm-approved</code>.',
      profileApproveConflict:
        'כבר קיים פרופיל פעיל בשם <strong>{id}</strong>. מחקו אותו לפני שתאשרו את הטיוטה הזו.',
      macroExists: 'מאקרו בשם "<strong>{name}</strong>" כבר קיים.',
      showReadyMessageInvalid: 'ערך הצגת הודעת המוכנות חייב להיות on או off.',
      simonUnknown:
        'Simon לא יודע איך: <em>{command}</em><br><br>נסו: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> פונה עכשיו לכיוון <strong>{direction}</strong>.',
      stateSet: 'המצב של <strong>{token}</strong> הוגדר ל-<strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> פעולה: <strong>{action}</strong> → מצב: <strong>{state}</strong>.',
      profileAssigned: 'הפרופיל <strong>{id}</strong> הוקצה ל-<strong>{token}</strong>.',
      profileRemoved: 'הפרופיל הוסר מ-<strong>{token}</strong>.',
      profileCreated: 'הפרופיל <strong>{id}</strong> נוצר.',
      profileSideSet: 'פרופיל <strong>{id}</strong>: {state}/{animSet} → צד {number}.',
      profileRenamed: 'שם הפרופיל <strong>{id}</strong> שונה ל-<strong>{name}</strong>.',
      profileDeleted: 'הפרופיל <strong>{id}</strong> נמחק.',
      profileDraftSubmitted: 'טיוטה לפרופיל <strong>{id}</strong> נשלחה לאישור המנחה.',
      profileDraftApproved: 'טיוטת הפרופיל <strong>{id}</strong> אושרה ונוספה לפרופילים הפעילים.',
      profileDraftRejected: 'טיוטת הפרופיל <strong>{id}</strong> נדחתה.',
      macroInstalled:
        'המאקרו המשותף "<strong>{name}</strong>" נוצר, וכל השחקנים יכולים לראות אותו.',
      configUpdated: 'ההגדרות עודכנו.',
      settingsReset: '<strong>כל ההגדרות חזרו לברירות המחדל.</strong>',
      langSet: 'השפה הוגדרה ל-{locale}.',
    },
    settings: {
      gridSize: 'גודל רשת',
      gridSizeDesc: '{size}px למשבצת',
      moveDistance: 'מרחק תנועה',
      moveDistanceDesc: '{squares} משבצות — {pixels}px לכל תנועה',
      autoFace: 'פנייה אוטומטית בתנועה',
      humour: 'הומור (ביצי פסחא)',
      language: 'שפה',
      profileCreationMode: 'מצב יצירת פרופילים',
      on: 'פועל',
      off: 'כבוי',
      showReadyMessage: {
        label: 'הצגת הודעת מוכנות בטעינה',
        desc: 'שולח למנחה בלחישה כרטיס קצר עם הכפתורים תפריט, עזרה והגדרות בכל פעם שארגז החול של ה-API מופעל.',
      },
      moreInHelp: 'דף המידע של העזרה מפרט את כל הפקודות וההגדרות.',
    },
    profiles: {
      none: 'לא הוגדרו פרופילים לאסימונים מונפשים.',
      noProfile: 'לאסימון שנבחר לא הוקצה פרופיל.',
      id: 'מזהה פרופיל',
      displayName: 'שם תצוגה',
      mappedStates: 'מצבים ממופים',
      noneValue: '(אין)',
      personal: 'אישי',
      owner: 'בעלים',
      submittedBy: 'נשלח על ידי',
      approveHint:
        'השתמשו ב-!adam --profile approve &lt;id&gt; כדי לאשר, או ב-reject &lt;id&gt; כדי לדחות.',
    },
    menu: {
      title: 'לוח הבקרה של A.D.A.M.',
      movement: 'תנועה',
      facing: 'כיוון פנייה',
      state: 'מצב',
      stateLabel: 'מצב',
      facingLabel: 'כיוון פנייה',
      profileLabel: 'פרופיל',
      noProfile: 'אין פרופיל',
      help: 'עזרה',
      config: 'הגדרות',
      states: {
        idle: 'מנוחה',
        combat: 'קרב',
        walk: 'הליכה',
        dash: 'ריצה',
        sneak: 'התגנבות',
        rage: 'זעם',
        spellcasting: 'הטלת לחש',
        help: 'סיוע',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'גרסה',
      updatedLabel: 'עודכן',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>מופעל על ידי SIMON.<br>ממש לא נקרא Simon.',
      ready: 'המוד מוכן',
    },
    buttons: {
      menu: 'תפריט',
      help: 'עזרה',
      settings: 'הגדרות',
      hideReady: 'הסתרה בטעינה',
      installMacro: 'התקנת מאקרו',
      helpHandout: 'פתיחת דף המידע של העזרה',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> מוכן.',
      hint: 'כדי לראות כרטיס מוכנות קצר בכל פעם שארגז החול של ה-API מופעל, הפעילו את "{setting}" בהגדרות.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> מוכן. בחרו אסימון ופתחו את התפריט כדי להזיז אותו, לסובב אותו ולהנפיש אותו, או התקינו את המאקרו ADAM-Menu בשביל השחקנים שלכם.',
    },
    handout: {
      intro:
        'A.D.A.M. מזיז, מסובב ומנפיש אסימונים באמצעות פקודות צ׳אט, תפריט לוח הבקרה או כפתורים ברשומות היומן שלכם.',
      commands: {
        heading: 'פקודות',
        note: 'הקלידו את הפקודות בדיוק כפי שהן מופיעות: המילים שלהן נשארות באנגלית בכל השפות.',
        colCommand: 'פקודה',
        colDescription: 'מה היא עושה',
      },
      settings: {
        heading: 'הגדרות',
        body: 'רק המנחה יכול לשנות הגדרות. את רובן אפשר לקבוע גם באפשרויות ה-One-Click של המוד.',
        colSetting: 'הגדרה',
        colCommand: 'פקודה',
        colDefault: 'ברירת מחדל',
      },
      languages: {
        heading: 'שפות',
        body: 'בחרו את השפה עם !adam --config language <code>.',
        switch: 'לחצו על קוד כדי לעבור לשפה הזו.',
        colCode: 'קוד',
        colName: 'שפה',
        colNative: 'שם בשפת המקור',
      },
    },
    names: {
      token: 'אסימון',
      unknownToken: 'אסימון לא מוכר',
    },
    reference: {
      movement: {
        title: 'תנועה',
        note: 'כיוונים: {directions} (או שמות מלאים: north, northeast וכו׳)',
        move: 'מזיז את האסימון שנבחר צעד אחד.',
      },
      facing: {
        title: 'כיוון פנייה',
        face: 'מסובב את האסימון בלי להזיז אותו.',
      },
      state: {
        title: 'מצב',
        note: 'מצבים: {states}',
        state: 'קובע את מצב התנועה או הפעולה של האסימון.',
        action: 'שם נוסף לאפשרות <code>--state</code>. מקבל גם spellcast ו-mage-hand.',
      },
      menu: {
        title: 'תפריט',
        menu: 'פותח את לוח הבקרה של A.D.A.M. לאסימון שנבחר.',
      },
      config: {
        title: 'הגדרות (מנחה)',
        show: 'מציג את ההגדרות הנוכחיות.',
        gridSize: 'פיקסלים למשבצת ברשת (ברירת מחדל: 70).',
        moveDistance: 'משבצות לכל תנועה (ברירת מחדל: 1).',
        autoFace: 'מסובב את האסימון כשהוא זז (ברירת מחדל: on).',
        humour: 'תשובות ביצי פסחא (ברירת מחדל: on).',
        language: 'שפת ההודעות (לדוגמה fr, de, ja).',
        profileCreationMode:
          'מי יכול ליצור פרופילים: gm-only (ברירת מחדל), gm-approved או all-users.',
        reset: 'מחזיר את כל ההגדרות לברירת המחדל.',
      },
      profiles: {
        title: 'פרופילים לאסימונים מונפשים',
        note: 'פרופיל מקשר את המצב וכיוון הפנייה של אסימון לצדדים של אסימון טבלה מתגלגלת (rollable table).',
        list: 'מציג את כל הפרופילים.',
        show: 'מציג את הפרופיל של האסימון שנבחר.',
        create: 'יוצר פרופיל חדש וריק.',
        editSide: 'בוחר איזה צד יוצג למצב ולכיוון פנייה.',
        rename: 'משנה את שם הפרופיל.',
        delete: 'מוחק פרופיל.',
        assign: 'מקצה פרופיל לאסימון שנבחר.',
        remove: 'מסיר את הפרופיל מהאסימון שנבחר.',
      },
      drafts: {
        title: 'טיוטות לאישור המנחה',
        draft: 'שולח טיוטת פרופיל לבדיקת המנחה.',
        draftSide: 'בוחר איזה צד יוצג למצב ולכיוון פנייה בטיוטה.',
        review: 'מציג את הטיוטות שממתינות לבדיקה (מנחה בלבד).',
        approve: 'מאשר טיוטה (מנחה בלבד).',
        reject: 'דוחה טיוטה (מנחה בלבד).',
      },
      info: {
        title: 'מידע',
        version: 'מציג את הגרסה.',
        credits: 'מציג את הקרדיטים.',
        help: 'מציג את העזרה הזו.',
        installMacro: 'מתקין את המאקרו ADAM-Menu (מנחה בלבד).',
      },
      simon: {
        title: 'כינוי ביצת פסחא',
        move: 'כמו <code>{command} --move</code>.',
        state: 'כמו <code>{command} --state</code>.',
        face: 'כמו <code>{command} --face</code>.',
        action: 'כמו <code>{command} --action</code>.',
      },
      journal: {
        title: 'לוחות בקרה ביומן',
        note: 'הוסיפו כפתורים לרשומות היומן שלכם כדי ליצור לוחות בקרה. לדוגמה:',
        moveN: 'תנועה צפונה.',
        moveNw: 'תנועה לצפון-מערב.',
        menu: 'פתיחת לוח הבקרה.',
      },
    },
  };

  const TRANSLATION$b = {
    titles: {
      error: 'Hiba',
      noTokenSelected: 'Nincs kijelölt token',
      tokenError: 'Tokenhiba',
      missingDirection: 'Hiányzó irány',
      invalidDirection: 'Érvénytelen irány',
      missingState: 'Hiányzó állapot',
      invalidState: 'Érvénytelen állapot',
      missingAction: 'Hiányzó művelet',
      invalidAction: 'Érvénytelen művelet',
      accessDenied: 'Hozzáférés megtagadva',
      invalidValue: 'Érvénytelen érték',
      unknownCommand: 'Ismeretlen parancs',
      moveError: 'Mozgatási hiba',
      macroExists: 'A makró már létezik',
      macroInstalled: 'Makró telepítve',
      invalidUsage: 'Érvénytelen használat',
      profileAssigned: 'Profil hozzárendelve',
      profileRemoved: 'Profil eltávolítva',
      unknownProfile: 'Ismeretlen profil',
      configuration: 'Beállítások',
      settingsReset: 'Beállítások visszaállítva',
      scriptReady: 'A mod kész',
      versionInfo: 'Verzióinformáció',
      creditsTitle: 'Készítők',
      adamsMenu: 'A.D.A.M. vezérlőpult',
      adamsHelp: 'A.D.A.M. súgó',
      adamsSettings: 'A.D.A.M. beállítások',
      profiles: 'Beállított profilok',
      tokenProfile: 'Tokenprofil',
      success: 'Sikerült',
      langSet: 'Nyelv beállítva',
      langInvalid: 'Érvénytelen nyelv',
      profileCreated: 'Profil létrehozva',
      profileUpdated: 'Profil frissítve',
      profileDeleted: 'Profil törölve',
      profileRenamed: 'Profil átnevezve',
      draftSubmitted: 'Vázlat beküldve',
      draftApproved: 'Vázlat jóváhagyva',
      draftRejected: 'Vázlat elutasítva',
      pendingDrafts: 'Függőben lévő profilvázlatok',
      profileCreationMode: 'Profillétrehozási mód',
      draftNotification: 'Profilvázlat függőben',
      welcome: 'Üdvözöl az A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Nincs kijelölt token. Előbb jelölj ki egy tokent, majd kattints egy iránygombra.',
      noTokenSelectedStill: 'Még mindig nincs kijelölt token.',
      noTokenSelectedPersistent: 'Csodálom a kitartásodat. Előbb jelölj ki egy tokent.',
      tokenNotFound: 'A kijelölt token nem található.',
      missingDirection:
        'Adj meg egy irányt. Példa: <code>!adam --move n</code><br><em>Irányok: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Ismeretlen irány: <strong>{value}</strong><br><br>Érvényes: n, ne, e, se, s, sw, w, nw (vagy teljes nevek, például north, northeast)',
      missingState: 'Adj meg egy állapotot.<br>Érvényes: {states}',
      invalidState: 'Ismeretlen állapot: <strong>{value}</strong><br><br>Érvényes: {states}',
      missingAction:
        'Adj meg egy műveletet. Példák: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Ismeretlen művelet: <strong>{value}</strong><br><br>Ismert műveletek: {actions}',
      accessDeniedConfig: 'A beállításokat csak a KM módosíthatja.',
      accessDeniedProfileAssign: 'Profilt csak a KM rendelhet hozzá.',
      accessDeniedProfileRemove: 'Profilt csak a KM távolíthat el.',
      accessDeniedMacro: 'A makrót csak a KM telepítheti.',
      accessDeniedReset: 'A beállításokat csak a KM állíthatja vissza.',
      unknownCommand:
        'Ismeretlen parancs. Az elérhető parancsok listájához próbáld ki a <code>!adam --help</code> parancsot.',
      moveFailed: 'A mozgatás nem sikerült.',
      gridSizeInvalid: 'A rácsméretnek 10 és 1000 közötti egész számnak kell lennie (pixel).',
      moveDistanceInvalid:
        'A mozgási távolságnak 1 és 20 közötti egész számnak kell lennie (mező).',
      autoFaceInvalid: 'Az automatikus fordulás értéke csak on vagy off lehet.',
      humourInvalid: 'A humor értéke csak on vagy off lehet.',
      langInvalid: 'Érvénytelen nyelv. Támogatott: {locales}',
      profileUsage:
        'Használat: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Használat: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'A(z) <strong>{id}</strong> profil nem létezik. Az elérhető profilokat a <code>!adam --profile list</code> paranccsal láthatod.',
      profileUnknownSub:
        'Ismeretlen profil-alparancs: <strong>{sub}</strong><br><br>Érvényes: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Érvénytelen profilazonosító: <strong>{id}</strong>. Csak betűket, számokat, kötőjeleket és aláhúzásjeleket használj (legfeljebb 50 karakter).',
      profileAlreadyExists:
        'A(z) <strong>{id}</strong> profil már létezik. Módosítsd a <code>!adam --profile edit-side</code> paranccsal, vagy előbb töröld.',
      profileNotFound: 'A(z) <strong>{id}</strong> profil nem található.',
      profileCreateUsage:
        'Használat: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Használat: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Használat: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Használat: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Használat: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Használat: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Nincs függőben lévő vázlat ehhez: <strong>{id}</strong>. Küldj be egyet a <code>!adam --profile draft</code> paranccsal.',
      profileGmOnly: 'Profilt csak a KM hozhat létre.',
      profileEditGmOnly: 'Ezt a profilt csak a KM módosíthatja.',
      profileDeleteGmOnly: 'Ezt a profilt csak a KM törölheti.',
      profileGlobalReadOnly:
        'A(z) <strong>{id}</strong> profil globális profil, és csak a KM módosíthatja.',
      profileNotOwned: 'A(z) <strong>{id}</strong> profil nem a tiéd, ezért nem módosíthatod.',
      profileModeRequiresDraft:
        'Ebben a játékban a profil létrehozásához a KM jóváhagyása szükséges. Vázlat beküldéséhez használd a <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> parancsot.',
      profileAssignNoControl:
        'Személyes profilt csak az általad irányított tokenekhez rendelhetsz.',
      profileAssignNotOwned:
        'A saját profiljaidat csak az általad irányított tokenekhez rendelheted. A(z) <strong>{id}</strong> profil egy másik játékosé.',
      profileCreationModeInvalid:
        'Érvénytelen profillétrehozási mód. Érvényes: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Csak a KM tekintheti át a függőben lévő vázlatokat.',
      profileApproveGmOnly: 'Csak a KM hagyhatja jóvá a profilvázlatokat.',
      profileRejectGmOnly: 'Csak a KM utasíthatja el a profilvázlatokat.',
      invalidAnimSet: 'Az animációs készlet csak north vagy south lehet.',
      invalidSideNumber: 'Az oldal sorszámának pozitív egész számnak kell lennie (1 vagy nagyobb).',
      noDrafts: 'Nincsenek függőben lévő profilvázlatok.',
      profileDraftConflict:
        'A(z) <strong>{id}</strong> profilhoz már létezik függőben lévő vázlat, és egy másik játékosé.',
      profileDraftNotGmApproved:
        'Vázlatot csak akkor lehet beküldeni, ha a profillétrehozási mód <code>gm-approved</code>.',
      profileApproveConflict:
        'Már létezik <strong>{id}</strong> nevű aktív profil. A vázlat jóváhagyása előtt töröld.',
      macroExists: 'Már létezik „<strong>{name}</strong>” nevű makró.',
      showReadyMessageInvalid: 'A „kész” üzenet értéke csak on vagy off lehet.',
      simonUnknown:
        'Simon nem tudja, hogyan kell ezt: <em>{command}</em><br><br>Próbáld így: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> most erre néz: <strong>{direction}</strong>.',
      stateSet: '<strong>{token}</strong> állapota beállítva: <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> művelet: <strong>{action}</strong> → állapot: <strong>{state}</strong>.',
      profileAssigned:
        'A(z) <strong>{id}</strong> profil hozzárendelve ehhez: <strong>{token}</strong>.',
      profileRemoved: 'Profil eltávolítva innen: <strong>{token}</strong>.',
      profileCreated: 'A(z) <strong>{id}</strong> profil létrehozva.',
      profileSideSet: 'Profil <strong>{id}</strong>: {state}/{animSet} → {number}. oldal.',
      profileRenamed: 'A(z) <strong>{id}</strong> profil új neve: <strong>{name}</strong>.',
      profileDeleted: 'A(z) <strong>{id}</strong> profil törölve.',
      profileDraftSubmitted:
        'A(z) <strong>{id}</strong> profil vázlata beküldve a KM jóváhagyására.',
      profileDraftApproved:
        'A(z) <strong>{id}</strong> profilvázlat jóváhagyva, és hozzáadva az aktív profilokhoz.',
      profileDraftRejected: 'A(z) <strong>{id}</strong> profilvázlat elutasítva.',
      macroInstalled:
        'A(z) „<strong>{name}</strong>” globális makró létrejött, és minden játékos számára látható.',
      configUpdated: 'Beállítások frissítve.',
      settingsReset: '<strong>A beállítások visszaálltak a gyári alapértékekre.</strong>',
      langSet: 'Nyelv beállítva: {locale}.',
    },
    settings: {
      gridSize: 'Rácsméret',
      gridSizeDesc: '{size} px mezőnként',
      moveDistance: 'Mozgási távolság',
      moveDistanceDesc: '{squares} mező – {pixels} px lépésenként',
      autoFace: 'Automatikus fordulás mozgáskor',
      humour: 'Humor (easter eggek)',
      language: 'Nyelv',
      profileCreationMode: 'Profillétrehozási mód',
      on: 'Be',
      off: 'Ki',
      showReadyMessage: {
        label: 'Kész üzenet megjelenítése betöltéskor',
        desc: 'Az API-homokozó minden indításakor rövid kártyát suttog a KM-nek Menü, Súgó és Beállítások gombokkal.',
      },
      moreInHelp: 'A Súgó segédanyag minden parancsot és beállítást felsorol.',
    },
    profiles: {
      none: 'Nincs beállított animált tokenprofil.',
      noProfile: 'A kijelölt tokenhez nincs profil rendelve.',
      id: 'Profilazonosító',
      displayName: 'Megjelenített név',
      mappedStates: 'Hozzárendelt állapotok',
      noneValue: '(nincs)',
      personal: 'személyes',
      owner: 'Tulajdonos',
      submittedBy: 'beküldte:',
      approveHint:
        'Jóváhagyáshoz használd az !adam --profile approve &lt;id&gt;, elutasításhoz a reject &lt;id&gt; parancsot.',
    },
    menu: {
      title: 'A.D.A.M. vezérlőpult',
      movement: 'Mozgás',
      facing: 'Nézési irány',
      state: 'Állapot',
      stateLabel: 'Állapot',
      facingLabel: 'Nézési irány',
      profileLabel: 'Profil',
      noProfile: 'Nincs profil',
      help: 'Súgó',
      config: 'Beállítások',
      states: {
        idle: 'Várakozás',
        combat: 'Harc',
        walk: 'Járás',
        dash: 'Futás',
        sneak: 'Lopakodás',
        rage: 'Dühöngés',
        spellcasting: 'Varázslás',
        help: 'Segítség',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Verzió',
      updatedLabel: 'Frissítve',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Hajtóereje: SIMON.<br>És egészen biztosan nem Simonnak hívják.',
      ready: 'A MOD KÉSZ',
    },
    buttons: {
      menu: 'Menü',
      help: 'Súgó',
      settings: 'Beállítások',
      hideReady: 'Elrejtés betöltéskor',
      installMacro: 'Makró telepítése',
      helpHandout: 'Súgó segédanyag megnyitása',
    },
    ready: {
      body: 'Az <strong>A.D.A.M. {version}</strong> készen áll.',
      hint: 'Ha az API-homokozó minden indításakor szeretnél egy rövid „kész” kártyát látni, kapcsold be a Beállításokban ezt: „{setting}”.',
    },
    welcome: {
      body: 'Az <strong>A.D.A.M. {version}</strong> készen áll. Jelölj ki egy tokent, és nyisd meg a menüt, hogy mozgasd, fordítsd és animáld, vagy telepítsd az ADAM-Menu makrót a játékosaidnak.',
    },
    handout: {
      intro:
        'Az A.D.A.M. csetparancsokkal, a vezérlőpult menüjével vagy a saját naplóbejegyzéseidben lévő gombokkal mozgatja, fordítja és animálja a tokeneket.',
      commands: {
        heading: 'Parancsok',
        note: 'A parancsokat pontosan úgy írd be, ahogy itt látod: a szavaik minden nyelven angolok maradnak.',
        colCommand: 'Parancs',
        colDescription: 'Mit csinál',
      },
      settings: {
        heading: 'Beállítások',
        body: 'A beállításokat csak a KM módosíthatja. A legtöbb a mod One-Click beállításaiban is megadható.',
        colSetting: 'Beállítás',
        colCommand: 'Parancs',
        colDefault: 'Alapértelmezett',
      },
      languages: {
        heading: 'Nyelvek',
        body: 'A nyelvet a !adam --config language <code> paranccsal választhatod ki.',
        switch: 'Kattints egy kódra, hogy arra a nyelvre válts.',
        colCode: 'Kód',
        colName: 'Nyelv',
        colNative: 'Eredeti név',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Ismeretlen token',
    },
    reference: {
      movement: {
        title: 'Mozgás',
        note: 'Irányok: {directions} (vagy teljes nevek: north, northeast stb.)',
        move: 'Egy lépéssel arrébb viszi a kijelölt tokent.',
      },
      facing: {
        title: 'Nézési irány',
        face: 'Elfordítja a tokent anélkül, hogy elmozdítaná.',
      },
      state: {
        title: 'Állapot',
        note: 'Állapotok: {states}',
        state: 'Beállítja a token mozgási vagy cselekvési állapotát.',
        action:
          'A <code>--state</code> másik neve. A spellcast és a mage-hand értéket is elfogadja.',
      },
      menu: {
        title: 'Menü',
        menu: 'Megnyitja az A.D.A.M. vezérlőpultját a kijelölt tokenhez.',
      },
      config: {
        title: 'Beállítások (KM)',
        show: 'Megmutatja a jelenlegi beállításokat.',
        gridSize: 'Pixel rácsmezőnként (alapértelmezés: 70).',
        moveDistance: 'Mező lépésenként (alapértelmezés: 1).',
        autoFace: 'Mozgáskor elfordítja a tokent (alapértelmezés: on).',
        humour: 'Tréfás easter egg válaszok (alapértelmezés: on).',
        language: 'Az üzenetek nyelve (például fr, de, ja).',
        profileCreationMode:
          'Ki hozhat létre profilt: gm-only (alapértelmezés), gm-approved vagy all-users.',
        reset: 'Minden beállítást visszaállít az alapértékre.',
      },
      profiles: {
        title: 'Animált tokenprofilok',
        note: 'A profil a token állapotát és nézési irányát egy dobótáblás token oldalaihoz köti.',
        list: 'Felsorolja az összes profilt.',
        show: 'Megmutatja a kijelölt token profilját.',
        create: 'Új, üres profilt hoz létre.',
        editSide: 'Kiválasztja, melyik oldal látszik egy állapotnál és nézési iránynál.',
        rename: 'Átnevezi a profilt.',
        delete: 'Törli a profilt.',
        assign: 'Profilt rendel a kijelölt tokenhez.',
        remove: 'Leveszi a profilt a kijelölt tokenről.',
      },
      drafts: {
        title: 'Vázlatok a KM jóváhagyására',
        draft: 'Profilvázlatot küld be a KM-nek átnézésre.',
        draftSide:
          'Kiválasztja a vázlatban, melyik oldal látszik egy állapotnál és nézési iránynál.',
        review: 'Felsorolja az átnézésre váró vázlatokat (csak KM).',
        approve: 'Jóváhagy egy vázlatot (csak KM).',
        reject: 'Elutasít egy vázlatot (csak KM).',
      },
      info: {
        title: 'Információ',
        version: 'Megmutatja a verziót.',
        credits: 'Megmutatja a készítőket.',
        help: 'Megmutatja ezt a súgót.',
        installMacro: 'Telepíti az ADAM-Menu makrót (csak KM).',
      },
      simon: {
        title: 'Tréfás álnév',
        move: 'Ugyanaz, mint a <code>{command} --move</code>.',
        state: 'Ugyanaz, mint a <code>{command} --state</code>.',
        face: 'Ugyanaz, mint a <code>{command} --face</code>.',
        action: 'Ugyanaz, mint a <code>{command} --action</code>.',
      },
      journal: {
        title: 'Vezérlőpultok a naplóban',
        note: 'Tegyél gombokat a saját naplóbejegyzéseidbe, és máris vezérlőpultjaid lesznek. Például:',
        moveN: 'Lépés északra.',
        moveNw: 'Lépés északnyugatra.',
        menu: 'Megnyitja a vezérlőpultot.',
      },
    },
  };

  const TRANSLATION$a = {
    titles: {
      error: 'Errore',
      noTokenSelected: 'Nessun token selezionato',
      tokenError: 'Errore del token',
      missingDirection: 'Direzione mancante',
      invalidDirection: 'Direzione non valida',
      missingState: 'Stato mancante',
      invalidState: 'Stato non valido',
      missingAction: 'Azione mancante',
      invalidAction: 'Azione non valida',
      accessDenied: 'Accesso negato',
      invalidValue: 'Valore non valido',
      unknownCommand: 'Comando sconosciuto',
      moveError: 'Errore di movimento',
      macroExists: 'Macro già esistente',
      macroInstalled: 'Macro installata',
      invalidUsage: 'Sintassi errata',
      profileAssigned: 'Profilo assegnato',
      profileRemoved: 'Profilo rimosso',
      unknownProfile: 'Profilo sconosciuto',
      configuration: 'Impostazioni',
      settingsReset: 'Impostazioni ripristinate',
      scriptReady: 'Mod pronta',
      versionInfo: 'Informazioni sulla versione',
      creditsTitle: 'Riconoscimenti',
      adamsMenu: 'Pannello di controllo A.D.A.M.',
      adamsHelp: 'Guida di A.D.A.M.',
      adamsSettings: 'Impostazioni di A.D.A.M.',
      profiles: 'Profili configurati',
      tokenProfile: 'Profilo del token',
      success: 'Fatto',
      langSet: 'Lingua cambiata',
      langInvalid: 'Lingua non valida',
      profileCreated: 'Profilo creato',
      profileUpdated: 'Profilo aggiornato',
      profileDeleted: 'Profilo eliminato',
      profileRenamed: 'Profilo rinominato',
      draftSubmitted: 'Bozza inviata',
      draftApproved: 'Bozza approvata',
      draftRejected: 'Bozza rifiutata',
      pendingDrafts: 'Bozze di profilo in attesa',
      profileCreationMode: 'Creazione dei profili',
      draftNotification: 'Bozza di profilo in attesa',
      welcome: 'Benvenuti in A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Nessun token selezionato. Seleziona prima un token, poi fai clic su una direzione.',
      noTokenSelectedStill: 'Ancora nessun token selezionato.',
      noTokenSelectedPersistent: 'Ammiro la tua tenacia. Seleziona prima un token.',
      tokenNotFound: 'Impossibile trovare il token selezionato.',
      missingDirection:
        'Indica una direzione. Esempio: <code>!adam --move n</code><br><em>Direzioni: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Direzione sconosciuta: <strong>{value}</strong><br><br>Valori ammessi: n, ne, e, se, s, sw, w, nw (o il nome per esteso, come north, northeast)',
      missingState: 'Indica uno stato.<br>Valori ammessi: {states}',
      invalidState: 'Stato sconosciuto: <strong>{value}</strong><br><br>Valori ammessi: {states}',
      missingAction: "Indica un'azione. Esempi: help, spellcast, rage, dash, sneak, idle, combat",
      invalidAction:
        'Azione sconosciuta: <strong>{value}</strong><br><br>Azioni conosciute: {actions}',
      accessDeniedConfig: 'Solo il GM può modificare le impostazioni.',
      accessDeniedProfileAssign: 'Solo il GM può assegnare i profili.',
      accessDeniedProfileRemove: 'Solo il GM può rimuovere i profili.',
      accessDeniedMacro: 'Solo il GM può installare la macro.',
      accessDeniedReset: 'Solo il GM può ripristinare le impostazioni.',
      unknownCommand:
        "Comando sconosciuto. Scrivi <code>!adam --help</code> per vedere l'elenco dei comandi.",
      moveFailed: 'Movimento non riuscito.',
      gridSizeInvalid:
        'La dimensione della griglia deve essere un numero intero tra 10 e 1000 (pixel).',
      moveDistanceInvalid:
        'La distanza di movimento deve essere un numero intero tra 1 e 20 (caselle).',
      autoFaceInvalid: "L'orientamento automatico accetta solo on oppure off.",
      humourInvalid: "L'umorismo accetta solo on oppure off.",
      langInvalid: 'Lingua non valida. Lingue disponibili: {locales}',
      profileUsage:
        'Sintassi: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Sintassi: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Il profilo <strong>{id}</strong> non esiste. Scrivi <code>!adam --profile list</code> per vedere i profili disponibili.',
      profileUnknownSub:
        'Sottocomando di profilo sconosciuto: <strong>{sub}</strong><br><br>Valori ammessi: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'ID profilo non valido: <strong>{id}</strong>. Usa solo lettere, numeri, trattini e trattini bassi (massimo 50 caratteri).',
      profileAlreadyExists:
        'Il profilo <strong>{id}</strong> esiste già. Modificalo con <code>!adam --profile edit-side</code> oppure eliminalo prima.',
      profileNotFound: 'Profilo <strong>{id}</strong> non trovato.',
      profileCreateUsage:
        'Sintassi: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Sintassi: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Sintassi: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Sintassi: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Sintassi: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Sintassi: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Nessuna bozza in attesa per <strong>{id}</strong>. Inviane una con <code>!adam --profile draft</code>.',
      profileGmOnly: 'Solo il GM può creare profili.',
      profileEditGmOnly: 'Solo il GM può modificare questo profilo.',
      profileDeleteGmOnly: 'Solo il GM può eliminare questo profilo.',
      profileGlobalReadOnly:
        'Il profilo <strong>{id}</strong> è un profilo globale e solo il GM può modificarlo.',
      profileNotOwned: 'Il profilo <strong>{id}</strong> non è tuo, quindi non puoi modificarlo.',
      profileModeRequiresDraft:
        'In questa partita i nuovi profili devono essere approvati dal GM. Invia una bozza con <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl: 'Puoi assegnare profili personali solo ai token che controlli.',
      profileAssignNotOwned:
        'Puoi assegnare solo i tuoi profili, e solo ai token che controlli. Il profilo <strong>{id}</strong> appartiene a un altro giocatore.',
      profileCreationModeInvalid:
        'Modalità di creazione dei profili non valida. Valori ammessi: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Solo il GM può esaminare le bozze in attesa.',
      profileApproveGmOnly: 'Solo il GM può approvare le bozze di profilo.',
      profileRejectGmOnly: 'Solo il GM può rifiutare le bozze di profilo.',
      invalidAnimSet: 'Il set di animazione deve essere north oppure south.',
      invalidSideNumber: 'Il numero della faccia deve essere un intero positivo (da 1 in su).',
      noDrafts: 'Nessuna bozza di profilo in attesa.',
      profileDraftConflict:
        'Esiste già una bozza in attesa per <strong>{id}</strong> e appartiene a un altro giocatore.',
      profileDraftNotGmApproved:
        'Si possono inviare bozze solo quando la modalità di creazione dei profili è <code>gm-approved</code>.',
      profileApproveConflict:
        'Esiste già un profilo attivo chiamato <strong>{id}</strong>. Eliminalo prima di approvare questa bozza.',
      macroExists: 'Esiste già una macro chiamata «<strong>{name}</strong>».',
      showReadyMessageInvalid: 'Il messaggio di avvio accetta solo on oppure off.',
      simonUnknown:
        'Simon non sa come fare: <em>{command}</em><br><br>Prova: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> ora guarda verso <strong>{direction}</strong>.',
      stateSet: 'Stato di <strong>{token}</strong>: <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> – azione: <strong>{action}</strong> → stato: <strong>{state}</strong>.',
      profileAssigned: 'Profilo <strong>{id}</strong> assegnato a <strong>{token}</strong>.',
      profileRemoved: 'Profilo rimosso da <strong>{token}</strong>.',
      profileCreated: 'Profilo <strong>{id}</strong> creato.',
      profileSideSet: 'Profilo <strong>{id}</strong>: {state}/{animSet} → faccia {number}.',
      profileRenamed: 'Profilo <strong>{id}</strong> rinominato in <strong>{name}</strong>.',
      profileDeleted: 'Profilo <strong>{id}</strong> eliminato.',
      profileDraftSubmitted:
        'Bozza del profilo <strong>{id}</strong> inviata al GM per l’approvazione.',
      profileDraftApproved:
        'Bozza del profilo <strong>{id}</strong> approvata e aggiunta ai profili attivi.',
      profileDraftRejected: 'La bozza del profilo <strong>{id}</strong> è stata rifiutata.',
      macroInstalled:
        'La macro globale «<strong>{name}</strong>» è stata creata ed è visibile a tutti i giocatori.',
      configUpdated: 'Impostazioni salvate.',
      settingsReset: '<strong>Tutte le impostazioni sono tornate ai valori predefiniti.</strong>',
      langSet: 'Lingua impostata su {locale}.',
    },
    settings: {
      gridSize: 'Dimensione della griglia',
      gridSizeDesc: '{size} px per casella',
      moveDistance: 'Distanza di movimento',
      moveDistanceDesc: '{squares} casella/e — {pixels} px per movimento',
      autoFace: 'Orientamento automatico nel movimento',
      humour: 'Umorismo (easter egg)',
      language: 'Lingua',
      profileCreationMode: 'Creazione dei profili',
      on: 'Attivo',
      off: 'Disattivo',
      showReadyMessage: {
        label: 'Mostra il messaggio di avvio al caricamento',
        desc: "Sussurra al GM una breve scheda con i pulsanti Menu, Guida e Opzioni ogni volta che si avvia la sandbox dell'API.",
      },
      moreInHelp: 'La dispensa della guida elenca tutti i comandi e le impostazioni.',
    },
    profiles: {
      none: 'Nessun profilo di token animato configurato.',
      noProfile: 'Al token selezionato non è assegnato alcun profilo.',
      id: 'ID profilo',
      displayName: 'Nome visualizzato',
      mappedStates: 'Stati associati',
      noneValue: '(nessuno)',
      personal: 'personale',
      owner: 'Proprietario',
      submittedBy: 'inviato da',
      approveHint:
        'Scrivi !adam --profile approve &lt;id&gt; per approvare o reject &lt;id&gt; per rifiutare.',
    },
    menu: {
      title: 'Pannello di controllo A.D.A.M.',
      movement: 'Movimento',
      facing: 'Orientamento',
      state: 'Stato',
      stateLabel: 'Stato',
      facingLabel: 'Orientamento',
      profileLabel: 'Profilo',
      noProfile: 'Nessun profilo',
      help: 'Guida',
      config: 'Opzioni',
      states: {
        idle: 'Fermo',
        combat: 'Combattimento',
        walk: 'Camminare',
        dash: 'Scattare',
        sneak: 'Furtività',
        rage: 'Ira',
        spellcasting: 'Lanciare incantesimo',
        help: 'Aiutare',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Versione',
      updatedLabel: 'Aggiornato',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Alimentato da SIMON.<br>Che di sicuro non si chiama Simon.',
      ready: 'MOD PRONTA',
    },
    buttons: {
      menu: 'Menu',
      help: 'Guida',
      settings: 'Opzioni',
      hideReady: 'Nascondi al caricamento',
      installMacro: 'Installa la macro',
      helpHandout: 'Apri la dispensa della guida',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> è pronta.',
      hint: "Per vedere una breve scheda ogni volta che si avvia la sandbox dell'API, attiva «{setting}» nelle impostazioni.",
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> è pronta. Seleziona un token e apri il menu per muoverlo, orientarlo e animarlo, oppure installa la macro ADAM-Menu per i tuoi giocatori.',
    },
    handout: {
      intro:
        'A.D.A.M. muove, gira e anima i token con comandi in chat, con il pannello di controllo o con pulsanti nelle tue voci del diario.',
      commands: {
        heading: 'Comandi',
        note: 'Scrivi i comandi esattamente come sono indicati: le loro parole restano in inglese in tutte le lingue.',
        colCommand: 'Comando',
        colDescription: 'Cosa fa',
      },
      settings: {
        heading: 'Impostazioni',
        body: 'Solo il GM può modificare le impostazioni. La maggior parte si può impostare anche nelle opzioni One-Click della Mod.',
        colSetting: 'Impostazione',
        colCommand: 'Comando',
        colDefault: 'Predefinito',
      },
      languages: {
        heading: 'Lingue',
        body: 'Scegli la lingua con !adam --config language <code>.',
        switch: 'Fai clic su un codice per passare a quella lingua.',
        colCode: 'Codice',
        colName: 'Lingua',
        colNative: 'Nome originale',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Token sconosciuto',
    },
    reference: {
      movement: {
        title: 'Movimento',
        note: 'Direzioni: {directions} (o il nome per esteso: north, northeast, ecc.)',
        move: 'Sposta il token selezionato di un passo.',
      },
      facing: {
        title: 'Orientamento',
        face: 'Gira il token senza spostarlo.',
      },
      state: {
        title: 'Stato',
        note: 'Stati: {states}',
        state: 'Imposta lo stato di movimento o di azione del token.',
        action: 'Altro nome di <code>--state</code>. Accetta anche spellcast e mage-hand.',
      },
      menu: {
        title: 'Menu',
        menu: 'Apre il pannello di controllo di A.D.A.M. per il token selezionato.',
      },
      config: {
        title: 'Impostazioni (GM)',
        show: 'Mostra le impostazioni attuali.',
        gridSize: 'Pixel per casella della griglia (predefinito: 70).',
        moveDistance: 'Caselle per movimento (predefinito: 1).',
        autoFace: 'Gira il token nella direzione in cui si muove (predefinito: on).',
        humour: 'Risposte easter egg (predefinito: on).',
        language: 'Lingua dei messaggi (per esempio fr, de, ja).',
        profileCreationMode:
          'Chi può creare profili: gm-only (predefinito), gm-approved o all-users.',
        reset: 'Riporta tutte le impostazioni ai valori predefiniti.',
      },
      profiles: {
        title: 'Profili dei token animati',
        note: 'Un profilo collega lo stato e l’orientamento di un token alle facce di un token da tabella casuale.',
        list: 'Elenca tutti i profili.',
        show: 'Mostra il profilo del token selezionato.',
        create: 'Crea un nuovo profilo vuoto.',
        editSide: 'Sceglie la faccia mostrata per uno stato e un orientamento.',
        rename: 'Rinomina un profilo.',
        delete: 'Elimina un profilo.',
        assign: 'Assegna un profilo al token selezionato.',
        remove: 'Toglie il profilo dal token selezionato.',
      },
      drafts: {
        title: 'Bozze da far approvare al GM',
        draft: 'Invia una bozza di profilo al GM perché la esamini.',
        draftSide: 'Sceglie, in una bozza, la faccia mostrata per uno stato e un orientamento.',
        review: 'Elenca le bozze in attesa di esame (solo GM).',
        approve: 'Approva una bozza (solo GM).',
        reject: 'Rifiuta una bozza (solo GM).',
      },
      info: {
        title: 'Informazioni',
        version: 'Mostra la versione.',
        credits: 'Mostra i riconoscimenti.',
        help: 'Mostra questa guida.',
        installMacro: 'Installa la macro ADAM-Menu (solo GM).',
      },
      simon: {
        title: 'Alias easter egg',
        move: 'Uguale a <code>{command} --move</code>.',
        state: 'Uguale a <code>{command} --state</code>.',
        face: 'Uguale a <code>{command} --face</code>.',
        action: 'Uguale a <code>{command} --action</code>.',
      },
      journal: {
        title: 'Pannelli di controllo nel diario',
        note: 'Metti dei pulsanti nelle tue voci del diario per crearti dei pannelli di controllo. Per esempio:',
        moveN: 'Muovi a nord.',
        moveNw: 'Muovi a nord-ovest.',
        menu: 'Apri il pannello di controllo.',
      },
    },
  };

  const TRANSLATION$9 = {
    titles: {
      error: 'エラー',
      noTokenSelected: 'トークン未選択',
      tokenError: 'トークンエラー',
      missingDirection: '方向が未指定',
      invalidDirection: '無効な方向',
      missingState: '状態が未指定',
      invalidState: '無効な状態',
      missingAction: 'アクションが未指定',
      invalidAction: '無効なアクション',
      accessDenied: 'アクセス拒否',
      invalidValue: '無効な値',
      unknownCommand: '不明なコマンド',
      moveError: '移動エラー',
      macroExists: 'マクロが既に存在',
      macroInstalled: 'マクロをインストールしました',
      invalidUsage: '使い方の誤り',
      profileAssigned: 'プロファイルを割り当てました',
      profileRemoved: 'プロファイルを外しました',
      unknownProfile: '不明なプロファイル',
      configuration: '設定',
      settingsReset: '設定のリセット',
      scriptReady: 'Mod 準備完了',
      versionInfo: 'バージョン情報',
      creditsTitle: 'クレジット',
      adamsMenu: 'A.D.A.M. コントロールデッキ',
      adamsHelp: 'A.D.A.M. ヘルプ',
      adamsSettings: 'A.D.A.M. 設定',
      profiles: '設定済みのプロファイル',
      tokenProfile: 'トークンのプロファイル',
      success: '完了',
      langSet: '言語を設定しました',
      langInvalid: '無効な言語',
      profileCreated: 'プロファイルを作成しました',
      profileUpdated: 'プロファイルを更新しました',
      profileDeleted: 'プロファイルを削除しました',
      profileRenamed: 'プロファイル名を変更しました',
      draftSubmitted: '下書きを提出しました',
      draftApproved: '下書きを承認しました',
      draftRejected: '下書きを却下しました',
      pendingDrafts: '承認待ちのプロファイル下書き',
      profileCreationMode: 'プロファイル作成モード',
      draftNotification: 'プロファイル下書きが承認待ち',
      welcome: 'A.D.A.M. へようこそ',
    },
    errors: {
      noTokenSelected:
        'トークンが選択されていません。先にトークンを選択してから、方向ボタンをクリックしてください。',
      noTokenSelectedStill: 'まだトークンが選択されていません。',
      noTokenSelectedPersistent: 'その粘り強さには感服します。まずはトークンを選択してください。',
      tokenNotFound: '選択したトークンが見つかりませんでした。',
      missingDirection:
        '方向を指定してください。例: <code>!adam --move n</code><br><em>方向: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        '不明な方向: <strong>{value}</strong><br><br>有効な値: n, ne, e, se, s, sw, w, nw (または north、northeast などの完全な名前)',
      missingState: '状態を指定してください。<br>有効な値: {states}',
      invalidState: '不明な状態: <strong>{value}</strong><br><br>有効な値: {states}',
      missingAction:
        'アクションを指定してください。例: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        '不明なアクション: <strong>{value}</strong><br><br>使えるアクション: {actions}',
      accessDeniedConfig: '設定を変更できるのは GM だけです。',
      accessDeniedProfileAssign: 'プロファイルを割り当てられるのは GM だけです。',
      accessDeniedProfileRemove: 'プロファイルを外せるのは GM だけです。',
      accessDeniedMacro: 'マクロをインストールできるのは GM だけです。',
      accessDeniedReset: '設定をリセットできるのは GM だけです。',
      unknownCommand:
        '不明なコマンドです。使えるコマンドの一覧は <code>!adam --help</code> で確認してください。',
      moveFailed: '移動できませんでした。',
      gridSizeInvalid: 'グリッドサイズは 10 から 1000 (ピクセル) までの整数で指定してください。',
      moveDistanceInvalid: '移動距離は 1 から 20 (マス) までの整数で指定してください。',
      autoFaceInvalid: '移動時の自動向き変更は on または off で指定してください。',
      humourInvalid: 'ユーモアは on または off で指定してください。',
      langInvalid: '無効な言語です。対応している言語: {locales}',
      profileUsage:
        '使い方: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: '使い方: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'プロファイル <strong>{id}</strong> は存在しません。使えるプロファイルは <code>!adam --profile list</code> で確認してください。',
      profileUnknownSub:
        '不明なプロファイルのサブコマンド: <strong>{sub}</strong><br><br>有効な値: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        '無効なプロファイル ID: <strong>{id}</strong>。半角英字、数字、ハイフン、アンダースコアだけを使ってください (最大 50 文字)。',
      profileAlreadyExists:
        'プロファイル <strong>{id}</strong> は既に存在します。変更するには <code>!adam --profile edit-side</code> を使うか、先に削除してください。',
      profileNotFound: 'プロファイル <strong>{id}</strong> が見つかりません。',
      profileCreateUsage:
        '使い方: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        '使い方: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        '使い方: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: '使い方: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        '使い方: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        '使い方: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        '<strong>{id}</strong> の承認待ちの下書きはありません。<code>!adam --profile draft</code> で提出してください。',
      profileGmOnly: 'プロファイルを作成できるのは GM だけです。',
      profileEditGmOnly: 'このプロファイルを変更できるのは GM だけです。',
      profileDeleteGmOnly: 'このプロファイルを削除できるのは GM だけです。',
      profileGlobalReadOnly:
        'プロファイル <strong>{id}</strong> は共通プロファイルのため、GM だけが変更できます。',
      profileNotOwned:
        'プロファイル <strong>{id}</strong> はあなたのものではないため、変更できません。',
      profileModeRequiresDraft:
        'このゲームでは、プロファイルの作成に GM の承認が必要です。<code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> で下書きを提出してください。',
      profileAssignNoControl:
        '個人プロファイルは、自分が操作できるトークンにだけ割り当てられます。',
      profileAssignNotOwned:
        '自分のプロファイルは、自分が操作できるトークンにだけ割り当てられます。プロファイル <strong>{id}</strong> は別のプレイヤーのものです。',
      profileCreationModeInvalid:
        '無効なプロファイル作成モードです。有効な値: gm-only, gm-approved, all-users',
      profileReviewGmOnly: '承認待ちの下書きを確認できるのは GM だけです。',
      profileApproveGmOnly: 'プロファイルの下書きを承認できるのは GM だけです。',
      profileRejectGmOnly: 'プロファイルの下書きを却下できるのは GM だけです。',
      invalidAnimSet: 'アニメーションセットは north または south で指定してください。',
      invalidSideNumber: '面の番号は 1 以上の整数で指定してください。',
      noDrafts: '承認待ちのプロファイル下書きはありません。',
      profileDraftConflict:
        '<strong>{id}</strong> の承認待ちの下書きが既にあり、別のプレイヤーのものです。',
      profileDraftNotGmApproved:
        '下書きを提出できるのは、プロファイル作成モードが <code>gm-approved</code> のときだけです。',
      profileApproveConflict:
        '<strong>{id}</strong> という名前の有効なプロファイルが既に存在します。この下書きを承認する前に、そのプロファイルを削除してください。',
      macroExists: '「<strong>{name}</strong>」という名前のマクロは既に存在します。',
      showReadyMessageInvalid:
        '読み込み時の準備完了メッセージは on または off で指定してください。',
      simonUnknown:
        'Simon にはそのやり方がわかりません: <em>{command}</em><br><br>こう試してみてください: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> は <strong>{direction}</strong> を向きました。',
      stateSet: '<strong>{token}</strong> の状態を <strong>{state}</strong> にしました。',
      actionSet:
        '<strong>{token}</strong> のアクション: <strong>{action}</strong> → 状態: <strong>{state}</strong>。',
      profileAssigned:
        'プロファイル <strong>{id}</strong> を <strong>{token}</strong> に割り当てました。',
      profileRemoved: '<strong>{token}</strong> からプロファイルを外しました。',
      profileCreated: 'プロファイル <strong>{id}</strong> を作成しました。',
      profileSideSet: 'プロファイル <strong>{id}</strong>: {state}/{animSet} → 面 {number}。',
      profileRenamed:
        'プロファイル <strong>{id}</strong> の名前を <strong>{name}</strong> に変更しました。',
      profileDeleted: 'プロファイル <strong>{id}</strong> を削除しました。',
      profileDraftSubmitted:
        'プロファイル <strong>{id}</strong> の下書きを提出しました。GM の承認を待っています。',
      profileDraftApproved:
        'プロファイルの下書き <strong>{id}</strong> を承認し、有効なプロファイルに追加しました。',
      profileDraftRejected: 'プロファイルの下書き <strong>{id}</strong> を却下しました。',
      macroInstalled:
        '共通マクロ「<strong>{name}</strong>」を作成しました。すべてのプレイヤーが使えます。',
      configUpdated: '設定を更新しました。',
      settingsReset: '<strong>設定を初期値に戻しました。</strong>',
      langSet: '言語を {locale} に設定しました。',
    },
    settings: {
      gridSize: 'グリッドサイズ',
      gridSizeDesc: '1 マスあたり {size}px',
      moveDistance: '移動距離',
      moveDistanceDesc: '{squares} マス — 1 回の移動につき {pixels}px',
      autoFace: '移動時に自動で向きを変える',
      humour: 'ユーモア (イースターエッグ)',
      language: '言語',
      profileCreationMode: 'プロファイル作成モード',
      on: 'オン',
      off: 'オフ',
      showReadyMessage: {
        label: '読み込み時に準備完了メッセージを表示',
        desc: 'API サンドボックスが起動するたびに、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にウィスパーで送ります。',
      },
      moreInHelp: 'すべてのコマンドと設定は、ヘルプのハンドアウトに載っています。',
    },
    profiles: {
      none: 'アニメーショントークンのプロファイルは設定されていません。',
      noProfile: '選択したトークンにはプロファイルが割り当てられていません。',
      id: 'プロファイル ID',
      displayName: '表示名',
      mappedStates: '割り当て済みの状態',
      noneValue: '(なし)',
      personal: '個人',
      owner: '所有者',
      submittedBy: '提出者',
      approveHint:
        '承認するには !adam --profile approve &lt;id&gt;、却下するには reject &lt;id&gt; を使います。',
    },
    menu: {
      title: 'A.D.A.M. コントロールデッキ',
      movement: '移動',
      facing: '向き',
      state: '状態',
      stateLabel: '状態',
      facingLabel: '向き',
      profileLabel: 'プロファイル',
      noProfile: 'プロファイルなし',
      help: 'ヘルプ',
      config: '設定',
      states: {
        idle: '待機',
        combat: '戦闘',
        walk: '歩行',
        dash: '早足',
        sneak: '忍び足',
        rage: '激怒',
        spellcasting: '呪文発動',
        help: '援護',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'バージョン',
      updatedLabel: '更新日',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>SIMON 搭載。<br>断じて Simon という名前ではありません。',
      ready: 'MOD 準備完了',
    },
    buttons: {
      menu: 'メニュー',
      help: 'ヘルプ',
      settings: '設定',
      hideReady: '読み込み時に隠す',
      installMacro: 'マクロをインストール',
      helpHandout: 'ヘルプのハンドアウトを開く',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> の準備ができました。',
      hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> の準備ができました。トークンを選択してメニューを開くと、移動、向きの変更、アニメーションができます。プレイヤー用に ADAM-Menu マクロをインストールすることもできます。',
    },
    handout: {
      intro:
        'A.D.A.M. は、チャットコマンド、コントロールデッキのメニュー、または自分のジャーナル項目に置いたボタンで、トークンを移動、回転、アニメーションさせます。',
      commands: {
        heading: 'コマンド',
        note: 'コマンドは表示どおりに入力してください。コマンドの単語は、どの言語でも英語のままです。',
        colCommand: 'コマンド',
        colDescription: '機能',
      },
      settings: {
        heading: '設定',
        body: '設定を変更できるのは GM だけです。ほとんどの設定は Mod のワンクリック設定でも変更できます。',
        colSetting: '設定',
        colCommand: 'コマンド',
        colDefault: '初期値',
      },
      languages: {
        heading: '言語',
        body: '!adam --config language <code> で言語を選びます。',
        switch: 'コードをクリックすると、その言語に切り替わります。',
        colCode: 'コード',
        colName: '言語',
        colNative: '現地語での名前',
      },
    },
    names: {
      token: 'トークン',
      unknownToken: '不明なトークン',
    },
    reference: {
      movement: {
        title: '移動',
        note: '方向: {directions} (または north、northeast などの完全な名前)',
        move: '選択したトークンを 1 歩移動させます。',
      },
      facing: {
        title: '向き',
        face: 'トークンを移動させずに向きだけを変えます。',
      },
      state: {
        title: '状態',
        note: '状態: {states}',
        state: 'トークンの移動やアクションの状態を設定します。',
        action: '<code>--state</code> の別名です。spellcast と mage-hand も使えます。',
      },
      menu: {
        title: 'メニュー',
        menu: '選択したトークンの A.D.A.M. コントロールデッキを開きます。',
      },
      config: {
        title: '設定 (GM)',
        show: '現在の設定を表示します。',
        gridSize: 'グリッド 1 マスあたりのピクセル数 (初期値: 70)。',
        moveDistance: '1 回の移動で進むマス数 (初期値: 1)。',
        autoFace: '移動したときにトークンの向きを変えます (初期値: on)。',
        humour: 'イースターエッグの返答 (初期値: on)。',
        language: 'メッセージの言語 (例: fr、de、ja)。',
        profileCreationMode:
          'プロファイルを作成できる人: gm-only (初期値)、gm-approved、all-users。',
        reset: 'すべての設定を初期値に戻します。',
      },
      profiles: {
        title: 'アニメーショントークンのプロファイル',
        note: 'プロファイルは、トークンの状態と向きを、ローラブルテーブルトークンの面に結び付けます。',
        list: 'すべてのプロファイルを一覧表示します。',
        show: '選択したトークンのプロファイルを表示します。',
        create: '空のプロファイルを新しく作成します。',
        editSide: '状態と向きごとに表示する面を選びます。',
        rename: 'プロファイルの名前を変更します。',
        delete: 'プロファイルを削除します。',
        assign: '選択したトークンにプロファイルを割り当てます。',
        remove: '選択したトークンからプロファイルを外します。',
      },
      drafts: {
        title: 'GM の承認を受ける下書き',
        draft: 'プロファイルの下書きを GM の確認に回します。',
        draftSide: '下書きで、状態と向きごとに表示する面を選びます。',
        review: '確認待ちの下書きを一覧表示します (GM のみ)。',
        approve: '下書きを承認します (GM のみ)。',
        reject: '下書きを却下します (GM のみ)。',
      },
      info: {
        title: '情報',
        version: 'バージョンを表示します。',
        credits: 'クレジットを表示します。',
        help: 'このヘルプを表示します。',
        installMacro: 'ADAM-Menu マクロをインストールします (GM のみ)。',
      },
      simon: {
        title: 'イースターエッグの別名',
        move: '<code>{command} --move</code> と同じです。',
        state: '<code>{command} --state</code> と同じです。',
        face: '<code>{command} --face</code> と同じです。',
        action: '<code>{command} --action</code> と同じです。',
      },
      journal: {
        title: 'ジャーナルに置くコントロールパネル',
        note: '自分のジャーナル項目にボタンを置くと、コントロールパネルを作れます。例:',
        moveN: '北へ移動します。',
        moveNw: '北西へ移動します。',
        menu: 'コントロールデッキを開きます。',
      },
    },
  };

  const TRANSLATION$8 = {
    titles: {
      error: '오류',
      noTokenSelected: '선택된 토큰 없음',
      tokenError: '토큰 오류',
      missingDirection: '방향 없음',
      invalidDirection: '잘못된 방향',
      missingState: '상태 없음',
      invalidState: '잘못된 상태',
      missingAction: '행동 없음',
      invalidAction: '잘못된 행동',
      accessDenied: '권한 없음',
      invalidValue: '잘못된 값',
      unknownCommand: '알 수 없는 명령어',
      moveError: '이동 오류',
      macroExists: '이미 있는 매크로',
      macroInstalled: '매크로 설치됨',
      invalidUsage: '잘못된 사용법',
      profileAssigned: '프로필 할당됨',
      profileRemoved: '프로필 해제됨',
      unknownProfile: '알 수 없는 프로필',
      configuration: '설정',
      settingsReset: '설정 초기화',
      scriptReady: '모드 준비 완료',
      versionInfo: '버전 정보',
      creditsTitle: '크레딧',
      adamsMenu: 'A.D.A.M. 컨트롤 데크',
      adamsHelp: 'A.D.A.M. 도움말',
      adamsSettings: 'A.D.A.M. 설정',
      profiles: '설정된 프로필',
      tokenProfile: '토큰 프로필',
      success: '완료',
      langSet: '언어 설정됨',
      langInvalid: '잘못된 언어',
      profileCreated: '프로필 생성됨',
      profileUpdated: '프로필 업데이트됨',
      profileDeleted: '프로필 삭제됨',
      profileRenamed: '프로필 이름 변경됨',
      draftSubmitted: '초안 제출됨',
      draftApproved: '초안 승인됨',
      draftRejected: '초안 거절됨',
      pendingDrafts: '승인 대기 중인 프로필 초안',
      profileCreationMode: '프로필 생성 모드',
      draftNotification: '프로필 초안 승인 대기 중',
      welcome: 'A.D.A.M.에 오신 것을 환영합니다',
    },
    errors: {
      noTokenSelected: '선택된 토큰이 없습니다. 먼저 토큰을 선택한 다음 방향 버튼을 클릭하세요.',
      noTokenSelectedStill: '아직도 선택된 토큰이 없습니다.',
      noTokenSelectedPersistent: '그 끈기는 정말 대단하네요. 먼저 토큰을 선택하세요.',
      tokenNotFound: '선택한 토큰을 찾을 수 없습니다.',
      missingDirection:
        '방향을 지정하세요. 예: <code>!adam --move n</code><br><em>방향: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        '알 수 없는 방향: <strong>{value}</strong><br><br>사용할 수 있는 값: n, ne, e, se, s, sw, w, nw (또는 north, northeast 같은 전체 이름)',
      missingState: '상태를 지정하세요.<br>사용할 수 있는 값: {states}',
      invalidState: '알 수 없는 상태: <strong>{value}</strong><br><br>사용할 수 있는 값: {states}',
      missingAction: '행동을 지정하세요. 예: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        '알 수 없는 행동: <strong>{value}</strong><br><br>사용할 수 있는 행동: {actions}',
      accessDeniedConfig: '설정은 GM만 바꿀 수 있습니다.',
      accessDeniedProfileAssign: '프로필 할당은 GM만 할 수 있습니다.',
      accessDeniedProfileRemove: '프로필 해제는 GM만 할 수 있습니다.',
      accessDeniedMacro: '매크로 설치는 GM만 할 수 있습니다.',
      accessDeniedReset: '설정 초기화는 GM만 할 수 있습니다.',
      unknownCommand:
        '알 수 없는 명령어입니다. 사용할 수 있는 명령어 목록은 <code>!adam --help</code>로 확인하세요.',
      moveFailed: '이동하지 못했습니다.',
      gridSizeInvalid: '그리드 크기는 10에서 1000 사이의 정수(픽셀)여야 합니다.',
      moveDistanceInvalid: '이동 거리는 1에서 20 사이의 정수(칸)여야 합니다.',
      autoFaceInvalid: '이동 시 자동 방향 전환 값은 on 또는 off여야 합니다.',
      humourInvalid: '유머 값은 on 또는 off여야 합니다.',
      langInvalid: '지원하지 않는 언어입니다. 지원 언어: {locales}',
      profileUsage:
        '사용법: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: '사용법: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        '<strong>{id}</strong> 프로필이 없습니다. 사용할 수 있는 프로필은 <code>!adam --profile list</code>로 확인하세요.',
      profileUnknownSub:
        '알 수 없는 프로필 하위 명령어: <strong>{sub}</strong><br><br>사용할 수 있는 값: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        '잘못된 프로필 ID: <strong>{id}</strong>. 영문자, 숫자, 하이픈, 밑줄만 쓸 수 있습니다(최대 50자).',
      profileAlreadyExists:
        '<strong>{id}</strong> 프로필이 이미 있습니다. 수정하려면 <code>!adam --profile edit-side</code>를 사용하거나 먼저 삭제하세요.',
      profileNotFound: '<strong>{id}</strong> 프로필을 찾을 수 없습니다.',
      profileCreateUsage:
        '사용법: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        '사용법: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        '사용법: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: '사용법: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        '사용법: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        '사용법: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        '<strong>{id}</strong>의 승인 대기 중인 초안이 없습니다. <code>!adam --profile draft</code>로 제출하세요.',
      profileGmOnly: '프로필 생성은 GM만 할 수 있습니다.',
      profileEditGmOnly: '이 프로필은 GM만 수정할 수 있습니다.',
      profileDeleteGmOnly: '이 프로필은 GM만 삭제할 수 있습니다.',
      profileGlobalReadOnly:
        '<strong>{id}</strong> 프로필은 공용 프로필이므로 GM만 수정할 수 있습니다.',
      profileNotOwned: '<strong>{id}</strong> 프로필은 내 프로필이 아니므로 수정할 수 없습니다.',
      profileModeRequiresDraft:
        '이 게임에서는 프로필을 만들려면 GM의 승인이 필요합니다. <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>로 초안을 제출하세요.',
      profileAssignNoControl: '개인 프로필은 내가 조종하는 토큰에만 할당할 수 있습니다.',
      profileAssignNotOwned:
        '내 프로필은 내가 조종하는 토큰에만 할당할 수 있습니다. <strong>{id}</strong> 프로필은 다른 플레이어의 것입니다.',
      profileCreationModeInvalid:
        '잘못된 프로필 생성 모드입니다. 사용할 수 있는 값: gm-only, gm-approved, all-users',
      profileReviewGmOnly: '승인 대기 중인 초안은 GM만 검토할 수 있습니다.',
      profileApproveGmOnly: '프로필 초안은 GM만 승인할 수 있습니다.',
      profileRejectGmOnly: '프로필 초안은 GM만 거절할 수 있습니다.',
      invalidAnimSet: '애니메이션 세트는 north 또는 south여야 합니다.',
      invalidSideNumber: '면 번호는 1 이상의 정수여야 합니다.',
      noDrafts: '승인 대기 중인 프로필 초안이 없습니다.',
      profileDraftConflict:
        '<strong>{id}</strong>의 승인 대기 중인 초안이 이미 있으며, 다른 플레이어의 것입니다.',
      profileDraftNotGmApproved:
        '초안은 프로필 생성 모드가 <code>gm-approved</code>일 때만 제출할 수 있습니다.',
      profileApproveConflict:
        '<strong>{id}</strong>(이)라는 이름의 활성 프로필이 이미 있습니다. 이 초안을 승인하기 전에 먼저 삭제하세요.',
      macroExists: "'<strong>{name}</strong>'(이)라는 이름의 매크로가 이미 있습니다.",
      showReadyMessageInvalid: '불러올 때 준비 메시지 표시 값은 on 또는 off여야 합니다.',
      simonUnknown:
        'Simon은 이걸 할 줄 모릅니다: <em>{command}</em><br><br>이렇게 해 보세요: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong>이(가) 이제 <strong>{direction}</strong> 방향을 바라봅니다.',
      stateSet: '<strong>{token}</strong>의 상태를 <strong>{state}</strong>(으)로 바꿨습니다.',
      actionSet:
        '<strong>{token}</strong> 행동: <strong>{action}</strong> → 상태: <strong>{state}</strong>.',
      profileAssigned: '<strong>{id}</strong> 프로필을 <strong>{token}</strong>에 할당했습니다.',
      profileRemoved: '<strong>{token}</strong>에서 프로필을 해제했습니다.',
      profileCreated: '<strong>{id}</strong> 프로필을 만들었습니다.',
      profileSideSet: '<strong>{id}</strong> 프로필: {state}/{animSet} → {number}번 면.',
      profileRenamed:
        '<strong>{id}</strong> 프로필의 이름을 <strong>{name}</strong>(으)로 바꿨습니다.',
      profileDeleted: '<strong>{id}</strong> 프로필을 삭제했습니다.',
      profileDraftSubmitted:
        '<strong>{id}</strong> 프로필 초안을 제출했습니다. GM의 승인을 기다립니다.',
      profileDraftApproved:
        '<strong>{id}</strong> 프로필 초안을 승인해 활성 프로필에 추가했습니다.',
      profileDraftRejected: '<strong>{id}</strong> 프로필 초안을 거절했습니다.',
      macroInstalled:
        "공용 매크로 '<strong>{name}</strong>'을(를) 만들었습니다. 모든 플레이어가 볼 수 있습니다.",
      configUpdated: '설정을 업데이트했습니다.',
      settingsReset: '<strong>설정을 기본값으로 초기화했습니다.</strong>',
      langSet: '언어를 {locale}(으)로 설정했습니다.',
    },
    settings: {
      gridSize: '그리드 크기',
      gridSizeDesc: '한 칸당 {size}px',
      moveDistance: '이동 거리',
      moveDistanceDesc: '{squares}칸 — 한 번 이동할 때 {pixels}px',
      autoFace: '이동 시 자동 방향 전환',
      humour: '유머 (이스터 에그)',
      language: '언어',
      profileCreationMode: '프로필 생성 모드',
      on: '켜짐',
      off: '꺼짐',
      showReadyMessage: {
        label: '불러올 때 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      },
      moreInHelp: '모든 명령어와 설정은 도움말 핸드아웃에 나와 있습니다.',
    },
    profiles: {
      none: '설정된 애니메이션 토큰 프로필이 없습니다.',
      noProfile: '선택한 토큰에 할당된 프로필이 없습니다.',
      id: '프로필 ID',
      displayName: '표시 이름',
      mappedStates: '연결된 상태',
      noneValue: '(없음)',
      personal: '개인',
      owner: '소유자',
      submittedBy: '제출자',
      approveHint:
        '승인하려면 !adam --profile approve &lt;id&gt;, 거절하려면 reject &lt;id&gt;를 사용하세요.',
    },
    menu: {
      title: 'A.D.A.M. 컨트롤 데크',
      movement: '이동',
      facing: '방향',
      state: '상태',
      stateLabel: '상태',
      facingLabel: '방향',
      profileLabel: '프로필',
      noProfile: '프로필 없음',
      help: '도움말',
      config: '설정',
      states: {
        idle: '대기',
        combat: '전투',
        walk: '걷기',
        dash: '질주',
        sneak: '잠행',
        rage: '격노',
        spellcasting: '주문 시전',
        help: '돕기',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: '버전',
      updatedLabel: '업데이트',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>SIMON으로 움직입니다.<br>절대 Simon이라는 이름이 아닙니다.',
      ready: '모드 준비 완료',
    },
    buttons: {
      menu: '메뉴',
      help: '도움말',
      settings: '설정',
      hideReady: '불러올 때 숨기기',
      installMacro: '매크로 설치',
      helpHandout: '도움말 핸드아웃 열기',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong>이(가) 준비되었습니다.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong>이(가) 준비되었습니다. 토큰을 선택하고 메뉴를 열어 이동, 방향 전환, 애니메이션을 하거나, 플레이어를 위해 ADAM-Menu 매크로를 설치하세요.',
    },
    handout: {
      intro:
        'A.D.A.M.은 채팅 명령어, 컨트롤 데크 메뉴, 또는 직접 만든 저널 항목의 버튼으로 토큰을 이동하고, 돌리고, 애니메이션합니다.',
      commands: {
        heading: '명령어',
        note: '명령어는 표시된 그대로 입력하세요. 명령어의 단어는 어느 언어에서나 영어 그대로입니다.',
        colCommand: '명령어',
        colDescription: '기능',
      },
      settings: {
        heading: '설정',
        body: '설정은 GM만 바꿀 수 있습니다. 대부분은 모드의 원클릭 옵션에서도 설정할 수 있습니다.',
        colSetting: '설정',
        colCommand: '명령어',
        colDefault: '기본값',
      },
      languages: {
        heading: '언어',
        body: '!adam --config language <code>로 언어를 고르세요.',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
        colCode: '코드',
        colName: '언어',
        colNative: '현지어 이름',
      },
    },
    names: {
      token: '토큰',
      unknownToken: '알 수 없는 토큰',
    },
    reference: {
      movement: {
        title: '이동',
        note: '방향: {directions} (또는 north, northeast 같은 전체 이름)',
        move: '선택한 토큰을 한 번 이동합니다.',
      },
      facing: {
        title: '방향',
        face: '토큰을 움직이지 않고 방향만 돌립니다.',
      },
      state: {
        title: '상태',
        note: '상태: {states}',
        state: '토큰의 이동 상태나 행동 상태를 설정합니다.',
        action: '<code>--state</code>의 다른 이름입니다. spellcast와 mage-hand도 쓸 수 있습니다.',
      },
      menu: {
        title: '메뉴',
        menu: '선택한 토큰의 A.D.A.M. 컨트롤 데크를 엽니다.',
      },
      config: {
        title: '설정 (GM)',
        show: '현재 설정을 보여 줍니다.',
        gridSize: '그리드 한 칸의 픽셀 수(기본값: 70).',
        moveDistance: '한 번 이동할 때의 칸 수(기본값: 1).',
        autoFace: '토큰이 이동할 때 방향을 돌립니다(기본값: on).',
        humour: '이스터 에그 답변(기본값: on).',
        language: '메시지 언어(예: fr, de, ja).',
        profileCreationMode: '프로필을 만들 수 있는 사람: gm-only(기본값), gm-approved, all-users.',
        reset: '모든 설정을 기본값으로 되돌립니다.',
      },
      profiles: {
        title: '애니메이션 토큰 프로필',
        note: '프로필은 토큰의 상태와 방향을 롤러블 테이블 토큰의 면에 연결합니다.',
        list: '모든 프로필을 나열합니다.',
        show: '선택한 토큰의 프로필을 보여 줍니다.',
        create: '빈 프로필을 새로 만듭니다.',
        editSide: '상태와 방향마다 보여 줄 면을 고릅니다.',
        rename: '프로필 이름을 바꿉니다.',
        delete: '프로필을 삭제합니다.',
        assign: '선택한 토큰에 프로필을 할당합니다.',
        remove: '선택한 토큰에서 프로필을 해제합니다.',
      },
      drafts: {
        title: 'GM 승인용 초안',
        draft: '프로필 초안을 GM에게 보내 검토를 받습니다.',
        draftSide: '초안에서 상태와 방향마다 보여 줄 면을 고릅니다.',
        review: '검토를 기다리는 초안을 나열합니다(GM 전용).',
        approve: '초안을 승인합니다(GM 전용).',
        reject: '초안을 거절합니다(GM 전용).',
      },
      info: {
        title: '정보',
        version: '버전을 보여 줍니다.',
        credits: '크레딧을 보여 줍니다.',
        help: '이 도움말을 보여 줍니다.',
        installMacro: 'ADAM-Menu 매크로를 설치합니다(GM 전용).',
      },
      simon: {
        title: '이스터 에그 별칭',
        move: '<code>{command} --move</code>와 같습니다.',
        state: '<code>{command} --state</code>와 같습니다.',
        face: '<code>{command} --face</code>와 같습니다.',
        action: '<code>{command} --action</code>과 같습니다.',
      },
      journal: {
        title: '저널의 컨트롤 패널',
        note: '직접 만든 저널 항목에 버튼을 넣으면 컨트롤 패널을 만들 수 있습니다. 예:',
        moveN: '북쪽으로 이동합니다.',
        moveNw: '북서쪽으로 이동합니다.',
        menu: '컨트롤 데크를 엽니다.',
      },
    },
  };

  const TRANSLATION$7 = {
    titles: {
      error: 'Błąd',
      noTokenSelected: 'Nie wybrano żetonu',
      tokenError: 'Błąd żetonu',
      missingDirection: 'Brak kierunku',
      invalidDirection: 'Nieprawidłowy kierunek',
      missingState: 'Brak stanu',
      invalidState: 'Nieprawidłowy stan',
      missingAction: 'Brak akcji',
      invalidAction: 'Nieprawidłowa akcja',
      accessDenied: 'Odmowa dostępu',
      invalidValue: 'Nieprawidłowa wartość',
      unknownCommand: 'Nieznane polecenie',
      moveError: 'Błąd ruchu',
      macroExists: 'Makro już istnieje',
      macroInstalled: 'Makro zainstalowane',
      invalidUsage: 'Nieprawidłowe użycie',
      profileAssigned: 'Profil przypisany',
      profileRemoved: 'Profil odłączony',
      unknownProfile: 'Nieznany profil',
      configuration: 'Ustawienia',
      settingsReset: 'Reset ustawień',
      scriptReady: 'Mod gotowy',
      versionInfo: 'Informacje o wersji',
      creditsTitle: 'Twórcy',
      adamsMenu: 'A.D.A.M. – Panel sterowania',
      adamsHelp: 'A.D.A.M. – Pomoc',
      adamsSettings: 'A.D.A.M. – Ustawienia',
      profiles: 'Skonfigurowane profile',
      tokenProfile: 'Profil żetonu',
      success: 'Gotowe',
      langSet: 'Ustawiono język',
      langInvalid: 'Nieprawidłowy język',
      profileCreated: 'Profil utworzony',
      profileUpdated: 'Profil zaktualizowany',
      profileDeleted: 'Profil usunięty',
      profileRenamed: 'Zmieniono nazwę profilu',
      draftSubmitted: 'Szkic przesłany',
      draftApproved: 'Szkic zatwierdzony',
      draftRejected: 'Szkic odrzucony',
      pendingDrafts: 'Oczekujące szkice profili',
      profileCreationMode: 'Tryb tworzenia profili',
      draftNotification: 'Szkic profilu oczekuje',
      welcome: 'Witaj w A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Nie wybrano żetonu. Najpierw wybierz żeton, a następnie kliknij przycisk kierunku.',
      noTokenSelectedStill: 'Nadal nie wybrano żetonu.',
      noTokenSelectedPersistent: 'Podziwiam twoją wytrwałość. Najpierw wybierz żeton.',
      tokenNotFound: 'Nie można znaleźć wybranego żetonu.',
      missingDirection:
        'Podaj kierunek. Przykład: <code>!adam --move n</code><br><em>Kierunki: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Nieznany kierunek: <strong>{value}</strong><br><br>Dozwolone: n, ne, e, se, s, sw, w, nw (lub pełne nazwy, np. north, northeast)',
      missingState: 'Podaj stan.<br>Dozwolone: {states}',
      invalidState: 'Nieznany stan: <strong>{value}</strong><br><br>Dozwolone: {states}',
      missingAction: 'Podaj akcję. Przykłady: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: 'Nieznana akcja: <strong>{value}</strong><br><br>Znane akcje: {actions}',
      accessDeniedConfig: 'Ustawienia może zmieniać tylko MG.',
      accessDeniedProfileAssign: 'Profile może przypisywać tylko MG.',
      accessDeniedProfileRemove: 'Profile może odłączać tylko MG.',
      accessDeniedMacro: 'Makra może instalować tylko MG.',
      accessDeniedReset: 'Ustawienia może resetować tylko MG.',
      unknownCommand:
        'Nieznane polecenie. Wpisz <code>!adam --help</code>, aby zobaczyć listę dostępnych poleceń.',
      moveFailed: 'Ruch nie powiódł się.',
      gridSizeInvalid: 'Rozmiar siatki musi być liczbą całkowitą od 10 do 1000 (pikseli).',
      moveDistanceInvalid: 'Odległość ruchu musi być liczbą całkowitą od 1 do 20 (pól).',
      autoFaceInvalid: 'Wartość automatycznego obracania musi wynosić: on lub off.',
      humourInvalid: 'Wartość humoru musi wynosić: on lub off.',
      langInvalid: 'Nieprawidłowy kod języka. Obsługiwane: {locales}',
      profileUsage:
        'Użycie: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Użycie: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Profil <strong>{id}</strong> nie istnieje. Użyj <code>!adam --profile list</code>, aby zobaczyć dostępne profile.',
      profileUnknownSub:
        'Nieznane podpolecenie profilu: <strong>{sub}</strong><br><br>Dozwolone: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Nieprawidłowy identyfikator profilu: <strong>{id}</strong>. Używaj tylko liter, cyfr, łączników i podkreśleń (maks. 50 znaków).',
      profileAlreadyExists:
        'Profil <strong>{id}</strong> już istnieje. Użyj <code>!adam --profile edit-side</code>, aby go zmienić, albo najpierw go usuń.',
      profileNotFound: 'Nie znaleziono profilu <strong>{id}</strong>.',
      profileCreateUsage:
        'Użycie: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Użycie: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Użycie: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Użycie: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Użycie: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Użycie: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Nie znaleziono oczekującego szkicu dla <strong>{id}</strong>. Prześlij go poleceniem <code>!adam --profile draft</code>.',
      profileGmOnly: 'Profile może tworzyć tylko MG.',
      profileEditGmOnly: 'Ten profil może zmieniać tylko MG.',
      profileDeleteGmOnly: 'Ten profil może usunąć tylko MG.',
      profileGlobalReadOnly:
        'Profil <strong>{id}</strong> jest profilem globalnym i może go zmieniać tylko MG.',
      profileNotOwned:
        'Nie jesteś właścicielem profilu <strong>{id}</strong> i nie możesz go zmieniać.',
      profileModeRequiresDraft:
        'W tej grze tworzenie profili wymaga zatwierdzenia przez MG. Użyj <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>, aby przesłać szkic.',
      profileAssignNoControl:
        'Profile osobiste możesz przypisywać tylko do żetonów, które kontrolujesz.',
      profileAssignNotOwned:
        'Własne profile możesz przypisywać tylko do żetonów, które kontrolujesz. Profil <strong>{id}</strong> należy do innego gracza.',
      profileCreationModeInvalid:
        'Nieprawidłowy tryb tworzenia profili. Dozwolone: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Tylko MG może przeglądać oczekujące szkice.',
      profileApproveGmOnly: 'Tylko MG może zatwierdzać szkice profili.',
      profileRejectGmOnly: 'Tylko MG może odrzucać szkice profili.',
      invalidAnimSet: 'Zestaw animacji musi mieć wartość: north lub south.',
      invalidSideNumber: 'Numer strony musi być dodatnią liczbą całkowitą (1 lub więcej).',
      noDrafts: 'Brak oczekujących szkiców profili.',
      profileDraftConflict:
        'Oczekujący szkic dla <strong>{id}</strong> już istnieje i należy do innego gracza.',
      profileDraftNotGmApproved:
        'Przesyłanie szkiców jest dostępne tylko wtedy, gdy tryb tworzenia profili to <code>gm-approved</code>.',
      profileApproveConflict:
        'Aktywny profil o nazwie <strong>{id}</strong> już istnieje. Usuń go przed zatwierdzeniem tego szkicu.',
      macroExists: 'Makro o nazwie „<strong>{name}</strong>” już istnieje.',
      showReadyMessageInvalid: 'Wartość komunikatu gotowości musi wynosić: on lub off.',
      simonUnknown:
        'Simon nie wie, jak to zrobić: <em>{command}</em><br><br>Spróbuj: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> jest teraz zwrócony na <strong>{direction}</strong>.',
      stateSet: 'Stan żetonu <strong>{token}</strong> ustawiono na <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> – akcja: <strong>{action}</strong> → stan: <strong>{state}</strong>.',
      profileAssigned: 'Profil <strong>{id}</strong> przypisano do <strong>{token}</strong>.',
      profileRemoved: 'Odłączono profil od <strong>{token}</strong>.',
      profileCreated: 'Utworzono profil <strong>{id}</strong>.',
      profileSideSet: 'Profil <strong>{id}</strong>: {state}/{animSet} → strona {number}.',
      profileRenamed: 'Zmieniono nazwę profilu <strong>{id}</strong> na <strong>{name}</strong>.',
      profileDeleted: 'Usunięto profil <strong>{id}</strong>.',
      profileDraftSubmitted:
        'Szkic profilu <strong>{id}</strong> przesłano do zatwierdzenia przez MG.',
      profileDraftApproved:
        'Szkic profilu <strong>{id}</strong> zatwierdzono i dodano do aktywnych profili.',
      profileDraftRejected: 'Szkic profilu <strong>{id}</strong> został odrzucony.',
      macroInstalled:
        'Utworzono globalne makro „<strong>{name}</strong>”, widoczne dla wszystkich graczy.',
      configUpdated: 'Zaktualizowano ustawienia.',
      settingsReset: '<strong>Przywrócono ustawienia domyślne.</strong>',
      langSet: 'Ustawiono język: {locale}.',
    },
    settings: {
      gridSize: 'Rozmiar siatki',
      gridSizeDesc: '{size}px na pole',
      moveDistance: 'Odległość ruchu',
      moveDistanceDesc: 'Pola: {squares} — {pixels}px na ruch',
      autoFace: 'Automatyczne obracanie przy ruchu',
      humour: 'Humor (easter eggi)',
      language: 'Język',
      profileCreationMode: 'Tryb tworzenia profili',
      on: 'Wł.',
      off: 'Wył.',
      showReadyMessage: {
        label: 'Pokazuj komunikat gotowości przy wczytaniu',
        desc: 'Przy każdym uruchomieniu piaskownicy API szepcze MG krótką kartę z przyciskami Menu, Pomoc i Ustawienia.',
      },
      moreInHelp: 'Wszystkie polecenia i ustawienia znajdziesz w materiale Pomoc.',
    },
    profiles: {
      none: 'Nie skonfigurowano żadnych profili animowanych żetonów.',
      noProfile: 'Wybrany żeton nie ma przypisanego profilu.',
      id: 'ID profilu',
      displayName: 'Nazwa wyświetlana',
      mappedStates: 'Przypisane stany',
      noneValue: '(brak)',
      personal: 'osobisty',
      owner: 'Właściciel',
      submittedBy: 'przesłał(a)',
      approveHint:
        'Użyj !adam --profile approve &lt;id&gt;, aby zatwierdzić, lub reject &lt;id&gt;, aby odrzucić.',
    },
    menu: {
      title: 'A.D.A.M. – Panel sterowania',
      movement: 'Ruch',
      facing: 'Kierunek',
      state: 'Stan',
      stateLabel: 'Stan',
      facingLabel: 'Kierunek',
      profileLabel: 'Profil',
      noProfile: 'Brak profilu',
      help: 'Pomoc',
      config: 'Ustawienia',
      states: {
        idle: 'Spoczynek',
        combat: 'Walka',
        walk: 'Chód',
        dash: 'Sprint',
        sneak: 'Skradanie',
        rage: 'Szał',
        spellcasting: 'Rzucanie czaru',
        help: 'Pomoc',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Wersja',
      updatedLabel: 'Zaktualizowano',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Napędza go SIMON.<br>I na pewno nie nazywa się Simon.',
      ready: 'MOD GOTOWY',
    },
    buttons: {
      menu: 'Menu',
      help: 'Pomoc',
      settings: 'Ustawienia',
      hideReady: 'Ukryj przy wczytaniu',
      installMacro: 'Zainstaluj makro',
      helpHandout: 'Otwórz materiał Pomoc',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> jest gotowy.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> jest gotowy. Wybierz żeton i otwórz menu, aby go przesuwać, obracać i animować, albo zainstaluj makro ADAM-Menu dla graczy.',
    },
    handout: {
      intro:
        'A.D.A.M. przesuwa, obraca i animuje żetony za pomocą poleceń czatu, menu panelu sterowania lub przycisków w twoich własnych wpisach dziennika.',
      commands: {
        heading: 'Polecenia',
        note: 'Wpisuj polecenia dokładnie tak, jak są podane: ich słowa w każdym języku pozostają po angielsku.',
        colCommand: 'Polecenie',
        colDescription: 'Działanie',
      },
      settings: {
        heading: 'Ustawienia',
        body: 'Ustawienia może zmieniać tylko MG. Większość z nich można też ustawić w opcjach One-Click moda.',
        colSetting: 'Ustawienie',
        colCommand: 'Polecenie',
        colDefault: 'Domyślnie',
      },
      languages: {
        heading: 'Języki',
        body: 'Wybierz język poleceniem !adam --config language <code>.',
        switch: 'Kliknij kod, aby przełączyć się na ten język.',
        colCode: 'Kod',
        colName: 'Język',
        colNative: 'Nazwa rodzima',
      },
    },
    names: {
      token: 'Żeton',
      unknownToken: 'Nieznany żeton',
    },
    reference: {
      movement: {
        title: 'Ruch',
        note: 'Kierunki: {directions} (lub pełne nazwy: north, northeast itd.)',
        move: 'Przesuwa wybrany żeton o jeden krok.',
      },
      facing: {
        title: 'Kierunek',
        face: 'Obraca żeton bez przesuwania go.',
      },
      state: {
        title: 'Stan',
        note: 'Stany: {states}',
        state: 'Ustawia stan ruchu lub akcji żetonu.',
        action: 'Inna nazwa <code>--state</code>. Przyjmuje też spellcast i mage-hand.',
      },
      menu: {
        title: 'Menu',
        menu: 'Otwiera panel sterowania A.D.A.M. dla wybranego żetonu.',
      },
      config: {
        title: 'Ustawienia (MG)',
        show: 'Pokazuje bieżące ustawienia.',
        gridSize: 'Liczba pikseli na pole siatki (domyślnie: 70).',
        moveDistance: 'Liczba pól na jeden ruch (domyślnie: 1).',
        autoFace: 'Obraca żeton, gdy się porusza (domyślnie: on).',
        humour: 'Żartobliwe odpowiedzi – easter eggi (domyślnie: on).',
        language: 'Język komunikatów (np. fr, de, ja).',
        profileCreationMode:
          'Kto może tworzyć profile: gm-only (domyślnie), gm-approved lub all-users.',
        reset: 'Przywraca wszystkie ustawienia domyślne.',
      },
      profiles: {
        title: 'Profile animowanych żetonów',
        note: 'Profil łączy stan i kierunek żetonu ze stronami żetonu z tabeli losowej.',
        list: 'Wyświetla wszystkie profile.',
        show: 'Pokazuje profil wybranego żetonu.',
        create: 'Tworzy nowy, pusty profil.',
        editSide: 'Wybiera stronę pokazywaną dla danego stanu i kierunku.',
        rename: 'Zmienia nazwę profilu.',
        delete: 'Usuwa profil.',
        assign: 'Przypisuje profil do wybranego żetonu.',
        remove: 'Odłącza profil od wybranego żetonu.',
      },
      drafts: {
        title: 'Szkice do zatwierdzenia przez MG',
        draft: 'Przesyła szkic profilu do przejrzenia przez MG.',
        draftSide: 'Wybiera w szkicu stronę pokazywaną dla danego stanu i kierunku.',
        review: 'Wyświetla szkice czekające na przejrzenie (tylko MG).',
        approve: 'Zatwierdza szkic (tylko MG).',
        reject: 'Odrzuca szkic (tylko MG).',
      },
      info: {
        title: 'Informacje',
        version: 'Pokazuje wersję.',
        credits: 'Pokazuje twórców.',
        help: 'Pokazuje tę pomoc.',
        installMacro: 'Instaluje makro ADAM-Menu (tylko MG).',
      },
      simon: {
        title: 'Żartobliwy alias',
        move: 'To samo co <code>{command} --move</code>.',
        state: 'To samo co <code>{command} --state</code>.',
        face: 'To samo co <code>{command} --face</code>.',
        action: 'To samo co <code>{command} --action</code>.',
      },
      journal: {
        title: 'Panele sterowania w dzienniku',
        note: 'Umieść przyciski we własnych wpisach dziennika, aby zrobić z nich panele sterowania. Na przykład:',
        moveN: 'Ruch na północ.',
        moveNw: 'Ruch na północny zachód.',
        menu: 'Otwiera panel sterowania.',
      },
    },
  };

  const TRANSLATION$6 = {
    titles: {
      error: 'Erro',
      noTokenSelected: 'Nenhum token selecionado',
      tokenError: 'Erro de token',
      missingDirection: 'Falta a direção',
      invalidDirection: 'Direção inválida',
      missingState: 'Falta o estado',
      invalidState: 'Estado inválido',
      missingAction: 'Falta a ação',
      invalidAction: 'Ação inválida',
      accessDenied: 'Acesso negado',
      invalidValue: 'Valor inválido',
      unknownCommand: 'Comando desconhecido',
      moveError: 'Erro de movimento',
      macroExists: 'A macro já existe',
      macroInstalled: 'Macro instalada',
      invalidUsage: 'Sintaxe incorreta',
      profileAssigned: 'Perfil atribuído',
      profileRemoved: 'Perfil retirado',
      unknownProfile: 'Perfil desconhecido',
      configuration: 'Definições',
      settingsReset: 'Definições repostas',
      scriptReady: 'Mod pronto',
      versionInfo: 'Informações da versão',
      creditsTitle: 'Créditos',
      adamsMenu: 'A.D.A.M. – Painel de controlo',
      adamsHelp: 'A.D.A.M. – Ajuda',
      adamsSettings: 'A.D.A.M. – Definições',
      profiles: 'Perfis configurados',
      tokenProfile: 'Perfil do token',
      success: 'Feito',
      langSet: 'Idioma alterado',
      langInvalid: 'Idioma inválido',
      profileCreated: 'Perfil criado',
      profileUpdated: 'Perfil atualizado',
      profileDeleted: 'Perfil eliminado',
      profileRenamed: 'Perfil renomeado',
      draftSubmitted: 'Rascunho enviado',
      draftApproved: 'Rascunho aprovado',
      draftRejected: 'Rascunho rejeitado',
      pendingDrafts: 'Rascunhos de perfil pendentes',
      profileCreationMode: 'Criação de perfis',
      draftNotification: 'Rascunho de perfil pendente',
      welcome: 'Bem-vindo ao A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Nenhum token selecionado. Selecione primeiro um token e depois clique numa direção.',
      noTokenSelectedStill: 'Continua sem nenhum token selecionado.',
      noTokenSelectedPersistent: 'Admiro a sua persistência. Selecione primeiro um token.',
      tokenNotFound: 'Não foi possível encontrar o token selecionado.',
      missingDirection:
        'Indique uma direção. Exemplo: <code>!adam --move n</code><br><em>Direções: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Direção desconhecida: <strong>{value}</strong><br><br>Valores possíveis: n, ne, e, se, s, sw, w, nw (ou o nome completo, como north, northeast)',
      missingState: 'Indique um estado.<br>Valores possíveis: {states}',
      invalidState:
        'Estado desconhecido: <strong>{value}</strong><br><br>Valores possíveis: {states}',
      missingAction: 'Indique uma ação. Exemplos: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Ação desconhecida: <strong>{value}</strong><br><br>Ações conhecidas: {actions}',
      accessDeniedConfig: 'Só o Mestre pode alterar as definições.',
      accessDeniedProfileAssign: 'Só o Mestre pode atribuir perfis.',
      accessDeniedProfileRemove: 'Só o Mestre pode retirar perfis.',
      accessDeniedMacro: 'Só o Mestre pode instalar a macro.',
      accessDeniedReset: 'Só o Mestre pode repor as definições.',
      unknownCommand:
        'Comando desconhecido. Escreva <code>!adam --help</code> para ver a lista de comandos.',
      moveFailed: 'Não foi possível mover.',
      gridSizeInvalid: 'O tamanho da grelha tem de ser um número inteiro entre 10 e 1000 (píxeis).',
      moveDistanceInvalid:
        'A distância de movimento tem de ser um número inteiro entre 1 e 20 (quadrados).',
      autoFaceInvalid: 'A orientação automática só aceita on ou off.',
      humourInvalid: 'O humor só aceita on ou off.',
      langInvalid: 'Idioma inválido. Idiomas disponíveis: {locales}',
      profileUsage:
        'Sintaxe: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Sintaxe: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'O perfil <strong>{id}</strong> não existe. Escreva <code>!adam --profile list</code> para ver os perfis disponíveis.',
      profileUnknownSub:
        'Subcomando de perfil desconhecido: <strong>{sub}</strong><br><br>Valores possíveis: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'ID de perfil inválido: <strong>{id}</strong>. Utilize apenas letras, números, hífenes e sublinhados (máximo de 50 caracteres).',
      profileAlreadyExists:
        'O perfil <strong>{id}</strong> já existe. Altere-o com <code>!adam --profile edit-side</code> ou elimine-o primeiro.',
      profileNotFound: 'Perfil <strong>{id}</strong> não encontrado.',
      profileCreateUsage:
        'Sintaxe: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Sintaxe: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Sintaxe: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Sintaxe: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Sintaxe: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Sintaxe: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Não há nenhum rascunho pendente para <strong>{id}</strong>. Envie um com <code>!adam --profile draft</code>.',
      profileGmOnly: 'Só o Mestre pode criar perfis.',
      profileEditGmOnly: 'Só o Mestre pode alterar este perfil.',
      profileDeleteGmOnly: 'Só o Mestre pode eliminar este perfil.',
      profileGlobalReadOnly:
        'O perfil <strong>{id}</strong> é um perfil global e só o Mestre o pode alterar.',
      profileNotOwned: 'O perfil <strong>{id}</strong> não é seu, por isso não o pode alterar.',
      profileModeRequiresDraft:
        'Neste jogo, os perfis novos precisam da aprovação do Mestre. Envie um rascunho com <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl: 'Só pode atribuir perfis pessoais aos tokens que controla.',
      profileAssignNotOwned:
        'Só pode atribuir os seus próprios perfis, e só aos tokens que controla. O perfil <strong>{id}</strong> pertence a outro jogador.',
      profileCreationModeInvalid:
        'Modo de criação de perfis inválido. Valores possíveis: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Só o Mestre pode rever os rascunhos pendentes.',
      profileApproveGmOnly: 'Só o Mestre pode aprovar rascunhos de perfil.',
      profileRejectGmOnly: 'Só o Mestre pode rejeitar rascunhos de perfil.',
      invalidAnimSet: 'O conjunto de animação tem de ser north ou south.',
      invalidSideNumber: 'O número da face tem de ser um número inteiro positivo (1 ou mais).',
      noDrafts: 'Não há rascunhos de perfil pendentes.',
      profileDraftConflict:
        'Já existe um rascunho pendente para <strong>{id}</strong> e pertence a outro jogador.',
      profileDraftNotGmApproved:
        'Só é possível enviar rascunhos quando o modo de criação de perfis é <code>gm-approved</code>.',
      profileApproveConflict:
        'Já existe um perfil ativo chamado <strong>{id}</strong>. Elimine-o antes de aprovar este rascunho.',
      macroExists: 'Já existe uma macro chamada «<strong>{name}</strong>».',
      showReadyMessageInvalid: 'A mensagem de pronto só aceita on ou off.',
      simonUnknown:
        'O Simon não sabe fazer isto: <em>{command}</em><br><br>Experimente: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> está agora virado para <strong>{direction}</strong>.',
      stateSet: 'Estado de <strong>{token}</strong>: <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> – ação: <strong>{action}</strong> → estado: <strong>{state}</strong>.',
      profileAssigned: 'Perfil <strong>{id}</strong> atribuído a <strong>{token}</strong>.',
      profileRemoved: 'Perfil retirado de <strong>{token}</strong>.',
      profileCreated: 'Perfil <strong>{id}</strong> criado.',
      profileSideSet: 'Perfil <strong>{id}</strong>: {state}/{animSet} → face {number}.',
      profileRenamed: 'Perfil <strong>{id}</strong> renomeado para <strong>{name}</strong>.',
      profileDeleted: 'Perfil <strong>{id}</strong> eliminado.',
      profileDraftSubmitted:
        'Rascunho do perfil <strong>{id}</strong> enviado ao Mestre para aprovação.',
      profileDraftApproved:
        'Rascunho de perfil <strong>{id}</strong> aprovado e adicionado aos perfis ativos.',
      profileDraftRejected: 'O rascunho do perfil <strong>{id}</strong> foi rejeitado.',
      macroInstalled:
        'A macro global «<strong>{name}</strong>» foi criada e está visível para todos os jogadores.',
      configUpdated: 'Definições guardadas.',
      settingsReset: '<strong>Todas as definições voltaram aos valores predefinidos.</strong>',
      langSet: 'Idioma alterado para {locale}.',
    },
    settings: {
      gridSize: 'Tamanho da grelha',
      gridSizeDesc: '{size} px por quadrado',
      moveDistance: 'Distância de movimento',
      moveDistanceDesc: '{squares} quadrado(s) — {pixels} px por movimento',
      autoFace: 'Orientação automática ao mover',
      humour: 'Humor (easter eggs)',
      language: 'Idioma',
      profileCreationMode: 'Criação de perfis',
      on: 'Ligado',
      off: 'Desligado',
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
      },
      moreInHelp: 'O folheto de ajuda lista todos os comandos e definições.',
    },
    profiles: {
      none: 'Não há perfis de token animado configurados.',
      noProfile: 'O token selecionado não tem nenhum perfil atribuído.',
      id: 'ID do perfil',
      displayName: 'Nome visível',
      mappedStates: 'Estados associados',
      noneValue: '(nenhum)',
      personal: 'pessoal',
      owner: 'Dono',
      submittedBy: 'enviado por',
      approveHint:
        'Escreva !adam --profile approve &lt;id&gt; para aprovar ou reject &lt;id&gt; para rejeitar.',
    },
    menu: {
      title: 'A.D.A.M. – Painel de controlo',
      movement: 'Movimento',
      facing: 'Orientação',
      state: 'Estado',
      stateLabel: 'Estado',
      facingLabel: 'Orientação',
      profileLabel: 'Perfil',
      noProfile: 'Sem perfil',
      help: 'Ajuda',
      config: 'Definições',
      states: {
        idle: 'Parado',
        combat: 'Combate',
        walk: 'Andar',
        dash: 'Disparada',
        sneak: 'Furtividade',
        rage: 'Fúria',
        spellcasting: 'Conjurar',
        help: 'Ajudar',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Versão',
      updatedLabel: 'Atualizado',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Movido a SIMON.<br>Que, garantidamente, não se chama Simon.',
      ready: 'MOD PRONTO',
    },
    buttons: {
      menu: 'Menu',
      help: 'Ajuda',
      settings: 'Definições',
      hideReady: 'Ocultar ao carregar',
      installMacro: 'Instalar macro',
      helpHandout: 'Abrir o folheto de ajuda',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> está pronto.',
      hint: 'Para ver um cartão curto sempre que a sandbox da API arrancar, ative «{setting}» nas Definições.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> está pronto. Selecione um token e abra o menu para o mover, orientar e animar, ou instale a macro ADAM-Menu para os seus jogadores.',
    },
    handout: {
      intro:
        'O A.D.A.M. move, roda e anima tokens com comandos de chat, com o painel de controlo ou com botões nas suas próprias entradas do diário.',
      commands: {
        heading: 'Comandos',
        note: 'Escreva os comandos exatamente como aparecem: as palavras deles ficam em inglês em todos os idiomas.',
        colCommand: 'Comando',
        colDescription: 'O que faz',
      },
      settings: {
        heading: 'Definições',
        body: 'Só o Mestre pode alterar as definições. A maioria também se pode definir nas opções One-Click do Mod.',
        colSetting: 'Definição',
        colCommand: 'Comando',
        colDefault: 'Predefinição',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha o idioma com !adam --config language <código>.',
        switch: 'Clique num código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome original',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Token desconhecido',
    },
    reference: {
      movement: {
        title: 'Movimento',
        note: 'Direções: {directions} (ou o nome completo: north, northeast, etc.)',
        move: 'Move o token selecionado um passo.',
      },
      facing: {
        title: 'Orientação',
        face: 'Roda o token sem o mover.',
      },
      state: {
        title: 'Estado',
        note: 'Estados: {states}',
        state: 'Define o estado de movimento ou de ação do token.',
        action: 'Outro nome para <code>--state</code>. Aceita também spellcast e mage-hand.',
      },
      menu: {
        title: 'Menu',
        menu: 'Abre o painel de controlo do A.D.A.M. para o token selecionado.',
      },
      config: {
        title: 'Definições (Mestre)',
        show: 'Mostra as definições atuais.',
        gridSize: 'Píxeis por quadrado da grelha (predefinição: 70).',
        moveDistance: 'Quadrados por movimento (predefinição: 1).',
        autoFace: 'Roda o token na direção em que se move (predefinição: on).',
        humour: 'Respostas com easter eggs (predefinição: on).',
        language: 'Idioma das mensagens (por exemplo fr, de, ja).',
        profileCreationMode:
          'Quem pode criar perfis: gm-only (predefinição), gm-approved ou all-users.',
        reset: 'Repõe todas as definições nos valores predefinidos.',
      },
      profiles: {
        title: 'Perfis de token animado',
        note: 'Um perfil liga o estado e a orientação de um token às faces de um token de tabela aleatória.',
        list: 'Lista todos os perfis.',
        show: 'Mostra o perfil do token selecionado.',
        create: 'Cria um perfil novo e vazio.',
        editSide: 'Escolhe a face mostrada para um estado e uma orientação.',
        rename: 'Muda o nome de um perfil.',
        delete: 'Elimina um perfil.',
        assign: 'Atribui um perfil ao token selecionado.',
        remove: 'Retira o perfil do token selecionado.',
      },
      drafts: {
        title: 'Rascunhos para aprovação do Mestre',
        draft: 'Envia um rascunho de perfil ao Mestre para revisão.',
        draftSide: 'Escolhe, num rascunho, a face mostrada para um estado e uma orientação.',
        review: 'Lista os rascunhos à espera de revisão (só o Mestre).',
        approve: 'Aprova um rascunho (só o Mestre).',
        reject: 'Rejeita um rascunho (só o Mestre).',
      },
      info: {
        title: 'Informações',
        version: 'Mostra a versão.',
        credits: 'Mostra os créditos.',
        help: 'Mostra esta ajuda.',
        installMacro: 'Instala a macro ADAM-Menu (só o Mestre).',
      },
      simon: {
        title: 'Alias easter egg',
        move: 'O mesmo que <code>{command} --move</code>.',
        state: 'O mesmo que <code>{command} --state</code>.',
        face: 'O mesmo que <code>{command} --face</code>.',
        action: 'O mesmo que <code>{command} --action</code>.',
      },
      journal: {
        title: 'Painéis de controlo no diário',
        note: 'Coloque botões nas suas próprias entradas do diário para criar painéis de controlo. Por exemplo:',
        moveN: 'Mover para norte.',
        moveNw: 'Mover para noroeste.',
        menu: 'Abrir o painel de controlo.',
      },
    },
  };

  const TRANSLATION$5 = {
    titles: {
      error: 'Erro',
      noTokenSelected: 'Nenhum token selecionado',
      tokenError: 'Erro de token',
      missingDirection: 'Falta a direção',
      invalidDirection: 'Direção inválida',
      missingState: 'Falta o estado',
      invalidState: 'Estado inválido',
      missingAction: 'Falta a ação',
      invalidAction: 'Ação inválida',
      accessDenied: 'Acesso negado',
      invalidValue: 'Valor inválido',
      unknownCommand: 'Comando desconhecido',
      moveError: 'Erro de movimento',
      macroExists: 'A macro já existe',
      macroInstalled: 'Macro instalada',
      invalidUsage: 'Sintaxe incorreta',
      profileAssigned: 'Perfil atribuído',
      profileRemoved: 'Perfil removido',
      unknownProfile: 'Perfil desconhecido',
      configuration: 'Configurações',
      settingsReset: 'Configurações redefinidas',
      scriptReady: 'Mod pronto',
      versionInfo: 'Informações da versão',
      creditsTitle: 'Créditos',
      adamsMenu: 'A.D.A.M. – Painel de controle',
      adamsHelp: 'A.D.A.M. – Ajuda',
      adamsSettings: 'A.D.A.M. – Configurações',
      profiles: 'Perfis configurados',
      tokenProfile: 'Perfil do token',
      success: 'Pronto',
      langSet: 'Idioma alterado',
      langInvalid: 'Idioma inválido',
      profileCreated: 'Perfil criado',
      profileUpdated: 'Perfil atualizado',
      profileDeleted: 'Perfil excluído',
      profileRenamed: 'Perfil renomeado',
      draftSubmitted: 'Rascunho enviado',
      draftApproved: 'Rascunho aprovado',
      draftRejected: 'Rascunho rejeitado',
      pendingDrafts: 'Rascunhos de perfil pendentes',
      profileCreationMode: 'Criação de perfis',
      draftNotification: 'Rascunho de perfil pendente',
      welcome: 'Boas-vindas ao A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Nenhum token selecionado. Selecione um token primeiro e depois clique em uma direção.',
      noTokenSelectedStill: 'Ainda nenhum token selecionado.',
      noTokenSelectedPersistent: 'Admiro sua persistência. Selecione um token primeiro.',
      tokenNotFound: 'Não foi possível encontrar o token selecionado.',
      missingDirection:
        'Informe uma direção. Exemplo: <code>!adam --move n</code><br><em>Direções: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Direção desconhecida: <strong>{value}</strong><br><br>Valores possíveis: n, ne, e, se, s, sw, w, nw (ou o nome completo, como north, northeast)',
      missingState: 'Informe um estado.<br>Valores possíveis: {states}',
      invalidState:
        'Estado desconhecido: <strong>{value}</strong><br><br>Valores possíveis: {states}',
      missingAction: 'Informe uma ação. Exemplos: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Ação desconhecida: <strong>{value}</strong><br><br>Ações conhecidas: {actions}',
      accessDeniedConfig: 'Só o Mestre pode alterar as configurações.',
      accessDeniedProfileAssign: 'Só o Mestre pode atribuir perfis.',
      accessDeniedProfileRemove: 'Só o Mestre pode remover perfis.',
      accessDeniedMacro: 'Só o Mestre pode instalar a macro.',
      accessDeniedReset: 'Só o Mestre pode redefinir as configurações.',
      unknownCommand:
        'Comando desconhecido. Digite <code>!adam --help</code> para ver a lista de comandos.',
      moveFailed: 'Não foi possível mover.',
      gridSizeInvalid: 'O tamanho da grade deve ser um número inteiro entre 10 e 1000 (pixels).',
      moveDistanceInvalid:
        'A distância de movimento deve ser um número inteiro entre 1 e 20 (quadrados).',
      autoFaceInvalid: 'A orientação automática só aceita on ou off.',
      humourInvalid: 'O humor só aceita on ou off.',
      langInvalid: 'Idioma inválido. Idiomas disponíveis: {locales}',
      profileUsage:
        'Sintaxe: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Sintaxe: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'O perfil <strong>{id}</strong> não existe. Digite <code>!adam --profile list</code> para ver os perfis disponíveis.',
      profileUnknownSub:
        'Subcomando de perfil desconhecido: <strong>{sub}</strong><br><br>Valores possíveis: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'ID de perfil inválido: <strong>{id}</strong>. Use apenas letras, números, hifens e sublinhados (máximo de 50 caracteres).',
      profileAlreadyExists:
        'O perfil <strong>{id}</strong> já existe. Altere-o com <code>!adam --profile edit-side</code> ou exclua-o primeiro.',
      profileNotFound: 'Perfil <strong>{id}</strong> não encontrado.',
      profileCreateUsage:
        'Sintaxe: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Sintaxe: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Sintaxe: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Sintaxe: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Sintaxe: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Sintaxe: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Nenhum rascunho pendente para <strong>{id}</strong>. Envie um com <code>!adam --profile draft</code>.',
      profileGmOnly: 'Só o Mestre pode criar perfis.',
      profileEditGmOnly: 'Só o Mestre pode alterar este perfil.',
      profileDeleteGmOnly: 'Só o Mestre pode excluir este perfil.',
      profileGlobalReadOnly:
        'O perfil <strong>{id}</strong> é um perfil global e só o Mestre pode alterá-lo.',
      profileNotOwned: 'O perfil <strong>{id}</strong> não é seu, então você não pode alterá-lo.',
      profileModeRequiresDraft:
        'Neste jogo, perfis novos precisam da aprovação do Mestre. Envie um rascunho com <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl: 'Você só pode atribuir perfis pessoais aos tokens que controla.',
      profileAssignNotOwned:
        'Você só pode atribuir seus próprios perfis, e só aos tokens que controla. O perfil <strong>{id}</strong> pertence a outro jogador.',
      profileCreationModeInvalid:
        'Modo de criação de perfis inválido. Valores possíveis: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Só o Mestre pode revisar os rascunhos pendentes.',
      profileApproveGmOnly: 'Só o Mestre pode aprovar rascunhos de perfil.',
      profileRejectGmOnly: 'Só o Mestre pode rejeitar rascunhos de perfil.',
      invalidAnimSet: 'O conjunto de animação deve ser north ou south.',
      invalidSideNumber: 'O número da face deve ser um número inteiro positivo (1 ou mais).',
      noDrafts: 'Nenhum rascunho de perfil pendente.',
      profileDraftConflict:
        'Já existe um rascunho pendente para <strong>{id}</strong>, e ele pertence a outro jogador.',
      profileDraftNotGmApproved:
        'Só é possível enviar rascunhos quando o modo de criação de perfis é <code>gm-approved</code>.',
      profileApproveConflict:
        'Já existe um perfil ativo chamado <strong>{id}</strong>. Exclua-o antes de aprovar este rascunho.',
      macroExists: 'Já existe uma macro chamada "<strong>{name}</strong>".',
      showReadyMessageInvalid: 'A mensagem de pronto só aceita on ou off.',
      simonUnknown:
        'Simon não sabe fazer isso: <em>{command}</em><br><br>Tente: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> agora está virado para <strong>{direction}</strong>.',
      stateSet: 'Estado de <strong>{token}</strong>: <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> – ação: <strong>{action}</strong> → estado: <strong>{state}</strong>.',
      profileAssigned: 'Perfil <strong>{id}</strong> atribuído a <strong>{token}</strong>.',
      profileRemoved: 'Perfil removido de <strong>{token}</strong>.',
      profileCreated: 'Perfil <strong>{id}</strong> criado.',
      profileSideSet: 'Perfil <strong>{id}</strong>: {state}/{animSet} → face {number}.',
      profileRenamed: 'Perfil <strong>{id}</strong> renomeado para <strong>{name}</strong>.',
      profileDeleted: 'Perfil <strong>{id}</strong> excluído.',
      profileDraftSubmitted:
        'Rascunho do perfil <strong>{id}</strong> enviado ao Mestre para aprovação.',
      profileDraftApproved:
        'Rascunho de perfil <strong>{id}</strong> aprovado e adicionado aos perfis ativos.',
      profileDraftRejected: 'O rascunho do perfil <strong>{id}</strong> foi rejeitado.',
      macroInstalled:
        'A macro global "<strong>{name}</strong>" foi criada e está visível para todos os jogadores.',
      configUpdated: 'Configurações salvas.',
      settingsReset: '<strong>Todas as configurações voltaram ao padrão.</strong>',
      langSet: 'Idioma alterado para {locale}.',
    },
    settings: {
      gridSize: 'Tamanho da grade',
      gridSizeDesc: '{size} px por quadrado',
      moveDistance: 'Distância de movimento',
      moveDistanceDesc: '{squares} quadrado(s) — {pixels} px por movimento',
      autoFace: 'Orientação automática ao mover',
      humour: 'Humor (easter eggs)',
      language: 'Idioma',
      profileCreationMode: 'Criação de perfis',
      on: 'Ligado',
      off: 'Desligado',
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Opções sempre que o sandbox da API inicia.',
      },
      moreInHelp: 'O folheto de ajuda lista todos os comandos e configurações.',
    },
    profiles: {
      none: 'Nenhum perfil de token animado configurado.',
      noProfile: 'O token selecionado não tem perfil atribuído.',
      id: 'ID do perfil',
      displayName: 'Nome de exibição',
      mappedStates: 'Estados associados',
      noneValue: '(nenhum)',
      personal: 'pessoal',
      owner: 'Dono',
      submittedBy: 'enviado por',
      approveHint:
        'Digite !adam --profile approve &lt;id&gt; para aprovar ou reject &lt;id&gt; para rejeitar.',
    },
    menu: {
      title: 'A.D.A.M. – Painel de controle',
      movement: 'Movimento',
      facing: 'Orientação',
      state: 'Estado',
      stateLabel: 'Estado',
      facingLabel: 'Orientação',
      profileLabel: 'Perfil',
      noProfile: 'Sem perfil',
      help: 'Ajuda',
      config: 'Opções',
      states: {
        idle: 'Parado',
        combat: 'Combate',
        walk: 'Caminhar',
        dash: 'Disparada',
        sneak: 'Furtividade',
        rage: 'Fúria',
        spellcasting: 'Conjurar',
        help: 'Ajudar',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Versão',
      updatedLabel: 'Atualizado',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Movido a SIMON.<br>Que com certeza não se chama Simon.',
      ready: 'MOD PRONTO',
    },
    buttons: {
      menu: 'Menu',
      help: 'Ajuda',
      settings: 'Opções',
      hideReady: 'Ocultar ao carregar',
      installMacro: 'Instalar macro',
      helpHandout: 'Abrir o folheto de ajuda',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> está pronto.',
      hint: 'Para ver um cartão curto sempre que o sandbox da API iniciar, ative "{setting}" nas Configurações.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> está pronto. Selecione um token e abra o menu para movê-lo, orientá-lo e animá-lo, ou instale a macro ADAM-Menu para seus jogadores.',
    },
    handout: {
      intro:
        'O A.D.A.M. move, gira e anima tokens com comandos de chat, com o painel de controle ou com botões nas suas próprias entradas do diário.',
      commands: {
        heading: 'Comandos',
        note: 'Digite os comandos exatamente como aparecem: as palavras deles ficam em inglês em todos os idiomas.',
        colCommand: 'Comando',
        colDescription: 'O que faz',
      },
      settings: {
        heading: 'Configurações',
        body: 'Só o Mestre pode alterar as configurações. A maioria também pode ser definida nas opções One-Click do Mod.',
        colSetting: 'Configuração',
        colCommand: 'Comando',
        colDefault: 'Padrão',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha o idioma com !adam --config language <código>.',
        switch: 'Clique em um código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome original',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Token desconhecido',
    },
    reference: {
      movement: {
        title: 'Movimento',
        note: 'Direções: {directions} (ou o nome completo: north, northeast, etc.)',
        move: 'Move o token selecionado um passo.',
      },
      facing: {
        title: 'Orientação',
        face: 'Gira o token sem movê-lo.',
      },
      state: {
        title: 'Estado',
        note: 'Estados: {states}',
        state: 'Define o estado de movimento ou de ação do token.',
        action: 'Outro nome para <code>--state</code>. Também aceita spellcast e mage-hand.',
      },
      menu: {
        title: 'Menu',
        menu: 'Abre o painel de controle do A.D.A.M. para o token selecionado.',
      },
      config: {
        title: 'Configurações (Mestre)',
        show: 'Mostra as configurações atuais.',
        gridSize: 'Pixels por quadrado da grade (padrão: 70).',
        moveDistance: 'Quadrados por movimento (padrão: 1).',
        autoFace: 'Gira o token na direção em que ele se move (padrão: on).',
        humour: 'Respostas com easter eggs (padrão: on).',
        language: 'Idioma das mensagens (por exemplo fr, de, ja).',
        profileCreationMode: 'Quem pode criar perfis: gm-only (padrão), gm-approved ou all-users.',
        reset: 'Volta todas as configurações ao padrão.',
      },
      profiles: {
        title: 'Perfis de token animado',
        note: 'Um perfil liga o estado e a orientação de um token às faces de um token de tabela aleatória.',
        list: 'Lista todos os perfis.',
        show: 'Mostra o perfil do token selecionado.',
        create: 'Cria um perfil novo e vazio.',
        editSide: 'Escolhe a face mostrada para um estado e uma orientação.',
        rename: 'Renomeia um perfil.',
        delete: 'Exclui um perfil.',
        assign: 'Atribui um perfil ao token selecionado.',
        remove: 'Remove o perfil do token selecionado.',
      },
      drafts: {
        title: 'Rascunhos para aprovação do Mestre',
        draft: 'Envia um rascunho de perfil para o Mestre revisar.',
        draftSide: 'Escolhe, em um rascunho, a face mostrada para um estado e uma orientação.',
        review: 'Lista os rascunhos aguardando revisão (só o Mestre).',
        approve: 'Aprova um rascunho (só o Mestre).',
        reject: 'Rejeita um rascunho (só o Mestre).',
      },
      info: {
        title: 'Informações',
        version: 'Mostra a versão.',
        credits: 'Mostra os créditos.',
        help: 'Mostra esta ajuda.',
        installMacro: 'Instala a macro ADAM-Menu (só o Mestre).',
      },
      simon: {
        title: 'Alias easter egg',
        move: 'O mesmo que <code>{command} --move</code>.',
        state: 'O mesmo que <code>{command} --state</code>.',
        face: 'O mesmo que <code>{command} --face</code>.',
        action: 'O mesmo que <code>{command} --action</code>.',
      },
      journal: {
        title: 'Painéis de controle no diário',
        note: 'Coloque botões nas suas próprias entradas do diário para criar painéis de controle. Por exemplo:',
        moveN: 'Mover para o norte.',
        moveNw: 'Mover para o noroeste.',
        menu: 'Abrir o painel de controle.',
      },
    },
  };

  const TRANSLATION$4 = {
    titles: {
      error: 'Ошибка',
      noTokenSelected: 'Токен не выбран',
      tokenError: 'Ошибка токена',
      missingDirection: 'Не указано направление',
      invalidDirection: 'Неверное направление',
      missingState: 'Не указано состояние',
      invalidState: 'Неверное состояние',
      missingAction: 'Не указано действие',
      invalidAction: 'Неверное действие',
      accessDenied: 'Доступ запрещён',
      invalidValue: 'Неверное значение',
      unknownCommand: 'Неизвестная команда',
      moveError: 'Ошибка перемещения',
      macroExists: 'Макрос уже существует',
      macroInstalled: 'Макрос установлен',
      invalidUsage: 'Неверный синтаксис',
      profileAssigned: 'Профиль назначен',
      profileRemoved: 'Профиль снят',
      unknownProfile: 'Неизвестный профиль',
      configuration: 'Настройки',
      settingsReset: 'Настройки сброшены',
      scriptReady: 'Мод готов',
      versionInfo: 'Сведения о версии',
      creditsTitle: 'Авторы',
      adamsMenu: 'A.D.A.M. — пульт управления',
      adamsHelp: 'A.D.A.M. — справка',
      adamsSettings: 'A.D.A.M. — настройки',
      profiles: 'Настроенные профили',
      tokenProfile: 'Профиль токена',
      success: 'Готово',
      langSet: 'Язык установлен',
      langInvalid: 'Неверный язык',
      profileCreated: 'Профиль создан',
      profileUpdated: 'Профиль обновлён',
      profileDeleted: 'Профиль удалён',
      profileRenamed: 'Профиль переименован',
      draftSubmitted: 'Черновик отправлен',
      draftApproved: 'Черновик одобрен',
      draftRejected: 'Черновик отклонён',
      pendingDrafts: 'Черновики профилей на рассмотрении',
      profileCreationMode: 'Режим создания профилей',
      draftNotification: 'Черновик профиля ждёт рассмотрения',
      welcome: 'Добро пожаловать в A.D.A.M.',
    },
    errors: {
      noTokenSelected: 'Токен не выбран. Сначала выберите токен, затем нажмите кнопку направления.',
      noTokenSelectedStill: 'Токен по-прежнему не выбран.',
      noTokenSelectedPersistent: 'Восхищаюсь вашим упорством. Сначала выберите токен.',
      tokenNotFound: 'Выбранный токен не найден.',
      missingDirection:
        'Укажите направление. Пример: <code>!adam --move n</code><br><em>Направления: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Неизвестное направление: <strong>{value}</strong><br><br>Допустимо: n, ne, e, se, s, sw, w, nw (или полные названия, например north, northeast)',
      missingState: 'Укажите состояние.<br>Допустимо: {states}',
      invalidState: 'Неизвестное состояние: <strong>{value}</strong><br><br>Допустимо: {states}',
      missingAction: 'Укажите действие. Примеры: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Неизвестное действие: <strong>{value}</strong><br><br>Известные действия: {actions}',
      accessDeniedConfig: 'Менять настройки может только мастер.',
      accessDeniedProfileAssign: 'Назначать профили может только мастер.',
      accessDeniedProfileRemove: 'Снимать профили может только мастер.',
      accessDeniedMacro: 'Устанавливать макросы может только мастер.',
      accessDeniedReset: 'Сбрасывать настройки может только мастер.',
      unknownCommand:
        'Неизвестная команда. Введите <code>!adam --help</code>, чтобы увидеть список доступных команд.',
      moveFailed: 'Не удалось переместить токен.',
      gridSizeInvalid: 'Размер сетки должен быть целым числом от 10 до 1000 (пикселей).',
      moveDistanceInvalid: 'Дальность перемещения должна быть целым числом от 1 до 20 (клеток).',
      autoFaceInvalid: 'Значение автоповорота должно быть: on или off.',
      humourInvalid: 'Значение юмора должно быть: on или off.',
      langInvalid: 'Неверная локаль. Поддерживаются: {locales}',
      profileUsage:
        'Использование: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Использование: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Профиль <strong>{id}</strong> не существует. Введите <code>!adam --profile list</code>, чтобы увидеть доступные профили.',
      profileUnknownSub:
        'Неизвестная подкоманда профиля: <strong>{sub}</strong><br><br>Допустимо: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Неверный ID профиля: <strong>{id}</strong>. Используйте только буквы, цифры, дефисы и подчёркивания (не более 50 символов).',
      profileAlreadyExists:
        'Профиль <strong>{id}</strong> уже существует. Измените его командой <code>!adam --profile edit-side</code> или сначала удалите.',
      profileNotFound: 'Профиль <strong>{id}</strong> не найден.',
      profileCreateUsage:
        'Использование: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Использование: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Использование: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Использование: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Использование: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Использование: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Для <strong>{id}</strong> нет черновика на рассмотрении. Отправьте его командой <code>!adam --profile draft</code>.',
      profileGmOnly: 'Создавать профили может только мастер.',
      profileEditGmOnly: 'Изменять этот профиль может только мастер.',
      profileDeleteGmOnly: 'Удалять этот профиль может только мастер.',
      profileGlobalReadOnly:
        'Профиль <strong>{id}</strong> — глобальный, изменять его может только мастер.',
      profileNotOwned: 'Вы не владелец профиля <strong>{id}</strong> и не можете его изменять.',
      profileModeRequiresDraft:
        'В этой игре для создания профиля нужно одобрение мастера. Отправьте черновик командой <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl:
        'Личные профили можно назначать только токенам, которыми вы управляете.',
      profileAssignNotOwned:
        'Свои профили можно назначать только токенам, которыми вы управляете. Профиль <strong>{id}</strong> принадлежит другому игроку.',
      profileCreationModeInvalid:
        'Неверный режим создания профилей. Допустимо: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Просматривать черновики на рассмотрении может только мастер.',
      profileApproveGmOnly: 'Одобрять черновики профилей может только мастер.',
      profileRejectGmOnly: 'Отклонять черновики профилей может только мастер.',
      invalidAnimSet: 'Набор анимаций должен быть: north или south.',
      invalidSideNumber: 'Номер стороны должен быть целым положительным числом (1 или больше).',
      noDrafts: 'Нет черновиков профилей на рассмотрении.',
      profileDraftConflict:
        'Черновик для <strong>{id}</strong> уже ждёт рассмотрения и принадлежит другому игроку.',
      profileDraftNotGmApproved:
        'Отправлять черновики можно, только если режим создания профилей — <code>gm-approved</code>.',
      profileApproveConflict:
        'Активный профиль <strong>{id}</strong> уже существует. Удалите его, прежде чем одобрять этот черновик.',
      macroExists: 'Макрос с именем «<strong>{name}</strong>» уже существует.',
      showReadyMessageInvalid: 'Значение сообщения о готовности должно быть: on или off.',
      simonUnknown:
        'Саймон не умеет: <em>{command}</em><br><br>Попробуйте: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> теперь смотрит на <strong>{direction}</strong>.',
      stateSet: 'Состояние <strong>{token}</strong>: <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong>, действие: <strong>{action}</strong> → состояние: <strong>{state}</strong>.',
      profileAssigned: 'Профиль <strong>{id}</strong> назначен токену <strong>{token}</strong>.',
      profileRemoved: 'Профиль снят с токена <strong>{token}</strong>.',
      profileCreated: 'Профиль <strong>{id}</strong> создан.',
      profileSideSet: 'Профиль <strong>{id}</strong>: {state}/{animSet} → сторона {number}.',
      profileRenamed: 'Профиль <strong>{id}</strong> переименован в <strong>{name}</strong>.',
      profileDeleted: 'Профиль <strong>{id}</strong> удалён.',
      profileDraftSubmitted:
        'Черновик профиля <strong>{id}</strong> отправлен мастеру на одобрение.',
      profileDraftApproved:
        'Черновик профиля <strong>{id}</strong> одобрен и добавлен в активные профили.',
      profileDraftRejected: 'Черновик профиля <strong>{id}</strong> отклонён.',
      macroInstalled: 'Глобальный макрос «<strong>{name}</strong>» создан и виден всем игрокам.',
      configUpdated: 'Настройки обновлены.',
      settingsReset: '<strong>Настройки сброшены к заводским значениям.</strong>',
      langSet: 'Выбран язык {locale}.',
    },
    settings: {
      gridSize: 'Размер сетки',
      gridSizeDesc: '{size}px на клетку',
      moveDistance: 'Дальность перемещения',
      moveDistanceDesc: 'Клеток: {squares} — {pixels}px за ход',
      autoFace: 'Автоповорот при движении',
      humour: 'Юмор (пасхалки)',
      language: 'Язык',
      profileCreationMode: 'Режим создания профилей',
      on: 'Вкл.',
      off: 'Выкл.',
      showReadyMessage: {
        label: 'Показывать сообщение о готовности при загрузке',
        desc: 'При каждом запуске песочницы API шепчет мастеру короткую карточку с кнопками Меню, Справка и Настройки.',
      },
      moreInHelp: 'Все команды и настройки перечислены в раздаточном материале со справкой.',
    },
    profiles: {
      none: 'Профили анимированных токенов не настроены.',
      noProfile: 'Выбранному токену не назначен профиль.',
      id: 'ID профиля',
      displayName: 'Отображаемое имя',
      mappedStates: 'Привязанные состояния',
      noneValue: '(нет)',
      personal: 'личный',
      owner: 'Владелец',
      submittedBy: 'отправил',
      approveHint:
        'Введите !adam --profile approve &lt;id&gt;, чтобы одобрить, или reject &lt;id&gt;, чтобы отклонить.',
    },
    menu: {
      title: 'A.D.A.M. — пульт управления',
      movement: 'Движение',
      facing: 'Поворот',
      state: 'Состояние',
      stateLabel: 'Состояние',
      facingLabel: 'Поворот',
      profileLabel: 'Профиль',
      noProfile: 'Нет профиля',
      help: 'Справка',
      config: 'Настройки',
      states: {
        idle: 'Покой',
        combat: 'Бой',
        walk: 'Ходьба',
        dash: 'Рывок',
        sneak: 'Скрытность',
        rage: 'Ярость',
        spellcasting: 'Колдовство',
        help: 'Помощь',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Версия',
      updatedLabel: 'Обновлено',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Работает на SIMON.<br>И его точно не зовут Саймон.',
      ready: 'МОД ГОТОВ',
    },
    buttons: {
      menu: 'Меню',
      help: 'Справка',
      settings: 'Настройки',
      hideReady: 'Скрыть при загрузке',
      installMacro: 'Установить макрос',
      helpHandout: 'Открыть раздаточный материал «Справка»',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> готов. Выберите токен и откройте меню, чтобы перемещать, поворачивать и анимировать его, или установите макрос ADAM-Menu для игроков.',
    },
    handout: {
      intro:
        'A.D.A.M. перемещает, поворачивает и анимирует токены командами в чате, через меню пульта управления или кнопками в ваших собственных записях журнала.',
      commands: {
        heading: 'Команды',
        note: 'Вводите команды точно так, как они написаны: их слова на любом языке остаются английскими.',
        colCommand: 'Команда',
        colDescription: 'Что делает',
      },
      settings: {
        heading: 'Настройки',
        body: 'Менять настройки может только мастер. Большинство из них также можно задать в параметрах One-Click мода.',
        colSetting: 'Настройка',
        colCommand: 'Команда',
        colDefault: 'По умолчанию',
      },
      languages: {
        heading: 'Языки',
        body: 'Выберите язык командой !adam --config language <code>.',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
        colCode: 'Код',
        colName: 'Язык',
        colNative: 'Самоназвание',
      },
    },
    names: {
      token: 'Токен',
      unknownToken: 'Неизвестный токен',
    },
    reference: {
      movement: {
        title: 'Движение',
        note: 'Направления: {directions} (или полные названия: north, northeast и т. д.)',
        move: 'Переместить выбранный токен на один шаг.',
      },
      facing: {
        title: 'Поворот',
        face: 'Повернуть токен, не перемещая его.',
      },
      state: {
        title: 'Состояние',
        note: 'Состояния: {states}',
        state: 'Задать токену состояние движения или действия.',
        action: 'Другое имя для <code>--state</code>. Также принимает spellcast и mage-hand.',
      },
      menu: {
        title: 'Меню',
        menu: 'Открыть пульт управления A.D.A.M. для выбранного токена.',
      },
      config: {
        title: 'Настройки (мастер)',
        show: 'Показать текущие настройки.',
        gridSize: 'Пикселей в клетке сетки (по умолчанию: 70).',
        moveDistance: 'Клеток за одно перемещение (по умолчанию: 1).',
        autoFace: 'Поворачивать токен при движении (по умолчанию: on).',
        humour: 'Шуточные ответы-пасхалки (по умолчанию: on).',
        language: 'Язык сообщений (например, fr, de, ja).',
        profileCreationMode:
          'Кто может создавать профили: gm-only (по умолчанию), gm-approved или all-users.',
        reset: 'Вернуть все настройки к значениям по умолчанию.',
      },
      profiles: {
        title: 'Профили анимированных токенов',
        note: 'Профиль связывает состояние и поворот токена со сторонами токена из случайной таблицы.',
        list: 'Показать все профили.',
        show: 'Показать профиль выбранного токена.',
        create: 'Создать новый пустой профиль.',
        editSide: 'Выбрать сторону, которая показывается для состояния и поворота.',
        rename: 'Переименовать профиль.',
        delete: 'Удалить профиль.',
        assign: 'Назначить профиль выбранному токену.',
        remove: 'Снять профиль с выбранного токена.',
      },
      drafts: {
        title: 'Черновики на одобрение мастера',
        draft: 'Отправить черновик профиля мастеру на рассмотрение.',
        draftSide: 'Выбрать сторону для состояния и поворота в черновике.',
        review: 'Показать черновики, ждущие рассмотрения (только мастер).',
        approve: 'Одобрить черновик (только мастер).',
        reject: 'Отклонить черновик (только мастер).',
      },
      info: {
        title: 'Сведения',
        version: 'Показать версию.',
        credits: 'Показать авторов.',
        help: 'Показать эту справку.',
        installMacro: 'Установить макрос ADAM-Menu (только мастер).',
      },
      simon: {
        title: 'Шуточный псевдоним',
        move: 'То же, что <code>{command} --move</code>.',
        state: 'То же, что <code>{command} --state</code>.',
        face: 'То же, что <code>{command} --face</code>.',
        action: 'То же, что <code>{command} --action</code>.',
      },
      journal: {
        title: 'Панели управления в журнале',
        note: 'Добавьте кнопки в свои записи журнала, и получатся панели управления. Например:',
        moveN: 'Шаг на север.',
        moveNw: 'Шаг на северо-запад.',
        menu: 'Открыть пульт управления.',
      },
    },
  };

  const TRANSLATION$3 = {
    titles: {
      error: 'Error',
      noTokenSelected: 'Ninguna ficha seleccionada',
      tokenError: 'Error de ficha',
      missingDirection: 'Falta la dirección',
      invalidDirection: 'Dirección no válida',
      missingState: 'Falta el estado',
      invalidState: 'Estado no válido',
      missingAction: 'Falta la acción',
      invalidAction: 'Acción no válida',
      accessDenied: 'Acceso denegado',
      invalidValue: 'Valor no válido',
      unknownCommand: 'Comando desconocido',
      moveError: 'Error de movimiento',
      macroExists: 'La macro ya existe',
      macroInstalled: 'Macro instalada',
      invalidUsage: 'Uso incorrecto',
      profileAssigned: 'Perfil asignado',
      profileRemoved: 'Perfil quitado',
      unknownProfile: 'Perfil desconocido',
      configuration: 'Ajustes',
      settingsReset: 'Ajustes restablecidos',
      scriptReady: 'Mod listo',
      versionInfo: 'Información de versión',
      creditsTitle: 'Créditos',
      adamsMenu: 'A.D.A.M. – Panel de control',
      adamsHelp: 'A.D.A.M. – Ayuda',
      adamsSettings: 'A.D.A.M. – Ajustes',
      profiles: 'Perfiles configurados',
      tokenProfile: 'Perfil de la ficha',
      success: 'Hecho',
      langSet: 'Idioma cambiado',
      langInvalid: 'Idioma no válido',
      profileCreated: 'Perfil creado',
      profileUpdated: 'Perfil actualizado',
      profileDeleted: 'Perfil eliminado',
      profileRenamed: 'Perfil renombrado',
      draftSubmitted: 'Borrador enviado',
      draftApproved: 'Borrador aprobado',
      draftRejected: 'Borrador rechazado',
      pendingDrafts: 'Borradores de perfil pendientes',
      profileCreationMode: 'Creación de perfiles',
      draftNotification: 'Borrador de perfil pendiente',
      welcome: 'Te damos la bienvenida a A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'No hay ninguna ficha seleccionada. Selecciona primero una ficha y luego haz clic en una dirección.',
      noTokenSelectedStill: 'Sigue sin haber ninguna ficha seleccionada.',
      noTokenSelectedPersistent: 'Admiro tu insistencia. Selecciona primero una ficha.',
      tokenNotFound: 'No se encuentra la ficha seleccionada.',
      missingDirection:
        'Indica una dirección. Ejemplo: <code>!adam --move n</code><br><em>Direcciones: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Dirección desconocida: <strong>{value}</strong><br><br>Valores posibles: n, ne, e, se, s, sw, w, nw (o el nombre completo, como north, northeast)',
      missingState: 'Indica un estado.<br>Valores posibles: {states}',
      invalidState:
        'Estado desconocido: <strong>{value}</strong><br><br>Valores posibles: {states}',
      missingAction:
        'Indica una acción. Ejemplos: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Acción desconocida: <strong>{value}</strong><br><br>Acciones conocidas: {actions}',
      accessDeniedConfig: 'Solo el DJ puede cambiar los ajustes.',
      accessDeniedProfileAssign: 'Solo el DJ puede asignar perfiles.',
      accessDeniedProfileRemove: 'Solo el DJ puede quitar perfiles.',
      accessDeniedMacro: 'Solo el DJ puede instalar la macro.',
      accessDeniedReset: 'Solo el DJ puede restablecer los ajustes.',
      unknownCommand:
        'Comando desconocido. Escribe <code>!adam --help</code> para ver la lista de comandos.',
      moveFailed: 'No se ha podido mover.',
      gridSizeInvalid:
        'El tamaño de la cuadrícula debe ser un número entero entre 10 y 1000 (píxeles).',
      moveDistanceInvalid:
        'La distancia de movimiento debe ser un número entero entre 1 y 20 (casillas).',
      autoFaceInvalid: 'La orientación automática solo admite on u off.',
      humourInvalid: 'El humor solo admite on u off.',
      langInvalid: 'Idioma no válido. Idiomas disponibles: {locales}',
      profileUsage:
        'Uso: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Uso: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'El perfil <strong>{id}</strong> no existe. Escribe <code>!adam --profile list</code> para ver los perfiles disponibles.',
      profileUnknownSub:
        'Subcomando de perfil desconocido: <strong>{sub}</strong><br><br>Valores posibles: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'ID de perfil no válido: <strong>{id}</strong>. Usa solo letras, números, guiones y guiones bajos (máximo 50 caracteres).',
      profileAlreadyExists:
        'El perfil <strong>{id}</strong> ya existe. Modifícalo con <code>!adam --profile edit-side</code> o elimínalo primero.',
      profileNotFound: 'No se encuentra el perfil <strong>{id}</strong>.',
      profileCreateUsage:
        'Uso: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Uso: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Uso: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Uso: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Uso: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Uso: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'No hay ningún borrador pendiente para <strong>{id}</strong>. Envía uno con <code>!adam --profile draft</code>.',
      profileGmOnly: 'Solo el DJ puede crear perfiles.',
      profileEditGmOnly: 'Solo el DJ puede modificar este perfil.',
      profileDeleteGmOnly: 'Solo el DJ puede eliminar este perfil.',
      profileGlobalReadOnly:
        'El perfil <strong>{id}</strong> es un perfil global y solo el DJ puede modificarlo.',
      profileNotOwned: 'El perfil <strong>{id}</strong> no es tuyo, así que no puedes modificarlo.',
      profileModeRequiresDraft:
        'En esta partida, los perfiles nuevos necesitan la aprobación del DJ. Envía un borrador con <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl: 'Solo puedes asignar perfiles personales a las fichas que controlas.',
      profileAssignNotOwned:
        'Solo puedes asignar tus propios perfiles, y solo a las fichas que controlas. El perfil <strong>{id}</strong> es de otro jugador.',
      profileCreationModeInvalid:
        'Modo de creación de perfiles no válido. Valores posibles: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Solo el DJ puede revisar los borradores pendientes.',
      profileApproveGmOnly: 'Solo el DJ puede aprobar borradores de perfil.',
      profileRejectGmOnly: 'Solo el DJ puede rechazar borradores de perfil.',
      invalidAnimSet: 'El conjunto de animación debe ser north o south.',
      invalidSideNumber: 'El número de cara debe ser un número entero positivo (1 o más).',
      noDrafts: 'No hay borradores de perfil pendientes.',
      profileDraftConflict:
        'Ya hay un borrador pendiente para <strong>{id}</strong> y es de otro jugador.',
      profileDraftNotGmApproved:
        'Solo se pueden enviar borradores cuando el modo de creación de perfiles es <code>gm-approved</code>.',
      profileApproveConflict:
        'Ya existe un perfil activo llamado <strong>{id}</strong>. Elimínalo antes de aprobar este borrador.',
      macroExists: 'Ya existe una macro llamada «<strong>{name}</strong>».',
      showReadyMessageInvalid: 'El mensaje de listo solo admite on u off.',
      simonUnknown:
        'Simon no sabe hacer esto: <em>{command}</em><br><br>Prueba: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> ahora mira hacia <strong>{direction}</strong>.',
      stateSet: 'Estado de <strong>{token}</strong>: <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> – acción: <strong>{action}</strong> → estado: <strong>{state}</strong>.',
      profileAssigned: 'Perfil <strong>{id}</strong> asignado a <strong>{token}</strong>.',
      profileRemoved: 'Perfil quitado de <strong>{token}</strong>.',
      profileCreated: 'Perfil <strong>{id}</strong> creado.',
      profileSideSet: 'Perfil <strong>{id}</strong>: {state}/{animSet} → cara {number}.',
      profileRenamed: 'Perfil <strong>{id}</strong> renombrado como <strong>{name}</strong>.',
      profileDeleted: 'Perfil <strong>{id}</strong> eliminado.',
      profileDraftSubmitted:
        'Borrador del perfil <strong>{id}</strong> enviado al DJ para su aprobación.',
      profileDraftApproved:
        'Borrador de perfil <strong>{id}</strong> aprobado y añadido a los perfiles activos.',
      profileDraftRejected: 'El borrador del perfil <strong>{id}</strong> ha sido rechazado.',
      macroInstalled:
        'Se ha creado la macro global «<strong>{name}</strong>», visible para todos los jugadores.',
      configUpdated: 'Ajustes guardados.',
      settingsReset: '<strong>Todos los ajustes han vuelto a sus valores predeterminados.</strong>',
      langSet: 'Idioma cambiado a {locale}.',
    },
    settings: {
      gridSize: 'Tamaño de la cuadrícula',
      gridSizeDesc: '{size} px por casilla',
      moveDistance: 'Distancia de movimiento',
      moveDistanceDesc: '{squares} casilla(s) — {pixels} px por movimiento',
      autoFace: 'Orientación automática al moverse',
      humour: 'Humor (huevos de Pascua)',
      language: 'Idioma',
      profileCreationMode: 'Creación de perfiles',
      on: 'Activado',
      off: 'Desactivado',
      showReadyMessage: {
        label: 'Mostrar el mensaje de listo al cargar',
        desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Ajustes cada vez que se inicia el sandbox de la API.',
      },
      moreInHelp: 'El documento de ayuda recoge todos los comandos y ajustes.',
    },
    profiles: {
      none: 'No hay perfiles de ficha animada configurados.',
      noProfile: 'La ficha seleccionada no tiene ningún perfil asignado.',
      id: 'ID de perfil',
      displayName: 'Nombre visible',
      mappedStates: 'Estados asignados',
      noneValue: '(ninguno)',
      personal: 'personal',
      owner: 'Propietario',
      submittedBy: 'enviado por',
      approveHint:
        'Escribe !adam --profile approve &lt;id&gt; para aprobar o reject &lt;id&gt; para rechazar.',
    },
    menu: {
      title: 'A.D.A.M. – Panel de control',
      movement: 'Movimiento',
      facing: 'Orientación',
      state: 'Estado',
      stateLabel: 'Estado',
      facingLabel: 'Orientación',
      profileLabel: 'Perfil',
      noProfile: 'Sin perfil',
      help: 'Ayuda',
      config: 'Ajustes',
      states: {
        idle: 'Quieto',
        combat: 'Combate',
        walk: 'Caminar',
        dash: 'Correr',
        sneak: 'Sigilo',
        rage: 'Furia',
        spellcasting: 'Lanzar conjuro',
        help: 'Ayudar',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Versión',
      updatedLabel: 'Actualizado',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Funciona con SIMON.<br>Que, desde luego, no se llama Simon.',
      ready: 'MOD LISTO',
    },
    buttons: {
      menu: 'Menú',
      help: 'Ayuda',
      settings: 'Ajustes',
      hideReady: 'Ocultar al cargar',
      installMacro: 'Instalar macro',
      helpHandout: 'Abrir el documento de ayuda',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> está listo.',
      hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> está listo. Selecciona una ficha y abre el menú para moverla, orientarla y animarla, o instala la macro ADAM-Menu para tus jugadores.',
    },
    handout: {
      intro:
        'A.D.A.M. mueve, gira y anima fichas con comandos de chat, con el panel de control o con botones en tus propias entradas del diario.',
      commands: {
        heading: 'Comandos',
        note: 'Escribe los comandos tal como aparecen: sus palabras se quedan en inglés en todos los idiomas.',
        colCommand: 'Comando',
        colDescription: 'Qué hace',
      },
      settings: {
        heading: 'Ajustes',
        body: 'Solo el DJ puede cambiar los ajustes. La mayoría también se pueden configurar en las opciones One-Click del Mod.',
        colSetting: 'Ajuste',
        colCommand: 'Comando',
        colDefault: 'Predeterminado',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Elige el idioma con !adam --config language <code>.',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nombre propio',
      },
    },
    names: {
      token: 'Ficha',
      unknownToken: 'Ficha desconocida',
    },
    reference: {
      movement: {
        title: 'Movimiento',
        note: 'Direcciones: {directions} (o el nombre completo: north, northeast, etc.)',
        move: 'Mueve la ficha seleccionada un paso.',
      },
      facing: {
        title: 'Orientación',
        face: 'Gira la ficha sin moverla.',
      },
      state: {
        title: 'Estado',
        note: 'Estados: {states}',
        state: 'Fija el estado de movimiento o de acción de la ficha.',
        action: 'Otro nombre de <code>--state</code>. También admite spellcast y mage-hand.',
      },
      menu: {
        title: 'Menú',
        menu: 'Abre el panel de control de A.D.A.M. para la ficha seleccionada.',
      },
      config: {
        title: 'Ajustes (DJ)',
        show: 'Muestra los ajustes actuales.',
        gridSize: 'Píxeles por casilla de la cuadrícula (predeterminado: 70).',
        moveDistance: 'Casillas por movimiento (predeterminado: 1).',
        autoFace: 'Gira la ficha hacia donde se mueve (predeterminado: on).',
        humour: 'Respuestas con huevos de Pascua (predeterminado: on).',
        language: 'Idioma de los mensajes (por ejemplo fr, de, ja).',
        profileCreationMode:
          'Quién puede crear perfiles: gm-only (predeterminado), gm-approved o all-users.',
        reset: 'Devuelve todos los ajustes a su valor predeterminado.',
      },
      profiles: {
        title: 'Perfiles de ficha animada',
        note: 'Un perfil vincula el estado y la orientación de una ficha con las caras de una ficha de tabla aleatoria.',
        list: 'Lista todos los perfiles.',
        show: 'Muestra el perfil de la ficha seleccionada.',
        create: 'Crea un perfil nuevo y vacío.',
        editSide: 'Elige la cara que se muestra para un estado y una orientación.',
        rename: 'Cambia el nombre de un perfil.',
        delete: 'Elimina un perfil.',
        assign: 'Asigna un perfil a la ficha seleccionada.',
        remove: 'Quita el perfil de la ficha seleccionada.',
      },
      drafts: {
        title: 'Borradores para que los apruebe el DJ',
        draft: 'Envía un borrador de perfil al DJ para que lo revise.',
        draftSide:
          'Elige, en un borrador, la cara que se muestra para un estado y una orientación.',
        review: 'Lista los borradores pendientes de revisión (solo el DJ).',
        approve: 'Aprueba un borrador (solo el DJ).',
        reject: 'Rechaza un borrador (solo el DJ).',
      },
      info: {
        title: 'Información',
        version: 'Muestra la versión.',
        credits: 'Muestra los créditos.',
        help: 'Muestra esta ayuda.',
        installMacro: 'Instala la macro ADAM-Menu (solo el DJ).',
      },
      simon: {
        title: 'Alias de huevo de Pascua',
        move: 'Lo mismo que <code>{command} --move</code>.',
        state: 'Lo mismo que <code>{command} --state</code>.',
        face: 'Lo mismo que <code>{command} --face</code>.',
        action: 'Lo mismo que <code>{command} --action</code>.',
      },
      journal: {
        title: 'Paneles de control en el diario',
        note: 'Pon botones en tus propias entradas del diario para crear paneles de control. Por ejemplo:',
        moveN: 'Mover al norte.',
        moveNw: 'Mover al noroeste.',
        menu: 'Abrir el panel de control.',
      },
    },
  };

  const TRANSLATION$2 = {
    titles: {
      error: 'Fel',
      noTokenSelected: 'Ingen token vald',
      tokenError: 'Tokenfel',
      missingDirection: 'Riktning saknas',
      invalidDirection: 'Ogiltig riktning',
      missingState: 'Tillstånd saknas',
      invalidState: 'Ogiltigt tillstånd',
      missingAction: 'Handling saknas',
      invalidAction: 'Ogiltig handling',
      accessDenied: 'Åtkomst nekad',
      invalidValue: 'Ogiltigt värde',
      unknownCommand: 'Okänt kommando',
      moveError: 'Förflyttningsfel',
      macroExists: 'Makrot finns redan',
      macroInstalled: 'Makro installerat',
      invalidUsage: 'Felaktig användning',
      profileAssigned: 'Profil tilldelad',
      profileRemoved: 'Profil borttagen',
      unknownProfile: 'Okänd profil',
      configuration: 'Inställningar',
      settingsReset: 'Inställningar återställda',
      scriptReady: 'Mod redo',
      versionInfo: 'Versionsinfo',
      creditsTitle: 'Medverkande',
      adamsMenu: 'A.D.A.M. – Kontrollpanel',
      adamsHelp: 'A.D.A.M. – Hjälp',
      adamsSettings: 'A.D.A.M. – Inställningar',
      profiles: 'Konfigurerade profiler',
      tokenProfile: 'Tokenprofil',
      success: 'Klart',
      langSet: 'Språk inställt',
      langInvalid: 'Ogiltigt språk',
      profileCreated: 'Profil skapad',
      profileUpdated: 'Profil uppdaterad',
      profileDeleted: 'Profil raderad',
      profileRenamed: 'Profil omdöpt',
      draftSubmitted: 'Utkast inskickat',
      draftApproved: 'Utkast godkänt',
      draftRejected: 'Utkast avvisat',
      pendingDrafts: 'Väntande profilutkast',
      profileCreationMode: 'Läge för att skapa profiler',
      draftNotification: 'Profilutkast väntar',
      welcome: 'Välkommen till A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Ingen token vald. Välj först en token och klicka sedan på en riktningsknapp.',
      noTokenSelectedStill: 'Fortfarande ingen token vald.',
      noTokenSelectedPersistent: 'Jag beundrar din envishet. Välj en token först.',
      tokenNotFound: 'Den valda token kunde inte hittas.',
      missingDirection:
        'Ange en riktning. Exempel: <code>!adam --move n</code><br><em>Riktningar: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Okänd riktning: <strong>{value}</strong><br><br>Giltiga: n, ne, e, se, s, sw, w, nw (eller fullständiga namn som north, northeast)',
      missingState: 'Ange ett tillstånd.<br>Giltiga: {states}',
      invalidState: 'Okänt tillstånd: <strong>{value}</strong><br><br>Giltiga: {states}',
      missingAction: 'Ange en handling. Exempel: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: 'Okänd handling: <strong>{value}</strong><br><br>Kända handlingar: {actions}',
      accessDeniedConfig: 'Endast SL kan ändra inställningarna.',
      accessDeniedProfileAssign: 'Endast SL kan tilldela profiler.',
      accessDeniedProfileRemove: 'Endast SL kan ta bort profiler.',
      accessDeniedMacro: 'Endast SL kan installera makron.',
      accessDeniedReset: 'Endast SL kan återställa inställningarna.',
      unknownCommand:
        'Okänt kommando. Prova <code>!adam --help</code> för en lista över tillgängliga kommandon.',
      moveFailed: 'Förflyttningen misslyckades.',
      gridSizeInvalid: 'Rutnätsstorleken måste vara ett heltal mellan 10 och 1000 (pixlar).',
      moveDistanceInvalid: 'Förflyttningsavståndet måste vara ett heltal mellan 1 och 20 (rutor).',
      autoFaceInvalid: 'Värdet för automatisk vändning måste vara: on eller off.',
      humourInvalid: 'Värdet för humor måste vara: on eller off.',
      langInvalid: 'Ogiltigt språk. Stöds: {locales}',
      profileUsage:
        'Användning: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Användning: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Profilen <strong>{id}</strong> finns inte. Använd <code>!adam --profile list</code> för att se tillgängliga profiler.',
      profileUnknownSub:
        'Okänt underkommando för profil: <strong>{sub}</strong><br><br>Giltiga: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Ogiltigt profil-ID: <strong>{id}</strong>. Använd endast bokstäver, siffror, bindestreck och understreck (högst 50 tecken).',
      profileAlreadyExists:
        'Profilen <strong>{id}</strong> finns redan. Använd <code>!adam --profile edit-side</code> för att ändra den, eller radera den först.',
      profileNotFound: 'Profilen <strong>{id}</strong> hittades inte.',
      profileCreateUsage:
        'Användning: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Användning: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Användning: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Användning: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Användning: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Användning: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Inget väntande utkast hittades för <strong>{id}</strong>. Skicka in ett med <code>!adam --profile draft</code>.',
      profileGmOnly: 'Endast SL kan skapa profiler.',
      profileEditGmOnly: 'Endast SL kan ändra den här profilen.',
      profileDeleteGmOnly: 'Endast SL kan radera den här profilen.',
      profileGlobalReadOnly:
        'Profilen <strong>{id}</strong> är en global profil och kan endast ändras av SL.',
      profileNotOwned: 'Du äger inte profilen <strong>{id}</strong> och kan inte ändra den.',
      profileModeRequiresDraft:
        'I det här spelet kräver nya profiler godkännande av SL. Använd <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> för att skicka in ett utkast.',
      profileAssignNoControl: 'Du kan bara tilldela personliga profiler till tokens som du styr.',
      profileAssignNotOwned:
        'Du kan bara tilldela dina egna profiler till tokens som du styr. Profilen <strong>{id}</strong> tillhör en annan spelare.',
      profileCreationModeInvalid:
        'Ogiltigt läge för att skapa profiler. Giltiga: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Endast SL kan granska väntande utkast.',
      profileApproveGmOnly: 'Endast SL kan godkänna profilutkast.',
      profileRejectGmOnly: 'Endast SL kan avvisa profilutkast.',
      invalidAnimSet: 'Animationsuppsättningen måste vara: north eller south.',
      invalidSideNumber: 'Sidnumret måste vara ett positivt heltal (1 eller högre).',
      noDrafts: 'Inga väntande profilutkast.',
      profileDraftConflict:
        'Ett väntande utkast för <strong>{id}</strong> finns redan och tillhör en annan spelare.',
      profileDraftNotGmApproved:
        'Utkast kan bara skickas in när läget för att skapa profiler är <code>gm-approved</code>.',
      profileApproveConflict:
        'En aktiv profil med namnet <strong>{id}</strong> finns redan. Radera den innan du godkänner det här utkastet.',
      macroExists: "Ett makro med namnet '<strong>{name}</strong>' finns redan.",
      showReadyMessageInvalid: 'Värdet för klar-meddelandet måste vara: on eller off.',
      simonUnknown:
        'Simon vet inte hur man gör det här: <em>{command}</em><br><br>Prova: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> är nu vänd mot <strong>{direction}</strong>.',
      stateSet: 'Tillståndet för <strong>{token}</strong> är nu <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> handling: <strong>{action}</strong> → tillstånd: <strong>{state}</strong>.',
      profileAssigned: 'Profilen <strong>{id}</strong> har tilldelats <strong>{token}</strong>.',
      profileRemoved: 'Profilen har tagits bort från <strong>{token}</strong>.',
      profileCreated: 'Profilen <strong>{id}</strong> har skapats.',
      profileSideSet: 'Profil <strong>{id}</strong>: {state}/{animSet} → sida {number}.',
      profileRenamed: 'Profilen <strong>{id}</strong> har döpts om till <strong>{name}</strong>.',
      profileDeleted: 'Profilen <strong>{id}</strong> har raderats.',
      profileDraftSubmitted:
        'Utkastet till profilen <strong>{id}</strong> har skickats till SL för godkännande.',
      profileDraftApproved:
        'Profilutkastet <strong>{id}</strong> har godkänts och lagts till bland de aktiva profilerna.',
      profileDraftRejected: 'Profilutkastet <strong>{id}</strong> har avvisats.',
      macroInstalled:
        "Det globala makrot '<strong>{name}</strong>' har skapats och är synligt för alla spelare.",
      configUpdated: 'Inställningarna har uppdaterats.',
      settingsReset: '<strong>Inställningarna har återställts till standardvärdena.</strong>',
      langSet: 'Språket är inställt på {locale}.',
    },
    settings: {
      gridSize: 'Rutnätsstorlek',
      gridSizeDesc: '{size}px per ruta',
      moveDistance: 'Förflyttningsavstånd',
      moveDistanceDesc: '{squares} ruta/rutor — {pixels}px per förflyttning',
      autoFace: 'Vänd automatiskt vid förflyttning',
      humour: 'Humor (påskägg)',
      language: 'Språk',
      profileCreationMode: 'Läge för att skapa profiler',
      on: 'På',
      off: 'Av',
      showReadyMessage: {
        label: 'Visa klar-meddelandet vid laddning',
        desc: 'Viskar ett litet kort med knapparna Meny, Hjälp och Inställningar till SL varje gång API-sandlådan startar.',
      },
      moreInHelp: 'Hjälp-handouten listar alla kommandon och inställningar.',
    },
    profiles: {
      none: 'Inga animerade tokenprofiler är konfigurerade.',
      noProfile: 'Den valda token har ingen profil tilldelad.',
      id: 'Profil-ID',
      displayName: 'Visningsnamn',
      mappedStates: 'Kopplade tillstånd',
      noneValue: '(inga)',
      personal: 'personlig',
      owner: 'Ägare',
      submittedBy: 'inskickat av',
      approveHint:
        'Använd !adam --profile approve &lt;id&gt; för att godkänna eller reject &lt;id&gt; för att avvisa.',
    },
    menu: {
      title: 'A.D.A.M. – Kontrollpanel',
      movement: 'Förflyttning',
      facing: 'Riktning',
      state: 'Tillstånd',
      stateLabel: 'Tillstånd',
      facingLabel: 'Riktning',
      profileLabel: 'Profil',
      noProfile: 'Ingen profil',
      help: 'Hjälp',
      config: 'Inställningar',
      states: {
        idle: 'Vila',
        combat: 'Strid',
        walk: 'Gå',
        dash: 'Rusa',
        sneak: 'Smyga',
        rage: 'Raseri',
        spellcasting: 'Besvärja',
        help: 'Hjälpa',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Version',
      updatedLabel: 'Uppdaterad',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Drivs av SIMON.<br>Heter definitivt inte Simon.',
      ready: 'MOD REDO',
    },
    buttons: {
      menu: 'Meny',
      help: 'Hjälp',
      settings: 'Inställningar',
      hideReady: 'Dölj vid laddning',
      installMacro: 'Installera makro',
      helpHandout: 'Öppna Hjälp-handouten',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> är redo.',
      hint: 'Slå på "{setting}" under Inställningar för att se ett litet klar-kort varje gång API-sandlådan startar.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> är redo. Välj en token och öppna menyn för att flytta, vända och animera den, eller installera makrot ADAM-Menu åt dina spelare.',
    },
    handout: {
      intro:
        'A.D.A.M. flyttar, vänder och animerar tokens med chattkommandon, kontrollpanelens meny eller knappar i dina egna journalposter.',
      commands: {
        heading: 'Kommandon',
        note: 'Skriv kommandona exakt som de står här: orden i dem är engelska på alla språk.',
        colCommand: 'Kommando',
        colDescription: 'Vad det gör',
      },
      settings: {
        heading: 'Inställningar',
        body: 'Endast SL kan ändra inställningarna. De flesta kan även ställas in i Modens One-Click-alternativ.',
        colSetting: 'Inställning',
        colCommand: 'Kommando',
        colDefault: 'Standard',
      },
      languages: {
        heading: 'Språk',
        body: 'Välj språk med !adam --config language <kod>.',
        switch: 'Klicka på en kod för att byta till det språket.',
        colCode: 'Kod',
        colName: 'Språk',
        colNative: 'Eget namn',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Okänd token',
    },
    reference: {
      movement: {
        title: 'Förflyttning',
        note: 'Riktningar: {directions} (eller fullständiga namn: north, northeast osv.)',
        move: 'Flyttar den valda token en ruta.',
      },
      facing: {
        title: 'Riktning',
        face: 'Vänder token utan att flytta den.',
      },
      state: {
        title: 'Tillstånd',
        note: 'Tillstånd: {states}',
        state: 'Ställer in tokens förflyttnings- eller handlingstillstånd.',
        action: 'Ett annat namn för <code>--state</code>. Godtar även spellcast och mage-hand.',
      },
      menu: {
        title: 'Meny',
        menu: 'Öppnar A.D.A.M:s kontrollpanel för den valda token.',
      },
      config: {
        title: 'Inställningar (SL)',
        show: 'Visar de aktuella inställningarna.',
        gridSize: 'Pixlar per ruta i rutnätet (standard: 70).',
        moveDistance: 'Rutor per förflyttning (standard: 1).',
        autoFace: 'Vänder token när den flyttas (standard: on).',
        humour: 'Svar med påskägg (standard: on).',
        language: 'Språk för meddelandena (till exempel fr, de, ja).',
        profileCreationMode:
          'Vem som får skapa profiler: gm-only (standard), gm-approved eller all-users.',
        reset: 'Återställer alla inställningar till standard.',
      },
      profiles: {
        title: 'Animerade tokenprofiler',
        note: 'En profil kopplar en tokens tillstånd och riktning till sidorna på en token från en rollable table.',
        list: 'Listar alla profiler.',
        show: 'Visar profilen för den valda token.',
        create: 'Skapar en ny, tom profil.',
        editSide: 'Väljer vilken sida som visas för ett tillstånd och en riktning.',
        rename: 'Byter namn på en profil.',
        delete: 'Raderar en profil.',
        assign: 'Ger den valda token en profil.',
        remove: 'Tar bort profilen från den valda token.',
      },
      drafts: {
        title: 'Utkast för godkännande av SL',
        draft: 'Skickar ett profilutkast till SL för granskning.',
        draftSide: 'Väljer vilken sida som visas för ett tillstånd och en riktning i ett utkast.',
        review: 'Listar utkasten som väntar på granskning (endast SL).',
        approve: 'Godkänner ett utkast (endast SL).',
        reject: 'Avvisar ett utkast (endast SL).',
      },
      info: {
        title: 'Info',
        version: 'Visar versionen.',
        credits: 'Visar medverkande.',
        help: 'Visar den här hjälpen.',
        installMacro: 'Installerar makrot ADAM-Menu (endast SL).',
      },
      simon: {
        title: 'Påskäggsalias',
        move: 'Samma som <code>{command} --move</code>.',
        state: 'Samma som <code>{command} --state</code>.',
        face: 'Samma som <code>{command} --face</code>.',
        action: 'Samma som <code>{command} --action</code>.',
      },
      journal: {
        title: 'Knappaneler i journalen',
        note: 'Lägg knappar i dina egna journalposter för att göra knappaneler. Till exempel:',
        moveN: 'Flyttar norrut.',
        moveNw: 'Flyttar mot nordväst.',
        menu: 'Öppnar kontrollpanelen.',
      },
    },
  };

  const TRANSLATION$1 = {
    titles: {
      error: 'Hata',
      noTokenSelected: 'Token Seçilmedi',
      tokenError: 'Token Hatası',
      missingDirection: 'Yön Eksik',
      invalidDirection: 'Geçersiz Yön',
      missingState: 'Durum Eksik',
      invalidState: 'Geçersiz Durum',
      missingAction: 'Eylem Eksik',
      invalidAction: 'Geçersiz Eylem',
      accessDenied: 'Erişim Engellendi',
      invalidValue: 'Geçersiz Değer',
      unknownCommand: 'Bilinmeyen Komut',
      moveError: 'Hareket Hatası',
      macroExists: 'Makro Zaten Var',
      macroInstalled: 'Makro Kuruldu',
      invalidUsage: 'Hatalı Kullanım',
      profileAssigned: 'Profil Atandı',
      profileRemoved: 'Profil Kaldırıldı',
      unknownProfile: 'Bilinmeyen Profil',
      configuration: 'Ayarlar',
      settingsReset: 'Ayarlar Sıfırlandı',
      scriptReady: 'Mod Hazır',
      versionInfo: 'Sürüm Bilgisi',
      creditsTitle: 'Emeği Geçenler',
      adamsMenu: 'A.D.A.M. Kontrol Paneli',
      adamsHelp: 'A.D.A.M. Yardımı',
      adamsSettings: 'A.D.A.M. Ayarları',
      profiles: 'Tanımlı Profiller',
      tokenProfile: 'Token Profili',
      success: 'Başarılı',
      langSet: 'Dil Ayarlandı',
      langInvalid: 'Geçersiz Dil',
      profileCreated: 'Profil Oluşturuldu',
      profileUpdated: 'Profil Güncellendi',
      profileDeleted: 'Profil Silindi',
      profileRenamed: 'Profil Yeniden Adlandırıldı',
      draftSubmitted: 'Taslak Gönderildi',
      draftApproved: 'Taslak Onaylandı',
      draftRejected: 'Taslak Reddedildi',
      pendingDrafts: 'Onay Bekleyen Profil Taslakları',
      profileCreationMode: 'Profil Oluşturma Modu',
      draftNotification: 'Onay Bekleyen Profil Taslağı',
      welcome: "A.D.A.M.'a Hoş Geldiniz",
    },
    errors: {
      noTokenSelected:
        'Token seçilmedi. Lütfen önce bir token seçin, ardından bir yön düğmesine tıklayın.',
      noTokenSelectedStill: 'Hâlâ token seçilmedi.',
      noTokenSelectedPersistent: 'Azminize hayran kaldım. Önce bir token seçin.',
      tokenNotFound: 'Seçilen token bulunamadı.',
      missingDirection:
        'Lütfen bir yön belirtin. Örnek: <code>!adam --move n</code><br><em>Yönler: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Bilinmeyen yön: <strong>{value}</strong><br><br>Geçerli değerler: n, ne, e, se, s, sw, w, nw (veya north, northeast gibi tam adlar)',
      missingState: 'Lütfen bir durum belirtin.<br>Geçerli değerler: {states}',
      invalidState: 'Bilinmeyen durum: <strong>{value}</strong><br><br>Geçerli değerler: {states}',
      missingAction:
        'Lütfen bir eylem belirtin. Örnekler: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Bilinmeyen eylem: <strong>{value}</strong><br><br>Bilinen eylemler: {actions}',
      accessDeniedConfig: 'Ayarları yalnızca GM değiştirebilir.',
      accessDeniedProfileAssign: 'Profilleri yalnızca GM atayabilir.',
      accessDeniedProfileRemove: 'Profilleri yalnızca GM kaldırabilir.',
      accessDeniedMacro: 'Makroyu yalnızca GM kurabilir.',
      accessDeniedReset: 'Ayarları yalnızca GM sıfırlayabilir.',
      unknownCommand:
        'Bilinmeyen komut. Kullanılabilir komutların listesi için <code>!adam --help</code> yazın.',
      moveFailed: 'Hareket başarısız oldu.',
      gridSizeInvalid: 'Izgara boyutu 10 ile 1000 (piksel) arasında bir tam sayı olmalıdır.',
      moveDistanceInvalid: 'Hareket mesafesi 1 ile 20 (kare) arasında bir tam sayı olmalıdır.',
      autoFaceInvalid: 'Otomatik yönelme değeri on veya off olmalıdır.',
      humourInvalid: 'Mizah değeri on veya off olmalıdır.',
      langInvalid: 'Geçersiz dil. Desteklenen diller: {locales}',
      profileUsage:
        'Kullanım: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Kullanım: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        '<strong>{id}</strong> adlı bir profil yok. Kullanılabilir profilleri görmek için <code>!adam --profile list</code> komutunu kullanın.',
      profileUnknownSub:
        'Bilinmeyen profil alt komutu: <strong>{sub}</strong><br><br>Geçerli değerler: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Geçersiz profil kimliği: <strong>{id}</strong>. Yalnızca İngilizce harf, rakam, kısa çizgi ve alt çizgi kullanın (en fazla 50 karakter).',
      profileAlreadyExists:
        '<strong>{id}</strong> profili zaten var. Değiştirmek için <code>!adam --profile edit-side</code> komutunu kullanın ya da önce profili silin.',
      profileNotFound: '<strong>{id}</strong> profili bulunamadı.',
      profileCreateUsage:
        'Kullanım: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Kullanım: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Kullanım: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Kullanım: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Kullanım: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Kullanım: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        '<strong>{id}</strong> için onay bekleyen taslak bulunamadı. <code>!adam --profile draft</code> komutuyla bir taslak gönderin.',
      profileGmOnly: 'Profilleri yalnızca GM oluşturabilir.',
      profileEditGmOnly: 'Bu profili yalnızca GM değiştirebilir.',
      profileDeleteGmOnly: 'Bu profili yalnızca GM silebilir.',
      profileGlobalReadOnly:
        '<strong>{id}</strong> ortak bir profildir ve yalnızca GM tarafından değiştirilebilir.',
      profileNotOwned:
        '<strong>{id}</strong> profili size ait değil, bu yüzden onu değiştiremezsiniz.',
      profileModeRequiresDraft:
        'Bu oyunda profil oluşturmak GM onayı gerektirir. Taslak göndermek için <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> komutunu kullanın.',
      profileAssignNoControl:
        'Kişisel profilleri yalnızca kontrol ettiğiniz tokenlere atayabilirsiniz.',
      profileAssignNotOwned:
        'Kendi profillerinizi yalnızca kontrol ettiğiniz tokenlere atayabilirsiniz. <strong>{id}</strong> profili başka bir oyuncuya ait.',
      profileCreationModeInvalid:
        'Geçersiz profil oluşturma modu. Geçerli değerler: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Onay bekleyen taslakları yalnızca GM inceleyebilir.',
      profileApproveGmOnly: 'Profil taslaklarını yalnızca GM onaylayabilir.',
      profileRejectGmOnly: 'Profil taslaklarını yalnızca GM reddedebilir.',
      invalidAnimSet: 'Animasyon seti north veya south olmalıdır.',
      invalidSideNumber: 'Yüz numarası 1 veya daha büyük bir tam sayı olmalıdır.',
      noDrafts: 'Onay bekleyen profil taslağı yok.',
      profileDraftConflict:
        '<strong>{id}</strong> için onay bekleyen bir taslak zaten var ve başka bir oyuncuya ait.',
      profileDraftNotGmApproved:
        'Taslaklar yalnızca profil oluşturma modu <code>gm-approved</code> olduğunda gönderilebilir.',
      profileApproveConflict:
        '<strong>{id}</strong> adlı etkin bir profil zaten var. Bu taslağı onaylamadan önce o profili silin.',
      macroExists: "'<strong>{name}</strong>' adlı bir makro zaten var.",
      showReadyMessageInvalid: 'Hazır mesajını gösterme değeri on veya off olmalıdır.',
      simonUnknown:
        'Simon bunu nasıl yapacağını bilmiyor: <em>{command}</em><br><br>Şunu deneyin: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> artık <strong>{direction}</strong> yönüne bakıyor.',
      stateSet: '<strong>{token}</strong> durumu <strong>{state}</strong> olarak ayarlandı.',
      actionSet:
        '<strong>{token}</strong> eylem: <strong>{action}</strong> → durum: <strong>{state}</strong>.',
      profileAssigned: '<strong>{id}</strong> profili <strong>{token}</strong> tokenine atandı.',
      profileRemoved: 'Profil <strong>{token}</strong> tokeninden kaldırıldı.',
      profileCreated: '<strong>{id}</strong> profili oluşturuldu.',
      profileSideSet: '<strong>{id}</strong> profili: {state}/{animSet} → {number}. yüz.',
      profileRenamed: '<strong>{id}</strong> profilinin yeni adı: <strong>{name}</strong>.',
      profileDeleted: '<strong>{id}</strong> profili silindi.',
      profileDraftSubmitted: '<strong>{id}</strong> profil taslağı GM onayına gönderildi.',
      profileDraftApproved:
        '<strong>{id}</strong> profil taslağı onaylandı ve etkin profillere eklendi.',
      profileDraftRejected: '<strong>{id}</strong> profil taslağı reddedildi.',
      macroInstalled:
        "Ortak makro '<strong>{name}</strong>' oluşturuldu ve tüm oyuncular tarafından görülebiliyor.",
      configUpdated: 'Ayarlar güncellendi.',
      settingsReset: '<strong>Tüm ayarlar varsayılan değerlerine döndürüldü.</strong>',
      langSet: 'Dil {locale} olarak ayarlandı.',
    },
    settings: {
      gridSize: 'Izgara Boyutu',
      gridSizeDesc: 'Kare başına {size}px',
      moveDistance: 'Hareket Mesafesi',
      moveDistanceDesc: '{squares} kare — hareket başına {pixels}px',
      autoFace: 'Hareket Ederken Otomatik Yönelme',
      humour: 'Mizah (Sürpriz Yanıtlar)',
      language: 'Dil',
      profileCreationMode: 'Profil Oluşturma Modu',
      on: 'Açık',
      off: 'Kapalı',
      showReadyMessage: {
        label: 'Yüklenirken hazır mesajını göster',
        desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmeleri olan kısa bir kart fısıldar.",
      },
      moreInHelp: 'Tüm komutlar ve ayarlar Yardım belgesinde listelenir.',
    },
    profiles: {
      none: 'Tanımlı bir animasyonlu token profili yok.',
      noProfile: 'Seçilen tokene atanmış bir profil yok.',
      id: 'Profil Kimliği',
      displayName: 'Görünen Ad',
      mappedStates: 'Eşlenen Durumlar',
      noneValue: '(yok)',
      personal: 'kişisel',
      owner: 'Sahibi',
      submittedBy: 'gönderen',
      approveHint:
        'Onaylamak için !adam --profile approve &lt;id&gt;, reddetmek için reject &lt;id&gt; kullanın.',
    },
    menu: {
      title: 'A.D.A.M. Kontrol Paneli',
      movement: 'Hareket',
      facing: 'Bakış Yönü',
      state: 'Durum',
      stateLabel: 'Durum',
      facingLabel: 'Bakış Yönü',
      profileLabel: 'Profil',
      noProfile: 'Profil yok',
      help: 'Yardım',
      config: 'Ayarlar',
      states: {
        idle: 'Bekleme',
        combat: 'Savaş',
        walk: 'Yürüme',
        dash: 'Atılma',
        sneak: 'Gizlenme',
        rage: 'Öfke',
        spellcasting: 'Büyü Yapma',
        help: 'Yardım Etme',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Sürüm',
      updatedLabel: 'Güncelleme',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>SIMON ile çalışır.<br>Adı kesinlikle Simon değil.',
      ready: 'MOD HAZIR',
    },
    buttons: {
      menu: 'Menü',
      help: 'Yardım',
      settings: 'Ayarlar',
      hideReady: 'Yüklenirken gizle',
      installMacro: 'Makroyu kur',
      helpHandout: 'Yardım belgesini aç',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> hazır.',
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> hazır. Bir tokeni hareket ettirmek, döndürmek ve canlandırmak için onu seçip menüyü açın ya da oyuncularınız için ADAM-Menu makrosunu kurun.',
    },
    handout: {
      intro:
        'A.D.A.M. tokenleri sohbet komutlarıyla, kontrol paneli menüsüyle veya kendi günlük girdilerinizdeki düğmelerle hareket ettirir, döndürür ve canlandırır.',
      commands: {
        heading: 'Komutlar',
        note: 'Komutları tam olarak gösterildiği gibi yazın: komutlardaki sözcükler her dilde İngilizce kalır.',
        colCommand: 'Komut',
        colDescription: 'Ne yapar',
      },
      settings: {
        heading: 'Ayarlar',
        body: "Ayarları yalnızca GM değiştirebilir. Çoğu, Mod'un One-Click seçeneklerinden de ayarlanabilir.",
        colSetting: 'Ayar',
        colCommand: 'Komut',
        colDefault: 'Varsayılan',
      },
      languages: {
        heading: 'Diller',
        body: 'Dili !adam --config language <code> ile seçin.',
        switch: 'O dile geçmek için bir koda tıklayın.',
        colCode: 'Kod',
        colName: 'Dil',
        colNative: 'Kendi dilindeki adı',
      },
    },
    names: {
      token: 'Token',
      unknownToken: 'Bilinmeyen token',
    },
    reference: {
      movement: {
        title: 'Hareket',
        note: 'Yönler: {directions} (veya tam adlar: north, northeast vb.)',
        move: 'Seçili tokeni bir adım hareket ettirir.',
      },
      facing: {
        title: 'Bakış Yönü',
        face: 'Tokeni hareket ettirmeden döndürür.',
      },
      state: {
        title: 'Durum',
        note: 'Durumlar: {states}',
        state: 'Tokenin hareket veya eylem durumunu ayarlar.',
        action:
          '<code>--state</code> için başka bir ad. spellcast ve mage-hand değerlerini de kabul eder.',
      },
      menu: {
        title: 'Menü',
        menu: 'Seçili token için A.D.A.M. kontrol panelini açar.',
      },
      config: {
        title: 'Ayarlar (GM)',
        show: 'Geçerli ayarları gösterir.',
        gridSize: 'Izgara karesi başına piksel (varsayılan: 70).',
        moveDistance: 'Hareket başına kare sayısı (varsayılan: 1).',
        autoFace: 'Token hareket edince onu döndürür (varsayılan: on).',
        humour: 'Sürpriz esprili yanıtlar (varsayılan: on).',
        language: 'Mesajların dili (örneğin fr, de, ja).',
        profileCreationMode:
          'Profilleri kimin oluşturabileceği: gm-only (varsayılan), gm-approved veya all-users.',
        reset: 'Tüm ayarları varsayılan değerlerine döndürür.',
      },
      profiles: {
        title: 'Animasyonlu token profilleri',
        note: 'Profil, bir tokenin durumunu ve bakış yönünü bir rollable table tokeninin yüzlerine bağlar.',
        list: 'Tüm profilleri listeler.',
        show: 'Seçili tokenin profilini gösterir.',
        create: 'Yeni, boş bir profil oluşturur.',
        editSide: 'Bir durum ve bakış yönü için gösterilecek yüzü seçer.',
        rename: 'Bir profili yeniden adlandırır.',
        delete: 'Bir profili siler.',
        assign: 'Seçili tokene bir profil atar.',
        remove: 'Seçili tokenin profilini kaldırır.',
      },
      drafts: {
        title: 'GM onayı için taslaklar',
        draft: 'GM incelesin diye bir profil taslağı gönderir.',
        draftSide: 'Taslakta bir durum ve bakış yönü için gösterilecek yüzü seçer.',
        review: 'İnceleme bekleyen taslakları listeler (yalnızca GM).',
        approve: 'Bir taslağı onaylar (yalnızca GM).',
        reject: 'Bir taslağı reddeder (yalnızca GM).',
      },
      info: {
        title: 'Bilgi',
        version: 'Sürümü gösterir.',
        credits: 'Emeği geçenleri gösterir.',
        help: 'Bu yardımı gösterir.',
        installMacro: 'ADAM-Menu makrosunu kurar (yalnızca GM).',
      },
      simon: {
        title: 'Sürpriz takma ad',
        move: '<code>{command} --move</code> ile aynı.',
        state: '<code>{command} --state</code> ile aynı.',
        face: '<code>{command} --face</code> ile aynı.',
        action: '<code>{command} --action</code> ile aynı.',
      },
      journal: {
        title: 'Günlükte kontrol panelleri',
        note: 'Kontrol panelleri yapmak için kendi günlük girdilerinize düğmeler koyun. Örneğin:',
        moveN: 'Kuzeye hareket et.',
        moveNw: 'Kuzeybatıya hareket et.',
        menu: 'Kontrol panelini aç.',
      },
    },
  };

  const TRANSLATION = {
    titles: {
      error: 'Помилка',
      noTokenSelected: 'Токен не вибрано',
      tokenError: 'Помилка токена',
      missingDirection: 'Не вказано напрямок',
      invalidDirection: 'Неправильний напрямок',
      missingState: 'Не вказано стан',
      invalidState: 'Неправильний стан',
      missingAction: 'Не вказано дію',
      invalidAction: 'Неправильна дія',
      accessDenied: 'Доступ заборонено',
      invalidValue: 'Неправильне значення',
      unknownCommand: 'Невідома команда',
      moveError: 'Помилка переміщення',
      macroExists: 'Макрос уже існує',
      macroInstalled: 'Макрос встановлено',
      invalidUsage: 'Неправильний синтаксис',
      profileAssigned: 'Профіль призначено',
      profileRemoved: 'Профіль знято',
      unknownProfile: 'Невідомий профіль',
      configuration: 'Налаштування',
      settingsReset: 'Налаштування скинуто',
      scriptReady: 'Мод готовий',
      versionInfo: 'Відомості про версію',
      creditsTitle: 'Автори',
      adamsMenu: 'A.D.A.M. — пульт керування',
      adamsHelp: 'A.D.A.M. — довідка',
      adamsSettings: 'A.D.A.M. — налаштування',
      profiles: 'Налаштовані профілі',
      tokenProfile: 'Профіль токена',
      success: 'Готово',
      langSet: 'Мову встановлено',
      langInvalid: 'Неправильна мова',
      profileCreated: 'Профіль створено',
      profileUpdated: 'Профіль оновлено',
      profileDeleted: 'Профіль видалено',
      profileRenamed: 'Профіль перейменовано',
      draftSubmitted: 'Чернетку надіслано',
      draftApproved: 'Чернетку схвалено',
      draftRejected: 'Чернетку відхилено',
      pendingDrafts: 'Чернетки профілів на розгляді',
      profileCreationMode: 'Режим створення профілів',
      draftNotification: 'Чернетка профілю чекає на розгляд',
      welcome: 'Ласкаво просимо до A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Токен не вибрано. Спочатку виберіть токен, потім натисніть кнопку напрямку.',
      noTokenSelectedStill: 'Токен досі не вибрано.',
      noTokenSelectedPersistent: 'Захоплююся вашою наполегливістю. Спочатку виберіть токен.',
      tokenNotFound: 'Вибраний токен не знайдено.',
      missingDirection:
        'Вкажіть напрямок. Приклад: <code>!adam --move n</code><br><em>Напрямки: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Невідомий напрямок: <strong>{value}</strong><br><br>Допустимі: n, ne, e, se, s, sw, w, nw (або повні назви, як-от north, northeast)',
      missingState: 'Вкажіть стан.<br>Допустимі: {states}',
      invalidState: 'Невідомий стан: <strong>{value}</strong><br><br>Допустимі: {states}',
      missingAction: 'Вкажіть дію. Приклади: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: 'Невідома дія: <strong>{value}</strong><br><br>Відомі дії: {actions}',
      accessDeniedConfig: 'Змінювати налаштування може лише майстер.',
      accessDeniedProfileAssign: 'Призначати профілі може лише майстер.',
      accessDeniedProfileRemove: 'Знімати профілі може лише майстер.',
      accessDeniedMacro: 'Встановлювати макроси може лише майстер.',
      accessDeniedReset: 'Скидати налаштування може лише майстер.',
      unknownCommand:
        'Невідома команда. Введіть <code>!adam --help</code>, щоб переглянути список доступних команд.',
      moveFailed: 'Не вдалося перемістити токен.',
      gridSizeInvalid: 'Розмір сітки має бути цілим числом від 10 до 1000 (пікселів).',
      moveDistanceInvalid: 'Відстань переміщення має бути цілим числом від 1 до 20 (клітинок).',
      autoFaceInvalid: 'Значення автоповороту має бути: on або off.',
      humourInvalid: 'Значення гумору має бути: on або off.',
      langInvalid: 'Неправильна локаль. Підтримуються: {locales}',
      profileUsage:
        'Використання: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Використання: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Профіль <strong>{id}</strong> не існує. Введіть <code>!adam --profile list</code>, щоб переглянути доступні профілі.',
      profileUnknownSub:
        'Невідома підкоманда профілю: <strong>{sub}</strong><br><br>Допустимі: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Неправильний ID профілю: <strong>{id}</strong>. Використовуйте лише літери, цифри, дефіси та підкреслення (не більше 50 символів).',
      profileAlreadyExists:
        'Профіль <strong>{id}</strong> уже існує. Змініть його командою <code>!adam --profile edit-side</code> або спочатку видаліть.',
      profileNotFound: 'Профіль <strong>{id}</strong> не знайдено.',
      profileCreateUsage:
        'Використання: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Використання: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Використання: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Використання: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Використання: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Використання: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Для <strong>{id}</strong> немає чернетки на розгляді. Надішліть її командою <code>!adam --profile draft</code>.',
      profileGmOnly: 'Створювати профілі може лише майстер.',
      profileEditGmOnly: 'Змінювати цей профіль може лише майстер.',
      profileDeleteGmOnly: 'Видаляти цей профіль може лише майстер.',
      profileGlobalReadOnly:
        'Профіль <strong>{id}</strong> — глобальний, змінювати його може лише майстер.',
      profileNotOwned: 'Ви не власник профілю <strong>{id}</strong> і не можете його змінювати.',
      profileModeRequiresDraft:
        'У цій грі для створення профілю потрібне схвалення майстра. Надішліть чернетку командою <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl: 'Особисті профілі можна призначати лише токенам, якими ви керуєте.',
      profileAssignNotOwned:
        'Власні профілі можна призначати лише токенам, якими ви керуєте. Профіль <strong>{id}</strong> належить іншому гравцеві.',
      profileCreationModeInvalid:
        'Неправильний режим створення профілів. Допустимі: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Переглядати чернетки на розгляді може лише майстер.',
      profileApproveGmOnly: 'Схвалювати чернетки профілів може лише майстер.',
      profileRejectGmOnly: 'Відхиляти чернетки профілів може лише майстер.',
      invalidAnimSet: 'Набір анімацій має бути: north або south.',
      invalidSideNumber: 'Номер сторони має бути цілим додатним числом (1 або більше).',
      noDrafts: 'Немає чернеток профілів на розгляді.',
      profileDraftConflict:
        'Чернетка для <strong>{id}</strong> уже чекає на розгляд і належить іншому гравцеві.',
      profileDraftNotGmApproved:
        'Надсилати чернетки можна, лише якщо режим створення профілів — <code>gm-approved</code>.',
      profileApproveConflict:
        'Активний профіль <strong>{id}</strong> уже існує. Видаліть його, перш ніж схвалювати цю чернетку.',
      macroExists: 'Макрос із назвою «<strong>{name}</strong>» уже існує.',
      showReadyMessageInvalid: 'Значення повідомлення про готовність має бути: on або off.',
      simonUnknown:
        'Саймон не вміє: <em>{command}</em><br><br>Спробуйте: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> тепер дивиться на <strong>{direction}</strong>.',
      stateSet: 'Стан <strong>{token}</strong>: <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong>, дія: <strong>{action}</strong> → стан: <strong>{state}</strong>.',
      profileAssigned: 'Профіль <strong>{id}</strong> призначено токену <strong>{token}</strong>.',
      profileRemoved: 'Профіль знято з токена <strong>{token}</strong>.',
      profileCreated: 'Профіль <strong>{id}</strong> створено.',
      profileSideSet: 'Профіль <strong>{id}</strong>: {state}/{animSet} → сторона {number}.',
      profileRenamed: 'Профіль <strong>{id}</strong> перейменовано на <strong>{name}</strong>.',
      profileDeleted: 'Профіль <strong>{id}</strong> видалено.',
      profileDraftSubmitted:
        'Чернетку профілю <strong>{id}</strong> надіслано майстрові на схвалення.',
      profileDraftApproved:
        'Чернетку профілю <strong>{id}</strong> схвалено та додано до активних профілів.',
      profileDraftRejected: 'Чернетку профілю <strong>{id}</strong> відхилено.',
      macroInstalled:
        'Глобальний макрос «<strong>{name}</strong>» створено, і його бачать усі гравці.',
      configUpdated: 'Налаштування оновлено.',
      settingsReset: '<strong>Налаштування скинуто до заводських значень.</strong>',
      langSet: 'Вибрано мову {locale}.',
    },
    settings: {
      gridSize: 'Розмір сітки',
      gridSizeDesc: '{size}px на клітинку',
      moveDistance: 'Відстань переміщення',
      moveDistanceDesc: 'Клітинок: {squares} — {pixels}px за хід',
      autoFace: 'Автоповорот під час руху',
      humour: 'Гумор (пасхалки)',
      language: 'Мова',
      profileCreationMode: 'Режим створення профілів',
      on: 'Увімк.',
      off: 'Вимк.',
      showReadyMessage: {
        label: 'Показувати повідомлення про готовність під час завантаження',
        desc: 'Під час кожного запуску пісочниці API шепоче майстрові коротку картку з кнопками Меню, Довідка та Налаштування.',
      },
      moreInHelp: 'Усі команди й налаштування наведено в роздатковому матеріалі з довідкою.',
    },
    profiles: {
      none: 'Профілі анімованих токенів не налаштовано.',
      noProfile: 'Вибраному токену не призначено профіль.',
      id: 'ID профілю',
      displayName: "Відображуване ім'я",
      mappedStates: "Прив'язані стани",
      noneValue: '(немає)',
      personal: 'особистий',
      owner: 'Власник',
      submittedBy: 'надіслав',
      approveHint:
        'Введіть !adam --profile approve &lt;id&gt;, щоб схвалити, або reject &lt;id&gt;, щоб відхилити.',
    },
    menu: {
      title: 'A.D.A.M. — пульт керування',
      movement: 'Рух',
      facing: 'Поворот',
      state: 'Стан',
      stateLabel: 'Стан',
      facingLabel: 'Поворот',
      profileLabel: 'Профіль',
      noProfile: 'Без профілю',
      help: 'Довідка',
      config: 'Налаштування',
      states: {
        idle: 'Спокій',
        combat: 'Бій',
        walk: 'Ходьба',
        dash: 'Ривок',
        sneak: 'Скритність',
        rage: 'Лють',
        spellcasting: 'Чаклування',
        help: 'Допомога',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Версія',
      updatedLabel: 'Оновлено',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Працює на SIMON.<br>І його точно не звуть Саймон.',
      ready: 'МОД ГОТОВИЙ',
    },
    buttons: {
      menu: 'Меню',
      help: 'Довідка',
      settings: 'Налаштування',
      hideReady: 'Сховати під час завантаження',
      installMacro: 'Встановити макрос',
      helpHandout: 'Відкрити роздатковий матеріал «Довідка»',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> готовий.',
      hint: 'Щоб бачити коротку картку готовності під час кожного запуску пісочниці API, увімкніть «{setting}» у Налаштуваннях.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> готовий. Виберіть токен і відкрийте меню, щоб переміщати, повертати й анімувати його, або встановіть макрос ADAM-Menu для гравців.',
    },
    handout: {
      intro:
        'A.D.A.M. переміщує, повертає й анімує токени командами в чаті, через меню пульта керування або кнопками у ваших власних записах журналу.',
      commands: {
        heading: 'Команди',
        note: 'Вводьте команди точно так, як їх написано: їхні слова будь-якою мовою залишаються англійськими.',
        colCommand: 'Команда',
        colDescription: 'Що робить',
      },
      settings: {
        heading: 'Налаштування',
        body: 'Змінювати налаштування може лише майстер. Більшість із них також можна задати в параметрах One-Click мода.',
        colSetting: 'Налаштування',
        colCommand: 'Команда',
        colDefault: 'Типово',
      },
      languages: {
        heading: 'Мови',
        body: 'Виберіть мову командою !adam --config language <code>.',
        switch: 'Натисніть код, щоб перейти на цю мову.',
        colCode: 'Код',
        colName: 'Мова',
        colNative: 'Власна назва',
      },
    },
    names: {
      token: 'Токен',
      unknownToken: 'Невідомий токен',
    },
    reference: {
      movement: {
        title: 'Рух',
        note: 'Напрямки: {directions} (або повні назви: north, northeast тощо)',
        move: 'Перемістити вибраний токен на один крок.',
      },
      facing: {
        title: 'Поворот',
        face: 'Повернути токен, не переміщуючи його.',
      },
      state: {
        title: 'Стан',
        note: 'Стани: {states}',
        state: 'Задати токену стан руху або дії.',
        action: 'Інша назва для <code>--state</code>. Також приймає spellcast і mage-hand.',
      },
      menu: {
        title: 'Меню',
        menu: 'Відкрити пульт керування A.D.A.M. для вибраного токена.',
      },
      config: {
        title: 'Налаштування (майстер)',
        show: 'Показати поточні налаштування.',
        gridSize: 'Пікселів у клітинці сітки (типово: 70).',
        moveDistance: 'Клітинок за одне переміщення (типово: 1).',
        autoFace: 'Повертати токен під час руху (типово: on).',
        humour: 'Жартівливі відповіді-пасхалки (типово: on).',
        language: 'Мова повідомлень (наприклад, fr, de, ja).',
        profileCreationMode:
          'Хто може створювати профілі: gm-only (типово), gm-approved або all-users.',
        reset: 'Повернути всі налаштування до типових значень.',
      },
      profiles: {
        title: 'Профілі анімованих токенів',
        note: "Профіль пов'язує стан і поворот токена зі сторонами токена з випадкової таблиці.",
        list: 'Показати всі профілі.',
        show: 'Показати профіль вибраного токена.',
        create: 'Створити новий порожній профіль.',
        editSide: 'Вибрати сторону, яку показано для стану й повороту.',
        rename: 'Перейменувати профіль.',
        delete: 'Видалити профіль.',
        assign: 'Призначити профіль вибраному токену.',
        remove: 'Зняти профіль із вибраного токена.',
      },
      drafts: {
        title: 'Чернетки на схвалення майстра',
        draft: 'Надіслати чернетку профілю майстрові на розгляд.',
        draftSide: 'Вибрати сторону для стану й повороту в чернетці.',
        review: 'Показати чернетки, що чекають на розгляд (лише майстер).',
        approve: 'Схвалити чернетку (лише майстер).',
        reject: 'Відхилити чернетку (лише майстер).',
      },
      info: {
        title: 'Відомості',
        version: 'Показати версію.',
        credits: 'Показати авторів.',
        help: 'Показати цю довідку.',
        installMacro: 'Встановити макрос ADAM-Menu (лише майстер).',
      },
      simon: {
        title: 'Жартівливий псевдонім',
        move: 'Те саме, що <code>{command} --move</code>.',
        state: 'Те саме, що <code>{command} --state</code>.',
        face: 'Те саме, що <code>{command} --face</code>.',
        action: 'Те саме, що <code>{command} --action</code>.',
      },
      journal: {
        title: 'Панелі керування в журналі',
        note: 'Додайте кнопки у власні записи журналу, і вийдуть панелі керування. Наприклад:',
        moveN: 'Крок на північ.',
        moveNw: 'Крок на північний захід.',
        menu: 'Відкрити пульт керування.',
      },
    },
  };

  const DEFAULT_LOCALE = 'en-US';

  const LOCALE_DEFINITIONS = Object.freeze([
    {
      code: 'af',
      name: 'Afrikaans',
      direction: 'ltr',
      translationFile: 'locale/af.js',
      flag: '🇿🇦',
      flagLabel: 'Flag of South Africa',
    },
    {
      code: 'ca',
      name: 'Catalan',
      nativeName: 'Català',
      direction: 'ltr',
      translationFile: 'locale/ca.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'zh-TW',
      name: 'Chinese (Traditional)',
      nativeName: '正體中文',
      direction: 'ltr',
      translationFile: 'locale/zh-TW.js',
      aliases: ['zh'],
      flag: '🇹🇼',
      flagLabel: 'Flag of Taiwan',
    },
    {
      code: 'cs',
      name: 'Czech',
      nativeName: 'Čeština',
      direction: 'ltr',
      translationFile: 'locale/cs.js',
      flag: '🇨🇿',
      flagLabel: 'Flag of Czechia',
    },
    {
      code: 'da',
      name: 'Danish',
      nativeName: 'Dansk',
      direction: 'ltr',
      translationFile: 'locale/da.js',
      flag: '🇩🇰',
      flagLabel: 'Flag of Denmark',
    },
    {
      code: 'nl',
      name: 'Dutch',
      nativeName: 'Nederlands',
      direction: 'ltr',
      translationFile: 'locale/nl.js',
      flag: '🇳🇱',
      flagLabel: 'Flag of the Netherlands',
    },
    {
      code: 'en-US',
      name: 'English',
      nativeName: 'English',
      direction: 'ltr',
      translationFile: 'locale/en-US.js',
      aliases: ['en'],
      flag: '🇺🇸',
      flagLabel: 'Flag of the United States',
    },
    {
      code: 'fi',
      name: 'Finnish',
      nativeName: 'Suomeksi',
      direction: 'ltr',
      translationFile: 'locale/fi.js',
      flag: '🇫🇮',
      flagLabel: 'Flag of Finland',
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Français',
      direction: 'ltr',
      translationFile: 'locale/fr.js',
      flag: '🇫🇷',
      flagLabel: 'Flag of France',
    },
    {
      code: 'de',
      name: 'German',
      nativeName: 'Deutsch',
      direction: 'ltr',
      translationFile: 'locale/de.js',
      flag: '🇩🇪',
      flagLabel: 'Flag of Germany',
    },
    {
      code: 'el',
      name: 'Greek',
      nativeName: 'Ελληνικά',
      direction: 'ltr',
      translationFile: 'locale/el.js',
      flag: '🇬🇷',
      flagLabel: 'Flag of Greece',
    },
    {
      code: 'he',
      name: 'Hebrew',
      nativeName: 'עברית',
      direction: 'rtl',
      translationFile: 'locale/he.js',
      flag: '🇮🇱',
      flagLabel: 'Flag of Israel',
    },
    {
      code: 'hu',
      name: 'Hungarian',
      nativeName: 'Magyar',
      direction: 'ltr',
      translationFile: 'locale/hu.js',
      flag: '🇭🇺',
      flagLabel: 'Flag of Hungary',
    },
    {
      code: 'it',
      name: 'Italian',
      nativeName: 'Italiano',
      direction: 'ltr',
      translationFile: 'locale/it.js',
      flag: '🇮🇹',
      flagLabel: 'Flag of Italy',
    },
    {
      code: 'ja',
      name: 'Japanese',
      nativeName: '日本語',
      direction: 'ltr',
      translationFile: 'locale/ja.js',
      flag: '🇯🇵',
      flagLabel: 'Flag of Japan',
    },
    {
      code: 'ko',
      name: 'Korean',
      nativeName: '한국어',
      direction: 'ltr',
      translationFile: 'locale/ko.js',
      flag: '🇰🇷',
      flagLabel: 'Flag of South Korea',
    },
    {
      code: 'pl',
      name: 'Polish',
      nativeName: 'Polski',
      direction: 'ltr',
      translationFile: 'locale/pl.js',
      flag: '🇵🇱',
      flagLabel: 'Flag of Poland',
    },
    {
      code: 'pt-PT',
      name: 'Portuguese (Portugal)',
      nativeName: 'Português - Portugal',
      direction: 'ltr',
      translationFile: 'locale/pt-PT.js',
      aliases: ['pt'],
      flag: '🇵🇹',
      flagLabel: 'Flag of Portugal',
    },
    {
      code: 'pt-BR',
      name: 'Portuguese (Brazil)',
      nativeName: 'Português - Brasil',
      direction: 'ltr',
      translationFile: 'locale/pt-BR.js',
      flag: '🇧🇷',
      flagLabel: 'Flag of Brazil',
    },
    {
      code: 'ru',
      name: 'Russian',
      nativeName: 'Русский',
      direction: 'ltr',
      translationFile: 'locale/ru.js',
      flag: '🇷🇺',
      flagLabel: 'Flag of Russia',
    },
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Español',
      direction: 'ltr',
      translationFile: 'locale/es.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'sv',
      name: 'Swedish',
      nativeName: 'Svenska',
      direction: 'ltr',
      translationFile: 'locale/sv.js',
      flag: '🇸🇪',
      flagLabel: 'Flag of Sweden',
    },
    {
      code: 'tr',
      name: 'Turkish',
      nativeName: 'Türkçe',
      direction: 'ltr',
      translationFile: 'locale/tr.js',
      flag: '🇹🇷',
      flagLabel: 'Flag of Turkey',
    },
    {
      code: 'uk',
      name: 'Ukrainian',
      nativeName: 'Українська',
      direction: 'ltr',
      translationFile: 'locale/uk.js',
      flag: '🇺🇦',
      flagLabel: 'Flag of Ukraine',
    },
  ]);

  const SUPPORTED_LOCALES = Object.freeze(LOCALE_DEFINITIONS.map(({ code }) => code));
  const VALID_LOCALES = new Set(SUPPORTED_LOCALES);
  const LOCALE_ALIASES = Object.freeze(
    LOCALE_DEFINITIONS.reduce((aliases, locale) => {
      for (const alias of locale.aliases || []) {
        aliases[alias] = locale.code;
      }
      return aliases;
    }, {})
  );
  const LOCALE_LABELS = Object.freeze(
    LOCALE_DEFINITIONS.reduce((labels, locale) => {
      const displayName = locale.nativeName
        ? `${locale.code} - ${locale.name} (${locale.nativeName})`
        : `${locale.code} - ${locale.name}`;
      labels[locale.code] = displayName;
      return labels;
    }, {})
  );
  const SUPPORTED_LOCALE_LIST = SUPPORTED_LOCALES.map((code) => LOCALE_LABELS[code]).join(' / ');

  const TRANSLATIONS = {
    af: TRANSLATION$n,
    ca: TRANSLATION$m,
    'zh-TW': TRANSLATION$l,
    cs: TRANSLATION$k,
    da: TRANSLATION$j,
    nl: TRANSLATION$i,
    'en-US': TRANSLATION$h,
    fi: TRANSLATION$g,
    fr: TRANSLATION$f,
    de: TRANSLATION$e,
    el: TRANSLATION$d,
    he: TRANSLATION$c,
    hu: TRANSLATION$b,
    it: TRANSLATION$a,
    ja: TRANSLATION$9,
    ko: TRANSLATION$8,
    pl: TRANSLATION$7,
    'pt-PT': TRANSLATION$6,
    'pt-BR': TRANSLATION$5,
    ru: TRANSLATION$4,
    es: TRANSLATION$3,
    sv: TRANSLATION$2,
    tr: TRANSLATION$1,
    uk: TRANSLATION,
  };

  /**
   * Returns the canonical locale for a supported locale string or alias.
   * Matching is case-insensitive after exact matches are checked.
   *
   * @param {string} lang Locale string or alias (e.g. 'en', 'fr', 'zh-TW').
   * @returns {string} Canonical locale code, or an empty string when unsupported.
   */
  function normalizeLocale(lang) {
    const s = typeof lang === 'string' ? lang.trim() : '';
    if (VALID_LOCALES.has(s)) {
      return s;
    }
    if (Object.hasOwn(LOCALE_ALIASES, s)) {
      return LOCALE_ALIASES[s];
    }
    const normalized = s.toLowerCase();
    const found = Array.from(VALID_LOCALES).find((locale) => locale.toLowerCase() === normalized);
    return (
      found ||
      Object.entries(LOCALE_ALIASES).find(([alias]) => alias.toLowerCase() === normalized)?.[1] ||
      ''
    );
  }

  /**
   * Returns a valid canonical locale, falling back to the default when unsupported.
   *
   * @param {string} lang Locale string to validate.
   * @returns {string} Validated canonical locale.
   */
  function getLocale(lang) {
    return normalizeLocale(lang) || DEFAULT_LOCALE;
  }

  /**
   * Returns true when a locale renders right-to-left.
   *
   * @param {string} locale Locale code.
   * @returns {boolean} True for RTL locales.
   */
  function isRtlLocale(locale) {
    const lang = getLocale(locale);
    return LOCALE_DEFINITIONS.some((def) => def.code === lang && def.direction === 'rtl');
  }

  /**
   * Returns the text direction CSS for a locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getDirectionStyle(locale) {
    return isRtlLocale(locale) ? 'direction:rtl;text-align:right;' : '';
  }

  // Keeps code left to right inside right-to-left text.
  const LTR_CODE_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

  // A chat command with the words, --flags and <values> after it.
  const COMMAND_IN_TEXT = /![a-z][\w-]*(?: [a-z&-][\w&;|-]*)*/gi;

  // The Mod's name (and version), whose last full stop would move to the other end.
  const NAME_IN_TEXT = /A\.D\.A\.M\.(?: v?\d[\d.]*)?/g;

  /**
   * Returns the CSS that keeps code left to right in a right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getCodeDirectionStyle(locale) {
    return isRtlLocale(locale) ? LTR_CODE_STYLE : '';
  }

  /**
   * Keeps a word or list that is not in the reader's language left to right.
   *
   * @param {string} html Trusted HTML.
   * @param {string} locale Locale code of the text around it.
   * @returns {string} HTML, unchanged for left-to-right locales.
   */
  function keepLtr(html, locale) {
    return isRtlLocale(locale) ? `<span style="${LTR_CODE_STYLE}">${html}</span>` : html;
  }

  /**
   * Keeps the chat commands shown in a message or handout left to right, so a
   * right-to-left language does not move a command's "!" to its far end. Other
   * languages get the HTML back unchanged.
   *
   * @param {string} html Trusted HTML, in which text and attributes escape < and >.
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function keepCodeLtr(html, locale) {
    if (!isRtlLocale(locale)) return html;
    // Only text is searched: a tag holds the commands of links
    const ltr = (code) => keepLtr(code, locale);
    const spans = (text) => text.replaceAll(COMMAND_IN_TEXT, ltr).replaceAll(NAME_IN_TEXT, ltr);
    const [start, ...rest] = html.split('<');
    let inCode = false;
    const parts = rest.map((part) => {
      const end = part.indexOf('>');
      const tag = part.slice(0, end);
      const text = part.slice(end + 1);
      if (/^\/?code\b/.test(tag)) {
        inCode = !tag.startsWith('/');
      }
      return `<${tag}>${inCode ? text : spans(text)}`;
    });
    return spans(start) + parts.join('');
  }

  /**
   * Navigates a nested object following dot-separated key path segments.
   *
   * @param {object} obj Root object.
   * @param {string[]} parts Key path segments.
   * @returns {*} Value at the path, or undefined.
   */
  function getNestedValue(obj, parts) {
    let current = obj;
    for (const part of parts) {
      if (current == null || typeof current !== 'object') return undefined;
      current = current[part];
    }
    return current;
  }

  /**
   * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
   * Falls back to en-US when the key is missing in the requested locale.
   * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
   *
   * @param {string} key Dot-separated translation key (e.g. 'errors.noTokenSelected').
   * @param {string} locale Locale code.
   * @param {object} [vars] Interpolation variables mapped to {placeholder} names.
   * @returns {string} Translated and interpolated string. Returns the key when not found.
   */
  function t$1(key, locale, vars = {}) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    let value = getNestedValue(TRANSLATIONS[lang], parts);

    if (value === undefined && lang !== DEFAULT_LOCALE) {
      value = getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts);
    }

    if (typeof value !== 'string') return key;

    return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
  }

  // Chat output in the house style shared by MidNiteShadow7's Mods (from
  // GMEyesOnly): a dark gradient card with the Mod's icon in the header, a
  // one-line message for short confirmations, light red boxes for errors, and
  // primary/secondary buttons. Every message sets its own background and text
  // colour, so it reads the same in Roll20's light and dark themes. Whispers
  // are not kept in the chat archive.

  const CHAT_CARD_STYLE = [
    'width:100%',
    'border-radius:4px',
    'box-shadow:1px 1px 3px rgba(0,0,0,0.4)',
    'text-align:left',
    'margin:2px auto',
    `border:1px solid ${COLOR_BORDER}`,
    `color:${COLOR_TEXT}`,
    `background-image:-webkit-linear-gradient(135deg,${COLOR_CARD_BG_TOP} 0%,${COLOR_CARD_BG_BOTTOM} 100%)`,
    `background-color:${COLOR_CARD_BG_BOTTOM}`,
    'overflow:hidden',
  ].join(';');

  const CHAT_HEADER_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_HEADER_TEXT}`,
    'padding:4px 8px',
    `border-bottom:2px solid ${COLOR_ACCENT}`,
    'font-variant:small-caps',
    'font-weight:bold',
    'font-size:1.05em',
    'text-align:center',
    'letter-spacing:0.05em',
  ].join(';');

  const CHAT_CONTENT_STYLE = 'padding:5px 8px;line-height:1.5';

  // The Mod's icon at the left of every card header (house style).
  const CHAT_ICON_STYLE =
    'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

  // A one-line message: a small box with its own background and text colour.
  const LINE_STYLE = [
    `border:1px solid ${COLOR_BORDER}`,
    `border-left:3px solid ${COLOR_ACCENT}`,
    'border-radius:3px',
    'padding:3px 6px',
    'margin:2px 0',
    `background:${COLOR_CARD_BG_BOTTOM}`,
    `color:${COLOR_TEXT}`,
    'font-size:0.92em',
  ].join(';');

  const ERROR_STYLE = [
    `background:${COLOR_ERROR_BG}`,
    `color:${COLOR_ERROR_TEXT}`,
    `border:1px solid ${COLOR_ERROR_BORDER}`,
    'padding:4px 8px',
    'border-radius:4px',
    'font-size:0.95em',
  ].join(';');

  const SECTION_LABEL_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_ACCENT}`,
    `border-left:3px solid ${COLOR_ACCENT}`,
    'padding:2px 8px',
    'font-variant:small-caps',
    'font-weight:bold',
    'letter-spacing:0.05em',
    'margin:8px 0 3px 0',
  ].join(';');

  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

  // Code samples inside messages: their own colour, so Roll20's theme does not
  // pick one that cannot be read on the card.
  const CODE_STYLE = `font-family:monospace;color:${COLOR_CODE};background:transparent`;
  const CODE_ON_LIGHT_STYLE = 'font-family:monospace;color:inherit;background:transparent';

  /**
   * Escapes HTML-sensitive characters for safe chat rendering.
   *
   * @param {string} value Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  /**
   * Builds a safe display name for a token in chat output.
   *
   * @param {object} token Roll20 graphic token object.
   * @param {string} fallback Fallback label when token has no name.
   * @returns {string} Escaped token display name.
   */
  function getSafeTokenName(token, fallback) {
    const name = token.get('name');
    return escapeHtml(name?.trim() ? name : fallback);
  }

  /**
   * Adds the text direction of a language to a box's style. It goes last,
   * because it has to win over a card's own text-align.
   *
   * @param {string} style CSS declarations.
   * @param {string} lang Locale code.
   * @returns {string} The same CSS, with the direction for a right-to-left language.
   */
  function directed(style, lang) {
    const direction = getDirectionStyle(lang);
    return direction ? `${style};${direction}` : style;
  }

  /**
   * Returns the edge a value sits at, opposite its label.
   *
   * @returns {string} CSS text-align value.
   */
  function valueAlign() {
    return isRtlLocale(getSettings().language) ? 'left' : 'right';
  }

  /**
   * Gives every `<code>` in translated text its own colours.
   *
   * @param {string} html Trusted HTML.
   * @param {string} lang Locale code of the text.
   * @param {boolean} [onLight=false] True inside a light box (errors).
   * @returns {string} HTML.
   */
  function styleCode(html, lang, onLight = false) {
    const direction = getCodeDirectionStyle(lang);
    const colours = onLight ? CODE_ON_LIGHT_STYLE : CODE_STYLE;
    const style = direction ? `${colours};${direction}` : colours;
    return String(html).replaceAll('<code>', `<code style="${style}">`);
  }

  /**
   * Builds a styled chat card.
   *
   * @param {string} title Header text (escaped here).
   * @param {string} body Body HTML (trusted).
   * @param {string} [lang] Locale code of the text, when it is not the language in use.
   * @returns {string} HTML string.
   */
  function buildCard(title, body, lang = getSettings().language) {
    const icon = HANDOUT_ICON
      ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`
      : '';
    const html = [
      `<div style="${directed(CHAT_CARD_STYLE, lang)}">`,
      `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${styleCode(body, lang)}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, lang);
  }

  /**
   * Builds a one-line message: a small box with its own colours, for a line
   * that does not need a whole card.
   *
   * @param {string} html Trusted HTML.
   * @param {string} [extraStyle=''] More CSS, such as a border colour.
   * @param {string} [lang] Locale code of the text, when it is not the language in use.
   * @returns {string} HTML string.
   */
  function buildLine(html, extraStyle = '', lang = getSettings().language) {
    const style = extraStyle ? `${LINE_STYLE};${extraStyle}` : LINE_STYLE;
    return keepCodeLtr(
      `<div style="${directed(style, lang)}">${styleCode(html, lang)}</div>`,
      lang
    );
  }

  /**
   * Builds an error box: a light red box with dark text, the title in bold.
   *
   * @param {string} title Short title (escaped here).
   * @param {string} html What went wrong (trusted HTML).
   * @param {string} [lang] Locale code of the text, when it is not the language in use.
   * @returns {string} HTML string.
   */
  function buildError(title, html, lang = getSettings().language) {
    const heading = title ? `<strong>${escapeHtml(title)}</strong><br>` : '';
    const body = `${heading}${styleCode(html, lang, true)}`;
    return keepCodeLtr(`<div style="${directed(ERROR_STYLE, lang)}">${body}</div>`, lang);
  }

  // Aligned buttons (house rule, 2026-12-09; Blood and Honor's method, with its
  // live-check fixes 48d4fe63 and 528f21ca): every button in a grid or a
  // column of rows has the same width and height and lines up with its
  // neighbours. Each button is a one-cell table with a set height, inside a
  // cell of a fixed width: labels wrap instead of widening a button, the
  // height is set from the longest label so a wrapped label does not leave the
  // other buttons shorter, and a row made taller by its label does not stretch
  // the button.

  // Usable width of a chat card's body; the usual character width at the
  // buttons' font size (lower-case letters and digits, measured in Roll20,
  // rounded up); and the border and padding around a button's text. Used to
  // guess how many lines a label needs.
  const CHAT_BODY_PX = 250;
  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;

  // The width of the button column in rows of a label and a button.
  const VALUE_BUTTON_PX = 120;

  // Rows and grids use the same spacing, so their buttons share a right-hand edge.
  const BUTTON_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

  /**
   * Describes a button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label (a swatch).
   * @returns {{label: string, command: string, primary: boolean, prefixHtml: string}} Button.
   */
  function button(label, command, options = {}) {
    return {
      label: String(label),
      command,
      primary: Boolean(options.primary),
      prefixHtml: options.prefixHtml || '',
    };
  }

  /**
   * Guesses a character's width in pixels in a chat button (Roll20's Proxima
   * Nova at 12.3 px, measured in the browser; rounded up a little).
   *
   * @param {string} c One character.
   * @returns {number} Width in pixels.
   */
  function charWidth(c) {
    if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/.test(c)) {
      return 12.5;
    }
    if (/[ijlI.,:;'!|]/.test(c)) {
      return 3;
    }
    if (/[\sftr()[\]\-1]/.test(c)) {
      return 4.2;
    }
    if (/[mwMWOQ%≤✕@]/.test(c)) {
      return 10.5;
    }
    if (/[A-Z]/.test(c)) {
      return 8.8;
    }
    return CHAR_PX;
  }

  /**
   * Guesses how many lines a label takes in a button whose text area is
   * `room` pixels wide, wrapping between words as the browser does (and inside
   * a word that is longer than a line).
   *
   * @param {string} text Label.
   * @param {number} room Text width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function textLines(text, room) {
    const space = charWidth(' ');
    let lines = 1;
    let used = 0;
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const width = Array.from(word).reduce((sum, c) => sum + charWidth(c), 0);
      const needed = used ? used + space + width : width;
      if (needed <= room) {
        used = needed;
      } else if (width <= room) {
        lines += used ? 1 : 0;
        used = width;
      } else {
        lines += (used ? 1 : 0) + Math.ceil(width / room) - 1;
        used = width % room;
      }
    }
    return lines;
  }

  /**
   * Guesses how many lines the longest label needs in a button of a given width.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
   * @param {number} widthPx Button width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function buttonLines(buttons, widthPx) {
    const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
    const lines = buttons
      .filter(Boolean)
      .map((b) => textLines(b.label, b.prefixHtml ? room - 14 : room));
    return Math.max(1, ...lines);
  }

  /**
   * Draws one button as a table cell.
   *
   * @param {object} b Button from button().
   * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
   * @returns {string} HTML table cell.
   */
  function buttonCell(b, { lines, width = '', colspan = 1 }) {
    const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
    const cell = [
      `background:${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BG}`,
      `border:1px solid ${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BORDER}`,
      'border-radius:3px',
      'padding:0',
      'text-align:center',
      'vertical-align:middle',
      `height:${height}em`,
    ].join(';');
    const anchor = [
      `color:${b.primary ? COLOR_BUTTON_TEXT : COLOR_TEXT}`,
      'background:transparent',
      'border:none',
      'display:block',
      'padding:1px 4px',
      'text-decoration:none',
      'font-size:0.9em',
      `line-height:${BUTTON_LINE_EM}`,
      'white-space:normal',
      'overflow-wrap:anywhere',
    ].join(';');
    const span = colspan > 1 ? ` colspan="${colspan}"` : '';
    const outer = [
      'padding:0',
      'border:none',
      'vertical-align:middle',
      width ? `width:${width}` : '',
    ]
      .filter(Boolean)
      .join(';');
    // The button is a one-cell table of its own, so a row made taller by a
    // wrapped label does not stretch it.
    return [
      `<td${span} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr>`,
      `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
      '</tr></table></td>',
    ].join('');
  }

  /**
   * Lays buttons out in equal columns, every button the same size. A single
   * button left over on the last row takes the whole row; other short rows
   * keep the column widths.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
   * @param {number} [columns=2] Buttons per row.
   * @param {number} [widthPx=CHAT_BODY_PX] Width the grid has, to work out the height.
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2, widthPx = CHAT_BODY_PX) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) {
      return '';
    }
    const lines = buttonLines(list, widthPx / columns);
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        rows.push(`<tr>${buttonCell(row[0], { lines, colspan: columns })}</tr>`);
        continue;
      }
      const cells = row.map((b) => buttonCell(b, { lines, width }));
      while (cells.length < columns) {
        cells.push(`<td style="width:${width};border:none"></td>`);
      }
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
  }

  /**
   * Builds rows of a label (and an optional value) with buttons in fixed-width
   * columns at the right-hand edge, so the buttons of every row form straight
   * columns of one width and height. A row may leave a column empty.
   *
   * @param {Array<{label: string, value?: string, buttons?: Array<object|null|undefined>}>} rows
   *   Rows: label text (escaped), trusted value HTML and buttons from button().
   * @param {{widths?: number[], lines?: number}} [layout] Button column widths in pixels,
   *   and a height in lines (worked out from the labels when left out).
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    const widths = layout.widths || [VALUE_BUTTON_PX];
    const lines =
      layout.lines ||
      Math.max(
        1,
        ...widths.map((w, i) =>
          buttonLines(
            rows.map((r) => (r.buttons || [])[i]),
            w
          )
        )
      );
    const align = valueAlign();
    const body = rows.map((row) => {
      const cells = [
        `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${escapeHtml(row.label)}</td>`,
      ];
      widths.forEach((w, i) => {
        const b = (row.buttons || [])[i];
        if (b) {
          cells.push(buttonCell(b, { lines, width: `${w}px` }));
        } else {
          cells.push(
            `<td style="width:${w}px;padding:0;text-align:${align};vertical-align:middle;border:none">${row.value || ''}</td>`
          );
        }
      });
      return `<tr>${cells.join('')}</tr>`;
    });
    return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
  }

  /**
   * Builds a line of small print.
   *
   * @param {string} html Trusted HTML.
   * @returns {string} HTML string.
   */
  function buildNote(html) {
    return `<div style="${NOTE_STYLE}">${html}</div>`;
  }

  /**
   * Builds one entry of a command list: the command in the accent colour, with
   * what it does underneath.
   *
   * @param {string} command Command text (escaped here).
   * @param {string} description What it does (trusted HTML from the locale files).
   * @returns {string} HTML string.
   */
  function buildCommandHelp(command, description) {
    return [
      `<div style="margin:7px 0 1px 0;font-family:monospace;font-size:0.85em;color:${COLOR_ACCENT};word-break:break-word">${escapeHtml(command)}</div>`,
      `<div style="font-size:0.9em;line-height:1.35">${description}</div>`,
    ].join('');
  }

  /**
   * Builds a section label.
   *
   * @param {string} text Label text (escaped here).
   * @returns {string} HTML string.
   */
  function buildSectionLabel(text) {
    return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
  }

  /**
   * Builds a label/value row.
   *
   * @param {string} label Label text (escaped here).
   * @param {string} valueHtml Value HTML (trusted).
   * @returns {string} HTML string.
   */
  function buildRow(label, valueHtml) {
    return [
      '<table style="width:100%;border-collapse:collapse;margin:2px 0"><tr>',
      `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em;vertical-align:middle">${escapeHtml(label)}</td>`,
      `<td style="text-align:${valueAlign()};width:50%;vertical-align:middle;padding:0">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
  }

  /**
   * Returns the Roll20 whisper target for the player who sent a message.
   * Double quotes are removed so the name is safe inside /w "name".
   *
   * @param {object} msgObj Roll20 chat message object.
   * @returns {string} Whisper target text, quoted.
   */
  function getWhisperTarget(msgObj) {
    const player = getObj('player', msgObj.playerid);
    const name = player ? player.get('_displayname') : msgObj.who;
    return `"${String(name ?? '').replaceAll('"', '')}"`;
  }

  /**
   * Whispers HTML to the sender of a message, not archived.
   *
   * @param {object} msgObj Roll20 chat message object.
   * @param {string} html HTML.
   * @returns {void}
   */
  function whisperHtml(msgObj, html) {
    sendChat(SCRIPT_NAME, `/w ${getWhisperTarget(msgObj)} ${html}`, null, { noarchive: true });
  }

  /**
   * Whispers HTML to every GM, not archived.
   *
   * @param {string} html HTML.
   * @returns {void}
   */
  function whisperGMHtml(html) {
    sendChat(SCRIPT_NAME, `/w gm ${html}`, null, { noarchive: true });
  }

  /**
   * Whispers a card to every GM, or a one-line message when there is no header.
   *
   * @param {string} html Message body as HTML.
   * @param {string} [header=""] Card header.
   * @returns {void}
   */
  function whisperGMCard(html, header = '') {
    whisperGMHtml(header ? buildCard(header, html) : buildLine(html));
  }

  /**
   * Whispers a card to the user that sent the command, or a one-line message
   * when there is no header.
   *
   * @param {object} msgObj Roll20 chat message object.
   * @param {string} html Message body as HTML.
   * @param {string} [header=""] Card header.
   * @param {string} [lang] Locale code of the text, when it is not the language in use.
   * @returns {void}
   */
  function whisperSender(msgObj, html, header = '', lang = getSettings().language) {
    whisperHtml(msgObj, header ? buildCard(header, html, lang) : buildLine(html, '', lang));
  }

  /**
   * Whispers an error to the user that sent the command.
   *
   * @param {object} msgObj Roll20 chat message object.
   * @param {string} html What went wrong, as HTML.
   * @param {string} [header="Error"] Short title.
   * @param {string} [lang] Locale code of the text, when it is not the language in use.
   * @returns {void}
   */
  function whisperSenderError(msgObj, html, header = '', lang = getSettings().language) {
    whisperHtml(msgObj, buildError(header || t('titles.error', lang), html, lang));
  }

  /**
   * Builds a success line: the title in bold, then the message, with a green
   * left border.
   *
   * @param {string} html Message as HTML.
   * @param {string} header Short title.
   * @returns {string} HTML string.
   */
  function buildSuccess(html, header) {
    const heading = header ? `<strong>${escapeHtml(header)}:</strong> ` : '';
    return buildLine(`${heading}${html}`, `border-left-color:${COLOR_SUCCESS}`);
  }

  /**
   * Whispers a success line to the user that sent the command.
   *
   * @param {object} msgObj Roll20 chat message object.
   * @param {string} html Message as HTML.
   * @param {string} [header="Success"] Short title.
   * @returns {void}
   */
  function whisperSenderSuccess(msgObj, html, header = 'Success') {
    whisperHtml(msgObj, buildSuccess(html, header));
  }

  /**
   * Whispers a success line to every GM.
   *
   * @param {string} html Message as HTML.
   * @param {string} [header="Success"] Short title.
   * @returns {void}
   */
  function whisperGMSuccess(html, header = 'Success') {
    whisperGMHtml(buildSuccess(html, header));
  }

  // The command reference: [section key, has a note, [[command, description key], ...]].
  // The commands stay in English, as they are typed; the rest is translated.
  const REFERENCE = [
    ['movement', true, [[`${COMMAND} --move <direction>`, 'move']]],
    ['facing', false, [[`${COMMAND} --face <direction>`, 'face']]],
    [
      'state',
      true,
      [
        [`${COMMAND} --state <state>`, 'state'],
        [`${COMMAND} --action <action>`, 'action'],
      ],
    ],
    ['menu', false, [[`${COMMAND} --menu`, 'menu']]],
    [
      'config',
      false,
      [
        [`${COMMAND} --config`, 'show'],
        [`${COMMAND} --config grid-size <n>`, 'gridSize'],
        [`${COMMAND} --config move-distance <n>`, 'moveDistance'],
        [`${COMMAND} --config auto-face <on|off>`, 'autoFace'],
        [`${COMMAND} --config humour <on|off>`, 'humour'],
        [`${COMMAND} --config language <locale>`, 'language'],
        [`${COMMAND} --config profile-creation-mode <mode>`, 'profileCreationMode'],
        [`${COMMAND} --config reset`, 'reset'],
      ],
    ],
    [
      'profiles',
      true,
      [
        [`${COMMAND} --profile list`, 'list'],
        [`${COMMAND} --profile show`, 'show'],
        [`${COMMAND} --profile create <id> <displayName>`, 'create'],
        [`${COMMAND} --profile edit-side <id> <state> <north|south> <n>`, 'editSide'],
        [`${COMMAND} --profile rename <id> <name>`, 'rename'],
        [`${COMMAND} --profile delete <id>`, 'delete'],
        [`${COMMAND} --profile assign <id>`, 'assign'],
        [`${COMMAND} --profile remove`, 'remove'],
      ],
    ],
    [
      'drafts',
      false,
      [
        [`${COMMAND} --profile draft <id> <name>`, 'draft'],
        [`${COMMAND} --profile draft-side <id> <state> <north|south> <n>`, 'draftSide'],
        [`${COMMAND} --profile review`, 'review'],
        [`${COMMAND} --profile approve <id>`, 'approve'],
        [`${COMMAND} --profile reject <id>`, 'reject'],
      ],
    ],
    [
      'info',
      false,
      [
        [`${COMMAND} --version`, 'version'],
        [`${COMMAND} --credits`, 'credits'],
        [`${COMMAND} --help`, 'help'],
        [`${COMMAND} --install-macro`, 'installMacro'],
      ],
    ],
    [
      'simon',
      false,
      [
        ['!simon says move <direction>', 'move'],
        ['!simon says state <state>', 'state'],
        ['!simon says face <direction>', 'face'],
        ['!simon says action <action>', 'action'],
      ],
    ],
    [
      'journal',
      true,
      [
        [`${COMMAND} --move n`, 'moveN'],
        [`${COMMAND} --move nw`, 'moveNw'],
        [`${COMMAND} --menu`, 'menu'],
      ],
    ],
  ];

  // Words put into the notes and descriptions
  const REFERENCE_VARS = {
    directions: DIRECTIONS.join(', '),
    states: ALLOWED_STATES.join(', '),
    command: COMMAND,
  };

  /**
   * Returns the command reference in a language, for the chat help and the
   * Help handout.
   *
   * @param {string} lang Locale code.
   * @returns {Array<[string, string, Array<[string, string]>]>} Each section's
   *   title, note ('' for none) and commands with their descriptions.
   */
  function helpSections(lang) {
    const say = (key) => t$1(`reference.${key}`, lang, REFERENCE_VARS);
    return REFERENCE.map(([section, hasNote, rows]) => [
      say(`${section}.title`),
      hasNote ? say(`${section}.note`) : '',
      rows.map(([command, key]) => [command, say(`${section}.${key}`)]),
    ]);
  }

  /**
   * Returns the link that opens the Help handout, or '' when it is missing.
   *
   * @returns {string} Journal link URL.
   */
  function helpHandoutUrl() {
    const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
    return handout ? `http://journal.roll20.net/handout/${handout.id}` : '';
  }

  /**
   * Whispers the full help text to the command sender. A GM also gets a
   * button that opens the Help handout.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {boolean} [isGM=false] Whether the sender is a GM.
   * @returns {void}
   */
  function showHelp(msg, isGM = false) {
    const { language } = getSettings();
    const parts = [
      `<div><strong>A.D.A.M.</strong> — ${t$1('info.subtitle', language)} v${ADAM_VERSION}</div>`,
      buildNote(`${t$1('info.updatedLabel', language)}: ${ADAM_LAST_UPDATED}`),
    ];
    const sections = helpSections(language).flatMap(([title, note, commands]) => [
      buildSectionLabel(title),
      note ? buildNote(note) : '',
      ...commands.map(([command, description]) => buildCommandHelp(command, description)),
    ]);
    parts.push(sections.join(''));
    const url = isGM ? helpHandoutUrl() : '';
    if (url) {
      parts.push(buildButtonGrid([button(t$1('buttons.helpHandout', language), url)], 1));
    }
    whisperSender(msg, parts.join(''), t$1('titles.adamsHelp', language));
  }

  /**
   * Whispers version information to the command sender.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function showVersion(msg) {
    const { language } = getSettings();
    whisperSender(
      msg,
      `<strong>A.D.A.M.</strong> — ${t$1('info.subtitle', language)}<br><br>${t$1('info.versionLabel', language)}: ${ADAM_VERSION}<br>${t$1('info.updatedLabel', language)}: ${ADAM_LAST_UPDATED}`,
      t$1('titles.versionInfo', language)
    );
  }

  /**
   * Whispers credits to the command sender.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function showCredits(msg) {
    const { language } = getSettings();
    whisperSender(msg, t$1('info.creditsBody', language), t$1('titles.creditsTitle', language));
  }

  const DIRECTION_LABELS = {
    n: 'N',
    ne: 'NE',
    e: 'E',
    se: 'SE',
    s: 'S',
    sw: 'SW',
    w: 'W',
    nw: 'NW',
  };

  // The eight directions laid out as a compass; the centre cell is empty.
  const COMPASS_ROWS = [
    ['nw', 'n', 'ne'],
    ['w', null, 'e'],
    ['sw', 's', 'se'],
  ];

  // The compass is three equal columns; its labels (N, NE ...) fit on one line.
  const COMPASS_CELL_WIDTH = '33.33%';

  /**
   * Builds a 3 x 3 compass of direction buttons.
   *
   * @param {string} flag Command flag, such as 'move' or 'face'.
   * @param {string} current Direction the token faces, shown as a primary button.
   * @returns {string} HTML table.
   */
  function buildCompass(flag, current) {
    const rows = COMPASS_ROWS.map((row) => {
      const cells = row.map((d) => {
        if (!d) {
          return `<td style="width:${COMPASS_CELL_WIDTH};padding:0;text-align:center;vertical-align:middle;border:none;color:${COLOR_MUTED}">&#9679;</td>`;
        }
        const b = button(DIRECTION_LABELS[d], `${COMMAND} --${flag} ${d}`, {
          primary: d === current,
        });
        return buttonCell(b, { lines: 1, width: COMPASS_CELL_WIDTH });
      });
      return `<tr>${cells.join('')}</tr>`;
    });
    // West stays on the left in a right-to-left language
    const direction = isRtlLocale(getSettings().language) ? ';direction:ltr' : '';
    return `<table style="${BUTTON_TABLE_STYLE}${direction}">${rows.join('')}</table>`;
  }

  /**
   * Whispers the A.D.A.M. control deck menu to the command sender for the given token.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {object} token Roll20 graphic token object.
   * @returns {void}
   */
  function showTokenMenu(msg, token) {
    const { language } = getSettings();
    const tokenId = token.get('_id');
    const tokenState = getTokenState(tokenId);
    const profileId = getTokenProfileId(tokenId);
    const profile = getTokenProfile(tokenId);
    const tokenName = getSafeTokenName(token, t$1('names.unknownToken', language));
    const facing = tokenState.currentDirection || 's';

    const stateButtons = ALLOWED_STATES.map((s) => {
      return button(t$1('menu.states.' + s, language), `${COMMAND} --state ${s}`, {
        primary: tokenState.currentState === s,
      });
    });

    const profileValue = profileId
      ? escapeHtml(textOr(profile?.displayName, profileId))
      : `<em>${t$1('menu.noProfile', language)}</em>`;

    const menuHtml = [
      `<div style="text-align:center;font-weight:bold;margin-bottom:2px">${tokenName}</div>`,
      buildRow(
        t$1('menu.stateLabel', language),
        `<strong>${escapeHtml(t$1('menu.states.' + tokenState.currentState, language))}</strong>`
      ),
      buildRow(t$1('menu.facingLabel', language), `<strong>${facing.toUpperCase()}</strong>`),
      buildRow(t$1('menu.profileLabel', language), profileValue),
      buildSectionLabel(t$1('menu.movement', language)),
      buildCompass('move', ''),
      buildSectionLabel(t$1('menu.facing', language)),
      buildCompass('face', facing),
      buildSectionLabel(t$1('menu.state', language)),
      // Two columns: at four, a label such as "Spellcast" broke mid-word (live check).
      buildButtonGrid(stateButtons, 2),
      buildButtonGrid(
        [
          button(t$1('menu.help', language), `${COMMAND} --help`),
          button(t$1('menu.config', language), `${COMMAND} --config`),
        ],
        2
      ),
    ].join('');

    whisperSender(msg, menuHtml, t$1('titles.adamsMenu', language));
  }

  /**
   * Parses a free-form string value following a flag (supports quoted values).
   *
   * @param {string} content Full command content.
   * @param {RegExp} flagRegex Regex for the flag name.
   * @returns {{found:boolean, value:(string|null)}} Parse result.
   */
  function parseFreeStringFlag(content, flagRegex) {
    const match = new RegExp(
      String.raw`${flagRegex.source}\s+(?:"([^"]+)"|'([^']+)'|(\S+))`,
      'i'
    ).exec(content);
    if (!match) {
      return { found: false, value: null };
    }
    const value = (match[1] ?? match[2] ?? match[3]).trim();
    return { found: true, value };
  }

  /**
   * Parses a boolean value (on/yes/true or off/no/false) following a flag.
   *
   * @param {string} content Full command content.
   * @param {RegExp} flagRegex Regex for the flag name.
   * @returns {{found:boolean, valid:boolean, value:(boolean|null)}} Parse result.
   */
  function parseBooleanFlag(content, flagRegex) {
    const result = parseFreeStringFlag(content, flagRegex);
    if (!result.found) {
      return { found: false, valid: false, value: null };
    }
    const v = result.value.toLowerCase();
    if (v === 'on' || v === 'yes' || v === 'true' || v === '1') {
      return { found: true, valid: true, value: true };
    }
    if (v === 'off' || v === 'no' || v === 'false' || v === '0') {
      return { found: true, valid: true, value: false };
    }
    return { found: true, valid: false, value: result.value };
  }

  /**
   * Parses an integer value following a flag, validated against an inclusive range.
   *
   * @param {string} content Full command content.
   * @param {RegExp} flagRegex Regex for the flag name.
   * @param {number} min Minimum allowed value.
   * @param {number} max Maximum allowed value.
   * @returns {{found:boolean, valid:boolean, value:(number|null)}} Parse result.
   */
  function parseIntegerFlag(content, flagRegex, min, max) {
    const match = new RegExp(String.raw`${flagRegex.source}\s+(\d+)`, 'i').exec(content);
    if (!match) {
      return { found: false, valid: false, value: null };
    }
    const value = Number.parseInt(match[1], 10);
    if (!Number.isNaN(value) && value >= min && value <= max) {
      return { found: true, valid: true, value };
    }
    return { found: true, valid: false, value: null };
  }

  /**
   * Resolves the single selected token from a chat message.
   * Whispers an error and returns null when no valid token is found.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {object|null} Roll20 graphic token or null.
   */
  function getSelectedToken(msg) {
    const selected = msg.selected || [];

    if (selected.length === 0) {
      const count = incrementNoTokenCount(msg.playerid);
      const { humour, language } = getSettings();
      const body = buildNoTokenMessage(count, humour, language);
      whisperSenderError(msg, body, t$1('titles.noTokenSelected', language));
      return null;
    }

    const token = getObj('graphic', selected[0]._id);
    if (!token) {
      const { language } = getSettings();
      whisperSenderError(
        msg,
        t$1('errors.tokenNotFound', language),
        t$1('titles.tokenError', language)
      );
      return null;
    }

    return token;
  }

  /**
   * Returns the appropriate no-token error message based on selection attempt count
   * and whether humour is enabled.
   *
   * @param {number} count How many times this player has triggered the error.
   * @param {boolean} humour Whether easter egg responses are enabled.
   * @param {string} language Current locale code.
   * @returns {string} Localised error message HTML.
   */
  function buildNoTokenMessage(count, humour, language) {
    if (!humour) {
      return t$1('errors.noTokenSelected', language);
    }
    if (count >= NO_TOKEN_SELECTED_FUNNY_THRESHOLD_2) {
      return t$1('errors.noTokenSelectedPersistent', language);
    }
    if (count >= NO_TOKEN_SELECTED_FUNNY_THRESHOLD_1) {
      return t$1('errors.noTokenSelectedStill', language);
    }
    return t$1('errors.noTokenSelected', language);
  }

  /**
   * Inspects move history for recognizable patterns and returns an easter egg
   * message when one matches. Returns null when no pattern triggers.
   *
   * Easter egg messages use the en-US locale intentionally — they are cultural
   * references that do not translate well. Non-English locales fall back to en-US
   * automatically via the t() lookup chain.
   *
   * @param {string[]} moveHistory Array of recent canonical directions.
   * @returns {string|null} Easter egg message HTML or null.
   */
  function checkMovementEasterEgg(moveHistory) {
    if (!moveHistory || moveHistory.length < 2) return null;

    const last2 = moveHistory.slice(-2);
    const last4 = moveHistory.slice(-4);

    // Two consecutive west moves — Beyoncé: Irreplaceable
    if (last2[0] === 'w' && last2[1] === 'w') {
      return t$1('easter.toTheLeft', 'en-US');
    }

    if (last4.length === 4) {
      // N → E → S → W full circle
      if (last4[0] === 'n' && last4[1] === 'e' && last4[2] === 's' && last4[3] === 'w') {
        return t$1('easter.notGoingAnywhere', 'en-US');
      }

      // E → W → E → W zigzag
      if (last4[0] === 'e' && last4[1] === 'w' && last4[2] === 'e' && last4[3] === 'w') {
        return t$1('easter.areWeThereYet', 'en-US');
      }

      // W → E → W → E zigzag (opposite direction)
      if (last4[0] === 'w' && last4[1] === 'e' && last4[2] === 'w' && last4[3] === 'e') {
        return t$1('easter.areWeThereYet', 'en-US');
      }
    }

    return null;
  }

  /**
   * Checks for state-based easter eggs based on consecutive counts and transitions.
   *
   * @param {string} newState Newly applied state.
   * @param {{sneakCount:number, helpCount:number, wasAlreadyRaging:boolean}} result State update result.
   * @returns {string|null} Easter egg message HTML or null.
   */
  function checkStateEasterEgg(newState, result) {
    if (newState === 'sneak' && result.sneakCount >= SNEAK_SPAM_THRESHOLD) {
      return t$1('easter.sneakSpam', 'en-US');
    }
    if (newState === 'help' && result.helpCount >= HELP_SPAM_THRESHOLD) {
      return t$1('easter.helpSpam', 'en-US');
    }
    if (result.wasAlreadyRaging) {
      return t$1('easter.rageRage', 'en-US');
    }
    return null;
  }

  /**
   * Whispers a movement easter egg to the sender when a pattern is detected
   * and humour is enabled.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string[]} moveHistory Array of recent canonical directions.
   * @returns {void}
   */
  function whisperMovementEasterEgg(msg, moveHistory) {
    if (!getSettings().humour) return;
    const message = checkMovementEasterEgg(moveHistory);
    if (message) {
      whisperSender(msg, message, '', 'en-US');
    }
  }

  /**
   * Whispers a state-based easter egg to the sender when triggered
   * and humour is enabled.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} newState Newly applied state.
   * @param {{sneakCount:number, helpCount:number, wasAlreadyRaging:boolean}} result State update result.
   * @returns {void}
   */
  function whisperStateEasterEgg(msg, newState, result) {
    if (!getSettings().humour) return;
    const message = checkStateEasterEgg(newState, result);
    if (message) {
      whisperSender(msg, message, '', 'en-US');
    }
  }

  /**
   * Whispers the SIMON easter egg response after a successful simon-says command.
   * Only whispers when humour is enabled.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function whisperSimonResponse(msg) {
    if (!getSettings().humour) return;
    whisperSender(msg, t$1('easter.simonResponse', 'en-US'), '', 'en-US');
  }

  /**
   * Whispers the "Simon says what?" response when !simon is used without "says".
   * Sent regardless of humour setting — it is always a harmless prompt.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function whisperSimonNoSays(msg) {
    whisperSender(msg, t$1('easter.simonNoSays', 'en-US'), '', 'en-US');
  }

  // The GM-only Help handout, in the house handout style (from GMEyesOnly): a
  // dark box with its own colours, a header with the title and small print,
  // accent headings, and a Languages table whose code cells switch the
  // language. The ADAM icon is the handout's journal avatar.

  const STYLE = {
    outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
    header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
    h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
    subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
    h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
    h3: `color:${COLOR_ACCENT};margin:12px 0 4px 0;font-size:1.05em;`,
    p: `color:${COLOR_TEXT};margin:6px 0;`,
    note: `color:${COLOR_MUTED};margin:4px 0;font-size:0.9em;`,
    table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
    th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
    td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
    code: `font-family:monospace;color:${COLOR_CODE};`,
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    // Both buttons share one border width, so they are the same size; the
    // language buttons add one fixed width (localeBtn) so the column lines up.
    btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
    btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
    // As Blood and Honor: one block width for every code.
    localeBtn:
      'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap;',
  };

  /**
   * Builds a handout's header: the title and a line of small print (both
   * escaped). The ADAM icon is the journal avatar, so it is not repeated here.
   *
   * @param {string} title Title text.
   * @param {string} subtitle Small print.
   * @returns {string} HTML.
   */
  function handoutHeader(title, subtitle) {
    return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  /**
   * Builds a table.
   *
   * @param {string[]} headings Column headings (escaped here).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @param {string} [lang] Locale code of the table; left to right when left out.
   * @returns {string} HTML.
   */
  function table(headings, rows, lang) {
    const th = isRtlLocale(lang)
      ? STYLE.th.replace('text-align:left', 'text-align:right')
      : STYLE.th;
    const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
    const cell = (c) => `<td style="${STYLE.td}">${c}</td>`;
    const body = rows.map((cells) => '<tr>' + cells.map(cell).join('') + '</tr>').join('');
    return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Wraps text as code.
   *
   * @param {string} text Text (escaped here).
   * @param {string} [lang] Locale code of the text around it.
   * @returns {string} HTML.
   */
  function code(text, lang) {
    return `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
  }

  /**
   * Gives the commands in a description from the locale files the look of the
   * handout's other commands.
   *
   * @param {string} html Trusted HTML, with commands in `<code>`.
   * @param {string} lang Locale code of the text around it.
   * @returns {string} HTML.
   */
  function codeSpans(html, lang) {
    const style = `${STYLE.code}${getCodeDirectionStyle(lang)}`;
    return html.replaceAll(
      /<code>([^<]*)<\/code>/g,
      (_, text) => `<span style="${style}">${text}</span>`
    );
  }

  /**
   * Builds the twemoji flag image for a locale.
   *
   * @param {object} locale Locale metadata.
   * @returns {string} HTML.
   */
  function buildLocaleFlag(locale) {
    const codepoints = Array.from(String(locale.flag || '').trim())
      .map((c) => c.codePointAt(0).toString(16))
      .join('-');
    if (!codepoints) {
      return '';
    }
    const label = escapeHtml(locale.flagLabel || locale.name);
    return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  }

  /**
   * Builds the first cell of a Languages table row: the flag and code as a
   * button that switches ADAM to that language. The language in use is a
   * primary button; the others are secondary ones.
   *
   * @param {object} locale Locale metadata.
   * @param {string} current Locale code in use.
   * @returns {string} HTML anchor.
   */
  function buildLocaleButton(locale, current) {
    const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
    const command = `${COMMAND} --config language ${locale.code}`;
    return `<a href="${escapeHtml(command)}" style="${style}${STYLE.localeBtn}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
  }

  /**
   * Returns the default of a setting as shown in the Help handout.
   *
   * @param {*} value Default value.
   * @param {string} lang Locale code.
   * @returns {string} Text.
   */
  function defaultText(value, lang) {
    if (typeof value === 'boolean') return t$1(value ? 'settings.on' : 'settings.off', lang);
    return String(value);
  }

  // Settings rows of the Help handout: label key, `--config` option, default.
  const SETTINGS_ROWS = [
    ['settings.gridSize', 'grid-size <n>', 'gridSize'],
    ['settings.moveDistance', 'move-distance <n>', 'moveDistance'],
    ['settings.autoFace', 'auto-face <on|off>', 'autoFace'],
    ['settings.humour', 'humour <on|off>', 'humour'],
    ['settings.language', 'language <code>', 'language'],
    ['settings.profileCreationMode', 'profile-creation-mode <mode>', 'profileCreationMode'],
    ['settings.showReadyMessage.label', 'show-ready-message <on|off>', 'showReadyMessage'],
  ];

  /**
   * Builds the Help handout.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function buildHelpHtml(locale) {
    const lang = getLocale(locale);
    const h = (key, vars) => escapeHtml(t$1(`handout.${key}`, lang, vars));

    const commands = helpSections(lang)
      .map(([title, note, rows]) => {
        const noteHtml = note ? `<p style="${STYLE.note}">${escapeHtml(note)}</p>` : '';
        const list = table(
          [h('commands.colCommand'), h('commands.colDescription')],
          rows.map(([command, description]) => [code(command, lang), codeSpans(description, lang)]),
          lang
        );
        return `<h3 style="${STYLE.h3}">${escapeHtml(title)}</h3>${noteHtml}${list}`;
      })
      .join('');

    const settings = table(
      [h('settings.colSetting'), h('settings.colCommand'), h('settings.colDefault')],
      SETTINGS_ROWS.map(([labelKey, option, key]) => [
        escapeHtml(t$1(labelKey, lang)),
        code(`${COMMAND} --config ${option}`, lang),
        escapeHtml(defaultText(FACTORY_DEFAULTS[key], lang)),
      ]),
      lang
    );

    const languages = table(
      [h('languages.colCode'), h('languages.colName'), h('languages.colNative')],
      LOCALE_DEFINITIONS.map((locale) => [
        buildLocaleButton(locale, lang),
        keepLtr(escapeHtml(locale.name), lang),
        keepLtr(escapeHtml(locale.nativeName || locale.name), lang),
      ]),
      lang
    );

    const { name, profile, github } = AUTHOR_LINKS;
    const intro = [
      `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
      handoutHeader('A.D.A.M.', `${t$1('info.subtitle', lang)} • v${ADAM_VERSION}`),
      `<p style="${STYLE.p}">${h('intro')}</p>`,
      `<h2 style="${STYLE.h2}">${h('commands.heading')}</h2>`,
      `<p style="${STYLE.note}">${h('commands.note')}</p>`,
    ].join('');
    const rest = [
      `<h2 style="${STYLE.h2}">${h('settings.heading')}</h2>`,
      `<p style="${STYLE.p}">${h('settings.body')}</p>`,
      settings,
      `<h2 style="${STYLE.h2}">${h('languages.heading')}</h2>`,
      `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>`,
      languages,
      `<div style="${STYLE.footer}">A.D.A.M. v${ADAM_VERSION} • <a href="${profile}" style="${STYLE.link}">${name}</a> • <a href="${github}" style="${STYLE.link}">GitHub</a></div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(intro + commands + rest, lang);
  }

  /**
   * Creates or updates a GM-only handout, removing duplicates with the same name.
   *
   * @param {string} name Handout name.
   * @param {string} html Notes HTML.
   * @returns {object|null} The handout.
   */
  function upsertHandout(name, html) {
    const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
    const attrs = { name, inplayerjournals: '', archived: false };
    if (HANDOUT_ICON) attrs.avatar = HANDOUT_ICON;
    const handout = primary || createObj('handout', attrs);
    if (!handout) {
      return null;
    }
    if (handout.get('inplayerjournals')) {
      handout.set('inplayerjournals', '');
    }
    if (handout.get('controlledby')) {
      handout.set('controlledby', '');
    }
    if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', html);
    for (const dup of duplicates) {
      dup.remove();
    }
    return handout;
  }

  /**
   * Rebuilds the Help handout in the current language.
   *
   * @returns {object|null} The handout.
   */
  function updateHelpHandout() {
    return upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(getSettings().language));
  }

  /**
   * Reads an integer setting value.
   *
   * @param {RegExp} flag Regex for the option name.
   * @param {number} min Lowest allowed value.
   * @param {number} max Highest allowed value.
   * @returns {function(string): {valid:boolean, value:*}} Value reader.
   */
  function integerValue(flag, min, max) {
    return (content) => parseIntegerFlag(content, flag, min, max);
  }

  /**
   * Reads an on/off setting value.
   *
   * @param {RegExp} flag Regex for the option name.
   * @returns {function(string): {valid:boolean, value:*}} Value reader.
   */
  function booleanValue(flag) {
    return (content) => parseBooleanFlag(content, flag);
  }

  /**
   * Reads a language code.
   *
   * @param {string} content Command content.
   * @returns {{valid:boolean, value:string}} Parse result.
   */
  function languageValue(content) {
    const r = parseFreeStringFlag(content, /language\b/i);
    const canonical = r.found && r.value ? normalizeLocale(r.value) : '';
    return { valid: Boolean(canonical), value: canonical };
  }

  /**
   * Reads a profile creation mode.
   *
   * @param {string} content Command content.
   * @returns {{valid:boolean, value:string}} Parse result.
   */
  function profileModeValue(content) {
    const r = parseFreeStringFlag(content, /profile-creation-mode\b/i);
    const value = r.found && r.value ? r.value.toLowerCase() : '';
    return { valid: ALLOWED_PROFILE_CREATION_MODES.includes(value), value };
  }

  /**
   * The settings `!adam --config <option> <value>` can change, in the order they
   * are applied: the option's flag, the settings key, how to read the value, and
   * the error to whisper when the value is not valid.
   */
  const CONFIG_OPTIONS = [
    {
      flag: /--config\s+grid-size\b/i,
      key: 'gridSize',
      read: integerValue(/grid-size\b/i, ...GRID_SIZE_RANGE),
      error: ['errors.gridSizeInvalid', 'titles.invalidValue'],
    },
    {
      flag: /--config\s+move-distance\b/i,
      key: 'moveDistance',
      read: integerValue(/move-distance\b/i, ...MOVE_DISTANCE_RANGE),
      error: ['errors.moveDistanceInvalid', 'titles.invalidValue'],
    },
    {
      flag: /--config\s+auto-face\b/i,
      key: 'autoFace',
      read: booleanValue(/auto-face\b/i),
      error: ['errors.autoFaceInvalid', 'titles.invalidValue'],
    },
    {
      flag: /--config\s+humour\b/i,
      key: 'humour',
      read: booleanValue(/humour\b/i),
      error: ['errors.humourInvalid', 'titles.invalidValue'],
    },
    {
      flag: /--config\s+language\b/i,
      key: 'language',
      read: languageValue,
      error: ['errors.langInvalid', 'titles.langInvalid'],
    },
    {
      flag: /--config\s+profile-creation-mode\b/i,
      key: 'profileCreationMode',
      read: profileModeValue,
      error: ['errors.profileCreationModeInvalid', 'titles.invalidValue'],
    },
    {
      flag: /--config\s+show-ready-message\b/i,
      key: 'showReadyMessage',
      read: booleanValue(/show-ready-message\b/i),
      error: ['errors.showReadyMessageInvalid', 'titles.invalidValue'],
    },
  ];

  const FLAG_CONFIG_RESET = /--config\s+reset\b/i;

  // One-Click useroption names (script.json) and the settings they set; the
  // names are the same words as `!adam --config <option>`.
  const USEROPTIONS = {
    'grid-size': 'gridSize',
    'move-distance': 'moveDistance',
    'auto-face': 'autoFace',
    humour: 'humour',
    language: 'language',
    'show-ready-message': 'showReadyMessage',
  };

  /**
   * Turns a One-Click value into the words `--config` reads. Roll20 sends an
   * unticked checkbox as an empty string, which means off.
   *
   * @param {*} raw Value from globalconfig.
   * @returns {string} Value text.
   */
  function useroptionText(raw) {
    const text = String(raw ?? '').trim();
    return text === '' ? 'off' : text;
  }

  /**
   * Returns the One-Click options Roll20 passes for ADAM, or null.
   *
   * @returns {object|null} Useroption values by name.
   */
  function readGlobalConfig() {
    if (typeof globalconfig === 'undefined' || !globalconfig) return null;
    const branch = globalconfig.adam || globalconfig.ADAM;
    if (!branch || typeof branch !== 'object') return null;
    return branch.useroptions && typeof branch.useroptions === 'object'
      ? branch.useroptions
      : branch;
  }

  /**
   * Applies the One-Click useroptions that changed since they were last
   * applied, so a GM's later `--config` changes are not overwritten at every
   * sandbox start. Values that are not valid are logged and skipped.
   *
   * @returns {string[]} The settings keys that changed.
   */
  function applyGlobalConfig() {
    const options = readGlobalConfig();
    if (!options) return [];
    const notices = state.ADAM.notices;
    const applied = isRecord(notices.useroptions) ? notices.useroptions : {};
    const settings = getSettings();
    const changed = [];
    for (const [name, key] of Object.entries(USEROPTIONS)) {
      if (!(name in options) || options[name] === applied[name]) continue;
      applied[name] = options[name];
      const option = CONFIG_OPTIONS.find((o) => o.key === key);
      const r = option.read(`--config ${name} ${useroptionText(options[name])}`);
      if (r.valid) {
        settings[key] = r.value;
        changed.push(key);
      } else {
        log(`ADAM: ignored One-Click option ${name} = ${JSON.stringify(options[name])}`);
      }
    }
    notices.useroptions = applied;
    return changed;
  }

  /**
   * Returns true when the command changes a setting (rather than showing them).
   *
   * @param {string} content Command content.
   * @returns {boolean} True for a change.
   */
  function isConfigChange(content) {
    return FLAG_CONFIG_RESET.test(content) || CONFIG_OPTIONS.some((o) => o.flag.test(content));
  }

  /**
   * Builds the row of an on/off setting: the value as text, or for a GM a
   * button that switches it.
   *
   * @param {string} label Setting name.
   * @param {string} option `--config` option name.
   * @param {boolean} value Current value.
   * @param {string} lang Locale code.
   * @param {boolean} isGM Whether the reader is a GM.
   * @returns {{label: string, value?: string, buttons?: object[]}} Row for buildButtonRows.
   */
  function onOffRow(label, option, value, lang, isGM) {
    const text = t$1(value ? 'settings.on' : 'settings.off', lang);
    if (!isGM) return { label, value: `<strong>${escapeHtml(text)}</strong>` };
    const command = `${COMMAND} --config ${option} ${value ? 'off' : 'on'}`;
    return { label, buttons: [button(text, command, { primary: value })] };
  }

  /**
   * Whispers a summary of the current settings to the sender. A GM gets
   * buttons that switch the on/off settings; every value and button sits in one
   * fixed-width column at the right-hand edge.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {boolean} [isGM=false] Whether the sender is a GM.
   * @returns {void}
   */
  function showSettingsCard(msg, isGM = false) {
    const s = getSettings();
    const lang = s.language;
    const textRow = (label, value) => ({ label, value: `<strong>${escapeHtml(value)}</strong>` });

    const rows = [
      buildButtonRows([
        textRow(
          t$1('settings.gridSize', lang),
          t$1('settings.gridSizeDesc', lang, { size: s.gridSize })
        ),
        textRow(
          t$1('settings.moveDistance', lang),
          t$1('settings.moveDistanceDesc', lang, {
            squares: s.moveDistance,
            pixels: s.gridSize * s.moveDistance,
          })
        ),
        onOffRow(t$1('settings.autoFace', lang), 'auto-face', s.autoFace, lang, isGM),
        onOffRow(t$1('settings.humour', lang), 'humour', s.humour, lang, isGM),
        textRow(t$1('settings.language', lang), s.language),
        textRow(t$1('settings.profileCreationMode', lang), s.profileCreationMode),
        onOffRow(
          t$1('settings.showReadyMessage.label', lang),
          'show-ready-message',
          s.showReadyMessage,
          lang,
          isGM
        ),
      ]),
    ];
    const helpUrl = helpHandoutUrl();
    if (isGM && helpUrl) {
      rows.push(
        buildNote(t$1('settings.moreInHelp', lang)),
        buildButtonGrid([button(t$1('buttons.help', lang), helpUrl)], 1)
      );
    }

    whisperSender(msg, rows.join(''), t$1('titles.adamsSettings', lang));
  }

  /**
   * Resets every setting and confirms it (in the default language).
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function resetAndConfirm(msg) {
    resetSettings();
    updateHelpHandout();
    const resetLang = getSettings().language;
    whisperSenderSuccess(
      msg,
      t$1('confirm.settingsReset', resetLang),
      t$1('titles.settingsReset', resetLang)
    );
    showSettingsCard(msg, true);
  }

  /**
   * Applies every option named in the command, whispering an error for each
   * value that is not valid.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} content Command content.
   * @returns {string[]} The settings keys that changed.
   */
  function applyOptions(msg, content) {
    const settings = getSettings();
    const { language } = settings;
    const changed = [];
    for (const option of CONFIG_OPTIONS) {
      if (!option.flag.test(content)) continue;
      const r = option.read(content);
      if (r.valid) {
        settings[option.key] = r.value;
        changed.push(option.key);
      } else {
        const [errorKey, titleKey] = option.error;
        whisperSenderError(
          msg,
          t$1(errorKey, language, { locales: keepLtr(SUPPORTED_LOCALE_LIST, language) }),
          t$1(titleKey, language),
          language
        );
      }
    }
    return changed;
  }

  /**
   * Handles !adam --config [...].
   * Configuration changes are GM-only; viewing is open to all.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} content Command content string.
   * @param {boolean} isGM Whether the sender is the GM.
   * @returns {boolean} True unless the change was refused.
   */
  function handleConfig(msg, content, isGM) {
    const { language } = getSettings();
    if (!isConfigChange(content)) {
      showSettingsCard(msg, isGM);
      return true;
    }
    if (!isGM) {
      whisperSenderError(
        msg,
        t$1('errors.accessDeniedConfig', language),
        t$1('titles.accessDenied', language)
      );
      return false;
    }
    if (FLAG_CONFIG_RESET.test(content)) {
      resetAndConfirm(msg);
      return true;
    }

    const changed = applyOptions(msg, content);
    const newLang = getSettings().language;
    if (changed.includes('language')) {
      // Rebuild the Help handout and confirm in the new language.
      updateHelpHandout();
      whisperSenderSuccess(
        msg,
        t$1('confirm.langSet', newLang, { locale: newLang }),
        t$1('titles.langSet', newLang)
      );
    } else if (changed.length > 0) {
      whisperSenderSuccess(
        msg,
        t$1('confirm.configUpdated', newLang),
        t$1('titles.configuration', newLang)
      );
    }
    showSettingsCard(msg, isGM);
    return true;
  }

  /**
   * Parses "!adam --profile <sub> <id> <rest...>" from command content.
   * Returns {sub, id, rest} or null when there is no subcommand.
   *
   * @param {string} content Full command content.
   * @returns {{sub:string, id:string|null, rest:string}|null} Parsed arguments.
   */
  function parseProfileArgs(content) {
    const flag = /--profile\b/i.exec(content);
    if (!flag) return null;
    const words = content
      .slice(flag.index + flag[0].length)
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length === 0) return null;
    return {
      sub: words[0].toLowerCase(),
      id: words[1] ?? null,
      rest: words.slice(2).join(' '),
    };
  }

  /**
   * Parses the arguments of edit-side and draft-side:
   * `<profileId> <state> <north|south> <number>`.
   *
   * @param {string} rest Words after the subcommand.
   * @returns {{profileId:string, stateName:string, animSet:string, sideNumber:number}|null} Parsed arguments, or null on bad usage.
   */
  function parseSideArgs(rest) {
    const [profileId, rawState, rawSet, rawSide] = rest.split(/\s+/);
    const animSet = (rawSet ?? '').toLowerCase();
    if (!profileId || !rawState || !/^\d+$/.test(rawSide ?? '')) return null;
    if (animSet !== 'north' && animSet !== 'south') return null;
    return {
      profileId,
      stateName: rawState.toLowerCase(),
      animSet,
      sideNumber: Number.parseInt(rawSide, 10),
    };
  }

  /**
   * Whispers an error card using the current language.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} errorKey Translation key of the message.
   * @param {string} titleKey Translation key of the header.
   * @param {object} [vars] Interpolation variables.
   * @returns {false} Always false, so handlers can `return fail(...)`.
   */
  function fail(msg, errorKey, titleKey, vars) {
    const { language } = getSettings();
    whisperSenderError(msg, t$1(errorKey, language, vars), t$1(titleKey, language));
    return false;
  }

  /**
   * Whispers a success card using the current language.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} confirmKey Translation key of the message.
   * @param {string} titleKey Translation key of the header.
   * @param {object} [vars] Interpolation variables.
   * @returns {true} Always true.
   */
  function succeed(msg, confirmKey, titleKey, vars) {
    const { language } = getSettings();
    whisperSenderSuccess(msg, t$1(confirmKey, language, vars), t$1(titleKey, language));
    return true;
  }

  /**
   * Returns a player's display name, or the fallback when the player is unknown.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {string} fallback Fallback text.
   * @returns {string} Display name (not escaped).
   */
  function playerName(playerId, fallback) {
    const player = playerId && typeof playerId === 'string' ? getObj('player', playerId) : null;
    return player ? player.get('_displayname') : fallback;
  }

  /**
   * Says whether a word may be a profile's ID: the right characters, and not a
   * name every JavaScript object has ("constructor", "__proto__").
   *
   * @param {string} id Profile ID.
   * @returns {boolean} True when it may.
   */
  function isValidProfileId(id) {
    return PROFILE_ID_PATTERN.test(id) && !(id in Object.prototype);
  }

  /**
   * Checks that a profile exists and the sender may change it, whispering the
   * reason when not.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} id Profile ID.
   * @param {boolean} isGM Whether the sender is a GM.
   * @returns {object|null} The profile, or null when refused.
   */
  function requireModifiable(msg, id, isGM) {
    const profile = getProfile(id);
    if (!profile) {
      fail(msg, 'errors.profileNotFound', 'titles.unknownProfile', { id: escapeHtml(id) });
      return null;
    }
    if (!canModifyProfile(id, msg.playerid, isGM)) {
      const key = isGlobalProfile(id) ? 'errors.profileGlobalReadOnly' : 'errors.profileNotOwned';
      fail(msg, key, 'titles.accessDenied', { id: escapeHtml(id) });
      return null;
    }
    return profile;
  }

  /**
   * Checks a state name and side number from edit-side or draft-side.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{stateName:string, sideNumber:number}} args Parsed side arguments.
   * @returns {boolean} True when both are valid.
   */
  function validSide(msg, { stateName, sideNumber }) {
    if (!ALLOWED_STATES.includes(stateName)) {
      return fail(msg, 'errors.invalidState', 'titles.invalidState', {
        value: escapeHtml(stateName),
        states: ALLOWED_STATES.join(', '),
      });
    }
    if (!Number.isInteger(sideNumber) || sideNumber < 1) {
      return fail(msg, 'errors.invalidSideNumber', 'titles.invalidValue');
    }
    return true;
  }

  /**
   * Stores a side number in a profile or draft record.
   *
   * @param {object} record Profile or draft.
   * @param {{stateName:string, animSet:string, sideNumber:number}} args Parsed side arguments.
   * @returns {void}
   */
  function setSide(record, { stateName, animSet, sideNumber }) {
    if (!isRecord(record.states)) record.states = {};
    if (!isRecord(record.states[stateName])) record.states[stateName] = {};
    record.states[stateName][animSet] = sideNumber;
  }

  /**
   * Whispers the confirmation for a side mapping.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} id Profile or draft ID.
   * @param {{stateName:string, animSet:string, sideNumber:number}} args Parsed side arguments.
   * @returns {true} Always true.
   */
  function confirmSide(msg, id, { stateName, animSet, sideNumber }) {
    return succeed(msg, 'confirm.profileSideSet', 'titles.profileUpdated', {
      id: escapeHtml(id),
      state: escapeHtml(stateName),
      animSet,
      number: sideNumber,
    });
  }

  // ─── READ-ONLY ───────────────────────────────────────────────────────────────

  /**
   * Lists every profile.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {boolean} True.
   */
  function profileList(msg) {
    const { language } = getSettings();
    const profiles = listProfiles();
    if (profiles.length === 0) {
      whisperSender(msg, t$1('profiles.none', language), t$1('titles.profiles', language));
      return true;
    }
    const items = profiles
      .map((p) => {
        const ownerTag = p.ownerId ? ` <em>(${t$1('profiles.personal', language)})</em>` : '';
        return `&bull; <strong>${escapeHtml(p.id)}</strong> — ${escapeHtml(p.displayName)}${ownerTag}`;
      })
      .join('<br>');
    whisperSender(msg, items, t$1('titles.profiles', language));
    return true;
  }

  /**
   * Shows the profile of the selected token.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {boolean} True when a token was selected.
   */
  function profileShow(msg) {
    const { language } = getSettings();
    const token = getSelectedToken(msg);
    if (!token) return false;
    const tokenId = token.get('_id');
    const profileId = getTokenProfileId(tokenId);
    const profile = getTokenProfile(tokenId);
    if (!profile) {
      whisperSender(msg, t$1('profiles.noProfile', language), t$1('titles.tokenProfile', language));
      return true;
    }
    const none = t$1('profiles.noneValue', language);
    const stateList = Object.keys(isRecord(profile.states) ? profile.states : {})
      .map(escapeHtml)
      .join(', ');
    const owner = textOr(profile.ownerId, '');
    const ownerLine = owner
      ? `<br><strong>${t$1('profiles.owner', language)}:</strong> ${escapeHtml(playerName(owner, owner))}`
      : '';
    whisperSender(
      msg,
      `<strong>${t$1('profiles.id', language)}:</strong> ${escapeHtml(profileId)}<br>` +
        `<strong>${t$1('profiles.displayName', language)}:</strong> ${escapeHtml(textOr(profile.displayName, '')) || none}<br>` +
        `<strong>${t$1('profiles.mappedStates', language)}:</strong> ${stateList || none}${ownerLine}`,
      t$1('titles.tokenProfile', language)
    );
    return true;
  }

  // ─── CREATE / EDIT / DELETE ──────────────────────────────────────────────────

  /**
   * Creates a profile.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{id:string|null, rest:string, isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when created.
   */
  function profileCreate(msg, { id, rest, isGM }) {
    const { profileCreationMode } = getSettings();
    if (!id) return fail(msg, 'errors.profileCreateUsage', 'titles.invalidUsage');
    if (!isValidProfileId(id)) {
      return fail(msg, 'errors.profileIdInvalid', 'titles.invalidValue', { id: escapeHtml(id) });
    }
    if (!isGM && profileCreationMode === 'gm-only') {
      return fail(msg, 'errors.profileGmOnly', 'titles.accessDenied');
    }
    if (!isGM && profileCreationMode === 'gm-approved') {
      return fail(msg, 'errors.profileModeRequiresDraft', 'titles.accessDenied');
    }
    if (getProfile(id)) {
      return fail(msg, 'errors.profileAlreadyExists', 'titles.invalidUsage', {
        id: escapeHtml(id),
      });
    }
    const profile = { displayName: rest || id, states: {} };
    if (!isGM) profile.ownerId = msg.playerid;
    saveProfile(id, profile);
    return succeed(msg, 'confirm.profileCreated', 'titles.profileCreated', { id: escapeHtml(id) });
  }

  /**
   * Maps a state and facing set to a token side in a profile.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{rest:string, id:string|null, isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when stored.
   */
  function profileEditSide(msg, { id, rest, isGM }) {
    const side = parseSideArgs(`${id ?? ''} ${rest}`.trim());
    if (!side) return fail(msg, 'errors.profileEditSideUsage', 'titles.invalidUsage');
    if (!validSide(msg, side)) return false;
    if (!isValidProfileId(side.profileId)) {
      return fail(msg, 'errors.profileIdInvalid', 'titles.invalidValue', {
        id: escapeHtml(side.profileId),
      });
    }
    const profile = requireModifiable(msg, side.profileId, isGM);
    if (!profile) return false;
    setSide(profile, side);
    saveProfile(side.profileId, profile);
    return confirmSide(msg, side.profileId, side);
  }

  /**
   * Renames a profile.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{id:string|null, rest:string, isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when renamed.
   */
  function profileRename(msg, { id, rest, isGM }) {
    if (!id || !rest) return fail(msg, 'errors.profileRenameUsage', 'titles.invalidUsage');
    const profile = requireModifiable(msg, id, isGM);
    if (!profile) return false;
    saveProfile(id, { ...profile, displayName: rest });
    return succeed(msg, 'confirm.profileRenamed', 'titles.profileRenamed', {
      id: escapeHtml(id),
      name: escapeHtml(rest),
    });
  }

  /**
   * Deletes a profile.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{id:string|null, isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when deleted.
   */
  function profileDelete(msg, { id, isGM }) {
    if (!id) return fail(msg, 'errors.profileDeleteUsage', 'titles.invalidUsage');
    if (!requireModifiable(msg, id, isGM)) return false;
    deleteProfile(id);
    return succeed(msg, 'confirm.profileDeleted', 'titles.profileDeleted', { id: escapeHtml(id) });
  }

  // ─── ASSIGN / REMOVE ─────────────────────────────────────────────────────────

  /**
   * Checks whether a player (not a GM) may assign a profile to a token.
   *
   * Players must control the token. In all-users mode they may assign their own
   * profiles and global ones; in gm-only and gm-approved modes only their own.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {object} token Roll20 graphic token object.
   * @param {string} id Profile ID.
   * @returns {boolean} True when allowed.
   */
  function playerMayAssign(msg, token, id) {
    const profile = getProfile(id);
    if (!profile) {
      return fail(msg, 'errors.profileUnknown', 'titles.unknownProfile', { id: escapeHtml(id) });
    }
    if (!playerControlsToken(token, msg.playerid)) {
      return fail(msg, 'errors.profileAssignNoControl', 'titles.accessDenied');
    }
    if (profile.ownerId && profile.ownerId !== msg.playerid) {
      return fail(msg, 'errors.profileAssignNotOwned', 'titles.accessDenied', {
        id: escapeHtml(id),
      });
    }
    if (!profile.ownerId && getSettings().profileCreationMode !== 'all-users') {
      return fail(msg, 'errors.accessDeniedProfileAssign', 'titles.accessDenied');
    }
    return true;
  }

  /**
   * Assigns a profile to the selected token.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{id:string|null, isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when assigned.
   */
  function profileAssign(msg, { id, isGM }) {
    if (!id) return fail(msg, 'errors.profileAssignUsage', 'titles.invalidUsage');
    const token = getSelectedToken(msg);
    if (!token) return false;
    if (!isGM && !playerMayAssign(msg, token, id)) return false;
    if (!assignTokenProfile(token.get('_id'), id)) {
      return fail(msg, 'errors.profileUnknown', 'titles.unknownProfile', { id: escapeHtml(id) });
    }
    return succeed(msg, 'confirm.profileAssigned', 'titles.profileAssigned', {
      id: escapeHtml(id),
      token: getSafeTokenName(token, t$1('names.token', getSettings().language)),
    });
  }

  /**
   * Removes the profile from the selected token.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when removed.
   */
  function profileRemove(msg, { isGM }) {
    const token = getSelectedToken(msg);
    if (!token) return false;
    if (!isGM && !playerControlsToken(token, msg.playerid)) {
      return fail(msg, 'errors.accessDeniedProfileRemove', 'titles.accessDenied');
    }
    removeTokenProfile(token.get('_id'));
    return succeed(msg, 'confirm.profileRemoved', 'titles.profileRemoved', {
      token: getSafeTokenName(token, t$1('names.token', getSettings().language)),
    });
  }

  // ─── DRAFT WORKFLOW (gm-approved) ────────────────────────────────────────────

  /**
   * Tells every GM that a draft is waiting for review.
   *
   * @param {string} profileId Profile ID of the submitted draft.
   * @param {string} submitterName Display name of the submitting player.
   * @returns {void}
   */
  function notifyGmsOfDraft(profileId, submitterName) {
    const { language } = getSettings();
    const body = [
      `<strong>${t$1('profiles.id', language)}:</strong> ${escapeHtml(profileId)}<br>`,
      `<strong>${t$1('profiles.submittedBy', language)}:</strong> ${escapeHtml(submitterName)}<br>`,
      `<em>${t$1('profiles.approveHint', language)}</em>`,
    ].join('');
    whisperGMCard(body, t$1('titles.draftNotification', language));
  }

  /**
   * Checks the mode and the ID of a new draft.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} id Profile ID.
   * @param {boolean} isGM Whether the sender is a GM.
   * @returns {boolean} True when a draft may be stored under this ID.
   */
  function mayDraft(msg, id, isGM) {
    if (!isValidProfileId(id)) {
      return fail(msg, 'errors.profileIdInvalid', 'titles.invalidValue', { id: escapeHtml(id) });
    }
    if (getSettings().profileCreationMode !== 'gm-approved') {
      return fail(msg, 'errors.profileDraftNotGmApproved', 'titles.accessDenied');
    }
    // GMs create profiles directly; they do not need the draft workflow.
    if (isGM) return fail(msg, 'errors.profileGmOnly', 'titles.accessDenied');
    if (getProfile(id)) {
      return fail(msg, 'errors.profileAlreadyExists', 'titles.invalidUsage', {
        id: escapeHtml(id),
      });
    }
    const existing = getDraft(id);
    if (existing && existing.submittedBy !== msg.playerid) {
      return fail(msg, 'errors.profileDraftConflict', 'titles.invalidUsage', {
        id: escapeHtml(id),
      });
    }
    return true;
  }

  /**
   * Submits (or updates) a profile draft for GM review.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{id:string|null, rest:string, isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when stored.
   */
  function profileDraft(msg, { id, rest, isGM }) {
    if (!id) return fail(msg, 'errors.profileDraftUsage', 'titles.invalidUsage');
    if (!mayDraft(msg, id, isGM)) return false;
    const existing = getDraft(id);
    saveDraft(id, {
      ...existing,
      displayName: rest || id,
      states: existing?.states ?? {},
      submittedBy: msg.playerid,
      submittedAt: new Date().toISOString(),
    });
    notifyGmsOfDraft(id, playerName(msg.playerid, msg.who));
    return succeed(msg, 'confirm.profileDraftSubmitted', 'titles.draftSubmitted', {
      id: escapeHtml(id),
    });
  }

  /**
   * Maps a state and facing set to a token side in a draft.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{id:string|null, rest:string, isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when stored.
   */
  function profileDraftSide(msg, { id, rest, isGM }) {
    if (getSettings().profileCreationMode !== 'gm-approved') {
      return fail(msg, 'errors.profileDraftNotGmApproved', 'titles.accessDenied');
    }
    const side = parseSideArgs(`${id ?? ''} ${rest}`.trim());
    if (!side) return fail(msg, 'errors.profileDraftSideUsage', 'titles.invalidUsage');
    if (!validSide(msg, side)) return false;
    const draft = getDraft(side.profileId);
    if (!draft) {
      return fail(msg, 'errors.profileDraftNotFound', 'titles.unknownProfile', {
        id: escapeHtml(side.profileId),
      });
    }
    // Only the submitter or a GM may add sides to a draft.
    if (!isGM && draft.submittedBy !== msg.playerid) {
      return fail(msg, 'errors.profileNotOwned', 'titles.accessDenied', {
        id: escapeHtml(side.profileId),
      });
    }
    setSide(draft, side);
    saveDraft(side.profileId, draft);
    return confirmSide(msg, side.profileId, side);
  }

  /**
   * Lists the drafts waiting for review (GM only).
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when listed.
   */
  function profileReview(msg, { isGM }) {
    if (!isGM) return fail(msg, 'errors.profileReviewGmOnly', 'titles.accessDenied');
    const { language } = getSettings();
    const drafts = listDrafts();
    if (drafts.length === 0) {
      whisperSender(msg, t$1('errors.noDrafts', language), t$1('titles.pendingDrafts', language));
      return true;
    }
    const items = drafts
      .map(
        (d) =>
          `&bull; <strong>${escapeHtml(d.profileId)}</strong> — ${escapeHtml(d.displayName)}` +
          ` <em>(${t$1('profiles.submittedBy', language)}: ${escapeHtml(playerName(d.submittedBy, d.submittedBy))})</em>`
      )
      .join('<br>');
    whisperSender(msg, items, t$1('titles.pendingDrafts', language));
    return true;
  }

  /**
   * Approves a draft (GM only).
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{id:string|null, isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when approved.
   */
  function profileApprove(msg, { id, isGM }) {
    if (!isGM) return fail(msg, 'errors.profileApproveGmOnly', 'titles.accessDenied');
    if (!id) return fail(msg, 'errors.profileDraftUsage', 'titles.invalidUsage');
    if (getProfile(id)) {
      return fail(msg, 'errors.profileApproveConflict', 'titles.invalidUsage', {
        id: escapeHtml(id),
      });
    }
    if (!approveDraft(id)) {
      return fail(msg, 'errors.profileDraftNotFound', 'titles.unknownProfile', {
        id: escapeHtml(id),
      });
    }
    return succeed(msg, 'confirm.profileDraftApproved', 'titles.draftApproved', {
      id: escapeHtml(id),
    });
  }

  /**
   * Rejects a draft (GM only).
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{id:string|null, isGM:boolean}} args Parsed arguments.
   * @returns {boolean} True when rejected.
   */
  function profileReject(msg, { id, isGM }) {
    if (!isGM) return fail(msg, 'errors.profileRejectGmOnly', 'titles.accessDenied');
    if (!id) return fail(msg, 'errors.profileDraftUsage', 'titles.invalidUsage');
    if (!getDraft(id)) {
      return fail(msg, 'errors.profileDraftNotFound', 'titles.unknownProfile', {
        id: escapeHtml(id),
      });
    }
    deleteDraft(id);
    return succeed(msg, 'confirm.profileDraftRejected', 'titles.draftRejected', {
      id: escapeHtml(id),
    });
  }

  const PROFILE_COMMANDS = new Map([
    ['list', profileList],
    ['show', profileShow],
    ['create', profileCreate],
    ['edit-side', profileEditSide],
    ['rename', profileRename],
    ['delete', profileDelete],
    ['assign', profileAssign],
    ['remove', profileRemove],
    ['draft', profileDraft],
    ['draft-side', profileDraftSide],
    ['review', profileReview],
    ['approve', profileApprove],
    ['reject', profileReject],
  ]);

  /**
   * Handles !adam --profile <subcommand> [...].
   *
   * Permission model per subcommand:
   *
   *  list / show                → all players
   *  assign / remove            → all players (mode-gated for personal profiles)
   *  create / edit-side / rename / delete → mode-gated
   *  draft / draft-side         → players (gm-approved mode only)
   *  review / approve / reject  → GM only
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} content Command content string.
   * @param {boolean} isGM Whether the sender is the GM.
   * @returns {boolean} True when the subcommand succeeded.
   */
  function handleProfile(msg, content, isGM) {
    const args = parseProfileArgs(content);
    if (!args) return fail(msg, 'errors.profileUsage', 'titles.invalidUsage');
    const handler = PROFILE_COMMANDS.get(args.sub);
    if (!handler) {
      return fail(msg, 'errors.profileUnknownSub', 'titles.invalidUsage', {
        sub: escapeHtml(args.sub),
      });
    }
    return handler(msg, { ...args, isGM });
  }

  // ─── MOVE ────────────────────────────────────────────────────────────────────

  /**
   * Handles !adam --move <direction>.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} content Command content string.
   * @returns {boolean} True when the command succeeded.
   */
  function handleMove(msg, content) {
    const { language } = getSettings();
    const result = parseFreeStringFlag(content, FLAG_MOVE);
    if (!result.found || !result.value) {
      whisperSenderError(
        msg,
        t$1('errors.missingDirection', language),
        t$1('titles.missingDirection', language)
      );
      return false;
    }

    const direction = normalizeDirection(result.value);
    if (!direction) {
      whisperSenderError(
        msg,
        t$1('errors.invalidDirection', language, { value: escapeHtml(result.value) }),
        t$1('titles.invalidDirection', language)
      );
      return false;
    }

    const token = getSelectedToken(msg);
    if (!token) return false;

    const { moved, moveHistory } = moveToken(token, direction);
    if (!moved) {
      whisperSenderError(
        msg,
        t$1('errors.moveFailed', language),
        t$1('titles.moveError', language)
      );
      return false;
    }

    whisperMovementEasterEgg(msg, moveHistory);
    return true;
  }

  // ─── FACE ────────────────────────────────────────────────────────────────────

  /**
   * Handles !adam --face <direction>.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} content Command content string.
   * @returns {boolean} True when the command succeeded.
   */
  function handleFace(msg, content) {
    const { language } = getSettings();
    const result = parseFreeStringFlag(content, FLAG_FACE);
    if (!result.found || !result.value) {
      whisperSenderError(
        msg,
        t$1('errors.missingDirection', language),
        t$1('titles.missingDirection', language)
      );
      return false;
    }

    const direction = normalizeDirection(result.value);
    if (!direction) {
      whisperSenderError(
        msg,
        t$1('errors.invalidDirection', language, { value: escapeHtml(result.value) }),
        t$1('titles.invalidDirection', language)
      );
      return false;
    }

    const token = getSelectedToken(msg);
    if (!token) return false;

    faceToken(token, direction);

    const tokenName = getSafeTokenName(token, t$1('names.token', getSettings().language));
    whisperSender(
      msg,
      t$1('confirm.facing', language, { token: tokenName, direction: direction.toUpperCase() })
    );
    return true;
  }

  // ─── STATE ───────────────────────────────────────────────────────────────────

  /**
   * Handles !adam --state <state>.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} content Command content string.
   * @returns {boolean} True when the command succeeded.
   */
  function handleState(msg, content) {
    const { language } = getSettings();
    const result = parseFreeStringFlag(content, FLAG_STATE);
    if (!result.found || !result.value) {
      whisperSenderError(
        msg,
        t$1('errors.missingState', language, { states: ALLOWED_STATES.join(', ') }),
        t$1('titles.missingState', language)
      );
      return false;
    }

    const normalized = result.value.trim().toLowerCase();
    if (!ALLOWED_STATES.includes(normalized)) {
      whisperSenderError(
        msg,
        t$1('errors.invalidState', language, {
          value: escapeHtml(result.value),
          states: ALLOWED_STATES.join(', '),
        }),
        t$1('titles.invalidState', language)
      );
      return false;
    }

    const token = getSelectedToken(msg);
    if (!token) return false;

    const tokenId = token.get('_id');
    const updateResult = updateTokenState(tokenId, token, normalized);
    const tokenName = getSafeTokenName(token, t$1('names.token', getSettings().language));

    whisperSender(msg, t$1('confirm.stateSet', language, { token: tokenName, state: normalized }));
    whisperStateEasterEgg(msg, normalized, updateResult);
    return true;
  }

  // ─── ACTION ──────────────────────────────────────────────────────────────────

  /**
   * Handles !adam --action <action>.
   * Actions are aliases to states, resolved through ACTION_STATE_MAP.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} content Command content string.
   * @returns {boolean} True when the command succeeded.
   */
  function handleAction(msg, content) {
    const { language } = getSettings();
    const result = parseFreeStringFlag(content, FLAG_ACTION);
    if (!result.found || !result.value) {
      whisperSenderError(
        msg,
        t$1('errors.missingAction', language),
        t$1('titles.missingAction', language)
      );
      return false;
    }

    const normalized = result.value.trim().toLowerCase();
    const mappedState = Object.hasOwn(ACTION_STATE_MAP, normalized)
      ? ACTION_STATE_MAP[normalized]
      : null;

    if (!mappedState) {
      whisperSenderError(
        msg,
        t$1('errors.invalidAction', language, {
          value: escapeHtml(result.value),
          actions: Object.keys(ACTION_STATE_MAP).join(', '),
        }),
        t$1('titles.invalidAction', language)
      );
      return false;
    }

    const token = getSelectedToken(msg);
    if (!token) return false;

    const tokenId = token.get('_id');
    const updateResult = updateTokenState(tokenId, token, mappedState);
    const tokenName = getSafeTokenName(token, t$1('names.token', getSettings().language));

    whisperSender(
      msg,
      t$1('confirm.actionSet', language, {
        token: tokenName,
        action: normalized,
        state: mappedState,
      })
    );
    whisperStateEasterEgg(msg, mappedState, updateResult);
    return true;
  }

  // ─── MENU ────────────────────────────────────────────────────────────────────

  /**
   * Handles !adam --menu.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {boolean} True when the command succeeded.
   */
  function handleMenu(msg) {
    const token = getSelectedToken(msg);
    if (!token) return false;
    showTokenMenu(msg, token);
    return true;
  }

  // ─── MACRO INSTALL ───────────────────────────────────────────────────────────

  /**
   * Creates a shared ADAM-Menu macro visible to all players.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {boolean} isGM Whether the sender is a GM.
   * @returns {boolean} True when the macro was created.
   */
  function handleInstallMacro(msg, isGM) {
    const { language } = getSettings();
    if (!isGM) {
      whisperSenderError(
        msg,
        t$1('errors.accessDeniedMacro', language),
        t$1('titles.accessDenied', language)
      );
      return false;
    }
    const macroName = 'ADAM-Menu';
    const existing = findObjs({ type: 'macro', name: macroName });
    if (existing.length > 0) {
      whisperSenderError(
        msg,
        t$1('errors.macroExists', language, { name: macroName }),
        t$1('titles.macroExists', language)
      );
      return false;
    }
    createObj('macro', {
      name: macroName,
      action: '!adam --menu',
      playerid: msg.playerid,
      isvisibleto: 'all',
    });
    whisperGMSuccess(
      t$1('confirm.macroInstalled', language, { name: macroName }),
      t$1('titles.macroInstalled', language)
    );
    return true;
  }

  // ─── ADAM ROUTER ─────────────────────────────────────────────────────────────

  /**
   * Handles !adam --version: the version card, or now and then (with humour on)
   * the SIMON easter egg instead.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {boolean} True.
   */
  function handleVersion(msg) {
    if (Math.random() < VERSION_EASTER_EGG_CHANCE && getSettings().humour) {
      whisperSender(msg, t$1('easter.versionEgg', 'en-US', { version: ADAM_VERSION }), '', 'en-US');
    } else {
      showVersion(msg);
    }
    return true;
  }

  /**
   * Handles !adam --reset-settings (GM only).
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} content Command content.
   * @param {boolean} isGM Whether the sender is a GM.
   * @returns {boolean} True when the settings were reset.
   */
  function handleResetSettings(msg, content, isGM) {
    if (!isGM) {
      const { language } = getSettings();
      whisperSenderError(
        msg,
        t$1('errors.accessDeniedReset', language),
        t$1('titles.accessDenied', language)
      );
      return false;
    }
    resetAndConfirm(msg);
    return true;
  }

  /**
   * The !adam flags, in the order they are checked: the first one found in the
   * command wins. Each handler gets (msg, content, isGM).
   */
  const ROUTES = [
    [FLAG_HELP, (msg, content, isGM) => showHelp(msg, isGM)],
    [FLAG_VERSION, handleVersion],
    [FLAG_CREDITS, (msg) => showCredits(msg)],
    [FLAG_INSTALL_MACRO, (msg, content, isGM) => handleInstallMacro(msg, isGM)],
    [FLAG_SHOW_SETTINGS, (msg, content, isGM) => showSettingsCard(msg, isGM)],
    [
      { test: (content) => FLAG_CONFIG.test(content) && !isConfigChange(content) },
      (msg, content, isGM) => showSettingsCard(msg, isGM),
    ],
    [FLAG_RESET_SETTINGS, handleResetSettings],
    [FLAG_MOVE, handleMove],
    [FLAG_FACE, handleFace],
    [FLAG_STATE, handleState],
    [FLAG_ACTION, handleAction],
    [FLAG_MENU, (msg) => handleMenu(msg)],
    [FLAG_CONFIG, handleConfig],
    [FLAG_PROFILE, handleProfile],
  ];

  /**
   * Main command handler for !adam.
   * Routes to the appropriate subcommand handler based on flags.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function handleAdam(msg) {
    if (msg.type !== 'api' || !CMD_ADAM.test(msg.content)) return;

    const content = msg.content;
    const route = ROUTES.find(([flag]) => flag.test(content));
    if (route) {
      route[1](msg, content, playerIsGM(msg.playerid));
      return;
    }

    const { language } = getSettings();
    whisperSenderError(
      msg,
      t$1('errors.unknownCommand', language),
      t$1('titles.unknownCommand', language)
    );
  }

  // ─── SIMON ALIAS ─────────────────────────────────────────────────────────────

  const SIMON_COMMANDS = new Map([
    ['move', handleMove],
    ['state', handleState],
    ['action', handleAction],
    ['face', handleFace],
  ]);

  /**
   * Splits "!simon says <command> <value...>" into its words.
   * Returns null when the second word is not "says" or nothing follows it.
   *
   * @param {string} content Message content.
   * @returns {string[]|null} The words after "says", or null.
   */
  function parseSimonSays(content) {
    const words = content.trim().split(/\s+/);
    if (words.length < 3 || words[1].toLowerCase() !== 'says') return null;
    return words.slice(2);
  }

  /**
   * Handles !simon commands.
   * - !simon says <command> → executes the equivalent !adam command, then whispers the easter egg.
   * - !simon <anything without "says"> → whispers "Simon says what?"
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function handleSimon(msg) {
    if (msg.type !== 'api' || !CMD_SIMON.test(msg.content)) return;

    const words = parseSimonSays(msg.content);
    if (!words) {
      whisperSimonNoSays(msg);
      return;
    }

    const rest = words.join(' ');
    const handler = words.length > 1 ? SIMON_COMMANDS.get(words[0].toLowerCase()) : undefined;
    if (!handler) {
      const { language } = getSettings();
      whisperSenderError(
        msg,
        t$1('errors.simonUnknown', language, { command: escapeHtml(rest) }),
        t$1('titles.unknownCommand', language)
      );
      return;
    }

    // Synthesize an equivalent !adam content string and route through the same handler.
    const fakeContent = `!adam --${rest}`;
    // Only a command that worked earns the easter egg.
    if (handler({ ...msg, content: fakeContent }, fakeContent)) {
      whisperSimonResponse(msg);
    }
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern for
  // every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

  /**
   * Returns a button that opens the Help handout, or runs `--help` when the
   * handout is missing.
   *
   * @param {string} lang Locale code.
   * @returns {object} Button for buildButtonGrid.
   */
  function helpButton(lang) {
    return button(t$1('buttons.help', lang), helpHandoutUrl() || `${COMMAND} --help`);
  }

  /**
   * Builds the ready card's body.
   *
   * @returns {string} HTML.
   */
  function buildReadyBody() {
    const lang = getSettings().language;
    return [
      `<div>${t$1('ready.body', lang, { version: ADAM_VERSION })}</div>`,
      buildButtonGrid(
        [
          button(t$1('buttons.menu', lang), `${COMMAND} --menu`, { primary: true }),
          helpButton(lang),
          button(t$1('buttons.settings', lang), `${COMMAND} --config`),
          button(t$1('buttons.hideReady', lang), `${COMMAND} --config show-ready-message off`),
        ],
        2
      ),
    ].join('');
  }

  /**
   * Builds the welcome card's body (first install only).
   *
   * @returns {string} HTML.
   */
  function buildWelcomeBody() {
    const lang = getSettings().language;
    return [
      `<div>${t$1('welcome.body', lang, { version: ADAM_VERSION })}</div>`,
      buildButtonGrid(
        [
          button(t$1('buttons.menu', lang), `${COMMAND} --menu`, { primary: true }),
          button(t$1('buttons.installMacro', lang), `${COMMAND} --install-macro`, {
            primary: true,
          }),
          helpButton(lang),
          button(t$1('buttons.settings', lang), `${COMMAND} --config`),
        ],
        2
      ),
      buildNote(t$1('ready.hint', lang, { setting: t$1('settings.showReadyMessage.label', lang) })),
    ].join('');
  }

  /**
   * Whispers the GM the welcome card on first install, or the ready card when
   * the setting is on. Call once from the ready handler, after the Help
   * handout is made (so the Help button can open it).
   *
   * @returns {'welcome'|'ready'|''} Which card was sent.
   */
  function sendStartMessage() {
    const notices = state.ADAM.notices;
    const lang = getSettings().language;
    if (!notices.installed) {
      notices.installed = true;
      whisperGMCard(buildWelcomeBody(), t$1('titles.welcome', lang));
      return 'welcome';
    }
    if (getSettings().showReadyMessage) {
      whisperGMCard(buildReadyBody(), t$1('titles.scriptReady', lang));
      return 'ready';
    }
    return '';
  }

  /**
   * Boots A.D.A.M. when Roll20 signals API readiness: sets up state, applies
   * the One-Click options, rebuilds the Help handout, logs the version,
   * registers the chat handlers and sends the welcome or ready card.
   *
   * @returns {void}
   */
  on('ready', () => {
    initializeState();
    applyGlobalConfig();
    updateHelpHandout();
    log(`-=> ${SCRIPT_NAME} v${ADAM_VERSION} [Updated: ${ADAM_LAST_UPDATED}] <=-`);
    on('chat:message', handleAdam);
    on('chat:message', handleSimon);
    sendStartMessage();
  });
})();
