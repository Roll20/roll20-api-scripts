// Activating traps.
//
// One activation: the trap fires once (after any delay), its once-only
// effects run once (sound, special effects, scenery, chained traps, companion
// tasks), then the theme resolves each affected token. Every activation has an
// ID, is announced to listeners once, and reports one outcome per target.
//
// Loops are refused: a trap already in the chain that led here does not go
// off again, and chains stop at the "maxChainDepth" setting.

import { broadcastAsAnnouncer, whisperGM } from './announce.js';
import { directedMessage } from './chat.js';
import { applyCondition, startTask } from './companions.js';
import { readConfig } from './config.js';
import { MARKER, OUTCOME_LIST, OUTCOMES, SOURCES, WHEN } from './constants.js';
import { diagnose } from './diagnostics.js';
import {
  commandVars,
  playAreaOfEffect,
  playFx,
  playKaboom,
  playSound,
  runCommands,
  runTokenMod,
} from './effects.js';
import { emit } from './events.js';
import { filterInSight, getPath, tokenInArea, unitsToPixels } from './geometry.js';
import { t } from './i18n.js';
import { getTheme, getThemeByName } from './registry.js';
import { revealTrap } from './reveal.js';
import { runScenery } from './scenery.js';
import { getLang, getSettings, getState, rememberActivation } from './state.js';
import { TrapEffect } from './trapEffect.js';
import { findTrap, getTrapsOnPage, isDisabled, isTrap, trapName } from './traps.js';
import { asList, makeId, toNumber, toText, unique } from './utils.js';

// Traps activating right now, to stop a listener or callback re-entering.
const firing = new Set();
// Activations still waiting for outcomes, by ID.
const live = new Map();
// Timers for delayed activations, by activation ID.
const timers = new Map();

/**
 * Returns the activation shape's tokens, the burst or the trap's own area.
 * Tokens the trap ignores, flying tokens (unless the trap affects them) and
 * the trap's own scenery and artwork are left out.
 *
 * @param {object} trap Trap token.
 * @param {object} config Trap settings.
 * @param {object|null} triggerToken Token that set the trap off.
 * @returns {object[]} Affected tokens.
 */
export function getVictims(trap, config, triggerToken) {
  const pageId = trap.get('_pageid');
  const others = findObjs({ _pageid: pageId, _type: 'graphic', layer: 'objects' });
  let victims = [];
  if (Array.isArray(config.effectShape)) {
    for (const pathId of config.effectShape) {
      const path = getPath(pathId);
      if (!path) {
        diagnose('diagnostics.areaMissing', { trap: trapName(trap), id: pathId });
        continue;
      }
      victims.push(...others.filter((tok) => tokenInArea(tok, path)));
    }
  } else {
    if (triggerToken) {
      victims.push(triggerToken);
    }
    const radius = toNumber(trap.get('aura1_radius'));
    const range = radius ? unitsToPixels(pageId, radius) : 0;
    victims.push(...filterInSight(trap, others, range, !!trap.get('aura1_square')));
  }
  const ignores = new Set(Array.isArray(config.ignores) ? config.ignores : []);
  const props = new Set([
    ...(config.reveal?.art || []),
    ...(config.scenery || []).flatMap((a) => a.tokens || []),
  ]);
  const flyingOk = !!trap.get(`status_${MARKER.FLYING}`);
  return unique(victims.filter(Boolean)).filter(
    (tok) =>
      tok.id !== trap.id &&
      !ignores.has(tok.id) &&
      !props.has(tok.id) &&
      !isTrap(tok) &&
      (flyingOk || !tok.get(`status_${MARKER.FLYING}`))
  );
}

