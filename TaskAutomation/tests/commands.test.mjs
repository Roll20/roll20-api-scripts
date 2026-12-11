// The GM's chat commands: writing a task from chat, starting and managing
// runs, schedules and reports, and what each command says when it is refused.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

/**
 * Creates a ready game whose `ta` runs a TaskAutomation command and returns
 * what it answered, as plain text.
 *
 * @returns {object} Sandbox API.
 */
function game() {
  const api = createSandbox();
  api.ready();
  api.ta = (command, selected, player) => {
    api.clearChat();
    api.command(`!taskautomation ${command}`, selected, player);
    return api.allText();
  };
  return api;
}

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
const WAIT = { id: 'w', type: 'wait', durationMs: 60000 };
const SELECTED = { bindings: { t: { from: 'selected', objectType: 'graphic' } } };

test('a task can be written, published and run from chat alone', () => {
  const api = game();
  assert.match(api.ta('definition create --name "  Goblin Ambush!"'), /goblin-ambush/);
  const id = 'goblin-ambush';
  const draft = () => api.taState().definitions[id].draft;
  const edit = (command) =>
    assert.match(api.ta(`definition ${command}`), /Draft of goblin-ambush updated/);
  const addStep = (where, step) =>
    edit(
      `step add --id ${id} ${where} --json {"id":"${step}","type":"chat.send","text":"${step}"}`
    );

  edit(`param --id ${id} --name who --json {"type":"string"}`);
  edit(`binding --id ${id} --name t --json {"from":"selected","objectType":"graphic"}`);
  edit(`policy --id ${id} --json {"concurrency":"allow"}`);
  edit(`trigger add --id ${id} --json {"id":"go","type":"signal","name":"go"}`);
  addStep('', 'one');
  addStep('', 'three');
  addStep('--after one', 'two');
  addStep('--index 0', 'zero');
  assert.equal(
    draft()
      .steps.map((s) => s.id)
      .join(),
    'zero,one,two,three'
  );
  edit(`step move --id ${id} --step zero --index 3`);
  edit(`step edit --id ${id} --step two --json {"text":"TWO","id":"renamed"}`);
  edit(`step remove --id ${id} --step three`);
  assert.equal(
    draft()
      .steps.map((s) => `${s.id}=${s.text}`)
      .join(),
    'one=one,two=TWO,zero=zero'
  );
  edit(`param --id ${id} --name who --remove`);
  assert.equal('who' in draft().parameters, false);

  assert.match(api.ta(`definition publish --id ${id}`), /revision 1 published/);
  api.ta(`instance start --definition ${id}`, [api.token()]);
  api.advance(10);
  const said = api.chat.map((c) => c.text).filter((text) => /^(one|TWO|zero)$/.test(text));
  assert.deepEqual(said, ['one', 'TWO', 'zero']);
});

test('edits that make no sense are refused and leave the draft alone', () => {
  const api = game();
  api.importDef(base('a', [SAY]));
  const refused = (command, answer) => assert.match(api.ta(`definition ${command}`), answer);
  refused('dance', /Unknown command: definition dance/);
  refused('step dance --id a', /Unknown command: definition step dance/);
  refused('trigger dance --id a', /Unknown command: definition trigger dance/);
  refused('show --id nobody', /There is no task nobody/);
  refused('step add --id a --json {bad', /not valid JSON/);
  refused('step add --id a --json [1]', /must be a JSON object/);
  refused('policy --id a --json [1]', /must be a JSON object/);
  refused('step add --id a --json {"id":"b","type":"fly"}', /Unknown step type fly/);
  refused('step add --id a --json {"id":"s","type":"wait"}', /already a step s/);
  refused('step add --id a --after q --json {"id":"b","type":"wait"}', /There is no step q/);
  refused('step add --id a --index 9 --json {"id":"b","type":"wait"}', /Cannot place the step/);
  refused('step edit --id a --step q --json {"text":"x"}', /There is no step q/);
  refused('step remove --id a --step q', /There is no step q/);
  refused('step move --id a --step q', /There is no step q/);
  refused('step move --id a --step s --index 5', /Cannot place the step/);
  refused('binding --id a --name "not an id" --json {}', /not a valid ID/);
  refused('trigger remove --id a --trigger q', /There is no trigger q/);
  refused('show --id a --rev x', /must be a positive number/);
  refused('show --id a --colour red', /Unknown option --colour/);
  refused('show --id', /--id needs a value/);
  const body = api.taState().definitions.a.draft || { steps: [SAY] };
  assert.equal(body.steps.map((s) => s.id).join(), 's');
});

