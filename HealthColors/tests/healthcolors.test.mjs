import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox, wait } from './roll20-stub.mjs';

/** A started game with one NPC token (Goblin, 10/10 HP in bar 1). */
async function game(options = {}) {
  const g = createSandbox(options);
  g.gob = g.token({ name: 'Goblin', hp: 10, max: 10 });
  await g.ready();
  return g;
}

test('ready sets up state, the default FX and the Help handout', async () => {
  const g = await game();
  assert.equal(g.hcState().auraColorOn, true);
  const fxNames = [...g.objects.values()].filter((o) => o.attrs._type === 'custfx').map((o) => o.attrs.name);
  assert.deepEqual(fxNames.sort(), ['-DefaultHeal', '-DefaultHurt']);
  assert.ok(g.handouts().length >= 1);
  // The icon is the handout's journal avatar only, never repeated in its notes.
  assert.match(String(g.handouts()[0].get('avatar')), /0og22VUV242thmX-8wy8wQ/);
  assert.doesNotMatch(g.handouts()[0].get('notes'), /0og22VUV242thmX-8wy8wQ/);
  g.stop();
});

test('losing HP colours Aura 1 by health and plays the hurt effect, leaving the tint alone', async () => {
  const g = await game();
  // A tint from the GM or another Mod, such as a Condition Tracker trigger through TokenMod
  g.gob.token.set('tint_color', '#8b5a2b');
  await g.change(g.gob.token, { bar1_value: '5' });
  const t = g.gob.token;
  assert.equal(t.get('aura1_color'), '#ffff00');
  assert.equal(t.get('aura1_radius'), 0.35);
  assert.equal(t.get('tint_color'), '#8b5a2b');
  assert.equal(g.fx.length, 1);
  g.stop();
});

test('0 HP adds the dead marker and colours the token black', async () => {
  const g = await game();
  await g.change(g.gob.token, { bar1_value: '0' });
  assert.equal(g.gob.token.get('status_dead'), true);
  assert.equal(g.gob.token.get('aura1_color'), '#000000');
  g.stop();
});

test('tint mode colours the tint instead of Aura 1', async () => {
  const g = await game();
  await g.command('!aura tint');
  await wait(20);
  await g.change(g.gob.token, { bar1_value: '5' });
  assert.equal(g.gob.token.get('tint_color'), '#ffff00');
  g.stop();
});

test('above max HP (temporary HP) the colour is blue', async () => {
  const g = await game();
  await g.change(g.gob.token, { bar1_value: '15' });
  assert.equal(g.gob.token.get('aura1_color'), '#0000ff');
  g.stop();
});

test('an unticked One-Click checkbox (empty string) turns a setting off', async () => {
  const globalconfig = { 'aura/tinthealthcolors': { lastsaved: 100, FX: 'true', OneOff: 'true' } };
  const g = createSandbox({ globals: { globalconfig } });
  await g.ready();
  assert.equal(g.hcState().FX, true);
  assert.equal(g.hcState().OneOff, true);
  g.stop();
  globalconfig['aura/tinthealthcolors'] = { lastsaved: 200, FX: '', OneOff: '' };
  const again = createSandbox({ state: g.sandbox.state, globals: { globalconfig } });
  await again.ready();
  assert.equal(again.hcState().FX, false);
  assert.equal(again.hcState().OneOff, false);
  again.stop();
});

test('only the !aura command word itself is answered', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!aurafoo');
  await g.command('!auras on');
  assert.equal(g.chat.length, before);
  g.stop();
});

test('a player who is not a GM is told so in a whisper to their quoted name', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!aura', [], 'p1');
  const sent = g.chat.slice(before);
  assert.equal(sent.length, 1);
  assert.match(sent[0].text, /^\/w "Player One" /);
  g.stop();
});

test('the death sound picks from a list with spaces after the commas', async () => {
  const g = await game();
  const track = g.add('jukeboxtrack', { title: 'Thud', playing: false });
  await g.command('!aura deadfx Thud, Thud');
  assert.equal(g.hcState().auraDeadFX, 'Thud, Thud');
  await g.change(g.gob.token, { bar1_value: '0' });
  assert.equal(track.get('playing'), true);
  assert.ok(!g.logs.some((l) => /No track found/.test(l)), g.logs.join('\n'));
  g.stop();
});

test('HealthColors.update works without a previous snapshot', async () => {
  const g = await game();
  g.gob.token.set({ bar1_value: '5' });
  assert.doesNotThrow(() => g.sandbox.HealthColors.update(g.gob.token));
  assert.equal(g.gob.token.get('aura1_color'), '#ffff00');
  g.stop();
});

test('chat input echoed back to the GM is escaped', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!aura bar @{selected|hp}');
  const out = g.chat
    .slice(before)
    .map((c) => c.text)
    .join('\n');
  assert.ok(!out.includes('@{selected|hp}'), out);
  g.stop();
});

test('an unknown !aura option says so and changes nothing', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!aura nosuchthing');
  const out = g.chatSince(before);
  assert.match(out, /nosuchthing/i);
  assert.doesNotMatch(out, /Updating tokens/i);
  g.stop();
});

test('!aura owner stores who handles what in the shared state.ModOwners', async () => {
  const g = await game();
  await g.command('!aura owner colours off');
  assert.equal(g.sandbox.state.ModOwners.colours, 'off');
  await g.change(g.gob.token, { bar1_value: '5' });
  assert.notEqual(g.gob.token.get('aura1_color'), '#ffff00');
  g.stop();
});

