// ————— RESULTS OUTPUT —————
//this was modified from Jakob's group-check api script

import { buildMessageCard, chatText, sayError } from './chat.js';
import { tr } from './text.js';
import {
  buildDamageRows,
  buildDescRow,
  buildSaveHeaderRow,
  buildSaveRow,
  buildTableBody,
  buildTitle,
} from './cards.js';
import { cardCounters, scriptName } from './constants.js';
import { addStatusMarkers, applyDamage, applyMathRule } from './damage.js';
import { pushUniqueElementToArray } from './geometry.js';
import { attachRollResults } from './parsing.js';

//roll results arrive as arrays (one entry per inline roll in the line). Turn them into numbers before doing maths:
//"[5] + 2" used to give "52", and a line with two rolls compared as NaN
const lineTotal = (vals) => [vals].flat().reduce((sum, v) => sum + (Number(v) || 0), 0);
const firstRoll = (vals) => Number([vals].flat()[0]) || 0;

/**
 * The save roll that counts. With advantage (roll2x) the higher of the two counts and the other is greyed out.
 *
 * @param {object} o - The target's roll entry (its styled rolls may be greyed out).
 * @param {string[]} RVI - Letters for the card (gets 'A' with advantage).
 * @returns {number} The save roll.
 */
const countedSaveRoll = function (o, RVI) {
  let saveRoll = firstRoll(o.result_1);
  if (o.roll2x) {
    RVI.push('A'); //rolling with advantage
    if (o.result_1[0] >= o.result_2[0]) {
      o.styled_2 = o.styled_2.replace('color:#000000', 'color:#999999');
    } else if (o.result_2[0] > o.result_1[0]) {
      saveRoll = firstRoll(o.result_2);
      o.styled_1 = o.styled_1.replace('color:#000000', 'color:#999999');
    }
  }
  return saveRoll;
};

/** The target lists checked for a damage type, the letter shown on the card, and the rule that applies. */
const RVI_RULES = [
  ['vulnerabilities', 'V', 'vulnerableRule'],
  ['resistances', 'R', 'resistanceRule'],
  ['immunities', 'I', 'immunityRule'],
];

/**
 * Applies the target's vulnerability, resistance and immunity (in that order) to one damage type.
 *
 * @param {number} damage - The damage rolled.
 * @param {string} damageType - The damage type (lower case), or '' for none.
 * @param {object} o - The target's roll entry.
 * @param {object} aoeLink - The AoE link (its rules).
 * @param {string[]} RVI - Letters for the card (added to).
 * @returns {number} The damage after the rules.
 */
const applyRVI = function (damage, damageType, o, aoeLink, RVI) {
  if (damageType === '') {
    return damage;
  }
  let result = damage;
  RVI_RULES.forEach(([list, letter, rule]) => {
    if (o[list].includes(damageType)) {
      result = applyMathRule(result, aoeLink[rule]);
      pushUniqueElementToArray(RVI, letter);
    }
  });
  return result;
};

/**
 * Works out one target's result: its save, the damage of each type after resistances and the save rule, and the
 * pass or fail marker (applied now with --autoApply, and the damage too). Damage messages are added to the public
 * or GM list.
 *
 * @param {object} o - The target's roll entry.
 * @param {object[]} damageRolls - The rolled damage.
 * @param {object} aoeLink - The AoE link.
 * @param {object} out - publicDamage and gmDamage message lists, and whisperString.
 * @returns {{row: object, failed: boolean}} The card row and whether the save failed.
 */
const resolveTarget = function (o, damageRolls, aoeLink, out) {
  const RVI = []; //Resistances, Vulnerabilities, Immunities
  const saveRoll = countedSaveRoll(o, RVI);
  const damages = [applyRVI(lineTotal(damageRolls[0].result_1), aoeLink.damageType1.toLowerCase(), o, aoeLink, RVI)];
  if (damageRolls.length > 1) {
    damages.push(applyRVI(lineTotal(damageRolls[1].result_1), aoeLink.damageType2.toLowerCase(), o, aoeLink, RVI));
  }

  const success = saveRoll >= o.DC;
  const thisDamage = success ? damages.map((d) => applyMathRule(d, aoeLink.damageSaveRule)) : damages;
  const marker = success ? aoeLink.conditionPass : aoeLink.conditionFail;
  if (marker && aoeLink.autoApply) {
    addStatusMarkers(o.id, marker);
  }

  let name = o.name; //override for ApplyDamage function
  if (aoeLink.hideNames) {
    cardCounters.targets += 1;
    name = tr('card.unnamed', { n: cardCounters.targets });
  }

  if (aoeLink.autoApply) {
    const damMsg = applyDamage(o.id, name, aoeLink.damageBar, thisDamage, aoeLink.zeroHPmarker, aoeLink.removeAtZero);
    if (damMsg !== '') {
      const toGM = o.layer === 'gmlayer' || aoeLink.whisperResults;
      (toGM ? out.gmDamage : out.publicDamage).push(damMsg);
    }
  }

  const row = buildSaveRow(
    o,
    { name, success, damage: thisDamage, marker, RVI: RVI.join(',') },
    aoeLink,
    out.whisperString,
  );
  return { row, failed: !success };
};

