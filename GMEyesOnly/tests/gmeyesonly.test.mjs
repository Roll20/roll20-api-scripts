import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox, decode } from './roll20-stub.mjs';
import { button, buildButtonGrid, buildButtonRows, buttonLines } from '../src/buttons.js';

const store2024 = (extra = {}) => ({
  settings: { layoutState: 'Compact' },
  hitpoints: {},
  ...extra,
});

/** A game with two D&D 2024 PCs (Seraphina for p1, Kildrak for p2) and a goblin. */
async function game(options = {}) {
  const g = createSandbox(options);
  g.sera = g.character('Seraphina', {
    controlledby: 'p1',
    sheet: {
      stealth_bonus: 7,
      dexterity_save_bonus: 5,
      perception_bonus: 2,
      passive_wisdom: 12,
      npc: 0,
      death_save_bonus: 0,
    },
    attrs: { store: store2024() },
  });
  g.kil = g.character('Kildrak', {
    controlledby: 'p2',
    sheet: {
      stealth_bonus: 1,
      dexterity_save_bonus: 1,
      perception_bonus: 2,
      passive_wisdom: 12,
      npc: 0,
    },
    attrs: { store: store2024() },
    left: 210,
  });
  g.gob = g.character('Goblin', {
    sheet: { npc: 1, npc_dex_save: 2, dexterity_save_bonus: 2, stealth_bonus: 6 },
    attrs: { store: store2024({ settings: { layoutState: 'Stat Block' } }) },
    left: 350,
  });
  await g.ready();
  return g;
}

const gmChat = (g, from = 0) => g.chatSince(from);

test('a player makes a secret Stealth roll for their own character', async () => {
  const g = await game();
  g.dice.push(10);
  const before = g.chat.length;
  await g.command('!eyesonly roll skill stealth --sr', [g.sera.token], 'p1');
  const sends = g.secretSends();
  assert.equal(sends.length, 1);
  assert.equal(sends[0].who, `character|${g.sera.ch.id}`);
  assert.equal(sends[0].text, '/sr 1d20+7[Stealth]');
  const out = gmChat(g, before);
  assert.match(out, /\/w "Player One" .*You have sent a secret roll to the GM/);
  // Support not known yet: the GM also gets the Mod's own card.
  assert.match(out, /\/w gm .*Secret Roll.*Seraphina.*17/s);
});

test("with secret roll support, a roll with no DC leaves the GM to Roll20's card", async () => {
  const g = await game();
  await g.command('!eyesonly support yes');
  const before = g.chat.length;
  await g.command('!eyesonly roll skill stealth', [g.sera.token]);
  assert.equal(g.secretSends().length, 1);
  const out = gmChat(g, before);
  assert.doesNotMatch(out, /Seraphina/);
});

test('with support, a DC adds one GM line with the outcome and Reveal', async () => {
  const g = await game();
  await g.command('!eyesonly support yes');
  g.dice.push(5);
  const before = g.chat.length;
  await g.command('!eyesonly roll save dex --dc 15', [g.sera.token]);
  const out = gmChat(g, before);
  assert.match(out, /Seraphina.*Dexterity save.*DC 15.*= <strong>10<\/strong>.*Failure \(-5\)/s);
  assert.match(out, /!eyesonly reveal /);
  assert.doesNotMatch(out, /Secret Roll<\/div>/);
});

test('NPCs use their NPC values, and advantage keeps the higher d20', async () => {
  const g = await game();
  await g.command('!eyesonly roll save dex --adv --ssr', [g.gob.token]);
  assert.equal(g.secretSends().at(-1).text, '/ssr 2d20kh1+2[Dexterity save]');
});

test('players cannot make super-secret rolls unless the GM allows it', async () => {
  const g = await game();
  await g.command('!eyesonly roll skill stealth --ssr', [g.sera.token], 'p1');
  assert.match(g.secretSends().at(-1).text, /^\/sr /);
  await g.command('!eyesonly set playerSuperSecret on');
  await g.command('!eyesonly roll skill stealth --ssr', [g.sera.token], 'p1');
  assert.match(g.secretSends().at(-1).text, /^\/ssr /);
});

