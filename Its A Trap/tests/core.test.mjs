import assert from 'node:assert/strict';
import { test } from 'node:test';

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

test('loads, publishes the 3.x globals and builds the handouts and macro', () => {
  const api = start();
  const s = api.sandbox;
  for (const name of [
    'activateTrap',
    'getSearchDistance',
    'getTheme',
    'getTrapCollisions',
    'getTrapsOnPage',
    'noticeTrap',
    'registerTheme',
    'revealTrap',
  ]) {
    assert.equal(typeof s.ItsATrap[name], 'function', name);
  }
  assert.equal(s.ItsATrap.REMOTE_ACTIVATE_CMD, '!itsATrapRemoteActivate');
  assert.equal(typeof s.ItsATrap.Chat.whisperGM, 'function');
  assert.equal(typeof s.TrapEffect, 'function');
  assert.equal(typeof s.TrapTheme, 'function');
  assert.equal(typeof s.D20TrapTheme, 'function');
  assert.equal(typeof s.D20TrapTheme4E, 'function');
  assert.equal(typeof s.LineOfSight.filterTokens, 'function');
  assert.equal(s.ItsATrap.getTheme().name, 'default');
  const handouts = api.ofType('handout').map((h) => h.get('name'));
  assert.ok(handouts.includes("It's a Trap! - Help"));
  assert.ok(handouts.includes("It's a Trap! - Command Deck"));
  const macro = api.ofType('macro')[0];
  assert.equal(macro.get('name'), 'TrapMaker');
  assert.equal(macro.get('action'), '!itsatrap trapmaker');
  assert.equal(api.iatState().schemaVersion, 1);
});

test('a 3.x game keeps its noticed traps and announcer, and the old macro is replaced', () => {
  const api = createSandbox({
    state: {
      ItsATrap: {
        noticedTraps: { t1: true },
        userOptions: { announcer: 'Bob', revealTrapsToMap: false },
      },
    },
  });
  api.add('macro', {
    name: 'ItsATrap_trapCreationWizard',
    action: '!ItsATrap_trapCreationWizard_showMenu',
  });
  api.ready();
  const s = api.iatState();
  assert.equal(s.noticedTraps.t1, true);
  assert.equal(s.settings.announcer, 'Bob');
  assert.equal(
    api.ofType('macro').filter((m) => m.get('name') === 'ItsATrap_trapCreationWizard').length,
    0
  );
  assert.ok(api.ofType('macro').some((m) => m.get('name') === 'TrapMaker'));
});

test('a theme registered in its own ready handler replaces the default, as 3.x themes do', () => {
  const api = createSandbox();
  api.sandbox.on('ready', () => {
    class MyTheme extends api.sandbox.D20TrapTheme {
      get name() {
        return 'MyTheme';
      }
    }
    api.sandbox.ItsATrap.registerTheme(new MyTheme());
  });
  api.ready();
  assert.equal(api.sandbox.ItsATrap.getTheme().name, 'MyTheme');
});

test('moving through a trap sets it off once and stops the token at its centre', async () => {
  const api = start();
  const seen = useTestTheme(api);
  const events = listen(api);
  const trap = addTrap(api, { config: { message: 'You fall!' } });
  const hero = addCreature(api, { left: 70, top: 350 });
  api.move(hero, 630, 350);
  await api.settle();
  assert.equal(events.activated.length, 1);
  assert.equal(events.activated[0].triggerTokenId, hero.id);
  assert.deepEqual([...events.activated[0].affectedTokenIds], [hero.id]);
  assert.equal(hero.get('left'), trap.get('left'));
  assert.equal(seen.effects.length, 1);
  assert.equal(events.outcome.length, 1);
  assert.equal(events.outcome[0].outcome, 'affected');
});

test('a disabled trap, a flying token and a trap off the GM layer do not go off', async () => {
  const api = start();
  const events = listen(api);
  addTrap(api, { markers: ['interdiction'] });
  addTrap(api, { name: 'Shown', top: 490, attrs: { layer: 'map' } });
  const hero = addCreature(api, { left: 70, top: 350 });
  api.move(hero, 630, 350);
  const bat = addCreature(api, { name: 'Bat', left: 70, top: 490, markers: ['fluffy-wing'] });
  api.move(bat, 630, 490);
  await api.settle();
  assert.equal(events.activated.length, 0);
});

