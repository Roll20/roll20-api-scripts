// Checks every translation against English: the same keys, the same
// placeholders and commands, nothing left in English by mistake, and Hebrew
// without vowel points.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRANSLATIONS } from '../src/locales/index.js';

const ENGLISH = TRANSLATIONS['en-US'];
const OTHERS = Object.entries(TRANSLATIONS).filter(([code]) => code !== 'en-US');

// Texts the same in English and a translation on purpose: the expansion of
// the Mod's name, and words that are the same in both languages.
const SAME_EVERYWHERE = new Set(['info.subtitle']);
const SAME_WORDS = new Set(['Menu', 'Token', 'Version', 'Code', 'Credits']);
const SAME_ON_PURPOSE = {
  af: ['menu.states.help'],
  ca: ['titles.error', 'profiles.personal', 'menu.states.combat'],
  es: ['titles.error', 'profiles.personal'],
  fr: ['menu.states.combat', 'menu.states.rage'],
  nl: ['titles.adamsHelp', 'menu.help', 'buttons.help'],
};

/**
 * Lists every text of a locale by its dotted key.
 *
 * @param {object} data Locale.
 * @param {string} [prefix] Key so far.
 * @returns {Map<string, *>} Values by key.
 */
function flatten(data, prefix = '') {
  const out = new Map();
  for (const [key, value] of Object.entries(data)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') {
      for (const [k, v] of flatten(value, path)) out.set(k, v);
    } else {
      out.set(path, value);
    }
  }
  return out;
}

// The easter eggs are always shown in English, so only English has them.
const { easter, ...translated } = ENGLISH;
const english = flatten(translated);
const placeholders = (text) => (String(text).match(/\{\w+\}/g) || []).toSorted();
const commands = (text) =>
  (String(text).match(/<code>[^<]*<\/code>|![a-z]+ --[\w-]+/g) || []).toSorted();

test('every language has every text English has, and no others', () => {
  for (const [code, data] of OTHERS) {
    const keys = [...flatten(data).keys()];
    assert.deepEqual(
      keys.filter((k) => !english.has(k)),
      [],
      `${code} has texts English does not`
    );
    assert.deepEqual(
      [...english.keys()].filter((k) => !keys.includes(k)),
      [],
      `${code} is missing texts`
    );
  }
});

test('every translation keeps the placeholders and commands of the English', () => {
  for (const [code, data] of OTHERS) {
    for (const [key, value] of flatten(data)) {
      const source = english.get(key);
      assert.equal(typeof value, typeof source, `${code} ${key}`);
      assert.deepEqual(placeholders(value), placeholders(source), `${code} ${key}`);
      assert.deepEqual(commands(value), commands(source), `${code} ${key}`);
    }
  }
});

test('nothing is left in English by mistake', () => {
  for (const [code, data] of OTHERS) {
    const allowed = new Set(SAME_ON_PURPOSE[code] || []);
    const left = [...flatten(data)]
      .filter(([key, value]) => value === english.get(key) && /[a-z]{3}/i.test(value))
      .filter(([key]) => !allowed.has(key) && !SAME_EVERYWHERE.has(key))
      .filter(([, value]) => !SAME_WORDS.has(value))
      .map(([key]) => key);
    assert.deepEqual(left, [], `${code} still has English`);
  }
});

test('the easter eggs are only in English, as they are always shown in English', () => {
  assert.ok(Object.keys(easter).length > 0);
  for (const [code, data] of OTHERS) {
    assert.equal(data.easter, undefined, code);
  }
});

test('Hebrew has no vowel points', () => {
  for (const [key, value] of flatten(TRANSLATIONS.he)) {
    assert.doesNotMatch(String(value), /[֑-ׇ]/, key);
  }
});
