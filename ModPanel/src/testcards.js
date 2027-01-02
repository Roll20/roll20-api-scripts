// The test cards: one of each kind of card the Mod Panel for Roll20 extension
// handles, whispered to whoever asked for them (the GM, or a player when allowed).

import {
  broadcast,
  buildButton,
  buildButtonGrid,
  buildNote,
  buildSecondaryButton,
  whisper,
  whisperPlain,
} from './chat.js';
import { COMMAND, PLAIN_SENDER, STATUS_MAX, WIZARD_STEPS } from './constants.js';
import { rich, tr } from './text.js';
import { escapeHtml } from './utils.js';

// Counts per player, for the status and note cards (kept until the sandbox restarts).
const statusCounts = new Map();
const noteCounts = new Map();

// The text and choices of each wizard step.
const WIZARD = [
  { text: 'test.wizardSize', choices: ['small', 'large'] },
  { text: 'test.wizardColour', choices: ['red', 'blue'] },
  { text: 'test.wizardConfirm', choices: ['confirm'] },
];

/**
 * Adds one to a player's count and returns it.
 *
 * @param {Map<string, number>} counts Counts by player.
 * @param {string} playerId Roll20 player ID.
 * @returns {number} New count.
 */
function bump(counts, playerId) {
  const n = (counts.get(playerId) || 0) + 1;
  counts.set(playerId, n);
  return n;
}

/**
 * Returns a whole number from 1 to max, with Roll20's own dice when there.
 *
 * @param {number} max Highest value.
 * @returns {number} Number.
 */
function randomValue(max) {
  return typeof randomInteger === 'function' ? randomInteger(max) : max;
}

/**
 * Sends the test cards menu.
 *
 * @param {string} playerId Roll20 player ID.
 * @param {boolean} gm Whether the player is a GM (gets a Menu button).
 * @returns {void}
 */
export function sendTestMenu(playerId, gm) {
  const buttons = [
    buildButton(tr('buttons.wizard'), `${COMMAND} test wizard 1`),
    buildSecondaryButton(tr('buttons.status'), `${COMMAND} test status`),
    buildSecondaryButton(tr('buttons.note'), `${COMMAND} test note`),
    buildSecondaryButton(tr('buttons.plain'), `${COMMAND} test plain`),
    buildSecondaryButton(tr('buttons.public'), `${COMMAND} test public`),
  ];
  if (gm) {
    buttons.push(buildSecondaryButton(tr('buttons.menu'), COMMAND));
  }
  whisper(
    playerId,
    tr('titles.test'),
    [`<div>${escapeHtml(tr('test.intro'))}</div>`, buildButtonGrid(buttons, 2)],
    {
      key: 'test',
    }
  );
}

/**
 * Sends one wizard step, or the finished card after the last step. Every
 * card has the key "wizard", so each replaces the one before in the panel.
 *
 * @param {string} playerId Roll20 player ID.
 * @param {number} step Step, from 1; past the last step means done.
 * @returns {void}
 */
export function sendWizard(playerId, step) {
  const title = tr('titles.wizard');
  if (step > WIZARD_STEPS) {
    whisper(
      playerId,
      title,
      [
        `<div>${rich('test.wizardDone')}</div>`,
        buildButtonGrid([buildButton(tr('buttons.startAgain'), `${COMMAND} test wizard 1`)], 1),
      ],
      { key: 'wizard' }
    );
    return;
  }
  const { text, choices } = WIZARD[step - 1];
  const next = `${COMMAND} test wizard ${step + 1}`;
  const buttons = choices.map((c) => buildButton(tr(`buttons.${c}`), next));
  buttons.push(buildSecondaryButton(tr('buttons.cancel'), `${COMMAND} test cancel`));
  whisper(
    playerId,
    title,
    [
      `<div>${escapeHtml(tr('test.wizardStep', { step, steps: WIZARD_STEPS, text: tr(text) }))}</div>`,
      buildButtonGrid(buttons, 2),
      buildNote(tr('test.wizardKeyNote')),
    ],
    { key: 'wizard' }
  );
}

/**
 * Sends the cancelled wizard card (same key, so it replaces the current step).
 *
 * @param {string} playerId Roll20 player ID.
 * @returns {void}
 */
export function sendWizardCancelled(playerId) {
  whisper(
    playerId,
    tr('titles.wizard'),
    [
      `<div>${escapeHtml(tr('test.wizardCancelled'))}</div>`,
      buildButtonGrid([buildButton(tr('buttons.startAgain'), `${COMMAND} test wizard 1`)], 1),
    ],
    { key: 'wizard' }
  );
}

/**
 * Sends the status card. It has the key "status", so Refresh replaces it.
 *
 * @param {string} playerId Roll20 player ID.
 * @returns {void}
 */
export function sendStatus(playerId) {
  const count = bump(statusCounts, playerId);
  whisper(
    playerId,
    tr('titles.status'),
    [
      `<div>${rich('test.status', { value: randomValue(STATUS_MAX), max: STATUS_MAX, count })}</div>`,
      buildButtonGrid([buildButton(tr('buttons.refresh'), `${COMMAND} test status`)], 1),
      buildNote(tr('test.statusNote')),
    ],
    { key: 'status' }
  );
}

/**
 * Sends a note. Notes have no key, so they stack in the panel.
 *
 * @param {string} playerId Roll20 player ID.
 * @returns {void}
 */
export function sendNote(playerId) {
  const count = bump(noteCounts, playerId);
  whisper(playerId, tr('titles.note'), `<div>${escapeHtml(tr('test.note', { count }))}</div>`);
}

/**
 * Sends two unmarked whispers from a second sender, kept in the chat archive,
 * for the extension's any-Mod setting and sender lists. Roll20 leaves out the
 * sender's name on the second one.
 *
 * @param {string} playerId Roll20 player ID.
 * @returns {void}
 */
export function sendPlain(playerId) {
  whisperPlain(playerId, escapeHtml(tr('test.plainFirst', { sender: PLAIN_SENDER })));
  whisperPlain(playerId, escapeHtml(tr('test.plainSecond')));
}

/**
 * Sends a public message with no marker: the extension moves it only when set to
 * include Mods' public messages.
 *
 * @returns {void}
 */
export function sendPublic() {
  broadcast(tr('titles.publicCard'), `<div>${escapeHtml(tr('test.publicBody'))}</div>`);
}
