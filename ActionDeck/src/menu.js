// Chat menus: the main menu, the deck wizard and the settings card.

import {
  buildButton,
  buildButtonGrid,
  buildDivider,
  buildRow,
  buildRows,
  buildSecondaryButton,
  buildSectionLabel,
  whisper,
} from './chat.js';
import {
  BOOLEAN_SETTINGS,
  COMMAND,
  DEFAULT_SETTINGS,
  ENTRY_KIND,
  ENTRY_MODE,
  HANDOUT_HELP_NAME,
  HANDOUT_URL,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTING_CHOICES,
} from './constants.js';
import { isConverted, recipesFor } from './convert.js';
import {
  entryButtons,
  entryLabel,
  groupedEntries,
  isStale,
  listItems,
  ownQuantityAttr,
  resourceValue,
  rowName,
} from './deck.js';
import { LOCALE_DEFINITIONS, packWord, t } from './i18n.js';
import { allPacks, BUILT_IN_PACKS, packFor } from './packs.js';
import { folderReport } from './render.js';
import { controls, rowIds, selectedCharacters } from './sheet.js';
import { getDeck, getLang, getSettings, getState } from './state.js';
import { escapeForChat, ownValue, truncate } from './utils.js';

// Every sub-command, with the key of its help text.
export const COMMAND_LIST = [
  ['', 'menu'],
  ['help', 'help'],
  ['settings', 'settings'],
  ['create', 'create'],
  ['deck <character>', 'deck'],
  ['show <character>', 'show'],
  ['scan <character>', 'scan'],
  ['add <character>', 'add'],
  ['rebuild', 'rebuild'],
  ['use <character> <entry>', 'use'],
  ['adjust <character> <entry> <+1|-1|=n>', 'adjust'],
  ['macro <character> <entry:button> <macro|action>', 'macro'],
  ['macros', 'macros'],
  ['undo <character>', 'undo'],
  ['convert <character> <entry> <recipe>', 'convert'],
  ['revert <character> <entry>', 'revert'],
  ['pack list|export|load|remove <id>', 'pack'],
  ['copy <character> --to <character>', 'copy'],
  ['shared', 'shared'],
  ['templates [character]', 'templates'],
  ['template create --master <master> --to <character>', 'templateCreate'],
  ['template master --master <master>', 'templateMaster'],
  ['template master --master <master> --calc <field>|<text>', 'templateMasterCalc'],
  ['template rows', 'templateRows'],
  ['template reapply --master <master>', 'templateReapply'],
  ['template reapply --all --preview', 'templatePreview'],
  ['template reapply --row <row> --force', 'templateForce'],
  ['template adopt --row <row> --as <name> --link <sections>', 'templateAdopt'],
  ['template delete --row <row> --confirm yes', 'templateDelete'],
  ['template character <character>', 'templateCharacter'],
];

/**
 * Says whether a player may change a character's deck.
 *
 * @param {string} playerId Player ID.
 * @param {object} character Roll20 character.
 * @returns {boolean} True when they may.
 */
export function canEdit(playerId, character) {
  return (
    playerIsGM(playerId) ||
    (getSettings().wizardAccess === 'players' && controls(playerId, character))
  );
}

/**
 * Builds a link that opens a handout.
 *
 * @param {string} handoutId Handout ID.
 * @param {string} label Link text.
 * @returns {string} HTML anchor.
 */
function handoutLink(handoutId, label) {
  return buildButton(label, `${HANDOUT_URL}${handoutId}`);
}

/**
 * Shows the main menu: decks for the selected tokens, every deck, settings.
 *
 * @param {object} msg Chat message.
 * @returns {void}
 */
