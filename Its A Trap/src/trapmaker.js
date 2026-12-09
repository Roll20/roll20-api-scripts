// TrapMaker: the trap's settings card in chat. Each row is a button that asks
// for the new value with a Roll20 query; buttons carry the trap's ID, so two
// GMs editing two traps never cross.
//
// Every change is checked before it is saved. Selections for trigger lines
// and activation shapes are checked for type, page, fill and closure, and a
// change that fails leaves the trap's previous settings in place.

import {
  buildButton,
  buildDivider,
  buildMuted,
  buildProblem,
  buildPropertyRow,
  buildSecondaryButton,
  buildSectionLabel,
  whisper,
  whisperError,
} from './chat.js';
import { checkTrap } from './checks.js';
import { pair, query, SEP } from './queries.js';
import { companionStatus } from './companions.js';
import { parseConfig, readConfig, restoreLastGood, writeConfig } from './config.js';
import {
  COMMAND,
  COMMAND_TARGETS,
  MARKER,
  REVEAL_LAYERS,
  TOKENMOD_TARGETS,
  WHEN_LIST,
} from './constants.js';
import { checkDice } from './dice.js';
import { isNoticed } from './detection.js';
import { checkAreaSelection, checkTriggerSelection } from './geometry.js';
import { t } from './i18n.js';
import { getTheme } from './registry.js';
import { getLang, getState } from './state.js';
import { isTrap } from './traps.js';
import { decodeEntities, escapeHtml, parseVector, toNumber, toText } from './utils.js';

/**
 * Makes a token into a trap the first time TrapMaker opens on it.
 *
 * @param {object} token Roll20 graphic.
 * @returns {boolean} True when it was made a trap now.
 */
export function makeTrap(token) {
  if (isTrap(token)) {
    return false;
  }
  token.set({
    [`status_${MARKER.TRAP}`]: true,
    name: token.get('name') || 'A cunning trap',
    aura1_square: true,
    layer: 'gmlayer',
  });
  writeConfig(token, { effectShape: 'self', stopAt: 'center' });
  return true;
}

/**
 * Builds the command a property button sends.
 *
 * @param {string} trapId Trap ID.
 * @param {string} prop Property ID.
 * @param {string[]} queries Queries or fixed values.
 * @param {string} [verb='set'] Sub-command.
 * @returns {string} Command.
 */
function propCommand(trapId, prop, queries, verb = 'set') {
  return `${COMMAND} ${verb} ${trapId} ${[prop, ...queries].join(SEP)}`;
}

/**
 * Describes a target choice in words.
 *
 * @param {string} target Target.
 * @param {string[]} tokens Chosen tokens.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
function targetText(target, tokens, lang) {
  const base = t(`targets.${target || 'victims'}`, lang);
  return target === 'tokens' ? `${base} (${(tokens || []).length})` : base;
}

/**
 * Builds the TrapMaker card body for a trap.
 *
 * @param {object} trap Trap token.
 * @returns {string} HTML.
 */
