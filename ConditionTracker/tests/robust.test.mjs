// Languages, odd One-Click options, damaged saved data and other edge cases.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { game, nextTurn, say } from './game.mjs';
import { decode } from './roll20-stub.mjs';

const HELP = 'Condition Tracker — Help & Reference';
const macros = (g, start) =>
  [...g.objects.values()]
    .filter((o) => o.attrs._type === 'macro' && o.attrs.name.startsWith(start))
    .map((o) => o.attrs.name);

test('a language the Mod does not have is refused, and the language stays', async () => {
  const g = await game();
  await say(g, '--config language fr');
  for (const bad of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'klingon']) {
    const said = await say(g, `--config language ${bad}`);
    assert.match(said, /Français/, 'lists the languages there are');
    assert.doesNotMatch(said, /native code/, bad);
    assert.equal(g.ctState().config.language, 'fr', bad);
  }
  await say(g, '--config language en');
  assert.equal(g.ctState().config.language, 'en-US', 'a short name still works');
});

test('a One-Click language the Mod does not have leaves the language alone', async () => {
  for (const language of ['constructor', 'klingon', '']) {
    const g = await game({ useroptions: { language } });
    assert.equal(g.ctState().config.language, 'en-US', language);
  }
});

test('an unknown second language announces a condition once, in the first', async () => {
  for (const lang of ['constructor', 'klingon']) {
    const g = await game();
    const before = g.chat.length;
    await say(g, `--source Aria --target Goblin --condition Prone --lang ${lang}`);
    const open = g.chat.slice(before).filter((c) => !c.text.startsWith('/w '));
    assert.equal(open.length, 1, lang);
  }
});
