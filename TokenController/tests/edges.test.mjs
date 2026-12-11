// What a GM sees when something is missing, mistyped, out of date or broken,
// and the less travelled commands: the built bundle in the Roll20 stub.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { pathToRings } from '../src/drawings.js';
import { createSandbox } from './roll20-stub.mjs';

/**
 * Creates a ready game.
 *
 * @param {object} [options] Sandbox options.
 * @returns {object} Sandbox API, with say() for TokenController's own command.
 */
function game(options) {
  const api = createSandbox(options);
  api.ready();
  api.say = (text, selected, player) => {
    api.chat.length = 0;
    api.command(`!tokencontroller ${text}`, selected, player);
    return api.allChat();
  };
  return api;
}

const errorsIn = (api) => api.logs.filter((line) => /ERROR|failed/i.test(line));
const routeNamed = (api, name) => Object.values(api.tcState().routes).find((r) => r.name === name);

test('a command with something missing says what it needs', () => {
  const api = game();
  api.say('add East R5');
  const before = JSON.stringify(api.tcState().routes);
  for (const [command, reply] of [
    ['add East', /Give a name and a step code/],
    ['add #5 R5', /No route name given/],
    ['add "" R5', /No route name given/],
    ['edit East', /Give a route and a new step code/],
    ['edit East Q', /does not understand|"Q"/],
    ['edit Nowhere R5', /no route called "Nowhere"/],
    ['rename East', /Give a route and its new name/],
    ['copy East', /Give a route and/],
    ['copy Nowhere Else', /no route called "Nowhere"/],
    ['export Nowhere', /no route called "Nowhere"/],
    ['show', /No route name given/],
    ['stop Nowhere', /no route called "Nowhere"/],
    ['reset Nowhere', /no route called "Nowhere"/],
    ['set colour red', /no setting called "colour"/],
    ['import {"name":"East"}', /not .*export/i],
    ['import nonsense', /not .*export/i],
  ]) {
    assert.match(api.say(command), reply, command);
  }
  assert.equal(JSON.stringify(api.tcState().routes), before);
  assert.deepEqual(errorsIn(api), []);
});

test('a command that needs tokens says so when none are selected, or the IDs are gone', () => {
  const api = game();
  api.say('add East R5');
  for (const command of ['start East', 'stop', 'reset', 'lock', 'unlock', 'leader', 'unfollow']) {
    assert.match(api.say(command), /No tokens selected/, command);
  }
  for (const command of ['start East', 'stop', 'reset', 'lock', 'unlock']) {
    assert.match(api.say(`${command} --ids gone1;gone2`), /gone1, gone2/, command);
    assert.match(api.say(`${command} --ids`), /IDs/, command);
  }
  assert.match(api.say('follow'), /No leader/i);
  assert.match(api.say('follow Nobody'), /No token called "Nobody"/);
  const guards = [api.token(), api.token()];
  assert.match(api.say('leader', guards), /Select exactly one token/);
  api.say('leader', [guards[0]]);
  assert.match(api.say('follow', [guards[0]]), /No tokens selected/, 'not its own leader');
  assert.deepEqual(errorsIn(api), []);
});

test('a setting typed without a value shows the settings, or the languages', () => {
  const api = game();
  assert.match(api.say('set language'), /en-US.*he.*zh-TW|zh-TW.*en-US.*he/);
  assert.match(api.say('set interval'), /Follow Mode/);
  assert.equal(api.tcState().config.interval, 2000);
});

test('one route can be exported, and an import skips what it cannot use', () => {
  const api = game();
  api.say('add East R5');
  api.say('add West L5');
  const reply = api.say('export East');
  assert.match(reply, /"name":"East"/);
  assert.doesNotMatch(reply, /West/);
  // Already there, not a route at all, without a name, and with a bad code
  assert.match(
    api.say('import [{"name":"East","path":"R1"},7,{"path":"R1"},{"name":"Bad","path":"Q"}]'),
    /0.*4/s
  );
  assert.deepEqual(
    Object.values(api.tcState().routes).map((r) => r.name),
    ['East', 'West']
  );
});

