// The !modpanel command.

import { buildButton, buildButtonGrid, whisper, whisperError } from './chat.js';
import { API_PLAYER_ID, COMMAND } from './constants.js';
import { installHandouts } from './journals.js';
import { sendHelp, sendMainMenu, sendSettingsMenu } from './menu.js';
import { getConfig, resetConfig, setConfigValue } from './state.js';
import {
  sendNote,
  sendPlain,
  sendPublic,
  sendStatus,
  sendTestMenu,
  sendWizard,
  sendWizardCancelled,
} from './testcards.js';
import { tr } from './text.js';
import { escapeHtml, isGmOrMod, toText } from './utils.js';

/**
 * Handles `set`.
 *
 * @param {string[]} args Setting and value.
 * @returns {void}
 */
function doSet(args) {
  const [key, ...rest] = args;
  if (!key) {
    sendSettingsMenu();
    return;
  }
  if (key === 'reset') {
    resetConfig();
    installHandouts();
    sendSettingsMenu();
    return;
  }
  const value = rest.join(' ');
  const result = setConfigValue(key, value);
  if (!result.ok) {
    whisperError(null, tr('errors.badSetting', { key, value }), tr('errors.badSettingHint'));
    return;
  }
  if (key === 'language') {
    installHandouts();
  }
  sendSettingsMenu();
}

/**
 * Handles `journal`: rebuilds the Help handout.
 *
 * @returns {void}
 */
function doJournal() {
  installHandouts();
  whisper(null, tr('titles.journal'), `<div>${escapeHtml(tr('journal.rebuilt'))}</div>`, {
    key: 'journal',
  });
}

// Test card parts, by the word after `test`.
const TEST_PARTS = {
  wizard: (pid, arg) => sendWizard(pid, Math.max(1, Math.trunc(Number(arg)) || 1)),
  cancel: (pid) => sendWizardCancelled(pid),
  status: (pid) => sendStatus(pid),
  note: (pid) => sendNote(pid),
  plain: (pid) => sendPlain(pid),
  public: () => sendPublic(),
};

/**
 * Handles `test`: the test cards menu, or one test card.
 *
 * @param {string} pid Roll20 player ID.
 * @param {boolean} gm Whether the player is a GM (or another Mod).
 * @param {string[]} args Words after `test`.
 * @returns {void}
 */
function doTest(pid, gm, args) {
  const part = toText(args[0]).toLowerCase();
  if (Object.hasOwn(TEST_PARTS, part)) {
    TEST_PARTS[part](pid, args[1]);
    return;
  }
  sendTestMenu(pid, gm);
}

// Commands only the GM (or another Mod) may use.
const GM_COMMANDS = {
  '': () => sendMainMenu(),
  menu: () => sendMainMenu(),
  set: (args) => doSet(args),
  journal: () => doJournal(),
  help: () => sendHelp(),
};
GM_COMMANDS.settings = GM_COMMANDS.set;
GM_COMMANDS.config = GM_COMMANDS.set;

/**
 * Handles a command from a player who is not a GM: only the test cards, and
 * only when the GM allows it (`!modpanel` alone opens the test cards menu).
 *
 * @param {string} pid Roll20 player ID.
 * @param {string} sub Command word.
 * @param {string[]} args Words after it.
 * @returns {void}
 */
function handlePlayer(pid, sub, args) {
  const testing = sub === 'test' || sub === '' || sub === 'menu';
  if (!testing) {
    whisperError(pid, tr('errors.gmOnly'));
    return;
  }
  if (!getConfig().allowPlayerTest) {
    whisperError(pid, tr('errors.playerTestOff'));
    return;
  }
  doTest(pid, false, sub === 'test' ? args : []);
}

/**
 * Handles one !modpanel message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function handleCommand(msg) {
  const words = toText(msg.content).split(/\s+/).slice(1);
  const sub = toText(words.shift()).toLowerCase();
  const pid = msg.playerid;
  if (!isGmOrMod(pid, API_PLAYER_ID)) {
    handlePlayer(pid, sub, words);
    return;
  }
  if (sub === 'test') {
    doTest(pid, true, words);
    return;
  }
  if (Object.hasOwn(GM_COMMANDS, sub)) {
    GM_COMMANDS[sub](words);
    return;
  }
  whisperError(null, tr('errors.unknownCommand', { command: sub }), `${COMMAND} help`);
  whisper(null, tr('titles.menu'), buildButtonGrid([buildButton(tr('buttons.menu'), COMMAND)], 1), {
    key: 'menu',
  });
}
