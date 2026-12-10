// Chat menus: the main menu, a master's page, the rows made and the settings.

import {
  buildButton,
  buildButtonGrid,
  buildButtonRows,
  buildDivider,
  buildNote,
  buildRow,
  buildSecondaryButton,
  buildSectionLabel,
  rowButtonLines,
  whisper,
} from './chat.js';
import {
  BOOLEAN_SETTINGS,
  COLOR_BORDER,
  COLOR_HEADER_BG,
  COLOR_TEXT,
  COMMAND,
  DEFAULT_NAME_PATTERN,
  DEFAULT_SETTINGS,
  HANDOUT_HELP_NAME,
  LIST_LIMIT,
  SCRIPT_NAME,
} from './constants.js';
import {
  listMasters,
  masterFields,
  masterOf,
  nameCandidates,
  requirements,
  onceFields,
  skippedFields,
  trackedRows,
} from './forge.js';
import { t } from './i18n.js';
import { listRows, rowName } from './sheet.js';
import { getLang, getSettings } from './state.js';
import { escapeForChat, escapeQueryLabel, toText, truncate } from './utils.js';

// Every sub-command with its help key, for the menu's help and the handout.
export const COMMAND_LIST = [
  ['', 'menu'],
  ['masters --to <character>', 'masters'],
  ['master --master <master>', 'master'],
  ['master --master <master> --calc <field>|<text>', 'masterCalc'],
  ['create --master <master> --to <character>', 'create'],
  ['rows', 'rows'],
  ['reapply --master <master>', 'reapply'],
  ['reapply --row <row> --preview', 'reapplyPreview'],
  ['reapply --all --force', 'reapplyForce'],
  ['adopt --row <row> --as <name> --link <sections>', 'adopt'],
  ['attach --master <master> --row <row>', 'attach'],
  ['forget --row <row>', 'forget'],
  ['delete --row <row> --confirm yes', 'delete'],
  ['settings', 'settings'],
  ['set <setting> <value>', 'set'],
  ['help', 'help'],
];

/**
 * Writes a row reference by IDs, for use in a button.
 *
 * @param {object} character Roll20 character.
 * @param {{section: string, id: string}} row Row.
 * @returns {string} "characterId|section|rowId".
 */
export function refOf(character, row) {
  return `${character.id}|${row.section}|${row.id}`;
}

/**
 * Makes text safe inside a roll query that sits in a button link. A * becomes
 * an entity too: Roll20 reads a pair of them in a chat message as italics, so
 * "*_name, *_item" arrived as "<em>_name, </em>_item".
 *
 * @param {string} text Text.
 * @returns {string} Safe text.
 */
function queryText(text) {
  return String(text).replaceAll(/[{}*]/g, (c) => `&#${c.codePointAt(0)};`);
}

/**
 * Builds the command a master's Create button sends for one target, with a
 * Roll20 prompt for each thing the master asks.
 *
 * @param {import('./forge.js').Master} master Master.
 * @param {object} target Target character.
 * @returns {{command?: string, blocked?: string}} The command, or the section the target has no rows in.
 */
export function createCommand(master, target) {
  const lang = getLang();
  const needs = requirements(master);
  const candidates = nameCandidates();
  let command = `${COMMAND} create --master ${refOf(master.character, master.row)} --to ${target.id}`;
  for (const { label, options } of needs.asks) {
    const list = options.length ? `|${options.map(queryText).join('|')}` : '';
    command += ` --a ${label}|?{${queryText(label)}${list}}`;
  }
  for (const { key, section } of needs.picks) {
    const rows = listRows(target.id, section);
    if (rows.length === 0) {
      return { blocked: section };
    }
    if (rows.length === 1) {
      // Roll20 shows a one-option query as a text box, so the only row is used.
      command += ` --p ${key}|${rows[0].id}`;
      continue;
    }
    const choices = rows
      .map((row) => `${escapeQueryLabel(rowName(row, candidates) || row.id)},${row.id}`)
      .join('|');
    const tag = key.includes('#') ? ` ${key.slice(key.indexOf('#'))}` : '';
    command += ` --p ${key}|?{${queryText(t('prompts.pick', lang, { section }))}${tag}|${choices}}`;
  }
  return { command };
}

/**
 * Builds the Create buttons of every master for one target, grouped by
 * section. Every section's buttons share one width and height.
 *
 * @param {import('./forge.js').Master[]} masters Masters.
 * @param {object} target Target character.
 * @returns {string} HTML.
 */
