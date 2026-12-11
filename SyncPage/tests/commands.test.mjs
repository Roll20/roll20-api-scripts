// Tests of what the GM sees and what is kept when commands, buttons and saved
// data are not the straightforward case: wrong names, used-up buttons, pages
// and objects that have gone, and damaged state.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createSandbox, MARKET_IMG, start, token } from './roll20-stub.mjs';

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
const replies = (api, command, expected, ...rest) => {
  api.command(`!syncpage ${command}`, ...rest);
  assert.match(api.lastChat(), expected, command);
};

describe('wrong names', () => {
  it('commands about a group that does not exist say so and change nothing', () => {
    const { api } = town();
    const before = plain(api.sp().groups);
    for (const command of [
      'group add Nowhere --page pageC',
      'group show Nowhere',
      'players Nowhere',
      'layout save Nowhere',
      'pause Nowhere',
      'recycle Nowhere',
      'repair Nowhere',
      'set group Nowhere deleteMode ask',
      'settings group Nowhere',
    ]) {
      replies(api, command, /No sync group found for &quot;Nowhere&quot;/);
    }
    deepEq(api.sp().groups, before);
  });

  it('two groups cannot share a name, and a page joins one group only', () => {
    const { api } = town();
    replies(api, 'group create Town --page pageC', /already a group called &quot;Town&quot;/);
    api.command('!syncpage group create Hall --page pageC');
    replies(api, 'group rename Hall Town', /already a group called/);
    replies(api, 'group add Hall --page pageB', /already in the group &quot;Town&quot;/);
    deepEq(
      Object.values(api.sp().groups).map((g) => [g.name, g.pages]),
      [
        ['Town', ['pageA', 'pageB']],
        ['Hall', ['pageC']],
      ]
    );
  });

  it('settings refuse unknown names and bad values', () => {
    const { api } = town();
    replies(api, 'set shoeSize 9', /Unknown setting: shoeSize/);
    const before = plain(api.sp().settings);
    for (const bad of [
      'recycleSize lots',
      'syncPageSettings perhaps',
      'excludeLayers attic',
      'language klingon',
      'language constructor',
      'language toString',
    ]) {
      replies(api, `set ${bad}`, /not a valid value/);
    }
    deepEq(api.sp().settings, before);
  });

  it('list settings can be replaced, added to and emptied', () => {
    const { api } = town();
    const layers = () => plain(api.sp().settings.excludeLayers).sort();
    api.command('!syncpage set excludeLayers walls,gmlayer');
    assert.deepEqual(layers(), ['gmlayer', 'walls']);
    api.command('!syncpage set excludeLayers -walls');
    assert.deepEqual(layers(), ['gmlayer']);
    api.command('!syncpage set excludeLayers none');
    assert.deepEqual(layers(), []);
  });
});

