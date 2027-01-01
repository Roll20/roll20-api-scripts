// ————— !smartaoe OPTIONS —————
// Every --option of !smartaoe, its default, and how its value is read. The table replaces one long switch: each
// entry gets the options object being built, the option's text and the context of the command.

import { sayLine } from './chat.js';
import { tr } from './text.js';
import { CONTROL_TOKEN_COLORS, DAMAGE_TO, defaultControlTokName, defaultParameters } from './constants.js';
import { toFullColor } from './links.js';
import { decodeInlineExpression } from './parsing.js';
import { saveList } from './rolls.js';
import { ChatError, isNumber } from './utils.js';

/** How many damage formulas an AoE can have: --damageFormula1 to --damageFormula10. */
export const MAX_DAMAGE_FORMULAS = 10;

/**
 * The options of a new AoE before any --option is read.
 *
 * @returns {object} Default options; cardParameters is a fresh copy of the default chat card style.
 */
export const aoeDefaults = () => ({
  whisperAll: undefined, //undefined for the setting's; true whispers the caster, 'gm' the GM alone
  whisperResults: false,
  selectedID: undefined,
  once: '', //an id only one AoE can be made with
  playerID: undefined, //which player called the script. Will determine who gets whispered results
  radius: 'variable', //maximum radius, in pixels
  sized: false, //the radius came from --size, so it is half the full width
  wallWidth: 70,
  originType: 'center', //"nearest" corner/face, "center"
  aoeType: 'line',
  offsetX: 0,
  offsetY: 0,
  forceIntersection: undefined,
  coneWidth: undefined,
  minGridArea: 0.01, //from 0 to 1, minimum fraction of grid cell to be "counted" as within AoE (ignored for lines)
  minTokArea: 0.01, //from 0 to 1, minimum fraction of token area in order to be "counted" as within AoE
  fxType: '',
  controlTokName: defaultControlTokName,
  controlTokSize: 1,
  controlTokSide: -999,
  controlTokColor: undefined, //undefined for the setting's colour
  aoeColor: '#ff000050',
  aoeOutlineColor: '#ff0000',
  gridColor: '#000000',
  instant: false,
  isDrawing: false,
  ignoreAttr: '',
  ignoreVal: '',
  outlineOnly: false,
  blockedBy: 'none', //'none', 'line' (stops at walls) or 'spread' (also flows round corners)
  aoeLayer: undefined, //undefined for the setting's layer
  aoeImage: '', //an image from a Roll20 library, shown instead of the squares
  DC: 0,
  noSave: false,
  saveFormula: '',
  saveName: '',
  saveType: '', //'dex' or 'ref' for a save that Evasion can count for, from --saveType or the named save
  formulaType: '',
  evasion: 'auto', //true or false (--evasion) decides whether Evasion counts, whatever the save
  damageFormula1: 'damageFormula1',
  damageFormula2: 'damageFormula2',
  rollDamage1: false,
  rollDamage2: false,
  damageBase1: 0,
  damageBase2: 0,
  damageType1: '',
  damageType2: '',
  globalDamage: undefined, //true once --globalDamage asks for the sheet's own modifiers
  moreDamage: undefined, //formulas 3 and up by number, once one is given: { 3: { roll, formula, base, type } }
  damageBar: [1],
  conditionFail: '',
  conditionPass: '',
  zeroHPmarker: '',
  removeAtZero: false,
  autoApply: false,
  damageTo: undefined, //undefined for the setting's; 'npcs' or 'everyone'
  aoeFloat: false,
  tooltip: '',
  damageSaveRule: '*0.5',
  resistanceRule: '*0.5',
  vulnerableRule: '*2',
  immunityRule: '*0',
  resistAttrs: ['npc_resistances'],
  vulnerableAttrs: ['npc_vulnerabilities'],
  immunityAttrs: ['npc_immunities'],
  convertRadius: '', //unit to convert the radius from ("u" or a page unit such as "ft"), or '' for pixels
  convertWidth: '', //the same for the wall width
  hideNames: false,
  getFillColor: false,
  getOutlineColor: false,
  resourceName: '',
  resourceCost: 0,
  resourceAlias: '',
  resourceLimit: '',
  spawnSound: '',
  moveSound: '',
  triggerSound: '',
  deleteSound: '',
  turnName: '',
  turnValue: 0,
  turnFormula: 0,
  linkTurnToToken: true,
  casterCondition: '',
  casterConditionOnFail: false,
  affectsCaster: false,
  cardParameters: { ...defaultParameters },
});

