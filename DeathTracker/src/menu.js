// Chat cards: the main menu, status, settings, markers and help.

import {
  button,
  buildButtonGrid,
  buildButtonRows,
  buildCommandHelp,
  buildDivider,
  buildNote,
  buildSectionLabel,
  buttonLines,
  VALUE_BUTTON_PX,
  whisper,
} from './chat.js';
import {
  BOOLEAN_SETTINGS,
  COLOR_MUTED,
  COMMAND,
  FX_COLOURS,
  FX_TYPES,
  MARKER_SETTINGS,
  SCRIPT_VERSION,
  SETTING_CHOICES,
  STATUS,
  STATUS_COLOURS,
} from './constants.js';
import { readHp } from './hp.js';
import { LOCALE_DEFINITIONS, t } from './i18n.js';
import { healthColorsInstalled } from './integration.js';
import { listMarkers, markerName } from './markers.js';
import { getOwner, healthColorsShares, OWNER_SETTINGS } from './owners.js';
import { getSandboxVersion } from './sheet.js';
import { getLang, getRecord, getSettings } from './state.js';
import { isPc } from './tracker.js';
import { escapeForChat, escapeHtml, splitList, toText, truncate } from './utils.js';

// Every command, with the key of its description under help.*. Shared by the
// help card and the Help handout.
export const COMMAND_LIST = [
  ['', 'menu'],
  ['status [all]', 'status'],
  ['check [all]', 'check'],
  ['stable', 'stable'],
  ['restore', 'restore'],
  ['clear', 'clear'],
  ['pc | npc | auto', 'role'],
  ['markers', 'markers'],
  ['macro', 'macro'],
  ['settings', 'settings'],
  ['set <setting> <value>', 'set'],
  ['reset', 'reset'],
  ['config [setting|value]', 'config'],
  ['journal rebuild', 'journal'],
  ['help', 'help'],
];

/**
 * Turns text into something safe inside a roll query option.
 *
 * @param {string} text Text.
 * @returns {string} Text without characters a query would split on.
 */