test('trigger lines: crossing a line sets the trap off; the token stops at the line', async () => {
  const api = start();
  const events = listen(api);
  const line = addPath(api, [
    [280, 210],
    [280, 490],
  ]);
  const trap = addTrap(api, {
    left: 700,
    top: 700,
    config: { triggerPaths: [line.id], stopAt: 'edge' },
  });
  const hero = addCreature(api, { left: 70, top: 350 });
  api.move(hero, 630, 350);
  await api.settle();
  assert.equal(events.activated.length, 1);
  assert.equal(events.activated[0].trapId, trap.id);
  assert.ok(hero.get('left') < 300, `stopped at ${hero.get('left')}`);
});

test('a trap with damaged GM notes uses its last good settings, and says so', async () => {
  const api = start();
  const seen = useTestTheme(api);
  const trap = addTrap(api, { config: { message: 'Darts!' } });
  addCreature(api, { left: 350, top: 350 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  await api.settle();
  trap.set('gmnotes', '{"message": "Darts!", oops');
  api.clearChat();
  api.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  await api.settle();
  assert.equal(seen.effects.at(-1).message, 'Darts!');
  assert.match(api.allChat(), /last settings that worked/);
});

test('damaged GM notes with no good settings give 3.x’s "invalid TrapEffect JSON" message', () => {
  const api = start();
  const trap = addTrap(api, { config: '{"message": broken' });
  const effect = new api.sandbox.TrapEffect(trap);
  assert.equal(effect.message, 'ERROR: invalid TrapEffect JSON.');
});

test('GM notes wrapped in HTML, entities or URI escaping are still read', () => {
  const api = start();
  const json = JSON.stringify({ message: 'Spikes & "pain"' });
  const forms = [
    `<p>${json.replaceAll('"', '&quot;').replaceAll('&', '&amp;').replaceAll('&amp;quot;', '&quot;')}</p>`,
    encodeURIComponent(json),
    json.replaceAll('"', '“'),
  ];
  for (const notes of forms) {
    const trap = addTrap(api, { config: notes });
    assert.equal(new api.sandbox.TrapEffect(trap).message, 'Spikes & "pain"', notes);
  }
});

test('sound, FX, scenery and TokenMod on the trap run once, however many victims', async () => {
  const api = start({ globals: { TokenMod: {} } });
  useTestTheme(api);
  api.add('jukeboxtrack', { title: 'Crash', playing: false, softstop: false });
  const bridge = api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'map',
    name: 'Bridge',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
    currentSide: 0,
    sides: 'https://files.d20.io/images/9/a/thumb.png|https://files.d20.io/images/9/b/thumb.png',
    imgsrc: 'https://files.d20.io/images/9/a/thumb.png',
  });
  const area = addRect(api, 0, 0, 700, 700);
  const trap = addTrap(api, {
    config: {
      effectShape: [area.id],
      sound: 'Crash',
      fx: { name: 'explode-fire' },
      scenery: [{ op: 'side', tokens: [bridge.id], side: 2, reset: true }],
      tokenMod: '--set statusmarkers|broken-shield',
      tokenModTarget: 'trap',
    },
  });
  addCreature(api, { name: 'A', left: 105, top: 105 });
  addCreature(api, { name: 'B', left: 245, top: 105 });
  addCreature(api, { name: 'C', left: 385, top: 105 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  await api.settle();
  assert.equal(api.spawns.length, 1);
  assert.equal(api.ofType('jukeboxtrack')[0].get('playing'), true);
  assert.equal(bridge.get('currentSide'), 1);
  assert.ok(bridge.get('imgsrc').startsWith('https://files.d20.io/images/9/b/thumb.png'));
  const tm = sentCommands(api).filter((c) => c.startsWith('!token-mod'));
  assert.equal(tm.length, 1);
  assert.match(tm[0], new RegExp(`--ids ${trap.id}`));
});

test('API commands: per victim with VICTIM_ID, once with AFFECTED_IDS, and waiting for the outcome', async () => {
  const api = start();
  useTestTheme(api, (effect) => ({ outcome: effect.victim.get('name') === 'A' ? 'hit' : 'miss' }));
  const area = addRect(api, 0, 0, 700, 700);
  const a = addCreature(api, { name: 'A', left: 105, top: 105 });
  const b = addCreature(api, { name: 'B', left: 245, top: 105 });
  const victims = addTrap(api, {
    name: 'Per victim',
    config: { effectShape: [area.id], api: ['!hurt VICTIM_ID'], apiWhen: 'hit' },
  });
  api.sandbox.ItsATrap.activate(victims, { source: 'manual' });
  await api.settle();
  assert.deepEqual(sentCommands(api), [`!hurt ${a.id}`]);

  api.clearChat();
  const once = addTrap(api, {
    name: 'Once',
    left: 350,
    top: 490,
    config: {
      effectShape: [area.id],
      api: ['!alarm ACTIVATION_ID AFFECTED_IDS'],
      apiTarget: 'once',
    },
  });
  api.sandbox.ItsATrap.activate(once, { source: 'manual' });
  await api.settle();
  const cmds = sentCommands(api);
  assert.equal(cmds.length, 1);
  assert.match(cmds[0], new RegExp(`^!alarm act\\S+ (${a.id},${b.id}|${b.id},${a.id})$`));
});

test('chained traps go off once each and loops stop', async () => {
  const api = start();
  const events = listen(api);
  const a = addTrap(api, { name: 'A', top: 140 });
  const b = addTrap(api, { name: 'B', top: 280 });
  const c = addTrap(api, { name: 'C', top: 420 });
  a.set('gmnotes', JSON.stringify({ triggers: [b.id] }));
  b.set('gmnotes', JSON.stringify({ triggers: [c.id, a.id] }));
  c.set('gmnotes', JSON.stringify({ triggers: [a.id] }));
  api.sandbox.ItsATrap.activate(a, { source: 'manual' });
  await api.settle();
  assert.deepEqual(
    events.activated.map((e) => e.trapName),
    ['A', 'B', 'C']
  );
  assert.deepEqual(JSON.parse(JSON.stringify(events.activated[2].chain)), [a.id, b.id, c.id]);
});

test('a delayed trap is switched off while it waits, keeps its victim, and re-arm switches it back on', async () => {
  const api = start();
  const events = listen(api);
  const trap = addTrap(api, { config: { delay: 3 } });
  const hero = addCreature(api, { left: 70, top: 350 });
  api.move(hero, 630, 350);
  await api.settle();
  assert.equal(events.activated.length, 0);
  assert.equal(trap.get('status_interdiction'), true);
  assert.equal(hero.get('left'), 630, 'a delayed trap does not stop the token');
  api.advance(3000);
  await api.settle();
  assert.equal(events.activated.length, 1);
  assert.equal(events.activated[0].triggerTokenId, hero.id);
  assert.equal(events.activated[0].delayed, true);
  api.command(`!itsatrap rearm ${trap.id}`);
  assert.equal(trap.get('status_interdiction'), false);
  assert.match(api.allChat(), /switched back on/);
});

test('a delay survives a sandbox restart; "ask" lists it for the GM', async () => {
  const first = start();
  const trap = addTrap(first, { config: { delay: 5 } });
  first.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  const saved = JSON.parse(JSON.stringify(first.sandbox.state));
  const pendingId = Object.keys(saved.ItsATrap.pending)[0];
  assert.ok(pendingId);

  const second = createSandbox({ state: saved });
  second.objects.set(trap.id, trap);
  saved.ItsATrap.pending[pendingId].due = 0;
  second.ready();
  assert.match(second.allChat(), /Delayed traps/);
  const events = listen(second);
  second.command(`!itsatrap pending fire ${pendingId}`);
  await second.settle();
  assert.equal(events.activated.length, 1);
});

test('reveal on activate moves the trap to the map; re-arm hides it again', async () => {
  const api = start();
  const trap = addTrap(api, { markers: ['bleeding-eye'] });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  await api.settle();
  assert.equal(trap.get('layer'), 'map');
  api.command(`!itsatrap rearm ${trap.id}`);
  assert.equal(trap.get('layer'), 'gmlayer');
});

test('reveal artwork is shown and the trap stays hidden and armed', async () => {
  const api = start();
  const art = api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'gmlayer',
    name: 'Open pit',
    left: 350,
    top: 350,
    width: 70,
    height: 70,
  });
  const trap = addTrap(api, {
    config: { reveal: { art: [art.id], onActivate: true, layer: 'map' } },
  });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  await api.settle();
  assert.equal(art.get('layer'), 'map');
  assert.equal(trap.get('layer'), 'gmlayer');
  assert.equal(trap.get('status_interdiction'), false);
  api.command(`!itsatrap rearm ${trap.id}`);
  assert.equal(art.get('layer'), 'gmlayer');
});