/**
 * Takes the rolled saving throws, works out each target's damage (save rule plus resistances, vulnerabilities and
 * immunities) and pass/fail markers, optionally auto-applies damage and markers, applies any caster condition, and
 * sends the public chat card plus GM-whispered rows and damage summaries.
 *
 * @param {object[][]} messages - sendChat callback messages for the save rolls, one per target.
 * @param {object[]} damageRolls - Formatted damage roll entries.
 * @param {object[]} tokenRolls - Target entries from processTokenRolls (mutated with roll results).
 * @param {object} aoeLink - AoE link from state.
 */
export const processFinalMessages = function (messages, damageRolls, tokenRolls, aoeLink) {
  const whisperString = aoeLink.whisperAll ? aoeLink.whisperString || '' : '';
  const out = { publicDamage: [], gmDamage: [], whisperString };

  attachRollResults(messages, tokenRolls);

  // Format rows of output
  const outputNew = buildTitle(aoeLink.cardParameters) + buildDamageRows(damageRolls, aoeLink);
  const saveHeaderRow = buildSaveHeaderRow(aoeLink.cardParameters);

  //Calculate damage and status markers based on individual saving throws
  const results = tokenRolls.map((o) => resolveTarget(o, damageRolls, aoeLink, out));
  const saveRolls = results.map((r) => r.row);

  //the caster's own marker goes on every time, or with "onFail" only when somebody failed their save
  if (aoeLink.casterCondition && (!aoeLink.casterConditionOnFail || results.some((r) => r.failed))) {
    addStatusMarkers(aoeLink.originTokID, aoeLink.casterCondition);
  }

  const toGM = (r) => r.layer === 'gmlayer' || aoeLink.whisperResults;
  const publicSaveRolls = saveRolls
    .filter((r) => !toGM(r))
    .map((e) => e.output)
    .join('');
  const gmSaveRolls = saveRolls
    .filter(toGM)
    .map((e) => e.output)
    .join('');

  const descRow = buildDescRow(aoeLink.cardParameters.descriptiontext, aoeLink.cardParameters);
  const publicOutput = outputNew + buildTableBody(saveHeaderRow, publicSaveRolls, descRow, aoeLink.cardParameters);

  //public output
  sendChat(scriptName, `${whisperString} ${publicOutput}`);
  if (out.publicDamage.length > 0) {
    sendChat(scriptName, `${whisperString} ${damageLines(out.publicDamage)}`.trim());
  }

  //GM output: a card of its own, with the same title and headings
  if (gmSaveRolls) {
    const { cardParameters } = aoeLink;
    const gmTable = buildTableBody(buildSaveHeaderRow(cardParameters), gmSaveRolls, '', cardParameters);
    sendChat(scriptName, `/w gm ${buildTitle(cardParameters)}${gmTable}`);
  }
  if (out.gmDamage.length > 0) {
    sendChat(scriptName, `/w gm ${damageLines(out.gmDamage)}`);
  }
};

/**
 * Posts a public chat message reporting an error that happened while processing rolls.
 *
 * @param {*} err - Error or message from the failed roll promise.
 */
export const sendErrorMessage = function (err) {
  sayError('', tr('errors.rollsFailed', { message: err?.message ?? err }));
};

/**
 * Formats rolled damage results, then either rolls every target's save (and continues in processFinalMessages) or,
 * if there are no targets, sends the damage-only chat card. Mutates damageRolls.
 *
 * @param {object[][]} messages - sendChat callback messages for the damage rolls.
 * @param {object[]} damageRolls - Damage roll entries ({formula}) to populate.
 * @param {object[]} tokenRolls - Target entries from processTokenRolls.
 * @param {object} aoeLink - AoE link from state (card parameters, whisper settings, etc.).
 */
export const processMessagesMaster = function (messages, damageRolls, tokenRolls, aoeLink) {
  //takes all the rolls that were processed thru the Roll20 die roller for all tokens and formats them.
  //   then, we will format the final chat output
  let whisperString = '';
  attachRollResults(messages, damageRolls);

  if (tokenRolls.length > 0) {
    Promise.all(
      tokenRolls.map(
        (o) =>
          new Promise((resolve) => {
            const rollText = o.roll2x ? `${o.formula}<br>${o.formula}` : o.formula;
            sendChat('', `${rollText}`, resolve);
          }),
      ),
    )
      .then(async (messages) => processFinalMessages(messages, damageRolls, tokenRolls, aoeLink))
      .catch((err) => sendErrorMessage(err));
  } else {
    let output = buildTitle(aoeLink.cardParameters);
    const damageOutput = buildDamageRows(damageRolls, aoeLink);

    if (damageOutput) {
      output = output + damageOutput;

      const descRow = buildDescRow(aoeLink.cardParameters.descriptiontext, aoeLink.cardParameters);
      output = output + buildTableBody('', '', descRow, aoeLink.cardParameters);

      if (aoeLink.whisperAll) {
        whisperString = aoeLink.whisperString;
      }
      sendChat(scriptName, `${whisperString} ${output}`);
    }
  }
};

/**
 * Builds the card with the damage and healing lines posted after a results card.
 *
 * @param {string[]} lines - Plain-text lines.
 * @returns {string} HTML.
 */
const damageLines = (lines) => buildMessageCard(lines.map(chatText).join('<br>'));
