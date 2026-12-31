// ————— !smartaoe —————

import { sayError, sayLine } from './chat.js';
import { tr } from './text.js';
import { defaultControlTokName, RETICLES, scriptName } from './constants.js';
import { addStatusMarkers } from './damage.js';
import { smartAoE_handleTokenChange } from './events.js';
import { getCaller } from './help.js';
import { chooseLayer, raiseControlTokens } from './layering.js';
import { makeAoELink } from './links.js';
import { readAoeOptions } from './options.js';
import { getCharacterFromName, getSheetValue, parseArgs, readCharacterValue, sheetValueToString } from './parsing.js';
import { buildSquarePath, createPath, spawnTokenAtXY } from './paths.js';
import { getCleanImgsrc, pt } from './points.js';
import { getConfig } from './state.js';
import { gridIncrementOf, isNumber, modifyTurnTracker, playJukeboxTrack, removeToken } from './utils.js';

/**
 * Converts an `--offset` value from grid squares to pixels. On a token bigger than one square the offset is
 * measured from the token's edge, so half the token's size is added in the offset's direction.
 *
 * @param {number} offset - Offset in grid squares (may be negative).
 * @param {number} size - Origin token width or height in pixels.
 * @param {number} gridIncrement - Page snapping increment.
 * @returns {number} Offset in pixels.
 */
export const offsetToPixels = function (offset, size, gridIncrement) {
  const px = offset * 70 * gridIncrement;
  if (size <= 70 * gridIncrement || offset === 0) return px;
  return offset > 0 ? px + size / 2 : px - size / 2;
};

/**
 * The pages to look for a caster on, best first: the GM's own page, or the page the player was sent to, then the
 * page with the player ribbon.
 *
 * @param {string} playerID - Who cast the AoE.
 * @returns {string[]} Page ids.
 */
const casterPages = function (playerID) {
  const own = playerIsGM(playerID)
    ? getObj('player', playerID)?.get('_lastpage')
    : Campaign().get('playerspecificpages')?.[playerID];
  return [...new Set([own, Campaign().get('playerpageid')].filter(Boolean))];
};

/**
 * Finds the token of a character given with --selectedID. A selected token of that character always wins, so one of
 * several tokens that share a character can be picked. Several with none selected is an error, not a guess.
 *
 * @param {string} charID - Character id.
 * @param {object} msg - Roll20 chat message (for the selection).
 * @param {string} playerID - Who cast the AoE.
 * @returns {{oTok: (object|undefined), error: (string|undefined)}} The token, or why there is none.
 */
const findCharacterToken = function (charID, msg, playerID) {
  const chosen = (msg.selected || [])
    .filter((s) => s._type === 'graphic')
    .map((s) => getObj('graphic', s._id))
    .find((tok) => tok?.get('represents') === charID);
  if (chosen) {
    return { oTok: chosen };
  }
  const seesHidden = playerIsGM(playerID);
  for (const pageID of casterPages(playerID)) {
    const tokens = findObjs({ _pageid: pageID, _type: 'graphic', represents: charID }).filter(
      (tok) => seesHidden || tok.get('layer') !== 'gmlayer',
    );
    if (tokens.length > 1) {
      const name = getObj('character', charID)?.get('name') ?? '';
      return { error: tr('errors.manyTokens', { name, count: tokens.length }) };
    }
    if (tokens.length === 1) {
      return { oTok: tokens[0] };
    }
  }
  return { error: tr('errors.noOrigin') };
};

/**
 * Finds the caster given with --selectedID, which can be a token or a character id. Says why when there is none.
 *
 * @param {string} id - Token or character id.
 * @param {object} msg - Roll20 chat message (for the selection).
 * @param {string} playerID - Who cast the AoE.
 * @param {string} whisperString - Who to tell, from getCaller.
 * @returns {object|undefined} The caster's token, or undefined.
 */
const findCaster = function (id, msg, playerID, whisperString) {
  const token = getObj('graphic', id);
  if (token) {
    return token;
  }
  const { oTok, error } = findCharacterToken(id, msg, playerID);
  if (!oTok) {
    sayError(whisperString, error);
  }
  return oTok;
};

