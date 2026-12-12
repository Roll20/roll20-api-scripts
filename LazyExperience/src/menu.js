// Chat menus: the main card, the roster card, settings and status.

import {
  primaryButton,
  buildButtonGrid,
  buildButtonRows,
  buildDivider,
  buildItemTitle,
  buildLocaleFlag,
  buildNote,
  buildRow,
  button,
  buildSectionLabel,
  rowLines,
  whisper,
} from './chat.js';
import {
  COMMAND,
  DEFAULT_CONFIG,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTING_TYPES,
} from './constants.js';
import { getLocale, LOCALE_DEFINITIONS, t } from './i18n.js';
import { getRoster, isNonEarner, rosterSource, shareOf } from './roster.js';
import { previewPayout } from './session.js';
import { getProfile } from './sheets.js';
import { getCharacterRecord, getConfig, getSession, getState } from './state.js';
import { TRACK_SHEET, getProfileById, parseTrackPlan, profileLabel, systemIds } from './systems.js';
import { canUseBeacon, escapeForChat, formatNumber, getSandboxVersion } from './utils.js';

/**
 * Returns the language and a translate shortcut.
 *
 * @returns {{lang: string, tr: Function}} Helpers.
 */
function helpers() {
  const lang = getConfig().language;
  return { lang, tr: (key, vars) => t(key, lang, vars) };
}

/**
 * Builds a Roll20 query, such as ?{XP} or ?{Payout|End,end|Instant,instant}.
 *
 * @param {string} title Question.
 * @param {string} [options=''] Options or a default, already joined with |.
 * @returns {string} Query text.
 */
export function rollQuery(title, options = '') {
  return options ? `?{${title}|${options}}` : `?{${title}}`;
}

/**
 * Makes text safe as a Roll20 query option label: commas, pipes and braces would
 * split or end the query.
 *
 * @param {string} text Label.
 * @returns {string} Safe label.
 */
function queryLabel(text) {
  return String(text).replace(/[,|}]/g, ' ');
}

/**
 * Formats a number of shares: whole numbers with separators, others to two
 * decimals (half shares are common, so 3.5 is not rounded to 4).
 *
 * @param {number} shares Shares.
 * @returns {string} Text.
 */
export function formatShares(shares) {
  return Number.isInteger(shares) ? formatNumber(shares) : String(Math.round(shares * 100) / 100);
}

/**
 * Builds the session rows at the top of the main menu.
 *
 * @param {Function} tr Translate shortcut.
 * @param {object} split The split from previewPayout.
 * @returns {string[]} HTML parts.
 */
function sessionRows(tr, split) {
  const session = getSession();
  const config = getConfig();
  const carried = session.carried ? ` (+${formatNumber(session.carried)})` : '';
  return [
    buildRow(tr('menu.session'), `<strong>${session.number}</strong>`),
    buildRow(tr('menu.pool'), `<strong>${formatNumber(session.pool)}</strong>${carried}`),
    buildRow(tr('menu.payout'), escapeForChat(tr(`options.payout.${config.payout}`))),
    buildRow(tr('menu.shares'), formatShares(split.shares)),
    buildRow(tr('menu.perShare'), formatNumber(split.perShare)),
  ];
}

// Button columns of the party rows on the main menu: + (bonus) and Absent/Present,
// after a column for the XP so far.
const MEMBER_LAYOUT = { widths: [28, 72], valuePx: 44 };

/**
 * Builds one party member's row on the main menu: name (with absent and bonus
 * tags), XP so far and quick buttons.
 *
 * @param {Function} tr Translate shortcut.
 * @param {object} row A row from previewPayout.
 * @returns {{label: string, value: string, buttons: object[]}} Row for buildButtonRows.
 */
