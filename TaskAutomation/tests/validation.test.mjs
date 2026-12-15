// The definition validator, the expression language and schedule specs, rule
// by rule: what each refuses, where it says the problem is, and what it lets
// through.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { convert, evaluate, MISSING, validateExpression } from '../src/expressions.js';
import { nextAtOrAfter, normaliseSpec } from '../src/recurrence.js';
import { checkParamValue, validateDefinition } from '../src/schema.js';
import { byteLength, slugify } from '../src/utils.js';

const STEP = { id: 's', type: 'chat.send', text: 'Hello' };
const SERVICE = { mode: 'gmOnly', authority: 'gmService' };

/**
 * Validates a task and lists its problems as "path code".
 *
 * @param {object} extra Fields on top of a valid task.
 * @returns {string[]} Problems.
 */
function problems(extra) {
  const def = {
    schemaVersion: 1,
    id: 'a',
    name: 'A',
    access: SERVICE,
    steps: [STEP],
    ...extra,
  };
  return validateDefinition(def).errors.map((e) => `${e.path} ${e.code}`);
}

/**
 * Lists the problems of a task with one step.
 *
 * @param {object} step Step fields (its ID is `x`).
 * @param {object} [extra] Further task fields.
 * @returns {string[]} Problems.
 */
const stepProblems = (step, extra = {}) => problems({ steps: [{ id: 'x', ...step }], ...extra });

const BOUND = { bindings: { t: { from: 'ids', ids: ['-a'], objectType: 'graphic' } } };
const T = { binding: 't' };

test('a valid task has no problems', () => {
  assert.deepEqual(problems({}), []);
  assert.deepEqual(problems({ steps: [] }), ['steps noSteps']);
  assert.equal(validateDefinition('x').errors[0].code, 'notObject');
});

test('parameters are checked against their type and limits', () => {
  const ok = (spec, value) => checkParamValue(spec, value).ok;
  const error = (spec, value) => checkParamValue(spec, value).error;
  assert.equal(ok({ type: 'number', min: 1, max: 5 }, 5), true);
  assert.equal(error({ type: 'number', max: 5 }, 6), 'outOfRange');
  assert.equal(error({ type: 'number' }, '6'), 'notNumber');
  assert.equal(ok({ type: 'boolean' }, false), true);
  assert.equal(error({ type: 'boolean' }, 'false'), 'notBoolean');
  assert.equal(ok({ type: 'id' }, '-Nabc_1'), true);
  assert.equal(error({ type: 'id' }, 'not an id'), 'badId');
  assert.equal(ok({ type: 'string', enum: ['a', 'b'] }, 'b'), true);
  assert.equal(error({ type: 'string', enum: ['a', 'b'] }, 'c'), 'badEnum');
  assert.equal(error({ type: 'string', maxLength: 2 }, 'abc'), 'stringTooLong');
  assert.equal(error({ type: 'string' }, 5), 'notString');
  assert.equal(error({ type: 'date' }, 'x'), 'badEnum');
  assert.deepEqual(
    problems({ parameters: { n: { type: 'number', default: 'x' }, d: { type: 'date' }, q: 5 } }),
    ['parameters.n.default notNumber', 'parameters.d.type badEnum', 'parameters.q notObject']
  );
});

test('target bindings name a source, a type and sane limits', () => {
  const binding = (spec) => problems({ bindings: { t: spec } });
  const graphic = (extra) => binding({ objectType: 'graphic', ...extra });
  assert.deepEqual(binding('selected'), ['bindings.t notObject']);
  assert.deepEqual(binding({ from: 'magic', objectType: 'spell' }), [
    'bindings.t.from badEnum',
    'bindings.t.objectType badEnum',
  ]);
  assert.deepEqual(graphic({ from: 'ids', ids: 'abc' }), ['bindings.t.ids notIdList']);
  assert.deepEqual(graphic({ from: 'param', param: 'who' }), ['bindings.t.param unknownParam']);
  assert.deepEqual(graphic({ from: 'selected', alternate: { from: 'query' } }), [
    'bindings.t.alternate badEnum',
  ]);
  assert.deepEqual(graphic({ from: 'query' }), ['bindings.t.query notObject']);
  assert.deepEqual(
    graphic({ from: 'query', query: { max: 500, evaluate: 'always', colour: 'red' } }),
    [
      'bindings.t.query.colour unknownField',
      'bindings.t.query.max outOfRange',
      'bindings.t.query.evaluate badEnum',
    ]
  );
  assert.deepEqual(graphic({ from: 'query', query: { max: 5, evaluate: 'step' } }), []);
});

