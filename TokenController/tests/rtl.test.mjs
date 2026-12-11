// Hebrew, the one language read from right to left: which way every chat box
// and handout runs, and what stays left to right inside them.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

/**
 * Starts a game in a language and runs a spread of commands.
 *
 * @param {string} language Locale code.
 * @returns {{api: object, boxes: string[], handouts: string[]}} The game, and the HTML it showed.
 */
function play(language) {
  const api = createSandbox();
  api.ready();
  const guard = api.token({ name: 'Guard' });
  const say = (text, selected) => api.command(`!tokencontroller ${text}`, selected);
  say(`set language ${language}`);
  // What was shown before this was in English
  const from = api.chat.length;
  for (const text of [
    'add Box R1D1L1U1',
    '',
    'help',
    'status',
    'set',
    'list',
    'list tokens',
    'add Bad U2X9',
    'route Box max x',
    'show Box',
    'show None',
    'remove Box',
    'export',
    'lock --ids nope',
    `lock --ids nope,${guard.id}`,
    'unlock --ids ' + guard.id,
    'nonsense',
  ]) {
    say(text);
  }
  say('start Box', [guard]);
  say('record Rec', [guard]);
  const notes = api.sandbox.findObjs({ _type: 'handout' }).map((h) => h.get('notes'));
  return { api, boxes: api.chat.slice(from).map((c) => c.text), handouts: notes };
}

const hebrew = play('he');
const shown = [...hebrew.boxes, ...hebrew.handouts];
const find = (text) => shown.find((html) => html.includes(text));

test('every Hebrew chat card, warning and error reads from right to left', () => {
  assert.ok(hebrew.boxes.length >= 18);
  for (const html of shown) {
    const [, style] = /<div style="([^"]*)"/.exec(html);
    assert.ok(style.endsWith('direction:rtl;text-align:right;'), html.slice(0, 300));
  }
});

test('values and buttons sit opposite their labels', () => {
  const menu = find('⋯');
  assert.match(menu, /padding:0 0 0 4px/);
  const status = find('70.0 px');
  assert.match(status, /<td style="text-align:left;width:50%">/);
  for (const html of hebrew.boxes) {
    assert.doesNotMatch(html, /text-align:right;width:50%|padding:0 4px 0 0/);
  }
});

test('commands, options, step codes and sizes stay left to right in one piece', () => {
  const ltr = (code) => `<span style="${LTR}">${code}</span>`;
  for (const code of [
    '!tokencontroller stop [&lt;route&gt;|all]',
    '!tokencontroller start | stop | reset | lock | unlock | remove --ids &lt;id;id;…&gt;',
    '!tokencontroller combat on|off',
    '!tokencontroller list',
    '!tc stop --ids ID1;ID2',
    '--ids',
    '#id',
    'R1D1L1U1',
    '70.0 px',
  ]) {
    assert.ok(find(ltr(code)), code);
  }
  assert.ok(find(`direction:ltr;text-align:left;unicode-bidi:embed">[{&quot;name&quot;`));
});

test('links keep the commands they run', () => {
  for (const html of shown) {
    assert.doesNotMatch(html, /="[^"]*<span/);
  }
  assert.ok(find('href="!tokencontroller stop all"'));
});

test('the recording arrows keep left on the left', () => {
  const card = find('>UL<');
  const before = card.slice(0, card.indexOf('>UL<'));
  // Only the arrows' own table is the other way round, not the buttons' inner ones
  assert.equal(before.match(/<table style="[^"]*;direction:ltr"/g)?.length, 1);
});

test('the Hebrew handouts line up headings, and show names in other languages whole', () => {
  const help = hebrew.handouts.find((html) => html.includes('set language en-US'));
  assert.doesNotMatch(help, /<th style="[^"]*text-align:left/);
  assert.ok(help.includes(`<span style="${LTR}">English`));
});

test('the Hebrew text only tells you to type commands that work', () => {
  const told = shown.flatMap((html) => [...html.matchAll(/>(!tokencontroller \w+)/g)]);
  assert.ok(told.length > 10);
  for (const html of shown) {
    assert.doesNotMatch(html, /!tokencontroller<\/span> (?:הוסף|מוגדר)/);
  }
});

test('languages read from left to right are not touched', () => {
  for (const language of ['en-US', 'de', 'ja']) {
    const { boxes, handouts } = play(language);
    for (const html of [...boxes, ...handouts]) {
      assert.doesNotMatch(html, /direction:|unicode-bidi/);
    }
  }
});

test('names built into JavaScript are not languages, options or ids', () => {
  const api = createSandbox();
  api.ready();
  api.command('!tokencontroller add Box R1');
  const before = JSON.stringify(api.tcState());
  for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'valueOf', 'xx']) {
    for (const [command, reply] of [
      [`set language ${name}`, /is not a valid value for language/],
      [`route Box ${name} 1`, /There is no route option called|no option/i],
      [`show #${name}`, /There is no route called/],
      [`set ${name} 1`, /There is no setting called/],
      [name, /Unknown command/],
    ]) {
      api.command(`!tokencontroller ${command}`);
      assert.match(api.lastChat(), reply, command);
    }
    api.command(`!tokencontroller record #${name} undo`);
  }
  assert.equal(JSON.stringify(api.tcState()), before);
  assert.deepEqual(
    api.logs.filter((line) => /ERROR|failed/i.test(line)),
    []
  );
});
