// ————— RESOURCES (SPELL SLOTS, KI AND SO ON) —————
// What an AoE costs its caster (--resource, or --slot on a spell template): paid once the AoE is drawn, and offered
// back when the AoE goes before it was triggered.

import { buildButton, buildButtonGrid, buildMessageCard, chatText, sayError, sayLine } from './chat.js';
import { COMMAND, scriptName } from './constants.js';
import { getCaller } from './help.js';
import { readCharacterValue } from './parsing.js';
import { getState } from './state.js';
import { tr } from './text.js';
import { isNumber } from './utils.js';

/** The name D&D 5e sheets give the spell slots of a level. */
const SLOT_NAME = /^lvl(\d)_slots_expended$/i;

/** How many offers to give something back are kept; the oldest are forgotten. */
export const MAX_GIVE_BACK = 30;

/**
 * The --resourceLimit to use. 2024 (Beacon) spell slots count the slots used, so lvlN_slots_expended with no limit
 * uses the sheet's slot total.
 *
 * @param {string} charID - Caster's character id.
 * @param {object} resource - The resource as readCharacterValue found it.
 * @param {object} o - AoE options (resourceName, resourceLimit).
 * @returns {Promise<string>} The limit as written, '' for none.
 */
const defaultResourceLimit = async function (charID, resource, o) {
  //2014 sheets keep lvlN_slots_expended as a legacy attribute holding the slots left, so they still count down
  const slotMatch = resource.sheetName && SLOT_NAME.exec(o.resourceName);
  if (o.resourceLimit === '' && slotMatch) {
    const slotTotalName = `lvl${slotMatch[1]}_slots_total`;
    if (await readCharacterValue(charID, slotTotalName)) return slotTotalName;
  }
  return o.resourceLimit;
};

/**
 * Reads the limit of a resource that counts up: a number, "max" (the resource's own max) or another attribute.
 *
 * @param {string} charID - Caster's character id.
 * @param {object} resource - The resource as readCharacterValue found it.
 * @param {object} o - AoE options (resourceName, resourceLimit, resourceAlias).
 * @param {Function} whisperResource - Whispers the caller.
 * @returns {Promise<{ok: boolean, limit: (number|undefined)}>} ok is false when the limit cannot be read.
 */
const readResourceLimit = async function (charID, resource, o, whisperResource) {
  const resourceLimit = await defaultResourceLimit(charID, resource, o);
  if (resourceLimit === '') {
    return { ok: true, limit: undefined };
  }
  let rawLimit = resourceLimit;
  if (!isNumber(Number(resourceLimit))) {
    const ownName = resource.attr ? resource.attr.get('name') : resource.sheetName;
    const limitValue =
      resourceLimit.toLowerCase() === 'max'
        ? await readCharacterValue(charID, ownName, 'max')
        : await readCharacterValue(charID, resourceLimit);
    rawLimit = limitValue ? limitValue.raw : undefined;
  }
  const limit = Number.parseFloat(rawLimit);
  if (!isNumber(limit)) {
    const shown = rawLimit ? ` (${rawLimit})` : '';
    whisperResource(tr('errors.resourceLimit', { alias: o.resourceAlias, limit: resourceLimit, shown }), true);
    return { ok: false, limit: undefined };
  }
  return { ok: true, limit };
};

/**
 * Writes a resource's new value: to the legacy attribute, or to the sheet item on Beacon sheets.
 *
 * @param {string} charID - Caster's character id.
 * @param {object} resource - The resource as readCharacterValue found it.
 * @param {number} newVal - The new value.
 * @param {object} o - AoE options (resourceName, resourceAlias).
 * @param {Function} whisperResource - Whispers the caller.
 * @param {string} [errorKey] - Text for a sheet that would not take it.
 * @returns {Promise<boolean>} False when the sheet would not take it.
 */
const writeResource = async function (charID, resource, newVal, o, whisperResource, errorKey = 'errors.resourceWrite') {
  if (resource.attr) {
    resource.attr.set('current', newVal);
    return true;
  }
  try {
    await setSheetItem(charID, resource.sheetName, newVal, 'current', { allowThrow: true });
    return true;
  } catch (err) {
    whisperResource(tr(errorKey, { alias: o.resourceAlias, name: o.resourceName }), true);
    log(`${scriptName}: setSheetItem failed for ${o.resourceName}: ${err?.message ? err.message : err}`);
    return false;
  }
};

