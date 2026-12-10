// Tests of the less-travelled paths: command replies and refusals, damaged
// saved state and game data, and other Mods that fail.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addCharacter, addNpc, addPc, addToken, start, storeValue } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

test('--ids picks the tokens, skipping IDs the game does not have', () => {
  const api = start();
  const a = addNpc(api, { hp: 0, name: 'Orc' });
  const b = addNpc(api, { hp: 0, name: 'Ogre' });
  api.command(`!deathtracker check --ids ${a.id},nowhere`);
  assert.match(api.lastChat(), /Checked 1 token/);
  assert.deepEqual(api.markers(a), ['dead']);
  assert.deepEqual(api.markers(b), []);
  // --ids with nothing after it falls back to the selection.
  api.command('!deathtracker check --ids', [b]);
  assert.deepEqual(api.markers(b), ['dead']);
});

test('commands that need tokens say so when there are none', () => {
  const api = start();
  for (const sub of ['check', 'stable', 'clear', 'restore', 'pc', 'npc', 'auto']) {
    api.chat.length = 0;
    api.command(`!deathtracker ${sub}`);
    assert.equal(api.chat.length, 1, sub);
    assert.match(api.lastChat(), /Select one or more tokens first/, sub);
  }
  api.command('!deathtracker dsync nowhere s=1 f=0', [], 'p1');
  assert.match(api.lastChat(), /Select one or more tokens first/);
});

test('an unknown command is refused, and other Mods hear nothing from it', () => {
  const api = start();
  api.command('!deathtracker dance');
  assert.match(api.lastChat(), /no command "dance"|no command &quot;dance&quot;/);
  api.chat.length = 0;
  api.command('!somethingelse check');
  assert.equal(api.chat.length, 0);
});

test('stable and restore say when there was nothing to do', () => {
  const api = start();
  const goblin = addNpc(api);
  api.command('!deathtracker stable', [goblin]);
  assert.match(api.lastChat(), /None of those tokens is a PC at 0/);
  api.command('!deathtracker restore', [goblin]);
  assert.match(api.lastChat(), /None of those tokens were moved/);
});

test('reset puts the settings back but keeps the language, and judges tokens again', () => {
  const api = start();
  const goblin = addNpc(api, { hp: 6 });
  api.command('!deathtracker set bloodiedPercent 70');
  api.command('!deathtracker check', [goblin]);
  assert.equal(api.sandbox.DeathTracker.getStatus(goblin), 'bloodied');
  api.command('!deathtracker set language fr');
  api.command('!deathtracker reset');
  const s = api.dtState().settings;
  assert.equal(s.bloodiedPercent, 50);
  assert.equal(s.language, 'fr');
  assert.equal(api.sandbox.DeathTracker.getStatus(goblin.id), 'healthy');
});

test('a token that has gone is forgotten when the settings change', () => {
  const api = start();
  const goblin = addNpc(api, { hp: 0 });
  api.command('!deathtracker check', [goblin]);
  assert.ok(api.dtState().tokens[goblin.id]);
  api.objects.delete(goblin.id);
  api.command('!deathtracker set bloodiedPercent 40');
  assert.equal(api.dtState().tokens[goblin.id], undefined);
});

test('a setting changed from the settings card shows the card again', () => {
  const api = start();
  api.command('!deathtracker set hpBar 2 --settings');
  assert.match(api.lastChat(), /DeathTracker Settings/);
  api.command('!deathtracker set coloursBy off --settings');
  assert.match(api.lastChat(), /DeathTracker Settings/);
  api.command('!deathtracker set hpBar 1');
  assert.match(api.lastChat(), /No restart needed/);
  // With no value, set shows the card.
  api.command('!deathtracker set hpBar');
  assert.match(api.lastChat(), /DeathTracker Settings/);
});

test('who handles what: "none" means off, and other words are refused', () => {
  const api = start();
  api.command('!deathtracker set deathSavesBy none');
  assert.equal(api.sandbox.state.ModOwners.deathSaves, 'off');
  assert.equal(api.sandbox.DeathTracker.isManagingDeathSaves(), false);
  api.command('!deathtracker set deathSavesBy somebody');
  assert.match(api.lastChat(), /not a valid value/);
  assert.equal(api.sandbox.state.ModOwners.deathSaves, 'off');
});

