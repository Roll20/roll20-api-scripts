// Telling the GM that a setting was not changed, and why.

import { gmWarning } from './chat.js';
import { ltr, rich } from './text.js';

/**
 * Whispers the GM that a value is no good for a setting, the values there are, and what
 * the setting still is.
 *
 * @param {string} setting - State key (the One-Click option name).
 * @param {string} value   - The value that was refused.
 * @param {string} allowed - The values there are.
 */
export function refuseSetting(setting, value, allowed) {
  const current = String(state.HealthColors[setting]);
  gmWarning(rich('commands.setInvalid', { setting, value: ltr(value), allowed: ltr(allowed), current: ltr(current) }));
}
