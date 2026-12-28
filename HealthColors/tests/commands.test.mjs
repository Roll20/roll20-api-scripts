// The !aura settings commands, token refreshes, and changes made by sheets and other Mods.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox, wait } from './roll20-stub.mjs';

/** A started game with one NPC token (Goblin, 10/10 HP, bar 1 linked to its hp attribute). */
async function game(options = {}) {
  const g = createSandbox(options);
  g.gob = g.token({ name: 'Goblin', hp: 10, max: 10 });
  g.hp = g.add('attribute', { name: 'hp', current: '10', max: '10', characterid: g.gob.ch.id });
  g.gob.token.set({ bar1_link: g.hp.id });
  await g.ready();
  return g;
}

/**
 * Changes the linked hp attribute the way a sheet or another Mod does.
 *
 * @param {object} g The game.
 * @param {object} updates Attribute changes.
 * @param {object} [tokenUpdates] What Roll20 has already copied to the token.
 */
async function changeHp(g, updates, tokenUpdates = {}) {
  const prev = { current: g.hp.get('current'), max: g.hp.get('max') };
  g.hp.set(updates);
  g.gob.token.set(tokenUpdates);
  await g.fire('change:attribute', g.hp, prev);
}

test('each settings command changes its setting, and keeps it when the value is bad', async () => {
  const g = await game();
  const cases = [
    ['pc', 'PCAura', false],
    ['npc', 'NPCAura', false],
    ['dead', 'auraDead', false],
    ['deadpc', 'auraDeadPC', false],
    ['oneoff', 'OneOff', true],
    ['fx', 'FX', false],
    ['lock', 'auraLockPlayers', false],
    ['gmpc no', 'GM_PCNames', 'No'],
    ['gmnpc off', 'GM_NPCNames', 'Off'],
    ['pcpc yes', 'PCNames', 'Yes'],
    ['pcnpc maybe', 'NPCNames', 'Yes'],
    ['deadfx Gong', 'auraDeadFX', 'Gong'],
    ['deadfx none', 'auraDeadFX', 'None'],
    ['size 1.5', 'AuraSize', 1.5],
    ['a2size -3', 'Aura2Size', 5],
    ['a1shape circle border', 'Aura1Shape', 'Circle Border'],
    ['a2shape circle', 'Aura2Shape', 'Circle'],
    ['opacity 50', 'auraOpacity', 50],
    ['opacity 0', 'auraOpacity', 50],
    ['a1tint #abcdef', 'Aura1Color', 'ABCDEF'],
    ['a2tint nothex', 'Aura2Color', '806600'],
    ['perc 80 50', 'auraPercPC', 80],
    ['perc x 200', 'auraPerc', 50],
    ['palette colorblind', 'colorPalette', 'colorblind'],
    ['palette nosuch', 'colorPalette', 'colorblind'],
    ['bar 3', 'auraBar', 'bar3'],
    ['bar 9', 'auraBar', 'bar3'],
    ['off', 'auraColorOn', false],
    ['on', 'auraColorOn', true],
  ];
  for (const [command, key, expected] of cases) {
    await g.command(`!aura ${command}`);
    assert.equal(g.hcState()[key], expected, command);
  }
  assert.match(g.allChat(), /Health bar set to bar3/);
  assert.match(g.allChat(), /Invalid bar "9"/);
  g.stop();
});

test('!aura set checks each value the way the One-Click options do', async () => {
  const g = await game();
  const cases = [
    ['auraBar bar2', 'auraBar', 'bar2'],
    ['auraBar bar7', 'auraBar', 'bar2'],
    ['auraOpacity 40', 'auraOpacity', 40],
    ['auraOpacity 0', 'auraOpacity', 40],
    ['Aura2Shape Circle', 'Aura2Shape', 'Circle'],
    ['HealFX glow-holy', 'HealFX', 'glow-holy'],
    ['HurtFX explode-blood', 'HurtFX', 'explode-blood'],
    ['FX off', 'FX', false],
    ['FX perhaps', 'FX', false],
    ['dsDyingMarker red', 'dsDyingMarker', 'red'],
    ['auraTint on', 'auraTint', true],
  ];
  for (const [command, key, expected] of cases) {
    await g.command(`!aura set ${command}`);
    assert.equal(g.hcState()[key], expected, command);
  }
  assert.match(g.allChat(), /auraTint is now true/);
  g.stop();
});

