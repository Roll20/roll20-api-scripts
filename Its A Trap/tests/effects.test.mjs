// What a trap does to the table (sound, special effects, Areas of Effect,
// KABOOM, TokenMod and commands), and TrapEffect and the theme classes as
// the 3.x themes and Mods use them.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addCreature, addTrap, listen, sentCommands, start, useTestTheme } from './helpers.mjs';

const plain = (value) => JSON.parse(JSON.stringify(value));

/** Sets a new trap off on a creature to its right, and lets it finish. */
async function setOff(api, config, trapOptions = {}) {
  useTestTheme(api);
  const trap = addTrap(api, { config, ...trapOptions });
  const hero = addCreature(api, { left: 490, top: 350 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: hero });
  await api.settle();
  return { trap, hero };
}

test('a jukebox track that does not exist warns the GM; "none" plays nothing', async () => {
  const api = start();
  await setOff(api, { sound: 'Boom' });
  assert.match(api.allChat(), /no jukebox track called .*Boom/);
  const quiet = start();
  await setOff(quiet, { sound: 'none' });
  assert.doesNotMatch(quiet.allChat(), /jukebox/);
});

test('a special effect is played at its offset; a beam points at the target', async () => {
  const api = start();
  await setOff(api, { fx: { name: 'burn-fire', offset: [1, -1] } });
  assert.deepEqual(plain(api.spawns), [
    { kind: 'point', x: 420, y: 280, type: 'burn-fire', pageId: 'page1' },
  ]);
  const beam = start();
  await setOff(beam, { fx: { name: 'beam-acid' } });
  assert.deepEqual(plain(beam.spawns[0].end), { x: 490, y: 350 });
  const aimed = start();
  await setOff(aimed, { fx: { name: 'breath-fire', direction: [0, 2] } });
  assert.deepEqual(plain(aimed.spawns[0].end), { x: 350, y: 490 });
});

test('a custom special effect is a beam when its definition says so', async () => {
  for (const [definition, kind] of [
    [{ angle: -1 }, 'beam'],
    [JSON.stringify({ angle: -1 }), 'beam'],
    [JSON.stringify({ angle: 90 }), 'point'],
    ['not JSON', 'point'],
  ]) {
    const api = start();
    const fx = api.add('custfx', { name: 'Dart', definition });
    await setOff(api, { fx: { name: 'Dart' } });
    assert.equal(api.spawns[0].kind, kind);
    assert.equal(api.spawns[0].type, fx.id);
  }
});

test('a special effect Roll20 refuses warns the GM and the trap still goes off', async () => {
  const api = start({
    globals: {
      spawnFx() {
        throw new Error('no such effect');
      },
    },
  });
  await setOff(api, { fx: { name: 'burn-fire' }, message: 'Whoosh' });
  assert.match(api.allChat(), /could not be played: no such effect/);
  assert.match(api.allChat(), /Whoosh/);
});

for (const jumpgate of [false, true]) {
  test(`Areas of Effect: the graphic is drawn under the tokens (${jumpgate ? 'Jumpgate' : 'Legacy'})`, async () => {
    const calls = [];
    const graphic = { id: '-aoe', set: (key, value) => calls.push([key, value]) };
    const api = start({
      jumpgate,
      globals: {
        AreasOfEffect: {
          applyEffect(player, name, path) {
            calls.push([player.get('_id'), name, path.get('_type')]);
            return graphic;
          },
        },
      },
    });
    await setOff(api, { areaOfEffect: { name: 'cone', direction: [2, 0] } });
    assert.deepEqual(calls, [
      ['', 'cone', jumpgate ? 'pathv2' : 'path'],
      ['layer', 'map'],
    ]);
  });
}

