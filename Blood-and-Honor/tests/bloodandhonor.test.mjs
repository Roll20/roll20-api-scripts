import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addCharacter,
  addToken,
  fakeDeathTracker,
  fakeObservedMod,
  KEY_LEAK,
  start,
} from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const RED = 'https://files.d20.io/images/';
const size = (g) => g.get('width');
const near = (a, b, within) => Math.abs(a - b) <= within;
// Objects made inside the sandbox belong to another realm, so they are
// compared as plain data.
const same = (actual, expected, message) =>
  assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected, message);

// --- Start-up ---------------------------------------------------------------

test('loads, publishes the BloodAndHonor object and builds the handouts', () => {
  const api = start();
  const bh = api.sandbox.BloodAndHonor;
  for (const fn of ['spatter', 'pool', 'trail', 'check', 'clear', 'count', 'isEnabled']) {
    assert.equal(typeof bh[fn], 'function', fn);
  }
  assert.match(bh.version, /^\d+\.\d+\.\d+/);
  const names = api.ofType('handout').map((h) => h.get('name'));
  same(names.sort(), ['Blood and Honor - Command Deck', 'Blood and Honor - Help']);
  assert.equal(api.bhState().schemaVersion, 1);
});

// --- Works on install (0.8 defects 2 and 15) ---------------------------------

test('a hit at half health lays a spatter with a default image, with no set-up', () => {
  const api = start();
  const token = addToken(api);
  api.setHp(token, 10);
  const [blood] = api.blood();
  assert.ok(blood, 'a spatter was made');
  assert.equal(api.blood().length, 1);
  assert.equal(blood.get('layer'), 'map');
  assert.equal(blood.get('name'), 'Blood');
  assert.equal(blood.get('gmnotes'), 'BloodAndHonor:spatter');
  assert.equal(blood.get('tint_color'), 'transparent');
  assert.match(blood.get('imgsrc'), /^https:\/\/files\.d20\.io\/images\/\d+\/[\w-]+\/thumb\.png$/);
  assert.equal(blood.get('controlledby'), '');
  // In front of everything made before it.
  assert.equal(api.zorder(api.objects.get('page1')).at(-1), blood.id);
  assert.equal(api.sandbox.BloodAndHonor.count('page1'), 1);
});

// --- Blood levels -----------------------------------------------------------

test('no blood above the first level; the edge of a level counts', () => {
  const api = start();
  const token = addToken(api);
  api.setHp(token, 11);
  assert.equal(api.blood().length, 0, '55% does not bleed');
  api.setHp(token, 10);
  assert.equal(api.blood().length, 1, '50% bleeds');
});

test('each default level uses its own chance and count', () => {
  // Light: 50% of hits, one spatter.
  let api = start();
  let token = addToken(api);
  api.fixChance(51);
  api.setHp(token, 10);
  assert.equal(api.blood().length, 0, 'light: a roll of 51 gives none');
  api.fixChance(50);
  api.setHp(token, 9);
  assert.equal(api.blood().length, 1, 'light: a roll of 50 gives one');

  // Moderate: 75% of hits, one or two.
  api = start();
  token = addToken(api);
  api.fixChance(76);
  api.setHp(token, 6);
  assert.equal(api.blood().length, 0, 'moderate: a roll of 76 gives none');
  api.fixChance(75);
  api.setHp(token, 5);
  assert.ok([1, 2].includes(api.blood().length), 'moderate: one or two');

  // Heavy: every hit, two or three.
  api = start();
  token = addToken(api);
  api.fixChance(100);
  api.setHp(token, 2);
  assert.ok([2, 3].includes(api.blood().length), 'heavy: two or three, whatever the roll');
});

test('levels can be changed, switched off, added and removed', () => {
  const api = start();
  const token = addToken(api);
  api.command('!blood level 1 80 heavy');
  same(api.bhState().levels[0], { percent: 80, amount: 'heavy' });
  api.setHp(token, 16);
  assert.ok(api.blood().length >= 2, 'heavy at 80%');

  // A level switched off: no blood inside it.
  api.command('!blood clear page');
  api.command('!blood level 2 30 off');
  api.setHp(token, 5);
  assert.equal(api.blood().length, 0, 'the 30% level is off');
  api.setHp(token, 2);
  assert.ok(api.blood().length >= 2, 'the 10% level still bleeds');

  api.command('!blood level add 5 light');
  api.command('!blood level add 20 moderate');
  same(
    api.bhState().levels.map((l) => l.percent),
    [80, 30, 20, 10, 5]
  );
  api.command('!blood level add 15 light');
  assert.match(api.lastChat(), /no more than 5 levels/);
  api.command('!blood level 3 30 light');
  assert.match(api.lastChat(), /already a level at 30/);
  api.command('!blood level remove 2');
  assert.equal(api.bhState().levels.length, 4);
  api.command('!blood level 1 0 heavy');
  assert.match(api.lastChat(), /percentage from 1 to 100/);
  api.command('!blood level reset');
  same(
    api.bhState().levels.map((l) => `${l.percent}:${l.amount}`),
    ['50:light', '30:moderate', '10:heavy']
  );
});

test('one level alone works, and the last level cannot be removed', () => {
  const api = start();
  api.command('!blood level remove 3');
  api.command('!blood level remove 2');
  api.command('!blood level remove 1');
  assert.match(api.lastChat(), /last level cannot be removed/);
  assert.equal(api.bhState().levels.length, 1);
  const token = addToken(api);
  api.setHp(token, 1);
  assert.equal(api.blood().length, 1, 'light is the only level, so 5% is light');
});

// --- 0.8 defect 3: a bigger hit makes a bigger spatter -----------------------

test('a bigger hit makes a bigger spatter', () => {
  const api = start();
  const small = addToken(api, { bar1_value: 2 });
  const big = addToken(api, { left: 700 });
  api.setHp(small, 1);
  const smallSize = Math.max(...api.blood().map(size));
  api.command('!blood clear page');
  api.setHp(big, 1);
  const bigSize = Math.max(...api.blood().map(size));
  assert.ok(bigSize > smallSize, `${bigSize} > ${smallSize}`);
  // A light hit for half the hit points is half the token's width.
  api.command('!blood clear page');
  const half = addToken(api, { left: 1050 });
  api.setHp(half, 10);
  assert.equal(size(api.blood()[0]), 35);
});

// --- 0.8 defects 4 and 5: pools ---------------------------------------------

test('a pool is laid once for each fall', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 5 });
  api.setHp(token, 0);
  assert.equal(api.bloodOf('pool').length, 1);
  assert.equal(size(api.bloodOf('pool')[0]), 175, '2.5 token widths');
  api.setHp(token, -3);
  api.edit(token, { bar1_max: 25 });
  api.setHp(token, 0);
  assert.equal(api.bloodOf('pool').length, 1, 'more damage or healing to 0 lays no second pool');
  api.setHp(token, 5);
  api.setHp(token, 0);
  assert.equal(api.bloodOf('pool').length, 2, 'falling again lays another');
});

test('an empty bar, text in a bar, or no maximum never bleeds', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 5 });
  api.setHp(token, '');
  api.setHp(token, 'dead');
  assert.equal(api.blood().length, 0, 'empty and text are not 0');
  const noMax = addToken(api, { bar1_max: '', left: 700 });
  api.setHp(noMax, 0);
  const zeroMax = addToken(api, { bar1_max: 0, left: 1050 });
  api.setHp(zeroMax, 0);
  assert.equal(api.blood().length, 0, 'no maximum means not tracked');
});

test('healing lays no blood', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 2 });
  api.setHp(token, 8);
  assert.equal(api.blood().length, 0);
});

// --- 0.8 defects 1 and 7: the bar and the layer -----------------------------

test('the chosen bar is used for spatters, pools and trails alike', () => {
  const api = start();
  api.command('!blood config hpBar 3');
  const token = addToken(api, { bar3_value: 20, bar3_max: 20 });
  api.setHp(token, 1, 1);
  assert.equal(api.blood().length, 0, 'bar 1 is not read');
  api.setHp(token, 2, 3);
  assert.ok(api.bloodOf('spatter').length >= 2);
  api.move(token, 700, 350);
  assert.ok(api.bloodOf('trail').length >= 1);
  api.setHp(token, 0, 3);
  assert.equal(api.bloodOf('pool').length, 1);
});

