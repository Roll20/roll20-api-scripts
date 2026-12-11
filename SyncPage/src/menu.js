// Chat cards: main menu, group card, players, settings, status, recycle bin
// and repair reports. Every card is whispered to the GM who asked.

import {
  button,
  buildButton,
  buildButtonGrid,
  buildButtonRows,
  buildDivider,
  buildItemTitle,
  buildNote,
  buildRow,
  buildSecondaryButton,
  buildSectionLabel,
  buttonLines,
  CHAT_BODY_PX,
  VALUE_BUTTON_PX,
  whisper,
  whisperLine,
} from './chat.js';
import {
  COLOR_HIDDEN,
  COLOR_MUTED,
  COLOR_SHOWN,
  COMMAND,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTINGS,
} from './constants.js';
import { groupOfPage, linkOf, listGroups, pageName } from './groups.js';
import { LOCALE_DEFINITIONS, t } from './i18n.js';
import { listPlayers, pageOfPlayer, playersByPage } from './players.js';
import { getLang, getSetting } from './state.js';
import { escapeForChat, isPlainName, queryName, queryText, truncate } from './utils.js';
import { hiddenOn } from './visibility.js';

// Commands for the Help handout and `help`, with their help-text keys.
export const COMMAND_LIST = [
  ['', 'menu'],
  ['group create [name]', 'groupCreate'],
  ['group add <group>', 'groupAdd'],
  ['group remove', 'groupRemove'],
  ['group show <group>', 'groupShow'],
  ['group rename <group> <name>', 'groupRename'],
  ['group source <group>', 'groupSource'],
  ['group delete <group>', 'groupDelete'],
  ['players [group]', 'players'],
  ['move <player> <page>', 'move'],
  ['move all <page>', 'moveAll'],
  ['layout save|restore [group]', 'layout'],
  ['hide [here|others|all|page=<page>]', 'hide'],
  ['show [here|others|all|page=<page>]', 'show'],
  ['status', 'status'],
  ['unlink', 'unlink'],
  ['repair [group|all] [--dry-run]', 'repair'],
  ['pause [group]', 'pause'],
  ['resume [group]', 'resume'],
  ['undo [group]', 'undo'],
  ['recycle [group]', 'recycle'],
  ['settings [group <group>]', 'settings'],
  ['set [group <group>] <setting> <value>', 'set'],
  ['settings reset [group <group>]', 'settingsReset'],
  ['handouts', 'handouts'],
  ['help', 'help'],
];

const cmd = (text) => `${COMMAND} ${text}`.trim();

/**
 * Builds a coloured inline label.
 *
 * @param {string} text Text.
 * @param {string} colour CSS colour.
 * @returns {string} HTML.
 */
function pill(text, colour) {
  return `<span style="color:${colour};font-weight:bold">${escapeForChat(text)}</span>`;
}

/**
 * Builds a roll query for a group's name. A name Roll20 would act on is not
 * suggested: no answer means the page's own name.
 *
 * @param {string} name Name to suggest.
 * @param {string} lang Locale.
 * @returns {string} Query text.
 */
function nameQuery(name, lang) {
  const question = queryText(t('queries.groupName', lang));
  return isPlainName(name) ? `?{${question}|${queryText(name)}}` : `?{${question}}`;
}

/**
 * Builds a roll query listing the groups. A group whose name cannot be in a
 * query is shown by a look-alike and found by its ID.
 *
 * @param {string} lang Locale.
 * @returns {string} Query text, or the ID of the only group.
 */
function groupQuery(lang) {
  const groups = listGroups();
  const isSafe = (name) => isPlainName(name) && queryText(name) === name;
  if (groups.length === 1 && !isSafe(groups[0].name)) {
    // A query with one option is free text, which cannot stand for an ID
    return groups[0].id;
  }
  const options = groups.map((g) => (isSafe(g.name) ? g.name : `${queryName(g.name)},${g.id}`));
  return `?{${queryText(t('queries.group', lang))}|${options.join('|')}}`;
}