function memberRow(tr, row) {
  const config = getConfig();
  const rec = getCharacterRecord(row.id);
  const xp = config.payout === 'end' ? row.total : getSession().paid[row.id] || 0;
  const tags = [
    rec.absent ? tr('menu.absentTag') : '',
    row.bonus ? tr('menu.bonusTag', { xp: formatNumber(row.bonus) }) : '',
  ].filter(Boolean);
  const ids = `--ids ${row.id} --menu`;
  const bonus = button('+', `${COMMAND} bonus ${rollQuery(tr('prompts.xp'))} ${ids}`);
  const toggle = rec.absent
    ? button(tr('buttons.present'), `${COMMAND} present ${ids}`)
    : button(tr('buttons.absent'), `${COMMAND} absent ${ids}`);
  return {
    label: [row.name, ...tags].join(' '),
    value: formatNumber(xp),
    buttons: [bonus, toggle],
  };
}

/**
 * Builds the main menu's buttons.
 *
 * @param {Function} tr Translate shortcut.
 * @returns {string[]} HTML parts.
 */
function mainButtons(tr) {
  const xp = rollQuery(tr('prompts.xp'));
  const reason = rollQuery(tr('prompts.reason'), ' ');
  const yesNo = `${tr('options.yesNo.yes')},yes|${tr('options.yesNo.no')},no`;
  return [
    buildButtonGrid([
      primaryButton(tr('buttons.addXp'), `${COMMAND} add ${xp} ${reason} --menu`),
      primaryButton(tr('buttons.killSelected'), `${COMMAND} kill --menu`),
      primaryButton(tr('buttons.bonusSelected'), `${COMMAND} bonus ${xp} --menu`),
      button(tr('buttons.undo'), `${COMMAND} undo --menu`),
      primaryButton(
        tr('buttons.endSession'),
        `${COMMAND} end ${rollQuery(tr('prompts.confirmEnd'), yesNo)}`
      ),
    ]),
    buildButtonGrid([
      button(tr('buttons.roster'), `${COMMAND} roster`),
      button(tr('buttons.settings'), `${COMMAND} settings`),
      button(tr('buttons.status'), `${COMMAND} status`),
      button(tr('buttons.help'), `${COMMAND} help`),
    ]),
  ];
}

/**
 * Shows the main menu to the GM.
 *
 * @param {string|null} playerId GM to whisper.
 * @returns {void}
 */
export function showMainMenu(playerId) {
  const { tr } = helpers();
  const { split, rows } = previewPayout();
  const source = tr(`options.roster.${rosterSource()}`);
  const party =
    rows.length === 0
      ? [buildNote(escapeForChat(tr('menu.noParty')))]
      : [
          buildButtonRows(
            rows.map((row) => memberRow(tr, row)),
            MEMBER_LAYOUT
          ),
        ];
  const nonEarners = getRoster().filter((c) => isNonEarner(c.id));
  if (nonEarners.length > 0) {
    const names = nonEarners.map((c) => c.get('name')).join(', ');
    party.push(buildNote(escapeForChat(tr('menu.nonEarners', { names }))));
  }
  whisper(playerId, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, [
    ...sessionRows(tr, split),
    buildSectionLabel(tr('menu.party', { source })),
    ...party,
    buildDivider(),
    ...mainButtons(tr),
  ]);
}

/**
 * Builds one character's entry on the Party card: name, share and buttons.
 *
 * @param {Function} tr Translate shortcut.
 * @param {object} character Roll20 character.
 * @returns {string[]} HTML parts.
 */
