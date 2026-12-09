// House patterns shared by MidNiteShadow7's Mods: the ready card and its
// setting, the language buttons in the Help handout, the Mod icon and colours
// that read in Roll20's light and dark themes.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addCreature, addTrap, start } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const HELP = "It's a Trap! - Help";
const DECK = "It's a Trap! - Command Deck";

/** The notes of a handout. */
function notes(api, name) {
  return api
    .ofType('handout')
    .find((h) => h.get('name') === name)
    .get('notes');
}

/** Starts a sandbox on saved state, as after a restart. */
function restart(api, options = {}) {
  const again = createSandbox({ state: JSON.parse(JSON.stringify(api.sandbox.state)), ...options });
  again.ready();
  return again;
}

test('first start: the welcome card has Menu, TrapMaker, Help and Settings buttons and says how to get a ready card', () => {
  const api = createSandbox();
  api.ready();
  const card = api.allChat();
  assert.match(card, /It&#039;s a Trap! is ready\./);
  assert.match(card, /href="!itsatrap"[^>]*>Menu</);
  assert.match(card, /href="!itsatrap trapmaker"[^>]*>TrapMaker</);
  assert.match(card, /href="http:\/\/journal\.roll20\.net\/handout\/[^"]+"[^>]*>Help</);
  assert.match(card, /href="!itsatrap settings"[^>]*>Settings</);
  assert.match(card, /turn on &quot;Show the ready message at load&quot; in Settings/);
  assert.equal(api.iatState().notices.installed, true);
});

test('later starts are quiet unless "Show the ready message at load" is on', () => {
  const first = start();
  const quiet = restart(first);
  assert.doesNotMatch(quiet.allChat(), /is ready/);

  quiet.command('!itsatrap set-setting showReadyMessage on');
  assert.equal(quiet.iatState().settings.showReadyMessage, 'on');
  const loud = restart(quiet);
  const card = loud.allChat();
  assert.match(card, /It&#039;s a Trap! 4\.1\.0 is ready\./);
  assert.match(card, /href="!itsatrap"[^>]*>Menu</);
  assert.match(card, /href="http:\/\/journal\.roll20\.net\/handout\/[^"]+"[^>]*>Help</);
  assert.match(card, /href="!itsatrap settings"[^>]*>Settings</);
  assert.match(card, /href="!itsatrap set-setting showReadyMessage off"[^>]*>Hide at load</);

  loud.command('!itsatrap set-setting showReadyMessage off');
  assert.doesNotMatch(restart(loud).allChat(), /is ready/);
});

test('the ready message setting is in the settings card and the Help handout', () => {
  const api = start();
  api.command('!itsatrap settings');
  assert.match(api.allChat(), /Show the ready message at load/);
  assert.match(notes(api, HELP), /showReadyMessage/);
});

test('One-Click: a ticked box turns the ready card on and an unticked one turns it off', () => {
  const on = createSandbox({ globalconfig: { itsatrap: { showReadyMessage: 'true' } } });
  on.ready();
  assert.equal(on.iatState().settings.showReadyMessage, 'on');
  const off = restart(on, { globalconfig: { itsatrap: { showReadyMessage: '' } } });
  assert.equal(off.iatState().settings.showReadyMessage, 'off');
  assert.doesNotMatch(off.allChat(), /is ready/);
});

test('Help handout: each language code is a button that switches to it, with the one in use highlighted', () => {
  const api = start();
  const help = notes(api, HELP);
  assert.match(help, /Click a code to switch to that language\./);
  const head = /<th[^>]*>Code<\/th><th[^>]*>Language<\/th><th[^>]*>Native name<\/th>/;
  assert.match(help, head);
  // The cell draws each code button; every one is the same 80 px wide.
  const code = (html, c) => buttons(html).cells.find((b) => b.command === `!itsatrap lang ${c}`);
  const en = code(help, 'en-US');
  const fr = code(help, 'fr');
  assert.ok(en && fr);
  assert.match(en.cell, /background:#6a0dad/);
  assert.doesNotMatch(fr.cell, /background:#6a0dad/);
  assert.equal(en.height, fr.height);
  assert.match(help, /<div style="width:80px"><table/);

  api.command('!itsatrap lang fr');
  const french = notes(api, HELP);
  assert.match(code(french, 'fr').cell, /background:#6a0dad/);
});

test('chat cards and the Help and Command Deck handouts carry the Mod icon; a handout keeps it when Roll20 renames the size and gets it back when it is wrong', () => {
  const ICON = /\/images\/509861474\/e2fHAzOK_rzcNlxc6nNI2g\//;
  const api = start();
  const handout = (name) => api.ofType('handout').find((h) => h.get('name') === name);
  for (const name of [HELP, DECK]) {
    assert.match(handout(name).get('avatar'), ICON, name);
    // Roll20 draws the avatar above the notes, so the notes carry no icon
    // (the Help handout's language flags are other images).
    assert.doesNotMatch(handout(name).get('notes'), ICON, name);
  }
  api.command('!itsatrap');
  assert.match(
    api.allChat(),
    /<img src="https:\/\/files\.d20\.io\/images\/509861474\/e2fHAzOK_rzcNlxc6nNI2g\/thumb\.png"/
  );

  // Roll20 stores the avatar as max.<ext>?<number>: a rewrite keeps it.
  const stored = 'https://files.d20.io/images/509861474/e2fHAzOK_rzcNlxc6nNI2g/max.png?123';
  handout(HELP).set('avatar', stored);
  api.command('!itsatrap lang fr');
  assert.equal(handout(HELP).get('avatar'), stored);

  handout(HELP).set('avatar', 'https://example.com/other.png');
  api.command('!itsatrap lang en-US');
  assert.match(handout(HELP).get('avatar'), ICON);
});

/**
 * Each button: its column cell's style (width, span), the style of the
 * one-cell table's cell that draws it, and the link it holds (Blood and
 * Honor's method). A button outside such a cell is inline.
 */
function buttons(html) {
  const cells = [
    ...html.matchAll(
      /<td( colspan="\d")? style="([^"]*)"><table style="[^"]*"><tr><td style="([^"]*)"><a href="(![^"]*)"/g
    ),
  ]
    .filter((m) => /border-radius:3px/.test(m[3]))
    .map((m) => ({
      outer: `${m[1] || ''} ${m[2]}`,
      cell: m[3],
      command: m[4],
      height: /height:([\d.]+em)/.exec(m[3])?.[1],
    }));
  const links = [...html.matchAll(/<a href="!/g)].length;
  return { cells, links };
}

/** The button grids of a card or handout, each as its own HTML. */
function grids(html) {
  return html
    .split('border-spacing:3px')
    .slice(1)
    .map((part) => part.split('</tr></table></td></tr></table>')[0]);
}

test('aligned buttons: every button in chat cards and the Command Deck is drawn by its cell, and each grid shares one height', () => {
  const api = start();
  const trap = addTrap(api, { config: { message: 'A pit opens!' } });
  for (const cmd of ['!itsatrap', '!itsatrap traps', '!itsatrap check', '!itsatrap settings']) {
    api.command(cmd);
  }
  api.command('!itsatrap trapmaker', [trap]);
  const html = [...api.chat.map((c) => c.text), notes(api, DECK), notes(api, HELP)];
  for (const text of html) {
    const { cells, links } = buttons(text);
    assert.equal(cells.length, links, `every link is a cell-drawn button: ${text.slice(0, 120)}`);
    for (const grid of grids(text)) {
      const heights = new Set(buttons(grid).cells.map((b) => b.height));
      assert.ok(heights.size <= 1, `one height per grid: ${[...heights]}`);
    }
    // Roll20's handout styles frame every table and cell unless told not to.
    for (const grid of grids(text)) {
      assert.ok(
        !/<t[dr][^>]*style="(?![^"]*border)[^"]*"/.test(grid),
        'every grid cell sets a border'
      );
    }
  }
});

test('aligned buttons: the row buttons of a card share one width column and one height, from the longest label', () => {
  const api = start();
  api.command('!itsatrap settings');
  const rows = buttons(api.allChat()).cells.filter((b) => b.command.includes('set-setting '));
  const settings = rows.filter((b) => !b.command.includes(' reset '));
  assert.ok(settings.length >= 10, `setting rows: ${settings.length}`);
  assert.ok(settings.every((b) => b.outer.includes('width:120px')));
  const heights = new Set(settings.map((b) => b.height));
  assert.equal(heights.size, 1);
  // "Show the ready message at load" wraps, so every row button is taller than one line.
  assert.ok(Number.parseFloat([...heights][0]) > 1.67, [...heights][0]);

  // TrapMaker's English labels are short, so its row buttons keep one line.
  api.clearChat();
  api.command('!itsatrap trapmaker', [addTrap(api)]);
  const rowCells = buttons(api.allChat()).cells.filter((b) => b.outer.includes('width:120px'));
  assert.ok(rowCells.length > 20, `TrapMaker rows: ${rowCells.length}`);
  assert.deepEqual([...new Set(rowCells.map((b) => b.height))], ['1.67em']);
});

test('aligned buttons: a single last button spans the grid, and the trap list shows each trap name above its buttons', () => {
  const api = start();
  const trap = addTrap(api, { name: 'Spiked pit' });
  api.command('!itsatrap traps');
  const card = api.allChat();
  assert.match(card, /<strong>Spiked pit<\/strong>/);
  const edit = buttons(card).cells.find((b) => b.command.startsWith('!itsatrap trapmaker '));
  assert.match(edit.outer, /width:33\.33%/);

  // TrapMaker's five tools: two rows of two, then Menu across the whole row.
  api.clearChat();
  api.command('!itsatrap trapmaker', [trap]);
  const menu = buttons(api.allChat()).cells.find((b) => b.command === '!itsatrap');
  assert.match(menu.outer, /colspan="2"/);
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', async () => {
  const api = createSandbox();
  api.ready();
  const trap = addTrap(api, { config: { message: 'A pit opens!' } });
  const hero = addCreature(api);
  api.command('!itsatrap');
  api.command('!itsatrap traps');
  api.command('!itsatrap check');
  api.command('!itsatrap pending');
  api.command('!itsatrap settings');
  api.command('!itsatrap help');
  api.command('!itsatrap trapmaker', [trap]);
  api.command('!itsatrap set-setting showReadyMessage on');
  api.command('!itsatrap set-setting nosuchsetting 1');
  api.move(hero, 350, 350);
  await api.settle();
  api.command(`!itsatrap rearm ${trap.id}`);
  const html = api.chat.map((c) => c.text.replace(/^\/(w (gm|"[^"]*")|direct|desc|em) /, ''));
  for (const name of [HELP, DECK]) {
    html.push(notes(api, name));
  }
  assert.ok(html.length > 12, `messages: ${html.length}`);
  for (const text of html) {
    const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
    assert.ok(first, `starts with a styled box: ${text.slice(0, 100)}`);
    assert.match(first[2], /background(-color|-image)?:/, text.slice(0, 160));
    assert.match(first[2], /(^|;)\s*color:/, text.slice(0, 160));
  }
});
