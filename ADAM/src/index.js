import { SCRIPT_NAME, ADAM_VERSION, ADAM_LAST_UPDATED } from './constants.js';
import { handleAdam, handleSimon } from './commands.js';
import { initializeState } from './state.js';
import { applyGlobalConfig } from './config.js';
import { updateHelpHandout } from './handouts.js';
import { sendStartMessage } from './ready.js';

/**
 * Boots A.D.A.M. when Roll20 signals API readiness: sets up state, applies
 * the One-Click options, rebuilds the Help handout, logs the version,
 * registers the chat handlers and sends the welcome or ready card.
 *
 * @returns {void}
 */
on('ready', () => {
  initializeState();
  applyGlobalConfig();
  updateHelpHandout();
  log(`-=> ${SCRIPT_NAME} v${ADAM_VERSION} [Updated: ${ADAM_LAST_UPDATED}] <=-`);
  on('chat:message', handleAdam);
  on('chat:message', handleSimon);
  sendStartMessage();
});
