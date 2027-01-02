// The !swap-tokens command: swaps, effects, timings, settings and who may do what.

import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

let game;
beforeEach(() => {
  game = createSandbox();
  game.ready();
  game.clearChat();
});

const at = (token) => [token.get('left'), token.get('top')];
const both = () => [game.hero, game.goblin];
const HERO = [70, 70];
const GOBLIN = [350, 210];
const assertSwapped = () => {
  assert.deepEqual(at(game.hero), GOBLIN);
  assert.deepEqual(at(game.goblin), HERO);
};
const assertNotSwapped = () => {
  assert.deepEqual(at(game.hero), HERO);
  assert.deepEqual(at(game.goblin), GOBLIN);
};
const run = (options, selected = [], player = 'gm1') =>
  game.command(`!swap-tokens ${options}`.trim(), selected, player);

describe('swapping the selected tokens', () => {
  test('two tokens change places, and the player is told', () => {
    run('', both(), 'p1');
    assertSwapped();
    assert.match(game.lastChat(), /^\/w "Alice" .*Swapped Hero and Goblin A\./);
    assert.equal(game.fx.length, 0);
  });

  test('tokens without a name are numbered, and names cannot run chat commands', () => {
    game.hero.set('name', '');
    game.goblin.set('name', '[[1d6]] <b>@{x|y}');
    run('', both());
    assert.match(game.lastChat(), /Token 1/);
    assert.doesNotMatch(game.lastChat(), /\[\[|@\{|<b>/);
  });

  test('anything but two tokens on one page is refused', () => {
    run('', [game.hero]);
    assert.match(game.lastChat(), /exactly two tokens\. Selected now: 1/);
    run('');
    assert.match(game.lastChat(), /Selected now: 0/);
    run('', [game.hero, game.far]);
    assert.match(game.lastChat(), /same page/);
    game.goblin.remove();
    run('', both());
    assert.match(game.lastChat(), /could not be found/);
    assert.deepEqual(at(game.hero), HERO);
  });

  test('other messages are ignored', () => {
    game.command('!swap-tokens-extra', both());
    game.command('!other', both());
    assert.equal(game.chat.length, 0);
    assertNotSwapped();
  });

  test('a swap that Roll20 does not carry out is reported after several checks', () => {
    game.hero.set = () => {};
    run('', both());
    game.tick(1000);
    assert.match(game.lastChat(), /could not be swapped/);
  });

  test('an unexpected error is logged and whispered', () => {
    game.sandbox.playerIsGM = () => {
      throw new Error('boom');
    };
    run('', both());
    assert.match(game.lastChat(), /Something went wrong: boom/);
    assert.match(game.logs.join('\n'), /ERROR/);
  });
});

describe('effects and timings', () => {
  test('portal: effects at both starts, a beam on the way, and effects at both ends', () => {
    run('--preset portal', both());
    assert.deepEqual(
      game.fx.map((f) => [f.type, f.x, f.y]),
      [
        ['nova-magic', ...HERO],
        ['nova-magic', ...GOBLIN],
      ]
    );
    game.tick(1500);
    assert.ok(game.fx.some((f) => f.type === 'beam-magic'));
    assert.notDeepEqual(at(game.hero), HERO, 'on the way');
    assert.doesNotMatch(game.allChat(), /Swapped/);
    game.tick(5000);
    assertSwapped();
    assert.equal(game.fx.filter((f) => f.type === 'burst-holy').length, 2);
  });

  test('transporter: the tokens are hidden while they move, and come back to their layer', () => {
    run('--preset transport', both());
    game.tick(600);
    assert.equal(game.hero.get('layer'), 'gmlayer');
    game.tick(5000);
    assertSwapped();
    assert.equal(game.hero.get('layer'), 'objects');
    assert.equal(game.goblin.get('layer'), 'objects');
    assert.equal(game.fx.filter((f) => f.type === 'glow-magic').length, 4);
  });

  test('hidden tokens stay hidden until players cannot see them slide', () => {
    // The move comes after the origin wait, 80 ms to hide, and the swap delay.
    for (const [options, moved, hidden] of [
      ['--preset transport', 780, 1200],
      ['--travel-mode invisible --swap-delay 1', 1080, 1200],
      ['--travel-mode invisible --swap-delay 1 --destination-delay 0.5', 1080, 1200],
      [
        '--travel-mode invisible --swap-delay 1 --destination-time 1 --destination-delay 2',
        1080,
        3000,
      ],
    ]) {
      const g = createSandbox();
      g.ready();
      const layers = () => [g.hero.get('layer'), g.goblin.get('layer')];
      g.command(`!swap-tokens ${options} --destination-fx burst-holy`, [g.hero, g.goblin]);
      const arrivals = () => g.fx.filter((f) => f.type === 'burst-holy').length;
      g.tick(moved);
      assert.deepEqual([at(g.hero), at(g.goblin)], [GOBLIN, HERO], options);
      g.tick(hidden - 1);
      assert.deepEqual(layers(), ['gmlayer', 'gmlayer'], options);
      assert.equal(arrivals(), 0, options);
      g.tick(1);
      assert.deepEqual(layers(), ['objects', 'objects'], options);
      g.tick(120);
      assert.equal(arrivals(), 2, options);
    }
  });

  test('hidden travel hides the tokens when no effect or wait is set', () => {
    for (const save of [false, true]) {
      const g = createSandbox();
      g.ready();
      if (save) {
        g.command('!swap-tokens --save --travel-mode invisible');
      }
      g.command(`!swap-tokens${save ? '' : ' --travel-mode invisible'}`, [g.hero, g.goblin]);
      g.tick(1279);
      assert.deepEqual([at(g.hero), at(g.goblin)], [GOBLIN, HERO]);
      assert.deepEqual([g.hero.get('layer'), g.goblin.get('layer')], ['gmlayer', 'gmlayer']);
      g.tick(1);
      assert.deepEqual([g.hero.get('layer'), g.goblin.get('layer')], ['objects', 'objects']);
    }
  });

  test('visible and instant swaps do not wait for a hidden move', () => {
    run('--destination-fx burst-holy', both());
    game.tick(0);
    assertSwapped();
    assert.equal(game.fx.length, 2);
    run('--instant', both());
    assertNotSwapped();
  });

  test('a token sent back during a hidden swap is shown once players cannot see it slide', () => {
    for (const gone of ['goblin', 'hero']) {
      const g = createSandbox();
      g.ready();
      const [left, start] = gone === 'hero' ? [g.goblin, GOBLIN] : [g.hero, HERO];
      g.command('!swap-tokens --preset transport', [g.hero, g.goblin]);
      g.tick(1000);
      assert.notDeepEqual(at(left), start, 'it had moved');
      g[gone].remove();
      g.tick(980);
      assert.deepEqual(at(left), start, 'sent back when the wait ends');
      assert.match(g.lastChat(), /Swap cancelled/);
      g.tick(1199);
      assert.equal(left.get('layer'), 'gmlayer');
      g.tick(1);
      assert.equal(left.get('layer'), 'objects');
    }
  });

  test('a token sent back and then deleted too is left alone', () => {
    run('--preset transport', both());
    game.tick(1000);
    game.goblin.remove();
    game.tick(1000);
    game.hero.remove();
    game.tick(5000);
    assert.match(game.lastChat(), /Swap cancelled/);
  });

  test('a token deleted during a hidden swap sends the other back to its place and layer', () => {
    for (const wait of [600, 790]) {
      const g = createSandbox();
      g.ready();
      g.command('!swap-tokens --preset transport', [g.hero, g.goblin]);
      g.tick(wait);
      assert.equal(g.hero.get('layer'), 'gmlayer');
      g.goblin.remove();
      g.tick(5000);
      assert.equal(g.hero.get('layer'), 'objects', `deleted after ${wait} ms`);
      assert.deepEqual(at(g.hero), HERO, `deleted after ${wait} ms`);
      assert.match(g.lastChat(), /Swap cancelled/);
    }
  });

  test('a token deleted on the way cancels the swap', () => {
    run('--travel-time 2', both());
    game.tick(500);
    game.goblin.remove();
    game.tick(5000);
    assert.match(game.lastChat(), /Swap cancelled/);
    assert.equal(game.chat.filter((m) => /cancelled/.test(m.text)).length, 1);
  });

  test('a token deleted on the way, or before the last step, sends the other back', () => {
    for (const wait of [500, 2500]) {
      for (const [gone, left, start] of [
        ['goblin', 'hero', HERO],
        ['hero', 'goblin', GOBLIN],
      ]) {
        const g = createSandbox();
        g.ready();
        g.command('!swap-tokens --travel-time 2 --swap-delay 1', [g.hero, g.goblin]);
        g.tick(wait);
        assert.notDeepEqual(at(g[left]), start, 'it had moved');
        g[gone].remove();
        g.tick(5000);
        assert.deepEqual(at(g[left]), start, `${gone} deleted after ${wait} ms`);
        assert.equal(g[left].get('layer'), 'objects');
        assert.match(g.lastChat(), /Swap cancelled/);
      }
    }
  });

  test('a token deleted before the first step cancels the swap', () => {
    run('--preset transport', both());
    game.goblin.remove();
    game.tick(5000);
    assert.match(game.lastChat(), /Swap cancelled/);
    assert.equal(game.hero.get('layer'), 'objects');
  });

  test('--swap-delay waits before the swap', () => {
    run('--swap-delay 3', both());
    game.tick(2900);
    assertNotSwapped();
    game.tick(200);
    assertSwapped();
  });

  test('--instant skips the saved effects and waits', () => {
    run('--save --preset portal');
    run('--instant', both());
    assertSwapped();
    assert.equal(game.fx.length, 0);
  });

  test('options replace a preset’s values, and the card shows the look', () => {
    run('--preset portal --origin-fx burst-fire --travel-time 0', both());
    assert.match(game.allChat(), /This swap only/);
    assert.equal(game.fx[0].type, 'burst-fire');
  });

  test('a wrong effect, preset or time is refused and the rest still works', () => {
    run('--origin-fx klingon', both());
    assert.match(game.allChat(), /klingon.* does not work with --origin-fx/);
    for (const time of ['soon', '-1', '11', '1e1']) {
      game.clearChat();
      run(`--travel-time ${time}`, both());
      assert.match(game.allChat(), /--travel-time needs a number of seconds from 0 to 10/, time);
    }
  });

  test('effects Roll20 refuses do not stop the swap', () => {
    const fail = () => {
      throw new Error('no such fx');
    };
    game.sandbox.spawnFx = fail;
    game.sandbox.spawnFxBetweenPoints = fail;
    run('--preset lightning --origin-fx nova-fire', both());
    game.tick(5000);
    assertSwapped();
    assert.match(game.logs.join('\n'), /Point FX failed/);
    assert.match(game.logs.join('\n'), /Travel FX failed/);
  });

  test('options from version 1 work, with a reminder', () => {
    run('--mode beams --burst-fx nova-acid --duration 1', both());
    const chat = game.allChat();
    assert.match(chat, /--mode is an old option\. Use --preset lightning/);
    assert.match(chat, /--burst-fx is an old option\. Use --destination-fx/);
    assert.match(chat, /--duration is an old option\. Use --swap-delay/);
    game.tick(5000);
    assert.ok(game.fx.some((f) => f.type === 'nova-acid'));
    game.clearChat();
    run('--mode klingon', both());
    assert.match(game.allChat(), /beams, transport/);
  });
});

describe('swapping by name or ID', () => {
  test('the GM can use names, quoted names and IDs', () => {
    run('--token1 Hero --token2 "Goblin A"');
    assertSwapped();
    run(`--token1 ${game.hero.id} --token2 'Goblin A'`);
    assertNotSwapped();
  });

  test('players need to be allowed, all of them or by name', () => {
    const names = '--token1 Hero --token2 "Goblin A"';
    run(names, [], 'p1');
    assert.match(game.lastChat(), /You may not swap/);
    run('--token-input-access selected-users');
    run('--token-input-users Alice');
    assert.match(game.lastChat(), /by name or ID: Alice/);
    run(names, [], 'p2');
    assertNotSwapped();
    run(names, [], 'p1');
    assertSwapped();
    run('--token-input-users-remove Alice');
    assert.match(game.lastChat(), /The list is empty/);
    assert.equal(game.saved().tokenInputUsers.length, 0);
    run('--token-input-access all-players');
    run(names, [], 'p2');
    assertNotSwapped();
  });

  test('missing, unknown, shared and repeated names are refused', () => {
    run('--token1 Hero');
    assert.match(game.lastChat(), /both --token1 and --token2/);
    run('--token1 Hero --token2 Nobody');
    assert.match(game.lastChat(), /no token with the name or ID .*Nobody/);
    run('--token1 Hero --token2 Hero');
    assert.match(game.lastChat(), /two different tokens/);
    run(`--token1 Hero --token2 ${game.far.id}`);
    assert.match(game.lastChat(), /same page/);
    game.goblin.set('name', 'Hero');
    run('--token1 Hero --token2 Hero');
    assert.match(game.lastChat(), /Several tokens are called/);
  });

  test('the player list refuses names that are missing, unknown or shared', () => {
    run('--token-input-users');
    assert.match(game.lastChat(), /at least one player/);
    run('--token-input-users Alice, Zed');
    assert.match(game.lastChat(), /no player with the name or ID .*Zed/);
    game.add('player', { _displayname: 'alice' });
    run('--token-input-users Alice');
    assert.match(game.lastChat(), /Several players/);
    run('--token-input-users-remove Zed');
    assert.deepEqual([...game.saved().tokenInputUsers], []);
    run('--token-input-users p1, "Bob", p1');
    assert.deepEqual([...game.saved().tokenInputUsers], ['p1', 'p2']);
    run('--token-input-access everyone');
    assert.match(game.lastChat(), /gm-only, all-players, selected-users/);
  });
});

describe('settings and GM commands', () => {
  test('--save keeps the look without tokens, and every swap uses it', () => {
    run('--save --origin-fx nova-fire');
    assert.equal(game.saved().originFx, 'nova-fire');
    assert.match(game.allChat(), /Every swap now looks like this/);
    run('', both());
    assert.equal(game.fx.length, 2);
  });

  test('--save with tokens saves and swaps', () => {
    run('--save --travel-mode invisible', both());
    assert.equal(game.saved().travelMode, 'invisible');
    game.tick(1280);
    assertSwapped();
  });

  test('the "Use a preset" buttons save the preset and never swap', () => {
    run('--settings');
    const deck = game
      .ofType('handout')
      .find((h) => /Command Deck/.test(h.get('name')))
      .get('notes');
    const press = /!swap-tokens (--\S+(?: [\w-]+)*) \?\{[^}]*\}([^"]*)"/;
    const buttons = [game.lastChat(), deck].map((html) => {
      const at = html.indexOf('|Portal,portal');
      assert.ok(at > 0, 'the card has the button');
      const [, before, after] = press.exec(html.slice(html.lastIndexOf('href="', at)));
      return (preset) => `${before} ${preset}${after}`;
    });
    for (const button of buttons) {
      for (const selected of [[], [game.hero], both()]) {
        run('--reset-settings');
        game.clearChat();
        run(button('transport'), selected);
        assert.equal(game.saved().travelMode, 'invisible');
        assert.equal(game.saved().originFx, 'glow-magic');
        assert.match(game.allChat(), /Every swap now looks like this/);
        assert.match(game.lastChat(), /SwapTokenPositions Settings/);
        game.tick(5000);
        assertNotSwapped();
        assert.equal(game.fx.length, 0);
      }
    }
    run('--set preset klingon');
    assert.match(game.lastChat(), /klingon.* is not a value preset accepts/);
    run('--set preset none', [], 'p1');
    assert.match(game.lastChat(), /Only the GM/);
    assert.equal(game.saved().originFx, 'glow-magic');
  });

  test('--save refuses a wrong option, nothing to save, and players', () => {
    run('--save --origin-fx nova-fire --travel-time soon');
    assert.match(game.lastChat(), /Nothing was saved/);
    run('--save');
    assert.match(game.lastChat(), /Add what to save/);
    run('--save --origin-fx nova-fire', both(), 'p1');
    assert.match(game.allChat(), /Only the GM/);
    assert.equal(game.saved().originFx, 'none');
  });

  test('--set changes a setting, and --settings after it shows the card again', () => {
    run('--set travelTime 2.5 --settings');
    assert.equal(game.saved().travelTime, 2.5);
    assert.match(game.chat.at(-2).text, /Travel time is now 2\.5 s/);
    assert.match(game.lastChat(), /SwapTokenPositions Settings/);
    run('--set klingon on');
    assert.match(game.lastChat(), /Unknown setting/);
    run('--set originFx klingon');
    assert.match(game.lastChat(), /is not a value originFx accepts/);
    run('--set travelTime');
    assert.match(game.lastChat(), /is not a value travelTime accepts/);
  });

  test('the settings card lists chosen players once that access is on', () => {
    run('--show-settings');
    assert.doesNotMatch(game.lastChat(), /Chosen players</);
    run('--set tokenInputAccess selected-users --settings');
    assert.match(game.lastChat(), /--token-input-users \?\{/);
    assert.match(game.lastChat(), /Nobody/);
  });

  test('--check-settings reports damage and --reset-settings repairs it', () => {
    run('--check-settings');
    assert.match(game.lastChat(), /All settings are valid/);
    Object.assign(game.saved(), { travelTime: 'x', tokenInputUsers: [''] });
    run('--check-settings');
    assert.match(game.lastChat(), /travelTime, tokenInputUsers|tokenInputUsers, travelTime/);
    run('--reset-settings');
    assert.match(game.allChat(), /back to their defaults/);
    run('--check-settings');
    assert.match(game.lastChat(), /All settings are valid/);
  });

  test('--install-macro makes one macro that everyone can see', () => {
    run('--install-macro');
    run('--install-macro');
    const macros = game.ofType('macro');
    assert.equal(macros.length, 1);
    assert.equal(macros[0].get('visibleto'), 'all');
    assert.equal(macros[0].get('action'), '!swap-tokens');
    assert.match(game.lastChat(), /already a macro/);
  });

  test('players get the menu and help without the GM parts, and no GM commands', () => {
    run('--menu');
    assert.match(game.lastChat(), /--install-macro/);
    run('--help');
    assert.match(game.lastChat(), /--reset-settings/);
    assert.match(game.lastChat(), /journal\.roll20\.net/);
    run('--menu', [], 'p1');
    assert.doesNotMatch(game.lastChat(), /--settings|--install-macro/);
    run('--help', [], 'p1');
    assert.doesNotMatch(game.lastChat(), /--reset-settings|journal\.roll20\.net/);
    for (const option of ['--settings', '--set language fr', '--reset-settings']) {
      run(option, [], 'p1');
      assert.match(game.lastChat(), /Only the GM/, option);
    }
    assert.equal(game.saved().language, 'en-US');
  });

  test('the Mod rebuilds its state when another script deletes it', () => {
    delete game.sandbox.state.SwapTokenPositions;
    run('', both());
    assertSwapped();
    assert.equal(game.saved().language, 'en-US');
  });
});
