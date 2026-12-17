// Unit tests for the aligned button layouts and locale codes.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildButtonGrid, buildButtonRows, button, buttonLines } from '../src/buttons.js';
import { normalizeLocale } from '../src/i18n.js';

test('a label takes more lines in a narrow button, and wide scripts take more than Latin', () => {
  const lines = (label, width) => buttonLines([button(label, '!x')], width);
  assert.equal(lines('Status', 120), 1);
  assert.equal(lines('Auto Roll Save is On', 60) > 1, true);
  assert.equal(lines('集中状態の一覧', 60) > lines('abcdefg', 60), true);
  assert.equal(lines('constitution_save_mod', 120), 1, 'a long word shrinks to stay whole');
  assert.equal(lines('constitution_saving_throw_modifier', 120), 2, 'one too long still wraps');
  assert.equal(buttonLines([null, undefined], 120), 1);
});

test('a button layout with nothing in it draws nothing', () => {
  assert.equal(buildButtonGrid([null, undefined]), '');
  assert.equal(buildButtonRows([]), '');
});

test('a grid pads a short row with blank cells, but a lone last button spans it', () => {
  const b = button('Go', '!go');
  const cells = (html) => html.match(/<td[^>]*>/g).length;
  assert.match(buildButtonGrid([b, b, b]), /colspan="2"/);
  const padded = buildButtonGrid([b, b], 3);
  assert.doesNotMatch(padded, /colspan/);
  assert.equal(cells(padded), 5, 'two buttons (a cell in a cell) and one blank');
});

test('a button escapes its label and command', () => {
  const html = buildButtonGrid([button('<b>"x"</b>', '!go "a"')]);
  assert.doesNotMatch(html, /<b>/);
  assert.match(html, /href="!go &quot;a&quot;"/);
});

test('locale codes are matched whatever their case, and unknown ones refused', () => {
  assert.equal(normalizeLocale(' de '), 'de');
  assert.equal(normalizeLocale('ZH-tw'), 'zh-TW');
  assert.equal(normalizeLocale('en'), 'en-US');
  assert.equal(normalizeLocale('EN'), 'en-US');
  assert.equal(normalizeLocale('klingon'), '');
  assert.equal(normalizeLocale(undefined), '');
});

test('a long word shrinks a little to stay whole in a narrow button, other labels do not', () => {
  const html = (label) => buildButtonRows([{ label: 'x', buttons: [button(label, '!x')] }]);
  assert.match(html('Settings'), /font-size:0\.9em/);
  const german = /font-size:(0\.\d+)em;line-height/.exec(html('Einstellungsübersicht'));
  assert.ok(german && Number(german[1]) < 0.9 && Number(german[1]) >= 0.67, german?.[1]);
  assert.match(html('設定を変更する長いラベル'), /font-size:0\.9em/, 'CJK wraps between letters');
});
