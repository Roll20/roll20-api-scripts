// The less common options, and what the caller is told when something is wrong.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createSandbox } from './harness.mjs';

const IMG = 'https://files.d20.io/images/1/a/thumb.png?1';
const positions = (s) => s.spawned('Goblin').map((t) => [t.attrs.left, t.attrs.top]);

// The GM runs a command with the given token selected (the hero by default)
async function run(cmd, { setup, select, selected, ...options } = {}) {
  const s = createSandbox(options);
  setup?.(s);
  s.command(cmd, 'gm1', selected ?? s.select(select ? select(s) : s.hero));
  await s.settle();
  assert.deepEqual(
    s.errors.map((e) => e.message),
    [],
    'nothing uncaught'
  );
  return s;
}
const defaultToken = (extra) => (s) => {
  s.goblin.attrs._defaulttoken = JSON.stringify({ name: 'Goblin', imgsrc: IMG, ...extra });
};
// Asserts that a command is refused with this message, and that nothing is spawned
async function refuses(cmd, message, options) {
  const s = await run(cmd, options);
  assert.match(s.lastText(), message);
  assert.match(s.lastText(), /^\/w "Game Master"/);
  assert.equal(s.spawned().length, 0, 'nothing spawned');
  return s;
}

describe('refused options', () => {
  it('refuses offsets and sizes that are not numbers, or far too big', async () => {
    await refuses('!Spawn --name|Goblin --offset|left,1', /Non-numeric offset detected/);
    await refuses('!Spawn --name|Goblin --offset|1', /Non-numeric offset detected/);
    await refuses('!Spawn --name|Goblin --offset|0,7000', /Offset out of range/);
    for (const offset of ['51,0', '-51,0', '0,51', '0,-50.5']) {
      await refuses(`!Spawn --name|Goblin --offset|${offset}`, /Offset out of range.*\(Max 50\)$/);
    }
    await refuses('!Spawn --name|Goblin --size|big', /Non-numeric size detected/);
  });

  it('refuses animation settings that are not numbers', async () => {
    await refuses('!Spawn --name|Goblin --expand|lots', /Non-numeric animation iterations/);
    await refuses('!Spawn --name|Goblin --expand|5,slow', /Non-numeric animation delay/);
  });

  it('refuses an effect Roll20 does not have, and lists the ones it does', async () => {
    await refuses(
      '!Spawn --name|Goblin --fx|nova',
      /Invalid FX format. Format is --fx\|type-color/
    );
    await refuses('!Spawn --name|Goblin --fx|sparkle-fire', /Supported types are bomb,.*nova/);
    const s = await refuses(
      '!Spawn --name|Goblin --fx|nova-plaid',
      /Supported colors are acid,.*fire/
    );
    assert.equal(s.fx.length, 0);
  });

  it('refuses a rotation or layer it does not know', async () => {
    await refuses('!Spawn --name|Goblin --rotation|north', /Invalid rotation detected/);
    await refuses('!Spawn --name|Goblin --layer|attic', /Invalid layer requested/);
  });

  it('refuses a placement that is missing its number', async () => {
    const s = await refuses('!Spawn --name|Goblin --placement|grid', /Invalid grid row length/);
    assert.doesNotMatch(s.lastText(), /%s/);
  });

  it('says how the command is written when it has no options', async () => {
    await refuses('!Spawn', /No arguments supplied. Format is "!Spawn --Command\|Value"/);
  });
});

