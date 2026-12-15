// Tasks and drafts with the wrong kind of value in a field: the Mod says what
// is wrong instead of failing.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { validateDefinition } from '../src/schema.js';
import { createSandbox } from './roll20-stub.mjs';

const SAY = { id: 's', type: 'chat.send', text: 'said' };
const FULL = {
  schemaVersion: 1,
  id: 'a',
  name: 'A',
  description: 'All kinds of field',
  enabled: true,
  parameters: { p: { type: 'string', enum: ['x'], maxLength: 5, required: false } },
  bindings: {
    t: { from: 'ids', ids: ['-a'], objectType: 'graphic', min: 0, max: 3 },
    q: { from: 'query', objectType: 'graphic', query: { name: 'x', max: 3, evaluate: 'step' } },
    u: {
      from: 'selected',
      objectType: 'graphic',
      min: 0,
      alternate: { from: 'ids', ids: ['-a'] },
    },
  },
  access: {
    mode: 'gmOnly',
    authority: 'gmService',
    players: ['all'],
    capabilities: { actions: ['chat.send'], maxTargets: 2 },
  },
  policy: {
    concurrency: 'allow',
    retry: { maxAttempts: 2 },
    overdue: { mode: 'catchUpBounded', catchUp: { max: 2 } },
    recursion: { allow: true, maxDepth: 2 },
  },
  triggers: [
    { id: 'm', type: 'manual' },
    {
      id: 'e',
      type: 'event',
      event: 'token.change',
      burst: { count: 2, windowMs: 1000 },
      filter: { properties: ['left'], changedTo: { layer: 'x' }, condition: true },
      bind: { binding: 't', from: 'event.objectId' },
    },
    { id: 'w', type: 'weekly', time: '19:00', offset: '+00:00', days: ['mon'] },
  ],
  steps: [
    SAY,
    { id: 'if', type: 'if', condition: true, then: [{ ...SAY, id: 's1' }], else: [] },
    { id: 'l', type: 'loop', mode: 'count', count: 2, steps: [{ ...SAY, id: 's2' }] },
    {
      id: 'p',
      type: 'parallel',
      join: 'all',
      branches: [
        { id: 'b1', steps: [{ ...SAY, id: 's3' }] },
        { id: 'b2', steps: [{ ...SAY, id: 's4' }] },
      ],
      merge: [{ name: 'z', var: 'a', reducer: 'sum', from: ['b1'] }],
    },
    { id: 'c', type: 'call', definition: 'b', params: { x: 1 }, bindings: { t: { binding: 't' } } },
    { id: 'k', type: 'token.set', target: { binding: 't' }, set: { left: 5 } },
  ],
};

/**
 * Lists the way to every value in a task.
 *
 * @param {*} node Value.
 * @param {string[]} path Way to it.
 * @returns {string[][]} Ways.
 */
function ways(node, path = []) {
  const inside =
    node && typeof node === 'object'
      ? Object.keys(node).flatMap((key) => ways(node[key], [...path, key]))
      : [];
  return [path, ...inside];
}

/**
 * Copies the full task with one value replaced.
 *
 * @param {string} path Dotted way to the value.
 * @param {*} value New value.
 * @returns {object} Task.
 */
function withValue(path, value) {
  const copy = structuredClone(FULL);
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((node, key) => node[key], copy)[last] = value;
  return copy;
}

/**
 * Lists the problems of a task as "path code".
 *
 * @param {object} def Task.
 * @returns {string[]} Problems.
 */
const problems = (def) => validateDefinition(def).errors.map((e) => `${e.path} ${e.code}`);

const WRONG_LISTS = [5, 'x', true, null, {}];

/**
 * Creates a ready game whose `ta` runs a TaskAutomation command and returns
 * what it answered, as plain text.
 *
 * @returns {object} Sandbox API.
 */
function game() {
  const api = createSandbox();
  api.ready();
  api.ta = (command) => {
    api.clearChat();
    api.command(`!taskautomation ${command}`);
    return api.allText();
  };
  return api;
}

test('no value of the wrong kind, anywhere in a task, stops it being checked', () => {
  assert.deepEqual(problems(FULL), []);
  const values = [null, 5, 'x', true, [], {}, [null], [5], ['x'], [[]], { x: 1 }, { length: 3 }];
  for (const way of ways(FULL).slice(1)) {
    const path = way.join('.');
    for (const value of values) {
      assert.doesNotThrow(
        () => validateDefinition(withValue(path, value)),
        `${path} = ${JSON.stringify(value)}`
      );
    }
  }
});

