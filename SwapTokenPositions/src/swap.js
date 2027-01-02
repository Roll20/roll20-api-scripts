import { whisperError, whisperLine } from './chat.js';
import { HIDDEN_MOVE_MS } from './constants.js';
import { spawnPointFx, spawnTravelFx } from './effects.js';
import { t } from './i18n.js';
import { getLang } from './state.js';
import { escapeForChat, toText } from './utils.js';

/**
 * Whispers an error to whoever sent a command.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {string} key Message key under errors.*.
 * @param {object} [vars] Values for the message.
 * @returns {null} Nothing, so a failed lookup can return it.
 */
function refuse(msg, key, vars) {
  whisperError(msg.playerid, t(`errors.${key}`, getLang(), vars));
  return null;
}

/**
 * Tells whoever sent the command that two tokens have swapped.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {object} token1 First token object.
 * @param {object} token2 Second token object.
 * @returns {void}
 */
function reportSwap(msg, token1, token2) {
  const lang = getLang();
  const [first, second] = [token1, token2].map(
    (token, i) => toText(token.get('name')) || t('messages.unnamed', lang, { number: i + 1 })
  );
  whisperLine(msg.playerid, escapeForChat(t('messages.swapped', lang, { first, second })));
}

/**
 * Resolves a token object by its Roll20 graphic ID.
 *
 * @param {string} id Token graphic ID.
 * @returns {object|null} Token object or null when not found.
 */
function resolveTokenById(id) {
  return getObj('graphic', id) ?? null;
}

/**
 * Finds all graphic tokens with a given name on a specific page.
 *
 * @param {string} name Token name to search for.
 * @param {string} pageId Page to search on.
 * @returns {object[]} Array of matching token objects.
 */
function resolveTokensByName(name, pageId) {
  return findObjs({ type: 'graphic', pageid: pageId, name }).filter(
    (t) => t.get('subtype') === 'token'
  );
}

/**
 * Resolves a token by ID first, then by name on the page the players are on.
 *
 * @param {string} input Token ID or name.
 * @param {object} msg Roll20 chat message object.
 * @returns {object|null} Token, or null when there is not exactly one.
 */
function resolveTokenInput(input, msg) {
  const byId = resolveTokenById(input);
  if (byId) {
    return byId;
  }
  const byName = resolveTokensByName(input, Campaign().get('playerpageid'));
  if (byName.length === 1) {
    return byName[0];
  }
  return refuse(msg, byName.length > 1 ? 'manyTokens' : 'unknownToken', { name: input });
}

/**
 * Resolves the two tokens named with --token1 and --token2.
 *
 * @param {string} token1Input ID or name for the first token.
 * @param {string} token2Input ID or name for the second token.
 * @param {object} msg Roll20 chat message object.
 * @returns {Array<object>|null} Two token objects, or null when they cannot be swapped.
 */
export function resolveExplicitTokenPair(token1Input, token2Input, msg) {
  const token1 = resolveTokenInput(token1Input, msg);
  const token2 = token1 && resolveTokenInput(token2Input, msg);
  if (!token2) {
    return null;
  }
  if (token1.get('_id') === token2.get('_id')) {
    return refuse(msg, 'sameToken');
  }
  if (token1.get('pageid') !== token2.get('pageid')) {
    return refuse(msg, 'samePage');
  }
  return [token1, token2];
}

/**
 * Resolves the two selected tokens.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {Array<object>|null} Two token objects, or null when they cannot be swapped.
 */
export function getSelectedTokens(msg) {
  const selected = msg.selected || [];
  if (selected.length !== 2) {
    return refuse(msg, 'selectTwo', { count: selected.length });
  }
  const [token1, token2] = selected.map(({ _id }) => getObj('graphic', _id));
  if (!token1 || !token2) {
    return refuse(msg, 'tokenGone');
  }
  if (token1.get('pageid') !== token2.get('pageid')) {
    return refuse(msg, 'samePage');
  }
  return [token1, token2];
}

/**
 * Confirms both tokens reached their intended destination coordinates.
 *
 * @param {object} token1 First token object.
 * @param {object} token2 Second token object.
 * @param {{left:number, top:number}} pos1 Original position for token1.
 * @param {{left:number, top:number}} pos2 Original position for token2.
 * @returns {boolean} True when both tokens match expected post-swap coordinates.
 */
function hasVerifiedSwapPosition(token1, token2, pos1, pos2) {
  return (
    token1.get('left') === pos2.left &&
    token1.get('top') === pos2.top &&
    token2.get('left') === pos1.left &&
    token2.get('top') === pos1.top
  );
}