test('access and run policies are checked', () => {
  const access = (extra) => problems({ access: { ...SERVICE, ...extra } });
  assert.deepEqual(access({ capabilities: 'all' }), ['access.capabilities notObject']);
  assert.deepEqual(access({ capabilities: { actions: ['fly'] } }), [
    'access.capabilities.actions unknownAction',
  ]);
  const policy = (p) => problems({ policy: p });
  assert.deepEqual(policy({ maxConcurrent: 0, maxQueue: 1.5 }), [
    'policy.maxConcurrent outOfRange',
    'policy.maxQueue outOfRange',
  ]);
  assert.deepEqual(policy({ recursion: true }), ['policy.recursion notObject']);
  assert.deepEqual(policy({ recursion: { allow: true, depth: 2 } }), [
    'policy.recursion.depth unknownField',
  ]);
  assert.deepEqual(policy({ recursion: { allow: true, maxDepth: 2 } }), []);
  assert.deepEqual(policy({ retry: { maxAttempts: 99, jitterMs: -1 } }), [
    'policy.retry.maxAttempts outOfRange',
    'policy.retry.jitterMs outOfRange',
  ]);
});

test('triggers are checked by their type', () => {
  const trigger = (tr) => problems({ triggers: [{ id: 'x', ...tr }] });
  const at = (p) => `triggers.x${p}`;
  assert.deepEqual(trigger({ type: 'dream' }), [at('.type badEnum')]);
  assert.deepEqual(trigger({ type: 'at', at: 'tomorrow' }), [at('.at badInstant')]);
  assert.deepEqual(trigger({ type: 'at', at: '2026-11-01T19:00:00Z' }), []);
  assert.deepEqual(trigger({ type: 'interval', every: '10ms', anchor: 'now', mode: 'fast' }), [
    at('.every intervalTooShort'),
    at('.anchor badInstant'),
    at('.mode badEnum'),
  ]);
  assert.deepEqual(trigger({ type: 'chat', match: { like: 'x' } }), [at('.match badMatch')]);
  assert.deepEqual(trigger({ type: 'chat', match: { contains: 'x' }, bind: 't' }), [
    at('.bind notObject'),
  ]);
  const filter = (f) => trigger({ type: 'event', event: 'token.change', filter: f });
  assert.deepEqual(filter({ changedTo: 'layer' }), [at('.filter.changedTo notObject')]);
  assert.deepEqual(filter({ names: 'Guard' }), [at('.filter.names notIdList')]);
  assert.deepEqual(filter({ crossing: { property: 'bar1_value' } }), [
    at('.filter.crossing badCrossing'),
  ]);
  assert.deepEqual(filter({ condition: { ref: 'secrets.x' } }), [
    at('.filter.condition.ref refRoot'),
  ]);
  const far = { op: 'gt', left: { ref: 'event.new.left' }, right: 100 };
  assert.deepEqual(filter({ condition: far }), []);
});

test('step fields are checked by their kind', () => {
  const chat = (extra) => stepProblems({ type: 'chat.send', text: 'a', ...extra });
  assert.deepEqual(chat({ text: 5 }), ['step:x.text badTemplate']);
  assert.deepEqual(chat({ as: 5 }), ['step:x.as notString']);
  assert.deepEqual(chat({ mode: 'shout' }), ['step:x.mode badEnum']);
  assert.deepEqual(chat({ to: 'gm' }), ['step:x.to notObject']);
  assert.deepEqual(chat({ to: { binding: 'q', controllers: 'r' } }), [
    'step:x.to unknownBinding',
    'step:x.to unknownBinding',
  ]);
  assert.deepEqual(chat({ timeoutMs: 5 }), ['step:x.timeoutMs outOfRange']);
  assert.deepEqual(chat({ retry: { maxAttempts: 0 } }), ['step:x.retry.maxAttempts outOfRange']);
  assert.deepEqual(stepProblems({ type: 'event.emit', signal: 'not an id' }), [
    'step:x.signal badId',
  ]);
  assert.deepEqual(
    stepProblems(
      { type: 'attribute.adjust', target: T, attribute: 'hp', by: 1, min: 'low', useWorker: 'y' },
      BOUND
    ),
    ['step:x.min notNumber', 'step:x.useWorker notBoolean']
  );
  assert.deepEqual(stepProblems({ type: 'ping', at: 'here' }), ['step:x.at notObject']);
  assert.deepEqual(stepProblems({ type: 'ping', at: { left: 1, top: 2 } }), [
    'step:x.at missingField',
  ]);
  assert.deepEqual(stepProblems({ type: 'token.set', target: T, set: 'left' }, BOUND), [
    'step:x.set notObject',
  ]);
  assert.deepEqual(stepProblems({ type: 'dance' }), ['step:x.type unknownAction']);
});

