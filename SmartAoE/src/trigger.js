// ————— !smarttrigger —————

import { activeDamageModifiers } from './modifiers.js';
import { sayError } from './chat.js';
import { tr } from './text.js';
import { baseDamageFormula } from './cards.js';
import { findTriggerToken } from './commands.js';
import { resetCardCounters, scriptName } from './constants.js';
import { deleteAoELinksAndControlToks, getLiveAoELinks } from './events.js';
import { calcRectangleOverlapArea, distBetweenPts, getCellCoords, rectanglesOverlap } from './geometry.js';
import { getCaller } from './help.js';
import { squaresOf } from './links.js';
import { damagesOnlyNpcs, isPlayerCharacter } from './npc.js';
import { processTokenRolls, readCharacterValue, sortTokenRollsByLayer } from './parsing.js';
import { pt } from './points.js';
import { processMessagesMaster, sendErrorMessage } from './results.js';
import { gridIncrementOf, playJukeboxTrack } from './utils.js';

/**
 * Whispers a short notice to the caller without archiving it.
 *
 * @param {string} whisperString - Whisper prefix for the caller.
 * @param {string} text - The notice.
 */
const whisperNotice = (whisperString, text) => sayError(whisperString, text);

/**
 * Reads `!smarttrigger [controlTokenID] [targetTokenID]`: the AoE's token (selected, or by id) and, for a single
 * target trigger, the target token. Whispers the reason when one cannot be found.
 *
 * @param {object} msg - Roll20 chat message.
 * @param {string} whisperString - Whisper prefix for the caller.
 * @returns {{tok: object, targetTok: (object|undefined)}|undefined} The tokens, or undefined.
 */
const readTriggerTokens = function (msg, whisperString) {
  const args = msg.content.split(/\s+/);
  let tok;
  let targetTok;
  if (args.length === 1) {
    //no ids passed - standard trigger that affects all toks in range
    tok = findTriggerToken(msg.selected);
  } else {
    tok = getObj('graphic', args[1]);
    if (args[2]) {
      //target id passed, this is a trigger for a single target (e.g. effect that happens on the targets turn rather than one a caster's turn)
      targetTok = getObj('graphic', args[2]);
      if (!targetTok) {
        whisperNotice(whisperString, tr('errors.noToken', { id: args[2] }));
        return undefined;
      }
    }
    //"!smarttrigger <controlTokenID>" with no target triggers everything in range (it used to crash)
  }
  if (!tok) {
    whisperNotice(whisperString, tr('errors.selectControlToken'));
    return undefined;
  }
  return { tok, targetTok };
};

/**
 * Lists the tokens an AoE may hit: the single target, or every token on the page's objects or GM layer that
 * represents a character. Each comes with its centre, size, area and corners.
 *
 * @param {string} pageID - Page id.
 * @param {object|undefined} targetTok - The single target, if any.
 * @returns {object[]} The candidate tokens.
 */
const candidateTokens = function (pageID, targetTok) {
  const toks = targetTok
    ? [targetTok]
    : findObjs({ _pageid: pageID, _type: 'graphic' }).filter(
        (t) => t.get('represents') !== '' && (t.get('layer') === 'objects' || t.get('layer') === 'gmlayer'),
      );
  return toks.map((t) => ({
    tok: t,
    center: new pt(t.get('left'), t.get('top')),
    width: t.get('width'),
    height: t.get('height'),
    area: t.get('width') * t.get('height'),
    corners: getCellCoords(t.get('left'), t.get('top'), t.get('width'), t.get('height')),
  }));
};

/**
 * The control tokens of every AoE in the campaign that are not creatures: a caster that is its own control token
 * (--controlTokName|self) can still be hit by another AoE, but another AoE's reticle cannot.
 *
 * @returns {Set<string>} Token ids.
 */
const otherControlTokenIDs = function () {
  const links = state[scriptName]?.links ?? [];
  return new Set(links.filter((l) => l.controlTokID && l.controlTokID !== l.originTokID).map((l) => l.controlTokID));
};

/**
 * Picks the candidates this AoE may hit: not its control token or another AoE's control token, not ignored by --ignore (legacy attribute objects,
 * else the sheet item on Beacon sheets), not the caster unless --affectsCaster, and overlapping the AoE's bounding
 * box. Each gets its own overlap total, so two AoEs triggered together no longer add to each other's.
 *
 * @param {object[]} candidates - From candidateTokens.
 * @param {object} link - The AoE link.
 * @returns {Promise<object[]>} Copies of the candidates, with overlapArea 0.
 */