describe('options', () => {
  it('moves the spawn point up to 50 squares, whatever the size of a square', async () => {
    const page = { width: 120, height: 120 };
    const at = async (offset, snapping_increment, left) =>
      positions(
        await run(`!Spawn --name|Goblin --offset|${offset}`, {
          page: { ...page, snapping_increment },
          select: (s) => s.token('Scout', left, 4000),
        })
      );
    assert.deepEqual(await at('50,0', 1, 350), [[350 + 50 * 70, 4000]]);
    assert.deepEqual(await at('0,-50', 1, 350), [[350, 4000 - 50 * 70]]);
    assert.deepEqual(await at('50,0', 0.5, 367.5), [[367.5 + 50 * 35 + 17.5, 4000]]);
  });

  it('turns the tokens of a command to a random angle', async () => {
    for (const word of ['random', 'RAND']) {
      const s = await run(`!Spawn --name|Goblin --rotation|${word} --qty|3`);
      const angles = s.spawned('Goblin').map((t) => t.attrs.rotation);
      assert.equal(angles.length, 3);
      assert.ok(
        angles.every((a) => Number.isInteger(a) && a >= 0 && a < 360),
        `${angles}`
      );
    }
  });

  it('spawns on the layer asked for, or else on the layer of the origin token', async () => {
    const layerOf = async (cmd, options) =>
      (await run(`!Spawn --name|Goblin ${cmd}`, options)).spawned('Goblin')[0].attrs.layer;
    assert.equal(await layerOf('--layer|map'), 'map');
    const onGmLayer = { select: (s) => s.token('Lurker', 490, 350, { layer: 'gmlayer' }) };
    assert.equal(await layerOf('', onGmLayer), 'gmlayer');
    assert.equal(await layerOf('--layer|Token', onGmLayer), 'objects');
    assert.equal(await layerOf('--layer|objects', onGmLayer), 'objects');
  });

  it('brings tokens to the front', async () => {
    const s = await run('!Spawn --name|Goblin --order|Top');
    assert.deepEqual(s.order, [['front', s.spawned('Goblin')[0].id]]);
  });

  it('names the tokens, whatever the character is called', async () => {
    const s = await run('!Spawn --name|Goblin --tokenName|Grik the Sly');
    assert.deepEqual(
      s.spawned().map((t) => t.attrs.name),
      ['Grik the Sly']
    );
  });

  it('unlinks all three bars of a mook, and keeps the links of other tokens', async () => {
    const setup = defaultToken({ bar1_link: 'a', bar2_link: 'b', bar3_link: 'c', bar1_value: 7 });
    const bars = (s) => {
      const a = s.spawned('Goblin')[0].attrs;
      return [a.bar1_link, a.bar2_link, a.bar3_link, a.bar1_value].join();
    };
    assert.equal(bars(await run('!Spawn --name|Goblin --mook|true', { setup })), ',,,7');
    assert.equal(bars(await run('!Spawn --name|Goblin', { setup })), 'a,b,c,7');
  });

  it('gives control of the character to everyone', async () => {
    const s = await run('!Spawn --name|Goblin --controlledby|All');
    assert.equal(s.goblin.attrs.controlledby, 'all');
  });

  it('deletes the target tokens, not the selected one', async () => {
    const s = createSandbox();
    s.command('!Spawn --name|Goblin --targets|1 --deleteTarget|true', 'gm1', s.select(s.hero));
    const id = /!Spawn --memento\|(\d+)/.exec(s.lastText())[1];
    s.command(`!Spawn --memento|${id} --targs|${s.trap.id}`, 'gm1');
    await s.settle();
    assert.deepEqual(positions(s), [[350, 350]]);
    assert.deepEqual(s.store.removed, [s.trap.id]);
  });

  it('puts out the lights of a token on a UDL page with --light|0,0', async () => {
    const s = await run('!Spawn --name|Goblin --light|0,0', {
      page: { dynamic_lighting_enabled: true },
      setup: defaultToken({ emits_bright_light: true, emits_low_light: true }),
    });
    const tok = s.spawned('Goblin')[0];
    assert.equal(tok.attrs.emits_bright_light, false);
    assert.equal(tok.attrs.emits_low_light, false);
    // With no light or vision switched on, there is nothing to turn off and on again
    assert.deepEqual(s.store.sets, []);
  });
});

