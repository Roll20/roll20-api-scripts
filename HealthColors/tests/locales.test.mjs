// Tests of the translations themselves: every language has every text, with the same
// placeholders as English, and no text is left in English unless it is a name or
// something typed.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'locales', 'locale');
const load = async (code) => (await import(pathToFileURL(path.join(DIR, `${code}.js`)).href)).default;
const CODES = fs
  .readdirSync(DIR)
  .map((f) => f.slice(0, -3))
  .filter((c) => c !== 'en-US');

// Words that stay in English in every language: names, Roll20's own words and what the
// GM types (commands, setting names, shapes, palettes, sheet values).
const KEPT = new Set(
  [
    'Roll20 Jumpgate Legacy Beacon Mod Script Sandbox Scripts Game Settings One-Click API',
    'HealthColors DeathTracker SmartAoE TokenMod ChatSetAttr AlterBars Surok DXWarlock MidNiteShadow',
    'Maximum Token Bubbles Bars Aura Auto Border Keep Circle Square Hex None default colorblind',
    'USECOLOR USEBLOOD USEHEAL YES NO DEFAULT OFF FX HP PC NPC GM Id ID',
  ]
    .join(' ')
    .split(' '),
);

// Texts that are spelt the same as in English in that language (checked by hand).
const SAME = {
  af: ['Tint', 'Menu', 'Radius'],
  ca: ['No', 'Tint', 'General', 'Mode'],
  da: ['Menu', 'Tag', 'Version', 'Radius'],
  de: ['Palette', 'Marker', 'Tag', 'Version', 'Radius', 'Code'],
  es: ['No', 'General'],
  fr: ['Menu', 'Stable', 'Palette', 'Tag', 'Version', 'Mode', 'Code'],
  hu: ['Sheet-item API (getSheetItem)'],
  it: ['No', 'Menu', 'Tag'],
  nl: ['Tint', 'Menu', 'Help', 'Types: {list}', 'Tag', 'Code'],
  pl: ['Menu', 'Tag'],
  'pt-BR': ['Menu', 'Tag', 'Use **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.'],
  'pt-PT': ['Menu', 'Use **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.'],
  sv: ['Version'],
};

/**
 * Lists every text of a locale by its key path.
 *
 * @param {*} value Part of a locale.
 * @param {string} [at] Key path so far.
 * @returns {Array<[string, string]>} Key paths and texts.
 */
function texts(value, at = '') {
  if (typeof value === 'string') return [[at, value]];
  return Object.entries(value ?? {}).flatMap(([key, v]) => texts(v, at ? `${at}.${key}` : key));
}

/**
 * Says whether an English text has words to translate once names, typed commands,
 * placeholders and values are left out.
 *
 * @param {string} text English text.
 * @returns {boolean} True when some of it should be translated.
 */
