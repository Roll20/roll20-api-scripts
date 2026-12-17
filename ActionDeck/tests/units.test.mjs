// Unit tests for the pure helpers that the SonarQube tidy split up: command
// parsing, calculations, placeholders, handout text and stored state. They
// import the source modules straight, with no Roll20 sandbox.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCommand } from '../src/commands.js';
import { macroName } from '../src/macros.js';
import { checkPack, notesToText } from '../src/packs.js';
import { checkSetting, cleanEntry, migrateState } from '../src/state.js';
import { evaluateCalc, parseCalc, readPlaceholder, renderValue } from '../src/template.js';
import { toNumber } from '../src/utils.js';

test('parseCommand reads words, flags and repeated flags', () => {
  const parsed = parseCommand(
    '!actiondeck template create  --to Kon   --q a|1 --a Item bonus|2 --p Bombs|-Row1 --calc weapon|@{x}+1 --calc bad'
  );
  assert.equal(parsed.command, '!actiondeck');
  assert.deepEqual(parsed.words, ['template', 'create']);
  assert.equal(parsed.flags.to, 'Kon');
  assert.deepEqual(parsed.answers, { a: '1' });
  assert.deepEqual(parsed.ask, { 'Item bonus': '2' });
  assert.deepEqual(parsed.pick, { bombs: '-Row1' });
  assert.deepEqual(parsed.calc, { weapon: '@{x}+1' });
  assert.equal(parsed.badCalc, true);
  // Words such as "constructor" are ordinary flags, not lookups on an object.
  assert.equal(parseCommand('!actiondeck x --constructor y').flags.constructor, 'y');
});

test('parseCalc keeps precedence, functions, references and signs', () => {
  const lookup = (name, which) =>
    ({ a: '3', b: '@{a}', 'a|max': '9' })[which === 'max' ? `${name}|max` : name];
  const calc = (text) => evaluateCalc(parseCalc(text), lookup);
  assert.equal(calc('1 + 2 * 3'), 7);
  assert.equal(calc('(1 + 2) * 3'), 9);
  assert.equal(calc('-2 + +3'), 1);
  assert.equal(calc('max(1, @{a}, 2) + min(4,5)'), 7);
  assert.equal(calc('floor(7 / 2) + ceil(.5) + round(2.5) + abs(-1)'), 8);
  assert.equal(calc('@{b} + @{a|MAX}'), 12);
  assert.equal(calc('a >= 3'), 1);
  assert.equal(calc('a != 3'), 0);
  assert.equal(calc('max'), 0, 'a function name with no bracket is a reference');
  assert.equal(parseCalc('1 +'), null);
  assert.equal(parseCalc('1 # 2'), null);
  assert.equal(parseCalc('(1'), null);
  assert.throws(() => calc('1 / 0'), /divide by zero/);
});

test('readPlaceholder reads every kind and refuses bad ones', () => {
  assert.deepEqual(readPlaceholder('row', undefined), { kind: 'row' });
  assert.equal(readPlaceholder('row', 'x'), null);
  assert.deepEqual(readPlaceholder('attr', ' level | MAX '), {
    kind: 'attr',
    attr: 'level',
    which: 'max',
  });
  assert.deepEqual(readPlaceholder('attr', 'level'), {
    kind: 'attr',
    attr: 'level',
    which: 'current',
  });
  assert.equal(readPlaceholder('attr', 'level|min'), null);
  assert.equal(readPlaceholder('attr', '{x}'), null);
  assert.deepEqual(readPlaceholder('ask', 'Bonus|0'), {
    kind: 'ask',
    label: 'Bonus',
    options: ['0'],
  });
  assert.deepEqual(readPlaceholder('pick', 'Bombs#2|name'), {
    kind: 'pick',
    key: 'bombs#2',
    section: 'Bombs',
    field: 'name',
  });
  assert.equal(readPlaceholder('pick', 'a|b|c'), null);
  assert.deepEqual(readPlaceholder('field', 'weapon'), { kind: 'field', name: 'weapon' });
  assert.equal(readPlaceholder('constructor', 'x'), null);
  assert.equal(readPlaceholder('nope', 'x'), null);
});

