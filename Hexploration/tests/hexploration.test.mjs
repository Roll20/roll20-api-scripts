// End-to-end tests of the built Hexploration.js against a stubbed Roll20 API.
// Run `npm run build` first.

import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { createGrid, hexToPixel, pixelToHex } from '../src/grid.js';
import { createSandbox } from './roll20-stub.mjs';

const JG_V = createGrid({ gridType: 'hex', jumpgate: true });
const LEGACY_V = createGrid({ gridType: 'hex', jumpgate: false });

/**
 * Adds a drawn rectangle covering pixel bounds.
 */
function drawRect(game, left, top, right, bottom, jumpgate = true) {
  const w = right - left;
  const h = bottom - top;
  if (jumpgate) {
    return game.add('pathv2', {
      _pageid: 'page1',
      layer: 'objects',
      shape: 'rec',
      points: JSON.stringify([
        [0, 0],
        [w, h],
      ]),
      x: left + w / 2,
      y: top + h / 2,
    });
  }
  return game.add('path', {
    _pageid: 'page1',
    layer: 'objects',
    _path: JSON.stringify([
      ['M', 0, 0],
      ['L', w, 0],
      ['L', w, h],
      ['L', 0, h],
      ['L', 0, 0],
    ]),
    left: left + w / 2,
    top: top + h / 2,
    width: w,
    height: h,
    scaleX: 1,
    scaleY: 1,
  });
}

function addToken(game, grid, row, col, attrs = {}) {
  const [left, top] = hexToPixel(grid, row, col);
  return game.add('graphic', {
    _pageid: 'page1',
    _subtype: 'token',
    layer: 'objects',
    left,
    top,
    width: 70,
    height: 70,
    controlledby: 'p1',
    name: 'Hero',
    statusmarkers: '',
    ...attrs,
  });
}

function hexCount(game) {
  return Object.keys(game.hexState().pages.page1?.hexes || {}).length;
}

function hasHex(game, row, col) {
  return !!game.hexState().pages.page1?.hexes[`${row},${col}`];
}

const games = [];

function readyGame(options) {
  const game = createSandbox(options);
  games.push(game);
  game.ready();
  return game;
}

// No scenario should make the mod log an error.
afterEach(() => {
  for (const game of games.splice(0)) {
    const errors = game.logs.filter((line) => /ERROR|failed/.test(line));
    assert.deepEqual(errors, []);
  }
});

describe('startup', () => {
  it('creates the handouts and greets the GM', () => {
    const game = readyGame();
    const names = game.ofType('handout').map((h) => h.attrs.name);
    assert.deepEqual(names.sort(), ['Hexploration - Command Deck', 'Hexploration - Help']);
    assert.match(game.chat[0].text, /<strong>Hexploration [\d.]+<\/strong> is ready/);
    assert.match(game.chat[0].text, /journal\.roll20\.net\/handout\//, 'opens the handouts');
    assert.equal(game.hexState().notices.installed, true);
    assert.equal(game.hexState().schemaVersion, 2);
    assert.equal(typeof game.sandbox.Hexploration.revealAround, 'function');
  });

  it('stays quiet on later starts unless the ready message is switched on', () => {
    const first = readyGame();
    const again = readyGame({ state: first.sandbox.state });
    assert.equal(again.chat.length, 0, 'no card by default');
    again.command('!hexploration set showReadyMessage on');
    const third = readyGame({ state: again.sandbox.state });
    assert.equal(third.chat.length, 1);
    assert.match(third.chat[0].text, /is ready/);
    assert.match(third.chat[0].text, /set showReadyMessage off/, 'Hide at load button');
  });

  it('gives an upgraded game no welcome card', () => {
    const game = readyGame({
      state: { Hexploration: { schemaVersion: 2, config: {}, pages: {}, notices: {} } },
    });
    assert.equal(game.chat.length, 0);
  });

  it('turns the ready message on from One-Click, and off again when the box is unticked', () => {
    const globalconfig = { hexploration: { showReadyMessage: 'true' } };
    const first = readyGame({ globalconfig });
    assert.equal(first.hexState().config.showReadyMessage, true);
    const again = readyGame({
      state: first.sandbox.state,
      globalconfig: { hexploration: { showReadyMessage: '' } },
    });
    assert.equal(again.hexState().config.showReadyMessage, false);
  });

  it('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
    const game = readyGame();
    game.command('!hexploration set showReadyMessage on');
    game.command('!hexploration');
    game.command('!hexploration help');
    game.command('!hexploration status');
    game.command('!hexploration set');
    game.command('!hexploration set language');
    game.command('!hexploration page');
    game.command('!hexploration mark');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    game.command('!hexploration reset page');
    game.command('!hexploration set revealDistance 0');
    const hex = game.objects.get(game.hexState().pages.page1.hexes['2,3'].id);
    game.command('!hexploration place Grove', [hex]);
    const hero = addToken(game, JG_V, 2, 1);
    game.move(hero, ...hexToPixel(JG_V, 2, 3));
    game.command('!hexploration set fillColor nonsense!');
    const html = game.chat.map((c) => c.text.replace(/^\/w (gm|"[^"]*") /, ''));
    for (const handout of game.ofType('handout')) {
      html.push(handout.attrs.notes);
    }
    assert.ok(html.length > 12);
    for (const text of html) {
      const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
      assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
      assert.match(first[2], /background(-color)?:/, text.slice(0, 120));
      assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
    }
  });

  it('shows the Mod icon on chat cards and makes the language codes buttons', () => {
    const game = readyGame();
    game.command('!hexploration');
    assert.match(game.lastChat(), /<img src="https:\/\/files\.d20\.io\/images\/[^"]+thumb\.webp"/);
    const help = game.ofType('handout').find((h) => h.attrs.name === 'Hexploration - Help');
    assert.match(help.attrs.notes, /<a href="!hexploration set language fr"/);
    assert.equal(
      help.attrs.notes.includes('<img src="https://files.d20.io'),
      false,
      'no icon in the handout header'
    );
  });

  it('lines every button up: no loose buttons, one height per grid, one column for settings', () => {
    const game = readyGame();
    game.command('!hexploration set showReadyMessage on');
    game.command('!hexploration');
    game.command('!hexploration set language');
    game.command('!hexploration page');
    game.command('!hexploration reset page');
    game.command('!hexploration set');
    const settings = game.lastChat();
    const html = game.chat.map((c) => c.text);
    for (const handout of game.ofType('handout')) {
      html.push(handout.attrs.notes);
    }
    for (const text of html) {
      assert.equal(
        text.includes('display:inline-block;margin:1px 2px'),
        false,
        `a button sits loose instead of in a grid or row: ${text.slice(0, 120)}`
      );
      // Each grid or column of rows starts with its own spaced table.
      for (const grid of text.split('border-spacing:3px').slice(1)) {
        const heights = new Set(
          [...grid.matchAll(/vertical-align:middle;height:([\d.]+em)/g)].map((m) => m[1])
        );
        assert.ok(heights.size <= 1, `one button height per grid: ${[...heights]}`);
      }
    }
    const columns =
      settings.match(
        /vertical-align:middle;width:120px"><table[^>]*><tr><td[^>]*><a href="!hexploration set /g
      ) || [];
    assert.equal(settings.includes('…'), false, 'long values wrap, never cut short');
    assert.ok(columns.length >= 5, 'settings buttons share one fixed-width column');
  });

  it('ignores commands from players', () => {
    const game = readyGame();
    const before = game.chat.length;
    game.command('!hexploration', [], 'p1');
    assert.equal(game.chat.length, before);
  });

  it('accepts commands sent by other Mods and answers the GM', () => {
    const game = readyGame();
    const before = game.chat.length;
    game.command('!hexploration', [], 'API');
    assert.ok(game.chat.length > before);
    assert.ok(game.chat.at(-1).text.startsWith('/w gm '));
  });
});

describe('filling (Jumpgate)', () => {
  it('fills a drawn rectangle with pathv2 hexes on the foreground layer', () => {
    const game = readyGame();
    const rect = drawRect(game, 0, 0, 700, 500);
    game.command('!hexploration fill', [rect]);
    assert.ok(hexCount(game) > 40, `expected many hexes, got ${hexCount(game)}`);
    const hexes = game.ofType('pathv2');
    assert.equal(hexes.length, hexCount(game));
    assert.ok(hexes.every((h) => h.attrs.layer === 'foreground' && h.attrs.shape === 'pol'));
    assert.ok(!game.objects.has(rect.id), 'source shape is consumed');
    assert.match(game.lastChat(), /Fill complete/);
  });

  it('falls back to the token layer when foreground is unavailable', () => {
    const game = readyGame({ foreground: false });
    game.command('!hexploration fill', [drawRect(game, 0, 0, 300, 300)]);
    const hexes = game.ofType('pathv2');
    assert.ok(hexes.length > 0);
    assert.ok(hexes.every((h) => h.attrs.layer === 'objects'));
    assert.ok(game.chat.some((c) => /foreground layer/.test(c.text)));
  });

  it('inverse fill covers the page except the selected area', () => {
    const game = readyGame();
    game.command('!hexploration fill inverse', [drawRect(game, 200, 200, 500, 400)]);
    assert.ok(hexCount(game) > 100);
    assert.ok(!hasHex(game, ...pixelToHex(JG_V, 350, 300)), 'inside the shape stays open');
    assert.ok(hasHex(game, 0, 0));
    assert.ok(hasHex(game, ...pixelToHex(JG_V, 20 * 70 - 5, 15 * 70 - 5)), 'far corner is covered');
  });

  it('undo removes the hexes and restores the shape', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 400, 400)]);
    const created = hexCount(game);
    assert.ok(created > 0);
    game.command('!hexploration undo');
    assert.equal(hexCount(game), 0);
    assert.equal(game.ofType('pathv2').length, 1, 'only the restored shape remains');
    assert.match(game.lastChat(), new RegExp(`Hexes removed: ${created}`));
  });

  it('refuses to fill on a square grid', () => {
    const game = readyGame();
    game.objects.get('page1').attrs.grid_type = 'square';
    game.command('!hexploration fill', [drawRect(game, 0, 0, 300, 300)]);
    assert.match(game.lastChat(), /does not use a hex grid/);
  });
});