test('tokens on the GM or Map layer do not bleed', () => {
  const api = start();
  const hidden = addToken(api, { layer: 'gmlayer', bar1_value: 2 });
  api.setHp(hidden, 1);
  api.move(hidden, 700, 350);
  api.setHp(hidden, 0);
  assert.equal(api.blood().length, 0);
});

// --- 0.8 defects 6 and 8: trails ---------------------------------------------

test('a trail follows the path moved, waypoints included', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 2 });
  // Down five cells, then right five cells.
  api.move(token, 700, 700, [[350, 700]]);
  const drops = api.bloodOf('trail');
  assert.equal(drops.length, 6, 'trailMax drops');
  for (const d of drops) {
    assert.equal(size(d), 35, 'half the token width');
    const onFirstLeg = near(d.get('left'), 350, 10) && d.get('top') > 350 && d.get('top') <= 710;
    const onSecondLeg = near(d.get('top'), 700, 10) && d.get('left') >= 340;
    assert.ok(onFirstLeg || onSecondLeg, `drop at ${d.get('left')},${d.get('top')} is on the path`);
  }
  assert.ok(
    drops.some((d) => near(d.get('top'), 700, 10) && d.get('left') > 380),
    'a drop lies on the second leg'
  );
});

test('each token has its own trail cooldown', () => {
  const api = start();
  const a = addToken(api, { bar1_value: 2 });
  const b = addToken(api, { bar1_value: 2, top: 700 });
  api.move(a, 490, 350);
  const afterA = api.bloodOf('trail').length;
  assert.ok(afterA > 0);
  api.move(b, 490, 700);
  const afterB = api.bloodOf('trail').length;
  assert.ok(afterB > afterA, 'another token trails at once');
  api.move(a, 630, 350);
  assert.equal(api.bloodOf('trail').length, afterB, 'the same token waits two seconds');
  api.advance(2000);
  api.move(a, 770, 350);
  assert.ok(api.bloodOf('trail').length > afterB);
});

test('arrow-key steps add up to the trail spacing', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 6 });
  api.move(token, 420, 350);
  assert.equal(api.bloodOf('trail').length, 0, 'one cell is under the two-cell spacing');
  api.move(token, 490, 350);
  assert.equal(api.bloodOf('trail').length, 1, 'the second cell reaches it');
  assert.ok(near(api.bloodOf('trail')[0].get('left'), 490, 10));
});

test('the trail roll uses the level, and a token at 0 leaves no trail', () => {
  const api = start();
  const light = addToken(api, { bar1_value: 10 });
  api.fixChance(26);
  api.move(light, 700, 350);
  assert.equal(api.bloodOf('trail').length, 0, 'light: 25% of moves');
  api.advance(2000);
  api.fixChance(25);
  api.move(light, 1050, 350);
  assert.ok(api.bloodOf('trail').length > 0);

  const down = addToken(api, { bar1_value: 0, top: 700 });
  api.fixChance(1);
  api.move(down, 700, 700);
  assert.equal(
    api.bloodOf('trail').filter((d) => d.get('top') > 600).length,
    0,
    'a token at 0 leaves no trail'
  );
});

test('a move made by a Mod (lastmove unchanged) trails from where the token was', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 2, lastmove: '70,70' });
  api.edit(token, { left: 700 });
  const drops = api.bloodOf('trail');
  assert.ok(drops.length > 0);
  assert.ok(drops.every((d) => near(d.get('top'), 350, 10) && d.get('left') > 340));
});

// --- 0.8 defect 9: sizes ------------------------------------------------------

test('blood sizes follow the token, and trail spacing follows the grid', () => {
  const api = start();
  const large = addToken(api, { width: 140, height: 140 });
  api.setHp(large, 10);
  assert.equal(size(api.blood()[0]), 70, 'a Large token leaves blood twice the size');
  api.setHp(large, 0);
  assert.equal(size(api.bloodOf('pool')[0]), 350);

  // Half-size grid: two cells are 70 px, so a 140 px move gives two drops.
  const fine = start();
  fine.objects.get('page1').attrs.snapping_increment = 0.5;
  fine.command('!blood level 1 50 moderate');
  const token = addToken(fine, { bar1_value: 10 });
  fine.move(token, 490, 350);
  assert.equal(fine.bloodOf('trail').length, 2);
});

test('blood stays inside the page', () => {
  const api = start();
  const corner = addToken(api, { left: 35, top: 35, width: 280, height: 280, bar1_value: 5 });
  api.setHp(corner, 0);
  const pool = api.bloodOf('pool')[0];
  assert.equal(size(pool), 700);
  assert.equal(pool.get('left'), 350);
  assert.equal(pool.get('top'), 350);
});

// --- 0.8 defects 10 and 11: clearing ------------------------------------------

test('clearing deletes the blood, on the page asked for only', () => {
  const api = start();
  const a = addToken(api, { bar1_value: 2 });
  const b = addToken(api, { bar1_value: 2, _pageid: 'page2' });
  api.setHp(a, 1);
  api.setHp(b, 1);
  const onOne = api.blood('page1').length;
  const onTwo = api.blood('page2').length;
  assert.ok(onOne > 0 && onTwo > 0);
  api.command('!blood clear');
  assert.equal(api.blood('page1').length, 0, 'the graphics are gone, not moved');
  assert.equal(api.blood('page2').length, onTwo);
  assert.match(api.lastChat(), new RegExp(`Blood removed: ${onOne}\\.`));
  api.command('!blood clear all');
  assert.equal(api.blood().length, 0);
  same(api.bhState().decals, {});
});

test('only !blood is a command, and players cannot clear unless allowed', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 2 });
  api.setHp(token, 1);
  const n = api.blood().length;
  api.command('!clearblood');
  api.command('!bloodbath clear');
  api.command('say !blood clear');
  assert.equal(api.blood().length, n);
  api.command('!blood clear', [], 'p1');
  assert.equal(api.blood().length, n, 'a player cannot clear by default');
  assert.match(api.lastChat(), /Only the GM/);
  api.command('!blood config playersClear on');
  api.command('!blood clear all', [], 'p1');
  assert.equal(api.blood().length, n, 'a player can never clear every page');
  api.command('!blood off', [], 'p1');
  assert.equal(api.bhState().settings.enabled, true);
  api.command('!blood clear', [], 'p1');
  assert.equal(api.blood().length, 0, 'a player may clear their page when allowed');
});

test("a GM's own graphic is left alone; --sweep removes 0.8's blood and lost records", () => {
  const api = start();
  const legacy = api.add('graphic', { _pageid: 'page1', layer: 'map', gmnotes: 'blood' });
  const prop = api.add('graphic', {
    _pageid: 'page1',
    layer: 'map',
    gmnotes: 'bloodstained altar',
  });
  const token = addToken(api, { bar1_value: 2 });
  api.setHp(token, 1);
  // A record lost to a state reset.
  const lost = api.blood()[0];
  api.bhState().decals.page1 = api.bhState().decals.page1.filter((d) => d.id !== lost.id);
  api.command('!blood clear page');
  assert.ok(api.objects.has(legacy.id), "0.8's blood stays without --sweep");
  assert.ok(api.objects.has(lost.id), 'unrecorded blood stays without --sweep');
  api.command('!blood clear page --sweep');
  assert.ok(!api.objects.has(legacy.id));
  assert.ok(!api.objects.has(lost.id));
  assert.ok(api.objects.has(prop.id), 'a graphic that only mentions blood is not blood');
});

test('clear selected removes only the blood near the selected tokens', () => {
  const api = start();
  const a = addToken(api, { bar1_value: 2 });
  const b = addToken(api, { bar1_value: 2, left: 1400, top: 1050 });
  api.setHp(a, 1);
  api.setHp(b, 1);
  const total = api.blood().length;
  api.command('!blood clear selected', [a]);
  const left = api.blood();
  assert.ok(left.length > 0 && left.length < total);
  assert.ok(left.every((g) => g.get('left') > 1000));
  api.command('!blood clear selected');
  assert.match(api.lastChat(), /Select one or more tokens/);
});

