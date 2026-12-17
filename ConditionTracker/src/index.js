import { buildApi } from './api.js';
import { conditionEnded, runBatch } from './lifecycle.js';
import { savedToRecord } from './records.js';
import {
  dropCarried,
  endCombat,
  hideCarried,
  markNewToken,
  refreshOutsideMarkers,
  syncSavedEffects,
} from './savedSync.js';
import {
  handleTriggerHandoutChange,
  handleTriggerHandoutDestroy,
  loadTriggers,
} from './triggers.js';
import { buildButton, whisper } from './chat.js';
import {
  handleInput,
  isPlayerToken,
  promptZeroHpConditionRemoval,
  removeExpiredConditions,
} from './commands.js';
import {
  COMMAND,
  SCRIPT_LAST_UPDATED,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  TOKEN_MARKER_SEPARATOR,
} from './constants.js';
import { decrementDuration, expiresAtTurnStart } from './durations.js';
import { installHandout } from './handout.js';
import { t } from './i18n.js';
import { installMacro } from './macros.js';
import { sendStartMessage } from './ready.js';
import { containsMarker, getTokenMarkers, removeMarkerIfUnused } from './markers.js';
import {
  clearCombatSnoozes,
  migrateSavedEffects,
  removeSavedEffectsForToken,
} from './savedEffects.js';
import { processSavedEffectReminders } from './savedEffectsCommands.js';
import {
  applyGlobalConfig,
  ensureState,
  getActiveConditions,
  getConfig,
  partitionActiveConditions,
  setActiveConditions,
  updateTurnRuntime,
} from './state.js';
import {
  findMisplacedConditionIds,
  getConditionRowIdSet,
  getCurrentTurnTokenId,
  getTokenRowIds,
  getTurnSignature,
  migrateTurnOrderRows,
  removeConditionRows,
  updateConditionRow,
} from './turnOrder.js';
import { getGmPlayerIds, getGraphicToken, getTokenName, toText } from './utils.js';

/**
 * Initializes state, macros, and runtime turn bookkeeping.
 *
 * @returns {void}
 */
function checkInstall() {
  log(`${SCRIPT_NAME}: Startup started.`);
  ensureState();
  applyGlobalConfig();
  migrateTurnOrderRows();
  updateTurnRuntime(
    getCurrentTurnTokenId(),
    getTurnSignature(),
    getTokenRowIds(),
    findMisplacedConditionIds()
  );
  installMacro();
  installHandout(getConfig().language);
  migrateSavedEffects();
  loadTriggers();
  // Rows of Saved Effects come back as they were before the restart.
  syncSavedEffects();
  refreshOutsideMarkers();
  started = true;
  log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);
  sendStartMessage();
}

/**
 * Handles token changes for HP-zero cleanup.
 *
 * @param {Graphic} token Changed token.
 * @param {object} previous Previous token attributes.
 * @returns {void}
 */
function handleTokenChange(token, previous) {
  try {
    if (
      previous.represents !== undefined &&
      toText(token.get('represents')) !== toText(previous.represents)
    ) {
      markNewToken(token);
    }
    if (previous.statusmarkers !== undefined) {
      const prevMarkers = toText(previous.statusmarkers)
        .split(TOKEN_MARKER_SEPARATOR)
        .map((s) => s.trim())
        .filter(Boolean);
      const currMarkers = getTokenMarkers(token);
      if (containsMarker(currMarkers, 'dead') && !containsMarker(prevMarkers, 'dead')) {
        const targetName = getTokenName(token);
        promptZeroHpConditionRemoval(token, targetName, isPlayerToken(token));
        return;
      }
    }

    const config = getConfig();
    const bar = config.healthBar;
    const previousValue = Number(previous[bar]);
    const currentValue = Number(token.get(bar));

    if (!Number.isFinite(currentValue) || currentValue > 0) {
      return;
    }

    if (Number.isFinite(previousValue) && previousValue <= 0) {
      return;
    }

    const targetName = getTokenName(token);
    promptZeroHpConditionRemoval(token, targetName, isPlayerToken(token));
  } catch (error) {
    log(`${SCRIPT_NAME} HP cleanup error: ${error.message}`);
  }
}

