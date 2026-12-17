// RowForge tests: making rows from masters, re-applying, adopting, menus and
// settings. They load the built RowForge.js into a stand-in sandbox.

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

const value = (fields, name) => fields[name]?.get('current');

test('a row made from a master keeps every Roll20 code and fills the placeholders', () => {
  const api = start();
  const row = makeBomb(api);
  assert.ok(row.id, 'a new row exists');
  assert.match(row.id, /^-[A-Za-z0-9-]{19}$/, 'row ID has no underscore');
  assert.equal(value(row.fields, 'weapon'), "◆ Alchemist's Fire");
  assert.equal(
    value(row.fields, 'weapon_traits'),
    `}} {{info10_name=Traits}} {{info10=@{repeating_bombs_${IDS.bombFire}_traits}`
  );
  assert.equal(
    value(row.fields, 'weapon_other'),
    '[[[[ceil(@{repeating_conditions_$0_conditionvalue}/100)]]d1>1]] @{Actions mule|30 feet}'
  );
  assert.equal(
    value(row.fields, 'weapon_notes'),
    `@{repeating_bombs_${IDS.bombFire}_description}}} {{roll01misc=[&#65440;ATTACK #2&#65440;](~@{character_name}|repeating_ranged-strikes_${row.id}_ATTACK-DAMAGE2)`
  );
  // %NEWLINE% is not a placeholder; %%name%% is.
  assert.equal(
    value(row.fields, 'damage_effects'),
    "}} {{info09_name=Persistent Damage%NEWLINE%& Effects}} {{info09=<b>◆ Alchemist's Fire</b>"
  );
  assert.equal(row.fields.uses.get('max'), '30', 'max values are filled too');
  assert.match(api.lastChat(), /Row created/);
});

test('every field is copied by default, with the sheet workers', () => {
  const api = start();
  const row = makeBomb(api);
  assert.equal(value(row.fields, 'weapon_roll'), '{{roll01=[[1d20 + (@{weapon_other})[OTHER]]]}}');
  assert.equal(value(row.fields, 'weapon_display'), 'T +7');
  assert.equal(row.fields.weapon_traits.workerSets, 1);
});

test('skipped fields are never copied, and tracking is written quietly', () => {
  const api = start();
  api.command('!rowforge set skipFields *_roll, *_display');
  const row = makeBomb(api);
  assert.equal(row.fields.weapon_roll, undefined, '*_roll is skipped');
  assert.equal(row.fields.weapon_display, undefined, '*_display is skipped');
  assert.equal(row.fields.rowforge_master, undefined, 'master options are not copied');
  assert.equal(row.fields.weapon_traits.workerSets, 1);
  assert.equal(row.fields.rowforge.workerSets, undefined, 'tracking is written quietly');
});

test('the row remembers its master and answers', () => {
  const api = start();
  const row = makeBomb(api);
  const tracking = JSON.parse(value(row.fields, 'rowforge'));
  assert.equal(tracking.v, 1);
  assert.deepEqual(tracking.master, {
    character: 'Actions mule',
    characterId: 'mule',
    section: 'ranged-strikes',
    row: IDS.masterBomb,
    name: 'Master Bomb',
  });
  assert.equal(tracking.name, "◆ Alchemist's Fire");
  assert.deepEqual(tracking.ask, { Range: '30' });
  assert.deepEqual(tracking.pick, { bombs: IDS.bombFire });
  assert.match(tracking.applied.weapon_traits, /^q[0-9a-z]+$/);
  assert.equal(tracking.attached, false);
});

test('a missing answer or a wrong row stops the row being made', () => {
  const api = start();
  api.command(
    `!rowforge create --master ${MASTER_BOMB} --to kon --name X --p bombs|${IDS.bombFire}`
  );
  assert.match(api.lastChat(), /needs answers that were not given: --a Range/);
  api.command(
    `!rowforge create --master ${MASTER_BOMB} --to kon --name X --a Range|20 --p bombs|-NOSUCHROW0000000000`
  );
  assert.match(api.lastChat(), /The row chosen for bombs is not on Kon/);
  assert.deepEqual(rowsOf(api, 'kon', 'ranged-strikes'), {});
});

test('a master can name new rows after the chosen row', () => {
  const api = start();
  api.command(`!rowforge master --master ${MASTER_BOMB} --name %%pick:bombs|name%%`);
  const options = rowsOf(api, 'mule', 'ranged-strikes')[IDS.masterBomb].rowforge_master;
  assert.deepEqual(JSON.parse(options.get('current')), { v: 1, name: '%%pick:bombs|name%%' });
  api.command(
    `!rowforge create --master ${MASTER_BOMB} --to kon --a Range|20 --p bombs|${IDS.bombGlue}`
  );
  const [fields] = Object.values(rowsOf(api, 'kon', 'ranged-strikes'));
  assert.equal(value(fields, 'weapon'), '◆ Glue Bomb');
});

