import {
  ADAM_VERSION,
  CMD_ADAM,
  CMD_SIMON,
  FLAG_HELP,
  FLAG_VERSION,
  FLAG_CREDITS,
  FLAG_MOVE,
  FLAG_FACE,
  FLAG_STATE,
  FLAG_ACTION,
  FLAG_MENU,
  FLAG_CONFIG,
  FLAG_PROFILE,
  FLAG_INSTALL_MACRO,
  FLAG_SHOW_SETTINGS,
  FLAG_RESET_SETTINGS,
  ALLOWED_STATES,
  ACTION_STATE_MAP,
  VERSION_EASTER_EGG_CHANCE,
} from './constants.js';
import { normalizeDirection } from './direction.js';
import { moveToken } from './movement.js';
import { faceToken } from './facing.js';
import { updateTokenState } from './tokenState.js';
import { showHelp, showVersion, showCredits } from './help.js';
import { showTokenMenu } from './menu.js';
import { getSettings } from './state.js';
import {
  escapeHtml,
  whisperGMSuccess,
  whisperSender,
  whisperSenderError,
  getSafeTokenName,
} from './messages.js';
import { parseFreeStringFlag } from './parsers.js';
import { getSelectedToken } from './token.js';
import {
  whisperMovementEasterEgg,
  whisperStateEasterEgg,
  whisperSimonResponse,
  whisperSimonNoSays,
} from './easter.js';
import { t } from './i18n.js';
import { handleConfig, isConfigChange, resetAndConfirm, showSettingsCard } from './config.js';
import { handleProfile } from './profiles.js';

// ─── MOVE ────────────────────────────────────────────────────────────────────

/**
 * Handles !adam --move <direction>.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {string} content Command content string.
 * @returns {boolean} True when the command succeeded.
 */
function handleMove(msg, content) {
  const { language } = getSettings();
  const result = parseFreeStringFlag(content, FLAG_MOVE);
  if (!result.found || !result.value) {
    whisperSenderError(
      msg,
      t('errors.missingDirection', language),
      t('titles.missingDirection', language)
    );
    return false;
  }

  const direction = normalizeDirection(result.value);
  if (!direction) {
    whisperSenderError(
      msg,
      t('errors.invalidDirection', language, { value: escapeHtml(result.value) }),
      t('titles.invalidDirection', language)
    );
    return false;
  }

  const token = getSelectedToken(msg);
  if (!token) return false;

  const { moved, moveHistory } = moveToken(token, direction);
  if (!moved) {
    whisperSenderError(msg, t('errors.moveFailed', language), t('titles.moveError', language));
    return false;
  }

  whisperMovementEasterEgg(msg, moveHistory);
  return true;
}

// ─── FACE ────────────────────────────────────────────────────────────────────

/**
 * Handles !adam --face <direction>.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {string} content Command content string.
 * @returns {boolean} True when the command succeeded.
 */
function handleFace(msg, content) {
  const { language } = getSettings();
  const result = parseFreeStringFlag(content, FLAG_FACE);
  if (!result.found || !result.value) {
    whisperSenderError(
      msg,
      t('errors.missingDirection', language),
      t('titles.missingDirection', language)
    );
    return false;
  }

  const direction = normalizeDirection(result.value);
  if (!direction) {
    whisperSenderError(
      msg,
      t('errors.invalidDirection', language, { value: escapeHtml(result.value) }),
      t('titles.invalidDirection', language)
    );
    return false;
  }

  const token = getSelectedToken(msg);
  if (!token) return false;

  faceToken(token, direction);

  const tokenName = getSafeTokenName(token, t('names.token', getSettings().language));
  whisperSender(
    msg,
    t('confirm.facing', language, { token: tokenName, direction: direction.toUpperCase() })
  );
  return true;
}

// ─── STATE ───────────────────────────────────────────────────────────────────

/**
 * Handles !adam --state <state>.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {string} content Command content string.
 * @returns {boolean} True when the command succeeded.
 */