/**
 * Works out what the caster's --resource (a spell slot, ki and so on) costs, counting down to 0 or, with a limit,
 * up to it. Spends nothing. Whispers the reason when there is not enough.
 *
 * @param {object} oTok - Caster token.
 * @param {object} o - AoE options.
 * @param {Function} whisperResource - Whispers the caller.
 * @returns {Promise<object|undefined>} charID, resource, newVal, countsUp and the spent message; empty when there is
 *   nothing to spend, undefined when the AoE must not be made.
 */
const priceResource = async function (oTok, o, whisperResource) {
  //a cost of 0, such as "no slot" in a macro's question, spends nothing and says nothing
  if (o.resourceName === '' || o.resourceCost === 0) {
    return {};
  }
  const oChar = getObj('character', oTok.get('represents'));
  if (!oChar) {
    return {};
  }
  const charID = oChar.get('_id');
  //legacy attribute object, or a sheet item on Beacon sheets (e.g. D&D 2024)
  const resource = await readCharacterValue(charID, o.resourceName);
  if (!resource) {
    whisperResource(tr('errors.resourceMissing', { name: o.resourceName }), true);
    return undefined;
  }
  const current = Number.parseFloat(resource.raw);
  if (!isNumber(current)) {
    whisperResource(tr('errors.resourceNotNumber', { name: o.resourceName, value: resource.raw }), true);
    return undefined;
  }
  const { ok, limit } = await readResourceLimit(charID, resource, o, whisperResource);
  if (!ok) {
    return undefined;
  }

  const alias = o.resourceAlias;
  const countsUp = limit !== undefined;
  const newVal = countsUp ? current + o.resourceCost : current - o.resourceCost;
  if (countsUp && newVal > limit) {
    whisperResource(tr('errors.notEnoughUp', { alias, current, limit, cost: o.resourceCost }), true);
    return undefined;
  }
  if (!countsUp && newVal < 0) {
    whisperResource(tr('errors.notEnoughDown', { alias, current, cost: o.resourceCost }), true);
    return undefined;
  }
  const spent = countsUp
    ? tr('messages.resourceSpentUp', { alias, cost: o.resourceCost, value: newVal, limit })
    : tr('messages.resourceSpentDown', { alias, cost: o.resourceCost, value: newVal });
  return { charID, resource, newVal, countsUp, spent };
};

/** The spend that is running or waiting for each character's resource, so two spends never overlap. */
const resourceQueues = new Map();

/**
 * Runs a resource's look-and-spend once every earlier one for the same resource has finished, so two AoEs cast at
 * the same moment cannot both take the last use: the second sees what the first left.
 *
 * @param {string} key - Character id and resource name.
 * @param {Function} run - Resolves to the spend's result.
 * @returns {Promise<*>} What run resolved to.
 */
const queueResource = function (key, run) {
  const result = (resourceQueues.get(key) ?? Promise.resolve()).then(run);
  const settled = result.catch(() => false);
  resourceQueues.set(key, settled);
  settled.then(() => {
    if (resourceQueues.get(key) === settled) resourceQueues.delete(key);
  });
  return result;
};

/**
 * Makes the resource functions for one AoE.
 *
 * @param {object} oTok - Caster token.
 * @param {object} o - AoE options.
 * @param {string} whisperString - Whisper prefix for the caller.
 * @returns {{check: Function, spend: Function}} check resolves to false, and spend to undefined, when the AoE must not
 *   be made (the reason is whispered). check spends nothing; spend looks at the value again, in case it has changed
 *   since, and waits for any other spend of the same resource to finish first. It resolves to { spent }: what was
 *   spent, for giving it back, or undefined when nothing was.
 */
export const resourceFor = function (oTok, o, whisperString) {
  const whisperResource = (msgText, isError = false) => (isError ? sayError : sayLine)(whisperString, msgText);
  const price = () => priceResource(oTok, o, whisperResource);
  return {
    check: async () => (await price()) !== undefined,
    spend: () =>
      queueResource(`${oTok.get('represents')}|${o.resourceName.toLowerCase()}`, async () => {
        const cost = await price();
        if (cost?.resource === undefined) {
          return cost && {}; //nothing to spend, or not enough
        }
        const { charID, resource, newVal, countsUp } = cost;
        if (!(await writeResource(charID, resource, newVal, o, whisperResource))) {
          return undefined;
        }
        whisperResource(cost.spent);
        return {
          spent: { charID, name: o.resourceName, cost: o.resourceCost, alias: o.resourceAlias, countsUp },
        };
      }),
  };
};

