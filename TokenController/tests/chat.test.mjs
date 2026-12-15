import assert from 'node:assert/strict';
import { test } from 'node:test';
import { button, buttonLines, labelScale } from '../src/chat.js';
import { createSandbox } from './roll20-stub.mjs';

// Ten full-width characters are 125 px wide; ten ordinary letters about 72 px.
// In a 100 px button (88 px of text room) the first need two lines, the second one.
test('the line guess counts every CJK and full-width range as wide', () => {
  for (const cp of [0x2e80, 0x9fff, 0xac00, 0xd7af, 0xf900, 0xfaff, 0xff00, 0xffef]) {
    const label = String.fromCodePoint(cp).repeat(10);
    assert.equal(buttonLines([button(label, '!x')], 100), 2, `U+${cp.toString(16)}`);
  }
  // Just outside the ranges: an ordinary-width character
  for (const cp of [0xd7b0, 0xf8ff, 0xfb00]) {
    const label = String.fromCodePoint(cp).repeat(10);
    assert.equal(buttonLines([button(label, '!x')], 100), 1, `U+${cp.toString(16)}`);
  }
});

// A menu button has about 71 px for its label (a third of 250 px, less its padding).
test('a label shrinks to keep its longest word whole, and no further', () => {
  assert.equal(labelScale('Settings', 71), 1);
  assert.ok(labelScale('Einstellungen', 71) < 1);
  assert.equal(labelScale('Visszapattanási terület', 200), 1);
  // Chinese, Japanese and Korean wrap between letters, so never shrink
  assert.equal(labelScale('ステップコードステップコード', 71), 1);
  assert.equal(labelScale('Kraftfahrzeughaftpflichtversicherung', 71), 0.75);
});

test('the German menu draws Einstellungen smaller rather than breaking it', () => {
  const api = createSandbox();
  api.ready();
  api.command('!tokencontroller set language de');
  api.command('!tokencontroller');
  const menu = api.lastChat();
  const [, size] = /font-size:([\d.]+)em[^>]*>Einstellungen</.exec(menu);
  assert.ok(Number(size) < 0.9, size);
  assert.match(menu, /font-size:0\.90em[^>]*>Status</);
});
