// What the GM sees when there is little to show, when something has gone from
// the game, or when saved values are damaged.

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
    gmnotes: '',
    ...attrs,
  });
}

/**
 * Starts a game with one running effect made from chat.
 *
 * @param {object} [options] createSandbox options.
 * @returns {{game: object, token: object, ids: string}} Sandbox, token and its --ids.
 */
function withEffect(options) {
  const game = createSandbox(options);
  const token = addToken(game);
  game.ready();
  game.command('!pagefx create', [token]);
  const ids = `--ids ${token.id}`;
  game.command(`!pagefx fx explode-fire ${ids}`);
  return { game, token, ids };
}

/**
 * Counts an effect's spawns over a few seconds.
 *
 * @param {object} game Sandbox.
 * @returns {number} Spawns.
 */
function spawnsSoon(game) {
  game.clearSpawns();
  game.advance(5000);
  return game.spawns.length;
}

describe('cards', () => {
  test('the menu says when the page has no effects', () => {
    const game = createSandbox();
    game.ready();
    game.command('!pagefx menu');
    assert.match(game.lastChat(), /No effects on this page/);
    assert.match(game.lastChat(), /href="!pagefx create --edit"/);
  });

  test('a version 1 effect says what controls it, until it is edited', () => {
    const game = createSandbox();
    const token = addToken(game, { name: 'PageFX', layer: 'gmlayer', gmnotes: 'burn-fire' });
    game.ready();
    const note = /PageFX 1\.x|version 1|GM Notes/i;
    game.command(`!pagefx edit --ids ${token.id}`);
    assert.match(game.lastChat(), note);
    game.command(`!pagefx interval 900 --ids ${token.id} --edit`);
    assert.doesNotMatch(game.lastChat(), note);
  });
});

describe('commands', () => {
  test('nothing is answered before the game is ready, or for another Mod', () => {
    const game = createSandbox();
    game.command('!pagefx menu');
    assert.equal(game.chat.length, 0);
    game.ready();
    const before = game.chat.length;
    game.command('!pagefxtra menu');
    game.command('!other');
    assert.equal(game.chat.length, before);
  });

  test('a new effect with nothing selected needs a page that still exists', () => {
    const game = createSandbox();
    game.ready();
    game.sandbox.getObj('player', 'gm1').set('_lastpage', 'deleted');
    game.command('!pagefx create');
    assert.match(game.lastChat(), /Select one or more tokens first/);
    assert.equal(game.ofType('graphic').length, 0);
  });

  test('a preset names an effect that has no name of its own, and only that', () => {
    const { game, token, ids } = withEffect();
    game.command(`!pagefx preset heavy-rain ${ids}`);
    assert.equal(effectOf(game, token).name, 'Heavy rain');
    game.command(`!pagefx preset snow ${ids}`);
    assert.equal(effectOf(game, token).name, 'Heavy rain');
    assert.equal(effectOf(game, token).preset, 'snow');
  });

  test('renaming an effect or changing its JSON updates its custom FX, making no more', () => {
    const { game, ids } = withEffect();
    const fx = () => game.ofType('custfx');
    game.command(`!pagefx fx {"maxParticles":50} ${ids}`);
    game.advance(3000);
    assert.equal(fx().length, 1);
    const { id } = fx()[0];
    game.command(`!pagefx name Vent ${ids}`);
    game.command(`!pagefx fx {"maxParticles":80} ${ids}`);
    game.advance(3000);
    assert.equal(fx().length, 1);
    assert.equal(fx()[0].id, id);
    assert.match(fx()[0].get('name'), /Vent/);
    assert.equal(fx()[0].get('definition').maxParticles, 80);
  });

  test('fire skips a layer that has no effect yet', () => {
    const { game, ids } = withEffect();
    game.command(`!pagefx layer add ${ids}`);
    game.command(`!pagefx pause ${ids}`);
    game.clearSpawns();
    game.command(`!pagefx fire 2 ${ids}`);
    game.advance(1000);
    assert.equal(game.spawns.length, 2);
    assert.ok(game.spawns.every((s) => s.type === 'explode-fire'));
  });
});

