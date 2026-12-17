// Tests of right-to-left languages (Hebrew): cards, rows and commands.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildButtonRows, buildItemTitle, buildLine, button, whisperWarning } from '../src/chat.js';
import { getLtrMark, isRtl, keepCodeLtr } from '../src/i18n.js';
import { addToken, start } from './helpers.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
const DIRECTION = 'direction:rtl;text-align:right;';

// Every card, and one of each kind of reply.
const COMMANDS = [
  'menu',
  'config',
  'config pageCap 100',
  'level',
  'level remove 1',
  'amount',
  'image list',
  'status',
  'help',
  'undo',
  'clear',
  'journal rebuild',
  'set bleed on',
  'config colour plaid',
  'dance',
];

/**
 * Sends every command in a language.
 *
 * @param {string} language Locale code.
 * @returns {{api: object, html: Map<string, string>}} Sandbox, and the reply by command.
 */
function replies(language) {
  const api = start();
  api.command(`!blood config language ${language}`);
  const html = new Map();
  for (const command of COMMANDS) {
    api.chat.length = 0;
    api.command(`!blood ${command}`);
    assert.ok(api.chat.length > 0, `${command} answers`);
    html.set(command, api.lastChat());
  }
  return { api, html };
}

/**
 * Finds the Help handout's notes.
 *
 * @param {object} api Sandbox.
 * @returns {string} HTML.
 */
const helpNotes = (api) =>
  api
    .ofType('handout')
    .find((h) => h.get('name').endsWith('Help'))
    .get('notes');

/**
 * Runs the chat builders themselves, with a language in use.
 *
 * @param {string} language Locale code.
 * @param {() => *} build What to run.
 * @returns {*} What it gives.
 */
function inLanguage(language, build) {
  globalThis.state = { BloodAndHonor: { schemaVersion: 1, settings: { language } } };
  try {
    return build();
  } finally {
    delete globalThis.state;
  }
}

test('every card and error runs right to left in Hebrew', () => {
  for (const [command, html] of replies('he').html) {
    const box = /<div style="([^"]*)"/.exec(html)[1];
    assert.ok(box.endsWith(DIRECTION), `${command}: ${box}`);
  }
});

test('the ready card, warnings and one-line messages run right to left too', () => {
  const first = start();
  first.command('!blood config language he');
  first.command('!blood config showReadyMessage on');
  const again = start({ state: JSON.parse(JSON.stringify(first.sandbox.state)) });
  again.command('!blood');
  assert.ok(again.lastChat().includes(DIRECTION));

  for (let i = 1; i <= 6; i += 1) {
    first.command(`!blood image set spatter${i} off`);
  }
  for (let i = 1; i <= 3; i += 1) {
    first.command(`!blood image set pool${i} off`);
  }
  first.chat.length = 0;
  first.setHp(addToken(first), 5);
  assert.ok(first.allChat().includes(`0.95em;${DIRECTION}`), 'the warning about no images');
  assert.ok(first.allChat().includes(`<span style="${LTR}">!blood image list</span>`));

  assert.ok(inLanguage('he', () => buildLine('x')).includes(`0.92em;${DIRECTION}`));
});

test('values and buttons sit on the left in Hebrew, opposite their labels', () => {
  const { html } = replies('he');
  const status = html.get('status');
  assert.ok(status.includes('<td style="text-align:left;'));
  for (const [command, card] of html) {
    assert.doesNotMatch(card, /<td style="[^"]*text-align:right/, command);
    assert.doesNotMatch(card, /<td style="[^"]*padding-right/, command);
  }
  const rows = () =>
    buildButtonRows([{ label: 'a', value: 'b', buttons: [button('c', 'd')] }], {
      valuePx: 40,
    });
  const title = () => buildItemTitle('a', 'b');
  assert.match(inLanguage('he', rows), /text-align:left;[^"]*padding-left:6px/);
  assert.match(inLanguage('en-US', rows), /text-align:right;[^"]*padding-right:6px/);
  assert.match(inLanguage('he', title), /text-align:left;[^"]*padding-right:6px/);
  assert.match(inLanguage('en-US', title), /text-align:right;[^"]*padding-left:6px/);
});

test('sums and comparisons keep their order in Hebrew', () => {
  const { html } = replies('he');
  const mark = getLtrMark('he');
  assert.equal(mark.codePointAt(0), 0x200e);
  assert.ok(
    html.get('menu').includes(`${mark}<strong>0</strong> / 100`) ||
      html.get('menu').includes(`${mark}<strong>0</strong> / 150`)
  );
  assert.ok(html.get('level').includes(`${mark}≤ 50%`));
  assert.equal(getLtrMark('en-US'), '');
});

test('commands in the text stay left to right in Hebrew, and links are left alone', () => {
  const { api, html } = replies('he');
  assert.ok(html.get('dance').includes(`<span style="${LTR}">!blood help</span>`));
  assert.ok(html.get('help').includes(`<code style="${LTR}">!blood`));
  assert.ok(html.get('help').includes(`<span style="${LTR}">--ids id1,id2</span>`));
  assert.ok(!html.get('help').includes('<code>'));
  const notes = helpNotes(api);
  assert.ok(notes.includes(`<span style="${LTR}">!blood clear all --sweep</span>`));
  assert.match(notes, /unicode-bidi:embed[^>]*>BloodAndHonor\.pool\(/);
  assert.match(notes, /<th style="[^"]*text-align:right;"/);
  for (const text of [...html.values(), notes]) {
    assert.doesNotMatch(text, /="[^"]*<span/);
  }
});

test('other languages get no direction at all', () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const { api, html } = replies(language);
    const notes = api.ofType('handout').map((h) => h.get('notes'));
    for (const text of [...html.values(), ...notes]) {
      assert.doesNotMatch(text, /direction:|unicode-bidi|‎/, language);
    }
  }
  assert.ok(isRtl('he'));
  assert.ok(!isRtl('fr'));
  assert.equal(keepCodeLtr('<b>!blood</b>', 'fr'), '<b>!blood</b>');
});

test('a warning takes the direction of the language in use', () => {
  const sent = [];
  globalThis.sendChat = (_, html) => sent.push(html);
  try {
    inLanguage('he', () => whisperWarning(null, 'x'));
    inLanguage('en-US', () => whisperWarning(null, 'x'));
  } finally {
    delete globalThis.sendChat;
  }
  assert.ok(sent[0].includes(DIRECTION));
  assert.ok(!sent[1].includes('direction:'));
});