/**
 * Whispers the main menu.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
export function showMenu(ctx) {
  const lang = getLang();
  const page = ctx.pageId;
  const group = groupOfPage(page);
  const parts = [
    buildSectionLabel(`${t('menu.thisPage', lang)}: ${truncate(pageName(page), 28)}`),
    ...(group ? menuGroupParts(group, page, lang) : menuNoGroupParts(page, lang)),
  ];
  const groups = listGroups();
  if (groups.length) {
    parts.push(
      buildSectionLabel(t('menu.groups', lang)),
      buildButtonGrid(
        groups.map((g) =>
          buildSecondaryButton(`${g.name} (${g.pages.length})`, cmd(`group show ${g.id}`))
        )
      )
    );
  }
  parts.push(
    buildSectionLabel(t('deck.toolsTitle', lang)),
    buildButtonGrid([
      buildSecondaryButton(t('buttons.settings', lang), cmd('settings')),
      buildSecondaryButton(t('buttons.recycle', lang), cmd('recycle')),
      buildSecondaryButton(t('buttons.undo', lang), cmd('undo')),
      buildSecondaryButton(t('buttons.help', lang), cmd('help')),
    ])
  );
  whisper(ctx.playerId, `${SCRIPT_NAME} ${SCRIPT_VERSION}`, parts);
}

/**
 * Builds the Pause or Resume button for a group.
 *
 * @param {object} group Group.
 * @param {string} lang Locale.
 * @returns {string} HTML.
 */
function pauseButton(group, lang) {
  return group.paused
    ? buildSecondaryButton(t('buttons.resume', lang), cmd(`resume ${group.id}`))
    : buildSecondaryButton(t('buttons.pause', lang), cmd(`pause ${group.id}`));
}

/**
 * Builds the main menu's part for a page in a group.
 *
 * @param {object} group Group.
 * @param {string} page Page ID.
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
function menuGroupParts(group, page, lang) {
  const role = group.source === page ? t('menu.source', lang) : t('menu.copy', lang);
  return [
    buildRow(
      t('menu.group', lang),
      `${escapeForChat(truncate(group.name, 24))} (${escapeForChat(role)})`
    ),
    group.paused ? pill(t('menu.paused', lang), COLOR_HIDDEN) : '',
    buildButtonGrid([
      buildButton(t('buttons.group', lang), cmd(`group show ${group.id}`)),
      buildButton(t('buttons.players', lang), cmd(`players ${group.id}`)),
      buildSecondaryButton(t('buttons.repair', lang), cmd(`repair ${group.id}`)),
      buildSecondaryButton(t('buttons.dryRun', lang), cmd(`repair ${group.id} --dry-run`)),
      pauseButton(group, lang),
    ]),
    buildSectionLabel(t('deck.selectedTitle', lang)),
    buildButtonGrid([
      buildSecondaryButton(t('buttons.hideHere', lang), cmd('hide here')),
      buildSecondaryButton(t('buttons.showHere', lang), cmd('show here')),
      buildSecondaryButton(t('buttons.hideOthers', lang), cmd('hide others')),
      buildSecondaryButton(t('buttons.showOthers', lang), cmd('show others')),
      buildSecondaryButton(t('buttons.status', lang), cmd('status')),
    ]),
    buildNote(t('menu.selectedHint', lang)),
  ].filter(Boolean);
}

/**
 * Builds the main menu's part for a page in no group.
 *
 * @param {string} page Page ID.
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
function menuNoGroupParts(page, lang) {
  const create = cmd(`group create ${nameQuery(pageName(page), lang)}`);
  const buttons = [buildButton(t('buttons.createGroup', lang), create)];
  if (listGroups().length) {
    buttons.push(buildButton(t('buttons.addToGroup', lang), cmd(`group add ${groupQuery(lang)}`)));
  }
  return [
    buildNote(t('menu.notInGroup', lang)),
    buildButtonGrid(buttons, 1),
    buildNote(t('menu.duplicateHint', lang)),
  ];
}

/**
 * Builds a Yes/No roll query.
 *
 * @param {string} question Question text.
 * @param {string} lang Locale.
 * @returns {string} Query text.
 */
function yesNoQuery(question, lang) {
  const no = `${t('queries.no', lang)},no`;
  const yes = `${t('queries.yes', lang)},yes`;
  return `?{${queryText(question)}|${no}|${yes}}`;
}