/**
 * Reads a save DC from the caster's sheet. The live sheet is read before any attribute, which can be a leftover from
 * another sheet.
 *
 * @param {object} oTok - The caster's token.
 * @param {string} name - Name of the value, such as spell_save_dc.
 * @returns {Promise<number>} The DC, or NaN when there is none.
 */
const sheetDC = async function (oTok, name) {
  const charID = oTok.get('represents');
  if (!charID) return Number.NaN;
  const live = await getSheetValue(charID, name);
  const raw = live ? sheetValueToString(live.value) : (await readCharacterValue(charID, name))?.raw;
  return Number.parseInt(raw);
};

/**
 * Settles the save DC of an AoE. --dc may name a value on the caster's sheet. A DC that is blank, not a number or 0 is
 * refused when a save is rolled: every target would fail, or every target would pass, without anybody asking for it.
 *
 * @param {object} o - AoE options (DC, dcAttr, dcGiven, noSave); DC is filled in.
 * @param {object} oTok - The caster's token.
 * @returns {Promise<string|undefined>} What is wrong with the DC, or undefined when it can be used.
 */
const readSaveDC = async function (o, oTok) {
  if (o.noSave || !o.dcGiven) {
    //no save is rolled, so whatever --dc says does not matter
    if (Number.isNaN(o.DC)) o.DC = 0;
    return undefined;
  }
  if (o.dcAttr) {
    o.DC = await sheetDC(oTok, o.dcAttr);
    return o.DC > 0 ? undefined : tr('errors.saveDCSheet', { name: o.dcAttr, caster: oTok.get('name') });
  }
  //a typed DC below 0 is a way to have every target pass
  return o.DC ? undefined : tr('errors.saveDC');
};

/**
 * Finds the caster (origin) token and who controls the AoE: from the selection or --selectedID when a player sends
 * the command, or from --selectedID and --playerID when another Mod does. Whispers the reason when it cannot.
 *
 * @param {object} msg - Roll20 chat message.
 * @param {object} o - AoE options (may be given the player's colours).
 * @param {object} caller - who and whisperString from getCaller.
 * @returns {{oTok: object, who: string, controlledby: string}|undefined} The caster, or undefined.
 */
const findOrigin = function (msg, o, caller) {
  const { who, whisperString } = caller;
  //a selection may hold drawings too (such as an earlier AoE's template): the caster is the first token in it
  const selectedToken = (msg.selected || []).find((s) => s._type === 'graphic');
  if (o.selectedID === undefined && selectedToken === undefined) {
    sayError(whisperString, tr('errors.selectCaster'));
    return undefined;
  }
  if ('API' === msg.playerid) {
    //SmartAoE WAS CALLED BY ANOTHER API SCRIPT
    if (o.playerID === undefined || o.selectedID === undefined) {
      sayError('/w gm', tr('errors.apiNeedsIds'));
      return undefined;
    }
    const p = getObj('player', o.playerID);
    if (!p) {
      sayError('/w gm', tr('errors.apiNoPlayer', { id: o.playerID, sample: '${playerid}' }));
      return undefined;
    }
    if (o.getFillColor) {
      o.aoeColor = p.get('color') + '50';
    }
    if (o.getOutlineColor) {
      o.aoeOutlineColor = p.get('color');
    }
    const caster = findCaster(o.selectedID, msg, o.playerID, '');
    return caster && { oTok: caster, who: p.get('_displayname'), controlledby: o.playerID };
  }

  //SmartAoE WAS CALLED DIRECTLY BY A PLAYER VIA CHAT. Get values from msg *IF* they weren't explicitly passed
  //controlledby decides who can move the control token
  const controlledby = o.playerID === undefined ? msg.playerid : o.playerID;
  const oTok = findCaster(o.selectedID ?? selectedToken._id, msg, controlledby, whisperString);
  return oTok && { oTok, who, controlledby };
};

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
  const slotMatch = resource.sheetName && /^lvl(\d)_slots_expended$/i.exec(o.resourceName);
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
 * @returns {Promise<boolean>} False when the sheet would not take it.
 */