/**
 * Resolves the current live token objects from stored ids.
 *
 * @param {string} token1Id First token id.
 * @param {string} token2Id Second token id.
 * @returns {{token1:object, token2:object}|null} Live tokens or null when missing.
 */
function getLiveTokenPair(token1Id, token2Id) {
  const token1 = getObj('graphic', token1Id);
  const token2 = getObj('graphic', token2Id);
  if (!token1 || !token2) {
    return null;
  }
  return { token1, token2 };
}

/**
 * Puts back whichever token is left when the other one was deleted mid-swap.
 * In a hidden swap, one that had already moved stays hidden until players
 * cannot see it slide back.
 *
 * @param {object} context Token IDs and starting positions, and the starting
 *   layers when the swap hides the tokens.
 * @returns {void}
 */
function returnSurvivor({ token1Id, token2Id, pos1, pos2, layer1, layer2 }) {
  for (const [id, { left, top }, layer] of [
    [token1Id, pos1, layer1],
    [token2Id, pos2, layer2],
  ]) {
    const token = getObj('graphic', id);
    if (!token) {
      continue;
    }
    const hasMoved = token.get('left') !== left || token.get('top') !== top;
    token.set({ left, top });
    if (layer && hasMoved) {
      setTimeout(() => getObj('graphic', id)?.set({ layer }), HIDDEN_MOVE_MS);
    } else if (layer) {
      token.set({ layer });
    }
  }
}

/**
 * Resolves live tokens. When one is gone, cancels the swap and puts the other
 * one back where it started.
 *
 * @param {object} context Token IDs, starting positions and layers, and the message.
 * @param {(tokens:{token1:object, token2:object})=>void} callback Work to execute when tokens are live.
 * @returns {boolean} True when callback ran; false when tokens were missing.
 */
function withLiveTokens(context, callback) {
  const livePair = getLiveTokenPair(context.token1Id, context.token2Id);
  if (!livePair) {
    returnSurvivor(context);
    refuse(context.msg, 'cancelled');
    return false;
  }
  callback(livePair);
  return true;
}

/**
 * Spawns destination FX at both destination points after an optional delay.
 *
 * @param {{left:number, top:number, page:string}} pos1 Original position for token1.
 * @param {{left:number, top:number, page:string}} pos2 Original position for token2.
 * @param {string} destinationFx FX to spawn at destination points.
 * @param {number} delayMs Delay in milliseconds before spawning FX.
 * @returns {void}
 */
function scheduleDestinationFx(pos1, pos2, destinationFx, delayMs) {
  const spawn = () => {
    spawnPointFx(pos2.left, pos2.top, destinationFx, pos2.page);
    spawnPointFx(pos1.left, pos1.top, destinationFx, pos1.page);
  };

  if (delayMs > 0) {
    setTimeout(spawn, delayMs);
    return;
  }

  spawn();
}

/**
 * Keeps travel FX visible for the configured travel duration.
 *
 * Roll20's spawnFxBetweenPoints API does not expose a duration argument for
 * built-in beam FX, so persistence is achieved by re-spawning bursts across
 * the travel window.
 *
 * @param {{left:number, top:number, page:string}} pos1 Start position.
 * @param {{left:number, top:number, page:string}} pos2 End position.
 * @param {string} travelFx Travel FX type.
 * @param {number} durationMs Duration in milliseconds.
 * @param {Function} onComplete Callback when the FX window completes.
 * @returns {void}
 */
function sustainTravelFx(pos1, pos2, travelFx, durationMs, onComplete) {
  if (travelFx === 'none') {
    onComplete();
    return;
  }

  if (durationMs <= 0) {
    spawnTravelFx(pos1, pos2, travelFx);
    onComplete();
    return;
  }

  const pulseMs = 350;
  const startedAt = Date.now();

  const pulse = () => {
    spawnTravelFx(pos1, pos2, travelFx);
    if (Date.now() - startedAt >= durationMs) {
      onComplete();
      return;
    }
    setTimeout(pulse, pulseMs);
  };

  pulse();
}

/**
 * Animates both tokens toward their destination over the configured travel duration.
 *
 * @param {object} token1 First token object.
 * @param {object} token2 Second token object.
 * @param {{left:number, top:number}} pos1 Original position for token1.
 * @param {{left:number, top:number}} pos2 Original position for token2.
 * @param {number} durationMs Travel animation duration in milliseconds.
 * @param {object} msg Roll20 chat message object.
 * @param {Function} onComplete Callback after animation reaches the destination.
 * @returns {void}
 */
