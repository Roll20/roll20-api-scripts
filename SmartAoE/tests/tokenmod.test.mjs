/* The "Damage through TokenMod" setting, against a stand-in that reads !token-mod commands as TokenMod 0.8 does. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const FAIL = '--DC|99 --saveFormula|5eDEX --damageFormula1|4';

/**
 * Puts TokenMod in a sandbox: it answers a moment after a command, sets everything in one go, then tells its observers
 * once for each token.
 */
function installTokenMod(api, { answers = true } = {}) {
  const observers = [];
  const commands = [];
  const heard = [];
  api.sandbox.TokenMod = {
    ObserveTokenChange: (handler) => observers.push(handler),
  };
  const { sendChat } = api.sandbox;
  const run = (content) => {
    const as = /--api-as (\S+)/.exec(content)?.[1];
    if (!api.sandbox.playerIsGM(as)) return; //only a GM may name tokens
    const tok = api.objects.get(/--ids (\S+)/.exec(content)[1]);
    if (!tok) return;
    const before = structuredClone(tok.attrs);
    const changes = {};
    for (const [, key, value] of content.matchAll(/(\w+)\|('[^']*'|\S*)/g)) {
      if (key === 'statusmarkers') {
        let markers = (tok.get('statusmarkers') || '').split(',').filter(Boolean);
        for (const part of value.split('|')) {
          if (part.startsWith('-')) markers = markers.filter((m) => m.split('@')[0] !== part.slice(1));
          else if (/^[\w-]+(::\d+)?(:\d+)?$/.test(part)) markers.push(part.replace(/([^:]):(\d+)$/, '$1@$2'));
        }
        changes.statusmarkers = markers.join(',');
      } else changes[key] = value.replace(/^=/, '').replace(/^'(.*)'$/, '$1');
    }
    tok.set(changes);
    observers.forEach((handler) => handler(tok, before));
  };
  api.sandbox.sendChat = (who, text, ...rest) => {
    if (!text.startsWith('!token-mod')) return sendChat(who, text, ...rest);
    commands.push(text);
    if (answers) setTimeout(() => run(text), 5);
    return undefined;
  };
  api.sandbox.TokenMod.ObserveTokenChange((tok, prev) => heard.push([tok.id, prev, { ...tok.attrs }]));
  return { commands, heard };
}

/** Goblins with a failed save each, the setting on, and TokenMod unless told otherwise. */
async function table(options = '', { count = 2, token = {}, tokenMod = {}, setting = 'on' } = {}) {
  const api = createSandbox();
  const wizard = api.character('Wizard', { left: 315, top: 315, controlledby: 'p1' });
  const goblins = Array.from(
    { length: count },
    (_, i) => api.character(`Goblin ${i + 1}`, { left: 525 + 70 * i, top: 315, bar1: [7, 10] }).token,
  );
  goblins.forEach((g) => g.set(token));
  const mod = tokenMod && installTokenMod(api, tokenMod);
  await api.ready();
  const own = [];
  api.sandbox.SmartAoE.ObserveTokenChange((tok) => goblins.includes(tok) && own.push(tok.id));
  const run = async (command, ms = 80) => {
    const n = api.chat.length;
    await api.command(command, [], 'gm1');
    await pause(ms);
    return api.chatSince(n);
  };
  const turnedOn = await run(`!smartaoe set useTokenMod ${setting}`);
  await api.command(`!smartaoe {{ --aoeType|circle, float --radius|20ft ${FAIL} ${options} }}`, [wizard.token], 'p1');
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  await api.move(control, 595, 315);
  const chat = await run(`!smarttrigger ${control.id}`, 150);
  const hp = () => goblins.map((g) => Number(g.get('bar1_value')));
  return { api, goblins, run, hp, own, chat, turnedOn, ...mod };
}

test('off by default: nothing goes to TokenMod', async () => {
  const { run, hp, commands, own } = await table('', { setting: 'off' });
  await run('!smartapply r1 all');
  assert.deepEqual(hp(), [3, 3]);
  assert.equal(commands.length, 0);
  assert.equal(own.length, 2);
});

test('each damaged token gets one command, heard once, with its old and new values', async () => {
  const t = await table('--conditionFail|red,blue@3 --bar|1');
  const said = await t.run('!smartapply r1 all');
  assert.deepEqual(t.hp(), [3, 3]);
  assert.equal(t.commands.length, 2);
  assert.equal(
    t.commands[0],
    `!token-mod --api-as gm1 --ignore-selected --ids ${t.goblins[0].id} --set bar1_value|=3 statusmarkers|red|blue:3`,
  );
  assert.deepEqual(
    t.heard.map(([id, prev, now]) => [id, Number(prev.bar1_value), Number(now.bar1_value), now.statusmarkers]),
    t.goblins.map((g) => [g.id, 7, 3, 'red,blue@3']),
  );
  assert.deepEqual(t.own, [], 'a Mod that listens to both hears of it once');
  assert.match(said, /smartapply undo r1 all/);
});

test('damage runs through temporary HP on bar 4 into bar 1, and Undo puts both back in one command', async () => {
  const t = await table('--bar|4,1 --conditionFail|red', {
    count: 1,
    token: { bar4_value: 3, bar4_max: '', statusmarkers: 'blue' },
  });
  const goblin = t.goblins[0];
  const state = () => [Number(goblin.get('bar4_value')), Number(goblin.get('bar1_value')), goblin.get('statusmarkers')];
  await t.run('!smartapply r1 0');
  assert.deepEqual(state(), [0, 6, 'blue,red']);
  await t.run('!smartapply undo r1 0');
  assert.deepEqual(state(), [3, 7, 'blue']);
  assert.equal(t.commands.length, 2);
  assert.match(t.commands[1], /statusmarkers\|-red/);
  await t.run('!smartapply r1 0');
  assert.deepEqual(state(), [0, 6, 'blue,red'], 'and it can be applied again');
});

test('healing goes through TokenMod, and a result that changes nothing sends no command', async () => {
  const t = await table('--damageFormula1|-2', { count: 1 });
  await t.run('!smartapply r1 0');
  assert.deepEqual(t.hp(), [9]);
  const none = await table('--damageFormula1|0', { count: 1 });
  await none.run('!smartapply r1 0');
  assert.equal(none.commands.length, 0, 'nothing to change, so no command');
});

test('two clicks at once apply a result once, and --autoApply goes the same way', async () => {
  const t = await table('');
  await Promise.all([t.run('!smartapply r1 0'), t.run('!smartapply r1 all'), t.run('!smartapply r1 0')]);
  assert.deepEqual(t.hp(), [3, 3]);
  assert.equal(t.commands.length, 2);
  const auto = await table('--autoApply|true');
  assert.deepEqual(auto.hp(), [3, 3]);
  assert.equal(auto.commands.length, 2);
});

test('at 0 HP the marker and the move to the map layer are in the same command; Undo brings the token back', async () => {
  const t = await table('--damageFormula1|20 --zeroHPmarker|dead --removeAtZero|true', { count: 1 });
  const goblin = t.goblins[0];
  await t.run('!smartapply r1 0');
  assert.deepEqual([goblin.get('layer'), goblin.get('statusmarkers'), ...t.hp()], ['map', 'dead', 0]);
  assert.equal(t.heard.length, 1);
  await t.run('!smartapply undo r1 0');
  assert.deepEqual([goblin.get('layer'), goblin.get('statusmarkers'), ...t.hp()], ['objects', '', 7]);
});

test('a marker TokenMod can’t read is still put on and taken off', async () => {
  const t = await table('--conditionFail|My Marker::123,red', { count: 1 });
  const markers = () => t.goblins[0].get('statusmarkers');
  await t.run('!smartapply r1 0');
  assert.equal(markers(), 'red,My Marker::123');
  assert.doesNotMatch(t.commands[0], /My/);
  await t.run('!smartapply undo r1 0');
  assert.equal(markers(), '');
  const only = await table('--conditionFail|My Marker::123 --damageFormula1|0', { count: 1 });
  await only.run('!smartapply r1 0');
  assert.equal(only.goblins[0].get('statusmarkers'), 'My Marker::123');
  assert.equal(only.commands.length, 0);
});

test('what a trigger does to the token afterwards is left alone', async () => {
  const t = await table('', { count: 1 });
  t.api.sandbox.TokenMod.ObserveTokenChange((tok) => tok.set({ bar1_value: 5, bar2_value: 1 }));
  await t.run('!smartapply r1 0', 700);
  assert.deepEqual(t.hp(), [5]);
});

test('a linked bar that follows late is waited for, and one that never does is set', async () => {
  const t = await table('', { count: 1 });
  const goblin = t.goblins[0];
  const { set } = goblin;
  let late = true;
  goblin.set = function (changes, value) {
    if (typeof changes !== 'object') return set.call(this, changes, value);
    if (late) setTimeout(() => set.call(this, changes), 100);
    return undefined;
  };
  await t.run('!smartapply r1 0', 300);
  assert.deepEqual(t.hp(), [3]);
  late = false;
  await t.run('!smartapply undo r1 0', 700);
  assert.deepEqual(t.hp(), [7]);
});

test('without TokenMod the GM is told, when it is turned on and once when damage is applied', async () => {
  const t = await table('', { tokenMod: null });
  assert.match(t.turnedOn, /TokenMod isn’t installed/);
  assert.match(await t.run('!smartapply r1 0'), /\/w gm [\s\S]*TokenMod isn’t installed/);
  assert.doesNotMatch(await t.run('!smartapply r1 1'), /TokenMod isn’t installed/);
  assert.deepEqual(t.hp(), [3, 3]);
  assert.equal(t.own.length, 2);
});

test('when TokenMod doesn’t answer, SmartAoE applies the damage itself and tells the GM once', async () => {
  const t = await table('', { tokenMod: { answers: false } });
  assert.match(await t.run('!smartapply r1 0', 3200), /\/w gm [\s\S]*TokenMod didn’t answer/);
  assert.deepEqual(t.hp(), [3, 7]);
  assert.doesNotMatch(await t.run('!smartapply r1 1', 700), /TokenMod didn’t answer/);
  assert.deepEqual(t.hp(), [3, 3]);
  assert.equal(t.own.length, 2);
});

test('a trigger that sets itself off is stopped after ten changes in a minute', async () => {
  const t = await table('', { count: 1 });
  let undo = false;
  t.api.sandbox.TokenMod.ObserveTokenChange(() => {
    undo = !undo;
    setTimeout(() => t.api.command(undo ? '!smartapply undo r1 0' : '!smartapply r1 0', [], 'gm1'), 20);
  });
  const chat = await t.run('!smartapply r1 0', 1200);
  assert.equal(t.commands.length, 10);
  assert.equal(chat.match(/may be setting itself off/g).length, 1);
});

test('a token deleted before its turn is reported, and the rest still get their damage', async () => {
  const t = await table('');
  t.goblins[0].remove();
  assert.match(await t.run('!smartapply r1 all'), /Goblin 1/);
  assert.equal(t.hp()[1], 3);
  await t.run('!smartapply r1 all');
  t.goblins[1].remove();
  assert.match(await t.run('!smartapply undo r1 1'), /Goblin 2/);
});