describe('revealing', () => {
  it('reveals the hexes along a player token’s route and around it', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 1');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 1400, 1000)]);
    const token = addToken(game, JG_V, 1, 1);
    const [x2, y2] = hexToPixel(JG_V, 1, 8);
    game.move(token, x2, y2);
    for (let col = 1; col <= 8; col++) {
      assert.ok(!hasHex(game, 1, col), `hex 1,${col} on the route should be revealed`);
    }
    assert.ok(!hasHex(game, 0, 8) && !hasHex(game, 2, 8), 'neighbours of the end are revealed');
    assert.ok(hasHex(game, 5, 5), 'distant hexes stay hidden');
  });

  it('follows waypoints from lastmove', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 1400, 1000)]);
    const token = addToken(game, JG_V, 1, 1);
    const start = hexToPixel(JG_V, 1, 1);
    const corner = hexToPixel(JG_V, 6, 1);
    const end = hexToPixel(JG_V, 6, 6);
    game.move(token, end[0], end[1], `${start[0]},${start[1]},${corner[0]},${corner[1]}`);
    assert.ok(!hasHex(game, 4, 1), 'hex on the first leg is revealed');
    assert.ok(!hasHex(game, 6, 4), 'hex on the second leg is revealed');
    assert.ok(hasHex(game, 3, 4), 'hex off the route stays hidden');
  });

  it('does not reveal for GM-only tokens or tokens on the GM layer', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const total = hexCount(game);
    const monster = addToken(game, JG_V, 1, 1, { controlledby: '', represents: 'char1' });
    game.move(monster, ...hexToPixel(JG_V, 2, 4));
    const hidden = addToken(game, JG_V, 1, 1, { layer: 'gmlayer' });
    game.move(hidden, ...hexToPixel(JG_V, 3, 3));
    assert.equal(hexCount(game), total);
  });

  it('character mode reveals for any token representing a character', () => {
    const game = readyGame();
    game.command('!hexploration set revealBy characters');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const monster = addToken(game, JG_V, 1, 1, { controlledby: '', represents: 'char1' });
    game.move(monster, ...hexToPixel(JG_V, 2, 4));
    assert.ok(!hasHex(game, 2, 4));
  });

  it('line of sight stops reveals behind hexes with a reveal-distance limit', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 3');
    game.command('!hexploration set maxDistance 0');
    // A wall of "mountain" hexes that can only be revealed by entering them.
    game.command('!hexploration fill', [drawRect(game, 300, 0, 380, 700)]);
    game.command('!hexploration set maxDistance');
    game.command('!hexploration fill', [drawRect(game, 380, 0, 700, 700)]);
    const token = addToken(game, JG_V, 4, 2);
    game.move(token, ...hexToPixel(JG_V, 4, 3));
    assert.ok(hasHex(game, 4, 4), 'mountain hex next to the token stays');
    assert.ok(hasHex(game, 4, 5), 'hex behind the mountain stays');
  });

  it('glimpse mode makes nearby hexes see-through', () => {
    const game = readyGame();
    game.command('!hexploration set revealMode glimpse');
    game.command('!hexploration set revealDistance 1');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const token = addToken(game, JG_V, 2, 2);
    game.move(token, ...hexToPixel(JG_V, 2, 3));
    assert.ok(!hasHex(game, 2, 3), 'entered hex is removed');
    const neighbour = game.hexState().pages.page1.hexes['2,4'];
    assert.equal(neighbour.glimpsed, true);
    const path = game.objects.get(neighbour.id);
    // Jumpgate ignores rgba(), so the default glimpse colour is converted.
    assert.equal(path.attrs.fill, '#22222280');
  });

  it('converts rgba() hex colours for Jumpgate', () => {
    const game = readyGame();
    game.command('!hexploration set fillColor rgba(255,0,0,0.25)');
    game.command('!hexploration set strokeColor rgb(0,128,255)');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 300, 300)]);
    const hexes = game.ofType('pathv2');
    assert.ok(hexes.length > 0);
    assert.ok(hexes.every((h) => h.attrs.fill === '#ff000040' && h.attrs.stroke === '#0080ff'));
  });

  it('repaints Jumpgate hexes glimpsed before the colour fix', () => {
    const game = readyGame();
    game.command('!hexploration set revealMode glimpse');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const neighbour = game.hexState().pages.page1.hexes['2,4'];
    neighbour.glimpsed = true;
    const token = addToken(game, JG_V, 2, 2);
    game.move(token, ...hexToPixel(JG_V, 2, 3));
    assert.equal(game.objects.get(neighbour.id).attrs.fill, '#22222280');
  });

  it('keeps rgba() glimpse colours in Legacy games', () => {
    const game = readyGame({ jumpgate: false });
    game.command('!hexploration set revealMode glimpse');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500, false)]);
    const token = addToken(game, LEGACY_V, 2, 2);
    game.move(token, ...hexToPixel(LEGACY_V, 2, 3));
    const neighbour = game.hexState().pages.page1.hexes['2,4'];
    assert.equal(neighbour.glimpsed, true);
    assert.equal(game.objects.get(neighbour.id).attrs.fill, 'rgba(34,34,34,0.5)');
  });

  it('reveals through the public API and the explore command', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const token = addToken(game, JG_V, 2, 2);
    assert.ok(game.sandbox.Hexploration.revealAround(token.id) >= 1);
    assert.ok(!hasHex(game, 2, 2));
    const npc = addToken(game, JG_V, 3, 5, { controlledby: '' });
    game.command('!hexploration explore', [npc]);
    assert.ok(!hasHex(game, 3, 5));
  });

  it('reveal, conceal and reveal page work on selections', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const hex = game.objects.get(game.hexState().pages.page1.hexes['2,2'].id);
    game.command('!hexploration reveal', [hex]);
    assert.ok(!hasHex(game, 2, 2));
    const marker = addToken(game, JG_V, 2, 2, { controlledby: '' });
    game.command('!hexploration conceal', [marker]);
    assert.ok(hasHex(game, 2, 2));
    game.command('!hexploration reveal page');
    assert.equal(hexCount(game), 0);
  });

  it('reset page asks first, then removes everything', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 400, 400)]);
    game.command('!hexploration reset page');
    assert.ok(hexCount(game) > 0);
    assert.match(game.lastChat(), /Yes, Remove All Hexes/);
    game.command('!hexploration reset page confirm');
    assert.equal(hexCount(game), 0);
    assert.equal(game.ofType('pathv2').length, 0);
  });
});

