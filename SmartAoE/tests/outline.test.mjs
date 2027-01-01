/* The outline of an AoE's true shape: Roll20 draws a path centred on the box round its points, so left and top must be
   that box's centre, and Jumpgate joins the parts of a path with visible lines, so it must be one closed shape. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import underscore from 'underscore';

globalThis._ = underscore; //Roll20 has it built in
const { build5eConeOutline, buildRoundConeOutline, buildCirclePath, buildSquarePath } = await import('../src/paths.js');

const ORIGIN = { x: 595, y: 770 };
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 0.01, `${what}: ${a} is not ${b}`);

/** The outline's points where Roll20 draws them on the page. */
function drawn(outline) {
  const path = JSON.parse(outline.pathstring);
  const xs = path.map(([, x]) => x);
  const ys = path.map(([, , y]) => y);
  near(Math.max(...xs) - Math.min(...xs), outline.width, 'width');
  near(Math.max(...ys) - Math.min(...ys), outline.height, 'height');
  assert.equal(path.filter(([op]) => op === 'M').length, 1, 'one shape');
  assert.deepEqual(path[0].slice(1), path.at(-1).slice(1), 'closed');
  const midX = (Math.max(...xs) + Math.min(...xs)) / 2;
  const midY = (Math.max(...ys) + Math.min(...ys)) / 2;
  return path.map(([, x, y]) => [outline.left - midX + x, outline.top - midY + y]);
}

test('a 5e cone starts at its origin and is as wide at the end as it is long, in every direction', () => {
  for (let direction = 0; direction < 360; direction += 15) {
    const [apex, a, b, end] = drawn(build5eConeOutline(ORIGIN, 840, direction));
    for (const point of [apex, end]) {
      near(point[0], ORIGIN.x, `x at ${direction}`);
      near(point[1], ORIGIN.y, `y at ${direction}`);
    }
    near(Math.hypot(a[0] - b[0], a[1] - b[1]), 840, `far end at ${direction}`);
    const middle = [(a[0] + b[0]) / 2 - ORIGIN.x, (a[1] + b[1]) / 2 - ORIGIN.y];
    near(middle[0], 840 * Math.sin((direction * Math.PI) / 180), `direction x at ${direction}`);
    near(middle[1], -840 * Math.cos((direction * Math.PI) / 180), `direction y at ${direction}`);
  }
});

test('a round cone starts at its origin and every other point is its length away', () => {
  for (const width of [30, 90, 180, 270]) {
    for (let direction = 0; direction < 360; direction += 45) {
      const points = drawn(buildRoundConeOutline(ORIGIN, 210, width, direction));
      near(points[0][0], ORIGIN.x, 'x');
      near(points[0][1], ORIGIN.y, 'y');
      points
        .slice(1, -1)
        .forEach(([x, y]) => near(Math.hypot(x - ORIGIN.x, y - ORIGIN.y), 210, `${width} ${direction}`));
    }
  }
});

test('a circle and a square are one closed shape filling their box', () => {
  for (const pathstring of [buildCirclePath(280), buildSquarePath(280)]) {
    drawn({ pathstring, width: 560, height: 560, left: 0, top: 0 });
  }
});
