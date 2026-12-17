// Hebrew reads from right to left: every chat card, warning, error and handout
// takes that direction, while commands, names and numbers stay left to right.

import assert from 'node:assert/strict';
import test from 'node:test';

import { keepCodeLtr, keepLtr } from '../src/i18n.js';
import { createSandbox } from './roll20-stub.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
const DECK = 'Combat Encounter Director - Command Deck';
// The Status handout is named in the GM's language; the Command Deck keeps its
// English name in every language.
const STATUS = (name) => name.startsWith('Combat Encounter Director - ') && name !== DECK;

const ltr = (html) => `<span style="${LTR}">${html}</span>`;

/**
 * Starts a game in a language, with two goblins on the map.
 *
 * @param {string} language Locale code.
 * @returns {{api: object, tokens: object[], say: (command: string, selected?: object[]) => string}} Game.
 */
function start(language) {
  const api = createSandbox({
    globalconfig: { combatencounterdirector: { language } },
  });
  api.ready();
  const tokens = ['Goblin 1', 'Goblin 2'].map((name, i) =>
    api.add('graphic', {
      _subtype: 'token',
      _pageid: 'page1',
      layer: 'objects',
      name,
      left: 70 + i * 70,
      top: 140,
      width: 70,
      height: 70,
      imgsrc: 'https://files.d20.io/images/1/a/med.png?1',
      bar1_value: 40,
      bar1_max: 40,
      bar2_value: 15,
    })
  );
  const say = (command, selected = []) => {
    const from = api.chat.length;
    api.command(`!ced ${command}`, selected);
    assert.ok(api.chat.length > from, `${command} answers`);
    return api.lastChat();
  };
  return { api, tokens, say };
}

/** A handout's notes, found by its name or by a test of its name. */
const notes = (api, name) =>
  api
    .ofType('handout')
    .find((h) => (typeof name === 'function' ? name(h.get('name')) : h.get('name') === name))
    .get('notes');

// A spread of cards, warnings and errors, some with tokens selected.
const COMMANDS = [
  [''],
  ['help'],
  ['config'],
  ['encounter save ambush'],
  ['encounter list'],
  ['encounter load nowhere'],
  ['scale preset duo'],
  ['scale preset large', true],
  ['scale ac 99'],
  ['scale party x'],
  ['scale damage'],
  ['boss boss', true],
  ['boss'],
  ['reinforce duplicate 2', true],
  ['reinforce show'],
  ['hide'],
  ['report refresh'],
  ['deck all'],
  ['config ready-message maybe'],
  ['dance'],
];

/** Everything those commands whisper, and the handouts, in a language. */
function everything(language) {
  const { api, tokens, say } = start(language);
  const welcome = api.lastChat();
  const html = COMMANDS.map(([command, selected]) => say(command, selected ? tokens : []));
  return { chat: [welcome, ...html], handouts: [notes(api, DECK), notes(api, STATUS)] };
}

test('every Hebrew card, warning and error runs right to left', () => {
  for (const html of everything('he').chat) {
    const box = /<div style="([^"]*)"/.exec(html)[1];
    assert.match(box, /;direction:rtl;text-align:right;$/, html.slice(0, 300));
  }
});

test('both Hebrew handouts run right to left, in every card they hold', () => {
  for (const html of everything('he').handouts) {
    const cards = [...html.matchAll(/<div style="(width:100%;border-radius[^"]*)"/g)];
    assert.ok(cards.length > 0);
    for (const [, style] of cards) {
      assert.match(style, /;direction:rtl;text-align:right;$/);
    }
    assert.match(html, /<th style="[^"]*text-align:right/);
    assert.doesNotMatch(html, /<th style="[^"]*text-align:left/);
  }
});

test('the first Status handout runs right to left too, with its command left to right', () => {
  const html = notes(start('he').api, STATUS);
  assert.match(html, /direction:rtl;text-align:right;"/);
  assert.match(
    html,
    /<strong><span style="[^"]*embed;display:inline-block;">!ced report refresh<\/span><\/strong>/
  );
});