test('the language is matched by code or alias, whatever its case', async () => {
  const g = await game();
  for (const [typed, code] of [
    ['EN', 'en-US'],
    ['PT-br', 'pt-BR'],
    ['zh', 'zh-TW'],
  ]) {
    await g.command(`!aura set language ${typed}`);
    assert.equal(g.hcState().language, code);
  }
  g.stop();
});

test('!aura set refuses a bad value for every setting that has rules', async () => {
  const g = await game();
  const bad = {
    auraBar: 'bar9',
    auraPercPC: '101',
    auraPerc: 'lots',
    GM_PCNames: 'maybe',
    PCNames: 'maybe',
    GM_NPCNames: 'maybe',
    NPCNames: 'maybe',
    AuraSize: '-1',
    Aura1Shape: 'star',
    auraOpacity: '0',
    Aura1Color: 'green',
    Aura2Size: 'big',
    Aura2Shape: 'Auto',
    Aura2Color: '12345',
    colorPalette: 'constructor',
    dsSuccessAttr: ',',
    dsFailureAttr: 'constructor',
  };
  const onOff = ['auraColorOn', 'auraTint', 'PCAura', 'NPCAura', 'auraDeadPC', 'auraDead', 'auraLockPlayers'];
  onOff.push('OneOff', 'FX', 'deathSavesOn', 'showReadyMessage');
  for (const key of onOff) bad[key] = 'perhaps';
  for (const [key, value] of Object.entries(bad)) {
    const was = g.hcState()[key];
    const before = g.chat.length;
    await g.command(`!aura set ${key} ${value}`);
    const out = g.chatSince(before);
    assert.equal(g.hcState()[key], was, key);
    assert.ok(out.includes(`Cannot set ${key} to`), `${key} is refused: ${out.slice(0, 200)}`);
    assert.ok(out.includes(value), `${key}: the refusal names the value`);
    assert.doesNotMatch(out, /is now/, key);
    assert.equal(g.chat.length - before, 1, `${key}: nothing else is sent`);
  }
  g.stop();
});

test('a refusal says which values there are and what the setting still is', async () => {
  const g = await game();
  for (const [command, values, current] of [
    ['auraBar bar9', 'bar1, bar2, bar3, bar4', 'bar1'],
    ['FX perhaps', 'on, off', 'true'],
    ['Aura1Shape star', 'Auto, Auto Border, Keep, Circle', 'Auto'],
    ['Aura2Shape Auto', 'Use: Circle, Square', 'Square'],
    ['colorPalette nosuch', 'default, colorblind', 'default'],
  ]) {
    const before = g.chat.length;
    await g.command(`!aura set ${command}`);
    const out = g.chatSince(before);
    assert.ok(out.includes(values), command);
    assert.ok(out.includes(`It is still ${current}.`), command);
  }
  g.stop();
});

test('!aura set refuses an unknown effect without saying it was set', async () => {
  const g = await game();
  for (const [key, word] of [
    ['HealFX', 'heal'],
    ['HurtFX', 'hurt'],
  ]) {
    const was = g.hcState()[key];
    const before = g.chat.length;
    await g.command(`!aura set ${key} nosuch`);
    const out = g.chatSince(before);
    assert.equal(g.hcState()[key], was);
    assert.ok(out.includes(`Unknown ${word} effect`), out);
    assert.ok(out.includes(was), 'the refusal says what is kept');
    assert.doesNotMatch(out, /is now|undefined/);
    assert.equal(g.chat.length - before, 1);
    await g.command(`!aura set ${key} default`);
    assert.match(g.allChat(), new RegExp(`${key} is now ${was}`), 'the value it already has is accepted');
  }
  g.stop();
});

