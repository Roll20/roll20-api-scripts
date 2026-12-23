/* Damage and healing: the results card's buttons, the bars, the 0 HP marker, save rules and resistances. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));

/** A wizard, and a goblin 20 ft away inside the area every test casts. */
async function table({ goblin = {}, setup } = {}) {
  const api = createSandbox({ setup });
  const caster = api.character('Wizard', { left: 315, top: 315, bar1: [5, 20] }).token;
  const { token, ch } = api.character('Goblin', { left: 595, top: 315, bar1: [7, 10], ...goblin });
  await api.ready();
  return { api, caster, goblin: token, ch };
}

/** Casts a 20 ft burst over the goblin and triggers it; returns the chat it made. */
async function cast({ api, caster }, options) {
  const from = api.chat.length;
  await api.command(`!smartaoe {{ --aoeType|circle, float --radius|20ft ${options} }}`, [caster]);
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  await api.move(control, 525, 385);
  await api.command(`!smarttrigger ${control.id}`);
  await wait();
  return api.chatSince(from);
}

const applyButtons = (chat) => [...chat.matchAll(/href='(!smartapply[^']*)'/g)].map((m) => m[1]);

test('the card’s F button applies the damage and the failed-save marker', async () => {
  const game = await table();
  const [button] = applyButtons(
    await cast(game, '--DC|99 --saveFormula|5eDEX --damageFormula1|4 --conditionFail|red --conditionPass|blue'),
  );
  assert.ok(button);
  assert.equal(game.goblin.get('bar1_value'), 7, 'nothing is applied before the click');

  const from = game.api.chat.length;
  await game.api.command(button);
  assert.equal(game.goblin.get('bar1_value'), 3);
  assert.equal(game.goblin.get('statusmarkers'), 'red');
  assert.match(game.api.chatSince(from), /Applied 4 damage to Goblin/);
});

test('the button reports to the GM alone when the results were whispered', async () => {
  const game = await table();
  const [button] = applyButtons(await cast(game, '--DC|99 --damageFormula1|4 --whisperResults|1 --saveFormula|5eDEX'));
  const from = game.api.chat.length;
  await game.api.command(button);
  assert.match(game.api.chatSince(from), /^\/w gm /);
});