export function buildTrapMaker(trap) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const parsed = parseConfig(trap);
  const { config: e } = readConfig(trap);
  const id = trap.id;
  const page = getObj('page', trap.get('_pageid'));
  const units = page?.get('scale_units') || 'ft';
  const s = getState();
  const rows = [];
  const row = (prop, labelKey, value, queries) => {
    const button = buildSecondaryButton(tr(labelKey), propCommand(id, prop, queries));
    rows.push(buildPropertyRow('', escapeHtml(toText(value) || '-'), button));
  };
  const yesNo = [tr('choices.yes'), tr('choices.no')];
  const yn = (v) => (v ? tr('choices.yes') : tr('choices.no'));

  // State line.
  const states = [];
  states.push(trap.get(`status_${MARKER.DISABLED}`) ? tr('state.disabled') : tr('state.armed'));
  if (trap.get('layer') !== 'gmlayer') {
    states.push(tr('state.revealed'));
  }
  if (isNoticed(id)) {
    states.push(tr('state.noticed'));
  }
  if (s.disarmed[id]?.by === 'delay') {
    states.push(tr('state.waiting'));
  }
  rows.push(
    `<div style="text-align:center;font-size:0.9em">${escapeHtml(states.join(' • '))}</div>`
  );
  for (const p of checkTrap(trap)) {
    rows.push(buildProblem(tr(p.key, p.vars || {})));
  }
  if (!parsed.ok && s.lastGood[id]) {
    rows.push(buildButton(tr('buttons.restoreSettings'), `${COMMAND} restore ${id}`));
  }

  // Core.
  rows.push(buildSectionLabel(tr('sections.core')));
  row('name', 'props.name', trap.get('name'), [query(tr('prompts.name'), null, trap.get('name'))]);
  row('type', 'props.type', e.type || 'trap', [query(tr('prompts.type'), null, e.type || 'trap')]);
  row('message', 'props.message', e.message, [query(tr('prompts.message'))]);
  row('disabled', 'props.disabled', yn(trap.get(`status_${MARKER.DISABLED}`)), [
    query(tr('prompts.disabled'), yesNo),
  ]);
  row('gmOnly', 'props.gmOnly', yn(e.gmOnly), [query(tr('prompts.gmOnly'), yesNo)]);
  row('notes', 'props.notes', e.notes, [query(tr('prompts.notes'))]);

  // Trigger.
  rows.push(buildSectionLabel(tr('sections.trigger')));
  rows.push(`<div>${buildMuted(tr('hints.trigger'))}</div>`);
  const triggerValue = Array.isArray(e.triggerPaths)
    ? tr('values.lines', { count: e.triggerPaths.length })
    : e.triggerPaths === 'none'
      ? tr('values.none')
      : trap.get('aura1_square')
        ? tr('values.selfRectangle')
        : tr('values.selfCircle');
  const triggerOptions = ['selfRectangle', 'selfCircle', 'selectedLines', 'none'];
  row('triggerPaths', 'props.triggerPaths', triggerValue, [
    query(
      tr('prompts.triggerPaths'),
      triggerOptions.map((o) => pair(tr(`choices.${o}`), o))
    ),
  ]);
  if (e.triggerPaths !== 'none') {
    const stops = ['center', 'edge', 'none'];
    row('stopAt', 'props.stopAt', tr(`values.stop.${e.stopAt || 'center'}`), [
      query(
        tr('prompts.stopAt'),
        stops.map((o) => pair(tr(`values.stop.${o}`), o))
      ),
    ]);
    row(
      'ignores',
      'props.ignores',
      Array.isArray(e.ignores) && e.ignores.length
        ? tr('values.tokens', { count: e.ignores.length })
        : tr('values.none'),
      [
        query(tr('prompts.ignores'), [
          pair(tr('choices.selectedTokens'), 'selected'),
          pair(tr('values.none'), 'none'),
        ]),
      ]
    );
    row('flying', 'props.flying', yn(trap.get(`status_${MARKER.FLYING}`)), [
      query(tr('prompts.flying'), yesNo),
    ]);
    row('delay', 'props.delay', e.delay ? tr('values.seconds', { n: e.delay }) : '', [
      query(tr('prompts.delay'), null, e.delay || ''),
    ]);
  }

  // Activation.
  rows.push(buildSectionLabel(tr('sections.activation')));
  rows.push(`<div>${buildMuted(tr('hints.area'))}</div>`);
  const shape = trap.get('aura1_radius')
    ? 'burst'
    : Array.isArray(e.effectShape)
      ? 'shapes'
      : 'self';
  const areaValue =
    shape === 'shapes'
      ? tr('values.shapes', { count: e.effectShape.length })
      : tr(`values.area.${shape}`);
  row('effectShape', 'props.effectShape', areaValue, [
    query(
      tr('prompts.effectShape'),
      ['self', 'burst', 'selectedShapes'].map((o) => pair(tr(`choices.${o}`), o))
    ),
  ]);
  if (shape === 'burst') {
    row('effectDistance', 'props.effectDistance', `${trap.get('aura1_radius')} ${units}`, [
      query(`${tr('prompts.effectDistance')} (${units})`, null, trap.get('aura1_radius')),
    ]);
  }
  const fx = e.fx
    ? [e.fx.name, e.fx.offset && `@${e.fx.offset}`, e.fx.direction && `→${e.fx.direction}`]
        .filter(Boolean)
        .join(' ')
    : '';
  row('fx', 'props.fx', fx, [
    query(tr('prompts.fxName'), null, e.fx?.name || ''),
    query(tr('prompts.fxOffset')),
    query(tr('prompts.fxDirection')),
  ]);
  const tracks = findObjs({ _type: 'jukeboxtrack' })
    .map((tk) => tk.get('title'))
    .filter(Boolean)
    .sort();
  row('sound', 'props.sound', e.sound, [
    query(tr('prompts.sound'), [
      pair(tr('values.none'), 'none'),
      ...tracks.map((title) => pair(title, title)),
    ]),
  ]);
  const chained = Array.isArray(e.triggers) ? e.triggers : e.triggers ? [e.triggers] : [];
  row(
    'triggers',
    'props.triggers',
    chained.length ? tr('values.traps', { count: chained.length }) : tr('values.none'),
    [
      query(tr('prompts.triggers'), [
        pair(tr('choices.selectedTraps'), 'selected'),
        pair(tr('values.none'), 'none'),
      ]),
    ]
  );
  row('destroyable', 'props.destroyable', yn(e.destroyable), [
    query(tr('prompts.destroyable'), yesNo),
  ]);

  // Detection and reveal.
  rows.push(buildSectionLabel(tr('sections.detection')));
  const dist = toNumber(trap.get('aura2_radius')) || toNumber(e.searchDist);
  row('searchDist', 'props.searchDist', dist ? `${dist} ${units}` : '', [
    query(`${tr('prompts.searchDist')} (${units})`, null, dist || ''),
  ]);
  row('detectMessage', 'props.detectMessage', e.detectMessage, [
    query(tr('prompts.detectMessage')),
  ]);
  const layer = e.reveal?.layer || e.revealLayer || 'map';
  const revealValue = tr('values.reveal', {
    activate: yn(trap.get(`status_${MARKER.REVEAL_ON_ACTIVATE}`) || e.reveal?.onActivate),
    detect: yn(e.revealWhenSpotted || e.reveal?.onDetect),
    layer: tr(`layers.${layer}`),
  });
  row('revealOpts', 'props.revealOpts', revealValue, [
    query(tr('prompts.revealActivate'), yesNo),
    query(tr('prompts.revealDetect'), yesNo),
    query(
      tr('prompts.revealLayer'),
      REVEAL_LAYERS.map((l) => pair(tr(`layers.${l}`), l))
    ),
  ]);
  const art = e.reveal?.art || [];
  row(
    'revealArt',
    'props.revealArt',
    art.length ? tr('values.artLinked', { count: art.length }) : tr('values.noArt'),
    [
      query(tr('prompts.revealArt'), [
        pair(tr('choices.selectedTokens'), 'selected'),
        pair(tr('values.none'), 'none'),
      ]),
    ]
  );

  // Actions.
  rows.push(buildSectionLabel(tr('sections.actions')));
  const whenOptions = WHEN_LIST.map((w) => pair(tr(`when.${w}`), w));
  const status = companionStatus();
  if (status.tokenMod || e.tokenMod) {
    row(
      'tokenMod',
      'props.tokenMod',
      e.tokenMod
        ? `${e.tokenMod} → ${targetText(e.tokenModTarget, e.tokenModTokens, lang)}${e.tokenModWhen && e.tokenModWhen !== 'always' ? ` (${tr(`when.${e.tokenModWhen}`)})` : ''}`
        : '',
      [
        query(tr('prompts.tokenMod'), null, e.tokenMod || ''),
        query(
          tr('prompts.target'),
          TOKENMOD_TARGETS.map((o) => pair(tr(`targets.${o}`), o))
        ),
        query(tr('prompts.when'), whenOptions),
      ]
    );
  }
  const apiText = Array.isArray(e.api) ? e.api.join(' ;; ') : e.api || '';
  row(
    'api',
    'props.api',
    apiText
      ? `${apiText} → ${targetText(e.apiTarget, e.apiTokens, lang)}${e.apiWhen && e.apiWhen !== 'always' ? ` (${tr(`when.${e.apiWhen}`)})` : ''}`
      : '',
    [
      query(tr('prompts.api')),
      query(
        tr('prompts.target'),
        COMMAND_TARGETS.map((o) => pair(tr(`targets.${o}`), o))
      ),
      query(tr('prompts.when'), whenOptions),
    ]
  );
  rows.push(`<div>${buildMuted(tr('hints.tokensTarget'))}</div>`);

  // Scenery.
  rows.push(buildSectionLabel(tr('sections.scenery')));
  rows.push(`<div>${buildMuted(tr('hints.scenery'))}</div>`);
  (Array.isArray(e.scenery) ? e.scenery : []).forEach((a, i) => {
    const what = tr(`scenery.${a.op}`, {
      count: (a.tokens || []).length,
      side: a.side,
      layer: tr(`layers.${a.layer || 'map'}`),
    });
    const reset = a.reset ? ` • ${tr('scenery.resets')}` : '';
    rows.push(
      buildPropertyRow(
        '',
        escapeHtml(`${what}${reset}`),
        buildSecondaryButton(tr('buttons.remove'), `${COMMAND} scenery ${id} remove${SEP}${i}`)
      )
    );
  });
  rows.push(
    `<div>${[
      buildSecondaryButton(
        tr('buttons.sceneryHide'),
        `${COMMAND} scenery ${id} add${SEP}hide${SEP}${query(tr('prompts.sceneryReset'), yesNo)}`
      ),
      buildSecondaryButton(
        tr('buttons.sceneryReveal'),
        `${COMMAND} scenery ${id} add${SEP}reveal${SEP}${query(tr('prompts.sceneryReset'), yesNo)}${SEP}${query(
          tr('prompts.revealLayer'),
          REVEAL_LAYERS.map((l) => pair(tr(`layers.${l}`), l))
        )}`
      ),
      buildSecondaryButton(
        tr('buttons.scenerySide'),
        `${COMMAND} scenery ${id} add${SEP}side${SEP}${query(tr('prompts.sceneryReset'), yesNo)}${SEP}${query(tr('prompts.side'), null, '2')}`
      ),
    ].join('')}</div>`
  );

  // Companions.
  rows.push(buildSectionLabel(tr('sections.companions')));
  if (status.taskAutomation || e.task) {
    row('task', 'props.task', e.task?.name || '', [
      query(tr('prompts.task'), null, e.task?.name || ''),
    ]);
  }
  if (status.conditionTracker || status.conditionTrackerNoApi || e.condition) {
    const c = e.condition;
    row(
      'condition',
      'props.condition',
      c
        ? `${c.name} • ${c.rounds ? tr('values.rounds', { n: c.rounds }) : tr('values.untilRemoved')} • ${tr(`when.${c.when || 'affected'}`)}`
        : '',
      [
        query(tr('prompts.conditionName'), null, c?.name || ''),
        query(tr('prompts.conditionRounds'), null, c?.rounds || ''),
        query(
          tr('prompts.when'),
          WHEN_LIST.filter((w) => w !== 'always').map((w) => pair(tr(`when.${w}`), w))
        ),
      ]
    );
    if (status.conditionTrackerNoApi) {
      rows.push(buildProblem(tr('diagnostics.conditionNoApi', { mod: 'Condition Tracker' })));
    }
  }
  if (status.locksmith || e.locks) {
    const locks = Array.isArray(e.locks) ? e.locks : [];
    row(
      'locks',
      'props.locks',
      locks.length
        ? locks.map((l) => tr('values.lock', { margin: l.margin || 0 })).join(', ')
        : tr('values.none'),
      [
        query(tr('prompts.locks'), [
          pair(tr('choices.selectedLocks'), 'selected'),
          pair(tr('values.none'), 'none'),
        ]),
        query(tr('prompts.lockMargin'), null, '0'),
      ]
    );
  }
  if (typeof AreasOfEffect !== 'undefined' || e.areaOfEffect) {
    const names =
      typeof AreasOfEffect !== 'undefined' ? AreasOfEffect.getEffects().map((fxe) => fxe.name) : [];
    row('areaOfEffect', 'props.areaOfEffect', e.areaOfEffect?.name, [
      query(tr('prompts.aoeName'), [
        pair(tr('values.none'), 'none'),
        ...names.map((n) => pair(n, n)),
      ]),
      query(tr('prompts.aoeDirection')),
    ]);
  }
  if (typeof KABOOM !== 'undefined' || e.kaboom) {
    const k = e.kaboom;
    row(
      'kaboom',
      'props.kaboom',
      k ? `${k.power} ${k.radius} ${k.type || ''}${k.scatter ? ' scatter' : ''}` : '',
      [
        query(tr('prompts.kaboomPower'), null, k?.power ?? ''),
        query(tr('prompts.kaboomRadius'), null, k?.radius ?? ''),
        query(tr('prompts.kaboomType'), null, k?.type ?? ''),
        query(tr('prompts.kaboomScatter'), yesNo),
      ]
    );
  }

  // Theme.
  const theme = getTheme();
  if (theme && typeof theme.getThemeProperties === 'function') {
    let props = [];
    try {
      props = theme.getThemeProperties(trap) || [];
    } catch (err) {
      rows.push(
        buildProblem(
          tr('diagnostics.themeFailed', { theme: theme.name, error: err?.message || String(err) })
        )
      );
    }
    if (props.length) {
      rows.push(buildSectionLabel(tr('sections.theme', { theme: theme.name })));
      for (const prop of props) {
        const params = (prop.properties || [prop]).map((item) =>
          item.options
            ? query(
                `${item.name} ${item.desc || ''}`,
                item.options.map((o) => decodeEntities(String(o)))
              )
            : query(`${item.name} ${item.desc || ''}`)
        );
        const button = buildSecondaryButton(prop.name, propCommand(id, prop.id, params, 'theme'));
        rows.push(
          buildPropertyRow(
            '',
            `<span title="${escapeHtml(prop.desc || '')}">${toText(prop.value) || '-'}</span>`,
            button
          )
        );
      }
    }
  }

  // Tools.
  rows.push(buildDivider());
  rows.push(
    `<div style="text-align:center">${[
      buildButton(tr('buttons.activate'), `${COMMAND} activate ${id}`),
      buildButton(tr('buttons.rearm'), `${COMMAND} rearm ${id}`),
      buildSecondaryButton(tr('buttons.resetDetection'), `${COMMAND} reset ${id}`),
      buildSecondaryButton(tr('buttons.refresh'), `${COMMAND} trapmaker ${id}`),
      buildSecondaryButton(tr('buttons.menu'), COMMAND),
    ].join('')}</div>`
  );
  return rows.join('');
}

