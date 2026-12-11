// Tests of right-to-left languages, and of which languages can be chosen.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { game } from './game.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
const MARK = String.fromCodePoint(0x200e);

/** A game in a language, with ask() returning the HTML a command puts in chat. */
async function gameIn(language) {
  const g = await game();
  await g.command(`!eyesonly set language ${language}`);
  const ask = async (command) => {
    const before = g.chat.length;
    await g.command(`!eyesonly ${command}`);
    return g.chat.slice(before).map((c) => c.text);
  };
  return Object.assign(g, { ask });
}

/** Every chat message a spread of commands sends. */
async function spread(g) {
  const ids = `--ids ${g.sera.token.id}`;
  const html = [];
  for (const command of [
    '',
    'set',
    'help',
    'status',
    'check',
    `kinds ${ids}`,
    `pick save ${ids}`,
    `opts save dex ${ids}`,
    `roll save dex ${ids} --dc 13`,
    'support yes',
    `roll save dex ${ids} --dc 20`,
    'party all',
    'group save dex --dc 12',
    'trigger list',
    'dance',
    'support dance',
    'set logSize many',
  ]) {
    const sent = await g.ask(command);
    if (command !== 'party all') {
      assert.ok(sent.length > 0, `"${command}" answers`);
    }
    html.push(...sent);
  }
  return html;
}

const notesOf = (g, name) => g.handout(`GMEyesOnly - ${name}`).get('notes');

test('every card, line and error runs right to left in Hebrew', async () => {
  for (const html of await spread(await gameIn('he'))) {
    const box = /<div style="([^"]*)"/.exec(html)[1];
    assert.match(box, /direction:rtl;text-align:right;$/, html.slice(0, 200));
    assert.doesNotMatch(html, /="[^"]*<span/, 'the commands of links are left alone');
  }
});

test('other languages get no direction at all', async () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const g = await gameIn(language);
    const html = await spread(g);
    await g.ask('journal rebuild');
    for (const text of [...html, notesOf(g, 'Help'), notesOf(g, 'Command Deck')]) {
      assert.doesNotMatch(text, /direction:|unicode-bidi|‎/, language);
    }
  }
});

test('values sit on the left in Hebrew, opposite their labels', async () => {
  const g = await gameIn('he');
  const [status] = await g.ask('status');
  assert.match(status, /<td style="text-align:left;width:50%/);
  assert.doesNotMatch(status, /<td style="text-align:right/);
});

test('a command stays left to right in Hebrew, with its options, in one piece', async () => {
  const g = await gameIn('he');
  const [trigger] = await g.ask('trigger list');
  assert.ok(
    trigger.includes(`<span style="${LTR}">!eyesonly trigger set save dex --dc 13</span>`),
    trigger
  );
  const [support] = await g.ask('support dance');
  assert.ok(support.includes(`<span style="${LTR}">!eyesonly support yes, no</span>`), support);
  const [help] = await g.ask('help');
  assert.match(help, /;direction:ltr;text-align:right">/, 'the lines of the command list');
  assert.ok(
    help.includes(`&quot;<span style="${LTR}">roll skill stealth --dc 15 --ssr</span>&quot;`),
    help
  );
});

test('signs stay before their numbers and dice stay in order in Hebrew', async () => {
  const g = await gameIn('he');
  g.dice.push(15);
  const [card] = await g.ask(`roll save dex --ids ${g.sera.token.id} --dc 13`);
  assert.ok(card.includes(`(${MARK}+7)`), card);
  assert.ok(card.includes(`>${MARK}+5<`), card);
  assert.ok(card.includes(`<span style="${LTR}">1d20 (15)</span>`), card);
});

test('the handouts keep code left to right and headings right in Hebrew', async () => {
  const g = await gameIn('he');
  await g.ask('log');
  await g.ask('tray');
  const help = notesOf(g, 'Help');
  for (const code of [
    '!eyesonly set language &lt;code&gt;',
    '/ssr',
    'GMEyesOnly.roll()',
    '--dc N, --adv, --dis, --mod N, --sr, --ssr, --ids &lt;token,token&gt;',
  ]) {
    assert.ok(help.includes(`<span style="${LTR}">${code}</span>`), code);
  }
  assert.match(help, /unicode-bidi:embed[^>]*>showReadyMessage</);
  assert.doesNotMatch(help, /="[^"]*<span/);
  for (const name of ['Help', 'Super-Secret Dice Tray']) {
    assert.match(notesOf(g, name), /<th style="[^"]*text-align:right;">/, name);
    assert.doesNotMatch(notesOf(g, name), /<th style="[^"]*text-align:left;[^r"]*">/, name);
  }
});

test('only a language the Mod has can be chosen', async () => {
  const g = await gameIn('fr');
  for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'xx', '0']) {
    const [answer] = await g.ask(`set language ${name}`);
    assert.match(answer, new RegExp(`language.*${name}`), name);
    assert.equal(g.eoState().config.language, 'fr', name);
  }
  await g.ask('set language EN');
  assert.equal(g.eoState().config.language, 'en-US', 'short names still work');
});