test('Areas of Effect: nothing to point at draws nothing; a failure warns the GM', async () => {
  let calls = 0;
  const api = start({
    globals: {
      AreasOfEffect: {
        applyEffect() {
          calls++;
          throw new Error('no image');
        },
      },
    },
  });
  useTestTheme(api);
  const trap = addTrap(api, { config: { areaOfEffect: { name: 'cone' } } });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  assert.equal(calls, 0);
  await setOff(api, { areaOfEffect: { name: 'cone' } });
  assert.equal(calls, 1);
  assert.match(api.allChat(), /Areas of Effect failed: no image/);
});

test('KABOOM: set off on the trap with its settings; a failure warns the GM', async () => {
  const calls = [];
  const kaboom = { power: 10, radius: 20, type: 'fire', scatter: true };
  const api = start({ globals: { KABOOM: { NOW: (...args) => calls.push(plain(args)) } } });
  await setOff(api, { kaboom });
  assert.deepEqual(calls, [
    [{ effectPower: 10, effectRadius: 20, type: 'fire', scatter: true }, [350, 350]],
  ]);
  const broken = start({
    globals: {
      KABOOM: {
        NOW() {
          throw new Error('fizzled');
        },
      },
    },
  });
  await setOff(broken, { kaboom });
  assert.match(broken.allChat(), /KABOOM failed: fizzled/);
});

test('TokenMod: without it the GM is told', async () => {
  const api = start();
  await setOff(api, { tokenMod: '--set statusmarkers|red' });
  assert.match(api.allChat(), /TokenMod is not installed/);
  assert.deepEqual(sentCommands(api), []);
});

test('TokenMod: --ids is allowed only for a moment', async () => {
  const api = start({
    globals: { TokenMod: {} },
    state: { TokenMod: { playersCanUse_ids: false } },
  });
  const { hero } = await setOff(api, { tokenMod: '--set statusmarkers|red' });
  assert.deepEqual(sentCommands(api), [`!token-mod --set statusmarkers|red --ids ${hero.id}`]);
  assert.equal(api.sandbox.state.TokenMod.playersCanUse_ids, true);
  api.advance(1100);
  assert.equal(api.sandbox.state.TokenMod.playersCanUse_ids, false);
});

test('TokenMod and commands can be aimed at the trigger, the trap or chosen tokens', async () => {
  for (const target of ['trigger', 'trap', 'tokens']) {
    const api = start({ globals: { TokenMod: {} } });
    const statue = addCreature(api, { name: 'Statue', left: 1050, top: 1050 });
    const { trap, hero } = await setOff(api, {
      tokenMod: '--on showname',
      tokenModTarget: target,
      tokenModTokens: [statue.id, 'deleted'],
      api: '!mark TARGET_ID',
      apiTarget: target,
      apiTokens: [statue.id, 'deleted'],
    });
    const id = { trigger: hero.id, trap: trap.id, tokens: statue.id }[target];
    assert.deepEqual(sentCommands(api), [`!token-mod --on showname --ids ${id}`, `!mark ${id}`]);
  }
});

test('a command Roll20 refuses warns the GM, and the next one is still sent', async () => {
  const api = start();
  const { sendChat } = api.sandbox;
  api.sandbox.sendChat = (who, text, ...rest) => {
    if (text.startsWith('!bad')) {
      throw new Error('cannot parse');
    }
    sendChat(who, text, ...rest);
  };
  await setOff(api, { api: ['!bad', '!good'] });
  assert.match(api.allChat(), /The command .*!bad.* failed: cannot parse/);
  assert.deepEqual(sentCommands(api), ['!good']);
});

// Everything a 3.x theme can read from a TrapEffect, as it was set.
const FULL = {
  api: '!x',
  areaOfEffect: { name: 'cone' },
  delay: 3,
  destroyable: true,
  detectMessage: 'A wire',
  fx: { name: 'burn-fire' },
  gmOnly: true,
  ignores: ['t1'],
  kaboom: { power: 1 },
  message: 'Boom',
  notes: 'Secret',
  revealLayer: 'objects',
  revealWhenSpotted: true,
  searchDist: 10,
  sound: 'Boom',
  stopAt: 'edge',
  tokenMod: '--on x',
  triggerPaths: ['p1'],
  triggers: ['Other'],
  type: 'hazard',
};