function rosterEntry(tr, character) {
  const rec = getCharacterRecord(character.id);
  const ids = `--ids ${character.id} --roster`;
  const leaveOut = button(tr('buttons.exclude'), `${COMMAND} exclude ${ids}`);
  if (isNonEarner(character.id)) {
    return [
      buildItemTitle(character.get('name'), tr('menu.nonEarnerTag')),
      buildButtonGrid([button(tr('buttons.earnXp'), `${COMMAND} earn ${ids}`), leaveOut]),
    ];
  }
  const tags = [
    tr('menu.shareTag', { share: formatShares(shareOf(character.id)) }),
    rec.absent ? tr('menu.absentTag') : '',
  ]
    .filter(Boolean)
    .join(' ');
  const absent = rec.absent ? 'present' : 'absent';
  return [
    buildItemTitle(character.get('name'), tags),
    buildButtonGrid([
      button(tr('buttons.share'), `${COMMAND} share ${rollQuery(tr('prompts.share'), '1')} ${ids}`),
      button(tr(`buttons.${absent}`), `${COMMAND} ${absent} ${ids}`),
      button(tr('buttons.noXp'), `${COMMAND} noxp ${ids}`),
      leaveOut,
    ]),
  ];
}

/**
 * Builds the Party card's list of characters left out, with Include buttons.
 *
 * @param {Function} tr Translate shortcut.
 * @returns {string[]} HTML parts (empty when nobody is left out).
 */
function excludedEntries(tr) {
  const excluded = Object.entries(getState().characters)
    .filter(([, rec]) => rec.excluded)
    .map(([id]) => getObj('character', id))
    .filter(Boolean);
  if (excluded.length === 0) return [];
  return [
    buildSectionLabel(tr('menu.excluded')),
    buildButtonRows(
      excluded.map((c) => ({
        label: c.get('name'),
        buttons: [button(tr('buttons.include'), `${COMMAND} include --ids ${c.id} --roster`)],
      }))
    ),
  ];
}

/**
 * Shows the roster card: who is in the party, shares and absence.
 *
 * @param {string|null} playerId GM to whisper.
 * @returns {void}
 */
export function showRoster(playerId) {
  const { tr } = helpers();
  const config = getConfig();
  const roster = getRoster();
  const lines = [
    buildRow(tr('menu.rosterSource'), escapeForChat(tr(`options.roster.${config.roster}`))),
    buildNote(escapeForChat(tr(`roster.explain.${rosterSource()}`))),
  ];
  if (roster.length === 0) {
    lines.push(buildNote(escapeForChat(tr('menu.noParty'))));
  }
  for (const c of roster) {
    lines.push(...rosterEntry(tr, c));
  }
  lines.push(
    ...excludedEntries(tr),
    buildDivider(),
    buildButtonGrid([
      primaryButton(tr('buttons.partyAdd'), `${COMMAND} party add --roster`),
      button(tr('buttons.partyRemove'), `${COMMAND} party remove --roster`),
      button(tr('buttons.menu'), COMMAND),
    ]),
    buildNote(escapeForChat(tr('roster.selectHint')))
  );
  whisper(playerId, tr('titles.roster'), lines);
}

/**
 * Describes the Pathfinder 1E track setting for the settings card, such as
 * "Fast 1–3 · Medium 4–13 · Slow 14+".
 *
 * @param {string} value Setting value.
 * @param {Function} tr Translate shortcut.
 * @returns {string} Label.
 */
export function trackLabel(value, tr) {
  if (value === TRACK_SHEET) return tr('options.pf1Track.sheet');
  const plan = parseTrackPlan(value);
  if (!plan) return String(value);
  if (plan.length === 1) return tr(`options.pf1Track.${plan[0].track}`);
  return plan
    .map((p, i) => {
      const to = plan[i + 1] ? plan[i + 1].from - 1 : null;
      let range = `${p.from}–${to}`;
      if (to === null) range = `${p.from}+`;
      else if (to === p.from) range = String(p.from);
      const name = tr(`options.pf1Track.${p.track}`);
      return `${name} ${range}`;
    })
    .join(' · ');
}

/**
 * Builds the edit button for a setting with a fixed list of options.
 *
 * @param {string} key Setting name.
 * @param {Array} options Options.
 * @param {Function} tr Translate shortcut.
 * @param {Function} cmd Builds the set command for a value.
 * @returns {string} Button HTML.
 */
