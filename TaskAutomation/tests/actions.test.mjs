// What each step does to the game, and how it fails: attributes, sides,
// markers, effects, music, chat, and calls to other Mods.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox, IMG } from './roll20-stub.mjs';

let taskNo = 0;

/**
 * Creates a ready game. `run` starts a task with these steps on some targets
 * and returns the run.
 *
 * @returns {object} Sandbox API.
 */
function game() {
  const api = createSandbox();
  api.ready();
  api.run = (steps, { targets = [], type = 'graphic', player = 'gm1', ...extra } = {}) => {
    taskNo += 1;
    const id = `task-${taskNo}`;
    const gm = { mode: 'gmOnly', authority: 'gmService' };
    const personal = { mode: 'players', players: [player], authority: 'initiator' };
    const def = {
      schemaVersion: 1,
      id,
      name: id,
      triggers: [{ id: 'manual', type: 'manual' }],
      access: player === 'gm1' ? gm : personal,
      steps: [].concat(steps).map((step, i) => ({ id: `s${i}`, ...step })),
      bindings: targets.length
        ? { t: { from: 'ids', ids: targets.map((o) => o.id), objectType: type, max: 50 } }
        : {},
      ...extra,
    };
    api.importDef(def);
    assert.match(api.allText(), new RegExp(`${id} imported`), api.allText().slice(-300));
    api.clearChat();
    api.command(`!taskautomation instance start --definition ${id}`, [], player);
    api.advance(10);
    return api.lastRun();
  };
  /** Starts a task with one step, and returns why it failed. */
  api.reason = (step, options) => api.run(step, options).error?.reason;
  /** Starts a task that says what its first step returned. */
  api.value = (step, options) => {
    api.run(
      [
        { ...step, saveAs: 'out' },
        { type: 'chat.send', text: 'got [{{var.out}}]' },
      ],
      options
    );
    return /got \[(.*)\]/.exec(api.chat.map((c) => c.text).join('\n'))?.[1];
  };
  return api;
}

const T = { binding: 't' };

/**
 * Adds a character with an hp attribute.
 *
 * @param {object} api Sandbox API.
 * @param {object} [hp] Attribute values.
 * @returns {{hero: object, hp: object, on: object}} Objects, and the run options that target it.
 */
function withHero(api, hp = { current: '10', max: '20' }) {
  const hero = api.add('character', { name: 'Hero' });
  const attr = api.add('attribute', { name: 'hp', _characterid: hero.id, ...hp });
  return { hero, hp: attr, on: { targets: [hero], type: 'character' } };
}

test('attribute.set writes the current or maximum value, and makes the attribute if asked', () => {
  const api = game();
  const { hero, hp, on } = withHero(api);
  const set = (extra) =>
    api.run({ type: 'attribute.set', target: T, attribute: 'hp', ...extra }, on);
  assert.equal(set({ value: 7 }).status, 'completed');
  assert.equal(hp.attrs.current, 7);
  set({ value: 30, field: 'max' });
  assert.deepEqual([hp.attrs.current, hp.attrs.max], [7, 30]);
  set({ value: 'dead', useWorker: true });
  assert.equal(hp.attrs.current, 'dead');
  assert.equal(hp.workerCalls, 1, 'sheet workers run only when asked');

  assert.equal(set({ attribute: 'luck', value: 3 }).error.reason, 'attributeMissing');
  set({ attribute: 'luck', value: 3, create: true });
  const luck = [...api.objects.values()].find((o) => o.attrs.name === 'luck');
  assert.equal(luck.attrs.current, 3);
  assert.equal(luck.get('characterid'), hero.id);
});

test('attribute.set refuses a value it cannot write, or one that changed meanwhile', () => {
  const api = game();
  const { hp, on } = withHero(api);
  const reason = (extra) =>
    api.reason({ type: 'attribute.set', target: T, attribute: 'hp', ...extra }, on);
  assert.equal(reason({ value: true }), 'badValue');
  assert.equal(reason({ value: { ref: 'var.nothing' } }), 'valueMissing');
  assert.equal(reason({ value: 5, expect: 9 }), 'expectedValue');
  assert.equal(hp.attrs.current, '10');
  assert.equal(reason({ value: 5, expect: 10 }), undefined);
  assert.equal(hp.attrs.current, 5);
  hp.setWithWorker = undefined;
  assert.equal(reason({ value: 6, useWorker: true }), 'workerUnavailable');
});

