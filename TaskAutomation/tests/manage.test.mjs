// Looking after tasks: validating, publishing, exporting and deleting them,
// stale buttons, confirmations, settings, reports and the dashboard.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox, decode, restart, START } from './roll20-stub.mjs';

/**
 * Creates a ready game whose `ta` runs a TaskAutomation command and returns
 * what it answered, as plain text.
 *
 * @param {object} [options] Sandbox options.
 * @returns {object} Sandbox API.
 */
function game(options) {
  const api = createSandbox(options);
  api.ready();
  return withTa(api);
}

/**
 * Adds `ta` (see above) and `button`, which returns the command behind the
 * first chat button whose command matches.
 *
 * @param {object} api Sandbox API.
 * @returns {object} The same API.
 */
function withTa(api) {
  api.ta = (command, selected, player) => {
    api.clearChat();
    api.command(`!taskautomation ${command}`, selected, player);
    return api.allText();
  };
  api.button = (pattern) =>
    [...api.allChat().matchAll(/!taskautomation ([^"<]*)"/g)]
      .map((m) => m[1].replaceAll('&quot;', '"'))
      .find((command) => pattern.test(command));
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

test('validate lists what is wrong, and publish refuses until it is put right', () => {
  const api = game();
  api.ta('definition create --name Draft --id d');
  assert.match(api.ta('definition validate --id d'), /d has 1 problems/);
  assert.match(api.ta('definition publish --id d'), /d has 1 problems/);
  const later = '{"id":"c","type":"call","definition":"later"}';
  const bell = '{"id":"b","type":"integration.call","adapter":"bell","action":"ring"}';
  for (const step of [later, bell]) {
    api.ta(`definition step add --id d --json ${step}`);
  }
  const answer = api.ta('definition validate --id d');
  assert.match(answer, /d is valid/);
  assert.match(answer, /later/, 'warns of a task that is not there yet');
  assert.match(answer, /bell/, 'and of a Mod that is not there yet');
  assert.match(api.ta(api.button(/^definition publish/)), /revision 1 published/);
  assert.match(api.ta('definition show --id d'), /call/);
});

test('a task may call itself only as deeply as it says', () => {
  const api = game();
  const step = { id: 'c', type: 'call', definition: 'd' };
  const policy = (recursion) => base('d', [SAY, step], { policy: { recursion } });
  const json = (def) => JSON.stringify(def);
  assert.match(api.ta(`definition import --json ${json(policy({}))}`), /d → d/);
  assert.equal('d' in api.taState().definitions, false, 'a refused import leaves nothing');
  assert.match(
    api.ta(`definition import --json ${json(policy({ allow: true, maxDepth: 2 }))}`),
    /d imported/
  );
});

test('a task shows its steps, with what is inside them', () => {
  const api = game();
  const inner = (id) => [{ ...SAY, id }];
  api.importDef(
    base('deep', [
      { id: 'i', type: 'if', condition: true, then: inner('yes'), else: inner('no') },
      {
        id: 'p',
        type: 'parallel',
        join: 'all',
        branches: [
          { id: 'left', steps: inner('l1') },
          { id: 'right', steps: inner('r1') },
        ],
      },
      { id: 'l', type: 'loop', mode: 'count', count: 2, steps: inner('again') },
    ])
  );
  const shown = api.ta('definition show --id deep').replaceAll(/\s+/g, ' ');
  assert.match(
    shown,
    /i if then yes chat\.send else no chat\.send p parallel left l1 chat\.send right r1 chat\.send l loop again chat\.send/
  );
  for (const [block, step] of [
    ['i/then', 'yes2'],
    ['i/else', 'no2'],
    ['p/branch/right', 'r2'],
    ['l/steps', 'again2'],
  ]) {
    const json = `{"id":"${step}","type":"wait","durationMs":1000}`;
    assert.match(
      api.ta(`definition step add --id deep --block ${block} --json ${json}`),
      /updated/,
      block
    );
  }
  for (const block of ['nope/then', 'p/branch/middle', 'i/steps', 'i/nonsense', 'l/then']) {
    const json = '{"id":"lost","type":"wait","durationMs":1000}';
    assert.match(
      api.ta(`definition step add --id deep --block ${block} --json ${json}`),
      /Cannot place the step/,
      block
    );
  }
  const { draft } = api.taState().definitions.deep;
  assert.equal(draft.steps[0].then.map((s) => s.id).join(), 'yes,yes2');
  assert.equal(draft.steps[1].branches[1].steps.map((s) => s.id).join(), 'r1,r2');
});

test('small edits change the name, drop a field, and refuse what is taken', () => {
  const api = game();
  api.importDef(base('a', [{ ...SAY, as: 'Bard' }]));
  assert.match(api.ta('definition set --id a --field name --value "A new name"'), /updated/);
  assert.equal(api.taState().definitions.a.name, 'A new name');
  assert.match(api.ta('definition set --id a --field steps --value x'), /You can set: name/);
  api.ta('definition step edit --id a --step s --json {"as":null}');
  assert.equal('as' in api.taState().definitions.a.draft.steps[0], false);
  const trigger = '{"id":"manual","type":"manual"}';
  assert.match(
    api.ta(`definition trigger add --id a --json ${trigger}`),
    /already a trigger manual/
  );
  assert.match(api.ta('definition create --name ""'), /Give a name of up to 100/);
  assert.match(api.ta('definition create --name Again --id a'), /already a task a/);
  assert.match(api.ta('definition create --name Bad --id "not an id"'), /not a valid ID/);
  assert.match(api.ta('definition import'), /Add the JSON after --json/);
  assert.match(api.ta('definition import --json {"a":'), /not valid JSON/);
  assert.match(
    api.ta(`definition import --json ${JSON.stringify(base('a', [SAY]))}`),
    /already a task a/
  );
  assert.match(
    api.ta(`definition import --replace --json ${JSON.stringify(base('a', [SAY]))}`),
    /imported as revision 2/
  );
});

test('tasks with the same name get IDs of their own', () => {
  const api = game();
  for (let i = 0; i < 3; i += 1) {
    api.ta('definition create --name Ambush');
  }
  assert.equal(Object.keys(api.taState().definitions).join(), 'ambush,ambush-2,ambush-3');
});

test('a button made before a change says so, and does nothing', () => {
  const api = game();
  api.importDef(base('a', [WAIT]));
  const old = api.taState().definitions.a.rev;
  api.ta('definition disable --id a');
  for (const command of ['enable', 'disable', 'publish']) {
    const answer = api.ta(`definition ${command} --id a --rev ${old}`);
    assert.match(answer, /a has changed since that button was made/, command);
  }
  const patch = '{"text":"x"}';
  assert.match(
    api.ta(`definition step edit --id a --step w --rev ${old} --json ${patch}`),
    /a has changed since/
  );
  assert.equal(api.taState().definitions.a.enabled, false);
  api.ta('definition enable --id a');

  api.ta('schedule add --definition a --every 1h --yes');
  const [schedule] = Object.keys(api.taState().schedules);
  for (const command of ['pause', 'resume']) {
    assert.match(
      api.ta(`schedule ${command} --id ${schedule} --rev 999`),
      /has changed since/,
      command
    );
  }
  assert.match(api.ta(`schedule resume --id ${schedule}`), /is not paused/);
  assert.match(api.ta('schedule pause --id gone'), /There is no schedule gone/);
  assert.match(api.ta('schedule resume --id gone'), /There is no schedule gone/);
  assert.equal(api.taState().schedules[schedule].paused, false);
});

test('a task is deleted for good only when nothing uses it, and after a confirmation', () => {
  const api = game();
  api.importDef(base('a', [WAIT]));
  api.importDef(base('caller', [{ id: 'c', type: 'call', definition: 'a' }]));
  assert.match(
    api.ta('definition purge --id a --preview'),
    /still used: 0 runs, 0 queued, called by caller/
  );
  assert.match(api.ta('definition purge --id gone --preview'), /There is no task gone/);
  api.ta('definition purge --id caller --preview');
  assert.match(api.ta(api.button(/^definition purge --confirm/)), /caller deleted/);

  api.ta('instance start --definition a');
  assert.match(api.ta('definition purge --id a --preview'), /still used: 1 runs/);
  api.ta(`instance cancel --id ${api.lastRun().id}`);
  api.ta('schedule add --definition a --at 2026-11-01T13:00:00Z --yes');
  assert.match(api.ta('definition purge --id a --preview'), /Its 1 schedules are removed too/);
  const confirm = api.button(/^definition purge --confirm/);
  api.ta('definition disable --id a');
  assert.match(api.ta(confirm), /a has changed since/);
  api.ta('definition purge --id a --preview');
  const second = api.button(/^definition purge --confirm/);
  assert.match(api.ta(second), /a deleted/);
  assert.match(api.ta(second), /confirmation is not valid/, 'works once');
  const { definitions, schedules, instances } = api.taState();
  assert.deepEqual(
    [definitions, schedules, instances].map((x) => Object.keys(x).length),
    [0, 0, 0]
  );
  api.advance(2 * 3600 * 1000);
  assert.equal(api.lastRun(), undefined);
});

test('a confirmation runs out after a while', () => {
  const api = game();
  api.importDef(base('a', [SAY]));
  api.ta('definition purge --id a --preview');
  const confirm = api.button(/^definition purge --confirm/);
  api.advance(60 * 60 * 1000);
  assert.match(api.ta(confirm), /confirmation (expired|is not valid)/);
  assert.equal('a' in api.taState().definitions, true);
  for (const command of [
    'recovery apply --token nope',
    'stop-all --confirm nope',
    'instance decide --confirm nope',
  ]) {
    assert.match(api.ta(command), /confirmation is not valid/, command);
  }
});

test('a task can be exported to a handout only the GM sees', () => {
  const api = game();
  api.importDef(base('a', [SAY]));
  assert.match(api.ta('definition export --id a --handout'), /GM-only handout/);
  const handout = [...api.objects.values()].find(
    (o) => o.attrs._type === 'handout' && /: a$/.test(o.attrs.name)
  );
  assert.equal(handout.attrs.inplayerjournals, '');
  const { id, steps } = JSON.parse(decode(handout.attrs.gmnotes).replaceAll(/<\/?pre>/g, ''));
  assert.deepEqual([id, steps[0].text], ['a', 'said']);
  const count = api.objects.size;
  api.ta('definition export --id a --handout');
  assert.equal(api.objects.size, count, 'the same handout is used again');
});

test('a run can be decided on only while it waits for that, by the GM', () => {
  const api = game();
  api.importDef(base('slow', [WAIT]));
  api.ta('instance start --definition slow');
  const { id } = api.lastRun();
  assert.match(
    api.ta(`instance decide --id ${id} --action retry`),
    /is not waiting for a decision/
  );
  assert.match(api.ta(`instance decide --id ${id} --action retry --rev 99`), /has changed since/);
  assert.match(api.ta('instance decide --id gone --action retry'), /There is no run gone/);
  assert.match(api.ta(`instance decide --id ${id} --action skip`, [], 'p1'), /Only the GM/);
  assert.match(api.ta(`instance resume --id ${id}`), /is not paused/);
  assert.match(api.ta(`instance rerun --id ${id}`), /still running/);
  api.ta(`instance cancel --id ${id}`);
  assert.match(api.ta(`instance cancel --id ${id}`), /already finished/);
  assert.match(api.ta(`instance pause --id ${id}`), /cannot be paused while it is cancelled/);
  assert.match(api.ta('instance start --definition slow --rev x'), /positive number/);
  assert.match(api.ta('schedule list --rev x'), /positive number/);
});

test('a late start says how late it was', () => {
  const api = game();
  api.importDef(base('tick', [WAIT]));
  api.ta('schedule add --definition tick --every 1h --yes');
  const again = restart(api, 3600 * 1000 + 30000);
  withTa(again);
  assert.match(again.ta(`instance inspect --id ${again.lastRun().id}`), /Late by 30s/);
});

test('settings take only values that make sense, and keep them', () => {
  const api = game();
  const config = () => api.taState().config;
  const set = (key, value) => api.ta(`config set ${key} ${value}`);
  for (const [key, value, stored] of [
    ['roundAnchor', '"New round"', 'New round'],
    ['checkpointMs', 'off', 0],
    ['checkpointMs', '2m', 120000],
    ['graceMs', '5s', 5000],
    ['lateWindowMs', '10m', 600000],
    ['dashboardRows', '10', 10],
    ['diagnostics', 'on', true],
  ]) {
    assert.match(set(key, value), new RegExp(`${key} is now`), key);
    assert.equal(config()[key], stored);
  }
  const before = JSON.stringify(config());
  for (const [key, value] of [
    ['roundAnchor', '""'],
    ['checkpointMs', '5s'],
    ['graceMs', 'soon'],
    ['lateWindowMs', '1ms'],
    ['dashboardRows', '7'],
    ['diagnostics', 'perhaps'],
    ['nonsense', 'on'],
    ['toString', 'on'],
  ]) {
    assert.match(set(key, value), new RegExp(`Unknown setting or value for ${key}`), key);
  }
  assert.equal(JSON.stringify(config()), before);
  assert.match(api.ta('config show'), /roundAnchor:? New round/);
  assert.match(api.ta('config polish'), /Unknown command: config polish/);
});

test('reports show what happened and how the Mod is doing', () => {
  const api = game();
  api.importDef(base('a', [SAY]));
  const audit = api.ta('report audit');
  assert.match(audit, /2026-11-01T12:00:00Z definition\.import definition=a by=gm1/);
  const diagnostics = api.ta('report diagnostics');
  assert.match(diagnostics, /jobs/);
  assert.match(diagnostics, /clockJumps:? 0/);
  assert.match(diagnostics, /reference/);
  assert.match(api.ta('report gossip'), /Unknown command: report gossip/);
  for (const area of ['report', 'recovery', 'signal', 'stop-all', 'schedule', 'instance']) {
    const answer = api.ta(`${area} ${area === 'stop-all' ? '' : 'go '}--nonsense x`);
    assert.match(answer, /Unknown option --nonsense/, area);
  }
  assert.match(api.ta('recovery dance'), /Unknown command: recovery dance/);
  assert.match(api.ta('template dance'), /Unknown command: template dance/);
  assert.match(api.ta('template add gone'), /There is no template gone/);
  assert.match(api.ta('dashboard dance'), /Unknown command: dashboard dance/);
  assert.match(api.ta('dashboard view garden'), /Unknown section.*overview/);
  assert.match(api.ta('signal "no good"'), /not a valid ID/);
  assert.match(api.ta('signal go', [], 'p1'), /You cannot send the signal go/);
  assert.match(api.ta('resume-all'), /Nothing is stopped/);
});

test('missed work can be marked as handled without running it', () => {
  const api = game();
  api.importDef(base('tick', [SAY]));
  api.ta('schedule add --definition tick --every 1h --overdue skip --yes');
  const again = withTa(restart(api, 5.5 * 3600 * 1000));
  const [incident] = Object.keys(again.taState().incidents);
  assert.match(again.ta('recovery preview --incident gone'), /no open incident gone/);
  assert.match(
    again.ta(`recovery preview --incident ${incident} --mode dance`),
    /Choose one of: runOnce, skip/
  );
  assert.match(again.ta('recovery acknowledge --incident gone'), /no open incident gone/);
  again.ta(`recovery preview --incident ${incident} --mode skip`);
  const apply = again.button(/^recovery apply/);
  assert.match(again.ta(apply), new RegExp(`${incident} handled`));
  assert.match(again.ta(apply), /confirmation is not valid/);
  assert.equal(again.taState().incidents[incident].status, 'resolved');
  assert.equal(Object.keys(again.taState().instances).length, 1, 'only the run at noon');
});

test('missed work can still be run when its schedule is gone', () => {
  const api = game();
  api.importDef(base('tick', [SAY]));
  api.ta('schedule add --definition tick --every 1h --overdue skip --yes');
  const again = withTa(restart(api, 5.5 * 3600 * 1000));
  const { incidents, schedules } = again.taState();
  const [incident] = Object.keys(incidents);
  again.ta(`recovery preview --incident ${incident}`);
  const stale = again.button(/^recovery apply/);
  again.ta(`schedule remove --id ${Object.keys(schedules)[0]}`);
  again.ta(`recovery preview --incident ${incident}`);
  assert.match(again.ta(again.button(/^recovery apply/)), /handled\. Run: run-/);
  assert.match(again.ta(stale), /has changed since|not valid/);
  assert.equal(Object.keys(again.taState().instances).length, 2, 'noon, and this one');
});

test('a calendar schedule moves to another UTC offset after a preview', () => {
  const api = game();
  api.importDef(base('tick', [SAY]));
  api.ta('schedule add --definition tick --daily 19:00 --offset +00:00 --yes');
  api.ta('schedule add --definition tick --every 1h --yes');
  const [daily, hourly] = Object.keys(api.taState().schedules);
  const offset = (id, value) => api.ta(`schedule offset --id ${id} --offset ${value}`);
  assert.match(offset(daily, 'BST'), /Give the offset as/);
  assert.match(offset(hourly, '+01:00'), /is not a daily or weekly schedule/);
  assert.match(offset('gone', '+01:00'), /There is no schedule gone/);
  assert.match(
    offset(daily, '+01:00'),
    /to UTC\+01:00\?[\s\S]*2026-11-01T19:00[\s\S]*2026-11-01T18:00/
  );
  const due = () => new Date(api.taState().schedules[daily].cursor.nextDueAt).toISOString();
  assert.match(due(), /T19:00/, 'a preview changes nothing');
  assert.match(api.ta(api.button(/^schedule offset/)), /now uses UTC\+01:00/);
  assert.match(due(), /T18:00/);
});

/**
 * Shows a dashboard section.
 *
 * @param {object} api Sandbox API.
 * @param {string} view Section.
 * @returns {string} Its HTML.
 */
function dashboard(api, view) {
  api.ta(`dashboard view ${view}`);
  api.advance(5000);
  return decode(api.handout('TaskAutomation - Dashboard').attrs.notes);
}

test('the dashboard shows runs, what is queued, what was missed and the integrations', () => {
  const api = game();
  const queue = { concurrency: 'queue', maxConcurrent: 1, maxQueue: 2, queueExpiryMs: 600000 };
  api.importDef(base('busy', [WAIT], { policy: queue }));
  assert.match(dashboard(api, 'queue'), /queue/i);
  for (let i = 0; i < 4; i += 1) {
    api.ta('instance start --definition busy');
  }
  assert.match(api.allText(), /The queue is full \(2\)/);
  const waiting = dashboard(api, 'queue');
  assert.equal(waiting.match(/>busy</g).length, 2);
  const [run] = Object.keys(api.taState().instances);
  assert.match(dashboard(api, 'instances'), new RegExp(`instance pause --id ${run} `));
  api.ta(`instance pause --id ${run}`);
  assert.match(dashboard(api, 'instances'), new RegExp(`instance resume --id ${run} `));
  assert.match(dashboard(api, 'incidents'), /Queue was full/);
  const integrations = dashboard(api, 'integrations');
  assert.match(integrations, /reference/);
  assert.match(integrations, /boot-1-/);
  assert.match(api.ta('definition show --id busy'), /busy/);
});

test('a queued start that waits too long is dropped and reported', () => {
  const api = game();
  const queue = { concurrency: 'queue', maxConcurrent: 1, queueExpiryMs: 20000 };
  api.importDef(base('busy', [WAIT], { policy: queue }));
  api.ta('instance start --definition busy');
  api.ta('instance start --definition busy');
  const again = withTa(restart(api, 1000));
  again.advance(21000);
  assert.match(again.ta('report missed'), /Waited too long in the queue/);
  again.advance(60000);
  assert.equal(Object.keys(again.taState().instances).length, 1);
});

test('the dashboard stops when it is shared, and can be made private again', () => {
  const api = game();
  dashboard(api, 'overview');
  const handout = api.handout('TaskAutomation - Dashboard');
  handout.attrs.inplayerjournals = 'all';
  const before = handout.attrs.notes;
  dashboard(api, 'history');
  assert.equal(handout.attrs.notes, before);
  assert.match(api.ta('dashboard repair'), /GM-only again/);
  assert.equal(handout.attrs.inplayerjournals, '');
  assert.notEqual(dashboard(api, 'history'), before);
});

test('a deleted player view is made again, for the players with a task', () => {
  const api = game();
  api.importDef(
    base('shared', [SAY], { access: { mode: 'players', players: ['p1'], authority: 'initiator' } })
  );
  api.ta('config set playerView on');
  api.advance(5000);
  const first = api.handout('TaskAutomation - Player View');
  assert.equal(first.attrs.inplayerjournals, 'p1');
  first.remove();
  api.importDef(
    base('open', [SAY], { access: { mode: 'players', players: ['all'], authority: 'initiator' } })
  );
  api.advance(5000);
  const second = api.handout('TaskAutomation - Player View');
  assert.notEqual(second.id, first.id);
  assert.equal(second.attrs.inplayerjournals, 'all');
});

test('a player who floods the Mod with commands is asked to wait', () => {
  const api = game();
  let answer = '';
  for (let i = 0; i < 40 && !answer.includes('Too many commands'); i += 1) {
    answer = api.ta('instance list', [], 'p1');
  }
  assert.match(answer, /Too many commands\. Wait a minute/);
  api.advance(61000);
  assert.doesNotMatch(api.ta('instance list', [], 'p1'), /Too many commands/);
});

test('a fault in a command is logged, and the person is told', () => {
  const api = game();
  api.importDef(base('slow', [WAIT]));
  api.ta('instance start --definition slow');
  const { id } = api.lastRun();
  api.taState().instances[id].branches = null;
  assert.match(api.ta(`instance inspect --id ${id}`), /Something went wrong/);
  assert.match(api.logs.join('\n'), /ERROR handling "!taskautomation instance inspect/);
  assert.match(api.ta('template list'), /montage/i, 'the Mod carries on');
});

test('an open quote is pointed out', () => {
  const api = game();
  assert.match(api.ta('definition create --name "Ambush'), /A quote is not closed/);
});

test('repeats of a problem are one entry; a flood of problems is summed up', () => {
  const api = game();
  for (let i = 0; i < 12; i += 1) {
    const bindings = { t: { from: 'ids', ids: ['-gone'], objectType: 'graphic' } };
    const trigger = { id: 'x', type: 'event', event: 'token.change' };
    api.importDef(base(`d${i}`, [SAY], { bindings, triggers: [trigger] }));
  }
  const token = api.token();
  for (let i = 1; i <= 3; i += 1) {
    api.change(token, { left: 105 + i });
    api.advance(10);
  }
  const incidents = Object.values(api.taState().incidents);
  assert.equal(incidents.length, 12);
  assert.equal(incidents[0].cause, 'bindingFailed');
  assert.equal(incidents[0].count, 3);
  assert.match(api.ta('report missed'), /Targets not found ×3/);
  assert.equal(api.now > START, true);
});