/**
 * Asks for a trap to go off. This is the one way in: movement, the Activate
 * button, chat commands, chained traps and other Mods all come here.
 *
 * @param {object|string} trapOrId Trap token, ID or name.
 * @param {object} [options] Options.
 * @param {string} [options.source] How it started (SOURCES).
 * @param {object|string} [options.triggerToken] Token (or ID) that set it off.
 * @param {string[]} [options.chain] Trap IDs that led here.
 * @param {boolean} [options.force=false] Fire even when disabled.
 * @param {boolean} [options.immediate=false] Skip the trap's delay.
 * @param {boolean} [options.triggerIsTarget=true] The trigger token is affected by a self or burst trap.
 * @param {string} [options.activationId] ID to use (delayed activations keep theirs).
 * @param {object} [options.origin] Free data from the caller, passed to listeners.
 * @returns {{ok: boolean, activationId?: string, delayed?: boolean, reason?: string}} Result.
 */
export function activate(trapOrId, options = {}) {
  const trap = typeof trapOrId === 'string' ? findTrap(trapOrId, options.pageId) : trapOrId || null;
  if (!trap) {
    return { ok: false, reason: 'notFound' };
  }
  if (!isTrap(trap)) {
    return { ok: false, reason: 'notATrap' };
  }
  const chain = Array.isArray(options.chain) ? options.chain : [];
  if (chain.includes(trap.id) || firing.has(trap.id)) {
    diagnose('diagnostics.loop', { trap: trapName(trap) });
    return { ok: false, reason: 'loop' };
  }
  if (chain.length >= getSettings().maxChainDepth) {
    diagnose('diagnostics.tooDeep', { trap: trapName(trap), depth: chain.length });
    return { ok: false, reason: 'tooDeep' };
  }
  if (isDisabled(trap) && !options.force) {
    return { ok: false, reason: 'disabled' };
  }
  const triggerToken =
    typeof options.triggerToken === 'string'
      ? getObj('graphic', options.triggerToken)
      : options.triggerToken || null;
  const { config, ok, fallback, error } = readConfig(trap);
  if (!ok) {
    reportConfigProblem(trap, error, fallback);
  }
  const id = options.activationId || makeId('act');
  const source = options.source || SOURCES.API;
  const delay = toNumber(config.delay);
  if (delay && delay > 0 && !options.immediate) {
    return delayActivation(trap, {
      id,
      source,
      triggerToken,
      chain,
      delay,
      origin: options.origin,
      triggerIsTarget: options.triggerIsTarget !== false,
    });
  }
  fire(trap, config, {
    id,
    source,
    triggerToken,
    chain,
    origin: options.origin,
    triggerIsTarget: options.triggerIsTarget !== false,
  });
  return { ok: true, activationId: id };
}

/**
 * Tells the GM a trap's settings could not be read.
 *
 * @param {object} trap Trap token.
 * @param {object} error Parse error {key, vars}.
 * @param {boolean} fallback True when the last good settings were used.
 * @returns {void}
 */
export function reportConfigProblem(trap, error, fallback) {
  diagnose(fallback ? 'diagnostics.configFallback' : 'diagnostics.configBroken', {
    trap: trapName(trap),
    detail: error ? t(error.key, getLang(), error.vars || {}) : '',
  });
}

/**
 * Starts a trap's delay. The trap is switched off meanwhile, so it cannot be
 * set off twice; Re-arm switches it back on. The wait is kept in state, so a
 * sandbox restart does not lose it.
 *
 * @param {object} trap Trap token.
 * @param {object} a Activation details.
 * @returns {{ok: boolean, activationId: string, delayed: boolean}} Result.
 */
function delayActivation(trap, a) {
  const s = getState();
  trap.set(`status_${MARKER.DISABLED}`, true);
  s.disarmed[trap.id] = { by: 'delay', at: Date.now() };
  s.pending[a.id] = {
    trapId: trap.id,
    due: Date.now() + a.delay * 1000,
    source: a.source,
    triggerTokenId: a.triggerToken?.id || null,
    chain: a.chain,
    origin: a.origin ?? null,
    triggerIsTarget: a.triggerIsTarget,
  };
  scheduleDelayed(a.id, a.delay * 1000);
  const lang = getLang();
  const message = a.triggerToken
    ? t('activation.delayedBy', lang, {
        trap: trapName(trap),
        who: a.triggerToken.get('name') || '?',
        seconds: a.delay,
      })
    : t('activation.delayed', lang, { trap: trapName(trap), seconds: a.delay });
  whisperGM(directedMessage(message));
  return { ok: true, activationId: a.id, delayed: true };
}