test("players cannot roll for characters they don't control", async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!eyesonly roll skill stealth', [g.kil.token], 'p1');
  assert.equal(g.secretSends().length, 0);
  assert.match(gmChat(g, before), /Who is rolling/);
});

test('a group roll for the ticked party sends one group card, quietly', async () => {
  const g = await game();
  g.dice.push(15, 5);
  const before = g.chat.length;
  await g.command('!eyesonly group skill perception --dc 12');
  assert.equal(g.secretSends().length, 0, 'no Roll20 card per character by default');
  const out = gmChat(g, before);
  assert.match(out, /Group Roll: Perception/);
  assert.match(out, /Kildrak.*Seraphina|Seraphina.*Kildrak/s);
  assert.match(out, /1 of 2 passed/);
  assert.match(out, /reveal group /);
});

test('unticked party members are left out of group rolls', async () => {
  const g = await game();
  await g.command(`!eyesonly party toggle ${g.kil.ch.id}`);
  const party = decode(g.handout('GMEyesOnly - Party').attrs.notes);
  assert.match(party, /☐ Kildrak/);
  assert.match(party, /☑ Seraphina/);
  const before = g.chat.length;
  await g.command('!eyesonly group skill perception --dc 12');
  const out = gmChat(g, before);
  assert.doesNotMatch(out, /Kildrak/);
  assert.match(out, /Seraphina/);
});

test('group rolls can show Roll20 cards when the GM wants them', async () => {
  const g = await game();
  await g.command('!eyesonly set groupRoll20Cards on');
  await g.command('!eyesonly group save dex --dc 10');
  assert.equal(g.secretSends().length, 2);
});

test('a 2014 sheet death save on a natural 1 ticks two failures', async () => {
  const g = await game();
  const { ch, token } = g.character('Old Bob', {
    controlledby: 'p2',
    attrs: {
      hit_dice: 3,
      death_save_bonus: 0,
      deathsave_fail1: '0',
      deathsave_fail2: '0',
      deathsave_fail3: '0',
    },
  });
  g.dice.push(1);
  const before = g.chat.length;
  await g.command('!eyesonly roll other death', [token]);
  const fails = ['deathsave_fail1', 'deathsave_fail2', 'deathsave_fail3'].map((n) =>
    g.sandbox.findObjs({ _type: 'attribute', _characterid: ch.id, name: n })[0].get('current')
  );
  assert.deepEqual(fails, ['on', 'on', '0']);
  assert.match(gmChat(g, before), /two failures.*0.*successes, .*2.*failures/s);
});

test('a 2024 sheet death save reaching three successes is stable and tells DeathTracker', async () => {
  let checked = 0;
  const g = await game({
    globals: {
      DeathTracker: {
        getStatus: () => 'dying',
        check: () => (checked += 1),
        onStatusChange: () => {},
      },
    },
  });
  const storeAttr = g.sandbox.findObjs({
    _type: 'attribute',
    _characterid: g.sera.ch.id,
    name: 'store',
  })[0];
  storeAttr.set('current', store2024({ hitpoints: { deathSaves: { successes: 2, failures: 1 } } }));
  g.dice.push(12);
  const before = g.chat.length;
  await g.command('!eyesonly roll other death', [g.sera.token]);
  assert.deepEqual(JSON.parse(JSON.stringify(storeAttr.get('current').hitpoints.deathSaves)), {
    successes: 3,
    failures: 1,
    open: true,
  });
  assert.equal(checked, 1);
  assert.match(gmChat(g, before), /Seraphina.*is stable/s);
});

test('death saves can stay off the sheet', async () => {
  const g = await game();
  await g.command('!eyesonly set deathSaveRecord off');
  const storeAttr = g.sandbox.findObjs({
    _type: 'attribute',
    _characterid: g.sera.ch.id,
    name: 'store',
  })[0];
  await g.command('!eyesonly roll other death', [g.sera.token]);
  assert.equal(storeAttr.get('current').hitpoints.deathSaves, undefined);
});

