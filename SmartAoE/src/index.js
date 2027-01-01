// saves, apply damage and markers, and post a results card. Requires libInline.
//
// AUTHORS:
//  - David M. (djmoorehead): https://app.roll20.net/users/3987469 (original author, 0.x)
//  - MidNiteShadow7: https://app.roll20.net/users/16506286/midniteshadow7 (1.x fixes and refactor)

import { sayError } from './chat.js';
import { tr } from './text.js';
import {
  handleApplyCommand,
  handlePingCommand,
  handleQueryCommand,
  handleRemoveCommand,
  handleRotateOriginCommand,
} from './commands.js';
import { scriptName, tokenMarkerURLs } from './constants.js';
import { handleCreateAoeCommand } from './create.js';
import { knownZeroHPMarkers } from './damage.js';
import { smartAoE_handleRemoveToken, smartAoE_handleTokenChange } from './events.js';
import { getCaller, installHandout } from './help.js';
import { checkInstall } from './install.js';
import { findSubCommand, handleClearCacheCommand, handleHelpCommand } from './menu.js';
import { sendStartMessage } from './ready.js';
import { applyGlobalConfig, getState } from './state.js';
import { observeTokenChange } from './observers.js';
import { handleTriggerCommand } from './trigger.js';
import { ChatError } from './utils.js';

/* global on log state sendChat sendPing getObj findObjs createObj Campaign playerIsGM spawnFx spawnFxBetweenPoints toBack toFront getAttrByName getSheetItem setSheetItem getComputed setComputed setDefaultTokenForCharacter randomInteger _ libInline */

/** Chat commands handled by SmartAoE, in the order they are checked. */
const COMMAND_HANDLERS = [
  { match: (content) => content.indexOf('!smarthelp') === 0, run: handleHelpCommand },
  { match: (content) => content.indexOf('!smartclearcache') === 0, run: handleClearCacheCommand },
  { match: (content) => content.indexOf('!smartremove') === 0, run: handleRemoveCommand },
  { match: (content) => content.indexOf('!smartquery') === 0, run: handleQueryCommand },
  { match: (content) => content.indexOf('!smartapply') === 0, run: handleApplyCommand },
  { match: (content) => /^!smartping(gm|all)\b/.test(content), run: handlePingCommand },
  { match: (content) => content.indexOf('!smartrotateorigin') === 0, run: handleRotateOriginCommand },
  { match: (content) => content.indexOf('!smarttrigger') === 0, run: handleTriggerCommand },
  {
    match: (content) => findSubCommand(content) !== undefined,
    run: (msg) => findSubCommand(msg.content.toLowerCase())(msg),
  },
  { match: (content) => content.indexOf('!smartaoe') === 0, run: handleCreateAoeCommand },
];

/**
 * 'chat:message' handler. Runs each COMMAND_HANDLERS entry whose matcher accepts the lower-cased content of an API
 * message. Errors are whispered to the caller; thrown non-Error values are sent as-is, and real errors also log a
 * stack trace to the API console.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
async function smartAoE_handleInput(msg) {
  if (msg.type !== 'api') return;
  const content = msg.content.toLowerCase();
  try {
    for (const { match, run } of COMMAND_HANDLERS) {
      if (match(content)) {
        await Promise.resolve(run(msg)); //some handlers are synchronous
        break; //one command per message
      }
    }
  } catch (err) {
    const { whisperString } = getCaller(msg);
    if (err instanceof ChatError) {
      sayError(whisperString, err.message); //a message for the caller, thrown on purpose
    } else if (err.message === undefined) {
      sayError(whisperString, String(err)); //sent err code via throw
    } else {
      sayError(whisperString, tr('errors.unexpected', { message: err.message }));
      log(`${scriptName} error: ${err.stack || err.message}`); //stack trace in the API console for diagnosis
    }
  }
}

// ————— BOOTSTRAP —————
/**
 * Fills tokenMarkerURLs with a tag-to-image-URL lookup built from the campaign's token markers, used when
 * drawing markers in chat cards.
 */
const populateTokenMarkerURLs = function () {
  // Retrieve list of token/status markers from the Campaign and create a URL lookup array based on name
  const tokenMarkers = JSON.parse(Campaign().get('token_markers'));

  tokenMarkers.forEach((marker) => {
    tokenMarkerURLs[marker.tag] = marker.url;
  });
};

/**
 * Registers SmartAoE's Roll20 event handlers: chat commands, token movement (redraws AoEs) and token deletion
 * (cleans up links).
 */
const registerEventHandlers = function () {
  on('chat:message', smartAoE_handleInput);
  on('change:graphic', smartAoE_handleTokenChange);
  on('destroy:graphic', smartAoE_handleRemoveToken);
};

on('ready', () => {
  checkInstall();
  getState();
  applyGlobalConfig();
  installHandout();
  registerEventHandlers();
  populateTokenMarkerURLs();
  sendStartMessage();
});

// Public API for other Mods, published as globalThis.SmartAoE (the bundle itself is SmartAoEMod)
globalThis.SmartAoE = {
  ObserveTokenChange: observeTokenChange,
  //Public: marker tags SmartAoE has used as --zeroHPmarker this session (e.g. so HealthColors doesn't add its own)
  ZeroHPMarkers: () => [...knownZeroHPMarkers],
};
