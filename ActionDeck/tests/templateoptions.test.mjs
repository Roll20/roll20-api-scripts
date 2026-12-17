// Tests for row templates: calculations kept in a master's options (--calc,
// --calc-from, --calc-store), names written bare inside %%calc:…%%, and
// %%field:name%%. The numbers expected are the ones RowForge's own tests
// expect of the same masters (its tests/calc.test.mjs), so a master makes the
// same row through either Mod. The fixture character Kon is level 2 with a
// Dexterity modifier of 4.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderValue, scanValues } from '../src/template.js';
import { start } from './helpers.mjs';

const MASTER_CALC = '-PMasterCalcRow00001';
const MASTER_PLAIN = '-PMasterPlainRow0001';
const MASTER_OTHER = '-PMasterOtherRow0001';
const ref = (master) => `mule|ranged-strikes|${master}`;
const value = (fields, name) => fields[name]?.get('current');

/** Adds a row to a character's ranged strikes. */
function addRow(api, charId, rowId, fields) {
  for (const [field, current] of Object.entries(fields)) {
    api.add('attribute', {
      _characterid: charId,
      name: `repeating_ranged-strikes_${rowId}_${field}`,
      current,
      max: '',
    });
  }
}

/** Returns a character's ranged strikes: row ID to its attributes by field. */
function rowsOf(api, charId) {
  const rows = {};
  for (const a of api.ofType('attribute')) {
    const m = /^repeating_ranged-strikes_(-[A-Za-z0-9-]{19})_(.+)$/.exec(a.get('name'));
    if (m && a.get('_characterid') === charId) {
      (rows[m[1]] ??= {})[m[2]] = a;
    }
  }
  return rows;
}

/** Makes a row on Kon and returns it, or undefined when none was made. */
function make(api, master, name, answers) {
  api.command(
    `!actiondeck template create --master ${ref(master)} --to Kon --name ${name} ${answers}`
  );
  const rows = rowsOf(api, 'kon');
  const id = Object.keys(rows).find(
    (key) => rows[key].rowforge && value(rows[key], 'weapon') === name
  );
  return id && { id, fields: rows[id] };
}

const optionsOf = (api, master) =>
  JSON.parse(value(rowsOf(api, 'mule')[master], 'rowforge_master'));

/**
 * Starts a game with a master whose numbers are calculations typed into its
 * fields, with names written as @{name}.
 *
 * @param {Record<string, string>} [extra] More master fields.
 * @returns {object} Sandbox controls.
 */
function startCalc(extra = {}) {
  const api = start();
  addRow(api, 'mule', MASTER_CALC, {
    weapon: 'Master Calc',
    weapon_rank: '2',
    weapon_item: '%%ask:Item bonus|0%%',
    weapon_ability_select: '@{dexterity_modifier}',
    weapon_ability: '%%calc:@{weapon_ability_select}%%',
    weapon_proficiency: '%%calc:min(1,@{weapon_rank})*@{level}+@{weapon_rank}%%',
    weapon_strike:
      '%%calc:@{weapon_ability}+@{weapon_proficiency}+@{weapon_item}+@{weapon_temporary}%%',
    weapon_summary: 'T +%%calc:@{weapon_strike}%% (level %%attr:level%%)',
    weapon_group: 'Bow',
    ...extra,
  });
  api.command('!actiondeck template character Actions mule');
  api.chat.length = 0;
  return api;
}

/**
 * Starts a game with a master as the sheet leaves one: its calculated fields
 * hold the template character's own numbers. The Actions mule is on the
 * Pathfinder sheet here, so every field is copied, the display line included.
 *
 * @returns {object} Sandbox controls.
 */
function startPlain() {
  const api = start();
  api.add('attribute', { _characterid: 'mule', name: 'text_ability_modifier', current: 'x' });
  addRow(api, 'mule', MASTER_PLAIN, {
    weapon: 'Master Plain',
    weapon_rank: '2',
    weapon_item: '0',
    weapon_traits: 'Thrown, %%ask:Traits%%',
    weapon_ability: '1',
    weapon_proficiency: '3',
    weapon_strike: '4',
    weapon_display: 'T +4 (Thrown)',
  });
  api.command('!actiondeck template character Actions mule');
  api.advance(5000);
  api.chat.length = 0;
  return api;
}

