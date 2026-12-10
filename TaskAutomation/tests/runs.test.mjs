// How runs behave when things go wrong or wait: limits, retries, joins,
// decisions, restarts and the events that start tasks; and how the
// dashboard reports it.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox, decode, restart } from './roll20-stub.mjs';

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

const POLICY = { concurrency: 'allow', maxConcurrent: 5 };
const SELECTED = { bindings: { t: { from: 'selected', objectType: 'graphic' } } };
const base = (id, steps, extra = {}) => ({
  schemaVersion: 1,
  id,
  name: id,
  triggers: [{ id: 'manual', type: 'manual' }],
  access: { mode: 'gmOnly', authority: 'gmService' },
  policy: POLICY,
  steps,
  ...extra,
});
const say = (id, text) => ({ id, type: 'chat.send', text });
const wait = (id, durationMs = 60000) => ({ id, type: 'wait', durationMs });

/**
 * Imports and starts a task.
 *
 * @param {object} api Sandbox API.
 * @param {object} def Task.
 * @param {object[]} [selected] Selected tokens.
 * @param {string} [player] Who starts it.
 * @returns {object} The run.
 */
function start(api, def, selected = [], player = 'gm1') {
  api.importDef(def);
  api.command(`!taskautomation instance start --definition ${def.id}`, selected, player);
  api.advance(10);
  return api.lastRun();
}

/**
 * Counts the plain chat messages with this text.
 *
 * @param {object} api Sandbox API.
 * @param {string} text Text.
 * @returns {number} Messages.
 */
const sent = (api, text) => api.chat.filter((c) => c.text === text).length;

test('a run ends at its time limit or lifetime', () => {
  const api = game();
  const limited = (id, step, extra) =>
    start(api, base(id, [step], { policy: { ...POLICY, ...extra } }));
  const slow = limited('slow', wait('w'), { timeoutMs: 5000 });
  const old = limited('old', wait('w'), { lifetimeMs: 5000 });
  const quick = limited('quick', say('s', 'x'), { timeoutMs: 5000 });
  api.advance(6000);
  assert.equal(api.run(slow.id).status, 'failed');
  assert.equal(api.run(slow.id).error.reason, 'runTimeout');
  assert.equal(api.run(old.id).status, 'expired');
  assert.equal(api.run(quick.id).status, 'completed');
});

test('values a token cannot hold fail the step and change nothing', () => {
  const api = game();
  const token = api.token({ left: 105, layer: 'objects' });
  const set = (prop, value) => {
    const step = { id: 'x', type: 'token.set', target: { binding: 't' }, set: { [prop]: value } };
    return start(api, base(`set-${prop}-${typeof value}`, [step], SELECTED), [token]);
  };
  assert.equal(set('left', 'middle').error.reason, 'notNumber');
  assert.equal(set('layer', 'attic').error.reason, 'badValue');
  assert.equal(set('bar1_value', true).error.reason, 'badValue');
  assert.equal(set('tint_color', 'red').error.reason, 'badValue');
  assert.equal(set('fliph', 'yes').error.reason, 'badValue');
  assert.equal(set('name', 5).error.reason, 'badValue');
  assert.equal(token.attrs.left, 105);
  assert.equal(token.attrs.layer, 'objects');

  for (const [prop, value] of [
    ['left', 300],
    ['bar1_value', 7],
    ['bar2_value', 'ten'],
    ['fliph', true],
  ]) {
    assert.equal(set(prop, value).status, 'completed', prop);
    assert.equal(token.attrs[prop], value);
  }
});

test('a player cannot change what only the GM may change', () => {
  const api = game();
  const mine = api.token({ name: 'Mine', controlledby: 'p1' });
  const step = { id: 'x', type: 'token.set', target: { binding: 't' }, set: { name: 'King' } };
  const access = { mode: 'players', players: ['p1'], authority: 'initiator' };
  const run = start(api, base('rename', [step], { ...SELECTED, access }), [mine], 'p1');
  assert.equal(run.error.reason, 'gmProperty');
  assert.equal(mine.attrs.name, 'Mine');
});

