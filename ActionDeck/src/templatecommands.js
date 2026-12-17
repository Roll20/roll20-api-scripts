// Row templates in chat: `!actiondeck templates`, `!actiondeck template ...`
// and their menus. What they do to sheets is in templates.js.

import {
  buildButton,
  buildButtonGrid,
  buildDivider,
  buildRow,
  buildSecondaryButton,
  buildSectionLabel,
  whisper,
  whisperError,
} from './chat.js';
import { COMMAND, ENTRY_KIND, TEMPLATE_DEFAULT_NAME, TEMPLATE_LIST_LIMIT } from './constants.js';
import { addRowEntry } from './deck.js';
import { t } from './i18n.js';
import { packFor } from './packs.js';
import { drawDeck } from './render.js';
import { findCharacter, listRows, selectedCharacters } from './sheet.js';
import { getDeck, getLang, getSettings, setSetting } from './state.js';
import {
  adoptRow,
  createRow,
  deleteRow,
  listMasters,
  masterFields,
  masterOf,
  readTracking,
  reapplyRow,
  requirements,
  resolveMaster,
  resolveRow,
  onceFields,
  skippedFields,
  storeCalcs,
  templateCharacter,
  templateRowName,
  trackedRows,
  writeMasterOptions,
} from './templates.js';
import { escapeForChat, escapeQueryLabel, splitList, toText, truncate } from './utils.js';

const tr = (key, vars) => t(`templates.${key}`, getLang(), vars);

/**
 * Writes a row reference by IDs, for use in a button.
 *
 * @param {object} character Roll20 character.
 * @param {{section: string, id: string}} row Row.
 * @returns {string} "characterId|section|rowId".
 */
function refOf(character, row) {
  return `${character.id}|${row.section}|${row.id}`;
}

/**
 * Makes text safe inside a roll query that sits in a button link. Braces
 * would end the query. A colon straight after a word ("fire:2") would make
 * Roll20 drop the whole button, because it reads the link as an address of a
 * kind it does not know. Roll20 turns the entities back when the query runs.
 *
 * @param {string} text Text.
 * @returns {string} Safe text.
 */
function queryText(text) {
  return String(text).replaceAll(/[{}:]/g, (c) => `&#${c.codePointAt(0)};`);
}

/**
 * Makes a label or key safe outside a query in a button link, where only the
 * colon matters. The command reads it back with plainKey().
 *
 * @param {string} text Text.
 * @returns {string} Safe text.
 */
function linkKey(text) {
  return String(text).replaceAll(':', '&#58;');
}

/**
 * Turns the answers of a command back into what the master calls them.
 *
 * @param {Record<string, string>} record Answers by label, as sent.
 * @returns {Record<string, string>} Answers by label, as written in the master.
 */
function plainKeys(record) {
  return Object.fromEntries(
    Object.entries(record || {}).map(([key, value]) => [key.replaceAll('&#58;', ':'), value])
  );
}

/**
 * Turns what a placeholder lacked ("ask:Range", "pick:bombs") into the flags
 * that give it.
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
  // whisperError makes the text safe for chat itself.
  whisperError(
    msg.playerid,
    tr(`errors.${result.error}`, {
      missing: describeMissing(result.missing || []),
      picks: (result.badPicks || []).join(', '),
      problems: (result.problems || []).join('; '),
      command: COMMAND,
      ...vars,
    })
  );
}

/**
 * Finds the master a command names, whispering the reason when it cannot.
 *
 * @param {object} msg Chat message.
 * @param {string} ref Master reference.
 * @returns {import('./templates.js').Master|null} Master.
 */
