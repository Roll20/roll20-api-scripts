// ————— GLOBAL DAMAGE MODIFIERS OF THE D&D 5E (2014) SHEET (--globalDamage) —————
// A player ticks features such as Rage or Hex under Global Damage Modifiers on this sheet, and the sheet adds the ticked
// ones to its attacks and spells. The 2024 sheet has nothing like it that a Mod is known to be able to read.

import { replaceAttributes } from './parsing.js';

/** One field of a modifier: repeating_damagemod_<row id>_global_damage_<field>. A row id can have a _ in it. */
const ROW_FIELD = /^repeating_damagemod_(.+)_global_damage_(active_flag|damage|type)$/i;

/**
 * The damage of the global damage modifiers ticked on a character's sheet.
 *
 * @param {string|undefined} charID - Roll20 character ID.
 * @returns {Promise<{formula: string, type: string}[]>} One roll for each; type is blank when the sheet gives none.
 */
export const activeDamageModifiers = async function (charID) {
  if (!charID) return [];
  const rows = {};
  findObjs({ _type: 'attribute', _characterid: charID }).forEach((attr) => {
    const [, row, field] = ROW_FIELD.exec(attr.get('name')) ?? [];
    if (!row) return;
    rows[row] ??= {};
    rows[row][field.toLowerCase()] = String(attr.get('current') ?? '').trim();
  });
  const active = Object.values(rows).filter((row) => row.active_flag === '1' && row.damage);
  return Promise.all(
    active.map(async ({ damage, type = '' }) => ({ formula: `[[${await replaceAttributes(damage, charID)}]]`, type })),
  );
};
