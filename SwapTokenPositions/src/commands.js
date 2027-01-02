// The !swap-tokens command: who may do what, and which part of the Mod does it.

import { whisperError, whisperLine, whisperWarning } from './chat.js';
import { buildSwapConfig } from './config.js';
import {
  ALLOWED_TOKEN_INPUT_ACCESS_MODES,
  COMMAND,
  DEFAULT_SETTINGS,
  FLAG_CHECK_SETTINGS,
  FLAG_HELP,
  FLAG_INSTALL_MACRO,
  FLAG_INSTANT,
  FLAG_MENU,
  FLAG_REBUILD,
  FLAG_RESET_SETTINGS,
  FLAG_SAVE,
  FLAG_SET,
  FLAG_SETTINGS,
  FLAG_SHOW_SETTINGS,
  FLAG_TOKEN1,
  FLAG_TOKEN2,
  FLAG_TOKEN_INPUT_ACCESS,
  FLAG_TOKEN_INPUT_USERS,
  FLAG_TOKEN_INPUT_USERS_REMOVE,
  FX_PRESETS,
  MACRO_NAME,
  SCRIPT_NAME,
  TIME_KEYS,
} from './constants.js';
import { t } from './i18n.js';
import { installHandouts } from './journals.js';
import { playerName, showHelp, showMenu, showOverrides, showSettings, valueText } from './menu.js';
import { parseCommaListFlag, parseFreeStringFlag, parseWordFlag } from './parsers.js';
import { findBadSettings, getLang, getState, resetSettings, setSetting } from './state.js';
import {
  executeSwapPipeline,
  getSelectedTokens,
  performSwap,
  resolveExplicitTokenPair,
} from './swap.js';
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
 * Whispers a one-line confirmation to whoever sent a command.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {string} key Message key under messages.*.
 * @param {object} [vars] Values for the message.
 * @returns {void}
 */
function confirm(msg, key, vars) {
  whisperLine(msg.playerid, escapeForChat(t(`messages.${key}`, getLang(), vars)));
}

/**
 * Turns player IDs and display names into player IDs, without repeats.
 *
 * @param {RegExp} flag Option that holds the list.
 * @param {object} msg Roll20 chat message object.
 * @returns {string[]|null} Player IDs, or null when one is unknown or unclear.
 */
function resolvePlayers(flag, msg) {
  const entries = parseCommaListFlag(msg.content, flag);
  if (entries.length === 0) {
    return refuse(msg, 'needPlayers');
  }
  const ids = new Set();
  for (const entry of entries) {
    const found = getObj('player', entry)
      ? [entry]
      : findObjs({ _type: 'player' })
          .filter((p) => toText(p.get('_displayname')).toLowerCase() === entry.toLowerCase())
          .map((p) => p.id);
    if (found.length !== 1) {
      return refuse(msg, found.length > 1 ? 'manyPlayers' : 'unknownPlayer', { name: entry });
    }
    ids.add(found[0]);
  }
  return [...ids];
}

/**
 * Creates a SwapTokens macro for everyone, unless there is one already.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
function installMacro(msg) {
  if (findObjs({ _type: 'macro', name: MACRO_NAME }).length > 0) {
    refuse(msg, 'macroExists', { macro: MACRO_NAME });
    return;
  }
  createObj('macro', {
    name: MACRO_NAME,
    action: COMMAND,
    playerid: msg.playerid,
    visibleto: 'all',
  });
  confirm(msg, 'macroInstalled', { macro: MACRO_NAME });
}

/**
 * Saves a preset's look for every swap: --set preset <name>. Unlike --save, it
 * never swaps, whatever is selected.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {string} value Preset name.
 * @returns {void}
 */
function savePreset(msg, value) {
  const name = value.toLowerCase();
  if (!Object.hasOwn(FX_PRESETS, name)) {
    refuse(msg, 'badValue', { key: 'preset', value });
    return;
  }
  Object.assign(getState(), FX_PRESETS[name]);
  confirm(msg, 'saved');
}

