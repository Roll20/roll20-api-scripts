// Tests of the translations: every locale has every text English has, with the
// same placeholders and typed words, and none is left in English unless it is
// meant to be.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALE_DEFINITIONS, TRANSLATIONS } from '../src/locales/index.js';

/**
 * Texts that are rightly the same as English in some languages, by key: the
 * word is the same there ("Status" in German), players use the English term
 * ("XP"), or it is a name (Shadowrun, Mod sandbox). A text not here that matches
 * English is a translation still to do.
 */
const SAME_AS_ENGLISH = {
  'handout.systems.colId':
    'af ca cs da de el es fr he hu it ja ko nl pl pt-BR pt-PT ru sv tr uk zh-TW',
  'prompts.xp': 'af ca cs da el fi he hu ja ko nl pl pt-BR pt-PT ru sv tr uk zh-TW',
  'log.colXp': 'af ca cs da el fi he hu ja ko nl pl pt-BR pt-PT ru sv tr uk zh-TW',
  'systemNames.shadowrun5': 'af ca cs da es fi fr hu it nl pl pt-BR pt-PT sv tr',
  'systemNames.shadowrun6': 'af ca cs da es fi fr hu it nl pl pt-BR pt-PT sv tr',
  'status.sandbox': 'af ca da de es fr he it ja ko nl pt-BR pt-PT sv zh-TW',
  'buttons.menu': 'cs da fr it nl pl pt-BR pt-PT',
  'menu.bonusTag': 'af da it nl sv tr',
  'buttons.status': 'af da de nl pt-BR sv',
  'status.version': 'da de fr sv',
  'handout.versionLabel': 'da de fr sv',
  'handout.systems.colSystem': 'da de pl sv',
  'options.yesNo.no': 'ca es it',
  'handout.languages.colCode': 'de fr nl',
  'menu.absentTag': 'ca fr',
  'menu.groupGeneral': 'ca es',
  'buttons.absent': 'ca fr',
  'buttons.present': 'ca',
  'menu.session': 'da',
  'log.sessionHeading': 'da',
  'deck.session': 'da',
  'buttons.help': 'nl',
  'deck.title': 'de nl',
  'systemNames.swade': 'nl',
  'handout.systems.colSheets': 'nl',
  'handout.settings.colName': 'de',
  'titles.bonus': 'tr',
  'awardKinds.bonus': 'tr',
};

/**
 * The words in a text that must not change: {placeholders}, --options and
 * typed commands.
 *
 * @param {string} text Text.
 * @returns {string} The words, sorted.
 */
const fixedWords = (text) =>
  [...text.matchAll(/\{\w+\}|--[a-z]+|![a-z]+/g)]
    .map((m) => m[0])
    .sort()
    .join(' ');

/**
 * Lists what is wrong with a translation compared with English: missing or
 * extra keys, arrays of another length, empty texts and changed fixed words.
 *
 * @param {*} english English value.
 * @param {*} own Translated value.
 * @param {string} [where] Key path.
 * @param {string[]} [problems] Problems found so far.
 * @returns {string[]} Problems.
 */
function localeProblems(english, own, where = '', problems = []) {
  if (typeof english === 'string') {
    if (typeof own !== 'string' || own.trim() === '') {
      problems.push(`${where}: missing`);
    } else if (fixedWords(english) !== fixedWords(own)) {
      problems.push(`${where}: ${fixedWords(english)} became ${fixedWords(own)}`);
    }
  } else if (Array.isArray(english)) {
    if (!Array.isArray(own) || own.length !== english.length) {
      problems.push(`${where}: needs a list of ${english.length}`);
    } else {
      english.forEach((v, i) => localeProblems(v, own[i], `${where}[${i}]`, problems));
    }
  } else if (!own || typeof own !== 'object' || Array.isArray(own)) {
    problems.push(`${where}: missing`);
  } else {
    const join = (key) => (where ? `${where}.${key}` : key);
    for (const key of Object.keys(english)) {
      localeProblems(english[key], own[key], join(key), problems);
    }
    for (const key of Object.keys(own).filter((k) => !(k in english))) {
      problems.push(`${join(key)}: not in English`);
    }
  }
  return problems;
}

/**
 * The other words for token, Command Deck, handout and GM. Every Mod uses one
 * word per language for these four (the shared glossary in the
 * mod-standardisation folder), so finding one of these means a text still uses
 * a word the glossary did not choose. Portuguese 'marcador' and Chinese 標記
 * are left out: in this Mod they name Roll20's status markers (the defeated
 * marker), and 標記 is also the verb "mark".
 */
