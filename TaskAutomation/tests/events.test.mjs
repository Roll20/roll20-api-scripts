// What starts tasks by itself: token, turn, page and player events, their
// filters and quiet periods, and times, including after the sandbox was off.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox, restart } from './roll20-stub.mjs';

/**
 * Creates a ready game.
 *
 * @returns {object} Sandbox API.
 */
function game() {
  const api = createSandbox();
  api.ready();
  return api;
}

const base = (id, steps, extra = {}) => ({
  schemaVersion: 1,
  id,
  name: id,
  access: { mode: 'gmOnly', authority: 'gmService' },
  policy: { concurrency: 'allow', maxConcurrent: 10 },
  steps,
  ...extra,
});
const say = (text) => [{ id: 's', type: 'chat.send', text }];

/**
 * Makes a task that says its ID (and details) when an event happens.
 *
 * @param {string} id ID.
 * @param {string} event Event.
 * @param {object} [trigger] More trigger fields.
 * @param {string} [detail] More text.
 * @returns {object} Task.
 */
const onEvent = (id, event, trigger = {}, detail = '') =>
  base(id, say(`${id}${detail}`), {
    triggers: [{ id: 'x', type: 'event', event, ...trigger }],
  });

/**
 * Lists the plain chat messages sent since the last look.
 *
 * @param {object} api Sandbox API.
 * @returns {string[]} Messages.
 */
function heard(api) {
  api.advance(20);
  const texts = api.chat.map((c) => c.text).filter((text) => !text.startsWith('/w'));
  api.clearChat();
  return texts;
}

test('tokens, turns, pages and players start tasks', () => {
  const api = game();
  for (const event of [
    'token.add',
    'token.destroy',
    'attribute.add',
    'turn.round',
    'turnorder.edit',
    'tracker.open',
    'tracker.close',
    'page.change',
    'player.online',
    'player.offline',
  ]) {
    const detail = event === 'turn.round' ? ' {{event.value}}' : ' {{event.name}}';
    api.importDef(onEvent(event.replace('.', '-'), event, {}, detail));
  }
  heard(api);

  const orc = api.token({ name: 'Orc' });
  api.emit('add:graphic', orc);
  assert.deepEqual(heard(api), ['token-add Orc']);
  orc.remove();
  assert.deepEqual(heard(api), ['token-destroy Orc']);
  const line = api.add('graphic', { _subtype: 'card', name: 'Ace', _pageid: 'page1' });
  api.emit('add:graphic', line);
  api.change(line, { name: 'King' });
  assert.deepEqual(heard(api), [], 'cards are not tokens');
  api.emit('add:attribute', api.add('attribute', { name: 'hp', current: 1, _characterid: '-c' }));
  assert.deepEqual(heard(api), ['attribute-add hp']);

  const turn = (custom, pr) => ({ id: '-1', custom, pr });
  api.setTurnOrder([turn('Goblin', 5), turn('Round', 1)]);
  assert.deepEqual(heard(api), ['tracker-open ']);
  api.setTurnOrder([turn('Round', 2), turn('Goblin', 5)]);
  assert.deepEqual(heard(api), ['turn-round 2']);
  api.setTurnOrder([turn('Round', 2), turn('Goblin', 9)], false);
  assert.deepEqual(heard(api), ['turnorder-edit ', 'tracker-close ']);

  const player = api.objects.get('p1');
  api.change(player, { _online: false });
  api.change(player, { _online: true });
  assert.deepEqual(heard(api), ['player-offline Player One', 'player-online Player One']);

  const prev = { ...api.campaign.attrs };
  api.emit('change:campaign:playerpageid', api.campaign, prev);
  api.campaign.attrs.playerpageid = 'page2';
  api.emit('change:campaign:playerpageid', api.campaign, prev);
  assert.equal(heard(api).length, 1, 'the same page again is no change');
});

test('a damaged turn order is read as empty', () => {
  const api = game();
  api.importDef(onEvent('turn', 'turn.change'));
  api.campaign.attrs.turnorder = '{"not":"a list"}';
  api.emit('change:campaign:turnorder', api.campaign, { turnorder: 'not json' });
  assert.deepEqual(heard(api), []);
  api.setTurnOrder([{ id: '-1', custom: 'Goblin', pr: 1 }]);
  assert.deepEqual(heard(api), ['turn']);
});

