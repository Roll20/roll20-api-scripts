// Tests for changing a deck's buttons, the wizard's counters and ammunition,
// the macro list, commands that cannot be carried out, the game's own events,
// and the sums ActionDeck settles before it sends a roll.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeLocale, t } from '../src/i18n.js';
import { evaluate, settleNestedRolls } from '../src/maths.js';
import { DECK_NAME, ROWS, attr, createDeck, deckHtml, start } from './helpers.mjs';

/** What a sentence of the Mod's English texts looks like in a chat card. */
const says = (api, key, vars) => {
  const text = t(key, 'en-US', vars);
  assert.notEqual(text, key, `${key} is a text of the Mod`);
  assert.ok(api.allChat().includes(text), `chat says "${text}", not:\n${api.lastChat()}`);
  api.chat.length = 0;
};

test('a button moves past the next button of its own section only', () => {
  const api = start();
  const deck = createDeck(api);
  const strikes = () => [...deck.entries].filter((e) => e.group === 'Strikes').map((e) => e.id);
  const before = strikes();
  assert.ok(before.length >= 3);
  // Another section's button in between is stepped over, so the move shows.
  const all = deck.entries;
  const stranger = all.findIndex((e) => e.group !== 'Strikes');
  all.splice(
    all.findIndex((e) => e.id === before[1]),
    0,
    ...all.splice(stranger, 1)
  );
  api.command(`!actiondeck move kon ${before[1]} up`);
  assert.deepEqual(strikes().slice(0, 3), [before[1], before[0], before[2]]);
  api.command(`!actiondeck move kon ${before[1]} down`);
  assert.deepEqual(strikes(), before);
  api.command(`!actiondeck move kon ${before[0]} up`);
  api.command(`!actiondeck move kon ${before.at(-1)} down`);
  assert.deepEqual(strikes(), before, 'the ends stay where they are');
});

test('a button can be renamed, and its macro goes when it does', () => {
  const api = start();
  const deck = createDeck(api);
  const bow = deck.byRow(ROWS.stockShortbow);
  api.command(`!actiondeck rename kon ${bow.id} --label Trusty Bow`);
  assert.match(deckHtml(api), /Trusty Bow/);
  api.command(`!actiondeck entry kon ${bow.id}`);
  assert.match(api.lastChat(), /Trusty Bow/);
  api.command(`!actiondeck macro kon ${bow.id}`);
  assert.equal(api.ofType('macro').length, 1);
  api.command(`!actiondeck remove kon ${bow.id}`);
  assert.equal(deck.byRow(ROWS.stockShortbow), undefined);
  assert.equal(deckHtml(api).includes('Trusty Bow'), false);
});

test('the macro list names each owner and removes a macro', () => {
  const api = start();
  const bow = createDeck(api).byRow(ROWS.stockShortbow);
  api.command('!actiondeck macros');
  says(api, 'macro.none');
  api.command(`!actiondeck macro kon ${bow.id}`);
  api.command(`!actiondeck macro kon ${bow.id} action`);
  const [macro] = api.ofType('macro');
  const [ability] = api.ofType('ability');
  assert.ok(macro && ability);
  api.command('!actiondeck macros');
  assert.match(api.lastChat(), /\(The GM\)/);
  assert.match(api.lastChat(), /\(Kon\)/);
  api.command(`!actiondeck macro remove ${macro.id}`, [], 'p1');
  assert.equal(api.ofType('macro').length, 1, 'a player cannot remove it');
  api.command(`!actiondeck macro remove ${macro.id}`);
  api.command(`!actiondeck macro remove ${ability.id}`);
  assert.equal(api.ofType('macro').length + api.ofType('ability').length, 0);
  assert.equal(api.deckState().macros.length, 0);
  api.chat.length = 0;
  api.command('!actiondeck macro remove gone');
  assert.equal(api.chat.length, 0, 'an unknown macro is passed over');
  api.command('!actiondeck macro kon nope');
  says(api, 'errors.noEntry');
});