function masterFor(msg, ref) {
  const found = resolveMaster(ref);
  if (found.error) {
    explain(msg, found);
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
 * Says whether a new row in a section can be given a deck button: the
 * character has a deck and its pack knows the section.
 *
 * @param {string} charId Character ID.
 * @param {string} section Section name.
 * @returns {boolean} True when it can.
 */
function canJoinDeck(charId, section) {
  return !!getDeck(charId) && !!packFor(charId).sections?.[section];
}

/**
 * Builds the command a master's Create button sends for one target, with a
 * Roll20 prompt for each thing the master asks.
 *
 * @param {import('./templates.js').Master} master Master.
 * @param {object} target Target character.
 * @returns {{command?: string, blocked?: string}} The command, or the section the target has no rows in.
 */
export function createCommand(master, target) {
  const needs = requirements(master);
  let command = `${COMMAND} template create --master ${refOf(master.character, master.row)} --to ${target.id}`;
  for (const { label, options } of needs.asks) {
    const list = options.length ? `|${options.map(queryText).join('|')}` : '';
    command += ` --a ${linkKey(label)}|?{${queryText(label)}${list}}`;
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
      .map(
        (row) =>
          `${queryText(escapeQueryLabel(templateRowName(target.id, row) || row.id))},${row.id}`
      )
      .join('|');
    const tag = key.includes('#') ? ` ${key.slice(key.indexOf('#'))}` : '';
    command += ` --p ${key}|?{${queryText(tr('promptPick', { section }))}${tag}|${choices}}`;
  }
  if (canJoinDeck(target.id, master.section)) {
    command += ` --deck ?{${tr('promptDeck')}|${tr('yes')},yes|${tr('no')},no}`;
  }
  return { command };
}

/**
 * The row templates menu when no template character is set: how to set one.
 *
 * @returns {string[]} Parts.
 */
function noHolderBody() {
  return [
    `<div>${escapeForChat(tr('noCharacter'))}</div>`,
    buildButtonGrid(
      [
        buildButton(tr('useSelected'), `${COMMAND} template character selected`),
        buildSecondaryButton(
          tr('nameIt'),
          `${COMMAND} template character ?{${tr('promptCharacter')}}`
        ),
      ],
      1
    ),
  ];
}

/**
 * The Details button of a master.
 *
 * @param {import('./templates.js').Master} master The master.
 * @returns {string} Button.
 */
function detailsButton(master) {
  return buildSecondaryButton(
    tr('details'),
    `${COMMAND} template master --master ${refOf(master.character, master.row)}`
  );
}

/**
 * One master's row in the Create list for a target character.
 *
 * @param {import('./templates.js').Master} master The master.
 * @param {object} target Target character.
 * @returns {string} Row.
 */
function createRowLine(master, target) {
  const { command, blocked } = createCommand(master, target);
  let action;
  if (blocked) {
    const why = escapeForChat(tr('noRowsToPick', { section: blocked }));
    action = `<span style="font-size:0.85em">${why}</span>`;
  } else {
    action = buildButton(tr('create'), command);
  }
  return buildRow(`${master.name} (${master.section})`, [action, detailsButton(master)]);
}

/**
 * The row templates menu when a template character is set: its masters, and
 * a Create button for each target character.
 *
 * @param {object} character The template character.
 * @param {import('./templates.js').Master[]} masters Its masters.
 * @param {object[]} targets Target characters.
 * @returns {string[]} Parts.
 */
function mastersBody(character, masters, targets) {
  const body = [buildRow(tr('holder'), escapeForChat(character.get('name')))];
  if (masters.length === 0) {
    const vars = { character: character.get('name'), prefix: getSettings().masterPrefix };
    body.push(`<div>${escapeForChat(tr('noMasters', vars))}</div>`);
  } else if (targets.length === 0) {
    body.push(`<div>${escapeForChat(tr('selectTarget'))}</div>`);
  }
  if (targets.length === 0) {
    for (const master of masters) {
      body.push(buildRow(`${master.name} (${master.section})`, detailsButton(master)));
    }
  }
  for (const target of targets) {
    body.push(
      buildSectionLabel(tr('createOn', { character: target.get('name') })),
      ...masters.map((master) => createRowLine(master, target))
    );
  }
  return body;
}

/**
 * Shows the row templates menu: the masters, with a Create button for each
 * target character.
 *
 * @param {string} playerId Who asked.
 * @param {object[]} targets Target characters.
 * @returns {void}
 */
export function showTemplates(playerId, targets) {
  const { character, masters } = listMasters();
  const body = character ? mastersBody(character, masters, targets) : noHolderBody();
  body.push(
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(tr('rowsMade'), `${COMMAND} template rows`),
      buildSecondaryButton(tr('menu'), COMMAND),
    ])
  );
  whisper(playerId, tr('title'), body);
}

/**
 * Shows one master: what it copies, what it asks, how rows are named and the
 * rows made from it.
 *
 * @param {string} playerId Who asked.
 * @param {import('./templates.js').Master} master Master.
 * @returns {void}
 */
