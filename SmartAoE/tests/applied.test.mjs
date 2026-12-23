/* The results card's Apply, Apply all, Undo and damage editing, and tokens removed at 0 HP. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));
const FAIL = '--DC|99 --saveFormula|5eDEX --damageFormula1|4';

/** A wizard of player p1 and three goblins in the area; the third is on the GM layer. */
async function table(options, { state } = {}) {
  const api = createSandbox({ state });
  const wizard = api.character('Wizard', { left: 315, top: 315, controlledby: 'p1' });
  const goblins = [525, 595, 665].map(
    (left, i) => api.character(`Goblin ${i + 1}`, { left, top: 315, bar1: [7, 10] }).token,
  );
  goblins[2].set('layer', 'gmlayer');
  await api.ready();
  await api.command(`!smartaoe {{ --aoeType|circle, float --radius|20ft ${options} }}`, [wizard.token], 'p1');
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  await api.move(control, 595, 315);
  const from = api.chat.length;
  await api.command(`!smarttrigger ${control.id}`);
  await wait();
  const run = async (command, who) => {
    const n = api.chat.length;
    await api.command(command, [], who);
    return api.chatSince(n);
  };
  const hp = () => goblins.map((g) => Number(g.get('bar1_value')));
  return { api, goblins, control, chat: api.chatSince(from), run, hp };
}

const decode = (html) => html.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
/** The !smartapply commands in some chat. */
const commands = (chat) => [...decode(chat).matchAll(/href=["'](!smartapply [^"']*)["']/g)].map((m) => m[1]);

test('Apply all applies the public results once; the GM has their own button for hidden targets', async () => {
  const { chat, run, hp } = await table(FAIL);
  assert.ok(commands(chat).includes('!smartapply r1 all'));
  assert.ok(commands(chat).includes('!smartapply r1 gm'));

  const said = await run('!smartapply r1 all');
  assert.deepEqual(hp(), [3, 3, 7]);
  assert.doesNotMatch(said, /Goblin 3/);
  assert.deepEqual(commands(said).sort(), [
    '!smartapply undo r1 0',
    '!smartapply undo r1 1',
    '!smartapply undo r1 all',
  ]);

  assert.match(await run('!smartapply r1 all'), /applied already/);
  assert.match(await run('!smartapply r1 0'), /applied already/);
  assert.deepEqual(hp(), [3, 3, 7]);

  assert.match(await run('!smartapply r1 gm'), /^\/w gm /);
  assert.deepEqual(hp(), [3, 3, 3]);
});

test('Apply all skips a target whose own button was used', async () => {
  const { run, hp } = await table(FAIL);
  await run('!smartapply r1 1');
  const said = await run('!smartapply r1 all');
  assert.deepEqual(hp(), [3, 3, 7]);
  assert.doesNotMatch(said, /Goblin 2/);
});

test('Undo puts back the hit points and the markers, and the result can be applied again', async () => {
  const { goblins, run, hp } = await table(`${FAIL} --conditionFail|red --zeroHPmarker|dead`);
  goblins[0].set({ bar1_value: 4, statusmarkers: 'blue' });
  await run('!smartapply r1 all');
  assert.equal(goblins[0].get('statusmarkers'), 'blue,red,dead');

  const said = await run('!smartapply undo r1 all');
  assert.deepEqual(hp(), [4, 7, 7]);
  assert.equal(goblins[0].get('statusmarkers'), 'blue');
  assert.equal(goblins[1].get('statusmarkers'), '');
  assert.ok(commands(said).includes('!smartapply r1 0'));
  assert.match(await run('!smartapply undo r1 all'), /nothing left to undo/);

  await run('!smartapply r1 0');
  assert.deepEqual(hp(), [0, 7, 7]);
});

test('Undo gives back a 0 HP marker that healing took off, and keeps a marker the token already had', async () => {
  const { goblins, run } = await table('--noSave|1 --damageFormula1|-3 --zeroHPmarker|dead --conditionFail|blue');
  goblins[0].set({ bar1_value: 0, statusmarkers: 'dead,blue' });
  await run('!smartapply r1 0');
  assert.equal(goblins[0].get('bar1_value'), 3);
  assert.doesNotMatch(goblins[0].get('statusmarkers'), /dead/);
  await run('!smartapply undo r1 0');
  assert.equal(goblins[0].get('bar1_value'), 0);
  assert.deepEqual(goblins[0].get('statusmarkers').split(',').sort(), ['blue', 'dead']);
});

