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

/**
 * Words the shared glossary (mod-standardisation/shared-glossary.md) rules out:
 * the other words for token, Command Deck, handout and GM that Mods used before
 * one word per language was chosen. Typed commands and placeholders are left out.
 */
const NOT_GLOSSARY = {
  af: [/\bSL\b/, /handout/i, /\bspelleier/i],
  ca: [/\btoken/i, /\bGM\b/, /\bDM\b/, /\bmàster\b/i],
  cs: [/\btoken/i, /\bGM\b/, /\bDM\b/],
  da: [/\bSL\b/, /\bspilleder/i, /\bbrik/i],
  de: [/\bGM\b/, /\bSpielmarke/i, /\bSteuerdeck/i, /\bBefehlsdeck/i],
  el: [/Αφηγητ/i, /\btoken\b/i, /έγγραφ|εγγράφ/i],
  es: [/\btoken/i, /\bGM\b/, /\bDM\b/, /\bmáster\b/i],
  fi: [/\bGM\b/, /\bpelimerk/i],
  fr: [/\btoken/i, /\bGM\b/, /\bpion/i],
  he: [/טוקן|טוקנ/, /שליט המשחק|מנהל המשחק/, /\bGM\b/],
  hu: [/\bGM\b/, /\bzseton/i, /\bmesélő/i, /jegyzet/i],
  it: [/handout/i, /\bpedin/i, /\bDM\b/, /\bmaster\b/i],
  ja: [/\bDM\b/, /コマ(?!ンド)/, /配布資料/],
  ko: [/\bDM\b/, /말판/],
  nl: [/\bSL\b/, /\bspelleider/i, /\bfiche/i],
  pl: [/\btoken/i, /\bGM\b/, /\bDM\b/, /notat/i],
  'pt-BR': [/handout/i, /\bGM\b/, /\bDM\b/, /\bficha\b/i],
  'pt-PT': [/handout/i, /\bGM\b/, /\bDM\b/, /\bficha\b/i],
  ru: [/Мастер/, /\bGM\b/, /фишк/i, /ведущ/i],
  sv: [/\bGM\b/, /\bspelmarkör/i],
  tr: [/\bDM\b/, /\bOY\b/, /\bjeton/i],
  uk: [/Майст/, /\bGM\b/, /фішк/i, /ведуч/i],
  'zh-TW': [/標記/, /\bDM\b/, /城主/],
};

test('each language uses the shared glossary word for token, handout and GM', () => {
  assert.deepEqual(Object.keys(NOT_GLOSSARY).toSorted(), OTHERS.map(([code]) => code).toSorted());
  for (const [code, data] of OTHERS) {
    for (const [key, value] of flatten(data)) {
      const text = String(value)
        .replaceAll(/<code>[^<]*<\/code>/g, '')
        .replaceAll(/\{\w+\}/g, '')
        .replaceAll(/!\w+(?: --?[\w-]+)*/g, '');
      for (const word of NOT_GLOSSARY[code]) {
        assert.doesNotMatch(text, word, `${code} ${key}`);
      }
    }
  }
});
