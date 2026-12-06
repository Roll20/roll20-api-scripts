// Blood and Honor: start-up, event wiring and the public BloodAndHonor object.

import { buildButton, buildDivider, buildSecondaryButton, whisper } from './chat.js';
import { handleChat } from './commands.js';
import { COMMAND, SCRIPT_LAST_UPDATED, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import {
  clearBlood,
  countBlood,
  forgetDecal,
  forgetPage,
  scheduleResurface,
  startLifetimeTimer,
} from './decals.js';
import { hpBar, previousHp } from './hp.js';
import { t } from './i18n.js';
import { listenToDeathTracker, observeOtherMods } from './integration.js';
import { helpHandoutLink, installHandouts } from './journals.js';
import { applyGlobalConfig, getLang, getSettings, getState, initialiseState } from './state.js';
import {
  forgetToken,
  isEnabled,
  judgeHp,
  judgeMove,
  onDeathTrackerStatus,
  poolAt,
  spatterAt,
  trailAlong,
} from './triggers.js';
import { escapeHtml, isRecord, isToken, parseColour, toNumber, toText } from './utils.js';
import { handleApiCommand, handleAttributeChange } from './watch.js';

let started = false;
// Problems with calls from other Mods are logged once each.
const logged = new Set();

/**
 * Wraps an event handler so one failure is logged instead of stopping the sandbox.
 *
 * @param {string} label Where the failure happened.
 * @param {Function} fn Handler.
 * @returns {Function} Wrapped handler.
 */
function guarded(label, fn) {
  return (...args) => {
    try {
      return fn(...args);
    } catch (e) {
      log(`BloodAndHonor: ${label} failed: ${e?.stack || e}`);
      return undefined;
    }
  };
}

/**
 * Handles a token change, from Roll20 or from a Mod that reports its own
 * changes: judges the hit points when the bar changed, and the move when the
 * token moved.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} prev Previous attributes.
 * @returns {void}
 */
function handleTokenChange(token, prev) {
  if (!isToken(token) || !isRecord(prev)) {
    return;
  }
  const bar = hpBar();
  const key = `bar${bar}_value`;
  if (key in prev && token.get(key) !== prev[key]) {
    judgeHp(token, previousHp(prev, bar));
  }
  const moved =
    ('left' in prev && token.get('left') !== prev.left) ||
    ('top' in prev && token.get('top') !== prev.top);
  if (moved) {
    judgeMove(token, prev);
  }
}

/**
 * Logs a problem with a call from another Mod, once.
 *
 * @param {string} what What was wrong.
 * @returns {void}
 */
function logOnce(what) {
  if (!logged.has(what)) {
    logged.add(what);
    log(`BloodAndHonor: ${what}`);
  }
}

/**
 * Finds the token a public function was given.
 *
 * @param {object|string} token Roll20 graphic or its ID.
 * @param {string} fn Name of the function, for the log.
 * @returns {object|null} The token.
 */
function tokenArg(token, fn) {
  const obj = typeof token === 'string' ? getObj('graphic', token) : token;
  if (!isToken(obj)) {
    logOnce(`${fn}() needs a token or a token ID.`);
    return null;
  }
  return obj;
}

/**
 * Reads the colour option a public function was given.
 *
 * @param {*} options Options object.
 * @returns {string|undefined} Colour, or undefined for the token's own.
 */
function colourArg(options) {
  return (isRecord(options) && parseColour(options.colour ?? options.color)) || undefined;
}

/**
 * The public BloodAndHonor object. No function throws: a bad argument gives
 * null, an empty list or 0, and one line in the log.
 */
const api = {
  version: SCRIPT_VERSION,
  /**
   * Lays a spatter at a token now.
   *
   * @param {object|string} token Roll20 graphic or its ID.
   * @param {{size?: number, colour?: string}} [options] Size as a percentage of the token's width, and colour.
   * @returns {object|null} The graphic made.
   */
  spatter: guarded('spatter()', (token, options) => {
    const obj = tokenArg(token, 'spatter');
    if (!obj) {
      return null;
    }
    const size = toNumber(isRecord(options) ? options.size : null);
    const made = spatterAt(obj, {
      size: size !== null && size > 0 ? Math.min(size, 300) : 100,
      colour: colourArg(options),
    });
    return made[0] || null;
  }),
  /**
   * Lays a pool under a token now.
   *
   * @param {object|string} token Roll20 graphic or its ID.
   * @param {{colour?: string}} [options] Colour.
   * @returns {object|null} The graphic made.
   */
  pool: guarded('pool()', (token, options) => {
    const obj = tokenArg(token, 'pool');
    return obj ? poolAt(obj, { colour: colourArg(options) }) : null;
  }),
  /**
   * Lays a trail along points (the token's last move when left out).
   *
   * @param {object|string} token Roll20 graphic or its ID.
   * @param {{x: number, y: number}[]} [points] The path, in pixels.
   * @returns {object[]} The graphics made.
   */
  trail: guarded('trail()', (token, points) => {
    const obj = tokenArg(token, 'trail');
    return obj ? trailAlong(obj, points) : [];
  }),
  /**
   * Judges a token after another Mod changed its hit points.
   *
   * @param {object|string} token Roll20 graphic or its ID.
   * @param {number} [previousHp] Hit points before; the value last seen when left out.
   * @returns {object[]} The graphics made.
   */
  check: guarded('check()', (token, before) => {
    const obj = tokenArg(token, 'check');
    if (!obj) {
      return [];
    }
    const prev = toNumber(before);
    return judgeHp(obj, prev === null ? undefined : prev);
  }),
  /**
   * Removes blood.
   *
   * @param {{pageId?: string, all?: boolean, tokenId?: string, sweep?: boolean}} [options] What to clear.
   * @returns {number} How many graphics are being removed.
   */
  clear: guarded('clear()', (options) => {
    if (!isRecord(options) || !(options.all === true || options.pageId || options.tokenId)) {
      logOnce('clear() needs {pageId}, {tokenId} or {all: true}.');
      return 0;
    }
    return clearBlood({
      pageId: toText(options.pageId) || undefined,
      tokenId: toText(options.tokenId) || undefined,
      all: options.all === true,
      sweep: options.sweep === true,
    });
  }),
  /**
   * Counts the blood recorded on a page.
   *
   * @param {string} pageId Page ID.
   * @returns {number} Count.
   */
  count: guarded('count()', (pageId) => countBlood(toText(pageId))),
  /**
   * Says whether blood is on, for the game or for one page.
   *
   * @param {string} [pageId] Page ID.
   * @returns {boolean} True when blood is laid.
   */
  isEnabled: guarded('isEnabled()', (pageId) => isEnabled(toText(pageId) || undefined)),
};

// A failed call gives the function's "nothing" value, not undefined.
const EMPTY = {
  spatter: null,
  pool: null,
  trail: [],
  check: [],
  clear: 0,
  count: 0,
  isEnabled: false,
};
for (const [name, empty] of Object.entries(EMPTY)) {
  const fn = api[name];
  api[name] = (...args) => fn(...args) ?? empty;
}

/**
 * Whispers the start-up card to the GM when the Start-up message setting is
 * on: the version, and buttons for the menu, the settings and the Help
 * handout. A new install also gets a line saying what the Mod does. With the
 * setting off nothing is sent.
 *
 * @param {boolean} fresh True the first time the Mod runs in a game.
 * @returns {void}
 */
function showStartup(fresh) {
  if (!getSettings().startupMessage) {
    return;
  }
  const lang = getLang();
  const help = helpHandoutLink();
  whisper(null, t('titles.ready', lang), [
    `<div>${escapeHtml(t('messages.startupVersion', lang, { version: SCRIPT_VERSION }))}</div>`,
    fresh ? `<div>${t('messages.readyHint', lang, { command: COMMAND })}</div>` : '',
    buildDivider(),
    buildButton(t('buttons.menu', lang), COMMAND),
    buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} config`),
    help ? buildSecondaryButton(t('buttons.helpHandout', lang), help) : '',
  ]);
}

/**
 * Starts Blood and Honor once Roll20 is ready.
 *
 * @returns {void}
 */
function start() {
  if (started) {
    return;
  }
  started = true;
  const { fresh } = initialiseState();
  applyGlobalConfig();
  const lang = getLang();
  on('chat:message', guarded('chat:message', handleChat));
  on('chat:message', guarded('watch', handleApiCommand));
  on('change:graphic', guarded('change:graphic', handleTokenChange));
  on(
    'destroy:graphic',
    guarded('destroy:graphic', (graphic) => {
      forgetDecal(graphic);
      forgetToken(graphic.id);
      // A rule kept against a token with no character goes with the token.
      delete getState().rules[graphic.id];
    })
  );
  on('change:attribute', guarded('change:attribute', handleAttributeChange));
  on(
    'change:page',
    guarded('change:page', (page, prev) => {
      if (isRecord(prev) && page.get('_zorder') !== prev._zorder) {
        scheduleResurface(page.id);
      }
    })
  );
  on(
    'destroy:page',
    guarded('destroy:page', (page) => forgetPage(page.id))
  );
  observeOtherMods(guarded('token change observer', handleTokenChange));
  listenToDeathTracker(guarded('DeathTracker status', onDeathTrackerStatus));
  startLifetimeTimer();
  installHandouts();

  let sandbox = '';
  try {
    sandbox = toText(Campaign().sandboxVersion);
  } catch {
    sandbox = '';
  }
  log(
    `-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=- ${sandbox ? `Mod Script Sandbox v${sandbox}` : ''}`
  );
  showStartup(fresh);
}

on('ready', start);

globalThis.BloodAndHonor = api;
