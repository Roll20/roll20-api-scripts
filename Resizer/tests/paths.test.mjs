// The less travelled paths: refusals, pages that are missing, drawings that
// cannot be read, other Mods that misbehave, and changes too big to undo.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { alignedGrid, alignedRows } from '../src/buttons.js';
import { normalizeLocale } from '../src/i18n.js';
import { createSandbox, furnish } from './roll20-stub.mjs';

/**
 * A started game with a furnished first page.
 *
 * @returns {{game: object, o: object}} Game and objects.
 */
function setup() {
  const game = createSandbox();
  const o = furnish(game, 'page1');
  game.ready();
  game.clearChat();
  return { game, o };
}

/**
 * Runs a command that should be refused: the error is shown and nothing
 * reaches the undo history.
 *
 * @param {object} game Sandbox.
 * @param {string} command Command.
 * @param {object[]} selected Selection.
 * @param {RegExp} error Expected error.
 * @returns {void}
 */
function refused(game, command, selected, error) {
  game.command(command, selected);
  assert.match(game.lastChat(), error, command);
  assert.equal(game.rState().undo.length, 0, `${command} changed something`);
}

describe('button cards', () => {
  test('a change made from a card shows that card again', () => {
    const { game } = setup();
    for (const [command, card] of [
      ['!resizer zoom 2 --menu', /Resizer v1\.1\.0/],
      ['!resizer undo --history', /Resizer History/],
      ['!resizer undo --history', /Resizer History/],
      ['!resizer pick all --picker', /☑ Town/],
      ['!resizer set keepTokenSize on --settings', /Resizer Settings/],
      ['!resizer page --menu', /Resizer v1\.1\.0/],
    ]) {
      game.command(command);
      assert.match(game.lastChat(), card, command);
    }
  });

  test('the picker toggles a page, and refuses one that does not exist', () => {
    const { game } = setup();
    game.command('!resizer pick page2');
    assert.match(game.lastChat(), /☑ Docks/);
    game.command('!resizer pick page2');
    assert.match(game.lastChat(), /☐ Docks/);
    game.command('!resizer pick Nowhere');
    assert.match(game.lastChat(), /No pages called: Nowhere/);
  });

  test('the picker and the menu say how many more there are', () => {
    const { game, o } = setup();
    for (let i = 0; i < 40; i++) {
      game.add('page', { name: `Extra ${i}`, width: 10, height: 10 });
    }
    game.command('!resizer pages');
    assert.match(game.lastChat(), /and 2 more/);
    const tokens = Array.from({ length: 13 }, (_, i) =>
      game.add('graphic', { _pageid: 'page1', name: `Rat ${i}`, width: 70, height: 70 })
    );
    game.command('!resizer', tokens);
    assert.match(game.lastChat(), /Rat 11/);
    assert.doesNotMatch(game.lastChat(), /Rat 12/);
    assert.match(game.lastChat(), /and 1 more/);
    game.command('!resizer', [o.label, o.sketch]);
    assert.match(game.lastChat(), /Plain wall/);
  });

  test('no buttons make no table, and anything that is not a button is left as it is', () => {
    assert.equal(alignedGrid(['', '']), '');
    assert.equal(alignedRows([]), '');
    assert.match(alignedGrid(['<b>text</b>']), /<td[^>]*><b>text<\/b><\/td>/);
  });
});

