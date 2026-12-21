/* AoEs that reach far beyond the page: they must not stop the sandbox, and must cover the same squares on the page. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox, decode } from './roll20-stub.mjs';

const { getPathLocations } = await import('../src/walls.js');
const { getNewControlPt } = await import('../src/geometry.js');
const { getWallParams } = await import('../src/paths.js');

const FEET = 14; //pixels in a foot: 70 px squares of 5 ft
const DIRECTIONS = Array.from({ length: 24 }, (_, i) => i * 15);
const DIAGONALS = [45, 135, 225, 315];

/**
 * The squares an AoE covers that are on a page, as sorted "x,y" centres.
 *
 * @param {object} shape - The link's own fields (aoeType, radius, ...).
 * @param {{x:number, y:number}} origin - The origin, in pixels.
 * @param {number} direction - Bearing of the control token.
 * @param {{width:number, height:number, increment:number}} page - The page to keep squares of.
 * @param {number} [size] - Width and height of the page used for the sum (the page's own if left out).
 * @returns {string[]} The squares.
 */
function squaresOnPage(shape, origin, direction, page, size) {
  const { increment = 1 } = page;
  const attrs = { width: size ?? page.width, height: size ?? page.height };
  globalThis.getObj = () => ({ get: (key) => attrs[key] });
  const link = { aoeType: 'line', minGridArea: 0.5, coneWidth: 53.14, pageID: 'page1', ...shape };
  const token = { get: () => 70 };
  const control = getNewControlPt(origin, 140, direction);
  const wallParams = getWallParams(origin, control, shape.radius, 70);
  const ctx = { offsetX: 0, offsetY: 0, gridIncrement: increment, scale: 5, wallParams };
  const { xVals, yVals } = getPathLocations(link, token, origin, control, ctx);
  return xVals
    .map((x, i) => [Math.round(x), Math.round(yVals[i])])
    .filter(([x, y]) => x > 0 && y > 0 && x < page.width * 70 && y < page.height * 70)
    .map(([x, y]) => `${x},${y}`)
    .sort((a, b) => a.localeCompare(b));
}

/** Checks a shape from each origin in each direction against the same AoE on a page with room for all of it. */
function checkShape(shape, page, origins, directions) {
  for (const [x, y] of origins) {
    for (const direction of directions) {
      const what = `${shape.aoeType} from ${x},${y} towards ${direction}`;
      const squares = squaresOnPage(shape, { x, y }, direction, page);
      assert.deepEqual(squares, squaresOnPage(shape, { x, y }, direction, page, 60), what);
    }
  }
}

const SMALL = { width: 10, height: 10 };
const SMALL_ORIGINS = [
  [350, 350],
  [0, 0],
  [700, 0],
  [0, 700],
  [700, 700],
];

test('a 60 ft 5e cone on a 10 x 10 page covers the right squares in every direction', () => {
  checkShape({ aoeType: '5econe', radius: 60 * FEET }, SMALL, SMALL_ORIGINS, DIRECTIONS);
});

test('a diagonal 60 ft 5e cone on an 18 x 28 page covers the right squares', () => {
  const origins = [
    [630, 980],
    [70, 70],
    [1190, 70],
    [70, 1890],
    [1190, 1890],
  ];
  checkShape({ aoeType: '5econe', radius: 60 * FEET }, { width: 18, height: 28 }, origins, DIAGONALS);
});

for (const aoeType of ['cone', 'PFcone', 'circle', 'PFcircle', 'square', 'wall']) {
  test(`a ${aoeType} larger than the page covers the right squares`, () => {
    checkShape({ aoeType, radius: 80 * FEET }, SMALL, SMALL_ORIGINS, DIAGONALS);
  });
}

test('a page with half-size squares is safe too', () => {
  const page = { width: 10, height: 10, increment: 0.5 };
  for (const aoeType of ['5econe', 'cone', 'circle', 'square', 'wall']) {
    checkShape({ aoeType, radius: 60 * FEET }, page, SMALL_ORIGINS, DIAGONALS);
  }
});

test('a page whose size is not a whole number of squares keeps the squares on its grid', () => {
  for (const page of [
    { width: 18.5, height: 12.25 },
    { width: '27.93', height: '18.63' }, //Roll20 can give a page's size as text
    { width: 18.5, height: 12.25, increment: 0.5 },
  ]) {
    for (const aoeType of ['5econe', 'cone', 'PFcone', 'circle', 'PFcircle', 'square', 'wall']) {
      checkShape({ aoeType, radius: 20 * FEET }, page, [[630, 420]], DIAGONALS);
    }
  }
});

test('an AoE at the part square on a page edge covers it', () => {
  const page = { width: 10.5, height: 10.5 };
  const squares = squaresOnPage(
    { aoeType: 'circle', radius: 140 },
    { x: 700, y: 700 },
    90,
    { width: 11, height: 11 },
    10.5,
  );
  assert.ok(squares.includes('735,735'), squares.join(' '));
  checkShape({ aoeType: 'circle', radius: 80 * FEET }, page, [[350, 350]], DIAGONALS);
});

test('in a game, the squares drawn on an 18.5 x 12.5 page line up with its grid', async () => {
  const api = createSandbox({ setup: (game) => game.objects.get('page1').set({ width: 18.5, height: 12.5 }) });
  const caster = api.character('Dragon', { left: 385, top: 385 }).token;
  await api.ready();
  await api.command('!smartaoe {{ --aoeType|5econe --radius|20ft --noSave|true --damageFormula1|1 }}', [caster]);
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  await api.move(control, 665, 385);
  const { pathIDs } = api.aoeState().links[0];
  const squares = [...api.ofType('path'), ...api.ofType('pathv2')].filter(
    (path) => pathIDs.includes(path.id) && path.attrs.width === 70 && path.attrs.height === 70,
  );
  assert.ok(squares.length > 5, `squares were drawn (${squares.length})`);
  for (const { attrs } of squares) assert.deepEqual([attrs.left % 70, attrs.top % 70], [35, 35]);
});

test('an AoE that is nowhere near the page covers nothing on it', () => {
  for (const aoeType of ['5econe', 'cone', 'PFcone', 'circle', 'PFcircle', 'square', 'wall']) {
    assert.deepEqual(squaresOnPage({ aoeType, radius: 140 }, { x: 9000, y: -9000 }, 90, SMALL), [], aoeType);
  }
});

test('placing and turning a 60 ft cone on a small page works in a game', async () => {
  const api = createSandbox({ setup: (game) => game.objects.get('page1').set({ width: 10, height: 10 }) });
  const caster = api.character('Dragon', { left: 385, top: 385 }).token;
  await api.ready();
  await api.command('!smartaoe {{ --aoeType|5econe --radius|60ft --noSave|true --damageFormula1|1 }}', [caster]);
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  for (const [left, top] of [
    [385, 105],
    [665, 105],
    [665, 385],
    [665, 665],
    [385, 665],
    [105, 665],
    [105, 385],
    [105, 105],
  ]) {
    await api.move(control, left, top);
    assert.ok(api.aoeState().links[0].pathIDs.length > 20, `control token at ${left},${top}`);
  }
  assert.doesNotMatch(decode(api.allChat()), /error/i);
});
