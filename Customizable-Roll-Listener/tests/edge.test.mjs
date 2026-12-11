// Unusual games and input, in the built CRL.js: refusals, stale buttons,
// damaged saved data, failures inside Roll20 and odd dice rolls.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createSandbox, dice, inlineRoll } from './roll20-stub.mjs';

/** Starts a game with the mod ready. */
function start(options) {
  const game = createSandbox(options);
  game.ready();
  game.clearChat();
  return game;
}

/** Returns the ID of the listener with a name. */
function idOf(game, name) {
  const { listeners } = game.crlState();
  return Object.keys(listeners).find((id) => listeners[id].name === name);
}

/** Runs a command and returns its answer. */
function ask(game, line) {
  game.clearChat();
  game.command(line);
  return game.lastChat();
}

/** The texts listeners send while something happens. */
function sentBy(game, act) {
  game.clearChat();
  act();
  return game.actions().map((c) => c.text);
}

/** State of a game that has started once before, with more. */
function saved(extra) {
  return { CRL: { schemaVersion: 2, notices: { installed: true }, ...extra } };
}

/** Sets up the store character, with abilities by ID. */
function withStore(abilities = {}) {
  return (objects, add) => {
    add('character', { _id: 'store', name: 'Customizable Roll Listener', archived: true });
    for (const [id, attrs] of Object.entries(abilities)) {
      add('ability', { _id: id, characterid: 'store', name: id, action: '', ...attrs });
    }
  };
}

/** Sends a message with one inline roll. */
function roll(game, parts, total) {
  game.say({ content: 'rolls $[[0]]', inlinerolls: [inlineRoll('roll', parts, total)] });
}

/** The errors CRL has logged. */
function errorsOf(game) {
  return game.logs.filter((line) => line.includes('ERROR'));
}

// ---------------------------------------------------------------------------
// Refusals
// ---------------------------------------------------------------------------

test('a new listener needs a name, in both command styles', () => {
  const game = start();
  const lines = ['!crl new', '!crl new --text x', String.raw`!crl \\create,text=x \\hi`];
  for (const line of [...lines, '!crl show']) {
    assert.match(ask(game, line), /Please give a listener name/, line);
  }
  assert.deepEqual(Object.keys(game.crlState().listeners), []);
});

test('a version 1 command cannot take a name in use, and opens the menu it names', () => {
  const game = start();
  game.command('!crl new Good --text hi --commands /em hi');
  const before = JSON.stringify(game.crlState().listeners);
  const create = String.raw`!crl \\create,name=good,text=x \\no`;
  assert.match(ask(game, create), /already a listener called/);
  assert.equal(JSON.stringify(game.crlState().listeners), before);

  ask(game, String.raw`!crl \\config,menu=Good`);
  assert.match(game.chat[0].text, /Listener: Good/);
  const menu = ask(game, String.raw`!crl \\config,menu=Gone`);
  assert.match(menu, /Listeners \(checked in this order\)/);
});

test('too many pieces of text or fields are refused, and the listener keeps what it had', () => {
  const game = start();
  game.command('!crl new Good --text hi --fields a=b --commands /em hi');
  const id = idOf(game, 'Good');
  const many = (count, end = '') =>
    Array.from({ length: count }, (_, i) => `word${i}${end}`).join(' && ');
  for (const option of ['text', 'exclude']) {
    const answer = ask(game, `!crl edit Good --${option} ${many(21)}`);
    assert.match(answer, /at most 20 pieces of text/);
  }
  assert.match(ask(game, `!crl edit Good --fields ${many(21, '=1')}`), /at most 20 template/);
  const { text, exclude, fields } = game.crlState().listeners[id];
  assert.deepEqual([[...text], [...exclude], [...fields]], [['hi'], [], ['a=b']]);

  game.command(`!crl edit Good --text ${many(20)}`);
  assert.equal(game.crlState().listeners[id].text.length, 20, 'twenty are fine');
});