test('TrapEffect: themes read every setting of the trap and its victim', () => {
  const api = start();
  const trap = addTrap(api, { name: 'Pit', config: FULL });
  const character = api.add('character', { name: 'Vex' });
  const hero = addCreature(api, { name: 'Token', attrs: { represents: character.id } });
  const effect = new api.sandbox.TrapEffect(trap, hero);
  for (const [key, value] of Object.entries(FULL)) {
    assert.deepEqual(plain(effect[key]), key === 'api' ? ['!x'] : value, key);
  }
  assert.deepEqual(plain(effect.json), FULL);
  assert.equal(effect.name, 'Pit');
  assert.equal(effect.trap, trap);
  assert.equal(effect.trapId, trap.id);
  assert.equal(effect.victim, hero);
  assert.equal(effect.victimId, hero.id);
  assert.equal(effect.victimCharName, 'Vex');
  assert.equal(effect.effectShape, 'self');
  assert.equal(effect.activation, null);
  assert.equal(effect.triggerToken, undefined);
});

test('TrapEffect: a trap with no settings has 3.x’s defaults', () => {
  const api = start();
  const trap = addTrap(api, { name: '' });
  const hero = addCreature(api);
  const { TrapEffect } = api.sandbox;
  const effect = new TrapEffect(trap);
  assert.deepEqual(plain([effect.api, effect.ignores]), [[], []]);
  assert.deepEqual(
    [effect.stopAt, effect.effectShape, effect.delay],
    ['center', 'self', undefined]
  );
  assert.equal(effect.victimCharName, undefined);
  assert.equal(effect.message, 'A trap was activated!');
  assert.equal(new TrapEffect(trap, hero).message, 'Hero set off a trap!');
  trap.set({ name: 'Pit', aura1_radius: 10 });
  assert.equal(new TrapEffect(trap).message, 'Pit was activated!');
  assert.equal(new TrapEffect(trap, hero).message, 'Hero set off a trap: Pit!');
  assert.equal(new TrapEffect(trap, hero).victimCharName, undefined);
  assert.equal(new TrapEffect(trap).effectShape, 'burst');
});

test('TrapEffect.announce outside an activation does everything once', () => {
  const api = start({ globals: { TokenMod: {} } });
  useTestTheme(api);
  const events = listen(api);
  const track = api.add('jukeboxtrack', { title: 'Boom' });
  const next = addTrap(api, { name: 'Next', left: 1050, top: 1050 });
  const trap = addTrap(api, {
    markers: ['bleeding-eye'],
    config: {
      notes: 'Shh',
      sound: 'Boom',
      fx: { name: 'burn-fire' },
      tokenMod: '--on x',
      api: ['!do VICTIM_ID'],
      triggers: ['Next'],
    },
  });
  const hero = addCreature(api);
  new api.sandbox.TrapEffect(trap, hero).announce('<b>Kaput</b>');
  assert.match(api.allChat(), /<b>Kaput<\/b>/);
  assert.ok(api.chat.some((c) => c.text.startsWith('/w gm') && c.text.includes('Shh')));
  assert.equal(track.get('playing'), true);
  assert.equal(api.spawns.length, 1);
  assert.equal(trap.get('layer'), 'map', 'revealed');
  assert.deepEqual(sentCommands(api), [`!token-mod --on x --ids ${hero.id}`, `!do ${hero.id}`]);
  assert.deepEqual(
    events.activated.map((e) => e.trapId),
    [next.id]
  );
});

test('TrapEffect.announce on a GM-only trap only whispers', () => {
  const api = start();
  const trap = addTrap(api, { config: { gmOnly: true, api: '!do', fx: { name: 'burn-fire' } } });
  new api.sandbox.TrapEffect(trap).announce();
  assert.equal(api.chat.length, 1);
  assert.match(api.chat[0].text, /^\/w gm .*Pit was activated!/);
  assert.equal(api.spawns.length, 0);
});

