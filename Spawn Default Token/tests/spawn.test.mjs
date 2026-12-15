import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { createSandbox, MOD_FILE } from './harness.mjs';

const at = (tok) => [tok.attrs.left, tok.attrs.top];
const positions = (s, name = 'Goblin') => s.spawned(name).map(at);
const noErrors = (s) => assert.equal(s.errors.length, 0, `uncaught: ${s.errors[0]?.message}`);

// GM runs a command with the given tokens selected (the hero by default)
async function run(cmd, opts = {}) {
  const s = createSandbox(opts);
  if (opts.setup) opts.setup(s);
  const selected = opts.select ? opts.select(s) : [s.hero];
  s.command(cmd, opts.player || 'gm1', opts.noSelect ? undefined : s.select(...selected));
  await s.settle(opts.wait);
  noErrors(s);
  return s;
}

describe('API_Meta', () => {
  it('records a zero offset and the line count when loaded on its own', () => {
    const s = createSandbox();
    const meta = s.ctx.API_Meta.Spawn;
    const lines = fs.readFileSync(MOD_FILE, 'utf8').trimEnd().split('\n').length;
    assert.equal(meta.offset, 0);
    assert.equal(meta.lineCount, lines);
  });
});

describe('commands from other Mods and --ids', () => {
  it('spawns at the token named by --ids in a Mod-sent command', async () => {
    const s = createSandbox();
    s.ctx.sendChat('ItsATrap', `!Spawn --name|Goblin --ids|${s.hero.id}`);
    await s.settle();
    noErrors(s);
    assert.deepEqual(positions(s), [[490, 350]]);
  });

  it('takes several ids separated by spaces, with qty and placement', async () => {
    const s = createSandbox();
    s.ctx.sendChat(
      'ItsATrap',
      `!Spawn --name|Goblin --ids|${s.trap.id} ${s.hero.id} --qty|2 --placement|row`
    );
    await s.settle();
    assert.equal(s.spawned('Goblin').length, 4);
  });

  it('whispers the GM when a Mod-sent command has no ids', async () => {
    const s = createSandbox();
    s.ctx.sendChat('ItsATrap', '!Spawn --name|Goblin');
    await s.settle();
    noErrors(s);
    assert.match(s.lastText(), /^\/w "gm" You must select a token/);
  });

  it('whispers the GM about unknown ids and unknown characters', async () => {
    const s = createSandbox();
    s.ctx.sendChat('ItsATrap', '!Spawn --name|Goblin --ids|-nope');
    await s.settle();
    assert.match(s.lastText(), /^\/w "gm" No tokens found for --ids\|-nope/);
    s.ctx.sendChat('ItsATrap', `!Spawn --name|Nobody --ids|${s.hero.id}`);
    await s.settle();
    noErrors(s);
    assert.match(s.lastText(), /^\/w "gm" character "Nobody" not found/);
  });

  it('refuses --ids from a player, and tells a player to select a token', async () => {
    const s = await run('!Spawn --name|Goblin --ids|x', { player: 'pl1', noSelect: true });
    assert.match(s.lastText(), /^\/w "Alice" Only the GM or another Mod may use --ids/);
    const t = await run('!Spawn --name|Goblin', { player: 'pl1', noSelect: true });
    assert.match(t.lastText(), /^\/w "Alice" You must select a token/);
  });

  it('lets a player spawn at a selected token', async () => {
    const s = await run('!Spawn --name|Goblin', { player: 'pl1' });
    assert.deepEqual(positions(s), [[490, 350]]);
  });

  it('keeps --ids through the --targets button', async () => {
    const s = createSandbox();
    s.command(`!Spawn --name|Goblin --ids|${s.trap.id} --targets|1 --deleteSource|true`, 'gm1');
    const button = /!Spawn --memento\|(\d+)/.exec(s.lastText());
    assert.ok(button, 'no button');
    s.command(`!Spawn --memento|${button[1]} --targs|${s.hero.id}`, 'gm1');
    await s.settle();
    assert.deepEqual(positions(s), [[490, 350]]);
    assert.equal(s.objects.has(s.trap.id), false, 'source (trap) not deleted');
  });

  it('says once that a used --targets button cannot be clicked again', async () => {
    const s = createSandbox();
    s.command(`!Spawn --memento|99 --targs|${s.hero.id}`, 'gm1');
    await s.settle();
    assert.deepEqual(
      s.chat.map((c) => s.textOf(c.text)),
      ['/w "Game Master" Cannot re-use the api chat button']
    );
  });

  it('ignores other commands that start with !Spawn', async () => {
    const s = await run('!SpawnSomethingElse --name|Goblin');
    assert.equal(s.chat.length, 0);
    assert.equal(s.spawned().length, 0);
  });
});