export function showMenu(msg) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const selected = selectedCharacters(msg).filter((c) => controls(msg.playerid, c));
  const parts = selected.length > 0 ? selectedRows(msg, selected, tr) : [];
  const decks = Object.keys(getState().decks)
    .map((id) => getObj('character', id))
    .filter((c) => c && controls(msg.playerid, c))
    // Decks of the selected tokens are already listed above.
    .filter((c) => !selected.some((s) => s.id === c.id))
    .sort((a, b) => String(a.get('name')).localeCompare(String(b.get('name'))));
  parts.push(buildSectionLabel(tr('menu.decks')));
  if (decks.length === 0 && selected.length === 0) {
    parts.push(`<div>${tr('menu.noDecks')}</div>`);
  }
  parts.push(
    ...buildRows(
      decks.map((character) => [
        character.get('name'),
        buildSecondaryButton(tr('buttons.manage'), `${COMMAND} deck ${character.id}`),
      ])
    ),
    buildDivider(),
    buildButtonGrid(menuTools(msg, tr)),
    ...folderNotice(msg, tr)
  );
  whisper(msg.playerid, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, parts);
}

/**
 * The main menu's rows for the selected tokens: Manage, or Create a deck.
 *
 * @param {object} msg Chat message.
 * @param {object[]} selected Characters of the selected tokens.
 * @param {Function} tr Translator.
 * @returns {string[]} Parts.
 */
function selectedRows(msg, selected, tr) {
  const rows = selected.map((character) => {
    let action = '';
    if (getDeck(character.id)) {
      action = buildButton(tr('buttons.manage'), `${COMMAND} deck ${character.id}`);
    } else if (canEdit(msg.playerid, character)) {
      action = buildButton(tr('buttons.createDeck'), `${COMMAND} create ${character.id}`);
    }
    return [character.get('name'), action];
  });
  return [buildSectionLabel(tr('menu.selected')), ...buildRows(rows), buildDivider()];
}

/**
 * The main menu's tool buttons: Help, and the GM's tools.
 *
 * @param {object} msg Chat message.
 * @param {Function} tr Translator.
 * @returns {string[]} Buttons.
 */