/**
 * Whispers a group's card.
 *
 * @param {object} ctx Command context.
 * @param {object} group Group.
 * @returns {void}
 */
export function showGroup(ctx, group) {
  const lang = getLang();
  const byPage = playersByPage(group);
  const parts = [
    group.paused ? pill(t('menu.paused', lang), COLOR_HIDDEN) : '',
    buildSectionLabel(t('group.pages', lang)),
  ];
  for (const p of group.pages) {
    parts.push(...groupPageParts(group, p, byPage[p]?.length || 0, lang));
  }
  const hiddenCount = Object.values(group.hidden).reduce(
    (n, byPage2) => n + Object.keys(byPage2).length,
    0
  );
  const overrides = Object.keys(group.overrides);
  const overrideText = overrides.length ? overrides.join(', ') : t('group.none', lang);
  const log = group.repairLog;
  parts.push(
    buildNote(t('group.sourceHint', lang)),
    buildSectionLabel(t('group.summary', lang)),
    buildRow(t('group.links', lang), String(Object.keys(group.links).length)),
    buildRow(t('group.hidden', lang), String(hiddenCount)),
    buildRow(t('group.recycle', lang), String(group.recycle.length)),
    buildRow(t('group.overrides', lang), escapeForChat(overrideText)),
    log
      ? buildNote(
          t('group.lastRepair', lang, {
            when: formatAge(log.at, lang),
            drifted: log.drifted,
            recreated: log.recreated,
          })
        )
      : '',
    buildSectionLabel(t('deck.toolsTitle', lang)),
    buildButtonGrid(groupToolButtons(group, lang))
  );
  whisper(ctx.playerId, t('titles.group', lang, { name: group.name }), parts.filter(Boolean));
}

/**
 * Builds one page's line on a group card: its name and player count, then its
 * buttons.
 *
 * @param {object} group Group.
 * @param {string} p Page ID.
 * @param {number} players Players on the page.
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
function groupPageParts(group, p, players, lang) {
  const isSource = p === group.source;
  const label = isSource ? `${truncate(pageName(p), 24)} ★` : truncate(pageName(p), 24);
  const buttons = [];
  if (!isSource) {
    buttons.push(
      buildSecondaryButton(
        t('buttons.makeSource', lang),
        cmd(`group source ${group.id} --page ${p}`)
      )
    );
  }
  buttons.push(
    buildSecondaryButton(t('buttons.removePage', lang), cmd(`group remove --page ${p}`))
  );
  const count = escapeForChat(t('group.playersCount', lang, { count: players }));
  // The page's name on its own line, its buttons under it
  return [
    buildItemTitle(
      label,
      ` <span style="color:${COLOR_MUTED};font-weight:normal;font-size:0.9em">· ${count}</span>`
    ),
    buildButtonGrid(buttons, 2),
  ];
}

/**
 * Builds the Tools buttons of a group card.
 *
 * @param {object} group Group.
 * @param {string} lang Locale.
 * @returns {string[]} Buttons.
 */
function groupToolButtons(group, lang) {
  const rename = cmd(`group rename ${group.id} ${nameQuery(group.name, lang)}`);
  const question = t('queries.deleteGroup', lang, { name: queryName(group.name) });
  const deleteQuery = yesNoQuery(question, lang);
  return [
    buildButton(t('buttons.players', lang), cmd(`players ${group.id}`)),
    buildButton(t('buttons.repair', lang), cmd(`repair ${group.id}`)),
    buildSecondaryButton(t('buttons.dryRun', lang), cmd(`repair ${group.id} --dry-run`)),
    pauseButton(group, lang),
    buildSecondaryButton(t('buttons.groupSettings', lang), cmd(`settings group ${group.id}`)),
    buildSecondaryButton(t('buttons.recycle', lang), cmd(`recycle ${group.id}`)),
    buildSecondaryButton(t('buttons.rename', lang), rename),
    buildSecondaryButton(
      t('buttons.deleteGroup', lang),
      cmd(`group delete ${group.id} ${deleteQuery}`)
    ),
    buildSecondaryButton(t('buttons.menu', lang), cmd('menu')),
  ];
}

