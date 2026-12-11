// Death Save Integration: reading the sheet's death-save fields, the markers that follow
// them, and the !aura deathsaves commands.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox, wait } from './roll20-stub.mjs';

const SUCCESSES = ['deathsave_succ1', 'deathsave_succ2', 'deathsave_succ3'];
const FAILURES = ['deathsave_fail1', 'deathsave_fail2', 'deathsave_fail3'];

/** Adds the 2014-style death-save checkboxes to a character. */
function addSaveFields(g, ch) {
  const attrs = {};
  for (const name of [...SUCCESSES, ...FAILURES]) {
    attrs[name] = g.add('attribute', { name, current: '0', max: '', characterid: ch.id });
  }
  return attrs;
}

/** A started game with a PC (Hero) and death saves on. `fields: false` gives a sheet without legacy fields. */
async function pcGame({ fields = true, hp = 0, name = 'Hero', ...options } = {}) {
  const g = createSandbox(options);
  g.pc = g.token({ name, controlledby: 'p1', hp, max: 10 });
  if (fields) g.saves = addSaveFields(g, g.pc.ch);
  await g.ready();
  await g.command('!aura deathsaves on');
  await wait(20);
  return g;
}

/** Ticks (or clears) a death-save field the way a sheet does. */
async function tick(g, name, value = '1') {
  const attr = g.saves[name];
  const prev = { current: attr.get('current'), max: attr.get('max') };
  attr.set('current', value);
  await g.fire('change:attribute', attr, prev);
}

/** The markers on a token, joined with +. */
function marker(token) {
  return ['skull', 'green', 'dead'].filter((m) => token.get(`status_${m}`) === true).join('+');
}

test('a PC dropping to 0 HP is marked dying, and healing clears the marker', async () => {
  const g = await pcGame({ hp: 5 });
  await g.change(g.pc.token, { bar1_value: '0' });
  assert.equal(marker(g.pc.token), 'skull');
  await g.change(g.pc.token, { bar1_value: '3' });
  assert.equal(marker(g.pc.token), '');
  g.stop();
});

test('three ticked successes mark the PC stable, three failures dead', async () => {
  const g = await pcGame();
  for (const name of SUCCESSES) await tick(g, name, 'on');
  assert.equal(marker(g.pc.token), 'green');
  for (const name of FAILURES) await tick(g, name);
  assert.equal(marker(g.pc.token), 'dead');
  g.stop();
});

test('a new failure puts a stable PC back to dying', async () => {
  const g = await pcGame();
  for (const name of SUCCESSES) await tick(g, name);
  await tick(g, FAILURES[0]);
  assert.equal(marker(g.pc.token), 'skull');
  g.stop();
});

test('clearing every save at 0 HP keeps the marker; above 0 HP it clears', async () => {
  const g = await pcGame();
  await tick(g, FAILURES[0]);
  await tick(g, FAILURES[0], '0');
  assert.equal(marker(g.pc.token), 'skull');
  await tick(g, FAILURES[0]);
  g.pc.token.set({ status_skull: false });
  await tick(g, FAILURES[0], '');
  assert.equal(marker(g.pc.token), 'skull', 'a downed PC with no marker gets one');
  g.pc.token.set({ bar1_value: '4' });
  await tick(g, FAILURES[1]);
  await tick(g, FAILURES[1], '0');
  assert.equal(marker(g.pc.token), '');
  g.stop();
});

test('dying for good plays the death sound once', async () => {
  const g = await pcGame();
  const track = g.add('jukeboxtrack', { title: 'Bell', playing: false });
  await g.command('!aura deadfx Bell');
  for (const name of FAILURES) await tick(g, name);
  assert.equal(track.get('playing'), true);
  track.set('playing', false);
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.equal(track.get('playing'), false);
  g.stop();
});

test('NPC death saves are ignored', async () => {
  const g = await pcGame();
  const npc = g.token({ name: 'Ogre', hp: 0, max: 10 });
  const attr = g.add('attribute', { name: SUCCESSES[0], current: '1', characterid: npc.ch.id });
  await g.fire('change:attribute', attr, { current: '0' });
  assert.equal(marker(npc.token), '');
  g.stop();
});