function showMaster(playerId, master) {
  const ref = refOf(master.character, master.row);
  const needs = requirements(master);
  const list = (items) => (items.length ? escapeForChat(items.join(', ')) : '—');
  const body = [
    buildRow(tr('holder'), escapeForChat(master.character.get('name'))),
    buildRow(tr('section'), escapeForChat(master.section)),
    buildRow(tr('fieldsCopied'), String(masterFields(master).length)),
    buildRow(tr('rowsMade'), String(trackedRows(master).length)),
    buildSectionLabel(tr('asks')),
    `<div>${escapeForChat(tr('askList'))}: ${list(needs.asks.map((a) => a.label))}</div>`,
    `<div>${escapeForChat(tr('pickList'))}: ${list(needs.picks.map((p) => p.key))}</div>`,
  ];
  if (needs.unknown.length) {
    body.push(
      `<div>${escapeForChat(tr('unknown'))} ${list(needs.unknown.map((u) => truncate(u, 40)))}</div>`
    );
  }
  body.push(
    buildSectionLabel(tr('naming')),
    `<div>${escapeForChat(master.options.name)}</div>`,
    buildButtonGrid(
      [
        buildSecondaryButton(
          tr('nameAsk'),
          `${COMMAND} template master --master ${ref} --name ask`
        ),
        ...needs.picks
          .filter((p) => !p.key.includes('#'))
          .map((p) =>
            buildSecondaryButton(
              tr('nameFromPick', { section: p.section }),
              `${COMMAND} template master --master ${ref} --name from ${p.section}`
            )
          ),
      ],
      1
    ),
    buildSectionLabel(tr('calc')),
    ...(Object.keys(master.options.calc).length
      ? Object.entries(master.options.calc).map(
          ([field, text]) =>
            `<div style="font-size:0.9em"><b>${escapeForChat(field)}</b>: ${escapeForChat(truncate(text, 120))}</div>`
        )
      : [`<div style="font-size:0.85em">${escapeForChat(tr('calcNone'))}</div>`]),
    buildSectionLabel(tr('once')),
    `<div style="font-size:0.9em">${list(onceFields(master))}</div>`,
    `<div style="font-size:0.85em">${escapeForChat(tr(master.options.once ? 'onceOwn' : 'onceUsual'))}</div>`,
    buildSectionLabel(tr('skipped')),
    `<div style="font-size:0.9em">${list(skippedFields(master))}</div>`,
    `<div style="font-size:0.85em">${escapeForChat(tr(master.options.skip ? 'skipOwn' : 'skipUsual'))}</div>`,
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(tr('rowsMade'), `${COMMAND} template rows --master ${ref}`),
      buildSecondaryButton(tr('preview'), `${COMMAND} template reapply --master ${ref} --preview`),
      buildButton(tr('reapplyAll'), `${COMMAND} template reapply --master ${ref}`),
      buildSecondaryButton(tr('back'), `${COMMAND} templates`),
    ])
  );
  whisper(playerId, tr('masterTitle', { name: master.name }), body);
}

/**
 * Groups rows made from masters by the master they came from.
 *
 * @param {object[]} rows Rows with their tracking.
 * @returns {Map<string, object[]>} Rows by a title naming the master.
 */
function groupByMaster(rows) {
  const groups = new Map();
  for (const item of rows) {
    const from = item.tracking.master;
    const key = `${from.name} (${from.character} · ${from.section})`;
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(item);
  }
  return groups;
}

/**
 * One row made from a master, with its Re-apply and Delete buttons.
 *
 * @param {{character: object, row: object, tracking: object}} item The row.
 * @returns {string} Row.
 */
function trackedRowLine({ character, row, tracking }) {
  const ref = refOf(character, row);
  const buttons = [buildSecondaryButton(tr('reapply'), `${COMMAND} template reapply --row ${ref}`)];
  // Rows only linked to a master are never deleted.
  if (!tracking.attached) {
    const confirm = `?{${tr('promptDelete')}|${tr('no')},no|${tr('yes')},yes}`;
    buttons.push(
      buildSecondaryButton(
        tr('delete'),
        `${COMMAND} template delete --row ${ref} --confirm ${confirm}`
      )
    );
  }
  const name = templateRowName(character.id, row) || row.id;
  return buildRow(`${character.get('name')}: ${name}`, buttons);
}