/**
 * Formats how long ago a time was.
 *
 * @param {number} at Time in ms.
 * @param {string} lang Locale.
 * @returns {string} Text such as "5 minutes ago".
 */
export function formatAge(at, lang) {
  const mins = Math.max(0, Math.round((Date.now() - at) / 60000));
  if (mins < 1) {
    return t('age.now', lang);
  }
  if (mins < 60) {
    return t('age.minutes', lang, { count: mins });
  }
  const hours = Math.round(mins / 60);
  if (hours < 48) {
    return t('age.hours', lang, { count: hours });
  }
  return t('age.days', lang, { count: Math.round(hours / 24) });
}

/**
 * Whispers the players card: who is where, buttons to move them, and a
 * show/hide grid for the selected objects.
 *
 * @param {object} ctx Command context.
 * @param {object} group Group.
 * @returns {void}
 */
export function showPlayers(ctx, group) {
  const lang = getLang();
  const players = listPlayers();
  // One column per page of the group, up to three, so a player's page buttons line up
  const columns = Math.min(3, Math.max(1, group.pages.length));
  const parts = [
    buildSectionLabel(t('buttons.players', lang)),
    players.length ? '' : buildNote(t('players.none', lang)),
  ];
  // Every player's row of page buttons gets one height: the longest page name,
  // counted as the "you are here" cell (its ● makes it the widest)
  const lines = buttonLines(
    group.pages.map((p) => button(pageName(p), '')),
    CHAT_BODY_PX / columns
  );
  for (const player of players) {
    parts.push(...playerParts(group, player, columns, lines, lang));
  }
  const saved = Object.keys(group.layout).length;
  parts.push(
    buildDivider(),
    buildButtonGrid(
      [
        buildButton(
          t('buttons.everyoneTo', lang, { page: pageName(group.source) }),
          cmd(`move all ${group.source} --group ${group.id}`)
        ),
        buildSecondaryButton(t('buttons.saveLayout', lang), cmd(`layout save ${group.id}`)),
        buildSecondaryButton(t('buttons.restoreLayout', lang), cmd(`layout restore ${group.id}`)),
      ],
      1
    ),
    saved ? buildNote(t('players.layoutSaved', lang, { count: saved })) : '',
    buildSectionLabel(t('deck.selectedTitle', lang)),
    ...selectedGridParts(ctx, group, columns, lang),
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(t('buttons.group', lang), cmd(`group show ${group.id}`)),
      buildSecondaryButton(t('buttons.menu', lang), cmd('menu')),
    ])
  );
  whisper(ctx.playerId, t('titles.players', lang, { name: group.name }), parts.filter(Boolean));
}

/**
 * Builds one player's line on the players card: name, where they are, and a
 * button per page.
 *
 * @param {object} group Group.
 * @param {object} player Player.
 * @param {number} columns Grid columns.
 * @param {number} lines Button height in lines, shared by every player.
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
function playerParts(group, player, columns, lines, lang) {
  const here = pageOfPlayer(player.id);
  const name = truncate(player.get('displayname') || player.id, 22);
  const where = group.pages.includes(here)
    ? truncate(pageName(here), 18)
    : t('players.elsewhere', lang);
  // The page the player is on shows as an outlined cell with no link
  const buttons = group.pages.map((p) =>
    p === here
      ? button(pageName(p), '')
      : buildSecondaryButton(pageName(p), cmd(`move ${player.id} ${p} --group ${group.id}`))
  );
  return [
    buildItemTitle(
      name,
      ` <span style="color:${COLOR_MUTED};font-weight:normal">(${escapeForChat(where)})</span>`
    ),
    buildButtonGrid(buttons, columns, CHAT_BODY_PX, lines),
  ];
}

/**
 * Builds the show/hide grid of the players card for the selected objects.
 *
 * @param {object} ctx Command context.
 * @param {object} group Group.
 * @param {number} columns Grid columns.
 * @param {string} lang Locale.
 * @returns {string[]} HTML parts.
 */
