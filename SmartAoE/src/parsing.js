// ————— ROLL PARSING —————
//returns character object for given name

import { tr } from './text.js';
import { makeInlineroll } from './rolls.js';
import { ChatError, splitBeforeFlag, unwrapDoubleBraces } from './utils.js';

/**
 * Looks up a character in the journal by name (case-insensitive). Used to find the character whose default
 * token is spawned as the AoE control token.
 *
 * @param {string} charName - Character name to find.
 * @returns {object|undefined} First matching Roll20 character, or undefined if none.
 */
export const getCharacterFromName = function (charName) {
  const character = findObjs(
    {
      _type: 'character',
      name: charName,
    },
    { caseInsensitive: true },
  )[0];
  return character;
};

//libInline HTML-encodes roll expressions (e.g. "*" -> "&#42;", "{" -> "&#123;", "<" -> "&#xFF1C;").
//Decode them all before re-rolling, otherwise [[2*13d6]] was re-rolled as [[2&#42;13d6]] = 2.
/**
 * Decodes the HTML entities libInline puts into roll expressions (e.g. &#42; for *) so the expression can be
 * re-rolled correctly; without this [[2*13d6]] would be re-rolled as [[2&#42;13d6]].
 *
 * @param {string} expr - Encoded inline-roll expression (falsy values are treated as an empty string).
 * @returns {string} Decoded expression.
 */
const codePointText = (whole, code) => (code <= 0x10ffff ? String.fromCodePoint(code) : whole);

