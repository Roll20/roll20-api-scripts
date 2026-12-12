import {
  buildButtonGrid,
  buildButtonRows,
  buildDivider,
  buildRow,
  buildSectionLabel,
  button,
  buttonLines,
  CHAT_BODY_PX,
  primaryButton,
  VALUE_BUTTON_PX,
  whisper,
  whisperError,
  whisperWarning,
} from './chat.js';
import {
  ANCHOR_PAGE,
  ANCHOR_TOKEN,
  API_PLAYER_ID,
  COMBAT_BEHAVIOUR_OPTIONS,
  COMBAT_DETECTION_OPTIONS,
  COMMAND,
  DEFAULT_CONFIG,
  EXAMPLE_ROUTES,
  FACING_OPTIONS,
  FOLLOW_MODE_OPTIONS,
  HANDOUT_DECK_NAME,
  HELP_COMMANDS,
  HANDOUT_HELP_NAME,
  LEGACY_PREFIXES,
  LOCK_MODE_OPTIONS,
  MANUAL_MOVE_OPTIONS,
  MARKER_ACTION_OPTIONS,
  MOVEMENT_OPTIONS,
  PATH_TYPE_LEGACY,
  PATH_TYPE_V2,
  ROUTE_KIND_AREA,
  ROUTE_KIND_CODE,
  ROUTE_KIND_WAYPOINTS,
  ROUTE_MODE_OPTIONS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  WALL_CHECK_OPTIONS,
  WALL_MODE_OPTIONS,
  WALL_PASS_OPTIONS,
} from './constants.js';
import { getPageContext, pageGridOptions } from './context.js';
import { drawingWaypoints, pathToRings, simplifyPoints } from './drawings.js';
import {
  clearTrackCache,
  followLeader,
  isCombatActive,
  lockToken,
  recordStep,
  recordUndo,
  resetPatrol,
  startPatrol,
  stopPatrol,
  toggleStealth,
  unfollow,
  unlockToken,
} from './engine.js';
import { calibrateGrid, DIRECTIONS } from './grid.js';
import { isRtl, keepLtr, localiseArgs, LOCALE_LABELS, SUPPORTED_LOCALES, t } from './i18n.js';
import { installHandouts } from './journals.js';
import { translateLegacy } from './legacy.js';
import { parseCode, recordingToRoute, stepsReturnToStart } from './routes.js';
import {
  addRecording,
  addRoute,
  cleanName,
  deleteRoute,
  findRecording,
  findRoute,
  getCalibration,
  getConfig,
  getFollows,
  getLocks,
  getPatrols,
  getRecordingForToken,
  getRecordings,
  getState,
  listRoutes,
  setCalibration,
  setConfigValue,
  updateRoute,
  validateRouteOption,
} from './state.js';
import {
  drawingProps,
  escapeHtml,
  getPlayerPageId,
  isToken,
  parseStrictInt,
  tokenize,
  tokenLabel,
  toText,
  legacyRouteMode,
} from './utils.js';

// Settings shown in the menu, in order, with how to prompt for them.
const SETTING_ROWS = [
  { key: 'interval' },
  { key: 'movement', options: MOVEMENT_OPTIONS },
  { key: 'facing', options: FACING_OPTIONS },
  { key: 'combatDetection', options: COMBAT_DETECTION_OPTIONS },
  { key: 'combatBehaviour', options: COMBAT_BEHAVIOUR_OPTIONS },
  { key: 'lockMode', options: LOCK_MODE_OPTIONS },
  { key: 'lockMarker' },
  { key: 'followMode', options: FOLLOW_MODE_OPTIONS },
  { key: 'manualMove', options: MANUAL_MOVE_OPTIONS },
  { key: 'stopMarkers' },
  { key: 'markerAction', options: MARKER_ACTION_OPTIONS },
  { key: 'wallMode', options: WALL_MODE_OPTIONS },
  { key: 'wallCheck', options: WALL_CHECK_OPTIONS },
  { key: 'oneWayWalls', options: WALL_PASS_OPTIONS },
  { key: 'transparentWalls', options: WALL_PASS_OPTIONS },
  { key: 'buttonStep' },
  { key: 'language' },
  { key: 'showReadyMessage', options: ['on', 'off'], boolean: true },
];

// Settings whose values are shown with a translated label.
const OPTION_KEYS = new Set(
  SETTING_ROWS.filter((row) => row.options && !row.boolean).map((row) => row.key)
);

const RECORD_OPS = new Set(['undo', 'save', 'cancel', 'w', 's']);
const MAX_LISTED_TOKENS = 30;

/**
 * Returns the active locale.
 *
 * @returns {string} Locale code.
 */
function lang() {
  return getConfig().language;
}

/**
 * Translates a key in the active locale.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Interpolation variables.
 * @returns {string} Translated text.
 */
function tr(key, vars) {
  return t(key, lang(), vars);
}

/**
 * Whispers a translated error with its hint.
 *
 * @param {string} playerId Player ID.
 * @param {string} key Key under `errors.` (the hint lives under `hints.`).
 * @param {object} [vars] Interpolation variables.
 * @returns {void}
 */
function fail(playerId, key, vars) {
  const hint = t(`hints.${key}`, lang(), vars);
  whisperError(playerId, tr(`errors.${key}`, vars), hint === `hints.${key}` ? '' : hint);
}

/**
 * Whispers a short translated confirmation.
 *
 * @param {string} playerId Player ID.
 * @param {string} key Key under `messages.`.
 * @param {object} [vars] Interpolation variables.
 * @returns {void}
 */
function done(playerId, key, vars) {
  const text = tr(`messages.${key}`, vars);
  whisper(playerId, SCRIPT_NAME, `<div>${escapeHtml(text)}</div>`);
}

/**
 * Builds a command line from the main command and arguments.
 *
 * @param {string} args Arguments.
 * @returns {string} Command.
 */
function cmd(args) {
  return `${COMMAND} ${args}`.trim();
}

/**
 * Formats a setting value for display.
 *
 * @param {string} key Setting key.
 * @param {*} value Setting value.
 * @returns {string} Display text.
 */
function formatValue(key, value) {
  if (key === 'language') {
    return LOCALE_LABELS[value] || value;
  }
  if (key === 'interval') {
    return tr('values.ms', { ms: value });
  }
  if ((key === 'lockMarker' || key === 'stopMarkers') && value === 'none') {
    return tr('values.none');
  }
  if (typeof value === 'boolean') {
    return tr(value ? 'values.on' : 'values.off');
  }
  if (OPTION_KEYS.has(key)) {
    return tr(`values.${key}.${value}`);
  }
  return String(value);
}

/**
 * Builds a Roll20 query prompting for a value.
 *
 * @param {string} label Prompt label.
 * @param {string[]|null} options Choices, or null for free text.
 * @param {*} [current] Current value, offered as the default.
 * @returns {string} Query text.
 */
function query(label, options, current) {
  const safe = (text) => String(text).replaceAll(/[|}]/g, '');
  if (options) {
    return `?{${safe(label)}|${options.map(safe).join('|')}}`;
  }
  const shown = current === null || current === undefined ? '' : safe(current);
  return `?{${safe(label)}|${shown}}`;
}

/**
 * Joins words back into text.
 *
 * @param {{text: string}[]} words Words.
 * @returns {string} Text.
 */
function joinWords(words) {
  return words.map((w) => w.text).join(' ');
}

/**
 * Splits words into two names: a quoted or `#id` first name, otherwise
 * everything but the last word, then the rest.
 *
 * @param {{text: string, quoted: boolean}[]} words Words.
 * @returns {string[]|null} [first, second], or null when there are too few words.
 */
function splitTwoNames(words) {
  if (words.length < 2) {
    return null;
  }
  if (words[0].quoted || words[0].text.startsWith('#')) {
    return [words[0].text, joinWords(words.slice(1))];
  }
  return [joinWords(words.slice(0, -1)), words.at(-1).text];
}

/**
 * Describes a route's path for display.
 *
 * @param {object} route Route record.
 * @returns {string} Description.
 */
