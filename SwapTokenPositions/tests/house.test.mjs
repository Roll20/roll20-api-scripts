// The house look shared by MidNiteShadow7's Mods: the welcome and ready cards,
// the handouts, One-Click options, colours and right-to-left languages.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, test } from 'node:test';

import { DEFAULT_SETTINGS, SCRIPT_NAME, USEROPTIONS } from '../src/constants.js';
import de from '../src/locales/locale/de.js';
import { createSandbox } from './roll20-stub.mjs';

const { version } = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url)));
const config = JSON.parse(fs.readFileSync(new URL('../script.json', import.meta.url)));

/** Starts the Mod again with the state of an earlier game. */
function restart(game, options = {}) {
  const again = createSandbox({ ...options, state: game.sandbox.state });
  again.ready();
  return again;
}

const handout = (game, name) =>
  game.ofType('handout').find((h) => h.get('name') === `SwapTokenPositions - ${name}`);

describe('welcome and ready cards', () => {
  test('a new install gets the welcome card with Menu, Command Deck, Help and Settings', () => {
    const game = createSandbox();
    game.ready();
    assert.equal(game.chat.length, 1);
    const chat = game.lastChat();
    assert.ok(chat.startsWith('/w gm '));
    assert.ok(chat.includes(`SwapTokenPositions ${version} is ready.`));
    assert.match(chat, /href="!swap-tokens --menu"/);
    assert.match(chat, />Command Deck</);
    assert.match(chat, /href="http:\/\/journal\.roll20\.net\/handout\/[^"]+"[^>]*>Help</);
    assert.match(chat, /href="!swap-tokens --settings"/);
    assert.match(chat, /Show the ready message at load/);
  });

  test('every later start is quiet', () => {
    const game = createSandbox();
    game.ready();
    const second = restart(game);
    assert.equal(second.allChat(), '');
    assert.equal(restart(second).allChat(), '');
  });

  test('an upgrade from 2.1.0 keeps its settings, welcomes the GM once, then stays quiet', () => {
    const old = { version: '2.1.0', originFx: 'nova-fire', travelTime: 2, tokenInputUsers: ['p1'] };
    const game = createSandbox({ state: { SwapTokenPositions: old } });
    game.ready();
    assert.equal(game.chat.length, 1);
    assert.equal(game.saved().originFx, 'nova-fire');
    assert.equal(game.saved().travelTime, 2);
    assert.deepEqual([...game.saved().tokenInputUsers], ['p1']);
    assert.equal(game.saved().version, version);
    assert.equal(restart(game).allChat(), '');
  });

  test('the ready card comes back at each start while its setting is on, with Hide at load', () => {
    const game = createSandbox();
    game.ready();
    game.command('!swap-tokens --set showReadyMessage on');
    const again = restart(game);
    assert.equal(again.chat.length, 1);
    assert.match(again.lastChat(), /--set showReadyMessage off"[^>]*>Hide at load</);
    assert.doesNotMatch(again.lastChat(), /Command Deck/);
    again.command('!swap-tokens --set showReadyMessage off');
    assert.equal(restart(again).allChat(), '');
  });
});

describe('One-Click options', () => {
  const start = (useroptions, state = {}) => {
    const game = createSandbox({ state, globalconfig: { swaptokenpositions: useroptions } });
    game.ready();
    return game;
  };

  test('script.json offers every option the Mod reads, with the same defaults', () => {
    assert.equal(config.version, version);
    assert.equal(config.name, 'SwapTokenPositions');
    const options = Object.fromEntries(config.useroptions.map((o) => [o.name, o]));
    assert.deepEqual(Object.keys(options).sort(), Object.keys(USEROPTIONS).sort());
    const game = start(
      Object.fromEntries(
        config.useroptions.map((o) => [o.name, o.type === 'checkbox' ? '' : o.default])
      )
    );
    for (const key of Object.values(USEROPTIONS)) {
      assert.equal(game.saved()[key], DEFAULT_SETTINGS[key], key);
    }
  });

  test('options set the look of swaps, the language and the ready card', () => {
    const { saved } = start({
      'origin-fx': 'nova-fire',
      'travel-time': '1.5',
      language: 'fr',
      showReadyMessage: 'true',
    });
    assert.equal(saved().originFx, 'nova-fire');
    assert.equal(saved().travelTime, 1.5);
    assert.equal(saved().language, 'fr');
    assert.equal(saved().showReadyMessage, true);
  });

  test('a change made in chat survives a restart, until the option changes too', () => {
    const game = start({ 'origin-fx': 'nova-fire', showReadyMessage: 'true' });
    game.command('!swap-tokens --set originFx nova-holy');
    const { state } = game.sandbox;
    const same = start({ 'origin-fx': 'nova-fire', showReadyMessage: 'true' }, state);
    assert.equal(same.saved().originFx, 'nova-holy');
    const changed = start({ 'origin-fx': 'nova-acid', showReadyMessage: '' }, state);
    assert.equal(changed.saved().originFx, 'nova-acid');
    assert.equal(changed.saved().showReadyMessage, false);
  });

  test('settings saved before 2.2.0 win over options that were never read', () => {
    const game = start(
      { 'origin-fx': 'none', 'travel-fx': 'beam-fire' },
      { SwapTokenPositions: { originFx: 'nova-holy' } }
    );
    assert.equal(game.saved().originFx, 'nova-holy');
    assert.equal(game.saved().travelFx, 'beam-fire');
  });

  test('options of an unexpected shape are ignored', () => {
    assert.equal(start('odd').saved().originFx, 'none');
    assert.equal(
      start({ useroptions: { 'origin-fx': 'nova-acid' } }).saved().originFx,
      'nova-acid'
    );
    assert.equal(start({ 'origin-fx': 'klingon' }).saved().originFx, 'none');
  });
});

describe('handouts', () => {
  test('Help and the Command Deck are written at start and describe this version', () => {
    const game = createSandbox();
    game.ready();
    assert.equal(game.ofType('handout').length, 2);
    const help = handout(game, 'Help').get('notes');
    assert.ok(help.includes(version));
    assert.match(help, /<th[^>]*>Code<\/th><th[^>]*>Language<\/th><th[^>]*>Native name<\/th>/);
    assert.match(help, /--preset portal/);
    assert.match(handout(game, 'Command Deck').get('notes'), /href="!swap-tokens --preset portal"/);
  });

  test('a start updates the handouts and drops copies, and --rebuild-handouts rewrites them', () => {
    const game = createSandbox();
    game.add('handout', { name: 'SwapTokenPositions - Help', notes: 'old' });
    game.add('handout', { name: 'SwapTokenPositions - Help', notes: 'older' });
    game.ready();
    assert.equal(game.ofType('handout').length, 2);
    handout(game, 'Help').set('notes', 'stale');
    game.command('!swap-tokens --rebuild-handouts');
    assert.match(game.lastChat(), /handouts were rebuilt/);
    assert.notEqual(handout(game, 'Help').get('notes'), 'stale');
  });

  test('a language change renames the same handouts and highlights its button', () => {
    const game = createSandbox();
    game.ready();
    const ids = game.ofType('handout').map((h) => h.id);
    game.command('!swap-tokens --set language de');
    assert.deepEqual(
      game.ofType('handout').map((h) => h.id),
      ids
    );
    const notes = handout(game, de.names.help).get('notes');
    assert.match(notes, /--set language de" style="background:#5b21b6/);
    assert.match(notes, /--set language fr" style="background:#26303c/);
  });

  test('a handout that cannot be written does not stop the Mod', () => {
    const game = createSandbox();
    game.sandbox.createObj = () => {
      throw new Error('full');
    };
    game.ready();
    assert.match(game.logs.join('\n'), /could not write the handouts: full/);
    assert.match(game.lastChat(), /--rebuild-handouts"/);
    game.command('!swap-tokens', [game.hero, game.goblin]);
    assert.equal(game.hero.get('left'), 350);
  });
});

/** Runs commands that between them send every kind of message. */
function speak(language) {
  const game = createSandbox();
  game.ready();
  game.command(`!swap-tokens --set language ${language}`);
  for (const options of [
    '--menu',
    '--settings',
    '--help',
    '--preset none',
    '--preset klingon',
    '--duration 0',
    '--check-settings',
    '--rebuild-handouts',
  ]) {
    game.command(`!swap-tokens ${options}`, [game.hero, game.goblin]);
  }
  return game;
}

test('cards show the Mod icon in their header, and handouts as their Journal icon', () => {
  const icon = 'https://files.d20.io/images/506991623/BH2mS8qE4wD85KEe_iGazQ/thumb.webp';
  const game = createSandbox();
  game.add('handout', { name: 'SwapTokenPositions - Help', avatar: '' });
  game.ready();
  assert.ok(game.lastChat().includes(`<img src="${icon}"`));
  const handouts = game.ofType('handout');
  assert.equal(handouts.length, 2);
  for (const h of handouts) {
    assert.equal(h.get('avatar'), icon, h.get('name'));
    assert.ok(!h.get('notes').includes(icon), 'not repeated in the handout itself');
  }
});

describe('colours and direction', () => {
  test('every message and handout sets its own background and text colour', () => {
    const game = speak('en-US');
    const html = [
      ...game.chat.map((m) => m.text.replace(/^\/w (gm|"[^"]*") /, '')),
      ...game.ofType('handout').map((h) => h.get('notes')),
    ];
    assert.ok(html.length > 10);
    for (const text of html) {
      const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
      assert.ok(first, text.slice(0, 80));
      assert.match(first[2], /background(-color)?:/);
      assert.match(first[2], /(^|;)color:/);
    }
  });

  test('in Hebrew everything runs right to left, and commands stay left to right', () => {
    const game = speak('he');
    for (const { text } of game.chat.slice(1)) {
      assert.match(/<div style="([^"]*)"/.exec(text)[1], /direction:rtl;text-align:right;/);
      assert.doesNotMatch(text, /="[^"]*<span/, 'no link is broken');
    }
    for (const h of game.ofType('handout')) {
      assert.match(h.get('notes'), /^<div style="[^"]*direction:rtl/);
      assert.doesNotMatch(h.get('notes'), /="[^"]*<span/);
    }
    assert.match(
      game.allChat() + game.ofType('handout')[0].get('notes'),
      /direction:ltr[^"]*">!swap-tokens --menu/
    );
  });

  test('left-to-right languages get no direction', () => {
    for (const language of ['en-US', 'fr', 'ja']) {
      const game = speak(language);
      assert.doesNotMatch(game.allChat(), /direction:/, language);
    }
  });
});

test('the source keeps its name for the build to fill in', () => {
  assert.equal(SCRIPT_NAME, '__SCRIPT_NAME__');
});
