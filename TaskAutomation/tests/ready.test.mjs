// The start-up cards: the welcome card on first install, and the ready card
// at each sandbox start when "Show Ready Message" is on.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox, restart } from './roll20-stub.mjs';

/**
 * Returns the start-up cards in chat.
 *
 * @param {object} api Sandbox API.
 * @returns {string[]} Card HTML.
 */
function readyCards(api) {
  return api.chat.filter((c) => /is ready/.test(c.text)).map((c) => c.text);
}

test('a first install gets the welcome card with Menu, Help and Settings', () => {
  const api = createSandbox();
  api.ready();
  const cards = readyCards(api);
  assert.equal(cards.length, 1);
  assert.match(cards[0], /href="!taskautomation"/);
  assert.match(cards[0], /journal\.roll20\.net\/handout\//);
  assert.match(cards[0], /!taskautomation config show/);
  assert.match(cards[0], /showReadyMessage on/);
  assert.match(cards[0], /!taskautomation template list/);
  assert.doesNotMatch(cards[0], /showReadyMessage off/);
});

test('with the setting on, each restart sends the ready card with Hide at load', () => {
  let api = createSandbox();
  api.ready();
  api.command('!taskautomation config set showReadyMessage on');
  api = restart(api, 1000);
  const cards = readyCards(api);
  assert.equal(cards.length, 1);
  assert.match(cards[0], /!taskautomation config set showReadyMessage off/);
  assert.match(cards[0], /Hide at load/);
});

test('the Hide at load button turns the ready card off again', () => {
  let api = createSandbox();
  api.ready();
  api.command('!taskautomation config set showReadyMessage on');
  api.command('!taskautomation config set showReadyMessage off');
  api = restart(api, 1000);
  assert.equal(readyCards(api).length, 0);
});

test('the Mod page setting turns the ready card on', () => {
  let api = createSandbox();
  api.ready();
  const next = createSandbox({
    state: api.sandbox.state,
    now: api.now + 1000,
    objects: api.objects,
    globalconfig: { taskautomation: { showReadyMessage: 'true' } },
  });
  next.ready();
  assert.equal(readyCards(next).length, 1);
  // An unticked checkbox comes through as an empty string: off again.
  const third = createSandbox({
    state: next.sandbox.state,
    now: next.now + 1000,
    objects: next.objects,
    globalconfig: { taskautomation: { showReadyMessage: '' } },
  });
  third.ready();
  assert.equal(readyCards(third).length, 0);
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
  let api = createSandbox();
  api.ready();
  api.command('!taskautomation config set showReadyMessage on');
  api.command('!taskautomation config set playerView on');
  api = restart(api, 1000);
  for (const line of [
    '!taskautomation',
    '!taskautomation help',
    '!taskautomation template list',
    '!taskautomation template add montage',
    '!taskautomation definition list',
    '!taskautomation instance list',
    '!taskautomation dashboard open',
    '!taskautomation config show',
    '!taskautomation report missed',
    '!taskautomation nosuchcommand',
    '!taskautomation config set nosuch 1',
  ]) {
    api.command(line);
  }
  api.advance(5000);
  const html = api.chat.map((c) => c.text.replace(/^\/w (gm|"[^"]*") /, ''));
  for (const o of api.objects.values()) {
    if (o.attrs._type === 'handout' && /^TaskAutomation - /.test(o.attrs.name)) {
      html.push(o.attrs.notes);
    }
  }
  assert.ok(html.length > 10);
  for (const text of html) {
    const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
    assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
    assert.match(first[2], /background(-color)?:/, text.slice(0, 120));
    assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
  }
});
