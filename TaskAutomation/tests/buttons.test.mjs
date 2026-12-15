// Buttons line up (house style, Blood and Honor's method with its live-check
// fixes): every button is a one-cell table of a set height inside a cell of a
// fixed width (or an equal grid column), so buttons in a grid, list or column
// share one size, and a row made taller by its text does not stretch them.
// Labels wrap inside the button and are never cut short.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox, restart } from './roll20-stub.mjs';

/**
 * Runs the commands that draw buttons and returns every card and handout.
 *
 * @returns {string[]} HTML.
 */
function renderEverything() {
  let api = createSandbox();
  api.ready();
  api.command('!taskautomation config set showReadyMessage on');
  api.command('!taskautomation config set playerView on');
  api = restart(api, 1000);
  for (const line of [
    '!taskautomation',
    '!taskautomation template list',
    '!taskautomation template add montage',
    '!taskautomation definition list',
    '!taskautomation definition show --id montage',
    '!taskautomation instance list',
    '!taskautomation schedule list',
    '!taskautomation dashboard open',
    '!taskautomation report missed',
    '!taskautomation stop-all',
  ]) {
    api.command(line);
  }
  api.advance(5000);
  const html = api.chat.map((c) => c.text);
  for (const o of api.objects.values()) {
    if (o.attrs._type === 'handout' && /^TaskAutomation - /.test(o.attrs.name)) {
      html.push(o.attrs.notes);
    }
  }
  return html;
}

// An outer cell (width or span), a one-cell inner table, and the button cell.
const BUTTON =
  /<td( colspan="\d+")? style="([^"]*)"><table style="([^"]*)"><tr><td style="([^"]*)"><a href="[^"]*" style="([^"]*)">([^<]*)<\/a><\/td><\/tr><\/table><\/td>/g;

// The start of an outer button table: a grid, a list's rows, or a stack.
const OUTER_TABLE = /<table style="[^"]*border-spacing:(3px|0 3px)[^"]*">/;

test('every button is a one-cell table of a set height in a fixed-width cell', () => {
  let count = 0;
  for (const text of renderEverything()) {
    const anchors = (text.match(/<a href="(!|http:\/\/journal)/g) || []).length;
    const buttons = [...text.matchAll(BUTTON)];
    assert.equal(buttons.length, anchors, `every button is drawn: ${text.slice(0, 120)}`);
    for (const [, span, outer, inner, cell, anchor, label] of buttons) {
      count += 1;
      assert.match(cell, /height:[\d.]+em/, `${label}: ${cell}`);
      assert.ok(span || /width:[\d.]+(px|%)/.test(outer), `${label} has a fixed width: ${outer}`);
      assert.match(outer, /border:none/, `${label}: no handout frame round its cell`);
      assert.match(inner, /border:none/, `${label}: no handout frame round its table`);
      assert.match(anchor, /white-space:normal/, `${label} wraps inside the button`);
      assert.doesNotMatch(anchor, /overflow:hidden|text-overflow/, `${label} is not cut short`);
    }
  }
  assert.ok(count > 30, `found ${count} buttons`);
});

test('the buttons of one grid, list or column share one height', () => {
  for (const text of renderEverything()) {
    for (const part of text.split(OUTER_TABLE).slice(1)) {
      const heights = new Set([...part.matchAll(/height:([\d.]+em)/g)].map((m) => m[1]));
      assert.ok(heights.size <= 1, `one height per table: ${[...heights]}`);
    }
  }
});

test('every button table sets border:none, so handouts draw no frame', () => {
  for (const text of renderEverything()) {
    for (const [table] of text.matchAll(/<table style="[^"]*border-spacing[^"]*">/g)) {
      assert.match(table, /border:none/, table);
    }
  }
});

test('a single leftover button spans the whole grid row', () => {
  const menu = renderEverything().find((text) => text.includes('Missed work'));
  assert.ok(menu);
  const grid = menu.slice(menu.search(OUTER_TABLE));
  const rows = grid.split('</table></td></tr><tr>');
  for (const row of rows) {
    const outerCells = (row.match(/<td( colspan="\d+")? style="padding:0;border:none/g) || [])
      .length;
    if (outerCells) {
      assert.ok(outerCells === 2 || row.includes('colspan="2"'), row.slice(0, 160));
    }
  }
});