test('attribute.adjust adds to a number and keeps it within its limits', () => {
  const api = game();
  const { hp, on } = withHero(api);
  const adjust = (extra) =>
    api.run({ type: 'attribute.adjust', target: T, attribute: 'hp', ...extra }, on);
  adjust({ by: -4 });
  assert.equal(hp.attrs.current, 6);
  adjust({ by: -40, min: 0 });
  assert.equal(hp.attrs.current, 0);
  adjust({ by: 99, max: 20 });
  assert.equal(hp.attrs.current, 20);
  adjust({ by: 1, field: 'max' });
  assert.equal(hp.attrs.max, 21);
  assert.equal(adjust({ by: 'lots' }).error.reason, 'notNumber');
  assert.equal(adjust({ by: 1, attribute: 'luck' }).error.reason, 'attributeMissing');
  hp.attrs.current = 'dead';
  assert.equal(adjust({ by: 1 }).error.reason, 'notNumeric');
  assert.equal(hp.attrs.current, 'dead');
});

test('a token stands for its character; one without a character is refused', () => {
  const api = game();
  const { hero, hp } = withHero(api);
  const twins = [api.token({ represents: hero.id }), api.token({ represents: hero.id })];
  const step = { type: 'attribute.adjust', target: T, attribute: 'hp', by: -1 };
  api.run(step, { targets: twins });
  assert.equal(hp.attrs.current, 9, 'two tokens of one character change it once');
  assert.equal(api.reason(step, { targets: [api.token()] }), 'noCharacter');
});

test('values can be read from a token or a character', () => {
  const api = game();
  const { on } = withHero(api);
  const token = { targets: [api.token({ name: 'Orc', left: 140 })] };
  assert.equal(api.value({ type: 'token.get', target: T, property: 'left' }, token), '140');
  assert.equal(api.value({ type: 'token.get', target: T, property: 'name' }, token), 'Orc');
  assert.equal(api.value({ type: 'attribute.get', target: T, attribute: 'hp' }, on), '10');
  const max = { type: 'attribute.get', target: T, attribute: 'hp', field: 'max' };
  assert.equal(api.value(max, on), '20');
});

test('token.set checks what it expects to find first', () => {
  const api = game();
  const token = api.token({ layer: 'objects', bar1_value: 5 });
  const set = (expect) =>
    api.reason(
      { type: 'token.set', target: T, set: { bar1_value: 4 }, expect },
      { targets: [token] }
    );
  assert.equal(set({ bar1_value: 9 }), 'expectedValue');
  assert.equal(token.attrs.bar1_value, 5);
  assert.equal(set({ bar1_value: 5, layer: 'objects' }), undefined);
  assert.equal(token.attrs.bar1_value, 4);
});

test('a change to many tokens is made in chunks and reaches them all', () => {
  const api = game();
  const targets = Array.from({ length: 45 }, () => api.token());
  const run = api.run({ type: 'token.set', target: T, set: { left: 700 } }, { targets });
  api.advance(1000);
  assert.equal(api.taState().instances[run.id].status, 'completed');
  assert.equal(targets.filter((token) => token.attrs.left === 700).length, 45);
});

test('token.setSide turns a token to a numbered side', () => {
  const api = game();
  const sides = [IMG(1), IMG(2), IMG(3)].map(encodeURIComponent).join('|');
  const token = api.token({ sides, currentSide: 0, imgsrc: IMG(1) });
  const turn = (side) =>
    api.reason({ type: 'token.setSide', target: T, side }, { targets: [token] });
  assert.equal(turn(3), undefined);
  assert.equal(token.attrs.currentSide, 2);
  assert.match(token.attrs.imgsrc, /10003/);
  assert.equal(turn(4), 'sideOutOfRange');
  assert.equal(turn(0), 'sideOutOfRange');
  assert.equal(turn('two'), 'sideOutOfRange');
  assert.equal(token.attrs.currentSide, 2);
});