function handleState(msg, content) {
  const { language } = getSettings();
  const result = parseFreeStringFlag(content, FLAG_STATE);
  if (!result.found || !result.value) {
    whisperSenderError(
      msg,
      t('errors.missingState', language, { states: ALLOWED_STATES.join(', ') }),
      t('titles.missingState', language)
    );
    return false;
  }

  const normalized = result.value.trim().toLowerCase();
  if (!ALLOWED_STATES.includes(normalized)) {
    whisperSenderError(
      msg,
      t('errors.invalidState', language, {
        value: escapeHtml(result.value),
        states: ALLOWED_STATES.join(', '),
      }),
      t('titles.invalidState', language)
    );
    return false;
  }

  const token = getSelectedToken(msg);
  if (!token) return false;

  const tokenId = token.get('_id');
  const updateResult = updateTokenState(tokenId, token, normalized);
  const tokenName = getSafeTokenName(token, t('names.token', getSettings().language));

  whisperSender(msg, t('confirm.stateSet', language, { token: tokenName, state: normalized }));
  whisperStateEasterEgg(msg, normalized, updateResult);
  return true;
}

// ─── ACTION ──────────────────────────────────────────────────────────────────

/**
 * Handles !adam --action <action>.
 * Actions are aliases to states, resolved through ACTION_STATE_MAP.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {string} content Command content string.
 * @returns {boolean} True when the command succeeded.
 */
function handleAction(msg, content) {
  const { language } = getSettings();
  const result = parseFreeStringFlag(content, FLAG_ACTION);
  if (!result.found || !result.value) {
    whisperSenderError(
      msg,
      t('errors.missingAction', language),
      t('titles.missingAction', language)
    );
    return false;
  }

  const normalized = result.value.trim().toLowerCase();
  const mappedState = Object.hasOwn(ACTION_STATE_MAP, normalized)
    ? ACTION_STATE_MAP[normalized]
    : null;

  if (!mappedState) {
    whisperSenderError(
      msg,
      t('errors.invalidAction', language, {
        value: escapeHtml(result.value),
        actions: Object.keys(ACTION_STATE_MAP).join(', '),
      }),
      t('titles.invalidAction', language)
    );
    return false;
  }

  const token = getSelectedToken(msg);
  if (!token) return false;

  const tokenId = token.get('_id');
  const updateResult = updateTokenState(tokenId, token, mappedState);
  const tokenName = getSafeTokenName(token, t('names.token', getSettings().language));

  whisperSender(
    msg,
    t('confirm.actionSet', language, { token: tokenName, action: normalized, state: mappedState })
  );
  whisperStateEasterEgg(msg, mappedState, updateResult);
  return true;
}

// ─── MENU ────────────────────────────────────────────────────────────────────

/**
 * Handles !adam --menu.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {boolean} True when the command succeeded.
 */
function handleMenu(msg) {
  const token = getSelectedToken(msg);
  if (!token) return false;
  showTokenMenu(msg, token);
  return true;
}

// ─── MACRO INSTALL ───────────────────────────────────────────────────────────

/**
 * Creates a shared ADAM-Menu macro visible to all players.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {boolean} isGM Whether the sender is a GM.
 * @returns {boolean} True when the macro was created.
 */
function handleInstallMacro(msg, isGM) {
  const { language } = getSettings();
  if (!isGM) {
    whisperSenderError(
      msg,
      t('errors.accessDeniedMacro', language),
      t('titles.accessDenied', language)
    );
    return false;
  }
  const macroName = 'ADAM-Menu';
  const existing = findObjs({ type: 'macro', name: macroName });
  if (existing.length > 0) {
    whisperSenderError(
      msg,
      t('errors.macroExists', language, { name: macroName }),
      t('titles.macroExists', language)
    );
    return false;
  }
  createObj('macro', {
    name: macroName,
    action: '!adam --menu',
    playerid: msg.playerid,
    isvisibleto: 'all',
  });
  whisperGMSuccess(
    t('confirm.macroInstalled', language, { name: macroName }),
    t('titles.macroInstalled', language)
  );
  return true;
}

// ─── ADAM ROUTER ─────────────────────────────────────────────────────────────

/**
 * Handles !adam --version: the version card, or now and then (with humour on)
 * the SIMON easter egg instead.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {boolean} True.
 */
function handleVersion(msg) {
  if (Math.random() < VERSION_EASTER_EGG_CHANCE && getSettings().humour) {
    whisperSender(msg, t('easter.versionEgg', 'en-US', { version: ADAM_VERSION }), '', 'en-US');
  } else {
    showVersion(msg);
  }
  return true;
}

