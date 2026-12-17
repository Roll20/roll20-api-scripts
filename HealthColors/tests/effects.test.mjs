// Heal and hurt effects: the settings, the per-character overrides and what gets spawned.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox } from './roll20-stub.mjs';

/** A started game with one NPC (Goblin, 5/10 HP). */
async function game(options = {}) {
  const g = createSandbox(options);
  g.gob = g.token({ name: 'Goblin', hp: 5, max: 10 });
  await g.ready();
  return g;
}

/** Objects of one Roll20 type. */
const ofType = (g, type) => [...g.objects.values()].filter((o) => o.attrs._type === type);

/** Sets a per-character attribute (USEBLOOD, USEHEAL or USECOLOR). */
async function override(g, name, current) {
  const attr =
    ofType(g, 'attribute').find((o) => o.get('name') === name) ||
    g.add('attribute', { name, characterid: g.gob.ch.id });
  attr.set('current', current);
  await g.fire('change:attribute', attr, {});
  return attr;
}

/** Changes the token's HP by an amount and returns the effects it played. */
async function changeHp(g, by) {
  const start = g.fx.length;
  await g.change(g.gob.token, { bar1_value: String(Number(g.gob.token.get('bar1_value')) + by) });
  return g.fx.slice(start);
}

const heal = (g) => changeHp(g, 1);
const hurt = (g) => changeHp(g, -1);

test('a built-in effect is spawned by name, a directional one between two points', async () => {
  const g = await game();
  await g.command('!aura heal glow-holy');
  await g.command('!aura hurt splatter-blood');
  const played = [...(await heal(g)), ...(await hurt(g))].map((f) => `${f.kind} ${f.type}`);
  assert.deepEqual(played, ['spawnFx glow-holy', 'between splatter-blood']);
  g.stop();
});

test('a custom effect is found by name or id and scaled to the token', async () => {
  const g = await game();
  const fx = g.add('custfx', { name: 'Sparks', definition: JSON.stringify({ size: 20, startColor: [1, 2, 3, 1] }) });
  await g.command('!aura hurt sparks');
  assert.equal(g.hcState().HurtFX, 'Sparks');
  g.gob.token.set({ height: 140 });
  const [played] = await hurt(g);
  assert.equal(played.kind, 'definition');
  assert.equal(played.definition.size, 20);
  assert.deepEqual([...played.definition.startColour], [1, 2, 3, 1]);
  await g.command(`!aura heal ${fx.id}`);
  assert.equal(g.hcState().HealFX, 'Sparks');
  g.stop();
});

test('a custom effect with a missing or broken definition plays nothing', async () => {
  const g = await game();
  const fx = g.add('custfx', { name: 'Sparks' });
  await g.command('!aura hurt Sparks');
  for (const definition of ['{oops', '', 7]) {
    fx.set('definition', definition);
    assert.equal((await hurt(g)).length, 0);
  }
  assert.ok(g.logs.some((l) => /Failed to parse FX definition/.test(l)));
  g.stop();
});

test('heal and hurt take a hex colour, "default" or nothing; an unknown name warns', async () => {
  const g = await game();
  await g.command('!aura heal #00ff00');
  assert.equal(g.hcState().HealFX, '00FF00');
  await g.command('!aura heal nosuch');
  assert.equal(g.hcState().HealFX, '00FF00');
  assert.match(g.allChat(), /Unknown heal effect "nosuch"/);
  await g.command('!aura heal');
  assert.equal(g.hcState().HealFX, '00FF00');
  await g.command('!aura heal default');
  assert.equal(g.hcState().HealFX, 'FDDC5C');
  await g.command('!aura hurt nosuch');
  assert.match(g.allChat(), /Unknown hurt effect "nosuch"/);
  g.stop();
});

test('a setting naming an effect that is gone warns once and plays the default', async () => {
  const g = await game();
  g.hcState().HurtFX = 'Deleted';
  g.hcState().HealFX = 'Deleted';
  const played = await hurt(g);
  const defaultHurt = ofType(g, 'custfx').find((o) => o.get('name') === '-DefaultHurt');
  assert.deepEqual(
    played.map((f) => f.type),
    [defaultHurt.id],
  );
  await hurt(g);
  await heal(g);
  assert.equal(g.allChat().match(/Hurt effect "Deleted" was not found/g).length, 1);
  assert.match(g.allChat(), /Heal effect "Deleted" was not found/);
  g.stop();
});

