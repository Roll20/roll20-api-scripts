// RowForge tests: what it says when it cannot do something, what another Mod
// gets from the public object, and what is left behind when a row is deleted.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  IDS,
  MASTER_BOMB,
  MASTER_MELEE,
  addRow,
  buttonLinks,
  makeBomb,
  rowsOf,
  start,
} from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const HAND_REF = `kon|ranged-strikes|${IDS.handMade}`;
const value = (fields, name) => fields[name]?.get('current');
// Objects from the sandbox belong to its own realm, so compare them as JSON.
const plain = (x) => JSON.parse(JSON.stringify(x));

/**
 * Runs a command and returns what it said.
 *
 * @param {object} api Sandbox controls.
 * @param {string} content Command.
 * @param {object[]} [selected] Selected tokens.
 * @returns {string} The chat sent.
 */
function say(api, content, selected) {
  api.chat.length = 0;
  api.command(content, selected);
  return api.allChat();
}

/**
 * Starts a game with a hand-made ranged strike on Kon.
 *
 * @param {Record<string, string|[string, string]>} [fields] Its fields.
 * @returns {object} Sandbox controls.
 */
function startHandMade(fields = { weapon: 'Hand Made' }) {
  const api = start();
  addRow(api, 'kon', 'ranged-strikes', IDS.handMade, fields);
  api.advance(5000);
  return api;
}

test('create says which part of the command it could not use, and makes nothing', () => {
  const api = start();
  const create = (rest) => say(api, `!rowforge create ${rest}`);
  assert.match(create('--master mule|ranged-strikes|None --to kon'), /That master was not found/);
  assert.match(create('--master nobody|ranged-strikes|X --to kon'), /No character with that name/);
  assert.match(
    create(`--master ${MASTER_MELEE} --to Nobody --name X`),
    /No character with that name/
  );
  assert.match(
    create(`--master ${MASTER_MELEE} --name X --a Traits|Agile`),
    /No character was chosen/
  );
  assert.deepEqual(rowsOf(api, 'kon', 'melee-strikes'), {});
});

