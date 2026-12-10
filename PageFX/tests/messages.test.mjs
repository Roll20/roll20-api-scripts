// What the GM is told when a command cannot be carried out, and how errors
// inside the Mod are handled.

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import vm from 'node:vm';

import { getLocale, normalizeLocale, t, tRaw } from '../src/i18n.js';
import { escapeHtml } from '../src/utils.js';
import { createSandbox } from './roll20-stub.mjs';

/** Copies a value out of the sandbox's realm, so deepEqual compares plain data. */
const plain = (value) => JSON.parse(JSON.stringify(value));

const effectOf = (game, token) => game.fxState().effects[token.id];

/** An English text as it appears in a card. */
const english = (key, vars) => escapeHtml(t(key, 'en-US', vars));

/**
 * Adds a token that is not an effect.
 *
 * @param {object} game Sandbox.
 * @param {object} [attrs] Token values.
 * @returns {object} Token.
 */
function plainToken(game, attrs = {}) {
  return game.add('graphic', {
    name: '',
    _pageid: 'page1',
    layer: 'objects',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
    aura1_radius: '',
    statusmarkers: '',
    gmnotes: '',
    ...attrs,
  });
}

/**
 * Starts a game with one effect made from chat.
 *
 * @param {string} [fx] Effect to set on layer 1.
 * @returns {{game: object, token: object, ids: string}} Sandbox, token and --ids words.
 */
function withEffect(fx = 'explode-fire') {
  const game = createSandbox();
  game.ready();
  const token = plainToken(game, { name: 'Rain' });
  const ids = `--ids ${token.id}`;
  game.command(`!pagefx create ${ids}`);
  game.command(`!pagefx fx ${fx} ${ids}`);
  return { game, token, ids };
}

/**
 * Runs a command and checks the last message holds a text, word for word.
 *
 * @param {object} game Sandbox.
 * @param {string} command Command.
 * @param {string} key Text key.
 * @param {object} [vars] Values in the text.
 * @returns {void}
 */
function says(game, command, key, vars) {
  game.command(command);
  const text = english(key, vars);
  assert.ok(game.lastChat().includes(text), `${command}: no "${text}" in ${game.lastChat()}`);
}