describe('refusals change nothing', () => {
  test('sizes', () => {
    const { game, o } = setup();
    for (const args of ['abc', '0 10', '10 -5', '50 50 furlongs']) {
      refused(game, `!resizer size ${args}`, [o.hero], /width and a height above 0/);
    }
    refused(game, '!resizer size 50 50', [o.sketch], /None of the selected objects/);
    refused(game, '!resizer size large', [o.sketch], /None of the selected objects/);
    assert.equal(o.hero.get('width'), 70);
  });

  test('page sizes', () => {
    const { game } = setup();
    for (const args of ['abc', '20 20 furlongs', '0.5 20', '20 1001']) {
      refused(game, `!resizer page ${args}`, [], /from 1 to 1000 units/);
    }
    assert.equal(game.get('page', 'page1').get('width'), 30);
  });

  test('fit, centre and calibrate', () => {
    const { game, o } = setup();
    refused(game, '!resizer fit', [o.sketch], /None of the selected objects/);
    refused(game, '!resizer center', [o.sketch], /None of the selected objects/);
    refused(game, '!resizer calibrate three', [o.map, o.sketch], /number of squares across/);
    for (const command of ['fit', 'center', 'calibrate 3', 'size 50']) {
      refused(game, `!resizer ${command}`, [], /Select something first/);
    }
  });

  test('a calibration box that cannot be read, and a page that would be too big', () => {
    const { game, o } = setup();
    o.sketch.set('points', 'not points');
    refused(game, '!resizer calibrate 1', [o.map, o.sketch], /Could not read the size/);
    o.map.set({ width: 100000, height: 100000 });
    refused(game, '!resizer calibrate --cell 70 --fit-page', [o.map], /bigger than 1000 units/);
    game.get('page', 'page1').remove();
    refused(game, '!resizer calibrate --cell 35', [o.map], /Could not find the page/);
  });
});

describe('which pages', () => {
  const widths = (game) => ['page1', 'page2'].map((id) => game.get('page', id).get('width'));

  test('--pages all, current and ribbon', () => {
    const { game } = setup();
    game.get('player', 'gm1').set('_lastpage', 'page2');
    for (const [spec, want] of [
      ['all', [60, 55.86]],
      ['current', [30, 55.86]],
      ['ribbon', [60, '27.93']],
      ['ribbon, Town, page1', [60, '27.93']],
    ]) {
      game.command(`!resizer zoom 2 --pages ${spec}`);
      assert.deepEqual(widths(game), want, spec);
      game.command('!resizer undo');
      assert.deepEqual(widths(game), [30, '27.93'], `undo ${spec}`);
    }
  });

  test('no ticked pages, and no page at all', () => {
    const { game } = setup();
    game.command('!resizer zoom 2 --pages picked');
    assert.match(game.lastChat(), /No pages to change/);
    game.get('page', 'page1').remove();
    game.command('!resizer zoom 2');
    assert.match(game.lastChat(), /Could not find the page/);
  });
});

describe('zoom and undo', () => {
  test('drawings that cannot be read are left alone and counted', () => {
    const { game, o } = setup();
    o.sketch.set('points', '[[0,"x"]]');
    o.wall.set('points', '{}');
    o.legacy.set('_path', '[["M",0,"x"]]');
    game.command('!resizer zoom 2');
    assert.match(game.lastChat(), /3 objects could not be read/);
    assert.equal(o.sketch.get('x'), 300);
    assert.equal(o.legacy.get('left'), 1491);
    assert.equal(o.hero.get('width'), 140, 'the rest are zoomed');
  });

  test('a Legacy path Roll20 will not draw again is kept', () => {
    const { game, o } = setup();
    game.sandbox.createObj = () => undefined;
    game.command('!resizer zoom 2');
    assert.match(game.lastChat(), /1 object could not be read/);
    assert.equal(game.get('path', o.legacy.id), o.legacy);
  });

  test('scaleStrokes widens drawings but not walls', () => {
    const { game, o } = setup();
    game.command('!resizer set scaleStrokes on');
    o.legacy.set('layer', 'map');
    game.command('!resizer zoom 2');
    assert.equal(o.sketch.get('stroke_width'), 8);
    assert.equal(game.ofType('path')[0].get('stroke_width'), 10);
    assert.equal(o.wall.get('stroke_width'), 5);
  });

  test('a change too big for the history is made, with a warning', () => {
    const { game, o } = setup();
    o.legacy.set('_path', JSON.stringify(Array.from({ length: 30000 }, (_, i) => ['L', i, i])));
    game.command('!resizer zoom 2');
    assert.match(game.allChat(), /too big to keep in the undo history/);
    assert.equal(game.get('page', 'page1').get('width'), 60);
    assert.equal(game.rState().undo.length, 0);
  });

  test('big changes push the oldest out of the history', () => {
    const { game, o } = setup();
    game.command('!resizer size 100', [o.hero]);
    o.legacy.set('_path', JSON.stringify(Array.from({ length: 13000 }, () => ['L', 12345, 12345])));
    game.command('!resizer zoom 2');
    game.command('!resizer zoom 1/2');
    assert.ok(JSON.stringify(game.rState().undo).length <= 400000);
    assert.ok(game.rState().undo.length < 3);
    assert.equal(game.rState().undo.at(-1).label, 'history.zoom', 'the newest is kept');
  });

  test('undo says what it could not put back', () => {
    const { game } = setup();
    game.command('!resizer page 10 10');
    game.get('page', 'page1').remove();
    game.command('!resizer undo');
    assert.match(game.lastChat(), /1 object had been deleted/);
    game.add('path', { _pageid: 'page2', _path: '[["M",0,0],["L",5,5]]' });
    game.command('!resizer zoom 2 --pages Docks');
    game.sandbox.createObj = () => undefined;
    game.command('!resizer undo');
    assert.match(game.lastChat(), /1 object had been deleted/);
    assert.equal(game.get('page', 'page2').get('width'), '27.93', 'the rest is put back');
  });
});