describe('hiding covered tokens', () => {
  const visible = { showplayers_name: true, showplayers_bar1: true, showplayers_aura1: true };

  it('hides player-visible details of tokens covered by a fill, and restores them on reveal', () => {
    const game = readyGame();
    const monster = addToken(game, JG_V, 2, 2, { controlledby: '', ...visible });
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    assert.equal(monster.attrs.showplayers_name, false);
    assert.equal(monster.attrs.showplayers_bar1, false);
    assert.equal(monster.attrs.showplayers_aura1, false);
    const hex = game.objects.get(game.hexState().pages.page1.hexes['2,2'].id);
    game.command('!hexploration reveal', [hex]);
    assert.equal(monster.attrs.showplayers_name, true);
    assert.equal(monster.attrs.showplayers_bar1, true);
    assert.equal(monster.attrs.showplayers_bar2, false, 'flags that were off stay off');
    assert.equal(Object.keys(game.hexState().coveredTokens).length, 0);
  });

  it('hides a token moved under hexes and restores it when it moves out', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 400, 400)]);
    const monster = addToken(game, JG_V, 9, 9, { controlledby: '', ...visible });
    game.move(monster, ...hexToPixel(JG_V, 2, 2));
    assert.equal(monster.attrs.showplayers_name, false);
    game.move(monster, ...hexToPixel(JG_V, 9, 9));
    assert.equal(monster.attrs.showplayers_name, true);
  });

  it('restores tokens uncovered by a player token’s reveal', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 1');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const monster = addToken(game, JG_V, 3, 4, { controlledby: '', ...visible });
    game.command('!hexploration rescan');
    assert.equal(monster.attrs.showplayers_name, false);
    const hero = addToken(game, JG_V, 3, 1);
    game.move(hero, ...hexToPixel(JG_V, 3, 3));
    assert.equal(monster.attrs.showplayers_name, true);
  });

  it('keeps details switched on by the GM hidden until the token is uncovered', () => {
    const game = readyGame();
    const monster = addToken(game, JG_V, 2, 2, { controlledby: '' });
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    game.edit(monster, { showplayers_name: true, showplayers_bar1: true });
    assert.equal(monster.attrs.showplayers_name, false);
    assert.equal(monster.attrs.showplayers_bar1, false);
    const hex = game.objects.get(game.hexState().pages.page1.hexes['2,2'].id);
    game.command('!hexploration reveal', [hex]);
    assert.equal(monster.attrs.showplayers_name, true);
    assert.equal(monster.attrs.showplayers_bar1, true);
  });

  it('does nothing when switched off, and restores everything when turned off', () => {
    const game = readyGame();
    const monster = addToken(game, JG_V, 2, 2, { controlledby: '', ...visible });
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    assert.equal(monster.attrs.showplayers_name, false);
    game.command('!hexploration set hideCoveredTokens off');
    assert.equal(monster.attrs.showplayers_name, true);
    game.command('!hexploration conceal', [monster]);
    assert.equal(monster.attrs.showplayers_name, true);
  });
});

describe('locations', () => {
  it('hides marked tokens under a fill and announces them when found', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    const tower = addToken(game, JG_V, 3, 3, {
      name: 'Old Tower',
      controlledby: '',
      imgsrc: 'https://example.com/t.png',
    });
    game.command('!hexploration mark', [tower]);
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    assert.equal(tower.attrs.layer, 'gmlayer');
    const hero = addToken(game, JG_V, 3, 1);
    game.move(hero, ...hexToPixel(JG_V, 3, 3));
    assert.equal(tower.attrs.layer, 'objects');
    assert.equal(tower.attrs.showname, true);
    assert.ok(
      game.chat.some((c) => /Location Discovered/.test(c.text) && /Old Tower/.test(c.text))
    );
  });

  it('keeps a marked location after undoing the fill that hid it', () => {
    const game = readyGame();
    const tower = addToken(game, JG_V, 3, 3, { name: 'Old Tower', controlledby: '' });
    game.command('!hexploration mark', [tower]);
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    game.command('!hexploration undo');
    assert.equal(tower.attrs.layer, 'objects');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    assert.equal(tower.attrs.layer, 'gmlayer', 'hidden again by the next fill');
  });

  it('returns a location found on the map layer to the map layer', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    const ruin = addToken(game, JG_V, 3, 3, { name: 'Ruin', controlledby: '', layer: 'map' });
    game.command('!hexploration mark', [ruin]);
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    assert.equal(ruin.attrs.layer, 'gmlayer');
    assert.equal(game.hexState().pages.page1.hexes['3,3'].iconLayer, 'map');
    const hero = addToken(game, JG_V, 3, 1);
    game.move(hero, ...hexToPixel(JG_V, 3, 3));
    assert.equal(ruin.attrs.layer, 'map');
  });

  it('returns an unmarked map-layer location to the map layer', () => {
    const game = readyGame();
    const ruin = addToken(game, JG_V, 3, 3, { name: 'Ruin', controlledby: '', layer: 'map' });
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    game.command('!hexploration mark', [ruin]);
    assert.equal(ruin.attrs.layer, 'gmlayer');
    game.command('!hexploration unmark', [ruin]);
    assert.equal(ruin.attrs.layer, 'map');
    assert.equal(game.hexState().pages.page1.hexes['3,3'].iconLayer, undefined);
  });

  it('honours the v1 white-tower marker', () => {
    const game = readyGame();
    const tower = addToken(game, JG_V, 2, 2, {
      name: 'Ruin',
      controlledby: '',
      statusmarkers: 'white-tower',
    });
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    assert.equal(tower.attrs.layer, 'gmlayer');
    assert.equal(game.hexState().pages.page1.hexes['2,2'].iconId, tower.id);
  });

  it('names a hex, shows a GM label and escapes the announcement', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const hex = game.objects.get(game.hexState().pages.page1.hexes['2,3'].id);
    game.command('!hexploration name <b>Cave</b>', [hex]);
    const label = game.ofType('text')[0];
    assert.equal(label.attrs.layer, 'gmlayer');
    // Jumpgate stops drawing the tabletop when a text has no font
    assert.equal(label.attrs.font_family, 'Arial');
    const hero = addToken(game, JG_V, 2, 1);
    game.move(hero, ...hexToPixel(JG_V, 2, 3));
    const announcement = game.chat.find((c) => /Location Discovered/.test(c.text));
    assert.ok(announcement.text.includes('&lt;b&gt;Cave&lt;/b&gt;'));
    assert.equal(game.ofType('text').length, 0, 'label removed on reveal');
  });

  it('can whisper discoveries to the GM and ping players', () => {
    const game = readyGame();
    game.command('!hexploration set announce gm');
    game.command('!hexploration set pingDiscoveries on');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const hex = game.objects.get(game.hexState().pages.page1.hexes['2,3'].id);
    game.command('!hexploration name Cave', [hex]);
    game.command('!hexploration reveal', [hex]);
    assert.ok(game.chat.some((c) => c.text.startsWith('/w gm') && /Cave/.test(c.text)));
    assert.equal(game.pings.length, 1);
  });
});

