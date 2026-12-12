// Tests of the translations: no text is left in English unless it is meant to
// be. Missing keys and changed placeholders are checked in handouts.test.mjs.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCALE_DIR = path.join(__dirname, '..', 'src', 'locales', 'locale');
const LOCALES = fs
  .readdirSync(LOCALE_DIR)
  .map((f) => f.replace(/\.js$/, ''))
  .filter((code) => code !== 'en-US');

/**
 * Texts that stay English in every language: names of the Mod, of sheets, of
 * attributes and of Roll20 things, and typed commands.
 */
const ALWAYS_ENGLISH = new Set(['handout.sheets.colSheet2014', 'handout.sheets.colSheet2024']);

/**
 * Texts that are rightly the same as English in some languages, by key: the
 * word is the same there ("Inspiration" in German), or players use the English
 * term. A text not here that matches English is a translation still to do.
 */
const SAME_AS_ENGLISH = {
  // The handout's English name, kept where the reader looks it up by name
  'deck.subtitle': 'af ca cs da de el fi fr he hu it nl pl sv tr',
  'buttons.menu': 'da fr it nl pl pt-BR pt-PT',
  'buttons.status': 'af da de nl pt-BR sv',
  'pools.max': 'cs de fr hu nl sv',
  'terms.classic': 'da de fr sv',
  'values.wording.2014': 'da de fr sv',
  'status.version': 'da de fr sv',
  'handout.versionLabel': 'da de fr sv',
  'handout.languages.colCode': 'de fr nl',
  'buttons.boost': 'da nl',
  'buttons.pools': 'de nl',
  'status.pools': 'de nl',
  'errors.unknownPoolHint': 'de nl',
  'pools.marker': 'de nl',
  'settings.marker.label': 'de nl',
  'status.marker': 'de nl',
  'pools.name': 'de',
  'handout.settings.colName': 'de',
  'prompts.points': 'fr',
  'buttons.help': 'nl',
};

/**
 * Lists the texts of a locale by key path.
 *
 * @param {*} value Locale or part of one.
 * @param {string} [prefix] Key path so far.
 * @param {Record<string, string>} [out] Texts found so far.
 * @returns {Record<string, string>} Texts by key path.
 */
function texts(value, prefix = '', out = {}) {
  if (typeof value === 'string') {
    out[prefix] = value;
  } else {
    for (const [key, v] of Object.entries(value)) {
      texts(v, prefix ? `${prefix}.${key}` : key, out);
    }
  }
  return out;
}

/**
 * Loads a locale file's texts.
 *
 * @param {string} code Locale code.
 * @returns {Promise<Record<string, string>>} Texts by key path.
 */
async function load(code) {
  const file = pathToFileURL(path.join(LOCALE_DIR, `${code}.js`)).href;
  return texts((await import(file)).default);
}

const english = await load('en-US');

for (const code of LOCALES) {
  test(`${code} leaves no text in English by mistake`, async () => {
    const own = await load(code);
    const left = Object.entries(english)
      .filter(([key, text]) => own[key] === text && /[A-Za-z]{2}/.test(text))
      .map(([key]) => key)
      .filter((key) => !ALWAYS_ENGLISH.has(key))
      .filter((key) => !(SAME_AS_ENGLISH[key] ?? '').split(' ').includes(code));
    assert.deepEqual(left, []);
  });
}

test('the list of texts rightly the same as English names only real texts and languages', async () => {
  for (const key of ALWAYS_ENGLISH) {
    assert.ok(key in english, key);
  }
  for (const [key, list] of Object.entries(SAME_AS_ENGLISH)) {
    assert.ok(key in english, key);
    for (const code of list.split(' ')) {
      assert.ok(LOCALES.includes(code), `${key}: ${code}`);
      assert.equal((await load(code))[key], english[key], `${key} is translated in ${code}`);
    }
  }
});
