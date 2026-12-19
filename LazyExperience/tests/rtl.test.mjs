// Hebrew, the one language written from right to left: every message and handout
// takes its direction, and commands and numbers in it stay left to right.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox } from './roll20-stub.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
const MARK = '‎';

/**
 * A ready game in a language, with one PC and the chat so far cleared.
 *
 * @param {string} language Locale code.
 * @returns {Promise<object>} Game.
 */
async function game(language) {
  const g = createSandbox();
  g.pc = g.pc2024('Kildrak');
  await g.ready();
  await g.command(`!lazyxp set language ${language}`);
  g.chat.length = 0;
  return g;
}

const handout = (g, name) =>
  g.sandbox.findObjs({ _type: 'handout', name: `LazyExperience - ${name}` })[0].get('notes');
const code = (text) => `<span style="${LTR}">${text}</span>`;

/**
 * Causes one of each kind of message: cards, warnings and errors, for the GM,
 * players and everyone.
 *
 * @param {object} g Game.
 * @returns {Promise<string[]>} The messages, without their whisper prefix.
 */
async function everyMessage(g) {
  const { token } = g.npc2024('Ogre', { xp: 450 });
  for (const c of [
    ...['', 'help', 'settings', 'status', 'roster', 'show', 'lang', 'log', 'nonsense', 'add lots'],
    ...['set payout wrong', 'add 90', 'undo', `bonus 5 --ids ${g.pc.id}`, 'kill', 'kill ignore x'],
    ...['add 60', 'end', 'set payout instant', 'add -5', 'add 90', 'journal', 'reset session'],
    ...['reset campaign', 'reset wrong'],
  ]) {
    await g.command(`!lazyxp ${c}`);
  }
  await g.edit(token, { bar1_value: '0' });
  await g.command('!lazyxp', [], 'p1');
  return g.chat.map((c) => c.text.replace(/^\/w (?:"[^"]*"|gm) /, ''));
}

test('every message and handout reads from right to left in Hebrew, and only there', async () => {
  for (const [language, rtl] of [
    ['he', true],
    ['en-US', false],
    ['de', false],
  ]) {
    const g = await game(language);
    const messages = await everyMessage(g);
    assert.ok(messages.length > 20);
    const notes = ['Help', 'Command Deck', 'Session Log'].map((name) => handout(g, name));
    for (const html of [...messages, ...notes]) {
      const [, style] = /^<div style="([^"]*)"/.exec(html);
      // Last, so it wins over the card's own text-align
      assert.equal(style.endsWith(';direction:rtl;text-align:right;'), rtl, style);
      if (!rtl) {
        assert.doesNotMatch(html, /direction:|‎/, language);
      }
    }
  }
});

test('values and handout headings change sides in Hebrew', async () => {
  for (const [language, start, end] of [
    ['he', 'right', 'left'],
    ['en-US', 'left', 'right'],
  ]) {
    const g = await game(language);
    await g.command('!lazyxp add 100');
    await g.command('!lazyxp');
    const menu = g.lastChat();
    // The pool's value, and the XP of a party member
    assert.match(menu, new RegExp(`<td style="text-align:${end};[^"]*"><strong>100</strong>`));
    assert.match(
      menu,
      new RegExp(`width:44px;text-align:${end};[^"]*padding-${end}:6px[^>]*>100<`)
    );
    const heads = [...handout(g, 'Help').matchAll(/<th style="([^"]*)"/g)].map((m) => m[1]);
    assert.ok(heads.length > 10);
    for (const style of heads) {
      assert.ok(style.lastIndexOf(`text-align:${start}`) > style.lastIndexOf(`text-align:${end}`));
    }
  }
});

test('commands in Hebrew text stay in one left-to-right piece', async () => {
  const g = await game('he');
  await g.command('!lazyxp help');
  assert.ok(g.lastChat().includes(code('!lazyxp kill &#91;--xp n&#93;')));
  assert.ok(g.lastChat().includes(code('!lazyxp absent &#124; present &#91;--ids&#93;')));
  await g.command('!lazyxp status');
  assert.ok(g.lastChat().includes(code('!lazyxp !lazyexperience !xp')));
  await g.command('!lazyxp kill');
  assert.ok(g.lastChat().includes(`ב-${code('--ids')}.`), 'the Hebrew hyphen stays outside');
  await g.command('!lazyxp nonsense');
  assert.ok(g.lastChat().includes(`${code('!lazyxp help')} לרשימת`));

  const help = handout(g, 'Help');
  assert.ok(help.includes(`${code('!lazyxp kill --xp 100')}.`), 'the full stop stays outside');
  assert.ok(help.includes(`${code('!lazyxp set')} &lt;הגדרה&gt; &lt;ערך&gt;`));
  // The command column is code already: marked once, not twice
  assert.match(help, /<span style="[^"]*display:inline-block;">!lazyxp add &lt;xp&gt; \[reason\]</);
  assert.doesNotMatch(help, /inline-block;"><span/);
});

test('option words in Hebrew sentences stay left to right, and names are left alone', async () => {
  const g = await game('he');
  const help = handout(g, 'Help');
  // The settings' option words, and a list of them in one piece
  assert.ok(help.includes(`${code('end')}: ה-XP`));
  assert.ok(help.includes(`${code('fast')}, ${code('medium')} או ${code('slow')}`));
  assert.ok(help.includes(`${code('party')}, ${code('players')} או ${code('manual')}`));
  assert.ok(help.includes(`כמו ${code('dead')}`));
  // Names in capitals, entities and words joined to Hebrew by a hyphen are not marked
  assert.ok(help.includes('Pathfinder 1E'));
  assert.doesNotMatch(help, /&<span|;<span[^>]*>[a-z]/);
  assert.ok(help.includes('ה-sandbox'));
  await g.command('!lazyxp status');
  assert.ok(g.lastChat().includes('D&amp;D 5E'));
});

test('commands behind buttons are not touched in Hebrew', async () => {
  const commands = async (language) => {
    const g = await game(language);
    await g.command('!lazyxp');
    await g.command('!lazyxp roster');
    // Without the prompts, which are translated
    return [...g.chatText().matchAll(/href="([^"]*)"/g)].map((m) =>
      m[1].replace(/\?\{[^}]*\}/g, '?')
    );
  };
  const hebrew = await commands('he');
  assert.ok(hebrew.length > 10);
  assert.deepEqual(hebrew, await commands('en-US'));
});

test('signed amounts and level ranges are not turned round in Hebrew', async () => {
  const g = await game('he');
  await g.command(`!lazyxp bonus 50 --ids ${g.pc.id}`);
  await g.command('!lazyxp add 100');
  await g.command('!lazyxp add -20');
  assert.ok(g.lastChat().includes(`>${MARK}-20 XP`));
  await g.command('!lazyxp');
  assert.ok(g.lastChat().includes(`(${MARK}+50 `));
  await g.command('!lazyxp set pf1Track fast 1, medium 4, slow 14');
  await g.command('!lazyxp settings');
  for (const range of ['1–3', '4–13', '14+']) {
    assert.ok(g.lastChat().includes(MARK + range + MARK), range);
  }
  // A hyphen that joins a Hebrew word to a number is not a minus sign
  await g.command('!lazyxp share lots');
  assert.match(g.lastChat(), /\p{L}-10/u);

  await g.command('!lazyxp end');
  const log = handout(g, 'Session Log');
  assert.ok(log.includes(`>${MARK}100 XP — `));
  assert.match(log, /‎-20 XP — /);
});