const writeResource = async function (charID, resource, newVal, o, whisperResource) {
  if (resource.attr) {
    resource.attr.set('current', newVal);
    return true;
  }
  try {
    await setSheetItem(charID, resource.sheetName, newVal, 'current', { allowThrow: true });
    return true;
  } catch (err) {
    whisperResource(tr('errors.resourceWrite', { alias: o.resourceAlias, name: o.resourceName }), true);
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
 * @returns {Promise<object|undefined>} charID, resource, newVal and the spent message; empty when there is nothing to
 *   spend, undefined when the AoE must not be made.
 */
const priceResource = async function (oTok, o, whisperResource) {
  if (o.resourceName === '') {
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
  return { charID, resource, newVal, spent };
};

/** The spend that is running or waiting for each character's resource, so two spends never overlap. */
const resourceQueues = new Map();

/**
 * Runs a resource's look-and-spend once every earlier one for the same resource has finished, so two AoEs cast at
 * the same moment cannot both take the last use: the second sees what the first left.
 *
 * @param {string} key - Character id and resource name.
 * @param {Function} run - Resolves to the spend's result.
 * @returns {Promise<boolean>} What run resolved to.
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
 * @returns {{check: Function, spend: Function}} Both resolve to false when the AoE must not be made (the reason is
 *   whispered). check spends nothing; spend looks at the value again, in case it has changed since, and waits for
 *   any other spend of the same resource to finish first.
 */
const resourceFor = function (oTok, o, whisperString) {
  const whisperResource = (msgText, isError = false) => (isError ? sayError : sayLine)(whisperString, msgText);
  const price = () => priceResource(oTok, o, whisperResource);
  return {
    check: async () => (await price()) !== undefined,
    spend: () =>
      queueResource(`${oTok.get('represents')}|${o.resourceName.toLowerCase()}`, async () => {
        const cost = await price();
        if (cost?.resource === undefined) {
          return cost !== undefined; //nothing to spend, or not enough
        }
        if (!(await writeResource(cost.charID, cost.resource, cost.newVal, o, whisperResource))) {
          return false;
        }
        whisperResource(cost.spent);
        return true;
      }),
  };
};

/**
 * Converts a radius or wall width written with a unit ("6u", "30ft") into pixels using the page's grid and scale.
 *
 * @param {number} value - The number as written.
 * @param {string} unit - Its unit, or '' when it is already in pixels.
 * @param {number} gridIncrement - Page snapping increment (0 on a gridless map).
 * @param {number} scale - Page scale number (units per square).
 * @param {string} whisperString - Whisper prefix, for the gridless "u" warning.
 * @returns {number} The value in pixels.
 */
const toPixels = function (value, unit, gridIncrement, scale, whisperString) {
  if (unit === '') {
    return value;
  }
  if (gridIncrement !== 0) {
    return unit === 'u' ? value * 70 * gridIncrement : (value * 70 * gridIncrement) / scale;
  }
  //gridless map, only use page settings
  if (unit === 'u') {
    sayLine(whisperString, tr('messages.gridlessUnits'));
    return value;
  }
  return (value * 70) / scale;
};

/** Whether an --aoeType is a circle or a square, the shapes that can float, show an image or have a --size. */
const isCircleOrSquare = (aoeType) => ['circle', 'PFcircle', 'square'].includes(aoeType);

/** How many grid squares wide a circle or square is, to the nearest one. On a gridless map there are none. */
const squaresWide = (o, gridIncrement) => (gridIncrement === 0 ? 0 : Math.round((o.radius * 2) / (70 * gridIncrement)));

/**
 * Whether a floating circle or square is centred on a grid intersection: one with a --size when it is an even number
 * of squares wide, and one with a --radius when it is bigger than one square.
 *
 * @param {object} o - AoE options, with the radius in pixels.
 * @param {number} gridIncrement - Page snapping increment (0 on a gridless map).
 * @returns {boolean} True when its control token goes on an intersection.
 */
const isCentredOnIntersection = function (o, gridIncrement) {
  if (!o.sized) {
    return o.radius > 35 / gridIncrement;
  }
  const squares = squaresWide(o, gridIncrement);
  return squares > 0 && squares % 2 === 0;
};

/**
 * Decides --forceIntersection when the command did not: an even-width wall, and some floating circles and squares
 * (isCentredOnIntersection), snap their control tokens to grid intersections.
 *
 * @param {object} o - AoE options (changed in place).
 * @param {number} gridIncrement - Page snapping increment.
 */
const defaultForceIntersection = function (o, gridIncrement) {
  if (o.forceIntersection !== undefined) {
    return;
  }
  if (o.aoeType === 'wall') {
    //If wall width is even number of squares, ControlToks should snap to intersection
    const wallWidthSquares = o.wallWidth / (70 * gridIncrement);
    o.forceIntersection = wallWidthSquares % 2 === 0;
    if (o.forceIntersection) {
      o.isDrawing = true;
    }
  } else if (o.aoeFloat === true && isCircleOrSquare(o.aoeType) && isCentredOnIntersection(o, gridIncrement)) {
    o.forceIntersection = true;
    o.isDrawing = true;
  }
};

/**
 * Draws the first square of the AoE. Its place under the tokens is seen to once the AoE is recorded (layering.js).
 *
 * @param {object[]} controlToks - Control token(s); a wall has two.
 * @param {object} o - AoE options.
 * @param {string} pageID - Page id.
 * @param {number} gridIncrement - Page snapping increment.
 * @returns {object|undefined} The path, or undefined when Roll20 did not make it.
 */
const drawFirstSquare = function (controlToks, o, pageID, gridIncrement) {
  const square = 70 * gridIncrement;
  const path = createPath({
    pathstring: buildSquarePath(35 * gridIncrement),
    pageID,
    layer: o.aoeLayer,
    fillColor: o.aoeColor,
    strokeColor: o.gridColor,
    strokeWidth: 2,
    height: square,
    width: square,
    left: controlToks[0].get('left'),
    top: controlToks[0].get('top'),
  });
  if (!path) {
    return undefined;
  }
  return path;
};

/**
 * Records the AoE in state and draws it at once when the caster is its own control token (--controlTokName|self).
 *
 * @param {object} oTok - Caster token.
 * @param {object} o - AoE options.
 * @param {object} ctx - pageID, gridIncrement, whisperString and spend (pays for the AoE).
 * @returns {Promise<boolean>} False when the AoE was not made (the reason is whispered).
 */
const createSelfAoE = async function (oTok, o, ctx) {
  const controlTok = getObj('graphic', oTok.get('_id'));
  const path = drawFirstSquare([controlTok], o, ctx.pageID, ctx.gridIncrement);
  if (!path) {
    sayError(ctx.whisperString, tr('errors.createFailed'));
    return false;
  }
  if (!(await ctx.spend())) {
    path.remove();
    return false;
  }
  //Possibly add a value to the turn tracker (only now that the AoE has been drawn)
  if (o.turnName !== '') {
    modifyTurnTracker('add', o.turnName, o.turnValue, o.turnFormula, oTok.get('_id'), ctx.pageID, o.linkTurnToToken);
  }
  makeAoELink({
    ...o,
    controlTokID: controlTok.get('_id'),
    originPt: new pt(oTok.get('left'), oTok.get('top')),
    originTokID: oTok.get('_id'),
    pathID: path.get('_id'),
    pageID: controlTok.get('_pageid'),
    whisperString: ctx.whisperString,
  });
  //Immediately trigger a "change:graphic" event on the origin/controlTok to generate the AoE
  smartAoE_handleTokenChange(controlTok, controlTok);
  return true;
};

/**
 * The reticle image for the AoE's colour: --controlTokColor, or the setting's. Only SmartAoE's own control token has
 * colours; another character's token keeps its own look.
 *
 * @param {object} o - AoE options.
 * @returns {string|undefined} Image address, or undefined to keep the default token's image.
 */
const reticleFor = (o) =>
  o.controlTokName.toLowerCase() === defaultControlTokName.toLowerCase()
    ? RETICLES[o.controlTokColor ?? getConfig().controlTokColor]
    : undefined;

/**
 * Spawns the control token(s) from the --controlTokName character's default token, draws the first square and
 * records the AoE in state. A wall gets two control tokens, the second being its origin.
 *
 * @param {object} defaultToken - The character's default token (JSON text).
 * @param {object} origin - The caster: oTok, who and controlledby.
 * @param {object} o - AoE options.
 * @param {object} ctx - pageID, gridIncrement, whisperString, spend (pays for the AoE) and the spawn point (spawnX,
 *   spawnY).
 * @returns {Promise<boolean>} False when the AoE was not made (the reason is whispered).
 */
const spawnControlAoE = async function (defaultToken, origin, o, ctx) {
  let { spawnX, spawnY } = ctx;
  let numSpawns = 1;
  if (o.aoeType === 'wall') {
    numSpawns = 2;
    if (o.forceIntersection === true) {
      //for even width walls that snap to intersections, we will pre-snap them to the lower right corner
      spawnX = spawnX + 35 * ctx.gridIncrement;
      spawnY = spawnY + 35 * ctx.gridIncrement;
    }
  }

  const controlToks = await spawnTokenAtXY({
    who: origin.who,
    tokenJSON: defaultToken,
    pageID: ctx.pageID,
    spawnX,
    spawnY,
    size: o.controlTokSize,
    controlledby: origin.controlledby,
    isDrawing: o.isDrawing,
    currentSideNew: o.controlTokSide,
    image: reticleFor(o),
    tooltip: o.tooltip,
    numSpawns,
  });
  if (!controlToks || controlToks.length === 0) {
    return false; //spawnTokenAtXY has already whispered the reason
  }

  const removeControlToks = () => controlToks.forEach((tok) => removeToken(tok.get('_id')));
  const path = drawFirstSquare(controlToks, o, ctx.pageID, ctx.gridIncrement);
  if (!path) {
    removeControlToks();
    sayError(ctx.whisperString, tr('errors.createFailed'));
    return false;
  }
  if (!(await ctx.spend())) {
    path.remove();
    removeControlToks();
    return false;
  }
  //Possibly add a value to the turn tracker (only now that the AoE has been drawn)
  if (o.turnName !== '') {
    const turnTokID = controlToks[0].get('_id');
    modifyTurnTracker('add', o.turnName, o.turnValue, o.turnFormula, turnTokID, ctx.pageID, o.linkTurnToToken);
  }

  //a wall's origin is the second control token spawned
  const originTok = controlToks.length > 1 ? controlToks[1] : origin.oTok;
  makeAoELink({
    ...o,
    controlTokID: controlToks[0].get('_id'),
    originPt: new pt(originTok.get('left'), originTok.get('top')),
    originTokID: originTok.get('_id'),
    pathID: path.get('_id'),
    pageID: controlToks[0].get('_pageid'),
    whisperString: ctx.whisperString,
  });
  raiseControlTokens(state[scriptName].links.slice(-1));
  return true;
};

/**
 * Checks --aoeImage: only a circle or square can show one, and Roll20 lets Mods use only images from a Roll20 library.
 *
 * @param {object} o - AoE options (the image's address is tidied in place).
 * @param {string[]} errors - Problems found so far (added to).
 */
const checkImage = function (o, errors) {
  //Roll20 drops the link of a chat button whose command has a colon before any / ? or #, so an address may come
  //without its https://
  const address = /^\w+:\/\//.test(o.aoeImage) ? o.aoeImage : 'https://' + o.aoeImage;
  const image = /d20\.io\/images\//.test(address) ? getCleanImgsrc(address) : undefined;
  if (!isCircleOrSquare(o.aoeType)) {
    errors.push(tr('errors.imageShape'));
  } else if (image === undefined) {
    errors.push(tr('errors.imageSource'));
  } else {
    o.aoeImage = image;
  }
};

/**
 * Checks the options that do not depend on the page: the offset, and whether there is a save. With no --saveFormula
 * and no --noSave, each target used to send an empty roll that Roll20 never answers, so the AoE silently did
 * nothing when triggered; it is now treated as no save (full damage to every target), like --noSave|true.
 *
 * @param {object} o - AoE options (changed in place).
 * @param {string[]} errors - Problems found so far (added to).
 */
const checkOptions = function (o, errors) {
  if (Number.isNaN(o.offsetX) || Number.isNaN(o.offsetY)) {
    errors.push(tr('errors.offsetNotNumber'));
  } else if (o.offsetX > 50 * 70 || o.offsetY > 50 * 70) {
    //In case the offset was entered in pixels
    errors.push(tr('errors.offsetRange'));
  }
  if (!o.noSave && o.saveFormula === '') {
    o.noSave = true;
    o.DC = 999999;
  }
  if (o.sized && !(isCircleOrSquare(o.aoeType) && o.radius > 0)) {
    errors.push(tr('errors.size'));
  }
  o.saveType = o.saveType || o.formulaType;
  if (o.aoeImage !== '') {
    checkImage(o, errors);
  }
};

/** Shapes whose fixed radius is measured from the caster's edge rather than its centre. */
const FROM_CASTER_EDGE = new Set(['square', 'circle', 'PFcircle', 'line']);

/**
 * Whether a point lies off the page.
 *
 * @param {object} page - Roll20 page.
 * @param {number} x - Left in pixels.
 * @param {number} y - Top in pixels.
 * @returns {boolean} True when the point is off the page.
 */
const offPage = function (page, x, y) {
  const pageWidth = Number.parseInt(page.get('width')) * 70; //page size in pixels
  const pageHeight = Number.parseInt(page.get('height')) * 70;
  return x < 0 || x > pageWidth || y < 0 || y > pageHeight;
};

/**
 * Whether --controlTokName|self can be used: only a floating circle or square with a radius in numbers.
 *
 * @param {object} o - AoE options.
 * @returns {boolean} True when the AoE may use the caster as its control token.
 */
const selfAllowed = (o) => isCircleOrSquare(o.aoeType) && o.aoeFloat === true && isNumber(o.radius);

/**
 * Whether a character's default token can be used. One made by hand in the journal often has none: Roll20 then gives
 * '' or 'null'.
 *
 * @param {*} defaultToken - The character's default token (JSON text).
 * @returns {boolean} True when it holds a token's settings.
 */
const isTokenJSON = function (defaultToken) {
  try {
    const token = JSON.parse(defaultToken);
    return token !== null && typeof token === 'object';
  } catch {
    return false;
  }
};

/**
 * Tells the GM how to give the control token's character a default token. A player who sent the command is told that
 * the GM knows. SmartAoE makes only its own character again, so only that one can be deleted to fix it.
 *
 * @param {string} name - The character's name.
 * @param {object} origin - The caster: who and controlledby.
 * @returns {void}
 */
const reportNoDefaultToken = function (name, origin) {
  const steps = ['errors.noDefaultToken'];
  if (name.toLowerCase() === defaultControlTokName.toLowerCase()) steps.push('errors.remakeCharacter');
  steps.push('errors.setDefaultToken');
  sayError('/w gm', steps.map((key) => tr(key, { name })).join(' '));
  if (origin.who && !playerIsGM(origin.controlledby)) {
    sayError(`/w "${origin.who}"`, tr('errors.gmToldNoToken', { name }));
  }
};

/**
 * Converts the AoE's sizes to pixels for the caster's page, checks where the control token goes, and creates the AoE:
 * around the caster for --controlTokName|self, otherwise with a control token spawned from the named character.
 *
 * @param {object} origin - The caster: oTok, who and controlledby.
 * @param {object} o - AoE options (sizes are converted in place).
 * @param {string} whisperString - Whisper prefix for the caller.
 * @param {Function} spend - Pays for the AoE once it is drawn; resolves to false when that cannot be done.
 * @returns {Promise<boolean>} False when the AoE was not made (the reason is whispered).
 */
const placeAoE = async function (origin, o, whisperString, spend) {
  const { oTok } = origin;
  o.casterPlayerID = origin.controlledby; //who, besides the GM, may use Apply all and Undo
  const pageID = oTok.get('pageid');
  const thePage = getObj('page', pageID);
  const scale = thePage.get('scale_number');
  //0 on a gridless map: sizes are then read from the page's scale, and nothing snaps to intersections by default
  const snapping = Number(thePage.get('snapping_increment'));
  const gridIncrement = gridIncrementOf(thePage);

  //convert user input to pixels using current grid size & origin token size
  const spawnX = oTok.get('left') + offsetToPixels(o.offsetX, oTok.get('width'), gridIncrement);
  const spawnY = oTok.get('top') + offsetToPixels(o.offsetY, oTok.get('height'), gridIncrement);
  if (offPage(thePage, spawnX, spawnY)) {
    sayError(whisperString, tr('errors.offMap'));
    return false;
  }

  o.radius = toPixels(o.radius, o.convertRadius, snapping, scale, whisperString);
  o.wallWidth = toPixels(o.wallWidth, o.convertWidth, snapping, scale, whisperString);
  const isSelf = o.controlTokName.toLowerCase() === 'self';
  //the caster is never moved to fit a --size
  if (!(o.sized && isSelf)) {
    defaultForceIntersection(o, snapping);
    //an odd --size covers whole squares only from the centre of one, wherever its control token is dropped
    if (o.sized && o.aoeFloat === true && o.forceIntersection !== true && squaresWide(o, snapping) % 2 === 1) {
      o.centreOnSquare = true;
    }
  }

  if (isSelf && !selfAllowed(o)) {
    sayError(whisperString, tr('errors.selfShape'));
    return false;
  }

  //a fixed radius is measured from the caster's edge, so a caster bigger than a square makes the AoE bigger; a --size
  //is the full width already
  if (o.radius !== 'variable' && !o.sized && (o.aoeFloat !== true || isSelf) && FROM_CASTER_EDGE.has(o.aoeType)) {
    o.radius = o.radius + oTok.get('width') / 2;
  }
  o.controlTokSize = o.controlTokSize * 70 * gridIncrement;

  const ctx = { pageID, gridIncrement, whisperString, spend, spawnX, spawnY };
  if (isSelf) {
    return createSelfAoE(oTok, o, ctx);
  }
  const spawnObj = getCharacterFromName(o.controlTokName);
  if (spawnObj === undefined) {
    sayError(whisperString, tr('errors.noControlCharacter', { name: o.controlTokName }));
    return false;
  }
  const defaultToken = await new Promise((resolve) => {
    spawnObj.get('_defaulttoken', resolve);
  });
  if (!isTokenJSON(defaultToken)) {
    reportNoDefaultToken(spawnObj.get('name'), origin);
    return false;
  }
  return spawnControlAoE(defaultToken, origin, o, ctx);
};

/**
 * Handles `!smartaoe {{ --param|value ... }}`. Reads the AoE definition, finds the caster token (selected or via
 * --selectedID/--playerID when called by another script), and checks any resource. It then spawns the control token(s)
 * from the controlTokName character's default token (or uses the caster for "self"), draws the first square, spends
 * the resource and stores the link in state. Also applies a caster condition and plays the spawn sound.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handleCreateAoeCommand = async function (msg) {
  const caller = getCaller(msg);
  let { whisperString } = caller;
  const player = getObj('player', msg.playerid); //for --aoeColor|player
  const { options: o, errors } = readAoeOptions(parseArgs(msg), { msg, player, whisperString });

  const origin = findOrigin(msg, o, caller);
  if (!origin) {
    return;
  }
  const { oTok } = origin;
  if (msg.playerid === 'API') {
    whisperString = `/w "${origin.who}"`; //the player it was sent for, not everyone
  }
  checkOptions(o, errors);
  if (errors.length > 0) {
    sayError(whisperString, errors.join(' '));
    return;
  }

  const badDC = await readSaveDC(o, oTok);
  if (badDC) {
    sayError(whisperString, badDC);
    return;
  }

  o.aoeLayer = chooseLayer(o.aoeLayer);

  //the resource is checked first but spent only once the AoE is drawn, so one that cannot be made costs nothing
  const resource = resourceFor(oTok, o, whisperString);
  if (!(await resource.check()) || !(await placeAoE(origin, o, whisperString, resource.spend))) {
    return;
  }

  if (o.casterCondition && !o.casterConditionOnFail) {
    addStatusMarkers(oTok.get('_id'), o.casterCondition);
  }
  //Possibly play sound fx when the control token is spawned
  if (o.spawnSound !== '') {
    playJukeboxTrack(o.spawnSound, whisperString);
  }
};