function optionButton(key, options, tr, cmd) {
  const value = getConfig()[key];
  const numeric = typeof options[0] === 'number';
  const optionText = (v) => (numeric ? String(v) : tr(`options.${key}.${v}`));
  const query = options.map((v) => `${queryLabel(optionText(v))},${v}`).join('|');
  return button(optionText(value), cmd(rollQuery(tr(`settings.${key}.label`), query)));
}

/**
 * Builds the edit button for the game system.
 *
 * @param {Function} tr Translate shortcut.
 * @param {Function} cmd Builds the set command for a value.
 * @returns {string} Button HTML.
 */
function systemButton(tr, cmd) {
  const value = getConfig().system;
  const labelOf = (id) => {
    if (id === 'auto') return tr('options.system.auto');
    const profile = getProfileById(id);
    return profile && profileLabel(profile, tr);
  };
  // Commas and pipes would split a Roll20 query option.
  const query = systemIds()
    .map((id) => `${labelOf(id).replace(/[,|]/g, ' /')},${id}`)
    .join('|');
  return button(labelOf(value) || value, cmd(rollQuery(tr('settings.system.label'), query)));
}

/**
 * Builds the edit buttons for the Pathfinder 1E track: one track, or Mixed for
 * tracks by level.
 *
 * @param {Function} tr Translate shortcut.
 * @param {Function} cmd Builds the set command for a value.
 * @returns {object[]} Buttons.
 */
function trackButtons(tr, cmd) {
  const value = getConfig().pf1Track;
  const query = ['fast', 'medium', 'slow', TRACK_SHEET]
    .map((v) => `${queryLabel(tr('options.pf1Track.' + v))},${v}`)
    .join('|');
  const plan = value === TRACK_SHEET || !value.includes(',') ? 'fast 1, medium 4, slow 14' : value;
  return [
    button(trackLabel(value, tr), cmd(rollQuery(tr('settings.pf1Track.label'), query))),
    button(tr('buttons.trackPlan'), cmd(rollQuery(tr('prompts.trackPlan'), plan))),
  ];
}

/**
 * Builds the edit button (or, for the Pathfinder 1E track, buttons) for one setting.
 *
 * @param {string} key Setting name.
 * @returns {object|object[]} Button.
 */
function settingButton(key) {
  const { tr } = helpers();
  const type = SETTING_TYPES[key];
  const value = getConfig()[key];
  const cmd = (v) => `${COMMAND} set ${key} ${v} --settings`;
  if (Array.isArray(type)) return optionButton(key, type, tr, cmd);
  if (type === 'system') return systemButton(tr, cmd);
  if (type === 'track') return trackButtons(tr, cmd);
  if (type === 'boolean') {
    return button(tr(value ? 'options.yesNo.yes' : 'options.yesNo.no'), cmd(!value));
  }
  if (type === 'locale') {
    const locale = LOCALE_DEFINITIONS.find((d) => d.code === getLocale(value));
    return button(locale?.nativeName || locale?.name || value, `${COMMAND} lang`, {
      prefixHtml: buildLocaleFlag(locale),
    });
  }
  if (type === 'share') {
    const percent = `${Math.round(Number(value) * 100)}%`;
    return button(percent, cmd(rollQuery(tr('settings.absentShare.label'), percent)));
  }
  const shown = String(value) === '' ? tr('menu.blank') : String(value);
  return button(shown, cmd(rollQuery(tr(`settings.${key}.label`), String(value))));
}

/**
 * Returns the settings shown on the settings card, in groups.
 *
 * @returns {[string, string[]][]} Group title keys and setting names.
 */