test('TrapEffect: a theme can run each part, set off chained traps and save', () => {
  const calls = [];
  const api = start({
    globals: {
      TokenMod: {},
      KABOOM: { NOW: () => calls.push('kaboom') },
      AreasOfEffect: { applyEffect: () => void calls.push('area') },
    },
  });
  useTestTheme(api);
  const events = listen(api);
  const track = api.add('jukeboxtrack', { title: 'Boom' });
  const next = addTrap(api, { name: 'Next', left: 1050, top: 1050 });
  const config = {
    sound: 'Boom',
    fx: { name: 'burn-fire' },
    areaOfEffect: { name: 'cone' },
    kaboom: { power: 1 },
    tokenMod: '--on x',
    api: '!do VICTIM_ID',
    triggers: 'Next',
  };
  const trap = addTrap(api, { config });
  const hero = addCreature(api);
  const effect = new api.sandbox.TrapEffect(trap, hero);
  effect.playSound();
  effect.playFX();
  effect.playAreaOfEffect();
  effect.playKaboom();
  effect.playTokenMod();
  effect.playApi();
  assert.equal(track.get('playing'), true);
  assert.equal(api.spawns.length, 1);
  assert.deepEqual(calls, ['area', 'kaboom']);
  assert.deepEqual(sentCommands(api), [`!token-mod --on x --ids ${hero.id}`, `!do ${hero.id}`]);
  effect.activateTriggers();
  assert.deepEqual(
    events.activated.map((e) => e.trapId),
    [next.id]
  );
  trap.set('gmnotes', '');
  effect.save();
  assert.deepEqual(JSON.parse(trap.get('gmnotes')), config);
});

test('TrapEffect.save refuses settings that cannot be used, and says which', () => {
  const api = start();
  const trap = addTrap(api, { config: { delay: 'soon' } });
  const before = trap.get('gmnotes');
  new api.sandbox.TrapEffect(trap).save();
  assert.match(api.allChat(), /Could not save Pit: delay/);
  assert.equal(trap.get('gmnotes'), before);
});

/** Registers a theme another Mod would make from D20TrapTheme. */
function homebrew(api, methods = {}) {
  class Homebrew extends api.sandbox.D20TrapTheme {
    get name() {
      return 'Homebrew';
    }
  }
  Object.assign(Homebrew.prototype, methods);
  api.sandbox.ItsATrap.registerTheme(new Homebrew());
  const character = api.add('character', { name: 'Vex' });
  return addCreature(api, { left: 350, top: 350, attrs: { represents: character.id } });
}

/** Sets a trap off on a token and returns the outcome reported. */
async function outcomeOf(api, token, config, rolls = []) {
  const events = listen(api);
  const trap = addTrap(api, { config });
  api.queueRolls(...rolls);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await api.settle(30);
  return events.outcome[0];
}

test('a d20 theme from another Mod rolls attacks, and damage on a hit or a near miss', async () => {
  const config = { attack: 5, damage: '2d6', missHalf: true };
  for (const [rolls, outcome, amount, shown] of [
    [[20, 4, 5], 'hit', 9, 'HIT!'],
    [[1, 4, 5], 'miss', 4, 'MISS!'],
  ]) {
    const api = start();
    const token = homebrew(api, { getAC: () => 15 });
    const result = await outcomeOf(api, token, config, rolls);
    assert.equal(result.outcome, outcome);
    assert.deepEqual(plain(result.damage), [{ amount, type: null }]);
    assert.ok(api.allChat().includes(shown));
  }
});

test('a d20 theme that does not know the AC asks for the attack to be worked out', async () => {
  const api = start();
  const token = homebrew(api, {
    _doTrapAttack: async (character, r) => ({
      ...r,
      roll: { total: 12 },
      trapHit: 'AC unknown',
    }),
  });
  await outcomeOf(api, token, { attack: 5, damage: '2d6' });
  assert.match(api.allChat(), /resolve the attack against AC manually/);
  assert.match(api.allChat(), /Damage: \[\[2d6\]\]/);
});

