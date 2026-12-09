// Clearing blood laid by the Blood and Honor Mod when a page is reset, when
// everything is reset and when an encounter is loaded.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

/**
 * Makes a stand-in for Blood and Honor: blood counts by page, and a record of
 * what it was asked to clear.
 *
 * @param {Record<string, number>} blood Blood on each page.
 * @returns {{mod: object, calls: object[], blood: Record<string, number>}} The global, its calls and what is left.
 */
function fakeBlood(blood) {
  const calls = [];
  return {
    calls,
    blood,
    mod: {
      version: '1.0.0',
      count: (pageId) => blood[pageId] || 0,
      clear: (options) => {
        calls.push({ ...options });
        const pages = options.all ? Object.keys(blood) : [options.pageId];
        let removed = 0;
        for (const id of pages) {
          removed += blood[id] || 0;
          blood[id] = 0;
        }
        return removed;
      },
    },
  };
}

/**
 * Starts a game, with or without Blood and Honor.
 *
 * @param {object|null} fake Stand-in from fakeBlood, or null for a game without it.
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox controls.
 */
function start(fake, options = {}) {
  const api = createSandbox({ ...options, globals: fake ? { BloodAndHonor: fake.mod } : {} });
  api.ready();
  api.chat.length = 0;
  return api;
}

/**
 * Lists the commands on the buttons of the last card.
 *
 * @param {object} api Sandbox.
 * @returns {string[]} Commands.
 */
function buttons(api) {
  return (api.lastChat().match(/!ced[^"]*/g) || []).map((c) => c.trim());
}

/**
 * Returns the last card as plain text.
 *
 * @param {object} api Sandbox.
 * @returns {string} Text.
 */
function text(api) {
  return api
    .lastChat()
    .replaceAll(/<[^>]+>/g, ' ')
    .replaceAll(/\s+/g, ' ');
}

test('without Blood and Honor nothing about blood is shown', () => {
  const api = start(null);
  api.command('!ced reset page');
  assert.doesNotMatch(text(api), /blood/i);
  api.command('!ced reset all');
  assert.doesNotMatch(text(api), /blood/i);
  api.command('!ced config');
  assert.doesNotMatch(text(api), /blood/i);
  assert.ok(!buttons(api).some((c) => c.includes('clear-blood')));
  api.command('!ced blood clear page');
  assert.match(text(api), /not installed/);
});

test('ask (the default): a page reset offers a button with the count', () => {
  const fake = fakeBlood({ page1: 4, page2: 2 });
  const api = start(fake);
  api.command('!ced reset page');
  assert.match(text(api), /Clear blood \(4\)/);
  assert.deepEqual(
    buttons(api).filter((c) => c.includes('blood')),
    ['!ced blood clear page page1']
  );
  assert.equal(fake.calls.length, 0, 'nothing is cleared until the button is pressed');

  api.command('!ced blood clear page page1');
  assert.deepEqual(fake.calls, [{ pageId: 'page1' }]);
  assert.match(text(api), /Blood removed 4/);
  assert.equal(fake.blood.page2, 2, 'other pages keep their blood');
});

test('ask: no button when the page has no blood', () => {
  const api = start(fakeBlood({ page2: 3 }));
  api.command('!ced reset page');
  assert.doesNotMatch(text(api), /blood/i);
});

test('ask: a full reset offers to clear every page', () => {
  const fake = fakeBlood({ page1: 4, page2: 2 });
  const api = start(fake);
  api.command('!ced reset all');
  assert.match(text(api), /Clear blood \(6\)/);
  assert.ok(buttons(api).includes('!ced blood clear all'));
  api.command('!ced blood clear all');
  assert.deepEqual(fake.calls, [{ all: true }]);
  assert.match(text(api), /Blood removed 6/);
});

test('always: resets clear the blood and report the count', () => {
  const fake = fakeBlood({ page1: 4, page2: 2 });
  const api = start(fake);
  api.command('!ced config clear-blood always');
  assert.equal(api.cedState().config.clearBlood, 'always');
  api.command('!ced reset page');
  assert.deepEqual(fake.calls, [{ pageId: 'page1' }]);
  assert.match(text(api), /Blood removed 4/);
  api.command('!ced reset all');
  assert.deepEqual(fake.calls.at(-1), { all: true });
  assert.match(text(api), /Blood removed 2/);
});

test('off: resets leave the blood alone', () => {
  const fake = fakeBlood({ page1: 4 });
  const api = start(fake);
  api.command('!ced config clear-blood off');
  api.command('!ced reset page');
  assert.doesNotMatch(text(api), /blood/i);
  assert.equal(fake.calls.length, 0);
});

test('resetting selected tokens never touches blood', () => {
  const fake = fakeBlood({ page1: 4 });
  const api = start(fake);
  api.command('!ced config clear-blood always');
  const token = api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'objects',
    name: 'Goblin',
    bar1_value: 7,
    bar1_max: 7,
  });
  api.command('!ced reset selected', [token]);
  assert.equal(fake.calls.length, 0);
});

test('loading an encounter clears, or offers to clear, the page it was saved on', () => {
  const fake = fakeBlood({ page1: 1, page2: 5 });
  const api = start(fake);
  api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page2',
    layer: 'objects',
    name: 'Ogre',
    left: 70,
    top: 70,
    bar1_value: 59,
    bar1_max: 59,
  });
  // Save the encounter while on page2, then go back to page1.
  api.edit(api.objects.get('gm1'), { _lastpage: 'page2' });
  api.command('!ced encounter save docks');
  api.edit(api.objects.get('gm1'), { _lastpage: 'page1' });

  api.command('!ced encounter load docks');
  assert.match(text(api), /Clear blood \(5\)/);
  assert.ok(buttons(api).includes('!ced blood clear page page2'));

  api.command('!ced config clear-blood always');
  api.command('!ced encounter load docks');
  assert.deepEqual(fake.calls, [{ pageId: 'page2' }]);
  assert.match(text(api), /Blood removed 5/);
  assert.equal(fake.blood.page1, 1);
});

