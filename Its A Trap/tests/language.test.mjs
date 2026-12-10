// Choosing a language: the codes, aliases and old settings that are accepted,
// and the ones that are refused.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { start } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const language = (api) => api.iatState().settings.language;

// Names every JavaScript object inherits, which a lookup table must not match.
const BUILT_IN_NAMES = ['constructor', '__proto__', 'toString', 'hasOwnProperty'];

test('a language is found by its code or alias, whatever the case', () => {
  const api = start();
  for (const [typed, code] of [
    ['fr', 'fr'],
    ['zh', 'zh-TW'],
    ['PT-br', 'pt-BR'],
    ['EN', 'en-US'],
  ]) {
    api.command(`!itsatrap lang ${typed}`);
    assert.equal(language(api), code, typed);
  }
});

for (const typed of ['klingon', ...BUILT_IN_NAMES]) {
  test(`the language "${typed}" is refused, keeping the one in use`, () => {
    const api = start();
    api.command('!itsatrap lang en-US');
    for (const command of ['!itsatrap lang', '!itsatrap set-setting language']) {
      api.clearChat();
      api.command(`${command} ${typed}`);
      assert.equal(language(api), 'en-US', command);
      assert.match(api.allChat(), new RegExp(typed), command);
      assert.match(api.allChat(), /is not a valid value/, command);
    }
    api.command('!itsatrap lang fr');
    api.command(`!itsatrap lang ${typed}`);
    assert.equal(language(api), 'fr');
  });
}

test('!itsatrap lang with no language keeps the one in use', () => {
  const api = start();
  api.command('!itsatrap lang fr');
  api.command('!itsatrap lang');
  assert.equal(language(api), 'fr');
});

test('a One-Click language that does not exist keeps the one in use', () => {
  const first = start();
  first.command('!itsatrap lang fr');
  for (const typed of ['klingon', 'constructor']) {
    const again = createSandbox({
      state: first.sandbox.state,
      globalconfig: { itsatrap: { language: typed } },
    });
    again.ready();
    assert.equal(language(again), 'fr', typed);
  }
});

test('a saved language that does not exist goes back to English', () => {
  const api = start({
    state: { ItsATrap: { schemaVersion: 1, settings: { language: 'klingon' } } },
  });
  assert.equal(language(api), 'en-US');
});
