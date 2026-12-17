// Burn Bryte trap theme, built into It's a Trap! 4.0.
// From ItsATrap_theme_BurnBryte 3.0 by Ada Lindberg, MIT licence.
// The theme's own code is kept as it was; It's a Trap! runs it when the GM
// chooses this theme (see registry.js), with its own `on` and API.

import { reportPlain, themeText, TrapTheme } from '../themes.js';
import { TrapEffect } from '../trapEffect.js';

/* global CharSheetUtils, HtmlBuilder */

/**
 * Get the state for this script, creating it for the first time if
 * necessary.
 * @return The state.
 */
function getState() {
  if (!state.itsatrapthemeburnbryte)
    state.itsatrapthemeburnbryte = {
      sheet: undefined,
      trapSpotterAttempts: {},
    };
  // Games saved by earlier versions don't have this.
  if (!state.itsatrapthemeburnbryte.passPercAttempts)
    state.itsatrapthemeburnbryte.passPercAttempts = {};
  return state.itsatrapthemeburnbryte;
}

/**
 * Installs the theme.
 *
 * @param {object} env It's a Trap!'s `on`, API and One-Click options.
 * @returns {void}
 */
export default function install({ on, ItsATrap, globalconfig }) {
  // A mapping of known attribute names for supported character sheets.
  const SHEET_ATTRS = {
    Roll20: {
      perception: 'perception',
    },
    custom: {},
  };

  // Register the theme with ItsATrap.
  on('ready', () => {
    /**
     * The concrete TrapTheme class.
     */
    class TrapThemeBurnBryte extends TrapTheme {
      /**
       * @inheritdoc
       */
      get name() {
        return 'BurnBryte';
      }

      /**
       * @inheritdoc
       */
      activateEffect(effect) {
        let character = getObj('character', effect.victim.get('represents'));
        let effectResults = effect.json;

        // Automate trap attack/damage mechanics.
        Promise.resolve()
          .then(() => {
            effectResults.character = character;
          })
          .then(() => {
            return TrapThemeBurnBryte.htmlTrapActivation(effectResults);
          })
          .then((html) => {
            // No roll against the victim: the trap affects it.
            reportPlain(effect, 'affected');
            effect.announce(html.toString(TrapTheme.css));
          })
          .catch((err) => {
            reportPlain(effect, 'error', { error: err.message });
            sendChat('TrapTheme: ' + this.name, '/w gm ' + err.message);
            log(err.stack);
          });
      }

      /**
       * Gets Perception for a character.
       * @param {Character} character
       * @return {Promise<number>}
       */
      getPerceptionDice(character) {
        // The sheet is only detected once a character's skills have been edited.
        let sheet = SHEET_ATTRS[this.getSheet()] || SHEET_ATTRS.Roll20;

        let attrName = sheet.perception;
        return CharSheetUtils.getSheetAttr(character, attrName);
      }

      /**
       * Get the name of the character sheet being used, either by
       * auto-detecting it, or having it set manually.
       * @return The character sheet name.
       */
      getSheet() {
        let name = getState().sheet;
        if (name) {
          // If we're using a custom sheet, update the cached attributes from
          // the state.
          if (name === 'custom') {
            if (!getState().customAttrs) getState().customAttrs = {};
            SHEET_ATTRS.custom = getState().customAttrs;
          }
          return name;
        } else {
          if (!this._cachedSheet) {
            if (this._getSheetTryRoll20()) this._cachedSheet = 'Roll20';
            else return undefined;

            log('Burn Bryte trap theme - auto-detected character sheet: ' + this._cachedSheet);
          }
          return this._cachedSheet;
        }
      }

      /**
       * Try to auto-detect the Roll20 sheet.
       */
      _getSheetTryRoll20() {
        let result =
          findObjs({
            _type: 'attribute',
            name: 'sheet_type',
          })[0] &&
          findObjs({
            _type: 'attribute',
            name: 'skill_edit_mental',
          })[0];
        return !!result;
      }

      /**
       * @inheritdoc
       */
      getThemeProperties(trapToken) {
        let trapEffect = new TrapEffect(trapToken).json;

        return [
          {
            id: 'complexity',
            name: themeText('burnbryte.complexity'),
            desc: themeText('burnbryte.complexityDesc'),
            value: trapEffect.complexity,
          },
          {
            id: 'onHit',
            name: themeText('burnbryte.onHit'),
            desc: themeText('burnbryte.onHitDesc'),
            value: trapEffect.onHit,
          },
          {
            id: 'perception',
            name: themeText('burnbryte.perception'),
            desc: themeText('burnbryte.perceptionDesc'),
            value: trapEffect.perception,
          },
        ];
      }

      /**
       * Produces the HTML for a trap activation message.
       * @param {object} effectResults
       * @return {Promise<HtmlBuilder>}
       */
      static htmlTrapActivation(effectResults) {
        // Only an On Hit of "prompt" needs the Failure-Prompts table.
        const usesPrompt = String(effectResults.onHit || '').toLowerCase() === 'prompt';
        const prompt = usesPrompt ? TrapThemeBurnBryte.rollFailurePrompt() : Promise.resolve('');
        return prompt.then((failPrompt) => {
          let content = new HtmlBuilder('div');

          // Add the flavor message.
          content.append('.paddedRow trapMessage', effectResults.message);

          if (effectResults.character) {
            let row = content.append('.paddedRow');
            row.append('span.bold', themeText('common.target'), {
              style: {
                'padding-right': '1em',
              },
            });
            row.append('span', effectResults.character.get('name'));

            // Add the complexity message.
            if (effectResults.complexity) {
              let row = content.append('.paddedRow');
              row.append('span.bold', themeText('burnbryte.complexityRow'), {
                style: {
                  'padding-right': '1em',
                },
              });
              row.append('span', effectResults.complexity);

              if (effectResults.onHit) {
                // If we're using the prompt, replace the onHit message with
                // whatever we rolled from the table.
                let onHit = effectResults.onHit;
                if (onHit.toLowerCase() === 'prompt') onHit = failPrompt;

                let row = content.append('.paddedRow');
                row.append('span.bold', themeText('burnbryte.onHitRow'), {
                  style: {
                    'padding-right': '1em',
                  },
                });
                row.append('span', onHit);
              }
            }
          }

          return TrapTheme.htmlTable(content, '#a22', effectResults);
        });
      }

      /**
       * @inheritdoc
       */
      modifyTrapProperty(trapToken, argv) {
        let trapEffect = new TrapEffect(trapToken).json;

        let prop = argv[0];
        let params = argv.slice(1);

        if (prop === 'complexity') trapEffect.complexity = params[0];
        if (prop === 'onHit') trapEffect.onHit = params[0];
        if (prop === 'perception') trapEffect.perception = params[0];

        trapToken.set('gmnotes', JSON.stringify(trapEffect));
      }

      /**
       * @inheritdoc
       */
      passiveSearch(trap, charToken) {
        let effect = new TrapEffect(trap, charToken).json;
        let character = getObj('character', charToken.get('represents'));
        if (!character) return;
        let charId = character.get('_id');
        let trapId = trap.get('_id');

        if (!effect.perception || effect.perception < 2) return;

        // Check for a previous attempt.
        let attempts = getState().passPercAttempts;
        if (!attempts[trapId]) attempts[trapId] = {};
        if (attempts[trapId][charId]) return;
        else attempts[trapId][charId] = true;

        // Make the secret Perception + Alertness check.
        return this.getPerceptionDice(character)
          .then((value) => {
            // The sheet gives the die size as text.
            let perception = Number(value);
            if (!perception)
              throw new Error(
                themeText('common.noPerception', { character: charToken.get('_id') })
              );

            return TrapThemeBurnBryte.rollBurnBryteDice(perception, effect.perception);
          })
          .then((result) => {
            // Inform the GM about the Perception attempt.
            sendChat(
              'Trap theme: ' + this.name,
              `/w gm ${themeText('burnbryte.passiveTried', {
                name: character.get('name'),
                trap: trap.get('name'),
                dice: String(result.dice),
                complexity: effect.perception,
              })}`
            );

            // Resolve whether the trap was spotted or not.
            if (result.pass) {
              let html = TrapTheme.htmlNoticeTrap(character, trap);
              ItsATrap.noticeTrap(trap, html.toString(TrapTheme.css));
            }
          })
          .catch((err) => {
            sendChat('Trap theme: ' + this.name, '/w gm ' + err.message);
            log(err.stack);
          });
      }

      /**
       * Roll a skill check for the Burn Bryte system.
       * @param {int} diceSize The size of the dice to roll.
       * @param {int} complexity The complexity for the skill roll.
       * @return {BurnBryteDiceResult} The result object containing the dice
       * rolls and whether it's a pass or fail.
       */
      static rollBurnBryteDice(diceSize, complexity = 2) {
        if (diceSize && complexity) {
          return CharSheetUtils.rollAsync(`${complexity}d${diceSize}mt`).then((roll) => {
            if (roll) {
              let dice = _.map(roll.rolls[0].results, (result) => {
                return result.v;
              });
              let pass = _.size(roll.rolls[0].mods.match.matches) === 0;
              return { dice, pass };
            } else throw new Error(themeText('burnbryte.noDice'));
          });
        } else return Promise.resolve(undefined);
      }

      /**
       * Roll some result from the Burn Bryte Failure-Prompts table.
       * @return {Promise<string>}
       */
      static rollFailurePrompt() {
        // Make sure the Failure-Prompts table exists!
        let table = findObjs({
          _type: 'rollabletable',
          name: 'Failure-Prompts',
        })[0];
        if (!table) throw new Error(themeText('burnbryte.noTable', { table: 'Failure-Prompts' }));

        return CharSheetUtils.rollAsync(`1t[Failure-Prompts]`).then((roll) => {
          return roll.rolls[0].results[0].tableItem.name;
        });
      }
    }

    // Register the trap theme and try to auto-detect the sheet being used.
    let themeInst = new TrapThemeBurnBryte();
    ItsATrap.registerTheme(themeInst);
    themeInst.getSheet();

    // Notify user about updates.
    if (!getState().version) {
      getState().version = '3.0';
    }
  });

  // When a trap is deleted, remove it from the Trap Theme's persisted state.
  on('destroy:graphic', (token) => {
    let id = token.get('_id');
    if (getState().passPercAttempts[id]) delete getState().passPercAttempts[id];
  });
}
