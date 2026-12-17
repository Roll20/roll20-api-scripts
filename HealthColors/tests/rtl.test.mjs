// Right-to-left languages (Hebrew): chat cards and the Help handout.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox } from './roll20-stub.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
const MARK = String.fromCodePoint(0x200e);
const ID_STYLE = 'direction:ltr;unicode-bidi:embed;';
const COMMANDS = [
  'menu',
  'settings',
  'listfx',
  'nosuch',
  'bar 9',
  'bar 2',
  'set',
  'set auraOpacity 0',
  'set Aura2Size -3',
  'owner nonsense',
  'forceall',
  'update',
  'handout',
  'deathsaves',
  'deathsaves markers',
  'deathsaves debug',
  'deathsaves attrs',
  'deathsaves watch',
  'deathsaves watchstatus',
  'deathsaves sync',
];

/** A started game speaking a language, with a player character at 0 HP. */
async function game(language) {
  const markers = [{ name: 'Skull', tag: 'skull', url: 'https://example.com/skull.png' }];
  const g = createSandbox({ markers });
  g.hero = g.token({ name: 'Hero', controlledby: 'p1', hp: 0, max: 10 });
  g.add('attribute', { name: 'hp', current: '5', max: '10', characterid: g.hero.ch.id });
  g.add('attribute', { name: 'death_save_succ1', current: '1', max: '', characterid: g.hero.ch.id });
  await g.ready();
  await g.command(`!aura set language ${language}`);
  return g;
}

/** Runs a command and returns the messages it shows (not the rolls that read a sheet). */
async function say(g, command, selected = [g.hero.token], playerid = 'gm1') {
  const before = g.chat.length;
  await g.command(`!aura ${command}`, selected, playerid);
  return g.chat
    .slice(before)
    .map((c) => c.text)
    .filter((text) => text.includes('<div'));
}

/** Every message a spread of commands sends, then the Help handout. */
async function everything(g) {
  const out = [];
  for (const command of COMMANDS) {
    const messages = await say(g, command);
    assert.ok(messages.length > 0, `${command} answers`);
    out.push(...messages);
  }
  out.push(...(await say(g, 'menu', [], 'p1')));
  return { messages: out, notes: g.handouts()[0].get('notes') };
}

test('every card, line, warning and error runs right to left in Hebrew', async () => {
  const g = await game('he');
  const { messages } = await everything(g);
  g.sandbox.HealthColors.update(g.hero.ch);
  messages.push(g.chat.at(-1).text);
  for (const html of messages) {
    const box = /<div style="([^"]*)"/.exec(html)[1];
    assert.match(box, /;direction:rtl;text-align:right;$/, html.slice(0, 300));
  }
  g.stop();
});

test('table headings follow the language, in chat and in the Help handout', async () => {
  const g = await game('he');
  const [list] = await say(g, 'listfx');
  for (const html of [list, g.handouts()[0].get('notes')]) {
    const headings = [...html.matchAll(/<th style="([^"]*)"/g)].map((m) => m[1]);
    assert.ok(headings.length >= 3);
    for (const style of headings) assert.match(style, /direction:rtl;text-align:right;$/);
  }
  g.stop();
});

test('commands in Hebrew text stay left to right in one piece, and links are left alone', async () => {
  const g = await game('he');
  const ltr = (text) => `<span style="${LTR}">${text}</span>`;
  const [owner] = await say(g, 'owner nonsense');
  const whole = '!aura owner &lt;deathsaves|colours|effects&gt; &lt;HealthColors|DeathTracker|off&gt;';
  assert.ok(owner.includes(`<strong>${ltr(whole)}</strong>`), owner);
  const [attrs] = await say(g, 'deathsaves attrs', []);
  assert.ok(attrs.includes(ltr('!aura deathsaves attrs [filter]')), attrs);
  const [bar] = await say(g, 'bar 9');
  assert.ok((bar + (await say(g, 'bar 9'))).includes(ltr('!aura bar 1')));
  const [fx] = await say(g, 'listfx');
  const custom = g.sandbox.findObjs({ _type: 'custfx' })[0];
  assert.ok(fx.includes(`<span style="${ID_STYLE}">${custom.id}</span>`), "an effect's id keeps its hyphen in front");
  const [menu] = await say(g, 'menu');
  assert.match(menu, /href="!aura forceall"/);
  for (const html of [owner, fx, menu, g.handouts()[0].get('notes')]) {
    assert.doesNotMatch(html, /="[^"]*<span/, 'no attribute is changed');
  }
  g.stop();
});

test('the Help handout keeps commands left to right, once', async () => {
  const g = await game('he');
  const notes = g.handouts()[0].get('notes');
  assert.ok(notes.includes(`${LTR}">!aura owner deathsaves &lt;HealthColors|DeathTracker|off&gt;</span>`));
  assert.ok(notes.includes(`<span style="${LTR}">!token-mod</span>`), 'in sentences too');
  assert.doesNotMatch(notes, new RegExp(`${LTR}">[^<]*<span`), 'none is wrapped twice');
  g.stop();
});

test('ranges, pairs and quoted values keep their order in Hebrew', async () => {
  const g = await game('he');
  const kept = (text) => `${MARK}${text}${MARK}`;
  const [refusal] = await say(g, 'set auraPerc -5');
  assert.ok(refusal.includes(kept('0–100')), refusal);
  assert.ok(refusal.includes(kept('-5')), refusal);
  const notes = g.handouts()[0].get('notes');
  assert.ok(notes.includes(kept('100 / 100')), 'the percentages in use');
  assert.ok(notes.includes(kept('#0000FF')), 'a colour code');
  const [attrs] = await say(g, 'deathsaves attrs hp');
  assert.ok(attrs.includes(kept('hp = "5" / "10"')), attrs);
  g.stop();
});

test('rows mirror in Hebrew: the gap follows the label and PC / NPC match their buttons', async () => {
  const g = await game('he');
  const [menu] = await say(g, 'menu');
  assert.match(menu, /overflow-wrap:anywhere;padding-left:4px/);
  assert.doesNotMatch(menu, /overflow-wrap:anywhere;padding-right/);
  assert.equal(menu.split('PC \u200f/\u200f NPC').length, 4);
  g.stop();
});

test('other languages get no direction and no invisible marks', async () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const g = await game(language);
    const { messages, notes } = await everything(g);
    for (const html of [...messages, notes]) {
      assert.doesNotMatch(html, /direction:|unicode-bidi|[\u200e\u200f]/, language);
    }
    g.stop();
  }
});

test('a message from another Mod keeps a stray less-than sign', async () => {
  const g = await game('he');
  g.sandbox.HealthColors.gmWhisper('1 < 2');
  assert.ok(g.chat.at(-1).text.includes('1 < 2'));
  g.stop();
});
