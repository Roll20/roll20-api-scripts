// The sheet template check (!creaturegen check): a dry run that writes no
// attributes. It reads the chosen template, compares its attributes with the
// ones the game's own characters have, and works out the values each selected
// token's statblock would write. The summary goes to chat and the full table
// to the "CreatureGen - Check" handout.
//
// A Mod cannot read a sheet's definition, only the attributes that exist, so
// the comparison uses characters CreatureGen did not make. A sheet makes many
// attributes only when a field is first used, so "not seen" is a hint, not
// proof of a mistake.

import { isCreatureGenCharacter } from './build/character.js';
import { fieldValue } from './build/fields.js';
import { loadProfile, readProfile } from './build/profiles.js';
import { TEMPLATES } from './build/templates.js';
import { buildDivider, buildSecondaryButton, buildSectionLabel, whisper } from './chat.js';
import { noteLine } from './cards.js';
import {
  COMMAND,
  HANDOUT_CHECK_NAME,
  HANDOUT_ICON,
  HANDOUT_ICON_PATH,
  PROFILE_HANDOUT_PREFIX,
  COLOR_MUTED,
  COLOR_TEXT,
  COLOR_SUCCESS,
  SCRIPT_VERSION,
} from './constants.js';
import { t } from './i18n.js';
import { findSharedJournal, readStatblock } from './importer.js';
import { getSettings } from './state.js';
import { HANDOUT_STYLE, handoutPage, handoutSection, handoutTable } from './styles.js';
import { escapeHtml, readField, toText } from './utils.js';

// How many names a chat list shows before "and N more".
const LIST_LIMIT = 12;
// How many tokens' lines the chat card shows; the handout has them all.
const TOKEN_LIMIT = 8;
// A built-in template is suggested when at least this many of its attributes
// are on the game's sheets, and its share is at least twice the chosen one's.
// Sheets make many attributes only when a field is first used, so shares are
// low even for the right sheet.
const SUGGEST_MIN_MATCHED = 3;

// The edge colour of a problem in the chat card (amber, readable on the
// card's dark background).
const COLOR_WARN_LINE = '#f2c94c';

/**
 * Builds one problem for the chat card: a marked box, so problems stand
 * apart from the information below them.
 *
 * @param {string} text Problem (escaped here).
 * @returns {string} HTML.
 */
function warningBox(text) {
  return `<div style="border-left:3px solid ${COLOR_WARN_LINE};background:rgba(242,201,76,0.08);padding:3px 6px;margin:3px 0;color:${COLOR_TEXT};font-size:0.88em">⚠ ${escapeHtml(text)}</div>`;
}

/**
 * Builds one token's line for the chat card: its name, then the facts.
 *
 * @param {string} label Token or journal name (escaped here).
 * @param {string} text Facts (escaped here).
 * @returns {string} HTML.
 */
function tokenRow(label, text) {
  return `<div style="margin:2px 0;font-size:0.88em"><strong style="color:${COLOR_TEXT}">${escapeHtml(label)}</strong> <span style="color:${COLOR_MUTED}">${escapeHtml(text)}</span></div>`;
}

/**
 * Says whether a value is a sheet formula (an autocalculated field).
 *
 * @param {*} value Attribute value.
 * @returns {boolean} True when it is.
 */