test('targets can be found afresh at each step, or taken from a variable', () => {
  const api = game();
  api.token({ name: 'Orc' });
  const query = { name: 'Orc', max: 5, evaluate: 'step' };
  const mark = (target) => ({ id: 'm', type: 'marker.set', target, marker: 'red' });
  start(
    api,
    base('hunt', [wait('w', 1000), mark({ binding: 't' })], {
      bindings: { t: { from: 'query', objectType: 'graphic', query } },
    })
  );
  // This one arrives after the start.
  const late = api.token({ name: 'Orc' });
  api.advance(1000);
  assert.equal(late.attrs.statusmarkers, 'red');

  const other = api.token({ name: 'Elf' });
  const choose = { id: 'v', type: 'variable.set', name: 'who', value: other.id };
  start(api, base('chosen', [choose, mark({ ref: 'var.who' })]));
  assert.equal(other.attrs.statusmarkers, 'red');
});

test('bindings can be counted in a message', () => {
  const api = game();
  const tokens = [api.token(), api.token()];
  start(api, base('count', [say('s', '{{bindings.t.count}} tokens')], SELECTED), tokens);
  assert.equal(sent(api, '2 tokens'), 1);
});

test('a task can pause or cancel a run it names, but only with the GM behind it', () => {
  const api = game();
  const slow = start(api, base('slow', [wait('w')]));
  const control = (type) => ({ id: 'c', type, scope: 'run', run: slow.id });
  start(api, base('pauser', [control('task.pause')]));
  assert.equal(api.run(slow.id).status, 'paused');
  const access = { mode: 'players', players: ['p1'], authority: 'initiator' };
  const sneak = start(api, base('sneak', [control('task.cancel')], { access }), [], 'p1');
  assert.equal(sneak.error.reason, 'runNotOwned');
  assert.equal(api.run(slow.id).status, 'paused');
  start(api, base('ender', [control('task.cancel')]));
  assert.equal(api.run(slow.id).status, 'cancelled');
});

test('a join on any success waits for the last branch, and fails when none succeeds', () => {
  const api = game();
  const missing = (id) => ({ id, type: 'marker.set', target: { ids: ['-gone'] }, marker: 'red' });
  const join = (id, last) => {
    const branches = [
      { id: 'a', steps: [missing('a1')] },
      { id: 'b', steps: [wait('b1', 1000), last] },
    ];
    const parallel = { id: 'p', type: 'parallel', join: 'anySuccess', branches };
    return start(api, base(id, [parallel, say('end', `${id} done`)]));
  };
  const lucky = join('lucky', say('b2', 'made it'));
  const doomed = join('doomed', missing('b2'));
  assert.equal(api.run(lucky.id).status, 'waiting', 'one failed branch decides nothing');
  api.advance(1100);
  assert.equal(api.run(lucky.id).status, 'completed');
  assert.equal(sent(api, 'lucky done'), 1);
  assert.equal(api.run(doomed.id).status, 'failed');
  assert.equal(sent(api, 'doomed done'), 0);
});

test('a step that hits a rate limit is retried later', () => {
  const api = game();
  const steps = [
    { ...say('s', 'again'), onError: 'retry', retry: { maxAttempts: 3, baseDelayMs: 30000 } },
    wait('w', 100),
  ];
  const loop = { id: 'l', type: 'loop', mode: 'count', count: 31, steps };
  const { id } = start(api, base('chatty', [loop]));
  api.advance(10000);
  assert.equal(sent(api, 'again'), 30, 'at most 30 messages a minute');
  assert.equal(api.run(id).branches.main.wait.kind, 'retry');
  api.advance(70000);
  assert.equal(sent(api, 'again'), 31);
  assert.equal(api.run(id).status, 'completed');
});

const SILENT = { id: 'q', type: 'integration.call', adapter: 'reference', action: 'silent' };

test('the GM decides what becomes of an action whose outcome is unknown', () => {
  const decided = (action) => {
    const api = game();
    const { id } = start(api, base('ask', [SILENT, say('s', 'carried on')]));
    api.advance(2100);
    api.clearChat();
    api.command(`!taskautomation instance inspect --id ${id}`);
    assert.match(api.allText(), /an action may or may not have happened/);
    api.command(`!taskautomation instance decide --id ${id} --action ${action}`);
    const token = /instance decide --confirm (\S+?)"/.exec(api.allChat())?.[1];
    if (token) {
      api.command(`!taskautomation instance decide --confirm ${token}`);
    }
    api.advance(10);
    const run = api.run(id);
    const journal = Object.values(run.journal).find((e) => e.stepId === 'q');
    return { run, said: sent(api, 'carried on'), journal: journal.status };
  };
  const skipped = decided('skip');
  assert.equal(skipped.said, 1);
  assert.equal(skipped.journal, 'skipped');
  const complete = decided('complete');
  assert.equal(complete.said, 1);
  assert.equal(complete.journal, 'confirmed');
  const retried = decided('retry');
  assert.equal(retried.said, 0);
  assert.equal(retried.run.status, 'waiting');
  assert.equal(retried.run.branches.main.attempts.q, 2);
  assert.equal(decided('cancel').run.status, 'cancelled');
});

