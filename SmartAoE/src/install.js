// ————— INSTALL —————

import { sayError, sayLine } from './chat.js';
import { tr } from './text.js';
import { defaultControlTokName, schemaVersion, scriptName, version } from './constants.js';
import { resetLinks } from './links.js';
import { getCleanImgsrc } from './points.js';

/**
 * One preset AoE ability of the control token character.
 *
 * @param {string} name - Ability name.
 * @param {string[]} params - "parameter|value" of its !smartaoe macro.
 * @returns {Array} The ability as [name, macro action, token action?].
 */
const preset = (name, params) => {
  const lines = params.map((p) => `  --${p}\n`).join('');
  return [name, `!smartaoe {{\n${lines}}}`, false];
};

/**
 * A preset AoE in several sizes.
 *
 * @param {string} suffix - The abilities' names after the size, such as "Square-Caster".
 * @param {number[]} sizes - Sizes in feet.
 * @param {Function} params - Gives the parameters for a size.
 * @returns {Array[]} Abilities.
 */
const presets = (suffix, sizes, params) => sizes.map((ft) => preset(`${ft}ft-${suffix}`, params(ft)));

const FX = 'fx|burn-fire';
const HALF_SQUARE = 'minGridArea|0.5';
const FROM_FACE = 'origin|nearest, face';
const CENTRES = 'forceIntersection|0';
const CORNERS = 'forceIntersection|1';

/**
 * A shape cast at range, in every size, and the one whose size is set by moving its control token.
 *
 * @param {string} suffix - The abilities' names after the size.
 * @param {string} type - --aoeType.
 * @param {string[]} rest - Other parameters.
 * @returns {Array[]} Abilities.
 */
const rangePresets = (suffix, type, rest) => [
  ...presets(suffix, [5, 10, 20, 30, 40], (ft) => [`aoeType|${type}, float`, `radius|${ft / 2}ft`, ...rest]),
  preset(`Variable-${suffix}`, [`aoeType|${type}`, ...rest]),
];

/**
 * A shape centred on the caster.
 *
 * @param {string} suffix - The abilities' names between the size and "-Caster".
 * @param {number[]} sizes - Radii in feet.
 * @param {string} type - --aoeType.
 * @param {string[]} rest - Other parameters.
 * @returns {Array[]} Abilities.
 */
const casterPresets = (suffix, sizes, type, rest) =>
  presets(`${suffix}-Caster`, sizes, (ft) => [
    `aoeType|${type}, float`,
    'controlTokName|self',
    `radius|${ft}ft`,
    ...rest,
  ]);

/**
 * A line or cone from the caster.
 *
 * @param {string} suffix - The abilities' names after the size.
 * @param {number[]} sizes - Lengths in feet.
 * @param {string} type - --aoeType.
 * @param {string[]} rest - Other parameters.
 * @returns {Array[]} Abilities.
 */
const aimedPresets = (suffix, sizes, type, rest) =>
  presets(suffix, sizes, (ft) => [`aoeType|${type}`, `radius|${ft}ft`, ...rest]);

const ALL_SIZES = [5, 10, 15, 20, 30, 40];
const CONE_SIZES = [15, 30, 60];
const CASTER_CIRCLE = [HALF_SQUARE, CENTRES, FX];
const CONE_5E = [FROM_FACE, 'minGridArea|0.25', FX];
const CONE_PF = ['origin|nearest', CORNERS, 'minGridArea|0.50', FX];
const CONE_ANY = 'cone, ?{Enter cone angle|90}'; //the user enters the angle
const CONE_ANY_START = ['minGridArea|0.50', FROM_FACE];

/**
 * Abilities given to the AoEControlToken character SmartAoE creates on first run: [name, macro action, token
 * action?]. The AoEGenerator macro links to the AoE ones by name.
 */
export const CONTROL_TOKEN_ABILITIES = [
  ['CW', '!smartrotateorigin cw', true],
  ['CCW', '!smartrotateorigin ccw', true],
  ['Trigger-ALL', '!smarttrigger', true],
  ['Trigger-Target', '!smartquery @{target|Choose a Target|token_id}', true],
  ...rangePresets('Square', 'square', [FX]),
  ...rangePresets('Circle', 'circle', [HALF_SQUARE, FX]),
  ...rangePresets('PF-Circle', 'PFcircle', [HALF_SQUARE, FX]),
  ...casterPresets('Square', [5, 10, 15, 20, 30], 'square', [CENTRES, FX]),
  ...casterPresets('Square', [40], 'square', [CENTRES]),
  ...casterPresets('Circle', ALL_SIZES, 'circle', CASTER_CIRCLE),
  ...casterPresets('PF-Circle', ALL_SIZES, 'PFcircle', CASTER_CIRCLE),
  ...aimedPresets('Line', [30, 60, 100], 'line', [FX]),
  preset('Variable-Line', ['aoeType|line', FX]),
  ...aimedPresets('5eCone', CONE_SIZES, '5econe', CONE_5E),
  preset('Variable-5eCone', ['aoeType|5econe', ...CONE_5E]),
  ...aimedPresets('PFCone', [15], 'PFcone', [FROM_FACE, CENTRES, 'minGridArea|0.50', FX]),
  ...aimedPresets('PFCone', [30, 60], 'PFcone', CONE_PF),
  preset('Variable-PFCone', ['aoeType|PFcone', ...CONE_PF]),
  ...aimedPresets('Cone', CONE_SIZES, CONE_ANY, [...CONE_ANY_START, CENTRES, FX]),
  preset('Variable-Cone', [`aoeType|${CONE_ANY}`, ...CONE_ANY_START, CORNERS, FX]),
];

