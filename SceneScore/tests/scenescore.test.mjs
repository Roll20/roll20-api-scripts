// Drives the built Mod in a stand-in for the Roll20 sandbox.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { createGame } from './roll20-stub.mjs';

/** Makes a playlist and adds sounds: ["mood 12", "element 34"]. Returns its ID. */
function playlist(game, kind, name, sounds = []) {
  game.run(`new ${kind} ${name}`);
  const { id } = game.saved.playlists.at(-1);
  sounds.forEach((sound) => game.run(`add ${id} ${sound}`));
  return id;
}

/** Compares values from inside the sandbox, whose arrays are of another kind. */
const same = (actual, wanted) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), wanted);

const token = (game, attrs = {}) =>
  game.add('graphic', {
    layer: 'objects',
    pageid: 'page1',
    left: 0,
    top: 0,
    width: 70,
    height: 70,
    ...attrs,
  });

const turns = (...list) =>
  JSON.stringify(list.map((t) => (typeof t === 'object' ? t : { id: t, pr: 10 })));

/** A connected game with music for page 1, page 2 and combat. */
function musicGame() {
  const game = createGame();
  game.connect();
  const market = playlist(game, 'background', 'Market', ['mood 1', 'element 11']);
  const druids = playlist(game, 'background', 'Druids', ['mood 2']);
  const battle = playlist(game, 'background', 'Battle', ['mood 3']);
  game.run(`trigger add page ${market} page=here`);
  game.saved.triggers.push({
    ...game.saved.triggers[0],
    id: 'tx',
    playlist: druids,
    page: 'page2',
  });
  game.run(`trigger add combat ${battle}`);
  return { game, market, druids, battle };
}

// ------------------------------------------------------------------ background music

test('page music plays, and swaps when the players move', () => {
  const { game } = musicGame();
  assert.deepEqual(game.orders().slice(-2), ['play mood 1 100 loop', 'play element 11 100 loop']);
  const from = game.chat.length;
  game.campaign({ playerpageid: 'page2' });
  // The new mood takes over from the old one, so only the element is stopped.
  assert.deepEqual(game.orders(from), ['stop element 11 100 loop', 'play mood 2 100 loop']);
});

test('combat music takes over from the page, then gives it back', () => {
  const { game } = musicGame();
  let from = game.chat.length;
  game.campaign({ initiativepage: 'page1' });
  assert.deepEqual(game.orders(from).at(-1), 'play mood 3 100 loop');
  from = game.chat.length;
  game.campaign({ initiativepage: false });
  assert.deepEqual(game.orders(from), ['play mood 1 100 loop', 'play element 11 100 loop']);
});

test('a page with no music is silent', () => {
  const { game } = musicGame();
  game.add('page', { _id: 'page3', name: 'Empty' });
  const from = game.chat.length;
  game.campaign({ playerpageid: 'page3' });
  assert.deepEqual(game.orders(from), ['stop mood 1 100 loop', 'stop element 11 100 loop']);
});

test('sounds in both playlists carry on without restarting', () => {
  const { game, druids } = musicGame();
  game.run(`add ${druids} element 11`);
  const shared = game.saved.playlists[1].sounds[1];
  game.run(`sound ${druids} ${shared.id} volume 40`);
  const from = game.chat.length;
  game.campaign({ playerpageid: 'page2' });
  assert.deepEqual(game.orders(from), ['play mood 2 100 loop', 'volume element 11 40 loop']);
});

test("the GM's own choice wins until given back", () => {
  const { game, druids } = musicGame();
  game.run('play druids');
  assert.equal(game.saved.playing.scene.playlist, druids);
  const from = game.chat.length;
  game.campaign({ initiativepage: 'page1' });
  assert.deepEqual(game.orders(from), []);
  game.run('auto');
  assert.deepEqual(game.orders(from), ['play mood 3 100 loop']);
});

test('stopping music keeps its trigger quiet until it next starts', () => {
  const { game, market } = musicGame();
  game.run('stop market');
  assert.equal(game.saved.playing.scene.playlist, '');
  game.wait(3000);
  game.run('status');
  assert.equal(game.saved.playing.scene.playlist, '');
  game.campaign({ playerpageid: 'page2' });
  game.campaign({ playerpageid: 'page1' });
  assert.equal(game.saved.playing.scene.playlist, market);
});

test('stop all stops everything and stays stopped', () => {
  const { game } = musicGame();
  game.add('jukeboxtrack', { _id: 'tr1', title: 'Rain', playing: false });
  game.add('jukeboxtrack', { _id: 'tr2', title: 'Mine', playing: true });
  playlist(game, 'effect', 'Weather', ['jukebox Rain']);
  game.run('play weather');
  assert.deepEqual(game.jukebox(), ['Rain', 'Mine']);
  const from = game.chat.length;
  game.run('stopall');
  assert.deepEqual(game.orders(from), ['stopall']);
  assert.deepEqual(game.jukebox(), ['Mine'], 'the GM’s own track is left alone');
  game.wait(5000);
  assert.equal(game.saved.playing.scene.playlist, '');
});

test('pausing leaves the music and ignores the game; resuming catches up', () => {
  const { game, market, battle } = musicGame();
  game.run('pause');
  game.campaign({ initiativepage: 'page1' });
  assert.equal(game.saved.playing.scene.playlist, market);
  game.run('resume');
  assert.equal(game.saved.playing.scene.playlist, battle);
});

test('changes made by another Mod are noticed within a second', () => {
  const { game, druids } = musicGame();
  game.campaign({ playerpageid: 'page2' }, { silent: true });
  game.wait(1000);
  assert.equal(game.saved.playing.scene.playlist, druids);
});

test('deleting a playlist stops it and removes its triggers', () => {
  const { game, market } = musicGame();
  game.run(`playlist ${market} delete no`);
  assert.equal(game.saved.playlists.length, 3);
  game.run(`playlist ${market} delete yes`);
  assert.equal(game.saved.playlists.length, 2);
  assert.equal(game.saved.triggers.length, 2);
  assert.equal(game.saved.playing.scene.playlist, '');
});

// ------------------------------------------------------------------ connecting and restarting

test('background music waits for the extension; effects are not played late', () => {
  const game = createGame();
  const calm = playlist(game, 'background', 'Calm', ['mood 5']);
  playlist(game, 'effect', 'Bang', ['element 6']);
  game.run(`trigger add page ${calm} page=here`);
  game.run('play bang');
  assert.match(game.said(), /not connected/);
  assert.deepEqual(game.orders(), []);
  game.connect();
  assert.deepEqual(game.orders(), ['play mood 5 100 loop']);
  const from = game.chat.length;
  game.connect();
  assert.deepEqual(game.orders(from), [], 'a page reload restarts nothing');
});

test('after a restart, what was left is stopped, then started afresh', () => {
  const { game } = musicGame();
  playlist(game, 'effect', 'Bang', ['element 6']);
  game.run('play bang');
  const again = game.restart();
  assert.deepEqual(again.orders(), []);
  again.connect();
  assert.deepEqual(again.orders(), [
    'stop mood 1',
    'stop element 11',
    'stop element 6',
    'play mood 1 100 loop',
    'play element 11 100 loop',
  ]);
});

test('a restart stops music for a page the players have left', () => {
  const { game } = musicGame();
  game.objects.get('campaign').set('playerpageid', 'page2');
  const again = game.restart();
  again.connect();
  assert.deepEqual(again.orders(), ['stop mood 1', 'stop element 11', 'play mood 2 100 loop']);
});

test('a restart leaves a playing Jukebox track alone, and starts one that has stopped', () => {
  const game = createGame();
  const track = game.add('jukeboxtrack', { _id: 'tr1', title: 'Rain', playing: false });
  const rain = playlist(game, 'background', 'Rain', ['jukebox rain']);
  game.run(`playlist ${rain} volume 50`);
  game.run(`trigger add page ${rain} page=here`);
  assert.deepEqual([track.attrs.playing, track.attrs.volume, track.attrs.loop], [true, 50, true]);
  let writes = 0;
  const { set } = track;
  track.set = function count(...args) {
    writes += 1;
    return set.apply(this, args);
  };
  game.restart();
  assert.equal(writes, 0);
  track.attrs.softstop = true;
  game.restart();
  assert.equal(track.attrs.softstop, false);
});

test('effects that start while the sandbox was away are not played', () => {
  const { game } = musicGame();
  const bell = playlist(game, 'effect', 'Bell', ['element 9']);
  game.run(`trigger add combat ${bell}`);
  game.objects.get('campaign').set('initiativepage', 'page1');
  const again = game.restart();
  again.connect();
  assert.ok(!again.orders().some((o) => o.includes('element 9')));
});

// ------------------------------------------------------------------ playlists and volumes

test('volumes multiply, and change while playing', () => {
  const { game, market } = musicGame();
  const [, element] = game.saved.playlists[0].sounds;
  let from = game.chat.length;
  game.run(`sound ${market} ${element.id} volume 50`);
  assert.deepEqual(game.orders(from), ['volume element 11 50 loop']);
  from = game.chat.length;
  game.run(`playlist ${market} volume 50`);
  assert.deepEqual(game.orders(from), ['volume mood 1 50 loop', 'volume element 11 25 loop']);
  from = game.chat.length;
  game.run(`sound ${market} ${element.id} loop off`);
  assert.deepEqual(game.orders(from), ['loop element 11 25 once']);
});

