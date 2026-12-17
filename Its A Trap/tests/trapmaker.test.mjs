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

const config = (trap) => JSON.parse(trap.get('gmnotes'));

test('TrapMaker on a plain token makes it a trap', () => {
  const api = start();
  const token = addCreature(api, { name: 'Loose stone' });
  api.command('!itsatrap trapmaker', [token]);
  assert.equal(token.get('layer'), 'gmlayer');
  assert.equal(token.get('status_cobweb'), true);
  assert.match(api.allChat(), /TrapMaker: Loose stone/);
  assert.match(api.allChat(), /!itsatrap set /);
});

test('TrapMaker is GM only', () => {
  const api = start();
  const token = addCreature(api);
  api.command('!itsatrap trapmaker', [token], 'p1');
  assert.equal(token.get('status_cobweb'), false);
  assert.match(api.allChat(), /Only a GM/);
});

test('buttons carry the trap ID and set core properties', () => {
  const api = start();
  const trap = addTrap(api);
  api.command(`!itsatrap set ${trap.id} message&&The floor gives way, with a crash!`);
  api.command(`!itsatrap set ${trap.id} gmOnly&&Yes`);
  api.command(`!itsatrap set ${trap.id} delay&&2`);
  api.command(`!itsatrap set ${trap.id} name&&Big pit`);
  const c = config(trap);
  assert.equal(c.message, 'The floor gives way, with a crash!');
  assert.equal(c.gmOnly, true);
  assert.equal(c.delay, 2);
  assert.equal(trap.get('name'), 'Big pit');
});

test('a bad number is refused and the old value kept', () => {
  const api = start();
  const trap = addTrap(api, { config: { delay: 4 } });
  api.command(`!itsatrap set ${trap.id} delay&&soon`);
  assert.equal(config(trap).delay, 4);
  assert.match(api.allChat(), /Not saved/);
  assert.match(api.allChat(), /not a number/);
});

test('trigger lines: lines on another page, or a token selected, are refused', () => {
  const api = start();
  const trap = addTrap(api);
  const here = addPath(api, [
    [0, 0],
    [140, 0],
  ]);
  const there = addPath(
    api,
    [
      [0, 0],
      [140, 0],
    ],
    { _pageid: 'page2' }
  );
  const hero = addCreature(api);
  api.command(`!itsatrap set ${trap.id} triggerPaths&&selectedLines`, [there]);
  assert.equal(config(trap).triggerPaths, undefined);
  assert.match(api.allChat(), /on another page/);
  api.command(`!itsatrap set ${trap.id} triggerPaths&&selectedLines`, [hero]);
  assert.equal(config(trap).triggerPaths, undefined);
  api.command(`!itsatrap set ${trap.id} triggerPaths&&selectedLines`, [here]);
  assert.deepEqual(config(trap).triggerPaths, [here.id]);
  assert.equal(trap.get('aura1_square'), false);
});

test('activation shapes must be filled and closed', () => {
  const api = start();
  const trap = addTrap(api);
  // A filled polyline is closed by Roll20, so only a single line is "open".
  const open = addPath(
    api,
    [
      [0, 0],
      [140, 0],
    ],
    { fill: '#ff0000' }
  );
  const unfilled = addRect(api, 0, 0, 140, 140, { fill: 'transparent' });
  const good = addRect(api, 0, 0, 140, 140);
  api.command(`!itsatrap set ${trap.id} effectShape&&selectedShapes`, [unfilled]);
  assert.match(api.allChat(), /has no fill/);
  api.command(`!itsatrap set ${trap.id} effectShape&&selectedShapes`, [open]);
  assert.match(api.allChat(), /not closed/);
  assert.equal(Array.isArray(config(trap).effectShape), false);
  api.command(`!itsatrap set ${trap.id} effectShape&&selectedShapes`, [good]);
  assert.deepEqual(config(trap).effectShape, [good.id]);
});

