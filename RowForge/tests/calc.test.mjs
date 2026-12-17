// RowForge tests: %%calc:…%% and %%attr:…%%, with which a master works out a
// number for the character a row is made on.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addRow, rowsOf, start } from './helpers.mjs';

const MASTER = '-MASTERcalc000000001';
const REF = `mule|ranged-strikes|${MASTER}`;
const value = (fields, name) => fields[name]?.get('current');

/**
 * Starts a game with a master whose numbers are calculations, and gives Kon
 * the attributes they read.
 *
 * @param {Record<string, string>} [extra] More master fields.
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox controls.
 */
function startCalc(extra = {}, options = {}) {
  const api = start(options);
  addRow(api, 'mule', 'ranged-strikes', MASTER, {
    weapon: 'Master Calc',
    weapon_rank: '2',
    weapon_item: '%%ask:Item bonus|0%%',
    weapon_ability_select: '@{dexterity_modifier}',
    weapon_ability: '%%calc:@{weapon_ability_select}%%',
    weapon_proficiency: '%%calc:min(1,@{weapon_rank})*@{level}+@{weapon_rank}%%',
    weapon_strike:
      '%%calc:@{weapon_ability}+@{weapon_proficiency}+@{weapon_item}+@{weapon_temporary}%%',
    weapon_display: 'T +%%calc:@{weapon_strike}%% (level %%attr:level%%)',
    ...extra,
  });
  api.add('attribute', { _characterid: 'kon', name: 'level', current: '2', max: '20' });
  api.add('attribute', { _characterid: 'kon', name: 'dexterity_modifier', current: 4 });
  api.advance(5000);
  return api;
}

/**
 * Makes a row on Kon from the calculating master.
 *
 * @param {object} api Sandbox controls.
 * @param {string} [item='1'] The item bonus answered.
 * @returns {{id: string, fields: Record<string, object>}} The new row.
 */
function make(api, item = '1') {
  api.command(`!rowforge create --master ${REF} --to kon --name Bow --a Item bonus|${item}`);
  const rows = rowsOf(api, 'kon', 'ranged-strikes');
  const id = Object.keys(rows)[0];
  return { id, fields: rows[id] };
}

test('a master works out numbers from the character and from the row itself', () => {
  const api = startCalc();
  const row = make(api);
  assert.match(api.lastChat(), /Row created/);
  // The ability select holds a reference, which is followed.
  assert.equal(value(row.fields, 'weapon_ability'), '4');
  // Trained at level 2: level + rank.
  assert.equal(value(row.fields, 'weapon_proficiency'), '4');
  // One calculation reads another, an answer, and a field the row does not have (0).
  assert.equal(value(row.fields, 'weapon_strike'), '9');
  assert.equal(value(row.fields, 'weapon_display'), 'T +9 (level 2)');
  assert.equal(value(row.fields, 'weapon_ability_select'), '@{dexterity_modifier}');
});

test('sums: brackets, comparisons, functions, max values and sheet defaults', () => {
  const api = startCalc(
    {
      a: '%%calc:(1+2)*3-4/8%%',
      b: '%%calc:floor(7/2)+ceil(7/2)+round(2.5)+abs(-3)+max(1,@{level},-2)%%',
      c: '%%calc:(@{level}>=2)+(@{level}==3)*10+(@{level}!=3)*100%%',
      d: '%%calc:@{level|max}-@{level}%%',
      e: '%%calc:-@{strikes_map2}*2%%',
      f: '%%attr:level|max%% / %%attr:nothing%%.',
    },
    { sheetDefaults: { strikes_map2: '-5' } }
  );
  const { fields } = make(api);
  assert.equal(value(fields, 'a'), '8.5');
  assert.equal(value(fields, 'b'), '15');
  assert.equal(value(fields, 'c'), '101');
  assert.equal(value(fields, 'd'), '18');
  assert.equal(value(fields, 'e'), '10');
  assert.equal(value(fields, 'f'), '20 / .');
});

