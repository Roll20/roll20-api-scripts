// Tests of what happens at the edges: things that fail while DeathTracker is
// running, values it cannot use, and the house chat helpers on their own.

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';

import { buildItemTitle, buildLine, buildLocaleFlag, buildRow, whisperEach } from '../src/chat.js';
import { keepCodeLtr, t, tRaw } from '../src/i18n.js';
import { decideStatus } from '../src/status.js';
import { addCharacter, addNpc, addPc, addToken, start, tickSaves } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const status = (api, token) => api.sandbox.DeathTracker.getStatus(token);

/**
 * Changes a sheet's death saves without an event, as Roll20 sometimes does.
 *
 * @param {object} store Store attribute.
 * @param {number} successes Successes.
 * @param {number} failures Failures.
 * @returns {void}
 */
function tickSilently(store, successes, failures) {
  const value = structuredClone(store.attrs.current);
  value.hitpoints.deathSaves = { successes, failures, open: true };
  store.attrs.current = value;
}

test('a change to another attribute does not judge the dying again', () => {
  const api = start();
  const { token, character, store } = addPc(api);
  const gold = api.add('attribute', { _characterid: character.id, name: 'gold', current: '5' });
  api.setHp(token, 0);
  tickSilently(store, 0, 3);
  api.editAttr(gold, '6');
  assert.equal(status(api, token), 'dying');
  api.advance(3000);
  assert.equal(status(api, token), 'dead');
});

test('death saves made while they are turned off are not counted', () => {
  const api = start();
  const { token, store } = addPc(api);
  api.command('!deathtracker set deathSaves off');
  api.setHp(token, 0);
  tickSilently(store, 0, 3);
  api.editAttr(store, store.attrs.current);
  api.advance(6000);
  assert.equal(status(api, token), 'dying');
});

test('a death save check that fails is logged, and the next one still runs', () => {
  const api = start();
  const { token, store } = addPc(api);
  api.setHp(token, 0);
  tickSilently(store, 0, 3);
  const { getObj, findObjs } = api.sandbox;
  const broken = () => {
    throw new Error('busy');
  };
  Object.assign(api.sandbox, { getObj: broken, findObjs: broken });
  api.advance(3000);
  assert.ok(api.logs.some((l) => l.includes('death save check failed: busy')));
  assert.equal(status(api, token), 'dying');
  Object.assign(api.sandbox, { getObj, findObjs });
  api.advance(3000);
  assert.equal(status(api, token), 'dead');
});

test('a PC made stable by hand stays stable, until a death save is failed', () => {
  const api = start();
  const { token, store } = addPc(api);
  api.setHp(token, 0);
  api.command('!deathtracker stable', [token]);
  api.advance(6000);
  assert.equal(status(api, token), 'stable');
  assert.deepEqual(api.markers(token).length, 1);
  tickSilently(store, 0, 1);
  api.advance(3000);
  assert.equal(status(api, token), 'dying');
});