/**
 * Sets the timer for a delayed activation.
 *
 * @param {string} id Activation ID.
 * @param {number} ms Milliseconds to wait.
 * @returns {void}
 */
function scheduleDelayed(id, ms) {
  clearTimeout(timers.get(id));
  timers.set(
    id,
    setTimeout(
      () => {
        timers.delete(id);
        firePending(id);
      },
      Math.max(0, ms)
    )
  );
}

/**
 * Fires a delayed activation whose time has come.
 *
 * @param {string} id Activation ID.
 * @returns {boolean} True when it fired.
 */
export function firePending(id) {
  const s = getState();
  const p = s.pending[id];
  if (!p) {
    return false;
  }
  delete s.pending[id];
  const trap = getObj('graphic', p.trapId);
  if (!trap) {
    diagnose('diagnostics.delayedGone', { id: p.trapId });
    return false;
  }
  const { config } = readConfig(trap);
  fire(trap, config, {
    id,
    source: p.source,
    triggerToken: p.triggerTokenId ? getObj('graphic', p.triggerTokenId) : null,
    chain: p.chain || [],
    origin: p.origin,
    delayed: true,
    triggerIsTarget: p.triggerIsTarget !== false,
  });
  return true;
}

/**
 * Drops a delayed activation without firing it.
 *
 * @param {string} id Activation ID.
 * @returns {boolean} True when there was one.
 */
export function dropPending(id) {
  const s = getState();
  clearTimeout(timers.get(id));
  timers.delete(id);
  if (!s.pending[id]) {
    return false;
  }
  delete s.pending[id];
  return true;
}

/**
 * Picks up delayed activations after a sandbox restart, by the
 * "restartDelayed" setting: ask the GM, fire them, or drop them.
 *
 * @returns {object[]} The waits found ({id, trapId, overdue}).
 */
export function resumePending() {
  const s = getState();
  const found = [];
  for (const [id, p] of Object.entries(s.pending)) {
    const left = p.due - Date.now();
    found.push({ id, trapId: p.trapId, overdue: left <= 0 });
    const mode = getSettings().restartDelayed;
    if (left > 0) {
      scheduleDelayed(id, left);
    } else if (mode === 'activate') {
      firePending(id);
    } else if (mode === 'drop') {
      dropPending(id);
    }
  }
  return found;
}

/**
 * Runs an activation now.
 *
 * @param {object} trap Trap token.
 * @param {object} config Trap settings.
 * @param {object} a {id, source, triggerToken, chain, origin, delayed}.
 * @returns {object} The activation.
 */
function fire(trap, config, a) {
  firing.add(trap.id);
  const triggerToken =
    a.triggerToken && getObj('graphic', a.triggerToken.id) ? a.triggerToken : null;
  const victims = getVictims(trap, config, a.triggerIsTarget === false ? null : triggerToken);
  const activation = {
    id: a.id,
    trapId: trap.id,
    pageId: trap.get('_pageid'),
    source: a.source,
    triggerTokenId: triggerToken?.id || null,
    victimIds: victims.map((v) => v.id),
    chain: [...(a.chain || []), trap.id],
    origin: a.origin ?? null,
    delayed: !!a.delayed,
    at: Date.now(),
    gmOnly: !!config.gmOnly,
    config,
    targets: new Map(
      victims.map((v) => [v.id, { reported: false, announced: false, outcome: null }])
    ),
    timers: [],
    finished: false,
    theme: getTheme()?.name || 'default',
  };
  live.set(activation.id, activation);
  rememberActivation({
    id: activation.id,
    trapId: trap.id,
    pageId: activation.pageId,
    source: activation.source,
    triggerTokenId: activation.triggerTokenId,
    victimIds: activation.victimIds,
    at: activation.at,
  });
  try {
    emit('activated', publicActivation(activation, trap));
    runOnceEffects(trap, config, activation, triggerToken || victims[0] || null);
    resolveTargets(trap, activation, victims);
  } finally {
    firing.delete(trap.id);
  }
  // Chained traps go off after this one, once.
  if (!activation.gmOnly) {
    activateChained(trap, config, activation);
  }
  if (!activation.targets.size) {
    finish(activation);
  }
  return activation;
}