describe('things that go missing', () => {
  test('an effect whose token vanishes without warning just stops', () => {
    const { game, token } = withEffect();
    assert.ok(spawnsSoon(game) > 0);
    game.objects.delete(token.id);
    assert.equal(spawnsSoon(game), 0);
    assert.equal(game.logs.filter((l) => /error/i.test(l)).length, 0, game.logs.join('\n'));
  });

  test('a damaged split-party list is ignored, so the player page keeps its effects', () => {
    const { game } = withEffect();
    for (const value of ['{bad', '{', 'page2', '[1]']) {
      game.setCampaign('playerspecificpages', value);
      assert.ok(spawnsSoon(game) > 0, value);
    }
    game.setCampaign('playerspecificpages', '{"p1":"page2"}');
    game.setCampaign('playerpageid', 'page2');
    assert.equal(spawnsSoon(game), 0, 'a good list still counts');
  });

  test('an area trigger whose area token is deleted never fires, and the rest carry on', () => {
    const { game, ids } = withEffect();
    const zone = addToken(game, { name: 'Zone', left: 1400 });
    const hero = addToken(game, { name: 'Hero', controlledby: 'p1', left: 70, top: 70 });
    game.command(`!pagefx trigger add enter stop area=selected who=all ${ids}`, [zone]);
    game.command(`!pagefx pause ${ids}`);
    game.command(`!pagefx resume ${ids}`);
    game.deleteObj(zone);
    game.edit(hero, { left: 1400, top: 700 });
    assert.ok(spawnsSoon(game) > 0, 'still running');
    assert.equal(game.logs.filter((l) => /error/i.test(l)).length, 0, game.logs.join('\n'));
  });

  test("moving a trigger's own area token does not set it off", () => {
    const { game, token, ids } = withEffect();
    const zone = addToken(game, { name: 'Zone', left: 1400, controlledby: 'p1' });
    game.command(`!pagefx trigger add enter stop area=selected who=all ${ids}`, [zone]);
    game.edit(zone, { left: 1200 });
    assert.equal(effectOf(game, token).enabled, true);
    const hero = addToken(game, { name: 'Hero', left: 70, top: 70 });
    game.edit(hero, { left: 1200, top: 700 });
    assert.equal(spawnsSoon(game), 0, 'another token does');
  });

  test("area=selected for several effects is the selected token's area for all, in any order", () => {
    for (const selectedFirst of [true, false]) {
      const { game, token: zone } = withEffect();
      const other = addToken(game, { name: 'Far', left: 1750 });
      game.command('!pagefx create', [other]);
      game.command(`!pagefx fx explode-fire --ids ${other.id}`);
      const order = selectedFirst ? [zone, other] : [other, zone];
      const ids = order.map((o) => o.id).join(',');
      game.command(`!pagefx trigger add enter stop area=selected who=all --ids ${ids}`, [zone]);
      const hero = addToken(game, { name: 'Hero', left: 70, top: 70 });
      game.edit(hero, { left: 1750, top: 700 });
      const enabled = () => [effectOf(game, zone).enabled, effectOf(game, other).enabled];
      assert.deepEqual(enabled(), [true, true], `entering the other area does nothing: ${ids}`);
      game.edit(hero, { left: 700, top: 700 });
      assert.deepEqual(enabled(), [false, false], `entering the selected one stops both: ${ids}`);
    }
  });

  test("area=selected with the effect's own token selected means its own area", () => {
    const { game, token, ids } = withEffect();
    game.command(`!pagefx trigger add enter stop area=selected ${ids}`, [token]);
    assert.equal(effectOf(game, token).triggers[0].token, null);
  });
});