describe('a PC made stable after failing death saves', () => {
  /**
   * Drops a PC to 0, has it fail saves, and stabilises it.
   *
   * @param {number} failures Failed saves.
   * @param {object} [options] start() options.
   * @returns {object} Sandbox, token, store and the PC's status reader.
   */
  const stabilised = (failures, options) => {
    const api = start(options);
    const { token, store } = addPc(api);
    api.setHp(token, 0);
    tickSaves(api, store, 1, failures);
    assert.equal(status(api, token), 'dying');
    api.command('!deathtracker stable', [token]);
    assert.equal(status(api, token), 'stable');
    return { api, token, store, now: () => status(api, token) };
  };

  test('stays stable through polls, checks and sheet changes', () => {
    for (const failures of [1, 2]) {
      const { api, token, store, now } = stabilised(failures);
      api.chat.length = 0;
      api.advance(30_000);
      assert.equal(now(), 'stable', `${failures} failures, polled`);
      api.command('!deathtracker check', [token]);
      tickSaves(api, store, 1, failures);
      assert.equal(now(), 'stable');
      assert.deepEqual(api.markers(token), ['green']);
      assert.doesNotMatch(api.allChat(), /is down and dying/);
    }
  });

  test('is dying again after a new failure, and can be stabilised again', () => {
    const { api, token, store, now } = stabilised(1);
    tickSaves(api, store, 1, 2);
    assert.equal(now(), 'dying');
    assert.deepEqual(api.markers(token), ['sleepy']);
    api.command('!deathtracker stable', [token]);
    api.advance(6000);
    assert.equal(now(), 'stable');
    tickSaves(api, store, 1, 3);
    assert.equal(now(), 'dead');
  });

  test('can be stabilised again before the failure has been noticed', () => {
    const { api, token, store, now } = stabilised(1);
    tickSilently(store, 1, 2);
    api.command('!deathtracker stable', [token]);
    api.advance(6000);
    assert.equal(now(), 'stable');
  });

  test('a failure counts after the boxes on the sheet are cleared', () => {
    const { api, store, now } = stabilised(2);
    tickSaves(api, store, 0, 0);
    assert.equal(now(), 'stable');
    tickSaves(api, store, 0, 1);
    assert.equal(now(), 'dying');
  });

  test('damage at 0 is not a failed save', () => {
    const { api, token, store, now } = stabilised(1);
    api.setHp(token, -4);
    api.advance(6000);
    assert.equal(now(), 'stable');
    tickSaves(api, store, 1, 2);
    assert.equal(now(), 'dying');
  });

  test('healing ends it, and the next drop starts afresh', () => {
    const { api, token, store, now } = stabilised(2);
    api.setHp(token, 8);
    assert.equal(now(), 'healthy');
    assert.deepEqual(api.markers(token), []);
    api.setHp(token, 0);
    assert.equal(now(), 'dying');
    tickSaves(api, store, 0, 1);
    api.advance(6000);
    assert.equal(now(), 'dying');
  });

  test('is still stable after the sandbox restarts', () => {
    const { api, token, store } = stabilised(2);
    const state = structuredClone(JSON.parse(JSON.stringify(api.sandbox.state)));
    const again = start({ state });
    for (const obj of api.objects.values()) {
      again.objects.set(obj.id, obj);
    }
    again.advance(6000);
    assert.equal(status(again, token), 'stable');
    tickSaves(again, store, 1, 3);
    assert.equal(status(again, token), 'dead');
  });

  test('with the death save macro, for a sheet that cannot be read', () => {
    const api = start();
    const token = addToken(api, { controlledby: 'p1' });
    api.setHp(token, 0);
    const sync = (s, f) =>
      api.command(`!deathtracker dsync ${token.id} s=${s} f=${f}`, [token], 'p1');
    sync('0,0,0', '1,0,0');
    api.command('!deathtracker stable', [token]);
    sync('1,0,0', '1,0,0');
    assert.equal(status(api, token), 'stable');
    sync('1,0,0', '1,1,0');
    assert.equal(status(api, token), 'dying');
  });

  test('handing death saves to HealthColors and back leaves it stable', () => {
    const HealthColors = { ownersChanged: () => {} };
    const { api, token, store, now } = stabilised(1, { globals: { HealthColors } });
    const heard = [];
    api.sandbox.DeathTracker.onStatusChange((e) => heard.push(e.status));
    api.command('!deathtracker set deathSavesBy HealthColors');
    api.advance(6000);
    assert.equal(now(), 'stable');
    assert.deepEqual(api.markers(token), [], 'the marker is for HealthColors to set');
    api.command('!deathtracker set deathSavesBy DeathTracker');
    api.advance(6000);
    assert.equal(now(), 'stable');
    assert.deepEqual(api.markers(token), ['green']);
    assert.deepEqual(heard, [], 'other Mods hear of no change');
    // A failure made while HealthColors had them counts once they are back
    api.command('!deathtracker set deathSavesBy HealthColors');
    tickSaves(api, store, 1, 2);
    api.command('!deathtracker set deathSavesBy DeathTracker');
    assert.equal(now(), 'dying');
  });

  test('turning death saves off and on leaves it stable', () => {
    const { api, now } = stabilised(1);
    api.command('!deathtracker set deathSaves off');
    api.command('!deathtracker check all');
    assert.equal(now(), 'stable');
    api.command('!deathtracker set deathSaves on');
    api.advance(6000);
    assert.equal(now(), 'stable');
  });
});

test('a token that cannot be judged is logged, and other Mods still hear of the change', () => {
  const api = start();
  const heard = [];
  api.sandbox.DeathTracker.ObserveTokenChange((token) => heard.push(token.get('name')));
  const goblin = addNpc(api);
  goblin.set = () => {
    throw new Error('locked');
  };
  api.setHp(goblin, 0);
  assert.ok(api.logs.some((l) => l.includes(`could not judge ${goblin.id}`)));
  assert.deepEqual(heard, ['Goblin 1']);
});