/**
 * Changes one setting, or the whole look with a preset: --set <setting> <value>.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
function changeSetting(msg) {
  const [, rawKey = '', value = ''] = /--set\s+(\S+)(?:\s+(?!--)(\S+))?/i.exec(msg.content) ?? [];
  if (rawKey.toLowerCase() === 'preset') {
    savePreset(msg, value);
    return;
  }
  const known = Object.keys(DEFAULT_SETTINGS).filter((key) => key !== 'tokenInputUsers');
  const key = known.find((name) => name.toLowerCase() === rawKey.toLowerCase());
  if (!key) {
    refuse(msg, 'badSetting', { key: rawKey, settings: known.join(', ') });
    return;
  }
  if (!setSetting(key, value)) {
    refuse(msg, 'badValue', { key, value });
    return;
  }
  if (key === 'language') {
    installHandouts();
  }
  const lang = getLang();
  confirm(msg, 'settingChanged', {
    key: t(`settings.${key}`, lang),
    value: valueText(key, getState()[key], lang),
  });
}

/**
 * Sets who may use --token1 and --token2.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
function setAccess(msg) {
  const value = parseWordFlag(msg.content, FLAG_TOKEN_INPUT_ACCESS) ?? '';
  if (!setSetting('tokenInputAccess', value)) {
    refuse(msg, 'invalid', {
      value,
      option: '--token-input-access',
      choices: ALLOWED_TOKEN_INPUT_ACCESS_MODES.join(', '),
    });
    return;
  }
  const lang = getLang();
  confirm(msg, 'settingChanged', {
    key: t('settings.tokenInputAccess', lang),
    value: valueText('tokenInputAccess', getState().tokenInputAccess, lang),
  });
}

/**
 * Replaces the list of players who may use --token1 and --token2.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
function setUsers(msg) {
  const ids = resolvePlayers(FLAG_TOKEN_INPUT_USERS, msg);
  if (ids) {
    getState().tokenInputUsers = ids;
    confirm(msg, 'usersAllowed', { players: ids.map(playerName).join(', ') });
  }
}

/**
 * Takes players off the list of those who may use --token1 and --token2.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
function removeUsers(msg) {
  const ids = resolvePlayers(FLAG_TOKEN_INPUT_USERS_REMOVE, msg);
  if (!ids) {
    return;
  }
  const saved = getState();
  saved.tokenInputUsers = saved.tokenInputUsers.filter((id) => !ids.includes(id));
  confirm(msg, 'usersRemoved', { players: ids.map(playerName).join(', ') });
  if (saved.tokenInputAccess === 'selected-users' && saved.tokenInputUsers.length === 0) {
    whisperWarning(msg.playerid, t('messages.usersEmpty', getLang()));
  }
}

/**
 * Reports saved settings that are not valid.
 *
 * @param {string|null} playerId Who to tell, or null for every GM.
 * @returns {boolean} True when every setting is valid.
 */
export function reportBadSettings(playerId) {
  const bad = findBadSettings();
  if (bad.length > 0) {
    whisperError(playerId, t('errors.badSettings', getLang(), { settings: bad.join(', ') }));
  }
  return bad.length === 0;
}

// The GM's commands. The first one whose option is in the message runs.
const GM_COMMANDS = [
  [FLAG_SET, changeSetting],
  [
    FLAG_CHECK_SETTINGS,
    (msg) => {
      if (reportBadSettings(msg.playerid)) {
        confirm(msg, 'settingsValid');
      }
    },
  ],
  [
    FLAG_RESET_SETTINGS,
    (msg) => {
      resetSettings();
      installHandouts();
      confirm(msg, 'settingsReset');
      showSettings(msg.playerid);
    },
  ],
  [FLAG_INSTALL_MACRO, installMacro],
  [
    FLAG_REBUILD,
    (msg) => {
      installHandouts();
      confirm(msg, 'handoutsRebuilt');
    },
  ],
  [FLAG_TOKEN_INPUT_ACCESS, setAccess],
  [FLAG_TOKEN_INPUT_USERS_REMOVE, removeUsers],
  [FLAG_TOKEN_INPUT_USERS, setUsers],
  [FLAG_SHOW_SETTINGS, (msg) => showSettings(msg.playerid)],
];

/**
 * Handles everything except swaps and --save: help, the menu and the GM's commands.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {boolean} isGM Whether the sender is a GM.
 * @returns {boolean} True when the message was one of these.
 */
function handleManagement(msg, isGM) {
  if (FLAG_HELP.test(msg.content)) {
    showHelp(msg.playerid, isGM);
    return true;
  }
  if (FLAG_MENU.test(msg.content)) {
    showMenu(msg.playerid, isGM);
    return true;
  }
  const command = GM_COMMANDS.find(([flag]) => flag.test(msg.content));
  // On its own --settings opens the card; after a command it shows it again
  const wantsSettings = FLAG_SETTINGS.test(msg.content);
  if (!command && !wantsSettings) {
    return false;
  }
  if (!isGM) {
    refuse(msg, 'noPermission');
    return true;
  }
  command?.[1](msg);
  if (wantsSettings) {
    showSettings(msg.playerid);
  }
  return true;
}