describe('moving and hiding', () => {
  it('moves a player by name, and names what it cannot find', () => {
    const api = start();
    replies(api, 'move rogue Town Hall', /Rogue moved to Town Hall/);
    deepEq(api.campaign.attrs.playerspecificpages, { p1: 'pageC' });
    replies(api, 'move Nobody pageA', /No player found for &quot;Nobody&quot;/);
    replies(api, 'move rogue Atlantis', /No page found for &quot;Atlantis&quot;/);
    // No group to gather
    replies(api, 'move all pageB', /No page found/);
    deepEq(api.campaign.attrs.playerspecificpages, { p1: 'pageC' });
  });

  it('players may ask where they are only when the GM allows it', () => {
    const { api } = town();
    api.command('!syncpage move p1 pageB --group Town');
    replies(api, 'where', /Only the GM/, [], 'p1');
    api.command('!syncpage set playerMenu players');
    replies(api, 'where', /You are on Town \(rogue\)\./, [], 'p1');
    replies(api, 'where', /You are on Town\./, [], 'p2');
    replies(api, 'repair Town', /Only the GM/, [], 'p1');
  });

  it('hide needs a selection, acts on named objects, and counts the unlinked', () => {
    const { api, t } = town();
    replies(api, 'hide', /Select one or more objects/);
    const stray = token(api, 'pageC', { name: 'Stray' });
    replies(
      api,
      `hide page=pageB --ids ${t.id},${stray.id},gone`,
      /Hidden 1 copy\(ies\)\. 1 object\(s\) are not linked/
    );
    assert.equal(copyOf(api, t).get('layer'), 'gmlayer');
    assert.equal(t.get('layer'), 'objects');
    replies(api, 'show all', /Shown 2/, [t]);
    assert.equal(copyOf(api, t).get('layer'), 'objects');
  });

  it('removing a copy copes with a damaged turn order', () => {
    const { api, t } = town({ hideMode: 'remove' });
    api.campaign.attrs.turnorder = 'not json';
    api.command('!syncpage hide page=pageB', [t]);
    assert.equal(api.on('pageB').length, 0);
    api.command('!syncpage show page=pageB', [t]);
    assert.equal(api.on('pageB').length, 1);
    assert.deepEqual(
      api.logs.filter((l) => /failed/.test(l)),
      []
    );
  });

  it('status says whether each copy is shown, hidden, missing or not linked', () => {
    const { api, t } = town();
    replies(api, 'status', /Select one or more objects/);
    api.command('!syncpage hide page=pageB', [t]);
    replies(api, 'status', /Guard · Town.*shown.*hidden/s, [t]);
    api.command('!syncpage show page=pageB', [t]);
    api.objects.delete(copyOf(api, t).id);
    api.command('!syncpage prune');
    replies(api, 'status', /shown.*missing/s, [t]);
    const stray = token(api, 'pageC', { name: 'Stray' });
    replies(api, 'status', /Stray.*not linked/s, [stray]);
    api.command('!syncpage unlink', [t]);
    replies(api, 'status', /Guard.*kept on this page only/s, [t]);
  });
});

describe('buttons on earlier cards', () => {
  it('Keep the others leaves the other copies in place', () => {
    const { api, t } = town({ deleteMode: 'ask' });
    api.del(t);
    api.command(api.href('Keep the others'));
    assert.match(api.lastChat(), /The other copies stay/);
    assert.equal(api.on('pageB').length, 1);
  });

  it('Undo on a card does nothing once the recycle bin was emptied', () => {
    const { api, t } = town({ deleteMode: 'ask' });
    api.del(t);
    const undo = api.href('Undo');
    api.command('!syncpage recycle Town empty yes');
    api.command(undo);
    assert.match(api.lastChat(), /already used/);
    assert.equal(api.on('pageA').length, 0);
  });

  it('a button for a deleted group says the group has gone', () => {
    const { api, t } = town({ deleteMode: 'ask' });
    api.del(t);
    const button = api.href('Delete everywhere');
    api.command('!syncpage group delete Town yes');
    api.command(button);
    assert.match(api.lastChat(), /No sync group found/);
    assert.equal(api.on('pageB').length, 1);
  });

  it('Keep all here marks the objects, skipping one copied since', () => {
    const { api } = town();
    const ghost = token(api, 'pageB', { name: 'Ghost', left: 700 });
    const bat = token(api, 'pageB', { name: 'Bat', left: 900 });
    api.command('!syncpage repair Town');
    const keepAll = api.href('Keep all here');
    const copyFirst = /Ghost<\/td>.*?<a href="([^"]*)"/s.exec(api.chatText())[1];
    api.command(copyFirst);
    assert.ok(copyOf(api, ghost, 'pageA'), 'the first one is copied');
    api.command(keepAll);
    deepEq(group(api).pageOnly, [bat.id]);
    assert.match(api.lastChat(), /Kept 1 object/);
  });
});

