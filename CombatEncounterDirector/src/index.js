import { handleInput, handleLegacyInput } from './commands.js';
import { SCRIPT_LAST_UPDATED, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { installControlPanelHandout, installStatusHandout } from './journals.js';
import { sendStartMessage } from './ready.js';
import { applyGlobalConfig, dropLegacyDamageModifiers, ensureState, getDeckView } from './state.js';

/**
 * Initializes state and journals, then greets the GM: a welcome card on first
 * install, or the ready card when that setting is on.
 *
 * @returns {void}
 */
function checkInstall() {
  log(`${SCRIPT_NAME}: Starting up.`);

  ensureState();
  dropLegacyDamageModifiers();
  applyGlobalConfig();
  installControlPanelHandout(getDeckView());
  installStatusHandout();

  log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);

  sendStartMessage();
}

/**
 * Registers all Roll20 event handlers.
 *
 * @returns {void}
 */
function registerEventHandlers() {
  on('ready', checkInstall);
  on('chat:message', handleInput);
  on('chat:message', handleLegacyInput);
}

registerEventHandlers();