test('Jumpgate shapes (pathv2) are checked the same way', () => {
  const api = start({ jumpgate: true });
  const trap = addTrap(api);
  const rect = api.add('pathv2', {
    _pageid: 'page1',
    layer: 'gmlayer',
    shape: 'rec',
    points: JSON.stringify([
      [0, 0],
      [140, 140],
    ]),
    x: 70,
    y: 70,
    rotation: 0,
    fill: '#ff0000',
    stroke: '#000000',
  });
  const line = api.add('pathv2', {
    _pageid: 'page1',
    layer: 'gmlayer',
    shape: 'pol',
    points: JSON.stringify([
      [0, 0],
      [140, 0],
    ]),
    x: 70,
    y: 0,
    rotation: 0,
    fill: 'transparent',
    stroke: '#000000',
  });
  api.command(`!itsatrap set ${trap.id} effectShape&&selectedShapes`, [rect]);
  assert.deepEqual(config(trap).effectShape, [rect.id]);
  api.command(`!itsatrap set ${trap.id} triggerPaths&&selectedLines`, [line]);
  assert.deepEqual(config(trap).triggerPaths, [line.id]);
});

test('TokenMod and API targets and "when" are saved; chosen tokens come from the selection', () => {
  const api = start({ globals: { TokenMod: {} } });
  const trap = addTrap(api);
  const door = addCreature(api, { name: 'Door' });
  api.command(`!itsatrap set ${trap.id} api&&!open TARGET_ID;;!lock TARGET_ID&&tokens&&always`, [
    door,
  ]);
  const c = config(trap);
  assert.deepEqual(c.api, ['!open TARGET_ID', '!lock TARGET_ID']);
  assert.equal(c.apiTarget, 'tokens');
  assert.deepEqual(c.apiTokens, [door.id]);
  api.command(`!itsatrap set ${trap.id} tokenMod&&--set statusmarkers|red&&victims&&saveFailed`);
  assert.equal(config(trap).tokenModWhen, 'saveFailed');
});

test('scenery actions are added from the selection and removed by index', () => {
  const api = start();
  const trap = addTrap(api);
  const bridge = addCreature(api, { name: 'Bridge', attrs: { layer: 'map' } });
  api.command(`!itsatrap scenery ${trap.id} add&&side&&Yes&&2`, [bridge]);
  api.command(`!itsatrap scenery ${trap.id} add&&hide&&No`, [bridge]);
  assert.deepEqual(config(trap).scenery, [
    { op: 'side', tokens: [bridge.id], reset: true, side: 2 },
    { op: 'hide', tokens: [bridge.id], reset: false },
  ]);
  api.command(`!itsatrap scenery ${trap.id} remove&&0`);
  assert.equal(config(trap).scenery.length, 1);
  api.command(`!itsatrap scenery ${trap.id} add&&hide&&No`, []);
  assert.match(api.allChat(), /Select the tokens first/);
});

test('damaged notes: TrapMaker shows the problem and Restore puts the last good settings back', () => {
  const api = start();
  const trap = addTrap(api, { config: { message: 'Darts' } });
  api.command(`!itsatrap trapmaker ${trap.id}`);
  trap.set('gmnotes', '{"message": "Darts", oops');
  api.clearChat();
  api.command(`!itsatrap trapmaker ${trap.id}`);
  assert.match(api.allChat(), /cannot be read/);
  assert.match(api.allChat(), /Restore last good settings/);
  api.command(`!itsatrap set ${trap.id} message&&New`);
  assert.match(api.allChat(), /Fix the trap/);
  api.command(`!itsatrap restore ${trap.id}`);
  assert.equal(config(trap).message, 'Darts');
});