function hasWordsToTranslate(text) {
  const rest = text
    .replaceAll(/![a-z][\w-]*(?: [\w<>[\]|.-]+)*/gi, ' ')
    .replaceAll(/\{\w+\}|<[^>]*>|--?[\w-]+|#?[0-9A-F]{6}\b|[\w-]+\.[\w-]+|\bv\d[\d.]*/g, ' ');
  return (rest.match(/\p{L}{2,}/gu) || []).some((word) => !KEPT.has(word));
}

const ENGLISH = texts(await load('en-US'));

// One word per language for token, handout and GM, the same in every Mod
// (mod-standardisation/shared-glossary.md). Each is matched in any inflected form.
const ab = (word) => `(?<![A-Za-z])(?:${word})(?![A-Za-z])`;
const GLOSSARY = {
  af: ['token', 'uitdeelstuk', ab('GM')],
  ca: ['fitx', 'document', ab('DJ')],
  cs: ['žeton', 'podklad', ab('PJ')],
  da: ['token', 'handout', ab('GM')],
  de: ['token', 'handout', ab('SL')],
  el: ['πι[όο]ν', 'φυλλ[άα]δ', ab('GM')],
  es: ['ficha', 'documento', ab('DJ')],
  fi: ['token', 'moniste', 'pelinjohta'],
  fr: ['jeton', 'document', ab('MJ')],
  he: ['אסימו', 'דף ה?מידע', 'מנח'],
  hu: ['token', 'segédanyag', ab('KM')],
  it: ['token', 'dispens', ab('GM')],
  ja: ['トークン', 'ハンドアウト', ab('GM')],
  ko: ['토큰', '핸드아웃', ab('GM')],
  nl: ['token', 'handout', ab('GM')],
  pl: ['żeton', 'materia', ab('MG')],
  'pt-BR': ['token', 'folheto', 'mestre'],
  'pt-PT': ['token', 'folheto', 'mestre'],
  ru: ['токен', 'раздаточн', 'мастер'],
  sv: ['token', 'handout', ab('SL')],
  tr: ['token', 'belge', ab('GM')],
  uk: ['токен', 'роздатков', 'майст'],
  'zh-TW': ['指示物', '講義', ab('GM')],
};
// The other words a language has used for these terms, which it must no longer use.
const AVOID = {
  ca: ab('DM'),
  es: ab('DM'),
  fi: 'pelimerk',
  fr: ab('pions?'),
  he: 'דף העזרה',
  hu: 'segédlet|mesélő',
  pl: 'notatk',
  'pt-BR': ab('MJ'),
  'pt-PT': ab('MJ'),
  ru: 'ведущ',
  uk: 'ведуч',
  'zh-TW': '棋子',
};
const TERMS = [
  ['token', /\btokens?\b/i, ab('token')],
  ['handout', /\bhandouts?\b/i, ab('handouts?')],
  ['GM', /\bGMs?\b/, ab('GMs?')],
];

/**
 * Leaves out typed commands, code and Roll20's own setting names, which stay in English.
 *
 * @param {string} text A text.
 * @returns {string} The words a translator chose.
 */
function ownWords(text) {
  return text
    .replaceAll(/![a-z][\w-]*(?: [\w<>[\]|.-]+)*/gi, ' ')
    .replaceAll('Maximum Token Bubbles/Bars', ' ')
    .replaceAll(/[\w.]+\([^)]*\)/g, ' ');
}

/**
 * Lists the texts of a locale that do not use the glossary's word for a term.
 *
 * @param {string} code Locale code.
 * @param {Map<string, string>} own The locale's texts by key path.
 * @returns {string[]} Problems found.
 */
function glossaryProblems(code, own) {
  const problems = [];
  TERMS.forEach(([term, inEnglish, englishWord], i) => {
    const use = new RegExp(GLOSSARY[code][i], 'iu');
    const english = new RegExp(englishWord, 'i');
    for (const [key, text] of ENGLISH) {
      const mine = ownWords(own.get(key) ?? '');
      if (inEnglish.test(ownWords(text)) && !use.test(mine))
        problems.push(`${key}: no ${GLOSSARY[code][i]} for ${term}`);
      if (!use.test('handout token GM') && english.test(mine)) problems.push(`${key}: English ${term} in ${mine}`);
    }
  });
  if (AVOID[code])
    for (const [key, text] of own)
      if (new RegExp(AVOID[code], 'iu').test(ownWords(text))) problems.push(`${key}: other word ${AVOID[code]}`);
  return problems;
}

for (const code of CODES) {
  test(`${code}: every text is there and translated, with English's placeholders`, async () => {
    const own = new Map(texts(await load(code)));
    const problems = [];
    for (const [key, english] of ENGLISH) {
      const text = own.get(key);
      if (typeof text !== 'string' || !text.trim()) {
        problems.push(`${key}: missing`);
        continue;
      }
      const marks = (s) => (s.match(/\{\w+\}/g) || []).sort().join(' ');
      if (marks(text) !== marks(english)) problems.push(`${key}: placeholders ${marks(english)} became ${marks(text)}`);
      if (text === english && hasWordsToTranslate(english) && !SAME[code]?.includes(text))
        problems.push(`${key}: still English: ${english}`);
    }
    assert.deepEqual(problems, []);
  });

  test(`${code}: uses the shared glossary's words for token, handout and GM`, async () => {
    assert.deepEqual(glossaryProblems(code, new Map(texts(await load(code)))), []);
  });
}

test('the untranslated-English check sees English and lets names and commands pass', () => {
  assert.equal(hasWordsToTranslate('Refresh All'), true);
  assert.equal(hasWordsToTranslate('Aura 1'), false);
  assert.equal(hasWordsToTranslate('!aura deathsaves attrs [filter]'), false);
  assert.equal(hasWordsToTranslate('{count} HP'), false);
  assert.equal(hasWordsToTranslate('Game Settings → Maximum Token Bubbles/Bars'), false);
  assert.equal(hasWordsToTranslate('Shape'), true);
});