describe('repair in full', () => {
  it('asks before changing a lot, and all repairs every group', () => {
    const { api } = town();
    for (let i = 0; i < 21; i++) {
      token(api, 'pageA', { name: `Rat ${i}`, left: 100 * i });
    }
    api.command('!syncpage repair Town');
    assert.equal(api.on('pageB').length, 1, 'only previewed');
    api.command(api.href('Repair now'));
    assert.equal(api.on('pageB').length, 22);
    api.command('!syncpage group create Hall --page pageC');
    api.chat.length = 0;
    api.command('!syncpage repair all');
    assert.match(api.chatText(), /Town/);
    assert.match(api.chatText(), /Hall/);
  });

  it('keeps or copies objects found on a copy, as pairLeftovers says', () => {
    const leave = town({ pairLeftovers: 'leave' });
    const ghost = token(leave.api, 'pageB', { name: 'Ghost', left: 900 });
    leave.api.command('!syncpage repair Town');
    deepEq(group(leave.api).pageOnly, [ghost.id]);
    assert.equal(leave.api.on('pageA').length, 1);

    const copy = town({ pairLeftovers: 'copy' });
    const spirit = token(copy.api, 'pageB', { name: 'Spirit', left: 900 });
    copy.api.command('!syncpage repair Town');
    assert.equal(copyOf(copy.api, spirit, 'pageA').get('name'), 'Spirit');
  });

  it('updates the saved copy of one hidden by removal, but not in a preview', () => {
    const { api, t } = town({ hideMode: 'remove' });
    api.command('!syncpage hide page=pageB', [t]);
    const saved = () => Object.values(group(api).hidden)[0].pageB.snapshot.props.name;
    t.attrs.name = 'Captain';
    api.command('!syncpage repair Town --dry-run');
    assert.equal(saved(), 'Guard');
    api.command('!syncpage repair Town');
    assert.equal(saved(), 'Captain');
    api.command('!syncpage show page=pageB', [t]);
    assert.equal(copyOf(api, t).get('name'), 'Captain');
  });

  it('drops a link whose objects have all gone', () => {
    const { api, t } = town({ deleteMode: 'unlink' });
    api.objects.delete(copyOf(api, t).id);
    api.objects.delete(t.id);
    api.command('!syncpage repair Town');
    assert.equal(Object.keys(group(api).links).length, 0);
  });

  it('copies a changed picture only when the API can use it', () => {
    const { api, t } = town();
    t.attrs.imgsrc = 'https://files.d20.io/images/9/new/max.png?7';
    api.command('!syncpage repair Town');
    assert.equal(copyOf(api, t).get('imgsrc'), 'https://files.d20.io/images/9/new/thumb.png?7');
    t.attrs.imgsrc = MARKET_IMG;
    api.command('!syncpage repair Town');
    assert.equal(copyOf(api, t).get('imgsrc'), 'https://files.d20.io/images/9/new/thumb.png?7');
  });

  it('on start: reports when asked to, and can be turned off', () => {
    const { api, t } = town();
    const copy = copyOf(api, t);
    for (const [mode, left, reported] of [
      ['report', 105, true],
      ['off', 1, false],
    ]) {
      const saved = plain(api.sp());
      saved.settings.repairOnStart = mode;
      saved.notices.installed = true;
      const next = createSandbox({
        state: { SyncPage: saved },
        setup: (a) => {
          a.add('graphic', t.toJSON());
          a.add('graphic', { ...copy.toJSON(), left: 1 });
        },
      });
      next.ready();
      next.advance(3000);
      assert.equal(next.objects.get(copy.id).get('left'), left, mode);
      assert.equal(/Town: 1 drifted/.test(next.chatText()), reported, mode);
    }
  });
});

