// The game most tests start from, and helpers to play it.

import { createSandbox } from './roll20-stub.mjs';

export const C = '!condition-tracker';

/** A game with two PCs (Aria for p1, Bram for p2), two NPCs and a Turn Tracker. */
export async function game(options = {}) {
  const g = createSandbox(options);
  g.aria = g.character('Aria', { controlledby: 'p1' });
  g.bram = g.character('Bram', { controlledby: 'p2' });
  g.gob = g.character('Goblin');
  g.orc = g.character('Orc Boss');
  g.setTurnorder([
    { id: g.aria.token.id, pr: 20, custom: '' },
    { id: g.gob.token.id, pr: 15, custom: '' },
    { id: g.bram.token.id, pr: 10, custom: '' },
    { id: g.orc.token.id, pr: 5, custom: '' },
  ]);
  if (options.ready !== false) {
    await g.ready();
  }
  return g;
}

/** Moves the top Turn Tracker row to the bottom, as Roll20's next turn does. */
export async function nextTurn(g) {
  const rows = g.turnorder();
  await g.turn([...rows.slice(1), rows[0]]);
}

/** Runs a command as the GM and returns only the chat it caused. */
export async function say(g, command, selected = []) {
  const before = g.chat.length;
  await g.command(`${C} ${command}`, selected);
  return g.chatSince(before);
}
