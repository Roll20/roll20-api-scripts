// Tests of what happens when a command names something that is not there, or
// that the player may not touch: each says why, and changes nothing.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { t } from '../src/i18n.js';
import { escapeForChat } from '../src/utils.js';
import { createDeck, deckHtml, ROWS, start } from './helpers.mjs';

const BOW = `kon|ranged-strikes|${ROWS.stockShortbow}`;
const MASTER = 'kon|ranged-strikes|Master Bow';

/**
 * Runs a command and checks that its reply holds a message.
 *
 * @param {object} api Sandbox controls.
 * @param {string} command Command after !actiondeck.
 * @param {string} key Translation key of the message.
 * @param {object} [vars] Words in the message.
 * @param {string} [playerId] Who sends it.
 * @returns {void}
 */
function replies(api, command, key, vars = {}, playerId = 'gm1') {
  api.chat.length = 0;
  api.command(`!actiondeck ${command}`, [], playerId);
  const want = escapeForChat(t(key, 'en-US', vars));
  assert.ok(api.allChat().includes(want), `${command}: wanted "${want}", got ${api.allChat()}`);
}

/**
 * Starts a game where Kon holds a master made from their own bow.
 *
 * @returns {object} Sandbox controls.
 */
function withMaster() {
  const api = start();
  api.command('!actiondeck template character Kon');
  api.command(`!actiondeck template adopt --row ${BOW} --as Master Bow`);
  assert.match(api.allChat(), /Master Bow/);
  return api;
}

test('row template commands say what is wrong with them', () => {
  const api = withMaster();
  const rows = () => api.ofType('attribute').length;
  const before = rows();
  for (const [command, key, vars] of [
    ['templates Nobody', 'noCharacter'],
    ['template character Nobody', 'noCharacter'],
    ['template character selected', 'noTarget'],
    ['template rows --master kon|ranged-strikes|Nothing', 'noMaster'],
    ['template reapply --row kon|ranged-strikes|Nothing', 'noRow'],
    ['template reapply --row Nobody|ranged-strikes|Bow', 'noCharacter'],
    [`template reapply --row ${BOW}`, 'notTracked'],
    [`template create --master ${MASTER}`, 'noTarget'],
    [`template create --master ${MASTER} --to Nobody`, 'noCharacter'],
    [`template create --master ${MASTER} --to kon`, 'missing', { missing: '--a Name' }],
    [`template master --master ${MASTER} --once a:b`, 'badSkip'],
    [`template master --master ${MASTER} --calc nothing`, 'badCalcOption'],
    [`template master --master ${MASTER} --calc-from kon|ranged-strikes|Nothing`, 'noMaster'],
    ['template adopt --row kon|ranged-strikes|Nothing --as Master X', 'noRow'],
    [`template adopt --row ${BOW} --to Nobody --as Master X`, 'noHolder'],
    [`template adopt --row ${BOW}`, 'noAs'],
    [`template adopt --row ${BOW} --as Master Bow`, 'masterExists', { name: 'Master Bow' }],
    ['template delete --row kon|ranged-strikes|Nothing --confirm yes', 'noRow'],
    [`template delete --row ${BOW}`, 'notTracked'],
    [`template delete --row ${BOW} --confirm yes`, 'notTracked'],
  ]) {
    replies(api, command, `templates.errors.${key}`, { command: '!actiondeck', ...vars });
  }
  assert.equal(rows(), before, 'no sheet was changed');
});

test('a master keeps its usual field lists until it is given its own', () => {
  const api = withMaster();
  const options = () => api.ofType('attribute').map((a) => a.get('current'));
  replies(api, `template master --master ${MASTER} --skip none`, 'templates.skipOwn');
  replies(
    api,
    `template master --master ${MASTER} --skip weapon_roll, weapon_*`,
    'templates.skipOwn'
  );
  assert.ok(options().some((text) => String(text).includes('weapon_*')));
  replies(api, `template master --master ${MASTER} --skip default`, 'templates.skipUsual');
});

