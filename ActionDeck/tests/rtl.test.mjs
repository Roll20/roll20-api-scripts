// Hebrew reads from right to left: every chat card, warning, error and handout
// takes that direction, while commands, sums and English stay left to right.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepCodeLtr, normalizeLocale } from '../src/i18n.js';
import { attr, createDeck, deckHtml, ROWS, start } from './helpers.mjs';

const ltr = (html) =>
  `<span style="direction:ltr;unicode-bidi:embed;display:inline-block;">${html}</span>`;

// A spread of cards, lines, warnings and errors.
const COMMANDS = [
  '',
  'help',
  'settings',
  'deck Kon',
  'show Kon',
  'add Kon',
  'add Kon rows ranged-strikes',
  'add Kon checks Skills',
  'shared',
  'pack list',
  'pack load nope',
  'templates Kon',
  'template rows',
  'template reapply',
  'deck nobody',
  'set speakAs nobody',
];

/**
 * Starts a game in a language, with a deck.
 *
 * @param {string} language Locale code.
 * @returns {{api: object, deck: object, say: (command: string) => string}} Game; say gives the last reply.
 */
function game(language) {
  const api = start();
  api.command(`!actiondeck set language ${language}`);
  const deck = createDeck(api);
  const say = (command) => {
    const from = api.chat.length;
    api.command(`!actiondeck ${command}`);
    assert.ok(api.chat.length > from, `${command} answers`);
    return api.lastChat();
  };
  return { api, deck, say };
}

const help = (api) =>
  api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Help')
    .get('notes');

test('every Hebrew card, warning and error runs right to left', () => {
  const { deck, say } = game('he');
  const counter = deck.byAttr('hero_points') || deck.entries.find((e) => e.kind === 'resource');
  say(`adjust kon ${counter.id} =0`);
  const replies = COMMANDS.map(say);
  replies.push(say(`adjust kon ${counter.id} =0`), say(`adjust kon ${counter.id} +1`));
  for (const html of replies) {
    const [, box] = /^\/w [^<]*<div style="([^"]*)"/.exec(html);
    assert.match(box, /;direction:rtl;text-align:right;$/, html.slice(0, 200));
  }
});

test('a public result line runs right to left in Hebrew', () => {
  const { api, deck, say } = game('he');
  api.add('character', { _id: 'orc', name: 'Orc' });
  const target = api.add('graphic', {
    _subtype: 'token',
    represents: 'orc',
    name: 'Orc',
  });
  api.add('attribute', { _characterid: 'orc', name: 'armor_class', current: '15' });
  say('set outcomes public');
  const entry = deck.byRow(ROWS.stockShortbow);
  say(`target kon ${entry.id} on`);
  api.command(`!actiondeck use kon ${entry.id} --t ${target.id}`);
  const sent = api.chat.findLast((c) => c.text.includes('{{actiondeck='));
  assert.ok(sent, 'the card carries a tag');
  api.echo({
    type: 'general',
    playerid: 'API',
    content: sent.text.replace(/\{\{roll01=\[\[.*?\]\]\}\}/, '{{roll01=$[[0]]}}'),
    inlinerolls: [{ results: { total: 18, rolls: [{ results: [{ v: 11 }] }] } }],
  });
  assert.match(api.lastChat(), /^<div style="[^"]*;direction:rtl;text-align:right;">/);
});

test('in Hebrew, values and buttons sit opposite their labels', () => {
  const { api, say } = game('he');
  assert.match(say('help'), /<td style="text-align:left;vertical-align:middle;border:none">/);
  assert.doesNotMatch(api.lastChat(), /<td style="text-align:right/);
  assert.match(deckHtml(api), /text-align:left;white-space:nowrap/);
  assert.doesNotMatch(deckHtml(api), /text-align:right;white-space/);
  const headings = [...help(api).matchAll(/<th style="[^"]*text-align:(\w+)/g)];
  assert.ok(headings.length > 0);
  headings.forEach(([, side]) => assert.equal(side, 'right'));
});

test('in Hebrew, commands and sums stay left to right, and links are left alone', () => {
  const { api, deck, say } = game('he');
  assert.ok(say('template nope').includes(ltr('!actiondeck help')));
  assert.ok(say('template reapply').includes(ltr('--master')));
  const counter = deck.byAttr('hero_points') || deck.entries.find((e) => e.kind === 'resource');
  attr(api, counter.attr).attrs.max = 3;
  say(`adjust kon ${counter.id} =1`);
  // The counter's name is in Hebrew now; the sum stays left to right.
  assert.ok(api.lastChat().includes(`נקודות גבורה: ${ltr('1 / 3')}`), api.lastChat());
  assert.ok(deckHtml(api).includes(ltr('1 / 3')));
  assert.ok(help(api).includes(ltr('%%pick:section|field%%')));
  // The flag of a language button stays before its code
  assert.match(help(api), /<a href="!actiondeck set language fr"[^>]*direction:ltr;"><img/);
  for (const html of [say(''), say('deck Kon'), deckHtml(api), help(api)]) {
    assert.match(html, /href="!actiondeck /);
    assert.doesNotMatch(html, /="[^"]*<span/);
  }
});

test('what Hebrew would turn round is kept whole, and the rest is left alone', () => {
  const he = (text) => keepCodeLtr(text, 'he');
  const cases = [
    ['הקלידו !actiondeck pack list (שה״ם).', '!actiondeck pack list'],
    [
      'כתבו !actiondeck template master --master &lt;master&gt;. אחר כך',
      '!actiondeck template master --master &lt;master&gt;',
    ],
    ['בתוך %%calc:@{weapon_ability}+@{bonus}%%. כאן', '%%calc:@{weapon_ability}+@{bonus}%%'],
    ['בשם ActionDeck Pack - &lt;id&gt; ועליו', 'ActionDeck Pack - &lt;id&gt;'],
    ['השתמשו ב-+1 כאן', '+1'],
    ['נשארו 1 / 3 חיצים', '1 / 3'],
  ];
  for (const [text, code] of cases) {
    assert.equal(
      he(text),
      text.replace(code, () => ltr(code))
    );
  }
  for (const text of [
    'ל-Mod של Roll20',
    'לוח: Kon (Elite)',
    'דמות&#124;מדור',
    'הסימן &gt;.',
    'Shortbow',
    ' — ',
  ]) {
    assert.equal(he(text), text);
  }
  // Text with no Hebrew in it is kept whole, after what joins it to its neighbour
  assert.equal(he('<b>שדה</b>: level+2'), `<b>שדה</b>: ${ltr('level+2')}`);
  assert.equal(he('<a href="!x +1">Arrows (40)</a>'), `<a href="!x +1">${ltr('Arrows (40)')}</a>`);
});

test('other languages get no direction at all', () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const { api, say } = game(language);
    COMMANDS.forEach(say);
    for (const html of [api.allChat(), deckHtml(api), help(api)]) {
      assert.doesNotMatch(html, /direction:|unicode-bidi/, language);
    }
  }
  assert.equal(keepCodeLtr('<b>!x +1</b>', 'fr'), '<b>!x +1</b>');
});

test('a language that does not exist is refused', () => {
  for (const name of ['constructor', 'toString', '__proto__', 'klingon', '']) {
    assert.equal(normalizeLocale(name), '', name);
  }
  assert.equal(normalizeLocale('EN'), 'en-US');
  assert.equal(normalizeLocale('zh'), 'zh-TW');
  const { api, say } = game('fr');
  say('set language constructor');
  assert.equal(api.deckState().settings.language, 'fr');
});
