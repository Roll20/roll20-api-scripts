// Aligned buttons: every button in a grid or a column of rows has the same
// width and height and lines up with its neighbours.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  alignedGrid,
  alignedRows,
  labelScale,
  parseButton,
  textLines,
  unifyButtonHeights,
  visibleText,
} from '../src/buttons.js';
import { createSandbox, furnish } from './roll20-stub.mjs';

const btn = (label, bg = '#0f8a80') =>
  `<a href="!x ${label}" style="background:${bg};color:#fff;border:1px solid ${bg};padding:2px 7px;display:inline-block;margin:1px 2px">${label}</a>`;

const prop = (style, name) => new RegExp(`(?:^|;)${name}:([^;]+)`).exec(style)?.[1];

/**
 * Every button in some HTML: its outer cell (width, colspan) and the inner
 * one-cell table's cell that draws it (height).
 */
const buttonCells = (html) =>
  [
    ...html.matchAll(
      /<td( colspan="\d+")? style="([^"]*)"><table style="([^"]*)"><tr><td style="([^"]*)"><a href/g
    ),
  ].map((m) => ({
    colspan: Boolean(m[1]),
    outer: m[2],
    inner: m[3],
    style: m[4],
    width: prop(m[2], 'width'),
    height: prop(m[4], 'height'),
  }));

/** The top-level button tables (grids and rows) in some HTML. */
const buttonTables = (html) =>
  [
    ...html.matchAll(
      /<table style="[^"]*border-spacing:(?:3px|0 3px)[^"]*">([\s\S]*?)<\/table>(?!<\/td>)/g
    ),
  ].map((m) => m[0]);