function selectedGridParts(ctx, group, columns, lang) {
  const linked = (ctx.objects || [])
    .map((o) => ({ obj: o, found: linkOf(o.id) }))
    .filter((x) => x.found && x.found.group.id === group.id);
  if (!linked.length) {
    return [buildNote(t('players.selectHint', lang))];
  }
  const items = linked.slice(0, 12).map(({ obj, found }) => ({
    label: truncate(obj.get('name') || obj.get('text') || t(`types.${obj.get('_type')}`, lang), 20),
    cells: group.pages.map((p) => visibilityCell(group, found.linkId, obj.id, p, lang)),
  }));
  // One height for every object's grid, from the longest cell on the card
  const lines = buttonLines(
    items.flatMap((i) => i.cells),
    CHAT_BODY_PX / columns
  );
  const parts = [buildNote(t('deck.selectedDesc', lang))];
  for (const { label, cells } of items) {
    parts.push(buildItemTitle(label), buildButtonGrid(cells, columns, CHAT_BODY_PX, lines));
  }
  return parts;
}

/**
 * Builds a show/hide grid cell: the page and whether the copy there is shown,
 * as a button that flips it.
 *
 * @param {object} group Group.
 * @param {string} linkId Link ID.
 * @param {string} objId Selected object's ID.
 * @param {string} p Page ID.
 * @param {string} lang Locale.
 * @returns {string} HTML.
 */
function visibilityCell(group, linkId, objId, p, lang) {
  const hidden = !!hiddenOn(group, linkId, p);
  const shownText = hidden ? t('players.hidden', lang) : t('players.shown', lang);
  const text = `${pageName(p)}: ${shownText}`;
  const href = cmd(`${hidden ? 'show' : 'hide'} page=${p} --ids ${objId} --back players`);
  return button(text, href, { colour: hidden ? COLOR_HIDDEN : COLOR_SHOWN });
}

/**
 * Shows a setting's value as text.
 *
 * @param {object} def Setting definition.
 * @param {*} value Value.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
function valueText(def, value, lang) {
  if (def.type === 'boolean') {
    return value ? t('values.on', lang) : t('values.off', lang);
  }
  if (def.type === 'multi') {
    return value.length
      ? value.map((v) => t(`options.${def.key}.${v}`, lang)).join(', ')
      : t('values.none', lang);
  }
  if (def.type === 'choice') {
    return t(`options.${def.key}.${value}`, lang);
  }
  return String(value);
}

/**
 * Whispers the settings card, global or for one group.
 *
 * @param {object} ctx Command context.
 * @param {object|null} group Group, for its overrides.
 * @returns {void}
 */
export function showSettings(ctx, group) {
  const lang = getLang();
  const scope = group ? `group ${group.id} ` : '';
  const parts = [group ? buildNote(t('settings.groupHint', lang)) : ''];
  const blocks = SETTINGS.filter((def) => !group || def.scope === 'group').map((def) =>
    settingBlock(def, group, scope, lang)
  );
  // One button height across every setting on the card
  const lines = buttonLines(
    blocks.flatMap((b) => b.buttons),
    CHAT_BODY_PX / 2
  );
  for (const b of blocks) {
    parts.push(
      buildItemTitle(b.label, b.tag),
      buildButtonGrid(b.buttons, 2, CHAT_BODY_PX, lines),
      buildNote(b.note)
    );
  }
  const reset = cmd(`settings reset ${scope}${yesNoQuery(t('queries.resetSettings', lang), lang)}`);
  // One column per button, so none is left empty
  const footer = [
    buildSecondaryButton(t('buttons.reset', lang), reset),
    group ? buildSecondaryButton(t('buttons.group', lang), cmd(`group show ${group.id}`)) : '',
    buildSecondaryButton(t('buttons.menu', lang), cmd('menu')),
  ].filter(Boolean);
  parts.push(buildDivider(), buildButtonGrid(footer, footer.length));
  whisper(
    ctx.playerId,
    group ? t('titles.groupSettings', lang, { name: group.name }) : t('titles.settings', lang),
    parts.filter(Boolean)
  );
}