function addPin(game, grid, row, col, attrs = {}) {
  const [x, y] = hexToPixel(grid, row, col);
  return game.add('pin', { _pageid: 'page1', x, y, title: 'Shrine', visibleTo: 'all', ...attrs });
}

describe('map pins', () => {
  it('hides a marked pin from players and shows it again when found', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    const pin = addPin(game, JG_V, 3, 3, { title: 'Old Shrine' });
    game.command('!hexploration mark', [pin]);
    assert.equal(pin.attrs.visibleTo, 'all', 'waits for a fill');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    assert.equal(pin.attrs.visibleTo, '');
    const hex = game.hexState().pages.page1.hexes['3,3'];
    assert.equal(hex.iconId, pin.id);
    assert.equal(hex.iconType, 'pin');
    const hero = addToken(game, JG_V, 3, 1);
    game.move(hero, ...hexToPixel(JG_V, 3, 3));
    assert.equal(pin.attrs.visibleTo, 'all');
    assert.ok(
      game.chat.some((c) => /Location Discovered/.test(c.text) && /Old Shrine/.test(c.text))
    );
  });

  it('shows a GM-only pin to everyone when found, and undo restores it', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    const pin = addPin(game, JG_V, 2, 2, { visibleTo: '' });
    game.command('!hexploration mark', [pin]);
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    game.command('!hexploration undo');
    assert.equal(pin.attrs.visibleTo, '', 'undo puts the old visibility back');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    assert.equal(game.hexState().pages.page1.hexes['2,2'].iconId, pin.id, 'marked again');
    const hero = addToken(game, JG_V, 2, 0);
    game.move(hero, ...hexToPixel(JG_V, 2, 2));
    assert.equal(pin.attrs.visibleTo, 'all');
  });

  it('unmarks a pin and names the hex under a pin', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const pin = addPin(game, JG_V, 3, 3);
    game.command('!hexploration mark', [pin]);
    assert.equal(pin.attrs.visibleTo, '');
    game.command('!hexploration unmark', [pin]);
    assert.equal(pin.attrs.visibleTo, 'all');
    game.command('!hexploration name Well', [pin]);
    assert.equal(game.hexState().pages.page1.hexes['3,3'].name, 'Well');
  });

  it('asks for tokens or pins when nothing is selected', () => {
    const game = readyGame();
    game.command('!hexploration mark');
    assert.match(game.lastChat(), /tokens or map pins/);
  });
});

describe('area locations', () => {
  it('hides a large token under every hex it covers and uncovers them all at once', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 980, 700)]);
    const village = addToken(game, JG_V, 5, 6, {
      name: 'Village',
      controlledby: '',
      layer: 'map',
      width: 210,
      height: 210,
    });
    game.command('!hexploration mark', [village]);
    const hexes = game.hexState().pages.page1.hexes;
    const area = hexes['5,6'].area;
    assert.ok(area.length >= 4, `area has ${area.length} hexes`);
    for (const key of area) {
      assert.equal(hexes[key].areaKey, '5,6');
    }
    const before = hexCount(game);
    // Walk into the edge of the area, not its centre.
    const [edgeRow, edgeCol] = area[0].split(',').map(Number);
    const hero = addToken(game, JG_V, edgeRow, 0);
    game.move(
      hero,
      ...hexToPixel(JG_V, edgeRow, edgeCol),
      `${hexToPixel(JG_V, edgeRow, edgeCol - 1).join(',')}`
    );
    for (const key of ['5,6', ...area]) {
      assert.equal(game.hexState().pages.page1.hexes[key], undefined, `${key} revealed`);
    }
    assert.ok(before - hexCount(game) >= area.length + 1);
    assert.equal(village.attrs.layer, 'map');
    assert.equal(game.chat.filter((c) => /Location Discovered/.test(c.text)).length, 1);
  });

  it('links the area when the fill hides a large marked token, and unmark unlinks it', () => {
    const game = readyGame();
    const keep = addToken(game, JG_V, 5, 6, {
      name: 'Lake',
      controlledby: '',
      width: 210,
      height: 210,
    });
    game.command('!hexploration mark', [keep]);
    game.command('!hexploration fill', [drawRect(game, 0, 0, 980, 700)]);
    const hexes = game.hexState().pages.page1.hexes;
    const area = [...hexes['5,6'].area];
    assert.ok(area.length >= 4);
    game.command('!hexploration unmark', [keep]);
    assert.equal(hexes['5,6'].area, undefined);
    assert.ok(area.every((key) => hexes[key].areaKey === undefined));
  });
});

describe('hidden places', () => {
  it('draws a GM reticle that turns grey and stays when the place is found', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const hex = game.objects.get(game.hexState().pages.page1.hexes['2,3'].id);
    game.command('!hexploration place Hidden Grove', [hex]);
    const record = game.hexState().pages.page1.hexes['2,3'];
    const reticle = game.objects.get(record.reticleId);
    assert.equal(reticle.attrs.layer, 'gmlayer');
    assert.equal(reticle.attrs.stroke, '#ff4d4d');
    assert.equal(record.name, 'Hidden Grove');
    const hero = addToken(game, JG_V, 2, 1);
    game.move(hero, ...hexToPixel(JG_V, 2, 3));
    assert.ok(
      game.chat.some((c) => /Location Discovered/.test(c.text) && /Hidden Grove/.test(c.text))
    );
    assert.ok(game.objects.has(reticle.id), 'reticle kept');
    assert.equal(reticle.attrs.stroke, '#9a9a9a');
    const found = game.hexState().pages.page1.foundPlaces['2,3'];
    assert.equal(found.name, 'Hidden Grove');
    assert.ok(game.objects.has(found.labelId), 'label kept');
  });

  it('removes places with an empty name, and reset page removes found places', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const hexA = game.objects.get(game.hexState().pages.page1.hexes['2,3'].id);
    const hexB = game.objects.get(game.hexState().pages.page1.hexes['4,4'].id);
    game.command('!hexploration place Camp', [hexA, hexB]);
    const reticleB = game.hexState().pages.page1.hexes['4,4'].reticleId;
    game.command('!hexploration place', [hexB]);
    assert.equal(game.objects.has(reticleB), false);
    assert.equal(game.hexState().pages.page1.hexes['4,4'].name, undefined);
    const hero = addToken(game, JG_V, 2, 1);
    game.move(hero, ...hexToPixel(JG_V, 2, 3));
    const found = game.hexState().pages.page1.foundPlaces['2,3'];
    game.command('!hexploration reset page confirm');
    assert.equal(game.objects.has(found.reticleId), false);
    assert.equal(Object.keys(game.hexState().pages.page1.foundPlaces).length, 0);
  });
});