function queryText(text) {
  return toText(text)
    .replaceAll(/[|,{}]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

/**
 * Returns the GM's current page ID.
 *
 * @param {string} playerId GM's player ID.
 * @returns {string} Page ID.
 */
export function gmPageId(playerId) {
  const player = getObj('player', playerId);
  return player?.get('_lastpage') || Campaign().get('playerpageid');
}

/**
 * Lists the tokens on a page that have readable hit points.
 *
 * @param {string} pageId Page ID.
 * @returns {object[]} Roll20 graphics.
 */
export function tokensWithHp(pageId) {
  const bar = getSettings().hpBar;
  return findObjs({ _type: 'graphic', _pageid: pageId, _subtype: 'token' }).filter(
    (tok) => readHp(tok, bar).value !== null
  );
}

/**
 * Builds a coloured status label.
 *
 * @param {string|null} status Status.
 * @param {string} lang Locale.
 * @returns {string} HTML.
 */
function statusLabel(status, lang) {
  const colour = STATUS_COLOURS[status] || COLOR_MUTED;
  const label = escapeHtml(t('status.' + (status || 'none'), lang));
  return `<span style="color:${colour};font-weight:bold">${label}</span>`;
}

/**
 * Builds one token's status line.
 *
 * @param {object} token Roll20 graphic.
 * @param {string} lang Locale.
 * @returns {string} HTML.
 */
export function tokenLine(token, lang) {
  const rec = getRecord(token.id);
  const { value, max } = readHp(token, getSettings().hpBar);
  const name = escapeForChat(truncate(token.get('name') || t('status.unnamed', lang), 32));
  let hp = '';
  if (value !== null) {
    hp = t(max ? 'status.hp' : 'status.hpNoMax', lang, { hp: value, max: max ?? '' });
  }
  const role = t(isPc(token) ? 'status.pc' : 'status.npc', lang);
  let extra = '';
  if (rec?.saves && [STATUS.DYING, STATUS.STABLE].includes(rec.status)) {
    extra = `<div style="font-size:0.85em;margin-left:8px">${escapeHtml(t('status.saves', lang, rec.saves))}</div>`;
  }
  if (rec?.actions) {
    extra += `<div style="font-size:0.85em;margin-left:8px">${escapeHtml(t('status.actions', lang))}</div>`;
  }
  return `<div><strong>${name}</strong> <span style="font-size:0.85em">(${escapeHtml(role)}, ${escapeHtml(hp)})</span> ${statusLabel(rec?.status ?? null, lang)}${extra}</div>`;
}

/**
 * Sends the main menu.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showMenu(playerId) {
  const lang = getLang();
  const pageId = gmPageId(playerId);
  const tokens = tokensWithHp(pageId);
  const counts = {};
  const down = [];
  for (const tok of tokens) {
    const rec = getRecord(tok.id);
    const status = rec?.status;
    if (status) {
      counts[status] = (counts[status] || 0) + 1;
      if ([STATUS.DYING, STATUS.STABLE, STATUS.DEAD].includes(status) && isPc(tok)) {
        down.push(tok);
      }
    }
  }
  const page = getObj('page', pageId);
  const summary = [STATUS.HEALTHY, STATUS.BLOODIED, STATUS.DYING, STATUS.STABLE, STATUS.DEAD]
    .filter((s) => counts[s])
    .map((s) => `${statusLabel(s, lang)} ${counts[s]}`)
    .join(' • ');
  const sandbox = getSandboxVersion() || t('menu.sandboxUnknown', lang);
  const hcNote = healthColorsInstalled() ? ' • ' + t('menu.hcNote', lang) : '';
  whisper(playerId, t('titles.menu', lang), [
    `<div style="font-size:0.85em">${escapeHtml(t('status.page', lang, { page: escapeForChat(page?.get('name') || '') }))}</div>`,
    buildSectionLabel(t('menu.summary', lang)),
    `<div>${summary || escapeHtml(t('status.noneHere', lang))}</div>`,
    buildSectionLabel(t('menu.down', lang)),
    down.length
      ? down.map((tok) => tokenLine(tok, lang)).join('')
      : `<div>${escapeHtml(t('menu.noneDown', lang))}</div>`,
    buildDivider(),
    buildButtonGrid([
      button(t('buttons.checkPage', lang), `${COMMAND} check all`, { primary: true }),
      button(t('buttons.status', lang), `${COMMAND} status`, { primary: true }),
      button(t('buttons.check', lang), `${COMMAND} check`),
      button(t('buttons.stable', lang), `${COMMAND} stable`),
      button(t('buttons.restore', lang), `${COMMAND} restore`),
      button(t('buttons.clear', lang), `${COMMAND} clear`),
    ]),
    buildSectionLabel(t('menu.tools', lang)),
    // Two columns, like the grid above: in three, "Decide automatically"
    // broke inside the word in Roll20 (checked live 2026-12-09).
    buildButtonGrid([
      button(t('buttons.pc', lang), `${COMMAND} pc`),
      button(t('buttons.npc', lang), `${COMMAND} npc`),
      button(t('buttons.auto', lang), `${COMMAND} auto`),
      button(t('buttons.markers', lang), `${COMMAND} markers`),
      button(t('buttons.settings', lang), `${COMMAND} settings`, { primary: true }),
      button(t('buttons.help', lang), `${COMMAND} help`),
    ]),
    buildDivider(),
    buildNote(`v${SCRIPT_VERSION} • ${t('menu.sandbox', lang, { version: sandbox })}${hcNote}`),
  ]);
}

/**
 * Sends the status of some tokens.
 *
 * @param {string} playerId Player to tell.
 * @param {object[]} tokens Tokens.
 * @returns {void}
 */
export function showStatus(playerId, tokens) {
  const lang = getLang();
  const lines = tokens.map((tok) => tokenLine(tok, lang));
  whisper(playerId, t('titles.status', lang), [
    lines.length ? lines.join('') : `<div>${escapeHtml(t('status.noneHere', lang))}</div>`,
    buildDivider(),
    buildButtonGrid([button(t('buttons.menu', lang), COMMAND)]),
  ]);
}

/**
 * Describes a "who handles what" choice, flagging a Mod that is not installed.
 *
 * @param {string} value 'DeathTracker', 'HealthColors' or 'off'.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
function describeOwner(value, lang) {
  if (value === 'off') {
    return t('buttons.off', lang);
  }
  const missing =
    (value === 'HealthColors' && !healthColorsShares()) ||
    (value !== 'HealthColors' && value !== 'DeathTracker');
  return missing ? `${value} (${t('choices.notInstalled', lang)})` : value;
}

/**
 * Describes a setting's value for the settings card.
 *
 * @param {string} key Setting.
 * @param {*} value Value.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
export function describeValue(key, value, lang) {
  if (key in OWNER_SETTINGS) {
    return describeOwner(value, lang);
  }
  if (BOOLEAN_SETTINGS.includes(key)) {
    return t(value ? 'buttons.on' : 'buttons.off', lang);
  }
  if (MARKER_SETTINGS.includes(key)) {
    return value ? markerName(value) : t('choices.none', lang);
  }
  if (key in SETTING_CHOICES) {
    return t(`choices.${key}.${value}`, lang);
  }
  if (key === 'bloodiedPercent') {
    return value > 0 ? `${value}%` : t('choices.none', lang);
  }
  if (key === 'language') {
    return LOCALE_DEFINITIONS.find((d) => d.code === value)?.nativeName || value;
  }
  if (key === 'successFields' || key === 'failureFields') {
    // A space after each comma lets a narrow button wrap between the fields
    return splitList(value).join(', ');
  }
  return toText(value);
}

/**
 * Builds the command a setting's button runs (with a query for its value).
 *
 * @param {string} key Setting.
 * @param {*} value Current value.
 * @param {string} lang Locale.
 * @returns {string} Command.
 */
function settingCommand(key, value, lang) {
  const set = `${COMMAND} set ${key}`;
  const title = queryText(t('settings.' + key, lang));
  if (key in OWNER_SETTINGS) {
    return `${set} ?{${title}|DeathTracker|HealthColors|${queryText(t('buttons.off', lang))},off} --settings`;
  }
  if (BOOLEAN_SETTINGS.includes(key)) {
    return `${set} ${value ? 'off' : 'on'} --settings`;
  }
  if (key in SETTING_CHOICES) {
    const options = SETTING_CHOICES[key]
      .map((v) => queryText(t(`choices.${key}.${v}`, lang)) + ',' + v)
      .join('|');
    return `${set} ?{${title}|${options}} --settings`;
  }
  if (MARKER_SETTINGS.includes(key)) {
    const options = [
      `${queryText(t('choices.none', lang))},none`,
      ...listMarkers().map((m) => `${queryText(m.name)},${m.tag}`),
    ].join('|');
    return `${set} ?{${queryText(t('prompts.marker', lang))}|${options}} --settings`;
  }
  if (key === 'bloodiedPercent') {
    return `${set} ?{${queryText(t('prompts.percent', lang))}|${value}} --settings`;
  }
  if (key === 'hurtFxType' || key === 'healFxType') {
    const options = FX_TYPES.flatMap((type) => FX_COLOURS.map((c) => `${type}-${c}`))
      .map((fx) => `${fx},${fx}`)
      .join('|');
    return `${set} ?{${queryText(t('prompts.fx', lang))}|${value},${value}|${options}} --settings`;
  }
  if (key === 'successFields' || key === 'failureFields') {
    return `${set} ?{${queryText(t('prompts.fields', lang))}|${value}} --settings`;
  }
  if (key === 'language') {
    const options = LOCALE_DEFINITIONS.map(
      (d) => `${queryText(d.nativeName || d.name)},${d.code}`
    ).join('|');
    return `${set} ?{${queryText(t('prompts.language', lang))}|${options}} --settings`;
  }
  return set;
}

// The settings card's sections and what is in each.
const SETTING_SECTIONS = [
  ['owners', Object.keys(OWNER_SETTINGS)],
  ['hp', ['hpBar', 'bloodiedPercent', 'pcDetection']],
  ['markers', ['bloodiedMarker', 'dyingMarker', 'stableMarker', 'deadMarker']],
  [
    'deathSaves',
    [
      'deathSaves',
      'resetSheetSaves',
      'successFields',
      'failureFields',
      'massiveDamage',
      'announce',
    ],
  ],
  ['onDeath', ['deathLayer', 'deathTurnOrder', 'deathActionsFor']],
  ['looks', ['tintPlayers', 'tintNpcs', 'hurtFx', 'hurtFxType', 'healFx', 'healFxType']],
  ['general', ['language', 'showReadyMessage']],
];

/**
 * Sends the settings card.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showSettings(playerId) {
  const lang = getLang();
  const s = getSettings();
  const sections = SETTING_SECTIONS.map(([section, keys]) => ({
    section,
    rows: keys.map((key) => {
      const value = key in OWNER_SETTINGS ? getOwner(OWNER_SETTINGS[key]) : s[key];
      return {
        label: t(`settings.${key}`, lang),
        buttons: [button(describeValue(key, value, lang), settingCommand(key, value, lang))],
      };
    }),
  }));
  // One button height across every section, so the whole column lines up.
  const lines = buttonLines(
    sections.flatMap((sec) => sec.rows.map((r) => r.buttons[0])),
    VALUE_BUTTON_PX
  );
  const parts = [];
  for (const { section, rows } of sections) {
    parts.push(buildSectionLabel(t(`sections.${section}`, lang)), buildButtonRows(rows, { lines }));
  }
  parts.push(
    buildDivider(),
    buildButtonGrid([
      button(t('buttons.macro', lang), `${COMMAND} macro`),
      button(t('buttons.rebuild', lang), `${COMMAND} journal rebuild`),
      button(t('buttons.reset', lang), `${COMMAND} reset`),
      button(t('buttons.back', lang), COMMAND, { primary: true }),
    ])
  );
  whisper(playerId, t('titles.settings', lang), parts);
}

/**
 * Sends the list of markers in the game.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showMarkers(playerId) {
  const lang = getLang();
  const rows = listMarkers().map((m) => {
    const tag =
      m.name === m.tag
        ? ''
        : ` <span style="color:${COLOR_MUTED}">(${escapeForChat(m.tag)})</span>`;
    return `<div style="font-size:0.9em">${escapeForChat(m.name)}${tag}</div>`;
  });
  whisper(playerId, t('titles.markers', lang), [
    ...rows,
    buildDivider(),
    buildButtonGrid([
      button(t('buttons.settings', lang), `${COMMAND} settings`, { primary: true }),
    ]),
  ]);
}

/**
 * Sends the list of commands.
 *
 * @param {string} playerId Player to tell.
 * @returns {void}
 */
export function showHelp(playerId) {
  const lang = getLang();
  const rows = COMMAND_LIST.map(([cmd, key]) =>
    buildCommandHelp((COMMAND + ' ' + cmd).trim(), t('help.' + key, lang))
  );
  whisper(playerId, t('titles.help', lang), [
    ...rows,
    buildDivider(),
    buildNote(t('help.ids', lang)),
    buildButtonGrid([button(t('buttons.menu', lang), COMMAND, { primary: true })]),
  ]);
}