/**
 * Returns the event data for an activation.
 *
 * @param {object} activation Activation.
 * @param {object} trap Trap token.
 * @returns {object} Event data.
 */
function publicActivation(activation, trap) {
  return {
    activationId: activation.id,
    trapId: activation.trapId,
    trapName: trapName(trap),
    pageId: activation.pageId,
    source: activation.source,
    triggerTokenId: activation.triggerTokenId,
    affectedTokenIds: activation.victimIds,
    chain: activation.chain,
    delayed: activation.delayed,
    origin: activation.origin,
  };
}

/**
 * Runs one of a trap's actions, reporting an error instead of stopping the
 * activation.
 *
 * @param {object} trap Trap token.
 * @param {string} label Action name, for the report.
 * @param {Function} fn Action.
 * @returns {void}
 */
function runGuarded(trap, label, fn) {
  try {
    fn();
  } catch (err) {
    diagnose(
      'diagnostics.actionFailed',
      { trap: trapName(trap), action: label, error: err?.message || String(err) },
      err
    );
  }
}

/**
 * Runs what happens once per activation, whatever the number of targets.
 *
 * @param {object} trap Trap token.
 * @param {object} config Trap settings.
 * @param {object} activation Activation.
 * @param {object|null} aim Token effects are aimed at.
 * @returns {void}
 */
function runOnceEffects(trap, config, activation, aim) {
  const guard = (label, fn) => runGuarded(trap, label, fn);
  if (!activation.gmOnly) {
    guard('sound', () => playSound(config.sound));
    guard('fx', () => playFx(trap, config.fx, aim));
    guard('areaOfEffect', () => playAreaOfEffect(trap, config.areaOfEffect, aim));
    guard('kaboom', () => playKaboom(trap, config.kaboom));
    if (trap.get(`status_${MARKER.REVEAL_ON_ACTIVATE}`) || config.reveal?.onActivate) {
      guard('reveal', () => revealTrap(trap, 'activate'));
    }
  }
  for (const action of config.scenery || []) {
    guard('scenery', () => runScenery(trap, action));
  }
  // TokenMod on chosen tokens, the trigger or the trap: one command.
  const tmTarget = config.tokenModTarget;
  if (config.tokenMod && tmTarget && tmTarget !== 'victims') {
    guard('tokenMod', () =>
      runTokenMod(
        config.tokenMod,
        onceTargetIds(trap, config, activation, tmTarget, 'tokenModTokens')
      )
    );
  }
  // API Command once, or on the trigger, the trap or chosen tokens.
  const apiTarget = config.apiTarget;
  if (config.api && apiTarget && apiTarget !== 'victims') {
    guard('api', () => {
      if (apiTarget === 'once') {
        runCommands(config.api, commandVars(activation, trap, null));
      } else {
        for (const id of onceTargetIds(trap, config, activation, apiTarget, 'apiTokens')) {
          runCommands(config.api, commandVars(activation, trap, getObj('graphic', id)));
        }
      }
    });
  }
  if (config.task?.name) {
    guard('task', () => startTask(trap, config.task, publicActivation(activation, trap)));
  }
}

/**
 * Returns the token IDs a once-only action works on.
 *
 * @param {object} trap Trap token.
 * @param {object} config Trap settings.
 * @param {object} activation Activation.
 * @param {string} target 'trigger', 'trap' or 'tokens'.
 * @param {string} tokensField Field with the chosen token IDs.
 * @returns {string[]} Token IDs.
 */
function onceTargetIds(trap, config, activation, target, tokensField) {
  if (target === 'trigger') {
    return activation.triggerTokenId ? [activation.triggerTokenId] : [];
  }
  if (target === 'trap') {
    return [trap.id];
  }
  if (target === 'tokens') {
    return (config[tokensField] || []).filter((id) => getObj('graphic', id));
  }
  return [];
}

