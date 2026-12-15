// Long words in narrow buttons are drawn smaller rather than broken.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { labelScale } from '../src/chat.js';
import { createSandbox } from './roll20-stub.mjs';

// A Command Deck or two-column chat button has about 70-110 px for its label.
test('a label shrinks to keep its longest word whole, and no further', () => {
  assert.equal(labelScale('Settings', 71), 1);
  assert.ok(labelScale('Einstellungen', 71) < 1);
  assert.equal(labelScale('Neue Effekte hier', 200), 1);
  // Chinese, Japanese and Korean wrap between letters, so never shrink
  assert.equal(labelScale('エフェクトエフェクトエフェクト', 71), 1);
  assert.equal(labelScale('Kraftfahrzeughaftpflichtversicherung', 71), 0.75);
});

test('a German settings card draws long words smaller, short ones at full size', () => {
  const api = createSandbox();
  api.ready();
  api.command('!pagefx set language de');
  api.command('!pagefx settings');
  const card = api.lastChat();
  const sizes = [...card.matchAll(/font-size:([\d.]+)em;line-height[^>]*>([^<]+)</g)];
  assert.ok(sizes.length > 0, card);
  for (const [, size, label] of sizes) {
    const longest = Math.max(...label.split(/\s+/).map((w) => w.length));
    if (longest <= 6) {
      assert.equal(size, '0.90', label);
    }
  }
});
