import assert from 'node:assert/strict';
import test from 'node:test';
import { createSandbox, wait } from './roll20-stub.mjs';

/** A started game with one hurt goblin on a square-grid page. */
async function game({ state = {}, globals = {}, page, extra = {} } = {}) {
  const g = createSandbox({ state, globals });
  const { id } = page ? g.page(page) : { id: 'page1' };
  const token = g.token({ hp: 5, page: id, extra }).token;
  await g.ready();
  const shape = () => token.get('aura1_options');
  const run = async (command) => {
    await g.command(command);
    await wait(30);
  };
  return { g, token, shape, run };
}

test('Auto keeps a token the GM set to Square square, and leaves the others round', async () => {
  const { g, token, shape, run } = await game();
  const other = g.token({ name: 'Round', hp: 5 }).token;
  await run('!aura forceall');
  assert.equal(shape(), 'circle');
  await g.change(token, { aura1_options: 'square', aura1_square: true });
  assert.equal(shape(), 'square');
  await g.change(token, { bar1_value: '3' });
  assert.equal(shape(), 'square');
  assert.equal(token.get('aura1_radius'), 0.35);
  await run('!aura forceall');
  assert.equal(shape(), 'square');
  assert.equal(other.get('aura1_options'), 'circle');
  // Setting it back to Circle on the token makes it round again
  await g.change(token, { aura1_options: 'circle', aura1_square: false });
  assert.equal(shape(), 'circle');
  g.stop();
});

test('Auto Border gives square tokens the outline, and Auto the filled square again', async () => {
  const { g, shape, run } = await game({ extra: { aura1_options: 'square' } });
  await run('!aura a1shape auto border');
  assert.equal(shape(), 'squareborder');
  await run('!aura a1shape auto');
  assert.equal(shape(), 'square');
  g.stop();
});

test('a token with only the older aura1_square field counts as square', async () => {
  const { g, shape, run } = await game({ extra: { aura1_square: true } });
  await run('!aura forceall');
  assert.equal(shape(), 'square');
  g.stop();
});

test('on hex pages Auto keeps square tokens square and picks as before for the rest', async () => {
  for (const [options, size, want] of [
    ['square', 5, 'square'],
    ['circle', 5, 'hex'],
    ['circle', 0.35, 'circle'],
  ]) {
    const { g, shape, run } = await game({ page: { grid_type: 'hex' }, extra: { aura1_options: options } });
    await run(`!aura size ${size}`);
    assert.equal(shape(), want);
    g.stop();
  }
});

test('square tokens stay square through off and on, tint mode and death', async () => {
  const { g, token, shape, run } = await game({ extra: { aura1_options: 'square' } });
  for (const command of ['!aura off', '!aura on', '!aura tint', '!aura tint']) {
    await run(command);
    assert.equal(shape(), 'square', command);
  }
  await g.change(token, { bar1_value: '0' });
  await g.change(token, { bar1_value: '6' });
  assert.equal(shape(), 'square');
  g.stop();
});

test('going from Square to Auto makes the tokens HealthColors squared round again', async () => {
  for (const [from, back, want] of [
    ['square', '!aura a1shape auto', 'circle'],
    ['square border', '!aura a1shape auto border', 'circleborder'],
    ['square', '!aura set Aura1Shape Auto', 'circle'],
    ['square', '!aura reset-all', 'circle'],
  ]) {
    const { g, shape, run } = await game();
    await run(`!aura a1shape ${from}`);
    assert.equal(shape(), from.replace(' ', ''));
    await run(back);
    assert.equal(shape(), want, back);
    g.stop();
  }
});

test('!aura reset from Square leaves no token counted as square', async () => {
  const { g, shape, run } = await game();
  await run('!aura a1shape square');
  await run('!aura reset');
  await run('!aura forceall');
  assert.equal(shape(), 'circle');
  g.stop();
});

test('One-Click going from Square to Auto makes the tokens round again', async () => {
  const state = {};
  const first = await game({ state });
  await first.run('!aura a1shape square');
  first.g.stop();
  const globals = { globalconfig: { 'aura/tinthealthcolors': { lastsaved: 100, Aura1Shape: 'Auto' } } };
  const { g, shape } = await game({ state, globals, extra: { aura1_options: 'square' } });
  await wait(30);
  assert.equal(shape(), 'circle');
  g.stop();
});

test('in tint mode and while off, going from Square to Auto leaves the token shapes alone', async () => {
  for (const command of ['!aura tint', '!aura off']) {
    const { g, token, shape, run } = await game();
    await run('!aura a1shape square');
    await run(command);
    token.set('aura1_options', 'square');
    await run('!aura set Aura1Shape Auto');
    assert.equal(shape(), 'square', command);
    g.stop();
  }
});