test('a SmartAoE 0 HP marker stands in for the dying marker', async () => {
  const SmartAoE = { ObserveTokenChange: () => {}, ZeroHPMarkers: () => ['skull@2', ''] };
  const g = await pcGame({ globals: { SmartAoE }, hp: 5 });
  await g.change(g.pc.token, { bar1_value: '0', statusmarkers: 'skull' });
  assert.equal(marker(g.pc.token), '');
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.equal(marker(g.pc.token), '');
  for (const name of FAILURES) await tick(g, name);
  assert.equal(marker(g.pc.token), 'dead');
  g.stop();
});

test('older SmartAoE markers are read from its state, and a failing ZeroHPMarkers is logged', async () => {
  const SmartAoE = {
    ObserveTokenChange: () => {},
    ZeroHPMarkers: () => {
      throw new Error('no links');
    },
  };
  const g = await pcGame({ globals: { SmartAoE }, hp: 5 });
  g.sandbox.state.SmartAoE = { links: [{ zeroHPmarker: 'red' }] };
  await g.change(g.pc.token, { bar1_value: '0', statusmarkers: 'red' });
  assert.equal(marker(g.pc.token), '');
  assert.ok(g.logs.some((l) => /ZeroHPMarkers\(\) failed: no links/.test(l)));
  g.stop();
});

test('!aura deathsaves on warns about markers the game lacks; off clears the markers', async () => {
  const g = await pcGame();
  assert.match(g.allChat(), /Dying marker "skull" is not a marker in this game/);
  assert.match(g.allChat(), /Stable marker "green" is not a marker in this game/);
  await tick(g, FAILURES[0]);
  assert.equal(marker(g.pc.token), 'skull');
  await g.command('!aura deathsaves toggle');
  assert.equal(g.hcState().deathSavesOn, false);
  assert.notEqual(g.pc.token.get('status_skull'), true);
  await g.command('!aura deathsaves on');
  await g.command('!aura deathsaves off');
  assert.equal(g.hcState().deathSavesOn, false);
  g.stop();
});

test('the success and failure fields can be changed, and a blank value keeps them', async () => {
  const g = await pcGame();
  await g.command('!aura deathsaves success my_succ , other');
  await g.command('!aura deathsaves failure my_fail');
  assert.equal(g.hcState().dsSuccessAttr, 'my_succ,other');
  assert.equal(g.hcState().dsFailureAttr, 'my_fail');
  await g.command('!aura deathsaves failure');
  assert.equal(g.hcState().dsFailureAttr, 'my_fail');
  g.stop();
});

test('one counter field counts as that many saves', async () => {
  const g = await pcGame({ fields: false });
  await g.command('!aura deathsaves success saves');
  await g.command('!aura deathsaves failure fails');
  for (const [name, current] of Object.entries({ saves: '3', fails: '2' })) {
    g.add('attribute', { name, current, characterid: g.pc.ch.id });
  }
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.equal(marker(g.pc.token), 'green');
  g.stop();
});

const MARKERS = [{ name: 'Down', tag: 'Down::12', url: 'https://example.test/down.png' }, { name: 'Plain' }];

test('the markers can be changed, checked against the game and turned off', async () => {
  const g = await pcGame({ markers: MARKERS });
  await g.command('!aura deathsaves dyingmarker status_Down::12');
  assert.equal(g.hcState().dsDyingMarker, 'Down::12');
  assert.match(g.allChat(), /Dying marker set to "Down::12"\./);
  await g.command('!aura deathsaves stablemarker nowhere');
  assert.match(g.allChat(), /Stable marker set to "nowhere", but it is not a marker/);
  await g.command('!aura deathsaves stablemarker');
  assert.equal(g.hcState().dsStableMarker, '');
  assert.match(g.allChat(), /Stable marker turned off/);
  g.stop();
});

test('!aura deathsaves markers lists each marker with Set buttons', async () => {
  const g = await pcGame({ markers: MARKERS });
  const before = g.chat.length;
  await g.command('!aura deathsaves markers');
  const out = g.chatSince(before);
  assert.match(out, /!aura deathsaves dyingmarker Down::12/);
  assert.match(out, /down\.png/);
  assert.match(out, /\(none\)/, 'a marker with no picture');
  g.stop();
});