test('a setting refuses a value it does not know, and keeps the one it had', () => {
  const game = start();
  const before = JSON.stringify(game.crlState().config);
  for (const [key, value] of [
    ['listenToMods', 'maybe'],
    ['enabled', '2'],
    ['speaker', 'wizard'],
    ['language', 'elvish'],
  ]) {
    const answer = ask(game, `!crl config ${key} ${value}`);
    assert.match(answer, new RegExp(`"${value}" is not valid|${value}&quot; is not valid`), key);
    assert.equal(JSON.stringify(game.crlState().config), before, key);
  }
});

test('a button of a listener deleted since says so, and changes nothing', () => {
  const game = start();
  game.command('!crl new Good --text hi --commands /em hi');
  const id = idOf(game, 'Good');
  game.command(`!crl delete ${id} confirm`);
  for (const line of [`show ${id}`, `up ${id}`, `test ${id}`, `delete ${id} confirm`]) {
    assert.match(ask(game, `!crl ${line}`), /There is no listener called/, line);
  }
  assert.deepEqual(Object.keys(game.crlState().listeners), []);
});

// ---------------------------------------------------------------------------
// Changing and running listeners
// ---------------------------------------------------------------------------

test('edit changes the commands, or shows the card; toggle switches on and off', () => {
  const game = start();
  game.command('!crl new Good --text hello --commands /em one');
  game.command(String.raw`!crl edit Good --commands /em two \\ /em three`);
  const hello = () => sentBy(game, () => game.say({ content: 'hello' }));
  assert.deepEqual(hello(), ['/em two', '/em three']);

  ask(game, '!crl edit Good');
  assert.match(game.chat[0].text, /Listener: Good/);

  game.command('!crl toggle Good');
  assert.deepEqual(hello(), []);
  game.command('!crl toggle Good');
  assert.deepEqual(hello(), ['/em two', '/em three']);
});

test('the card names a die size, and moving past either end changes nothing', () => {
  const game = start();
  game.command('!crl new One --dice d12 --commands /em 1');
  game.command('!crl new Two --dice any --commands /em 2');
  const row = (name) => {
    ask(game, `!crl show ${name}`);
    return /Dice checked<\/div><div[^>]*>([^<]*)</.exec(game.chat[0].text)?.[1];
  };
  assert.equal(row('One'), 'd12');
  assert.equal(row('Two'), 'Any die');

  const order = () => [...game.crlState().order];
  const before = order();
  game.command('!crl up One');
  game.command('!crl down Two');
  assert.deepEqual(order(), before);
  game.command('!crl down One');
  assert.deepEqual(order(), before.toReversed());
});

test('commands with an unfinished {{ block are still sent, whole', () => {
  const game = start();
  game.command('!crl new T --text hello --commands x');
  const ability = game.sandbox.getObj('ability', idOf(game, 'T'));
  const hello = (action) => {
    ability.set('action', action);
    return sentBy(game, () => game.say({ content: 'hello' }));
  };
  assert.deepEqual(hello('&{template:default} {{name=Hit\n\n{{more=1}}'), [
    '&{template:default} {{name=Hit {{more=1}}',
  ]);
  // A Mod command, such as a ScriptCard, keeps its lines.
  const script = '!script {{\n--a|1\n--b|2';
  assert.deepEqual(hello(script), [script]);
});

test('commands are sent as the rolling character, else the player, else CRL', () => {
  const game = start();
  game.command('!crl new S --text hello --speaker roller --commands /em hi');
  const speaker = (msg) => {
    game.clearChat();
    game.say({ content: 'hello', ...msg });
    return game.actions()[0].who;
  };
  assert.equal(speaker({ who: 'Nobody', characterId: 'alice' }), 'character|alice');
  assert.equal(speaker({ who: 'Alice' }), 'character|alice');
  assert.equal(speaker({ who: 'Nobody', characterId: 'gone' }), 'player|p1');
  assert.equal(speaker({ who: 'Some Mod', playerid: 'API' }), 'CRL');
});

