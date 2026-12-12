// The 23 translations: whole, and usable in the sentences and buttons the Mod
// builds from them. Whether the words are right is for people to judge.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRANSLATIONS } from '../src/locales/index.js';
import { game, say } from './game.mjs';

/** Every string of a translation, by its dotted key. */
function flatten(value, path = '', out = {}) {
  for (const [key, inner] of Object.entries(value)) {
    const here = path ? `${path}.${key}` : key;
    if (inner && typeof inner === 'object') flatten(inner, here, out);
    else out[here] = inner;
  }
  return out;
}

const ENGLISH = flatten(TRANSLATIONS['en-US']);
const OTHERS = Object.entries(TRANSLATIONS).filter(([code]) => code !== 'en-US');

/** What a translation must keep: {placeholders}, --options and commands. */
function fixedParts(text) {
  return (text.match(/\{\w+\}|--[a-z]+(?:-[a-z]+)*|!condition-tracker/g) || []).sort().join(' ');
}

/** Sets the game's language and, if given, its game system. */
async function gameIn(language, system) {
  const g = await game();
  if (system) await say(g, `--config gameSystem ${system}`);
  await say(g, `--config language ${language}`);
  return g;
}

/** Public chat a command causes, without its HTML. */
async function announced(g, command) {
  const before = g.chat.length;
  await say(g, command);
  return g.chat
    .slice(before)
    .filter((c) => !c.text.startsWith('/w '))
    .map((c) => c.text.replaceAll(/<[^>]*>/g, ''))
    .join('\n');
}

test('every language has every text, with its placeholders and commands', () => {
  for (const [code, translation] of OTHERS) {
    const texts = flatten(translation);
    for (const [key, english] of Object.entries(ENGLISH)) {
      // Only English needs a verb in two parts ("knocks … prone") in these places
      if (texts[key] === undefined && /^conditions\.\w+\.suffix$/.test(key)) continue;
      assert.equal(typeof texts[key], typeof english, `${code} ${key}`);
      if (typeof english === 'string') {
        assert.equal(fixedParts(texts[key]), fixedParts(english), `${code} ${key}`);
      }
    }
  }
});

// Words only an English sentence has. Code, commands, function calls and
// &lt;names&gt; are left out, as they stay English in every language.
const ENGLISH_WORDS = /\b(?:the|and|with|your|this|from|will|when|have|could|should)\b/i;

/** A text without what stays English: HTML, code, commands, placeholders. */
function prose(text) {
  return String(text)
    .replaceAll(/<code[^>]*>.*?<\/code>|<[^>]*>|&lt;.*?&gt;|\{[^}]*\}|\w+\([^)]*\)/g, ' ')
    .replaceAll(/!condition-tracker[^,.;)]*|--[\w-]+(?: [a-z_|0-9-]+)?/g, ' ');
}

test('no sentence is left in English', () => {
  for (const [code, translation] of OTHERS) {
    for (const [key, text] of Object.entries(flatten(translation))) {
      if (key.startsWith('languageNames.')) continue;
      assert.doesNotMatch(prose(text), ENGLISH_WORDS, `${code} ${key}: ${text}`);
    }
  }
});

test('translations have no stray spaces or Hebrew vowel points', () => {
  for (const [code, translation] of OTHERS) {
    for (const [key, text] of Object.entries(flatten(translation))) {
      assert.doesNotMatch(String(text), /^\s|\s$| {2}/, `${code} ${key}`);
      assert.doesNotMatch(String(text), /[ְ-ּׁׂ]/, `${code} ${key}`);
      // These values bring their own space
      if (key.startsWith('templates.')) {
        assert.doesNotMatch(text, /\s\{(?:by|reason|subject)\}/, `${code} ${key}`);
      }
    }
  }
});

test('a condition without a verb in the language is announced by its name', async () => {
  for (const [code, { condNames }] of OTHERS) {
    const g = await gameIn(code, 'dnd4e');
    const said = await announced(g, '--source Aria --target Goblin --condition Dazed');
    assert.ok(said.includes(condNames.Dazed), `${code}: ${said}`);
    assert.doesNotMatch(said, /dazes/);
    const row = g.turnorder().find((r) => r._ct).custom;
    assert.ok(row.includes(condNames.Dazed), `${code}: ${row}`);
    const ended = await announced(g, `--remove ${g.ctState().active[0].id}`);
    assert.ok(ended.includes(condNames.Dazed), `${code}: ${ended}`);
  }
});

test('in English it keeps its verb', async () => {
  const g = await gameIn('en-US', 'dnd4e');
  assert.match(await announced(g, '--source Aria --target Goblin --condition Dazed'), /dazes/);
});

test('condition names are translated wherever they are shown, and stay English in commands', async () => {
  const { condNames } = TRANSLATIONS.fr;
  const g = await gameIn('fr', 'dnd4e');
  const picker = await say(g, '--saved add', [g.gob.token]);
  for (const card of [await say(g, '--prompt'), picker]) {
    assert.ok(card.includes(`>${condNames.Dying}<`));
    assert.ok(card.includes(`>${condNames.Power}<`), 'a D&D 4e spell is a power');
    assert.match(card, /--condition Dying/);
    assert.match(card, /--condition Spell/);
  }
  g.campaign.attrs.token_markers = JSON.stringify([
    { name: 'skull', tag: 'skull', url: 'https://example.com/skull.png' },
  ]);
  assert.ok((await say(g, '--config marker-pick Dying')).includes(condNames.Dying));
  assert.ok((await say(g, '--config marker-clear Dying')).includes(condNames.Dying));
  await say(g, '--saved add --condition Dying --visibility gm', [g.gob.token]);
  assert.equal(g.ctState().savedEffects[g.gob.token.id][0].condition, 'Dying');
  assert.ok((await say(g, '--saved', [g.gob.token])).includes(condNames.Dying));
  assert.ok((await say(g, '--report-token', [g.gob.token])).includes(condNames.Dying));
});

test('help given before its name was retranslated is refreshed, not given twice', async () => {
  for (const [code, old] of Object.entries({
    fi: 'Auttaa',
    uk: 'Довідка',
    he: 'עֶזרָה',
    ja: 'ヘルプ',
    ko: '돕다',
    'zh-TW': '幫助',
  })) {
    const g = await gameIn(code);
    const { reason } = TRANSLATIONS[code].ui.preset.help;
    assert.notEqual(reason, old, code);
    const apply =
      '--source Aria --target Goblin --condition Advantage --attacker any --once --reason';
    await say(g, `${apply} ${old}`);
    await say(g, `${apply} ${reason}`);
    assert.equal(
      g
        .ctState()
        .active.map((c) => c.reason)
        .join(),
      reason,
      code
    );
    await say(g, `${apply} Dodge`);
    assert.equal(g.ctState().active.length, 2, 'another reason is another effect');
  }
});

test('a condition applied in one language can be ended and refreshed in another', async () => {
  const g = await gameIn('de');
  const apply = '--source Aria --target Goblin --condition Stunned';
  await say(g, apply);
  await say(g, '--config language fr');
  await say(g, apply);
  assert.equal(g.ctState().active.length, 1);
  await say(g, `--remove ${g.ctState().active[0].id}`);
  assert.equal(g.ctState().active.length, 0);
});