describe('explorer tokens', () => {
  it('lets a house token on the map layer reveal hexes', () => {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    const house = addToken(game, JG_V, 3, 1, { name: 'House', controlledby: '', layer: 'map' });
    game.move(house, ...hexToPixel(JG_V, 3, 2));
    assert.ok(hasHex(game, 3, 2), 'not an explorer yet');
    game.command('!hexploration explorer', [house]);
    assert.equal(hasHex(game, 3, 2), false, 'reveals where it stands');
    game.move(house, ...hexToPixel(JG_V, 3, 4));
    assert.equal(hasHex(game, 3, 4), false);
    game.command('!hexploration explorer off', [house]);
    game.move(house, ...hexToPixel(JG_V, 1, 4));
    assert.ok(hasHex(game, 1, 4));
    assert.equal(Object.keys(game.hexState().explorers).length, 0);
  });

  it('forgets a deleted explorer', () => {
    const game = readyGame();
    const ship = addToken(game, JG_V, 3, 1, { controlledby: '' });
    game.command('!hexploration explorer', [ship]);
    assert.equal(game.hexState().explorers[ship.id], 'page1');
    ship.remove();
    assert.equal(Object.keys(game.hexState().explorers).length, 0);
  });
});

describe('maintenance', () => {
  it('gives name labels from earlier versions a font on startup', () => {
    const first = readyGame();
    first.command('!hexploration fill', [drawRect(first, 0, 0, 700, 500)]);
    const hex = first.objects.get(first.hexState().pages.page1.hexes['2,3'].id);
    first.command('!hexploration name Cave', [hex]);
    const label = first.ofType('text')[0];
    // As 2.0.0 and 2.0.1 made it
    label.attrs.font_family = 'unset';
    // Restart the sandbox with the same objects and state
    first.ready();
    assert.equal(label.attrs.font_family, 'Arial');
    assert.ok(first.logs.some((line) => /gave 1 hex name label/.test(line)));
  });

  it('forgets hexes deleted by hand', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 400, 400)]);
    const before = hexCount(game);
    game.deleteObj(game.objects.get(game.hexState().pages.page1.hexes['1,1'].id));
    assert.equal(hexCount(game), before - 1);
  });

  it('rescan adopts hexes the mod does not know about', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 400, 400)]);
    const before = hexCount(game);
    game.hexState().pages.page1.hexes = {};
    game.command('!hexploration rescan');
    assert.equal(hexCount(game), before);
    assert.match(game.lastChat(), new RegExp(`Adopted: ${before}`));
  });

  it('calibrate re-files hexes when the grid moves', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 400, 400)]);
    const before = hexCount(game);
    const [x, y] = hexToPixel(JG_V, 2, 2);
    const token = game.add('graphic', {
      _pageid: 'page1',
      _subtype: 'token',
      layer: 'objects',
      left: x + 3,
      top: y - 2,
    });
    game.command('!hexploration calibrate', [token]);
    assert.match(game.lastChat(), /Grid calibrated/);
    assert.equal(hexCount(game), before);
    game.command('!hexploration calibrate reset');
    assert.match(game.lastChat(), /Calibration removed/);
  });

  it('page settings override the global settings', () => {
    const game = readyGame();
    game.command('!hexploration page set revealDistance 0');
    assert.equal(game.hexState().pages.page1.settings.revealDistance, 0);
    game.command('!hexploration page set fillColor red');
    assert.match(game.lastChat(), /can be set per page/);
    game.command('!hexploration page clear');
    assert.equal(Object.keys(game.hexState().pages.page1.settings).length, 0);
  });

  it('rejects invalid settings', () => {
    const game = readyGame();
    game.command('!hexploration set fillColor not a colour!');
    assert.match(game.lastChat(), /not a valid value/);
    game.command('!hexploration set revealDistance -3');
    assert.match(game.lastChat(), /not a valid value/);
  });

  it('shows status, help and the language list', () => {
    const game = readyGame();
    game.command('!hexploration status');
    assert.match(game.lastChat(), /Jumpgate/);
    game.command('!hexploration help');
    assert.match(game.lastChat(), /calibrate reset/);
    game.command('!hexploration set language');
    assert.match(game.lastChat(), /Choose a Language/);
  });
});

describe('restarts', () => {
  const plain = (value) => JSON.parse(JSON.stringify(value));

  it('keeps every kind of saved data', () => {
    const game = readyGame();
    game.command('!hexploration set maxDistance 2');
    game.command('!hexploration set revealMode glimpse');
    game.command('!hexploration set revealDistance 1');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 1000, 700)]);
    const pathAt = (key) => game.objects.get(game.hexState().pages.page1.hexes[key].id);
    // Found first, so it leaves a found place behind
    const grove = pathAt('1,1');
    game.command('!hexploration place Grove', [grove]);
    game.command('!hexploration reveal', [grove]);
    game.command('!hexploration place Camp', [pathAt('1,6')]);
    game.command('!hexploration name Cave', [pathAt('1,8')]);
    const village = addToken(game, JG_V, 5, 6, {
      controlledby: '',
      layer: 'map',
      width: 210,
      height: 210,
    });
    const pin = addPin(game, JG_V, 2, 10);
    const waiting = addToken(game, JG_V, 13, 16, { controlledby: '' });
    game.command('!hexploration mark', [village, pin, waiting]);
    const ship = addToken(game, JG_V, 13, 14, { controlledby: '', layer: 'map' });
    game.command('!hexploration explorer', [ship]);
    addToken(game, JG_V, 8, 3, { controlledby: '', showplayers_name: true });
    game.command('!hexploration rescan');
    const hero = addToken(game, JG_V, 4, 1);
    game.move(hero, ...hexToPixel(JG_V, 5, 1));
    game.command('!hexploration page set revealDistance 3');
    const [x, y] = hexToPixel(JG_V, 13, 18);
    const snapped = addToken(game, JG_V, 13, 18, { left: x + 1, top: y + 1, controlledby: '' });
    game.command('!hexploration calibrate', [snapped]);

    // The game really holds one of each before the restart
    const before = plain(game.hexState());
    const page = before.pages.page1;
    const hexes = Object.values(page.hexes);
    assert.equal(page.foundPlaces['1,1'].name, 'Grove');
    assert.equal(Object.keys(page.calibration).length, 4);
    assert.ok(hexes.some((h) => h.reticleId) && hexes.some((h) => h.nameId));
    assert.ok(hexes.some((h) => h.glimpsed) && hexes.every((h) => h.maxDistance === 2));
    assert.ok(hexes.some((h) => h.area) && hexes.some((h) => h.areaKey));
    assert.ok(hexes.some((h) => h.iconType === 'pin' && h.iconVisibleTo === 'all'));
    assert.ok(hexes.some((h) => h.iconLayer === 'map'));
    assert.equal(before.pendingLocations[waiting.id], 'page1');
    assert.equal(before.explorers[ship.id], 'page1');
    assert.equal(Object.keys(before.coveredTokens).length, 1);

    game.ready();
    assert.deepEqual(plain(game.hexState()), before);
  });

  it('drops damaged data and keeps the rest', () => {
    const hex = (id, extra) => ({ id, type: 'pathv2', ...extra });
    const game = createSandbox({
      state: {
        Hexploration: {
          schemaVersion: 2,
          config: { revealDistance: 'lots', strokeWidth: 3 },
          pages: {
            page1: {
              hexes: {
                '1,1': hex('-h1', { maxDistance: -4, area: ['x', 7], areaKey: 'nowhere' }),
                '1,2': hex('-h2', { type: 'blob', iconId: '-tok', iconLayer: 'weather' }),
                nonsense: hex('-h3'),
                '1,4': { name: 'no path' },
                '1,5': 'text',
              },
              settings: { revealDistance: 2, revealMode: 'sideways', fillColor: 'red' },
              calibration: { colStep: 70, rowStep: 'wide' },
              foundPlaces: { '2,2': { name: 'no reticle' }, bad: { reticleId: '-r' }, '3,3': null },
            },
            page2: 'broken',
          },
          pendingLocations: { '-a': 'page1', '-b': null },
          coveredTokens: { '-c': { pageId: 'page1' }, '-d': null },
          lastFill: 'yesterday',
        },
      },
    });
    games.push(game);
    game.add('page', { _id: 'page2', grid_type: 'hex' });
    for (const id of ['-h1', '-h2', '-h3']) {
      game.add('pathv2', { _id: id, _pageid: 'page1' });
    }
    game.add('graphic', { _id: '-tok', _pageid: 'page1', layer: 'gmlayer', left: 0, top: 0 });
    game.ready();

    const s = plain(game.hexState());
    assert.equal(s.config.revealDistance, 1, 'bad setting gets its default');
    assert.equal(s.config.strokeWidth, 3);
    assert.deepEqual(s.pages.page1, {
      hexes: {
        '1,1': { id: '-h1', type: 'pathv2', row: 1, col: 1 },
        '1,2': { id: '-h2', type: null, row: 1, col: 2, iconId: '-tok' },
      },
      settings: { revealDistance: 2 },
      calibration: null,
      foundPlaces: {},
    });
    assert.deepEqual(s.pages.page2.hexes, {});
    assert.deepEqual(s.pendingLocations, { '-a': 'page1' });
    assert.deepEqual(s.coveredTokens, {});
    assert.equal(s.lastFill, null);
  });

  it('forgets a page deleted while the game was closed', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 400, 400)]);
    game.objects.delete('page1');
    game.ready();
    assert.equal(game.hexState().pages.page1, undefined);
    assert.ok(game.chat.some((c) => /no longer exist/.test(c.text)));
  });
});