// ---------------------------------------------------------------------------
// The inspector and the API
// ---------------------------------------------------------------------------

/** Inspects the message something sends. */
function inspect(game, act) {
  game.command('!crl inspect');
  game.clearChat();
  act();
  return game.chat[0].text;
}

test('the inspector tells of tables and targets', () => {
  const game = start();
  const table = {
    type: 'R',
    table: 'fumbles',
    results: [
      { v: 1, tableItem: { name: 'Trips' } },
      { v: 1, d: true, tableItem: { name: 'Dropped' } },
    ],
  };
  const drawn = inspect(game, () => roll(game, [table], 1));
  assert.match(drawn, /table: Trips/i);
  assert.doesNotMatch(drawn, /Dropped/);

  const target = dice(20, [12], { success: { comp: '>=', point: 10 } });
  assert.match(
    inspect(game, () => roll(game, [target], 1)),
    /has a success target/
  );
});

test('the inspector marks the die a 2014 sheet did not keep', () => {
  const game = start();
  const shown = inspect(game, () =>
    game.say({
      rolltemplate: 'atk',
      content: '{{normal=1}} {{r1=$[[0]]}} {{r2=$[[1]]}}',
      inlinerolls: [
        inlineRoll('1d20', [dice(20, [4])], 4),
        inlineRoll('1d20', [dice(20, [19])], 19),
      ],
    })
  );
  const [kept, hidden] = shown.split('1d20 = 19');
  assert.match(hidden.split('<')[0], /not kept/i);
  assert.doesNotMatch(kept, /not kept/i);
});

test('a Mod can ask what CRL makes of a message, and a broken one does no harm', () => {
  const game = start();
  game.command('!crl new Crit --results crit --commands /em Crit!');
  const seen = [];
  game.sandbox.CRL.onMatch(() => {
    throw new Error('broken Mod');
  });
  game.sandbox.CRL.onMatch('not a function');
  game.sandbox.CRL.onMatch(({ listener }) => seen.push(listener.name));
  const sent = sentBy(game, () => roll(game, [dice(20, [20])], 20));
  assert.deepEqual(sent, ['/em Crit!']);
  assert.deepEqual(seen, ['Crit']);
  assert.ok(game.logs.some((line) => line.includes('observer failed: broken Mod')));

  const message = game.sandbox.CRL.analyse({
    type: 'general',
    who: 'Alice',
    content: 'x $[[0]]',
    inlinerolls: [inlineRoll('1d20', [dice(20, [20])], 20)],
  });
  assert.equal(message.who, 'Alice');
  assert.equal(message.rolls[0].total, 20);
});

// ---------------------------------------------------------------------------
// Dice
// ---------------------------------------------------------------------------

test('grouped rolls are searched, and damaged roll data is passed over', () => {
  const game = start();
  game.command('!crl new Crit --results crit --commands /em crit');
  const fires = (...parts) => sentBy(game, () => roll(game, parts, 1)).length;
  assert.equal(fires({ type: 'G', rolls: [[dice(20, [3])], [dice(20, [20])]] }), 1);
  assert.equal(fires({ type: 'G', rolls: [[dice(20, [3])], [dice(20, [4])]] }), 0);
  assert.equal(fires(null, 'x', { type: 'R' }, { type: 'G' }), 0);
  assert.equal(fires({ type: 'R', results: [null, { v: 'x' }] }), 0);
  assert.deepEqual(errorsOf(game), []);
});

test('a custom crit range of "more than", and one CRL does not know', () => {
  const game = start();
  game.command('!crl new Crit --results crit --commands /em crit');
  const fires = (comp, value) => {
    const part = dice(20, [value], { customCrit: [{ comp, point: 18 }] });
    return sentBy(game, () => roll(game, [part], value)).length;
  };
  assert.equal(fires('>', 19), 1);
  assert.equal(fires('>', 18), 0);
  assert.equal(fires('~', 18), 0);
});

