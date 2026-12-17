// The trap themes built into It's a Trap!, in the order the Theme setting
// lists them. Each one's ID is its setting value.

import { whisperWarning } from './chat.js';
import { t } from './i18n.js';
import {
  addBuiltinTheme,
  builtinThemeIds,
  loadBuiltinTheme,
  missingThemeMods,
} from './registry.js';
import { getLang, getSettings } from './state.js';
import burnbryte from './systems/burnbryte.js';
import dnd35 from './systems/dnd35.js';
import dnd5e from './systems/dnd5e.js';
import gammaworld7 from './systems/gammaworld7.js';
import pathfinder from './systems/pathfinder.js';
import rim4 from './systems/rim4.js';
import starfinder from './systems/starfinder.js';
import wodclassic from './systems/wodclassic.js';

// Character Sheet Utils is one of It's a Trap!'s own dependencies.
const SHEET_UTILS = { CharSheetUtils: 'Character Sheet Utils' };

addBuiltinTheme('dnd5e', dnd5e, {}, 'TrapTheme5EGeneric');
addBuiltinTheme('pathfinder', pathfinder, SHEET_UTILS, 'itsatrapthemepathfinder');
addBuiltinTheme('starfinder', starfinder, SHEET_UTILS, 'itsatrapthemestarfinder');
addBuiltinTheme('dnd35', dnd35, SHEET_UTILS, 'TrapThemeDnD3_5');
addBuiltinTheme('gammaworld7', gammaworld7, SHEET_UTILS);
addBuiltinTheme('rim4', rim4, { ...SHEET_UTILS, RiM4Dice: 'Roleplaying is Magic 4E Dice' });
addBuiltinTheme('burnbryte', burnbryte, SHEET_UTILS, 'itsatrapthemeburnbryte');
addBuiltinTheme('wodclassic', wodclassic, SHEET_UTILS, 'itsatrapthemewodc');

/**
 * Installs the built-in theme the Theme setting names, and warns the GM when
 * a Mod it needs is missing.
 *
 * @param {string|null} playerId GM to tell, or null for every GM.
 * @returns {void}
 */
export function useChosenTheme(playerId) {
  const choice = getSettings().theme;
  if (!builtinThemeIds().includes(choice)) {
    return;
  }
  const lang = getLang();
  const missing = missingThemeMods(choice);
  if (missing.length) {
    whisperWarning(
      playerId,
      t('messages.themeNeeds', lang, {
        theme: t(`settingValues.theme.${choice}`, lang),
        mods: missing.join(', '),
      })
    );
  }
  loadBuiltinTheme(choice);
}