/** Stored schema versions that only need their version number updated (anything else is reset). */
const UPGRADABLE_SCHEMAS = new Set([0.1, 'UpdateSchemaVersion']);

/**
 * Creates the control token character (reticle default token plus CW/CCW/Trigger token actions and the preset AoE
 * abilities) when the journal has none, and tells the GM.
 *
 * @param {string} charName - The character's name.
 */
const ensureControlTokenCharacter = function (charName) {
  const URL = 'https://s3.amazonaws.com/files.d20.io/images/219939338/Q-RiO5B4NhyaPGwc1YMz9w/max.png?1620037815'; //reticle image

  const controlTokenChars =
    findObjs(
      {
        _type: 'character',
        name: charName,
      },
      { caseInsensitive: true },
    ) || [];

  if (controlTokenChars.length === 0) {
    log(`====> From ${scriptName}: The default ${charName} character does not exist! Creating now.`);

    const charObj = {
      avatar: URL,
      name: charName,
      inplayerjournals: 'all',
      controlledby: 'all',
    };
    const newChar = createObj('character', charObj);
    if (newChar) {
      const charID = newChar.get('_id');
      const pageID = Campaign().get('playerpageid');

      //create/set the default token for the control token character
      const tokObj = {
        imgsrc: getCleanImgsrc(URL),
        represents: charID,
        name: charName,
        has_bright_light_vision: true, //UDL
        light_hassight: true, //LDL
        width: 70,
        height: 70,
        left: 100,
        top: 100,
        layer: 'objects',
        pageid: pageID,
      };

      const newTok = createObj('graphic', tokObj);
      if (newTok) {
        setDefaultTokenForCharacter(newChar, newTok);
        newTok.remove();
      }

      //create common abilities for the new character
      CONTROL_TOKEN_ABILITIES.forEach(([name, action, istokenaction]) => {
        createObj('ability', { characterid: charID, name, action, istokenaction });
      });

      log(`====> From ${scriptName}: Character (${charName}) was created.`);
      sayLine('/w gm', tr('messages.characterMade', { name: charName }));
    }
  }
};

/**
 * The AoE Generator macro's text: a whispered menu of plain shapes (squares, circles, lines and cones of set sizes)
 * that run the AoEControlToken character's abilities.
 *
 * @returns {string} Macro action text.
 */