test('reveal shows the roll to the character’s player', async () => {
  const g = await game();
  g.dice.push(14);
  await g.command('!eyesonly roll skill stealth --dc 15', [g.sera.token]);
  const id = g.eoState().rolls.at(-1).id;
  const before = g.chat.length;
  await g.command(`!eyesonly reveal ${id}`);
  const out = gmChat(g, before);
  assert.match(out, /\/w "Player One" .*Secret Roll Revealed.*21.*Success/s);
  assert.equal(g.eoState().rolls.at(-1).revealed, true);
});

test('a secret roll typed by a player proves support and is logged', async () => {
  const g = await game();
  await g.typed('p1', 'sr', '1d20+3');
  assert.equal(g.eoState().support.status, 'yes');
  assert.equal(g.eoState().support.by, 'passive');
  assert.equal(g.eoState().rolls.at(-1).name, 'Player One');
  assert.equal(g.eoState().rolls.at(-1).total, 13);
});

test('the check makes a macro, and its roll records support and removes the macro', async () => {
  const g = await game();
  await g.command('!eyesonly check');
  const macro = g.sandbox.findObjs({ _type: 'macro', name: 'EyesOnlyCheck' })[0];
  assert.ok(macro);
  assert.equal(macro.get('action'), '/sr 1d1[GMEyesOnly check]');
  await g.typed('gm1', 'sr', '1d1[GMEyesOnly check]');
  assert.equal(g.eoState().support.by, 'check');
  assert.equal(g.sandbox.findObjs({ _type: 'macro', name: 'EyesOnlyCheck' }).length, 0);
  assert.equal(g.eoState().rolls.length, 0, 'the check roll is not logged');
});

test('Legacy client: the Mod sends its own card even with no DC', async () => {
  const g = await game();
  await g.command('!eyesonly support no');
  const before = g.chat.length;
  await g.command('!eyesonly roll skill stealth', [g.sera.token]);
  assert.match(gmChat(g, before), /Secret Roll.*Seraphina/s);
});

test('plain dice: checked, rolled as the player, and limited to /sr for players', async () => {
  const g = await game();
  await g.command('!eyesonly dice 1d20+-2 --ssr', [], 'p1');
  const last = g.secretSends().at(-1);
  assert.equal(last.who, 'player|p1');
  assert.equal(last.text, '/sr 1d20-2');
  const before = g.chat.length;
  await g.command('!eyesonly dice 1d20+@{x} --sr', [], 'p1');
  assert.match(gmChat(g, before), /cannot be rolled/);
});

test('PF2: degrees of success with the natural 20 step', async () => {
  const g = await game();
  const { token } = g.character('Valeros', {
    controlledby: 'p1',
    attrs: { saving_throws_reflex: 8, saving_throws_fortitude: 10 },
  });
  await g.command('!eyesonly support yes');
  g.dice.push(20);
  const before = g.chat.length;
  await g.command('!eyesonly roll save reflex --dc 25', [token]);
  assert.equal(g.secretSends().at(-1).text, '/sr 1d20+8[Reflex save]');
  assert.match(gmChat(g, before), /Critical success/);
});

test('a trigger rolls once per character as their token stops in it', async () => {
  const g = await game();
  const trap = g.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    name: 'Pit',
    left: 700,
    top: 700,
    width: 140,
    height: 140,
  });
  await g.command('!eyesonly trigger set save dex --dc 13', [trap]);
  const before = g.chat.length;
  g.dice.push(3);
  await g.move(g.sera.token, 720, 690);
  assert.equal(g.secretSends().at(-1).text, '/ssr 1d20+5[Dexterity save]');
  assert.match(gmChat(g, before), /Trigger: .*Pit/s);
  const n = g.secretSends().length;
  await g.move(g.sera.token, 70, 70);
  await g.move(g.sera.token, 700, 700);
  assert.equal(g.secretSends().length, n, 'the same character does not roll twice');
  await g.move(g.gob.token, 700, 700);
  assert.equal(g.secretSends().length, n, 'NPCs do not set it off');
});

