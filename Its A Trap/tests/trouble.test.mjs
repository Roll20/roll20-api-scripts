// When things go wrong or are gone: refused activations, waits that outlive
// a restart, deleted lines and tokens, damaged data, companion Mods that
// fail, commands that name nothing, and what blocks sight and movement.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';

import {
  addCreature,
  addPath,
  addRect,
  addTrap,
  listen,
  sentCommands,
  start,
  useTestTheme,
} from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const line = [
  [0, 0],
  [140, 0],
];

/** Adds a Jumpgate drawing. */
function addPathV2(api, shape, points, attrs = {}) {
  return api.add('pathv2', {
    _pageid: 'page1',
    layer: 'gmlayer',
    shape,
    points: typeof points === 'string' ? points : JSON.stringify(points),
    x: 350,
    y: 350,
    rotation: 0,
    fill: '#ff0000',
    ...attrs,
  });
}

test('activate says why a trap did not go off', () => {
  const api = start();
  useTestTheme(api);
  const { activate } = api.sandbox.ItsATrap;
  const trap = addTrap(api);
  const reason = (...args) => activate(...args).reason;
  assert.equal(reason('nothing'), 'notFound');
  assert.equal(reason(addCreature(api)), 'notATrap');
  assert.equal(reason(trap, { chain: [trap.id] }), 'loop');
  const chain = Array.from({ length: 10 }, (_, i) => `t${i}`);
  assert.equal(reason(trap, { chain }), 'tooDeep');
  assert.match(api.allChat(), /The chain at Pit is 10 traps deep/);
  trap.set('status_interdiction', true);
  assert.equal(reason(trap), 'disabled');
  assert.equal(activate(trap, { force: true }).ok, true);
});

test('a trap whose activation shape was deleted tells the GM', () => {
  const api = start();
  useTestTheme(api);
  const trap = addTrap(api, { config: { effectShape: ['gone'] } });
  api.sandbox.ItsATrap.activate(trap);
  assert.match(api.allChat(), /Pit: the activation shape gone no longer exists/);
});

/** Starts a game restarted while a trap's delay ran out (or had not yet). */
function restarted(restartDelayed, { due = 900_000, keepTrap = true } = {}) {
  const api = createSandbox({
    state: {
      ItsATrap: {
        schemaVersion: 1,
        settings: { restartDelayed },
        pending: { w1: { trapId: '-trap', due, source: 'manual', chain: [] } },
      },
    },
  });
  const events = listen(api);
  useTestTheme(api);
  if (keepTrap) {
    addTrap(api, { attrs: { _id: '-trap' } });
  }
  api.ready();
  return { api, events };
}

test('a delay that ran out during a restart fires, is dropped, or is listed for the GM', () => {
  const fired = restarted('activate');
  assert.deepEqual(
    fired.events.activated.map((e) => [e.activationId, e.delayed]),
    [['w1', true]]
  );
  const dropped = restarted('drop');
  assert.equal(dropped.events.activated.length, 0);
  assert.deepEqual(Object.keys(dropped.api.iatState().pending), []);
  const asked = restarted('ask');
  assert.equal(asked.events.activated.length, 0);
  assert.match(asked.api.allChat(), /!itsatrap pending fire w1/);
});

test('a delay still running after a restart fires when it is due', () => {
  const { api, events } = restarted('ask', { due: 1_005_000 });
  assert.equal(events.activated.length, 0);
  api.advance(6000);
  assert.equal(events.activated.length, 1);
});

test('a delayed trap deleted before it goes off is reported', () => {
  const { api, events } = restarted('activate', { keepTrap: false });
  assert.equal(events.activated.length, 0);
  assert.match(api.allChat(), /A delayed trap \(-trap\) was deleted before it went off/);
});

