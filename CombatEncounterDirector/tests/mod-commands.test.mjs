// Commands from other Mods (a trap, a task, a card): --ids names the tokens,
// token commands are accepted, and the rest stay with the GM.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

/**
 * Starts a game with two hidden goblins on the GM layer.
 *
 * @returns {{api: object, a: object, b: object}} Sandbox and tokens.
 */
function start() {
  const api = createSandbox();
  api.ready();
  api.chat.length = 0;
  const goblin = (name, left) =>
    api.add('graphic', {
      _subtype: 'token',
      _pageid: 'page1',
      layer: 'gmlayer',
      name,
      left,
      top: 140,
      width: 70,
      height: 70,
      bar1_value: 7,
      bar1_max: 7,
    });
  return { api, a: goblin('Goblin A', 70), b: goblin('Goblin B', 140) };
}

test('a Mod reveals the tokens it names with --ids; the GM gets the reply', () => {
  const { api, a, b } = start();
  api.command(`!ced reveal --ids ${a.id},${b.id}`, [], 'API');
  assert.equal(a.get('layer'), 'objects');
  assert.equal(b.get('layer'), 'objects');
  assert.match(api.lastChat(), /\/w "The GM"/);
});

test('--ids takes space-separated IDs and works for the GM too', () => {
  const { api, a, b } = start();
  api.command(`!ced reveal --ids ${a.id} ${b.id}`);
  assert.equal(a.get('layer'), 'objects');
  assert.equal(b.get('layer'), 'objects');
  api.command(`!ced hide --ids ${b.id}`);
  assert.equal(b.get('layer'), 'gmlayer');
  assert.equal(a.get('layer'), 'objects');
});

test('--ids replaces the selection', () => {
  const { api, a, b } = start();
  api.command(`!ced reveal --ids ${a.id}`, [b]);
  assert.equal(a.get('layer'), 'objects');
  assert.equal(b.get('layer'), 'gmlayer');
});

test('a Mod cannot change settings or open menus', () => {
  const { api } = start();
  api.command('!ced config hp-bar bar3', [], 'API');
  api.command('!ced journal rebuild', [], 'API');
  api.command('!ced', [], 'API');
  assert.equal(api.chat.length, 0);
  assert.ok(api.logs.some((l) => /only token commands are accepted from Mods/.test(l)));
});

test('a player still cannot use any command', () => {
  const { api, a } = start();
  api.add('player', { _id: 'p1', displayname: 'Player', gm: false });
  api.command(`!ced reveal --ids ${a.id}`, [], 'p1');
  assert.equal(a.get('layer'), 'gmlayer');
  assert.equal(api.chat.length, 0);
});

test('the !director alias takes Mod commands too', () => {
  const { api, a } = start();
  api.command(`!director reveal --ids ${a.id}`, [], 'API');
  assert.equal(a.get('layer'), 'objects');
});