function masterButtons(masters, target) {
  const lang = getLang();
  const sections = new Map();
  for (const master of masters) {
    const { command, blocked } = createCommand(master, target);
    const details = buildSecondaryButton(
      t('buttons.details', lang),
      `${COMMAND} master --master ${refOf(master.character, master.row)}`
    );
    // A master that cannot make a row here keeps its Create slot free and says why.
    const create = blocked ? null : buildButton(t('buttons.create', lang), command);
    const noteHtml = blocked
      ? escapeForChat(t('messages.noRowsToPick', lang, { section: blocked }))
      : '';
    if (!sections.has(master.section)) {
      sections.set(master.section, []);
    }
    sections.get(master.section).push({ label: master.name, noteHtml, buttons: [create, details] });
  }
  const lines = rowButtonLines([...sections.values()].flat(), 2);
  const parts = [];
  for (const [section, rows] of sections) {
    parts.push(
      buildNote(t('labels.section', lang, { section })),
      buildButtonRows(rows, { columns: 2, lines })
    );
  }
  return parts.join('');
}

/**
 * Shows the main menu: the masters, with a Create button for each target.
 *
 * @param {string} playerId Who asked.
 * @param {object[]} targets Target characters (from --to or the selected tokens).
 * @returns {void}
 */
export function showMenu(playerId, targets) {
  const lang = getLang();
  const { character, masters } = listMasters();
  const body = [];
  if (!character) {
    body.push(
      `<div>${escapeForChat(t('messages.noTemplate', lang))}</div>`,
      buildButtonGrid(
        [buildButton(t('buttons.useSelected', lang), `${COMMAND} set template selected`)],
        1
      )
    );
  } else {
    body.push(buildRow(t('labels.template', lang), escapeForChat(character.get('name'))));
    if (masters.length === 0) {
      body.push(
        `<div>${escapeForChat(t('messages.noMasters', lang, { character: character.get('name'), prefix: getSettings().masterPrefix }))}</div>`
      );
    } else if (targets.length === 0) {
      body.push(
        `<div>${escapeForChat(t('messages.selectTarget', lang))}</div>`,
        buildButtonRows(
          masters.map((master) => ({
            label: `${master.name} (${master.section})`,
            buttons: [
              buildSecondaryButton(
                t('buttons.details', lang),
                `${COMMAND} master --master ${refOf(master.character, master.row)}`
              ),
            ],
          }))
        )
      );
    }
    for (const target of targets) {
      body.push(
        buildSectionLabel(t('labels.createOn', lang, { character: target.get('name') })),
        masterButtons(masters, target)
      );
    }
  }
  body.push(
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(t('buttons.rows', lang), `${COMMAND} rows`),
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
      buildSecondaryButton(t('buttons.refresh', lang), COMMAND),
      buildSecondaryButton(t('buttons.help', lang), `${COMMAND} help`),
    ])
  );
  whisper(playerId, SCRIPT_NAME, body);
}

/**
 * Shows one master: what it copies, what it asks, its options and its rows.
 *
 * @param {string} playerId Who asked.
 * @param {import('./forge.js').Master} master Master.
 * @returns {void}
 */
