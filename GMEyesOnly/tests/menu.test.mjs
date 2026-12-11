// Tests of going back a step in the roll menu: who → kind → roll → options.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALE_DEFINITIONS, t } from '../src/i18n.js';
import { escapeHtml } from '../src/utils.js';
import { game } from './game.mjs';

/** Runs a command and returns the one card it whispers. */
async function card(g, command) {
  const before = g.chat.length;
  await g.command(command);
  assert.equal(g.chat.length, before + 1, command);
  return g.chat.at(-1).text;
}

/** Returns the command of the button with a label. */
function buttonCommand(html, label) {
  const links = [...html.matchAll(/<a href="([^"]*)"[^>]*>([^<]*)<\/a>/g)];
  const found = links.filter((m) => m[2] === escapeHtml(label));
  assert.equal(found.length, 1, `one "${label}" button in ${html}`);
  return found[0][1];
}

for (const { code } of LOCALE_DEFINITIONS) {
  test(`Back goes to the step before in the roll menu (${code})`, async () => {
    const g = await game();
    await g.command('!eyesonly party all');
    await g.command(`!eyesonly set language ${code}`);
    const back = t('buttons.back', code);
    for (const who of [`--ids ${g.sera.token.id}`, `--char ${g.kil.ch.id}`, '--group']) {
      const kinds = await card(g, `!eyesonly kinds ${who}`);
      const pick = await card(g, `!eyesonly pick save ${who}`);
      const opts = await card(g, `!eyesonly opts save dex ${who}`);
      for (const html of [kinds, pick, opts]) {
        assert.doesNotMatch(html, /\[object/, who);
      }
      assert.ok(kinds.includes(escapeHtml(t('titles.kinds', code))), who);
      assert.ok(pick.includes(escapeHtml(t('groups.save', code))), who);
      assert.notEqual(pick, kinds, who);
      assert.equal(await card(g, buttonCommand(opts, back)), pick, `${who}: options to rolls`);
      assert.equal(await card(g, buttonCommand(pick, back)), kinds, `${who}: rolls to kinds`);
    }
  });
}