test('only images in a Roll20 library can be put on a token', () => {
  const api = game();
  const library = 'https://files.d20.io/images/5/abc/max.png';
  const market = 'https://files.d20.io/marketplace/5/abc/max.png';
  const sides = [library, market].map(encodeURIComponent).join('|');
  const token = api.token({ sides, currentSide: 1 });
  const targets = [token];
  assert.equal(api.reason({ type: 'token.setSide', target: T, side: 1 }, { targets }), undefined);
  assert.match(token.attrs.imgsrc, /^https:\/\/files\.d20\.io\/images\/5\/abc\/thumb\.png\?\d+$/);
  const market2 = { type: 'token.setSide', target: T, side: 2 };
  assert.equal(api.reason(market2, { targets }), 'sideImageUnsupported');
  const next = { type: 'token.advanceSide', target: T };
  assert.equal(api.reason(next, { targets }), 'sideImageUnsupported');
  assert.equal(token.attrs.currentSide, 0);
});

test('markers can be added, counted, toggled and removed', () => {
  const api = game();
  const token = api.token({ statusmarkers: 'blue' });
  const mark = (op, count) => {
    const step = { type: 'marker.set', target: T, marker: 'red', op };
    const { error } = api.run(count === undefined ? step : { ...step, count }, {
      targets: [token],
    });
    return error ? error.reason : token.attrs.statusmarkers;
  };
  assert.equal(mark('toggle'), 'blue,red');
  assert.equal(mark('toggle'), 'blue');
  assert.equal(mark('add', 3), 'blue,red@3');
  assert.equal(mark('add', 5), 'blue,red@3', 'adding it again changes nothing');
  assert.equal(mark('adjust', -1), 'blue,red@2');
  assert.equal(mark('adjust'), 'blue,red@3');
  assert.equal(mark('set', 99), 'blue,red@9');
  assert.equal(mark('set', 0), 'blue');
  assert.equal(mark('set'), 'blue,red');
  assert.equal(mark('remove'), 'blue');
  assert.equal(mark('set', 'some'), 'notNumber');
  assert.equal(mark('set', 1.5), 'notNumber');
  const bad = { type: 'marker.set', target: T, marker: 'red,dead' };
  assert.equal(api.reason(bad, { targets: [token] }), 'badMarker');
  assert.equal(token.attrs.statusmarkers, 'blue');
});

test('effects appear at a token or a place, and run between two points', () => {
  const api = game();
  const token = { targets: [api.token({ left: 70, top: 140 })] };
  const at = { left: 10, top: 20, page: 'page1' };
  const effect = (step, options) => {
    const { error } = api.run({ type: 'effect.spawn', ...step }, options);
    return error ? error.reason : JSON.parse(JSON.stringify(api.effects.at(-1)));
  };
  assert.deepEqual(effect({ fx: 'burst-fire', target: T }, token), {
    left: 70,
    top: 140,
    fx: 'burst-fire',
    pageid: 'page1',
  });
  assert.deepEqual(effect({ fx: 'beam-holy', at, to: { left: 30, top: 40, page: 'page1' } }), {
    a: { x: 10, y: 20 },
    b: { x: 30, y: 40 },
    fx: 'beam-holy',
    pageid: 'page1',
  });
  assert.equal(effect({ fx: 'sparkles', at }), 'fxMissing');
  api.add('custfx', { name: 'sparkles', definition: { angle: 5 } });
  assert.deepEqual(effect({ fx: 'sparkles', at }).definition, { angle: 5 });
  assert.equal(effect({ fx: 'burst-fire', at: { ...at, page: 'gone' } }), 'badLocation');
  const nowhere = { left: 'x', top: 1, page: 'page1' };
  assert.equal(effect({ fx: 'beam-fire', at, to: nowhere }), 'badLocation');
});

test('music is played, set and stopped by its title', () => {
  const api = game();
  const track = api.add('jukeboxtrack', { title: 'Ambience', playing: false, volume: 30 });
  const audio = (extra) => api.reason({ type: 'audio.control', track: 'Ambience', ...extra });
  assert.equal(audio({ op: 'play', loop: true, volume: 50 }), undefined);
  assert.deepEqual([track.attrs.playing, track.attrs.loop, track.attrs.volume], [true, true, 50]);
  audio({ op: 'volume', volume: 250 });
  assert.equal(track.attrs.volume, 100);
  audio({ op: 'stop' });
  assert.equal(track.attrs.playing, false);
  assert.equal(audio({ op: 'volume', volume: 'loud' }), 'notNumber');
  assert.equal(audio({ op: 'play', track: 'Silence' }), 'trackMissing');
});

