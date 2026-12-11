// How much ActionDeck asks of Roll20 in one go. Roll20 stops a sandbox that is
// busy for too long as a "possible infinite loop", and each getAttrByName takes
// it several milliseconds, so decks are drawn one at a time and the sheet's
// defaults are remembered.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDeck, deckHtml, start } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const COPIES = ['one', 'two', 'three'];

/**
 * Adds copies of Kon, each with a deck, to a game.
 *
 * @param {object} api Game.
 * @returns {string[]} IDs of every character with a deck.
 */
function moreDecks(api) {
  createDeck(api);
  const attrs = api.ofType('attribute').filter((a) => a.get('_characterid') === 'kon');
  for (const id of COPIES) {
    api.add('character', { _id: id, name: id, controlledby: 'p1', inplayerjournals: 'p1' });
    for (const a of attrs) {
      api.add('attribute', {
        _characterid: id,
        name: a.get('name'),
        current: a.get('current'),
        max: a.get('max'),
      });
    }
    api.command(`!actiondeck create ${id}`);
  }
  return ['kon', ...COPIES];
}

const deckOf = (api, id) => api.objects.get(api.deckState().decks[id].handoutId);

/**
 * Empties every deck handout, so a later draw shows.
 *
 * @param {object} api Game.
 * @param {string[]} ids Characters.
 * @returns {() => string[]} Lists the characters whose deck has been drawn since.
 */
function wipe(api, ids) {
  ids.forEach((id) => deckOf(api, id).set('notes', ''));
  return () => ids.filter((id) => deckOf(api, id).get('notes') !== '');
}

test('changing a setting draws the decks one at a time, after the reply', () => {
  const api = start();
  const ids = moreDecks(api);
  const before = ids.map((id) => deckOf(api, id).get('notes'));
  const drawn = wipe(api, ids);
  api.command('!actiondeck set language en-US');
  assert.match(api.lastChat(), /ActionDeck settings/, 'the reply does not wait');
  assert.deepEqual(drawn(), [], 'nothing is drawn inside the command');
  const counts = [];
  for (let i = 0; i < 40 && drawn().length < ids.length; i += 1) {
    api.advance(50);
    counts.push(drawn().length);
  }
  assert.deepEqual([...new Set(counts)].filter(Boolean), [1, 2, 3, 4]);
  assert.deepEqual(
    ids.map((id) => deckOf(api, id).get('notes')),
    before,
    'the decks are as they were'
  );
});

test('asking again while decks wait does not draw any deck twice', () => {
  const api = start();
  const ids = moreDecks(api);
  let sets = 0;
  for (const id of ids) {
    const handout = deckOf(api, id);
    const set = handout.set.bind(handout);
    handout.set = (key, value) => {
      sets += key === 'notes' ? 1 : 0;
      set(key, value);
    };
  }
  for (let i = 0; i < 10; i += 1) {
    api.command('!actiondeck set language en-US');
  }
  api.advance(10_000);
  assert.equal(sets, ids.length);
});

test('a start draws the decks one at a time too', () => {
  const api = start();
  const ids = moreDecks(api);
  const again = createSandbox({ state: api.sandbox.state });
  for (const [id, obj] of api.objects) {
    again.add(obj.attrs._type, { ...obj.attrs, _id: id });
  }
  const drawn = wipe(again, ids);
  again.ready();
  assert.deepEqual(drawn(), []);
  again.advance(60);
  assert.equal(drawn().length, 1);
  again.advance(10_000);
  assert.deepEqual(drawn(), ids);
});

test('rebuild says how many decks it redraws, and one that fails does not stop the rest', () => {
  const api = start();
  const ids = moreDecks(api);
  const drawn = wipe(api, ids);
  deckOf(api, 'one').set = () => {
    throw new Error('no');
  };
  api.command('!actiondeck rebuild all');
  assert.match(api.lastChat(), /: 4\b|\b4 /);
  api.advance(10_000);
  assert.deepEqual(drawn(), ['kon', 'two', 'three']);
  assert.ok(api.logs.some((line) => /could not draw.*one/.test(line)));
});

test('a sheet default is asked of Roll20 once, and a value of the character comes first', () => {
  const api = start();
  const asked = [];
  const real = api.sandbox.getAttrByName;
  api.sandbox.getAttrByName = (id, name, which) => {
    asked.push(`${id}|${name}|${which}`);
    return real(id, name, which);
  };
  createDeck(api);
  api.advance(5000);
  api.command('!actiondeck rebuild kon');
  api.advance(5000);
  api.command('!actiondeck rebuild kon');
  assert.ok(asked.length > 0, 'the deck uses sheet defaults');
  assert.equal(asked.length, new Set(asked).size, 'none is asked for twice');

  // The character gets the attribute, then loses it again
  const [, name] = asked.find((key) => key.startsWith('kon|query_roll_bonus|')).split('|');
  const made = api.add('attribute', { _characterid: 'kon', name, current: '7', max: '' });
  api.fireAdd(made);
  api.advance(5000);
  const html = deckHtml(api);
  assert.ok(html.length > 0);
  asked.length = 0;
  made.remove();
  api.advance(5000);
  api.command('!actiondeck rebuild kon');
  assert.ok(asked.includes(`kon|${name}|current`), 'asked again once it has gone');
});
