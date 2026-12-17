// Tests for copying a deck, section-wide settings, shared decks, and targets
// with outcomes.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ROWS, attr, createDeck, deckHtml, start } from './helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'fixtures', 'pf2e-character.json'), 'utf8')
);

/** Adds a second character with the same sheet as Kon, but its own row IDs. */
function addTwin(api) {
  api.add('character', { _id: 'twin', name: 'Twin', controlledby: 'p2' });
  for (const a of FIXTURE.attributes) {
    api.add('attribute', {
      _characterid: 'twin',
      // Same rows, different IDs: the last character of each row ID is changed.
      name: a.name.replace(/^(repeating_[^_]+_-[A-Za-z0-9_-]{18})./, '$1Z'),
      current: a.current,
      max: a.max,
    });
  }
}

test('a deck is copied to another character by matching row names', () => {
  const api = start();
  addTwin(api);
  const deck = createDeck(api);
  api.command(`!actiondeck add kon row cantrip ${ROWS.needleDarts}`);
  api.command('!actiondeck add kon check FORT');
  api.command('!actiondeck add kon command --label Wave --cmd /em waves');
  const bow = deck.byRow(ROWS.stockShortbow);
  api.command(`!actiondeck ammo kon ${bow.id} ${ROWS.arrows}`);
  api.command(`!actiondeck mode kon ${bow.id} sheet`);
  // A row the twin does not have.
  attr(api, `repeating_melee-strikes_${ROWS.spear}_weapon`).set('current', 'Only Kon Has This');
  api.advance(5000);

  api.command('!actiondeck copy kon --to Twin');
  const twin = api.deckState().decks.twin.entries;
  assert.match(
    api.allChat(),
    /Copied 6 buttons to Twin\. No row with the same name for: Only Kon Has This/
  );
  const twinBow = twin.find((e) => e.rowName === 'Stock Shortbow');
  assert.ok(twinBow.rowId.endsWith('Z'), "it points at the twin's own row");
  assert.equal(twinBow.mode, 'sheet');
  assert.equal(twinBow.ammoLabel, 'Arrows');
  assert.match(twinBow.ammoAttr, /^repeating_items-readied_-p-xzr1gxht1w8fb80mZ_readied_quantity$/);
  assert.ok(twin.some((e) => e.kind === 'check' && e.key === 'FORT'));
  assert.ok(twin.some((e) => e.kind === 'command' && e.command === '/em waves'));
  assert.ok(twin.some((e) => e.kind === 'resource' && e.attr === 'hero_points'));
  const handout = api.ofType('handout').find((h) => h.get('name') === 'ActionDeck - Twin');
  assert.equal(handout.get('inplayerjournals'), 'p2');
});

test('one button’s settings can be applied to its whole section', () => {
  const api = start();
  const deck = createDeck(api);
  const bow = deck.byRow(ROWS.stockShortbow);
  const other = deck.byRow(ROWS.modifiedShortbow);
  api.command(`!actiondeck ammo kon ${bow.id} ${ROWS.arrows}`);
  api.command(`!actiondeck group kon ${bow.id} --label Bows`);
  api.command(`!actiondeck target kon ${bow.id} on`);
  api.command(`!actiondeck likesection kon ${bow.id}`);
  assert.equal(other.group, 'Bows');
  assert.equal(other.ammoLabel, 'Arrows');
  assert.equal(other.target, true);
  assert.equal(deck.byRow(ROWS.spear).group, 'Strikes', 'other sections are left alone');
});

test('shared decks hold command buttons for the GM or everyone', () => {
  const api = start();
  api.command('!actiondeck shared create --name Party Tools');
  const [id] = Object.keys(api.deckState().shared);
  api.command(`!actiondeck shared add ${id} --label Rest --cmd !rest long --group Camp`);
  const handout = api.ofType('handout').find((h) => h.get('name') === 'ActionDeck - Party Tools');
  assert.ok(handout);
  assert.equal(handout.get('inplayerjournals'), '');
  assert.match(handout.get('notes'), /href="!rest long"/);
  assert.match(handout.get('notes'), />Camp</);
  api.command(`!actiondeck shared audience ${id} all`);
  assert.equal(handout.get('inplayerjournals'), 'all');
  const entry = api.deckState().shared[id].entries[0];
  api.command(`!actiondeck shared remove ${id} ${entry.id}`);
  assert.equal(api.deckState().shared[id].entries.length, 0);
  api.command(`!actiondeck shared add ${id} --label X --cmd !x`, [], 'p1');
  assert.equal(api.deckState().shared[id].entries.length, 0, 'players cannot change them');
  api.command(`!actiondeck shared delete ${id} yes`);
  assert.equal(Object.keys(api.deckState().shared).length, 0);
  assert.equal(
    api.ofType('handout').some((h) => h.get('name') === 'ActionDeck - Party Tools'),
    false
  );
});