test('a task is copied, archived and exported', () => {
  const api = game();
  api.importDef(base('a', [SAY]));
  assert.match(api.ta('definition clone --id a --name Second --new-id b'), /Copied as Second/);
  assert.match(api.ta('definition archive --id b'), /b archived/);
  assert.doesNotMatch(api.ta('definition list'), /Second/);
  assert.match(api.ta('definition list --archived'), /Second/);
  assert.match(api.ta('definition export --id a'), /"id":"a"/);
  assert.match(api.ta('definition disable --id a'), /a disabled/);
  assert.match(api.ta('instance start --definition a'), /a is disabled/);
});

test('a large task is imported in parts, in order', () => {
  const api = game();
  const json = JSON.stringify(base('big', [SAY]));
  const half = Math.floor(json.length / 2);
  const part = (n, text) => api.ta(`definition import part --n ${n} --json ${text}`);
  assert.match(part(1, 'x'), /No import is in progress/);
  assert.match(api.ta('definition import begin --parts 0'), /between 1 and 64/);
  assert.match(api.ta('definition import begin --parts 2'), /Send the 2 parts/);
  assert.match(part(2, 'x'), /Send part 1 next/);
  assert.match(part(1, json.slice(0, half)), /Part 1 of 2/);
  assert.match(api.ta('definition import commit'), /No import is in progress/);
  assert.match(part(2, json.slice(half)), /Part 2 of 2/);
  assert.match(api.ta('definition import commit'), /big imported as revision 1/);
  api.ta('definition import begin --parts 2');
  assert.match(api.ta('definition import cancel'), /Import cancelled/);
  assert.match(api.ta('definition import commit'), /No import is in progress/);
  assert.match(api.ta('definition import shuffle'), /Unknown command/);
});

test('the runs list offers the control that fits each run', () => {
  const api = game();
  assert.match(api.ta('instance list'), /Nothing is running/);
  api.importDef(base('slow', [WAIT]));
  api.ta('instance start --definition slow');
  api.ta('instance start --definition slow');
  const [first, second] = Object.keys(api.taState().instances);
  assert.match(api.ta(`instance pause --id ${first}`), /paused/);
  api.ta('instance list');
  const list = api.allChat();
  assert.match(list, new RegExp(`instance resume --id ${first} `));
  assert.match(list, new RegExp(`instance pause --id ${second} `));

  assert.match(api.ta(`instance inspect --id ${first}`), /paused[\s\S]*Resume/);
  assert.match(api.ta(`instance inspect --id ${second}`), /waiting[\s\S]*Pause/);
  assert.match(api.ta(`instance pause --id ${second} --rev 999`), /has changed since/);
  assert.match(api.ta(`instance resume --id ${first}`), /resumed/);
  assert.match(api.ta(`instance cancel --id ${first}`), /cancelled/);
  assert.match(api.ta(`instance inspect --id ${first}`), /cancelled[\s\S]*Run again/);
  assert.match(api.ta('instance list --status cancelled'), new RegExp(first));
  assert.match(api.ta('instance list --status all'), new RegExp(second));
  assert.match(api.ta('instance dance'), /Unknown command: instance dance/);
});

test('many runs are listed in pages', () => {
  const api = game();
  api.importDef(base('slow', [WAIT], { policy: { concurrency: 'allow', maxConcurrent: 20 } }));
  for (let i = 0; i < 16; i += 1) {
    api.ta('instance start --definition slow');
  }
  assert.match(api.ta('instance list'), /Next/);
  const last = api.ta('instance list --page 2');
  assert.equal(last.match(/\brun-\d+/g).length, 1);
  assert.doesNotMatch(last, /Next/);
  assert.match(last, /Previous/);
});