function describeRoute(route) {
  if (route.kind === ROUTE_KIND_CODE) {
    return route.code;
  }
  const points = route.points.filter((p) => 'x' in p).length;
  if (route.kind === ROUTE_KIND_AREA) {
    return tr('route.area', { points });
  }
  return tr(route.anchor === ANCHOR_PAGE ? 'route.drawn' : 'route.recorded', { points });
}

/**
 * Returns the tokens on a route.
 *
 * @param {string} routeId Route ID.
 * @returns {string[]} Token IDs.
 */
function tokensOnRoute(routeId) {
  return Object.entries(getPatrols())
    .filter(([, p]) => p.routeId === routeId)
    .map(([id]) => id);
}

// ---------------------------------------------------------------------------
// Selection
// ---------------------------------------------------------------------------

/**
 * Returns the other drawing type: `path` for `pathv2` and the reverse.
 *
 * @param {string} type Drawing type.
 * @returns {string} The other drawing type.
 */
function otherPathType(type) {
  return type === PATH_TYPE_V2 ? PATH_TYPE_LEGACY : PATH_TYPE_V2;
}

/**
 * Sorts the selection into tokens and drawings.
 *
 * @param {object} msg Chat message.
 * @returns {{tokens: object[], drawings: object[]}} Selection.
 */
function readSelection(msg) {
  const selection = { tokens: [], drawings: [] };
  for (const sel of msg.selected || []) {
    if (sel._type === PATH_TYPE_V2 || sel._type === PATH_TYPE_LEGACY) {
      // Jumpgate's chat reports its drawings as `path`, but the API knows
      // them as `pathv2`, so look under both.
      const drawing = getObj(sel._type, sel._id) || getObj(otherPathType(sel._type), sel._id);
      if (drawing) {
        selection.drawings.push(drawing);
      }
      continue;
    }
    const obj = getObj(sel._type, sel._id);
    if (obj && isToken(obj)) {
      selection.tokens.push(obj);
    }
  }
  return selection;
}

/**
 * Splits a `--ids` list off the arguments, so other Mods (which cannot select
 * tokens) can say which tokens a command is for. The IDs follow `--ids` (or
 * `--ids|`), separated by semicolons, commas or spaces, up to the next `--`
 * option or the end of the command.
 *
 * @param {object[]} words Arguments.
 * @returns {{ids: string[]|null, words: object[]}} The IDs (null when there is
 *          no `--ids`) and the other arguments.
 */
function splitIds(words) {
  const index = words.findIndex((w) => /^--ids(?:[|=:]|$)/i.test(w.text));
  if (index === -1) {
    return { ids: null, words };
  }
  let end = index + 1;
  while (end < words.length && !words[end].text.startsWith('--')) {
    end++;
  }
  const ids = [
    words[index].text.replace(/^--ids[|=:]?/i, ''),
    ...words.slice(index + 1, end).map((w) => w.text),
  ]
    .join(';')
    .split(/[;,\s]+/)
    .filter(Boolean);
  return { ids: [...new Set(ids)], words: [...words.slice(0, index), ...words.slice(end)] };
}

/**
 * Returns the tokens with the given IDs, warning about IDs that are not tokens.
 *
 * @param {object} msg Chat message.
 * @param {string[]} ids Token IDs.
 * @returns {object[]} Tokens.
 */
function tokensFromIds(msg, ids) {
  const tokens = [];
  const missing = [];
  for (const id of ids) {
    const token = getObj('graphic', id);
    if (isToken(token)) {
      tokens.push(token);
    } else {
      missing.push(id);
    }
  }
  if (tokens.length > 0 && missing.length > 0) {
    whisperWarning(msg.playerid, tr('warnings.idsNotFound', { ids: missing.join(', ') }));
  }
  return tokens;
}

/**
 * Returns the tokens a command is for: those given with `--ids`, otherwise
 * the selected ones. Whispers an error when there are none.
 *
 * @param {object} msg Chat message.
 * @param {string[]|null} [ids] Token IDs from `--ids`, or null for the selection.
 * @returns {object[]|null} Tokens, or null.
 */
function requireTokens(msg, ids = null) {
  if (ids) {
    const tokens = tokensFromIds(msg, ids);
    if (tokens.length === 0) {
      fail(msg.playerid, 'idsNotFound', { ids: ids.join(', ') || '-' });
      return null;
    }
    return tokens;
  }
  const { tokens } = readSelection(msg);
  if (tokens.length === 0) {
    fail(msg.playerid, 'noTokens');
    return null;
  }
  return tokens;
}

/**
 * Finds a route, whispering an error when it does not exist.
 *
 * @param {object} msg Chat message.
 * @param {string} ref Route reference.
 * @returns {object|null} Route.
 */
function requireRoute(msg, ref) {
  if (!toText(ref)) {
    fail(msg.playerid, 'noRouteName');
    return null;
  }
  const route = findRoute(ref);
  if (!route) {
    fail(msg.playerid, 'routeNotFound', { name: ref });
  }
  return route;
}

/**
 * Finds a token by ID, or by name on the GM's current page.
 *
 * @param {object} msg Chat message.
 * @param {string} ref Token ID or name.
 * @returns {object|null} Token.
 */
function findToken(msg, ref) {
  const text = toText(ref);
  if (!text) {
    return null;
  }
  const byId = getObj('graphic', text);
  if (isToken(byId)) {
    return byId;
  }
  const pageId = getPlayerPageId(msg.playerid);
  const lower = text.toLowerCase();
  const named = findObjs({ _type: 'graphic', _subtype: 'token', _pageid: pageId }).find(
    (tok) => toText(tok.get('name')).toLowerCase() === lower
  );
  return named || null;
}

/**
 * Lists token names for a message, shortening long lists.
 *
 * @param {object[]} tokens Roll20 graphics.
 * @returns {string} Comma-separated names.
 */
function namesOf(tokens) {
  const names = tokens.slice(0, MAX_LISTED_TOKENS).map((tok) => tokenLabel(tok));
  if (tokens.length > MAX_LISTED_TOKENS) {
    names.push(tr('values.andMore', { count: tokens.length - MAX_LISTED_TOKENS }));
  }
  return names.join(', ');
}

// ---------------------------------------------------------------------------
// Menus and cards
// ---------------------------------------------------------------------------

/**
 * Returns the main menu's status line.
 *
 * @param {number} routeCount Number of routes.
 * @returns {string} HTML.
 */
function menuStatusLine(routeCount) {
  const s = getState();
  let statusKey = 'menu.statusRunning';
  if (s.paused) {
    statusKey = 'menu.statusPaused';
  } else if (isCombatActive() && getConfig().combatBehaviour !== 'ignore') {
    statusKey = `menu.statusCombat.${getConfig().combatBehaviour}`;
  }
  const text = tr(statusKey, { patrols: Object.keys(s.patrols).length, routes: routeCount });
  return `<div style="font-size:0.9em">${escapeHtml(text)}</div>`;
}

// Button columns (pixels) of the main menu's route rows: Start, Stop and more.
// Open recordings use the first column's width.
const MENU_ROUTE_WIDTHS = [56, 56, 30];

// Columns of the main menu's button grids.
const MENU_COLUMNS = 3;

/**
 * Returns the main menu's route rows, each with Start, Stop and more.
 *
 * @param {object[]} routes Route records.
 * @returns {{label: string, buttons: object[]}[]} Rows for buildButtonRows.
 */
function menuRouteRows(routes) {
  return routes.map((route) => {
    const count = tokensOnRoute(route.id).length;
    return {
      label: count > 0 ? `${route.name} (${count})` : route.name,
      buttons: [
        primaryButton(tr('buttons.start'), cmd(`start #${route.id}`)),
        button(tr('buttons.stop'), cmd(`stop #${route.id}`)),
        button('⋯', cmd(`show #${route.id}`)),
      ],
    };
  });
}

/**
 * Returns the main menu's buttons for making routes.
 *
 * @returns {object[]} Buttons.
 */
