import { handleInput, reportBadSettings } from './commands.js';
import { SCRIPT_LAST_UPDATED, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { installHandouts } from './journals.js';
import { sendStartMessage } from './ready.js';
import { applyGlobalConfig, initialiseState } from './state.js';

/**
 * Starts the Mod: loads the settings, writes the handouts and greets the GM
 * (the first time only, unless the ready message is turned on).
 *
 * @returns {void}
 */
function start() {
  initialiseState();
  applyGlobalConfig();
  reportBadSettings(null);
  try {
    installHandouts();
  } catch (err) {
    log(`${SCRIPT_NAME}: could not write the handouts: ${err?.message || err}`);
  }
  log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);
  sendStartMessage();
  on('chat:message', handleInput);
}

on('ready', start);