test('undo removes the blood from the last hit or move only', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 10 });
  api.setHp(token, 9);
  api.setHp(token, 2);
  const before = api.blood().length;
  api.command('!blood undo');
  assert.equal(api.blood().length, 1, 'only the first hit is left');
  assert.ok(before > 1);
  api.command('!blood undo');
  assert.match(api.lastChat(), /nothing to undo/);
  assert.equal(api.blood().length, 1);
});

test('blood is removed in batches, never hundreds at once', () => {
  const api = start();
  const token = addToken(api);
  for (let i = 0; i < 60; i += 1) {
    api.sandbox.BloodAndHonor.spatter(token);
  }
  assert.equal(api.blood().length, 60);
  api.command('!blood clear page');
  assert.match(api.lastChat(), /Blood removed: 60\./);
  assert.equal(api.sandbox.BloodAndHonor.count('page1'), 0, 'the record is cleared at once');
  assert.equal(api.blood().length, 35, 'the first 25 go at once');
  api.advance(200);
  assert.equal(api.blood().length, 10);
  api.advance(200);
  assert.equal(api.blood().length, 0);
});

test('blood deleted by hand is forgotten, and a deleted page takes its record', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 10 });
  api.setHp(token, 9);
  api.blood()[0].remove();
  assert.equal(api.sandbox.BloodAndHonor.count('page1'), 0);
  api.setHp(token, 8);
  assert.equal(api.sandbox.BloodAndHonor.count('page1'), 1);
  api.command('!blood page off');
  api.objects.get('page1').remove();
  same(api.bhState().decals, {});
  same(api.bhState().pages, {});
});

// --- Cap and lifetime -------------------------------------------------------

test('over the cap, the oldest trail drops go first, then spatters, then pools', () => {
  const api = start();
  api.command('!blood config pageCap 10');
  const token = addToken(api);
  const bh = api.sandbox.BloodAndHonor;
  for (let i = 0; i < 3; i += 1) {
    bh.pool(token);
  }
  for (let i = 0; i < 4; i += 1) {
    bh.spatter(token);
  }
  bh.trail(token, [
    { x: 350, y: 350 },
    { x: 770, y: 350 },
  ]);
  assert.equal(api.bloodOf('trail').length, 3);
  assert.equal(api.blood().length, 10);
  const firstDrop = api.bloodOf('trail')[0];
  bh.spatter(token);
  assert.equal(api.blood().length, 10);
  assert.ok(!api.objects.has(firstDrop.id), 'the oldest trail drop went');
  bh.spatter(token);
  bh.spatter(token);
  assert.equal(api.bloodOf('trail').length, 0);
  const firstSpatter = api.bloodOf('spatter')[0];
  bh.pool(token);
  assert.ok(!api.objects.has(firstSpatter.id), 'then the oldest spatter');
  assert.equal(api.bloodOf('pool').length, 4);
  // Lowering the cap trims at once.
  api.command('!blood config pageCap 500');
  for (let i = 0; i < 10; i += 1) {
    bh.spatter(token);
  }
  assert.equal(api.blood().length, 20);
  api.command('!blood config pageCap 12');
  assert.equal(api.blood().length, 12);
  api.command('!blood config pageCap 5');
  assert.match(api.lastChat(), /not a valid value/);
});

test('a lifetime removes old blood; off keeps it', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 10 });
  api.setHp(token, 9);
  api.advance(10 * 60000);
  assert.equal(api.blood().length, 1, 'kept with no lifetime');
  api.command('!blood config lifetime 5');
  assert.equal(api.blood().length, 0, 'setting a lifetime removes blood already older');
  api.setHp(token, 8);
  api.advance(4 * 60000);
  assert.equal(api.blood().length, 1);
  api.advance(2 * 60000);
  assert.equal(api.blood().length, 0);
  api.command('!blood config lifetime off');
  assert.equal(api.bhState().settings.lifetime, 0);
});

// --- Draw order -------------------------------------------------------------

test('blood hidden behind the map image is brought back to the front', () => {
  const api = start();
  const page = api.objects.get('page1');
  const token = addToken(api, { bar1_value: 2 });
  api.setHp(token, 1);
  const blood = api.blood().map((g) => g.id);
  // A client opens the page: the map image joins the draw order, in front.
  const map = api.add('graphic', { _id: 'mapimage', _pageid: 'page1', layer: 'map' });
  api.setZorder(page, [...api.zorder(page), 'an-id-that-no-longer-exists']);
  assert.ok(api.zorder(page).indexOf(map.id) > api.zorder(page).indexOf(blood[0]), 'hidden');
  api.advance(1000);
  const order = api.zorder(page);
  for (const id of blood) {
    assert.ok(order.indexOf(id) > order.indexOf(map.id), 'blood is in front of the map image');
  }
  // Tokens in front of the blood do not trigger it.
  const before = api.zorder(page).join();
  api.setZorder(page, [...api.zorder(page), 'another-unknown-id']);
  api.advance(1000);
  assert.equal(
    api
      .zorder(page)
      .filter((id) => id !== 'another-unknown-id')
      .join(),
    before
  );
});

test('a map image with no place in the draw order is put behind the blood', () => {
  const api = start();
  const page = api.objects.get('page1');
  // A page nobody has opened: the map image exists but is not in the order.
  const map = api.add('graphic', { _pageid: 'page1', layer: 'map', name: 'Map', imgsrc: 'x' });
  const prop = api.add('graphic', { _pageid: 'page1', layer: 'map', name: 'Rug', imgsrc: 'y' });
  api.setZorder(
    page,
    api.zorder(page).filter((id) => id !== map.id)
  );
  const token = addToken(api);
  api.setHp(token, 0);
  const [pool] = api.bloodOf('pool');
  const order = api.zorder(page);
  assert.ok(order.includes(map.id), 'the map image now has a place');
  assert.ok(order.indexOf(map.id) < order.indexOf(pool.id), 'and it is behind the blood');
  assert.ok(order.indexOf(prop.id) > order.indexOf(map.id), 'a graphic that had a place keeps it');
});

test('every spatter, pool and trail drop is turned to a random angle', () => {
  const api = start();
  const token = addToken(api);
  const bh = api.sandbox.BloodAndHonor;
  for (let i = 0; i < 30; i++) {
    bh.spatter(token.id);
    bh.pool(token.id);
  }
  bh.trail(token.id, [
    { x: 105, y: 105 },
    { x: 805, y: 105 },
  ]);
  for (const kind of ['spatter', 'pool', 'trail']) {
    const angles = api.bloodOf(kind).map((g) => g.get('rotation'));
    assert.ok(angles.length > 0, `${kind}: some blood was laid`);
    assert.ok(
      angles.every((a) => Number.isInteger(a) && a >= 0 && a < 360),
      `${kind}: every angle is a whole number of degrees from 0 to 359`
    );
  }
  const spatterAngles = new Set(api.bloodOf('spatter').map((g) => g.get('rotation')));
  const poolAngles = new Set(api.bloodOf('pool').map((g) => g.get('rotation')));
  assert.ok(spatterAngles.size > 10, 'the spatters do not share an angle');
  assert.ok(poolAngles.size > 10, 'nor do the pools');
});

test('!blood front brings all blood on the page forward', () => {
  const api = start();
  const page = api.objects.get('page1');
  const token = addToken(api, { bar1_value: 10 });
  api.setHp(token, 9);
  const blood = api.blood()[0];
  api.sandbox.toBack(blood);
  assert.equal(api.zorder(page)[0], blood.id);
  api.command('!blood front');
  assert.equal(api.zorder(page).at(-1), blood.id);
  assert.match(api.lastChat(), /brought to the front: 1/);
});

// --- Colour (0.8 defect 12) ---------------------------------------------------