test('a token changed in some other way is not a change of hit points', () => {
  const api = start();
  const heard = [];
  api.sandbox.DeathTracker.ObserveTokenChange((token) => heard.push(token.get('name')));
  const goblin = addNpc(api, { hp: 0 });
  api.edit(goblin, { left: 500 });
  assert.equal(status(api, goblin), null);
  assert.deepEqual(heard, []);
});

test('a listener that fails is logged, and the next one is still told', () => {
  const api = start();
  const heard = [];
  api.sandbox.DeathTracker.onStatusChange(() => {
    throw new Error('not now');
  });
  api.sandbox.DeathTracker.onStatusChange((e) => heard.push(e.status));
  api.setHp(addNpc(api), 0);
  assert.ok(api.logs.some((l) => l.includes('a status listener failed: not now')));
  assert.deepEqual(heard, ['dead']);
});

test('a PC that is only bloodied is not announced', () => {
  const api = start();
  const { token } = addPc(api);
  api.setHp(token, 3);
  assert.equal(status(api, token), 'bloodied');
  assert.equal(api.chat.length, 0);
});

test('a token with no position is marked, with no effect drawn', () => {
  const api = start();
  const goblin = addNpc(api);
  Object.assign(goblin.attrs, { left: '', top: '' });
  api.setHp(goblin, 0);
  assert.deepEqual(api.markers(goblin), ['dead']);
  assert.deepEqual(api.spawns, []);
});

test('a command typed as ordinary chat does nothing', () => {
  const api = createSandbox();
  const { on } = api.sandbox;
  let hear;
  api.sandbox.on = (event, fn) => {
    if (event === 'chat:message') {
      hear = fn;
    }
    on(event, fn);
  };
  api.ready();
  api.chat.length = 0;
  hear({ type: 'general', content: '!deathtracker help', playerid: 'gm1' });
  assert.equal(api.chat.length, 0);
  hear({ type: 'api', content: '!deathtracker help', playerid: 'gm1' });
  assert.equal(api.chat.length, 1);
});

test('the GM is warned once when an older HealthColors tracks death saves too', () => {
  const state = { HealthColors: { deathSavesOn: true } };
  const warnings = () => {
    const api = createSandbox({ state, globals: { HealthColors: { version: '2.4' } } });
    api.ready();
    return api.chat.filter((c) => c.text.includes('!aura deathsaves off')).map((c) => c.text);
  };
  const first = warnings();
  assert.equal(first.length, 1);
  assert.match(first[0], /^\/w gm /);
  assert.deepEqual(warnings(), []);
});

test('extra copies of a handout are removed, and one that cannot be made does no harm', () => {
  const api = start();
  const [help] = api.ofType('handout').filter((h) => h.get('name') === 'DeathTracker - Help');
  const copy = api.add('handout', { name: 'DeathTracker - Help', notes: 'old' });
  api.command('!deathtracker journal rebuild');
  assert.equal(api.objects.has(copy.id), false);
  assert.equal(api.objects.has(help.id), true);

  api.ofType('handout').forEach((h) => h.remove());
  api.sandbox.createObj = () => undefined;
  api.command('!deathtracker journal rebuild');
  assert.deepEqual(api.ofType('handout'), []);
  assert.deepEqual(
    api.logs.filter((l) => l.includes('failed')),
    []
  );
});

test('a marker can be turned off, and the settings card says so', () => {
  const api = start();
  const goblin = addNpc(api);
  api.command('!deathtracker set deadMarker none');
  assert.equal(api.dtState().settings.deadMarker, '');
  api.setHp(goblin, 0);
  assert.equal(status(api, goblin), 'dead');
  assert.deepEqual(api.markers(goblin), []);
  api.command('!deathtracker settings');
  assert.match(api.lastChat(), />None<\/a>/);
});

test('a setting with a value that is neither on nor off is refused', () => {
  const api = start();
  const before = { ...api.dtState().settings };
  api.command('!deathtracker set hurtFx maybe');
  assert.match(api.lastChat(), /maybe/);
  assert.deepEqual({ ...api.dtState().settings }, before);
});

test('a status says when the dead token was moved', () => {
  const api = start();
  const goblin = addNpc(api);
  api.command('!deathtracker set deathLayer gmlayer');
  api.setHp(goblin, 0);
  assert.equal(goblin.get('layer'), 'gmlayer');
  api.command('!deathtracker status', [goblin]);
  assert.match(api.lastChat(), /Moved when it died/);
});

