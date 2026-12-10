// What happens when a command cannot be carried out, when things are deleted
// or changed behind the Mod's back, and when the saved state is damaged.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox, settle } from './roll20-stub.mjs';

/**
 * A game with a 2024 PC for each player, a 2014 PC and an NPC.
 *
 * @param {object} [options] createSandbox options; `more(api, chars)` adds to the game.
 * @returns {Promise<object>} Sandbox, characters and Kildrak's token.
 */
async function game({ more, ...options } = {}) {
  let c;
  const api = createSandbox({
    ...options,
    setup(a) {
      c = {
        kildrak: a.beacon('Kildrak', { controlledby: 'p1' }),
        sera: a.beacon('Seraphina', { controlledby: 'p2' }),
        old: a.legacy('Oldtimer', { controlledby: 'p1', inspired: null }),
        goblin: a.beacon('Goblin'),
      };
      c.kTok = a.token(c.kildrak);
      more?.(a, c);
    },
  });
  await api.ready();
  return { api, ...c };
}

/**
 * Gives a character Heroic Inspiration twice, so it is offered to someone else.
 *
 * @param {object} api Sandbox.
 * @param {object} character Character.
 * @returns {Promise<string>} Offer ID.
 */
async function offer(api, character) {
  await api.command(`!inspiration give --ids ${character.id}`);
  await api.command(`!inspiration give --ids ${character.id}`);
  return api.allChat().match(/!inspiration pass (\w+) /)[1];
}

// ---------------------------------------------------------------------------
// Sheets that refuse a change
// ---------------------------------------------------------------------------

test('a sheet that refuses Remove or Spend keeps its inspiration and its marker', async () => {
  const { api, kildrak, kTok } = await game();
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  api.failWrites.add(kildrak.id);
  for (const command of ['remove', 'spend']) {
    await api.command(`!inspiration ${command} --ids ${kildrak.id}`);
    assert.match(api.lastChat(), /Could not change the sheet of Kildrak/);
    assert.match(api.lastChat(), /sheet refused/);
    assert.equal(api.inspired(kildrak), true);
    assert.equal(kTok.get('statusmarkers'), 'black-flag');
  }
  // It still counts as inspired, so the next Spend works.
  api.failWrites.clear();
  await api.command(`!inspiration spend --ids ${kildrak.id}`);
  assert.equal(api.inspired(kildrak), false);
});

test('a sheet that refuses an Undo reports an error', async () => {
  const { api, kildrak } = await game();
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  await api.command(`!inspiration spend --ids ${kildrak.id}`);
  const id = api.allChat().match(/!inspiration undo (\w+)/)[1];
  api.failWrites.add(kildrak.id);
  await api.command(`!inspiration undo ${id}`);
  assert.match(api.lastChat(), /Could not change the sheet of Kildrak/);
  assert.equal(api.inspired(kildrak), false);
  // The same Undo button works once the sheet accepts changes again.
  api.failWrites.clear();
  await api.command(`!inspiration undo ${id}`);
  assert.equal(api.inspired(kildrak), true);
  await api.command(`!inspiration undo ${id}`);
  assert.match(api.lastChat(), /already been undone/);
});

test('an Undo clicked while the character is being changed can be used again', async () => {
  const { api, kildrak } = await game();
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  await api.command(`!inspiration spend --ids ${kildrak.id}`);
  const id = api.allChat().match(/!inspiration undo (\w+)/)[1];
  // Remove waits for a slow sheet, so it is still running when Undo is clicked.
  const { getSheetItem } = api.sandbox;
  let answer;
  const slow = new Promise((resolve) => {
    answer = resolve;
  });
  api.sandbox.getSheetItem = async (...args) => {
    await slow;
    return getSheetItem(...args);
  };
  await api.command(`!inspiration remove --ids ${kildrak.id}`);
  await api.command(`!inspiration undo ${id}`);
  answer();
  await settle();
  assert.equal(api.inspired(kildrak), false);
  await api.command(`!inspiration undo ${id}`);
  assert.equal(api.inspired(kildrak), true);
});

