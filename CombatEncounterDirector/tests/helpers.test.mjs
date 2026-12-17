// The name, image and time helpers were rewritten without backtracking regular
// expressions. Each must give the same answer as the old expression.

import assert from 'node:assert/strict';
import test from 'node:test';

import { buildButtonGrid, button, buttonLines } from '../src/chat.js';
import { stripEnumeration } from '../src/reinforcements.js';
import { formatTimestamp, getCleanImgsrc, parenthesised } from '../src/utils.js';

const oldStripEnumeration = (name) =>
  name
    .replace(/\s*\(\d+\)$/, '')
    .replace(/\s+\d+$/, '')
    .trim();

const oldCleanImgsrc = (imgsrc) => {
  if (!imgsrc) {
    return '';
  }
  const parts = /(.*\/images\/.*?)(thumb|med|original|max)(\..*?)(\?.*)?$/.exec(imgsrc);
  return parts ? parts[1] + 'thumb' + parts[3] + (parts[4] || '') : imgsrc;
};

const oldParenthesised = (text) => {
  const match = /\(([^)]+)\)/.exec(text);
  return match ? match[1] : '';
};

test('stripEnumeration matches the old expressions', () => {
  const names = [
    'Goblin',
    'Goblin 3',
    'Orc Warrior 12',
    'Goblin 3 (1)',
    'Goblin (12)',
    'Goblin(2)',
    'Goblin 3 ',
    'Goblin 3 (1) ',
    'Goblin ()',
    'Goblin (a1)',
    'Goblin3',
    '12',
    ' 12',
    '(3)',
    'Goblin\t7',
    'Goblin  (4)  5',
    'Goblin 5 (4)',
    'Ogre (2) (3)',
    '',
    'x'.repeat(5000) + ' 1',
  ];
  for (const name of names) {
    assert.equal(stripEnumeration(name), oldStripEnumeration(name), JSON.stringify(name));
  }
});

test('getCleanImgsrc matches the old expression', () => {
  const urls = [
    '',
    'https://s3.amazonaws.com/files.d20.io/images/123/abc/med.png?1600000000',
    'https://files.d20.io/images/123/abc/max.webp?1600',
    'https://files.d20.io/images/123/abc/original.jpg',
    'https://files.d20.io/images/123/abc/thumb.png',
    'https://files.d20.io/images/123/abc/other.png',
    'https://example.com/pic/med.png',
    'https://files.d20.io/images/1/medal/med.png',
    'https://files.d20.io/images/1/a/med',
    'https://files.d20.io/images/1/a/max.png?x=1?y=2',
  ];
  for (const url of urls) {
    assert.equal(getCleanImgsrc(url), oldCleanImgsrc(url), url);
  }
});

test('parenthesised matches the old expression', () => {
  const texts = [
    '12:00:00 GMT+0000 (Coordinated Universal Time)',
    '12:00:00 GMT+0100 (British Summer Time)',
    'no brackets',
    '() (x)',
    '((a)',
    'a (b',
    'a ) (c)',
    '',
  ];
  for (const text of texts) {
    assert.equal(parenthesised(text), oldParenthesised(text), text);
  }
});

test('report times name their time zone, and UTC is UTC', (t) => {
  const { TZ } = process.env;
  const { DateTimeFormat } = Intl;
  t.after(() => {
    Intl.DateTimeFormat = DateTimeFormat;
    if (TZ === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = TZ;
    }
  });
  const time = Date.UTC(2026, 0, 2, 3, 4, 5);
  process.env.TZ = 'UTC';
  assert.equal(formatTimestamp(time), '02 Jan 2026, 03:04:05 UTC');
  Intl.DateTimeFormat = undefined;
  assert.equal(formatTimestamp(time), '02 Jan 2026, 03:04:05 UTC', 'without Intl');
  process.env.TZ = 'America/New_York';
  assert.equal(formatTimestamp(time), '01 Jan 2026, 22:04:05 EST', 'without Intl');
});

test('button height counts the lines a label wraps to', () => {
  const lines = (label, width) => buttonLines([button(label, '!ced'), null], width);
  assert.equal(lines('Boss', 100), 1);
  assert.equal(lines('Apply Scaling to Selected', 100), 2);
  assert.equal(lines('x'.repeat(50), 100), 5, 'a long word breaks');
  assert.equal(lines('\u4FDD'.repeat(12), 100), 2, 'Chinese and Japanese letters are wide');
  assert.equal(buttonLines([], 100), 1);
  assert.equal(buildButtonGrid([null]), '');
});
