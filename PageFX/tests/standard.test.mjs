// House standard (2.1): ready card and its setting, one-line messages, the
// Mod icon on cards, language buttons and light/dark-safe HTML.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

const ICON =
  /<img src="https:\/\/files\.d20\.io\/images\/506991616\/o-2KBIgum0flCxdYDGD2GQ\/thumb\.webp"/;

/**
 * Returns a handout's notes by name.
 *
 * @param {object} game Sandbox.
 * @param {string} name Handout name.
 * @returns {string} Notes HTML.
 */
function notes(game, name) {
  return game
    .ofType('handout')
    .find((h) => h.get('name') === name)
    .get('notes');
}

test('first install: a welcome card with Menu, Presets, Help and Settings, once', () => {
  const game = createSandbox();
  game.ready();
  const card = game.lastChat();
  assert.match(card, /PageFX 2\.1\.0 is installed/);
  assert.match(card, ICON);
  assert.match(card, /href="!pagefx"/);
  assert.match(card, /href="!pagefx presets"/);
  assert.match(card, /href="http:\/\/journal\.roll20\.net\/handout\//);
  assert.match(card, /href="!pagefx settings"/);
  assert.match(card, /turn on &quot;Show the ready message at load&quot; in Settings/);
  assert.equal(game.fxState().notices.installed, true);

  const again = createSandbox({ state: { PageFX: game.fxState() } });
  again.ready();
  assert.equal(again.chat.length, 0, 'later starts are quiet by default');
});

test('showReadyMessage on: a ready card at each start, with Hide at load', () => {
  const game = createSandbox();
  game.ready();
  game.command('!pagefx set showReadyMessage on');
  assert.equal(game.fxState().settings.showReadyMessage, true);
  const again = createSandbox({ state: { PageFX: game.fxState() } });
  again.ready();
  const card = again.lastChat();
  assert.match(card, /PageFX 2\.1\.0 is ready\./);
  assert.match(card, /href="!pagefx set showReadyMessage off" style="[^"]*">Hide at load</);
  again.command('!pagefx set showReadyMessage off');
  assert.equal(again.fxState().settings.showReadyMessage, false);
});

test('version 1 tokens taken over are reported even when the ready card is off', () => {
  const game = createSandbox();
  game.ready();
  const saved = JSON.parse(JSON.stringify(game.fxState()));
  const fresh = createSandbox({ state: {} });
  fresh.add('graphic', {
    name: 'PageFX',
    _pageid: 'page1',
    layer: 'gmlayer',
    left: 70,
    top: 70,
    gmnotes: 'burn-fire',
  });
  fresh.ready();
  assert.match(fresh.lastChat(), /Took over 1 effect/);
  assert.match(fresh.lastChat(), /is installed/);
  assert.ok(saved.notices.installed);
});

test('One-Click checkbox: ticked turns the ready card on, unticked ("") off again', () => {
  const globalconfig = { pagefx: { showReadyMessage: 'true' } };
  const game = createSandbox({ globalconfig });
  game.ready();
  assert.equal(game.fxState().settings.showReadyMessage, true);
  globalconfig.pagefx = { showReadyMessage: '' };
  const again = createSandbox({ state: { PageFX: game.fxState() }, globalconfig });
  again.ready();
  assert.equal(again.fxState().settings.showReadyMessage, false);
});

test('the settings card has the ready message switch', () => {
  const game = createSandbox();
  game.ready();
  game.command('!pagefx settings');
  assert.match(game.lastChat(), /Show the ready message at load/);
  assert.match(game.lastChat(), /href="!pagefx set showReadyMessage on --settings"/);
});

test('confirmations are one-line messages, not cards', () => {
  const game = createSandbox();
  const token = game.add('graphic', {
    name: 'Rain',
    _pageid: 'page1',
    layer: 'objects',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
  });
  game.ready();
  game.command('!pagefx create', [token]);
  const line = game.chat.find((c) => /New effects: 1/.test(c.text)).text;
  assert.match(line, /^\/w (gm|"The GM") <div style="[^"]*border-left:3px solid #b388ff/);
  assert.doesNotMatch(line, /font-variant:small-caps/);
});

test('Help handout: languages table is Code | Language | Native name, and each code is a switch button', () => {
  const game = createSandbox();
  game.ready();
  const help = notes(game, 'PageFX - Help');
  assert.match(help, /Click a code to switch to that language\./);
  assert.match(help, /<th[^>]*>Code<\/th><th[^>]*>Language<\/th><th[^>]*>Native name<\/th>/);
  assert.match(
    help,
    /<a href="!pagefx set language fr" style="[^"]*#26303c[^"]*white-space:nowrap;"><img[^>]*>fr<\/a>/
  );
  assert.match(
    help,
    /<a href="!pagefx set language en-US" style="[^"]*#6a0dad[^"]*white-space:nowrap;">/
  );
  game.command('!pagefx set language fr');
  const fr = notes(game, 'PageFX - Help');
  assert.match(fr, /<a href="!pagefx set language fr" style="[^"]*#6a0dad/);
});

