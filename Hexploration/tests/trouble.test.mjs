// Tests of what the GM sees when something is wrong: commands with nothing to
// work on, pages without hexes, objects that have gone, and Roll20 refusing
// to make or remove things.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createGrid, hexToPixel } from '../src/grid.js';
import { createSandbox } from './roll20-stub.mjs';

const GRID = createGrid({ gridType: 'hex', jumpgate: true });

/** Starts a game, with any settings given. */
function start(settings = {}, options = {}) {
  const game = createSandbox(options);
  game.ready();
  for (const [key, value] of Object.entries(settings)) {
    game.command(`!hexploration set ${key} ${value}`);
  }
  return game;
}

/** Adds a drawn rectangle covering pixel bounds. */
function drawRect(game, left, top, right, bottom) {
  return game.add('pathv2', {
    _pageid: 'page1',
    layer: 'objects',
    shape: 'rec',
    points: JSON.stringify([
      [0, 0],
      [right - left, bottom - top],
    ]),
    x: (left + right) / 2,
    y: (top + bottom) / 2,
  });
}

/** Covers part of the page with hexes. */
function fill(game) {
  game.command('!hexploration fill', [drawRect(game, 0, 0, 600, 600)]);
  assert.ok(hexes(game).length > 50);
}

function hexes(game) {
  return Object.keys(game.hexState().pages.page1?.hexes || {});
}

function hexAt(game, row, col) {
  return game.hexState().pages.page1.hexes[`${row},${col}`];
}