test('a /roll result that cannot be read is matched as text only', () => {
  const game = start();
  game.command('!crl new T --text oops --commands /em text');
  game.command('!crl new R --total >=1 --commands /em total');
  const sent = sentBy(game, () => game.say({ type: 'rollresult', content: 'oops {broken' }));
  assert.deepEqual(sent, ['/em text']);
});

test('a marker with no roll behind it stays as it is', () => {
  const game = start();
  game.command('!crl new P --text hello --commands /em got ${field:a}');
  const sent = sentBy(game, () =>
    game.say({ rolltemplate: 'x', content: '{{a=hello $[[7]]}}', inlinerolls: [] })
  );
  assert.deepEqual(sent, ['/em got hello $[[7]]']);
});

// ---------------------------------------------------------------------------
// Damaged saved data
// ---------------------------------------------------------------------------

test('listeners missing from the saved order come back, after the rest', () => {
  const game = start({
    setup: withStore({ a: {}, b: {} }),
    state: saved({
      characterId: 'store',
      listeners: { a: { name: 'a' }, b: { name: 'b', text: 'one piece' } },
      order: ['b', 'gone'],
    }),
  });
  assert.deepEqual([...game.crlState().order], ['b', 'a']);
  const { text } = game.crlState().listeners.b;
  assert.deepEqual([...text], ['one piece'], 'text saved as one string becomes a list');
});

test('a listener whose ability is gone is removed at the start, and the GM is told', () => {
  const game = createSandbox({
    setup: withStore({ a: {} }),
    state: saved({
      characterId: 'store',
      listeners: { a: { name: 'a' }, gone: { name: 'gone' } },
      order: ['gone', 'a'],
    }),
  });
  game.ready();
  assert.deepEqual(Object.keys(game.crlState().listeners), ['a']);
  assert.equal(game.chat.length, 1);
  assert.match(game.chat[0].text, /Removed 1 listener/);
});

test('abilities with rules CRL cannot read are taken on switched off', () => {
  const game = createSandbox({
    setup: withStore({
      words: { description: 'just words' },
      list: { description: '[1,2]' },
      other: { description: '{"some":"json"}' },
    }),
    state: saved({ characterId: 'store' }),
  });
  game.ready();
  const { listeners } = game.crlState();
  for (const id of ['words', 'list', 'other']) {
    assert.equal(listeners[id].name, id);
    assert.equal(listeners[id].enabled, false, id);
  }
  assert.match(game.chat[0].text, /Found 3 ability\(s\).*switched off/);
});

test('saved rules with a bad pattern never match, and do not stop the others', () => {
  const rules = (id, more) => ({
    description: JSON.stringify({ crl: 2, regex: true, ...more }),
    action: `/em ${id}`,
  });
  const game = start({
    setup: withStore({
      text: rules('text', { text: ['('] }),
      field: rules('field', { fields: ['a~('] }),
      nonsense: rules('nonsense', { fields: ['nonsense'] }),
      exclude: rules('exclude', { exclude: ['('] }),
    }),
    state: saved({ characterId: 'store' }),
  });
  // An exclusion that cannot be read excludes nothing.
  const sent = sentBy(game, () => game.say({ rolltemplate: 'x', content: '{{a=(}} (' }));
  assert.deepEqual(sent, ['/em exclude']);
  assert.deepEqual(errorsOf(game), []);
});

test('One-Click settings of the wrong shape are ignored', () => {
  for (const globalconfig of [null, 'x', {}, { crl: 'x' }, { crl: null }]) {
    const { config } = start({ globalconfig }).crlState();
    assert.deepEqual([config.language, config.enabled], ['en-US', true]);
  }
});