test('renderValue fills placeholders and gathers what is missing', () => {
  const missing = new Set();
  const problems = new Set();
  const ctx = {
    row: '-R',
    name: 'Bow',
    characterId: 'C1',
    ask: { Bonus: '2' },
    pick: {},
    readAttr: () => '5',
    lookup: () => '4',
  };
  const out = renderValue(
    '%%row%% %%name%% %%characterid%% %%ask:Bonus%% %%ask:Other%% %%pick:Bombs%% %%attr:level%% %%calc:x*2%% %%calc:1/0%% %%junk:1%%',
    ctx,
    missing,
    problems
  );
  assert.equal(out, '-R Bow C1 2 %%ask:Other%% %%pick:Bombs%% 5 8 %%calc:1/0%% %%junk:1%%');
  assert.deepEqual([...missing], ['ask:Other', 'pick:bombs']);
  assert.deepEqual([...problems], ['cannot divide by zero']);
});

test('notesToText turns handout notes back into text', () => {
  assert.equal(
    notesToText('<p>a &lt;b&gt;<br>c</p><div>d&nbsp;&amp;&quot;&#39;</div>x<y'),
    'a <b>\nc\nd &"\'\nx<y'
  );
  assert.equal(notesToText('a<b<c>d'), 'ad');
});

test('macroName makes a safe name', () => {
  assert.equal(macroName('--Kon: Shortbow (2)--'), 'Kon-Shortbow-2');
  assert.equal(macroName('!!!'), 'ActionDeck');
});

test('checkPack reports the section that is wrong', () => {
  assert.equal(
    checkPack({ id: 'x', sections: { a: { nameField: 'n', buttons: [] } } }).error,
    'sections.a.buttons'
  );
  assert.equal(checkPack({ id: 'x', sections: { a: 1 } }).error, 'sections.a');
  const { pack } = checkPack({
    id: 'x',
    sections: { a: { nameField: 'n', buttons: [{ id: 'main', label: 'Go', roll: 'r' }] } },
  });
  assert.equal(pack.sections.a.label, 'a');
});

test('cleanEntry and migrateState keep only what is valid', () => {
  assert.equal(cleanEntry({ kind: 'row', section: 's' }), null);
  assert.equal(cleanEntry({ kind: 'other' }), null);
  assert.deepEqual(cleanEntry({ id: 'e1', kind: 'command', command: '!x', label: 'X' }), {
    id: 'e1',
    kind: 'command',
    group: '',
    label: 'X',
    command: '!x',
  });
  const state = migrateState({
    settings: { deckName: 'Deck {character}', pack: 'bad pack!' },
    decks: { c1: { entries: [{ id: 'e', kind: 'check', key: 'k', mode: 'sheet' }, null] }, c2: 5 },
    recycle: [{ charId: 'c1', entry: { kind: 'resource', attr: 'hp', min: 1 } }, { charId: '' }],
    shared: { s1: { name: 'Party', audience: 'all', entries: [{ id: 'x', command: '!y' }, {}] } },
    macros: [{ id: 'm' }, {}],
  });
  assert.equal(state.settings.deckName, 'Deck {character}');
  assert.notEqual(state.settings.pack, 'bad pack!');
  assert.deepEqual(Object.keys(state.decks), ['c1']);
  assert.equal(state.decks.c1.entries[0].mode, 'sheet');
  assert.equal(state.recycle.length, 1);
  assert.equal(state.recycle[0].entry.max, null);
  assert.equal(state.shared.s1.entries.length, 1);
  assert.equal(state.macros.length, 1);
  assert.equal(checkSetting('masterPrefix', 'a|b').ok, false);
  assert.equal(checkSetting('constructor', 'x').ok, false);
});

test('toNumber reads plain numbers only', () => {
  assert.equal(toNumber('1.5e2'), 150);
  assert.equal(toNumber('.5'), 0.5);
  assert.equal(toNumber('3.'), 3);
  assert.equal(toNumber('1.2.3'), null);
  assert.equal(toNumber(''), null);
});

test('names typed by a user never reach built-in object properties', async () => {
  const { ownValue } = await import('../src/utils.js');
  assert.equal(ownValue({}, 'constructor'), undefined);
  assert.equal(ownValue({ a: 1 }, 'a'), 1);
  assert.equal(ownValue(null, 'a'), undefined);
});
