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
  Tokens: 'af da nl pt-PT pt-BR sv',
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
  // German and Dutch keep the English name (shared glossary)
  'Command Deck': 'de nl',
};

// Words the shared glossary rules out, by language: each language uses one
// word for token, Command Deck, handout and GM in every Mod
// (mod-standardisation/shared-glossary.md), so the others must not appear.
// Words match in any case; the abbreviations only in capitals.
const DECK = 'Command Deck';
const abbr = (word) => `(?<!\\p{L})${word}(?!\\p{L})`;
const TOKEN = String.raw`\btokens?\b`;
const GLOSSARY_BANS = {
  af: [String.raw`\btekens\b`, 'spelleier', 'dokument', abbr('SL'), DECK],
  ca: [TOKEN, 'fullet', 'testimoni', abbr('GM'), abbr('MJ'), DECK],
  cs: [String.raw`\btoken`, 'leták', 'dokument', abbr('GM'), 'vypravěč', DECK],
  da: [String.raw`\bbrik`, 'uddelingsark', 'dokument', abbr('SL'), 'spilleder', DECK],
  de: ['Spielmarke', abbr('GM'), 'Dokument', 'Handzettel', 'Befehlsdeck', 'Kommandozentrale'],
  el: ['διακριτικ', 'έγγραφ', TOKEN, DECK],
  es: ['folleto', abbr('GM'), abbr('DM'), TOKEN, DECK],
  fi: ['pelimerk', abbr('GM'), 'dokumentt', DECK],
  fr: [abbr('GM'), TOKEN, String.raw`\bpions?\b`, DECK],
  he: [abbr('GM'), 'טוקן', DECK],
  hu: ['tájékoztató', 'segédlet', 'jegyzet', abbr('GM'), 'zseton', DECK],
  it: [abbr('DM'), abbr('Master'), 'documento', DECK],
  ja: ['ゲームマスター', '資料', DECK],
  ko: ['명령 데크', '게임 마스터', DECK],
  nl: [abbr('SL'), 'spelleider', 'hand-out', String.raw`\bfiche`, 'Opdrachtenpaneel'],
  pl: ['ulot', 'notat', abbr('GM'), TOKEN, 'pionek', DECK],
  'pt-BR': ['ficha', String.raw`\bhandouts?\b`, abbr('GM'), abbr('Painel de Comandos'), DECK],
  'pt-PT': ['ficha', String.raw`\bhandouts?\b`, abbr('GM'), abbr('Painel de Comandos'), DECK],
  ru: ['жетон', 'фишк', abbr('GM'), 'ведущ', DECK],
  sv: ['utdelning', abbr('GM'), 'spelmark', DECK],
  tr: ['jeton', 'broşür', DECK],
  uk: ['жетон', 'фішк', abbr('GM'), 'ведуч', DECK],
  'zh-TW': ['令牌', '棋子', DECK],
};

/**
 * Builds the pattern of the words a language must not use.
 *
 * @param {string} code Locale code.
 * @returns {RegExp} Pattern matching any ruled-out word.
 */
function bannedWords(code) {
  const parts = GLOSSARY_BANS[code].map((word) =>
    word.startsWith('(?<!') ? word : `(?i:${word})`
  );
  return new RegExp(parts.join('|'), 'u');
}

// The Mod's own name, TokenMod's and placeholders are not the glossary's words.
const withoutNames = (text) =>
  text.replaceAll(/TokenController|tokencontroller|TokenMod|!token-control|\{\w+\}/g, '');

test('every language has a list of the glossary words it must not use', () => {
  const codes = Object.keys(TRANSLATIONS).filter((code) => code !== 'en-US');
  assert.deepEqual(Object.keys(GLOSSARY_BANS).sort(), codes.sort());
});

for (const [code, translation] of Object.entries(TRANSLATIONS)) {
  if (code === 'en-US') {
    continue;
  }
  test(`${code} uses the shared glossary's words for token, Command Deck, handout and GM`, () => {
    const banned = bannedWords(code);
    const wrong = [...texts(translation)]
      .filter(([, text]) => banned.test(withoutNames(text)))
      .map(([path, text]) => `${path}: ${withoutNames(text).match(banned)[0]}`);
    assert.deepEqual(wrong, []);
  });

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
