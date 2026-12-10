// The game most tests play in: two player characters and a goblin.

import { createSandbox } from './roll20-stub.mjs';

/**
 * Builds a D&D 2024 sheet's store.
 *
 * @param {object} [extra] More of the store.
 * @returns {object} Store.
 */
export const store2024 = (extra = {}) => ({
  settings: { layoutState: 'Compact' },
  hitpoints: {},
  ...extra,
});

/** A game with two D&D 2024 PCs (Seraphina for p1, Kildrak for p2) and a goblin. */
export async function game(options = {}) {
  const g = createSandbox(options);
  g.sera = g.character('Seraphina', {
    controlledby: 'p1',
    sheet: {
      stealth_bonus: 7,
      dexterity_save_bonus: 5,
      perception_bonus: 2,
      passive_wisdom: 12,
      npc: 0,
      death_save_bonus: 0,
    },
    attrs: { store: store2024() },
  });
  g.kil = g.character('Kildrak', {
    controlledby: 'p2',
    sheet: {
      stealth_bonus: 1,
      dexterity_save_bonus: 1,
      perception_bonus: 2,
      passive_wisdom: 12,
      npc: 0,
    },
    attrs: { store: store2024() },
    left: 210,
  });
  g.gob = g.character('Goblin', {
    sheet: { npc: 1, npc_dex_save: 2, dexterity_save_bonus: 2, stealth_bonus: 6 },
    attrs: { store: store2024({ settings: { layoutState: 'Stat Block' } }) },
    left: 350,
  });
  await g.ready();
  return g;
}