/** True once the ready handler has run */
let started = false;

/**
 * Gives a placed token its character's saved-effect markers.
 *
 * @param {Graphic} token Token that was added.
 * @returns {void}
 */
function handleTokenAdd(token) {
  // Roll20 announces every token already in the game while the sandbox starts; ready covers those
  if (!started) return;
  try {
    markNewToken(getGraphicToken(token?.id) || token);
  } catch (error) {
    log(`${SCRIPT_NAME}: could not mark a new token: ${error?.message || error}`);
  }
}

/**
 * Removes conditions bound to a deleted token.
 *
 * Prunes conditions where the deleted token was either source or target,
 * removes matching turn-order rows in a single pass, and clears markers from
 * surviving target tokens when they are no longer needed.
 *
 * @param {Graphic} token Deleted token.
 * @returns {void}
 */
function handleTokenDestroy(token) {
  try {
    const tokenId = token?.id || '';
    if (!tokenId) {
      return;
    }

    // The token's own saved effects end with it, even when it has no
    // turn-tracked conditions. Its character's saved effects carry on.
    for (const effect of removeSavedEffectsForToken(tokenId)) {
      conditionEnded(savedToRecord({ ...effect, targetTokenId: tokenId }), {
        reason: 'tokenDeleted',
      });
    }

    const { matched: removed, unmatched: kept } = partitionActiveConditions(
      (condition) => condition.sourceTokenId === tokenId || condition.targetTokenId === tokenId
    );

    if (removed.length === 0) {
      return;
    }

    const carried = removed.filter((condition) => condition.carried);
    const ended = removed.filter((condition) => !condition.carried);
    dropCarried(carried);
    setActiveConditions(kept);
    removeConditionRows(ended.map((condition) => condition.id));
    for (const condition of ended) {
      removeMarkerIfUnused(condition);
      conditionEnded(condition, { reason: 'tokenDeleted' });
    }
  } catch (error) {
    log(`${SCRIPT_NAME} token cleanup error: ${error.message}`);
  }
}

/**
 * Keeps Saved Effects in step with who is in the Turn Tracker. When it
 * becomes empty, combat has ended: combat snoozes are cleared and the Saved
 * Effects' rows go (the effects stay). When a combatant joins or leaves,
 * their Saved Effects come in or go out.
 *
 * @param {string[]} previousTokenIds Tokens in the Turn Tracker before.
 * @param {string[]} currentTokenIds Tokens in it now.
 * @returns {void}
 */
function followCombatants(previousTokenIds, currentTokenIds) {
  if (currentTokenIds.length === 0) {
    clearCombatSnoozes();
    if (previousTokenIds.length > 0) {
      endCombat();
    }
  } else if (!sameTokens(previousTokenIds, currentTokenIds)) {
    syncSavedEffects();
  }
}

/**
 * Handles Turn Tracker changes for duration expiration.
 *
 * @returns {void}
 */