/** Whether an option's text means yes. */
const isYes = (param) => _.contains(['true', 'yes', '1'], param.toLowerCase());

/** Whether an option's text means no. */
const isNo = (param) => _.contains(['false', 'no', '0'], param.toLowerCase());

/** A comma list without spaces round the commas (as the statusmarkers property needs). */
const markerList = (param) =>
  param
    .split(',')
    .map((s) => s.trim())
    .join(',');

/** A comma list as an array of trimmed names. */
const nameList = (param) => param.split(',').map((s) => s.trim());

/** A rule such as "* 0.5" without its spaces. */
const rule = (param) => param.replaceAll(/\s+/g, '');

/** A <<formula>> written for SmartAoE to roll, turned into a Roll20 inline roll: "<<1d20 +a{dodge}>>" → "[[1d20+@{dodge}]]". */
const customFormula = (param) =>
  param.replaceAll('<<', '[[').replaceAll('>>', ']]').replaceAll('a{', '@{').replaceAll(/\s+/g, '');

/** A whole number, or numbers added and taken away. A term may have a sign of its own, as in 13+-1. */
const SUM = /^[+-]?\d+(?:[+-]{1,2}\d+)*$/;

/**
 * Reads a number or a simple sum. A macro such as 13+@{selected|intelligence_mod} arrives as 13+4, or as 13+-1.
 *
 * @param {string} param - What was typed.
 * @returns {number} The total, or NaN when it is neither.
 */
const readSum = (param) => {
  //a space beside a sign goes; one between two numbers stays, which makes it no sum
  const sum = param
    .split(/([+-])/)
    .map((part) => part.trim())
    .join('');
  if (!SUM.test(sum)) return Number.NaN;
  return [...sum.matchAll(/([+-]{0,2})(\d+)/g)].reduce(
    (total, [, signs, digits]) => total + (signs.split('-').length % 2 ? 1 : -1) * digits,
    0,
  );
};

/** Reads a number with an optional unit ("30ft", "6u") into a value and the unit to convert from. */
const sizeWithUnit = (valueKey, unitKey) => (o, param) => {
  o[valueKey] = Number.parseFloat(param);
  //if not an empty string, we will use page settings to convert radius to "u" or other map-defined units. A later
  //size with no unit replaces an earlier one's unit too
  o[unitKey] = /[a-z]+/i.exec(param)?.[0] ?? '';
};

const fixedRadius = sizeWithUnit('radius', 'convertRadius');

/** Reads --radius: a size, or "variable" (the default), where the control token sets it. */
const readRadius = (o, param) => {
  o.sized = false;
  if (param.toLowerCase() === 'variable') {
    o.radius = 'variable';
    o.convertRadius = '';
  } else {
    fixedRadius(o, param);
  }
};

/** Reads --size: the full width of a circle or square, kept as its radius (half of it). */
const readSize = (o, param) => {
  fixedRadius(o, param);
  o.radius /= 2;
  o.sized = true;
};

/** Sets an option to the text as given. */
const text = (key) => (o, param) => {
  o[key] = param;
};

/** Sets a chat card style setting to the text as given. */
const cardText = (key) => (o, param) => {
  o.cardParameters[key] = param;
};

/** Sets an option to true when the text means yes, and leaves it alone otherwise. */
const onlyYes = (key) => (o, param) => {
  if (isYes(param)) {
    o[key] = true;
  }
};

/** Sets an option to whether the text means yes. */
const yesNo = (key) => (o, param) => {
  o[key] = isYes(param);
};