test('Undo does nothing for someone who has it again, nor for a deleted character', async () => {
  const { api, kildrak, sera } = await game();
  for (const c of [kildrak, sera]) {
    await api.command(`!inspiration give --ids ${c.id}`);
    await api.command(`!inspiration spend --ids ${c.id}`);
  }
  const ids = [...api.allChat().matchAll(/!inspiration undo (\w+)/g)].map((m) => m[1]);
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  await api.command(`!inspiration undo ${ids[0]}`);
  assert.match(api.lastChat(), /Kildrak already has it again/);
  sera.remove();
  await api.command(`!inspiration undo ${ids[1]}`);
  assert.match(api.lastChat(), /already been undone, or is too old/);
});

test('Undo of points says so when the pool has been deleted since', async () => {
  const { api, kildrak } = await game();
  await api.command('!inspiration pool add Luck');
  await api.command(`!inspiration give 2 --ids ${kildrak.id} --pool luck`);
  await api.command(`!inspiration spend 1 --ids ${kildrak.id} --pool luck`);
  const id = api.allChat().match(/!inspiration undo (\w+)/)[1];
  await api.command('!inspiration pool delete luck');
  await api.command(`!inspiration undo ${id}`);
  assert.match(api.lastChat(), /already been undone, or is too old/);
});

test('a sheet whose inspiration cannot be read falls back to the stored value', async () => {
  const { api, kildrak } = await game({
    more(a, c) {
      a.sandbox.getSheetItem = async () => {
        throw new Error('sheet asleep');
      };
      const store = a.attribute(c.kildrak, 'store');
      store.attrs.current = JSON.stringify({ inspiration: { isInspired: 1 } });
      a.attribute(c.sera, 'store').attrs.current = '{broken';
    },
  });
  assert.ok(api.logs.some((l) => l.includes('getSheetItem failed') && l.includes('sheet asleep')));
  assert.equal(api.itState().known[kildrak.id], true);
});

// ---------------------------------------------------------------------------
// Commands that cannot be carried out
// ---------------------------------------------------------------------------

test('commands with no one to act on, and unknown ones, are explained', async () => {
  const { api, kildrak, goblin } = await game();
  await api.command('!inspiration give');
  assert.match(api.lastChat(), /Select a token first/);
  await api.command('!inspiration party add');
  assert.match(api.lastChat(), /Select a token first/);
  for (const command of ['remove', 'spend']) {
    await api.command(`!inspiration ${command} --ids ${kildrak.id}`);
    assert.match(api.lastChat(), /Kildrak does not have Heroic Inspiration/);
  }
  await api.command('!inspiration dance');
  assert.match(api.lastChat(), /Unknown command: dance/);
  // Nobody controls the goblin, so the GM is asked who gets its second one.
  await offer(api, goblin);
  assert.match(api.allChat(), /\/w "The GM".*Goblin already has Heroic Inspiration/s);
});

test('an offer that is gone, or a wrong choice, is refused', async () => {
  const { api, kildrak, sera, goblin } = await game();
  await api.command(`!inspiration pass nothing ${sera.id}`);
  assert.match(api.lastChat(), /already been made, or it has expired/);
  const id = await offer(api, kildrak);
  for (const target of [kildrak.id, goblin.id, '-nobody']) {
    await api.command(`!inspiration pass ${id} ${target}`, [], 'p1');
    assert.match(api.lastChat(), /Choose a party member other than the one who has it/);
  }
  // A wrong choice leaves the offer open.
  await api.command(`!inspiration pass ${id} ${sera.id}`, [], 'p1');
  assert.equal(api.inspired(sera), true);
});

