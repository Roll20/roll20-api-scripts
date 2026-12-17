// What the translations tell the GM to type. Commands and their words are the
// same in every language, because they are what the Mod reads.

import assert from 'node:assert/strict';
import test from 'node:test';

import { TRANSLATIONS } from '../src/locales/index.js';
import { createSandbox } from './roll20-stub.mjs';

// The words to type, by the text that gives them.
const TYPED = {
  'errors.invalidOnOffHint': ['on', 'off', '{command}'],
  'errors.unknownCommandHint': ['!ced help'],
  'errors.noReinforcementsToRevealHint': ['!ced reinforce duplicate'],
  'errors.encounterNameRequiredHint': ['!ced encounter save goblin-ambush'],
  'errors.encounterNotFoundHint': ['!ced encounter list'],
  'errors.invalidEncounterNameHint': ['!ced encounter save goblin-ambush'],
  'ready.welcome': ['{command}'],
  'errors.directorConflict': ['{legacy}', '{command}'],
  'chat.example': ['{command}'],
  'report.placeholder': ['{command}'],
};

// The hints that list words, and the command the words go after.
const LISTS = {
  'errors.scaleActionHint': '!ced scale',
  'errors.reinforceActionHint': '!ced reinforce',
  'errors.layerHint': '!ced layer',
  'errors.positionActionHint': '!ced position',
  'errors.encounterActionHint': '!ced encounter',
  'errors.resetScopeHint': '!ced reset',
  'errors.reportActionHint': '!ced report',
  'errors.journalActionHint': '!ced journal',
  'errors.deckViewHint': '!ced deck',
  'errors.configKeyHint': '!ced config',
  'errors.bloodActionHint': '!ced blood',
};

/**
 * Lists the texts of a language.
 *
 * @param {object|string} node Part of a translation.
 * @param {string} [key=''] Key of that part.
 * @returns {string[][]} Keys and their texts.
 */
function texts(node, key = '') {
  return typeof node === 'string'
    ? [[key, node]]
    : Object.entries(node).flatMap(([k, v]) => texts(v, key ? `${key}.${k}` : k));
}

/**
 * Tells whether a text has a word to type that is not part of a longer word.
 *
 * @param {string} text Text to search.
 * @param {string} word What the GM types.
 * @returns {boolean} True when it is there.
 */
function has(text, word) {
  const literal = word.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  return new RegExp(`(?<![\\w!])${literal}(?![\\p{Script=Latin}\\d_-])`, 'u').test(text);
}

const ENGLISH = Object.fromEntries(texts(TRANSLATIONS['en-US']));
const list = (key) => ENGLISH[key].split(': ')[1];

test('every English text with words to type is checked', () => {
  for (const [key, text] of Object.entries(ENGLISH)) {
    if (text.includes('!ced') || text.includes('{command}')) {
      assert.ok(TYPED[key], key);
    }
    if (/^Valid \w+: [a-z]/.test(text)) {
      assert.ok(LISTS[key], key);
    }
  }
  for (const [key, words] of Object.entries(TYPED)) {
    for (const word of words) {
      assert.ok(has(ENGLISH[key], word), `${key}: ${word}`);
    }
  }
});

test('the words the hints list are ones the Mod knows', () => {
  for (const [key, command] of Object.entries(LISTS)) {
    const api = createSandbox({ globals: { BloodAndHonor: { getBlood: () => [] } } });
    api.ready();
    const refused = (word) => {
      api.chat.length = 0;
      api.command(`${command} ${word}`);
      return api.allChat().includes(`&quot;${word}&quot;`);
    };
    for (const word of list(key).split(', ')) {
      assert.ok(!refused(word), `${command} ${word}`);
    }
    assert.ok(refused('nonsense'), `${command} nonsense`);
  }
});

for (const [code, translation] of Object.entries(TRANSLATIONS)) {
  test(`${code} gives the GM the words that work`, () => {
    const own = Object.fromEntries(texts(translation));
    for (const [key, words] of Object.entries(TYPED)) {
      for (const word of words) {
        assert.ok(has(own[key] ?? '', word), `${key}: "${word}" is missing from "${own[key]}"`);
      }
    }
    for (const key of Object.keys(LISTS)) {
      const words = own[key]?.split(/[:：]\s*/)[1];
      assert.equal(words, list(key), key);
    }
    for (const [key, text] of Object.entries(own)) {
      for (const [typed] of text.matchAll(/!['\p{L}-]+/gu)) {
        assert.equal(typed, '!ced', `${key}: ${text}`);
      }
    }
  });
}

test('the !director warning names the command that is taken, and the one to use', () => {
  const api = createSandbox({ state: { DIRECTOR_STATE: {} } });
  api.ready();
  api.command('!director help');
  const card = api.lastChat().replaceAll(/<[^>]*>/g, '');
  assert.match(card, /Another Mod also uses !director,/);
  assert.match(card, /Change your macros to use !ced\./);
});