/** What --whisperAll can say, besides yes and no. */
const WHISPER_ALL = { gm: 'gm', caster: true, on: true, everyone: false, off: false };

/**
 * Reads --whisperAll: who gets the results card. A word it does not know is an error, as taking it for no would show
 * everyone what was meant to be hidden.
 *
 * @param {object} o - Options being built.
 * @param {string} param - The option text.
 * @param {object} ctx - Includes errors (added to).
 */
const readWhisperAll = function (o, param, { errors }) {
  const word = param.toLowerCase();
  if (isYes(word) || isNo(word)) {
    o.whisperAll = isYes(word);
  } else if (Object.hasOwn(WHISPER_ALL, word)) {
    o.whisperAll = WHISPER_ALL[word];
  } else {
    errors.push(tr('errors.whisperAll'));
  }
};

/**
 * Reads --once. A blank id, or a placeholder an older CRL left as it was, would let through every click or only the
 * first one ever, so both are errors.
 *
 * @param {object} o - Options being built.
 * @param {string} param - The option text.
 * @param {object} ctx - Includes errors (added to).
 */
const readOnce = function (o, param, { errors }) {
  if (param === '' || param.includes('${')) {
    errors.push(tr('errors.once', { sample: '${rollid}' }));
  } else {
    o.once = param;
  }
};

/**
 * Reads --damageTo: whose hit points Apply all and --autoApply change. A word it does not know is an error, as taking it
 * for everyone would damage the player characters it was meant to spare.
 *
 * @param {object} o - Options being built.
 * @param {string} param - The option text.
 * @param {object} ctx - Includes errors (added to).
 */
const readDamageTo = function (o, param, { errors }) {
  const word = param.trim().toLowerCase();
  if (DAMAGE_TO.includes(word)) {
    o.damageTo = word;
  } else {
    errors.push(tr('errors.damageTo'));
  }
};

/**
 * Reads a cone --aoeType: a 5e cone, a Pathfinder cone, or a cone with its width in degrees (90 when none is given).
 *
 * @param {object} o - Options being built.
 * @param {string} w - The option text in lower case.
 * @param {string} param - Option text, e.g. "cone, 60".
 * @param {object} ctx - Command context (whisperString).
 */
const readConeType = (o, w, param, ctx) => {
  if (w.includes('5econe')) {
    o.aoeType = '5econe';
    o.coneWidth = 53.14;
  } else if (w.includes('pfcone')) {
    o.aoeType = 'PFcone';
    o.coneWidth = 90;
  } else {
    o.aoeType = 'cone';
    const parts = param.split(',').map((part) => part.trim());
    const tempType = parts.filter((part) => part.toLowerCase() !== 'float');
    //a plain "cone" is a 90deg cone; only a "float" or a width that is given but unreadable is worth a warning
    const widthGiven = tempType.length > 1 && tempType[1] !== '';
    o.coneWidth = widthGiven ? Number.parseFloat(tempType[1]) : 90;
    if (!widthGiven && tempType.length < parts.length) {
      sayLine(ctx.whisperString, tr('messages.coneFloat'));
    }
    if (!isNumber(o.coneWidth)) {
      sayLine(ctx.whisperString, tr('messages.coneWidth'));
      o.coneWidth = 90;
    }
  }
};

/**
 * Reads --aoeType: the shape, and for a circle or square whether it floats (is placed by its control token).
 *
 * @param {object} o - AoE options.
 * @param {string} param - The value as written, e.g. "circle, float" or "cone, 60".
 * @param {object} ctx - Includes whisperString.
 */
const readAoeType = (o, param, ctx) => {
  const w = param.toLowerCase();
  if (w.includes('circle') || w.includes('sq')) {
    if (w.includes('circle')) {
      o.aoeType = w.includes('pfcircle') ? 'PFcircle' : 'circle';
    } else {
      o.aoeType = 'square';
    }
    if (w.includes('float')) {
      o.aoeFloat = true;
    }
  } else if (w.includes('cone')) {
    readConeType(o, w, param, ctx);
  } else if (w.includes('wall')) {
    o.aoeType = 'wall';
    o.aoeFloat = true;
    o.originType = 'nearest,face';
  } else {
    //default
    o.aoeType = 'line';
  }
};

