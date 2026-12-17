// Trap themes: TrapTheme, D20TrapTheme, D20TrapTheme4E (base classes the
// system theme Mods extend) and the default theme. Their names, methods and
// HTML are kept from 3.x so every published theme keeps working.
//
// 4.0: the d20 bases roll damage in the sandbox and report each target's
// result with effect.reportOutcome(), so companion Mods get hit, miss, save
// and damage without reading chat.

import { reportError, whisperGM } from './announce.js';
import { rollExpression } from './dice.js';
import { noticeTrap } from './detection.js';
import { OUTCOMES } from './constants.js';
import { isRtl, t, tRaw } from './i18n.js';
import { registerTheme } from './registry.js';
import { getLang } from './state.js';
import { TrapEffect } from './trapEffect.js';

/* global HtmlBuilder, CharSheetUtils */

/**
 * Returns a theme text in the language in use, read when it is shown so a
 * change of language takes effect at once.
 *
 * @param {string} key Key under "themes." in the locales.
 * @param {object} [vars] Placeholder values.
 * @returns {string} Text.
 */
export function themeText(key, vars) {
  return t(`themes.${key}`, getLang(), vars);
}

/**
 * Returns the label for a value a theme saves in English ("touch AC",
 * "yes", "str"), or the value itself when the locales have no label for it,
 * such as a value typed by the GM.
 *
 * @param {string} group Key group under "themes." (e.g. "saves").
 * @param {*} value Saved value.
 * @returns {string} Label.
 */
export function themeLabel(group, value) {
  const text = String(value ?? '');
  // "touch AC" → "touchAC": keys are single words.
  const id = text.replaceAll(/ (\w)/g, (_, c) => c.toUpperCase());
  const label = /^\w+$/.test(id) ? tRaw(`themes.${group}.${id}`, getLang()) : undefined;
  return typeof label === 'string' ? label : text;
}

/**
 * Builds query options that show a translated label and send the English
 * value the theme saves and compares.
 *
 * @param {string} group Key group under "themes.".
 * @param {string[]} values Saved values.
 * @returns {{label: string, value: string}[]} Options.
 */
export function themeOptions(group, values) {
  return values.map((value) => ({ label: themeLabel(group, value), value }));
}

/**
 * The "yes" and "no" options, saving the English words.
 *
 * @param {string[]} [order] Values in the order offered.
 * @returns {{label: string, value: string}[]} Options.
 */
export function yesNoOptions(order = ['yes', 'no']) {
  return themeOptions('common', order);
}

/**
 * Shows a yes/no setting in the language in use.
 *
 * @param {*} on Setting.
 * @returns {string} "yes" or "no", translated.
 */
export function yesNo(on) {
  return themeText(on ? 'common.yes' : 'common.no');
}

/**
 * Shows a saving throw or ability ("dex") in capitals for a chat card.
 *
 * @param {string} save Saved value.
 * @returns {string} Label.
 */
export function saveName(save) {
  return themeCaps(themeLabel('saves', save));
}

/**
 * Puts a text in capitals as the game's language writes them: Turkish keeps
 * the dot on İ, and Greek drops its accents.
 *
 * @param {*} text Text.
 * @returns {string} Text in capitals.
 */
export function themeCaps(text) {
  return String(text).toLocaleUpperCase(getLang());
}

/**
 * The saving throw options, after "none".
 *
 * @param {string[]} saves Saved values.
 * @returns {{label: string, value: string}[]} Options.
 */
export function saveOptions(saves) {
  return [...themeOptions('common', ['none']), ...themeOptions('saves', saves)];
}

/**
 * The common Damage property.
 *
 * @param {*} value Shown value.
 * @returns {object} Theme property.
 */
export function damageProperty(value) {
  return {
    id: 'damage',
    name: themeText('props.damage'),
    desc: themeText('props.damageDesc'),
    value,
  };
}

/**
 * The common "Miss - Half Damage" property.
 *
 * @param {object} e Trap settings.
 * @returns {object} Theme property.
 */
export function missHalfProperty(e) {
  return {
    id: 'missHalf',
    name: themeText('props.missHalf'),
    desc: themeText('props.missHalfDesc'),
    value: yesNo(e.missHalf),
    options: yesNoOptions(),
  };
}

