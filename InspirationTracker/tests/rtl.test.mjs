// Hebrew, the one language written from right to left.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox } from './roll20-stub.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
const ltr = (code) => `<span style="${LTR}">${code}</span>`;

/**
 * A game in a language, with a 2024 PC for each player and a second pool.
 *
 * @param {string} language Language code.
 * @returns {Promise<object>} Sandbox, characters, say() for a command's messages and notes() for a handout.
 */
async function game(language) {
  let c;
  const api = createSandbox({
    setup(a) {
      c = {
        kildrak: a.beacon('Kildrak', { controlledby: 'p1' }),
        sera: a.beacon('Seraphina', { controlledby: 'p2' }),
        goblin: a.add('character', { name: 'Goblin' }),
      };
    },
  });
  await api.ready();
  await api.command('!inspiration pool add Luck');
  await api.command(`!inspiration set language ${language}`);
  // The HTML as it is sent, without the whisper's target
  const say = async (command, player) => {
    const before = api.chat.length;
    await api.command(`!inspiration ${command}`.trim(), [], player);
    return api.chat.slice(before).map((m) => m.text.replace(/^\/w (gm|"[^"]*") /, ''));
  };
  const notes = (name) =>
    api.sandbox
      .findObjs({ _type: 'handout', name: `InspirationTracker - ${name}` })[0]
      .get('notes');
  return { api, ...c, say, notes };
}

/**
 * Runs a spread of commands, covering every kind of message.
 *
 * @param {object} g Game.
 * @returns {Promise<string[]>} Every message sent.
 */
async function spread(g) {
  const k = g.kildrak.id;
  const sent = [];
  for (const [command, player] of [
    ['menu'],
    ['set'],
    ['set showReadyMessage on'],
    ['pools'],
    ['status'],
    ['help'],
    ['help', 'p1'],
    ['sync'],
    ['macro'],
    [`give --ids ${k}`],
    [`give --ids ${k}`],
    ['party'],
    ['', 'p1'],
    [`spend --ids ${k}`, 'p1'],
    [`spend --ids ${k}`],
    [`remove --ids ${k}`],
    [`give 3 --ids ${k} --pool luck --party`],
    [`boost 2 --ids ${k} --pool luck`],
    [`remove all --ids ${k} --pool luck`],
    ['', 'p2'],
    ['reset', 'p1'],
    ['dance'],
    ['set marker nonesuch'],
    ['undo nothing'],
  ]) {
    const messages = await g.say(command, player);
    assert.ok(messages.length > 0, `${command} answers`);
    sent.push(...messages);
  }
  const before = g.api.chat.length;
  await g.api.fire('ready');
  sent.push(...g.api.chat.slice(before).map((m) => m.text.replace(/^\/w gm /, '')));
  return sent;
}

test('every Hebrew card, line, warning and error runs from right to left', async () => {
  const sent = await spread(await game('he'));
  for (const html of sent) {
    const box = /^<div style="([^"]*)"/.exec(html)?.[1];
    assert.match(box, /;direction:rtl;text-align:right;$/, html.slice(0, 300));
    // Nothing is marked inside a tag, where it would break a button's command
    assert.doesNotMatch(html, /="[^"]*<span/);
  }
});

test('Hebrew values and buttons sit on the left, opposite their labels', async () => {
  const g = await game('he');
  const [status] = await g.say('status');
  assert.match(status, /<td style="text-align:left;white-space:nowrap/);
  const [settings] = await g.say('set');
  assert.match(settings, /padding-left:4px/);
  assert.doesNotMatch(settings, /padding-right:4px/);
  const [party] = await g.say('party');
  assert.match(party, /<td style="text-align:left;[^"]*padding-right:6px">/);
  for (const html of [status, settings, party]) {
    assert.doesNotMatch(html, /<td style="[^"]*text-align:right/);
  }
});

test('commands, options, bonuses and changes stay left to right in Hebrew', async () => {
  const g = await game('he');
  const k = g.kildrak.id;
  const has = (html, piece) => assert.ok(html.includes(piece), `${piece} in ${html}`);
  has((await g.say('dance'))[0], ltr('!inspiration help'));
  has((await g.say('give'))[0], ltr('--ids'));
  has((await g.say('pools'))[0], ltr('--pool'));
  has((await g.say('pools'))[0], ltr('+1'));
  await g.say(`give 7 --ids ${k} --pool luck`);
  const [boosted] = await g.say(`boost 2 --ids ${k} --pool luck`);
  has(boosted, ltr('+2'));
  has(boosted, ltr('7 → 5'));
  // A command with its <values> is one piece, and so is a whole line of Help
  assert.match(
    (await g.say('help'))[0],
    /direction:ltr;text-align:right">.*?!inspiration pool add/
  );
  const help = g.notes('Help');
  has(help, ltr('!inspiration set &lt;setting&gt; &lt;value&gt;'));
  // Links keep their commands
  assert.match((await g.say('menu'))[0], /href="!inspiration party"/);
});

test('the Hebrew Help handout keeps code and sheet names left to right, and headings over their columns', async () => {
  const g = await game('he');
  const help = g.notes('Help');
  assert.match(help, /^<div style="[^"]*direction:rtl;text-align:right;"/);
  assert.match(
    help,
    /font-family:monospace;[^"]*unicode-bidi:embed[^"]*">(?:<span[^>]*>)?!inspiration give</
  );
  assert.ok(help.includes(ltr('D&amp;D 5E by Roll20 (2014 OGL)')));
  const headings = help.match(/<th style="[^"]*"/g);
  assert.ok(headings.length >= 10);
  assert.ok(headings.every((th) => th.endsWith('text-align:right;"')));
  assert.ok(help.includes(ltr('InspirationTracker - Command Deck')));
  // A language button's flag stays in front of its code
  assert.match(help, /href="!inspiration set language fr" style="[^"]*direction:ltr/);
  assert.doesNotMatch(help, /="[^"]*<span/);
  assert.match(g.notes('Command Deck'), /^<div style="[^"]*direction:rtl;text-align:right;"/);
});

test('every other language is left as it was', async () => {
  for (const language of ['en-US', 'de', 'ja']) {
    const g = await game(language);
    const html = [...(await spread(g)), g.notes('Help'), g.notes('Command Deck')];
    for (const text of html) {
      assert.doesNotMatch(text, /direction:|unicode-bidi/, language);
    }
    assert.match((await g.say('status'))[0], /<td style="text-align:right;white-space:nowrap/);
    const headings = g.notes('Help').match(/<th style="[^"]*"/g);
    assert.ok(headings.every((th) => th.includes('text-align:left') && !th.includes('right;"')));
  }
});

test('words that are not languages are refused, even the names every object has', async () => {
  const g = await game('fr');
  for (const word of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'xx']) {
    const [answer] = await g.say(`set language ${word}`);
    assert.ok(answer.includes(word), word);
    assert.equal(g.api.itState().config.language, 'fr', word);
  }
  // Other names for a language still work
  await g.say('set language EN');
  assert.equal(g.api.itState().config.language, 'en-US');
});

test('long commands in the Help handout wrap in every language, so descriptions stay in the box', async () => {
  const g = await game('he');
  for (const locale of ['he', 'en-US', 'de', 'ja']) {
    await g.say(`set language ${locale}`);
    const commands = g.notes('Help').match(/<span style="font-family:monospace[^"]*"/g);
    assert.ok(commands.length >= 10, locale);
    assert.ok(!commands.some((span) => span.includes('nowrap')), locale);
  }
});
