import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addCreature, addRect, addTrap, listen, start, useTestTheme } from './helpers.mjs';

test('TaskAutomation: one task per activation with the trap, trigger and affected tokens', async () => {
  const runs = [];
  const api = start({
    globals: {
      TaskAutomation: {
        start(id, opts) {
          runs.push({ id, opts: JSON.parse(JSON.stringify(opts)) });
          return `run${runs.length}`;
        },
      },
    },
  });
  useTestTheme(api);
  const area = addRect(api, 0, 0, 700, 700);
  const a = addCreature(api, { name: 'A', left: 105, top: 105 });
  const b = addCreature(api, { name: 'B', left: 245, top: 105 });
  const trap = addTrap(api, {
    config: { effectShape: [area.id], task: { name: 'gas-cloud', params: { rounds: 3 } } },
  });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: a });
  await api.settle();
  assert.equal(runs.length, 1);
  assert.equal(runs[0].id, 'gas-cloud');
  assert.equal(runs[0].opts.params.trapId, trap.id);
  assert.equal(runs[0].opts.params.triggerTokenId, a.id);
  assert.equal(runs[0].opts.params.rounds, 3);
  assert.deepEqual(runs[0].opts.bindings.affected.sort(), [a.id, b.id].sort());
});

test('TaskAutomation refusing a task warns the GM; the rest of the trap still runs', async () => {
  const api = start({ globals: { TaskAutomation: { start: () => null } } });
  const seen = useTestTheme(api);
  const trap = addTrap(api, { config: { task: { name: 'missing' } } });
  const hero = addCreature(api, { left: 350, top: 350 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: hero });
  await api.settle();
  assert.match(api.allChat(), /did not start the task/);
  assert.equal(seen.effects.length, 1);
});

test('Condition Tracker: applied to targets matching "when", through its JS API', async () => {
  const added = [];
  const api = start({
    globals: {
      ConditionTracker: { addCondition: (c) => added.push(JSON.parse(JSON.stringify(c))) },
    },
  });
  useTestTheme(api, (effect) => ({
    outcome: effect.victim.get('name') === 'A' ? 'saveFailed' : 'savePassed',
  }));
  const area = addRect(api, 0, 0, 700, 700);
  const a = addCreature(api, { name: 'A', left: 105, top: 105 });
  addCreature(api, { name: 'B', left: 245, top: 105 });
  const trap = addTrap(api, {
    config: {
      effectShape: [area.id],
      condition: { name: 'Poisoned', rounds: 10, when: 'saveFailed' },
    },
  });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual' });
  await api.settle();
  assert.equal(added.length, 1);
  assert.equal(added[0].targetId, a.id);
  assert.equal(added[0].condition, 'Poisoned');
  assert.equal(added[0].duration, '10 rounds');
});

test('Condition Tracker without a JS API: a clear warning, nothing else breaks', async () => {
  const api = start({ globals: { ConditionTracker: {} } });
  useTestTheme(api);
  const trap = addTrap(api, { config: { condition: { name: 'Prone' } } });
  const hero = addCreature(api, { left: 350, top: 350 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: hero });
  await api.settle();
  assert.match(api.allChat(), /cannot take conditions from other Mods/);
});

test('Locksmith: a failed pick by at least the margin sets off the linked trap', async () => {
  const api = start({ globals: { Locksmith: {} } });
  const events = listen(api);
  const door = api.add('door', { _pageid: 'page1', x: 0, y: 0 });
  const picker = addCreature(api, { name: 'Rogue' });
  const trap = addTrap(api, { config: { locks: [{ id: door.id, margin: 5 }] } });
  let r = api.sandbox.ItsATrap.lockPickFailed({
    lockId: door.id,
    tokenId: picker.id,
    total: 12,
    dc: 15,
  });
  assert.equal(r.fired.length, 0);
  r = api.sandbox.ItsATrap.lockPickFailed({
    lockId: door.id,
    tokenId: picker.id,
    total: 9,
    dc: 15,
  });
  assert.equal(r.fired.length, 1);
  await api.settle();
  assert.equal(events.activated.length, 1);
  assert.equal(events.activated[0].source, 'lock');
  assert.equal(events.activated[0].triggerTokenId, picker.id);
  assert.equal(events.activated[0].origin.failedBy, 6);
  assert.equal(events.activated[0].trapId, trap.id);
});

test('TrapMaker links selected doors as locks', () => {
  const api = start({ globals: { Locksmith: {} } });
  const door = api.add('door', { _pageid: 'page1', x: 0, y: 0 });
  const trap = addTrap(api);
  api.command(`!itsatrap set ${trap.id} locks&&selected&&3`, [door]);
  assert.deepEqual(JSON.parse(trap.get('gmnotes')).locks, [{ id: door.id, margin: 3 }]);
});

test('ScriptCards-style commands get IDs through keywords', async () => {
  const api = start();
  useTestTheme(api);
  const trap = addTrap(api, {
    config: { api: ['!script {{ --#title|Trap --=Target|TARGET_ID --=Trap|TRAP_ID }}'] },
  });
  const hero = addCreature(api, { left: 350, top: 350 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: hero });
  await api.settle();
  const cmd = api.chat.map((c) => c.text).find((t) => t.startsWith('!script'));
  assert.equal(cmd, `!script {{ --#title|Trap --=Target|${hero.id} --=Trap|${trap.id} }}`);
});

test('API commands lose TrapMaker escapes and the spaces inside inline rolls', async () => {
  const api = start();
  useTestTheme(api);
  const trap = addTrap(api, {
    config: { api: ['!roll \[\[  1d6 + 2  \]\] \{x\} \@{target} ]]]  ]] end'] },
  });
  const hero = addCreature(api, { left: 350, top: 350 });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: hero });
  await api.settle();
  const cmd = api.chat.map((c) => c.text).find((t) => t.startsWith('!roll'));
  assert.equal(cmd, '!roll [[1d6 + 2]] {x} @{target}]]]]] end');
});

test('Locksmith: a trap that is not armed is left alone', async () => {
  const api = start({ globals: { Locksmith: {} } });
  const events = listen(api);
  const door = api.add('door', { _pageid: 'page1', x: 0, y: 0 });
  const revealed = addTrap(api, {
    name: 'Revealed',
    config: { locks: [{ id: door.id, margin: 0 }] },
    attrs: { layer: 'objects' },
  });
  const off = addTrap(api, {
    name: 'Off',
    config: { locks: [{ id: door.id, margin: 0 }] },
    markers: ['interdiction'],
  });
  const r = api.sandbox.ItsATrap.lockPickFailed({ lockId: door.id, total: 3, dc: 15 });
  assert.equal(r.fired.length, 0);
  await api.settle();
  assert.equal(events.activated.length, 0);
  assert.ok(revealed && off);
});

test('Locksmith: an attempt with no roll sets off only margin 0 traps and passes the reason', async () => {
  const api = start({ globals: { Locksmith: {} } });
  const events = listen(api);
  const door = api.add('door', { _pageid: 'page1', x: 0, y: 0 });
  const any = addTrap(api, { name: 'Any', config: { locks: [{ id: door.id, margin: 0 }] } });
  addTrap(api, { name: 'Big', config: { locks: [{ id: door.id, margin: 5 }] } });
  const r = api.sandbox.ItsATrap.lockPickFailed({ lockId: door.id, reason: 'unpickable' });
  assert.equal(r.fired.length, 1);
  await api.settle();
  assert.equal(events.activated.length, 1);
  assert.equal(events.activated[0].trapId, any.id);
  assert.equal(events.activated[0].origin.reason, 'unpickable');
});