/**
 * Handles !adam --reset-settings (GM only).
 *
 * @param {object} msg Roll20 chat message object.
 * @param {string} content Command content.
 * @param {boolean} isGM Whether the sender is a GM.
 * @returns {boolean} True when the settings were reset.
 */
function handleResetSettings(msg, content, isGM) {
  if (!isGM) {
    const { language } = getSettings();
    whisperSenderError(
      msg,
      t('errors.accessDeniedReset', language),
      t('titles.accessDenied', language)
    );
    return false;
  }
  resetAndConfirm(msg);
  return true;
}

/**
 * The !adam flags, in the order they are checked: the first one found in the
 * command wins. Each handler gets (msg, content, isGM).
 */
const ROUTES = [
  [FLAG_HELP, (msg, content, isGM) => showHelp(msg, isGM)],
  [FLAG_VERSION, handleVersion],
  [FLAG_CREDITS, (msg) => showCredits(msg)],
  [FLAG_INSTALL_MACRO, (msg, content, isGM) => handleInstallMacro(msg, isGM)],
  [FLAG_SHOW_SETTINGS, (msg, content, isGM) => showSettingsCard(msg, isGM)],
  [
    { test: (content) => FLAG_CONFIG.test(content) && !isConfigChange(content) },
    (msg, content, isGM) => showSettingsCard(msg, isGM),
  ],
  [FLAG_RESET_SETTINGS, handleResetSettings],
  [FLAG_MOVE, handleMove],
  [FLAG_FACE, handleFace],
  [FLAG_STATE, handleState],
  [FLAG_ACTION, handleAction],
  [FLAG_MENU, (msg) => handleMenu(msg)],
  [FLAG_CONFIG, handleConfig],
  [FLAG_PROFILE, handleProfile],
];

/**
 * Main command handler for !adam.
 * Routes to the appropriate subcommand handler based on flags.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
export function handleAdam(msg) {
  if (msg.type !== 'api' || !CMD_ADAM.test(msg.content)) return;

  const content = msg.content;
  const route = ROUTES.find(([flag]) => flag.test(content));
  if (route) {
    route[1](msg, content, playerIsGM(msg.playerid));
    return;
  }

  const { language } = getSettings();
  whisperSenderError(
    msg,
    t('errors.unknownCommand', language),
    t('titles.unknownCommand', language)
  );
}

// ─── SIMON ALIAS ─────────────────────────────────────────────────────────────

const SIMON_COMMANDS = new Map([
  ['move', handleMove],
  ['state', handleState],
  ['action', handleAction],
  ['face', handleFace],
]);

/**
 * Splits "!simon says <command> <value...>" into its words.
 * Returns null when the second word is not "says" or nothing follows it.
 *
 * @param {string} content Message content.
 * @returns {string[]|null} The words after "says", or null.
 */
export function parseSimonSays(content) {
  const words = content.trim().split(/\s+/);
  if (words.length < 3 || words[1].toLowerCase() !== 'says') return null;
  return words.slice(2);
}

/**
 * Handles !simon commands.
 * - !simon says <command> → executes the equivalent !adam command, then whispers the easter egg.
 * - !simon <anything without "says"> → whispers "Simon says what?"
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
export function handleSimon(msg) {
  if (msg.type !== 'api' || !CMD_SIMON.test(msg.content)) return;

  const words = parseSimonSays(msg.content);
  if (!words) {
    whisperSimonNoSays(msg);
    return;
  }

  const rest = words.join(' ');
  const handler = words.length > 1 ? SIMON_COMMANDS.get(words[0].toLowerCase()) : undefined;
  if (!handler) {
    const { language } = getSettings();
    whisperSenderError(
      msg,
      t('errors.simonUnknown', language, { command: escapeHtml(rest) }),
      t('titles.unknownCommand', language)
    );
    return;
  }

  // Synthesize an equivalent !adam content string and route through the same handler.
  const fakeContent = `!adam --${rest}`;
  // Only a command that worked earns the easter egg.
  if (handler({ ...msg, content: fakeContent }, fakeContent)) {
    whisperSimonResponse(msg);
  }
}