test('red uses the red set untinted; other colours tint the dark-grey set', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 10 });
  api.setHp(token, 9);
  const red = api.blood()[0];
  assert.equal(red.get('tint_color'), 'transparent');
  assert.match(red.get('imgsrc'), /images\/5095315\d\d\//, 'an image from the red set');

  api.command('!blood set colour green', [token]);
  api.setHp(token, 8);
  const green = api.blood()[1];
  assert.equal(green.get('tint_color'), '#3dc321', 'tint = 2 x #3a7d2c - 55');
  assert.match(green.get('imgsrc'), /images\/5095360\d\d\//, 'an image from the grey set');

  api.command('!blood set colour #102030', [token]);
  api.setHp(token, 7);
  assert.equal(api.blood()[2].get('tint_color'), '#000929', 'clamped at 0');

  api.command('!blood set colour default', [token]);
  api.command('!blood config colour black');
  api.setHp(token, 6);
  assert.equal(api.blood()[3].get('tint_color'), '#010101');

  api.command('!blood set colour mauve', [token]);
  assert.match(api.lastChat(), /mauve is not a colour/);
});

test("0.8's GM-notes words still work, with the true colours", () => {
  const api = start();
  const never = addToken(api, { bar1_value: 2, gmnotes: '%3Cp%3Enoblood%3C/p%3E' });
  api.setHp(never, 0);
  assert.equal(api.blood().length, 0);
  // Old-style escapes (%E9 alone is not valid for decodeURIComponent) and a
  // stray "<" with no ">" still give the words.
  const legacy = addToken(api, {
    bar1_value: 2,
    left: 1000,
    gmnotes: 'caf%E9 %u00E9 1 %3C 2 %3Cb%3Enoblood%3C/b%3E',
  });
  api.setHp(legacy, 0);
  assert.equal(api.blood().length, 0);
  const purple = addToken(api, { bar1_value: 10, left: 700, gmnotes: 'bloodcolor_purple' });
  api.setHp(purple, 9);
  assert.equal(api.blood()[0].get('tint_color'), '#9d21eb');
  // A stored rule comes first.
  api.command('!blood set colour blue', [purple]);
  api.setHp(purple, 8);
  assert.equal(api.blood()[1].get('tint_color'), '#1f67ff');
});

// --- Rules and who bleeds ---------------------------------------------------

test('a rule is kept for the character, so every copy follows it', () => {
  const api = start();
  const troll = addCharacter(api, { name: 'Troll' });
  const one = addToken(api, { represents: troll.id, bar1_value: 10 });
  const two = addToken(api, { represents: troll.id, bar1_value: 10, left: 700 });
  api.command('!blood set bleed off', [one]);
  assert.match(api.lastChat(), /Troll will never bleed/);
  api.setHp(two, 1);
  assert.equal(api.blood().length, 0);
  api.command('!blood set clear', [two]);
  api.setHp(one, 1);
  assert.ok(api.blood().length > 0);
  // A token with no character keeps its own rule, which goes when it is deleted.
  const loose = addToken(api, { bar1_value: 10, left: 1050 });
  api.command('!blood set bleed off', [loose]);
  assert.ok(api.bhState().rules[loose.id]);
  loose.remove();
  assert.equal(api.bhState().rules[loose.id], undefined);
});

test('who bleeds: everyone, players only, NPCs only, or chosen tokens', () => {
  const api = start();
  const hero = addCharacter(api, { controlledby: 'p1' });
  const pc = addToken(api, { represents: hero.id, bar1_value: 10 });
  const npc = addToken(api, { bar1_value: 10, left: 700 });
  const gmOwned = addToken(api, { bar1_value: 10, left: 1050, controlledby: 'gm1' });
  const count = () => api.blood().length;

  api.command('!blood config bleeders players');
  api.setHp(npc, 9);
  api.setHp(gmOwned, 9);
  assert.equal(count(), 0, 'NPCs and GM-controlled tokens are not players');
  api.setHp(pc, 9);
  assert.equal(count(), 1);

  api.command('!blood config bleeders npcs');
  api.setHp(pc, 8);
  assert.equal(count(), 1);
  api.setHp(npc, 8);
  assert.equal(count(), 2);

  api.command('!blood config bleeders selected');
  api.setHp(pc, 7);
  api.setHp(npc, 7);
  assert.equal(count(), 2);
  api.command('!blood set bleed on', [npc]);
  api.setHp(npc, 6);
  assert.equal(count(), 3);

  api.command('!blood config bleeders everyone');
  assert.match(api.lastChat(), /not a valid value/);
});

test('blood can be switched off for the game or for one page', () => {
  const api = start();
  const a = addToken(api, { bar1_value: 10 });
  const b = addToken(api, { bar1_value: 10, _pageid: 'page2' });
  api.command('!blood page off');
  api.setHp(a, 9);
  api.setHp(b, 9);
  assert.equal(api.blood('page1').length, 0);
  assert.equal(api.blood('page2').length, 1);
  assert.equal(api.sandbox.BloodAndHonor.isEnabled('page1'), false);
  assert.equal(api.sandbox.BloodAndHonor.isEnabled('page2'), true);
  api.command('!blood page on');
  api.command('!blood off');
  api.setHp(a, 8);
  api.move(a, 700, 350);
  assert.equal(api.blood('page1').length, 0);
  assert.equal(api.sandbox.BloodAndHonor.isEnabled(), false);
  api.command('!blood on');
  api.setHp(a, 7);
  assert.equal(api.blood('page1').length, 1);
});

test('switches for spatter, trail and pool', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 10 });
  api.command('!blood config spatter off');
  api.command('!blood config trail off');
  api.command('!blood config pool off');
  api.setHp(token, 2);
  api.move(token, 700, 350);
  api.setHp(token, 0);
  assert.equal(api.blood().length, 0);
});

// --- Amounts ----------------------------------------------------------------

test('amounts are settings: whole or one field, and out-of-range values are refused', () => {
  const api = start();
  api.command('!blood amount light 2 2 200 100 0');
  same(api.bhState().amounts.light, { min: 2, max: 2, size: 200, hit: 100, move: 0 });
  const token = addToken(api, { bar1_value: 20 });
  api.fixChance(100);
  api.setHp(token, 10);
  assert.equal(api.blood().length, 2);
  assert.equal(size(api.blood()[0]), 140, '200% of the token width, for half its hit points');
  api.move(token, 700, 350);
  assert.equal(api.bloodOf('trail').length, 0, 'a 0% move chance never trails');

  api.command('!blood amount heavy size 250');
  assert.equal(api.bhState().amounts.heavy.size, 250);
  for (const bad of [
    'heavy 0 3 150 100 100',
    'heavy 3 2 150 100 100',
    'heavy 2 6 150 100 100',
    'heavy 2 3 301 100 100',
    'heavy 2 3 150 101 100',
    'heavy 2 3 150 100 -1',
    'heavy 2 3 150 100',
    'heavy size 1.5',
    'heavy hit lots',
  ]) {
    api.command(`!blood amount ${bad}`);
    assert.match(api.lastChat(), /Not changed/, bad);
  }
  same(api.bhState().amounts.heavy, { min: 2, max: 3, size: 250, hit: 100, move: 100 });
  api.command('!blood amount massive 1 1 50 50 50');
  assert.match(api.lastChat(), /not an amount/);
  api.command('!blood amount reset');
  same(api.bhState().amounts.light, { min: 1, max: 1, size: 50, hit: 50, move: 25 });
});

// --- Images -----------------------------------------------------------------

const MINE = 'https://files.d20.io/images/123456/aBc-D_e9/';

test('each of the nine images can be replaced, restored and switched off', () => {
  const api = start();
  // Every spatter slot but one is switched off, so the replacement is the one used.
  for (const n of [2, 3, 4, 5, 6]) {
    api.command(`!blood image set spatter${n} off`);
  }
  api.command(`!blood image set spatter1 ${MINE}med.png?1700000000`);
  assert.equal(api.bhState().images.spatter1, `${MINE}thumb.png?1700000000`, 'kept as thumb');
  const token = addToken(api, { bar1_value: 10 });
  api.setHp(token, 9);
  assert.equal(api.blood()[0].get('imgsrc'), `${MINE}thumb.png?1700000000`);
  assert.equal(api.blood()[0].get('tint_color'), 'transparent');

  // A GM's image takes the blood colour as its tint.
  api.command('!blood config colour green');
  api.setHp(token, 8);
  assert.equal(api.blood()[1].get('tint_color'), '#3a7d2c');
  api.command('!blood config colour red');

  api.command('!blood image set spatter1 default');
  assert.equal(api.bhState().images.spatter1, undefined);
  api.setHp(token, 7);
  assert.ok(api.blood()[2].get('imgsrc').startsWith(RED));
  assert.ok(!api.blood()[2].get('imgsrc').startsWith(MINE));

  // From the selected graphic.
  const art = api.add('graphic', {
    _pageid: 'page1',
    layer: 'map',
    imgsrc: `${MINE}max.jpg?5`,
  });
  api.command('!blood image set pool2', [art]);
  assert.equal(api.bhState().images.pool2, `${MINE}thumb.jpg?5`);
  api.command('!blood image set pool2');
  assert.match(api.lastChat(), /Select one graphic/);
  api.command('!blood image set pool9 off');
  assert.match(api.lastChat(), /not an image slot/);
});