describe('pages and objects that go away', () => {
  it('deleting the source page hands the group to the next page', () => {
    const { api } = town();
    group(api).layout = { p1: 'pageA', p2: 'pageB' };
    api.sandbox.getObj('page', 'pageA').remove();
    assert.equal(group(api).source, 'pageB');
    deepEq(group(api).pages, ['pageB']);
    deepEq(group(api).layout, { p2: 'pageB' });
  });

  it('removing the last page ends the group', () => {
    const { api } = town();
    api.command('!syncpage group remove --page pageB');
    replies(api, 'group remove --page pageA', /Group &quot;Town&quot; deleted/);
    deepEq(api.sp().groups, {});
    assert.equal(api.on('pageA').length, 1);
  });

  it('prune tidies up pages, players and links that have gone', () => {
    const { api, t } = town();
    group(api).layout = { p1: 'pageA' };
    api.objects.delete('p1');
    api.objects.delete('pageB');
    api.objects.delete(t.id);
    replies(api, 'prune', /1 empty link\(s\), 1 missing page\(s\)/);
    deepEq(group(api).pages, ['pageA']);
    deepEq(group(api).layout, {});
    deepEq(group(api).links, {});
  });

  it('undo restores what it can when a page has left the group', () => {
    const { api, t } = town();
    api.del(t);
    api.command('!syncpage group remove --page pageB');
    api.command('!syncpage undo Town');
    assert.equal(api.on('pageA').length, 1);
    assert.equal(api.on('pageB').length, 0);
    assert.match(api.lastChat(), /1.*1/);
  });

  it('the recycle bin says how old each entry is, restores one, and can run out', () => {
    const { api, t } = town();
    const other = api.create('graphic', { ...t.toJSON(), _id: '-x', name: 'Cook', left: 500 });
    api.advance(300);
    api.del(t);
    for (const [wait, text] of [
      [0, /just now/],
      [5 * 60e3, /5 min ago/],
      [3 * 3600e3, /3 h ago/],
      [72 * 3600e3, /3 days ago/],
    ]) {
      api.advance(wait);
      replies(api, 'recycle Town', text);
    }
    api.del(other);
    api.command('!syncpage recycle Town restore 2');
    deepEq(
      api.on('pageA').map((o) => o.get('name')),
      ['Guard']
    );
    api.command('!syncpage recycle Town restore 9');
    assert.match(api.chatText(), /nothing to undo/);
    assert.equal(group(api).recycle.length, 1);
  });
});