test('the menu builds one Create button per master with a prompt for each answer', () => {
  const api = start();
  api.command('!rowforge', [api.token]);
  const links = buttonLinks(api);
  const bomb = links.find((l) =>
    l.includes(`create --master mule|ranged-strikes|${IDS.masterBomb}`)
  );
  assert.ok(bomb, 'Master Bomb has a Create button');
  assert.match(bomb, /--to kon/);
  assert.match(bomb, /--a Name\|\?\{Name\}/);
  assert.match(bomb, /--a Range\|\?\{Range\|20\|30\|60\}/);
  assert.ok(
    bomb.includes(
      `--p bombs|?{Which bombs row|◆ Alchemist's Fire,${IDS.bombFire}|◆ Glue Bomb,${IDS.bombGlue}}`
    ),
    bomb
  );
  const melee = links.find((l) =>
    l.includes(`create --master mule|melee-strikes|${IDS.masterMelee}`)
  );
  assert.match(melee, /--a Traits\|\?\{Traits\}/);
  // Rows that do not start with the prefix are not masters.
  assert.doesNotMatch(api.allChat(), /unarmed fist/);
});

test('a pick with one row to choose uses it, and with none says so', () => {
  const api = start();
  const lone = api.add('character', { _id: 'lone', name: 'Lone' });
  addRow(api, 'lone', 'bombs', IDS.bombFire, { name: 'Only Bomb' });
  api.command('!rowforge masters --to lone');
  assert.ok(
    buttonLinks(api).some((l) => l.includes(`--to lone`) && l.includes(`--p bombs|${IDS.bombFire}`))
  );
  api.chat.length = 0;
  api.add('character', { _id: 'none', name: 'None' });
  api.command('!rowforge masters --to none');
  assert.match(api.allChat(), /no bombs rows to choose from/);
  assert.ok(lone);
});

test('re-apply pushes a changed master and leaves hand-made changes alone', () => {
  const api = start();
  const row = makeBomb(api);
  const master = rowsOf(api, 'mule', 'ranged-strikes')[IDS.masterBomb];
  master.weapon_group.set('current', 'Bomb (fixed)');
  master.weapon_traits.set('current', '}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits} NEW');
  row.fields.weapon_traits.set('current', 'typed by hand');

  api.command(`!rowforge reapply --master ${MASTER_BOMB} --preview`);
  assert.match(api.lastChat(), /Would change 1/);
  assert.equal(value(row.fields, 'weapon_group'), 'Bomb', 'a preview writes nothing');

  api.command(`!rowforge reapply --master ${MASTER_BOMB}`);
  assert.equal(value(row.fields, 'weapon_group'), 'Bomb (fixed)');
  assert.equal(value(row.fields, 'weapon_traits'), 'typed by hand');
  assert.match(api.lastChat(), /Changed on the sheet since, left alone \(1\)/);
  assert.equal(value(row.fields, 'weapon'), "◆ Alchemist's Fire", 'the name is kept');

  api.command(`!rowforge reapply --row ${row.ref} --force`);
  assert.equal(
    value(row.fields, 'weapon_traits'),
    `}} {{info10=@{repeating_bombs_${IDS.bombFire}_traits} NEW`
  );
  api.command(`!rowforge reapply --all`);
  assert.match(api.lastChat(), /Already up to date/);
});

test('fields written once are never touched by a re-apply, even a forced one', () => {
  const api = start();
  api.command(`!rowforge master --master ${MASTER_BOMB} --once weapon_display, weapon_gr*`);
  const row = makeBomb(api);
  assert.equal(value(row.fields, 'weapon_display'), 'T +7', 'written when the row is made');
  row.fields.weapon_display.set('current', 'E +12');
  const master = rowsOf(api, 'mule', 'ranged-strikes')[IDS.masterBomb];
  master.weapon_group.set('current', 'Changed');
  master.weapon_roll.set('current', 'new roll text');
  api.advance(5000);
  api.command(`!rowforge reapply --row ${row.ref} --force`);
  assert.equal(value(row.fields, 'weapon_display'), 'E +12');
  assert.equal(value(row.fields, 'weapon_group'), 'Bomb');
  assert.equal(value(row.fields, 'weapon_roll'), 'new roll text');
  api.command(`!rowforge master --master ${MASTER_BOMB} --once default`);
  assert.deepEqual(JSON.parse(master.rowforge_master.get('current')), { v: 1 });
});

