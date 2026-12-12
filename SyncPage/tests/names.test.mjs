// Tests that names holding chat syntax (rolls, macros, links) are shown as
// plain text and never reach Roll20's chat as something to act on.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { start, token } from './roll20-stub.mjs';

const NAMES = [
  '[[1d6+100]]',
  '@{Bob|hp}',
  '%{Bob|Hit}',
  '?{How many|1}',
  '&{template:x}',
  '#secret',
  '[go](!kill)',
  '**loud** `x`',
  '&#91;&#91;1&#93;&#93;',
  'a\n/w gm b',
  '<b>"it\'s"</b>',
];

const decode = (html) =>
  html
    .replaceAll(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&');
// The text a reader sees on a message's cards
const visible = (message) => decode(message.replaceAll(/<[^>]*>/g, '\n'));
const commands = (message) => [...message.matchAll(/href="([^"]*)"/g)].map((m) => decode(m[1]));

/**
 * Checks Roll20 would find nothing to act on in a message.
 *
 * @param {string} message Chat message.
 * @param {string} name The name it shows.
 * @returns {void}
 */
function inert(message, name) {
  const text = message.replaceAll(/<[^>]*>/g, '');
  assert.doesNotMatch(text, /[[\]{}@%#`*\n](?!\d+;)/, `${name}: text`);
  for (const command of commands(message)) {
    // The only thing to act on is the question a button asks
    assert.doesNotMatch(command, /\[\[|[@%&]\{|\n/, `${name}: ${command}`);
    const inQuery = /\?\{(.*)\}/.exec(command)?.[1] ?? '';
    assert.doesNotMatch(inQuery, /[{}#]|&[#\w]+;/, `${name}: ${command}`);
  }
}

/**
 * Starts a game where a name is used for everything: two pages in a group, an
 * object on each, and a player.
 *
 * @param {string} name Name.
 * @returns {{api: object, t: object, group: object}} Sandbox, token and group.
 */
function named(name) {
  let t;
  const api = start({
    setup: (a) => {
      a.objects.get('pageA').attrs.name = name;
      a.objects.get('pageB').attrs.name = `${name} 2`;
      a.objects.get('p1').attrs.displayname = name;
      t = token(a, 'pageA', { name });
      token(a, 'pageB', { name, left: 900 });
    },
  });
  api.chat.length = 0;
  api.command('!syncpage group create --page pageA');
  const group = Object.values(api.sp().groups)[0];
  return { api, t, group };
}

describe('names holding chat syntax', () => {
  for (const name of NAMES) {
    it(`${JSON.stringify(name)} shows as plain text on every card`, () => {
      const { api, t, group } = named(name);
      const shown = name.replaceAll('\n', ' ');
      api.command(`!syncpage group add ${group.id} --page pageB`);
      api.command('!syncpage set deleteMode ask');
      api.command('!syncpage set playerMenu players');
      const run = (command, ...rest) => {
        api.chat.length = 0;
        api.command(`!syncpage ${command}`, ...rest);
        return api.chat.map((c) => c.text);
      };
      const cards = [
        run(`group show ${group.id}`),
        run('menu', [t]),
        run(`players ${group.id}`, [t]),
        run('status', [t]),
        run(`settings group ${group.id}`),
        run(`pause ${group.id}`),
        run(`resume ${group.id}`),
        run(`move p1 pageB --group ${group.id}`),
        run(`move all pageA --group ${group.id}`),
        run(`group create --page pageA`),
        run('where', [], 'p2'),
        run(`repair ${group.id} yes`),
        run(`group show ${name}x`),
      ];
      api.chat.length = 0;
      api.del(t);
      cards.push(api.chat.map((c) => c.text));
      run(`repair ${group.id} yes`);
      cards.push(run(`recycle ${group.id}`));
      cards.push(run(`group remove --page pageB`));
      for (const messages of cards) {
        assert.ok(messages.length > 0);
        messages.forEach((m) => inert(m, name));
      }
      const start6 = shown.slice(0, 6);
      for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
        assert.ok(
          visible(cards[i].join('\n')).includes(start6),
          `card ${i}: ${visible(cards[i].join('|')).replaceAll(/\n+/g, ' ')}`
        );
      }
      // The whole name, on the group card's title
      assert.ok(visible(cards[0].at(-1)).includes(shown));
    });

    it(`${JSON.stringify(name)} leaves the buttons working`, () => {
      const { api, t, group } = named(name);
      const label = `${name} 2`.replaceAll('\n', ' ');
      api.command('!syncpage menu --page pageB');
      // Add the page to the group: the query's option is found by the command
      const add = commands(api.lastChat()).find((c) => c.includes('group add'));
      const query = /\?\{[^|]*\|(.*)\}/.exec(add)?.[1];
      const answer = query === undefined ? add.split(' ').at(-1) : decode(query);
      api.command(`!syncpage group add ${answer} --page pageB`);
      assert.deepEqual([...group.pages], ['pageA', 'pageB']);
      // Move a player with the button named after a page
      api.command(`!syncpage players ${group.id}`);
      const cells = [...api.lastChat().matchAll(/<a href="([^"]*)"[^>]*>(.*?)<\/a>/gs)];
      const move = cells.find((m) => m[1].includes('move p1 pageB'));
      assert.equal(decode(move[2]), label);
      api.command(move[1]);
      assert.equal(JSON.stringify(api.campaign.attrs.playerspecificpages), '{"p1":"pageB"}');
      // Hide the copy with the group card's command
      api.command(`!syncpage hide page=pageB`, [t]);
      assert.equal(api.api().isHidden(t, 'pageB'), true);
    });
  }

  it('a group named after its page keeps the name when the question is left empty', () => {
    const api = start({ setup: (a) => (a.objects.get('pageA').attrs.name = '[[1d6]] Inn') });
    api.command('!syncpage menu --page pageA');
    const create = commands(api.lastChat()).find((c) => c.includes('group create'));
    assert.match(create, /group create \?\{[^|[]+\}$/, 'no name is suggested');
    api.command('!syncpage group create  --page pageA');
    assert.equal(Object.values(api.sp().groups)[0].name, '[[1d6]] Inn');
  });

  it('an ordinary name is still suggested, with its # and &', () => {
    const api = start({ setup: (a) => (a.objects.get('pageA').attrs.name = 'Inn & Stable') });
    api.command('!syncpage menu --page pageA');
    assert.match(commands(api.lastChat()).join(), /group create \?\{[^|]+\|Inn & Stable\}/);
  });

  it('the choice of group gives a look-alike for a name a question cannot hold', () => {
    const { api, group } = named('[[1d6]], #x');
    api.command('!syncpage group create Plain --page pageB');
    api.command('!syncpage menu --page pageC');
    const add = commands(api.lastChat()).find((c) => c.includes('group add'));
    assert.ok(add.includes(`|［［1d6］］， ＃x,${group.id}|Plain}`), add);
  });

  it('deleting a group asks about it by name', () => {
    const { api, group } = named('[[1d6]]');
    api.command(`!syncpage group show ${group.id}`);
    const del = commands(api.lastChat()).find((c) => c.includes('group delete'));
    assert.match(del, /［［1d6］］/);
    api.command(`!syncpage group delete ${group.id} yes`);
    assert.deepEqual({ ...api.sp().groups }, {});
  });
});

describe('long names in narrow buttons', () => {
  // The font size of the button named after page B on the players card
  const size = (name) => {
    const api = start({ setup: (a) => (a.objects.get('pageB').attrs.name = name) });
    api.command('!syncpage group create Town --page pageA');
    api.command('!syncpage group add Town --page pageB');
    api.command('!syncpage group add Town --page pageC');
    api.command('!syncpage players Town');
    const cell = [
      ...api.lastChat().matchAll(/<a href="[^"]*move p1 pageB[^"]*" style="([^"]*)">/g),
    ];
    return Number(/font-size:([\d.]+)em/.exec(cell[0][1])[1]);
  };

  it('a long word shrinks a little to stay whole, other names do not', () => {
    assert.equal(size('Market'), 0.9);
    const german = size('Einstellungsseite');
    assert.ok(german < 0.9 && german >= 0.675, String(german));
    assert.equal(size('設定を変更する長い名前のページ'), 0.9, 'CJK wraps between letters');
    assert.equal(
      size('Einstellungsübersichtsseitenleiste'),
      0.68,
      'no smaller than three quarters'
    );
  });
});