describe('origin tokens bigger than one square', () => {
  // A 2x2 token on squares whose centres are 385 and 455 px, so its own centre is between squares
  const ogre = { select: (s) => s.token('Ogre', 420, 420, { width: 140, height: 140 }) };
  const squares = async (options) =>
    positions(await run(`!Spawn --name|Goblin --size|1 ${options}`, ogre));

  it('spawns between squares by default, and in a whole square with --force', async () => {
    assert.deepEqual(await squares('--force|no'), [[420, 420]]);
    assert.deepEqual(await squares('--force|yes'), [[455, 455]]);
  });

  it('spawns just past the edge in every direction with --force', async () => {
    const at = async (offset) => (await squares(`--force|true --offset|${offset}`))[0];
    // right, left, below, above, and two diagonals: the token covers 350 to 490 px
    assert.deepEqual(await at('1,0'), [525, 455]);
    assert.deepEqual(await at('-1,0'), [315, 455]);
    assert.deepEqual(await at('0,1'), [455, 525]);
    assert.deepEqual(await at('0,-1'), [455, 315]);
    assert.deepEqual(await at('1,1'), [525, 525]);
    assert.deepEqual(await at('-1,-1'), [315, 315]);
  });

  it('makes a cross round the whole token, with and without --force', async () => {
    assert.deepEqual(await squares('--qty|4 --placement|cross 1'), [
      [420, 315],
      [420, 525],
      [315, 420],
      [525, 420],
    ]);
    assert.deepEqual(await squares('--qty|4 --placement|cross 1 --force|true'), [
      [455, 315],
      [455, 525],
      [315, 455],
      [525, 455],
    ]);
  });

  // Where --force|true puts a token one square away from an origin token whose left and top edges
  // are 420 px from the corner of the page: just past the edge, or with no offset in that
  // direction, the middle square (the one after the middle for an even size)
  const expected = (squaresWide, sign, grid) => {
    const size = squaresWide * grid;
    if (sign > 0) {
      return 420 + size + grid / 2;
    }
    return sign < 0 ? 420 - grid / 2 : 420 + Math.floor(squaresWide / 2) * grid + grid / 2;
  };

  for (const [grid, increment] of [
    [70, 1],
    [140, 2],
    [35, 0.5],
  ]) {
    it(`spawns in a whole square with --force, whatever the size and direction (${grid} px squares)`, async () => {
      for (const wide of [1, 2, 3, 4]) {
        for (const high of [1, 2, 3, 4]) {
          const [width, height] = [wide * grid, high * grid];
          for (const x of [-1, 0, 1]) {
            for (const y of [-1, 0, 1]) {
              const s = createSandbox({ page: { snapping_increment: increment } });
              const origin = s.token('Cart', 420 + width / 2, 420 + height / 2, { width, height });
              s.command(
                `!Spawn --name|Goblin --size|1 --force|true --offset|${x},${y}`,
                'gm1',
                s.select(origin)
              );
              await s.settle(0);
              assert.deepEqual(
                positions(s),
                [[expected(wide, x, grid), expected(high, y, grid)]],
                `${wide}x${high} token, offset ${x},${y}`
              );
            }
          }
        }
      }
    });
  }

  it('keeps a row, column or cross in whole squares with --force', async () => {
    const cart = { select: (s) => s.token('Cart', 420, 385, { width: 140, height: 70 }) };
    const from = async (placement) =>
      positions(
        await run(
          `!Spawn --name|Goblin --size|1 --force|true --offset|0,1 --qty|4 --placement|${placement}`,
          cart
        )
      );
    for (const placement of ['row', 'column', 'grid 2', 'cross 1', 'random 2']) {
      const spots = await from(placement);
      assert.equal(spots.length, 4);
      assert.ok(
        spots.flat().every((n) => (n - 35) % 70 === 0),
        `${placement}: ${JSON.stringify(spots)}`
      );
    }
  });
});

describe('default tokens and rollable table sides', () => {
  it('says so when the default token is damaged', async () => {
    await refuses('!Spawn --name|Goblin', /The default token of "Goblin" could not be read/, {
      setup: (s) => {
        s.goblin.attrs._defaulttoken = '{"name":"Gob';
      },
    });
  });

  it('ignores --side for a token with no sides', async () => {
    const s = await run('!Spawn --name|Goblin --side|2', { setup: defaultToken({ sides: '' }) });
    assert.equal(s.spawned('Goblin')[0].attrs.imgsrc, IMG);
    assert.equal(s.chat.length, 0);
  });

  it('reads a side whose address holds a bare % sign', async () => {
    const s = await run('!Spawn --name|Goblin --side|1', {
      setup: defaultToken({ sides: 'https://files.d20.io/images/1/50%/max.png?1' }),
    });
    assert.equal(
      s.spawned('Goblin')[0].attrs.imgsrc,
      'https://files.d20.io/images/1/50%/thumb.png?1'
    );
  });

  it('refuses a side whose image is not in a Roll20 library', async () => {
    await refuses('!Spawn --name|Goblin --side|2', /Unable to use the image of side 2/, {
      setup: defaultToken({ sides: `${IMG}|https://example.com/ogre.png` }),
    });
  });

  it('finds the size at the end of an address that has a size word earlier on', async () => {
    const s = await run('!Spawn --name|Goblin', {
      setup: defaultToken({ imgsrc: 'https://files.d20.io/images/1/amedb-max/original.png?1' }),
    });
    assert.equal(
      s.spawned('Goblin')[0].attrs.imgsrc,
      'https://files.d20.io/images/1/amedb-max/thumb.png?1'
    );
  });

  it('refuses a default token with no image', async () => {
    await refuses('!Spawn --name|Goblin', /Unable to find imgsrc for default token/, {
      setup: defaultToken({ imgsrc: undefined }),
    });
  });

  it('refuses a library image with no size in its address', async () => {
    await refuses('!Spawn --name|Goblin', /Unable to find imgsrc for default token/, {
      setup: defaultToken({ imgsrc: 'https://files.d20.io/images/1/a/ogre.png?1' }),
    });
  });
});