/**
 * The Character Sheet value of the 3.x d20 themes: the sheet chosen, the
 * one detected, or "auto-detect" when none is found.
 *
 * @param {string|undefined} chosen Sheet chosen in TrapMaker.
 * @param {string|undefined} detected Sheet detected.
 * @returns {string} Value HTML.
 */
export function sheetValue(chosen, detected) {
  if (chosen) {
    return chosen === 'custom' ? themeText('common.custom') : chosen;
  }
  if (!detected) {
    return themeText('common.autoDetectValue');
  }
  return `${detected}<br/>${themeText('common.autoDetected')}`;
}

/**
 * The Character Sheet options of the 3.x d20 themes: Auto-detect, the
 * sheets by name, and custom.
 *
 * @param {string[]} sheets Sheet names.
 * @returns {(string|{label: string, value: string})[]} Options.
 */
export function sheetOptions(sheets) {
  return [
    { label: themeText('common.autoDetect'), value: 'Auto-detect' },
    ...sheets,
    { label: themeText('common.custom'), value: 'custom' },
  ];
}

/**
 * The Custom Sheet Attrs property of the 3.x d20 themes.
 *
 * @param {object} attrs Attribute names chosen, by key.
 * @param {string[][]} fields [id, key in themes.attrs] for each attribute.
 * @returns {object} Theme property.
 */
export function customAttrsProperty(attrs, fields) {
  const keys = Object.keys(attrs).sort((a, b) => a.localeCompare(b));
  return {
    id: 'customAttrs',
    name: themeText('props.customAttrs'),
    desc: keys.length
      ? keys.map((key) => `${key}: ${attrs[key]}<br/>`).join('')
      : themeText('common.customAttrsMissing'),
    value: themeText('common.customAttrsHover'),
    properties: fields.map(([id, key]) => ({
      id,
      name: themeText(`attrs.names.${key}`),
      desc: themeText(`attrs.specify.${key}`),
    })),
  };
}

/**
 * The "Enable Passive Perception?" property of the Pathfinder and
 * Starfinder themes.
 *
 * @param {boolean} on Whether it is on.
 * @param {string} system Game system name.
 * @returns {object} Theme property.
 */
export function passivePerceptionProperty(on, system) {
  return {
    id: 'enablePassivePerception',
    name: themeText('props.passivePerception'),
    desc: themeText('props.passivePerceptionDesc', { system }),
    value: yesNo(on),
    options: yesNoOptions(),
  };
}

/**
 * The attack property of the 3.x d20 themes that choose the AC attacked.
 *
 * @param {object} item The d20 attack property, changed in place.
 * @param {object} e Trap settings.
 * @param {string[]} defenses AC types offered.
 * @returns {void}
 */
export function attackVsProperty(item, e, defenses) {
  Object.assign(item, {
    name: themeText('props.attackRoll'),
    value:
      e.attack && e.attackVs
        ? themeText('common.attackVs', {
            bonus: e.attack,
            defense: themeLabel('defenses', e.attackVs),
          })
        : themeText('common.none'),
    properties: [
      {
        id: 'bonus',
        name: themeText('props.attackBonus'),
        desc: themeText('props.trapAttackBonusDesc'),
      },
      {
        id: 'vs',
        name: themeText('props.acType'),
        desc: themeText('props.acTypeDesc'),
        options: themeOptions('defenses', defenses),
      },
    ],
  });
}

/**
 * Whispers the GM that a 3.x d20 theme found no sheet it knows.
 *
 * @param {object} ItsATrap It's a Trap!'s API.
 * @param {string} system Game system name.
 * @returns {void}
 */
export function warnNoSheet(ItsATrap, system) {
  setTimeout(() => {
    ItsATrap.Chat.whisperGM(themeText('common.noSheet', { system }));
  }, 100);
}

/**
 * Rolls with CharSheetUtils when it is installed (themes expect its result
 * shape), otherwise in the sandbox directly.
 *
 * @param {string} expr Dice expression.
 * @returns {Promise<object>} Roll results.
 */