test('targets are a binding, a list of IDs or a reference', () => {
  const target = (value) =>
    stepProblems({ type: 'token.advanceSide', target: value }, BOUND).map((p) => p.split(' ')[1]);
  assert.deepEqual(target(T), []);
  assert.deepEqual(target({ ids: ['-a'] }), []);
  assert.deepEqual(target({ ref: 'event.objectId' }), []);
  assert.deepEqual(target('t'), ['notObject']);
  assert.deepEqual(target({ binding: 't', ids: ['-a'] }), ['badTarget']);
  assert.deepEqual(target({ binding: 'u' }), ['unknownBinding']);
  assert.deepEqual(target({ ids: [5] }), ['notIdList']);
});

test('steps with rules of their own are checked', () => {
  const branches = [
    { id: 'a', steps: [STEP] },
    { id: 'b', steps: [{ ...STEP, id: 's2' }] },
  ];
  const parallel = (extra) => stepProblems({ type: 'parallel', join: 'all', branches, ...extra });
  assert.deepEqual(parallel({}), []);
  assert.deepEqual(parallel({ branches: [branches[0]] }), ['step:x.branches branchCount']);
  assert.deepEqual(parallel({ merge: 'sum' }), ['step:x.merge notArray']);
  assert.deepEqual(parallel({ merge: [{ name: 'n', reducer: 'sum' }, { reducer: 'average' }] }), [
    'step:x.merge.1 badMerge',
  ]);
  assert.deepEqual(stepProblems({ type: 'call', definition: 'b', bindings: 'all' }), [
    'step:x.bindings notObject',
  ]);
  assert.deepEqual(stepProblems({ type: 'token.set', target: T, set: { size: 1 } }, BOUND), [
    'step:x.set.size badProperty',
  ]);
  assert.deepEqual(stepProblems({ type: 'token.get', target: T, property: 'gmnotes' }, BOUND), [
    'step:x.property badProperty',
  ]);
  assert.deepEqual(stepProblems({ type: 'integration.command', command: 'token-mod' }), [
    'step:x.command badCommand',
  ]);
  assert.deepEqual(stepProblems({ type: 'integration.command', command: '!a\n!b' }), [
    'step:x.command badCommand',
  ]);
  assert.deepEqual(stepProblems({ type: 'wait', durationMs: 5, until: 5 }), [
    'step:x waitKind',
    'step:x.durationMs waitTooShort',
  ]);
});

test('malformed expressions are refused with their location', () => {
  const errors = (node) =>
    validateExpression(node, { roots: new Set(['var']) }).map((e) => `${e.path} ${e.code}`);
  assert.deepEqual(errors({ op: 'if', cond: true, then: 1, else: 2 }), []);
  assert.deepEqual(errors({ op: 'if', cond: true, then: 1 }), ['$ missingOperand']);
  assert.deepEqual(errors({ op: 'max', args: [] }), ['$ missingOperand']);
  assert.deepEqual(errors({ op: 'randomInt', args: [1] }), ['$.args arity']);
  assert.deepEqual(errors({ op: 'all', args: [{ ref: 'other.x' }] }), ['$.args.0.ref refRoot']);
  assert.deepEqual(errors({ op: 'eval', code: 'x' }), ['$.op badOperator']);
  assert.deepEqual(errors({ op: 'not', arg: true, args: [] }), ['$.args unknownField']);
  assert.deepEqual(errors(Infinity), ['$ notFinite']);
  assert.deepEqual(errors('x'.repeat(2001)), ['$ stringTooLong']);
  assert.deepEqual(errors([1]), ['$ exprShape']);
  assert.deepEqual(errors({ ref: 'var.a', as: 'date', default: {} }), [
    '$.as badConversion',
    '$.default defaultScalar',
  ]);
});

