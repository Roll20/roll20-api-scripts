// Aligned buttons: every button in a grid or a column of rows has the same
// width and height and lines up with its neighbours.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  alignedGrid,
  alignedRows,
  parseButton,
  unifyButtonHeights,
  visibleLength,
} from '../src/buttons.js';
import { createSandbox, furnish } from './roll20-stub.mjs';

const btn = (label, bg = '#0f8a80') =>
  `<a href="!x ${label}" style="background:${bg};color:#fff;border:1px solid ${bg};padding:2px 7px;display:inline-block;margin:1px 2px">${label}</a>`;

/** Style of every button cell (a <td> holding a link) in some HTML. */
const buttonCells = (html) =>
  [...html.matchAll(/<td( colspan="\d+")? style="([^"]*)"><a href/g)].map((m) => ({
    colspan: Boolean(m[1]),
    style: m[2],
  }));
const prop = (style, name) => new RegExp(`(?:^|;)${name}:([^;]+)`).exec(style)?.[1];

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

  test('visibleLength counts what is shown', () => {
    assert.equal(visibleLength('Tick all'), 8);
    assert.equal(visibleLength('&amp;x'), 2);
    assert.equal(visibleLength('<img src="f.svg">fr'), 4);
  });

  test('a grid has equal columns, one height for every button, and a leftover spans the row', () => {
    const html = unifyButtonHeights(
      alignedGrid([btn('A'), btn('A much longer label that wraps'), btn('C')], {
        columns: 2,
        charsPerLine: 10,
      })
    );
    const cells = buttonCells(html);
    assert.equal(cells.length, 3);
    assert.equal(new Set(cells.map((c) => prop(c.style, 'height'))).size, 1);
    assert.equal(prop(cells[0].style, 'height'), '4.5em'); // 4 lines of 1.3em + padding
    assert.equal(prop(cells[0].style, 'width'), '50%');
    assert.equal(prop(cells[1].style, 'width'), '50%');
    assert.equal(cells[2].colspan, true);
    assert.match(html, /table-layout:fixed/);
  });

  test('rows give every button one fixed width and one height; long values wrap', () => {
    const html = unifyButtonHeights(
      alignedRows(
        [
          ['Language', btn('English')],
          ['Mode', btn('GM and controlling players')],
        ],
        { buttonWidth: '110px', charsPerLine: 14 }
      )
    );
    const cells = buttonCells(html);
    assert.equal(cells.length, 2);
    for (const c of cells) {
      assert.equal(prop(c.style, 'width'), '110px');
      assert.equal(prop(c.style, 'height'), '3.2em');
    }
    assert.match(html, /white-space:normal/);
    assert.doesNotMatch(html, /…|text-overflow/);
  });

  test('the whole card takes one height, from its longest label', () => {
    const html = unifyButtonHeights(
      alignedGrid([btn('A'), btn('B')]) +
        alignedRows([['Mode', btn('GM and controlling players')]], { charsPerLine: 14 })
    );
    const heights = new Set(buttonCells(html).map((c) => prop(c.style, 'height')));
    assert.deepEqual([...heights], ['3.2em']);
  });
});

describe('aligned buttons in Resizer', () => {
  /** Checks every grid and row table in a message: equal heights, and widths per rule. */
  const checkAligned = (html, where) => {
    const tables = html.split('<table').slice(1);
    let seen = 0;
    for (const table of tables) {
      const cells = buttonCells('<table' + table.split('</table>')[0]);
      if (cells.length === 0) continue;
      seen += cells.length;
      const heights = new Set(cells.map((c) => prop(c.style, 'height')));
      assert.equal(heights.size, 1, `${where}: one height per grid (${[...heights]})`);
      const widths = new Set(cells.filter((c) => !c.colspan).map((c) => prop(c.style, 'width')));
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
      const heights = new Set(buttonCells(html).map((c) => prop(c.style, 'height')));
      assert.equal(heights.size, 1, `${cmd}: one height for the whole card`);
      assert.doesNotMatch(html, /display:inline-block/, `${cmd}: no loose inline buttons`);
    }
  });

  test('the settings card buttons share one width and one height', () => {
    const game = createSandbox();
    game.ready();
    game.clearChat();
    game.command('!resizer settings');
    const rows = buttonCells(game.lastChat()).filter((c) => prop(c.style, 'width') === '110px');
    assert.equal(rows.length, 6);
    assert.equal(new Set(rows.map((c) => prop(c.style, 'height'))).size, 1);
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
    assert.equal(new Set(buttonCells(deck).map((c) => prop(c.style, 'height'))).size, 1);
    const langs = [...notes('Resizer - Help').matchAll(/set language [^"]+" style="([^"]*)"/g)];
    assert.equal(langs.length, 24);
    assert.ok(langs.every(([, s]) => /display:block;width:7em/.test(s)));
  });
});