test('images that Mods cannot place are refused', () => {
  const api = start();
  for (const bad of [
    'https://files.d20.io/marketplace/12345/abcDEF/med.png',
    'https://example.com/images/1/abc/thumb.png',
    'http://files.d20.io/images/1/abc/thumb.png',
    'https://files.d20.io/images/1/abc/huge.png',
    'not-an-address',
  ]) {
    api.command(`!blood image set spatter1 ${bad}`);
    assert.match(api.lastChat(), /cannot be used/, bad);
    api.command(`!blood image add spatter ${bad}`);
    assert.match(api.lastChat(), /cannot be used/, bad);
  }
  assert.equal(api.bhState().images.spatter1, undefined);
  // The old s3 form of a library address is accepted.
  api.command(
    '!blood image set spatter1 https://s3.amazonaws.com/files.d20.io/images/77/xYz/original.png'
  );
  assert.equal(api.bhState().images.spatter1, 'https://files.d20.io/images/77/xYz/thumb.png');
});

test('with every image off there is no blood and one warning; further images fill in', () => {
  const api = start();
  for (const n of [1, 2, 3, 4, 5, 6]) {
    api.command(`!blood image set spatter${n} off`);
  }
  const token = addToken(api, { bar1_value: 10 });
  api.chat.length = 0;
  api.setHp(token, 9);
  api.setHp(token, 8);
  assert.equal(api.blood().length, 0);
  assert.equal(api.chat.length, 1, 'one warning, not one per hit');
  assert.match(api.lastChat(), /no images to use/);

  api.command(`!blood image add spatter ${MINE}thumb.png`);
  api.command(`!blood image add spatter ${MINE}max.png?99`);
  assert.match(api.lastChat(), /already in the list/);
  api.setHp(token, 7);
  assert.equal(api.blood()[0].get('imgsrc'), `${MINE}thumb.png`);
  // Pools still use their defaults.
  api.setHp(token, 0);
  assert.equal(api.bloodOf('pool').length, 1);

  api.command('!blood image remove spatter 1');
  same(api.bhState().images.extra.spatter, []);
  api.command('!blood image remove spatter 1');
  assert.match(api.lastChat(), /no image 1/);
  api.command('!blood image reset');
  same(api.bhState().images, { extra: { spatter: [], pool: [] } });
});

// --- Other Mods (0.8 defect 13) ------------------------------------------------

test('hit points and moves changed by TokenMod or SmartAoE are seen', () => {
  const tokenMod = fakeObservedMod();
  const smartAoe = fakeObservedMod();
  const api = start({ globals: { TokenMod: tokenMod.mod, SmartAoE: smartAoe.mod } });
  const token = addToken(api, { bar1_value: 20 });
  tokenMod.change(api, token, { bar1_value: 10 });
  assert.equal(api.bloodOf('spatter').length, 1);
  smartAoe.change(api, token, { bar1_value: 0 });
  assert.equal(api.bloodOf('pool').length, 1);
  const mover = addToken(api, { bar1_value: 2, top: 700 });
  tokenMod.change(api, mover, { left: 700 });
  assert.ok(api.bloodOf('trail').length > 0);
});

test('a bar changed by a Mod that says nothing is found after its command', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 20 });
  const elsewhere = addToken(api, { bar1_value: 20, _pageid: 'page2' });
  // AlterBars: the command arrives, the dice roll, then the bar is set.
  api.command('!alter --target|x --bar|1 --amount|-10');
  api.quietSet(token, { bar1_value: 10 });
  api.quietSet(elsewhere, { bar1_value: 10 });
  assert.equal(api.blood().length, 0);
  api.advance(400);
  assert.equal(api.blood('page1').length, 1);
  api.advance(5000);
  assert.equal(api.blood('page1').length, 1, 'found once');
  assert.equal(api.blood('page2').length, 0, 'only pages someone is on are watched');

  // The GM's own page is watched too, when it is not the players' page.
  api.objects.get('gm1').attrs._lastpage = 'page2';
  api.command('!alter once more');
  api.quietSet(elsewhere, { bar1_value: 8 });
  api.advance(400);
  assert.equal(api.blood('page2').length, 1);
  api.objects.get('gm1').attrs._lastpage = 'page1';

  // Switched off, nothing is looked for.
  api.command('!blood config watch off');
  api.command('!alter again');
  api.quietSet(token, { bar1_value: 5 });
  api.advance(5000);
  assert.equal(api.blood('page1').length, 1);
});

test('a linked attribute changed on the sheet bleeds the tokens that show it', () => {
  const api = start();
  const hero = addCharacter(api);
  const hp = api.add('attribute', { _characterid: hero.id, name: 'hp', current: 20, max: 20 });
  const token = addToken(api, { represents: hero.id, bar1_link: hp.id, bar1_max: '' });
  // The page is not loaded, so the bar has not caught up: the attribute is the truth.
  api.editAttr(hp, 10);
  assert.equal(api.blood().length, 1, 'the maximum comes from the linked attribute');
  api.editAttr(hp, 12);
  assert.equal(api.blood().length, 1, 'healing');
  const other = api.add('attribute', { _characterid: hero.id, name: 'gold', current: 50, max: '' });
  api.editAttr(other, 1);
  assert.equal(api.blood().length, 1, 'another attribute is not hit points');
});

test('one change reported by two routes bleeds once', () => {
  const api = start();
  const hero = addCharacter(api);
  const hp = api.add('attribute', { _characterid: hero.id, name: 'hp', current: 20, max: 20 });
  const token = addToken(api, { represents: hero.id, bar1_link: hp.id });
  // A person edits the token's bar: Roll20 raises both events.
  api.setHp(token, 10);
  api.editAttr(hp, 10);
  api.command('!anything');
  api.advance(5000);
  assert.equal(api.blood().length, 1);
});

test('DeathTracker: the bar and the Bloodied threshold can be followed', () => {
  const dt = fakeDeathTracker();
  const api = start({
    globals: { DeathTracker: dt.mod, HealthColors: {} },
    state: {
      DeathTracker: { settings: { hpBar: 2, bloodiedPercent: 75 } },
      HealthColors: { auraBar: 'bar3' },
    },
  });
  const token = addToken(api, { bar2_value: 20, bar2_max: 20 });
  api.setHp(token, 10, 2);
  assert.equal(api.blood().length, 1, "auto reads DeathTracker's bar");
  api.command('!blood status');
  assert.match(api.lastChat(), /Bar 2 \(from DeathTracker\)/);

  api.command('!blood clear');
  const other = addToken(api, { bar2_value: 20, bar2_max: 20, left: 700 });
  api.setHp(other, 15, 2);
  assert.equal(api.blood().length, 0, '75% is above the first level');
  api.command('!blood config followBloodied on');
  api.setHp(other, 14, 2);
  assert.equal(api.blood().length, 1, "the first level now starts at DeathTracker's 75%");
});

test('HealthColors: its bar is followed when DeathTracker is not installed', () => {
  const api = start({
    globals: { HealthColors: { update: () => {} } },
    state: { HealthColors: { auraBar: 'bar3' } },
  });
  const token = addToken(api, { bar3_value: 20, bar3_max: 20 });
  api.setHp(token, 10, 3);
  assert.equal(api.blood().length, 1);
  api.command('!blood status');
  assert.match(api.lastChat(), /Bar 3 \(from HealthColors\)/);
  // A setting of the GM's own wins.
  api.command('!blood config hpBar 1');
  api.setHp(token, 5, 3);
  assert.equal(api.blood().length, 1);
});