/**
 * Shows TrapMaker for a trap.
 *
 * @param {string|null} playerId Who to show it to.
 * @param {object} trap Trap token.
 * @returns {void}
 */
export function showTrapMaker(playerId, trap) {
  whisper(
    playerId,
    t('titles.trapMaker', getLang(), { name: trap.get('name') || trap.id }),
    buildTrapMaker(trap)
  );
}

/**
 * Returns a choice's value: "label,value" options send the value.
 *
 * @param {*} raw Raw value.
 * @returns {string} Value.
 */
function choice(raw) {
  return toText(raw).toLowerCase();
}

/**
 * Returns true for a "yes" answer in any language: the yes label or "yes".
 *
 * @param {*} raw Raw answer.
 * @param {string} lang Locale.
 * @returns {boolean} True for yes.
 */
function isYes(raw, lang) {
  const text = toText(raw).toLowerCase();
  return text === 'yes' || text === 'true' || text === t('choices.yes', lang).toLowerCase();
}

/**
 * Changes one core property of a trap.
 *
 * @param {object} trap Trap token.
 * @param {string} prop Property ID.
 * @param {string[]} params Values.
 * @param {object[]} selected Selected Roll20 objects.
 * @returns {{ok: boolean, problems?: object[], fields?: string[]}} Result.
 */
