// Less common commands, refusals, announcements and the API other Mods call.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox } from './roll20-stub.mjs';

/**
 * A ready game with two 2024 PCs played by p1 and p2.
 *
 * @param {object} [options] createSandbox options.
 * @returns {Promise<object>} Game.
 */
async function game(options) {
  const g = createSandbox(options);
  g.kildrak = g.pc2024('Kildrak', { controlledby: 'p1' });
  g.atala = g.pc2024('Atala', { controlledby: 'p2' });
  await g.ready();
  return g;
}

/**
 * The messages a command causes.
 *
 * @param {object} g Game.
 * @param {string} content Command.
 * @returns {Promise<string[]>} Chat messages.
 */
async function replies(g, content) {
  const before = g.chat.length;
  await g.command(content);
  return g.chat.slice(before).map((c) => c.text);
}

test('log links to the Session Log once a session has ended', async () => {
  const g = await game();
  await g.command('!lazyxp log');
  assert.match(g.lastChat(), /No session has ended yet/);
  await g.command('!lazyxp add 100');
  await g.command('!lazyxp end');
  await g.command('!lazyxp log');
  const log = g.sandbox.findObjs({ _type: 'handout', name: 'LazyExperience - Session Log' })[0];
  assert.ok(g.lastChat().includes(`http://journal.roll20.net/handout/${log.id}`));
});

test('journal rebuilds a deleted handout', async () => {
  const g = await game();
  const find = () => g.sandbox.findObjs({ _type: 'handout', name: 'LazyExperience - Help' })[0];
  find().remove();
  assert.equal(find(), undefined);
  await g.command('!lazyxp journal');
  assert.ok(find());
  assert.match(g.lastChat(), /have been rebuilt/);
});

test('lang takes a code, an alias in any case, and refuses an unknown one', async () => {
  const g = await game();
  await g.command('!lazyxp lang de');
  assert.equal(g.lx().config.language, 'de');
  await g.command('!lazyxp lang PT-br');
  assert.equal(g.lx().config.language, 'pt-BR');
  await g.command('!lazyxp lang klingon');
  assert.equal(g.lx().config.language, 'pt-BR');
  await g.command('!lazyxp lang EN');
  assert.equal(g.lx().config.language, 'en-US');
});

test('0.1 commands still work: add <character> <xp>, add session, resetxp and reset', async () => {
  const g = await game();
  await g.command(`!lazyxp add ${g.kildrak.id} 75 Clever plan`);
  assert.equal(g.lx().session.bonuses[g.kildrak.id], 75);
  assert.equal(g.lx().session.pool, 0);
  assert.match(g.lastChat(), /75 bonus XP for Kildrak/);

  await g.command('!lazyxp add session 200');
  assert.equal(g.lx().session.pool, 200);

  const messages = await replies(g, '!lazyxp resetxp');
  assert.equal(g.lx().session.pool, 0);
  assert.equal(Object.keys(g.lx().session.bonuses).length, 0);
  assert.equal(g.beacon.get(g.kildrak.id).experience, 0, 'nothing was paid');
  assert.match(messages[0], /Nothing was paid/);
  assert.match(messages.at(-1), /Session XP/, 'the menu comes back');

  await g.command('!lazyxp lang fr');
  await g.command('!lazyxp set payout instant');
  await g.command('!lazyxp reset');
  assert.equal(g.lx().config.payout, 'end');
  assert.equal(g.lx().config.language, 'fr', 'the language is kept');
});

test('reset session clears the XP and keeps the settings and session number', async () => {
  const g = await game();
  await g.command('!lazyxp add 10');
  await g.command('!lazyxp end');
  await g.command('!lazyxp set extraShares 2');
  await g.command('!lazyxp add 300');
  await g.command('!lazyxp reset session');
  assert.equal(g.lx().session.pool, 0);
  assert.equal(g.lx().session.number, 2);
  assert.equal(g.lx().config.extraShares, 2);
});