describe('commands that cannot be carried out', () => {
  test('each one says how to use it, and changes nothing', () => {
    const { game, token, ids } = withEffect('beam-fire');
    const before = plain(effectOf(game, token));
    says(game, `!pagefx interval ${ids}`, 'errors.badInterval');
    says(game, `!pagefx interval 500 -1 ${ids}`, 'errors.badInterval');
    says(game, `!pagefx direction left ${ids}`, 'errors.badDirection');
    says(game, `!pagefx area wide ${ids}`, 'errors.badArea');
    says(game, `!pagefx area 10 hexagon ${ids}`, 'errors.badArea');
    says(game, `!pagefx intensity 0 ${ids}`, 'errors.badIntensity');
    says(game, `!pagefx name ${ids}`, 'errors.noName');
    says(game, `!pagefx layer swap ${ids}`, 'errors.layerUsage');
    says(game, `!pagefx layer remove 4 ${ids}`, 'errors.noLayer', { name: 'Rain', n: 4 });
    says(game, `!pagefx target nearest --layer 3 ${ids}`, 'errors.noLayer', { name: 'Rain', n: 3 });
    says(game, `!pagefx trigger ${ids}`, 'errors.triggerUsage');
    says(game, `!pagefx trigger add round dance ${ids}`, 'errors.triggerUsage');
    says(game, `!pagefx trigger add enter fire who=named ${ids}`, 'errors.triggerNames');
    says(game, `!pagefx trigger remove 2 ${ids}`, 'errors.noTrigger', { name: 'Rain', n: 2 });
    says(game, `!pagefx null ${ids}`, 'errors.nullUsage');
    says(game, '!pagefx journal', 'errors.journalUsage');
    assert.deepEqual(plain(effectOf(game, token)), before);
  });

  test('a command with no effect or token to act on asks for one', () => {
    const { game, token } = withEffect();
    const other = plainToken(game);
    for (const command of ['fire', 'toggle', 'icon', 'delete', 'edit', 'name X', 'area 10']) {
      game.command(`!pagefx ${command}`, [other]);
      assert.ok(game.lastChat().includes(english('errors.noEffects')), command);
    }
    says(game, '!pagefx area 10', 'errors.selectToken');
    says(game, '!pagefx create --ids -gone', 'errors.selectToken');
    says(game, '!pagefx preset snow', 'errors.selectToken');
    says(game, '!pagefx null create', 'errors.selectToken');
    says(game, '!pagefx fire --ids -gone', 'errors.unknownIds', { ids: '-gone' });
    assert.deepEqual(Object.keys(game.fxState().effects), [token.id]);
  });

  test('an effect cannot also be a no-effect area', () => {
    const { game, ids } = withEffect();
    says(game, `!pagefx null create ${ids}`, 'errors.isEffect', { name: 'Rain' });
    says(game, `!pagefx null remove ${ids}`, 'messages.nullRemoved', { count: 0 });
  });

  test('an effect holds so many layers and triggers, and no more', () => {
    const { game, token, ids } = withEffect();
    for (let i = 0; i < 30; i++) {
      game.command(`!pagefx layer add burn-fire ${ids}`);
    }
    assert.ok(game.lastChat().includes(english('errors.tooManyLayers', { max: 8 })));
    assert.equal(effectOf(game, token).layers.length, 8);
    for (let i = 0; i < 30; i++) {
      game.command(`!pagefx trigger add round fire ${ids}`);
    }
    const kept = effectOf(game, token).triggers.length;
    assert.ok(kept > 1 && kept < 30);
    assert.ok(game.lastChat().includes(english('errors.tooManyTriggers', { max: kept })));
    says(game, `!pagefx trigger clear ${ids}`, 'messages.triggersCleared', { count: 1 });
    assert.equal(effectOf(game, token).triggers.length, 0);
  });

  test('a layer with an unknown colour is not added', () => {
    const { game, token, ids } = withEffect();
    game.command(`!pagefx layer add burn-mauve ${ids}`);
    assert.match(game.lastChat(), /no built-in colour &quot;mauve&quot;/);
    assert.equal(effectOf(game, token).layers.length, 1);
  });

  test('an effect left with no layers says so on its card, and setting one brings it back', () => {
    const { game, token, ids } = withEffect();
    says(game, `!pagefx layer remove 1 ${ids} --edit`, 'menu.noLayers');
    game.command(`!pagefx fx burn-fire ${ids}`);
    assert.equal(effectOf(game, token).layers[0].fx.value, 'burn-fire');
  });

  test('words every JavaScript object knows are unknown commands', () => {
    for (const word of ['constructor', '__proto__', 'Constructor']) {
      const { game } = withEffect();
      game.command('!pagefx pause');
      says(game, `!pagefx ${word}`, 'errors.unknownCommand', {
        command: `!pagefx ${word.toLowerCase()}`,
      });
      assert.equal(game.fxState().paused, true, `${word} leaves the effects paused`);
    }
  });

  test('words every JavaScript object knows are not effect IDs', () => {
    const { game, token } = withEffect();
    const before = plain(effectOf(game, token));
    const shared = vm.runInContext('Object.prototype', game.sandbox);
    for (const id of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
      for (const command of [
        'off',
        'pause',
        'toggle',
        'fire',
        'edit',
        'intensity 2',
        'name X',
        'delete',
      ]) {
        says(game, `!pagefx ${command} --ids ${id}`, 'errors.unknownIds', { ids: id });
      }
      const api = game.sandbox.PageFX;
      assert.equal(api.stop(id), false, id);
      assert.equal(api.remove(id), false, id);
      assert.equal(api.getEffect(id), null, id);
      assert.equal(api.fire(id), 0, id);
    }
    assert.deepEqual(Object.keys(shared), [], 'no shared object is changed');
    assert.deepEqual(plain(effectOf(game, token)), before);
    assert.ok(!game.logs.some((l) => l.includes('ERROR')));
  });

  test('a language PageFX does not have is refused, keeping the one in use', () => {
    const { game } = withEffect();
    const language = () => game.fxState().settings.language;
    for (const value of ['klingon', 'constructor', '__proto__', 'toString']) {
      says(game, `!pagefx set language ${value}`, 'errors.badSetting', {
        setting: 'language',
        value,
      });
      assert.equal(language(), 'en-US', value);
    }
    game.command('!pagefx set language fr');
    for (const value of ['klingon', 'constructor']) {
      game.command(`!pagefx set language ${value}`);
      assert.equal(language(), 'fr', value);
    }
    // So is one from the One-Click page.
    const again = createSandbox({
      state: { PageFX: plain(game.fxState()) },
      globalconfig: { pagefx: { language: 'klingon' } },
    });
    again.ready();
    assert.equal(again.fxState().settings.language, 'fr');
  });

  test('settings refuse values they cannot hold', () => {
    const { game } = withEffect();
    const before = plain(game.fxState().settings);
    for (const [setting, value] of [
      ['intensity', 'lots'],
      ['maxSpawnsPerSecond', '0'],
      ['maxSpawnsPerSecond', 'many'],
      ['gmPagePreview', 'maybe'],
      ['volume', '11'],
    ]) {
      says(game, `!pagefx set ${setting} ${value}`, 'errors.badSetting', { setting, value });
    }
    assert.deepEqual(plain(game.fxState().settings), before);
    game.command('!pagefx set maxSpawnsPerSecond 500');
    assert.equal(game.fxState().settings.maxSpawnsPerSecond, 60, 'kept to the limit');
  });
});

