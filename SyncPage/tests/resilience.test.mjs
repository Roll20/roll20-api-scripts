// Tests of what a GM sees, and what is kept, when something is missing or
// goes wrong: pictures that cannot be copied, objects that vanish, damaged
// data from Roll20, a failing sandbox, and bursts of new objects.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createSandbox, LIB_IMG, MARKET_IMG, start, token } from './roll20-stub.mjs';

// Values from the sandbox come from another realm, so compare them as JSON.
const plain = (v) => JSON.parse(JSON.stringify(v));
const deepEq = (a, b, m) => assert.deepEqual(plain(a), b, m);

/**
 * Starts a game with the group Town made from pageA and pageB, and one token
 * on both.
 *
 * @param {object} [settings] Settings to change first.
 * @returns {{api: object, t: object}} Sandbox, and the token on pageA.
 */
function town(settings = {}) {
  let t;
  const api = start({ setup: (a) => (t = token(a, 'pageA', { name: 'Guard' })) });
  for (const [k, v] of Object.entries(settings)) {
    api.command(`!syncpage set ${k} ${v}`);
  }
  api.command('!syncpage group create Town --page pageA');
  api.command('!syncpage group add Town --page pageB');
  api.chat.length = 0;
  return { api, t };
}

const group = (api) => Object.values(api.sp().groups)[0];
const copyOf = (api, t, page = 'pageB') =>
  api.sandbox.getObj('graphic', api.api().getLinked(t)?.[page]);
const names = (api, page) => api.on(page).map((o) => o.get('name'));
// A token a user puts on a page
const place = (api, pageId, attrs) =>
  api.create('graphic', {
    _subtype: 'token',
    _pageid: pageId,
    layer: 'objects',
    left: 300,
    top: 300,
    width: 70,
    height: 70,
    imgsrc: LIB_IMG,
    ...attrs,
  });
// Makes Roll20 refuse to create objects of a type until the result is called
const refuse = (api, type, how = () => undefined) => {
  const real = api.sandbox.createObj;
  api.sandbox.createObj = (kind, attrs) => (kind === type ? how() : real(kind, attrs));
  return () => {
    api.sandbox.createObj = real;
  };
};

describe('new objects', () => {
  it('a burst of more than 50 new objects is copied in full, a batch at a time', () => {
    const { api } = town();
    for (let i = 0; i < 120; i++) {
      place(api, 'pageA', { name: `Rat ${i}`, left: 10 * i });
    }
    api.advance(250);
    assert.equal(api.on('pageB').length, 51, 'the first batch');
    api.advance(100);
    assert.equal(api.on('pageB').length, 121);
    assert.equal(new Set(names(api, 'pageB')).size, 121, 'no object twice');
  });

  it('an object deleted, or a group paused, before the copy is made makes none', () => {
    const { api } = town();
    place(api, 'pageA', { name: 'Brief' }).remove();
    place(api, 'pageA', { name: 'Late' });
    api.command('!syncpage pause Town');
    api.advance(1000);
    deepEq(names(api, 'pageB'), ['Guard']);
  });

  it('an object already copied by a repair is not copied again', () => {
    const { api } = town();
    const bat = place(api, 'pageA', { name: 'Bat' });
    api.command('!syncpage repair Town');
    api.advance(1000);
    deepEq(names(api, 'pageB'), ['Guard', 'Bat']);
    assert.ok(copyOf(api, bat));
  });

  it("Roll20's own pictures are copied as they are", () => {
    const { api } = town();
    const torch = place(api, 'pageA', { name: 'Torch', imgsrc: '/images/light/torch.png' });
    api.advance(1000);
    assert.equal(copyOf(api, torch).get('imgsrc'), '/images/light/torch.png');
  });

  it('a picture the API cannot use is reported once, and no copy is made', () => {
    const { api } = town();
    for (const imgsrc of ['', 'https://example.com/goblin.png', MARKET_IMG]) {
      place(api, 'pageA', { name: 'Odd', imgsrc });
      api.advance(1000);
    }
    deepEq(names(api, 'pageB'), ['Guard']);
    assert.match(api.chatText(), /Odd on Town uses a picture the API cannot copy/);
  });

  it('an error while copying is logged, and the rest carries on', () => {
    const { api } = town();
    const allow = refuse(api, 'graphic', () => {
      throw new Error('no room');
    });
    place(api, 'pageA', { name: 'Unlucky' });
    api.advance(1000);
    allow();
    assert.ok(api.logs.some((l) => /could not create a graphic copy: no room/.test(l)));
    place(api, 'pageA', { name: 'Lucky' });
    api.advance(1000);
    deepEq(names(api, 'pageB'), ['Guard', 'Lucky']);
  });
});