test('a created row lists the placeholders it did not know', () => {
  const api = start();
  addRow(api, 'mule', 'melee-strikes', '-MASTERodd0000000001', {
    weapon: 'Master Odd',
    weapon_notes: 'x %%nope:1%% y',
  });
  api.advance(5000);
  const ref = 'mule|melee-strikes|Master Odd';
  const said = say(api, `!rowforge create --master ${ref} --to kon --name Odd`);
  assert.match(said, /Row created/);
  assert.match(said, /(&#37;){2}nope:1(&#37;){2}/);
  assert.match(say(api, `!rowforge master --master ${ref}`), /(&#37;){2}nope:1(&#37;){2}/);
});

test('re-apply says when there is nothing to do or a row has lost its master', () => {
  const api = start();
  assert.match(say(api, '!rowforge reapply --all'), /No rows have been made/);
  assert.match(say(api, '!rowforge rows'), /No rows have been made/);
  assert.match(
    say(api, `!rowforge reapply --row kon|bombs|${IDS.bombFire}`),
    /was not made from a master/
  );

  const row = makeBomb(api);
  for (const attr of Object.values(rowsOf(api, 'mule', 'ranged-strikes')[IDS.masterBomb])) {
    attr.remove();
  }
  api.advance(5000);
  assert.match(say(api, '!rowforge reapply --all'), /That master was not found/);
  assert.equal(value(row.fields, 'weapon_group'), 'Bomb', 'the row is left as it is');
  assert.match(say(api, '!rowforge rows'), /Alchemist/, 'and it is still listed');
});

test('re-apply leaves a row alone when the master asks for more or cannot work out a number', () => {
  const api = start();
  const row = makeBomb(api);
  const master = rowsOf(api, 'mule', 'ranged-strikes')[IDS.masterBomb];
  master.weapon_group.set('current', '%%ask:Rune%%');
  api.advance(5000);
  assert.match(say(api, `!rowforge reapply --row ${row.ref}`), /--a Rune/);
  assert.equal(value(row.fields, 'weapon_group'), 'Bomb');
  master.weapon_group.set('current', '%%calc:1/0%%');
  assert.match(say(api, `!rowforge reapply --row ${row.ref}`), /divide by zero/);
  assert.equal(value(row.fields, 'weapon_group'), 'Bomb');
});

test('a master’s skip list is kept, emptied and given back to the setting', () => {
  const api = start();
  const stored = () =>
    JSON.parse(value(rowsOf(api, 'mule', 'ranged-strikes')[IDS.masterBomb], 'rowforge_master'));
  api.command(`!rowforge master --master ${MASTER_BOMB} --skip weapon_gr*, uses`);
  assert.deepEqual(stored().skip, ['weapon_gr*', 'uses']);
  const row = makeBomb(api);
  assert.equal(row.fields.weapon_group, undefined);
  assert.equal(row.fields.uses, undefined);
  api.command(`!rowforge master --master ${MASTER_BOMB} --skip none`);
  assert.deepEqual(stored().skip, []);
  api.command(`!rowforge master --master ${MASTER_BOMB} --skip default`);
  assert.equal('skip' in stored(), false);
});

test('a row whose name field RowForge cannot tell is refused as a master', () => {
  const api = start();
  const ref = 'mule|oddities|-MASTERodd0000000001';
  addRow(api, 'mule', 'oddities', '-MASTERodd0000000001', { zzz: 'Master Odd' });
  api.advance(5000);
  assert.match(
    say(api, `!rowforge create --master ${ref} --to kon --name X`),
    /cannot tell which field/
  );
  assert.match(say(api, `!rowforge adopt --row ${ref} --as Master X`), /cannot tell which field/);
});

test('adopt needs a row, a template character, a new name and a free one', () => {
  const api = startHandMade({ weapon: 'Hand Made', uses: ['1', '5'] });
  const masters = () => Object.values(rowsOf(api, 'mule', 'ranged-strikes'));
  const adopt = (rest) => say(api, `!rowforge adopt --row ${HAND_REF} ${rest}`);
  assert.match(say(api, '!rowforge adopt --row kon|ranged-strikes|None --as X'), /no such row/);
  assert.match(adopt(''), /new master needs a name/);
  assert.match(adopt('--as Master Bomb'), /already has a row called Master Bomb/);
  assert.equal(masters().length, 1);

  adopt('--as Master Hand');
  const made = masters().find((fields) => value(fields, 'weapon') === 'Master Hand');
  assert.equal(made.uses.get('max'), '5', 'max values are copied');

  api.command('!rowforge set template');
  assert.match(adopt('--as Master Two'), /No template character is chosen/);
  assert.equal(masters().length, 2);
});

test('attach checks the master, its section and its answers, and links nothing when refused', () => {
  const api = startHandMade();
  const attach = (rest) => say(api, `!rowforge attach --row ${HAND_REF} ${rest}`);
  assert.match(attach('--master mule|ranged-strikes|None'), /That master was not found/);
  assert.match(attach(`--master ${MASTER_MELEE} --a Traits|x`), /different sections/);
  assert.match(
    attach(`--master ${MASTER_BOMB} --a Range|20 --p bombs|-NOSUCHROW0000000000`),
    /row chosen for bombs is not on Kon/
  );
  const missing = attach(`--master ${MASTER_BOMB}`);
  assert.match(missing, /--a Range/);
  assert.match(missing, /--p bombs/);
  assert.equal(rowsOf(api, 'kon', 'ranged-strikes')[IDS.handMade].rowforge, undefined);
});

test('forget and delete explain themselves on a row RowForge did not make', () => {
  const api = startHandMade();
  assert.match(say(api, `!rowforge forget --row ${HAND_REF}`), /was not made from a master/);
  assert.match(say(api, `!rowforge delete --row ${HAND_REF}`), /was not made from a master/);
  const row = makeBomb(api);
  assert.match(say(api, `!rowforge delete --row ${row.ref}`), /was not deleted/);
  assert.ok(rowsOf(api, 'kon', 'ranged-strikes')[row.id]);
});

test('deleting a row takes it out of the sheet’s saved order and leaves the rest', () => {
  const api = startHandMade();
  const row = makeBomb(api);
  const order = api.add('attribute', {
    _characterid: 'kon',
    name: '_reporder_repeating_ranged-strikes',
    current: `${row.id},${IDS.handMade}`,
  });
  api.advance(5000);
  api.command(`!rowforge delete --row ${row.ref} --confirm yes`);
  assert.equal(order.get('current'), IDS.handMade);
  assert.deepEqual(Object.keys(rowsOf(api, 'kon', 'ranged-strikes')), [IDS.handMade]);
});

test('settings refuse a template character that cannot be found', () => {
  const api = start();
  assert.match(say(api, '!rowforge set template Nobody'), /No character with that name/);
  assert.match(say(api, '!rowforge set template selected'), /No character was chosen/);
  assert.equal(api.modState().settings.template, 'Actions mule');
  api.command('!rowforge set template');
  assert.equal(api.modState().settings.template, '');
});

test('the menu guides a new GM: choose a template, make a master, select a token', () => {
  const api = start();
  assert.match(say(api, '!rowforge'), /Select the token/);
  assert.ok(
    buttonLinks(api).some((l) =>
      l.includes(`master --master mule|ranged-strikes|${IDS.masterBomb}`)
    ),
    'each master has a Details button'
  );
  api.command('!rowforge set masterPrefix Zebra');
  assert.match(say(api, '!rowforge'), /Zebra/, 'no row has that prefix');
  api.command('!rowforge set template');
  say(api, '!rowforge');
  assert.ok(buttonLinks(api).includes('!rowforge set template selected'));
  assert.match(say(api, '!rowforge masters --to Nobody'), /No character with that name/);
});

test('an unknown command points at the help, and other chat is ignored', () => {
  const api = start();
  assert.match(say(api, '!rowforge dance'), /does not know the command/);
  assert.equal(say(api, '!rowforger'), '', 'another Mod’s command');
  api.echo({ type: 'general', content: '!rowforge', playerid: 'gm1' });
  assert.equal(api.allChat(), '');
});

test('a failing handler is logged and does not stop the Mod', () => {
  const api = start();
  const { findObjs } = api.sandbox;
  api.advance(5000);
  api.sandbox.findObjs = () => {
    throw new Error('sheet trouble');
  };
  api.command('!rowforge masters');
  api.sandbox.findObjs = findObjs;
  assert.ok(api.logs.some((l) => l.includes('chat:message failed: Error: sheet trouble')));
  assert.match(say(api, '!rowforge rows'), /No rows have been made/);
});

test('a second ready event does not start the Mod twice', () => {
  const api = start();
  api.ready();
  say(api, '!rowforge rows');
  assert.equal(api.chat.length, 1, 'one answer, not two');
});

test('saved state that is not usable is replaced with the defaults', () => {
  const api = createSandbox({ state: { RowForge: 'broken' } });
  api.ready();
  assert.equal(typeof api.modState().settings.masterPrefix, 'string');
});

test('the public object lists masters and their needs, and says why it cannot act', () => {
  const api = start();
  const mod = api.sandbox.RowForge;
  assert.deepEqual(
    plain(mod.masters()).map((m) => `${m.character}|${m.section}|${m.name}`),
    ['mule|melee-strikes|Master Melee', 'mule|ranged-strikes|Master Bomb']
  );
  const needs = plain(mod.requirements(MASTER_BOMB));
  assert.ok(needs.asks.some((a) => a.label === 'Range'));
  assert.deepEqual(
    needs.picks.map((p) => p.key),
    ['bombs']
  );
  const byParts = { character: 'mule', section: 'ranged-strikes', row: IDS.masterBomb };
  assert.ok(mod.requirements(byParts), 'a reference can be an object');
  assert.equal(mod.requirements('mule|ranged-strikes'), null);
  assert.deepEqual(plain(mod.create('mule|ranged-strikes|None', 'Kon')), {
    ok: false,
    error: 'noRow',
  });
  assert.deepEqual(plain(mod.create(MASTER_MELEE, 'Nobody')), { ok: false, error: 'noCharacter' });
  assert.equal(mod.render('%%name%%!', { name: 'Bow' }), 'Bow!');

  const row = makeBomb(api);
  rowsOf(api, 'mule', 'ranged-strikes')[IDS.masterBomb].weapon_group.set('current', 'New');
  api.advance(5000);
  const result = plain(mod.reapply(row.ref, { preview: true }));
  assert.equal(result.ok, true);
  assert.deepEqual(result.written, ['weapon_group']);
  assert.equal(value(row.fields, 'weapon_group'), 'Bomb', 'a preview writes nothing');
  assert.deepEqual(plain(mod.reapply('kon|bombs|None')), { ok: false, error: 'noRow' });
});
