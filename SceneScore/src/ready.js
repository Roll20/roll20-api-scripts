// The welcome card (first install) and the ready card (each sandbox start,
// when the GM turns on "Show the ready message at load"). House pattern for
// every Mod: off by default.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, whisper } from './chat.js';
import { COMMAND, SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { getConfig, getState } from './state.js';
import { rich, tr } from './text.js';

/** Builds a start-up card's body: a line of text and its buttons. */
function buildBody(key, last) {
  return [
    `<div>${rich(key, { version: SCRIPT_VERSION })}</div>`,
    buildButtonGrid([
      buildButton(tr('buttons.menu'), COMMAND),
      buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`),
      buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
      last,
    ]),
  ];
}

/**
 * Whispers the GM the welcome card on first install, or the ready card when
 * the setting is on.
 *
 * @returns {'welcome'|'ready'|''} Which card was sent.
 */
export function sendStartMessage() {
  const { notices } = getState();
  if (!notices.installed) {
    notices.installed = true;
    const body = buildBody(
      'welcome.body',
      buildSecondaryButton(tr('buttons.playlists'), `${COMMAND} playlists`)
    );
    const hint = tr('ready.hint', { setting: tr('settings.showReadyMessage.label') });
    whisper(null, SCRIPT_NAME, [...body, buildNote(hint)], { key: 'ready' });
    return 'welcome';
  }
  if (!getConfig().showReadyMessage) {
    return '';
  }
  const hide = buildSecondaryButton(tr('buttons.hideReady'), `${COMMAND} set showReadyMessage off`);
  whisper(null, SCRIPT_NAME, buildBody('ready.body', hide), { key: 'ready' });
  return 'ready';
}