describe('saved data', () => {
  it('a damaged state loads, keeping what is usable', () => {
    const api = start({
      setup: (a) => {
        token(a, 'pageA', { _id: 'tA' });
        token(a, 'pageB', { _id: 'tB' });
      },
      state: {
        SyncPage: {
          settings: { deleteMode: 'sometimes', hideMode: 'remove', language: 'FR' },
          aliases: ['!Mirror', 'not an alias', 5],
          gm: { gm1: { lastGroup: 'g1', lastPages: 'pageA' }, p1: 'junk' },
          requests: { r1: 'junk', r2: { kind: 'leftover', at: 'never' } },
          groups: {
            g1: {
              name: 'Town',
              pages: ['pageA', 'pageB', 'pageB', ''],
              source: 'pageZ',
              overrides: { deleteMode: 'ask', repairOnStart: 'off', hideMode: 'bogus' },
              layout: { p1: 'pageB', p2: '' },
              links: {
                l1: { type: 'graphic', objects: { pageA: 'tA', pageB: 'tB', pageQ: 'tQ' } },
                l2: 'junk',
                l3: { type: 'handout', objects: {} },
              },
              hidden: { l1: { pageB: { layer: 'attic' }, pageQ: {} }, l9: { pageA: {} } },
            },
            g2: 'junk',
            g3: { name: 'Empty', pages: [] },
          },
        },
      },
    });
    const sp = api.sp();
    assert.equal(sp.settings.deleteMode, 'all');
    assert.equal(sp.settings.hideMode, 'remove');
    assert.equal(sp.settings.language, 'fr');
    deepEq(sp.aliases, ['!mirror']);
    deepEq(sp.requests, {});
    deepEq(Object.keys(sp.gm), ['gm1']);
    deepEq(Object.keys(sp.groups), ['g1']);
    const g = sp.groups.g1;
    assert.equal(g.source, 'pageA');
    deepEq(g.pages, ['pageA', 'pageB']);
    deepEq(g.overrides, { deleteMode: 'ask' });
    deepEq(g.layout, { p1: 'pageB' });
    deepEq(Object.keys(g.links), ['l1']);
    deepEq(g.links.l1.objects, { pageA: 'tA', pageB: 'tB' });
    deepEq(Object.keys(g.hidden), ['l1']);
    deepEq(Object.keys(g.hidden.l1), ['pageB']);
  });

  it('settings reset for one group clears only its own settings', () => {
    const { api } = town({ deleteMode: 'ask' });
    api.command('!syncpage set group Town deleteMode unlink');
    api.command('!syncpage settings reset group Town');
    deepEq(group(api).overrides, { deleteMode: 'unlink' });
    api.command('!syncpage settings reset group Town yes');
    deepEq(group(api).overrides, {});
    assert.equal(api.sp().settings.deleteMode, 'ask');
  });

  it("0.1.x's config command still renames the command, and reset explains itself", () => {
    const api = start();
    api.command('!syncpage config command|Mirror');
    deepEq(api.sp().aliases, ['!mirror']);
    api.command('!mirror reset');
    assert.match(api.lastChat(), /Use !syncpage settings reset/);
  });

  it('0.1.x: the refresh switch carries over, and a _synced page alone makes no group', () => {
    const api = start({
      state: {
        SYNCPAGE: { config: { refresh_sync: false }, synced_pages: { lost: [['x', 'y']] } },
      },
      setup: (a) => a.add('page', { _id: 'pageL', name: 'lost_synced', width: 30, height: 20 }),
    });
    assert.equal(api.sp().settings.repairOnStart, 'off');
    deepEq(api.sp().groups, {});
  });
});