const CALC_OPTIONS = [
  '--calc weapon_ability|%%calc:dexterity_modifier%%',
  '--calc weapon_proficiency|%%calc:min(1,weapon_rank)*level+weapon_rank%%',
  '--calc weapon_strike|%%calc:weapon_ability+weapon_proficiency+weapon_item%%',
  '--calc weapon_display|T +%%calc:weapon_strike%% (%%field:weapon_traits%%)',
].join(' ');

test('inside a calculation a bare name is the same as @{name}', () => {
  const lookup = (name, which) =>
    ({ level: '3', 'hit_points|max': '20' })[which === 'max' ? `${name}|max` : name];
  assert.equal(renderValue('%%calc:level*2+1%%', { lookup }), '7');
  assert.equal(renderValue('%%calc:@{level}*2+1%%', { lookup }), '7');
  assert.equal(
    renderValue('%%calc:Level+@{hit_points|max}%%', {
      lookup: (n, w) => lookup(n.toLowerCase(), w),
    }),
    '23'
  );
  // A function name with no bracket after it is an ordinary name: not stored, so 0.
  assert.equal(renderValue('%%calc:max(level, 1)+MAX(0,-1)+max+1%%', { lookup }), '4');
  // A name that holds text is still a problem, not a silent 0.
  const problems = new Set();
  renderValue('%%calc:group+1%%', { lookup: () => 'Bow' }, undefined, problems);
  assert.equal(problems.size, 1);
});

test('%%field:name%% gives what another field of the row holds', () => {
  const ctx = { field: (name) => ({ weapon_traits: 'Thrown, Agile' })[name] };
  assert.equal(renderValue('(%%field:weapon_traits%%)', ctx), '(Thrown, Agile)');
  assert.equal(renderValue('[%%FIELD:missing%%]', ctx), '[]');
  assert.equal(renderValue('%%field:two words%%', ctx), '%%field:two words%%');
  assert.deepEqual(scanValues(['%%field:weapon_traits%% %%field:two words%%']).unknown, [
    '%%field:two words%%',
  ]);
});

test('a calculation can name things bare, as typed in a chat command', () => {
  const api = startCalc({
    a: '%%calc:level*2+1%%',
    b: '%%calc:max(level, 1)+weapon_rank+MAX(0,-1)%%',
    c: '%%calc:max+1%%',
  });
  const row = make(api, MASTER_CALC, 'Bow', '--a Item bonus|1');
  assert.ok(row, api.lastChat());
  assert.equal(value(row.fields, 'a'), '5');
  assert.equal(value(row.fields, 'b'), '4');
  assert.equal(value(row.fields, 'c'), '1');
});

test('the master command keeps calculations in the options, and they win over the row', () => {
  const api = startPlain();
  api.command(`!actiondeck template master --master ${ref(MASTER_PLAIN)} ${CALC_OPTIONS}`);
  assert.match(api.lastChat(), /Fields the master works out/);
  assert.match(api.lastChat(), /weapon_strike/);
  assert.deepEqual(optionsOf(api, MASTER_PLAIN), {
    v: 1,
    calc: {
      weapon_ability: '%%calc:dexterity_modifier%%',
      weapon_proficiency: '%%calc:min(1,weapon_rank)*level+weapon_rank%%',
      weapon_strike: '%%calc:weapon_ability+weapon_proficiency+weapon_item%%',
      weapon_display: 'T +%%calc:weapon_strike%% (%%field:weapon_traits%%)',
    },
  });
  const row = make(api, MASTER_PLAIN, 'Dart', '--a Traits|Agile');
  assert.ok(row, api.lastChat());
  // RowForge's expectations for the same master and character.
  assert.equal(value(row.fields, 'weapon_ability'), '4');
  assert.equal(value(row.fields, 'weapon_proficiency'), '4');
  assert.equal(value(row.fields, 'weapon_strike'), '8');
  assert.equal(value(row.fields, 'weapon_display'), 'T +8 (Thrown, Agile)');
  assert.equal(value(row.fields, 'weapon_traits'), 'Thrown, Agile');
  // The master's row still holds the sheet's own numbers.
  const master = rowsOf(api, 'mule')[MASTER_PLAIN];
  assert.equal(value(master, 'weapon_strike'), '4');
  assert.equal(value(master, 'weapon_display'), 'T +4 (Thrown)');
  // The card of a master with none says how to add one.
  addRow(api, 'mule', MASTER_OTHER, { weapon: 'Master Other' });
  api.advance(5000);
  api.command(`!actiondeck template master --master ${ref(MASTER_OTHER)}`);
  assert.match(api.lastChat(), /None\. Add one with --calc/);
});