describe('abilities', () => {
  const withAbility = (s) => {
    s.hero.attrs.represents = s.goblin.id;
    s.add('ability', { _characterid: s.goblin.id, name: 'Roar', action: '/em roars' });
  };

  it("runs an ability of the selected token's character", async () => {
    const s = await run('!Spawn --name|Goblin --ability|Roar', { setup: withAbility });
    assert.deepEqual(s.chat, [{ who: 'Game Master', text: '/em roars' }]);
  });

  it('says when that character has no such ability', async () => {
    const s = await run('!Spawn --name|Goblin --ability|Sing', { setup: withAbility });
    assert.match(s.lastText(), /ability "Sing" not found/);
  });

  it('asks for a sheet when the selected token was deleted before the target was picked', async () => {
    const s = createSandbox();
    s.command('!Spawn --name|Goblin --ability|Roar --targets|1', 'gm1', s.select(s.hero));
    const id = /!Spawn --memento\|(\d+)/.exec(s.lastText())[1];
    s.hero.remove();
    s.command(`!Spawn --memento|${id} --targs|${s.trap.id}`, 'gm1');
    await s.settle();
    assert.match(s.lastText(), /No selected token to take the ability from/);
  });
});

describe('things that are gone, or fail', () => {
  it('asks for a token whatever word the options hold', async () => {
    for (const word of ['memento', 'Memento', 'the memento mori']) {
      const s = createSandbox();
      s.character(word);
      s.command(`!Spawn --name|${word}`, 'pl1');
      await s.settle();
      assert.equal(s.lastText(), '/w "Alice" You must select a token to proceed');
      assert.equal(s.spawned().length, 0);
    }
  });

  it('still needs no selected token for the button from --targets', async () => {
    const s = createSandbox();
    s.command('!Spawn --name|Goblin --targets|1', 'gm1', s.select(s.hero));
    const id = /!Spawn --memento\|(\d+)/.exec(s.lastText())[1];
    s.command(`!Spawn --memento|${id} --targs|${s.trap.id}`, 'gm1');
    await s.settle();
    assert.deepEqual(positions(s), [[350, 350]]);
    s.command(`!Spawn --memento|${id} --targs|${s.trap.id}`, 'gm1');
    await s.settle();
    assert.match(s.lastText(), /Cannot re-use the api chat button$/);
  });

  it('says when the selected token no longer exists', async () => {
    await refuses('!Spawn --name|Goblin', /None of the tokens to spawn at could be found/, {
      selected: [{ _id: '-gone', _type: 'graphic' }],
    });
  });

  it("says when the token's page no longer exists", async () => {
    await refuses('!Spawn --name|Goblin', /Unable to find the page of the origin token/, {
      setup: (s) => s.page.remove(),
    });
  });

  it('leaves a token alone that is deleted before its light is refreshed', async () => {
    const s = createSandbox({ page: { dynamic_lighting_enabled: true } });
    s.command('!Spawn --name|Goblin --light|20,10', 'gm1', s.select(s.hero));
    while (s.spawned('Goblin').length === 0) {
      await new Promise((resolve) => setImmediate(resolve));
    }
    s.spawned('Goblin')[0].remove();
    await s.settle();
    assert.deepEqual(s.store.sets, []);
    assert.deepEqual(s.errors, []);
  });

  // Roll20 functions that throw, and that work again for the next command
  for (const [failing, what] of [
    ['createObj', 'a token cannot be made'],
    ['findObjs', 'the game cannot be read'],
  ]) {
    it(`tells the caller, and keeps the sandbox running, when ${what}`, async () => {
      const s = createSandbox();
      const works = s.ctx[failing];
      s.ctx[failing] = () => {
        throw new Error('Roll20 said no');
      };
      s.command('!Spawn --name|Goblin', 'pl1', s.select(s.hero));
      await s.settle();
      assert.match(s.lastText(), /^\/w "Alice" Unhandled exception: Roll20 said no$/);
      s.ctx[failing] = works;
      s.command('!Spawn --name|Goblin', 'pl1', s.select(s.hero));
      await s.settle();
      assert.equal(s.spawned('Goblin').length, 1);
      assert.deepEqual(s.errors, []);
    });
  }
});

describe('TokenNameNumber', () => {
  const numbered = defaultToken({ name: 'Goblin %%NUMBERED%%' });

  it('is told about the tokens it should number, and only those', async () => {
    const told = [];
    const extra = { TokenNameNumber: { NotifyOfCreatedToken: (t) => told.push(t.id) } };
    const s = await run('!Spawn --name|Goblin', { setup: numbered, extra });
    assert.deepEqual(told, [s.spawned()[0].id]);
    await run('!Spawn --name|Goblin', { extra });
    assert.equal(told.length, 1);
  });

  it('is not needed', async () => {
    const s = await run('!Spawn --name|Goblin', { setup: numbered });
    assert.equal(s.spawned().length, 1);
    assert.equal(s.chat.length, 0);
  });
});
