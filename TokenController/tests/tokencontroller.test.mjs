// End-to-end tests: load the built bundle into the Roll20 stub and drive it
// with chat commands, token drags and the clock.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

/**
 * Creates a ready game and checks afterwards that the Mod logged no errors.
 *
 * @param {object} [options] Sandbox options.
 * @returns {object} Sandbox API.
 */
function game(options) {
  const api = createSandbox(options);
  api.ready();
  return api;
}

/**
 * Fails when the Mod logged an error.
 *
 * @param {object} api Sandbox API.
 * @returns {void}
 */
function assertNoErrors(api) {
  const errors = api.logs.filter((line) => /ERROR|failed/i.test(line));
  assert.deepEqual(errors, []);
}

/**
 * Returns a token's position.
 *
 * @param {object} token Stub graphic.
 * @returns {number[]} [left, top].
 */
function at(token) {
  return [Math.round(token.attrs.left), Math.round(token.attrs.top)];
}

test('starts, greets the GM and creates GM-only handouts', () => {
  const api = game();
  assert.match(api.allChat(), /TokenController is ready/);
  const handouts = api.sandbox.findObjs({ _type: 'handout' });
  assert.deepEqual(handouts.map((h) => h.get('name')).sort(), [
    'TokenController - Command Deck',
    'TokenController - Help',
  ]);
  for (const handout of handouts) {
    assert.equal(handout.get('inplayerjournals'), '');
  }
  assert.equal(typeof api.sandbox.TokenController.ObserveTokenChange, 'function');
  assertNoErrors(api);
});

test('a patrol walks its route one cell per interval and loops', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add Box R1D1L1U1');
  api.command('!tokencontroller start Box', [guard]);
  assert.match(api.allChat(), /Guard started on "Box"/);
  api.advance(2000);
  assert.deepEqual(at(guard), [175, 105]);
  api.advance(2000);
  assert.deepEqual(at(guard), [175, 175]);
  api.advance(4000);
  assert.deepEqual(at(guard), [105, 105]);
  api.advance(2000);
  assert.deepEqual(at(guard), [175, 105]);
  assertNoErrors(api);
});

test('back-and-forth routes return exactly to where they started', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add Walk U1R2');
  api.command('!tokencontroller set interval 1000');
  api.command('!tokencontroller start Walk', [guard]);
  api.advance(6000);
  assert.deepEqual(at(guard), [105, 105]);
  api.advance(6000);
  assert.deepEqual(at(guard), [105, 105]);
  assertNoErrors(api);
});

test('stop leaves a token in place; reset puts it back', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller start East', [guard]);
  api.advance(4000);
  api.command('!tokencontroller stop', [guard]);
  const stoppedAt = at(guard);
  api.advance(4000);
  assert.deepEqual(at(guard), stoppedAt);

  api.command('!tokencontroller start East', [guard]);
  api.advance(4000);
  api.command('!tokencontroller reset East');
  assert.deepEqual(at(guard), stoppedAt);
  assert.equal(Object.keys(api.tcState().patrols).length, 0);
  assertNoErrors(api);
});

test('editing a token by hand no longer stops its patrol (v4 bug)', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller start East', [guard]);
  // A bar change raises change:graphic without moving the token.
  const prev = { ...guard.attrs };
  guard.attrs.bar1_value = 3;
  api.drag(guard, prev.left, prev.top);
  api.advance(2000);
  assert.deepEqual(at(guard), [175, 105]);
  assertNoErrors(api);
});

test('dragging a patrolling token carries the route on from there', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller start East', [guard]);
  api.advance(2000);
  api.drag(guard, 175, 385);
  api.advance(2000);
  assert.deepEqual(at(guard), [245, 385]);
  assertNoErrors(api);
});

test('patrols pause in combat and step with the turn order', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add East R9');
  api.command('!tokencontroller start East', [guard]);
  api.setTurnOrder([{ id: 'a', pr: 10 }]);
  api.advance(4000);
  assert.deepEqual(at(guard), [105, 105]);
  assert.match(api.allChat(), /patrols are paused/);

  api.command('!tokencontroller set combatBehaviour step');
  api.setTurnOrder([
    { id: 'b', pr: 5 },
    { id: 'a', pr: 10 },
  ]);
  assert.deepEqual(at(guard), [175, 105]);

  api.setTurnOrder([], false);
  api.advance(2000);
  assert.deepEqual(at(guard), [245, 105]);
  assertNoErrors(api);
});

test('manual combat switch pauses patrols', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add East R9');
  api.command('!tokencontroller start East', [guard]);
  api.command('!tokencontroller combat on');
  api.advance(4000);
  assert.deepEqual(at(guard), [105, 105]);
  api.command('!tokencontroller combat off');
  api.advance(2000);
  assert.deepEqual(at(guard), [175, 105]);
  assertNoErrors(api);
});

test('locked tokens hold still and use the native lock', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add East R9');
  api.command('!tokencontroller lock', [guard]);
  assert.equal(guard.attrs.lockMovement, true);
  api.command('!tokencontroller start East', [guard]);
  assert.match(api.allChat(), /locked/);
  api.command('!tokencontroller unlock', [guard]);
  assert.equal(guard.attrs.lockMovement, false);
  assertNoErrors(api);
});

test('revert locks undo drags and markers are added and removed', () => {
  const api = game();
  const statue = api.token({ name: 'Statue', statusmarkers: 'blue' });
  api.command('!tokencontroller set lockMode revert');
  api.command('!tokencontroller set lockMarker red');
  api.command('!tokencontroller lock', [statue]);
  assert.equal(statue.attrs.statusmarkers, 'blue,red');
  api.drag(statue, 500, 500);
  assert.deepEqual(at(statue), [105, 105]);
  api.command('!tokencontroller unlock', [statue]);
  assert.equal(statue.attrs.statusmarkers, 'blue');
  assertNoErrors(api);
});

test('each lock keeps the mode it was made with', () => {
  const api = game();
  const statue = api.token({ name: 'Statue' });
  const crate = api.token({ name: 'Crate', left: 175 });
  api.command('!tokencontroller set lockMode freeze');
  api.command('!tokencontroller lock', [crate]);
  api.command('!tokencontroller set lockMode revert');
  api.command('!tokencontroller lock', [statue]);
  api.command('!tokencontroller set lockMode freeze');
  api.drag(statue, 455, 455);
  api.drag(crate, 385, 385);
  assert.deepEqual(at(statue), [105, 105]);
  assert.deepEqual(at(crate), [385, 385]);
  assertNoErrors(api);
});