describe('reading the command', () => {
  it('accepts options over several lines in {{ }}', async () => {
    const s = await run('!Spawn {{<br/>\n--name|Goblin<br/>\n--qty|2<br/>\n}}');
    assert.equal(s.spawned('Goblin').length, 2);
    const t = await run('!Spawn {{\n  --name|Goblin\n  --qty|3\n}}');
    assert.equal(t.spawned('Goblin').length, 3);
  });

  it('uses inline roll totals and rollable table items', async () => {
    const s = createSandbox();
    s.command('!Spawn --name|$[[1]] --qty|$[[0]]', 'gm1', s.select(s.hero), {
      inlinerolls: [
        { results: { total: 3, rolls: [{}] } },
        {
          results: {
            total: 0,
            rolls: [{ table: 'T', results: [{ tableItem: { name: 'Goblin' } }] }],
          },
        },
      ],
    });
    await s.settle();
    assert.equal(s.spawned('Goblin').length, 3);
  });

  it('only splits options at " --", so a value may contain "--"', async () => {
    const s = await run('!Spawn --name|Goblin --tooltip|before--after');
    assert.equal(s.spawned('Goblin')[0].attrs.tooltip, 'before--after');
  });

  it('reports an option given without a value instead of crashing', async () => {
    const s = await run('!Spawn --name');
    assert.match(s.lastText(), /No spawn target identified/);
  });

  it('reports unknown options, even ones named like object properties', async () => {
    const s = await run('!Spawn --name|Goblin --constructor|x');
    assert.match(s.lastText(), /Unexpected argument identifier \(constructor\)/);
  });

  it('lists every option and placement in its error messages', async () => {
    const s = await run('!Spawn --name|Goblin --colour|red');
    assert.match(s.lastText(), /tokenName, tooltip, tokenProps, controlledby\)$/);
    const t = await run('!Spawn --name|Goblin --placement|zigzag');
    assert.match(t.lastText(), /random #\)$/);
    const u = await run('!Spawn --name|Goblin --force|maybe');
    assert.match(u.lastText(), /Choose from: true, false$/);
  });
});

