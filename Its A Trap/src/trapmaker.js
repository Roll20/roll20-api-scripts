// TrapMaker: the trap's settings card in chat. Each row is a button that asks
// for the new value with a Roll20 query; buttons carry the trap's ID, so two
// GMs editing two traps never cross.
//
// Every change is checked before it is saved. Selections for trigger lines
// and activation shapes are checked for type, page, fill and closure, and a
// change that fails leaves the trap's previous settings in place.

import {
  button,
  buildButtonGrid,
  buildDivider,
  buildMuted,
  buildProblem,
  buildPropertyRow,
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
import { isolate, isRtl, t } from './i18n.js';
import { getTheme } from './registry.js';
import { getLang, getState } from './state.js';
import { isTrap } from './traps.js';
import { asList, decodeEntities, escapeHtml, parseVector, toNumber, toText } from './utils.js';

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
    name: token.get('name') || t('values.defaultTrapName', getLang()),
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
 * Adds " (when …)" for an action that waits for a result.
 *
 * @param {object} ctx Card context.
 * @param {string} [when] When the action runs.
 * @returns {string} Text, or '' for "always".
 */
function whenSuffix(ctx, when) {
  if (!when || when === 'always') {
    return '';
  }
  const label = ctx.tr(`when.${when}`);
  return ` (${label})`;
}

/**
 * A query offering "selected …" or "none".
 *
 * @param {object} ctx Card context.
 * @param {string} promptKey Prompt key.
 * @param {string} selectedKey Choice key for the selected objects.
 * @returns {string} Query.
 */
function selectedOrNone(ctx, promptKey, selectedKey) {
  return query(ctx.tr(promptKey), [
    pair(ctx.tr(selectedKey), 'selected'),
    pair(ctx.tr('values.none'), 'none'),
  ]);
}

/**
 * A query for the layer revealed things move to.
 *
 * @param {object} ctx Card context.
 * @returns {string} Query.
 */
function revealLayerQuery(ctx) {
  return query(
    ctx.tr('prompts.revealLayer'),
    REVEAL_LAYERS.map((l) => pair(ctx.tr(`layers.${l}`), l))
  );
}

/**
 * Adds the state line, problems and the restore button.
 *
 * @param {object} ctx Card context.
 * @param {object} parsed parseConfig result.
 */
function addStateRows(ctx, parsed) {
  const { trap, id, tr, rows } = ctx;
  const s = getState();
  const states = [trap.get(`status_${MARKER.DISABLED}`) ? tr('state.disabled') : tr('state.armed')];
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
    rows.push(
      buildButtonGrid(
        [button(tr('buttons.restoreSettings'), `${COMMAND} restore ${id}`, { primary: true })],
        1
      )
    );
  }
}

/**
 * Adds the core section.
 *
 * @param {object} ctx Card context.
 */
function addCoreRows(ctx) {
  const { trap, e, tr, row, yesNo, yn } = ctx;
  ctx.rows.push(buildSectionLabel(tr('sections.core')));
  row('name', 'props.name', trap.get('name'), [query(tr('prompts.name'), null, trap.get('name'))]);
  // An unset type is the trap theme's word for a trap, in the game language.
  const type = e.type || tr('themes.common.trap');
  row('type', 'props.type', type, [query(tr('prompts.type'), null, type)]);
  row('message', 'props.message', e.message, [query(tr('prompts.message'))]);
  row('disabled', 'props.disabled', yn(trap.get(`status_${MARKER.DISABLED}`)), [
    query(tr('prompts.disabled'), yesNo),
  ]);
  row('gmOnly', 'props.gmOnly', yn(e.gmOnly), [query(tr('prompts.gmOnly'), yesNo)]);
  row('notes', 'props.notes', e.notes, [query(tr('prompts.notes'))]);
}

/**
 * Describes the trap's trigger.
 *
 * @param {object} ctx Card context.
 * @returns {string} Text.
 */
function triggerText(ctx) {
  const { trap, e, tr } = ctx;
  if (Array.isArray(e.triggerPaths)) {
    return tr('values.lines', { count: e.triggerPaths.length });
  }
  if (e.triggerPaths === 'none') {
    return tr('values.none');
  }
  return trap.get('aura1_square') ? tr('values.selfRectangle') : tr('values.selfCircle');
}