describe('deleted objects', () => {
  it('forgets the hexes of a deleted page', () => {
    const game = readyGame();
    game.command('!hexploration fill', [drawRect(game, 0, 0, 400, 400)]);
    game.objects.get('page1').remove();
    assert.equal(game.hexState().pages.page1, undefined);
  });

  it('forgets a pin deleted while it waits for a fill', () => {
    const game = readyGame();
    const pin = addPin(game, JG_V, 2, 2);
    game.command('!hexploration mark', [pin]);
    assert.equal(game.hexState().pendingLocations[pin.id], 'page1');
    pin.remove();
    assert.equal(pin.id in game.hexState().pendingLocations, false);
  });

  it('the public API ignores a token that is gone', () => {
    const game = readyGame();
    assert.equal(game.sandbox.Hexploration.revealAround('-gone'), 0);
  });
});

describe('rescanning', () => {
  function filledGame() {
    const game = readyGame();
    game.command('!hexploration set revealDistance 0');
    game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
    return game;
  }
  const hexAt = (game, key) => game.hexState().pages.page1.hexes[key];

  it('drops hexes whose path vanished without an event, with their labels', () => {
    const game = filledGame();
    const hex = hexAt(game, '2,3');
    game.command('!hexploration name Cave', [game.objects.get(hex.id)]);
    const { nameId } = hexAt(game, '2,3');
    game.objects.delete(hex.id);
    game.command('!hexploration rescan');
    assert.equal(hasHex(game, 2, 3), false);
    assert.equal(game.objects.has(nameId), false);
  });

  it('forgets labels, icons, areas and reticles deleted by hand', () => {
    const game = filledGame();
    game.command('!hexploration place Camp', [game.objects.get(hexAt(game, '1,2').id)]);
    const lake = addToken(game, JG_V, 4, 5, { controlledby: '', width: 210, height: 210 });
    game.command('!hexploration mark', [lake]);
    const { nameId, reticleId } = hexAt(game, '1,2');
    const area = [...hexAt(game, '4,5').area];
    assert.ok(area.length > 0);
    for (const id of [nameId, reticleId, lake.id]) {
      game.objects.delete(id);
    }
    game.command('!hexploration rescan');
    assert.equal(hexAt(game, '1,2').nameId, undefined);
    assert.equal(hexAt(game, '1,2').reticleId, undefined);
    assert.equal(hexAt(game, '4,5').iconId, undefined);
    assert.ok(area.every((key) => hexAt(game, key).areaKey === undefined));
  });

  it('unlinks the area of a place whose centre hex is gone', () => {
    const game = filledGame();
    const lake = addToken(game, JG_V, 4, 5, { controlledby: '', width: 210, height: 210 });
    game.command('!hexploration mark', [lake]);
    const centre = hexAt(game, '4,5');
    const area = [...centre.area];
    game.objects.delete(centre.id);
    game.command('!hexploration rescan');
    assert.ok(area.every((key) => hexAt(game, key).areaKey === undefined));
  });

  it('re-links labels and hidden white-tower tokens after the records are lost', () => {
    const game = filledGame();
    game.command('!hexploration name Cave', [game.objects.get(hexAt(game, '2,3').id)]);
    const { nameId } = hexAt(game, '2,3');
    const [x, y] = hexToPixel(JG_V, 3, 5);
    game.add('text', {
      _pageid: 'page1',
      layer: 'gmlayer',
      text: 'GM note',
      left: x + 20,
      top: y,
    });
    const tower = addToken(game, JG_V, 4, 4, {
      controlledby: '',
      layer: 'gmlayer',
      statusmarkers: 'white-tower',
    });
    addToken(game, JG_V, 4, 2, { controlledby: '', layer: 'gmlayer' });
    game.hexState().pages.page1.hexes = {};
    game.command('!hexploration rescan');
    assert.equal(hexAt(game, '2,3').nameId, nameId);
    assert.equal(hexAt(game, '2,3').name, 'Cave');
    assert.equal(hexAt(game, '4,4').iconId, tower.id);
    assert.equal(hexAt(game, '4,2').iconId, undefined, 'an ordinary GM token is left alone');
    assert.equal(hexAt(game, '3,5').nameId, undefined, 'a note off the centre is left alone');
  });

  it('removes a found place, and its label, when its reticle was deleted', () => {
    const game = filledGame();
    const path = game.objects.get(hexAt(game, '2,3').id);
    game.command('!hexploration place Grove', [path]);
    game.command('!hexploration reveal', [path]);
    const { reticleId, labelId } = game.hexState().pages.page1.foundPlaces['2,3'];
    game.command('!hexploration rescan');
    assert.ok(game.hexState().pages.page1.foundPlaces['2,3'], 'kept while its reticle exists');
    game.objects.delete(reticleId);
    game.command('!hexploration rescan');
    assert.equal(game.hexState().pages.page1.foundPlaces['2,3'], undefined);
    assert.equal(game.objects.has(labelId), false);
  });

  it('does not adopt drawings that are not hexes', () => {
    const game = filledGame();
    const before = hexCount(game);
    // Six corners, centred on a hex, but half the size
    const [x, y] = hexToPixel(JG_V, 10, 15);
    const small = [0, 60, 120, 180, 240, 300, 0].map((deg) => [
      18 + 18 * Math.sin((deg * Math.PI) / 180),
      18 - 18 * Math.cos((deg * Math.PI) / 180),
    ]);
    game.add('pathv2', {
      _pageid: 'page1',
      layer: 'objects',
      shape: 'pol',
      points: JSON.stringify(small),
      x,
      y,
    });
    drawRect(game, 900, 600, 1000, 700);
    game.command('!hexploration rescan');
    assert.equal(hexCount(game), before);
  });
});