function menuCreateButtons() {
  const name = query(tr('prompts.name'), null);
  return [
    primaryButton(
      tr('buttons.add'),
      cmd(`add ${name} ${query(tr('prompts.code'), null, 'U2R2D2L2')}`)
    ),
    primaryButton(tr('buttons.draw'), cmd(`draw ${name}`)),
    primaryButton(tr('buttons.bounce'), cmd(`bounce ${name}`)),
    primaryButton(tr('buttons.record'), cmd(`record ${name}`)),
    button(tr('buttons.examples'), cmd('examples')),
  ];
}

/**
 * Returns the main menu's buttons for the selected tokens.
 *
 * @returns {object[]} Buttons.
 */
function menuSelectedButtons() {
  return ['stop', 'reset', 'lock', 'unlock', 'leader', 'follow', 'unfollow'].map((key) =>
    button(tr(`buttons.${key}`), cmd(key))
  );
}

/**
 * Returns the main menu's tool buttons: pause or resume, combat, and more.
 *
 * @returns {object[]} Buttons.
 */
function menuToolButtons() {
  const s = getState();
  const tools = [
    s.paused
      ? primaryButton(tr('buttons.resume'), cmd('resume'))
      : button(tr('buttons.pause'), cmd('pause')),
  ];
  if (getConfig().combatDetection !== 'tracker') {
    tools.push(
      button(
        tr(s.combat.manual ? 'buttons.combatOff' : 'buttons.combatOn'),
        cmd(`combat ${s.combat.manual ? 'off' : 'on'}`)
      )
    );
  }
  tools.push(
    button(tr('buttons.stopAll'), cmd('stop all')),
    button(tr('buttons.settings'), cmd('set')),
    button(tr('buttons.status'), cmd('status')),
    button(tr('buttons.help'), cmd('help'))
  );
  return tools;
}

/**
 * Returns the main menu's open recordings as rows with an Open button.
 *
 * @returns {{label: string, buttons: object[]}[]} Rows for buildButtonRows.
 */
function menuRecordingRows() {
  return Object.values(getRecordings()).map((rec) => ({
    label: rec.name,
    buttons: [primaryButton(tr('buttons.open'), cmd(`record #${rec.id}`))],
  }));
}

/**
 * Shows the main menu. Every button in it has one height, worked out from
 * the longest label in the card.
 *
 * @param {string|null} playerId Player ID, or null for every GM.
 * @returns {void}
 */
export function showMainMenu(playerId) {
  const routes = listRoutes();
  const routeRows = menuRouteRows(routes);
  const recordingRows = menuRecordingRows();
  const grids = [menuCreateButtons(), menuSelectedButtons(), menuToolButtons()];
  const lines = Math.max(
    buttonLines(grids.flat(), CHAT_BODY_PX / MENU_COLUMNS),
    ...MENU_ROUTE_WIDTHS.map((w, i) =>
      buttonLines(
        [...routeRows, ...recordingRows].map((r) => r.buttons[i]),
        w
      )
    )
  );
  const [create, selected, tools] = grids.map((list) =>
    buildButtonGrid(list, MENU_COLUMNS, { lines })
  );
  const body = [
    menuStatusLine(routes.length),
    buildSectionLabel(tr('menu.routes')),
    routeRows.length > 0
      ? buildButtonRows(routeRows, { widths: MENU_ROUTE_WIDTHS, lines })
      : `<div style="font-size:0.9em">${escapeHtml(tr('menu.noRoutes'))}</div>`,
    buildSectionLabel(tr('menu.create')),
    create,
    buildSectionLabel(tr('menu.selected')),
    selected,
    buildSectionLabel(tr('menu.tools')),
    tools,
  ];
  if (recordingRows.length > 0) {
    body.push(
      buildSectionLabel(tr('menu.recordings')),
      buildButtonRows(recordingRows, { widths: [MENU_ROUTE_WIDTHS[0]], lines })
    );
  }
  whisper(playerId, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, body);
}

/**
 * Describes a page grid's cell size for the status card.
 *
 * @param {object} grid Page grid.
 * @returns {string} Size in pixels, such as "70.0" or "60.6 × 70.0".
 */
function cellSizeText(grid) {
  if (grid.kind === 'hex') {
    return `${grid.colStep.toFixed(1)} × ${grid.rowStep.toFixed(1)}`;
  }
  if (grid.kind === 'iso') {
    return `${grid.width.toFixed(1)} × ${grid.height.toFixed(1)}`;
  }
  return grid.unit.toFixed(1);
}

/**
 * Returns a route card's option rows, each with a button to change it.
 *
 * @param {object} route Route record.
 * @returns {{label: string, buttons: object[]}[]} Rows for buildButtonRows.
 */
function routeOptionRows(route) {
  const ref = `#${route.id}`;
  const rows = [];
  if (route.kind !== ROUTE_KIND_AREA) {
    rows.push({
      label: tr('route.mode'),
      buttons: [
        button(
          tr(`values.mode.${route.mode}`),
          cmd(`route ${ref} mode ${query(tr('route.mode'), ROUTE_MODE_OPTIONS)}`)
        ),
      ],
    });
  }
  rows.push(
    {
      label: tr('route.interval'),
      buttons: [
        button(
          route.interval ? tr('values.ms', { ms: route.interval }) : tr('values.default'),
          cmd(`route ${ref} interval ${query(tr('prompts.interval'), null, route.interval || 0)}`)
        ),
      ],
    },
    {
      label: tr('route.maxTokens'),
      buttons: [
        button(
          route.maxTokens ? String(route.maxTokens) : tr('values.noLimit'),
          cmd(`route ${ref} max ${query(tr('prompts.maxTokens'), null, route.maxTokens || 0)}`)
        ),
      ],
    },
    {
      label: tr('route.randomStart'),
      buttons: [
        button(
          tr(route.randomStart ? 'values.on' : 'values.off'),
          cmd(`route ${ref} random ${route.randomStart ? 'off' : 'on'}`)
        ),
      ],
    },
    {
      label: tr('route.walls'),
      buttons: [
        button(
          route.walls
            ? tr(`values.wallMode.${route.walls}`)
            : `${tr('values.default')} (${tr('values.wallMode.' + getConfig().wallMode)})`,
          cmd(`route ${ref} walls ${query(tr('route.walls'), ['default', ...WALL_MODE_OPTIONS])}`)
        ),
      ],
    },
    {
      label: tr('route.start'),
      buttons: [
        route.start
          ? button(tr('buttons.clearStart'), cmd(`route ${ref} start clear`))
          : button(tr('buttons.setStart'), cmd(`route ${ref} start set`)),
      ],
    }
  );
  return rows;
}

/**
 * Returns a route card's action buttons.
 *
 * @param {object} route Route record.
 * @returns {object[]} Buttons.
 */
function routeActionButtons(route) {
  const ref = `#${route.id}`;
  return [
    primaryButton(tr('buttons.start'), cmd(`start ${ref}`)),
    button(tr('buttons.stop'), cmd(`stop ${ref}`)),
    button(tr('buttons.reset'), cmd(`reset ${ref}`)),
    route.kind === ROUTE_KIND_CODE
      ? button(
          tr('buttons.edit'),
          cmd(`edit ${ref} ${query(tr('prompts.code'), null, route.code)}`)
        )
      : null,
    button(
      tr('buttons.rename'),
      cmd(`rename ${ref} ${query(tr('prompts.newName'), null, route.name)}`)
    ),
    button(tr('buttons.copy'), cmd(`copy ${ref} ${query(tr('prompts.newName'), null)}`)),
    button(tr('buttons.export'), cmd(`export ${ref}`)),
    button(tr('buttons.remove'), cmd(`remove ${ref}`)),
    button(tr('buttons.menu'), cmd('')),
  ].filter(Boolean);
}

// Columns of the route card's action grid and the recording card's arrows.
const CARD_COLUMNS = 3;

/**
 * Shows a route's details and controls. Every button in the card has one
 * height, worked out from the longest label.
 *
 * @param {string} playerId Player ID.
 * @param {object} route Route record.
 * @returns {void}
 */
