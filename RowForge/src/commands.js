// Chat commands: the one command word and its sub-commands.

import {
  buildButton,
  buildButtonGrid,
  buildNote,
  buildSecondaryButton,
  whisper,
  whisperError,
} from './chat.js';
import { API_PLAYER_ID, COMMAND, DEFAULT_SETTINGS, SCRIPT_NAME } from './constants.js';
import {
  adoptRow,
  attachRow,
  createRow,
  deleteRow,
  forgetRow,
  nameCandidates,
  reapplyRow,
  readTracking,
  resolveMaster,
  resolveRow,
  storeCalcs,
  trackedRows,
  writeMasterOptions,
} from './forge.js';
import { t } from './i18n.js';
import { installHandouts } from './journals.js';
import {
  refOf,
  settingText,
  showHelp,
  showMaster,
  showMenu,
  showRows,
  showSettings,
} from './menu.js';
import { findCharacter, rowName, selectedCharacters } from './sheet.js';
import { getLang, getSettings, setSetting } from './state.js';
import { escapeForChat, splitList, toText } from './utils.js';

/**
 * Splits a flag value at its first bar.
 *
 * @param {string} value Flag value.
 * @returns {[string, string]|null} The text before and after the bar, or null when no text comes before one.
 */
function splitAtBar(value) {
  const bar = value.indexOf('|');
  return bar > 0 ? [value.slice(0, bar), value.slice(bar + 1)] : null;
}

// Flags that may be given many times, each gathered into its own record.
const FLAG_READERS = {
  a: (parsed, value) => {
    const parts = splitAtBar(value);
    if (parts) {
      parsed.ask[parts[0].trim()] = parts[1];
    }
  },
  p: (parsed, value) => {
    const parts = splitAtBar(value);
    if (parts) {
      parsed.pick[parts[0].trim().toLowerCase()] = parts[1].trim();
    }
  },
  calc: (parsed, value) => {
    const parts = splitAtBar(value);
    const field = parts?.[0].trim();
    if (parts && /^[\w-]+$/.test(field)) {
      parsed.calc[field] = parts[1].trim();
    } else {
      parsed.badCalc = true;
    }
  },
};

/**
 * Splits a command line into words and --flags. A flag's value runs to the
 * next " --", so values can hold spaces. --a (an answer), --p (a chosen row)
 * and --calc (a field the master works out) may be given many times, each as
 * key|value.
 *
 * @param {string} content Message text.
 * @returns {{command: string, words: string[], flags: Record<string, string>, ask: Record<string, string>, pick: Record<string, string>, calc: Record<string, string>, badCalc: boolean}} Parts.
 */
export function parseCommand(content) {
  // Split at "--" after a space; each value is trimmed, so extra spaces do not matter.
  const [head, ...rest] = String(content ?? '').split(/\s--/);
  const words = head.trim().split(/\s+/);
  const parsed = {
    command: (words.shift() || '').toLowerCase(),
    words,
    flags: {},
    ask: {},
    pick: {},
    calc: {},
    badCalc: false,
  };
  for (const part of rest) {
    const space = part.search(/\s/);
    const name = (space < 0 ? part : part.slice(0, space)).toLowerCase();
    const value = space < 0 ? '' : part.slice(space + 1).trim();
    if (Object.hasOwn(FLAG_READERS, name)) {
      FLAG_READERS[name](parsed, value);
    } else if (name) {
      parsed.flags[name] = value;
    }
  }
  return parsed;
}

/**
 * Turns what a placeholder lacked ("ask:Range", "pick:bombs") into words.
 *
 * @param {string[]} missing What had no answer.
 * @returns {string} A list for a message.
 */
function describeMissing(missing) {
  return missing.map((m) => m.replace(/^ask:/, '--a ').replace(/^pick:/, '--p ')).join(', ');
}

/**
 * Whispers why something could not be done.
 *
 * @param {object} msg Chat message.
 * @param {{error?: string, missing?: string[], badPicks?: string[]}} result A failed result.
 * @param {Record<string, string>} [vars] Extra words for the message.
 * @returns {void}
 */