describe('adding a page', () => {
  const join = (settings, pageB, setup) => {
    const api = start({
      setup: (a) => {
        pageB.forEach((attrs) => token(a, 'pageB', attrs));
        setup?.(a);
      },
    });
    for (const [k, v] of Object.entries(settings)) {
      api.command(`!syncpage set ${k} ${v}`);
    }
    api.command('!syncpage group create Town --page pageA');
    api.command('!syncpage group add Town --page pageB');
    return api;
  };

  it('a token moved since the page was duplicated pairs with the nearest of its name', () => {
    let hero;
    const api = join(
      {},
      [
        { _id: 'far', name: 'Hero', represents: 'c1', left: 2000 },
        { _id: 'near', name: 'Hero', represents: 'c1', left: 400 },
      ],
      (a) => (hero = token(a, 'pageA', { name: 'Hero', represents: 'c1', left: 300 }))
    );
    assert.equal(copyOf(api, hero).id, 'near');
    assert.match(api.chatText(), /1 paired, 0 copied, 0 could not be copied, 1 with no match/);
  });

  it('a character token with no partner is copied', () => {
    let hero;
    const api = join({}, [], (a) => (hero = token(a, 'pageA', { name: 'Hero', represents: 'c1' })));
    assert.equal(copyOf(api, hero).get('represents'), 'c1');
  });

  it('objects on an excluded layer, or with a picture the API cannot use, stay put', () => {
    const api = join({ excludeLayers: 'gmlayer' }, [], (a) => {
      token(a, 'pageA', { name: 'Secret', layer: 'gmlayer' });
      token(a, 'pageA', { name: 'Bought', imgsrc: MARKET_IMG });
      token(a, 'pageA', { name: 'Guard' });
    });
    deepEq(names(api, 'pageB'), ['Guard']);
    assert.match(api.chatText(), /1 copied, 1 could not be copied/);
    // A repair leaves them alone too
    api.command('!syncpage repair Town');
    deepEq(names(api, 'pageB'), ['Guard']);
  });

  it('copies what matches nothing to the other pages when pairLeftovers says so', () => {
    const api = join({ pairLeftovers: 'copy' }, [{ name: 'Ghost' }]);
    deepEq(names(api, 'pageA'), ['Ghost']);
  });
});

describe('deleting and undoing', () => {
  it('undo brings a copy hidden on the GM layer back hidden', () => {
    const { api, t } = town();
    api.command('!syncpage hide page=pageB', [t]);
    api.del(t);
    assert.equal(api.on('pageB').length, 0);
    api.command('!syncpage undo Town');
    const back = api.on('pageA')[0];
    assert.equal(copyOf(api, back).get('layer'), 'gmlayer');
    api.command('!syncpage show page=pageB', [back]);
    assert.equal(copyOf(api, back).get('layer'), 'objects');
  });

  it('undo brings back a copy that was hidden by removal, still hidden', () => {
    const { api, t } = town({ hideMode: 'remove' });
    api.command('!syncpage hide page=pageB', [t]);
    api.del(t);
    deepEq(group(api).hidden, {});
    api.command('!syncpage undo Town');
    const back = api.on('pageA')[0];
    assert.equal(copyOf(api, back).get('layer'), 'gmlayer');
    assert.equal(api.api().isHidden(back, 'pageB'), true);
  });

  it('undo says how many objects Roll20 would not create', () => {
    const { api, t } = town();
    api.del(t);
    refuse(api, 'graphic');
    api.command('!syncpage undo Town');
    assert.match(api.lastChat(), /Restored 0 object\(s\)\. 2 could not be restored/);
    assert.equal(api.on('pageA').length, 0);
  });

  it('deleting an object kept on one page forgets it', () => {
    const { api, t } = town();
    api.command('!syncpage unlink', [t]);
    assert.ok(group(api).pageOnly.includes(t.id));
    api.del(t);
    assert.ok(!group(api).pageOnly.includes(t.id));
  });

  it('removing a page forgets what was hidden on it', () => {
    const { api, t } = town();
    api.command('!syncpage hide page=pageB', [t]);
    api.command('!syncpage group remove --page pageB');
    deepEq(group(api).hidden, {});
  });

  it('prune ends a group whose pages have all gone', () => {
    const { api } = town();
    api.objects.delete('pageA');
    api.objects.delete('pageB');
    api.command('!syncpage prune');
    assert.match(api.lastChat(), /2 missing page\(s\)/);
    deepEq(api.sp().groups, {});
  });
});

