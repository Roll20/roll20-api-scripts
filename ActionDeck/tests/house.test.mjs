// Tests for the house look shared by MidNiteShadow7's Mods: the welcome and
// ready cards, the show/hide setting and its One-Click checkbox, the Mod icon,
// the language buttons in the Help handout, and colours that read in Roll20's
// light and dark themes.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALE_DEFINITIONS } from '../src/locales/metadata.js';
import { t } from '../src/i18n.js';
import EN_US from '../src/locales/locale/en-US.js';
import { createDeck, start } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const ICON = '/images/506991420/7OQwJKQXeUh95nIK-8v5dA/';

const helpNotes = (api) =>
  api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Help')
    .get('notes');

test('the first start shows the welcome card once, and later starts show nothing', () => {
  const api = createSandbox();
  api.ready();
  const welcome = api.allChat();
  assert.match(welcome, /is installed/);
  assert.match(welcome, /!actiondeck create/);
  assert.match(welcome, /Show the ready message at load/);
  assert.equal(api.deckState().notices.installed, true);
  const again = createSandbox({ state: api.sandbox.state });
  again.ready();
  assert.doesNotMatch(again.allChat(), /is installed|is ready\./);
});

test('a game that already had ActionDeck does not see the welcome card', () => {
  const api = createSandbox({ state: { ActionDeck: { settings: {}, decks: {} } } });
  api.ready();
  assert.doesNotMatch(api.allChat(), /is installed/);
});

