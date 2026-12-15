/* The linear text helpers that replaced backtracking regexes give exactly what the regexes gave. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitBeforeFlag, unwrapDoubleBraces } from '../src/utils.js';
import { getCleanImgsrc, splitImgsrc } from '../src/points.js';

/** Repeatable random strings from a small alphabet, so edge cases come up often. */
function* strings(alphabet, count, maxLength, seed = 3) {
  let a = seed;
  const next = () => {
    a = (a * 1103515245 + 12345) % 2147483648;
    return a / 2147483648;
  };
  for (let i = 0; i < count; i += 1) {
    const length = Math.floor(next() * maxLength);
    let s = '';
    for (let j = 0; j < length; j += 1) {
      s += alphabet[Math.floor(next() * alphabet.length)];
    }
    yield s;
  }
}

test('splitBeforeFlag matches split(/\\s+--/) and split(/\\s+--args/)', () => {
  for (const s of strings(['a', ' ', ' ', '-', '-', '\n', '\t', '|', 'args', '--args'], 20000, 24)) {
    assert.deepEqual(splitBeforeFlag(s, '--'), s.split(/\s+--/), JSON.stringify(s));
    assert.deepEqual(splitBeforeFlag(s, '--args'), s.split(/\s+--args/), JSON.stringify(s));
  }
  assert.deepEqual(splitBeforeFlag('!smartaoe {{ --radius|20ft   --title|Fire }}', '--'), [
    '!smartaoe {{',
    'radius|20ft',
    'title|Fire }}',
  ]);
});

test('unwrapDoubleBraces matches replaceAll(/\\{\\{(.*?)\\}\\}/g, " $1 ")', () => {
  for (const s of strings(['{', '{', '}', '}', 'a', ' ', '\n', '{{', '}}'], 20000, 20)) {
    assert.equal(unwrapDoubleBraces(s), s.replaceAll(/\{\{(.*?)\}\}/g, ' $1 '), JSON.stringify(s));
  }
});

test('splitImgsrc matches the old image URL regex', () => {
  const old = /(.*\/images\/.*)(thumb|med|original|max)([^?]*)(\?[^?]+)?$/;
  const parts = ['/images/', 'thumb', 'med', 'max', 'original', '?', 'a', '.png', '/', 'x'];
  for (const s of strings(parts, 40000, 9)) {
    const m = old.exec(s);
    const got = splitImgsrc(s);
    if (!m) {
      assert.equal(got, null, JSON.stringify(s));
    } else {
      assert.deepEqual([got.base, got.size, got.rest, got.query], [m[1], m[2], m[3], m[4] || ''], JSON.stringify(s));
    }
  }
});

test('getCleanImgsrc asks for the thumb size and keeps the query', () => {
  assert.equal(
    getCleanImgsrc('https://files.d20.io/images/123/abc/max.png?1700'),
    'https://files.d20.io/images/123/abc/thumb.png?1700',
  );
  assert.match(getCleanImgsrc('https://files.d20.io/images/123/abc/med.webp'), /\/thumb\.webp\?\d+$/);
  assert.equal(getCleanImgsrc('https://example.test/picture.png'), undefined);
});