test('a locked patrol waits where it is and carries on when unlocked', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add Lane R4');
  api.command('!tokencontroller start Lane', [guard]);
  api.advance(2000);
  assert.deepEqual(at(guard), [175, 105]);
  api.command('!tokencontroller set lockMode freeze');
  api.command('!tokencontroller lock', [guard]);
  api.advance(6000);
  assert.deepEqual(at(guard), [175, 105]);
  api.command('!tokencontroller unlock', [guard]);
  api.advance(2000);
  assert.deepEqual(at(guard), [245, 105]);
  assertNoErrors(api);
});

test('--ids picks tokens for start, stop, reset, lock and remove without a selection', () => {
  const api = game();
  const a = api.token({ name: 'A' });
  const b = api.token({ name: 'B', top: 245 });
  const c = api.token({ name: 'C', top: 385 });
  api.command('!tokencontroller add East R9');
  api.command(`!tc start East --ids ${a.id};${b.id};${c.id}`, [], 'API');
  assert.equal(Object.keys(api.tcState().patrols).length, 3);
  api.advance(2000);

  api.command(`!tc stop --ids ${a.id}`, [], 'API');
  assert.equal(api.tcState().patrols[a.id], undefined);
  api.command(`!tc remove --ids ${b.id} -nosuchtoken`, [], 'API');
  assert.equal(api.tcState().patrols[b.id], undefined);
  assert.ok(Object.values(api.tcState().routes).some((r) => r.name === 'East'));
  assert.match(api.allChat(), /so they were skipped: -nosuchtoken/);

  api.command(`!tc reset --ids|${c.id}`, [], 'API');
  assert.deepEqual(at(c), [105, 385]);
  api.command(`!tc lock --ids ${a.id},${b.id}`, [], 'API');
  assert.ok(api.tcState().locks[a.id] && api.tcState().locks[b.id]);
  api.command(`!tc unlock --ids ${a.id}`, [], 'API');
  assert.equal(api.tcState().locks[a.id], undefined);

  api.command('!tc stop --ids -gone', [], 'API');
  assert.match(api.lastChat(), /No tokens have these IDs: -gone/);
  assertNoErrors(api);
});

test('tokens with a Stop Marker leave their routes, set by hand or by another Mod', () => {
  const api = game();
  const guard = api.token();
  const ghoul = api.token({ name: 'Ghoul', top: 245 });
  api.command('!tokencontroller set stopMarkers dead;Bloodied');
  assert.equal(api.tcState().config.stopMarkers, 'dead;Bloodied');
  api.command('!tokencontroller add East R9');
  api.command('!tokencontroller start East', [guard, ghoul]);
  api.advance(2000);

  // Another Mod sets a marker: no change event, so the next tick notices it.
  guard.attrs.statusmarkers = 'blue,dead@3';
  api.advance(250);
  assert.equal(api.tcState().patrols[guard.id], undefined);
  assert.match(api.allChat(), /Stopped by a Stop Marker: Guard/);

  // A GM adds a custom marker by hand: it is matched by its name.
  api.edit(ghoul, { statusmarkers: 'Bloodied::4012' });
  assert.equal(api.tcState().patrols[ghoul.id], undefined);
  const ghoulAt = at(ghoul);
  api.advance(4000);
  assert.deepEqual(at(ghoul), ghoulAt);

  api.command('!tokencontroller start East', [guard]);
  assert.match(api.lastChat(), /cannot start: they have a Stop Marker/);
  assertNoErrors(api);
});

test('a Stop Marker can send a token back, and stops followers of a marked leader', () => {
  const api = game();
  const leader = api.token({ name: 'Captain', left: 245 });
  const first = api.token({ name: 'First', left: 175 });
  api.command('!tokencontroller set stopMarkers dead');
  api.command('!tokencontroller set markerAction reset');
  api.command('!tokencontroller follow Captain', [first]);
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller start East', [leader]);
  api.advance(4000);
  leader.attrs.statusmarkers = 'dead';
  api.advance(250);
  assert.deepEqual(at(leader), [245, 105]);
  assert.equal(api.tcState().follows[first.id], undefined);
  assert.match(api.allChat(), /Sent back to where they started by a Stop Marker: Captain/);
  assert.match(api.allChat(), /Stopped by a Stop Marker: First/);
  api.command('!tokencontroller set stopMarkers bad@name');
  assert.match(api.lastChat(), /not a valid value/);
  assertNoErrors(api);
});

/**
 * Adds a dynamic lighting wall from (x, y1) to (x, y2) on the default page.
 *
 * @param {object} api Sandbox API.
 * @param {number} x Wall x.
 * @param {number} y1 Top.
 * @param {number} y2 Bottom.
 * @param {object} [attrs] Extra attributes.
 * @returns {object} The wall.
 */
function addWall(api, x, y1, y2, attrs = {}) {
  return api.add('pathv2', {
    _pageid: 'page1',
    layer: 'walls',
    shape: 'pol',
    points: JSON.stringify([
      [0, 0],
      [0, y2 - y1],
    ]),
    x,
    y: (y1 + y2) / 2,
    ...attrs,
  });
}

test('walls stop patrols when the Walls setting is on, and routes can ignore them', () => {
  const api = game();
  addWall(api, 210, 0, 420);
  const guard = api.token();
  const ghost = api.token({ name: 'Ghost', top: 245 });
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller copy East Haunt');
  api.command('!tokencontroller route Haunt walls off');
  api.command('!tokencontroller set wallMode hold');
  api.command('!tokencontroller start East', [guard]);
  api.command('!tokencontroller start Haunt', [ghost]);
  api.advance(8000);
  assert.deepEqual(at(guard), [175, 105]);
  assert.deepEqual(at(ghost), [385, 245]);

  // Turning back walks the patrol to and fro on its own side of the wall.
  api.command('!tokencontroller set wallMode turn');
  api.advance(2000);
  assert.deepEqual(at(guard), [105, 105]);
  api.advance(2000);
  assert.deepEqual(at(guard), [175, 105]);
  api.advance(2000);
  assert.deepEqual(at(guard), [105, 105]);
  assertNoErrors(api);
});