test('passing it to someone whose sheet refuses the change reports an error', async () => {
  const { api, kildrak, sera } = await game();
  const id = await offer(api, kildrak);
  api.failWrites.add(sera.id);
  await api.command(`!inspiration pass ${id} ${sera.id}`, [], 'p1');
  assert.match(api.lastChat(), /Could not change the sheet of Seraphina/);
  assert.equal(api.inspired(sera), false);
  // The same choice works once the sheet accepts changes again, and only once.
  api.failWrites.clear();
  await api.command(`!inspiration pass ${id} ${sera.id}`, [], 'p1');
  assert.equal(api.inspired(sera), true);
  await api.command(`!inspiration pass ${id} none`, [], 'p1');
  assert.match(api.lastChat(), /already been made/);
});

test('when every other party member has it, the offer says nobody is left', async () => {
  const { api, kildrak, sera, old } = await game();
  await api.command(`!inspiration give --ids ${sera.id},${old.id}`);
  const before = api.chat.length;
  await offer(api, kildrak);
  assert.match(api.chatSince(before), /Every other party member already has it/);
});

test('pool commands with a wrong name or setting are explained', async () => {
  const { api, kildrak } = await game();
  const say = async (command, pattern, player) => {
    await api.command(`!inspiration ${command}`, [], player);
    assert.match(api.lastChat(), pattern, command);
  };
  await say('pool add inspiration', /already a pool called "inspiration"/);
  await say('pool add !!!', /A pool cannot be called "!!!"/);
  await say('pool delete Luck', /no pool called "Luck".*Pools: Inspiration/s);
  await say('pool set Luck max 3', /no pool called "Luck"/);
  await say('pool set inspiration marker nonesuch', /no token marker called "nonesuch"/);
  await say('pool set inspiration cost 0', /Cannot set cost to "0"/);
  await say('pool set inspiration colour red', /Cannot set colour to "red"/);
  await say(`give --ids ${kildrak.id} --pool luck`, /no pool called "luck"/);
  await say('party --pool luck', /no pool called "luck"/, 'p1');
  await say(`spend --ids ${kildrak.id} --pool luck`, /no pool called "luck"/, 'p1');
  await say(`boost 2 --ids ${kildrak.id}`, /Boost spends points from a pool/, 'p1');
});

test('there is a most number of pools', async () => {
  const { api } = await game();
  for (let i = 0; i < 40 && !/no room for another pool/.test(api.lastChat()); i += 1) {
    await api.command(`!inspiration pool add Pool ${i}`);
  }
  assert.match(api.lastChat(), /no room for another pool/);
  const names = api.itState().pools.map((p) => p.name);
  assert.equal(names[0], 'Inspiration');
  assert.equal(new Set(names).size, names.length);
});

test('taking points from a character with none says so', async () => {
  const { api, kildrak } = await game();
  await api.command('!inspiration set tracking pool');
  for (const command of ['remove 2', 'spend 1', 'boost 1']) {
    await api.command(`!inspiration ${command} --ids ${kildrak.id}`);
    assert.match(api.lastChat(), /Kildrak has no Inspiration/, command);
  }
});

// ---------------------------------------------------------------------------
// Cards and handouts
// ---------------------------------------------------------------------------

test('the party card opened on another pool has buttons to the rest', async () => {
  const { api, kildrak } = await game();
  await api.command('!inspiration pool add Luck');
  await api.command('!inspiration pool add Fate');
  await api.command(`!inspiration give 2 --ids ${kildrak.id} --pool luck --party`);
  const text = api.lastChat();
  assert.match(text, /!inspiration party --pool fate/);
  assert.match(
    text,
    /href="!inspiration party --pool luck"[^>]*>Refresh</,
    'itself only as Refresh'
  );
  assert.match(text, /href="!inspiration party"/, 'and back to the sheet box');
});

test('players get the shared overview from !inspiration, and the player help', async () => {
  const { api, kildrak } = await game();
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  await api.command('!inspiration', [], 'p1');
  assert.doesNotMatch(api.lastChat(), /Seraphina/);
  await api.command('!inspiration set playerOverview on');
  await api.command('!inspiration', [], 'p1');
  const text = api.lastChat();
  assert.match(text, /^\/w "Player One"/);
  assert.match(text, /Seraphina/);
  assert.match(text, new RegExp(`!inspiration spend --ids ${kildrak.id} --party`));
  assert.doesNotMatch(text, /!inspiration give/);
  await api.command('!inspiration help', [], 'p2');
  assert.match(api.lastChat(), /^\/w "Player Two"/);
});