test('reset detection removes the circle and lets the trap be spotted again', () => {
  const api = start();
  const trap = addTrap(api, { config: { triggerPaths: 'none' } });
  api.sandbox.ItsATrap.noticeTrap(trap, 'You spot a pit.');
  const s = api.iatState();
  assert.equal(s.noticedTraps[trap.id], true);
  const circles = s.indicators[trap.id] || [];
  assert.equal(circles.length, 1);
  api.command(`!itsatrap reset ${trap.id}`);
  assert.equal(s.noticedTraps[trap.id], undefined);
  assert.equal(api.objects.has(circles[0]), false);
  api.clearChat();
  api.sandbox.ItsATrap.noticeTrap(trap, 'You spot a pit.');
  assert.match(api.allChat(), /You spot a pit/);
});

test('scenery marked to undo is put back on re-arm; other scenery stays', async () => {
  const api = start();
  const rope = api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'map',
    name: 'Rope',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
  });
  const rubble = api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'gmlayer',
    name: 'Rubble',
    left: 770,
    top: 700,
    width: 70,
    height: 70,
  });
  const trap = addTrap(api, {
    config: {
      scenery: [
        { op: 'hide', tokens: [rope.id], reset: true },
        { op: 'reveal', tokens: [rubble.id], layer: 'map', reset: false },
      ],
    },
  });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  await api.settle();
  assert.equal(rope.get('layer'), 'gmlayer');
  assert.equal(rubble.get('layer'), 'map');
  api.command(`!itsatrap rearm ${trap.id}`);
  assert.equal(rope.get('layer'), 'map');
  assert.equal(rubble.get('layer'), 'map');
});