test('DeathTracker: with pool on dead, the pool waits for the dead status', () => {
  const dt = fakeDeathTracker();
  const api = start({
    globals: { DeathTracker: dt.mod },
    state: { DeathTracker: { settings: { hpBar: 1, bloodiedPercent: 50 } } },
  });
  api.command('!blood config poolOn dead');
  const pc = addToken(api, { bar1_value: 5 });
  api.setHp(pc, 0);
  assert.equal(api.bloodOf('pool').length, 0, 'at 0 the PC is only dying');
  dt.emit({ token: pc, status: 'dying', previous: 'bloodied', isPc: true });
  assert.equal(api.bloodOf('pool').length, 0);
  // DeathTracker may have moved the dead token off the token layer already.
  api.quietSet(pc, { layer: 'gmlayer' });
  dt.emit({ token: pc, status: 'dead', previous: 'dying', isPc: true });
  assert.equal(api.bloodOf('pool').length, 1);
  assert.ok(near(api.bloodOf('pool')[0].get('left'), 350, 1));
  dt.emit({ token: pc, status: 'dead', previous: 'dead', isPc: true });
  assert.equal(api.bloodOf('pool').length, 1);

  // With pool at 0, the listener is ignored, so there is never a second pool.
  api.command('!blood config poolOn zero');
  const npc = addToken(api, { bar1_value: 5, left: 700 });
  api.setHp(npc, 0);
  dt.emit({ token: npc, status: 'dead', previous: 'bloodied', isPc: false });
  assert.equal(api.bloodOf('pool').length, 2);
});

test('pool on dead falls back to 0 hit points when DeathTracker is not installed', () => {
  const api = start();
  api.command('!blood config poolOn dead');
  const token = addToken(api, { bar1_value: 5 });
  api.setHp(token, 0);
  assert.equal(api.bloodOf('pool').length, 1);
});

// --- Public API ---------------------------------------------------------------

test('the public functions lay and clear blood', () => {
  const api = start();
  const bh = api.sandbox.BloodAndHonor;
  const token = addToken(api);
  const spatter = bh.spatter(token.id, { size: 200, colour: 'blue' });
  assert.equal(size(spatter), 140);
  assert.equal(spatter.get('tint_color'), '#1f67ff');
  const pool = bh.pool(token);
  assert.equal(pool.get('gmnotes'), 'BloodAndHonor:pool');
  const drops = bh.trail(token, [
    { x: 70, y: 70 },
    { x: 70, y: 490 },
  ]);
  assert.equal(drops.length, 3);
  assert.equal(bh.count('page1'), 5);
  assert.equal(bh.clear({ tokenId: token.id }), 2, 'the spatter and the pool are near the token');
  assert.equal(bh.clear({ pageId: 'page1' }), 3);
  assert.equal(bh.count('page1'), 0);

  // check(): for a Mod that changed the bar itself.
  api.quietSet(token, { bar1_value: 10 });
  assert.equal(bh.check(token, 20).length, 1);
  assert.equal(bh.check(token, 20).length, 0, 'the same change is not judged twice');
  api.quietSet(token, { bar1_value: 0 });
  assert.equal(bh.check(token).length, 1, 'with no previous value, the one last seen is used');
  assert.equal(bh.clear({ all: true }), 2);
});

test('the public functions never throw on bad arguments', () => {
  const api = start();
  const bh = api.sandbox.BloodAndHonor;
  const card = api.add('graphic', { _subtype: 'card', _pageid: 'page1' });
  assert.equal(bh.spatter(), null);
  assert.equal(bh.spatter('no-such-id'), null);
  assert.equal(bh.spatter(card), null);
  assert.equal(bh.pool({}), null);
  same(bh.trail(null, 'nonsense'), []);
  same(bh.check(42), []);
  assert.equal(bh.clear(), 0);
  assert.equal(bh.clear({}), 0);
  assert.equal(bh.clear({ pageId: 'no-such-page' }), 0);
  assert.equal(bh.clear({ tokenId: 'no-such-token' }), 0);
  assert.equal(bh.count(), 0);
  assert.equal(bh.count({}), 0);
  assert.equal(bh.isEnabled('no-such-page'), true);
  const token = addToken(api);
  assert.ok(bh.spatter(token, { size: 'huge', colour: 'plaid' }), 'bad options fall back');
  same(bh.trail(token, [{ x: 'a', y: 1 }]), []);
  assert.equal(api.blood().length, 1);
  const complaints = api.logs.filter((l) => /needs a token/.test(l));
  assert.ok(complaints.length >= 1 && complaints.length <= 4, 'logged once for each function');
});

test('one bad token does not stop the sandbox', () => {
  const api = start();
  const broken = addToken(api, { bar1_value: 10 });
  broken.get = () => {
    throw new Error('boom');
  };
  assert.doesNotThrow(() => api.edit(broken, { bar1_value: 5 }));
  assert.ok(api.logs.some((l) => /change:graphic failed/.test(l)));
  const fine = addToken(api, { bar1_value: 10, left: 700 });
  api.setHp(fine, 9);
  assert.equal(api.blood().length, 1);
});

// --- Laying blood by hand -----------------------------------------------------

test('spatter, pool and trail can be laid by hand at the selected tokens', () => {
  const api = start();
  api.command('!blood off');
  const token = addToken(api, { lastmove: '350,70' });
  api.command('!blood spatter heavy', [token]);
  assert.equal(size(api.bloodOf('spatter')[0]), 105);
  api.command('!blood pool', [token]);
  assert.equal(api.bloodOf('pool').length, 1);
  api.command('!blood trail', [token]);
  assert.equal(api.bloodOf('trail').length, 2, 'four cells at two-cell spacing');
  api.command(`!blood pool --ids ${token.id}`);
  assert.equal(api.bloodOf('pool').length, 2);
  api.command('!blood spatter');
  assert.match(api.lastChat(), /Select one or more tokens/);
  api.command('!blood spatter enormous', [token]);
  assert.match(api.lastChat(), /not an amount/);
});

// --- Settings -----------------------------------------------------------------

test('settings are checked, and reset keeps the language', () => {
  const api = start();
  api.command('!blood config trailSpacing 4');
  api.command('!blood config trailmax 3');
  api.command('!blood config colour #0F0');
  const s = api.bhState().settings;
  assert.equal(s.trailSpacing, 4);
  assert.equal(s.trailMax, 3);
  assert.equal(s.colour, '#00ff00');
  for (const bad of [
    'trailSpacing 0',
    'trailSpacing 2.5',
    'trailMax 21',
    'pageCap 9',
    'pageCap 501',
    'lifetime 1441',
    'hpBar 4',
    'poolOn never',
    'colour plaid',
    'enabled maybe',
  ]) {
    api.command(`!blood config ${bad}`);
    assert.match(api.lastChat(), /not a valid value/, bad);
  }
  api.command('!blood config speed 3');
  assert.match(api.lastChat(), /Unknown setting: speed/);
  api.command('!blood config language fr');
  assert.equal(api.bhState().settings.language, 'fr');
  assert.match(api.lastChat(), /Réglages/, 'the reply to a language change is in the new language');
  api.command('!blood config reset');
  assert.equal(api.bhState().settings.trailSpacing, 2);
  assert.equal(api.bhState().settings.language, 'fr');
});