function roll(expr) {
  if (typeof CharSheetUtils !== 'undefined' && CharSheetUtils.rollAsync) {
    return CharSheetUtils.rollAsync(expr);
  }
  return rollExpression(expr);
}

export class TrapTheme {
  /**
   * A sample CSS object for trap HTML messages made with HTML Builder. Every
   * box sets its text colour as well as its background, so the message reads
   * the same in Roll20's light and dark modes.
   */
  static get css() {
    return {
      bold: { 'font-weight': 'bold' },
      critFail: { border: '2px solid #B31515' },
      critSuccess: { border: '2px solid #3FB315' },
      hit: { color: '#f00', 'font-weight': 'bold' },
      miss: { color: '#620', 'font-weight': 'bold' },
      gmRow: {
        'background-color': '#fff',
        border: 'solid 1px #a22',
        'border-radius': '6px',
        color: '#222',
      },
      paddedRow: { padding: '1px 1em' },
      rollResult: {
        'background-color': '#FEF68E',
        color: '#000',
        cursor: 'help',
        'font-size': '1.1em',
        'font-weight': 'bold',
        padding: '0 3px',
      },
      trapMessage: { 'background-color': '#ccc', color: '#222', 'font-style': 'italic' },
      trapTable: {
        'background-color': '#fff',
        border: 'solid 1px #000',
        'border-collapse': 'separate',
        'border-radius': '10px',
        color: '#222',
        overflow: 'hidden',
        width: '100%',
      },
      trapTableHead: { 'background-color': '#000', color: '#fff', 'font-weight': 'bold' },
    };
  }

  get name() {
    throw new Error('Not implemented.');
  }

  /**
   * Activates a TrapEffect: shows the message and automates the system's
   * trap mechanics.
   *
   * @abstract
   * @param {TrapEffect} effect Effect for one target.
   */
  activateEffect(effect) {
    throw new Error('Not implemented.');
  }

  /**
   * Lists the theme's trap properties for TrapMaker.
   *
   * @param {object} trap Trap token.
   * @returns {object[]} Properties.
   */
  getThemeProperties(trap) {
    return [];
  }

  /**
   * Builds the message for a character noticing a trap.
   *
   * @param {object} character Character (or token).
   * @param {object} trap Trap token.
   * @returns {object} HtmlBuilder table.
   */
  static htmlNoticeTrap(character, trap) {
    const content = new HtmlBuilder();
    const effect = new TrapEffect(trap, character);
    content.append(
      '.paddedRow trapMessage',
      themeText('common.notices', {
        name: character.get('name'),
        type: effect.type || themeText('common.trap'),
      })
    );
    content.append('.paddedRow', effect.detectMessage || trap.get('name'));
    return TrapTheme.htmlTable(content, '#000', effect);
  }

  /**
   * Wraps content in the trap message table.
   *
   * @param {(object|string)} content Content.
   * @param {string} borderColor Border colour.
   * @param {TrapEffect} [effect] Effect, for the trap type.
   * @returns {object} HtmlBuilder table.
   */
  static htmlTable(content, borderColor, effect) {
    const type = effect?.type || themeText('common.trap');
    // Hebrew cards run right to left, like the Mod's own cards.
    const direction = isRtl(getLang()) ? { direction: 'rtl', 'text-align': 'right' } : {};
    const table = new HtmlBuilder('table.trapTable', '', {
      style: { 'border-color': borderColor, ...direction },
    });
    table
      .append('thead.trapTableHead', '', { style: { 'background-color': borderColor } })
      .append('th', themeText('common.heading', { type: themeCaps(type) }));
    table
      .append('tbody')
      .append('tr')
      .append('td', content, { style: { padding: '0' } });
    return table;
  }

  /**
   * Changes a theme property for a trap.
   *
   * @param {object} trapToken Trap token.
   * @param {Array} argv Property ID then values.
   */
  modifyTrapProperty(trapToken, argv) {
    // Default: nothing.
  }

  /**
   * The system's passive search.
   *
   * @abstract
   * @param {object} trap Trap token.
   * @param {object} charToken Character's token.
   */
  passiveSearch(trap, charToken) {
    throw new Error('Not implemented.');
  }
}

