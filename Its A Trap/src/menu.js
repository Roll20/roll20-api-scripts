// Chat cards: the main menu, the trap list for a page, the page check,
// settings, delayed activations and the command list.

import {
  buildButton,
  buildMuted,
  buildProblem,
  buildPropertyRow,
  buildRow,
  buildSecondaryButton,
  buildSectionLabel,
  whisper,
} from './chat.js';
import { checkTrap } from './checks.js';
import { companionStatus } from './companions.js';
import {
  COMMAND,
  DEFAULT_SETTINGS,
  HANDOUT_HELP_NAME,
  MACRO_NAME,
  MARKER,
  NUMBER_SETTINGS,
  SETTING_CHOICES,
} from './constants.js';
import { isNoticed } from './detection.js';
import { LOCALE_DEFINITIONS, t } from './i18n.js';
import { pair, query } from './queries.js';
import { getTheme } from './registry.js';
import { getLang, getSettings, getState } from './state.js';
import { getAllTrapsOnPage, trapName } from './traps.js';
import { escapeHtml } from './utils.js';

// [sub-command, help key] for the help card and the Help handout.
export const COMMAND_LIST = [
  ['', 'menu'],
  ['trapmaker', 'trapmaker'],
  ['traps', 'traps'],
  ['check', 'check'],
  ['activate <trap>', 'activate'],
  ['rearm <trap>', 'rearm'],
  ['reset <trap>', 'reset'],
  ['recreate <trap>', 'recreate'],
  ['pending', 'pending'],
  ['settings', 'settings'],
  ['set-setting <key> <value>', 'setSetting'],
  ['lang <code>', 'lang'],
  ['journal rebuild', 'journal'],
  ['help', 'help'],
];

/**
 * Returns the page a GM is looking at.
 *
 * @param {string|null} playerId Player ID.
 * @returns {string} Page ID.
 */
export function gmPageId(playerId) {
  const player = playerId ? getObj('player', playerId) : null;
  return (player && player.get('_lastpage')) || Campaign().get('playerpageid');
}

/**
 * Describes a trap's state in a few words.
 *
 * @param {object} trap Trap token.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
export function describeTrapState(trap, lang) {
  const states = [];
  states.push(
    trap.get(`status_${MARKER.DISABLED}`) ? t('state.disabled', lang) : t('state.armed', lang)
  );
  if (trap.get('layer') !== 'gmlayer') {
    states.push(t('state.revealed', lang));
  }
  if (isNoticed(trap.id)) {
    states.push(t('state.noticed', lang));
  }
  if (getState().disarmed[trap.id]?.by === 'delay') {
    states.push(t('state.waiting', lang));
  }
  return states.join(' • ');
}

/**
 * Shows the main menu.
 *
 * @param {string|null} playerId GM.
 * @returns {void}
 */