test('a list or object of the wrong kind is named', () => {
  for (const [path, expected, values = WRONG_LISTS] of [
    ['triggers', 'triggers notArray'],
    ['steps', 'steps noSteps'],
    ['parameters', 'parameters notObject', [5, 'x', null, []]],
    ['bindings', 'bindings notObject', [5, 'x', null, []]],
    ['access', 'access notObject', [5, 'x', null, []]],
    ['policy', 'policy notObject', [5, 'x', null, []]],
    ['bindings.t.ids', 'bindings.t.ids notIdList', [...WRONG_LISTS, [5]]],
    ['bindings.u.alternate.ids', 'bindings.u.alternate.ids notIdList', [...WRONG_LISTS, [5]]],
    ['bindings.q.query', 'bindings.q.query notObject', [5, 'x', null, []]],
    ['access.players', 'access.players notIdList', [...WRONG_LISTS, [5]]],
    ['access.capabilities.actions', 'access.capabilities.actions unknownAction'],
    ['triggers.1.filter', 'triggers.e.filter notObject', [5, 'x', null, []]],
    ['steps.1.then', 'step:if.then notArray'],
    ['steps.2.steps', 'step:l.steps notArray'],
    ['steps.3.branches', 'step:p.branches branchCount'],
    ['steps.3.merge', 'step:p.merge notArray'],
    ['steps.3.merge.0.from', 'step:p.merge.0 badMerge', [...WRONG_LISTS, [5]]],
    ['steps.3.merge.0.var', 'step:p.merge.0 badMerge', [5, null, []]],
    ['steps.4.bindings', 'step:c.bindings notObject', [5, 'x', null, []]],
  ]) {
    for (const value of values) {
      const found = problems(withValue(path, value));
      assert.ok(found.includes(expected), `${path} = ${JSON.stringify(value)}: ${found}`);
    }
  }
});

test('importing a task whose triggers are not a list says so', () => {
  const api = game();
  for (const value of [5, 'x', true, {}]) {
    const answer = api.ta(
      `definition import --json ${JSON.stringify(withValue('triggers', value))}`
    );
    assert.match(answer, /a has 1 problems:[\s\S]*triggers/, JSON.stringify(value));
    assert.doesNotMatch(answer, /Something went wrong/);
  }
  for (const path of ['bindings.u.alternate.ids', 'steps.3.merge.0.from']) {
    const def = withValue(path, {});
    assert.match(api.ta(`definition import --json ${JSON.stringify(def)}`), /has 1 problems/, path);
  }
  assert.deepEqual(Object.keys(api.taState().definitions), []);
  assert.doesNotMatch(api.logs.join('\n'), /ERROR/);
});

test('a draft with a mistake in it can still be shown and put right', () => {
  const api = game();
  const edit = (patch) =>
    api.ta(`definition step edit --id a --step p --json ${JSON.stringify(patch)}`);
  const good = FULL.steps[3].branches;
  for (const patch of [
    { branches: 5 },
    { branches: {} },
    { branches: [null] },
    { branches: [{ id: 'b1', steps: 'x' }] },
    { steps: 5 },
    { then: 'x', else: true },
  ]) {
    const name = JSON.stringify(patch);
    api.ta(
      `definition import --replace --json ${JSON.stringify({ ...FULL, steps: [FULL.steps[3]] })}`
    );
    assert.match(edit(patch), /updated/, name);
    assert.match(api.ta('definition show --id a'), /parallel/, name);
    assert.match(api.ta('definition validate --id a'), /problems/, name);
    assert.match(
      api.ta('definition step add --id a --block p/branch/b1 --json {"id":"n","type":"stop"}'),
      /Cannot place|updated/,
      name
    );
    assert.match(api.ta('definition step edit --id a --step zz --json {"text":"y"}'), /no step zz/);
    assert.match(api.ta('definition step remove --id a --step zz'), /no step zz/, name);
    assert.match(edit({ branches: good, steps: null, then: null, else: null }), /updated/, name);
    assert.match(api.ta('definition validate --id a'), /a is valid/, name);
  }
  assert.doesNotMatch(api.logs.join('\n'), /ERROR/);
});

test('a trigger added from chat must be an object', () => {
  const api = game();
  api.ta(`definition import --json ${JSON.stringify({ ...FULL, steps: [SAY] })}`);
  for (const value of [null, 5, '"x"', '[]', 'true']) {
    assert.match(
      api.ta(`definition trigger add --id a --json ${value}`),
      /must be a JSON object/,
      String(value)
    );
  }
  assert.match(api.ta('definition show --id a'), /m:manual/);
  // One left in a draft by an earlier version can still be worked around.
  api.taState().definitions.a.draft.triggers.push(null);
  assert.match(api.ta('definition show --id a'), /m:manual/);
  assert.match(
    api.ta('definition trigger add --id a --json {"id":"n","type":"manual"}'),
    /updated/
  );
  assert.match(api.ta('definition trigger remove --id a --trigger n'), /updated/);
  api.taState().definitions.a.draft.triggers = 'x';
  assert.match(api.ta('definition show --id a'), /Triggers:? —/);
  assert.match(api.ta('definition trigger remove --id a --trigger n'), /no trigger n/);
  assert.doesNotMatch(api.logs.join('\n'), /ERROR/);
});
