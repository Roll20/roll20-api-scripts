// Tests of upkeep: sweeping up old blood, damaged saved data, One-Click
// options that make no sense, and what other Mods are told.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import en from '../src/locales/locale/en-US.js';
import { escapeHtml } from '../src/utils.js';
import { addCharacter, addToken, fakeDeathTracker, start } from './helpers.mjs';

const image = (n) => `https://files.d20.io/images/${n}/aBc-D_e9/thumb.png`;

/**
 * Adds a graphic left by version 0.8: blood by its GM notes alone.
 *
 * @param {object} api Sandbox.
 * @param {number} left Where, from the left edge.
 * @param {object} [attrs] More attributes.
 * @returns {object} Graphic.
 */
const oldBlood = (api, left, attrs = {}) =>
  api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'map',
    left,
    top: 350,
    width: 70,
    height: 70,
    gmnotes: 'blood',
    ...attrs,
  });

test('clear selected with --sweep takes old blood near the token and nothing else', () => {
  const api = start();
  const token = addToken(api);
  const near = oldBlood(api, 380);
  const far = oldBlood(api, 1400);
  const elsewhere = oldBlood(api, 380, { _pageid: 'page2' });
  const art = oldBlood(api, 380, { gmnotes: 'a map' });
  api.setHp(token, 5);
  assert.ok(api.blood().length > 0);

  // Without --sweep, only blood the Mod remembers.
  api.command('!blood clear selected', [token]);
  api.advance(5000);
  assert.equal(api.blood().length, 0);
  assert.ok(api.objects.has(near.id));

  api.chat.length = 0;
  api.command('!blood clear selected --sweep', [token]);
  api.advance(5000);
  assert.ok(!api.objects.has(near.id));
  assert.ok([far, elsewhere, art].every((g) => api.objects.has(g.id)));
  assert.ok(api.lastChat().includes(en.messages.cleared.replace('{count}', '1')));
});

test('the API clears nothing for a token that has gone', () => {
  const api = start();
  assert.equal(api.sandbox.BloodAndHonor.clear({ tokenId: 'gone' }), 0);
  assert.equal(api.sandbox.BloodAndHonor.clear({ tokenId: 'gone', sweep: true }), 0);
});

test('a page takes back its blood record when only some of it is taken away', () => {
  const api = start();
  const one = addToken(api);
  const two = addToken(api, { left: 1400 });
  api.setHp(one, 5);
  api.setHp(two, 5);
  const all = api.blood().length;
  api.command('!blood clear selected', [one]);
  api.advance(5000);
  const left = api.blood();
  assert.ok(left.length > 0 && left.length < all);
  assert.ok(
    left.every((g) => g.get('left') > 1000),
    'only the other token keeps its blood'
  );
  assert.equal(api.sandbox.BloodAndHonor.count('page1'), left.length);
});

test('front on a page with no blood says nothing was moved', () => {
  const api = start();
  api.command('!blood front');
  assert.ok(api.lastChat().includes(en.messages.front.replace('{count}', '0')));
});

test('images past the most allowed are refused', () => {
  const api = start();
  for (let n = 1; n <= 20; n += 1) {
    api.command(`!blood image add spatter ${image(n)}`);
  }
  assert.equal(api.bhState().images.extra.spatter.length, 20);
  api.chat.length = 0;
  api.command(`!blood image add spatter ${image(21)}`);
  assert.equal(api.bhState().images.extra.spatter.length, 20);
  assert.ok(api.lastChat().includes(escapeHtml(en.errors.imagesFull.replace('{max}', '20'))));
});

test('One-Click levels and amounts that make no sense are ignored', () => {
  const good = { levels: '40:light', amountLight: '1 2 60 70 80' };
  const ok = start({ globalconfig: { bloodandhonor: good } }).bhState();
  assert.deepEqual(JSON.parse(JSON.stringify(ok.levels)), [{ percent: 40, amount: 'light' }]);
  assert.equal(ok.amounts.light.size, 60);

  const plain = JSON.stringify([start().bhState().levels, start().bhState().amounts]);
  for (const options of [
    { levels: ',' },
    { levels: '50:light,40:light,30:light,20:light,10:light,5:light' },
    { levels: '50:gory' },
    { levels: '50:light,50:heavy' },
    { amountLight: '1 2 60' },
    { amountHeavy: '3 1 60 70 80' },
  ]) {
    const s = start({ globalconfig: { bloodandhonor: options } }).bhState();
    assert.equal(JSON.stringify([s.levels, s.amounts]), plain, JSON.stringify(options));
  }
});

test('One-Click options that cannot be read leave the settings alone', () => {
  const plain = JSON.stringify(start().bhState().settings);
  for (const globalconfig of [null, 'x', { bloodandhonor: 'x' }, { other: { pageCap: 99 } }]) {
    const s = start({ globalconfig }).bhState();
    assert.equal(JSON.stringify(s.settings), plain, JSON.stringify(globalconfig));
  }
});