test('unreadable campaign markers are logged and treated as none', async () => {
  const g = await pcGame({ markers: MARKERS });
  g.campaign.attrs.token_markers = '{broken';
  await g.command('!aura deathsaves markers');
  assert.match(g.allChat(), /No campaign markers found/);
  await g.command('!aura deathsaves dyingmarker Down::12');
  assert.match(g.allChat(), /Dying marker set to "Down::12", but it is not a marker/);
  assert.equal(g.logs.filter((l) => /failed to parse token markers/.test(l)).length, 2);
  g.stop();
});

test('!aura deathsaves sync says what it did and what it skipped', async () => {
  const g = await pcGame();
  const npc = g.token({ name: 'Ogre' });
  const loose = g.token({ name: 'Crate', character: false });
  const gone = g.token({ name: 'Ghost', character: false, extra: { represents: '-missing' } });
  await g.command('!aura deathsaves sync');
  assert.match(g.allChat(), /Select tokens, then run/);
  await g.command('!aura deathsaves sync', [g.pc.token, g.pc.token, npc.token, loose.token, gone.token, { id: 'x' }]);
  assert.match(g.allChat(), /queued for 1 player character\(s\)\. Skipped 1 NPC\(s\) and 2 unlinked/);
  await g.command('!aura deathsaves off');
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.match(g.allChat(), /Death Save Integration is off\. Turn it on/);
  g.stop();
});

test('sync says so when DeathTracker handles death saves', async () => {
  const g = await pcGame();
  g.sandbox.state.ModOwners = { deathSaves: 'DeathTracker' };
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.match(g.allChat(), /Death saves are handled by DeathTracker \(not installed\)/);
  g.stop();
});

test('an unknown !aura deathsaves option shows the options', async () => {
  const g = await pcGame();
  await g.command('!aura deathsaves nonsense');
  assert.match(g.allChat(), /Death saves: use on, off, toggle/);
  g.stop();
});

test('!aura deathsaves watch records values, reports changes and can be reset or turned off', async () => {
  // Above 0 HP with the watch off, so nothing arms it but the command itself.
  const g = await pcGame({ hp: 5 });
  g.hcState().dsAttrWatch = {};
  g.hcState().dsAttrWatchActive = {};
  const say = async (arg = '', selected = [g.pc.token]) => {
    const before = g.chat.length;
    await g.command(`!aura deathsaves watch ${arg}`, selected);
    return g.chatSince(before);
  };
  assert.match(await say('', []), /Select tokens, then run/);
  assert.match(await say('status'), /No characters are being watched/);
  assert.match(await say(), /live watch on; starting values recorded.*deathsave_succ1="0"/);
  assert.match(await say(), /nothing changed/);
  g.saves.deathsave_succ1.set('current', '1');
  g.saves.deathsave_succ2.set('current', '');
  g.saves.deathsave_succ3.remove();
  const changes = await say();
  assert.match(changes, /deathsave_succ1: "0" → "1"/);
  assert.match(changes, /deathsave_succ2: value cleared \(was "0"\)/);
  assert.match(changes, /deathsave_succ3: no longer present/);
  g.saves.deathsave_succ2.set('current', '1');
  g.add('attribute', { name: 'deathsave_succ3', current: '0', characterid: g.pc.ch.id });
  const more = await say();
  assert.match(more, /deathsave_succ2: new value "1"/);
  assert.match(more, /deathsave_succ3: now present as "0"/);
  assert.match(await say('reset'), /starting values recorded again/);
  const before = g.chat.length;
  await g.command('!aura deathsaves watchstatus');
  assert.match(g.chatSince(before), /Characters watched:\D*1.*Hero.*deathsave_succ1="1"/s);
  assert.match(await say('off'), /turned off for Hero/);
  assert.equal(g.hcState().dsAttrWatchActive[g.pc.ch.id], false);
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.equal(g.hcState().dsAttrWatchActive[g.pc.ch.id], false, 'sync does not turn it back on');
  g.stop();
});

test('watch needs fields to watch and a linked token, and copes with a deleted character', async () => {
  const g = await pcGame();
  const loose = g.token({ name: 'Crate', character: false });
  await g.command('!aura deathsaves watch', [loose.token, { id: 'x' }]);
  assert.match(g.allChat(), /not linked to a character/);
  g.hcState().dsAttrWatchActive = { '-gone': true };
  await g.command('!aura deathsaves watch status');
  assert.match(g.allChat(), /-gone/);
  g.hcState().dsSuccessAttr = '';
  g.hcState().dsFailureAttr = '';
  await g.command('!aura deathsaves watch', [g.pc.token]);
  assert.match(g.allChat(), /No death-save fields to watch/);
  g.stop();
});