test('drawings that are no use as a route or an area are refused', () => {
  const api = game();
  const drawing = (points, shape = 'pol') =>
    api.add('pathv2', { _pageid: 'page1', shape, points, x: 300, y: 300 });
  const line = drawing('[[0,0],[140,0]]');
  const dot = drawing('[[0,0]]');
  const broken = drawing('not JSON');
  for (const bad of [dot, broken]) {
    assert.match(api.say('draw Road', [bad]), /drawing/i);
    assert.match(api.say('bounce Pen', [bad]), /corners|area/i);
  }
  assert.match(api.say('bounce Pen', [line]), /corners|area/i);
  assert.match(api.say('draw', [line]), /No route name given/);
  assert.match(api.say('bounce', [line]), /No route name given/);
  assert.deepEqual({ ...api.tcState().routes }, {});
  // Deleted since it was selected
  assert.match(api.say('draw Road', [{ _id: 'gone', _type: 'path' }]), /Select exactly one/);
  assert.deepEqual(errorsIn(api), []);
});

test('ellipses and Legacy freehand drawings make routes that follow their shape', () => {
  const api = game();
  const ellipse = api.add('pathv2', {
    _pageid: 'page1',
    shape: 'eli',
    points: '[[0,0],[280,140]]',
    x: 490,
    y: 350,
  });
  api.say('draw Pond', [ellipse]);
  const { points, mode } = routeNamed(api, 'Pond');
  assert.equal(mode, 'loop');
  for (const { x, y } of points) {
    assert.ok(Math.abs(((x - 490) / 140) ** 2 + ((y - 350) / 70) ** 2 - 1) < 0.05, `${x},${y}`);
  }

  const freehand = api.add('path', {
    _pageid: 'page1',
    _path: '[["M",0,0],["Q",70,140,140,0],["C",140,70,280,70,280,0]]',
    left: 350,
    top: 350,
    width: 280,
    height: 70,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
  });
  api.say('draw Wiggle', [freehand]);
  const wiggle = routeNamed(api, 'Wiggle').points;
  assert.deepEqual([wiggle[0].x, wiggle.at(-1).x], [210, 490]);
  // The bend dips half way to its control point
  assert.ok(Math.max(...wiggle.map((p) => p.y)) > 375);
  assert.deepEqual(errorsIn(api), []);
});

test('a curve passes through its ends and half way between its control points', () => {
  const props = { left: 50, top: 50, width: 100, height: 100, scaleX: 1, scaleY: 1, rotation: 0 };
  const near = (ring, x, y) => ring.some((p) => Math.hypot(p[0] - x, p[1] - y) < 0.01);
  const rings = pathToRings({
    ...props,
    type: 'path',
    _path: '[["M",0,0],["Q",50,100,100,0],"junk",["M",0,50],["C",0,100,100,100,100,50]]',
  });
  assert.equal(rings.length, 2);
  assert.ok(near(rings[0], 50, 50) && near(rings[0], 100, 0));
  assert.ok(near(rings[1], 50, 87.5) && near(rings[1], 100, 50));
  assert.deepEqual(pathToRings({ ...props, type: 'path', _path: '{}' }), []);
});

test('the token list can be kept to one route, and names what each token is doing', () => {
  const api = game();
  api.say('add East R5');
  api.say('add West L5');
  const guard = api.token({ name: 'Guard' });
  const thief = api.token({ name: 'Thief', left: 875 });
  const dog = api.token({ name: 'Dog' });
  const statue = api.token({ name: 'Statue' });
  api.say('start East', [guard]);
  api.say('start West', [thief]);
  api.say('leader', [guard]);
  api.say('follow', [dog]);
  api.say('lock', [statue]);
  const all = api.say('list tokens');
  for (const text of ['Guard', 'Thief', 'following Guard', 'Statue']) {
    assert.match(all, new RegExp(text, 'i'));
  }
  const east = api.say('list tokens East');
  assert.match(east, /Guard/);
  assert.doesNotMatch(east, /Thief/);
});