/**
 * Shows the rows made from masters, with their buttons.
 *
 * @param {string} playerId Who asked.
 * @param {import('./templates.js').Master} [master] Only this master's rows.
 * @returns {void}
 */
function showRows(playerId, master) {
  const rows = trackedRows(master);
  const body = [];
  if (rows.length === 0) {
    body.push(`<div>${escapeForChat(tr('noRows'))}</div>`);
  }
  let shown = 0;
  for (const [title, items] of groupByMaster(rows)) {
    body.push(buildSectionLabel(title));
    if (!masterOf(items[0].tracking)) {
      body.push(`<div style="font-size:0.85em">${escapeForChat(tr('errors.masterGone'))}</div>`);
    }
    const room = Math.max(0, TEMPLATE_LIST_LIMIT - shown);
    const listed = items.slice(0, room);
    shown += listed.length;
    body.push(...listed.map(trackedRowLine));
  }
  if (rows.length > shown) {
    body.push(`<div>${escapeForChat(tr('more', { count: rows.length - shown }))}</div>`);
  }
  body.push(
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(tr('previewAll'), `${COMMAND} template reapply --all --preview`),
      buildSecondaryButton(tr('back'), `${COMMAND} templates`),
    ])
  );
  whisper(playerId, tr('rowsTitle'), body);
}

/**
 * Works out which characters a command is for: the one named, or the
 * selected tokens.
 *
 * @param {object} msg Chat message.
 * @param {string} name A character name or ID; empty for the selected tokens.
 * @returns {object[]|null} Characters, or null when the name matches nobody.
 */
function targetsFor(msg, name) {
  if (!toText(name)) {
    return selectedCharacters(msg);
  }
  const character = findCharacter(name);
  if (!character) {
    explain(msg, { error: 'noCharacter' });
    return null;
  }
  return [character];
}

/**
 * The report on a row made from a master, adding its deck button when asked.
 *
 * @param {import('./templates.js').Master} master The master.
 * @param {object} target The character the row was made on.
 * @param {object} result What createRow gave.
 * @param {boolean} toDeck Add a deck button for the row.
 * @returns {string[]} Parts.
 */
function createdBody(master, target, result, toDeck) {
  const vars = {
    name: escapeForChat(result.name),
    character: escapeForChat(target.get('name')),
    master: escapeForChat(master.name),
    count: result.written,
  };
  const body = [`<div>${tr('created', vars)}</div>`];
  if (toDeck) {
    const entry = canJoinDeck(target.id, master.section)
      ? addRowEntry(target.id, master.section, result.rowId)
      : null;
    if (entry) {
      drawDeck(target.id);
    }
    body.push(`<div>${tr(entry ? 'deckAdded' : 'deckNotAdded', vars)}</div>`);
  }
  if (result.unknown.length) {
    const unknown = escapeForChat(result.unknown.join(', '));
    body.push(`<div style="font-size:0.85em">${escapeForChat(tr('unknown'))} ${unknown}</div>`);
  }
  return body;
}

/**
 * Handles `template create`: makes a row from a master on each target, and a
 * deck button for it when asked.
 *
 * @param {object} msg Chat message.
 * @param {object} parsed Parsed command.
 * @returns {void}
 */
function handleCreate(msg, parsed) {
  const { flags } = parsed;
  const master = masterFor(msg, flags.master);
  const targets = master && targetsFor(msg, flags.to);
  if (!targets) {
    return;
  }
  if (targets.length === 0) {
    explain(msg, { error: 'noTarget' });
    return;
  }
  const wantsDeck = ['yes', 'true', '1', ''].includes(toText(flags.deck).toLowerCase());
  for (const target of targets) {
    const result = createRow(master, target, {
      name: flags.name,
      ask: plainKeys(parsed.ask),
      pick: parsed.pick,
    });
    if (!result.ok) {
      explain(msg, result, { character: target.get('name') });
      continue;
    }
    const body = createdBody(master, target, result, 'deck' in flags && wantsDeck);
    body.push(
      buildButtonGrid([
        buildSecondaryButton(
          tr('undo'),
          `${COMMAND} template delete --row ${target.id}|${master.section}|${result.rowId} --confirm yes`
        ),
        buildSecondaryButton(tr('another'), `${COMMAND} templates ${target.id}`),
      ])
    );
    whisper(msg.playerid, tr('createdTitle'), body);
  }
}