const tokensInRange = async function (candidates, link) {
  const toks = [];
  const ignoreVal = link.ignoreVal.toString();
  const controlIDs = otherControlTokenIDs();
  for (const obj of candidates) {
    const represents = obj.tok.get('represents');
    if (!represents || obj.tok.get('name') === link.controlTokName || controlIDs.has(obj.tok.get('_id'))) continue;
    const ignoreValue = link.ignoreAttr !== '' ? await readCharacterValue(represents, link.ignoreAttr) : undefined;
    if (!ignoreValue || ignoreValue.raw !== ignoreVal) toks.push({ ...obj, overlapArea: 0 });
  }
  return toks.filter(
    (obj) =>
      (link.affectsCaster || obj.tok.get('_id') !== link.originTokID) &&
      rectanglesOverlap(obj.corners[0], obj.corners[2], link.boundingBox[0], link.boundingBox[2]),
  );
};

/**
 * Adds up how much of each token every grid square of the AoE covers, spawning the AoE's FX on each square (a
 * single target trigger spawns it on the target instead, and a beam fires once along a line).
 *
 * @param {object} link - The AoE link.
 * @param {object[]} toks - Tokens in range (their overlapArea is added to).
 * @param {object} ctx - pageID, gridIncrement and targetTok.
 */
const measureOverlap = function (link, toks, ctx) {
  const originPt = link.originPts[link.originIndex];
  const controlTok = getObj('graphic', link.controlTokID);
  const controlPt = new pt(controlTok.get('left'), controlTok.get('top'));

  //beam is a special fx, only fired once
  if (/beam/i.exec(link.fxType) && link.aoeType === 'line') {
    spawnFxBetweenPoints(originPt, controlPt, link.fxType, ctx.pageID);
  } else if (ctx.targetTok && link.fxType !== '') {
    //if a singeTarget trigger, only spawn fx at target location
    spawnFx(ctx.targetTok.get('left'), ctx.targetTok.get('top'), link.fxType, ctx.pageID);
  }

  //nearest the origin first, so the effects spread outwards
  const squares = squaresOf(link, ctx.gridIncrement)
    .map((centre) => ({ centre, dist: distBetweenPts(centre, originPt) }))
    .sort((a, b) => a.dist - b.dist);
  squares.forEach(({ centre }) => {
    if (link.fxType !== '' && !ctx.targetTok) {
      spawnFx(centre.x, centre.y, link.fxType, ctx.pageID);
    }
    const squareRect = getCellCoords(centre.x, centre.y, 70 * ctx.gridIncrement);
    toks.forEach((obj) => {
      obj.overlapArea += calcRectangleOverlapArea(squareRect, obj.corners);
    });
  });
};

/**
 * The damage rolls for an AoE: formula 1 always, and each later one when it is a roll or a number other than 0. Each
 * may be a roll or a plain number, independently, and keeps its own damage type.
 *
 * @param {object} link - The AoE link.
 * @returns {{formula: string, type: string}[]} The rolls to send.
 */
const damageRollsFor = function (link) {
  const first = link.rollDamage1 ? link.damageFormula1 : baseDamageFormula(link.damageBase1);
  const later = [
    { roll: link.rollDamage2, formula: link.damageFormula2, base: link.damageBase2, type: link.damageType2 },
    ...Object.values(link.moreDamage ?? {}), //formulas 3 and up, in order; none in an AoE from before 1.5.0
  ].filter(({ roll, base }) => roll || (Number.isFinite(base) && base !== 0));
  return [
    { formula: first, type: link.damageType1 },
    ...later.map(({ roll, formula, base, type }) => ({ formula: roll ? formula : baseDamageFormula(base), type })),
  ];
};

/**
 * The damage the caster's sheet adds to an AoE with --globalDamage: none for healing, or when the AoE does no damage.
 * One without a type of its own has the type of the first formula.
 *
 * @param {object} link - The AoE link.
 * @param {{formula: string, type: string}[]} rolls - The AoE's own damage.
 * @returns {Promise<{formula: string, type: string}[]>} The rolls to add.
 */