test('a wait for an event keeps the rest of its time while paused', () => {
  const api = game();
  const listen = {
    id: 'w',
    type: 'awaitEvent',
    event: 'signal',
    filter: { signal: 'go' },
    timeoutMs: 10000,
    saveAs: 'got',
  };
  const { id } = start(api, base('listen', [listen, say('s', 'heard {{var.got.matched}}')]));
  api.advance(4000);
  api.command(`!taskautomation instance pause --id ${id}`);
  api.advance(60000);
  api.command(`!taskautomation instance resume --id ${id}`);
  api.advance(5900);
  assert.equal(sent(api, 'heard false'), 0);
  api.advance(200);
  assert.equal(sent(api, 'heard false'), 1);
});

test('a restart does what the task asks: carry on, ask the GM, or stop', () => {
  const after = (mode) => {
    const api = game();
    const def = base('slow', [wait('w')], { policy: { ...POLICY, restart: mode } });
    const { id } = start(api, def);
    return restart(api, 1000).run(id);
  };
  assert.equal(after('reconcile').status, 'waiting');
  const asked = after('review');
  assert.equal(asked.status, 'review');
  assert.equal(asked.review.reason, 'restartPolicyReview');
  const stopped = after('fail');
  assert.equal(stopped.status, 'failed');
  assert.equal(stopped.error.reason, 'restartPolicyFail');
});

test('a run waiting for an adapter asks the GM after a restart', () => {
  const api = game();
  const { id } = start(api, base('ask', [SILENT]));
  const again = restart(api, 500).run(id);
  assert.equal(again.status, 'review');
  assert.equal(again.review.reason, 'uncertainOutcome');
});

/**
 * Makes a task that an event starts; it says its own ID.
 *
 * @param {string} id ID.
 * @param {object} trigger Trigger fields.
 * @returns {object} Task.
 */
const onEvent = (id, trigger) => base(id, [say('s', id)], { triggers: [{ id: 'x', ...trigger }] });
const onTokenChange = (id, extra) =>
  onEvent(id, { type: 'event', event: 'token.change', ...extra });

test('attribute changes and removals start tasks', () => {
  const api = game();
  const hero = api.add('character', { name: 'Hero' });
  const hp = api.add('attribute', { name: 'hp', current: '10', max: '10', _characterid: hero.id });
  const listen = (id, event, filter) =>
    api.importDef(onEvent(id, { type: 'event', event, filter: { attribute: 'hp', ...filter } }));
  listen('hurt', 'attribute.change', {
    crossing: { property: 'current', direction: 'below', threshold: 5 },
  });
  listen('gone', 'attribute.destroy');
  const change = (current) => {
    api.change(hp, { current });
    api.advance(10);
  };
  change('8');
  change('8');
  assert.equal(sent(api, 'hurt'), 0);
  change('3');
  change('2');
  assert.equal(sent(api, 'hurt'), 1, 'only crossing the line counts');
  assert.equal(sent(api, 'gone'), 0);
  hp.remove();
  api.advance(10);
  assert.equal(sent(api, 'gone'), 1);
});

test('an event can be filtered by an expression', () => {
  const api = game();
  const token = api.token();
  const condition = { op: 'gt', left: { ref: 'event.new.left' }, right: 500 };
  api.importDef(onTokenChange('far', { filter: { condition } }));
  const move = (left) => {
    api.change(token, { left });
    api.advance(10);
  };
  move(400);
  assert.equal(sent(api, 'far'), 0);
  move(700);
  assert.equal(sent(api, 'far'), 1);
});

