// What the GM sees when the API sandbox starts: a welcome card the first time HealthColors
// runs in a game, then a short ready card only when "showReadyMessage" is on.

import { buildButton, buildButtonGrid, buildNote, buildSecondaryButton, gmWhisper } from './chat.js';
import { VERSION } from './constants.js';
import { handoutLink } from './handout.js';
import { rich, tr } from './text.js';

/**
 * Whispers the welcome card (first start in this game) or the ready card (when turned on).
 */
export function announceReady() {
  const s = state.HealthColors;
  if (!s.notices || typeof s.notices !== 'object') s.notices = {};
  const help = buildSecondaryButton(rich('buttons.help'), handoutLink());
  if (!s.notices.installed) {
    s.notices.installed = true;
    gmWhisper(
      [
        rich('welcome.body', { version: VERSION }),
        buildButtonGrid(
          [
            buildButton(rich('buttons.menu'), '!aura'),
            buildButton(rich('buttons.refreshAll'), '!aura forceall'),
            help,
            buildSecondaryButton(rich('buttons.updateSelected'), '!aura update'),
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
          buildButton(rich('buttons.menu'), '!aura'),
          help,
          buildSecondaryButton(rich('buttons.refreshAll'), '!aura forceall'),
          buildSecondaryButton(rich('buttons.hideReady'), '!aura set showReadyMessage off'),
        ],
        2,
      ),
    ].join(''),
  );
}
