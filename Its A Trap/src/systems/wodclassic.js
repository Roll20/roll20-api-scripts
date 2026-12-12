// World of Darkness (classic) trap theme, built into It's a Trap! 4.0.
// From ItsATrap_theme_WoDClassic 3.0.1 by Ada Lindberg, MIT licence.
// The theme's own code is kept as it was; It's a Trap! runs it when the GM
// chooses this theme (see registry.js), with its own `on` and API.

import { reportPlain, themeText, TrapTheme } from '../themes.js';
import { TrapEffect } from '../trapEffect.js';

/* global CharSheetUtils, HtmlBuilder */

/**
 * Installs the theme.
 *
 * @param {object} env It's a Trap!'s `on`, API and One-Click options.
 * @returns {void}
 */
export default function install({ on, ItsATrap, globalconfig }) {
  // A mapping of known attribute names for supported character sheets.
  const SHEET_ATTRS = {
    'Changeling: The Dreaming': {
      perception: 'Perception',
      alertness: 'Alertness',
    },
    'Demon: The Fallen': {
      perception: 'Perception',
      alertness: 'Alertness',
    },
    'Mage: The Ascension': {
      perception: 'Perception',
      alertness: 'Alertness',
    },
    'Vampire: The Masquerade': {
      perception: 'Perception',
      alertness: 'Alertness',
    },
    'Werewolf: The Apocalypse': {
      perception: 'Perception',
      alertness: 'Alertness',
    },
  };

  /**
   * Gets the value of a One-Click user option for this script.
   * @param {string} option
   * @return {any}
   */
  function getOption(option) {
    // Set in TrapMaker first; then the old theme Mod's One-Click options.
    const own = state.itsatrapthemewodc?.useroptions || {};
    if (option in own) return own[option];
    const options = globalconfig?.itsatrapthemewodc;
    return options ? options[option] : undefined;
  }

  // Register the theme with ItsATrap.
  on('ready', () => {
    // Initialize state
    if (!state.itsatrapthemewodc)
      state.itsatrapthemewodc = {
        passPercAttempts: {},
      };

    /**
     * The concrete TrapTheme class.
     */
    class TrapThemeWoDC extends TrapTheme {
      /**
       * @inheritdoc
       */
      get name() {
        return 'WorldOfDarkness-Classic';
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

            return Promise.all([
              this.rollWodcDice(effectResults.attack),
              this.rollWodcDice(effectResults.damage),
            ]).then((values) => {
              let [attack, damage] = values;
              _.extend(effectResults, { attack, damage });
              return effectResults;
            });
          })
          .then((effectResults) => {
            let html = TrapThemeWoDC.htmlTrapActivation(effectResults);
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
       * Gets Alertness for a character.
       * @param {Character} character
       * @return {Promise<number>}
       */
      getAlertnessDice(character) {
        let sheet = getOption('sheet');

        let attrName = getOption('alertness');
        if (sheet && SHEET_ATTRS[sheet]) attrName = SHEET_ATTRS[sheet].alertness;

        if (attrName) return CharSheetUtils.getSheetAttr(character, attrName);
        else return Promise.reject(new Error(themeText('wodclassic.noAlertnessAttr')));
      }

      /**
       * Gets Perception for a character.
       * @param {Character} character
       * @return {Promise<number>}
       */
      getPerceptionDice(character) {
        let sheet = getOption('sheet');

        let attrName = getOption('perception');
        if (sheet && SHEET_ATTRS[sheet]) attrName = SHEET_ATTRS[sheet].perception;

        if (attrName) return CharSheetUtils.getSheetAttr(character, attrName);
        else return Promise.reject(new Error(themeText('wodclassic.noPerceptionAttr')));
      }

      /**
       * @inheritdoc
       */
      getThemeProperties(trapToken) {
        let trapEffect = new TrapEffect(trapToken).json;

        return [
          {
            id: 'attack',
            name: themeText('wodclassic.attack'),
            desc: themeText('wodclassic.attackDesc'),
            value: trapEffect.attack,
          },
          {
            id: 'damage',
            name: themeText('wodclassic.damage'),
            desc: themeText('wodclassic.damageDesc'),
            value: trapEffect.damage,
          },
          // Built in, the theme has no One-Click options of its own: the sheet
          // and attribute names are set here, for the whole game.
          {
            id: 'wodcSheet',
            name: themeText('props.sheet'),
            desc: themeText('wodclassic.sheetDesc'),
            value: getOption('sheet') || themeText('wodclassic.other'),
            options: [
              ...Object.keys(SHEET_ATTRS),
              { label: themeText('wodclassic.other'), value: 'Other' },
            ],
          },
          {
            id: 'wodcPerception',
            name: themeText('wodclassic.perceptionAttr'),
            desc: themeText('wodclassic.perceptionAttrDesc'),
            value: getOption('perception') || '',
          },
          {
            id: 'wodcAlertness',
            name: themeText('wodclassic.alertnessAttr'),
            desc: themeText('wodclassic.alertnessAttrDesc'),
            value: getOption('alertness') || '',
          },
          {
            id: 'perception',
            name: themeText('wodclassic.passive'),
            desc: themeText('wodclassic.passiveDesc'),
            value: trapEffect.perception,
          },
        ];
      }

      /**
       * Produces the HTML for a trap activation message for most d20 systems.
       * @param {object} effectResults
       * @return {HtmlBuilder}
       */
      static htmlTrapActivation(effectResults) {
        let content = new HtmlBuilder('div');

        // Add the flavor message.
        content.append('.paddedRow trapMessage', effectResults.message);

        if (effectResults.character) {
          const row = content.append('.paddedRow');
          row.append('span.bold', themeText('common.target'));
          row.append('span', effectResults.character.get('name'));

          // Add the attack roll message.
          if (effectResults.attack) {
            let row = content.append('.paddedRow');
            row.append('span.bold', themeText('wodclassic.successes'));
            row.append('span', effectResults.attack);
            row = content.append('.paddedRow');
            row.append('span', themeText('wodclassic.dodge'));
          }

          // Add the pre-SOAK damage message.
          if (effectResults.damage) {
            let row = content.append('.paddedRow');
            row.append('span.bold', themeText('wodclassic.preSoak'));
            row.append('span', effectResults.damage);
          }
        }

        return TrapTheme.htmlTable(content, '#a22', effectResults);
      }

      /**
       * @inheritdoc
       */
      modifyTrapProperty(trapToken, argv) {
        let trapEffect = new TrapEffect(trapToken).json;

        let prop = argv[0];
        let params = argv.slice(1);

        if (prop === 'attack') trapEffect.attack = params[0];
        if (prop === 'damage') trapEffect.damage = params[0];
        if (prop === 'perception') trapEffect.perception = params[0];

        const options = (state.itsatrapthemewodc.useroptions =
          state.itsatrapthemewodc.useroptions || {});
        if (prop === 'wodcSheet') options.sheet = params[0] === 'Other' ? null : params[0];
        if (prop === 'wodcPerception') options.perception = params[0];
        if (prop === 'wodcAlertness') options.alertness = params[0];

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

        if (!effect.perception) return;

        // Check for a previous attempt.
        let attempts = state.itsatrapthemewodc.passPercAttempts;
        if (!attempts[trapId]) attempts[trapId] = {};
        if (attempts[trapId][charId]) return;
        else attempts[trapId][charId] = true;

        // Make the secret Perception + Alertness check.
        return Promise.all([this.getPerceptionDice(character), this.getAlertnessDice(character)])
          .then((values) => {
            let [perception, alertness] = values;
            if (!_.isNumber(perception))
              throw new Error(
                themeText('common.noPerception', { character: charToken.get('_id') })
              );
            if (!_.isNumber(alertness))
              throw new Error(
                themeText('wodclassic.noAlertness', { character: charToken.get('_id') })
              );

            return this.rollWodcDice(perception + alertness);
          })
          .then((searchResult) => {
            return searchResult;
          })
          .then((total) => {
            // Inform the GM about the Trap Spotter attempt.
            sendChat(
              'Trap theme: ' + this.name,
              `/w gm ${themeText('wodclassic.passiveTried', {
                name: character.get('name'),
                trap: trap.get('name'),
                total,
                successes: effect.perception,
              })}`
            );

            // Resolve whether the trap was spotted or not.
            if (total >= effect.perception) {
              log('Noticed a trap!');
              let html = TrapTheme.htmlNoticeTrap(character, trap);
              log(html);

              ItsATrap.noticeTrap(trap, html.toString(TrapTheme.css));
            } else log('Not noticed');
          })
          .catch((err) => {
            sendChat('Trap theme: ' + this.name, '/w gm ' + err.message);
            log(err.stack);
          });
      }

      /**
       * Rolls a dice check for the World of Darkness (classic) system.
       * @param {int} dice The number of dice to roll.
       * @param {int} difficulty The minimum for each die to be a success.
       * @return {Promise<int>} The number of successes.
       */
      rollWodcDice(dice, difficulty = 6) {
        if (dice && difficulty)
          return CharSheetUtils.rollAsync(`${dice}d10>${difficulty}`).then((roll) => {
            if (roll) return roll.total;
            else
              throw new Error(themeText('wodclassic.noRoll', { expr: `${dice}d10>${difficulty}` }));
          });
        else return Promise.resolve(undefined);
      }
    }
    ItsATrap.registerTheme(new TrapThemeWoDC());
  });

  // When a trap is deleted, remove it from the Trap Theme's persisted state.
  on('destroy:graphic', (token) => {
    let id = token.get('_id');
    if (state.itsatrapthemewodc.passPercAttempts[id])
      delete state.itsatrapthemewodc.passPercAttempts[id];
  });
}