describe('placement', () => {
  it('stacks, or makes a row or column from the offset point', async () => {
    assert.deepEqual(positions(await run('!Spawn --name|Goblin --qty|2')), [
      [490, 350],
      [490, 350],
    ]);
    assert.deepEqual(
      positions(await run('!Spawn --name|Goblin --qty|3 --placement|row --offset|1,0')),
      [
        [560, 350],
        [630, 350],
        [700, 350],
      ]
    );
    assert.deepEqual(
      positions(await run('!Spawn --name|Goblin --qty|2 --placement|col --offset|0,-1')),
      [
        [490, 280],
        [490, 350],
      ]
    );
  });

  it('accepts placement names in any case', async () => {
    assert.deepEqual(positions(await run('!Spawn --name|Goblin --qty|2 --placement|Row')), [
      [490, 350],
      [560, 350],
    ]);
  });

  it('surrounds a 1x1 token clockwise from the square above', async () => {
    const s = await run('!Spawn --name|Goblin --qty|9 --placement|surround');
    assert.deepEqual(positions(s), [
      [490, 280],
      [560, 280],
      [560, 350],
      [560, 420],
      [490, 420],
      [420, 420],
      [420, 350],
      [420, 280],
      [420, 210],
    ]);
  });

  it('fills a grid row by row, and bursts and crosses round the token', async () => {
    assert.deepEqual(positions(await run('!Spawn --name|Goblin --qty|3 --placement|grid 2')), [
      [490, 350],
      [560, 350],
      [490, 420],
    ]);
    assert.deepEqual(positions(await run('!Spawn --name|Goblin --qty|4 --placement|burst 1')), [
      [420, 280],
      [560, 420],
      [420, 420],
      [560, 280],
    ]);
    assert.deepEqual(positions(await run('!Spawn --name|Goblin --qty|5 --placement|cross 1')), [
      [490, 280],
      [490, 420],
      [420, 350],
      [560, 350],
      [490, 210],
    ]);
  });

  it('puts random tokens in different squares of the grid', async () => {
    const s = await run('!Spawn --name|Goblin --qty|4 --placement|random 2');
    const spots = positions(s).map((p) => p.join(','));
    assert.equal(new Set(spots).size, 4);
    spots.forEach((p) => assert.ok(['490,350', '560,350', '490,420', '560,420'].includes(p), p));
  });

  it('rejects grid 0 and too many random tokens', async () => {
    assert.match(
      (await run('!Spawn --name|Goblin --placement|grid 0')).lastText(),
      /Invalid grid row length/
    );
    assert.match(
      (await run('!Spawn --name|Goblin --placement|random 2 --qty|5')).lastText(),
      /exceeds the number of available grid squares/
    );
  });

  it('moves the spawn point past the bottom of a tall origin token by its height', async () => {
    // a 1x3 token: one square below its bottom edge is 2 squares below its centre
    const s = await run('!Spawn --name|Goblin --offset|0,1 --size|1', {
      select: (sb) => [sb.token('Tall', 490, 490, { width: 70, height: 210 })],
    });
    assert.deepEqual(positions(s), [[490, 630]]);
  });

  it('gives each origin token its own size correction', async () => {
    const s = await run('!Spawn --name|Goblin --offset|1,0 --size|1', {
      select: (sb) => [
        sb.token('Big', 490, 490, { width: 210, height: 210 }),
        sb.token('Small', 1050, 490),
      ],
    });
    assert.deepEqual(positions(s), [
      [630, 490],
      [1120, 490],
    ]);
  });

  it('works on a page without a grid, using 70-pixel squares', async () => {
    const s = await run('!Spawn --name|Goblin --qty|3 --placement|row --offset|1,0 --size|1', {
      page: { snapping_increment: 0 },
    });
    assert.deepEqual(positions(s), [
      [560, 350],
      [630, 350],
      [700, 350],
    ]);
    s.spawned().forEach((t) => assert.deepEqual([t.attrs.width, t.attrs.height], [70, 70]));
    const t = await run('!Spawn --name|Goblin --qty|3 --placement|surround', {
      page: { snapping_increment: 0 },
    });
    assert.deepEqual(positions(t), [
      [490, 280],
      [560, 280],
      [560, 350],
    ]);
  });

  it('measures the page in 70-pixel units whatever the grid size', async () => {
    // 30 units wide = 2100 px. With a 2-unit grid the old limit was 1050 px.
    // 5 squares of 140 px, less half the difference between the 70 px token and the square
    const s = await run('!Spawn --name|Goblin --offset|5,0 --size|1', {
      page: { snapping_increment: 2 },
    });
    assert.deepEqual(positions(s), [[1155, 350]]);
    assert.deepEqual([s.spawned()[0].attrs.width, s.spawned()[0].attrs.height], [140, 140]);
  });

  it('tells the caller how many tokens were off the page', async () => {
    const s = await run('!Spawn --name|Goblin --qty|3 --placement|row --offset|-8,0');
    assert.equal(s.spawned().length, 1);
    assert.match(s.lastText(), /2 of 3 tokens would be off the page/);
  });
});