test('a long list of tokens is cut short', () => {
  const api = game();
  api.say('add East R5');
  const crowd = Array.from({ length: 33 }, (_, i) => api.token({ name: `Rat${i + 1}` }));
  const reply = api.say('start East', crowd);
  assert.match(reply, /Rat30, and 3 more/);
  assert.doesNotMatch(reply, /Rat31/);
});

test('removing a route with --ids stops the tokens and keeps the route', () => {
  const api = game();
  api.say('add East R5');
  const guard = api.token();
  api.say('start East', [guard]);
  api.say(`remove --ids ${guard.id}`);
  assert.deepEqual(Object.keys(api.tcState().patrols), []);
  assert.ok(routeNamed(api, 'East'));
});

test('a recording asks for a name, and keeps going when its name is taken', () => {
  const api = game();
  const guard = api.token();
  assert.match(api.say('record'), /no recording|nothing is being recorded/i);
  assert.match(api.say('record "#"', [guard]), /No route name given/);
  api.say('record Rounds', [guard]);
  const id = Object.keys(api.tcState().recordings)[0];
  api.say(`record #${id} R`);
  api.say('add Rounds D1');
  assert.match(api.say(`record #${id} save`), /already a route called "Rounds"/);
  assert.ok(api.tcState().recordings[id], 'the recording is not lost');
  api.say('remove Rounds confirm');
  api.say(`record #${id} save`);
  assert.equal(routeNamed(api, 'Rounds').code, 'R1');
});

test('old recording buttons say the token has gone', () => {
  const api = game();
  const guard = api.token();
  api.say('record Rounds', [guard]);
  const id = Object.keys(api.tcState().recordings)[0];
  // Deleted while the sandbox was down, so no event
  api.objects.delete(guard.id);
  assert.match(api.say(`record #${id} R`), /"Rounds" no longer exists|no longer/);
  assert.deepEqual({ ...api.tcState().recordings }, {});
});

test('the version 4 list, draft and setting commands find their version 5 places', () => {
  const api = game();
  const guard = api.token({ name: 'Guard' });
  const tc = (text, selected) => {
    api.chat.length = 0;
    api.command(`!tc ${text}`, selected);
    return api.allChat();
  };
  tc('add Old Road R2');
  tc('start Old Road', [guard]);
  assert.match(tc('list paths Old Road'), /Randomise start|Random Start/i);
  assert.match(tc('list tokens'), /Guard/);
  assert.match(tc('list draft'), /no recording|nothing is being recorded/i);
  assert.match(tc('draft'), /no recording|nothing is being recorded/i);
  assert.match(tc('list vars'), /Status/);
  assert.match(tc('usage'), /Commands/);
  assert.match(tc('set'), /Follow Mode/);
  tc('pathinterval Old Road 4');
  tc('maxtokens Old Road 3');
  tc('cycle Old Road');
  tc('randomstart Old Road');
  const route = routeNamed(api, 'Old Road');
  assert.deepEqual(
    [route.interval, route.maxTokens, route.mode, route.randomStart],
    [4000, 3, 'loop', true]
  );
  tc('cycle Old Road');
  assert.equal(routeNamed(api, 'Old Road').mode, 'pingpong');
  tc('unit 3');
  assert.equal(api.tcState().config.buttonStep, 3);
  tc('combat');
  assert.equal(api.tcState().config.combatBehaviour, 'step');
  tc('duplicate Old Road Copy');
  assert.equal(routeNamed(api, 'Copy').code, 'R2');
  assert.match(tc('exportpaths'), /"Old Road"/);
  tc('reset');
  assert.deepEqual(Object.keys(api.tcState().patrols), [], 'reset alone resets every token');
  assert.match(tc('pathinterval Nowhere 4'), /no route called "Nowhere"/);
  assert.deepEqual(errorsIn(api), []);
});