function explain(msg, result, vars = {}) {
  const lang = getLang();
  const all = {
    missing: describeMissing(result.missing || []),
    picks: (result.badPicks || []).join(', '),
    problems: (result.problems || []).join('; '),
    command: COMMAND,
    ...vars,
  };
  const key = `errors.${result.error}`;
  const hintKey = `${key}Hint`;
  const hint = t(hintKey, lang, all);
  whisperError(msg.playerid, t(key, lang, all), hint === hintKey ? undefined : hint);
}

/**
 * Finds the master a command names, whispering the reason when it cannot.
 *
 * @param {object} msg Chat message.
 * @param {string} ref Master reference.
 * @returns {import('./forge.js').Master|null} Master.
 */
function masterFor(msg, ref) {
  const found = resolveMaster(ref);
  if (found.error) {
    explain(msg, { error: found.error === 'noRow' ? 'noMaster' : found.error });
    return null;
  }
  return found.master;
}

/**
 * Finds the row a command names, whispering the reason when it cannot.
 *
 * @param {object} msg Chat message.
 * @param {string} ref Row reference.
 * @returns {{character: object, row: object}|null} The row and its character.
 */
function rowFor(msg, ref) {
  const found = resolveRow(ref);
  if (found.error) {
    explain(msg, found);
    return null;
  }
  return found;
}

/**
 * Works out which characters a command is for: --to, or the selected tokens.
 *
 * @param {object} msg Chat message.
 * @param {Record<string, string>} flags Flags.
 * @returns {object[]|null} Characters, or null when --to named one that does not exist.
 */
function targetsFor(msg, flags) {
  if (!toText(flags.to)) {
    return selectedCharacters(msg);
  }
  const character = findCharacter(flags.to);
  if (!character) {
    explain(msg, { error: 'noCharacter' });
    return null;
  }
  return [character];
}

/**
 * Handles `create`: makes a row from a master on each target.
 *
 * @param {object} msg Chat message.
 * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
 * @returns {void}
 */
function handleCreate(msg, parsed) {
  const lang = getLang();
  const master = masterFor(msg, parsed.flags.master);
  const targets = master && targetsFor(msg, parsed.flags);
  if (!targets) {
    return;
  }
  if (targets.length === 0) {
    explain(msg, { error: 'noTarget' });
    return;
  }
  for (const target of targets) {
    const result = createRow(master, target, {
      name: parsed.flags.name,
      ask: parsed.ask,
      pick: parsed.pick,
    });
    if (!result.ok) {
      explain(msg, result, { character: target.get('name') });
      continue;
    }
    const ref = `${target.id}|${master.section}|${result.rowId}`;
    const vars = {
      name: escapeForChat(result.name),
      character: escapeForChat(target.get('name')),
      master: escapeForChat(master.name),
      count: result.written,
    };
    const body = [`<div>${t('messages.created', lang, vars)}</div>`];
    if (result.unknown.length) {
      body.push(buildNote(`${t('messages.unknown', lang)} ${result.unknown.join(', ')}`));
    }
    body.push(
      buildButtonGrid([
        buildSecondaryButton(
          t('buttons.undo', lang),
          `${COMMAND} delete --row ${ref} --confirm yes`
        ),
        buildSecondaryButton(t('buttons.menu', lang), `${COMMAND} masters --to ${target.id}`),
      ])
    );
    whisper(msg.playerid, t('titles.created', lang), body);
  }
}

/**
 * Works out which rows a re-apply is for, and the flags that name them again.
 *
 * @param {object} msg Chat message.
 * @param {Record<string, string>} flags Flags.
 * @returns {{rows: {character: object, row: object}[], again: string}|null} The rows, or null when the command could not name them (already explained).
 */
function reapplyTargets(msg, flags) {
  if (toText(flags.row)) {
    const found = rowFor(msg, flags.row);
    return found && { rows: [found], again: `--row ${refOf(found.character, found.row)}` };
  }
  if (toText(flags.master)) {
    const master = masterFor(msg, flags.master);
    return (
      master && {
        rows: trackedRows(master),
        again: `--master ${refOf(master.character, master.row)}`,
      }
    );
  }
  if ('all' in flags) {
    return { rows: trackedRows(), again: '--all' };
  }
  explain(msg, { error: 'reapplyWhat' });
  return null;
}

/**
 * Describes what a re-apply did (or would do) to one row.
 *
 * @param {object} result What reapplyRow returned.
 * @param {string} label The row's name, as HTML.
 * @param {boolean} preview Whether nothing was written.
 * @param {string} lang Language.
 * @returns {string} HTML.
 */