test('changing who handles what judges tokens on the players page not seen before', () => {
  const api = start();
  const goblin = addNpc(api, { hp: 0 });
  assert.equal(api.sandbox.DeathTracker.getStatus(goblin), null);
  api.command('!deathtracker set coloursBy off');
  assert.equal(api.sandbox.DeathTracker.getStatus(goblin), 'dead');
});

test('a HealthColors that fails to refresh does not stop the change', () => {
  const HealthColors = {
    ownersChanged: () => {
      throw new Error('busy');
    },
  };
  const api = start({ globals: { HealthColors } });
  api.command('!deathtracker set effectsBy deathtracker');
  assert.equal(api.sandbox.state.ModOwners.effects, 'DeathTracker');
  assert.ok(api.logs.some((l) => l.includes('HealthColors could not refresh: busy')));
});

test('PC, NPC and auto choices report the names, and journal rebuilds the handouts', () => {
  const api = start();
  const plain = addToken(api, { name: '' });
  api.command('!deathtracker pc', [plain]);
  assert.match(api.lastChat(), /A token: PC/);
  assert.equal(api.dtState().roles[plain.id], 'pc');
  api.command('!deathtracker auto', [plain]);
  assert.equal(api.dtState().roles[plain.id], undefined);
  for (const h of api.ofType('handout')) {
    api.objects.delete(h.id);
  }
  api.command('!deathtracker journal');
  assert.match(api.lastChat(), /have been rebuilt/);
  assert.equal(api.ofType('handout').length, 2);
});

test('the death save macro is updated, not made twice', () => {
  const api = start();
  api.command('!deathtracker macro');
  api.command('!deathtracker set successFields win1,win2');
  api.command('!deathtracker macro');
  const macros = api.ofType('macro');
  assert.equal(macros.length, 1);
  assert.match(macros[0].get('action'), /s=@\{selected\|win1\},@\{selected\|win2\}/);
});

test('a linked bar with no maximum takes it from the attribute, by ID or by name', () => {
  const api = start();
  const { character } = addCharacter(api, { name: 'Troll' });
  const hp = api.add('attribute', {
    _characterid: character.id,
    name: 'HP',
    current: '20',
    max: '20',
  });
  const judged = (link, represents) => {
    const token = addToken(api, { bar1_value: 8, bar1_max: '', bar1_link: link, represents });
    return api.sandbox.DeathTracker.check(token);
  };
  assert.equal(judged(hp.id, character.id), 'bloodied', 'by attribute ID');
  assert.equal(judged('hp', character.id), 'bloodied', 'by name, whatever its case');
  // Without a maximum there is no telling when a token is bloodied.
  assert.equal(judged('stamina', character.id), 'healthy', 'no such attribute');
  assert.equal(judged('hp', ''), 'healthy', 'no character');
});

test('languages are found by alias and whatever their case', () => {
  const api = start();
  const pick = (typed) => {
    api.command(`!deathtracker set language ${typed}`);
    return api.dtState().settings.language;
  };
  assert.equal(pick('FR'), 'fr');
  assert.equal(pick('en'), 'en-US');
  assert.equal(pick('ZH-tw'), 'zh-TW');
  assert.equal(pick('EN'), 'en-US');
});

test('a language DeathTracker does not have is refused, keeping the one in use', () => {
  const api = start();
  api.command('!deathtracker set language en');
  for (const typed of ['klingon', 'toString']) {
    api.command(`!deathtracker set language ${typed}`);
    assert.match(api.lastChat(), /not a valid value/, typed);
  }
  api.command('!deathtracker set language fr');
  api.command('!deathtracker set language klingon');
  assert.match(api.lastChat(), /klingon/);
  assert.equal(api.dtState().settings.language, 'fr');
  // The 0.1.x form goes the same way.
  api.command('!dead config language|klingon');
  assert.equal(api.dtState().settings.language, 'fr');
  // So does a One-Click option.
  const again = start({
    globalconfig: { deathtracker: { language: 'klingon' } },
    state: api.sandbox.state,
  });
  assert.equal(again.dtState().settings.language, 'fr');
});

