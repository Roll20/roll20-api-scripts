// Does this game's client show Roll20's own secret roll cards?
//
// The sandbox cannot tell: Campaign().get('_release') says "jumpgate" in
// games served the Legacy client too (23 Nov 2026). Two ways round it:
// - Passive: a secret roll typed by a real player reaches the Mod only from a
//   client that has secret rolls.
// - The check: a macro holding `/sr 1d1[GMEyesOnly check]`, clicked from a
//   button, runs in the clicker's own browser. A client with secret rolls
//   sends it and the Mod sees it; the Legacy client says "Unrecognized
//   command" and sends nothing, so the GM answers with the Legacy button.

import { buildButton, buildNote, buildSecondaryButton, whisper } from './chat.js';
import {
  API_PLAYER_ID,
  CHECK_ACTION,
  CHECK_LABEL,
  CHECK_MACRO_NAME,
  COMMAND,
  SECRET_TYPES,
  SUPPORT_NO,
  SUPPORT_UNKNOWN,
  SUPPORT_YES,
} from './constants.js';
import { getState, getSupport, setSupport } from './state.js';
import { rich, tr } from './text.js';
import { toText } from './utils.js';

/**
 * Says whether a message is the client check's roll.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {boolean} True for the check.
 */
export function isCheckRoll(msg) {
  return Boolean(SECRET_TYPES[msg.type]) && toText(msg.origRoll).includes(CHECK_LABEL);
}

/**
 * Learns from a secret roll typed by a real person.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {'check'|'passive'|null} What it was.
 */
export function noteSecretMessage(msg) {
  if (!SECRET_TYPES[msg.type] || !msg.playerid || msg.playerid === API_PLAYER_ID) {
    return null;
  }
  if (isCheckRoll(msg)) {
    setSupport(SUPPORT_YES, 'check');
    whisper(null, tr('titles.check'), rich('check.works'));
    removeCheckMacro();
    return 'check';
  }
  if (setSupport(SUPPORT_YES, 'passive')) {
    whisper(null, tr('titles.check'), rich('check.learned'));
  }
  return 'passive';
}

/**
 * Starts the client check: makes the macro and whispers the GM its button.
 *
 * @param {string} playerId GM's player ID (the macro's owner).
 * @returns {void}
 */
export function startCheck(playerId) {
  const s = getState();
  const macro = findObjs({ _type: 'macro', name: CHECK_MACRO_NAME })[0];
  if (macro) {
    macro.set({ action: CHECK_ACTION, visibleto: '' });
  } else {
    createObj('macro', {
      _playerid: playerId,
      name: CHECK_MACRO_NAME,
      action: CHECK_ACTION,
      visibleto: '',
      istokenaction: false,
    });
    s.check.madeMacro = true;
  }
  const button = `<a href="!&#13;#${CHECK_MACRO_NAME}" style="display:inline-block;background:#6a4fb3;color:#fff;border:1px solid #6a4fb3;padding:2px 7px;border-radius:3px;text-decoration:none;font-size:0.9em">${tr('buttons.checkNow')}</a>`;
  const legacy = buildSecondaryButton(tr('buttons.legacy'), `${COMMAND} support no`);
  const works = buildSecondaryButton(tr('buttons.works'), `${COMMAND} support yes`);
  whisper(null, tr('titles.check'), [
    `<div>${rich('check.intro')}</div>`,
    `<div style="text-align:center;margin:5px 0">${button}</div>`,
    `<div>${rich('check.legacyHint')}</div>`,
    `<div style="text-align:center;margin:4px 0">${legacy}${works}</div>`,
    buildNote(tr('check.status', { status: statusText() })),
  ]);
}

/**
 * Deletes the check macro if GMEyesOnly made it.
 *
 * @returns {void}
 */
export function removeCheckMacro() {
  const s = getState();
  if (!s.check.madeMacro) {
    return;
  }
  for (const macro of findObjs({ _type: 'macro', name: CHECK_MACRO_NAME })) {
    macro.remove();
  }
  s.check.madeMacro = false;
}

/**
 * Records the GM's own answer.
 *
 * @param {string} status yes, no or unknown.
 * @returns {boolean} True when the status was known.
 */
export function setSupportByGm(status) {
  if (![SUPPORT_YES, SUPPORT_NO, SUPPORT_UNKNOWN].includes(status)) {
    return false;
  }
  setSupport(status, 'gm');
  if (status !== SUPPORT_UNKNOWN) {
    removeCheckMacro();
  }
  return true;
}

/**
 * Describes the support status in words.
 *
 * @returns {string} Text.
 */
export function statusText() {
  const { status, at } = getSupport();
  const word = tr(`support.${status}`);
  if (!at || status === SUPPORT_UNKNOWN) {
    return word;
  }
  return tr('support.since', { status: word, date: new Date(at).toISOString().slice(0, 10) });
}

/**
 * Builds the support line for the settings menu.
 *
 * @returns {string} HTML.
 */
export function supportLine() {
  const check = buildButton(tr('buttons.check'), `${COMMAND} check`);
  return `${rich('check.status', { status: statusText() })} ${check}`;
}
