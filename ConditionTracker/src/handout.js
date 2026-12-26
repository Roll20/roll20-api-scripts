import { getConditionDisplayName, getConditionEmoji, offeredConditions } from './conditions.js';
import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_BUTTON_ALT_BG,
  COLOR_BUTTON_ALT_BORDER,
  COLOR_BUTTON_BG,
  COLOR_BUTTON_TEXT,
  COLOR_CARD_BG_BOTTOM,
  COLOR_HEADER_BG,
  COLOR_HEADER_TEXT,
  COLOR_MUTED,
  COLOR_TEXT,
  COMMAND,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  HANDOUT_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { getLocale, isRtlLocale, LOCALE_DEFINITIONS, t, tRaw } from './i18n.js';
import { getConfig } from './state.js';
import { GAME_SYSTEM_DEFINITIONS, getSystemProfile, systemDisplayName } from './systems/index.js';
import { escapeHtml, queryObjects } from './utils.js';

// Zebra rows of the handout's tables, on the house slate card.
const ROW_EVEN = '#222c38';
const ROW_ODD = '#1b232d';
// Command words and option names (house code colour).
const COLOR_CODE = '#ffd58a';

const TH = `padding:7px 10px;text-align:left;color:${COLOR_HEADER_TEXT};font-weight:bold;`;

