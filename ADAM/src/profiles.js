import { ALLOWED_STATES, PROFILE_ID_PATTERN } from './constants.js';
import {
  getSettings,
  isRecord,
  textOr,
  getProfile,
  getTokenProfile,
  getTokenProfileId,
  listProfiles,
  saveProfile,
  deleteProfile,
  assignTokenProfile,
  removeTokenProfile,
  canModifyProfile,
  isGlobalProfile,
  playerControlsToken,
  getDraft,
  saveDraft,
  deleteDraft,
  listDrafts,
  approveDraft,
} from './state.js';
import {
  escapeHtml,
  whisperGMCard,
  whisperSender,
  whisperSenderError,
  whisperSenderSuccess,
  getSafeTokenName,
} from './messages.js';
import { getSelectedToken } from './token.js';
import { t } from './i18n.js';

/**
 * Parses "!adam --profile <sub> <id> <rest...>" from command content.
 * Returns {sub, id, rest} or null when there is no subcommand.
 *
 * @param {string} content Full command content.
 * @returns {{sub:string, id:string|null, rest:string}|null} Parsed arguments.
 */
export function parseProfileArgs(content) {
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
export function parseSideArgs(rest) {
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
  const owner = textOr(profile.ownerId, '');
  const ownerLine = owner
    ? `<br><strong>${t('profiles.owner', language)}:</strong> ${escapeHtml(playerName(owner, owner))}`
    : '';
  whisperSender(
    msg,
    `<strong>${t('profiles.id', language)}:</strong> ${escapeHtml(profileId)}<br>` +
      `<strong>${t('profiles.displayName', language)}:</strong> ${escapeHtml(textOr(profile.displayName, '')) || none}<br>` +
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
    return fail(msg, 'errors.profileAlreadyExists', 'titles.invalidUsage', { id: escapeHtml(id) });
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
    token: getSafeTokenName(token, t('names.token', getSettings().language)),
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
    token: getSafeTokenName(token, t('names.token', getSettings().language)),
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
    return fail(msg, 'errors.profileAlreadyExists', 'titles.invalidUsage', { id: escapeHtml(id) });
  }
  const existing = getDraft(id);
  if (existing && existing.submittedBy !== msg.playerid) {
    return fail(msg, 'errors.profileDraftConflict', 'titles.invalidUsage', { id: escapeHtml(id) });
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
export function handleProfile(msg, content, isGM) {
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