export function setProperty(trap, prop, params, selected) {
  const lang = getLang();
  const parsed = parseConfig(trap);
  if (!parsed.ok && !['name', 'disabled', 'flying'].includes(prop)) {
    return { ok: false, problems: [{ key: 'config.fixFirst' }] };
  }
  const e = { ...parsed.config };
  const p0 = toText(params[0]);
  const tokenSet = (objs) => objs.filter((o) => o?.get('_type') === 'graphic').map((o) => o.id);
  const problems = [];
  const tokenChanges = {};

  switch (prop) {
    case 'name':
      tokenChanges.name = p0;
      break;
    case 'type':
    case 'message':
    case 'notes':
    case 'detectMessage':
      e[prop] = p0 || undefined;
      break;
    case 'disabled':
      tokenChanges[`status_${MARKER.DISABLED}`] = isYes(p0, lang);
      delete getState().disarmed[trap.id];
      break;
    case 'gmOnly':
    case 'destroyable':
      e[prop] = isYes(p0, lang);
      break;
    case 'flying':
      tokenChanges[`status_${MARKER.FLYING}`] = isYes(p0, lang);
      break;
    case 'delay': {
      const n = toNumber(p0);
      if (p0 && (n === null || n < 0)) {
        problems.push({ key: 'problems.notANumber', vars: { value: p0 } });
      }
      e.delay = n || undefined;
      break;
    }
    case 'stopAt':
      if (!['center', 'edge', 'none'].includes(choice(p0))) {
        problems.push({ key: 'problems.badChoice', vars: { value: p0 } });
      }
      e.stopAt = choice(p0);
      break;
    case 'triggerPaths': {
      const c = choice(p0);
      if (c === 'selectedlines') {
        const check = checkTriggerSelection(trap, selected);
        problems.push(...check.problems);
        if (check.ids.length && !check.problems.length) {
          e.triggerPaths = check.ids;
          tokenChanges.aura1_square = false;
        }
      } else if (c === 'none') {
        e.triggerPaths = 'none';
        tokenChanges.aura1_square = false;
      } else {
        e.triggerPaths = undefined;
        tokenChanges.aura1_square = c !== 'selfcircle';
      }
      break;
    }
    case 'ignores':
      e.ignores =
        choice(p0) === 'selected' ? tokenSet(selected).filter((tid) => tid !== trap.id) : undefined;
      if (choice(p0) === 'selected' && !e.ignores.length) {
        problems.push({ key: 'problems.selectTokens' });
      }
      break;
    case 'effectShape': {
      const c = choice(p0);
      if (c === 'self') {
        e.effectShape = 'self';
        tokenChanges.aura1_radius = '';
      } else if (c === 'burst') {
        e.effectShape = 'burst';
        tokenChanges.aura1_radius = toNumber(trap.get('aura1_radius')) || 10;
      } else if (c === 'selectedshapes') {
        const check = checkAreaSelection(trap, selected);
        problems.push(...check.problems);
        if (check.ids.length && !check.problems.length) {
          e.effectShape = check.ids;
          tokenChanges.aura1_radius = '';
        }
      } else {
        problems.push({ key: 'problems.badChoice', vars: { value: p0 } });
      }
      break;
    }
    case 'effectDistance': {
      const n = toNumber(p0);
      if (n === null || n <= 0) {
        problems.push({ key: 'problems.notANumber', vars: { value: p0 } });
      } else {
        tokenChanges.aura1_radius = n;
      }
      break;
    }
    case 'fx':
      if (p0) {
        const offset = parseVector(params[1]);
        const direction = parseVector(params[2]);
        if (toText(params[1]) && !offset) {
          problems.push({ key: 'problems.badVector', vars: { value: params[1] } });
        }
        if (toText(params[2]) && !direction) {
          problems.push({ key: 'problems.badVector', vars: { value: params[2] } });
        }
        e.fx = { name: p0, offset, direction };
      } else {
        e.fx = undefined;
      }
      break;
    case 'sound':
      e.sound = !p0 || choice(p0) === 'none' ? undefined : decodeEntities(p0);
      break;
    case 'triggers':
      if (choice(p0) === 'selected') {
        const ids = tokenSet(selected).filter(
          (tid) => tid !== trap.id && isTrap(getObj('graphic', tid))
        );
        if (!ids.length) {
          problems.push({ key: 'problems.selectTraps' });
        }
        e.triggers = ids;
      } else {
        e.triggers = undefined;
      }
      break;
    case 'searchDist': {
      const n = toNumber(p0);
      if (p0 && (n === null || n < 0)) {
        problems.push({ key: 'problems.notANumber', vars: { value: p0 } });
      }
      tokenChanges.aura2_radius = n || '';
      break;
    }
    case 'revealOpts': {
      const onActivate = isYes(params[0], lang);
      const onDetect = isYes(params[1], lang);
      const layer = REVEAL_LAYERS.includes(choice(params[2])) ? choice(params[2]) : 'map';
      tokenChanges[`status_${MARKER.REVEAL_ON_ACTIVATE}`] = onActivate;
      e.revealWhenSpotted = onDetect;
      e.revealLayer = layer;
      if (e.reveal) {
        e.reveal = { ...e.reveal, onActivate, onDetect, layer };
      }
      break;
    }
    case 'revealArt':
      if (choice(p0) === 'selected') {
        const art = tokenSet(selected).filter((tid) => tid !== trap.id);
        if (!art.length) {
          problems.push({ key: 'problems.selectTokens' });
        }
        e.reveal = {
          ...(e.reveal || {}),
          art,
          onActivate: !!(trap.get(`status_${MARKER.REVEAL_ON_ACTIVATE}`) || e.reveal?.onActivate),
          onDetect: !!(e.revealWhenSpotted || e.reveal?.onDetect),
          layer: e.reveal?.layer || e.revealLayer || 'map',
        };
        // Artwork does the revealing, so the trap token itself stays armed.
        tokenChanges[`status_${MARKER.REVEAL_ON_ACTIVATE}`] = false;
        e.revealWhenSpotted = false;
      } else if (e.reveal) {
        const { art, ...rest } = e.reveal;
        if (rest.onActivate) {
          tokenChanges[`status_${MARKER.REVEAL_ON_ACTIVATE}`] = true;
        }
        e.revealWhenSpotted = !!rest.onDetect;
        e.reveal = undefined;
      }
      break;
    case 'tokenMod': {
      e.tokenMod = p0 || undefined;
      const target = choice(params[1]) || 'victims';
      e.tokenModTarget = TOKENMOD_TARGETS.includes(target) ? target : 'victims';
      e.tokenModWhen = WHEN_LIST.includes(toText(params[2])) ? toText(params[2]) : 'always';
      if (e.tokenModTarget === 'tokens') {
        e.tokenModTokens = tokenSet(selected).filter((tid) => tid !== trap.id);
        if (!e.tokenModTokens.length) {
          problems.push({ key: 'problems.selectTokens' });
        }
      } else {
        e.tokenModTokens = undefined;
      }
      if (e.tokenModTarget !== 'victims' && e.tokenModWhen !== 'always') {
        problems.push({ key: 'problems.whenNeedsTargets' });
      }
      break;
    }
    case 'api': {
      e.api = p0
        ? p0
            .split(';;')
            .map((c) => c.trim())
            .filter(Boolean)
        : undefined;
      const target = choice(params[1]) || 'victims';
      e.apiTarget = COMMAND_TARGETS.includes(target) ? target : 'victims';
      e.apiWhen = WHEN_LIST.includes(toText(params[2])) ? toText(params[2]) : 'always';
      if (e.apiTarget === 'tokens') {
        e.apiTokens = tokenSet(selected).filter((tid) => tid !== trap.id);
        if (!e.apiTokens.length) {
          problems.push({ key: 'problems.selectTokens' });
        }
      } else {
        e.apiTokens = undefined;
      }
      if (e.apiTarget !== 'victims' && e.apiWhen !== 'always') {
        problems.push({ key: 'problems.whenNeedsTargets' });
      }
      break;
    }
    case 'task':
      e.task = p0 ? { ...(e.task || {}), name: p0 } : undefined;
      break;
    case 'condition': {
      const rounds = toNumber(params[1]);
      if (toText(params[1]) && (rounds === null || rounds < 0)) {
        problems.push({ key: 'problems.notANumber', vars: { value: params[1] } });
      }
      const when = WHEN_LIST.includes(toText(params[2])) ? toText(params[2]) : 'affected';
      e.condition = p0 ? { name: p0, rounds: rounds || undefined, when } : undefined;
      break;
    }
    case 'locks': {
      if (choice(p0) === 'selected') {
        const locks = selected
          .filter((o) => ['door', 'window'].includes(o?.get('_type')))
          .map((o) => o.id);
        if (!locks.length) {
          problems.push({ key: 'problems.selectLocks' });
        }
        const margin = Math.max(0, toNumber(params[1]) ?? 0);
        const kept = (e.locks || []).filter((l) => !locks.includes(l.id));
        e.locks = [...kept, ...locks.map((lid) => ({ id: lid, margin }))];
      } else {
        e.locks = undefined;
      }
      break;
    }
    case 'areaOfEffect':
      if (p0 && choice(p0) !== 'none') {
        const direction = parseVector(params[1]);
        if (toText(params[1]) && !direction) {
          problems.push({ key: 'problems.badVector', vars: { value: params[1] } });
        }
        e.areaOfEffect = { name: p0, direction };
      } else {
        e.areaOfEffect = undefined;
      }
      break;
    case 'kaboom':
      if (p0) {
        const power = toNumber(params[0]);
        const radius = toNumber(params[1]);
        if (power === null || radius === null) {
          problems.push({
            key: 'problems.notANumber',
            vars: { value: `${params[0]} ${params[1]}` },
          });
        }
        e.kaboom = {
          power,
          radius,
          type: toText(params[2]) || undefined,
          scatter: isYes(params[3], lang),
        };
      } else {
        e.kaboom = undefined;
      }
      break;
    default:
      return { ok: false, problems: [{ key: 'problems.unknownProperty', vars: { prop } }] };
  }

  if (problems.length) {
    return { ok: false, problems };
  }
  const saved = writeConfig(trap, e);
  if (!saved.ok) {
    return { ok: false, fields: saved.fields };
  }
  if (Object.keys(tokenChanges).length) {
    trap.set(tokenChanges);
  }
  return { ok: true };
}