test('filters choose which tokens and changes count', () => {
  const api = game();
  const orc = api.token({ name: 'Orc', layer: 'objects', represents: '-orc' });
  const elf = api.token({ name: 'Elf', _pageid: 'page2' });
  const listen = (id, filter) => api.importDef(onEvent(id, 'token.change', { filter }));
  listen('by-id', { objectIds: [orc.id] });
  listen('by-page', { pageIds: ['page2'] });
  listen('by-name', { names: ['Orc'] });
  listen('by-character', { characterIds: ['-orc'] });
  listen('by-property', { properties: ['layer'] });
  listen('hidden', { changedTo: { layer: 'gmlayer' } });
  listen('shown', { changedFrom: { layer: 'gmlayer' } });
  listen('dying', { crossing: { property: 'bar1_value', direction: 'below', threshold: 0 } });
  heard(api);
  const after = (token, updates) => {
    api.change(token, updates);
    return heard(api).sort();
  };
  const OF_ORC = ['by-character', 'by-id', 'by-name'];
  assert.deepEqual(after(orc, { left: 200 }), OF_ORC);
  assert.deepEqual(after(elf, { left: 200 }), ['by-page']);
  assert.deepEqual(after(orc, { layer: 'gmlayer' }), [...OF_ORC, 'by-property', 'hidden'].sort());
  assert.deepEqual(after(orc, { layer: 'objects' }), [...OF_ORC, 'by-property', 'shown'].sort());
  assert.deepEqual(after(orc, { left: 200 }), [], 'no change, no event');
  assert.deepEqual(after(orc, { bar1_value: 'x' }), OF_ORC, 'text crosses no line');
});

test('a filter can use what the waiting run knows', () => {
  const api = game();
  const token = api.token();
  const both = (args) => ({ op: 'all', args });
  const eq = (left, right) => ({ op: 'eq', left: { ref: left }, right });
  const listen = {
    id: 'w',
    type: 'awaitEvent',
    event: 'signal',
    filter: {
      signal: 'go',
      condition: both([
        { op: 'eq', left: { ref: 'event.value' }, right: { ref: 'param.word' } },
        eq('var.count', 3),
        { op: 'gt', left: { ref: 'now' }, right: 0 },
        { op: 'startsWith', left: { ref: 'run.id' }, right: 'run-' },
        { op: 'not', arg: { op: 'exists', arg: { ref: 'run.secret' } } },
      ]),
    },
    timeoutMs: 600000,
  };
  const moved = {
    id: 'm',
    type: 'awaitEvent',
    event: 'token.change',
    filter: { binding: 't' },
    timeoutMs: 600000,
  };
  const set = { id: 'v', type: 'variable.set', name: 'count', value: 3 };
  api.importDef(
    base('listen', [set, listen, ...say('heard'), moved, { ...say('moved')[0], id: 's2' }], {
      triggers: [{ id: 'manual', type: 'manual' }],
      parameters: { word: { type: 'string' } },
      bindings: { t: { from: 'ids', ids: [token.id], objectType: 'graphic' } },
    })
  );
  heard(api);
  api.command('!taskautomation instance start --definition listen --param word=please');
  heard(api);
  api.command('!taskautomation signal go --value now');
  assert.deepEqual(heard(api), []);
  api.command('!taskautomation signal go --value please');
  assert.deepEqual(heard(api), ['heard']);
  api.change(api.token(), { left: 500 });
  assert.deepEqual(heard(api), [], 'another token');
  api.change(token, { left: 500 });
  assert.deepEqual(heard(api), ['moved']);
});

test('a trigger can act at once and then stay quiet', () => {
  const api = game();
  const token = api.token();
  api.importDef(onEvent('now', 'token.change', { debounceMs: 5000, leading: true }));
  heard(api);
  const move = (left) => {
    api.change(token, { left });
    return heard(api);
  };
  assert.deepEqual(move(200), ['now']);
  assert.deepEqual(move(210), []);
  assert.deepEqual(move(220), []);
  api.advance(6000);
  assert.deepEqual(heard(api), [], 'nothing follows when it goes quiet');
  assert.deepEqual(move(230), ['now']);
});

test('a quiet period that ends after a restart still counts', () => {
  const api = game();
  const token = api.token();
  api.importDef(onEvent('later', 'token.change', { debounceMs: 60000 }));
  api.change(token, { left: 200 });
  const again = restart(api, 1000);
  heard(again);
  again.advance(60000);
  assert.deepEqual(heard(again), ['later']);
});

test('each token has its own quiet period when asked', () => {
  const api = game();
  const trigger = { cooldownMs: 60000, coalesce: 'objectId' };
  api.importDef(onEvent('each', 'token.change', trigger));
  heard(api);
  const [a, b] = [api.token(), api.token()];
  const move = (token, left) => {
    api.change(token, { left });
    return heard(api).length;
  };
  assert.deepEqual([move(a, 200), move(a, 300), move(b, 200), move(b, 300)], [1, 0, 1, 0]);
});

