// Checks translations against en-US: the same keys, the same array lengths, the
// same {placeholders} and --flags, and no characters that break Roll20 queries
// in queries.*, and no text left in English. Usage: node scripts/check-locale.mjs [code ...] (all when none).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'src',
  'locales',
  'locale'
);
const load = async (code) =>
  (await import(pathToFileURL(path.join(dir, `${code}.js`)).href)).default;
// Words every language keeps in English: names, typed commands and units.
const KEPT_WORDS = [
  /\{\w+\}/g,
  /--[a-z-]+/g,
  /![a-z]+/g,
  /\b(?:Roll20|Jumpgate|Legacy|GitHub|API|Mod|GM|IDs?|px)\b/g,
  /\bResizer(?:\.\w+)?/g,
  /\boptions\.\w+/g,
  /\b(?:size|zoom|set|scale|calibrate|language|clear)\b/g,
];

/**
 * Tells whether a text has English words of its own, beyond the kept words.
 *
 * @param {string} text en-US text.
 * @returns {boolean} True when a translation should differ from it.
 */
export const hasEnglish = (text) =>
  /[a-z]{2,}/i.test(KEPT_WORDS.reduce((rest, word) => rest.replaceAll(word, ''), String(text)));

const tokens = (s) =>
  [...String(s).matchAll(/\{\w+\}|--[a-z-]+|!resizer/g)].map((m) => m[0]).sort();

/**
 * Joins a key path and a key.
 *
 * @param {string} where Path so far.
 * @param {string} key Next key.
 * @returns {string} Joined path.
 */
const join = (where, key) => (where ? where + '.' + key : key);

/**
 * Checks one translated string against its en-US text.
 *
 * @param {string} a en-US text.
 * @param {*} b Translated value.
 * @param {string} where Key path.
 * @param {string[]} problems Problems found so far.
 * @returns {void}
 */
function checkString(a, b, where, problems) {
  if (typeof b !== 'string' || b.trim() === '') {
    problems.push(`${where}: missing`);
    return;
  }
  if (b === a && hasEnglish(a) && !problems.same.includes(where)) {
    problems.push(`${where}: still in English`);
  }
  const want = tokens(a).join(' ');
  const got = tokens(b).join(' ');
  if (want !== got) {
    problems.push(`${where}: placeholders ${want} became ${got}`);
  }
  if (where.startsWith('queries.') && /[|,{}]/.test(b)) {
    problems.push(`${where}: has | , { or } which break Roll20 queries`);
  }
}

/**
 * Compares a translation with en-US, recursively.
 *
 * @param {*} a en-US value.
 * @param {*} b Translated value.
 * @param {string} where Key path.
 * @param {string[]} problems Problems found so far.
 * @returns {void}
 */
function walk(a, b, where, problems) {
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || b.length !== a.length) {
      problems.push(`${where}: needs an array of ${a.length}`);
      return;
    }
    a.forEach((v, i) => walk(v, b[i], `${where}[${i}]`, problems));
    return;
  }
  if (!a || typeof a !== 'object') {
    checkString(a, b, where, problems);
    return;
  }
  if (!b || typeof b !== 'object') {
    problems.push(`${where}: missing`);
    return;
  }
  for (const k of Object.keys(a)) {
    walk(a[k], b[k], join(where, k), problems);
  }
  for (const k of Object.keys(b)) {
    if (!(k in a)) {
      problems.push(`${join(where, k)}: not in en-US`);
    }
  }
}

/**
 * Lists what is wrong with a locale.
 *
 * @param {object} english English texts.
 * @param {object} translated Translated texts.
 * @param {string[]} [same] Keys whose text is rightly the same as in English.
 * @returns {string[]} Problems, empty when the locale is complete.
 */
export function localeProblems(english, translated, same = []) {
  const problems = [];
  // Kept off the list, so it is not copied when the problems are
  Object.defineProperty(problems, 'same', { value: same });
  walk(english, translated, '', problems);
  return [...problems];
}

// Texts that are rightly the same as in English in a language, by key.
export const SAME_AS_ENGLISH = {
  de: [
    'buttons.zoomIn',
    'buttons.zoomOut',
    'handout.languages.colCode',
    'handout.versionLabel',
    'kinds.text',
    'names.deck',
  ],
  fr: [
    'buttons.menu',
    'buttons.zoomIn',
    'buttons.zoomOut',
    'deck.menuTitle',
    'deck.pageTitle',
    'handout.languages.colCode',
    'handout.versionLabel',
    'menu.page',
    'names.deck',
    'queries.unitPx',
  ],
  es: ['buttons.zoomIn', 'buttons.zoomOut', 'names.deck'],
  it: ['buttons.menu', 'buttons.zoomIn', 'buttons.zoomOut', 'deck.menuTitle', 'names.deck'],
  'pt-BR': [
    'buttons.menu',
    'buttons.zoomIn',
    'buttons.zoomOut',
    'deck.menuTitle',
    'names.deck',
    'queries.tokens',
    'queries.unitPx',
  ],
  'pt-PT': [
    'buttons.menu',
    'buttons.zoomIn',
    'buttons.zoomOut',
    'deck.menuTitle',
    'names.deck',
    'queries.tokens',
  ],
  ca: ['buttons.zoomIn', 'buttons.zoomOut', 'kinds.text', 'names.deck'],
  nl: [
    'buttons.menu',
    'buttons.zoomIn',
    'buttons.zoomOut',
    'deck.menuTitle',
    'handout.languages.colCode',
    'names.deck',
    'queries.tokens',
    'queries.unitPx',
  ],
  sv: ['handout.versionLabel', 'kinds.text', 'queries.tokens'],
  da: [
    'buttons.menu',
    'buttons.zoomIn',
    'buttons.zoomOut',
    'deck.menuTitle',
    'handout.versionLabel',
    'queries.tokens',
    'queries.unitPx',
  ],
  af: ['queries.tokens', 'sizes.medium'],
  pl: ['buttons.menu', 'deck.menuTitle'],
  cs: ['buttons.menu', 'deck.menuTitle', 'kinds.text'],
};

/**
 * Checks locales and prints the result of each.
 *
 * @param {string[]} codes Locale codes; every locale when empty.
 * @returns {Promise<number>} How many have problems.
 */
async function checkLocales(codes) {
  const en = await load('en-US');
  const all = fs
    .readdirSync(dir)
    .map((f) => f.replace(/\.js$/, ''))
    .filter((c) => c !== 'en-US');
  let failed = 0;
  for (const code of codes.length ? codes : all) {
    let problems;
    try {
      problems = localeProblems(en, await load(code), SAME_AS_ENGLISH[code]);
    } catch (err) {
      problems = [`does not load: ${err.message}`];
    }
    if (problems.length) {
      failed++;
      console.log(`${code}: ${problems.length} problems`);
      problems.slice(0, 40).forEach((p) => console.log(`  ${p}`));
    } else {
      console.log(`${code}: ok`);
    }
  }
  return failed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit((await checkLocales(process.argv.slice(2))) ? 1 : 0);
}