test('the setting: shown with Blood and Honor, checked, and set from One-Click', () => {
  let api = start(fakeBlood({}));
  api.command('!ced config');
  assert.match(text(api), /Clear blood Ask/);
  assert.ok(buttons(api).includes('!ced config clear-blood always'));

  api.command('!ced config clear-blood sometimes');
  assert.match(text(api), /Invalid clear blood setting/);
  assert.equal(api.cedState().config.clearBlood, 'ask');

  api = start(fakeBlood({}), {
    globalconfig: { combatencounterdirector: { clearBlood: 'off' } },
  });
  assert.equal(api.cedState().config.clearBlood, 'off');

  // A stored value that is not valid falls back to ask.
  api = start(fakeBlood({}), {
    state: { CombatEncounterDirector: { config: { hpBar: 'bar1', clearBlood: 'x' } } },
  });
  assert.equal(api.cedState().config.clearBlood, 'ask');
});

test('a bad blood command is refused, and a page that does not exist falls back to the GM page', () => {
  const fake = fakeBlood({ page1: 3 });
  const api = start(fake);
  api.command('!ced blood wipe');
  assert.match(text(api), /Unknown blood action/);
  api.command('!ced blood clear page nosuchpage');
  assert.deepEqual(fake.calls, [{ pageId: 'page1' }]);
});

test('the Command Deck shows the blood controls only with Blood and Honor', () => {
  const deck = (api) =>
    [...api.objects.values()]
      .filter((o) => o.attrs._type === 'handout')
      .map((h) => String(h.attrs.notes || ''))
      .join('\n');
  assert.doesNotMatch(deck(start(null)), /clear-blood|blood clear/);
  const withBlood = deck(start(fakeBlood({})));
  assert.match(withBlood, /config clear-blood always/);
  assert.match(withBlood, /blood clear page/);
});

test('every language has the new text', async () => {
  const fs = await import('node:fs');
  const dir = new URL('../src/locales/locale/', import.meta.url);
  for (const file of fs.readdirSync(dir)) {
    const mod = await import(new URL(file, dir));
    const tr = mod.default;
    for (const [section, key] of [
      ['titles', 'bloodCleared'],
      ['errors', 'unknownBloodAction'],
      ['errors', 'bloodActionHint'],
      ['errors', 'bloodNotInstalled'],
      ['errors', 'invalidClearBlood'],
      ['errors', 'invalidClearBloodHint'],
      ['labels', 'bloodRemoved'],
      ['labels', 'clearBlood'],
      ['ui', 'clearBloodCount'],
      ['ui', 'clearBlood_ask'],
      ['ui', 'clearBlood_always'],
      ['ui', 'clearBlood_off'],
      ['ui', 'clearBloodDesc'],
    ]) {
      assert.ok(tr[section][key], `${file}: ${section}.${key}`);
    }
    assert.match(tr.ui.clearBloodCount, /\{count\}/, file);
    assert.match(tr.errors.unknownBloodAction, /\{action\}/, file);
    assert.match(tr.errors.invalidClearBlood, /\{value\}/, file);
    assert.match(tr.errors.invalidClearBloodHint, /\{options\}/, file);
    assert.match(tr.errors.configKeyHint, /clear-blood/, file);
  }
});