/**
 * Reports a result that has no roll against the target (the built-in themes
 * for systems without one), or an error.
 *
 * @param {TrapEffect} effect Effect.
 * @param {string} outcome One of OUTCOMES.
 * @param {object} [extra] Other fields, such as error.
 * @returns {void}
 */
export function reportPlain(effect, outcome, extra = {}) {
  effect.reportOutcome?.({ outcome, damage: [], ...extra });
}

/**
 * Reports a d20 result for one target.
 *
 * @param {TrapEffect} effect Effect.
 * @param {object} r Effect results.
 * @returns {void}
 */
export function reportD20(effect, r) {
  if (!effect.reportOutcome) {
    return;
  }
  let outcome = OUTCOMES.AFFECTED;
  if (r.attack !== undefined && r.attack !== null && r.roll) {
    outcome = r.trapHit ? OUTCOMES.HIT : OUTCOMES.MISS;
  } else if (r.save && r.roll) {
    outcome = r.trapHit ? OUTCOMES.SAVE_FAILED : OUTCOMES.SAVE_PASSED;
  }
  const damage = r.damageRoll ? [{ amount: r.damageRoll.total, type: r.damageType || null }] : [];
  effect.reportOutcome({
    outcome,
    damage,
    roll: r.roll ? r.roll.total : null,
    ac: r.ac ?? r.defenseValue ?? null,
    save: r.save || null,
    dc: r.saveDC || null,
  });
}

/**
 * Adds the "Target:" row.
 *
 * @param {object} content HtmlBuilder.
 * @param {object} r Effect results.
 */
function appendTargetRow(content, r) {
  const row = content.append('.paddedRow');
  row.append('span.bold', themeText('common.target'));
  row.append('span', r.character.get('name'));
}

/**
 * The text a trap shows when it hits and deals no damage.
 *
 * @param {object} r Effect results.
 * @returns {string} Text.
 */
function fallsPreyText(r) {
  return themeText('common.fallsPrey', { type: r.type || themeText('common.trap') });
}

/**
 * The row a trap shows when the sheet gave no AC.
 *
 * @param {object} content HtmlBuilder.
 * @param {object} r Effect results.
 */
function appendAcUnknown(content, r) {
  content.append('.paddedRow', themeText('common.acUnknown'));
  if (r.damage) {
    content.append('.paddedRow', `${themeText('common.damage')} [[${r.damage}]]`);
  }
}

/**
 * Builds a save row: "DEX save: 12 vs DC 15".
 *
 * @param {object} r Effect results.
 * @param {*} rollResult Roll HtmlBuilder.
 * @returns {*} HtmlBuilder row.
 */
function htmlSaveRow(r, rollResult) {
  const saveMsg = new HtmlBuilder(r.hideSave ? '.paddedRow gmRow' : '.paddedRow');
  saveMsg.append('span.bold', themeText('common.saveRoll', { save: saveName(r.save) }));
  saveMsg.append('span', rollResult);
  saveMsg.append('span', ` ${themeText('common.vsDc', { dc: r.saveDC })}`);
  return saveMsg;
}

/**
 * Adds a 3.x d20 theme's attack row.
 *
 * @param {object} content HtmlBuilder.
 * @param {object} r Effect results.
 * @param {Function} versus Gives the row's label and "vs" text for the results.
 */
function appendClassicAttackRow(content, r, versus) {
  const rollResult = D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.attack}`);
  const { label, text } = versus(r);
  const row = content.append('.paddedRow');
  row.append('span.bold', label);
  row.append('span', rollResult);
  row.append('span', text);
}

/**
 * Adds a 3.x d20 theme's save row, or whispers it to the GM when hidden.
 *
 * @param {object} content HtmlBuilder.
 * @param {object} r Effect results.
 */
function appendClassicSaveRow(content, r) {
  const rollResult = D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.saveBonus}`);
  const saveMsg = htmlSaveRow(r, rollResult);
  if (r.hideSave) {
    sendChat('Admiral Ackbar', `/w gm ${saveMsg.toString(TrapTheme.css)}`);
  } else {
    content.append(saveMsg);
  }
}