test('dice trays: the Secret tray reaches players only when allowed', async () => {
  const g = await game();
  await g.command('!eyesonly tray');
  const superTray = g.handout('GMEyesOnly - Super-Secret Dice Tray');
  const tray = g.handout('GMEyesOnly - Secret Dice Tray');
  assert.equal(superTray.get('inplayerjournals'), '');
  assert.equal(tray.get('inplayerjournals'), '');
  assert.match(decode(superTray.get('notes')), /!eyesonly dice 3d6 --ssr/);
  await g.command('!eyesonly set playerTray on');
  assert.equal(tray.get('inplayerjournals'), 'all');
});

test('the log handout lists rolls, newest first', async () => {
  const g = await game();
  await g.command('!eyesonly roll skill stealth', [g.sera.token]);
  await g.command('!eyesonly log');
  const log = decode(g.handout('GMEyesOnly - Secret Rolls Log').get('notes'));
  assert.match(log, /Seraphina.*Stealth/s);
});

test('other Mods can roll through the API', async () => {
  const g = await game();
  g.dice.push(19);
  const record = await g.sandbox.GMEyesOnly.roll({
    id: g.sera.token.id,
    group: 'skill',
    roll: 'stealth',
    dc: 20,
  });
  assert.equal(record.total, 26);
  assert.equal(record.degree, 'success');
  assert.equal(record.secrecy, 'ssr');
});

test('handouts made before the icon get it at start-up', async () => {
  const g = createSandbox();
  const old = g.add('handout', { name: 'GMEyesOnly - Secret Dice Tray', avatar: '' });
  const other = g.add('handout', { name: 'Someone else', avatar: '' });
  await g.ready();
  assert.match(old.get('avatar'), /files\.d20\.io\/images\/509621163\//);
  assert.equal(other.get('avatar'), '');
  assert.match(g.handout('GMEyesOnly - Help').get('avatar'), /509621163/);
});

test('help handouts exist after start', async () => {
  const g = await game();
  assert.ok(g.handout('GMEyesOnly - Help'));
  assert.ok(g.handout('GMEyesOnly - Command Deck'));
});

const RAW_KEY =
  /\b(titles|menu|groups|rollNames|rollModes|modes|outcomes|flags|card|player|group|death|check|support|party|tray|log|trigger|status|journal|values|prompts|buttons|errors|settings|help|deck|handout)\.[a-zA-Z_]+/;

test('menus, settings and handouts show no missing text', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!eyesonly');
  await g.command('!eyesonly kinds', [g.sera.token]);
  await g.command(`!eyesonly pick skill --ids ${g.sera.token.id}`);
  await g.command(`!eyesonly opts save dex --ids ${g.sera.token.id}`);
  await g.command('!eyesonly kinds --group');
  await g.command('!eyesonly set');
  await g.command('!eyesonly status');
  await g.command('!eyesonly help');
  await g.command('!eyesonly trigger list');
  await g.command('!eyesonly deathsaves');
  await g.command('!eyesonly', [], 'p1');
  await g.command('!eyesonly party');
  await g.command('!eyesonly tray');
  await g.command('!eyesonly log');
  const out = g.chatSince(before).replaceAll('journal.roll20.net', '');
  assert.deepEqual(
    [...out.matchAll(new RegExp(RAW_KEY, 'g'))].map((m) => m[0]),
    []
  );
  assert.match(out, /!eyesonly opts skill stealth --ids /);
  assert.match(out, /!eyesonly roll save dex --ids \S+ --adv --sr/);
  for (const name of [
    'Help',
    'Command Deck',
    'Party',
    'Secret Rolls Log',
    'Secret Dice Tray',
    'Super-Secret Dice Tray',
  ]) {
    const notes = decode(g.handout(`GMEyesOnly - ${name}`).get('notes'));
    assert.doesNotMatch(notes, RAW_KEY, name);
  }
  assert.equal(g.logs.filter((l) => /error|fail/i.test(l)).length, 0, g.logs.join('\n'));
});

test('a player who controls one character gets the roll menu straight away', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!eyesonly kinds', [], 'p1');
  assert.match(g.chatSince(before), /Rolling for <strong>Seraphina/);
});