/**
 * Builds the control for one setting: a button for one value, or a button per
 * option for a list.
 *
 * @param {object} def Setting definition.
 * @param {*} value Current value.
 * @param {string} scope `group <id> ` or ''.
 * @param {string} label Setting name.
 * @param {string} lang Locale.
 * @returns {string[]} Buttons.
 */
function settingControls(def, value, scope, label, lang) {
  const set = (rest) => cmd(`set ${scope}${def.key} ${rest}`);
  const ask = (opts) => `?{${queryText(label)}|${opts}}`;
  switch (def.type) {
    case 'boolean':
      return [buildButton(valueText(def, value, lang), set(value ? 'off' : 'on'))];
    case 'choice': {
      const opts = def.options.map((o) => {
        const text = queryText(t(`options.${def.key}.${o}`, lang));
        return `${text},${o}`;
      });
      return [buildButton(valueText(def, value, lang), set(ask(opts.join('|'))))];
    }
    case 'number':
      return [buildButton(String(value), set(ask(value)))];
    case 'locale': {
      const opts = LOCALE_DEFINITIONS.map((l) => `${queryText(l.nativeName || l.name)},${l.code}`);
      // Language is global only.
      return [buildButton(value, cmd(`set ${def.key} ${ask(opts.join('|'))}`))];
    }
    default:
      return def.options.map((o) => {
        const name = t(`options.${def.key}.${o}`, lang);
        return value.includes(o)
          ? buildButton(`✓ ${name}`, set(`-${o}`))
          : buildSecondaryButton(name, set(`+${o}`));
      });
  }
}

/**
 * Works out one setting's block on the settings card: its name and tag, its
 * buttons, and what it does.
 *
 * @param {object} def Setting definition.
 * @param {object|null} group Group, for its overrides.
 * @param {string} scope `group <id> ` or ''.
 * @param {string} lang Locale.
 * @returns {{label: string, tag: string, buttons: object[], note: string}} Block.
 */
function settingBlock(def, group, scope, lang) {
  const value = getSetting(def.key, group);
  const label = t(`settings.${def.key}`, lang);
  const overridden = group && def.key in group.overrides;
  const clear = overridden
    ? buildSecondaryButton(t('buttons.useGlobal', lang), cmd(`set ${scope}${def.key} default`))
    : '';
  let tag = '';
  if (group) {
    const where = overridden ? t('settings.override', lang) : t('settings.global', lang);
    tag = ` <span style="color:${COLOR_MUTED};font-size:0.8em;font-weight:normal">${escapeForChat(where)}</span>`;
  }
  return {
    label,
    tag,
    buttons: [...settingControls(def, value, scope, label, lang), clear].filter(Boolean),
    note: t(`settingsHelp.${def.key}`, lang),
  };
}

/**
 * Builds the label for a page's copy on the status card: missing, hidden or
 * shown.
 *
 * @param {object} group Group.
 * @param {string} linkId Link ID.
 * @param {object} link Link.
 * @param {string} p Page ID.
 * @param {string} lang Locale.
 * @returns {string} HTML.
 */
function copyStatePill(group, linkId, link, p, lang) {
  const h = hiddenOn(group, linkId, p);
  if (!link.objects[p] && !h?.snapshot) {
    return pill(t('status.missing', lang), COLOR_MUTED);
  }
  return h
    ? pill(t('players.hidden', lang), COLOR_HIDDEN)
    : pill(t('players.shown', lang), COLOR_SHOWN);
}

/**
 * Whispers the status of objects: links, pages and hidden copies.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
export function showStatus(ctx) {
  const lang = getLang();
  const parts = [];
  for (const obj of (ctx.objects || []).slice(0, 12)) {
    const label = truncate(
      obj.get('name') || obj.get('text') || t(`types.${obj.get('_type')}`, lang),
      24
    );
    const found = linkOf(obj.id);
    if (!found) {
      const group = groupOfPage(obj.get('_pageid'));
      const why = group?.pageOnly.includes(obj.id)
        ? t('status.pageOnly', lang)
        : t('status.notLinked', lang);
      parts.push(buildSectionLabel(label), buildNote(why));
      continue;
    }
    const { group, linkId, link } = found;
    const pages = group.pages.map((p) =>
      buildRow(truncate(pageName(p), 24), copyStatePill(group, linkId, link, p, lang))
    );
    parts.push(buildSectionLabel(`${label} · ${group.name}`), ...pages);
  }
  if (!parts.length) {
    parts.push(buildNote(t('errors.nothingSelected', lang)));
  }
  whisper(ctx.playerId, t('titles.status', lang), parts);
}

/**
 * Whispers a group's recycle bin.
 *
 * @param {object} ctx Command context.
 * @param {object} group Group.
 * @returns {void}
 */
