// ————— SPELL SLOTS FOR SPELL TEMPLATES (--slot) —————
// `!smartaoe spell <name> --slot|3` spends a spell slot as --resource|lvl3_slots_expended does, and --slot|ask asks
// which one. Only the spell templates know a spell's level, so --slot is read here and not with the other options.

import { buildButton, buildButtonGrid, buildCard, buildSecondaryButton, chatText } from './chat.js';
import { COMMAND, scriptName } from './constants.js';
import { queryText, tr } from './text.js';

/** The highest level of spell slot. */
const MAX_LEVEL = 9;

/** How many unanswered questions are kept; the oldest are forgotten. */
const MAX_ASKS = 30;

/** The answers that spend no slot. */
const NO_SLOT = new Set(['none', 'no', '0']);

/** The slot levels a spell can be cast with. */
const levelsOf = (spell) => Array.from({ length: MAX_LEVEL + 1 - spell.level }, (_, i) => spell.level + i);

/**
 * The --slot parameter of a spell's button, asking which slot to use when the button is clicked.
 *
 * @param {object} spell - Template with a level.
 * @returns {string} The parameter.
 */
export const slotQuestion = function (spell) {
  const levels = levelsOf(spell).map((level) => `${queryText(tr('slots.level', { level }))},${level}`);
  return `--slot|?{${queryText(tr('slots.question', { name: spell.name }))}|${[
    ...levels,
    `${queryText(tr('slots.none'))},none`,
  ].join('|')}}`;
};

/**
 * Reads --slot from a spell template's extra parameters and puts the --resource it stands for in its place. The last
 * --slot counts, as with every other parameter.
 *
 * @param {string} extra - The parameters typed after the spell's name.
 * @param {object} spell - Template.
 * @returns {{params: string, ask: boolean, error: string}} The parameters without --slot, whether to ask which slot,
 *   and what is wrong with it.
 */
export const readSlot = function (extra, spell) {
  let slot;
  const parts = extra
    .replaceAll('<br/>\n', ' ')
    .split(/\s(?=--)/)
    .filter((part) => {
      const [option, value = ''] = part.split('|');
      if (option.trim().toLowerCase() !== '--slot') return true;
      slot = value.trim().toLowerCase();
      return false;
    });
  const answer = (more) => ({ params: parts.join(' '), ask: false, error: '', ...more });
  if (slot === undefined || NO_SLOT.has(slot)) return answer();
  if (slot === 'ask') return answer({ ask: spell.level !== undefined });
  if (spell.level === undefined) return answer({ error: tr('errors.slotNotUsed', { name: spell.name }) });
  const level = Number(slot);
  if (!levelsOf(spell).includes(level)) {
    return answer({ error: tr('errors.slotLevel', { name: spell.name, level: spell.level }) });
  }
  parts.push(`--resource|lvl${level}_slots_expended,1,${tr('slots.slots', { level })}`);
  return answer();
};

/** The questions waiting for an answer: id to the command that asked. They are forgotten when the sandbox restarts. */
const asks = new Map();
let nextAsk = 1;

/**
 * Asks which slot to use, for a command with --slot|ask, in a card with a button for each.
 *
 * @param {object} msg - The command, whose own rolls and selection are kept for the answer.
 * @param {object} spell - Template with a level.
 * @param {string} whisperString - Who to ask.
 * @param {string} [playerID] - The player who may answer, besides the GM.
 */
export const askForSlot = function (msg, spell, whisperString, playerID) {
  //the time makes an id from before a restart different from one after it
  const id = `${Date.now().toString(36)}-${nextAsk}`;
  nextAsk += 1;
  asks.set(id, { msg, playerID });
  if (asks.size > MAX_ASKS) asks.delete(asks.keys().next().value);
  const command = (answer) => `${COMMAND} slot ${id} ${answer}`;
  const buttons = [
    ...levelsOf(spell).map((level) => buildButton(tr('slots.level', { level }), command(level))),
    buildSecondaryButton(tr('slots.none'), command('none')),
  ];
  const body = `<div>${chatText(tr('slots.question', { name: spell.name }))}</div>${buildButtonGrid(buttons, 3)}`;
  sendChat(scriptName, `${whisperString} ${buildCard(spell.name, body)}`, null, { noarchive: true });
};

/**
 * Finds a question that is still waiting.
 *
 * @param {string} id - The question's id.
 * @returns {{msg: object, playerID: string}|undefined} The question.
 */
export const findAsk = (id) => asks.get(id);

/** Stops a question from being answered again. */
export const closeAsk = (id) => asks.delete(id);

/** Lets a question be answered again, when its AoE was not made after all. */
export const reopenAsk = (id, ask) => asks.set(id, ask);
