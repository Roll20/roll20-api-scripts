// Tests of the buttons in chat cards and handouts.

import assert from 'node:assert/strict';
import { test } from 'node:test';

// The buttons read the GM's language from Roll20's state.
globalThis.state ??= {};
const { buildButtonGrid, buildButtonRows, buttonLines, button } = await import('../src/buttons.js');

test('a long word shrinks a little to stay whole in a narrow button, other labels do not', () => {
  const html = (label) => buildButtonRows([{ label: 'x', buttons: [button(label, '!x')] }]);
  assert.match(html('Settings'), /font-size:0\.9em/);
  const german = /font-size:(0\.\d+)em;line-height/.exec(html('Einstellungsübersicht'));
  assert.ok(german && Number(german[1]) < 0.9 && Number(german[1]) >= 0.67, german?.[1]);
  assert.match(html('設定を変更する長いラベル'), /font-size:0\.9em/, 'CJK wraps between letters');
  assert.equal(buttonLines([button('Einstellungsübersicht', '!x')], 120), 1, 'and takes one line');
  assert.equal(
    buttonLines([button('Einstellungsübersichtsseitenleiste', '!x')], 120),
    2,
    'one too long still wraps'
  );
});

test('the German menu words fit whole in a row of three', () => {
  const grid = buildButtonGrid(
    ['Einstellungen', 'Seitenoptionen', 'Status'].map((l) => button(l, '!x')),
    3
  );
  const sizes = [...grid.matchAll(/font-size:([\d.]+)em/g)].map((m) => Number(m[1]));
  assert.equal(sizes.length, 3);
  assert.ok(sizes[0] < 0.9 && sizes[1] < 0.9, sizes.join(' '));
  assert.equal(sizes[2], 0.9);
});
