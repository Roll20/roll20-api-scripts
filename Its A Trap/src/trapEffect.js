// TrapEffect: one trap's settings, seen for one target. Trap themes receive
// one per affected token and call announce() with their result, so every
// getter and method 3.x offered is kept.
//
// In 3.x announce() also played the sound, effects, TokenMod and API commands
// and chained traps, once per target, so a trap that caught three creatures
// played its sound three times and swapped a bridge three times. Those now run
// once per activation in activation.js; announce() sends the message and the
// per-target actions.

import { announceFor, reportOutcomeFor, runStandaloneAnnounce } from './activation.js';
import { readConfig, writeConfig } from './config.js';
import { diagnose } from './diagnostics.js';
import {
  commandVars,
  playAreaOfEffect,
  playFx,
  playKaboom,
  playSound,
  runCommands,
  runTokenMod,
} from './effects.js';
import { t } from './i18n.js';
import { getLang } from './state.js';
import { cloneJson } from './utils.js';

export class TrapEffect {
  /**
   * @param {object} trap The trap's token.
   * @param {object} [victim] The token of the character the trap affects.
   * @param {object} [activation] The activation this effect belongs to.
   */
  constructor(trap, victim, activation) {
    const result = readConfig(trap);
    let effect = result.config;
    if (!result.ok && !result.fallback) {
      // 3.x showed this message when the notes could not be read.
      effect = { ...effect, message: 'ERROR: invalid TrapEffect JSON.' };
    }
    this._effect = effect;
    this._trap = trap;
    this._victim = victim || undefined;
    this._activation = activation || null;
    this._configError = result.ok ? null : result.error || { key: 'config.badJson' };
  }

  /** @type {string[]} API commands run when the trap activates. */
  get api() {
    const api = this._effect.api;
    if (!api) {
      return [];
    }
    return Array.isArray(api) ? api : [api];
  }

  /** @type {object|undefined} Areas of Effect graphic settings. */
  get areaOfEffect() {
    return this._effect.areaOfEffect;
  }

  /** @type {number|undefined} Seconds between trigger and activation. */
  get delay() {
    const n = Number(this._effect.delay);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  }

  /** @type {boolean} Delete the trap token after it activates. */
  get destroyable() {
    return !!this._effect.destroyable;
  }

  /** @type {string|undefined} Message shown when the trap is spotted. */
  get detectMessage() {
    return this._effect.detectMessage;
  }

  /** @type {(string|string[])} 'self', 'burst' or activation shape IDs. */
  get effectShape() {
    if (this._trap.get('aura1_radius')) {
      return 'burst';
    }
    if (['circle', 'rectangle', 'square'].includes(this._effect.effectShape)) {
      return 'self';
    }
    return this._effect.effectShape || 'self';
  }

  /** @type {object|undefined} Special effect settings. */
  get fx() {
    return this._effect.fx;
  }

  /** @type {boolean} Show results to the GM only. */
  get gmOnly() {
    return !!this._effect.gmOnly;
  }

  /** @type {string[]} Tokens the trap ignores. */
  get ignores() {
    return Array.isArray(this._effect.ignores) ? this._effect.ignores : [];
  }

  /** @type {object} A copy of the trap's settings. */
  get json() {
    return cloneJson(this._effect) || {};
  }

  /** @type {object|undefined} KABOOM settings. */
  get kaboom() {
    return this._effect.kaboom;
  }

  /** @type {string} The message shown when the trap activates. */
  get message() {
    return this._effect.message || this._createDefaultTrapMessage();
  }

  /** @type {string} The trap's name. */
  get name() {
    return this._trap.get('name');
  }

  /** @type {string|undefined} Secret notes for the GM. */
  get notes() {
    return this._effect.notes;
  }

  /** @type {string|undefined} Layer the trap is revealed to. */
  get revealLayer() {
    return this._effect.revealLayer;
  }

  /** @type {boolean} Reveal the trap when it is spotted. */
  get revealWhenSpotted() {
    return !!this._effect.revealWhenSpotted;
  }

  /** @type {number|undefined} How far away characters may spot the trap. */
  get searchDist() {
    return this._effect.searchDist;
  }

  /** @type {string|undefined} Jukebox track played when the trap activates. */
  get sound() {
    return this._effect.sound;
  }

  /** @type {string} 'center', 'edge' or 'none'. */
  get stopAt() {
    return this._effect.stopAt || 'center';
  }

