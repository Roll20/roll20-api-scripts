// What the GM sees when the API sandbox starts: a welcome card the first time HealthColors
// runs in a game, then a short ready card only when "showReadyMessage" is on.

import { button, buildButtonGrid, buildNote, gmWhisper } from './chat.js';
import { VERSION } from './constants.js';
import { handoutLink } from './handout.js';
import { rich, tr } from './text.js';

/**
 * Whispers the welcome card (first start in this game) or the ready card (when turned on).
 */
export function announceReady() {
  const s = state.HealthColors;
  if (!s.notices || typeof s.notices !== 'object') s.notices = {};
  const help = button(rich('buttons.help'), handoutLink(), { tone: 'secondary' });
  if (!s.notices.installed) {
    s.notices.installed = true;
    gmWhisper(
      [
        rich('welcome.body', { version: VERSION }),
        buildButtonGrid(
          [
            button(rich('buttons.menu'), '!aura'),
            button(rich('buttons.refreshAll'), '!aura forceall'),
            help,
            button(rich('buttons.updateSelected'), '!aura update', { tone: 'secondary' }),
          ],
          2,
        ),
        buildNote(rich('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
      ].join(''),
    );
    return;
  }
  if (!s.showReadyMessage) return;
  gmWhisper(
    [
      rich('ready.body', { version: VERSION }),
      buildButtonGrid(
        [
          button(rich('buttons.menu'), '!aura'),
          help,
          button(rich('buttons.refreshAll'), '!aura forceall', { tone: 'secondary' }),
          button(rich('buttons.hideReady'), '!aura set showReadyMessage off', { tone: 'secondary' }),
        ],
        2,
      ),
    ].join(''),
  );
}
