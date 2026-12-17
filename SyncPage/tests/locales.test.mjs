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
  cs: ['Text', 'Jukebox'],
  da: ['Token', 'Tokens', 'Pause', 'global'],
  de: ['Command', 'Deck', 'Token', 'Text', 'Name', 'Jukebox', 'global'],
  el: ['Jukebox'],
  fi: ['Token'],
  es: ['No', 'Auras', 'Jukebox', 'global'],
  fr: ['source', 'Pages', 'Pause', 'Auras', 'Vision', 'Jukebox', 'global'],
  hu: ['Token'],
  it: ['Token', 'No', 'Jukebox'],
  nl: ['Command', 'Deck', 'Token', 'Tokens', 'Help', 'Tint', 'Jukebox'],
  pl: ['Jukebox'],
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

/**
 * The other words for token, Command Deck, handout and GM. Every Mod uses one
 * word per language for these four (the shared glossary in the
 * mod-standardisation folder), so finding one of these means a text still uses
 * a word the glossary did not choose.
 */
const OTHER_WORDS = {
  af: /[Ss]peelstuk|[Tt]ekenstuk|Opdragdek|Command Deck|\b[Hh]andout|[Ss]pelleier|\bSL\b/,
  ca: /fullet|testimoni|Command Deck|\bGM\b|màster|\bfitx(a|es) de personatge/i,
  cs: /\bdokument|materiál|Command Deck|\btoken|\bGM\b|vypravěč/i,
  da: /\b[Bb]rik|Command Deck|[Uu]ddeling|[Ss]pilleder|\bSL\b/,
  de: /Spielstein|Spielfigur|Spielleit|Befehlsdeck|Handzettel|\bGM\b/,
  el: /Αφηγητ|\btoken|Command Deck|handout|αφηγητ/i,
  es: /Command Deck|\bGM\b|\bmáster\b|folleto|\bficha de personaje/i,
  fi: /\btokeni\b|nappul|Komentotaulu|\bhandout|\bPJ\b|\bGM\b/i,
  fr: /Tableau de commandes|\bpions?\b|Command Deck|aides? de jeu|\bGM\b|\bMD\b/,
  he: /\bGM\b|חפיסת|טוקן|האנדאוט/,
  hu: /\bjegyzet|segédlet|Command Deck|zseton|bábu|\bGM\b/i,
  it: /pedin|segnalin|Command Deck|\bmaster\b|\bDM\b/i,
  ja: /コマンド・デッキ|駒|\bDM\b/,
  ko: /명령덱|커맨드 덱|유인물|\bDM\b/,
  nl: /Commandopaneel|\b[Pp]ion|Opdrachtdek|[Ss]pelleider|\bSL\b/,
  pl: /notat|\btoken|Command Deck|\bGM\b|\bMP\b|pionek/i,
  'pt-BR': /Command Deck|\bGM\b|marcador|apostila/i,
  'pt-PT': /Command Deck|\bGM\b|marcador|apostila/i,
  ru: /(?<!раздаточн[а-я]{1,3} )материал|фишк|Command Deck|\bGM\b|ведущ/i,
  sv: /\bGM\b|spelledar|\bpjäs|Command Deck/i,
  tr: /jeton|\bnot(lar|u|ta|unda|unu|ları)?\b|Komut Destesi|\bOY\b/i,
  uk: /(?<!роздатков[а-яіїє]{1,3} )матеріал|фішк|Command Deck|\bGM\b|ведуч/i,
  'zh-TW': /標記|指令卡組|主持人/,
};

/**
 * Lists the texts of a locale by key path.
 *
 * @param {*} value Locale or part of one.
 * @param {string} [where] Key path so far.
 * @param {Record<string, string>} [out] Texts found so far.
 * @returns {Record<string, string>} Texts by key path.
 */
function texts(value, where = '', out = {}) {
  if (typeof value === 'string') {
    out[where] = value;
  } else if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      texts(v, where ? `${where}.${key}` : key, out);
    }
  }
  return out;
}

// Roll20's own name for the GM notes field and Roll20's status markers, which
// some languages write with a word the glossary keeps for other things.
const ROLL20_NAMES = {
  hu: /KM jegyzet\w*/g,
  it: /^Segnalini$/g,
  pl: /Notat\w* MG/g,
  'pt-BR': /^Marcadores$/g,
  'pt-PT': /^Marcadores$/g,
  tr: /GM Not\w*/g,
};

test('every locale uses the shared glossary words for token, Command Deck, handout and GM', async () => {
  assert.deepEqual(Object.keys(OTHER_WORDS).sort(), [...CODES].sort());
  const found = {};
  for (const [code, other] of Object.entries(OTHER_WORDS)) {
    const list = Object.entries(texts(await load(code)))
      .filter(([, text]) =>
        other.test(
          text.replaceAll(/TokenMod|<token,token>/g, '').replace(ROLL20_NAMES[code] || /^\b$/, '')
        )
      )
      .map(([key, text]) => `${key}: ${text.slice(0, 120)}`);
    if (list.length) {
      found[code] = list;
    }
  }
  assert.deepEqual(found, {});
});

test('Hebrew has no vowel points', async () => {
  const text = JSON.stringify(await load('he'));
  assert.doesNotMatch(text, /[֑-ׇ]/u);
});
