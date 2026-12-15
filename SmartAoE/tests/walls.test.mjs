/* --blockedBy|walls: every kind of barrier Roll20 can draw, read from src/ and tried in a whole AoE. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const { wallLines, parseWallJson } = await import('../src/walls.js');

const drawing = (type, attrs) => ({ get: (key) => ({ _type: type, ...attrs })[key] });
//a line's points as text, to the nearest pixel: "80,190 120,190"
const lines = (wall, page) =>
  wallLines(wall, page).map((line) => line.map(({ x, y }) => `${Math.round(x)},${Math.round(y)}`).join(' '));

test('a rectangle is a closed ring about its centre', () => {
  const wall = drawing('pathv2', { shape: 'rec', x: 100, y: 200, points: '[[0,0],[40,20]]' });
  assert.deepEqual(lines(wall), ['80,190 120,190 120,210 80,210 80,190']);
});

test('an ellipse is closed, and every point is on it', () => {
  const wall = drawing('pathv2', { shape: 'eli', x: 100, y: 200, points: '[[0,0],[40,20]]' });
  const points = lines(wall)[0].split(' ');
  assert.equal(points[0], points.at(-1));
  wallLines(wall)[0].forEach(({ x, y }) => {
    assert.ok(Math.abs(((x - 100) / 20) ** 2 + ((y - 200) / 10) ** 2 - 1) < 1e-9);
  });
});

test('a rotated wall turns about its centre', () => {
  const wall = drawing('pathv2', { shape: 'pol', x: 100, y: 200, rotation: 90, points: '[[0,0],[40,0]]' });
  assert.deepEqual(lines(wall), ['100,180 100,220']);
});

test('a drawing that cannot be read has no lines', () => {
  assert.equal(parseWallJson('{not json'), null);
  assert.deepEqual(lines(drawing('pathv2', { points: 'oops' })), []);
  assert.deepEqual(lines(drawing('pathv2', { points: '[[1,2]]' })), []);
  assert.deepEqual(lines(drawing('path', { _path: 'oops' })), []);
  assert.deepEqual(lines(drawing('path', {})), []);
});

test('a Legacy path is scaled, and a second M starts a second line', () => {
  const wall = drawing('path', {
    _path: '[["M",0,0],["L",10,0],["M",0,10],["L",10,10]]',
    left: 100,
    top: 100,
    width: 10,
    height: 10,
    scaleX: 2,
    scaleY: 2,
  });
  assert.deepEqual(lines(wall), ['90,90 110,90', '90,110 110,110']);
});

test('Legacy curves run from the last point to their end, through their middle', () => {
  const box = { left: 50, top: 50, width: 100, height: 100 };
  const ends = (path) => {
    const points = lines(drawing('path', { _path: path, ...box }))[0].split(' ');
    return [points.length, points[0], points[4], points.at(-1)];
  };
  assert.deepEqual(ends('[["M",0,0],["Q",50,100,100,0]]'), [9, '0,0', '50,50', '100,0']);
  assert.deepEqual(ends('[["M",0,0],["C",0,100,100,100,100,0],["Z"]]'), [9, '0,0', '50,75', '100,0']);
});

test('a Legacy path may be written in map widths and heights', () => {
  const page = drawing('page', { width: 10, height: 5 });
  const wall = drawing('path', {
    _path: '[["M",0,0],["L",mapWidth,mapHeight]]',
    left: 350,
    top: 175,
    width: 700,
    height: 350,
  });
  assert.deepEqual(lines(wall, page), ['0,0 700,350']);
});

/** Casts a burst beside a barrier at x = 455; says which sides of it have squares. */
async function burst(barrier) {
  const api = createSandbox();
  const caster = api.character('Wizard', { left: 315, top: 315 }).token;
  if (barrier) api.add(...barrier);
  await api.ready();
  await api.command('!smartaoe {{ --aoeType|circle, float --radius|20ft --blockedBy|walls }}', [caster]);
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  await api.move(control, 385, 315);
  const squares = api.ofType('path').filter((p) => p.attrs.width <= 70 && p.attrs.layer !== 'walls');
  const near = squares.some((s) => s.get('left') < 455);
  const far = squares.some((s) => s.get('left') > 455);
  return `${near ? 'near' : ''} ${far ? 'far' : ''}`.trim();
}

//doors and windows are placed by x and -y, with handles relative to that point
const portal = { _pageid: 'page1', x: 455, y: -315 };
const handles = { handle0: { x: 0, y: 420 }, handle1: { x: 0, y: -420 } };

test('a closed door or window stops an AoE, and an open one does not', async () => {
  assert.equal(await burst(), 'near far');
  assert.equal(await burst(['door', { ...portal, isOpen: false, path: handles }]), 'near');
  assert.equal(await burst(['window', { ...portal, isOpen: false, path: JSON.stringify(handles) }]), 'near');
  assert.equal(await burst(['door', { ...portal, isOpen: true, path: handles }]), 'near far');
  assert.equal(await burst(['door', { ...portal, isOpen: false }]), 'near far', 'no handles, so nothing to block');
});

test('a Legacy wall stops an AoE', async () => {
  const wall = { _pageid: 'page1', layer: 'walls', left: 455, top: 315, width: 0, height: 840 };
  assert.equal(await burst(['path', { ...wall, _path: '[["M",0,0],["L",0,840]]' }]), 'near');
});
