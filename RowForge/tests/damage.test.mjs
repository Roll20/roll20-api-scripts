// RowForge tests: damaged or out-of-date data (saved settings, handouts, rows
// and masters deleted under it), and the rarer ways of writing a master.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildButton, buildButtonGrid } from '../src/chat.js';
import { createAdopter, evaluateCalc, parseCalc } from '../src/template.js';
import { IDS, MASTER_BOMB, addRow, buttonLinks, makeBomb, rowsOf, start } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const value = (fields, name) => fields[name]?.get('current');

/**
 * Runs a command and returns what it said.
 *
 * @param {object} api Sandbox controls.
 * @param {string} content Command.
 * @returns {string} The chat sent.
 */
function say(api, content) {
  api.advance(5000);
  api.chat.length = 0;
  api.command(content);
  return api.allChat();
}

/**
 * Adds a master to the template character and makes a row from it on Kon.
 *
 * @param {Record<string, string>} fields The master's other fields.
 * @returns {{api: object, said: string, row: Record<string, object>|undefined}} What happened.
 */
function makeFrom(fields, extra = '') {
  const api = start();
  addRow(api, 'mule', 'spells', '-MASTERtest000000001', { name: 'Master Test', ...fields });
  const said = say(
    api,
    `!rowforge create --master mule|spells|Master Test --to kon --name Test ${extra}`
  );
  return { api, said, row: Object.values(rowsOf(api, 'kon', 'spells'))[0] };
}

test('settings wiped while the game runs come back as the defaults', () => {
  const api = start();
  api.sandbox.state.RowForge = null;
  say(api, '!rowforge');
  assert.ok(buttonLinks(api).includes('!rowforge set template selected'));
  assert.equal(api.modState().settings.template, '');
  assert.equal(api.modState().settings.masterPrefix, 'Master');
});

test('One-Click options with nothing for RowForge change nothing', () => {
  for (const globalconfig of [{}, { rowforge: 'on' }, { rowforge: { somethingElse: 'x' } }]) {
    const api = createSandbox({ globals: { globalconfig } });
    api.ready();
    assert.equal(api.modState().settings.showReadyMessage, false, JSON.stringify(globalconfig));
  }
});

test('a saved setting that is no longer allowed goes back to its default', () => {
  const api = createSandbox({
    state: {
      RowForge: { settings: { nameFields: 'a b!', template: 'x'.repeat(201), skipFields: 'uses' } },
    },
  });
  api.ready();
  const { settings } = api.modState();
  assert.match(settings.nameFields, /^name, weapon/);
  assert.equal(settings.template, '');
  assert.equal(settings.skipFields, 'uses', 'a good one is kept');
});

test('a second copy of the Help handout is removed at start-up', () => {
  const api = createSandbox();
  api.add('handout', { name: 'RowForge - Help', notes: 'old' });
  api.add('handout', { name: 'RowForge - Help', notes: 'older' });
  api.add('handout', { name: 'My notes', notes: 'mine' });
  api.ready();
  const names = api.ofType('handout').map((h) => h.get('name'));
  assert.deepEqual(names.sort(), ['My notes', 'RowForge - Help']);
  assert.match(
    api
      .ofType('handout')
      .find((h) => h.get('name') === 'RowForge - Help')
      .get('notes'),
    /Worked example/
  );
});

test('the language can be named in short or in any case, and an unknown one is refused', () => {
  const api = start();
  for (const name of ['en', 'EN', 'en-us', 'en-US']) {
    assert.doesNotMatch(say(api, `!rowforge set language ${name}`), /cannot be used/, name);
    assert.equal(api.modState().settings.language, 'en-US');
  }
  assert.match(say(api, '!rowforge set language xx'), /cannot be used/);
});

test('a row whose character was deleted is neither listed nor re-applied', () => {
  const api = start();
  makeBomb(api);
  api.objects.delete('kon');
  assert.match(say(api, '!rowforge rows'), /No rows have been made/);
  assert.match(say(api, '!rowforge reapply --all'), /No rows have been made/);
});

test('a row whose template character was deleted keeps its text and can be forgotten', () => {
  const api = start();
  const row = makeBomb(api);
  api.objects.delete('mule');
  assert.match(say(api, `!rowforge reapply --row ${row.ref}`), /That master was not found/);
  assert.equal(value(row.fields, 'weapon_group'), 'Bomb');
  assert.match(say(api, '!rowforge rows'), /Alchemist/);
  say(api, `!rowforge forget --row ${row.ref}`);
  const left = rowsOf(api, 'kon', 'ranged-strikes')[row.id];
  assert.equal(left.rowforge, undefined);
  assert.equal(value(left, 'weapon_group'), 'Bomb');
});

test('a damaged tracking record counts as a row not made from a master', () => {
  const api = start();
  const row = makeBomb(api);
  for (const text of ['not json', '[]', '{"v":1}', '{"v":1,"master":"Bomb"}']) {
    row.fields.rowforge.set('current', text);
    assert.match(
      say(api, `!rowforge delete --row ${row.ref} --confirm yes`),
      /not made from a master/,
      text
    );
  }
  assert.ok(rowsOf(api, 'kon', 'ranged-strikes')[row.id], 'and is not deleted');
});