function reapplyLine(result, label, preview, lang) {
  if (!result.ok) {
    const reason = t(`errors.${result.error}`, lang, {
      missing: describeMissing(result.missing || []),
      problems: (result.problems || []).join('; '),
      command: COMMAND,
    });
    return `<div>${label}<br>${escapeForChat(reason)}</div>`;
  }
  const parts = [];
  if (result.written.length) {
    const said = t(preview ? 'messages.wouldChange' : 'messages.changed', lang, {
      count: result.written.length,
    });
    parts.push(`${said}: ${escapeForChat(result.written.join(', '))}`);
  }
  if (result.kept.length) {
    const said = t('messages.kept', lang, { count: result.kept.length });
    parts.push(`${said}: ${escapeForChat(result.kept.join(', '))}`);
  }
  if (parts.length === 0) {
    parts.push(t('messages.upToDate', lang));
  }
  return `<div style="margin:3px 0">${label}<br>${parts.join('<br>')}</div>`;
}

/**
 * Handles `reapply`: pushes masters to the rows made from them.
 *
 * @param {object} msg Chat message.
 * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
 * @returns {void}
 */
function handleReapply(msg, parsed) {
  const lang = getLang();
  const { flags } = parsed;
  const preview = 'preview' in flags;
  const force = 'force' in flags;
  const targets = reapplyTargets(msg, flags);
  if (!targets) {
    return;
  }
  const { rows, again } = targets;
  if (rows.length === 0) {
    whisper(msg.playerid, t('titles.reapply', lang), `<div>${t('messages.noRows', lang)}</div>`);
    return;
  }
  const candidates = nameCandidates();
  const lines = [];
  let anyKept = false;
  let anyWritten = false;
  for (const { character, row } of rows) {
    const result = reapplyRow(character, row, { preview, force });
    const name = result.name || rowName(row, candidates) || row.id;
    const label = `<b>${escapeForChat(character.get('name'))}: ${escapeForChat(name)}</b>`;
    lines.push(reapplyLine(result, label, preview, lang));
    anyKept = anyKept || (result.ok && result.kept.length > 0);
    anyWritten = anyWritten || (result.ok && result.written.length > 0);
  }
  const buttons = [];
  if (preview && anyWritten) {
    buttons.push(buildButton(t('buttons.reapplyNow', lang), `${COMMAND} reapply ${again}`));
  }
  if (anyKept) {
    const tail = preview ? ' --preview' : '';
    buttons.push(
      buildSecondaryButton(
        t('buttons.overwrite', lang),
        `${COMMAND} reapply ${again} --force${tail}`
      )
    );
    lines.push(buildNote(t('messages.keptHint', lang)));
  }
  whisper(msg.playerid, t(preview ? 'titles.preview' : 'titles.reapply', lang), [
    ...lines,
    buildButtonGrid(buttons),
  ]);
}

/**
 * Reads the master's two field lists from --skip and --once: "default" goes
 * back to the setting, "none" empties the list.
 *
 * @param {Record<string, string>} flags Flags.
 * @param {object} changes Changes to the master's options; filled in here.
 * @returns {boolean} False when a list holds a name that is not a field name or pattern.
 */
function readFieldLists(flags, changes) {
  for (const key of ['skip', 'once'].filter((k) => k in flags)) {
    const text = toText(flags[key]).toLowerCase();
    if (text === 'default' || text === '') {
      changes[key] = null;
    } else if (text === 'none') {
      changes[key] = [];
    } else {
      const items = splitList(flags[key]);
      if (!items.every((item) => /^[\w*-]+$/.test(item))) {
        return false;
      }
      changes[key] = items;
    }
  }
  return true;
}

/**
 * Works out the master's new calculations: copied from another master, set
 * one at a time (an empty text removes one).
 *
 * @param {object} msg Chat message.
 * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
 * @param {import('./forge.js').Master} master Master.
 * @returns {{ok: boolean, calc?: Record<string, string>|null}} The new map (null for no change), or not ok when --calc-from named no master (already explained).
 */