function showRoute(playerId, route) {
  const tokens = tokensOnRoute(route.id).map(
    (id) => getObj('graphic', id) || { id, get: () => id }
  );
  const rows = routeOptionRows(route);
  const actions = routeActionButtons(route);
  const lines = Math.max(
    buttonLines(
      rows.map((r) => r.buttons[0]),
      VALUE_BUTTON_PX
    ),
    buttonLines(actions, CHAT_BODY_PX / CARD_COLUMNS)
  );
  whisper(playerId, route.name, [
    buildRow(tr('route.path'), `<code>${escapeHtml(describeRoute(route))}</code>`),
    buildButtonRows(rows, { lines }),
    buildRow(
      tr('route.tokens'),
      escapeHtml(tokens.length > 0 ? namesOf(tokens) : tr('values.none'))
    ),
    buildDivider(),
    buildButtonGrid(actions, CARD_COLUMNS, { lines }),
  ]);
}

/**
 * Shows a recording's controls. Every button in the card has one height.
 *
 * @param {string} playerId Player ID.
 * @param {object} recording Recording record.
 * @returns {void}
 */
function showRecording(playerId, recording) {
  const ref = `#${recording.id}`;
  const step = getConfig().buttonStep;
  const token = getObj('graphic', recording.tokenId);
  const moves = recording.entries.length - 1;
  const dirButton = (dir) => primaryButton(dir, cmd(`record ${ref} ${dir} ${step}`));
  const arrows = [
    dirButton('UL'),
    dirButton('U'),
    dirButton('UR'),
    dirButton('L'),
    button(tr('buttons.wait'), cmd(`record ${ref} W`)),
    dirButton('R'),
    dirButton('DL'),
    dirButton('D'),
    dirButton('DR'),
  ];
  const stepRow = {
    label: tr('settings.buttonStep.label'),
    buttons: [
      button(
        String(step),
        cmd(`set buttonStep ${query(tr('settings.buttonStep.label'), null, step)}`)
      ),
    ],
  };
  const actions = [
    button(tr('buttons.stealth'), cmd(`record ${ref} S`)),
    button(tr('buttons.undo'), cmd(`record ${ref} undo`)),
    primaryButton(tr('buttons.save'), cmd(`record ${ref} save`)),
    button(tr('buttons.cancel'), cmd(`record ${ref} cancel`)),
  ];
  const lines = Math.max(
    buttonLines(arrows, CHAT_BODY_PX / CARD_COLUMNS),
    buttonLines(stepRow.buttons, VALUE_BUTTON_PX),
    buttonLines(actions, CHAT_BODY_PX / 2)
  );
  whisper(playerId, tr('record.title', { name: recording.name }), [
    `<div style="font-size:0.9em">${escapeHtml(tr('record.intro', { token: tokenLabel(token, recording.tokenId), count: moves }))}</div>`,
    buildButtonGrid(arrows, CARD_COLUMNS, { lines, compass: true }),
    buildButtonRows([stepRow], { lines }),
    buildDivider(),
    buildButtonGrid(actions, 2, { lines }),
  ]);
}

/**
 * Shows every setting with a button to change it. Every button in the card
 * has one width and one height, worked out from the longest value.
 *
 * @param {string} playerId Player ID.
 * @returns {void}
 */
function showSettings(playerId) {
  const config = getConfig();
  const rows = SETTING_ROWS.map((row) => {
    const label = tr(`settings.${row.key}.label`);
    const options = row.key === 'language' ? SUPPORTED_LOCALES : row.options || null;
    return {
      label,
      buttons: [
        button(
          formatValue(row.key, config[row.key]),
          cmd(`set ${row.key} ${query(label, options, config[row.key])}`)
        ),
      ],
    };
  });
  const lines = buttonLines(
    rows.map((r) => r.buttons[0]),
    VALUE_BUTTON_PX
  );
  whisper(playerId, tr('titles.settings'), [
    buildButtonRows(rows, { lines }),
    buildDivider(),
    buildButtonGrid([button(tr('buttons.menu'), cmd(''))], 2, { lines }),
  ]);
}

/**
 * Shows the command list.
 *
 * @param {string} playerId Player ID.
 * @returns {void}
 */
function showHelp(playerId) {
  const rows = HELP_COMMANDS.map(([text, key]) =>
    buildRow(
      text ? `${COMMAND} ${localiseArgs(text, lang())}` : COMMAND,
      escapeHtml(tr(`help.${key}`))
    )
  );
  rows.push(
    `<div style="font-size:0.85em;margin-top:4px">${escapeHtml(tr('help.footer', { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME, legacy: LEGACY_PREFIXES.join(', ') }))}</div>`
  );
  whisper(playerId, tr('titles.help'), rows);
}

// ---------------------------------------------------------------------------
// Route commands
// ---------------------------------------------------------------------------

/**
 * Picks the default mode for a new route: loop when it ends where it starts,
 * ping-pong otherwise.
 *
 * @param {object} fields Route fields.
 * @returns {string} Mode.
 */
function defaultMode(fields) {
  if (fields.kind === ROUTE_KIND_CODE) {
    const parsed = parseCode(fields.code);
    return parsed.ok && stepsReturnToStart(parsed.steps) ? 'loop' : 'pingpong';
  }
  const places = fields.points.filter((p) => 'x' in p);
  const first = places[0];
  const last = places.at(-1);
  return places.length > 2 && Math.hypot(first.x - last.x, first.y - last.y) < 1
    ? 'loop'
    : 'pingpong';
}

/**
 * Checks a new route name, whispering an error when it is empty or taken.
 *
 * @param {object} msg Chat message.
 * @param {string} raw Name.
 * @param {string} [exceptId] Route allowed to have the name (when renaming).
 * @returns {string|null} Clean name, or null.
 */
function checkNewName(msg, raw, exceptId) {
  const name = cleanName(raw);
  if (!name || name.startsWith('#')) {
    fail(msg.playerid, 'noRouteName');
    return null;
  }
  const existing = findRoute(name);
  if (existing && existing.id !== exceptId) {
    fail(msg.playerid, 'routeExists', { name });
    return null;
  }
  return name;
}

/**
 * Checks a step code, whispering an error when it is invalid.
 *
 * @param {object} msg Chat message.
 * @param {string} code Step code.
 * @returns {boolean} True when valid.
 */
function checkCode(msg, code) {
  const parsed = parseCode(code);
  if (!parsed.ok) {
    fail(msg.playerid, `code.${parsed.error}`, { at: parsed.at || '', code });
    return false;
  }
  return true;
}

/**
 * Stores a new route and confirms it.
 *
 * @param {object} msg Chat message.
 * @param {object} fields Route fields.
 * @returns {object|null} Route.
 */
function createRoute(msg, fields) {
  const route = addRoute({ mode: defaultMode(fields), ...fields });
  if (!route) {
    fail(msg.playerid, 'routeInvalid');
    return null;
  }
  done(msg.playerid, 'routeAdded', { name: route.name, mode: tr(`values.mode.${route.mode}`) });
  showRoute(msg.playerid, route);
  return route;
}

