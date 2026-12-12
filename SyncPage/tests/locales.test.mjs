// Tests of the translations: every locale has every text, keeps the
// placeholders and commands, and leaves nothing in English but names and
// words many languages share.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'src',
  'locales',
  'locale'
);
const CODES = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.js') && f !== 'en-US.js')
  .map((f) => f.replace(/\.js$/, ''));
const load = async (code) =>
  (await import(pathToFileURL(path.join(DIR, `${code}.js`)).href)).default;

// Words that may stay as they are in English: names, and words many
// languages share with English.
const KEPT = new Set(
  [
    'SyncPage',
    'Roll20',
    'Jumpgate',
    'Legacy',
    'Beacon',
    'TokenMod',
    'GitHub',
    'API',
    'GM',
    'Mod',
    'Menu',
    'Status',
    'Version',
    'Code',
    'OK',
    'ID',
    'Robin',
    'Kuiper',
  ].map((w) => w.toLowerCase())
);

// Words a language writes the same as English, checked by a reviewer.
const SAME = {
  af: ['Token', 'Tokens', 'Auras', 'Jukebox'],
  ca: ['Text', 'No', 'Jukebox', 'global'],
  cs: ['Token', 'Text', 'Jukebox'],
  da: ['Token', 'Tokens', 'Pause', 'global'],
  de: ['Token', 'Text', 'Name', 'Jukebox', 'global'],
  el: ['Jukebox'],
  es: ['No', 'Auras', 'Jukebox', 'global'],
  fr: ['source', 'Pages', 'Pause', 'Auras', 'Vision', 'Jukebox', 'global'],
  hu: ['Token'],
  it: ['Token', 'No', 'Jukebox'],
  nl: ['Token', 'Tokens', 'Help', 'Tint', 'Jukebox'],
  pl: ['Token', 'Jukebox'],
  'pt-BR': ['Token', 'Tokens', 'Auras', 'Jukebox', 'global'],
  'pt-PT': ['Token', 'Tokens', 'Auras', 'Jukebox', 'global'],
  ru: ['Jukebox'],
  sv: ['Token', 'Tokens', 'Text', 'Jukebox', 'global'],
  tr: ['Token'],
  uk: ['Jukebox'],
};

/**
 * Walks two locales side by side and lists what is wrong with the second.
 *
 * @param {*} english English value.
 * @param {*} other Translated value.
 * @param {string} where Key path.
 * @param {string[]} out Problems; added to.
 * @param {Set<string>} [same] Words this language writes as English does (lower case).
 * @returns {string[]} Problems.
 */
function problems(english, other, where = '', out = [], same = new Set()) {
  if (english && typeof english === 'object') {
    if (!other || typeof other !== 'object' || Array.isArray(english) !== Array.isArray(other)) {
      out.push(`${where}: missing`);
      return out;
    }
    if (Array.isArray(english) && english.length !== other.length) {
      out.push(`${where}: ${other.length} items, not ${english.length}`);
    }
    for (const [k, v] of Object.entries(english)) {
      problems(v, other[k], where ? `${where}.${k}` : k, out, same);
    }
    return out;
  }
  if (typeof english !== 'string') {
    return out;
  }
  if (typeof other !== 'string' || !other.trim()) {
    out.push(`${where}: missing`);
    return out;
  }
  const marks = (s) => (s.match(/\{\w+\}|![a-z][\w-]*|--[a-z][\w-]*/g) || []).sort().join(' ');
  if (marks(english) !== marks(other)) {
    out.push(`${where}: placeholders or commands differ: ${marks(english)} | ${marks(other)}`);
  }
  if (english === other) {
    const words = english
      .replaceAll(/<[^>]*>|`[^`]*`|\{\w+\}|![\w-]+|--[\w-]+|\S+_\S+|\S+\.\S+\(/g, ' ')
      .match(/\p{L}{2,}/gu);
    if (!(words || []).every((w) => KEPT.has(w.toLowerCase()) || same.has(w.toLowerCase()))) {
      out.push(`${where}: still English`);
    }
  }
  return out;
}

test('every locale has every text, with the same placeholders and commands', async () => {
  const english = await load('en-US');
  const found = {};
  for (const code of CODES) {
    const same = new Set((SAME[code] || []).map((w) => w.toLowerCase()));
    const list = problems(english, await load(code), '', [], same);
    if (list.length) {
      found[code] = list;
    }
  }
  assert.deepEqual(found, {});
  assert.equal(CODES.length, 23);
});

test('the check finds missing texts, lost placeholders and English left behind', () => {
  const en = { a: 'Command Deck', b: 'Menu', c: 'Hello {name}, try !syncpage --ids', d: ['x'] };
  assert.deepEqual(
    problems(en, { a: 'Command Deck', b: 'Menu', c: 'Salut {nom} !syncpage --ids', d: [] }),
    [
      'a: still English',
      'c: placeholders or commands differ: !syncpage --ids {name} | !syncpage --ids {nom}',
      'd: 0 items, not 1',
      'd.0: missing',
    ]
  );
});

test('Hebrew has no vowel points', async () => {
  const text = JSON.stringify(await load('he'));
  assert.doesNotMatch(text, /[֑-ׇ]/u);
});
