// Names built into every JavaScript object (`constructor`, `toString`,
// `__proto__`…), typed in chat or imported, are treated like any other name
// that does not exist.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { validateDefinition } from '../src/schema.js';
import { own } from '../src/utils.js';
import { createSandbox } from './roll20-stub.mjs';

const NAMES = ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__'];

const base = (id, steps, extra = {}) => ({
  schemaVersion: 1,
  id,
  name: id,
  triggers: [{ id: 'manual', type: 'manual' }],
  access: { mode: 'gmOnly', authority: 'gmService' },
  policy: { concurrency: 'allow', maxConcurrent: 5 },
  steps,
  ...extra,
});
const SAY = { id: 's', type: 'chat.send', text: 'said' };

/**
 * Creates a ready game with a task `a`, whose `ta` runs a TaskAutomation
 * command and returns what it answered, as plain text.
 *
 * @returns {object} Sandbox API.
 */
function game() {
  const api = createSandbox();
  api.ready();
  api.importDef(base('a', [SAY]));
  api.ta = (command) => {
    api.clearChat();
    api.command(`!taskautomation ${command}`);
    return api.allText();
  };
  return api;
}

test('a command that names something built into JavaScript says it does not exist', () => {
  const api = game();
  const before = JSON.stringify(api.taState().definitions);
  for (const name of NAMES) {
    for (const [command, answer] of [
      [`definition show --id ${name}`, /There is no task/],
      [`definition validate --id ${name}`, /There is no task/],
      [`definition publish --id ${name}`, /There is no task/],
      [`definition enable --id ${name}`, /There is no task/],
      [`definition disable --id ${name}`, /There is no task/],
      [`definition archive --id ${name}`, /There is no task/],
      [`definition clone --id ${name} --name Copy`, /There is no task/],
      [`definition export --id ${name}`, /There is no task/],
      [`definition set --id ${name} --field name --value x`, /There is no task/],
      [`definition purge --id ${name} --preview`, /There is no task/],
      [`instance start --definition ${name}`, /There is no task/],
      [`schedule add --definition ${name} --every 1h --yes`, /There is no task/],
      [`instance inspect --id ${name}`, /There is no run/],
      [`instance pause --id ${name}`, /There is no run/],
      [`instance resume --id ${name}`, /There is no run/],
      [`instance cancel --id ${name}`, /There is no run/],
      [`instance rerun --id ${name}`, /There is no run/],
      [`instance decide --id ${name} --action skip`, /There is no run/],
      [`schedule pause --id ${name}`, /There is no schedule/],
      [`schedule resume --id ${name}`, /There is no schedule/],
      [`schedule remove --id ${name}`, /There is no schedule/],
      [`schedule preview --id ${name}`, /There is no schedule/],
      [`schedule offset --id ${name} --offset +01:00`, /There is no schedule/],
      [`recovery acknowledge --incident ${name}`, /no open incident/],
      [`recovery preview --incident ${name}`, /no open incident/],
      [`recovery apply --token ${name}`, /confirmation is not valid/],
      [`definition purge --confirm ${name}`, /confirmation is not valid/],
      [`stop-all --confirm ${name}`, /confirmation is not valid/],
      [`template add ${name}`, /There is no template/],
      [`instance list --${name} x`, /Unknown option/],
    ]) {
      assert.match(api.ta(command), answer, command);
    }
  }
  assert.equal(JSON.stringify(api.taState().definitions), before);
  assert.doesNotMatch(api.logs.join('\n'), /ERROR/);
});

test('a start refuses parameters and targets the task does not have', () => {
  const api = game();
  for (const name of NAMES) {
    for (const verb of ['instance start', 'instance dry-run', 'schedule add --every 1h']) {
      assert.match(
        api.ta(`${verb} --definition a --param ${name}=1`),
        /is not a parameter of this task/,
        `${verb} ${name}`
      );
    }
    assert.match(
      api.ta(`instance start --definition a --bind ${name}=-x`),
      /is not one of this task's targets/,
      name
    );
  }
  assert.equal(Object.keys(api.taState().instances).length, 0);
  assert.equal(Object.keys(api.taState().schedules).length, 0);
});

test('nothing can be given a name built into JavaScript', () => {
  const api = game();
  for (const name of NAMES) {
    for (const command of [
      `definition create --name x --id ${name}`,
      `definition parameter add --id a --name ${name} --json {"type":"string"}`,
      `definition binding add --id a --name ${name} --json {"from":"selected","objectType":"graphic"}`,
      `signal ${name}`,
    ]) {
      assert.match(api.ta(command), /is not a valid ID|Unknown command/, command);
    }
    const json = JSON.stringify(base(name, [SAY]));
    assert.match(api.ta(`definition import --json ${json}`), /problems/, name);
  }
  assert.deepEqual(Object.keys(api.taState().definitions), ['a']);
  // A task whose name gives such an ID gets another one.
  api.ta('definition create --name Constructor');
  assert.ok(Object.hasOwn(api.taState().definitions, 'constructor-2'));
});