/**
 * Reads a fill or outline colour: an HTML colour, or "player" for the caller's colour (looked up later when another
 * Mod called SmartAoE).
 *
 * @param {string} key - 'aoeColor' or 'aoeOutlineColor'.
 * @param {string} laterFlag - Option that asks for the player's colour once --playerID is known.
 * @returns {Function} The option reader.
 */
const playerColour = (key, laterFlag) => (o, param, ctx) => {
  //user passed an html color
  if (param.includes('#')) {
    o[key] = toFullColor(param.split('#')[1]);
  } else if (param.includes('player') && 'API' !== ctx.msg.playerid) {
    if (ctx.player) {
      //player was obtained from msg.playerid. Will fail when called from API
      o[key] = ctx.player.get('color') + '50';
    } else {
      sayLine(ctx.whisperString, tr('messages.playerColour', { key }));
    }
  } else if ('API' === ctx.msg.playerid) {
    //attempt to get player color later in the script (after all args have been parsed - user should have passed a playerID)
    o[laterFlag] = true;
  }
};

/**
 * Reads what a --damageFormula says: a <<formula>> for SmartAoE to roll, an inline roll, or a fixed number.
 *
 * @param {string} param - The option text.
 * @param {object} ctx - Includes inlines, the inline rolls in the text.
 * @returns {{formula: string}|{base: number}} The formula to roll, or the number.
 */
const readDamage = function (param, ctx) {
  if (param.includes('<<')) {
    //custom formula, user-defined: "<<(8+?{Cast at what level?|3,0|4,1})d6>>" becomes something like "[[(8+1)d6]]"
    return { formula: customFormula(param) };
  }
  if (ctx.inlines[0] === undefined) {
    return { base: Number.parseInt(param) };
  }
  return { formula: `[[${decodeInlineExpression(ctx.inlines[0].expression)}]]` };
};

/**
 * Makes the reader of --damageFormula1 or 2.
 *
 * @param {number} n - 1 or 2.
 * @returns {Function} The option reader.
 */
const damageFormula = (n) => (o, param, ctx) => {
  const { formula, base } = readDamage(param, ctx);
  if (formula === undefined) {
    o[`damageBase${n}`] = base;
  } else {
    o[`damageFormula${n}`] = formula;
    o[`rollDamage${n}`] = true;
  }
};

/** Changes one of the formulas from the third on, starting it when it is new. */
const setMoreDamage = function (o, n, changes) {
  const blank = { roll: false, formula: '', base: 0, type: '' };
  o.moreDamage = { ...o.moreDamage, [n]: { ...blank, ...o.moreDamage?.[n], ...changes } };
};

/** The readers of --damageFormula3 and --damageType3, and so on up to MAX_DAMAGE_FORMULAS. */
const MORE_DAMAGE_READERS = Object.fromEntries(
  Array.from({ length: MAX_DAMAGE_FORMULAS - 2 }, (_unused, i) => i + 3).flatMap((n) => [
    [
      `damageformula${n}`,
      (o, param, ctx) => {
        const { formula, base } = readDamage(param, ctx);
        setMoreDamage(o, n, formula === undefined ? { roll: false, base } : { roll: true, formula });
      },
    ],
    [`damagetype${n}`, (o, param) => setMoreDamage(o, n, { type: param })],
  ]),
);

/** Reads --resource|attrName, cost, alias, limit. */
const readResource = (o, param, ctx) => {
  const r = param.split(',');
  o.resourceName = r[0].trim();
  if (r.length > 1) {
    o.resourceCost = Number.parseFloat(r[1].trim());
    if (!isNumber(o.resourceCost)) {
      ctx.errors.push(tr('errors.resourceCost', { value: r[1] }));
    }
  } else {
    o.resourceCost = 1;
  }
  o.resourceAlias = r.length > 2 && r[2].trim() !== '' ? r[2].trim() : o.resourceName;
  //a limit makes the resource count up (uses so far, e.g. 2024 sheet *_slots_expended) instead of down
  o.resourceLimit = r.length > 3 ? r[3].trim() : '';
};