/**
 * Saves a swap's look for every swap, when --save was given.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {{config: object, valid: number, invalid: number}} look Look of the swap.
 * @returns {void}
 */
function saveLook(msg, look) {
  if (look.invalid > 0) {
    refuse(msg, 'notSaved');
    return;
  }
  if (look.valid === 0) {
    refuse(msg, 'nothingToSave');
    return;
  }
  Object.assign(getState(), look.config);
  confirm(msg, 'saved');
  showSettings(msg.playerid);
}

/**
 * Finds the two tokens to swap: those named with --token1 and --token2, or
 * the selected ones.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {boolean} isGM Whether the sender is a GM.
 * @returns {Array<object>|null} Two token objects, or null when they cannot be swapped.
 */
function findTokens(msg, isGM) {
  const named = [FLAG_TOKEN1, FLAG_TOKEN2].filter((flag) => flag.test(msg.content));
  if (named.length === 0) {
    return getSelectedTokens(msg);
  }
  const { tokenInputAccess, tokenInputUsers } = getState();
  const isAllowed =
    isGM ||
    tokenInputAccess === 'all-players' ||
    (tokenInputAccess === 'selected-users' && tokenInputUsers.includes(msg.playerid));
  if (!isAllowed) {
    return refuse(msg, 'notAllowed');
  }
  const first = parseFreeStringFlag(msg.content, FLAG_TOKEN1);
  const second = parseFreeStringFlag(msg.content, FLAG_TOKEN2);
  return first && second ? resolveExplicitTokenPair(first, second, msg) : refuse(msg, 'needBoth');
}

/**
 * Returns where a token is.
 *
 * @param {object} token Token object.
 * @returns {{left: number, top: number, page: string}} Position.
 */
function positionOf(token) {
  return { left: token.get('left'), top: token.get('top'), page: token.get('pageid') };
}

/**
 * Swaps two tokens, and saves the look when the GM asked to.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {boolean} isGM Whether the sender is a GM.
 * @returns {void}
 */
function handleSwap(msg, isGM) {
  const wantsSave = FLAG_SAVE.test(msg.content);
  const hasTokens =
    (msg.selected || []).length > 0 ||
    FLAG_TOKEN1.test(msg.content) ||
    FLAG_TOKEN2.test(msg.content);
  if (wantsSave && isGM && !hasTokens) {
    saveLook(msg, buildSwapConfig(msg));
    return;
  }
  const tokens = findTokens(msg, isGM);
  if (!tokens) {
    return;
  }
  const [token1, token2] = tokens;
  const pos1 = positionOf(token1);
  const pos2 = positionOf(token2);
  if (FLAG_INSTANT.test(msg.content)) {
    performSwap(token1, token2, pos1, pos2, msg);
    return;
  }

  const look = buildSwapConfig(msg);
  if (wantsSave && isGM) {
    saveLook(msg, look);
  } else {
    if (wantsSave) {
      refuse(msg, 'noPermission');
    }
    if (look.valid > 0) {
      showOverrides(msg.playerid, look.config);
    }
  }

  const { config } = look;
  const hasFx = [config.originFx, config.travelFx, config.destinationFx].some(
    (fx) => fx !== 'none'
  );
  const isHidden = config.travelMode === 'invisible';
  if (hasFx || isHidden || TIME_KEYS.some((key) => config[key] > 0)) {
    executeSwapPipeline(config, token1, token2, pos1, pos2, msg);
  } else {
    performSwap(token1, token2, pos1, pos2, msg);
  }
}

/**
 * Handles a chat message.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
export function handleInput(msg) {
  if (msg.type !== 'api' || !/^!swap-tokens(?![\w-])/i.test(msg.content)) {
    return;
  }
  try {
    const isGM = playerIsGM(msg.playerid);
    if (!handleManagement(msg, isGM)) {
      handleSwap(msg, isGM);
    }
  } catch (err) {
    log(`${SCRIPT_NAME} ERROR: ${err?.stack || err}`);
    refuse(msg, 'unexpected', { message: err?.message || String(err) });
  }
}