test('a refused value is escaped', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!aura set auraBar @{selected|hp}');
  assert.match(g.chatSince(before), /Cannot set auraBar/);
  assert.doesNotMatch(g.chatSince(before), /@\{selected/);
  g.stop();
});

test("JavaScript's built-in names are not palettes", async () => {
  const g = await game();
  for (const name of ['constructor', '__proto__', 'toString', 'nosuch']) {
    const before = g.chat.length;
    await g.command(`!aura palette ${name}`);
    assert.equal(g.hcState().colorPalette, 'default', name);
    assert.match(g.chatSince(before), /Cannot set colorPalette to/, name);
  }
  await g.command('!aura palette');
  assert.equal(g.hcState().colorPalette, 'default');
  g.hcState().colorPalette = 'constructor';
  await g.change(g.gob.token, { bar1_value: '5' });
  assert.equal(g.gob.token.get('aura1_color'), '#ffff00', 'one saved by an older version shows the default');
  g.stop();
});

test('an unknown language is refused and the language kept', async () => {
  const g = await game();
  await g.command('!aura set language fr');
  const before = g.chat.length;
  await g.command('!aura set language klingon');
  assert.equal(g.hcState().language, 'fr');
  const out = g.chatSince(before);
  assert.match(out, /Langue inconnue.*klingon/, 'the refusal names what was typed');
  assert.match(out, /en-US, /, 'and lists the languages there are');
  assert.doesNotMatch(out, /HealthColors parle maintenant/);
  assert.equal(g.chat.length - before, 1, 'the menu is not shown again');
  g.stop();
});

test('an unknown language is escaped in the refusal', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!aura set language @{selected|hp}');
  assert.match(g.chatSince(before), /Unknown language/);
  assert.doesNotMatch(g.chatSince(before), /@\{selected/);
  g.stop();
});

test("JavaScript's built-in names are not languages", async () => {
  const g = await game();
  for (const name of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    const before = g.chat.length;
    await g.command(`!aura set language ${name}`);
    assert.equal(g.hcState().language, 'en-US', name);
    assert.ok(
      g.chatSince(before).includes(`Unknown language "${name}"`) ||
        g.chatSince(before).includes(`Unknown language &quot;${name}&quot;`),
      name,
    );
  }
  g.stop();
});

test('a One-Click language that does not exist is ignored', async () => {
  for (const language of ['klingon', 'constructor', '__proto__']) {
    const globalconfig = { 'aura/tinthealthcolors': { lastsaved: 100, language } };
    const g = await game({ globals: { globalconfig } });
    assert.equal(g.hcState().language, 'en-US', language);
    g.stop();
  }
});
test('the Help handout lists every language with its own name and flag', async () => {
  const g = await game();
  const notes = g.handouts()[0].get('notes');
  for (const [code, flag, country, name] of [
    ['af', '1f1ff-1f1e6', 'South Africa', 'Afrikaans'],
    ['nl', '1f1f3-1f1f1', 'the Netherlands', 'Nederlands'],
    ['pt-BR', '1f1e7-1f1f7', 'Brazil', 'Português - Brasil'],
    ['zh-TW', '1f1f9-1f1fc', 'Taiwan', '正體中文'],
  ]) {
    assert.ok(notes.includes(`!aura set language ${code}"`), code);
    assert.ok(notes.includes(`${flag}.svg" alt="Flag of ${country}"`), code);
    assert.ok(notes.includes(name), code);
  }
  await g.command('!aura set language he');
  assert.match(g.handouts()[0].get('notes'), /direction:rtl/, 'Hebrew reads right to left');
  g.stop();
});