test('closed doors block until they open; one-way walls follow their setting', () => {
  const api = game();
  const door = api.add('door', {
    _pageid: 'page1',
    x: 210,
    y: -105,
    isOpen: false,
    path: { handle0: { x: 0, y: 70 }, handle1: { x: 0, y: -70 } },
  });
  addWall(api, 280, 210, 280, { barrierType: 'oneWay' });
  const guard = api.token();
  const scout = api.token({ name: 'Scout', top: 245 });
  api.command('!tokencontroller set wallMode hold');
  api.command('!tokencontroller set oneWayWalls pass');
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller start East', [guard, scout]);
  api.advance(4000);
  assert.deepEqual(at(guard), [175, 105]);
  assert.deepEqual(at(scout), [245, 245]);
  api.edit(door, { isOpen: true });
  api.advance(2000);
  assert.deepEqual(at(guard), [245, 105]);
  api.advance(2000);
  assert.deepEqual(at(scout), [385, 245]);
  assertNoErrors(api);
});

test('Legacy walls drawn as paths stop followers too', () => {
  const api = game({ jumpgate: false });
  api.add('path', {
    _pageid: 'page1',
    layer: 'walls',
    _path: JSON.stringify([
      ['M', 0, 0],
      ['L', 0, 420],
    ]),
    left: 280,
    top: 210,
    width: 0,
    height: 420,
  });
  const leader = api.token({ name: 'Captain', left: 245 });
  const dog = api.token({ name: 'Dog', left: 175 });
  api.command('!tokencontroller set wallMode hold');
  api.command('!tokencontroller set followMode formation');
  api.command('!tokencontroller follow Captain', [dog]);
  api.drag(leader, 385, 105);
  assert.deepEqual(at(dog), [175, 105]);
  assertNoErrors(api);
});

test('followers walk single file behind a patrolling leader', () => {
  const api = game();
  const leader = api.token({ name: 'Captain', left: 245 });
  const first = api.token({ name: 'First', left: 175 });
  const second = api.token({ name: 'Second', left: 105 });
  api.command('!tokencontroller leader', [leader]);
  api.command('!tokencontroller follow', [first, second]);
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller start East', [leader]);
  api.advance(2000);
  assert.deepEqual(at(leader), [315, 105]);
  assert.deepEqual(at(first), [245, 105]);
  api.advance(2000);
  assert.deepEqual(at(leader), [385, 105]);
  assert.deepEqual(at(first), [315, 105]);
  assert.deepEqual(at(second), [245, 105]);
  assertNoErrors(api);
});

test('wagons in single file keep room for their length', () => {
  const api = game();
  const size = { width: 140, height: 70 };
  const leader = api.token({ name: 'Lead Wagon', left: 385, ...size });
  const second = api.token({ name: 'Second Wagon', left: 245, ...size });
  const third = api.token({ name: 'Third Wagon', left: 105, ...size });
  api.command('!tokencontroller leader', [leader]);
  api.command('!tokencontroller follow', [second, third]);
  api.command('!tokencontroller add East R10');
  api.command('!tokencontroller start East', [leader]);
  // One square on: too close for a two-square wagon, so the others wait
  api.advance(2000);
  assert.deepEqual(
    [at(leader), at(second), at(third)],
    [
      [455, 105],
      [245, 105],
      [105, 105],
    ]
  );
  api.advance(2000);
  assert.deepEqual(
    [at(leader), at(second), at(third)],
    [
      [525, 105],
      [385, 105],
      [105, 105],
    ]
  );
  api.advance(4000);
  assert.deepEqual(
    [at(leader), at(second), at(third)],
    [
      [665, 105],
      [525, 105],
      [385, 105],
    ]
  );
  assertNoErrors(api);
});

test('a wagon behind a one-square leader stays one and a half lengths back', () => {
  const api = game();
  const leader = api.token({ name: 'Driver', left: 245 });
  const cart = api.token({ name: 'Cart', left: 105, width: 140 });
  api.command('!tokencontroller leader', [leader]);
  api.command('!tokencontroller follow', [cart]);
  for (const left of [315, 385, 455]) {
    api.drag(leader, left, 105);
  }
  assert.deepEqual(at(cart), [315, 105]);
  assertNoErrors(api);
});

test('a one-square follower stays clear of a big leader', () => {
  const api = game();
  const ogre = api.token({ name: 'Ogre', left: 245, top: 175, width: 140, height: 140 });
  const goblin = api.token({ name: 'Goblin', left: 105, top: 175 });
  api.command('!tokencontroller leader', [ogre]);
  api.command('!tokencontroller follow', [goblin]);
  const seen = [];
  for (const left of [315, 385, 455]) {
    api.drag(ogre, left, 175);
    seen.push(at(goblin));
  }
  // Half the ogre (70) and half the goblin (35) apart: two squares on this grid.
  assert.deepEqual(seen, [
    [105, 175],
    [245, 175],
    [315, 175],
  ]);
  assertNoErrors(api);
});

test('a tall token is spaced by its longer side whichever way it travels', () => {
  const api = game();
  const leader = api.token({ name: 'Driver', left: 245 });
  const cart = api.token({ name: 'Cart', left: 105, width: 70, height: 140 });
  api.command('!tokencontroller leader', [leader]);
  api.command('!tokencontroller follow', [cart]);
  for (const left of [315, 385, 455]) {
    api.drag(leader, left, 105);
  }
  assert.deepEqual(at(cart), [315, 105]);
  assertNoErrors(api);
});

test('wagons following wagons in a chain keep room for their length', () => {
  const api = game();
  const size = { width: 140, height: 70 };
  const horse = api.token({ name: 'Horse', left: 525 });
  const first = api.token({ name: 'First Wagon', left: 385, ...size });
  const second = api.token({ name: 'Second Wagon', left: 245, ...size });
  api.command('!tokencontroller follow Horse', [first]);
  api.command('!tokencontroller follow First Wagon', [second]);
  for (const left of [595, 665, 735, 805]) {
    api.drag(horse, left, 105);
  }
  const [hx] = at(horse);
  const [fx] = at(first);
  const [sx] = at(second);
  // Horse to wagon: 35 + 70; wagon to wagon: 70 + 70.
  assert.ok(hx - fx >= 105, `horse ${hx}, first wagon ${fx}`);
  assert.ok(fx - sx >= 140, `first wagon ${fx}, second wagon ${sx}`);
  assert.ok(sx > 245, 'the second wagon moved');
  assertNoErrors(api);
});

test('wagons on a patrol moving a whole step at a time keep their room', () => {
  const api = game();
  const size = { width: 140, height: 70 };
  const leader = api.token({ name: 'Lead Wagon', left: 385, ...size });
  const second = api.token({ name: 'Second Wagon', left: 245, ...size });
  api.command('!tokencontroller set movement segment');
  api.command('!tokencontroller leader', [leader]);
  api.command('!tokencontroller follow', [second]);
  api.command('!tokencontroller add Road R2R2R2');
  api.command('!tokencontroller start Road', [leader]);
  for (let tick = 0; tick < 3; tick += 1) {
    api.advance(2000);
    const gap = at(leader)[0] - at(second)[0];
    assert.ok(gap >= 140, `tick ${tick}: wagons ${gap}px apart`);
  }
  assert.ok(at(second)[0] > 245, 'the second wagon moved');
  assertNoErrors(api);
});