test('a targeted attack says how it went without showing the defence', () => {
  const api = start();
  const deck = createDeck(api);
  const bow = deck.byRow(ROWS.stockShortbow);
  api.add('character', { _id: 'gob', name: 'Goblin', controlledby: '' });
  api.add('attribute', { _characterid: 'gob', name: 'armor_class', current: '16', max: '' });
  const goblin = api.add('graphic', { _id: 'gobtok', represents: 'gob', name: 'Goblin 1' });

  assert.doesNotMatch(deckHtml(api), /@\{target\|token_id\}/);
  api.command(`!actiondeck target kon ${bow.id} on`);
  const html = deckHtml(api);
  assert.ok(html.includes(`!actiondeck use kon ${bow.id} --t @{target|token_id}"`), 'Strike asks');
  assert.ok(html.includes(`!actiondeck use kon ${bow.id} --v dmg"`), 'Dmg does not');

  // Roll20 makes the roll and sends the finished card back through chat.
  const roll = (total, natural) => {
    api.chat.length = 0;
    api.command(`!actiondeck use kon ${bow.id} --t ${goblin.id}`, [], 'p1');
    const sent = api.chat.find((c) => c.text.includes('{{actiondeck='));
    assert.ok(sent, 'the card carries a tag');
    api.chat.length = 0;
    api.echo({
      type: 'general',
      playerid: 'API',
      content: sent.text.replace(/\{\{roll01=\[\[.*?\]\]\}\}/, '{{roll01=$[[0]]}}'),
      inlinerolls: [{ results: { total, rolls: [{ results: [{ v: natural }] }] } }],
    });
    return api.allChat();
  };
  assert.match(roll(18, 10), /Kon against Goblin 1: Hit/);
  assert.match(roll(26, 18), /Critical hit/);
  assert.match(roll(15, 7), /: Miss/);
  assert.match(roll(5, 2), /Critical miss/);
  assert.match(roll(15, 20), /: Hit/, 'a natural 20 is one step better');
  assert.match(roll(17, 1), /: Miss/, 'a natural 1 is one step worse');
  assert.doesNotMatch(roll(18, 10), /against Goblin 1[^<]*16/, 'the defence is never shown');

  api.command('!actiondeck set outcomes off');
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${bow.id} --t ${goblin.id}`, [], 'p1');
  assert.equal(
    api.chat.some((c) => c.text.includes('{{actiondeck=')),
    false,
    'no tag when outcomes are off'
  );
});

test('a character can be named with spaces in a command', () => {
  const api = start();
  api.add('character', { _id: 'bandit', name: 'Thorn River Bandit', controlledby: '' });
  api.add('attribute', { _characterid: 'bandit', name: 'sheet_type', current: 'npc', max: '' });
  api.add('attribute', {
    _characterid: 'bandit',
    name: 'repeating_melee-strikes_-BanditRow0000000001_weapon',
    current: 'dagger',
    max: '',
  });
  api.add('attribute', {
    _characterid: 'bandit',
    name: 'text_ability_modifier',
    current: 'X',
    max: '',
  });
  api.command('!actiondeck create Thorn River Bandit');
  const deck = api.deckState().decks.bandit;
  assert.equal(deck.entries.length, 1, 'an NPC gets its strikes and no Hero Points counter');
  api.command('!actiondeck scan Thorn River Bandit all');
  api.command('!actiondeck delete Thorn River Bandit yes');
  assert.equal(api.deckState().decks.bandit, undefined);
});

test('a setting or pack named like a built-in object property is refused', () => {
  const api = start();
  api.command('!actiondeck set constructor x');
  const first = api.lastChat();
  api.command('!actiondeck set pack constructor');
  const second = api.lastChat();
  for (const text of [first, second]) {
    assert.match(text, /not a valid setting/);
    assert.doesNotMatch(text, /TypeError/);
  }
  assert.equal(api.deckState().settings.pack, 'auto');
  assert.equal(Object.hasOwn(api.deckState().settings, 'constructor'), false);
});