describe('hiding', () => {
  it('hiding twice changes nothing the second time', () => {
    const { api, t } = town({ hideMode: 'remove' });
    api.command('!syncpage hide page=pageB', [t]);
    const before = plain(group(api).hidden);
    api.command('!syncpage hide page=pageB', [t]);
    deepEq(group(api).hidden, before);
    api.command('!syncpage show page=pageB', [t]);
    assert.equal(copyOf(api, t).get('layer'), 'objects');
  });

  it('a copy Roll20 will not recreate stays hidden, to try again later', () => {
    const { api, t } = town({ hideMode: 'remove' });
    api.command('!syncpage hide page=pageB', [t]);
    const allow = refuse(api, 'graphic');
    api.command('!syncpage show page=pageB', [t]);
    assert.match(api.lastChat(), /Shown 0 copy/);
    assert.equal(api.api().isHidden(t, 'pageB'), true);
    allow();
    api.command('!syncpage show page=pageB', [t]);
    assert.equal(api.on('pageB').length, 1);
  });

  it('hiding a copy that has gone counts as none hidden', () => {
    const { api, t } = town();
    api.objects.delete(copyOf(api, t).id);
    api.command('!syncpage hide page=pageB', [t]);
    assert.match(api.lastChat(), /Hidden 0 copy/);
  });

  it('the group card counts the copies hidden', () => {
    const { api, t } = town();
    api.command('!syncpage group show Town');
    const before = api.lastChat();
    api.command('!syncpage hide page=pageB', [t]);
    api.command('!syncpage group show Town');
    const count = (html) =>
      Number(/>Hidden copies<\/td>.*?<td[^>]*>.*?(\d+)/s.exec(html)?.[1] ?? Number.NaN);
    deepEq([count(before), count(api.lastChat())], [0, 1]);
  });
});

describe('players', () => {
  it('players already split by Roll20 as text are read, and damaged text is ignored', () => {
    const { api } = town();
    api.campaign.attrs.playerspecificpages = '{"p1":"pageB"}';
    api.command('!syncpage where', [], 'gm1');
    api.command('!syncpage layout save Town');
    assert.match(api.lastChat(), /Remembered where 2 player\(s\) are/);
    deepEq(group(api).layout, { p1: 'pageB', p2: 'pageA' });
    api.campaign.attrs.playerspecificpages = '{"p1":';
    api.command('!syncpage layout save Town');
    deepEq(group(api).layout, { p1: 'pageA', p2: 'pageA' });
  });

  it('moving a player to the page with the ribbon takes them out of the split', () => {
    const { api } = town();
    api.command('!syncpage move p1 pageB --group Town');
    deepEq(api.campaign.attrs.playerspecificpages, { p1: 'pageB' });
    api.command('!syncpage move p1 pageA --group Town');
    assert.equal(api.campaign.attrs.playerspecificpages, false);
  });

  it('the players card lines up a button for each page, whatever the number', () => {
    const { api } = town();
    for (const id of ['pageC', 'pageD', 'pageE']) {
      api.objects.get(id) || api.add('page', { _id: id, name: id });
      api.command(`!syncpage group add Town --page ${id}`);
    }
    api.command('!syncpage players Town');
    const card = api.lastChat();
    for (const page of ['pageB', 'pageC', 'pageD', 'pageE']) {
      assert.match(card, new RegExp(`href="!syncpage move p1 ${page}`), page);
    }
    const rows = card.match(/<tr><td style="[^"]*width:33\.33%.*?<\/tr><\/table><\/td>/gs);
    assert.ok(rows.length, 'three columns');
    assert.match(card, /<td style="width:33\.33%;border:none;padding:0"><\/td>/, 'a short row');
  });
});

