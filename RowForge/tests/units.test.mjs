// Unit tests for the pure helpers that the SonarQube tidy split up: command
// parsing, calculations, placeholders and the format's hash. They import the
// source modules straight, with no Roll20 sandbox. The template engine is the
// one ActionDeck uses, so these match ActionDeck's tests/units.test.mjs.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCommand } from '../src/commands.js';
import { evaluateCalc, parseCalc, readPlaceholder, renderValue } from '../src/template.js';
import { globMatcher, hashKey, ownValue } from '../src/utils.js';
import { addRow, buttonLinks, IDS, MASTER_BOMB, makeBomb, rowsOf, start } from './helpers.mjs';

test('parseCommand reads words, flags and repeated flags', () => {
  const parsed = parseCommand(
    '!rowforge create  --to Kon   --a Item bonus|2 --a Range| 30 --p Bombs|-Row1 --calc weapon|@{x}+1 --calc bad'
  );
  assert.equal(parsed.command, '!rowforge');
  assert.deepEqual(parsed.words, ['create']);
  assert.equal(parsed.flags.to, 'Kon');
  assert.deepEqual(parsed.ask, { 'Item bonus': '2', Range: ' 30' });
  assert.deepEqual(parsed.pick, { bombs: '-Row1' });
  assert.deepEqual(parsed.calc, { weapon: '@{x}+1' });
  assert.equal(parsed.badCalc, true);
  assert.equal(parseCommand('!rowforge x --preview').flags.preview, '');
  // Words such as "constructor" are ordinary flags, not lookups on an object.
  assert.equal(parseCommand('!rowforge x --constructor y').flags.constructor, 'y');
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
  assert.equal(parseCalc('constructor(1)'), null, 'only the listed functions exist');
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

test('the hash is djb2 with codePointAt at each index, as TEMPLATE_FORMAT.md section 8 says', () => {
  // Worked out by hand from the spec: an emoji counts as its whole code point
  // and then its second UTF-16 half.
  const djb2 = (codes) => {
    let h = 5381;
    for (const code of codes) {
      h = ((h << 5) + h + code) >>> 0;
    }
    return `q${h.toString(36)}`;
  };
  assert.equal(hashKey('T +7'), djb2([0x54, 0x20, 0x2b, 0x37]));
  assert.equal(hashKey('a💣'), djb2([0x61, 0x1f4a3, 0xdca3]));
  assert.equal(hashKey('◆'), djb2([0x25c6]));
});

test('globMatcher treats * as any run and everything else literally', () => {
  const match = globMatcher(['*_name', 'a.b', 'x(1)']);
  assert.ok(match('weapon_NAME'));
  assert.ok(match('a.b'));
  assert.ok(!match('aXb'));
  assert.ok(match('x(1)'));
});

test('names typed by a user never reach built-in object properties', () => {
  assert.equal(ownValue({}, 'constructor'), undefined);
  assert.equal(ownValue({ a: 1 }, 'a'), 1);
  assert.equal(ownValue(null, 'a'), undefined);

  // A master that picks from a section called "constructor": with no --p the
  // answer is missing, not Object's own constructor function.
  const api = start();
  addRow(api, 'mule', 'ranged-strikes', '-MASTERctor000000001', {
    weapon: 'Master Odd',
    weapon_notes: '%%pick:constructor%%',
  });
  api.command('!rowforge create --master mule|ranged-strikes|Master Odd --to kon --name Odd');
  assert.match(api.allChat(), /--p constructor/);
  api.command('!rowforge set constructor 1');
  assert.match(api.lastChat(), /language|template/i, 'an unknown setting lists the real ones');
});

test('re-apply and master options still explain each refusal', () => {
  const api = start();
  api.command('!rowforge reapply');
  assert.match(api.lastChat(), /Say what to re-apply/);
  api.command(`!rowforge master --master ${MASTER_BOMB} --skip bad!name`);
  assert.match(api.lastChat(), /skip list is field names/);
  api.command(`!rowforge master --master ${MASTER_BOMB} --calc-from nobody|x|y`);
  assert.match(api.lastChat(), /was found/);
  api.command(`!rowforge master --master ${MASTER_BOMB} --calc =nofield`);
  assert.match(api.allChat(), /--calc/);

  // A preview after a hand-made change offers to overwrite, keeping the preview.
  const row = makeBomb(api);
  const master = rowsOf(api, 'mule', 'ranged-strikes')[IDS.masterBomb];
  master.weapon_group.set('current', 'Bomb 2');
  master.weapon_roll.set('current', 'new roll');
  row.fields.weapon_group.set('current', 'typed');
  api.advance(5000);
  api.chat.length = 0;
  api.command(`!rowforge reapply --row ${row.ref} --preview`);
  assert.match(api.lastChat(), /Would change 1/);
  assert.match(api.lastChat(), /left alone \(1\)/);
  const links = buttonLinks(api);
  assert.ok(links.includes(`!rowforge reapply --row ${row.ref}`));
  assert.ok(links.includes(`!rowforge reapply --row ${row.ref} --force --preview`));
});