test('one sound can be stopped, played and removed', () => {
  const { game, market } = musicGame();
  const [, element] = game.saved.playlists[0].sounds;
  const from = game.chat.length;
  game.run(`sound ${market} ${element.id} stop`);
  game.run(`sound ${market} ${element.id} play`);
  game.run(`sound ${market} ${element.id} remove`);
  assert.deepEqual(game.orders(from), [
    'stop element 11 100 loop',
    'play element 11 100 loop',
    'stop element 11 100 loop',
  ]);
  assert.equal(game.saved.playlists[0].sounds.length, 1);
});

test('a playlist can play one sound at random, never the same twice running', () => {
  const game = createGame();
  game.connect();
  const cries = playlist(game, 'effect', 'Cries', ['element 1', 'element 2', 'element 3']);
  game.run(`playlist ${cries} pick one`);
  game.random.next = 1;
  const from = game.chat.length;
  for (let i = 0; i < 4; i += 1) {
    game.run('play cries');
    game.wait(1000);
  }
  assert.deepEqual(
    game.orders(from).map((o) => o.split(' ')[2]),
    ['1', '2', '1', '2']
  );
});

test('bad input is explained and changes nothing', () => {
  const game = createGame();
  const p = playlist(game, 'background', 'Calm', ['mood 5']);
  const cases = [
    ['new loud Thing', /new background or new effect/],
    ['new effect calm', /already a playlist/],
    [`add ${p} mood 6`, /one mood at a time/],
    [`add ${p} mood 5`, /already in this playlist/],
    [`add ${p} element abc`, /not a Syrinscape ID/],
    [`add ${p} jukebox Nothing`, /no Jukebox track/],
    [`add ${p} youtube https://example.com/watch?v=abcdefghijk`, /not a link to a YouTube/],
    [`add ${p} spotify 1`, /mood, element, jukebox or youtube/],
    [`playlist ${p} volume loud`, /cannot be used/],
    [`playlist ${p} constructor x`, /cannot be used/],
    [`sound ${p} s99 play`, /no longer in the playlist/],
    ['play nothing', /no playlist called/],
    ['trigger t99', /no longer exists/],
    [`trigger add nonsense ${p}`, /not a kind of trigger/],
    [`trigger add page ${p}`, /needs a page/],
    [`trigger add text ${p}`, /needs some words/],
    [`trigger add area ${p}`, /marks the area/],
    [`trigger add turn ${p} who=selected`, /Select the creature/],
    [`trigger add door ${p} door=last`, /Open or close the door/],
    ['link https://example.com', /not a Syrinscape players/],
    ['link', /No players’ link/],
    ['volume 50', /not connected/],
    ['set hpBar 7', /Cannot set/],
    ['constructor', /Unknown SceneScore command/],
  ];
  const before = JSON.stringify([game.saved.playlists, game.saved.triggers]);
  for (const [command, expected] of cases) {
    const from = game.chat.length;
    game.run(command);
    assert.match(game.said(from), expected, command);
  }
  assert.equal(JSON.stringify([game.saved.playlists, game.saved.triggers]), before);
  assert.deepEqual(
    game.logs.filter((l) => l.includes('Error')),
    []
  );
});

