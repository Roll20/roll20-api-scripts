// D&D 5E Generic trap theme, built into It's a Trap! 4.0.
// From ItsATrap_theme_5E_Generic 4.0.0 (MidNiteShadow7, from Ada Lindberg's 3.2), MIT licence.
// The theme's own code is kept as it was; It's a Trap! runs it when the GM
// chooses this theme (see registry.js), with its own `on` and API.
//
// It's a Trap! - D&D 5E Generic trap theme, version 4.0.0.
//
// Rolls a trap's attacks and saving throws against D&D 5E characters, rolls
// its damage by type, and reports each result to It's a Trap! 4 so actions
// can wait for a hit, a miss or a save.
//
// A trap can have ordered steps, each an attack, a saving throw or plain
// damage, and each step can depend on the one before (the blighted bulb: an
// acid and necrotic hit, then a Constitution save for half poison damage).
// Traps set up with 3.x (one attack or save and one damage expression) work
// as they did.
//
// Sheets: the D&D 2014 sheet, the D&D 2024 sheet, the Community and Shaped
// sheets, or attribute names of your own.

import { t } from '../i18n.js';
import { getLang } from '../state.js';
import {
  D20TrapTheme,
  saveName,
  themeLabel,
  themeOptions,
  themeText,
  TrapTheme,
  yesNoOptions,
} from '../themes.js';
import { TrapEffect } from '../trapEffect.js';

/* global CharSheetUtils, HtmlBuilder */

/**
 * Returns this theme's state.
 *
 * @returns {object} State.
 */
function getState() {
  if (!state.TrapTheme5EGeneric) {
    state.TrapTheme5EGeneric = { sheet: undefined };
  }
  return state.TrapTheme5EGeneric;
}

/**
 * Turns a sheet value into a number ("+3" → 3).
 *
 * @param {*} value Value.
 * @returns {number|null} Number, or null when it is not one.
 */
function toNumber(value) {
  const n = Number.parseFloat(String(value ?? '').replace(/^\+/, ''));
  return Number.isFinite(n) ? n : null;
}

/**
 * Returns a trap's steps: its own, or ones made from 3.x settings.
 *
 * @param {object} json Trap settings.
 * @returns {object[]} Steps.
 */
function stepsOf(json) {
  if (Array.isArray(json.steps) && json.steps.length) {
    return json.steps;
  }
  const otherwise = json.missHalf ? 'half' : 'none';
  if (json.attack !== undefined && json.attack !== null && json.attack !== '') {
    return [
      {
        check: 'attack',
        bonus: Number(json.attack) || 0,
        damage: json.damage || '',
        otherwise,
      },
    ];
  }
  if (json.save && json.saveDC) {
    return [
      {
        check: 'save',
        ability: json.save,
        dc: Number(json.saveDC),
        damage: json.damage || '',
        otherwise,
        hide: !!json.hideSave,
      },
    ];
  }
  return [];
}

/**
 * Adds a step's attack or save roll and its result to a row.
 *
 * @param {object} row HtmlBuilder row.
 * @param {object} r Step result.
 */
function appendStepCheck(row, r) {
  if (r.step.check === 'attack') {
    const hit = r.outcome === 'hit';
    row.append('span.bold', themeText('common.attackRoll'));
    row.append('span', D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.step.bonus}`));
    row.append('span', ` ${themeText('common.vsAc', { ac: r.ac })} `);
    row.append(hit ? 'span.hit' : 'span.miss', themeText(hit ? 'common.hit' : 'common.miss'));
  } else if (r.step.check === 'save') {
    const failed = r.outcome === 'saveFailed';
    row.append('span.bold', themeText('common.saveRoll', { save: saveName(r.step.ability) }));
    row.append('span', D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.bonus}`));
    row.append('span', ` ${themeText('common.vsDc', { dc: r.step.dc })} `);
    row.append(
      failed ? 'span.hit' : 'span.miss',
      themeText(failed ? 'dnd5e.failed' : 'dnd5e.saved')
    );
  }
}

/**
 * Describes one rolled damage part ("7 fire").
 *
 * @param {object} d Damage part.
 * @returns {string} Text.
 */
function damageTotalText(d) {
  return d.type ? `${d.total} ${d.type}` : String(d.total);
}