test('a change made while the sandbox was off is noticed when asked', () => {
  const api = game();
  const token = api.token({ bar1_value: 10 });
  const hp = api.add('attribute', { name: 'hp', current: 5, max: 9, _characterid: '-c' });
  const watch = (id, event, filter) =>
    api.importDef(onEvent(id, event, { reconcile: true, filter }, ' {{event.source}}'));
  watch('bar', 'token.change', { objectIds: [token.id, '-gone'], properties: ['bar1_value'] });
  watch('hp', 'attribute.change', { objectIds: [hp.id] });
  watch('still', 'token.change', { objectIds: [token.id], properties: ['layer'] });
  const first = restart(api, 1000);
  heard(first);
  first.change(token, { bar1_value: 8 });
  assert.deepEqual(heard(first), ['bar native']);
  token.attrs.bar1_value = 3;
  hp.attrs.current = 1;
  const second = restart(first, 1000);
  assert.deepEqual(heard(second).sort(), ['bar reconciled', 'hp reconciled']);
  const third = restart(second, 1000);
  assert.deepEqual(heard(third), [], 'only once');
});

test('a task that does not listen to itself ignores its own changes, unless it says so', () => {
  const api = game();
  const token = api.token({ bar1_value: 0 });
  const make = (id, selfTrigger) =>
    base(
      id,
      [
        {
          id: 't',
          type: 'marker.set',
          target: { ids: [token.id] },
          marker: id,
        },
        ...say(id),
      ],
      {
        triggers: [
          {
            id: 'x',
            type: 'event',
            event: 'token.change',
            selfTrigger,
            filter: { properties: ['statusmarkers'] },
          },
          { id: 'manual', type: 'manual' },
        ],
        access: { mode: 'gmOnly', authority: 'gmService', selfTrigger },
      }
    );
  api.importDef(make('deaf', false));
  heard(api);
  api.command('!taskautomation instance start --definition deaf');
  assert.deepEqual(heard(api), ['deaf']);
});

test('a token named by an event can be the target', () => {
  const api = game();
  const bindings = { t: { from: 'event', objectType: 'graphic', min: 0 } };
  const bind = { binding: 't', from: 'event.objectId' };
  const trigger = { id: 'x', type: 'event', event: 'token.change', bind };
  const mark = { id: 'm', type: 'marker.set', target: { binding: 't' }, marker: 'red' };
  api.importDef(base('mark', [mark], { bindings, triggers: [trigger] }));
  const token = api.token();
  api.change(token, { left: 300 });
  api.advance(20);
  assert.equal(token.attrs.statusmarkers, 'red');
});

// ---------------------------------------------------------------------------
// Times
// ---------------------------------------------------------------------------

const HOUR = 3600 * 1000;

/**
 * Imports a task with a time trigger.
 *
 * @param {object} api Sandbox API.
 * @param {object} trigger Trigger fields.
 * @param {object} [extra] More task fields.
 * @returns {void}
 */
const onTime = (api, trigger, extra) => {
  const triggers = [{ id: 'x', ...trigger }];
  const replace = '--replace ';
  api.command(
    `!taskautomation definition import ${replace}--json ${JSON.stringify(base('tick', say('tick'), { triggers, ...extra }))}`
  );
};

const EVERY_HOUR = { type: 'interval', every: '1h', anchor: '2026-11-01T12:00:00Z' };

test('a task can carry its own times, with a start, an end and a count', () => {
  const api = game();
  onTime(api, {
    ...EVERY_HOUR,
    start: '2026-11-01T14:30:00Z',
    end: '2026-11-01T18:30:00Z',
    maxCount: 3,
  });
  const ticks = [];
  for (let i = 1; i <= 8; i += 1) {
    api.advance(HOUR);
    ticks.push(heard(api).length);
  }
  assert.deepEqual(ticks, [0, 0, 1, 1, 1, 0, 0, 0]);
});

test('publishing a task again moves, keeps or removes its times', () => {
  const api = game();
  onTime(api, EVERY_HOUR);
  const times = () => Object.values(api.taState().schedules);
  const [first] = times();
  onTime(api, EVERY_HOUR);
  assert.equal(times()[0].id, first.id);
  assert.equal(times()[0].revision, 1);
  onTime(api, { ...EVERY_HOUR, every: '2h' });
  assert.equal(times()[0].id, first.id);
  heard(api);
  api.advance(HOUR);
  assert.deepEqual(heard(api), []);
  api.advance(HOUR);
  assert.deepEqual(heard(api), ['tick']);
  onTime(api, { type: 'daily', time: '19:00', offset: '+00:00' });
  assert.equal(times()[0].spec.kind, 'daily');
  onTime(api, { type: 'weekly', time: '19:00', offset: '+00:00', days: ['mon'] });
  assert.equal(times()[0].spec.kind, 'weekly');
  onTime(api, { type: 'at', at: '2026-11-01T20:00:00Z' });
  assert.equal(times()[0].spec.kind, 'once');
  onTime(api, { type: 'manual' });
  assert.deepEqual(times(), []);
});