test('a removed wagon in the file leaves the others spaced', () => {
  const api = game();
  const size = { width: 140, height: 70 };
  const leader = api.token({ name: 'Lead Wagon', left: 525, ...size });
  const middle = api.token({ name: 'Middle Wagon', left: 385, ...size });
  const last = api.token({ name: 'Last Wagon', left: 245, ...size });
  api.command('!tokencontroller leader', [leader]);
  api.command('!tokencontroller follow', [middle, last]);
  middle.remove();
  for (const left of [595, 665, 735, 805]) {
    api.drag(leader, left, 105);
  }
  const gap = at(leader)[0] - at(last)[0];
  assert.ok(gap >= 140, `wagons ${gap}px apart`);
  assert.ok(at(last)[0] > 245, 'the last wagon moved');
  assertNoErrors(api);
});

test('one-square followers on a hex page stay one step behind', () => {
  const api = game({ page: { grid_type: 'hex' } });
  const guard = api.token({ left: 210, top: 323.3 });
  const dog = api.token({ name: 'Dog', left: 70, top: 323.3 });
  api.command('!tokencontroller leader', [guard]);
  api.command('!tokencontroller follow', [dog]);
  api.command('!tokencontroller add Climb U3');
  api.command('!tokencontroller start Climb', [guard]);
  const seen = [];
  for (let step = 0; step < 3; step += 1) {
    api.advance(2000);
    seen.push(at(guard));
  }
  assert.deepEqual(at(dog), seen[1]);
  assertNoErrors(api);
});

test('formation followers keep their place and follow dragged leaders by name', () => {
  const api = game();
  const leader = api.token({ name: 'Wagon Master' });
  const cart = api.token({ name: 'Cart', left: 105, top: 175 });
  api.command('!tokencontroller set followMode formation');
  api.command('!tokencontroller follow Wagon Master', [cart]);
  api.drag(leader, 455, 315);
  assert.deepEqual(at(cart), [455, 385]);
  assertNoErrors(api);
});

test('formation followers that start between cells land in a cell', () => {
  const api = game();
  const leader = api.token({ name: 'Scout' });
  const mule = api.token({ name: 'Mule', left: 112, top: 182 });
  api.command('!tokencontroller set followMode formation');
  api.command('!tokencontroller follow Scout', [mule]);
  api.drag(leader, 455, 315);
  assert.deepEqual(at(mule), [455, 385]);
  assertNoErrors(api);
});

test('followers cannot follow in a circle', () => {
  const api = game();
  const a = api.token({ name: 'A' });
  const b = api.token({ name: 'B', left: 175 });
  api.command('!tokencontroller follow A', [b]);
  api.command('!tokencontroller follow B', [a]);
  assert.match(api.lastChat(), /cannot follow a token that follows them/);
  assertNoErrors(api);
});

test('routes can be drawn on the map', () => {
  const api = game();
  const drawing = api.add('pathv2', {
    _pageid: 'page1',
    shape: 'pol',
    points: JSON.stringify([
      [0, 0],
      [140, 0],
    ]),
    x: 455,
    y: 315,
  });
  api.command('!tokencontroller draw Road', [drawing]);
  const route = Object.values(api.tcState().routes)[0];
  assert.equal(route.kind, 'waypoints');
  assert.equal(route.anchor, 'page');
  const guard = api.token();
  api.command(`!tokencontroller start #${route.id}`, [guard]);
  assert.deepEqual(at(guard), [385, 315]);
  api.advance(2000);
  assert.deepEqual(at(guard), [455, 315]);
  assertNoErrors(api);
});

test('Jumpgate drawings reported as path in chat still make routes', () => {
  const api = game();
  const drawing = api.add('pathv2', {
    _pageid: 'page1',
    shape: 'rec',
    points: JSON.stringify([
      [0, 0],
      [140, 140],
    ]),
    x: 455,
    y: 315,
  });
  api.command('!tokencontroller draw Yard', [{ _id: drawing.id, _type: 'path' }]);
  const route = Object.values(api.tcState().routes)[0];
  assert.equal(route?.name, 'Yard');
  assert.equal(route.kind, 'waypoints');
  assertNoErrors(api);
});

test('bounce areas keep tokens inside the drawing and off walls', () => {
  const api = game();
  // A room from (70, 70) to (490, 350): cells 105…455 across and 105…315 down.
  const room = api.add('pathv2', {
    _pageid: 'page1',
    shape: 'rec',
    points: JSON.stringify([
      [0, 0],
      [420, 280],
    ]),
    x: 280,
    y: 210,
  });
  api.command('!tokencontroller bounce Pen', [room]);
  const route = Object.values(api.tcState().routes)[0];
  assert.equal(route.kind, 'area');
  assert.equal(route.points.length, 4);
  addWall(api, 280, 0, 700);
  api.command('!tokencontroller set wallMode hold');

  const goat = api.token({ name: 'Goat', left: 175, top: 175 });
  api.command('!tokencontroller start Pen', [goat]);
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    api.advance(2000);
    const [x, y] = at(goat);
    assert.ok(x > 70 && x < 280 && y > 70 && y < 350, `Goat left its side of the pen: ${x},${y}`);
    seen.add(`${x},${y}`);
  }
  assert.ok(seen.size > 2, 'the goat wanders about');

  const sheep = api.token({ name: 'Sheep', left: 600, top: 600 });
  api.command('!tokencontroller start Pen', [sheep]);
  assert.match(api.lastChat(), /Sheep cannot start: they are outside "Pen"/);
  api.command('!tokencontroller route Pen random on');
  api.command('!tokencontroller start Pen', [sheep]);
  const [sx, sy] = at(sheep);
  assert.ok(sx > 70 && sx < 490 && sy > 70 && sy < 350);

  api.command('!tokencontroller show Pen');
  assert.match(api.lastChat(), /Bounce area, 4 corners/);
  api.command('!tokencontroller bounce Nothing');
  assert.match(api.lastChat(), /Select exactly one closed drawing/);
  assertNoErrors(api);
});

