// Tests of the chat cards and handouts in Hebrew, the one language written
// from right to left.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createGrid, hexToPixel } from '../src/grid.js';
import { TRANSLATIONS } from '../src/locales/index.js';
import { createSandbox } from './roll20-stub.mjs';

const GRID = createGrid({ gridType: 'hex', jumpgate: true });
const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
const MARK = String.fromCodePoint(0x200e);

/** Adds a drawn square to cover with hexes. */
function drawSquare(api, size) {
  return api.add('pathv2', {
    _pageid: 'page1',
    layer: 'objects',
    shape: 'rec',
    points: `[[0,0],[${size},${size}]]`,
    x: size / 2,
    y: size / 2,
  });
}

/** Starts a game in a language, with hexes on its page and a token on one. */
function game(language) {
  const api = createSandbox();
  api.ready();
  api.command(`!hexploration set language ${language}`);
  api.command('!hexploration fill', [drawSquare(api, 600)]);
  const [left, top] = hexToPixel(GRID, 3, 3);
  const token = api.add('graphic', {
    _pageid: 'page1',
    _subtype: 'token',
    layer: 'objects',
    left,
    top,
    width: 70,
    height: 70,
    name: 'Hero',
    statusmarkers: '',
  });
  return { api, token };
}

/** Runs a command and returns the message it ends with. */
function reply(api, command, selected) {
  const before = api.chat.length;
  api.command(`!hexploration ${command}`.trim(), selected);
  assert.ok(api.chat.length > before, `${command} answers`);
  return api.lastChat();
}

const COMMANDS = [
  '',
  'help',
  'set',
  'set language',
  'set fillColor #ff0000',
  'set fillColor zz!',
  'page',
  'status',
  'dance',
  'fill',
  'reset page',
  'rescan',
];

/** Every message those commands send, a discovery, and the ready card. */
function messages(language) {
  const { api, token } = game(language);
  const from = api.chat.length;
  COMMANDS.forEach((command) => reply(api, command));
  reply(api, 'name Cave of Doom!', [token]);
  reply(api, 'reveal', [token]);
  reply(api, 'set showReadyMessage on');
  const again = createSandbox({ state: api.sandbox.state });
  again.ready();
  const html = [...api.chat.slice(from), ...again.chat].map((m) => m.text);
  assert.ok(html.length >= COMMANDS.length + 4);
  return html;
}

/** A handout's notes. */
function notes(api, name) {
  return api.ofType('handout').find((h) => h.attrs.name === name).attrs.notes;
}

describe('in Hebrew', () => {
  it('every card, line, warning and error runs right to left', () => {
    const noForeground = createSandbox({ foreground: false });
    noForeground.ready();
    noForeground.command('!hexploration set language he');
    const warning = reply(noForeground, 'fill', [drawSquare(noForeground, 300)]);
    for (const html of [...messages('he'), warning]) {
      const box = /<div style="([^"]*)"/.exec(html)[1];
      assert.match(box, /direction:rtl;text-align:right;$/, html.slice(0, 200));
    }
  });

  it('values and buttons sit on the left, opposite their labels', () => {
    const { api } = game('he');
    const status = reply(api, 'status');
    assert.match(status, /<td style="text-align:left;width:50%/);
    assert.doesNotMatch(status, /<td style="text-align:right/);
    const settings = reply(api, 'set');
    assert.match(settings, /padding-left:4px;border:none">[^<]*[א-ת]/);
    assert.doesNotMatch(settings, /padding-right:4px;border:none/);
  });

  it('commands stay left to right, and the links of buttons are left alone', () => {
    const { api } = game('he');
    const span = `<span style="${LTR}">!hexploration help</span>`;
    assert.ok(reply(api, 'dance').includes(span));
    const help = reply(api, 'help');
    assert.match(help, /word-break:break-word;direction:ltr;text-align:right">[^\n]*&lt;name&gt;/);
    const menu = reply(api, '');
    assert.match(menu, /href="!hexploration fill"/);
    assert.doesNotMatch(menu + help, /="[^"]*<span/);
  });

  it('colours and English names keep their punctuation in place', () => {
    const { api, token } = game('he');
    api.command('!hexploration set fillColor #ff0000');
    const changed = api.chat.find((m) => m.text.includes('#ff0000')).text;
    assert.ok(changed.includes(`${MARK}#ff0000${MARK}`), changed);
    assert.match(reply(api, 'set'), /;direction:ltr"><span[^>]*><\/span>#ff0000<\/a>/);
    const named = reply(api, 'name Cave of Doom!', [token]);
    assert.ok(named.includes(`&quot;${MARK}Cave of Doom!${MARK}&quot;`), named);
    api.command('!hexploration reveal', [token]);
    const found = api.chat.find((m) => m.text.includes('>Cave of Doom!<')).text;
    assert.match(found, /;direction:ltr">Cave of Doom!</);
  });

  it('Hebrew names and labels are left to run right to left', () => {
    const { api, token } = game('he');
    const named = reply(api, 'name מערה', [token]);
    assert.ok(named.includes('&quot;מערה&quot;'), named);
    api.command('!hexploration reveal', [token]);
    const found = api.chat.find((m) => m.text.includes('>מערה<')).text;
    assert.match(found, /font-size:1\.1em">מערה</);
    assert.match(reply(api, ''), /overflow-wrap:anywhere">[א-ת]/);
  });

  it("a language's flag stays at the left of its code", () => {
    const { api } = game('he');
    const links = reply(api, 'set language').match(/<a [^>]*><img/g);
    assert.equal(links.length, 24);
    for (const link of links) {
      assert.match(link, /direction:ltr"><img$/);
    }
  });

  it('the handouts follow, with commands left to right', () => {
    const { api } = game('he');
    const help = notes(api, `Hexploration - ${TRANSLATIONS.he.buttons.help}`);
    assert.match(help, /^<div style="[^"]*direction:rtl;text-align:right;">/);
    assert.ok(help.includes(`<span style="${LTR}">!hexploration set</span>`));
    assert.ok(help.includes(`<span style="${LTR}">rgba(0,0,0,0.8)</span>`));
    const headings = help.match(/<th style="[^"]*"/g);
    assert.ok(headings.length > 5);
    assert.ok(headings.every((th) => th.endsWith('text-align:right;"')));
    const deck = notes(api, `Hexploration - ${TRANSLATIONS.he.buttons.deck}`);
    assert.match(deck, /margin:0 8px 4px 0;/);
    assert.doesNotMatch(help + deck, /="[^"]*<span/);
  });
});

describe('in other languages', () => {
  it('there is no direction at all', () => {
    for (const language of ['en-US', 'fr', 'ja']) {
      const { api } = game(language);
      const handouts = api.ofType('handout').map((h) => h.attrs.notes);
      for (const html of [...messages(language), ...handouts]) {
        assert.doesNotMatch(html, /direction:|unicode-bidi|‎/, language);
      }
    }
  });
});