test('a watched character announces each field change to the GM', async () => {
  const g = await pcGame();
  await g.command('!aura deathsaves watch', [g.pc.token]);
  const heard = async (value) => {
    const before = g.chat.length;
    await tick(g, 'deathsave_succ1', value);
    return g.chatSince(before);
  };
  assert.match(await heard('1'), /Hero:.*deathsave_succ1: "0" → "1"/);
  assert.equal(await heard('1'), '', 'the same value again says nothing');
  assert.match(await heard(''), /value cleared \(was "1"\)/);
  assert.match(await heard('1'), /new value "1"/);
  g.stop();
});

test('!aura deathsaves attrs lists the attributes that match a filter', async () => {
  const g = await pcGame();
  g.saves.deathsave_fail1.set('max', '1');
  await g.command('!aura deathsaves attrs');
  assert.match(g.allChat(), /Select a token, then run/);
  const before = g.chat.length;
  await g.command('!aura deathsaves attrs FAIL', [g.pc.token]);
  const out = g.chatSince(before);
  assert.match(out, /Hero: 3 attribute\(s\) matching "FAIL"/);
  assert.match(out, /deathsave_fail1 = "0" \/ "1"/);
  assert.doesNotMatch(out, /deathsave_succ/);
  await g.command('!aura deathsaves attrs zzz', [g.pc.token]);
  assert.match(g.allChat(), /No legacy attributes on "Hero" matching "zzz"/);
  for (let i = 0; i < 70; i += 1) g.add('attribute', { name: `many${i}`, current: '', characterid: g.pc.ch.id });
  const start = g.chat.length;
  await g.command('!aura deathsaves attrs many', [g.pc.token]);
  assert.equal(g.chat.length - start, 2, 'a long list is sent in pieces');
  await g.command('!aura deathsaves attrs', [g.token({ character: false }).token, { id: 'x' }]);
  assert.match(g.allChat(), /not linked to a character/);
  g.stop();
});

test('!aura deathsaves debug shows what HealthColors reads for a token', async () => {
  const g = await pcGame();
  await g.command('!aura deathsaves debug');
  assert.match(g.allChat(), /Select a token, then run/);
  const before = g.chat.length;
  await g.command('!aura deathsaves debug', [g.pc.token, { id: 'x' }]);
  const out = g.chatSince(before);
  assert.match(out, /Hero/);
  assert.match(out, /deathsave_succ1="0"/);
  assert.match(out, /watched fields stored as legacy attributes: 6\/6/);
  assert.match(out, /status_skull=true/);
  await g.command('!aura deathsaves debug', [g.token({ name: 'Crate', character: false }).token]);
  assert.match(g.allChat(), /Crate/);
  g.stop();
});

for (const [sandboxVersion, expected] of [
  ['1.5', /read live through the sheet-item API/],
  ['1.0', /this game runs Mod Script Sandbox v1\.0\. Live reading needs v1\.5/],
  ['', /did not report its version, so check the API console s/],
]) {
  test(`debug explains Beacon reads on sandbox "${sandboxVersion}"`, async () => {
    const g = await pcGame({ fields: false, sandboxVersion, globals: { getSheetItem: async () => '0' } });
    const before = g.chat.length;
    await g.command('!aura deathsaves debug', [g.pc.token]);
    assert.match(g.chatSince(before), expected);
    g.stop();
  });
}

for (const sandboxVersion of ['1.0', '']) {
  test(`sandbox "${sandboxVersion}" is reported once, when a Beacon sheet is first read`, async () => {
    const g = await pcGame({ fields: false, sandboxVersion });
    await g.command('!aura deathsaves sync', [g.pc.token]);
    await g.command('!aura deathsaves sync', [g.pc.token]);
    assert.equal(g.allChat().match(/Shown once per sandbox start/g)?.length, 1);
    g.stop();
  });
}

test('a sandbox whose Campaign() fails is treated as version unknown', async () => {
  const g = await pcGame({ fields: false });
  g.sandbox.Campaign = () => {
    throw new Error('no campaign');
  };
  await g.command('!aura deathsaves debug', [g.pc.token]);
  assert.match(g.allChat(), /did not report its version/);
  assert.ok(g.logs.some((l) => /could not read the Mod Script Sandbox version: no campaign/.test(l)));
  g.stop();
});