function animateTravel(token1, token2, pos1, pos2, durationMs, msg, onComplete) {
  if (durationMs <= 0) {
    onComplete();
    return;
  }

  const token1Id = token1.get('_id');
  const token2Id = token2.get('_id');
  const context = { token1Id, token2Id, pos1, pos2, msg };
  // Roll20 can coalesce very frequent token updates. Use paced, fixed steps so
  // travel visibly spans the configured duration.
  const maxTickMs = 120;
  const stepCount = Math.max(1, Math.ceil(durationMs / maxTickMs));
  const stepIntervalMs = durationMs / stepCount;
  let stepIndex = 0;

  const step = () => {
    stepIndex += 1;
    const progress = Math.min(stepIndex / stepCount, 1);

    const nextToken1Left = pos1.left + (pos2.left - pos1.left) * progress;
    const nextToken1Top = pos1.top + (pos2.top - pos1.top) * progress;
    const nextToken2Left = pos2.left + (pos1.left - pos2.left) * progress;
    const nextToken2Top = pos2.top + (pos1.top - pos2.top) * progress;

    if (
      !withLiveTokens(context, ({ token1: liveToken1, token2: liveToken2 }) => {
        liveToken1.set({ left: nextToken1Left, top: nextToken1Top });
        liveToken2.set({ left: nextToken2Left, top: nextToken2Top });
      })
    ) {
      return;
    }

    if (progress >= 1) {
      onComplete();
      return;
    }

    setTimeout(step, stepIntervalMs);
  };

  setTimeout(step, stepIntervalMs);
}

/**
 * Swaps token coordinates, verifies the result, and runs a completion callback.
 *
 * @param {object} token1 First token object.
 * @param {object} token2 Second token object.
 * @param {{left:number, top:number, page:string}} pos1 Original position for token1.
 * @param {{left:number, top:number, page:string}} pos2 Original position for token2.
 * @param {object} msg Roll20 chat message object.
 * @param {Function} [onVerified] Optional callback executed after verification.
 * @param {Function} [onFailed] Optional callback executed when verification fails.
 * @returns {void}
 */
export function performSwap(token1, token2, pos1, pos2, msg, onVerified, onFailed) {
  const token1Id = token1.get('_id');
  const token2Id = token2.get('_id');
  const context = { token1Id, token2Id, pos1, pos2, msg };

  if (
    !withLiveTokens(context, ({ token1: liveToken1, token2: liveToken2 }) => {
      liveToken1.set({ left: pos2.left, top: pos2.top });
      liveToken2.set({ left: pos1.left, top: pos1.top });
    })
  ) {
    return;
  }

  const maxVerificationAttempts = 8;
  const verificationRetryMs = 50;
  let attempt = 0;

  const verifyThenFinalize = () => {
    const livePair = getLiveTokenPair(token1Id, token2Id);
    if (!livePair) {
      returnSurvivor(context);
      refuse(msg, 'cancelled');
      if (typeof onFailed === 'function') {
        onFailed();
      }
      return;
    }

    if (hasVerifiedSwapPosition(livePair.token1, livePair.token2, pos1, pos2)) {
      reportSwap(msg, livePair.token1, livePair.token2);
      if (typeof onVerified === 'function') {
        onVerified();
      }
      return;
    }

    attempt += 1;
    if (attempt >= maxVerificationAttempts) {
      refuse(msg, 'failed');
      if (typeof onFailed === 'function') {
        onFailed();
      }
      return;
    }

    setTimeout(verifyThenFinalize, verificationRetryMs);
  };

  verifyThenFinalize();
}

/**
 * Moves the tokens in view of everyone, with the travel effect between them.
 *
 * @param {object} context Tokens, positions, effects and waits of the swap.
 * @returns {void}
 */
function runNormalTravelPhase(context) {
  const {
    token1,
    token2,
    pos1,
    pos2,
    travelFx,
    destinationFx,
    msg,
    msTravelTime,
    msSwapDelay,
    msBeforeDestinationFx,
  } = context;

  const runSwap = () => {
    performSwap(token1, token2, pos1, pos2, msg, () => {
      scheduleDestinationFx(pos1, pos2, destinationFx, msBeforeDestinationFx);
    });
  };

  let completedTracks = 0;
  const finishTravelPhase = () => {
    completedTracks += 1;
    if (completedTracks < 2) {
      return;
    }
    if (msSwapDelay > 0) {
      setTimeout(runSwap, msSwapDelay);
    } else {
      runSwap();
    }
  };

  animateTravel(token1, token2, pos1, pos2, msTravelTime, msg, finishTravelPhase);
  sustainTravelFx(pos1, pos2, travelFx, msTravelTime, finishTravelPhase);
}