test('names cannot carry Roll20 code into chat', () => {
  const game = createGame();
  const id = playlist(game, 'background', '[[1d20]] @{Bad|hp} <b>x</b> %{a|b}');
  assert.doesNotMatch(game.saved.playlists[0].name, /[[\]{}|@%<>]/);
  game.run(`playlist ${id}`);
  assert.doesNotMatch(game.said(), /\[\[/);
});

// ------------------------------------------------------------------ triggers that happen

/** A connected game with an effect, "element 7", on one trigger. */
function effectGame(type, params = '', options = {}) {
  const game = createGame();
  game.connect();
  const id = playlist(game, 'effect', 'Bang', ['element 7']);
  game.run(`trigger add ${type} ${id} ${params}`, options);
  let from = game.chat.length;
  return {
    game,
    trigger: game.saved.triggers[0],
    /** How many times it has played since last asked. */
    plays() {
      const count = game.orders(from).filter((o) => o.startsWith('play element 7')).length;
      from = game.chat.length;
      return count;
    },
  };
}

test('dropping to 0 HP plays once for a group, and not for hidden tokens', () => {
  const { game, plays } = effectGame('death');
  const goblins = [1, 2, 3].map((n) => token(game, { name: `Goblin ${n}`, bar1_value: 7 }));
  goblins.forEach((g) => game.change(g, { bar1_value: 0 }));
  assert.equal(plays(), 1);
  game.wait(5000);
  game.change(goblins[0], { bar1_value: -3 });
  assert.equal(plays(), 0, 'it was down already');
  const hidden = token(game, { layer: 'gmlayer', bar1_value: 5 });
  game.change(hidden, { bar1_value: 0 });
  assert.equal(plays(), 0);
  game.change(token(game, { bar1_value: '' }), { bar1_value: 0 });
  assert.equal(plays(), 0, 'a bar being set up is not a death');
});

/** Another Mod that, like DeathTracker, moves the dead to another layer before SceneScore hears. */
const undertaker = (layer) => `on('change:graphic', (token, prev) => {
  if (prev.bar1_value > 0 && token.get('bar1_value') <= 0) { token.set('layer', '${layer}'); }
});`;

test('a death is heard when DeathTracker moves the body first, but not for hidden tokens', () => {
  for (const layer of ['map', 'gmlayer']) {
    const game = createGame({ before: undertaker(layer) });
    game.connect();
    game.run('set cooldown 0');
    const bang = playlist(game, 'effect', 'Bang', ['element 7']);
    const crunch = playlist(game, 'effect', 'Crunch', ['element 8']);
    const thud = playlist(game, 'effect', 'Thud', ['element 9']);
    game.run(`trigger add death ${bang} name=Goblin`);
    game.run(`trigger add damage ${crunch} amount=5`);
    const area = token(game, { width: 700, height: 700, layer: 'gmlayer' });
    game.run(`trigger add leave ${thud} name=Goblin`, { selected: area });
    const goblin = token(game, { name: 'Goblin 1', bar1_value: 7 });
    const hidden = token(game, { name: 'Goblin 2', bar1_value: 7, layer: 'gmlayer' });
    game.change(goblin, { left: 10 });
    const from = game.chat.length;
    game.change(hidden, { bar1_value: 0 });
    assert.deepEqual(game.orders(from), [], 'it was hidden before the hit');
    game.change(goblin, { bar1_value: 0 });
    assert.equal(goblin.get('layer'), layer);
    // Leaving the token layer still counts as leaving the area.
    assert.deepEqual(game.orders(from), ['play element 7 100 once', 'play element 9 100 once']);
  }
});

test('healing, damage and who they are about', () => {
  const { game, plays } = effectGame('revive', 'who=players');
  const hero = token(game, { represents: 'hero', bar1_value: 0 });
  const boss = token(game, { represents: 'boss', bar1_value: 0 });
  game.change(boss, { bar1_value: 9 });
  assert.equal(plays(), 0);
  game.change(hero, { bar1_value: 9 });
  assert.equal(plays(), 1);

  const hit = effectGame('damage', 'amount=20 name=Winter King');
  const king = token(hit.game, { name: 'Winter King', bar1_value: 100 });
  hit.game.change(king, { bar1_value: 81 });
  assert.equal(hit.plays(), 0);
  hit.game.change(king, { bar1_value: 61 });
  assert.equal(hit.plays(), 1);
});

test('the bar with hit points can be changed', () => {
  const { game, plays } = effectGame('death');
  game.run('set hpBar 3');
  const goblin = token(game, { bar1_value: 7, bar3_value: 7 });
  game.change(goblin, { bar1_value: 0 });
  assert.equal(plays(), 0);
  game.change(goblin, { bar3_value: 0 });
  assert.equal(plays(), 1);
});

test('damage from TokenMod is noticed, and is not counted twice', () => {
  const told = [];
  // With const, as the real TokenMod is: globalThis does not have it.
  const game = createGame({
    globals: { told },
    before: 'const TokenMod = { ObserveTokenChange: (fn) => told.push(fn) };',
  });
  game.connect();
  game.run('set cooldown 0');
  const id = playlist(game, 'effect', 'Bang', ['element 7']);
  game.run(`trigger add death ${id}`);
  game.wait(1000);
  const goblin = token(game, { bar1_value: 0 });
  const from = game.chat.length;
  assert.equal(told.length, 1);
  const [tell] = told;
  tell(goblin, { bar1_value: 7 });
  tell(goblin, { bar1_value: 7 });
  assert.equal(game.orders(from).length, 1);
});

test('natural 20s and 1s, using the die that counts', () => {
  const roll = (...values) => ({
    results: { rolls: [{ type: 'R', sides: 20, results: values.map((v) => ({ v })) }] },
  });
  const attack = (mode, a, b) => ({
    rolltemplate: 'atk',
    content: `{{name=Sword}} {{${mode}=1}} {{r1=$[[0]]}} {{r2=$[[1]]}}`,
    inlinerolls: [roll(a), roll(b)],
  });
  const { game, plays } = effectGame('crit');
  const cases = [
    [attack('normal', 20, 5), 1],
    [attack('always', 5, 20), 0],
    [attack('advantage', 5, 20), 1],
    [attack('disadvantage', 5, 20), 0],
    [{ content: 'I roll $[[0]]', inlinerolls: [roll(20)] }, 1],
    [{ type: 'rollresult', content: JSON.stringify(roll(20).results) }, 1],
    [{ type: 'gmrollresult', content: JSON.stringify(roll(20).results) }, 0],
    [{ type: 'whisper', inlinerolls: [roll(20)] }, 0],
    [
      {
        inlinerolls: [
          { results: { rolls: [{ sides: 20, results: [{ v: 20, d: true }, { v: 4 }] }] } },
        ],
      },
      0,
    ],
    [{ inlinerolls: [{ results: { rolls: [{ sides: 100, results: [{ v: 20 }] }] } }] }, 0],
  ];
  for (const [msg, expected] of cases) {
    game.wait(5000);
    game.talk(msg);
    assert.equal(plays(), expected, JSON.stringify(msg));
  }
  const fumble = effectGame('fumble', 'who=players');
  fumble.game.talk({ inlinerolls: [roll(1)], playerid: 'gm1' });
  assert.equal(fumble.plays(), 0);
  fumble.game.talk({ inlinerolls: [roll(1)] });
  assert.equal(fumble.plays(), 1);
});

test('rolls from the D&D 2024 sheet, which have a shape of their own', () => {
  // As Roll20 sends them: the die that advantage drops has `d`.
  const roll = (results, more = {}) => ({
    type: 'advancedroll',
    who: 'Steve (GM)',
    characterId: 'hero',
    rolledByCharacterId: 'hero',
    secret: false,
    secrecy: 'public',
    content: '<rolltemplate class="dnd-2024"><div>Athletics Check</div></rolltemplate>',
    rolls: {
      Base: {
        expression: '1d20',
        results: {
          resultType: 'sum',
          rolls: [
            { dice: results.length, results, sides: 20, type: 'R' },
            { expr: '+3', type: 'M' },
          ],
          total: 20,
          type: 'V',
        },
      },
    },
    ...more,
  });
  const { game, plays } = effectGame('crit', 'name=Seraphina');
  game.sandbox.getObj('character', 'hero').set('name', 'Seraphina Tealeaf');
  const dropped = { d: true, v: 20 };
  const cases = [
    [roll([{ v: 20 }]), 1],
    [roll([{ v: 19 }]), 0],
    [roll([{ v: 20 }, { d: true, v: 3 }]), 1],
    [roll([dropped, { v: 3 }]), 0],
    [roll([{ v: 20 }], { whisper: 'gm', targetID: 'gm1' }), 0],
    [roll([{ v: 20 }], { secret: true }), 0],
    [roll([{ v: 20 }], { secrecy: 'gm' }), 0],
    [roll([{ v: 20 }], { characterId: 'other', rolledByCharacterId: 'other' }), 0],
  ];
  for (const [msg, expected] of cases) {
    game.wait(5000);
    game.talk(msg);
    assert.equal(plays(), expected, JSON.stringify(msg));
  }
  const text = effectGame('text', 'text=athletics');
  text.game.talk(roll([{ v: 4 }], { whisper: 'gm' }));
  assert.equal(text.plays(), 0, 'a whispered roll stays secret');
  text.game.talk(roll([{ v: 4 }]));
  assert.equal(text.plays(), 1);
});

test('chat text is matched as whole words, in templates too', () => {
  const { game, plays } = effectGame('text', 'text=fire bolt');
  const cases = [
    ['I cast Fire Bolt!', 1],
    ['the campfire bolted', 0],
    ['{{name=Fire Bolt}} {{desc=x}}', 1],
    ['<b>fire</b> bolt', 1],
  ];
  for (const [content, expected] of cases) {
    game.wait(5000);
    game.talk({ content });
    assert.equal(plays(), expected, content);
  }
  game.wait(5000);
  game.talk({ content: 'fire bolt', type: 'whisper' });
  assert.equal(plays(), 0, 'whispers are secret');
  game.talk({ content: 'fire bolt', who: 'SceneScore' });
  assert.equal(plays(), 0, 'its own messages do not count');
});

test('doors: any, or the last one moved', () => {
  const { game, plays } = effectGame('door', 'moves=opens');
  const door = game.add('door', { pageid: 'page1', isOpen: false });
  const other = game.add('door', { pageid: 'page1', isOpen: false });
  game.change(door, { isOpen: true });
  assert.equal(plays(), 1);
  game.wait(5000);
  game.change(door, { isOpen: false });
  game.change(door, { x: 5 });
  assert.equal(plays(), 0);
  game.run(`trigger add door ${game.saved.playlists[0].id} moves=closes door=last`);
  assert.equal(game.saved.triggers[1].door, door.id);
  game.change(other, { isOpen: true });
  plays();
  game.wait(5000);
  game.change(other, { isOpen: false });
  assert.equal(plays(), 0);
});

test('areas: music while a player is inside, and an effect on leaving', () => {
  const game = createGame();
  game.connect();
  const shrine = playlist(game, 'background', 'Shrine', ['mood 8']);
  const bell = playlist(game, 'effect', 'Bell', ['element 9']);
  const area = token(game, { left: 500, top: 500, width: 200, height: 200, layer: 'gmlayer' });
  game.run(`trigger add area ${shrine}`, { selected: area });
  game.run(`trigger add leave ${bell}`, { selected: area });
  const hero = token(game, { represents: 'hero' });
  const boss = token(game, { represents: 'boss' });
  const from = game.chat.length;
  game.change(boss, { left: 500, top: 500 });
  assert.deepEqual(game.orders(from), []);
  game.change(hero, { left: 590, top: 410 });
  assert.deepEqual(game.orders(from), ['play mood 8 100 loop']);
  game.change(hero, { left: 700 });
  assert.deepEqual(game.orders(from).slice(1).sort(), [
    'play element 9 100 once',
    'stop mood 8 100 loop',
  ]);
});

test('an area is quiet unless the players, or a split player, are on its page', () => {
  const { game, market, druids } = musicGame();
  const shrine = playlist(game, 'background', 'Shrine', ['mood 8']);
  const area = token(game, { left: 500, top: 500, width: 200, height: 200, layer: 'gmlayer' });
  game.run(`trigger add area ${shrine}`, { selected: area });
  const hero = token(game, { represents: 'hero' });
  const plays = () => game.saved.playing.scene.playlist;
  assert.equal(plays(), market);
  game.change(hero, { left: 500, top: 500 });
  assert.equal(plays(), shrine);
  game.campaign({ playerpageid: 'page2' });
  assert.equal(plays(), druids, 'a token left behind keeps nothing playing');
  game.campaign({ playerspecificpages: { p1: 'page1' } });
  assert.equal(plays(), shrine);
  game.campaign({ playerspecificpages: false });
  assert.equal(plays(), druids);
  game.campaign({ playerpageid: 'page1' });
  assert.equal(plays(), shrine);
  area.remove();
  game.campaign({ playerspecificpages: { p1: 'page1' } });
  assert.equal(plays(), market, 'its area has been deleted');
});

test("a creature's turn has its own music, by token, name or tracker entry", () => {
  const { game, battle } = musicGame();
  const king = token(game, { name: 'Winter King', represents: 'boss' });
  const hero = token(game, { name: 'Hero', represents: 'hero' });
  const theme = playlist(game, 'background', 'King', ['mood 4']);
  game.run(`trigger add turn ${theme} who=selected`, { selected: king });
  game.campaign({ initiativepage: 'page1', turnorder: turns(hero.id, king.id) });
  assert.equal(game.saved.playing.scene.playlist, battle);
  game.campaign({ turnorder: turns(king.id, hero.id) });
  assert.equal(game.saved.playing.scene.playlist, theme);
  game.campaign({ turnorder: turns(hero.id, king.id) });
  assert.equal(game.saved.playing.scene.playlist, battle);
  game.run(`trigger add turn ${theme} name=Lair action`);
  game.campaign({ turnorder: turns({ id: '-1', custom: 'Lair Action', pr: 20 }, hero.id) });
  assert.equal(game.saved.playing.scene.playlist, theme);
});

test('new rounds, with and without a round counter', () => {
  const { game, plays } = effectGame('round');
  const [a, b, c] = ['a', 'b', 'c'].map((name) => token(game, { name }).id);
  const order = (...list) => {
    game.wait(5000);
    game.campaign({ initiativepage: 'page1', turnorder: turns(...list) });
    return plays();
  };
  assert.equal(order(b, a, c), 0);
  assert.equal(order(a, b, c), 0, 'sorted, not advanced');
  assert.equal(order(b, c, a), 0);
  assert.equal(order(c, a, b), 0);
  assert.equal(order(a, b, c), 1);
  assert.equal(order(b, c), 0, 'the first creature has gone');
  assert.equal(order(c, b), 0);
  assert.equal(order(b, c), 1);
  game.campaign({ initiativepage: false });
  const round = (pr) => ({ id: '-1', custom: 'Round', formula: '+1', pr });
  assert.equal(order(a, round(1)), 0);
  assert.equal(order(round(2), a), 1);
  assert.equal(order(a, round(2)), 0);
});

test('a split party plays its page’s music', () => {
  const game = createGame();
  game.connect();
  const id = playlist(game, 'background', 'Cellar', ['mood 6']);
  game.objects.get('gm1').set('_lastpage', 'page2');
  game.run(`trigger add split ${id} page=here`);
  game.campaign({ playerspecificpages: { p1: 'page2' } });
  assert.equal(game.saved.playing.scene.playlist, id);
  game.campaign({ playerspecificpages: false });
  assert.equal(game.saved.playing.scene.playlist, '');
});

test('triggers can be turned off, limited, tested and deleted', () => {
  const { game, trigger, plays } = effectGame('death', 'who=any');
  const kill = () => {
    game.wait(5000);
    game.change(token(game, { bar1_value: 5 }), { bar1_value: 0 });
    return plays();
  };
  assert.equal(kill(), 1);
  game.run(`trigger ${trigger.id} on off`);
  assert.equal(kill(), 0);
  game.run(`trigger ${trigger.id} on on`);
  game.objects.get('gm1').set('_lastpage', 'page2');
  game.run(`trigger ${trigger.id} page here`);
  assert.equal(kill(), 0, 'only on page 2');
  game.run(`trigger ${trigger.id} page any`);
  game.run(`trigger ${trigger.id} chance 30`);
  game.random.next = 31;
  assert.equal(kill(), 0);
  game.random.next = 30;
  assert.equal(kill(), 1);
  game.run(`trigger ${trigger.id} cooldown 60`);
  assert.equal(kill(), 0, 'still waiting');
  game.run(`trigger ${trigger.id} test`);
  assert.equal(plays(), 1);
  game.run('pause');
  game.wait(60000);
  assert.equal(kill(), 0, 'paused');
  game.run('resume');
  game.run(`trigger ${trigger.id} delete`);
  assert.equal(kill(), 0);
});

test('at most six effects start in a second', () => {
  const { game, trigger, plays } = effectGame('death');
  game.run(`trigger ${trigger.id} cooldown 0`);
  plays();
  for (let i = 0; i < 20; i += 1) {
    game.change(token(game, { bar1_value: 5 }), { bar1_value: 0 });
  }
  assert.equal(plays(), 6);
});

test('a looping effect ends with its trigger', () => {
  const { game } = effectGame('combat');
  const [sound] = game.saved.playlists[0].sounds;
  game.run(`sound ${game.saved.playlists[0].id} ${sound.id} loop on`);
  const from = game.chat.length;
  game.campaign({ initiativepage: 'page1' });
  game.campaign({ initiativepage: false });
  assert.deepEqual(game.orders(from), ['play element 7 100 loop', 'stop element 7 100 loop']);
});

// ------------------------------------------------------------------ YouTube and players

const VIDEO = 'https://www.youtube.com/watch?v=abcdefghijk';

test('YouTube plays for everyone, with a link for players without the extension', () => {
  const game = createGame();
  playlist(game, 'background', 'Film', [`youtube ${VIDEO} Winter Storm`]);
  game.run('play film');
  const [[, , , action, video, , loop, volume]] = game.tubes();
  assert.deepEqual([action, video, loop, volume], ['play', 'abcdefghijk', '1', '100']);
  const message = game.chat.find((c) => c.text.includes('SCENESCORETUBE'));
  assert.ok(!message.text.startsWith('/w'));
  assert.match(
    message.text,
    /href="https:\/\/www\.youtube\.com\/watch\?v=abcdefghijk"[^>]*>Winter Storm</
  );

  game.wait(30000);
  const from = game.chat.length;
  game.run('ext link', { playerid: 'p1' });
  assert.match(game.chat[from].text, /^\/w "Ada"/);
  assert.equal(game.tubes(from)[0].at(-1), '30', 'a late joiner starts 30 seconds in');

  game.run('stop film');
  assert.equal(game.tubes().at(-1)[3], 'stop');
});

test('an effect’s video gives way to the music’s video afterwards', () => {
  const game = createGame();
  playlist(game, 'background', 'Film', [`youtube ${VIDEO}`]);
  playlist(game, 'effect', 'Clip', ['youtube https://youtu.be/zyxwvutsrqp']);
  game.run('play film');
  game.run('play clip');
  assert.equal(game.saved.playing.tube.video, 'zyxwvutsrqp');
  game.run('ext ended youtube zyxwvutsrqp/');
  assert.equal(game.saved.playing.tube.video, 'abcdefghijk');
});

test('moving the video’s volume slider tells everyone once', () => {
  const game = createGame();
  const id = playlist(game, 'background', 'Film', [`youtube ${VIDEO}`]);
  game.run('play film');
  const from = game.chat.length;
  [90, 70, 50].forEach((v) => game.run(`playlist ${id} volume ${v}`));
  game.wait(2000);
  assert.deepEqual(
    game.tubes(from).map((t) => [t[3], t[7]]),
    [['volume', '50']]
  );
});

test('the players’ link is sent to everyone and to players who ask', () => {
  const game = createGame();
  const from = game.chat.length;
  game.run('link https://app.syrinscape.com/abc-123/player/');
  const sent = game.chat.slice(from).find((c) => c.text.includes('SCENESCORELINK|1|abc-123<'));
  assert.ok(sent.archived && !sent.text.startsWith('/w'));
  const asked = game.chat.length;
  game.run('ext link', { playerid: 'p1' });
  assert.match(game.chat[asked].text, /^\/w "Ada".*SCENESCORELINK\|1\|abc-123</);
  game.run('link off');
  assert.equal(game.saved.session, '');
});

test('a player who asks is answered even when there is nothing to join', () => {
  const game = createGame();
  const from = game.chat.length;
  game.run('ext link', { playerid: 'p1' });
  assert.equal(game.chat.length, from + 1);
  assert.match(game.chat[from].text, /^\/w "Ada".*SCENESCORELINK\|1\|</);
});

test('players can use no other command', () => {
  const { game } = musicGame();
  const before = JSON.stringify(game.saved);
  for (const command of ['stopall', '']) {
    const from = game.chat.length;
    game.run(command, { playerid: 'p1' });
    assert.match(game.chat[from].text, /^\/w "Ada"/);
  }
  // A player's extension says hello too, and must not fill their chat with errors.
  for (const command of ['ext hello 1', 'ext do stopall', 'ext ended mood 1']) {
    const from = game.chat.length;
    game.run(command, { playerid: 'p1' });
    assert.equal(game.chat.length, from);
  }
  assert.equal(JSON.stringify(game.saved), before);
});

// ------------------------------------------------------------------ delays

test('a delayed sound starts later, and not after its playlist has stopped', () => {
  const game = createGame();
  game.connect();
  game.add('jukeboxtrack', { _id: 'tr1', title: 'Thunder', playing: false });
  const storm = playlist(game, 'effect', 'Storm', ['element 5', 'element 6', 'jukebox Thunder']);
  const [, second, thunder] = game.saved.playlists[0].sounds;
  game.run(`sound ${storm} ${second.id} delay 3`);
  game.run(`sound ${storm} ${thunder.id} delay 5`);
  let from = game.chat.length;
  game.run('play storm');
  assert.deepEqual(game.orders(from), ['play element 5 100 once']);
  game.wait(400);
  assert.ok(game.panel('now').over[1].due, 'the panel can say that it starts later');
  game.wait(3000);
  assert.deepEqual(game.orders(from).at(-1), 'play element 6 100 once');
  assert.deepEqual(game.jukebox(), []);
  game.wait(2000);
  assert.deepEqual(game.jukebox(), ['Thunder']);

  game.run('stopall');
  from = game.chat.length;
  game.run('play storm');
  game.wait(1000);
  game.run('stop storm');
  game.wait(10_000);
  assert.deepEqual(game.orders(from), ['play element 5 100 once', 'stop element 5 100 once']);
  assert.deepEqual(game.jukebox(), []);
  // Its own button plays it at once.
  from = game.chat.length;
  game.run(`sound ${storm} ${second.id} play`);
  assert.deepEqual(game.orders(from), ['play element 6 100 once']);
  game.run(`sound ${storm} ${second.id} delay soon`);
  assert.match(game.said(from), /"soon" cannot be used/);
});

test('delays in background music survive changes and restarts', () => {
  const { game, market, battle } = musicGame();
  const [mood, bells] = game.saved.playlists[0].sounds;
  game.run('stopall');
  game.run(`sound ${market} ${mood.id} delay 4`);
  game.run(`sound ${market} ${bells.id} delay 8`);
  game.run(`play ${battle}`);
  let from = game.chat.length;
  game.run(`play ${market}`);
  // The new mood is not there yet to take over, so the old one is stopped.
  assert.deepEqual(game.orders(from), ['stop mood 3 100 loop']);
  game.run(`playlist ${market} volume 50`);
  game.wait(4000);
  assert.deepEqual(game.orders(from).slice(1), ['play mood 1 50 loop']);
  const again = game.restart();
  from = again.chat.length;
  again.connect();
  assert.deepEqual(again.orders(from), ['stop mood 1', 'play mood 1 50 loop']);
  again.wait(4000);
  assert.deepEqual(again.orders(from).at(-1), 'play element 11 50 loop');
});

test('a delayed effect is dropped if the extension has gone', () => {
  const game = createGame();
  game.connect();
  const id = playlist(game, 'effect', 'Late', ['element 5']);
  game.run(`sound ${id} ${game.saved.playlists[0].sounds[0].id} delay 2`);
  game.run('play late');
  game.run('ext bye');
  game.wait(3000);
  assert.equal(game.saved.playing.over.length, 0);
});

test('a delayed video waits its turn', () => {
  const game = createGame();
  const id = playlist(game, 'background', 'Film', ['youtube https://youtu.be/M7lc1UVf-VE']);
  game.run(`sound ${id} ${game.saved.playlists[0].sounds[0].id} delay 2`);
  const from = game.chat.length;
  game.run('play film');
  assert.equal(game.tubes(from).length, 0);
  game.wait(2000);
  assert.equal(game.tubes(from).length, 1);
});

test('Syrinscape’s volume can be set, or changed by an amount', () => {
  const game = createGame();
  game.connect();
  const from = game.chat.length;
  ['volume 80', 'volume +10', 'volume -200', 'ext level 60', 'volume -5'].forEach((c) =>
    game.run(c)
  );
  assert.deepEqual(
    game.orders(from),
    ['volume global 80', 'volume global 90', 'volume global 0', 'volume global 55'].map((o) =>
      o.replace('global ', 'global  ').replace('  ', ' ')
    )
  );
});

test('the Jukebox’s volume for everyone turns down what plays, now and later', () => {
  const game = createGame();
  const rain = game.add('jukeboxtrack', { title: 'Rain', playing: false });
  const wind = game.add('jukeboxtrack', { title: 'Wind', playing: false });
  const own = game.add('jukeboxtrack', { title: 'Own', playing: true, volume: 70 });
  const storm = playlist(game, 'background', 'Storm', ['jukebox Rain']);
  playlist(game, 'effect', 'Gust', ['jukebox Wind']);
  game.run('play storm');
  game.run('volume jukebox 50');
  assert.equal(rain.attrs.volume, 50);
  game.run(`playlist ${storm} volume 60`);
  assert.equal(rain.attrs.volume, 30);
  assert.equal(game.saved.playing.scene.sounds[0].volume, 60, 'its own volume is kept');
  game.run('play gust');
  assert.equal(wind.attrs.volume, 50);
  game.run('volume JUKEBOX +20');
  assert.deepEqual([rain.attrs.volume, wind.attrs.volume], [42, 70]);
  game.run('volume jukebox 900');
  assert.deepEqual([rain.attrs.volume, wind.attrs.volume], [60, 100]);
  assert.equal(own.attrs.volume, 70, 'a track played by hand is left alone');
  game.run('volume jukebox loud');
  assert.match(game.said(), /loud.*cannot be used/);
  assert.equal(game.saved.jukeboxVolume, 100);
});

test('YouTube’s volume for everyone reaches the video, once, and later joiners', () => {
  const game = createGame();
  const id = playlist(game, 'background', 'Film', [`youtube ${VIDEO}`]);
  game.run('play film');
  game.run(`playlist ${id} volume 80`);
  let from = game.chat.length;
  [90, 70, 50].forEach((v) => game.run(`volume youtube ${v}`));
  game.wait(2000);
  assert.deepEqual(
    game.tubes(from).map((t) => [t[3], t[7]]),
    [['volume', '40']]
  );
  from = game.chat.length;
  game.run('ext link', { playerid: 'p1' });
  assert.equal(game.tubes(from)[0][7], '40');
  game.run('stop film');
  from = game.chat.length;
  game.run('play film');
  assert.equal(game.tubes(from)[0][7], '40', 'the next video starts at it');
});

test('the Volume card shows each source, and the panel is told', () => {
  const game = createGame();
  let from = game.chat.length;
  game.run('volume');
  assert.match(game.said(from), /volume jukebox \?\{/);
  assert.doesNotMatch(game.said(from), /volume syrinscape/, 'not without the extension');
  game.run('volume youtube 0');
  game.connect();
  from = game.chat.length;
  game.run('volume syrinscape 120');
  assert.deepEqual(game.orders(from), ['volume global 120']);
  assert.match(game.said(from), /volume syrinscape \?\{/);
  from = game.chat.length;
  game.run('ext do volume jukebox 35');
  assert.doesNotMatch(game.said(from), /MODPANEL/, 'the panel gets no card');
  game.wait(500);
  const { volume, jukeboxVolume, youtubeVolume } = game.panel('now');
  assert.deepEqual([volume, jukeboxVolume, youtubeVolume], [120, 35, 0]);
});

test('a long playlist is shown a part at a time', () => {
  const game = createGame();
  const sounds = Array.from({ length: 20 }, (_, i) => `element ${i + 1} Sound-${i + 1}.`);
  const id = playlist(game, 'effect', 'Long', sounds);
  let from = game.chat.length;
  game.run(`playlist ${id}`);
  assert.match(game.said(from), /Sound-8\./);
  assert.doesNotMatch(game.said(from), /Sound-9\./);
  assert.match(game.said(from), /17–20/);
  from = game.chat.length;
  game.run(`playlist ${id} from 16`);
  assert.match(game.said(from), /Sound-20\./);
  // A change shows the part that holds the sound.
  from = game.chat.length;
  game.run(`sound ${id} ${game.saved.playlists[0].sounds[9].id} name Horn`);
  assert.match(game.said(from), /Horn[^]*Sound-16\./);
});

test('long lists of playlists and triggers are shown a part at a time', () => {
  const game = createGame();
  const names = Array.from({ length: 60 }, (_, i) => `List-${i + 1}.`);
  names.forEach((name, i) => playlist(game, i < 55 ? 'effect' : 'background', name));
  const { playlists, triggers } = game.saved;
  playlists.forEach((p, i) => game.run(`trigger add text ${p.id} text=words-${i + 1}.`));
  const say = (command) => {
    const from = game.chat.length;
    game.run(command);
    return game.said(from);
  };
  // Backgrounds come first, so the first card has all five of them.
  assert.match(say('playlists'), /List-60\.[^]*List-45\.[^]*51–60/);
  assert.doesNotMatch(say('playlists'), /List-46\./);
  assert.match(say('playlists 50'), /List-46\.[^]*List-55\./);
  assert.match(say('playlists 9999'), /List-55\./, 'a place past the end shows the last part');
  assert.match(say('playlists junk'), /List-60\./);
  assert.match(say('triggers'), /words-50\.[^]*51–60/);
  assert.doesNotMatch(say('triggers'), /words-51\./);
  // Turning one off, or deleting it, stays on its part of the list.
  assert.match(say(`trigger ${triggers[54].id} on off list`), /words-60\./);
  assert.match(say(`trigger ${triggers[59].id} delete`), /words-59\./);
});

// ------------------------------------------------------------------ channels

test('each sound has a channel, which its playlist decides until the GM does', () => {
  const game = createGame();
  const music = playlist(game, 'background', 'Inn', ['mood 1', 'element 2']);
  const storm = playlist(game, 'effect', 'Storm', ['element 3']);
  const say = (command) => {
    const from = game.chat.length;
    game.run(command);
    return game.said(from);
  };
  game.run('ext channels', { playerid: 'p1' });
  same(game.channels().at(-1), ['"Ada"', 'all', { music: ['m1', 'e2'], effects: ['e3'] }]);
  const [, fire] = game.saved.playlists[0].sounds;
  assert.match(say(`sound ${music} ${fire.id} channel ambience`), />Ambience</);
  assert.match(say(`sound ${music} ${fire.id} channel loud`), /cannot be used/);
  game.wait(400);
  same(game.channels().at(-1), ['"Ada"', 'some', { ambience: ['e2'] }]);
  // The GM's choice stays when the playlist becomes effects. The rest follow it.
  game.run(`playlist ${music} kind effect`);
  game.wait(400);
  same(game.channels().at(-1), ['"Ada"', 'some', { effects: ['m1'] }]);
  const from = game.chat.length;
  game.run(`playlist ${storm} volume 50`);
  game.wait(400);
  same(game.channels(from), [], 'nothing is sent when no channel has changed');
});

test('a sound in two playlists follows the channel of the one that played last', () => {
  const game = createGame();
  game.connect();
  game.run('ext channels', { playerid: 'p1' });
  const talk = playlist(game, 'effect', 'Talk', ['element 7']);
  const other = playlist(game, 'effect', 'Other', ['element 7']);
  game.run(`sound ${talk} ${game.saved.playlists[0].sounds[0].id} channel voice`);
  game.wait(400);
  same(game.channels().at(-1)[2], { effects: ['e7'] });
  game.run(`play ${talk}`);
  game.wait(400);
  same(game.channels().at(-1)[2], { voice: ['e7'] });
  game.run(`play ${other}`);
  game.wait(400);
  same(game.channels().at(-1)[2], { effects: ['e7'] });
});

test('only those who asked and are still here are told the channels, also after a restart', () => {
  const game = createGame();
  playlist(game, 'background', 'Inn', ['mood 1']);
  game.wait(400);
  same(game.channels(), []);
  game.run('ext channels', { playerid: 'nobody' });
  game.run('ext channels');
  game.run('ext channels', { playerid: 'p1' });
  same(
    game.channels().map(([who]) => who),
    ['gm', '"Ada"']
  );
  same(game.restart().channels(), [
    ['gm', 'all', { music: ['m1'] }],
    ['"Ada"', 'all', { music: ['m1'] }],
  ]);
  game.objects.get('p1').set('online', false);
  same(
    game
      .restart()
      .channels()
      .map(([who]) => who),
    ['gm']
  );
});

test('the voices of the Parley Mod are on the voice channel', () => {
  // Parley starts after SceneScore, and lists nothing until then.
  const ids = [];
  const game = createGame({ globals: { Parley: { voices: () => ids } } });
  const track = game.add('jukeboxtrack', { title: 'in-clive-03-yes' });
  game.run('ext channels', { playerid: 'p1' });
  same(game.channels().at(-1), ['"Ada"', 'all', {}]);
  ids.push('-Nvo1', track.id);
  game.talk({ type: 'api', content: '!parley send 1', playerid: 'gm1' });
  game.wait(400);
  same(game.channels().at(-1), ['"Ada"', 'some', { voice: ['j-Nvo1', `j${track.id}`] }]);
  // In a playlist it is still a voice, until the GM chooses another channel.
  const list = playlist(game, 'effect', 'Clips', [`jukebox ${track.id}`]);
  const from = game.chat.length;
  game.wait(400);
  same(game.channels(from), []);
  game.run(`sound ${list} ${game.saved.playlists[0].sounds[0].id} channel effects`);
  game.wait(400);
  same(game.channels().at(-1), ['"Ada"', 'some', { effects: [`j${track.id}`] }]);
  // A long list is sent in parts, which together hold everything.
  for (let i = 0; i < 450; i += 1) {
    ids.push(`-Nmany${i}`);
  }
  game.wait(400);
  const before = game.chat.length;
  game.run('ext channels', { playerid: 'p1' });
  const parts = game
    .channels(before)
    .filter(([who]) => who === '"Ada"')
    .slice(-3);
  same(
    parts.map(([, part]) => part),
    ['all', 'some', 'some']
  );
  assert.equal(parts.flatMap(([, , sounds]) => sounds.voice || []).length, 451);
});

test('a Parley Mod that fails, or has no list, changes nothing', () => {
  const broken = {
    voices: () => {
      throw new Error('no');
    },
  };
  for (const Parley of [broken, {}]) {
    const game = createGame({ globals: { Parley } });
    playlist(game, 'background', 'Inn', ['mood 1']);
    game.run('ext channels', { playerid: 'p1' });
    same(game.channels().at(-1), ['"Ada"', 'all', { music: ['m1'] }]);
  }
});

test('a channel moves to another game with its sound', () => {
  const game = createGame();
  const talk = playlist(game, 'effect', 'Talk', ['element 7', 'element 8']);
  game.run(`sound ${talk} ${game.saved.playlists[0].sounds[0].id} channel voice`);
  game.run('export');
  const other = createGame();
  other.run('import');
  const [inbox] = other.sandbox.findObjs({ _type: 'handout', name: 'SceneScore - Import' });
  inbox.set('notes', game.notes('SceneScore - Export'));
  other.run('import');
  same(
    other.saved.playlists[0].sounds.map((s) => s.channel ?? 'usual'),
    ['voice', 'usual']
  );
});

// ------------------------------------------------------------------ soundboard

test('the soundboard shows every playlist, then the GM’s own groups', () => {
  const { game, market } = musicGame();
  const storm = playlist(game, 'effect', 'Storm', ['element 5 Crack', 'element 6 Rumble']);
  const [crack, rumble] = game.saved.playlists.at(-1).sounds;
  game.wait(1500);
  const board = () => game.notes('SceneScore - Soundboard');
  assert.match(board(), new RegExp(`Music[^]*press ${market}"[^]*Effects[^]*press ${storm}"`));
  const [handout] = game.sandbox.findObjs({ _type: 'handout', name: 'SceneScore - Soundboard' });
  assert.ok(!handout.get('inplayerjournals'), 'only the GM can see it');

  game.run('board new Weather');
  const { id } = game.saved.groups[0];
  game.run(`board ${id} add ${storm}`);
  game.run(`board ${id} add ${storm} ${crack.id}`);
  game.run(`board ${id} add ${storm} all`);
  game.wait(1500);
  assert.deepEqual(
    [...board().matchAll(/press (p\d+(?: s\d+)?)"/g)].map((m) => m[1]),
    [storm, `${storm} ${crack.id}`, `${storm} ${rumble.id}`]
  );
  game.run(`board ${id} remove 2`);
  game.run(`board ${id} remove 9`);
  game.run(`board ${id} name Sky`);
  assert.equal(game.saved.groups[0].buttons.length, 2);
  game.wait(1500);
  assert.match(board(), /Sky/);
  const from = game.chat.length;
  game.run(`board ${id} add ${storm} s999`);
  game.run('board g999');
  game.run('board new');
  assert.match(game.said(from), /no longer in the playlist[^]*no longer exists[^]*cannot be used/);
  game.run(`sound ${storm} ${rumble.id} remove`);
  game.wait(1500);
  assert.doesNotMatch(board(), /Rumble/);
  game.run(`board ${id} delete no`);
  assert.equal(game.saved.groups.length, 1);
  game.run(`board ${id} delete yes`);
  assert.equal(game.saved.groups.length, 0);
});

test('soundboard buttons send no cards, and stop what would keep playing', () => {
  const { game, druids } = musicGame();
  const storm = playlist(game, 'effect', 'Storm', ['element 5', 'element 6']);
  const [crack, wind] = game.saved.playlists.at(-1).sounds;
  game.run(`sound ${storm} ${wind.id} loop on`);
  const from = game.chat.length;
  const press = (what) => {
    const start = game.chat.length;
    game.run(`press ${what}`);
    return game.orders(start);
  };
  assert.deepEqual(press(`${storm} ${crack.id}`), ['play element 5 100 once']);
  assert.deepEqual(press(`${storm} ${crack.id}`), ['play element 5 100 once'], 'plays again');
  assert.deepEqual(press(`${storm} ${wind.id}`), ['play element 6 100 loop']);
  assert.deepEqual(press(`${storm} ${wind.id}`), ['stop element 6 100 loop']);
  assert.ok(press(druids).includes('play mood 2 100 loop'));
  assert.equal(game.saved.playing.manual, druids);
  press(druids);
  assert.equal(game.saved.playing.manual, '');
  press('auto');
  assert.deepEqual(press('stopall'), ['stopall']);
  assert.doesNotMatch(game.said(from), /MODPANEL/);
  press('nothing');
  assert.match(game.said(from), /no playlist called/);
});

// ------------------------------------------------------------------ moving to another game

test('playlists, triggers and groups move to another game, once', () => {
  const { game, market, battle } = musicGame();
  game.add('jukeboxtrack', { _id: 'tr1', title: 'Rain & [wind]', playing: false });
  game.add('jukeboxtrack', { _id: 'tr2', title: 'Only here', playing: false });
  game.run(`add ${battle} youtube https://youtu.be/M7lc1UVf-VE Söng`);
  const storm = playlist(game, 'effect', 'Storm', [
    'element 5 Crack',
    'jukebox Rain & [wind]',
    'jukebox Only here',
  ]);
  const [crack] = game.saved.playlists.at(-1).sounds;
  game.run(`sound ${storm} ${crack.id} delay 7`);
  game.run(`sound ${storm} ${crack.id} volume 35`);
  game.run(`playlist ${storm} pick one`);
  const hero = token(game, { represents: 'hero' });
  game.run(`trigger add death ${storm} who=selected`, { selected: hero });
  game.run(`trigger add damage ${storm} name=Goblin amount=12`);
  const { id: damage } = game.saved.triggers.at(-1);
  game.run(`trigger ${damage} chance 50`);
  game.run(`trigger ${damage} on off`);
  game.run(`trigger add area ${market}`, { selected: hero });
  game.run('board new Town');
  const { id: group } = game.saved.groups[0];
  game.run(`board ${group} add ${market}`);
  game.run(`board ${group} add ${storm} ${crack.id}`);
  let from = game.chat.length;
  game.run('ext do export');
  assert.match(game.said(from), /one token or door in this game: 1/, 'the panel gets the card too');

  const other = createGame();
  other.add('jukeboxtrack', { _id: 'zz9', title: 'Rain & [wind]', playing: false });
  other.sandbox.findObjs({ _type: 'page', name: 'Druid Site' })[0].remove();
  playlist(other, 'effect', 'Storm', ['element 99']);
  other.run('import');
  const [inbox] = other.sandbox.findObjs({ _type: 'handout', name: 'SceneScore - Import' });
  from = other.chat.length;
  other.run('import');
  assert.match(other.said(from), /Paste the text/, 'nothing has been pasted yet');
  // Pasted with the line breaks and tags that an editor adds.
  inbox.set('notes', game.notes('SceneScore - Export').replaceAll(/(.{80})/g, '$1</p>\n<p>'));
  from = other.chat.length;
  other.run('import');
  assert.match(other.said(from), /playlists: 4\. Triggers: 4\. Soundboard groups: 1/);
  assert.match(other.said(from), /Storm 2: Only here; Players on a page, Druid Site/);
  const saved = other.saved.playlists.find((p) => p.name === 'Storm 2');
  assert.equal(saved.pick, 'one');
  same(
    saved.sounds.map((s) => [s.source, s.ref, s.name, s.volume, s.delay]),
    [
      ['element', '5', 'Crack', 35, 7],
      ['jukebox', 'zz9', 'Rain & (wind)', 100, 0],
    ]
  );
  same(other.saved.playlists.find((p) => p.name === 'Battle').sounds[1].name, 'Söng');
  const moved = other.saved.triggers.find((t) => t.type === 'damage');
  same([moved.on, moved.chance, moved.amount, moved.name], [false, 50, 12, 'Goblin']);
  assert.equal(other.saved.triggers.find((t) => t.type === 'death').character, 'hero');
  same(other.saved.groups[0].buttons[1], {
    playlist: saved.id,
    sound: saved.sounds[0].id,
  });

  const before = JSON.stringify([other.saved.playlists, other.saved.triggers, other.saved.groups]);
  from = other.chat.length;
  other.run('import');
  assert.match(other.said(from), /playlists: 0\. Triggers: 0\. Soundboard groups: 0/);
  assert.match(other.said(from), /not added again: 9/);
  assert.equal(
    JSON.stringify([other.saved.playlists, other.saved.triggers, other.saved.groups]),
    before
  );
});

test('a damaged or hostile import is refused without harm', () => {
  const game = createGame();
  game.run('import');
  const [inbox] = game.sandbox.findObjs({ _type: 'handout', name: 'SceneScore - Import' });
  const paste = (data) => {
    inbox.set('notes', `SCENESCORE-EXPORT|1|${encodeURIComponent(data)}|END`);
    const from = game.chat.length;
    game.run('import');
    return game.said(from);
  };
  assert.match(paste('{"playlists":'), /Paste the text/);
  assert.match(paste('[1]'), /Paste the text/);
  const said = paste(
    JSON.stringify({
      playlists: [
        null,
        7,
        {
          name: '[[1d6]]<b>',
          kind: 'effect',
          volume: 'x',
          sounds: [{ source: 'element', ref: '1/../2' }, 3],
        },
        { name: 'Odd', kind: 'constructor' },
        { name: 'Bad video', kind: 'effect', sounds: [{ source: 'youtube', ref: '"><script>' }] },
      ],
      triggers: [
        { type: 'constructor', playlist: 0 },
        { type: 'text', playlist: 0 },
        { type: 'combat', playlist: 40 },
      ],
      groups: [{ name: '' }, { name: 'G', buttons: [[0, 5], [9, 0], 'x'] }],
    })
  );
  assert.match(said, /playlists: 2\. Triggers: 0\. Soundboard groups: 1/);
  same(
    game.saved.playlists.map((p) => [p.name, p.volume, p.sounds.length]),
    [
      ['((1d6)) b', 100, 0],
      ['Bad video', 100, 0],
    ]
  );
  assert.doesNotMatch(said, /\[\[|<script/);
});

test('a big game keeps to its limits, and still fits what the extension reads', () => {
  const game = createGame();
  game.connect();
  game.run('import');
  const [inbox] = game.sandbox.findObjs({ _type: 'handout', name: 'SceneScore - Import' });
  const sounds = Array.from({ length: 8 }, (_, i) => ({
    source: 'element',
    ref: String(100000 + i),
    name: `Distant thunder and rain ${i}`,
    volume: 100,
  }));
  const data = {
    playlists: Array.from({ length: 251 }, (_, i) => ({
      name: `The Northern Pass by night ${i}`,
      kind: 'effect',
      volume: 100,
      sounds,
    })),
    triggers: Array.from({ length: 501 }, (_, i) => ({
      type: 'text',
      on: true,
      playlist: i % 250,
      text: `chat words ${i}`,
    })),
  };
  inbox.set('notes', `SCENESCORE-EXPORT|1|${encodeURIComponent(JSON.stringify(data))}|END`);
  const from = game.chat.length;
  game.run('import');
  const { playlists, triggers } = game.saved;
  assert.equal(playlists.length, 250);
  assert.equal(triggers.length, 500);
  assert.equal(
    playlists.reduce((sum, p) => sum + p.sounds.length, 0),
    2000
  );
  const refused = (command) => {
    const before = game.chat.length;
    game.run(command);
    return game.said(before);
  };
  assert.match(refused('new effect One more'), /250 playlists at most/);
  assert.match(refused(`trigger add text ${playlists[0].id} text=more`), /500 triggers at most/);
  assert.match(refused(`add ${playlists[0].id} element 7`), /2000 sounds in total/);
  game.run(`playlist ${playlists[249].id} delete yes`);
  assert.doesNotMatch(refused(`add ${playlists[0].id} element 7`), /in total/);
  game.wait(1000);
  const longest = Math.max(...game.chat.slice(from).map((m) => m.text.length));
  assert.ok(longest > 100_000, 'the panel was sent the whole setup');
  assert.ok(longest < 2_000_000, `${longest} characters`);
});

// ------------------------------------------------------------------ help and languages

test('the Help handout is made once, and again for a new language', () => {
  const game = createGame();
  const help = () => game.sandbox.findObjs({ _type: 'handout', name: 'SceneScore - Help' });
  assert.equal(help().length, 1);
  assert.match(help()[0].get('avatar'), /jJwh2TcGS_hkkU1sTogzow/);
  const text = game.notes('SceneScore - Help');
  for (const page of ['projects/roll20-mods/scenescore', 'privacy/scenescore']) {
    assert.ok(text.includes(`href="https://midniteshadow.online/${page}/"`), page);
  }
  assert.doesNotMatch(text, /undefined|handout\.\w+|\{\w+\}/);
  assert.match(text, /set language de/);
  help()[0].set('notes', 'mine');
  game.run('set cooldown 5');
  assert.equal(help()[0].get('notes'), 'mine', 'left alone while nothing has changed');
  game.run('handouts');
  assert.match(help()[0].get('notes'), /Getting started/);
  help()[0].set({ inplayerjournals: 'all', controlledby: 'all' });
  const again = game.restart();
  assert.equal(again.sandbox.findObjs({ _type: 'handout', name: 'SceneScore - Help' }).length, 1);
  game.run('set language klingon');
  assert.equal(game.saved.config.language, 'en-US');
});

test("the Help handout has the README's triggers, limits and defaults", () => {
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const help = createGame()
    .notes('SceneScore - Help')
    .replaceAll(/<[^>]+>/g, '|');
  const cells = (heading) =>
    readme
      .split(`\n## ${heading}\n`)[1]
      .split('\n## ')[0]
      .split('\n')
      .filter((l) => l.startsWith('| ') && !l.startsWith('| --'))
      .map((l) =>
        l
          .split('|')
          .map((c) => c.replaceAll('`', '').trim())
          .filter(Boolean)
      );
  const [, ...triggers] = cells('Triggers');
  assert.equal(triggers.length, 14);
  for (const row of triggers) {
    assert.ok(help.includes(row.join('||')), row[0]);
  }
  const [, ...settings] = cells('Settings');
  assert.equal(settings.length, 5);
  for (const [label, key, usual, text] of settings) {
    assert.match(help, new RegExp(`\\|${key}\\|+${label}\\|\\|${usual}\\|\\|`), key);
    assert.ok(help.includes(text), text);
  }
  for (const limit of readme.match(/A game can hold [^.]+\./g)) {
    assert.ok(help.includes(limit), limit);
  }
});

test('small print and links in chat have a colour that reads on the dark cards', () => {
  const game = createGame();
  const storm = playlist(game, 'effect', 'Storm', [`youtube ${VIDEO}`]);
  const from = game.chat.length;
  game.run(`playlist ${storm}`);
  game.run(`play ${storm}`);
  game.run('link https://app.syrinscape.com/00000000-0000-4000-8000-000000000000/player/');
  const said = game.said(from);
  assert.match(said, /<span style="color:#[0-9a-f]{6}[^>]*>\(YouTube\)/);
  assert.doesNotMatch(said, /<small/, 'Roll20 makes <small> a dark grey');
  const links = said.match(/<a [^>]*href="http[^>]*>/g);
  assert.ok(links.length >= 2);
  for (const link of links) {
    assert.match(link, /style="color:#/, 'Roll20 gives other links its own colour');
  }
});

test('every language has every text, and shows on the cards and handouts', () => {
  const plain = createGame();
  const codes = [...plain.notes('SceneScore - Help').matchAll(/set language ([\w-]+)/g)].map(
    (m) => m[1]
  );
  assert.equal(codes.length, 24);
  for (const code of codes.filter((c) => c !== 'en-US')) {
    const game = createGame();
    playlist(game, 'effect', 'Storm', ['element 5']);
    game.run(`set language ${code}`);
    assert.equal(game.saved.config.language, code);
    assert.ok(!/Getting started|What it does/.test(game.notes('SceneScore - Help')), code);
    const from = game.chat.length;
    ['', 'help', 'volume', 'playlists', 'playlist storm', 'board', 'trigger new', 'export'].forEach(
      (c) => game.run(c)
    );
    const said = game.said(from).replaceAll(/style="[^"]*"/g, '');
    assert.doesNotMatch(said, /undefined|(?<!\?)\{\w+\}|Play one at random|Back to triggers/, code);
    // Each question must stay one question: a stray | , or } would end it early.
    for (const [, inside] of said.matchAll(/\?\{([^}]*)\}/g)) {
      assert.doesNotMatch(inside.split('|')[0], /[,{]/, code);
    }
    if (code === 'he') {
      assert.match(game.notes('SceneScore - Help'), /direction:rtl/);
    }
  }
});

// ------------------------------------------------------------------ the extension

test('the panel gets the playlists once, and what is playing after each change', () => {
  const { game, market } = musicGame();
  game.wait(500);
  assert.equal(game.panel('setup').playlists.length, 3);
  assert.equal(game.panel('setup').triggers[0].text, 'Players on a page: Market');
  assert.equal(game.panel('now').scene.playlist, market);
  const from = game.chat.length;
  game.campaign({ initiativepage: 'page1' });
  game.wait(500);
  const parts = game.chat.slice(from).filter((c) => c.text.includes('SCENESCORESTATE'));
  assert.equal(parts.length, 1, 'only what is playing has changed');
});

test('commands from the panel send no cards, but still explain errors', () => {
  const { game, market } = musicGame();
  const from = game.chat.length;
  game.run(`ext do playlist ${market} volume 40`);
  assert.equal(game.saved.playlists[0].volume, 40);
  assert.doesNotMatch(game.said(from), /MODPANEL/);
  game.run('ext do play nothing');
  assert.match(game.said(from), /no playlist called/);
  game.run('playlists');
  assert.match(game.said(from), /MODPANEL\|scenescore\|playlists/);
});

test('a failed sound is explained and forgotten', () => {
  const { game } = musicGame();
  const cue = game.chat.findLast(
    (c) => c.text.includes(';play,element,11') || c.text.includes('play,element,11')
  );
  const number = /SCENESCORE\|1\|\w+\|(\d+)/.exec(cue.text)[1];
  const index = cue.text.split(';').findIndex((i) => i.includes('play,element,11'));
  const from = game.chat.length;
  game.run(`ext fail ${number} ${index} http-404`);
  assert.match(game.said(from), /Syrinscape element 11: Syrinscape has no sound/);
  assert.ok(!game.saved.playing.scene.sounds.some((s) => s.ref === '11'));
  game.run('status');
  assert.match(game.said(from), /Last problem/);
});

// ------------------------------------------------------------------ cards and other Mods

test('every card is sent, with every word in place', () => {
  const { game, market } = musicGame();
  game.add('jukeboxtrack', { _id: 'tr1', title: 'Rain | [loop]' });
  game.run('board new Town');
  const { id: group } = game.saved.groups[0];
  game.run(`board ${group} add ${market} all`);
  const commands = [
    '',
    'help',
    'volume',
    'status',
    'set',
    'playlists',
    'triggers',
    `playlist ${market}`,
  ];
  commands.push('board', `board ${group}`, `board ${group} from ${market}`, 'export', 'import');
  commands.push('trigger new', `trigger new any ${market}`, 'trigger new death', `macro ${market}`);
  const { triggers } = game.saved;
  const area = token(game);
  const door = game.add('door', { pageid: 'page1', isOpen: false });
  game.change(door, { isOpen: true });
  const kinds = {
    page: 'page=here',
    split: 'page=here',
    text: 'text=boom',
    door: 'moves=either door=last',
  };
  for (const type of 'page split combat turn area round death revive damage crit fumble text leave door'.split(
    ' '
  )) {
    game.run(`trigger add ${type} ${market} ${kinds[type] || ''}`, { selected: area });
    assert.equal(game.saved.triggers.at(-1).type, type);
    commands.push(`trigger new ${type} ${market}`, `trigger ${triggers.at(-1).id}`);
  }
  for (const command of commands) {
    const from = game.chat.length;
    game.run(command);
    const cards = game.chat.slice(from).filter((c) => c.text.includes('MODPANEL'));
    assert.equal(cards.length, 1, command);
    const text = cards[0].text.replaceAll(/style="[^"]*"/g, '');
    // A missing translation shows its key; a missing value shows {name} or undefined.
    assert.doesNotMatch(
      text,
      /\b(?:buttons|triggers|titles|menu|who|ask|choices|playlists|status|settings|board|transfer|handout|help)\.[a-z]\w+/,
      command
    );
    assert.doesNotMatch(text, /undefined|(?<!\?)\{\w+\}|\[object/, command);
    // Roll20 drops a chat button whose link holds word:word.
    assert.doesNotMatch(text, /href="!scenescore[^"]*\w:\w/, command);
  }
  assert.equal(
    game.sandbox.findObjs({ _type: 'macro' })[0].get('action'),
    `!scenescore play ${market}`
  );
});

test('other Mods can play playlists by name', () => {
  const { game, battle } = musicGame();
  const api = game.sandbox.SceneScore;
  assert.equal(api.isReady(), true);
  assert.equal(api.play('Battle'), true);
  assert.equal(game.saved.playing.manual, battle);
  assert.equal(api.stop('Battle'), true);
  assert.equal(api.play('Nothing'), false);
  assert.equal(api.list()[0].name, 'Market');
  api.stopAll();
  assert.equal(game.saved.playing.scene.playlist, '');
});

test('damaged saved data is repaired', () => {
  const game = createGame({
    state: { SceneScore: { playlists: null, playing: 'x', config: { hpBar: '9' }, triggers: {} } },
  });
  game.run('');
  assert.equal(game.saved.playlists.length, 0);
  assert.equal(game.saved.config.hpBar, '1');
  game.run('triggers');
  assert.match(game.said(), /no triggers yet/);
});

// ------------------------------------------------------------------ right to left

test('in Hebrew every card, line and error runs right to left, and commands left to right', () => {
  const boxes = (language) => {
    const game = createGame();
    const storm = playlist(game, 'effect', 'Storm', ['element 5', `youtube ${VIDEO}`]);
    const fires = playlist(game, 'effect', 'Boss --fast !now', ['element 6']);
    game.run(`set language ${language}`);
    const from = game.chat.length;
    for (const c of ['', 'help', 'set', 'status', 'volume', 'playlists', `playlist ${fires}`]) {
      game.run(c);
    }
    for (const c of ['triggers', 'trigger new', 'board', 'export', 'import', 'nosuch']) {
      game.run(c);
    }
    game.run(`play ${storm}`);
    game.run('link https://app.syrinscape.com/00000000-0000-4000-8000-000000000000/player/');
    return game.chat
      .slice(from)
      .map(({ text }) => /^(?:\/w (?:gm|"[^"]*") )?<div style="([^"]*)"/.exec(text)?.[1])
      .filter(Boolean);
  };
  const hebrew = boxes('he');
  assert.ok(hebrew.length >= 14, `${hebrew.length} messages`);
  for (const style of hebrew) {
    assert.match(style, /direction:rtl;text-align:right;$/);
  }
  assert.ok(boxes('en-US').every((style) => !style.includes('direction')));
});

test('in Hebrew the markers and signals are left alone, and code stays left to right', () => {
  const game = createGame();
  const boss = playlist(game, 'effect', 'Boss --fast !now', ['element 6']);
  game.run(`trigger add combat ${boss}`);
  game.run('set language constructor');
  assert.equal(game.saved.config.language, 'en-US', 'a built-in name is not a language');
  game.run('set language he');
  const last = (command) => {
    game.run(command);
    return game.chat.at(-1).text;
  };
  const card = last(`playlist ${boss}`);
  assert.match(card, /MODPANEL\|scenescore\|playlist\|Boss --fast !now<\/span>/i);
  assert.match(last('triggers'), /← Boss/);
  assert.match(last('triggers'), /padding-left:4px/);
  assert.match(last('help'), /word-break:break-word;direction:ltr;text-align:right">/);
  game.run('export');
  assert.match(game.notes('SceneScore - Export'), /SCENESCORE-EXPORT\|1\|[^<]*\|END/);
  assert.match(
    game.notes('SceneScore - Export'),
    /<span style="direction:ltr;[^"]*">!scenescore import<\/span>/
  );
  const help = game.notes('SceneScore - Help');
  assert.ok(help.match(/<th style="[^"]*"/g).every((th) => th.endsWith('text-align:right;"')));
  assert.match(help, /overflow-wrap:anywhere;direction:ltr;text-align:left;"/);
});