test('Beacon sheets are read through getSheetItem, and unknown fields are not asked for again', async () => {
  const asked = [];
  const getSheetItem = async (id, name) => {
    asked.push(name);
    if (/^deathsave_fail[123]$/.test(name)) return 1;
    if (/^deathsave_succ\d$/.test(name)) return null;
    throw new Error(`unknown field ${name}`);
  };
  const g = await pcGame({ fields: false, globals: { getSheetItem } });
  await g.command('!aura deathsaves watch', [g.pc.token]);
  assert.equal(marker(g.pc.token), 'dead');
  assert.equal(g.hcState().dsFieldStatus.deathsave_fail1, 'ok');
  assert.equal(g.hcState().dsFieldStatus.deathsave_failure1, 'bad');
  asked.length = 0;
  await g.command('!aura deathsaves watch', [g.pc.token]);
  assert.ok(asked.includes('deathsave_fail1'));
  assert.ok(!asked.includes('deathsave_failure1'));
  g.stop();
});

test('a getSheetItem that throws outright marks the field as unknown', async () => {
  const getSheetItem = () => {
    throw new Error('broken');
  };
  const g = await pcGame({ fields: false, globals: { getSheetItem } });
  await g.command('!aura deathsaves watch', [g.pc.token]);
  assert.equal(g.hcState().dsFieldStatus.deathsave_succ1, 'bad');
  g.stop();
});

/** A setup that gives the Mod's chat reads (!hcprobe) to `onProbe`, and sends other chat as usual. */
function interceptProbes(onProbe) {
  return (g) => {
    const { sendChat } = g.sandbox;
    g.sandbox.sendChat = (who, text, callback, options) =>
      text.startsWith('!hcprobe') ? onProbe(text, callback) : sendChat(who, text, callback, options);
  };
}

/** Answers a chat read like Roll20's parser: `answer(field)`, or the reference unresolved. */
function answerProbes(answer, probes = []) {
  return interceptProbes((text, callback) => {
    probes.push(text);
    const content = text.replaceAll(/@\{[^|]+\|([^}]+)\}/g, (whole, name) => answer(name) ?? whole);
    setImmediate(() => callback([{ content }]));
  });
}

test('without getSheetItem the fields are read through the chat parser', async () => {
  const probes = [];
  const setup = answerProbes((name) => (name.startsWith('deathsave_succ') ? '1' : undefined), probes);
  const g = await pcGame({ fields: false, setup });
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.match(probes[0], /@\{Hero\|deathsave_succ1\}/);
  assert.equal(marker(g.pc.token), 'green', 'unresolved failure fields count as not ticked');
  g.stop();
});

test('a failed chat read is logged and not retried straight away', async () => {
  let tries = 0;
  const setup = interceptProbes(() => {
    tries += 1;
    throw new Error('chat is down');
  });
  const g = await pcGame({ fields: false, setup });
  await g.command('!aura deathsaves sync', [g.pc.token]);
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.equal(tries, 1);
  assert.ok(g.logs.some((l) => /probe send failed for ref Hero: Error: chat is down/.test(l)));
  assert.ok(g.logs.some((l) => /probe failed for character \S+ \(Hero\); suppressing retries/.test(l)));
  g.stop();
});

test('a character whose name would break the chat read is skipped', async () => {
  const g = await pcGame({ fields: false, name: 'Her|o' });
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.ok(g.logs.some((l) => /probe failed for character \S+; suppressing retries/.test(l)));
  g.stop();
});

test('no more than 24 fields are read through chat at once', async () => {
  const g = await pcGame({ fields: false, setup: answerProbes(() => '0') });
  const names = Array.from({ length: 30 }, (_, i) => `field${i}`).join(',');
  await g.command(`!aura deathsaves success ${names}`);
  await g.command('!aura deathsaves sync', [g.pc.token]);
  assert.ok(g.logs.some((l) => /field cap reached for \S+; probing 24 of/.test(l)));
  g.stop();
});