test('Undo keeps damage and healing that came after, within 0 and the maximum', async () => {
  const { goblins, run, hp } = await table(FAIL);
  await run('!smartapply r1 all');
  goblins[0].set('bar1_value', 1); //2 more damage since
  goblins[1].set('bar1_value', 9); //6 healing since
  await run('!smartapply undo r1 all');
  assert.deepEqual(hp(), [5, 10, 7]);
});

test('Undo reverses each bar the damage used', async () => {
  const { goblins, run } = await table('--noSave|1 --damageFormula1|8 --bar|3,1');
  goblins[0].set({ bar3_value: 5, bar3_max: '' });
  await run('!smartapply r1 0');
  assert.deepEqual([goblins[0].get('bar3_value'), goblins[0].get('bar1_value')], [0, 4]);
  await run('!smartapply undo r1 0');
  assert.deepEqual([goblins[0].get('bar3_value'), goblins[0].get('bar1_value')], [5, 7]);
});

test('--autoApply applies the stored results, with Undo in the messages', async () => {
  const { chat, run, hp } = await table(`${FAIL} --autoApply|1`);
  assert.deepEqual(hp(), [3, 3, 3]);
  assert.equal(
    commands(chat).filter((c) => !c.includes('undo')).length,
    0,
    'nothing on the card applies the results again',
  );
  assert.ok(commands(chat).includes('!smartapply undo r1 all'));
  await run('!smartapply undo r1 all');
  assert.deepEqual(hp(), [7, 7, 3]);
});

test('players: the caster may use Apply all and Undo, others only a single public result', async () => {
  const { api, run, hp } = await table(FAIL);
  if (!api.objects.has('p2')) {
    api.add('player', { _id: 'p2', _displayname: 'Player Two', gm: false });
  }
  assert.match(await run('!smartapply r1 all', 'p2'), /Only the GM and the player who cast/);
  await run('!smartapply r1 0', 'p2');
  assert.deepEqual(hp(), [3, 7, 7]);
  assert.match(await run('!smartapply undo r1 0', 'p2'), /Only the GM and the player who cast/);
  assert.match(await run('!smartapply set r1 1 50', 'p2'), /Only the GM and the player who cast/);
  for (const command of ['!smartapply r1 gm', '!smartapply r1 2', '!smartapply set r1 2 1']) {
    assert.match(await run(command, 'p1'), /Only the GM can do that/, command);
  }
  await run('!smartapply undo r1 0', 'p1');
  await run('!smartapply r1 all', 'p1');
  assert.deepEqual(hp(), [3, 3, 7]);
});

test('the damage on the card can be changed before it is applied', async () => {
  const { chat, run, hp } = await table(FAIL);
  assert.ok(commands(chat).includes('!smartapply set r1 0 ?{Damage for Goblin 1 (x leaves it out)|4}'));
  assert.match(await run('!smartapply set r1 0 6'), /Goblin 1: 6 damage/);
  await run('!smartapply set r1 1 -2');
  assert.match(await run('!smartapply set r1 2 5'), /^\/w gm /, 'a hidden target is not named in public');
  await run('!smartapply r1 all');
  assert.deepEqual(hp(), [1, 9, 7]);
  assert.match(await run('!smartapply set r1 0 2'), /Undo it before/);
  assert.match(await run('!smartapply set r1 2 lots'), /"lots" is not a whole number/);
});

test('a target can be left out of Apply all, and put back', async () => {
  const { run, hp } = await table(FAIL);
  assert.match(await run('!smartapply set r1 0 x'), /left out/);
  await run('!smartapply r1 all');
  assert.deepEqual(hp(), [7, 3, 7]);
  await run('!smartapply set r1 0 4');
  await run('!smartapply r1 all');
  assert.deepEqual(hp(), [3, 3, 7]);
});

test('Undo All in the message leaves out nothing that was applied', async () => {
  const { run, hp } = await table(FAIL);
  await run('!smartapply set r1 0 x');
  await run('!smartapply r1 0');
  await run('!smartapply undo r1 all');
  assert.deepEqual(hp(), [7, 7, 7]);
});

test('only the last 30 cards are kept; an older one says so', async () => {
  const { api, control, run } = await table(FAIL);
  for (let i = 0; i < 30; i++) {
    await api.command(`!smarttrigger ${control.id}`);
  }
  await wait();
  const { results } = api.aoeState();
  assert.equal(results.cards.length, 30);
  assert.match(await run('!smartapply r1 all'), /too old/);
  assert.match(await run('!smartapply set r1 0 1'), /too old/);
  assert.match(await run('!smartapply r31 9'), /too old/, 'a target that is not on the card');
});

