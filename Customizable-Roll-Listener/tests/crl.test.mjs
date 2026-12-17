// End-to-end tests: the built CRL.js running in a stubbed Roll20 sandbox.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { createSandbox, dice, inlineRoll } from './roll20-stub.mjs';

const VERSION = JSON.parse(
  readFileSync(new URL('../script.json', import.meta.url), 'utf8')
).version;

/**
 * Compares values made inside the sandbox (another realm) with plain ones.
 *
 * @param {*} actual Value from the sandbox.
 * @param {*} expected Expected value.
 * @returns {void}
 */
function same(actual, expected) {
  assert.deepEqual(actual === undefined ? undefined : JSON.parse(JSON.stringify(actual)), expected);
}

/** Starts a game with the mod ready. */
function start(options) {
  const game = createSandbox(options);
  game.ready();
  game.clearChat();
  return game;
}

/** Sends a 5e-style attack from Alice. */
function rollAttack(game, d20, extra = {}) {
  game.say({
    who: 'Alice',
    rolltemplate: 'atkdmg',
    content: '{{rname=Longsword}} {{charname=Alice}} {{r1=$[[0]]}} {{dmg1=$[[1]]}}',
    inlinerolls: [
      inlineRoll('1d20+5', [dice(20, [d20]), { type: 'M', expr: '+5' }], d20 + 5),
      inlineRoll('1d8+3', [dice(8, [8]), { type: 'M', expr: '+3' }], 11),
    ],
    ...extra,
  });
}

/** Returns the ID of the listener with a name. */
function idOf(game, name) {
  const s = game.crlState();
  return Object.keys(s.listeners).find((id) => s.listeners[id].name === name);
}

/** Fails when any whisper shows an untranslated key. */
function assertNoRawKeys(game) {
  for (const { text } of game.chat) {
    assert.doesNotMatch(
      String(text),
      /\b(errors|hints|messages|buttons|prompts|fields|values|inspect|titles|settings|help|results)\.[a-z]+[A-Za-z.]*\b(?![^<]*>)/,
      text
    );
  }
}