test('chat can be said as someone, described, whispered or sent as a Roll20 command', () => {
  const api = game();
  const chat = (step, options) => {
    const { error } = api.run({ type: 'chat.send', ...step }, options);
    return error ? error.reason : api.chat.filter((c) => c.who === 'Bard');
  };
  const says = (step, options) => chat({ as: 'Bard', ...step }, options).map((c) => c.text);
  assert.deepEqual(says({ text: 'Hi' }), ['Hi']);
  assert.deepEqual(says({ text: 'bows', mode: 'emote' }), ['/em bows']);
  assert.deepEqual(says({ text: 'It rains', mode: 'desc' }), ['/desc It rains']);
  assert.deepEqual(says({ text: 'Psst', to: { gm: true, players: ['p1', 'gone'] } }), [
    '/w gm Psst',
    '/w "Player One" Psst',
  ]);
  const mine = api.token({ controlledby: 'p1,p2' });
  assert.deepEqual(says({ text: 'Yours', to: { controllers: 't' } }, { targets: [mine] }), [
    '/w "Player One" Yours',
    '/w "Player Two" Yours',
  ]);
  const player = { targets: [api.objects.get('p2')], type: 'player' };
  assert.deepEqual(says({ text: 'You', to: { binding: 't' } }, player), ['/w "Player Two" You']);
  assert.equal(chat({ text: 'Psst', to: { players: ['gone'] } }), 'noRecipients');
  assert.equal(chat({ text: '  ' }), 'emptyMessage');

  const command = (text) => {
    const { error } = api.run({ type: 'chat.command', as: 'Bard', text });
    return error ? error.reason : api.chat.find((c) => c.who === 'Bard').text;
  };
  assert.equal(command('/roll\n1d20'), '/roll 1d20');
  assert.equal(command('!other-mod'), 'badCommand');
});

test('a player may whisper to themselves, but not describe or ping for everyone', () => {
  const api = game();
  const mine = { player: 'p1', targets: [api.token({ controlledby: 'p1' })] };
  api.run({ type: 'chat.send', text: 'Just you', to: { initiator: true } }, mine);
  assert.ok(api.chat.some((c) => c.text === '/w "Player One" Just you'));
  const desc = { type: 'chat.send', text: 'x', mode: 'desc' };
  assert.equal(api.reason(desc, mine), 'gmOnlyMode');
  assert.equal(api.reason({ type: 'ping', target: T, moveView: true }, mine), 'gmOnlyMode');
  assert.equal(api.reason({ type: 'effect.spawn', target: T, fx: 'sparkles' }, mine), 'customFx');
  assert.equal(api.effects.length, 0);
});

test('a ping can be shown to some people only', () => {
  const api = game();
  const token = { targets: [api.token()] };
  api.run({ type: 'ping', target: T, to: { gm: true, players: ['p1'] } }, token);
  assert.deepEqual([...api.pings.at(-1).visibleTo].sort(), ['gm1', 'p1']);
  const gone = { type: 'ping', target: T, to: { players: ['gone'] } };
  assert.equal(api.reason(gone, token), 'noRecipients');
});

test('a command to another Mod carries only safe values', () => {
  const api = game();
  const command = (id, text = '!other --id {{args.id}}') => {
    const { error } = api.run({ type: 'integration.command', command: text, args: { id } });
    return error ? error.reason : api.chat.find((c) => c.text.startsWith('!other')).text;
  };
  assert.equal(command('-Abc_1'), '!other --id -Abc_1');
  assert.equal(command('x --delete'), 'unsafeArgument');
  assert.equal(command({ ref: 'var.nothing' }), 'valueMissing');
});