const sheetDamageFor = async function (link, rolls) {
  const [{ formula, type }] = rolls;
  const heals = link.rollDamage1 ? /^\[\[\s*-/.test(formula) : link.damageBase1 < 0;
  const harmless = !link.rollDamage1 && !link.damageBase1 && rolls.length === 1;
  if (!link.globalDamage || heals || harmless) return [];
  const added = await activeDamageModifiers(getObj('graphic', link.originTokID)?.get('represents'));
  return added.map((roll) => ({ ...roll, type: roll.type || type }));
};

/**
 * Rolls the save for every token the AoE covers by at least --minTokArea, sorted so GM-layer tokens come last (so
 * a hidden target's number gives nothing away when --hideNames is used).
 *
 * @param {object[]} toks - Tokens in range with their overlap totals.
 * @param {object} link - The AoE link.
 * @returns {Promise<object[]>} One roll entry per token hit.
 */
const rollTargets = async function (toks, link) {
  const tokenRolls = [];
  const npcsOnly = damagesOnlyNpcs(link);
  for (const obj of toks) {
    const id = obj.tok.get('_id');
    if (obj.overlapArea >= link.minTokArea * obj.area && !tokenRolls.some((e) => e.id === id)) {
      const roll = await processTokenRolls(obj.tok, link);
      if (!roll) continue; //the token's character no longer exists
      roll.held = npcsOnly && (await isPlayerCharacter(obj.tok.get('represents')));
      tokenRolls.push(roll);
    }
  }
  return tokenRolls.length > 0 ? sortTokenRollsByLayer(tokenRolls) : tokenRolls;
};

/**
 * Resolves one AoE: finds the tokens it hits, spawns its FX, rolls damage and saves, and posts its own results card
 * (rolls and targets used to pile up across the AoEs of one trigger).
 *
 * @param {object} link - The AoE link.
 * @param {object[]} candidates - From candidateTokens.
 * @param {object} ctx - pageID, gridIncrement, targetTok and whisperString.
 * @returns {Promise<boolean>} False when the AoE has no squares yet, so was not triggered.
 */
const triggerLink = async function (link, candidates, ctx) {
  //an AoE whose control token hasn't moved yet has no squares (or bounding box) to test against
  if (!link.boundingBox || link.boundingBox.length === 0) {
    whisperNotice(ctx.whisperString, tr('messages.moveFirst'));
    return false;
  }
  delete link.spent; //the spell has been cast, so its cost is not offered back
  const toks = await tokensInRange(candidates, link);
  measureOverlap(link, toks, ctx);
  const ownRolls = damageRollsFor(link);
  const damageRolls = [...ownRolls, ...(await sheetDamageFor(link, ownRolls))];
  const tokenRolls = await rollTargets(toks, link);

  Promise.all(damageRolls.map((o) => new Promise((resolve) => sendChat('', `${o.formula}`, resolve))))
    .then(async (messages) => processMessagesMaster(messages, damageRolls, tokenRolls, link))
    .catch((err) => sendErrorMessage(err, link));
  return true;
};

/**
 * Handles `!smarttrigger [controlTokenID] [targetTokenID]`. Resolves the AoE linked to the selected (or given) token:
 * finds character tokens covered by it (respecting ignore attributes, affectsCaster and minTokArea), spawns FX,
 * plays the trigger sound, rolls damage and saves, and continues in processMessagesMaster. With a target ID only that
 * token is resolved. Instant AoEs are deleted afterwards.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {Promise<void>}
 */
export const handleTriggerCommand = async function (msg) {
  const { whisperString } = getCaller(msg);
  const found = readTriggerTokens(msg, whisperString);
  if (!found) {
    return;
  }
  const { tok, targetTok } = found;

  resetCardCounters();
  const pageID = tok.get('pageid');
  const gridIncrement = gridIncrementOf(getObj('page', pageID));

  //find links associated with the aoeControlToken
  const aoeLinks = getLiveAoELinks(tok.get('id'));
  if (!aoeLinks) {
    whisperNotice(whisperString, tr('errors.notAnAoE'));
    return;
  }
  if (aoeLinks.indices.length === 0) {
    return;
  }

  const candidates = candidateTokens(pageID, targetTok);
  const trackName = aoeLinks.links[0].triggerSound;
  if (trackName !== '') {
    playJukeboxTrack(trackName, whisperString);
  }
  const ctx = { pageID, gridIncrement, targetTok, whisperString };
  //for each link associated with selected token (could be originTok or controlTok)
  const triggered = [];
  for (const link of aoeLinks.links) {
    if (await triggerLink(link, candidates, ctx)) triggered.push(link);
  }

  //if the AoE settings are set to instant, remove the AoE after triggering
  if (triggered.some((link) => link.instant)) {
    if (triggered.some((link) => tok.get('id') === link.originTokID)) {
      deleteAoELinksAndControlToks(tok);
    } else {
      tok.remove();
    }
  }
};