const OTHER_WORDS = {
  af: /[Ss]peelstuk|[Tt]ekenstuk|Opdragdek|Command Deck|\b[Hh]andout|[Ss]pelleier|\bSL\b/,
  ca: /testimoni|Command Deck|\bGM\b|màster|\bfitx(a|es) de personatge\b/i,
  cs: /materiál|Command Deck|\btoken|\bGM\b|vypravěč/i,
  da: /\b[Bb]rik|Command Deck|[Uu]ddeling|[Ss]pilleder|\bSL\b/,
  de: /Spielstein|Spielfigur|Spielleit|Befehlsdeck|Handzettel|\bGM\b/,
  el: /\btoken|Command Deck|handout|αφηγητ/i,
  es: /Command Deck|\bGM\b|\bmáster\b|folleto|\bficha de personaje/i,
  fi: /nappul|Komentotaulu|\bhandout|\bPJ\b|\bGM\b/i,
  fr: /\bpions?\b|Command Deck|aides? de jeu|\bGM\b|\bMD\b/,
  he: /\bGM\b|חפיסת|טוקן|האנדאוט/,
  hu: /jegyzet|Command Deck|zseton|bábu|\bGM\b/i,
  it: /pedin|segnalin|Command Deck|\bmaster\b|\bDM\b/i,
  ja: /コマンド・デッキ|駒|\bDM\b/,
  ko: /명령덱|커맨드 덱|유인물|\bDM\b/,
  nl: /\b[Pp]ion|Opdrachtdek|[Ss]pelleider|\bSL\b/,
  pl: /notat|\btoken|Command Deck|\bGM\b|\bMP\b|pionek/i,
  'pt-BR': /Command Deck|\bGM\b|apostila/i,
  'pt-PT': /Command Deck|\bGM\b|apostila/i,
  ru: /(?<!раздаточн[а-я]{1,3} )материал|фишк|Command Deck|\bGM\b|ведущ/i,
  sv: /\bGM\b|spelledar|\bpjäs|Command Deck/i,
  tr: /jeton|\bnot(lar|u|ta|unda|unu|ları)?\b|Komut Destesi|\bOY\b/i,
  uk: /(?<!роздатков[а-яіїє]{1,3} )матеріал|фішк|Command Deck|\bGM\b|ведуч/i,
  'zh-TW': /指令卡組|主持人/,
};

/**
 * Removes what must stay as it is before the glossary check: the TokenMod name,
 * the typed option word "gm", and the English names of the Mod's own handouts,
 * which the code looks up.
 *
 * @param {string} text Translated text.
 * @returns {string} The text without them.
 */
const withoutNames = (text) => text.replaceAll(/TokenMod|\bgm\b|Help\W+(?:a\s)?Command Deck/g, '');

/**
 * Lists the texts of a locale by key path.
 *
 * @param {*} value Locale or part of one.
 * @param {string} [path] Key path so far.
 * @param {Record<string, string>} [out] Texts found so far.
 * @returns {Record<string, string>} Texts by key path.
 */
function texts(value, path = '', out = {}) {
  if (typeof value === 'string') {
    out[path] = value;
  } else {
    for (const [key, v] of Object.entries(value)) {
      texts(v, path ? `${path}.${key}` : key, out);
    }
  }
  return out;
}

const english = TRANSLATIONS['en-US'];
const englishTexts = texts(english);
const others = LOCALE_DEFINITIONS.filter((d) => d.code !== 'en-US');

test('the checks find what they look for', () => {
  const broken = structuredClone(english);
  broken.titles.help = 'Hilfe';
  broken.menu.party = 'Gruppe';
  delete broken.buttons.menu;
  broken.extra = 'x';
  broken.handout.quickStart.steps.pop();
  broken.errors.helpHint = 'Tippe !lazy help';
  assert.deepEqual(localeProblems(english, broken), [
    'menu.party: {source} became ',
    'buttons.menu: missing',
    'errors.helpHint: {command} became !lazy',
    'handout.quickStart.steps: needs a list of 6',
    'extra: not in English',
  ]);
});

for (const { code } of others) {
  test(`${code} has every text, with English's placeholders and commands`, () => {
    assert.deepEqual(localeProblems(english, TRANSLATIONS[code]), []);
  });

  test(`${code} leaves no text in English by mistake`, () => {
    const own = texts(TRANSLATIONS[code]);
    const left = Object.entries(englishTexts)
      .filter(([key, text]) => own[key] === text && /[A-Za-z]{2}/.test(text))
      .map(([key]) => key)
      .filter((key) => !(SAME_AS_ENGLISH[key] ?? '').split(' ').includes(code));
    assert.deepEqual(left, []);
  });
}

for (const [code, other] of Object.entries(OTHER_WORDS)) {
  test(`${code} uses the shared glossary's words for token, Command Deck, handout and GM`, () => {
    const found = Object.entries(texts(TRANSLATIONS[code]))
      .filter(([, text]) => other.test(withoutNames(text)))
      .map(([key, text]) => `${key}: ${text}`);
    assert.deepEqual(found, []);
  });
}

test('the glossary check finds the other words and passes the names it must keep', () => {
  assert.ok(OTHER_WORDS.de.test(withoutNames('Wähle zuerst Spielfiguren aus.')));
  assert.ok(OTHER_WORDS.fr.test(withoutNames('Demander au GM')));
  assert.ok(!OTHER_WORDS.fr.test(withoutNames('Les documents Help, Command Deck et Session Log.')));
  assert.ok(!OTHER_WORDS.es.test(withoutNames('public, whisper, gm u off, o TokenMod')));
});

test('the glossary check covers every language', () => {
  assert.deepEqual(Object.keys(OTHER_WORDS).sort(), others.map((d) => d.code).sort());
});

test('the list of texts rightly the same as English names only real texts and languages', () => {
  const codes = new Set(others.map((d) => d.code));
  for (const [key, list] of Object.entries(SAME_AS_ENGLISH)) {
    assert.ok(key in englishTexts, key);
    for (const code of list.split(' ')) {
      assert.ok(codes.has(code), `${key}: ${code}`);
      assert.equal(texts(TRANSLATIONS[code])[key], englishTexts[key], `${key} in ${code}`);
    }
  }
});
