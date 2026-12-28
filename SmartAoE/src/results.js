// ————— RESULTS OUTPUT —————
//this was modified from Jakob's group-check api script

import { sayError } from './chat.js';
import { escapeHtml, tr } from './text.js';
import {
  buildDamageRows,
  buildDescRow,
  buildSaveHeaderRow,
  buildSaveRow,
  buildTableBody,
  buildTitle,
} from './cards.js';
import { cardCounters, scriptName } from './constants.js';
import { applyCard, cardCommand, editCommand, newCard } from './applied.js';
import { addStatusMarkers, applyMathRule } from './damage.js';
import { damageAfterSave } from './evasion.js';
import { explainDamage } from './explain.js';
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

/** The target lists checked for a damage type, the letter and the word shown on the card, and the rule that applies. */
const RVI_RULES = [
  ['vulnerabilities', 'V', 'vulnerableRule', 'card.vulnerability'],
  ['resistances', 'R', 'resistanceRule', 'card.resistance'],
  ['immunities', 'I', 'immunityRule', 'card.immunity'],
];

/**
 * Applies the target's vulnerability, resistance and immunity (in that order) to one damage type.
 *
 * @param {number} damage - The damage rolled.
 * @param {string} type - The damage type, or '' for none.
 * @param {object} o - The target's roll entry.
 * @param {object} aoeLink - The AoE link (its rules).
 * @param {string[]} RVI - Letters for the card (added to).
 * @returns {import('./explain.js').DamagePart} The damage rolled, and after each rule.
 */
const applyRVI = function (damage, type, o, aoeLink, RVI) {
  const part = { rolled: damage, type, steps: [] };
  if (type === '') {
    return part;
  }
  let amount = damage;
  RVI_RULES.forEach(([list, letter, rule, reason]) => {
    if (o[list].includes(type.toLowerCase())) {
      amount = applyMathRule(amount, aoeLink[rule]);
      part.steps.push({ amount, reason });
      pushUniqueElementToArray(RVI, letter);
    }
  });
  return part;
};

/** What is left of one damage type after the rules applied so far. */
const amountOf = (part) => part.steps.at(-1)?.amount ?? part.rolled;

/**
 * Whether an AoE has no save and no damage, such as a spell template or plain shape with nothing added to it.
 *
 * @param {object} link - The AoE link.
 * @returns {boolean} True when there is nothing to roll.
 */
const rollsNothing = (link) =>
  link.noSave === true && !link.rollDamage1 && !link.rollDamage2 && !link.damageBase1 && !link.damageBase2;

/**
 * Works out one target's result, once: its save, the damage of each type after resistances, the save rule and Evasion,
 * and the pass or fail marker. The result is kept on the stored card, which everything that applies it works from.
 *
 * @param {object} o - The target's roll entry.
 * @param {object[]} damageRolls - The rolled damage.
 * @param {object} aoeLink - The AoE link.
 * @param {object} card - The stored card (the result is added to it).
 * @returns {{output: string, gm: boolean, failed: boolean}} The card row, whether it is for the GM only, and whether
 *   the save failed.
 */
