/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: ADAM
 * Script: ADAM.js
 * Version: 1.0.0
 * Built: 2026-12-11T00:16:09.684Z
 */
const ADAMMod = (() => {
  'use strict';

  const SCRIPT_NAME = 'ADAM';
  const ADAM_VERSION = '1.0.0';
  const ADAM_LAST_UPDATED = '2026-12-11T00:16:09.684Z';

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
      displayName: p.displayName || id,
      ownerId: p.ownerId ?? null,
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
      displayName: d.displayName || profileId,
      submittedBy: d.submittedBy ?? '?',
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
      accessDeniedConfig: 'Slegs die SL kan die konfigurasie verander.',
      accessDeniedProfileAssign: 'Slegs die SL kan profiele toewys.',
      accessDeniedProfileRemove: 'Slegs die SL kan profiele verwyder.',
      accessDeniedMacro: 'Slegs die SL kan makro’s installeer.',
      accessDeniedReset: 'Slegs die SL kan die instellings terugstel.',
      unknownCommand:
        "Onbekende opdrag. Probeer <code>!adam --help</code> vir 'n lys van beskikbare opdragte.",
      moveFailed: 'Beweging het misluk.',
      gridSizeInvalid: "Roostergrootte moet 'n heelgetal tussen 10 en 1000 (pixels) wees.",
      moveDistanceInvalid: "Skuifafstand moet 'n heelgetal tussen 1 en 20 (blokke) wees.",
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
      profileGmOnly: 'Slegs die SL kan profiele skep.',
      profileEditGmOnly: 'Slegs die SL kan hierdie profiel wysig.',
      profileDeleteGmOnly: 'Slegs die SL kan hierdie profiel uitvee.',
      profileGlobalReadOnly:
        "Profiel <strong>{id}</strong> is 'n globale profiel en kan slegs deur die SL gewysig word.",
      profileNotOwned:
        'Profiel <strong>{id}</strong> behoort nie aan jou nie en jy kan dit nie wysig nie.',
      profileModeRequiresDraft:
        "Om profiele te skep, is SL-goedkeuring in hierdie speletjie nodig. Gebruik <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> om 'n konsep in te dien.",
      profileAssignNoControl: 'Jy kan persoonlike profiele net aan tokens toewys wat jy beheer.',
      profileAssignNotOwned:
        "Jy kan net jou eie profiele aan tokens toewys wat jy beheer. Profiel <strong>{id}</strong> behoort aan 'n ander speler.",
      profileCreationModeInvalid:
        'Ongeldige profielskeppingsmodus. Geldig: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Slegs die SL kan hangende konsepte hersien.',
      profileApproveGmOnly: 'Slegs die SL kan profielkonsepte goedkeur.',
      profileRejectGmOnly: 'Slegs die SL kan profielkonsepte afkeur.',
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
        'Konsep vir profiel <strong>{id}</strong> is vir SL-goedkeuring ingedien.',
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
      gridSizeDesc: '{size}px per blok',
      moveDistance: 'Skuifafstand',
      moveDistanceDesc: '{squares} blok(ke) — {pixels}px per skuif',
      autoFace: 'Draai outomaties by beweging',
      humour: 'Humor (paaseiers)',
      language: 'Taal',
      profileCreationMode: 'Profielskeppingsmodus',
      on: 'Aan',
      off: 'Af',
      showReadyMessage: {
        label: 'Wys die gereed-boodskap by laai',
        desc: "Fluister die SL 'n kort kaart met Kieslys-, Hulp- en Instellings-knoppies elke keer as die API-sandput begin.",
      },
      moreInHelp: 'Die Hulp-handout lys elke opdrag en instelling.',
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
        rage: 'Woede',
        spellcasting: 'Towerspreuk',
        help: 'Hulp',
      },
    },
    info: {
      subtitle: 'Geanimeerde rigting en beweging',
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
      helpHandout: 'Maak die Hulp-handout oop',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> is gereed.',
      hint: 'Skakel "{setting}" in Instellings aan om elke keer as die API-sandput begin \'n kort gereed-kaart te sien.',
    },
    welcome: {
      body: "<strong>A.D.A.M. {version}</strong> is gereed. Kies 'n token en maak die kieslys oop om dit te skuif, te draai en te animeer, of installeer die ADAM-Menu-makro vir jou spelers.",
    },
    handout: {
      intro:
        'A.D.A.M. skuif, draai en animeer tokens met kletsopdragte, die beheerpaneel-kieslys of knoppies in jou eie joernaalinskrywings.',
      commands: {
        heading: 'Opdragte',
        note: 'Opdragte en hul beskrywings is in elke taal in Engels.',
        colCommand: 'Opdrag',
        colDescription: 'Wat dit doen',
      },
      settings: {
        heading: 'Instellings',
        body: 'Slegs die SL kan instellings verander. Die meeste kan ook in die Mod se One-Click-opsies gestel word.',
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
      welcome: 'Benvingut a A.D.A.M.',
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
      showReadyMessageInvalid: 'El valor del missatge de preparat ha de ser on o off.',
      simonUnknown:
        'Simon no sap com fer això: <em>{command}</em><br><br>Prova: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> ara mira cap a <strong>{direction}</strong>.',
      stateSet: "L'estat de <strong>{token}</strong> s'ha establert a <strong>{state}</strong>.",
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
        label: 'Mostra el missatge de preparat en carregar',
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
        rage: 'Ràbia',
        spellcasting: 'Llançar conjur',
        help: 'Ajuda',
      },
    },
    info: {
      subtitle: 'Direcció i moviment animats',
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
        note: 'Les ordres i les seves descripcions són en anglès en tots els idiomes.',
        colCommand: 'Ordre',
        colDescription: 'Què fa',
      },
      settings: {
        heading: 'Configuració',
        body: "Només el DJ pot canviar la configuració. La majoria d'opcions també es poden definir a les opcions One-Click del Mod.",
        colSetting: 'Opció',
        colCommand: 'Ordre',
        colDefault: 'Per defecte',
      },
      languages: {
        heading: 'Idiomes',
        body: "Tria l'idioma amb !adam --config language <codi>.",
        switch: 'Fes clic en un codi per canviar a aquella llengua.',
        colCode: 'Codi',
        colName: 'Idioma',
        colNative: 'Nom original',
      },
    },
  };

  const TRANSLATION$l = {
    titles: {
      error: '錯誤',
      noTokenSelected: '未選取標記',
      tokenError: '標記錯誤',
      missingDirection: '缺少方向',
      invalidDirection: '無效的方向',
      missingState: '缺少狀態',
      invalidState: '無效的狀態',
      missingAction: '缺少動作',
      invalidAction: '無效的動作',
      accessDenied: '拒絕存取',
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
      profiles: '已設定的設定檔',
      tokenProfile: '標記設定檔',
      success: '成功',
      langSet: '已設定語言',
      langInvalid: '無效的語言',
      profileCreated: '已建立設定檔',
      profileUpdated: '已更新設定檔',
      profileDeleted: '已刪除設定檔',
      profileRenamed: '已重新命名設定檔',
      draftSubmitted: '已提交草稿',
      draftApproved: '已核准草稿',
      draftRejected: '已拒絕草稿',
      pendingDrafts: '待審核的設定檔草稿',
      profileCreationMode: '設定檔建立模式',
      draftNotification: '設定檔草稿待審核',
      welcome: '歡迎使用 A.D.A.M.',
    },
    errors: {
      noTokenSelected: '未選取標記。請先選取一個標記，再點選方向按鈕。',
      noTokenSelectedStill: '還是沒有選取標記。',
      noTokenSelectedPersistent: '真佩服你的毅力。請先選取一個標記。',
      tokenNotFound: '找不到所選的標記。',
      missingDirection:
        '請提供方向。範例：<code>!adam --move n</code><br><em>方向：n、ne、e、se、s、sw、w、nw</em>',
      invalidDirection:
        '未知的方向：<strong>{value}</strong><br><br>有效值：n、ne、e、se、s、sw、w、nw（或完整名稱，例如 north、northeast）',
      missingState: '請提供狀態。<br>有效值：{states}',
      invalidState: '未知的狀態：<strong>{value}</strong><br><br>有效值：{states}',
      missingAction: '請提供動作。範例：help、spellcast、rage、dash、sneak、idle、combat',
      invalidAction: '未知的動作：<strong>{value}</strong><br><br>已知的動作：{actions}',
      accessDeniedConfig: '只有 GM 可以變更設定。',
      accessDeniedProfileAssign: '只有 GM 可以指派設定檔。',
      accessDeniedProfileRemove: '只有 GM 可以移除設定檔。',
      accessDeniedMacro: '只有 GM 可以安裝巨集。',
      accessDeniedReset: '只有 GM 可以重設設定。',
      unknownCommand: '未知的指令。請輸入 <code>!adam --help</code> 查看可用指令的清單。',
      moveFailed: '移動失敗。',
      gridSizeInvalid: '網格大小必須是 10 到 1000 之間的整數（像素）。',
      moveDistanceInvalid: '移動距離必須是 1 到 20 之間的整數（格）。',
      autoFaceInvalid: '自動轉向的值必須是：on 或 off。',
      humourInvalid: '幽默的值必須是：on 或 off。',
      langInvalid: '無效的語系。支援：{locales}',
      profileUsage:
        '用法：<code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: '用法：<code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        '設定檔 <strong>{id}</strong> 不存在。請使用 <code>!adam --profile list</code> 查看可用的設定檔。',
      profileUnknownSub:
        '未知的設定檔子指令：<strong>{sub}</strong><br><br>有效值：list、show、create、edit-side、rename、delete、assign、remove、draft、draft-side、review、approve、reject',
      profileIdInvalid:
        '無效的設定檔 ID：<strong>{id}</strong>。只能使用字母、數字、連字號和底線（最多 50 個字元）。',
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
      profileGlobalReadOnly: '設定檔 <strong>{id}</strong> 是全域設定檔，只有 GM 可以修改。',
      profileNotOwned: '你不是設定檔 <strong>{id}</strong> 的擁有者，因此無法修改。',
      profileModeRequiresDraft:
        '在此遊戲中，建立設定檔需要 GM 核准。請使用 <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> 提交草稿。',
      profileAssignNoControl: '你只能將個人設定檔指派給你控制的標記。',
      profileAssignNotOwned:
        '你只能將自己的設定檔指派給你控制的標記。設定檔 <strong>{id}</strong> 屬於其他玩家。',
      profileCreationModeInvalid: '無效的設定檔建立模式。有效值：gm-only、gm-approved、all-users。',
      profileReviewGmOnly: '只有 GM 可以審核待審核的草稿。',
      profileApproveGmOnly: '只有 GM 可以核准設定檔草稿。',
      profileRejectGmOnly: '只有 GM 可以拒絕設定檔草稿。',
      invalidAnimSet: '動畫組必須是：north 或 south。',
      invalidSideNumber: '面編號必須是正整數（1 或以上）。',
      noDrafts: '沒有待審核的設定檔草稿。',
      profileDraftConflict: '<strong>{id}</strong> 已有一份待審核的草稿，且屬於其他玩家。',
      profileDraftNotGmApproved: '只有在設定檔建立模式為 <code>gm-approved</code> 時才能提交草稿。',
      profileApproveConflict:
        '已有名為 <strong>{id}</strong> 的啟用中設定檔。請先將其刪除，再核准此草稿。',
      macroExists: '名為「<strong>{name}</strong>」的巨集已存在。',
      showReadyMessageInvalid: '顯示就緒訊息的值必須是：on 或 off。',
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
      profileDraftRejected: '設定檔草稿 <strong>{id}</strong> 已被拒絕。',
      macroInstalled: '已建立全域巨集「<strong>{name}</strong>」，所有玩家都看得到。',
      configUpdated: '設定已更新。',
      settingsReset: '<strong>設定已重設為原廠預設值。</strong>',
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
      none: '尚未設定任何動畫標記設定檔。',
      noProfile: '所選的標記沒有指派設定檔。',
      id: '設定檔 ID',
      displayName: '顯示名稱',
      mappedStates: '已對應的狀態',
      noneValue: '（無）',
      personal: '個人',
      owner: '擁有者',
      submittedBy: '提交者',
      approveHint: '使用 !adam --profile approve &lt;id&gt; 核准，或使用 reject &lt;id&gt; 拒絕。',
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
        dash: '衝刺',
        sneak: '潛行',
        rage: '狂暴',
        spellcasting: '施法',
        help: '協助',
      },
    },
    info: {
      subtitle: '方向與移動動畫',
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
      body: '<strong>A.D.A.M. {version}</strong> 已就緒。選取一個標記並打開選單，即可移動、轉向及播放動畫，或為玩家安裝 ADAM-Menu 巨集。',
    },
    handout: {
      intro:
        'A.D.A.M. 透過聊天指令、控制面板選單，或你自己日誌條目中的按鈕，來移動、轉向標記並播放動畫。',
      commands: {
        heading: '指令',
        note: '在所有語言中，指令及其說明都以英文顯示。',
        colCommand: '指令',
        colDescription: '功能',
      },
      settings: {
        heading: '設定',
        body: '只有 GM 可以變更設定。大多數設定也可以在模組的一鍵安裝選項中設定。',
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
  };

  const TRANSLATION$k = {
    titles: {
      error: 'Chyba',
      noTokenSelected: 'Není vybrán žádný token',
      tokenError: 'Chyba tokenu',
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
      configuration: 'Konfigurace',
      settingsReset: 'Nastavení obnoveno',
      scriptReady: 'Mod připraven',
      versionInfo: 'Informace o verzi',
      creditsTitle: 'Autoři',
      adamsMenu: 'A.D.A.M. Ovládací panel',
      adamsHelp: 'A.D.A.M. Nápověda',
      adamsSettings: 'A.D.A.M. Nastavení',
      profiles: 'Nastavené profily',
      tokenProfile: 'Profil tokenu',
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
        'Není vybrán žádný token. Nejprve prosím vyberte token a poté klikněte na tlačítko směru.',
      noTokenSelectedStill: 'Stále není vybrán žádný token.',
      noTokenSelectedPersistent: 'Obdivuji vaši vytrvalost. Nejprve vyberte token.',
      tokenNotFound: 'Vybraný token nebyl nalezen.',
      missingDirection:
        'Zadejte prosím směr. Příklad: <code>!adam --move n</code><br><em>Směry: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Neznámý směr: <strong>{value}</strong><br><br>Platné: n, ne, e, se, s, sw, w, nw (nebo celé názvy, např. north, northeast)',
      missingState: 'Zadejte prosím stav.<br>Platné: {states}',
      invalidState: 'Neznámý stav: <strong>{value}</strong><br><br>Platné: {states}',
      missingAction:
        'Zadejte prosím akci. Příklady: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: 'Neznámá akce: <strong>{value}</strong><br><br>Známé akce: {actions}',
      accessDeniedConfig: 'Konfiguraci může měnit pouze PJ.',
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
      profileAssignNoControl: 'Osobní profily můžete přiřadit pouze tokenům, které ovládáte.',
      profileAssignNotOwned:
        'Své vlastní profily můžete přiřadit pouze tokenům, které ovládáte. Profil <strong>{id}</strong> patří jinému hráči.',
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
        'Simon neví, jak udělat: <em>{command}</em><br><br>Zkuste: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> je nyní natočen směrem <strong>{direction}</strong>.',
      stateSet: 'Stav tokenu <strong>{token}</strong> nastaven na <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> akce: <strong>{action}</strong> → stav: <strong>{state}</strong>.',
      profileAssigned: 'Profil <strong>{id}</strong> přiřazen tokenu <strong>{token}</strong>.',
      profileRemoved: 'Profil odebrán z tokenu <strong>{token}</strong>.',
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
      moveDistanceDesc: '{squares} políček — {pixels}px na pohyb',
      autoFace: 'Automatické natočení při pohybu',
      humour: 'Humor (velikonoční vajíčka)',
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
      none: 'Nejsou nastaveny žádné profily animovaných tokenů.',
      noProfile: 'Vybraný token nemá přiřazen žádný profil.',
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
      title: 'A.D.A.M. Ovládací panel',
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
        idle: 'Nečinnost',
        combat: 'Boj',
        walk: 'Chůze',
        dash: 'Sprint',
        sneak: 'Plížení',
        rage: 'Zuřivost',
        spellcasting: 'Sesílání kouzel',
        help: 'Pomoc',
      },
    },
    info: {
      subtitle: 'Animovaný směr a pohyb',
      versionLabel: 'Verze',
      updatedLabel: 'Aktualizováno',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Pohání SIMON.<br>Rozhodně se nejmenuje Simon.',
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
      body: '<strong>A.D.A.M. {version}</strong> je připraven. Vyberte token a otevřete nabídku, abyste jím mohli pohybovat, natáčet jej a animovat, nebo nainstalujte svým hráčům makro ADAM-Menu.',
    },
    handout: {
      intro:
        'A.D.A.M. pohybuje tokeny, natáčí je a animuje pomocí příkazů v chatu, nabídky ovládacího panelu nebo tlačítek ve vašich vlastních položkách deníku.',
      commands: {
        heading: 'Příkazy',
        note: 'Příkazy a jejich popisy jsou ve všech jazycích anglicky.',
        colCommand: 'Příkaz',
        colDescription: 'Co dělá',
      },
      settings: {
        heading: 'Nastavení',
        body: 'Nastavení může měnit pouze PJ. Většinu lze nastavit i v možnostech One-Click daného Modu.',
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
        colNative: 'Původní název',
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
      accessDeniedConfig: 'Kun SL kan ændre konfigurationen.',
      accessDeniedProfileAssign: 'Kun SL kan tildele profiler.',
      accessDeniedProfileRemove: 'Kun SL kan fjerne profiler.',
      accessDeniedMacro: 'Kun SL kan installere makroer.',
      accessDeniedReset: 'Kun SL kan nulstille indstillingerne.',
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
      profileGmOnly: 'Kun SL kan oprette profiler.',
      profileEditGmOnly: 'Kun SL kan ændre denne profil.',
      profileDeleteGmOnly: 'Kun SL kan slette denne profil.',
      profileGlobalReadOnly:
        'Profilen <strong>{id}</strong> er en global profil og kan kun ændres af SL.',
      profileNotOwned: 'Du ejer ikke profilen <strong>{id}</strong> og kan ikke ændre den.',
      profileModeRequiresDraft:
        'I dette spil kræver oprettelse af profiler SL’s godkendelse. Brug <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> til at indsende et udkast.',
      profileAssignNoControl: 'Du kan kun tildele personlige profiler til tokens, du styrer.',
      profileAssignNotOwned:
        'Du kan kun tildele dine egne profiler til tokens, du styrer. Profilen <strong>{id}</strong> tilhører en anden spiller.',
      profileCreationModeInvalid:
        'Ugyldig tilstand for profiloprettelse. Gyldige: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Kun SL kan gennemgå afventende udkast.',
      profileApproveGmOnly: 'Kun SL kan godkende profiludkast.',
      profileRejectGmOnly: 'Kun SL kan afvise profiludkast.',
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
        'Simon ved ikke, hvordan man: <em>{command}</em><br><br>Prøv: <code>!simon says move n</code>',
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
        'Udkast til profilen <strong>{id}</strong> er sendt til SL’s godkendelse.',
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
        desc: 'Hvisk et kort kort med knapperne Menu, Hjælp og Indstillinger til SL, hver gang API-sandkassen starter.',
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
      facing: 'Vender mod',
      state: 'Tilstand',
      stateLabel: 'Tilstand',
      facingLabel: 'Vender mod',
      profileLabel: 'Profil',
      noProfile: 'Ingen profil',
      help: 'Hjælp',
      config: 'Indstillinger',
      states: {
        idle: 'Hvile',
        combat: 'Kamp',
        walk: 'Gå',
        dash: 'Spurt',
        sneak: 'Snig',
        rage: 'Raseri',
        spellcasting: 'Besværgelse',
        help: 'Hjælp',
      },
    },
    info: {
      subtitle: 'Animeret retning og bevægelse',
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
      hint: 'Slå "{setting}" til under Indstillinger for at se et kort klar-kort, hver gang API-sandkassen starter.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> er klar. Vælg et token, og åbn menuen for at flytte, vende og animere det, eller installer makroen ADAM-Menu til dine spillere.',
    },
    handout: {
      intro:
        'A.D.A.M. flytter, vender og animerer tokens med chatkommandoer, kontrolpanelets menu eller knapper i dine egne journalposter.',
      commands: {
        heading: 'Kommandoer',
        note: 'Kommandoer og deres beskrivelser er på engelsk på alle sprog.',
        colCommand: 'Kommando',
        colDescription: 'Hvad den gør',
      },
      settings: {
        heading: 'Indstillinger',
        body: 'Kun SL kan ændre indstillinger. De fleste kan også sættes i Mod’ens One-Click-indstillinger.',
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
      profileRemoved: 'Profiel verwijderd',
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
      accessDeniedConfig: 'Alleen de SL kan de configuratie wijzigen.',
      accessDeniedProfileAssign: 'Alleen de SL kan profielen toewijzen.',
      accessDeniedProfileRemove: 'Alleen de SL kan profielen verwijderen.',
      accessDeniedMacro: "Alleen de SL kan macro's installeren.",
      accessDeniedReset: 'Alleen de SL kan de instellingen terugzetten.',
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
      profileGmOnly: 'Alleen de SL kan profielen aanmaken.',
      profileEditGmOnly: 'Alleen de SL kan dit profiel wijzigen.',
      profileDeleteGmOnly: 'Alleen de SL kan dit profiel verwijderen.',
      profileGlobalReadOnly:
        'Profiel <strong>{id}</strong> is een globaal profiel en kan alleen door de SL worden gewijzigd.',
      profileNotOwned:
        'Profiel <strong>{id}</strong> is niet van jou, dus je kunt het niet wijzigen.',
      profileModeRequiresDraft:
        'In dit spel is voor het aanmaken van profielen goedkeuring van de SL nodig. Gebruik <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> om een concept in te dienen.',
      profileAssignNoControl:
        'Je kunt persoonlijke profielen alleen toewijzen aan tokens die je bestuurt.',
      profileAssignNotOwned:
        'Je kunt alleen je eigen profielen toewijzen aan tokens die je bestuurt. Profiel <strong>{id}</strong> is van een andere speler.',
      profileCreationModeInvalid:
        'Ongeldige modus voor profielen aanmaken. Geldig: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Alleen de SL kan openstaande concepten beoordelen.',
      profileApproveGmOnly: 'Alleen de SL kan profielconcepten goedkeuren.',
      profileRejectGmOnly: 'Alleen de SL kan profielconcepten afwijzen.',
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
      showReadyMessageInvalid: 'De waarde voor het klaar-bericht moet on of off zijn.',
      simonUnknown:
        'Simon weet niet hoe hij dit moet doen: <em>{command}</em><br><br>Probeer: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> kijkt nu naar <strong>{direction}</strong>.',
      stateSet: 'Status van <strong>{token}</strong> ingesteld op <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> actie: <strong>{action}</strong> → status: <strong>{state}</strong>.',
      profileAssigned: 'Profiel <strong>{id}</strong> toegewezen aan <strong>{token}</strong>.',
      profileRemoved: 'Profiel verwijderd van <strong>{token}</strong>.',
      profileCreated: 'Profiel <strong>{id}</strong> aangemaakt.',
      profileSideSet: 'Profiel <strong>{id}</strong>: {state}/{animSet} → zijde {number}.',
      profileRenamed: 'Profiel <strong>{id}</strong> hernoemd naar <strong>{name}</strong>.',
      profileDeleted: 'Profiel <strong>{id}</strong> verwijderd.',
      profileDraftSubmitted:
        'Concept voor profiel <strong>{id}</strong> ingediend ter goedkeuring door de SL.',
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
        label: 'Klaar-bericht tonen bij laden',
        desc: 'Fluistert de SL elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
      },
      moreInHelp: 'Het Help-handout bevat alle commando’s en instellingen.',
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
        rage: 'Woede',
        spellcasting: 'Spreuk',
        help: 'Helpen',
      },
    },
    info: {
      subtitle: 'Geanimeerde richting en beweging',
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
      hint: 'Zet "{setting}" aan bij Instellingen om elke keer dat de API-sandbox start een korte klaar-kaart te zien.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> is klaar. Selecteer een token en open het menu om het te verplaatsen, te draaien en te animeren, of installeer de ADAM-Menu-macro voor je spelers.',
    },
    handout: {
      intro:
        'A.D.A.M. verplaatst, draait en animeert tokens met chatcommando’s, het menu van het bedieningspaneel of knoppen in je eigen journaalitems.',
      commands: {
        heading: 'Commando’s',
        note: 'Commando’s en hun beschrijvingen zijn in elke taal in het Engels.',
        colCommand: 'Commando',
        colDescription: 'Wat het doet',
      },
      settings: {
        heading: 'Instellingen',
        body: 'Alleen de SL kan instellingen wijzigen. De meeste kun je ook instellen in de One-Click-opties van de Mod.',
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
        note: 'Commands and their descriptions are in English in every language.',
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
      accessDenied: 'Pääsy estetty',
      invalidValue: 'Virheellinen arvo',
      unknownCommand: 'Tuntematon komento',
      moveError: 'Siirtovirhe',
      macroExists: 'Makro on jo olemassa',
      macroInstalled: 'Makro asennettu',
      invalidUsage: 'Virheellinen käyttö',
      profileAssigned: 'Profiili liitetty',
      profileRemoved: 'Profiili poistettu',
      unknownProfile: 'Tuntematon profiili',
      configuration: 'Määritykset',
      settingsReset: 'Asetukset palautettu',
      scriptReady: 'Modi valmis',
      versionInfo: 'Versiotiedot',
      creditsTitle: 'Tekijät',
      adamsMenu: 'A.D.A.M. Ohjauspaneeli',
      adamsHelp: 'A.D.A.M. Ohje',
      adamsSettings: 'A.D.A.M. Asetukset',
      profiles: 'Määritetyt profiilit',
      tokenProfile: 'Tokenin profiili',
      success: 'Onnistui',
      langSet: 'Kieli asetettu',
      langInvalid: 'Virheellinen kieli',
      profileCreated: 'Profiili luotu',
      profileUpdated: 'Profiili päivitetty',
      profileDeleted: 'Profiili poistettu',
      profileRenamed: 'Profiili nimetty uudelleen',
      draftSubmitted: 'Luonnos lähetetty',
      draftApproved: 'Luonnos hyväksytty',
      draftRejected: 'Luonnos hylätty',
      pendingDrafts: 'Odottavat profiililuonnokset',
      profileCreationMode: 'Profiilien luontitila',
      draftNotification: 'Profiililuonnos odottaa',
      welcome: 'A.D.A.M. toivottaa tervetulleeksi',
    },
    errors: {
      noTokenSelected:
        'Tokenia ei ole valittu. Valitse ensin token ja napsauta sitten suuntapainiketta.',
      noTokenSelectedStill: 'Tokenia ei ole vieläkään valittu.',
      noTokenSelectedPersistent: 'Ihailen sinnikkyyttäsi. Valitse ensin token.',
      tokenNotFound: 'Valittua tokenia ei löytynyt.',
      missingDirection:
        'Anna suunta. Esimerkki: <code>!adam --move n</code><br><em>Suunnat: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Tuntematon suunta: <strong>{value}</strong><br><br>Kelvolliset: n, ne, e, se, s, sw, w, nw (tai koko nimet, kuten north, northeast)',
      missingState: 'Anna tila.<br>Kelvolliset: {states}',
      invalidState: 'Tuntematon tila: <strong>{value}</strong><br><br>Kelvolliset: {states}',
      missingAction: 'Anna toiminto. Esimerkkejä: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Tuntematon toiminto: <strong>{value}</strong><br><br>Tunnetut toiminnot: {actions}',
      accessDeniedConfig: 'Vain pelinjohtaja voi muuttaa määrityksiä.',
      accessDeniedProfileAssign: 'Vain pelinjohtaja voi liittää profiileja.',
      accessDeniedProfileRemove: 'Vain pelinjohtaja voi poistaa profiileja.',
      accessDeniedMacro: 'Vain pelinjohtaja voi asentaa makroja.',
      accessDeniedReset: 'Vain pelinjohtaja voi palauttaa asetukset.',
      unknownCommand:
        'Tuntematon komento. Kokeile <code>!adam --help</code> nähdäksesi luettelon käytettävissä olevista komennoista.',
      moveFailed: 'Siirto epäonnistui.',
      gridSizeInvalid: 'Ruudukon koon on oltava kokonaisluku väliltä 10–1000 (pikseliä).',
      moveDistanceInvalid: 'Siirtomatkan on oltava kokonaisluku väliltä 1–20 (ruutua).',
      autoFaceInvalid: 'Automaattisen kääntymisen arvon on oltava on tai off.',
      humourInvalid: 'Huumorin arvon on oltava on tai off.',
      langInvalid: 'Virheellinen kieli. Tuetut: {locales}',
      profileUsage:
        'Käyttö: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Käyttö: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Profiilia <strong>{id}</strong> ei ole olemassa. Näet käytettävissä olevat profiilit komennolla <code>!adam --profile list</code>.',
      profileUnknownSub:
        'Tuntematon profiilin alikomento: <strong>{sub}</strong><br><br>Kelvolliset: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Virheellinen profiilin tunniste: <strong>{id}</strong>. Käytä vain kirjaimia, numeroita, yhdysmerkkejä ja alaviivoja (enintään 50 merkkiä).',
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
        'Profiilille <strong>{id}</strong> ei löytynyt odottavaa luonnosta. Lähetä luonnos komennolla <code>!adam --profile draft</code>.',
      profileGmOnly: 'Vain pelinjohtaja voi luoda profiileja.',
      profileEditGmOnly: 'Vain pelinjohtaja voi muokata tätä profiilia.',
      profileDeleteGmOnly: 'Vain pelinjohtaja voi poistaa tämän profiilin.',
      profileGlobalReadOnly:
        'Profiili <strong>{id}</strong> on yleinen profiili, ja vain pelinjohtaja voi muokata sitä.',
      profileNotOwned: 'Profiili <strong>{id}</strong> ei ole sinun, joten et voi muokata sitä.',
      profileModeRequiresDraft:
        'Tässä pelissä profiilien luominen vaatii pelinjohtajan hyväksynnän. Lähetä luonnos komennolla <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl:
        'Voit liittää henkilökohtaisia profiileja vain tokeneihin, joita hallitset.',
      profileAssignNotOwned:
        'Voit liittää omia profiilejasi vain tokeneihin, joita hallitset. Profiili <strong>{id}</strong> kuuluu toiselle pelaajalle.',
      profileCreationModeInvalid:
        'Virheellinen profiilien luontitila. Kelvolliset: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Vain pelinjohtaja voi tarkastaa odottavat luonnokset.',
      profileApproveGmOnly: 'Vain pelinjohtaja voi hyväksyä profiililuonnoksia.',
      profileRejectGmOnly: 'Vain pelinjohtaja voi hylätä profiililuonnoksia.',
      invalidAnimSet: 'Animaatiosarjan on oltava north tai south.',
      invalidSideNumber: 'Puolen numeron on oltava positiivinen kokonaisluku (1 tai suurempi).',
      noDrafts: 'Ei odottavia profiililuonnoksia.',
      profileDraftConflict:
        'Profiilille <strong>{id}</strong> on jo odottava luonnos, ja se kuuluu toiselle pelaajalle.',
      profileDraftNotGmApproved:
        'Luonnoksia voi lähettää vain, kun profiilien luontitila on <code>gm-approved</code>.',
      profileApproveConflict:
        'Aktiivinen profiili nimeltä <strong>{id}</strong> on jo olemassa. Poista se ennen tämän luonnoksen hyväksymistä.',
      macroExists: 'Makro nimeltä ”<strong>{name}</strong>” on jo olemassa.',
      showReadyMessageInvalid: 'Valmis-viestin arvon on oltava on tai off.',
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
      profileRemoved: 'Profiili poistettiin tokenista <strong>{token}</strong>.',
      profileCreated: 'Profiili <strong>{id}</strong> luotu.',
      profileSideSet: 'Profiili <strong>{id}</strong>: {state}/{animSet} → puoli {number}.',
      profileRenamed:
        'Profiili <strong>{id}</strong> nimettiin uudelleen: <strong>{name}</strong>.',
      profileDeleted: 'Profiili <strong>{id}</strong> poistettu.',
      profileDraftSubmitted:
        'Profiilin <strong>{id}</strong> luonnos lähetettiin pelinjohtajan hyväksyttäväksi.',
      profileDraftApproved:
        'Profiililuonnos <strong>{id}</strong> hyväksyttiin ja lisättiin aktiivisiin profiileihin.',
      profileDraftRejected: 'Profiililuonnos <strong>{id}</strong> on hylätty.',
      macroInstalled:
        'Yleinen makro ”<strong>{name}</strong>” on luotu, ja se näkyy kaikille pelaajille.',
      configUpdated: 'Asetukset päivitetty.',
      settingsReset: '<strong>Asetukset palautettiin tehdasasetuksiin.</strong>',
      langSet: 'Kieleksi asetettiin {locale}.',
    },
    settings: {
      gridSize: 'Ruudukon koko',
      gridSizeDesc: '{size}px ruutua kohden',
      moveDistance: 'Siirtomatka',
      moveDistanceDesc: '{squares} ruutu(a) — {pixels}px siirtoa kohden',
      autoFace: 'Automaattinen kääntyminen liikkuessa',
      humour: 'Huumori (pääsiäismunat)',
      language: 'Kieli',
      profileCreationMode: 'Profiilien luontitila',
      on: 'Päällä',
      off: 'Pois',
      showReadyMessage: {
        label: 'Näytä valmis-viesti latauksessa',
        desc: 'Kuiskaa pelinjohtajalle lyhyen kortin Valikko-, Ohje- ja Asetukset-painikkeineen aina, kun API-hiekkalaatikko käynnistyy.',
      },
      moreInHelp: 'Ohje-moniste luettelee kaikki komennot ja asetukset.',
    },
    profiles: {
      none: 'Animoituja token-profiileja ei ole määritetty.',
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
      title: 'A.D.A.M. Ohjauspaneeli',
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
      subtitle: 'Animoitu suunta ja liike',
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
      helpHandout: 'Avaa Ohje-moniste',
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
        'A.D.A.M. siirtää, kääntää ja animoi tokeneita chat-komennoilla, ohjauspaneelin valikolla tai omien päiväkirjamerkintöjesi painikkeilla.',
      commands: {
        heading: 'Komennot',
        note: 'Komennot ja niiden kuvaukset ovat englanniksi kaikilla kielillä.',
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
      macroExists: 'Macro existante',
      macroInstalled: 'Macro installée',
      invalidUsage: 'Utilisation invalide',
      profileAssigned: 'Profil attribué',
      profileRemoved: 'Profil retiré',
      unknownProfile: 'Profil inconnu',
      configuration: 'Configuration',
      settingsReset: 'Réglages réinitialisés',
      scriptReady: 'Mod prêt',
      versionInfo: 'Informations de version',
      creditsTitle: 'Crédits',
      adamsMenu: 'Pupitre de commande A.D.A.M.',
      adamsHelp: 'Aide A.D.A.M.',
      adamsSettings: 'Réglages A.D.A.M.',
      profiles: 'Profils configurés',
      tokenProfile: 'Profil du jeton',
      success: 'Succès',
      langSet: 'Langue définie',
      langInvalid: 'Langue invalide',
      profileCreated: 'Profil créé',
      profileUpdated: 'Profil mis à jour',
      profileDeleted: 'Profil supprimé',
      profileRenamed: 'Profil renommé',
      draftSubmitted: 'Brouillon soumis',
      draftApproved: 'Brouillon approuvé',
      draftRejected: 'Brouillon rejeté',
      pendingDrafts: 'Brouillons de profil en attente',
      profileCreationMode: 'Mode de création de profil',
      draftNotification: 'Brouillon de profil en attente',
      welcome: 'Bienvenue dans A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        "Aucun jeton sélectionné. Sélectionnez d'abord un jeton, puis cliquez sur un bouton de direction.",
      noTokenSelectedStill: 'Toujours aucun jeton sélectionné.',
      noTokenSelectedPersistent: "J'admire votre persévérance. Sélectionnez d'abord un jeton.",
      tokenNotFound: 'Le jeton sélectionné est introuvable.',
      missingDirection:
        'Indiquez une direction. Exemple : <code>!adam --move n</code><br><em>Directions : n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Direction inconnue : <strong>{value}</strong><br><br>Valeurs valides : n, ne, e, se, s, sw, w, nw (ou les noms complets, comme north, northeast)',
      missingState: 'Indiquez un état.<br>Valeurs valides : {states}',
      invalidState: 'État inconnu : <strong>{value}</strong><br><br>Valeurs valides : {states}',
      missingAction:
        'Indiquez une action. Exemples : help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Action inconnue : <strong>{value}</strong><br><br>Actions connues : {actions}',
      accessDeniedConfig: 'Seul le MJ peut modifier la configuration.',
      accessDeniedProfileAssign: 'Seul le MJ peut attribuer des profils.',
      accessDeniedProfileRemove: 'Seul le MJ peut retirer des profils.',
      accessDeniedMacro: 'Seul le MJ peut installer la macro.',
      accessDeniedReset: 'Seul le MJ peut réinitialiser les réglages.',
      unknownCommand:
        'Commande inconnue. Essayez <code>!adam --help</code> pour la liste des commandes disponibles.',
      moveFailed: 'Le déplacement a échoué.',
      gridSizeInvalid:
        'La taille de la grille doit être un nombre entier compris entre 10 et 1000 (pixels).',
      moveDistanceInvalid:
        'La distance de déplacement doit être un nombre entier compris entre 1 et 20 (cases).',
      autoFaceInvalid: "La valeur de l'orientation automatique doit être : on ou off.",
      humourInvalid: "La valeur de l'humour doit être : on ou off.",
      langInvalid: 'Langue invalide. Langues prises en charge : {locales}',
      profileUsage:
        'Utilisation : <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Utilisation : <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        "Le profil <strong>{id}</strong> n'existe pas. Utilisez <code>!adam --profile list</code> pour voir les profils disponibles.",
      profileUnknownSub:
        'Sous-commande de profil inconnue : <strong>{sub}</strong><br><br>Valeurs valides : list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        "ID de profil invalide : <strong>{id}</strong>. Utilisez uniquement des lettres, des chiffres, des traits d'union et des tirets bas (50 caractères maximum).",
      profileAlreadyExists:
        "Le profil <strong>{id}</strong> existe déjà. Utilisez <code>!adam --profile edit-side</code> pour le modifier, ou supprimez-le d'abord.",
      profileNotFound: 'Profil <strong>{id}</strong> introuvable.',
      profileCreateUsage:
        'Utilisation : <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Utilisation : <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Utilisation : <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Utilisation : <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Utilisation : <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Utilisation : <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Aucun brouillon en attente pour <strong>{id}</strong>. Soumettez-en un avec <code>!adam --profile draft</code>.',
      profileGmOnly: 'Seul le MJ peut créer des profils.',
      profileEditGmOnly: 'Seul le MJ peut modifier ce profil.',
      profileDeleteGmOnly: 'Seul le MJ peut supprimer ce profil.',
      profileGlobalReadOnly:
        'Le profil <strong>{id}</strong> est un profil global et ne peut être modifié que par le MJ.',
      profileNotOwned:
        'Le profil <strong>{id}</strong> ne vous appartient pas et vous ne pouvez pas le modifier.',
      profileModeRequiresDraft:
        "Dans cette partie, la création de profil nécessite l'approbation du MJ. Utilisez <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> pour soumettre un brouillon.",
      profileAssignNoControl:
        "Vous ne pouvez attribuer des profils personnels qu'aux jetons que vous contrôlez.",
      profileAssignNotOwned:
        "Vous ne pouvez attribuer vos propres profils qu'aux jetons que vous contrôlez. Le profil <strong>{id}</strong> appartient à un autre joueur.",
      profileCreationModeInvalid:
        'Mode de création de profil invalide. Valeurs valides : gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Seul le MJ peut examiner les brouillons en attente.',
      profileApproveGmOnly: 'Seul le MJ peut approuver les brouillons de profil.',
      profileRejectGmOnly: 'Seul le MJ peut rejeter les brouillons de profil.',
      invalidAnimSet: "Le jeu d'animation doit être : north ou south.",
      invalidSideNumber: 'Le numéro de face doit être un entier positif (1 ou plus).',
      noDrafts: 'Aucun brouillon de profil en attente.',
      profileDraftConflict:
        'Un brouillon en attente pour <strong>{id}</strong> existe déjà et appartient à un autre joueur.',
      profileDraftNotGmApproved:
        'La soumission de brouillons n’est possible que si le mode de création de profil est <code>gm-approved</code>.',
      profileApproveConflict:
        'Un profil actif nommé <strong>{id}</strong> existe déjà. Supprimez-le avant d’approuver ce brouillon.',
      macroExists: 'Une macro nommée « <strong>{name}</strong> » existe déjà.',
      showReadyMessageInvalid: 'La valeur du message « prêt » doit être : on ou off.',
      simonUnknown:
        'Simon ne sait pas faire : <em>{command}</em><br><br>Essayez : <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> est maintenant orienté vers <strong>{direction}</strong>.',
      stateSet: "L'état de <strong>{token}</strong> est défini sur <strong>{state}</strong>.",
      actionSet:
        '<strong>{token}</strong> action : <strong>{action}</strong> → état : <strong>{state}</strong>.',
      profileAssigned: 'Profil <strong>{id}</strong> attribué à <strong>{token}</strong>.',
      profileRemoved: 'Profil retiré de <strong>{token}</strong>.',
      profileCreated: 'Profil <strong>{id}</strong> créé.',
      profileSideSet: 'Profil <strong>{id}</strong> : {state}/{animSet} → face {number}.',
      profileRenamed: 'Profil <strong>{id}</strong> renommé en <strong>{name}</strong>.',
      profileDeleted: 'Profil <strong>{id}</strong> supprimé.',
      profileDraftSubmitted:
        "Brouillon du profil <strong>{id}</strong> soumis à l'approbation du MJ.",
      profileDraftApproved:
        'Brouillon de profil <strong>{id}</strong> approuvé et ajouté aux profils actifs.',
      profileDraftRejected: 'Le brouillon du profil <strong>{id}</strong> a été rejeté.',
      macroInstalled:
        'La macro globale « <strong>{name}</strong> » a été créée et est visible par tous les joueurs.',
      configUpdated: 'Réglages mis à jour.',
      settingsReset: '<strong>Réglages réinitialisés aux valeurs par défaut.</strong>',
      langSet: 'Langue définie sur {locale}.',
    },
    settings: {
      gridSize: 'Taille de la grille',
      gridSizeDesc: '{size} px par case',
      moveDistance: 'Distance de déplacement',
      moveDistanceDesc: '{squares} case(s) — {pixels} px par déplacement',
      autoFace: 'Orientation automatique au déplacement',
      humour: 'Humour (easter eggs)',
      language: 'Langue',
      profileCreationMode: 'Mode de création de profil',
      on: 'Activé',
      off: 'Désactivé',
      showReadyMessage: {
        label: 'Afficher le message « prêt » au chargement',
        desc: "Chuchote au MJ une courte carte avec les boutons Menu, Aide et Réglages à chaque démarrage du bac à sable de l'API.",
      },
      moreInHelp: "Le document d'aide liste toutes les commandes et tous les réglages.",
    },
    profiles: {
      none: "Aucun profil de jeton animé n'est configuré.",
      noProfile: "Aucun profil n'est attribué au jeton sélectionné.",
      id: 'ID du profil',
      displayName: "Nom d'affichage",
      mappedStates: 'États associés',
      noneValue: '(aucun)',
      personal: 'personnel',
      owner: 'Propriétaire',
      submittedBy: 'soumis par',
      approveHint:
        'Utilisez !adam --profile approve &lt;id&gt; pour approuver ou reject &lt;id&gt; pour rejeter.',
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
        dash: 'Course',
        sneak: 'Discrétion',
        rage: 'Rage',
        spellcasting: 'Incantation',
        help: 'Aider',
      },
    },
    info: {
      subtitle: 'Direction et mouvement animés',
      versionLabel: 'Version',
      updatedLabel: 'Mis à jour',
      creditsBody:
        'A.D.A.M.<br>Direction et mouvement animés<br><br>Propulsé par SIMON.<br>Qui ne s’appelle surtout pas Simon.',
      ready: 'MOD PRÊT',
    },
    buttons: {
      menu: 'Menu',
      help: 'Aide',
      settings: 'Réglages',
      hideReady: 'Masquer au chargement',
      installMacro: 'Installer la macro',
      helpHandout: "Ouvrir le document d'aide",
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> est prêt.',
      hint: "Pour voir une courte carte « prêt » à chaque démarrage du bac à sable de l'API, activez « {setting} » dans les Réglages.",
    },
    welcome: {
      body: "<strong>A.D.A.M. {version}</strong> est prêt. Sélectionnez un jeton et ouvrez le menu pour le déplacer, l'orienter et l'animer, ou installez la macro ADAM-Menu pour vos joueurs.",
    },
    handout: {
      intro:
        'A.D.A.M. déplace, oriente et anime les jetons grâce aux commandes de chat, au menu du pupitre de commande ou aux boutons de vos propres entrées de journal.',
      commands: {
        heading: 'Commandes',
        note: 'Les commandes et leurs descriptions sont en anglais dans toutes les langues.',
        colCommand: 'Commande',
        colDescription: 'Effet',
      },
      settings: {
        heading: 'Réglages',
        body: 'Seul le MJ peut modifier les réglages. La plupart peuvent aussi être définis dans les options One-Click du Mod.',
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
        colNative: 'Nom natif',
      },
    },
  };

  const TRANSLATION$e = {
    titles: {
      error: 'Fehler',
      noTokenSelected: 'Kein Token ausgewählt',
      tokenError: 'Token-Fehler',
      missingDirection: 'Fehlende Richtung',
      invalidDirection: 'Ungültige Richtung',
      missingState: 'Fehlender Zustand',
      invalidState: 'Ungültiger Zustand',
      missingAction: 'Fehlende Aktion',
      invalidAction: 'Ungültige Aktion',
      accessDenied: 'Zugriff verweigert',
      invalidValue: 'Ungültiger Wert',
      unknownCommand: 'Unbekannter Befehl',
      moveError: 'Bewegungsfehler',
      macroExists: 'Makro vorhanden',
      macroInstalled: 'Makro installiert',
      invalidUsage: 'Ungültige Verwendung',
      profileAssigned: 'Profil zugewiesen',
      profileRemoved: 'Profil entfernt',
      unknownProfile: 'Unbekanntes Profil',
      configuration: 'Konfiguration',
      settingsReset: 'Einstellungen zurückgesetzt',
      scriptReady: 'Mod bereit',
      versionInfo: 'Versionsinfo',
      creditsTitle: 'Credits',
      adamsMenu: 'A.D.A.M.-Steuerpult',
      adamsHelp: 'A.D.A.M.-Hilfe',
      adamsSettings: 'A.D.A.M.-Einstellungen',
      profiles: 'Konfigurierte Profile',
      tokenProfile: 'Token-Profil',
      success: 'Erfolg',
      langSet: 'Sprache festgelegt',
      langInvalid: 'Ungültige Sprache',
      profileCreated: 'Profil erstellt',
      profileUpdated: 'Profil aktualisiert',
      profileDeleted: 'Profil gelöscht',
      profileRenamed: 'Profil umbenannt',
      draftSubmitted: 'Entwurf eingereicht',
      draftApproved: 'Entwurf genehmigt',
      draftRejected: 'Entwurf abgelehnt',
      pendingDrafts: 'Ausstehende Profilentwürfe',
      profileCreationMode: 'Profilerstellungsmodus',
      draftNotification: 'Profilentwurf ausstehend',
      welcome: 'Willkommen bei A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Kein Token ausgewählt. Wähle zuerst einen Token aus und klicke dann auf eine Richtungsschaltfläche.',
      noTokenSelectedStill: 'Immer noch kein Token ausgewählt.',
      noTokenSelectedPersistent:
        'Ich bewundere deine Beharrlichkeit. Wähle zuerst einen Token aus.',
      tokenNotFound: 'Der ausgewählte Token wurde nicht gefunden.',
      missingDirection:
        'Bitte gib eine Richtung an. Beispiel: <code>!adam --move n</code><br><em>Richtungen: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Unbekannte Richtung: <strong>{value}</strong><br><br>Gültig: n, ne, e, se, s, sw, w, nw (oder ausgeschriebene Namen wie north, northeast)',
      missingState: 'Bitte gib einen Zustand an.<br>Gültig: {states}',
      invalidState: 'Unbekannter Zustand: <strong>{value}</strong><br><br>Gültig: {states}',
      missingAction:
        'Bitte gib eine Aktion an. Beispiele: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Unbekannte Aktion: <strong>{value}</strong><br><br>Bekannte Aktionen: {actions}',
      accessDeniedConfig: 'Nur die SL kann die Konfiguration ändern.',
      accessDeniedProfileAssign: 'Nur die SL kann Profile zuweisen.',
      accessDeniedProfileRemove: 'Nur die SL kann Profile entfernen.',
      accessDeniedMacro: 'Nur die SL kann das Makro installieren.',
      accessDeniedReset: 'Nur die SL kann die Einstellungen zurücksetzen.',
      unknownCommand:
        'Unbekannter Befehl. Mit <code>!adam --help</code> erhältst du eine Liste der verfügbaren Befehle.',
      moveFailed: 'Die Bewegung ist fehlgeschlagen.',
      gridSizeInvalid: 'Die Rastergröße muss eine Ganzzahl zwischen 10 und 1000 (Pixel) sein.',
      moveDistanceInvalid: 'Die Bewegungsweite muss eine Ganzzahl zwischen 1 und 20 (Felder) sein.',
      autoFaceInvalid: 'Der Wert für automatisches Ausrichten muss on oder off sein.',
      humourInvalid: 'Der Wert für Humor muss on oder off sein.',
      langInvalid: 'Ungültige Sprache. Unterstützt: {locales}',
      profileUsage:
        'Verwendung: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Verwendung: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Das Profil <strong>{id}</strong> existiert nicht. Mit <code>!adam --profile list</code> siehst du die verfügbaren Profile.',
      profileUnknownSub:
        'Unbekannter Profil-Unterbefehl: <strong>{sub}</strong><br><br>Gültig: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Ungültige Profil-ID: <strong>{id}</strong>. Verwende nur Buchstaben, Ziffern, Bindestriche und Unterstriche (höchstens 50 Zeichen).',
      profileAlreadyExists:
        'Das Profil <strong>{id}</strong> existiert bereits. Verwende <code>!adam --profile edit-side</code>, um es zu ändern, oder lösche es zuerst.',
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
        'Für <strong>{id}</strong> wurde kein ausstehender Entwurf gefunden. Reiche einen mit <code>!adam --profile draft</code> ein.',
      profileGmOnly: 'Nur die SL kann Profile erstellen.',
      profileEditGmOnly: 'Nur die SL kann dieses Profil ändern.',
      profileDeleteGmOnly: 'Nur die SL kann dieses Profil löschen.',
      profileGlobalReadOnly:
        'Das Profil <strong>{id}</strong> ist ein globales Profil und kann nur von der SL geändert werden.',
      profileNotOwned:
        'Das Profil <strong>{id}</strong> gehört dir nicht, daher kannst du es nicht ändern.',
      profileModeRequiresDraft:
        'In diesem Spiel muss die SL neue Profile genehmigen. Verwende <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>, um einen Entwurf einzureichen.',
      profileAssignNoControl:
        'Du kannst persönliche Profile nur Tokens zuweisen, die du kontrollierst.',
      profileAssignNotOwned:
        'Du kannst deine eigenen Profile nur Tokens zuweisen, die du kontrollierst. Das Profil <strong>{id}</strong> gehört einem anderen Spieler.',
      profileCreationModeInvalid:
        'Ungültiger Profilerstellungsmodus. Gültig: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Nur die SL kann ausstehende Entwürfe prüfen.',
      profileApproveGmOnly: 'Nur die SL kann Profilentwürfe genehmigen.',
      profileRejectGmOnly: 'Nur die SL kann Profilentwürfe ablehnen.',
      invalidAnimSet: 'Der Animationssatz muss north oder south sein.',
      invalidSideNumber: 'Die Seitennummer muss eine positive Ganzzahl sein (1 oder größer).',
      noDrafts: 'Keine ausstehenden Profilentwürfe.',
      profileDraftConflict:
        'Ein ausstehender Entwurf für <strong>{id}</strong> existiert bereits und gehört einem anderen Spieler.',
      profileDraftNotGmApproved:
        'Entwürfe können nur eingereicht werden, wenn der Profilerstellungsmodus <code>gm-approved</code> ist.',
      profileApproveConflict:
        'Ein aktives Profil namens <strong>{id}</strong> existiert bereits. Lösche es, bevor du diesen Entwurf genehmigst.',
      macroExists: 'Ein Makro namens „<strong>{name}</strong>“ existiert bereits.',
      showReadyMessageInvalid: 'Der Wert für die Bereit-Meldung muss on oder off sein.',
      simonUnknown:
        'Simon weiß nicht, wie man das macht: <em>{command}</em><br><br>Versuch es mit: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> blickt jetzt nach <strong>{direction}</strong>.',
      stateSet: 'Zustand von <strong>{token}</strong> auf <strong>{state}</strong> gesetzt.',
      actionSet:
        '<strong>{token}</strong> Aktion: <strong>{action}</strong> → Zustand: <strong>{state}</strong>.',
      profileAssigned: 'Profil <strong>{id}</strong> wurde <strong>{token}</strong> zugewiesen.',
      profileRemoved: 'Profil von <strong>{token}</strong> entfernt.',
      profileCreated: 'Profil <strong>{id}</strong> erstellt.',
      profileSideSet: 'Profil <strong>{id}</strong>: {state}/{animSet} → Seite {number}.',
      profileRenamed: 'Profil <strong>{id}</strong> wurde in <strong>{name}</strong> umbenannt.',
      profileDeleted: 'Profil <strong>{id}</strong> gelöscht.',
      profileDraftSubmitted:
        'Entwurf für Profil <strong>{id}</strong> zur Genehmigung durch die SL eingereicht.',
      profileDraftApproved:
        'Profilentwurf <strong>{id}</strong> genehmigt und zu den aktiven Profilen hinzugefügt.',
      profileDraftRejected: 'Der Profilentwurf <strong>{id}</strong> wurde abgelehnt.',
      macroInstalled:
        'Das globale Makro „<strong>{name}</strong>“ wurde erstellt und ist für alle Spieler sichtbar.',
      configUpdated: 'Einstellungen aktualisiert.',
      settingsReset: '<strong>Einstellungen auf Werkseinstellungen zurückgesetzt.</strong>',
      langSet: 'Sprache auf {locale} festgelegt.',
    },
    settings: {
      gridSize: 'Rastergröße',
      gridSizeDesc: '{size} px pro Feld',
      moveDistance: 'Bewegungsweite',
      moveDistanceDesc: '{squares} Feld(er) – {pixels} px pro Bewegung',
      autoFace: 'Beim Bewegen automatisch ausrichten',
      humour: 'Humor (Easter Eggs)',
      language: 'Sprache',
      profileCreationMode: 'Profilerstellungsmodus',
      on: 'An',
      off: 'Aus',
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
      },
      moreInHelp: 'Das Hilfe-Handout listet alle Befehle und Einstellungen auf.',
    },
    profiles: {
      none: 'Es sind keine animierten Token-Profile konfiguriert.',
      noProfile: 'Dem ausgewählten Token ist kein Profil zugewiesen.',
      id: 'Profil-ID',
      displayName: 'Anzeigename',
      mappedStates: 'Zugeordnete Zustände',
      noneValue: '(keine)',
      personal: 'persönlich',
      owner: 'Besitzer',
      submittedBy: 'eingereicht von',
      approveHint:
        'Verwende !adam --profile approve &lt;id&gt; zum Genehmigen oder reject &lt;id&gt; zum Ablehnen.',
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
      config: 'Einstellungen',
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
      subtitle: 'Animierte Richtung und Bewegung',
      versionLabel: 'Version',
      updatedLabel: 'Aktualisiert',
      creditsBody:
        'A.D.A.M.<br>Animierte Richtung und Bewegung<br><br>Angetrieben von SIMON.<br>Heißt ganz sicher nicht Simon.',
      ready: 'MOD BEREIT',
    },
    buttons: {
      menu: 'Menü',
      help: 'Hilfe',
      settings: 'Einstellungen',
      hideReady: 'Beim Laden ausblenden',
      installMacro: 'Makro installieren',
      helpHandout: 'Hilfe-Handout öffnen',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> ist bereit. Wähle einen Token aus und öffne das Menü, um ihn zu bewegen, auszurichten und zu animieren, oder installiere das Makro ADAM-Menu für deine Spieler.',
    },
    handout: {
      intro:
        'A.D.A.M. bewegt, dreht und animiert Tokens per Chatbefehl, über das Steuerpult-Menü oder über Schaltflächen in deinen eigenen Journaleinträgen.',
      commands: {
        heading: 'Befehle',
        note: 'Befehle und ihre Beschreibungen sind in jeder Sprache auf Englisch.',
        colCommand: 'Befehl',
        colDescription: 'Funktion',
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
        colNative: 'Eigener Name',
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
      accessDenied: 'Δεν επιτρέπεται η πρόσβαση',
      invalidValue: 'Μη έγκυρη τιμή',
      unknownCommand: 'Άγνωστη εντολή',
      moveError: 'Σφάλμα μετακίνησης',
      macroExists: 'Η μακροεντολή υπάρχει',
      macroInstalled: 'Η μακροεντολή εγκαταστάθηκε',
      invalidUsage: 'Μη έγκυρη χρήση',
      profileAssigned: 'Το προφίλ ανατέθηκε',
      profileRemoved: 'Το προφίλ αφαιρέθηκε',
      unknownProfile: 'Άγνωστο προφίλ',
      configuration: 'Διαμόρφωση',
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
      accessDeniedConfig: 'Μόνο ο ΑΠ μπορεί να αλλάξει τη διαμόρφωση.',
      accessDeniedProfileAssign: 'Μόνο ο ΑΠ μπορεί να αναθέσει προφίλ.',
      accessDeniedProfileRemove: 'Μόνο ο ΑΠ μπορεί να αφαιρέσει προφίλ.',
      accessDeniedMacro: 'Μόνο ο ΑΠ μπορεί να εγκαταστήσει τη μακροεντολή.',
      accessDeniedReset: 'Μόνο ο ΑΠ μπορεί να επαναφέρει τις ρυθμίσεις.',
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
      profileGmOnly: 'Μόνο ο ΑΠ μπορεί να δημιουργήσει προφίλ.',
      profileEditGmOnly: 'Μόνο ο ΑΠ μπορεί να τροποποιήσει αυτό το προφίλ.',
      profileDeleteGmOnly: 'Μόνο ο ΑΠ μπορεί να διαγράψει αυτό το προφίλ.',
      profileGlobalReadOnly:
        'Το προφίλ <strong>{id}</strong> είναι καθολικό προφίλ και μπορεί να τροποποιηθεί μόνο από τον ΑΠ.',
      profileNotOwned:
        'Το προφίλ <strong>{id}</strong> δεν σας ανήκει και δεν μπορείτε να το τροποποιήσετε.',
      profileModeRequiresDraft:
        'Σε αυτό το παιχνίδι η δημιουργία προφίλ απαιτεί έγκριση του ΑΠ. Χρησιμοποιήστε <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> για να υποβάλετε ένα πρόχειρο.',
      profileAssignNoControl: 'Μπορείτε να αναθέσετε προσωπικά προφίλ μόνο σε πιόνια που ελέγχετε.',
      profileAssignNotOwned:
        'Μπορείτε να αναθέσετε τα δικά σας προφίλ μόνο σε πιόνια που ελέγχετε. Το προφίλ <strong>{id}</strong> ανήκει σε άλλον παίκτη.',
      profileCreationModeInvalid:
        'Μη έγκυρη λειτουργία δημιουργίας προφίλ. Έγκυρες: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Μόνο ο ΑΠ μπορεί να ελέγξει τα εκκρεμή πρόχειρα.',
      profileApproveGmOnly: 'Μόνο ο ΑΠ μπορεί να εγκρίνει πρόχειρα προφίλ.',
      profileRejectGmOnly: 'Μόνο ο ΑΠ μπορεί να απορρίψει πρόχειρα προφίλ.',
      invalidAnimSet: 'Το σετ κίνησης πρέπει να είναι: north ή south.',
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
        'Ο Simon δεν ξέρει πώς να κάνει: <em>{command}</em><br><br>Δοκιμάστε: <code>!simon says move n</code>',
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
        'Το πρόχειρο για το προφίλ <strong>{id}</strong> υποβλήθηκε για έγκριση από τον ΑΠ.',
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
        desc: 'Ψιθυρίζει στον ΑΠ μια σύντομη κάρτα με τα κουμπιά Μενού, Βοήθεια και Ρυθμίσεις κάθε φορά που ξεκινά το sandbox του API.',
      },
      moreInHelp: 'Το έγγραφο Βοήθειας παραθέτει κάθε εντολή και ρύθμιση.',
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
        spellcasting: 'Ξόρκι',
        help: 'Βοήθεια',
      },
    },
    info: {
      subtitle: 'Animated Direction And Movement',
      versionLabel: 'Έκδοση',
      updatedLabel: 'Ενημερώθηκε',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Με την ισχύ του SIMON.<br>Σίγουρα δεν τον λένε Simon.',
      ready: 'ΤΟ MOD ΕΙΝΑΙ ΕΤΟΙΜΟ',
    },
    buttons: {
      menu: 'Μενού',
      help: 'Βοήθεια',
      settings: 'Ρυθμίσεις',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
      installMacro: 'Εγκατάσταση μακροεντολής',
      helpHandout: 'Άνοιγμα εγγράφου Βοήθειας',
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
        note: 'Οι εντολές και οι περιγραφές τους είναι στα Αγγλικά σε κάθε γλώσσα.',
        colCommand: 'Εντολή',
        colDescription: 'Τι κάνει',
      },
      settings: {
        heading: 'Ρυθμίσεις',
        body: 'Μόνο ο ΑΠ μπορεί να αλλάξει τις ρυθμίσεις. Οι περισσότερες ορίζονται επίσης στις επιλογές One-Click του Mod.',
        colSetting: 'Ρύθμιση',
        colCommand: 'Εντολή',
        colDefault: 'Προεπιλογή',
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Επιλέξτε τη γλώσσα με !adam --config language <code>.',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
        colCode: 'Κωδικός',
        colName: 'Γλώσσα',
        colNative: 'Εγγενές όνομα',
      },
    },
  };

  const TRANSLATION$c = {
    titles: {
      error: 'שגיאה',
      noTokenSelected: 'לא נבחר טוקן',
      tokenError: 'שגיאת טוקן',
      missingDirection: 'חסר כיוון',
      invalidDirection: 'כיוון לא תקין',
      missingState: 'חסר מצב',
      invalidState: 'מצב לא תקין',
      missingAction: 'חסרה פעולה',
      invalidAction: 'פעולה לא תקינה',
      accessDenied: 'הגישה נדחתה',
      invalidValue: 'ערך לא תקין',
      unknownCommand: 'פקודה לא מוכרת',
      moveError: 'שגיאת תנועה',
      macroExists: 'המאקרו קיים',
      macroInstalled: 'המאקרו הותקן',
      invalidUsage: 'שימוש לא תקין',
      profileAssigned: 'הפרופיל הוקצה',
      profileRemoved: 'הפרופיל הוסר',
      unknownProfile: 'פרופיל לא מוכר',
      configuration: 'תצורה',
      settingsReset: 'ההגדרות אופסו',
      scriptReady: 'המוד מוכן',
      versionInfo: 'פרטי גרסה',
      creditsTitle: 'קרדיטים',
      adamsMenu: 'לוח הבקרה של A.D.A.M.',
      adamsHelp: 'עזרה ל-A.D.A.M.',
      adamsSettings: 'הגדרות A.D.A.M.',
      profiles: 'פרופילים מוגדרים',
      tokenProfile: 'פרופיל טוקן',
      success: 'הצלחה',
      langSet: 'השפה הוגדרה',
      langInvalid: 'שפה לא תקינה',
      profileCreated: 'הפרופיל נוצר',
      profileUpdated: 'הפרופיל עודכן',
      profileDeleted: 'הפרופיל נמחק',
      profileRenamed: 'שם הפרופיל שונה',
      draftSubmitted: 'הטיוטה הוגשה',
      draftApproved: 'הטיוטה אושרה',
      draftRejected: 'הטיוטה נדחתה',
      pendingDrafts: 'טיוטות פרופיל ממתינות',
      profileCreationMode: 'מצב יצירת פרופילים',
      draftNotification: 'טיוטת פרופיל ממתינה',
      welcome: 'ברוכים הבאים ל-A.D.A.M.',
    },
    errors: {
      noTokenSelected: 'לא נבחר טוקן. בחרו קודם טוקן, ואז לחצו על כפתור כיוון.',
      noTokenSelectedStill: 'עדיין לא נבחר טוקן.',
      noTokenSelectedPersistent: 'אני מעריך את ההתמדה שלכם. בחרו קודם טוקן.',
      tokenNotFound: 'הטוקן שנבחר לא נמצא.',
      missingDirection:
        'ציינו כיוון. דוגמה: <code>!adam --move n</code><br><em>כיוונים: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'כיוון לא מוכר: <strong>{value}</strong><br><br>ערכים תקינים: n, ne, e, se, s, sw, w, nw (או שמות מלאים כמו north, northeast)',
      missingState: 'ציינו מצב.<br>ערכים תקינים: {states}',
      invalidState: 'מצב לא מוכר: <strong>{value}</strong><br><br>ערכים תקינים: {states}',
      missingAction: 'ציינו פעולה. דוגמאות: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: 'פעולה לא מוכרת: <strong>{value}</strong><br><br>פעולות מוכרות: {actions}',
      accessDeniedConfig: 'רק המנחה יכול לשנות את התצורה.',
      accessDeniedProfileAssign: 'רק המנחה יכול להקצות פרופילים.',
      accessDeniedProfileRemove: 'רק המנחה יכול להסיר פרופילים.',
      accessDeniedMacro: 'רק המנחה יכול להתקין את המאקרו.',
      accessDeniedReset: 'רק המנחה יכול לאפס את ההגדרות.',
      unknownCommand: 'פקודה לא מוכרת. נסו את <code>!adam --help</code> לרשימת הפקודות הזמינות.',
      moveFailed: 'התנועה נכשלה.',
      gridSizeInvalid: 'גודל הרשת חייב להיות מספר שלם בין 10 ל-1000 (פיקסלים).',
      moveDistanceInvalid: 'מרחק התנועה חייב להיות מספר שלם בין 1 ל-20 (משבצות).',
      autoFaceInvalid: 'ערך הפנייה האוטומטית חייב להיות: on או off.',
      humourInvalid: 'ערך ההומור חייב להיות: on או off.',
      langInvalid: 'שפה לא תקינה. שפות נתמכות: {locales}',
      profileUsage:
        'שימוש: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'שימוש: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'הפרופיל <strong>{id}</strong> לא קיים. השתמשו ב-<code>!adam --profile list</code> כדי לראות את הפרופילים הזמינים.',
      profileUnknownSub:
        'פקודת משנה לא מוכרת לפרופיל: <strong>{sub}</strong><br><br>ערכים תקינים: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'מזהה פרופיל לא תקין: <strong>{id}</strong>. השתמשו רק באותיות, ספרות, מקפים וקווים תחתונים (עד 50 תווים).',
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
        'לא נמצאה טיוטה ממתינה עבור <strong>{id}</strong>. הגישו טיוטה עם <code>!adam --profile draft</code>.',
      profileGmOnly: 'רק המנחה יכול ליצור פרופילים.',
      profileEditGmOnly: 'רק המנחה יכול לשנות את הפרופיל הזה.',
      profileDeleteGmOnly: 'רק המנחה יכול למחוק את הפרופיל הזה.',
      profileGlobalReadOnly:
        'הפרופיל <strong>{id}</strong> הוא פרופיל גלובלי, ורק המנחה יכול לשנות אותו.',
      profileNotOwned: 'הפרופיל <strong>{id}</strong> אינו שלכם ואינכם יכולים לשנות אותו.',
      profileModeRequiresDraft:
        'במשחק הזה יצירת פרופיל דורשת אישור של המנחה. השתמשו ב-<code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> כדי להגיש טיוטה.',
      profileAssignNoControl: 'אפשר להקצות פרופילים אישיים רק לטוקנים שבשליטתכם.',
      profileAssignNotOwned:
        'אפשר להקצות את הפרופילים שלכם רק לטוקנים שבשליטתכם. הפרופיל <strong>{id}</strong> שייך לשחקן אחר.',
      profileCreationModeInvalid:
        'מצב יצירת פרופילים לא תקין. ערכים תקינים: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'רק המנחה יכול לסקור טיוטות ממתינות.',
      profileApproveGmOnly: 'רק המנחה יכול לאשר טיוטות פרופיל.',
      profileRejectGmOnly: 'רק המנחה יכול לדחות טיוטות פרופיל.',
      invalidAnimSet: 'סט האנימציה חייב להיות: north או south.',
      invalidSideNumber: 'מספר הצד חייב להיות מספר שלם חיובי (1 ומעלה).',
      noDrafts: 'אין טיוטות פרופיל ממתינות.',
      profileDraftConflict: 'טיוטה ממתינה עבור <strong>{id}</strong> כבר קיימת ושייכת לשחקן אחר.',
      profileDraftNotGmApproved:
        'אפשר להגיש טיוטות רק כאשר מצב יצירת הפרופילים הוא <code>gm-approved</code>.',
      profileApproveConflict:
        'פרופיל פעיל בשם <strong>{id}</strong> כבר קיים. מחקו אותו לפני שתאשרו את הטיוטה הזו.',
      macroExists: 'מאקרו בשם "<strong>{name}</strong>" כבר קיים.',
      showReadyMessageInvalid: 'ערך הודעת המוכנות חייב להיות: on או off.',
      simonUnknown:
        'סיימון לא יודע איך: <em>{command}</em><br><br>נסו: <code>!simon says move n</code>',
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
      profileDraftSubmitted: 'טיוטה לפרופיל <strong>{id}</strong> הוגשה לאישור המנחה.',
      profileDraftApproved: 'טיוטת הפרופיל <strong>{id}</strong> אושרה ונוספה לפרופילים הפעילים.',
      profileDraftRejected: 'טיוטת הפרופיל <strong>{id}</strong> נדחתה.',
      macroInstalled: 'המאקרו הגלובלי "<strong>{name}</strong>" נוצר והוא גלוי לכל השחקנים.',
      configUpdated: 'ההגדרות עודכנו.',
      settingsReset: '<strong>ההגדרות אופסו לברירות המחדל.</strong>',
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
      on: 'פעיל',
      off: 'כבוי',
      showReadyMessage: {
        label: 'הצג את הודעת המוכנות בטעינה',
        desc: 'לוחש למנחה כרטיס קצר עם הכפתורים תפריט, עזרה והגדרות בכל הפעלה של ארגז החול של ה-API.',
      },
      moreInHelp: 'דף העזרה מפרט את כל הפקודות וההגדרות.',
    },
    profiles: {
      none: 'לא הוגדרו פרופילים של טוקנים מונפשים.',
      noProfile: 'לטוקן שנבחר לא הוקצה פרופיל.',
      id: 'מזהה פרופיל',
      displayName: 'שם תצוגה',
      mappedStates: 'מצבים ממופים',
      noneValue: '(אין)',
      personal: 'אישי',
      owner: 'בעלים',
      submittedBy: 'הוגש על ידי',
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
        help: 'עזרה',
      },
    },
    info: {
      subtitle: 'כיוון ותנועה מונפשים',
      versionLabel: 'גרסה',
      updatedLabel: 'עודכן',
      creditsBody:
        'A.D.A.M.<br>כיוון ותנועה מונפשים<br><br>מופעל על ידי SIMON.<br>בהחלט לא נקרא סיימון.',
      ready: 'המוד מוכן',
    },
    buttons: {
      menu: 'תפריט',
      help: 'עזרה',
      settings: 'הגדרות',
      hideReady: 'הסתר בטעינה',
      installMacro: 'התקן מאקרו',
      helpHandout: 'פתח את דף העזרה',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> מוכן.',
      hint: 'כדי לראות כרטיס "מוכן" קצר בכל הפעלה של ארגז החול של ה-API, הפעילו את "{setting}" בהגדרות.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> מוכן. בחרו טוקן ופתחו את התפריט כדי להזיז אותו, לסובב אותו ולהנפיש אותו, או התקינו את המאקרו ADAM-Menu עבור השחקנים שלכם.',
    },
    handout: {
      intro:
        'A.D.A.M. מזיז, מסובב ומנפיש טוקנים באמצעות פקודות צ׳אט, תפריט לוח הבקרה או כפתורים ברשומות היומן שלכם.',
      commands: {
        heading: 'פקודות',
        note: 'הפקודות והתיאורים שלהן מופיעים באנגלית בכל השפות.',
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
        switch: 'לחצו על קוד כדי לעבור לשפה זו.',
        colCode: 'קוד',
        colName: 'שפה',
        colNative: 'שם מקורי',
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
      configuration: 'Konfiguráció',
      settingsReset: 'Beállítások visszaállítva',
      scriptReady: 'A mod kész',
      versionInfo: 'Verzióinformáció',
      creditsTitle: 'Készítők',
      adamsMenu: 'A.D.A.M. vezérlőpult',
      adamsHelp: 'A.D.A.M. súgó',
      adamsSettings: 'A.D.A.M. beállítások',
      profiles: 'Beállított profilok',
      tokenProfile: 'Tokenprofil',
      success: 'Siker',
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
        'Nincs kijelölt token. Előbb jelölj ki egy tokent, majd kattints egy irány gombra.',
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
      accessDeniedConfig: 'A konfigurációt csak a KM módosíthatja.',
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
      showReadyMessageInvalid: 'A kész üzenet értéke csak on vagy off lehet.',
      simonUnknown:
        'Simon nem tudja, hogyan kell: <em>{command}</em><br><br>Próbáld így: <code>!simon says move n</code>',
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
        desc: 'Minden API-homokozó indításkor rövid kártyát suttog a KM-nek Menü, Súgó és Beállítások gombokkal.',
      },
      moreInHelp: 'A Súgó handout minden parancsot és beállítást felsorol.',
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
        rage: 'Düh',
        spellcasting: 'Varázslás',
        help: 'Segítség',
      },
    },
    info: {
      subtitle: 'Animált irány és mozgás',
      versionLabel: 'Verzió',
      updatedLabel: 'Frissítve',
      creditsBody:
        'A.D.A.M.<br>Animált irány és mozgás<br><br>A motor: SIMON.<br>Egészen biztosan nem Simonnak hívják.',
      ready: 'MOD KÉSZ',
    },
    buttons: {
      menu: 'Menü',
      help: 'Súgó',
      settings: 'Beállítások',
      hideReady: 'Elrejtés betöltéskor',
      installMacro: 'Makró telepítése',
      helpHandout: 'Súgó handout megnyitása',
    },
    ready: {
      body: 'Az <strong>A.D.A.M. {version}</strong> készen áll.',
      hint: 'Ha minden API-homokozó indításkor szeretnél egy rövid kész-kártyát látni, kapcsold be a Beállításokban ezt: „{setting}”.',
    },
    welcome: {
      body: 'Az <strong>A.D.A.M. {version}</strong> készen áll. Jelölj ki egy tokent, és nyisd meg a menüt, hogy mozgasd, fordítsd és animáld, vagy telepítsd az ADAM-Menu makrót a játékosaidnak.',
    },
    handout: {
      intro:
        'Az A.D.A.M. csetparancsokkal, a vezérlőpult menüjével vagy a saját naplóbejegyzéseidben lévő gombokkal mozgatja, fordítja és animálja a tokeneket.',
      commands: {
        heading: 'Parancsok',
        note: 'A parancsok és leírásuk minden nyelven angolul szerepelnek.',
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
        switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
        colCode: 'Kód',
        colName: 'Nyelv',
        colNative: 'Saját név',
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
      invalidUsage: 'Uso non valido',
      profileAssigned: 'Profilo assegnato',
      profileRemoved: 'Profilo rimosso',
      unknownProfile: 'Profilo sconosciuto',
      configuration: 'Configurazione',
      settingsReset: 'Impostazioni ripristinate',
      scriptReady: 'Mod pronto',
      versionInfo: 'Informazioni sulla versione',
      creditsTitle: 'Riconoscimenti',
      adamsMenu: 'Pannello di controllo A.D.A.M.',
      adamsHelp: 'Aiuto A.D.A.M.',
      adamsSettings: 'Impostazioni A.D.A.M.',
      profiles: 'Profili configurati',
      tokenProfile: 'Profilo del token',
      success: 'Fatto',
      langSet: 'Lingua impostata',
      langInvalid: 'Lingua non valida',
      profileCreated: 'Profilo creato',
      profileUpdated: 'Profilo aggiornato',
      profileDeleted: 'Profilo eliminato',
      profileRenamed: 'Profilo rinominato',
      draftSubmitted: 'Bozza inviata',
      draftApproved: 'Bozza approvata',
      draftRejected: 'Bozza rifiutata',
      pendingDrafts: 'Bozze di profilo in sospeso',
      profileCreationMode: 'Modalità di creazione dei profili',
      draftNotification: 'Bozza di profilo in sospeso',
      welcome: 'Benvenuto in A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Nessun token selezionato. Seleziona prima un token, poi fai clic su un pulsante di direzione.',
      noTokenSelectedStill: 'Ancora nessun token selezionato.',
      noTokenSelectedPersistent: 'Ammiro la tua tenacia. Seleziona prima un token.',
      tokenNotFound: 'Impossibile trovare il token selezionato.',
      missingDirection:
        'Indica una direzione. Esempio: <code>!adam --move n</code><br><em>Direzioni: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Direzione sconosciuta: <strong>{value}</strong><br><br>Valori validi: n, ne, e, se, s, sw, w, nw (o nomi completi come north, northeast)',
      missingState: 'Indica uno stato.<br>Valori validi: {states}',
      invalidState: 'Stato sconosciuto: <strong>{value}</strong><br><br>Valori validi: {states}',
      missingAction: "Indica un'azione. Esempi: help, spellcast, rage, dash, sneak, idle, combat",
      invalidAction:
        'Azione sconosciuta: <strong>{value}</strong><br><br>Azioni conosciute: {actions}',
      accessDeniedConfig: 'Solo il GM può modificare la configurazione.',
      accessDeniedProfileAssign: 'Solo il GM può assegnare i profili.',
      accessDeniedProfileRemove: 'Solo il GM può rimuovere i profili.',
      accessDeniedMacro: 'Solo il GM può installare la macro.',
      accessDeniedReset: 'Solo il GM può ripristinare le impostazioni.',
      unknownCommand:
        'Comando sconosciuto. Prova <code>!adam --help</code> per un elenco dei comandi disponibili.',
      moveFailed: 'Movimento non riuscito.',
      gridSizeInvalid:
        'La dimensione della griglia deve essere un numero intero compreso tra 10 e 1000 (pixel).',
      moveDistanceInvalid:
        'La distanza di movimento deve essere un numero intero compreso tra 1 e 20 (quadretti).',
      autoFaceInvalid: "Il valore dell'orientamento automatico deve essere: on oppure off.",
      humourInvalid: "Il valore dell'umorismo deve essere: on oppure off.",
      langInvalid: 'Lingua non valida. Lingue supportate: {locales}',
      profileUsage:
        'Uso: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Uso: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'Il profilo <strong>{id}</strong> non esiste. Usa <code>!adam --profile list</code> per vedere i profili disponibili.',
      profileUnknownSub:
        'Sottocomando di profilo sconosciuto: <strong>{sub}</strong><br><br>Valori validi: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'ID profilo non valido: <strong>{id}</strong>. Usa solo lettere, numeri, trattini e trattini bassi (massimo 50 caratteri).',
      profileAlreadyExists:
        'Il profilo <strong>{id}</strong> esiste già. Usa <code>!adam --profile edit-side</code> per modificarlo, oppure eliminalo prima.',
      profileNotFound: 'Profilo <strong>{id}</strong> non trovato.',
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
        'Nessuna bozza in sospeso trovata per <strong>{id}</strong>. Inviane una con <code>!adam --profile draft</code>.',
      profileGmOnly: 'Solo il GM può creare profili.',
      profileEditGmOnly: 'Solo il GM può modificare questo profilo.',
      profileDeleteGmOnly: 'Solo il GM può eliminare questo profilo.',
      profileGlobalReadOnly:
        'Il profilo <strong>{id}</strong> è un profilo globale e può essere modificato solo dal GM.',
      profileNotOwned: 'Il profilo <strong>{id}</strong> non è tuo e non puoi modificarlo.',
      profileModeRequiresDraft:
        "In questa partita la creazione dei profili richiede l'approvazione del GM. Usa <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> per inviare una bozza.",
      profileAssignNoControl: 'Puoi assegnare profili personali solo ai token che controlli.',
      profileAssignNotOwned:
        'Puoi assegnare i tuoi profili solo ai token che controlli. Il profilo <strong>{id}</strong> appartiene a un altro giocatore.',
      profileCreationModeInvalid:
        'Modalità di creazione dei profili non valida. Valori validi: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Solo il GM può esaminare le bozze in sospeso.',
      profileApproveGmOnly: 'Solo il GM può approvare le bozze di profilo.',
      profileRejectGmOnly: 'Solo il GM può rifiutare le bozze di profilo.',
      invalidAnimSet: 'Il set di animazione deve essere: north oppure south.',
      invalidSideNumber: 'Il numero della faccia deve essere un intero positivo (1 o maggiore).',
      noDrafts: 'Nessuna bozza di profilo in sospeso.',
      profileDraftConflict:
        'Una bozza in sospeso per <strong>{id}</strong> esiste già e appartiene a un altro giocatore.',
      profileDraftNotGmApproved:
        "L'invio di bozze è disponibile solo quando la modalità di creazione dei profili è <code>gm-approved</code>.",
      profileApproveConflict:
        'Esiste già un profilo attivo chiamato <strong>{id}</strong>. Eliminalo prima di approvare questa bozza.',
      macroExists: 'Esiste già una macro chiamata «<strong>{name}</strong>».',
      showReadyMessageInvalid: 'Il valore del messaggio di pronto deve essere: on oppure off.',
      simonUnknown:
        'Simon non sa come fare: <em>{command}</em><br><br>Prova: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> ora è rivolto verso <strong>{direction}</strong>.',
      stateSet: 'Stato di <strong>{token}</strong> impostato su <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> azione: <strong>{action}</strong> → stato: <strong>{state}</strong>.',
      profileAssigned: 'Profilo <strong>{id}</strong> assegnato a <strong>{token}</strong>.',
      profileRemoved: 'Profilo rimosso da <strong>{token}</strong>.',
      profileCreated: 'Profilo <strong>{id}</strong> creato.',
      profileSideSet: 'Profilo <strong>{id}</strong>: {state}/{animSet} → faccia {number}.',
      profileRenamed: 'Profilo <strong>{id}</strong> rinominato in <strong>{name}</strong>.',
      profileDeleted: 'Profilo <strong>{id}</strong> eliminato.',
      profileDraftSubmitted:
        "Bozza del profilo <strong>{id}</strong> inviata per l'approvazione del GM.",
      profileDraftApproved:
        'Bozza del profilo <strong>{id}</strong> approvata e aggiunta ai profili attivi.',
      profileDraftRejected: 'La bozza del profilo <strong>{id}</strong> è stata rifiutata.',
      macroInstalled:
        'La macro globale «<strong>{name}</strong>» è stata creata ed è visibile a tutti i giocatori.',
      configUpdated: 'Impostazioni aggiornate.',
      settingsReset: '<strong>Impostazioni ripristinate ai valori predefiniti.</strong>',
      langSet: 'Lingua impostata su {locale}.',
    },
    settings: {
      gridSize: 'Dimensione della griglia',
      gridSizeDesc: '{size}px per quadretto',
      moveDistance: 'Distanza di movimento',
      moveDistanceDesc: '{squares} quadretto/i — {pixels}px per movimento',
      autoFace: 'Orientamento automatico al movimento',
      humour: 'Umorismo (easter egg)',
      language: 'Lingua',
      profileCreationMode: 'Modalità di creazione dei profili',
      on: 'Attivo',
      off: 'Disattivo',
      showReadyMessage: {
        label: 'Mostra il messaggio di pronto al caricamento',
        desc: "Sussurra al GM una breve scheda con i pulsanti Menu, Aiuto e Impostazioni ogni volta che parte la sandbox dell'API.",
      },
      moreInHelp: "L'handout di Aiuto elenca tutti i comandi e le impostazioni.",
    },
    profiles: {
      none: 'Nessun profilo di token animato configurato.',
      noProfile: 'Al token selezionato non è assegnato alcun profilo.',
      id: 'ID profilo',
      displayName: 'Nome visualizzato',
      mappedStates: 'Stati mappati',
      noneValue: '(nessuno)',
      personal: 'personale',
      owner: 'Proprietario',
      submittedBy: 'inviato da',
      approveHint:
        'Usa !adam --profile approve &lt;id&gt; per approvare o reject &lt;id&gt; per rifiutare.',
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
      help: 'Aiuto',
      config: 'Impostazioni',
      states: {
        idle: 'Inattivo',
        combat: 'Combattimento',
        walk: 'Camminata',
        dash: 'Scatto',
        sneak: 'Furtività',
        rage: 'Ira',
        spellcasting: 'Incantesimo',
        help: 'Aiuto',
      },
    },
    info: {
      subtitle: 'Direzione e movimento animati',
      versionLabel: 'Versione',
      updatedLabel: 'Aggiornato',
      creditsBody:
        'A.D.A.M.<br>Direzione e movimento animati<br><br>Alimentato da SIMON.<br>Che di sicuro non si chiama Simon.',
      ready: 'MOD PRONTO',
    },
    buttons: {
      menu: 'Menu',
      help: 'Aiuto',
      settings: 'Impostazioni',
      hideReady: 'Nascondi al caricamento',
      installMacro: 'Installa la macro',
      helpHandout: "Apri l'handout di Aiuto",
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> è pronto.',
      hint: "Per vedere una breve scheda di avvio ogni volta che parte la sandbox dell'API, attiva «{setting}» nelle Impostazioni.",
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> è pronto. Seleziona un token e apri il menu per muoverlo, orientarlo e animarlo, oppure installa la macro ADAM-Menu per i tuoi giocatori.',
    },
    handout: {
      intro:
        'A.D.A.M. muove, ruota e anima i token con comandi in chat, con il menu del pannello di controllo o con pulsanti nelle tue voci del diario.',
      commands: {
        heading: 'Comandi',
        note: 'I comandi e le loro descrizioni sono in inglese in tutte le lingue.',
        colCommand: 'Comando',
        colDescription: 'Cosa fa',
      },
      settings: {
        heading: 'Impostazioni',
        body: 'Solo il GM può modificare le impostazioni. La maggior parte si può impostare anche nelle opzioni One-Click del Mod.',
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
        colNative: 'Nome nativo',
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
      macroExists: 'マクロは既に存在します',
      macroInstalled: 'マクロをインストールしました',
      invalidUsage: '無効な使い方',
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
      profiles: '設定済みプロファイル',
      tokenProfile: 'トークンのプロファイル',
      success: '成功',
      langSet: '言語を設定しました',
      langInvalid: '無効な言語',
      profileCreated: 'プロファイルを作成しました',
      profileUpdated: 'プロファイルを更新しました',
      profileDeleted: 'プロファイルを削除しました',
      profileRenamed: 'プロファイル名を変更しました',
      draftSubmitted: '下書きを提出しました',
      draftApproved: '下書きを承認しました',
      draftRejected: '下書きを却下しました',
      pendingDrafts: '保留中のプロファイル下書き',
      profileCreationMode: 'プロファイル作成モード',
      draftNotification: 'プロファイル下書きが保留中',
      welcome: 'A.D.A.M. へようこそ',
    },
    errors: {
      noTokenSelected:
        'トークンが選択されていません。先にトークンを選択してから、方向ボタンをクリックしてください。',
      noTokenSelectedStill: 'まだトークンが選択されていません。',
      noTokenSelectedPersistent: 'その粘り強さには感服します。まずトークンを選択してください。',
      tokenNotFound: '選択したトークンが見つかりませんでした。',
      missingDirection:
        '方向を指定してください。例: <code>!adam --move n</code><br><em>方向: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        '不明な方向: <strong>{value}</strong><br><br>有効な値: n, ne, e, se, s, sw, w, nw (または north, northeast などの完全な名前)',
      missingState: '状態を指定してください。<br>有効な値: {states}',
      invalidState: '不明な状態: <strong>{value}</strong><br><br>有効な値: {states}',
      missingAction:
        'アクションを指定してください。例: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        '不明なアクション: <strong>{value}</strong><br><br>既知のアクション: {actions}',
      accessDeniedConfig: '設定を変更できるのは GM のみです。',
      accessDeniedProfileAssign: 'プロファイルを割り当てられるのは GM のみです。',
      accessDeniedProfileRemove: 'プロファイルを外せるのは GM のみです。',
      accessDeniedMacro: 'マクロをインストールできるのは GM のみです。',
      accessDeniedReset: '設定をリセットできるのは GM のみです。',
      unknownCommand:
        '不明なコマンドです。使用できるコマンドの一覧は <code>!adam --help</code> で確認してください。',
      moveFailed: '移動に失敗しました。',
      gridSizeInvalid: 'グリッドサイズは 10 から 1000 (ピクセル) までの整数で指定してください。',
      moveDistanceInvalid: '移動距離は 1 から 20 (マス) までの整数で指定してください。',
      autoFaceInvalid: '自動向き変更の値は on または off で指定してください。',
      humourInvalid: 'ユーモアの値は on または off で指定してください。',
      langInvalid: '無効なロケールです。対応ロケール: {locales}',
      profileUsage:
        '使い方: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: '使い方: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'プロファイル <strong>{id}</strong> は存在しません。使用できるプロファイルは <code>!adam --profile list</code> で確認してください。',
      profileUnknownSub:
        '不明なプロファイルのサブコマンド: <strong>{sub}</strong><br><br>有効な値: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        '無効なプロファイル ID: <strong>{id}</strong>。英字、数字、ハイフン、アンダースコアのみ使用できます (最大 50 文字)。',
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
        '<strong>{id}</strong> の保留中の下書きは見つかりません。<code>!adam --profile draft</code> で提出してください。',
      profileGmOnly: 'プロファイルを作成できるのは GM のみです。',
      profileEditGmOnly: 'このプロファイルを変更できるのは GM のみです。',
      profileDeleteGmOnly: 'このプロファイルを削除できるのは GM のみです。',
      profileGlobalReadOnly:
        'プロファイル <strong>{id}</strong> はグローバルプロファイルのため、GM のみが変更できます。',
      profileNotOwned:
        'プロファイル <strong>{id}</strong> はあなたの所有ではないため、変更できません。',
      profileModeRequiresDraft:
        'このゲームでは、プロファイルの作成に GM の承認が必要です。<code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> で下書きを提出してください。',
      profileAssignNoControl:
        '個人プロファイルは、自分が操作できるトークンにのみ割り当てられます。',
      profileAssignNotOwned:
        '自分のプロファイルは、自分が操作できるトークンにのみ割り当てられます。プロファイル <strong>{id}</strong> は別のプレイヤーのものです。',
      profileCreationModeInvalid:
        '無効なプロファイル作成モードです。有効な値: gm-only, gm-approved, all-users',
      profileReviewGmOnly: '保留中の下書きを確認できるのは GM のみです。',
      profileApproveGmOnly: 'プロファイルの下書きを承認できるのは GM のみです。',
      profileRejectGmOnly: 'プロファイルの下書きを却下できるのは GM のみです。',
      invalidAnimSet: 'アニメーションセットは north または south で指定してください。',
      invalidSideNumber: 'サイド番号は正の整数 (1 以上) で指定してください。',
      noDrafts: '保留中のプロファイル下書きはありません。',
      profileDraftConflict:
        '<strong>{id}</strong> の保留中の下書きは既に存在し、別のプレイヤーのものです。',
      profileDraftNotGmApproved:
        '下書きを提出できるのは、プロファイル作成モードが <code>gm-approved</code> の場合のみです。',
      profileApproveConflict:
        '<strong>{id}</strong> という名前の有効なプロファイルが既に存在します。この下書きを承認する前に、そのプロファイルを削除してください。',
      macroExists: '「<strong>{name}</strong>」という名前のマクロは既に存在します。',
      showReadyMessageInvalid:
        '読み込み時の準備完了メッセージの値は on または off で指定してください。',
      simonUnknown:
        'Simon は次のやり方を知りません: <em>{command}</em><br><br>試してみてください: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> は <strong>{direction}</strong> を向きました。',
      stateSet: '<strong>{token}</strong> の状態を <strong>{state}</strong> に設定しました。',
      actionSet:
        '<strong>{token}</strong> のアクション: <strong>{action}</strong> → 状態: <strong>{state}</strong>。',
      profileAssigned:
        'プロファイル <strong>{id}</strong> を <strong>{token}</strong> に割り当てました。',
      profileRemoved: '<strong>{token}</strong> からプロファイルを外しました。',
      profileCreated: 'プロファイル <strong>{id}</strong> を作成しました。',
      profileSideSet: 'プロファイル <strong>{id}</strong>: {state}/{animSet} → サイド {number}。',
      profileRenamed:
        'プロファイル <strong>{id}</strong> の名前を <strong>{name}</strong> に変更しました。',
      profileDeleted: 'プロファイル <strong>{id}</strong> を削除しました。',
      profileDraftSubmitted:
        'プロファイル <strong>{id}</strong> の下書きを GM の承認待ちとして提出しました。',
      profileDraftApproved:
        'プロファイルの下書き <strong>{id}</strong> を承認し、有効なプロファイルに追加しました。',
      profileDraftRejected: 'プロファイルの下書き <strong>{id}</strong> を却下しました。',
      macroInstalled:
        'グローバルマクロ「<strong>{name}</strong>」を作成しました。すべてのプレイヤーに表示されます。',
      configUpdated: '設定を更新しました。',
      settingsReset: '<strong>設定を初期値にリセットしました。</strong>',
      langSet: '言語を {locale} に設定しました。',
    },
    settings: {
      gridSize: 'グリッドサイズ',
      gridSizeDesc: '1 マスあたり {size}px',
      moveDistance: '移動距離',
      moveDistanceDesc: '{squares} マス — 1 回の移動につき {pixels}px',
      autoFace: '移動時に自動で向きを変更',
      humour: 'ユーモア (イースターエッグ)',
      language: '言語',
      profileCreationMode: 'プロファイル作成モード',
      on: 'オン',
      off: 'オフ',
      showReadyMessage: {
        label: '読み込み時に準備完了メッセージを表示',
        desc: 'API サンドボックスが起動するたびに、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にささやきます。',
      },
      moreInHelp: 'すべてのコマンドと設定はヘルプのハンドアウトに載っています。',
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
        dash: 'ダッシュ',
        sneak: '忍び足',
        rage: '激怒',
        spellcasting: '呪文発動',
        help: '援護',
      },
    },
    info: {
      subtitle: '向きと移動のアニメーション',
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
      body: '<strong>A.D.A.M. {version}</strong> の準備ができました。トークンを選択してメニューを開くと、移動・向きの変更・アニメーションができます。プレイヤー用に ADAM-Menu マクロをインストールすることもできます。',
    },
    handout: {
      intro:
        'A.D.A.M. は、チャットコマンド、コントロールデッキのメニュー、または自分のジャーナル項目に置いたボタンで、トークンを移動・回転・アニメーションさせます。',
      commands: {
        heading: 'コマンド',
        note: 'コマンドとその説明は、どの言語でも英語で表示されます。',
        colCommand: 'コマンド',
        colDescription: '機能',
      },
      settings: {
        heading: '設定',
        body: '設定を変更できるのは GM のみです。ほとんどの設定は Mod のワンクリック設定でも変更できます。',
        colSetting: '設定',
        colCommand: 'コマンド',
        colDefault: '初期値',
      },
      languages: {
        heading: '言語',
        body: '!adam --config language <code> で言語を選びます。',
        switch: 'コードをクリックするとその言語に切り替わります。',
        colCode: 'コード',
        colName: '言語',
        colNative: '現地語名',
      },
    },
  };

  const TRANSLATION$8 = {
    titles: {
      error: '오류',
      noTokenSelected: '선택된 토큰 없음',
      tokenError: '토큰 오류',
      missingDirection: '방향 누락',
      invalidDirection: '잘못된 방향',
      missingState: '상태 누락',
      invalidState: '잘못된 상태',
      missingAction: '행동 누락',
      invalidAction: '잘못된 행동',
      accessDenied: '접근 거부',
      invalidValue: '잘못된 값',
      unknownCommand: '알 수 없는 명령어',
      moveError: '이동 오류',
      macroExists: '매크로가 이미 있음',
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
      success: '성공',
      langSet: '언어 설정됨',
      langInvalid: '잘못된 언어',
      profileCreated: '프로필 생성됨',
      profileUpdated: '프로필 업데이트됨',
      profileDeleted: '프로필 삭제됨',
      profileRenamed: '프로필 이름 변경됨',
      draftSubmitted: '초안 제출됨',
      draftApproved: '초안 승인됨',
      draftRejected: '초안 거부됨',
      pendingDrafts: '대기 중인 프로필 초안',
      profileCreationMode: '프로필 생성 모드',
      draftNotification: '프로필 초안 대기 중',
      welcome: 'A.D.A.M.에 오신 것을 환영합니다',
    },
    errors: {
      noTokenSelected: '선택된 토큰이 없습니다. 먼저 토큰을 선택한 다음 방향 버튼을 클릭하세요.',
      noTokenSelectedStill: '아직도 선택된 토큰이 없습니다.',
      noTokenSelectedPersistent: '그 끈기에 감탄했습니다. 먼저 토큰을 선택하세요.',
      tokenNotFound: '선택한 토큰을 찾을 수 없습니다.',
      missingDirection:
        '방향을 지정하세요. 예: <code>!adam --move n</code><br><em>방향: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        '알 수 없는 방향: <strong>{value}</strong><br><br>유효한 값: n, ne, e, se, s, sw, w, nw (또는 north, northeast 같은 전체 이름)',
      missingState: '상태를 지정하세요.<br>유효한 값: {states}',
      invalidState: '알 수 없는 상태: <strong>{value}</strong><br><br>유효한 값: {states}',
      missingAction: '행동을 지정하세요. 예: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction: '알 수 없는 행동: <strong>{value}</strong><br><br>알려진 행동: {actions}',
      accessDeniedConfig: '설정 변경은 GM만 할 수 있습니다.',
      accessDeniedProfileAssign: '프로필 할당은 GM만 할 수 있습니다.',
      accessDeniedProfileRemove: '프로필 해제는 GM만 할 수 있습니다.',
      accessDeniedMacro: '매크로 설치는 GM만 할 수 있습니다.',
      accessDeniedReset: '설정 초기화는 GM만 할 수 있습니다.',
      unknownCommand:
        '알 수 없는 명령어입니다. 사용 가능한 명령어 목록은 <code>!adam --help</code>로 확인하세요.',
      moveFailed: '이동하지 못했습니다.',
      gridSizeInvalid: '그리드 크기는 10에서 1000 사이의 정수(픽셀)여야 합니다.',
      moveDistanceInvalid: '이동 거리는 1에서 20 사이의 정수(칸)여야 합니다.',
      autoFaceInvalid: '자동 방향 전환 값은 on 또는 off여야 합니다.',
      humourInvalid: '유머 값은 on 또는 off여야 합니다.',
      langInvalid: '잘못된 로캘입니다. 지원되는 로캘: {locales}',
      profileUsage:
        '사용법: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: '사용법: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        '<strong>{id}</strong> 프로필이 없습니다. 사용 가능한 프로필은 <code>!adam --profile list</code>로 확인하세요.',
      profileUnknownSub:
        '알 수 없는 프로필 하위 명령어: <strong>{sub}</strong><br><br>유효한 값: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        '잘못된 프로필 ID: <strong>{id}</strong>. 영문자, 숫자, 하이픈, 밑줄만 사용할 수 있습니다(최대 50자).',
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
        '<strong>{id}</strong>에 대해 대기 중인 초안이 없습니다. <code>!adam --profile draft</code>로 제출하세요.',
      profileGmOnly: '프로필 생성은 GM만 할 수 있습니다.',
      profileEditGmOnly: '이 프로필은 GM만 수정할 수 있습니다.',
      profileDeleteGmOnly: '이 프로필은 GM만 삭제할 수 있습니다.',
      profileGlobalReadOnly:
        '<strong>{id}</strong> 프로필은 전역 프로필이므로 GM만 수정할 수 있습니다.',
      profileNotOwned: '<strong>{id}</strong> 프로필의 소유자가 아니므로 수정할 수 없습니다.',
      profileModeRequiresDraft:
        '이 게임에서는 프로필을 만들려면 GM의 승인이 필요합니다. <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>로 초안을 제출하세요.',
      profileAssignNoControl: '개인 프로필은 내가 조종하는 토큰에만 할당할 수 있습니다.',
      profileAssignNotOwned:
        '내 프로필은 내가 조종하는 토큰에만 할당할 수 있습니다. <strong>{id}</strong> 프로필은 다른 플레이어의 것입니다.',
      profileCreationModeInvalid:
        '잘못된 프로필 생성 모드입니다. 유효한 값: gm-only, gm-approved, all-users',
      profileReviewGmOnly: '대기 중인 초안은 GM만 검토할 수 있습니다.',
      profileApproveGmOnly: '프로필 초안은 GM만 승인할 수 있습니다.',
      profileRejectGmOnly: '프로필 초안은 GM만 거부할 수 있습니다.',
      invalidAnimSet: '애니메이션 세트는 north 또는 south여야 합니다.',
      invalidSideNumber: '면 번호는 양의 정수(1 이상)여야 합니다.',
      noDrafts: '대기 중인 프로필 초안이 없습니다.',
      profileDraftConflict:
        '<strong>{id}</strong>에 대해 대기 중인 초안이 이미 있으며, 다른 플레이어의 것입니다.',
      profileDraftNotGmApproved:
        '초안 제출은 프로필 생성 모드가 <code>gm-approved</code>일 때만 사용할 수 있습니다.',
      profileApproveConflict:
        '<strong>{id}</strong>라는 이름의 활성 프로필이 이미 있습니다. 이 초안을 승인하기 전에 먼저 삭제하세요.',
      macroExists: "'<strong>{name}</strong>'라는 이름의 매크로가 이미 있습니다.",
      showReadyMessageInvalid: '준비 메시지 표시 값은 on 또는 off여야 합니다.',
      simonUnknown:
        'Simon은 이걸 할 줄 모릅니다: <em>{command}</em><br><br>이렇게 해 보세요: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong>이(가) 이제 <strong>{direction}</strong> 방향을 바라봅니다.',
      stateSet: '<strong>{token}</strong>의 상태를 <strong>{state}</strong>(으)로 설정했습니다.',
      actionSet:
        '<strong>{token}</strong> 행동: <strong>{action}</strong> → 상태: <strong>{state}</strong>.',
      profileAssigned: '<strong>{id}</strong> 프로필을 <strong>{token}</strong>에 할당했습니다.',
      profileRemoved: '<strong>{token}</strong>에서 프로필을 해제했습니다.',
      profileCreated: '<strong>{id}</strong> 프로필을 만들었습니다.',
      profileSideSet: '<strong>{id}</strong> 프로필: {state}/{animSet} → {number}번 면.',
      profileRenamed:
        '<strong>{id}</strong> 프로필의 이름을 <strong>{name}</strong>(으)로 바꿨습니다.',
      profileDeleted: '<strong>{id}</strong> 프로필을 삭제했습니다.',
      profileDraftSubmitted: '<strong>{id}</strong> 프로필 초안을 GM 승인을 위해 제출했습니다.',
      profileDraftApproved:
        '<strong>{id}</strong> 프로필 초안이 승인되어 활성 프로필에 추가되었습니다.',
      profileDraftRejected: '<strong>{id}</strong> 프로필 초안이 거부되었습니다.',
      macroInstalled:
        "전역 매크로 '<strong>{name}</strong>'을(를) 만들었습니다. 모든 플레이어가 볼 수 있습니다.",
      configUpdated: '설정을 업데이트했습니다.',
      settingsReset: '<strong>설정을 기본값으로 초기화했습니다.</strong>',
      langSet: '언어를 {locale}(으)로 설정했습니다.',
    },
    settings: {
      gridSize: '그리드 크기',
      gridSizeDesc: '한 칸당 {size}px',
      moveDistance: '이동 거리',
      moveDistanceDesc: '{squares}칸 — 이동당 {pixels}px',
      autoFace: '이동 시 자동 방향 전환',
      humour: '유머 (이스터 에그)',
      language: '언어',
      profileCreationMode: '프로필 생성 모드',
      on: '켜기',
      off: '끄기',
      showReadyMessage: {
        label: '불러올 때 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      },
      moreInHelp: '모든 명령어와 설정은 도움말 핸드아웃에 있습니다.',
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
        '승인하려면 !adam --profile approve &lt;id&gt;, 거부하려면 reject &lt;id&gt;를 사용하세요.',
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
      subtitle: '방향과 이동 애니메이션',
      versionLabel: '버전',
      updatedLabel: '업데이트',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>SIMON 기반.<br>절대 Simon이라는 이름이 아닙니다.',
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
      body: '<strong>A.D.A.M. {version}</strong> 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> 준비 완료. 토큰을 선택하고 메뉴를 열어 이동, 방향 전환, 애니메이션을 하거나, 플레이어를 위해 ADAM-Menu 매크로를 설치하세요.',
    },
    handout: {
      intro:
        'A.D.A.M.은 채팅 명령어, 컨트롤 데크 메뉴, 또는 직접 만든 저널 항목의 버튼으로 토큰을 이동하고, 돌리고, 애니메이션합니다.',
      commands: {
        heading: '명령어',
        note: '명령어와 설명은 모든 언어에서 영어로 표시됩니다.',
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
        colNative: '고유 이름',
      },
    },
  };

  const TRANSLATION$7 = {
    titles: {
      error: 'Błąd',
      noTokenSelected: 'Nie wybrano tokena',
      tokenError: 'Błąd tokena',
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
      tokenProfile: 'Profil tokena',
      success: 'Sukces',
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
        'Nie wybrano tokena. Najpierw wybierz token, a następnie kliknij przycisk kierunku.',
      noTokenSelectedStill: 'Nadal nie wybrano tokena.',
      noTokenSelectedPersistent: 'Podziwiam twoją wytrwałość. Najpierw wybierz token.',
      tokenNotFound: 'Nie można znaleźć wybranego tokena.',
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
        'Profile osobiste możesz przypisywać tylko do tokenów, które kontrolujesz.',
      profileAssignNotOwned:
        'Własne profile możesz przypisywać tylko do tokenów, które kontrolujesz. Profil <strong>{id}</strong> należy do innego gracza.',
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
      showReadyMessageInvalid: 'Wartość pokazywania komunikatu gotowości musi wynosić: on lub off.',
      simonUnknown:
        'Simon nie wie, jak to zrobić: <em>{command}</em><br><br>Spróbuj: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> jest teraz zwrócony na <strong>{direction}</strong>.',
      stateSet: 'Stan tokena <strong>{token}</strong> ustawiono na <strong>{state}</strong>.',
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
      moreInHelp: 'Wszystkie polecenia i ustawienia znajdziesz w notatce Pomoc.',
    },
    profiles: {
      none: 'Nie skonfigurowano żadnych profili animowanych tokenów.',
      noProfile: 'Wybrany token nie ma przypisanego profilu.',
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
        idle: 'Bezczynność',
        combat: 'Walka',
        walk: 'Chód',
        dash: 'Sprint',
        sneak: 'Skradanie',
        rage: 'Szał',
        spellcasting: 'Rzucanie czarów',
        help: 'Pomoc',
      },
    },
    info: {
      subtitle: 'Animowany kierunek i ruch',
      versionLabel: 'Wersja',
      updatedLabel: 'Aktualizacja',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Napędzany przez SIMON.<br>Zdecydowanie nie nazywa się Simon.',
      ready: 'MOD GOTOWY',
    },
    buttons: {
      menu: 'Menu',
      help: 'Pomoc',
      settings: 'Ustawienia',
      hideReady: 'Ukryj przy wczytaniu',
      installMacro: 'Zainstaluj makro',
      helpHandout: 'Otwórz notatkę Pomoc',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> jest gotowy.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> jest gotowy. Wybierz token i otwórz menu, aby go przesuwać, obracać i animować, albo zainstaluj makro ADAM-Menu dla graczy.',
    },
    handout: {
      intro:
        'A.D.A.M. przesuwa, obraca i animuje tokeny za pomocą poleceń czatu, menu panelu sterowania lub przycisków w twoich własnych wpisach dziennika.',
      commands: {
        heading: 'Polecenia',
        note: 'Polecenia i ich opisy są w każdym języku po angielsku.',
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
        switch: 'Kliknij kod, aby przełączyć na ten język.',
        colCode: 'Kod',
        colName: 'Język',
        colNative: 'Nazwa rodzima',
      },
    },
  };

  const TRANSLATION$6 = {
    titles: {
      error: 'Erro',
      noTokenSelected: 'Nenhum token selecionado',
      tokenError: 'Erro de token',
      missingDirection: 'Direção em falta',
      invalidDirection: 'Direção inválida',
      missingState: 'Estado em falta',
      invalidState: 'Estado inválido',
      missingAction: 'Ação em falta',
      invalidAction: 'Ação inválida',
      accessDenied: 'Acesso negado',
      invalidValue: 'Valor inválido',
      unknownCommand: 'Comando desconhecido',
      moveError: 'Erro de movimento',
      macroExists: 'A macro já existe',
      macroInstalled: 'Macro instalada',
      invalidUsage: 'Utilização inválida',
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
      success: 'Sucesso',
      langSet: 'Idioma definido',
      langInvalid: 'Idioma inválido',
      profileCreated: 'Perfil criado',
      profileUpdated: 'Perfil atualizado',
      profileDeleted: 'Perfil eliminado',
      profileRenamed: 'Perfil renomeado',
      draftSubmitted: 'Rascunho enviado',
      draftApproved: 'Rascunho aprovado',
      draftRejected: 'Rascunho rejeitado',
      pendingDrafts: 'Rascunhos de perfil pendentes',
      profileCreationMode: 'Modo de criação de perfis',
      draftNotification: 'Rascunho de perfil pendente',
      welcome: 'Bem-vindo ao A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Nenhum token selecionado. Selecione primeiro um token e depois clique num botão de direção.',
      noTokenSelectedStill: 'Continua sem nenhum token selecionado.',
      noTokenSelectedPersistent: 'Admiro a sua persistência. Selecione primeiro um token.',
      tokenNotFound: 'Não foi possível encontrar o token selecionado.',
      missingDirection:
        'Indique uma direção. Exemplo: <code>!adam --move n</code><br><em>Direções: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Direção desconhecida: <strong>{value}</strong><br><br>Válidas: n, ne, e, se, s, sw, w, nw (ou nomes completos como north, northeast)',
      missingState: 'Indique um estado.<br>Válidos: {states}',
      invalidState: 'Estado desconhecido: <strong>{value}</strong><br><br>Válidos: {states}',
      missingAction: 'Indique uma ação. Exemplos: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Ação desconhecida: <strong>{value}</strong><br><br>Ações conhecidas: {actions}',
      accessDeniedConfig: 'Só o GM pode alterar as definições.',
      accessDeniedProfileAssign: 'Só o GM pode atribuir perfis.',
      accessDeniedProfileRemove: 'Só o GM pode retirar perfis.',
      accessDeniedMacro: 'Só o GM pode instalar macros.',
      accessDeniedReset: 'Só o GM pode repor as definições.',
      unknownCommand:
        'Comando desconhecido. Experimente <code>!adam --help</code> para ver a lista de comandos disponíveis.',
      moveFailed: 'O movimento falhou.',
      gridSizeInvalid: 'O tamanho da grelha tem de ser um número inteiro entre 10 e 1000 (píxeis).',
      moveDistanceInvalid:
        'A distância de movimento tem de ser um número inteiro entre 1 e 20 (quadrados).',
      autoFaceInvalid: 'O valor de orientação automática tem de ser: on ou off.',
      humourInvalid: 'O valor de humor tem de ser: on ou off.',
      langInvalid: 'Código de idioma inválido. Suportados: {locales}',
      profileUsage:
        'Utilização: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Utilização: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'O perfil <strong>{id}</strong> não existe. Utilize <code>!adam --profile list</code> para ver os perfis disponíveis.',
      profileUnknownSub:
        'Subcomando de perfil desconhecido: <strong>{sub}</strong><br><br>Válidos: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'ID de perfil inválido: <strong>{id}</strong>. Utilize apenas letras, números, hífenes e sublinhados (máximo de 50 caracteres).',
      profileAlreadyExists:
        'O perfil <strong>{id}</strong> já existe. Utilize <code>!adam --profile edit-side</code> para o modificar ou elimine-o primeiro.',
      profileNotFound: 'Perfil <strong>{id}</strong> não encontrado.',
      profileCreateUsage:
        'Utilização: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileEditSideUsage:
        'Utilização: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileRenameUsage:
        'Utilização: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDeleteUsage: 'Utilização: <code>!adam --profile delete &lt;profileId&gt;</code>',
      profileDraftUsage:
        'Utilização: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
      profileDraftSideUsage:
        'Utilização: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
      profileDraftNotFound:
        'Não foi encontrado nenhum rascunho pendente para <strong>{id}</strong>. Envie um com <code>!adam --profile draft</code>.',
      profileGmOnly: 'Só o GM pode criar perfis.',
      profileEditGmOnly: 'Só o GM pode modificar este perfil.',
      profileDeleteGmOnly: 'Só o GM pode eliminar este perfil.',
      profileGlobalReadOnly:
        'O perfil <strong>{id}</strong> é um perfil global e só pode ser modificado pelo GM.',
      profileNotOwned: 'Não é o dono do perfil <strong>{id}</strong> e não o pode modificar.',
      profileModeRequiresDraft:
        'Neste jogo, a criação de perfis requer a aprovação do GM. Utilize <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> para enviar um rascunho.',
      profileAssignNoControl: 'Só pode atribuir perfis pessoais a tokens que controla.',
      profileAssignNotOwned:
        'Só pode atribuir os seus próprios perfis a tokens que controla. O perfil <strong>{id}</strong> pertence a outro jogador.',
      profileCreationModeInvalid:
        'Modo de criação de perfis inválido. Válidos: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Só o GM pode rever rascunhos pendentes.',
      profileApproveGmOnly: 'Só o GM pode aprovar rascunhos de perfil.',
      profileRejectGmOnly: 'Só o GM pode rejeitar rascunhos de perfil.',
      invalidAnimSet: 'O conjunto de animação tem de ser: north ou south.',
      invalidSideNumber: 'O número do lado tem de ser um número inteiro positivo (1 ou superior).',
      noDrafts: 'Não há rascunhos de perfil pendentes.',
      profileDraftConflict:
        'Já existe um rascunho pendente para <strong>{id}</strong> e pertence a outro jogador.',
      profileDraftNotGmApproved:
        'O envio de rascunhos só está disponível quando o modo de criação de perfis é <code>gm-approved</code>.',
      profileApproveConflict:
        'Já existe um perfil ativo chamado <strong>{id}</strong>. Elimine-o antes de aprovar este rascunho.',
      macroExists: "Já existe uma macro chamada '<strong>{name}</strong>'.",
      showReadyMessageInvalid: 'O valor de mostrar a mensagem de pronto tem de ser: on ou off.',
      simonUnknown:
        'O Simon não sabe fazer isto: <em>{command}</em><br><br>Experimente: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> está agora virado para <strong>{direction}</strong>.',
      stateSet: 'Estado de <strong>{token}</strong> definido como <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> – ação: <strong>{action}</strong> → estado: <strong>{state}</strong>.',
      profileAssigned: 'Perfil <strong>{id}</strong> atribuído a <strong>{token}</strong>.',
      profileRemoved: 'Perfil retirado de <strong>{token}</strong>.',
      profileCreated: 'Perfil <strong>{id}</strong> criado.',
      profileSideSet: 'Perfil <strong>{id}</strong>: {state}/{animSet} → lado {number}.',
      profileRenamed: 'Perfil <strong>{id}</strong> renomeado para <strong>{name}</strong>.',
      profileDeleted: 'Perfil <strong>{id}</strong> eliminado.',
      profileDraftSubmitted:
        'Rascunho do perfil <strong>{id}</strong> enviado para aprovação do GM.',
      profileDraftApproved:
        'Rascunho de perfil <strong>{id}</strong> aprovado e adicionado aos perfis ativos.',
      profileDraftRejected: 'O rascunho de perfil <strong>{id}</strong> foi rejeitado.',
      macroInstalled:
        "A macro global '<strong>{name}</strong>' foi criada e está visível para todos os jogadores.",
      configUpdated: 'Definições atualizadas.',
      settingsReset: '<strong>As definições foram repostas para os valores de fábrica.</strong>',
      langSet: 'Idioma definido como {locale}.',
    },
    settings: {
      gridSize: 'Tamanho da grelha',
      gridSizeDesc: '{size}px por quadrado',
      moveDistance: 'Distância de movimento',
      moveDistanceDesc: '{squares} quadrado(s) — {pixels}px por movimento',
      autoFace: 'Orientação automática ao mover',
      humour: 'Humor (easter eggs)',
      language: 'Idioma',
      profileCreationMode: 'Modo de criação de perfis',
      on: 'Ligado',
      off: 'Desligado',
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao GM um cartão curto com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
      },
      moreInHelp: 'O folheto de Ajuda lista todos os comandos e definições.',
    },
    profiles: {
      none: 'Não há perfis de token animado configurados.',
      noProfile: 'O token selecionado não tem nenhum perfil atribuído.',
      id: 'ID do perfil',
      displayName: 'Nome a mostrar',
      mappedStates: 'Estados mapeados',
      noneValue: '(nenhum)',
      personal: 'pessoal',
      owner: 'Dono',
      submittedBy: 'enviado por',
      approveHint:
        'Utilize !adam --profile approve &lt;id&gt; para aprovar ou reject &lt;id&gt; para rejeitar.',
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
        dash: 'Corrida',
        sneak: 'Furtivo',
        rage: 'Fúria',
        spellcasting: 'Conjurar',
        help: 'Ajudar',
      },
    },
    info: {
      subtitle: 'Direção e movimento animados',
      versionLabel: 'Versão',
      updatedLabel: 'Atualizado',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Movido a SIMON.<br>Definitivamente não se chama Simon.',
      ready: 'MOD PRONTO',
    },
    buttons: {
      menu: 'Menu',
      help: 'Ajuda',
      settings: 'Definições',
      hideReady: 'Ocultar ao carregar',
      installMacro: 'Instalar macro',
      helpHandout: 'Abrir o folheto de Ajuda',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> está pronto. Selecione um token e abra o menu para o mover, orientar e animar, ou instale a macro ADAM-Menu para os seus jogadores.',
    },
    handout: {
      intro:
        'O A.D.A.M. move, roda e anima tokens com comandos de chat, o menu do painel de controlo ou botões nas suas próprias entradas do diário.',
      commands: {
        heading: 'Comandos',
        note: 'Os comandos e as suas descrições estão em inglês em todos os idiomas.',
        colCommand: 'Comando',
        colDescription: 'O que faz',
      },
      settings: {
        heading: 'Definições',
        body: 'Só o GM pode alterar as definições. A maioria também pode ser definida nas opções One-Click do Mod.',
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
        colNative: 'Nome nativo',
      },
    },
  };

  const TRANSLATION$5 = {
    titles: {
      error: 'Erro',
      noTokenSelected: 'Nenhum token selecionado',
      tokenError: 'Erro de token',
      missingDirection: 'Direção ausente',
      invalidDirection: 'Direção inválida',
      missingState: 'Estado ausente',
      invalidState: 'Estado inválido',
      missingAction: 'Ação ausente',
      invalidAction: 'Ação inválida',
      accessDenied: 'Acesso negado',
      invalidValue: 'Valor inválido',
      unknownCommand: 'Comando desconhecido',
      moveError: 'Erro de movimento',
      macroExists: 'A macro já existe',
      macroInstalled: 'Macro instalada',
      invalidUsage: 'Uso inválido',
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
      success: 'Sucesso',
      langSet: 'Idioma definido',
      langInvalid: 'Idioma inválido',
      profileCreated: 'Perfil criado',
      profileUpdated: 'Perfil atualizado',
      profileDeleted: 'Perfil excluído',
      profileRenamed: 'Perfil renomeado',
      draftSubmitted: 'Rascunho enviado',
      draftApproved: 'Rascunho aprovado',
      draftRejected: 'Rascunho rejeitado',
      pendingDrafts: 'Rascunhos de perfil pendentes',
      profileCreationMode: 'Modo de criação de perfis',
      draftNotification: 'Rascunho de perfil pendente',
      welcome: 'Bem-vindo ao A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'Nenhum token selecionado. Selecione um token primeiro e depois clique em um botão de direção.',
      noTokenSelectedStill: 'Ainda nenhum token selecionado.',
      noTokenSelectedPersistent: 'Admiro sua persistência. Selecione um token primeiro.',
      tokenNotFound: 'Não foi possível encontrar o token selecionado.',
      missingDirection:
        'Informe uma direção. Exemplo: <code>!adam --move n</code><br><em>Direções: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Direção desconhecida: <strong>{value}</strong><br><br>Válidas: n, ne, e, se, s, sw, w, nw (ou nomes completos como north, northeast)',
      missingState: 'Informe um estado.<br>Válidos: {states}',
      invalidState: 'Estado desconhecido: <strong>{value}</strong><br><br>Válidos: {states}',
      missingAction: 'Informe uma ação. Exemplos: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Ação desconhecida: <strong>{value}</strong><br><br>Ações conhecidas: {actions}',
      accessDeniedConfig: 'Só o GM pode alterar as configurações.',
      accessDeniedProfileAssign: 'Só o GM pode atribuir perfis.',
      accessDeniedProfileRemove: 'Só o GM pode remover perfis.',
      accessDeniedMacro: 'Só o GM pode instalar macros.',
      accessDeniedReset: 'Só o GM pode redefinir as configurações.',
      unknownCommand:
        'Comando desconhecido. Tente <code>!adam --help</code> para ver a lista de comandos disponíveis.',
      moveFailed: 'O movimento falhou.',
      gridSizeInvalid: 'O tamanho da grade deve ser um número inteiro entre 10 e 1000 (pixels).',
      moveDistanceInvalid:
        'A distância de movimento deve ser um número inteiro entre 1 e 20 (quadrados).',
      autoFaceInvalid: 'O valor de orientação automática deve ser: on ou off.',
      humourInvalid: 'O valor de humor deve ser: on ou off.',
      langInvalid: 'Código de idioma inválido. Suportados: {locales}',
      profileUsage:
        'Uso: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Uso: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'O perfil <strong>{id}</strong> não existe. Use <code>!adam --profile list</code> para ver os perfis disponíveis.',
      profileUnknownSub:
        'Subcomando de perfil desconhecido: <strong>{sub}</strong><br><br>Válidos: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'ID de perfil inválido: <strong>{id}</strong>. Use apenas letras, números, hifens e sublinhados (máximo de 50 caracteres).',
      profileAlreadyExists:
        'O perfil <strong>{id}</strong> já existe. Use <code>!adam --profile edit-side</code> para modificá-lo ou exclua-o primeiro.',
      profileNotFound: 'Perfil <strong>{id}</strong> não encontrado.',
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
        'Nenhum rascunho pendente encontrado para <strong>{id}</strong>. Envie um com <code>!adam --profile draft</code>.',
      profileGmOnly: 'Só o GM pode criar perfis.',
      profileEditGmOnly: 'Só o GM pode modificar este perfil.',
      profileDeleteGmOnly: 'Só o GM pode excluir este perfil.',
      profileGlobalReadOnly:
        'O perfil <strong>{id}</strong> é um perfil global e só pode ser modificado pelo GM.',
      profileNotOwned: 'Você não é o dono do perfil <strong>{id}</strong> e não pode modificá-lo.',
      profileModeRequiresDraft:
        'Neste jogo, a criação de perfis requer aprovação do GM. Use <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> para enviar um rascunho.',
      profileAssignNoControl: 'Você só pode atribuir perfis pessoais a tokens que você controla.',
      profileAssignNotOwned:
        'Você só pode atribuir seus próprios perfis a tokens que você controla. O perfil <strong>{id}</strong> pertence a outro jogador.',
      profileCreationModeInvalid:
        'Modo de criação de perfis inválido. Válidos: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Só o GM pode revisar rascunhos pendentes.',
      profileApproveGmOnly: 'Só o GM pode aprovar rascunhos de perfil.',
      profileRejectGmOnly: 'Só o GM pode rejeitar rascunhos de perfil.',
      invalidAnimSet: 'O conjunto de animação deve ser: north ou south.',
      invalidSideNumber: 'O número do lado deve ser um número inteiro positivo (1 ou maior).',
      noDrafts: 'Nenhum rascunho de perfil pendente.',
      profileDraftConflict:
        'Já existe um rascunho pendente para <strong>{id}</strong>, e ele pertence a outro jogador.',
      profileDraftNotGmApproved:
        'O envio de rascunhos só está disponível quando o modo de criação de perfis é <code>gm-approved</code>.',
      profileApproveConflict:
        'Já existe um perfil ativo chamado <strong>{id}</strong>. Exclua-o antes de aprovar este rascunho.',
      macroExists: "Já existe uma macro chamada '<strong>{name}</strong>'.",
      showReadyMessageInvalid: 'O valor de mostrar a mensagem de pronto deve ser: on ou off.',
      simonUnknown:
        'Simon não sabe fazer isso: <em>{command}</em><br><br>Tente: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> agora está virado para <strong>{direction}</strong>.',
      stateSet: 'Estado de <strong>{token}</strong> definido como <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> – ação: <strong>{action}</strong> → estado: <strong>{state}</strong>.',
      profileAssigned: 'Perfil <strong>{id}</strong> atribuído a <strong>{token}</strong>.',
      profileRemoved: 'Perfil removido de <strong>{token}</strong>.',
      profileCreated: 'Perfil <strong>{id}</strong> criado.',
      profileSideSet: 'Perfil <strong>{id}</strong>: {state}/{animSet} → lado {number}.',
      profileRenamed: 'Perfil <strong>{id}</strong> renomeado para <strong>{name}</strong>.',
      profileDeleted: 'Perfil <strong>{id}</strong> excluído.',
      profileDraftSubmitted:
        'Rascunho do perfil <strong>{id}</strong> enviado para aprovação do GM.',
      profileDraftApproved:
        'Rascunho de perfil <strong>{id}</strong> aprovado e adicionado aos perfis ativos.',
      profileDraftRejected: 'O rascunho de perfil <strong>{id}</strong> foi rejeitado.',
      macroInstalled:
        "A macro global '<strong>{name}</strong>' foi criada e está visível para todos os jogadores.",
      configUpdated: 'Configurações atualizadas.',
      settingsReset:
        '<strong>As configurações foram redefinidas para os padrões de fábrica.</strong>',
      langSet: 'Idioma definido como {locale}.',
    },
    settings: {
      gridSize: 'Tamanho da grade',
      gridSizeDesc: '{size}px por quadrado',
      moveDistance: 'Distância de movimento',
      moveDistanceDesc: '{squares} quadrado(s) — {pixels}px por movimento',
      autoFace: 'Orientação automática ao mover',
      humour: 'Humor (easter eggs)',
      language: 'Idioma',
      profileCreationMode: 'Modo de criação de perfis',
      on: 'Ligado',
      off: 'Desligado',
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao GM um cartão curto com os botões Menu, Ajuda e Configurações sempre que o sandbox da API inicia.',
      },
      moreInHelp: 'O handout de Ajuda lista todos os comandos e configurações.',
    },
    profiles: {
      none: 'Nenhum perfil de token animado configurado.',
      noProfile: 'O token selecionado não tem perfil atribuído.',
      id: 'ID do perfil',
      displayName: 'Nome de exibição',
      mappedStates: 'Estados mapeados',
      noneValue: '(nenhum)',
      personal: 'pessoal',
      owner: 'Dono',
      submittedBy: 'enviado por',
      approveHint:
        'Use !adam --profile approve &lt;id&gt; para aprovar ou reject &lt;id&gt; para rejeitar.',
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
      config: 'Configurações',
      states: {
        idle: 'Parado',
        combat: 'Combate',
        walk: 'Andar',
        dash: 'Disparada',
        sneak: 'Furtivo',
        rage: 'Fúria',
        spellcasting: 'Conjurar',
        help: 'Ajudar',
      },
    },
    info: {
      subtitle: 'Direção e movimento animados',
      versionLabel: 'Versão',
      updatedLabel: 'Atualizado',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Movido a SIMON.<br>Definitivamente não se chama Simon.',
      ready: 'MOD PRONTO',
    },
    buttons: {
      menu: 'Menu',
      help: 'Ajuda',
      settings: 'Configurações',
      hideReady: 'Ocultar ao carregar',
      installMacro: 'Instalar macro',
      helpHandout: 'Abrir o handout de Ajuda',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que o sandbox da API iniciar, ative "{setting}" em Configurações.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> está pronto. Selecione um token e abra o menu para movê-lo, orientá-lo e animá-lo, ou instale a macro ADAM-Menu para seus jogadores.',
    },
    handout: {
      intro:
        'O A.D.A.M. move, gira e anima tokens com comandos de chat, o menu do painel de controle ou botões nas suas próprias entradas do diário.',
      commands: {
        heading: 'Comandos',
        note: 'Os comandos e suas descrições ficam em inglês em todos os idiomas.',
        colCommand: 'Comando',
        colDescription: 'O que faz',
      },
      settings: {
        heading: 'Configurações',
        body: 'Só o GM pode alterar as configurações. A maioria também pode ser definida nas opções One-Click do Mod.',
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
        colNative: 'Nome nativo',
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
      invalidUsage: 'Неверное использование',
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
      accessDeniedConfig: 'Менять настройки может только ведущий.',
      accessDeniedProfileAssign: 'Назначать профили может только ведущий.',
      accessDeniedProfileRemove: 'Снимать профили может только ведущий.',
      accessDeniedMacro: 'Устанавливать макросы может только ведущий.',
      accessDeniedReset: 'Сбрасывать настройки может только ведущий.',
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
      profileGmOnly: 'Создавать профили может только ведущий.',
      profileEditGmOnly: 'Изменять этот профиль может только ведущий.',
      profileDeleteGmOnly: 'Удалять этот профиль может только ведущий.',
      profileGlobalReadOnly:
        'Профиль <strong>{id}</strong> — глобальный, изменять его может только ведущий.',
      profileNotOwned: 'Вы не владелец профиля <strong>{id}</strong> и не можете его изменять.',
      profileModeRequiresDraft:
        'В этой игре для создания профиля нужно одобрение ведущего. Отправьте черновик командой <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl:
        'Личные профили можно назначать только токенам, которыми вы управляете.',
      profileAssignNotOwned:
        'Свои профили можно назначать только токенам, которыми вы управляете. Профиль <strong>{id}</strong> принадлежит другому игроку.',
      profileCreationModeInvalid:
        'Неверный режим создания профилей. Допустимо: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Просматривать черновики на рассмотрении может только ведущий.',
      profileApproveGmOnly: 'Одобрять черновики профилей может только ведущий.',
      profileRejectGmOnly: 'Отклонять черновики профилей может только ведущий.',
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
        'Черновик профиля <strong>{id}</strong> отправлен ведущему на одобрение.',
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
        desc: 'При каждом запуске песочницы API шепчет ведущему короткую карточку с кнопками Меню, Справка и Настройки.',
      },
      moreInHelp: 'В раздаточном материале «Справка» перечислены все команды и настройки.',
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
        walk: 'Шаг',
        dash: 'Рывок',
        sneak: 'Скрытность',
        rage: 'Ярость',
        spellcasting: 'Заклинание',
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
      helpHandout: 'Открыть справку',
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
        note: 'Команды и их описания на всех языках даны на английском.',
        colCommand: 'Команда',
        colDescription: 'Что делает',
      },
      settings: {
        heading: 'Настройки',
        body: 'Менять настройки может только ведущий. Большинство из них также можно задать в параметрах One-Click мода.',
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
        colNative: 'Родное название',
      },
    },
  };

  const TRANSLATION$3 = {
    titles: {
      error: 'Error',
      noTokenSelected: 'Ningún token seleccionado',
      tokenError: 'Error de token',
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
      invalidUsage: 'Uso no válido',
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
      tokenProfile: 'Perfil del token',
      success: 'Hecho',
      langSet: 'Idioma establecido',
      langInvalid: 'Idioma no válido',
      profileCreated: 'Perfil creado',
      profileUpdated: 'Perfil actualizado',
      profileDeleted: 'Perfil eliminado',
      profileRenamed: 'Perfil renombrado',
      draftSubmitted: 'Borrador enviado',
      draftApproved: 'Borrador aprobado',
      draftRejected: 'Borrador rechazado',
      pendingDrafts: 'Borradores de perfil pendientes',
      profileCreationMode: 'Modo de creación de perfiles',
      draftNotification: 'Borrador de perfil pendiente',
      welcome: 'Bienvenido a A.D.A.M.',
    },
    errors: {
      noTokenSelected:
        'No hay ningún token seleccionado. Selecciona primero un token y luego haz clic en un botón de dirección.',
      noTokenSelectedStill: 'Sigue sin haber ningún token seleccionado.',
      noTokenSelectedPersistent: 'Admiro tu persistencia. Selecciona primero un token.',
      tokenNotFound: 'No se encontró el token seleccionado.',
      missingDirection:
        'Indica una dirección. Ejemplo: <code>!adam --move n</code><br><em>Direcciones: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Dirección desconocida: <strong>{value}</strong><br><br>Válidas: n, ne, e, se, s, sw, w, nw (o nombres completos como north, northeast)',
      missingState: 'Indica un estado.<br>Válidos: {states}',
      invalidState: 'Estado desconocido: <strong>{value}</strong><br><br>Válidos: {states}',
      missingAction:
        'Indica una acción. Ejemplos: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Acción desconocida: <strong>{value}</strong><br><br>Acciones conocidas: {actions}',
      accessDeniedConfig: 'Solo el DJ puede cambiar los ajustes.',
      accessDeniedProfileAssign: 'Solo el DJ puede asignar perfiles.',
      accessDeniedProfileRemove: 'Solo el DJ puede quitar perfiles.',
      accessDeniedMacro: 'Solo el DJ puede instalar macros.',
      accessDeniedReset: 'Solo el DJ puede restablecer los ajustes.',
      unknownCommand:
        'Comando desconocido. Prueba <code>!adam --help</code> para ver la lista de comandos disponibles.',
      moveFailed: 'No se pudo mover.',
      gridSizeInvalid:
        'El tamaño de la cuadrícula debe ser un número entero entre 10 y 1000 (píxeles).',
      moveDistanceInvalid:
        'La distancia de movimiento debe ser un número entero entre 1 y 20 (casillas).',
      autoFaceInvalid: 'El valor de orientación automática debe ser: on u off.',
      humourInvalid: 'El valor de humor debe ser: on u off.',
      langInvalid: 'Idioma no válido. Compatibles: {locales}',
      profileUsage:
        'Uso: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Uso: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        'El perfil <strong>{id}</strong> no existe. Usa <code>!adam --profile list</code> para ver los perfiles disponibles.',
      profileUnknownSub:
        'Subcomando de perfil desconocido: <strong>{sub}</strong><br><br>Válidos: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'ID de perfil no válido: <strong>{id}</strong>. Usa solo letras, números, guiones y guiones bajos (máximo 50 caracteres).',
      profileAlreadyExists:
        'El perfil <strong>{id}</strong> ya existe. Usa <code>!adam --profile edit-side</code> para modificarlo, o elimínalo primero.',
      profileNotFound: 'No se encontró el perfil <strong>{id}</strong>.',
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
      profileNotOwned: 'El perfil <strong>{id}</strong> no es tuyo y no puedes modificarlo.',
      profileModeRequiresDraft:
        'En esta partida, crear perfiles requiere la aprobación del DJ. Usa <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> para enviar un borrador.',
      profileAssignNoControl: 'Solo puedes asignar perfiles personales a los tokens que controlas.',
      profileAssignNotOwned:
        'Solo puedes asignar tus propios perfiles a los tokens que controlas. El perfil <strong>{id}</strong> pertenece a otro jugador.',
      profileCreationModeInvalid:
        'Modo de creación de perfiles no válido. Válidos: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Solo el DJ puede revisar los borradores pendientes.',
      profileApproveGmOnly: 'Solo el DJ puede aprobar borradores de perfil.',
      profileRejectGmOnly: 'Solo el DJ puede rechazar borradores de perfil.',
      invalidAnimSet: 'El conjunto de animación debe ser: north o south.',
      invalidSideNumber: 'El número de cara debe ser un número entero positivo (1 o mayor).',
      noDrafts: 'No hay borradores de perfil pendientes.',
      profileDraftConflict:
        'Ya existe un borrador pendiente para <strong>{id}</strong> y pertenece a otro jugador.',
      profileDraftNotGmApproved:
        'Solo se pueden enviar borradores cuando el modo de creación de perfiles es <code>gm-approved</code>.',
      profileApproveConflict:
        'Ya existe un perfil activo llamado <strong>{id}</strong>. Elimínalo antes de aprobar este borrador.',
      macroExists: "Ya existe una macro llamada '<strong>{name}</strong>'.",
      showReadyMessageInvalid: 'El valor del mensaje de listo debe ser: on u off.',
      simonUnknown:
        'Simon no sabe hacer: <em>{command}</em><br><br>Prueba: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> ahora mira hacia <strong>{direction}</strong>.',
      stateSet: 'Estado de <strong>{token}</strong> establecido en <strong>{state}</strong>.',
      actionSet:
        '<strong>{token}</strong> acción: <strong>{action}</strong> → estado: <strong>{state}</strong>.',
      profileAssigned: 'Perfil <strong>{id}</strong> asignado a <strong>{token}</strong>.',
      profileRemoved: 'Perfil quitado de <strong>{token}</strong>.',
      profileCreated: 'Perfil <strong>{id}</strong> creado.',
      profileSideSet: 'Perfil <strong>{id}</strong>: {state}/{animSet} → cara {number}.',
      profileRenamed: 'Perfil <strong>{id}</strong> renombrado a <strong>{name}</strong>.',
      profileDeleted: 'Perfil <strong>{id}</strong> eliminado.',
      profileDraftSubmitted:
        'Borrador del perfil <strong>{id}</strong> enviado para la aprobación del DJ.',
      profileDraftApproved:
        'Borrador de perfil <strong>{id}</strong> aprobado y añadido a los perfiles activos.',
      profileDraftRejected: 'El borrador de perfil <strong>{id}</strong> ha sido rechazado.',
      macroInstalled:
        "Se ha creado la macro global '<strong>{name}</strong>' y es visible para todos los jugadores.",
      configUpdated: 'Ajustes actualizados.',
      settingsReset: '<strong>Ajustes restablecidos a los valores de fábrica.</strong>',
      langSet: 'Idioma establecido en {locale}.',
    },
    settings: {
      gridSize: 'Tamaño de la cuadrícula',
      gridSizeDesc: '{size}px por casilla',
      moveDistance: 'Distancia de movimiento',
      moveDistanceDesc: '{squares} casilla(s) — {pixels}px por movimiento',
      autoFace: 'Orientación automática al moverse',
      humour: 'Humor (huevos de Pascua)',
      language: 'Idioma',
      profileCreationMode: 'Modo de creación de perfiles',
      on: 'Activado',
      off: 'Desactivado',
      showReadyMessage: {
        label: 'Mostrar el mensaje de listo al cargar',
        desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Ajustes cada vez que se inicia el sandbox de la API.',
      },
      moreInHelp: 'El documento de Ayuda recoge todos los comandos y ajustes.',
    },
    profiles: {
      none: 'No hay perfiles de token animado configurados.',
      noProfile: 'El token seleccionado no tiene ningún perfil asignado.',
      id: 'ID de perfil',
      displayName: 'Nombre visible',
      mappedStates: 'Estados asignados',
      noneValue: '(ninguno)',
      personal: 'personal',
      owner: 'Propietario',
      submittedBy: 'enviado por',
      approveHint:
        'Usa !adam --profile approve &lt;id&gt; para aprobar o reject &lt;id&gt; para rechazar.',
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
        idle: 'Inactivo',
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
        'A.D.A.M.<br>Animated Direction And Movement<br><br>Funciona con SIMON.<br>Que definitivamente no se llama Simon.',
      ready: 'MOD LISTO',
    },
    buttons: {
      menu: 'Menú',
      help: 'Ayuda',
      settings: 'Ajustes',
      hideReady: 'Ocultar al cargar',
      installMacro: 'Instalar macro',
      helpHandout: 'Abrir el documento de Ayuda',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> está listo.',
      hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> está listo. Selecciona un token y abre el menú para moverlo, orientarlo y animarlo, o instala la macro ADAM-Menu para tus jugadores.',
    },
    handout: {
      intro:
        'A.D.A.M. mueve, gira y anima tokens con comandos de chat, con el menú del panel de control o con botones en tus propias entradas del diario.',
      commands: {
        heading: 'Comandos',
        note: 'Los comandos y sus descripciones están en inglés en todos los idiomas.',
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
        colNative: 'Nombre nativo',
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
        'Simon vet inte hur man: <em>{command}</em><br><br>Prova: <code>!simon says move n</code>',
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
        desc: 'Viskar ett kort kort med knapparna Meny, Hjälp och Inställningar till SL varje gång API-sandlådan startar.',
      },
      moreInHelp: 'Hjälp-utdelningen listar alla kommandon och inställningar.',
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
      helpHandout: 'Öppna Hjälp-utdelningen',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> är redo.',
      hint: 'Slå på "{setting}" under Inställningar för att se ett kort klar-kort varje gång API-sandlådan startar.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> är redo. Välj en token och öppna menyn för att flytta, vända och animera den, eller installera makrot ADAM-Menu åt dina spelare.',
    },
    handout: {
      intro:
        'A.D.A.M. flyttar, vänder och animerar tokens med chattkommandon, kontrollpanelens meny eller knappar i dina egna journalposter.',
      commands: {
        heading: 'Kommandon',
        note: 'Kommandona och deras beskrivningar är på engelska på alla språk.',
        colCommand: 'Kommando',
        colDescription: 'Vad det gör',
      },
      settings: {
        heading: 'Inställningar',
        body: 'Endast SL kan ändra inställningarna. De flesta kan även ställas in i modens One-Click-alternativ.',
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
      macroInstalled: 'Makro Yüklendi',
      invalidUsage: 'Geçersiz Kullanım',
      profileAssigned: 'Profil Atandı',
      profileRemoved: 'Profil Kaldırıldı',
      unknownProfile: 'Bilinmeyen Profil',
      configuration: 'Ayarlar',
      settingsReset: 'Ayarlar Sıfırlandı',
      scriptReady: 'Mod Hazır',
      versionInfo: 'Sürüm Bilgisi',
      creditsTitle: 'Emeği Geçenler',
      adamsMenu: 'A.D.A.M. Kontrol Paneli',
      adamsHelp: 'A.D.A.M. Yardım',
      adamsSettings: 'A.D.A.M. Ayarlar',
      profiles: 'Yapılandırılmış Profiller',
      tokenProfile: 'Token Profili',
      success: 'Tamam',
      langSet: 'Dil Ayarlandı',
      langInvalid: 'Geçersiz Dil',
      profileCreated: 'Profil Oluşturuldu',
      profileUpdated: 'Profil Güncellendi',
      profileDeleted: 'Profil Silindi',
      profileRenamed: 'Profil Yeniden Adlandırıldı',
      draftSubmitted: 'Taslak Gönderildi',
      draftApproved: 'Taslak Onaylandı',
      draftRejected: 'Taslak Reddedildi',
      pendingDrafts: 'Bekleyen Profil Taslakları',
      profileCreationMode: 'Profil Oluşturma Modu',
      draftNotification: 'Profil Taslağı Bekliyor',
      welcome: "A.D.A.M.'a Hoş Geldiniz",
    },
    errors: {
      noTokenSelected:
        'Token seçilmedi. Lütfen önce bir token seçin, ardından bir yön düğmesine tıklayın.',
      noTokenSelectedStill: 'Hâlâ token seçilmedi.',
      noTokenSelectedPersistent: 'Azminize hayranım. Önce bir token seçin.',
      tokenNotFound: 'Seçilen token bulunamadı.',
      missingDirection:
        'Lütfen bir yön belirtin. Örnek: <code>!adam --move n</code><br><em>Yönler: n, ne, e, se, s, sw, w, nw</em>',
      invalidDirection:
        'Bilinmeyen yön: <strong>{value}</strong><br><br>Geçerli: n, ne, e, se, s, sw, w, nw (veya north, northeast gibi tam adlar)',
      missingState: 'Lütfen bir durum belirtin.<br>Geçerli: {states}',
      invalidState: 'Bilinmeyen durum: <strong>{value}</strong><br><br>Geçerli: {states}',
      missingAction:
        'Lütfen bir eylem belirtin. Örnekler: help, spellcast, rage, dash, sneak, idle, combat',
      invalidAction:
        'Bilinmeyen eylem: <strong>{value}</strong><br><br>Bilinen eylemler: {actions}',
      accessDeniedConfig: 'Ayarları yalnızca GM değiştirebilir.',
      accessDeniedProfileAssign: 'Profilleri yalnızca GM atayabilir.',
      accessDeniedProfileRemove: 'Profilleri yalnızca GM kaldırabilir.',
      accessDeniedMacro: 'Makroları yalnızca GM yükleyebilir.',
      accessDeniedReset: 'Ayarları yalnızca GM sıfırlayabilir.',
      unknownCommand:
        'Bilinmeyen komut. Kullanılabilir komutların listesi için <code>!adam --help</code> komutunu deneyin.',
      moveFailed: 'Hareket başarısız oldu.',
      gridSizeInvalid: 'Izgara boyutu 10 ile 1000 (piksel) arasında bir tam sayı olmalıdır.',
      moveDistanceInvalid: 'Hareket mesafesi 1 ile 20 (kare) arasında bir tam sayı olmalıdır.',
      autoFaceInvalid: 'Otomatik yönelme değeri şunlardan biri olmalıdır: on veya off.',
      humourInvalid: 'Mizah değeri şunlardan biri olmalıdır: on veya off.',
      langInvalid: 'Geçersiz dil. Desteklenenler: {locales}',
      profileUsage:
        'Kullanım: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
      profileAssignUsage: 'Kullanım: <code>!adam --profile assign &lt;profileId&gt;</code>',
      profileUnknown:
        '<strong>{id}</strong> profili yok. Kullanılabilir profilleri görmek için <code>!adam --profile list</code> komutunu kullanın.',
      profileUnknownSub:
        'Bilinmeyen profil alt komutu: <strong>{sub}</strong><br><br>Geçerli: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
      profileIdInvalid:
        'Geçersiz profil kimliği: <strong>{id}</strong>. Yalnızca harf, rakam, kısa çizgi ve alt çizgi kullanın (en fazla 50 karakter).',
      profileAlreadyExists:
        '<strong>{id}</strong> profili zaten var. Değiştirmek için <code>!adam --profile edit-side</code> komutunu kullanın ya da önce silin.',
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
        '<strong>{id}</strong> için bekleyen taslak bulunamadı. <code>!adam --profile draft</code> komutuyla bir taslak gönderin.',
      profileGmOnly: 'Profilleri yalnızca GM oluşturabilir.',
      profileEditGmOnly: 'Bu profili yalnızca GM değiştirebilir.',
      profileDeleteGmOnly: 'Bu profili yalnızca GM silebilir.',
      profileGlobalReadOnly:
        '<strong>{id}</strong> genel bir profildir ve yalnızca GM tarafından değiştirilebilir.',
      profileNotOwned:
        '<strong>{id}</strong> profilinin sahibi değilsiniz ve onu değiştiremezsiniz.',
      profileModeRequiresDraft:
        'Bu oyunda profil oluşturmak GM onayı gerektirir. Taslak göndermek için <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> komutunu kullanın.',
      profileAssignNoControl:
        'Kişisel profilleri yalnızca kontrol ettiğiniz tokenlere atayabilirsiniz.',
      profileAssignNotOwned:
        'Kendi profillerinizi yalnızca kontrol ettiğiniz tokenlere atayabilirsiniz. <strong>{id}</strong> profili başka bir oyuncuya ait.',
      profileCreationModeInvalid:
        'Geçersiz profil oluşturma modu. Geçerli: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Bekleyen taslakları yalnızca GM inceleyebilir.',
      profileApproveGmOnly: 'Profil taslaklarını yalnızca GM onaylayabilir.',
      profileRejectGmOnly: 'Profil taslaklarını yalnızca GM reddedebilir.',
      invalidAnimSet: 'Animasyon seti şunlardan biri olmalıdır: north veya south.',
      invalidSideNumber: 'Yüz numarası pozitif bir tam sayı (1 veya daha büyük) olmalıdır.',
      noDrafts: 'Bekleyen profil taslağı yok.',
      profileDraftConflict:
        '<strong>{id}</strong> için bekleyen bir taslak zaten var ve başka bir oyuncuya ait.',
      profileDraftNotGmApproved:
        'Taslak gönderimi yalnızca profil oluşturma modu <code>gm-approved</code> olduğunda kullanılabilir.',
      profileApproveConflict:
        '<strong>{id}</strong> adlı etkin bir profil zaten var. Bu taslağı onaylamadan önce onu silin.',
      macroExists: "'<strong>{name}</strong>' adlı bir makro zaten var.",
      showReadyMessageInvalid: 'Hazır mesajı değeri şunlardan biri olmalıdır: on veya off.',
      simonUnknown:
        'Simon bunu yapmayı bilmiyor: <em>{command}</em><br><br>Deneyin: <code>!simon says move n</code>',
    },
    confirm: {
      facing: '<strong>{token}</strong> artık <strong>{direction}</strong> yönüne bakıyor.',
      stateSet: '<strong>{token}</strong> durumu <strong>{state}</strong> olarak ayarlandı.',
      actionSet:
        '<strong>{token}</strong> eylem: <strong>{action}</strong> → durum: <strong>{state}</strong>.',
      profileAssigned: '<strong>{id}</strong> profili <strong>{token}</strong> tokenine atandı.',
      profileRemoved: 'Profil <strong>{token}</strong> tokeninden kaldırıldı.',
      profileCreated: '<strong>{id}</strong> profili oluşturuldu.',
      profileSideSet: 'Profil <strong>{id}</strong>: {state}/{animSet} → yüz {number}.',
      profileRenamed:
        '<strong>{id}</strong> profili <strong>{name}</strong> olarak yeniden adlandırıldı.',
      profileDeleted: '<strong>{id}</strong> profili silindi.',
      profileDraftSubmitted: '<strong>{id}</strong> profil taslağı GM onayına gönderildi.',
      profileDraftApproved:
        '<strong>{id}</strong> profil taslağı onaylandı ve etkin profillere eklendi.',
      profileDraftRejected: '<strong>{id}</strong> profil taslağı reddedildi.',
      macroInstalled:
        "Genel makro '<strong>{name}</strong>' oluşturuldu ve tüm oyuncular tarafından görülebilir.",
      configUpdated: 'Ayarlar güncellendi.',
      settingsReset: '<strong>Ayarlar fabrika varsayılanlarına sıfırlandı.</strong>',
      langSet: 'Dil {locale} olarak ayarlandı.',
    },
    settings: {
      gridSize: 'Izgara Boyutu',
      gridSizeDesc: 'Kare başına {size}px',
      moveDistance: 'Hareket Mesafesi',
      moveDistanceDesc: '{squares} kare — hareket başına {pixels}px',
      autoFace: 'Harekette Otomatik Yönelme',
      humour: 'Mizah (Sürprizler)',
      language: 'Dil',
      profileCreationMode: 'Profil Oluşturma Modu',
      on: 'Açık',
      off: 'Kapalı',
      showReadyMessage: {
        label: 'Yüklemede hazır mesajını göster',
        desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmeli kısa bir kart fısıldar.",
      },
      moreInHelp: 'Yardım belgesinde tüm komutlar ve ayarlar listelenir.',
    },
    profiles: {
      none: 'Yapılandırılmış animasyonlu token profili yok.',
      noProfile: 'Seçilen tokene atanmış profil yok.',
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
        idle: 'Beklemede',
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
      updatedLabel: 'Güncellendi',
      creditsBody:
        'A.D.A.M.<br>Animated Direction And Movement<br><br>SIMON ile çalışır.<br>Adı kesinlikle Simon değil.',
      ready: 'MOD HAZIR',
    },
    buttons: {
      menu: 'Menü',
      help: 'Yardım',
      settings: 'Ayarlar',
      hideReady: 'Yüklemede gizle',
      installMacro: 'Makroyu yükle',
      helpHandout: 'Yardım belgesini aç',
    },
    ready: {
      body: '<strong>A.D.A.M. {version}</strong> hazır.',
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
    },
    welcome: {
      body: '<strong>A.D.A.M. {version}</strong> hazır. Bir token seçip hareket ettirmek, döndürmek ve canlandırmak için menüyü açın ya da oyuncularınız için ADAM-Menu makrosunu yükleyin.',
    },
    handout: {
      intro:
        'A.D.A.M. tokenleri sohbet komutlarıyla, kontrol paneli menüsüyle veya kendi günlük girdilerinizdeki düğmelerle hareket ettirir, döndürür ve canlandırır.',
      commands: {
        heading: 'Komutlar',
        note: 'Komutlar ve açıklamaları her dilde İngilizcedir.',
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
        colNative: 'Yerel ad',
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
      invalidUsage: 'Неправильне використання',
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
      accessDeniedConfig: 'Змінювати налаштування може лише ведучий.',
      accessDeniedProfileAssign: 'Призначати профілі може лише ведучий.',
      accessDeniedProfileRemove: 'Знімати профілі може лише ведучий.',
      accessDeniedMacro: 'Встановлювати макроси може лише ведучий.',
      accessDeniedReset: 'Скидати налаштування може лише ведучий.',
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
      profileGmOnly: 'Створювати профілі може лише ведучий.',
      profileEditGmOnly: 'Змінювати цей профіль може лише ведучий.',
      profileDeleteGmOnly: 'Видаляти цей профіль може лише ведучий.',
      profileGlobalReadOnly:
        'Профіль <strong>{id}</strong> — глобальний, змінювати його може лише ведучий.',
      profileNotOwned: 'Ви не власник профілю <strong>{id}</strong> і не можете його змінювати.',
      profileModeRequiresDraft:
        'У цій грі для створення профілю потрібне схвалення ведучого. Надішліть чернетку командою <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code>.',
      profileAssignNoControl: 'Особисті профілі можна призначати лише токенам, якими ви керуєте.',
      profileAssignNotOwned:
        'Власні профілі можна призначати лише токенам, якими ви керуєте. Профіль <strong>{id}</strong> належить іншому гравцеві.',
      profileCreationModeInvalid:
        'Неправильний режим створення профілів. Допустимі: gm-only, gm-approved, all-users.',
      profileReviewGmOnly: 'Переглядати чернетки на розгляді може лише ведучий.',
      profileApproveGmOnly: 'Схвалювати чернетки профілів може лише ведучий.',
      profileRejectGmOnly: 'Відхиляти чернетки профілів може лише ведучий.',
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
        'Чернетку профілю <strong>{id}</strong> надіслано ведучому на схвалення.',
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
        desc: 'Під час кожного запуску пісочниці API шепоче ведучому коротку картку з кнопками Меню, Довідка та Налаштування.',
      },
      moreInHelp: 'У роздатковому матеріалі «Довідка» наведено всі команди й налаштування.',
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
        walk: 'Крок',
        dash: 'Ривок',
        sneak: 'Скритність',
        rage: 'Лють',
        spellcasting: 'Закляття',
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
      helpHandout: 'Відкрити довідку',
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
        note: 'Команди та їхні описи всіма мовами подано англійською.',
        colCommand: 'Команда',
        colDescription: 'Що робить',
      },
      settings: {
        heading: 'Налаштування',
        body: 'Змінювати налаштування може лише ведучий. Більшість із них також можна задати в параметрах One-Click мода.',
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
        colNative: 'Рідна назва',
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
   * Keeps a block of English, such as the command reference, left to right.
   *
   * @param {string} html Trusted HTML.
   * @param {string} locale Locale code of the text around it.
   * @returns {string} HTML, unchanged for left-to-right locales.
   */
  function keepBlockLtr(html, locale) {
    return isRtlLocale(locale) ? `<div style="direction:ltr;text-align:left">${html}</div>` : html;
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
  function t(key, locale, vars = {}) {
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
   * @param {string} description What it does (escaped here).
   * @returns {string} HTML string.
   */
  function buildCommandHelp(command, description) {
    return [
      `<div style="margin:7px 0 1px 0;font-family:monospace;font-size:0.85em;color:${COLOR_ACCENT};word-break:break-word">${escapeHtml(command)}</div>`,
      `<div style="font-size:0.9em;line-height:1.35">${escapeHtml(description)}</div>`,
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
  function whisperSenderError(msgObj, html, header = 'Error', lang = getSettings().language) {
    whisperHtml(msgObj, buildError(header, html, lang));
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

  /**
   * The command reference, shown in the chat help and the Help handout.
   * Help text is in English for all locales: it is technical documentation
   * whose command words only make sense in English.
   *
   * Each section: [title, note or '', [[command, description], ...]].
   */
  const HELP_SECTIONS = [
    [
      'Movement',
      `Directions: ${DIRECTIONS.join(', ')} (or full names: north, northeast, etc.)`,
      [[`${COMMAND} --move <direction>`, 'Move the selected token one step.']],
    ],
    ['Facing', '', [[`${COMMAND} --face <direction>`, 'Rotate the token without moving it.']]],
    [
      'State',
      `States: ${ALLOWED_STATES.join(', ')}`,
      [
        [`${COMMAND} --state <state>`, 'Set the token movement or action state.'],
        [`${COMMAND} --action <action>`, 'Alias for state. Also accepts: spellcast, mage-hand.'],
      ],
    ],
    ['Menu', '', [[`${COMMAND} --menu`, 'Open the A.D.A.M. control deck for the selected token.']]],
    [
      'Configuration (GM)',
      '',
      [
        [`${COMMAND} --config`, 'Show the current settings.'],
        [`${COMMAND} --config grid-size <n>`, 'Pixels per grid square (default: 70).'],
        [`${COMMAND} --config move-distance <n>`, 'Squares per move step (default: 1).'],
        [`${COMMAND} --config auto-face <on|off>`, 'Rotate the token on move (default: on).'],
        [`${COMMAND} --config humour <on|off>`, 'Easter egg responses (default: on).'],
        [`${COMMAND} --config language <locale>`, 'Output language (e.g. fr, de, ja).'],
        [
          `${COMMAND} --config profile-creation-mode <mode>`,
          'Who can create profiles: gm-only (default), gm-approved, all-users.',
        ],
        [`${COMMAND} --config reset`, 'Reset all settings to factory defaults.'],
      ],
    ],
    [
      'Animated Token Profiles',
      'Profiles map token state + facing direction to rollable token side numbers.',
      [
        [`${COMMAND} --profile list`, 'List all configured profiles.'],
        [`${COMMAND} --profile show`, 'Show the profile assigned to the selected token.'],
        [`${COMMAND} --profile create <id> <displayName>`, 'Create a new empty profile.'],
        [
          `${COMMAND} --profile edit-side <id> <state> <north|south> <n>`,
          'Set a side mapping in a profile.',
        ],
        [`${COMMAND} --profile rename <id> <name>`, 'Rename a profile.'],
        [`${COMMAND} --profile delete <id>`, 'Delete a profile.'],
        [`${COMMAND} --profile assign <id>`, 'Assign a profile to the selected token.'],
        [`${COMMAND} --profile remove`, 'Remove the profile from the selected token.'],
      ],
    ],
    [
      'GM-approved draft workflow',
      '',
      [
        [`${COMMAND} --profile draft <id> <name>`, 'Submit a profile draft for GM review.'],
        [
          `${COMMAND} --profile draft-side <id> <state> <north|south> <n>`,
          'Add a side mapping to a draft.',
        ],
        [`${COMMAND} --profile review`, 'List pending drafts (GM only).'],
        [`${COMMAND} --profile approve <id>`, 'Approve a draft (GM only).'],
        [`${COMMAND} --profile reject <id>`, 'Reject a draft (GM only).'],
      ],
    ],
    [
      'Info',
      '',
      [
        [`${COMMAND} --version`, 'Show version info.'],
        [`${COMMAND} --credits`, 'Show credits.'],
        [`${COMMAND} --help`, 'Show this help.'],
        [`${COMMAND} --install-macro`, 'Install the ADAM-Menu macro (GM only).'],
      ],
    ],
    [
      'Easter Egg Alias',
      '',
      [
        ['!simon says move <direction>', `Same as ${COMMAND} --move.`],
        ['!simon says state <state>', `Same as ${COMMAND} --state.`],
        ['!simon says face <direction>', `Same as ${COMMAND} --face.`],
        ['!simon says action <action>', `Same as ${COMMAND} --action.`],
      ],
    ],
    [
      'Journal Command Deck',
      'Use Roll20 journal entries as control panels. Example button commands:',
      [
        [`${COMMAND} --move n`, 'Move north.'],
        [`${COMMAND} --move nw`, 'Move north-west.'],
        [`${COMMAND} --menu`, 'Open the control deck.'],
      ],
    ],
  ];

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
      `<div><strong>A.D.A.M.</strong> — ${t('info.subtitle', language)} v${ADAM_VERSION}</div>`,
      buildNote(`${t('info.updatedLabel', language)}: ${ADAM_LAST_UPDATED}`),
    ];
    const sections = HELP_SECTIONS.flatMap(([title, note, commands]) => [
      buildSectionLabel(title),
      note ? buildNote(note) : '',
      ...commands.map(([command, description]) => buildCommandHelp(command, description)),
    ]);
    parts.push(keepBlockLtr(sections.join(''), language));
    const url = isGM ? helpHandoutUrl() : '';
    if (url) {
      parts.push(buildButtonGrid([button(t('buttons.helpHandout', language), url)], 1));
    }
    whisperSender(msg, parts.join(''), t('titles.adamsHelp', language));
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
      `<strong>A.D.A.M.</strong> — ${t('info.subtitle', language)}<br><br>${t('info.versionLabel', language)}: ${ADAM_VERSION}<br>${t('info.updatedLabel', language)}: ${ADAM_LAST_UPDATED}`,
      t('titles.versionInfo', language)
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
    whisperSender(msg, t('info.creditsBody', language), t('titles.creditsTitle', language));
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
    const tokenName = getSafeTokenName(token, 'Unknown Token');
    const facing = tokenState.currentDirection || 's';

    const stateButtons = ALLOWED_STATES.map((s) => {
      return button(t('menu.states.' + s, language), `${COMMAND} --state ${s}`, {
        primary: tokenState.currentState === s,
      });
    });

    const profileValue = profileId
      ? escapeHtml(profile?.displayName || profileId)
      : `<em>${t('menu.noProfile', language)}</em>`;

    const menuHtml = [
      `<div style="text-align:center;font-weight:bold;margin-bottom:2px">${tokenName}</div>`,
      buildRow(
        t('menu.stateLabel', language),
        `<strong>${escapeHtml(t('menu.states.' + tokenState.currentState, language))}</strong>`
      ),
      buildRow(t('menu.facingLabel', language), `<strong>${facing.toUpperCase()}</strong>`),
      buildRow(t('menu.profileLabel', language), profileValue),
      buildSectionLabel(t('menu.movement', language)),
      buildCompass('move', ''),
      buildSectionLabel(t('menu.facing', language)),
      buildCompass('face', facing),
      buildSectionLabel(t('menu.state', language)),
      // Two columns: at four, a label such as "Spellcast" broke mid-word (live check).
      buildButtonGrid(stateButtons, 2),
      buildButtonGrid(
        [
          button(t('menu.help', language), `${COMMAND} --help`),
          button(t('menu.config', language), `${COMMAND} --config`),
        ],
        2
      ),
    ].join('');

    whisperSender(msg, menuHtml, t('titles.adamsMenu', language));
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
      whisperSenderError(msg, body, t('titles.noTokenSelected', language));
      return null;
    }

    const token = getObj('graphic', selected[0]._id);
    if (!token) {
      const { language } = getSettings();
      whisperSenderError(
        msg,
        t('errors.tokenNotFound', language),
        t('titles.tokenError', language)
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
      return t('errors.noTokenSelected', language);
    }
    if (count >= NO_TOKEN_SELECTED_FUNNY_THRESHOLD_2) {
      return t('errors.noTokenSelectedPersistent', language);
    }
    if (count >= NO_TOKEN_SELECTED_FUNNY_THRESHOLD_1) {
      return t('errors.noTokenSelectedStill', language);
    }
    return t('errors.noTokenSelected', language);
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
      return t('easter.toTheLeft', 'en-US');
    }

    if (last4.length === 4) {
      // N → E → S → W full circle
      if (last4[0] === 'n' && last4[1] === 'e' && last4[2] === 's' && last4[3] === 'w') {
        return t('easter.notGoingAnywhere', 'en-US');
      }

      // E → W → E → W zigzag
      if (last4[0] === 'e' && last4[1] === 'w' && last4[2] === 'e' && last4[3] === 'w') {
        return t('easter.areWeThereYet', 'en-US');
      }

      // W → E → W → E zigzag (opposite direction)
      if (last4[0] === 'w' && last4[1] === 'e' && last4[2] === 'w' && last4[3] === 'e') {
        return t('easter.areWeThereYet', 'en-US');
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
      return t('easter.sneakSpam', 'en-US');
    }
    if (newState === 'help' && result.helpCount >= HELP_SPAM_THRESHOLD) {
      return t('easter.helpSpam', 'en-US');
    }
    if (result.wasAlreadyRaging) {
      return t('easter.rageRage', 'en-US');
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
    whisperSender(msg, t('easter.simonResponse', 'en-US'), '', 'en-US');
  }

  /**
   * Whispers the "Simon says what?" response when !simon is used without "says".
   * Sent regardless of humour setting — it is always a harmless prompt.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function whisperSimonNoSays(msg) {
    whisperSender(msg, t('easter.simonNoSays', 'en-US'), '', 'en-US');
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
    if (typeof value === 'boolean') return t(value ? 'settings.on' : 'settings.off', lang);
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
    const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));

    const commands = HELP_SECTIONS.map(([title, note, rows]) => {
      const noteHtml = note ? `<p style="${STYLE.note}">${escapeHtml(note)}</p>` : '';
      const list = table(
        [h('commands.colCommand'), h('commands.colDescription')],
        rows.map(([command, description]) => [code(command), escapeHtml(description)])
      );
      return `<h3 style="${STYLE.h3}">${escapeHtml(title)}</h3>${noteHtml}${list}`;
    }).join('');

    const settings = table(
      [h('settings.colSetting'), h('settings.colCommand'), h('settings.colDefault')],
      SETTINGS_ROWS.map(([labelKey, option, key]) => [
        escapeHtml(t(labelKey, lang)),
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
      handoutHeader('A.D.A.M.', `${t('info.subtitle', lang)} • v${ADAM_VERSION}`),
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
    // The command reference is in English for every language
    return keepCodeLtr(intro, lang) + keepBlockLtr(commands, lang) + keepCodeLtr(rest, lang);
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
    const text = t(value ? 'settings.on' : 'settings.off', lang);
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
          t('settings.gridSize', lang),
          t('settings.gridSizeDesc', lang, { size: s.gridSize })
        ),
        textRow(
          t('settings.moveDistance', lang),
          t('settings.moveDistanceDesc', lang, {
            squares: s.moveDistance,
            pixels: s.gridSize * s.moveDistance,
          })
        ),
        onOffRow(t('settings.autoFace', lang), 'auto-face', s.autoFace, lang, isGM),
        onOffRow(t('settings.humour', lang), 'humour', s.humour, lang, isGM),
        textRow(t('settings.language', lang), s.language),
        textRow(t('settings.profileCreationMode', lang), s.profileCreationMode),
        onOffRow(
          t('settings.showReadyMessage.label', lang),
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
        buildNote(t('settings.moreInHelp', lang)),
        buildButtonGrid([button(t('buttons.help', lang), helpUrl)], 1)
      );
    }

    whisperSender(msg, rows.join(''), t('titles.adamsSettings', lang));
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
      t('confirm.settingsReset', resetLang),
      t('titles.settingsReset', resetLang)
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
          t(errorKey, language, { locales: keepLtr(SUPPORTED_LOCALE_LIST, language) }),
          t(titleKey, language),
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
        t('errors.accessDeniedConfig', language),
        t('titles.accessDenied', language)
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
        t('confirm.langSet', newLang, { locale: newLang }),
        t('titles.langSet', newLang)
      );
    } else if (changed.length > 0) {
      whisperSenderSuccess(
        msg,
        t('confirm.configUpdated', newLang),
        t('titles.configuration', newLang)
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
    whisperSenderError(msg, t(errorKey, language, vars), t(titleKey, language));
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
    whisperSenderSuccess(msg, t(confirmKey, language, vars), t(titleKey, language));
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
      whisperSender(msg, t('profiles.none', language), t('titles.profiles', language));
      return true;
    }
    const items = profiles
      .map((p) => {
        const ownerTag = p.ownerId ? ` <em>(${t('profiles.personal', language)})</em>` : '';
        return `&bull; <strong>${escapeHtml(p.id)}</strong> — ${escapeHtml(p.displayName)}${ownerTag}`;
      })
      .join('<br>');
    whisperSender(msg, items, t('titles.profiles', language));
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
      whisperSender(msg, t('profiles.noProfile', language), t('titles.tokenProfile', language));
      return true;
    }
    const none = t('profiles.noneValue', language);
    const stateList = Object.keys(isRecord(profile.states) ? profile.states : {})
      .map(escapeHtml)
      .join(', ');
    const ownerLine = profile.ownerId
      ? `<br><strong>${t('profiles.owner', language)}:</strong> ${escapeHtml(playerName(profile.ownerId, profile.ownerId))}`
      : '';
    whisperSender(
      msg,
      `<strong>${t('profiles.id', language)}:</strong> ${escapeHtml(profileId)}<br>` +
        `<strong>${t('profiles.displayName', language)}:</strong> ${escapeHtml(profile.displayName) || none}<br>` +
        `<strong>${t('profiles.mappedStates', language)}:</strong> ${stateList || none}${ownerLine}`,
      t('titles.tokenProfile', language)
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
      token: getSafeTokenName(token, 'Token'),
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
      token: getSafeTokenName(token, 'Token'),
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
      `<strong>${t('profiles.id', language)}:</strong> ${escapeHtml(profileId)}<br>`,
      `<strong>${t('profiles.submittedBy', language)}:</strong> ${escapeHtml(submitterName)}<br>`,
      `<em>${t('profiles.approveHint', language)}</em>`,
    ].join('');
    whisperGMCard(body, t('titles.draftNotification', language));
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
      whisperSender(msg, t('errors.noDrafts', language), t('titles.pendingDrafts', language));
      return true;
    }
    const items = drafts
      .map(
        (d) =>
          `&bull; <strong>${escapeHtml(d.profileId)}</strong> — ${escapeHtml(d.displayName)}` +
          ` <em>(${t('profiles.submittedBy', language)}: ${escapeHtml(playerName(d.submittedBy, d.submittedBy))})</em>`
      )
      .join('<br>');
    whisperSender(msg, items, t('titles.pendingDrafts', language));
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
        t('errors.missingDirection', language),
        t('titles.missingDirection', language)
      );
      return false;
    }

    const direction = normalizeDirection(result.value);
    if (!direction) {
      whisperSenderError(
        msg,
        t('errors.invalidDirection', language, { value: escapeHtml(result.value) }),
        t('titles.invalidDirection', language)
      );
      return false;
    }

    const token = getSelectedToken(msg);
    if (!token) return false;

    const { moved, moveHistory } = moveToken(token, direction);
    if (!moved) {
      whisperSenderError(msg, t('errors.moveFailed', language), t('titles.moveError', language));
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
        t('errors.missingDirection', language),
        t('titles.missingDirection', language)
      );
      return false;
    }

    const direction = normalizeDirection(result.value);
    if (!direction) {
      whisperSenderError(
        msg,
        t('errors.invalidDirection', language, { value: escapeHtml(result.value) }),
        t('titles.invalidDirection', language)
      );
      return false;
    }

    const token = getSelectedToken(msg);
    if (!token) return false;

    faceToken(token, direction);

    const tokenName = getSafeTokenName(token, 'Token');
    whisperSender(
      msg,
      t('confirm.facing', language, { token: tokenName, direction: direction.toUpperCase() })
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
        t('errors.missingState', language, { states: ALLOWED_STATES.join(', ') }),
        t('titles.missingState', language)
      );
      return false;
    }

    const normalized = result.value.trim().toLowerCase();
    if (!ALLOWED_STATES.includes(normalized)) {
      whisperSenderError(
        msg,
        t('errors.invalidState', language, {
          value: escapeHtml(result.value),
          states: ALLOWED_STATES.join(', '),
        }),
        t('titles.invalidState', language)
      );
      return false;
    }

    const token = getSelectedToken(msg);
    if (!token) return false;

    const tokenId = token.get('_id');
    const updateResult = updateTokenState(tokenId, token, normalized);
    const tokenName = getSafeTokenName(token, 'Token');

    whisperSender(msg, t('confirm.stateSet', language, { token: tokenName, state: normalized }));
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
        t('errors.missingAction', language),
        t('titles.missingAction', language)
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
        t('errors.invalidAction', language, {
          value: escapeHtml(result.value),
          actions: Object.keys(ACTION_STATE_MAP).join(', '),
        }),
        t('titles.invalidAction', language)
      );
      return false;
    }

    const token = getSelectedToken(msg);
    if (!token) return false;

    const tokenId = token.get('_id');
    const updateResult = updateTokenState(tokenId, token, mappedState);
    const tokenName = getSafeTokenName(token, 'Token');

    whisperSender(
      msg,
      t('confirm.actionSet', language, { token: tokenName, action: normalized, state: mappedState })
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
        t('errors.accessDeniedMacro', language),
        t('titles.accessDenied', language)
      );
      return false;
    }
    const macroName = 'ADAM-Menu';
    const existing = findObjs({ type: 'macro', name: macroName });
    if (existing.length > 0) {
      whisperSenderError(
        msg,
        t('errors.macroExists', language, { name: macroName }),
        t('titles.macroExists', language)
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
      t('confirm.macroInstalled', language, { name: macroName }),
      t('titles.macroInstalled', language)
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
      whisperSender(msg, t('easter.versionEgg', 'en-US', { version: ADAM_VERSION }), '', 'en-US');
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
        t('errors.accessDeniedReset', language),
        t('titles.accessDenied', language)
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
      t('errors.unknownCommand', language),
      t('titles.unknownCommand', language)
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
        t('errors.simonUnknown', language, { command: escapeHtml(rest) }),
        t('titles.unknownCommand', language)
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
    return button(t('buttons.help', lang), helpHandoutUrl() || `${COMMAND} --help`);
  }

  /**
   * Builds the ready card's body.
   *
   * @returns {string} HTML.
   */
  function buildReadyBody() {
    const lang = getSettings().language;
    return [
      `<div>${t('ready.body', lang, { version: ADAM_VERSION })}</div>`,
      buildButtonGrid(
        [
          button(t('buttons.menu', lang), `${COMMAND} --menu`, { primary: true }),
          helpButton(lang),
          button(t('buttons.settings', lang), `${COMMAND} --config`),
          button(t('buttons.hideReady', lang), `${COMMAND} --config show-ready-message off`),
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
      `<div>${t('welcome.body', lang, { version: ADAM_VERSION })}</div>`,
      buildButtonGrid(
        [
          button(t('buttons.menu', lang), `${COMMAND} --menu`, { primary: true }),
          button(t('buttons.installMacro', lang), `${COMMAND} --install-macro`, { primary: true }),
          helpButton(lang),
          button(t('buttons.settings', lang), `${COMMAND} --config`),
        ],
        2
      ),
      buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage.label', lang) })),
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
      whisperGMCard(buildWelcomeBody(), t('titles.welcome', lang));
      return 'welcome';
    }
    if (getSettings().showReadyMessage) {
      whisperGMCard(buildReadyBody(), t('titles.scriptReady', lang));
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
