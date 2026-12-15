// Hebrew: cards, messages and handouts read from right to left, and the
// commands, numbers and English in them stay in their own order.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { keepCodeLtr } from '../src/i18n.js';
import { createSandbox } from './roll20-stub.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

/**
 * Marks the pieces kept left to right with square brackets.
 *
 * @param {string} html HTML.
 * @returns {string} HTML.
 */
const marked = (html) =>
  keepCodeLtr(html, 'he').replace(
    /<span style="direction:ltr[^"]*">([^<]*)<\/span>/g,
    (_, text) => `⟦${text}⟧`
  );

/**
 * Starts a game in a language, with an effect aimed at a token.
 *
 * @param {string} language Locale code.
 * @returns {{game: object, ids: string, run: Function}} Sandbox, the effect's
 *   --ids, and a function that sends a command and returns the last answer.
 */
function start(language) {
  const game = createSandbox();
  const token = game.add('graphic', {
    name: 'Rain (heavy)',
    _pageid: 'page1',
    layer: 'objects',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
    gmnotes: '',
  });
  game.ready();
  game.command(`!pagefx set language ${language}`);
  game.command('!pagefx create', [token]);
  const ids = `--ids ${token.id}`;
  game.command(`!pagefx fx beam-acid ${ids}`);
  game.command(`!pagefx direction 2 -1 ${ids}`);
  const run = (command) => {
    const before = game.chat.length;
    game.command(`!pagefx ${command}`);
    assert.ok(game.chat.length > before, `${command} answers`);
    return game.lastChat();
  };
  return { game, ids, run };
}

const COMMANDS = [
  'menu',
  'settings',
  'status',
  'presets',
  'help',
  'pause',
  'null',
  'dance',
  'preset zzz',
  'trigger add x',
];

describe('in Hebrew', () => {
  test('every card, one-line message and error runs right to left', () => {
    const { game, ids, run } = start('he');
    COMMANDS.forEach(run);
    run(`edit ${ids}`);
    run(`fx burn-purple ${ids}`);
    for (const { text } of game.chat.slice(1)) {
      const box = /<div style="([^"]*)"/.exec(text)[1];
      assert.match(box, /;direction:rtl;text-align:right;$/, text.slice(0, 200));
    }
  });

  test('the spawn-limit warning runs right to left', () => {
    const { game, ids, run } = start('he');
    run('set maxSpawnsPerSecond 1');
    run(`interval 100 ${ids}`);
    game.advance(10_000);
    const warning = game.chat.find((c) =>
      c.text.includes(`">!pagefx set maxSpawnsPerSecond</span>`)
    );
    assert.ok(warning, 'a warning was sent');
    assert.match(warning.text, /direction:rtl;text-align:right;">/);
  });

  test('values sit on the left, opposite their labels', () => {
    const { run } = start('he');
    assert.match(run('status'), /<td style="text-align:left;width:50%/);
    const settings = run('settings');
    assert.match(settings, /padding-left:4px;overflow-wrap/);
    for (const card of [run('status'), settings]) {
      assert.doesNotMatch(card, /<td style="[^"]*(?:text-align:right|padding-right)/);
    }
  });

  test('commands, numbers and English names keep their order', () => {
    const { ids, run } = start('he');
    assert.ok(run('null').includes(`<span style="${LTR}">!pagefx null create</span>`));
    assert.ok(run('help').includes(`<code style="${LTR}">!pagefx fire [כמות\u200E]</code>`));
    assert.ok(run('help').includes('direction random | &lt;לרוחב\u200E&gt; &lt;למטה\u200E&gt;'));
    const card = run(`edit ${ids}`);
    assert.ok(card.includes(`<span style="${LTR}">2, -1</span>`));
    assert.ok(card.includes(`: <span style="${LTR}">Rain (heavy)</span></div>`), 'the title');
  });

  test('the commands of buttons are left alone', () => {
    const { ids, run } = start('he');
    for (const card of [run('menu'), run(`edit ${ids}`), run('settings')]) {
      assert.match(card, /href="!pagefx /);
      assert.doesNotMatch(card, /="[^"]*</);
    }
  });

  test('the handouts line up their headings and keep commands in order', () => {
    const { game } = start('he');
    const notes = (name) =>
      game
        .ofType('handout')
        .find((h) => h.get('name') === `PageFX - ${name}`)
        .get('notes');
    const help = notes('Help');
    assert.ok(help.includes(`<span style="${LTR}">!pagefx trigger add</span>`));
    assert.ok(help.includes(`<span style="${LTR}">Chinese (Traditional)</span>`));
    assert.match(help, /<th style="[^"]*text-align:right;"/);
    assert.match(help, /direction:ltr;"><img [^>]*>af</, 'flag, then code');
    for (const html of [help, notes('Command Deck')]) {
      assert.match(html, /^<div style="[^"]*direction:rtl;text-align:right;">/);
      assert.doesNotMatch(html, /="[^"]*</);
    }
  });
});

describe('keeping left-to-right text in order', () => {
  test('punctuation and brackets of the Hebrew sentence stay outside', () => {
    assert.equal(marked('השתמשו ב-!pagefx null create.'), 'השתמשו ב-⟦!pagefx null create⟧.');
    assert.equal(marked('עם (--ids), או'), 'עם ⟦(--ids)⟧, או');
    assert.equal(marked('(לדוגמה names=A;B).'), '(לדוגמה names=A;B).');
    assert.equal(marked('&quot;-1&quot; לא'), '&quot;⟦-1⟧&quot; לא');
  });

  test('placeholders, ranges and measures stay whole', () => {
    assert.equal(marked('כל 100–300 אלפיות'), 'כל ⟦100–300⟧ אלפיות');
    assert.equal(marked('15 ft מעבר'), '⟦15 ft⟧ מעבר');
    assert.equal(marked('או target area &lt;token id&gt;.'), 'או ⟦target area &lt;token id&gt;⟧.');
  });

  test('plain words, numbers and broken brackets are left alone', () => {
    for (const text of ['PageFX 2.1.0 מוכן.', 'הופעלו: 3.', 'Docks (לא פעיל)', '60 (30 כברירה)']) {
      assert.equal(keepCodeLtr(text, 'he'), text);
    }
  });

  test('code and tags are not marked twice', () => {
    assert.equal(
      keepCodeLtr('<code>!a [b]</code> עם <a href="!c [d]">x</a>', 'he'),
      `<code style="${LTR}">!a [b]</code> עם <a href="!c [d]">x</a>`
    );
  });
});

test('other languages get no right-to-left markup at all', () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const { game, ids, run } = start(language);
    COMMANDS.forEach(run);
    run(`edit ${ids}`);
    for (const { text } of game.chat) {
      assert.doesNotMatch(text, /direction:|unicode-bidi/, language);
    }
    for (const handout of game.ofType('handout')) {
      assert.doesNotMatch(handout.get('notes'), /direction:rtl|text-align:left/, language);
    }
    assert.equal(keepCodeLtr('!a [b].', language), '!a [b].');
  }
});