test('recording with buttons and drags saves a step code', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller record Rounds', [guard]);
  const rec = Object.values(api.tcState().recordings)[0];
  api.command(`!tokencontroller record #${rec.id} R 2`);
  api.command(`!tokencontroller record #${rec.id} W`);
  api.drag(guard, 245, 175);
  api.command(`!tokencontroller record #${rec.id} save`);
  const route = Object.values(api.tcState().routes).find((r) => r.name === 'Rounds');
  assert.equal(route.code, 'R2WD1');
  assert.equal(Object.keys(api.tcState().recordings).length, 0);
  assertNoErrors(api);
});

test('route options change from commands', () => {
  const api = game();
  api.command('!tokencontroller add "Slow Walk" R2');
  api.command('!tokencontroller route Slow Walk mode once');
  api.command('!tokencontroller route Slow Walk interval 5');
  api.command('!tokencontroller route Slow Walk max 1');
  const route = Object.values(api.tcState().routes)[0];
  assert.equal(route.name, 'Slow Walk');
  assert.equal(route.mode, 'once');
  assert.equal(route.interval, 5000);
  assert.equal(route.maxTokens, 1);
  const a = api.token();
  const b = api.token({ name: 'B' });
  api.command('!tokencontroller start Slow Walk', [a, b]);
  assert.match(api.allChat(), /already has 1 tokens/);
  api.advance(15000);
  assert.deepEqual(at(a), [245, 105]);
  assert.equal(Object.keys(api.tcState().patrols).length, 0);
  assertNoErrors(api);
});

test('export and import round trip, including v4 exportpaths text', () => {
  const api = game();
  api.command('!tokencontroller add Loop R1L1');
  api.command('!tokencontroller export');
  const exported = api.lastChat().match(/font-family:monospace[^>]*>(.*?)<\/div>/s)[1];
  api.command('!tokencontroller remove Loop confirm');
  assert.equal(Object.keys(api.tcState().routes).length, 0);
  api.command(`!tokencontroller import ${exported}`);
  assert.equal(Object.values(api.tcState().routes)[0].name, 'Loop');
  api.command('!tc importpaths [{"name":"Old","path":"U2D2","isCycle":true}]');
  assert.ok(Object.values(api.tcState().routes).some((r) => r.name === 'Old' && r.mode === 'loop'));
  assertNoErrors(api);
});

test('v4 commands and macros keep working through !tc', () => {
  const api = game();
  const guard = api.token();
  api.command('!tc add Patrol Route U1D1');
  api.command('!tc set Patrol Route R1L1');
  api.command('!tc tick 3');
  api.command('!tc substeps');
  api.command('!tc rotate');
  api.command('!tc runonce Patrol Route');
  api.command('!token-control start Patrol Route', [guard]);
  const s = api.tcState();
  const route = Object.values(s.routes)[0];
  assert.equal(route.code, 'R1L1');
  assert.equal(route.mode, 'once');
  assert.equal(s.config.interval, 3000);
  assert.equal(s.config.movement, 'segment');
  assert.equal(s.config.facing, 'down');
  assert.ok(s.patrols[guard.id]);

  const follower = api.token({ name: 'Dog' });
  api.command(`!tc Follow ${follower.id} ${guard.id}`);
  assert.equal(s.follows[follower.id].leaderId, guard.id);

  api.command(`!tc Build ${guard.id} Drafted`);
  api.command('!tc draft Drafted U 1');
  api.command('!tc draft Drafted Set');
  assert.ok(Object.values(s.routes).some((r) => r.name === 'Drafted' && r.code === 'U1'));
  api.command('!tc list');
  api.command('!tc');
  assertNoErrors(api);
});

test('!tc set and !tc combat on|off take v5 settings unless a route has that name', () => {
  const api = game();
  api.command('!tc set wallMode hold', [], 'API');
  api.command('!tc set stopMarkers dead;red');
  api.command('!tc combat on');
  const s = api.tcState();
  assert.equal(s.config.wallMode, 'hold');
  assert.equal(s.config.stopMarkers, 'dead;red');
  assert.equal(s.config.combatBehaviour, 'pause');
  assert.equal(s.combat.manual, true);
  api.command('!tc combat off');
  assert.equal(s.combat.manual, false);
  api.command('!tc combat');
  assert.equal(s.config.combatBehaviour, 'step');

  // A v4 path called like a setting is still edited
  api.command('!tc add Interval U1D1');
  api.command('!tc set Interval R1L1');
  assert.equal(Object.values(s.routes).find((r) => r.name === 'Interval').code, 'R1L1');
  assert.equal(s.config.interval, 2000);
  assertNoErrors(api);
});

test('upgrades a v4 game on startup', () => {
  const api = createSandbox({
    state: {
      TokenController: {
        module: 'TokenController',
        schemaVersion: '4.0.1',
        storedVariables: {
          paths: [{ name: 'Square', path: 'R1D1L1U1', isCycle: true }],
          activeTokenPaths: [
            { tokenId: 'g1', pathName: 'Square', step: 2, initialLeft: 105, initialTop: 105 },
          ],
          tokenMemory: [],
          pathDrafts: [],
          interval: 1000,
        },
      },
    },
    setup: (stub) => {
      stub.add('graphic', {
        _id: 'g1',
        _subtype: 'token',
        _pageid: 'page1',
        layer: 'objects',
        left: 245,
        top: 245,
        name: 'Old Guard',
      });
      stub.add('handout', { name: 'TokenController Usage Guide', inplayerjournals: 'all' });
    },
  });
  api.ready();
  assert.match(api.allChat(), /Upgraded from version 4/);
  assert.equal(
    api.sandbox.findObjs({ _type: 'handout', name: 'TokenController Usage Guide' }).length,
    0
  );
  const guard = api.sandbox.getObj('graphic', 'g1');
  api.advance(1000);
  assert.deepEqual(at(guard), [315, 245]);
  assertNoErrors(api);
});

test('hex pages zigzag up and come straight back down', () => {
  const api = game({ page: { grid_type: 'hex' } });
  const guard = api.token({ left: 210, top: 323.3 });
  api.command('!tokencontroller add Climb U2');
  api.command('!tokencontroller start Climb', [guard]);
  const start = at(guard);
  api.advance(8000);
  assert.deepEqual(at(guard), start);
  assertNoErrors(api);
});

test('only GMs can use commands', () => {
  const api = game();
  api.command('!tokencontroller', [], 'p1');
  assert.match(api.lastChat(), /Only the GM/);
  assertNoErrors(api);
});

test('commands sent by other Mods are accepted and answered to the GM', () => {
  const api = game();
  const guard = api.token();
  api.command('!tc add East R5', [], 'API');
  assert.doesNotMatch(api.allChat(), /Only the GM/);
  assert.match(api.lastChat(), /^\/w gm /);
  api.command('!tc start East', [guard], 'API');
  assert.ok(api.tcState().patrols[guard.id]);
  assertNoErrors(api);
});

