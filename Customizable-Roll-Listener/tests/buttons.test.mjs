// Buttons in listener commands: CRL's own style, hidden commands, and the
// second whisper a GM no longer gets.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

const PLACE = '/w "${player}" [Place ${character}](!smartaoe spell fireball --damage|${total})';

/** A game with one listener, and a way to set it off and read what it sent. */
function game(commands, { options = '', config = [], state, players = [] } = {}) {
  const api = createSandbox({ state });
  for (const player of players) {
    api.add('player', player);
  }
  api.ready();
  for (const setting of config) {
    api.command(`!crl config ${setting}`);
  }
  api.command(`!crl new Boom --text Boom ${options} --commands ${commands}`);
  const roll = (message = {}) => {
    api.clearChat();
    api.say({
      who: 'Alice',
      content: 'Boom $[[0]]',
      inlinerolls: [{ expression: '8d6', results: { type: 'V', total: 28, rolls: [] } }],
      ...message,
    });
    return api.chat.map((c) => c.text);
  };
  return { api, roll };
}

/** The command in a message's first button. */
const command = (text) =>
  (/href="([^"]*)"/.exec(text) ?? /\]\(([^)]*)\)/.exec(text))[1]
    .replaceAll('&quot;', '"')
    .replaceAll('&#64;', '@')
    .replaceAll('&amp;', '&');

test('buttons are left as they were typed unless a style is chosen', () => {
  const { roll } = game(PLACE);
  assert.deepEqual(roll(), ['/w "Player One" [Place Alice](!smartaoe spell fireball --damage|28)']);
});