test('a saved language DeathTracker does not have goes back to English', () => {
  const api = start({
    state: { DeathTracker: { schemaVersion: 1, settings: { language: 'klingon' } } },
  });
  assert.equal(api.dtState().settings.language, 'en-US');
});

// What keeps a command left to right inside Hebrew text.
const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

/**
 * Sends a spread of commands in a language and lets a PC drop to 0.
 *
 * @param {string} language Locale code.
 * @returns {{api: object, html: string[]}} Sandbox, and every message sent since the language was set.
 */
function messagesIn(language) {
  const api = start();
  const { token } = addPc(api);
  const goblin = addNpc(api);
  api.command(`!deathtracker set language ${language}`);
  api.chat.length = 0;
  const commands = [
    '',
    'status all',
    'check all',
    'settings',
    'markers',
    'help',
    'macro',
    'journal rebuild',
    'set showReadyMessage on',
    'set hpBar 9',
    'stable',
    'dance',
    'config',
    'reset',
  ];
  for (const command of commands) {
    const before = api.chat.length;
    api.command(`!deathtracker ${command}`.trim());
    assert.ok(api.chat.length > before, `${command} answers`);
  }
  api.command('!deathtracker restore', [goblin]);
  api.command('!deathtracker pc', [goblin]);
  const before = api.chat.length;
  api.setHp(token, 0);
  assert.ok(api.chat.length > before, 'the drop to 0 is announced');
  return { api, html: api.chat.map((c) => c.text) };
}

test('in Hebrew every card, warning and error reads right to left', () => {
  for (const html of messagesIn('he').html) {
    const box = /<div style="([^"]*)"/.exec(html)[1];
    assert.match(box, /;direction:rtl;text-align:right;$/, html.slice(0, 200));
  }
});

test('in Hebrew the welcome and ready cards read right to left', () => {
  const settings = { language: 'he', showReadyMessage: true };
  for (const notices of [{}, { installed: true }]) {
    const api = createSandbox({
      state: { DeathTracker: { schemaVersion: 1, version: '1.1.0', settings, notices } },
    });
    api.ready();
    assert.match(api.allChat(), /<div style="[^"]*;direction:rtl;text-align:right;"/);
  }
});

test('in Hebrew commands stay left to right, and links are left alone', () => {
  const { api, html } = messagesIn('he');
  for (const text of html) {
    assert.doesNotMatch(text, /="[^"]*<span/);
  }
  api.command('!deathtracker dance');
  assert.ok(api.lastChat().includes(`<span style="${LTR}">!deathtracker help</span>`));
  // Nothing selected: the advice names an option.
  api.command('!deathtracker check');
  assert.ok(api.lastChat().includes(`<span style="${LTR}">--ids</span>`), api.lastChat());
  // The command list keeps [all] and <value> after their command.
  api.command('!deathtracker help');
  assert.match(
    api.lastChat(),
    /direction:ltr;text-align:right"><span [^>]*>!deathtracker status<\/span> &#91;all&#93;/
  );
  assert.ok(api.lastChat().includes(`<span style="${LTR}">--ids id1,id2</span>`));
  api.command('!deathtracker');
  assert.match(api.lastChat(), /href="!deathtracker settings"/);
});

test('in Hebrew the Help handout keeps commands left to right and turns table headings', () => {
  const { api } = messagesIn('he');
  const help = api.ofType('handout').find((h) => h.get('name') === 'DeathTracker - Help');
  const notes = help.get('notes');
  assert.ok(
    notes.includes(`<span style="${LTR}">!deathtracker set &lt;setting&gt; &lt;value&gt;</span>`)
  );
  assert.ok(notes.includes(`white-space:nowrap;${LTR}">DeathTracker.check(token)`));
  for (const [, style] of notes.matchAll(/<th style="([^"]*)"/g)) {
    assert.match(style, /text-align:right;$/);
  }
  assert.doesNotMatch(notes, /="[^"]*<span/);
});