test('a calculation that cannot be worked out stops the row being made', () => {
  for (const [bad, reason] of [
    ['%%calc:@{weapon}+1%%', /&quot;weapon&quot; is not a number/],
    ['%%calc:1/(@{level}-2)%%', /cannot divide by zero/],
    ['%%calc:@{loop}+1%%', /&quot;loop&quot; refers to itself/],
  ]) {
    const api = startCalc({ loop: bad });
    make(api);
    assert.match(api.lastChat(), /could not be worked out/);
    assert.match(api.lastChat(), reason);
    assert.deepEqual(rowsOf(api, 'kon', 'ranged-strikes'), {});
  }
});

test('text that is not a calculation is left as typed and listed', () => {
  const api = startCalc({ odd: '%%calc:2+%% and %%calc:sqrt(4)%% and %%calc:2 3%%' });
  const { fields } = make(api);
  assert.equal(value(fields, 'odd'), '%%calc:2+%% and %%calc:sqrt(4)%% and %%calc:2 3%%');
  assert.match(api.lastChat(), /Not understood/);
});

test('a re-apply works calculations out again from the row as it now stands', () => {
  const api = startCalc();
  const row = make(api);
  // The character levels up and the row's rank is raised on the sheet.
  api
    .ofType('attribute')
    .find((a) => a.get('name') === 'level')
    .set('current', '5');
  row.fields.weapon_rank.set('current', '4');
  api.advance(5000);
  api.command(`!rowforge reapply --row kon|ranged-strikes|${row.id}`);
  assert.equal(value(row.fields, 'weapon_proficiency'), '9');
  // The strike reads the row's proficiency as it was when this re-apply began.
  assert.equal(value(row.fields, 'weapon_strike'), '9');
  api.advance(5000);
  api.command(`!rowforge reapply --row kon|ranged-strikes|${row.id}`);
  assert.equal(value(row.fields, 'weapon_strike'), '14');
  assert.equal(value(row.fields, 'weapon_rank'), '4', 'the hand-made change is kept');
});

test('the public object works out a calculation', () => {
  const api = startCalc();
  const lookup = (name) => ({ level: '3' })[name];
  assert.equal(api.sandbox.RowForge.render('L%%calc:@{level}*2+1%%', { lookup }), 'L7');
});

// --- Calculations kept in the master's options --------------------------

const MASTER_PLAIN = '-MASTERplain00000001';
const REF_PLAIN = `mule|ranged-strikes|${MASTER_PLAIN}`;

/**
 * Starts a game with a master as the sheet leaves one: its calculated fields
 * hold the template character's own numbers.
 *
 * @returns {object} Sandbox controls.
 */
function startPlain() {
  const api = start();
  addRow(api, 'mule', 'ranged-strikes', MASTER_PLAIN, {
    weapon: 'Master Plain',
    weapon_rank: '2',
    weapon_item: '0',
    weapon_traits: 'Thrown, %%ask:Traits%%',
    weapon_ability: '1',
    weapon_proficiency: '3',
    weapon_strike: '4',
    weapon_display: 'T +4 (Thrown)',
  });
  api.add('attribute', { _characterid: 'kon', name: 'level', current: '2', max: '20' });
  api.add('attribute', { _characterid: 'kon', name: 'dexterity_modifier', current: 4 });
  api.advance(5000);
  return api;
}

const optionsOf = (api, master) =>
  JSON.parse(
    api
      .ofType('attribute')
      .find((a) => a.get('name') === `repeating_ranged-strikes_${master}_rowforge_master`)
      .get('current')
  );

const madeFrom = (api, ref, name) => {
  api.command(`!rowforge create --master ${ref} --to kon --name ${name} --a Traits|Agile`);
  const rows = rowsOf(api, 'kon', 'ranged-strikes');
  const id = Object.keys(rows).find((key) => value(rows[key], 'weapon') === name);
  return { id, fields: rows[id] };
};

const CALC_OPTIONS = [
  '--calc weapon_ability|%%calc:dexterity_modifier%%',
  '--calc weapon_proficiency|%%calc:min(1,weapon_rank)*level+weapon_rank%%',
  '--calc weapon_strike|%%calc:weapon_ability+weapon_proficiency+weapon_item%%',
  '--calc weapon_display|T +%%calc:weapon_strike%% (%%field:weapon_traits%%)',
].join(' ');

