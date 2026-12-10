// ModPanel: the companion Mod to the Mod Panel for Roll20 browser extension.
// Test cards for the extension, a Help handout, and an API that other Mods
// use to mark their cards for the panel.

import { whisperError } from './chat.js';
import {
  COMMAND,
  HANDOUT_HELP_NAME,
  MARKER_PREFIX,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { handleCommand } from './commands.js';
import { ensureHandoutIcons } from './handouts.js';
import { installHandouts } from './journals.js';
import { tag } from './marker.js';
import { sendStartMessage } from './ready.js';
import { applyGlobalConfig, getConfig, getState } from './state.js';
import { tr } from './text.js';
import { toText } from './utils.js';

let started = false;

/**
 * Handles every chat message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
function onChat(msg) {
  if (msg.type !== 'api') {
    return;
  }
  const content = toText(msg.content);
  if (content !== COMMAND && !content.startsWith(`${COMMAND} `)) {
    return;
  }
  try {
    handleCommand(msg);
  } catch (err) {
    log(`${SCRIPT_NAME}: ${err?.stack || err}`);
    whisperError(null, tr('errors.internal'));
  }
}

/**
 * Publishes ModPanel's API for other Mods. It needs no state, so it is
 * published as soon as the script loads, before any Mod's ready handler.
 *
 * @returns {void}
 */
function publishApi() {
  globalThis.ModPanel = Object.freeze({
    version: SCRIPT_VERSION,
    MARKER_PREFIX,
    /**
     * Builds the hidden marker span for a card.
     *
     * @param {string} mod Mod id (letters, digits, - and _; anything else is removed).
     * @param {string} [key] Cards with the same mod and key replace each other.
     * @param {string} [title] Shown in the panel's card header.
     * @returns {string} The span, or an empty string when the mod id is empty.
     */
    tag(mod, key = '', title = '') {
      return tag(mod, key, title);
    },
  });
}

/**
 * Starts ModPanel once Roll20 is ready.
 *
 * @returns {void}
 */
function start() {
  if (started) {
    return;
  }
  started = true;
  const s = getState();
  applyGlobalConfig();
  // Rebuild the Help handout for a new version, a new language (set on the
  // Mod's page), or when it has been deleted.
  const built = `${SCRIPT_VERSION}|${getConfig().language}`;
  if (
    s.notices.handoutBuilt !== built ||
    !findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME }).length
  ) {
    installHandouts();
    s.notices.handoutBuilt = built;
  }
  ensureHandoutIcons();
  on('chat:message', onChat);
  sendStartMessage();
  log(`${SCRIPT_NAME} ${SCRIPT_VERSION} ready: ${COMMAND}`);
}

publishApi();
on('ready', start);