/**
 * Hands each target to the theme. With no targets, the default theme shows
 * the trap's message once, as in 3.x.
 *
 * @param {object} trap Trap token.
 * @param {object} activation Activation.
 * @param {object[]} victims Affected tokens.
 * @returns {void}
 */
function resolveTargets(trap, activation, victims) {
  const theme = getTheme();
  if (!victims.length) {
    const effect = new TrapEffect(trap, undefined, activation);
    (getThemeByName('default') || theme).activateEffect(effect);
    return;
  }
  for (const victim of victims) {
    const effect = new TrapEffect(trap, victim, activation);
    try {
      const result = theme.activateEffect(effect);
      if (result && typeof result.catch === 'function') {
        result.catch((err) => themeFailed(activation, victim.id, theme, err));
      }
    } catch (err) {
      themeFailed(activation, victim.id, theme, err);
    }
  }
}

/**
 * Records a theme failure for one target.
 *
 * @param {object} activation Activation.
 * @param {string} targetId Target token ID.
 * @param {object} theme Trap theme.
 * @param {Error} err Error.
 * @returns {void}
 */
function themeFailed(activation, targetId, theme, err) {
  diagnose(
    'diagnostics.themeFailed',
    { theme: theme?.name || '?', error: err?.message || String(err) },
    err
  );
  settle(activation, targetId, { outcome: OUTCOMES.ERROR, error: err?.message || String(err) });
}

/**
 * Sets off the traps this one is chained to, once.
 *
 * @param {object} trap Trap token.
 * @param {object} config Trap settings.
 * @param {object} activation Activation.
 * @returns {void}
 */
function activateChained(trap, config, activation) {
  const names = asList(config.triggers);
  if (!names.length) {
    return;
  }
  const others = getTrapsOnPage(trap.get('_pageid')).filter(
    (other) =>
      other.id !== trap.id && (names.includes(other.id) || names.includes(other.get('name')))
  );
  for (const other of others) {
    activate(other, {
      source: SOURCES.CHAIN,
      triggerToken: activation.triggerTokenId,
      chain: activation.chain,
      origin: { chainedFrom: activation.id },
    });
  }
}

/**
 * Sends a target's announcement: called by TrapEffect.announce() inside an
 * activation.
 *
 * @param {TrapEffect} effect Effect.
 * @param {string} html Message HTML.
 * @returns {void}
 */
export function announceFor(effect, html) {
  const activation = effect.activation;
  if (activation.gmOnly) {
    whisperGM(html);
  } else {
    broadcastAsAnnouncer(html);
  }
  if (effect.notes) {
    whisperGM(`${t('messages.trapNotes', getLang())}<br/>${effect.notes}`);
  }
  const target = effect.victim;
  if (!target) {
    return;
  }
  const entry = activation.targets.get(target.id);
  if (!entry || entry.announced) {
    return;
  }
  entry.announced = true;
  runTargetActions(effect, WHEN.ALWAYS, null);
  if (entry.reported) {
    runTargetActions(effect, null, entry.outcome);
  } else {
    // A theme that never reports a result: report "unavailable" in time.
    const timer = setTimeout(() => {
      if (!entry.reported) {
        settle(activation, target.id, { outcome: OUTCOMES.UNAVAILABLE });
      }
    }, getSettings().outcomeTimeout * 1000);
    activation.timers.push(timer);
  }
}

/**
 * Records a theme's result for one target: called by TrapEffect.reportOutcome().
 *
 * @param {TrapEffect} effect Effect.
 * @param {object} result Result from the theme.
 * @returns {void}
 */
export function reportOutcomeFor(effect, result) {
  settle(effect.activation, effect.victimId, result, effect);
}

/**
 * Cleans a theme's result.
 *
 * @param {*} result Raw result.
 * @returns {object} Clean result.
 */