test('deleting a row made from a master is asked about first', () => {
  const api = withMaster();
  api.command(`!actiondeck template create --master ${MASTER} --to kon --name Second Bow`);
  const second = () => api.ofType('attribute').filter((a) => a.get('current') === 'Second Bow');
  assert.ok(second().length > 0);
  replies(api, 'template delete --row kon|ranged-strikes|Second Bow', 'templates.notDeleted', {
    name: 'Second Bow',
    character: 'Kon',
  });
  assert.ok(second().length > 0);
  replies(
    api,
    'template delete --row kon|ranged-strikes|Second Bow --confirm yes',
    'templates.deleted',
    { name: 'Second Bow', character: 'Kon' }
  );
  assert.equal(second().length, 0);
});

test('a deck button that cannot run says why', () => {
  const api = start();
  const deck = createDeck(api);
  const bow = deck.byRow(ROWS.stockShortbow);
  const counter = deck.entries.find((e) => e.kind === 'resource');
  replies(api, `use kon ${bow.id}`, 'errors.notYours', { character: 'Kon' }, 'p2');
  replies(api, `adjust kon ${counter.id} +1`, 'errors.notYours', { character: 'Kon' }, 'p2');
  replies(api, 'use kon gone', 'errors.noEntry');
  replies(api, `use kon ${bow.id} --v nothing`, 'errors.noEntry');
  replies(api, `use kon ${counter.id}`, 'errors.stale', { name: counter.label });
  replies(api, `adjust kon ${bow.id} +1`, 'errors.badAdjust');
  replies(api, `adjust kon ${counter.id} lots`, 'errors.badAdjust');

  // The row goes from the sheet
  for (const a of api.ofType('attribute')) {
    if (a.get('name').includes(ROWS.stockShortbow)) {
      a.remove();
    }
  }
  // The sheet is read afresh after a moment
  api.advance(2000);
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${bow.id}`);
  assert.match(api.lastChat(), /background:#fee2e2/, 'an error');
  assert.doesNotMatch(api.allChat(), /&\{template:/, 'no card');
  api.command('!actiondeck rebuild kon');
  assert.ok(deckHtml(api).includes(t('deck.stale', 'en-US')));
});

test('a button set to the sheet roll gives the presser the roll button', () => {
  const api = start();
  const bow = createDeck(api).byRow(ROWS.stockShortbow);
  api.command(`!actiondeck mode kon ${bow.id} sheet`);
  api.chat.length = 0;
  api.command(`!actiondeck use kon ${bow.id}`, [], 'p1');
  assert.match(
    api.lastChat(),
    /^\/w "Player One" .*<a href="&#126;kon&#124;repeating_ranged-strikes/
  );
});

test('cards speak as the character, or as the player when the GM says so', () => {
  const api = start();
  const bow = createDeck(api).byRow(ROWS.stockShortbow);
  const speaker = () => {
    api.chat.length = 0;
    api.command(`!actiondeck use kon ${bow.id}`, [], 'p1');
    return api.chat.find((c) => c.text.includes('&{template:')).who;
  };
  assert.equal(speaker(), 'character|kon');
  api.command('!actiondeck set speakAs player');
  assert.equal(speaker(), 'player|p1');
});

test('a deck handout that was deleted is made again', () => {
  const api = start();
  createDeck(api);
  api
    .ofType('handout')
    .find((h) => h.get('name') === 'ActionDeck - Kon')
    .remove();
  assert.equal(deckHtml(api), '');
  api.command('!actiondeck rebuild');
  api.advance(1000);
  assert.match(deckHtml(api), /Stock Shortbow/);
});

test('every entry of a deck can leave it, and the last one comes back', () => {
  const api = start();
  const deck = createDeck(api);
  const ids = deck.entries.map((e) => e.id);
  ids.forEach((id) => api.command(`!actiondeck remove kon ${id}`));
  assert.equal(deck.entries.length, 0);
  assert.ok(deckHtml(api).includes('This deck has no buttons yet'));
  api.chat.length = 0;
  api.command('!actiondeck show kon');
  assert.match(api.lastChat(), /This deck has no buttons yet/);
  api.command('!actiondeck undo kon');
  assert.deepEqual(
    Array.from(deck.entries, (e) => e.id),
    [ids.at(-1)]
  );
});
