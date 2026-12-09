// It's a Trap!: start-up, event wiring and the public objects. Trap themes
// written for 3.x extend TrapTheme or D20TrapTheme and call ItsATrap, so every
// name 3.x published is published again.

import { activate, resumePending } from './activation.js';
import { useChosenTheme } from './builtins.js';
import { Chat } from './announce.js';
import { whisper, whisperWarning } from './chat.js';
import { handleChat } from './commands.js';
import { lockPickFailed } from './companions.js';
import {
  COMMAND,
  LEGACY_COMMANDS,
  MACRO_NAME,
  OLD_MACRO_NAME,
  SCRIPT_LAST_UPDATED,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SOURCES,
} from './constants.js';
import { noticeTrap, resetDetection } from './detection.js';
import { checkDice } from './dice.js';
import { addListener } from './events.js';
import { filterInSight, searchDistance } from './geometry.js';
import { t } from './i18n.js';
import { installHandouts } from './journals.js';
import { showPending } from './menu.js';
import { getTrapCollisions, handleMove, noteAdded } from './movement.js';
import { rearm, recreate } from './rearm.js';
import { getTheme, registerTheme } from './registry.js';
import { revealTrap } from './reveal.js';
import {
  applyGlobalConfig,
  forgetTrap,
  getLang,
  getSettings,
  getState,
  initialiseState,
} from './state.js';
import { D20TrapTheme, D20TrapTheme4E, registerDefaultTheme, TrapTheme } from './themes.js';
import { TrapEffect } from './trapEffect.js';
import { showTrapMaker } from './trapmaker.js';
import { getTrapsOnPage, isTrap } from './traps.js';

let started = false;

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
      fn(...args);
    } catch (e) {
      log(`It's A Trap!: ${label} failed: ${e?.stack || e}`);
    }
  };
}

/**
 * Makes the TrapMaker macro for each GM, points old ones at the new command
 * and removes the 3.9 macro.
 *
 * @returns {boolean} True when the 3.9 macro was found.
 */
function installMacro() {
  const old = findObjs({ _type: 'macro', name: OLD_MACRO_NAME });
  for (const macro of old) {
    macro.remove();
  }
  const action = `${COMMAND} trapmaker`;
  const existing = findObjs({ _type: 'macro', name: MACRO_NAME });
  for (const macro of existing) {
    if (macro.get('action') === LEGACY_COMMANDS.showMenu) {
      macro.set('action', action);
    }
  }
  if (!existing.length) {
    for (const player of findObjs({ _type: 'player' })) {
      if (playerIsGM(player.id)) {
        createObj('macro', { _playerid: player.id, name: MACRO_NAME, action, visibleto: '' });
      }
    }
  }
  return old.length > 0;
}

/**
 * Lists the helper Mods It's a Trap! needs that are missing.
 *
 * @returns {string[]} Names.
 */
function missingDependencies() {
  const needed = [
    ['Token Collisions', 'TokenCollisions'],
    ['Path Math', 'PathMath'],
    ['Vector Math', 'VecMath'],
    ['HTML Builder', 'HtmlBuilder'],
  ];
  return needed
    .filter(([, name]) => typeof globalThis[name] === 'undefined')
    .map(([label]) => label);
}

/**
 * Starts It's a Trap! once Roll20 is ready.
 *
 * @returns {void}
 */
function start() {
  if (started) {
    return;
  }
  started = true;
  const { fresh, upgraded } = initialiseState();
  applyGlobalConfig();
  const lang = getLang();
  const hadOldMacro = installMacro();
  installHandouts();

  on('chat:message', guarded('chat:message', handleChat));
  on('change:graphic:lastmove', guarded('change:graphic:lastmove', handleMove));
  on('add:graphic', guarded('add:graphic', noteAdded));
  on(
    'change:graphic:layer',
    guarded('change:graphic:layer', (token) => {
      // A trap the GM puts back on the GM layer can be spotted again (3.x did the same).
      if (isTrap(token) && token.get('layer') === 'gmlayer') {
        resetDetection(token);
      }
    })
  );
  on(
    'destroy:graphic',
    guarded('destroy:graphic', (token) => {
      if (isTrap(token)) {
        resetDetection(token.id);
        forgetTrap(token.id, { keepDeleted: true });
      }
    })
  );

  const found = resumePending();
  log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);

  useChosenTheme(null);
  const missing = missingDependencies();
  if (missing.length) {
    whisperWarning(null, t('messages.missingDependencies', lang, { mods: missing.join(', ') }));
  }
  if (fresh || upgraded || hadOldMacro) {
    const lines = [t('messages.readyHint', lang, { macro: MACRO_NAME })];
    if (getSettings().theme === 'auto') {
      lines.push(t('messages.chooseTheme', lang));
    }
    if (upgraded) {
      lines.push(t('messages.upgraded', lang, { version: SCRIPT_VERSION }));
    }
    whisper(null, t('titles.ready', lang), lines.map((l) => `<div>${l}</div>`).join(''));
  }
  if (found.some((p) => p.overdue) && Object.keys(getState().pending).length) {
    showPending(null);
  }
}

// The default theme is registered now, so a system theme registering itself
// in its own ready handler replaces it, as in 3.x.
registerDefaultTheme();
on('ready', start);

/**
 * 3.x's activateTrap(trap, victim): sets a trap off as if the victim walked
 * into it.
 *
 * @param {object} trap Trap token.
 * @param {object} [victim] Token that set it off.
 * @returns {void}
 */
function activateTrap(trap, victim) {
  activate(trap, { source: SOURCES.API, triggerToken: victim || null });
}

const api = {
  version: SCRIPT_VERSION,
  // 4.0
  activate,
  on: addListener,
  addListener,
  rearm,
  recreate,
  resetDetection,
  lockPickFailed,
  checkDice,
  // 3.x
  activateTrap,
  getSearchDistance: searchDistance,
  getTheme,
  getTrapCollisions,
  getTrapsOnPage,
  noticeTrap,
  registerTheme,
  revealTrap: (trap) => revealTrap(trap, 'activate'),
  REMOTE_ACTIVATE_CMD: LEGACY_COMMANDS.remoteActivate,
  Chat,
};

globalThis.ItsATrap = api;
globalThis.TrapEffect = TrapEffect;
globalThis.TrapTheme = TrapTheme;
globalThis.D20TrapTheme = D20TrapTheme;
globalThis.D20TrapTheme4E = D20TrapTheme4E;
globalThis.LineOfSight = {
  filterTokens: (token, others, range, square) => filterInSight(token, others, range, square),
};
globalThis.ItsATrapCreationWizard = {
  displayWizard: (who, playerId, trap) => showTrapMaker(playerId, trap),
  DISPLAY_WIZARD_CMD: LEGACY_COMMANDS.showMenu,
  MODIFY_CORE_PROPERTY_CMD: LEGACY_COMMANDS.modifyCore,
  MODIFY_THEME_PROPERTY_CMD: LEGACY_COMMANDS.modifyTheme,
};