it('undo puts back the look and reveal distance of hexes a second fill restyled', () => {
  const game = readyGame();
  game.command('!hexploration set fillColor #112233');
  game.command('!hexploration set maxDistance 2');
  game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
  const hexes = game.hexState().pages.page1.hexes;
  const total = hexCount(game);
  hexes['2,2'].glimpsed = true;
  delete hexes['3,3'].maxDistance;
  game.command('!hexploration set fillColor #445566');
  game.command('!hexploration set maxDistance 1');
  game.command('!hexploration fill', [drawRect(game, 0, 0, 700, 500)]);
  const path = game.objects.get(hexes['2,2'].id);
  assert.equal(path.attrs.fill, '#445566');
  assert.equal(hexes['2,2'].maxDistance, 1);
  assert.equal(hexes['2,2'].glimpsed, undefined);
  game.command('!hexploration undo');
  assert.equal(hexCount(game), total);
  assert.equal(path.attrs.fill, '#112233');
  assert.equal(hexes['2,2'].maxDistance, 2);
  assert.equal(hexes['2,2'].glimpsed, true);
  assert.equal(hexes['3,3'].maxDistance, undefined);
});

it('accepts language codes in any case, and refuses unknown ones', () => {
  const game = readyGame();
  for (const [typed, code] of [
    ['FR', 'fr'],
    ['pt-br', 'pt-BR'],
    ['EN', 'en-US'],
  ]) {
    game.command(`!hexploration set language ${typed}`);
    assert.equal(game.hexState().config.language, code, typed);
  }
  game.command('!hexploration set language klingon');
  assert.equal(game.hexState().config.language, 'en-US');
});

it('refuses the names of built-in JavaScript properties as languages', () => {
  const game = readyGame();
  game.command('!hexploration set language fr');
  for (const name of ['constructor', 'toString', 'hasOwnProperty', '__proto__']) {
    game.command(`!hexploration set language ${name}`);
    assert.equal(game.hexState().config.language, 'fr', name);
  }
});

describe('re-filing hexes when the grid moves', () => {
  const pageOf = (game) => game.hexState().pages.page1;
  const hexAt = (game, key) => pageOf(game).hexes[key];
  const pathAt = (game, key) => game.objects.get(hexAt(game, key).id);

  function filledGame(gridType = 'hex', gridOffset = [0, 0]) {
    const game = readyGame();
    const page = game.objects.get('page1').attrs;
    page.grid_type = gridType;
    [page.grid_offset_x, page.grid_offset_y] = gridOffset;
    game.command('!hexploration set revealDistance 0');
    game.command('!hexploration fill', [drawRect(game, 210, 250, 700, 610)]);
    return game;
  }

  // The page's grid as the Mod sees it now.
  function gridOf(game) {
    const page = game.objects.get('page1').attrs;
    return createGrid({
      gridType: page.grid_type,
      jumpgate: true,
      offsetX: page.grid_offset_x,
      offsetY: page.grid_offset_y,
      calibration: pageOf(game).calibration,
    });
  }

  function moveGrid(game, x, y) {
    const page = game.objects.get('page1').attrs;
    page.grid_offset_x += x;
    page.grid_offset_y += y;
  }

  // Every hex is filed under the cell it is drawn in.
  function assertFiled(game, label = '') {
    const grid = gridOf(game);
    for (const [key, hex] of Object.entries(pageOf(game).hexes)) {
      const { x, y } = game.objects.get(hex.id).attrs;
      assert.equal(pixelToHex(grid, x, y).join(','), key, `${label} ${key}`);
      assert.equal(`${hex.row},${hex.col}`, key);
    }
  }

  // Puts each hex's drawing where the next one's was.
  function rotateDrawings(game, keys) {
    const paths = keys.map((key) => pathAt(game, key));
    const spots = paths.map((path) => ({ x: path.attrs.x, y: path.attrs.y }));
    paths.forEach((path, i) => Object.assign(path.attrs, spots[(i + 1) % spots.length]));
  }

  function calibrateOn(game, row, col) {
    const token = addToken(game, gridOf(game), row, col, { controlledby: '' });
    game.command('!hexploration calibrate', [token]);
    token.remove();
  }

  const SHIFTS = {
    hex: [
      [70, 0],
      [-70, 0],
      [0, 121.244],
      [0, -121.244],
      [140, 121.244],
      [-140, -121.244],
    ],
    hexr: [
      [0, 70],
      [0, -70],
      [121.244, 0],
      [-121.244, 0],
      [121.244, 140],
      [-121.244, -140],
    ],
  };
  for (const [gridType, shifts] of Object.entries(SHIFTS)) {
    for (const [x, y] of shifts) {
      it(`one rescan re-files every hex of a ${gridType} page moved by ${x},${y}`, () => {
        const game = filledGame(gridType);
        const total = hexCount(game);
        assert.ok(total > 20);
        moveGrid(game, x, y);
        game.command('!hexploration rescan');
        assert.equal(hexCount(game), total);
        assert.match(game.lastChat(), new RegExp(`Kept: 0\\..*Re-filed: ${total}\\.`));
        assertFiled(game);
      });
    }
  }

  it('uncovers the hex a token steps onto after the grid moved', () => {
    const game = filledGame();
    moveGrid(game, -70, 0);
    game.command('!hexploration rescan');
    const target = pathAt(game, '6,6');
    const { x, y } = target.attrs;
    const before = hexCount(game);
    const hero = addToken(game, gridOf(game), 6, 6, { left: x - 1, top: y });
    game.move(hero, x, y);
    assert.equal(game.objects.has(target.id), false);
    assert.equal(hexCount(game), before - 1);
  });

  it('re-files hexes that were swapped or rotated by hand', () => {
    for (const keys of [
      ['6,5', '6,6'],
      ['6,4', '6,5', '7,6'],
    ]) {
      const game = filledGame();
      rotateDrawings(game, keys);
      game.command('!hexploration rescan');
      assert.match(game.lastChat(), new RegExp(`Re-filed: ${keys.length}\\.`));
      assertFiled(game, keys.join(' '));
    }
  });

  it('leaves hexes alone when their new cell is taken', () => {
    const game = filledGame();
    const total = hexCount(game);
    // A row of three drawn one place along, but the last cell's own hex stays there
    const spot = (key) => {
      const { x, y } = pathAt(game, key).attrs;
      return { x, y };
    };
    const [second, third] = [spot('6,5'), spot('6,6')];
    Object.assign(pathAt(game, '6,5').attrs, third);
    Object.assign(pathAt(game, '6,4').attrs, second);
    const ids = ['6,4', '6,5', '6,6'].map((key) => hexAt(game, key).id);
    game.command('!hexploration rescan');
    assert.equal(hexCount(game), total);
    assert.deepEqual(
      ['6,4', '6,5', '6,6'].map((key) => hexAt(game, key).id),
      ids
    );
    assert.match(game.lastChat(), new RegExp(`Kept: ${total}\\..*Re-filed: 0\\.`));
  });

  it('calibrating on a hex centre never renumbers the page', () => {
    for (const [gridType, ...offset] of [
      ['hex', 36, 0],
      ['hex', 50, 0],
      ['hex', -50, 0],
      ['hex', 0, 90],
      ['hex', 0, -90],
      ['hexr', 0, -40],
      ['hexr', 90, 0],
    ]) {
      const label = `${gridType} ${offset}`;
      const game = filledGame(gridType, offset);
      const ids = (g) =>
        Object.fromEntries(Object.entries(pageOf(g).hexes).map(([key, hex]) => [key, hex.id]));
      const before = ids(game);
      calibrateOn(game, 5, 5);
      assert.deepEqual(ids(game), before, label);
      assert.match(game.lastChat(), /re-filed 0/, label);
      assertFiled(game, label);
    }
  });

  it('mends a page an older version calibrated, whichever way its hexes were renumbered', () => {
    for (const shift of [70, -70]) {
      const game = filledGame();
      const total = hexCount(game);
      const base = gridOf(game);
      pageOf(game).calibration = {
        colStep: base.colStep,
        rowStep: base.rowStep,
        originX: base.originX + shift,
        originY: base.originY,
      };
      calibrateOn(game, 5, 5);
      assert.equal(hexCount(game), total);
      assertFiled(game, `${shift}`);
      game.command('!hexploration calibrate reset');
      assertFiled(game, `${shift} reset`);
    }
  });

  for (const shift of [70, -70]) {
    describe(`by one hex (${shift} px)`, () => {
      const moveAndRescan = (game) => {
        moveGrid(game, shift, 0);
        game.command('!hexploration rescan');
      };

      it('undo still removes the hexes the fill made', () => {
        const game = filledGame();
        moveAndRescan(game);
        game.command('!hexploration undo');
        assert.equal(hexCount(game), 0);
        assert.equal(game.ofType('pathv2').filter((p) => p.attrs.shape === 'pol').length, 0);
      });

      it('undo still puts back the hexes the fill restyled', () => {
        const game = filledGame();
        const path = pathAt(game, '6,6');
        const before = path.attrs.fill;
        game.command('!hexploration set fillColor #445566');
        game.command('!hexploration fill', [drawRect(game, path.attrs.x - 40, 250, 700, 610)]);
        assert.equal(path.attrs.fill, '#445566');
        moveAndRescan(game);
        game.command('!hexploration undo');
        assert.ok(game.ofType('pathv2').every((p) => p.attrs.fill !== '#445566'));
        assert.equal(path.attrs.fill, before);
      });

      it('an area location keeps every hex of its area', () => {
        const game = filledGame();
        const lake = addToken(game, JG_V, 6, 6, {
          controlledby: '',
          layer: 'map',
          width: 210,
          height: 210,
        });
        game.command('!hexploration mark', [lake]);
        const members = ['6,6', ...hexAt(game, '6,6').area].map((key) => hexAt(game, key).id);
        assert.ok(members.length > 4);
        moveAndRescan(game);
        const centre = Object.values(pageOf(game).hexes).find((hex) => hex.iconId === lake.id);
        assert.equal(`${centre.row},${centre.col}`, shift > 0 ? '6,5' : '6,7');
        assert.equal(centre.area.length, members.length - 1);
        // Revealing one of its hexes still uncovers the whole area
        game.command('!hexploration reveal', [pathAt(game, centre.area[0])]);
        assert.ok(members.every((id) => !game.objects.has(id)));
      });

      it('found places move with their reticles', () => {
        const game = filledGame();
        for (const [key, name] of [
          ['6,5', 'Grove'],
          ['6,6', 'Camp'],
        ]) {
          const path = pathAt(game, key);
          game.command(`!hexploration place ${name}`, [path]);
          game.command('!hexploration reveal', [path]);
        }
        moveAndRescan(game);
        const step = shift > 0 ? -1 : 1;
        const places = pageOf(game).foundPlaces;
        assert.deepEqual(Object.keys(places).sort(), [`6,${5 + step}`, `6,${6 + step}`].sort());
        assert.equal(places[`6,${5 + step}`].name, 'Grove');
        assert.equal(places[`6,${6 + step}`].name, 'Camp');
      });
    });
  }

  it('undoes a fill saved before restyled hexes were recorded by path', () => {
    const game = filledGame();
    const path = pathAt(game, '6,6');
    const before = path.attrs.fill;
    game.command('!hexploration set fillColor #445566');
    game.command('!hexploration fill', [drawRect(game, 210, 250, 700, 610)]);
    const { restyled } = game.hexState().lastFill;
    for (const entry of restyled) {
      delete entry.id;
    }
    restyled.push({ ...restyled[0], key: '30,30' });
    game.command('!hexploration undo');
    assert.equal(path.attrs.fill, before);
  });

  it('drops area links to hexes that are gone before the others move', () => {
    const game = filledGame();
    const lake = addToken(game, JG_V, 6, 6, { controlledby: '', width: 210, height: 210 });
    game.command('!hexploration mark', [lake]);
    const centre = hexAt(game, '6,6');
    game.objects.delete(centre.id);
    moveGrid(game, 70, 0);
    game.command('!hexploration rescan');
    assert.ok(Object.values(pageOf(game).hexes).every((hex) => !hex.areaKey && !hex.area));
  });
});