describe('the spawned tokens', () => {
  it('sets on/off --tokenProps from true/yes/1 and false/no/0', async () => {
    const s = await run(
      '!Spawn --name|Goblin --tokenProps|showname:0,showplayers_aura1:false,fliph:no,showplayers_name:1,flipv:true,compact_bar:yes'
    );
    const a = s.spawned('Goblin')[0].attrs;
    assert.deepEqual(
      [a.showname, a.showplayers_aura1, a.fliph, a.showplayers_name, a.flipv, a.compact_bar],
      [false, false, false, true, true, true]
    );
  });

  it('restores every %comma% and keeps colons, including in gmnotes', async () => {
    const s = await run(
      '!Spawn --name|Goblin --tokenProps|tooltip:eggs%comma% dog%comma% fear,gmnotes:Note: see http://x.y/z,statusmarkers:Poisoned::123456'
    );
    const a = s.spawned('Goblin')[0].attrs;
    assert.equal(a.tooltip, 'eggs, dog, fear');
    assert.equal(a.gmnotes, 'Note: see http://x.y/z');
    assert.equal(a.statusmarkers, 'Poisoned::123456');
  });

  it('rejects unknown --tokenProps', async () => {
    assert.match(
      (await run('!Spawn --name|Goblin --tokenProps|nonsense:1')).lastText(),
      /Invalid token attribute requested \(nonsense\)/
    );
  });

  it('uses the default token size unless --size is given', async () => {
    const setup = (s) => s.character('Ogre', { width: 140, height: 140 });
    const s = await run('!Spawn --name|Ogre', { setup });
    assert.deepEqual(
      [s.spawned('Ogre')[0].attrs.width, s.spawned('Ogre')[0].attrs.height],
      [140, 140]
    );
    const t = await run('!Spawn --name|Ogre --size|1,2', { setup });
    assert.deepEqual(
      [t.spawned('Ogre')[0].attrs.width, t.spawned('Ogre')[0].attrs.height],
      [70, 140]
    );
  });

  it('finds names with spaces at the ends, and warns about duplicate names', async () => {
    const s = await run('!Spawn --name|Skeleton', { setup: (sb) => sb.character('Skeleton ') });
    assert.equal(s.spawned().length, 1);
    const t = await run('!Spawn --name|Goblin', { setup: (sb) => sb.character('goblin') });
    assert.equal(t.spawned('Goblin').length, 1);
    assert.ok(
      t.chat.some((m) => /Warning: 2 characters are named "Goblin"/.test(t.textOf(m.text)))
    );
  });

  it('says when the character has no default token', async () => {
    const s = await run('!Spawn --name|Ghost', {
      setup: (sb) => sb.add('character', { name: 'Ghost', _defaulttoken: '' }),
    });
    assert.equal(s.spawned().length, 0);
    assert.match(s.lastText(), /Character "Ghost" has no default token/);
  });

  it('refuses images that are not in a Roll20 library', async () => {
    const s = await run('!Spawn --name|Goblin', {
      setup: (sb) => {
        sb.goblin.attrs._defaulttoken = JSON.stringify({
          name: 'Goblin',
          imgsrc: 'https://s3.amazonaws.com/files.d20.io/marketplace/1/abc/max.png?1',
        });
      },
    });
    assert.match(s.lastText(), /Unable to find imgsrc for default token of \(Goblin\)/);
  });

  it('uses the thumb size of library images', async () => {
    const s = await run('!Spawn --name|Goblin', {
      setup: (sb) => {
        sb.goblin.attrs._defaulttoken = JSON.stringify({
          name: 'Goblin',
          imgsrc: 'https://files.d20.io/images/9/xyz/max.png?123',
        });
      },
    });
    assert.equal(
      s.spawned('Goblin')[0].attrs.imgsrc,
      'https://files.d20.io/images/9/xyz/thumb.png?123'
    );
  });

  it('sets bars, unlinking them unless KeepLink is given', async () => {
    const s = await run('!Spawn --name|Goblin --bar1|5/10 --bar2|3 KeepLink', {
      setup: (sb) => {
        sb.goblin.attrs._defaulttoken = JSON.stringify({
          name: 'Goblin',
          imgsrc: 'https://files.d20.io/images/1/a/thumb.png?1',
          bar1_link: 'a',
          bar2_link: 'b',
        });
      },
    });
    const a = s.spawned('Goblin')[0].attrs;
    assert.deepEqual(
      [a.bar1_value, a.bar1_max, a.bar1_link, a.bar2_value, a.bar2_max, a.bar2_link],
      ['5', '10', '', '3', '3', 'b']
    );
  });

  it('accepts a rotation of 0, and normalises large angles', async () => {
    const s = await run('!Spawn --name|Goblin --rotation|0');
    assert.equal(s.spawned('Goblin')[0].attrs.rotation, 0);
    const t = await run('!Spawn --name|Goblin --rotation|400');
    assert.equal(t.spawned('Goblin')[0].attrs.rotation, 40);
  });

  it('sets the layer, order and drawing flag', async () => {
    const s = await run('!Spawn --name|Goblin --layer|gm --order|back --isDrawing|yes');
    assert.equal(s.spawned('Goblin')[0].attrs.layer, 'gmlayer');
    assert.equal(s.spawned('Goblin')[0].attrs.isdrawing, true);
    assert.deepEqual(
      s.order.map((o) => o[0]),
      ['back']
    );
  });

  it('plays the FX at each spawn point', async () => {
    const s = await run('!Spawn --name|Goblin --fx|nova-fire --qty|2 --placement|row');
    assert.deepEqual(
      s.fx.map((f) => [f.x, f.y, f.type]),
      [
        [490, 350, 'nova-fire'],
        [560, 350, 'nova-fire'],
      ]
    );
  });
});