const resolveTarget = function (o, damageRolls, aoeLink, card) {
  const RVI = []; //Resistances, Vulnerabilities, Immunities
  const saveRoll = countedSaveRoll(o, RVI);
  const parts = [applyRVI(lineTotal(damageRolls[0].result_1), aoeLink.damageType1, o, aoeLink, RVI)];
  if (damageRolls.length > 1) {
    parts.push(applyRVI(lineTotal(damageRolls[1].result_1), aoeLink.damageType2, o, aoeLink, RVI));
  }

  const success = saveRoll >= o.DC;
  const { damages, note, reasons } = damageAfterSave(o.id, parts.map(amountOf), success, aoeLink);
  parts.forEach((part, i) => {
    if (reasons[i]) part.steps.push({ amount: damages[i], reason: reasons[i] });
  });

  let name = o.name;
  if (aoeLink.hideNames) {
    cardCounters.targets += 1;
    name = tr('card.unnamed', { n: cardCounters.targets });
  }

  const gm = o.layer === 'gmlayer' || aoeLink.whisperResults === true;
  const marker = success ? aoeLink.conditionPass : aoeLink.conditionFail;
  card.targets.push({ id: o.id, name, gm, damage: damages, marker, note, applied: null });
  const index = card.targets.length - 1;
  const command = aoeLink.autoApply ? '' : cardCommand(card, index);
  const edit = aoeLink.autoApply ? '' : editCommand(card, index);
  const output = buildSaveRow(
    o,
    {
      name,
      success,
      damage: damages,
      RVI: RVI.join(','),
      note,
      why: explainDamage(parts),
      command,
      edit,
      noSave: aoeLink.noSave === true,
      nothing: rollsNothing(aoeLink) && !marker,
    },
    aoeLink.cardParameters,
  );
  return { output, gm, failed: !success };
};

/**
 * Takes the rolled saving throws, works out and stores each target's result, applies any caster condition, sends the
 * public results card and the GM's own for hidden targets, and with --autoApply applies the results.
 *
 * @param {object[][]} messages - sendChat callback messages for the save rolls, one per target.
 * @param {object[]} damageRolls - Formatted damage roll entries.
 * @param {object[]} tokenRolls - Target entries from processTokenRolls (mutated with roll results).
 * @param {object} aoeLink - AoE link from state.
 */
export const processFinalMessages = function (messages, damageRolls, tokenRolls, aoeLink) {
  const whisperString = aoeLink.whisperAll ? aoeLink.whisperString || '' : '';
  const card = newCard(aoeLink, whisperString);

  attachRollResults(messages, tokenRolls);

  // Format rows of output
  const outputNew = buildTitle(aoeLink.cardParameters) + buildDamageRows(damageRolls, aoeLink);
  const saveHeaderRow = buildSaveHeaderRow(aoeLink.cardParameters);

  //Calculate damage and status markers based on individual saving throws
  const results = tokenRolls.map((o) => resolveTarget(o, damageRolls, aoeLink, card));

  //the caster's own marker goes on every time, or with "onFail" only when somebody failed their save
  if (aoeLink.casterCondition && (!aoeLink.casterConditionOnFail || results.some((r) => r.failed))) {
    addStatusMarkers(aoeLink.originTokID, aoeLink.casterCondition);
  }

  const rowsFor = (gm) =>
    results
      .filter((r) => r.gm === gm)
      .map((r) => r.output)
      .join('');
  const publicSaveRolls = rowsFor(false);
  const gmSaveRolls = rowsFor(true);
  const applyAll = (scope, rows) => (aoeLink.autoApply || !rows ? '' : cardCommand(card, scope));

  const notes = [
    aoeLink.cardParameters.descriptiontext,
    rollsNothing(aoeLink) ? escapeHtml(tr('card.nothingSet')) : '',
  ];
  const descRow = buildDescRow(notes.filter(Boolean).join('<br>'), aoeLink.cardParameters);
  const publicOutput =
    outputNew +
    buildTableBody(saveHeaderRow, publicSaveRolls, descRow, aoeLink.cardParameters, applyAll('all', publicSaveRolls));

  //public output
  sendChat(scriptName, `${whisperString} ${publicOutput}`);

  //GM output: a card of its own, with the same title and headings
  if (gmSaveRolls) {
    const { cardParameters } = aoeLink;
    const gmTable = buildTableBody(
      buildSaveHeaderRow(cardParameters),
      gmSaveRolls,
      '',
      cardParameters,
      applyAll('gm', gmSaveRolls),
    );
    sendChat(scriptName, `/w gm ${buildTitle(cardParameters)}${gmTable}`);
  }
  if (aoeLink.autoApply) {
    applyCard(card);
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
