// Every translation has every text of the English one, with the same
// placeholders, and nothing left in English by mistake.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { TRANSLATIONS } from '../src/locales/index.js';

const ENGLISH = TRANSLATIONS['en-US'];

/**
 * Lists the texts of a translation by their dot paths.
 *
 * @param {object} node Translation, or part of one.
 * @param {string} [prefix] Path so far.
 * @returns {Map<string, string>} Text by path.
 */
function texts(node, prefix = '') {
  const found = new Map();
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string') {
      found.set(prefix + key, value);
    } else {
      for (const [path, text] of texts(value, `${prefix}${key}.`)) {
        found.set(path, text);
      }
    }
  }
  return found;
}

const placeholders = (text) => (text.match(/\{\w+\}/g) || []).sort().join(' ');

// Words that are the same in English and in these languages, and so are right
// as they are. Anything else still word for word in English is a mistake.
const SAME_AS_ENGLISH = {
  '{ms} ms': 'af ca cs da nl fi de el hu ko pl pt-PT pt-BR es sv tr',
  ms: 'af ca cs da nl fi fr de el he hu it ko pl pt-PT pt-BR es sv tr',
  json: 'af ca zh-TW cs da nl fi fr el he hu it ja ko pl pt-PT pt-BR ru es sv tr uk',
  Stop: 'af da pl',
  Start: 'da pl',
  Status: 'af da nl de pl pt-BR sv',
  Interval: 'af ca cs da nl',
  Tokens: 'af da nl sv',
  Mode: 'ca fr',
  Combat: 'ca fr',
  Vertical: 'ca fr pt-PT pt-BR es',
  Horizontal: 'fr pt-PT pt-BR es',
  Rectangle: 'ca fr',
  Pause: 'da fr de',
  Formation: 'da fr de sv',
  Menu: 'da nl fr it pl pt-PT pt-BR',
  Zigzag: 'da nl fr it es',
  Blinker: 'da de sv',
  Version: 'da fr de sv',
  'Version 4': 'da fr de sv',
  'Version 5': 'da fr de sv',
  Credits: 'da nl',
  Routes: 'nl',
  route: 'nl',
  Help: 'nl',
  Code: 'nl fr de',
  code: 'nl fr',
  Leader: 'fr it',
  leader: 'fr it',
  option: 'fr',
  Option: 'fr de',
  Description: 'fr',
};

for (const [code, translation] of Object.entries(TRANSLATIONS)) {
  if (code === 'en-US') {
    continue;
  }
  test(`${code} has every English text, with the same placeholders`, () => {
    const english = texts(ENGLISH);
    const own = texts(translation);
    for (const [path, text] of english) {
      assert.ok(own.has(path), `${code}: ${path} is missing`);
      assert.equal(placeholders(own.get(path)), placeholders(text), `${code}: ${path}`);
    }
    for (const path of own.keys()) {
      assert.ok(english.has(path), `${code}: ${path} is not in English`);
    }
  });

  test(`${code} leaves nothing in English by mistake`, () => {
    for (const [path, text] of texts(ENGLISH)) {
      const own = texts(translation).get(path);
      if (own === text && /[a-z]{2}/i.test(text)) {
        const allowed = SAME_AS_ENGLISH[text]?.split(' ') || [];
        assert.ok(allowed.includes(code), `${code}: ${path} is still "${text}"`);
      }
    }
  });
}

test('Hebrew is written without vowel points', () => {
  for (const [path, text] of texts(TRANSLATIONS.he)) {
    assert.doesNotMatch(text, /[֑-ׇ]/, path);
  }
});
