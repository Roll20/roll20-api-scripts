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

// One word per language for token, Command Deck, handout and GM, the same in
// every Mod (mod-standardisation/shared-glossary.md). The English word is
// refused where the language has its own, and so are the words used before.
const GLOSSARY = {
  af: ['token', 'Opdragpaneel', 'uitdeelstuk', 'GM', /\bpion|spelleier/i],
  ca: ['fitxa', "Tauler d'ordres", 'document', 'DJ', /testimoni|fullet/i, 'MJ'],
  cs: ['žeton', 'Panel příkazů', 'podklad', 'PJ', /příruč|leták|vypravěč/i],
  da: ['token', 'Kommandopanel', 'handout', 'GM', /\bbrik|uddelingsark|spilleder/i, 'SL'],
  de: ['Token', 'Command Deck', 'Handout', 'SL', /Spielfigur|Spielmarke/],
  el: ['πιόνι', 'Πίνακας εντολών', 'φυλλάδιο', 'GM', /μάρκα|έγγραφο|αφηγητ/i, 'ΑΠ'],
  es: ['ficha', 'Panel de comandos', 'documento', 'DJ', /folleto|máster/i],
  fi: ['token', 'Komentopaneeli', 'moniste', 'pelinjohtaja', /pelimerk|nappul/i, 'PJ'],
  fr: ['jeton', 'Panneau de commandes', 'document', 'MJ', /\bpions?\b|livret|polycopié/i],
  he: ['אסימון', 'לוח פקודות', 'דף מידע', 'מנחה', /טוקן|דף ה?עזרה/],
  hu: ['token', 'Parancspult', 'segédanyag', 'KM', /korong|zseton|mesélő|segédlet|jegyzet/i],
  it: [
    'token',
    'Pannello comandi',
    'dispensa',
    'GM',
    /pedin|segnalin|\bdocumento|\bmaster\b/i,
    'DM',
  ],
  ja: ['トークン', 'コマンドデッキ', 'ハンドアウト', 'GM', /コマ(?!ンド)|ゲームマスター/],
  ko: ['토큰', '명령 덱', '핸드아웃', 'GM', /유인물|게임 마스터/],
  nl: ['token', 'Command Deck', 'handout', 'GM', /\bfiches?\b|\bpion|hand-out|spelleider/i, 'SL'],
  pl: ['żeton', 'Panel poleceń', 'materiał', 'MG', /notatk[aęi] pomocy|notatce pomocy/i],
  'pt-BR': ['token', 'Painel de comandos', 'folheto', 'Mestre', /livreto|\bdocumento/i, 'MJ'],
  'pt-PT': ['token', 'Painel de comandos', 'folheto', 'Mestre', /livreto|\bdocumento/i, 'MJ'],
  ru: [
    'токен',
    'Панель команд',
    'раздаточный материал',
    'мастер',
    /фишк|жетон|хэндаут|хендаут/i,
    'ГМ',
  ],
  sv: ['token', 'Kommandopanel', 'handout', 'SL', /pjäs|\bbrick/i],
  tr: ['token', 'Komut Paneli', 'belge', 'GM', /\bjeton|\bpul\b/i, 'OY'],
  uk: [
    'токен',
    'Панель команд',
    'роздатковий матеріал',
    'майстер',
    /фішк|жетон|довідник(?! команд)|хендаут/i,
    'ГМ',
  ],
  'zh-TW': ['指示物', '指令面板', '講義', 'GM', /代幣|棋子|主持人/],
};

/** An abbreviation as a word of its own, in any script. */
const abbreviation = (letters) => new RegExp(`(?<!\\p{L})${letters}(?!\\p{L})`, 'u');