function settingGroups() {
  const config = getConfig();
  const sheet = ['system'];
  if (['auto', 'pf1', 'pf1community'].includes(config.system)) {
    sheet.push('pf1Track');
  }
  if (config.system === 'custom') {
    sheet.push('customXp', 'customLevel', 'customNpcXp', 'customNpcCr', 'customLevels');
  }
  return [
    ['menu.groupGeneral', ['language', 'showReadyMessage']],
    ['menu.groupXp', ['payout', 'updateSheets', 'announce', 'levelNotice']],
    ['menu.groupParty', ['roster', 'absentShare', 'extraShares', 'nonEarnerTags']],
    [
      'menu.groupKills',
      ['killMode', 'killBar', 'hpBar', 'killMarker', 'marker', 'killDeathTracker'],
    ],
    ['menu.groupSheet', sheet],
  ];
}

/**
 * Shows the settings card.
 *
 * @param {string|null} playerId GM to whisper.
 * @returns {void}
 */
export function showSettings(playerId) {
  const { tr } = helpers();
  // One row per button: the Pathfinder 1E track's Mixed button gets a row of its
  // own under the track, so every button sits in the one column.
  const rowsOf = (key) =>
    [settingButton(key)]
      .flat()
      .map((b, i) => ({ label: i === 0 ? tr(`settings.${key}.label`) : '', buttons: [b] }));
  const groups = settingGroups().map(([title, keys]) => [title, keys.flatMap(rowsOf)]);
  // One height for every button on the card, from its longest value.
  const height = rowLines(groups.flatMap(([, rows]) => rows));
  const lines = [];
  for (const [title, rows] of groups) {
    lines.push(buildSectionLabel(tr(title)), buildButtonRows(rows, { lines: height }));
  }
  lines.push(
    buildDivider(),
    buildButtonGrid([
      button(tr('buttons.menu'), COMMAND),
      button(tr('buttons.status'), `${COMMAND} status`),
    ])
  );
  whisper(playerId, tr('titles.settings'), lines);
}

/**
 * Shows the status card: sandbox, sheet profiles in use and aliases.
 *
 * @param {string|null} playerId GM to whisper.
 * @param {string[]} aliases Command aliases in use.
 * @returns {void}
 */
export function showStatus(playerId, aliases) {
  const { tr } = helpers();
  const profiles = new Map();
  for (const c of findObjs({ _type: 'character' })) {
    const p = getProfile(c);
    profiles.set(p.id, (profiles.get(p.id) || 0) + 1);
  }
  const lines = [
    buildRow(tr('status.version'), `${SCRIPT_VERSION}`),
    buildRow(tr('status.sandbox'), escapeForChat(getSandboxVersion() || '?')),
    buildRow(
      tr('status.beacon'),
      escapeForChat(canUseBeacon() ? tr('options.yesNo.yes') : tr('options.yesNo.no'))
    ),
    buildRow(tr('status.commands'), escapeForChat([COMMAND, ...aliases].join(' '))),
    buildSectionLabel(tr('status.profiles')),
  ];
  for (const [id, count] of profiles) {
    const p = getProfileById(id);
    const name = p ? profileLabel(p, tr) : id;
    lines.push(buildRow(name, escapeForChat(tr('status.characters', { count }))));
  }
  lines.push(
    buildNote(
      escapeForChat(tr('status.handouts', { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME }))
    )
  );
  whisper(playerId, tr('titles.status'), lines);
}

/**
 * Shows the language picker.
 *
 * @param {string|null} playerId GM to whisper.
 * @returns {void}
 */
export function showLanguages(playerId) {
  const { tr } = helpers();
  const current = getLocale(getConfig().language);
  const buttons = LOCALE_DEFINITIONS.map((d) =>
    button(d.nativeName || d.name, `${COMMAND} set language ${d.code} --settings`, {
      primary: d.code === current,
      prefixHtml: buildLocaleFlag(d),
    })
  );
  whisper(playerId, tr('titles.language'), buildButtonGrid(buttons, 2));
}

/**
 * Lists the settings and defaults for the help card.
 *
 * @returns {string[]} Setting names.
 */
export function settingNames() {
  return Object.keys(DEFAULT_CONFIG);
}