test('every kind of operator gives its result, or a missing value', () => {
  const values = { 'var.list': ['a', 'b'], 'var.name': ' Bob ', 'var.none': null, 'var.obj': {} };
  const ctx = {
    resolve: (path) => (path in values ? { found: true, value: values[path] } : { found: false }),
    random: () => 0.5,
  };
  const ref = (name) => ({ ref: `var.${name}` });
  const gone = ref('gone');
  const unary = (op, arg) => evaluate({ op, arg }, ctx);
  const nary = (op, ...args) => evaluate({ op, args }, ctx);
  const binary = (op, left, right) => evaluate({ op, left, right }, ctx);

  assert.deepEqual(
    ['neg', 'abs', 'round', 'floor', 'ceil'].map((op) => unary(op, -2.6)),
    [2.6, 2.6, -3, -3, -2]
  );
  assert.equal(unary('abs', 'ten'), MISSING);
  assert.equal(nary('min', 4, 2, 9), 2);
  assert.equal(nary('max', 4, 2, 9), 9);
  assert.equal(nary('max', 4, gone), MISSING);
  assert.equal(unary('trim', ref('name')), 'Bob');
  assert.equal(unary('upper', 'bob'), 'BOB');
  assert.equal(unary('lower', 5), MISSING);
  assert.equal(unary('length', ref('list')), 2);
  assert.equal(unary('length', 'abc'), 3);
  assert.equal(unary('length', 7), MISSING);
  assert.equal(binary('in', 'b', ref('list')), true);
  assert.equal(binary('in', 'c', ref('list')), false);
  assert.equal(binary('in', gone, ref('list')), false);
  assert.equal(nary('coalesce', gone, ref('none'), 'x'), 'x');
  assert.equal(nary('coalesce', gone), MISSING);
  assert.equal(unary('number', '12'), 12);
  assert.equal(unary('number', 'twelve'), MISSING);
  assert.equal(unary('string', 12), '12');
  assert.equal(unary('string', ref('none')), '');
  assert.equal(unary('string', ref('obj')), MISSING);
  assert.equal(unary('boolean', 'true'), true);
  assert.equal(convert(MISSING, 'string'), MISSING);
  assert.equal(nary('randomInt', 1, 6), 4);
  assert.equal(nary('randomInt', 6, 1), MISSING);
  assert.equal(evaluate({ op: 'nonsense' }, ctx), MISSING);
  assert.equal(evaluate([1], ctx), MISSING);
  assert.equal(evaluate({ op: 'if', cond: gone, then: 1, else: 2 }, ctx), 2);
});

test('schedule specs refuse bad windows, counts and kinds', () => {
  const limits = { minIntervalMs: 1000 };
  const spec = (raw) => normaliseSpec({ kind: 'once', at: 5000, ...raw }, limits);
  assert.equal(spec({ startAt: 'soon' }).error, 'badWindow');
  assert.equal(spec({ startAt: 10, endAt: 5 }).error, 'badWindow');
  assert.equal(spec({ maxCount: 0 }).error, 'badCount');
  assert.equal(spec({ maxCount: null }).ok, true);
  assert.equal(spec({ at: 'soon' }).error, 'badTime');
  assert.equal(spec({ kind: 'monthly' }).error, 'badKind');
  const counted = spec({ kind: 'interval', everyMs: 1000, anchor: 0, maxCount: 3, startAt: 2500 });
  assert.equal(counted.spec.maxCount, 3);
  assert.equal(nextAtOrAfter(counted.spec, 0), 3000);
});

test('names become IDs and sizes count UTF-8 bytes', () => {
  assert.equal(slugify('  --Goblin Ambush!  '), 'goblin-ambush');
  assert.equal(slugify('!!!'), '');
  assert.equal(byteLength('aé€😀'), 1 + 2 + 3 + 4);
});