/**
 * `add <name> <code>`: create a route from a step code.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandAdd(msg, words) {
  if (words.length < 2) {
    fail(msg.playerid, 'usageAdd');
    return;
  }
  const code = words.at(-1).text;
  const name = checkNewName(msg, joinWords(words.slice(0, -1)));
  if (name && checkCode(msg, code)) {
    createRoute(msg, { name, kind: ROUTE_KIND_CODE, code });
  }
}

/**
 * `edit <route> <code>`: change a route's step code.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandEdit(msg, words) {
  if (words.length < 2) {
    fail(msg.playerid, 'usageEdit');
    return;
  }
  const route = requireRoute(msg, joinWords(words.slice(0, -1)));
  const code = words.at(-1).text;
  if (!route || !checkCode(msg, code)) {
    return;
  }
  const updated = updateRoute(route.id, { kind: ROUTE_KIND_CODE, code, anchor: undefined });
  clearTrackCache();
  done(msg.playerid, 'routeUpdated', { name: updated.name });
  showRoute(msg.playerid, updated);
}

/**
 * `draw <name>`: create a route that follows the selected drawing.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandDraw(msg, words) {
  const { drawings } = readSelection(msg);
  if (drawings.length !== 1) {
    fail(msg.playerid, 'selectOneDrawing');
    return;
  }
  const name = checkNewName(msg, joinWords(words));
  if (!name) {
    return;
  }
  const drawing = drawings[0];
  const pageId = drawing.get('_pageid');
  const page = getObj('page', pageId);
  const result = drawingWaypoints(drawingProps(drawing), {
    width: page?.get('width'),
    height: page?.get('height'),
  });
  if (!result) {
    fail(msg.playerid, 'drawingEmpty');
    return;
  }
  createRoute(msg, {
    name,
    kind: ROUTE_KIND_WAYPOINTS,
    anchor: ANCHOR_PAGE,
    pageId,
    points: result.points.map(([x, y]) => ({ x, y })),
  });
}

/**
 * `bounce <name>`: create a route on which tokens bounce around inside the
 * selected closed drawing.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandBounce(msg, words) {
  const { drawings } = readSelection(msg);
  if (drawings.length !== 1) {
    fail(msg.playerid, 'selectOneArea');
    return;
  }
  const name = checkNewName(msg, joinWords(words));
  if (!name) {
    return;
  }
  const drawing = drawings[0];
  const pageId = drawing.get('_pageid');
  const page = getObj('page', pageId);
  const [ring] = pathToRings(drawingProps(drawing), {
    width: page?.get('width'),
    height: page?.get('height'),
  });
  const corners = ring ? simplifyPoints(ring) : [];
  // A closed outline repeats its first corner at the end.
  const last = corners.at(-1);
  if (
    last &&
    corners.length > 1 &&
    Math.hypot(last[0] - corners[0][0], last[1] - corners[0][1]) < 1
  ) {
    corners.pop();
  }
  if (corners.length < 3) {
    fail(msg.playerid, 'areaTooSmall');
    return;
  }
  createRoute(msg, {
    name,
    kind: ROUTE_KIND_AREA,
    mode: 'loop',
    pageId,
    points: corners.map(([x, y]) => ({ x, y })),
  });
}

/**
 * Sets or clears a route's fixed start. Setting it uses the one selected token.
 *
 * @param {object} msg Chat message.
 * @param {object} route Route record.
 * @param {string} value 'clear', or anything else to set the start.
 * @returns {boolean} True when the route changed.
 */
function setRouteStart(msg, route, value) {
  if (value.toLowerCase() === 'clear') {
    updateRoute(route.id, { start: null });
    return true;
  }
  const tokens = readSelection(msg).tokens;
  if (tokens.length !== 1) {
    fail(msg.playerid, 'selectOneToken');
    return false;
  }
  const [token] = tokens;
  updateRoute(route.id, {
    start: {
      pageId: token.get('_pageid'),
      left: token.get('left'),
      top: token.get('top'),
      rotation: token.get('rotation'),
    },
  });
  return true;
}

/**
 * Sets one route option from its text value. Random Start also takes 'toggle'.
 *
 * @param {object} msg Chat message.
 * @param {object} route Route record.
 * @param {string} key Route option key.
 * @param {string} option Option as typed, for the error message.
 * @param {string} value Value as typed.
 * @returns {boolean} True when the route changed.
 */
function setRouteValue(msg, route, key, option, value) {
  const raw =
    key === 'randomStart' && value.toLowerCase() === 'toggle' ? !route.randomStart : value;
  const result = validateRouteOption(key, raw);
  if (!result.valid) {
    fail(msg.playerid, 'badRouteValue', { option: tr(ROUTE_OPTION_LABELS[key] || option), value });
    return false;
  }
  updateRoute(route.id, { [key]: result.value });
  return true;
}

// Labels of the route options, as the route card shows them.
const ROUTE_OPTION_LABELS = {
  mode: 'route.mode',
  interval: 'route.interval',
  maxTokens: 'route.maxTokens',
  randomStart: 'route.randomStart',
  walls: 'route.walls',
};

/**
 * `route <route> <option> <value>`: change a route option.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandRouteOption(msg, words) {
  if (words.length < 3) {
    fail(msg.playerid, 'usageRoute');
    return;
  }
  const route = requireRoute(msg, joinWords(words.slice(0, -2)));
  if (!route) {
    return;
  }
  const option = words.at(-2).text.toLowerCase();
  const value = words.at(-1).text;
  const aliases = {
    mode: 'mode',
    interval: 'interval',
    max: 'maxTokens',
    maxtokens: 'maxTokens',
    random: 'randomStart',
    randomstart: 'randomStart',
    walls: 'walls',
    start: 'start',
  };
  if (!Object.hasOwn(aliases, option)) {
    fail(msg.playerid, 'unknownRouteOption', { option });
    return;
  }
  const key = aliases[option];

  const changed =
    key === 'start'
      ? setRouteStart(msg, route, value)
      : setRouteValue(msg, route, key, option, value);
  if (!changed) {
    return;
  }
  clearTrackCache();
  showRoute(msg.playerid, findRoute(`#${route.id}`));
}

/**
 * `rename <route> <new name>`.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandRename(msg, words) {
  const names = splitTwoNames(words);
  if (!names) {
    fail(msg.playerid, 'usageRename');
    return;
  }
  const route = requireRoute(msg, names[0]);
  const name = route && checkNewName(msg, names[1], route.id);
  if (route && name) {
    updateRoute(route.id, { name });
    done(msg.playerid, 'routeRenamed', { from: route.name, to: name });
  }
}

/**
 * `copy <route> <new name>`.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandCopy(msg, words) {
  const names = splitTwoNames(words);
  if (!names) {
    fail(msg.playerid, 'usageCopy');
    return;
  }
  const route = requireRoute(msg, names[0]);
  const name = route && checkNewName(msg, names[1]);
  if (route && name) {
    createRoute(msg, { ...JSON.parse(JSON.stringify(exportRecord(route))), name });
  }
}

/**
 * `remove <route> [confirm]`: delete a route, asking first.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandRemove(msg, words) {
  if (splitIds(words).ids) {
    // `remove --ids` takes tokens off their routes; it never removes a route.
    commandStop(msg, words);
    return;
  }
  const confirmed = words.at(-1)?.text.toLowerCase() === 'confirm';
  const route = requireRoute(msg, joinWords(confirmed ? words.slice(0, -1) : words));
  if (!route) {
    return;
  }
  if (!confirmed) {
    whisper(msg.playerid, SCRIPT_NAME, [
      `<div>${escapeHtml(tr('messages.confirmRemove', { name: route.name, count: tokensOnRoute(route.id).length }))}</div>`,
      buildButtonGrid([primaryButton(tr('buttons.confirm'), cmd(`remove #${route.id} confirm`))]),
    ]);
    return;
  }
  const stopped = deleteRoute(route.id);
  done(msg.playerid, 'routeRemoved', { name: route.name, count: stopped.length });
}

/**
 * `examples`: add v4's example routes that are missing.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
function commandExamples(msg) {
  let added = 0;
  for (const example of EXAMPLE_ROUTES) {
    const name = tr(`examples.${example.key}`);
    // One added in English, or in another language before, counts as there
    const known = [
      example.name,
      ...SUPPORTED_LOCALES.map((code) => t(`examples.${example.key}`, code)),
    ];
    if (!known.some((n) => findRoute(n))) {
      const fields = { name, kind: ROUTE_KIND_CODE, code: example.code };
      if (addRoute({ mode: defaultMode(fields), ...fields })) {
        added++;
      }
    }
  }
  done(msg.playerid, 'examplesAdded', { count: added });
  showMainMenu(msg.playerid);
}

/**
 * Builds the portable form of a route for export.
 *
 * @param {object} route Route record.
 * @returns {object} Export record.
 */