test('a theme that never reports a result gives "unavailable" after the timeout', async () => {
  const api = start();
  useTestTheme(api, null);
  const events = listen(api);
  const trap = addTrap(api);
  const hero = addCreature(api, { left: 350, top: 350 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: hero });
  await api.settle();
  assert.equal(events.outcome.length, 0);
  api.advance(10_000);
  assert.equal(events.outcome.length, 1);
  assert.equal(events.outcome[0].outcome, 'unavailable');
});

test('outcome events carry damage types and the activation ID', async () => {
  const api = start();
  useTestTheme(api, () => ({
    outcome: 'saveFailed',
    damage: [
      { amount: 7, type: 'piercing' },
      { amount: 3, type: 'poison' },
    ],
    dc: 13,
  }));
  const events = listen(api);
  const trap = addTrap(api);
  const hero = addCreature(api, { left: 350, top: 350 });
  const { activationId } = api.sandbox.ItsATrap.activate(trap, {
    source: 'manual',
    triggerToken: hero,
  });
  await api.settle();
  const o = events.outcome[0];
  assert.equal(o.activationId, activationId);
  assert.equal(o.targetTokenId, hero.id);
  assert.deepEqual(JSON.parse(JSON.stringify(o.damage)), [
    { amount: 7, type: 'piercing' },
    { amount: 3, type: 'poison' },
  ]);
  assert.equal(o.dc, 13);
});

test('a one-shot trap is deleted after it goes off and can be made again', async () => {
  const api = start();
  const trap = addTrap(api, { config: { destroyable: true, message: 'Once only' } });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  await api.settle();
  assert.equal(api.objects.has(trap.id), false);
  api.command(`!itsatrap rearm ${trap.id}`);
  assert.match(api.allChat(), /Make it again/);
  api.command(`!itsatrap recreate ${trap.id}`);
  const again = api.ofType('graphic').find((g) => g.get('name') === 'Pit');
  assert.ok(again);
  assert.equal(again.get('layer'), 'gmlayer');
  assert.match(again.get('gmnotes'), /Once only/);
});

test('remote activate (3.x) and !itsatrap activate from a Mod both work', async () => {
  const api = start();
  const events = listen(api);
  const trap = addTrap(api);
  api.command(`!itsATrapRemoteActivate ${trap.id}`, [], 'p1');
  api.command(`!itsatrap activate ${trap.id}`, [], 'API');
  api.command(`!itsatrap activate ${trap.id}`, [], 'p1');
  await api.settle();
  assert.equal(events.activated.length, 2);
});

test('listeners that throw do not stop the trap', async () => {
  const api = start();
  const seen = useTestTheme(api);
  api.sandbox.ItsATrap.on('activated', () => {
    throw new Error('bad listener');
  });
  const trap = addTrap(api);
  const hero = addCreature(api, { left: 350, top: 350 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: hero });
  await api.settle();
  assert.equal(seen.effects.length, 1);
});

test('checkDice accepts every Roll20 dice modifier and refuses broken expressions', () => {
  const api = start();
  const { checkDice } = api.sandbox.ItsATrap;
  for (const expr of [
    '2d6',
    '2d6ro1',
    '4d6sa',
    '4d6sd',
    '3d6!p',
    '3d6!!',
    '4d6kh3',
    '4d6dl1',
    '2d20r<2',
    '1d6cs>5',
    '2dF',
    'floor(2d6/2)',
    '2*-3',
  ]) {
    assert.equal(checkDice(expr).ok, true, expr);
  }
  for (const [expr, at] of [
    ['2 3', 1],
    ['1d6 fire', 4],
    ['(2d6', 4],
    ['2d6)', 3],
    ['2**3', 2],
    ['', 0],
  ]) {
    assert.deepEqual({ ...checkDice(expr) }, { ok: false, expr, at }, expr);
  }
});