describe('other Mods and trouble', () => {
  test('the API reports its results, and undoes', () => {
    const { game } = setup();
    const api = game.sandbox.Resizer;
    assert.equal(api.zoomPage('nowhere', 2).error, 'errors.noPage');
    assert.equal(api.zoomPage('page1', 'x').error, 'errors.badFactor');
    assert.equal(api.undo().ok, false);
    assert.equal(api.zoomPage('page1', 2).ok, true);
    const [{ what }] = api.history();
    assert.match(what, /Town/);
    const undone = api.undo();
    assert.equal(undone.what, what);
    assert.equal(undone.missing, 0);
    assert.equal(api.history().length, 0);
  });

  test('a zoom listener can fail or leave without stopping the others', () => {
    const { game } = setup();
    const api = game.sandbox.Resizer;
    const heard = [];
    assert.doesNotThrow(() => api.onZoom('not a function')());
    api.onZoom(() => {
      throw new Error('their fault');
    });
    const leave = api.onZoom(() => heard.push('a'));
    api.onZoom(() => heard.push('b'));
    api.zoomPage('page1', 2);
    leave();
    leave();
    api.undo();
    assert.deepEqual(heard, ['a', 'b', 'b']);
    assert.ok(game.logs.some((l) => l.includes('a zoom listener failed: their fault')));
  });

  test('a failing command is logged and explained', () => {
    const { game } = setup();
    game.sandbox.findObjs = () => {
      throw new Error('Roll20 is down');
    };
    game.command('!resizer pages');
    assert.match(game.lastChat(), /Something went wrong: Roll20 is down/);
    game.clearChat();
    game.command('!resizer pages', [], 'API');
    assert.match(game.lastChat(), /^\/w gm .*Something went wrong/s, 'to the GM for another Mod');
    assert.ok(game.logs.some((l) => l.includes('Resizer ERROR: Roll20 is down')));
  });

  test('start-up carries on when the handouts cannot be written', () => {
    const game = createSandbox();
    game.sandbox.createObj = () => {
      throw new Error('no room');
    };
    game.ready();
    assert.ok(game.logs.some((l) => l.includes('could not write the handouts: no room')));
    game.command('!resizer');
    assert.match(game.lastChat(), /Resizer v1\.1\.0/);
  });

  test('0.0.9 spellings', () => {
    const { game, o } = setup();
    game.command('!resizer config');
    assert.match(game.lastChat(), /Resizer Settings/);
    game.command('!resizer centre ver', [o.hero]);
    assert.deepEqual([o.hero.get('left'), o.hero.get('top')], [805, 700]);
    game.command('!resizer page 10 12 un');
    assert.equal(game.get('page', 'page1').get('height'), 12);
  });

  test('language codes: aliases and any capitals', () => {
    assert.equal(normalizeLocale('en'), 'en-US');
    assert.equal(normalizeLocale(' PT-br '), 'pt-BR');
    assert.equal(normalizeLocale('ZH'), 'zh-TW');
    assert.equal(normalizeLocale('xx'), '');
    assert.equal(normalizeLocale(null), '');
  });
});