function exportRecord(route) {
  const fields = { ...route };
  delete fields.id;
  return fields;
}

/**
 * `export [<route>]`: whisper routes as JSON for `import`.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandExport(msg, words) {
  let routes = listRoutes();
  if (words.length > 0) {
    const route = requireRoute(msg, joinWords(words));
    if (!route) {
      return;
    }
    routes = [route];
  }
  const json = JSON.stringify(routes.map(exportRecord));
  whisper(msg.playerid, tr('titles.export'), [
    `<div style="font-size:0.85em">${escapeHtml(tr('messages.exportHint', { command: COMMAND + ' import' }))}</div>`,
    `<div style="font-family:monospace;word-break:break-all;font-size:0.8em${isRtl(lang()) ? ';direction:ltr;text-align:left;unicode-bidi:embed' : ''}">${escapeHtml(json)}</div>`,
  ]);
}

/**
 * `import <json>`: add routes from `export` (or v4 `exportpaths`) output.
 *
 * @param {object} msg Chat message.
 * @param {string} raw JSON text.
 * @returns {void}
 */
function commandImport(msg, raw) {
  let data;
  try {
    // Roll20 escapes quotes in chat; undo that before parsing.
    data = JSON.parse(
      toText(raw).replaceAll('&quot;', '"').replaceAll('&#34;', '"').replaceAll('&amp;', '&')
    );
  } catch {
    fail(msg.playerid, 'badJson');
    return;
  }
  if (!Array.isArray(data)) {
    fail(msg.playerid, 'badJson');
    return;
  }
  let added = 0;
  let skipped = 0;
  for (const item of data) {
    if (!item || typeof item !== 'object' || findRoute(cleanName(item.name))) {
      skipped++;
      continue;
    }
    let fields = item;
    if (typeof item.path === 'string' && !item.kind) {
      // v4 exportpaths format.
      fields = {
        name: item.name,
        kind: ROUTE_KIND_CODE,
        code: item.path,
        mode: legacyRouteMode(item.runOnce, item.isCycle),
        interval: item.intervalOverride,
        maxTokens: item.maxTokens,
        randomStart: item.randomStart === true,
      };
    }
    if (addRoute(fields)) {
      added++;
    } else {
      skipped++;
    }
  }
  done(msg.playerid, 'imported', { added, skipped });
}

// ---------------------------------------------------------------------------
// Token commands
// ---------------------------------------------------------------------------

/**
 * `start <route>`: put the selected tokens on a route.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandStart(msg, words) {
  const { ids, words: rest } = splitIds(words);
  const tokens = requireTokens(msg, ids);
  const route = tokens && requireRoute(msg, joinWords(rest));
  if (!tokens || !route) {
    return;
  }
  const started = [];
  const failures = {};
  let offPage = 0;
  for (const token of tokens) {
    const result = startPatrol(token, route);
    if (result.ok) {
      started.push(token);
      offPage = Math.max(offPage, result.offPage);
    } else {
      failures[result.reason] ||= [];
      failures[result.reason].push(token);
    }
  }
  if (started.length > 0) {
    done(msg.playerid, 'started', { name: route.name, tokens: namesOf(started) });
  }
  if (offPage > 0) {
    whisperWarning(msg.playerid, tr('warnings.offPage', { count: offPage }));
  }
  for (const [reason, failed] of Object.entries(failures)) {
    fail(msg.playerid, reason, { tokens: namesOf(failed), name: route.name, max: route.maxTokens });
  }
}

/**
 * Returns the tokens a stop or reset applies to: the tokens given with
 * `--ids`, a route's tokens, every patrolling token for `all`, or the selection.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments, without the `--ids` list.
 * @param {string[]|null} ids Token IDs from `--ids`, or null.
 * @returns {string[]|null} Token IDs, or null after an error.
 */
function targetTokenIds(msg, words, ids) {
  if (ids) {
    const tokens = requireTokens(msg, ids);
    return tokens ? tokens.map((tok) => tok.id) : null;
  }
  const text = joinWords(words);
  if (text.toLowerCase() === 'all') {
    return Object.keys(getPatrols());
  }
  if (text) {
    const route = requireRoute(msg, text);
    return route ? tokensOnRoute(route.id) : null;
  }
  const tokens = requireTokens(msg);
  return tokens ? tokens.map((tok) => tok.id) : null;
}

/**
 * `stop [<route>|all]`: take tokens off their routes and stop selected
 * tokens following.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandStop(msg, words) {
  const { ids: given, words: rest } = splitIds(words);
  const ids = targetTokenIds(msg, rest, given);
  if (!ids) {
    return;
  }
  let count = 0;
  for (const id of ids) {
    const stopped = stopPatrol(id);
    const unfollowed = (given !== null || rest.length === 0) && unfollow(id);
    if (stopped || unfollowed) {
      count++;
    }
  }
  done(msg.playerid, 'stopped', { count });
}

/**
 * `reset [<route>|all]`: return tokens to where they started and stop them.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandReset(msg, words) {
  const { ids: given, words: rest } = splitIds(words);
  const ids = targetTokenIds(msg, rest, given);
  if (!ids) {
    return;
  }
  const count = ids.filter((id) => resetPatrol(id)).length;
  done(msg.playerid, 'reset', { count });
}

/**
 * `lock` / `unlock [--ids <ids>]`.
 *
 * @param {object} msg Chat message.
 * @param {boolean} lock True to lock.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandLock(msg, lock, words) {
  const tokens = requireTokens(msg, splitIds(words).ids);
  if (!tokens) {
    return;
  }
  const changed = tokens.filter((tok) => {
    if (lock) {
      lockToken(tok);
      return true;
    }
    return unlockToken(tok);
  });
  done(msg.playerid, lock ? 'locked' : 'unlocked', {
    tokens: changed.length ? namesOf(changed) : tr('values.none'),
    mode: tr(`values.lockMode.${getConfig().lockMode}`),
  });
}

/**
 * `leader`: remember the selected token as the leader for `follow`.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
function commandLeader(msg) {
  const tokens = requireTokens(msg);
  if (!tokens) {
    return;
  }
  if (tokens.length !== 1) {
    fail(msg.playerid, 'selectOneToken');
    return;
  }
  getState().leaders[msg.playerid] = tokens[0].id;
  done(msg.playerid, 'leaderSet', { token: tokenLabel(tokens[0]) });
}

/**
 * `follow [<leader>]`: make the selected tokens follow a leader, given by
 * name or ID, or the one set with `leader`. `follow <followerId> <leaderId>`
 * (the v4 form) also works.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandFollow(msg, words) {
  let followers = readSelection(msg).tokens;
  let leader = null;
  if (words.length === 2 && getObj('graphic', words[0].text) && getObj('graphic', words[1].text)) {
    followers = [getObj('graphic', words[0].text)];
    leader = getObj('graphic', words[1].text);
  } else if (words.length > 0) {
    leader = findToken(msg, joinWords(words));
    if (!leader) {
      fail(msg.playerid, 'leaderNotFound', { name: joinWords(words) });
      return;
    }
  } else {
    leader = getObj('graphic', getState().leaders[msg.playerid] || '');
    if (!leader) {
      fail(msg.playerid, 'noLeader');
      return;
    }
  }
  followers = followers.filter((tok) => tok.id !== leader.id);
  if (followers.length === 0) {
    fail(msg.playerid, 'noTokens');
    return;
  }
  const { started, skipped } = followLeader(followers, leader);
  if (started.length > 0) {
    done(msg.playerid, 'following', {
      tokens: namesOf(started),
      leader: tokenLabel(leader),
      mode: tr(`values.followMode.${getConfig().followMode}`),
    });
  }
  if (skipped.length > 0) {
    fail(msg.playerid, 'followLoop', { tokens: namesOf(skipped) });
  }
}

/**
 * `unfollow`: stop the selected tokens following.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
function commandUnfollow(msg) {
  const tokens = requireTokens(msg);
  if (tokens) {
    const count = tokens.filter((tok) => unfollow(tok.id)).length;
    done(msg.playerid, 'unfollowed', { count });
  }
}

// ---------------------------------------------------------------------------
// Recording
// ---------------------------------------------------------------------------

/**
 * Shows every recording, or says there are none.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
function showRecordings(msg) {
  const recordings = Object.values(getRecordings());
  if (recordings.length === 0) {
    done(msg.playerid, 'noRecordings');
  }
  for (const rec of recordings) {
    showRecording(msg.playerid, rec);
  }
}

/**
 * Reads an operation on an existing recording: the last word (or the one
 * before a number) is a direction or operation, and the rest names the
 * recording.
 *
 * @param {object[]} words Arguments.
 * @returns {{recording: object, op: string, amount: number|null}|null} The
 *          operation, or null when the words do not name one.
 */