test('an adapter can be called, and what it lacks is refused', () => {
  const api = game();
  let seen;
  const status = (patch) =>
    api.TA().registerAdapter({
      name: 'bell',
      contract: 1,
      version: '2',
      actions: {
        ring: {
          replay: 'acknowledged',
          invoke(input, ctx, done) {
            seen = input;
            done(null, { rung: true });
          },
        },
      },
      ...patch,
    });
  assert.equal(status({ name: 'not a name' }).error, 'adapterName');
  assert.equal(status({ contract: 99 }).error, 'adapterContract');
  assert.equal(status({ actions: {} }).error, 'adapterActions');
  assert.equal(status({ actions: { ring: {} } }).error, 'adapterActions');
  const magic = { ring: { invoke() {}, replay: 'magic' } };
  assert.equal(status({ actions: magic }).error, 'adapterReplay');
  assert.match(api.logs.join('\n'), /adapter rejected \(adapterName\): not a name/);
  assert.equal(status({}).ok, true);

  const call = { type: 'integration.call', adapter: 'bell', action: 'ring', input: { n: 2 } };
  const run = api.run({ ...call, input: { n: 2, gone: { ref: 'var.nothing' } } });
  assert.equal(run.status, 'completed');
  assert.deepEqual([seen.n, seen.gone], [2, null]);
  assert.equal(api.reason({ ...call, action: 'sing' }), 'adapterAction');
});

test('other Mods can add actions, raise events and signals, and start tasks', () => {
  const api = game();
  const TA = api.TA();
  const onIt = (id, trigger) =>
    api.importDef({
      schemaVersion: 1,
      id,
      name: id,
      triggers: [{ id: 'x', ...trigger }],
      access: { mode: 'gmOnly', authority: 'gmService' },
      steps: [{ id: 's', type: 'chat.send', text: `${id} {{event.value}}` }],
    });
  const filter = { adapter: 'bell' };
  onIt('rung', { type: 'event', event: 'integration', filter });
  onIt('told', { type: 'signal', name: 'go' });
  const said = (text) => {
    api.advance(20);
    return api.chat.filter((c) => c.text === text).length;
  };

  assert.equal(TA.emit('bell', 'ding', 1), false, 'not registered yet');
  assert.equal(TA.registerTrigger('bell', 'ding'), false);
  let rings = 0;
  const ring = (input, ctx, done) => {
    rings += 1;
    done(null, {});
  };
  assert.equal(TA.registerAction('bell', 'ring', { invoke: ring }).ok, true);
  assert.equal(TA.registerAction('bell', 'sing', { invoke: ring }).ok, true);
  assert.equal(TA.registerTrigger('bell', 'ding'), true);
  for (const action of ['ring', 'sing']) {
    api.run({ type: 'integration.call', adapter: 'bell', action });
  }
  assert.equal(rings, 2);

  assert.equal(TA.emit('bell', 'ding', 5), true);
  assert.equal(said('rung 5'), 1);
  assert.equal(TA.signal('go', 6), true);
  assert.equal(said('told 6'), 1);
  assert.equal(TA.signal('not a name'), false);

  assert.match(TA.start('told'), /^run-\d+$/);
  assert.equal(TA.start('nobody'), null);
  api.command('!taskautomation definition disable --id told');
  assert.equal(TA.start('told'), null, 'a disabled task');
  const own = { mode: 'gmOnly', authority: 'initiator' };
  api.run([{ type: 'chat.send', text: 'mine' }], { access: own });
  assert.equal(TA.start(`task-${taskNo}`), null, 'one that acts for a person');
});

test('Mods that load first can queue their adapters', () => {
  const api = createSandbox({
    setup: ({ sandbox }) => {
      sandbox.TaskAutomationQueue = [
        { name: 'early', contract: 1, version: '3', actions: { go: { invoke() {} } } },
        { name: 'broken', contract: 1, actions: {} },
      ];
    },
  });
  api.ready();
  api.command('!taskautomation adapter list');
  assert.match(api.allText(), /early 3: go/);
  assert.doesNotMatch(api.allText(), /broken/);
});

test('the GM hears when the Mod a run waits for is back', () => {
  const api = game();
  const call = { type: 'integration.call', adapter: 'late', action: 'go' };
  assert.equal(api.run(call).review.reason, 'adapterUnavailable');
  api.clearChat();
  api.TA().registerAction('late', 'go', { invoke: (input, ctx, done) => done(null, {}) });
  assert.match(api.allText(), /late/);
});