/**
 * Adds a 3.x d20 theme's hit or miss row.
 *
 * @param {object} content HtmlBuilder.
 * @param {object} r Effect results.
 */
function appendClassicOutcomeRow(content, r) {
  if (r.trapHit === 'AC unknown') {
    appendAcUnknown(content, r);
  } else if (r.trapHit) {
    const row = content.append('.paddedRow');
    row.append('span.hit', `${themeText('common.hit')} `);
    if (r.damage) {
      row.append('span', `${themeText('common.damage')} [[${r.damage}]]`);
    } else {
      row.append('span', fallsPreyText(r));
    }
  } else {
    const row = content.append('.paddedRow');
    row.append('span.miss', `${themeText('common.miss')} `);
    if (r.damage && r.missHalf) {
      row.append('span', `${themeText('common.halfDamage')} [[floor((${r.damage})/2)]].`);
    }
  }
}

/**
 * Builds the activation message of the 3.x d20 themes (D&D 3.5, Pathfinder,
 * Starfinder), which differ only in their attack row.
 *
 * @param {object} r Effect results.
 * @param {Function} versus Gives the attack row's label and "vs" text.
 * @returns {object} HtmlBuilder table.
 */
export function htmlClassicD20Activation(r, versus) {
  const content = new HtmlBuilder('div');
  content.append('.paddedRow trapMessage', r.message);
  if (r.character) {
    appendTargetRow(content, r);
    if (r.attack) {
      appendClassicAttackRow(content, r, versus);
    }
    if (r.save) {
      appendClassicSaveRow(content, r);
    }
    if (r.attack || r.save) {
      appendClassicOutcomeRow(content, r);
    }
  }
  return TrapTheme.htmlTable(content, '#a22', r);
}

/**
 * Shows a d20 trap's damage: the roll made in the sandbox, or an inline roll.
 *
 * @param {object} r Effect results.
 * @param {boolean} half Half damage.
 * @returns {(object|string)} HtmlBuilder span or inline roll text.
 */
function d20DamageHtml(r, half) {
  const expr = half ? `floor((${r.damage})/2)` : r.damage;
  if (r.damageRoll) {
    return D20TrapTheme.htmlRollResult(r.damageRoll, expr);
  }
  return `[[${expr}]]`;
}

/**
 * Adds the d20 theme's save row, or whispers it to the GM when hidden.
 *
 * @param {object} content HtmlBuilder.
 * @param {object} r Effect results.
 */