test('a player with several characters is asked which one, with a button each', async () => {
  const g = await game();
  const second = g.character('Pip', {
    controlledby: 'p1',
    sheet: { stealth_bonus: 3 },
    attrs: { store: store2024() },
  });
  const before = g.chat.length;
  await g.command('!eyesonly roll skill stealth --dc 15', [], 'p1');
  const out = g.chatSince(before);
  assert.equal(g.secretSends().length, 0);
  assert.match(out, new RegExp(`!eyesonly roll skill stealth --dc 15 --char ${second.ch.id}`));
  assert.match(out, new RegExp(`--char ${g.sera.ch.id}`));
});

test('group rolls leave death saves to the Death saves button', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!eyesonly group other death');
  assert.equal(g.secretSends().length, 0);
  assert.match(g.chatSince(before), /rolled for the dying/);
  assert.doesNotMatch(
    decode(g.handout('GMEyesOnly - Party')?.get('notes') || ''),
    /group other death/
  );
});

test('a Legacy-client game gets the card without the "may not show" note', async () => {
  const g = await game();
  await g.command('!eyesonly support no');
  const before = g.chat.length;
  await g.command('!eyesonly roll skill stealth', [g.sera.token]);
  const out = g.chatSince(before);
  assert.match(out, /Secret Roll.*Seraphina/s);
  assert.doesNotMatch(out, /may not show/);
});

test('every language renders the menus and handouts without missing text', async () => {
  const langs = [
    'af',
    'ca',
    'cs',
    'da',
    'de',
    'el',
    'es',
    'fi',
    'fr',
    'he',
    'hu',
    'it',
    'ja',
    'ko',
    'nl',
    'pl',
    'pt-BR',
    'pt-PT',
    'ru',
    'sv',
    'tr',
    'uk',
    'zh-TW',
  ];
  for (const lang of langs) {
    const g = await game();
    await g.command(`!eyesonly set language ${lang}`);
    assert.equal(g.eoState().config.language, lang);
    const before = g.chat.length;
    await g.command('!eyesonly');
    await g.command(`!eyesonly opts save dex --ids ${g.sera.token.id}`);
    await g.command('!eyesonly roll skill stealth --dc 15', [g.sera.token]);
    await g.command('!eyesonly party');
    await g.command('!eyesonly tray');
    const out = g.chatSince(before).replaceAll('journal.roll20.net', '');
    assert.deepEqual(
      [...out.matchAll(new RegExp(RAW_KEY, 'g'))].map((m) => m[0]),
      [],
      lang
    );
    for (const name of ['Help', 'Command Deck', 'Party', 'Super-Secret Dice Tray']) {
      const notes = decode(g.handout(`GMEyesOnly - ${name}`).get('notes'));
      assert.deepEqual(
        [...notes.matchAll(new RegExp(RAW_KEY, 'g'))].map((m) => m[0]),
        [],
        `${lang} ${name}`
      );
    }
  }
});

test('PCs nobody controls count by their sheet, and a sheetless helper does not set the party system', async () => {
  const g = await game();
  g.character('Atala', { sheet: { stealth_bonus: 2 }, attrs: { store: store2024() } });
  g.character('AoE Helper', { controlledby: 'p1' });
  await g.command('!eyesonly party');
  const party = decode(g.handout('GMEyesOnly - Party').get('notes'));
  assert.match(party, /☑ Atala/);
  assert.doesNotMatch(party, /☑ Goblin/);
  assert.match(party, /Rolls from: D&D 5e/);
});