test('Sync reads every sheet again, and Journal rebuilds the handouts without doubles', async () => {
  const { api, kildrak, kTok } = await game();
  api.attribute(kildrak, 'store').attrs.current.inspiration.isInspired = 1;
  await api.command('!inspiration sync');
  assert.match(api.lastChat(), /Sheets read: \d+\. With inspiration: 1\./);
  assert.equal(kTok.get('statusmarkers'), 'black-flag');
  api.add('handout', { name: 'InspirationTracker - Help' });
  await api.command('!inspiration journal');
  assert.match(api.lastChat(), /handouts rebuilt/);
  const help = api.sandbox.findObjs({ _type: 'handout', name: 'InspirationTracker - Help' });
  assert.equal(help.length, 1);
});

test('the macro another Mod asks for belongs to the GM, and is put right, not doubled', async () => {
  const { api } = await game();
  await api.command('!inspiration macro', [], 'API');
  const macros = () => api.sandbox.findObjs({ _type: 'macro', name: 'Inspiration' });
  assert.equal(macros().length, 1);
  assert.equal(macros()[0].get('playerid'), 'gm1');
  macros()[0].set({ action: 'changed', istokenaction: false });
  await api.command('!inspiration macro');
  assert.equal(macros().length, 1);
  assert.equal(macros()[0].get('action'), '!inspiration spend');
  assert.equal(macros()[0].get('istokenaction'), true);
});

test('Reset puts the settings back, moves the markers and keeps the language', async () => {
  const { api, kildrak, kTok } = await game();
  await api.command('!inspiration set marker trophy');
  await api.command('!inspiration set language de');
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  assert.equal(kTok.get('statusmarkers'), 'trophy');
  await api.command('!inspiration reset');
  assert.equal(kTok.get('statusmarkers'), 'black-flag');
  assert.equal(api.itState().config.language, 'de');
});

test('a language code typed in another case is understood', async () => {
  const { api } = await game();
  await api.command('!inspiration set language PT-br');
  assert.equal(api.itState().config.language, 'pt-BR');
  await api.command('!inspiration set language klingon');
  assert.equal(api.itState().config.language, 'pt-BR');
});

// ---------------------------------------------------------------------------
// Changes made outside the Mod's commands
// ---------------------------------------------------------------------------

test('a deleted character is forgotten, with its offers, points and party choice', async () => {
  const { api, kildrak, goblin } = await game();
  await api.command('!inspiration pool add Luck');
  await api.command(`!inspiration give 2 --ids ${kildrak.id} --pool luck`);
  await api.command(`!inspiration party add --ids ${goblin.id}`);
  await offer(api, kildrak);
  assert.equal(Object.keys(api.itState().offers).length, 1);
  kildrak.remove();
  goblin.remove();
  const s = api.itState();
  assert.equal(kildrak.id in s.known, false);
  assert.equal(kildrak.id in s.points.luck, false);
  assert.equal(Object.keys(s.offers).length, 0);
  assert.equal(s.party.include.length, 0);
});

test('a token linked to another character shows that character has inspiration', async () => {
  const { api, kildrak, sera } = await game();
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  const token = api.token(sera);
  const prev = { ...token.attrs };
  token.set('represents', kildrak.id);
  await api.fire('change:graphic', token, prev);
  assert.equal(token.get('statusmarkers'), 'black-flag');
  // A token with no character is left alone.
  const barrel = api.token(null);
  await api.editMarkers(barrel, 'black-flag');
  assert.equal(barrel.get('statusmarkers'), 'black-flag');
});

test('a marker added by hand to a character whose sheet already has it is kept', async () => {
  const { api, kildrak, kTok } = await game();
  // The sheet gains it without raising an event, then the marker is added.
  api.attribute(kildrak, 'store').attrs.current.inspiration.isInspired = 1;
  await api.editMarkers(kTok, 'black-flag');
  assert.equal(kTok.get('statusmarkers'), 'black-flag');
  assert.equal(api.inspired(kildrak), true);
});

