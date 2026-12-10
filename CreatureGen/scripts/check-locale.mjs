// Checks translations against en-US: the same keys, the same array lengths, the
// same {placeholders} and --flags, and no characters that break Roll20 queries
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
  [...String(s).matchAll(/\{\w+\}|--[a-z-]+|!creaturegen|CGen_\w+/g)]
    .map((m) => m[0])
    .sort((x, y) => x.localeCompare(y));

const en = await load('en-US');
const codes = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs
      .readdirSync(dir)
      .map((f) => f.replace(/\.js$/, ''))
      .filter((c) => c !== 'en-US');

/**
 * Compares a translation with en-US, adding any problems to the list.
 *
 * @param {*} a The en-US value.
 * @param {*} b The translation's value.
 * @param {string} where Key path.
 * @param {string[]} problems Problems found.
 * @returns {void}
 */
function walk(a, b, where, problems) {
  if (Array.isArray(a)) {
    walkArray(a, b, where, problems);
  } else if (a && typeof a === 'object') {
    walkObject(a, b, where, problems);
  } else {
    checkText(a, b, where, problems);
  }
}

function walkArray(a, b, where, problems) {
  if (!Array.isArray(b) || b.length !== a.length) {
    problems.push(`${where}: needs an array of ${a.length}`);
    return;
  }
  a.forEach((v, i) => walk(v, b[i], `${where}[${i}]`, problems));
}

function walkObject(a, b, where, problems) {
  if (!b || typeof b !== 'object') {
    problems.push(`${where}: missing`);
    return;
  }
  const prefix = where ? where + '.' : '';
  for (const k of Object.keys(a)) {
    walk(a[k], b[k], prefix + k, problems);
  }
  for (const k of Object.keys(b)) {
    if (!(k in a)) {
      problems.push(`${prefix}${k}: not in en-US`);
    }
  }
}

function checkText(a, b, where, problems) {
  if (typeof b !== 'string' || b.trim() === '') {
    problems.push(`${where}: missing`);
    return;
  }
  if (tokens(a).join(' ') !== tokens(b).join(' ')) {
    problems.push(`${where}: placeholders ${tokens(a).join(' ')} became ${tokens(b).join(' ')}`);
  }
  if (where.startsWith('prompts.') && /[|,{}]/.test(b)) {
    problems.push(`${where}: has | , { or } which break Roll20 queries`);
  }
}

let failed = 0;
for (const code of codes) {
  const problems = [];
  let loc;
  try {
    loc = await load(code);
  } catch (err) {
    problems.push(`does not load: ${err.message}`);
  }
  if (loc) {
    walk(en, loc, '', problems);
  }
  if (problems.length) {
    failed++;
    console.log(`${code}: ${problems.length} problems`);
    problems.slice(0, 40).forEach((p) => console.log(`  ${p}`));
  } else {
    console.log(`${code}: ok`);
  }
}
process.exit(failed ? 1 : 0);