test('a hand-written task says where each part is wrong', () => {
  for (const [extra, expected] of [
    [{ id: 'a b' }, 'id badId'],
    [{ name: '' }, 'name badName'],
    [{ description: 5 }, 'description notString'],
    [{ revision: 0 }, 'revision outOfRange'],
    [{ enabled: 'yes' }, 'enabled notBoolean'],
    [{ parameters: [] }, 'parameters notObject'],
    [{ parameters: { 'a b': { type: 'string' } } }, 'parameters.a b badId'],
    [{ bindings: [] }, 'bindings notObject'],
    [{ access: 'me' }, 'access notObject'],
    [{ access: { ...SERVICE, mode: 'all' } }, 'access.mode badEnum'],
    [{ access: { mode: 'gmOnly', authority: 'king' } }, 'access.authority badEnum'],
    [
      { access: { mode: 'players', authority: 'initiator', players: 'all' } },
      'access.players notIdList',
    ],
    [{ policy: [] }, 'policy notObject'],
    [{ policy: { concurrency: 'maybe' } }, 'policy.concurrency badEnum'],
    [{ policy: { onError: 'cry' } }, 'policy.onError badEnum'],
    [{ policy: { restart: 'never' } }, 'policy.restart badEnum'],
    [{ policy: { overdue: 'skip' } }, 'policy.overdue notObject'],
    [{ policy: { overdue: { mode: 'panic' } } }, 'policy.overdue.mode badEnum'],
    [
      { policy: { overdue: { mode: 'catchUpBounded', catchUp: 3 } } },
      'policy.overdue.catchUp notObject',
    ],
    [{ steps: {} }, 'steps noSteps'],
    [{ steps: ['say'] }, 'steps notObject'],
    [{ steps: [{ ...STEP, id: 'a b' }] }, 'step:a b badId'],
    [{ steps: [STEP, STEP] }, 'step:s duplicateId'],
    [{ steps: [{ ...STEP, volume: 11 }] }, 'step:s.volume unknownField'],
    [{ steps: [{ id: 's', type: 'chat.send' }] }, 'step:s missingField'],
  ]) {
    assert.ok(problems(extra).includes(expected), `${expected}: ${problems(extra)}`);
  }
  const many = Array.from({ length: 501 }, (_, i) => ({ ...STEP, id: `s${i}` }));
  assert.deepEqual(problems({ steps: many }), ['steps tooManySteps']);
});

test('a hand-written trigger says what is wrong with it', () => {
  const of = (trigger) => problems({ triggers: [{ id: 't', ...trigger }] });
  const daily = { type: 'daily', time: '19:00', offset: '+00:00' };
  const event = { type: 'event', event: 'token.change' };
  for (const [trigger, code] of [
    [{ ...daily, time: '25:00' }, 'badClock'],
    [{ ...daily, offset: 'BST' }, 'badOffset'],
    [{ ...daily, type: 'weekly', days: ['someday'] }, 'badDays'],
    [{ ...daily, start: 'tomorrow' }, 'badInstant'],
    [{ type: 'event', event: 'token.sneeze' }, 'badEnum'],
    [{ type: 'signal', name: 'a b' }, 'badId'],
    [{ ...event, debounceMs: -1 }, 'outOfRange'],
    [{ ...event, burst: 'lots' }, 'badBurst'],
    [{ ...event, filter: [] }, 'notObject'],
    [{ ...event, filter: { properties: ['shoe size'] } }, 'badProperty'],
  ]) {
    assert.ok(
      of(trigger).some((problem) => problem.endsWith(` ${code}`)),
      `${JSON.stringify(trigger)}: ${of(trigger)}`
    );
  }
  const manual = { id: 't', type: 'manual' };
  assert.deepEqual(problems({ triggers: ['now'] }).length, 1);
  assert.ok(problems({ triggers: [manual, manual] }).some((p) => p.endsWith('duplicateId')));
  assert.ok(problems({ triggers: [{ ...manual, id: 'a b' }] }).some((p) => p.endsWith('badId')));
});

test('a hand-written loop, branch or wait says what is wrong with it', () => {
  const has = (step, code, extra) => {
    const found = stepProblems(step, extra);
    assert.ok(
      found.some((problem) => problem.endsWith(` ${code}`)),
      `${JSON.stringify(step)}: ${found}`
    );
  };
  const loop = { type: 'loop', steps: [STEP] };
  has({ ...loop, mode: 'count' }, 'missingField');
  has({ ...loop, mode: 'until', maxIterations: 5 }, 'missingField');
  has({ ...loop, mode: 'until', condition: true, maxIterations: 9999 }, 'outOfRange');
  has({ ...loop, mode: 'count', count: 9999 }, 'outOfRange');
  const branch = { id: 'b', steps: [STEP] };
  has({ type: 'parallel', join: 'all', branches: ['left', branch] }, 'notObject');
  has({ type: 'parallel', join: 'all', branches: [{ ...branch, id: 'a b' }, branch] }, 'badId');
  const wait = { type: 'awaitEvent', event: 'token.change', timeoutMs: 1000 };
  has({ ...wait, event: 'token.sneeze' }, 'badEnum');
  has({ ...wait, timeoutMs: 1 }, 'outOfRange');
  has({ ...wait, filter: { binding: 'nobody' } }, 'unknownBinding', BOUND);
});
