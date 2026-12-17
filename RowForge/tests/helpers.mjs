// Shared by the tests: a game with a template character holding masters and a
// target character with bombs, in the shape of the Pathfinder Second Edition
// by Roll20 sheet.

import { createSandbox } from './roll20-stub.mjs';

export const IDS = Object.freeze({
  masterBomb: '-MASTERbomb000000001',
  masterMelee: '-MASTERmelee00000001',
  bombFire: '-P-SbnGXnZsSHj6QiZWq',
  bombGlue: '-P5O-hGytaGOMN0cOQ-t',
  handMade: '-P01TMZn3yvfMDNXEiD-',
});

// Field text with every kind of Roll20 code that chat would mangle.
export const TRAITS = '}} {{info10_name=Traits}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}';
export const OTHER =
  '[[[[ceil(@{repeating_conditions_$0_conditionvalue}/100)]]d1>1]] @{Actions mule|%%ask:Range|20|30|60%% feet}';
export const NOTES =
  '@{repeating_bombs_%%pick:bombs%%_description}}} {{roll01misc=[&#65440;ATTACK #2&#65440;](~@{character_name}|repeating_ranged-strikes_%%row%%_ATTACK-DAMAGE2)';
export const EFFECTS =
  '}} {{info09_name=Persistent Damage%NEWLINE%& Effects}} {{info09=<b>%%name%%</b>';

/**
 * Adds a row to a character.
 *
 * @param {object} api Sandbox controls.
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @param {string} rowId Row ID.
 * @param {Record<string, string|[string, string]>} fields Field values; a pair gives current and max.
 * @returns {void}
 */
export function addRow(api, charId, section, rowId, fields) {
  for (const [field, value] of Object.entries(fields)) {
    const [current, max] = Array.isArray(value) ? value : [value, ''];
    api.add('attribute', {
      _characterid: charId,
      name: `repeating_${section}_${rowId}_${field}`,
      current,
      max,
    });
  }
}

/**
 * Starts a game with the template character "Actions mule" (two masters) and
 * the target character Kon (two bombs and a token).
 *
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox controls plus the characters and Kon's token.
 */
export function start(options = {}) {
  const api = createSandbox(options);
  const mule = api.add('character', { _id: 'mule', name: 'Actions mule' });
  const kon = api.add('character', { _id: 'kon', name: 'Kon' });
  addRow(api, 'mule', 'ranged-strikes', IDS.masterBomb, {
    weapon: 'Master Bomb',
    weapon_traits: TRAITS,
    weapon_other: OTHER,
    weapon_notes: NOTES,
    damage_effects: EFFECTS,
    weapon_group: 'Bomb',
    uses: ['1', '%%ask:Range%%'],
    weapon_roll: '{{roll01=[[1d20 + (@{weapon_other})[OTHER]]]}}',
    weapon_display: 'T +7',
  });
  addRow(api, 'mule', 'melee-strikes', IDS.masterMelee, {
    weapon: 'Master Melee',
    weapon_traits: '}} {{info10_name=Traits}} {{info10=%%ask:Traits%%',
    weapon_notes: '[A2](~@{character_name}|repeating_melee-strikes_%%row%%_ATTACK2)',
  });
  addRow(api, 'mule', 'melee-strikes', '-PLAINrow00000000001', { weapon: 'unarmed fist' });
  addRow(api, 'kon', 'bombs', IDS.bombFire, { name: "◆ Alchemist's Fire", traits: 'Fire, Splash' });
  addRow(api, 'kon', 'bombs', IDS.bombGlue, { name: '◆ Glue Bomb', traits: 'Alchemical' });
  // A section whose name field is found by pattern (*_item).
  addRow(api, 'kon', 'items-readied', '-p-xzr1gxht1w8fb80my', {
    readied_quantity: '40',
    readied_item: 'Arrows',
  });
  const token = api.add('graphic', { _subtype: 'token', represents: 'kon', name: 'Kon' });
  api.ready();
  api.command('!rowforge set template Actions mule');
  api.chat.length = 0;
  return Object.assign(api, { mule, kon, token });
}

export const MASTER_BOMB = `mule|ranged-strikes|${IDS.masterBomb}`;
export const MASTER_MELEE = 'Actions mule|melee-strikes|Master Melee';

/**
 * Returns a character's rows in a section as plain objects.
 *
 * @param {object} api Sandbox controls.
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @returns {Record<string, Record<string, object>>} Attributes by row ID and field.
 */
export function rowsOf(api, charId, section) {
  const rows = {};
  const re = new RegExp(`^repeating_${section}_(-[A-Za-z0-9_-]{19})_(.+)$`);
  for (const attr of api.ofType('attribute')) {
    const m = attr.get('_characterid') === charId && re.exec(attr.get('name'));
    if (m) {
      rows[m[1]] = rows[m[1]] || {};
      rows[m[1]][m[2]] = attr;
    }
  }
  return rows;
}

/**
 * Makes a bomb attack on Kon from Master Bomb and returns its row.
 *
 * @param {object} api Sandbox controls.
 * @param {string} [extra] More command text.
 * @returns {{id: string, fields: Record<string, object>, ref: string}} The new row.
 */
export function makeBomb(api, extra = '') {
  const before = new Set(Object.keys(rowsOf(api, 'kon', 'ranged-strikes')));
  api.command(
    `!rowforge create --master ${MASTER_BOMB} --to kon --name ◆ Alchemist's Fire --a Range|30 --p bombs|${IDS.bombFire}${extra}`
  );
  const rows = rowsOf(api, 'kon', 'ranged-strikes');
  const id = Object.keys(rows).find((rowId) => !before.has(rowId));
  return { id, fields: rows[id], ref: `kon|ranged-strikes|${id}` };
}

/**
 * Returns the links of the buttons in the chat sent so far.
 *
 * @param {object} api Sandbox controls.
 * @returns {string[]} Decoded links.
 */
export function buttonLinks(api) {
  return [...api.allChat().matchAll(/href="([^"]*)"/g)].map((m) =>
    m[1]
      .replaceAll('&quot;', '"')
      .replaceAll('&#039;', "'")
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&amp;', '&')
  );
}