test('menus, settings, status and help render without errors', () => {
  const api = game();
  api.command('!tokencontroller examples');
  for (const command of [
    '',
    'help',
    'set',
    'status',
    'list',
    'list tokens',
    'show Square',
    'record status',
  ]) {
    api.command(`!tokencontroller ${command}`.trim());
  }
  api.command('!tokencontroller set language fr');
  assert.equal(api.tcState().config.language, 'fr');
  assertNoErrors(api);
});

test('the handouts get the TokenController journal icon, also handouts made before', async () => {
  const icon = 'https://files.d20.io/images/506991626/TsIVLXHTBtAe-MK1UsJ0iQ/thumb.webp';
  const api = createSandbox();
  api.sandbox.createObj('handout', { name: 'TokenController - Help', avatar: '' });
  await api.ready();
  const handouts = api.sandbox
    .findObjs({ _type: 'handout' })
    .filter((h) => h.get('name').startsWith('TokenController - '));
  assert.ok(handouts.length >= 2);
  for (const handout of handouts) {
    assert.equal(handout.get('avatar'), icon, handout.get('name'));
  }
});

test('the welcome card shows once; the ready card only when its setting is on', () => {
  const first = game();
  assert.match(first.allChat(), /TokenController is ready/);
  assert.match(first.allChat(), /Show the ready message at load/);
  assert.equal(first.tcState().config.showReadyMessage, false);

  const quiet = game({ state: first.sandbox.state });
  assert.equal(quiet.allChat(), '');

  quiet.command('!tokencontroller set showReadyMessage on');
  assert.equal(quiet.tcState().config.showReadyMessage, true);
  const loud = game({ state: quiet.sandbox.state });
  const card = loud.allChat();
  assert.match(card, /TokenController 5\.\d+\.\d+ is ready/);
  assert.match(card, /journal\.roll20\.net\/handout\//);
  assert.match(card, /!tokencontroller set showReadyMessage off/);
  assert.match(card, /Hide at load/);
  assert.match(card, /files\.d20\.io\/images\/506991626\//);
  assertNoErrors(loud);
});

test('One-Click checkboxes turn the ready message on, and an unticked box turns it off', () => {
  const globalconfig = { tokencontroller: { showReadyMessage: 'true' } };
  const on = game({ globalconfig });
  assert.equal(on.tcState().config.showReadyMessage, true);
  globalconfig.tokencontroller = { showReadyMessage: '' };
  const off = game({ state: on.sandbox.state, globalconfig });
  assert.equal(off.tcState().config.showReadyMessage, false);
});

test('the Help handout switches language from its Languages table', () => {
  const api = game();
  const help = () =>
    api.sandbox.findObjs({ _type: 'handout', name: 'TokenController - Help' })[0].get('notes');
  assert.match(help(), /href="!tokencontroller set language fr"/);
  assert.match(help(), /Click a code to switch to that language/);
  api.command('!tokencontroller set language fr');
  assert.equal(api.tcState().config.language, 'fr');
  // The language in use gets the primary (bold) button.
  assert.match(help(), /href="!tokencontroller set language fr" style="[^"]*font-weight:bold/);
  assert.doesNotMatch(
    help(),
    /href="!tokencontroller set language en-US" style="[^"]*font-weight:bold/
  );
  assertNoErrors(api);
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
  const api = game();
  const token = api.token({ name: 'Guard', left: 105 });
  for (const command of [
    '!tokencontroller',
    '!tokencontroller add East R5',
    '!tokencontroller start East',
    '!tokencontroller show East',
    '!tokencontroller status',
    '!tokencontroller set',
    '!tokencontroller set showReadyMessage on',
    '!tokencontroller help',
    '!tokencontroller record Rec',
    '!tokencontroller examples',
    '!tokencontroller start Nowhere',
    '!tokencontroller set interval nonsense',
  ]) {
    api.command(command, [token]);
  }
  const again = game({ state: api.sandbox.state });
  const texts = [...api.chat, ...again.chat].map((c) => c.text.replace(/^\/w (gm|"[^"]*") /, ''));
  for (const handout of api.sandbox.findObjs({ _type: 'handout' })) {
    texts.push(handout.get('notes'));
  }
  assert.ok(texts.length > 12);
  for (const text of texts) {
    const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
    assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
    assert.match(first[2], /background(-color|-image)?:/, text.slice(0, 120));
    assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
  }
});

test('every button fills a table cell, so buttons line up and share a size', () => {
  const api = game();
  const token = api.token({ name: 'Guard', left: 105 });
  for (const command of [
    '!tokencontroller add East R5',
    '!tokencontroller start East',
    '!tokencontroller record Rec',
    '!tokencontroller',
    '!tokencontroller show East',
    '!tokencontroller set',
    '!tokencontroller remove East',
  ]) {
    api.command(command, [token]);
  }
  const again = game({ state: api.sandbox.state });
  const texts = [...api.chat, ...again.chat].map((c) => c.text);
  for (const handout of api.sandbox.findObjs({ _type: 'handout' })) {
    texts.push(handout.get('notes'));
  }
  let buttons = 0;
  for (const text of texts) {
    // Buttons run a command or open a handout; other links (credits) are text links
    const pattern =
      /(<td\b[^>]*>)?<a href="(![^"]*|http:\/\/journal\.roll20\.net[^"]*)" style="([^"]*)"/g;
    for (const match of text.matchAll(pattern)) {
      buttons += 1;
      assert.ok(match[1], `button ${match[2]} is not the only content of a table cell`);
      assert.match(match[3], /display:block/, `button ${match[2]} does not fill its cell`);
      assert.doesNotMatch(match[3], /inline-block/, match[2]);
    }
  }
  assert.ok(buttons > 60, `only ${buttons} buttons checked`);
  // Settings: every value button has one fixed width (one column), every
  // button in the card one height, and long values wrap, never cut short
  api.command('!tokencontroller set');
  const settings = api.chat.at(-1).text;
  const widths = new Set(
    [...settings.matchAll(/<td style="[^"]*width:(\d+px)"><table/g)].map((m) => m[1])
  );
  assert.deepEqual([...widths], ['120px']);
  const heights = new Set(
    [...settings.matchAll(/<td[^>]*style="[^"]*height:([\d.]+em)[^"]*"><a /g)].map((m) => m[1])
  );
  assert.equal(heights.size, 1, `one height: ${[...heights]}`);
  assert.doesNotMatch(settings, /…|text-overflow|white-space:nowrap/);
  // Each button is a one-cell table of its own, so a tall row cannot stretch it;
  // every button table and cell sets border:none (Roll20 frames handout tables)
  assert.match(
    settings,
    /<table style="[^"]*border-spacing:0[^"]*border:none"><tr><td style="[^"]*height:/
  );
  const deck = api.sandbox
    .findObjs({ _type: 'handout', name: 'TokenController - Command Deck' })[0]
    .get('notes');
  for (const tag of deck.matchAll(/<(table|td)\b[^>]*style="([^"]*)"/g)) {
    assert.match(tag[2], /border:(none|1px solid)/, `${tag[1]} without a border rule`);
  }
  // The main menu: one height for every button
  api.command('!tokencontroller');
  const menuHeights = new Set(
    [...api.chat.at(-1).text.matchAll(/<td[^>]*style="[^"]*height:([\d.]+em)/g)].map((m) => m[1])
  );
  assert.equal(menuHeights.size, 1, `one height: ${[...menuHeights]}`);
  assertNoErrors(api);
});

