// Tests for row templates: %%calc:…%% and %%attr:…%%, with which a master
// works out a number for the character a row is made on, and the list of
// fields a re-apply never touches.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { start } from './helpers.mjs';

const MASTER = '-PMasterCalcRow00001';
const REF = `mule|ranged-strikes|${MASTER}`;
const value = (fields, name) => fields[name]?.get('current');

/**
 * Starts a game with a master whose numbers are calculations. The fixture
 * character Kon is level 2 with a Dexterity modifier of 4.
 *
 * @param {Record<string, string>} [extra] More master fields.
 * @returns {object} Sandbox controls.
 */
function startCalc(extra = {}) {
  const api = start();
  const fields = {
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
  };
  for (const [field, current] of Object.entries(fields)) {
    api.add('attribute', {
      _characterid: 'mule',
      name: `repeating_ranged-strikes_${MASTER}_${field}`,
      current,
      max: '',
    });
  }
  api.command('!actiondeck template character Actions mule');
  api.chat.length = 0;
  return api;
}

/**
 * Makes a row on Kon from the calculating master and returns it.
 *
 * @param {object} api Sandbox controls.
 * @returns {{id: string, fields: Record<string, object>}|undefined} The new row.
 */
function make(api) {
  api.command(`!actiondeck template create --master ${REF} --to Kon --name Bow --a Item bonus|1`);
  const rows = new Map();
  for (const a of api.ofType('attribute')) {
    const m = /^repeating_ranged-strikes_(-[A-Za-z0-9-]{19})_(.+)$/.exec(a.get('name'));
    if (m && a.get('_characterid') === 'kon') {
      if (!rows.has(m[1])) {
        rows.set(m[1], {});
      }
      rows.get(m[1])[m[2]] = a;
    }
  }
  const made = [...rows].find(([, fields]) => fields.rowforge && value(fields, 'weapon') === 'Bow');
  return made && { id: made[0], fields: made[1] };
}

test('a master works out numbers from the character and from the row itself', () => {
  const api = startCalc();
  const row = make(api);
  assert.ok(row, api.lastChat());
  assert.equal(value(row.fields, 'weapon_ability'), '4');
  assert.equal(value(row.fields, 'weapon_proficiency'), '4');
  assert.equal(value(row.fields, 'weapon_strike'), '9');
  assert.equal(value(row.fields, 'weapon_summary'), 'T +9 (level 2)');
  assert.doesNotMatch(api.allChat(), /not a placeholder/);
});

test('a calculation that cannot be worked out stops the row being made', () => {
  const api = startCalc({ broken: '%%calc:@{weapon_group}+1%%' });
  assert.equal(make(api), undefined);
  assert.match(api.lastChat(), /could not be worked out/);
  assert.match(api.lastChat(), /weapon_group/);
});

test('fields written once are left alone by a re-apply, even a forced one', () => {
  const api = startCalc();
  api.command(`!actiondeck template master --master ${REF} --once weapon_strike, weapon_sum*`);
  const options = api
    .ofType('attribute')
    .find((a) => a.get('name') === `repeating_ranged-strikes_${MASTER}_rowforge_master`);
  assert.deepEqual(JSON.parse(options.get('current')), {
    v: 1,
    once: ['weapon_strike', 'weapon_sum*'],
  });
  assert.match(api.lastChat(), /Written once, never re-applied/);
  const row = make(api);
  // The sheet recalculates the total; the master's group is corrected.
  row.fields.weapon_strike.set('current', '12');
  api
    .ofType('attribute')
    .find((a) => a.get('name') === `repeating_ranged-strikes_${MASTER}_weapon_group`)
    .set('current', 'Bow (fixed)');
  api.advance(5000);
  api.command(`!actiondeck template reapply --row kon|ranged-strikes|${row.id} --force`);
  assert.equal(value(row.fields, 'weapon_strike'), '12');
  assert.equal(value(row.fields, 'weapon_summary'), 'T +9 (level 2)');
  assert.equal(value(row.fields, 'weapon_group'), 'Bow (fixed)');
});