test('a master is found again by name after a game copy changes character IDs', () => {
  const api = start();
  const row = makeBomb(api);
  const tracking = JSON.parse(value(row.fields, 'rowforge'));
  tracking.master.characterId = '-OLDGAMEID0000000000';
  row.fields.rowforge.set('current', JSON.stringify(tracking));
  rowsOf(api, 'mule', 'ranged-strikes')[IDS.masterBomb].weapon_group.set('current', 'Changed');
  api.advance(5000);
  api.command('!rowforge reapply --all');
  assert.equal(value(row.fields, 'weapon_group'), 'Changed');
});

test('rows are listed, and only rows RowForge made can be deleted', () => {
  const api = start();
  const row = makeBomb(api);
  api.command('!rowforge rows');
  assert.match(api.lastChat(), /Kon: ◆ Alchemist&#039;s Fire/);
  assert.match(api.lastChat(), /Master Bomb \(Actions mule · ranged-strikes\)/);

  addRow(api, 'kon', 'ranged-strikes', IDS.handMade, {
    weapon: 'Hand Made',
    weapon_group: 'Sling',
  });
  api.advance(5000);
  api.command(`!rowforge delete --row kon|ranged-strikes|Hand Made --confirm yes`);
  assert.match(api.lastChat(), /was not made from a master/);
  assert.ok(rowsOf(api, 'kon', 'ranged-strikes')[IDS.handMade]);

  api.command(`!rowforge delete --row ${row.ref} --confirm no`);
  assert.ok(rowsOf(api, 'kon', 'ranged-strikes')[row.id], 'not deleted without yes');
  api.command(`!rowforge delete --row ${row.ref} --confirm yes`);
  assert.equal(rowsOf(api, 'kon', 'ranged-strikes')[row.id], undefined);
});

test('an existing row can be linked to a master, re-applied, and is never deleted', () => {
  const api = start();
  addRow(api, 'kon', 'ranged-strikes', IDS.handMade, {
    weapon: '◆ Old Bomb',
    weapon_group: 'Bom',
    weapon_traits: 'old',
  });
  api.advance(5000);
  const ref = `kon|ranged-strikes|${IDS.handMade}`;
  api.command(
    `!rowforge attach --master ${MASTER_BOMB} --row ${ref} --a Range|20 --p bombs|${IDS.bombGlue}`
  );
  assert.match(api.lastChat(), /is now linked to Master Bomb/);
  const fields = rowsOf(api, 'kon', 'ranged-strikes')[IDS.handMade];
  assert.equal(value(fields, 'weapon_group'), 'Bom', 'attach changes nothing');

  api.command(`!rowforge reapply --row ${ref}`);
  assert.equal(value(fields, 'weapon_group'), 'Bom', 'differing fields count as hand-made');
  assert.equal(
    value(rowsOf(api, 'kon', 'ranged-strikes')[IDS.handMade], 'weapon_notes').includes(
      IDS.handMade
    ),
    true
  );
  api.command(`!rowforge reapply --row ${ref} --force`);
  assert.equal(value(fields, 'weapon_group'), 'Bomb');
  assert.equal(value(fields, 'weapon'), '◆ Old Bomb');

  api.command(`!rowforge delete --row ${ref} --confirm yes`);
  assert.match(api.lastChat(), /will not delete it/);
  api.command(`!rowforge forget --row ${ref}`);
  assert.equal(rowsOf(api, 'kon', 'ranged-strikes')[IDS.handMade].rowforge, undefined);
});

test('adopt turns a hand-typed row into a master with placeholders', () => {
  const api = start();
  // Ophilia: the attack is the second row of its section once the saved order is read.
  api.add('character', { _id: 'oph', name: 'Ophilia' });
  addRow(api, 'oph', 'ranged-strikes', '-P-ZrPDhYeZtHbHHd4aw', { weapon: '◆ Sling' });
  addRow(api, 'oph', 'ranged-strikes', IDS.handMade, {
    weapon: "◆ Alchemist's Fire",
    weapon_traits: '}} {{info10=@{repeating_bombs_$1_traits}',
    weapon_other: '[[[[ceil(@{repeating_conditions_$0_conditionvalue}/100)]]d1>1]]',
    weapon_notes: `@{repeating_bombs_$1_description}}} (~@{character_name}|repeating_ranged-strikes_$0_ATTACK2) (~x|repeating_ranged-strikes_${IDS.handMade}_ATTACK3)`,
    damage_other: `@{repeating_bombs_${IDS.bombFire}_damage_dice}`,
    weapon_roll: 'computed',
  });
  api.add('attribute', {
    _characterid: 'oph',
    name: '_reporder_repeating_ranged-strikes',
    current: `${IDS.handMade},-P-ZrPDhYeZtHbHHd4aw`,
  });
  addRow(api, 'oph', 'bombs', '-P-SbiSZQ2IpdwNO9OH8', { name: 'Vial' });
  addRow(api, 'oph', 'bombs', IDS.bombFire, { name: "◆ Alchemist's Fire" });

  api.command(
    `!rowforge adopt --row Ophilia|ranged-strikes|◆ Alchemist's Fire --as Master Fire --link bombs`
  );
  assert.match(api.lastChat(), /Master Fire<\/b> was added to Actions mule/);
  const master = Object.values(rowsOf(api, 'mule', 'ranged-strikes')).find(
    (f) => value(f, 'weapon') === 'Master Fire'
  );
  assert.equal(
    value(master, 'weapon_traits'),
    '}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}'
  );
  assert.equal(
    value(master, 'weapon_notes'),
    '@{repeating_bombs_%%pick:bombs%%_description}}} (~@{character_name}|repeating_ranged-strikes_%%row%%_ATTACK2) (~x|repeating_ranged-strikes_%%row%%_ATTACK3)'
  );
  // The same bomb by ID is the same pick; other sections are left alone.
  assert.equal(value(master, 'damage_other'), '@{repeating_bombs_%%pick:bombs%%_damage_dice}');
  assert.match(value(master, 'weapon_other'), /repeating_conditions_\$0_conditionvalue/);
  assert.match(api.lastChat(), /repeating_conditions_&#36;0_|repeating_conditions_\$0_/);
  assert.equal(value(master, 'weapon_roll'), 'computed', 'computed fields come too');
  // The original is untouched.
  assert.equal(
    value(rowsOf(api, 'oph', 'ranged-strikes')[IDS.handMade], 'weapon_traits'),
    '}} {{info10=@{repeating_bombs_$1_traits}'
  );
});

test('only the GM can use it, and settings are checked', () => {
  const api = start();
  api.command(
    `!rowforge create --master ${MASTER_MELEE} --to kon --name X --a Traits|Agile`,
    [],
    'p1'
  );
  assert.match(api.lastChat(), /Only the GM/);
  assert.deepEqual(rowsOf(api, 'kon', 'melee-strikes'), {});

  api.command('!rowforge set skipFields none');
  assert.equal(api.modState().settings.skipFields, '');
  api.command('!rowforge set skipFields weapon_ro{ll');
  assert.match(api.allChat(), /cannot be used/);
  api.command('!rowforge set template selected', [api.token]);
  assert.equal(api.modState().settings.template, 'Kon');
  api.command('!rowforge set masterPrefix');
  assert.equal(api.modState().settings.masterPrefix, '');
});

test('a master addressed by names works, and several tokens each get a row', () => {
  const api = start();
  api.add('character', { _id: 'ann', name: 'Ann' });
  const annToken = api.add('graphic', { _subtype: 'token', represents: 'ann', name: 'Ann' });
  api.command(`!rowforge create --master ${MASTER_MELEE} --name Club --a Traits|Agile, Finesse`, [
    api.token,
    annToken,
  ]);
  for (const id of ['kon', 'ann']) {
    const [fields] = Object.values(rowsOf(api, id, 'melee-strikes'));
    assert.equal(value(fields, 'weapon'), 'Club');
    assert.equal(
      value(fields, 'weapon_traits'),
      '}} {{info10_name=Traits}} {{info10=Agile, Finesse'
    );
  }
});

test('the Help handout is built and the public object makes rows', () => {
  const api = start();
  const handout = api.ofType('handout').find((h) => h.get('name') === 'RowForge - Help');
  assert.ok(handout);
  const html = handout.get('notes');
  assert.match(html, /Worked example: a bomb attack/);
  assert.match(html, /%%pick:bombs%%/);
  assert.match(html, /!rowforge reapply --master/);
  assert.doesNotMatch(html, /handout\.\w+/, 'no missing translation keys');

  const result = api.sandbox.RowForge.create(MASTER_MELEE, 'Kon', {
    name: 'Fist',
    ask: { Traits: 'Agile' },
  });
  assert.equal(result.ok, true);
  assert.equal(api.sandbox.RowForge.rows().length, 1);
  // Through JSON: the object comes from the sandbox's own realm.
  const scanned = api.sandbox.RowForge.scan('%%ask:A|1|2%% %%pick:bombs#2|name%% %%nope%%');
  assert.deepEqual(JSON.parse(JSON.stringify(scanned)), {
    asks: [{ label: 'A', options: ['1', '2'] }],
    picks: [{ key: 'bombs#2', section: 'bombs' }],
    unknown: ['%%nope%%'],
  });
});