test('!aura forceall refreshes every token and !aura update the selected ones', async () => {
  const g = await game();
  g.gob.token.set({ bar1_value: '5' });
  await g.command('!aura forceall');
  await wait(20);
  assert.equal(g.gob.token.get('aura1_color'), '#ffff00');
  assert.match(g.allChat(), /Refreshing 1 tokens/);
  assert.match(g.allChat(), /Finished refreshing/);
  await g.command('!aura update');
  assert.match(g.allChat(), /Select one or more tokens first/);
  g.gob.token.set({ bar1_value: '0', name: '' });
  await g.command('!aura update', [g.gob.token, { id: 'x' }]);
  assert.equal(g.gob.token.get('aura1_color'), '#000000');
  assert.match(g.allChat(), /Updated 1 token/);
  assert.equal(g.fx.length, 0, 'a refresh plays no effects');
  g.stop();
});

test('!aura reset and reset-all restore the defaults; reset-all remembers the welcome card', async () => {
  const g = await game();
  await g.command('!aura size 3');
  await g.command('!aura reset');
  assert.equal(g.hcState().AuraSize, 0.35);
  assert.match(g.allChat(), /All settings are back to their defaults/);
  await g.command('!aura size 3');
  g.hcState().notices = { installed: true };
  await g.command('!aura reset-all');
  assert.equal(g.hcState().AuraSize, 0.35);
  assert.equal(g.hcState().notices.installed, true);
  assert.match(g.allChat(), /Reset all: defaults restored/);
  g.stop();
});

test('entering tint mode frees Aura 1, and leaving it puts the aura back', async () => {
  const g = await game();
  await g.change(g.gob.token, { bar1_value: '5' });
  await g.command('!aura tint');
  await wait(20);
  assert.equal(g.gob.token.get('aura1_radius'), 0);
  assert.equal(g.gob.token.get('aura1_options'), 'circle');
  assert.equal(g.gob.token.get('tint_color'), '#ffff00');
  await g.command('!aura tint');
  await wait(20);
  assert.equal(g.gob.token.get('tint_color'), 'transparent');
  assert.equal(g.gob.token.get('aura1_color'), '#ffff00');
  g.stop();
});

test('turning HealthColors off takes its colours off; on puts them back, and other tints stay', async () => {
  const g = await game();
  await g.change(g.gob.token, { bar1_value: '5' });
  const kil = g.token({ name: 'Kildrak', hp: 13, max: 13 });
  kil.token.set('tint_color', '#8b5a2b');
  await g.command('!aura off');
  await wait(20);
  assert.equal(g.gob.token.get('aura1_radius'), 0);
  assert.equal(g.gob.token.get('aura1_color'), 'transparent');
  assert.equal(kil.token.get('tint_color'), '#8b5a2b');
  // A forced refresh while off keeps the tokens plain
  await g.command('!aura forceall');
  await wait(20);
  assert.equal(g.gob.token.get('aura1_radius'), 0);
  await g.command('!aura on');
  await wait(20);
  assert.equal(g.gob.token.get('aura1_color'), '#ffff00');
  assert.equal(kil.token.get('tint_color'), '#8b5a2b');
  g.stop();
});

test('off in tint mode takes the tint off', async () => {
  const g = await game();
  await g.command('!aura tint');
  await wait(20);
  await g.change(g.gob.token, { bar1_value: '5' });
  assert.equal(g.gob.token.get('tint_color'), '#ffff00');
  await g.command('!aura off');
  await wait(20);
  assert.equal(g.gob.token.get('tint_color'), 'transparent');
  g.stop();
});

test('aura opacity adds an alpha channel to the colour', async () => {
  const g = await game();
  await g.command('!aura opacity 50');
  await g.change(g.gob.token, { bar1_value: '5' });
  assert.equal(g.gob.token.get('aura1_color'), '#ffff0080');
  g.stop();
});

