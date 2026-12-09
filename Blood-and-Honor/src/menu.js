// Chat cards: the main menu, settings, blood levels, amounts, images, status
// and help.

import {
  buildButton,
  buildDivider,
  buildRow,
  buildSecondaryButton,
  buildSectionLabel,
  whisper,
} from './chat.js';
import {
  AMOUNT_FIELDS,
  AMOUNT_NAMES,
  AMOUNT_RANGES,
  BOOLEAN_SETTINGS,
  COLOR_MUTED,
  COLOR_OFF,
  COLOR_ON,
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
import { LOCALE_DEFINITIONS, t } from './i18n.js';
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

// The settings card's sections and what is in each.
export const SETTING_SECTIONS = [
  ['general', ['enabled', 'bleeders', 'colour', 'language', 'startupMessage']],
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
  return `<span style="color:${on ? COLOR_ON : COLOR_OFF};font-weight:bold">${escapeHtml(t(on ? 'buttons.on' : 'buttons.off', lang))}</span>`;
}

/**
 * Builds a small muted note.
 *
 * @param {string} text Text (escaped here).
 * @returns {string} HTML.
 */
function note(text) {
  return `<div style="color:${COLOR_MUTED};font-size:0.85em;margin:2px 0">${escapeHtml(text)}</div>`;
}

/**
 * Describes a colour.
 *
 * @param {string} colour Colour name or #rrggbb.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
export function colourLabel(colour, lang) {
  return colour in COLOUR_NAMES ? t(`colours.${colour}`, lang) : colour;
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
    .map((name) => `${queryText(t(`colours.${name}`, lang))},${name}`)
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
  const b = (key, cmd) => buildButton(t(`buttons.${key}`, lang), `${COMMAND} ${cmd}`);
  const b2 = (key, cmd) => buildSecondaryButton(t(`buttons.${key}`, lang), `${COMMAND} ${cmd}`);
  whisper(playerId, t('titles.menu', lang), [
    buildRow(
      t('menu.blood', lang),
      `${onOff(settings.enabled, lang)} ${b2(settings.enabled ? 'turnOff' : 'turnOn', settings.enabled ? 'off' : 'on')}`
    ),
    buildRow(
      t('menu.page', lang, { page: pageName(pageId, lang) }),
      `${onOff(pageOn, lang)} ${b2(pageOn ? 'turnOff' : 'turnOn', `page ${pageOn ? 'off' : 'on'}`)}`
    ),
    buildRow(t('menu.count', lang), `<strong>${countBlood(pageId)}</strong> / ${settings.pageCap}`),
    buildSectionLabel(t('sections.clear', lang)),
    b('clearPage', 'clear page'),
    b('clearSelected', 'clear selected'),
    b2(
      'clearAll',
      `clear ?{${queryText(t('prompts.clearAll', lang))}|${queryText(t('buttons.cancel', lang))},none|${queryText(t('buttons.clearAll', lang))},all}`
    ),
    b2('undo', 'undo'),
    b2('front', 'front'),
    buildSectionLabel(t('sections.byHand', lang)),
    b(
      'spatter',
      `spatter ?{${queryText(t('prompts.amount', lang))}|${AMOUNT_NAMES.map((a) => `${queryText(t(`amounts.${a}`, lang))},${a}`).join('|')}}`
    ),
    b('pool', 'pool'),
    b('trail', 'trail'),
    buildSectionLabel(t('sections.selected', lang)),
    b2(
      'colour',
      `set colour ?{${queryText(t('prompts.colour', lang))}|${queryText(t('choices.defaultColour', lang))},default|${colourOptions(lang)}}`
    ),
    b2('bleedOn', 'set bleed on'),
    b2('bleedOff', 'set bleed off'),
    b2('clearRule', 'set clear'),
    buildSectionLabel(t('sections.setUp', lang)),
    b2('settings', 'config'),
    b2('levels', 'level'),
    b2('amounts', 'amount'),
    b2('images', 'image list'),
    b2('status', 'status'),
    b2('help', 'help'),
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
  const label = queryText(t(`settings.${key}`, lang));
  if (BOOLEAN_SETTINGS.includes(key)) {
    return `${set} ${value ? 'off' : 'on'} --menu`;
  }
  if (key === 'hpBar') {
    const options = SETTING_CHOICES.hpBar
      .map((v) =>
        v === 'auto'
          ? `${queryText(t('choices.hpBar.auto', lang))},auto`
          : `${queryText(t('choices.hpBar.bar', lang, { bar: v }))},${v}`
      )
      .join('|');
    return `${set} ?{${label}|${options}} --menu`;
  }
  if (key in SETTING_CHOICES) {
    const options = SETTING_CHOICES[key]
      .map((v) => `${queryText(t(`choices.${key}.${v}`, lang))},${v}`)
      .join('|');
    return `${set} ?{${label}|${options}} --menu`;
  }
  if (key === 'colour') {
    return `${set} ?{${label}|${colourOptions(lang)}} --menu`;
  }
  if (key in NUMBER_SETTINGS) {
    const [min, max] = NUMBER_SETTINGS[key];
    return `${set} ?{${label} ${min}-${max}|${value}} --menu`;
  }
  if (key === 'language') {
    const options = LOCALE_DEFINITIONS.map(
      (d) => `${queryText(d.nativeName || d.name)},${d.code}`
    ).join('|');
    return `${set} ?{${label}|${options}} --menu`;
  }
  return set;
}

/**
 * Sends the settings card.
 *
 * @param {string} playerId GM's player ID.
 * @returns {void}
 */
export function showSettings(playerId) {
  const lang = getLang();
  const s = getSettings();
  const parts = [];
  for (const [section, keys] of SETTING_SECTIONS) {
    parts.push(buildSectionLabel(t(`sections.${section}`, lang)));
    for (const key of keys) {
      const prefix = key === 'colour' ? swatch(s.colour) : '';
      parts.push(
        buildRow(
          t(`settings.${key}`, lang),
          buildSecondaryButton(
            truncate(describeValue(key, s[key], lang), 26),
            settingCommand(key, s[key], lang),
            prefix
          )
        )
      );
      if (key === 'hpBar' && s.hpBar === 'auto') {
        const from = hpBarSource().from;
        parts.push(
          note(
            from === 'default'
              ? t('notes.barDefault', lang)
              : t('notes.barFrom', lang, { mod: from })
          )
        );
      }
      if ((key === 'followBloodied' || key === 'poolOn') && !deathTrackerInstalled()) {
        parts.push(note(t('notes.needsDeathTracker', lang)));
      }
    }
  }
  parts.push(buildDivider());
  parts.push(buildSecondaryButton(t('buttons.levels', lang), `${COMMAND} level`));
  parts.push(buildSecondaryButton(t('buttons.amounts', lang), `${COMMAND} amount`));
  parts.push(buildSecondaryButton(t('buttons.images', lang), `${COMMAND} image list`));
  parts.push(buildSecondaryButton(t('buttons.rebuild', lang), `${COMMAND} journal rebuild`));
  parts.push(
    buildSecondaryButton(
      t('buttons.reset', lang),
      `${COMMAND} config ?{${queryText(t('prompts.reset', lang))}|${queryText(t('buttons.cancel', lang))},none|${queryText(t('buttons.reset', lang))},reset}`
    )
  );
  parts.push(buildButton(t('buttons.back', lang), COMMAND));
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
  const amountOptions = LEVEL_AMOUNTS.map((a) => `${queryText(t(`amounts.${a}`, lang))},${a}`).join(
    '|'
  );
  const parts = [note(t('notes.levels', lang))];
  levels.forEach((level, i) => {
    const n = i + 1;
    parts.push(
      buildRow(
        t('levels.row', lang, { n }),
        [
          buildSecondaryButton(
            `≤ ${level.percent}%`,
            `${COMMAND} level ${n} ?{${queryText(t('prompts.percent', lang))}|${level.percent}} ${level.amount} --menu`
          ),
          buildSecondaryButton(
            t(`amounts.${level.amount}`, lang),
            `${COMMAND} level ${n} ${level.percent} ?{${queryText(t('prompts.amount', lang))}|${amountOptions}} --menu`
          ),
          levels.length > 1 ? buildSecondaryButton('✕', `${COMMAND} level remove ${n} --menu`) : '',
        ].join('')
      )
    );
  });
  parts.push(
    buildRow(t('levels.pool', lang), `<span>${escapeHtml(t('levels.poolAt', lang))}</span>`)
  );
  const bloodied = deathTrackerBloodied();
  if (getSettings().followBloodied && bloodied !== null) {
    parts.push(note(t('notes.followBloodied', lang, { percent: activeLevels()[0].percent })));
  }
  parts.push(buildDivider());
  if (levels.length < MAX_LEVELS) {
    parts.push(
      buildSecondaryButton(
        t('buttons.addLevel', lang),
        `${COMMAND} level add ?{${queryText(t('prompts.percent', lang))}|20} ?{${queryText(t('prompts.amount', lang))}|${amountOptions}} --menu`
      )
    );
  }
  parts.push(buildSecondaryButton(t('buttons.reset', lang), `${COMMAND} level reset --menu`));
  parts.push(buildSecondaryButton(t('buttons.amounts', lang), `${COMMAND} amount`));
  parts.push(buildButton(t('buttons.back', lang), COMMAND));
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
    parts.push(buildSectionLabel(t(`amounts.${name}`, lang)));
    for (const field of AMOUNT_FIELDS) {
      const [min, max] = AMOUNT_RANGES[field];
      const value = amounts[name][field];
      const unit = field === 'min' || field === 'max' ? '' : '%';
      parts.push(
        buildRow(
          t(`amountFields.${field}`, lang),
          buildSecondaryButton(
            `${value}${unit}`,
            `${COMMAND} amount ${name} ${field} ?{${queryText(t(`amountFields.${field}`, lang))} ${min}-${max}|${value}} --menu`
          )
        )
      );
    }
  }
  parts.push(buildDivider());
  parts.push(buildSecondaryButton(t('buttons.reset', lang), `${COMMAND} amount reset --menu`));
  parts.push(buildSecondaryButton(t('buttons.levels', lang), `${COMMAND} level`));
  parts.push(buildButton(t('buttons.back', lang), COMMAND));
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
 * Builds a row whose value side is wide enough for a picture and three buttons.
 *
 * @param {string} label Label text (escaped here).
 * @param {string} valueHtml Value HTML.
 * @returns {string} HTML.
 */
function wideRow(label, valueHtml) {
  return [
    '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
    `<td style="color:${COLOR_MUTED};width:30%;font-size:0.85em">${escapeHtml(label)}</td>`,
    `<td style="text-align:right;width:70%;white-space:nowrap">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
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
  const parts = [note(t('notes.images', lang))];
  for (const slot of IMAGE_SLOTS) {
    const value = images[slot];
    const stateKey = value === 'off' ? 'off' : value ? 'replaced' : 'default';
    const picture = value === 'off' ? '' : thumb(value || defaultAddress(slot));
    const cmd = `${COMMAND} image set ${slot}`;
    parts.push(
      wideRow(
        `${slot} · ${t(`images.${stateKey}`, lang)}`,
        [
          picture,
          buildSecondaryButton(
            t('buttons.replace', lang),
            `${cmd} ?{${queryText(t('prompts.address', lang))}|} --menu`
          ),
          value ? buildSecondaryButton(t('buttons.default', lang), `${cmd} default --menu`) : '',
          value === 'off' ? '' : buildSecondaryButton(t('buttons.off', lang), `${cmd} off --menu`),
        ].join('')
      )
    );
  }
  for (const kind of ['spatter', 'pool']) {
    parts.push(buildSectionLabel(t(`images.extra.${kind}`, lang)));
    const list = images.extra[kind];
    if (!list.length) {
      parts.push(note(t('images.none', lang)));
    }
    list.forEach((address, i) => {
      parts.push(
        buildRow(
          `${i + 1}`,
          `${thumb(address)}${buildSecondaryButton(t('buttons.remove', lang), `${COMMAND} image remove ${kind} ${i + 1} --menu`)}`
        )
      );
    });
    parts.push(
      buildSecondaryButton(t('buttons.addSelected', lang), `${COMMAND} image add ${kind} --menu`)
    );
  }
  parts.push(buildDivider());
  parts.push(
    note(
      t('images.inUse', lang, {
        spatters: candidates('spatter').length,
        pools: candidates('pool').length,
      })
    )
  );
  parts.push(
    buildSecondaryButton(
      t('buttons.reset', lang),
      `${COMMAND} image ?{${queryText(t('prompts.resetImages', lang))}|${queryText(t('buttons.cancel', lang))},list|${queryText(t('buttons.reset', lang))},reset} --menu`
    )
  );
  parts.push(buildButton(t('buttons.back', lang), COMMAND));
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
  const from =
    source.from === 'setting'
      ? t('status.fromSetting', lang)
      : source.from === 'default'
        ? t('status.fromDefault', lang)
        : source.from;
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
        `${pageName(pageId, lang)}${isPageOff(pageId) ? ` (${t('buttons.off', lang)})` : ''}`,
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
  parts.push(buildSectionLabel(t('status.mods', lang)));
  parts.push(
    `<div style="font-size:0.9em">${escapeHtml(mods.length ? mods.join(', ') : t('status.noMods', lang))}</div>`
  );
  parts.push(
    note(
      t('images.inUse', lang, {
        spatters: candidates('spatter').length,
        pools: candidates('pool').length,
      })
    )
  );
  parts.push(buildDivider());
  parts.push(buildSecondaryButton(t('buttons.menu', lang), COMMAND));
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
  const rows = COMMAND_LIST.map(
    ([cmd, key]) =>
      `<div style="margin:2px 0"><code>${escapeForChat(`${COMMAND} ${cmd}`.trim())}</code><div style="font-size:0.85em;margin-left:8px">${escapeHtml(t(`help.${key}`, lang))}</div></div>`
  );
  whisper(playerId, t('titles.help', lang), [
    ...rows,
    note(t('help.ids', lang)),
    buildDivider(),
    buildButton(t('buttons.menu', lang), COMMAND),
  ]);
}