/**
 * Changes a scenery action list.
 *
 * @param {object} trap Trap token.
 * @param {string[]} params ['add', op, reset, layer|side] or ['remove', index].
 * @param {object[]} selected Selected objects.
 * @returns {{ok: boolean, problems?: object[], fields?: string[]}} Result.
 */
export function changeScenery(trap, params, selected) {
  const lang = getLang();
  const parsed = parseConfig(trap);
  if (!parsed.ok) {
    return { ok: false, problems: [{ key: 'config.fixFirst' }] };
  }
  const e = { ...parsed.config };
  const list = Array.isArray(e.scenery) ? [...e.scenery] : [];
  const verb = choice(params[0]);
  if (verb === 'remove') {
    const i = toNumber(params[1]);
    if (i === null || i < 0 || i >= list.length) {
      return { ok: false, problems: [{ key: 'problems.badChoice', vars: { value: params[1] } }] };
    }
    list.splice(i, 1);
  } else if (verb === 'add') {
    const op = choice(params[1]);
    const tokens = selected
      .filter((o) => o?.get('_type') === 'graphic' && o.id !== trap.id && !isTrap(o))
      .map((o) => o.id);
    if (!tokens.length) {
      return { ok: false, problems: [{ key: 'problems.selectTokens' }] };
    }
    const action = { op, tokens, reset: isYes(params[2], lang) };
    if (op === 'reveal') {
      action.layer = REVEAL_LAYERS.includes(choice(params[3])) ? choice(params[3]) : 'map';
    } else if (op === 'side') {
      const side = toNumber(params[3]);
      if (side === null || side < 1) {
        return {
          ok: false,
          problems: [{ key: 'problems.notANumber', vars: { value: params[3] } }],
        };
      }
      action.side = Math.round(side);
    } else if (op !== 'hide') {
      return { ok: false, problems: [{ key: 'problems.badChoice', vars: { value: params[1] } }] };
    }
    list.push(action);
  } else {
    return { ok: false, problems: [{ key: 'problems.badChoice', vars: { value: params[0] } }] };
  }
  e.scenery = list.length ? list : undefined;
  const saved = writeConfig(trap, e);
  return saved.ok ? { ok: true } : { ok: false, fields: saved.fields };
}

