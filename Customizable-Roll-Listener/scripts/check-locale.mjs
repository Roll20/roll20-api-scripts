// Checks translations against en-US: the same keys, the same array lengths, the
// same {placeholders}, ${placeholders}, --options, !commands, ## and &&, and no characters that break Roll20 queries
// in prompts.*. Usage: node scripts/check-locale.mjs [code ...] (all when none).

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
const tokens = (s) =>
  [...String(s).matchAll(/\{\w+\}|\$\{[\w:]+\}|--[a-z][a-z-]*|![a-z]\w*|\*\*|##|&&/g)]
    .map((m) => m[0])
    .sort((a, b) => a.localeCompare(b));

/**
 * Checks one translated string against its English original.
 *
 * @param {string} a English text.
 * @param {*} b Translated value.
 * @param {string} where Key path.
 * @param {string[]} problems Problems found so far (added to).
 * @returns {void}
 */
function checkString(a, b, where, problems) {
  if (typeof b !== 'string' || b.trim() === '') {
    problems.push(`${where}: missing`);
    return;
  }
  const want = tokens(a).join(' ');
  const got = tokens(b).join(' ');
  if (want !== got) {
    problems.push(`${where}: placeholders ${want} became ${got}`);
  }
  if (where.startsWith('prompts.') && /[|,{}]/.test(b)) {
    problems.push(`${where}: has | , { or } which break Roll20 queries`);
  }
}

/**
 * Checks a translated array against its English original.
 *
 * @param {Array} a English array.
 * @param {*} b Translated value.
 * @param {string} where Key path.
 * @param {string[]} problems Problems found so far (added to).
 * @returns {void}
 */
function checkArray(a, b, where, problems) {
  if (!Array.isArray(b) || b.length !== a.length) {
    problems.push(`${where}: needs an array of ${a.length}`);
    return;
  }
  a.forEach((v, i) => walk(v, b[i], `${where}[${i}]`, problems));
}

/**
 * Checks a translated object against its English original: every key, and
 * no keys English does not have.
 *
 * @param {object} a English object.
 * @param {*} b Translated value.
 * @param {string} where Key path.
 * @param {string[]} problems Problems found so far (added to).
 * @returns {void}
 */
function checkObject(a, b, where, problems) {
  if (!b || typeof b !== 'object') {
    problems.push(`${where}: missing`);
    return;
  }
  const join = (k) => (where ? where + '.' + k : k);
  for (const k of Object.keys(a)) {
    walk(a[k], b[k], join(k), problems);
  }
  for (const k of Object.keys(b).filter((key) => !(key in a))) {
    problems.push(`${join(k)}: not in en-US`);
  }
}

/**
 * Checks a translated value of any kind against its English original.
 *
 * @param {*} a English value.
 * @param {*} b Translated value.
 * @param {string} where Key path.
 * @param {string[]} problems Problems found so far (added to).
 * @returns {void}
 */
function walk(a, b, where, problems) {
  if (Array.isArray(a)) {
    checkArray(a, b, where, problems);
  } else if (a && typeof a === 'object') {
    checkObject(a, b, where, problems);
  } else {
    checkString(a, b, where, problems);
  }
}

/**
 * Lists what is wrong with a locale.
 *
 * @param {object} english English texts.
 * @param {object} translated Translated texts.
 * @returns {string[]} Problems, empty when the locale is complete.
 */
export function localeProblems(english, translated) {
  const problems = [];
  walk(english, translated, '', problems);
  return problems;
}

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
      problems = localeProblems(en, await load(code));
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