function appendD20SaveRow(content, r) {
  if (!r.saveDC) {
    throw new Error(themeText('common.noSaveDc'));
  }
  const rollResult = D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.saveBonus}`);
  const saveMsg = htmlSaveRow(r, rollResult);
  if (r.hideSave) {
    whisperGM(saveMsg.toString(TrapTheme.css));
  } else {
    content.append(saveMsg);
  }
}

/**
 * Adds a d20 theme's hit or miss row.
 *
 * @param {object} content HtmlBuilder.
 * @param {object} r Effect results.
 * @param {string} fallsPrey Text for a hit without damage.
 */
function appendD20HitOrMiss(content, r, fallsPrey) {
  if (r.trapHit) {
    const hit = content.append('.paddedRow');
    hit.append('span.hit', `${themeText('common.hit')} `);
    if (r.damage) {
      hit.append('span', `${themeText('common.damage')} `).append('span', d20DamageHtml(r, false));
    } else {
      hit.append('span', fallsPrey);
    }
  } else {
    const miss = content.append('.paddedRow');
    miss.append('span.miss', `${themeText('common.miss')} `);
    if (r.damage && r.missHalf) {
      miss
        .append('span', `${themeText('common.halfDamage')} `)
        .append('span', d20DamageHtml(r, true));
    }
  }
}

/**
 * Adds the d20 theme's result row, when the trap attacked or asked for a save.
 *
 * @param {object} content HtmlBuilder.
 * @param {object} r Effect results.
 */
function appendD20Outcome(content, r) {
  if (r.trapHit !== 'AC unknown') {
    appendD20HitOrMiss(content, r, fallsPreyText(r));
    return;
  }
  appendAcUnknown(content, r);
}

/**
 * Rolls the damage a d20 trap deals: full on a hit, half on a miss when the
 * trap says so.
 *
 * @param {object} r Effect results.
 * @returns {Promise<object>} The same results with damageRoll.
 */
async function rollD20Damage(r) {
  if (!r.damage || !r.character || r.trapHit === 'AC unknown') {
    return r;
  }
  const hasCheck = !!r.roll;
  if (!hasCheck) {
    return r;
  }
  try {
    if (r.trapHit) {
      r.damageRoll = await roll(r.damage);
    } else if (r.missHalf) {
      r.damageRoll = await roll(`floor((${r.damage})/2)`);
    }
  } catch {
    // Fall back to an inline roll in chat.
    r.damageRoll = undefined;
  }
  return r;
}

export class D20TrapTheme extends TrapTheme {
  /** @inheritdoc */
  activateEffect(effect) {
    const character = effect.victim ? getObj('character', effect.victim.get('represents')) : null;
    const results = effect.json;
    return Promise.resolve()
      .then(() => {
        results.character = character;
        if (character) {
          if (results.attack) {
            return this._doTrapAttack(character, results);
          }
          if (results.save && results.saveDC) {
            return this._doTrapSave(character, results);
          }
        }
        return results;
      })
      .then((r) => rollD20Damage(r))
      .then((r) => {
        reportD20(effect, r);
        const html = D20TrapTheme.htmlTrapActivation(r);
        effect.announce(html.toString(TrapTheme.css));
      })
      .catch((err) => {
        effect.reportOutcome?.({ outcome: OUTCOMES.ERROR, error: err?.message || String(err) });
        reportError(err);
      });
  }

  /** Rolls the trap's attack. */
  _doTrapAttack(character, r) {
    return Promise.all([Promise.resolve(this.getAC(character)), roll(`1d20 + ${r.attack}`)]).then(
      ([ac, atk]) => {
        r.ac = ac || 10;
        r.roll = atk;
        r.trapHit = atk.total >= r.ac;
        return r;
      }
    );
  }

  /** Rolls the target's saving throw. */
  _doTrapSave(character, r) {
    return this.getSaveBonus(character, r.save)
      .then((bonus) => {
        r.saveBonus = bonus || 0;
        return roll(`1d20 + ${r.saveBonus}`);
      })
      .then((save) => {
        r.roll = save;
        r.trapHit = save.total < r.saveDC;
        return r;
      });
  }

  /** @abstract */
  getAC(character) {
    throw new Error('Not implemented.');
  }

  /** @abstract */
  getPassivePerception(character) {
    throw new Error('Not implemented.');
  }

  /** @abstract */
  getSaveBonus(character, saveName) {
    throw new Error('Not implemented.');
  }

  /** @inheritdoc */
  getThemeProperties(trapToken) {
    const e = new TrapEffect(trapToken).json;
    const hiddenNote = e.hideSave ? ` ${themeText('common.hideResults')}` : '';
    return [
      {
        id: 'attack',
        name: themeText('props.attackBonus'),
        desc: themeText('props.attackBonusDesc'),
        value: e.attack || '-',
      },
      damageProperty(e.damage || '-'),
      missHalfProperty(e),
      {
        id: 'save',
        name: themeText('props.save'),
        desc: themeText('props.saveDesc'),
        value: e.save
          ? `${themeText('common.saveDc', { save: themeLabel('saves', e.save), dc: e.saveDC })}${hiddenNote}`
          : themeText('common.none'),
        properties: [
          {
            id: 'save',
            name: themeText('props.save'),
            desc: themeText('props.saveWhich'),
            options: saveOptions(['str', 'dex', 'con', 'int', 'wis', 'cha']),
          },
          { id: 'dc', name: themeText('props.saveDc'), desc: themeText('props.saveDcDesc') },
          {
            id: 'hideSave',
            name: themeText('props.hideSave'),
            desc: themeText('props.hideSaveDesc'),
            options: yesNoOptions(['no', 'yes']),
          },
        ],
      },
      {
        id: 'spotDC',
        name: themeText('props.spotDc'),
        desc: themeText('props.spotDcDesc'),
        value: e.spotDC || '-',
      },
    ];
  }

  /**
   * Builds a faked inline roll result.
   *
   * @param {object} result Roll results.
   * @param {string} tooltip Tooltip.
   * @returns {*} HtmlBuilder span.
   */
  static htmlRollResult(result, tooltip) {
    const d20 = result?.rolls?.[0]?.results?.[0]?.v;
    const classes = ['rollResult'];
    if (d20 === 20) {
      classes.push('critSuccess');
    }
    if (d20 === 1) {
      classes.push('critFail');
    }
    return new HtmlBuilder(`span.${classes.join(' ')}`, result.total, { title: tooltip });
  }

  /**
   * Builds a d20 trap's activation message.
   *
   * @param {object} r Effect results.
   * @returns {object} HtmlBuilder table.
   */
  static htmlTrapActivation(r) {
    const content = new HtmlBuilder('div');
    content.append('.paddedRow trapMessage', r.message);
    if (r.character) {
      appendTargetRow(content, r);
      if (r.attack) {
        const rollResult = D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.attack}`);
        content
          .append('.paddedRow')
          .append('span.bold', themeText('common.attackRoll'))
          .append('span', rollResult)
          .append('span', ` ${themeText('common.vsAc', { ac: r.ac })}`);
      }
      if (r.save) {
        appendD20SaveRow(content, r);
      }
      if (r.attack || r.save) {
        appendD20Outcome(content, r);
      }
    }
    return TrapTheme.htmlTable(content, '#a22', r);
  }

  /** @inheritdoc */
  modifyTrapProperty(trapToken, argv) {
    const e = new TrapEffect(trapToken).json;
    const [prop, ...params] = argv;
    if (prop === 'attack') {
      e.attack = Number.parseInt(params[0], 10);
      e.save = undefined;
      e.saveDC = undefined;
    }
    if (prop === 'damage') {
      e.damage = params[0];
    }
    if (prop === 'missHalf') {
      e.missHalf = params[0] === 'yes';
    }
    if (prop === 'save') {
      e.save = params[0] === 'none' ? undefined : params[0];
      e.saveDC = Number.parseInt(params[1], 10) || 0;
      e.hideSave = params[2] === 'yes';
      e.attack = undefined;
    }
    if (prop === 'spotDC') {
      e.spotDC = Number.parseInt(params[0], 10);
    }
    trapToken.set('gmnotes', JSON.stringify(e));
  }

  /** @inheritdoc */
  passiveSearch(trap, charToken) {
    const effect = new TrapEffect(trap, charToken).json;
    const character = getObj('character', charToken.get('represents'));
    if (effect.spotDC && character) {
      return this.getPassivePerception(character)
        .then((passWis) => {
          if (passWis >= effect.spotDC) {
            const html = TrapTheme.htmlNoticeTrap(character, trap);
            noticeTrap(trap, html.toString(TrapTheme.css));
          }
        })
        .catch((err) => reportError(err));
    }
    return undefined;
  }
}