test('the page buttons of the runs list keep its filters', () => {
  const api = game();
  const policy = { concurrency: 'allow', maxConcurrent: 50 };
  api.importDef(base('slow', [WAIT], { policy }));
  api.importDef(base('other', [WAIT], { policy }));
  for (let i = 0; i < 16; i += 1) {
    api.ta('instance start --definition slow');
    api.ta('instance start --definition other');
  }
  const pageCommands = (filters) => {
    api.ta(`instance list ${filters}`);
    return [...api.allChat().matchAll(/!taskautomation (instance list [^"<]*)"/g)].map((m) => m[1]);
  };
  const filters = '--status waiting --definition slow';
  const [next] = pageCommands(filters);
  assert.equal(next, `instance list ${filters} --page 2`);
  const second = api.ta(next);
  assert.match(second, /\bslow\b/);
  assert.doesNotMatch(second, /\bother\b/);
  assert.deepEqual(pageCommands(`${filters} --page 2`), [`instance list ${filters} --page 1`]);
  assert.deepEqual(pageCommands('--status all --page 2'), [
    'instance list --status all --page 1',
    'instance list --status all --page 3',
  ]);
  assert.deepEqual(pageCommands('--definition slow'), ['instance list --definition slow --page 2']);
  assert.deepEqual(pageCommands(''), ['instance list --page 2']);
});

test('a number parameter left empty is refused, not taken as 0', () => {
  const api = game();
  const parameters = { n: { type: 'number' }, note: { type: 'string' } };
  api.importDef(base('count', [SAY], { parameters }));
  for (const value of ['n=', '"n= "']) {
    const answer = api.ta(`instance start --definition count --param ${value}`);
    assert.match(answer, /parameter n is not valid/, value);
    const added = api.ta(`schedule add --definition count --every 1m --param ${value} --yes`);
    assert.match(added, /parameter n is not valid/, value);
  }
  assert.equal(Object.keys(api.taState().instances).length, 0);
  assert.equal(Object.keys(api.taState().schedules).length, 0);
  // 0 itself is fine, and so is an empty string.
  api.ta('instance start --definition count --param n=0 --param note=');
  assert.equal(api.lastRun().params.n, 0);
  assert.equal(api.lastRun().params.note, '');
});

test('a run that fails says why, and can be run again', () => {
  const api = game();
  const stop = { id: 'x', type: 'stop', outcome: 'failed', message: 'out of luck' };
  api.importDef(base('stopper', [stop]));
  api.ta('instance start --definition stopper');
  api.advance(10);
  const { id } = api.lastRun();
  assert.match(api.ta(`instance inspect --id ${id}`), /out of luck/);
  assert.match(api.ta('report runs'), new RegExp(`${id} stopper · failed`));
  assert.match(api.ta(`instance rerun --id ${id}`), /started \(stopper\)/);
  assert.match(api.ta('instance rerun --id run-999'), /There is no run run-999/);
  assert.match(api.ta(`instance rerun --id ${id}`, [], 'p1'), /There is no run/);
});

test('a dry run checks the targets and starts nothing', () => {
  const api = game();
  api.importDef(base('aim', [SAY], SELECTED));
  const answer = api.ta('instance dry-run --definition aim', [api.token({ name: 'Orc' })]);
  assert.match(answer, /aim would start/);
  assert.match(answer, /t: Orc/);
  assert.equal(Object.keys(api.taState().instances).length, 0);
});

test('a start with bad targets or parameters is refused with the reason', () => {
  const api = game();
  const bindings = {
    t: { from: 'selected', objectType: 'graphic', max: 1, min: 0 },
    u: { from: 'param', param: 'who', objectType: 'graphic', min: 0 },
  };
  const parameters = {
    n: { type: 'number', min: 1 },
    on: { type: 'boolean' },
    who: { type: 'id' },
  };
  api.importDef(base('aim', [SAY], { bindings, parameters }));
  const token = api.token();
  const start = (rest, selected = []) =>
    api.ta(`instance start --definition aim ${rest}`, selected);
  assert.match(start('--bind q=-a'), /q is not one of this task's targets/);
  assert.match(start('--bind t=-gone'), /The target -gone for t no longer exists/);
  assert.match(start('', [token, api.token()]), /Too many targets for t/);
  assert.match(start('--param n'), /name=value/);
  assert.match(start('--param q=1'), /q is not a parameter/);
  assert.match(start('--param n=ten'), /parameter n is not valid/);
  assert.match(start('--param on=maybe'), /parameter on is not valid/);
  assert.match(api.ta('instance start --definition nobody'), /There is no task nobody/);
  assert.equal(Object.keys(api.taState().instances).length, 0);

  const good = `--param n=2 --param on=true --param who=${token.id} --bind t=selected`;
  assert.match(start(good, [token]), /started \(aim\)/);
  const run = api.lastRun();
  assert.equal(run.params.n, 2);
  assert.equal(run.params.on, true);
  assert.equal(run.bindings.u.join(), token.id);
  start('--param on=false');
  assert.equal(api.lastRun().params.on, false);
});

test('a token stands for its character when a task wants one', () => {
  const api = game();
  const hero = api.add('character', { name: 'Hero' });
  const bindings = { t: { from: 'selected', objectType: 'character' } };
  api.importDef(base('sheet', [SAY], { bindings }));
  const dryRun = (token) => api.ta('instance dry-run --definition sheet', [token]);
  assert.match(dryRun(api.token({ represents: hero.id })), /t: Hero/);
  assert.match(dryRun(api.token()), /no longer exists/);
});

test('schedules are listed with their state, previewed, paused and removed', () => {
  const api = game();
  api.importDef(base('tick', [SAY]));
  assert.match(api.ta('schedule list'), /No schedules/);
  const add = (rest) => api.ta(`schedule add --definition tick ${rest} --yes`);
  assert.match(add('--daily 19:00 --offset +00:00 --count 5'), /created\. Next run/);
  assert.match(add('--weekly mon,fri --time 20:30 --offset +01:00'), /created/);
  assert.match(add('--at 2026-11-01T12:01:00Z'), /created/);
  const [daily, weekly, once] = Object.keys(api.taState().schedules);
  assert.match(api.ta('schedule list'), /daily 19:00[\s\S]*weekly mon,fri 20:30/);
  assert.match(
    api.ta(`schedule preview --id ${daily}`),
    /2026-11-01T19:00[\s\S]*2026-11-05T19:00:00Z\s*$/
  );
  assert.match(api.ta('schedule preview --id nothing'), /There is no schedule nothing/);

  assert.match(api.ta(`schedule pause --id ${daily}`), /paused\. Its next time is kept/);
  api.advance(61000);
  api.ta('schedule list');
  const list = api.allChat();
  assert.match(list, new RegExp(`schedule resume --id ${daily} `));
  assert.match(list, new RegExp(`schedule pause --id ${weekly} `));
  assert.doesNotMatch(list, new RegExp(`schedule pause --id ${once} `));
  assert.match(list, /ended/);
  assert.match(api.ta('definition show --id tick'), /paused/);
  assert.match(api.ta(`schedule resume --id ${daily} --mode sideways`), /skipPausedRange, catchUp/);
  assert.match(api.ta(`schedule remove --id ${daily}`), /removed/);
  assert.match(api.ta(`schedule remove --id ${daily}`), /There is no schedule/);
  assert.match(api.ta('schedule dance'), /Unknown command: schedule dance/);
});

test('a schedule that makes no sense is refused with the reason', () => {
  const api = game();
  const parameters = { n: { type: 'number' } };
  const bindings = { t: { from: 'selected', objectType: 'graphic', alternate: { from: 'ids' } } };
  api.importDef(base('tick', [SAY], { parameters }));
  api.importDef(base('aimed', [SAY], { bindings }));
  api.importDef(base('personal', [SAY], { access: { mode: 'gmOnly', authority: 'initiator' } }));
  const refused = (rest, answer, id = 'tick') =>
    assert.match(api.ta(`schedule add --definition ${id} ${rest} --yes`), answer);
  refused('', /--at, --every, --daily or --weekly/);
  refused('--every 1m', /There is no task nobody/, 'nobody');
  refused('--every 1m', /acts for a person/, 'personal');
  refused('--every 1m', /No targets for t/, 'aimed');
  refused('--at noon', /not a date-time/);
  refused('--at 2020-01-01T00:00:00Z', /no future times/);
  refused('--every 1ms', /at least/);
  refused('--every 1m --anchor noon', /not a date-time/);
  refused('--every 1m --start noon', /not a date-time/);
  refused('--every 1m --count 0', /--count must be a positive number/);
  const backwards = '--start 2026-12-02T00:00:00Z --end 2026-12-01T00:00:00Z';
  refused(`--every 1m ${backwards}`, /start must be before/);
  refused('--every 1m --overdue panic', /catchUpBounded/);
  refused('--every 1m --param n', /name=value/);
  refused('--every 1m --param n=x', /parameter n is not valid/);
  refused('--daily 19:00', /need --offset/);
  assert.equal(Object.keys(api.taState().schedules).length, 0);
});

test('the missed-work list offers to acknowledge what is open', () => {
  const api = game();
  assert.match(api.ta('report missed'), /No missed work/);
  api.importDef(base('tick', [SAY]));
  api.ta('schedule add --definition tick --every 1m --yes');
  api.ta('stop-all --preview');
  const token = /stop-all --confirm (\S+?)"/.exec(api.allChat())[1];
  api.ta(`stop-all --confirm ${token}`);
  api.advance(61000);
  const open = api.ta('report missed');
  assert.match(open, /Everything was stopped[\s\S]*open[\s\S]*Acknowledge/);
  const id = /incident-\d+/.exec(open)[0];
  assert.match(api.ta(`recovery acknowledge --incident ${id}`), /acknowledged\. Nothing was run/);
  assert.doesNotMatch(api.ta('report missed --status all'), /Acknowledge/);
});

test('a signal carries its value to the task that waits for it', () => {
  const api = game();
  const listen = {
    id: 'w',
    type: 'awaitEvent',
    event: 'signal',
    filter: { signal: 'go' },
    timeoutMs: 60000,
    saveAs: 'got',
  };
  api.importDef(
    base('listen', [listen, { id: 's', type: 'chat.send', text: 'got {{var.got.event.value}}' }])
  );
  const heard = (value) => {
    api.ta('instance start --definition listen');
    api.ta(`signal go --value ${value}`);
    api.advance(10);
    return api.chat.map((c) => c.text).find((text) => text.startsWith('got'));
  };
  assert.equal(heard('-2.5'), 'got -2.5');
  assert.equal(heard('"well met"'), 'got well met');
});

test('a language TaskAutomation does not have is refused', () => {
  const api = game();
  const language = () => api.taState().config.language;
  for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'klingon', 'xx']) {
    assert.match(api.ta(`config set language ${name}`), /Unknown setting or value/, name);
    assert.equal(language(), 'en-US', name);
  }
  for (const name of ['EN', 'en', 'en-us', 'en-US']) {
    assert.doesNotMatch(api.ta(`config set language ${name}`), /Unknown setting or value/, name);
    assert.equal(language(), 'en-US', name);
  }
});

test('a schedule refuses targets the task does not have, as a start does', () => {
  const api = game();
  const token = api.token();
  const bindings = { t: { from: 'ids', ids: [], objectType: 'graphic', min: 0 } };
  api.importDef(base('a', [SAY], { bindings }));
  const REFUSED = /nobody is not one of this task's targets/;
  for (const command of [
    'instance start --definition a',
    'instance dry-run --definition a',
    'schedule add --definition a --every 1h',
    'schedule add --definition a --every 1h --yes',
    'schedule add --definition a --at 2026-11-01T13:00:00Z --yes',
  ]) {
    assert.match(api.ta(`${command} --bind nobody=x`), REFUSED, command);
    assert.match(api.ta(`${command} --bind t=${token.id} --bind nobody=x`), REFUSED, command);
  }
  const { instances, schedules } = api.taState();
  assert.deepEqual([Object.keys(instances).length, Object.keys(schedules).length], [0, 0]);

  // The targets it does have still work, from the preview to the schedule.
  const add = `schedule add --definition a --every 1h --bind t=${token.id}`;
  assert.doesNotMatch(api.ta(add), /not one of/);
  api.ta(`${add} --yes`);
  const [schedule] = Object.values(api.taState().schedules);
  assert.equal(schedule.bindings.t.join(), token.id);
});