test('the poller re-reads a downed, watched PC on a Beacon sheet, and no one else', async () => {
  const polls = [];
  let reads = 0;
  const globals = {
    getSheetItem: async (id, name) => {
      reads += 1;
      return name.includes('fail') ? 1 : 0;
    },
    setInterval: (fn) => polls.push(fn),
  };
  const g = await pcGame({ fields: false, globals, hp: 5 });
  g.pc.token.set({ bar1_value: '0' });
  const poll = async () => {
    reads = 0;
    polls[0]();
    await g.fire('nothing');
    return reads;
  };
  g.hcState().dsAttrWatchActive = { '-gone': true, [g.pc.ch.id]: true };
  assert.ok((await poll()) > 0);
  assert.equal(marker(g.pc.token), 'dead');
  g.pc.token.set({ bar1_value: '5' });
  assert.equal(await poll(), 0, 'above 0 HP');
  g.pc.ch.set('controlledby', '');
  assert.equal(await poll(), 0, 'not a PC');
  g.hcState().dsAttrWatchActive = {};
  assert.equal(await poll(), 0, 'not watched');
  g.hcState().deathSavesOn = false;
  assert.equal(await poll(), 0, 'death saves off');
  g.stop();
});

test("JavaScript's built-in names are not death-save fields", async () => {
  const g = await pcGame();
  for (const [word, key] of [
    ['success', 'dsSuccessAttr'],
    ['failure', 'dsFailureAttr'],
  ]) {
    const was = g.hcState()[key];
    for (const fields of ['constructor', '__proto__', 'Constructor', 'my_field, constructor']) {
      const before = g.chat.length;
      await g.command(`!aura deathsaves ${word} ${fields}`);
      assert.equal(g.hcState()[key], was, fields);
      assert.ok(g.chatSince(before).includes(`Cannot set ${key} to`), fields);
    }
  }
  g.stop();
});

test('a built-in name saved as a death-save field by an older version is skipped', async () => {
  const g = await pcGame({ hp: 0 });
  g.hcState().dsSuccessAttr = `constructor,__proto__,${SUCCESSES.join(',')}`;
  for (const name of SUCCESSES) await tick(g, name);
  await g.command('!aura deathsaves sync', [g.pc.token]);
  await g.command('!aura deathsaves debug', [g.pc.token]);
  assert.equal(marker(g.pc.token), 'green');
  g.stop();
});

test('a sheet that cannot be read is left alone for 30 seconds, then tried again', async () => {
  let now = 1_000_000;
  class FakeDate extends Date {
    static now() {
      return now;
    }
  }
  const g = createSandbox({ globals: { Date: FakeDate } });
  const { token } = g.token({ name: 'Hero', controlledby: 'p1', hp: 0 });
  await g.ready();
  let asked = 0;
  const { sendChat } = g.sandbox;
  g.sandbox.sendChat = (who, text, ...rest) => {
    if (text.startsWith('!hcprobe')) {
      asked += 1;
      throw new Error('busy');
    }
    sendChat(who, text, ...rest);
  };
  for (const [ms, total] of [
    [0, 1],
    [29_000, 1],
    [2_000, 2],
  ]) {
    now += ms;
    const before = g.chat.length;
    await g.command('!aura deathsaves debug', [token]);
    assert.equal(asked, total, `after ${ms} ms`);
    assert.match(g.chatSince(before), /Hero/, 'the GM is answered all the same');
  }
  assert.ok(g.logs.some((l) => /probe failed for character .* suppressing retries for 30000ms/.test(l)));
  g.stop();
});

test('a sheet that never answers is asked again after 15 seconds', async () => {
  const later = [];
  const globals = {
    setTimeout: (fn, ms) => {
      if (ms < 15_000) return setTimeout(fn, ms);
      later.push({ fn, ms });
      return undefined;
    },
  };
  const g = createSandbox({ globals });
  const { token } = g.token({ name: 'Hero', controlledby: 'p1', hp: 0 });
  await g.ready();
  let asked = 0;
  const { sendChat } = g.sandbox;
  g.sandbox.sendChat = (who, text, ...rest) => {
    if (text.startsWith('!hcprobe')) asked += 1;
    else sendChat(who, text, ...rest);
  };
  await g.command('!aura deathsaves debug', [token]);
  await g.command('!aura deathsaves debug', [token]);
  assert.equal(asked, 1, 'not while the first is waiting');
  assert.equal(later.length, 1);
  assert.equal(later[0].ms, 15_000);
  later[0].fn();
  await g.command('!aura deathsaves debug', [token]);
  assert.equal(asked, 2);
  g.stop();
});