describe('aligned button helpers', () => {
  test('parseButton keeps the look on the cell and the text colour on the link', () => {
    const parts = parseButton(btn('Go'));
    assert.equal(parts.href, '!x Go');
    assert.match(parts.look, /background:#0f8a80/);
    assert.match(parts.look, /border:1px solid/);
    assert.doesNotMatch(parts.look, /display|margin|padding/);
    assert.equal(parts.text, 'color:#fff');
    assert.equal(parseButton('<b>no</b>'), null);
  });

  test('visibleText drops tags and counts an entity as one character', () => {
    assert.equal(visibleText('Tick all'), 'Tick all');
    assert.equal(visibleText('&amp;x'), '_x');
    assert.equal(visibleText('<img src="f.svg">fr'), 'fr');
  });

  test('textLines wraps by word with measured widths', () => {
    assert.equal(textLines('Tick all', 200), 1);
    assert.equal(textLines('GM and controlling players', 96), 3);
    // Shrunk to three quarters, it still takes three lines
    assert.equal(textLines('Kalibrierungsrechteckeinstellung', 60), 3);
  });

  test('a grid has equal columns, one height for every button, and a leftover spans the row', () => {
    const html = unifyButtonHeights(
      alignedGrid([btn('A'), btn('A much longer label that wraps'), btn('C')], { columns: 2 })
    );
    const cells = buttonCells(html);
    assert.equal(cells.length, 3);
    assert.equal(new Set(cells.map((c) => c.height)).size, 1);
    assert.equal(cells[0].height, '2.94em'); // 2 lines of 1.17em + padding
    assert.equal(cells[0].width, '50.00%');
    assert.equal(cells[1].width, '50.00%');
    assert.equal(cells[2].colspan, true);
    assert.match(html, /table-layout:fixed/);
    // Roll20's chat draws its own button on a link: the link must not show it.
    assert.ok(
      [...html.matchAll(/<a href="[^"]*" style="([^"]*)"/g)].every(([, st]) =>
        /background:transparent;border:none/.test(st)
      )
    );
    // Roll20's handout styles frame tables: every table and outer cell turns it off.
    for (const c of cells) {
      assert.match(c.outer, /border:none/);
      assert.match(c.inner, /border:none/);
    }
    assert.ok(
      [...html.matchAll(/<table style="([^"]*)"/g)].every(([, st]) => /border:none/.test(st))
    );
  });

  test('rows give every button one fixed width and one height; long values wrap', () => {
    const html = unifyButtonHeights(
      alignedRows(
        [
          ['Language', btn('English')],
          ['Mode', btn('GM and controlling players')],
        ],
        { buttonPx: 110 }
      )
    );
    const cells = buttonCells(html);
    assert.equal(cells.length, 2);
    for (const c of cells) {
      assert.equal(c.width, '110px');
      assert.equal(c.height, '4.11em'); // 3 lines
    }
    assert.match(html, /white-space:normal/);
    assert.doesNotMatch(html, /…|text-overflow/);
  });

  test('a word too long for its button is drawn smaller, not broken in two', () => {
    // German "Einstellungen" in one of three footer buttons breaks mid-word at full size
    const footer = alignedGrid([btn('Verlauf'), btn('Einstellungen'), btn('Hilfe')], {
      columns: 3,
    });
    const fonts = [...footer.matchAll(/<a href="[^"]*" style="[^"]*?font-size:([\d.]+)em/g)];
    assert.deepEqual(
      fonts.map((m) => m[1]),
      ['0.81']
    );
    assert.match(footer, /href="!x Verlauf" style="(?![^"]*font-size)/);
    assert.equal(labelScale('Einstellungen', 69), 0.81);
    assert.equal(labelScale('Settings', 69), 1);
    // A word too long even at three quarters of the size still breaks
    assert.equal(labelScale('Kalibrierungsrechteckeinstellung', 60), 0.75);
    // Chinese, Japanese and Korean wrap between letters, so they never shrink
    assert.equal(labelScale('ページサイズを変更する', 40), 1);
  });

  test('the whole card takes one height, from its longest label', () => {
    const html = unifyButtonHeights(
      alignedGrid([btn('A'), btn('B')]) + alignedRows([['Mode', btn('GM and controlling players')]])
    );
    const heights = new Set(buttonCells(html).map((c) => c.height));
    assert.deepEqual([...heights], ['4.11em']);
  });
});

describe('aligned buttons in Resizer', () => {
  /** Checks every grid and row table in a message: equal heights, and widths per rule. */
  const checkAligned = (html, where) => {
    let seen = 0;
    for (const table of buttonTables(html)) {
      const cells = buttonCells(table);
      if (cells.length === 0) continue;
      seen += cells.length;
      const heights = new Set(cells.map((c) => c.height));
      assert.equal(heights.size, 1, `${where}: one height per grid (${[...heights]})`);
      const widths = new Set(cells.filter((c) => !c.colspan).map((c) => c.width));
      assert.ok(widths.size <= 1, `${where}: one width per grid (${[...widths]})`);
    }
    return seen;
  };

  test('every chat card lays its buttons out aligned, with no loose buttons', () => {
    const game = createSandbox();
    const o = furnish(game, 'page1');
    game.ready();
    game.command('!resizer zoom 2');
    for (const cmd of ['!resizer', '!resizer history', '!resizer pages', '!resizer settings']) {
      game.clearChat();
      game.command(cmd, [o.map]);
      const html = game.lastChat();
      assert.ok(checkAligned(html, cmd) >= 3, `${cmd} has aligned buttons`);
      assert.doesNotMatch(html, /button-height/, `${cmd}: every height settled`);
      const heights = new Set(buttonCells(html).map((c) => c.height));
      assert.equal(heights.size, 1, `${cmd}: one height for the whole card`);
      assert.doesNotMatch(html, /display:inline-block/, `${cmd}: no loose inline buttons`);
    }
  });

  test('the settings card buttons share one width and one height', () => {
    const game = createSandbox();
    game.ready();
    game.clearChat();
    game.command('!resizer settings');
    const rows = buttonCells(game.lastChat()).filter((c) => c.width === '110px');
    assert.equal(rows.length, 6);
    assert.equal(new Set(rows.map((c) => c.height)).size, 1);
  });

  test('the Command Deck lays its buttons in aligned grids, and language buttons share one width', () => {
    const game = createSandbox();
    game.ready();
    const notes = (name) =>
      game
        .ofType('handout')
        .find((h) => h.get('name') === name)
        .get('notes');
    const deck = notes('Resizer - Command Deck');
    assert.ok(checkAligned(deck, 'deck') >= 15);
    assert.doesNotMatch(deck, /display:inline-block|button-height/);
    assert.equal(new Set(buttonCells(deck).map((c) => c.height)).size, 1);
    const langs = [...notes('Resizer - Help').matchAll(/set language [^"]+" style="([^"]*)"/g)];
    assert.equal(langs.length, 24);
    assert.ok(langs.every(([, s]) => /display:block;width:7em/.test(s)));
  });
});