/** Reads --turnorder|name, value, formula, linked. */
const readTurnOrder = (o, param, ctx) => {
  const t = nameList(param);
  o.turnName = t[0];
  if (t.length > 1) {
    if (Number.isNaN(Number.parseInt(t[1]))) {
      ctx.errors.push(tr('errors.turnValue'));
    } else {
      o.turnValue = Number.parseInt(t[1]);
    }
  }
  if (t.length > 2) {
    if (Number.isNaN(Number.parseInt(t[2]))) {
      ctx.errors.push(tr('errors.turnFormula'));
    } else {
      o.turnFormula = Number.parseInt(t[2]);
    }
  }
  if (t.length > 3) {
    o.linkTurnToToken = !isNo(t[3]);
  }
};

/** Reads --blockedBy|walls, "walls, spread" or none. */
const readBlockedBy = (o, param, ctx) => {
  const words = nameList(param.toLowerCase());
  if (_.contains(['none', 'off', 'false', 'no', '0'], words[0])) {
    o.blockedBy = 'none';
  } else if (words[0].startsWith('wall')) {
    o.blockedBy = words.includes('spread') ? 'spread' : 'line';
  } else {
    ctx.errors.push(tr('errors.blockedBy'));
  }
};

/** Reads --aoeLayer: the objects, GM, map or foreground layer. */
const readLayer = (o, param, ctx) => {
  if (/obj|tok/i.test(param)) {
    o.aoeLayer = 'objects';
  } else if (/gm/i.test(param)) {
    o.aoeLayer = 'gmlayer';
  } else if (/map/i.test(param)) {
    o.aoeLayer = 'map';
  } else if (/fore/i.test(param)) {
    o.aoeLayer = 'foreground';
  } else {
    ctx.errors.push(tr('errors.layer'));
  }
};