test('a token on a page that has gone cannot start, and one that loses its page waits', () => {
  const api = game();
  api.say('add East R5');
  const lost = api.token({ name: 'Lost', _pageid: 'gone' });
  assert.match(api.say('start East', [lost]), /The page could not be found/);
  const guard = api.token();
  api.say('start East', [guard]);
  guard.attrs._pageid = 'gone';
  api.advance(4000);
  assert.equal(guard.attrs.left, 105);
  assert.deepEqual(errorsIn(api), []);
});

test('routes that start on, or were drawn on, another page are refused there', () => {
  const api = game();
  api.add('page', { ...api.sandbox.getObj('page', 'page1').attrs, _id: 'page2', name: 'Cellar' });
  const guard = api.token();
  const rat = api.token({ name: 'Rat', _pageid: 'page2' });
  const line = api.add('pathv2', {
    _pageid: 'page1',
    shape: 'pol',
    points: '[[0,0],[140,0]]',
    x: 300,
    y: 300,
  });
  api.say('draw Road', [line]);
  api.say('add East R5');
  api.say('route East start set', [guard]);
  assert.match(api.say('start Road', [rat]), /Rat cannot start: "Road" was drawn on another page/);
  assert.match(api.say('start East', [rat]), /Rat cannot start: .*on another page/);
  assert.deepEqual(Object.keys(api.tcState().patrols), []);
});

test('a GM with no page of their own gets the status of the page players are on', () => {
  const api = game();
  api.add('page', { ...api.sandbox.getObj('page', 'page1').attrs, _id: 'page2', name: 'Cellar' });
  api.sandbox.getObj('player', 'gm1').attrs._lastpage = '';
  assert.match(api.say('status'), /Map/);
  api.campaign.attrs.playerspecificpages = { gm1: 'page2' };
  assert.match(api.say('status'), /Cellar/);
});

test('a broken command is logged and the GM told, and the next one works', () => {
  const api = game();
  const { getObj } = api.sandbox;
  api.sandbox.getObj = (type, id) => {
    if (type === 'page') {
      throw new Error('Roll20 hiccup');
    }
    return getObj(type, id);
  };
  assert.match(api.say('status'), /Something went wrong/);
  assert.ok(errorsIn(api).some((line) => line.includes('Roll20 hiccup')));
  api.sandbox.getObj = getObj;
  assert.match(api.say('status'), /Map/);
});

test('a patrol that breaks is stopped without stopping the others', () => {
  const api = game();
  api.say('add East R5');
  const bad = api.token({ name: 'Bad' });
  const good = api.token({ name: 'Good' });
  api.say('start East', [bad, good]);
  bad.set = () => {
    throw new Error('token is broken');
  };
  api.advance(4000);
  assert.deepEqual(Object.keys(api.tcState().patrols), [good.id]);
  assert.equal(good.attrs.left, 245);
  assert.ok(errorsIn(api).some((line) => line.includes('token is broken')));
});

test('a Hexploration that breaks does not stop patrols', () => {
  const api = game({
    setup: ({ sandbox }) => {
      sandbox.Hexploration = {
        revealAround: () => {
          throw new Error('no hexes');
        },
      };
    },
  });
  api.say('add East R5');
  const guard = api.token();
  api.say('start East', [guard]);
  api.advance(4000);
  assert.equal(guard.attrs.left, 245);
  assert.ok(errorsIn(api).some((line) => line.includes('no hexes')));
});