describe('cards and the API', () => {
  it('the menu on a page in no group offers to make or join one', () => {
    const { api } = town();
    api.command('!syncpage menu --page pageC');
    assert.match(api.lastChat(), /not in a sync group/);
    assert.match(api.href('Add this page'), /^!syncpage group add \?\{[^|]*\|Town\}$/);
    assert.match(api.href('Make a group'), /^!syncpage group create \?\{[^|]*\|Town Hall\}$/);
  });

  describe('in a right-to-left language', () => {
    const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
    const COMMANDS = [
      'menu',
      'settings',
      'players Town',
      'group show Town',
      'repair Town --dry-run',
      'recycle Town',
      'help',
      'prune',
      'reset',
      'repair Nowhere',
      'dance',
    ];
    // Every chat message those commands send in a language
    const messages = (language) => {
      const { api } = town();
      api.command(`!syncpage set language ${language}`);
      const html = COMMANDS.map((c) => {
        api.command(`!syncpage ${c}`);
        return api.lastChat();
      });
      assert.equal(new Set(html).size, COMMANDS.length, 'each command answers');
      return { api, html };
    };

    it('every card, line and error runs right to left', () => {
      for (const html of messages('he').html) {
        const box = /<div style="([^"]*)"/.exec(html)[1];
        assert.match(box, /direction:rtl;text-align:right;$/, html.slice(0, 200));
      }
    });

    it('values sit on the left, opposite their labels', () => {
      const { api } = town();
      api.command('!syncpage set language he');
      api.command('!syncpage repair Town --dry-run');
      assert.match(api.lastChat(), /<td style="text-align:left;width:50%/);
      assert.doesNotMatch(api.lastChat(), /<td style="text-align:right/);
    });

    it('a row of buttons keeps its gap between the label and the buttons', () => {
      const { api } = town();
      token(api, 'pageB', { name: 'Ghost', left: 900 });
      const gap = (language) => {
        api.command(`!syncpage set language ${language}`);
        api.chat.length = 0;
        api.command('!syncpage repair Town');
        return /padding:([^;]*);border:none">Ghost</.exec(api.chatText())?.[1];
      };
      assert.equal(gap('he'), '0 0 0 4px');
      assert.equal(gap('en-US'), '0 4px 0 0');
    });

    it('table headings in the Help handout sit over their columns', () => {
      const { api } = town();
      const heads = () =>
        api.sandbox
          .findObjs({ _type: 'handout', name: 'SyncPage - Help' })[0]
          .get('notes')
          .match(/<th style="[^"]*"/g);
      assert.ok(heads().every((th) => !th.includes('right')));
      api.command('!syncpage set language he');
      assert.ok(heads().every((th) => th.endsWith('text-align:right;"')));
    });

    it('commands in the text stay left to right, and links are left alone', () => {
      const { api } = town();
      api.command('!syncpage set language he');
      replies(api, 'dance', new RegExp(`<span style="${LTR}">!syncpage help</span>`));
      replies(api, 'reset', new RegExp(`-<span style="${LTR}">!syncpage settings reset</span>`));
      replies(api, 'help', new RegExp(`<code style="${LTR}">!syncpage hide &#91;here`));
      assert.match(api.lastChat(), new RegExp(`<span style="${LTR}">--dry-run</span>`));
      assert.doesNotMatch(api.lastChat(), /<code>/);
      replies(api, 'menu', /href="!syncpage /);
      assert.doesNotMatch(api.lastChat(), /="[^"]*<span/);
    });

    it('the Help handout keeps commands left to right too', () => {
      const { api } = town();
      api.command('!syncpage set language he');
      const notes = api.sandbox
        .findObjs({ _type: 'handout', name: 'SyncPage - Help' })[0]
        .get('notes');
      assert.ok(notes.includes(`<span style="${LTR}">!syncpage set</span>`));
      assert.match(notes, /unicode-bidi:embed[^>]*>SyncPage\.getGroup\(pageId\)/);
      assert.doesNotMatch(notes, /="[^"]*<span/);
    });

    it('other languages get no direction at all', () => {
      for (const language of ['en-US', 'fr', 'ja']) {
        const { api, html } = messages(language);
        const notes = api.sandbox.findObjs({ _type: 'handout' }).map((h) => h.get('notes'));
        for (const text of [...html, ...notes]) {
          assert.doesNotMatch(text, /direction:|unicode-bidi/, language);
        }
      }
    });
  });

  it('the Help handout runs right to left in a right-to-left language', () => {
    const { api } = town();
    const help = () =>
      api.sandbox.findObjs({ _type: 'handout', name: 'SyncPage - Help' })[0].get('notes');
    assert.doesNotMatch(help(), /direction:rtl/);
    api.command('!syncpage set language he');
    assert.match(help(), /direction:rtl/);
  });

  it('handouts can be rebuilt after they are deleted', () => {
    const { api } = town();
    for (const h of api.sandbox.findObjs({ _type: 'handout' })) {
      api.objects.delete(h.id);
    }
    replies(api, 'handouts', /handouts were rebuilt/);
    assert.equal(api.sandbox.findObjs({ _type: 'handout' }).length, 2);
  });

  it('a failing onSync observer is logged and does not stop the others', () => {
    const { api, t } = town();
    const seen = [];
    api.api().onSync('not a function');
    api.api().onSync(() => {
      throw new Error('boom');
    });
    api.api().onSync((e) => seen.push(e.kind));
    api.edit(t, { left: 300 });
    assert.equal(copyOf(api, t).get('left'), 300);
    assert.deepEqual(seen, ['change']);
    assert.ok(api.logs.some((l) => /observer failed: .*boom/s.test(l)));
  });

  it('notify ignores objects that are not linked', () => {
    const { api } = town();
    const stray = token(api, 'pageC', { name: 'Stray' });
    assert.equal(api.api().notify(stray), false);
    assert.equal(api.api().notify(null), false);
  });
});
