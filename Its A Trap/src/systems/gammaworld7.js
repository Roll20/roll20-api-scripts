// Gamma World 7E trap theme, built into It's a Trap! 4.0.
// From ItsATrap_theme_GammaWorld7 3.1.1 by Ada Lindberg, MIT licence.
// The theme's own code is kept as it was; It's a Trap! runs it when the GM
// chooses this theme (see registry.js), with its own `on` and API.

import { D20TrapTheme4E } from '../themes.js';

/* global CharSheetUtils, HtmlBuilder */

/**
 * Installs the theme.
 *
 * @param {object} env It's a Trap!'s `on`, API and One-Click options.
 * @returns {void}
 */
export default function install({ on, ItsATrap, globalconfig }) {
  // A mapping of saving throw short names to their attribute names.
  const DEFENSE_NAMES = {
    ac: 'AC',
    fort: 'fortitude',
    ref: 'reflex',
    will: 'will',
  };

  // Register the theme with ItsATrap.
  on('ready', () => {
    /**
     * A theme for the Gamma World 7E character sheet.
     */
    class TrapThemeGW extends D20TrapTheme4E {
      /**
       * @inheritdoc
       */
      get name() {
        return 'GammaWorld7';
      }

      /**
       * @inheritdoc
       */
      getDefense(character, defenseName) {
        return CharSheetUtils.getSheetAttr(character, DEFENSE_NAMES[defenseName]);
      }

      /**
       * @inheritdoc
       */
      getPassivePerception(character) {
        return CharSheetUtils.getSheetAttr(character, 'perception').then((result) => {
          if (_.isNumber(result)) return result + 10;
          return result;
        });
      }
    }
    ItsATrap.registerTheme(new TrapThemeGW());
  });
}