test('damaged saved data is dropped, and what is sound is kept', () => {
  const api = game();
  api.say('add East R5');
  const line = api.add('pathv2', {
    _pageid: 'page1',
    shape: 'pol',
    points: '[[0,0],[140,0]]',
    x: 300,
    y: 300,
  });
  api.say('draw Road', [line]);
  const saved = JSON.parse(JSON.stringify(api.sandbox.state));
  const s = saved.TokenController;
  const road = Object.values(s.routes).find((r) => r.name === 'Road');
  const east = Object.values(s.routes).find((r) => r.name === 'East');
  road.points.push('junk', { x: 'far' }, { wait: 2 }, { stealth: true });
  east.start = { pageId: 'page1', left: 'left', top: 5 };
  s.routes.noName = { id: 'noName', kind: 'code', code: 'R1' };
  s.routes.noPoints = { id: 'noPoints', name: 'None', kind: 'waypoints', points: 'x' };
  s.routes.junk = 7;
  s.config.interval = 'soon';
  s.config.wallMode = 'maybe';
  const after = game({ state: saved });
  assert.deepEqual(
    Object.values(after.tcState().routes)
      .map((r) => r.name)
      .sort(),
    ['East', 'Road']
  );
  assert.equal(routeNamed(after, 'East').start, null);
  assert.deepEqual(
    [...routeNamed(after, 'Road').points.slice(-2)].map((p) => ({ ...p })),
    [{ wait: 2 }, { stealth: true }]
  );
  assert.equal(after.tcState().config.interval, 2000);
  assert.equal(after.tcState().config.wallMode, 'ignore');
  assert.deepEqual(errorsIn(after), []);

  for (const junk of ['junk', 7, [], { schemaVersion: s.schemaVersion, routes: 'x', patrols: 4 }]) {
    const again = game({ state: { TokenController: junk } });
    assert.deepEqual({ ...again.tcState().routes }, {});
    assert.match(again.say(''), /Routes/);
    assert.deepEqual(errorsIn(again), []);
  }
});

test('a damaged turn order is not a fight', () => {
  const api = game();
  api.say('add East R5');
  const guard = api.token();
  api.say('start East', [guard]);
  api.campaign.attrs.initiativepage = 'page1';
  for (const order of ['not JSON', '{}', '']) {
    const from = guard.attrs.left;
    api.campaign.attrs.turnorder = order;
    api.advance(2000);
    assert.equal(guard.attrs.left, from + 70, order);
  }
});

test('followers stay put on another page or when locked, and deleted ones are forgotten', () => {
  const api = game();
  const leader = api.token({ name: 'Leader' });
  const away = api.token({ name: 'Away', left: 35 });
  const held = api.token({ name: 'Held', left: 35 });
  const near = api.token({ name: 'Near', left: 35 });
  api.say('set followMode formation');
  api.say('leader', [leader]);
  api.say('follow', [away, held, near]);
  away.attrs._pageid = 'page2';
  api.say('lock', [held]);
  api.drag(leader, 175, 105);
  assert.deepEqual(
    [away, held, near].map((tok) => tok.attrs.left),
    [35, 35, 105]
  );
  // Deleted while the sandbox was down, so no event
  api.objects.delete(near.id);
  api.drag(leader, 245, 105);
  assert.equal(api.tcState().follows[near.id], undefined);
});

test('rebuilding the handouts makes them again', () => {
  const api = game();
  for (const handout of api.sandbox.findObjs({ _type: 'handout' })) {
    handout.remove();
  }
  assert.match(api.say('journal rebuild'), /TokenController - Help/);
  assert.equal(api.sandbox.findObjs({ _type: 'handout' }).length, 2);
});

test('random start puts each token somewhere along the route', () => {
  const api = game({
    setup: ({ sandbox }) => (sandbox.Math = Object.create(Math, { random: { value: () => 0.99 } })),
  });
  api.say('add East R5');
  api.say('route East random on');
  const guard = api.token();
  api.say('start East', [guard]);
  assert.equal(guard.attrs.left, 105 + 5 * 70);
});

test('ordinary chat and other Mods’ commands are ignored', () => {
  const api = game();
  api.chat.length = 0;
  api.command('!tokencontrollers add East R5');
  api.command('hello');
  assert.deepEqual(api.chat, []);
});