/**
 * Gives a step's rolled damage as outcome damage.
 *
 * @param {object} r Step result.
 * @returns {{amount: number, type: string|null}[]} Damage.
 */
function stepDamage(r) {
  return r.damage.map((d) => ({ amount: d.total, type: d.type }));
}

/**
 * Builds the outcome reported for a target's steps.
 *
 * @param {object[]} done Step results.
 * @returns {object} Outcome.
 */
function stepsOutcome(done) {
  const ran = done.filter((r) => !r.skipped);
  const first = ran[0];
  const firstSave = first?.step.check === 'save';
  return {
    outcome: ran.length ? ran.at(-1).outcome : 'affected',
    steps: ran.map((r) => r.outcome),
    damage: ran.flatMap(stepDamage),
    roll: first?.roll ? first.roll.total : null,
    ac: first?.ac ?? null,
    save: firstSave ? first.step.ability : null,
    dc: firstSave ? Number(first.step.dc) : null,
    details: {
      steps: ran.map((r) => ({
        check: r.step.check,
        outcome: r.outcome,
        roll: r.roll ? r.roll.total : null,
        damage: stepDamage(r),
      })),
    },
  };
}

/**
 * Adds a step's damage rolls to a row.
 *
 * @param {object} row HtmlBuilder row.
 * @param {object} r Step result.
 */
function appendStepDamage(row, r) {
  const label = themeText(r.full ? 'common.damage' : 'common.halfDamage');
  const dmg = row.append('span', ` ${label} `);
  r.damage.forEach((d, i) => {
    if (i) {
      dmg.append('span', ', ');
    }
    const expr = r.full ? d.dice : `floor((${d.dice})/2)`;
    dmg.append('span', D20TrapTheme.htmlRollResult(d.roll, expr));
    if (d.type) {
      dmg.append('span', ` ${d.type}`);
    }
  });
  // htmlRollResult shows the rolled total; show the halved total too.
  if (!r.full) {
    dmg.append('span', ` (${r.damage.map(damageTotalText).join(', ')})`);
  }
}

/**
 * Installs the theme.
 *
 * @param {object} env It's a Trap!'s `on`, API and One-Click options.
 * @returns {void}
 */
