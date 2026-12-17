// Tests of what the Mod says when a command cannot be followed, and of the
// less usual ways a game is set up.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { normalizeLocale } from '../src/i18n.js';
import en from '../src/locales/locale/en-US.js';
import fr from '../src/locales/locale/fr.js';
import { checkSetting } from '../src/state.js';
import { colourHex, escapeHtml, parseColour } from '../src/utils.js';
import { addCharacter, addToken, start } from './helpers.mjs';

const MINE = 'https://files.d20.io/images/123456/aBc-D_e9/';

/**
 * Fills the placeholders of an English text, escaped as chat shows it.
 *
 * @param {string} text English text.
 * @param {object} [vars] Values by placeholder.
 * @returns {string} What chat should hold.
 */
const shown = (text, vars = {}) =>
  escapeHtml(text.replaceAll(/\{(\w+)\}/g, (_, name) => String(vars[name])));

/**
 * Runs a command that should be refused, and checks the reason given and
 * that nothing the Mod remembers has changed.
 *
 * @param {object} api Sandbox.
 * @param {string} command Command.
 * @param {string} reason Expected text.
 * @param {object[]} [selected] Selected tokens.
 * @returns {void}
 */
function refused(api, command, reason, selected = []) {
  const before = JSON.stringify(api.bhState());
  api.chat.length = 0;
  api.command(command, selected);
  assert.ok(api.allChat().includes(reason), `${command}: expected "${reason}"`);
  assert.equal(JSON.stringify(api.bhState()), before, `${command} changed something`);
}

test('a level that cannot be added or removed says why', () => {
  const api = start();
  refused(api, '!blood level add 50 heavy', shown(en.errors.levelExists, { percent: 50 }));
  refused(api, '!blood level add 200 heavy', shown(en.errors.badLevel));
  refused(api, '!blood level add 20 gory', shown(en.errors.badLevel));
  refused(api, '!blood level remove 9', shown(en.errors.noSuchLevel, { n: 9 }));
  refused(api, '!blood level remove x', shown(en.errors.noSuchLevel, { n: 'x' }));
});

test('an image command that makes no sense says why', () => {
  const api = start();
  refused(api, '!blood image paint', shown(en.errors.unknownCommand, { command: 'image paint' }));
  refused(api, '!blood image add trail', shown(en.errors.badKind));
  refused(api, '!blood image add spatter', shown(en.errors.selectImages));
});

test('switches and rules want words they know, and tokens when they need them', () => {
  const api = start();
  const token = addToken(api);
  refused(api, '!blood page maybe', shown(en.errors.onOrOff));
  refused(api, '!blood set bleed maybe', shown(en.errors.onOrOff), [token]);
  refused(api, '!blood set shiny on', shown(en.errors.badSet), [token]);
  refused(api, '!blood set bleed off', shown(en.errors.noTokens));
});

test('clear with a word it does not know, or none, leaves the blood alone', () => {
  const api = start();
  const token = addToken(api);
  api.setHp(token, 5);
  const count = api.blood().length;
  assert.ok(count > 0);
  refused(api, '!blood clear everything', shown(en.errors.badScope));
  // The "Cancel" answer of the clear prompt.
  api.chat.length = 0;
  api.command('!blood clear none');
  assert.equal(api.chat.length, 0);
  api.advance(5000);
  assert.equal(api.blood().length, count);
});

test('with no maximum in the bar, the linked attribute gives it, by ID or by name', () => {
  for (const linkBy of ['id', 'name']) {
    const api = start();
    const hero = addCharacter(api);
    const hp = api.add('attribute', {
      name: 'hp',
      _characterid: hero.id,
      current: 20,
      max: 20,
    });
    const token = addToken(api, {
      represents: hero.id,
      bar1_link: linkBy === 'id' ? hp.id : 'hp',
      bar1_max: '',
    });
    api.setHp(token, 10);
    assert.equal(api.blood().length, 1, `linked by ${linkBy}`);
  }
});

test('a bar linked to nothing that exists has no maximum, so there is no blood', () => {
  const api = start();
  const hero = addCharacter(api);
  const named = addToken(api, { represents: hero.id, bar1_link: 'hp', bar1_max: '' });
  const loose = addToken(api, { bar1_link: 'hp', bar1_max: '' });
  api.setHp(named, 1);
  api.setHp(loose, 1);
  assert.equal(api.blood().length, 0);
});

test("a Mod's change is found on the page a player was sent to alone, but not on an empty page", () => {
  const changeOnPage2 = (playerspecificpages) => {
    const api = start();
    api.campaign.attrs.playerspecificpages = playerspecificpages;
    const token = addToken(api, { _pageid: 'page2' });
    api.command('!alter --target|x');
    api.quietSet(token, { bar1_value: 5 });
    api.advance(5000);
    return api.blood('page2').length;
  };
  assert.ok(changeOnPage2({ p1: 'page2' }) > 0);
  assert.equal(changeOnPage2(false), 0);
});

test('the images card shows what was replaced, and a Remove button for each extra image', () => {
  const api = start();
  api.command('!blood image list');
  assert.ok(!api.lastChat().includes('!blood image set spatter1 default'));
  assert.ok(!api.lastChat().includes('!blood image remove'));
  api.command(`!blood image set spatter1 ${MINE}thumb.png`);
  api.command(`!blood image add pool ${MINE}max.png`);
  api.command('!blood image list');
  const card = api.lastChat();
  assert.ok(card.includes('!blood image set spatter1 default'));
  assert.ok(!card.includes('!blood image set spatter2 default'));
  assert.ok(card.includes('!blood image remove pool 1'));
  assert.ok(!card.includes('!blood image remove spatter'));
});