test('token, Command Deck, handout and GM are the same word as in every other Mod', () => {
  assert.deepEqual(Object.keys(GLOSSARY).sort(), OTHERS.map(([code]) => code).sort());
  for (const [code, translation] of OTHERS) {
    const [token, deck, handout, gm, before, oldAbbreviation] = GLOSSARY[code];
    const refused = [
      token.toLowerCase() === 'token' ? null : /token/i,
      deck === 'Command Deck' ? null : /command deck/i,
      handout.toLowerCase() === 'handout' ? null : /handout/i,
      gm === 'GM' ? null : abbreviation('GM'),
      before,
      oldAbbreviation ? abbreviation(oldAbbreviation) : null,
    ].filter(Boolean);
    for (const [key, text] of Object.entries(flatten(translation))) {
      if (key.startsWith('languageNames.')) continue;
      // A table's first column copied from English is a typed value, such as the token scope
      if (/\.rows\.\d+\.0$/.test(key) && text === ENGLISH[key]) continue;
      // Options with their values, placeholder names such as target.token, and macro names such as
      // ConditionTrackerReportToken, stay English
      const words = prose(
        String(text)
          .replaceAll(/--[\w-]+(?: [a-z_|0-9]+)?/g, ' ')
          .replaceAll(/\b(?:target|source|subject)\.\w+/g, ' ')
      ).replaceAll(/\b[A-Z][a-z]+[A-Z]\w*/g, ' ');
      for (const word of refused) assert.doesNotMatch(words, word, `${code} ${key}: ${text}`);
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

test('roles, classifications and the generic game system are named in the language', async () => {
  const { ui } = TRANSLATIONS.fr;
  const g = await gameIn('fr');
  const missing = await say(g, '--targets gone --source Aria --condition Prone');
  assert.ok(missing.includes(ui.role.target), missing);
  assert.ok(
    (await say(g, '--source Gone --target Goblin --condition Prone')).includes(ui.role.source)
  );
  const set = await say(g, '--classify npc', [g.gob.token]);
  assert.ok(set.includes(ui.classify.types.npc) && set.includes(ui.classify.scopes.character), set);
  const shown = await say(g, '--classify show', [g.gob.token]);
  assert.ok(shown.includes(ui.classify.sources.characterOverride), shown);
  assert.ok(
    shown.includes(ui.classify.reasons.characterOverride.replace('{attr}', 'ct_mod_actor_type'))
  );
  await say(g, '--classify auto', [g.gob.token]);
  const fallback = await say(g, '--classify show', [g.gob.token]);
  assert.ok(
    fallback.includes(ui.classify.sources.fallback) &&
      fallback.includes(ui.classify.reasons.fallback)
  );
  await say(g, '--classify pc --scope token', [g.gob.token]);
  const token = await say(g, '--classify show', [g.gob.token]);
  assert.ok(token.includes(ui.classify.types.pc), token);
  assert.ok(token.includes(ui.classify.reasons.tokenOverride.replace('{name}', 'Goblin')), token);
  await say(g, '--config gameSystem generic');
  const settings = await say(g, '--config');
  assert.ok(
    settings.includes(ui.system.generic) && settings.includes(ui.system.noMarker),
    settings
  );
  assert.ok(g.handouts().some((h) => String(h.attrs.notes).includes(ui.system.generic)));
});

test('commands read left to right in Hebrew, in chat and in the Help handout', async () => {
  const g = await gameIn('he');
  const menu = await say(g, '--menu');
  assert.match(menu, /<code style="[^"]*direction:ltr[^"]*">!condition-tracker --prompt</);
  const help = g.handouts().find((h) => String(h.attrs.notes).includes('direction:rtl'));
  assert.match(help.attrs.notes, /direction:ltr;[^"]*">\u200E?!condition-tracker --saved\u200E?</);
  // Options inside sentences too, with the ";" of an entity kept
  assert.match(help.attrs.notes, /\u200E--classify pc\|npc\|ignored\u200E/);
  assert.match(help.attrs.notes, /\u200E--duration &lt;[^<\u200E]*&gt;\u200E/);
  await say(g, '--config language fr');
  assert.ok(g.handouts().every((h) => !String(h.attrs.notes).includes('\u200E')));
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