describe('mirroring page settings', () => {
  it('stops while the group is paused or the setting is off', () => {
    const { api } = town();
    const [a, b] = ['pageA', 'pageB'].map((id) => api.objects.get(id));
    api.command('!syncpage pause Town');
    api.edit(a, { fog_opacity: 0.6 });
    assert.equal(b.get('fog_opacity'), 0.35);
    api.command('!syncpage resume Town');
    api.command('!syncpage set syncPageSettings off');
    api.edit(a, { fog_opacity: 0.7 });
    assert.notEqual(b.get('fog_opacity'), 0.7);
    api.command('!syncpage set syncPageSettings on');
    api.edit(a, { fog_opacity: 0.8 });
    assert.equal(b.get('fog_opacity'), 0.8);
  });

  it("a page's name stays its own", () => {
    const { api } = town();
    api.edit(api.objects.get('pageA'), { name: 'Market' });
    assert.equal(api.objects.get('pageB').get('name'), 'Town (rogue)');
  });

  it('a repair copes with a page that has gone', () => {
    const { api, t } = town();
    api.command('!syncpage group add Town --page pageC');
    api.objects.delete('pageB');
    t.attrs.left = 900;
    api.command('!syncpage repair Town');
    assert.equal(copyOf(api, t, 'pageC').get('left'), 900);
    assert.deepEqual(
      api.logs.filter((l) => /failed/.test(l)),
      []
    );
  });
});

describe('starting up', () => {
  const saved = (change) => {
    const { api, t } = town();
    const state = plain(api.sp());
    change?.(state);
    return { state, t: t.toJSON(), copy: { ...copyOf(api, t).toJSON(), left: 1 } };
  };
  const restart = ({ state, t, copy }, options = {}) =>
    createSandbox({
      state: { SyncPage: state },
      setup: (a) => {
        a.add('graphic', t);
        a.add('graphic', copy);
      },
      ...options,
    });

  it('a paused group is not repaired', () => {
    const was = saved((s) => (Object.values(s.groups)[0].paused = true));
    const api = restart(was);
    api.ready();
    api.advance(3000);
    assert.equal(api.objects.get(was.copy._id).get('left'), 1);
  });

  it('a second ready event does not make every command run twice', () => {
    const { api } = town();
    api.ready();
    api.advance(3000);
    api.chat.length = 0;
    api.command('!syncpage prune');
    assert.equal(api.chat.length, 1);
  });

  it('a One-Click option is applied when it changes, not over a later change in chat', () => {
    const was = saved();
    const first = restart(was, { globalconfig: { syncpage: { deleteMode: 'ask' } } });
    first.ready();
    assert.equal(first.sp().settings.deleteMode, 'ask');
    first.command('!syncpage set deleteMode unlink');
    const second = restart(
      { ...was, state: plain(first.sp()) },
      { globalconfig: { syncpage: { deleteMode: 'ask' } } }
    );
    second.ready();
    assert.equal(second.sp().settings.deleteMode, 'unlink');
  });

  it('starts without One-Click options, and when handouts cannot be made', () => {
    const api = createSandbox({ globalconfig: undefined, setup: (a) => refuse(a, 'handout') });
    api.sandbox.globalconfig = null;
    api.ready();
    api.advance(3000);
    assert.equal(api.sandbox.findObjs({ _type: 'handout' }).length, 0);
    api.command('!syncpage menu');
    assert.match(api.lastChat(), /SyncPage 1\.1\.0/);
  });

  it('spare copies of a handout are removed', () => {
    const { api } = town();
    api.add('handout', { name: 'SyncPage - Help', notes: 'old' });
    api.command('!syncpage handouts');
    const left = api.sandbox.findObjs({ _type: 'handout', name: 'SyncPage - Help' });
    assert.equal(left.length, 1);
    assert.match(left[0].get('notes'), /SyncPage 1\.1\.0/);
  });

  it('a GM who has seen the welcome card is still told a 0.1 set-up was carried over', () => {
    const api = createSandbox({
      state: {
        SyncPage: { notices: { installed: true } },
        SYNCPAGE: { config: {}, synced_pages: { town: [] } },
      },
      setup: (a) => a.add('page', { _id: 'pageS', name: 'town_synced', width: 30, height: 20 }),
    });
    api.ready();
    api.advance(3000);
    assert.match(api.chatText(), /Your SyncPage 0\.1 set-up was carried over/);
    assert.doesNotMatch(api.chatText(), /is installed/);
  });

  it("0.1.x: a token marked hide_here is hidden on its own page, and broken links aren't kept", () => {
    let spy;
    let lone;
    const api = start({
      state: { SYNCPAGE: { config: {}, synced_pages: {} } },
      setup: (a) => {
        a.add('page', { _id: 'pageS', name: 'town_synced', width: 30, height: 20 });
        spy = token(a, 'pageA', { name: 'Spy', gmnotes: '%3Cbr%3Ehide_here' });
        lone = token(a, 'pageA', { name: 'Lone', left: 600 });
        const stray = token(a, 'pageS', { name: 'Stray', left: 800 });
        a.add('text', { _pageid: 'pageA', layer: 'map', left: 1, top: 1, text: 'Sign' });
        a.sandbox.state.SYNCPAGE.synced_pages.town = [
          [lone.id, 'gone'],
          [stray.id, 'gone'],
        ];
      },
    });
    assert.equal(spy.get('layer'), 'gmlayer');
    assert.equal(spy.get('gmnotes'), '');
    // Lone has no copy left, so it is copied afresh
    assert.equal(copyOf(api, lone, 'pageS').get('name'), 'Lone');
    deepEq(
      api.on('pageS', 'text').map((o) => o.get('text')),
      ['Sign']
    );
  });
});

