// Text helpers that read chat content: template fields, tags, speaker names
// and embedded data. Each runs in one pass, so long or odd chat cannot slow
// the sandbox down.

import assert from 'node:assert/strict';
import test from 'node:test';

import { analyseMessage, parseTemplateFields } from '../src/analyse.js';
import { parseLegacyCommand } from '../src/legacy.js';
import { shortenDataUris } from '../src/listen.js';
import { escapeRegExp, stripGmSuffix } from '../src/utils.js';

test('template fields: names, values, flags and odd braces', () => {
  assert.deepEqual(parseTemplateFields('{{ Name = Bob }} {{flag}} {{name=Again}}'), {
    name: 'Bob',
    flag: '',
  });
  assert.deepEqual(parseTemplateFields('{{a}b=c}} {{d=e}}'), { d: 'e' });
  assert.deepEqual(parseTemplateFields('{{=x}} {{y=1=2}}'), { y: '1=2' });
  assert.deepEqual(parseTemplateFields('{{a{{b=c}}'), { 'a{{b': 'c' });
  assert.deepEqual(parseTemplateFields('{{open=never closed'), {});
  assert.deepEqual(parseTemplateFields('{{multi=line\nvalue}}'), { multi: 'line\nvalue' });
  assert.deepEqual(parseTemplateFields('{'.repeat(5000)), {});
});

test('readable text drops tags and blank lines', () => {
  const message = analyseMessage({
    type: 'general',
    who: 'Alice (GM)',
    content: '<div>  Hello <b>there</b>  </div><br>\n\n  <span>second</span>   line <br/> a < b',
  });
  assert.equal(message.who, 'Alice');
  assert.equal(message.text, 'Hello there\nsecond line\na < b');
});

test('speaker names lose only a trailing (GM)', () => {
  assert.equal(stripGmSuffix('Alice (GM)'), 'Alice');
  assert.equal(stripGmSuffix('Alice(GM)'), 'Alice');
  assert.equal(stripGmSuffix('(GM) Alice'), '(GM) Alice');
  assert.equal(stripGmSuffix('  Bob  '), 'Bob');
});

test('regular expression characters are escaped', () => {
  assert.equal(escapeRegExp('a.b*(c)'), String.raw`a\.b\*\(c\)`);
});

test('embedded data URIs are cut to their type', () => {
  assert.equal(
    shortenDataUris(`<img src="data:image/svg+xml;utf8,<svg/>"> <a href='data:text/plain,hi'>`),
    `<img src="data:image/svg+xml,…"> <a href='data:text/plain,…'>`
  );
  // The other quote inside a URI ends nothing.
  assert.equal(shortenDataUris(`"data:x'y"`), `"data:x'y"`);
  assert.equal(shortenDataUris(`"data:never closed`), `"data:never closed`);
  assert.equal(shortenDataUris('no data here'), 'no data here');
});

test('version 1 command pieces split on a space before \\\\', () => {
  const parsed = parseLegacyCommand(
    String.raw`!crl  \\create,name=Crit,text=r1=## && nat \\/em one  \\/em two`
  );
  assert.equal(parsed.action, 'create');
  assert.equal(parsed.name, 'Crit');
  assert.equal(parsed.options.text, 'r1=## && nat');
  assert.equal(parsed.commands, '/em one\n/em two');
});
