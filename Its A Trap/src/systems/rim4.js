// Roleplaying is Magic 4E trap theme, built into It's a Trap! 4.0.
// From ItsATrap_theme_RoleplayingIsMagic4 3.1.1 by Ada Lindberg, MIT licence.
// The theme's own code is kept as it was; It's a Trap! runs it when the GM
// chooses this theme (see registry.js), with its own `on` and API.

import {
  damageProperty,
  missHalfProperty,
  reportPlain,
  themeCaps,
  themeText,
  TrapTheme,
} from '../themes.js';
import { TrapEffect } from '../trapEffect.js';

/* global CharSheetUtils, HtmlBuilder */

/**
 * Gets the passive perception for a character. It is assumed that
 * Perception is the 12th skill in the character's skill list.
 * @param  {Character}   character
 */
function getPassivePerception(character) {
  let mind = Number.parseInt(
    findObjs({
      _type: 'attribute',
      _characterid: character.get('_id'),
      name: 'mind',
    })[0].get('current')
  );

  let skill = RiM4Dice.getSkill(character, 'perception');
  let result = 4 + mind;
  if (skill) {
    if (skill.trained) result += 3;
    if (skill.improved) result += 2;
    if (skill.greater) result += 1;
    result += (skill.misc || 0) + (skill.advDis || 0);
  }
  return result;
}

/**
 * Produces HTML for a faked inline roll result.
 * @param  {int} result
 * @param  {string} tooltip
 * @return {HtmlBuilder}
 */
function htmlRollResult(result, tooltip) {
  return new HtmlBuilder('span.rollResult', result.total, {
    title: tooltip,
  });
}

/**
 * Sends an HTML-stylized message about a noticed trap.
 * @param {(HtmlBuilder|string)} content
 * @param {string} borderColor
 */
function htmlTable(content, borderColor) {
  let table = new HtmlBuilder('table.trapTable', '', {
    style: { 'border-color': borderColor },
  });
  table
    .append('thead.trapTableHead', '', {
      style: { 'background-color': borderColor },
    })
    .append('th', themeText('common.heading', { type: themeCaps(themeText('common.trap')) }));
  table
    .append('tbody')
    .append('tr')
    .append('td', content, {
      style: { padding: '0' },
    });
  return table;
}

/**
 * A Promise wrapper for RiM4Dice.rollSkillCheck.
 * @param {Character} character
 * @param {string} skillName
 * @return {Promise<int, str>}
 */
function rollSkillCheck(character, skillName) {
  return new Promise((resolve, reject) => {
    RiM4Dice.rollSkillCheck(character, skillName, (skillRoll, expr) => {
      resolve([skillRoll, expr]);
    });
  });
}

/**
 * Adds the hit or miss row.
 * @param {HtmlBuilder} content
 * @param {object} effectResult
 */
function appendHitOrMiss(content, effectResult) {
  if (effectResult.trapHit) {
    let row = content.append('.paddedRow');
    row.append('span.hit', `${themeText('common.hit')} `);
    if (effectResult.damage)
      row.append('span', `${themeText('common.damage')} [[${effectResult.damage}]]`);
    else
      row.append(
        'span',
        themeText('common.namedFallsPrey', { name: effectResult.character.get('name') })
      );
  } else {
    let row = content.append('.paddedRow');
    row.append('span.miss', `${themeText('common.miss')} `);
    if (effectResult.damage && effectResult.missHalf)
      row.append(
        'span',
        `${themeText('common.halfDamage')} [[floor((${effectResult.damage})/2)]].`
      );
  }
}

/**
 * Rolls the victim's skill check, or the skill's attribute when the
 * character has no such skill, and records whether the trap hit.
 * @param {Character} character
 * @param {object} effectResult
 * @return {Promise<object>} The effect results.
 */
