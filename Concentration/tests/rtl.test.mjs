// Tests of the cards and handouts in a right-to-left language.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

/**
 * Creates a ready game in a language, with a concentrating token.
 *
 * @param {string} language Locale code.
 * @returns {Promise<{api: object, token: object}>} Sandbox API and token.
 */
async function gameIn(language) {
  const api = createSandbox({ dice: [15, 3], globalconfig: { concentration: { language } } });
  await api.ready();
  const character = api.character({ name: 'Atala Dumein' });
  api.sandbox.getAttrByName = () => '3';
  const token = api.token({ name: 'Atala Dumein', represents: character.id });
  return { api, token };
}

/**
 * Sends a spread of commands and returns every chat message they bring,
 * including the welcome card and the marker warning.
 *
 * @param {string} language Locale code.
 * @returns {Promise<string[]>} Chat HTML.
 */
async function messagesIn(language) {
  const { api, token } = await gameIn(language);
  for (const command of ['menu', 'status', 'help', 'advantage-menu', 'reset', 'journal']) {
    await api.command(`!concentration ${command}`);
  }
  await api.command('!concentration config nope|1');
  await api.command('!concentration end nobody');
  await api.command('!concentration Web');
  await api.command('!concentration Web', [token]);
  await api.command('!concentration status');
  await api.edit(token, { bar1_value: 15 });
  await api.command('!concentration config auto_roll_save|off');
  await api.edit(token, { bar1_value: 12 });
  await api.command('!concentration config statusmarker|nomark');
  await api.command('!concentration Web', [token]);

  // Start-up messages: the marker warning, the upgrade note and the catch-up note
  const state = {
    CONCENTRATION: {
      config: { language, statusmarker: 'nomark' },
      advantages: { c1: true },
    },
  };
  const upgraded = createSandbox({
    state,
    setup: (a) => a.token({ name: 'Goblin', statusmarkers: 'nomark' }),
  });
  await upgraded.ready();
  return [...api.chat, ...upgraded.chat].map((c) => c.text);
}

/**
 * Returns the notes of both handouts.
 *
 * @param {object} api Sandbox API.
 * @returns {string[]} Help and Command Deck HTML.
 */
function handouts(api) {
  return ['Concentration - Help', 'Concentration - Command Deck'].map((name) =>
    api.sandbox.findObjs({ _type: 'handout', name })[0].get('notes')
  );
}

test('in Hebrew every card, line, warning and error runs right to left', async () => {
  const messages = await messagesIn('he');
  assert.ok(messages.length >= 19, `${messages.length} messages`);
  for (const html of messages) {
    const box = /<div style="([^"]*)"/.exec(html)[1];
    assert.match(box, /direction:rtl;text-align:right;$/, html.slice(0, 200));
  }
});

test('in Hebrew values and buttons sit on the left, opposite their labels', async () => {
  const { api, token } = await gameIn('he');
  await api.command('!concentration Web', [token]);
  await api.edit(token, { bar1_value: 15 });
  const save = api.messages().at(-1).raw;
  assert.match(save, /<td style="padding-right:6px;text-align:left;width:45%/);
  assert.doesNotMatch(save, /<td style="text-align:right/);
  assert.ok(save.includes(`<span style="${LTR}">+3</span>`), 'the sign stays left of the number');
  await api.command('!concentration menu');
  assert.match(api.messages().at(-1).raw, /padding:0 0 0 4px;border:none">/);
});

test('in Hebrew commands in the text stay left to right, and links are left alone', async () => {
  const { api } = await gameIn('he');
  assert.ok(api.chat[0].text.includes(`<span style="${LTR}">!concentration Bless</span>`));
  await api.command('!concentration help');
  const help = api.messages().at(-1).raw;
  assert.ok(
    help.includes(
      `<span style="${LTR}">!concentration config &#91;&lt;setting&gt;|&lt;value&gt;&#93;</span>`
    ),
    'a whole command line is one left-to-right piece'
  );
  assert.ok(!help.includes(`${LTR}"><span`), 'and is not wrapped twice');
  await api.command('!concentration menu');
  assert.match(api.messages().at(-1).raw, /href="!concentration /);
  for (const html of [...api.chat.map((c) => c.text), ...handouts(api)]) {
    assert.doesNotMatch(html, /="[^"]*<span/);
  }
});

test('in Hebrew the handouts run right to left, with their code left to right', async () => {
  const { api } = await gameIn('he');
  const [help, deck] = handouts(api);
  for (const notes of [help, deck]) {
    assert.match(notes, /^<div style="[^"]*direction:rtl;text-align:right;"/);
  }
  assert.ok(help.includes(`<span style="${LTR}">!concentration Bless</span>`));
  assert.ok(help.includes(`<span style="${LTR}">config &lt;key&gt;|&lt;value&gt;</span>`));
  assert.match(help, /unicode-bidi:embed[^>]*>!concentration roll &lt;id&gt; \/ advantage/);
  const headings = help.match(/<th style="[^"]*"/g);
  assert.equal(headings.length, 8);
  assert.ok(headings.every((th) => th.includes('text-align:right')));
  const languages = help.match(/<a href="!concentration config language[^>]*>/g);
  assert.equal(languages.length, 24);
  assert.ok(
    languages.every((a) => a.endsWith('direction:ltr;">')),
    'flags keep clear of the codes'
  );
});

test('other languages get no direction at all', async () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const { api } = await gameIn(language);
    for (const html of [...(await messagesIn(language)), ...handouts(api)]) {
      assert.doesNotMatch(html, /direction:|unicode-bidi/, language);
    }
  }
});

test('a language that is not supported is refused, even a name built into JavaScript', async () => {
  const { api } = await gameIn('fr');
  for (const name of ['constructor', 'toString', '__proto__', 'klingon']) {
    api.clearChat();
    await api.command(`!concentration config language|${name}`);
    assert.equal(api.modState().config.language, 'fr', name);
    assert.ok(api.lastText().includes(name), 'the error names it');
  }
});