test('the CRL style draws the button as a link with its own colours', () => {
  const { roll } = game(PLACE, { config: ['buttonStyle crl'] });
  const [text] = roll();
  assert.match(text, /^\/w "Player One" <a href="!smartaoe spell fireball --damage\|28" style="/);
  assert.match(text, /background:#26303c;.*color:#e7edf3.*>Place Alice<\/a>$/);
  assert.doesNotMatch(text, /\n/);
});

test('a listener overrides the style setting, both ways', () => {
  assert.match(game(PLACE, { options: '--buttons crl' }).roll()[0], /<a href=/);
  const pink = game(PLACE, { options: '--buttons roll20', config: ['buttonStyle crl'] });
  assert.doesNotMatch(pink.roll()[0], /<a /);
});

test('links, API commands and ability buttons', () => {
  const { roll } = game(
    '[Rules](https://example.com) [Sheet](~Alice|Attack) \\\\ !script [x](!y)',
    { options: '--buttons crl --hide on' }
  );
  const [first, second] = roll();
  assert.match(first, /^\[Rules\]\(https:\/\/example\.com\) <a href="~Alice\|Attack"/);
  assert.equal(second, '!script [x](!y)');
});

test('text from a roll cannot make a button or break out of one', () => {
  const { roll } = game('${field:note} [Go ${field:note}](!do ${field:note})', {
    options: '--buttons crl --hide on',
  });
  const note = '[Free](!evil) <b>"x"';
  const [text] = roll({ rolltemplate: 'default', content: `Boom {{note=${note}}}` });
  assert.equal(text.match(/<a /g).length, 1);
  assert.ok(text.startsWith('[Free](!evil)'), 'the text itself is not changed');
  assert.doesNotMatch(text.slice(text.indexOf('<a ')), /<b>|\[Free/);
  assert.match(command(text), /^!crl press \w{10}$/);
});

test('a hidden button says nothing, and runs its command for the player who clicks', () => {
  const { api, roll } = game(PLACE, { config: ['hideButtonCommands on'] });
  const [text] = roll();
  assert.match(text, /^\/w "Player One" \[Place Alice\]\(!crl press \w{10}\)$/);
  assert.doesNotMatch(text, /28|smartaoe/);
  for (const who of ['p1', 'gm1']) {
    api.clearChat();
    api.command(command(text), who);
    assert.deepEqual(
      api.chat.map((c) => [c.who, c.text]),
      [['CRL', '!smartaoe spell fireball --damage|28']]
    );
  }
});

test('hiding is per listener too, and whispers to the GM keep their commands', () => {
  assert.match(game(PLACE, { options: '--hide on' }).roll()[0], /!crl press/);
  const shown = game(PLACE, { options: '--hide off', config: ['hideButtonCommands on'] });
  assert.doesNotMatch(shown.roll()[0], /!crl press/);
  const gm = game('/w gm [Place](!smartaoe ${total})', { options: '--hide on' });
  assert.deepEqual(gm.roll(), ['/w gm [Place](!smartaoe 28)']);
});

test('questions stay in a hidden button, and their answers go into the command', () => {
  const { api, roll } = game(
    '[Go](!do --level|&#63;{Level|1,one|2,two} --on|&#64;{target|token_id} --hp|${total}.)',
    { options: '--hide on --buttons crl' }
  );
  const button = command(roll()[0]);
  assert.match(button, /^!crl press \w{10} \?\{Level\|1,one\|2,two\} ;; @\{target\|token_id\}$/);
  const code = button.split(' ')[2];
  api.clearChat();
  api.command(`!crl press ${code} two ;; -abc`, 'p1');
  assert.equal(api.lastChat(), '!do --level|two --on|-abc --hp|28.');
  api.command(`!crl press ${code} &#64;{Secret|hp}`, 'p1');
  assert.equal(api.lastChat(), '!do --level|Secret|hp} --on| --hp|28.');
});

test('a brace that is never closed is left in the command', () => {
  const { api, roll } = game('[Go](!do &#63;{Level)', { options: '--hide on' });
  api.command(command(roll()[0]), 'p1');
  assert.equal(api.lastChat(), '!do ?{Level');
});

test('hidden buttons survive a restart; the oldest are forgotten and say so', () => {
  const { api, roll } = game(PLACE, { options: '--hide on' });
  const first = command(roll()[0]);
  const state = JSON.parse(JSON.stringify(api.sandbox.state));
  const again = createSandbox({ state });
  again.ready();
  again.command(first, 'p1');
  assert.match(again.lastChat(), /^!smartaoe/);

  for (let i = 0; i < 200; i += 1) {
    api.advance(60_000);
    roll();
  }
  assert.equal(api.crlState().hiddenButtons.length, 200);
  api.command(first, 'p1');
  assert.match(api.lastChat(), /^\/w "Player One" .*too old.*last 200 hidden buttons/);
  api.command('!crl press', 'p1');
  assert.match(api.lastChat(), /too old/);
});

const BOTH = `${PLACE} \\\\ /w gm [Place ${'${character}'}](!smartaoe spell fireball --damage|${'${total}'})`;

test('a GM who rolls gets one whisper, not two', () => {
  const { roll } = game(BOTH);
  assert.equal(roll().length, 2, 'a player: one for them, one for the GM');
  const mine = roll({ playerid: 'gm1', who: 'The GM (GM)' });
  assert.equal(mine.length, 1);
  assert.match(mine[0], /^\/w gm \[Place/);
});

test('the same buttons with other words count as the same whisper', () => {
  const { roll } = game(
    '/w "${player}" Yours: [Go](!do 1) \\\\ /w gm Copy: [Run](!do 1) [Two](!do 2)'
  );
  assert.deepEqual(roll({ playerid: 'gm1' }), ['/w gm Copy: [Run](!do 1) [Two](!do 2)']);
});

test('whispers that say something else are all sent to a GM', () => {
  for (const commands of [
    '/w "${player}" Well done \\\\ /w gm ${player} rolled',
    '/w "${player}" [Go](!do 1) \\\\ /w gm [Go](!do 2)',
    '/w "Player One" [Go](!do 1) \\\\ /w gm [Go](!do 1)',
    '[Go](!do 1) \\\\ /w gm [Go](!do 1)',
  ]) {
    assert.equal(game(commands).roll({ playerid: 'gm1' }).length, 2, commands);
  }
});

test('${playerid} is the player who rolled, and empty for a Mod', () => {
  const { roll } = game('id=${playerid}.');
  assert.deepEqual(roll(), ['id=p1.']);
  assert.deepEqual(roll({ playerid: 'API' }), ['id=.']);
});

test('${rollid} is one code for each trigger, in every command and in hidden buttons', () => {
  const { api, roll } = game('/w "${player}" [Go](!do ${rollid}) \\\\ /w gm [Go](!do ${rollid})', {
    options: '--hide on',
  });
  const once = () => {
    const [mine, gms] = roll();
    api.command(command(mine), 'p1');
    assert.equal(api.lastChat(), command(gms));
    return command(gms);
  };
  const first = once();
  assert.match(first, /^!do \w{10}$/);
  api.advance(60_000);
  assert.notEqual(once(), first);
});

test('the listener card and the settings card change both options', () => {
  const { api } = game(PLACE);
  api.command('!crl show Boom');
  const card = api.chat.map((c) => c.text).join('');
  assert.match(
    card,
    /--buttons \?\{Button style\|Default setting,default\|Roll20 \(pink\),roll20\|CRL \(dark\),crl\}/
  );
  assert.match(card, /--hide \?\{[^|]*\|Default setting,default\|On,on\|Off,off\}/);
  assert.ok(Math.max(...api.chat.map((c) => c.text.length)) < 25_000);
  api.command('!crl config');
  assert.match(api.lastChat(), /!crl config hideButtonCommands on/);
  assert.match(api.lastChat(), /!crl config buttonStyle \?\{/);
  for (const [bad, message] of [
    ['edit Boom --buttons blue', /Use default, roll20 or crl/],
    ['edit Boom --hide maybe', /Use default, on or off/],
    ['config buttonStyle blue', /not valid/],
    ['config hideButtonCommands maybe', /not valid/],
  ]) {
    api.command(`!crl ${bad}`);
    assert.match(api.chat.map((c) => c.text).join(''), message, bad);
  }
  assert.equal(api.crlState().config.buttonStyle, 'roll20');
});

test('One-Click options set both', () => {
  const api = createSandbox({
    globalconfig: { crl: { buttonStyle: 'crl', hideButtonCommands: 'true' } },
  });
  api.ready();
  assert.equal(api.crlState().config.buttonStyle, 'crl');
  assert.equal(api.crlState().config.hideButtonCommands, true);
});
