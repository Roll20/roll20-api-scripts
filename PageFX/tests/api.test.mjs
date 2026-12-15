// The PageFX object other Mods use, and changes made on the map.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

const effectOf = (game, token) => game.fxState().effects[token.id];

/**
 * Adds a token.
 *
 * @param {object} game Sandbox.
 * @param {object} [attrs] Token values.
 * @returns {object} Token.
 */
function addToken(game, attrs = {}) {
  return game.add('graphic', {
    name: '',
    _pageid: 'page1',
    layer: 'objects',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
    aura1_radius: 10,
    controlledby: '',
    statusmarkers: '',
    ...attrs,
  });
}

/**
 * Starts a game with a running effect made through the API.
 *
 * @param {object} [options] PageFX.create options.
 * @returns {{game: object, api: object, token: object}} Sandbox, API and token.
 */
function withApi(options = { fx: 'explode-fire', interval: 500 }) {
  const game = createSandbox();
  const token = addToken(game, { name: 'Vent', layer: 'gmlayer' });
  game.ready();
  const api = game.sandbox.PageFX;
  assert.equal(api.create(token, options).ok, true);
  return { game, api, token };
}

describe('the PageFX object', () => {
  test('start, stop, pause and resume switch one effect', () => {
    const { game, api, token } = withApi();
    const spawned = () => {
      game.clearSpawns();
      game.advance(3000);
      return game.spawns.length > 0;
    };
    assert.equal(api.pause(token), true);
    assert.equal(spawned(), false);
    assert.equal(api.isRunning(token), false);
    api.resume(token.id);
    assert.equal(spawned(), true);
    api.stop(token);
    assert.equal(spawned(), false);
    api.resume(token);
    assert.equal(spawned(), false, 'resume does not turn on an effect that is off');
    api.start(token);
    assert.equal(spawned(), true);
    api.deactivateEffect(token);
    assert.equal(spawned(), false);
    api.pause(token);
    api.activateEffect(token);
    assert.equal(spawned(), true, 'turning it on also lifts the pause');
  });

  test('setIntensity changes the rate, and is kept in range', () => {
    const { game, api, token } = withApi();
    api.setIntensity(token, 2);
    game.clearSpawns();
    game.advance(10000);
    assert.ok(Math.abs(game.spawns.length - 40) <= 1, `spawns ${game.spawns.length}`);
    api.setIntensity(token, 1000);
    assert.equal(effectOf(game, token).intensity, 5);
  });

  test('fire and the lists report what was done', () => {
    const { game, api, token } = withApi();
    game.clearSpawns();
    assert.equal(api.fire(token, 3), 3);
    assert.equal(game.spawns.length, 3);
    assert.equal(api.fire('-gone'), 0);
    assert.equal(api.listEffects()[0], token.id);
    assert.equal(api.listEffects('page1').length, 1);
    assert.equal(api.listEffects('page2').length, 0);
    assert.equal(api.getEffect(token).running, true);
    assert.equal(api.getEffect('-gone'), null);
  });

  test('tokens that are not effects, and bad effects, are refused', () => {
    const { game, api } = withApi();
    const other = addToken(game);
    for (const name of ['start', 'stop', 'pause', 'resume', 'toggleEffect', 'remove']) {
      assert.equal(api[name](other), false, name);
    }
    assert.equal(api.create('-gone').ok, false);
    assert.equal(api.create(other, { fx: 'burn-mauve' }).error, 'fx.unknownColour');
    assert.equal(effectOf(game, other), undefined);
  });

  test('a new preset needs an ID of its own and layers that parse', () => {
    const { api } = withApi();
    const error = (id, definition) => api.registerPreset(id, definition).error;
    const layers = [{ fx: 'burn-fire', interval: 500 }];
    assert.equal(error('bad id!', { layers }), 'bad id');
    assert.equal(error('snow', { layers }), 'built-in preset');
    assert.equal(error('mine', {}), 'no layers');
    assert.equal(error('mine', { layers: [{ interval: 5 }] }), 'no layers');
    assert.equal(error('mine', { layers: [{ fx: 'burn-mauve' }] }), 'fx.unknownColour');
    assert.ok(!api.listPresets().some((p) => p.id === 'mine'));
  });

  test('a new preset keeps the direction it was given', () => {
    const { game, api, token } = withApi();
    const layers = [{ fx: 'beam-fire', direction: { dx: 4, dy: 1 } }];
    api.registerPreset('lance', { name: 'Lance', layers });
    game.command(`!pagefx preset lance --ids ${token.id}`);
    const { direction } = effectOf(game, token).layers[0];
    assert.deepEqual([direction.dx, direction.dy], [4, 1]);
  });
});