test('a stale button for a deleted row or master says so', () => {
  const api = start();
  const row = makeBomb(api);
  say(api, `!rowforge delete --row ${row.ref} --confirm yes`);
  for (const command of ['reapply', 'forget', 'delete']) {
    assert.match(say(api, `!rowforge ${command} --row ${row.ref}`), /no such row/, command);
  }
  assert.match(
    say(api, '!rowforge master --master mule|ranged-strikes|Gone'),
    /That master was not found/
  );
  assert.match(
    say(api, '!rowforge rows --master mule|ranged-strikes|Gone'),
    /That master was not found/
  );
});

test('rows of one master are listed without the others', () => {
  const api = start();
  makeBomb(api);
  api.command(
    '!rowforge create --master mule|melee-strikes|Master Melee --to kon --name Club --a Traits|x'
  );
  const said = say(api, `!rowforge rows --master ${MASTER_BOMB}`);
  assert.match(said, /Alchemist/);
  assert.doesNotMatch(said, /Club/);
});

test('a long list of rows shows the first forty and counts the rest', () => {
  const api = start();
  const ids = new Set(Array.from({ length: 43 }, () => makeBomb(api).id));
  assert.equal(ids.size, 43, 'rows made in the same instant have their own IDs');
  const said = say(api, '!rowforge rows');
  const listed = buttonLinks(api).filter((l) => l.includes('!rowforge delete --row'));
  assert.equal(listed.length, 40);
  assert.match(said, /3 more/);
});

test('a master that names its rows from a field the chosen row lacks makes no row', () => {
  const api = start();
  api.command(`!rowforge master --master ${MASTER_BOMB} --name %%pick:bombs|nosuchfield%%`);
  assert.match(
    say(
      api,
      `!rowforge create --master ${MASTER_BOMB} --to kon --a Range|20 --p bombs|${IDS.bombFire}`
    ),
    /new row has no name/
  );
  assert.deepEqual(rowsOf(api, 'kon', 'ranged-strikes'), {});
});

test('field names match whatever their case', () => {
  const { row } = makeFrom(
    { description: '%%pick:bombs|TRAITS%% and %%pick:bombs|missing%%.' },
    `--p bombs|${IDS.bombGlue}`
  );
  assert.equal(value(row, 'description'), 'Alchemical and .');
});

test('a calculation that cannot be read is left as typed and pointed out', () => {
  const { said, row } = makeFrom({ description: '%%calc:1 + %% %%pick:%% %%ask:%%' });
  assert.equal(value(row, 'description'), '%%calc:1 + %% %%pick:%% %%ask:%%');
  assert.match(said, /Not understood and left as typed/);
  for (const text of ['* 2', '1 + * 2', ') + 1', '@{', 'min(1', 'min()']) {
    assert.equal(parseCalc(text), null, text);
  }
});

test('a sign may stand before a bracket, a function or another sign', () => {
  const calc = (text) => evaluateCalc(parseCalc(text), () => undefined);
  assert.equal(calc('-(2 + 3)'), -5);
  assert.equal(calc('10 - -max(1, 2)'), 12);
  assert.equal(calc('--3'), 3);
});

test('adopting a row swaps its name in other fields, and its linked rows by position or ID', () => {
  const { swap, report } = createAdopter({
    section: 'attacks',
    rowId: IDS.handMade,
    index: 1,
    name: 'Sling',
    links: [{ section: 'bombs', rowIds: [IDS.bombFire, IDS.bombGlue] }],
  });
  assert.equal(swap('Sling of the Sling'), '%%name%% of the %%name%%');
  assert.equal(swap('Sling', true), 'Sling', 'the name field itself is left for the new name');
  assert.equal(
    swap('repeating_attacks_$1_x repeating_attacks_$0_x'),
    'repeating_attacks_%%row%%_x repeating_attacks_$0_x'
  );
  assert.equal(
    swap(
      `repeating_bombs_$0_x repeating_bombs_${IDS.bombGlue}_x repeating_bombs_${IDS.bombFire}_y`
    ),
    'repeating_bombs_%%pick:bombs%%_x repeating_bombs_%%pick:bombs#2%%_x repeating_bombs_%%pick:bombs%%_y'
  );
  assert.deepEqual(report(), {
    self: 1,
    linked: { bombs: 3 },
    named: 2,
    left: ['repeating_attacks_$0_'],
  });
});

test('a button grows for a label that wraps, one long word and Chinese included', () => {
  const heights = (...labels) => {
    const html = buildButtonGrid(labels.map((label) => buildButton(label, '!x')));
    return [...html.matchAll(/height:([\d.]+)em/g)].map((m) => Number(m[1]));
  };
  const [plain] = heights('Create', 'Details');
  assert.deepEqual(heights('Create', 'Details'), [plain, plain]);
  for (const label of ['a long label that has to wrap', 'x'.repeat(40), '火'.repeat(20)]) {
    const [first, second] = heights('Create', label);
    assert.ok(second > plain, label);
    assert.equal(first, second, 'the button beside it grows too');
  }
  assert.ok(heights('火'.repeat(20))[0] >= heights('i'.repeat(20))[0], 'wide characters take more');
  assert.deepEqual(heights(), [], 'no buttons, no table');
});