export function showMenu(playerId) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const pageId = gmPageId(playerId);
  const traps = getAllTrapsOnPage(pageId);
  const armed = traps.filter(
    (tp) => !tp.get(`status_${MARKER.DISABLED}`) && tp.get('layer') === 'gmlayer'
  );
  const noticed = traps.filter((tp) => isNoticed(tp.id));
  const pending = Object.keys(getState().pending).length;
  const theme = getTheme();
  const status = companionStatus();
  const companions = [
    ['TokenMod', status.tokenMod],
    ['TaskAutomation', status.taskAutomation],
    ['Condition Tracker', status.conditionTracker],
    ['Locksmith', status.locksmith],
    ['ScriptCards', status.scriptCards],
  ]
    .filter(([, on]) => on)
    .map(([name]) => name);

  const rows = [
    buildSectionLabel(tr('menu.page')),
    buildRow(tr('menu.traps'), escapeHtml(String(traps.length))),
    buildRow(tr('menu.armed'), escapeHtml(String(armed.length))),
    buildRow(tr('menu.noticed'), escapeHtml(String(noticed.length))),
    buildRow(tr('menu.pending'), escapeHtml(String(pending))),
    buildRow(tr('menu.theme'), escapeHtml(theme?.name || 'default')),
    buildRow(tr('menu.companions'), escapeHtml(companions.join(', ') || tr('values.none'))),
    `<div>${buildMuted(tr('menu.hint', { macro: MACRO_NAME }))}</div>`,
    `<div style="text-align:center">${[
      buildButton(tr('buttons.trapMaker'), `${COMMAND} trapmaker`),
      buildButton(tr('buttons.traps'), `${COMMAND} traps`),
      buildSecondaryButton(tr('buttons.checkPage'), `${COMMAND} check`),
      buildSecondaryButton(tr('buttons.pending'), `${COMMAND} pending`),
      buildSecondaryButton(tr('buttons.settings'), `${COMMAND} settings`),
      buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`),
    ].join('')}</div>`,
  ];
  whisper(playerId, tr('titles.menu'), rows.join(''));
}

/**
 * Lists the traps on the GM's page with their state and quick buttons.
 *
 * @param {string|null} playerId GM.
 * @returns {void}
 */
export function showTraps(playerId) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const traps = getAllTrapsOnPage(gmPageId(playerId)).sort((a, b) =>
    trapName(a).localeCompare(trapName(b))
  );
  const rows = [];
  if (!traps.length) {
    rows.push(buildMuted(tr('menu.noTraps')));
  }
  for (const trap of traps) {
    const buttons = [
      buildSecondaryButton(tr('buttons.edit'), `${COMMAND} trapmaker ${trap.id}`),
      buildSecondaryButton(tr('buttons.activate'), `${COMMAND} activate ${trap.id}`),
      buildSecondaryButton(tr('buttons.rearm'), `${COMMAND} rearm ${trap.id}`),
    ].join('');
    rows.push(
      buildPropertyRow(
        `<strong>${escapeHtml(trapName(trap))}</strong>`,
        escapeHtml(describeTrapState(trap, lang)),
        buttons
      )
    );
  }
  rows.push(
    `<div style="text-align:center">${buildSecondaryButton(tr('buttons.menu'), COMMAND)}</div>`
  );
  whisper(playerId, tr('titles.traps'), rows.join(''));
}

/**
 * Checks every trap on the GM's page and lists the problems.
 *
 * @param {string|null} playerId GM.
 * @returns {number} Problems found.
 */
export function showCheck(playerId) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const traps = getAllTrapsOnPage(gmPageId(playerId));
  const rows = [];
  let count = 0;
  for (const trap of traps) {
    const problems = checkTrap(trap);
    if (!problems.length) {
      continue;
    }
    count += problems.length;
    rows.push(
      buildPropertyRow(
        `<strong>${escapeHtml(trapName(trap))}</strong>`,
        '',
        buildSecondaryButton(tr('buttons.edit'), `${COMMAND} trapmaker ${trap.id}`)
      )
    );
    for (const p of problems) {
      rows.push(buildProblem(tr(p.key, p.vars || {})));
    }
  }
  rows.unshift(
    `<div>${escapeHtml(tr('menu.checked', { traps: traps.length, problems: count }))}</div>`
  );
  whisper(playerId, tr('titles.check'), rows.join(''));
  return count;
}

/**
 * Lists delayed activations still waiting, with fire and drop buttons.
 *
 * @param {string|null} playerId GM.
 * @returns {void}
 */
export function showPending(playerId) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const rows = [];
  const pending = Object.entries(getState().pending);
  if (!pending.length) {
    rows.push(buildMuted(tr('menu.noPending')));
  }
  for (const [id, p] of pending) {
    const trap = getObj('graphic', p.trapId);
    const left = Math.round((p.due - Date.now()) / 1000);
    const when = left > 0 ? tr('values.seconds', { n: left }) : tr('menu.overdue');
    rows.push(
      buildPropertyRow(
        `<strong>${escapeHtml(trap ? trapName(trap) : p.trapId)}</strong>`,
        escapeHtml(when),
        [
          buildSecondaryButton(tr('buttons.fire'), `${COMMAND} pending fire ${id}`),
          buildSecondaryButton(tr('buttons.drop'), `${COMMAND} pending drop ${id}`),
        ].join('')
      )
    );
  }
  whisper(playerId, tr('titles.pending'), rows.join(''));
}

/**
 * Describes a setting's value.
 *
 * @param {string} key Setting.
 * @param {*} value Value.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
export function describeSetting(key, value, lang) {
  if (key === 'language') {
    const def = LOCALE_DEFINITIONS.find((l) => l.code === value);
    return def ? `${def.nativeName || def.name} (${value})` : String(value);
  }
  if (SETTING_CHOICES[key]) {
    return t(`settingValues.${key}.${value}`, lang);
  }
  return String(value);
}

/**
 * Builds the query a setting's button sends.
 *
 * @param {string} key Setting.
 * @param {string} lang Locale.
 * @returns {string} Query text.
 */
function settingQuery(key, lang) {
  const prompt = t(`settings.${key}`, lang);
  if (key === 'language') {
    return query(
      prompt,
      LOCALE_DEFINITIONS.map((l) => pair(l.nativeName || l.name, l.code))
    );
  }
  if (SETTING_CHOICES[key]) {
    return query(
      prompt,
      SETTING_CHOICES[key].map((v) => pair(t(`settingValues.${key}.${v}`, lang), v))
    );
  }
  if (NUMBER_SETTINGS[key]) {
    const [min, max] = NUMBER_SETTINGS[key];
    return query(`${prompt} (${min}-${max})`, null, getSettings()[key]);
  }
  return query(prompt, null, getSettings()[key]);
}

/**
 * Shows the settings card.
 *
 * @param {string|null} playerId GM.
 * @returns {void}
 */
export function showSettings(playerId) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const settings = getSettings();
  const rows = Object.keys(DEFAULT_SETTINGS).map((key) =>
    buildPropertyRow(
      escapeHtml(tr(`settings.${key}`)),
      escapeHtml(describeSetting(key, settings[key], lang)),
      // The button carries the setting's name, as TrapMaker's buttons do
      buildSecondaryButton(
        tr(`settings.${key}`),
        `${COMMAND} set-setting ${key} ${settingQuery(key, lang)}`
      )
    )
  );
  rows.push(
    `<div style="text-align:center">${[
      buildSecondaryButton(
        tr('buttons.resetSettings'),
        `${COMMAND} set-setting reset ${query(tr('prompts.confirmReset'), [pair(tr('choices.no'), 'no'), pair(tr('choices.yes'), 'yes')])}`
      ),
      buildSecondaryButton(tr('buttons.menu'), COMMAND),
    ].join('')}</div>`
  );
  whisper(playerId, tr('titles.settings'), rows.join(''));
}

/**
 * Shows the command list.
 *
 * @param {string|null} playerId Player.
 * @returns {void}
 */
export function showHelp(playerId) {
  const lang = getLang();
  const rows = COMMAND_LIST.map(([cmd, key]) =>
    buildRow(`${COMMAND} ${cmd}`.trim(), escapeHtml(t(`help.${key}`, lang)))
  );
  rows.push(`<div>${buildMuted(t('help.more', lang, { help: HANDOUT_HELP_NAME }))}</div>`);
  whisper(playerId, t('titles.help', lang), rows.join(''));
}