test('languages read from left to right get no direction at all', () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const { api, html } = messagesIn(language);
    const notes = api.ofType('handout').map((h) => h.get('notes'));
    for (const text of [...html, ...notes]) {
      assert.doesNotMatch(text, /direction:|unicode-bidi/, language);
    }
  }
});

test('right-to-left languages turn the handouts round', () => {
  const api = start();
  api.command('!deathtracker set language he');
  for (const h of api.ofType('handout')) {
    assert.match(h.get('notes'), /direction:rtl/);
  }
});

test('damaged saved state is mended, keeping what is good', () => {
  const api = start({
    state: {
      DeathTracker: {
        schemaVersion: 1,
        settings: { hpBar: 9, bloodiedPercent: 30, madeUp: 'x' },
        tokens: { t1: { status: 'dead' }, t2: 'junk' },
        roles: { c1: 'npc', c2: 'wizard' },
        notices: 'junk',
      },
    },
  });
  const s = api.dtState();
  assert.equal(s.settings.hpBar, 1);
  assert.equal(s.settings.bloodiedPercent, 30);
  assert.equal('madeUp' in s.settings, false);
  assert.equal(s.tokens.t1.status, 'dead');
  assert.deepEqual({ ...s.roles }, { c1: 'npc' });
});

test('state wiped while running is made again', () => {
  const api = start();
  delete api.sandbox.state.DeathTracker;
  api.command('!deathtracker set bloodiedPercent 25');
  assert.equal(api.dtState().settings.bloodiedPercent, 25);
});

test('a junk turn order or marker list does no harm', () => {
  const api = start();
  api.campaign.attrs.turnorder = 'not json';
  api.campaign.attrs.token_markers = 'not json';
  api.command('!deathtracker set deathTurnOrder remove');
  const goblin = addNpc(api);
  api.setHp(goblin, 0);
  assert.deepEqual(api.markers(goblin), ['dead']);
  assert.equal(api.campaign.attrs.turnorder, 'not json');
  api.command('!deathtracker markers');
  assert.match(api.lastChat(), /dead/);
});

test('the 2024 store may be JSON text, and junk counts as no store', () => {
  const api = start();
  const { token, store } = addPc(api);
  store.attrs.current = JSON.stringify(storeValue({ hp: 10 }));
  api.setHp(token, 0);
  assert.equal(api.sandbox.DeathTracker.getStatus(token), 'dying');

  const { token: other, store: bad } = addPc(api, { name: 'Vex' });
  bad.attrs.current = '{broken';
  api.setHp(other, 0);
  assert.equal(api.sandbox.DeathTracker.getStatus(other), 'dying');
});

test('a sheet with an npc field says which it is when nobody controls the character', () => {
  const api = start();
  const drop = (npc) => {
    const { character } = addCharacter(api, { attrs: { npc } });
    const token = addToken(api, { represents: character.id });
    api.setHp(token, 0);
    return api.sandbox.DeathTracker.getStatus(token);
  };
  assert.equal(drop('1'), 'dead');
  assert.equal(drop('0'), 'dying');
});

test('check and getStatus take a token or its ID, and answer null for neither', () => {
  const api = start();
  const { check, getStatus } = api.sandbox.DeathTracker;
  const goblin = addNpc(api, { hp: 0 });
  assert.equal(getStatus(goblin.id), null);
  assert.equal(check(goblin.id), 'dead');
  assert.equal(getStatus(goblin.id), 'dead');
  assert.equal(check('nowhere'), null);
  assert.equal(getStatus(null), null);
});

test('drawings are ignored, and starting twice changes nothing', () => {
  const api = start();
  const card = addToken(api, { _subtype: 'card' });
  api.setHp(card, 0);
  assert.deepEqual(api.markers(card), []);
  const handouts = api.ofType('handout').length;
  api.ready();
  assert.equal(api.ofType('handout').length, handouts);
  assert.equal(api.chat.length, 0);
});

test('a handler that fails is logged and does not stop the sandbox', () => {
  const api = start();
  api.sandbox.playerIsGM = () => {
    throw new Error('lost');
  };
  assert.doesNotThrow(() => api.command('!deathtracker'));
  assert.ok(api.logs.some((l) => l.includes('chat:message failed') && l.includes('lost')));
});