function parseRecordingOp(words) {
  let opIndex = words.length - 1;
  let amount = null;
  if (words.length >= 3 && parseStrictInt(words.at(-1).text) !== null) {
    opIndex = words.length - 2;
    amount = parseStrictInt(words.at(-1).text);
  }
  const op = words[opIndex]?.text.toUpperCase();
  const isOp = op && (DIRECTIONS[op] || RECORD_OPS.has(op.toLowerCase()));
  const recording =
    words.length >= 2 && isOp ? findRecording(joinWords(words.slice(0, opIndex))) : null;
  return recording ? { recording, op, amount } : null;
}

/**
 * Works out which token a new recording is for: a token ID before the name
 * (v4 `build`), or the one selected token.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {{token: object, nameWords: object[]}|null} Token and the words of
 *          the name, or null (after telling the GM) when no single token is selected.
 */
function recordingTarget(msg, words) {
  const byId = getObj('graphic', words[0].text);
  if (isToken(byId) && words.length > 1) {
    return { token: byId, nameWords: words.slice(1) };
  }
  const tokens = readSelection(msg).tokens;
  if (tokens.length !== 1) {
    fail(msg.playerid, 'selectOneToken');
    return null;
  }
  return { token: tokens[0], nameWords: words };
}

/**
 * Starts recording a new route.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments: an optional token ID, then the name.
 * @returns {void}
 */
function startRecording(msg, words) {
  const target = recordingTarget(msg, words);
  if (!target) {
    return;
  }
  const { token, nameWords } = target;
  const name = checkNewName(msg, joinWords(nameWords));
  if (!name) {
    return;
  }
  if (getRecordingForToken(token.id)) {
    fail(msg.playerid, 'alreadyRecording', { token: tokenLabel(token) });
    return;
  }
  stopPatrol(token.id);
  unfollow(token.id);
  const created = addRecording(name, token.id, token.get('_pageid'), [
    Number(token.get('left')) || 0,
    Number(token.get('top')) || 0,
  ]);
  showRecording(msg.playerid, created);
}

/**
 * `record …`: start a recording, or work on one.
 *
 *   record <name>                start recording the selected token
 *   record <tokenId> <name>      start recording a token (v4 `build`)
 *   record <ref> <dir> [cells]   move the token and record it
 *   record <ref> W | S           record a wait or a stealth toggle
 *   record <ref> undo|save|cancel
 *   record status                list recordings
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandRecord(msg, words) {
  if (words.length === 0 || (words.length === 1 && words[0].text.toLowerCase() === 'status')) {
    showRecordings(msg);
    return;
  }

  const operation = parseRecordingOp(words);
  if (operation) {
    runRecordOp(msg, operation.recording, operation.op, operation.amount);
    return;
  }

  const onlyRecording = words.length === 1 ? findRecording(words[0].text) : null;
  if (onlyRecording) {
    showRecording(msg.playerid, onlyRecording);
    return;
  }

  startRecording(msg, words);
}

/**
 * Runs one recording operation.
 *
 * @param {object} msg Chat message.
 * @param {object} recording Recording record.
 * @param {string} op Upper-case direction or operation.
 * @param {number|null} amount Cells to move.
 * @returns {void}
 */
function runRecordOp(msg, recording, op, amount) {
  const token = getObj('graphic', recording.tokenId);
  const recordings = getRecordings();
  if (op === 'CANCEL') {
    delete recordings[recording.id];
    done(msg.playerid, 'recordingCancelled', { name: recording.name });
    return;
  }
  if (!token) {
    delete recordings[recording.id];
    fail(msg.playerid, 'recordingTokenGone', { name: recording.name });
    return;
  }
  if (op === 'SAVE') {
    saveRecording(msg, recording);
    return;
  }
  if (op === 'UNDO') {
    recordUndo(recording, token);
  } else if (op === 'W') {
    recording.entries.push({ wait: 1 });
  } else if (op === 'S') {
    toggleStealth(token);
    recording.entries.push({ stealth: true });
  } else {
    const cells = Math.min(Math.max(amount ?? getConfig().buttonStep, 1), 20);
    recordStep(recording, token, op, cells);
  }
  showRecording(msg.playerid, recording);
}

/**
 * Saves a recording as a route.
 *
 * @param {object} msg Chat message.
 * @param {object} recording Recording record.
 * @returns {void}
 */
function saveRecording(msg, recording) {
  const ctx = getPageContext(recording.pageId);
  const result = ctx ? recordingToRoute(recording.entries, ctx.grid) : null;
  if (!result) {
    fail(msg.playerid, 'recordingEmpty');
    return;
  }
  const name = checkNewName(msg, recording.name);
  if (!name) {
    return;
  }
  const fields =
    result.kind === 'code'
      ? { name, kind: ROUTE_KIND_CODE, code: result.code }
      : { name, kind: ROUTE_KIND_WAYPOINTS, anchor: ANCHOR_TOKEN, points: result.points };
  if (createRoute(msg, fields)) {
    delete getRecordings()[recording.id];
  }
}

// ---------------------------------------------------------------------------
// Settings, status and tools
// ---------------------------------------------------------------------------