function handleTurnOrderChange() {
  try {
    const trackerState = ensureState();
    // Before the signature check: deleting a row the Mod has just added puts
    // the Turn Tracker back to the signature already seen.
    reconcileActiveConditionsWithTurnOrder();
    const currentSignature = getTurnSignature();
    if (currentSignature === trackerState.runtime.previousTurnSignature) {
      return;
    }

    const previousFirstTurnId = trackerState.runtime.previousFirstTurnId;
    const previousTokenIds = trackerState.runtime.previousTokenIds || [];
    const previousMisplacedIds = trackerState.runtime.previousMisplacedConditionIds || [];
    const currentFirstTurnId = getCurrentTurnTokenId();
    const currentTokenIds = getTokenRowIds();
    const currentMisplacedIds = findMisplacedConditionIds();
    updateTurnRuntime(currentFirstTurnId, currentSignature, currentTokenIds, currentMisplacedIds);

    if (
      shouldPromptConditionReorder(
        previousTokenIds,
        currentTokenIds,
        previousMisplacedIds,
        currentMisplacedIds
      )
    ) {
      promptConditionReorder(getPrimaryGmId(), currentMisplacedIds.length);
    }

    followCombatants(previousTokenIds, currentTokenIds);

    // Roll20 advances one row at a time, so a condition row can sit at the top
    // between two token turns. Detect the turn ending and the turn starting
    // separately so a start is not missed when the previous top row was custom.
    const turnEnded = Boolean(previousFirstTurnId) && previousFirstTurnId !== currentFirstTurnId;
    const turnStarted = Boolean(currentFirstTurnId) && currentFirstTurnId !== previousFirstTurnId;
    if (!turnEnded && !turnStarted) {
      return;
    }

    const { expired, decremented } = collectExpiredConditions(
      turnEnded ? previousFirstTurnId : '',
      turnStarted ? currentFirstTurnId : ''
    );
    for (const condition of decremented) {
      updateConditionRow(condition);
    }
    removeExpiredConditions(getPrimaryGmId(), expired);

    // Fire GM reminders for hidden saved effects on the token now at the top
    if (currentFirstTurnId) {
      const topToken = getGraphicToken(currentFirstTurnId);
      if (topToken) {
        const topTokenName = getTokenName(topToken);
        processSavedEffectReminders(currentFirstTurnId, topTokenName, currentSignature);
      }
    }
  } catch (error) {
    log(`${SCRIPT_NAME} duration error: ${error.message}`);
  }
}

/**
 * Returns true when a turn-order change should prompt the GM to reorder
 * condition rows.
 *
 * @param {string[]} previousTokenIds Token ids from the previous turn order snapshot.
 * @param {string[]} currentTokenIds Token ids from the current turn order.
 * @param {string[]} previousMisplacedIds Previously misplaced condition ids.
 * @param {string[]} currentMisplacedIds Currently misplaced condition ids.
 * @returns {boolean} True when a reorder prompt should be whispered.
 */
function shouldPromptConditionReorder(
  previousTokenIds,
  currentTokenIds,
  previousMisplacedIds,
  currentMisplacedIds
) {
  if (currentMisplacedIds.length === 0) {
    return false;
  }

  const previousMisplacedSet = new Set(previousMisplacedIds);
  const newlyMisplaced = currentMisplacedIds.some((id) => !previousMisplacedSet.has(id));
  if (!newlyMisplaced) {
    return false;
  }

  if (isSingleTurnAdvance(previousTokenIds, currentTokenIds)) {
    return false;
  }

  return true;
}

/**
 * Returns true when token rows changed by the normal next-turn rotation.
 *
 * @param {string[]} previousIds Token ids from the previous turn order snapshot.
 * @param {string[]} currentIds Token ids from the current turn order.
 * @returns {boolean} True for a one-step left rotation.
 */
function isSingleTurnAdvance(previousIds, currentIds) {
  if (previousIds.length < 2 || previousIds.length !== currentIds.length) {
    return false;
  }

  const rotated = previousIds.slice(1).concat(previousIds[0]);
  return arraysEqual(rotated, currentIds);
}

/**
 * Returns true when two lists hold the same token ids, in any order.
 *
 * @param {string[]} a First list.
 * @param {string[]} b Second list.
 * @returns {boolean} True when they match.
 */
function sameTokens(a, b) {
  const set = new Set(a);
  return a.length === b.length && b.every((id) => set.has(id));
}

/**
 * Returns true when two string arrays have the same values in the same order.
 *
 * @param {string[]} a First array.
 * @param {string[]} b Second array.
 * @returns {boolean} True when arrays match.
 */
function arraysEqual(a, b) {
  if (a.length !== b.length) {
    return false;
  }

  return a.every((value, index) => value === b[index]);
}