test('Help handout: how-to video, recipes and aiming; no icon in the header', () => {
  const game = createSandbox();
  game.ready();
  const help = notes(game, 'PageFX - Help');
  assert.match(help, /https:\/\/youtu\.be\/_Y1FTAT8_As/);
  assert.match(help, /PageFX\/recipes/);
  assert.match(help, /Aiming and Anchors/);
  assert.match(help, /PageFX\.setTarget/);
  assert.match(help, /showReadyMessage/);
  assert.doesNotMatch(help, /<img src="https:\/\/files\.d20\.io/);
  const handout = game.ofType('handout').find((h) => h.get('name') === 'PageFX - Help');
  assert.match(handout.get('avatar'), /o-2KBIgum0flCxdYDGD2GQ\/thumb\.webp/);
});

test('buttons line up: each fills an equal grid cell or the fixed-width column of a settings row', () => {
  const game = createSandbox();
  const token = game.add('graphic', {
    name: 'Storm',
    _pageid: 'page1',
    layer: 'objects',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
  });
  game.ready();
  for (const cmd of [
    '!pagefx create',
    '!pagefx fx beam-fire',
    '!pagefx trigger add round fire',
    '!pagefx edit',
    '!pagefx menu',
    '!pagefx presets',
    '!pagefx settings',
    '!pagefx status',
    '!pagefx set showReadyMessage on',
  ]) {
    game.command(cmd, [token]);
  }
  const html = game.chat.map((c) => c.text);
  for (const h of game.ofType('handout')) {
    html.push(h.get('notes'));
  }
  let buttons = 0;
  for (const text of html) {
    assert.doesNotMatch(text, /%%button-lines/, 'every button height is filled in');
    for (const [, style] of text.matchAll(/<a href="![^"]*" style="([^"]*)"/g)) {
      buttons += 1;
      assert.match(style, /display:block/, `button sized by its cell: ${style}`);
      assert.doesNotMatch(style, /display:inline-block/);
      assert.doesNotMatch(style, /text-overflow|ellipsis/, 'labels wrap; never cut short');
    }
    // The cell draws the button; one height for every button in the card.
    const heights = [...text.matchAll(/<td[^>]*border-radius:3px[^"]*height:([\d.]+em)/g)].map(
      (m) => m[1]
    );
    assert.ok(new Set(heights).size <= 1, `one button height per card: ${[...new Set(heights)]}`);
    // Grid rows: equal columns.
    for (const [, row] of text.matchAll(/<tr>((?:<td[^>]*width:[\d.]+%[^>]*>.*?<\/td>)+)<\/tr>/g)) {
      const widths = [...row.matchAll(/<td[^>]*width:([\d.]+)%/g)].map((m) => m[1]);
      assert.equal(new Set(widths).size, 1, `equal columns: ${widths}`);
    }
  }
  assert.ok(buttons > 40, `found ${buttons} buttons`);

  const settings = game.chat.find((c) => c.text.includes('!pagefx set language ?{')).text;
  const rowButtons = settings.match(/width:120px"><table /g) || [];
  assert.equal(rowButtons.length, 5, 'every setting has its button in the right-hand column');
  assert.match(
    settings,
    /<td colspan="2" style="[^"]*"><table [^>]*><tr><td [^>]*><a href="!pagefx menu"/
  );
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
  const game = createSandbox();
  const token = game.add('graphic', {
    name: '',
    _pageid: 'page1',
    layer: 'objects',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
  });
  game.ready();
  for (const cmd of [
    '!pagefx create',
    '!pagefx fx beam-fire',
    '!pagefx target nearest',
    '!pagefx edit',
    '!pagefx fx bogus-colour',
    '!pagefx menu',
    '!pagefx presets',
    '!pagefx settings',
    '!pagefx status',
    '!pagefx help',
    '!pagefx set showReadyMessage on',
    '!pagefx nonsense',
    '!pagefx fire',
  ]) {
    game.command(cmd, [token]);
  }
  const html = game.chat.map((c) => c.text.replace(/^\/w (gm|"[^"]*") /, ''));
  for (const h of game.ofType('handout')) {
    html.push(h.get('notes'));
  }
  assert.ok(html.length > 12);
  for (const text of html) {
    const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
    assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
    assert.match(first[2], /background(-color|-image)?:/, text.slice(0, 120));
    assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
  }
});