test('the sheet overwriting the master row does not lose its calculations', () => {
  const api = startCalc();
  api.command(`!actiondeck template master --master ${ref(MASTER_CALC)} --calc-store`);
  assert.deepEqual(Object.keys(optionsOf(api, MASTER_CALC).calc).sort(), [
    'weapon_ability',
    'weapon_proficiency',
    'weapon_strike',
    'weapon_summary',
  ]);
  // The sheet recalculates the master for the template character.
  const master = rowsOf(api, 'mule')[MASTER_CALC];
  master.weapon_strike.set('current', '3');
  master.weapon_proficiency.set('current', '3');
  master.weapon_summary.set('current', 'T +3');
  api.advance(5000);
  const row = make(api, MASTER_CALC, 'Bow', '--a Item bonus|1');
  assert.ok(row, api.lastChat());
  assert.equal(value(row.fields, 'weapon_strike'), '9');
  assert.equal(value(row.fields, 'weapon_summary'), 'T +9 (level 2)');
});

test('calculations are copied from another master, and an empty text removes one', () => {
  const api = startPlain();
  api.command(`!actiondeck template master --master ${ref(MASTER_PLAIN)} ${CALC_OPTIONS}`);
  addRow(api, 'mule', MASTER_OTHER, {
    weapon: 'Master Other',
    weapon_rank: '4',
    weapon_item: '1',
    weapon_traits: '%%ask:Traits%%',
    weapon_strike: '7',
  });
  api.advance(5000);
  api.command(
    `!actiondeck template master --master ${ref(MASTER_OTHER)} --calc-from ${ref(MASTER_PLAIN)}`
  );
  assert.equal(Object.keys(optionsOf(api, MASTER_OTHER).calc).length, 4);
  const row = make(api, MASTER_OTHER, 'Javelin', '--a Traits|Agile');
  assert.ok(row, api.lastChat());
  // Expert at level 2: 2 + 4, plus Dexterity 4 and item 1.
  assert.equal(value(row.fields, 'weapon_strike'), '11');
  // A field the master's row does not store is added to the new row.
  assert.equal(value(row.fields, 'weapon_display'), 'T +11 (Agile)');
  assert.equal(value(row.fields, 'weapon_proficiency'), '6');
  assert.equal(rowsOf(api, 'mule')[MASTER_OTHER].weapon_display, undefined);

  api.command(`!actiondeck template master --master ${ref(MASTER_OTHER)} --calc weapon_display|`);
  assert.deepEqual(Object.keys(optionsOf(api, MASTER_OTHER).calc), [
    'weapon_ability',
    'weapon_proficiency',
    'weapon_strike',
  ]);
  // A field's text is replaced whatever the case its name was first given in.
  api.command(`!actiondeck template master --master ${ref(MASTER_OTHER)} --calc WEAPON_STRIKE|9`);
  assert.deepEqual(optionsOf(api, MASTER_OTHER).calc.WEAPON_STRIKE, '9');
  assert.equal(optionsOf(api, MASTER_OTHER).calc.weapon_strike, undefined);
  // Written without the bar, nothing is changed and the GM is told how.
  api.command(`!actiondeck template master --master ${ref(MASTER_OTHER)} --calc weapon_strike`);
  // The bar and the codes are written so that chat shows them and does not act on them.
  assert.match(
    api.lastChat(),
    /written field&#124;text, for example --calc weapon_strike&#124;&#37;&#37;calc:/
  );
  assert.equal(Object.keys(optionsOf(api, MASTER_OTHER).calc).length, 3);
  api.command(
    `!actiondeck template master --master ${ref(MASTER_OTHER)} --calc-from mule|ranged-strikes|Nobody`
  );
  assert.match(api.lastChat(), /No master row found/);
});

