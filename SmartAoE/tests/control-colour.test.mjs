/* --controlTokColor and the Control token colour setting. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';
import { CONTROL_TOKEN_COLORS, RETICLES } from '../src/constants.js';

/** A game with a wizard, and a way to draw an AoE and read its control tokens' images. */
async function game() {
  const api = createSandbox();
  const { token } = api.character('Wizard', { left: 315, top: 315 });
  await api.ready();
  const draw = async (options) => {
    const before = new Set(api.ofType('graphic').map((g) => g.id));
    const from = api.chat.length;
    await api.command(`!smartaoe {{ --aoeType|square, float --size|5ft ${options} }}`, [token]);
    const made = api.ofType('graphic').filter((g) => !before.has(g.id));
    return { images: made.map((g) => g.get('imgsrc').split('?')[0]), chat: api.chatSince(from) };
  };
  return { api, draw };
}

test('each colour has its own image', () => {
  assert.equal(new Set(Object.values(RETICLES)).size, CONTROL_TOKEN_COLORS.length - 1);
});

test('with no colour chosen the default token keeps its image', async () => {
  const { draw } = await game();
  assert.deepEqual((await draw('')).images, (await draw('--controlTokColor|default')).images);
  assert.match((await draw('')).images[0], /Q-RiO5B4NhyaPGwc1YMz9w/);
});

for (const color of Object.keys(RETICLES)) {
  test(`--controlTokColor|${color} and the setting both use its image`, async () => {
    const { api, draw } = await game();
    assert.deepEqual((await draw(`--controlTokColor|${color.toUpperCase()}`)).images, [RETICLES[color]]);
    await api.command(`!smartaoe set controlTokColor ${color}`);
    assert.deepEqual((await draw('')).images, [RETICLES[color]]);
  });
}

test('the option wins over the setting, and both ends of a wall are coloured', async () => {
  const { api, draw } = await game();
  await api.command('!smartaoe set controlTokColor blue');
  assert.deepEqual((await draw('--controlTokColor|yellow')).images, [RETICLES.yellow]);
  assert.match((await draw('--controlTokColor|default')).images[0], /Q-RiO5B4NhyaPGwc1YMz9w/);
  const { token } = api.character('Priest', { left: 700, top: 700 });
  await api.command('!smartaoe {{ --aoeType|wall --radius|30ft --width|5ft }}', [token]);
  const walls = api.ofType('graphic').filter((g) => g.get('imgsrc').startsWith(RETICLES.blue));
  assert.equal(walls.length, 2);
});

test("another character's token keeps its own look", async () => {
  const { api, draw } = await game();
  const own = 'https://files.d20.io/images/1/own/thumb.png';
  api.character('Flame', { left: 0, top: 0 });
  const flame = api.ofType('character').find((c) => c.get('name') === 'Flame');
  flame.attrs._defaulttoken = JSON.stringify({ name: 'Flame', imgsrc: `${own}?1` });
  await api.command('!smartaoe set controlTokColor blue');
  assert.deepEqual((await draw('--controlTokName|Flame --controlTokColor|cyan')).images, [own]);
});

test('an unknown colour is refused with the list of colours', async () => {
  const { api, draw } = await game();
  const { images, chat } = await draw('--controlTokColor|mauve');
  assert.equal(images.length, 0);
  assert.match(chat, /default, red, blue, cyan, green, yellow, orange, purple, pink, white, black/);
  const from = api.chat.length;
  await api.command('!smartaoe set controlTokColor mauve');
  assert.match(api.chatSince(from), /"mauve" is not a value/);
  assert.equal(api.aoeState().config.controlTokColor, 'default');
});

test('the settings card offers every colour', async () => {
  const { api } = await game();
  const from = api.chat.length;
  await api.command('!smartaoe set');
  assert.match(
    api.chatSince(from),
    /set controlTokColor \?\{Control token colour\|Default,default\|Red,red\|Blue,blue/,
  );
});