test('counters are added from the items, an attribute or the pack', () => {
  const api = start();
  const deck = createDeck(api);
  api.command('!actiondeck add kon items');
  assert.match(api.lastChat(), new RegExp(`add kon item ${ROWS.arrows}`));
  const before = deck.entries.length;
  api.command(`!actiondeck add kon item ${ROWS.arrows}`);
  api.command('!actiondeck add kon attr --attr xp --label Experience');
  const arrows = deck.entries.find((e) => e.group === 'Items');
  assert.equal(arrows.label, 'Arrows');
  assert.equal(deck.byAttr('xp').label, 'Experience');
  assert.equal(deck.entries.length, before + 2);
  api.command(`!actiondeck remove kon ${deck.byAttr('hero_points').id}`);
  api.command('!actiondeck add kon resource hero_points');
  assert.ok(deck.byAttr('hero_points'), 'a counter the pack knows');
  api.chat.length = 0;
  for (const bad of ['item nope', 'attr', 'resource nope', 'command', 'nonsense', 'constructor']) {
    api.command(`!actiondeck add kon ${bad}`);
    says(api, 'errors.cannotAdd');
  }
});

test('ammunition is chosen from the items, or the row counts itself', () => {
  const api = start();
  const deck = createDeck(api);
  const bow = deck.byRow(ROWS.stockShortbow);
  api.command(`!actiondeck ammo kon ${bow.id}`);
  assert.match(api.lastChat(), new RegExp(`ammo kon ${bow.id} ${ROWS.arrows}`));
  assert.match(api.lastChat(), new RegExp(`ammo kon ${bow.id} none`));
  assert.equal(api.lastChat().includes(`ammo kon ${bow.id} own`), false);
  api.command(`!actiondeck ammo kon ${bow.id} ${ROWS.arrows}`);
  assert.equal(bow.ammoLabel, 'Arrows');
  api.command(`!actiondeck ammo kon ${bow.id} none`);
  assert.equal(bow.ammoAttr, '');
  api.command(`!actiondeck add kon row bombs ${ROWS.bomb}`);
  const bomb = deck.byRow(ROWS.bomb);
  api.command(`!actiondeck ammo kon ${bomb.id}`);
  assert.match(api.lastChat(), new RegExp(`ammo kon ${bomb.id} own`));
});

test('the menu offers each selected token its deck, or to make one', () => {
  const api = start();
  api.command('!actiondeck', [api.token]);
  assert.match(api.lastChat(), /href="!actiondeck create kon"/);
  createDeck(api);
  api.command('!actiondeck', [api.token]);
  assert.match(api.lastChat(), /href="!actiondeck deck kon"/);
  // The player who runs Kon may look but not make changes.
  api.command('!actiondeck', [api.token], 'p1');
  assert.match(api.lastChat(), /href="!actiondeck deck kon"/);
  api.command('!actiondeck', [api.token], 'p2');
  assert.equal(api.lastChat().includes('deck kon'), false, "another player's token is left out");
});

test('commands that cannot be carried out say why', () => {
  const api = start();
  const deck = createDeck(api);
  const bow = deck.byRow(ROWS.stockShortbow);
  const hero = deck.byAttr('hero_points');
  const fails = (command, key, vars, player) => {
    api.command(`!actiondeck ${command}`, [], player);
    says(api, key, vars);
  };
  fails('deck Nobody', 'errors.noCharacter');
  fails('create Nobody', 'errors.noCharacter');
  fails('copy kon --to Nobody', 'errors.noCharacter');
  fails('create kon', 'errors.noCharacter', {}, 'p2');
  fails('entry kon nope', 'errors.noEntry');
  fails('fly kon', 'errors.unknown', { command: '!actiondeck' });
  fails('settings', 'errors.gmOnly', {}, 'p1');
  fails(`convert kon ${hero.id}`, 'errors.gmOnly');
  fails('pack export nope', 'errors.noPack');
  fails('set nonsense 1', 'errors.badSetting');
  fails(`use kon ${bow.id} --v nope`, 'errors.noEntry');
  fails(`adjust kon ${hero.id} lots`, 'errors.badAdjust');
  fails(`adjust kon ${bow.id} +1`, 'errors.badAdjust');
  const before = deck.entries.length;
  api.command('!actiondeck delete kon');
  assert.equal(deck.entries.length, before, 'a deck is only deleted after a yes');
  api.command('!otherscript settings');
  assert.equal(api.chat.length, 0, "other Mods' commands are left alone");
});

test('a counter that is already at its limit says so', () => {
  const api = start();
  const deck = createDeck(api);
  const hero = deck.byAttr('hero_points');
  api.command(`!actiondeck adjust kon ${hero.id} =0`);
  api.chat.length = 0;
  api.command(`!actiondeck adjust kon ${hero.id} -1`);
  says(api, 'messages.atLimit', { name: hero.label, value: 0 });
  assert.equal(attr(api, 'hero_points').get('current'), '0');
});