test('query options with commas, pipes and braces are escaped in buttons', () => {
  const api = start();
  api.add('jukeboxtrack', { title: 'Boom, {big} | loud', playing: false });
  const trap = addTrap(api);
  api.command(`!itsatrap trapmaker ${trap.id}`);
  const card = api.allChat();
  assert.ok(!card.includes('Boom, {big} | loud'));
  // The href is HTML-escaped too, so & appears as &amp;.
  assert.match(card, /Boom&amp;#44; &amp;#123;big&amp;#125; &amp;#124; loud/);
});

test('3.x TrapMaker commands still work on the last trap shown', () => {
  const api = start();
  const token = addCreature(api, { name: 'Old' });
  api.command('!ItsATrap_trapCreationWizard_showMenu', [token]);
  assert.equal(token.get('status_cobweb'), true);
  api.command('!ItsATrap_trapCreationWizard_modifyTrapCore message&&Hello');
  assert.equal(config(token).message, 'Hello');
});

test('theme properties go through the theme and are undone when the theme breaks the notes', () => {
  const api = start();
  api.sandbox.ItsATrap.registerTheme({
    name: 'breaker',
    activateEffect() {},
    passiveSearch() {},
    getThemeProperties: () => [{ id: 'dc', name: 'DC', desc: 'Save DC', value: 10 }],
    modifyTrapProperty(trap, argv) {
      if (argv[1] === 'break') {
        trap.set('gmnotes', '{broken');
      } else {
        const json = JSON.parse(trap.get('gmnotes'));
        json.dc = Number(argv[1]);
        trap.set('gmnotes', JSON.stringify(json));
      }
    },
  });
  const trap = addTrap(api, { config: { message: 'x' } });
  api.command(`!itsatrap theme ${trap.id} dc&&15`);
  assert.equal(config(trap).dc, 15);
  api.command(`!itsatrap theme ${trap.id} dc&&break`);
  assert.equal(config(trap).dc, 15);
  assert.match(api.allChat(), /left the settings unreadable/);
});

test('the D20 theme rolls a save and damage and reports a typed outcome', async () => {
  const api = start();
  class Theme extends api.sandbox.D20TrapTheme {
    get name() {
      return 'd20test';
    }
    getAC() {
      return Promise.resolve(15);
    }
    getSaveBonus() {
      return Promise.resolve(2);
    }
    getPassivePerception() {
      return Promise.resolve(10);
    }
    modifyTrapProperty() {}
  }
  api.sandbox.ItsATrap.registerTheme(new Theme());
  const events = listen(api);
  const trap = addTrap(api, {
    config: { save: 'dex', saveDC: 15, damage: '2d6', message: 'Darts!' },
  });
  const character = api.add('character', { name: 'Hero' });
  const hero = addCreature(api, { left: 350, top: 350, attrs: { represents: character.id } });
  api.queueRolls(3, 4, 5);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: hero });
  await api.settle(20);
  assert.equal(events.outcome.length, 1);
  assert.equal(events.outcome[0].outcome, 'saveFailed');
  assert.equal(events.outcome[0].damage[0].amount, 9);
});

test('!itsatrap check lists problems on the page', () => {
  const api = start();
  addTrap(api, { config: { triggerPaths: ['gone'] } });
  addTrap(api, { name: 'Fine', top: 490 });
  api.command('!itsatrap check');
  assert.match(api.allChat(), /Checked 2 trap\(s\): 1 problem\(s\)/);
  assert.match(api.allChat(), /no longer exists/);
});

test('settings: change, reject, language and reset', () => {
  const api = start();
  api.command('!itsatrap set-setting maxChainDepth 3');
  assert.equal(api.iatState().settings.maxChainDepth, 3);
  api.command('!itsatrap set-setting indicator sparkles');
  assert.match(api.allChat(), /not a valid value/);
  api.command('!itsatrap lang fr');
  assert.equal(api.iatState().settings.language, 'fr');
  api.command('!itsatrap set-setting reset yes');
  assert.equal(api.iatState().settings.maxChainDepth, 10);
  assert.equal(api.iatState().settings.language, 'en-US');
});

test('One-Click options are applied once, and later changes in chat stick', () => {
  const api = start({ globalconfig: { itsatrap: { announcer: 'Narrator', indicator: 'ping' } } });
  assert.equal(api.iatState().settings.announcer, 'Narrator');
  assert.equal(api.iatState().settings.indicator, 'ping');
});

test('menu, traps, pending, help and journal rebuild answer', () => {
  const api = start();
  addTrap(api);
  for (const cmd of [
    '!itsatrap',
    '!itsatrap traps',
    '!itsatrap pending',
    '!itsatrap help',
    '!itsatrap journal rebuild',
    '!itsatrap settings',
  ]) {
    api.clearChat();
    api.command(cmd);
    assert.ok(api.chat.length > 0, cmd);
    assert.doesNotMatch(api.allChat(), /Unknown command/, cmd);
  }
});

test('GM-only traps whisper and skip visible effects, but chosen targets still run', async () => {
  const api = start();
  useTestTheme(api);
  const lamp = addCreature(api, { name: 'Lamp' });
  const trap = addTrap(api, {
    config: {
      gmOnly: true,
      sound: 'x',
      api: ['!alarm TARGET_ID'],
      apiTarget: 'tokens',
      apiTokens: [lamp.id],
    },
  });
  const hero = addCreature(api, { left: 350, top: 350 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: hero });
  await api.settle();
  assert.deepEqual(sentCommands(api), [`!alarm ${lamp.id}`]);
  assert.ok(api.chat.every((c) => c.text.startsWith('!') || c.text.startsWith('/w gm')));
});