export const buildGeneratorMacroText = function () {
  const arrow = `🏹`;
  const explosion = `💥`;
  return (
    `/w gm &{template:default}{{name=AoE Generator}} {{${arrow}${arrow}&nbsp;***CAST AT RANGE*** ${arrow}${arrow}&nbsp;\n` +
    `**_____Square / Cube______**&nbsp;\n` +
    `[5ft](~AoEControlToken|5ft-Square) [10ft](~AoEControlToken|10ft-Square) [20ft](~AoEControlToken|20ft-Square) [30ft](~AoEControlToken|30ft-Square) [40ft](~AoEControlToken|40ft-Square)\n` +
    `**_____Circle / Sphere______**&nbsp;\n` +
    `[5ft](~AoEControlToken|5ft-Circle) [10ft](~AoEControlToken|10ft-Circle) [20ft](~AoEControlToken|20ft-Circle) [30ft](~AoEControlToken|30ft-Circle) [40ft](~AoEControlToken|40ft-Circle)\n` +
    `**____PF Circle / Sphere____**&nbsp;\n` +
    `[5ft](~AoEControlToken|5ft-PF-Circle) [10ft](~AoEControlToken|10ft-PF-Circle) [20ft](~AoEControlToken|20ft-PF-Circle) [30ft](~AoEControlToken|30ft-PF-Circle) [40ft](~AoEControlToken|40ft-PF-Circle)\n` +
    `------------------------------------------\n` +
    `((${explosion})) ***FROM CASTER*** ((${explosion}))&nbsp;&nbsp;\n` +
    `**_____Square / Cube______**&nbsp;\n` +
    `[5ft](~AoEControlToken|5ft-Square-Caster) [10ft](~AoEControlToken|10ft-Square-Caster) [15ft](~AoEControlToken|15ft-Square-Caster) [20ft](~AoEControlToken|20ft-Square-Caster) [30ft](~AoEControlToken|30ft-Square-Caster)\n` +
    `[40ft](~AoEControlToken|40ft-Square-Caster) [Variable](~AoEControlToken|Variable-Square)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\n` +
    `**_____Circle / Sphere______**&nbsp;\n` +
    `[5ft](~AoEControlToken|5ft-Circle-Caster) [10ft](~AoEControlToken|10ft-Circle-Caster) [15ft](~AoEControlToken|15ft-Circle-Caster) [20ft](~AoEControlToken|20ft-Circle-Caster) [30ft](~AoEControlToken|30ft-Circle-Caster)\n` +
    `[40ft](~AoEControlToken|40ft-Circle-Caster) [Variable](~AoEControlToken|Variable-Circle)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\n` +
    `**____PF Circle / Sphere____**&nbsp;\n` +
    `[5ft](~AoEControlToken|5ft-PF-Circle-Caster) [10ft](~AoEControlToken|10ft-PF-Circle-Caster) [15ft](~AoEControlToken|15ft-PF-Circle-Caster) [20ft](~AoEControlToken|20ft-PF-Circle-Caster) [30ft](~AoEControlToken|30ft-PF-Circle-Caster)\n` +
    `[40ft](~AoEControlToken|40ft-PF-Circle-Caster) [Variable](~AoEControlToken|Variable-PF-Circle)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\n` +
    `**__________Line__________**&nbsp;\n` +
    `[30ft](~AoEControlToken|30ft-Line) [60ft](~AoEControlToken|60ft-Line) [100ft](~AoEControlToken|100ft-Line) [Variable](~AoEControlToken|Variable-Line)\n` +
    `**_______Cone (Query)______**\n` +
    `[15ft](~AoEControlToken|15ft-Cone) [30ft](~AoEControlToken|30ft-Cone) [60ft](~AoEControlToken|60ft-Cone) [Variable](~AoEControlToken|Variable-Cone)\n` +
    `**_________5e-Cone________**\n` +
    `[15ft](~AoEControlToken|15ft-5eCone) [30ft](~AoEControlToken|30ft-5eCone) [60ft](~AoEControlToken|60ft-5eCone) [Variable](~AoEControlToken|Variable-5eCone)\n` +
    `**_________PF-Cone________**\n` +
    `[15ft](~AoEControlToken|15ft-PFCone) [30ft](~AoEControlToken|30ft-PFCone) [60ft](~AoEControlToken|60ft-PFCone) [Variable](~AoEControlToken|Variable-PFCone)\n` +
    `}}`
  );
};

/**
 * Creates the GM's AoE Generator collections macro when there is none, and tells the GM.
 *
 * @param {string} macroName - The macro's name.
 */
const ensureGeneratorMacro = function (macroName) {
  const menuMacros =
    findObjs(
      {
        _type: 'macro',
        name: macroName,
      },
      { caseInsensitive: true },
    ) || [];

  if (menuMacros.length === 0) {
    log(`====> From ${scriptName}: Creating collections macro: ${macroName}`);

    const actionText = buildGeneratorMacroText();

    const players = findObjs({ _type: 'player' }).filter((p) => playerIsGM(p.get('_id')));
    if (players.length === 0) {
      log(`====> From ${scriptName}: No GM found, so the collections macro (${macroName}) was not created.`);
      return;
    }
    const gmID = players[0].get('_id');

    const macro = createObj('macro', { playerid: gmID, name: macroName, visibleto: gmID, action: actionText });

    if (macro) {
      log(`====> From ${scriptName}: Collections macro (${macroName}) was created.`);
      sayLine('/w gm', tr('messages.macroMade', { name: macroName }));
    } else {
      log(`====> From ${scriptName}: Failed to create collections macro (${macroName}).`);
      sayError('/w gm', tr('messages.macroFailed', { name: macroName }));
    }
  }
};

/**
 * Runs on startup: logs the version, creates or resets state[scriptName] when the schema version changes, and sets
 * up the default helpers.
 * If missing, creates the 'AoEControlToken' character (reticle default token plus CW/CCW/Trigger token actions and
 * many preset AoE abilities) and the GM 'AoEGenerator' collections macro, and whispers the GM about what was
 * created. Errors are logged.
 *
 * @returns {Promise<void>} Resolves when setup is complete.
 */
export async function checkInstall() {
  log(scriptName + ' v' + version + ' initialized.');

  //delete state[scriptName];

  if (!_.has(state, scriptName) || state[scriptName].version !== schemaVersion) {
    log('  > Updating Schema to v' + schemaVersion + ' <');
    if (UPGRADABLE_SCHEMAS.has(state[scriptName]?.version)) {
      state[scriptName].version = schemaVersion;
    } else {
      resetLinks();
    }
  }

  //----------------------------------------------------------------------------------
  //  Check for existence of the default control token. Create it if it doesn't exist
  //  Also creates multiple abilities/token actions, plus a collections macro for calling up an AoE Generator chat menu
  //----------------------------------------------------------------------------------
  //declared outside the try block so the catch handler can name them (it threw a ReferenceError and hid the real error)
  const charName = defaultControlTokName;
  const macroName = 'AoEGenerator';
  try {
    ensureControlTokenCharacter(charName);
    ensureGeneratorMacro(macroName);
  } catch (err) {
    log(`Error creating character ${charName} and/or macro ${macroName}: ${err.message}`);
  }
}