/**
 * Adds the trigger section.
 *
 * @param {object} ctx Card context.
 */
function addTriggerRows(ctx) {
  const { trap, e, tr, row, yesNo, yn } = ctx;
  ctx.rows.push(
    buildSectionLabel(tr('sections.trigger')),
    `<div>${buildMuted(tr('hints.trigger'))}</div>`
  );
  const triggerOptions = ['selfRectangle', 'selfCircle', 'selectedLines', 'none'];
  row('triggerPaths', 'props.triggerPaths', triggerText(ctx), [
    query(
      tr('prompts.triggerPaths'),
      triggerOptions.map((o) => pair(tr(`choices.${o}`), o))
    ),
  ]);
  if (e.triggerPaths === 'none') {
    return;
  }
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
    [selectedOrNone(ctx, 'prompts.ignores', 'choices.selectedTokens')]
  );
  row('flying', 'props.flying', yn(trap.get(`status_${MARKER.FLYING}`)), [
    query(tr('prompts.flying'), yesNo),
  ]);
  row('delay', 'props.delay', e.delay ? tr('values.seconds', { n: e.delay }) : '', [
    query(tr('prompts.delay'), null, e.delay || ''),
  ]);
}

/**
 * Returns the activation area: burst, shapes or self.
 *
 * @param {object} ctx Card context.
 * @returns {string} Shape.
 */
function areaShape(ctx) {
  if (ctx.trap.get('aura1_radius')) {
    return 'burst';
  }
  return Array.isArray(ctx.e.effectShape) ? 'shapes' : 'self';
}

/**
 * Describes the trap's special FX.
 *
 * @param {object} e Trap settings.
 * @returns {string} Text.
 */
function fxText(e) {
  if (!e.fx) {
    return '';
  }
  return [e.fx.name, e.fx.offset && `@${e.fx.offset}`, e.fx.direction && `→${e.fx.direction}`]
    .filter(Boolean)
    .join(' ');
}

/**
 * Adds the activation section.
 *
 * @param {object} ctx Card context.
 */
function addActivationRows(ctx) {
  const { trap, e, tr, row, yesNo, yn, units } = ctx;
  ctx.rows.push(
    buildSectionLabel(tr('sections.activation')),
    `<div>${buildMuted(tr('hints.area'))}</div>`
  );
  const shape = areaShape(ctx);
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
  row('fx', 'props.fx', fxText(e), [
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
  const chained = asList(e.triggers);
  row(
    'triggers',
    'props.triggers',
    chained.length ? tr('values.traps', { count: chained.length }) : tr('values.none'),
    [selectedOrNone(ctx, 'prompts.triggers', 'choices.selectedTraps')]
  );
  row('destroyable', 'props.destroyable', yn(e.destroyable), [
    query(tr('prompts.destroyable'), yesNo),
  ]);
}

/**
 * Adds the detection and reveal section.
 *
 * @param {object} ctx Card context.
 */
function addDetectionRows(ctx) {
  const { trap, e, tr, row, yesNo, yn, units } = ctx;
  ctx.rows.push(buildSectionLabel(tr('sections.detection')));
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
    revealLayerQuery(ctx),
  ]);
  const art = e.reveal?.art || [];
  row(
    'revealArt',
    'props.revealArt',
    art.length ? tr('values.artLinked', { count: art.length }) : tr('values.noArt'),
    [selectedOrNone(ctx, 'prompts.revealArt', 'choices.selectedTokens')]
  );
}

/**
 * Describes a TokenMod or API command action.
 *
 * @param {object} ctx Card context.
 * @param {string} text Command text.
 * @param {string} target Target.
 * @param {string[]} tokens Chosen tokens.
 * @param {string} when When it runs.
 * @returns {string} Text, or '' without a command.
 */
function actionText(ctx, text, target, tokens, when) {
  if (!text) {
    return '';
  }
  // The arrow points the way the language reads
  const arrow = isRtl(ctx.lang) ? '←' : '→';
  return `${isolate(text, ctx.lang)} ${arrow} ${targetText(target, tokens, ctx.lang)}${whenSuffix(ctx, when)}`;
}