test('chat starts a task only in the channels it listens to', () => {
  const api = game();
  const listen = (id, match, extra) =>
    api.importDef(onEvent(id, { type: 'chat', match, ...extra }));
  listen('equal', { equals: 'Open Sesame' });
  listen('begin', { startsWith: 'open' });
  listen('within', { contains: 'sesame' });
  listen('secret', { contains: 'sesame' }, { private: true, channels: ['whisper'] });
  const heard = (text, type) => {
    api.clearChat();
    api.say(text, 'p1', type);
    api.advance(10);
    return ['equal', 'begin', 'within', 'secret'].filter((id) => sent(api, id));
  };
  assert.deepEqual(heard('open sesame'), ['equal', 'begin', 'within']);
  assert.deepEqual(heard('please open SESAME now', 'emote'), ['within']);
  assert.deepEqual(heard('open sesame', 'whisper'), [], 'whispers stay private by default');
  assert.deepEqual(heard('hello'), []);
});

test('a disabled task ignores its events', () => {
  const api = game();
  const token = api.token();
  api.importDef(onTokenChange('moved'));
  api.command('!taskautomation definition disable --id moved');
  api.change(token, { left: 500 });
  api.advance(10);
  assert.equal(sent(api, 'moved'), 0);
});

test('a burst of events is capped and reported once', () => {
  const api = game();
  const token = api.token();
  api.importDef(onTokenChange('moved', { burst: { count: 2, windowMs: 60000 } }));
  for (let i = 1; i <= 5; i += 1) {
    api.change(token, { left: 105 + i });
    api.advance(10);
  }
  assert.equal(sent(api, 'moved'), 2);
  const capped = Object.values(api.taState().incidents).filter((i) => i.cause === 'burstCap');
  assert.equal(capped.length, 1);
});

/**
 * Shows a dashboard section.
 *
 * @param {object} api Sandbox API.
 * @param {string} view Section and page.
 * @returns {string} Its HTML.
 */
function dashboard(api, view) {
  api.command(`!taskautomation dashboard view ${view}`);
  api.command('!taskautomation dashboard open');
  api.advance(3000);
  const { notes = '', gmnotes = '' } = api.handout('TaskAutomation - Dashboard').attrs;
  return decode(notes + gmnotes);
}

test('the dashboard history gives each reason and turns pages', () => {
  const api = game();
  api.command('!taskautomation config set dashboardRows 10');
  const missing = { id: 'm', type: 'marker.set', target: { ids: ['-gone'] }, marker: 'red' };
  api.importDef(base('bad', [missing]));
  for (let i = 0; i < 11; i += 1) {
    api.command('!taskautomation instance start --definition bad');
    api.advance(10);
  }
  const first = dashboard(api, 'history');
  assert.match(first, /No targets left for this step\. @ m/);
  assert.match(first, /Page 1 of 2/);
  assert.match(first, /dashboard view history 2/);
  assert.doesNotMatch(first, /Previous/);
  const second = dashboard(api, 'history 2');
  assert.match(second, /Page 2 of 2/);
  assert.match(second, /dashboard view history 1/);
  assert.match(second, /instance rerun --id /);
});

test('the dashboard lists what starts each task, and offers to enable it again', () => {
  const api = game();
  api.importDef(onTokenChange('moved'));
  api.importDef(onEvent('bell', { type: 'signal', name: 'ring' }));
  api.command('!taskautomation definition disable --id bell');
  api.command('!taskautomation definition create --name Draft --id draft');
  const html = dashboard(api, 'definitions');
  assert.match(html, /token\.change/);
  assert.match(html, /signal:ring/);
  assert.match(html, /definition enable --id bell/);
  assert.match(html, /definition disable --id moved/);
  assert.doesNotMatch(html, /definition enable --id draft/, 'nothing is published to enable');
});

test('the dashboard warns about a task that started too often, and about stop-all', () => {
  const api = game();
  api.importDef(base('eager', [say('s', 'x')]));
  for (let i = 0; i < 70; i += 1) {
    api.command('!taskautomation instance start --definition eager');
  }
  assert.match(dashboard(api, 'overview'), /Task eager was disabled because it started too often/);
  api.clearChat();
  api.command('!taskautomation stop-all --preview');
  const token = /stop-all --confirm (\S+?)"/.exec(api.allChat())[1];
  api.command(`!taskautomation stop-all --confirm ${token}`);
  assert.match(dashboard(api, 'overview'), /Stopped \(stop-all\)/);
});