function rollTrapCheck(character, effectResult) {
  let attr = findObjs({
    _type: 'attribute',
    _characterid: character.get('_id'),
    name: effectResult.skill.attr,
  })[0].get('current');

  return rollSkillCheck(character, effectResult.skill.name)
    .then(([skillRoll, expr]) => {
      if (skillRoll) {
        return [skillRoll, expr];
      }
      // default to primary attribute.
      let rollExpr = '2d6 + ' + attr + ' [' + effectResult.skill.attr + ']';
      return CharSheetUtils.rollAsync(rollExpr).then((attrRoll) => [attrRoll, rollExpr]);
    })
    .then(([checkRoll, rollExpr]) => {
      effectResult.skill.roll = checkRoll;
      effectResult.skill.rollExpr = rollExpr;
      effectResult.trapHit = checkRoll.total < effectResult.skill.dif;
      return effectResult;
    });
}

/**
 * Installs the theme.
 *
 * @param {object} env It's a Trap!'s `on`, API and One-Click options.
 * @returns {void}
 */
export default function install({ on, ItsATrap, globalconfig }) {
  // A cache mapping character names to the row number of their Perception skill.
  // Ideally, the row IDs would be cached instead, since that is impervious to
  // changing the order of the rows.
  // In order to use row IDs, the 5E Shaped character sheet would need hidden
  // attributes in each row to store their IDs.

  const CHAT_NAME = 'ItsATrap-RiM4';

  const THEME_CSS = {
    bold: {
      'font-weight': 'bold',
    },
    critFail: {
      border: '2px solid #B31515',
    },
    critSuccess: {
      border: '2px solid #3FB315',
    },
    hit: {
      color: '#f00',
      'font-weight': 'bold',
    },
    miss: {
      color: '#620',
      'font-weight': 'bold',
    },
    paddedRow: {
      padding: '1px 1em',
    },
    rollResult: {
      'background-color': '#FEF68E',
      color: '#000',
      cursor: 'help',
      'font-size': '1.1em',
      'font-weight': 'bold',
      padding: '0 3px',
    },
    skillNotes: {
      'font-size': '0.8em',
      'font-style': 'italic',
    },
    trapMessage: {
      'background-color': '#ccc',
      color: '#222',
      'font-style': 'italic',
    },
    trapTable: {
      'background-color': '#fff',
      border: 'solid 1px #000',
      'border-collapse': 'separate',
      'border-radius': '10px',
      color: '#222',
      overflow: 'hidden',
      width: '100%',
    },
    trapTableHead: {
      'background-color': '#000',
      color: '#fff',
      'font-weight': 'bold',
    },
  };

  /**
   * Displays the message to notice a trap.
   * @param {Character} character
   * @param {Graphic} trap
   */
  function noticeTrap(character, trap) {
    let content = new HtmlBuilder();
    content.append(
      '.paddedRow trapMessage',
      themeText('common.notices', { name: character.get('name'), type: themeText('common.trap') })
    );
    content.append('.paddedRow', trap.get('name'));

    ItsATrap.noticeTrap(trap, htmlTable(content, '#000').toString(THEME_CSS));
  }

  /**
   * Sends an HTML-stylized message about an activated trap.
   * @param {TrapEffect} effect
   * @param {object} effectResult
   */
  function sendHtmlTrapMessage(effect, effectResult) {
    let content = new HtmlBuilder('div');

    // Add the flavor message.
    content.append('.paddedRow trapMessage', effect.message);

    // Add message for who triggered it.
    if (effectResult.character) {
      let row = content.append('.paddedRow');
      row.append('span.bold', `${themeText('common.target')} `);
      row.append('span', effectResult.character.get('name'));
    }

    // Add the skill check message.
    if (effectResult.character && effectResult.skill) {
      let rollHtml = htmlRollResult(effectResult.skill.roll, effectResult.skill.rollExpr);
      let row = content.append('.paddedRow');
      row.append(
        'span.bold',
        `${themeText('rim4.check', { skill: themeCaps(effectResult.skill.name) })} `
      );
      row.append('span', rollHtml);
      row.append('span', ` ${themeText('rim4.vsDif', { dif: effectResult.skill.dif })}`);

      // Add skill notes.
      let skill = RiM4Dice.getSkill(effectResult.character, effectResult.skill.name);
      if (skill?.notes) content.append('.paddedRow').append('span.skillNotes', skill.notes);

      appendHitOrMiss(content, effectResult);
    }

    // Send the HTML message to the chat.
    effect.announce(htmlTable(content, '#a22').toString(THEME_CSS));
  }

  // Register the theme with ItsATrap.
  on('ready', () => {
    /**
     * A theme for the Roleplaying is Magic 4 character sheet.
     */
    class TrapThemeMLPRIM4 extends TrapTheme {
      get name() {
        return 'MLP-RIM-4';
      }

      /**
       * Display the raw message and play the effect's sound.
       * @inheritdoc
       */
      activateEffect(effect) {
        let character = getObj('character', effect.victim.get('represents'));
        let effectResult = effect.json;

        effectResult.character = character;

        // Automate trap attack/save mechanics.
        Promise.resolve()
          .then(() => {
            if (character && effectResult.skill) {
              return rollTrapCheck(character, effectResult);
            }
            return effectResult;
          })
          .then((effectResult) => {
            // A skill check the victim fails is a failed save.
            if (effectResult.skill?.roll) {
              reportPlain(effect, effectResult.trapHit ? 'saveFailed' : 'savePassed', {
                roll: effectResult.skill.roll.total,
                dc: effectResult.skill.dif,
              });
            } else {
              reportPlain(effect, 'affected');
            }
            sendHtmlTrapMessage(effect, effectResult);
          })
          .catch((err) => {
            reportPlain(effect, 'error', { error: err.message });
            sendChat(CHAT_NAME, '/w gm ' + err.message);
          });
      }

      /**
       * @inheritdoc
       */
      getThemeProperties(trapToken) {
        let trapEffect = new TrapEffect(trapToken).json;
        let skill = trapEffect.skill;
        return [
          damageProperty(trapEffect.damage),
          missHalfProperty(trapEffect),
          {
            id: 'skill',
            name: themeText('rim4.skill'),
            desc: themeText('rim4.skillDesc'),
            value: skill
              ? themeText('rim4.skillValue', { name: skill.name, attr: skill.attr, dif: skill.dif })
              : '',
            properties: [
              {
                id: 'name',
                name: themeText('rim4.skillName'),
                desc: themeText('rim4.skillNameDesc'),
              },
              {
                id: 'attr',
                name: themeText('rim4.attr'),
                desc: themeText('rim4.attrDesc'),
              },
              {
                id: 'dif',
                name: themeText('rim4.dif'),
                desc: themeText('rim4.difDesc'),
              },
            ],
          },
          {
            id: 'spotDif',
            name: themeText('rim4.spotDif'),
            desc: themeText('rim4.spotDifDesc'),
            value: trapEffect.spotDif,
          },
        ];
      }

      /**
       * @inheritdoc
       */
      modifyTrapProperty(trapToken, argv) {
        let trapEffect = new TrapEffect(trapToken).json;

        let prop = argv[0];
        let params = argv.slice(1);

        if (prop === 'damage') trapEffect.damage = params[0];
        if (prop === 'missHalf') trapEffect.missHalf = params[0] === 'yes';
        if (prop === 'skill') {
          trapEffect.skill = {};
          trapEffect.skill.name = params[0];
          trapEffect.skill.attr = params[1];
          trapEffect.skill.dif = params[2];
        }
        if (prop === 'spotDif') trapEffect.spotDif = Number.parseInt(params[0]);

        trapToken.set('gmnotes', JSON.stringify(trapEffect));
      }

      /**
       * @inheritdoc
       */
      passiveSearch(trap, charToken) {
        let effect = new TrapEffect(trap, charToken);
        let character = getObj('character', charToken.get('represents'));

        // Only do passive search for traps that have a spotDC.
        if (effect.json.spotDif && character) {
          Promise.resolve()
            .then(() => {
              let passPerception = getPassivePerception(character);
              return passPerception >= effect.json.spotDif;
            })
            .then((passed) => {
              if (passed) noticeTrap(character, trap);
            })
            .catch((err) => {
              sendChat(CHAT_NAME, '/w gm ' + err.message);
              log(err.stack);
            });
        }
      }
    }

    ItsATrap.registerTheme(new TrapThemeMLPRIM4());
  });
}