test('USEHEAL and USEBLOOD choose an effect for one character', async () => {
  const g = await game();
  await override(g, 'USEBLOOD', '#112233');
  const [burst] = await hurt(g);
  assert.equal(burst.kind, 'definition');
  assert.deepEqual([...burst.definition.startColour], [0x11, 0x22, 0x33, 1]);
  await override(g, 'USEBLOOD', 'explode-fire, 445566, nosuch');
  const kinds = (await hurt(g)).map((f) => f.kind);
  assert.deepEqual(kinds, ['spawnFx', 'definition', 'spawnFx']);
  assert.match(g.allChat(), /Hurt effect "nosuch" for "Goblin" was not found/);
  await override(g, 'USEBLOOD', ',');
  assert.equal((await hurt(g)).length, 1, 'an empty list plays the default');
  await override(g, 'USEHEAL', 'nosuch');
  await heal(g);
  assert.match(g.allChat(), /Heal effect "nosuch" for "Goblin" was not found/);
  g.stop();
});

test('USEHEAL off stops heal effects only, USEBLOOD off stops them all', async () => {
  const g = await game();
  await override(g, 'USEHEAL', 'off');
  assert.equal((await heal(g)).length, 0);
  assert.equal((await hurt(g)).length, 1);
  await override(g, 'USEHEAL', 'DEFAULT');
  await override(g, 'USEBLOOD', 'NO');
  assert.equal((await heal(g)).length, 0);
  assert.equal((await hurt(g)).length, 0);
  g.stop();
});

test('a bad override value goes back to its default, and a deleted one is made again', async () => {
  const g = await game();
  const attr = await override(g, 'USECOLOR', 'maybe');
  assert.equal(attr.get('current'), 'YES');
  attr.set('current', 'junk');
  await hurt(g);
  assert.equal(attr.get('current'), 'YES');
  attr.remove();
  await hurt(g);
  assert.equal(ofType(g, 'attribute').filter((o) => o.get('name') === 'USECOLOR').length, 1);
  g.stop();
});

test('USECOLOR NO takes the colour off that character', async () => {
  const g = await game();
  await hurt(g);
  assert.match(g.gob.token.get('aura1_color'), /^#/);
  await override(g, 'USECOLOR', 'NO');
  assert.equal(g.gob.token.get('aura1_color'), 'transparent');
  g.stop();
});

test('without the default effect object the burst is drawn from its definition', async () => {
  const g = await game();
  ofType(g, 'custfx').forEach((o) => o.remove());
  const [hurtFx] = await hurt(g);
  assert.equal(hurtFx.kind, 'definition');
  assert.deepEqual([...hurtFx.definition.startColour], [255, 0, 0, 1]);
  const [healFx] = await heal(g);
  assert.deepEqual([...healFx.definition.startColour], [0xfd, 0xdc, 0x5c, 1]);
  g.stop();
});

test('!aura reset-fx rebuilds the two default effects', async () => {
  const g = await game();
  const before = ofType(g, 'custfx').map((o) => o.id);
  await g.command('!aura reset-fx');
  const after = ofType(g, 'custfx').map((o) => o.id);
  assert.equal(after.length, 2);
  assert.ok(after.every((id) => !before.includes(id)));
  g.stop();
});

test('the effect list says so when the game has no custom effects', async () => {
  const g = await game();
  ofType(g, 'custfx').forEach((o) => o.remove());
  await g.command('!aura listfx');
  assert.match(g.allChat(), /No custom effects in this game yet/);
  g.stop();
});

test('a death sound that is not in the jukebox is logged', async () => {
  const g = await game();
  await g.command('!aura deadfx Gong');
  await changeHp(g, -5);
  assert.ok(g.logs.some((l) => /No track found named Gong/.test(l)));
  g.stop();
});