test('startup creates the store character, handouts and greets the GM', () => {
  const game = createSandbox();
  game.ready();
  const store = game.ofType('character').find((c) => c.attrs.name === 'Customizable Roll Listener');
  assert.ok(store);
  assert.equal(store.attrs.archived, true);
  assert.equal(game.crlState().characterId, store.id);
  const handouts = game
    .ofType('handout')
    .map((h) => h.attrs.name)
    .sort();
  same(handouts, [
    'Customizable Roll Listener - Command Deck',
    'Customizable Roll Listener - Help',
  ]);
  assert.match(game.chat[0].text, /Customizable Roll Listener 2\.\d+\.\d+<\/strong> is installed/);
  assert.match(game.chat[0].text, /href="!crl new /);
  assert.match(game.chat[0].text, /Show the ready message at load/);
  assert.equal(game.crlState().notices.installed, true);
  assert.ok(game.logs.some((l) => l.includes(`-=> Customizable Roll Listener v${VERSION}`)));
  assertNoRawKeys(game);
});

/** State of a game that has started once before. */
function installedState(config = {}) {
  return { CRL: { schemaVersion: 2, config, notices: { installed: true } } };
}

test('a later start is quiet unless the ready message is turned on', () => {
  const quiet = createSandbox({ state: installedState() });
  quiet.ready();
  same(quiet.chat.length, 0);

  const loud = createSandbox({ state: installedState({ showReadyMessage: true }) });
  loud.ready();
  assert.equal(loud.chat.length, 1);
  assert.match(loud.chat[0].text, /Customizable Roll Listener 2\.\d+\.\d+<\/strong> is ready/);
  assert.match(loud.chat[0].text, /href="!crl config showReadyMessage off"/);
  assert.match(loud.chat[0].text, /Hide at load/);
  assertNoRawKeys(loud);
});

test('the ready message setting: command, One-Click checkbox and Hide at load', () => {
  const game = start();
  game.command('!crl config showReadyMessage on');
  assert.equal(game.crlState().config.showReadyMessage, true);
  game.command('!crl config showReadyMessage off');
  assert.equal(game.crlState().config.showReadyMessage, false);

  const ticked = createSandbox({
    state: installedState(),
    globalconfig: { crl: { showReadyMessage: 'true' } },
  });
  ticked.ready();
  assert.equal(ticked.crlState().config.showReadyMessage, true);
  assert.match(ticked.chat[0].text, /is ready/);

  const unticked = createSandbox({
    state: installedState({ showReadyMessage: true }),
    globalconfig: { crl: { showReadyMessage: '' } },
  });
  unticked.ready();
  assert.equal(unticked.crlState().config.showReadyMessage, false);
  same(unticked.chat.length, 0);
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
  const game = createSandbox();
  game.ready();
  game.command('!crl');
  game.command('!crl config');
  game.command('!crl config showReadyMessage on');
  game.command('!crl new Crit --results crit --commands /em Crit!');
  game.command('!crl nosuchcommand');
  game.command('!crl help');
  rollAttack(game, 20);
  const html = game.chat
    .filter((c) => /^\/w /.test(String(c.text)))
    .map((c) => String(c.text).replace(/^\/w (gm|"[^"]*") /, ''));
  for (const h of game.ofType('handout')) {
    html.push(h.attrs.notes);
  }
  assert.ok(html.length > 6, `${html.length} messages`);
  for (const text of html) {
    const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
    assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
    assert.match(first[2], /background(-color)?:/, text.slice(0, 120));
    assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
  }
});

test('every button is drawn by a fixed-height cell, one height per card', () => {
  const game = createSandbox();
  game.ready();
  game.command('!crl config language de');
  game.clearChat();
  game.command('!crl');
  game.command('!crl config');
  game.command('!crl config language');
  game.command(
    '!crl new Crit --results crit --text a very long piece of text to wrap --commands /em Crit!'
  );
  game.command('!crl show Crit');
  game.command('!crl delete Crit');
  game.command('!crl inspect');
  rollAttack(game, 20);
  const notes = (name) =>
    game.ofType('handout').find((h) => h.attrs.name.endsWith(name)).attrs.notes;
  const html = [...game.chat.map((c) => String(c.text)), notes('Command Deck')];
  let buttons = 0;
  for (const text of html) {
    // Every command button is a one-cell table whose cell sets the height.
    const all = [...text.matchAll(/<a href="(!crl|https:\/\/journal)/g)];
    const drawn = [...text.matchAll(/<td style="([^"]*height:[\d.]+em[^"]*)"><a href="/g)];
    assert.equal(
      drawn.length,
      all.length,
      `every button sits in a button cell: ${text.slice(0, 160)}`
    );
    buttons += drawn.length;
    // One height for every button in the card.
    const heights = new Set(drawn.map(([, style]) => /height:([\d.]+em)/.exec(style)[1]));
    assert.ok(heights.size <= 1, `one height per card: ${[...heights]} in ${text.slice(0, 160)}`);
    // Button tables are fixed-layout and drop the frame handouts draw round tables.
    for (const [table] of text.matchAll(/<table style="([^"]*border-spacing[^"]*)"/g)) {
      assert.match(table, /table-layout:fixed/);
      assert.match(table, /border:none/);
    }
  }
  assert.ok(buttons > 40, `${buttons} buttons checked`);
  // Label rows keep every button in one fixed-width column.
  const settings = game.chat.findLast((c) => c.text.includes('href="!crl config enabled'));
  const widths = [
    ...settings.text.matchAll(
      /<td style="padding:0;border:none;vertical-align:middle;width:(\d+px)">/g
    ),
  ];
  assert.ok(widths.length >= 5, String(widths.length));
  assert.equal(new Set(widths.map((m) => m[1])).size, 1);
  // The Help handout's language buttons fill one fixed-width column.
  const codes = [
    ...notes('Help').matchAll(
      /<td style="[^"]*width:([^;"]+);?">\s*<a href="!crl config language [^"]*" style="([^"]*)"/g
    ),
  ];
  assert.ok(codes.length >= 20, String(codes.length));
  assert.equal(new Set(codes.map((m) => m[1])).size, 1);
  assert.ok(codes.every(([, , style]) => style.includes('display:block')));
});

test('the Help handout lists every language with a button that switches to it', () => {
  const game = start();
  const help = () =>
    game.ofType('handout').find((h) => h.attrs.name === 'Customizable Roll Listener - Help').attrs
      .notes;
  const codes = JSON.parse(
    readFileSync(new URL('../script.json', import.meta.url), 'utf8')
  ).useroptions.find((o) => o.name === 'language').options;
  for (const code of codes) {
    assert.ok(help().includes(`href="!crl config language ${code}"`), code);
  }
  assert.match(help(), /Click a code to switch to that language\./);
  game.command('!crl config language fr');
  assert.equal(game.crlState().config.language, 'fr');
  assert.ok(help().includes('href="!crl config language en-US"'));
});

test('upgrades a version 1 game: state, abilities and their JSON rules', () => {
  const game = createSandbox({
    state: { CRL: { version: 1, help: 'store1', listen: 'on' } },
    setup: (objects, add) => {
      add('character', { _id: 'store1', name: 'Customizable Roll Listener', archived: true });
      add('ability', {
        _id: 'abCrit',
        characterid: 'store1',
        name: 'Crit',
        description: JSON.stringify({ txt: '', templates: ['atkdmg'], roll: ['critical'] }),
        action: '/em CRIT!',
      });
      add('ability', {
        _id: 'abBroken',
        characterid: 'store1',
        name: 'Helper',
        description: '',
        action: '/em helper',
      });
    },
  });
  game.ready();
  const s = game.crlState();
  assert.equal(s.schemaVersion, 2);
  assert.equal(s.config.enabled, true);
  same(s.order, ['abCrit', 'abBroken']);
  same(s.listeners.abCrit.results, ['crit']);
  assert.equal(s.listeners.abBroken.enabled, false);
  assert.match(game.objects.get('abCrit').attrs.description, /"crl":2/);
  assert.ok(game.chat.some((c) => /Upgraded from version 1/.test(c.text)));

  game.clearChat();
  rollAttack(game, 20);
  same(game.actions(), [{ who: 'CRL', text: '/em CRIT!' }]);
  game.clearChat();
  rollAttack(game, 12);
  same(game.actions(), []);
});

test('upgraded version 1 listeners still match API commands, as version 1 did', () => {
  const game = createSandbox({
    state: { CRL: { version: 1, help: 'store1', listen: 'on' } },
    setup: (objects, add) => {
      add('character', { _id: 'store1', name: 'Customizable Roll Listener', archived: true });
      add('ability', {
        _id: 'abFire',
        characterid: 'store1',
        name: 'fireballSound',
        description: JSON.stringify({ txt: ['fireballsound'], templates: '', roll: '' }),
        action: '!splay fireball',
      });
    },
  });
  game.ready();
  assert.ok(game.crlState().listeners.abFire.types.includes('api'));
  game.clearChat();
  game.command('!splay fireballsound', 'p1', { who: 'Dnd Player' });
  same(game.actions(), [{ who: 'CRL', text: '!splay fireball' }]);
});

test('a listener that skips API commands tells the GM once when one would match', () => {
  const game = start();
  game.command('!crl new fireballSound --text fireballsound --commands !splay fireball');
  const id = idOf(game, 'fireballSound');
  same(game.crlState().listeners[id].types, []);
  game.clearChat();
  game.command('!splay fireballsound', 'p1', { who: 'Dnd Player' });
  same(game.actions(), []);
  const hints = game.chat.filter((c) => /would match this API command/.test(c.text));
  assert.equal(hints.length, 1);
  assert.match(hints[0].text, new RegExp(`!crl edit ${id} --types [a-z,]*api`));

  game.clearChat();
  game.command('!splay fireballsound', 'p1', { who: 'Dnd Player' });
  assert.ok(!game.chat.some((c) => /would match this API command/.test(c.text)));

  game.command(`!crl edit ${id} --types general,api`);
  game.clearChat();
  game.command('!splay fireballsound', 'p1', { who: 'Dnd Player' });
  same(game.actions(), [{ who: 'CRL', text: '!splay fireball' }]);
  assertNoRawKeys(game);
});

test('"!crl allowapi" lets every listener that skips API commands check them, after asking', () => {
  const game = start();
  game.command('!crl new fireballSound --text fireballsound --commands !splay fireball');
  game.command('!crl new daggerSound --text daggersound --commands !splay dagger');
  game.command('!crl new Chatty --types general --text hello --commands /em hi');
  const fireball = idOf(game, 'fireballSound');
  const dagger = idOf(game, 'daggerSound');
  const chatty = idOf(game, 'Chatty');

  // The hint offers the bulk fix when more than one listener skips API commands.
  game.clearChat();
  game.command('!splay fireballsound', 'p1', { who: 'Dnd Player' });
  const hint = game.chat.find((c) => /would match this API command/.test(c.text));
  assert.match(hint.text, /!crl allowapi/);

  // First it asks, naming only the listeners that skip API commands.
  game.clearChat();
  game.command('!crl allowapi');
  const ask = game.chat.find((c) => /skip API commands:/.test(c.text));
  assert.match(ask.text, /fireballSound/);
  assert.match(ask.text, /daggerSound/);
  assert.doesNotMatch(ask.text, /Chatty/);
  assert.match(ask.text, /!crl allowapi confirm/);
  same(game.crlState().listeners[fireball].types, []);

  game.clearChat();
  game.command('!crl allowapi confirm');
  assert.ok(game.chat.some((c) => /2 listener\(s\) now check API commands/.test(c.text)));
  assert.ok(game.crlState().listeners[fireball].types.includes('api'));
  assert.ok(game.crlState().listeners[dagger].types.includes('api'));
  same(game.crlState().listeners[chatty].types, ['general']);

  game.clearChat();
  game.command('!splay daggersound', 'p1', { who: 'Dnd Player' });
  same(game.actions(), [{ who: 'CRL', text: '!splay dagger' }]);

  game.clearChat();
  game.command('!crl allowapi');
  assert.ok(game.chat.some((c) => /Every listener already checks API commands/.test(c.text)));
  assertNoRawKeys(game);
});

test('a lone listener that skips API commands gets no bulk fix button', () => {
  const game = start();
  game.command('!crl new fireballSound --text fireballsound --commands !splay fireball');
  game.clearChat();
  game.command('!splay fireballsound', 'p1', { who: 'Dnd Player' });
  const hint = game.chat.find((c) => /would match this API command/.test(c.text));
  assert.doesNotMatch(hint.text, /!crl allowapi/);
});

test('CRL commands never prompt the API command hint', () => {
  const game = start();
  game.command('!crl new Helper --text help --commands /em helped');
  game.clearChat();
  game.command('!crl help');
  assert.ok(!game.chat.some((c) => /would match this API command/.test(c.text)));
});

test('listeners survive a game copy (state lost, ability kept)', () => {
  const first = start();
  first.command('!crl new Crit --results crit --commands /em Crit!');
  const ability = first.ofType('ability')[0];
  const game = createSandbox({
    setup: (objects, add) => {
      add('character', { _id: 'store9', name: 'Customizable Roll Listener', archived: true });
      add('ability', { ...ability.attrs, characterid: 'store9', _characterid: 'store9' });
    },
  });
  game.ready();
  assert.ok(game.chat.some((c) => /Restored 1 listener/.test(c.text)));
  game.clearChat();
  rollAttack(game, 20);
  assert.equal(game.actions()[0]?.text, '/em Crit!');
});

test('creating, editing and triggering a listener', () => {
  const game = start();
  game.command(
    '!crl new Crit Sound --templates atkdmg --results crit --commands !roll20AM --audio,play|Crit \\\\ /em ${character} crits with ${field:rname} for ${total}'
  );
  const id = idOf(game, 'Crit Sound');
  assert.ok(id);
  assert.ok(game.chat.some((c) => /Listener: Crit Sound/.test(c.text)));
  assert.match(game.lastChat(), /Commands: Crit Sound/);
  assert.equal(
    game.objects.get(id).attrs.action,
    '!roll20AM --audio,play|Crit\n/em ${character} crits with ${field:rname} for ${total}'
  );

  game.clearChat();
  rollAttack(game, 20);
  same(
    game.actions().map((c) => c.text),
    ['!roll20AM --audio,play|Crit', '/em Alice crits with Longsword for 25']
  );

  game.clearChat();
  rollAttack(game, 19);
  same(game.actions(), []);

  game.command(`!crl edit ${id} --results fumble --total <=6`);
  same(game.crlState().listeners[id].results, ['fumble']);
  assert.equal(game.crlState().listeners[id].total, '<=6');
  game.clearChat();
  rollAttack(game, 1);
  assert.equal(game.actions().length, 2);

  game.command(`!crl edit ${id} --fields rname~sword && rname!~short`);
  same(game.crlState().listeners[id].fields, ['rname~sword', 'rname!~short']);
  game.clearChat();
  rollAttack(game, 1);
  assert.equal(game.actions().length, 2);
  game.command(`!crl edit ${id} --fields rname=Dagger`);
  game.clearChat();
  rollAttack(game, 1);
  same(game.actions(), []);
  game.command(`!crl edit ${id} --fields -`);
  same(game.crlState().listeners[id].fields, []);

  game.command('!crl edit crit sound --name Fumble Sound --results -');
  assert.equal(game.objects.get(id).attrs.name, 'Fumble Sound');
  same(game.crlState().listeners[id].results, []);
  assertNoRawKeys(game);
});

test('roller speaker sends as the character who rolled', () => {
  const game = start();
  game.command('!crl new Emote --speaker roller --commands /em grins');
  game.clearChat();
  rollAttack(game, 10);
  same(
    game.actions().map((c) => c.who),
    ['character|alice']
  );
});

test('bad input is reported, never crashes, and changes nothing', () => {
  const game = start();
  game.command('!crl new A --results crit');
  game.clearChat();
  for (const cmd of [
    '!crl \\\\foo',
    '!crl delete Nobody',
    '!crl edit A --results maybe',
    '!crl edit A --regex on --text (unclosed',
    '!crl edit A --total abc',
    '!crl edit A --fields title',
    '!crl edit A --regex on --fields title~(unclosed',
    '!crl edit A --colour red',
    '!crl new A',
    '!crl new Bad|Name',
    '!crl frobnicate',
    '!crl config speaker loud',
    '!crl config nonsense 1',
  ]) {
    game.command(cmd);
  }
  assert.equal(game.chat.length, 13);
  assert.ok(game.chat.every((c) => c.text.startsWith('/w ')));
  same(game.crlState().listeners[idOf(game, 'A')].results, ['crit']);
  assert.ok(!game.logs.some((l) => l.includes('ERROR')), game.logs.join('\n'));
  assertNoRawKeys(game);
});

test('players cannot use commands', () => {
  const game = start();
  game.command('!crl new Sneaky', 'p1');
  assert.equal(game.ofType('ability').length, 0);
  assert.match(game.lastChat(), /Only a GM/);
});

test('commands sent by other Mods are accepted and answered to the GM', () => {
  const game = start();
  game.command('!crl new Scripted --commands /em hello', 'API');
  assert.equal(game.ofType('ability').length, 1);
  assert.match(game.lastChat(), /^\/w gm /);
});

test('delete asks first, then removes the ability', () => {
  const game = start();
  game.command('!crl new Gone --commands /em bye');
  const id = idOf(game, 'Gone');
  game.command('!crl delete Gone');
  assert.ok(game.objects.has(id));
  assert.match(game.lastChat(), /cannot be undone/);
  game.command(`!crl delete ${id} confirm`);
  assert.ok(!game.objects.has(id));
  assert.equal(idOf(game, 'Gone'), undefined);
});

test('global and per-listener switches, order and stop', () => {
  const game = start();
  game.command('!crl new First --stop on --commands /em first');
  game.command('!crl new Second --commands /em second');
  game.clearChat();
  rollAttack(game, 10);
  same(
    game.actions().map((c) => c.text),
    ['/em first']
  );

  game.command('!crl down First');
  game.clearChat();
  rollAttack(game, 10);
  same(
    game.actions().map((c) => c.text),
    ['/em second', '/em first']
  );

  game.command('!crl disable Second');
  game.clearChat();
  rollAttack(game, 10);
  same(
    game.actions().map((c) => c.text),
    ['/em first']
  );

  game.command('!crl off');
  game.clearChat();
  rollAttack(game, 10);
  same(game.actions(), []);
  game.command('!crl on');
  assert.equal(game.crlState().config.enabled, true);
});

test('cooldown waits between triggers', () => {
  const game = start();
  game.command('!crl new Slow --cooldown 30 --commands /em slow');
  game.clearChat();
  rollAttack(game, 10);
  rollAttack(game, 10);
  assert.equal(game.actions().length, 1);
  game.advance(31000);
  rollAttack(game, 10);
  assert.equal(game.actions().length, 2);
});

test('CRL ignores its own messages, and stops a listener that loops', () => {
  const game = start({ echo: true });
  game.command('!crl new Echo --text crits --commands /em crits again');
  game.clearChat();
  game.say({ content: 'Alice crits' });
  // Sent as CRL: its own message is ignored, so only one action.
  assert.equal(game.actions().length, 1);

  game.command('!crl edit Echo --speaker roller');
  game.clearChat();
  game.say({ who: 'Alice', content: 'Alice crits' });
  const id = idOf(game, 'Echo');
  assert.equal(game.crlState().listeners[id].enabled, false);
  assert.ok(game.actions().length <= 21);
  assert.ok(game.chat.some((c) => /fired too often/.test(c.text)));
});

test('listenToMods off ignores messages from other mods', () => {
  const game = start();
  game.command('!crl new Any --commands /em heard');
  game.command('!crl config listenToMods off');
  game.clearChat();
  game.say({ who: 'ScriptCards', playerid: 'API', content: 'hello' });
  same(game.actions(), []);
  game.say({ content: 'hello' });
  assert.equal(game.actions().length, 1);
});

test('the inspector whispers a breakdown of the next message', () => {
  const game = start();
  game.command('!crl new Crit --results crit');
  game.command('!crl new Spell --templates spell');
  game.command('!crl inspect');
  game.clearChat();
  rollAttack(game, 20);
  const card = game.chat.find((c) => /CRL Inspector/.test(c.text))?.text || '';
  assert.match(card, /atkdmg/);
  assert.match(card, /rname=Longsword, charname=Alice/);
  assert.match(card, /d20:20 \(crit\)/);
  assert.match(card, /would trigger Critical/);
  assert.match(card, /roll template does not match/);
  game.clearChat();
  rollAttack(game, 20);
  assert.ok(!game.chat.some((c) => /CRL Inspector/.test(c.text)));
  assertNoRawKeys(game);
});

test('the inspector shortens embedded images in the raw content', () => {
  const game = start();
  game.command('!crl inspect');
  game.clearChat();
  const icon = 'data:image/svg+xml,' + '1234567890'.repeat(400);
  game.say({ content: `<img src="${icon}"><span data-rollSubcategory="Attack">Hit</span>` });
  const card = game.chat.find((c) => /CRL Inspector/.test(c.text))?.text || '';
  assert.ok(card.includes('data:image/svg+xml,…'), card);
  assert.match(card, /data-rollSubcategory/);
  assert.ok(!card.includes('1234567890'));
});

test('--exclude and --fields split on && with or without spaces', () => {
  const game = start();
  game.command(
    '!crl new Swords --text sword --exclude dagger&&short sword --fields title~Attacks&&mode!=Advantage --commands /em swings'
  );
  const id = idOf(game, 'Swords');
  same(game.crlState().listeners[id].exclude, ['dagger', 'short sword']);
  same(game.crlState().listeners[id].fields, ['title~Attacks', 'mode!=Advantage']);
  game.command(`!crl edit ${id} --fields - --exclude dagger`);
  game.clearChat();
  game.say({ content: 'Longsword attack' });
  assert.equal(game.actions().length, 1);
  game.clearChat();
  game.say({ content: 'Sword and dagger attack' });
  same(game.actions(), []);
  game.command(`!crl edit ${id} --exclude -`);
  same(game.crlState().listeners[id].exclude, []);
  assertNoRawKeys(game);
});

test('test runs the commands with sample values', () => {
  const game = start();
  game.command('!crl new T --commands /em ${who} ${natural}');
  game.clearChat();
  game.command('!crl test T');
  assert.equal(game.actions()[0].text, '/em The GM 20');
});

test('version 1 commands still work, including inline rolls', () => {
  const game = start();
  game.command(
    '!crl \\\\create,name=Loot,text=treasure,template=simple,roll=critical \\\\/em finds $[[0]] \\\\/em yay',
    'gm1',
    {
      inlinerolls: [{ expression: '1t[Loot]', results: { total: 1, rolls: [] } }],
    }
  );
  const id = idOf(game, 'Loot');
  assert.ok(id);
  assert.equal(game.objects.get(id).attrs.action, '/em finds [[1t[Loot]]]\n/em yay');
  const listener = game.crlState().listeners[id];
  same(listener.templates, ['simple']);
  same(listener.text, ['treasure']);
  same(listener.results, ['crit']);
  assert.ok(listener.types.includes('api'), 'version 1 listeners check API commands too');

  game.command('!crl \\\\edit,name=Loot,roll=fumble');
  same(game.crlState().listeners[id].results, ['fumble']);
  game.command('!crl \\\\set,listen=off');
  assert.equal(game.crlState().config.enabled, false);
  game.command('!crl \\\\delete,name=Loot');
  assert.equal(idOf(game, 'Loot'), undefined);
});

test('Journal edits keep listeners in step', () => {
  const game = start();
  game.command('!crl new J --commands /em j');
  const id = idOf(game, 'J');
  const ability = game.objects.get(id);
  ability.attrs.name = 'Renamed';
  game.fireEvent('change:ability', ability);
  assert.equal(game.crlState().listeners[id].name, 'Renamed');
  game.objects.delete(id);
  game.fireEvent('destroy:ability', ability);
  assert.equal(game.crlState().listeners[id], undefined);
});

test('useroptions apply once, and language changes rebuild handouts', () => {
  const game = start({
    globalconfig: { crl: { speaker: 'roller', listenToMods: 'off', language: 'fr' } },
  });
  const config = game.crlState().config;
  assert.equal(config.speaker, 'roller');
  assert.equal(config.listenToMods, false);
  assert.equal(config.language, 'fr');
  game.command('!crl config language en');
  assert.equal(game.crlState().config.language, 'en-US');
});

test('the public API reports matches and notifies observers', () => {
  const game = start();
  game.command('!crl new Crit --results crit');
  const seen = [];
  game.sandbox.CRL.onMatch((m) => seen.push(m.listener.name));
  const msg = {
    type: 'general',
    who: 'Bob',
    content: '$[[0]]',
    inlinerolls: [inlineRoll('1d20', [dice(20, [20])], 20)],
  };
  same(game.sandbox.CRL.matches(msg), ['Crit']);
  game.say(msg);
  same(seen, ['Crit']);
});

test('whispers never carry Roll20 syntax outside buttons', () => {
  const game = start();
  game.command(
    '!crl new Refs --text [[x]] --commands /em @{Alice|hp} %{Alice|attack} [[1d6]] ?{Ask}'
  );
  game.command('!crl show Refs');
  game.command('!crl inspect');
  game.say({ content: 'see @{Alice|hp} and %{Alice|x} and [[2]]' });
  game.command('!crl help');
  assert.ok(game.chat.length > 4);
  for (const { text } of game.chat.filter((c) => c.text.startsWith('/w '))) {
    const outsideLinks = text.replaceAll(/href="[^"]*"/g, '');
    assert.doesNotMatch(outsideLinks, /@\{|%\{|\[\[|\?\{/, outsideLinks);
  }
});

test('cards stay on one line, so multi-line commands never leak to players', () => {
  const game = start();
  game.command('!crl new Two --text two --commands /em first \\\\ /em second');
  game.clearChat();
  game.command('!crl show Two');
  game.command('!crl inspect');
  game.say({ content: 'two\nlines' });
  assert.ok(game.chat.length > 2);
  for (const { text } of game.chat) {
    assert.ok(!/[\r\n]/.test(text), text);
  }
  const card = game.chat.find((c) => /Commands: Two/.test(c.text))?.text || '';
  assert.match(card, /\/em first<br>\/em second/);
});

test('the handouts get the Customizable-Roll-Listener journal icon, also handouts made before', async () => {
  const icon = 'https://files.d20.io/images/506991606/UTz70uZOd3kYSr77efXgxg/thumb.webp';
  const api = createSandbox();
  api.sandbox.createObj('handout', { name: 'Customizable Roll Listener - Help', avatar: '' });
  await api.ready();
  const handouts = api.sandbox
    .findObjs({ _type: 'handout' })
    .filter((h) => h.get('name').startsWith('Customizable Roll Listener - '));
  assert.ok(handouts.length >= 2);
  for (const handout of handouts) {
    assert.equal(handout.get('avatar'), icon, handout.get('name'));
    // The icon shows once, as the avatar, not again in the notes.
    assert.ok(handout.attrs.notes, handout.get('name'));
    assert.ok(!handout.attrs.notes.includes('506991606'), handout.get('name'));
  }
});

// Names every JavaScript object has, so a plain lookup in a table finds them.
const BUILT_IN_NAMES = [
  'constructor',
  '__proto__',
  'toString',
  'valueOf',
  'hasOwnProperty',
  'isPrototypeOf',
];

test('a roll result or language named after a JavaScript built-in is refused', () => {
  const game = start();
  game.command('!crl new Good --results crit --commands hi');
  const id = idOf(game, 'Good');
  game.command('!crl config language fr');
  for (const name of BUILT_IN_NAMES) {
    game.clearChat();
    game.command(`!crl new Bad --results ${name} --commands hi`);
    assert.match(game.lastChat(), new RegExp(name, 'i'), name);
    assert.equal(idOf(game, 'Bad'), undefined, name);
    game.command(`!crl edit ${id} --results crit ${name}`);
    same(game.crlState().listeners[id].results, ['crit']);
    game.command(`!crl \\\\create name:Old, roll:${name} \\\\hi`);
    assert.equal(idOf(game, 'Old'), undefined, name);
    game.clearChat();
    game.command(`!crl config language ${name}`);
    assert.ok(game.lastChat().includes(name), name);
    assert.equal(game.crlState().config.language, 'fr', name);
  }
});

test('a saved or One-Click language named after a built-in falls back safely', () => {
  for (const name of BUILT_IN_NAMES) {
    const saved = start({ state: { CRL: { schemaVersion: 2, config: { language: name } } } });
    assert.equal(saved.crlState().config.language, 'en-US', name);
    const clicked = start({ globalconfig: { crl: { language: name } } });
    assert.equal(clicked.crlState().config.language, 'en-US', name);
  }
});

test('a saved bad roll result is dropped, and cannot make a listener fire on everything', () => {
  for (const bad of [...BUILT_IN_NAMES, null]) {
    const listener = (results) => ({ name: 'L', enabled: true, results });
    const setup = (objects, add) => {
      add('character', { _id: 'store', name: 'Customizable Roll Listener', archived: true });
      for (const id of ['a', 'b']) {
        const description = JSON.stringify({ crl: 2, enabled: true, results: [bad] });
        add('ability', {
          _id: id,
          characterid: 'store',
          name: id,
          action: `${id} fired`,
          description,
        });
      }
    };
    const game = start({
      setup,
      state: {
        CRL: {
          schemaVersion: 2,
          characterId: 'store',
          // b has no rules in state, so they come from its ability.
          listeners: { a: { ...listener([bad]), name: 'a' } },
          order: ['a'],
        },
      },
    });
    const { listeners } = game.crlState();
    same(Object.keys(listeners).sort(), ['a', 'b']);
    for (const id of ['a', 'b']) {
      same([listeners[id].results.length, listeners[id].enabled], [0, false]);
    }
    game.say({ content: 'hello' });
    same(game.actions(), []);
    game.command('!crl show a');
    assertNoRawKeys(game);
  }
  // A good result beside the bad one is kept, and the listener stays on.
  const game = start();
  game.command('!crl new Good --results crit --commands hi');
  const id = idOf(game, 'Good');
  const state = JSON.parse(JSON.stringify(game.sandbox.state));
  state.CRL.listeners[id].results = ['constructor', 'crit'];
  const again = start({
    state,
    setup: (objects) => game.objects.forEach((o, k) => objects.set(k, o)),
  });
  same(again.crlState().listeners[id].results, ['crit']);
  assert.equal(again.crlState().listeners[id].enabled, true);
});

test('a command naming a JavaScript built-in finds no listener', () => {
  const game = start();
  game.command('!crl new Good --text hi --commands /em hi');
  const before = JSON.stringify(game.crlState().listeners);
  const commands = ['show', 'view', 'edit', 'set', 'test', 'enable', 'disable', 'toggle'];
  commands.push('up', 'down', 'delete', 'remove');
  for (const name of BUILT_IN_NAMES) {
    const lines = commands.map((c) => `!crl ${c} ${name}`);
    lines.push(`!crl delete ${name} confirm`, `!crl edit ${name} --text x`);
    lines.push(`!crl \\\\edit name:${name}, text:x`, `!crl \\\\delete name:${name}`);
    for (const line of lines) {
      game.clearChat();
      game.command(line);
      same(game.chat.length, 1);
      assert.match(game.lastChat(), new RegExp(`no listener called .{0,8}${name}`, 'i'), line);
      assert.equal(JSON.stringify(game.crlState().listeners), before, line);
    }
    game.clearChat();
    game.command(`!crl ${name}`);
    assert.match(game.lastChat(), /help/, name);
  }
});

test('a listener that really has the name of a JavaScript built-in works', () => {
  const game = start();
  game.command('!crl new constructor --text hi --commands /em done');
  const id = idOf(game, 'constructor');
  assert.ok(id);
  game.command('!crl show constructor');
  assert.match(game.lastChat(), /constructor/);
  game.command('!crl disable Constructor');
  assert.equal(game.crlState().listeners[id].enabled, false);
  game.command('!crl delete constructor confirm');
  assert.equal(idOf(game, 'constructor'), undefined);
});

test('an option or setting named after a JavaScript built-in is refused', () => {
  const game = start();
  game.command('!crl new Good --text hi --commands /em hi');
  const before = JSON.stringify(game.crlState());
  for (const name of BUILT_IN_NAMES) {
    for (const line of [
      `!crl new Bad --${name} x`,
      `!crl edit Good --${name} x`,
      `!crl config ${name} x`,
    ]) {
      game.clearChat();
      game.command(line);
      assert.ok(game.lastChat().includes(name), line);
      assert.doesNotMatch(game.lastChat(), /function|native code/, line);
      assert.equal(JSON.stringify(game.crlState()), before, line);
    }
  }
  game.clearChat();
  game.command('!crl new Bad --constructor x');
  assert.match(game.lastChat(), /--constructor/);
});

test('placeholders and template fields named after a JavaScript built-in', () => {
  const game = start();
  game.command(
    '!crl new P --text hello --commands /em a${constructor} b${field:constructor} c${field:toString}!'
  );
  game.say({ content: 'hello' });
  same(game.actions().length, 1);
  assert.match(JSON.stringify(game.actions()), /a\$\{constructor\} b c!/);
  // A template may have fields of those names.
  for (const name of BUILT_IN_NAMES) {
    const other = start();
    other.command(`!crl new F --fields ${name}=yes --commands /em got \${field:${name}}`);
    other.say({ rolltemplate: 'x', content: `{{a=b}} {{${name}=yes}}` });
    assert.match(JSON.stringify(other.actions()), /got yes/, name);
  }
});

// Commands that between them send every kind of card and message.
const TOUR = [
  '!crl',
  '!crl new Crit --results crit --total >=15 --commands /em Crit!',
  '!crl show Crit',
  '!crl config',
  '!crl config language',
  '!crl help',
  '!crl delete Crit',
  '!crl allowapi',
  '!crl test Crit',
  '!crl journal',
  '!crl inspect',
  '!crl inspect off',
  '!crl show Nobody',
  '!crl edit Crit --total lots',
  '!crl new Empty --text x',
  '!crl test Empty',
  '!crl dance',
];

/** Runs the tour in a language, returning its game and whispers. */
function tour(language) {
  const game = createSandbox({ state: installedState({ language, showReadyMessage: true }) });
  game.ready();
  for (const line of TOUR) {
    game.command(line);
  }
  game.say({ content: '!splay hi', type: 'api' });
  game.command('!crl inspect');
  rollAttack(game, 12, { content: '{{rname=Sword}} {{r1=$[[0]]}}', action: { action: 'x' } });
  const html = game.chat.map((c) => String(c.text)).filter((text) => text.startsWith('/w '));
  return { game, html: html.map((text) => text.replace(/^\/w (?:gm|"[^"]*") /, '')) };
}

const LTR_BLOCK = 'direction:ltr;text-align:left;';
const LTR_CODE = `${LTR_BLOCK}unicode-bidi:embed;display:inline-block;`;

test('Hebrew: every card, line, warning and error runs right to left', () => {
  const { html } = tour('he');
  assert.ok(html.length >= TOUR.length, String(html.length));
  for (const text of html) {
    const style = /^<div style="([^"]*)"/.exec(text)[1];
    assert.match(style, /[^;];direction:rtl;text-align:right;$/, text.slice(0, 200));
  }
});

test('Hebrew: code stays left to right, and links are left alone', () => {
  const { game, html } = tour('he');
  const all = html.join('\n');
  const span = (code) => `<span style="${LTR_CODE}">${code}</span>`;
  // A command, an option, a comparison and a placeholder in a sentence.
  for (const code of ['!crl help', '--exclude', '&gt;=15', '$&#123;who&#125;']) {
    assert.ok(all.includes(span(code)), code);
  }
  assert.ok(all.includes(`<code style="${LTR_CODE}">!crl show &lt;name&gt;</code>`));
  // A hyphen joined to a Hebrew word is not part of the code after it.
  assert.ok(all.includes(`ו${span('--commands')}`));
  assert.doesNotMatch(all, />-API/);
  // A block of code is one left-to-right box, with no boxes inside it.
  assert.match(all, /margin:2px 0;direction:ltr;text-align:left;">\/em Crit!<\/div>/);
  for (const text of [...html, ...handoutNotes(game)]) {
    assert.doesNotMatch(text, /="[^"]*<span/);
    assert.doesNotMatch(text, /<code>/);
    assert.doesNotMatch(text, /<span style="[^"]*direction:ltr[^"]*">[^<]*<span/);
  }
  assert.match(all, /href="!crl new /);
});

test('Hebrew: handouts run right to left and keep code left to right', () => {
  const [help] = handoutNotes(tour('he').game, /Help/);
  assert.match(help, /^<div style="[^"]*direction:rtl;text-align:right;">/);
  assert.ok(!/<th style="[^"]*text-align:left;[^"]*(?<!text-align:right;)">/.test(help));
  assert.ok(help.includes(`<span style="${LTR_CODE}">!crl new</span>`));
  // The comparison in a roll is part of the roll.
  assert.ok(help.includes('1d20&gt;15'));
  assert.ok(help.includes(`color:#f3d48b;${LTR_CODE}">--templates</span>`));
  assert.match(help, /white-space:pre-wrap;margin:6px 0;direction:ltr;text-align:left;">!crl new/);
});

test('other languages get no direction at all', () => {
  const metadata = readFileSync(new URL('../src/locales/metadata.js', import.meta.url), 'utf8');
  const codes = [...metadata.matchAll(/code: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(codes.length, 24);
  for (const language of codes.filter((code) => code !== 'he')) {
    const { game, html } = tour(language);
    for (const text of [...html, ...handoutNotes(game)]) {
      assert.doesNotMatch(text, /direction:|unicode-bidi/, language);
    }
  }
});

/** Returns the notes of the handouts whose name matches. */
function handoutNotes(game, name = /./) {
  return game
    .ofType('handout')
    .filter((h) => name.test(h.attrs.name))
    .map((h) => h.attrs.notes);
}
