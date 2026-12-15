import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

/** Copies a value out of the sandbox's realm, so deepEqual compares plain data. */
const plain = (value) => JSON.parse(JSON.stringify(value));

/**
 * Starts a game with a beam effect at (700, 700) on page1, its area only the
 * token, spawning every 100 ms.
 *
 * @param {string} [fx] Effect.
 * @returns {{game: object, anchor: object}} Sandbox and the effect's token.
 */
function withBeam(fx = 'beam-fire') {
  const game = createSandbox();
  const anchor = game.add('graphic', {
    name: 'Zapper',
    _pageid: 'page1',
    layer: 'gmlayer',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
    aura1_radius: '',
    statusmarkers: '',
    gmnotes: '',
  });
  game.ready();
  game.command('!pagefx create', [anchor]);
  game.command(`!pagefx fx ${fx} --ids ${anchor.id}`);
  game.command(`!pagefx area 0 --ids ${anchor.id}`);
  game.command(`!pagefx interval 100 --ids ${anchor.id}`);
  game.chat.length = 0;
  return { game, anchor };
}

/**
 * Adds a token.
 *
 * @param {object} game Sandbox.
 * @param {object} attrs Token values.
 * @returns {object} Token.
 */
function token(game, attrs) {
  return game.add('graphic', {
    _pageid: 'page1',
    layer: 'objects',
    width: 70,
    height: 70,
    controlledby: '',
    ...attrs,
  });
}