test('a name with an apostrophe survives the trip through the button', async () => {
  const game = await table();
  game.goblin.set('name', "Grik's `pal`");
  const [button] = applyButtons(await cast(game, '--DC|99 --damageFormula1|4 --saveFormula|5eDEX'));
  const from = game.api.chat.length;
  await game.api.command(button);
  assert.equal(game.goblin.get('bar1_value'), 3);
  assert.match(game.api.chatSince(from), /Grik's `pal`/);
});

test('the button of a token that has since been deleted says so', async () => {
  const game = await table();
  const [button] = applyButtons(await cast(game, '--DC|99 --damageFormula1|4 --saveFormula|5eDEX'));
  game.goblin.remove();
  const from = game.api.chat.length;
  await game.api.command(button);
  assert.match(game.api.chatSince(from), /Goblin is no longer on the map/);
});

test('0 HP adds the marker once, and healing takes it off again', async () => {
  const game = await table();
  game.goblin.set('statusmarkers', 'dead@3,blue');
  await cast(game, '--noSave|1 --damageFormula1|50 --autoApply|1 --zeroHPmarker|dead');
  assert.equal(game.goblin.get('bar1_value'), 0);
  assert.equal(game.goblin.get('statusmarkers'), 'dead@3,blue', 'a marker with a badge is the same marker');
  assert.deepEqual([...game.api.sandbox.SmartAoE.ZeroHPMarkers()], ['dead']);

  await game.api.command(`!smartapply --args|${game.goblin.id}|"Goblin"|1|-4|n/a|dead|false|false|`);
  assert.equal(game.goblin.get('bar1_value'), 4);
  assert.equal(game.goblin.get('statusmarkers'), 'blue');
});

test('removing markers leaves a token without them alone', async () => {
  const game = await table();
  game.goblin.set('statusmarkers', 'blue');
  await game.api.command(`!smartapply --args|${game.goblin.id}|"Goblin"|1|1|n/a|dead|false|false|`);
  assert.equal(game.goblin.get('statusmarkers'), 'blue');
});

test('--removeAtZero takes the token off the board without deleting it', async () => {
  const game = await table();
  await cast(game, '--noSave|1 --damageFormula1|50 --autoApply|1 --removeAtZero|1');
  assert.equal(game.goblin.get('layer'), 'map');
  assert.equal(game.api.objects.has(game.goblin.id), true);
});

test('damage runs through temporary hit points first, then the rest', async () => {
  const game = await table();
  game.goblin.set({ bar3_value: 5, bar3_max: '' });
  await cast(game, '--noSave|1 --damageFormula1|8 --autoApply|1 --bar|3,1');
  assert.equal(game.goblin.get('bar3_value'), 0);
  assert.equal(game.goblin.get('bar1_value'), 4);
});

test('healing stops at the maximum, carries what is left to the next bar, and spares a bar above its maximum', async () => {
  const game = await table();
  game.goblin.set({ bar2_value: 1, bar2_max: 9 });
  let chat = await cast(game, '--noSave|1 --damageFormula1|-5 --autoApply|1 --bar|1,2');
  assert.equal(game.goblin.get('bar1_value'), 10);
  assert.equal(game.goblin.get('bar2_value'), 3);
  assert.match(chat, /Healed Goblin by 5/);

  const other = await table();
  other.goblin.set('bar1_value', 15);
  chat = await cast(other, '--noSave|1 --damageFormula1|-5 --autoApply|1');
  assert.equal(other.goblin.get('bar1_value'), 15);
  assert.match(chat, /Healed Goblin by 0 \(at maximum\)/);
});

for (const [rule, left] of [
  ['*0.5', 5],
  ['/2', 5],
  ['- 1', 3],
  ['+1', 1],
  ['?', 2],
]) {
  test(`--damageSaveRule|${rule} changes the damage of a passed save`, async () => {
    const game = await table();
    await cast(game, `--DC|-9 --saveFormula|5eDEX --damageFormula1|5 --damageSaveRule|${rule} --autoApply|1`);
    assert.equal(game.goblin.get('bar1_value'), left);
  });
}

for (const [option, attribute, value, left] of [
  ['resistAttr', 'my_resist', 'Fire, cold', 8],
  ['vulnerableAttr', 'my_weak', 'fire', 2],
  ['immunityAttr', 'my_immune', 'FIRE', 10],
]) {
  test(`--${option} reads the list from an attribute of the GM’s choice`, async () => {
    const game = await table({ goblin: { bar1: [10, 10], attrs: { [attribute]: value } } });
    await cast(game, `--noSave|1 --damageFormula1|4 --damageType1|Fire --${option}|${attribute} --autoApply|1`);
    assert.equal(game.goblin.get('bar1_value'), left);
  });
}

test('resistances are read from a D&D 2024 sheet when there is no attribute of that name', async () => {
  const game = await table({ goblin: { bar1: [10, 10], sheet: { my_resist: ['fire', 'cold'] } } });
  await cast(game, '--noSave|1 --damageFormula1|4 --damageType1|fire --resistAttr|my_resist --autoApply|1');
  assert.equal(game.goblin.get('bar1_value'), 8);
});

test('Magic Resistance on a 2024 sheet rolls the save twice and keeps the higher', async () => {
  const store = { integrants: { integrants: { a: { name: 'Magic Resistance' } } } };
  const game = await table({ goblin: { attrs: { store } } });
  game.api.dice.push(3, 18);
  await cast(game, '--DC|15 --saveFormula|<<1d20>> --damageFormula1|4 --autoApply|1');
  assert.equal(game.goblin.get('bar1_value'), 5, 'the 18 counts, so half of 4');
});

test('a <<formula>> is rolled by SmartAoE, for both damage types', async () => {
  const game = await table({ goblin: { bar1: [30, 30] } });
  game.api.dice.push(4, 6);
  await cast(
    game,
    '--noSave|1 --damageFormula1|<<1d8>> --damageType1|fire --damageFormula2|<<1d8>> --damageType2|cold --autoApply|1',
  );
  assert.equal(game.goblin.get('bar1_value'), 20);
});

test('another Mod is told of token changes, and one that throws does not stop the rest', async () => {
  const game = await table();
  const seen = [];
  const { ObserveTokenChange } = game.api.sandbox.SmartAoE;
  ObserveTokenChange('not a function');
  ObserveTokenChange(() => {
    throw new Error('broken observer');
  });
  ObserveTokenChange((tok, prev) => {
    if (tok.id === game.goblin.id) seen.push([tok.get('bar1_value'), tok.get('statusmarkers'), typeof prev]);
  });
  await cast(game, '--noSave|1 --damageFormula1|4 --autoApply|1 --conditionPass|blue --conditionFail|blue');
  assert.deepEqual(seen, [
    [7, 'blue', 'object'],
    [3, 'blue', 'object'],
  ]);
  assert.ok(game.api.logs.some((l) => l.includes('observer threw')));
});