test('a Hebrew value sits on the left, opposite its label', () => {
  const { api, tokens, say } = start('he');
  const row = say('scale preset large', tokens);
  assert.match(row, /font-weight:bold;text-align:left;width:45%/);
  assert.doesNotMatch(row, /text-align:right;width/);
  say('report refresh');
  assert.match(notes(api, STATUS), /font-weight:bold;text-align:left"/);
  assert.doesNotMatch(notes(api, STATUS), /font-weight:bold;text-align:right/);
  assert.match(notes(api, DECK), /font-size:0\.75em;[^"]*text-align:left/);
});

test('commands, numbers and names stay left to right in Hebrew', () => {
  const { api, tokens, say } = start('he');
  assert.ok(say('dance').includes(ltr('!ced help')));
  assert.ok(say('encounter load').includes(ltr('!ced encounter save goblin-ambush')));
  assert.ok(say('encounter load no').includes(ltr('!ced encounter list')));
  assert.ok(say('reinforce show').includes(ltr('!ced reinforce duplicate')));
  assert.ok(say('help').includes(`border:none;${LTR}">!ced scale ac +2</code>`));
  assert.ok(say('scale preset large', tokens).includes(`embed;display:inline-block;">+1<`));
  assert.ok(say('reinforce duplicate 2', [tokens[0]]).includes(`• ${ltr('Goblin (×2)')}`));
  const deck = notes(api, DECK);
  assert.match(deck, /inline-block;">\d+ → \d+<\/span>/);
  assert.doesNotMatch(deck, /[^>\d]\d+ → \d+/);
  assert.match(deck, /inline-block;">\d+–\d+<\/span>/);
  assert.match(deck, /;direction:ltr">×2<\/a>/);
});

test('only buttons without Hebrew letters are set left to right', () => {
  const { say } = start('he');
  let seen = 0;
  for (const html of [say('config'), say('')]) {
    for (const [, style, label] of html.matchAll(/<a [^>]*style="([^"]*)">([^<]*)</g)) {
      seen += 1;
      assert.equal(/direction:ltr/.test(style), !/[֐-׿]/.test(label), label);
    }
  }
  assert.ok(seen > 8);
});

test('the language buttons keep their flag clear of the code in Hebrew', () => {
  const { say, api } = start('he');
  say('deck all');
  const buttons = [
    ...notes(api, DECK).matchAll(/href="!ced config language [\w-]+" style="([^"]*)"/g),
  ];
  assert.equal(buttons.length, 24);
  for (const [, style] of buttons) {
    assert.match(style, /;direction:ltr$/);
  }
});

test('links are left alone in Hebrew', () => {
  const { chat, handouts } = everything('he');
  for (const html of [...chat, ...handouts]) {
    assert.doesNotMatch(html, /="[^"]*<span/);
  }
  assert.match(handouts[0], /href="!ced scale preset solo"/);
});

test('languages written from left to right get no direction at all', () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const { chat, handouts } = everything(language);
    for (const html of [...chat, ...handouts]) {
      assert.doesNotMatch(html, /direction:|unicode-bidi/, language);
    }
  }
});

test('keepCodeLtr finds commands, options and signed numbers, not other hyphens', () => {
  const he = (html) => keepCodeLtr(html, 'he');
  assert.equal(he('הקלד !ced scale ac +2.'), `הקלד ${ltr('!ced scale ac +2')}.`);
  assert.equal(he('בין -10 ל-+10'), `בין ${ltr('-10')} ל-${ltr('+10')}`);
  assert.equal(he('עם --ids <b>או -x</b>'), `עם ${ltr('--ids')} <b>או ${ltr('-x')}</b>`);
  assert.equal(he('בין 1 ל-30, hp-bar'), 'בין 1 ל-30, hp-bar');
  assert.equal(he('<a href="!ced help">עזרה</a>'), '<a href="!ced help">עזרה</a>');
  assert.equal(he('<code>!ced help</code>'), '<code>!ced help</code>');
  assert.equal(keepCodeLtr('!ced help +2', 'en-US'), '!ced help +2');
});

test('keepLtr leaves Hebrew text and left-to-right languages alone', () => {
  assert.equal(keepLtr('Goblin (×3)', 'he'), ltr('Goblin (×3)'));
  assert.equal(keepLtr('גובלין 3', 'he'), 'גובלין 3');
  assert.equal(keepLtr('Goblin (×3)', 'fr'), 'Goblin (×3)');
});