/**
 * Changes a theme property, keeping the old settings if the theme leaves the
 * notes unreadable.
 *
 * @param {object} trap Trap token.
 * @param {string[]} argv Property ID then values.
 * @param {object[]} selected Selected objects.
 * @returns {{ok: boolean, problems?: object[]}} Result.
 */
export function setThemeProperty(trap, argv, selected) {
  const theme = getTheme();
  const before = trap.get('gmnotes');
  if (!parseConfig(trap).ok) {
    return { ok: false, problems: [{ key: 'config.fixFirst' }] };
  }
  try {
    theme.modifyTrapProperty(trap, argv, selected);
  } catch (err) {
    trap.set('gmnotes', before);
    return {
      ok: false,
      problems: [
        {
          key: 'diagnostics.themeFailed',
          vars: { theme: theme.name, error: err?.message || String(err) },
        },
      ],
    };
  }
  const after = parseConfig(trap);
  if (!after.ok) {
    trap.set('gmnotes', before);
    return { ok: false, problems: [{ key: 'config.themeBroke', vars: { theme: theme.name } }] };
  }
  // Dice the theme stores under "damage" are checked so typos show at once, unless the theme
  // checks its own damage (the D&D 5E theme's damage can carry types).
  const damage = after.config.damage;
  if (damage && argv[0] === 'damage' && !theme.checksDamage && !checkDice(damage).ok) {
    return { ok: true, problems: [{ key: 'problems.badDice', vars: { value: damage } }] };
  }
  writeConfig(trap, after.config);
  return { ok: true };
}

/**
 * Reports the result of a change to the GM.
 *
 * @param {string|null} playerId GM.
 * @param {object} result Result from a setter.
 * @returns {void}
 */
export function reportChange(playerId, result) {
  const lang = getLang();
  if (result.problems?.length) {
    const lines = result.problems.map((p) => t(p.key, lang, p.vars || {}));
    whisperError(
      playerId,
      t(result.ok ? 'messages.savedWithWarnings' : 'messages.notSaved', lang),
      lines.join(' • ')
    );
  } else if (result.fields?.length) {
    whisperError(
      playerId,
      t('messages.notSaved', lang),
      t('config.badFields', lang, { fields: result.fields.join(', ') })
    );
  }
}

/**
 * Puts back a trap's last good settings.
 *
 * @param {object} trap Trap token.
 * @returns {boolean} True when restored.
 */
export function restoreSettings(trap) {
  return restoreLastGood(trap);
}