test('undo takes back a bonus, and a defeat does not come back for the same token', async () => {
  const g = await game();
  await g.command(`!lazyxp bonus 50 --ids ${g.kildrak.id}`);
  await g.command(`!lazyxp bonus 20 --ids ${g.kildrak.id}`);
  await g.command('!lazyxp undo');
  assert.equal(g.lx().session.bonuses[g.kildrak.id], 50);
  await g.command('!lazyxp undo');
  assert.equal(g.kildrak.id in g.lx().session.bonuses, false);

  await g.command('!lazyxp set killMode auto');
  const { token } = g.npc2024('Ogre', { xp: 450 });
  await g.edit(token, { bar1_value: '0' });
  assert.equal(g.lx().session.pool, 450);
  await g.command('!lazyxp undo');
  assert.equal(g.lx().session.pool, 0);
  assert.equal(g.lx().session.kills[token.id].status, 'ignored');
  await g.edit(token, { bar1_value: '5' });
  await g.edit(token, { bar1_value: '0' });
  assert.equal(g.lx().session.pool, 0);
});

test('share refuses what is not a number from 0 to 10', async () => {
  const g = await game();
  for (const bad of ['lots', '-1', '11']) {
    await g.command(`!lazyxp share ${bad} --ids ${g.atala.id}`);
    assert.match(g.lastChat(), /number from 0 to 10/, bad);
  }
  assert.equal(g.lx().characters[g.atala.id]?.share ?? 1, 1);
  await g.command(`!lazyxp share 50% --ids ${g.atala.id}`);
  assert.equal(g.lx().characters[g.atala.id].share, 0.5);
});

test('kill needs tokens and a whole positive XP, and Ignore drops a defeat', async () => {
  const g = await game();
  const { token } = g.npc2024('Ogre', { xp: 450 });
  await g.command('!lazyxp kill');
  assert.match(g.lastChat(), /Select the defeated tokens/);
  await g.command(`!lazyxp kill --ids ${token.id} --xp none`);
  assert.match(g.lastChat(), /whole number/);

  await g.edit(token, { bar1_value: '0' });
  for (const bad of ['0', '-5', 'lots']) {
    await g.command(`!lazyxp kill confirm ${token.id} ${bad}`);
    assert.match(g.lastChat(), /whole number/, bad);
  }
  assert.equal(g.lx().session.kills[token.id].status, 'pending');
  await g.command(`!lazyxp kill ignore ${token.id}`);
  assert.equal(g.lx().session.kills[token.id].status, 'ignored');
  await g.command('!lazyxp kill confirm no-such-token');
  assert.match(g.lastChat(), /no longer pending/);
  assert.equal(g.lx().session.pool, 0);
});

test('an instant bonus is announced the way the announce setting says', async () => {
  const bonus = async (mode) => {
    const g = await game();
    await g.command('!lazyxp set payout instant');
    await g.command(`!lazyxp set announce ${mode}`);
    const messages = await replies(g, `!lazyxp bonus 40 Brave <b>deed</b> --ids ${g.kildrak.id}`);
    assert.equal(g.beacon.get(g.kildrak.id).experience, 40, mode);
    return messages.filter((m) => /gain 40 XP/.test(m));
  };
  const open = await bonus('public');
  assert.equal(open.length, 1);
  assert.doesNotMatch(open[0], /^\/w/);
  assert.match(open[0], /Kildrak/);
  assert.match(open[0], /Brave/);
  assert.doesNotMatch(open[0], /<b>/, 'the reason is escaped');

  const whispered = await bonus('whisper');
  assert.equal(whispered.length, 2);
  assert.equal(whispered.filter((m) => m.startsWith('/w "Player One"')).length, 1);
  assert.equal(whispered.filter((m) => m.startsWith('/w gm')).length, 1);

  const gmOnly = await bonus('gm');
  assert.equal(gmOnly.length, 1);
  assert.match(gmOnly[0], /^\/w gm/);

  assert.equal((await bonus('off')).length, 0);
});

test('show and the menu say so when nobody is in the party', async () => {
  const g = createSandbox();
  await g.ready();
  await g.command('!lazyxp show');
  assert.match(g.lastChat(), /Nobody is in the party yet/);
  await g.command('!lazyxp party');
  assert.match(g.lastChat(), /Party/);
});

