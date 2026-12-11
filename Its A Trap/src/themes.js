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
import { registerTheme } from './registry.js';
import { TrapEffect } from './trapEffect.js';

/* global HtmlBuilder, CharSheetUtils */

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
      `${character.get('name')} notices a ${effect.type || 'trap'}:`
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
    const type = effect?.type || 'trap';
    const table = new HtmlBuilder('table.trapTable', '', {
      style: { 'border-color': borderColor },
    });
    table
      .append('thead.trapTableHead', '', { style: { 'background-color': borderColor } })
      .append('th', `IT'S A ${type.toUpperCase()}!!!`);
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
  row.append('span.bold', 'Target:');
  row.append('span', r.character.get('name'));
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
  const saveMsg = new HtmlBuilder(r.hideSave ? '.paddedRow gmRow' : '.paddedRow');
  saveMsg.append('span.bold', `${r.save.toUpperCase()} save:`);
  saveMsg.append('span', rollResult);
  saveMsg.append('span', ` vs DC ${r.saveDC}`);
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
    content.append(
      '.paddedRow',
      'AC could not be determined with the current version of your character sheet. For the time being, please resolve the attack against AC manually.'
    );
    if (r.damage) {
      content.append('.paddedRow', `Damage: [[${r.damage}]]`);
    }
  } else if (r.trapHit) {
    const row = content.append('.paddedRow');
    row.append('span.hit', 'HIT! ');
    if (r.damage) {
      row.append('span', `Damage: [[${r.damage}]]`);
    } else {
      row.append('span', `You fall prey to the ${r.type || 'trap'}'s effects!`);
    }
  } else {
    const row = content.append('.paddedRow');
    row.append('span.miss', 'MISS! ');
    if (r.damage && r.missHalf) {
      row.append('span', `Half damage: [[floor((${r.damage})/2)]].`);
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
    throw new Error("You forgot to set the trap's save DC!");
  }
  const rollResult = D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.saveBonus}`);
  const saveMsg = new HtmlBuilder(r.hideSave ? '.paddedRow gmRow' : '.paddedRow');
  saveMsg.append('span.bold', `${r.save.toUpperCase()} save:`);
  saveMsg.append('span', rollResult);
  saveMsg.append('span', ` vs DC ${r.saveDC}`);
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
    hit.append('span.hit', 'HIT! ');
    if (r.damage) {
      hit.append('span', 'Damage: ').append('span', d20DamageHtml(r, false));
    } else {
      hit.append('span', fallsPrey);
    }
  } else {
    const miss = content.append('.paddedRow');
    miss.append('span.miss', 'MISS! ');
    if (r.damage && r.missHalf) {
      miss.append('span', 'Half damage: ').append('span', d20DamageHtml(r, true));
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
    appendD20HitOrMiss(content, r, `You fall prey to the ${r.type || 'trap'}'s effects!`);
    return;
  }
  content.append(
    '.paddedRow',
    'AC could not be determined with the current version of your character sheet. For the time being, please resolve the attack against AC manually.'
  );
  if (r.damage) {
    content.append('.paddedRow', `Damage: [[${r.damage}]]`);
  }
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
    const hiddenNote = e.hideSave ? ' (hide results)' : '';
    return [
      {
        id: 'attack',
        name: 'Attack Bonus',
        desc: "The trap's attack roll bonus vs AC.",
        value: e.attack || '-',
      },
      {
        id: 'damage',
        name: 'Damage',
        desc: "The dice roll expression for the trap's damage.",
        value: e.damage || '-',
      },
      {
        id: 'missHalf',
        name: 'Miss - Half Damage',
        desc: 'Does the trap deal half damage on a miss?',
        value: e.missHalf ? 'yes' : 'no',
        options: ['yes', 'no'],
      },
      {
        id: 'save',
        name: 'Saving Throw',
        desc: "The trap's saving throw.",
        value: e.save ? `${e.save} save DC ${e.saveDC}${hiddenNote}` : 'none',
        properties: [
          {
            id: 'save',
            name: 'Saving Throw',
            desc: 'Which saving throw does the trap use?',
            options: ['none', 'str', 'dex', 'con', 'int', 'wis', 'cha'],
          },
          { id: 'dc', name: 'Save DC', desc: 'What is the DC for the saving throw?' },
          {
            id: 'hideSave',
            name: 'Hide Save Result',
            desc: 'Show the Saving Throw result only to the GM?',
            options: ['no', 'yes'],
          },
        ],
      },
      {
        id: 'spotDC',
        name: 'Passive Perception DC',
        desc: 'The passive skill check DC to detect the trap.',
        value: e.spotDC || '-',
      },
    ];
  }

  /**
   * Builds a faked inline roll result.
   *
   * @param {object} result Roll results.
   * @param {string} tooltip Tooltip.
   * @returns {object} HtmlBuilder span.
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
          .append('span.bold', 'Attack roll:')
          .append('span', rollResult)
          .append('span', ` vs AC ${r.ac}`);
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
        name: 'Attack Roll',
        desc: "The trap's attack roll bonus vs AC.",
        value: e.defense ? `+${e.attack} vs ${e.defense}` : 'none',
        properties: [
          { id: 'bonus', name: 'Attack Bonus', desc: 'What is the attack roll modifier?' },
          {
            id: 'vs',
            name: 'Defense',
            desc: 'What defense does the attack target?',
            options: ['ac', 'fort', 'ref', 'will'],
          },
        ],
      },
      {
        id: 'damage',
        name: 'Damage',
        desc: "The dice roll expression for the trap's damage.",
        value: e.damage,
      },
      {
        id: 'missHalf',
        name: 'Miss - Half Damage',
        desc: 'Does the trap deal half damage on a miss?',
        value: e.missHalf ? 'yes' : 'no',
        options: ['yes', 'no'],
      },
      {
        id: 'spotDC',
        name: 'Perception DC',
        desc: 'The skill check DC to spot the trap.',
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
        row.append('span.bold', 'Attack roll: ');
        row.append('span', `${rollHtml} vs ${r.defense} ${r.defenseValue}`);
      }
      // A trap that made no attack neither hit nor missed.
      if (r.trapHit !== undefined) {
        appendD20HitOrMiss(
          content,
          r,
          `${r.character.get('name')} falls prey to the trap's effects!`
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
      row.append('span.bold', 'Target:');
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