test('a route with a fixed start moves its tokens there, until it is cleared', () => {
  const api = game();
  const marker = api.token({ name: 'Marker', left: 385, top: 315, rotation: 90 });
  const guard = api.token();
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller route East start here');
  assert.match(api.lastChat(), /Select exactly one token/);
  api.command('!tokencontroller route East start here', [marker]);
  api.command('!tokencontroller start East', [guard]);
  assert.deepEqual(at(guard), [385, 315]);
  assert.equal(guard.attrs.rotation, 90);

  const elsewhere = api.token({ name: 'Stranger', _pageid: 'page2' });
  api.command('!tokencontroller start East', [elsewhere]);
  assert.match(api.lastChat(), /the fixed start of "East" is on another page/);

  api.command('!tokencontroller route East start clear');
  const late = api.token({ name: 'Late' });
  api.command('!tokencontroller start East', [late]);
  assert.deepEqual(at(late), [105, 105]);
  assertNoErrors(api);
});

test('wrong route options, names and codes are refused and change nothing', () => {
  const api = game();
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller add West L5');
  const before = JSON.stringify(api.tcState().routes);
  const refused = [
    ['route East mode sideways', /"sideways" is not a valid value for mode/],
    ['route East colour red', /colour/],
    ['route East', /Give a route, an option and a value/],
    ['rename East | West', /already a route called "West"/],
    ['add East R1', /already a route called "East"/],
    ['edit East R200', /The step "R200" is too long/],
    ['dance', /Unknown command "dance"/],
  ];
  for (const [command, reply] of refused) {
    api.chat.length = 0;
    api.command(`!tokencontroller ${command}`);
    assert.match(api.allChat(), reply, command);
  }
  assert.equal(JSON.stringify(api.tcState().routes), before);
  assertNoErrors(api);
});

test('step codes can hide a token, turn it and make it wait', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller set facing up');
  api.command('!tokencontroller add Sneak SR0WR1L1');
  api.command('!tokencontroller start Sneak', [guard]);
  api.advance(2000);
  assert.equal(guard.attrs.layer, 'gmlayer');
  api.advance(2000);
  assert.equal(guard.attrs.rotation, 90);
  api.advance(2000);
  assert.deepEqual(at(guard), [105, 105], 'waits');
  api.advance(2000);
  assert.deepEqual(at(guard), [175, 105]);
  assertNoErrors(api);
});

test('a token keeps its rotation on a turning step while Turn Tokens is off', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller add Look R0');
  api.command('!tokencontroller start Look', [guard]);
  api.advance(2000);
  assert.equal(guard.attrs.rotation, 0);
  assertNoErrors(api);
});

test('a run-once patrol that turns back at a wall ends where it started', () => {
  const api = game();
  addWall(api, 210, 0, 420);
  const guard = api.token();
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller route East mode once');
  api.command('!tokencontroller set wallMode turn');
  api.command('!tokencontroller start East', [guard]);
  api.advance(2000);
  assert.deepEqual(at(guard), [175, 105]);
  api.advance(6000);
  assert.deepEqual(at(guard), [105, 105]);
  assert.deepEqual(Object.keys(api.tcState().patrols), []);
  assertNoErrors(api);
});

test('dragging a patrol ends it when Dragging a Patrol is set to stop', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller set manualMove stop');
  api.command('!tokencontroller add East R5');
  api.command('!tokencontroller start East', [guard]);
  api.drag(guard, 175, 385);
  assert.deepEqual(Object.keys(api.tcState().patrols), []);
  api.advance(4000);
  assert.deepEqual(at(guard), [175, 385]);
  assertNoErrors(api);
});

test('a token dragged inside a bounce area bounces on from where it was dropped', () => {
  const api = game();
  const room = api.add('pathv2', {
    _pageid: 'page1',
    shape: 'rec',
    points: JSON.stringify([
      [0, 0],
      [420, 280],
    ]),
    x: 280,
    y: 210,
  });
  api.command('!tokencontroller bounce Pen', [room]);
  const goat = api.token({ name: 'Goat', left: 105, top: 105 });
  api.command('!tokencontroller start Pen', [goat]);
  api.drag(goat, 385, 245);
  api.advance(2000);
  const [x, y] = at(goat);
  assert.notDeepEqual([x, y], [385, 245], 'still moving');
  assert.ok(Math.abs(x - 385) <= 71 && Math.abs(y - 245) <= 71, `jumped to ${x},${y}`);
  assertNoErrors(api);
});

test('dragging a follower in formation gives it a new place', () => {
  const api = game();
  const leader = api.token({ name: 'Captain' });
  const cart = api.token({ name: 'Cart', left: 105, top: 175 });
  api.command('!tokencontroller set followMode formation');
  api.command('!tokencontroller follow Captain', [cart]);
  api.drag(cart, 175, 175);
  api.drag(leader, 455, 315);
  assert.deepEqual(at(cart), [525, 385]);
  assertNoErrors(api);
});

test('other Mods can start, stop and watch patrols through the API', () => {
  const api = game();
  const guard = api.token();
  const tc = api.sandbox.TokenController;
  const moves = [];
  tc.ObserveTokenChange(() => {
    throw new Error('bad observer');
  });
  tc.ObserveTokenChange((token, prev) => moves.push([prev.left, token.get('left')]));
  api.command('!tokencontroller add East R5');
  assert.equal(tc.start(guard.id, 'Nowhere'), false);
  assert.equal(tc.start('no-token', 'East'), false);
  assert.equal(tc.routeOf(guard.id), null);
  assert.equal(tc.start(guard.id, 'East'), true);
  assert.equal(tc.routeOf(guard.id), 'East');
  api.advance(2000);
  assert.deepEqual(moves, [[105, 175]]);
  assert.ok(api.logs.some((l) => /observer failed: bad observer/.test(l)));
  assert.equal(tc.reset(guard.id), true);
  assert.deepEqual(at(guard), [105, 105]);
  assert.equal(tc.stop(guard.id), false);
  tc.start(guard.id, 'East');
  assert.equal(tc.stop(guard.id), true);
});

