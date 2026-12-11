// Tests for the kinds of button beyond strikes, and for undo, packs, row
// conversion, sharing and keeping decks in step with the sheet.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROWS, attr, createDeck, deckHtml, lastCard, start } from './helpers.mjs';

test('a spell with an attack gets Cast, #2, #3, Dmg and Crit; one without gets Cast only', () => {
  const api = start();
  const deck = createDeck(api);
  api.command(`!actiondeck add kon row cantrip ${ROWS.needleDarts}`);
  api.command(`!actiondeck add kon row cantrip ${ROWS.light}`);
  const darts = deck.byRow(ROWS.needleDarts);
  const light = deck.byRow(ROWS.light);
  assert.equal(darts.group, 'Cantrips');
  const html = deckHtml(api);
  for (const id of ['2', '3', 'dmg']) {
    assert.ok(html.includes(`!actiondeck use kon ${darts.id} --v ${id}`), `darts has ${id}`);
    assert.ok(!html.includes(`!actiondeck use kon ${light.id} --v ${id}`), `light has no ${id}`);
  }
  assert.ok(html.includes(`~kon|repeating_cantrip_${ROWS.needleDarts}_CRITICAL_DAMAGE`));

  api.chat.length = 0;
  api.command(`!actiondeck use kon ${darts.id}`, [], 'p1');
  const card = lastCard(api);
  assert.equal(card.header, '◆◆ Needle Darts');
  assert.match(card.subheader, /\^\{cantrip\}/);
  assert.equal(card.info01, '^{2-action}');
  assert.match(card.roll01, /^\[\[1d20cs20cf1/);
  assert.ok(card.roll02, 'damage is on the card');
  assert.doesNotMatch(JSON.stringify(card), /@\{|\?\{/);

  api.command(`!actiondeck use kon ${darts.id} --v 2`, [], 'p1');
  assert.match(lastCard(api).roll01, /\(-5\)\[MAP #2\]/);
});

test('a spell with a save posts its save lines and no attack', () => {
  const api = start();
  const deck = createDeck(api);
  api.command(`!actiondeck add kon row normalspells ${ROWS.fear}`);
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${deck.byRow(ROWS.fear).id}`, [], 'p1');
  const card = lastCard(api);
  assert.equal(card.header, '◆◆ Fear');
  assert.equal(card.roll01, undefined);
  assert.ok('savefailure' in card);
  assert.match(card.subheader, /\^\{spell\} \^\{level\} 1/);
});

test('bombs, elixirs, poisons and actions each post their own card', () => {
  const api = start();
  const deck = createDeck(api);
  const cases = [
    ['bombs', ROWS.bomb, 'Test bomb 1', '^{ranged_strike}'],
    ['elixirs', ROWS.elixir, 'Elixir 1', '^{elixir}'],
    ['poisons', ROWS.poison, 'Poison 1', '^{poison}'],
    ['actions', ROWS.action, '◆ Fascinating Performance', '^{action}'],
  ];
  for (const [section, rowId, header, subheader] of cases) {
    api.command(`!actiondeck add kon row ${section} ${rowId}`);
    api.chat.length = 0;
    api.command(`!actiondeck use kon ${deck.byRow(rowId).id}`, [], 'p1');
    const card = lastCard(api);
    assert.equal(card.header, header, section);
    assert.equal(card.subheader, subheader, section);
    assert.doesNotMatch(JSON.stringify(card), /@\{|\?\{/, section);
  }
  assert.equal(deck.byRow(ROWS.bomb).group, 'Alchemy');
  assert.match(lastCard(api).action_icon, /1-action/);
});

test('a bomb can count itself down, and Dmg uses nothing', () => {
  const api = start();
  const deck = createDeck(api);
  api.command(`!actiondeck add kon row bombs ${ROWS.bomb}`);
  const bomb = deck.byRow(ROWS.bomb);
  api.command(`!actiondeck ammo kon ${bomb.id} own`);
  assert.equal(bomb.ammoAttr, `repeating_bombs_${ROWS.bomb}_quantity`);
  const quantity = attr(api, `repeating_bombs_${ROWS.bomb}_quantity`);
  api.command(`!actiondeck use kon ${bomb.id}`, [], 'p1');
  assert.equal(Number(quantity.get('current')), 0);

  const bow = deck.byRow(ROWS.stockShortbow);
  api.command(`!actiondeck ammo kon ${bow.id} ${ROWS.arrows}`);
  const arrows = attr(api, `repeating_items-readied_${ROWS.arrows}_readied_quantity`);
  api.advance(5000);
  api.command(`!actiondeck use kon ${bow.id} --v dmg`, [], 'p1');
  assert.equal(Number(arrows.get('current')), 40, 'damage on its own uses no arrow');
  api.command(`!actiondeck use kon ${bow.id} --v 2`, [], 'p1');
  assert.equal(Number(arrows.get('current')), 39);
});

test('add all puts every row of a section on the deck', () => {
  const api = start();
  const deck = createDeck(api);
  api.command('!actiondeck scan kon actions');
  assert.equal(deck.entries.filter((e) => e.section === 'actions').length, 4);
  api.command('!actiondeck scan kon actions');
  assert.equal(deck.entries.filter((e) => e.section === 'actions').length, 4, 'no repeats');
});

test('skills and saves roll from the character; Initiative stays a sheet roll', () => {
  const api = start();
  const deck = createDeck(api);
  api.command('!actiondeck add kon check ACROBATICS');
  api.command('!actiondeck add kon check FORT');
  api.command('!actiondeck add kon check INITIATIVE');
  assert.equal(deck.byKey('ACROBATICS').group, 'Skills');
  const html = deckHtml(api);
  assert.match(html, />Acrobatics</);
  assert.ok(html.includes('~kon|INITIATIVE"'), 'Initiative links to the sheet');
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${deck.byKey('ACROBATICS').id}`, [], 'p1');
  let card = lastCard(api);
  assert.equal(card.header, '^{acrobatics}');
  assert.match(card.roll01, /\(4\)\[MODIFIER\]/);
  api.command(`!actiondeck use kon ${deck.byKey('FORT').id}`, [], 'p1');
  card = lastCard(api);
  assert.equal(card.subheader, '^{saving_throw}');
  assert.match(card.roll01, /\(7\)\[MODIFIER\]/);
  assert.match(deckHtml(api), /Skills - Acrobatics,/, 'checks are in the macro list');
});

test('an NPC uses the sheet rolls made for NPCs', () => {
  const api = start();
  const deck = createDeck(api);
  attr(api, 'sheet_type').set('current', 'npc');
  api.advance(5000);
  api.command('!actiondeck rebuild kon');
  assert.ok(
    deckHtml(api).includes(
      `~kon|repeating_ranged-strikes_${ROWS.stockShortbow}_CRITICAL_DAMAGE_NPC`
    )
  );
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${deck.byRow(ROWS.stockShortbow).id}`);
  // The NPC roll reads NPC fields the fixture's row does not have, so the
  // card has its header but no player-character attack line.
  assert.equal(lastCard(api).header, 'Stock Shortbow');
});

test('a row number left as "$#" in typed-in text means the row itself', () => {
  const api = start();
  const deck = createDeck(api);
  api.command(`!actiondeck use kon ${deck.byRow(ROWS.spear).id}`, [], 'p1');
  const card = lastCard(api);
  assert.ok(card.roll01misc.includes(`repeating_melee-strikes_${ROWS.spear}_ATTACK-DAMAGE2`));
  assert.doesNotMatch(card.roll01misc, /\$#/);
});

test('a removed button comes back with Undo, in its old place', () => {
  const api = start();
  const deck = createDeck(api);
  const order = deck.entries.map((e) => e.id);
  const second = deck.entries[1];
  api.command(`!actiondeck remove kon ${second.id}`);
  assert.equal(deck.entries.length, order.length - 1);
  assert.match(api.allChat(), /Undo remove/);
  api.command('!actiondeck undo kon');
  assert.deepEqual(
    deck.entries.map((e) => e.id),
    order
  );
  api.command('!actiondeck undo kon');
  assert.equal(deck.entries.length, order.length, 'nothing more to undo');
});

test('a pack can be written to a handout, changed and loaded back', () => {
  const api = start();
  createDeck(api);
  api.command('!actiondeck pack export pf2e-roll20');
  const handout = api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck Pack - pf2e-roll20');
  assert.ok(handout, 'pack handout exists');
  assert.equal(handout.get('inplayerjournals'), '');
  handout.attrs.notes = handout.attrs.notes.replace(
    '&quot;label&quot;: &quot;Strike&quot;',
    '&quot;label&quot;: &quot;Attack!&quot;'
  );
  api.command('!actiondeck pack load pf2e-roll20');
  api.advance(1000);
  assert.match(api.allChat(), /Pack loaded/);
  assert.match(deckHtml(api), />Attack!</);
  api.command('!actiondeck pack remove pf2e-roll20');
  assert.match(deckHtml(api), />Strike</);

  handout.attrs.notes = '<p>{ not json</p>';
  api.chat.length = 0;
  api.command('!actiondeck pack load pf2e-roll20');
  assert.match(api.allChat(), /could not be loaded/);
  api.command('!actiondeck pack export pf2e-roll20', [], 'p1');
  assert.match(api.lastChat(), /Only the GM/);
});

test('the GM can choose the pack for the whole game, or go back to detecting it', () => {
  const api = start();
  const deck = createDeck(api);
  const strikes = deck.entries.length;
  assert.ok(strikes > 0);
  api.command('!actiondeck set pack generic');
  api.advance(1000);
  assert.equal(api.deckState().settings.pack, 'generic');
  assert.doesNotMatch(api.allChat(), /not a valid setting/);
  // The generic pack knows no sections, so the sheet's rows have no buttons.
  assert.doesNotMatch(deckHtml(api), />Strike</);
  api.command('!actiondeck set pack pf2e-roll20');
  api.advance(1000);
  assert.equal(api.deckState().settings.pack, 'pf2e-roll20');
  assert.match(deckHtml(api), />Strike</);
  api.command('!actiondeck set pack no-such-pack');
  assert.match(api.lastChat(), /not a valid setting/);
  assert.equal(api.deckState().settings.pack, 'pf2e-roll20');
  api.command('!actiondeck set pack auto');
  api.advance(1000);
  assert.equal(api.deckState().settings.pack, 'auto');
  // A chosen pack is kept when the Mod starts again.
  api.command('!actiondeck set pack generic');
  api.advance(1000);
  const again = start({ state: JSON.parse(JSON.stringify(api.sandbox.state)) });
  assert.equal(again.deckState().settings.pack, 'generic');
});

test('a row can be converted with a recipe and put back exactly', () => {
  const api = start();
  const deck = createDeck(api);
  const entry = deck.byRow(ROWS.stockShortbow);
  const traits = attr(api, `repeating_ranged-strikes_${ROWS.stockShortbow}_weapon_traits`);
  const before = traits.get('current');
  api.command(`!actiondeck convert kon ${entry.id} traits-line`);
  assert.equal(
    traits.get('current'),
    '}} {{info10_name=Traits}} {{info10=Deadly d10, volley 30 ft.'
  );
  const notes = attr(api, `repeating_ranged-strikes_${ROWS.stockShortbow}_weapon_notes`);
  assert.ok(
    notes
      .get('current')
      .includes(`~Kon|repeating_ranged-strikes_${ROWS.stockShortbow}_ATTACK-DAMAGE2`),
    'buttons use the row ID'
  );
  api.command(`!actiondeck convert kon ${entry.id} traits-line`);
  assert.match(api.lastChat(), /cannot be converted/, 'never applied twice');
  api.advance(5000);
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${entry.id}`, [], 'p1');
  assert.equal(lastCard(api).info10, 'Deadly d10, volley 30 ft.');
  api.command(`!actiondeck revert kon ${entry.id}`);
  assert.equal(traits.get('current'), before);
  assert.equal(notes.get('current'), '');
  api.command(`!actiondeck convert kon ${entry.id} traits-line`, [], 'p1');
  assert.equal(traits.get('current'), before, 'players cannot convert');
});

test('the GM chooses who sees a deck and who can edit its handout', () => {
  const api = start();
  createDeck(api);
  const handout = api.ofType('handout').find((h) => h.get('name') === 'ActionDeck - Kon');
  assert.equal(handout.get('inplayerjournals'), 'p1');
  assert.equal(handout.get('controlledby'), '');
  api.command('!actiondeck set deckSharing journal');
  api.advance(1000);
  assert.equal(handout.get('inplayerjournals'), 'p1,p2');
  api.command('!actiondeck set deckSharing all');
  api.advance(1000);
  assert.equal(handout.get('inplayerjournals'), 'all');
  api.command('!actiondeck set handoutEdit controllers');
  api.advance(1000);
  assert.equal(handout.get('controlledby'), 'p1');
  api.command('!actiondeck set handoutEdit none');
  api.advance(1000);
  assert.equal(handout.get('controlledby'), '');
});

test('a new row on the sheet is offered, added or ignored as set', () => {
  const api = start();
  const deck = createDeck(api);
  const addRow = (rowId, name) => {
    const a = api.add('attribute', {
      _characterid: 'kon',
      name: `repeating_ranged-strikes_${rowId}_weapon`,
      current: name,
      max: '',
    });
    api.fireAdd(a);
  };
  api.chat.length = 0;
  addRow('-NewRow0000000000001', 'Sling');
  assert.match(api.allChat(), /Kon has a new row on the sheet: Sling/);
  assert.equal(deck.byRow('-NewRow0000000000001'), undefined);

  api.command('!actiondeck set deckSync auto');
  api.advance(5000);
  addRow('-NewRow0000000000002', 'Javelin');
  assert.ok(deck.byRow('-NewRow0000000000002'), 'added by itself');
  api.advance(1000);
  assert.match(deckHtml(api), /Javelin/);

  api.command('!actiondeck set deckSync off');
  api.chat.length = 0;
  api.advance(5000);
  addRow('-NewRow0000000000003', 'Dart');
  assert.equal(api.chat.length, 0);

  // A section the deck does not draw from is never offered.
  api.command('!actiondeck set deckSync ask');
  api.chat.length = 0;
  api.fireAdd(
    api.add('attribute', {
      _characterid: 'kon',
      name: 'repeating_poisons_-NewRow0000000000004_name',
      current: 'Arsenic',
      max: '',
    })
  );
  assert.equal(api.chat.length, 0);
});

test('the GM is told which decks are outside the journal folder', () => {
  const api = start();
  createDeck(api);
  const handout = api.ofType('handout').find((h) => h.get('name') === 'ActionDeck - Kon');
  api.command('!actiondeck');
  assert.match(api.lastChat(), /make a journal folder named Action Decks.*Kon/);
  api.campaign.attrs._journalfolder = JSON.stringify([{ n: 'action decks', id: 'f1', i: [] }]);
  api.command('!actiondeck');
  assert.match(api.lastChat(), /Not yet in the Action Decks journal folder: Kon/);
  api.campaign.attrs._journalfolder = JSON.stringify([
    { n: 'GM', id: 'f0', i: [{ n: 'Action Decks', id: 'f1', i: [handout.id] }] },
  ]);
  api.command('!actiondeck');
  assert.doesNotMatch(api.lastChat(), /journal folder/);
  api.command('!actiondeck', [], 'p1');
  assert.doesNotMatch(api.lastChat(), /journal folder/, 'players are not told');
});