describe('aiming beams at targets (2.1)', () => {
  test('the Aim at a token button hides its @{target} from Roll20 until pressed', () => {
    // Roll20 drops a Mod's whole message when an @{target|...} in it cannot
    // be resolved, so the beam card never showed (found live, 2.1.0)
    const { game, anchor } = withBeam();
    game.command(`!pagefx edit --ids ${anchor.id}`);
    const card = game.lastChat();
    assert.match(card, /&#64;\{target\|[^}]*\|token_id\}/);
    assert.doesNotMatch(card, /@/);
  });

  test('a beam aimed at a token ends at its centre', () => {
    const { game, anchor } = withBeam();
    const goblin = token(game, { name: 'Goblin', left: 1400, top: 350 });
    game.command(`!pagefx target token ${goblin.id} --ids ${anchor.id}`);
    assert.match(game.lastChat(), /Aim changed: 1/);
    game.clearSpawns();
    game.advance(1000);
    assert.ok(game.spawns.length > 0);
    for (const s of game.spawns) {
      assert.equal(s.kind, 'beam');
      assert.deepEqual(plain(s.end), { x: 1400, y: 350 });
    }
  });

  test('a beam aimed at an area ends somewhere inside that token’s Aura 1', () => {
    const { game, anchor } = withBeam();
    const pool = token(game, { name: 'Pool', left: 1400, top: 700, aura1_radius: 10 });
    game.command(`!pagefx target area ${pool.id} --ids ${anchor.id}`);
    game.clearSpawns();
    game.advance(3000);
    const ends = game.spawns.map((s) => `${s.end.x},${s.end.y}`);
    assert.ok(new Set(ends).size > 1, 'ends vary');
    for (const s of game.spawns) {
      // 10 ft = 2 cells = 140 px, plus half the token.
      assert.ok(Math.hypot(s.end.x - 1400, s.end.y - 700) <= 175 + 1e-9);
    }
  });

  test('nearest player token: only tokens players control, never GM-only ones', () => {
    const { game, anchor } = withBeam();
    token(game, { name: 'Orc', left: 770, top: 700 });
    token(game, { name: 'Far hero', left: 2000, top: 1300, controlledby: 'p1' });
    const near = token(game, { name: 'Near hero', left: 1050, top: 700, controlledby: 'all' });
    game.command(`!pagefx target nearest --ids ${anchor.id}`);
    game.clearSpawns();
    game.advance(500);
    assert.ok(game.spawns.length > 0);
    assert.ok(game.spawns.every((s) => s.end.x === 1050 && s.end.y === 700));
    near.attrs._pageid = 'page2';
    game.clearSpawns();
    game.advance(500);
    assert.ok(game.spawns.every((s) => s.end.x === 2000 && s.end.y === 1300));
  });

  test('the token that set off an enter trigger is the target', () => {
    const { game, anchor } = withBeam();
    game.command(`!pagefx area 15 --ids ${anchor.id}`);
    game.command(`!pagefx target trigger --ids ${anchor.id}`);
    game.command(`!pagefx trigger add enter fire --ids ${anchor.id}`);
    game.command(`!pagefx off --ids ${anchor.id}`);
    const hero = game.addToken({
      name: 'Hero',
      _pageid: 'page1',
      left: 2000,
      top: 700,
      controlledby: 'p1',
    });
    game.clearSpawns();
    game.edit(hero, { left: 840 });
    assert.equal(game.spawns.length, 1);
    assert.deepEqual(plain(game.spawns[0].end), { x: 840, y: 700 });
  });

  test('with no target on the page the layer falls back to its direction', () => {
    const { game, anchor } = withBeam();
    const elsewhere = token(game, { name: 'Elsewhere', _pageid: 'page1', left: 70, top: 70 });
    game.command(`!pagefx direction 2 0 --ids ${anchor.id}`);
    game.command(`!pagefx target token ${elsewhere.id} --ids ${anchor.id}`);
    elsewhere.remove();
    game.clearSpawns();
    game.advance(500);
    assert.ok(game.spawns.length > 0);
    assert.ok(game.spawns.every((s) => s.end.x === s.x + 140 && s.end.y === s.y));
    game.command(`!pagefx target trigger --ids ${anchor.id}`);
    game.clearSpawns();
    game.advance(500);
    assert.ok(game.spawns.every((s) => s.end.x === s.x + 140));
  });

  test('target none goes back to the direction', () => {
    const { game, anchor } = withBeam();
    game.command(`!pagefx target nearest --ids ${anchor.id}`);
    game.command(`!pagefx target none --ids ${anchor.id}`);
    assert.equal(game.fxState().effects[anchor.id].layers[0].target, null);
  });

  test('bad targets are refused with a message', () => {
    const { game, anchor } = withBeam();
    game.command(`!pagefx target sideways --ids ${anchor.id}`);
    assert.match(game.lastChat(), /target token &lt;token id&gt;|target token <token id>/);
    game.command(`!pagefx target token --ids ${anchor.id}`);
    assert.match(game.lastChat(), /target nearest/);
    game.command(`!pagefx target token -nope --ids ${anchor.id}`);
    assert.match(game.lastChat(), /not in the game/);
    const other = token(game, { name: 'Other page', _pageid: 'page2', left: 70, top: 70 });
    game.command(`!pagefx target token ${other.id} --ids ${anchor.id}`);
    assert.match(game.lastChat(), /same page/);
    assert.equal(game.fxState().effects[anchor.id].layers[0].target, null);
  });

  test('only beam-like layers can be aimed', () => {
    const { game, anchor } = withBeam('explode-fire');
    game.command(`!pagefx target nearest --ids ${anchor.id}`);
    assert.match(game.lastChat(), /Only beam-like effects/);
    assert.equal(game.fxState().effects[anchor.id].layers[0].target, null);
  });

  test('the effect card shows the aim and its buttons', () => {
    const { game, anchor } = withBeam();
    const goblin = token(game, { name: 'Goblin', left: 1400, top: 350 });
    game.command(`!pagefx target token ${goblin.id} --ids ${anchor.id} --edit`);
    const card = game.lastChat();
    assert.match(card, /aimed at Goblin, or random direction when it is not on the page/);
    assert.match(
      card,
      /!pagefx target \?\{Aim at\|The token itself,token\|Anywhere in its Aura 1,area\} &#64;\{target\|Token to aim at\|token_id\}/
    );
    assert.match(card, /!pagefx target \?\{Aim at\|The nearest player token,nearest/);
  });

  test('the API aims layers and makes aimed effects', () => {
    const { game, anchor } = withBeam();
    const api = game.sandbox.PageFX;
    const goblin = token(game, { name: 'Goblin', left: 1400, top: 350 });
    assert.equal(api.setTarget(anchor, { token: goblin }), true);
    assert.deepEqual(plain(api.getEffect(anchor).layers[0].target), {
      type: 'token',
      id: goblin.id,
    });
    api.setTarget(anchor.id, 'nearest');
    assert.deepEqual(plain(api.getEffect(anchor).layers[0].target), { type: 'nearest' });
    api.setTarget(anchor.id, null);
    assert.equal(api.getEffect(anchor).layers[0].target, null);
    const other = token(game, { name: 'Wand', left: 350, top: 350 });
    const made = api.create(other, { fx: ['beam-acid', 'burn-fire'], target: { area: goblin.id } });
    assert.equal(made.ok, true);
    const layers = api.getEffect(other).layers;
    assert.deepEqual(plain(layers[0].target), { type: 'area', id: goblin.id });
    assert.equal(layers[1].target, null);
  });

  test('targets survive a restart and bad stored targets are dropped', () => {
    const { game, anchor } = withBeam();
    game.command(`!pagefx target trigger --ids ${anchor.id}`);
    const saved = JSON.parse(JSON.stringify(game.fxState()));
    saved.effects[anchor.id].layers.push({
      fx: null,
      interval: [100, 100],
      target: { type: 'token' },
    });
    const again = createSandbox({ state: { PageFX: saved } });
    again.add('graphic', { ...anchor.attrs });
    again.ready();
    const layers = again.fxState().effects[anchor.id].layers;
    assert.deepEqual(plain(layers[0].target), { type: 'trigger' });
    assert.equal(layers[1].target, null);
  });
});

describe('reticle anchor tokens (2.1)', () => {
  const RETICLE =
    /^https:\/\/files\.d20\.io\/images\/509890357\/8bWK9HRpUkGuiKsUnfMWNg\/thumb\.webp$/;

  test('create with nothing selected makes a reticle token on the GM layer', () => {
    const game = createSandbox();
    game.ready();
    game.command('!pagefx create Storm');
    const tokens = game.ofType('graphic');
    assert.equal(tokens.length, 1);
    const [anchor] = tokens;
    assert.match(anchor.get('imgsrc'), RETICLE);
    assert.equal(anchor.get('layer'), 'gmlayer');
    assert.equal(anchor.get('name'), 'Storm');
    assert.match(game.lastChat(), /Effect: Storm/);
  });

  test('icon gives an effect token the reticle, from a card button', () => {
    const { game, anchor } = withBeam();
    game.command(`!pagefx edit --ids ${anchor.id}`);
    assert.match(game.lastChat(), new RegExp(`!pagefx icon --ids ${anchor.id}`));
    game.command(`!pagefx icon --ids ${anchor.id}`);
    assert.match(anchor.get('imgsrc'), RETICLE);
  });
});