function readCalcChanges(msg, parsed, master) {
  let calc = null;
  if (toText(parsed.flags['calc-from'])) {
    const from = masterFor(msg, parsed.flags['calc-from']);
    if (!from) {
      return { ok: false };
    }
    calc = { ...from.options.calc };
  }
  for (const [field, text] of Object.entries(parsed.calc)) {
    calc = calc || { ...master.options.calc };
    const known = Object.keys(calc).find((k) => k.toLowerCase() === field.toLowerCase());
    if (known) {
      delete calc[known];
    }
    if (text) {
      calc[field] = text;
    }
  }
  return { ok: true, calc };
}

/**
 * Handles `master`: shows a master, or changes its options.
 *
 * @param {object} msg Chat message.
 * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
 * @returns {void}
 */
function handleMaster(msg, parsed) {
  const master = masterFor(msg, parsed.flags.master);
  if (!master) {
    return;
  }
  const changes = {};
  if (toText(parsed.flags.name)) {
    changes.name = toText(parsed.flags.name);
  }
  if (!readFieldLists(parsed.flags, changes)) {
    explain(msg, { error: 'badSkip' });
    return;
  }
  // Fields the master works out: copied from another master, set one at a
  // time, or moved out of the row's own fields (--calc-store).
  if (parsed.badCalc) {
    explain(msg, { error: 'badCalcOption' }, { command: COMMAND });
    return;
  }
  const { ok, calc } = readCalcChanges(msg, parsed, master);
  if (!ok) {
    return;
  }
  if (calc) {
    changes.calc = calc;
  }
  if (Object.keys(changes).length) {
    writeMasterOptions(master, changes);
  }
  if ('calc-store' in parsed.flags) {
    storeCalcs(master);
  }
  showMaster(msg.playerid, master);
}

/**
 * Handles `adopt`: turns an existing row into a master.
 *
 * @param {object} msg Chat message.
 * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
 * @returns {void}
 */
function handleAdopt(msg, parsed) {
  const lang = getLang();
  const source = rowFor(msg, parsed.flags.row);
  if (!source) {
    return;
  }
  const template = findCharacter(parsed.flags.to) || findCharacter(getSettings().template);
  if (!template) {
    explain(msg, { error: 'noTemplate' });
    return;
  }
  const name = toText(parsed.flags.as);
  if (!name) {
    explain(msg, { error: 'noAs' });
    return;
  }
  const result = adoptRow(
    source.character,
    source.row,
    template,
    name,
    splitList(parsed.flags.link)
  );
  if (!result.ok) {
    explain(msg, result, { name });
    return;
  }
  const { report } = result;
  const linked = Object.entries(report.linked)
    .map(([section, count]) => `${section} × ${count}`)
    .join(', ');
  const body = [
    `<div>${t('messages.adopted', lang, {
      name: escapeForChat(name),
      character: escapeForChat(template.get('name')),
      count: report.copied,
    })}</div>`,
    `<div>${t('messages.adoptSelf', lang, { count: report.self })}</div>`,
    `<div>${t('messages.adoptLinked', lang, { list: escapeForChat(linked || '—') })}</div>`,
  ];
  if (report.left.length) {
    body.push(
      `<div>${t('messages.adoptLeft', lang)} ${escapeForChat(report.left.join(', '))}</div>`
    );
  }
  body.push(
    buildButtonGrid(
      [
        buildButton(
          t('buttons.details', lang),
          `${COMMAND} master --master ${refOf(result.master.character, result.master.row)}`
        ),
      ],
      1
    )
  );
  whisper(msg.playerid, t('titles.adopted', lang), body);
}

/**
 * Handles `attach`, `forget` and `delete`, which each act on one row.
 *
 * @param {object} msg Chat message.
 * @param {string} sub Sub-command.
 * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
 * @returns {void}
 */