/**
 * Finds the rows `template reapply` is for: one row, a master's rows, or all.
 *
 * @param {object} msg Chat message.
 * @param {Record<string, string>} flags Flags.
 * @returns {{rows: object[], again: string}|null} The rows and the flags that name them again, or null (already explained).
 */
function reapplyRows(msg, flags) {
  if (toText(flags.row)) {
    const found = rowFor(msg, flags.row);
    return found ? { rows: [found], again: `--row ${refOf(found.character, found.row)}` } : null;
  }
  if (toText(flags.master)) {
    const master = masterFor(msg, flags.master);
    return master
      ? { rows: trackedRows(master), again: `--master ${refOf(master.character, master.row)}` }
      : null;
  }
  if ('all' in flags) {
    return { rows: trackedRows(), again: '--all' };
  }
  explain(msg, { error: 'reapplyWhat' });
  return null;
}

/**
 * Says what re-applying did to one row (or would do, in a preview).
 *
 * @param {object} result What reapplyRow gave.
 * @param {boolean} preview Only a preview.
 * @returns {string} HTML lines.
 */
function reapplyReport(result, preview) {
  if (!result.ok) {
    const reason = tr(`errors.${result.error}`, {
      missing: describeMissing(result.missing || []),
      problems: (result.problems || []).join('; '),
    });
    return escapeForChat(reason);
  }
  const parts = [];
  if (result.written.length) {
    const what = tr(preview ? 'wouldChange' : 'changed', { count: result.written.length });
    parts.push(`${escapeForChat(what)}: ${escapeForChat(result.written.join(', '))}`);
  }
  if (result.kept.length) {
    const what = tr('kept', { count: result.kept.length });
    parts.push(`${escapeForChat(what)}: ${escapeForChat(result.kept.join(', '))}`);
  }
  return parts.length ? parts.join('<br>') : escapeForChat(tr('upToDate'));
}

/**
 * The buttons under a re-apply report: Re-apply now after a preview that
 * would change something, and Overwrite when hand-made changes were kept.
 *
 * @param {{again: string, preview: boolean, anyWritten: boolean, anyKept: boolean}} report What the report found.
 * @returns {string[]} Buttons.
 */
function reapplyButtons({ again, preview, anyWritten, anyKept }) {
  const buttons = [];
  if (preview && anyWritten) {
    buttons.push(buildButton(tr('reapplyNow'), `${COMMAND} template reapply ${again}`));
  }
  if (anyKept) {
    const previewFlag = preview ? ' --preview' : '';
    buttons.push(
      buildSecondaryButton(
        tr('overwrite'),
        `${COMMAND} template reapply ${again} --force${previewFlag}`
      )
    );
  }
  return buttons;
}

/**
 * Handles `template reapply`: pushes masters to the rows made from them.
 *
 * @param {object} msg Chat message.
 * @param {object} parsed Parsed command.
 * @returns {void}
 */
function handleReapply(msg, parsed) {
  const { flags } = parsed;
  const preview = 'preview' in flags;
  const force = 'force' in flags;
  const chosen = reapplyRows(msg, flags);
  if (!chosen) {
    return;
  }
  const { rows, again } = chosen;
  const title = tr(preview ? 'previewTitle' : 'reapplyTitle');
  if (rows.length === 0) {
    whisper(msg.playerid, title, `<div>${escapeForChat(tr('noRows'))}</div>`);
    return;
  }
  const lines = [];
  const touched = new Set();
  let anyKept = false;
  let anyWritten = false;
  for (const { character, row } of rows) {
    const result = reapplyRow(character, row, { preview, force });
    const name = result.name || templateRowName(character.id, row) || row.id;
    const label = `<b>${escapeForChat(character.get('name'))}: ${escapeForChat(name)}</b>`;
    lines.push(`<div style="margin:3px 0">${label}<br>${reapplyReport(result, preview)}</div>`);
    if (!result.ok) {
      continue;
    }
    anyKept = anyKept || result.kept.length > 0;
    anyWritten = anyWritten || result.written.length > 0;
    if (result.written.length) {
      touched.add(character.id);
    }
  }
  if (!preview) {
    // Changes made by a Mod raise no events, so the decks are redrawn here.
    for (const charId of touched) {
      drawDeck(charId);
    }
  }
  if (anyKept) {
    lines.push(`<div style="font-size:0.85em">${escapeForChat(tr('keptHint'))}</div>`);
  }
  const buttons = reapplyButtons({ again, preview, anyWritten, anyKept });
  whisper(msg.playerid, title, [...lines, buildButtonGrid(buttons)]);
}