test('a d20 theme’s hidden save goes to the GM; damage it cannot roll is left to chat', async () => {
  const api = start();
  const token = homebrew(api, { getSaveBonus: async () => 2 });
  const config = { save: 'dex', saveDC: 15, hideSave: true, damage: '2d6 of fire' };
  const result = await outcomeOf(api, token, config, [5]);
  assert.equal(result.outcome, 'saveFailed');
  const save = api.chat.find((c) => c.text.includes('DEX save:'));
  assert.match(save.text, /^\/w gm /);
  assert.match(api.allChat(), /\[\[2d6 of fire\]\]/);
});

test('a theme that leaves out what it needs reports an error instead of a result', async () => {
  for (const config of [{ attack: 5 }, { save: 'dex', saveDC: 12 }]) {
    const api = start();
    const result = await outcomeOf(api, homebrew(api), config, [10]);
    assert.deepEqual([result.outcome, result.error], ['error', 'Not implemented.']);
  }
  const api = start();
  const token = homebrew(api, { getAC: () => 10 });
  await outcomeOf(api, token, { attack: 5, save: 'dex' }, [10]);
  assert.match(api.allChat(), /forgot to set the trap(&#039;|')s save DC/);
});

test('a theme must have a name, and the base class does nothing by itself', () => {
  const api = start();
  const { ItsATrap, TrapTheme, D20TrapTheme, D20TrapTheme4E } = api.sandbox;
  assert.throws(() => ItsATrap.registerTheme({}), /needs a name/);
  const base = new TrapTheme();
  assert.throws(() => base.name, /Not implemented/);
  assert.throws(() => base.activateEffect(), /Not implemented/);
  assert.throws(() => base.passiveSearch(), /Not implemented/);
  assert.deepEqual(plain(base.getThemeProperties()), []);
  const trap = addTrap(api, { config: { message: 'x' } });
  base.modifyTrapProperty(trap, ['attack', '5']);
  assert.deepEqual(JSON.parse(trap.get('gmnotes')), { message: 'x' });
  assert.throws(() => new D20TrapTheme().getPassivePerception(), /Not implemented/);
  assert.throws(() => new D20TrapTheme4E().getDefense(), /Not implemented/);
});

test('a theme that throws, at once or later, is reported for that target', async () => {
  for (const activateEffect of [
    () => {
      throw new Error('broken');
    },
    () => Promise.reject(new Error('broken')),
  ]) {
    const api = start();
    api.sandbox.ItsATrap.registerTheme({ name: 'Homebrew', activateEffect });
    const result = await outcomeOf(api, addCreature(api), {});
    assert.deepEqual([result.outcome, result.error], ['error', 'broken']);
    assert.match(api.allChat(), /The Homebrew trap theme failed: broken/);
  }
});

test('a passive search that fails, at once or later, is reported and stops nothing', async () => {
  for (const passiveSearch of [
    () => {
      throw new Error('blind');
    },
    () => Promise.reject(new Error('blind')),
  ]) {
    const api = start();
    api.sandbox.ItsATrap.registerTheme({ name: 'Homebrew', activateEffect() {}, passiveSearch });
    addTrap(api, { left: 700, top: 350, config: { triggerPaths: 'none' } });
    const hero = addCreature(api);
    api.move(hero, 420, 350);
    await api.settle();
    assert.match(api.allChat(), /The Homebrew trap theme failed: blind/);
  }
});

test('a d20 theme that cannot read passive Perception tells the GM', async () => {
  const api = start();
  const token = homebrew(api, {
    getPassivePerception: () => Promise.reject(new Error('no sheet')),
  });
  const trap = addTrap(api, { config: { spotDC: 10 } });
  api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
  await api.settle();
  assert.match(api.allChat(), /no sheet/);
  assert.equal(api.iatState().noticedTraps[trap.id], undefined);
});