function menuTools(msg, tr) {
  const help = buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`);
  if (!playerIsGM(msg.playerid)) {
    return [help];
  }
  return [
    buildSecondaryButton(tr('buttons.settings'), `${COMMAND} settings`),
    buildSecondaryButton(tr('buttons.rebuildAll'), `${COMMAND} rebuild all`),
    buildSecondaryButton(tr('buttons.macros'), `${COMMAND} macros`),
    buildSecondaryButton(tr('buttons.packs'), `${COMMAND} pack list`),
    buildSecondaryButton(tr('buttons.shared'), `${COMMAND} shared`),
    buildSecondaryButton(tr('buttons.templates'), `${COMMAND} templates`),
    help,
  ];
}

/**
 * The GM's reminder about decks outside the journal folder, if any.
 *
 * @param {object} msg Chat message.
 * @param {Function} tr Translator.
 * @returns {string[]} Parts: none, or a divider and the reminder.
 */
function folderNotice(msg, tr) {
  const folder = playerIsGM(msg.playerid) ? folderReport() : null;
  if (!folder || folder.outside.length === 0) {
    return [];
  }
  const text = tr(folder.exists ? 'menu.folderOutside' : 'menu.folderMissing', {
    folder: escapeForChat(folder.folder),
    decks: escapeForChat(folder.outside.join(', ')),
  });
  return [buildDivider(), `<div style="font-size:0.9em">${text}</div>`];
}

/**
 * Shows the menu for one deck: open it, and for those who may edit, every
 * entry with its Edit button.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @returns {void}
 */
export function showDeckMenu(msg, character) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const deck = getDeck(character.id);
  const id = character.id;
  const parts = [];
  const top = [];
  if (deck?.handoutId) {
    top.push(handoutLink(deck.handoutId, tr('buttons.open')));
  }
  top.push(buildSecondaryButton(tr('buttons.showInChat'), `${COMMAND} show ${id}`));
  parts.push(buildButtonGrid(top));
  if (canEdit(msg.playerid, character)) {
    parts.push(
      buildButtonGrid([
        buildButton(tr('buttons.add'), `${COMMAND} add ${id}`),
        buildSecondaryButton(tr('buttons.scan'), `${COMMAND} scan ${id}`),
        buildSecondaryButton(tr('buttons.rebuild'), `${COMMAND} rebuild ${id}`),
        buildSecondaryButton(
          tr('buttons.deleteDeck'),
          `${COMMAND} delete ${id} ?{${tr('prompts.deleteDeck')}|${tr('prompts.no')},no|${tr('prompts.yes')},yes}`
        ),
        buildSecondaryButton(
          tr('buttons.copyDeck'),
          `${COMMAND} copy ${id} --to ?{${tr('prompts.copyTo')}}`
        ),
        // Row templates write to the sheet, so they are the GM's.
        playerIsGM(msg.playerid)
          ? buildSecondaryButton(tr('buttons.newRow'), `${COMMAND} templates ${id}`)
          : '',
        getState().recycle.some((r) => r.charId === id)
          ? buildSecondaryButton(tr('buttons.undo'), `${COMMAND} undo ${id}`)
          : '',
      ])
    );
    for (const { group, entries } of groupedEntries(id)) {
      parts.push(buildSectionLabel(group ? packWord(group, lang) : tr('deck.ungrouped')));
      const rows = entries.map((entry) => {
        const label = truncate(packWord(entryLabel(id, entry), lang), 34);
        return [
          isStale(id, entry) ? `${label} ✗` : label,
          buildSecondaryButton(tr('buttons.edit'), `${COMMAND} entry ${id} ${entry.id}`),
        ];
      });
      parts.push(...buildRows(rows));
    }
  }
  whisper(msg.playerid, tr('titles.deck', { character: character.get('name') }), parts);
}

/**
 * Shows a deck's buttons in chat, for people who prefer chat to the handout.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @returns {void}
 */
export function showDeckInChat(msg, character) {
  const lang = getLang();
  const id = character.id;
  const parts = [];
  for (const { group, entries } of groupedEntries(id)) {
    parts.push(buildSectionLabel(group ? packWord(group, lang) : t('deck.ungrouped', lang)));
    for (const entry of entries) {
      const made = entryButtons(id, entry).map((b) =>
        (b.primary ? buildButton : buildSecondaryButton)(packWord(b.label, lang), b.command)
      );
      if (entry.kind === ENTRY_KIND.RESOURCE && made.length === 2 && !isStale(id, entry)) {
        // As in the deck handout, the count sits between the two buttons.
        const { value, max } = resourceValue(id, entry);
        const shown = max === null ? `${value}` : `${value} / ${max}`;
        made.splice(1, 0, `<span style="font-weight:bold;margin:0 6px">${shown}</span>`);
      }
      parts.push(buildRow(truncate(packWord(entryLabel(id, entry), lang), 30), made));
    }
  }
  if (parts.length === 0) {
    parts.push(`<div>${t('deck.empty', lang, { command: COMMAND })}</div>`);
  }
  whisper(msg.playerid, character.get('name'), parts);
}

/**
 * Shows what can be added to a deck.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @returns {void}
 */
export function showAddMenu(msg, character) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const id = character.id;
  const pack = packFor(id);
  const parts = [buildSectionLabel(tr('wizard.fromSheet', { pack: packWord(pack.name, lang) }))];
  const sections = Object.entries(pack.sections).map(([key, def]) =>
    buildButton(packWord(def.label, lang), `${COMMAND} add ${id} rows ${key}`)
  );
  parts.push(buildButtonGrid(sections) || `<div>${tr('wizard.noSections')}</div>`);
  const groups = [...new Set(Object.values(pack.checks || {}).map((c) => c.group || 'Checks'))];
  if (groups.length > 0) {
    parts.push(
      buildSectionLabel(tr('wizard.checks')),
      buildButtonGrid(
        groups.map((g) =>
          buildButton(packWord(g, lang), `${COMMAND} add ${id} checks ${g.replaceAll(' ', '_')}`)
        )
      )
    );
  }
  parts.push(buildSectionLabel(tr('wizard.counters')));
  const counters = Object.entries(pack.resources).map(([key, def]) =>
    buildSecondaryButton(packWord(def.label, lang), `${COMMAND} add ${id} resource ${key}`)
  );
  if (pack.items) {
    counters.push(buildSecondaryButton(tr('buttons.itemCounter'), `${COMMAND} add ${id} items`));
  }
  counters.push(
    buildSecondaryButton(
      tr('buttons.otherAttribute'),
      `${COMMAND} add ${id} attr --attr ?{${tr('prompts.attrName')}} --label ?{${tr('prompts.label')}}`
    )
  );
  const commandButton = buildSecondaryButton(
    tr('buttons.commandButton'),
    `${COMMAND} add ${id} command --label ?{${tr('prompts.label')}} --cmd ?{${tr('prompts.command')}}`
  );
  parts.push(
    buildButtonGrid(counters),
    buildSectionLabel(tr('wizard.commands')),
    `<div>${commandButton}</div>`
  );
  if (playerIsGM(msg.playerid)) {
    const newRow = buildSecondaryButton(tr('buttons.newRow'), `${COMMAND} templates ${id}`);
    parts.push(buildSectionLabel(tr('wizard.templates')), `<div>${newRow}</div>`);
  }
  parts.push(buildDivider(), buildSecondaryButton(tr('buttons.back'), `${COMMAND} deck ${id}`));
  whisper(msg.playerid, tr('titles.add', { character: character.get('name') }), parts);
}

/**
 * Shows the rows of a sheet section, each with an Add button.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @param {string} section Section name.
 * @returns {void}
 */
export function showRows(msg, character, section) {
  const lang = getLang();
  const id = character.id;
  const pack = packFor(id);
  const def = ownValue(pack.sections, section);
  const deck = getDeck(id);
  const list = (def ? rowIds(id, section) : []).map((rowId) => {
    const name = truncate(rowName(id, pack, section, rowId) || '?', 34);
    const have = deck?.entries.some(
      (e) => e.kind === ENTRY_KIND.ROW && e.section === section && e.rowId === rowId
    );
    return [
      name,
      have
        ? `<span>✓</span>`
        : buildButton(t('buttons.addThis', lang), `${COMMAND} add ${id} row ${section} ${rowId}`),
    ];
  });
  const parts = buildRows(list);
  const rows = list.length;
  if (rows === 0) {
    parts.push(`<div>${t('wizard.noRows', lang)}</div>`);
  }
  parts.push(
    buildDivider(),
    buildButtonGrid([
      rows > 1
        ? buildSecondaryButton(t('buttons.addAll', lang), `${COMMAND} scan ${id} ${section}`)
        : '',
      buildSecondaryButton(t('buttons.back', lang), `${COMMAND} add ${id}`),
    ])
  );
  whisper(msg.playerid, def?.label ? packWord(def.label, lang) : section, parts);
}

/**
 * Shows one group of the pack's checks (skills, saves), each with an Add button.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @param {string} group Group name, with "_" for spaces.
 * @returns {void}
 */
export function showChecks(msg, character, group) {
  const lang = getLang();
  const id = character.id;
  const wanted = String(group || '').replaceAll('_', ' ');
  const deck = getDeck(id);
  const list = Object.entries(packFor(id).checks || {})
    .filter(([, check]) => (check.group || 'Checks') === wanted)
    .map(([key, check]) => {
      const have = deck?.entries.some((e) => e.kind === ENTRY_KIND.CHECK && e.key === key);
      return [
        check.label ? packWord(check.label, lang) : key,
        have
          ? `<span>✓</span>`
          : buildButton(t('buttons.addThis', lang), `${COMMAND} add ${id} check ${key}`),
      ];
    });
  const parts = buildRows(list);
  parts.push(
    buildDivider(),
    buildButtonGrid([buildSecondaryButton(t('buttons.back', lang), `${COMMAND} add ${id}`)])
  );
  whisper(msg.playerid, packWord(wanted, lang), parts);
}

/**
 * Shows the character's countable items, to add a counter or pick ammunition.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @param {string} [entryId] Entry choosing its ammunition; a counter is added when omitted.
 * @returns {void}
 */
export function showItems(msg, character, entryId) {
  const lang = getLang();
  const id = character.id;
  const list = [];
  const entry = entryId ? getDeck(id)?.entries.find((e) => e.id === entryId) : null;
  if (entry && ownQuantityAttr(id, entry)) {
    list.push([
      t('wizard.ownCount', lang),
      buildButton(t('buttons.useThis', lang), `${COMMAND} ammo ${id} ${entryId} own`),
    ]);
  }
  for (const item of listItems(id)) {
    const command = entryId
      ? `${COMMAND} ammo ${id} ${entryId} ${item.rowId}`
      : `${COMMAND} add ${id} item ${item.rowId}`;
    list.push([
      `${truncate(item.name, 28)} (${item.quantity || '0'})`,
      buildButton(t(entryId ? 'buttons.useThis' : 'buttons.addThis', lang), command),
    ]);
  }
  const parts = buildRows(list);
  if (parts.length === 0) {
    parts.push(`<div>${t('wizard.noItems', lang)}</div>`);
  }
  if (entryId) {
    parts.push(
      buildButtonGrid([
        buildSecondaryButton(t('buttons.noAmmo', lang), `${COMMAND} ammo ${id} ${entryId} none`),
      ])
    );
  }
  whisper(msg.playerid, t(entryId ? 'titles.ammo' : 'titles.items', lang), parts);
}

/**
 * The edit card's rows for a button that rolls: card or sheet roll, and ammunition.
 *
 * @param {string} id Character ID.
 * @param {object} entry Row or check entry.
 * @param {string} ref "<character id> <entry id>".
 * @param {Function} tr Translator.
 * @returns {string[]} Rows.
 */
function rollControls(id, entry, ref, tr) {
  const sheet = entry.mode === ENTRY_MODE.SHEET;
  const rows = [
    [
      tr('entry.mode'),
      buildSecondaryButton(
        tr(sheet ? 'entry.modeSheet' : 'entry.modeCard'),
        `${COMMAND} mode ${ref} ${sheet ? 'card' : 'sheet'}`
      ),
    ],
  ];
  const section = packFor(id).sections[entry.section];
  if (section?.ammo || section?.quantityField) {
    rows.push([
      tr('entry.ammo'),
      buildSecondaryButton(
        entry.ammoAttr ? entry.ammoLabel : tr('entry.ammoNone'),
        `${COMMAND} ammo ${ref}`
      ),
    ]);
  }
  return rows;
}

/**
 * The edit card's rows for a sheet row: targets, the whole section, and the
 * GM's row recipes.
 *
 * @param {object} msg Chat message.
 * @param {string} id Character ID.
 * @param {object} entry Row entry.
 * @param {string} ref "<character id> <entry id>".
 * @param {Function} tr Translator.
 * @returns {Array<string[]>} Label and button of each row.
 */
function rowControls(msg, id, entry, ref, tr) {
  const rows = [];
  if (packFor(id).sections[entry.section]?.targets && packFor(id).outcome) {
    rows.push([
      tr('entry.target'),
      buildSecondaryButton(
        tr(entry.target ? 'entry.targetOn' : 'entry.targetOff'),
        `${COMMAND} target ${ref} ${entry.target ? 'off' : 'on'}`
      ),
    ]);
  }
  rows.push([
    tr('entry.likeSection'),
    buildSecondaryButton(tr('buttons.likeSection'), `${COMMAND} likesection ${ref}`),
  ]);
  if (!playerIsGM(msg.playerid)) {
    return rows;
  }
  if (isConverted(id, entry)) {
    rows.push([
      tr('entry.converted'),
      buildSecondaryButton(tr('buttons.revert'), `${COMMAND} revert ${ref}`),
    ]);
    return rows;
  }
  for (const recipe of recipesFor(id, entry)) {
    rows.push([
      packWord(recipe.label, getLang()),
      buildSecondaryButton(tr('buttons.convert'), `${COMMAND} convert ${ref} ${recipe.id}`),
    ]);
  }
  return rows;
}

/**
 * Shows the edit card for one entry.
 *
 * @param {object} msg Chat message.
 * @param {object} character Roll20 character.
 * @param {object} entry Deck entry.
 * @returns {void}
 */
export function showEntry(msg, character, entry) {
  const lang = getLang();
  const tr = (key, vars) => t(key, lang, vars);
  const id = character.id;
  const ref = `${id} ${entry.id}`;
  const parts = [
    buildRow(tr('entry.kind'), tr(`entry.kinds.${entry.kind}`)),
    buildRow(tr('entry.group'), escapeForChat(entry.group ? packWord(entry.group, lang) : '-')),
  ];
  const controls = [];
  if (entry.kind === ENTRY_KIND.ROW || entry.kind === ENTRY_KIND.CHECK) {
    controls.push(...rollControls(id, entry, ref, tr));
  }
  if (entry.kind === ENTRY_KIND.ROW) {
    controls.push(...rowControls(msg, id, entry, ref, tr));
  }
  parts.push(
    ...buildRows(controls),
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(
        tr('buttons.rename'),
        `${COMMAND} rename ${ref} --label ?{${tr('prompts.label')}}`
      ),
      buildSecondaryButton(
        tr('buttons.regroup'),
        `${COMMAND} group ${ref} --label ?{${tr('prompts.group')}|${entry.group}}`
      ),
      buildSecondaryButton('▲', `${COMMAND} move ${ref} up`),
      buildSecondaryButton('▼', `${COMMAND} move ${ref} down`),
      buildSecondaryButton(tr('buttons.remove'), `${COMMAND} remove ${ref}`),
      buildSecondaryButton(tr('buttons.back'), `${COMMAND} deck ${id}`),
    ])
  );
  whisper(msg.playerid, packWord(entryLabel(id, entry), lang), parts);
}

/**
 * Builds the button that changes one setting.
 *
 * @param {string} key Setting key.
 * @param {object} settings Current settings.
 * @param {string} label Setting label.
 * @param {string} lang Language code.
 * @returns {string} Button HTML.
 */
function settingControl(key, settings, label, lang) {
  if (key === 'language') {
    const options = LOCALE_DEFINITIONS.map(
      (l) => `${(l.nativeName || l.name).replace(/[|,{}]/g, ' ')},${l.code}`
    ).join('|');
    const current = LOCALE_DEFINITIONS.find((l) => l.code === settings.language);
    return buildSecondaryButton(
      current?.nativeName || current?.name || settings.language,
      `${COMMAND} set language ?{${label}|${options}}`
    );
  }
  if (key === 'pack') {
    const packs = allPacks();
    const options = [
      `${t('settings.pack.auto', lang)},auto`,
      ...Object.values(packs).map(
        (p) => `${packWord(p.name, lang).replace(/[|,{}]/g, ' ')},${p.id}`
      ),
    ].join('|');
    return buildSecondaryButton(
      packs[settings.pack]
        ? packWord(packs[settings.pack].name, lang)
        : t('settings.pack.auto', lang),
      `${COMMAND} set pack ?{${label}|${options}}`
    );
  }
  const flag = BOOLEAN_SETTINGS.includes(key);
  if (SETTING_CHOICES[key] || flag) {
    const choices = flag ? ['on', 'off'] : SETTING_CHOICES[key];
    let current = settings[key];
    if (flag) {
      current = current ? 'on' : 'off';
    }
    const optionText = (c) => t(`settings.${key}.options.${c}`, lang);
    const options = choices.map((c) => `${optionText(c)},${c}`).join('|');
    return buildSecondaryButton(
      optionText(current),
      `${COMMAND} set ${key} ?{${label}|${options}}`
    );
  }
  return buildSecondaryButton(
    String(settings[key]),
    `${COMMAND} set ${key} ?{${label}|${settings[key]}}`
  );
}

/**
 * Shows the settings card (GM).
 *
 * @param {string} playerId Player ID.
 * @returns {void}
 */
export function showSettings(playerId) {
  const lang = getLang();
  const settings = getSettings();
  const parts = buildRows(
    Object.keys(DEFAULT_SETTINGS).map((key) => {
      const label = t(`settings.${key}.label`, lang);
      return [label, settingControl(key, settings, label, lang)];
    })
  );
  whisper(playerId, t('titles.settings', lang), parts);
}

/**
 * Shows the command list, with a link to the Help handout for the GM.
 *
 * @param {string} playerId Player ID.
 * @returns {void}
 */
export function showHelp(playerId) {
  const lang = getLang();
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  const rows = COMMAND_LIST.map(([cmd, key]) =>
    buildRow(`${COMMAND} ${cmd}`.trim(), escapeForChat(t(`help.${key}`, lang)))
  );
  if (handout && playerIsGM(playerId)) {
    rows.unshift(`<div>${handoutLink(handout.id, HANDOUT_HELP_NAME)}</div>`, buildDivider());
  }
  whisper(playerId, t('titles.help', lang), rows);
}

/**
 * Shows the macros ActionDeck has made, with Remove buttons (GM).
 *
 * @param {string} playerId Player ID.
 * @returns {void}
 */
export function showMacros(playerId) {
  const lang = getLang();
  const rows = buildRows(
    getState().macros.map((m) => {
      const owner =
        m.kind === 'action'
          ? getObj('character', m.charId)?.get('name')
          : getObj('player', m.playerId)?.get('displayname');
      return [
        `${m.name} (${owner || '?'})`,
        buildSecondaryButton(t('buttons.remove', lang), `${COMMAND} macro remove ${m.id}`),
      ];
    })
  );
  whisper(
    playerId,
    t('titles.macros', lang),
    rows.length > 0 ? rows : `<div>${t('macro.none', lang)}</div>`
  );
}

const PACK_BUTTON_COLUMNS = 3;

/**
 * Shows the packs, with buttons to write one to a handout for editing and
 * to load it back (GM).
 *
 * @param {string} playerId Player ID.
 * @returns {void}
 */
export function showPacks(playerId) {
  const lang = getLang();
  const loaded = getState().packs;
  const parts = [`<div>${t('packs.intro', lang)}</div>`, buildDivider()];
  for (const pack of Object.values(allPacks())) {
    const tagKey = BUILT_IN_PACKS[pack.id] ? 'packs.replaced' : 'packs.loaded';
    const tag = loaded[pack.id] ? ` (${t(tagKey, lang)})` : '';
    const buttons = [
      buildSecondaryButton(t('buttons.packExport', lang), `${COMMAND} pack export ${pack.id}`),
      buildSecondaryButton(t('buttons.packLoad', lang), `${COMMAND} pack load ${pack.id}`),
    ];
    if (loaded[pack.id]) {
      buttons.push(
        buildSecondaryButton(t('buttons.remove', lang), `${COMMAND} pack remove ${pack.id}`)
      );
    }
    parts.push(
      `<div><strong>${escapeForChat(packWord(pack.name, lang))}</strong>${tag}</div>`,
      // Three columns for every pack, so the buttons line up from pack to pack.
      buildButtonGrid(buttons, PACK_BUTTON_COLUMNS)
    );
  }
  parts.push(
    buildDivider(),
    buildButtonGrid([
      buildSecondaryButton(
        t('buttons.packLoadNew', lang),
        `${COMMAND} pack load ?{${t('prompts.packId', lang)}}`
      ),
    ])
  );
  whisper(playerId, t('titles.packs', lang), parts);
}