test('works with TokenMod and Hexploration when they are installed', () => {
  let tokenModMoved;
  const revealed = [];
  const api = game({
    setup: ({ sandbox }) => {
      sandbox.TokenMod = { ObserveTokenChange: (fn) => (tokenModMoved = fn) };
      sandbox.Hexploration = {
        revealAround: (token, prev) => revealed.push([token.id, prev.left]),
      };
    },
  });
  const leader = api.token({ name: 'Leader' });
  const follower = api.token({ name: 'Follower', left: 35 });
  api.command('!tokencontroller follow Leader', [follower]);
  // TokenMod moves the leader: Roll20 raises no change event for that
  const prev = { ...leader.attrs };
  leader.attrs.left = 175;
  tokenModMoved(leader, prev);
  assert.deepEqual(at(follower), [105, 105]);

  revealed.length = 0;
  api.command('!tokencontroller add Down D3');
  api.command('!tokencontroller start Down', [leader]);
  api.advance(2000);
  assert.ok(revealed.some(([id, left]) => id === leader.id && left === 175));
  assertNoErrors(api);
});

test('recordings can be undone, listed, cancelled and go with their token', () => {
  const api = game();
  const guard = api.token();
  api.command('!tokencontroller record Rounds');
  assert.match(api.lastChat(), /Select exactly one token/);
  api.command('!tokencontroller record Rounds', [guard]);
  const id = Object.keys(api.tcState().recordings)[0];
  api.command(`!tokencontroller record #${id} save`);
  assert.match(api.lastChat(), /Nothing has been recorded yet/);
  api.command(`!tokencontroller record #${id} R 2`);
  api.command(`!tokencontroller record #${id} undo`);
  assert.deepEqual(at(guard), [175, 105]);
  api.command(`!tokencontroller record #${id} S`);
  assert.equal(guard.attrs.layer, 'gmlayer');
  api.command(`!tokencontroller record #${id} undo`);
  assert.equal(guard.attrs.layer, 'objects');

  api.command('!tokencontroller record Again', [guard]);
  assert.match(api.lastChat(), /Guard is already being recorded/);
  for (const command of ['record status', `record #${id}`]) {
    api.command(`!tokencontroller ${command}`);
    assert.match(api.lastChat(), /Rounds/, command);
  }
  api.command(`!tokencontroller record #${id} cancel`);
  assert.deepEqual({ ...api.tcState().recordings }, {});

  api.command('!tokencontroller record Rounds', [guard]);
  guard.remove();
  assert.deepEqual({ ...api.tcState().recordings }, {});
  assert.deepEqual({ ...api.tcState().routes }, {});
  assertNoErrors(api);
});

test('removing a leader from the map frees its followers', () => {
  const api = game();
  const leader = api.token({ name: 'Leader' });
  const follower = api.token({ name: 'Follower', left: 35 });
  api.command('!tokencontroller leader', [leader]);
  api.command('!tokencontroller follow Leader', [follower]);
  leader.remove();
  assert.deepEqual({ ...api.tcState().follows }, {});
  assert.deepEqual({ ...api.tcState().leaders }, {});
  assertNoErrors(api);
});

test('calibrating lines the grid up with a token, and can be undone', () => {
  const api = game();
  const token = api.token({ left: 112, top: 112 });
  api.command('!tokencontroller calibrate');
  assert.match(api.lastChat(), /Select one or two tokens/);
  api.command('!tokencontroller calibrate', [token]);
  assert.match(api.lastChat(), /Grid calibrated/);
  assert.deepEqual({ ...api.tcState().calibrations.page1 }, { dx: 7, dy: 7, scale: 1 });
  const below = api.token({ left: 112, top: 252 });
  api.command('!tokencontroller calibrate', [token, below]);
  assert.match(api.lastChat(), /could not be used to calibrate/);
  api.command('!tokencontroller calibrate reset');
  assert.deepEqual({ ...api.tcState().calibrations }, {});
  assertNoErrors(api);
});

test('combat without on or off switches over, and warns when only the tracker counts', () => {
  const api = game();
  api.command('!tokencontroller combat');
  assert.equal(api.tcState().combat.manual, true);
  api.command('!tokencontroller combat');
  assert.equal(api.tcState().combat.manual, false);
  const before = api.chat.length;
  api.command('!tokencontroller set combatDetection manual');
  api.command('!tokencontroller combat');
  const withoutWarning = api.chat.length - before;
  api.command('!tokencontroller set combatDetection tracker');
  api.command('!tokencontroller combat');
  assert.equal(api.chat.length - before - withoutWarning, withoutWarning + 1);
  assertNoErrors(api);
});

test('a restart drops patrols whose tokens are gone, and says so', () => {
  const first = game();
  first.command('!tokencontroller add East R5');
  first.command('!tokencontroller start East', [first.token()]);
  const saved = JSON.parse(JSON.stringify(first.sandbox.state));
  const second = game({ state: saved });
  assert.match(second.allChat(), /Patrols forgotten because their tokens no longer exist: 1/);
  assert.deepEqual({ ...second.tcState().patrols }, {});
  assert.equal(Object.values(second.tcState().routes)[0].name, 'East');
  assertNoErrors(second);
});

test('upgrading a v4 game with its own Pixels Per Unit explains the setting is gone', () => {
  const storedVariables = { paths: [], activeTokenPaths: [], tokenMemory: [], pathDrafts: [] };
  const api = game({
    state: {
      TokenController: {
        schemaVersion: '4.0.1',
        storedVariables: { ...storedVariables, unitPx: 50 },
      },
    },
  });
  assert.match(api.allChat(), /old Pixels Per Unit setting is no longer used/);
  assertNoErrors(api);
});

test('the status card gives the cell size on every kind of grid', () => {
  for (const grid_type of ['square', 'hex', 'hexr', 'isometric', 'dimetric']) {
    const api = game({ page: { grid_type } });
    api.command('!tokencontroller status');
    assert.match(api.lastChat(), /\d+ px/, grid_type);
    assertNoErrors(api);
  }
});