test('a first install gets the welcome card; later starts are quiet unless the ready message is on', () => {
  // A new install: the welcome card, once.
  const first = createSandbox();
  first.ready();
  assert.equal(first.chat.length, 1);
  const card = first.lastChat();
  assert.match(card, /^\/w gm /);
  assert.match(card, /Blood and Honor \d+\.\d+\.\d+ is ready\./);
  assert.match(card, /Blood is laid on the map/);
  assert.match(card, /href="!blood"/);
  assert.match(card, /href="!blood status"/);
  assert.match(card, /href="!blood config"/);
  assert.match(card, /Show the ready message at load/, 'the hint names the setting');
  assert.match(card, /thumb\.webp/, 'the card shows the Mod icon');
  const help = [...first.objects.values()].find(
    (o) => o.attrs._type === 'handout' && o.attrs.name === 'Blood and Honor - Help'
  );
  assert.ok(card.includes(`href="http://journal.roll20.net/handout/${help.id}"`));
  assert.equal(first.bhState().settings.showReadyMessage, false);

  // A later start: nothing, as the setting is off by default.
  const later = createSandbox({ state: first.sandbox.state });
  later.ready();
  assert.equal(later.chat.length, 0);

  // Switched on: the ready card, with Menu, Help, Settings and Hide at load.
  later.command('!blood config showReadyMessage on');
  const ready = createSandbox({ state: later.sandbox.state });
  ready.ready();
  assert.equal(ready.chat.length, 1);
  const readyCard = ready.lastChat();
  assert.match(readyCard, /is ready\./);
  assert.doesNotMatch(readyCard, /Blood is laid on the map/);
  assert.match(readyCard, /href="!blood config showReadyMessage off"[^>]*>Hide at load</);
  ready.command('!blood config showReadyMessage off');
  assert.equal(ready.bhState().settings.showReadyMessage, false);

  // Ticked on the Mod page: the ready card at a later start.
  const ticked = createSandbox({
    state: later.sandbox.state,
    globalconfig: { bloodandhonor: { showReadyMessage: 'true' } },
  });
  ticked.ready();
  assert.match(ticked.lastChat(), /Hide at load/);
});

test("1.0.0's start-up message setting becomes the ready message, with no welcome card", () => {
  const upgraded = createSandbox({
    state: { BloodAndHonor: { schemaVersion: 1, settings: { startupMessage: true } } },
  });
  upgraded.ready();
  assert.equal(upgraded.bhState().settings.showReadyMessage, true);
  assert.equal('startupMessage' in upgraded.bhState().settings, false);
  assert.equal(upgraded.chat.length, 1);
  assert.match(upgraded.lastChat(), /Hide at load/);
  assert.doesNotMatch(upgraded.lastChat(), /Blood is laid on the map/);

  const quiet = createSandbox({
    state: { BloodAndHonor: { schemaVersion: 1, settings: { startupMessage: false } } },
  });
  quiet.ready();
  assert.equal(quiet.chat.length, 0);
});

test('an unticked One-Click checkbox, sent as an empty string, switches the setting off', () => {
  const api = start({
    globalconfig: { bloodandhonor: { spatter: '', watch: '', pool: 'on', followBloodied: '' } },
  });
  const s = api.bhState().settings;
  assert.equal(s.spatter, false);
  assert.equal(s.watch, false);
  assert.equal(s.pool, true);
  assert.equal(s.followBloodied, false);
});

test('One-Click options are applied once, so changes made in chat survive a restart', () => {
  const globalconfig = {
    bloodandhonor: {
      hpBar: '3',
      trail: false,
      pageCap: '50',
      colour: 'green',
      levels: '40:heavy, 20:off',
      amountLight: '1 2 60 40 20',
      spatter1: 'off',
      pool1: `${MINE}max.png`,
      pool2: '',
      lifetime: 'forever',
    },
  };
  const api = start({ globalconfig });
  const s = api.bhState();
  assert.equal(s.settings.hpBar, 3);
  assert.equal(s.settings.trail, false);
  assert.equal(s.settings.pageCap, 50);
  assert.equal(s.settings.colour, 'green');
  assert.equal(s.settings.lifetime, 0, 'a bad value is ignored');
  same(s.levels, [
    { percent: 40, amount: 'heavy' },
    { percent: 20, amount: 'off' },
  ]);
  same(s.amounts.light, { min: 1, max: 2, size: 60, hit: 40, move: 20 });
  assert.equal(s.images.spatter1, 'off');
  assert.equal(s.images.pool1, `${MINE}thumb.png`);
  assert.equal(s.images.pool2, undefined);

  api.command('!blood config pageCap 80');
  api.command('!blood level reset');
  const again = start({ globalconfig, state: api.sandbox.state });
  assert.equal(again.bhState().settings.pageCap, 80);
  assert.equal(again.bhState().levels.length, 3);
});

test('a damaged state is cleaned, not trusted', () => {
  const api = start({
    state: {
      BloodAndHonor: {
        schemaVersion: 1,
        settings: { hpBar: 9, pageCap: 'lots', colour: 'plaid', bleeders: 'npcs', extra: true },
        levels: [{ percent: 500, amount: 'heavy' }, 'junk', { percent: 25, amount: 'light' }],
        amounts: { light: { min: 9 }, heavy: { min: 1, max: 4, size: 100, hit: 90, move: 80 } },
        images: { spatter1: 'https://example.com/x.png', pool1: 'off', extra: { spatter: 'no' } },
        rules: { a: { bleed: 'yes' }, b: { bleed: false, colour: 'blue' } },
        pages: { p: { off: true }, q: { off: 'yes' } },
        decals: { page1: [{ id: 'x', kind: 'spatter', at: 1, g: 1 }, { kind: 'lake' }, 7] },
        notices: 'none',
      },
    },
  });
  const s = api.bhState();
  assert.equal(s.settings.hpBar, 'auto');
  assert.equal(s.settings.pageCap, 150);
  assert.equal(s.settings.colour, 'red');
  assert.equal(s.settings.bleeders, 'npcs');
  assert.equal('extra' in s.settings, false);
  same(s.levels, [{ percent: 25, amount: 'light' }]);
  same(s.amounts.light, { min: 1, max: 1, size: 50, hit: 50, move: 25 });
  same(s.amounts.heavy, { min: 1, max: 4, size: 100, hit: 90, move: 80 });
  same(s.images, { pool1: 'off', extra: { spatter: [], pool: [] } });
  same(s.rules, { b: { bleed: false, colour: 'blue' } });
  same(s.pages, { p: { off: true } });
  same(s.decals, { page1: [{ id: 'x', kind: 'spatter', at: 1, g: 1 }] });
});

// --- Cards, handouts and languages -------------------------------------------

test('the handouts carry the journal icon, and it is put back when missing', () => {
  const ICON = 'https://files.d20.io/images/509561435/ivZydemMULtvEVGXk-9euQ/thumb.webp';
  const fresh = start();
  for (const handout of fresh.ofType('handout')) {
    assert.equal(handout.get('avatar'), ICON, handout.get('name'));
  }

  const api = createSandbox();
  api.sandbox.createObj('handout', { name: 'Blood and Honor - Help', avatar: '' });
  api.sandbox.createObj('handout', {
    name: 'Blood and Honor - Command Deck',
    avatar: 'https://files.d20.io/images/1/old/thumb.png',
  });
  api.ready();
  const handouts = api.ofType('handout');
  assert.equal(handouts.length, 2);
  for (const handout of handouts) {
    assert.equal(handout.get('avatar'), ICON, handout.get('name'));
  }

  // A rebuild puts a removed icon back.
  handouts[0].set('avatar', '');
  api.command('!blood journal rebuild');
  assert.equal(handouts[0].get('avatar'), ICON);

  // Roll20 stores the icon as max.webp with a number; that counts as set.
  const stored = 'https://files.d20.io/images/509561435/ivZydemMULtvEVGXk-9euQ/max.webp?123';
  handouts[0].set('avatar', stored);
  api.command('!blood journal rebuild');
  assert.equal(handouts[0].get('avatar'), stored);
});

test('every card renders, and buttons from a card show the card again', () => {
  const api = start();
  const token = addToken(api, { bar1_value: 10 });
  api.setHp(token, 9);
  for (const cmd of [
    '',
    'config',
    'level',
    'amount',
    'image list',
    'status',
    'help',
    'journal rebuild',
  ]) {
    api.chat.length = 0;
    api.command(`!blood ${cmd}`.trim());
    assert.equal(api.chat.length, 1, cmd);
    assert.doesNotMatch(api.lastChat().replaceAll(/<[^>]*>/g, ' '), KEY_LEAK, cmd);
  }
  api.command('!blood config trail off --menu');
  assert.match(api.lastChat(), /Blood and Honor - Settings/);
  api.command('!blood level 1 60 light --menu');
  assert.match(api.lastChat(), /Blood Levels/);
  assert.match(api.lastChat(), /≤ 60%/);
  api.command('!blood amount light hit 80 --menu');
  assert.match(api.lastChat(), /Blood Amounts/);
  api.command('!blood image set pool1 off --menu');
  assert.match(api.lastChat(), /Blood Images/);
  api.command('!blood nonsense');
  assert.match(api.lastChat(), /Unknown command: nonsense/);
  // Menu choices that mean "cancel".
  api.chat.length = 0;
  api.command('!blood clear none');
  api.command('!blood config none');
  assert.equal(api.chat.length, 0);
  assert.equal(api.blood().length, 1);
});