export function showMaster(playerId, master) {
  const lang = getLang();
  const ref = refOf(master.character, master.row);
  const needs = requirements(master);
  const skipped = skippedFields(master);
  const made = trackedRows(master);
  const list = (items) => (items.length ? escapeForChat(items.join(', ')) : '—');
  const body = [
    buildRow(t('labels.template', lang), escapeForChat(master.character.get('name'))),
    buildRow(t('labels.sectionName', lang), escapeForChat(master.section)),
    buildRow(t('labels.fieldsCopied', lang), String(masterFields(master).length)),
    buildRow(t('labels.rowsMade', lang), String(made.length)),
    buildSectionLabel(t('labels.asks', lang)),
    `<div>${t('labels.askList', lang)}: ${list(needs.asks.map((a) => a.label))}</div>`,
    `<div>${t('labels.pickList', lang)}: ${list(needs.picks.map((p) => p.key))}</div>`,
  ];
  if (needs.unknown.length) {
    body.push(
      `<div>${escapeForChat(t('messages.unknown', lang))} ${list(needs.unknown.map((u) => truncate(u, 40)))}</div>`
    );
  }
  body.push(
    buildSectionLabel(t('labels.naming', lang)),
    `<div>${escapeForChat(master.options.name)}</div>`
  );
  const nameButtons = [
    buildSecondaryButton(
      t('buttons.nameAsk', lang),
      `${COMMAND} master --master ${ref} --name ${DEFAULT_NAME_PATTERN}`
    ),
    ...needs.picks
      .filter((p) => !p.key.includes('#'))
      .map((p) =>
        buildSecondaryButton(
          t('buttons.nameFromPick', lang, { section: p.section }),
          `${COMMAND} master --master ${ref} --name %%pick:${p.section}|name%%`
        )
      ),
  ];
  body.push(
    buildButtonGrid(nameButtons, 1),
    buildSectionLabel(t('labels.calc', lang)),
    ...(Object.keys(master.options.calc).length
      ? Object.entries(master.options.calc).map(
          ([field, text]) =>
            `<div style="font-size:0.9em"><b>${escapeForChat(field)}</b>: ${escapeForChat(truncate(text, 120))}</div>`
        )
      : [buildNote(t('messages.calcNone', lang))]),
    buildSectionLabel(t('labels.once', lang)),
    `<div style="font-size:0.9em">${list(onceFields(master))}</div>`,
    buildNote(t(master.options.once ? 'messages.listOwn' : 'messages.onceDefault', lang)),
    buildSectionLabel(t('labels.skipped', lang)),
    `<div style="font-size:0.9em">${list(skipped)}</div>`,
    buildNote(t(master.options.skip ? 'messages.listOwn' : 'messages.skipDefault', lang)),
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(t('buttons.rows', lang), `${COMMAND} rows --master ${ref}`),
      buildSecondaryButton(
        t('buttons.preview', lang),
        `${COMMAND} reapply --master ${ref} --preview`
      ),
      buildButton(t('buttons.reapplyAll', lang), `${COMMAND} reapply --master ${ref}`),
      buildSecondaryButton(t('buttons.menu', lang), COMMAND),
    ])
  );
  whisper(playerId, t('titles.master', lang, { name: master.name }), body);
}

/**
 * Groups rows made from masters by the master they came from.
 *
 * @param {{tracking: object}[]} rows Tracked rows.
 * @returns {Map<string, object[]>} Rows by a title naming their master.
 */
function groupByMaster(rows) {
  const groups = new Map();
  for (const item of rows) {
    const ref = item.tracking.master;
    const key = `${ref.name} (${ref.character} · ${ref.section})`;
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(item);
  }
  return groups;
}

/**
 * Describes one line of the rows list: the row's name and its buttons.
 *
 * @param {{character: object, row: object, tracking: object}} item Tracked row.
 * @param {string[]} candidates Name fields.
 * @param {string} lang Language.
 * @returns {{label: string, buttons: Array<object|null>}} Row for buildButtonRows.
 */
function rowLine({ character, row, tracking }, candidates, lang) {
  const ref = refOf(character, row);
  const buttons = [
    buildSecondaryButton(t('buttons.reapply', lang), `${COMMAND} reapply --row ${ref}`),
    buildSecondaryButton(t('buttons.forget', lang), `${COMMAND} forget --row ${ref}`),
  ];
  // A linked row cannot be deleted by RowForge: its Delete slot stays free.
  const prompt = `?{${queryText(t('prompts.delete', lang))}|${t('prompts.no', lang)},no|${t('prompts.yes', lang)},yes}`;
  buttons.push(
    tracking.attached
      ? null
      : buildSecondaryButton(
          t('buttons.delete', lang),
          `${COMMAND} delete --row ${ref} --confirm ${prompt}`
        )
  );
  return { label: `${character.get('name')}: ${rowName(row, candidates) || row.id}`, buttons };
}

/**
 * Shows the rows made from masters, with their buttons.
 *
 * @param {string} playerId Who asked.
 * @param {import('./forge.js').Master} [master] Only this master's rows.
 * @returns {void}
 */
