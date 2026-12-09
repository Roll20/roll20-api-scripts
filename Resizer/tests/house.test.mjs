// The house look shared by MidNiteShadow7's Mods: the welcome and ready
// cards, the ready-message setting, language buttons and light/dark colours.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { createSandbox, furnish } from './roll20-stub.mjs';

/** Starts a game twice (install, then a sandbox restart) and returns the second. */
function restart(options = {}) {
  const first = createSandbox(options);
  first.ready();
  const again = createSandbox({ ...options, state: first.sandbox.state });
  again.ready();
  return again;
}

describe('welcome and ready cards', () => {
  test('a new install gets the welcome card with Menu, Command Deck, Help and Settings', () => {
    const game = createSandbox();
    game.ready();
    const chat = game.allChat();
    assert.match(chat, /Resizer 1\.1\.0 is ready\./);
    assert.match(chat, />Menu</);
    assert.match(chat, />Command Deck</);
    assert.match(chat, /href="http:\/\/journal\.roll20\.net\/handout\/[^"]+"[^>]*>Help</);
    assert.match(chat, /href="!resizer settings"/);
    assert.match(chat, /Show the ready message at load/);
    assert.equal(game.rState().notices.installed, true);
  });

  test('later starts are quiet while the setting is off', () => {
    const game = restart();
    assert.equal(game.allChat(), '');
  });

  test('later starts show the ready card when the setting is on, with Hide at load', () => {
    const first = createSandbox();
    first.ready();
    first.command('!resizer set showReadyMessage on');
    assert.equal(first.rState().settings.showReadyMessage, true);
    const again = createSandbox({ state: first.sandbox.state });
    again.ready();
    const chat = again.allChat();
    assert.match(chat, /Resizer 1\.1\.0 is ready\./);
    assert.match(chat, /href="!resizer set showReadyMessage off"[^>]*>Hide at load</);
    assert.doesNotMatch(chat, /Command Deck</);
    again.command('!resizer set showReadyMessage off');
    assert.equal(again.rState().settings.showReadyMessage, false);
  });

  test('an upgrade from 0.0.9 gets the welcome card with the upgrade note', () => {
    const game = createSandbox({ state: { RESIZER: { config: { command: 'rs' } } } });
    game.ready();
    assert.match(game.allChat(), /Upgraded from Resizer 0\.0\.9/);
    assert.match(game.allChat(), /href="!rs"/);
  });

  test('the settings card has the ready-message switch', () => {
    const game = createSandbox();
    game.ready();
    game.clearChat();
    game.command('!resizer settings');
    assert.match(game.lastChat(), /Show the ready message at load/);
    assert.match(game.lastChat(), /!resizer set showReadyMessage on --settings/);
  });
});

describe('One-Click useroptions', () => {
  test('the ready-message checkbox turns the setting on, and an unticked box turns it off', () => {
    const globalconfig = { resizer: { showReadyMessage: 'true' } };
    const first = createSandbox({ globalconfig });
    first.ready();
    assert.equal(first.rState().settings.showReadyMessage, true);
    globalconfig.resizer = { showReadyMessage: '' };
    const again = createSandbox({ state: first.sandbox.state, globalconfig });
    again.ready();
    assert.equal(again.rState().settings.showReadyMessage, false);
    assert.equal(again.allChat(), '');
  });
});

describe('Help handout languages', () => {
  test('Code (flag and code, a switch button) comes first, then Language and Native name', () => {
    const game = createSandbox();
    game.ready();
    const help = game.ofType('handout').find((h) => h.get('name') === 'Resizer - Help');
    const notes = help.get('notes');
    assert.match(notes, /<th[^>]*>Code<\/th><th[^>]*>Language<\/th><th[^>]*>Native name<\/th>/);
    assert.match(notes, /Click a code to switch to that language\./);
    // The language in use is the primary (teal) button; the others are dark.
    assert.match(notes, /<a href="!resizer set language en-US" style="background:#0f8a80/);
    assert.match(notes, /<a href="!resizer set language fr" style="background:#26303c/);
    assert.match(notes, /set language fr"[^>]*><img [^>]*twemoji[^>]*>fr<\/a>/);
  });

  test('a language button rebuilds the handouts with that language highlighted', () => {
    const game = createSandbox();
    game.ready();
    game.command('!resizer set language fr');
    const help = game.ofType('handout').find((h) => h.get('name') === 'Resizer - Help');
    assert.match(help.get('notes'), /<a href="!resizer set language fr" style="background:#0f8a80/);
  });
});

describe('light and dark themes', () => {
  test('every chat message and handout sets its own background and text colour', () => {
    const game = createSandbox();
    const o = furnish(game, 'page1');
    game.ready();
    game.command('!resizer set showReadyMessage on');
    game.command('!resizer', [o.map]);
    game.command('!resizer size 140 140 px', [o.hero]);
    game.command('!resizer size banana');
    game.command('!resizer zoom 2');
    game.command('!resizer history');
    game.command('!resizer pages');
    game.command('!resizer settings');
    game.command('!resizer help');
    game.command('!resizer undo');
    game.command('!resizer undo');
    game.command('!resizer nosuchcommand');
    const again = createSandbox({ state: game.sandbox.state });
    again.ready();
    const html = [game.allChat(), again.allChat()]
      .join('\n')
      .split('\n')
      .filter(Boolean)
      .map((text) => text.replace(/^\/w (gm|"[^"]*") /, ''));
    for (const h of game.ofType('handout')) {
      html.push(h.get('notes'));
    }
    assert.ok(html.length > 12, `${html.length} messages`);
    for (const text of html) {
      const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
      assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
      assert.match(first[2], /background(-color)?:/, text.slice(0, 120));
      assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
    }
  });

  test('chat cards carry the Resizer icon in their header', () => {
    const game = createSandbox();
    game.ready();
    game.clearChat();
    game.command('!resizer');
    assert.match(
      game.lastChat(),
      /<img src="https:\/\/files\.d20\.io\/images\/506991619\/[^"]+\/thumb\.webp"/
    );
  });

  test('a short confirmation is a one-line box, not a whole card', () => {
    const game = createSandbox();
    furnish(game, 'page1');
    game.ready();
    game.clearChat();
    game.command('!resizer journal rebuild');
    assert.match(game.lastChat(), /^\/w "The GM" <div style="[^"]*border-left:3px solid #3fd1c0/);
    assert.match(game.lastChat(), /handouts were rebuilt/);
  });
});