/**
 * `set [<setting> <value>]`.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandSet(msg, words) {
  if (words.length === 0) {
    showSettings(msg.playerid);
    return;
  }
  const key = Object.keys(DEFAULT_CONFIG).find(
    (k) => k.toLowerCase() === words[0].text.toLowerCase()
  );
  if (!key) {
    fail(msg.playerid, 'unknownSetting', { key: words[0].text });
    return;
  }
  if (words.length === 1) {
    if (key === 'language') {
      done(msg.playerid, 'languages', { list: SUPPORTED_LOCALES.join(', ') });
    } else {
      showSettings(msg.playerid);
    }
    return;
  }
  const raw = joinWords(words.slice(1));
  const result = setConfigValue(key, raw);
  if (!result.valid) {
    fail(msg.playerid, 'badSettingValue', { key: tr(`settings.${key}.label`), value: raw });
    return;
  }
  clearTrackCache();
  if (key === 'language') {
    installHandouts();
  }
  done(msg.playerid, 'settingChanged', {
    setting: tr(`settings.${key}.label`),
    value: formatValue(key, result.value),
  });
}

/**
 * `combat [on|off]`: switch combat on or off by hand.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandCombat(msg, words) {
  const value = words[0]?.text.toLowerCase();
  const combat = getState().combat;
  if (value === 'on' || value === 'off') {
    combat.manual = value === 'on';
  } else {
    combat.manual = !combat.manual;
  }
  if (getConfig().combatDetection === 'tracker') {
    whisperWarning(msg.playerid, tr('warnings.combatTrackerOnly'));
  }
  done(msg.playerid, combat.manual ? 'combatOn' : 'combatOff');
}

/**
 * `list [routes|tokens]`.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandList(msg, words) {
  const what = words[0]?.text.toLowerCase();
  if (what !== 'tokens') {
    const rows = listRoutes().map((route) =>
      buildRow(route.name, `<code>${escapeHtml(describeRoute(route))}</code>`)
    );
    whisper(msg.playerid, tr('titles.routes'), rows.length ? rows : tr('menu.noRoutes'));
    return;
  }
  const filter = words.length > 1 ? findRoute(joinWords(words.slice(1))) : null;
  const s = getState();
  const rows = [];
  for (const [tokenId, patrol] of Object.entries(s.patrols)) {
    if (filter && patrol.routeId !== filter.id) {
      continue;
    }
    rows.push(
      buildRow(
        tokenLabel(getObj('graphic', tokenId), tokenId),
        escapeHtml(s.routes[patrol.routeId]?.name || '?')
      )
    );
  }
  for (const [tokenId, follow] of Object.entries(s.follows)) {
    rows.push(
      buildRow(
        tokenLabel(getObj('graphic', tokenId), tokenId),
        escapeHtml(
          tr('values.following', {
            leader: tokenLabel(getObj('graphic', follow.leaderId), follow.leaderId),
          })
        )
      )
    );
  }
  for (const tokenId of Object.keys(s.locks)) {
    rows.push(
      buildRow(tokenLabel(getObj('graphic', tokenId), tokenId), escapeHtml(tr('values.locked')))
    );
  }
  whisper(msg.playerid, tr('titles.tokens'), rows.length ? rows : escapeHtml(tr('values.none')));
}

/**
 * `status`: what the Mod is doing and how it sees the current page's grid.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
function commandStatus(msg) {
  const s = getState();
  const pageId = getPlayerPageId(msg.playerid);
  const ctx = getPageContext(pageId);
  const lines = [
    buildRow(tr('status.routes'), String(Object.keys(s.routes).length)),
    buildRow(tr('status.patrols'), String(Object.keys(s.patrols).length)),
    buildRow(tr('status.followers'), String(Object.keys(getFollows()).length)),
    buildRow(tr('status.locked'), String(Object.keys(getLocks()).length)),
    buildRow(tr('status.recordings'), String(Object.keys(s.recordings).length)),
    buildRow(tr('status.paused'), escapeHtml(tr(s.paused ? 'values.on' : 'values.off'))),
    buildRow(tr('status.combat'), escapeHtml(tr(isCombatActive() ? 'values.on' : 'values.off'))),
    buildRow(
      tr('settings.interval.label'),
      escapeHtml(formatValue('interval', getConfig().interval))
    ),
  ];
  if (ctx) {
    const grid = ctx.grid;
    const cell = cellSizeText(grid);
    lines.push(
      buildDivider(),
      buildRow(tr('status.page'), escapeHtml(toText(ctx.page.get('name')))),
      buildRow(
        tr('status.grid'),
        escapeHtml(
          tr(`values.grid.${grid.kind}`) + (grid.snap ? '' : ` (${tr('values.gridless')})`)
        )
      ),
      buildRow(tr('status.cell'), keepLtr(escapeHtml(`${cell} px`), lang())),
      buildRow(
        tr('status.calibration'),
        escapeHtml(getCalibration(pageId) ? tr('values.on') : tr('values.off'))
      )
    );
  }
  whisper(msg.playerid, tr('titles.status'), lines);
}

/**
 * `calibrate` / `calibrate reset`: line the grid up with tokens snapped to
 * cell centres on the current page.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandCalibrate(msg, words) {
  const { tokens } = readSelection(msg);
  const pageId = tokens[0]?.get('_pageid') || getPlayerPageId(msg.playerid);
  const page = getObj('page', pageId);
  if (!page) {
    fail(msg.playerid, 'noPage');
    return;
  }
  if (words[0]?.text.toLowerCase() === 'reset') {
    setCalibration(pageId, null);
    clearTrackCache();
    done(msg.playerid, 'calibrationCleared');
    return;
  }
  if (tokens.length === 0) {
    fail(msg.playerid, 'calibrateNeedsTokens');
    return;
  }
  const points = tokens.slice(0, 2).map((tok) => [Number(tok.get('left')), Number(tok.get('top'))]);
  const calibration = calibrateGrid(pageGridOptions(page), points);
  if (!calibration) {
    fail(msg.playerid, 'calibrateFailed');
    return;
  }
  setCalibration(pageId, calibration);
  clearTrackCache();
  done(msg.playerid, 'calibrated', { scale: calibration.scale.toFixed(3) });
}

/**
 * `pause` / `resume`: stop or restart every patrol at once.
 *
 * @param {object} msg Chat message.
 * @param {boolean} paused True to pause.
 * @returns {void}
 */
function commandPause(msg, paused) {
  getState().paused = paused;
  done(msg.playerid, paused ? 'paused' : 'resumed');
}

// ---------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------

/**
 * `show <route>`: show a route's card.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Arguments.
 * @returns {void}
 */
function commandShow(msg, words) {
  const route = requireRoute(msg, joinWords(words));
  if (route) {
    showRoute(msg.playerid, route);
  }
}

/**
 * `journal`: rebuild the Help and Command Deck handouts.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
function commandJournal(msg) {
  installHandouts();
  done(msg.playerid, 'journalRebuilt', { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME });
}

// Handlers for each subcommand, taking the chat message, the arguments and
// the raw text after the subcommand (for import).
const SUBCOMMANDS = {
  menu: (msg) => showMainMenu(msg.playerid),
  help: (msg) => showHelp(msg.playerid),
  start: commandStart,
  stop: commandStop,
  reset: commandReset,
  pause: (msg) => commandPause(msg, true),
  resume: (msg) => commandPause(msg, false),
  lock: (msg, args) => commandLock(msg, true, args),
  unlock: (msg, args) => commandLock(msg, false, args),
  leader: (msg) => commandLeader(msg),
  follow: commandFollow,
  unfollow: (msg) => commandUnfollow(msg),
  add: commandAdd,
  edit: commandEdit,
  draw: commandDraw,
  bounce: commandBounce,
  record: commandRecord,
  route: commandRouteOption,
  show: commandShow,
  rename: commandRename,
  copy: commandCopy,
  remove: commandRemove,
  list: commandList,
  examples: (msg) => commandExamples(msg),
  export: commandExport,
  import: (msg, args, rawRest) => commandImport(msg, rawRest),
  combat: commandCombat,
  set: commandSet,
  calibrate: commandCalibrate,
  status: (msg) => commandStatus(msg),
  journal: commandJournal,
  unitpx: (msg) => whisperWarning(msg.playerid, tr('warnings.unitPx')),
};

/**
 * Runs a command.
 *
 * @param {object} msg Chat message.
 * @param {object[]} words Words after the prefix.
 * @param {string} rawRest Raw text after the subcommand (for import).
 * @returns {void}
 */
function routeCommand(msg, words, rawRest) {
  const [first, ...args] = words;
  const sub = first ? first.text.toLowerCase() : 'menu';
  if (!Object.hasOwn(SUBCOMMANDS, sub)) {
    fail(msg.playerid, 'unknownCommand', { command: first.text });
    return;
  }
  SUBCOMMANDS[sub](msg, args, rawRest);
}

/**
 * Handles a chat message, routing TokenController commands.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function handleInput(msg) {
  if (msg.type !== 'api') {
    return;
  }
  const content = toText(msg.content);
  const prefix = content.split(/\s+/)[0].toLowerCase();
  const legacy = LEGACY_PREFIXES.includes(prefix);
  if (prefix !== COMMAND && !legacy) {
    return;
  }
  // Commands sent by other Mods (ScriptCards, macros run by the API) come from
  // the player "API". Replies to them go to the GM.
  if (msg.playerid !== API_PLAYER_ID && !playerIsGM(msg.playerid)) {
    fail(msg.playerid, 'gmOnly');
    return;
  }
  try {
    const afterPrefix = content.slice(prefix.length);
    let words = tokenize(afterPrefix);
    if (legacy) {
      words = translateLegacy(words).words;
    }
    // Text after the subcommand, untouched, for JSON imports.
    const rawRest = afterPrefix.trim().replace(/^\S+\s*/, '');
    routeCommand(msg, words, rawRest);
  } catch (err) {
    log(`${SCRIPT_NAME} ERROR handling "${content}": ${err?.message || err}`);
    if (err?.stack) {
      log(err.stack);
    }
    fail(msg.playerid, 'internal');
  }
}