test('a calculation in the options is not used for the name or for a field left to the sheet', () => {
  const api = startPlain();
  api.command(
    `!actiondeck template master --master ${ref(MASTER_PLAIN)} --skip weapon_display --calc weapon|Renamed --calc weapon_display|shown --calc weapon_extra|%%field:weapon%%`
  );
  const row = make(api, MASTER_PLAIN, 'Dart', '--a Traits|Agile');
  assert.ok(row, api.lastChat());
  assert.equal(value(row.fields, 'weapon'), 'Dart');
  assert.equal(row.fields.weapon_display, undefined);
  // %%field%% of the name field is the new row's name.
  assert.equal(value(row.fields, 'weapon_extra'), 'Dart');
});

test('a changed calculation is previewed and re-applied, reading the row as it is now', () => {
  const api = startPlain();
  api.command(`!actiondeck template master --master ${ref(MASTER_PLAIN)} ${CALC_OPTIONS}`);
  const row = make(api, MASTER_PLAIN, 'Dart', '--a Traits|Agile');
  assert.ok(row, api.lastChat());
  api.advance(5000);
  api.command(`!actiondeck template reapply --row kon|ranged-strikes|${row.id} --preview`);
  assert.match(api.lastChat(), /Already up to date/);

  // Kon goes up a level, the GM adds a trait on the sheet, and the master's
  // display line changes.
  api
    .ofType('attribute')
    .find((a) => a.get('_characterid') === 'kon' && a.get('name') === 'level')
    .set('current', '3');
  row.fields.weapon_traits.set('current', 'Thrown, Agile, Deadly');
  api.command(
    `!actiondeck template master --master ${ref(MASTER_PLAIN)} --calc weapon_display|T+%%calc:weapon_strike%% [%%field:weapon_traits%%]`
  );
  api.advance(5000);
  api.command(`!actiondeck template reapply --master ${ref(MASTER_PLAIN)} --preview`);
  assert.match(api.lastChat(), /Would change 2: weapon_proficiency, weapon_display/);
  assert.match(api.lastChat(), /Changed by hand and left alone 1/);
  assert.equal(value(row.fields, 'weapon_strike'), '8', 'a preview changes nothing');

  api.advance(5000);
  api.command(`!actiondeck template reapply --master ${ref(MASTER_PLAIN)}`);
  // Proficiency follows the new level; the total is worked out from the
  // proficiency the row held when the re-apply began, as RowForge does.
  assert.equal(value(row.fields, 'weapon_proficiency'), '5');
  assert.equal(value(row.fields, 'weapon_strike'), '8');
  assert.equal(value(row.fields, 'weapon_traits'), 'Thrown, Agile, Deadly');
  assert.equal(value(row.fields, 'weapon_display'), 'T+8 [Thrown, Agile, Deadly]');
  // A second re-apply settles the numbers that depend on the ones just written.
  api.advance(5000);
  api.command(`!actiondeck template reapply --master ${ref(MASTER_PLAIN)}`);
  assert.equal(value(row.fields, 'weapon_strike'), '9');
  api.advance(5000);
  api.command(`!actiondeck template reapply --master ${ref(MASTER_PLAIN)}`);
  assert.equal(value(row.fields, 'weapon_display'), 'T+9 [Thrown, Agile, Deadly]');
  api.advance(5000);
  api.command(`!actiondeck template reapply --master ${ref(MASTER_PLAIN)} --preview`);
  // Nothing more to write; the trait added on the sheet is still Kon's own.
  assert.doesNotMatch(api.lastChat(), /Would change/);
  assert.match(api.lastChat(), /Changed by hand and left alone 1: weapon_traits/);
});

test('the Help handout and the command list cover calculations kept in the options', () => {
  const api = startPlain();
  const help = api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Help')
    .get('notes');
  assert.match(help, /template master --master &lt;master&gt; --calc &lt;field&gt;\|&lt;text&gt;/);
  assert.match(help, /--calc-store/);
  assert.match(help, /%%field:name%%/);
});