export default function install({ on, ItsATrap, globalconfig }) {
  const VERSION = '4.0.0';
  const THEME_NAME = '5E-Generic';
  const CHAT_NAME = "It's a Trap! 5E";

  const OGL_ATTRS = {
    ac: 'ac',
    strSaveModifier: 'strength_save_bonus',
    dexSaveModifier: 'dexterity_save_bonus',
    conSaveModifier: 'constitution_save_bonus',
    intSaveModifier: 'intelligence_save_bonus',
    wisSaveModifier: 'wisdom_save_bonus',
    chaSaveModifier: 'charisma_save_bonus',
    perceptionModifier: 'perception_bonus',
    passivePerception: 'passive_wisdom',
  };

  // Attribute names by sheet. The 2024 sheet answers the 2014 names through
  // getSheetItem; "roll20" and "ogl" are the 2014 sheet's names from 3.x.
  const SHEET_ATTRS = {
    2014: OGL_ATTRS,
    2024: OGL_ATTRS,
    roll20: OGL_ATTRS,
    ogl: OGL_ATTRS,
    community: {
      ac: 'AC_calc',
      strSaveModifier: 'strength_save_mod',
      dexSaveModifier: 'dexterity_save_mod',
      conSaveModifier: 'constitution_save_mod',
      intSaveModifier: 'intelligence_save_mod',
      wisSaveModifier: 'wisdom_save_mod',
      chaSaveModifier: 'charisma_save_mod',
      perceptionModifier: 'perception',
      passivePerception: 'passive_perception',
    },
    shaped: {
      ac: 'AC',
      strSaveModifier: 'strength_saving_throw_mod_with_sign',
      dexSaveModifier: 'dexterity_saving_throw_mod_with_sign',
      conSaveModifier: 'constitution_saving_throw_mod_with_sign',
      intSaveModifier: 'intelligence_saving_throw_mod_with_sign',
      wisSaveModifier: 'wisdom_saving_throw_mod_with_sign',
      chaSaveModifier: 'charisma_saving_throw_mod_with_sign',
      perceptionModifier: 'skill/name/perception/total_with_sign',
      passivePerception: 'skill/name/perception/passive',
    },
    custom: {},
  };

  const SHEET_CHOICES = ['Auto-detect', '2014', '2024', 'community', 'shaped', 'custom'];
  const SHEET_LABELS = {
    2014: 'D&D 2014',
    2024: 'D&D 2024',
    roll20: 'D&D 2014',
    ogl: 'D&D 2014',
    community: 'Community',
    shaped: 'Shaped',
    custom: 'Custom',
  };
  const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  const CHECKS = ['attack', 'save', 'damage'];
  const WHEN = ['always', 'hit', 'miss', 'saveFailed', 'savePassed'];
  // Words in dice expressions that are not damage types.
  const DICE_WORDS = new Set(['floor', 'ceil', 'round', 'abs']);

  /**
   * Splits a damage text into dice and damage types: "2d6 acid + 1d6
   * necrotic", "2d6 acid, 1d6 necrotic" or a plain 3.x expression "2d6+3".
   * A "+" starts a new part only after a damage type.
   *
   * @param {*} text Damage text.
   * @returns {{ok: boolean, parts: {dice: string, type: string|null}[], error?: string}} Parts.
   */
  function parseDamage(text) {
    const raw = String(text ?? '').trim();
    if (!raw) {
      return { ok: true, parts: [] };
    }
    const parts = [];
    for (const piece of raw.split(/,|(?<=\p{L})\s*\+\s*/iu)) {
      const p = piece.trim();
      if (!p) {
        continue;
      }
      // The last word, after a space, is the damage type ("2d6 acid"), in any alphabet.
      const words = p.split(/\s+/);
      const last = words.at(-1);
      let dice = p;
      let type = null;
      if (
        words.length > 1 &&
        /^\p{L}[\p{L}-]*$/u.test(last) &&
        !DICE_WORDS.has(last.toLowerCase())
      ) {
        dice = p.slice(0, p.length - last.length).trim();
        type = last.toLowerCase();
      }
      const check =
        typeof ItsATrap?.checkDice === 'function'
          ? ItsATrap.checkDice(dice)
          : { ok: /^[\dd+\-*/() ]+$/i.test(dice) };
      if (!check.ok) {
        return {
          ok: false,
          parts: [],
          error: t('problems.badDice', getLang(), { value: dice }),
        };
      }
      parts.push({ dice, type });
    }
    return { ok: true, parts };
  }

  /**
   * Rolls a dice expression without showing it in chat.
   *
   * @param {string} expr Expression.
   * @returns {Promise<object>} Roll results ({total, rolls}).
   */
  function roll(expr) {
    if (typeof CharSheetUtils !== 'undefined' && CharSheetUtils.rollAsync) {
      return CharSheetUtils.rollAsync(expr);
    }
    return new Promise((resolve, reject) => {
      sendChat(CHAT_NAME, `/w gm [[${expr}]]`, (msgs) => {
        try {
          resolve(msgs[0].inlinerolls[0].results);
        } catch (err) {
          reject(new Error(themeText('dnd5e.errors.roll', { expr })));
        }
      });
    });
  }

  /**
   * Describes a step in words.
   *
   * @param {object} step Step.
   * @param {number} i Index.
   * @returns {string} Text.
   */
  function stepText(step, i) {
    const when =
      step.when && step.when !== 'always' ? ` (${themeLabel('dnd5e.whenText', step.when)})` : '';
    const dmg = step.damage ? `: ${step.damage}` : '';
    let other = '';
    if (step.otherwise === 'half') {
      other = `, ${themeText(step.check === 'save' ? 'dnd5e.halfOnSave' : 'dnd5e.halfOnMiss')}`;
    }
    let what = themeText('dnd5e.stepDamage');
    if (step.check === 'attack') {
      what = themeText('dnd5e.stepAttack', {
        bonus: `${step.bonus >= 0 ? '+' : ''}${step.bonus}`,
      });
    } else if (step.check === 'save') {
      const hidden = step.hide ? ` ${themeText('dnd5e.hidden')}` : '';
      what = `${themeText('common.saveDc', { save: saveName(step.ability), dc: step.dc })}${hidden}`;
    }
    return `${i + 1}. ${what}${dmg}${other}${when}`;
  }

  on('ready', () => {
    /**
     * The D&D 5E trap theme.
     */
    class TrapTheme5EGeneric extends D20TrapTheme {
      /** @inheritdoc */
      get name() {
        return THEME_NAME;
      }

      /** Damage can carry types ("2d4 piercing"), which this theme checks itself. */
      get checksDamage() {
        return true;
      }

      /**
       * Reads an attribute (by this theme's key) for a character.
       *
       * @param {object} character Character.
       * @param {string} key Key in SHEET_ATTRS.
       * @returns {Promise<number|null>} Value.
       */
      readAttr(character, key) {
        const sheet = this.getSheet();
        const attrs = SHEET_ATTRS[sheet] || {};
        const name = attrs[key];
        if (!name) {
          return Promise.resolve(null);
        }
        // The 2024 sheet's values are only reachable through getSheetItem.
        if (sheet === '2024' && typeof getSheetItem === 'function') {
          return Promise.resolve(getSheetItem(character.id, name)).then(toNumber);
        }
        if (typeof CharSheetUtils !== 'undefined' && CharSheetUtils.getSheetAttr) {
          return CharSheetUtils.getSheetAttr(character, name).then(toNumber);
        }
        return Promise.resolve(toNumber(getAttrByName(character.id, name)));
      }

      /** @inheritdoc */
      getAC(character) {
        return this.readAttr(character, 'ac').then((ac) => {
          if (ac === null) {
            throw new Error(themeText('dnd5e.errors.ac', { name: character.get('name') }));
          }
          return ac;
        });
      }

      /** @inheritdoc */
      async getPassivePerception(character) {
        const passive = await this.readAttr(character, 'passivePerception');
        if (passive !== null) {
          return passive;
        }
        const mod = await this.readAttr(character, 'perceptionModifier');
        if (mod === null) {
          throw new Error(themeText('dnd5e.errors.passive', { name: character.get('name') }));
        }
        return mod + 10;
      }

      /** @inheritdoc */
      getSaveBonus(character, saveName) {
        return this.readAttr(character, `${saveName}SaveModifier`).then((bonus) => {
          if (bonus === null) {
            throw new Error(
              themeText('dnd5e.errors.save', {
                save: themeLabel('saves', saveName),
                name: character.get('name'),
              })
            );
          }
          return bonus;
        });
      }

      /**
       * Returns the sheet in use: the one chosen, or the one detected.
       *
       * @returns {string|undefined} Sheet key.
       */
      getSheet() {
        const chosen = getState().sheet;
        if (chosen) {
          if (chosen === 'custom') {
            getState().customAttrs = getState().customAttrs || {};
            SHEET_ATTRS.custom = getState().customAttrs;
          }
          return chosen;
        }
        if (!this._cachedSheet) {
          if (
            findObjs({ _type: 'attribute', name: 'store' }).length ||
            findObjs({ _type: 'attribute', name: 'appState' }).length
          ) {
            this._cachedSheet = '2024';
          } else if (findObjs({ _type: 'attribute', name: 'appliedUpdates' }).length) {
            this._cachedSheet = '2014';
          } else if (
            ABILITIES.some(
              (a) =>
                findObjs({
                  _type: 'attribute',
                  name: `${{ str: 'strength', dex: 'dexterity', con: 'constitution', int: 'intelligence', wis: 'wisdom', cha: 'charisma' }[a]}_save_prof`,
                }).length
            )
          ) {
            this._cachedSheet = 'community';
          } else if (
            findObjs({ _type: 'attribute', name: 'character_sheet' }).some((attr) =>
              String(attr.get('current')).startsWith('Shaped')
            )
          ) {
            this._cachedSheet = 'shaped';
          } else {
            return undefined;
          }
          log(`D&D 5E trap theme - auto-detected character sheet: ${this._cachedSheet}`);
        }
        return this._cachedSheet;
      }

      /**
       * Rolls damage parts, halving each when asked.
       *
       * @param {{dice: string, type: string|null}[]} parts Parts.
       * @param {boolean} half Halve the damage.
       * @returns {Promise<object[]>} [{dice, type, total, roll}].
       */
      rollDamage(parts, half) {
        return Promise.all(
          parts.map((p) =>
            roll(p.dice).then((r) => ({
              dice: p.dice,
              type: p.type,
              total: half ? Math.floor(r.total / 2) : r.total,
              roll: r,
            }))
          )
        );
      }

      /**
       * Rolls a step's attack or save.
       *
       * @param {object} character Target's character.
       * @param {object} step Step.
       * @returns {Promise<object>} The roll, outcome and whether damage is full.
       */
      async rollStepCheck(character, step) {
        if (step.check === 'attack') {
          const [ac, atk] = await Promise.all([
            Promise.resolve(this.getAC(character)),
            roll(`1d20 + ${Number(step.bonus) || 0}`),
          ]);
          const d20 = atk.rolls?.[0]?.results?.[0]?.v;
          const outcome = d20 === 20 || (d20 !== 1 && atk.total >= ac) ? 'hit' : 'miss';
          return { ac, roll: atk, outcome, full: outcome === 'hit' };
        }
        if (step.check === 'save') {
          const bonus = await this.getSaveBonus(character, step.ability);
          const save = await roll(`1d20 + ${bonus}`);
          const outcome = save.total < Number(step.dc) ? 'saveFailed' : 'savePassed';
          return { bonus, roll: save, outcome, full: outcome === 'saveFailed' };
        }
        return { outcome: 'affected', full: true };
      }

      /**
       * Runs a trap's steps for one target.
       *
       * @param {object} character Target's character.
       * @param {object[]} steps Steps.
       * @returns {Promise<object[]>} What happened in each step.
       */
      async runSteps(character, steps) {
        const done = [];
        let last = null;
        for (const step of steps) {
          if (step.when && step.when !== 'always' && last !== step.when) {
            done.push({ step, skipped: true });
            continue;
          }
          const parsed = parseDamage(step.damage);
          if (!parsed.ok) {
            throw new Error(parsed.error);
          }
          const check = await this.rollStepCheck(character, step);
          const r = { step, parts: parsed.parts, ...check };
          if (parsed.parts.length && (r.full || step.otherwise === 'half')) {
            r.damage = await this.rollDamage(parsed.parts, !r.full);
          } else {
            r.damage = [];
          }
          last = r.outcome;
          done.push(r);
        }
        return done;
      }

      /**
       * Builds the message for a target's steps.
       *
       * @param {object} effect Trap effect.
       * @param {object} character Character.
       * @param {object[]} done Step results.
       * @returns {{html: string, hidden: string[]}} Message HTML and rows for the GM only.
       */
      htmlSteps(effect, character, done) {
        const json = effect.json;
        const content = new HtmlBuilder('div');
        const hidden = [];
        content.append('.paddedRow trapMessage', json.message || '');
        const target = content.append('.paddedRow');
        target.append('span.bold', themeText('common.target'));
        target.append('span', character.get('name'));
        for (const r of done) {
          if (r.skipped) {
            continue;
          }
          const hide = r.step.check === 'save' && r.step.hide;
          const row = new HtmlBuilder(hide ? '.paddedRow gmRow' : '.paddedRow');
          appendStepCheck(row, r);
          if (r.damage.length) {
            appendStepDamage(row, r);
          }
          if (hide) {
            hidden.push(row.toString(TrapTheme.css));
          } else {
            content.append(row);
          }
        }
        return {
          html: TrapTheme.htmlTable(content, '#a22', json).toString(TrapTheme.css),
          hidden,
        };
      }

      /** @inheritdoc */
      activateEffect(effect) {
        const json = effect.json;
        const usesSteps = Array.isArray(json.steps) && json.steps.length;
        const typed = !usesSteps && parseDamage(json.damage).parts.some((p) => p.type);
        // 3.x traps without typed damage keep 3.x's behaviour and message.
        if (!usesSteps && !typed) {
          return super.activateEffect(effect);
        }
        const character = effect.victim
          ? getObj('character', effect.victim.get('represents'))
          : null;
        if (!character) {
          // No sheet to roll against: show the message and report "affected".
          effect.announce(
            TrapTheme.htmlTable(
              new HtmlBuilder('div').append('.paddedRow trapMessage', json.message || ''),
              '#a22',
              json
            ).toString(TrapTheme.css)
          );
          effect.reportOutcome?.({ outcome: 'affected' });
          return Promise.resolve();
        }
        return this.runSteps(character, stepsOf(json))
          .then((done) => {
            effect.reportOutcome?.(stepsOutcome(done));
            const { html, hidden } = this.htmlSteps(effect, character, done);
            effect.announce(html);
            hidden.forEach((row) => ItsATrap.Chat.whisperGM(row));
          })
          .catch((err) => {
            effect.reportOutcome?.({
              outcome: 'error',
              error: err?.message || String(err),
            });
            ItsATrap.Chat.error(err);
          });
      }

      /** @inheritdoc */
      getThemeProperties(trapToken) {
        const json = new TrapEffect(trapToken).json;
        let result = super.getThemeProperties(trapToken);
        const steps = Array.isArray(json.steps) ? json.steps : [];
        if (steps.length) {
          // Steps replace the single attack, save and damage.
          result = result.filter((p) => p.id === 'spotDC');
        }
        const sheetLabel = (sheet) =>
          sheet === 'custom' ? themeText('dnd5e.customSheet') : SHEET_LABELS[sheet] || sheet;
        result.unshift({
          id: 'sheet',
          name: themeText('props.sheet'),
          desc: themeText('dnd5e.sheetDesc'),
          value: (() => {
            const chosen = getState().sheet;
            if (chosen) {
              return sheetLabel(chosen);
            }
            const sheet = this.getSheet();
            return sheet
              ? `${sheetLabel(sheet)}<br/>${themeText('common.autoDetected')}`
              : themeText('dnd5e.notDetected');
          })(),
          options: SHEET_CHOICES.map((value) => {
            if (value === 'Auto-detect') {
              return { label: themeText('common.autoDetect'), value };
            }
            return value === 'custom' ? { label: themeText('common.custom'), value } : value;
          }),
        });
        if (this.getSheet() === 'custom') {
          const keys = Object.keys(SHEET_ATTRS.custom).sort();
          result.splice(1, 0, {
            id: 'customAttrs',
            name: themeText('props.customAttrs'),
            desc: keys.length
              ? keys.map((k) => `${k}: ${SHEET_ATTRS.custom[k]}`).join('<br/>')
              : themeText('dnd5e.customNotSet'),
            value: keys.length ? themeText('dnd5e.customHover') : themeText('dnd5e.notSet'),
            properties: Object.keys(OGL_ATTRS).map((id) => {
              const name = themeText(`dnd5e.attrs.${id}`);
              return { id, name, desc: themeText('dnd5e.attrDesc', { name }) };
            }),
          });
        }
        result.push({
          id: 'addStep',
          name: themeText('dnd5e.addStep'),
          desc: themeText('dnd5e.addStepDesc'),
          value: steps.length ? steps.map(stepText).join('<br/>') : themeText('dnd5e.noSteps'),
          properties: [
            {
              id: 'check',
              name: themeText('dnd5e.step'),
              desc: themeText('dnd5e.stepDesc'),
              options: themeOptions('dnd5e.checks', CHECKS),
            },
            {
              id: 'when',
              name: themeText('dnd5e.runs'),
              desc: themeText('dnd5e.runsDesc'),
              options: themeOptions('dnd5e.when', WHEN),
            },
            { id: 'number', name: themeText('dnd5e.number'), desc: '' },
            {
              id: 'ability',
              name: themeText('dnd5e.ability'),
              desc: themeText('dnd5e.abilityDesc'),
              options: themeOptions('saves', ABILITIES),
            },
            {
              id: 'damage',
              name: themeText('props.damage'),
              desc: themeText('dnd5e.damageDesc'),
            },
            {
              id: 'otherwise',
              name: themeText('dnd5e.otherwise'),
              desc: '',
              options: [...themeOptions('common', ['none']), ...themeOptions('dnd5e', ['half'])],
            },
            {
              id: 'hide',
              name: themeText('dnd5e.hide'),
              desc: themeText('dnd5e.hideDesc'),
              options: yesNoOptions(['no', 'yes']),
            },
          ],
        });
        if (steps.length) {
          result.push({
            id: 'removeStep',
            name: themeText('dnd5e.removeStep'),
            desc: themeText('dnd5e.removeStepDesc'),
            value: themeText('dnd5e.stepCount', { n: steps.length }),
            properties: [{ id: 'n', name: themeText('dnd5e.stepNumber'), desc: '' }],
          });
        }
        return result;
      }

      /** @inheritdoc */
      modifyTrapProperty(trapToken, argv) {
        const [prop, ...params] = argv;
        if (prop === 'sheet') {
          getState().sheet = params[0] === 'Auto-detect' ? undefined : params[0];
          this._cachedSheet = undefined;
          return;
        }
        if (prop === 'customAttrs') {
          const keys = Object.keys(OGL_ATTRS);
          SHEET_ATTRS.custom = getState().customAttrs = Object.fromEntries(
            keys.map((k, i) => [k, params[i]])
          );
          return;
        }
        if (prop === 'addStep' || prop === 'removeStep') {
          this.editSteps(trapToken, prop, params);
          return;
        }
        if (prop === 'damage') {
          const parsed = parseDamage(params[0]);
          if (!parsed.ok) {
            throw new Error(parsed.error);
          }
        }
        super.modifyTrapProperty(trapToken, argv);
      }

      /**
       * Adds or removes a step.
       *
       * @param {object} trapToken Trap.
       * @param {string} prop addStep or removeStep.
       * @param {string[]} params TrapMaker's answers.
       */
      editSteps(trapToken, prop, params) {
        const json = new TrapEffect(trapToken).json;
        const steps = stepsOf(json).map((s) => ({ ...s }));
        if (prop === 'removeStep') {
          const n = Number.parseInt(params[0], 10);
          if (!(n >= 1 && n <= steps.length)) {
            throw new Error(themeText('dnd5e.errors.noStep', { n: params[0] }));
          }
          steps.splice(n - 1, 1);
        } else {
          steps.push(this.makeStep(params, steps.length));
        }
        json.steps = steps.length ? steps : undefined;
        // Steps replace 3.x's single attack, save and damage.
        for (const key of ['attack', 'save', 'saveDC', 'hideSave', 'damage', 'missHalf']) {
          delete json[key];
        }
        trapToken.set('gmnotes', JSON.stringify(json));
      }

      /**
       * Makes a step from TrapMaker's answers, checking each one.
       *
       * @param {string[]} params [check, when, number, ability, damage, otherwise, hide].
       * @param {number} index Steps before this one.
       * @returns {object} Step.
       */
      makeStep(params, index) {
        const [check, when, number, ability, damage, otherwise, hide] = params.map((p) =>
          String(p ?? '').trim()
        );
        if (!CHECKS.includes(check)) {
          throw new Error(themeText('dnd5e.errors.notStep', { value: check }));
        }
        if (!WHEN.includes(when)) {
          throw new Error(themeText('dnd5e.errors.notChoice', { value: when }));
        }
        if (index === 0 && when !== 'always') {
          throw new Error(themeText('dnd5e.errors.firstAlways'));
        }
        const parsed = parseDamage(damage);
        if (!parsed.ok) {
          throw new Error(parsed.error);
        }
        const step = {
          check,
          when,
          damage,
          otherwise: otherwise === 'half' ? 'half' : 'none',
        };
        if (check === 'attack') {
          const bonus = Number.parseInt(number, 10);
          if (!Number.isFinite(bonus)) {
            throw new TypeError(themeText('dnd5e.errors.notBonus', { value: number }));
          }
          step.bonus = bonus;
        } else if (check === 'save') {
          const dc = Number.parseInt(number, 10);
          if (!Number.isFinite(dc) || dc <= 0) {
            throw new Error(themeText('dnd5e.errors.notDc', { value: number }));
          }
          if (!ABILITIES.includes(ability)) {
            throw new Error(themeText('dnd5e.errors.notAbility', { value: ability }));
          }
          step.dc = dc;
          step.ability = ability;
          step.hide = hide === 'yes';
        } else if (!parsed.parts.length) {
          throw new Error(themeText('dnd5e.errors.needsDamage'));
        }
        return step;
      }
    }

    const theme = new TrapTheme5EGeneric();
    ItsATrap.registerTheme(theme);
    theme.getSheet();

    getState().version = VERSION;
  });

  // For tests.
  globalThis.TrapTheme5EGenericTools = { parseDamage, stepsOf };
}