test('DeathTracker handles death saves by default when it is installed', async () => {
  const DeathTracker = { isManagingDeathSaves: () => true, ownersChanged: () => {} };
  const g = createSandbox({ globals: { DeathTracker } });
  g.pc = g.token({ name: 'Hero', controlledby: 'p1', hp: 5, max: 10 });
  await g.ready();
  await g.change(g.pc.token, { bar1_value: '0' });
  // DeathTracker sets the 0 HP markers; HealthColors adds none of its own.
  assert.notEqual(g.pc.token.get('status_dead'), true);
  g.stop();
});

/** Every chat message the GM was sent, as raw HTML (the part after the /w prefix). */
function gmMessages(g) {
  return g.chat.map((c) => c.text.replace(/^\/w (gm|GM|"[^"]*") /, ''));
}

test('every chat message and the Help handout set their own background and text colour', async () => {
  const g = await game();
  await g.command('!aura');
  await g.command('!aura settings');
  await g.command('!aura listfx');
  await g.command('!aura deathsaves markers');
  await g.command('!aura nosuchthing');
  await g.command('!aura', [], 'p1');
  await g.change(g.gob.token, { bar1_value: '5' });
  const pieces = [...gmMessages(g), g.handouts()[0].get('notes')];
  for (const html of pieces) {
    const first = html.match(/^<[a-z]+ style="([^"]*)"/);
    assert.ok(first, `starts with a styled element: ${html.slice(0, 80)}`);
    assert.match(first[1], /background(-color)?:/, html.slice(0, 120));
    assert.match(first[1], /(^|;)color:/, html.slice(0, 120));
  }
  g.stop();
});

test('every button in chat and the Help handout is drawn by its cell, with a set height', async () => {
  const g = await game();
  await g.command('!aura');
  await g.command('!aura settings');
  await g.command('!aura listfx');
  await g.command('!aura deathsaves markers');
  await g.command('!aura handout');
  const text = `${g.allChat()}\n${g.handouts()[0].get('notes')}`;
  assert.doesNotMatch(text, /\[object Object\]/);
  assert.doesNotMatch(text, /<a [^>]*display:inline-block/);
  const cells = text.match(/<td style="background:[^"]*height:[\d.]+em/g) || [];
  assert.ok(cells.length > 40, `cell buttons: ${cells.length}`);
  g.stop();
});

test('the settings menu puts its buttons in one fixed-width column of one height', async () => {
  const g = await game();
  await g.command('!aura');
  const menu = g.chat.at(-1).text;
  const widths = new Set(
    [...menu.matchAll(/padding:0;border:none;vertical-align:middle;width:([\d.]+px)/g)].map((m) => m[1]),
  );
  assert.deepEqual([...widths].sort(), ['120px', '58.5px']);
  const heights = new Set([...menu.matchAll(/height:([\d.]+em)/g)].map((m) => m[1]));
  assert.equal(heights.size, 1, [...heights].join(', '));
  g.stop();
});

test('no translation key leaks into chat or the Help handout', async () => {
  const g = await game();
  await g.command('!aura');
  await g.command('!aura listfx');
  await g.command('!aura deathsaves debug', [{ _type: 'graphic', _id: g.gob.token.id }]);
  const text = `${g.allChat()}\n${g.handouts()[0].get('notes')}`;
  const leak = text.match(
    /\b(common|menu|handout|buttons|commands|deathSaves|debug|fx|owners|prompts|settings|tips|welcome|ready|refresh|install|oneClick|sandbox)\.[a-zA-Z]+(\.[a-zA-Z]+)*\b/,
  );
  assert.equal(leak, null, leak?.[0]);
  g.stop();
});

test('the first start whispers a welcome card, later starts stay quiet', async () => {
  const g = await game();
  assert.match(g.allChat(), /is ready/);
  g.stop();
  const again = createSandbox({ state: g.sandbox.state });
  await again.ready();
  assert.doesNotMatch(again.allChat(), /is ready/);
  again.stop();
});

test('showReadyMessage brings the ready card back, with a Hide at load button', async () => {
  const g = await game();
  await g.command('!aura set showReadyMessage on');
  assert.equal(g.hcState().showReadyMessage, true);
  g.stop();
  const again = createSandbox({ state: g.sandbox.state });
  await again.ready();
  const chat = again.chat.map((c) => c.text).join('\n');
  assert.match(chat, /is ready/);
  assert.match(chat, /!aura set showReadyMessage off/);
  again.stop();
});

test('!aura set language switches the menu and the Help handout', async () => {
  const g = await game();
  await g.command('!aura set language fr');
  assert.equal(g.hcState().language, 'fr');
  await g.command('!aura set language xx-YY');
  assert.equal(g.hcState().language, 'fr');
  const notes = g.handouts()[0].get('notes');
  assert.match(notes, /!aura set language de/);
  assert.match(notes, /!aura set language en-US/);
  g.stop();
});

test('the Help handout language buttons sit in a fixed-width column, one line high', async () => {
  const g = await game();
  const notes = g.handouts()[0].get('notes');
  const cells = [
    ...notes.matchAll(/<td style="background:[^"]*height:([\d.]+em)[^"]*"[^>]*><a[^>]*href="!aura set language /g),
  ];
  assert.equal(cells.length, 24);
  assert.deepEqual([...new Set(cells.map((m) => m[1]))], ['1.67em']);
  assert.match(notes, /width:104px/);
  g.stop();
});

test('!aura set without a value shows how to use it', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!aura set');
  assert.match(g.chatSince(before), /!aura set/);
  await g.command('!aura set nosuchsetting 1');
  assert.match(g.chatSince(before), /nosuchsetting/);
  g.stop();
});