test('the status card names the pages switched off', () => {
  const api = start();
  const line = shown(en.status.pagesOff, { pages: 'Town' });
  api.command('!blood status');
  assert.ok(!api.lastChat().includes(line));
  api.command('!blood page off');
  api.command('!blood status');
  assert.ok(api.lastChat().includes(line));
});

test('a language is found by code, by alias and in any case, and nothing else is', () => {
  assert.equal(normalizeLocale('fr'), 'fr');
  assert.equal(normalizeLocale(' PT-br '), 'pt-BR');
  assert.equal(normalizeLocale('en'), 'en-US');
  assert.equal(normalizeLocale('ZH'), 'zh-TW');
  assert.equal(normalizeLocale('klingon'), '');
  assert.equal(normalizeLocale(undefined), '');
});

// Names every JavaScript object has, which must not be taken for languages or colours.
const BUILT_IN_NAMES = ['constructor', '__proto__', 'toString', 'hasOwnProperty'];

test('a language the Mod does not have is refused, keeping the one in use', () => {
  const api = start();
  api.command('!blood config language fr');
  const help = api.ofType('handout').find((h) => h.get('name').endsWith('Help'));
  const notes = help.get('notes');
  for (const typed of ['klingon', 'x-fr', ...BUILT_IN_NAMES]) {
    refused(
      api,
      `!blood config language ${typed}`,
      shown(fr.errors.settingRejected, { setting: 'language', value: typed })
    );
  }
  assert.equal(api.bhState().settings.language, 'fr');
  assert.equal(help.get('notes'), notes, 'the handouts stay in French');
  // Codes, aliases and any case still work.
  api.command('!blood config language EN');
  assert.equal(api.bhState().settings.language, 'en-US');
});

test('a One-Click language the Mod does not have keeps the one in use', () => {
  const first = start();
  first.command('!blood config language fr');
  for (const language of ['klingon', 'constructor']) {
    const state = JSON.parse(JSON.stringify(first.sandbox.state));
    const again = start({ state, globalconfig: { bloodandhonor: { language } } });
    assert.equal(again.bhState().settings.language, 'fr', language);
  }
});

test('a saved language the Mod does not have goes back to English', () => {
  for (const language of ['klingon', ...BUILT_IN_NAMES]) {
    const api = start({
      state: { BloodAndHonor: { schemaVersion: 1, settings: { language, colour: 'green' } } },
    });
    assert.equal(api.bhState().settings.language, 'en-US', language);
    assert.equal(api.bhState().settings.colour, 'green', 'the other settings are kept');
  }
});

test('built-in JavaScript names are not languages', () => {
  for (const name of BUILT_IN_NAMES) {
    assert.equal(normalizeLocale(name), '', name);
  }
});

test('built-in JavaScript names are not colours or settings', () => {
  for (const name of BUILT_IN_NAMES) {
    assert.equal(parseColour(name), null, name);
    assert.equal(colourHex(name), name);
    assert.deepEqual(checkSetting(name, 'on'), { ok: false }, name);
  }
  assert.equal(parseColour('Green'), 'green');
});

test('a colour the Mod does not know is refused, keeping the one in use', () => {
  const api = start();
  const token = addToken(api);
  api.command('!blood config colour green');
  for (const typed of ['plaid', ...BUILT_IN_NAMES]) {
    refused(
      api,
      `!blood config colour ${typed}`,
      shown(en.errors.settingRejected, { setting: 'colour', value: typed })
    );
    refused(api, `!blood set colour ${typed}`, shown(en.errors.badColour, { colour: typed }), [
      token,
    ]);
  }
  assert.equal(api.bhState().settings.colour, 'green');
});

test('a built-in JavaScript name is not a setting, an amount, an image or a command', () => {
  const api = start();
  const token = addToken(api);
  for (const typed of BUILT_IN_NAMES) {
    refused(api, `!blood config ${typed} on`, shown(en.errors.unknownSetting, { setting: typed }));
    refused(api, `!blood spatter ${typed}`, shown(en.errors.badAmountName, { name: typed }), [
      token,
    ]);
    refused(api, `!blood amount ${typed} size 5`, shown(en.errors.badAmountName, { name: typed }));
    refused(api, `!blood level add 5 ${typed}`, shown(en.errors.badLevel));
    refused(api, `!blood image set ${typed} off`, shown(en.errors.badSlot, { slot: typed }));
    refused(
      api,
      `!blood ${typed}`,
      shown(en.errors.unknownCommand, { command: typed.toLowerCase() })
    );
  }
});

test('a built-in JavaScript name in the GM notes or saved settings is not a colour', () => {
  const state = { BloodAndHonor: { schemaVersion: 1, settings: { colour: 'constructor' } } };
  const api = start({ state });
  assert.equal(api.bhState().settings.colour, 'red');
  const token = addToken(api, { gmnotes: 'bloodcolor_constructor' });
  api.setHp(token, 5);
  assert.ok(api.blood().length > 0);
});