describe('odds and ends', () => {
  it("other Mods' commands and ordinary chat are left alone", () => {
    const { api } = town();
    api.command('!syncpages');
    api.command('!other menu');
    assert.equal(api.chat.length, 0);
  });

  it('group list opens the menu, which names every group', () => {
    const { api } = town();
    api.command('!syncpage group create Hall --page pageC');
    api.command('!syncpage group list');
    assert.match(api.lastChat(), /Town \(2\)/);
    assert.match(api.lastChat(), /Hall \(1\)/);
  });

  it('a language can be given by a short name', () => {
    const { api } = town();
    api.command('!syncpage set language fr');
    api.command('!syncpage set language en');
    assert.equal(api.sp().settings.language, 'en-US');
  });

  it('the group card names the settings the group has of its own', () => {
    const { api } = town();
    api.command('!syncpage set group Town localProps vision');
    api.command('!syncpage set group Town deleteMode ask');
    api.command('!syncpage group show Town');
    assert.match(api.lastChat(), /localProps, deleteMode|deleteMode, localProps/);
    assert.doesNotMatch(api.lastChat(), /options\.|undefined/);
  });

  it('a command that fails is logged, and the next one works', () => {
    const { api } = town();
    const real = api.sandbox.findObjs;
    api.sandbox.findObjs = () => {
      throw new Error('Roll20 is busy');
    };
    api.command('!syncpage players Town');
    assert.ok(api.logs.some((l) => /SyncPage: .* failed: .*Roll20 is busy/s.test(l)));
    api.sandbox.findObjs = real;
    api.command('!syncpage players Town');
    assert.match(api.lastChat(), /Rogue/);
  });

  it('losing its saved data while running gives a fresh start, not an error', () => {
    const { api } = town();
    delete api.sandbox.state.SyncPage;
    api.command('!syncpage menu');
    assert.match(api.lastChat(), /not in a sync group/);
    deepEq(api.sp().groups, {});
  });

  it('cards asked for long ago are forgotten', () => {
    const { api, t } = town({ deleteMode: 'ask' });
    api.del(t);
    assert.ok(Object.keys(api.sp().requests).length > 0);
    const button = api.href('Delete everywhere');
    const next = createSandbox({ state: { SyncPage: plain(api.sp()) } });
    next.advance(2 * 3600e3);
    next.ready();
    next.advance(3000);
    next.command(button);
    assert.match(next.lastChat(), /already used/);
    deepEq(next.sp().requests, {});
  });
});