/** A sum that Roll20 can roll as it stands: numbers, dice, attributes (@{reflex}) and, after them, labels ([MOD]). */
const ROLLABLE = /^(?!\[)(?:@\{[^{}]+\}|\[[^[\]]*\]|[\dd+\-*/().])+$/i;

/** A sum as an inline roll. Roll20 can't start one with a minus. */
const inlineRoll = (sum) => `[[${String(sum).replace(/^-/, '0-')}]]`;

/**
 * Turns a --saveFormula that holds [[…]] back into something to roll. Roll20 rolled it before SmartAoE saw it, so the
 * text has only its total: sent as plain text, no roll would come back and every save would fail. "$[[0]]+5" with a
 * roll of 10 becomes "[[10+5]]". In other text, such as "REF: $[[0]]", each total becomes a roll of its own, and the
 * first one counts, as with <<…>>.
 *
 * @param {string} formula - The formula with the totals in place.
 * @param {object} ctx - Includes raw, the text as it was sent, and inlines, its rolls.
 * @returns {string} The formula to roll for each target.
 */
const rolledFormula = function (formula, { raw, inlines }) {
  if (ROLLABLE.test(formula)) return inlineRoll(formula);
  const totals = inlines.map(({ total }) => inlineRoll(total));
  return customFormula(raw.replaceAll(/\$\[\[\d+\]\]/g, () => totals.shift()));
};

/** Reads --saveFormula: a named save (5eDEX …) or a formula of the GM's own. */
const readSaveFormula = (o, param, ctx) => {
  const s = param.toLowerCase();
  if (Object.hasOwn(saveList, s)) {
    o.saveFormula = saveList[s].formula;
    o.saveName = saveList[s].name;
    o.formulaType = saveList[s].type ?? '';
  } else {
    //custom formula, user-defined: "<<1d20 +a{dodge}[DODGE]>>" becomes "[[1d20+@{dodge}[DODGE]]]"
    const formula = customFormula(param);
    o.saveFormula = ctx.inlines.length > 0 && !formula.includes('[[') ? rolledFormula(formula, ctx) : formula;
    o.formulaType = '';
  }
};

/** Reads --saveType: what a custom --saveFormula rolls, for Evasion. */
const readSaveType = (o, param, ctx) => {
  const type = /^(dex|ref)/i.exec(param);
  if (type) {
    o.saveType = type[1].toLowerCase();
  } else if (/^(str|con|int|wis|cha|fort|will|none|other)/i.test(param)) {
    o.saveType = 'other';
  } else {
    ctx.errors.push(tr('errors.saveType'));
  }
};

const CARD_TEXT_OPTIONS = [
  'title',
  'leftsub',
  'rightsub',
  'titlecardbackground',
  'titlefontface',
  'titlefontcolor',
  'titlefontsize',
  'titlefontlineheight',
  'subtitlefontface',
  'subtitlefontcolor',
  'subtitlefontsize',
  'bodyfontface',
  'bodyfontsize',
  'tablebgcolor',
  'tableborder',
  'tableborderradius',
  'tableshadow',
  'titlecardbottomborder',
  'evenrowbackground',
  'oddrowbackground',
  'evenrowfontcolor',
  'oddrowfontcolor',
];

const describe = (o, param) => {
  o.cardParameters.descriptiontext = param.replaceAll(/%(.*?)%/g, '<$1>');
};

const hideNames = onlyYes('hideNames');

/** How each lower-cased --option is read. */
export const OPTION_READERS = {
  selectedid: (o, param) => {
    //blank, as when another Mod had no id to fill in: the selected token is used
    o.selectedID = param.trim() || undefined;
  },
  playerid: text('playerID'),
  once: readOnce,
  radius: readRadius,
  size: readSize,
  width: sizeWithUnit('wallWidth', 'convertWidth'),
  controltokname: text('controlTokName'),
  controltoksize: (o, param) => {
    o.controlTokSize = Number.parseFloat(param);
  },
  controltokside: text('controlTokSide'),
  controltokcolor: (o, param, ctx) => {
    o.controlTokColor = param.toLowerCase();
    if (!CONTROL_TOKEN_COLORS.includes(o.controlTokColor)) {
      ctx.errors.push(tr('errors.controlTokColor', { colours: CONTROL_TOKEN_COLORS.join(', ') }));
    }
  },
  aoetype: readAoeType,
  origin: text('originType'),
  offset: (o, param) => {
    const direction = param.split(',');
    o.offsetX = Number.parseFloat(direction[0]); //converted to pixels later
    o.offsetY = Number.parseFloat(direction[1]);
  },
  forceintersection: (o, param) => {
    if (isYes(param)) {
      o.forceIntersection = true;
      o.isDrawing = true;
    } else if (isNo(param)) {
      o.forceIntersection = false;
    }
  },
  mingridarea: (o, param) => {
    o.minGridArea = Number.parseFloat(param);
  },
  mintokarea: (o, param) => {
    o.minTokArea = Number.parseFloat(param);
  },
  fx: text('fxType'),
  aoecolor: playerColour('aoeColor', 'getFillColor'),
  aoeoutlinecolor: playerColour('aoeOutlineColor', 'getOutlineColor'),
  gridcolor: (o, param) => {
    if (param.includes('#')) {
      o.gridColor = toFullColor(param.split('#')[1]);
    }
  },
  instant: yesNo('instant'),
  isdrawing: (o, param) => {
    if (o.aoeFloat || isYes(param)) {
      o.isDrawing = true;
    }
  },
  ignore: (o, param) => {
    const ig = nameList(param);
    if (ig.length < 2) {
      throw new ChatError(tr('errors.ignore'));
    }
    o.ignoreAttr = ig[0];
    o.ignoreVal = ig[1];
  },
  dc: (o, param) => {
    o.DC = readSum(param);
    //a word: the name of a value on the caster's sheet, looked up once the caster is known (readSaveDC). Anything else
    //that is not a number or a sum, such as 13*2, is refused there
    o.dcAttr = Number.isNaN(o.DC) && !/^[+-]?\d/.test(param.trim()) ? param.trim() : undefined;
    o.dcGiven = true;
  },
  nosave: (o, param) => {
    if (isYes(param)) {
      o.noSave = true;
      o.DC = 999999;
    }
  },
  saveformula: readSaveFormula,
  savetype: readSaveType,
  evasion: (o, param) => {
    if (isYes(param)) o.evasion = true;
    else o.evasion = isNo(param) ? false : 'auto';
  },
  bar: (o, param) => {
    o.damageBar = param.split(',').map((b) => Number.parseInt(b.trim()));
  },
  autoapply: onlyYes('autoApply'),
  damageto: readDamageTo,
  damageformula1: damageFormula(1),
  damageformula2: damageFormula(2),
  damagetype1: text('damageType1'),
  damagetype2: text('damageType2'),
  ...MORE_DAMAGE_READERS,
  globaldamage: onlyYes('globalDamage'),
  conditionfail: (o, param) => {
    o.conditionFail = markerList(param);
  },
  conditionpass: (o, param) => {
    o.conditionPass = markerList(param);
  },
  zerohpmarker: (o, param) => {
    o.zeroHPmarker = markerList(param);
  },
  removeatzero: onlyYes('removeAtZero'),
  resistattr: (o, param) => {
    o.resistAttrs = nameList(param);
  },
  vulnerableattr: (o, param) => {
    o.vulnerableAttrs = nameList(param);
  },
  immunityattr: (o, param) => {
    o.immunityAttrs = nameList(param);
  },
  damagesaverule: (o, param) => {
    o.damageSaveRule = rule(param);
  },
  resistancerule: (o, param) => {
    o.resistanceRule = rule(param);
  },
  vulnerablerule: (o, param) => {
    o.vulnerableRule = rule(param);
  },
  hidename: hideNames,
  hidenames: hideNames,
  desc: describe,
  description: describe,
  ...Object.fromEntries(CARD_TEXT_OPTIONS.map((key) => [key, cardText(key)])),
  //moved the results card for chat avatars; every card now lines up without it, so old macros may still send it
  chatavatarsenabled: () => {},
  resource: readResource,
  spawnsound: text('spawnSound'),
  movesound: text('moveSound'),
  triggersound: text('triggerSound'),
  deletesound: text('deleteSound'),
  whisperall: readWhisperAll,
  whisperresults: yesNo('whisperResults'),
  turnorder: readTurnOrder,
  tooltip: text('tooltip'),
  blockedby: readBlockedBy,
  outlineonly: yesNo('outlineOnly'),
  aoelayer: readLayer,
  aoeimage: (o, param) => {
    o.aoeImage = param.toLowerCase() === 'none' ? '' : param;
  },
  castercondition: (o, param) => {
    const c = nameList(param);
    o.casterCondition = c[0];
    if (c.length > 1) {
      o.casterConditionOnFail = /onfail/i.test(param);
    }
  },
  affectscaster: yesNo('affectsCaster'),
};

/**
 * Reads every --option of a !smartaoe command into an options object.
 *
 * @param {{cmd:string, params:string, inlines:object[], raw:string}[]} args - Arguments from parseArgs.
 * @param {object} ctx - Command context: msg, player (the caller, for --aoeColor|player) and whisperString.
 * @returns {{options: object, errors: string[]}} The options, and any problems to report before going on.
 */
export const readAoeOptions = function (args, ctx) {
  const options = aoeDefaults();
  const errors = [];
  for (const arg of args) {
    const option = arg.cmd.toLowerCase().trim();
    const reader = Object.hasOwn(OPTION_READERS, option) ? OPTION_READERS[option] : undefined;
    if (reader) {
      reader(options, arg.params.trim(), { ...ctx, inlines: arg.inlines, raw: arg.raw, errors });
    } else {
      errors.push(tr('errors.unknownParameter', { name: option }));
    }
  }
  return { options, errors };
};