test('while a pool is tracked, the sheet box is only recorded', async () => {
  const { api, kildrak, kTok } = await game();
  await api.command('!inspiration set tracking pool');
  const before = api.chat.length;
  await api.tickSheet(kildrak, true);
  assert.equal(api.chat.length, before);
  assert.equal(kTok.get('statusmarkers'), '');
  await api.command('!inspiration set tracking flag');
  assert.equal(kTok.get('statusmarkers'), 'black-flag');
});

test('effects are not played on GM-layer tokens', async () => {
  const { api, kildrak, kTok } = await game();
  kTok.set('layer', 'gmlayer');
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  assert.equal(api.fx.length, 0);
});

test("other Mods' observers and TokenMod are told of changes, and errors are logged", async () => {
  let observer;
  const { api, kildrak, kTok } = await game({
    more(a) {
      a.sandbox.TokenMod = {
        ObserveTokenChange(fn) {
          observer = fn;
        },
      };
    },
  });
  const seen = [];
  api.sandbox.InspirationTracker.ObserveTokenChange(() => {
    throw new Error('observer broke');
  });
  api.sandbox.InspirationTracker.ObserveTokenChange((token, prev) =>
    seen.push([prev.statusmarkers, token.get('statusmarkers')])
  );
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  assert.deepEqual(seen, [['', 'black-flag']]);
  assert.ok(api.logs.some((l) => l.includes('observer failed: observer broke')));

  // TokenMod takes the marker off, which raises no event of Roll20's own.
  kTok.set('statusmarkers', '');
  observer(kTok, { statusmarkers: 'black-flag' });
  await api.fire('nothing');
  assert.equal(api.inspired(kildrak), false);

  api.sandbox.sendChat = () => {
    throw new Error('chat broke');
  };
  await api.command('!inspiration');
  assert.ok(api.logs.some((l) => l.includes('ERROR in') && l.includes('chat broke')));
});

test('nothing is done before the sandbox is ready', async () => {
  let kildrak;
  const api = createSandbox({
    setup(a) {
      kildrak = a.beacon('Kildrak', { controlledby: 'p1' });
    },
  });
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  assert.equal(api.chat.length, 0);
  assert.equal(api.inspired(kildrak), false);
});

// ---------------------------------------------------------------------------
// Saved state
// ---------------------------------------------------------------------------

test('damaged saved state is repaired, keeping what is sound', async () => {
  const { api } = await game({
    state: {
      InspirationTracker: {
        config: { marker: 'trophy', fx: 'maybe', tracking: 7, language: 'fr' },
        known: 'nonsense',
        undo: {},
        party: { include: 'all', exclude: null },
        offers: { old: { charId: 'x', at: 0 }, bad: 'bad' },
        pools: [
          'nonsense',
          { id: 'luck', name: 'Luck', cost: 'free', max: 5 },
          { id: 'luck', name: 'Luck again' },
          { name: '' },
        ],
      },
    },
  });
  const s = JSON.parse(JSON.stringify(api.itState()));
  assert.equal(s.config.marker, 'trophy');
  assert.equal(s.config.language, 'fr');
  assert.equal(s.config.tracking, 'flag');
  assert.equal(typeof s.config.fx, 'boolean');
  assert.equal(typeof s.known, 'object');
  assert.deepEqual(s.undo, []);
  assert.deepEqual(s.party, { include: [], exclude: [] });
  assert.deepEqual(s.offers, {});
  assert.deepEqual(
    s.pools.map((p) => [p.id, p.cost, p.max]),
    [['luck', 1, 5]]
  );
});

test('state wiped while the Mod runs is started afresh', async () => {
  const { api, kildrak } = await game();
  delete api.sandbox.state.InspirationTracker;
  await api.command(`!inspiration give --ids ${kildrak.id}`);
  assert.equal(api.inspired(kildrak), true);
  assert.equal(api.itState().pools.length, 1);
});