test('resetting the AoEs keeps the cards working', async () => {
  const { api, run, hp } = await table(FAIL);
  await api.command('!smartclearcache');
  await run('!smartapply r1 all');
  assert.deepEqual(hp(), [3, 3, 7]);
});

test('a malformed !smartapply does nothing', async () => {
  const { run, hp } = await table(FAIL);
  for (const command of ['!smartapply', '!smartapply r1', '!smartapply r1 all extra', '!smartapply r1 constructor']) {
    assert.equal(await run(command), '', command);
  }
  assert.deepEqual(hp(), [7, 7, 7]);
});

// ---- tokens removed at 0 HP ----

const KILL = '--noSave|1 --damageFormula1|50 --removeAtZero|1';

test('--removeAtZero hides the tokens and asks the GM once', async () => {
  const { api, goblins, chat } = await table(`${KILL} --autoApply|1`);
  assert.deepEqual(
    goblins.map((g) => g.get('layer')),
    ['map', 'map', 'map'],
  );
  const cards = api.chat.filter(({ text }) => text.includes('!smartaoe removed delete'));
  assert.equal(cards.length, 2, 'one for the public targets, one for the hidden one');
  assert.ok(cards.every(({ text }) => text.startsWith('/w gm ')));
  assert.match(decode(chat), new RegExp(`!smartaoe removed delete ${goblins[0].id} ${goblins[1].id}"`));
});

test('Bring back returns a token to its layer, at 0 HP and in front', async () => {
  const { api, goblins, run } = await table(`${KILL} --autoApply|1`);
  assert.match(await run(`!smartaoe removed restore ${goblins[2].id}`), /Brought back: Goblin 3/);
  assert.equal(goblins[2].get('layer'), 'gmlayer');
  assert.equal(goblins[2].get('bar1_value'), 0);
  assert.equal(api.stack.at(-1), goblins[2].id);
  assert.match(await run(`!smartaoe removed restore ${goblins[2].id}`), /no longer waiting/);
});

test('Delete removes only tokens that are waiting, and only for the GM', async () => {
  const { api, goblins, run } = await table(KILL);
  await run('!smartapply r1 0');
  assert.match(await run(`!smartaoe removed delete ${goblins[0].id}`, 'p1'), /Only the GM can do that/);
  assert.match(await run(`!smartaoe removed delete ${goblins[1].id}`), /no longer waiting/);
  assert.ok(api.objects.has(goblins[0].id) && api.objects.has(goblins[1].id));
  assert.match(await run(`!smartaoe removed delete ${goblins[0].id} ${goblins[1].id}`), /Deleted: Goblin 1</);
  assert.ok(!api.objects.has(goblins[0].id) && api.objects.has(goblins[1].id));
  assert.deepEqual(Object.keys(api.aoeState().removed), []);
});

test('Undo brings a removed token back with its hit points', async () => {
  const { goblins, run, api } = await table(KILL);
  await run('!smartapply r1 0');
  await run('!smartapply undo r1 0');
  assert.equal(goblins[0].get('layer'), 'objects');
  assert.equal(goblins[0].get('bar1_value'), 7);
  assert.deepEqual(Object.keys(api.aoeState().removed), []);
});

test('!smartaoe removed lists what is waiting; a token moved by hand is no longer', async () => {
  const { goblins, run } = await table(KILL);
  assert.match(await run('!smartaoe removed'), /No tokens are waiting/);
  await run('!smartapply r1 all');
  goblins[1].set('layer', 'objects');
  const card = await run('!smartaoe removed');
  assert.match(card, /Goblin 1/);
  assert.doesNotMatch(card, /Goblin 2/);
  assert.match(await run('!smartaoe menu'), /!smartaoe removed/);
  assert.match(await run(`!smartaoe removed explode ${goblins[0].id}`), /no longer waiting/);
});

test('a token deleted on the board is forgotten', async () => {
  const { api, goblins, run } = await table(KILL);
  await run('!smartapply r1 0');
  goblins[0].remove();
  assert.deepEqual(Object.keys(api.aoeState().removed), []);
  assert.match(await run('!smartapply undo r1 0'), /no longer on the map/);
});

test('the buttons of a card posted by an older version still work', async () => {
  const { goblins, run, api } = await table(KILL);
  await run(`!smartapply --args|${goblins[0].id}|"Goblin 1"|1|50|n/a|n/a|true|false|`);
  assert.equal(goblins[0].get('layer'), 'map');
  assert.ok(api.objects.has(goblins[0].id));
});