test('a calculation can name things bare, as typed in a chat command', () => {
  const api = startCalc({
    a: '%%calc:level*2+1%%',
    b: '%%calc:max(level, 1)+weapon_rank+MAX(0,-1)%%',
    c: '%%calc:max+1%%',
  });
  const { fields } = make(api);
  assert.equal(value(fields, 'a'), '5');
  assert.equal(value(fields, 'b'), '4');
  // A function name with no bracket is an ordinary name: not stored, so 0.
  assert.equal(value(fields, 'c'), '1');
});

test('the master command keeps calculations in the options, and they win over the row', () => {
  const api = startPlain();
  api.command(`!rowforge master --master ${REF_PLAIN} ${CALC_OPTIONS}`);
  assert.match(api.lastChat(), /Fields the master works out/);
  assert.match(api.lastChat(), /weapon_strike/);
  assert.deepEqual(Object.keys(optionsOf(api, MASTER_PLAIN).calc), [
    'weapon_ability',
    'weapon_proficiency',
    'weapon_strike',
    'weapon_display',
  ]);
  const row = madeFrom(api, REF_PLAIN, 'Dart');
  assert.match(api.lastChat(), /Row created/);
  assert.equal(value(row.fields, 'weapon_ability'), '4');
  assert.equal(value(row.fields, 'weapon_proficiency'), '4');
  assert.equal(value(row.fields, 'weapon_strike'), '8');
  assert.equal(value(row.fields, 'weapon_display'), 'T +8 (Thrown, Agile)');
  // The master's row still holds the sheet's own numbers.
  const master = rowsOf(api, 'mule', 'ranged-strikes')[MASTER_PLAIN];
  assert.equal(value(master, 'weapon_strike'), '4');
});

test('the sheet overwriting the master row does not lose its calculations', () => {
  const api = startCalc();
  api.command(`!rowforge master --master ${REF} --calc-store`);
  const stored = optionsOf(api, MASTER).calc;
  assert.deepEqual(Object.keys(stored).sort(), [
    'weapon_ability',
    'weapon_display',
    'weapon_proficiency',
    'weapon_strike',
  ]);
  // The sheet recalculates the master for the template character.
  const master = rowsOf(api, 'mule', 'ranged-strikes')[MASTER];
  master.weapon_strike.set('current', '3');
  master.weapon_proficiency.set('current', '3');
  master.weapon_display.set('current', 'T +3');
  api.advance(5000);
  const row = make(api);
  assert.equal(value(row.fields, 'weapon_strike'), '9');
  assert.equal(value(row.fields, 'weapon_display'), 'T +9 (level 2)');
});

test('calculations are copied from another master, and an empty text removes one', () => {
  const api = startPlain();
  api.command(`!rowforge master --master ${REF_PLAIN} ${CALC_OPTIONS}`);
  const other = '-MASTERother00000001';
  addRow(api, 'mule', 'ranged-strikes', other, {
    weapon: 'Master Other',
    weapon_rank: '4',
    weapon_item: '1',
    weapon_traits: '%%ask:Traits%%',
    weapon_strike: '7',
  });
  api.advance(5000);
  const ref = `mule|ranged-strikes|${other}`;
  api.command(`!rowforge master --master ${ref} --calc-from ${REF_PLAIN}`);
  assert.equal(Object.keys(optionsOf(api, other).calc).length, 4);
  const row = madeFrom(api, ref, 'Javelin');
  // Expert at level 2: 2 + 4, plus dexterity 4 and item 1.
  assert.equal(value(row.fields, 'weapon_strike'), '11');
  assert.equal(value(row.fields, 'weapon_display'), 'T +11 (Agile)');
  api.command(`!rowforge master --master ${ref} --calc weapon_display|`);
  assert.deepEqual(Object.keys(optionsOf(api, other).calc), [
    'weapon_ability',
    'weapon_proficiency',
    'weapon_strike',
  ]);
  api.command(`!rowforge master --master ${ref} --calc weapon_strike`);
  assert.match(api.lastChat(), /written field\|text/);
});