  /** @type {string|undefined} TokenMod arguments. */
  get tokenMod() {
    return this._effect.tokenMod;
  }

  /** @type {object} The trap's token. */
  get trap() {
    return this._trap;
  }

  /** @type {string} The trap's token ID. */
  get trapId() {
    return this._trap.get('_id');
  }

  /** @type {(string[]|string|undefined)} Trigger line IDs, or 'none'. */
  get triggerPaths() {
    return this._effect.triggerPaths;
  }

  /** @type {(string[]|string|undefined)} Traps set off by this one. */
  get triggers() {
    return this._effect.triggers;
  }

  /** @type {string|undefined} 'trap', 'hazard' and so on. */
  get type() {
    return this._effect.type;
  }

  /** @type {object|undefined} The affected token. */
  get victim() {
    return this._victim;
  }

  /** @type {string|undefined} The affected token's ID. */
  get victimId() {
    return this._victim && this._victim.get('_id');
  }

  /** @type {string|undefined} The affected token's character name. */
  get victimCharName() {
    if (this._victim) {
      const character = getObj('character', this._victim.get('represents'));
      if (character) {
        return character.get('name');
      }
    }
    return undefined;
  }

  /** @type {object|null} The activation (4.0). */
  get activation() {
    return this._activation;
  }

  /** @type {string|undefined} The activation's ID (4.0). */
  get activationId() {
    return this._activation?.id;
  }

  /** @type {object|undefined} The token that set the trap off (4.0). */
  get triggerToken() {
    const id = this._activation?.triggerTokenId;
    return id ? getObj('graphic', id) : undefined;
  }

  /**
   * Activates the traps this trap is chained to. Chained traps now go off once
   * per activation, so this does nothing inside an activation.
   *
   * @returns {void}
   */
  activateTriggers() {
    if (!this._activation) {
      runStandaloneAnnounce(this, null, { triggersOnly: true });
    }
  }

  /**
   * Announces the activated trap: the theme's result to everyone (or the GM
   * only) and the GM's secret notes, then this target's actions.
   *
   * @param {string} [message] Result HTML; the trap's message when omitted.
   * @returns {void}
   */
  announce(message) {
    const html = message || this.message;
    if (this._activation) {
      announceFor(this, html);
    } else {
      runStandaloneAnnounce(this, html);
    }
  }

  /**
   * Reports this target's resolved result (4.0). Themes that do not call it
   * are reported as "unavailable".
   *
   * @param {object} result {outcome, damage: [{amount, type}], ...}.
   * @returns {void}
   */
  reportOutcome(result) {
    if (this._activation && this._victim) {
      reportOutcomeFor(this, result);
    }
  }

  /**
   * Creates a default message for the trap.
   *
   * @returns {string} Message.
   */
  _createDefaultTrapMessage() {
    const lang = getLang();
    if (this.victim) {
      const victim = this.victim.get('name');
      return this.name
        ? t('activation.defaultMessage.victimNamed', lang, { victim, trap: this.name })
        : t('activation.defaultMessage.victim', lang, { victim });
    }
    return this.name
      ? t('activation.defaultMessage.named', lang, { trap: this.name })
      : t('activation.defaultMessage.plain', lang);
  }

  /** Runs the trap's API commands for this target. */
  playApi() {
    runCommands(this.api, commandVars(this._activation, this._trap, this._victim || null));
  }

  /** Draws the trap's Areas of Effect graphic. */
  playAreaOfEffect() {
    playAreaOfEffect(this._trap, this.areaOfEffect, this._victim || null);
  }

  /** Plays the trap's special effect. */
  playFX() {
    playFx(this._trap, this.fx, this._victim || null);
  }

  /** Sets off the trap's KABOOM effect. */
  playKaboom() {
    playKaboom(this._trap, this.kaboom);
  }

  /** Plays the trap's sound. */
  playSound() {
    playSound(this.sound);
  }

  /** Runs the trap's TokenMod arguments on this target. */
  playTokenMod() {
    if (this._victim) {
      runTokenMod(this.tokenMod, [this._victim.id]);
    }
  }

  /**
   * Saves this effect's settings to the trap's GM notes.
   *
   * @returns {void}
   */
  save() {
    const result = writeConfig(this._trap, this.json);
    if (!result.ok) {
      diagnose('config.notSaved', {
        trap: this.name || this.trapId,
        fields: result.fields.join(', '),
      });
    }
  }
}