/**
 * Whispers a GM prompt asking whether to reorder displaced condition rows.
 *
 * @param {string} gmId GM player id.
 * @param {number} count Number of misplaced condition rows detected.
 * @returns {void}
 */
function promptConditionReorder(gmId, count) {
  const locale = getConfig().language;
  whisper(gmId, t('ui.title.conditionReorder', locale), [
    t('ui.msg.conditionReorder', locale, { count }),
    buildButton(t('ui.btn.reorderConditions', locale), `${COMMAND} --reorder-conditions`),
  ]);
}

/**
 * Removes active conditions whose custom Turn Tracker rows no longer exist.
 *
 * @returns {number} Number of removed state entries.
 */
function reconcileActiveConditionsWithTurnOrder() {
  const rowConditionIds = getConditionRowIdSet();
  const { matched: kept, unmatched: removed } = partitionActiveConditions((condition) =>
    rowConditionIds.has(condition.id)
  );

  if (removed.length === 0) {
    return 0;
  }

  setActiveConditions(kept);
  const tokenIds = new Set(getTokenRowIds());
  for (const condition of removed) {
    removeMarkerIfUnused(condition);
    if (!condition.carried) {
      conditionEnded(condition, { reason: 'rowDeleted' });
    } else if (tokenIds.has(condition.targetTokenId)) {
      // The GM took a Saved Effect's row out by hand: hide it this combat.
      hideCarried(condition);
    }
  }

  return removed.length;
}

/**
 * Collects conditions that expired or decremented when an anchor token turn ended,
 * plus start-of-turn conditions whose anchor token's turn just began.
 *
 * @param {string} endedTurnTokenId Token id whose turn ended.
 * @param {string} startedTurnTokenId Token id whose turn started.
 * @returns {{ expired: object[], decremented: object[] }} Expired and decremented condition records.
 */
function collectExpiredConditions(endedTurnTokenId, startedTurnTokenId) {
  const expired = [];
  const decremented = [];

  for (const condition of getActiveConditions()) {
    const anchored = Boolean(endedTurnTokenId) && isAnchoredTo(condition, endedTurnTokenId);
    if (
      decrementDuration(condition, endedTurnTokenId) ||
      expiresAtTurnStart(condition, startedTurnTokenId)
    ) {
      expired.push(condition);
    } else if (anchored) {
      decremented.push(condition);
    }
  }

  return { expired, decremented };
}

/**
 * Returns true when a condition's duration is anchored to the given token.
 *
 * @param {object} condition Active condition record.
 * @param {string} tokenId Token id to check against.
 * @returns {boolean} True when anchored.
 */
function isAnchoredTo(condition, tokenId) {
  const d = condition.duration;
  return d?.anchor === tokenId;
}

/**
 * Returns a GM player id for automated whispers.
 *
 * @returns {string} GM player id or an empty string.
 */
function getPrimaryGmId() {
  return getGmPlayerIds()[0] || '';
}

/**
 * Registers Roll20 event handlers.
 *
 * @returns {void}
 */
function registerEventHandlers() {
  // Each handler runs as one batch, so triggers and other Mods hear of the
  // conditions that started and ended once the handler is done.
  const batched =
    (handler) =>
    (...args) =>
      runBatch(() => handler(...args));
  on('ready', batched(checkInstall));
  on('chat:message', handleInput);
  on('change:graphic', batched(handleTokenChange));
  on('add:graphic', (token) => {
    // A token dragged from the Journal gets its character link just after it is made
    setTimeout(() => runBatch(() => handleTokenAdd(token)), 100);
  });
  on('destroy:graphic', batched(handleTokenDestroy));
  on('change:campaign:turnorder', batched(handleTurnOrderChange));
  on('change:handout', batched(handleTriggerHandoutChange));
  on('destroy:handout', handleTriggerHandoutDestroy);
}

registerEventHandlers();

// Published at load, so Mods that start before Condition Tracker's ready
// handler can still see it; its functions are only called after ready.
globalThis.ConditionTracker = buildApi();