export const decodeInlineExpression = function (expr) {
  return String(expr || '')
    .replaceAll(/&#x([0-9a-f]+);/gi, (whole, hex) => codePointText(whole, Number.parseInt(hex, 16)))
    .replaceAll(/&#(\d+);/g, (whole, dec) => codePointText(whole, Number.parseInt(dec, 10)))
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replaceAll('\uFF1C', '<'); //fullwidth <
};

/**
 * Replaces each $[[n]] placeholder in a string with that roll's total from libInline data, and collects the
 * roll objects that were used.
 *
 * A placeholder with no roll data means the message lost its inline rolls on the way, which happens when another
 * Mod such as SelectManager's !forselected sends the command on with sendChat. That is thrown as a message for the
 * caller rather than crashing on the missing total.
 *
 * @param {string} [str] - Text containing $[[n]] placeholders (missing when an argument has no "|value").
 * @param {object[]} parsedInlines - Inline roll data from libInline.getRollData.
 * @returns {{text: string, inlines: object[]}} Substituted text and the inline rolls it referenced.
 * @throws {string} When a placeholder has no matching inline roll.
 */
export const substituteInlineRolls = function (str, parsedInlines) {
  let index;
  const inlineArr = [];
  const reg = /\$\[\[\d+\]\]/g;

  str = str === undefined || str === null ? '' : String(str);
  const foundInlines = str.match(reg) || [];

  foundInlines.forEach((inline) => {
    index = inline.replace(/\$\[\[/, '').replace(/\]\]/, '');
    if (parsedInlines[index]?.total === undefined) {
      //Square brackets are sent as entities: sendChat would try to roll a literal [[formula]] and crash the sandbox
      throw new ChatError(tr('errors.inlineRoll', { index: Number(index) + 1 }));
    }
    str = str.replace(inline, parsedInlines[index].total);
    inlineArr.push(parsedInlines[index]);
  });
  return { text: str, inlines: inlineArr };
};

/**
 * Parses a !smartaoe chat message into "--cmd|value" arguments, flattening {{ }} wrappers and <br/> line breaks and
 * substituting inline-roll totals. Mutates msg.content as a side effect.
 *
 * @param {object} msg - Roll20 chat message.
 * @returns {{cmd: string, params: string, inlines: object[], raw: string}[]} One entry per argument; cmd is lower-cased.
 */
export const parseArgs = function (msg) {
  msg.content = unwrapDoubleBraces(msg.content.replaceAll('<br/>\n', ' '));

  const parsedInlines = libInline.getRollData(msg) || [];

  //Check for inline rolls
  let args = splitBeforeFlag(msg.content, '--');
  args.shift();
  args = args.map((arg) => {
    const cmds = arg.split('|');
    const [, raw = ''] = cmds;
    const retVals = substituteInlineRolls(raw, parsedInlines);

    return {
      cmd: cmds.shift().toLowerCase().trim(),
      params: retVals.text,
      inlines: retVals.inlines,
      raw, //the value as it was sent, with its $[[n]] placeholders
    };
  });
  return args;
};

/**
 * Turns a value read from a character sheet into text. Beacon sheets can return numbers, booleans (true/false
 * become '1'/'0' so they work in roll formulas) and arrays (joined with commas).
 *
 * @param {*} value - Value from getSheetItem or an attribute's 'current'.
 * @returns {string} The value as text ('' when missing).
 */
export const sheetValueToString = function (value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (Array.isArray(value)) return value.map(sheetValueToString).join(',');
  if (typeof value === 'object') return '';
  return String(value);
};

/**
 * Reads a character sheet item with getSheetItem, which also sees Beacon (e.g. D&D 2024) computed properties that
 * findObjs and getAttrByName miss. Tries the name as given, then the Beacon custom-attribute form "user.<name>"
 * only if the sheet has no such item: an item that exists but is empty (e.g. an NPC with no resistances) stops
 * there, because Roll20 logs an error to the API console for every missing user.* attribute.
 *
 * @param {string} charID - Roll20 character ID.
 * @param {string} attrName - Attribute or computed property name.
 * @param {string} [type='current'] - 'current' or 'max'.
 * @returns {Promise<{name: string, value: *}|undefined>} The name that matched and its value, or undefined if
 *   getSheetItem is unavailable or nothing matched (or the value is empty).
 */
export const getSheetValue = async function (charID, attrName, type = 'current') {
  if (typeof getSheetItem !== 'function') return undefined;
  for (const name of [attrName, `user.${attrName}`]) {
    let value;
    try {
      value = await getSheetItem(charID, name, type);
    } catch (err) {
      continue; //not found on this sheet; try the next name
    }
    if (value === '') return undefined;
    if (value !== null && value !== undefined) return { name, value };
  }
  return undefined;
};

/**
 * Reads one value of a character's attribute: the legacy attribute object if there is one (case-insensitive name),
 * otherwise the sheet item (Beacon sheets). An empty legacy attribute doesn't hide a sheet item: Beacon characters
 * can carry leftover legacy attributes (e.g. from a 2014 sheet or another mod) with the same name.
 *
 * @param {string} charID - Roll20 character ID.
 * @param {string} attrName - Attribute name.
 * @param {string} [type='current'] - 'current' or 'max'.
 * @returns {Promise<{attr: object|undefined, sheetName: string|undefined, raw: string}|undefined>} The legacy
 *   attribute or the sheet item name that matched, and the value as text; undefined if neither exists.
 */
export const readCharacterValue = async function (charID, attrName, type = 'current') {
  const attr = findObjs(
    {
      _type: 'attribute',
      name: attrName,
      _characterid: charID,
    },
    { caseInsensitive: true },
  )[0];
  const legacyRaw = attr ? sheetValueToString(attr.get(type)) : '';
  if (attr && legacyRaw !== '') return { attr, sheetName: undefined, raw: legacyRaw };
  const sheetValue = await getSheetValue(charID, attrName, type);
  if (sheetValue) return { attr: undefined, sheetName: sheetValue.name, raw: sheetValueToString(sheetValue.value) };
  if (attr) return { attr, sheetName: undefined, raw: legacyRaw };
  return undefined;
};

//replaceAttributes and processTokenRolls modified from Jakob's group-check script
/**
 * Recursively expands @{attribute} references in a roll formula using the given character's attribute values.
 * Reads through getSheetItem first (works for legacy and Beacon sheets), then getAttrByName (legacy sheet
 * defaults). Missing attributes become empty strings.
 *
 * @param {string} formula - Roll formula containing @{attrName} references.
 * @param {string} charID - Roll20 character ID to read attributes from.
 * @returns {Promise<string>} Formula with all attribute references replaced.
 */
export const replaceAttributes = async function (formula, charID) {
  const myGetAttrByName = async (attrName) => {
    const sheetValue = await getSheetValue(charID, attrName);
    if (sheetValue) return sheetValueToString(sheetValue.value);
    return sheetValueToString(getAttrByName(charID, attrName));
  };

  //a pass replaces every reference; repeat while values themselves contain references
  while (/@{(.*?)}/.test(formula)) {
    const names = [...new Set([...formula.matchAll(/@{(.*?)}/g)].map((m) => m[1]))];
    const values = {};
    for (const name of names) values[name] = await myGetAttrByName(name);
    formula = formula.replaceAll(/@{(.*?)}/g, (_, attrName) => values[attrName]);
  }
  return formula;
};

/**
 * Sorts target entries by layer name in descending order, so "objects" targets come before "gmlayer" ones
 * (keeps hidden-name numbering from leaking GM-layer targets). Sorts in place.
 *
 * @param {object[]} tokenRolls - Target entries from processTokenRolls (each with a layer property).
 * @returns {object[]} The same array, sorted.
 */
export const sortTokenRollsByLayer = function (tokenRolls) {
  //sorts in descending order ("objects", then "gmlayer")
  tokenRolls.sort((a, b) => {
    const layerA = a.layer.toLowerCase(),
      layerB = b.layer.toLowerCase();

    if (layerA > layerB) {
      return -1;
    }
    if (layerA < layerB) {
      return 1;
    }
    return 0;
  });
  return tokenRolls;
};

/**
 * Removes the damage types that only apply to nonmagical attacks from a resistance, vulnerability or immunity list
 * (e.g. 2014 stat blocks' "bludgeoning, piercing, and slashing from nonmagical attacks that aren't silvered"). AoEs
 * are treated as magical, as for Magic Resistance, so these mustn't match a bludgeoning AoE.
 *
 * @param {string} text - Lower-cased damage type list.
 * @returns {string} The list without the nonmagical damage types.
 */
export const removeNonmagicalDamage = function (text) {
  //"bludgeoning, piercing, and slashing", "bludgeoning or piercing", ...
  const physical = String.raw`(?:(?:bludgeoning|piercing|slashing)(?:\s*,\s*(?:and\s+|or\s+)?|\s+(?:and|or)\s+)?)+`;
  return text
    .replaceAll(new RegExp(String.raw`${physical}\s*(?:damage\s+)?from\s+non-?magical[^;]*`, 'g'), '')
    .replaceAll(new RegExp(String.raw`non-?magical\s+${physical}[^;]*`, 'g'), '');
};

/**
 * Checks a Beacon (D&D 2024) sheet's "store" attribute for an enabled Magic Resistance feature. Only feature names
 * are checked: the whole store also holds item and spell text, which can mention magic resistance.
 *
 * @param {*} store - The current value of the character's "store" attribute (an object on Beacon sheets).
 * @returns {boolean} True if the sheet has an enabled feature named Magic Resistance.
 */
export const hasBeaconMagicResistance = function (store) {
  let data = store;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch (err) {
      return false;
    }
  }
  const integrants = data?.integrants?.integrants;
  if (!integrants || typeof integrants !== 'object') return false;
  return Object.values(integrants).some(
    (item) =>
      item &&
      item._enabled !== false &&
      typeof item.name === 'string' &&
      item.name.toLowerCase().includes('magic resistance'),
  );
};

/**
 * Builds the saving-throw entry for one target token: reads its resistances, vulnerabilities and immunities from the
 * link's configured attributes, detects Magic Resistance (roll twice), and expands the save formula with the
 * character's attributes ([[0]] when the AoE has no save). Attributes not found as legacy attribute objects are
 * read from the sheet with getSheetItem (Beacon sheets); Magic Resistance is read from a Beacon sheet's features.
 *
 * @param {object} token - Roll20 graphic (token) hit by the AoE.
 * @param {object} link - AoE link from state.
 * @returns {Promise<object|null>} Target entry (pic, name, layer, saveName, DC, roll2x, formula, id, RVI strings),
 *   or null if the token has no character.
 */
export const processTokenRolls = async function (token, link) {
  const charID = token.get('represents'),
    character = getObj('character', charID),
    displayName = token.get('name');
  const tokenPic = token.get('imgsrc').replace(/(?:max|original|med)\.png/, 'thumb.png');
  const layer = token.get('layer');

  const attrs = findObjs(
    {
      _type: 'attribute',
      _characterid: charID,
    },
    { caseInsensitive: true },
  );

  let resistances = '';
  let vulnerabilities = '';
  let immunities = '';
  let roll2x = false;

  /**
   * Joins the lower-cased values of the named attributes: legacy attribute objects where they have a value,
   * otherwise the sheet item of that name (an empty leftover legacy attribute must not hide a Beacon sheet's value).
   *
   * @param {string[]} attrNames - Attribute names configured on the link (e.g. resistAttrs).
   * @returns {Promise<string>} The values joined, '' when none are found.
   */
  const readDamageAttrs = async (attrNames) => {
    const values = [];
    for (const attrName of attrNames) {
      const legacyValues = (attrs || [])
        .filter((att) => att.get('name') === attrName)
        .map((e) => sheetValueToString(e.get('current')).toLowerCase())
        .filter((v) => v !== '');
      if (legacyValues.length > 0) {
        values.push(...legacyValues);
      } else {
        const sheetValue = await getSheetValue(charID, attrName);
        if (sheetValue) values.push(sheetValueToString(sheetValue.value).toLowerCase());
      }
    }
    return values.map(removeNonmagicalDamage).join('');
  };

  if (!character) return null;

  resistances = await readDamageAttrs(link.resistAttrs);
  vulnerabilities = await readDamageAttrs(link.vulnerableAttrs);
  immunities = await readDamageAttrs(link.immunityAttrs);

  if (attrs) {
    //Magic Resistance (likely 5e-only)
    const tempAttrs = attrs.filter((att) => {
      const current = att.get('current');
      if (att.get('name') === 'store') return hasBeaconMagicResistance(current);
      return sheetValueToString(current).toLowerCase().includes('magic resist');
    });
    if (tempAttrs.length > 0) {
      roll2x = true;
    }
  }

  let computedFormula;
  if (link.noSave === true) {
    computedFormula = '[[0]]';
  } else {
    computedFormula = await replaceAttributes(link.saveFormula, charID);
  }

  return {
    pic: tokenPic,
    name: displayName,
    layer: layer,
    //"roll2": (ro === "roll2"),
    saveName: link.saveName,
    DC: link.DC,
    //"damage": damage,
    roll2x: roll2x && link.noSave !== true, //nothing is rolled without a save
    formula: computedFormula,
    id: token.id,
    resistances: resistances,
    vulnerabilities: vulnerabilities,
    immunities: immunities,
  };
};

// Format inline rolls
/**
 * Recursively sums the raw dice values in a Roll20 roll result, ignoring dropped dice and non-dice terms.
 *
 * @param {object} roll - Roll20 roll result node (type V, G or R).
 * @returns {number} Sum of kept dice results (0 for other node types).
 */
export const extractDiceRoll = (roll) => {
  if (roll.type === 'V' && roll.rolls) {
    return roll.rolls.map(extractDiceRoll).reduce((m, x) => m + x, 0);
  }
  if (roll.type === 'G' && roll.rolls) {
    return roll.rolls
      .flat(Infinity)
      .map(extractDiceRoll)
      .reduce((m, x) => m + x, 0);
  }
  if (roll.type === 'R') {
    return roll.results
      .filter((x) => x.v && !x.d)
      .map((x) => x.v)
      .reduce((m, x) => m + x, 0);
  } else {
    return 0;
  }
};

/**
 * Copies roll results from sendChat callback messages into the matching rows (damage rolls or targets), adding
 * result_n (totals), raw_n (dice only) and styled_n (inline-roll HTML) for each line n of the rolled text.
 *
 * @param {object[][]} messages - Message arrays returned by sendChat callbacks, one per row.
 * @param {object[]} rows - Rows to populate, in the same order (mutated).
 * @returns {object[]} The populated rows.
 */
export const attachRollResults = function (messages, rows) {
  messages.forEach((msgList, j) => {
    const inlinerollData = (msgList[0].inlinerolls || []).map((roll) => {
      return {
        raw: extractDiceRoll(roll.results),
        result: roll.results.total || 0,
        styled: makeInlineroll(roll, false), //convert to variable later
      };
    });
    msgList[0].content.split('<br>').forEach((str, n) => {
      rows[j][`result_${n + 1}`] = [];
      rows[j][`raw_${n + 1}`] = [];
      rows[j][`styled_${n + 1}`] = str.replaceAll(/\$\[\[(\d+)\]\]/g, (_, number) => {
        rows[j][`result_${n + 1}`].push(inlinerollData[Number.parseInt(number)].result);
        rows[j][`raw_${n + 1}`].push(inlinerollData[Number.parseInt(number)].raw);
        return inlinerollData[Number.parseInt(number)].styled;
      });
    });
  });
  return rows;
};

//this was modified from Jakob's group-check api script
