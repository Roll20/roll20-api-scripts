/* Unit tests for small SmartAoE functions, imported straight from src/. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

globalThis._ = createRequire(import.meta.url)('underscore');
globalThis.log = () => {};

const { decodeInlineExpression, removeNonmagicalDamage } = await import('../src/parsing.js');
const { offsetToPixels } = await import('../src/create.js');

test('removeNonmagicalDamage drops only the nonmagical physical types', () => {
  assert.equal(removeNonmagicalDamage('fire; bludgeoning, piercing, and slashing from nonmagical attacks'), 'fire; ');
  assert.equal(removeNonmagicalDamage('nonmagical bludgeoning or piercing'), '');
  assert.equal(removeNonmagicalDamage('cold, slashing'), 'cold, slashing');
});

test('decodeInlineExpression decodes entities, and leaves impossible code points alone', () => {
  assert.equal(decodeInlineExpression('8d6&#91;fire&#93; &lt;&#x3c;'), '8d6[fire] <<');
  assert.equal(decodeInlineExpression('&#x1F525;'), '🔥');
  assert.equal(decodeInlineExpression('&#x110000;'), '&#x110000;');
  assert.equal(decodeInlineExpression(undefined), '');
});

test('offsetToPixels measures from the edge of a large token, in the offset’s own direction', () => {
  // one square = 70 px; a 140 px token adds half its size in the offset's direction
  assert.equal(offsetToPixels(2, 140, 1), 210);
  assert.equal(offsetToPixels(-2, 140, 1), -210);
  assert.equal(offsetToPixels(0, 140, 1), 0);
  assert.equal(offsetToPixels(-2, 70, 1), -140);
});