describe('light', () => {
  it('sets legacy light radius and dim radius', async () => {
    const a = (await run('!Spawn --name|Goblin --light|20,10')).spawned('Goblin')[0].attrs;
    assert.deepEqual([a.light_radius, a.light_dimradius, a.light_otherplayers], ['20', '10', true]);
  });

  it('sets UDL bright light and total dim light, then refreshes the switches', async () => {
    const s = await run('!Spawn --name|Goblin --light|20,10', {
      page: { dynamic_lighting_enabled: true },
      wait: 300,
    });
    const tok = s.spawned('Goblin')[0];
    assert.deepEqual(
      [
        tok.attrs.emits_bright_light,
        tok.attrs.bright_light_distance,
        tok.attrs.emits_low_light,
        tok.attrs.low_light_distance,
      ],
      [true, '20', true, '30']
    );
    const refresh = s.store.sets.filter((x) => x.id === tok.id).map((x) => x.changes);
    assert.deepEqual(refresh, [
      { emits_bright_light: false, emits_low_light: false },
      { emits_bright_light: true, emits_low_light: true },
    ]);
  });

  it('refreshes the vision switches of a UDL token from its default token', async () => {
    const s = await run('!Spawn --name|Scout', {
      page: { dynamic_lighting_enabled: true },
      wait: 300,
      setup: (sb) =>
        sb.character('Scout', { has_bright_light_vision: true, has_night_vision: false }),
    });
    const tok = s.spawned('Scout')[0];
    assert.deepEqual(
      s.store.sets.filter((x) => x.id === tok.id).map((x) => x.changes),
      [{ has_bright_light_vision: false }, { has_bright_light_vision: true }]
    );
  });

  it('does not refresh tokens on a legacy lighting page', async () => {
    const s = await run('!Spawn --name|Goblin --light|20,10', { wait: 300 });
    assert.equal(s.store.sets.length, 0);
  });

  it('names --light in its error message', async () => {
    assert.match(
      (await run('!Spawn --name|Goblin --light|lots')).lastText(),
      /Format is "--light\|#,#"/
    );
  });
});

describe('rollable table sides', () => {
  const sides = (list) => (s) => {
    s.goblin.attrs._defaulttoken = JSON.stringify({
      name: 'Goblin',
      imgsrc: 'https://files.d20.io/images/1/a/thumb.png?1',
      sides: list,
    });
  };
  const two = 'https://files.d20.io/images/1/a/max.png?1|https://files.d20.io/images/1/b/med.png?2';

  it('uses the side asked for', async () => {
    const a = (await run('!Spawn --name|Goblin --side|2', { setup: sides(two) })).spawned(
      'Goblin'
    )[0].attrs;
    assert.deepEqual([a.currentSide, a.imgsrc], [1, 'https://files.d20.io/images/1/b/thumb.png?2']);
  });

  it('reads URL-encoded sides', async () => {
    const a = (
      await run('!Spawn --name|Goblin --side|2', {
        setup: sides(two.split('|').map(encodeURIComponent).join('|')),
      })
    ).spawned('Goblin')[0].attrs;
    assert.equal(a.imgsrc, 'https://files.d20.io/images/1/b/thumb.png?2');
  });

  it('reports a side that does not exist instead of crashing', async () => {
    const s = await run('!Spawn --name|Goblin --side|5', { setup: sides(two) });
    assert.equal(s.spawned().length, 0);
    assert.match(s.lastText(), /there is no side 5 on this rollable table token \(it has 2\)/);
  });

  it('picks a random side for each token', async () => {
    const s = await run('!Spawn --name|Goblin --side|random --qty|6', { setup: sides(two) });
    s.spawned('Goblin').forEach((t) => assert.ok([0, 1].includes(t.attrs.currentSide)));
  });
});