export class D20TrapTheme4E extends D20TrapTheme {
  /** @inheritdoc */
  activateEffect(effect) {
    const character = effect.victim ? getObj('character', effect.victim.get('represents')) : null;
    const results = effect.json;
    return Promise.resolve()
      .then(() => {
        results.character = character;
        if (character && results.defense && results.attack) {
          return Promise.all([
            Promise.resolve(this.getDefense(character, results.defense)),
            roll(`1d20 + ${results.attack}`),
          ]).then(([defenseValue, attackRoll]) => {
            results.defenseValue = defenseValue || 0;
            results.roll = attackRoll;
            results.trapHit = attackRoll.total >= results.defenseValue;
            return results;
          });
        }
        return results;
      })
      .then((r) => rollD20Damage(r))
      .then((r) => {
        reportD20(effect, r);
        const html = D20TrapTheme4E.htmlTrapActivation(r);
        effect.announce(html.toString(TrapTheme.css));
      })
      .catch((err) => {
        effect.reportOutcome?.({ outcome: OUTCOMES.ERROR, error: err?.message || String(err) });
        reportError(err);
      });
  }

  /** @abstract */
  getDefense(character, defenseName) {
    throw new Error('Not implemented.');
  }

  /** @inheritdoc */
  getThemeProperties(trapToken) {
    const e = new TrapEffect(trapToken).json;
    return [
      {
        id: 'attack',
        name: themeText('props.attackRoll'),
        desc: themeText('props.attackBonusDesc'),
        value: e.defense
          ? themeText('common.attackVs', {
              bonus: e.attack,
              defense: themeLabel('defenses4e', e.defense),
            })
          : themeText('common.none'),
        properties: [
          {
            id: 'bonus',
            name: themeText('props.attackBonus'),
            desc: themeText('props.attackModifierDesc'),
          },
          {
            id: 'vs',
            name: themeText('props.defense'),
            desc: themeText('props.defenseDesc'),
            options: themeOptions('defenses4e', ['ac', 'fort', 'ref', 'will']),
          },
        ],
      },
      damageProperty(e.damage),
      missHalfProperty(e),
      {
        id: 'spotDC',
        name: themeText('props.perceptionDc'),
        desc: themeText('props.perceptionDcDesc'),
        value: e.spotDC,
      },
    ];
  }

