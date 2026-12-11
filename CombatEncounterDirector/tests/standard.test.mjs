// The house standards shared by MidNiteShadow7's Mods: the welcome and ready
// cards, the show/hide setting, One-Click options, the Mod icon, language
// buttons, and cards that read in Roll20's light and dark themes.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

const ICON = 'https://files.d20.io/images/506991602/k1ynPiMicjKXHx2gBPq6Dg/thumb.webp';

/**
 * Starts a game and returns it, with the chat from start-up kept.
 *
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox controls.
 */
function boot(options = {}) {
  const api = createSandbox(options);
  api.ready();
  return api;
}

/**
 * Starts the sandbox again on the same game: same state, a fresh chat.
 *
 * @param {object} api The game so far.
 * @param {object} [options] More createSandbox options, such as globalconfig.
 * @returns {object} The restarted sandbox.
 */
function restart(api, options = {}) {
  return boot({ state: structuredClone(api.sandbox.state), ...options });
}

/**
 * Returns a handout's notes by name.
 *
 * @param {object} api Sandbox.
 * @param {string} name Handout name.
 * @returns {string} Notes.
 */
function handout(api, name) {
  return (
    api
      .ofType('handout')
      .find((h) => h.get('name') === name)
      ?.get('notes') || ''
  );
}

const DECK = 'Combat Encounter Director - Command Deck';
const STATUS = 'Combat Encounter Director - Status';

test('first install: one welcome card, to the GM, with Menu, Command Deck, Help and Settings', () => {
  const api = boot();
  assert.equal(api.chat.length, 1);
  const card = api.lastChat();
  assert.match(card, /^\/w gm /);
  assert.match(card, /Combat Encounter Director 1\.1\.0 is ready\./);
  assert.match(card, /Thank you for installing/);
  assert.match(card, /href="!ced"/);
  assert.match(card, /href="http:\/\/journal\.roll20\.net\/handout\/[^"]+"/);
  assert.match(card, /href="!ced help"/);
  assert.match(card, /href="!ced config"/);
  assert.match(card, /Show the ready message at load/);
  assert.equal(api.cedState().notices.installed, true);
});

test('later starts are quiet unless the ready message is turned on', () => {
  const first = boot();
  const second = restart(first);
  assert.equal(second.chat.length, 0);

  second.command('!ced config ready-message on');
  assert.equal(second.cedState().config.showReadyMessage, true);
  const third = restart(second);
  assert.equal(third.chat.length, 1);
  assert.match(third.lastChat(), /1\.1\.0 is ready\./);
  assert.match(third.lastChat(), /href="!ced config showReadyMessage off"/);
  assert.doesNotMatch(third.lastChat(), /Thank you for installing/);

  third.command('!ced config showReadyMessage off');
  assert.equal(third.cedState().config.showReadyMessage, false);
  assert.equal(restart(third).chat.length, 0);
});

test('a game upgraded from 1.0.x gets no welcome card', () => {
  const api = boot({
    state: {
      CombatEncounterDirector: { config: { hpBar: 'bar1', language: 'en-US' }, tokens: {} },
    },
  });
  assert.equal(api.chat.length, 0);
});

test('a bad ready-message value is refused', () => {
  const api = boot();
  api.command('!ced config ready-message maybe');
  assert.match(api.lastChat(), /is not on or off/);
  assert.equal(api.cedState().config.showReadyMessage, false);
});

test('One-Click: the checkbox turns the ready message on, and an unticked box ("") turns it off', () => {
  const ticked = boot({ globalconfig: { combatencounterdirector: { showReadyMessage: 'true' } } });
  assert.equal(ticked.cedState().config.showReadyMessage, true);
  const unticked = restart(ticked, {
    globalconfig: { combatencounterdirector: { showReadyMessage: '' } },
  });
  assert.equal(unticked.cedState().config.showReadyMessage, false);
});

test('One-Click: the bars and a ticked box given as true or false are applied', () => {
  const api = boot({
    globalconfig: { combatencounterdirector: { acBar: 'none', showReadyMessage: true } },
  });
  assert.equal(api.cedState().config.acBar, 'none');
  assert.equal(api.cedState().config.showReadyMessage, true);
  const wrong = restart(api, {
    globalconfig: { combatencounterdirector: { acBar: 'bar7', showReadyMessage: 'perhaps' } },
  });
  assert.equal(wrong.cedState().config.acBar, 'none', 'a wrong value changes nothing');
  assert.equal(wrong.cedState().config.showReadyMessage, true);
});

test('without One-Click options the Mod starts on its saved settings', () => {
  const first = boot();
  first.command('!ced config language de');
  for (const globalconfig of [null, {}, { combatencounterdirector: 'broken' }]) {
    const again = restart(first, { globalconfig });
    assert.equal(again.cedState().config.language, 'de');
    again.command('!ced help');
    assert.match(again.lastChat(), /Hilfe/);
  }
});

test('a Status handout from an old version gets the icon and keeps its report', () => {
  const api = createSandbox();
  const old = api.add('handout', { name: STATUS, notes: 'Last report', avatar: '' });
  api.ready();
  assert.match(old.get('avatar'), /k1ynPiMicjKXHx2gBPq6Dg/);
  assert.equal(old.get('notes'), 'Last report');
  assert.equal(api.ofType('handout').filter((h) => h.get('name') === STATUS).length, 1);
});