/**
 * Hides the tokens on the GM layer while they change places, and for at least
 * HIDDEN_MOVE_MS after that.
 *
 * @param {object} context Tokens, positions, effects and waits of the swap.
 * @returns {void}
 */
function runInvisibleTravelPhase(context) {
  const {
    token1,
    token2,
    pos1,
    pos2,
    travelFx,
    destinationFx,
    msg,
    msTravelTime,
    msSwapDelay,
    msBeforeDestinationFx,
  } = context;
  const hideRenderBufferMs = 80;
  const revealRenderBufferMs = 120;
  const token1Id = token1.get('_id');
  const token2Id = token2.get('_id');

  const layer1 = token1.get('layer');
  const layer2 = token2.get('layer');

  const swap = { token1Id, token2Id, pos1, pos2, layer1, layer2, msg };

  const revealThenFx = () => {
    withLiveTokens(swap, (live) => {
      // Restore layer — tokens appear at their new positions with no render artifact.
      live.token1.set({ layer: layer1 });
      live.token2.set({ layer: layer2 });
      setTimeout(() => scheduleDestinationFx(pos1, pos2, destinationFx, 0), revealRenderBufferMs);
    });
  };

  const doMove = () => {
    withLiveTokens(swap, (live) => {
      // Tokens are on the GM layer so the position change is invisible to players.
      live.token1.set({ left: pos2.left, top: pos2.top });
      live.token2.set({ left: pos1.left, top: pos1.top });
      reportSwap(msg, live.token1, live.token2);

      setTimeout(revealThenFx, Math.max(msBeforeDestinationFx, HIDDEN_MOVE_MS));
    });
  };

  // Moving to gmlayer removes tokens from the player canvas instantly — no
  // position-change flash, unlike baseOpacity which Roll20 ignores on move renders.
  if (
    !withLiveTokens(swap, ({ token1: liveToken1, token2: liveToken2 }) => {
      liveToken1.set({ layer: 'gmlayer' });
      liveToken2.set({ layer: 'gmlayer' });
    })
  ) {
    return;
  }

  setTimeout(() => {
    sustainTravelFx(pos1, pos2, travelFx, msTravelTime, () => {});

    const msBeforeHiddenSwap = msTravelTime + msSwapDelay;
    if (msBeforeHiddenSwap > 0) {
      setTimeout(doMove, msBeforeHiddenSwap);
      return;
    }
    doMove();
  }, hideRenderBufferMs);
}

/**
 * Executes staged FX before performing the final swap.
 *
 * @param {object} config Effective swap configuration.
 * @param {object} token1 First token object.
 * @param {object} token2 Second token object.
 * @param {{left:number, top:number, page:string}} pos1 Original position for token1.
 * @param {{left:number, top:number, page:string}} pos2 Original position for token2.
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
export function executeSwapPipeline(config, token1, token2, pos1, pos2, msg) {
  const {
    originFx,
    travelFx,
    travelMode,
    destinationFx,
    originTime,
    travelTime,
    swapDelay,
    destinationDelay,
    destinationTime,
  } = config;

  const msBeforeTravel = originTime * 1000;
  const msTravelTime = travelTime * 1000;
  const msSwapDelay = swapDelay * 1000;
  const msBeforeDestinationFx = (destinationDelay + destinationTime) * 1000;
  const useInvisibleTravel = travelMode === 'invisible';

  spawnPointFx(pos1.left, pos1.top, originFx, pos1.page);
  spawnPointFx(pos2.left, pos2.top, originFx, pos2.page);

  setTimeout(() => {
    if (useInvisibleTravel) {
      runInvisibleTravelPhase({
        token1,
        token2,
        pos1,
        pos2,
        travelFx,
        destinationFx,
        msg,
        msTravelTime,
        msSwapDelay,
        msBeforeDestinationFx,
      });
      return;
    }

    runNormalTravelPhase({
      token1,
      token2,
      pos1,
      pos2,
      travelFx,
      destinationFx,
      msg,
      msTravelTime,
      msSwapDelay,
      msBeforeDestinationFx,
    });
  }, msBeforeTravel);
}