function handleRowAction(msg, sub, parsed) {
  const lang = getLang();
  const found = rowFor(msg, parsed.flags.row);
  if (!found) {
    return;
  }
  const { character, row } = found;
  const vars = {
    name: escapeForChat(rowName(row, nameCandidates()) || row.id),
    character: escapeForChat(character.get('name')),
  };
  if (sub === 'attach') {
    const master = masterFor(msg, parsed.flags.master);
    if (!master) {
      return;
    }
    const result = attachRow(master, character, row, { ask: parsed.ask, pick: parsed.pick });
    if (!result.ok) {
      explain(msg, result, vars);
      return;
    }
    const ref = refOf(character, row);
    whisper(msg.playerid, SCRIPT_NAME, [
      `<div>${t('messages.attached', lang, { ...vars, master: escapeForChat(master.name) })}</div>`,
      buildButtonGrid(
        [buildButton(t('buttons.preview', lang), `${COMMAND} reapply --row ${ref} --preview`)],
        1
      ),
    ]);
    return;
  }
  if (sub === 'forget') {
    const done = forgetRow(character, row);
    whisper(
      msg.playerid,
      SCRIPT_NAME,
      `<div>${t(done ? 'messages.forgotten' : 'errors.notTracked', lang, vars)}</div>`
    );
    return;
  }
  if (toText(parsed.flags.confirm).toLowerCase() !== 'yes') {
    if (readTracking(row)) {
      whisper(msg.playerid, SCRIPT_NAME, `<div>${t('messages.notDeleted', lang, vars)}</div>`);
    } else {
      explain(msg, { error: 'notTracked' });
    }
    return;
  }
  const result = deleteRow(character, row);
  if (!result.ok) {
    explain(msg, result, vars);
    return;
  }
  whisper(msg.playerid, SCRIPT_NAME, `<div>${t('messages.deleted', lang, vars)}</div>`);
}

/**
 * Handles `set`: changes a setting.
 *
 * @param {object} msg Chat message.
 * @param {string[]} words Words after the sub-command.
 * @returns {void}
 */
function handleSet(msg, words) {
  const lang = getLang();
  const key = Object.keys(DEFAULT_SETTINGS).find(
    (k) => k.toLowerCase() === toText(words[0]).toLowerCase()
  );
  let value = words.slice(1).join(' ');
  if (!key) {
    explain(msg, { error: 'badSetting' }, { settings: Object.keys(DEFAULT_SETTINGS).join(', ') });
    return;
  }
  if (key === 'template') {
    const character =
      value.toLowerCase() === 'selected' ? selectedCharacters(msg)[0] : findCharacter(value);
    if (!character && value !== '') {
      explain(msg, { error: value.toLowerCase() === 'selected' ? 'noTarget' : 'noCharacter' });
      return;
    }
    value = character ? character.get('name') : '';
  }
  if (!setSetting(key, value)) {
    explain(msg, { error: 'badValue' }, { setting: key });
    return;
  }
  whisper(
    msg.playerid,
    SCRIPT_NAME,
    `<div>${t('messages.settingSaved', lang, {
      setting: escapeForChat(t(`settings.${key}.label`, lang)),
      value: escapeForChat(settingText(key, getSettings()[key], lang)),
    })}</div>`
  );
  if (key === 'language') {
    installHandouts();
  }
  showSettings(msg.playerid);
}

/**
 * Handles a chat message.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
export function handleChat(msg) {
  if (msg.type !== 'api') {
    return;
  }
  const parsed = parseCommand(msg.content);
  if (parsed.command !== COMMAND) {
    return;
  }
  // The GM, or another Mod sending the command.
  if (msg.playerid !== API_PLAYER_ID && !playerIsGM(msg.playerid)) {
    whisperError(msg.playerid, t('errors.gmOnly', getLang()));
    return;
  }
  const sub = (parsed.words.shift() || '').toLowerCase();
  switch (sub) {
    case '':
    case 'menu':
    case 'masters': {
      const targets = targetsFor(msg, parsed.flags);
      if (targets) {
        showMenu(msg.playerid, targets);
      }
      break;
    }
    case 'master':
      handleMaster(msg, parsed);
      break;
    case 'create':
      handleCreate(msg, parsed);
      break;
    case 'rows':
    case 'list': {
      const master = toText(parsed.flags.master) ? masterFor(msg, parsed.flags.master) : undefined;
      if (master !== null) {
        showRows(msg.playerid, master);
      }
      break;
    }
    case 'reapply':
      handleReapply(msg, parsed);
      break;
    case 'adopt':
      handleAdopt(msg, parsed);
      break;
    case 'attach':
    case 'forget':
    case 'delete':
      handleRowAction(msg, sub, parsed);
      break;
    case 'settings':
      showSettings(msg.playerid);
      break;
    case 'set':
      handleSet(msg, parsed.words);
      break;
    case 'help':
      showHelp(msg.playerid);
      break;
    default:
      explain(msg, { error: 'unknownCommand' }, { sub: escapeForChat(sub) });
  }
}