describe('commands with a choice of answer', () => {
  test('buttons go back to the card they came from', () => {
    const { game, ids } = withEffect();
    says(game, `!pagefx pause ${ids} --status`, 'titles.status');
    game.command(`!pagefx resume ${ids} --menu`);
    assert.match(game.lastChat(), /PageFX v2\.1\.0/);
    game.command('!pagefx pause --edit');
    assert.match(game.lastChat(), /PageFX v2\.1\.0/, 'no effect to show, so the menu');
  });

  test('direction random and target off undo a fixed direction and an aim', () => {
    const { game, token, ids } = withEffect('beam-fire');
    const layer = () => effectOf(game, token).layers[0];
    game.command(`!pagefx direction 3 ${ids}`);
    assert.deepEqual(plain(layer().direction), { dx: 3, dy: 0 });
    game.command(`!pagefx target nearest ${ids}`);
    assert.equal(layer().target.type, 'nearest');
    game.command(`!pagefx target off ${ids}`);
    game.command(`!pagefx direction random ${ids}`);
    assert.equal(layer().target, null);
    assert.equal(layer().direction, 'random');
  });

  test('always undoes once in a trigger, and the card tells a spent one', () => {
    const { game, token, ids } = withEffect();
    game.command(`!pagefx trigger add round fire once always round=3 ${ids}`);
    game.command(`!pagefx trigger add round toggle once every=2 ${ids}`);
    const [first, second] = effectOf(game, token).triggers;
    assert.deepEqual([first.once, first.round], [false, 3]);
    assert.equal(second.once, true);
    second.used = true;
    game.command(`!pagefx edit ${ids}`);
    const card = game.lastChat();
    assert.ok(card.includes(english('triggers.onRound', { n: 3 })));
    assert.ok(card.includes(english('triggers.everyRounds', { n: 2 })));
    assert.ok(card.includes(english('triggers.onceUsed')));
  });

  test('the status card shows effects that are off or on a page nobody sees, or that there are none', () => {
    const { game, token, ids } = withEffect();
    game.command(`!pagefx off ${ids}`);
    game.command('!pagefx status');
    assert.match(game.lastChat(), new RegExp(`Rain.*${english('status.off')}`));
    assert.doesNotMatch(game.lastChat(), new RegExp(english('status.waiting')));
    game.command(`!pagefx on ${ids}`);
    token.set('_pageid', 'page2');
    game.command('!pagefx rescan');
    says(game, '!pagefx status', 'status.waiting');
    game.command(`!pagefx delete ${ids}`);
    says(game, '!pagefx status', 'status.noEffects');
  });
});