/**
 * Adds the actions section.
 *
 * @param {object} ctx Card context.
 */
function addActionRows(ctx) {
  const { e, tr, row, status } = ctx;
  ctx.rows.push(buildSectionLabel(tr('sections.actions')));
  const whenOptions = WHEN_LIST.map((w) => pair(tr(`when.${w}`), w));
  if (status.tokenMod || e.tokenMod) {
    row(
      'tokenMod',
      'props.tokenMod',
      actionText(ctx, e.tokenMod, e.tokenModTarget, e.tokenModTokens, e.tokenModWhen),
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
  row('api', 'props.api', actionText(ctx, apiText, e.apiTarget, e.apiTokens, e.apiWhen), [
    query(tr('prompts.api')),
    query(
      tr('prompts.target'),
      COMMAND_TARGETS.map((o) => pair(tr(`targets.${o}`), o))
    ),
    query(tr('prompts.when'), whenOptions),
  ]);
  ctx.rows.push(`<div>${buildMuted(tr('hints.tokensTarget'))}</div>`);
}

/**
 * Adds the scenery section.
 *
 * @param {object} ctx Card context.
 */
function addSceneryRows(ctx) {
  const { e, id, tr, rows, yesNo } = ctx;
  rows.push(
    buildSectionLabel(tr('sections.scenery')),
    `<div>${buildMuted(tr('hints.scenery'))}</div>`
  );
  (Array.isArray(e.scenery) ? e.scenery : []).forEach((a, i) => {
    const what = tr(`scenery.${a.op}`, {
      count: (a.tokens || []).length,
      side: a.side,
      layer: tr(`layers.${a.layer || 'map'}`),
    });
    const reset = a.reset ? ` • ${tr('scenery.resets')}` : '';
    rows.push(
      buildPropertyRow(
        button(tr('buttons.remove'), `${COMMAND} scenery ${id} remove${SEP}${i}`),
        escapeHtml(`${what}${reset}`)
      )
    );
  });
  const add = `${COMMAND} scenery ${id} add${SEP}`;
  const reset = query(tr('prompts.sceneryReset'), yesNo);
  const side = query(tr('prompts.side'), null, '2');
  const buttons = [
    button(tr('buttons.sceneryHide'), `${add}hide${SEP}${reset}`),
    button(tr('buttons.sceneryReveal'), `${add}reveal${SEP}${reset}${SEP}${revealLayerQuery(ctx)}`),
    button(tr('buttons.scenerySide'), `${add}side${SEP}${reset}${SEP}${side}`),
  ];
  rows.push(buildButtonGrid(buttons, 3));
}

/**
 * Adds the Condition Tracker row.
 *
 * @param {object} ctx Card context.
 */
function addConditionRow(ctx) {
  const { e, tr, row, status } = ctx;
  const c = e.condition;
  let value = '';
  if (c) {
    const rounds = c.rounds ? tr('values.rounds', { n: c.rounds }) : tr('values.untilRemoved');
    const whenKey = `when.${c.when || 'affected'}`;
    value = `${isolate(c.name, ctx.lang)} • ${rounds} • ${tr(whenKey)}`;
  }
  row('condition', 'props.condition', value, [
    query(tr('prompts.conditionName'), null, c?.name || ''),
    query(tr('prompts.conditionRounds'), null, c?.rounds || ''),
    query(
      tr('prompts.when'),
      WHEN_LIST.filter((w) => w !== 'always').map((w) => pair(tr(`when.${w}`), w))
    ),
  ]);
  if (status.conditionTrackerNoApi) {
    ctx.rows.push(buildProblem(tr('diagnostics.conditionNoApi', { mod: 'Condition Tracker' })));
  }
}

/**
 * Adds the Locksmith row.
 *
 * @param {object} ctx Card context.
 */
function addLocksRow(ctx) {
  const { e, tr, row } = ctx;
  const locks = Array.isArray(e.locks) ? e.locks : [];
  row(
    'locks',
    'props.locks',
    locks.length
      ? locks.map((l) => tr('values.lock', { margin: l.margin || 0 })).join(', ')
      : tr('values.none'),
    [
      selectedOrNone(ctx, 'prompts.locks', 'choices.selectedLocks'),
      query(tr('prompts.lockMargin'), null, '0'),
    ]
  );
}

/**
 * Adds the Areas of Effect row.
 *
 * @param {object} ctx Card context.
 */
function addAreaOfEffectRow(ctx) {
  const { e, tr, row } = ctx;
  const names =
    typeof AreasOfEffect === 'undefined' ? [] : AreasOfEffect.getEffects().map((fxe) => fxe.name);
  row('areaOfEffect', 'props.areaOfEffect', e.areaOfEffect?.name, [
    query(tr('prompts.aoeName'), [
      pair(tr('values.none'), 'none'),
      ...names.map((n) => pair(n, n)),
    ]),
    query(tr('prompts.aoeDirection')),
  ]);
}

/**
 * Adds the KABOOM row.
 *
 * @param {object} ctx Card context.
 */
function addKaboomRow(ctx) {
  const { e, tr, row, yesNo } = ctx;
  const k = e.kaboom;
  let value = '';
  if (k) {
    const scatter = k.scatter ? ` ${tr('values.scatter')}` : '';
    value = `${k.power} ${k.radius} ${k.type || ''}${scatter}`;
  }
  row('kaboom', 'props.kaboom', value, [
    query(tr('prompts.kaboomPower'), null, k?.power ?? ''),
    query(tr('prompts.kaboomRadius'), null, k?.radius ?? ''),
    query(tr('prompts.kaboomType'), null, k?.type ?? ''),
    query(tr('prompts.kaboomScatter'), yesNo),
  ]);
}

/**
 * Adds the companions section: rows for the Mods installed or in use.
 *
 * @param {object} ctx Card context.
 */
function addCompanionRows(ctx) {
  const { e, tr, row, status } = ctx;
  ctx.rows.push(buildSectionLabel(tr('sections.companions')));
  if (status.taskAutomation || e.task) {
    row('task', 'props.task', e.task?.name || '', [
      query(tr('prompts.task'), null, e.task?.name || ''),
    ]);
  }
  if (status.conditionTracker || status.conditionTrackerNoApi || e.condition) {
    addConditionRow(ctx);
  }
  if (status.locksmith || e.locks) {
    addLocksRow(ctx);
  }
  if (typeof AreasOfEffect !== 'undefined' || e.areaOfEffect) {
    addAreaOfEffectRow(ctx);
  }
  if (typeof KABOOM !== 'undefined' || e.kaboom) {
    addKaboomRow(ctx);
  }
}

/**
 * Builds one option of a theme property's query. An option is a value, or
 * { label, value } to show a translated label and send the value the theme
 * saves (Roll20's "label,value" option).
 *
 * @param {string|number|{label: string, value: string}} o Option.
 * @returns {string} Option for query().
 */
function themeOption(o) {
  if (typeof o === 'string' || typeof o === 'number') {
    return decodeEntities(`${o}`);
  }
  const value = decodeEntities(String(o.value ?? ''));
  const label = decodeEntities(String(o.label ?? value));
  return label === value ? value : pair(label, value);
}

/**
 * Builds the query for one theme property.
 *
 * @param {object} item Theme property.
 * @returns {string} Query.
 */
function themeQuery(item) {
  const prompt = `${item.name} ${item.desc || ''}`;
  if (!item.options) {
    return query(prompt);
  }
  return query(prompt, item.options.map(themeOption));
}

/**
 * Adds the theme's section.
 *
 * @param {object} ctx Card context.
 */
function addThemeRows(ctx) {
  const { trap, id, tr, rows } = ctx;
  const theme = getTheme();
  if (typeof theme?.getThemeProperties !== 'function') {
    return;
  }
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
  if (!props.length) {
    return;
  }
  rows.push(buildSectionLabel(tr('sections.theme', { theme: theme.name })));
  for (const prop of props) {
    const params = (prop.properties || [prop]).map(themeQuery);
    const propButton = button(prop.name, propCommand(id, prop.id, params, 'theme'));
    rows.push(
      buildPropertyRow(
        propButton,
        `<span title="${escapeHtml(prop.desc || '')}">${toText(prop.value) || '-'}</span>`
      )
    );
  }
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
  const id = trap.id;
  const rows = [];
  const ctx = {
    trap,
    id,
    lang,
    tr,
    rows,
    e: readConfig(trap).config,
    units: getObj('page', trap.get('_pageid'))?.get('scale_units') || 'ft',
    status: companionStatus(),
    yesNo: [tr('choices.yes'), tr('choices.no')],
    yn: (v) => (v ? tr('choices.yes') : tr('choices.no')),
    row: (prop, labelKey, value, queries) => {
      const propButton = button(tr(labelKey), propCommand(id, prop, queries));
      rows.push(buildPropertyRow(propButton, escapeHtml(toText(value) || '-')));
    },
  };

  addStateRows(ctx, parsed);
  addCoreRows(ctx);
  addTriggerRows(ctx);
  addActivationRows(ctx);
  addDetectionRows(ctx);
  addActionRows(ctx);
  addSceneryRows(ctx);
  addCompanionRows(ctx);
  addThemeRows(ctx);

  // Tools.
  const tools = [
    button(tr('buttons.activate'), `${COMMAND} activate ${id}`, { primary: true }),
    button(tr('buttons.rearm'), `${COMMAND} rearm ${id}`, { primary: true }),
    button(tr('buttons.resetDetection'), `${COMMAND} reset ${id}`),
    button(tr('buttons.refresh'), `${COMMAND} trapmaker ${id}`),
    button(tr('buttons.menu'), COMMAND),
  ];
  rows.push(buildDivider(), buildButtonGrid(tools, 2));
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
 * Returns the IDs of the selected tokens other than the trap.
 *
 * @param {object} c Change context.
 * @returns {string[]} Token IDs.
 */
function otherTokens(c) {
  return c.selected
    .filter((o) => o?.get('_type') === 'graphic')
    .map((o) => o.id)
    .filter((tid) => tid !== c.trap.id);
}

/**
 * Reads a number that may be blank but not negative.
 *
 * @param {object} c Change context.
 * @param {*} raw Raw value.
 * @returns {number|null} Number, or null when blank or not a number.
 */
function optionalNumber(c, raw) {
  const n = toNumber(raw);
  if (toText(raw) && (n === null || n < 0)) {
    c.problems.push({ key: 'problems.notANumber', vars: { value: raw } });
  }
  return n;
}

/**
 * Reads an optional "x,y" vector.
 *
 * @param {object} c Change context.
 * @param {*} raw Raw value.
 * @returns {number[]|null} Vector, or null.
 */
function optionalVector(c, raw) {
  const v = parseVector(raw);
  if (toText(raw) && !v) {
    c.problems.push({ key: 'problems.badVector', vars: { value: raw } });
  }
  return v;
}

/**
 * Reads a "when" choice.
 *
 * @param {*} raw Raw value.
 * @param {string} fallback Value when it is not a choice.
 * @returns {string} When.
 */
function whenChoice(raw, fallback) {
  return WHEN_LIST.includes(toText(raw)) ? toText(raw) : fallback;
}

/**
 * Sets the target, chosen tokens and "when" of a TokenMod or API action.
 *
 * @param {object} c Change context.
 * @param {string} prefix tokenMod or api.
 * @param {string[]} targets Allowed targets.
 */
function setActionTarget(c, prefix, targets) {
  const { e, params } = c;
  const target = choice(params[1]) || 'victims';
  e[`${prefix}Target`] = targets.includes(target) ? target : 'victims';
  e[`${prefix}When`] = whenChoice(params[2], 'always');
  if (e[`${prefix}Target`] === 'tokens') {
    e[`${prefix}Tokens`] = otherTokens(c);
    if (!e[`${prefix}Tokens`].length) {
      c.problems.push({ key: 'problems.selectTokens' });
    }
  } else {
    e[`${prefix}Tokens`] = undefined;
  }
  if (e[`${prefix}Target`] !== 'victims' && e[`${prefix}When`] !== 'always') {
    c.problems.push({ key: 'problems.whenNeedsTargets' });
  }
}

/**
 * Sets a text property, removing it when blank.
 *
 * @param {object} c Change context.
 */
function setText(c) {
  c.e[c.prop] = c.p0 || undefined;
}

/**
 * Sets a yes/no property.
 *
 * @param {object} c Change context.
 */
function setYesNo(c) {
  c.e[c.prop] = isYes(c.p0, c.lang);
}

/**
 * Sets the trigger: the trap's own area (rectangle or circle), selected
 * lines, or none.
 *
 * @param {object} c Change context.
 */
function setTriggerPaths(c) {
  const { e, tokenChanges } = c;
  const value = choice(c.p0);
  if (value === 'selectedlines') {
    const check = checkTriggerSelection(c.trap, c.selected);
    c.problems.push(...check.problems);
    if (check.ids.length && !check.problems.length) {
      e.triggerPaths = check.ids;
      tokenChanges.aura1_square = false;
    }
  } else if (value === 'none') {
    e.triggerPaths = 'none';
    tokenChanges.aura1_square = false;
  } else {
    e.triggerPaths = undefined;
    tokenChanges.aura1_square = value !== 'selfcircle';
  }
}

/**
 * Sets the activation area: the trap itself, a burst or selected shapes.
 *
 * @param {object} c Change context.
 */
function setEffectShape(c) {
  const { e, tokenChanges } = c;
  const value = choice(c.p0);
  if (value === 'self') {
    e.effectShape = 'self';
    tokenChanges.aura1_radius = '';
  } else if (value === 'burst') {
    e.effectShape = 'burst';
    tokenChanges.aura1_radius = toNumber(c.trap.get('aura1_radius')) || 10;
  } else if (value === 'selectedshapes') {
    const check = checkAreaSelection(c.trap, c.selected);
    c.problems.push(...check.problems);
    if (check.ids.length && !check.problems.length) {
      e.effectShape = check.ids;
      tokenChanges.aura1_radius = '';
    }
  } else {
    c.problems.push({ key: 'problems.badChoice', vars: { value: c.p0 } });
  }
}

/**
 * Sets the reveal options.
 *
 * @param {object} c Change context.
 */
function setRevealOpts(c) {
  const { e, params } = c;
  const onActivate = isYes(params[0], c.lang);
  const onDetect = isYes(params[1], c.lang);
  const layer = REVEAL_LAYERS.includes(choice(params[2])) ? choice(params[2]) : 'map';
  c.tokenChanges[`status_${MARKER.REVEAL_ON_ACTIVATE}`] = onActivate;
  e.revealWhenSpotted = onDetect;
  e.revealLayer = layer;
  if (e.reveal) {
    e.reveal = { ...e.reveal, onActivate, onDetect, layer };
  }
}

/**
 * Links the selected tokens as reveal artwork, or unlinks it.
 *
 * @param {object} c Change context.
 */
function setRevealArt(c) {
  const { e, trap, tokenChanges } = c;
  if (choice(c.p0) === 'selected') {
    const art = otherTokens(c);
    if (!art.length) {
      c.problems.push({ key: 'problems.selectTokens' });
    }
    e.reveal = {
      ...e.reveal,
      art,
      onActivate: !!(trap.get(`status_${MARKER.REVEAL_ON_ACTIVATE}`) || e.reveal?.onActivate),
      onDetect: !!(e.revealWhenSpotted || e.reveal?.onDetect),
      layer: e.reveal?.layer || e.revealLayer || 'map',
    };
    // Artwork does the revealing, so the trap token itself stays armed.
    tokenChanges[`status_${MARKER.REVEAL_ON_ACTIVATE}`] = false;
    e.revealWhenSpotted = false;
  } else if (e.reveal) {
    const { onActivate, onDetect } = e.reveal;
    if (onActivate) {
      tokenChanges[`status_${MARKER.REVEAL_ON_ACTIVATE}`] = true;
    }
    e.revealWhenSpotted = !!onDetect;
    e.reveal = undefined;
  }
}

/**
 * Links the selected doors and windows as locks, or unlinks them.
 *
 * @param {object} c Change context.
 */
function setLocks(c) {
  const { e, params } = c;
  if (choice(c.p0) !== 'selected') {
    e.locks = undefined;
    return;
  }
  const locks = c.selected
    .filter((o) => ['door', 'window'].includes(o?.get('_type')))
    .map((o) => o.id);
  if (!locks.length) {
    c.problems.push({ key: 'problems.selectLocks' });
  }
  const margin = Math.max(0, toNumber(params[1]) ?? 0);
  const kept = (e.locks || []).filter((l) => !locks.includes(l.id));
  e.locks = [...kept, ...locks.map((lid) => ({ id: lid, margin }))];
}

/**
 * Sets the KABOOM options, or removes them.
 *
 * @param {object} c Change context.
 */
function setKaboom(c) {
  const { params } = c;
  if (!c.p0) {
    c.e.kaboom = undefined;
    return;
  }
  const power = toNumber(params[0]);
  const radius = toNumber(params[1]);
  if (power === null || radius === null) {
    c.problems.push({ key: 'problems.notANumber', vars: { value: `${params[0]} ${params[1]}` } });
  }
  c.e.kaboom = {
    power,
    radius,
    type: toText(params[2]) || undefined,
    scatter: isYes(params[3], c.lang),
  };
}

// One function per TrapMaker property. Each reads the change context
// ({trap, prop, params, p0, selected, lang, e, problems, tokenChanges}) and
// changes the settings (e) or the token (tokenChanges), or adds problems.
const PROPERTY_SETTERS = new Map(
  Object.entries({
    name: (c) => {
      c.tokenChanges.name = c.p0;
    },
    type: setText,
    message: setText,
    notes: setText,
    detectMessage: setText,
    disabled: (c) => {
      c.tokenChanges[`status_${MARKER.DISABLED}`] = isYes(c.p0, c.lang);
      delete getState().disarmed[c.trap.id];
    },
    gmOnly: setYesNo,
    destroyable: setYesNo,
    flying: (c) => {
      c.tokenChanges[`status_${MARKER.FLYING}`] = isYes(c.p0, c.lang);
    },
    delay: (c) => {
      c.e.delay = optionalNumber(c, c.p0) || undefined;
    },
    stopAt: (c) => {
      if (!['center', 'edge', 'none'].includes(choice(c.p0))) {
        c.problems.push({ key: 'problems.badChoice', vars: { value: c.p0 } });
      }
      c.e.stopAt = choice(c.p0);
    },
    triggerPaths: setTriggerPaths,
    ignores: (c) => {
      const selectedOnes = choice(c.p0) === 'selected';
      c.e.ignores = selectedOnes ? otherTokens(c) : undefined;
      if (selectedOnes && !c.e.ignores.length) {
        c.problems.push({ key: 'problems.selectTokens' });
      }
    },
    effectShape: setEffectShape,
    effectDistance: (c) => {
      const n = toNumber(c.p0);
      if (n === null || n <= 0) {
        c.problems.push({ key: 'problems.notANumber', vars: { value: c.p0 } });
      } else {
        c.tokenChanges.aura1_radius = n;
      }
    },
    fx: (c) => {
      if (!c.p0) {
        c.e.fx = undefined;
        return;
      }
      const offset = optionalVector(c, c.params[1]);
      const direction = optionalVector(c, c.params[2]);
      c.e.fx = { name: c.p0, offset, direction };
    },
    sound: (c) => {
      c.e.sound = !c.p0 || choice(c.p0) === 'none' ? undefined : decodeEntities(c.p0);
    },
    triggers: (c) => {
      if (choice(c.p0) !== 'selected') {
        c.e.triggers = undefined;
        return;
      }
      const ids = otherTokens(c).filter((tid) => isTrap(getObj('graphic', tid)));
      if (!ids.length) {
        c.problems.push({ key: 'problems.selectTraps' });
      }
      c.e.triggers = ids;
    },
    searchDist: (c) => {
      c.tokenChanges.aura2_radius = optionalNumber(c, c.p0) || '';
    },
    revealOpts: setRevealOpts,
    revealArt: setRevealArt,
    tokenMod: (c) => {
      c.e.tokenMod = c.p0 || undefined;
      setActionTarget(c, 'tokenMod', TOKENMOD_TARGETS);
    },
    api: (c) => {
      c.e.api = c.p0
        ? c.p0
            .split(';;')
            .map((cmd) => cmd.trim())
            .filter(Boolean)
        : undefined;
      setActionTarget(c, 'api', COMMAND_TARGETS);
    },
    task: (c) => {
      c.e.task = c.p0 ? { ...c.e.task, name: c.p0 } : undefined;
    },
    condition: (c) => {
      const rounds = optionalNumber(c, c.params[1]);
      const when = whenChoice(c.params[2], 'affected');
      c.e.condition = c.p0 ? { name: c.p0, rounds: rounds || undefined, when } : undefined;
    },
    locks: setLocks,
    areaOfEffect: (c) => {
      if (!c.p0 || choice(c.p0) === 'none') {
        c.e.areaOfEffect = undefined;
        return;
      }
      const direction = optionalVector(c, c.params[1]);
      c.e.areaOfEffect = { name: c.p0, direction };
    },
    kaboom: setKaboom,
  })
);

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
  const parsed = parseConfig(trap);
  if (!parsed.ok && !['name', 'disabled', 'flying'].includes(prop)) {
    return { ok: false, problems: [{ key: 'config.fixFirst' }] };
  }
  if (!PROPERTY_SETTERS.has(prop)) {
    return { ok: false, problems: [{ key: 'problems.unknownProperty', vars: { prop } }] };
  }
  const c = {
    trap,
    prop,
    params,
    p0: toText(params[0]),
    selected,
    lang: getLang(),
    e: { ...parsed.config },
    problems: [],
    tokenChanges: {},
  };
  PROPERTY_SETTERS.get(prop)(c);

  if (c.problems.length) {
    return { ok: false, problems: c.problems };
  }
  const saved = writeConfig(trap, c.e);
  if (!saved.ok) {
    return { ok: false, fields: saved.fields };
  }
  if (Object.keys(c.tokenChanges).length) {
    trap.set(c.tokenChanges);
  }
  return { ok: true };
}

/**
 * A "not one of the choices" problem.
 *
 * @param {string} value What the GM typed.
 * @returns {object} Problem.
 */
function badChoice(value) {
  return { key: 'problems.badChoice', vars: { value } };
}

/**
 * Removes one scenery action by its index.
 *
 * @param {object[]} list Scenery actions, changed in place.
 * @param {string} index Index typed by the GM.
 * @returns {object|null} A problem, or null.
 */
function removeSceneryAction(list, index) {
  const i = toNumber(index);
  if (i === null || i < 0 || i >= list.length) {
    return badChoice(index);
  }
  list.splice(i, 1);
  return null;
}

/**
 * Adds a scenery action for the selected tokens.
 *
 * @param {object[]} list Scenery actions, changed in place.
 * @param {object} trap Trap token.
 * @param {string[]} params ['add', op, reset, layer|side].
 * @param {object[]} selected Selected objects.
 * @param {string} lang Language code.
 * @returns {object|null} A problem, or null.
 */
function addSceneryAction(list, trap, params, selected, lang) {
  const op = choice(params[1]);
  const tokens = selected
    .filter((o) => o?.get('_type') === 'graphic' && o.id !== trap.id && !isTrap(o))
    .map((o) => o.id);
  if (!tokens.length) {
    return { key: 'problems.selectTokens' };
  }
  const action = { op, tokens, reset: isYes(params[2], lang) };
  if (op === 'reveal') {
    const layer = choice(params[3]);
    action.layer = REVEAL_LAYERS.includes(layer) ? layer : 'map';
  } else if (op === 'side') {
    const side = toNumber(params[3]);
    if (side === null || side < 1) {
      return { key: 'problems.notANumber', vars: { value: params[3] } };
    }
    action.side = Math.round(side);
  } else if (op !== 'hide') {
    return badChoice(params[1]);
  }
  list.push(action);
  return null;
}

/**
 * Changes the trap's scenery actions.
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
  let problem = null;
  if (verb === 'remove') {
    problem = removeSceneryAction(list, params[1]);
  } else if (verb === 'add') {
    problem = addSceneryAction(list, trap, params, selected, lang);
  } else {
    problem = badChoice(params[0]);
  }
  if (problem) {
    return { ok: false, problems: [problem] };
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
  // The None theme has no properties, but an old TrapMaker card can still carry theme buttons.
  if (typeof theme?.modifyTrapProperty !== 'function') {
    return { ok: false, problems: [{ key: 'messages.chooseTheme' }] };
  }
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