test('a time trigger can name its targets', () => {
  const api = game();
  const token = api.token();
  const mark = { id: 'm', type: 'marker.set', target: { binding: 't' }, marker: 'red' };
  onTime(
    api,
    { ...EVERY_HOUR, bind: { binding: 't', ids: [token.id] } },
    {
      steps: [mark],
      bindings: { t: { from: 'ids', ids: [], objectType: 'graphic', min: 0 } },
    }
  );
  api.advance(HOUR + 100);
  assert.equal(token.attrs.statusmarkers, 'red');
});

test('times of a disabled task wait until it is enabled', () => {
  const api = game();
  api.importDef(base('tick', say('tick')));
  api.command('!taskautomation schedule add --definition tick --every 1h --yes');
  api.command('!taskautomation definition disable --id tick');
  heard(api);
  api.advance(HOUR * 2);
  assert.deepEqual(heard(api), []);
  api.command('!taskautomation definition enable --id tick');
  api.advance(HOUR);
  assert.ok(heard(api).includes('tick'));
});

/**
 * Plays the same five missed hours under an overdue policy.
 *
 * @param {object} overdue Policy.
 * @returns {{ticks: number, incident: object}} Ticks after the restart, and the last incident.
 */
function afterFiveHoursOff(overdue) {
  const api = game();
  onTime(api, { ...EVERY_HOUR, overdue });
  const again = restart(api, 5.5 * HOUR);
  again.advance(60000);
  const ticks = heard(again).length;
  const [incident] = Object.values(again.taState().incidents);
  return { ticks, incident };
}

test('missed times follow the policy of the trigger', () => {
  const skip = afterFiveHoursOff({ mode: 'skip' });
  assert.equal(skip.ticks, 0);
  assert.deepEqual([skip.incident.count, skip.incident.status], [5, 'open']);
  const once = afterFiveHoursOff({ mode: 'runOnce' });
  assert.equal(once.ticks, 1);
  assert.deepEqual([once.incident.count, once.incident.status], [5, 'resolved']);
  const expire = afterFiveHoursOff({ mode: 'expire' });
  assert.equal(expire.ticks, 0);
  assert.deepEqual([expire.incident.count, expire.incident.status], [5, 'resolved']);
  const review = afterFiveHoursOff({ mode: 'review' });
  assert.equal(review.ticks, 0);
  assert.equal(review.incident.status, 'open');
});

test('missed times do not count past the number asked for', () => {
  const api = game();
  onTime(api, { ...EVERY_HOUR, maxCount: 3, overdue: { mode: 'skip' } });
  const again = restart(api, 5.5 * HOUR);
  const [incident] = Object.values(again.taState().incidents);
  assert.equal(incident.count, 2, 'the first run was at noon');
  heard(again);
  again.advance(3 * HOUR);
  assert.deepEqual(heard(again), []);
});

test('times passed while paused are skipped, or caught up on, as the GM asks', () => {
  const run = (mode) => {
    const api = game();
    onTime(api, { ...EVERY_HOUR, overdue: { mode: 'runOnce' } });
    const [id] = Object.keys(api.taState().schedules);
    api.command(`!taskautomation schedule pause --id ${id}`);
    heard(api);
    api.advance(3.5 * HOUR);
    assert.deepEqual(heard(api), []);
    api.command(`!taskautomation schedule resume --id ${id} --mode ${mode}`);
    return heard(api).filter((text) => text === 'tick').length;
  };
  assert.equal(run('skipPausedRange'), 0);
  assert.equal(run('catchUp'), 1);
});

test('a fixed delay is counted from the end of each run, also across restarts', () => {
  const api = game();
  const wait = { id: 'w', type: 'wait', durationMs: 600000 };
  const trigger = { ...EVERY_HOUR, mode: 'fixedDelay', overdue: { mode: 'runOnce' } };
  onTime(api, trigger, { steps: [...say('tick'), wait] });
  assert.deepEqual(heard(api), ['tick']);
  const again = restart(api, 1000);
  heard(again);
  again.advance(HOUR);
  assert.deepEqual(heard(again), []);
  again.advance(600000);
  assert.deepEqual(heard(again), ['tick']);

  const [schedule] = Object.values(again.taState().schedules);
  delete again.taState().instances[schedule.cursor.waitingRun];
  const third = restart(again, 1000);
  third.advance(60000);
  assert.deepEqual(heard(third), ['tick'], 'a run that is lost does not hold it up');
});

test('a time whose target is gone is reported', () => {
  const api = game();
  const bindings = { t: { from: 'ids', ids: ['-gone'], objectType: 'graphic' } };
  onTime(api, EVERY_HOUR, { bindings });
  heard(api);
  api.advance(HOUR + 100);
  assert.deepEqual(heard(api), []);
  const [incident] = Object.values(api.taState().incidents);
  assert.equal(incident.cause, 'bindingFailed');
});