describe('when Roll20 goes wrong', () => {
  test('a command that throws tells the GM, and the next one still works', () => {
    const { game, ids } = withEffect();
    const { spawnFx } = game.sandbox;
    game.sandbox.spawnFx = () => {
      throw new Error('no such effect');
    };
    says(game, `!pagefx fire ${ids}`, 'errors.unexpected', { message: 'no such effect' });
    assert.ok(game.logs.some((l) => l.includes('ERROR: no such effect')));
    game.sandbox.spawnFx = spawnFx;
    says(game, `!pagefx fire ${ids}`, 'messages.fired', { count: 1 });
  });

  test('an effect Roll20 will not spawn is reported once, and its card says why', () => {
    const { game, ids } = withEffect();
    game.chat.length = 0;
    game.sandbox.spawnFx = () => {
      throw new Error('spawn broke');
    };
    game.advance(20000);
    assert.equal(game.chat.length, 1);
    says(game, `!pagefx edit ${ids}`, 'fx.spawnFailed', { message: 'spawn broke' });
  });

  test('a custom FX that Roll20 will not create is reported', () => {
    const { game, ids } = withEffect();
    const { createObj } = game.sandbox;
    game.sandbox.createObj = (type, attrs) =>
      type === 'custfx' ? undefined : createObj(type, attrs);
    game.command(`!pagefx fx {"maxParticles":10} ${ids}`);
    says(game, `!pagefx edit ${ids}`, 'fx.cannotCreate');
    assert.equal(game.ofType('custfx').length, 0);
  });

  test('handouts that cannot be written do not stop the Mod', () => {
    const game = createSandbox();
    const { createObj } = game.sandbox;
    game.sandbox.createObj = (type, attrs) => {
      if (type === 'handout') {
        throw new Error('journal is full');
      }
      return createObj(type, attrs);
    };
    game.ready();
    assert.ok(game.logs.some((l) => l.includes('could not write the handouts: journal is full')));
    says(game, '!pagefx status', 'status.noEffects');
  });

  test('the regular check carries on after Roll20 fails to give the live pages', () => {
    const { game, token } = withEffect();
    const { Campaign } = game.sandbox;
    const { isRunning } = game.sandbox.PageFX;
    game.sandbox.Campaign = () => {
      throw new Error('lost');
    };
    assert.doesNotThrow(() => game.advance(3000));
    assert.ok(game.logs.some((l) => l.includes('ERROR in the regular check: lost')));
    game.sandbox.Campaign = Campaign;
    Campaign().set('playerpageid', 'page2'); // As another Mod would: no event.
    assert.equal(isRunning(token), true);
    game.advance(3000);
    assert.equal(isRunning(token), false, 'the page change is noticed');
  });

  test('an error in an event or at start is logged, not thrown', () => {
    const { game, token } = withEffect();
    const boom = () => {
      throw new Error('lost');
    };
    game.sandbox.Campaign = boom;
    game.setCampaign('playerpageid', 'page2');
    assert.ok(game.logs.some((l) => /ERROR in page change: lost/.test(l)));
    assert.ok(effectOf(game, token), 'the effect is kept');

    const bad = createSandbox();
    bad.sandbox.Campaign = boom;
    bad.ready();
    assert.ok(bad.logs.some((l) => l.includes('ERROR during startup: lost')));
  });
});

describe('languages', () => {
  test('locales are found by alias and in any case, else English is used', () => {
    assert.equal(normalizeLocale('en'), 'en-US');
    assert.equal(normalizeLocale(' FR '), 'fr');
    assert.equal(normalizeLocale('PT-br'), 'pt-BR');
    assert.equal(normalizeLocale('EN'), 'en-US');
    assert.equal(normalizeLocale('tlh'), '');
    assert.equal(normalizeLocale(null), '');
    assert.equal(getLocale('tlh'), 'en-US');
  });

  test('a missing text shows its key, and unknown placeholders are kept', () => {
    assert.equal(t('no.such.text', 'fr'), 'no.such.text');
    assert.equal(tRaw('errors.noName.deeper', 'fr'), undefined);
    assert.ok(t('messages.fired', 'en-US', {}).includes('{count}'));
  });

  test('a card in Japanese keeps one button height', () => {
    const { game, ids } = withEffect();
    game.command('!pagefx set language ja');
    game.command(`!pagefx edit ${ids}`);
    const heights = game.lastChat().match(/;height:[\d.]+em/g);
    assert.ok(heights.length > 5);
    assert.equal(new Set(heights).size, 1);
  });

  test('a label too long for its button, even one long word, makes the buttons taller', () => {
    const { game, ids } = withEffect();
    const height = () => Number(/;height:([\d.]+)em/.exec(game.lastChat())[1]);
    const { PageFX } = game.sandbox;
    game.command('!pagefx presets');
    const before = height();
    PageFX.registerPreset('long', { name: 'W'.repeat(40), layers: [{ fx: 'burn-fire' }] });
    game.command('!pagefx presets');
    assert.ok(height() > before, `${height()} > ${before}`);
    game.command(`!pagefx edit ${ids}`);
    assert.ok(height() <= before, 'only the card with the long label');
  });
});
