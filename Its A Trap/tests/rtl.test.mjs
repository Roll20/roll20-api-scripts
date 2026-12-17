// Chat cards and handouts in Hebrew, the one language written from right to
// left: their direction, and the English, commands and names inside them.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addCreature, addTrap, start } from './helpers.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
const HELP = "It's a Trap! - Help";
const DECK = "It's a Trap! - Command Deck";

// Invisible marks round a value that keeps its own order.
const FSI = '\u2068';
const PDI = '\u2069';

/** Starts a game in a language, with a trap that uses most settings. */
function game(language) {
  const api = start();
  api.command(`!itsatrap lang ${language}`);
  api.clearChat();
  const trap = addTrap(api, {
    name: 'Pit (deep)',
    config: {
      message: 'A pit opens!',
      delay: 5,
      api: '!ced reveal --ids TARGET_ID',
      apiTarget: 'victims',
      condition: { name: 'Prone', rounds: 3 },
      fx: { name: 'burn-fire', offset: [1, 2], direction: [0, 3] },
      scenery: [{ op: 'side', side: 2, tokens: ['x'], reset: true }],
    },
  });
  return { api, trap };
}

/** Runs each kind of command and returns the chat messages it sends. */
function messages(language) {
  const { api, trap } = game(language);
  const hero = addCreature(api);
  for (const command of [
    'menu',
    'traps',
    'check',
    'pending',
    'settings',
    'help',
    `trapmaker ${trap.id}`,
    `set ${trap.id} delay&&soon`,
    `rearm ${trap.id}`,
    `reset ${trap.id}`,
    'recreate nothing',
    'journal rebuild',
    'dance',
    'set-setting indicator square',
    'set-setting indicatorColour #00ff00',
  ]) {
    const before = api.chat.length;
    api.command(`!itsatrap ${command}`);
    assert.ok(api.chat.length > before, `${command} answers`);
  }
  api.move(hero, 350, 350);
  assert.match(api.lastChat(), /Pit \(deep\)/, 'the delayed trap is announced');
  const html = api.chat.map((c) => c.text.replace(/^\/w (gm|"[^"]*") /, ''));
  return { api, html };
}

/** The notes of a handout. */
function notes(api, name) {
  return api.sandbox.findObjs({ _type: 'handout', name })[0].get('notes');
}

test('Hebrew: every card, warning, error and notice runs right to left', () => {
  const { html } = messages('he');
  assert.ok(html.length > 15, `messages: ${html.length}`);
  for (const text of html) {
    const box = /^<div style="([^"]*)"/.exec(text);
    assert.ok(box, text.slice(0, 120));
    assert.match(box[1], /direction:rtl;text-align:right;$/, text.slice(0, 200));
  }
});