export function isFormula(value) {
  return /@\{|\[\[/.test(toText(value));
}

/**
 * Collects the attributes of the characters CreatureGen did not make.
 *
 * @returns {{characters: number, attrs: Map<string, {name: string, formula: boolean}>}} Attribute names (lower case) and whether each holds a formula.
 */
export function surveySheets() {
  const own = new Set(
    findObjs({ _type: 'character' })
      .filter((c) => isCreatureGenCharacter(c.id))
      .map((c) => c.id)
  );
  const others = new Set();
  const attrs = new Map();
  for (const a of findObjs({ _type: 'attribute' })) {
    const charId = toText(a.get('characterid'));
    if (own.has(charId)) {
      continue;
    }
    others.add(charId);
    const name = toText(a.get('name'));
    const key = name.toLowerCase();
    const formula = isFormula(a.get('current')) || isFormula(a.get('max'));
    const seen = attrs.get(key);
    attrs.set(key, { name, formula: formula || !!seen?.formula });
  }
  return { characters: others.size, attrs };
}

/**
 * Works out how much of a template's attributes the game's sheets have.
 *
 * @param {object[]} map Template mappings.
 * @param {Map<string, object>} attrs Surveyed attributes.
 * @returns {{matched: number, share: number}} How many are seen, and their share (0 to 1).
 */
export function matchShare(map, attrs) {
  const names = [...new Set(map.map((m) => m.attribute.toLowerCase()))];
  const matched = names.filter((n) => attrs.has(n)).length;
  return { matched, share: names.length ? matched / names.length : 0 };
}

/**
 * Finds a built-in template that fits the game's sheets clearly better than
 * the chosen one.
 *
 * @param {Map<string, object>} attrs Surveyed attributes.
 * @param {string} chosen Chosen template setting.
 * @param {number} current The chosen template's share.
 * @returns {{key: string, share: number}|null} Better template, or null.
 */
export function betterTemplate(attrs, chosen, current) {
  let best = null;
  for (const key of Object.keys(TEMPLATES)) {
    if (key === chosen) {
      continue;
    }
    const { matched, share } = matchShare(readProfile(TEMPLATES[key].text).map, attrs);
    if (
      matched >= SUGGEST_MIN_MATCHED &&
      share >= current * 2 &&
      share > current &&
      (!best || share > best.share)
    ) {
      best = { key, share };
    }
  }
  return best;
}

/**
 * Works out what a template would write for one creature, without writing.
 *
 * @param {object} creature Parsed creature.
 * @param {object[]} map Template mappings.
 * @param {string|null} charId The journal it would update, if any.
 * @returns {{rows: object[], empty: string[], skipped: string[], changes: number}} One row per mapping, and what stands out.
 */
export function dryRun(creature, map, charId) {
  const rows = [];
  const empty = [];
  const skipped = [];
  let changes = 0;
  for (const m of map) {
    const row = dryRunRow(creature, m, charId);
    if (row.status === 'skipped') {
      skipped.push(row.label);
    } else if (row.status === 'empty') {
      empty.push(row.label);
    }
    if (row.changed) {
      changes++;
    }
    rows.push({
      label: row.label,
      field: row.field,
      value: row.value,
      old: row.old,
      status: row.status,
    });
  }
  return { rows, empty, skipped, changes };
}

/**
 * Works out one template mapping's row in a dry run.
 *
 * @param {object} creature Parsed creature.
 * @param {object} m Mapping.
 * @param {string|null} charId The journal it would update, if any.
 * @returns {{label: string, field: string, value: string, old: string|undefined, status: string, changed: boolean}} Row.
 */
function dryRunRow(creature, m, charId) {
  const value = m.value === undefined ? fieldValue(creature, m.field) : m.value;
  const status = valueStatus(value);
  const old = charId ? currentValue(charId, m) : undefined;
  const changed = !!charId && status !== 'skipped' && old !== toText(value);
  return {
    label: m.max ? `${m.attribute}|max` : m.attribute,
    field: m.field || `"${m.value}"`,
    value: toText(value ?? ''),
    old,
    status: changed && status === 'ok' ? 'change' : status,
    changed,
  };
}

/**
 * Says what a template value would write: nothing, an empty value, or a value.
 *
 * @param {*} value Value.
 * @returns {'skipped'|'empty'|'ok'} Status.
 */
function valueStatus(value) {
  if (value === undefined) {
    return 'skipped';
  }
  return toText(value) === '' ? 'empty' : 'ok';
}

/**
 * Reads the value a journal holds now for one template mapping.
 *
 * @param {string} charId Character ID.
 * @param {object} m Mapping.
 * @returns {string|undefined} The value, or undefined when there is no attribute.
 */
function currentValue(charId, m) {
  const [a] = findObjs({ _type: 'attribute', _characterid: charId, name: m.attribute });
  if (!a) {
    return undefined;
  }
  return toText(a.get(m.max ? 'max' : 'current'));
}

/**
 * Shortens a list of names for a chat line.
 *
 * @param {string[]} names Names.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
function shortList(names, lang) {
  const shown = names.slice(0, LIST_LIMIT).join(', ');
  return names.length > LIST_LIMIT
    ? `${shown} ${t('check.more', lang, { count: names.length - LIST_LIMIT })}`
    : shown;
}

/**
 * Says whether importing a token would make a journal or join one, as the
 * shareJournals setting says.
 *
 * @param {string} name The creature's name.
 * @param {string[]} lines The token's statblock lines.
 * @param {{mode: string, known: Map<string, string>, planned: Map<string, string>}} run The setting, the statblocks read, and the journals the tokens before would make.
 * @param {string} lang Locale.
 * @returns {Promise<string>} The text for the token's line.
 */
async function journalPlan(name, lines, run, lang) {
  const shared = await findSharedJournal(name, lines, { mode: run.mode, known: run.known });
  if (shared) {
    return t(shared.differs ? 'check.wouldJoinDiffers' : 'check.wouldJoin', lang, {
      name: toText(shared.character.get('name')),
    });
  }
  const wanted = toText(name).trim().toLowerCase();
  const key = lines.join('\n');
  const before = run.planned.get(wanted);
  if (run.mode !== 'never' && before !== undefined && (run.mode === 'name' || before === key)) {
    return t(before === key ? 'check.wouldJoin' : 'check.wouldJoinDiffers', lang, { name });
  }
  if (run.mode === 'never' || before === undefined) {
    run.planned.set(wanted, key);
  }
  return t('check.wouldMake', lang);
}

/**
 * Reads the statblock a token would import: its journal's (when CreatureGen
 * made it) or its own GM notes.
 *
 * @param {object} token Roll20 graphic.
 * @returns {Promise<{creature: object|null, lines: string[], charId: string|null, label: string}>} The creature, its statblock lines, its journal, and a name.
 */
async function tokenCreature(token) {
  const character = getObj('character', toText(token.get('represents')));
  const charId = character && isCreatureGenCharacter(character.id) ? character.id : null;
  let read = { creature: null, lines: [] };
  if (charId) {
    read = readStatblock(await readField(character, 'gmnotes'));
  }
  if (!read.creature) {
    read = readStatblock(token.get('gmnotes'));
  }
  const label =
    toText(character?.get('name')) || toText(token.get('name')) || read.creature?.name || '?';
  return { creature: read.creature, lines: read.lines, charId, label };
}

/**
 * Builds one row of a token's table in the check handout.
 *
 * @param {object} r Dry-run row.
 * @param {object} survey The game's sheets.
 * @param {string} lang Locale.
 * @returns {string[]} Cells.
 */
function checkRow(r, survey, lang) {
  const seen = survey.characters
    ? survey.attrs.get(r.label.replace(/\|max$/, '').toLowerCase())
    : null;
  const notes = [t('check.status.' + r.status, lang)];
  if (r.status === 'change') {
    notes.push(t('check.was', lang, { value: r.old ?? '' }));
  }
  if (survey.characters && !seen) {
    notes.push(t('check.status.unseen', lang));
  }
  if (seen?.formula) {
    notes.push(t('check.status.formula', lang));
  }
  return [
    `<code style="${HANDOUT_STYLE.code}">${escapeHtml(r.label)}</code>`,
    escapeHtml(r.field),
    escapeHtml(r.value.slice(0, 200)),
    escapeHtml(notes.join('; ')),
  ];
}

/**
 * Writes the check handout in the same layout as the Help handout: the
 * problems, the template, the game's sheets, then a table for each token.
 *
 * @param {object} report Findings: warn, templateLines, lines, tokenLines, runs, survey.
 * @param {string} lang Locale.
 * @returns {object|null} Roll20 handout.
 */
function writeCheckHandout(report, lang) {
  const s = HANDOUT_STYLE;
  const p = (text, style = s.p) => `<p style="${style}">${escapeHtml(text)}</p>`;
  const muted = `color:${COLOR_MUTED};margin:2px 0 4px 0;font-size:0.9em;`;
  const parts = [
    `<p style="${s.p}color:${report.warn.length ? COLOR_WARN_LINE : COLOR_SUCCESS};font-weight:bold;">${escapeHtml(
      t(report.warn.length ? 'check.problems' : 'check.clean', lang, {
        count: report.warn.length,
      })
    )}</p>`,
  ];
  if (report.warn.length) {
    parts.push(
      handoutSection(t('check.sections.problems', lang, { count: report.warn.length })),
      ...report.warn.map(warningBox)
    );
  }
  // A section with nothing in it (the template when its handout is missing)
  // is left out.
  if (report.templateLines.length) {
    parts.push(
      handoutSection(t('check.sections.template', lang)),
      ...report.templateLines.map((l) => p(l))
    );
  }
  if (report.lines.length) {
    parts.push(handoutSection(t('check.sections.sheets', lang)), ...report.lines.map((l) => p(l)));
  }
  parts.push(handoutSection(t('check.sections.tokens', lang)));
  if (!report.runs.length) {
    parts.push(p(t('check.selectHint', lang)));
  }
  report.runs.forEach((run, i) => {
    parts.push(`<h3 style="${s.h3}">${escapeHtml(run.label)}</h3>`);
    if (!run.rows) {
      parts.push(p(run.error));
      return;
    }
    const summary = report.tokenLines[i];
    if (summary) {
      parts.push(p(summary, muted));
    }
    const rows = run.rows.map((r) => checkRow(r, report.survey, lang));
    parts.push(
      handoutTable(
        ['attribute', 'field', 'value', 'status'].map((k) => t('check.columns.' + k, lang)),
        rows
      )
    );
  });
  const html = handoutPage(
    lang,
    `${t('check.title', lang)} • v${SCRIPT_VERSION}`,
    parts.join(''),
    t('check.footer', lang)
  );
  const [found] = findObjs({ _type: 'handout', name: HANDOUT_CHECK_NAME });
  const handout =
    found ||
    createObj(
      'handout',
      HANDOUT_ICON
        ? { name: HANDOUT_CHECK_NAME, avatar: HANDOUT_ICON }
        : { name: HANDOUT_CHECK_NAME }
    );
  if (!handout) {
    return null;
  }
  if (HANDOUT_ICON && !toText(handout.get('avatar')).includes(HANDOUT_ICON_PATH)) {
    handout.set('avatar', HANDOUT_ICON);
  }
  handout.set({ inplayerjournals: '', controlledby: '', notes: html });
  return handout;
}

/**
 * Checks the chosen template itself.
 *
 * @param {{warn: string[], templateLines: string[]}} report Findings so far.
 * @param {{name: string, chosen: string|null, profile: object}} tpl The template.
 * @param {string} lang Locale.
 * @returns {void}
 */
function checkTemplate(report, { name, chosen, profile }, lang) {
  if (!chosen) {
    report.templateLines.push(t('check.noTemplate', lang));
    return;
  }
  if (profile.missing) {
    report.warn.push(t('check.missing', lang, { name: PROFILE_HANDOUT_PREFIX + name }));
    return;
  }
  report.templateLines.push(t('check.template', lang, { name: chosen, count: profile.map.length }));
  if (profile.unknown.length) {
    report.warn.push(t('warnings.profileLines', lang, { name, lines: profile.unknown.join('; ') }));
  }
}

/**
 * Lists a template's attributes that pass a test, once each.
 *
 * @param {object[]} map Template mappings.
 * @param {function(string): boolean} test Test.
 * @returns {string[]} Attribute names.
 */
function attributesWhere(map, test) {
  return [...new Set(map.map((m) => m.attribute).filter(test))];
}

/**
 * Compares the template with the game's own characters.
 *
 * @param {{warn: string[], lines: string[], survey: object}} report Findings so far.
 * @param {{name: string, chosen: string|null, profile: object}} tpl The template.
 * @param {string} lang Locale.
 * @returns {void}
 */
function checkSheets(report, { name, chosen, profile }, lang) {
  const { warn, lines, survey } = report;
  lines.push(t('check.sheets', lang, { count: survey.characters }));
  // Built-in sheets recognised by the attributes they always make.
  const found = Object.keys(TEMPLATES).filter((k) =>
    TEMPLATES[k].signature.some((a) => survey.attrs.has(a.toLowerCase()))
  );
  const target = TEMPLATES[name] ? name : profile.extends;
  if (found.length) {
    lines.push(t('check.found', lang, { names: found.map((k) => TEMPLATES[k].name).join(', ') }));
  }
  const wrongSheet = target && found.length && !found.includes(target);
  if (wrongSheet) {
    warn.push(
      t('check.wrongSheet', lang, {
        name: TEMPLATES[target].name,
        found: TEMPLATES[found[0]].name,
        key: found[0],
      })
    );
  } else if (!chosen && found.length) {
    lines.push(t('check.couldUse', lang, { name: TEMPLATES[found[0]].name, key: found[0] }));
  }
  const rightSheet = !!target && found.includes(target);
  if (profile.map.length) {
    checkAttributes(report, profile.map, { wrongSheet, rightSheet }, lang);
  }
  const current = profile.map.length ? matchShare(profile.map, survey.attrs).share : 0;
  // Without a signature to go on, compare how many attributes match.
  const best = found.length ? null : betterTemplate(survey.attrs, name, current);
  if (best) {
    warn.push(
      t('check.suggest', lang, {
        name: TEMPLATES[best.key].name,
        key: best.key,
        share: Math.round(best.share * 100),
      })
    );
  }
}

/**
 * Compares the template's attributes with the game's: how many match, which
 * no sheet has, and which the sheet works out with a formula.
 *
 * @param {{warn: string[], lines: string[], survey: object}} report Findings so far.
 * @param {object[]} map Template mappings.
 * @param {{wrongSheet: boolean, rightSheet: boolean}} sheet Whether the template fits the game's sheet.
 * @param {string} lang Locale.
 * @returns {void}
 */
function checkAttributes(report, map, { wrongSheet, rightSheet }, lang) {
  const { warn, lines, survey } = report;
  const unseen = attributesWhere(map, (a) => !survey.attrs.has(a.toLowerCase()));
  const formulas = attributesWhere(map, (a) => survey.attrs.get(a.toLowerCase())?.formula);
  const { matched, share } = matchShare(map, survey.attrs);
  lines.push(t('check.share', lang, { share: Math.round(share * 100) }));
  // A template for another sheet explains the missing names already.
  if (unseen.length && !wrongSheet) {
    // Unused fields are normal on the right sheet; none at all is not.
    (matched || rightSheet ? lines : warn).push(
      t('check.unseen', lang, { count: unseen.length, names: shortList(unseen, lang) })
    );
  }
  if (formulas.length) {
    warn.push(t('check.formulas', lang, { names: shortList(formulas, lang) }));
  }
}

/**
 * Runs the dry run for each selected token.
 *
 * @param {{warn: string[]}} report Findings so far.
 * @param {object[]} tokens Selected tokens.
 * @param {object} profile The template.
 * @param {string} lang Locale.
 * @returns {Promise<{runs: object[], tokenLines: ({label: string, text: string}|null)[]}>} One run and one line per token.
 */
async function checkTokens(report, tokens, profile, lang) {
  const runs = [];
  const tokenLines = [];
  // Statblocks read so far, and the journals an import of the tokens before
  // this one would make (name to statblock), so a batch is shown as it runs.
  const plan = { mode: getSettings().shareJournals, known: new Map(), planned: new Map() };
  for (const token of tokens) {
    const { creature, lines, charId, label } = await tokenCreature(token);
    if (!creature) {
      runs.push({ label, error: t('errors.noStatblock', lang) });
      report.warn.push(`${label}: ${t('errors.noStatblock', lang)}`);
      tokenLines.push(null);
      continue;
    }
    const run = dryRun(creature, profile.map, charId);
    runs.push({ label, ...run });
    const bits = [
      profile.map.length
        ? t('check.values', lang, { count: run.rows.length - run.skipped.length })
        : t('check.noValues', lang),
    ];
    if (run.empty.length) {
      bits.push(t('check.empty', lang, { count: run.empty.length }));
    }
    if (run.skipped.length) {
      bits.push(t('check.skipped', lang, { count: run.skipped.length }));
    }
    if (charId) {
      bits.push(t('check.changes', lang, { count: run.changes }));
    } else {
      bits.push(await journalPlan(creature.name, lines, plan, lang));
    }
    tokenLines.push({ label, text: bits.join(' · ') });
  }
  return { runs, tokenLines };
}

/**
 * Builds the check's chat card.
 *
 * @param {{warn: string[], templateLines: string[], lines: string[]}} report Findings.
 * @param {({label: string, text: string}|null)[]} tokenLines One line per token.
 * @param {object[]} tokens Selected tokens.
 * @param {object|null} handout The check handout.
 * @param {string} lang Locale.
 * @returns {string[]} Card body.
 */
function checkCard(report, tokenLines, tokens, handout, lang) {
  const { warn, templateLines, lines } = report;
  const body = [];
  if (warn.length) {
    body.push(
      buildSectionLabel(t('check.sections.problems', lang, { count: warn.length })),
      ...warn.map(warningBox)
    );
  }
  if (templateLines.length) {
    body.push(
      buildSectionLabel(t('check.sections.template', lang)),
      ...templateLines.map(noteLine)
    );
  }
  if (lines.length) {
    body.push(buildSectionLabel(t('check.sections.sheets', lang)), ...lines.map(noteLine));
  }
  body.push(buildSectionLabel(t('check.sections.tokens', lang)));
  if (!tokens.length) {
    body.push(noteLine(t('check.selectHint', lang)));
  }
  const shown = tokenLines.filter(Boolean);
  body.push(...shown.slice(0, TOKEN_LIMIT).map((l) => tokenRow(l.label, l.text)));
  if (shown.length > TOKEN_LIMIT) {
    body.push(noteLine(t('check.moreTokens', lang, { count: shown.length - TOKEN_LIMIT })));
  }
  const colour = warn.length ? COLOR_WARN_LINE : COLOR_SUCCESS;
  const verdict = escapeHtml(
    t(warn.length ? 'check.problems' : 'check.clean', lang, { count: warn.length })
  );
  body.push(
    buildDivider(),
    `<div style="color:${colour};font-weight:bold;font-size:0.9em">${verdict}</div>`
  );
  if (handout) {
    body.push(
      buildSecondaryButton(
        t('buttons.checkReport', lang),
        `http://journal.roll20.net/handout/${handout.id}`
      )
    );
  }
  body.push(buildSecondaryButton(t('buttons.back', lang), `${COMMAND} menu`));
  return body;
}

/**
 * Runs the check and reports it.
 *
 * @param {string} playerId GM's player ID.
 * @param {object[]} tokens Selected tokens (may be empty).
 * @param {string} lang Locale.
 * @returns {Promise<void>}
 */
export async function runCheck(playerId, tokens, lang) {
  const name = getSettings().profile;
  const chosen = name === 'none' ? null : TEMPLATES[name]?.name || name;
  const profile = await loadProfile(name);
  const survey = surveySheets();
  const report = { warn: [], templateLines: [], lines: [], survey };
  checkTemplate(report, { name, chosen, profile }, lang);
  if (survey.characters) {
    checkSheets(report, { name, chosen, profile }, lang);
  } else {
    report.lines.push(t('check.noSheets', lang));
  }
  const { runs, tokenLines } = await checkTokens(report, tokens, profile, lang);
  const handout = writeCheckHandout(
    { ...report, tokenLines: tokenLines.map((l) => l?.text), runs },
    lang
  );
  whisper(playerId, t('check.title', lang), checkCard(report, tokenLines, tokens, handout, lang));
}