/**
 * Turns the short ways of saying how rows are named into the pattern kept on
 * the master. Roll20 drops a chat button whose link holds a word, a colon and
 * another word, as every placeholder with a colon does, so the menu's buttons
 * send these words instead of the pattern itself.
 *
 * @param {string} text "ask", "from <section>", or a pattern.
 * @returns {string} The pattern.
 */
export function namePattern(text) {
  if (text.toLowerCase() === 'ask') {
    return TEMPLATE_DEFAULT_NAME;
  }
  const from = /^from\s+([^\s_#|%{},:]+)$/i.exec(text);
  return from ? `%%pick:${from[1]}|name%%` : text;
}

/**
 * Reads a master's field list option: "default" (or nothing) goes back to the
 * usual list, "none" empties it, anything else is a list of field names.
 *
 * @param {string} value Flag value.
 * @returns {string[]|null|undefined} The list, null for the usual one, or undefined when a name is not valid.
 */
function fieldListOption(value) {
  const text = toText(value).toLowerCase();
  if (text === 'default' || text === '') {
    return null;
  }
  if (text === 'none') {
    return [];
  }
  const items = splitList(value);
  return items.every((item) => /^[\w*-]+$/.test(item)) ? items : undefined;
}

/**
 * Works out a master's new calculations: copied from another master, set one
 * at a time (an empty text removes one), or left alone.
 *
 * @param {object} msg Chat message.
 * @param {import('./templates.js').Master} master The master.
 * @param {object} parsed Parsed command.
 * @returns {Record<string, string>|null|undefined} The new calculations, null for no change, or undefined when the other master was not found (already explained).
 */
function calcOption(msg, master, parsed) {
  let calc = null;
  if (toText(parsed.flags['calc-from'])) {
    const from = masterFor(msg, parsed.flags['calc-from']);
    if (!from) {
      return undefined;
    }
    calc = { ...from.options.calc };
  }
  for (const [field, text] of Object.entries(parsed.calc || {})) {
    calc = calc || { ...master.options.calc };
    const known = Object.keys(calc).find((k) => k.toLowerCase() === field.toLowerCase());
    if (known) {
      delete calc[known];
    }
    if (text) {
      calc[field] = text;
    }
  }
  return calc;
}

/**
 * Handles `template master`: shows a master, or changes its options.
 *
 * @param {object} msg Chat message.
 * @param {object} parsed Parsed command.
 * @returns {void}
 */
function handleMaster(msg, parsed) {
  const { flags } = parsed;
  const master = masterFor(msg, flags.master);
  if (!master) {
    return;
  }
  const changes = {};
  if (toText(flags.name)) {
    changes.name = namePattern(toText(flags.name));
  }
  for (const key of ['skip', 'once'].filter((k) => k in flags)) {
    const list = fieldListOption(flags[key]);
    if (list === undefined) {
      explain(msg, { error: 'badSkip' });
      return;
    }
    changes[key] = list;
  }
  if (parsed.badCalc) {
    explain(msg, { error: 'badCalcOption' });
    return;
  }
  const calc = calcOption(msg, master, parsed);
  if (calc === undefined) {
    return;
  }
  if (calc) {
    changes.calc = calc;
  }
  if (Object.keys(changes).length) {
    writeMasterOptions(master, changes);
  }
  if ('calc-store' in flags) {
    storeCalcs(master);
  }
  showMaster(msg.playerid, master);
}

/**
 * Handles `template adopt`: turns an existing row into a master.
 *
 * @param {object} msg Chat message.
 * @param {object} parsed Parsed command.
 * @returns {void}
 */
function handleAdopt(msg, parsed) {
  const { flags } = parsed;
  const source = rowFor(msg, flags.row);
  if (!source) {
    return;
  }
  const holder = toText(flags.to) ? findCharacter(flags.to) : templateCharacter();
  if (!holder) {
    explain(msg, { error: 'noHolder' });
    return;
  }
  const name = toText(flags.as);
  if (!name) {
    explain(msg, { error: 'noAs' });
    return;
  }
  const result = adoptRow(source.character, source.row, holder, name, splitList(flags.link));
  if (!result.ok) {
    explain(msg, result, { name });
    return;
  }
  const { report } = result;
  const linked = Object.entries(report.linked)
    .map(([section, count]) => `${section} × ${count}`)
    .join(', ');
  const body = [
    `<div>${tr('adopted', {
      name: escapeForChat(name),
      character: escapeForChat(holder.get('name')),
      count: report.copied,
    })}</div>`,
    `<div>${escapeForChat(tr('adoptSelf', { count: report.self }))}</div>`,
    `<div>${escapeForChat(tr('adoptLinked', { list: linked || '—' }))}</div>`,
  ];
  if (report.left.length) {
    const left = `${tr('adoptLeft')} ${report.left.join(', ')}`;
    body.push(`<div>${escapeForChat(left)}</div>`);
  }
  body.push(
    buildButtonGrid(
      [
        buildButton(
          tr('details'),
          `${COMMAND} template master --master ${refOf(result.master.character, result.master.row)}`
        ),
      ],
      1
    )
  );
  whisper(msg.playerid, tr('adoptedTitle'), body);
}

/**
 * Handles `template delete`: deletes a row a master made, and its deck button.
 *
 * @param {object} msg Chat message.
 * @param {object} parsed Parsed command.
 * @returns {void}
 */
function handleDelete(msg, parsed) {
  const found = rowFor(msg, parsed.flags.row);
  if (!found) {
    return;
  }
  const { character, row } = found;
  const vars = {
    name: templateRowName(character.id, row) || row.id,
    character: character.get('name'),
  };
  if (toText(parsed.flags.confirm).toLowerCase() !== 'yes') {
    if (readTracking(row)) {
      whisper(msg.playerid, tr('title'), `<div>${escapeForChat(tr('notDeleted', vars))}</div>`);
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
  const deck = getDeck(character.id);
  const at = deck
    ? deck.entries.findIndex(
        (e) => e.kind === ENTRY_KIND.ROW && e.rowId.toLowerCase() === row.id.toLowerCase()
      )
    : -1;
  if (at >= 0) {
    deck.entries.splice(at, 1);
    drawDeck(character.id);
  }
  whisper(msg.playerid, tr('title'), `<div>${escapeForChat(tr('deleted', vars))}</div>`);
}

/**
 * Handles `template character`: chooses the character that holds the masters.
 *
 * @param {object} msg Chat message.
 * @param {string} name A character name or ID, or "selected".
 * @returns {void}
 */
function handleCharacter(msg, name) {
  const selected = name.toLowerCase() === 'selected';
  const character = selected ? selectedCharacters(msg)[0] : findCharacter(name);
  if (!character) {
    explain(msg, { error: selected ? 'noTarget' : 'noCharacter' });
    return;
  }
  // A name is kept so the setting survives a copy of the game; a name the
  // settings cannot hold is kept as the character's ID.
  if (!setSetting('templateCharacter', character.get('name'))) {
    setSetting('templateCharacter', character.id);
  }
  showTemplates(msg.playerid, []);
}

/**
 * Handles `templates` and `template <action>` (GM).
 *
 * @param {object} msg Chat message.
 * @param {string} sub "templates" or "template".
 * @param {object} parsed Parsed command, with the words after the sub-command.
 * @returns {void}
 */
export function handleTemplates(msg, sub, parsed) {
  const action = sub === 'templates' ? 'menu' : (parsed.words.shift() || 'menu').toLowerCase();
  const rest = parsed.words.join(' ');
  switch (action) {
    case 'menu': {
      const targets = targetsFor(msg, rest);
      if (targets) {
        showTemplates(msg.playerid, targets);
      }
      return;
    }
    case 'character':
      handleCharacter(msg, rest);
      return;
    case 'master':
      handleMaster(msg, parsed);
      return;
    case 'create':
      handleCreate(msg, parsed);
      return;
    case 'rows': {
      const master = toText(parsed.flags.master) ? masterFor(msg, parsed.flags.master) : undefined;
      if (master !== null) {
        showRows(msg.playerid, master);
      }
      return;
    }
    case 'reapply':
      handleReapply(msg, parsed);
      return;
    case 'adopt':
      handleAdopt(msg, parsed);
      return;
    case 'delete':
      handleDelete(msg, parsed);
      return;
    default:
      explain(msg, { error: 'unknown' });
  }
}