  /**
   * Builds a 4E-style activation message.
   *
   * @param {object} r Effect results.
   * @returns {object} HtmlBuilder table.
   */
  static htmlTrapActivation(r) {
    const content = new HtmlBuilder('div');
    content.append('.paddedRow trapMessage', r.message);
    if (r.character) {
      if (typeof r.attack === 'number' && r.roll) {
        const rollHtml = D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.attack}`);
        const row = content.append('.paddedRow');
        row.append('span.bold', `${themeText('common.attackRoll')} `);
        const versus = themeText('common.vsDefense', {
          defense: themeLabel('defenses4e', r.defense),
          value: r.defenseValue,
        });
        row.append('span', `${rollHtml} ${versus}`);
      }
      // A trap that made no attack neither hit nor missed.
      if (r.trapHit !== undefined) {
        appendD20HitOrMiss(
          content,
          r,
          themeText('common.namedFallsPrey', { name: r.character.get('name') })
        );
      }
    }
    return TrapTheme.htmlTable(content, '#a22', r);
  }

  /** @inheritdoc */
  modifyTrapProperty(trapToken, argv) {
    const e = new TrapEffect(trapToken).json;
    const [prop, ...params] = argv;
    if (prop === 'attack') {
      const bonus = Number.parseInt(params[0], 10);
      if (!bonus && bonus !== 0) {
        e.attack = undefined;
        e.defense = undefined;
      } else {
        e.attack = bonus;
        e.defense = params[1];
      }
    }
    if (prop === 'damage') {
      e.damage = params[0];
    }
    if (prop === 'missHalf') {
      e.missHalf = params[0] === 'yes';
    }
    if (prop === 'spotDC') {
      e.spotDC = Number.parseInt(params[0], 10);
    }
    trapToken.set('gmnotes', JSON.stringify(e));
  }
}

/**
 * The default, system-agnostic Admiral Ackbar theme.
 */
export class DefaultTheme {
  get name() {
    return 'default';
  }

  /** @inheritdoc */
  activateEffect(effect) {
    const content = new HtmlBuilder('div');
    const row = content.append('.paddedRow');
    if (effect.victim) {
      row.append('span.bold', themeText('common.target'));
      row.append('span', effect.victim.get('name'));
    }
    content.append('.paddedRow', effect.message);
    if (effect.victim) {
      effect.reportOutcome({ outcome: OUTCOMES.AFFECTED, damage: [] });
    }
    effect.announce(TrapTheme.htmlTable(content, '#a22', effect).toString(TrapTheme.css));
  }

  /** @inheritdoc */
  passiveSearch() {
    // The default theme cannot roll detection.
  }
}

/**
 * Registers the default theme. Called at load, before any system theme's
 * ready handler registers itself.
 *
 * @returns {void}
 */
export function registerDefaultTheme() {
  registerTheme(new DefaultTheme());
}