test('every language renders the handouts and the cards', async () => {
  const { LOCALE_DEFINITIONS } = await import('../src/locales/metadata.js');
  assert.equal(LOCALE_DEFINITIONS.length, 24);
  const api = start();
  for (const { code } of LOCALE_DEFINITIONS) {
    api.command(`!blood config language ${code}`);
    assert.equal(api.bhState().settings.language, code);
    for (const handout of api.ofType('handout')) {
      const text = handout.get('notes').replaceAll(/<[^>]*>/g, ' ');
      assert.doesNotMatch(text, KEY_LEAK, `${code} ${handout.get('name')}`);
      // pool(token, {colour}) in the functions table is not a placeholder.
      assert.doesNotMatch(text, /\{(?!colour\})\w+\}/, `${code}: a placeholder was left in`);
    }
    for (const cmd of ['', 'config', 'level', 'amount', 'image list', 'status', 'help']) {
      api.command(`!blood ${cmd}`.trim());
      const text = api.lastChat().replaceAll(/<[^>]*>/g, ' ');
      assert.doesNotMatch(text, KEY_LEAK, `${code} ${cmd}`);
    }
  }
});

// --- House look -------------------------------------------------------------

/**
 * Returns the notes of a Blood and Honor handout.
 *
 * @param {object} api Sandbox.
 * @param {string} name Handout name after "Blood and Honor - ".
 * @returns {string} Notes HTML.
 */
function handoutNotes(api, name) {
  const handout = [...api.objects.values()].find(
    (o) => o.attrs._type === 'handout' && o.attrs.name === `Blood and Honor - ${name}`
  );
  return handout.get('notes');
}

test('the Help handout switches language from its Languages table', () => {
  const api = start();
  const notes = handoutNotes(api, 'Help');
  // Code (a button with the flag) comes first, then Language and Own name.
  assert.match(
    notes,
    /<tr><td[^>]*><a href="!blood config language fr" style="[^"]*"><img[^>]*>fr<\/a><\/td><td[^>]*>French<\/td><td[^>]*>Français<\/td><\/tr>/
  );
  assert.match(notes, /Click a code to switch to that language\./);
  // The language in use has the main button colour.
  assert.match(notes, /<a href="!blood config language en-US" style="background:#6a0dad/);
  assert.match(notes, /<a href="!blood config language fr" style="background:#26303c/);
  api.command('!blood config language fr');
  const fr = handoutNotes(api, 'Help');
  assert.match(fr, /<a href="!blood config language fr" style="background:#6a0dad/);
  assert.match(fr, /Cliquez sur un code pour passer à cette langue\./);
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
  const api = createSandbox();
  api.fixChance(1);
  api.ready();
  const token = addToken(api, { bar1_value: 5 });
  api.setHp(token, 4);
  for (const command of [
    '!blood',
    '!blood config',
    '!blood level',
    '!blood amount',
    '!blood image list',
    '!blood status',
    '!blood help',
    '!blood config showReadyMessage on',
    '!blood level 9 x y',
    '!blood clear page',
    '!blood bogus',
  ]) {
    api.command(command, [token]);
  }
  api.command('!blood clear', [], 'player1');
  const restart = createSandbox({ state: api.sandbox.state });
  restart.ready();
  const html = [...api.chat, ...restart.chat].map((c) => c.text.replace(/^\/w (gm|"[^"]*") /, ''));
  for (const name of ['Help', 'Command Deck']) {
    html.push(handoutNotes(api, name));
  }
  assert.ok(html.length > 12);
  for (const text of html) {
    const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
    assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
    assert.match(first[2], /background(-color)?:/, text.slice(0, 120));
    assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
    // Every link and button sets its own colour too.
    for (const [a] of text.matchAll(/<a\b[^>]*>/g)) {
      assert.match(a, /style="(?:[^"]*;)?color:/, a);
    }
  }
});

test('every button in a card lines up: one width and one height per grid or column', () => {
  const api = createSandbox();
  api.ready();
  api.command('!blood level add 20 light');
  api.command('!blood image set spatter2 off');
  api.command('!blood image set pool1 https://example.com/a.png');
  api.command('!blood config language de');
  for (const command of [
    '!blood',
    '!blood config',
    '!blood level',
    '!blood amount',
    '!blood image list',
    '!blood status',
    '!blood help',
  ]) {
    api.command(command);
  }
  const cards = api.chat.map((c) => c.text);
  const fresh = createSandbox();
  fresh.ready();
  cards.push(...fresh.chat.map((c) => c.text));
  assert.ok(cards.length >= 8);
  for (const card of cards) {
    // Every command button is drawn by a table cell with a fixed height.
    const inCells = [...card.matchAll(/<td\b[^>]*style="[^"]*height:[^"]*"[^>]*><a href="!blood/g)];
    const all = [...card.matchAll(/<a href="!blood/g)];
    assert.equal(
      inCells.length,
      all.length,
      `every button sits in a button cell: ${card.slice(0, 120)}`
    );
    // Within one table, the buttons share one height.
    for (const [table] of card.matchAll(/<table\b.*?<\/table>/g)) {
      const cells = [...table.matchAll(/<td\b[^>]*style="([^"]*height:[^"]*)"[^>]*><a /g)];
      if (cells.length > 0) {
        const heights = new Set(cells.map(([, s]) => /height:([\d.]+em)/.exec(s)[1]));
        assert.equal(heights.size, 1, `one height in ${table.slice(0, 160)}`);
        assert.match(table, /table-layout:fixed/);
      }
    }
  }
  // The settings card's value buttons are one width and one height across all its sections.
  const settings = cards.findLast((c) => c.includes('>Blood and Honor - Einstellungen</div>'));
  assert.ok(settings);
  // A button is a one-cell table of a set height inside a fixed-width cell.
  const valueCells = [
    ...settings.matchAll(/<td style="[^"]*width:(\d+px)"><table[^>]*><tr><td style="([^"]*)"><a /g),
  ];
  assert.ok(valueCells.length >= 17, String(valueCells.length));
  assert.equal(new Set(valueCells.map(([, width]) => width)).size, 1);
  assert.equal(new Set(valueCells.map(([, , s]) => /height:([\d.]+em)/.exec(s)[1])).size, 1);
  // The Command Deck's groups are grids, and the language buttons share one width.
  const deck = handoutNotes(api, 'Command Deck');
  assert.doesNotMatch(deck, /display:inline-block/);
  const help = handoutNotes(api, 'Help');
  const codes = [...help.matchAll(/<a href="!blood config language [^"]*" style="([^"]*)"/g)];
  assert.ok(codes.length >= 20);
  assert.ok(codes.every(([, style]) => style.includes('display:block;width:6em')));
});

test('button line guess counts CJK as wide, and its character class stays escaped', async () => {
  const { button, buttonLines } = await import('../src/chat.js');
  const nine = (codePoint) => String.fromCodePoint(codePoint).repeat(9);
  // Nine lower-case letters fit one 120 px button line; nine CJK or Hangul
  // characters (including the compatibility block from U+F900) do not.
  assert.equal(buttonLines([button('a'.repeat(9), '!x')], 120), 1);
  for (const codePoint of [0x4e00, 0xf900, 0xfaff, 0xac00, 0xff21]) {
    assert.equal(buttonLines([button(nine(codePoint), '!x')], 120), 2, codePoint.toString(16));
  }
  // The class is written as \u escapes, so copying the source cannot turn
  // U+F900 into U+8C48 and make the ranges overlap (SonarQube S5869).
  const { readFile } = await import('node:fs/promises');
  const source = await readFile(new URL('../src/chat.js', import.meta.url), 'utf8');
  const line = source.split('\n').find((l) => l.includes(String.raw`\u2E80-\u9FFF`));
  assert.ok(line, 'escaped CJK class not found');
  assert.ok(line.includes(String.raw`\uF900-\uFAFF`), line);
  assert.ok(/^[\x20-\x7E]*$/.test(line.trim()), line);
});