test('a death save box counts when its value is true rather than text', () => {
  const api = start();
  const fields = { box1: true, box2: true, box3: true };
  const { character } = addCharacter(api, { name: 'Ada', controlledby: 'p1', attrs: fields });
  const token = addToken(api, { name: 'Ada', represents: character.id });
  api.command('!deathtracker set resetSheetSaves off');
  api.command('!deathtracker set failureFields box1,box2,box3');
  api.command('!deathtracker check', [token]);
  api.setHp(token, 0);
  // The boxes were ticked before the drop, so they do not count yet.
  assert.equal(status(api, token), 'dying');
  for (const box of api.ofType('attribute')) {
    api.editAttr(box, false);
  }
  for (const box of api.ofType('attribute')) {
    api.editAttr(box, true);
  }
  assert.equal(status(api, token), 'dead');
});

test('no One-Click options and no sandbox version are no trouble', () => {
  const api = start({ globalconfig: null });
  api.sandbox.Campaign = () => {
    throw new Error('not ready');
  };
  api.command('!deathtracker');
  assert.match(api.lastChat(), /unknown/);
});

test('hit points that cannot be read have no status', () => {
  assert.equal(decideStatus({ hp: null }), null);
  assert.equal(decideStatus({}), null);
});

test('a text that does not exist comes back as its key', () => {
  assert.equal(t('buttons.nowhere', 'fr'), 'buttons.nowhere');
  assert.equal(t('buttons.menu.deeper', 'fr'), 'buttons.menu.deeper');
  assert.equal(tRaw('no.such.thing', 'fr'), undefined);
  assert.equal(t('buttons', 'en-US'), 'buttons', 'a group of texts is not a text');
});

test('code in Hebrew text is turned as one piece', () => {
  const html = keepCodeLtr('x <code>!dt check [all]</code> y', 'he');
  assert.match(html, /^x <code style="direction:ltr;[^"]*">!dt check \[all\]<\/code> y$/);
  assert.equal(keepCodeLtr('<code>!dt</code>', 'fr'), '<code>!dt</code>');
});

describe('the house chat helpers', () => {
  let sent;

  /**
   * Sets the game's language.
   *
   * @param {string} language Locale code.
   * @returns {void}
   */
  const speak = (language) => {
    globalThis.state = { DeathTracker: { schemaVersion: 1, settings: { language } } };
  };

  beforeEach(() => {
    sent = [];
    speak('en-US');
    globalThis.sendChat = (who, text) => sent.push(text);
    globalThis.getObj = (type, id) =>
      id === 'gone' ? undefined : { get: () => `The "${id}" player` };
  });
  afterEach(() => {
    for (const name of ['state', 'sendChat', 'getObj']) {
      delete globalThis[name];
    }
  });

  test('whisperEach tells each player once, and the GM for one who has left', () => {
    whisperEach(['a', 'b', 'a', 'gone'], 'Title', ['<b>1</b>', '<b>2</b>']);
    assert.deepEqual(
      sent.map((text) => text.slice(0, text.indexOf(' <'))),
      ['/w "The a player"', '/w "The b player"', '/w gm']
    );
    assert.match(sent[0], /Title<\/div>.*<b>1<\/b><b>2<\/b>/);
  });

  test('a one-line message takes extra styles, and Hebrew turns it round', () => {
    assert.match(buildLine('<i>Hi</i>', 'font-style:italic'), /;font-style:italic"><i>Hi<\/i></);
    assert.doesNotMatch(buildLine('Hi'), /direction|;"/);
    speak('he');
    assert.match(buildLine('!dt'), /direction:rtl;text-align:right;"><span [^>]*>!dt<\/span>/);
  });

  test('an item title and a row put the value at the far edge from the label', () => {
    assert.match(
      buildItemTitle('A & B', '', ' <i>x</i>'),
      /^<div [^>]*>A &amp; B <i>x<\/i><\/div>$/
    );
    for (const [language, side] of [
      ['en-US', 'right'],
      ['he', 'left'],
    ]) {
      speak(language);
      const value = new RegExp(`<td style="text-align:${side};[^"]*">5</td>`);
      assert.match(buildItemTitle('Pool', '5'), value);
      assert.match(buildRow('Pool', '5'), value);
      assert.match(buildRow('Pool', '5'), /width:50%;font-size/);
      assert.match(buildRow('Pool', '5', true), /white-space:nowrap;vertical-align:middle">5</);
    }
  });

  test('a language with no flag has no picture', () => {
    assert.equal(buildLocaleFlag({ name: 'Klingon' }), '');
    assert.match(buildLocaleFlag({ name: 'France', flag: '🇫🇷' }), /1f1eb-1f1f7\.svg" alt="France"/);
  });
});