export function showRecycle(ctx, group) {
  const lang = getLang();
  const parts = [];
  if (!group.recycle.length) {
    parts.push(buildNote(t('recycle.empty', lang)));
  }
  const rows = group.recycle.slice(0, 15).map((entry, n) => {
    const names = entry.items
      .map((i) => i.props?.name || i.props?.text || t(`types.${i.type}`, lang))
      .filter(Boolean);
    const what = truncate([...new Set(names)].join(', '), 40);
    const reason = t(`recycle.reasons.${entry.reason}`, lang);
    return {
      label: `${n + 1}. ${reason} · ${formatAge(entry.at, lang)} · ${what}`,
      buttons: [
        buildSecondaryButton(
          t('buttons.restore', lang),
          cmd(`recycle ${group.id} restore ${n + 1}`)
        ),
      ],
    };
  });
  if (rows.length) {
    // One column of Restore buttons, one width and height
    parts.push(buildButtonRows(rows, [VALUE_BUTTON_PX]));
  }
  if (group.recycle.length) {
    const emptyQuery = yesNoQuery(t('queries.emptyRecycle', lang), lang);
    parts.push(
      buildDivider(),
      buildButtonGrid([
        buildButton(t('buttons.undo', lang), cmd(`undo ${group.id}`)),
        buildSecondaryButton(
          t('buttons.emptyRecycle', lang),
          cmd(`recycle ${group.id} empty ${emptyQuery}`)
        ),
      ])
    );
  }
  whisper(ctx.playerId, t('titles.recycle', lang, { name: group.name }), parts);
}

/**
 * Whispers a repair report.
 *
 * @param {object} ctx Command context.
 * @param {object} group Group.
 * @param {object} counts Repair counts.
 * @param {boolean} dryRun True for a dry run.
 * @returns {void}
 */
export function showRepair(ctx, group, counts, dryRun) {
  const lang = getLang();
  const rows = [
    'drifted',
    'recreated',
    'removed',
    'dropped',
    'mirrored',
    'leftovers',
    'pageSettings',
  ].map((k) => buildRow(t(`repair.${k}`, lang), String(counts[k])));
  const parts = [
    buildNote(dryRun ? t('repair.dryRunNote', lang) : t('repair.doneNote', lang)),
    ...rows,
  ];
  if (dryRun) {
    parts.push(
      buildDivider(),
      buildButtonGrid([buildButton(t('buttons.repairNow', lang), cmd(`repair ${group.id} yes`))], 1)
    );
  }
  whisper(
    ctx.playerId,
    dryRun
      ? t('titles.dryRun', lang, { name: group.name })
      : t('titles.repaired', lang, { name: group.name }),
    parts
  );
}

/**
 * Whispers the short in-chat help.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
export function showHelp(ctx) {
  const lang = getLang();
  const rows = COMMAND_LIST.map(([c, key]) => {
    const what = escapeForChat(t(`help.${key}`, lang));
    return `<div style="margin:4px 0"><code>${escapeForChat(cmd(c))}</code><br><span style="color:${COLOR_MUTED};font-size:0.85em">${what}</span></div>`;
  });
  rows.push(
    buildNote(t('help.footer', lang, { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME }))
  );
  whisper(ctx.playerId, t('titles.help', lang), rows);
}

/**
 * Whispers a player (not a GM) the page they are on.
 *
 * @param {object} ctx Command context.
 * @returns {void}
 */
export function showWhere(ctx) {
  const lang = getLang();
  const here = pageOfPlayer(ctx.playerId);
  whisperLine(ctx.playerId, escapeForChat(t('players.youAreOn', lang, { page: pageName(here) })));
}
