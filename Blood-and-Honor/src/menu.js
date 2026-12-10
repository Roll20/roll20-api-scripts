// Chat cards: the main menu, settings, blood levels, amounts, images, status
// and help.

import {
  button,
  buildButtonGrid,
  buildButtonRows,
  buildDivider,
  buildNote,
  buildRow,
  buildSectionLabel,
  buttonLines,
  VALUE_BUTTON_PX,
  whisper,
} from './chat.js';
import {
  AMOUNT_FIELDS,
  AMOUNT_NAMES,
  AMOUNT_RANGES,
  BOOLEAN_SETTINGS,
  COLOR_FAILURE,
  COLOR_SUCCESS,
  COLOUR_NAMES,
  COMMAND,
  IMAGE_SLOTS,
  LEVEL_AMOUNTS,
  MAX_LEVELS,
  NUMBER_SETTINGS,
  SCRIPT_VERSION,
  SETTING_CHOICES,
} from './constants.js';
import { countAll, countBlood } from './decals.js';
import { hpBarSource } from './hp.js';
import { getLtrMark, isRtl, LOCALE_DEFINITIONS, t } from './i18n.js';
import { candidates, defaultAddress } from './images.js';
import { deathTrackerBloodied, deathTrackerInstalled, modsFound } from './integration.js';
import { getLang, getSettings, getState, isPageOff } from './state.js';
import { activeLevels } from './triggers.js';
import { colourHex, escapeForChat, escapeHtml, isRecord, toText, truncate } from './utils.js';

// Every command, with the key of its description under help.*. Shared by the
// help card and the Help handout.
export const COMMAND_LIST = [
  ['', 'menu'],
  ['on | off', 'onOff'],
  ['page on | off', 'page'],
  ['clear [page | selected | all] [--sweep]', 'clear'],
  ['undo', 'undo'],
  ['front', 'front'],
  ['spatter [light | moderate | heavy]', 'spatter'],
  ['pool', 'pool'],
  ['trail', 'trail'],
  ['set colour <colour | default>', 'setColour'],
  ['set bleed on | off', 'setBleed'],
  ['set clear', 'setClear'],
  ['level <n> <percent> <light | moderate | heavy | off>', 'level'],
  ['level add | remove <n> | reset', 'levelManage'],
  ['amount <light | moderate | heavy> <min> <max> <size> <hit> <move>', 'amount'],
  ['amount reset', 'amountReset'],
  ['image set <slot> [address | default | off]', 'imageSet'],
  ['image add <spatter | pool> [address]', 'imageAdd'],
  ['image list | remove <spatter | pool> <n> | reset', 'imageManage'],
  ['config [setting value]', 'config'],
  ['config reset', 'configReset'],
  ['status', 'status'],
  ['journal rebuild', 'journal'],
  ['help', 'help'],
];

// Button columns of the levels card (percent, amount, remove) and the images
// card (Replace, Default, Off), in pixels. Within a card every button column
// has the same width.
const LEVEL_BUTTON_PX = [62, 62, 62];
const IMAGE_BUTTON_PX = [62, 62, 62];