test('a token above the percentage threshold shows no colour', async () => {
  const g = await game();
  await g.command('!aura perc 50 50');
  await g.change(g.gob.token, { bar1_value: '4' });
  assert.match(g.gob.token.get('aura1_color'), /^#/);
  await g.change(g.gob.token, { bar1_value: '9' });
  assert.equal(g.gob.token.get('aura1_color'), 'transparent');
  g.stop();
});

test('a token whose bar has no maximum loses its colour', async () => {
  const g = await game();
  await g.change(g.gob.token, { bar1_value: '5' });
  await g.change(g.gob.token, { bar1_max: '' });
  assert.equal(g.gob.token.get('aura1_color'), 'transparent');
  g.stop();
});

test('the Help handout is rebuilt on request, and a failure is reported', async () => {
  const g = await game();
  g.handouts()[0].set({ notes: '', avatar: '' });
  await g.command('!aura handout');
  assert.match(g.handouts()[0].get('notes'), /Help and reference/);
  assert.match(g.handouts()[0].get('avatar'), /0og22VUV242thmX/);
  g.handouts().forEach((h) => h.remove());
  g.sandbox.createObj = () => {
    throw new Error('no handouts');
  };
  await g.command('!aura handout');
  assert.match(g.allChat(), /Could not create the Help handout/);
  assert.ok(g.logs.some((l) => /could not update the Help handout: no handouts/.test(l)));
  g.stop();
});

test('HP changed through the linked attribute updates the token and plays one effect', async () => {
  const g = await game();
  await changeHp(g, { current: '5' });
  await wait(80);
  assert.equal(Number(g.gob.token.get('bar1_value')), 5, 'the bar is brought up to date');
  assert.equal(g.gob.token.get('aura1_color'), '#ffff00');
  assert.equal(g.fx.length, 1);
  await g.change(g.gob.token, { bar1_value: '4' });
  assert.equal(g.fx.length, 1, 'the token change that follows plays no second effect');
  g.stop();
});

test('an attribute change overtaken by another leaves the newer value alone', async () => {
  const g = await game();
  await changeHp(g, { current: '5' }, { bar1_value: '2' });
  await wait(80);
  assert.equal(g.gob.token.get('bar1_value'), '2');
  await changeHp(g, { current: '4' });
  g.gob.token.remove();
  await wait(80);
  assert.equal(g.fx.length, 0);
  g.stop();
});

test('a new maximum alone recolours the token without an effect', async () => {
  const g = await game();
  await changeHp(g, { max: '20' }, { bar1_max: '20' });
  await wait(80);
  assert.equal(g.gob.token.get('aura1_color'), '#ffff00');
  await changeHp(g, {});
  await changeHp(g, { max: '30' });
  g.gob.token.remove();
  await wait(80);
  assert.equal(g.fx.length, 0);
  g.stop();
});

test('attribute changes are ignored while HealthColors is off', async () => {
  const g = await game();
  await g.command('!aura off');
  await changeHp(g, { current: '5' });
  await wait(80);
  assert.equal(g.gob.token.get('bar1_value'), '10');
  g.stop();
});

test('a token placed on the page is coloured once it settles', async () => {
  const g = await game();
  const orc = g.token({ name: 'Orc', hp: 5, max: 10 });
  const gone = g.token({ name: 'Gone', hp: 5, max: 10 });
  await g.fire('add:graphic', orc.token);
  await g.fire('add:graphic', gone.token);
  gone.token.remove();
  await wait(450);
  assert.equal(orc.token.get('aura1_color'), '#ffff00');
  assert.equal(gone.token.get('aura1_color'), undefined);
  g.stop();
});

test('TokenMod changes are observed, and an update that is not a token is refused', async () => {
  let observer;
  const TokenMod = {
    ObserveTokenChange: (fn) => {
      observer = fn;
    },
  };
  const g = await game({ globals: { TokenMod } });
  const prev = g.gob.token.toJSON();
  g.gob.token.set({ bar1_value: '5' });
  observer(g.gob.token, prev);
  assert.equal(g.gob.token.get('aura1_color'), '#ffff00');
  g.sandbox.HealthColors.update(g.gob.ch);
  assert.match(g.allChat(), /not a token/);
  g.stop();
});

test('!aura owner explains itself, refreshes DeathTracker and survives its errors', async () => {
  let told = 0;
  const DeathTracker = {
    isManagingDeathSaves: () => true,
    ownersChanged: () => {
      told += 1;
      throw new Error('not ready');
    },
  };
  const g = await game({ globals: { DeathTracker } });
  await g.command('!aura owner nonsense HealthColors');
  assert.equal(told, 0);
  await g.command('!aura owner deathsaves HealthColors');
  assert.equal(g.sandbox.state.ModOwners.deathSaves, 'HealthColors');
  assert.equal(told, 1);
  assert.ok(g.logs.some((l) => /DeathTracker could not refresh: not ready/.test(l)));
  await g.command('!aura owner effects none');
  assert.equal(g.sandbox.state.ModOwners.effects, 'off');
  await g.change(g.gob.token, { bar1_value: '5' });
  assert.equal(g.fx.length, 0);
  g.stop();
});

test('One-Click options apply once per save', async () => {
  const globalconfig = { 'aura/tinthealthcolors': { lastsaved: 100, auraTint: 'true', auraBar: ' ' } };
  const start = async (state) => {
    const g = createSandbox({ state, globals: { globalconfig } });
    await g.ready();
    g.stop();
    return g;
  };
  const first = await start({});
  assert.equal(first.hcState().auraTint, true);
  assert.equal(first.hcState().auraBar, 'bar1', 'a blank option is left alone');
  first.hcState().auraTint = false;
  const second = await start(first.sandbox.state);
  assert.equal(second.hcState().auraTint, false, 'an in-game change survives a restart');
  globalconfig['aura/tinthealthcolors'] = { lastsaved: 200 };
  const third = await start(second.sandbox.state);
  assert.match(third.allChat(), /no settings changed/);
});

test('settings saved by old versions are brought up to date', async () => {
  const g = await game();
  const { state } = g.sandbox;
  g.stop();
  Object.assign(state.HealthColors, { pcDyingOn: true, pcDyingMarker: 'blue', Aura1Shape: 'Circle' });
  for (const key of ['deathSavesOn', 'dsDyingMarker', 'auraShapeApplied']) delete state.HealthColors[key];
  const again = createSandbox({ state });
  await again.ready();
  const s = again.hcState();
  assert.equal(s.deathSavesOn, true);
  assert.equal(s.dsDyingMarker, 'blue');
  assert.equal(s.pcDyingOn, undefined);
  assert.equal(s.Aura1Shape, 'Keep');
  again.stop();
});

test('the menu says when DeathTracker handles the death saves', async () => {
  const g = await game({ globals: { DeathTracker: { isManagingDeathSaves: () => true } } });
  await g.command('!aura owner deathsaves DeathTracker');
  const before = g.chat.length;
  await g.command('!aura');
  assert.match(g.chatSince(before), /handled by DeathTracker/);
  g.stop();
});

test('a Help handout from an older version gets the journal icon at start-up, once', async () => {
  const name = 'HealthColors — Help & Reference';
  const g = createSandbox({
    setup: (api) => {
      api.add('handout', { name, avatar: '', notes: '' });
      api.add('handout', { name, avatar: 'https://example.com/old.png', notes: 'a copy' });
    },
  });
  await g.ready();
  assert.equal(g.handouts().length, 2, 'no more handouts are made');
  for (const handout of g.handouts()) assert.match(handout.get('avatar'), /0og22VUV242thmX/);
  assert.equal(g.handouts()[1].get('notes'), 'a copy', 'only the first is rewritten');
  g.stop();
});

test('moving a token that is already coloured changes nothing', async () => {
  const g = await game();
  await g.change(g.gob.token, { bar1_value: '5' });
  const effects = g.fx.length;
  const was = JSON.stringify({ ...g.gob.token.toJSON(), left: 140 });
  await g.change(g.gob.token, { left: 140 });
  assert.equal(JSON.stringify(g.gob.token.toJSON()), was);
  assert.equal(g.fx.length, effects);
  g.stop();
});

test('settings wiped by another script are restored at the next HP change', async () => {
  const g = await game();
  delete g.sandbox.state.HealthColors;
  await g.change(g.gob.token, { bar1_value: '5' });
  assert.equal(g.hcState().AuraSize, 0.35);
  assert.equal(g.gob.token.get('aura1_color'), '#ffff00');
  assert.ok(g.logs.some((l) => /state missing, reverting to defaults/.test(l)));
  g.stop();
});

test('a short command refuses a bad value, says what is allowed and changes nothing', async () => {
  const g = await game();
  const cases = [
    ['size -3', 'AuraSize', /AuraSize to "-3"\. Use: 0, 0\.35, 5…\. It is still 0\.35\./],
    ['a2size big', 'Aura2Size', /Aura2Size to "big"/],
    ['a1shape triangle', 'Aura1Shape', /Aura1Shape to "triangle"\. Use: Auto, Auto Border, Keep, Circle/],
    ['a2shape auto', 'Aura2Shape', /Aura2Shape to "auto"\. Use: Circle,/],
    ['opacity 0', 'auraOpacity', /auraOpacity to "0"\. Use: 1–100\. It is still 100\./],
    ['opacity 101', 'auraOpacity', /auraOpacity to "101"/],
    ['a1tint red', 'Aura1Color', /Aura1Color to "red"\. Use: 00FF00, 806600…/],
    ['a2tint #12345', 'Aura2Color', /Aura2Color to "&#35;12345"/],
    ['perc 150 50', 'auraPercPC', /auraPercPC to "150"\. Use: 0–100\. It is still 100\./],
    ['perc 50', 'auraPerc', /auraPerc to ""\. Use: 0–100/],
    ['gmpc maybe', 'GM_PCNames', /GM_PCNames to "maybe"\. Use: Yes, No, Off\. It is still Yes\./],
    ['pcnpc', 'NPCNames', /NPCNames to ""/],
    ['deadfx', 'auraDeadFX', /auraDeadFX to ""\. Use: None, …\. It is still None\./],
  ];
  for (const [command, key, message] of cases) {
    const was = JSON.stringify(g.hcState());
    const before = g.chat.length;
    await g.command(`!aura ${command}`);
    const said = g.chatSince(before);
    assert.match(said, message, command);
    assert.doesNotMatch(said, /Updating tokens/, `${command}: no update is announced`);
    assert.equal(g.chat.length - before, 1, `${command}: only the warning, no menu`);
    assert.equal(JSON.stringify(g.hcState()), was, `${command}: ${key} is left alone`);
  }
  g.stop();
});

test('a short command with a good value still changes the setting', async () => {
  const g = await game();
  for (const [command, key, value] of [
    ['size 3', 'AuraSize', 3],
    ['size 0,5', 'AuraSize', 0.5],
    ['a1shape circle border', 'Aura1Shape', 'Circle Border'],
    ['opacity 1', 'auraOpacity', 1],
    ['a2tint #00ff00', 'Aura2Color', '00FF00'],
    ['perc 0 100', 'auraPerc', 100],
    ['gmnpc off', 'GM_NPCNames', 'Off'],
    ['deadfx none', 'auraDeadFX', 'None'],
  ]) {
    await g.command(`!aura ${command}`);
    assert.equal(g.hcState()[key], value, command);
  }
  g.stop();
});