test('the ready card shows at load when the setting is on, with Hide at load', () => {
  const api = start();
  api.command('!actiondeck set showReadyMessage on');
  assert.equal(api.deckState().settings.showReadyMessage, true);
  const again = createSandbox({ state: api.sandbox.state });
  again.ready();
  const card = again.allChat();
  assert.match(card, /ActionDeck .* is ready\./);
  assert.match(card, /http:\/\/journal\.roll20\.net\/handout\//);
  assert.match(card, /!actiondeck set showReadyMessage off/);
  again.command('!actiondeck set showReadyMessage off');
  assert.equal(again.deckState().settings.showReadyMessage, false);
  assert.equal(api.deckState().settings.showReadyMessage, false);
});

test('the setting shows in the settings card and the Help handout', () => {
  const api = start();
  api.command('!actiondeck settings');
  assert.match(api.lastChat(), /Show the ready message at load/);
  assert.match(
    api.lastChat(),
    /set showReadyMessage \?\{Show the ready message at load\|On,on\|Off,off\}/
  );
  assert.match(helpNotes(api), /showReadyMessage/);
  api.command('!actiondeck set showReadyMessage maybe');
  assert.match(api.lastChat(), /not a valid setting/);
});

test('the Help handout is in the GM journal only, and players get help in chat', () => {
  const api = start();
  const handout = api.ofType('handout').find((h) => h.get('name') === 'ActionDeck - Help');
  assert.equal(handout.get('inplayerjournals'), '');
  api.command('!actiondeck help');
  assert.match(api.lastChat(), /journal\.roll20\.net\/handout\//);
  api.command('!actiondeck help', [], 'p1');
  assert.match(api.lastChat(), /!actiondeck create/);
  assert.doesNotMatch(api.lastChat(), /journal\.roll20\.net\/handout\//);
});

test('One-Click checkboxes turn the ready message on, and an unticked box turns it off', () => {
  const globalconfig = { actiondeck: { showReadyMessage: 'true' } };
  const api = createSandbox({ globals: { globalconfig } });
  api.ready();
  assert.equal(api.deckState().settings.showReadyMessage, true);
  globalconfig.actiondeck = { showReadyMessage: '' };
  const again = createSandbox({ state: api.sandbox.state, globals: { globalconfig } });
  again.ready();
  assert.equal(again.deckState().settings.showReadyMessage, false);
  // A change in chat is kept while the One-Click option stays the same.
  again.command('!actiondeck set showReadyMessage on');
  const third = createSandbox({ state: again.sandbox.state, globals: { globalconfig } });
  third.ready();
  assert.equal(third.deckState().settings.showReadyMessage, true);
});

test('every chat card shows the ActionDeck icon in its header', () => {
  const api = start();
  api.command('!actiondeck');
  assert.match(
    api.lastChat(),
    new RegExp(`<img src="https://files\\.d20\\.io${ICON}thumb\\.webp"`)
  );
});

test('the Languages table starts with the code, which switches the language', () => {
  const api = start();
  const notes = helpNotes(api);
  const table = notes.slice(notes.lastIndexOf('<table'));
  const headings = [...table.matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map((m) => m[1]);
  assert.deepEqual(headings, ['Code', 'Language', 'Own name']);
  assert.match(
    table,
    /<td[^>]*><a href="!actiondeck set language fr"[^>]*><img[^>]*>fr<\/a><\/td><td[^>]*>French<\/td>/
  );
  assert.match(notes, /click a code to switch/);
  api.command('!actiondeck set language fr');
  assert.equal(api.deckState().settings.language, 'fr');
  // The language in use has the primary look.
  const after = helpNotes(api);
  assert.match(after, /href="!actiondeck set language fr" style="background:#6a0dad/);
  assert.match(after, /href="!actiondeck set language de" style="background:#26303c/);
});

test('buttons are the same size and line up in cards and handouts', () => {
  const api = start();
  createDeck(api);
  // Each button is a one-cell table of a set height (Blood and Honor's method)
  // inside a cell of a fixed width, all without Roll20's handout frame.
  const buttonCells = (html) =>
    [
      ...html.matchAll(
        /<td(?: colspan="\d+")? style="padding:0;border:none;vertical-align:middle(?:;width:([^"]+))?"><table style="[^"]*border:none"><tr><td style="(background:[^"]*)"><a /g
      ),
    ].map((m) => ({
      height: /height:([^;"]+)/.exec(m[2])?.[1],
      width: m[1],
    }));
  // Settings: one fixed-width column, every button one height worked out
  // once for the card, and long values wrapped, never cut short.
  api.command('!actiondeck set deckName The very long deck handout name for {character}');
  api.command('!actiondeck settings');
  const settings = api.lastChat();
  const cells = buttonCells(settings);
  assert.ok(cells.length >= 15, `${cells.length} buttons`);
  assert.deepEqual([...new Set(cells.map((c) => c.width))], ['120px']);
  assert.equal(new Set(cells.map((c) => c.height)).size, 1);
  assert.match(settings, />The very long deck handout name for \{character\}<\/a>/);
  assert.doesNotMatch(settings, /…/);
  api.command('!actiondeck set deckName ActionDeck - {character}');
  // Main menu and a deck in chat: equal columns, one height per grid.
  api.command('!actiondeck');
  const grid = buttonCells(api.lastChat()).filter((c) => c.width === '50.00%');
  assert.ok(grid.length >= 4);
  assert.equal(new Set(grid.map((c) => c.height)).size, 1);
  api.command('!actiondeck show kon');
  assert.match(api.lastChat(), /table-layout:fixed/);
  assert.doesNotMatch(api.lastChat(), /display:inline-block;margin:1px 2px/);
  // Deck handout and Help handout: one width for every button.
  const deck = api.ofType('handout').find((h) => h.get('name') === 'ActionDeck - Kon');
  const deckWidths = [...deck.get('notes').matchAll(/<a [^>]*style="[^"]*width:([^;"]+)/g)].map(
    (m) => m[1]
  );
  assert.ok(deckWidths.length > 2);
  assert.deepEqual([...new Set(deckWidths.slice(0, -1))], ['4.4em']);
  const codes = [
    ...helpNotes(api).matchAll(/href="!actiondeck set language [^"]+" style="[^"]*width:([^;"]+)/g),
  ];
  assert.ok(codes.length >= 24);
  assert.deepEqual([...new Set(codes.map((m) => m[1]))], ['5.6em']);
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
  const api = start();
  createDeck(api);
  api.command('!actiondeck');
  api.command('!actiondeck help');
  api.command('!actiondeck settings');
  api.command('!actiondeck deck kon');
  api.command('!actiondeck add kon');
  api.command('!actiondeck show kon');
  api.command('!actiondeck shared');
  api.command('!actiondeck pack list');
  api.command('!actiondeck templates');
  api.command('!actiondeck set nonsense x');
  api.command('!actiondeck set showReadyMessage on');
  const again = createSandbox({ state: api.sandbox.state });
  again.ready();
  const html = [...api.chat, ...again.chat]
    .map((c) => c.text)
    .filter((text) => /^\/w /.test(text) || /^<div/.test(text))
    .map((text) => text.replace(/^\/w (gm|"[^"]*") /, ''));
  for (const handout of api.ofType('handout')) {
    html.push(handout.get('notes'));
  }
  assert.ok(html.length > 10);
  for (const text of html) {
    const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
    assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
    assert.match(first[2], /background(-color)?:/, text.slice(0, 120));
    assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
  }
});

/**
 * What a reader sees of some HTML: the text between its tags, with every entity turned back.
 *
 * @param {string} html HTML.
 * @returns {string} Text.
 */
const shownText = (html) =>
  html
    .replaceAll(/<[^>]*>/g, '')
    .replaceAll(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&');

test('help in chat shows every description whole, in every language', () => {
  const api = start();
  const keys = Object.keys(EN_US.help);
  assert.ok(keys.length > 20, 'there are descriptions to look for');
  for (const { code } of LOCALE_DEFINITIONS) {
    api.command(`!actiondeck set language ${code}`);
    api.command('!actiondeck help');
    const shown = shownText(api.lastChat());
    for (const key of keys) {
      const description = t(`help.${key}`, code);
      assert.ok(shown.includes(description), `${code} ${key}: ${description}`);
    }
  }
});

const CARD_COMMANDS = [
  '',
  'help',
  'settings',
  'deck Kon',
  'show Kon',
  'add Kon',
  'add Kon rows ranged-strikes',
  'add Kon checks Skills',
  'add Kon items',
  'macros',
  'shared',
  'pack list',
  'pack load nope',
  'templates Kon',
  'template rows',
  'template reapply',
  'template master --master nope',
  'deck nobody',
  'set speakAs nobody',
];

test('no card, warning or error holds a tag that is not HTML of its own', () => {
  const api = start();
  createDeck(api);
  for (const { code } of LOCALE_DEFINITIONS) {
    api.command(`!actiondeck set language ${code}`);
    for (const command of CARD_COMMANDS) {
      api.command(`!actiondeck ${command}`.trim());
    }
  }
  const known = /^<\/?(?:a|b|br|div|hr|img|span|strong|table|td|tr)[\s>]/;
  for (const { text } of api.chat) {
    for (const [tag] of text.matchAll(/<[^>]*>?/g)) {
      assert.match(tag, known, text.slice(0, 200));
    }
  }
});
