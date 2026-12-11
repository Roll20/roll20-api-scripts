// Right-to-left languages (Hebrew): what a GM sees in chat and in the handouts.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { keepCodeLtr } from '../src/i18n.js';
import { createSandbox, furnish } from './roll20-stub.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

// Commands that between them send every kind of message.
const COMMANDS = [
  '', // the main menu
  'help',
  'settings',
  'pages',
  'history',
  'page', // a one-line message
  'zoom 2',
  'history',
  'undo',
  'dance', // an error
  'size 10 10 --ids nope',
  'calibrate 3',
  'set keepTokenSize on',
  'journal rebuild',
];

/**
 * Runs the commands in a language.
 *
 * @param {string} language Locale code.
 * @returns {{html: string[], notes: string[]}} The messages and the handouts.
 */
function speak(language) {
  const game = createSandbox();
  const o = furnish(game, 'page1');
  game.ready();
  game.command(`!resizer set language ${language}`);
  const html = [];
  for (const c of COMMANDS) {
    game.clearChat();
    game.command(`!resizer ${c}`, [o.map]);
    assert.ok(game.chat.length > 0, `"${c}" answers`);
    html.push(...game.chat.map((m) => m.text));
  }
  return { html, notes: game.ofType('handout').map((h) => h.get('notes')), game, o };
}

/**
 * Marks the pieces kept left to right, and drops the other tags.
 *
 * @param {string} text Hebrew text.
 * @returns {string} Text with ⟦…⟧ round each piece.
 */
function marked(text) {
  return keepCodeLtr(text, 'he').replaceAll(
    new RegExp(`<span style="${LTR}">([^<]*)</span>`, 'g'),
    '⟦$1⟧'
  );
}

describe('in Hebrew', () => {
  test('every card, line and error runs right to left', () => {
    for (const html of speak('he').html) {
      const box = /<div style="([^"]*)"/.exec(html)[1];
      assert.match(box, /;direction:rtl;text-align:right;$/, html.slice(0, 200));
    }
  });

  test('a warning runs right to left', () => {
    const { game, o } = speak('he');
    o.sketch.set('points', 'not points');
    game.command('!resizer zoom 2');
    const warning = game.chat.map((m) => m.text).find((m) => /לא ניתן היה לקרוא/.test(m));
    assert.match(warning, /<div style="[^"]*;direction:rtl;text-align:right;">/);
  });

  test('sizes, commands and options stay left to right, and links are left alone', () => {
    const { html } = speak('he');
    const all = html.join('\n');
    for (const piece of ['2100 × 1400 px', '30 × 20', '×2', '!resizer help', '--keep-ratio']) {
      assert.ok(all.includes(`<span style="${LTR}">${piece}</span>`), piece);
    }
    assert.ok(all.includes('calibrate --cell &lt;px&gt;</span>'), 'a command with its option');
    assert.ok(all.includes(`<code style="${LTR}">!resizer size &lt;width&gt;`));
    assert.doesNotMatch(all, /="[^"]*<span/, 'no link is broken');
    assert.match(all, /href="!resizer settings"/);
  });

  test('the gap beside a setting is on the side of its button', () => {
    const settings = speak('he').html[2];
    assert.match(settings, /padding:0 0 0 6px">שפה</);
  });

  test('a flag keeps its distance from the language beside it', () => {
    const { html, notes } = speak('he');
    for (const text of [html[2], notes[0]]) {
      assert.match(text, /margin-left:4px;" \/>/);
      assert.doesNotMatch(text, /margin-right:4px/);
    }
  });

  test('the handouts keep code left to right, and line headings up with their columns', () => {
    const [help, deck] = speak('he').notes;
    assert.ok(help.includes(`${LTR}">Resizer.zoomPage(pageId, factor, options)</span>`));
    assert.ok(help.includes(`${LTR}">!resizer pages | pick &lt;page&gt;|all|none</span>`));
    assert.ok(help.includes(`<span style="${LTR}">--pages Town, Docks</span>`));
    for (const [, style] of help.matchAll(/<th style="([^"]*)"/g)) {
      assert.match(style, /direction:rtl;text-align:right;$/);
    }
    assert.ok(deck.includes(`<span style="${LTR}">×2</span>`));
    for (const notes of [help, deck]) {
      assert.match(notes, /^<div style="[^"]*direction:rtl;text-align:right;"/);
      assert.doesNotMatch(notes, /="[^"]*<span/);
    }
  });

  test('a piece kept left to right has the words that belong to it, and no more', () => {
    for (const [text, expected] of [
      ['הקלידו !resizer help לרשימה', 'הקלידו ⟦!resizer help⟧ לרשימה'],
      ['(או --ids id1,id2).', '(או ⟦--ids id1,id2⟧).'],
      ['ב-calibrate --cell &lt;px&gt;.', 'ב-⟦calibrate --cell &lt;px&gt;⟧.'],
      ['של 35 px; כעת', 'של ⟦35 px⟧; כעת'],
      ['עמוד Hex (V): 5 ft', 'עמוד ⟦Hex (V)⟧: ⟦5 ft⟧'],
      ['(30 × 20 משבצות)', '(⟦30 × 20⟧ משבצות)'],
      ['3 או 3 2', '3 או ⟦3 2⟧'],
      // These already come out right
      ['ציורי Jumpgate ו-Legacy, 150%, 1/2', 'ציורי Jumpgate ו-Legacy, 150%, 1/2'],
      ['&quot;klingon&quot; אינו ערך', '&quot;klingon&quot; אינו ערך'],
      ['Resizer - הגדרות', 'Resizer - הגדרות'],
    ]) {
      assert.equal(marked(text), expected);
    }
  });
});

test('other languages get no direction at all', () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const { html, notes } = speak(language);
    for (const text of [...html, ...notes]) {
      assert.doesNotMatch(text, /direction:|unicode-bidi/, language);
    }
  }
});
