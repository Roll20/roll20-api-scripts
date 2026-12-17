// ActionDeck tests: decks, strike cards, prompts, ammunition, counters and
// macros. They load the built ActionDeck.js into a stand-in sandbox with a
// cut-down Pathfinder Second Edition character (tests/fixtures).

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROWS, createDeck, pairs, start } from './helpers.mjs';

const STOCK = ROWS.stockShortbow;
const MODIFIED = ROWS.modifiedShortbow;
const ARROWS = ROWS.arrows;
test('create makes a deck from the sheet and shares it with the controller', () => {
  const api = start();
  const deck = createDeck(api);
  assert.equal(deck.entries.filter((e) => e.kind === 'row').length, 3);
  assert.ok(deck.byAttr('hero_points'));
  const handout = api.ofType('handout').find((h) => h.get('name') === 'ActionDeck - Kon');
  assert.ok(handout, 'deck handout exists');
  assert.equal(handout.get('inplayerjournals'), 'p1');
  const html = handout.get('notes');
  assert.match(html, /!actiondeck use kon /);
  assert.match(html, /Create an Action Deck Macro/);
  assert.match(html, /Stock Shortbow/);
  // The name shown has no template text in it.
  assert.doesNotMatch(html, /info10_name/);
});

test('a stock strike posts the card the sheet would, with nothing left to resolve', () => {
  const api = start();
  const deck = createDeck(api);
  api.command(`!actiondeck use kon ${deck.byRow(STOCK).id}`, [], 'p1');
  const sent = api.chat.find((c) => c.text.includes('&{template:rolls}'));
  assert.ok(sent, 'a card was posted');
  assert.equal(sent.who, 'character|kon');
  assert.doesNotMatch(sent.text, /@\{|\?\{/);
  const p = pairs(sent.text);
  assert.equal(p.charactername, 'Kon');
  assert.equal(p.header, 'Stock Shortbow');
  assert.equal(p.subheader, '^{ranged_strike}');
  assert.equal(p.info01, '60 ft.');
  assert.match(p.roll01, /^\[\[1d20cs20cf1 \+ \[T\] 8\[MODIFIER\]/);
  assert.match(p.roll02, /^\[\[1D6 \+ \(0\)\[ABILITY MODIFIER\]/);
  assert.equal(p.roll01_info, 'Deadly d10, volley 30 ft.');
  // The sheet's relative crit link gets its character and row.
  assert.match(
    p.roll03misc,
    new RegExp(`~kon\\|repeating_ranged-strikes_${STOCK}_CRITICAL_DAMAGE`)
  );
});

test('variants use the second and third attack formulas', () => {
  const api = start();
  const deck = createDeck(api);
  api.command(`!actiondeck use kon ${deck.byRow(STOCK).id} --v 2`, [], 'p1');
  const p = pairs(api.chat.find((c) => c.text.includes('&{template:rolls}')).text);
  assert.equal(p.roll01_name, '^{attack #2}');
  assert.match(p.roll01, /\(-5\)\[MAP #2\]/);
});

test('template text typed into fields is honoured, and its prompts are lifted into the button', () => {
  const api = start();
  const deck = createDeck(api);
  const entry = deck.byRow(MODIFIED);
  const html = api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Kon')
    .get('notes');
  const link = new RegExp(`!actiondeck use kon ${entry.id} --q (q\\w+)\\|`).exec(html);
  assert.ok(link, 'the button carries the range prompt');
  assert.ok(html.includes('?{RANGE?|&lt;60&#039;,0|'), 'the prompt text is in the link');

  api.command(`!actiondeck use kon ${entry.id} --q ${link[1]}|2`, [], 'p1');
  const sent = api.chat.find((c) => c.text.includes('&{template:rolls}'));
  assert.doesNotMatch(sent.text, /@\{|\?\{/);
  const p = pairs(sent.text);
  assert.equal(p.header, '◆ Shortbow');
  assert.equal(p.info10_name, 'Traits');
  assert.equal(p.info10, 'Deadly d10');
  assert.equal(p.roll01_info, '');
  // Condition row 0 has value 1, and the range answer was 2.
  assert.match(p.roll01, /\(\[\[\[\[ceil\(1\/100\)\]\]d1>1\]\] 2\)\[OTHER\]/);
  assert.match(p.info01, /^60 ft\. \(2 to attack due to range\)$/);
  assert.match(p.roll01misc, /ATTACK-DAMAGE2/);
  // The ChatSetAttr command typed after the traits is not sent.
  assert.doesNotMatch(sent.text, /!modattr/);
});

test('a prompt with no answer uses its first option', () => {
  const api = start();
  const deck = createDeck(api);
  api.command(`!actiondeck use kon ${deck.byRow(MODIFIED).id}`, [], 'p1');
  const p = pairs(api.chat.find((c) => c.text.includes('&{template:rolls}')).text);
  assert.match(p.info01, /\(0 to attack due to range\)/);
});

test('strip mode leaves typed template text out of the card', () => {
  const api = start();
  const deck = createDeck(api);
  api.command('!actiondeck set injections strip');
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${deck.byRow(MODIFIED).id}`, [], 'p1');
  const p = pairs(api.chat.find((c) => c.text.includes('&{template:rolls}')).text);
  assert.equal(p.info10, undefined);
  assert.equal(p.roll01_info, '');
});

test('only the GM and controlling players can press a button', () => {
  const api = start();
  const deck = createDeck(api);
  api.command(`!actiondeck use kon ${deck.byRow(STOCK).id}`, [], 'p2');
  assert.equal(api.chat.filter((c) => c.text.includes('&{template:rolls}')).length, 0);
  assert.match(api.lastChat(), /You do not control Kon/);
  api.command(`!actiondeck use kon ${deck.byRow(STOCK).id}`, [], 'gm1');
  assert.equal(api.chat.filter((c) => c.text.includes('&{template:rolls}')).length, 1);
});

test('ammunition is used on each press and shown on the deck', () => {
  const api = start();
  const deck = createDeck(api);
  const entry = deck.byRow(STOCK);
  api.command(`!actiondeck ammo kon ${entry.id} ${ARROWS}`);
  assert.equal(entry.ammoLabel, 'Arrows');
  const arrows = api
    .ofType('attribute')
    .find((a) => a.get('name') === `repeating_items-readied_${ARROWS}_readied_quantity`);
  api.command(`!actiondeck use kon ${entry.id}`, [], 'p1');
  assert.equal(Number(arrows.get('current')), 39);
  assert.equal(arrows.workerSets, 1, 'set so the sheet recalculates');
  const html = api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Kon')
    .get('notes');
  assert.match(html, /Arrows 39/);
  arrows.set('current', 0);
  api.advance(5000);
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${entry.id}`, [], 'p1');
  assert.match(api.allChat(), /No Arrows left/);
  assert.equal(Number(arrows.get('current')), 0);
});

test('counters change within their limits', () => {
  const api = start();
  const deck = createDeck(api);
  const hero = deck.byAttr('hero_points');
  const attr = api.ofType('attribute').find((a) => a.get('name') === 'hero_points');
  api.command(`!actiondeck adjust kon ${hero.id} +1`, [], 'p1');
  assert.equal(Number(attr.get('current')), 1);
  api.advance(5000);
  api.command(`!actiondeck adjust kon ${hero.id} =7`, [], 'p1');
  assert.equal(Number(attr.get('current')), 3, 'stops at the maximum');
  api.advance(5000);
  api.command(`!actiondeck adjust kon ${hero.id} -9`, [], 'p1');
  assert.equal(Number(attr.get('current')), 0, 'stops at the minimum');
  api.advance(5000);
  api.command(`!actiondeck adjust kon ${hero.id} +1`, [], 'p2');
  assert.equal(Number(attr.get('current')), 0, 'other players cannot change it');
});

test('a sheet change to a counter redraws the deck', () => {
  const api = start();
  createDeck(api);
  const attr = api.ofType('attribute').find((a) => a.get('name') === 'hero_points');
  const handout = api.ofType('handout').find((h) => h.get('name') === 'ActionDeck - Kon');
  api.editAttr(attr, 2);
  api.advance(1000);
  assert.match(handout.get('notes'), />2 \/ 3</);
});

test('a deck button becomes a macro or a token action', () => {
  const api = start();
  const deck = createDeck(api);
  const entry = deck.byRow(STOCK);
  api.command(`!actiondeck macro kon ${entry.id}:2 macro`, [], 'p1');
  const macro = api.ofType('macro')[0];
  assert.equal(macro.get('name'), 'Kon-Stock-Shortbow-#2');
  assert.equal(macro.get('playerid'), 'p1');
  assert.equal(macro.get('action'), `!actiondeck use kon ${entry.id} --v 2`);
  // Asking again updates the same macro.
  api.command(`!actiondeck macro kon ${entry.id}:2 macro`, [], 'p1');
  assert.equal(api.ofType('macro').length, 1);

  api.command(`!actiondeck macro kon ${entry.id}:crit action`, [], 'p1');
  const ability = api.ofType('ability')[0];
  assert.equal(ability.get('istokenaction'), true);
  assert.equal(
    ability.get('action'),
    `%{Kon|repeating_ranged-strikes_${STOCK}_CRITICAL_DAMAGE}`,
    'a sheet roll link becomes an ability call'
  );

  api.command('!actiondeck set macroAccess gm');
  api.command(`!actiondeck macro kon ${entry.id}:3 macro`, [], 'p1');
  assert.equal(api.ofType('macro').length, 1, 'players cannot when the GM says so');
});

test('the macro button lists every deck button as "Section - Button description"', () => {
  const api = start();
  createDeck(api);
  const html = api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Kon')
    .get('notes');
  assert.match(html, /!actiondeck macro kon \?\{Which button\|/);
  assert.match(html, /Strikes - Stock Shortbow,\w+:main\|/);
  assert.match(html, /Strikes - Stock Shortbow &amp;#40;#2&amp;#41;,\w+:2/);
  assert.match(html, /Resources - Hero Points/);
});

test('sheet mode links straight to the sheet rolls', () => {
  const api = start();
  const deck = createDeck(api);
  const entry = deck.byRow(STOCK);
  api.command(`!actiondeck mode kon ${entry.id} sheet`);
  const html = api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Kon')
    .get('notes');
  assert.ok(html.includes(`~kon|repeating_ranged-strikes_${STOCK}_ATTACK-DAMAGE"`));
  assert.ok(html.includes(`~kon|repeating_ranged-strikes_${STOCK}_ATTACK-DAMAGE2"`));
});

test('players cannot change decks unless the GM allows it', () => {
  const api = start();
  createDeck(api);
  api.command('!actiondeck add kon command --label Wave --cmd /em waves', [], 'p1');
  assert.equal(api.deckState().decks.kon.entries.filter((e) => e.kind === 'command').length, 0);
  api.command('!actiondeck set wizardAccess players');
  api.command('!actiondeck add kon command --label Wave --cmd /em waves', [], 'p1');
  const command = api.deckState().decks.kon.entries.find((e) => e.kind === 'command');
  assert.equal(command.command, '/em waves');
  api.command('!actiondeck set language fr', [], 'p1');
  assert.equal(api.deckState().settings.language, 'en-US', 'settings stay with the GM');
});

test('a removed row is shown as gone, and a removed button keeps its macros for Undo', () => {
  const api = start();
  const deck = createDeck(api);
  const entry = deck.byRow(STOCK);
  api.command(`!actiondeck macro kon ${entry.id}:main macro`, [], 'p1');
  for (const attr of api.ofType('attribute')) {
    if (attr.get('name').includes(STOCK)) {
      api.objects.delete(attr.id);
    }
  }
  api.advance(5000);
  api.command('!actiondeck rebuild kon');
  const handout = api.ofType('handout').find((h) => h.get('name') === 'ActionDeck - Kon');
  assert.match(handout.get('notes'), /no longer on the sheet/);
  api.command(`!actiondeck remove kon ${entry.id}`);
  assert.equal(api.ofType('macro').length, 1, 'kept while Undo can bring the button back');
  api.command(api.ofType('macro')[0].get('action'), [], 'p1');
  assert.match(api.lastChat(), /no longer on the deck/);
  api.command('!actiondeck undo kon');
  assert.equal(api.deckState().decks.kon.entries.includes(entry), true);
});

test('state survives a restart and unknown values are dropped', () => {
  const first = start();
  createDeck(first);
  const saved = JSON.parse(JSON.stringify(first.sandbox.state));
  saved.ActionDeck.settings.visibility = 'nonsense';
  delete saved.ActionDeck.settings.deckFolder;
  saved.ActionDeck.decks.kon.entries.push({ kind: 'mystery' });
  const api = start({ state: saved });
  assert.equal(api.deckState().settings.visibility, 'sheet');
  assert.equal(
    api.deckState().settings.deckFolder,
    'Action Decks',
    'a missing setting gets its default'
  );
  assert.equal(api.deckState().decks.kon.entries.length, 4);
});

test('prompts with the same name are asked once and share the answer', () => {
  const api = start();
  const deck = createDeck(api);
  const other = api
    .ofType('attribute')
    .find((a) => a.get('name') === `repeating_ranged-strikes_${MODIFIED}_damage_other`);
  other.set('current', "?{Range?|<30',0|31'-60',9}");
  api.advance(5000);
  api.command('!actiondeck rebuild kon');
  const entry = deck.byRow(MODIFIED);
  const html = api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Kon')
    .get('notes');
  const link = new RegExp(`!actiondeck use kon ${entry.id}((?: --q \w+\|[^"]*?)+)"`).exec(html);
  assert.equal(link[1].split(' --q ').length - 1, 1, 'one prompt in the button');
  const key = /--q (\w+)\|/.exec(link[1])[1];
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${entry.id} --q ${key}|4`, [], 'p1');
  const p = pairs(api.chat.find((c) => c.text.includes('&{template:rolls}')).text);
  assert.match(p.roll01, / 4\)\[OTHER\]/);
  assert.match(p.roll02, /\(4\)\[OTHER\]/);
});

test('a roll nested straight after a square bracket is worked out before sending', () => {
  const api = start();
  const deck = createDeck(api);
  const notes = api
    .ofType('attribute')
    .find((a) => a.get('name') === `repeating_ranged-strikes_${STOCK}_weapon_range`);
  notes.set(
    'current',
    '60 ft. }} {{info09=[[1t[[[{@{repeating_conditions_$0_conditionvalue},0}>1]]Hunt-Prey]]]'
  );
  api.advance(5000);
  api.command(`!actiondeck use kon ${deck.byRow(STOCK).id}`, [], 'p1');
  const p = pairs(api.chat.find((c) => c.text.includes('&{template:rolls}')).text);
  assert.equal(p.info09, '[[1t[1Hunt-Prey]]]');
  // A nested roll that leads a roll is left for Roll20, which reads those.
  assert.match(p.roll01, /\[\[1d20cs20cf1/);
});