test('the GM fires or cancels a waiting trap once; a stale button says so', () => {
  for (const [verb, count] of [
    ['fire', 1],
    ['drop', 0],
  ]) {
    const { api, events } = restarted('ask');
    api.command(`!itsatrap pending ${verb} w1`);
    assert.equal(events.activated.length, count);
    assert.deepEqual(Object.keys(api.iatState().pending), []);
    api.clearChat();
    api.command(`!itsatrap pending ${verb} w1`);
    assert.equal(events.activated.length, count);
    assert.match(api.allChat(), /#FEE2E2|error|no longer/i);
  }
});

test('check lists everything a trap points at that is gone or wrong', () => {
  const api = start();
  const elsewhere = addPath(api, line, { _pageid: 'page2' });
  const area = addRect(api, 0, 0, 70, 70, { _pageid: 'page2' });
  const unfilled = addPath(api, line);
  const open = addPath(api, line, { fill: '#ff0000' });
  addTrap(api, {
    name: 'Broken',
    config: {
      delay: 2,
      stopAt: 'sideways',
      triggerPaths: ['goneLine', elsewhere.id],
      effectShape: ['goneShape', area.id, unfilled.id, open.id],
      ignores: ['goneToken'],
      apiTokens: ['goneTarget'],
      reveal: { art: ['goneArt'] },
      scenery: [{ op: 'hide', tokens: ['goneBridge'] }],
      triggers: ['goneTrap'],
    },
  });
  addTrap(api, { name: 'Empty', config: { triggerPaths: [], effectShape: [] } });
  addTrap(api, { name: 'Unreadable', config: '{oops' });
  api.command('!itsatrap check');
  for (const text of [
    /A trigger line \(goneLine\) no longer exists/,
    /A trigger line \(.+?\) is on another page/,
    /An activation shape \(goneShape\) no longer exists/,
    /An activation shape \(.+?\) is on another page/,
    /has no fill, so only its outline/,
    /is not closed, so only its outline/,
    /An ignored token \(goneToken\) no longer exists/,
    /A token chosen for actions \(goneTarget\)/,
    /A reveal artwork token \(goneArt\)/,
    /A scenery token \(goneBridge\)/,
    /A chained trap \(goneTrap\)/,
    /The trap has a delay/,
    /stopAt.*has a value that cannot be used/,
    /no lines are chosen/,
    /no shapes are chosen/,
    /cannot be read.*no earlier settings/,
  ]) {
    assert.match(api.allChat(), text);
  }
});

test('damaged saved settings do not stop the check', () => {
  const api = start();
  const trap = addTrap(api, { config: '{oops' });
  api.iatState().lastGood[trap.id] = '{also broken';
  api.command('!itsatrap check');
  assert.match(api.allChat(), /The last settings that worked are being used/);
});

test('check understands Jumpgate drawings', () => {
  const square = [
    [0, 0],
    [70, 0],
    [70, 70],
    [0, 0],
  ];
  for (const [shape, points, attrs, problem] of [
    ['rec', line, {}, null],
    ['eli', line, {}, null],
    ['pol', square, {}, null],
    ['pol', square.slice(0, 3), {}, null],
    ['pol', line, {}, /is not closed/],
    ['free', 'damaged', {}, /is not closed/],
    ['pol', square, { fill: 'transparent' }, /has no fill/],
    ['pol', square, { fill: '#ff000000' }, /has no fill/],
  ]) {
    const api = start({ jumpgate: true });
    const path = addPathV2(api, shape, points, attrs);
    addTrap(api, { config: { effectShape: [path.id] } });
    api.command('!itsatrap check');
    if (problem) {
      assert.match(api.allChat(), problem, `${shape} ${points}`);
    } else {
      assert.doesNotMatch(api.allChat(), /An activation shape/, `${shape} ${points}`);
    }
  }
});

test('choosing lines and shapes refuses what cannot be used', () => {
  const api = start();
  const trap = addTrap(api);
  const choose = (what, ...objects) => {
    api.clearChat();
    api.command(`!itsatrap set ${trap.id} ${what}`, objects);
    return api.allChat();
  };
  assert.match(choose('triggerPaths&&selectedLines', trap), /Select one or more lines/);
  assert.match(choose('effectShape&&selectedShapes', trap), /Select one or more filled shapes/);
  assert.match(choose('effectShape&&selectedShapes', addCreature(api)), /A graphic is selected/);
  const elsewhere = addRect(api, 0, 0, 70, 70, { _pageid: 'page2' });
  assert.match(choose('effectShape&&selectedShapes', elsewhere), /is on another page/);
  assert.equal(JSON.parse(trap.get('gmnotes')).effectShape, undefined);
});

test('sight: walls, range and square range decide what a token sees', () => {
  const api = start();
  const { filterTokens } = api.sandbox.LineOfSight;
  const trap = addTrap(api, { left: 350, top: 350 });
  const near = addCreature(api, { left: 490, top: 350 });
  const diagonal = addCreature(api, { left: 560, top: 560 });
  const ids = (...args) =>
    [...filterTokens(trap, [near, diagonal, undefined], ...args)].map((t) => t.id);
  assert.deepEqual(ids(), [near.id, diagonal.id]);
  assert.deepEqual(ids(150), [near.id], 'the diagonal is outside a circle');
  assert.deepEqual(ids(150, true), [near.id, diagonal.id], 'and inside a square');
  assert.deepEqual(ids(100, true), [near.id]);
  addPath(
    api,
    [
      [420, 0],
      [420, 400],
    ],
    { layer: 'walls' }
  );
  assert.deepEqual(ids(), [diagonal.id], 'a wall hides the nearest');
});

test('the distance to a trap is measured edge to edge, and to a line from the centre', () => {
  const api = start();
  const { getSearchDistance } = api.sandbox.ItsATrap;
  const hero = addCreature(api, { left: 35, top: 350 });
  assert.equal(getSearchDistance(hero, addTrap(api, { left: 245, top: 350 })), 10);
  const wall = addPath(api, [
    [175, 0],
    [175, 700],
  ]);
  assert.equal(getSearchDistance(hero, wall), 10);
  api.sandbox.getObj('page', 'page1').set('scale_number', '');
  assert.equal(getSearchDistance(hero, wall), 10, 'a page with no scale counts 5');
});

test('a trap is only spotted within its search distance, measured to its nearest line', async () => {
  const api = start();
  const seen = [];
  api.sandbox.ItsATrap.registerTheme({
    name: 'Homebrew',
    activateEffect() {},
    passiveSearch: (trap) => seen.push(trap.get('name')),
  });
  const wire = addPath(api, [
    [245, 0],
    [245, 700],
  ]);
  const config = { searchDist: 10 };
  addTrap(api, { name: 'Far', left: 1050, config: { ...config, triggerPaths: 'none' } });
  addTrap(api, {
    name: 'Wired',
    left: 1050,
    top: 490,
    config: { ...config, triggerPaths: [wire.id, 'gone'] },
  });
  const hero = addCreature(api, { left: 70, top: 350 });
  api.move(hero, 140, 350);
  await api.settle();
  assert.deepEqual(seen, ['Wired']);
});

test('spotting a trap draws no mark when the GM turned it off, and a circle that fails is reported', () => {
  const none = start();
  none.command('!itsatrap set-setting indicator none');
  const trap = addTrap(none);
  none.sandbox.ItsATrap.noticeTrap(trap, 'A pit!');
  assert.equal(none.pings.length, 0);
  assert.equal(none.ofType('path').length, 0);
  assert.equal(none.sandbox.ItsATrap.noticeTrap(trap, 'A pit!'), false, 'only once');

  const api = start();
  api.sandbox.createObj = () => {
    throw new Error('no path');
  };
  api.sandbox.ItsATrap.noticeTrap(addTrap(api), 'A pit!');
  assert.match(api.allChat(), /Could not draw the spotted-trap circle: no path/);
});

test('spotting a trap set to reveal shows it and its lines, and says what is gone', () => {
  const api = start();
  const wire = addPath(api, line);
  const art = addCreature(api, { name: 'Art', attrs: { layer: 'gmlayer' } });
  const trap = addTrap(api, {
    config: {
      triggerPaths: [wire.id, 'goneLine'],
      reveal: { art: [art.id, 'goneArt'], onDetect: true, layer: 'objects' },
    },
  });
  api.sandbox.ItsATrap.noticeTrap(trap, 'A wire!');
  assert.deepEqual(
    [trap, wire, art].map((o) => o.get('layer')),
    ['gmlayer', 'objects', 'objects']
  );
  assert.match(api.allChat(), /reveal artwork goneArt no longer exists/);
  assert.match(api.allChat(), /trigger line goneLine no longer exists/);
  wire.remove();
  api.command(`!itsatrap reset ${trap.id}`);
  assert.equal(art.get('layer'), 'gmlayer');
  assert.equal(api.iatState().reveals[trap.id], undefined);
});

test('resetting detection keeps what the trap showed when it went off', async () => {
  const api = start();
  useTestTheme(api);
  const trap = addTrap(api, { config: { reveal: { onActivate: true } } });
  api.sandbox.ItsATrap.activate(trap);
  await api.settle();
  api.command(`!itsatrap reset ${trap.id}`);
  assert.equal(trap.get('layer'), 'map');
  assert.equal(api.iatState().reveals[trap.id].length, 1);
});

test('scenery: sides that do not exist or cannot be set leave the token alone', () => {
  const thumb = 'https://files.d20.io/images/9/a/med.png?5';
  for (const [sides, side, problem, image] of [
    [[thumb, thumb], 3, /Bridge has no side 3 \(it has 2\)/],
    [[thumb, 'https://example.test/marketplace/1/thumb.png'], 2, /marketplace image/],
    [[thumb, '%E0%A4%A'], 2, /marketplace image/],
    [['x', encodeURIComponent(thumb)], 2, null, 'https://files.d20.io/images/9/a/thumb.png?5'],
  ]) {
    const api = start();
    useTestTheme(api);
    const bridge = addCreature(api, {
      name: 'Bridge',
      left: 1050,
      top: 1050,
      attrs: { sides: sides.join('|'), currentSide: 0 },
    });
    const before = bridge.get('imgsrc');
    const scenery = [{ op: 'side', side, tokens: [bridge.id, 'gone'] }];
    api.sandbox.ItsATrap.activate(addTrap(api, { config: { scenery } }));
    assert.equal(bridge.get('imgsrc'), image ?? before);
    assert.match(api.allChat(), /scenery token gone no longer exists/);
    if (problem) {
      assert.match(api.allChat(), problem);
    }
  }
});

test('scenery is shown on its layer, under the tokens on the map, and turned back on re-arm', () => {
  const api = start();
  useTestTheme(api);
  const at = { left: 1050, top: 1050 };
  const floor = addCreature(api, { ...at, attrs: { layer: 'gmlayer' } });
  const ogre = addCreature(api, { ...at, attrs: { layer: 'gmlayer' } });
  const bridge = addCreature(api, {
    ...at,
    attrs: { sides: 'a|https://files.d20.io/images/9/a/thumb.png?5', currentSide: 0 },
  });
  const image = bridge.get('imgsrc');
  const trap = addTrap(api, {
    config: {
      scenery: [
        { op: 'reveal', tokens: [floor.id], reset: true },
        { op: 'reveal', layer: 'objects', tokens: [ogre.id] },
        { op: 'side', side: 2, tokens: [bridge.id], reset: true },
      ],
    },
  });
  api.sandbox.ItsATrap.activate(trap);
  assert.deepEqual([floor.get('layer'), ogre.get('layer')], ['map', 'objects']);
  assert.deepEqual(api.order, [['back', floor.id]]);
  assert.equal(bridge.get('currentSide'), 1);
  api.command(`!itsatrap rearm ${trap.id}`);
  assert.deepEqual([floor.get('layer'), ogre.get('layer')], ['gmlayer', 'objects']);
  assert.deepEqual([bridge.get('currentSide'), bridge.get('imgsrc')], [0, image]);
});

test('a token just dropped on a trap does not set it off; moving it on does', () => {
  const api = start();
  useTestTheme(api);
  const events = listen(api);
  addTrap(api, { left: 350, top: 350 });
  const hero = api.addToken({ name: 'Hero', left: 70, top: 350 });
  api.move(hero, 350, 350);
  assert.equal(events.activated.length, 0);
  api.move(hero, 70, 350);
  api.advance(60_000);
  api.move(hero, 350, 350);
  assert.equal(events.activated.length, 1);
});

test('a token a trap ignores walks through; a GM-only trap does not stop anyone', () => {
  const api = start();
  useTestTheme(api);
  const events = listen(api);
  const guard = addCreature(api, { name: 'Guard' });
  const hero = addCreature(api, { name: 'Hero' });
  addTrap(api, { left: 350, config: { ignores: [guard.id], gmOnly: true } });
  addTrap(api, { name: 'No line', left: 350, config: { triggerPaths: ['gone'] } });
  api.move(guard, 700, 350);
  assert.equal(events.activated.length, 0);
  api.move(hero, 700, 350);
  assert.equal(events.activated.length, 1);
  assert.equal(hero.get('left'), 700);
});

test('a trap that stops tokens at its edge puts them there', () => {
  const api = start();
  useTestTheme(api);
  addTrap(api, { left: 350, config: { stopAt: 'edge' } });
  const hero = addCreature(api, { left: 70 });
  api.move(hero, 700, 350);
  assert.ok(hero.get('left') > 70 && hero.get('left') < 350, hero.get('left'));
});

test('a companion Mod that is missing or fails warns the GM and stops nothing', async () => {
  const fail = () => {
    throw new Error('broken');
  };
  for (const [globals, config, problem] of [
    [{}, { task: { name: 'Doors' } }, /TaskAutomation is not installed/],
    [
      { TaskAutomation: { start: fail } },
      { task: { name: 'Doors' } },
      /TaskAutomation failed: broken/,
    ],
    [{}, { condition: { name: 'Prone' } }, /Condition Tracker is not installed/],
    [
      { ConditionTracker: { apply: fail } },
      { condition: { name: 'Prone' } },
      /Condition Tracker failed: broken/,
    ],
    [
      { ConditionTracker: { apply: () => ({ ok: false, error: 'no such condition' }) } },
      { condition: { name: 'Prone' } },
      /Condition Tracker failed: no such condition/,
    ],
  ]) {
    const api = start({ globals });
    useTestTheme(api);
    const trap = addTrap(api, { config: { ...config, message: 'Crash', api: '!still' } });
    api.sandbox.ItsATrap.activate(trap, { triggerToken: addCreature(api) });
    await api.settle();
    assert.match(api.allChat(), problem);
    assert.match(api.allChat(), /Crash/);
    assert.deepEqual(sentCommands(api), ['!still']);
  }
});

test('a lock report that names no lock, or a pick that worked, sets nothing off', () => {
  const api = start();
  useTestTheme(api);
  addTrap(api, { config: { locks: [{ id: 'door1', margin: 0 }] } });
  const { lockPickFailed } = api.sandbox.ItsATrap;
  const result = (report) => JSON.parse(JSON.stringify(lockPickFailed(report)));
  assert.deepEqual(result('door1'), { ok: false, fired: [], reason: 'noLock' });
  assert.deepEqual(result({ lockId: 'door1', total: 15, dc: 15 }), {
    ok: true,
    fired: [],
    reason: 'succeeded',
  });
});

test('a listener can be removed, and must be a function for an event there is', () => {
  const api = start();
  useTestTheme(api);
  const { ItsATrap } = api.sandbox;
  let heard = 0;
  const stop = ItsATrap.on('activated', () => heard++);
  ItsATrap.activate(addTrap(api));
  stop();
  stop();
  ItsATrap.activate(addTrap(api));
  assert.equal(heard, 1);
  assert.throws(() => ItsATrap.on('exploded', () => {}), /unknown event/);
  assert.throws(() => ItsATrap.on('activated', 'boom'), /unknown event/);
});

test('commands and stale buttons that name nothing are refused with a reason', () => {
  const cases = [
    ['trapmaker nothing', /no trap|not found|could not/i],
    ['trapmaker', /select/i],
    ['set nothing message&&x', /no trap|not found|could not/i],
    ['restore nothing', /no trap|not found|could not/i],
    ['reset nothing', /no trap|not found|could not/i],
    ['rearm nothing', /no trap|not found|could not/i],
    ['activate nothing', /There is no trap/],
    ['recreate nothing', /./],
    ['set-setting indicatorColour red', /./],
    ['set-setting maxChainDepth lots', /./],
    ['set-setting constructor x', /./],
  ];
  for (const [command, reason] of cases) {
    const api = start();
    const before = JSON.stringify(api.iatState().settings);
    api.command(`!itsatrap ${command}`);
    assert.equal(api.chat.length, 1, `${command}: ${api.allChat()}`);
    assert.match(api.chat[0].text, /^\/w /);
    assert.match(api.chat[0].text, reason, command);
    assert.equal(JSON.stringify(api.iatState().settings), before);
  }
});

test('activating a disabled trap from its button says it is disabled', () => {
  const api = start();
  useTestTheme(api);
  const trap = addTrap(api, { markers: ['interdiction'] });
  api.command(`!itsatrap activate ${trap.id}`);
  assert.match(api.allChat(), /Pit is disabled/);
});

test('restore puts back the last settings that worked', () => {
  const api = start();
  const trap = addTrap(api, { config: { message: 'Good' } });
  api.command(`!itsatrap restore ${trap.id}`);
  assert.match(api.allChat(), /TrapMaker: Pit/);
  trap.set('gmnotes', '{oops');
  api.command(`!itsatrap restore ${trap.id}`);
  assert.deepEqual(JSON.parse(trap.get('gmnotes')), { message: 'Good' });
});

test('settings: reset needs a yes, and a bare set-setting lists them', () => {
  const api = start();
  api.command('!itsatrap set-setting announcer The Keeper');
  assert.equal(api.iatState().userOptions.announcer, 'The Keeper');
  api.command('!itsatrap set-setting reset no');
  assert.equal(api.iatState().settings.announcer, 'The Keeper');
  api.command('!itsatrap set-setting reset yes');
  assert.equal(api.iatState().settings.announcer, 'Admiral Ackbar');
  assert.equal(api.iatState().userOptions.announcer, 'Admiral Ackbar');
  api.clearChat();
  api.command('!itsatrap set-setting');
  assert.match(api.allChat(), /Admiral Ackbar/);
});

test('rebuilding the handouts says so', () => {
  const api = start();
  for (const handout of api.ofType('handout')) {
    handout.remove();
  }
  api.command('!itsatrap journal');
  assert.equal(api.ofType('handout').length, 2);
  assert.match(api.allChat(), /Help/);
});

test('3.x’s TrapMaker commands work for the GM and nobody else', () => {
  const api = start();
  const { DISPLAY_WIZARD_CMD, MODIFY_CORE_PROPERTY_CMD } = api.sandbox.ItsATrapCreationWizard;
  const token = addCreature(api, { name: 'Stone' });
  api.command(DISPLAY_WIZARD_CMD, [token], 'p1');
  assert.match(api.allChat(), /Only a GM/);
  api.clearChat();
  api.command(`${MODIFY_CORE_PROPERTY_CMD} message&&Crash`);
  assert.equal(token.get('gmnotes'), undefined);
  assert.match(api.allChat(), /select/i);
  api.command(DISPLAY_WIZARD_CMD, [token]);
  assert.match(api.allChat(), /TrapMaker: Stone/);
  api.command(`${MODIFY_CORE_PROPERTY_CMD} message&&Crash`);
  assert.equal(JSON.parse(token.get('gmnotes')).message, 'Crash');
});

test('missing helper Mods are named when the game starts', () => {
  const api = createSandbox({ libs: false });
  api.ready();
  assert.match(api.allChat(), /Token Collisions, Path Math, Vector Math, HTML Builder/);
});

test('damaged saved state is put right and kept settings survive', () => {
  const api = createSandbox({
    state: {
      ItsATrap: {
        settings: { theme: 'none', maxChainDepth: 'lots', indicator: 'sparkles' },
        noticedTraps: 'yes',
        recent: {},
        userOptions: { announcer: 'The Keeper' },
      },
    },
  });
  api.ready();
  const s = JSON.parse(JSON.stringify(api.iatState()));
  assert.equal(s.settings.theme, 'none');
  assert.equal(s.settings.maxChainDepth, 10);
  assert.equal(s.settings.indicator, 'circle');
  assert.equal(s.settings.announcer, 'The Keeper');
  assert.deepEqual([s.noticedTraps, s.recent], [{}, []]);
});

test('a trap the GM moves back to the GM layer or deletes is forgotten', () => {
  const api = start();
  const trap = addTrap(api);
  api.sandbox.ItsATrap.noticeTrap(trap, 'A pit!');
  api.edit(trap, { layer: 'gmlayer' });
  assert.equal(api.iatState().noticedTraps[trap.id], undefined);
  api.sandbox.ItsATrap.noticeTrap(trap, 'A pit!');
  api.userDelete(trap);
  assert.equal(api.iatState().noticedTraps[trap.id], undefined);
  assert.equal(api.iatState().indicators[trap.id], undefined);
});

test('an error in an event is logged and the next event still works', () => {
  const api = start();
  api.fire('chat:message', {
    type: 'api',
    content: '!itsatrap',
    get playerid() {
      throw new Error('odd message');
    },
  });
  assert.ok(api.logs.some((l) => /chat:message failed: .*odd message/.test(l)));
  api.command('!itsatrap');
  assert.match(api.allChat(), /It(&#039;|')s a Trap!/);
});

test('helper and companion Mods declared with const count as installed', () => {
  const api = createSandbox();
  vm.runInContext('const TokenMod = {}; const ScriptCards = {};', api.sandbox);
  api.ready();
  assert.doesNotMatch(api.allChat(), /needs these Mods/);
  api.clearChat();
  api.command('!itsatrap');
  assert.match(api.allChat(), /TokenMod, ScriptCards/);
});