test('a sheet that cannot be written is reported, and the others are still paid', async () => {
  const g = await game();
  const write = g.sandbox.setSheetItem;
  g.sandbox.setSheetItem = async (id, ...rest) => {
    if (id === g.kildrak.id) throw new Error('sheet offline');
    return write(id, ...rest);
  };
  await g.command('!lazyxp add 200');
  await g.command('!lazyxp end');
  assert.equal(g.beacon.get(g.atala.id).experience, 100);
  assert.match(g.logs.join('\n'), /could not update Kildrak: sheet offline/);
  assert.ok(g.chat.some((c) => /^\/w gm/.test(c.text) && /Kildrak/.test(c.text)));
});

test('a command that fails tells the GM instead of stopping the Mod', async () => {
  const g = await game();
  const campaign = g.sandbox.findObjs;
  g.sandbox.findObjs = () => {
    throw new Error('lookup failed');
  };
  await g.command('!lazyxp log');
  g.sandbox.findObjs = campaign;
  assert.match(g.lastChat(), /Something went wrong: lookup failed/);
  assert.match(g.logs.join('\n'), /LazyExperience ERROR/);
  await g.command('!lazyxp add 10');
  assert.equal(g.lx().session.pool, 10);
});

test('other Mods can add, award and give XP and record defeats', async () => {
  const g = await game();
  const api = g.sandbox.LazyExperience;
  await api.addToPool('120', 'Quest');
  assert.equal(api.getSession().pool, 120);
  await api.award(g.kildrak.id, 15);
  assert.equal(api.getSession().bonuses[g.kildrak.id], 15);
  await api.give(g.atala, 30);
  assert.equal(g.beacon.get(g.atala.id).experience, 30);
  assert.equal(await api.award('no-such-id', 15), null);
  assert.deepEqual(Array.from(await api.give('no-such-id', 15)), []);

  const { token } = g.npc2024('Ogre', { xp: 450 });
  assert.equal(await api.recordKill('no-such-id'), 'notCreature');
  await api.recordKill(token.id);
  assert.equal(api.confirmKill(token.id), true);
  assert.equal(api.getSession().pool, 570);
  assert.equal(api.confirmKill(token.id), false, 'only once');

  // The session handed out is a copy.
  api.getSession().pool = 9999;
  assert.equal(api.getSession().pool, 570);
  assert.equal(api.getSystem(g.kildrak.id), 'dnd2024');
  assert.equal(api.getSystem('no-such-id'), null);
});

test('observers hear awards and level-ups, and one that fails stops nothing', async () => {
  const g = await game();
  const api = g.sandbox.LazyExperience;
  const awards = [];
  const levels = [];
  api.onAward('not a function');
  api.onAward(() => {
    throw new Error('bad award observer');
  });
  api.onAward((a) => awards.push(a));
  api.onLevelUp(() => {
    throw new Error('bad level observer');
  });
  api.onLevelUp((e) => levels.push(e));
  await g.command('!lazyxp add 600 Dragon');
  await g.command('!lazyxp end');
  assert.equal(awards[0].kind, 'pool');
  assert.equal(awards[0].xp, 600);
  assert.equal(awards[0].reason, 'Dragon');
  assert.deepEqual(levels.map((e) => e.character.get('name')).sort(), ['Atala', 'Kildrak']);
  assert.equal(levels[0].level, 2);
  assert.match(g.logs.join('\n'), /bad award observer/);
  assert.match(g.logs.join('\n'), /bad level observer/);
});

test('TokenMod changes and DeathTracker deaths count as defeats', async () => {
  const hooks = {};
  const tokenMod = { ObserveTokenChange: (fn) => (hooks.token = fn) };
  const older = { ObserveTokenChange: (fn) => (hooks.older = fn) };
  const g = await game({ globals: { TokenMod: tokenMod, DeathTracker: older } });
  assert.match(g.logs.join('\n'), /observing TokenMod, DeathTracker/);
  const down = async (hook) => {
    const { token } = g.npc2024('Ogre', { xp: 450 });
    const prev = { ...token.attrs };
    token.set('bar1_value', '0'); // another Mod's change raises no event
    hook(token, prev);
    await g.settle();
    return g.lx().session.kills[token.id]?.status;
  };
  assert.equal(await down(hooks.token), 'pending');
  assert.equal(await down(hooks.older), 'pending');
});