test('the ready card says when listening is off', () => {
  const ready = (enabled) => {
    const game = createSandbox({ state: saved({ config: { enabled, showReadyMessage: true } }) });
    game.ready();
    return game.chat[0].text;
  };
  assert.match(ready(false), /Listening is switched off/);
  assert.doesNotMatch(ready(true), /Listening is switched off/);
});

test('copies of a handout are cleared away, and other handouts are left alone', () => {
  const name = 'Customizable Roll Listener - Help';
  const game = start({
    setup: (objects, add) => {
      add('handout', { name });
      add('handout', { name });
      add('handout', { name: 'My notes' });
    },
  });
  const names = game.ofType('handout').map((h) => h.attrs.name);
  assert.equal(names.filter((n) => n === name).length, 1);
  assert.ok(names.includes('My notes'));
});

// ---------------------------------------------------------------------------
// The Journal, and failures inside Roll20
// ---------------------------------------------------------------------------

test('abilities of other characters are left alone', () => {
  const game = start({
    setup: (objects, add) => add('ability', { _id: 'mine', characterid: 'alice', name: 'Attack' }),
  });
  const mine = game.sandbox.getObj('ability', 'mine');
  game.fireEvent('add:ability', mine);
  game.fireEvent('change:ability', mine);
  game.fireEvent('destroy:ability', mine);
  assert.deepEqual(Object.keys(game.crlState().listeners), []);
  assert.equal(mine.get('description'), undefined);
});

test('an ability added to the store character becomes a listener, and a rename is followed', () => {
  const game = start();
  const store = game.ofType('character').find((c) => c.attrs.name === 'Customizable Roll Listener');
  const ability = game.add('ability', { characterid: store.id, name: 'Added', action: '/em x' });
  game.fireEvent('add:ability', ability);
  const listener = () => game.crlState().listeners[ability.id];
  assert.equal(listener().name, 'Added');
  assert.equal(listener().enabled, false);

  // Renamed in the Journal, and its rules wiped.
  ability.set({ name: 'Renamed', description: '' });
  game.fireEvent('change:ability', ability);
  assert.equal(listener().name, 'Renamed');
  assert.match(ability.get('description'), /"crl":2/, 'the rules are put back');
});

test('the GM is told when the store character cannot be made', () => {
  const game = createSandbox();
  game.sandbox.createObj = () => undefined;
  game.ready();
  assert.deepEqual(errorsOf(game), []);
  assert.match(ask(game, '!crl new A --commands /em hi'), /store character could not be created/);
  assert.deepEqual(Object.keys(game.crlState().listeners), []);
});

test('a failure in a command or message is reported, and CRL carries on', () => {
  const game = start();
  game.command('!crl new Good --text hello --commands /em hi');
  const { getObj } = game.sandbox;
  game.sandbox.getObj = (type, id) => {
    if (type === 'ability') {
      throw new Error('Roll20 is ill');
    }
    return getObj(type, id);
  };
  assert.match(ask(game, '!crl show Good'), /Something went wrong: Roll20 is ill/);
  game.say({ content: 'hello' });
  assert.ok(errorsOf(game).some((line) => line.includes('ERROR: Roll20 is ill')));
  assert.ok(errorsOf(game).some((line) => line.includes('in chat:message: Roll20 is ill')));

  game.sandbox.getObj = getObj;
  const sent = sentBy(game, () => game.say({ content: 'hello' }));
  assert.deepEqual(sent, ['/em hi']);
});

test('a failure at the start is logged, and nothing runs half-started', () => {
  const game = createSandbox();
  game.sandbox.findObjs = () => {
    throw new Error('Roll20 is ill');
  };
  game.ready();
  assert.ok(errorsOf(game).some((line) => line.includes('during startup: Roll20 is ill')));
  game.clearChat();
  game.say({ content: 'hello' });
  game.command('!crl');
  assert.deepEqual(game.chat, []);
});
