// Tests for the built-in packs' words in other languages: shown in the
// player's language, while saved decks, macros and a GM's own words keep
// what they were.

import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { packWord } from '../src/i18n.js';
import generic from '../src/packs/generic.js';
import pf2e from '../src/packs/pf2e-roll20.js';
import { ROWS, createDeck, deckHtml, start } from './helpers.mjs';

const LOCALES = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'src',
  'locales',
  'locale'
);
const load = async (code) =>
  (await import(pathToFileURL(path.join(LOCALES, `${code}.js`)).href)).default;

/** Every English word the built-in packs show. */
function packTexts() {
  const words = new Set([generic.name, 'Checks', 'Resources', 'Items', 'Roll']);
  for (const section of Object.values(pf2e.sections)) {
    words.add(section.label).add(section.group);
    section.buttons.forEach((b) => words.add(b.label));
  }
  for (const check of Object.values(pf2e.checks)) {
    words.add(check.label).add(check.group);
  }
  Object.values(pf2e.resources).forEach((r) => words.add(r.label));
  Object.values(pf2e.recipes).forEach((r) => words.add(r.label));
  pf2e.outcome.labels.forEach((l) => words.add(l));
  return [...words].filter((w) => /[A-Za-z]/.test(w || ''));
}

test('every word of the built-in packs has a translation key', async () => {
  const en = (await load('en-US')).packWords;
  const shown = new Set(Object.values(en));
  for (const text of packTexts()) {
    assert.ok(shown.has(text), `en-US packWords lacks ${text}`);
    assert.equal(packWord(text, 'en-US'), text);
  }
});

test('a word the locales do not know is shown as it is', () => {
  for (const text of ['Trusty Bow', '#2', '', 'toString', 'constructor', "Dancer's Spear"]) {
    assert.equal(packWord(text, 'de'), text);
  }
});

test('a deck, its cards and pack errors use the language, and saved words stay English', async () => {
  const de = (await load('de')).packWords;
  const api = start();
  const deck = createDeck(api);
  api.command('!actiondeck set language de');
  api.advance(3000);
  const html = deckHtml(api);
  for (const word of [de.strikes, de.strike, de.dmg, de.resources, de.heroPoints]) {
    assert.ok(html.includes(word), `the deck shows ${word}`);
  }
  assert.equal(html.includes('>Strike<'), false);
  // The deck keeps the English it was saved with.
  const bow = deck.byRow(ROWS.stockShortbow);
  assert.equal(bow.group, 'Strikes');
  // A macro is named as before, whatever the language.
  api.command(`!actiondeck macro kon ${bow.id}:dmg macro`);
  assert.match(api.ofType('macro')[0].get('name'), /-Dmg$/);
  // A GM's own name is left alone.
  api.command(`!actiondeck rename kon ${bow.id} --label Trusty Bow`);
  api.command(`!actiondeck entry kon ${bow.id}`);
  assert.match(api.lastChat(), /Trusty Bow/);
  assert.ok(api.lastChat().includes(de.strikes), 'the group in the entry card');
  api.command('!actiondeck pack load nope');
  assert.ok(api.lastChat().includes(de.noHandout), api.lastChat());
});