const STYLE = {
  outer: `font-family:Arial,sans-serif;background-color:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;line-height:1.5;`,
  header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
  h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
  subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
  h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
  h3: `color:${COLOR_HEADER_TEXT};margin:12px 0 6px 0;font-size:1.05em;`,
  example: `font-family:monospace;direction:ltr;unicode-bidi:embed;text-align:left;color:${COLOR_CODE};background-color:${ROW_EVEN};padding:8px 10px;border-radius:4px;margin:0 0 8px 0;`,
  h2first: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:0 0 8px 0;font-size:1.25em;`,
  body: `color:${COLOR_TEXT};line-height:1.6;margin-top:0;`,
  intro: `color:${COLOR_MUTED};font-size:0.9em;margin-top:0;`,
  table: 'width:100%;border-collapse:collapse;font-size:0.9em;margin-bottom:8px;',
  tableSmall: 'width:100%;border-collapse:collapse;font-size:0.85em;',
  thRow: `background-color:${COLOR_HEADER_BG};`,
  th: TH,
  spacer: 'padding:3px;',
  footer: `margin-top:16px;padding-top:8px;border-top:1px solid ${COLOR_BORDER};text-align:center;color:${COLOR_MUTED};font-size:0.85em;`,
  footerP: 'margin:0;line-height:1.8;',
  code: `font-family:monospace;direction:ltr;unicode-bidi:embed;color:${COLOR_CODE};white-space:nowrap;`,
  // Same border width as btnDark, so the highlighted language button is the same size.
  btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
  btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
};

/**
 * Returns the alternating row background color.
 *
 * @param {boolean} even Whether the row is even.
 * @returns {string} Hex color for the row background.
 */
function row(even) {
  return even ? ROW_EVEN : ROW_ODD;
}

/**
 * Builds inline text direction styles for localized handouts.
 *
 * @param {string} locale Locale code.
 * @returns {string} Inline CSS direction and alignment.
 */
function getDirectionStyle(locale) {
  return isRtlLocale(locale) ? 'direction:rtl;text-align:right;' : 'direction:ltr;text-align:left;';
}

/**
 * Returns the localized table header style.
 *
 * @param {string} locale Locale code.
 * @returns {string} Inline CSS for table headers.
 */
function getThStyle(locale) {
  return isRtlLocale(locale) ? STYLE.th.replace('text-align:left', 'text-align:right') : STYLE.th;
}

/**
 * Builds a two-column or three-column handout table.
 *
 * @param {string[]} headers Table header labels.
 * @param {string[][]} rows Table rows.
 * @param {string[]} [widths] Optional column widths.
 * @param {string} locale Locale code.
 * @returns {string} Table HTML.
 */
function buildTable(headers, rows, widths, locale) {
  const thCells = headers
    .map((h, i) => {
      const w = widths?.[i] ? `width:${widths[i]};` : '';
      return `<th style="${getThStyle(locale)}${w}">${h}</th>`;
    })
    .join('');
  const bodyRows = rows
    .map((cells, ri) => {
      const bg = row(ri % 2 === 0);
      const tds = cells
        .map((cell, ci) => {
          const isFirst = ci === 0;
          const style = isFirst
            ? `padding:6px 10px;font-family:monospace;direction:ltr;unicode-bidi:embed;color:${COLOR_CODE};background-color:${bg};`
            : `padding:6px 10px;color:${COLOR_TEXT};background-color:${bg};`;
          return `<td style="${style}">${cell}</td>`;
        })
        .join('');
      return `<tr>${tds}</tr>`;
    })
    .join('');
  return `<table style="${STYLE.tableSmall}"><thead><tr style="${STYLE.thRow}">${thCells}</tr></thead><tbody>${bodyRows}</tbody></table>`;
}

/**
 * Builds a table of conditions: the active game system's, or the GM's own.
 *
 * @param {string[]} conditions Canonical conditions.
 * @param {object} profile Active system profile.
 * @param {string} colLabel Header label for condition columns.
 * @param {string} locale Locale code.
 * @returns {string} Condition table HTML.
 */
function buildConditionTable(conditions, profile, colLabel, locale) {
  if (conditions.length === 0) {
    const bg = row(true);
    const msg = escapeHtml(t('handout.standardConditions.none', locale));
    return `<table style="${STYLE.tableSmall}"><tbody><tr><td style="padding:7px 10px;color:${COLOR_TEXT};background-color:${bg};" colspan="2">${msg}</td></tr></tbody></table>`;
  }
  const half = Math.ceil(conditions.length / 2);
  const left = conditions.slice(0, half);
  const right = conditions.slice(half);
  const rows = left.map((lc, i) => {
    const bg = row(i % 2 === 0);
    const cell = (condition) =>
      `<td style="padding:7px 10px;color:${COLOR_TEXT};background-color:${bg};">${escapeHtml(conditionLabel(condition, profile, locale))}</td>`;
    return `<tr>${cell(lc)}${cell(right[i])}</tr>`;
  });

  const thStyle = `${getThStyle(locale)}width:50%;`;
  const safeLabel = escapeHtml(colLabel);
  return `<table style="${STYLE.tableSmall}"><thead><tr style="${STYLE.thRow}"><th style="${thStyle}">${safeLabel}</th><th style="${thStyle}">${safeLabel}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

/**
 * Builds a condition's label for the standard conditions table: its emoji
 * (or ✨) and its name in the locale.
 *
 * @param {string|undefined} condition Condition key; empty cell when missing.
 * @param {object} profile Active system profile.
 * @param {string} locale Locale code.
 * @returns {string} Plain-text label.
 */
function conditionLabel(condition, profile, locale) {
  if (!condition) return '';
  return `${getConditionEmoji(condition)} ${getConditionDisplayName(condition, profile, locale)}`;
}

/**
 * Builds the default status marker mapping table for the active game system.
 *
 * @param {object} profile Active system profile.
 * @param {string} colCondition Condition column label.
 * @param {string} colMarker Marker column label.
 * @param {string} locale Locale code.
 * @returns {string} Marker table HTML.
 */
function buildMarkersTable(profile, colCondition, colMarker, locale) {
  const entries = Object.entries(profile.DEFAULT_MARKERS);
  if (entries.length === 0) {
    const bg = row(true);
    const msg = escapeHtml(t('handout.defaultMarkers.none', locale));
    return `<table style="${STYLE.tableSmall}"><tbody><tr><td style="padding:7px 10px;color:${COLOR_TEXT};background-color:${bg};" colspan="2">${msg}</td></tr></tbody></table>`;
  }
  const rows = entries
    .map(([condition, marker], i) => {
      const data = profile.CONDITION_DATA[condition];
      const emoji = data ? data.emoji : '';
      const bg = row(i % 2 === 0);
      const label = getConditionDisplayName(condition, profile, locale);
      return (
        `<tr>` +
        `<td style="padding:6px 10px;color:${COLOR_TEXT};background-color:${bg};">${escapeHtml(emoji)} ${escapeHtml(label)}</td>` +
        `<td style="padding:6px 10px;font-family:monospace;direction:ltr;unicode-bidi:embed;color:${COLOR_CODE};background-color:${bg};">${escapeHtml(marker)}</td>` +
        `</tr>`
      );
    })
    .join('');
  return (
    `<table style="${STYLE.tableSmall}"><thead><tr style="${STYLE.thRow}">` +
    `<th style="${getThStyle(locale)}width:50%;">${escapeHtml(colCondition)}</th>` +
    `<th style="${getThStyle(locale)}">${escapeHtml(colMarker)}</th>` +
    `</tr></thead><tbody>${rows}</tbody></table>`
  );
}

/**
 * Builds the quick-start command table.
 *
 * @param {string} colCommand Command column label.
 * @param {string} colDesc Description column label.
 * @param {string[][]} rows Quick-start rows.
 * @param {string} locale Locale code.
 * @returns {string} Quick-start table HTML.
 */
function buildQuickStartTable(colCommand, colDesc, rows, locale) {
  const thStyle = getThStyle(locale);
  const bodyRows = rows
    .map(([cmd, desc], i) => {
      const bg = row(i % 2 === 0);
      return (
        `<tr>` +
        `<td style="padding:7px 10px;background-color:${bg};border-radius:4px;font-family:monospace;direction:ltr;unicode-bidi:embed;color:${COLOR_CODE};white-space:nowrap;width:45%;">${cmd}</td>` +
        `<td style="padding:7px 10px;color:${COLOR_TEXT};background-color:${bg};">${desc}</td>` +
        `</tr>` +
        `<tr><td colspan="2" style="${STYLE.spacer}"></td></tr>`
      );
    })
    .join('');
  return (
    `<table style="${STYLE.table}"><thead><tr style="${STYLE.thRow}">` +
    `<th style="${thStyle}width:45%;">${colCommand}</th><th style="${thStyle}">${colDesc}</th>` +
    `</tr></thead><tbody>${bodyRows}</tbody></table>`
  );
}

/**
 * Builds the examples table for common macro patterns.
 *
 * @param {(key: string) => string} hs Handout string lookup.
 * @param {(key: string) => *} hr Handout raw value lookup.
 * @param {string} locale Locale code.
 * @returns {string} Examples section HTML.
 */
function buildExamplesSection(hs, hr, locale) {
  const rows = hr('examples.rows');
  return `<h2 style="${STYLE.h2}">${hs('examples.heading')}</h2>
    <p style="${STYLE.intro}">${hs('examples.intro')}</p>
    ${buildTable([hs('examples.colMacro'), hs('examples.colEvent')], rows, ['52%', '48%'], locale)}`;
}

/**
 * Builds a Twemoji asset URL for a locale flag.
 *
 * @param {string} flag Unicode regional-indicator flag.
 * @returns {string} SVG asset URL or an empty string.
 */
function flagAssetUrl(flag) {
  const codepoints = Array.from(String(flag || '').trim())
    .map((character) => character.codePointAt(0).toString(16))
    .join('-');
  return codepoints
    ? `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg`
    : '';
}

/**
 * Builds an accessible flag image label for a locale.
 *
 * @param {object} locale Locale metadata.
 * @returns {string} Trusted locale flag HTML.
 */
function buildLocaleFlag(locale) {
  const label = escapeHtml(locale.flagLabel || locale.name);
  const url = flagAssetUrl(locale.flag);
  if (!url) {
    return '';
  }
  return `<img src="${escapeHtml(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
}

/**
 * Builds the first cell of a Languages-table row: the flag and code as a
 * button that switches the Mod to that language. The language in use is a
 * primary button; the others are secondary ones.
 *
 * @param {object} locale Locale metadata.
 * @param {string} current Locale code in use.
 * @returns {string} HTML anchor.
 */
function buildLocaleButton(locale, current) {
  const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
  const command = `${COMMAND} --config language ${locale.code}`;
  // Block width so every code button fills its cell and the column lines up.
  return `<a href="${escapeHtml(command)}" style="${style}white-space:nowrap;display:block;width:6em;box-sizing:border-box;margin:0;text-align:center;">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
}

/**
 * Builds the Languages table: Code (flag and code, as a switch button) |
 * Language (English name) | Native name, in LOCALE_DEFINITIONS order.
 *
 * @param {string} locale Locale in use, for the headings and the highlight.
 * @returns {string} Locale table HTML.
 */
function buildLocalesTable(locale) {
  const rows = LOCALE_DEFINITIONS.map((definition) => [
    buildLocaleButton(definition, locale),
    escapeHtml(definition.name),
    escapeHtml(definition.nativeName || definition.name),
  ]);
  return buildTable(
    [
      t('handout.availableLocales.colCode', locale),
      t('handout.availableLocales.colLanguage', locale),
      t('handout.availableLocales.colNative', locale),
    ],
    rows,
    ['22%', '39%', '39%'],
    locale
  );
}

/**
 * Builds the command reference section.
 *
 * @param {(key: string) => string} hs Handout string lookup.
 * @param {(key: string) => *} hr Handout raw value lookup.
 * @param {string} locale Locale code.
 * @returns {string} Section HTML.
 */
function buildCommandsReferenceSection(hs, hr, locale) {
  const rows = hr('commandsRef.rows');
  return `<h2 style="${STYLE.h2}">${hs('commandsRef.heading')}</h2>
    ${buildTable([hs('commandsRef.colFlag'), hs('commandsRef.colDesc')], rows, ['42%'], locale)}`;
}

/**
 * Builds the custom effect type section.
 *
 * @param {(key: string) => string} hs Handout string lookup.
 * @param {(key: string) => *} hr Handout raw value lookup.
 * @param {string} locale Locale code.
 * @returns {string} Section HTML.
 */
function buildCustomEffectsSection(hs, hr, locale) {
  const rows = hr('customEffects.rows');
  return `<h2 style="${STYLE.h2}">${hs('customEffects.heading')}</h2>
    ${buildTable([hs('customEffects.colType'), hs('customEffects.colNotes')], rows, ['30%'], locale)}`;
}

/**
 * Builds the duration option section.
 *
 * @param {(key: string) => string} hs Handout string lookup.
 * @param {(key: string) => *} hr Handout raw value lookup.
 * @param {string} locale Locale code.
 * @returns {string} Section HTML.
 */
function buildDurationOptionsSection(hs, hr, locale) {
  const rows = hr('durationOptions.rows');
  return `<h2 style="${STYLE.h2}">${hs('durationOptions.heading')}</h2>
    <p style="${STYLE.intro}">${hs('durationOptions.intro')}</p>
    ${buildTable([hs('durationOptions.colOption'), hs('durationOptions.colBehaviour')], rows, ['40%'], locale)}`;
}

/**
 * Builds the saved effects section: visibility, scope, combat rows,
 * Exhaustion, commands and reminders.
 *
 * @param {(key: string) => string} hs Handout string lookup.
 * @param {(key: string) => *} hr Handout raw value lookup.
 * @param {string} locale Locale code.
 * @returns {string} Section HTML.
 */
function buildSavedEffectsSection(hs, hr, locale) {
  const h3 = (key) => `<h3 style="${STYLE.h3}">${hs(key)}</h3>`;
  const para = (key) => `<p style="${STYLE.body}">${hs(key)}</p>`;
  return `<h2 style="${STYLE.h2}">${hs('savedEffects.heading')}</h2>
    ${para('savedEffects.intro')}
    ${h3('savedEffects.visibility.heading')}
    ${buildTable([hs('configuration.colValues'), hs('configuration.colDesc')], hr('savedEffects.visibility.rows'), ['20%'], locale)}
    ${h3('savedEffects.scope.heading')}
    ${buildTable([hs('configuration.colValues'), hs('configuration.colDesc')], hr('savedEffects.scope.rows'), ['20%'], locale)}
    ${h3('savedEffects.combat.heading')}
    ${para('savedEffects.combat.body')}
    ${h3('savedEffects.exhaustion.heading')}
    ${para('savedEffects.exhaustion.body')}
    ${h3('savedEffects.commands.heading')}
    <p style="${STYLE.intro}">${hs('savedEffects.commands.intro')}</p>
    ${buildQuickStartTable(hs('quickStart.colCommand'), hs('quickStart.colDesc'), hr('savedEffects.commands.rows'), locale)}
    ${h3('savedEffects.reminders.heading')}
    ${para('savedEffects.reminders.body')}`;
}

/**
 * Builds the triggers section: an example block, what its lines mean, the
 * placeholders and the rules triggers follow.
 *
 * @param {(key: string) => string} hs Handout string lookup.
 * @param {(key: string) => *} hr Handout raw value lookup.
 * @param {string} locale Locale code.
 * @returns {string} Section HTML.
 */
function buildTriggersSection(hs, hr, locale) {
  const example = hr('triggers.example.lines')
    .map((line) => escapeHtml(line))
    .join('<br>');
  const columns = [hs('triggers.colLine'), hs('triggers.colMeaning')];
  return `<h2 style="${STYLE.h2}">${hs('triggers.heading')}</h2>
    <p style="${STYLE.body}">${hs('triggers.intro')}</p>
    <h3 style="${STYLE.h3}">${hs('triggers.example.heading')}</h3>
    <p style="${STYLE.example}">${example}</p>
    ${buildTable(columns, hr('triggers.rows'), ['30%'], locale)}
    <h3 style="${STYLE.h3}">${hs('triggers.placeholders.heading')}</h3>
    ${buildTable(columns, hr('triggers.placeholders.rows'), ['40%'], locale)}
    <p style="${STYLE.intro}">${hs('triggers.notes')}</p>`;
}

/**
 * Builds the configuration section.
 *
 * @param {(key: string) => string} hs Handout string lookup.
 * @param {(key: string) => *} hr Handout raw value lookup.
 * @param {string} locale Locale code.
 * @returns {string} Section HTML.
 */
function buildConfigurationSection(hs, hr, locale) {
  const rows = hr('configuration.rows');
  const threeCol = rows
    .map(([opt, vals, desc], i) => {
      const bg = row(i % 2 === 0);
      return (
        `<tr>` +
        `<td style="padding:6px 10px;font-family:monospace;direction:ltr;unicode-bidi:embed;color:${COLOR_CODE};background-color:${bg};">${opt}</td>` +
        `<td style="padding:6px 10px;color:${COLOR_TEXT};background-color:${bg};">${vals}</td>` +
        `<td style="padding:6px 10px;color:${COLOR_TEXT};background-color:${bg};">${desc}</td>` +
        `</tr>`
      );
    })
    .join('');
  return (
    `<h2 style="${STYLE.h2}">${hs('configuration.heading')}</h2>
    <p style="${STYLE.intro}">${hs('configuration.intro')}</p>
    <table style="${STYLE.tableSmall}"><thead><tr style="${STYLE.thRow}">` +
    `<th style="${getThStyle(locale)}width:30%;">${hs('configuration.colOption')}</th>` +
    `<th style="${getThStyle(locale)}width:25%;">${hs('configuration.colValues')}</th>` +
    `<th style="${getThStyle(locale)}">${hs('configuration.colDesc')}</th>` +
    `</tr></thead><tbody>${threeCol}</tbody></table>`
  );
}

/**
 * Builds a handout's header: the title and a line of small print under it.
 * The Mod's icon is the handout's journal avatar, which Roll20 shows above the
 * notes and in the Journal list, so the header does not repeat it.
 *
 * @param {string} title Title text.
 * @param {string} subtitle Small print.
 * @returns {string} HTML.
 */
function handoutHeader(title, subtitle) {
  return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
}

/**
 * Gives a handout the Mod's journal icon unless it already has it. Roll20
 * stores the avatar as .../max.webp?<number>, so compare by the image path.
 *
 * @param {object} handout Roll20 handout object.
 * @returns {void}
 */
function ensureHandoutIcon(handout) {
  if (!HANDOUT_ICON) return;
  const avatar = String(handout.get('avatar') || '');
  if (!avatar.includes(HANDOUT_ICON_PATH)) {
    handout.set('avatar', HANDOUT_ICON);
  }
}

/**
 * Applies all handout fields that Condition Tracker owns.
 *
 * @param {object} handout Roll20 handout object.
 * @param {string} html Handout notes HTML.
 * @returns {void}
 */
function updateHandoutObject(handout, html) {
  handout.set({
    name: HANDOUT_NAME,
    inplayerjournals: '',
    controlledby: '',
  });
  handout.set('notes', html);
  ensureHandoutIcon(handout);
}

/**
 * Builds the supported game systems table.
 *
 * @param {string} locale Locale code.
 * @returns {string} Game systems table HTML.
 */
function buildGameSystemsTable(locale) {
  const rows = GAME_SYSTEM_DEFINITIONS.map((def, i) => {
    const bg = row(i % 2 === 0);
    return (
      `<tr>` +
      `<td style="padding:6px 10px;font-family:monospace;direction:ltr;unicode-bidi:embed;color:${COLOR_CODE};background-color:${bg};">${escapeHtml(def.id)}</td>` +
      `<td style="padding:6px 10px;color:${COLOR_TEXT};background-color:${bg};">${escapeHtml(systemDisplayName(def, locale))}</td>` +
      `</tr>`
    );
  }).join('');
  return (
    `<table style="${STYLE.tableSmall}"><thead><tr style="${STYLE.thRow}">` +
    `<th style="${getThStyle(locale)}width:35%;">${escapeHtml(t('handout.gameSystems.colId', locale))}</th>` +
    `<th style="${getThStyle(locale)}">${escapeHtml(t('handout.gameSystems.colName', locale))}</th>` +
    `</tr></thead><tbody>${rows}</tbody></table>`
  );
}

/**
 * Generates the full help handout HTML for the given locale.
 *
 * @param {string} [locale] Output locale.
 * @returns {string} HTML string.
 */
function buildHandoutHtml(locale) {
  const lang = getLocale(locale);
  const version = SCRIPT_VERSION;
  const directionStyle = getDirectionStyle(lang);
  const config = getConfig();
  const profile = getSystemProfile(config.gameSystem);

  /**
   * Looks up a handout string for the active locale, with optional interpolation vars.
   *
   * @param {string} key Handout translation key.
   * @param {object} [vars] Interpolation variables.
   * @returns {string} Translated text.
   */
  const hs = (key, vars) => t(`handout.${key}`, lang, vars);
  /**
   * Looks up raw handout data for the active locale.
   *
   * @param {string} key Handout translation key.
   * @returns {*} Raw translated value.
   */
  const hr = (key) => tRaw(`handout.${key}`, lang);

  const overview = `
    <h2 style="${STYLE.h2first}">${hs('overview.heading')}</h2>
    <p style="${STYLE.body}">${hs('overview.body')}</p>`;

  const quickStart = `
    <h2 style="${STYLE.h2}">${hs('quickStart.heading')}</h2>
    ${buildQuickStartTable(hs('quickStart.colCommand'), hs('quickStart.colDesc'), hr('quickStart.rows'), lang)}`;

  const examples = buildExamplesSection(hs, hr, lang);

  const commandsRef = buildCommandsReferenceSection(hs, hr, lang);

  const { standard, custom } = offeredConditions();
  const standardConds = `
    <h2 style="${STYLE.h2}">${hs('standardConditions.heading', {
      system: systemDisplayName({ id: config.gameSystem, name: profile.SYSTEM_NAME }, lang),
    })}</h2>
    ${buildConditionTable(standard, profile, hs('standardConditions.colCondition'), lang)}`;

  const ownTable =
    custom.length > 0
      ? buildConditionTable(custom, profile, hs('standardConditions.colCondition'), lang)
      : '';
  const customConditions = `
    <h2 style="${STYLE.h2}">${hs('customConditions.heading')}</h2>
    <p style="${STYLE.body}">${hs('customConditions.body')}</p>
    ${ownTable}`;

  const customEffects = buildCustomEffectsSection(hs, hr, lang);

  const durationOpts = buildDurationOptionsSection(hs, hr, lang);

  const savedEffects = buildSavedEffectsSection(hs, hr, lang);

  const triggers = buildTriggersSection(hs, hr, lang);

  const configSection = buildConfigurationSection(hs, hr, lang);

  const gameSystems = `
    <h2 style="${STYLE.h2}">${hs('gameSystems.heading')}</h2>
    <p style="${STYLE.intro}">${hs('gameSystems.intro')}</p>
    ${buildGameSystemsTable(lang)}`;

  const modApi = `
    <h2 style="${STYLE.h2}">${hs('modApi.heading')}</h2>
    <p style="${STYLE.intro}">${hs('modApi.intro')}</p>
    ${buildQuickStartTable(hs('modApi.colFunction'), hs('modApi.colDesc'), hr('modApi.rows'), lang)}`;

  const availableLocales = `
    <h2 style="${STYLE.h2}">${hs('availableLocales.heading')}</h2>
    <p style="${STYLE.intro}">${hs('availableLocales.intro')} ${hs('availableLocales.switch')}</p>
    ${buildLocalesTable(lang)}`;

  const markers = `
    <h2 style="${STYLE.h2}">${hs('defaultMarkers.heading')}</h2>
    ${buildMarkersTable(profile, hs('defaultMarkers.colCondition'), hs('defaultMarkers.colMarker'), lang)}`;

  const footer = `
    <div style="${STYLE.footer}">
      <p style="${STYLE.footerP}">${SCRIPT_NAME} ${version} &nbsp;•&nbsp; ${hs('footerNote')}</p>
    </div>`;

  const html = `<div style="${STYLE.outer}${directionStyle}">
    ${handoutHeader(SCRIPT_NAME, `${hs('versionLabel')} ${version} • ${hs('subtitle')}`)}
    ${overview}${quickStart}${examples}${commandsRef}${standardConds}${customConditions}${customEffects}${durationOpts}${savedEffects}${triggers}${configSection}${gameSystems}${modApi}${availableLocales}${markers}${footer}
  </div>`;
  return isRtlLocale(lang) ? commandsLeftToRight(html) : html;
}

// The start of a command or option inside a sentence, such as "--classify".
const COMMAND_START = /!condition-tracker|--[a-z]/g;
// Punctuation that ends a sentence rather than the command before it.
const SENTENCE_END = new Set([' ', '.', ',', ':', ')']);

/**
 * Whether a character can be part of a command: printable ASCII, but not the
 * angle brackets of a tag.
 *
 * @param {string} ch One character.
 * @returns {boolean} True when the command goes on.
 */
const isCommandChar = (ch) => ch >= ' ' && ch <= '~' && ch !== '<' && ch !== '>';

/**
 * Puts left-to-right marks round each command in a piece of text: from
 * "!condition-tracker" or "--" up to the next letter of another script,
 * without the punctuation that ends the sentence.
 *
 * @param {string} text Text between two tags.
 * @returns {string} The same text with the commands marked.
 */
function markCommands(text) {
  let out = '';
  let from = 0;
  for (const match of text.matchAll(COMMAND_START)) {
    if (match.index < from) continue; // inside the command just marked
    let end = match.index + match[0].length;
    while (end < text.length && isCommandChar(text[end])) end += 1;
    while (SENTENCE_END.has(text[end - 1])) end -= 1;
    out += `${text.slice(from, match.index)}\u200E${text.slice(match.index, end)}\u200E`;
    from = end;
  }
  return out + text.slice(from);
}

/**
 * Makes commands and options inside right-to-left sentences read left to
 * right. Otherwise the "--" of "--classify" shows at the wrong end of it.
 *
 * @param {string} html Handout HTML.
 * @returns {string} The same HTML, each command between left-to-right marks
 *   (Roll20 strips the style of a span and isolate marks).
 */
function commandsLeftToRight(html) {
  return html
    .split(/(<[^<>]*>)/)
    .map((part) => (part.startsWith('<') ? part : markCommands(part)))
    .join('');
}

/**
 * Creates the help handout on first run, or updates its notes on every subsequent startup.
 * Duplicate handouts with the same name are removed.
 *
 * @param {string} [locale] Output locale.
 * @returns {void}
 */
export function installHandout(locale) {
  const html = buildHandoutHtml(locale);
  const existing = queryObjects({ _type: 'handout', name: HANDOUT_NAME });

  if (existing.length === 0) {
    const handout = createObj('handout', {
      name: HANDOUT_NAME,
      ...(HANDOUT_ICON ? { avatar: HANDOUT_ICON } : {}),
    });
    updateHandoutObject(handout, html);
    log(`${SCRIPT_NAME}: Help handout created.`);
    return;
  }

  const [primary, ...duplicates] = existing;
  updateHandoutObject(primary, html);
  for (const dup of duplicates) {
    dup.remove();
  }

  const cleanupNote = duplicates.length > 0 ? ` Removed ${duplicates.length} duplicate(s).` : '';
  log(`${SCRIPT_NAME}: Help handout updated.${cleanupNote}`);
}