test('One-Click options are applied when they change, not at every restart', () => {
  const globalconfig = { combatencounterdirector: { language: 'fr', hpBar: 'bar1' } };
  const first = boot({ globalconfig });
  assert.equal(first.cedState().config.language, 'fr');
  first.command('!ced config language de');
  first.command('!ced config hp-bar bar3');
  const second = restart(first, { globalconfig });
  assert.equal(second.cedState().config.language, 'de');
  assert.equal(second.cedState().config.hpBar, 'bar3');
  const third = restart(second, {
    globalconfig: { combatencounterdirector: { language: 'it', hpBar: 'bar1' } },
  });
  assert.equal(third.cedState().config.language, 'it');
  assert.equal(third.cedState().config.hpBar, 'bar3');
});

test('chat cards carry the Mod icon; handouts have it as their avatar only', () => {
  const api = boot();
  api.command('!ced');
  assert.ok(api.lastChat().includes(`<img src="${ICON}"`));
  for (const name of [DECK, STATUS]) {
    const h = api.ofType('handout').find((o) => o.get('name') === name);
    assert.equal(h.get('avatar'), ICON);
    assert.ok(!h.get('notes').includes(ICON), `${name} notes have no icon`);
  }
});

test('the Command Deck lists the languages with a button for each code', () => {
  const api = boot();
  const deck = handout(api, DECK);
  assert.match(deck, /Click a code to switch to that language\./);
  assert.match(deck, /href="!ced config language fr"/);
  assert.match(deck, /href="!ced config language zh-TW"/);
  assert.match(deck, /href="!ced config ready-message on"/);
  api.command('!ced config language fr');
  assert.match(handout(api, DECK), /Cliquez sur un code pour passer à cette langue\./);
});

/**
 * Checks that an HTML message starts with a box that sets its own background
 * and text colour, and that every link sets its own colour.
 *
 * @param {string} html Message or handout HTML.
 * @param {string} what What it is, for the failure message.
 * @returns {void}
 */
function assertOwnColours(html, what) {
  const body = html.replace(/^\/w (gm|"[^"]*") /, '');
  const first = /^<(div|table)\s+style="([^"]*)"/.exec(body);
  assert.ok(first, `${what} starts with a styled box: ${body.slice(0, 80)}`);
  assert.match(first[2], /background/, `${what} sets a background`);
  assert.match(first[2], /(^|;)\s*color:/, `${what} sets a text colour`);
  for (const [, style] of body.matchAll(/<a [^>]*style="([^"]*)"/g)) {
    assert.match(style, /(^|;)\s*color:/, `${what}: a link sets its colour`);
  }
}

test('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
  const blood = { page1: 2 };
  const api = boot({
    globals: { BloodAndHonor: { version: '1.0.0', count: (p) => blood[p] || 0, clear: () => 2 } },
  });
  const token = api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'objects',
    name: 'Goblin 1',
    left: 70,
    top: 70,
    width: 70,
    height: 70,
    bar1_value: 7,
    bar1_max: 7,
    bar2_value: 15,
  });
  const commands = [
    '!ced',
    '!ced help',
    '!ced config',
    '!ced config ready-message on',
    '!ced scale party 6',
    '!ced boss elite',
    '!ced reinforce duplicate 2',
    '!ced position save',
    '!ced encounter save fight',
    '!ced encounter list',
    '!ced reset page',
    '!ced report refresh',
    '!ced bogus',
    '!ced config hp-bar bar9',
    '!director',
  ];
  for (const command of commands) {
    api.command(command, [token]);
  }
  api.command('!ced reset selected');
  assert.ok(api.chat.length > commands.length);
  for (const { text } of api.chat) {
    assertOwnColours(text, text.slice(0, 60));
  }
  for (const h of api.ofType('handout')) {
    assertOwnColours(h.get('notes'), h.get('name'));
  }
  // Buttons the same size and lined up: the table cell draws each button, with
  // one height for the whole card, and the link inside fills it and wraps long
  // labels. Language codes are the one exception: fixed-width links.
  const html = [
    ...api.chat.map((c) => c.text),
    ...api.ofType('handout').map((h) => h.get('notes')),
  ];
  let buttons = 0;
  for (const text of html) {
    assert.doesNotMatch(text, /\[object Object\]/);
    for (const m of text.matchAll(
      /(<td(?: colspan="\d+")? style="[^"]*">)?<a href="![^"]*" style="([^"]*)"/g
    )) {
      const [, cell, style] = m;
      buttons++;
      assert.match(style, /display:block/, `button fills its cell: ${style}`);
      assert.doesNotMatch(style, /inline-block/);
      assert.doesNotMatch(style, /…/);
      if (/white-space:nowrap/.test(style)) {
        assert.match(style, /width:6em/, `language code has a fixed width: ${style}`);
        continue;
      }
      assert.match(style, /white-space:normal/, `long labels wrap: ${style}`);
      assert.match(
        cell ?? '',
        /background:[^;]+;.*height:[\d.]+em/,
        `cell draws it: ${text.slice(m.index, m.index + 160)}`
      );
    }
  }
  assert.ok(buttons > 50);
});

test('saved encounters line up their Load and Delete buttons in fixed-width columns', () => {
  const api = boot();
  api.command('!ced encounter save a');
  api.command('!ced encounter save a-much-longer-encounter-name');
  api.command('!ced encounter list');
  const chat = api.lastChat();
  const cells = [...chat.matchAll(/<td style="[^"]*border:none;[^"]*width:(\d+px)"><table/g)].map(
    (m) => m[1]
  );
  assert.deepEqual(cells, ['64px', '64px', '64px', '64px']);
  // Each button is a one-cell table of a set height, so a taller row does not stretch it.
  assert.equal(
    chat.match(/<table style="[^"]*border-spacing:0[^"]*"><tr><td style="background:/g).length,
    4
  );
});
