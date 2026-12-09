// GM diagnostics: problems the GM can fix (a missing shape, a companion Mod
// that refused a command, a theme error). Each one is whispered as a warning
// and logged; the same message is not repeated within a few seconds.

import { whisperWarning } from './chat.js';
import { SCRIPT_NAME } from './constants.js';
import { t } from './i18n.js';
import { getLang, getSettings } from './state.js';

const recent = new Map();
const REPEAT_MS = 5000;

/**
 * Tells the GM about a problem and logs it.
 *
 * @param {string} key Translation key of the message.
 * @param {object} [vars] Message values.
 * @param {Error} [err] The error, logged with its stack.
 * @returns {void}
 */
export function diagnose(key, vars, err) {
  const values = vars ?? {};
  let lang = 'en-US';
  let quiet = false;
  try {
    lang = getLang();
    quiet = getSettings().diagnostics === 'off';
  } catch {
    // State not ready yet.
  }
  const text = t(key, lang, values);
  const stack = err?.stack ? `\n${err.stack}` : '';
  log(`${SCRIPT_NAME}: ${t(key, 'en-US', values)}${stack}`);
  if (quiet) {
    return;
  }
  const now = Date.now();
  if (recent.has(text) && now - recent.get(text) < REPEAT_MS) {
    return;
  }
  recent.set(text, now);
  whisperWarning(null, text);
}