/**
 * Whispers the caster an offer to give back what an AoE cost, for each AoE that is going before it was triggered. It is
 * not done without asking: an area that lasts, such as Darkness, is removed this way when its spell ends too.
 *
 * @param {object[]} links - The AoE links being removed.
 */
export const offerGiveBack = function (links) {
  links
    .filter((link) => link.spent)
    .forEach((link) => {
      const s = getState();
      s.giveBack ??= { next: 1, offers: [] };
      const { giveBack } = s;
      const { alias, cost, name } = link.spent;
      const id = `g${giveBack.next}`;
      giveBack.next += 1;
      giveBack.offers.push({ ...link.spent, id, playerID: link.casterPlayerID });
      giveBack.offers.splice(0, giveBack.offers.length - MAX_GIVE_BACK);
      const label = tr(SLOT_NAME.test(name) ? 'buttons.giveBackSlot' : 'buttons.giveBack');
      const html = buildMessageCard(
        `<div>${chatText(tr('messages.notTriggered', { alias, cost }))}</div>` +
          buildButtonGrid([buildButton(label, `${COMMAND} giveback ${id}`)], 1),
      );
      sendChat(scriptName, `${link.whisperString || '/w gm'} ${html}`, null, { noarchive: true });
    });
};

/**
 * The most a resource that counts down can hold: its own max, or for spell slots the sheet's total.
 *
 * @param {object} offer - What was spent (charID, name).
 * @param {object} resource - The resource as readCharacterValue found it.
 * @returns {Promise<number>} The most, or Infinity when the sheet does not say.
 */
const mostOf = async function ({ charID, name }, resource) {
  const max = resource.attr ? Number.parseFloat(resource.attr.get('max')) : Number.NaN;
  if (max > 0) return max;
  const slot = SLOT_NAME.exec(name);
  const total = slot ? Number.parseFloat((await readCharacterValue(charID, `lvl${slot[1]}_slots_total`))?.raw) : 0;
  return total > 0 ? total : Infinity;
};

/**
 * Gives back what an AoE cost. A rest since then may have given it back already, so a resource never goes past where
 * it started.
 *
 * @param {object} offer - What was spent.
 * @param {string} whisperString - Whisper prefix for the caller.
 * @returns {Promise<boolean>} False when the sheet would not take it.
 */
const giveBack = async function (offer, whisperString) {
  const { charID, name, cost, alias, countsUp } = offer;
  const resource = await readCharacterValue(charID, name);
  const current = Number.parseFloat(resource?.raw);
  if (!isNumber(current)) {
    sayError(whisperString, tr('errors.resourceMissing', { name }));
    return false;
  }
  const newVal = countsUp
    ? Math.max(Math.min(current, 0), current - cost)
    : Math.min(current + cost, Math.max(current, await mostOf(offer, resource)));
  if (newVal === current) {
    sayLine(whisperString, tr('messages.nothingToGiveBack', { alias }));
    return true;
  }
  const say = (text) => sayError(whisperString, text);
  const names = { resourceName: name, resourceAlias: alias };
  if (!(await writeResource(charID, resource, newVal, names, say, 'errors.giveBackWrite'))) {
    return false;
  }
  sayLine(whisperString, tr('messages.gaveBack', { alias, cost: Math.abs(newVal - current) }));
  return true;
};

/**
 * Handles `!smartaoe giveback <offer>`, the button of an AoE that went before it was triggered. It works once.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handleGiveBackCommand = async function (msg) {
  const { whisperString } = getCaller(msg, '/w gm');
  const id = msg.content.trim().split(/\s+/)[2];
  const offers = getState().giveBack?.offers ?? [];
  const offer = offers.find((one) => one.id === id);
  if (!offer) {
    sayError(whisperString, tr('errors.giveBackGone'));
    return;
  }
  if (msg.playerid !== 'API' && !playerIsGM(msg.playerid) && msg.playerid !== offer.playerID) {
    sayError(whisperString, tr('errors.casterOnly'));
    return;
  }
  //taken off the list before anything is waited for, so a second click finds nothing
  offers.splice(offers.indexOf(offer), 1);
  const done = await queueResource(`${offer.charID}|${offer.name.toLowerCase()}`, () => giveBack(offer, whisperString));
  if (!done) offers.push(offer); //the button still works after a failed try
};