export function showRows(playerId, master) {
  const lang = getLang();
  const rows = trackedRows(master);
  const candidates = nameCandidates();
  const body = [];
  if (rows.length === 0) {
    body.push(`<div>${escapeForChat(t('messages.noRows', lang))}</div>`);
  }
  // Work out the rows first, so every group's buttons share one height.
  const groups = [];
  let shown = 0;
  for (const [title, items] of groupByMaster(rows)) {
    const room = Math.max(0, LIST_LIMIT - shown);
    const lines = items.slice(0, room).map((item) => rowLine(item, candidates, lang));
    groups.push({ title, gone: !masterOf(items[0].tracking), lines });
    shown += Math.min(room, items.length);
  }
  const height = rowButtonLines(
    groups.flatMap((g) => g.lines),
    3
  );
  for (const { title, gone, lines } of groups) {
    body.push(buildSectionLabel(title));
    if (gone) {
      body.push(buildNote(t('messages.masterGone', lang)));
    }
    if (lines.length > 0) {
      body.push(buildButtonRows(lines, { columns: 3, lines: height }));
    }
  }
  if (rows.length > shown) {
    body.push(
      `<div>${escapeForChat(t('messages.more', lang, { count: rows.length - shown }))}</div>`
    );
  }
  body.push(
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(t('buttons.previewAll', lang), `${COMMAND} reapply --all --preview`),
      buildSecondaryButton(t('buttons.menu', lang), COMMAND),
    ])
  );
  whisper(playerId, t('titles.rows', lang), body);
}

/**
 * Writes a setting's value for a person to read.
 *
 * @param {string} key Setting name.
 * @param {*} value Its value.
 * @param {string} lang Language.
 * @returns {string} Text.
 */
export function settingText(key, value, lang) {
  if (BOOLEAN_SETTINGS.includes(key)) {
    return t(`settings.${key}.options.${value ? 'on' : 'off'}`, lang);
  }
  return toText(value) || '—';
}

/**
 * Builds the command a setting's Change button sends, with a Roll20 prompt
 * for the new value: On or Off for a setting that is on or off, otherwise a
 * text box holding the value now.
 *
 * @param {string} key Setting name.
 * @param {*} value Its value now.
 * @param {string} label Its label.
 * @param {string} lang Language.
 * @returns {string} Chat command.
 */
function settingCommand(key, value, label, lang) {
  if (BOOLEAN_SETTINGS.includes(key)) {
    const option = (c) => `${settingText(key, c === 'on', lang)},${c}`;
    return `${COMMAND} set ${key} ?{${queryText(label)}|${option('on')}|${option('off')}}`;
  }
  return `${COMMAND} set ${key} ?{${queryText(label)}|${queryText(value)}}`;
}

/**
 * Shows the settings.
 *
 * @param {string} playerId Who asked.
 * @returns {void}
 */
export function showSettings(playerId) {
  const lang = getLang();
  const settings = getSettings();
  const rows = Object.keys(DEFAULT_SETTINGS)
    .filter((k) => k !== 'language')
    .map((key) => {
      const label = t(`settings.${key}.label`, lang);
      return {
        label: `${label}: ${settingText(key, settings[key], lang)}`,
        noteHtml: escapeForChat(t(`settings.${key}.help`, lang)),
        buttons: [
          buildSecondaryButton(
            t('buttons.change', lang),
            settingCommand(key, settings[key], label, lang)
          ),
        ],
      };
    });
  const body = [buildButtonRows(rows)];
  body.push(
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(t('buttons.useSelectedShort', lang), `${COMMAND} set template selected`),
      buildSecondaryButton(t('buttons.menu', lang), COMMAND),
    ])
  );
  whisper(playerId, t('titles.settings', lang), body);
}

// A command in the help card sets its own colours, so Roll20's light theme does
// not draw it as red text on a white box.
const CODE_STYLE = `background:${COLOR_HEADER_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BORDER};border-radius:3px;padding:0 3px`;

/**
 * Shows the list of commands and where the Help handout is.
 *
 * @param {string} playerId Who asked.
 * @returns {void}
 */
export function showHelp(playerId) {
  const lang = getLang();
  const lines = COMMAND_LIST.map(([cmd, key]) => {
    const usage = escapeForChat(`${COMMAND} ${cmd}`.trim());
    const text = escapeForChat(t(`help.${key}`, lang));
    return `<div style="margin:2px 0"><code style="${CODE_STYLE}">${usage}</code><br><span style="font-size:0.85em">${text}</span></div>`;
  });
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const link = handout
    ? buildButtonGrid(
        [
          buildButton(
            t('buttons.openHelp', lang),
            `http://journal.roll20.net/handout/${handout.id}`
          ),
        ],
        1
      )
    : '';
  whisper(playerId, t('titles.help', lang), [
    `<div>${escapeForChat(t('messages.refHint', lang))}</div>`,
    buildDivider(),
    ...lines,
    link,
  ]);
}