test('a step cannot have a type built into JavaScript', () => {
  const api = game();
  for (const name of NAMES) {
    assert.match(
      api.ta(`definition step add --id a --json {"id":"z","type":"${name}"}`),
      /Unknown step type/,
      name
    );
  }
  assert.equal(api.taState().definitions.a.draft.steps.length, 1);
});

test('an imported task cannot refer to names built into JavaScript', () => {
  const codes = (extra) =>
    validateDefinition(base('a', [SAY], extra)).errors.map((e) => `${e.path} ${e.code}`);
  const step = (fields) => codes({ steps: [{ id: 'x', ...fields }] });
  for (const name of NAMES) {
    for (const [found, expected] of [
      [step({ type: name }), 'step:x.type unknownAction'],
      [
        step({ type: 'marker.set', target: { binding: name }, marker: 'red' }),
        'step:x.target unknownBinding',
      ],
      [
        step({ type: 'chat.send', mode: 'whisper', to: { binding: name }, text: 'x' }),
        'step:x.to unknownBinding',
      ],
      [
        step({ type: 'chat.send', mode: 'whisper', to: { controllers: name }, text: 'x' }),
        'step:x.to unknownBinding',
      ],
      [
        step({
          type: 'awaitEvent',
          event: 'token.change',
          timeoutMs: 1000,
          filter: { binding: name },
        }),
        'step:x.filter.binding unknownBinding',
      ],
      [step({ type: 'call', definition: name }), 'step:x.definition badId'],
      [
        codes({
          parameters: {},
          bindings: { t: { from: 'param', param: name, objectType: 'graphic' } },
        }),
        'bindings.t.param unknownParam',
      ],
      [
        codes({
          access: { mode: 'gmOnly', authority: 'gmService', capabilities: { actions: [name] } },
        }),
        'access.capabilities.actions unknownAction',
      ],
      [codes({ steps: [{ ...SAY, id: name }] }), `step:${name} badId`],
      [codes({ triggers: [{ id: name, type: 'manual' }] }), `triggers.${name}.id badId`],
    ]) {
      assert.ok(found.includes(expected), `${name}, ${expected}: ${found}`);
    }
  }
  for (const key of ['toString', 'valueOf']) {
    assert.ok(codes({ steps: [{ ...SAY, [key]: 1 }] }).includes(`step:s.${key} unknownField`));
    assert.ok(
      step({ type: 'token.set', target: { ids: ['-a'] }, set: { [key]: 1 } }).length > 0,
      key
    );
  }
});

test('text and calls cannot read what is built into JavaScript', () => {
  const api = game();
  const said = (text) => {
    api.ta(`definition import --replace --json ${JSON.stringify(base('b', [{ ...SAY, text }]))}`);
    api.ta('instance start --definition b');
    api.advance(100);
    return api.chat.map((c) => c.text).join('\n');
  };
  for (const name of ['constructor', 'toString']) {
    for (const ref of [
      `param.${name}`,
      `var.${name}`,
      `run.${name}`,
      `bindings.${name}`,
      `bindings.${name}.count`,
    ]) {
      const text = said(`read [{{${ref}}}]`);
      assert.doesNotMatch(text, /native code|\[\d+\]/, ref);
      assert.match(text, /read \[/, ref);
    }
    assert.match(said(`count [{{target.${name}.count}}]`), /count \[0\]/);
  }
  api.importDef(
    base('caller', [{ id: 'c', type: 'call', definition: 'a', params: { toString: 1 } }])
  );
  api.ta('instance start --definition caller');
  const run = Object.values(api.taState().instances).find((i) => i.definitionId === 'caller');
  assert.deepEqual([run.status, run.error?.reason], ['failed', 'unknownParam']);
});

test('an adapter offers only its own actions', () => {
  const api = game();
  for (const action of ['constructor', 'toString', '__proto__']) {
    const step = { id: 'c', type: 'integration.call', adapter: 'reference', action };
    const id = `with-${action.replaceAll('_', '')}`.toLowerCase();
    api.ta(`definition import --json ${JSON.stringify(base(id, [step]))}`);
    api.ta(`instance start --definition ${id}`);
    const run = Object.values(api.taState().instances).find((i) => i.definitionId === id);
    // A name that is not a valid ID never gets as far as a run.
    assert.equal(run, undefined, action);
  }
});

test('a record gives only its own values', () => {
  assert.equal(own({ a: 1 }, 'a'), 1);
  for (const name of NAMES) {
    assert.equal(own({}, name), undefined, name);
    assert.equal(own(undefined, name), undefined, name);
    assert.equal(own(null, name), undefined, name);
  }
});