describe('beams', () => {
  test('nearest counts a token whose character a player controls', () => {
    const { game, api, token } = withApi({ fx: 'beam-fire', target: 'nearest' });
    game.add('character', { _id: 'c1', name: 'Hero', controlledby: 'p1' });
    game.add('character', { _id: 'c2', name: 'Pet', controlledby: 'gm1' });
    addToken(game, { represents: 'c2', left: 770, top: 700 });
    addToken(game, { represents: 'c1', left: 1400, top: 350 });
    game.clearSpawns();
    api.fire(token);
    assert.deepEqual([game.spawns[0].end.x, game.spawns[0].end.y], [1400, 350]);
  });

  test('a saved custom FX is a beam when its definition, even as text, says angle -1', () => {
    const { game, api, token } = withApi();
    const ray = game.add('custfx', { name: 'Ray', definition: '{"angle":-1}' });
    game.add('custfx', { name: 'Broken', definition: 'not json' });
    game.command(`!pagefx fx Ray --ids ${token.id}`);
    game.clearSpawns();
    api.fire(token);
    assert.deepEqual([game.spawns[0].kind, game.spawns[0].type], ['beam', ray.id]);
    game.command(`!pagefx fx Broken --ids ${token.id}`);
    game.clearSpawns();
    api.fire(token);
    assert.equal(game.spawns[0].kind, 'point');
  });
});

describe('changes made on the map', () => {
  test('rescan forgets areas and deleted effects whose tokens went without an event', () => {
    const { game, api, token } = withApi();
    const area = addToken(game);
    game.command(`!pagefx null create --ids ${area.id}`);
    api.remove(token);
    assert.equal(game.fxState().released[token.id], true);
    game.objects.delete(area.id);
    game.objects.delete(token.id);
    game.command('!pagefx rescan');
    assert.match(game.lastChat(), /forgot 1 whose tokens were deleted/);
    assert.deepEqual(Object.keys(game.fxState().nullAreas), []);
    assert.deepEqual(Object.keys(game.fxState().released), []);
  });

  test('renaming a token to PageFX or NullFX takes it over', () => {
    const { game } = withApi();
    const token = addToken(game, { name: 'Fog', gmnotes: 'burn-smoke', bar1_value: '200' });
    game.edit(token, { name: 'PageFX' });
    assert.equal(effectOf(game, token).source, 'v1');
    game.clearSpawns();
    game.advance(1000);
    assert.ok(game.spawns.some((s) => s.type === 'burn-smoke'));
    const area = addToken(game, { name: 'House' });
    game.edit(area, { name: 'NullFX' });
    assert.equal(game.fxState().nullAreas[area.id].source, 'v1');
    game.edit(area, { name: 'House' });
    assert.equal(game.fxState().nullAreas[area.id], undefined);
  });

  test('an effect moved to another page stops or starts with that page', () => {
    const { game, api, token } = withApi();
    game.edit(token, { _pageid: 'page2' });
    assert.equal(api.isRunning(token), false);
    game.edit(token, { _pageid: 'page1' });
    assert.equal(api.isRunning(token), true);
  });

  test('a marker other than interdiction leaves the effect on', () => {
    const { game, api, token } = withApi();
    game.edit(token, { statusmarkers: 'red,blue@3' });
    assert.equal(api.isRunning(token), true);
  });

  test('deleting a page forgets the effects that were on it', () => {
    const { game, token } = withApi();
    game.objects.delete(token.id);
    game.objects.get('page1').remove();
    assert.equal(effectOf(game, token), undefined);
  });

  test('a GM coming online starts the page they are on, with the preview on', () => {
    const { game, api, token } = withApi();
    const gm = game.objects.get('gm1');
    game.setCampaign('playerpageid', 'page2');
    game.setPlayer(gm, '_online', false);
    game.command('!pagefx set gmPagePreview on');
    assert.equal(api.isRunning(token), false, 'no GM is looking');
    game.setPlayer(gm, '_online', true);
    assert.equal(api.isRunning(token), true);
  });

  test('a trigger area moved over a token does not count it as entering', () => {
    const { game, token } = withApi();
    const hero = addToken(game, { left: 1750, top: 1050, controlledby: 'p1' });
    game.command(`!pagefx off --ids ${token.id}`);
    game.command(`!pagefx trigger add enter start --ids ${token.id}`);
    game.edit(token, { left: 1750, top: 1050 });
    assert.equal(effectOf(game, token).enabled, false);
    game.edit(hero, { left: 100, top: 100 });
    game.edit(hero, { left: 1750, top: 1050 });
    assert.equal(effectOf(game, token).enabled, true);
  });

  test('a token deleted inside an area does not count as leaving', () => {
    const { game, token } = withApi();
    const hero = addToken(game, { controlledby: 'p1' });
    game.command(`!pagefx trigger add leave stop --ids ${token.id}`);
    hero.remove();
    assert.equal(effectOf(game, token).enabled, true);
  });

  test('a turn trigger can toggle, and ending the combat goes back to round 1', () => {
    const { game, token } = withApi();
    const hero = addToken(game, { name: 'Hero' });
    const ogre = addToken(game, { name: 'Ogre' });
    const turns = (...order) => game.setCampaign('turnorder', JSON.stringify(order));
    const first = { id: hero.id, pr: 20, custom: '' };
    const second = { id: ogre.id, pr: 10, custom: '' };
    game.command(`!pagefx trigger add turn toggle token=${hero.id} --ids ${token.id}`);
    turns(first, second);
    turns(second, first);
    const was = effectOf(game, token).enabled;
    turns(first, second);
    assert.equal(effectOf(game, token).enabled, !was);
    assert.equal(game.fxState().round, 2);
    game.setCampaign('turnorder', '');
    assert.equal(game.fxState().round, 1);
  });
});