describe('Legacy games and v1 upgrade', () => {
  it('draws Legacy paths in a Legacy game', () => {
    const game = readyGame({ jumpgate: false });
    game.command('!hexploration fill', [drawRect(game, 0, 0, 400, 400, false)]);
    assert.ok(hexCount(game) > 0);
    assert.equal(game.ofType('pathv2').length, 0);
    assert.ok(game.ofType('path').every((p) => typeof p.attrs._path === 'string'));
  });

  it('migrates v1 state and keeps v1 commands working', () => {
    const v1State = {
      Hexploration: {
        pageHexes: { page1: {} },
        hexIdMap: {},
        config: {
          fillColor: '#FFFF88',
          labelColor: '#333333',
          strokeColor: '#DDDD88',
          strokeWidth: 0,
          revealDistance: 2,
        },
      },
    };
    const game = createSandbox({ jumpgate: false, state: v1State });
    // A v1 hex path at 1,1 with a name.
    const [x, y] = hexToPixel(LEGACY_V, 1, 1);
    const path = game.add('path', {
      _pageid: 'page1',
      layer: 'objects',
      _path: '[]',
      left: x,
      top: y,
      width: 75,
      height: 88,
    });
    v1State.Hexploration.pageHexes.page1['1,1'] = { id: path.id, name: 'Old Mill' };
    v1State.Hexploration.hexIdMap[path.id] = ['page1', '1,1'];
    game.ready();

    const s = game.hexState();
    assert.equal(s.schemaVersion, 2);
    assert.equal(s.config.revealDistance, 2);
    assert.equal(s.config.fillColor, '#FFFF88');
    assert.equal(s.pages.page1.hexes['1,1'].name, 'Old Mill');
    assert.ok(game.chat.some((c) => /have been upgraded/.test(c.text)));

    game.command('!hexploration_showMenuMain');
    assert.match(game.lastChat(), /Inverse Fill/);
    game.command('!hexploration_configModifyProperty color&&#000000&&#111111&&#222222');
    assert.equal(s.config.strokeColor, '#111111');
    game.command('!hexploration_configModifyProperty revealDistance&&3');
    assert.equal(s.config.revealDistance, 3);
  });

  it('prunes hexes whose paths vanished while the API was off', () => {
    const state = {
      Hexploration: {
        pageHexes: { page1: { '1,1': { id: '-gone' } } },
        hexIdMap: { '-gone': ['page1', '1,1'] },
        config: {},
      },
    };
    const game = readyGame({ state });
    assert.equal(hexCount(game), 0);
    assert.ok(game.chat.some((c) => /no longer exist/.test(c.text)));
  });
});

it('the handouts get the Hexploration journal icon, also handouts made before', async () => {
  const icon = 'https://files.d20.io/images/506991610/wA01u-0IKz95GyhucoVyhg/thumb.webp';
  const api = createSandbox();
  api.sandbox.createObj('handout', { name: 'Hexploration - Help', avatar: '' });
  await api.ready();
  const handouts = api.sandbox
    .findObjs({ _type: 'handout' })
    .filter((h) => h.get('name').startsWith('Hexploration - '));
  assert.ok(handouts.length >= 2);
  for (const handout of handouts) {
    assert.equal(handout.get('avatar'), icon, handout.get('name'));
  }
});