function cleanOutcome(result) {
  const r = result && typeof result === 'object' ? result : {};
  const outcome = OUTCOME_LIST.includes(r.outcome) ? r.outcome : OUTCOMES.AFFECTED;
  const damage = (Array.isArray(r.damage) ? r.damage : [])
    .map((d) => ({ amount: toNumber(d?.amount), type: toText(d?.type) || null }))
    .filter((d) => d.amount !== null);
  const extra = {};
  // A theme with several checks (an attack, then a save) lists each result.
  if (Array.isArray(r.steps)) {
    extra.steps = r.steps.filter((s) => OUTCOME_LIST.includes(s));
  }
  for (const key of ['roll', 'ac', 'save', 'dc', 'error', 'details']) {
    if (r[key] !== undefined && r[key] !== null) {
      extra[key] = r[key];
    }
  }
  return { outcome, damage, ...extra };
}

/**
 * Settles one target's result: emits the outcome event and runs the actions
 * that wait for it. Each target settles once.
 *
 * @param {object} activation Activation.
 * @param {string} targetId Target token ID.
 * @param {object} result Result.
 * @param {TrapEffect} [effect] The effect, when the theme reported it.
 * @returns {void}
 */
function settle(activation, targetId, result, effect) {
  const entry = activation?.targets.get(targetId);
  if (!entry || entry.reported) {
    return;
  }
  const clean = cleanOutcome(result);
  entry.reported = true;
  entry.outcome = clean;
  const trap = getObj('graphic', activation.trapId);
  emit('outcome', {
    activationId: activation.id,
    trapId: activation.trapId,
    pageId: activation.pageId,
    targetTokenId: targetId,
    theme: activation.theme,
    ...clean,
  });
  if (clean.outcome === OUTCOMES.ERROR) {
    diagnose('diagnostics.outcomeError', {
      trap: trap ? trapName(trap) : activation.trapId,
      error: clean.error || '?',
    });
  }
  // Actions waiting for a result run now if the target was announced; if not,
  // announce() runs them.
  if (entry.announced) {
    const target = getObj('graphic', targetId);
    if (target && trap) {
      runTargetActions(effect || new TrapEffect(trap, target, activation), null, clean);
    }
  }
  if ([...activation.targets.values()].every((e) => e.reported)) {
    finish(activation);
  }
}

/**
 * Returns true when an action's "when" matches a result.
 *
 * @param {string} when WHEN value.
 * @param {object|null} outcome Result, or null for "always" actions.
 * @returns {boolean} True when it should run.
 */
export function whenMatches(when, outcome) {
  const w = when || WHEN.ALWAYS;
  if (!outcome) {
    return w === WHEN.ALWAYS;
  }
  if (w === WHEN.ALWAYS) {
    return false;
  }
  // Every check counts: after an attack and a save, "hit" and "saveFailed"
  // can both match.
  const all = [outcome.outcome, ...(Array.isArray(outcome.steps) ? outcome.steps : [])];
  if (w === WHEN.AFFECTED) {
    return all.some((o) => [OUTCOMES.HIT, OUTCOMES.SAVE_FAILED, OUTCOMES.AFFECTED].includes(o));
  }
  return all.includes(w);
}

/**
 * Runs one target's actions: TokenMod and API Command aimed at affected
 * tokens, and Condition Tracker conditions.
 *
 * @param {TrapEffect} effect Effect for the target.
 * @param {string|null} whenAlways WHEN.ALWAYS to run "always" actions.
 * @param {object|null} outcome The result, to run actions waiting for it.
 * @returns {void}
 */