test('only the GM is asked for a DC, even when every roll asks', async () => {
  const g = await game();
  await g.command('!eyesonly set askDc always');
  let before = g.chat.length;
  await g.command(`!eyesonly opts skill stealth --ids ${g.sera.token.id}`);
  assert.match(g.chatSince(before), /--dc \?\{DC/);
  before = g.chat.length;
  await g.command(`!eyesonly opts skill stealth --ids ${g.sera.token.id}`, [], 'p1');
  assert.doesNotMatch(g.chatSince(before), /--dc /);
});

test('a group reveal sends each player their roll and the GM one summary', async () => {
  const g = await game();
  g.character('Atala', { sheet: { perception_bonus: 3 }, attrs: { store: store2024() } });
  await g.command('!eyesonly group skill perception --dc 12');
  const groupId = Object.keys(g.eoState().groups)[0];
  const before = g.chat.length;
  await g.command(`!eyesonly reveal group ${groupId}`);
  const out = g.chatSince(before);
  assert.match(out, /\/w "Player One" .*Secret Roll Revealed.*Seraphina/s);
  assert.match(out, /\/w "Player Two" .*Secret Roll Revealed.*Kildrak/s);
  assert.equal((out.match(/\/w gm /g) || []).length, 1);
  assert.match(out, /Shown to the players of: .*Seraphina/);
  assert.match(out, /No player controls: Atala/);
});

test('first install whispers the welcome card; later starts stay quiet by default', async () => {
  const first = await game();
  const welcome = first.allChat();
  assert.match(welcome, /^\/w gm .*GMEyesOnly 1\.\d+\.\d+.*is ready/s);
  assert.match(welcome, /Show the ready message at load/);
  assert.match(welcome, /href="http:\/\/journal\.roll20\.net\/handout\//);
  // Second start with the same state: no card, because the setting is off.
  const again = createSandbox({ state: first.sandbox.state });
  await again.ready();
  assert.equal(again.allChat(), '');
});

test('the ready card shows at load when the setting is on, and can turn itself off', async () => {
  const first = await game();
  await first.command('!eyesonly set showReadyMessage on');
  assert.equal(first.eoState().config.showReadyMessage, true);
  const again = createSandbox({ state: first.sandbox.state });
  await again.ready();
  const out = again.allChat();
  assert.match(out, /is ready\./);
  assert.match(out, /href="!eyesonly set showReadyMessage off"/);
  assert.match(out, /href="!eyesonly set"/);
  await again.command('!eyesonly set showReadyMessage off');
  assert.equal(again.eoState().config.showReadyMessage, false);
});

test('chat cards carry the Mod icon; handouts carry it as their journal avatar only', async () => {
  const g = await game();
  assert.match(
    g.allChat(),
    /<img src="https:\/\/files\.d20\.io\/images\/509621163\/[^"]+\/thumb\.webp"/
  );
  for (const name of ['GMEyesOnly - Help', 'GMEyesOnly - Command Deck']) {
    assert.match(g.handout(name).get('avatar'), /509621163/);
    assert.doesNotMatch(g.handout(name).get('notes'), /509621163/);
  }
});

test('the Help handout switches language from its Languages table', async () => {
  const g = await game();
  const notes = g.handout('GMEyesOnly - Help').get('notes');
  assert.match(notes, /<a href="!eyesonly set language fr" style="[^"]*"><img[^>]*>fr<\/a>/);
  // The language in use is the primary (filled) button.
  assert.match(notes, /<td style="background:#6a4fb3[^"]*"><a href="!eyesonly set language en-US"/);
  await g.command('!eyesonly set language fr');
  const fr = g.handout('GMEyesOnly - Help').get('notes');
  assert.match(fr, /<td style="background:#6a4fb3[^"]*"><a href="!eyesonly set language fr"/);
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', async () => {
  const g = await game();
  g.dice.push(10);
  await g.command('!eyesonly set askDc always');
  await g.command('!eyesonly roll skill stealth --sr --dc 12', [g.sera.token], 'p1');
  await g.command('!eyesonly roll skill nosuchskill', [g.sera.token], 'gm1');
  await g.command('!eyesonly set showReadyMessage on');
  await g.command('!eyesonly status');
  await g.command('!eyesonly party');
  await g.command('!eyesonly tray');
  await g.command('!eyesonly log');
  const html = g.chat.map((c) => c.text.replace(/^\/w (gm|"[^"]*") /, ''));
  for (const h of handoutNames(g)) {
    html.push(g.handout(h).get('notes'));
  }
  assert.ok(html.length > 8);
  for (const text of html) {
    const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
    assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
    assert.match(first[2], /background(-color)?:/, text.slice(0, 120));
    assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
  }
});

test('every button in chat and handouts is drawn by its cell, with a set height', async () => {
  const g = await game();
  g.dice.push(10, 12, 8);
  await g.command('!eyesonly set askDc always');
  await g.command('!eyesonly roll skill stealth --sr --dc 12', [g.sera.token], 'gm1');
  await g.command('!eyesonly group save dex --dc 12', [], 'gm1');
  await g.command('!eyesonly set showReadyMessage on');
  await g.command('!eyesonly set');
  await g.command('!eyesonly');
  await g.command('!eyesonly check');
  await g.command('!eyesonly party');
  await g.command('!eyesonly tray');
  await g.command('!eyesonly log');
  const html = g.chat.map((c) => c.text);
  for (const h of handoutNames(g)) {
    html.push(g.handout(h).get('notes'));
  }
  const all = html.join('\n');
  assert.doesNotMatch(all, /\[object Object\]/);
  assert.doesNotMatch(all, /<a [^>]*display:inline-block/);
  const cellButtons =
    all.match(/<td[^>]*style="[^"]*height:[\d.]+em[^"]*"><a href="![^"]*"/g) || [];
  assert.ok(cellButtons.length > 40, `found ${cellButtons.length} cell buttons`);
});

test('the settings menu puts its buttons in one fixed-width column of one height', async () => {
  const g = await game();
  await g.command('!eyesonly set');
  const card = g.chat.at(-1).text;
  const cells = [
    ...card.matchAll(
      /<td style="[^"]*width:120px"><table[^>]*><tr><td style="[^"]*height:([\d.]+em)"/g
    ),
  ];
  assert.ok(cells.length >= 15, `found ${cells.length} button cells`);
  assert.equal(new Set(cells.map((m) => m[1])).size, 1);
});

test('buildButtonGrid gives equal columns, one height, and a leftover button the whole row', () => {
  const grid = buildButtonGrid([
    button('One', '!x', { primary: true }),
    button('Two', '!y'),
    button('A much longer label that wraps over lines', '!z'),
  ]);
  // Two rows of the grid, each button a one-cell table of its own.
  assert.equal((grid.match(/<\/table><\/td><\/tr>/g) || []).length, 2);
  assert.equal((grid.match(/<table/g) || []).length, 4);
  assert.match(grid, /<td colspan="2" style="/);
  assert.equal((grid.match(/width:50\.00%/g) || []).length, 2);
  assert.equal(new Set(grid.match(/height:[\d.]+em/g)).size, 1);
  assert.equal(buildButtonGrid(['', null]), '');
});

test('buildButtonRows keeps every button at the same width and right edge, and wraps long values', () => {
  const rows = buildButtonRows([
    { label: 'Language', buttons: [button('en-US', '!a')] },
    { label: 'Reveal shows to', buttons: [button('GM and controlling players', '!b')] },
  ]);
  assert.equal((rows.match(/width:120px"><table/g) || []).length, 2);
  assert.equal(new Set(rows.match(/height:[\d.]+em/g)).size, 1);
  assert.doesNotMatch(rows, /…|text-overflow/);
  assert.equal(buttonLines([button('On', '!x')], 120), 1);
  assert.equal(buttonLines([button('Once per character', '!x')], 120), 2);
  assert.ok(buttonLines([button('GM and controlling players', '!x')], 120) >= 2);
});

test('the check button keeps its macro link as it is', async () => {
  const g = await game();
  await g.command('!eyesonly check');
  assert.match(g.chat.at(-1).text, /<a href="!&#13;#/);
});

/** Names of the GMEyesOnly handouts in a game. */
function handoutNames(g) {
  return [...g.objects.values()]
    .filter((o) => o.attrs._type === 'handout' && /^GMEyesOnly - /.test(o.attrs.name))
    .map((o) => o.attrs.name);
}

test('One-Click checkboxes turn settings on, and an unticked box turns them off again', async () => {
  const globalconfig = { gmeyesonly: { showReadyMessage: 'true', playerTray: 'true' } };
  const g = createSandbox({ globals: { globalconfig } });
  await g.ready();
  assert.equal(g.eoState().config.showReadyMessage, true);
  assert.equal(g.eoState().config.playerTray, true);
  globalconfig.gmeyesonly = { showReadyMessage: '', playerTray: '' };
  const again = createSandbox({ state: g.sandbox.state, globals: { globalconfig } });
  await again.ready();
  assert.equal(again.eoState().config.showReadyMessage, false);
  assert.equal(again.eoState().config.playerTray, false);
});