describe('animation, resizing and deleting', () => {
  it('expands spawned tokens from nothing, and can delete them afterwards', async () => {
    const s = await run('!Spawn --name|Goblin --expand|4,1', { wait: 60 });
    const tok = s.spawned('Goblin')[0];
    assert.deepEqual(
      s.store.sets.filter((x) => x.id === tok.id).map((x) => x.changes.width),
      [17.5, 35, 52.5, 70]
    );
    const t = await run('!Spawn --name|Goblin --expand|2,1,true', { wait: 60 });
    assert.deepEqual(t.store.removed, [t.spawned('Goblin')[0].id]);
  });

  it('resizes the source token when only one dimension changes', async () => {
    const s = await run('!Spawn --name|Goblin --resizeSource|2,1,2,1', { wait: 60 });
    assert.deepEqual([s.hero.attrs.width, s.hero.attrs.height], [140, 70]);
  });

  it('resizing the source does not delete it after an --expand with delete', async () => {
    const s = await run('!Spawn --name|Goblin --resizeSource|2,2,2,1 --expand|2,1,true', {
      wait: 60,
    });
    assert.equal(s.objects.has(s.hero.id), true);
  });

  it('deletes a token resized to 0', async () => {
    const s = await run('!Spawn --name|Goblin --resizeTarget|0,0,2,1', { wait: 60 });
    assert.equal(s.objects.has(s.hero.id), false);
  });

  it('rejects a resize that is not numeric instead of animating forever', async () => {
    const s = await run('!Spawn --name|Goblin --resizeSource|2');
    assert.match(s.lastText(), /Non-numeric size or animation detected. Format is "--resizeSource/);
    assert.equal(s.spawned().length, 0);
  });

  it('deletes the selected token with --deleteSource', async () => {
    const s = await run('!Spawn --name|Goblin --deleteSource|true');
    assert.equal(s.objects.has(s.hero.id), false);
    assert.equal(s.spawned('Goblin').length, 1);
  });
});

describe('controlled by and abilities', () => {
  it('replaces or adds to who controls the character', async () => {
    const s = await run('!Spawn --name|Goblin --controlledby|Alice,gm1');
    assert.equal(s.goblin.attrs.controlledby, 'pl1,gm1');
    const t = await run('!Spawn --name|Goblin --controlledby|+Alice', {
      setup: (sb) => {
        sb.goblin.attrs.controlledby = 'gm1';
      },
    });
    assert.equal(t.goblin.attrs.controlledby, 'gm1,pl1');
    const u = await run('!Spawn --name|Goblin --controlledby|Bob');
    assert.match(
      u.lastText(),
      /Invalid playerID or displayname \(Bob\) in --controlledby statement\.$/
    );
  });

  it('runs an ability from a named sheet', async () => {
    const s = await run('!Spawn --name|Goblin --sheet|Mule --ability|Roar', {
      setup: (sb) => {
        const mule = sb.add('character', { name: 'Mule' });
        sb.add('ability', { _characterid: mule.id, name: 'Roar', action: '/em roars' });
      },
    });
    assert.deepEqual(s.chat.at(-1), { who: 'Game Master', text: '/em roars' });
  });

  it('reports a missing ability or sheet', async () => {
    assert.match(
      (await run('!Spawn --name|Goblin --ability|Nope')).lastText(),
      /character "Hero" not found/
    );
    assert.match(
      (await run('!Spawn --name|Goblin --sheet|Nobody --ability|Nope')).lastText(),
      /character "Nobody" not found/
    );
  });
});

describe('messages, help, settings and the ready message', () => {
  it('whispers errors in a red box and warnings in an amber box, with their own colours', async () => {
    const s = await run('!Spawn --name|Nobody');
    assert.match(s.lastChat(), /^\/w "Game Master" <div style="background:#fee2e2;color:#991b1b;/);
    const t = await run('!Spawn --name|Goblin', { setup: (sb) => sb.character('goblin') });
    assert.ok(t.chat.some((m) => m.text.includes('background:#fef3c7;color:#92400e')));
  });

  it('escapes HTML typed into a command', async () => {
    const s = await run('!Spawn --name|<b>Boss</b>');
    assert.match(s.lastChat(), /character &quot;&lt;b&gt;Boss&lt;\/b&gt;&quot; not found/);
  });

  it('whispers help without a selected token; only the GM gets the Settings button', async () => {
    const s = await run('!Spawn --help', { player: 'pl1', noSelect: true });
    assert.match(s.lastChat(), /^\/w "Alice" /);
    assert.match(s.lastText(), /Quick start .*!Spawn --name\|Goblin/);
    assert.doesNotMatch(s.lastChat(), /!Spawn --settings/);
    const t = await run('!Spawn --help', { noSelect: true });
    assert.match(t.lastChat(), /href="!Spawn --settings"/);
  });

  it('lets the GM turn the ready message on and off', async () => {
    const s = await run('!Spawn --settings', { noSelect: true });
    assert.match(s.lastText(), /Show the ready message at load: Off/);
    s.command('!Spawn --settings|showReadyMessage on', 'gm1');
    await s.settle();
    assert.equal(s.ctx.state.SpawnDefaultToken.showReadyMessage, true);
    assert.match(s.lastText(), /Show the ready message at load: On/);
    assert.match(s.lastChat(), /href="!Spawn --settings\|showReadyMessage off"/);
    s.command('!Spawn --settings|showReadyMessage off', 'gm1');
    await s.settle();
    assert.equal(s.ctx.state.SpawnDefaultToken.showReadyMessage, false);
  });

  it('refuses settings from players and rejects unknown settings', async () => {
    const s = await run('!Spawn --settings|showReadyMessage on', { player: 'pl1', noSelect: true });
    assert.match(s.lastText(), /Only the GM may change/);
    assert.equal(s.ctx.state.SpawnDefaultToken.showReadyMessage, false);
    const t = await run('!Spawn --settings|colour blue', { noSelect: true });
    assert.match(t.lastText(), /Unknown setting/);
  });

  it('welcomes the GM on the first start, then stays quiet unless the setting is on', () => {
    const first = createSandbox({ state: {} });
    assert.equal(first.chat.length, 1);
    assert.match(first.chat[0].text, /^\/w "gm" /);
    assert.match(
      first.textOf(first.chat[0].text),
      /Spawn Default Token 0\.\d+ is ready\. Select a token/
    );
    assert.deepEqual(
      { ...first.ctx.state.SpawnDefaultToken },
      {
        showReadyMessage: false,
        installed: true,
      }
    );

    const quiet = createSandbox({
      state: { SpawnDefaultToken: { installed: true, showReadyMessage: false } },
    });
    assert.equal(quiet.chat.length, 0);

    const ready = createSandbox({
      state: { SpawnDefaultToken: { installed: true, showReadyMessage: true } },
    });
    assert.equal(ready.chat.length, 1);
    assert.match(
      ready.textOf(ready.chat[0].text),
      /Spawn Default Token 0\.\d+ is ready\. Help Settings Hide at load$/
    );
  });

  it("shows the Mod's icon in every card header", async () => {
    const help = (await run('!Spawn --help', { noSelect: true })).lastChat();
    assert.match(
      help,
      /<img src="https:\/\/files\.d20\.io\/images\/509884257\/W-Wia6ok5JtIhVkHzo4_vQ\/thumb\.webp" alt=""[^>]*>Spawn Default Token/
    );
  });

  it('draws every button in an equal-width grid cell of one height; long labels wrap', async () => {
    const welcome = createSandbox({ state: {} }).chat[0].text;
    const ready = createSandbox({
      state: { SpawnDefaultToken: { installed: true, showReadyMessage: true } },
    }).chat[0].text;
    const help = (await run('!Spawn --help', { noSelect: true })).lastChat();
    const settings = (await run('!Spawn --settings', { noSelect: true })).lastChat();
    for (const card of [welcome, ready, help, settings]) {
      const all = (card.match(/<a href="!/g) || []).length;
      const cells = [
        ...card.matchAll(
          /<td( colspan="2")? style="([^"]*)"><table style="[^"]*border:none"><tr><td style="([^"]*)"><a href="![^"]*" style="([^"]*)">/g
        ),
      ];
      assert.ok(all > 0);
      assert.equal(cells.length, all, 'every button is a one-cell table in its grid cell');
      assert.match(card, /<table style="width:100%;[^"]*table-layout:fixed[^"]*border:none/);
      const heights = new Set(cells.map(([, , , inner]) => /height:([\d.]+)em/.exec(inner)[1]));
      assert.equal(heights.size, 1, 'one height per card');
      for (const [, span, outer, , anchor] of cells) {
        assert.ok(
          span || outer.includes('width:50.00%'),
          'equal columns, or a leftover spanning the row'
        );
        assert.match(outer, /border:none/);
        assert.match(anchor, /white-space:normal/);
        assert.doesNotMatch(anchor, /ellipsis|nowrap/);
      }
    }
  });
});