function runTargetActions(effect, whenAlways, outcome) {
  const activation = effect.activation;
  const config = activation.config;
  const trap = effect.trap;
  const target = effect.victim;
  const check = (when) => (whenAlways ? whenMatches(when, null) : whenMatches(when, outcome));
  const guard = (label, fn) => runGuarded(trap, label, fn);
  // 3.x skipped TokenMod and API Command on GM-only traps; a target chosen
  // in 4.0 always runs.
  const legacyQuiet = (field) => activation.gmOnly && !config[field];
  if (
    config.tokenMod &&
    (config.tokenModTarget || 'victims') === 'victims' &&
    !legacyQuiet('tokenModTarget')
  ) {
    if (check(config.tokenModWhen)) {
      guard('tokenMod', () => runTokenMod(config.tokenMod, [target.id]));
    }
  }
  if (config.api && (config.apiTarget || 'victims') === 'victims' && !legacyQuiet('apiTarget')) {
    if (check(config.apiWhen)) {
      guard('api', () => runCommands(config.api, commandVars(activation, trap, target)));
    }
  }
  if (config.condition?.name && check(config.condition.when || WHEN.AFFECTED)) {
    guard('condition', () => applyCondition(trap, config.condition, target, activation));
  }
}

/**
 * Ends an activation: clears its timers and deletes a one-shot trap.
 *
 * @param {object} activation Activation.
 * @returns {void}
 */
function finish(activation) {
  if (activation.finished) {
    return;
  }
  activation.finished = true;
  activation.timers.forEach(clearTimeout);
  live.delete(activation.id);
  if (activation.config.destroyable) {
    const trap = getObj('graphic', activation.trapId);
    if (trap) {
      keepDeletedCopy(trap);
      trap.remove();
    }
  }
}

/**
 * Keeps a copy of a one-shot trap before it is deleted, so Re-arm can offer
 * to make it again.
 *
 * @param {object} trap Trap token.
 * @returns {void}
 */
function keepDeletedCopy(trap) {
  const keys = [
    'name',
    'imgsrc',
    'left',
    'top',
    'width',
    'height',
    'rotation',
    'layer',
    'gmnotes',
    'statusmarkers',
    'aura1_radius',
    'aura1_square',
    'aura1_color',
    'aura2_radius',
    'aura2_square',
    'aura2_color',
    'showname',
    'represents',
  ];
  const copy = { pageid: trap.get('_pageid'), deletedAt: Date.now() };
  for (const key of keys) {
    copy[key] = trap.get(key);
  }
  getState().deleted[trap.id] = copy;
}

/**
 * Runs a trap's announcement outside an activation (a theme or Mod calling
 * TrapEffect.announce() directly): everything once, as 3.x did.
 *
 * @param {TrapEffect} effect Effect.
 * @param {string|null} html Message HTML.
 * @param {object} [options] Options.
 * @param {boolean} [options.triggersOnly=false] Only set off chained traps.
 * @returns {void}
 */
export function runStandaloneAnnounce(effect, html, { triggersOnly = false } = {}) {
  const trap = effect.trap;
  const config = effect.json;
  const activation = {
    id: makeId('act'),
    trapId: trap.id,
    triggerTokenId: effect.victimId || null,
    victimIds: effect.victimId ? [effect.victimId] : [],
    chain: [],
  };
  if (triggersOnly) {
    activateChained(trap, config, { ...activation, chain: [trap.id] });
    return;
  }
  if (effect.gmOnly) {
    whisperGM(html);
  } else {
    broadcastAsAnnouncer(html);
  }
  if (effect.notes) {
    whisperGM(`${t('messages.trapNotes', getLang())}<br/>${effect.notes}`);
  }
  if (effect.gmOnly) {
    return;
  }
  if (trap.get(`status_${MARKER.REVEAL_ON_ACTIVATE}`)) {
    revealTrap(trap, 'activate');
  }
  playSound(config.sound);
  playFx(trap, config.fx, effect.victim || null);
  playAreaOfEffect(trap, config.areaOfEffect, effect.victim || null);
  playKaboom(trap, config.kaboom);
  if (effect.victim) {
    runTokenMod(config.tokenMod, [effect.victim.id]);
  }
  runCommands(effect.api, commandVars(activation, trap, effect.victim || null));
  activateChained(trap, config, { ...activation, chain: [trap.id] });
}

/**
 * Returns an activation still waiting for results (for tests and status).
 *
 * @param {string} id Activation ID.
 * @returns {object|undefined} Activation.
 */
export function getLiveActivation(id) {
  return live.get(id);
}