function addToken(game, row, col, attrs = {}) {
  const [left, top] = hexToPixel(GRID, row, col);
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

function moveTo(game, token, row, col) {
  game.move(token, ...hexToPixel(GRID, row, col));
}

/** Runs a command, and returns what it says. */
function reply(game, command, selected) {
  const before = game.chat.length;
  game.command(`!hexploration ${command}`, selected);
  return game.chat
    .slice(before)
    .map((m) => m.text)
    .join('\n');
}

/** Makes createObj fail for one kind of object. */
function breakCreate(game, type, how) {
  const real = game.sandbox.createObj;
  game.sandbox.createObj = (kind, attrs) => (kind === type ? how() : real(kind, attrs));
  return () => {
    game.sandbox.createObj = real;
  };
}

/** Deletes an object as Roll20 does when no event reaches the Mod. */
function vanish(game, id) {
  assert.ok(game.objects.delete(id));
}

describe('commands that cannot work', () => {
  const NOTHING_SELECTED = [
    ['fill', /Select one or more drawn shapes to fill/],
    ['fill inverse', /Select one or more drawn shapes to fill/],
    ['conceal', /Select drawn shapes or tokens to conceal/],
    ['reveal', /Select hexes, drawn shapes or tokens to reveal/],
    ['explore', /Select one or more tokens first/],
    ['explorer', /Select one or more tokens first/],
    ['name Mill', /Select one or more hexes/],
    ['place Mill', /Select one or more hexes/],
    ['mark', /tokens or map pins first/],
    ['calibrate', /Select one or two tokens snapped to hex centres/],
    ['undo', /There is no fill to undo/],
  ];
  for (const [command, says] of NOTHING_SELECTED) {
    it(`"${command}" with nothing selected says what to select`, () => {
      const game = start();
      const state = JSON.stringify(game.hexState());
      assert.match(reply(game, command), says);
      assert.equal(JSON.stringify(game.hexState()), state, 'nothing changed');
    });
  }

  const MISTYPED = [
    ['reset', /Unknown command: reset/],
    ['reset game', /Unknown command: reset game/],
    ['page dance', /Unknown command: page dance/],
    ['page set hexLayer objects', /Settings that can be set per page: revealDistance,/],
    ['page set', /Settings that can be set per page/],
    ['page set revealDistance far', /&quot;far&quot; is not a valid value for revealDistance/],
    ['set revealDistance 1.5', /&quot;1\.5&quot; is not a valid value for revealDistance/],
    ['set language xx', /&quot;xx&quot; is not a valid value for language/],
  ];
  for (const [command, says] of MISTYPED) {
    it(`"${command}" is refused`, () => {
      const game = start();
      const before = JSON.stringify(game.hexState().config);
      assert.match(reply(game, command), says);
      assert.equal(JSON.stringify(game.hexState().config), before);
      assert.deepEqual(game.hexState().pages.page1?.settings ?? {}, {});
    });
  }

  it('on a page with square cells, each says the page has no hex grid', () => {
    const game = start();
    game.objects.get('page1').attrs.grid_type = 'square';
    const token = addToken(game, 1, 1);
    const shape = drawRect(game, 0, 0, 300, 300);
    for (const command of ['fill', 'conceal', 'reveal', 'reset page']) {
      assert.match(reply(game, command, [shape]), /does not use a hex grid/, command);
    }
    const onTokens = ['name Mill', 'place Mill', 'mark', 'unmark', 'calibrate'];
    for (const command of [...onTokens, 'page', 'rescan', 'status']) {
      assert.match(reply(game, command, [token]), /does not use a hex grid/, command);
    }
    assert.ok(game.objects.has(shape.id), 'the shape is still there');
    assert.deepEqual(hexes(game), []);
  });

  it('when the page cannot be found, they say so', () => {
    const game = start();
    game.objects.get('gm1').attrs._lastpage = '';
    game.sandbox.Campaign().attrs.playerpageid = 'page9';
    assert.match(reply(game, 'status'), /Could not find the page/);
  });

  it('a shape that holds no hex centre is refused', () => {
    const game = start();
    for (const command of ['fill', 'conceal']) {
      const shape = drawRect(game, 1, 1, 3, 3);
      assert.match(reply(game, command, [shape]), /does not contain any hex centres/);
    }
    assert.deepEqual(hexes(game), []);
  });

  it('a fill of far too many hexes is refused', () => {
    const game = start();
    Object.assign(game.objects.get('page1').attrs, { width: 200, height: 200 });
    const says = reply(game, 'fill inverse', [drawRect(game, 0, 0, 300, 300)]);
    assert.match(says, /too many hexes in one go \(\d{5}\)/);
    assert.deepEqual(hexes(game), []);
  });

  it('a calibration that fails leaves the page calibrated as it was', () => {
    const game = start();
    const off = addToken(game, 1, 1);
    off.set('left', off.get('left') + 5);
    reply(game, 'calibrate', [off]);
    const before = JSON.stringify(game.hexState().pages.page1.calibration);
    assert.notEqual(before, 'null');
    const says = reply(game, 'calibrate', [addToken(game, 1, 1), addToken(game, 4, 1)]);
    assert.match(says, /Those tokens cannot be used to calibrate/);
    assert.equal(JSON.stringify(game.hexState().pages.page1.calibration), before);
  });

  it("a setting named after one of JavaScript's own is unknown", () => {
    assert.match(reply(start(), 'set constructor x'), /Unknown setting/);
  });

  it('tokens on different rows cannot calibrate the grid', () => {
    const game = start();
    const says = reply(game, 'calibrate', [addToken(game, 1, 1), addToken(game, 4, 1)]);
    assert.match(says, /Those tokens cannot be used to calibrate/);
  });

  it('objects deleted since they were selected are left out', () => {
    const game = start();
    fill(game);
    const gone = addToken(game, 2, 2);
    vanish(game, gone.id);
    const says = reply(game, 'reveal', [gone, addToken(game, 3, 3)]);
    assert.match(says, /Hexes revealed: 1/);
    assert.ok(hexAt(game, 2, 2));
  });

  it('commands from versions before 2 are refused the same way', () => {
    const game = start();
    const says = (command) => {
      game.command(command);
      return game.lastChat();
    };
    assert.match(says('!hexploration_fillPoly'), /Select one or more drawn shapes/);
    assert.match(says('!hexploration_fillInversePoly'), /Select one or more drawn shapes/);
    assert.match(says('!hexploration_hexModifyProperty name&&Mill'), /Select one or more hexes/);
    assert.match(says('!hexploration_configModifyProperty dance&&1'), /Unknown setting: dance/);
    const before = game.chat.length;
    game.command('!hexploration_configModifyProperty revealDistance&&far');
    assert.match(game.chat[before].text, /&quot;far&quot; is not a valid value/);
    assert.equal(game.hexState().config.revealDistance, 1, 'unchanged');
  });
});

describe('which page a command works on', () => {
  /** A game with a second hex page. */
  function twoPages() {
    const game = start();
    game.add('page', { _id: 'page2', name: 'The Marsh', grid_type: 'hex', width: 5, height: 5 });
    game.objects.get('gm1').attrs._lastpage = '';
    return game;
  }

  it("is the players' page when the GM's is not known", () => {
    assert.match(reply(twoPages(), 'status'), /Hex Map/);
  });

  it('is the page the GM was sent to on their own', () => {
    const game = twoPages();
    game.sandbox.Campaign().attrs.playerspecificpages = { gm1: 'page2' };
    assert.match(reply(game, 'status'), /The Marsh/);
  });
});

describe('when Roll20 does not do as it is asked', () => {
  it('a fill says how many hexes could not be drawn', () => {
    const game = start();
    breakCreate(game, 'pathv2', () => undefined);
    const says = reply(game, 'fill', [drawRect(game, 0, 0, 300, 300)]);
    assert.match(says, /Hexes drawn: 0/);
    assert.match(says, /Hexes that could not be drawn: [1-9]/);
    assert.deepEqual(hexes(game), []);
  });

  it('a fill carries on past an error', () => {
    const game = start();
    let calls = 0;
    const real = game.sandbox.createObj;
    game.sandbox.createObj = (type, attrs) => {
      calls += 1;
      if (calls === 2) {
        throw new Error('no room');
      }
      return real(type, attrs);
    };
    const says = reply(game, 'fill', [drawRect(game, 0, 0, 300, 300)]);
    assert.match(says, /could not be drawn: 1\./);
    assert.ok(hexes(game).length > 5);
    assert.ok(game.logs.some((l) => /batch item failed: no room/.test(l)));
  });

  it('an error after a fill does not stop the Mod', () => {
    const game = start();
    const { sendChat } = game.sandbox;
    game.sandbox.sendChat = () => {
      throw new Error('chat is down');
    };
    game.command('!hexploration fill', [drawRect(game, 0, 0, 300, 300)]);
    assert.ok(game.logs.some((l) => /batch completion failed: chat is down/.test(l)));
    game.sandbox.sendChat = sendChat;
    assert.match(reply(game, 'status'), /Hex Map/);
  });

  it('an object that will not go away does not stop a reset', () => {
    const game = start();
    fill(game);
    const count = hexes(game).length;
    const [path] = game.ofType('pathv2');
    path.remove = () => {
      throw new Error('locked');
    };
    const says = reply(game, 'reset page confirm');
    assert.match(says, new RegExp(`Hexes removed from the page: ${count}\\.`));
    assert.deepEqual(hexes(game), []);
    assert.deepEqual(game.ofType('pathv2'), [path]);
    assert.ok(game.logs.some((l) => /could not remove object: locked/.test(l)));
  });

  it('a hidden place whose reticle cannot be drawn still gets its name', () => {
    const game = start();
    fill(game);
    breakCreate(game, 'pathv2', () => undefined);
    reply(game, 'place Old Mill', [addToken(game, 3, 3)]);
    assert.equal(hexAt(game, 3, 3).name, 'Old Mill');
    assert.equal(hexAt(game, 3, 3).reticleId, undefined);
  });

  it('an error in a command is reported to the GM and logged', () => {
    const game = start();
    game.sandbox.Campaign = () => {
      throw new Error('<no campaign>');
    };
    game.objects.get('gm1').attrs._lastpage = '';
    const says = reply(game, 'status');
    assert.match(says, /Something went wrong: &lt;no campaign&gt;/);
    assert.match(says, /API console log/);
    assert.ok(game.logs.some((l) => /ERROR: <no campaign>/.test(l)));
  });

  it('an error when a token moves is logged, and the next move works', () => {
    const game = start();
    fill(game);
    const token = addToken(game, 3, 3);
    const get = token.get;
    token.get = () => {
      throw new Error('bad token');
    };
    moveTo(game, token, 4, 3);
    assert.ok(game.logs.some((l) => /ERROR in change:graphic: bad token/.test(l)));
    assert.ok(hexAt(game, 4, 3));
    token.get = get;
    moveTo(game, token, 5, 3);
    assert.equal(hexAt(game, 5, 3), undefined);
  });

  it('a startup that fails is logged, and commands stay quiet', () => {
    const game = createSandbox();
    breakCreate(game, 'handout', () => {
      throw new Error('no journal');
    });
    game.ready();
    assert.ok(game.logs.some((l) => /ERROR during startup: no journal/.test(l)));
    assert.equal(reply(game, 'status'), '');
    game.move(addToken(game, 1, 1), 5, 5);
    assert.equal(game.chat.length, 0);
  });

  it('a game whose handouts cannot be made still starts', () => {
    const game = createSandbox();
    breakCreate(game, 'handout', () => undefined);
    game.ready();
    assert.deepEqual(game.ofType('handout'), []);
    assert.match(reply(game, 'status'), /Hex Map/);
  });

  it('spare copies of a handout are removed', () => {
    const game = createSandbox();
    const name = 'Hexploration - Help';
    const first = game.add('handout', { name });
    game.add('handout', { name });
    game.ready();
    const left = game.ofType('handout').filter((h) => h.attrs.name === name);
    assert.deepEqual(left, [first]);
    assert.match(first.attrs.notes, /!hexploration/);
  });

  it('the handouts take the name of the language, and keep it when the Mod starts again', () => {
    const game = start();
    const [help, deck] = ['Hexploration - Help', 'Hexploration - Command Deck'].map((name) =>
      game.ofType('handout').find((h) => h.attrs.name === name)
    );
    const names = () =>
      game
        .ofType('handout')
        .map((h) => h.attrs.name)
        .sort();
    game.command('!hexploration set language de');
    assert.deepEqual(names(), ['Hexploration - Command Deck', 'Hexploration - Hilfe'].sort());
    assert.equal(help.attrs.name, 'Hexploration - Hilfe');
    assert.match(deck.attrs.notes, /Command Deck • v/);
    assert.match(reply(game, 'help'), /Hexploration - Hilfe/);
    game.ready();
    assert.equal(game.ofType('handout').length, 2);
    game.command('!hexploration set language en-US');
    assert.deepEqual(names(), ['Hexploration - Command Deck', 'Hexploration - Help']);
    assert.equal(deck.attrs.name, 'Hexploration - Command Deck');
  });

  it("the ready card opens the Help handout in the GM's language", () => {
    const game = start({ language: 'ja', showReadyMessage: 'on' });
    game.ready();
    const help = game.ofType('handout').find((h) => h.attrs.name.endsWith('ヘルプ'));
    assert.ok(help);
    assert.ok(game.lastChat().includes(`journal.roll20.net/handout/${help.id}`));
  });

  it('a Command Deck saved under an earlier translated name is found and renamed', () => {
    const game = start({ language: 'fr' });
    const old = game
      .ofType('handout')
      .find((h) => h.attrs.name === 'Hexploration - Panneau de commandes');
    old.attrs.name = 'Hexploration - Tableau de commandes';
    game.command('!hexploration journal rebuild');
    const decks = game.ofType('handout').filter((h) => /commandes|Command Deck/.test(h.attrs.name));
    assert.deepEqual(decks, [old]);
    assert.equal(old.attrs.name, 'Hexploration - Panneau de commandes');
  });

  it('copies under the English and the translated name are merged into one', () => {
    const game = start({ language: 'de' });
    game.add('handout', { name: 'Hexploration - Help' });
    game.command('!hexploration journal rebuild');
    const helps = game.ofType('handout').filter((h) => /Help|Hilfe/.test(h.attrs.name));
    assert.equal(helps.length, 1);
    assert.equal(helps[0].attrs.name, 'Hexploration - Hilfe');
  });
});

describe('things that have gone', () => {
  it('a page deleted since its fill cannot be undone', () => {
    const game = start();
    fill(game);
    vanish(game, 'page1');
    assert.match(reply(game, 'undo'), /Could not find the page/);
    assert.match(reply(game, 'undo'), /There is no fill to undo/);
  });

  it('a marked token deleted before the fill is forgotten', () => {
    const game = start();
    const token = addToken(game, 3, 3);
    assert.match(reply(game, 'mark', [token]), /next fill that covers them: 1/);
    vanish(game, token.id);
    fill(game);
    assert.equal(hexAt(game, 3, 3).iconId, undefined);
    assert.deepEqual(Object.keys(game.hexState().pendingLocations), []);
  });

  it('a hidden token that vanishes is forgotten when the page is rescanned', () => {
    const game = start();
    const token = addToken(game, 3, 3, { showname: true, showplayers_name: true });
    fill(game);
    assert.ok(game.hexState().coveredTokens[token.id]);
    vanish(game, token.id);
    reply(game, 'rescan');
    assert.equal(game.hexState().coveredTokens[token.id], undefined);
  });

  it('a hex of an area whose location has gone is uncovered on its own', () => {
    const game = start({ revealDistance: 0 });
    fill(game);
    const village = addToken(game, 4, 4, { width: 210, height: 210, controlledby: '' });
    reply(game, 'mark', [village]);
    const area = hexAt(game, 4, 4).area;
    assert.ok(area.length > 3);
    const member = game.hexState().pages.page1.hexes[area[0]];
    delete hexAt(game, 4, 4).iconId;
    const before = hexes(game).length;
    const token = addToken(game, 0, 8);
    moveTo(game, token, member.row, member.col);
    assert.equal(hexes(game).includes(area[0]), false);
    assert.ok(hexAt(game, 4, 4), 'the rest stays covered');
    assert.ok(before - hexes(game).length < area.length + 3);
  });

  it('a hex whose drawing vanished is not glimpsed', () => {
    const game = start({
      revealMode: 'glimpse',
      revealDistance: 1,
      revealPath: 'off',
      lineOfSight: 'off',
    });
    fill(game);
    vanish(game, hexAt(game, 3, 4).id);
    moveTo(game, addToken(game, 0, 8), 3, 3);
    assert.equal(hexAt(game, 3, 4).glimpsed, undefined);
    assert.equal(hexAt(game, 2, 3).glimpsed, true);
  });

  it('when the saved data is wiped, the Mod starts afresh', () => {
    const game = start({ revealDistance: 4 });
    fill(game);
    delete game.sandbox.state.Hexploration;
    assert.match(reply(game, 'status'), /Hex Map/);
    assert.equal(game.hexState().config.revealDistance, 1);
    assert.deepEqual(hexes(game), []);
  });
});

describe('what does not reveal', () => {
  it('a card or a picture does not', () => {
    const game = start();
    fill(game);
    const before = hexes(game).length;
    moveTo(game, addToken(game, 0, 8, { _subtype: 'card' }), 3, 3);
    assert.equal(hexes(game).length, before);
  });

  it('nothing does once the page has lost its hex grid', () => {
    const game = start();
    fill(game);
    const before = hexes(game).length;
    const token = addToken(game, 0, 8);
    game.objects.get('page1').attrs.grid_type = 'square';
    moveTo(game, token, 3, 3);
    assert.equal(hexes(game).length, before);
  });

  it('hexes with a reveal distance of 0 are not glimpsed from next door', () => {
    const game = start({
      maxDistance: 0,
      revealMode: 'glimpse',
      revealDistance: 1,
      lineOfSight: 'off',
    });
    fill(game);
    moveTo(game, addToken(game, 0, 8), 3, 3);
    assert.equal(hexAt(game, 3, 3), undefined, 'entered');
    assert.equal(hexAt(game, 2, 3).glimpsed, undefined, 'next door');
  });
});

describe('locations', () => {
  it('marking one twice hides it once', () => {
    const game = start();
    fill(game);
    const token = addToken(game, 3, 3);
    assert.match(reply(game, 'mark', [token]), /hidden in existing hexes: 1\./);
    assert.match(reply(game, 'mark', [token]), /existing hexes: 0\..*covers them: 0\./);
    assert.match(reply(game, 'unmark', [token]), /no longer locations: 1\./);
    assert.match(reply(game, 'unmark', [token]), /no longer locations: 0\./);
    assert.equal(token.attrs.layer, 'objects');
  });

  it('one waiting for a fill can be unmarked, and the fill leaves it be', () => {
    const game = start();
    const token = addToken(game, 3, 3);
    reply(game, 'mark', [token]);
    assert.match(reply(game, 'unmark', [token]), /no longer locations: 1\./);
    fill(game);
    assert.equal(token.attrs.layer, 'objects');
  });
});

describe('other Mods', () => {
  it('a token moved by TokenMod reveals hexes', () => {
    const game = createSandbox();
    let tell;
    game.sandbox.TokenMod = {
      ObserveTokenChange: (fn) => {
        tell = fn;
      },
    };
    game.ready();
    fill(game);
    const token = addToken(game, 0, 8);
    const prev = { ...token.attrs };
    const [left, top] = hexToPixel(GRID, 3, 3);
    token.set({ left, top });
    tell(token, prev);
    game.flush();
    assert.equal(hexAt(game, 3, 3), undefined);
  });

  it('revealAround takes a token or its ID, and survives an error', () => {
    const game = start({ revealDistance: 0 });
    fill(game);
    const { revealAround } = game.sandbox.Hexploration;
    assert.equal(revealAround(addToken(game, 3, 3).id), 1);
    assert.equal(revealAround(addToken(game, 5, 5)), 1);
    const broken = addToken(game, 6, 6);
    broken.get = () => {
      throw new Error('bad token');
    };
    assert.equal(revealAround(broken), 0);
    assert.ok(game.logs.some((l) => /ERROR in revealAround: bad token/.test(l)));
    assert.ok(hexAt(game, 6, 6));
  });
});

describe('languages', () => {
  it('can be given by a short name or in any case', () => {
    const game = start();
    for (const [typed, code] of [
      ['FR', 'fr'],
      ['en', 'en-US'],
      ['PT-br', 'pt-BR'],
    ]) {
      reply(game, `set language ${typed}`);
      assert.equal(game.hexState().config.language, code);
    }
  });

  it('are listed when none is given', () => {
    const says = reply(start(), 'set language');
    assert.equal(says.match(/!hexploration set language /g).length, 24);
  });
});

describe('the handouts', () => {
  it('can be rebuilt when one was deleted', () => {
    const game = start();
    const [help] = game.ofType('handout').filter((h) => /Help/.test(h.attrs.name));
    vanish(game, help.id);
    assert.match(reply(game, 'journal rebuild'), /handouts have been rebuilt/);
    assert.equal(game.ofType('handout').filter((h) => /Help/.test(h.attrs.name)).length, 1);
  });
});

describe('refused commands leave the drawn shapes alone', () => {
  for (const command of ['fill', 'fill inverse', 'conceal']) {
    it(`${command} over too many hexes`, () => {
      const game = start();
      const page = game.objects.get('page1');
      page.set({ width: 220, height: 220 });
      const shape =
        command === 'fill inverse'
          ? drawRect(game, 0, 0, 200, 200)
          : drawRect(game, 0, 0, 15000, 15000);
      assert.match(reply(game, command, [shape]), /too many|limit|20,?000/i);
      assert.ok(game.objects.has(shape.id));
      assert.equal(hexes(game).length, 0);
      assert.equal(game.hexState().lastFill, null);
    });
  }

  for (const command of ['fill', 'conceal']) {
    it(`${command} with a shape that holds no hex centre`, () => {
      const game = start();
      const [x, y] = hexToPixel(GRID, 2, 2);
      const shape = drawRect(game, x + 15, y + 15, x + 20, y + 20);
      reply(game, command, [shape]);
      assert.ok(game.objects.has(shape.id));
      assert.equal(hexes(game).length, 0);
    });
  }

  it('a conceal that works still uses the shapes up, and Undo draws them again', () => {
    const game = start();
    const shape = drawRect(game, 0, 0, 300, 300);
    game.command('!hexploration conceal', [shape]);
    assert.ok(!game.objects.has(shape.id));
    assert.ok(hexes(game).length > 0);
    game.command('!hexploration undo');
    assert.equal(game.ofType('pathv2').length, 1);
  });
});

describe('a hex deleted by hand', () => {
  /** Deletes a hex's path as the GM would. */
  function deleteHex(game, row, col) {
    game.deleteObj(game.objects.get(hexAt(game, row, col).id));
    assert.equal(hexAt(game, row, col), undefined);
  }

  function mark(game, obj) {
    game.command('!hexploration mark', [obj]);
  }

  function addPin(game, row, col, attrs = {}) {
    const [x, y] = hexToPixel(GRID, row, col);
    return game.add('pin', { _pageid: 'page1', x, y, title: 'Mill', visibleTo: 'all', ...attrs });
  }

  it('gives back its hidden location token, on the layer it came from', () => {
    const game = start();
    fill(game);
    const token = addToken(game, 2, 2);
    const house = addToken(game, 4, 4, { layer: 'map' });
    mark(game, token);
    mark(game, house);
    assert.equal(house.get('layer'), 'gmlayer');
    deleteHex(game, 2, 2);
    assert.equal(token.get('layer'), 'objects');
    assert.equal(house.get('layer'), 'gmlayer');
    deleteHex(game, 4, 4);
    assert.equal(house.get('layer'), 'map');
  });

  it('gives back its hidden map pin', () => {
    const game = start();
    fill(game);
    const pin = addPin(game, 2, 2, { visibleTo: 'p1' });
    mark(game, pin);
    assert.equal(pin.get('visibleTo'), '');
    deleteHex(game, 2, 2);
    assert.equal(pin.get('visibleTo'), 'p1');
  });

  it('leaves a location the GM has already moved or shown where it is', () => {
    const game = start();
    fill(game);
    const token = addToken(game, 2, 2);
    const pin = addPin(game, 3, 3);
    mark(game, token);
    mark(game, pin);
    token.set('layer', 'map');
    pin.set('visibleTo', 'p1');
    deleteHex(game, 2, 2);
    deleteHex(game, 3, 3);
    assert.equal(token.get('layer'), 'map');
    assert.equal(pin.get('visibleTo'), 'p1');
  });

  it('copes when its location token has gone too', () => {
    const game = start();
    fill(game);
    const token = addToken(game, 2, 2);
    mark(game, token);
    vanish(game, token.id);
    deleteHex(game, 2, 2);
    assert.deepEqual(
      game.logs.filter((l) => /ERROR/.test(l)),
      []
    );
  });

  it('takes its hidden place reticle and label with it, and no others', () => {
    const game = start();
    fill(game);
    for (const [row, col, name] of [
      [2, 2, 'Mill'],
      [4, 4, 'Cave'],
    ]) {
      game.command(`!hexploration place ${name}`, [game.objects.get(hexAt(game, row, col).id)]);
    }
    const mine = game.add('text', { _pageid: 'page1', layer: 'gmlayer', text: 'My note' });
    const mill = { ...hexAt(game, 2, 2) };
    const cave = { ...hexAt(game, 4, 4) };
    assert.ok(game.objects.has(mill.reticleId) && game.objects.has(mill.nameId));
    deleteHex(game, 2, 2);
    assert.ok(!game.objects.has(mill.reticleId));
    assert.ok(!game.objects.has(mill.nameId));
    assert.ok(game.objects.has(cave.reticleId));
    assert.ok(game.objects.has(cave.nameId));
    assert.ok(game.objects.has(mine.id));
  });

  it('leaves the greyed reticle of a place that was found before', () => {
    const game = start({ revealDistance: 0 });
    fill(game);
    const at = game.objects.get(hexAt(game, 2, 2).id);
    game.command('!hexploration place Mill', [at]);
    const { reticleId } = hexAt(game, 2, 2);
    game.command('!hexploration reveal', [at]);
    fill(game);
    deleteHex(game, 2, 2);
    assert.ok(game.objects.has(reticleId));
  });

  it('leaves a location token and reticle that another hex still uses', () => {
    const game = start();
    fill(game);
    const token = addToken(game, 2, 2);
    mark(game, token);
    game.command('!hexploration place Mill', [game.objects.get(hexAt(game, 2, 2).id)]);
    const { iconId, reticleId } = hexAt(game, 2, 2);
    Object.assign(hexAt(game, 4, 4), { iconId, reticleId });
    deleteHex(game, 2, 2);
    assert.equal(token.get('layer'), 'gmlayer');
    assert.ok(game.objects.has(reticleId));
  });

  it('keeps the rest of an area location hidden when one of its outer hexes goes', () => {
    const game = start();
    fill(game);
    const town = addToken(game, 3, 3, { width: 220, height: 220 });
    mark(game, town);
    const { area } = hexAt(game, 3, 3);
    assert.ok(area.length > 1);
    deleteHex(game, ...area[0].split(',').map(Number));
    assert.equal(town.get('layer'), 'gmlayer');
    assert.deepEqual([...hexAt(game, 3, 3).area], [...area].slice(1));
    deleteHex(game, 3, 3);
    assert.equal(town.get('layer'), 'objects');
    assert.ok(Object.values(game.hexState().pages.page1.hexes).every((hex) => !hex.areaKey));
  });

  for (const [when, act] of [
    ['a rescan', (game) => game.command('!hexploration rescan')],
    ['a restart', (game) => game.ready()],
  ]) {
    it(`is tidied up by ${when} when it was deleted without the Mod noticing`, () => {
      const game = start();
      fill(game);
      const token = addToken(game, 2, 2);
      mark(game, token);
      game.command('!hexploration place Mill', [game.objects.get(hexAt(game, 2, 2).id)]);
      const hex = { ...hexAt(game, 2, 2) };
      vanish(game, hex.id);
      act(game);
      assert.equal(hexAt(game, 2, 2), undefined);
      assert.equal(token.get('layer'), 'objects');
      assert.ok(!game.objects.has(hex.reticleId));
      assert.ok(!game.objects.has(hex.nameId));
    });
  }
});