test('saved rules that are damaged are dropped, and good ones kept', () => {
  const rules = {
    a: 'broken',
    b: null,
    c: { bleed: 'maybe', colour: 'plaid' },
    d: { bleed: false, colour: 'plaid' },
    e: { colour: 'green' },
  };
  const api = start({ state: { BloodAndHonor: { schemaVersion: 1, rules } } });
  assert.deepEqual(JSON.parse(JSON.stringify(api.bhState().rules)), {
    d: { bleed: false },
    e: { colour: 'green' },
  });
});

test('saved data wiped during a game is made again', () => {
  const api = start();
  const token = addToken(api);
  for (const wiped of [undefined, 'broken', { schemaVersion: 99 }]) {
    api.sandbox.state.BloodAndHonor = wiped;
    api.command('!blood config pageCap 99');
    assert.equal(api.bhState().settings.pageCap, 99);
  }
  api.setHp(token, 5);
  assert.ok(api.blood().length > 0);
});

test('a second ready event does not start the Mod twice', () => {
  const api = start();
  api.ready();
  api.command('!blood undo');
  assert.equal(api.chat.length, 1, 'one answer');
});

test('ordinary chat is not a command', () => {
  const api = start();
  api.say('!blood');
  assert.equal(api.chat.length, 0);
  api.command('!blood');
  assert.equal(api.chat.length, 1);
});

test('spare copies of a handout are removed, keeping one', () => {
  const api = start();
  const [help] = api.ofType('handout').filter((h) => h.get('name').endsWith('Help'));
  api.add('handout', { name: help.get('name'), notes: 'old copy' });
  api.command('!blood journal rebuild');
  const copies = api.ofType('handout').filter((h) => h.get('name') === help.get('name'));
  assert.equal(copies.length, 1);
  assert.equal(copies[0].id, help.id);
});

test("the levels card says when DeathTracker's Bloodied is the first level", () => {
  const { mod } = fakeDeathTracker();
  const api = start({
    globals: { DeathTracker: mod },
    state: { DeathTracker: { settings: { hpBar: 1, bloodiedPercent: 60 } } },
  });
  const text = escapeHtml(en.notes.followBloodied.replace('{percent}', '60'));
  api.command('!blood level');
  assert.ok(!api.lastChat().includes(text));
  api.command('!blood config followBloodied on');
  api.command('!blood level');
  assert.ok(api.lastChat().includes(text));
});

test('the status card names the other Mods in use, and not one that only half loaded', () => {
  const api = start({ globals: { AlterBars: {}, TokenMod: 'broken', SmartAoE: undefined } });
  api.command('!blood status');
  assert.ok(api.lastChat().includes('AlterBars'));
  assert.ok(!api.lastChat().includes('TokenMod'));
});

test('with watching off, changes other Mods make are left alone', () => {
  const run = (watch) => {
    const api = start();
    const hero = addCharacter(api);
    const hp = api.add('attribute', { name: 'hp', _characterid: hero.id, current: 20, max: 20 });
    const token = addToken(api, { represents: hero.id, bar1_link: hp.id });
    const goblin = addToken(api, { left: 1400 });
    api.command(`!blood config watch ${watch}`);
    api.command('!alter --target|x');
    api.quietSet(goblin, { bar1_value: 5 });
    api.advance(5000);
    api.editAttr(hp, 5);
    return [goblin, token].map((tok) =>
      api.blood().some((g) => Math.abs(g.get('left') - tok.get('left')) < 300)
    );
  };
  assert.deepEqual(run('on'), [true, true]);
  assert.deepEqual(run('off'), [false, false]);
});

test('an attribute change that is not a change of hit points leaves no blood', () => {
  const api = start();
  const hero = addCharacter(api);
  const hp = api.add('attribute', { name: 'hp', _characterid: hero.id, current: 20, max: 20 });
  addToken(api, { represents: hero.id, bar1_link: hp.id });
  for (const value of [20, 'twenty', '', '20']) {
    api.editAttr(hp, value);
  }
  assert.equal(api.blood().length, 0);
});

test('a token leaves no trail when it is well, or when it has not gone anywhere', () => {
  const api = start();
  const token = addToken(api);
  api.move(token, 1400, 350);
  assert.equal(api.blood().length, 0, 'unhurt');
  api.quietSet(token, { bar1_value: 5 });
  api.edit(token, { left: 1400, top: 351, lastmove: '1400,351' });
  assert.equal(api.bloodOf('trail').length, 0, 'in the same place');
  api.move(token, 2100, 351);
  assert.ok(api.bloodOf('trail').length > 0, 'hurt and moving');
});

test('the API lays nothing for a card or a drawing', () => {
  const api = start();
  const card = addToken(api, { _subtype: 'card', bar1_value: 5 });
  const { spatter, pool, trail, check } = api.sandbox.BloodAndHonor;
  assert.equal(spatter(card.id), null);
  assert.equal(pool(card), null);
  assert.equal(trail(card).length, 0);
  assert.equal(check(card, 20).length, 0);
  api.setHp(card, 1);
  assert.equal(api.blood().length, 0);
  assert.ok(api.logs.some((l) => l.includes('spatter() needs a token')));
});