test('a deck follows its character: renamed, then deleted', () => {
  const api = start();
  const bow = createDeck(api).byRow(ROWS.stockShortbow);
  api.command(`!actiondeck macro kon ${bow.id} action`);
  api.kon.set('name', 'Konrad');
  api.fire('change:character', api.kon);
  api.advance(5000);
  const names = () => api.ofType('handout').map((h) => h.get('name'));
  assert.ok(names().includes('ActionDeck - Konrad'));
  assert.equal(names().includes(DECK_NAME), false);
  api.kon.remove();
  assert.equal(names().includes('ActionDeck - Konrad'), false);
  assert.equal(api.deckState().decks.kon, undefined);
  assert.equal(api.ofType('ability').length, 0);
  // A character with no deck changes nothing.
  const other = api.ofType('character').find((c) => c.id === 'mule');
  api.fire('change:character', other);
  other.remove();
  assert.equal(
    api.logs.some((l) => / failed: /.test(l)),
    false
  );
});

test('changes made through ChatSetAttr reach the deck', () => {
  const observers = {};
  const api = start({
    globals: {
      ChatSetAttr: {
        registerObserver: (event, fn) => {
          observers[event] = fn;
        },
      },
    },
  });
  createDeck(api);
  assert.deepEqual(Object.keys(observers).sort(), ['add', 'change', 'destroy']);
  const hero = api.ofType('attribute').find((a) => a.get('name') === 'hero_points');
  hero.set('current', 2);
  observers.change(hero);
  api.advance(5000);
  assert.match(deckHtml(api), />\s*2\b/);
});

test('a fault in one event is logged and does not stop the Mod', () => {
  const api = start();
  const { sendChat } = api.sandbox;
  api.sandbox.sendChat = () => {
    throw new Error('chat is down');
  };
  api.command('!actiondeck help');
  assert.match(api.logs.join('\n'), /ActionDeck: chat:message failed: .*chat is down/);
  api.sandbox.sendChat = sendChat;
  api.command('!actiondeck help');
  assert.ok(api.chat.length > 0);
});

test('a long word in a button is given the lines it needs', () => {
  const api = start();
  createDeck(api);
  const tallest = () => {
    api.command('!actiondeck settings');
    return Math.max(...[...api.lastChat().matchAll(/height:([\d.]+)em/g)].map((m) => Number(m[1])));
  };
  const before = tallest();
  api.command(`!actiondeck set deckName ${'W'.repeat(40)}{character}`);
  const long = tallest();
  assert.ok(long > before);
  // Wide (Japanese) letters take more room than the same number of narrow ones.
  api.command(`!actiondeck set deckName ${'i'.repeat(40)}{character}`);
  const narrow = tallest();
  api.command(`!actiondeck set deckName ${'漢'.repeat(40)}{character}`);
  assert.ok(tallest() > narrow);
});

test('sums inside a roll are worked out, and anything with dice is left', () => {
  assert.equal(evaluate('1 + 2 * 3'), 7);
  assert.equal(evaluate('(1+2)*3 - 4/2'), 7);
  assert.equal(evaluate('-2 + +5'), 3);
  assert.equal(evaluate('floor(7/2) + ceil(0.5) + round(2.4) + abs(-1)'), 7);
  assert.equal(evaluate('{1,0}>1'), 1);
  assert.equal(evaluate('{3,1,2}<2'), 2);
  for (const bad of ['1d20', '(1', 'floor(1', '', '1/0', '{1,2}', '{1,2', '1 2x']) {
    assert.equal(evaluate(bad), null, bad);
  }
  assert.equal(settleNestedRolls('[[1t[[[{1,0}>1]]Name]]]'), '[[1t[1Name]]]');
  assert.equal(settleNestedRolls('[[1t[[[1d4]]Name]]]'), '[[1t[[[1d4]]Name]]]');
  assert.equal(settleNestedRolls('[[ [[2+1]]d6 ]]'), '[[ [[2+1]]d6 ]]');
});

test('a language is known by its code or alias, in any case', () => {
  assert.equal(normalizeLocale(' fr '), 'fr');
  assert.equal(normalizeLocale('EN-us'), 'en-US');
  assert.equal(normalizeLocale('en'), 'en-US');
  assert.equal(normalizeLocale('EN'), 'en-US');
  assert.equal(normalizeLocale('xx'), '');
  assert.equal(normalizeLocale(null), '');
  assert.equal(t('errors.gmOnly', 'xx'), t('errors.gmOnly', 'en-US'));
  assert.equal(t('not.a.key', 'fr'), 'not.a.key');
  assert.equal(t('errors.gmOnly.deeper', 'fr'), 'errors.gmOnly.deeper');
});
