/* The rewritten Bresenham walk (getLineLocations) against the 1.0.3 version, on random end points. */
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { getLineLocations } = await import('../src/geometry.js');

const convertLocationsArrUnits2Pixels = function (obj, pageGridIncrement) {
  return {
    xVals: obj.xVals.map((v) => v * 70 * pageGridIncrement),
    yVals: obj.yVals.map((v) => v * 70 * pageGridIncrement),
  };
};

// 1.0.3's getLineLocations, unchanged apart from the export
const legacyLineLocations = function (x1, y1, x2, y2, pageGridIncrement) {
  let lineCoords = {
    xVals: [],
    yVals: [],
  };
  // Iterators, counters required by algorithm
  let x, y, dx, dy, dx1, dy1, px, py, xe, ye, i;
  // Calculate line deltas
  dx = x2 - x1;
  dy = y2 - y1;
  // Create a positive copy of deltas (makes iterating easier)
  dx1 = Math.abs(dx);
  dy1 = Math.abs(dy);
  // Calculate error intervals for both axis
  px = 2 * dy1 - dx1;
  py = 2 * dx1 - dy1;
  // The line is X-axis dominant
  if (dy1 <= dx1) {
    // Line is drawn left to right
    if (dx >= 0) {
      x = x1;
      y = y1;
      xe = x2;
    } else {
      // Line is drawn right to left (swap ends)
      x = x2;
      y = y2;
      xe = x1;
    }
    //pixel(x, y); // Draw first pixel
    lineCoords.xVals.push(x);
    lineCoords.yVals.push(y);
    // Rasterize the line
    for (i = 0; x < xe; i++) {
      x = x + 1;
      // Deal with octants...
      if (px < 0) {
        px = px + 2 * dy1;
      } else {
        if ((dx < 0 && dy < 0) || (dx > 0 && dy > 0)) {
          y = y + 1;
        } else {
          y = y - 1;
        }
        px = px + 2 * (dy1 - dx1);
      }
      // Draw pixel from line span at
      // currently rasterized position
      lineCoords.xVals.push(x);
      lineCoords.yVals.push(y);
    }
  } else {
    // The line is Y-axis dominant
    // Line is drawn bottom to top
    if (dy >= 0) {
      x = x1;
      y = y1;
      ye = y2;
    } else {
      // Line is drawn top to bottom
      x = x2;
      y = y2;
      ye = y1;
    }
    //pixel(x, y); // Draw first pixel
    lineCoords.xVals.push(x);
    lineCoords.yVals.push(y);

    // Rasterize the line
    for (i = 0; y < ye; i++) {
      y = y + 1;
      // Deal with octants...
      if (py <= 0) {
        py = py + 2 * dx1;
      } else {
        if ((dx < 0 && dy < 0) || (dx > 0 && dy > 0)) {
          x = x + 1;
        } else {
          x = x - 1;
        }
        py = py + 2 * (dx1 - dy1);
      }
      // Draw pixel from line span at
      // currently rasterized position
      lineCoords.xVals.push(x);
      lineCoords.yVals.push(y);
    }
  }

  lineCoords = convertLocationsArrUnits2Pixels(lineCoords, pageGridIncrement);

  return lineCoords;
};

test('getLineLocations matches the 1.0.3 walk in every direction', () => {
  let seed = 7;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const cell = () => Math.floor(rand() * 40) + 0.5;
  for (let n = 0; n < 5000; n++) {
    const args = [cell(), cell(), cell(), cell(), [1, 0.5, 2][n % 3]];
    assert.deepEqual(getLineLocations(...args), legacyLineLocations(...args), args.join(','));
  }
});
