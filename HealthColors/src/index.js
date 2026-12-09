// HealthColors: colours tokens by health with an aura or tint, plays hurt and
// heal effects and marks the dead and dying.
//
// Authors: DXWarlock (https://app.roll20.net/users/262130/dxwarlock),
// Surok (https://app.roll20.net/users/335573/surok) and
// MidNiteShadow7 (https://app.roll20.net/users/16506286/midniteshadow7).

import { gmWhisper } from './chat.js';
import { registerEventHandlers, updateToken } from './events.js';
import { ensureHandoutIcons, installHandout } from './handout.js';
import { checkInstall } from './install.js';
import { ownersChanged } from './owners.js';
import { announceReady } from './ready.js';

/** The public API, as globalThis.HealthColors (camelCase and the legacy PascalCase names). */
const publicApi = {
  gmWhisper,
  GMW: gmWhisper,
  update: updateToken,
  Update: updateToken,
  checkInstall,
  CheckInstall: checkInstall,
  registerEventHandlers,
  RegisterEventHandlers: registerEventHandlers,
  ownersChanged,
};

globalThis.HealthColors = publicApi;

on('ready', () => {
  checkInstall();
  ensureHandoutIcons();
  installHandout();
  registerEventHandlers();
  announceReady();
});