test('Hebrew: values sit on the left of their labels, with the gap on the side of the button', () => {
  const { api, trap } = game('he');
  api.command('!itsatrap');
  assert.match(api.lastChat(), /<td style="text-align:left;width:50%/);
  assert.doesNotMatch(api.lastChat(), /text-align:right;width/);
  api.command(`!itsatrap trapmaker ${trap.id}`);
  assert.match(api.lastChat(), /padding:1px 6px 1px 0;/);
  assert.doesNotMatch(api.lastChat(), /padding:1px 0 1px 6px;/);
});

test('Hebrew: commands, options, colours and the Mod’s name stay left to right, and links are left alone', () => {
  const { api } = game('he');
  const ltr = (text) => `<span style="${LTR}">${text}</span>`;
  api.command('!itsatrap help');
  const help = api.lastChat();
  for (const text of [
    '!itsatrap',
    '!itsatrap activate &lt;trap&gt;',
    '!itsatrap set-setting &lt;key&gt; &lt;value&gt;',
    '--now',
    '--no-scenery',
  ]) {
    assert.ok(help.includes(ltr(text)), text);
  }
  assert.ok(help.includes(ltr('It&#039;s a Trap!')));

  api.command('!itsatrap settings');
  assert.ok(api.lastChat().includes('\u2066#rrggbb\u2069'));
  assert.match(api.lastChat(), /href="!itsatrap /);
  for (const text of api.chat.map((c) => c.text)) {
    assert.doesNotMatch(text, /="[^"]*<span/, 'a link was changed');
    assert.doesNotMatch(text, /&<span|<span[^>]*>#039/, 'an entity was split');
  }
});

test('Hebrew: names, distances and commands a GM set keep their own order', () => {
  const { api, trap } = game('he');
  const own = (text) => `${FSI}${text}${PDI}`;
  trap.set('aura2_radius', 10);
  api.command(`!itsatrap trapmaker ${trap.id}`);
  const card = api.lastChat();
  assert.ok(card.includes(own('A pit opens!')), 'the message');
  assert.ok(card.includes(own('10 ft')), 'a distance');
  assert.ok(card.includes(own('Pit (deep)')), 'the name');
  assert.ok(card.includes(`${own('Prone')} • `), 'the condition');
  // The command, then an arrow the way Hebrew reads, then who it runs on.
  assert.match(card, /TARGET_ID<\/span>\u2069 ← כל קורבן/);
  // A plain number needs no marks.
  assert.doesNotMatch(card, /\u2068\d+\u2069/);
});

test('Hebrew: the handouts run right to left, with headings on the right and code left to right', () => {
  const { api } = game('he');
  for (const name of [HELP, DECK]) {
    assert.match(notes(api, name), /^<div style="[^"]*direction:rtl;text-align:right;"/, name);
    assert.doesNotMatch(notes(api, name), /="[^"]*<span/, name);
  }
  const help = notes(api, HELP);
  const headings = help.match(/<th style="[^"]*"/g);
  assert.ok(headings.length >= 9, `headings: ${headings.length}`);
  for (const th of headings) {
    assert.match(th, /direction:rtl;text-align:right;"$/);
  }
  assert.ok(help.includes(`${LTR}">ItsATrap.activate(trap, options)</span>`));
  assert.ok(help.includes(`${LTR}">!itsatrap lang &lt;code&gt;</span>`));
  assert.ok(help.includes(`${LTR}">!Spawn --name|Goblin --ids|TARGET_ID</span>`));
  assert.ok(help.includes(`${LTR}">{lockId, tokenId, total, dc}</span>`));
  // A flag stays to the left of its code, so it does not cover it.
  const codes = help.match(/<a href="!itsatrap lang [^>]*>/g);
  assert.equal(codes.length, 24);
  for (const a of codes) {
    assert.match(a, /direction:ltr"/);
  }
  assert.ok(help.includes(`${FSI}Portuguese (Brazil)${PDI}`));
  assert.doesNotMatch(help, new RegExp(`${LTR}">[^<]*<span`), 'code was marked twice');
});

test('Hebrew: a theme property with a bare "<" in its value does not break the card', () => {
  const { api, trap } = game('he');
  api.sandbox.ItsATrap.registerTheme({
    name: 'odd',
    activateEffect() {},
    passiveSearch() {},
    getThemeProperties: () => [{ id: 'dc', name: 'DC', value: 'DC < 10' }],
  });
  api.command(`!itsatrap trapmaker ${trap.id}`);
  assert.match(api.lastChat(), /DC < 10/);
});

for (const language of ['en-US', 'fr', 'ja']) {
  test(`${language}: no card or handout is given a direction or any invisible marks`, () => {
    const { api, html } = messages(language);
    for (const text of [...html, notes(api, HELP), notes(api, DECK)]) {
      assert.doesNotMatch(text, /direction:|unicode-bidi|[\u2066-\u2069‎‏]/, language);
    }
  });
}

test('a problem reported before the settings are ready is whispered in English', () => {
  const api = start({ state: {} });
  delete api.iatState().settings;
  api.sandbox.ItsATrap.Chat.error(new Error('too early'));
  assert.match(api.lastChat(), /too early/);
  assert.doesNotMatch(api.lastChat(), /direction:/);
});