// The settings card's sections and what is in each.
export const SETTING_SECTIONS = [
  ['general', ['enabled', 'bleeders', 'colour', 'language', 'showReadyMessage']],
  ['hp', ['hpBar', 'followBloodied', 'watch']],
  ['blood', ['spatter', 'trail', 'pool', 'poolOn', 'trailSpacing', 'trailMax']],
  ['limits', ['pageCap', 'lifetime', 'playersClear']],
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
 * Builds one option of a roll query: a label and the value it sends.
 *
 * @param {string} label Label (made safe here).
 * @param {string|number} value Value sent.
 * @returns {string} Option text.
 */
function option(label, value) {
  return queryText(label) + ',' + value;
}

/**
 * Builds a roll query that asks for a value.
 *
 * @param {string} prompt Question (made safe here).
 * @param {string|string[]} options Options from option(), or a default value.
 * @returns {string} Query text.
 */
function query(prompt, options) {
  const list = Array.isArray(options) ? options.join('|') : options;
  return '?{' + queryText(prompt) + '|' + list + '}';
}

/**
 * Builds a query that asks for an amount (light, moderate, heavy and,
 * optionally, off).
 *
 * @param {string} lang Locale.
 * @param {string[]} [names=AMOUNT_NAMES] Amounts offered.
 * @returns {string} Query text.
 */
function amountQuery(lang, names = AMOUNT_NAMES) {
  return query(
    t('prompts.amount', lang),
    names.map((a) => option(t('amounts.' + a, lang), a))
  );
}

/**
 * Builds a query that asks "are you sure?" before a big change.
 *
 * @param {string} promptKey Key of the question.
 * @param {string} goKey Key of the button that goes ahead.
 * @param {string} go Value sent to go ahead.
 * @param {string} stay Value sent to cancel.
 * @param {string} lang Locale.
 * @returns {string} Query text.
 */
function confirmQuery(promptKey, goKey, go, stay, lang) {
  return query(t(promptKey, lang), [
    option(t('buttons.cancel', lang), stay),
    option(t(goKey, lang), go),
  ]);
}

/**
 * Returns the page a player is looking at: the GM's last page, or for a
 * player the page they have been put on.
 *
 * @param {string} playerId Player ID.
 * @returns {string} Page ID.
 */
export function pageOf(playerId) {
  const campaign = Campaign();
  const player = getObj('player', playerId);
  if (player && playerIsGM(playerId)) {
    return toText(player.get('_lastpage')) || toText(campaign.get('playerpageid'));
  }
  const own = campaign.get('playerspecificpages');
  return (isRecord(own) && toText(own[playerId])) || toText(campaign.get('playerpageid'));
}

/**
 * Returns a page's name for chat.
 *
 * @param {string} pageId Page ID.
 * @param {string} lang Locale.
 * @returns {string} Escaped name.
 */
function pageName(pageId, lang) {
  const page = getObj('page', pageId);
  return escapeForChat(truncate(toText(page?.get('name')) || t('status.unnamedPage', lang), 28));
}

/**
 * Builds a coloured On or Off label.
 *
 * @param {boolean} on Whether it is on.
 * @param {string} lang Locale.
 * @returns {string} HTML.
 */
function onOff(on, lang) {
  return `<span style="color:${on ? COLOR_SUCCESS : COLOR_FAILURE};font-weight:bold">${escapeHtml(t(on ? 'buttons.on' : 'buttons.off', lang))}</span>`;
}

// Small print under a row or at the foot of a card.
const note = buildNote;

/**
 * Describes a colour.
 *
 * @param {string} colour Colour name or #rrggbb.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
export function colourLabel(colour, lang) {
  return Object.hasOwn(COLOUR_NAMES, colour) ? t(`colours.${colour}`, lang) : colour;
}

/**
 * Builds a colour swatch.
 *
 * @param {string} colour Colour name or #rrggbb.
 * @returns {string} HTML.
 */
function swatch(colour) {
  return `<span style="display:inline-block;width:0.8em;height:0.8em;border-radius:50%;background:${colourHex(colour)};border:1px solid #000;vertical-align:-0.05em;margin-right:4px"></span>`;
}

/**
 * Builds the options of a colour query.
 *
 * @param {string} lang Locale.
 * @returns {string} Options, separated by |.
 */
function colourOptions(lang) {
  return Object.keys(COLOUR_NAMES)
    .map((name) => option(t('colours.' + name, lang), name))
    .join('|');
}

/**
 * Sends the main menu.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showMenu(playerId) {
  const lang = getLang();
  const settings = getSettings();
  const pageId = pageOf(playerId);
  const pageOn = !isPageOff(pageId);
  const b = (key, cmd) => button(t(`buttons.${key}`, lang), `${COMMAND} ${cmd}`, { primary: true });
  const b2 = (key, cmd) => button(t(`buttons.${key}`, lang), `${COMMAND} ${cmd}`);
  const pageCommand = pageOn ? 'page off' : 'page on';
  whisper(playerId, t('titles.menu', lang), [
    buildButtonRows([
      {
        labelHtml: `${escapeHtml(t('menu.blood', lang))} · ${onOff(settings.enabled, lang)}`,
        buttons: [b2(settings.enabled ? 'turnOff' : 'turnOn', settings.enabled ? 'off' : 'on')],
      },
      {
        labelHtml: `${escapeHtml(t('menu.page', lang, { page: pageName(pageId, lang) }))} · ${onOff(pageOn, lang)}`,
        buttons: [b2(pageOn ? 'turnOff' : 'turnOn', pageCommand)],
      },
    ]),
    buildRow(
      t('menu.count', lang),
      `${getLtrMark(lang)}<strong>${countBlood(pageId)}</strong> / ${settings.pageCap}`
    ),
    buildSectionLabel(t('sections.clear', lang)),
    buildButtonGrid([
      b('clearPage', 'clear page'),
      b('clearSelected', 'clear selected'),
      b2(
        'clearAll',
        'clear ' + confirmQuery('prompts.clearAll', 'buttons.clearAll', 'all', 'none', lang)
      ),
      b2('undo', 'undo'),
      b2('front', 'front'),
    ]),
    buildSectionLabel(t('sections.byHand', lang)),
    buildButtonGrid(
      [b('spatter', 'spatter ' + amountQuery(lang)), b('pool', 'pool'), b('trail', 'trail')],
      3
    ),
    buildSectionLabel(t('sections.selected', lang)),
    buildButtonGrid([
      b2(
        'colour',
        'set colour ' +
          query(t('prompts.colour', lang), [
            option(t('choices.defaultColour', lang), 'default'),
            colourOptions(lang),
          ])
      ),
      b2('bleedOn', 'set bleed on'),
      b2('bleedOff', 'set bleed off'),
      b2('clearRule', 'set clear'),
    ]),
    buildSectionLabel(t('sections.setUp', lang)),
    buildButtonGrid([
      b2('settings', 'config'),
      b2('levels', 'level'),
      b2('amounts', 'amount'),
      b2('images', 'image list'),
      b2('status', 'status'),
      b2('help', 'help'),
    ]),
    note(`v${SCRIPT_VERSION}`),
  ]);
}

/**
 * Describes a setting's value.
 *
 * @param {string} key Setting.
 * @param {*} value Value.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
export function describeValue(key, value, lang) {
  if (BOOLEAN_SETTINGS.includes(key)) {
    return t(value ? 'buttons.on' : 'buttons.off', lang);
  }
  if (key === 'hpBar') {
    if (value !== 'auto') {
      return t('choices.hpBar.bar', lang, { bar: value });
    }
    return t('choices.hpBar.autoNow', lang, { bar: hpBarSource().bar });
  }
  if (key in SETTING_CHOICES) {
    return t(`choices.${key}.${value}`, lang);
  }
  if (key === 'colour') {
    return colourLabel(value, lang);
  }
  if (key === 'lifetime') {
    return value > 0 ? t('choices.minutes', lang, { n: value }) : t('buttons.off', lang);
  }
  if (key === 'trailSpacing') {
    return t('choices.cells', lang, { n: value });
  }
  if (key === 'language') {
    const def = LOCALE_DEFINITIONS.find((d) => d.code === value);
    return def?.nativeName || def?.name || value;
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
  const set = `${COMMAND} config ${key}`;
  const label = t(`settings.${key}`, lang);
  if (BOOLEAN_SETTINGS.includes(key)) {
    return `${set} ${value ? 'off' : 'on'} --menu`;
  }
  let ask = null;
  if (key === 'hpBar') {
    ask = query(
      label,
      SETTING_CHOICES.hpBar.map((v) =>
        v === 'auto'
          ? option(t('choices.hpBar.auto', lang), 'auto')
          : option(t('choices.hpBar.bar', lang, { bar: v }), v)
      )
    );
  } else if (key in SETTING_CHOICES) {
    ask = query(
      label,
      SETTING_CHOICES[key].map((v) => option(t(`choices.${key}.${v}`, lang), v))
    );
  } else if (key === 'colour') {
    ask = query(label, colourOptions(lang));
  } else if (key in NUMBER_SETTINGS) {
    const [min, max] = NUMBER_SETTINGS[key];
    ask = query(`${label} ${min}-${max}`, String(value));
  } else if (key === 'language') {
    ask = query(
      label,
      LOCALE_DEFINITIONS.map((d) => option(d.nativeName || d.name, d.code))
    );
  }
  return ask ? `${set} ${ask} --menu` : set;
}

/**
 * Builds the button of one setting, showing its value.
 *
 * @param {string} key Setting.
 * @param {object} s Settings.
 * @param {string} lang Locale.
 * @returns {object} Button from button().
 */
function settingButton(key, s, lang) {
  return button(truncate(describeValue(key, s[key], lang), 26), settingCommand(key, s[key], lang), {
    prefixHtml: key === 'colour' ? swatch(s.colour) : '',
  });
}

/**
 * Returns the small print shown under a setting, if any.
 *
 * @param {string} key Setting.
 * @param {object} s Settings.
 * @param {string} lang Locale.
 * @returns {string} Note HTML, or ''.
 */
function settingNote(key, s, lang) {
  if (key === 'hpBar' && s.hpBar === 'auto') {
    const from = hpBarSource().from;
    return note(
      from === 'default' ? t('notes.barDefault', lang) : t('notes.barFrom', lang, { mod: from })
    );
  }
  if ((key === 'followBloodied' || key === 'poolOn') && !deathTrackerInstalled()) {
    return note(t('notes.needsDeathTracker', lang));
  }
  return '';
}

/**
 * Builds one section of the settings card: its rows, split where a note
 * sits under a setting.
 *
 * @param {string[]} keys Settings in the section.
 * @param {object} s Settings.
 * @param {string} lang Locale.
 * @param {number} lines Button height in lines.
 * @returns {string[]} HTML parts.
 */
function settingSection(keys, s, lang, lines) {
  const parts = [];
  let rows = [];
  for (const key of keys) {
    rows.push({ label: t(`settings.${key}`, lang), buttons: [settingButton(key, s, lang)] });
    const extra = settingNote(key, s, lang);
    if (extra) {
      parts.push(buildButtonRows(rows, { lines }), extra);
      rows = [];
    }
  }
  if (rows.length) {
    parts.push(buildButtonRows(rows, { lines }));
  }
  return parts;
}

/**
 * Sends the settings card. Every value button has one width and one height
 * (enough for the longest value), so they form one straight column.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showSettings(playerId) {
  const lang = getLang();
  const s = getSettings();
  const allKeys = SETTING_SECTIONS.flatMap(([, keys]) => keys);
  const lines = buttonLines(
    allKeys.map((key) => settingButton(key, s, lang)),
    VALUE_BUTTON_PX
  );
  const parts = SETTING_SECTIONS.flatMap(([section, keys]) => [
    buildSectionLabel(t(`sections.${section}`, lang)),
    ...settingSection(keys, s, lang, lines),
  ]);
  parts.push(
    buildDivider(),
    buildButtonGrid([
      button(t('buttons.levels', lang), `${COMMAND} level`),
      button(t('buttons.amounts', lang), `${COMMAND} amount`),
      button(t('buttons.images', lang), `${COMMAND} image list`),
      button(t('buttons.rebuild', lang), `${COMMAND} journal rebuild`),
      button(
        t('buttons.reset', lang),
        `${COMMAND} config ` + confirmQuery('prompts.reset', 'buttons.reset', 'reset', 'none', lang)
      ),
      button(t('buttons.back', lang), COMMAND, { primary: true }),
    ])
  );
  whisper(playerId, t('titles.settings', lang), parts);
}

/**
 * Sends the blood levels card.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showLevels(playerId) {
  const lang = getLang();
  const levels = getState().levels;
  const askAmount = amountQuery(lang, LEVEL_AMOUNTS);
  const askPercent = (value) => query(t('prompts.percent', lang), String(value));
  const rows = levels.map((level, i) => {
    const n = i + 1;
    return {
      label: t('levels.row', lang, { n }),
      buttons: [
        button(
          `${getLtrMark(lang)}≤ ${level.percent}%`,
          `${COMMAND} level ${n} ${askPercent(level.percent)} ${level.amount} --menu`
        ),
        button(
          t(`amounts.${level.amount}`, lang),
          `${COMMAND} level ${n} ${level.percent} ${askAmount} --menu`
        ),
        levels.length > 1 ? button('✕', `${COMMAND} level remove ${n} --menu`) : null,
      ],
    };
  });
  const parts = [
    note(t('notes.levels', lang)),
    buildButtonRows(rows, { widths: LEVEL_BUTTON_PX }),
    buildRow(t('levels.pool', lang), `<span>${escapeHtml(t('levels.poolAt', lang))}</span>`),
  ];
  const bloodied = deathTrackerBloodied();
  if (getSettings().followBloodied && bloodied !== null) {
    parts.push(note(t('notes.followBloodied', lang, { percent: activeLevels()[0].percent })));
  }
  parts.push(
    buildDivider(),
    buildButtonGrid([
      levels.length < MAX_LEVELS
        ? button(
            t('buttons.addLevel', lang),
            `${COMMAND} level add ${askPercent(20)} ${askAmount} --menu`
          )
        : null,
      button(t('buttons.reset', lang), `${COMMAND} level reset --menu`),
      button(t('buttons.amounts', lang), `${COMMAND} amount`),
      button(t('buttons.back', lang), COMMAND, { primary: true }),
    ])
  );
  whisper(playerId, t('titles.levels', lang), parts);
}

/**
 * Sends the amounts card.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showAmounts(playerId) {
  const lang = getLang();
  const amounts = getState().amounts;
  const parts = [note(t('notes.amounts', lang))];
  for (const name of AMOUNT_NAMES) {
    const rows = AMOUNT_FIELDS.map((field) => {
      const [min, max] = AMOUNT_RANGES[field];
      const value = amounts[name][field];
      const unit = field === 'min' || field === 'max' ? '' : '%';
      return {
        label: t(`amountFields.${field}`, lang),
        buttons: [
          button(
            `${value}${unit}`,
            `${COMMAND} amount ${name} ${field} ` +
              query(`${t('amountFields.' + field, lang)} ${min}-${max}`, String(value)) +
              ' --menu'
          ),
        ],
      };
    });
    parts.push(buildSectionLabel(t(`amounts.${name}`, lang)), buildButtonRows(rows));
  }
  parts.push(
    buildDivider(),
    buildButtonGrid(
      [
        button(t('buttons.reset', lang), `${COMMAND} amount reset --menu`),
        button(t('buttons.levels', lang), `${COMMAND} level`),
        button(t('buttons.back', lang), COMMAND, { primary: true }),
      ],
      3
    )
  );
  whisper(playerId, t('titles.amounts', lang), parts);
}

/**
 * Builds a small picture of a blood image.
 *
 * @param {string} address Image address.
 * @returns {string} HTML.
 */
function thumb(address) {
  return `<img src="${escapeHtml(address)}" style="width:32px;height:32px;vertical-align:middle;margin-right:4px" />`;
}

/**
 * Builds the label of an image row: the picture, then the slot and what is
 * in it.
 *
 * @param {string} picture Picture HTML, or ''.
 * @param {string} text Text (escaped here).
 * @returns {string} HTML.
 */
function imageLabel(picture, text) {
  return `${picture}<span style="font-size:0.95em">${escapeHtml(text)}</span>`;
}

/**
 * Builds the row of one of the nine image slots: Replace, Default and Off
 * always sit in the same three columns, left empty when they do not apply.
 *
 * @param {string} slot Slot.
 * @param {*} value Stored value: '' (default), 'off' or an address.
 * @param {string} lang Locale.
 * @returns {object} Row for buildButtonRows.
 */
function imageSlotRow(slot, value, lang) {
  let stateKey = 'default';
  if (value === 'off') {
    stateKey = 'off';
  } else if (value) {
    stateKey = 'replaced';
  }
  const picture = value === 'off' ? '' : thumb(value || defaultAddress(slot));
  const cmd = `${COMMAND} image set ${slot}`;
  return {
    labelHtml: imageLabel(picture, `${slot} · ${t('images.' + stateKey, lang)}`),
    buttons: [
      button(t('buttons.replace', lang), `${cmd} ${query(t('prompts.address', lang), '')} --menu`),
      value ? button(t('buttons.default', lang), `${cmd} default --menu`) : null,
      value === 'off' ? null : button(t('buttons.off', lang), `${cmd} off --menu`),
    ],
  };
}

/**
 * Sends the images card.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showImages(playerId) {
  const lang = getLang();
  const images = getState().images;
  const parts = [
    note(t('notes.images', lang)),
    buildButtonRows(
      IMAGE_SLOTS.map((slot) => imageSlotRow(slot, images[slot], lang)).map((row) =>
        // No replaced image: no Default column, so no gap.
        IMAGE_SLOTS.some((slot) => images[slot])
          ? row
          : { ...row, buttons: row.buttons.filter((_, i) => i !== 1) }
      ),
      {
        widths: IMAGE_SLOTS.some((slot) => images[slot])
          ? IMAGE_BUTTON_PX
          : IMAGE_BUTTON_PX.slice(1),
      }
    ),
  ];
  for (const kind of ['spatter', 'pool']) {
    parts.push(buildSectionLabel(t(`images.extra.${kind}`, lang)));
    const list = images.extra[kind];
    if (list.length) {
      parts.push(
        buildButtonRows(
          list.map((address, i) => ({
            labelHtml: imageLabel(thumb(address), `${i + 1}`),
            buttons: [
              button(t('buttons.remove', lang), `${COMMAND} image remove ${kind} ${i + 1} --menu`),
            ],
          }))
        )
      );
    } else {
      parts.push(note(t('images.none', lang)));
    }
    parts.push(
      buildButtonGrid([
        button(t('buttons.addSelected', lang), `${COMMAND} image add ${kind} --menu`),
      ])
    );
  }
  parts.push(
    buildDivider(),
    note(
      t('images.inUse', lang, {
        spatters: candidates('spatter').length,
        pools: candidates('pool').length,
      })
    ),
    buildButtonGrid([
      button(
        t('buttons.reset', lang),
        `${COMMAND} image ` +
          confirmQuery('prompts.resetImages', 'buttons.reset', 'reset', 'list', lang) +
          ' --menu'
      ),
      button(t('buttons.back', lang), COMMAND, { primary: true }),
    ])
  );
  whisper(playerId, t('titles.images', lang), parts);
}

/**
 * Describes the blood levels in one line each.
 *
 * @param {string} lang Locale.
 * @returns {string[]} Lines of text.
 */
export function levelLines(lang) {
  return activeLevels().map((level) =>
    t('levels.line', lang, {
      percent: level.percent,
      amount: t(`amounts.${level.amount}`, lang),
    })
  );
}

/**
 * Sends the status card.
 *
 * @param {string|null} playerId Player to tell (null for the GMs).
 * @returns {void}
 */
export function showStatus(playerId) {
  const lang = getLang();
  const s = getSettings();
  const source = hpBarSource();
  const FROM_KEYS = { setting: 'status.fromSetting', default: 'status.fromDefault' };
  const from = FROM_KEYS[source.from] ? t(FROM_KEYS[source.from], lang) : source.from;
  const counts = countAll();
  const mods = modsFound();
  const parts = [
    buildRow(t('menu.blood', lang), onOff(s.enabled, lang)),
    buildRow(
      t('settings.hpBar', lang),
      escapeHtml(t('status.bar', lang, { bar: source.bar, from }))
    ),
    buildRow(t('settings.bleeders', lang), escapeHtml(t(`choices.bleeders.${s.bleeders}`, lang))),
    buildRow(
      t('settings.poolOn', lang),
      escapeHtml(
        t(
          `choices.poolOn.${s.poolOn === 'dead' && !deathTrackerInstalled() ? 'zero' : s.poolOn}`,
          lang
        )
      )
    ),
    buildRow(
      t('settings.colour', lang),
      `${swatch(s.colour)}${escapeHtml(colourLabel(s.colour, lang))}`
    ),
    buildSectionLabel(t('titles.levels', lang)),
    ...levelLines(lang).map((line) => `<div style="font-size:0.9em">${escapeHtml(line)}</div>`),
    buildSectionLabel(t('status.counts', lang)),
  ];
  if (!counts.length) {
    parts.push(note(t('status.noBlood', lang)));
  }
  for (const { pageId, count } of counts) {
    parts.push(
      buildRow(
        pageName(pageId, lang) + (isPageOff(pageId) ? ` (${t('buttons.off', lang)})` : ''),
        `<strong>${count}</strong>`
      )
    );
  }
  parts.push(note(t('status.countsNote', lang, { cap: s.pageCap })));
  const offPages = Object.keys(getState().pages).filter((id) => getObj('page', id));
  if (offPages.length) {
    parts.push(
      note(
        t('status.pagesOff', lang, {
          pages: offPages.map((id) => toText(getObj('page', id).get('name'))).join(', '),
        })
      )
    );
  }
  parts.push(
    buildSectionLabel(t('status.mods', lang)),
    `<div style="font-size:0.9em">${escapeHtml(mods.length ? mods.join(', ') : t('status.noMods', lang))}</div>`,
    note(
      t('images.inUse', lang, {
        spatters: candidates('spatter').length,
        pools: candidates('pool').length,
      })
    ),
    buildDivider(),
    buildButtonGrid([button(t('buttons.menu', lang), COMMAND)])
  );
  whisper(playerId, t('titles.status', lang), parts);
}

/**
 * Sends the list of commands.
 *
 * @param {string|null} playerId Player to tell.
 * @returns {void}
 */
export function showHelp(playerId) {
  const lang = getLang();
  const indent = isRtl(lang) ? 'right' : 'left';
  const rows = COMMAND_LIST.map(
    ([cmd, key]) =>
      `<div style="margin:2px 0"><code>${escapeForChat((COMMAND + ' ' + cmd).trim())}</code><div style="font-size:0.85em;margin-${indent}:8px">${escapeHtml(t('help.' + key, lang))}</div></div>`
  );
  whisper(playerId, t('titles.help', lang), [
    ...rows,
    note(t('help.ids', lang)),
    buildDivider(),
    buildButtonGrid([button(t('buttons.menu', lang), COMMAND, { primary: true })]),
  ]);
}
