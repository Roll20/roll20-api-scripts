/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: CreatureGen
 * Script: CreatureGen.js
 * Version: 2.1.0
 * Built: 2026-12-12T13:18:32.142Z
 * ------------------------------------------------
 * Copyright (C) 2015 Ken L. (CreatureGen 1.0 to 1.32), with contributions by
 * Andy W., Shu Zong C., Carlos R. L. Rodrigues and Dan Power.
 * Copyright (C) 2026 MidNiteShadow7 (version 2).
 *
 * This script is free software: you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation, either version 3 of the License, or (at your option)
 * any later version. It is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the LICENSE file
 * or <https://www.gnu.org/licenses/gpl-3.0.html> for details.
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
const CreatureGenMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'CreatureGen';
  const SCRIPT_VERSION = '2.1.0';
  const SCRIPT_LAST_UPDATED = '2026-12-12T13:18:32.142Z';

  const DEFAULT_LOCALE$1 = 'en-US';

  const STATE_KEY = 'CreatureGen';
  const SCHEMA_VERSION = 1;
  // 1.32 kept its choices in these state keys. They name card designs that no
  // longer exist, so they are read once and dropped.
  const LEGACY_STATE_KEYS = ['cgen_design', 'cgen_attack'];

  // One command word, matched without regard to case. 1.32 wrote it
  // "!CreatureGen", so existing macros keep working.
  const COMMAND = '!creaturegen';

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  // Every command, with the key of its description under help.*. Shared by the
  // help card and the Help handout.
  const COMMAND_LIST = [
    ['', 'import'],
    ['--name <name>', 'name'],
    ['--player <player>', 'player'],
    ['--from-handout <handout>', 'fromHandout'],
    ['--update', 'update'],
    ['menu', 'menu'],
    ['config [setting value]', 'config'],
    ['template <sheet> [name]', 'template'],
    ['check', 'check'],
    ['deck', 'deck'],
    ['help', 'help'],
    ['act <character ID> <action>', 'act'],
  ];

  const HANDOUT_HELP_NAME = 'CreatureGen - Help';
  // The deck's name is not translated, so it always matches the handout's name.
  const DECK_TITLE = 'Command Deck';
  const HANDOUT_DECK_NAME = `CreatureGen - ${DECK_TITLE}`;
  // The sheet template check's report.
  const HANDOUT_CHECK_NAME = 'CreatureGen - Check';
  // A custom sheet template is a handout with this name before the template's name.
  const PROFILE_HANDOUT_PREFIX = 'CreatureGen Template: ';
  // Journal icon (the handouts' avatar): the 100 px purple Mod icon in
  // MidNiteShadow7's Roll20 library (Mod Artwork / Mod Journal Icons).
  const HANDOUT_ICON_PATH = '/images/509616481/b7NQKlN5ZHbW3Yy34Y-fjw/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const AUTHOR_LINKS = {
    original: {
      name: 'Ken L.',
      github: 'https://github.com/RPGKenL',
      thread: 'https://app.roll20.net/forum/post/1669505/',
    },
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };
  const ATTR_DATA = 'CGen_data';
  // Marks a character CreatureGen made (1.32 set it to "true").
  const ATTR_MARK = 'CGen_CGEN';

  // Rule links.
  const LINK_SITES = Object.freeze({
    aon: {
      spell: 'https://aonprd.com/SpellDisplay.aspx?ItemName=',
      feat: 'https://aonprd.com/FeatDisplay.aspx?ItemName=',
      skill: 'https://aonprd.com/Skills.aspx?ItemName=',
      search: 'https://aonprd.com/Search.aspx?Query=',
    },
    d20pfsrd: {
      spell: 'https://www.d20pfsrd.com/?s=',
      feat: 'https://www.d20pfsrd.com/?s=',
      skill: 'https://www.d20pfsrd.com/?s=',
      search: 'https://www.d20pfsrd.com/?s=',
    },
  });

  // Roll20's grid cell at snapping increment 1.
  const CELL_PX = 70;

  // Squares a creature of each size takes up when the statblock gives no Space.
  const SIZE_SQUARES = Object.freeze({
    Fine: 0.5,
    Diminutive: 0.5,
    Tiny: 0.5,
    Small: 1,
    Medium: 1,
    Large: 2,
    Huge: 3,
    Gargantuan: 4,
    Colossal: 6,
  });

  // Imports of several tokens run one at a time with this gap, so one large
  // batch cannot hold up the sandbox.
  const QUEUE_GAP_MS = 50;
  // A journal dragged onto the map gets its represents and bars a moment after
  // the add:graphic event, so the token is looked at after this delay.
  const ADD_GRAPHIC_DELAY_MS = 100;

  const SETTING_CHOICES = Object.freeze({
    hpBar: ['1', '2', '3', 'none'],
    acBar: ['1', '2', '3', 'none'],
    hitPoints: ['average', 'roll'],
    shareJournals: ['match', 'name', 'never'],
    rollsTo: ['gm', 'public'],
    cardStyle: ['full', 'compact'],
    links: ['aon', 'd20pfsrd', 'off'],
  });

  // Default settings for new installs.
  const DEFAULT_SETTINGS = Object.freeze({
    language: DEFAULT_LOCALE$1,
    hpBar: '1',
    acBar: '3',
    hitPoints: 'average',
    playersSeeHp: false,
    showName: true,
    resize: true,
    vision: true,
    defaultToken: true,
    shareJournals: 'match',
    rollsTo: 'gm',
    cardStyle: 'full',
    critConfirm: true,
    links: 'aon',
    profile: 'none',
    showReadyMessage: false,
  });

  // Settings shown as on/off switches.
  const BOOLEAN_SETTINGS = [
    'playersSeeHp',
    'showName',
    'resize',
    'vision',
    'defaultToken',
    'critConfirm',
    'showReadyMessage',
  ];

  // Colour palette for chat cards and handouts: the slate layout shared by
  // MidNiteShadow7's Mods, with CreatureGen's own purple accent and buttons.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#b388ff';
  const COLOR_BUTTON_BG = '#6a0dad';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';
  const COLOR_SUCCESS = '#5fd38d';
  const COLOR_FAILURE = '#ff7b7b';
  // Roll results: a plain roll, a critical threat and a confirmed critical.
  const COLOR_ROLL_BG = '#3b2f6b';
  const COLOR_THREAT = '#f2c94c';
  const COLOR_CRIT = '#eb5757';
  const COLOR_FUMBLE = '#828282';

  // Dice the Mod rolls itself (hit points), and dice expressions for Roll20.

  /**
   * Splits a dice expression such as "8d10+40" or "2d6+1d4-1" into terms.
   *
   * @param {string} expr Expression.
   * @returns {{sign: number, count: number, sides: number}[]|null} Terms (sides 0 for a plain number), or null when it is not dice.
   */
  function diceTerms(expr) {
    const text = String(expr || '').replaceAll(/\s+/g, '');
    if (!/^[+-]?\d+(?:d\d+)?(?:[+-]\d+(?:d\d+)?)*$/i.test(text)) {
      return null;
    }
    const terms = [];
    for (const m of text.matchAll(/([+-]?)(\d+)(?:d(\d+))?/gi)) {
      terms.push({
        sign: m[1] === '-' ? -1 : 1,
        count: Number(m[2]),
        sides: m[3] ? Number(m[3]) : 0,
      });
    }
    return terms;
  }

  /**
   * Rolls a dice expression with Roll20's randomInteger.
   *
   * @param {string} expr Expression such as "8d10+40".
   * @returns {number|null} Total, or null when it is not dice.
   */
  function rollDice(expr) {
    const terms = diceTerms(expr);
    if (!terms) {
      return null;
    }
    let total = 0;
    for (const { sign, count, sides } of terms) {
      if (!sides) {
        total += sign * count;
        continue;
      }
      for (let i = 0; i < count; i += 1) {
        total += sign * randomInteger(sides);
      }
    }
    return total;
  }

  /**
   * Rolls hit points from the statblock's dice, never below 1.
   *
   * @param {object} creature Parsed creature.
   * @returns {number|null} Hit points, or null when the dice cannot be read.
   */
  function rollHitPoints(creature) {
    const total = rollDice(creature.hp.dice);
    return total === null ? null : Math.max(1, total);
  }

  /**
   * Says whether text is a dice expression Roll20 can roll inline.
   *
   * @param {string} expr Expression.
   * @returns {boolean} True when it is.
   */
  function isDice(expr) {
    return diceTerms(expr) !== null;
  }

  /**
   * Returns true when a value is a plain non-null, non-array object.
   *
   * @param {*} value Value to test.
   * @returns {boolean} True when the value is a record.
   */
  function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * Converts a value to trimmed text, treating null and undefined as empty.
   *
   * @param {*} value Value to convert.
   * @returns {string} Trimmed string.
   */
  function toText(value) {
    return value === null || value === undefined ? '' : String(value).trim();
  }

  /**
   * Escapes HTML special characters.
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeHtml(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  /**
   * Says whether a name is one every JavaScript object has, such as
   * "constructor", which is never a name of the Mod's own.
   *
   * @param {string} name Name.
   * @returns {boolean} True when it is.
   */
  function isBuiltInName(name) {
    return name in Object.prototype;
  }

  /**
   * Parses a yes/no style value.
   *
   * @param {*} raw Raw input.
   * @returns {boolean|null} Parsed boolean, or null when not recognised.
   */
  function parseBoolean(raw) {
    if (typeof raw === 'boolean') {
      return raw;
    }
    const text = toText(raw).toLowerCase();
    if (['on', 'true', 'yes', '1', 'checked'].includes(text)) {
      return true;
    }
    if (['off', 'false', 'no', '0'].includes(text)) {
      return false;
    }
    return null;
  }

  /**
   * Says whether a graphic is a token (not a card or a drawing).
   *
   * @param {*} obj Anything.
   * @returns {boolean} True for a token.
   */
  function isToken(obj) {
    return (
      !!obj &&
      typeof obj.get === 'function' &&
      obj.get('_type') === 'graphic' &&
      obj.get('_subtype') === 'token'
    );
  }

  /**
   * Writes a bonus with its sign: 3 → "+3", -1 → "-1", 0 → "+0".
   *
   * @param {number|null} n Bonus.
   * @returns {string} Signed text, or "" when there is no number.
   */
  function signed(n) {
    if (typeof n !== 'number' || !Number.isFinite(n)) {
      return '';
    }
    return n < 0 ? String(n) : `+${n}`;
  }

  /**
   * Puts text between a prefix and a suffix, or returns "" when there is no
   * text: `wrapIf('fly', ' (', ')')` → " (fly)".
   *
   * @param {string|null|undefined} text Text.
   * @param {string} [before] Prefix.
   * @param {string} [after] Suffix.
   * @returns {string} Wrapped text, or "".
   */
  function wrapIf(text, before = ' ', after = '') {
    return text ? before + text + after : '';
  }

  /**
   * Returns the modifier for an ability score.
   *
   * @param {number|null} score Score, or null for a creature without the ability.
   * @returns {number} Modifier (0 for no score).
   */
  function abilityMod(score) {
    return typeof score === 'number' ? Math.floor((score - 10) / 2) : 0;
  }

  /**
   * Finds a player by display name, without regard to case.
   *
   * @param {string} name Display name.
   * @returns {object|null} Roll20 player.
   */
  function findPlayer(name) {
    const wanted = toText(name).toLowerCase();
    if (!wanted) {
      return null;
    }
    return (
      findObjs({ _type: 'player' }).find(
        (p) => toText(p.get('_displayname') || p.get('displayname')).toLowerCase() === wanted
      ) || null
    );
  }

  /**
   * Says whether a player is a GM. Commands from other Mods count as the GM.
   *
   * @param {string} playerId Roll20 player ID.
   * @returns {boolean} True for a GM or a Mod.
   */
  function isGm(playerId) {
    return playerId === 'API' || (typeof playerIsGM === 'function' && playerIsGM(playerId));
  }

  /**
   * Reads an object's text field that Roll20 only gives through a callback
   * (notes, gmnotes, bio).
   *
   * @param {object} obj Roll20 character or handout.
   * @param {string} field Field name.
   * @returns {Promise<string>} The field's text ("" when empty).
   */
  function readField(obj, field) {
    return new Promise((resolve) => {
      obj.get(field, (text) => resolve(text === 'null' || text == null ? '' : String(text)));
    });
  }

  // Creature fields: plain values read from a parsed creature. The CGen_
  // attributes and sheet profiles are both written from these, so a profile
  // handout can name any field listed here.

  const ABILITIES$2 = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

  /**
   * Joins a list of {name, riders} entries into text.
   *
   * @param {{name: string, riders: string}[]} list Entries.
   * @returns {string} Text, separated by commas.
   */
  function listText(list) {
    return (list || []).map((e) => (e.riders ? `${e.name} ${e.riders}` : e.name)).join(', ');
  }

  /**
   * Reads the darkvision range from a creature's senses.
   *
   * @param {object} creature Parsed creature.
   * @returns {number} Range in feet, 0 when it has none.
   */
  function darkvision(creature) {
    for (const sense of creature.senses || []) {
      const m = /\bdarkvision\s+(\d+)/i.exec(sense.name);
      if (m) {
        return Number(m[1]);
      }
    }
    return 0;
  }

  /**
   * Says whether a creature has low-light vision.
   *
   * @param {object} creature Parsed creature.
   * @returns {boolean} True when it has.
   */
  function lowLight(creature) {
    return (creature.senses || []).some((s) => /\blow-light vision\b/i.test(s.name));
  }

  /**
   * Writes a creature's attack options as statblock text: the attacks of one
   * option joined by commas, options joined by "or".
   *
   * @param {object[][]} options Melee or ranged options.
   * @returns {string} Text, such as "bite +17 (2d6+10), 2 claws +17 (1d8+7)".
   */
  function attackText(options) {
    return (options || [])
      .map((option) => option.map((a) => a.text || a.name).join(', '))
      .join(' or ');
  }

  /**
   * Writes a creature's spell blocks of one kind as statblock text: a heading,
   * then one line per spell level.
   *
   * @param {object} creature Parsed creature.
   * @param {(block: object) => boolean} pick Which blocks to write.
   * @returns {string} Text, lines separated by newlines.
   */
  function spellText(creature, pick) {
    const out = [];
    for (const block of (creature.spellBlocks || []).filter(pick)) {
      const bits = [];
      if (typeof block.cl === 'number') {
        bits.push(`CL ${block.cl}`);
      }
      if (typeof block.concentration === 'number') {
        bits.push(`concentration ${signed(block.concentration)}`);
      }
      out.push(((block.label || '') + wrapIf(bits.join('; '), ' (', ')')).trim());
      for (const level of block.levels || []) {
        out.push(`${level.level}—${listText(level.spells)}`);
      }
      if (block.notes) {
        out.push(block.notes);
      }
    }
    return out.join('\n');
  }

  /**
   * Finds a skill's bonus by name. "Knowledge (arcana)" matches that skill
   * only; "Craft" matches the first Craft skill.
   *
   * @param {object} creature Parsed creature.
   * @param {string} name Skill name.
   * @returns {number|undefined} Bonus, or undefined when the creature lacks it.
   */
  function skillBonus(creature, name) {
    const wanted = name.trim().toLowerCase();
    const skills = creature.skills || [];
    const found =
      skills.find((s) => s.name.toLowerCase() === wanted) ||
      (wanted.includes('(')
        ? undefined
        : skills.find((s) => s.name.toLowerCase().startsWith(`${wanted} (`)));
    return found ? found.bonus : undefined;
  }

  /**
   * The fields, by name. Each gives the value written for a creature; numbers
   * stay numbers.
   */
  const FIELDS = {
    name: (c) => c.name,
    cr: (c) => c.cr || '',
    mr: (c) => c.mr || '',
    xp: (c) => c.xp ?? '',
    alignment: (c) => c.alignment,
    size: (c) => c.size,
    sizeLower: (c) => (c.size || '').toLowerCase(),
    type: (c) => c.type,
    classes: (c) => c.classes,
    init: (c) => c.init ?? 0,
    senses: (c) => listText(c.senses),
    darkvision: (c) => darkvision(c),
    perception: (c) => c.perception ?? '',
    aura: (c) => listText(c.aura),
    ac: (c) => c.ac.ac ?? '',
    touch: (c) => c.ac.touch ?? '',
    flatFooted: (c) => c.ac.flatFooted ?? '',
    acDetails: (c) => c.ac.details,
    acLine: (c) =>
      `${c.ac.ac ?? ''}, touch ${c.ac.touch ?? ''}, flat-footed ${c.ac.flatFooted ?? ''}${wrapIf(c.ac.details, ' (', ')')}`,
    hp: (c) => c.hp.hp ?? '',
    hpDice: (c) => c.hp.dice,
    hitDice: (c) => /^\s*(\d+d\d+)/i.exec(c.hp.dice || '')?.[1] || '',
    hpNotes: (c) =>
      [
        c.hp.extra.replace(/^;\s*/, ''),
        c.defensive.regeneration && !/regeneration/i.test(c.hp.extra)
          ? `regeneration ${c.defensive.regeneration}`
          : '',
        c.defensive.fastHealing && !/fast healing/i.test(c.hp.extra)
          ? `fast healing ${c.defensive.fastHealing}`
          : '',
      ]
        .filter(Boolean)
        .join('; '),
    hpLine: (c) => `${c.hp.hp ?? ''}${wrapIf(c.hp.dice, ' (', ')')}${wrapIf(c.hp.extra)}`,
    fort: (c) => c.saves.fort.value ?? 0,
    ref: (c) => c.saves.ref.value ?? 0,
    will: (c) => c.saves.will.value ?? 0,
    saveNotes: (c) => c.saves.riders,
    defensiveAbilities: (c) => listText(c.defensive.abilities),
    dr: (c) => c.defensive.dr,
    sr: (c) => c.defensive.sr,
    immune: (c) => listText(c.defensive.immune),
    resist: (c) => listText(c.defensive.resist),
    weaknesses: (c) => listText(c.defensive.weaknesses),
    regeneration: (c) => c.defensive.regeneration,
    fastHealing: (c) => c.defensive.fastHealing,
    speed: (c) => listText(c.speed),
    space: (c) => c.space,
    reach: (c) => c.reach,
    specialAttacks: (c) => listText(c.specialAttacks),
    meleeText: (c) => attackText(c.melee),
    rangedText: (c) => attackText(c.ranged),
    spellLikeText: (c) => spellText(c, (b) => b.kind === 'sla'),
    spellsKnownText: (c) => spellText(c, (b) => b.kind !== 'sla' && /known/i.test(b.label || '')),
    spellsPreparedText: (c) =>
      spellText(c, (b) => b.kind !== 'sla' && !/known/i.test(b.label || '')),
    ...Object.fromEntries(ABILITIES$2.map((a) => [a, (c) => c.abilities[a] ?? ''])),
    ...Object.fromEntries(ABILITIES$2.map((a) => [`${a}Mod`, (c) => abilityMod(c.abilities[a])])),
    bab: (c) => c.bab ?? 0,
    cmb: (c) => c.cmb.value ?? 0,
    cmd: (c) => c.cmd.value ?? '',
    feats: (c) => listText(c.feats),
    skills: (c) => (c.skills || []).map((s) => `${s.name} ${signed(s.bonus)}`).join(', '),
    racialModifiers: (c) => c.racialModifiers,
    languages: (c) => c.languages,
    sq: (c) => listText(c.sq),
    environment: (c) => c.ecology.environment,
    organization: (c) => c.ecology.organization,
    treasure: (c) => c.ecology.treasure,
    flavour: (c) => c.flavour,
    source: (c) => c.source,
  };

  /**
   * Returns a field's value for a creature.
   *
   * @param {object} creature Parsed creature.
   * @param {string} field Field name, or "skill:<skill name>".
   * @returns {string|number|undefined} Value, or undefined for an unknown field
   *   or a skill the creature does not have.
   */
  function fieldValue(creature, field) {
    const skill = /^skill:(.+)$/i.exec(field);
    if (skill) {
      return skillBonus(creature, skill[1]);
    }
    const fn = Object.hasOwn(FIELDS, field) ? FIELDS[field] : null;
    if (!fn) {
      return undefined;
    }
    try {
      const value = fn(creature);
      return value === null || value === undefined ? '' : value;
    } catch {
      return '';
    }
  }

  var localeAf = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Instellings',
      help: 'CreatureGen - Opdragte',
      import: 'CreatureGen - Invoer',
    },
    ready: {
      body: 'CreatureGen {version} is gereed.',
      hint: 'Skakel "{setting}" in Instellings aan om elke keer as die API-sandbox begin ’n kort gereed-kaart te sien.',
    },
    menu: {
      intro:
        'Plak ’n Pathfinder-statblok in ’n token se GM-notas, kies die token en voer dit dan in.',
      version: 'Weergawe {version}',
      settingsTitle: 'Instellings en hulp',
    },
    sections: {
      general: 'Algemeen',
      token: 'Tokens',
      cards: 'Rolle en kaarte',
    },
    settings: {
      language: 'Taal',
      hpBar: 'Lewenspuntebalk',
      acBar: 'Pantserklasbalk',
      hitPoints: 'Lewenspunte',
      playersSeeHp: 'Spelers sien lewenspunte',
      showName: 'Wys token se naam',
      resize: 'Pas tokens by die wese se grootte aan',
      vision: 'Gee tokens sig',
      defaultToken: 'Stel die verstektoken',
      shareJournals: 'Tokens met dieselfde naam',
      rollsTo: 'Rolle gaan na',
      cardStyle: 'Aanvalkaarte',
      critConfirm: 'Rol kritieke bevestigings',
      links: 'Reëlskakels',
      profile: 'Bladsjabloon',
      showReadyMessage: 'Wys die gereed-boodskap by laai',
    },
    choices: {
      bar: {
        bar: 'Balk {bar}',
        none: 'Geen',
      },
      hitPoints: {
        average: 'Gemiddeld (soos geskryf)',
        roll: 'Rol vir elke token',
      },
      shareJournals: {
        match: 'Deel as die statblok ooreenstem',
        name: 'Een joernaal per naam',
        never: '’n Joernaal vir elke token',
      },
      rollsTo: {
        gm: 'Die GM',
        public: 'Almal',
      },
      cardStyle: {
        full: 'Volledig',
        compact: 'Kompak',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Af',
      },
      profile: {
        none: 'Geen (slegs CGen_-eienskappe)',
        custom: '{name} (uitdeelstuk)',
      },
    },
    buttons: {
      on: 'Aan',
      off: 'Af',
      menu: 'Kieslys',
      back: 'Terug',
      settings: 'Instellings',
      help: 'Opdragte',
      helpHandout: 'Hulp-uitdeelstuk',
      importSelected: 'Voer gekose tokens in',
      copyTemplate: 'Pas ’n bladsjabloon aan',
      check: 'Kontroleer die bladsjabloon',
      checkReport: 'Volledige kontroleverslag',
      importNamed: 'Voer in met ’n naam',
      importHandout: 'Voer in uit ’n uitdeelstuk',
      update: 'Werk gekose joernale by',
      showPlayers: 'Wys aan spelers',
      hideReady: 'Versteek by laai',
    },
    check: {
      title: 'Kontrole van die bladsjabloon',
      noTemplate:
        'Geen bladsjabloon is gekies nie, dus word slegs die CGen_-eienskappe geskryf. Hulle werk met enige karakterblad.',
      template: 'Sjabloon: {name} ({count} eienskappe).',
      missing:
        'Die sjabloon-uitdeelstuk “{name}” ontbreek, dus skryf invoere slegs die CGen_-eienskappe. Kies ’n ander sjabloon of maak die uitdeelstuk weer.',
      sheets: 'Vergelyk met {count} karakters wat CreatureGen nie gemaak het nie.',
      found: 'Daardie karakters gebruik die {names}-blad.',
      wrongSheet:
        'Hierdie sjabloon is vir die {name}-blad, maar die spel se karakters gebruik die {found}-blad. Kies die {found}-sjabloon ({key}) of een wat daarop gebaseer is.',
      couldUse:
        'Om hulle blad sowel as die CGen_-eienskappe in te vul, kies die {name}-sjabloon ({key}).',
      noSheets:
        'Daar is geen ander karakters om mee te vergelyk nie. Maak een karakter met jou blad (’n NSK as dit een het), maak dit een keer oop en kontroleer weer.',
      share: '{share}% van die sjabloon se eienskappe is op daardie karakters.',
      unseen:
        '{count} eienskappe is op geen van daardie karakters nie: {names}. ’n Blad maak sommige eienskappe eers wanneer die veld die eerste keer gebruik word, maar kontroleer hierdie vir tikfoute of ’n ander blad se name.',
      formulas:
        'Hierdie eienskappe bevat ’n bladformule, wat deur ’n geskrewe waarde vervang word: {names}.',
      suggest:
        'Die {name}-sjabloon ({key}) pas beter by hierdie spel se blaaie: {share}% van sy eienskappe is daar.',
      selectHint:
        'Kies tokens met statblokke om te sien wat elkeen sou skryf. ’n Kontrole skryf niks nie.',
      values: '{count} waardes',
      noValues: 'statblok gelees; slegs die CGen_-eienskappe sou geskryf word',
      empty: '{count} leeg (nie in die statblok nie)',
      wouldMake: '’n invoer sou ’n joernaal maak',
      wouldJoin: '’n invoer sou dit aan die joernaal {name} koppel',
      wouldJoinDiffers: '’n invoer sou dit aan die joernaal {name} koppel, wie se statblok verskil',
      moreTokens: 'En nog {count} tokens: sien die volledige verslag.',
      skipped: '{count} vaardighede wat dit nie het nie, ongemoeid gelaat',
      changes: '’n bywerking sou {count} verander',
      sections: {
        problems: 'Om na te kyk ({count})',
        template: 'Sjabloon',
        sheets: 'Die spel se blaaie',
        tokens: 'Gekose tokens (proeflopie)',
      },
      more: 'en nog {count}',
      problems: 'Dinge om na te kyk: {count}. Niks is geskryf nie.',
      clean: 'Geen probleme gevind nie. Niks is geskryf nie.',
      footer:
        'Gemaak deur !creaturegen check. Dit is ’n proeflopie: niks op die karakters is verander nie. Voer dit weer uit om hierdie uitdeelstuk te verfris.',
      was: 'was {value}',
      columns: {
        attribute: 'Eienskap',
        field: 'Wese-veld',
        value: 'Waarde',
        status: 'Notas',
      },
      status: {
        ok: 'nuut',
        change: 'verander',
        empty: 'leeg',
        skipped: 'ongemoeid gelaat',
        unseen: 'nie op die spel se blaaie nie',
        formula: 'vervang ’n bladformule',
      },
    },
    prompts: {
      name: 'Naam vir die wese',
      handout: 'Naam van die uitdeelstuk',
      template: 'Blad om mee te begin',
      templateName: 'Naam vir jou sjabloon',
      templateDefault: 'My blad',
    },
    abilities: {
      init: 'Inis',
      fort: 'Taai',
      ref: 'Refl',
      will: 'Wil',
      attacks: 'Aanvalle',
      skills: 'Vaardighede',
      spells: 'Spreuke',
      specials: 'Spesiaal',
      statblock: 'Statblok',
      describe: 'Beskryf',
    },
    cards: {
      initTitle: '{name}: inisiatief',
      init: 'Inisiatief',
      fortTitle: '{name}: Taaiheidsredding',
      refTitle: '{name}: Refleksredding',
      willTitle: '{name}: Wilskragredding',
      fort: 'Taai',
      ref: 'Refl',
      will: 'Wil',
      attacksTitle: '{name}: aanvalle',
      meleeTitle: '{name}: handgemeen',
      rangedTitle: '{name}: afstand',
      melee: 'Handgemeen',
      ranged: 'Afstand',
      maneuvers: 'Gevegsmaneuvers',
      cmbTitle: '{name}: gevegsmaneuver',
      cmb: 'CMB',
      cmd: 'CMD',
      bab: 'BAB',
      cr: 'CR',
      xp: 'XP',
      perception: 'Waarneming',
      attack: 'Aanval',
      damage: 'Skade',
      confirm: 'Bevestig kritiek',
      critDamage: 'Kritieke skade (×{multi})',
      threat: '(kritieke dreigement)',
      natural1: '(natuurlike 1)',
      touch: 'aanraking',
      flatFooted: 'onvoorbereid',
      plus: 'plus',
      for: 'skade',
      or: 'of',
      skillsTitle: '{name}: vaardighede',
      skillTitle: '{name}: {skill}',
      noSkills: 'Geen vaardighede gelys nie.',
      racialModifiers: 'Rasmodifiseerders',
      abilityChecks: 'Vermoëtoetse',
      checkTitle: '{name}: {ability}-toets',
      str: 'Krag',
      dex: 'Rats',
      con: 'Gest',
      int: 'Int',
      wis: 'Wysh',
      cha: 'Char',
      feats: 'Talente',
      spellsTitle: '{name}: spreuke',
      cl: 'CL {cl}',
      concentration: 'Konsentrasie',
      concentrationTitle: '{name}: konsentrasie',
      clCheck: 'CL-toets',
      clCheckTitle: '{name}: CL-toets',
      specialsTitle: '{name}: spesiale vermoëns',
      aura: 'Aura',
      specialAttacks: 'Spesiale aanvalle',
      defensiveAbilities: 'Verdedigingsvermoëns',
      dr: 'DR',
      immune: 'Immuun',
      resist: 'Weerstand',
      sr: 'SR',
      weaknesses: 'Swakhede',
      regeneration: 'Regenerasie',
      fastHealing: 'Vinnige genesing',
      sq: 'SQ',
      specialAbilities: 'Spesiale vermoëns',
      senses: 'Sintuie',
      defense: 'Verdediging',
      offense: 'Aanval',
      statistics: 'Statistieke',
      ac: 'PK',
      hp: 'LP',
      saves: 'Reddingsrolle',
      speed: 'Spoed',
      space: 'Ruimte; bereik',
      abilities: 'Vermoëns',
      combat: 'Geveg',
      languages: 'Tale',
    },
    messages: {
      readyHint:
        'Plak ’n Pathfinder-statblok in ’n token se GM-notas, kies die token en tik {command}.',
      legacyState:
        'Instellings wat CreatureGen 1.32 gelaat het, is verwyder. Kaartontwerpe is nou ’n instelling.',
      addedToTurnOrder: 'By die beurtvolgorde gevoeg: {count}.',
      importSummary: 'Gemaak of bygewerk: {made}. Misluk: {failed}.',
      importSummaryLinked:
        'Gemaak: {made}. Aan ’n bestaande joernaal gekoppel: {linked}. Misluk: {failed}.',
      linked: '(aan die bestaande joernaal gekoppel)',
      linkedDiffers:
        'Hierdie token se statblok verskil van die joernaal s’n, dus is dit nie gebruik nie. Om die joernaal te verander, redigeer die statblok in sy GM-notas en werk dit by.',
      updated: '(bygewerk)',
      unnamedToken: 'Naamlose token',
      legacyDesign:
        'Kaartontwerpe van 1.32 is weg. Kies volledige of kompakte aanvalkaarte in die instellings: {command}',
      debugGone: 'Die ontfoutlog van 1.32 is weg. Probleme word na die Mod-konsole geskryf.',
      handoutsRebuilt: 'Die Hulp- en Opdragpaneel-uitdeelstukke is herbou.',
      templateMade:
        'Die uitdeelstuk “{name}” is van die {sheet}-sjabloon gemaak en in die instellings gekies. Haal die kommentaar af van die reëls wat jy wil hê en verander hulle: latere reëls vervang vroeëres.',
      templateNotes: [
        'Hierdie sjabloon begin by ’n ingeboude een (die extends-reël hieronder).',
        'Om te verander waarheen ’n waarde gaan, kopieer sy reël onder die extends-reël sonder die # en verander die eienskap.',
        'Om ’n eienskap weg te laat, voeg by: skip eienskap',
        '’n Waarde tussen aanhalingstekens word geskryf soos dit is: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Geen grootte gevind nie; {size} is gebruik.',
      noName: 'Geen wese se naam gevind nie.',
      missing: 'Nie in die statblok gevind nie: {field}.',
      profileMissing:
        'Die bladsjabloon-uitdeelstuk vir “{name}” is nie gevind nie, dus is slegs CGen_-eienskappe geskryf.',
      profileLines: 'Reëls in die bladsjabloon “{name}” wat nie verstaan is nie: {lines}',
      pressParse:
        'Pathfinder Community-blad: maak elke nuwe joernaal oop, gaan na sy NPC-oortjie en druk “Parse” om die blad uit die statblokvelde in te vul. Laat “Manual Recalc after Parse” gemerk: die blad se herberekening werk lewenspunte weer teen halwe dobbelstene uit en verloor die statblok se totaal.',
    },
    errors: {
      gmOnly: 'Slegs die GM kan hierdie opdrag gebruik.',
      unknownCommand: 'Onbekende opdrag: {command}',
      unknownCommandHint: 'Tik {command} vir ’n lys opdragte.',
      badSetting: 'Daardie instelling of waarde is nie geldig nie: {key} {value}',
      badSettingHint: 'Maak die instellings oop met {command}.',
      selectTokens: 'Kies eers een of meer tokens.',
      noStatblock: 'Geen statblok is in sy GM-notas gevind nie.',
      noStatblockHandout: 'Geen statblok is in sy notas of GM-notas gevind nie.',
      noHandout: 'Geen uitdeelstuk heet “{name}” nie.',
      noTemplate:
        'Daar is geen ingeboude bladsjabloon genaamd “{name}” nie. Kies een van: {sheets}',
      templateExists: 'Die uitdeelstuk “{name}” bestaan reeds. Gee jou sjabloon ’n ander naam.',
      handoutName: 'Gee die uitdeelstuk se naam ná --from-handout.',
      noPlayer: 'Geen speler heet “{name}” nie.',
      notLinked: 'Die token verteenwoordig nie ’n joernaal nie.',
      notCreatureGen: 'Die joernaal is nie deur CreatureGen gemaak nie.',
      noCharacter: 'Daardie joernaal bestaan nie meer nie.',
      notYours: 'Jy beheer nie daardie wese nie.',
      noCreatureData: 'Hierdie joernaal het geen CreatureGen 2-data nie.',
      noCreatureDataHint: 'Kies sy token en tik {command} om dit te herbou.',
      unknownAction: 'Onbekende wese-aksie: {action}',
      noSuchAttack: 'Daardie aanval is nie op hierdie wese nie.',
      noFlavour: 'Hierdie wese het geen beskrywing nie.',
    },
    help: {
      import:
        'Voer die statblok in elke gekose token se GM-notas in: maak ’n joernaal en stel die token op. As niks gekies is nie, wys dit die kieslys.',
      name: 'Gee die nuwe joernaal hierdie naam (slegs een token).',
      player: 'Maak die wese vir hierdie speler: dit gaan in hulle joernaal en hulle beheer dit.',
      fromHandout:
        'Voer die statblok in ’n uitdeelstuk in. ’n Gekose token word ook daarvoor opgestel.',
      update:
        'Herbou die gekose tokens se joernale uit hulle geredigeerde statblokke en behou elke joernaal se naam, skakels en jou eie vermoëns.',
      menu: 'Wys die kieslys.',
      config: 'Wys die instellings, of verander een.',
      template:
        'Kopieer ’n ingeboude bladsjabloon (pf1-roll20 of pf1-community) na ’n uitdeelstuk wat jy kan verander, en kies dit in die instellings.',
      check:
        'Kontroleer die bladsjabloon sonder om iets te skryf: teen die spel se eie karakters en, vir gekose tokens, die waardes wat hulle statblokke sou skryf. Die volledige verslag gaan in die uitdeelstuk “CreatureGen - Check”.',
      deck: 'Herbou die Hulp- en Opdragpaneel-uitdeelstukke.',
      help: 'Wys hierdie lys.',
      act: 'Wat ’n wese se vermoëns uitvoer. Jy hoef dit nie te tik nie.',
    },
    deck: {
      importTitle: 'Invoer',
      importDesc: 'Kies tokens met ’n statblok in hulle GM-notas.',
      updateTitle: 'Bywerk',
      updateDesc: 'Kies tokens wie se joernale se statblokke jy geredigeer het.',
      templatesTitle: 'Bladsjablone',
      templatesDesc:
        'Kopieer ’n ingeboude sjabloon om dit te verander, of kontroleer die gekose een sonder om iets te skryf.',
      menuTitle: 'Kieslys en instellings',
      menuDesc: 'Die kieslys, die instellings en die opdraglys.',
      footer: 'Alles word in die uitdeelstuk “{help}” verduidelik.',
    },
    handout: {
      subtitle: 'Pathfinder-statblokke na gevegsgereed tokens • v{version}',
      intro:
        'CreatureGen lees ’n Pathfinder-statblok (eerste uitgawe), maak ’n joernaal met sy eienskappe en vermoëns, en stel sy token op: naam, lewenspunte, Pantserklas, grootte en sig.',
      quickStart: {
        title: 'Vinnige begin',
        steps: [
          'Kopieer ’n statblok uit die Archives of Nethys, ’n PDF of Hero Lab, van die naamreël af.',
          'Sit ’n token op die kaart, maak sy instellings oop en plak die statblok in sy GM-notas.',
          'Kies die token en tik !creaturegen.',
          'Gebruik die token se vermoëns: Inis, Taai, Refl, Wil, Aanvalle, Vaardighede, Spreuke en Spesiaal.',
        ],
        shared:
          'Kies verskeie tokens om hulle almal tegelyk in te voer. Tokens vir dieselfde wese deel een joernaal, en elkeen behou sy eie lewenspunte. Wanneer jy ’n gedeelde joernaal bywerk, verander dit vir al sy tokens. Die instelling Tokens met dieselfde naam bepaal hoe joernale gedeel word.',
      },
      statblocks: {
        title: 'Statblokke',
        items: [
          'Die statblok moet met die naamreël en sy CR begin, byvoorbeeld “Troll CR 5”. Teks bo die naamreël word as die wese se beskrywing behou.',
          'Archives of Nethys-, d20pfsrd-, Paizo-PDF- en Hero Lab-uitlegte word gelees, in hoof- of kleinletters (DEFENSE of Defense).',
          'Reëls wat deur ’n PDF of Hero Lab afgebreek is, word weer saamgevoeg.',
          'GM-notas kan gewone teks, ryk teks of as kode geformateer wees.',
          '’n Statblok kan ook uit ’n uitdeelstuk kom: !creaturegen --from-handout gevolg deur sy naam lees die uitdeelstuk se notas, of anders sy GM-notas.',
        ],
      },
      commands: {
        title: 'Opdragte',
        command: 'Opdrag',
        does: 'Wat dit doen',
      },
      abilities: {
        title: 'Die wese se vermoëns',
        intro:
          'Elke vermoë is ’n kort Mod-opdrag wat die joernaal by sy ID noem, dus is dit veilig om die joernaal te hernoem. Die Mod rol die dobbelstene en teken die kaart.',
        items: [
          'Inis rol inisiatief en voeg die gekose tokens by die beurtvolgorde.',
          'Taai, Refl en Wil rol reddingsrolle, met enige voorwaardelike bonusse hieronder gewys.',
          'Aanvalle lys elke aanvalsopsie. As jy een kies, word elke aanval daarin gerol, met skade, kritieke dreigemente, bevestigingsrolle en kritieke skade.',
          'Vaardighede lys die vaardighede en vermoëtoetse, en skakel die talente na die reëls.',
          'Spreuke lys elke spreukblok met reëlskakels en DC’s, met konsentrasie- en CL-toetse.',
          'Spesiaal lys auras, spesiale aanvalle, verdedigings en eienskappe, en elke spesiale vermoë se teks.',
          'Statblok wys ’n opsomming; Beskryf wys die beskrywing aan almal.',
        ],
      },
      settings: {
        title: 'Instellings',
        setting: 'Instelling',
        default: 'Verstek',
        does: 'Wat dit doen',
        rows: {
          language: 'Taal vir kaarte, vermoëname en uitdeelstukke.',
          hpBar: 'Die balk wat lewenspunte wys, of geen.',
          acBar: 'Die balk wat Pantserklas wys, of geen.',
          hitPoints:
            'Gebruik die statblok se lewenspunte, of rol hulle vir elke token, ook tokens wat later uit die joernaal gesleep word.',
          playersSeeHp: 'Laat spelers die lewenspuntebalk sien.',
          showName: 'Wys die wese se naam onder sy token.',
          resize: 'Bepaal die token se grootte uit die wese se ruimte of grootte.',
          vision:
            'Gee die token sig, met donkersig uit sy sintuie. Skemersig stel sy ligvermenigvuldiger op 200%, sodat dit by enige lig twee keer so ver sien.',
          defaultToken: 'Stoor die token as die joernaal se verstektoken.',
          shareJournals:
            'Of tokens vir dieselfde wese een joernaal deel. match: as die naam en die statblok ooreenstem. name: een joernaal per naam; die eerste joernaal word behou, en ’n token met ’n ander statblok word daarvolgens opgestel. never: ’n joernaal vir elke token.',
          rollsTo: 'Of rolle na die GM gefluister of aan almal gewys word.',
          cardStyle: 'Volledige aanvalkaarte, of een reël per aanval.',
          critConfirm: 'Rol ’n bevestiging op ’n kritieke dreigement.',
          links: 'Waarheen spreuk-, talent- en vaardigheidsname skakel.',
          profile:
            'Watter karakterblad se eie velde ook ingevul word: ’n ingeboude sjabloon, of jou eie sjabloon-uitdeelstuk.',
          showReadyMessage:
            'Fluister die GM ’n kort kaart met Kieslys-, Hulp- en Instellings-knoppies elke keer as die API-sandbox begin.',
        },
      },
      profiles: {
        title: 'Bladsjablone',
        intro:
          'CreatureGen skryf altyd sy CGen_-eienskappe, wat sy vermoëns met enige blad gebruik. ’n Bladsjabloon vul ook ’n karakterblad se eie velde in. Kies een onder Bladsjabloon in die instellings:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): vul die NSK-blad direk in en merk die joernaal as ’n NSK.',
          'Pathfinder Community (pf1-community): vul die NSK-statblok se invoervelde in. Maak die joernaal se NPC-oortjie oop en druk “Parse” om die totale uit te werk. CreatureGen merk “Manual Recalc after Parse”, want die blad se herberekening werk lewenspunte weer teen halwe dobbelstene uit en verloor die statblok se totaal. As jy later die blad se eie “Recalc”-knoppie druk, gebeur dieselfde.',
        ],
        custom:
          'Om ’n sjabloon te verander, of ’n ander blad in te vul, maak jou eie: druk Pas ’n bladsjabloon aan in die kieslys, of tik !creaturegen template pf1-roll20 My blad. Dit maak ’n uitdeelstuk genaamd “{prefix}” gevolg deur sy naam. Elke reël is ’n wese-veld, ’n gelykaanteken en die blad se eienskap:',
        rules:
          'Voeg |max by om ’n eienskap se maksimum te skryf. ’n Waarde tussen aanhalingstekens word geskryf soos dit is. “extends” op die eerste reël begin by ’n ingeboude sjabloon, en ’n latere reël vir dieselfde eienskap vervang ’n vroeëre een. “skip” laat ’n eienskap weg. skill:Stealth is een vaardigheid se bonus; ’n vaardigheid wat die wese nie het nie, word met rus gelaat. Reëls wat met # begin, is notas.',
        check:
          'Om ’n sjabloon voor invoer te toets, druk Kontroleer die bladsjabloon in die kieslys, of tik !creaturegen check. Dit skryf niks nie. Dit vergelyk die sjabloon met die eienskappe op karakters wat CreatureGen nie gemaak het nie, en wys name uit wat nie een van hulle het nie, velde wat die blad met ’n formule uitwerk, en ’n ingeboude sjabloon wat beter pas. Kies eers tokens om elke waarde te sien wat hulle statblokke sou skryf, en wat ’n bywerking sou verander.',
        fields: 'Wese-velde:',
      },
      languages: {
        title: 'Tale',
        body: 'Kies die taal met {command} <kode>.',
        switch: 'Klik op ’n kode om na daardie taal oor te skakel.',
        colCode: 'Kode',
        colName: 'Taal',
        colNative: 'Eie naam',
      },
      upgrading: {
        title: 'Opgradering van 1.32',
        items: [
          'Joernale wat deur 1.32 gemaak is, behou hulle CGen_-eienskappe, dus werk makro’s wat hulle gebruik steeds.',
          'Kies ’n 1.32-token en tik !creaturegen --update om sy ou vermoëns met die nuwes te vervang. Vermoëns wat jy self bygevoeg het, word behou.',
          'Die ou opsies werk steeds: -name, -player en -help. -set-design en -set-attack wys nou na die instellings.',
          'cgen_tmp.js en cgen_confirm.js is nie meer nodig nie: kritieke bevestiging is ingebou.',
        ],
      },
      troubleshooting: {
        title: 'Probleemoplossing',
        items: [
          'Geen statblok is gevind nie: die GM-notas moet met die wese se naamreël en CR begin. Kontroleer dat die geplakte teks sy reëlbreuke behou het.',
          '’n Afdeling ontbreek op die kaarte: die statblok gebruik dalk ’n opskrif wat CreatureGen nie ken nie. Kies die token en voer !creaturegen check uit om te sien wat gelees is.',
          'Die blad se eie velde bly leeg: kies ’n bladsjabloon in die instellings en werk dan die joernaal by met !creaturegen --update. Voer !creaturegen check uit om die sjabloon met jou spel se blaaie te vergelyk.',
          'Die Pathfinder Community-blad se totale is verkeerd: druk “Parse” op die NPC-oortjie met “Manual Recalc after Parse” gemerk.',
        ],
      },
      credits: {
        title: 'Erkennings',
        original: 'Geskryf deur',
        maintainer: 'Weergawe 2 deur',
        fixes:
          'Latere regstellings deur Dan Power (die CGen_-voorvoegsel, 2016) en Riley D. (2017).',
        ogl: 'Pathfinder-statblokke is Open Game Content onder die Open Game Licence; Pathfinder is ’n handelsmerk van Paizo Inc.',
      },
      footer: 'Die knoppies is in die uitdeelstuk “{deck}”.',
    },
  };

  var localeCa = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Configuració',
      help: 'CreatureGen - Ordres',
      import: 'CreatureGen - Importació',
    },
    ready: {
      body: 'CreatureGen {version} està a punt.',
      hint: "Per veure una targeta breu cada vegada que s'inicia el sandbox de l'API, activa «{setting}» a Configuració.",
    },
    menu: {
      intro:
        'Enganxa un bloc d’estadístiques de Pathfinder a les notes del DJ d’una fitxa, selecciona la fitxa i importa-la.',
      version: 'Versió {version}',
      settingsTitle: 'Configuració i ajuda',
    },
    sections: {
      general: 'General',
      token: 'Fitxes',
      cards: 'Tirades i targetes',
    },
    settings: {
      language: 'Idioma',
      hpBar: 'Barra de punts de cop',
      acBar: 'Barra de Classe d’Armadura',
      hitPoints: 'Punts de cop',
      playersSeeHp: 'Els jugadors veuen els punts de cop',
      showName: 'Mostra el nom de la fitxa',
      resize: 'Ajusta les fitxes a la mida de la criatura',
      vision: 'Dona visió a les fitxes',
      defaultToken: 'Defineix la fitxa per defecte',
      shareJournals: 'Fitxes amb el mateix nom',
      rollsTo: 'Les tirades van a',
      cardStyle: 'Targetes d’atac',
      critConfirm: 'Tira les confirmacions de crític',
      links: 'Enllaços a les regles',
      profile: 'Plantilla de full',
      showReadyMessage: 'Mostra el missatge de preparat en carregar',
    },
    choices: {
      bar: {
        bar: 'Barra {bar}',
        none: 'Cap',
      },
      hitPoints: {
        average: 'Mitjana (tal com s’indica)',
        roll: 'Tira per a cada fitxa',
      },
      shareJournals: {
        match: 'Comparteix si el bloc coincideix',
        name: 'Un diari per nom',
        never: 'Un diari per a cada fitxa',
      },
      rollsTo: {
        gm: 'El DJ',
        public: 'Tothom',
      },
      cardStyle: {
        full: 'Completes',
        compact: 'Compactes',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Desactivat',
      },
      profile: {
        none: 'Cap (només atributs CGen_)',
        custom: '{name} (document)',
      },
    },
    buttons: {
      on: 'Sí',
      off: 'No',
      menu: 'Menú',
      back: 'Enrere',
      settings: 'Configuració',
      help: 'Ordres',
      helpHandout: 'Document d’ajuda',
      importSelected: 'Importa les fitxes seleccionades',
      copyTemplate: 'Personalitza una plantilla de full',
      check: 'Comprova la plantilla de full',
      checkReport: 'Informe complet',
      importNamed: 'Importa amb un nom',
      importHandout: 'Importa d’un document',
      update: 'Actualitza els diaris seleccionats',
      showPlayers: 'Mostra als jugadors',
      hideReady: 'Amaga en carregar',
    },
    check: {
      title: 'Comprovació de la plantilla de full',
      noTemplate:
        'No s’ha triat cap plantilla de full, així que només s’escriuen els atributs CGen_. Funcionen amb qualsevol full.',
      template: 'Plantilla: {name} ({count} atributs).',
      missing:
        'Falta el document de plantilla «{name}», així que les importacions només escriuen els atributs CGen_. Tria una altra plantilla o torna a crear el document.',
      sheets: 'Comparada amb {count} personatges que CreatureGen no ha creat.',
      found: 'Aquests personatges fan servir el full {names}.',
      wrongSheet:
        'Aquesta plantilla és per al full {name}, però els personatges de la partida fan servir el full {found}. Tria la plantilla {found} ({key}) o una basada en ella.',
      couldUse:
        'Per omplir també el seu full a més dels atributs CGen_, tria la plantilla {name} ({key}).',
      noSheets:
        'No hi ha cap altre personatge amb què comparar. Crea un personatge amb el teu full (un PNJ si en té), obre’l una vegada i torna a comprovar.',
      share: 'El {share}% dels atributs de la plantilla són en aquests personatges.',
      unseen:
        '{count} atributs no són en cap d’aquests personatges: {names}. Un full crea alguns atributs només quan se’n fa servir el camp per primer cop, però revisa’ls per si hi ha errades o noms d’un altre full.',
      formulas:
        'Aquests atributs contenen una fórmula del full, que un valor escrit substitueix: {names}.',
      suggest:
        'La plantilla {name} ({key}) s’ajusta millor als fulls d’aquesta partida: hi ha el {share}% dels seus atributs.',
      selectHint:
        'Selecciona fitxes amb blocs d’estadístiques per veure què escriuria cadascuna. Una comprovació no escriu res.',
      values: '{count} valors',
      noValues: 'bloc llegit; només s’escriurien els atributs CGen_',
      empty: '{count} buits (no són al bloc d’estadístiques)',
      wouldMake: 'una importació crearia un diari',
      wouldJoin: 'una importació la vincularia al diari {name}',
      wouldJoinDiffers: 'una importació la vincularia al diari {name}, que té un bloc diferent',
      moreTokens: 'I {count} fitxes més: consulta l’informe complet.',
      skipped: '{count} habilitats que li falten, sense tocar',
      changes: 'una actualització en canviaria {count}',
      sections: {
        problems: 'Per revisar ({count})',
        template: 'Plantilla',
        sheets: 'Els fulls de la partida',
        tokens: 'Fitxes seleccionades (simulació)',
      },
      more: 'i {count} més',
      problems: 'Coses per revisar: {count}. No s’ha escrit res.',
      clean: 'No s’ha trobat cap problema. No s’ha escrit res.',
      footer:
        'Creat per !creaturegen check. És una simulació: no s’ha canviat res dels personatges. Torna a executar-lo per actualitzar aquest document.',
      was: 'abans {value}',
      columns: {
        attribute: 'Atribut',
        field: 'Camp de la criatura',
        value: 'Valor',
        status: 'Notes',
      },
      status: {
        ok: 'nou',
        change: 'canvia',
        empty: 'buit',
        skipped: 'sense tocar',
        unseen: 'no és als fulls de la partida',
        formula: 'substitueix una fórmula del full',
      },
    },
    prompts: {
      name: 'Nom de la criatura',
      handout: 'Nom del document',
      template: 'Full de base',
      templateName: 'Nom de la teva plantilla',
      templateDefault: 'El meu full',
    },
    abilities: {
      init: 'Inic',
      fort: 'Fort',
      ref: 'Refl',
      will: 'Vol',
      attacks: 'Atacs',
      skills: 'Habilitats',
      spells: 'Conjurs',
      specials: 'Especials',
      statblock: 'Estadístiques',
      describe: 'Descriu',
    },
    cards: {
      initTitle: '{name}: iniciativa',
      init: 'Iniciativa',
      fortTitle: '{name}: salvació de Fortalesa',
      refTitle: '{name}: salvació de Reflexos',
      willTitle: '{name}: salvació de Voluntat',
      fort: 'Fort',
      ref: 'Refl',
      will: 'Vol',
      attacksTitle: '{name}: atacs',
      meleeTitle: '{name}: cos a cos',
      rangedTitle: '{name}: a distància',
      melee: 'Cos a cos',
      ranged: 'A distància',
      maneuvers: 'Maniobres de combat',
      cmbTitle: '{name}: maniobra de combat',
      cmb: 'BMC',
      cmd: 'DMC',
      bab: 'BAB',
      cr: 'VD',
      xp: 'PX',
      perception: 'Percepció',
      attack: 'Atac',
      damage: 'Dany',
      confirm: 'Confirma el crític',
      critDamage: 'Dany crític (×{multi})',
      threat: '(amenaça de crític)',
      natural1: '(1 natural)',
      touch: 'toc',
      flatFooted: 'desprevingut',
      plus: 'més',
      for: 'dany',
      or: 'o',
      skillsTitle: '{name}: habilitats',
      skillTitle: '{name}: {skill}',
      noSkills: 'No hi ha habilitats.',
      racialModifiers: 'Modificadors racials',
      abilityChecks: 'Proves de característica',
      checkTitle: '{name}: prova de {ability}',
      str: 'For',
      dex: 'Des',
      con: 'Con',
      int: 'Int',
      wis: 'Sav',
      cha: 'Car',
      feats: 'Dots',
      spellsTitle: '{name}: conjurs',
      cl: 'NL {cl}',
      concentration: 'Concentració',
      concentrationTitle: '{name}: concentració',
      clCheck: 'Prova de nivell de llançador',
      clCheckTitle: '{name}: prova de nivell de llançador',
      specialsTitle: '{name}: aptituds especials',
      aura: 'Aura',
      specialAttacks: 'Atacs especials',
      defensiveAbilities: 'Aptituds defensives',
      dr: 'RD',
      immune: 'Immunitats',
      resist: 'Resistències',
      sr: 'RC',
      weaknesses: 'Debilitats',
      regeneration: 'Regeneració',
      fastHealing: 'Curació ràpida',
      sq: 'CE',
      specialAbilities: 'Aptituds especials',
      senses: 'Sentits',
      defense: 'Defensa',
      offense: 'Atac',
      statistics: 'Estadístiques',
      ac: 'CA',
      hp: 'pc',
      saves: 'Salvacions',
      speed: 'Velocitat',
      space: 'Espai; abast',
      abilities: 'Característiques',
      combat: 'Combat',
      languages: 'Idiomes',
    },
    messages: {
      readyHint:
        'Enganxa un bloc d’estadístiques de Pathfinder a les notes del DJ d’una fitxa, selecciona la fitxa i escriu {command}.',
      legacyState:
        'S’ha eliminat la configuració que va deixar CreatureGen 1.32. Els dissenys de targeta ara són una opció de configuració.',
      addedToTurnOrder: 'Afegides a l’ordre de torns: {count}.',
      importSummary: 'Creades o actualitzades: {made}. Fallides: {failed}.',
      importSummaryLinked:
        'Creades: {made}. Vinculades a un diari existent: {linked}. Fallides: {failed}.',
      linked: '(vinculada al diari existent)',
      linkedDiffers:
        'El bloc d’estadístiques d’aquesta fitxa és diferent del del diari, així que no s’ha fet servir. Per canviar el diari, edita el bloc a les seves notes del DJ i actualitza’l.',
      updated: '(actualitzada)',
      unnamedToken: 'Fitxa sense nom',
      legacyDesign:
        'Els dissenys de targeta de la 1.32 ja no hi són. Tria targetes d’atac completes o compactes a la configuració: {command}',
      debugGone:
        'El registre de depuració de la 1.32 ja no hi és. Els problemes s’escriuen a la consola de Mod.',
      handoutsRebuilt: 'S’han refet els documents d’ajuda i del Tauler d’ordres.',
      templateMade:
        'S’ha creat el document «{name}» a partir de la plantilla {sheet} i s’ha triat a la configuració. Descomenta i canvia les línies que vulguis: les línies posteriors substitueixen les anteriors.',
      templateNotes: [
        'Aquesta plantilla parteix d’una d’integrada (la línia extends de sota).',
        'Per canviar on va un valor, copia’n la línia sota la línia extends sense el # i canvia l’atribut.',
        'Per ometre un atribut, afegeix: skip atribut',
        'Un valor entre cometes s’escriu tal com és: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'No s’ha trobat cap mida; s’ha fet servir {size}.',
      noName: 'No s’ha trobat el nom de la criatura.',
      missing: 'No s’ha trobat al bloc d’estadístiques: {field}.',
      profileMissing:
        'No s’ha trobat el document de plantilla de full de «{name}», així que només s’han escrit els atributs CGen_.',
      profileLines: 'Línies de la plantilla de full «{name}» que no s’han entès: {lines}',
      pressParse:
        'Full Pathfinder Community: obre cada diari nou, ves a la pestanya NPC i prem «Parse» per omplir el full a partir dels camps del bloc d’estadístiques. Deixa marcat «Manual Recalc after Parse»: el recàlcul del full torna a calcular els punts de cop amb la meitat dels daus i perd el total del bloc.',
    },
    errors: {
      gmOnly: 'Només el DJ pot fer servir aquesta ordre.',
      unknownCommand: 'Ordre desconeguda: {command}',
      unknownCommandHint: 'Escriu {command} per veure una llista d’ordres.',
      badSetting: 'Aquesta opció o valor no és vàlid: {key} {value}',
      badSettingHint: 'Obre la configuració amb {command}.',
      selectTokens: 'Primer selecciona una o més fitxes.',
      noStatblock: 'No s’ha trobat cap bloc d’estadístiques a les notes del DJ.',
      noStatblockHandout:
        'No s’ha trobat cap bloc d’estadístiques a les notes ni a les notes del DJ.',
      noHandout: 'No hi ha cap document anomenat «{name}».',
      noTemplate:
        'No hi ha cap plantilla de full integrada anomenada «{name}». Tria’n una de: {sheets}',
      templateExists: 'El document «{name}» ja existeix. Dona un altre nom a la teva plantilla.',
      handoutName: 'Indica el nom del document després de --from-handout.',
      noPlayer: 'No hi ha cap jugador anomenat «{name}».',
      notLinked: 'La fitxa no representa cap diari.',
      notCreatureGen: 'El diari no l’ha creat CreatureGen.',
      noCharacter: 'Aquest diari ja no existeix.',
      notYours: 'No controles aquesta criatura.',
      noCreatureData: 'Aquest diari no té dades de CreatureGen 2.',
      noCreatureDataHint: 'Selecciona’n la fitxa i escriu {command} per refer-lo.',
      unknownAction: 'Acció de criatura desconeguda: {action}',
      noSuchAttack: 'Aquesta criatura no té aquest atac.',
      noFlavour: 'Aquesta criatura no té descripció.',
    },
    help: {
      import:
        'Importa el bloc d’estadístiques de les notes del DJ de cada fitxa seleccionada: crea un diari i configura la fitxa. Sense res seleccionat, mostra el menú.',
      name: 'Dona aquest nom al diari nou (només una fitxa).',
      player: 'Crea la criatura per a aquest jugador: va al seu diari i la controla ell.',
      fromHandout:
        'Importa el bloc d’estadístiques d’un document. També configura una fitxa seleccionada.',
      update:
        'Refà els diaris de les fitxes seleccionades a partir dels blocs editats, i en conserva el nom, els enllaços i les teves pròpies aptituds.',
      menu: 'Mostra el menú.',
      config: 'Mostra la configuració o en canvia una opció.',
      template:
        'Copia una plantilla de full integrada (pf1-roll20 o pf1-community) a un document que pots canviar, i la tria a la configuració.',
      check:
        'Comprova la plantilla de full sense escriure res: amb els personatges de la mateixa partida i, per a les fitxes seleccionades, amb els valors que escriurien els seus blocs. L’informe complet va al document «CreatureGen - Check».',
      deck: 'Refà els documents d’ajuda i del Tauler d’ordres.',
      help: 'Mostra aquesta llista.',
      act: 'El que executen les aptituds d’una criatura. No cal escriure-ho.',
    },
    deck: {
      importTitle: 'Importa',
      importDesc: 'Selecciona fitxes amb un bloc d’estadístiques a les notes del DJ.',
      updateTitle: 'Actualitza',
      updateDesc: 'Selecciona fitxes amb diaris el bloc dels quals has editat.',
      templatesTitle: 'Plantilles de full',
      templatesDesc:
        'Copia una plantilla integrada per canviar-la, o comprova la triada sense escriure res.',
      menuTitle: 'Menú i configuració',
      menuDesc: 'El menú, la configuració i la llista d’ordres.',
      footer: 'Tot s’explica al document «{help}».',
    },
    handout: {
      subtitle: 'De blocs d’estadístiques de Pathfinder a fitxes a punt per al combat • v{version}',
      intro:
        'CreatureGen llegeix un bloc d’estadístiques de Pathfinder (primera edició), crea un diari amb els seus atributs i aptituds, i configura la seva fitxa: nom, punts de cop, Classe d’Armadura, mida i visió.',
      quickStart: {
        title: 'Inici ràpid',
        steps: [
          'Copia un bloc d’estadístiques d’Archives of Nethys, d’un PDF o de Hero Lab, des de la línia del nom cap avall.',
          'Posa una fitxa al mapa, obre’n la configuració i enganxa el bloc a les notes del DJ.',
          'Selecciona la fitxa i escriu !creaturegen.',
          'Fes servir les aptituds de la fitxa: Inic, Fort, Refl, Vol, Atacs, Habilitats, Conjurs i Especials.',
        ],
        shared:
          'Selecciona diverses fitxes per importar-les totes alhora. Les fitxes d’una mateixa criatura comparteixen un sol diari, i cadascuna conserva els seus punts de cop. Actualitzar un diari compartit el canvia per a totes les seves fitxes. L’opció «Fitxes amb el mateix nom» de la configuració canvia com es comparteixen els diaris.',
      },
      statblocks: {
        title: 'Blocs d’estadístiques',
        items: [
          'El bloc d’estadístiques ha de començar amb la línia del nom i el seu VD (CR), per exemple «Troll CR 5». El text que hi hagi a sobre de la línia del nom es conserva com a descripció de la criatura.',
          'Es llegeixen els formats d’Archives of Nethys, d20pfsrd, els PDF de Paizo i Hero Lab, tant en majúscules com en minúscules (DEFENSE o Defense).',
          'Les línies tallades per un PDF o per Hero Lab es tornen a unir.',
          'Les notes del DJ poden ser text pla, text enriquit o text amb format de codi.',
          'Un bloc també pot venir d’un document: !creaturegen --from-handout seguit del seu nom llegeix les notes del document, o si no, les seves notes del DJ.',
        ],
      },
      commands: {
        title: 'Ordres',
        command: 'Ordre',
        does: 'Què fa',
      },
      abilities: {
        title: 'Les aptituds de la criatura',
        intro:
          'Cada aptitud és una ordre de Mod curta que identifica el diari pel seu ID, així que es pot canviar el nom del diari sense problemes. El Mod tira els daus i dibuixa la targeta.',
        items: [
          'Inic tira la iniciativa i afegeix les fitxes seleccionades a l’ordre de torns.',
          'Fort, Refl i Vol tiren salvacions, amb els bonificadors condicionals que hi hagi mostrats a sota.',
          'Atacs llista cada opció d’atac. En triar-ne una es tiren tots els seus atacs, amb dany, amenaces de crític, tirades de confirmació i dany crític.',
          'Habilitats llista les habilitats i les proves de característica, i enllaça les dots amb les regles.',
          'Conjurs llista cada bloc de conjurs amb enllaços a les regles i CD, amb proves de concentració i de nivell de llançador.',
          'Especials llista aures, atacs especials, defenses i qualitats, i el text de cada aptitud especial.',
          'Estadístiques mostra un resum; Descriu mostra la descripció a tothom.',
        ],
      },
      settings: {
        title: 'Configuració',
        setting: 'Opció',
        default: 'Per defecte',
        does: 'Què fa',
        rows: {
          language: 'Idioma de les targetes, els noms d’aptituds i els documents.',
          hpBar: 'La barra que mostra els punts de cop, o cap.',
          acBar: 'La barra que mostra la Classe d’Armadura, o cap.',
          hitPoints:
            'Fes servir els punts de cop del bloc, o tira’ls per a cada fitxa, incloses les que s’arrosseguin del diari més endavant.',
          playersSeeHp: 'Permet que els jugadors vegin la barra de punts de cop.',
          showName: 'Mostra el nom de la criatura sota la seva fitxa.',
          resize: 'Dona mida a la fitxa segons l’espai o la mida de la criatura.',
          vision:
            'Dona visió a la fitxa, amb visió a les fosques segons els seus sentits. La visió en penombra posa el seu multiplicador de llum al 200%, de manera que hi veu el doble de lluny amb qualsevol llum.',
          defaultToken: 'Desa la fitxa com a fitxa per defecte del diari.',
          shareJournals:
            'Si les fitxes d’una mateixa criatura comparteixen un sol diari. match: quan el nom i el bloc coincideixen. name: un diari per nom; es conserva el primer diari, i una fitxa amb un altre bloc es configura a partir d’aquest. never: un diari per a cada fitxa.',
          rollsTo: 'Si les tirades es xiuxiuegen al DJ o es mostren a tothom.',
          cardStyle: 'Targetes d’atac completes, o una línia per atac.',
          critConfirm: 'Tira una confirmació en una amenaça de crític.',
          links: 'On enllacen els noms de conjurs, dots i habilitats.',
          profile:
            'Quins camps propis d’un full de personatge s’omplen també: una plantilla integrada o el teu propi document de plantilla.',
          showReadyMessage:
            "Xiuxiueja al DJ una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s'inicia el sandbox de l'API.",
        },
      },
      profiles: {
        title: 'Plantilles de full',
        intro:
          'CreatureGen sempre escriu els seus atributs CGen_, que les seves aptituds fan servir amb qualsevol full. Una plantilla de full també omple els camps propis d’un full de personatge. Tria’n una a Plantilla de full, a la configuració:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): omple directament el full de PNJ i marca el diari com a PNJ.',
          'Pathfinder Community (pf1-community): omple els camps d’importació del bloc de PNJ. Obre la pestanya NPC del diari i prem «Parse» per calcular els totals. CreatureGen marca «Manual Recalc after Parse», perquè el recàlcul del full torna a calcular els punts de cop amb la meitat dels daus i perd el total del bloc. Prémer més endavant el botó «Recalc» del mateix full fa el mateix.',
        ],
        custom:
          'Per canviar una plantilla, o per omplir un altre full, crea’n una de pròpia: prem Personalitza una plantilla de full al menú, o escriu !creaturegen template pf1-roll20 El meu full. Crea un document anomenat «{prefix}» seguit del seu nom. Cada línia és un camp de criatura, un signe igual i l’atribut del full:',
        rules:
          'Afegeix |max per escriure el màxim d’un atribut. Un valor entre cometes s’escriu tal com és. «extends» a la primera línia parteix d’una plantilla integrada, i una línia posterior per al mateix atribut substitueix l’anterior. «skip» omet un atribut. skill:Stealth és el bonificador d’una habilitat; una habilitat que la criatura no té es deixa tal com està. Les línies que comencen amb # són notes.',
        check:
          'Per provar una plantilla abans d’importar, prem Comprova la plantilla de full al menú, o escriu !creaturegen check. No escriu res. Compara la plantilla amb els atributs dels personatges que CreatureGen no ha creat, i assenyala els noms que cap d’ells té, els camps que el full calcula amb una fórmula i una plantilla integrada que s’hi ajusta millor. Selecciona fitxes abans per veure cada valor que escriurien els seus blocs i què canviaria una actualització.',
        fields: 'Camps de criatura:',
      },
      languages: {
        title: 'Idiomes',
        body: "Tria l'idioma amb {command} <codi>.",
        switch: 'Fes clic en un codi per canviar a aquella llengua.',
        colCode: 'Codi',
        colName: 'Idioma',
        colNative: 'Nom original',
      },
      upgrading: {
        title: 'Actualització des de la 1.32',
        items: [
          'Els diaris creats per la 1.32 conserven els seus atributs CGen_, així que les macros que els fan servir continuen funcionant.',
          'Selecciona una fitxa de la 1.32 i escriu !creaturegen --update per substituir les aptituds antigues per les noves. Es conserven les aptituds que hagis afegit tu.',
          'Les opcions antigues continuen funcionant: -name, -player i -help. -set-design i -set-attack ara porten a la configuració.',
          'cgen_tmp.js i cgen_confirm.js ja no calen: la confirmació de crítics és integrada.',
        ],
      },
      troubleshooting: {
        title: 'Resolució de problemes',
        items: [
          'No s’ha trobat cap bloc d’estadístiques: les notes del DJ han de començar amb la línia del nom i el VD de la criatura. Comprova que en enganxar-lo s’han conservat els salts de línia.',
          'Falta una secció a les targetes: pot ser que el bloc faci servir un encapçalament que CreatureGen no coneix. Selecciona la fitxa i executa !creaturegen check per veure què s’ha llegit.',
          'Els camps propis del full queden buits: tria una plantilla de full a la configuració i després actualitza el diari amb !creaturegen --update. Executa !creaturegen check per comparar la plantilla amb els fulls de la teva partida.',
          'Els totals del full Pathfinder Community són incorrectes: prem «Parse» a la pestanya NPC amb «Manual Recalc after Parse» marcat.',
        ],
      },
      credits: {
        title: 'Crèdits',
        original: 'Escrit per',
        maintainer: 'Versió 2 per',
        fixes: 'Correccions posteriors de Dan Power (el prefix CGen_, 2016) i Riley D. (2017).',
        ogl: 'Els blocs d’estadístiques de Pathfinder són Open Game Content sota l’Open Game Licence (Llicència de Joc Obert); Pathfinder és una marca registrada de Paizo Inc.',
      },
      footer: 'Els botons són al document «{deck}».',
    },
  };

  var localeZhTW = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - 設定',
      help: 'CreatureGen - 指令',
      import: 'CreatureGen - 匯入',
    },
    ready: {
      body: 'CreatureGen {version} 已就緒。',
      hint: '若要在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    menu: {
      intro: '把 Pathfinder 數據區塊貼到指示物的 GM 筆記中，選取該指示物，然後匯入。',
      version: '版本 {version}',
      settingsTitle: '設定與說明',
    },
    sections: {
      general: '一般',
      token: '指示物',
      cards: '擲骰與卡片',
    },
    settings: {
      language: '語言',
      hpBar: '生命值條',
      acBar: '防禦等級條',
      hitPoints: '生命值',
      playersSeeHp: '玩家可見生命值',
      showName: '顯示指示物名稱',
      resize: '依生物體型調整指示物大小',
      vision: '給予指示物視野',
      defaultToken: '設為預設指示物',
      shareJournals: '同名指示物',
      rollsTo: '擲骰結果傳給',
      cardStyle: '攻擊卡片',
      critConfirm: '擲重擊確認',
      links: '規則連結',
      profile: '角色卡範本',
      showReadyMessage: '載入時顯示就緒訊息',
    },
    choices: {
      bar: {
        bar: '{bar} 號條',
        none: '無',
      },
      hitPoints: {
        average: '平均值（依數據區塊）',
        roll: '每個指示物各自擲骰',
      },
      shareJournals: {
        match: '數據區塊相同時共用',
        name: '每個名稱一個日誌',
        never: '每個指示物一個日誌',
      },
      rollsTo: {
        gm: 'GM',
        public: '所有人',
      },
      cardStyle: {
        full: '完整',
        compact: '精簡',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: '關閉',
      },
      profile: {
        none: '無（僅 CGen_ 屬性）',
        custom: '{name}（講義）',
      },
    },
    buttons: {
      on: '開',
      off: '關',
      menu: '選單',
      back: '返回',
      settings: '設定',
      help: '指令',
      helpHandout: '說明講義',
      importSelected: '匯入選取的指示物',
      copyTemplate: '自訂角色卡範本',
      check: '檢查角色卡範本',
      checkReport: '完整檢查報告',
      importNamed: '指定名稱匯入',
      importHandout: '從講義匯入',
      update: '更新選取的日誌',
      showPlayers: '展示給玩家',
      hideReady: '載入時隱藏',
    },
    check: {
      title: '角色卡範本檢查',
      noTemplate: '尚未選擇角色卡範本，因此只會寫入 CGen_ 屬性。這些屬性適用於任何角色卡。',
      template: '範本：{name}（{count} 個屬性）。',
      missing:
        '找不到範本講義「{name}」，因此匯入時只會寫入 CGen_ 屬性。請選擇其他範本，或重新建立該講義。',
      sheets: '已與 {count} 個非 CreatureGen 建立的角色比較。',
      found: '這些角色使用 {names} 角色卡。',
      wrongSheet:
        '此範本適用於 {name} 角色卡，但本遊戲的角色使用 {found} 角色卡。請選擇 {found} 範本（{key}）或以它為基礎的範本。',
      couldUse: '若要在 CGen_ 屬性之外也填寫他們的角色卡，請選擇 {name} 範本（{key}）。',
      noSheets:
        '沒有其他角色可供比較。請用你的角色卡建立一個角色（若有 NPC 版本就用 NPC），打開一次後再檢查。',
      share: '範本中有 {share}% 的屬性出現在這些角色上。',
      unseen:
        '有 {count} 個屬性不在任何這些角色上：{names}。有些屬性要等角色卡欄位第一次使用時才會建立，但仍請檢查是否有錯字或使用了其他角色卡的名稱。',
      formulas: '這些屬性含有角色卡公式，寫入的數值會取代公式：{names}。',
      suggest: '{name} 範本（{key}）更符合本遊戲的角色卡：其 {share}% 的屬性都存在。',
      selectHint: '選取含有數據區塊的指示物，即可查看每個指示物會寫入什麼。檢查不會寫入任何內容。',
      values: '{count} 個數值',
      noValues: '已讀取數據區塊；只會寫入 CGen_ 屬性',
      empty: '{count} 個空白（數據區塊中沒有）',
      wouldMake: '匯入會建立日誌',
      wouldJoin: '匯入會將它連結到日誌「{name}」',
      wouldJoinDiffers: '匯入會將它連結到日誌「{name}」，但其數據區塊不同',
      moreTokens: '另有 {count} 個指示物：請見完整報告。',
      skipped: '{count} 個它沒有的技能保持不變',
      changes: '更新會變更 {count} 項',
      sections: {
        problems: '待檢查（{count}）',
        template: '範本',
        sheets: '本遊戲的角色卡',
        tokens: '選取的指示物（試執行）',
      },
      more: '以及另外 {count} 個',
      problems: '待檢查項目：{count}。未寫入任何內容。',
      clean: '未發現問題。未寫入任何內容。',
      footer:
        '由 !creaturegen check 產生。這是試執行：角色上的內容都沒有變更。再次執行即可更新此講義。',
      was: '原為 {value}',
      columns: {
        attribute: '屬性',
        field: '生物欄位',
        value: '數值',
        status: '備註',
      },
      status: {
        ok: '新增',
        change: '變更',
        empty: '空白',
        skipped: '保持不變',
        unseen: '不在本遊戲的角色卡上',
        formula: '取代角色卡公式',
      },
    },
    prompts: {
      name: '生物名稱',
      handout: '講義名稱',
      template: '起始角色卡',
      templateName: '你的範本名稱',
      templateDefault: '我的角色卡',
    },
    abilities: {
      init: '先攻',
      fort: '強韌',
      ref: '反射',
      will: '意志',
      attacks: '攻擊',
      skills: '技能',
      spells: '法術',
      specials: '特殊',
      statblock: '數據',
      describe: '描述',
    },
    cards: {
      initTitle: '{name}：先攻',
      init: '先攻',
      fortTitle: '{name}：強韌豁免',
      refTitle: '{name}：反射豁免',
      willTitle: '{name}：意志豁免',
      fort: '強韌',
      ref: '反射',
      will: '意志',
      attacksTitle: '{name}：攻擊',
      meleeTitle: '{name}：近戰',
      rangedTitle: '{name}：遠程',
      melee: '近戰',
      ranged: '遠程',
      maneuvers: '戰技',
      cmbTitle: '{name}：戰技',
      cmb: '戰技加值',
      cmd: '戰技防禦',
      bab: '基本攻擊加值',
      cr: '挑戰等級',
      xp: '經驗值',
      perception: '察覺',
      attack: '攻擊',
      damage: '傷害',
      confirm: '重擊確認',
      critDamage: '重擊傷害（×{multi}）',
      threat: '（重擊威脅）',
      natural1: '（骰出 1）',
      touch: '接觸',
      flatFooted: '措手不及',
      plus: '另加',
      for: '造成',
      or: '或',
      skillsTitle: '{name}：技能',
      skillTitle: '{name}：{skill}',
      noSkills: '未列出技能。',
      racialModifiers: '種族調整值',
      abilityChecks: '屬性檢定',
      checkTitle: '{name}：{ability}檢定',
      str: '力量',
      dex: '敏捷',
      con: '體質',
      int: '智力',
      wis: '感知',
      cha: '魅力',
      feats: '專長',
      spellsTitle: '{name}：法術',
      cl: '施法者等級 {cl}',
      concentration: '專注',
      concentrationTitle: '{name}：專注',
      clCheck: '施法者等級檢定',
      clCheckTitle: '{name}：施法者等級檢定',
      specialsTitle: '{name}：特殊能力',
      aura: '靈光',
      specialAttacks: '特殊攻擊',
      defensiveAbilities: '防禦能力',
      dr: '傷害減免',
      immune: '免疫',
      resist: '抗性',
      sr: '法術抗力',
      weaknesses: '弱點',
      regeneration: '再生',
      fastHealing: '快速治療',
      sq: '特殊特質',
      specialAbilities: '特殊能力',
      senses: '感官',
      defense: '防禦',
      offense: '攻擊',
      statistics: '數據',
      ac: '防禦等級',
      hp: '生命值',
      saves: '豁免',
      speed: '速度',
      space: '佔位；觸及',
      abilities: '屬性值',
      combat: '戰鬥',
      languages: '語言',
    },
    messages: {
      readyHint: '把 Pathfinder 數據區塊貼到指示物的 GM 筆記中，選取該指示物，然後輸入 {command}。',
      legacyState: '已移除 CreatureGen 1.32 遺留的設定。卡片樣式現在是一項設定。',
      addedToTurnOrder: '已加入回合順序：{count}。',
      importSummary: '已建立或更新：{made}。失敗：{failed}。',
      importSummaryLinked: '已建立：{made}。已連結到現有日誌：{linked}。失敗：{failed}。',
      linked: '（已連結到現有日誌）',
      linkedDiffers:
        '此指示物的數據區塊與日誌的不同，因此未被使用。若要變更日誌，請編輯日誌 GM 筆記中的數據區塊，然後更新它。',
      updated: '（已更新）',
      unnamedToken: '未命名指示物',
      legacyDesign: '1.32 的卡片樣式已移除。請在設定中選擇完整或精簡攻擊卡片：{command}',
      debugGone: '1.32 的除錯記錄已移除。問題會寫入 Mod 主控台。',
      handoutsRebuilt: '已重建說明講義與 指令面板講義。',
      templateMade:
        '已從 {sheet} 範本建立講義「{name}」，並在設定中選用。取消註解並修改你需要的行：後面的行會取代前面的行。',
      templateNotes: [
        '此範本以內建範本為基礎（見下方的 extends 行）。',
        '要變更數值寫入的位置，請把該行複製到 extends 行下方，去掉 #，再修改屬性。',
        '要略過某個屬性，請加上：skip 屬性',
        '加上引號的數值會原樣寫入："1" = npc',
      ],
    },
    warnings: {
      noSize: '找不到體型；已使用 {size}。',
      noName: '找不到生物名稱。',
      missing: '數據區塊中找不到：{field}。',
      profileMissing: '找不到「{name}」的角色卡範本講義，因此只寫入了 CGen_ 屬性。',
      profileLines: '角色卡範本「{name}」中無法理解的行：{lines}',
      pressParse:
        'Pathfinder Community 角色卡：打開每個新日誌，前往 NPC 分頁並按下「Parse」，從數據區塊欄位填寫角色卡。請保持勾選「Manual Recalc after Parse」：角色卡的重新計算會以半數骰重算生命值，並遺失數據區塊的總值。',
    },
    errors: {
      gmOnly: '只有 GM 可以使用此指令。',
      unknownCommand: '未知的指令：{command}',
      unknownCommandHint: '輸入 {command} 查看指令清單。',
      badSetting: '該設定或數值無效：{key} {value}',
      badSettingHint: '用 {command} 開啟設定。',
      selectTokens: '請先選取一個或多個指示物。',
      noStatblock: '在它的 GM 筆記中找不到數據區塊。',
      noStatblockHandout: '在它的筆記或 GM 筆記中找不到數據區塊。',
      noHandout: '沒有名為「{name}」的講義。',
      noTemplate: '沒有名為「{name}」的內建角色卡範本。請從以下選擇：{sheets}',
      templateExists: '講義「{name}」已存在。請為你的範本取另一個名稱。',
      handoutName: '請在 --from-handout 後面提供講義名稱。',
      noPlayer: '沒有名為「{name}」的玩家。',
      notLinked: '此指示物未代表任何日誌。',
      notCreatureGen: '此日誌不是由 CreatureGen 建立的。',
      noCharacter: '該日誌已不存在。',
      notYours: '你無法控制該生物。',
      noCreatureData: '此日誌沒有 CreatureGen 2 資料。',
      noCreatureDataHint: '選取它的指示物並輸入 {command} 以重建。',
      unknownAction: '未知的生物動作：{action}',
      noSuchAttack: '此生物沒有該攻擊。',
      noFlavour: '此生物沒有描述。',
    },
    help: {
      import:
        '匯入每個選取指示物 GM 筆記中的數據區塊：建立日誌並設定指示物。未選取任何指示物時，顯示選單。',
      name: '為新日誌指定此名稱（僅限一個指示物）。',
      player: '為此玩家建立生物：生物放入該玩家的日誌，並由其控制。',
      fromHandout: '匯入講義中的數據區塊。選取的指示物也會一併設定。',
      update:
        '依編輯後的數據區塊重建選取指示物的日誌，保留每個日誌的名稱、連結以及你自己加的能力。',
      menu: '顯示選單。',
      config: '顯示設定，或變更其中一項。',
      template:
        '把內建角色卡範本（pf1-roll20 或 pf1-community）複製到可修改的講義中，並在設定中選用。',
      check:
        '檢查角色卡範本而不寫入任何內容：與本遊戲的既有角色比較，並針對選取的指示物列出其數據區塊會寫入的數值。完整報告會放在「CreatureGen - Check」講義中。',
      deck: '重建說明講義與 指令面板講義。',
      help: '顯示此清單。',
      act: '生物能力所執行的指令。你不需要自己輸入。',
    },
    deck: {
      importTitle: '匯入',
      importDesc: '選取 GM 筆記中含有數據區塊的指示物。',
      updateTitle: '更新',
      updateDesc: '選取其日誌數據區塊已被你編輯過的指示物。',
      templatesTitle: '角色卡範本',
      templatesDesc: '複製內建範本以修改，或在不寫入任何內容的情況下檢查目前選用的範本。',
      menuTitle: '選單與設定',
      menuDesc: '選單、設定與指令清單。',
      footer: '所有說明都在「{help}」講義中。',
    },
    handout: {
      subtitle: '把 Pathfinder 數據區塊變成可戰鬥的指示物 • v{version}',
      intro:
        'CreatureGen 會讀取 Pathfinder（第一版）數據區塊，建立含有其屬性與能力的日誌，並設定它的指示物：名稱、生命值、防禦等級、體型與視野。',
      quickStart: {
        title: '快速入門',
        steps: [
          '從 Archives of Nethys、PDF 或 Hero Lab 複製數據區塊，從名稱那一行開始往下。',
          '把指示物放到地圖上，打開它的設定，將數據區塊貼到 GM 筆記中。',
          '選取該指示物並輸入 !creaturegen。',
          '使用指示物的能力：先攻、強韌、反射、意志、攻擊、技能、法術與特殊。',
        ],
        shared:
          '選取多個指示物即可一次全部匯入。同一生物的指示物共用一個日誌，並各自保留自己的生命值。更新共用的日誌會套用到它的所有指示物。設定中的「同名指示物」決定日誌如何共用。',
      },
      statblocks: {
        title: '數據區塊',
        items: [
          '數據區塊必須以名稱行與其 CR 開頭，例如「Troll CR 5」。名稱行上方的文字會保留為生物的描述。',
          '可讀取 Archives of Nethys、d20pfsrd、Paizo PDF 與 Hero Lab 的版面，大小寫皆可（DEFENSE 或 Defense）。',
          '被 PDF 或 Hero Lab 斷開的行會重新接合。',
          'GM 筆記可以是純文字、格式化文字，或設定為程式碼格式。',
          '數據區塊也可以來自講義：!creaturegen --from-handout 加上講義名稱，會讀取講義的筆記，若無則讀取其 GM 筆記。',
        ],
      },
      commands: {
        title: '指令',
        command: '指令',
        does: '功能',
      },
      abilities: {
        title: '生物的能力',
        intro:
          '每個能力都是一條簡短的 Mod 指令，以 ID 指定日誌，因此重新命名日誌是安全的。Mod 會擲骰並繪製卡片。',
        items: [
          '先攻：擲先攻，並把選取的指示物加入回合順序。',
          '強韌、反射與意志：擲豁免，並在下方顯示任何條件加值。',
          '攻擊：列出每個攻擊選項。選擇其中一項會擲出其中的每次攻擊，包括傷害、重擊威脅、確認擲骰與重擊傷害。',
          '技能：列出技能與屬性檢定，並將專長連結到規則。',
          '法術：列出每個法術區塊，附規則連結與 DC，並提供專注與施法者等級檢定。',
          '特殊：列出靈光、特殊攻擊、防禦與特質，以及每個特殊能力的文字。',
          '數據顯示摘要；描述會向所有人展示描述。',
        ],
      },
      settings: {
        title: '設定',
        setting: '設定',
        default: '預設',
        does: '功能',
        rows: {
          language: '卡片、能力名稱與講義所用的語言。',
          hpBar: '顯示生命值的條，或不使用。',
          acBar: '顯示防禦等級的條，或不使用。',
          hitPoints: '使用數據區塊的生命值，或為每個指示物擲骰，包括之後從日誌拖出的指示物。',
          playersSeeHp: '讓玩家看見生命值條。',
          showName: '在指示物下方顯示生物名稱。',
          resize: '依生物的佔位或體型設定指示物大小。',
          vision:
            '給予指示物視野，並依其感官加上黑暗視覺。微光視覺會把它的光線倍率設為 200%，在任何光線下都能看到兩倍遠。',
          defaultToken: '將指示物儲存為日誌的預設指示物。',
          shareJournals:
            '同一生物的指示物是否共用一個日誌。match：名稱與數據區塊都相同時。name：每個名稱一個日誌；保留第一個日誌，數據區塊不同的指示物會依它設定。never：每個指示物一個日誌。',
          rollsTo: '擲骰結果是密語給 GM 還是展示給所有人。',
          cardStyle: '完整的攻擊卡片，或每次攻擊一行。',
          critConfirm: '出現重擊威脅時擲確認骰。',
          links: '法術、專長與技能名稱連結到哪裡。',
          profile: '同時要填寫哪種角色卡自己的欄位：內建範本，或你自己的範本講義。',
          showReadyMessage:
            '每次 API 沙盒啟動時，向 GM 密語一張附有選單、說明和設定按鈕的簡短卡片。',
        },
      },
      profiles: {
        title: '角色卡範本',
        intro:
          'CreatureGen 一律會寫入 CGen_ 屬性，它的能力在任何角色卡上都使用這些屬性。角色卡範本還會填寫角色卡自己的欄位。請在設定的「角色卡範本」中選擇：',
        builtIn: [
          'Pathfinder by Roll20（pf1-roll20）：直接填寫 NPC 角色卡，並將日誌標記為 NPC。',
          'Pathfinder Community（pf1-community）：填寫 NPC 數據區塊匯入欄位。打開日誌的 NPC 分頁並按下「Parse」以計算總值。CreatureGen 會勾選「Manual Recalc after Parse」，因為角色卡的重新計算會以半數骰重算生命值，並遺失數據區塊的總值。之後按下角色卡本身的「Recalc」按鈕也會如此。',
        ],
        custom:
          '要修改範本或填寫其他角色卡，請建立你自己的範本：在選單中按「自訂角色卡範本」，或輸入 !creaturegen template pf1-roll20 我的角色卡。這會建立一份名為「{prefix}」加上範本名稱的講義。每一行是一個生物欄位、一個等號，以及角色卡的屬性：',
        rules:
          '加上 |max 可寫入屬性的最大值。加上引號的數值會原樣寫入。第一行的「extends」以內建範本為基礎，之後同一屬性的行會取代前面的行。「skip」會略過屬性。skill:Stealth 是單一技能的加值；生物沒有的技能則保持不變。以 # 開頭的行是註解。',
        check:
          '要在匯入前測試範本，請在選單中按「檢查角色卡範本」，或輸入 !creaturegen check。它不會寫入任何內容。它會把範本與非 CreatureGen 建立之角色上的屬性比較，指出沒有任何角色擁有的名稱、角色卡以公式計算的欄位，以及更合適的內建範本。先選取指示物，即可查看其數據區塊會寫入的每個數值，以及更新會變更什麼。',
        fields: '生物欄位：',
      },
      languages: {
        title: '語言',
        body: '用 {command} <code> 選擇語言。',
        switch: '點選代碼即可切換到該語言。',
        colCode: '代碼',
        colName: '語言',
        colNative: '原文名稱',
      },
      upgrading: {
        title: '從 1.32 升級',
        items: [
          '由 1.32 建立的日誌會保留 CGen_ 屬性，因此使用這些屬性的巨集仍可運作。',
          '選取 1.32 的指示物並輸入 !creaturegen --update，即可用新能力取代舊能力。你自己加入的能力會保留。',
          '舊選項仍可使用：-name、-player 與 -help。-set-design 與 -set-attack 現在會導向設定。',
          '不再需要 cgen_tmp.js 與 cgen_confirm.js：重擊確認已內建。',
        ],
      },
      troubleshooting: {
        title: '疑難排解',
        items: [
          '找不到數據區塊：GM 筆記必須以生物的名稱行與 CR 開頭。請確認貼上時保留了換行。',
          '卡片上缺少某個段落：數據區塊可能使用了 CreatureGen 不認得的標題。選取指示物並執行 !creaturegen check，查看讀取到的內容。',
          '角色卡自己的欄位仍是空的：在設定中選擇角色卡範本，然後以 !creaturegen --update 更新日誌。執行 !creaturegen check 可將範本與你遊戲中的角色卡比較。',
          'Pathfinder Community 角色卡的總值錯誤：在勾選「Manual Recalc after Parse」的情況下，於 NPC 分頁按下「Parse」。',
        ],
      },
      credits: {
        title: '致謝',
        original: '原作者',
        maintainer: '第 2 版作者',
        fixes: '後續修正：Dan Power（CGen_ 前綴，2016）與 Riley D.（2017）。',
        ogl: 'Pathfinder 數據區塊為 Open Game Licence（開放遊戲授權）下的 Open Game Content；Pathfinder 是 Paizo Inc. 的商標。',
      },
      footer: '按鈕位於「{deck}」講義中。',
    },
  };

  var localeCs = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Nastavení',
      help: 'CreatureGen - Příkazy',
      import: 'CreatureGen - Import',
    },
    ready: {
      body: 'CreatureGen {version} je připraven.',
      hint: 'Chcete-li při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapněte v Nastavení „{setting}“.',
    },
    menu: {
      intro:
        'Vložte statblok z Pathfinderu do poznámek PJ u žetonu, vyberte žeton a importujte ho.',
      version: 'Verze {version}',
      settingsTitle: 'Nastavení a nápověda',
    },
    sections: {
      general: 'Obecné',
      token: 'Žetony',
      cards: 'Hody a karty',
    },
    settings: {
      language: 'Jazyk',
      hpBar: 'Ukazatel životů',
      acBar: 'Ukazatel obranného čísla',
      hitPoints: 'Životy',
      playersSeeHp: 'Hráči vidí životy',
      showName: 'Zobrazit jméno žetonu',
      resize: 'Velikost žetonů podle tvora',
      vision: 'Dát žetonům vidění',
      defaultToken: 'Nastavit výchozí žeton',
      shareJournals: 'Žetony se stejným jménem',
      rollsTo: 'Hody vidí',
      cardStyle: 'Karty útoků',
      critConfirm: 'Házet potvrzení kritických zásahů',
      links: 'Odkazy na pravidla',
      profile: 'Šablona listu postavy',
      showReadyMessage: 'Zobrazit zprávu o připravenosti při načtení',
    },
    choices: {
      bar: {
        bar: 'Ukazatel {bar}',
        none: 'Žádný',
      },
      hitPoints: {
        average: 'Průměr (jak je uvedeno)',
        roll: 'Hodit pro každý žeton',
      },
      shareJournals: {
        match: 'Sdílet, když se statblok shoduje',
        name: 'Jeden deník na jméno',
        never: 'Deník pro každý žeton',
      },
      rollsTo: {
        gm: 'PJ',
        public: 'Všichni',
      },
      cardStyle: {
        full: 'Úplné',
        compact: 'Kompaktní',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Vypnuto',
      },
      profile: {
        none: 'Žádná (jen atributy CGen_)',
        custom: '{name} (podklad)',
      },
    },
    buttons: {
      on: 'Zap.',
      off: 'Vyp.',
      menu: 'Nabídka',
      back: 'Zpět',
      settings: 'Nastavení',
      help: 'Příkazy',
      helpHandout: 'Podklad s nápovědou',
      importSelected: 'Importovat vybrané žetony',
      copyTemplate: 'Upravit šablonu listu postavy',
      check: 'Zkontrolovat šablonu listu postavy',
      checkReport: 'Úplná zpráva o kontrole',
      importNamed: 'Importovat se jménem',
      importHandout: 'Importovat z podkladu',
      update: 'Aktualizovat vybrané deníky',
      showPlayers: 'Ukázat hráčům',
      hideReady: 'Skrýt při načtení',
    },
    check: {
      title: 'Kontrola šablony listu postavy',
      noTemplate:
        'Není zvolena žádná šablona listu postavy, takže se zapisují jen atributy CGen_. Fungují s jakýmkoli listem postavy.',
      template: 'Šablona: {name} ({count} atributů).',
      missing:
        'Podklad se šablonou „{name}“ chybí, takže importy zapisují jen atributy CGen_. Zvolte jinou šablonu, nebo podklad vytvořte znovu.',
      sheets: 'Porovnáno s {count} postavami, které nevytvořil CreatureGen.',
      found: 'Tyto postavy používají list {names}.',
      wrongSheet:
        'Tato šablona je pro list {name}, ale postavy ve hře používají list {found}. Zvolte šablonu {found} ({key}) nebo šablonu na ní založenou.',
      couldUse:
        'Chcete-li kromě atributů CGen_ vyplnit i jejich list, zvolte šablonu {name} ({key}).',
      noSheets:
        'Nejsou žádné další postavy k porovnání. Vytvořte jednu postavu se svým listem (CP, pokud ho list má), jednou ji otevřete a zkontrolujte znovu.',
      share: '{share} % atributů šablony je na těchto postavách.',
      unseen:
        '{count} atributů není na žádné z těchto postav: {names}. List vytváří některé atributy až při prvním použití pole, ale zkontrolujte je kvůli překlepům nebo názvům z jiného listu.',
      formulas: 'Tyto atributy obsahují vzorec listu, který zapsaná hodnota nahradí: {names}.',
      suggest:
        'Šablona {name} ({key}) lépe odpovídá listům v této hře: je zde {share} % jejích atributů.',
      selectHint:
        'Vyberte žetony se statbloky a uvidíte, co by každý zapsal. Kontrola nic nezapisuje.',
      values: '{count} hodnot',
      noValues: 'statblok přečten; zapsaly by se jen atributy CGen_',
      empty: '{count} prázdných (nejsou ve statbloku)',
      wouldMake: 'import by vytvořil deník',
      wouldJoin: 'import by ho propojil s deníkem {name}',
      wouldJoinDiffers: 'import by ho propojil s deníkem {name}, jehož statblok se liší',
      moreTokens: 'A ještě {count} žetonů: viz úplná zpráva.',
      skipped: '{count} dovedností, které nemá, ponecháno beze změny',
      changes: 'aktualizace by změnila {count}',
      sections: {
        problems: 'K prohlédnutí ({count})',
        template: 'Šablona',
        sheets: 'Listy postav ve hře',
        tokens: 'Vybrané žetony (zkušební běh)',
      },
      more: 'a ještě {count}',
      problems: 'Věcí k prohlédnutí: {count}. Nic nebylo zapsáno.',
      clean: 'Žádné problémy nenalezeny. Nic nebylo zapsáno.',
      footer:
        'Vytvořeno příkazem !creaturegen check. Jde o zkušební běh: na postavách se nic nezměnilo. Spusťte ho znovu, abyste tento podklad obnovili.',
      was: 'dříve {value}',
      columns: {
        attribute: 'Atribut',
        field: 'Pole tvora',
        value: 'Hodnota',
        status: 'Poznámky',
      },
      status: {
        ok: 'nový',
        change: 'změní se',
        empty: 'prázdné',
        skipped: 'beze změny',
        unseen: 'není na listech postav ve hře',
        formula: 'nahradí vzorec listu',
      },
    },
    prompts: {
      name: 'Jméno tvora',
      handout: 'Název podkladu',
      template: 'Výchozí list postavy',
      templateName: 'Název vaší šablony',
      templateDefault: 'Můj list',
    },
    abilities: {
      init: 'Inic',
      fort: 'Odol',
      ref: 'Refl',
      will: 'Vůle',
      attacks: 'Útoky',
      skills: 'Dovednosti',
      spells: 'Kouzla',
      specials: 'Zvláštní',
      statblock: 'Statblok',
      describe: 'Popis',
    },
    cards: {
      initTitle: '{name}: iniciativa',
      init: 'Iniciativa',
      fortTitle: '{name}: záchranný hod na Odolnost',
      refTitle: '{name}: záchranný hod na Reflexy',
      willTitle: '{name}: záchranný hod na Vůli',
      fort: 'Odol',
      ref: 'Refl',
      will: 'Vůle',
      attacksTitle: '{name}: útoky',
      meleeTitle: '{name}: na blízko',
      rangedTitle: '{name}: na dálku',
      melee: 'Na blízko',
      ranged: 'Na dálku',
      maneuvers: 'Bojové manévry',
      cmbTitle: '{name}: bojový manévr',
      cmb: 'BBM',
      cmd: 'OBM',
      bab: 'ZÚB',
      cr: 'CR',
      xp: 'ZK',
      perception: 'Vnímání',
      attack: 'Útok',
      damage: 'Zranění',
      confirm: 'Potvrdit kritický zásah',
      critDamage: 'Kritické zranění (×{multi})',
      threat: '(hrozba kritického zásahu)',
      natural1: '(přirozená 1)',
      touch: 'dotyk',
      flatFooted: 'zaskočený',
      plus: 'plus',
      for: 'zranění',
      or: 'nebo',
      skillsTitle: '{name}: dovednosti',
      skillTitle: '{name}: {skill}',
      noSkills: 'Nejsou uvedeny žádné dovednosti.',
      racialModifiers: 'Rasové modifikátory',
      abilityChecks: 'Ověření vlastností',
      checkTitle: '{name}: ověření {ability}',
      str: 'Sil',
      dex: 'Obr',
      con: 'Odl',
      int: 'Int',
      wis: 'Mdr',
      cha: 'Cha',
      feats: 'Odbornosti',
      spellsTitle: '{name}: kouzla',
      cl: 'ÚS {cl}',
      concentration: 'Soustředění',
      concentrationTitle: '{name}: soustředění',
      clCheck: 'Ověření úrovně sesilatele',
      clCheckTitle: '{name}: ověření úrovně sesilatele',
      specialsTitle: '{name}: zvláštní schopnosti',
      aura: 'Aura',
      specialAttacks: 'Zvláštní útoky',
      defensiveAbilities: 'Obranné schopnosti',
      dr: 'RZ',
      immune: 'Imunita',
      resist: 'Odolání',
      sr: 'OK',
      weaknesses: 'Slabiny',
      regeneration: 'Regenerace',
      fastHealing: 'Rychlé hojení',
      sq: 'ZV',
      specialAbilities: 'Zvláštní schopnosti',
      senses: 'Smysly',
      defense: 'Obrana',
      offense: 'Útok',
      statistics: 'Statistiky',
      ac: 'OČ',
      hp: 'živ.',
      saves: 'Záchranné hody',
      speed: 'Rychlost',
      space: 'Prostor; dosah',
      abilities: 'Vlastnosti',
      combat: 'Boj',
      languages: 'Jazyky',
    },
    messages: {
      readyHint:
        'Vložte statblok z Pathfinderu do poznámek PJ u žetonu, vyberte žeton a napište {command}.',
      legacyState:
        'Nastavení, která zanechal CreatureGen 1.32, byla odstraněna. Vzhled karet je nyní nastavením.',
      addedToTurnOrder: 'Přidáno do pořadí tahů: {count}.',
      importSummary: 'Vytvořeno nebo aktualizováno: {made}. Selhalo: {failed}.',
      importSummaryLinked:
        'Vytvořeno: {made}. Propojeno s existujícím deníkem: {linked}. Selhalo: {failed}.',
      linked: '(propojeno s existujícím deníkem)',
      linkedDiffers:
        'Statblok tohoto žetonu se liší od statbloku deníku, proto nebyl použit. Chcete-li deník změnit, upravte statblok v jeho poznámkách PJ a deník aktualizujte.',
      updated: '(aktualizováno)',
      unnamedToken: 'Nepojmenovaný žeton',
      legacyDesign:
        'Vzhledy karet z verze 1.32 jsou pryč. Zvolte úplné nebo kompaktní karty útoků v nastavení: {command}',
      debugGone: 'Ladicí záznam z verze 1.32 je pryč. Problémy se zapisují do konzole Modů.',
      handoutsRebuilt: 'Podklady s nápovědou a panelem příkazů byly znovu vytvořeny.',
      templateMade:
        'Podklad „{name}“ byl vytvořen ze šablony {sheet} a zvolen v nastavení. Odkomentujte a upravte řádky, které chcete: pozdější řádky nahrazují dřívější.',
      templateNotes: [
        'Tato šablona vychází z vestavěné šablony (řádek extends níže).',
        'Chcete-li změnit, kam se hodnota zapíše, zkopírujte její řádek pod řádek extends bez # a změňte atribut.',
        'Chcete-li atribut vynechat, přidejte: skip atribut',
        'Hodnota v uvozovkách se zapíše tak, jak je: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Velikost nenalezena; použita {size}.',
      noName: 'Jméno tvora nenalezeno.',
      missing: 'Ve statbloku nenalezeno: {field}.',
      profileMissing:
        'Podklad se šablonou listu postavy pro „{name}“ nebyl nalezen, takže byly zapsány jen atributy CGen_.',
      profileLines: 'Řádky šablony listu postavy „{name}“, kterým nebylo rozumět: {lines}',
      pressParse:
        'List Pathfinder Community: otevřete každý nový deník, přejděte na jeho záložku NPC a stiskněte „Parse“, aby se list vyplnil z polí statbloku. Nechte zaškrtnuté „Manual Recalc after Parse“: přepočet listu by spočítal životy znovu s polovičními kostkami a ztratil by součet ze statbloku.',
    },
    errors: {
      gmOnly: 'Tento příkaz může použít jen PJ.',
      unknownCommand: 'Neznámý příkaz: {command}',
      unknownCommandHint: 'Seznam příkazů zobrazíte zadáním {command}.',
      badSetting: 'Toto nastavení nebo hodnota není platná: {key} {value}',
      badSettingHint: 'Otevřete nastavení příkazem {command}.',
      selectTokens: 'Nejprve vyberte jeden nebo více žetonů.',
      noStatblock: 'V jeho poznámkách PJ nebyl nalezen žádný statblok.',
      noStatblockHandout: 'V jeho poznámkách ani poznámkách PJ nebyl nalezen žádný statblok.',
      noHandout: 'Žádný podklad se nejmenuje „{name}“.',
      noTemplate:
        'Neexistuje vestavěná šablona listu postavy s názvem „{name}“. Zvolte jednu z: {sheets}',
      templateExists: 'Podklad „{name}“ už existuje. Dejte své šabloně jiný název.',
      handoutName: 'Uveďte název podkladu za --from-handout.',
      noPlayer: 'Žádný hráč se nejmenuje „{name}“.',
      notLinked: 'Žeton nepředstavuje žádný deník.',
      notCreatureGen: 'Deník nevytvořil CreatureGen.',
      noCharacter: 'Tento deník už neexistuje.',
      notYours: 'Tohoto tvora neovládáte.',
      noCreatureData: 'Tento deník nemá data CreatureGen 2.',
      noCreatureDataHint: 'Vyberte jeho žeton a napište {command}, abyste ho znovu vytvořili.',
      unknownAction: 'Neznámá akce tvora: {action}',
      noSuchAttack: 'Tento tvor takový útok nemá.',
      noFlavour: 'Tento tvor nemá popis.',
    },
    help: {
      import:
        'Importuje statblok z poznámek PJ u každého vybraného žetonu: vytvoří deník a nastaví žeton. Pokud není nic vybráno, zobrazí nabídku.',
      name: 'Dá novému deníku toto jméno (jen jeden žeton).',
      player: 'Vytvoří tvora pro tohoto hráče: patří do jeho deníku a hráč ho ovládá.',
      fromHandout: 'Importuje statblok z podkladu. Vybraný žeton se pro něj také nastaví.',
      update:
        'Znovu vytvoří deníky vybraných žetonů z jejich upravených statbloků a zachová jméno každého deníku, odkazy i vaše vlastní schopnosti.',
      menu: 'Zobrazí nabídku.',
      config: 'Zobrazí nastavení nebo jedno změní.',
      template:
        'Zkopíruje vestavěnou šablonu listu postavy (pf1-roll20 nebo pf1-community) do podkladu, který můžete upravit, a zvolí ji v nastavení.',
      check:
        'Zkontroluje šablonu listu postavy, aniž by cokoli zapsal: porovná ji s vlastními postavami hry a u vybraných žetonů ukáže hodnoty, které by jejich statbloky zapsaly. Úplná zpráva se uloží do podkladu „CreatureGen - Check“.',
      deck: 'Znovu vytvoří podklady s nápovědou a panelem příkazů.',
      help: 'Zobrazí tento seznam.',
      act: 'Co spouštějí schopnosti tvora. Nemusíte to psát.',
    },
    deck: {
      importTitle: 'Import',
      importDesc: 'Vyberte žetony se statblokem v poznámkách PJ.',
      updateTitle: 'Aktualizace',
      updateDesc: 'Vyberte žetony, jejichž deníkům jste upravili statblok.',
      templatesTitle: 'Šablony listu postavy',
      templatesDesc:
        'Zkopírujte vestavěnou šablonu a upravte ji, nebo zkontrolujte vybranou šablonu, aniž by se cokoli zapsalo.',
      menuTitle: 'Nabídka a nastavení',
      menuDesc: 'Nabídka, nastavení a seznam příkazů.',
      footer: 'Vše je vysvětleno v podkladu „{help}“.',
    },
    handout: {
      subtitle: 'Ze statbloků Pathfinderu na žetony připravené k boji • v{version}',
      intro:
        'CreatureGen přečte statblok z Pathfinderu (první edice), vytvoří deník s jeho atributy a schopnostmi a nastaví jeho žeton: jméno, životy, obranné číslo, velikost a vidění.',
      quickStart: {
        title: 'Rychlý start',
        steps: [
          'Zkopírujte statblok z Archives of Nethys, z PDF nebo z Hero Lab, od řádku se jménem dolů.',
          'Položte žeton na mapu, otevřete jeho nastavení a vložte statblok do poznámek PJ.',
          'Vyberte žeton a napište !creaturegen.',
          'Používejte schopnosti žetonu: Inic, Odol, Refl, Vůle, Útoky, Dovednosti, Kouzla a Zvláštní.',
        ],
        shared:
          'Vyberte více žetonů a importujte je všechny najednou. Žetony stejného tvora sdílejí jeden deník a každý si ponechá vlastní životy. Aktualizace sdíleného deníku ho změní pro všechny jeho žetony. Jak se deníky sdílejí, změníte v nastavení pod položkou Žetony se stejným jménem.',
      },
      statblocks: {
        title: 'Statbloky',
        items: [
          'Statblok musí začínat řádkem se jménem a jeho CR, například „Troll CR 5“. Text nad řádkem se jménem se ponechá jako popis tvora.',
          'Čtou se rozvržení z Archives of Nethys, d20pfsrd, PDF od Paizo a Hero Lab, a to velkými i malými písmeny (DEFENSE nebo Defense).',
          'Řádky zalomené PDF nebo Hero Lab se znovu spojí.',
          'Poznámky PJ mohou být prostý text, formátovaný text nebo text naformátovaný jako kód.',
          'Statblok může pocházet i z podkladu: !creaturegen --from-handout a za ním jeho název přečte poznámky podkladu, případně jeho poznámky PJ.',
        ],
      },
      commands: {
        title: 'Příkazy',
        command: 'Příkaz',
        does: 'Co dělá',
      },
      abilities: {
        title: 'Schopnosti tvora',
        intro:
          'Každá schopnost je krátký příkaz Modu, který určuje deník podle jeho ID, takže přejmenování deníku je bezpečné. Mod hodí kostkami a vykreslí kartu.',
        items: [
          'Inic hodí iniciativu a přidá vybrané žetony do pořadí tahů.',
          'Odol, Refl a Vůle hodí záchranné hody a níže ukážou případné podmíněné bonusy.',
          'Útoky vypíší všechny možnosti útoku. Výběr jedné hodí všechny útoky v ní, se zraněním, hrozbami kritického zásahu, potvrzovacími hody a kritickým zraněním.',
          'Dovednosti vypíší dovednosti a ověření vlastností a propojí odbornosti s pravidly.',
          'Kouzla vypíší každý blok kouzel s odkazy na pravidla a SO, s ověřeními soustředění a úrovně sesilatele.',
          'Zvláštní vypíší aury, zvláštní útoky, obrany a vlastnosti a text každé zvláštní schopnosti.',
          'Statblok ukáže souhrn; Popis ukáže popis všem.',
        ],
      },
      settings: {
        title: 'Nastavení',
        setting: 'Nastavení',
        default: 'Výchozí',
        does: 'Co dělá',
        rows: {
          language: 'Jazyk karet, názvů schopností a podkladů.',
          hpBar: 'Ukazatel, který zobrazuje životy, nebo žádný.',
          acBar: 'Ukazatel, který zobrazuje obranné číslo, nebo žádný.',
          hitPoints:
            'Použít životy ze statbloku, nebo je hodit pro každý žeton, včetně žetonů později přetažených z deníku.',
          playersSeeHp: 'Hráči vidí ukazatel životů.',
          showName: 'Zobrazí jméno tvora pod jeho žetonem.',
          resize: 'Určí velikost žetonu podle prostoru nebo velikosti tvora.',
          vision:
            'Dá žetonu vidění, s viděním ve tmě podle jeho smyslů. Vidění za šera mu nastaví násobitel světla na 200 %, takže při jakémkoli světle vidí dvakrát dál.',
          defaultToken: 'Uloží žeton jako výchozí žeton deníku.',
          shareJournals:
            'Zda žetony stejného tvora sdílejí jeden deník. match: když se shoduje jméno i statblok. name: jeden deník na jméno; ponechá se první deník a žeton s jiným statblokem se nastaví podle něj. never: deník pro každý žeton.',
          rollsTo: 'Zda se hody šeptají PJ, nebo se ukazují všem.',
          cardStyle: 'Úplné karty útoků, nebo jeden řádek na útok.',
          critConfirm: 'Při hrozbě kritického zásahu hodí potvrzení.',
          links: 'Kam vedou odkazy z názvů kouzel, odborností a dovedností.',
          profile:
            'Která vlastní pole listu postavy se také vyplní: vestavěná šablona, nebo váš vlastní podklad se šablonou.',
          showReadyMessage:
            'Při každém spuštění sandboxu API pošle PJ šeptem krátkou kartu s tlačítky Nabídka, Nápověda a Nastavení.',
        },
      },
      profiles: {
        title: 'Šablony listu postavy',
        intro:
          'CreatureGen vždy zapisuje své atributy CGen_, které jeho schopnosti používají s jakýmkoli listem. Šablona listu postavy navíc vyplní vlastní pole listu postavy. Zvolte ji v nastavení pod položkou Šablona listu postavy:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): vyplní přímo list CP a označí deník jako CP.',
          'Pathfinder Community (pf1-community): vyplní pole pro import statbloku CP. Otevřete záložku NPC deníku a stiskněte „Parse“, aby se spočítaly součty. CreatureGen zaškrtne „Manual Recalc after Parse“, protože přepočet listu by spočítal životy znovu s polovičními kostkami a ztratil by součet ze statbloku. Totéž udělá i pozdější stisknutí vlastního tlačítka „Recalc“ na listu.',
        ],
        custom:
          'Chcete-li šablonu změnit nebo vyplnit jiný list, vytvořte si vlastní: v nabídce stiskněte Upravit šablonu listu postavy, nebo napište !creaturegen template pf1-roll20 Můj list. Vytvoří se podklad s názvem „{prefix}“ a za ním název šablony. Každý řádek obsahuje pole tvora, rovnítko a atribut listu:',
        rules:
          'Přidejte |max pro zápis maxima atributu. Hodnota v uvozovkách se zapíše tak, jak je. „extends“ na prvním řádku vychází z vestavěné šablony a pozdější řádek pro stejný atribut nahradí dřívější. „skip“ atribut vynechá. skill:Stealth je bonus jedné dovednosti; dovednost, kterou tvor nemá, zůstane beze změny. Řádky začínající # jsou poznámky.',
        check:
          'Chcete-li šablonu před importem otestovat, stiskněte v nabídce Zkontrolovat šablonu listu postavy, nebo napište !creaturegen check. Nic nezapisuje. Porovná šablonu s atributy na postavách, které nevytvořil CreatureGen, a upozorní na názvy, které nemá žádná z nich, na pole, která list počítá vzorcem, a na vestavěnou šablonu, která se hodí lépe. Nejprve vyberte žetony, abyste viděli každou hodnotu, kterou by jejich statbloky zapsaly, a co by aktualizace změnila.',
        fields: 'Pole tvora:',
      },
      languages: {
        title: 'Jazyky',
        body: 'Jazyk vyberte příkazem {command} <code>.',
        switch: 'Kliknutím na kód přepnete na daný jazyk.',
        colCode: 'Kód',
        colName: 'Jazyk',
        colNative: 'Původní název',
      },
      upgrading: {
        title: 'Přechod z verze 1.32',
        items: [
          'Deníky vytvořené verzí 1.32 si ponechají atributy CGen_, takže makra, která je používají, stále fungují.',
          'Vyberte žeton z verze 1.32 a napište !creaturegen --update, abyste nahradili jeho staré schopnosti novými. Schopnosti, které jste přidali sami, zůstanou.',
          'Staré volby stále fungují: -name, -player a -help. -set-design a -set-attack nyní odkazují na nastavení.',
          'cgen_tmp.js a cgen_confirm.js už nejsou potřeba: potvrzení kritických zásahů je vestavěné.',
        ],
      },
      troubleshooting: {
        title: 'Řešení potíží',
        items: [
          'Nebyl nalezen žádný statblok: poznámky PJ musí začínat řádkem se jménem tvora a jeho CR. Zkontrolujte, že vložený text zachoval zalomení řádků.',
          'Na kartách chybí některá část: statblok možná používá nadpis, který CreatureGen nezná. Vyberte žeton a spusťte !creaturegen check, abyste viděli, co bylo přečteno.',
          'Vlastní pole listu zůstávají prázdná: v nastavení zvolte šablonu listu postavy a pak deník aktualizujte příkazem !creaturegen --update. Spusťte !creaturegen check a porovnejte šablonu s listy ve své hře.',
          'Součty na listu Pathfinder Community jsou špatně: stiskněte „Parse“ na záložce NPC se zaškrtnutým „Manual Recalc after Parse“.',
        ],
      },
      credits: {
        title: 'Poděkování',
        original: 'Autor',
        maintainer: 'Verze 2:',
        fixes: 'Pozdější opravy: Dan Power (předpona CGen_, 2016) a Riley D. (2017).',
        ogl: 'Statbloky Pathfinderu jsou Open Game Content podle Open Game Licence; Pathfinder je ochranná známka společnosti Paizo Inc.',
      },
      footer: 'Tlačítka jsou v podkladu „{deck}“.',
    },
  };

  var localeDa = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Indstillinger',
      help: 'CreatureGen - Kommandoer',
      import: 'CreatureGen - Import',
    },
    ready: {
      body: 'CreatureGen {version} er klar.',
      hint: 'Slå "{setting}" til under Indstillinger for at se et lille klar-kort, hver gang API-sandkassen starter.',
    },
    menu: {
      intro: 'Indsæt en Pathfinder-statblok i et tokens GM-noter, vælg tokenet, og importér det.',
      version: 'Version {version}',
      settingsTitle: 'Indstillinger og hjælp',
    },
    sections: {
      general: 'Generelt',
      token: 'Tokens',
      cards: 'Slag og kort',
    },
    settings: {
      language: 'Sprog',
      hpBar: 'Bjælke til livspoint',
      acBar: 'Bjælke til rustningsklasse',
      hitPoints: 'Livspoint',
      playersSeeHp: 'Spillerne ser livspoint',
      showName: 'Vis tokenets navn',
      resize: 'Tilpas tokens til væsenets størrelse',
      vision: 'Giv tokens syn',
      defaultToken: 'Sæt standardtoken',
      shareJournals: 'Tokens med samme navn',
      rollsTo: 'Slag sendes til',
      cardStyle: 'Angrebskort',
      critConfirm: 'Slå bekræftelse af kritiske træffere',
      links: 'Regellinks',
      profile: 'Arkskabelon',
      showReadyMessage: 'Vis klar-beskeden ved indlæsning',
    },
    choices: {
      bar: {
        bar: 'Bjælke {bar}',
        none: 'Ingen',
      },
      hitPoints: {
        average: 'Gennemsnit (som skrevet)',
        roll: 'Slå for hvert token',
      },
      shareJournals: {
        match: 'Del, når statblokken passer',
        name: 'Én karakter pr. navn',
        never: 'En karakter til hvert token',
      },
      rollsTo: {
        gm: 'GM’en',
        public: 'Alle',
      },
      cardStyle: {
        full: 'Fulde',
        compact: 'Kompakte',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Fra',
      },
      profile: {
        none: 'Ingen (kun CGen_-attributter)',
        custom: '{name} (handout)',
      },
    },
    buttons: {
      on: 'Til',
      off: 'Fra',
      menu: 'Menu',
      back: 'Tilbage',
      settings: 'Indstillinger',
      help: 'Kommandoer',
      helpHandout: 'Hjælpe-handout',
      importSelected: 'Importér valgte tokens',
      copyTemplate: 'Tilpas en arkskabelon',
      check: 'Tjek arkskabelonen',
      checkReport: 'Fuld tjekrapport',
      importNamed: 'Importér med et navn',
      importHandout: 'Importér fra et handout',
      update: 'Opdatér valgte karakterer',
      showPlayers: 'Vis for spillerne',
      hideReady: 'Skjul ved indlæsning',
    },
    check: {
      title: 'Tjek af arkskabelon',
      noTemplate:
        'Der er ikke valgt nogen arkskabelon, så kun CGen_-attributterne skrives. De virker med alle ark.',
      template: 'Skabelon: {name} ({count} attributter).',
      missing:
        'Skabelonens handout »{name}« mangler, så importer skriver kun CGen_-attributterne. Vælg en anden skabelon, eller lav handoutet igen.',
      sheets: 'Sammenlignet med {count} karakterer, som CreatureGen ikke har lavet.',
      found: 'De karakterer bruger arket {names}.',
      wrongSheet:
        'Denne skabelon er til arket {name}, men spillets karakterer bruger arket {found}. Vælg skabelonen {found} ({key}) eller en, der bygger på den.',
      couldUse:
        'For at udfylde deres ark ud over CGen_-attributterne skal du vælge skabelonen {name} ({key}).',
      noSheets:
        'Der er ingen andre karakterer at sammenligne med. Lav én karakter med dit ark (en NPC, hvis arket har det), åbn den én gang, og tjek igen.',
      share: '{share} % af skabelonens attributter findes på de karakterer.',
      unseen:
        '{count} attributter findes ikke på nogen af de karakterer: {names}. Et ark laver nogle attributter først, når feltet bruges første gang, men tjek dem for tastefejl eller navne fra et andet ark.',
      formulas:
        'Disse attributter indeholder en arkformel, som en skrevet værdi erstatter: {names}.',
      suggest:
        'Skabelonen {name} ({key}) passer bedre til dette spils ark: {share} % af dens attributter findes der.',
      selectHint:
        'Vælg tokens med statblokke for at se, hvad hvert enkelt ville skrive. Et tjek skriver ingenting.',
      values: '{count} værdier',
      noValues: 'statblok læst; kun CGen_-attributterne ville blive skrevet',
      empty: '{count} tomme (ikke i statblokken)',
      wouldMake: 'en import ville lave en karakter',
      wouldJoin: 'en import ville knytte det til karakteren {name}',
      wouldJoinDiffers:
        'en import ville knytte det til karakteren {name}, hvis statblok er anderledes',
      moreTokens: 'Og {count} tokens mere: se den fulde rapport.',
      skipped: '{count} færdigheder, den mangler, røres ikke',
      changes: 'en opdatering ville ændre {count}',
      sections: {
        problems: 'Bør ses på ({count})',
        template: 'Skabelon',
        sheets: 'Spillets ark',
        tokens: 'Valgte tokens (prøvekørsel)',
      },
      more: 'og {count} mere',
      problems: 'Ting at se på: {count}. Intet blev skrevet.',
      clean: 'Ingen problemer fundet. Intet blev skrevet.',
      footer:
        'Lavet af !creaturegen check. Det er en prøvekørsel: intet på karaktererne blev ændret. Kør det igen for at opdatere dette handout.',
      was: 'var {value}',
      columns: {
        attribute: 'Attribut',
        field: 'Væsenfelt',
        value: 'Værdi',
        status: 'Noter',
      },
      status: {
        ok: 'ny',
        change: 'ændres',
        empty: 'tom',
        skipped: 'røres ikke',
        unseen: 'ikke på spillets ark',
        formula: 'erstatter en arkformel',
      },
    },
    prompts: {
      name: 'Navn til væsenet',
      handout: 'Handoutets navn',
      template: 'Ark at starte fra',
      templateName: 'Navn til din skabelon',
      templateDefault: 'Mit ark',
    },
    abilities: {
      init: 'Init',
      fort: 'Udh',
      ref: 'Ref',
      will: 'Vil',
      attacks: 'Angreb',
      skills: 'Færdigheder',
      spells: 'Besværgelser',
      specials: 'Særlige',
      statblock: 'Statblok',
      describe: 'Beskriv',
    },
    cards: {
      initTitle: '{name}: initiativ',
      init: 'Initiativ',
      fortTitle: '{name}: udholdenhedsslag',
      refTitle: '{name}: refleksslag',
      willTitle: '{name}: viljeslag',
      fort: 'Udh',
      ref: 'Ref',
      will: 'Vil',
      attacksTitle: '{name}: angreb',
      meleeTitle: '{name}: nærkamp',
      rangedTitle: '{name}: afstand',
      melee: 'Nærkamp',
      ranged: 'Afstand',
      maneuvers: 'Kampmanøvrer',
      cmbTitle: '{name}: kampmanøvre',
      cmb: 'CMB',
      cmd: 'CMD',
      bab: 'BAB',
      cr: 'CR',
      xp: 'XP',
      perception: 'Opmærksomhed',
      attack: 'Angreb',
      damage: 'Skade',
      confirm: 'Bekræft kritisk',
      critDamage: 'Kritisk skade (×{multi})',
      threat: '(kritisk trussel)',
      natural1: '(naturlig 1’er)',
      touch: 'berøring',
      flatFooted: 'overrumplet',
      plus: 'plus',
      for: 'skade',
      or: 'eller',
      skillsTitle: '{name}: færdigheder',
      skillTitle: '{name}: {skill}',
      noSkills: 'Ingen færdigheder angivet.',
      racialModifiers: 'Racemodifikatorer',
      abilityChecks: 'Egenskabsslag',
      checkTitle: '{name}: {ability}-slag',
      str: 'Sty',
      dex: 'Smi',
      con: 'Kon',
      int: 'Int',
      wis: 'Vis',
      cha: 'Kar',
      feats: 'Talenter',
      spellsTitle: '{name}: besværgelser',
      cl: 'CL {cl}',
      concentration: 'Koncentration',
      concentrationTitle: '{name}: koncentration',
      clCheck: 'CL-slag',
      clCheckTitle: '{name}: CL-slag',
      specialsTitle: '{name}: særlige evner',
      aura: 'Aura',
      specialAttacks: 'Særlige angreb',
      defensiveAbilities: 'Forsvarsevner',
      dr: 'DR',
      immune: 'Immun',
      resist: 'Modstand',
      sr: 'SR',
      weaknesses: 'Svagheder',
      regeneration: 'Regeneration',
      fastHealing: 'Hurtig heling',
      sq: 'SQ',
      specialAbilities: 'Særlige evner',
      senses: 'Sanser',
      defense: 'Forsvar',
      offense: 'Angreb',
      statistics: 'Statistik',
      ac: 'RK',
      hp: 'lp',
      saves: 'Redningsslag',
      speed: 'Fart',
      space: 'Plads; rækkevidde',
      abilities: 'Egenskaber',
      combat: 'Kamp',
      languages: 'Sprog',
    },
    messages: {
      readyHint:
        'Indsæt en Pathfinder-statblok i et tokens GM-noter, vælg tokenet, og skriv {command}.',
      legacyState:
        'Indstillinger efterladt af CreatureGen 1.32 er fjernet. Kortdesign er nu en indstilling.',
      addedToTurnOrder: 'Tilføjet til turrækkefølgen: {count}.',
      importSummary: 'Lavet eller opdateret: {made}. Mislykkedes: {failed}.',
      importSummaryLinked:
        'Lavet: {made}. Knyttet til en eksisterende karakter: {linked}. Mislykkedes: {failed}.',
      linked: '(knyttet til den eksisterende karakter)',
      linkedDiffers:
        'Dette tokens statblok er anderledes end karakterens, så den blev ikke brugt. For at ændre karakteren skal du redigere statblokken i dens GM-noter og opdatere den.',
      updated: '(opdateret)',
      unnamedToken: 'Unavngivet token',
      legacyDesign:
        'Kortdesign fra 1.32 er væk. Vælg fulde eller kompakte angrebskort i indstillingerne: {command}',
      debugGone: 'Fejlsøgningsloggen fra 1.32 er væk. Problemer skrives i Mod-konsollen.',
      handoutsRebuilt: 'Hjælp- og Kommandopanel-handoutsene blev genopbygget.',
      templateMade:
        'Lavede handoutet »{name}« ud fra skabelonen {sheet} og valgte det i indstillingerne. Fjern kommentartegnet fra de linjer, du vil ændre, og ret dem: senere linjer erstatter tidligere.',
      templateNotes: [
        'Denne skabelon bygger på en indbygget skabelon (extends-linjen nedenfor).',
        'For at ændre, hvor en værdi skrives, kopierer du dens linje ned under extends-linjen uden #, og ændrer attributten.',
        'For at udelade en attribut tilføjer du: skip attribut',
        'En værdi i anførselstegn skrives, som den er: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Ingen størrelse fundet; {size} blev brugt.',
      noName: 'Intet væsennavn fundet.',
      missing: 'Ikke fundet i statblokken: {field}.',
      profileMissing:
        'Arkskabelonens handout for »{name}« blev ikke fundet, så kun CGen_-attributter blev skrevet.',
      profileLines: 'Linjer i arkskabelonen »{name}«, der ikke blev forstået: {lines}',
      pressParse:
        'Pathfinder Community-arket: åbn hver ny karakter, gå til dens NPC-fane, og tryk på »Parse« for at udfylde arket fra statblokfelterne. Lad »Manual Recalc after Parse« være markeret: arkets genberegning regner livspoint ud igen med halve terninger og mister statblokkens total.',
    },
    errors: {
      gmOnly: 'Kun GM’en kan bruge denne kommando.',
      unknownCommand: 'Ukendt kommando: {command}',
      unknownCommandHint: 'Skriv {command} for at se en liste over kommandoer.',
      badSetting: 'Den indstilling eller værdi er ikke gyldig: {key} {value}',
      badSettingHint: 'Åbn indstillingerne med {command}.',
      selectTokens: 'Vælg først ét eller flere tokens.',
      noStatblock: 'Der blev ikke fundet nogen statblok i dets GM-noter.',
      noStatblockHandout: 'Der blev ikke fundet nogen statblok i dets noter eller GM-noter.',
      noHandout: 'Intet handout hedder »{name}«.',
      noTemplate: 'Der er ingen indbygget arkskabelon, der hedder »{name}«. Vælg en af: {sheets}',
      templateExists: 'Handoutet »{name}« findes allerede. Giv din skabelon et andet navn.',
      handoutName: 'Angiv handoutets navn efter --from-handout.',
      noPlayer: 'Ingen spiller hedder »{name}«.',
      notLinked: 'Tokenet repræsenterer ikke en karakter.',
      notCreatureGen: 'Karakteren blev ikke lavet af CreatureGen.',
      noCharacter: 'Den karakter findes ikke længere.',
      notYours: 'Du styrer ikke det væsen.',
      noCreatureData: 'Denne karakter har ingen CreatureGen 2-data.',
      noCreatureDataHint: 'Vælg dens token, og skriv {command} for at genopbygge den.',
      unknownAction: 'Ukendt væsenhandling: {action}',
      noSuchAttack: 'Det angreb findes ikke på dette væsen.',
      noFlavour: 'Dette væsen har ingen beskrivelse.',
    },
    help: {
      import:
        'Importerer statblokken i hvert valgt tokens GM-noter: laver en karakter og sætter tokenet op. Uden noget valgt vises menuen.',
      name: 'Giver den nye karakter dette navn (kun ét token).',
      player:
        'Laver væsenet til denne spiller: det kommer i spillerens journal, og spilleren styrer det.',
      fromHandout: 'Importerer statblokken i et handout. Et valgt token sættes også op til det.',
      update:
        'Genopbygger de valgte tokens karakterer ud fra deres redigerede statblokke og beholder hver karakters navn, links og dine egne evner.',
      menu: 'Viser menuen.',
      config: 'Viser indstillingerne eller ændrer én.',
      template:
        'Kopierer en indbygget arkskabelon (pf1-roll20 eller pf1-community) til et handout, du kan ændre, og vælger den i indstillingerne.',
      check:
        'Tjekker arkskabelonen uden at skrive noget: mod spillets egne karakterer og, for valgte tokens, de værdier, deres statblokke ville skrive. Den fulde rapport kommer i handoutet »CreatureGen - Check«.',
      deck: 'Genopbygger Hjælp- og Kommandopanel-handoutsene.',
      help: 'Viser denne liste.',
      act: 'Kommandoen, som et væsens evner kører. Du behøver ikke skrive den.',
    },
    deck: {
      importTitle: 'Import',
      importDesc: 'Vælg tokens med en statblok i deres GM-noter.',
      updateTitle: 'Opdatér',
      updateDesc: 'Vælg tokens, hvis karakterers statblokke du har redigeret.',
      templatesTitle: 'Arkskabeloner',
      templatesDesc:
        'Kopiér en indbygget skabelon for at ændre den, eller tjek den valgte uden at skrive noget.',
      menuTitle: 'Menu og indstillinger',
      menuDesc: 'Menuen, indstillingerne og kommandolisten.',
      footer: 'Alt er forklaret i handoutet »{help}«.',
    },
    handout: {
      subtitle: 'Pathfinder-statblokke til kampklare tokens • v{version}',
      intro:
        'CreatureGen læser en Pathfinder-statblok (første udgave), laver en karakter med dens attributter og evner og sætter dens token op: navn, livspoint, rustningsklasse, størrelse og syn.',
      quickStart: {
        title: 'Kom hurtigt i gang',
        steps: [
          'Kopiér en statblok fra Archives of Nethys, en PDF eller Hero Lab, fra navnelinjen og ned.',
          'Læg et token på kortet, åbn dets indstillinger, og indsæt statblokken i dets GM-noter.',
          'Vælg tokenet, og skriv !creaturegen.',
          'Brug tokenets evner: Init, Udh, Ref, Vil, Angreb, Færdigheder, Besværgelser og Særlige.',
        ],
        shared:
          'Vælg flere tokens for at importere dem alle på én gang. Tokens for det samme væsen deler én karakter, og hvert token beholder sine egne livspoint. Når en delt karakter opdateres, ændres den for alle dens tokens. Indstillingen Tokens med samme navn bestemmer, hvordan karakterer deles.',
      },
      statblocks: {
        title: 'Statblokke',
        items: [
          'Statblokken skal starte med navnelinjen og dens CR, for eksempel »Troll CR 5«. Tekst over navnelinjen gemmes som væsenets beskrivelse.',
          'Layouts fra Archives of Nethys, d20pfsrd, Paizos PDF’er og Hero Lab kan læses, med store eller små bogstaver (DEFENSE eller Defense).',
          'Linjer, som en PDF eller Hero Lab har brudt, sættes sammen igen.',
          'GM-noter kan være almindelig tekst, formateret tekst eller formateret som kode.',
          'En statblok kan også komme fra et handout: !creaturegen --from-handout efterfulgt af dets navn læser handoutets noter eller ellers dets GM-noter.',
        ],
      },
      commands: {
        title: 'Kommandoer',
        command: 'Kommando',
        does: 'Hvad den gør',
      },
      abilities: {
        title: 'Væsenets evner',
        intro:
          'Hver evne er en kort Mod-kommando, der angiver karakteren ved dens ID, så det er sikkert at omdøbe karakteren. Mod’en slår terningerne og tegner kortet.',
        items: [
          'Init slår initiativ og tilføjer de valgte tokens til turrækkefølgen.',
          'Udh, Ref og Vil slår redningsslag og viser eventuelle betingede bonusser nedenunder.',
          'Angreb viser hver angrebsmulighed. Vælger du en, slås alle dens angreb med skade, kritiske trusler, bekræftelsesslag og kritisk skade.',
          'Færdigheder viser færdighederne og egenskabsslagene og linker talenterne til reglerne.',
          'Besværgelser viser hver besværgelsesblok med regellinks og DC, samt koncentrations- og CL-slag.',
          'Særlige viser auraer, særlige angreb, forsvar og egenskaber samt teksten til hver særlig evne.',
          'Statblok viser et resumé; Beskriv viser beskrivelsen for alle.',
        ],
      },
      settings: {
        title: 'Indstillinger',
        setting: 'Indstilling',
        default: 'Standard',
        does: 'Hvad den gør',
        rows: {
          language: 'Sprog til kort, evnenavne og handouts.',
          hpBar: 'Bjælken, der viser livspoint, eller ingen.',
          acBar: 'Bjælken, der viser rustningsklasse, eller ingen.',
          hitPoints:
            'Brug statblokkens livspoint, eller slå dem for hvert token, også tokens der senere trækkes ud fra journalen.',
          playersSeeHp: 'Lader spillerne se bjælken med livspoint.',
          showName: 'Viser væsenets navn under dets token.',
          resize: 'Tilpasser tokenets størrelse efter væsenets plads eller størrelse.',
          vision:
            'Giver tokenet syn, med mørkesyn ud fra dets sanser. Tusmørkesyn sætter dets lysmultiplikator til 200 %, så det ser dobbelt så langt i alt lys.',
          defaultToken: 'Gemmer tokenet som karakterens standardtoken.',
          shareJournals:
            'Om tokens for det samme væsen deler én karakter. match: når navnet og statblokken passer. name: én karakter pr. navn; den første karakter beholdes, og et token med en anden statblok sættes op ud fra den. never: en karakter til hvert token.',
          rollsTo: 'Om slag hviskes til GM’en eller vises for alle.',
          cardStyle: 'Fulde angrebskort eller én linje pr. angreb.',
          critConfirm: 'Slår en bekræftelse ved en kritisk trussel.',
          links: 'Hvor navne på besværgelser, talenter og færdigheder linker hen.',
          profile:
            'Hvilket karakterarks egne felter der også skal udfyldes: en indbygget skabelon eller dit eget skabelon-handout.',
          showReadyMessage:
            'Hvisk et lille kort med knapperne Menu, Hjælp og Indstillinger til GM’en, hver gang API-sandkassen starter.',
        },
      },
      profiles: {
        title: 'Arkskabeloner',
        intro:
          'CreatureGen skriver altid sine CGen_-attributter, som dens evner bruger med ethvert ark. En arkskabelon udfylder også et karakterarks egne felter. Vælg en under Arkskabelon i indstillingerne:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): udfylder NPC-arket direkte og markerer karakteren som NPC.',
          'Pathfinder Community (pf1-community): udfylder NPC’ens importfelter til statblokken. Åbn karakterens NPC-fane, og tryk på »Parse« for at regne totalerne ud. CreatureGen markerer »Manual Recalc after Parse«, fordi arkets genberegning regner livspoint ud igen med halve terninger og mister statblokkens total. Trykker du senere på arkets egen »Recalc«-knap, sker det samme.',
        ],
        custom:
          'For at ændre en skabelon eller udfylde et andet ark laver du din egen: tryk på Tilpas en arkskabelon i menuen, eller skriv !creaturegen template pf1-roll20 Mit ark. Det laver et handout, der hedder »{prefix}« efterfulgt af dens navn. Hver linje er et væsenfelt, et lighedstegn og arkets attribut:',
        rules:
          'Tilføj |max for at skrive en attributs maksimum. En værdi i anførselstegn skrives, som den er. »extends« på første linje starter fra en indbygget skabelon, og en senere linje for samme attribut erstatter en tidligere. »skip« udelader en attribut. skill:Stealth er én færdigheds bonus; en færdighed, som væsenet ikke har, lades urørt. Linjer, der starter med #, er noter.',
        check:
          'For at teste en skabelon før import skal du trykke på Tjek arkskabelonen i menuen eller skrive !creaturegen check. Det skriver ingenting. Det sammenligner skabelonen med attributterne på karakterer, som CreatureGen ikke har lavet, og påpeger navne, som ingen af dem har, felter, som arket regner ud med en formel, og en indbygget skabelon, der passer bedre. Vælg tokens først for at se hver værdi, deres statblokke ville skrive, og hvad en opdatering ville ændre.',
        fields: 'Væsenfelter:',
      },
      languages: {
        title: 'Sprog',
        body: 'Vælg sproget med {command} <kode>.',
        switch: 'Klik på en kode for at skifte til det sprog.',
        colCode: 'Kode',
        colName: 'Sprog',
        colNative: 'Eget navn',
      },
      upgrading: {
        title: 'Opgradering fra 1.32',
        items: [
          'Karakterer lavet af 1.32 beholder deres CGen_-attributter, så makroer, der bruger dem, virker stadig.',
          'Vælg et 1.32-token, og skriv !creaturegen --update for at erstatte dets gamle evner med de nye. Evner, du selv har tilføjet, bevares.',
          'De gamle tilvalg virker stadig: -name, -player og -help. -set-design og -set-attack henviser nu til indstillingerne.',
          'cgen_tmp.js og cgen_confirm.js er ikke længere nødvendige: bekræftelse af kritiske træffere er indbygget.',
        ],
      },
      troubleshooting: {
        title: 'Fejlfinding',
        items: [
          'Der blev ikke fundet nogen statblok: GM-noterne skal starte med væsenets navnelinje og CR. Tjek, at den indsatte tekst har beholdt sine linjeskift.',
          'Et afsnit mangler på kortene: statblokken bruger måske en overskrift, som CreatureGen ikke kender. Vælg tokenet, og kør !creaturegen check for at se, hvad der blev læst.',
          'Arkets egne felter forbliver tomme: vælg en arkskabelon i indstillingerne, og opdatér derefter karakteren med !creaturegen --update. Kør !creaturegen check for at sammenligne skabelonen med arkene i dit spil.',
          'Totalerne på Pathfinder Community-arket er forkerte: tryk på »Parse« på NPC-fanen med »Manual Recalc after Parse« markeret.',
        ],
      },
      credits: {
        title: 'Tak til',
        original: 'Skrevet af',
        maintainer: 'Version 2 af',
        fixes: 'Senere rettelser af Dan Power (CGen_-præfikset, 2016) og Riley D. (2017).',
        ogl: 'Pathfinder-statblokke er Open Game Content under Open Game Licence; Pathfinder er et varemærke tilhørende Paizo Inc.',
      },
      footer: 'Knapperne findes i handoutet »{deck}«.',
    },
  };

  var localeNl = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Instellingen',
      help: 'CreatureGen - Commando’s',
      import: 'CreatureGen - Import',
    },
    ready: {
      body: 'CreatureGen {version} is klaar.',
      hint: 'Zet "{setting}" aan bij Instellingen om elke keer dat de API-sandbox start een korte klaar-kaart te zien.',
    },
    menu: {
      intro:
        'Plak een Pathfinder-statblok in de GM-notities van een token, selecteer de token en importeer hem.',
      version: 'Versie {version}',
      settingsTitle: 'Instellingen en hulp',
    },
    sections: {
      general: 'Algemeen',
      token: 'Tokens',
      cards: 'Worpen en kaarten',
    },
    settings: {
      language: 'Taal',
      hpBar: 'Balk voor levenspunten',
      acBar: 'Balk voor pantserklasse',
      hitPoints: 'Levenspunten',
      playersSeeHp: 'Spelers zien levenspunten',
      showName: 'Naam van token tonen',
      resize: 'Tokens op wezengrootte',
      vision: 'Tokens zicht geven',
      defaultToken: 'Standaardtoken instellen',
      shareJournals: 'Tokens met dezelfde naam',
      rollsTo: 'Worpen gaan naar',
      cardStyle: 'Aanvalskaarten',
      critConfirm: 'Kritieke bevestigingen werpen',
      links: 'Regellinks',
      profile: 'Bladsjabloon',
      showReadyMessage: 'Klaar-bericht tonen bij laden',
    },
    choices: {
      bar: {
        bar: 'Balk {bar}',
        none: 'Geen',
      },
      hitPoints: {
        average: 'Gemiddeld (zoals geschreven)',
        roll: 'Werpen per token',
      },
      shareJournals: {
        match: 'Delen als het statblok overeenkomt',
        name: 'Eén personage per naam',
        never: 'Een personage voor elke token',
      },
      rollsTo: {
        gm: 'De GM',
        public: 'Iedereen',
      },
      cardStyle: {
        full: 'Volledig',
        compact: 'Compact',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Uit',
      },
      profile: {
        none: 'Geen (alleen CGen_-attributen)',
        custom: '{name} (handout)',
      },
    },
    buttons: {
      on: 'Aan',
      off: 'Uit',
      menu: 'Menu',
      back: 'Terug',
      settings: 'Instellingen',
      help: 'Commando’s',
      helpHandout: 'Help-handout',
      importSelected: 'Geselecteerde tokens importeren',
      copyTemplate: 'Bladsjabloon aanpassen',
      check: 'Bladsjabloon controleren',
      checkReport: 'Volledig controlerapport',
      importNamed: 'Importeren met een naam',
      importHandout: 'Importeren uit een handout',
      update: 'Geselecteerde personages bijwerken',
      showPlayers: 'Aan spelers tonen',
      hideReady: 'Verbergen bij laden',
    },
    check: {
      title: 'Controle van het bladsjabloon',
      noTemplate:
        'Er is geen bladsjabloon gekozen, dus alleen de CGen_-attributen worden geschreven. Die werken met elk blad.',
      template: 'Sjabloon: {name} ({count} attributen).',
      missing:
        'De sjabloonhandout ‘{name}’ ontbreekt, dus imports schrijven alleen de CGen_-attributen. Kies een ander sjabloon of maak de handout opnieuw.',
      sheets: 'Vergeleken met {count} personages die CreatureGen niet heeft gemaakt.',
      found: 'Die personages gebruiken het blad {names}.',
      wrongSheet:
        'Dit sjabloon is voor het blad {name}, maar de personages in dit spel gebruiken het blad {found}. Kies het sjabloon {found} ({key}) of een sjabloon dat erop gebaseerd is.',
      couldUse:
        'Kies het sjabloon {name} ({key}) om naast de CGen_-attributen ook hun blad in te vullen.',
      noSheets:
        'Er zijn geen andere personages om mee te vergelijken. Maak één personage met je blad (een NPC als het blad dat heeft), open het één keer en controleer opnieuw.',
      share: '{share}% van de attributen van het sjabloon staat op die personages.',
      unseen:
        '{count} attributen staan op geen van die personages: {names}. Een blad maakt sommige attributen pas aan als het veld voor het eerst wordt gebruikt, maar controleer ze op typefouten of namen van een ander blad.',
      formulas:
        'Deze attributen bevatten een bladformule, die door een geschreven waarde wordt vervangen: {names}.',
      suggest:
        'Het sjabloon {name} ({key}) past beter bij de bladen in dit spel: {share}% van de attributen staat daar.',
      selectHint:
        'Selecteer tokens met statblokken om te zien wat elk zou schrijven. Een controle schrijft niets.',
      values: '{count} waarden',
      noValues: 'statblok gelezen; alleen de CGen_-attributen zouden worden geschreven',
      empty: '{count} leeg (niet in het statblok)',
      wouldMake: 'een import zou een personage maken',
      wouldJoin: 'een import zou hem koppelen aan het personage {name}',
      wouldJoinDiffers:
        'een import zou hem koppelen aan het personage {name}, waarvan het statblok afwijkt',
      moreTokens: 'En nog {count} tokens: zie het volledige rapport.',
      skipped: '{count} ontbrekende vaardigheden ongemoeid gelaten',
      changes: 'een update zou er {count} wijzigen',
      sections: {
        problems: 'Nakijken ({count})',
        template: 'Sjabloon',
        sheets: 'De bladen in dit spel',
        tokens: 'Geselecteerde tokens (proefrun)',
      },
      more: 'en nog {count}',
      problems: 'Na te kijken: {count}. Er is niets geschreven.',
      clean: 'Geen problemen gevonden. Er is niets geschreven.',
      footer:
        'Gemaakt door !creaturegen check. Dit is een proefrun: er is niets aan de personages gewijzigd. Voer het opnieuw uit om deze handout te vernieuwen.',
      was: 'was {value}',
      columns: {
        attribute: 'Attribuut',
        field: 'Wezenveld',
        value: 'Waarde',
        status: 'Opmerkingen',
      },
      status: {
        ok: 'nieuw',
        change: 'wijzigt',
        empty: 'leeg',
        skipped: 'ongemoeid',
        unseen: 'niet op de bladen in dit spel',
        formula: 'vervangt een bladformule',
      },
    },
    prompts: {
      name: 'Naam voor het wezen',
      handout: 'Naam van de handout',
      template: 'Blad om mee te beginnen',
      templateName: 'Naam voor je sjabloon',
      templateDefault: 'Mijn blad',
    },
    abilities: {
      init: 'Init',
      fort: 'Taai',
      ref: 'Refl',
      will: 'Wil',
      attacks: 'Aanvallen',
      skills: 'Vaardigheden',
      spells: 'Spreuken',
      specials: 'Speciaal',
      statblock: 'Statblok',
      describe: 'Beschrijf',
    },
    cards: {
      initTitle: '{name}: initiatief',
      init: 'Initiatief',
      fortTitle: '{name}: taaiheidsworp',
      refTitle: '{name}: reflexworp',
      willTitle: '{name}: wilsworp',
      fort: 'Taai',
      ref: 'Refl',
      will: 'Wil',
      attacksTitle: '{name}: aanvallen',
      meleeTitle: '{name}: melee',
      rangedTitle: '{name}: afstand',
      melee: 'Melee',
      ranged: 'Afstand',
      maneuvers: 'Gevechtsmanoeuvres',
      cmbTitle: '{name}: gevechtsmanoeuvre',
      cmb: 'CMB',
      cmd: 'CMD',
      bab: 'BAB',
      cr: 'CR',
      xp: 'XP',
      perception: 'Waarneming',
      attack: 'Aanval',
      damage: 'Schade',
      confirm: 'Kritiek bevestigen',
      critDamage: 'Kritieke schade (×{multi})',
      threat: '(kritieke dreiging)',
      natural1: '(natuurlijke 1)',
      touch: 'aanraking',
      flatFooted: 'overrompeld',
      plus: 'plus',
      for: 'schade',
      or: 'of',
      skillsTitle: '{name}: vaardigheden',
      skillTitle: '{name}: {skill}',
      noSkills: 'Geen vaardigheden vermeld.',
      racialModifiers: 'Volksmodificatoren',
      abilityChecks: 'Eigenschapsproeven',
      checkTitle: '{name}: {ability}-proef',
      str: 'Kra',
      dex: 'Beh',
      con: 'Ges',
      int: 'Int',
      wis: 'Wij',
      cha: 'Cha',
      feats: 'Talenten',
      spellsTitle: '{name}: spreuken',
      cl: 'CL {cl}',
      concentration: 'Concentratie',
      concentrationTitle: '{name}: concentratie',
      clCheck: 'Casterlevelproef',
      clCheckTitle: '{name}: casterlevelproef',
      specialsTitle: '{name}: speciale vermogens',
      aura: 'Aura',
      specialAttacks: 'Speciale aanvallen',
      defensiveAbilities: 'Verdedigende vermogens',
      dr: 'DR',
      immune: 'Immuun',
      resist: 'Weerstand',
      sr: 'SR',
      weaknesses: 'Zwakheden',
      regeneration: 'Regeneratie',
      fastHealing: 'Snelle genezing',
      sq: 'SQ',
      specialAbilities: 'Speciale vermogens',
      senses: 'Zintuigen',
      defense: 'Verdediging',
      offense: 'Aanval',
      statistics: 'Statistieken',
      ac: 'PK',
      hp: 'lp',
      saves: 'Reddingsworpen',
      speed: 'Snelheid',
      space: 'Ruimte; bereik',
      abilities: 'Eigenschappen',
      combat: 'Gevecht',
      languages: 'Talen',
    },
    messages: {
      readyHint:
        'Plak een Pathfinder-statblok in de GM-notities van een token, selecteer de token en typ {command}.',
      legacyState:
        'Instellingen van CreatureGen 1.32 zijn verwijderd. Kaartontwerpen zijn nu een instelling.',
      addedToTurnOrder: 'Toegevoegd aan de beurtvolgorde: {count}.',
      importSummary: 'Gemaakt of bijgewerkt: {made}. Mislukt: {failed}.',
      importSummaryLinked:
        'Gemaakt: {made}. Gekoppeld aan een bestaand personage: {linked}. Mislukt: {failed}.',
      linked: '(gekoppeld aan het bestaande personage)',
      linkedDiffers:
        'Het statblok van deze token wijkt af van dat van het personage en is daarom niet gebruikt. Om het personage te wijzigen, bewerk je het statblok in de GM-notities ervan en werk je het bij.',
      updated: '(bijgewerkt)',
      unnamedToken: 'Naamloze token',
      legacyDesign:
        'Kaartontwerpen uit 1.32 zijn verdwenen. Kies volledige of compacte aanvalskaarten in de instellingen: {command}',
      debugGone:
        'Het debuglogboek uit 1.32 is verdwenen. Problemen worden naar de Mod-console geschreven.',
      handoutsRebuilt: 'De handouts Help en Command Deck zijn opnieuw opgebouwd.',
      templateMade:
        'De handout ‘{name}’ is gemaakt op basis van het sjabloon {sheet} en gekozen in de instellingen. Haal het commentaarteken weg bij de regels die je wilt en pas ze aan: latere regels vervangen eerdere.',
      templateNotes: [
        'Dit sjabloon begint bij een ingebouwd sjabloon (de extends-regel hieronder).',
        'Om te wijzigen waar een waarde terechtkomt, kopieer je de regel zonder # onder de extends-regel en wijzig je het attribuut.',
        'Om een attribuut weg te laten, voeg je toe: skip attribuut',
        'Een waarde tussen aanhalingstekens wordt letterlijk geschreven: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Geen grootte gevonden; {size} is gebruikt.',
      noName: 'Geen naam van het wezen gevonden.',
      missing: 'Niet gevonden in het statblok: {field}.',
      profileMissing:
        'De bladsjabloonhandout voor ‘{name}’ is niet gevonden, dus alleen CGen_-attributen zijn geschreven.',
      profileLines: 'Regels in het bladsjabloon ‘{name}’ die niet begrepen werden: {lines}',
      pressParse:
        'Pathfinder Community-blad: open elk nieuw personage, ga naar het tabblad NPC en druk op ‘Parse’ om het blad in te vullen vanuit de statblokvelden. Laat ‘Manual Recalc after Parse’ aangevinkt: de herberekening van het blad berekent de levenspunten opnieuw met halve dobbelstenen en verliest het totaal uit het statblok.',
    },
    errors: {
      gmOnly: 'Alleen de GM kan dit commando gebruiken.',
      unknownCommand: 'Onbekend commando: {command}',
      unknownCommandHint: 'Typ {command} voor een lijst met commando’s.',
      badSetting: 'Die instelling of waarde is niet geldig: {key} {value}',
      badSettingHint: 'Open de instellingen met {command}.',
      selectTokens: 'Selecteer eerst een of meer tokens.',
      noStatblock: 'Er is geen statblok gevonden in de GM-notities.',
      noStatblockHandout: 'Er is geen statblok gevonden in de notities of GM-notities.',
      noHandout: 'Er is geen handout met de naam ‘{name}’.',
      noTemplate: 'Er is geen ingebouwd bladsjabloon met de naam ‘{name}’. Kies een van: {sheets}',
      templateExists: 'De handout ‘{name}’ bestaat al. Geef je sjabloon een andere naam.',
      handoutName: 'Geef de naam van de handout op na --from-handout.',
      noPlayer: 'Er is geen speler met de naam ‘{name}’.',
      notLinked: 'De token vertegenwoordigt geen personage.',
      notCreatureGen: 'Het personage is niet door CreatureGen gemaakt.',
      noCharacter: 'Dat personage bestaat niet meer.',
      notYours: 'Je bestuurt dat wezen niet.',
      noCreatureData: 'Dit personage heeft geen CreatureGen 2-gegevens.',
      noCreatureDataHint: 'Selecteer de token en typ {command} om het opnieuw op te bouwen.',
      unknownAction: 'Onbekende wezenactie: {action}',
      noSuchAttack: 'Die aanval staat niet op dit wezen.',
      noFlavour: 'Dit wezen heeft geen beschrijving.',
    },
    help: {
      import:
        'Importeert het statblok in de GM-notities van elke geselecteerde token: maakt een personage en richt de token in. Zonder selectie toont het het menu.',
      name: 'Geeft het nieuwe personage deze naam (slechts één token).',
      player:
        'Maakt het wezen voor deze speler: het komt in diens journal en de speler bestuurt het.',
      fromHandout:
        'Importeert het statblok in een handout. Een geselecteerde token wordt er ook voor ingericht.',
      update:
        'Bouwt de personages van de geselecteerde tokens opnieuw op uit hun bewerkte statblokken en behoudt de naam, links en je eigen vermogens van elk personage.',
      menu: 'Toont het menu.',
      config: 'Toont de instellingen of wijzigt er een.',
      template:
        'Kopieert een ingebouwd bladsjabloon (pf1-roll20 of pf1-community) naar een handout die je kunt aanpassen en kiest het in de instellingen.',
      check:
        'Controleert het bladsjabloon zonder iets te schrijven: tegen de eigen personages in het spel en, voor geselecteerde tokens, de waarden die hun statblokken zouden schrijven. Het volledige rapport komt in de handout ‘CreatureGen - Check’.',
      deck: 'Bouwt de handouts Help en Command Deck opnieuw op.',
      help: 'Toont deze lijst.',
      act: 'Wat de vermogens van een wezen uitvoeren. Je hoeft het niet te typen.',
    },
    deck: {
      importTitle: 'Importeren',
      importDesc: 'Selecteer tokens met een statblok in hun GM-notities.',
      updateTitle: 'Bijwerken',
      updateDesc: 'Selecteer tokens waarvan je het statblok van het personage hebt bewerkt.',
      templatesTitle: 'Bladsjablonen',
      templatesDesc:
        'Kopieer een ingebouwd sjabloon om het aan te passen, of controleer het gekozen sjabloon zonder iets te schrijven.',
      menuTitle: 'Menu en instellingen',
      menuDesc: 'Het menu, de instellingen en de lijst met commando’s.',
      footer: 'Alles wordt uitgelegd in de handout ‘{help}’.',
    },
    handout: {
      subtitle: 'Pathfinder-statblokken naar gevechtsklare tokens • v{version}',
      intro:
        'CreatureGen leest een Pathfinder-statblok (eerste editie), maakt een personage met de attributen en vermogens ervan en richt de token in: naam, levenspunten, pantserklasse, grootte en zicht.',
      quickStart: {
        title: 'Snel aan de slag',
        steps: [
          'Kopieer een statblok uit de Archives of Nethys, een pdf of Hero Lab, vanaf de naamregel naar beneden.',
          'Zet een token op de kaart, open de instellingen ervan en plak het statblok in de GM-notities.',
          'Selecteer de token en typ !creaturegen.',
          'Gebruik de vermogens van de token: Init, Taai, Refl, Wil, Aanvallen, Vaardigheden, Spreuken en Speciaal.',
        ],
        shared:
          'Selecteer meerdere tokens om ze allemaal tegelijk te importeren. Tokens voor hetzelfde wezen delen één personage, en elke token houdt zijn eigen levenspunten. Als je een gedeeld personage bijwerkt, verandert het voor al zijn tokens. De instelling Tokens met dezelfde naam bepaalt hoe personages worden gedeeld.',
      },
      statblocks: {
        title: 'Statblokken',
        items: [
          'Het statblok moet beginnen met de naamregel en de CR, bijvoorbeeld ‘Troll CR 5’. Tekst boven de naamregel wordt bewaard als beschrijving van het wezen.',
          'Opmaak uit de Archives of Nethys, d20pfsrd, pdf’s van Paizo en Hero Lab wordt gelezen, in hoofd- of kleine letters (DEFENSE of Defense).',
          'Regels die door een pdf of Hero Lab zijn afgebroken, worden weer samengevoegd.',
          'GM-notities kunnen platte tekst, opgemaakte tekst of als code opgemaakte tekst zijn.',
          'Een statblok kan ook uit een handout komen: !creaturegen --from-handout gevolgd door de naam leest de notities van de handout, of anders de GM-notities.',
        ],
      },
      commands: {
        title: 'Commando’s',
        command: 'Commando',
        does: 'Wat het doet',
      },
      abilities: {
        title: 'De vermogens van het wezen',
        intro:
          'Elk vermogen is een kort Mod-commando dat het personage aanwijst met zijn ID, dus het personage een andere naam geven is veilig. De Mod werpt de dobbelstenen en tekent de kaart.',
        items: [
          'Init werpt initiatief en voegt de geselecteerde tokens toe aan de beurtvolgorde.',
          'Taai, Refl en Wil werpen reddingsworpen, met eventuele voorwaardelijke bonussen eronder.',
          'Aanvallen toont elke aanvalsoptie. Kies er een en elke aanval erin wordt geworpen, met schade, kritieke dreigingen, bevestigingsworpen en kritieke schade.',
          'Vaardigheden toont de vaardigheden en eigenschapsproeven en linkt de talenten naar de regels.',
          'Spreuken toont elk spreukblok met regellinks en DC’s, met concentratie- en casterlevelproeven.',
          'Speciaal toont aura’s, speciale aanvallen, verdedigingen en bijzondere eigenschappen, en de tekst van elk speciaal vermogen.',
          'Statblok toont een samenvatting; Beschrijf toont de beschrijving aan iedereen.',
        ],
      },
      settings: {
        title: 'Instellingen',
        setting: 'Instelling',
        default: 'Standaard',
        does: 'Wat het doet',
        rows: {
          language: 'Taal voor kaarten, namen van vermogens en handouts.',
          hpBar: 'De balk die levenspunten toont, of geen.',
          acBar: 'De balk die pantserklasse toont, of geen.',
          hitPoints:
            'Gebruik de levenspunten uit het statblok, of werp ze per token, ook voor tokens die later uit de journal worden gesleept.',
          playersSeeHp: 'Laat spelers de levenspuntenbalk zien.',
          showName: 'Toont de naam van het wezen onder de token.',
          resize:
            'Bepaalt de grootte van de token op basis van de ruimte of grootte van het wezen.',
          vision:
            'Geeft de token zicht, met duisterzicht uit de zintuigen. Schemerzicht zet de lichtvermenigvuldiger op 200%, zodat de token bij elk licht twee keer zo ver ziet.',
          defaultToken: 'Slaat de token op als standaardtoken van het personage.',
          shareJournals:
            'Of tokens voor hetzelfde wezen één personage delen. match: als de naam en het statblok overeenkomen. name: één personage per naam; het eerste personage blijft behouden, en een token met een ander statblok wordt op basis daarvan ingericht. never: een personage voor elke token.',
          rollsTo: 'Of worpen naar de GM worden gefluisterd of aan iedereen worden getoond.',
          cardStyle: 'Volledige aanvalskaarten, of één regel per aanval.',
          critConfirm: 'Werpt een bevestiging bij een kritieke dreiging.',
          links: 'Waarheen namen van spreuken, talenten en vaardigheden linken.',
          profile:
            'Welk personageblad ook eigen velden ingevuld krijgt: een ingebouwd sjabloon, of je eigen sjabloonhandout.',
          showReadyMessage:
            'Fluistert de GM elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
        },
      },
      profiles: {
        title: 'Bladsjablonen',
        intro:
          'CreatureGen schrijft altijd zijn CGen_-attributen, die zijn vermogens met elk blad gebruiken. Een bladsjabloon vult ook de eigen velden van een personageblad in. Kies er een onder Bladsjabloon in de instellingen:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): vult het NPC-blad direct in en markeert het personage als NPC.',
          'Pathfinder Community (pf1-community): vult de importvelden voor het statblok van de NPC in. Open het tabblad NPC van het personage en druk op ‘Parse’ om de totalen te berekenen. CreatureGen vinkt ‘Manual Recalc after Parse’ aan, omdat de herberekening van het blad de levenspunten opnieuw berekent met halve dobbelstenen en het totaal uit het statblok verliest. Later op de eigen knop ‘Recalc’ van het blad drukken doet hetzelfde.',
        ],
        custom:
          'Om een sjabloon te wijzigen of een ander blad in te vullen, maak je je eigen sjabloon: druk op Bladsjabloon aanpassen in het menu, of typ !creaturegen template pf1-roll20 Mijn blad. Dat maakt een handout met de naam ‘{prefix}’ gevolgd door de naam. Elke regel bestaat uit een wezenveld, een isgelijkteken en het attribuut van het blad:',
        rules:
          'Voeg |max toe om het maximum van een attribuut te schrijven. Een waarde tussen aanhalingstekens wordt letterlijk geschreven. ‘extends’ op de eerste regel begint bij een ingebouwd sjabloon, en een latere regel voor hetzelfde attribuut vervangt een eerdere. ‘skip’ laat een attribuut weg. skill:Stealth is de bonus van één vaardigheid; een vaardigheid die het wezen niet heeft, blijft ongemoeid. Regels die met # beginnen zijn opmerkingen.',
        check:
          'Om een sjabloon te testen voor je importeert, druk je op Bladsjabloon controleren in het menu, of typ je !creaturegen check. Er wordt niets geschreven. Het sjabloon wordt vergeleken met de attributen op personages die CreatureGen niet heeft gemaakt, en je ziet namen die geen van hen heeft, velden die het blad met een formule berekent en een ingebouwd sjabloon dat beter past. Selecteer eerst tokens om elke waarde te zien die hun statblokken zouden schrijven, en wat een update zou wijzigen.',
        fields: 'Wezenvelden:',
      },
      languages: {
        title: 'Talen',
        body: 'Kies de taal met {command} <code>.',
        switch: 'Klik op een code om naar die taal over te schakelen.',
        colCode: 'Code',
        colName: 'Taal',
        colNative: 'Eigen naam',
      },
      upgrading: {
        title: 'Upgraden vanaf 1.32',
        items: [
          'Personages gemaakt door 1.32 behouden hun CGen_-attributen, dus macro’s die ze gebruiken werken nog steeds.',
          'Selecteer een token uit 1.32 en typ !creaturegen --update om de oude vermogens te vervangen door de nieuwe. Vermogens die je zelf hebt toegevoegd, blijven behouden.',
          'De oude opties werken nog steeds: -name, -player en -help. -set-design en -set-attack verwijzen nu naar de instellingen.',
          'cgen_tmp.js en cgen_confirm.js zijn niet meer nodig: kritieke bevestiging is ingebouwd.',
        ],
      },
      troubleshooting: {
        title: 'Problemen oplossen',
        items: [
          'Er is geen statblok gevonden: de GM-notities moeten beginnen met de naamregel en CR van het wezen. Controleer of het plakken de regeleinden heeft behouden.',
          'Er ontbreekt een onderdeel op de kaarten: het statblok gebruikt misschien een kop die CreatureGen niet kent. Selecteer de token en voer !creaturegen check uit om te zien wat er is gelezen.',
          'De eigen velden van het blad blijven leeg: kies een bladsjabloon in de instellingen en werk het personage daarna bij met !creaturegen --update. Voer !creaturegen check uit om het sjabloon te vergelijken met de bladen in je spel.',
          'De totalen op het Pathfinder Community-blad kloppen niet: druk op ‘Parse’ op het tabblad NPC met ‘Manual Recalc after Parse’ aangevinkt.',
        ],
      },
      credits: {
        title: 'Credits',
        original: 'Geschreven door',
        maintainer: 'Versie 2 door',
        fixes: 'Latere correcties door Dan Power (het voorvoegsel CGen_, 2016) en Riley D. (2017).',
        ogl: 'Pathfinder-statblokken zijn Open Game Content onder de Open Game Licence; Pathfinder is een handelsmerk van Paizo Inc.',
      },
      footer: 'De knoppen staan in de handout ‘{deck}’.',
    },
  };

  var localeEnUS = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Settings',
      help: 'CreatureGen - Commands',
      import: 'CreatureGen - Import',
    },
    ready: {
      body: 'CreatureGen {version} is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    menu: {
      intro:
        'Paste a Pathfinder statblock into a token’s GM notes, select the token, then import it.',
      version: 'Version {version}',
      settingsTitle: 'Settings and help',
    },
    sections: {
      general: 'General',
      token: 'Tokens',
      cards: 'Rolls and cards',
    },
    settings: {
      language: 'Language',
      hpBar: 'Hit points bar',
      acBar: 'Armour Class bar',
      hitPoints: 'Hit points',
      playersSeeHp: 'Players see hit points',
      showName: 'Show token name',
      resize: 'Size tokens to the creature',
      vision: 'Give tokens vision',
      defaultToken: 'Set the default token',
      shareJournals: 'Same-name tokens',
      rollsTo: 'Rolls go to',
      cardStyle: 'Attack cards',
      critConfirm: 'Roll critical confirmations',
      links: 'Rule links',
      profile: 'Sheet template',
      showReadyMessage: 'Show the ready message at load',
    },
    choices: {
      bar: {
        bar: 'Bar {bar}',
        none: 'None',
      },
      hitPoints: {
        average: 'Average (as written)',
        roll: 'Roll for each token',
      },
      shareJournals: {
        match: 'Share when the statblock matches',
        name: 'One journal per name',
        never: 'A journal for each token',
      },
      rollsTo: {
        gm: 'The GM',
        public: 'Everyone',
      },
      cardStyle: {
        full: 'Full',
        compact: 'Compact',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Off',
      },
      profile: {
        none: 'None (CGen_ attributes only)',
        custom: '{name} (handout)',
      },
    },
    buttons: {
      on: 'On',
      off: 'Off',
      menu: 'Menu',
      back: 'Back',
      settings: 'Settings',
      help: 'Commands',
      helpHandout: 'Help handout',
      importSelected: 'Import selected tokens',
      copyTemplate: 'Customise a sheet template',
      check: 'Check the sheet template',
      checkReport: 'Full check report',
      importNamed: 'Import with a name',
      importHandout: 'Import from a handout',
      update: 'Update selected journals',
      showPlayers: 'Show to players',
      hideReady: 'Hide at load',
    },
    check: {
      title: 'Sheet template check',
      noTemplate:
        'No sheet template is chosen, so only the CGen_ attributes are written. They work with any sheet.',
      template: 'Template: {name} ({count} attributes).',
      missing:
        'The template handout "{name}" is missing, so imports write only the CGen_ attributes. Choose another template, or make the handout again.',
      sheets: 'Compared with {count} characters CreatureGen did not make.',
      found: 'Those characters use the {names} sheet.',
      wrongSheet:
        'This template is for the {name} sheet, but the game’s characters use the {found} sheet. Choose the {found} template ({key}), or one based on it.',
      couldUse:
        'To fill their sheet as well as the CGen_ attributes, choose the {name} template ({key}).',
      noSheets:
        'There are no other characters to compare with. Make one character with your sheet (an NPC if it has one), open it once, and check again.',
      share: '{share}% of the template’s attributes are on those characters.',
      unseen:
        '{count} attributes are not on any of those characters: {names}. A sheet makes some attributes only when its field is first used, but check these for typos or another sheet’s names.',
      formulas: 'These attributes hold a sheet formula, which a written value replaces: {names}.',
      suggest:
        'The {name} template ({key}) matches this game’s sheets better: {share}% of its attributes are there.',
      selectHint:
        'Select tokens with statblocks to see what each would write. Nothing is written by a check.',
      values: '{count} values',
      noValues: 'statblock read; only the CGen_ attributes would be written',
      empty: '{count} empty (not in the statblock)',
      wouldMake: 'an import would make a journal',
      wouldJoin: 'an import would link it to the journal {name}',
      wouldJoinDiffers: 'an import would link it to the journal {name}, whose statblock differs',
      moreTokens: 'And {count} more tokens: see the full report.',
      skipped: '{count} skills it lacks left alone',
      changes: 'an update would change {count}',
      sections: {
        problems: 'To look at ({count})',
        template: 'Template',
        sheets: 'The game’s sheets',
        tokens: 'Selected tokens (dry run)',
      },
      more: 'and {count} more',
      problems: 'Things to look at: {count}. Nothing was written.',
      clean: 'No problems found. Nothing was written.',
      footer:
        'Made by !creaturegen check. It is a dry run: nothing on the characters was changed. Run it again to refresh this handout.',
      was: 'was {value}',
      columns: {
        attribute: 'Attribute',
        field: 'Creature field',
        value: 'Value',
        status: 'Notes',
      },
      status: {
        ok: 'new',
        change: 'changes',
        empty: 'empty',
        skipped: 'left alone',
        unseen: 'not on the game’s sheets',
        formula: 'replaces a sheet formula',
      },
    },
    prompts: {
      name: 'Name for the creature',
      handout: 'Handout name',
      template: 'Sheet to start from',
      templateName: 'Name for your template',
      templateDefault: 'My sheet',
    },
    abilities: {
      init: 'Init',
      fort: 'Fort',
      ref: 'Ref',
      will: 'Will',
      attacks: 'Attacks',
      skills: 'Skills',
      spells: 'Spells',
      specials: 'Specials',
      statblock: 'Statblock',
      describe: 'Describe',
    },
    cards: {
      initTitle: '{name}: initiative',
      init: 'Initiative',
      fortTitle: '{name}: Fortitude save',
      refTitle: '{name}: Reflex save',
      willTitle: '{name}: Will save',
      fort: 'Fort',
      ref: 'Ref',
      will: 'Will',
      attacksTitle: '{name}: attacks',
      meleeTitle: '{name}: melee',
      rangedTitle: '{name}: ranged',
      melee: 'Melee',
      ranged: 'Ranged',
      maneuvers: 'Combat manoeuvres',
      cmbTitle: '{name}: combat manoeuvre',
      cmb: 'CMB',
      cmd: 'CMD',
      bab: 'BAB',
      cr: 'CR',
      xp: 'XP',
      perception: 'Perception',
      attack: 'Attack',
      damage: 'Damage',
      confirm: 'Confirm critical',
      critDamage: 'Critical damage (×{multi})',
      threat: '(critical threat)',
      natural1: '(natural 1)',
      touch: 'touch',
      flatFooted: 'flat-footed',
      plus: 'plus',
      for: 'for',
      or: 'or',
      skillsTitle: '{name}: skills',
      skillTitle: '{name}: {skill}',
      noSkills: 'No skills listed.',
      racialModifiers: 'Racial modifiers',
      abilityChecks: 'Ability checks',
      checkTitle: '{name}: {ability} check',
      str: 'Str',
      dex: 'Dex',
      con: 'Con',
      int: 'Int',
      wis: 'Wis',
      cha: 'Cha',
      feats: 'Feats',
      spellsTitle: '{name}: spells',
      cl: 'CL {cl}',
      concentration: 'Concentration',
      concentrationTitle: '{name}: concentration',
      clCheck: 'Caster level check',
      clCheckTitle: '{name}: caster level check',
      specialsTitle: '{name}: special abilities',
      aura: 'Aura',
      specialAttacks: 'Special attacks',
      defensiveAbilities: 'Defensive abilities',
      dr: 'DR',
      immune: 'Immune',
      resist: 'Resist',
      sr: 'SR',
      weaknesses: 'Weaknesses',
      regeneration: 'Regeneration',
      fastHealing: 'Fast healing',
      sq: 'SQ',
      specialAbilities: 'Special abilities',
      senses: 'Senses',
      defense: 'Defence',
      offense: 'Offence',
      statistics: 'Statistics',
      ac: 'AC',
      hp: 'hp',
      saves: 'Saves',
      speed: 'Speed',
      space: 'Space; reach',
      abilities: 'Abilities',
      combat: 'Combat',
      languages: 'Languages',
    },
    messages: {
      readyHint:
        'Paste a Pathfinder statblock into a token’s GM notes, select the token and type {command}.',
      legacyState:
        'Settings left by CreatureGen 1.32 were removed. Card designs are now a setting.',
      addedToTurnOrder: 'Added to the turn order: {count}.',
      importSummary: 'Made or updated: {made}. Failed: {failed}.',
      importSummaryLinked:
        'Made: {made}. Linked to a journal already there: {linked}. Failed: {failed}.',
      linked: '(linked to the journal already there)',
      linkedDiffers:
        'This token’s statblock differs from the journal’s, so it was not used. To change the journal, edit the statblock in its GM notes and update it.',
      updated: '(updated)',
      unnamedToken: 'Unnamed token',
      legacyDesign:
        'Card designs from 1.32 are gone. Choose full or compact attack cards in the settings: {command}',
      debugGone: 'The debug log from 1.32 is gone. Problems are written to the Mod console.',
      handoutsRebuilt: 'The Help and Command Deck handouts were rebuilt.',
      templateMade:
        'Made the handout "{name}" from the {sheet} template and chose it in the settings. Uncomment and change the lines you want: later lines replace earlier ones.',
      templateNotes: [
        'This template starts from a built-in one (the extends line below).',
        'To change where a value goes, copy its line below the extends line without the #, and change the attribute.',
        'To leave an attribute out, add: skip attribute',
        'A value in quotes is written as it is: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'No size found; {size} was used.',
      noName: 'No creature name found.',
      missing: 'Not found in the statblock: {field}.',
      profileMissing:
        'The sheet template handout for "{name}" was not found, so only CGen_ attributes were written.',
      profileLines: 'Lines in the sheet template "{name}" that were not understood: {lines}',
      pressParse:
        'Pathfinder Community sheet: open each new journal, go to its NPC tab and press Parse to fill in the sheet from the statblock fields. Leave “Manual Recalc after Parse” ticked: the sheet’s recalc works out hit points again at half dice and loses the statblock’s total.',
    },
    errors: {
      gmOnly: 'Only the GM can use this command.',
      unknownCommand: 'Unknown command: {command}',
      unknownCommandHint: 'Type {command} for a list of commands.',
      badSetting: 'That setting or value is not valid: {key} {value}',
      badSettingHint: 'Open the settings with {command}.',
      selectTokens: 'Select one or more tokens first.',
      noStatblock: 'No statblock was found in its GM notes.',
      noStatblockHandout: 'No statblock was found in its notes or GM notes.',
      noHandout: 'No handout is called "{name}".',
      noTemplate: 'There is no built-in sheet template called "{name}". Choose one of: {sheets}',
      templateExists: 'The handout "{name}" already exists. Give your template another name.',
      handoutName: 'Give the handout’s name after --from-handout.',
      noPlayer: 'No player is called "{name}".',
      notLinked: 'The token does not represent a journal.',
      notCreatureGen: 'The journal was not made by CreatureGen.',
      noCharacter: 'That journal no longer exists.',
      notYours: 'You do not control that creature.',
      noCreatureData: 'This journal has no CreatureGen 2 data.',
      noCreatureDataHint: 'Select its token and type {command} to rebuild it.',
      unknownAction: 'Unknown creature action: {action}',
      noSuchAttack: 'That attack is not on this creature.',
      noFlavour: 'This creature has no description.',
    },
    help: {
      import:
        'Imports the statblock in each selected token’s GM notes: makes a journal and sets the token up. With nothing selected, shows the menu.',
      name: 'Gives the new journal this name (one token only).',
      player: 'Makes the creature for this player: it goes in their journal and they control it.',
      fromHandout: 'Imports the statblock in a handout. A selected token is set up for it too.',
      update:
        'Rebuilds the selected tokens’ journals from their edited statblocks, keeping each journal’s name, links and your own abilities.',
      menu: 'Shows the menu.',
      config: 'Shows the settings, or changes one.',
      template:
        'Copies a built-in sheet template (pf1-roll20 or pf1-community) into a handout you can change, and chooses it in the settings.',
      check:
        'Checks the sheet template without writing anything: against the game’s own characters and, for selected tokens, the values their statblocks would write. The full report goes in the "CreatureGen - Check" handout.',
      deck: 'Rebuilds the Help and Command Deck handouts.',
      help: 'Shows this list.',
      act: 'What a creature’s abilities run. You do not need to type it.',
    },
    deck: {
      importTitle: 'Import',
      importDesc: 'Select tokens with a statblock in their GM notes.',
      updateTitle: 'Update',
      updateDesc: 'Select tokens whose journals’ statblocks you have edited.',
      templatesTitle: 'Sheet templates',
      templatesDesc:
        'Copy a built-in template to change it, or check the chosen one without writing anything.',
      menuTitle: 'Menu and settings',
      menuDesc: 'The menu, the settings and the command list.',
      footer: 'Everything is explained in the "{help}" handout.',
    },
    handout: {
      subtitle: 'Pathfinder statblocks to combat-ready tokens • v{version}',
      intro:
        'CreatureGen reads a Pathfinder (first edition) statblock and makes a journal with its attributes and abilities, and sets up its token: name, hit points, Armour Class, size and vision.',
      quickStart: {
        title: 'Quick start',
        steps: [
          'Copy a statblock, from the Archives of Nethys, a PDF or Hero Lab, from the name line down.',
          'Put a token on the map, open its settings and paste the statblock into its GM notes.',
          'Select the token and type !creaturegen.',
          'Use the token’s abilities: Init, Fort, Ref, Will, Attacks, Skills, Spells and Specials.',
        ],
        shared:
          'Select several tokens to import them all at once. Tokens for the same creature share one journal, and each keeps its own hit points. Updating a shared journal changes it for all its tokens. Same-name tokens in the settings changes how journals are shared.',
      },
      statblocks: {
        title: 'Statblocks',
        items: [
          'The statblock must start with the name line and its CR, for example "Troll CR 5". Text above the name line is kept as the creature’s description.',
          'Archives of Nethys, d20pfsrd, Paizo PDFs and Hero Lab layouts are read, in any case (DEFENSE or Defense).',
          'Lines wrapped by a PDF or Hero Lab are joined back together.',
          'GM notes can be plain text, rich text or formatted as code.',
          'A statblock can also come from a handout: !creaturegen --from-handout followed by its name reads the handout’s notes, or else its GM notes.',
        ],
      },
      commands: {
        title: 'Commands',
        command: 'Command',
        does: 'What it does',
      },
      abilities: {
        title: 'The creature’s abilities',
        intro:
          'Each ability is a short Mod command that names the journal by its ID, so renaming the journal is safe. The Mod rolls the dice and draws the card.',
        items: [
          'Init rolls initiative and adds the selected tokens to the turn order.',
          'Fort, Ref and Will roll saves, with any conditional bonuses shown below.',
          'Attacks lists each attack option. Picking one rolls every attack in it, with damage, critical threats, confirmation rolls and critical damage.',
          'Skills lists the skills and ability checks, and links the feats to the rules.',
          'Spells lists each spell block with rule links and DCs, with concentration and caster level checks.',
          'Specials lists auras, special attacks, defences and qualities, and each special ability’s text.',
          'Statblock shows a summary; Describe shows the description to everyone.',
        ],
      },
      settings: {
        title: 'Settings',
        setting: 'Setting',
        default: 'Default',
        does: 'What it does',
        rows: {
          language: 'Language for cards, ability names and handouts.',
          hpBar: 'The bar that shows hit points, or none.',
          acBar: 'The bar that shows Armour Class, or none.',
          hitPoints:
            'Use the statblock’s hit points, or roll them for each token, including tokens dragged from the journal later.',
          playersSeeHp: 'Lets players see the hit points bar.',
          showName: 'Shows the creature’s name under its token.',
          resize: 'Sizes the token from the creature’s space or size.',
          vision:
            'Gives the token vision, with darkvision from its senses. Low-light vision sets its Light Multiplier to 200%, so it sees twice as far by any light.',
          defaultToken: 'Saves the token as the journal’s default token.',
          shareJournals:
            'Whether tokens for the same creature share one journal. match: when the name and the statblock match. name: one journal per name; the first journal is kept, and a token with another statblock is set up from it. never: a journal for each token.',
          rollsTo: 'Whether rolls are whispered to the GM or shown to everyone.',
          cardStyle: 'Full attack cards, or one line per attack.',
          critConfirm: 'Rolls a confirmation on a critical threat.',
          links: 'Where spell, feat and skill names link to.',
          profile:
            'Which character sheet’s own fields to fill as well: a built-in template, or your own template handout.',
          showReadyMessage:
            'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
        },
      },
      profiles: {
        title: 'Sheet templates',
        intro:
          'CreatureGen always writes its CGen_ attributes, which its abilities use with any sheet. A sheet template also fills a character sheet’s own fields. Choose one under Sheet template in the settings:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): fills the NPC sheet directly and marks the journal as an NPC.',
          'Pathfinder Community (pf1-community): fills the NPC statblock import fields. Open the journal’s NPC tab and press Parse to work out the totals. CreatureGen ticks “Manual Recalc after Parse”, because the sheet’s recalc works out hit points again at half dice and loses the statblock’s total. Pressing the sheet’s own Recalc button later does the same.',
        ],
        custom:
          'To change a template, or to fill another sheet, make your own: press Customise a sheet template in the menu, or type !creaturegen template pf1-roll20 My sheet. It makes a handout called "{prefix}" followed by its name. Each line is a creature field, an equals sign and the sheet’s attribute:',
        rules:
          'Add |max to write an attribute’s maximum. A value in quotes is written as it is. "extends" on the first line starts from a built-in template, and a later line for the same attribute replaces an earlier one. "skip" leaves an attribute out. skill:Stealth is one skill’s bonus; a skill the creature does not have is left alone. Lines starting with # are notes.',
        check:
          'To test a template before importing, press Check the sheet template in the menu, or type !creaturegen check. It writes nothing. It compares the template with the attributes on characters CreatureGen did not make, and points out names none of them have, fields the sheet works out with a formula, and a built-in template that fits better. Select tokens first to see every value their statblocks would write, and what an update would change.',
        fields: 'Creature fields:',
      },
      languages: {
        title: 'Languages',
        body: 'Choose the language with {command} <code>.',
        switch: 'Click a code to switch to that language.',
        colCode: 'Code',
        colName: 'Language',
        colNative: 'Native name',
      },
      upgrading: {
        title: 'Upgrading from 1.32',
        items: [
          'Journals made by 1.32 keep their CGen_ attributes, so macros that use them still work.',
          'Select a 1.32 token and type !creaturegen --update to replace its old abilities with the new ones. Abilities you added yourself are kept.',
          'The old options still work: -name, -player and -help. -set-design and -set-attack now point to the settings.',
          'cgen_tmp.js and cgen_confirm.js are no longer needed: critical confirmation is built in.',
        ],
      },
      troubleshooting: {
        title: 'Troubleshooting',
        items: [
          'No statblock was found: the GM notes must start with the creature’s name line and CR. Check that the paste kept its line breaks.',
          'A section is missing from the cards: the statblock may use a heading CreatureGen does not know. Select the token and run !creaturegen check to see what was read.',
          'The sheet’s own fields stay empty: choose a sheet template in the settings, then update the journal with !creaturegen --update. Run !creaturegen check to compare the template with your game’s sheets.',
          'Pathfinder Community sheet totals are wrong: press Parse on the NPC tab with “Manual Recalc after Parse” ticked.',
        ],
      },
      credits: {
        title: 'Credits',
        original: 'Written by',
        maintainer: 'Version 2 by',
        fixes: 'Later fixes by Dan Power (the CGen_ prefix, 2016) and Riley D. (2017).',
        ogl: 'Pathfinder statblocks are Open Game Content under the Open Game Licence; Pathfinder is a trademark of Paizo Inc.',
      },
      footer: 'The buttons are in the "{deck}" handout.',
    },
  };

  var localeFi = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Asetukset',
      help: 'CreatureGen - Komennot',
      import: 'CreatureGen - Tuonti',
    },
    ready: {
      body: 'CreatureGen {version} on valmis.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
    },
    menu: {
      intro:
        'Liitä Pathfinder-statblokki tokenin pelinjohtajan muistiinpanoihin, valitse token ja tuo se.',
      version: 'Versio {version}',
      settingsTitle: 'Asetukset ja ohje',
    },
    sections: {
      general: 'Yleiset',
      token: 'Tokenit',
      cards: 'Heitot ja kortit',
    },
    settings: {
      language: 'Kieli',
      hpBar: 'Osumapisteiden palkki',
      acBar: 'Panssariluokan palkki',
      hitPoints: 'Osumapisteet',
      playersSeeHp: 'Pelaajat näkevät osumapisteet',
      showName: 'Näytä tokenin nimi',
      resize: 'Tokenin koko olennon mukaan',
      vision: 'Anna tokeneille näkö',
      defaultToken: 'Aseta oletustoken',
      shareJournals: 'Samannimiset tokenit',
      rollsTo: 'Heitot näkyvät',
      cardStyle: 'Hyökkäyskortit',
      critConfirm: 'Kriittisten vahvistusheitot',
      links: 'Sääntölinkit',
      profile: 'Lomakepohja',
      showReadyMessage: 'Näytä valmis-viesti latauksessa',
    },
    choices: {
      bar: {
        bar: 'Palkki {bar}',
        none: 'Ei mikään',
      },
      hitPoints: {
        average: 'Keskiarvo (kuten kirjoitettu)',
        roll: 'Heitä jokaiselle tokenille',
      },
      shareJournals: {
        match: 'Jaa, kun statblokki täsmää',
        name: 'Yksi hahmo nimeä kohden',
        never: 'Oma hahmo jokaiselle tokenille',
      },
      rollsTo: {
        gm: 'Pelinjohtajalle',
        public: 'Kaikille',
      },
      cardStyle: {
        full: 'Täydet',
        compact: 'Tiiviit',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Pois',
      },
      profile: {
        none: 'Ei mitään (vain CGen_-attribuutit)',
        custom: '{name} (moniste)',
      },
    },
    buttons: {
      on: 'Päällä',
      off: 'Pois',
      menu: 'Valikko',
      back: 'Takaisin',
      settings: 'Asetukset',
      help: 'Komennot',
      helpHandout: 'Ohjemoniste',
      importSelected: 'Tuo valitut tokenit',
      copyTemplate: 'Muokkaa lomakepohjaa',
      check: 'Tarkista lomakepohja',
      checkReport: 'Täysi tarkistusraportti',
      importNamed: 'Tuo nimellä',
      importHandout: 'Tuo monisteesta',
      update: 'Päivitä valitut hahmot',
      showPlayers: 'Näytä pelaajille',
      hideReady: 'Piilota latauksessa',
    },
    check: {
      title: 'Lomakepohjan tarkistus',
      noTemplate:
        'Lomakepohjaa ei ole valittu, joten vain CGen_-attribuutit kirjoitetaan. Ne toimivat minkä tahansa lomakkeen kanssa.',
      template: 'Pohja: {name} ({count} attribuuttia).',
      missing:
        'Pohjan moniste ”{name}” puuttuu, joten tuonnit kirjoittavat vain CGen_-attribuutit. Valitse toinen pohja tai tee moniste uudelleen.',
      sheets: 'Verrattu {count} hahmoon, joita CreatureGen ei ole tehnyt.',
      found: 'Nämä hahmot käyttävät lomaketta {names}.',
      wrongSheet:
        'Tämä pohja on lomakkeelle {name}, mutta pelin hahmot käyttävät lomaketta {found}. Valitse pohja {found} ({key}) tai siihen perustuva pohja.',
      couldUse:
        'Jos haluat täyttää myös niiden lomakkeen CGen_-attribuuttien lisäksi, valitse pohja {name} ({key}).',
      noSheets:
        'Vertailtavia hahmoja ei ole. Tee yksi hahmo lomakkeellasi (NPC, jos lomakkeessa sellainen on), avaa se kerran ja tarkista uudelleen.',
      share: '{share} % pohjan attribuuteista löytyy näiltä hahmoilta.',
      unseen:
        '{count} attribuuttia ei löydy miltään näistä hahmoista: {names}. Lomake luo jotkin attribuutit vasta, kun kenttää käytetään ensimmäisen kerran, mutta tarkista ne kirjoitusvirheiden tai toisen lomakkeen nimien varalta.',
      formulas: 'Näissä attribuuteissa on lomakkeen kaava, jonka kirjoitettu arvo korvaa: {names}.',
      suggest:
        'Pohja {name} ({key}) sopii paremmin tämän pelin lomakkeisiin: {share} % sen attribuuteista löytyy niistä.',
      selectHint:
        'Valitse statblokillisia tokeneita nähdäksesi, mitä kukin kirjoittaisi. Tarkistus ei kirjoita mitään.',
      values: '{count} arvoa',
      noValues: 'statblokki luettu; vain CGen_-attribuutit kirjoitettaisiin',
      empty: '{count} tyhjää (ei statblokissa)',
      wouldMake: 'tuonti tekisi hahmon',
      wouldJoin: 'tuonti liittäisi sen hahmoon {name}',
      wouldJoinDiffers: 'tuonti liittäisi sen hahmoon {name}, jonka statblokki on erilainen',
      moreTokens: 'Ja {count} tokenia lisää: katso täysi raportti.',
      skipped: '{count} puuttuvaa taitoa jätetty ennalleen',
      changes: 'päivitys muuttaisi {count}',
      sections: {
        problems: 'Tarkistettavaa ({count})',
        template: 'Pohja',
        sheets: 'Pelin lomakkeet',
        tokens: 'Valitut tokenit (kuivaharjoitus)',
      },
      more: 'ja {count} lisää',
      problems: 'Tarkistettavaa: {count}. Mitään ei kirjoitettu.',
      clean: 'Ongelmia ei löytynyt. Mitään ei kirjoitettu.',
      footer:
        'Tehty komennolla !creaturegen check. Kyseessä on kuivaharjoitus: hahmoihin ei muutettu mitään. Aja se uudelleen päivittääksesi tämän monisteen.',
      was: 'oli {value}',
      columns: {
        attribute: 'Attribuutti',
        field: 'Olennon kenttä',
        value: 'Arvo',
        status: 'Huomiot',
      },
      status: {
        ok: 'uusi',
        change: 'muuttuu',
        empty: 'tyhjä',
        skipped: 'ennallaan',
        unseen: 'ei pelin lomakkeilla',
        formula: 'korvaa lomakkeen kaavan',
      },
    },
    prompts: {
      name: 'Olennon nimi',
      handout: 'Monisteen nimi',
      template: 'Lähtölomake',
      templateName: 'Pohjasi nimi',
      templateDefault: 'Oma lomake',
    },
    abilities: {
      init: 'Aloite',
      fort: 'Sit',
      ref: 'Ref',
      will: 'Tahto',
      attacks: 'Hyökkäykset',
      skills: 'Taidot',
      spells: 'Loitsut',
      specials: 'Erikoiskyvyt',
      statblock: 'Statblokki',
      describe: 'Kuvaus',
    },
    cards: {
      initTitle: '{name}: aloite',
      init: 'Aloite',
      fortTitle: '{name}: sitkeysheitto',
      refTitle: '{name}: refleksiheitto',
      willTitle: '{name}: tahtoheitto',
      fort: 'Sit',
      ref: 'Ref',
      will: 'Tahto',
      attacksTitle: '{name}: hyökkäykset',
      meleeTitle: '{name}: lähitaistelu',
      rangedTitle: '{name}: kaukotaistelu',
      melee: 'Lähitaistelu',
      ranged: 'Kaukotaistelu',
      maneuvers: 'Taisteluliikkeet',
      cmbTitle: '{name}: taisteluliike',
      cmb: 'CMB',
      cmd: 'CMD',
      bab: 'BAB',
      cr: 'CR',
      xp: 'XP',
      perception: 'Havaitseminen',
      attack: 'Hyökkäys',
      damage: 'Vahinko',
      confirm: 'Vahvista kriittinen',
      critDamage: 'Kriittinen vahinko (×{multi})',
      threat: '(kriittinen uhka)',
      natural1: '(luonnollinen 1)',
      touch: 'kosketus',
      flatFooted: 'yllätetty',
      plus: 'plus',
      for: 'vahinko',
      or: 'tai',
      skillsTitle: '{name}: taidot',
      skillTitle: '{name}: {skill}',
      noSkills: 'Taitoja ei ole lueteltu.',
      racialModifiers: 'Rotumuuntimet',
      abilityChecks: 'Ominaisuuskokeet',
      checkTitle: '{name}: {ability}-koe',
      str: 'Voi',
      dex: 'Ket',
      con: 'Kes',
      int: 'Äly',
      wis: 'Vii',
      cha: 'Kar',
      feats: 'Erikoistaidot',
      spellsTitle: '{name}: loitsut',
      cl: 'LT {cl}',
      concentration: 'Keskittyminen',
      concentrationTitle: '{name}: keskittyminen',
      clCheck: 'Loitsijatasokoe',
      clCheckTitle: '{name}: loitsijatasokoe',
      specialsTitle: '{name}: erikoiskyvyt',
      aura: 'Aura',
      specialAttacks: 'Erikoishyökkäykset',
      defensiveAbilities: 'Puolustuskyvyt',
      dr: 'DR',
      immune: 'Immuuni',
      resist: 'Vastustus',
      sr: 'SR',
      weaknesses: 'Heikkoudet',
      regeneration: 'Uusiutuminen',
      fastHealing: 'Nopea paraneminen',
      sq: 'SQ',
      specialAbilities: 'Erikoiskyvyt',
      senses: 'Aistit',
      defense: 'Puolustus',
      offense: 'Hyökkäys',
      statistics: 'Tilastot',
      ac: 'PL',
      hp: 'op',
      saves: 'Pelastusheitot',
      speed: 'Nopeus',
      space: 'Tila; ulottuvuus',
      abilities: 'Ominaisuudet',
      combat: 'Taistelu',
      languages: 'Kielet',
    },
    messages: {
      readyHint:
        'Liitä Pathfinder-statblokki tokenin pelinjohtajan muistiinpanoihin, valitse token ja kirjoita {command}.',
      legacyState:
        'CreatureGen 1.32:n jättämät asetukset poistettiin. Korttien ulkoasu on nyt asetus.',
      addedToTurnOrder: 'Lisätty vuorojärjestykseen: {count}.',
      importSummary: 'Tehty tai päivitetty: {made}. Epäonnistui: {failed}.',
      importSummaryLinked:
        'Tehty: {made}. Liitetty olemassa olevaan hahmoon: {linked}. Epäonnistui: {failed}.',
      linked: '(liitetty olemassa olevaan hahmoon)',
      linkedDiffers:
        'Tämän tokenin statblokki eroaa hahmon statblokista, joten sitä ei käytetty. Jos haluat muuttaa hahmoa, muokkaa statblokkia sen pelinjohtajan muistiinpanoissa ja päivitä se.',
      updated: '(päivitetty)',
      unnamedToken: 'Nimetön token',
      legacyDesign:
        'Version 1.32 korttiulkoasut on poistettu. Valitse täydet tai tiiviit hyökkäyskortit asetuksista: {command}',
      debugGone: 'Version 1.32 vianetsintäloki on poistettu. Ongelmat kirjoitetaan Mod-konsoliin.',
      handoutsRebuilt: 'Ohje- ja Komentopaneeli-monisteet rakennettiin uudelleen.',
      templateMade:
        'Tehtiin moniste ”{name}” pohjasta {sheet} ja valittiin se asetuksissa. Poista kommenttimerkki haluamiltasi riveiltä ja muokkaa niitä: myöhemmät rivit korvaavat aiemmat.',
      templateNotes: [
        'Tämä pohja perustuu sisäänrakennettuun pohjaan (alla oleva extends-rivi).',
        'Jos haluat muuttaa, minne arvo kirjoitetaan, kopioi sen rivi extends-rivin alle ilman #-merkkiä ja vaihda attribuutti.',
        'Jos haluat jättää attribuutin pois, lisää: skip attribuutti',
        'Lainausmerkeissä oleva arvo kirjoitetaan sellaisenaan: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Kokoa ei löytynyt; käytettiin kokoa {size}.',
      noName: 'Olennon nimeä ei löytynyt.',
      missing: 'Ei löytynyt statblokista: {field}.',
      profileMissing:
        'Lomakepohjan monistetta ”{name}” ei löytynyt, joten vain CGen_-attribuutit kirjoitettiin.',
      profileLines: 'Lomakepohjan ”{name}” rivit, joita ei ymmärretty: {lines}',
      pressParse:
        'Pathfinder Community -lomake: avaa jokainen uusi hahmo, siirry sen NPC-välilehdelle ja paina ”Parse”, niin lomake täytetään statblokin kentistä. Jätä ”Manual Recalc after Parse” valituksi: lomakkeen uudelleenlaskenta laskee osumapisteet uudelleen puolikkailla nopilla ja hukkaa statblokin summan.',
    },
    errors: {
      gmOnly: 'Vain pelinjohtaja voi käyttää tätä komentoa.',
      unknownCommand: 'Tuntematon komento: {command}',
      unknownCommandHint: 'Kirjoita {command} nähdäksesi komentoluettelon.',
      badSetting: 'Asetus tai arvo ei kelpaa: {key} {value}',
      badSettingHint: 'Avaa asetukset komennolla {command}.',
      selectTokens: 'Valitse ensin yksi tai useampi token.',
      noStatblock: 'Sen pelinjohtajan muistiinpanoista ei löytynyt statblokkia.',
      noStatblockHandout:
        'Sen muistiinpanoista tai pelinjohtajan muistiinpanoista ei löytynyt statblokkia.',
      noHandout: 'Monistetta nimeltä ”{name}” ei ole.',
      noTemplate:
        'Sisäänrakennettua lomakepohjaa nimeltä ”{name}” ei ole. Valitse jokin näistä: {sheets}',
      templateExists: 'Moniste ”{name}” on jo olemassa. Anna pohjallesi toinen nimi.',
      handoutName: 'Anna monisteen nimi valitsimen --from-handout jälkeen.',
      noPlayer: 'Pelaajaa nimeltä ”{name}” ei ole.',
      notLinked: 'Token ei edusta hahmoa.',
      notCreatureGen: 'Hahmo ei ole CreatureGenin tekemä.',
      noCharacter: 'Hahmoa ei enää ole.',
      notYours: 'Et hallitse tätä olentoa.',
      noCreatureData: 'Tällä hahmolla ei ole CreatureGen 2 -tietoja.',
      noCreatureDataHint: 'Valitse sen token ja kirjoita {command} rakentaaksesi sen uudelleen.',
      unknownAction: 'Tuntematon olennon toiminto: {action}',
      noSuchAttack: 'Tällä olennolla ei ole tätä hyökkäystä.',
      noFlavour: 'Tällä olennolla ei ole kuvausta.',
    },
    help: {
      import:
        'Tuo jokaisen valitun tokenin pelinjohtajan muistiinpanoissa olevan statblokin: tekee hahmon ja asettaa tokenin. Jos mitään ei ole valittu, näyttää valikon.',
      name: 'Antaa uudelle hahmolle tämän nimen (vain yksi token).',
      player:
        'Tekee olennon tälle pelaajalle: se menee pelaajan journaliin ja pelaaja hallitsee sitä.',
      fromHandout: 'Tuo monisteessa olevan statblokin. Myös valittu token asetetaan sille.',
      update:
        'Rakentaa valittujen tokenien hahmot uudelleen muokatuista statblokeista ja säilyttää kunkin hahmon nimen, linkit ja omat kykysi.',
      menu: 'Näyttää valikon.',
      config: 'Näyttää asetukset tai muuttaa yhtä niistä.',
      template:
        'Kopioi sisäänrakennetun lomakepohjan (pf1-roll20 tai pf1-community) muokattavaksi monisteeksi ja valitsee sen asetuksissa.',
      check:
        'Tarkistaa lomakepohjan kirjoittamatta mitään: pelin omia hahmoja vasten ja valittujen tokenien osalta niitä arvoja vasten, jotka niiden statblokit kirjoittaisivat. Täysi raportti menee monisteeseen ”CreatureGen - Check”.',
      deck: 'Rakentaa Ohje- ja Komentopaneeli-monisteet uudelleen.',
      help: 'Näyttää tämän luettelon.',
      act: 'Mitä olennon kyvyt ajavat. Sitä ei tarvitse kirjoittaa itse.',
    },
    deck: {
      importTitle: 'Tuonti',
      importDesc: 'Valitse tokenit, joiden pelinjohtajan muistiinpanoissa on statblokki.',
      updateTitle: 'Päivitys',
      updateDesc: 'Valitse tokenit, joiden hahmojen statblokkeja olet muokannut.',
      templatesTitle: 'Lomakepohjat',
      templatesDesc:
        'Kopioi sisäänrakennettu pohja muokattavaksi tai tarkista valittu pohja kirjoittamatta mitään.',
      menuTitle: 'Valikko ja asetukset',
      menuDesc: 'Valikko, asetukset ja komentoluettelo.',
      footer: 'Kaikki selitetään monisteessa ”{help}”.',
    },
    handout: {
      subtitle: 'Pathfinder-statblokeista taisteluvalmiiksi tokeneiksi • v{version}',
      intro:
        'CreatureGen lukee Pathfinder-statblokin (ensimmäinen laitos), tekee hahmon sen attribuuteilla ja kyvyillä ja asettaa sen tokenin: nimi, osumapisteet, panssariluokka, koko ja näkö.',
      quickStart: {
        title: 'Pika-aloitus',
        steps: [
          'Kopioi statblokki Archives of Nethysistä, PDF:stä tai Hero Labista nimiriviltä alaspäin.',
          'Laita token kartalle, avaa sen asetukset ja liitä statblokki sen pelinjohtajan muistiinpanoihin.',
          'Valitse token ja kirjoita !creaturegen.',
          'Käytä tokenin kykyjä: Aloite, Sit, Ref, Tahto, Hyökkäykset, Taidot, Loitsut ja Erikoiskyvyt.',
        ],
        shared:
          'Valitse useita tokeneita tuodaksesi ne kaikki kerralla. Saman olennon tokenit jakavat yhden hahmon, ja kukin pitää omat osumapisteensä. Jaetun hahmon päivittäminen muuttaa sitä kaikille sen tokeneille. Asetus Samannimiset tokenit määrää, miten hahmoja jaetaan.',
      },
      statblocks: {
        title: 'Statblokit',
        items: [
          'Statblokin täytyy alkaa nimirivillä ja sen CR:llä, esimerkiksi ”Troll CR 5”. Nimirivin yläpuolella oleva teksti säilytetään olennon kuvauksena.',
          'Archives of Nethysin, d20pfsrd:n, Paizon PDF-tiedostojen ja Hero Labin asettelut luetaan, isoilla tai pienillä kirjaimilla (DEFENSE tai Defense).',
          'PDF:n tai Hero Labin katkaisemat rivit yhdistetään takaisin.',
          'Pelinjohtajan muistiinpanot voivat olla pelkkää tekstiä, muotoiltua tekstiä tai koodiksi muotoiltuja.',
          'Statblokki voi tulla myös monisteesta: !creaturegen --from-handout ja sen perässä monisteen nimi lukee monisteen muistiinpanot tai muuten sen pelinjohtajan muistiinpanot.',
        ],
      },
      commands: {
        title: 'Komennot',
        command: 'Komento',
        does: 'Mitä se tekee',
      },
      abilities: {
        title: 'Olennon kyvyt',
        intro:
          'Jokainen kyky on lyhyt Mod-komento, joka viittaa hahmoon sen tunnisteella, joten hahmon nimen voi turvallisesti vaihtaa. Mod heittää nopat ja piirtää kortin.',
        items: [
          'Aloite heittää aloitteen ja lisää valitut tokenit vuorojärjestykseen.',
          'Sit, Ref ja Tahto heittävät pelastusheitot, ja mahdolliset ehdolliset bonukset näkyvät alla.',
          'Hyökkäykset luettelee jokaisen hyökkäysvaihtoehdon. Yhden valitseminen heittää sen kaikki hyökkäykset vahinkoineen, kriittisine uhkineen, vahvistusheittoineen ja kriittisine vahinkoineen.',
          'Taidot luettelee taidot ja ominaisuuskokeet ja linkittää erikoistaidot sääntöihin.',
          'Loitsut luettelee jokaisen loitsulohkon sääntölinkkeineen ja vaikeusluokkineen sekä keskittymis- ja loitsijatasokokeet.',
          'Erikoiskyvyt luettelee aurat, erikoishyökkäykset, puolustukset ja erityisominaisuudet sekä jokaisen erikoiskyvyn tekstin.',
          'Statblokki näyttää yhteenvedon; Kuvaus näyttää kuvauksen kaikille.',
        ],
      },
      settings: {
        title: 'Asetukset',
        setting: 'Asetus',
        default: 'Oletus',
        does: 'Mitä se tekee',
        rows: {
          language: 'Korttien, kykyjen nimien ja monisteiden kieli.',
          hpBar: 'Palkki, joka näyttää osumapisteet, tai ei mikään.',
          acBar: 'Palkki, joka näyttää panssariluokan, tai ei mikään.',
          hitPoints:
            'Käytä statblokin osumapisteitä tai heitä ne jokaiselle tokenille, myös myöhemmin journalista vedetyille tokeneille.',
          playersSeeHp: 'Antaa pelaajien nähdä osumapisteiden palkin.',
          showName: 'Näyttää olennon nimen sen tokenin alla.',
          resize: 'Mitoittaa tokenin olennon tilan tai koon mukaan.',
          vision:
            'Antaa tokenille näön ja aistien mukaisen pimeänäön. Hämäränäkö asettaa sen valokertoimeksi 200 %, joten se näkee missä tahansa valossa kaksi kertaa kauemmas.',
          defaultToken: 'Tallentaa tokenin hahmon oletustokeniksi.',
          shareJournals:
            'Jakavatko saman olennon tokenit yhden hahmon. match: kun nimi ja statblokki täsmäävät. name: yksi hahmo nimeä kohden; ensimmäinen hahmo säilyy, ja token, jolla on eri statblokki, asetetaan sen mukaan. never: oma hahmo jokaiselle tokenille.',
          rollsTo: 'Kuiskataanko heitot pelinjohtajalle vai näytetäänkö ne kaikille.',
          cardStyle: 'Täydet hyökkäyskortit tai yksi rivi hyökkäystä kohden.',
          critConfirm: 'Heittää vahvistuksen kriittisellä uhalla.',
          links: 'Minne loitsujen, erikoistaitojen ja taitojen nimet linkittävät.',
          profile:
            'Minkä hahmolomakkeen omat kentät täytetään lisäksi: sisäänrakennettu pohja tai oma pohjamonisteesi.',
          showReadyMessage:
            'Kuiskaa pelinjohtajalle lyhyen kortin Valikko-, Ohje- ja Asetukset-painikkeineen aina, kun API-hiekkalaatikko käynnistyy.',
        },
      },
      profiles: {
        title: 'Lomakepohjat',
        intro:
          'CreatureGen kirjoittaa aina CGen_-attribuuttinsa, joita sen kyvyt käyttävät minkä tahansa lomakkeen kanssa. Lomakepohja täyttää lisäksi hahmolomakkeen omat kentät. Valitse pohja asetuksista kohdasta Lomakepohja:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): täyttää NPC-lomakkeen suoraan ja merkitsee hahmon NPC:ksi.',
          'Pathfinder Community (pf1-community): täyttää NPC:n statblokin tuontikentät. Avaa hahmon NPC-välilehti ja paina ”Parse”, niin summat lasketaan. CreatureGen valitsee ”Manual Recalc after Parse” -kohdan, koska lomakkeen uudelleenlaskenta laskee osumapisteet uudelleen puolikkailla nopilla ja hukkaa statblokin summan. Lomakkeen oman ”Recalc”-painikkeen painaminen myöhemmin tekee saman.',
        ],
        custom:
          'Jos haluat muuttaa pohjaa tai täyttää toisen lomakkeen, tee oma pohja: paina valikossa Muokkaa lomakepohjaa tai kirjoita !creaturegen template pf1-roll20 Oma lomake. Tämä tekee monisteen, jonka nimi on ”{prefix}” ja sen perässä pohjan nimi. Jokaisella rivillä on olennon kenttä, yhtäsuuruusmerkki ja lomakkeen attribuutti:',
        rules:
          'Lisää |max kirjoittaaksesi attribuutin maksimiarvon. Lainausmerkeissä oleva arvo kirjoitetaan sellaisenaan. Ensimmäisen rivin ”extends” aloittaa sisäänrakennetusta pohjasta, ja saman attribuutin myöhempi rivi korvaa aiemman. ”skip” jättää attribuutin pois. skill:Stealth on yhden taidon bonus; taitoon, jota olennolla ei ole, ei kosketa. #-merkillä alkavat rivit ovat huomautuksia.',
        check:
          'Jos haluat testata pohjan ennen tuontia, paina valikossa Tarkista lomakepohja tai kirjoita !creaturegen check. Se ei kirjoita mitään. Se vertaa pohjaa niiden hahmojen attribuutteihin, joita CreatureGen ei ole tehnyt, ja huomauttaa nimistä, joita millään niistä ei ole, kentistä, jotka lomake laskee kaavalla, sekä paremmin sopivasta sisäänrakennetusta pohjasta. Valitse ensin tokeneita nähdäksesi jokaisen arvon, jonka niiden statblokit kirjoittaisivat, ja mitä päivitys muuttaisi.',
        fields: 'Olennon kentät:',
      },
      languages: {
        title: 'Kielet',
        body: 'Valitse kieli komennolla {command} <code>.',
        switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
        colCode: 'Koodi',
        colName: 'Kieli',
        colNative: 'Nimi omalla kielellä',
      },
      upgrading: {
        title: 'Päivitys versiosta 1.32',
        items: [
          'Version 1.32 tekemät hahmot säilyttävät CGen_-attribuuttinsa, joten niitä käyttävät makrot toimivat edelleen.',
          'Valitse version 1.32 token ja kirjoita !creaturegen --update korvataksesi sen vanhat kyvyt uusilla. Itse lisäämäsi kyvyt säilyvät.',
          'Vanhat valitsimet toimivat edelleen: -name, -player ja -help. -set-design ja -set-attack ohjaavat nyt asetuksiin.',
          'cgen_tmp.js ja cgen_confirm.js eivät ole enää tarpeen: kriittisten osumien vahvistus on sisäänrakennettu.',
        ],
      },
      troubleshooting: {
        title: 'Vianmääritys',
        items: [
          'Statblokkia ei löytynyt: pelinjohtajan muistiinpanojen täytyy alkaa olennon nimirivillä ja CR:llä. Tarkista, että liitetty teksti säilytti rivinvaihtonsa.',
          'Korteista puuttuu osio: statblokki saattaa käyttää otsikkoa, jota CreatureGen ei tunne. Valitse token ja suorita !creaturegen check nähdäksesi, mitä luettiin.',
          'Lomakkeen omat kentät jäävät tyhjiksi: valitse lomakepohja asetuksista ja päivitä sitten hahmo komennolla !creaturegen --update. Suorita !creaturegen check verrataksesi pohjaa pelisi lomakkeisiin.',
          'Pathfinder Community -lomakkeen summat ovat väärin: paina ”Parse” NPC-välilehdellä niin, että ”Manual Recalc after Parse” on valittuna.',
        ],
      },
      credits: {
        title: 'Tekijät',
        original: 'Kirjoittanut',
        maintainer: 'Version 2 tekijä',
        fixes: 'Myöhemmät korjaukset: Dan Power (CGen_-etuliite, 2016) ja Riley D. (2017).',
        ogl: 'Pathfinder-statblokit ovat Open Game Licence -lisenssin alaista Open Game Content -sisältöä; Pathfinder on Paizo Inc.:n tavaramerkki.',
      },
      footer: 'Painikkeet ovat monisteessa ”{deck}”.',
    },
  };

  var localeFr = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Paramètres',
      help: 'CreatureGen - Commandes',
      import: 'CreatureGen - Import',
    },
    ready: {
      body: 'CreatureGen {version} est prêt.',
      hint: "Pour voir une courte carte « prêt » à chaque démarrage du bac à sable de l'API, activez « {setting} » dans les Paramètres.",
    },
    menu: {
      intro:
        'Collez un profil Pathfinder dans les notes du MJ d’un jeton, sélectionnez le jeton, puis importez-le.',
      version: 'Version {version}',
      settingsTitle: 'Paramètres et aide',
    },
    sections: {
      general: 'Général',
      token: 'Jetons',
      cards: 'Jets et cartes',
    },
    settings: {
      language: 'Langue',
      hpBar: 'Barre des points de vie',
      acBar: 'Barre de la classe d’armure',
      hitPoints: 'Points de vie',
      playersSeeHp: 'Les joueurs voient les points de vie',
      showName: 'Afficher le nom du jeton',
      resize: 'Taille des jetons selon la créature',
      vision: 'Donner la vision aux jetons',
      defaultToken: 'Définir le jeton par défaut',
      shareJournals: 'Jetons de même nom',
      rollsTo: 'Les jets vont à',
      cardStyle: 'Cartes d’attaque',
      critConfirm: 'Lancer les confirmations de critique',
      links: 'Liens vers les règles',
      profile: 'Modèle de fiche',
      showReadyMessage: 'Afficher le message « prêt » au chargement',
    },
    choices: {
      bar: {
        bar: 'Barre {bar}',
        none: 'Aucune',
      },
      hitPoints: {
        average: 'Moyenne (comme écrit)',
        roll: 'Lancer pour chaque jeton',
      },
      shareJournals: {
        match: 'Partager si le profil correspond',
        name: 'Un personnage par nom',
        never: 'Un personnage par jeton',
      },
      rollsTo: {
        gm: 'Le MJ',
        public: 'Tout le monde',
      },
      cardStyle: {
        full: 'Complètes',
        compact: 'Compactes',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Désactivés',
      },
      profile: {
        none: 'Aucun (attributs CGen_ seulement)',
        custom: '{name} (document)',
      },
    },
    buttons: {
      on: 'Oui',
      off: 'Non',
      menu: 'Menu',
      back: 'Retour',
      settings: 'Paramètres',
      help: 'Commandes',
      helpHandout: 'Document d’aide',
      importSelected: 'Importer les jetons sélectionnés',
      copyTemplate: 'Personnaliser un modèle de fiche',
      check: 'Vérifier le modèle de fiche',
      checkReport: 'Rapport de vérification complet',
      importNamed: 'Importer avec un nom',
      importHandout: 'Importer depuis un document',
      update: 'Mettre à jour les personnages sélectionnés',
      showPlayers: 'Montrer aux joueurs',
      hideReady: 'Masquer au chargement',
    },
    check: {
      title: 'Vérification du modèle de fiche',
      noTemplate:
        'Aucun modèle de fiche n’est choisi : seuls les attributs CGen_ sont écrits. Ils fonctionnent avec n’importe quelle fiche.',
      template: 'Modèle : {name} ({count} attributs).',
      missing:
        'Le document du modèle « {name} » est introuvable : les imports n’écrivent que les attributs CGen_. Choisissez un autre modèle ou recréez le document.',
      sheets: 'Comparé à {count} personnages que CreatureGen n’a pas créés.',
      found: 'Ces personnages utilisent la fiche {names}.',
      wrongSheet:
        'Ce modèle est destiné à la fiche {name}, mais les personnages de la partie utilisent la fiche {found}. Choisissez le modèle {found} ({key}) ou un modèle qui en dérive.',
      couldUse:
        'Pour remplir leur fiche en plus des attributs CGen_, choisissez le modèle {name} ({key}).',
      noSheets:
        'Il n’y a aucun autre personnage avec lequel comparer. Créez un personnage avec votre fiche (un PNJ si elle en propose), ouvrez-le une fois, puis vérifiez de nouveau.',
      share: '{share} % des attributs du modèle se trouvent sur ces personnages.',
      unseen:
        '{count} attributs ne se trouvent sur aucun de ces personnages : {names}. Une fiche ne crée certains attributs qu’à la première utilisation du champ, mais vérifiez qu’il ne s’agit pas de fautes de frappe ou de noms d’une autre fiche.',
      formulas:
        'Ces attributs contiennent une formule de la fiche, qu’une valeur écrite remplace : {names}.',
      suggest:
        'Le modèle {name} ({key}) correspond mieux aux fiches de cette partie : {share} % de ses attributs y sont présents.',
      selectHint:
        'Sélectionnez des jetons avec un profil pour voir ce que chacun écrirait. Une vérification n’écrit rien.',
      values: '{count} valeurs',
      noValues: 'profil lu ; seuls les attributs CGen_ seraient écrits',
      empty: '{count} vides (absents du profil)',
      wouldMake: 'un import créerait un personnage',
      wouldJoin: 'un import le lierait au personnage {name}',
      wouldJoinDiffers: 'un import le lierait au personnage {name}, dont le profil diffère',
      moreTokens: 'Et {count} jetons de plus : voir le rapport complet.',
      skipped: '{count} compétences absentes de la créature laissées telles quelles',
      changes: 'une mise à jour en modifierait {count}',
      sections: {
        problems: 'À examiner ({count})',
        template: 'Modèle',
        sheets: 'Les fiches de la partie',
        tokens: 'Jetons sélectionnés (simulation)',
      },
      more: 'et {count} de plus',
      problems: 'Points à examiner : {count}. Rien n’a été écrit.',
      clean: 'Aucun problème trouvé. Rien n’a été écrit.',
      footer:
        'Créé par !creaturegen check. C’est une simulation : rien n’a été modifié sur les personnages. Relancez-la pour actualiser ce document.',
      was: 'était {value}',
      columns: {
        attribute: 'Attribut',
        field: 'Champ de la créature',
        value: 'Valeur',
        status: 'Remarques',
      },
      status: {
        ok: 'nouveau',
        change: 'modifié',
        empty: 'vide',
        skipped: 'laissé tel quel',
        unseen: 'absent des fiches de la partie',
        formula: 'remplace une formule de la fiche',
      },
    },
    prompts: {
      name: 'Nom de la créature',
      handout: 'Nom du document',
      template: 'Fiche de départ',
      templateName: 'Nom de votre modèle',
      templateDefault: 'Ma fiche',
    },
    abilities: {
      init: 'Init',
      fort: 'Vig',
      ref: 'Réf',
      will: 'Vol',
      attacks: 'Attaques',
      skills: 'Compétences',
      spells: 'Sorts',
      specials: 'Spéciaux',
      statblock: 'Profil',
      describe: 'Décrire',
    },
    cards: {
      initTitle: '{name} : initiative',
      init: 'Initiative',
      fortTitle: '{name} : jet de Vigueur',
      refTitle: '{name} : jet de Réflexes',
      willTitle: '{name} : jet de Volonté',
      fort: 'Vig',
      ref: 'Réf',
      will: 'Vol',
      attacksTitle: '{name} : attaques',
      meleeTitle: '{name} : corps à corps',
      rangedTitle: '{name} : distance',
      melee: 'Corps à corps',
      ranged: 'Distance',
      maneuvers: 'Manœuvres de combat',
      cmbTitle: '{name} : manœuvre de combat',
      cmb: 'BMO',
      cmd: 'DMD',
      bab: 'BBA',
      cr: 'FP',
      xp: 'PX',
      perception: 'Perception',
      attack: 'Attaque',
      damage: 'Dégâts',
      confirm: 'Confirmer le critique',
      critDamage: 'Dégâts critiques (×{multi})',
      threat: '(critique possible)',
      natural1: '(1 naturel)',
      touch: 'contact',
      flatFooted: 'pris au dépourvu',
      plus: 'plus',
      for: 'dégâts',
      or: 'ou',
      skillsTitle: '{name} : compétences',
      skillTitle: '{name} : {skill}',
      noSkills: 'Aucune compétence indiquée.',
      racialModifiers: 'Modificateurs raciaux',
      abilityChecks: 'Tests de caractéristique',
      checkTitle: '{name} : test de {ability}',
      str: 'For',
      dex: 'Dex',
      con: 'Con',
      int: 'Int',
      wis: 'Sag',
      cha: 'Cha',
      feats: 'Dons',
      spellsTitle: '{name} : sorts',
      cl: 'NLS {cl}',
      concentration: 'Concentration',
      concentrationTitle: '{name} : concentration',
      clCheck: 'Test de niveau de lanceur de sorts',
      clCheckTitle: '{name} : test de niveau de lanceur de sorts',
      specialsTitle: '{name} : capacités spéciales',
      aura: 'Aura',
      specialAttacks: 'Attaques spéciales',
      defensiveAbilities: 'Capacités défensives',
      dr: 'RD',
      immune: 'Immunités',
      resist: 'Résistances',
      sr: 'RM',
      weaknesses: 'Faiblesses',
      regeneration: 'Régénération',
      fastHealing: 'Guérison accélérée',
      sq: 'Particularités',
      specialAbilities: 'Capacités spéciales',
      senses: 'Sens',
      defense: 'Défense',
      offense: 'Attaque',
      statistics: 'Statistiques',
      ac: 'CA',
      hp: 'pv',
      saves: 'Jets de sauvegarde',
      speed: 'Vitesse',
      space: 'Espace ; allonge',
      abilities: 'Caractéristiques',
      combat: 'Combat',
      languages: 'Langues',
    },
    messages: {
      readyHint:
        'Collez un profil Pathfinder dans les notes du MJ d’un jeton, sélectionnez le jeton et tapez {command}.',
      legacyState:
        'Les paramètres laissés par CreatureGen 1.32 ont été supprimés. Les styles de carte sont désormais un paramètre.',
      addedToTurnOrder: 'Ajoutés à l’ordre d’initiative : {count}.',
      importSummary: 'Créés ou mis à jour : {made}. Échecs : {failed}.',
      importSummaryLinked:
        'Créés : {made}. Liés à un personnage existant : {linked}. Échecs : {failed}.',
      linked: '(lié au personnage existant)',
      linkedDiffers:
        'Le profil de ce jeton diffère de celui du personnage, il n’a donc pas été utilisé. Pour modifier le personnage, modifiez le profil dans ses notes du MJ et mettez-le à jour.',
      updated: '(mis à jour)',
      unnamedToken: 'Jeton sans nom',
      legacyDesign:
        'Les styles de carte de la 1.32 ont disparu. Choisissez des cartes d’attaque complètes ou compactes dans les paramètres : {command}',
      debugGone:
        'Le journal de débogage de la 1.32 a disparu. Les problèmes sont écrits dans la console des Mods.',
      handoutsRebuilt: 'Les documents Aide et Panneau de commandes ont été recréés.',
      templateMade:
        'Document « {name} » créé à partir du modèle {sheet} et choisi dans les paramètres. Décommentez et modifiez les lignes voulues : les lignes suivantes remplacent les précédentes.',
      templateNotes: [
        'Ce modèle part d’un modèle intégré (la ligne extends ci-dessous).',
        'Pour changer la destination d’une valeur, copiez sa ligne sous la ligne extends sans le #, et changez l’attribut.',
        'Pour omettre un attribut, ajoutez : skip attribut',
        'Une valeur entre guillemets est écrite telle quelle : "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Aucune taille trouvée ; {size} a été utilisée.',
      noName: 'Aucun nom de créature trouvé.',
      missing: 'Introuvable dans le profil : {field}.',
      profileMissing:
        'Le document du modèle de fiche « {name} » est introuvable : seuls les attributs CGen_ ont été écrits.',
      profileLines: 'Lignes non comprises dans le modèle de fiche « {name} » : {lines}',
      pressParse:
        'Fiche Pathfinder Community : ouvrez chaque nouveau personnage, allez dans son onglet NPC et appuyez sur « Parse » pour remplir la fiche à partir des champs du profil. Laissez « Manual Recalc after Parse » coché : le recalcul de la fiche refait les points de vie à la moitié des dés et perd le total du profil.',
    },
    errors: {
      gmOnly: 'Seul le MJ peut utiliser cette commande.',
      unknownCommand: 'Commande inconnue : {command}',
      unknownCommandHint: 'Tapez {command} pour la liste des commandes.',
      badSetting: 'Ce paramètre ou cette valeur n’est pas valide : {key} {value}',
      badSettingHint: 'Ouvrez les paramètres avec {command}.',
      selectTokens: 'Sélectionnez d’abord un ou plusieurs jetons.',
      noStatblock: 'Aucun profil trouvé dans ses notes du MJ.',
      noStatblockHandout: 'Aucun profil trouvé dans ses notes ou ses notes du MJ.',
      noHandout: 'Aucun document ne s’appelle « {name} ».',
      noTemplate:
        'Il n’existe aucun modèle de fiche intégré appelé « {name} ». Choisissez parmi : {sheets}',
      templateExists: 'Le document « {name} » existe déjà. Donnez un autre nom à votre modèle.',
      handoutName: 'Indiquez le nom du document après --from-handout.',
      noPlayer: 'Aucun joueur ne s’appelle « {name} ».',
      notLinked: 'Le jeton ne représente aucun personnage.',
      notCreatureGen: 'Ce personnage n’a pas été créé par CreatureGen.',
      noCharacter: 'Ce personnage n’existe plus.',
      notYours: 'Vous ne contrôlez pas cette créature.',
      noCreatureData: 'Ce personnage n’a pas de données CreatureGen 2.',
      noCreatureDataHint: 'Sélectionnez son jeton et tapez {command} pour le reconstruire.',
      unknownAction: 'Action de créature inconnue : {action}',
      noSuchAttack: 'Cette attaque n’existe pas sur cette créature.',
      noFlavour: 'Cette créature n’a pas de description.',
    },
    help: {
      import:
        'Importe le profil des notes du MJ de chaque jeton sélectionné : crée un personnage et configure le jeton. Sans sélection, affiche le menu.',
      name: 'Donne ce nom au nouveau personnage (un seul jeton).',
      player: 'Crée la créature pour ce joueur : elle va dans son journal et il la contrôle.',
      fromHandout:
        'Importe le profil d’un document. Un jeton sélectionné est aussi configuré pour lui.',
      update:
        'Reconstruit les personnages des jetons sélectionnés à partir de leurs profils modifiés, en conservant le nom, les liens et vos propres capacités de chaque personnage.',
      menu: 'Affiche le menu.',
      config: 'Affiche les paramètres ou en modifie un.',
      template:
        'Copie un modèle de fiche intégré (pf1-roll20 ou pf1-community) dans un document modifiable et le choisit dans les paramètres.',
      check:
        'Vérifie le modèle de fiche sans rien écrire : par rapport aux personnages de la partie et, pour les jetons sélectionnés, aux valeurs que leurs profils écriraient. Le rapport complet va dans le document « CreatureGen - Check ».',
      deck: 'Recrée les documents Aide et Panneau de commandes.',
      help: 'Affiche cette liste.',
      act: 'Ce que lancent les capacités d’une créature. Inutile de la saisir.',
    },
    deck: {
      importTitle: 'Importer',
      importDesc: 'Sélectionnez des jetons avec un profil dans leurs notes du MJ.',
      updateTitle: 'Mettre à jour',
      updateDesc: 'Sélectionnez des jetons dont vous avez modifié le profil du personnage.',
      templatesTitle: 'Modèles de fiche',
      templatesDesc:
        'Copiez un modèle intégré pour le modifier, ou vérifiez celui choisi sans rien écrire.',
      menuTitle: 'Menu et paramètres',
      menuDesc: 'Le menu, les paramètres et la liste des commandes.',
      footer: 'Tout est expliqué dans le document « {help} ».',
    },
    handout: {
      subtitle: 'Des profils Pathfinder aux jetons prêts au combat • v{version}',
      intro:
        'CreatureGen lit un profil Pathfinder (première édition), crée un personnage avec ses attributs et ses capacités, et configure son jeton : nom, points de vie, classe d’armure, taille et vision.',
      quickStart: {
        title: 'Démarrage rapide',
        steps: [
          'Copiez un profil depuis les Archives of Nethys, un PDF ou Hero Lab, de la ligne du nom jusqu’en bas.',
          'Placez un jeton sur la carte, ouvrez ses paramètres et collez le profil dans ses notes du MJ.',
          'Sélectionnez le jeton et tapez !creaturegen.',
          'Utilisez les capacités du jeton : Init, Vig, Réf, Vol, Attaques, Compétences, Sorts et Spéciaux.',
        ],
        shared:
          'Sélectionnez plusieurs jetons pour les importer tous d’un coup. Les jetons d’une même créature partagent un seul personnage, et chacun garde ses propres points de vie. Mettre à jour un personnage partagé le modifie pour tous ses jetons. Le paramètre « Jetons de même nom » change la façon dont les personnages sont partagés.',
      },
      statblocks: {
        title: 'Profils',
        items: [
          'Le profil doit commencer par la ligne du nom et son FP (CR), par exemple « Troll CR 5 ». Le texte au-dessus de la ligne du nom est conservé comme description de la créature.',
          'Les mises en page des Archives of Nethys, de d20pfsrd, des PDF de Paizo et de Hero Lab sont lues, en majuscules comme en minuscules (DEFENSE ou Defense).',
          'Les lignes coupées par un PDF ou par Hero Lab sont recollées.',
          'Les notes du MJ peuvent être en texte brut, en texte enrichi ou mises en forme comme du code.',
          'Un profil peut aussi venir d’un document : !creaturegen --from-handout suivi de son nom lit les notes du document, ou à défaut ses notes du MJ.',
        ],
      },
      commands: {
        title: 'Commandes',
        command: 'Commande',
        does: 'Effet',
      },
      abilities: {
        title: 'Les capacités de la créature',
        intro:
          'Chaque capacité est une courte commande de Mod qui désigne le personnage par son identifiant : le renommer ne pose donc aucun problème. Le Mod lance les dés et dessine la carte.',
        items: [
          'Init lance l’initiative et ajoute les jetons sélectionnés à l’ordre d’initiative.',
          'Vig, Réf et Vol lancent les jets de sauvegarde, avec les éventuels bonus conditionnels affichés en dessous.',
          'Attaques liste chaque option d’attaque. En choisir une lance toutes ses attaques, avec dégâts, critiques possibles, jets de confirmation et dégâts critiques.',
          'Compétences liste les compétences et les tests de caractéristique, et lie les dons aux règles.',
          'Sorts liste chaque bloc de sorts avec liens vers les règles et DD, ainsi que les tests de concentration et de niveau de lanceur de sorts.',
          'Spéciaux liste les auras, attaques spéciales, défenses et particularités, ainsi que le texte de chaque capacité spéciale.',
          'Profil affiche un résumé ; Décrire montre la description à tout le monde.',
        ],
      },
      settings: {
        title: 'Paramètres',
        setting: 'Paramètre',
        default: 'Par défaut',
        does: 'Effet',
        rows: {
          language: 'Langue des cartes, des noms de capacités et des documents.',
          hpBar: 'La barre qui affiche les points de vie, ou aucune.',
          acBar: 'La barre qui affiche la classe d’armure, ou aucune.',
          hitPoints:
            'Utiliser les points de vie du profil, ou les lancer pour chaque jeton, y compris les jetons glissés plus tard depuis le journal.',
          playersSeeHp: 'Permet aux joueurs de voir la barre des points de vie.',
          showName: 'Affiche le nom de la créature sous son jeton.',
          resize: 'Dimensionne le jeton selon l’espace ou la taille de la créature.',
          vision:
            'Donne la vision au jeton, avec la vision dans le noir selon ses sens. La vision nocturne règle son multiplicateur de lumière à 200 % : il voit deux fois plus loin avec n’importe quelle lumière.',
          defaultToken: 'Enregistre le jeton comme jeton par défaut du personnage.',
          shareJournals:
            'Indique si les jetons d’une même créature partagent un seul personnage. match : quand le nom et le profil correspondent. name : un personnage par nom ; le premier personnage est conservé, et un jeton avec un autre profil est configuré à partir de lui. never : un personnage pour chaque jeton.',
          rollsTo: 'Les jets sont chuchotés au MJ ou montrés à tout le monde.',
          cardStyle: 'Cartes d’attaque complètes, ou une ligne par attaque.',
          critConfirm: 'Lance une confirmation en cas de critique possible.',
          links: 'Vers où pointent les noms de sorts, de dons et de compétences.',
          profile:
            'Les champs de quelle fiche de personnage remplir en plus : un modèle intégré ou votre propre document de modèle.',
          showReadyMessage:
            "Chuchote au MJ une courte carte avec les boutons Menu, Aide et Paramètres à chaque démarrage du bac à sable de l'API.",
        },
      },
      profiles: {
        title: 'Modèles de fiche',
        intro:
          'CreatureGen écrit toujours ses attributs CGen_, que ses capacités utilisent avec n’importe quelle fiche. Un modèle de fiche remplit aussi les champs propres d’une fiche de personnage. Choisissez-en un sous Modèle de fiche dans les paramètres :',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20) : remplit directement la fiche de PNJ et marque le personnage comme PNJ.',
          'Pathfinder Community (pf1-community) : remplit les champs d’import de profil du PNJ. Ouvrez l’onglet NPC du personnage et appuyez sur « Parse » pour calculer les totaux. CreatureGen coche « Manual Recalc after Parse », car le recalcul de la fiche refait les points de vie à la moitié des dés et perd le total du profil. Appuyer plus tard sur le bouton « Recalc » de la fiche elle-même a le même effet.',
        ],
        custom:
          'Pour modifier un modèle ou remplir une autre fiche, créez le vôtre : appuyez sur Personnaliser un modèle de fiche dans le menu, ou tapez !creaturegen template pf1-roll20 Ma fiche. Cela crée un document appelé « {prefix} » suivi de son nom. Chaque ligne contient un champ de créature, un signe égal et l’attribut de la fiche :',
        rules:
          'Ajoutez |max pour écrire le maximum d’un attribut. Une valeur entre guillemets est écrite telle quelle. « extends » sur la première ligne part d’un modèle intégré, et une ligne ultérieure pour le même attribut remplace la précédente. « skip » omet un attribut. skill:Stealth est le bonus d’une compétence ; une compétence que la créature ne possède pas est laissée telle quelle. Les lignes commençant par # sont des remarques.',
        check:
          'Pour tester un modèle avant d’importer, appuyez sur Vérifier le modèle de fiche dans le menu, ou tapez !creaturegen check. Rien n’est écrit. La vérification compare le modèle aux attributs des personnages que CreatureGen n’a pas créés, et signale les noms qu’aucun d’eux ne possède, les champs que la fiche calcule par une formule et un modèle intégré mieux adapté. Sélectionnez d’abord des jetons pour voir chaque valeur que leurs profils écriraient et ce qu’une mise à jour modifierait.',
        fields: 'Champs de créature :',
      },
      languages: {
        title: 'Langues',
        body: 'Choisissez la langue avec {command} <code>.',
        switch: 'Cliquez sur un code pour passer à cette langue.',
        colCode: 'Code',
        colName: 'Langue',
        colNative: 'Nom natif',
      },
      upgrading: {
        title: 'Mise à niveau depuis la 1.32',
        items: [
          'Les personnages créés par la 1.32 conservent leurs attributs CGen_ : les macros qui les utilisent fonctionnent toujours.',
          'Sélectionnez un jeton de la 1.32 et tapez !creaturegen --update pour remplacer ses anciennes capacités par les nouvelles. Les capacités que vous avez ajoutées vous-même sont conservées.',
          'Les anciennes options fonctionnent toujours : -name, -player et -help. -set-design et -set-attack renvoient désormais aux paramètres.',
          'cgen_tmp.js et cgen_confirm.js ne sont plus nécessaires : la confirmation des critiques est intégrée.',
        ],
      },
      troubleshooting: {
        title: 'Dépannage',
        items: [
          'Aucun profil trouvé : les notes du MJ doivent commencer par la ligne du nom et le FP de la créature. Vérifiez que le collage a conservé les retours à la ligne.',
          'Une section manque sur les cartes : le profil utilise peut-être un intitulé que CreatureGen ne connaît pas. Sélectionnez le jeton et lancez !creaturegen check pour voir ce qui a été lu.',
          'Les champs propres de la fiche restent vides : choisissez un modèle de fiche dans les paramètres, puis mettez à jour le personnage avec !creaturegen --update. Lancez !creaturegen check pour comparer le modèle aux fiches de votre partie.',
          'Les totaux de la fiche Pathfinder Community sont faux : appuyez sur « Parse » dans l’onglet NPC avec « Manual Recalc after Parse » coché.',
        ],
      },
      credits: {
        title: 'Crédits',
        original: 'Écrit par',
        maintainer: 'Version 2 par',
        fixes: 'Corrections ultérieures par Dan Power (le préfixe CGen_, 2016) et Riley D. (2017).',
        ogl: 'Les profils Pathfinder sont du contenu ludique libre (Open Game Content) sous l’Open Game Licence ; Pathfinder est une marque de Paizo Inc.',
      },
      footer: 'Les boutons se trouvent dans le document « {deck} ».',
    },
  };

  var localeDe = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Einstellungen',
      help: 'CreatureGen - Befehle',
      import: 'CreatureGen - Import',
    },
    ready: {
      body: 'CreatureGen {version} ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
    menu: {
      intro:
        'Füge einen Pathfinder-Spielwerteblock in die SL-Notizen eines Tokens ein, wähle das Token aus und importiere es.',
      version: 'Version {version}',
      settingsTitle: 'Einstellungen und Hilfe',
    },
    sections: {
      general: 'Allgemein',
      token: 'Tokens',
      cards: 'Würfe und Karten',
    },
    settings: {
      language: 'Sprache',
      hpBar: 'Leiste für Trefferpunkte',
      acBar: 'Leiste für Rüstungsklasse',
      hitPoints: 'Trefferpunkte',
      playersSeeHp: 'Spieler sehen Trefferpunkte',
      showName: 'Tokennamen anzeigen',
      resize: 'Tokengröße an Kreatur anpassen',
      vision: 'Tokens erhalten Sicht',
      defaultToken: 'Standardtoken festlegen',
      shareJournals: 'Gleichnamige Tokens',
      rollsTo: 'Würfe gehen an',
      cardStyle: 'Angriffskarten',
      critConfirm: 'Kritische Treffer bestätigen',
      links: 'Regel-Links',
      profile: 'Bogenvorlage',
      showReadyMessage: 'Bereit-Meldung beim Laden zeigen',
    },
    choices: {
      bar: {
        bar: 'Leiste {bar}',
        none: 'Keine',
      },
      hitPoints: {
        average: 'Durchschnitt (wie angegeben)',
        roll: 'Für jedes Token würfeln',
      },
      shareJournals: {
        match: 'Teilen bei gleichen Werten',
        name: 'Ein Journal pro Name',
        never: 'Ein Journal für jedes Token',
      },
      rollsTo: {
        gm: 'Den SL',
        public: 'Alle',
      },
      cardStyle: {
        full: 'Vollständig',
        compact: 'Kompakt',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Aus',
      },
      profile: {
        none: 'Keine (nur CGen_-Attribute)',
        custom: '{name} (Handout)',
      },
    },
    buttons: {
      on: 'An',
      off: 'Aus',
      menu: 'Menü',
      back: 'Zurück',
      settings: 'Einstellungen',
      help: 'Befehle',
      helpHandout: 'Hilfe-Handout',
      importSelected: 'Ausgewählte Tokens importieren',
      copyTemplate: 'Bogenvorlage anpassen',
      check: 'Bogenvorlage prüfen',
      checkReport: 'Vollständiger Prüfbericht',
      importNamed: 'Mit Namen importieren',
      importHandout: 'Aus Handout importieren',
      update: 'Ausgewählte Journale aktualisieren',
      showPlayers: 'Spielern zeigen',
      hideReady: 'Beim Laden ausblenden',
    },
    check: {
      title: 'Prüfung der Bogenvorlage',
      noTemplate:
        'Es ist keine Bogenvorlage gewählt, daher werden nur die CGen_-Attribute geschrieben. Sie funktionieren mit jedem Bogen.',
      template: 'Vorlage: {name} ({count} Attribute).',
      missing:
        'Das Vorlagen-Handout „{name}“ fehlt, daher schreiben Importe nur die CGen_-Attribute. Wähle eine andere Vorlage oder erstelle das Handout neu.',
      sheets: 'Verglichen mit {count} Charakteren, die nicht von CreatureGen erstellt wurden.',
      found: 'Diese Charaktere nutzen den Bogen {names}.',
      wrongSheet:
        'Diese Vorlage ist für den Bogen {name}, aber die Charaktere der Partie nutzen den Bogen {found}. Wähle die Vorlage {found} ({key}) oder eine darauf basierende.',
      couldUse:
        'Um neben den CGen_-Attributen auch ihren Bogen auszufüllen, wähle die Vorlage {name} ({key}).',
      noSheets:
        'Es gibt keine anderen Charaktere zum Vergleichen. Erstelle einen Charakter mit deinem Bogen (einen NSC, falls der Bogen das kennt), öffne ihn einmal und prüfe erneut.',
      share: '{share} % der Attribute der Vorlage sind auf diesen Charakteren vorhanden.',
      unseen:
        '{count} Attribute sind auf keinem dieser Charaktere: {names}. Manche Bögen legen ein Attribut erst an, wenn sein Feld zum ersten Mal benutzt wird, aber prüfe diese auf Tippfehler oder Namen eines anderen Bogens.',
      formulas:
        'Diese Attribute enthalten eine Formel des Bogens, die ein geschriebener Wert ersetzt: {names}.',
      suggest:
        'Die Vorlage {name} ({key}) passt besser zu den Bögen dieser Partie: {share} % ihrer Attribute sind vorhanden.',
      selectHint:
        'Wähle Tokens mit Spielwerteblöcken aus, um zu sehen, was jedes schreiben würde. Eine Prüfung schreibt nichts.',
      values: '{count} Werte',
      noValues: 'Spielwerteblock gelesen; nur die CGen_-Attribute würden geschrieben',
      empty: '{count} leer (nicht im Spielwerteblock)',
      wouldMake: 'ein Import würde ein Journal erstellen',
      wouldJoin: 'ein Import würde es mit dem Journal {name} verknüpfen',
      wouldJoinDiffers:
        'ein Import würde es mit dem Journal {name} verknüpfen, dessen Spielwerteblock abweicht',
      moreTokens: 'Und {count} weitere Tokens: siehe den vollständigen Bericht.',
      skipped: '{count} fehlende Fertigkeiten unverändert gelassen',
      changes: 'eine Aktualisierung würde {count} ändern',
      sections: {
        problems: 'Zu prüfen ({count})',
        template: 'Vorlage',
        sheets: 'Die Bögen der Partie',
        tokens: 'Ausgewählte Tokens (Probelauf)',
      },
      more: 'und {count} weitere',
      problems: 'Zu prüfende Punkte: {count}. Es wurde nichts geschrieben.',
      clean: 'Keine Probleme gefunden. Es wurde nichts geschrieben.',
      footer:
        'Erstellt von !creaturegen check. Es ist ein Probelauf: An den Charakteren wurde nichts geändert. Führe ihn erneut aus, um dieses Handout zu aktualisieren.',
      was: 'war {value}',
      columns: {
        attribute: 'Attribut',
        field: 'Kreaturfeld',
        value: 'Wert',
        status: 'Hinweise',
      },
      status: {
        ok: 'neu',
        change: 'ändert sich',
        empty: 'leer',
        skipped: 'unverändert',
        unseen: 'nicht auf den Bögen der Partie',
        formula: 'ersetzt eine Formel des Bogens',
      },
    },
    prompts: {
      name: 'Name der Kreatur',
      handout: 'Name des Handouts',
      template: 'Ausgangsbogen',
      templateName: 'Name deiner Vorlage',
      templateDefault: 'Mein Bogen',
    },
    abilities: {
      init: 'Init',
      fort: 'Zäh',
      ref: 'Ref',
      will: 'Wil',
      attacks: 'Angriffe',
      skills: 'Fertigk.',
      spells: 'Zauber',
      specials: 'Spezial',
      statblock: 'Werte',
      describe: 'Beschreiben',
    },
    cards: {
      initTitle: '{name}: Initiative',
      init: 'Initiative',
      fortTitle: '{name}: Zähigkeitswurf',
      refTitle: '{name}: Reflexwurf',
      willTitle: '{name}: Willenswurf',
      fort: 'Zäh',
      ref: 'Ref',
      will: 'Wil',
      attacksTitle: '{name}: Angriffe',
      meleeTitle: '{name}: Nahkampf',
      rangedTitle: '{name}: Fernkampf',
      melee: 'Nahkampf',
      ranged: 'Fernkampf',
      maneuvers: 'Kampfmanöver',
      cmbTitle: '{name}: Kampfmanöver',
      cmb: 'KMB',
      cmd: 'KMV',
      bab: 'GAB',
      cr: 'HG',
      xp: 'EP',
      perception: 'Wahrnehmung',
      attack: 'Angriff',
      damage: 'Schaden',
      confirm: 'Kritischen Treffer bestätigen',
      critDamage: 'Kritischer Schaden (×{multi})',
      threat: '(kritische Bedrohung)',
      natural1: '(natürliche 1)',
      touch: 'Berührung',
      flatFooted: 'auf dem falschen Fuß',
      plus: 'plus',
      for: 'Schaden',
      or: 'oder',
      skillsTitle: '{name}: Fertigkeiten',
      skillTitle: '{name}: {skill}',
      noSkills: 'Keine Fertigkeiten angegeben.',
      racialModifiers: 'Volksmodifikatoren',
      abilityChecks: 'Attributswürfe',
      checkTitle: '{name}: Wurf auf {ability}',
      str: 'ST',
      dex: 'GE',
      con: 'KO',
      int: 'IN',
      wis: 'WE',
      cha: 'CH',
      feats: 'Talente',
      spellsTitle: '{name}: Zauber',
      cl: 'ZS {cl}',
      concentration: 'Konzentration',
      concentrationTitle: '{name}: Konzentration',
      clCheck: 'Zauberstufenwurf',
      clCheckTitle: '{name}: Zauberstufenwurf',
      specialsTitle: '{name}: besondere Fähigkeiten',
      aura: 'Aura',
      specialAttacks: 'Besondere Angriffe',
      defensiveAbilities: 'Defensive Fähigkeiten',
      dr: 'SR',
      immune: 'Immunitäten',
      resist: 'Resistenzen',
      sr: 'ZR',
      weaknesses: 'Schwächen',
      regeneration: 'Regeneration',
      fastHealing: 'Schnelle Heilung',
      sq: 'BE',
      specialAbilities: 'Besondere Fähigkeiten',
      senses: 'Sinne',
      defense: 'Verteidigung',
      offense: 'Angriff',
      statistics: 'Spielwerte',
      ac: 'RK',
      hp: 'TP',
      saves: 'Rettungswürfe',
      speed: 'Bewegungsrate',
      space: 'Angriffsfläche; Reichweite',
      abilities: 'Attribute',
      combat: 'Kampf',
      languages: 'Sprachen',
    },
    messages: {
      readyHint:
        'Füge einen Pathfinder-Spielwerteblock in die SL-Notizen eines Tokens ein, wähle das Token aus und tippe {command}.',
      legacyState:
        'Von CreatureGen 1.32 hinterlassene Einstellungen wurden entfernt. Kartendesigns sind jetzt eine Einstellung.',
      addedToTurnOrder: 'Zur Initiativeliste hinzugefügt: {count}.',
      importSummary: 'Erstellt oder aktualisiert: {made}. Fehlgeschlagen: {failed}.',
      importSummaryLinked:
        'Erstellt: {made}. Mit einem vorhandenen Journal verknüpft: {linked}. Fehlgeschlagen: {failed}.',
      linked: '(mit dem vorhandenen Journal verknüpft)',
      linkedDiffers:
        'Der Spielwerteblock dieses Tokens weicht von dem des Journals ab und wurde daher nicht verwendet. Um das Journal zu ändern, bearbeite den Spielwerteblock in seinen SL-Notizen und aktualisiere es.',
      updated: '(aktualisiert)',
      unnamedToken: 'Unbenanntes Token',
      legacyDesign:
        'Die Kartendesigns aus 1.32 gibt es nicht mehr. Wähle vollständige oder kompakte Angriffskarten in den Einstellungen: {command}',
      debugGone:
        'Das Debug-Protokoll aus 1.32 gibt es nicht mehr. Probleme werden in die Mod-Konsole geschrieben.',
      handoutsRebuilt: 'Die Handouts Hilfe und Command Deck wurden neu erstellt.',
      templateMade:
        'Das Handout „{name}“ wurde aus der Vorlage {sheet} erstellt und in den Einstellungen gewählt. Entferne die Kommentarzeichen vor den gewünschten Zeilen und ändere sie: Spätere Zeilen ersetzen frühere.',
      templateNotes: [
        'Diese Vorlage baut auf einer eingebauten auf (die extends-Zeile unten).',
        'Um zu ändern, wohin ein Wert geht, kopiere seine Zeile ohne das # unter die extends-Zeile und ändere das Attribut.',
        'Um ein Attribut wegzulassen, füge hinzu: skip Attribut',
        'Ein Wert in Anführungszeichen wird unverändert geschrieben: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Keine Größe gefunden; {size} wurde verwendet.',
      noName: 'Kein Kreaturname gefunden.',
      missing: 'Nicht im Spielwerteblock gefunden: {field}.',
      profileMissing:
        'Das Bogenvorlagen-Handout für „{name}“ wurde nicht gefunden, daher wurden nur CGen_-Attribute geschrieben.',
      profileLines: 'Nicht verstandene Zeilen in der Bogenvorlage „{name}“: {lines}',
      pressParse:
        'Pathfinder-Community-Bogen: Öffne jedes neue Journal, gehe zum NPC-Reiter und drücke „Parse“, um den Bogen aus den Spielwertefeldern auszufüllen. Lass „Manual Recalc after Parse“ angehakt: Die Neuberechnung des Bogens ermittelt die Trefferpunkte erneut mit halben Würfeln und verliert die Summe aus dem Spielwerteblock.',
    },
    errors: {
      gmOnly: 'Nur der SL kann diesen Befehl verwenden.',
      unknownCommand: 'Unbekannter Befehl: {command}',
      unknownCommandHint: 'Tippe {command} für eine Liste der Befehle.',
      badSetting: 'Diese Einstellung oder dieser Wert ist ungültig: {key} {value}',
      badSettingHint: 'Öffne die Einstellungen mit {command}.',
      selectTokens: 'Wähle zuerst ein oder mehrere Tokens aus.',
      noStatblock: 'In den SL-Notizen wurde kein Spielwerteblock gefunden.',
      noStatblockHandout: 'In den Notizen oder SL-Notizen wurde kein Spielwerteblock gefunden.',
      noHandout: 'Es gibt kein Handout namens „{name}“.',
      noTemplate: 'Es gibt keine eingebaute Bogenvorlage namens „{name}“. Wähle eine von: {sheets}',
      templateExists:
        'Das Handout „{name}“ existiert bereits. Gib deiner Vorlage einen anderen Namen.',
      handoutName: 'Gib den Namen des Handouts nach --from-handout an.',
      noPlayer: 'Es gibt keinen Spieler namens „{name}“.',
      notLinked: 'Das Token repräsentiert kein Journal.',
      notCreatureGen: 'Das Journal wurde nicht von CreatureGen erstellt.',
      noCharacter: 'Dieses Journal existiert nicht mehr.',
      notYours: 'Du kontrollierst diese Kreatur nicht.',
      noCreatureData: 'Dieses Journal hat keine Daten von CreatureGen 2.',
      noCreatureDataHint: 'Wähle sein Token aus und tippe {command}, um es neu zu erstellen.',
      unknownAction: 'Unbekannte Kreaturaktion: {action}',
      noSuchAttack: 'Diesen Angriff hat die Kreatur nicht.',
      noFlavour: 'Diese Kreatur hat keine Beschreibung.',
    },
    help: {
      import:
        'Importiert den Spielwerteblock aus den SL-Notizen jedes ausgewählten Tokens: erstellt ein Journal und richtet das Token ein. Ist nichts ausgewählt, wird das Menü angezeigt.',
      name: 'Gibt dem neuen Journal diesen Namen (nur ein Token).',
      player:
        'Erstellt die Kreatur für diesen Spieler: Sie kommt in sein Journal und er kontrolliert sie.',
      fromHandout:
        'Importiert den Spielwerteblock aus einem Handout. Ein ausgewähltes Token wird ebenfalls dafür eingerichtet.',
      update:
        'Erstellt die Journale der ausgewählten Tokens aus ihren bearbeiteten Spielwerteblöcken neu und behält dabei Namen, Verknüpfungen und eigene Fähigkeiten jedes Journals.',
      menu: 'Zeigt das Menü.',
      config: 'Zeigt die Einstellungen oder ändert eine.',
      template:
        'Kopiert eine eingebaute Bogenvorlage (pf1-roll20 oder pf1-community) in ein Handout, das du ändern kannst, und wählt sie in den Einstellungen.',
      check:
        'Prüft die Bogenvorlage, ohne etwas zu schreiben: gegen die eigenen Charaktere der Partie und, bei ausgewählten Tokens, gegen die Werte, die ihre Spielwerteblöcke schreiben würden. Der vollständige Bericht steht im Handout „CreatureGen - Check“.',
      deck: 'Erstellt die Handouts Hilfe und Command Deck neu.',
      help: 'Zeigt diese Liste.',
      act: 'Wird von den Fähigkeiten einer Kreatur ausgeführt. Du musst es nicht eintippen.',
    },
    deck: {
      importTitle: 'Import',
      importDesc: 'Wähle Tokens mit einem Spielwerteblock in ihren SL-Notizen aus.',
      updateTitle: 'Aktualisieren',
      updateDesc: 'Wähle Tokens aus, deren Journal-Spielwerteblöcke du bearbeitet hast.',
      templatesTitle: 'Bogenvorlagen',
      templatesDesc:
        'Kopiere eine eingebaute Vorlage, um sie zu ändern, oder prüfe die gewählte, ohne etwas zu schreiben.',
      menuTitle: 'Menü und Einstellungen',
      menuDesc: 'Das Menü, die Einstellungen und die Befehlsliste.',
      footer: 'Alles wird im Handout „{help}“ erklärt.',
    },
    handout: {
      subtitle: 'Pathfinder-Spielwerteblöcke zu kampfbereiten Tokens • v{version}',
      intro:
        'CreatureGen liest einen Spielwerteblock für Pathfinder (erste Edition), erstellt ein Journal mit seinen Attributen und Fähigkeiten und richtet das Token ein: Name, Trefferpunkte, Rüstungsklasse, Größe und Sicht.',
      quickStart: {
        title: 'Schnellstart',
        steps: [
          'Kopiere einen Spielwerteblock aus den Archives of Nethys, einem PDF oder Hero Lab, von der Namenszeile an.',
          'Lege ein Token auf die Karte, öffne seine Einstellungen und füge den Spielwerteblock in seine SL-Notizen ein.',
          'Wähle das Token aus und tippe !creaturegen.',
          'Nutze die Fähigkeiten des Tokens: Init, Zäh, Ref, Wil, Angriffe, Fertigk., Zauber und Spezial.',
        ],
        shared:
          'Wähle mehrere Tokens aus, um sie alle auf einmal zu importieren. Tokens für dieselbe Kreatur teilen sich ein Journal, und jedes behält seine eigenen Trefferpunkte. Wird ein geteiltes Journal aktualisiert, ändert es sich für alle seine Tokens. Die Einstellung Gleichnamige Tokens legt fest, wie Journale geteilt werden.',
      },
      statblocks: {
        title: 'Spielwerteblöcke',
        items: [
          'Der Spielwerteblock muss mit der Namenszeile und ihrem HG beginnen, zum Beispiel „Troll CR 5“. Text über der Namenszeile wird als Beschreibung der Kreatur übernommen.',
          'Layouts aus den Archives of Nethys, von d20pfsrd, aus Paizo-PDFs und aus Hero Lab werden gelesen, in jeder Schreibweise (DEFENSE oder Defense).',
          'Zeilen, die ein PDF oder Hero Lab umgebrochen hat, werden wieder zusammengefügt.',
          'SL-Notizen können einfacher Text, formatierter Text oder als Code formatiert sein.',
          'Ein Spielwerteblock kann auch aus einem Handout stammen: !creaturegen --from-handout, gefolgt von dessen Namen, liest die Notizen des Handouts oder andernfalls seine SL-Notizen.',
        ],
      },
      commands: {
        title: 'Befehle',
        command: 'Befehl',
        does: 'Funktion',
      },
      abilities: {
        title: 'Die Fähigkeiten der Kreatur',
        intro:
          'Jede Fähigkeit ist ein kurzer Mod-Befehl, der das Journal über seine ID benennt, daher kann das Journal gefahrlos umbenannt werden. Der Mod würfelt und zeichnet die Karte.',
        items: [
          'Init würfelt die Initiative und fügt die ausgewählten Tokens der Initiativeliste hinzu.',
          'Zäh, Ref und Wil würfeln Rettungswürfe, darunter werden bedingte Boni angezeigt.',
          'Angriffe listet jede Angriffsoption auf. Wählst du eine, werden alle ihre Angriffe gewürfelt, mit Schaden, kritischen Bedrohungen, Bestätigungswürfen und kritischem Schaden.',
          'Fertigk. listet die Fertigkeiten und Attributswürfe auf und verlinkt die Talente mit den Regeln.',
          'Zauber listet jeden Zauberblock mit Regel-Links und SG auf, dazu Konzentrations- und Zauberstufenwürfe.',
          'Spezial listet Auren, besondere Angriffe, Verteidigungen und Eigenschaften auf, dazu den Text jeder besonderen Fähigkeit.',
          'Werte zeigt eine Zusammenfassung; Beschreiben zeigt allen die Beschreibung.',
        ],
      },
      settings: {
        title: 'Einstellungen',
        setting: 'Einstellung',
        default: 'Standard',
        does: 'Funktion',
        rows: {
          language: 'Sprache für Karten, Fähigkeitsnamen und Handouts.',
          hpBar: 'Die Leiste, die die Trefferpunkte zeigt, oder keine.',
          acBar: 'Die Leiste, die die Rüstungsklasse zeigt, oder keine.',
          hitPoints:
            'Die Trefferpunkte aus dem Spielwerteblock verwenden oder für jedes Token würfeln, auch für Tokens, die später aus dem Journal gezogen werden.',
          playersSeeHp: 'Lässt Spieler die Trefferpunkteleiste sehen.',
          showName: 'Zeigt den Namen der Kreatur unter ihrem Token.',
          resize: 'Bemisst das Token nach Angriffsfläche oder Größe der Kreatur.',
          vision:
            'Gibt dem Token Sicht, mit Dunkelsicht aus seinen Sinnen. Dämmersicht setzt seinen Lichtmultiplikator auf 200 %, sodass es bei jedem Licht doppelt so weit sieht.',
          defaultToken: 'Speichert das Token als Standardtoken des Journals.',
          shareJournals:
            'Ob Tokens für dieselbe Kreatur ein Journal teilen. match: wenn Name und Spielwerteblock übereinstimmen. name: ein Journal pro Name; das erste Journal bleibt, und ein Token mit einem anderen Spielwerteblock wird danach eingerichtet. never: ein Journal für jedes Token.',
          rollsTo: 'Ob Würfe dem SL zugeflüstert oder allen gezeigt werden.',
          cardStyle: 'Vollständige Angriffskarten oder eine Zeile pro Angriff.',
          critConfirm: 'Würfelt bei einer kritischen Bedrohung einen Bestätigungswurf.',
          links: 'Wohin Zauber-, Talent- und Fertigkeitsnamen verlinken.',
          profile:
            'Welche Felder eines Charakterbogens zusätzlich ausgefüllt werden: eine eingebaute Vorlage oder dein eigenes Vorlagen-Handout.',
          showReadyMessage:
            'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
        },
      },
      profiles: {
        title: 'Bogenvorlagen',
        intro:
          'CreatureGen schreibt immer seine CGen_-Attribute, die seine Fähigkeiten mit jedem Bogen nutzen. Eine Bogenvorlage füllt zusätzlich die eigenen Felder eines Charakterbogens aus. Wähle eine unter Bogenvorlage in den Einstellungen:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): füllt den NSC-Bogen direkt aus und markiert das Journal als NSC.',
          'Pathfinder Community (pf1-community): füllt die Importfelder für den NSC-Spielwerteblock aus. Öffne den NPC-Reiter des Journals und drücke „Parse“, um die Summen zu berechnen. CreatureGen hakt „Manual Recalc after Parse“ an, weil die Neuberechnung des Bogens die Trefferpunkte erneut mit halben Würfeln ermittelt und die Summe aus dem Spielwerteblock verliert. Drückst du später die eigene Schaltfläche „Recalc“ des Bogens, passiert dasselbe.',
        ],
        custom:
          'Um eine Vorlage zu ändern oder einen anderen Bogen auszufüllen, erstelle deine eigene: Drücke Bogenvorlage anpassen im Menü oder tippe !creaturegen template pf1-roll20 Mein Bogen. Es entsteht ein Handout namens „{prefix}“, gefolgt von ihrem Namen. Jede Zeile besteht aus einem Kreaturfeld, einem Gleichheitszeichen und dem Attribut des Bogens:',
        rules:
          'Füge |max hinzu, um das Maximum eines Attributs zu schreiben. Ein Wert in Anführungszeichen wird unverändert geschrieben. „extends“ in der ersten Zeile baut auf einer eingebauten Vorlage auf, und eine spätere Zeile für dasselbe Attribut ersetzt eine frühere. „skip“ lässt ein Attribut weg. skill:Stealth ist der Bonus einer einzelnen Fertigkeit; eine Fertigkeit, die die Kreatur nicht hat, bleibt unberührt. Zeilen, die mit # beginnen, sind Notizen.',
        check:
          'Um eine Vorlage vor dem Import zu testen, drücke Bogenvorlage prüfen im Menü oder tippe !creaturegen check. Dabei wird nichts geschrieben. Die Vorlage wird mit den Attributen der Charaktere verglichen, die nicht von CreatureGen erstellt wurden, und es werden Namen angezeigt, die keiner davon hat, Felder, die der Bogen per Formel berechnet, und eine eingebaute Vorlage, die besser passt. Wähle zuerst Tokens aus, um jeden Wert zu sehen, den ihre Spielwerteblöcke schreiben würden, und was eine Aktualisierung ändern würde.',
        fields: 'Kreaturfelder:',
      },
      languages: {
        title: 'Sprachen',
        body: 'Wähle die Sprache mit {command} <code>.',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
        colCode: 'Code',
        colName: 'Sprache',
        colNative: 'Eigener Name',
      },
      upgrading: {
        title: 'Umstieg von 1.32',
        items: [
          'Von 1.32 erstellte Journale behalten ihre CGen_-Attribute, daher funktionieren Makros, die sie nutzen, weiterhin.',
          'Wähle ein Token aus 1.32 aus und tippe !creaturegen --update, um seine alten Fähigkeiten durch die neuen zu ersetzen. Selbst hinzugefügte Fähigkeiten bleiben erhalten.',
          'Die alten Optionen funktionieren weiterhin: -name, -player und -help. -set-design und -set-attack verweisen jetzt auf die Einstellungen.',
          'cgen_tmp.js und cgen_confirm.js werden nicht mehr benötigt: Die Bestätigung kritischer Treffer ist eingebaut.',
        ],
      },
      troubleshooting: {
        title: 'Fehlerbehebung',
        items: [
          'Kein Spielwerteblock gefunden: Die SL-Notizen müssen mit der Namenszeile der Kreatur und ihrem HG beginnen. Prüfe, ob beim Einfügen die Zeilenumbrüche erhalten blieben.',
          'Auf den Karten fehlt ein Abschnitt: Der Spielwerteblock verwendet vielleicht eine Überschrift, die CreatureGen nicht kennt. Wähle das Token aus und führe !creaturegen check aus, um zu sehen, was gelesen wurde.',
          'Die eigenen Felder des Bogens bleiben leer: Wähle in den Einstellungen eine Bogenvorlage und aktualisiere dann das Journal mit !creaturegen --update. Führe !creaturegen check aus, um die Vorlage mit den Bögen deiner Partie zu vergleichen.',
          'Die Summen auf dem Pathfinder-Community-Bogen sind falsch: Drücke „Parse“ im NPC-Reiter, wobei „Manual Recalc after Parse“ angehakt ist.',
        ],
      },
      credits: {
        title: 'Mitwirkende',
        original: 'Geschrieben von',
        maintainer: 'Version 2 von',
        fixes: 'Spätere Korrekturen von Dan Power (das Präfix CGen_, 2016) und Riley D. (2017).',
        ogl: 'Pathfinder-Spielwerteblöcke sind Open Game Content unter der Open Game Licence; Pathfinder ist eine Marke von Paizo Inc.',
      },
      footer: 'Die Schaltflächen sind im Handout „{deck}“.',
    },
  };

  var localeEl = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Ρυθμίσεις',
      help: 'CreatureGen - Εντολές',
      import: 'CreatureGen - Εισαγωγή',
    },
    ready: {
      body: 'Το CreatureGen {version} είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    menu: {
      intro:
        'Επικολλήστε ένα statblock του Pathfinder στις σημειώσεις GM ενός πιονιού, επιλέξτε το πιόνι και μετά εισαγάγετέ το.',
      version: 'Έκδοση {version}',
      settingsTitle: 'Ρυθμίσεις και βοήθεια',
    },
    sections: {
      general: 'Γενικά',
      token: 'Πιόνια',
      cards: 'Ρίψεις και κάρτες',
    },
    settings: {
      language: 'Γλώσσα',
      hpBar: 'Μπάρα πόντων ζωής',
      acBar: 'Μπάρα κλάσης θωράκισης',
      hitPoints: 'Πόντοι ζωής',
      playersSeeHp: 'Οι παίκτες βλέπουν τους ΠΖ',
      showName: 'Εμφάνιση ονόματος πιονιού',
      resize: 'Μέγεθος πιονιών κατά το πλάσμα',
      vision: 'Όραση στα πιόνια',
      defaultToken: 'Ορισμός προεπιλεγμένου πιονιού',
      shareJournals: 'Πιόνια με ίδιο όνομα',
      rollsTo: 'Οι ρίψεις πηγαίνουν σε',
      cardStyle: 'Κάρτες επίθεσης',
      critConfirm: 'Ρίψεις επιβεβαίωσης κρίσιμου',
      links: 'Σύνδεσμοι κανόνων',
      profile: 'Πρότυπο φύλλου',
      showReadyMessage: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
    },
    choices: {
      bar: {
        bar: 'Μπάρα {bar}',
        none: 'Καμία',
      },
      hitPoints: {
        average: 'Μέσος όρος (όπως γράφεται)',
        roll: 'Ρίψη για κάθε πιόνι',
      },
      shareJournals: {
        match: 'Κοινό όταν ταιριάζει το statblock',
        name: 'Ένα journal ανά όνομα',
        never: 'Ένα journal για κάθε πιόνι',
      },
      rollsTo: {
        gm: 'Τον GM',
        public: 'Όλους',
      },
      cardStyle: {
        full: 'Πλήρεις',
        compact: 'Συμπαγείς',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Ανενεργό',
      },
      profile: {
        none: 'Κανένα (μόνο χαρακτηριστικά CGen_)',
        custom: '{name} (φυλλάδιο)',
      },
    },
    buttons: {
      on: 'Ενεργό',
      off: 'Ανενεργό',
      menu: 'Μενού',
      back: 'Πίσω',
      settings: 'Ρυθμίσεις',
      help: 'Εντολές',
      helpHandout: 'Φυλλάδιο βοήθειας',
      importSelected: 'Εισαγωγή επιλεγμένων πιονιών',
      copyTemplate: 'Προσαρμογή προτύπου φύλλου',
      check: 'Έλεγχος προτύπου φύλλου',
      checkReport: 'Πλήρης αναφορά ελέγχου',
      importNamed: 'Εισαγωγή με όνομα',
      importHandout: 'Εισαγωγή από φυλλάδιο',
      update: 'Ενημέρωση επιλεγμένων journal',
      showPlayers: 'Εμφάνιση στους παίκτες',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
    },
    check: {
      title: 'Έλεγχος προτύπου φύλλου',
      noTemplate:
        'Δεν έχει επιλεγεί πρότυπο φύλλου, οπότε γράφονται μόνο τα χαρακτηριστικά CGen_. Λειτουργούν με οποιοδήποτε φύλλο.',
      template: 'Πρότυπο: {name} ({count} χαρακτηριστικά).',
      missing:
        'Το φυλλάδιο του προτύπου «{name}» λείπει, οπότε οι εισαγωγές γράφουν μόνο τα χαρακτηριστικά CGen_. Επιλέξτε άλλο πρότυπο ή φτιάξτε ξανά το φυλλάδιο.',
      sheets: 'Σύγκριση με {count} χαρακτήρες που δεν έφτιαξε το CreatureGen.',
      found: 'Αυτοί οι χαρακτήρες χρησιμοποιούν το φύλλο {names}.',
      wrongSheet:
        'Αυτό το πρότυπο είναι για το φύλλο {name}, αλλά οι χαρακτήρες του παιχνιδιού χρησιμοποιούν το φύλλο {found}. Επιλέξτε το πρότυπο {found} ({key}) ή ένα βασισμένο σε αυτό.',
      couldUse:
        'Για να συμπληρώνεται και το φύλλο τους εκτός από τα χαρακτηριστικά CGen_, επιλέξτε το πρότυπο {name} ({key}).',
      noSheets:
        'Δεν υπάρχουν άλλοι χαρακτήρες για σύγκριση. Φτιάξτε έναν χαρακτήρα με το φύλλο σας (NPC, αν το φύλλο έχει), ανοίξτε τον μία φορά και ελέγξτε ξανά.',
      share: 'Το {share}% των χαρακτηριστικών του προτύπου υπάρχει σε αυτούς τους χαρακτήρες.',
      unseen:
        '{count} χαρακτηριστικά δεν υπάρχουν σε κανέναν από αυτούς τους χαρακτήρες: {names}. Ορισμένα φύλλα δημιουργούν ένα χαρακτηριστικό μόνο όταν το πεδίο του χρησιμοποιηθεί πρώτη φορά, αλλά ελέγξτε τα για τυπογραφικά λάθη ή ονόματα άλλου φύλλου.',
      formulas:
        'Αυτά τα χαρακτηριστικά περιέχουν τύπο του φύλλου, τον οποίο αντικαθιστά μια γραμμένη τιμή: {names}.',
      suggest:
        'Το πρότυπο {name} ({key}) ταιριάζει καλύτερα στα φύλλα αυτού του παιχνιδιού: το {share}% των χαρακτηριστικών του υπάρχει εκεί.',
      selectHint:
        'Επιλέξτε πιόνια με statblock για να δείτε τι θα έγραφε το καθένα. Ο έλεγχος δεν γράφει τίποτα.',
      values: '{count} τιμές',
      noValues: 'το statblock διαβάστηκε· θα γράφονταν μόνο τα χαρακτηριστικά CGen_',
      empty: '{count} κενά (δεν υπάρχουν στο statblock)',
      wouldMake: 'μια εισαγωγή θα δημιουργούσε ένα journal',
      wouldJoin: 'μια εισαγωγή θα το συνέδεε με το journal {name}',
      wouldJoinDiffers:
        'μια εισαγωγή θα το συνέδεε με το journal {name}, του οποίου το statblock διαφέρει',
      moreTokens: 'Και {count} ακόμη πιόνια: δείτε την πλήρη αναφορά.',
      skipped: '{count} δεξιότητες που λείπουν έμειναν ανέγγιχτες',
      changes: 'μια ενημέρωση θα άλλαζε {count}',
      sections: {
        problems: 'Προς έλεγχο ({count})',
        template: 'Πρότυπο',
        sheets: 'Τα φύλλα του παιχνιδιού',
        tokens: 'Επιλεγμένα πιόνια (δοκιμαστική εκτέλεση)',
      },
      more: 'και {count} ακόμη',
      problems: 'Σημεία προς έλεγχο: {count}. Δεν γράφτηκε τίποτα.',
      clean: 'Δεν βρέθηκαν προβλήματα. Δεν γράφτηκε τίποτα.',
      footer:
        'Δημιουργήθηκε από το !creaturegen check. Είναι δοκιμαστική εκτέλεση: δεν άλλαξε τίποτα στους χαρακτήρες. Εκτελέστε το ξανά για να ανανεώσετε αυτό το φυλλάδιο.',
      was: 'ήταν {value}',
      columns: {
        attribute: 'Χαρακτηριστικό',
        field: 'Πεδίο πλάσματος',
        value: 'Τιμή',
        status: 'Σημειώσεις',
      },
      status: {
        ok: 'νέο',
        change: 'αλλάζει',
        empty: 'κενό',
        skipped: 'ανέγγιχτο',
        unseen: 'δεν υπάρχει στα φύλλα του παιχνιδιού',
        formula: 'αντικαθιστά τύπο του φύλλου',
      },
    },
    prompts: {
      name: 'Όνομα του πλάσματος',
      handout: 'Όνομα φυλλαδίου',
      template: 'Φύλλο αφετηρίας',
      templateName: 'Όνομα του προτύπου σας',
      templateDefault: 'Το φύλλο μου',
    },
    abilities: {
      init: 'Πρωτ.',
      fort: 'Αντοχή',
      ref: 'Ανταν.',
      will: 'Θέληση',
      attacks: 'Επιθέσεις',
      skills: 'Δεξιότ.',
      spells: 'Ξόρκια',
      specials: 'Ειδικά',
      statblock: 'Στοιχεία',
      describe: 'Περιγραφή',
    },
    cards: {
      initTitle: '{name}: πρωτοβουλία',
      init: 'Πρωτοβουλία',
      fortTitle: '{name}: σωτήρια αντοχής',
      refTitle: '{name}: σωτήρια αντανακλαστικών',
      willTitle: '{name}: σωτήρια θέλησης',
      fort: 'Αντοχή',
      ref: 'Ανταν.',
      will: 'Θέληση',
      attacksTitle: '{name}: επιθέσεις',
      meleeTitle: '{name}: σώμα με σώμα',
      rangedTitle: '{name}: εξ αποστάσεως',
      melee: 'Σώμα με σώμα',
      ranged: 'Εξ αποστάσεως',
      maneuvers: 'Μαχητικοί ελιγμοί',
      cmbTitle: '{name}: μαχητικός ελιγμός',
      cmb: 'CMB',
      cmd: 'CMD',
      bab: 'BAB',
      cr: 'CR',
      xp: 'XP',
      perception: 'Αντίληψη',
      attack: 'Επίθεση',
      damage: 'Ζημιά',
      confirm: 'Επιβεβαίωση κρίσιμου',
      critDamage: 'Κρίσιμη ζημιά (×{multi})',
      threat: '(απειλή κρίσιμου)',
      natural1: '(φυσικό 1)',
      touch: 'επαφή',
      flatFooted: 'απροετοίμαστος',
      plus: 'συν',
      for: 'ζημιά',
      or: 'ή',
      skillsTitle: '{name}: δεξιότητες',
      skillTitle: '{name}: {skill}',
      noSkills: 'Δεν αναφέρονται δεξιότητες.',
      racialModifiers: 'Φυλετικοί τροποποιητές',
      abilityChecks: 'Έλεγχοι ικανοτήτων',
      checkTitle: '{name}: έλεγχος {ability}',
      str: 'ΔΥΝ',
      dex: 'ΕΠΙ',
      con: 'ΚΡΑ',
      int: 'ΕΥΦ',
      wis: 'ΣΟΦ',
      cha: 'ΧΑΡ',
      feats: 'Προσόντα',
      spellsTitle: '{name}: ξόρκια',
      cl: 'ΕΞ {cl}',
      concentration: 'Συγκέντρωση',
      concentrationTitle: '{name}: συγκέντρωση',
      clCheck: 'Έλεγχος επιπέδου ξορκοδότη',
      clCheckTitle: '{name}: έλεγχος επιπέδου ξορκοδότη',
      specialsTitle: '{name}: ειδικές ικανότητες',
      aura: 'Αύρα',
      specialAttacks: 'Ειδικές επιθέσεις',
      defensiveAbilities: 'Αμυντικές ικανότητες',
      dr: 'ΜΖ',
      immune: 'Ανοσίες',
      resist: 'Αντιστάσεις',
      sr: 'ΑΞ',
      weaknesses: 'Αδυναμίες',
      regeneration: 'Αναγέννηση',
      fastHealing: 'Γρήγορη ίαση',
      sq: 'ΕΙ',
      specialAbilities: 'Ειδικές ικανότητες',
      senses: 'Αισθήσεις',
      defense: 'Άμυνα',
      offense: 'Επίθεση',
      statistics: 'Στατιστικά',
      ac: 'ΚΘ',
      hp: 'ΠΖ',
      saves: 'Σωτήριες',
      speed: 'Ταχύτητα',
      space: 'Χώρος· εμβέλεια',
      abilities: 'Ικανότητες',
      combat: 'Μάχη',
      languages: 'Γλώσσες',
    },
    messages: {
      readyHint:
        'Επικολλήστε ένα statblock του Pathfinder στις σημειώσεις GM ενός πιονιού, επιλέξτε το πιόνι και πληκτρολογήστε {command}.',
      legacyState:
        'Οι ρυθμίσεις που άφησε το CreatureGen 1.32 αφαιρέθηκαν. Η εμφάνιση των καρτών είναι πλέον ρύθμιση.',
      addedToTurnOrder: 'Προστέθηκαν στη σειρά γύρου: {count}.',
      importSummary: 'Δημιουργήθηκαν ή ενημερώθηκαν: {made}. Απέτυχαν: {failed}.',
      importSummaryLinked:
        'Δημιουργήθηκαν: {made}. Συνδέθηκαν με υπάρχον journal: {linked}. Απέτυχαν: {failed}.',
      linked: '(συνδέθηκε με το υπάρχον journal)',
      linkedDiffers:
        'Το statblock αυτού του πιονιού διαφέρει από εκείνο του journal, οπότε δεν χρησιμοποιήθηκε. Για να αλλάξετε το journal, επεξεργαστείτε το statblock στις σημειώσεις GM του και ενημερώστε το journal.',
      updated: '(ενημερώθηκε)',
      unnamedToken: 'Ανώνυμο πιόνι',
      legacyDesign:
        'Οι εμφανίσεις καρτών της 1.32 καταργήθηκαν. Επιλέξτε πλήρεις ή συμπαγείς κάρτες επίθεσης στις ρυθμίσεις: {command}',
      debugGone:
        'Το αρχείο αποσφαλμάτωσης της 1.32 καταργήθηκε. Τα προβλήματα γράφονται στην κονσόλα Mod.',
      handoutsRebuilt: 'Τα φυλλάδια Βοήθειας και Πίνακα εντολών δημιουργήθηκαν ξανά.',
      templateMade:
        'Δημιουργήθηκε το φυλλάδιο «{name}» από το πρότυπο {sheet} και επιλέχθηκε στις ρυθμίσεις. Αφαιρέστε το σχόλιο από τις γραμμές που θέλετε και αλλάξτε τες: οι μεταγενέστερες γραμμές αντικαθιστούν τις προηγούμενες.',
      templateNotes: [
        'Αυτό το πρότυπο ξεκινά από ένα ενσωματωμένο (η γραμμή extends παρακάτω).',
        'Για να αλλάξετε πού πηγαίνει μια τιμή, αντιγράψτε τη γραμμή της κάτω από τη γραμμή extends χωρίς το # και αλλάξτε το χαρακτηριστικό.',
        'Για να παραλείψετε ένα χαρακτηριστικό, προσθέστε: skip χαρακτηριστικό',
        'Μια τιμή σε εισαγωγικά γράφεται όπως είναι: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Δεν βρέθηκε μέγεθος· χρησιμοποιήθηκε το {size}.',
      noName: 'Δεν βρέθηκε όνομα πλάσματος.',
      missing: 'Δεν βρέθηκε στο statblock: {field}.',
      profileMissing:
        'Το φυλλάδιο του προτύπου φύλλου για το «{name}» δεν βρέθηκε, οπότε γράφτηκαν μόνο χαρακτηριστικά CGen_.',
      profileLines: 'Γραμμές στο πρότυπο φύλλου «{name}» που δεν έγιναν κατανοητές: {lines}',
      pressParse:
        'Φύλλο Pathfinder Community: ανοίξτε κάθε νέο journal, πηγαίνετε στην καρτέλα NPC και πατήστε «Parse» για να συμπληρωθεί το φύλλο από τα πεδία του statblock. Αφήστε επιλεγμένο το «Manual Recalc after Parse»: ο επανυπολογισμός του φύλλου ξαναβγάζει τους πόντους ζωής με μισά ζάρια και χάνει το σύνολο του statblock.',
    },
    errors: {
      gmOnly: 'Μόνο ο GM μπορεί να χρησιμοποιήσει αυτή την εντολή.',
      unknownCommand: 'Άγνωστη εντολή: {command}',
      unknownCommandHint: 'Πληκτρολογήστε {command} για λίστα εντολών.',
      badSetting: 'Η ρύθμιση ή η τιμή δεν είναι έγκυρη: {key} {value}',
      badSettingHint: 'Ανοίξτε τις ρυθμίσεις με {command}.',
      selectTokens: 'Επιλέξτε πρώτα ένα ή περισσότερα πιόνια.',
      noStatblock: 'Δεν βρέθηκε statblock στις σημειώσεις GM του.',
      noStatblockHandout: 'Δεν βρέθηκε statblock στις σημειώσεις ή στις σημειώσεις GM του.',
      noHandout: 'Δεν υπάρχει φυλλάδιο με όνομα «{name}».',
      noTemplate:
        'Δεν υπάρχει ενσωματωμένο πρότυπο φύλλου με όνομα «{name}». Επιλέξτε ένα από: {sheets}',
      templateExists: 'Το φυλλάδιο «{name}» υπάρχει ήδη. Δώστε άλλο όνομα στο πρότυπό σας.',
      handoutName: 'Δώστε το όνομα του φυλλαδίου μετά το --from-handout.',
      noPlayer: 'Δεν υπάρχει παίκτης με όνομα «{name}».',
      notLinked: 'Το πιόνι δεν αντιπροσωπεύει κάποιο journal.',
      notCreatureGen: 'Το journal δεν δημιουργήθηκε από το CreatureGen.',
      noCharacter: 'Αυτό το journal δεν υπάρχει πια.',
      notYours: 'Δεν ελέγχετε αυτό το πλάσμα.',
      noCreatureData: 'Αυτό το journal δεν έχει δεδομένα του CreatureGen 2.',
      noCreatureDataHint:
        'Επιλέξτε το πιόνι του και πληκτρολογήστε {command} για να το ξαναφτιάξετε.',
      unknownAction: 'Άγνωστη ενέργεια πλάσματος: {action}',
      noSuchAttack: 'Αυτή η επίθεση δεν υπάρχει σε αυτό το πλάσμα.',
      noFlavour: 'Αυτό το πλάσμα δεν έχει περιγραφή.',
    },
    help: {
      import:
        'Εισάγει το statblock από τις σημειώσεις GM κάθε επιλεγμένου πιονιού: φτιάχνει ένα journal και ρυθμίζει το πιόνι. Χωρίς επιλογή, εμφανίζει το μενού.',
      name: 'Δίνει αυτό το όνομα στο νέο journal (μόνο για ένα πιόνι).',
      player:
        'Φτιάχνει το πλάσμα για αυτόν τον παίκτη: μπαίνει στο journal του και το ελέγχει εκείνος.',
      fromHandout:
        'Εισάγει το statblock από ένα φυλλάδιο. Ένα επιλεγμένο πιόνι ρυθμίζεται επίσης για αυτό.',
      update:
        'Ξαναφτιάχνει τα journal των επιλεγμένων πιονιών από τα επεξεργασμένα statblock τους, κρατώντας το όνομα, τους συνδέσμους και τις δικές σας ικανότητες κάθε journal.',
      menu: 'Εμφανίζει το μενού.',
      config: 'Εμφανίζει τις ρυθμίσεις ή αλλάζει μία.',
      template:
        'Αντιγράφει ένα ενσωματωμένο πρότυπο φύλλου (pf1-roll20 ή pf1-community) σε ένα φυλλάδιο που μπορείτε να αλλάξετε και το επιλέγει στις ρυθμίσεις.',
      check:
        'Ελέγχει το πρότυπο φύλλου χωρίς να γράψει τίποτα: έναντι των χαρακτήρων του ίδιου του παιχνιδιού και, για επιλεγμένα πιόνια, των τιμών που θα έγραφαν τα statblock τους. Η πλήρης αναφορά μπαίνει στο φυλλάδιο «CreatureGen - Check».',
      deck: 'Ξαναφτιάχνει τα φυλλάδια Βοήθειας και Πίνακα εντολών.',
      help: 'Εμφανίζει αυτή τη λίστα.',
      act: 'Αυτό εκτελούν οι ικανότητες ενός πλάσματος. Δεν χρειάζεται να το πληκτρολογήσετε.',
    },
    deck: {
      importTitle: 'Εισαγωγή',
      importDesc: 'Επιλέξτε πιόνια με statblock στις σημειώσεις GM τους.',
      updateTitle: 'Ενημέρωση',
      updateDesc: 'Επιλέξτε πιόνια των οποίων τα statblock στα journal έχετε επεξεργαστεί.',
      templatesTitle: 'Πρότυπα φύλλου',
      templatesDesc:
        'Αντιγράψτε ένα ενσωματωμένο πρότυπο για να το αλλάξετε ή ελέγξτε το επιλεγμένο χωρίς να γραφτεί τίποτα.',
      menuTitle: 'Μενού και ρυθμίσεις',
      menuDesc: 'Το μενού, οι ρυθμίσεις και η λίστα εντολών.',
      footer: 'Όλα εξηγούνται στο φυλλάδιο «{help}».',
    },
    handout: {
      subtitle: 'Από statblock του Pathfinder σε πιόνια έτοιμα για μάχη • v{version}',
      intro:
        'Το CreatureGen διαβάζει ένα statblock του Pathfinder (πρώτη έκδοση), φτιάχνει ένα journal με τα χαρακτηριστικά και τις ικανότητές του και ρυθμίζει το πιόνι του: όνομα, πόντους ζωής, κλάση θωράκισης, μέγεθος και όραση.',
      quickStart: {
        title: 'Γρήγορη έναρξη',
        steps: [
          'Αντιγράψτε ένα statblock από τα Archives of Nethys, ένα PDF ή το Hero Lab, από τη γραμμή του ονόματος και κάτω.',
          'Βάλτε ένα πιόνι στον χάρτη, ανοίξτε τις ρυθμίσεις του και επικολλήστε το statblock στις σημειώσεις GM του.',
          'Επιλέξτε το πιόνι και πληκτρολογήστε !creaturegen.',
          'Χρησιμοποιήστε τις ικανότητες του πιονιού: Πρωτ., Αντοχή, Ανταν., Θέληση, Επιθέσεις, Δεξιότ., Ξόρκια και Ειδικά.',
        ],
        shared:
          'Επιλέξτε πολλά πιόνια για να τα εισαγάγετε όλα μαζί. Τα πιόνια του ίδιου πλάσματος μοιράζονται ένα journal και το καθένα κρατά τους δικούς του πόντους ζωής. Η ενημέρωση ενός κοινού journal το αλλάζει για όλα τα πιόνια του. Ο τρόπος που μοιράζονται τα journal αλλάζει στο Πιόνια με ίδιο όνομα στις ρυθμίσεις.',
      },
      statblocks: {
        title: 'Statblock',
        items: [
          'Το statblock πρέπει να ξεκινά με τη γραμμή του ονόματος και το CR της, για παράδειγμα «Troll CR 5». Το κείμενο πάνω από τη γραμμή του ονόματος κρατιέται ως περιγραφή του πλάσματος.',
          'Διαβάζονται οι διατάξεις των Archives of Nethys, του d20pfsrd, των PDF της Paizo και του Hero Lab, με οποιαδήποτε πεζά ή κεφαλαία (DEFENSE ή Defense).',
          'Οι γραμμές που αναδίπλωσε ένα PDF ή το Hero Lab ενώνονται ξανά.',
          'Οι σημειώσεις GM μπορεί να είναι απλό κείμενο, μορφοποιημένο κείμενο ή μορφοποιημένες ως κώδικας.',
          'Ένα statblock μπορεί επίσης να προέρχεται από φυλλάδιο: το !creaturegen --from-handout ακολουθούμενο από το όνομά του διαβάζει τις σημειώσεις του φυλλαδίου, αλλιώς τις σημειώσεις GM του.',
        ],
      },
      commands: {
        title: 'Εντολές',
        command: 'Εντολή',
        does: 'Τι κάνει',
      },
      abilities: {
        title: 'Οι ικανότητες του πλάσματος',
        intro:
          'Κάθε ικανότητα είναι μια σύντομη εντολή Mod που αναφέρει το journal με το ID του, οπότε η μετονομασία του journal είναι ασφαλής. Το Mod ρίχνει τα ζάρια και σχεδιάζει την κάρτα.',
        items: [
          'Η Πρωτ. ρίχνει πρωτοβουλία και προσθέτει τα επιλεγμένα πιόνια στη σειρά γύρου.',
          'Οι Αντοχή, Ανταν. και Θέληση ρίχνουν σωτήριες, με τυχόν υπό όρους μπόνους από κάτω.',
          'Οι Επιθέσεις παραθέτουν κάθε επιλογή επίθεσης. Επιλέγοντας μία ρίχνονται όλες οι επιθέσεις της, με ζημιά, απειλές κρίσιμου, ρίψεις επιβεβαίωσης και κρίσιμη ζημιά.',
          'Οι Δεξιότ. παραθέτουν τις δεξιότητες και τους ελέγχους ικανοτήτων και συνδέουν τα προσόντα με τους κανόνες.',
          'Τα Ξόρκια παραθέτουν κάθε ομάδα ξορκιών με συνδέσμους κανόνων και DC, μαζί με ελέγχους συγκέντρωσης και επιπέδου ξορκοδότη.',
          'Τα Ειδικά παραθέτουν αύρες, ειδικές επιθέσεις, άμυνες και ιδιότητες, καθώς και το κείμενο κάθε ειδικής ικανότητας.',
          'Τα Στοιχεία δείχνουν μια σύνοψη· η Περιγραφή δείχνει την περιγραφή σε όλους.',
        ],
      },
      settings: {
        title: 'Ρυθμίσεις',
        setting: 'Ρύθμιση',
        default: 'Προεπιλογή',
        does: 'Τι κάνει',
        rows: {
          language: 'Γλώσσα για κάρτες, ονόματα ικανοτήτων και φυλλάδια.',
          hpBar: 'Η μπάρα που δείχνει τους πόντους ζωής, ή καμία.',
          acBar: 'Η μπάρα που δείχνει την κλάση θωράκισης, ή καμία.',
          hitPoints:
            'Χρήση των πόντων ζωής του statblock ή ρίψη για κάθε πιόνι, ακόμη και για πιόνια που σύρονται αργότερα από το journal.',
          playersSeeHp: 'Επιτρέπει στους παίκτες να βλέπουν την μπάρα πόντων ζωής.',
          showName: 'Εμφανίζει το όνομα του πλάσματος κάτω από το πιόνι του.',
          resize: 'Ορίζει το μέγεθος του πιονιού από τον χώρο ή το μέγεθος του πλάσματος.',
          vision:
            'Δίνει όραση στο πιόνι, με όραση στο σκοτάδι από τις αισθήσεις του. Η όραση χαμηλού φωτισμού ορίζει τον πολλαπλασιαστή φωτός του στο 200%, ώστε να βλέπει διπλάσια απόσταση με κάθε φως.',
          defaultToken: 'Αποθηκεύει το πιόνι ως προεπιλεγμένο πιόνι του journal.',
          shareJournals:
            'Αν τα πιόνια του ίδιου πλάσματος μοιράζονται ένα journal. match: όταν ταιριάζουν το όνομα και το statblock. name: ένα journal ανά όνομα· κρατιέται το πρώτο journal και ένα πιόνι με άλλο statblock ρυθμίζεται από αυτό. never: ένα journal για κάθε πιόνι.',
          rollsTo: 'Αν οι ρίψεις ψιθυρίζονται στον GM ή εμφανίζονται σε όλους.',
          cardStyle: 'Πλήρεις κάρτες επίθεσης ή μία γραμμή ανά επίθεση.',
          critConfirm: 'Ρίχνει επιβεβαίωση σε απειλή κρίσιμου.',
          links: 'Πού οδηγούν οι σύνδεσμοι ονομάτων ξορκιών, προσόντων και δεξιοτήτων.',
          profile:
            'Ποιου φύλλου χαρακτήρα τα δικά του πεδία θα συμπληρώνονται επίσης: ένα ενσωματωμένο πρότυπο ή το δικό σας φυλλάδιο προτύπου.',
          showReadyMessage:
            'Ψιθυρίζει στον GM μια σύντομη κάρτα με τα κουμπιά Μενού, Βοήθεια και Ρυθμίσεις κάθε φορά που ξεκινά το sandbox του API.',
        },
      },
      profiles: {
        title: 'Πρότυπα φύλλου',
        intro:
          'Το CreatureGen γράφει πάντα τα χαρακτηριστικά CGen_, τα οποία χρησιμοποιούν οι ικανότητές του με οποιοδήποτε φύλλο. Ένα πρότυπο φύλλου συμπληρώνει επίσης τα δικά πεδία ενός φύλλου χαρακτήρα. Επιλέξτε ένα στο Πρότυπο φύλλου στις ρυθμίσεις:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): συμπληρώνει απευθείας το φύλλο NPC και σημειώνει το journal ως NPC.',
          'Pathfinder Community (pf1-community): συμπληρώνει τα πεδία εισαγωγής statblock του NPC. Ανοίξτε την καρτέλα NPC του journal και πατήστε «Parse» για να υπολογιστούν τα σύνολα. Το CreatureGen επιλέγει το «Manual Recalc after Parse», επειδή ο επανυπολογισμός του φύλλου ξαναβγάζει τους πόντους ζωής με μισά ζάρια και χάνει το σύνολο του statblock. Το ίδιο συμβαίνει αν πατήσετε αργότερα το κουμπί «Recalc» του ίδιου του φύλλου.',
        ],
        custom:
          'Για να αλλάξετε ένα πρότυπο ή να συμπληρώσετε άλλο φύλλο, φτιάξτε το δικό σας: πατήστε Προσαρμογή προτύπου φύλλου στο μενού ή πληκτρολογήστε !creaturegen template pf1-roll20 Το φύλλο μου. Δημιουργείται ένα φυλλάδιο με όνομα «{prefix}» ακολουθούμενο από το όνομά του. Κάθε γραμμή είναι ένα πεδίο πλάσματος, ένα σύμβολο ίσον και το χαρακτηριστικό του φύλλου:',
        rules:
          'Προσθέστε |max για να γράψετε το μέγιστο ενός χαρακτηριστικού. Μια τιμή σε εισαγωγικά γράφεται όπως είναι. Το «extends» στην πρώτη γραμμή ξεκινά από ένα ενσωματωμένο πρότυπο, και μια μεταγενέστερη γραμμή για το ίδιο χαρακτηριστικό αντικαθιστά μια προηγούμενη. Το «skip» παραλείπει ένα χαρακτηριστικό. Το skill:Stealth είναι το μπόνους μίας δεξιότητας· μια δεξιότητα που δεν έχει το πλάσμα μένει ανέγγιχτη. Οι γραμμές που ξεκινούν με # είναι σημειώσεις.',
        check:
          'Για να δοκιμάσετε ένα πρότυπο πριν από την εισαγωγή, πατήστε Έλεγχος προτύπου φύλλου στο μενού ή πληκτρολογήστε !creaturegen check. Δεν γράφει τίποτα. Συγκρίνει το πρότυπο με τα χαρακτηριστικά χαρακτήρων που δεν έφτιαξε το CreatureGen και επισημαίνει ονόματα που δεν έχει κανένας τους, πεδία που το φύλλο υπολογίζει με τύπο και ένα ενσωματωμένο πρότυπο που ταιριάζει καλύτερα. Επιλέξτε πρώτα πιόνια για να δείτε κάθε τιμή που θα έγραφαν τα statblock τους και τι θα άλλαζε μια ενημέρωση.',
        fields: 'Πεδία πλάσματος:',
      },
      languages: {
        title: 'Γλώσσες',
        body: 'Επιλέξτε τη γλώσσα με {command} <code>.',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
        colCode: 'Κωδικός',
        colName: 'Γλώσσα',
        colNative: 'Εγγενές όνομα',
      },
      upgrading: {
        title: 'Αναβάθμιση από την 1.32',
        items: [
          'Τα journal που έφτιαξε η 1.32 κρατούν τα χαρακτηριστικά CGen_, οπότε οι μακροεντολές που τα χρησιμοποιούν εξακολουθούν να λειτουργούν.',
          'Επιλέξτε ένα πιόνι της 1.32 και πληκτρολογήστε !creaturegen --update για να αντικαταστήσετε τις παλιές ικανότητές του με τις νέες. Οι ικανότητες που προσθέσατε εσείς διατηρούνται.',
          'Οι παλιές επιλογές λειτουργούν ακόμη: -name, -player και -help. Τα -set-design και -set-attack παραπέμπουν πλέον στις ρυθμίσεις.',
          'Τα cgen_tmp.js και cgen_confirm.js δεν χρειάζονται πια: η επιβεβαίωση κρίσιμου είναι ενσωματωμένη.',
        ],
      },
      troubleshooting: {
        title: 'Αντιμετώπιση προβλημάτων',
        items: [
          'Δεν βρέθηκε statblock: οι σημειώσεις GM πρέπει να ξεκινούν με τη γραμμή του ονόματος του πλάσματος και το CR. Ελέγξτε ότι η επικόλληση κράτησε τις αλλαγές γραμμής.',
          'Λείπει μια ενότητα από τις κάρτες: το statblock ίσως χρησιμοποιεί μια επικεφαλίδα που δεν γνωρίζει το CreatureGen. Επιλέξτε το πιόνι και εκτελέστε !creaturegen check για να δείτε τι διαβάστηκε.',
          'Τα δικά πεδία του φύλλου μένουν κενά: επιλέξτε ένα πρότυπο φύλλου στις ρυθμίσεις και μετά ενημερώστε το journal με !creaturegen --update. Εκτελέστε !creaturegen check για να συγκρίνετε το πρότυπο με τα φύλλα του παιχνιδιού σας.',
          'Τα σύνολα στο φύλλο Pathfinder Community είναι λάθος: πατήστε «Parse» στην καρτέλα NPC με επιλεγμένο το «Manual Recalc after Parse».',
        ],
      },
      credits: {
        title: 'Συντελεστές',
        original: 'Γράφτηκε από',
        maintainer: 'Έκδοση 2 από',
        fixes:
          'Μεταγενέστερες διορθώσεις από τους Dan Power (το πρόθεμα CGen_, 2016) και Riley D. (2017).',
        ogl: 'Τα statblock του Pathfinder είναι Open Game Content βάσει της Open Game Licence (Άδεια Ανοιχτού Παιχνιδιού)· το Pathfinder είναι εμπορικό σήμα της Paizo Inc.',
      },
      footer: 'Τα κουμπιά βρίσκονται στο φυλλάδιο «{deck}».',
    },
  };

  var localeHe = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - הגדרות',
      help: 'CreatureGen - פקודות',
      import: 'CreatureGen - ייבוא',
    },
    ready: {
      body: 'CreatureGen {version} מוכן.',
      hint: 'כדי לראות כרטיס "מוכן" קצר בכל הפעלה של ארגז החול של ה-API, הפעילו את "{setting}" בהגדרות.',
    },
    menu: {
      intro:
        'הדביקו בלוק נתונים של Pathfinder בהערות המנחה של אסימון, בחרו את האסימון ואז ייבאו אותו.',
      version: 'גרסה {version}',
      settingsTitle: 'הגדרות ועזרה',
    },
    sections: {
      general: 'כללי',
      token: 'אסימונים',
      cards: 'הטלות וכרטיסים',
    },
    settings: {
      language: 'שפה',
      hpBar: 'פס נקודות פגיעה',
      acBar: 'פס דרגת שריון',
      hitPoints: 'נקודות פגיעה',
      playersSeeHp: 'השחקנים רואים נקודות פגיעה',
      showName: 'הצגת שם האסימון',
      resize: 'התאמת גודל האסימון ליצור',
      vision: 'ראייה לאסימונים',
      defaultToken: 'קביעת אסימון ברירת המחדל',
      shareJournals: 'אסימונים עם אותו שם',
      rollsTo: 'ההטלות נשלחות אל',
      cardStyle: 'כרטיסי התקפה',
      critConfirm: 'הטלות אישור קריטי',
      links: 'קישורי חוקים',
      profile: 'תבנית גיליון',
      showReadyMessage: 'הודעת "מוכן" בטעינה',
    },
    choices: {
      bar: {
        bar: 'פס {bar}',
        none: 'ללא',
      },
      hitPoints: {
        average: 'ממוצע (כפי שכתוב)',
        roll: 'הטלה לכל אסימון',
      },
      shareJournals: {
        match: 'שיתוף כשבלוק הנתונים תואם',
        name: 'יומן אחד לכל שם',
        never: 'יומן לכל אסימון',
      },
      rollsTo: {
        gm: 'המנחה',
        public: 'כולם',
      },
      cardStyle: {
        full: 'מלא',
        compact: 'מקוצר',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'כבוי',
      },
      profile: {
        none: 'ללא (תכונות CGen_ בלבד)',
        custom: '{name} (דף מידע)',
      },
    },
    buttons: {
      on: 'פועל',
      off: 'כבוי',
      menu: 'תפריט',
      back: 'חזרה',
      settings: 'הגדרות',
      help: 'פקודות',
      helpHandout: 'דף מידע: עזרה',
      importSelected: 'ייבוא האסימונים הנבחרים',
      copyTemplate: 'התאמת תבנית גיליון',
      check: 'בדיקת תבנית הגיליון',
      checkReport: 'דוח בדיקה מלא',
      importNamed: 'ייבוא עם שם',
      importHandout: 'ייבוא מדף מידע',
      update: 'עדכון היומנים הנבחרים',
      showPlayers: 'הצגה לשחקנים',
      hideReady: 'הסתרה בטעינה',
    },
    check: {
      title: 'בדיקת תבנית גיליון',
      noTemplate: 'לא נבחרה תבנית גיליון, ולכן נכתבות רק תכונות CGen_. הן עובדות עם כל גיליון.',
      template: 'תבנית: {name} ({count} תכונות).',
      missing:
        'דף המידע של התבנית "{name}" חסר, ולכן הייבוא כותב רק את תכונות CGen_. בחרו תבנית אחרת או צרו את דף המידע מחדש.',
      sheets: 'הושווה מול {count} דמויות ש-CreatureGen לא יצר.',
      found: 'הדמויות האלה משתמשות בגיליון {names}.',
      wrongSheet:
        'התבנית הזו מיועדת לגיליון {name}, אבל הדמויות במשחק משתמשות בגיליון {found}. בחרו את התבנית {found} ({key}) או תבנית שמבוססת עליה.',
      couldUse: 'כדי למלא גם את הגיליון שלהן בנוסף לתכונות CGen_, בחרו את התבנית {name} ({key}).',
      noSheets:
        'אין דמויות אחרות להשוואה. צרו דמות אחת עם הגיליון שלכם (דב״ש, אם יש לגיליון כזו), פתחו אותה פעם אחת ובדקו שוב.',
      share: '{share}% מתכונות התבנית נמצאות על הדמויות האלה.',
      unseen:
        '{count} תכונות לא נמצאות על אף אחת מהדמויות האלה: {names}. גיליונות מסוימים יוצרים תכונה רק כשהשדה שלה נמצא בשימוש לראשונה, אבל בדקו אותן לשגיאות הקלדה או לשמות של גיליון אחר.',
      formulas: 'התכונות האלה מכילות נוסחה של הגיליון, וערך שנכתב מחליף אותה: {names}.',
      suggest:
        'התבנית {name} ({key}) מתאימה יותר לגיליונות של המשחק הזה: {share}% מהתכונות שלה נמצאות שם.',
      selectHint: 'בחרו אסימונים עם בלוקי נתונים כדי לראות מה כל אחד היה כותב. בדיקה לא כותבת דבר.',
      values: '{count} ערכים',
      noValues: 'בלוק הנתונים נקרא; רק תכונות CGen_ היו נכתבות',
      empty: '{count} ריקים (לא בבלוק הנתונים)',
      wouldMake: 'ייבוא ייצור יומן',
      wouldJoin: 'ייבוא יקשר אותו ליומן {name}',
      wouldJoinDiffers: 'ייבוא יקשר אותו ליומן {name}, שבלוק הנתונים שלו שונה',
      moreTokens: 'ועוד {count} אסימונים: ראו את הדוח המלא.',
      skipped: '{count} מיומנויות שאין ליצור נותרו ללא שינוי',
      changes: 'עדכון ישנה {count}',
      sections: {
        problems: 'לבדיקה ({count})',
        template: 'תבנית',
        sheets: 'הגיליונות של המשחק',
        tokens: 'אסימונים נבחרים (הרצת ניסיון)',
      },
      more: 'ועוד {count}',
      problems: 'דברים לבדיקה: {count}. לא נכתב דבר.',
      clean: 'לא נמצאו בעיות. לא נכתב דבר.',
      footer:
        'נוצר על ידי !creaturegen check. זוהי הרצת ניסיון: דבר לא שונה בדמויות. הריצו שוב כדי לרענן את דף המידע הזה.',
      was: 'היה {value}',
      columns: {
        attribute: 'תכונה',
        field: 'שדה יצור',
        value: 'ערך',
        status: 'הערות',
      },
      status: {
        ok: 'חדש',
        change: 'משתנה',
        empty: 'ריק',
        skipped: 'ללא שינוי',
        unseen: 'לא בגיליונות של המשחק',
        formula: 'מחליף נוסחה של הגיליון',
      },
    },
    prompts: {
      name: 'שם היצור',
      handout: 'שם דף המידע',
      template: 'גיליון להתחלה',
      templateName: 'שם התבנית שלכם',
      templateDefault: 'הגיליון שלי',
    },
    abilities: {
      init: 'יוזמה',
      fort: 'עמידות',
      ref: 'רפלקס',
      will: 'רצון',
      attacks: 'התקפות',
      skills: 'מיומנויות',
      spells: 'לחשים',
      specials: 'מיוחד',
      statblock: 'נתונים',
      describe: 'תיאור',
    },
    cards: {
      initTitle: '{name}: יוזמה',
      init: 'יוזמה',
      fortTitle: '{name}: הצלת עמידות',
      refTitle: '{name}: הצלת רפלקס',
      willTitle: '{name}: הצלת רצון',
      fort: 'עמידות',
      ref: 'רפלקס',
      will: 'רצון',
      attacksTitle: '{name}: התקפות',
      meleeTitle: '{name}: קפא״פ',
      rangedTitle: '{name}: טווח',
      melee: 'קפא״פ',
      ranged: 'טווח',
      maneuvers: 'תמרוני קרב',
      cmbTitle: '{name}: תמרון קרב',
      cmb: 'CMB',
      cmd: 'CMD',
      bab: 'BAB',
      cr: 'CR',
      xp: 'XP',
      perception: 'תפיסה',
      attack: 'התקפה',
      damage: 'נזק',
      confirm: 'אישור קריטי',
      critDamage: 'נזק קריטי (×{multi})',
      threat: '(איום קריטי)',
      natural1: '(1 טבעי)',
      touch: 'מגע',
      flatFooted: 'לא מוכן',
      plus: 'ועוד',
      for: 'נזק',
      or: 'או',
      skillsTitle: '{name}: מיומנויות',
      skillTitle: '{name}: {skill}',
      noSkills: 'לא רשומות מיומנויות.',
      racialModifiers: 'מתאמים גזעיים',
      abilityChecks: 'בדיקות יכולת',
      checkTitle: '{name}: בדיקת {ability}',
      str: 'כוח',
      dex: 'זריזות',
      con: 'חוסן',
      int: 'תבונה',
      wis: 'חוכמה',
      cha: 'כריזמה',
      feats: 'כישרונות',
      spellsTitle: '{name}: לחשים',
      cl: 'דרגת הטלה {cl}',
      concentration: 'ריכוז',
      concentrationTitle: '{name}: ריכוז',
      clCheck: 'בדיקת דרגת הטלה',
      clCheckTitle: '{name}: בדיקת דרגת הטלה',
      specialsTitle: '{name}: יכולות מיוחדות',
      aura: 'הילה',
      specialAttacks: 'התקפות מיוחדות',
      defensiveAbilities: 'יכולות הגנה',
      dr: 'הפחתת נזק',
      immune: 'חסינות',
      resist: 'התנגדות',
      sr: 'התנגדות לקסם',
      weaknesses: 'חולשות',
      regeneration: 'התחדשות',
      fastHealing: 'ריפוי מהיר',
      sq: 'תכונות מיוחדות',
      specialAbilities: 'יכולות מיוחדות',
      senses: 'חושים',
      defense: 'הגנה',
      offense: 'התקפה',
      statistics: 'נתונים',
      ac: 'ד״ש',
      hp: 'נ״פ',
      saves: 'הצלות',
      speed: 'מהירות',
      space: 'שטח; טווח הגעה',
      abilities: 'יכולות',
      combat: 'קרב',
      languages: 'שפות',
    },
    messages: {
      readyHint:
        'הדביקו בלוק נתונים של Pathfinder בהערות המנחה של אסימון, בחרו את האסימון והקלידו {command}.',
      legacyState: 'הגדרות שהשאיר CreatureGen 1.32 הוסרו. עיצובי הכרטיסים הם עכשיו הגדרה.',
      addedToTurnOrder: 'נוספו לסדר התורות: {count}.',
      importSummary: 'נוצרו או עודכנו: {made}. נכשלו: {failed}.',
      importSummaryLinked: 'נוצרו: {made}. קושרו ליומן קיים: {linked}. נכשלו: {failed}.',
      linked: '(קושר ליומן הקיים)',
      linkedDiffers:
        'בלוק הנתונים של האסימון הזה שונה מזה של היומן, ולכן לא נעשה בו שימוש. כדי לשנות את היומן, ערכו את בלוק הנתונים בהערות המנחה שלו ועדכנו אותו.',
      updated: '(עודכן)',
      unnamedToken: 'אסימון ללא שם',
      legacyDesign:
        'עיצובי הכרטיסים של 1.32 הוסרו. בחרו כרטיסי התקפה מלאים או מקוצרים בהגדרות: {command}',
      debugGone: 'יומן הניפוי של 1.32 הוסר. בעיות נכתבות למסוף ה-Mod.',
      handoutsRebuilt: 'דפי המידע של העזרה ושל לוח הפקודות נבנו מחדש.',
      templateMade:
        'נוצר דף המידע "{name}" מהתבנית {sheet} והוא נבחר בהגדרות. בטלו את סימון ההערה בשורות שתרצו ושנו אותן: שורות מאוחרות מחליפות שורות קודמות.',
      templateNotes: [
        'התבנית הזו מתחילה מתבנית מובנית (שורת ה-extends למטה).',
        'כדי לשנות לאן ערך נכתב, העתיקו את השורה שלו אל מתחת לשורת ה-extends בלי ה-#, ושנו את התכונה.',
        'כדי להשמיט תכונה, הוסיפו: skip תכונה',
        'ערך במירכאות נכתב כמו שהוא: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'לא נמצא גודל; נעשה שימוש ב-{size}.',
      noName: 'לא נמצא שם יצור.',
      missing: 'לא נמצא בבלוק הנתונים: {field}.',
      profileMissing: 'דף המידע של תבנית הגיליון "{name}" לא נמצא, ולכן נכתבו רק תכונות CGen_.',
      profileLines: 'שורות בתבנית הגיליון "{name}" שלא הובנו: {lines}',
      pressParse:
        'גיליון Pathfinder Community: פתחו כל יומן חדש, עברו ללשונית NPC ולחצו "Parse" כדי למלא את הגיליון משדות בלוק הנתונים. השאירו את "Manual Recalc after Parse" מסומן: החישוב מחדש של הגיליון מחשב שוב את נקודות הפגיעה לפי חצי קובייה ומאבד את הסכום שבבלוק הנתונים.',
    },
    errors: {
      gmOnly: 'רק המנחה יכול להשתמש בפקודה הזו.',
      unknownCommand: 'פקודה לא מוכרת: {command}',
      unknownCommandHint: 'הקלידו {command} לרשימת הפקודות.',
      badSetting: 'ההגדרה או הערך אינם תקינים: {key} {value}',
      badSettingHint: 'פתחו את ההגדרות עם {command}.',
      selectTokens: 'בחרו קודם אסימון אחד או יותר.',
      noStatblock: 'לא נמצא בלוק נתונים בהערות המנחה שלו.',
      noStatblockHandout: 'לא נמצא בלוק נתונים בהערות או בהערות המנחה שלו.',
      noHandout: 'אין דף מידע בשם "{name}".',
      noTemplate: 'אין תבנית גיליון מובנית בשם "{name}". בחרו אחת מתוך: {sheets}',
      templateExists: 'דף המידע "{name}" כבר קיים. תנו לתבנית שלכם שם אחר.',
      handoutName: 'ציינו את שם דף המידע אחרי --from-handout.',
      noPlayer: 'אין שחקן בשם "{name}".',
      notLinked: 'האסימון אינו מייצג יומן.',
      notCreatureGen: 'היומן לא נוצר על ידי CreatureGen.',
      noCharacter: 'היומן הזה כבר לא קיים.',
      notYours: 'אינכם שולטים ביצור הזה.',
      noCreatureData: 'ביומן הזה אין נתוני CreatureGen 2.',
      noCreatureDataHint: 'בחרו את האסימון שלו והקלידו {command} כדי לבנות אותו מחדש.',
      unknownAction: 'פעולת יצור לא מוכרת: {action}',
      noSuchAttack: 'ההתקפה הזו לא קיימת ביצור הזה.',
      noFlavour: 'ליצור הזה אין תיאור.',
    },
    help: {
      import:
        'מייבא את בלוק הנתונים מהערות המנחה של כל אסימון נבחר: יוצר יומן ומגדיר את האסימון. אם לא נבחר דבר, מציג את התפריט.',
      name: 'נותן ליומן החדש את השם הזה (לאסימון אחד בלבד).',
      player: 'יוצר את היצור עבור השחקן הזה: הוא נכנס ליומן שלו והוא שולט בו.',
      fromHandout: 'מייבא את בלוק הנתונים מדף מידע. אסימון נבחר מוגדר עבורו גם כן.',
      update:
        'בונה מחדש את היומנים של האסימונים הנבחרים מבלוקי הנתונים הערוכים שלהם, תוך שמירה על השם, הקישורים והיכולות שהוספתם בכל יומן.',
      menu: 'מציג את התפריט.',
      config: 'מציג את ההגדרות או משנה אחת מהן.',
      template:
        'מעתיק תבנית גיליון מובנית (pf1-roll20 או pf1-community) לדף מידע שתוכלו לשנות, ובוחר בה בהגדרות.',
      check:
        'בודק את תבנית הגיליון בלי לכתוב דבר: מול הדמויות של המשחק עצמו, ועבור אסימונים נבחרים, מול הערכים שבלוקי הנתונים שלהם היו כותבים. הדוח המלא נכנס לדף המידע "CreatureGen - Check".',
      deck: 'בונה מחדש את דפי המידע של העזרה ושל לוח הפקודות.',
      help: 'מציג את הרשימה הזו.',
      act: 'מה שהיכולות של יצור מריצות. אין צורך להקליד את זה.',
    },
    deck: {
      importTitle: 'ייבוא',
      importDesc: 'בחרו אסימונים עם בלוק נתונים בהערות המנחה שלהם.',
      updateTitle: 'עדכון',
      updateDesc: 'בחרו אסימונים שערכתם את בלוקי הנתונים ביומנים שלהם.',
      templatesTitle: 'תבניות גיליון',
      templatesDesc: 'העתיקו תבנית מובנית כדי לשנות אותה, או בדקו את התבנית שנבחרה בלי לכתוב דבר.',
      menuTitle: 'תפריט והגדרות',
      menuDesc: 'התפריט, ההגדרות ורשימת הפקודות.',
      footer: 'הכול מוסבר בדף המידע "{help}".',
    },
    handout: {
      subtitle: 'מבלוקי נתונים של Pathfinder לאסימונים מוכנים לקרב • v{version}',
      intro:
        'CreatureGen קורא בלוק נתונים של Pathfinder (מהדורה ראשונה), יוצר יומן עם התכונות והיכולות שלו, ומגדיר את האסימון שלו: שם, נקודות פגיעה, דרגת שריון, גודל וראייה.',
      quickStart: {
        title: 'התחלה מהירה',
        steps: [
          'העתיקו בלוק נתונים מ-Archives of Nethys, מקובץ PDF או מ-Hero Lab, משורת השם ומטה.',
          'הניחו אסימון על המפה, פתחו את ההגדרות שלו והדביקו את בלוק הנתונים בהערות המנחה שלו.',
          'בחרו את האסימון והקלידו !creaturegen.',
          'השתמשו ביכולות האסימון: יוזמה, עמידות, רפלקס, רצון, התקפות, מיומנויות, לחשים ומיוחד.',
        ],
        shared:
          'בחרו כמה אסימונים כדי לייבא את כולם בבת אחת. אסימונים של אותו יצור חולקים יומן אחד, ולכל אחד נשארות נקודות הפגיעה שלו. עדכון של יומן משותף משנה אותו עבור כל האסימונים שלו. ההגדרה "אסימונים עם אותו שם" בהגדרות קובעת איך יומנים משותפים.',
      },
      statblocks: {
        title: 'בלוקי נתונים',
        items: [
          'בלוק הנתונים חייב להתחיל בשורת השם ובדרגת האתגר (CR) שלה, למשל "Troll CR 5". טקסט שמעל שורת השם נשמר כתיאור היצור.',
          'נקראים מבנים של Archives of Nethys, של d20pfsrd, של קובצי PDF של Paizo ושל Hero Lab, באותיות גדולות או קטנות (DEFENSE או Defense).',
          'שורות ששבר קובץ PDF או Hero Lab מחוברות בחזרה.',
          'הערות המנחה יכולות להיות טקסט רגיל, טקסט מעוצב או טקסט בעיצוב קוד.',
          'בלוק נתונים יכול להגיע גם מדף מידע: הפקודה !creaturegen --from-handout ואחריה שם דף המידע קוראת את ההערות של דף המידע, ואם אין, את הערות המנחה שלו.',
        ],
      },
      commands: {
        title: 'פקודות',
        command: 'פקודה',
        does: 'מה היא עושה',
      },
      abilities: {
        title: 'היכולות של היצור',
        intro:
          'כל יכולת היא פקודת Mod קצרה שמזהה את היומן לפי המזהה שלו, כך שאפשר לשנות את שם היומן בבטחה. ה-Mod מטיל את הקוביות ומצייר את הכרטיס.',
        items: [
          'יוזמה מטילה יוזמה ומוסיפה את האסימונים הנבחרים לסדר התורות.',
          'עמידות, רפלקס ורצון מטילות הצלות, עם בונוסים מותנים שמוצגים מתחת.',
          'התקפות מציגה כל אפשרות התקפה. בחירה באחת מטילה את כל ההתקפות שבה, עם נזק, איומים קריטיים, הטלות אישור ונזק קריטי.',
          'מיומנויות מציגה את המיומנויות ובדיקות היכולת, ומקשרת את הכישרונות לחוקים.',
          'לחשים מציגה כל בלוק לחשים עם קישורי חוקים ודרגות קושי, ועם בדיקות ריכוז ודרגת הטלה.',
          'מיוחד מציגה הילות, התקפות מיוחדות, הגנות ותכונות, ואת הטקסט של כל יכולת מיוחדת.',
          'נתונים מציגה סיכום; תיאור מציגה את התיאור לכולם.',
        ],
      },
      settings: {
        title: 'הגדרות',
        setting: 'הגדרה',
        default: 'ברירת מחדל',
        does: 'מה היא עושה',
        rows: {
          language: 'השפה של הכרטיסים, שמות היכולות ודפי המידע.',
          hpBar: 'הפס שמציג נקודות פגיעה, או אף אחד.',
          acBar: 'הפס שמציג דרגת שריון, או אף אחד.',
          hitPoints:
            'שימוש בנקודות הפגיעה מבלוק הנתונים, או הטלה לכל אסימון, כולל אסימונים שנגררים מהיומן מאוחר יותר.',
          playersSeeHp: 'מאפשר לשחקנים לראות את פס נקודות הפגיעה.',
          showName: 'מציג את שם היצור מתחת לאסימון שלו.',
          resize: 'קובע את גודל האסימון לפי השטח או הגודל של היצור.',
          vision:
            'נותן לאסימון ראייה, עם ראיית חושך לפי החושים שלו. ראיית אור עמום קובעת את מכפיל האור שלו ל־200%, כך שהוא רואה למרחק כפול בכל אור.',
          defaultToken: 'שומר את האסימון כאסימון ברירת המחדל של היומן.',
          shareJournals:
            'האם אסימונים של אותו יצור חולקים יומן אחד. match: כשהשם ובלוק הנתונים תואמים. name: יומן אחד לכל שם; היומן הראשון נשמר, ואסימון עם בלוק נתונים אחר מוגדר לפיו. never: יומן לכל אסימון.',
          rollsTo: 'האם ההטלות נלחשות למנחה או מוצגות לכולם.',
          cardStyle: 'כרטיסי התקפה מלאים, או שורה אחת לכל התקפה.',
          critConfirm: 'מטיל הטלת אישור באיום קריטי.',
          links: 'לאן מקשרים שמות של לחשים, כישרונות ומיומנויות.',
          profile: 'אילו שדות של גיליון דמות למלא בנוסף: תבנית מובנית, או דף מידע של תבנית משלכם.',
          showReadyMessage:
            'לוחש למנחה כרטיס קצר עם הכפתורים תפריט, עזרה והגדרות בכל הפעלה של ארגז החול של ה-API.',
        },
      },
      profiles: {
        title: 'תבניות גיליון',
        intro:
          'CreatureGen תמיד כותב את תכונות CGen_ שלו, שהיכולות שלו משתמשות בהן עם כל גיליון. תבנית גיליון ממלאת גם את השדות של גיליון הדמות עצמו. בחרו אחת תחת תבנית גיליון בהגדרות:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): ממלאת ישירות את גיליון הדב״ש ומסמנת את היומן כדב״ש.',
          'Pathfinder Community (pf1-community): ממלאת את שדות הייבוא של בלוק הנתונים של הדב״ש. פתחו את לשונית NPC של היומן ולחצו "Parse" כדי לחשב את הסכומים. CreatureGen מסמן את "Manual Recalc after Parse", כי החישוב מחדש של הגיליון מחשב שוב את נקודות הפגיעה לפי חצי קובייה ומאבד את הסכום שבבלוק הנתונים. לחיצה מאוחרת יותר על הכפתור "Recalc" של הגיליון עצמו עושה את אותו הדבר.',
        ],
        custom:
          'כדי לשנות תבנית, או למלא גיליון אחר, צרו תבנית משלכם: לחצו על התאמת תבנית גיליון בתפריט, או הקלידו !creaturegen template pf1-roll20 הגיליון שלי. נוצר דף מידע בשם "{prefix}" ואחריו שם התבנית. כל שורה היא שדה יצור, סימן שוויון והתכונה של הגיליון:',
        rules:
          'הוסיפו |max כדי לכתוב את הערך המרבי של תכונה. ערך במירכאות נכתב כמו שהוא. "extends" בשורה הראשונה מתחיל מתבנית מובנית, ושורה מאוחרת לאותה תכונה מחליפה שורה קודמת. "skip" משמיט תכונה. skill:Stealth הוא הבונוס של מיומנות אחת; מיומנות שאין ליצור נשארת ללא שינוי. שורות שמתחילות ב-# הן הערות.',
        check:
          'כדי לבדוק תבנית לפני ייבוא, לחצו על בדיקת תבנית הגיליון בתפריט, או הקלידו !creaturegen check. הבדיקה לא כותבת דבר. היא משווה את התבנית לתכונות של דמויות ש-CreatureGen לא יצר, ומצביעה על שמות שאף אחת מהן לא מכילה, על שדות שהגיליון מחשב בנוסחה, ועל תבנית מובנית שמתאימה יותר. בחרו קודם אסימונים כדי לראות כל ערך שבלוקי הנתונים שלהם היו כותבים, ומה עדכון היה משנה.',
        fields: 'שדות יצור:',
      },
      languages: {
        title: 'שפות',
        body: 'בחרו את השפה עם {command} <code>.',
        switch: 'לחצו על קוד כדי לעבור לשפה זו.',
        colCode: 'קוד',
        colName: 'שפה',
        colNative: 'שם מקורי',
      },
      upgrading: {
        title: 'שדרוג מ-1.32',
        items: [
          'יומנים שנוצרו ב-1.32 שומרים על תכונות CGen_ שלהם, כך שמאקרו שמשתמש בהן ממשיך לעבוד.',
          'בחרו אסימון של 1.32 והקלידו !creaturegen --update כדי להחליף את היכולות הישנות שלו בחדשות. יכולות שהוספתם בעצמכם נשמרות.',
          'האפשרויות הישנות עדיין עובדות: -name, -player וגם -help. האפשרויות -set-design וגם -set-attack מפנות עכשיו להגדרות.',
          'אין עוד צורך ב-cgen_tmp.js וב-cgen_confirm.js: אישור קריטי מובנה.',
        ],
      },
      troubleshooting: {
        title: 'פתרון בעיות',
        items: [
          'לא נמצא בלוק נתונים: הערות המנחה חייבות להתחיל בשורת השם של היצור ובדרגת האתגר (CR). ודאו שההדבקה שמרה על מעברי השורה.',
          'חסר פרק בכרטיסים: ייתכן שבלוק הנתונים משתמש בכותרת ש-CreatureGen לא מכיר. בחרו את האסימון והריצו !creaturegen check כדי לראות מה נקרא.',
          'השדות של הגיליון עצמו נשארים ריקים: בחרו תבנית גיליון בהגדרות, ואז עדכנו את היומן בעזרת הפקודה !creaturegen --update. הריצו !creaturegen check כדי להשוות את התבנית לגיליונות שבמשחק שלכם.',
          'הסכומים בגיליון Pathfinder Community שגויים: לחצו "Parse" בלשונית NPC כשהאפשרות "Manual Recalc after Parse" מסומנת.',
        ],
      },
      credits: {
        title: 'קרדיטים',
        original: 'נכתב על ידי',
        maintainer: 'גרסה 2 על ידי',
        fixes: 'תיקונים מאוחרים יותר: Dan Power (הקידומת CGen_, 2016) ו-Riley D. (2017).',
        ogl: 'בלוקי הנתונים של Pathfinder הם Open Game Content לפי Open Game Licence (רישיון המשחק הפתוח); Pathfinder הוא סימן מסחרי של Paizo Inc.',
      },
      footer: 'הכפתורים נמצאים בדף המידע "{deck}".',
    },
  };

  var localeHu = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Beállítások',
      help: 'CreatureGen - Parancsok',
      import: 'CreatureGen - Importálás',
    },
    ready: {
      body: 'A CreatureGen {version} készen áll.',
      hint: 'Ha az API-homokozó minden indulásakor szeretnél egy rövid kész-kártyát látni, kapcsold be a Beállításokban ezt: „{setting}”.',
    },
    menu: {
      intro:
        'Illessz be egy Pathfinder statblokkot egy token KM-jegyzetébe, jelöld ki a tokent, majd importáld.',
      version: 'Verzió: {version}',
      settingsTitle: 'Beállítások és súgó',
    },
    sections: {
      general: 'Általános',
      token: 'Tokenek',
      cards: 'Dobások és kártyák',
    },
    settings: {
      language: 'Nyelv',
      hpBar: 'Életerőpont-sáv',
      acBar: 'Védelmi osztály sávja',
      hitPoints: 'Életerőpontok',
      playersSeeHp: 'A játékosok látják az ÉP-t',
      showName: 'Tokennév megjelenítése',
      resize: 'Token méretezése a lényhez',
      vision: 'Látás a tokeneknek',
      defaultToken: 'Alapértelmezett token beállítása',
      shareJournals: 'Azonos nevű tokenek',
      rollsTo: 'A dobások címzettje',
      cardStyle: 'Támadáskártyák',
      critConfirm: 'Kritikus megerősítő dobások',
      links: 'Szabálylinkek',
      profile: 'Lapsablon',
      showReadyMessage: 'Kész üzenet megjelenítése betöltéskor',
    },
    choices: {
      bar: {
        bar: '{bar}. sáv',
        none: 'Nincs',
      },
      hitPoints: {
        average: 'Átlag (ahogy írva)',
        roll: 'Dobás minden tokenre',
      },
      shareJournals: {
        match: 'Közös, ha a statblokk egyezik',
        name: 'Egy napló névenként',
        never: 'Minden tokennek saját napló',
      },
      rollsTo: {
        gm: 'A KM',
        public: 'Mindenki',
      },
      cardStyle: {
        full: 'Teljes',
        compact: 'Tömör',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Ki',
      },
      profile: {
        none: 'Nincs (csak CGen_ attribútumok)',
        custom: '{name} (segédanyag)',
      },
    },
    buttons: {
      on: 'Be',
      off: 'Ki',
      menu: 'Menü',
      back: 'Vissza',
      settings: 'Beállítások',
      help: 'Parancsok',
      helpHandout: 'Súgó segédanyag',
      importSelected: 'Kijelölt tokenek importálása',
      copyTemplate: 'Lapsablon testreszabása',
      check: 'Lapsablon ellenőrzése',
      checkReport: 'Teljes ellenőrzési jelentés',
      importNamed: 'Importálás névvel',
      importHandout: 'Importálás segédanyagból',
      update: 'Kijelölt naplók frissítése',
      showPlayers: 'Megmutatás a játékosoknak',
      hideReady: 'Elrejtés betöltéskor',
    },
    check: {
      title: 'Lapsablon ellenőrzése',
      noTemplate:
        'Nincs kiválasztott lapsablon, így csak a CGen_ attribútumok íródnak. Ezek bármely karakterlappal működnek.',
      template: 'Sablon: {name} ({count} attribútum).',
      missing:
        'A(z) „{name}” sablon segédanyag hiányzik, így az importálás csak a CGen_ attribútumokat írja. Válassz másik sablont, vagy készítsd el újra a segédanyagot.',
      sheets: 'Összevetve {count} olyan karakterrel, amelyet nem a CreatureGen készített.',
      found: 'Ezek a karakterek a(z) {names} lapot használják.',
      wrongSheet:
        'Ez a sablon a(z) {name} laphoz készült, de a játék karakterei a(z) {found} lapot használják. Válaszd a(z) {found} sablont ({key}), vagy egy arra épülőt.',
      couldUse:
        'Ha a CGen_ attribútumok mellett a lapjukat is ki akarod tölteni, válaszd a(z) {name} sablont ({key}).',
      noSheets:
        'Nincs más karakter az összevetéshez. Készíts egy karaktert a saját lapoddal (NJK-t, ha a lapon van ilyen), nyisd meg egyszer, és ellenőrizz újra.',
      share: 'A sablon attribútumainak {share}%-a megtalálható ezeken a karaktereken.',
      unseen:
        '{count} attribútum egyik karakteren sincs meg: {names}. Egyes lapok csak a mező első használatakor hozzák létre az attribútumot, de nézd át ezeket elírások vagy egy másik lap nevei miatt.',
      formulas:
        'Ezek az attribútumok a lap képletét tartalmazzák, amelyet egy beírt érték felülír: {names}.',
      suggest:
        'A(z) {name} sablon ({key}) jobban illik a játék lapjaihoz: attribútumainak {share}%-a megtalálható.',
      selectHint:
        'Jelölj ki statblokkal rendelkező tokeneket, hogy lásd, mit írna mindegyik. Az ellenőrzés semmit sem ír.',
      values: '{count} érték',
      noValues: 'statblokk beolvasva; csak a CGen_ attribútumok íródnának',
      empty: '{count} üres (nincs a statblokkban)',
      wouldMake: 'az importálás naplót hozna létre',
      wouldJoin: 'az importálás a(z) {name} naplóhoz kapcsolná',
      wouldJoinDiffers:
        'az importálás a(z) {name} naplóhoz kapcsolná, amelynek eltér a statblokkja',
      moreTokens: 'És még {count} token: lásd a teljes jelentést.',
      skipped: '{count} hiányzó képzettség érintetlenül hagyva',
      changes: 'egy frissítés {count} értéket változtatna',
      sections: {
        problems: 'Átnézendő ({count})',
        template: 'Sablon',
        sheets: 'A játék lapjai',
        tokens: 'Kijelölt tokenek (próbafuttatás)',
      },
      more: 'és még {count}',
      problems: 'Átnézendő tételek: {count}. Semmi sem íródott.',
      clean: 'Nem találtunk problémát. Semmi sem íródott.',
      footer:
        'Készítette: !creaturegen check. Ez próbafuttatás: a karaktereken semmi sem változott. Futtasd újra a segédanyag frissítéséhez.',
      was: 'korábban: {value}',
      columns: {
        attribute: 'Attribútum',
        field: 'Lénymező',
        value: 'Érték',
        status: 'Megjegyzés',
      },
      status: {
        ok: 'új',
        change: 'változik',
        empty: 'üres',
        skipped: 'érintetlen',
        unseen: 'nincs a játék lapjain',
        formula: 'lapképletet ír felül',
      },
    },
    prompts: {
      name: 'A lény neve',
      handout: 'A segédanyag neve',
      template: 'Kiinduló lap',
      templateName: 'A sablonod neve',
      templateDefault: 'Saját lap',
    },
    abilities: {
      init: 'Kezd.',
      fort: 'Szív.',
      ref: 'Refl.',
      will: 'Akar.',
      attacks: 'Támadás',
      skills: 'Képzetts.',
      spells: 'Varázsl.',
      specials: 'Különl.',
      statblock: 'Értékek',
      describe: 'Leírás',
    },
    cards: {
      initTitle: '{name}: kezdeményezés',
      init: 'Kezdeményezés',
      fortTitle: '{name}: szívósság mentő',
      refTitle: '{name}: reflex mentő',
      willTitle: '{name}: akarat mentő',
      fort: 'Szív.',
      ref: 'Refl.',
      will: 'Akar.',
      attacksTitle: '{name}: támadások',
      meleeTitle: '{name}: közelharc',
      rangedTitle: '{name}: távolsági',
      melee: 'Közelharc',
      ranged: 'Távolsági',
      maneuvers: 'Harci manőverek',
      cmbTitle: '{name}: harci manőver',
      cmb: 'HMB',
      cmd: 'HMV',
      bab: 'BAB',
      cr: 'CR',
      xp: 'XP',
      perception: 'Észlelés',
      attack: 'Támadás',
      damage: 'Sebzés',
      confirm: 'Kritikus megerősítése',
      critDamage: 'Kritikus sebzés (×{multi})',
      threat: '(kritikus fenyegetés)',
      natural1: '(természetes 1)',
      touch: 'érintés',
      flatFooted: 'felkészületlen',
      plus: 'plusz',
      for: 'sebzés',
      or: 'vagy',
      skillsTitle: '{name}: képzettségek',
      skillTitle: '{name}: {skill}',
      noSkills: 'Nincsenek képzettségek felsorolva.',
      racialModifiers: 'Faji módosítók',
      abilityChecks: 'Tulajdonságpróbák',
      checkTitle: '{name}: {ability} próba',
      str: 'Erő',
      dex: 'Ügy',
      con: 'Egs',
      int: 'Int',
      wis: 'Böl',
      cha: 'Kar',
      feats: 'Adottságok',
      spellsTitle: '{name}: varázslatok',
      cl: 'VSz {cl}',
      concentration: 'Összpontosítás',
      concentrationTitle: '{name}: összpontosítás',
      clCheck: 'Varázslószint-próba',
      clCheckTitle: '{name}: varázslószint-próba',
      specialsTitle: '{name}: különleges képességek',
      aura: 'Aura',
      specialAttacks: 'Különleges támadások',
      defensiveAbilities: 'Védekező képességek',
      dr: 'SCs',
      immune: 'Immunitás',
      resist: 'Ellenállás',
      sr: 'VE',
      weaknesses: 'Gyengeségek',
      regeneration: 'Regeneráció',
      fastHealing: 'Gyors gyógyulás',
      sq: 'KT',
      specialAbilities: 'Különleges képességek',
      senses: 'Érzékek',
      defense: 'Védelem',
      offense: 'Támadás',
      statistics: 'Értékek',
      ac: 'VO',
      hp: 'ÉP',
      saves: 'Mentők',
      speed: 'Sebesség',
      space: 'Hely; elérés',
      abilities: 'Tulajdonságok',
      combat: 'Harc',
      languages: 'Nyelvek',
    },
    messages: {
      readyHint:
        'Illessz be egy Pathfinder statblokkot egy token KM-jegyzetébe, jelöld ki a tokent, és írd be: {command}.',
      legacyState:
        'A CreatureGen 1.32 által hagyott beállítások törölve. A kártyadizájn mostantól beállítás.',
      addedToTurnOrder: 'Hozzáadva a körsorrendhez: {count}.',
      importSummary: 'Létrehozva vagy frissítve: {made}. Sikertelen: {failed}.',
      importSummaryLinked:
        'Létrehozva: {made}. Meglévő naplóhoz kapcsolva: {linked}. Sikertelen: {failed}.',
      linked: '(meglévő naplóhoz kapcsolva)',
      linkedDiffers:
        'Ennek a tokennek a statblokkja eltér a naplóétól, ezért nem lett felhasználva. A napló módosításához szerkeszd a statblokkot a napló KM-jegyzetében, majd frissítsd a naplót.',
      updated: '(frissítve)',
      unnamedToken: 'Névtelen token',
      legacyDesign:
        'Az 1.32-es kártyadizájnok megszűntek. Válassz teljes vagy tömör támadáskártyákat a beállításokban: {command}',
      debugGone: 'Az 1.32-es hibakeresési napló megszűnt. A problémák a Mod konzolba kerülnek.',
      handoutsRebuilt: 'A Súgó és a Parancspult segédanyag újra elkészült.',
      templateMade:
        'A(z) „{name}” segédanyag elkészült a(z) {sheet} sablonból, és ki lett választva a beállításokban. Vedd ki a megjegyzésjelet a kívánt sorok elől, és módosítsd őket: a későbbi sorok felülírják a korábbiakat.',
      templateNotes: [
        'Ez a sablon egy beépítettre épül (lásd lent az extends sort).',
        'Ha módosítanád, hová kerül egy érték, másold a sorát # nélkül az extends sor alá, és írd át az attribútumot.',
        'Egy attribútum kihagyásához add hozzá: skip attribútum',
        'Az idézőjeles érték változatlanul íródik: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Nem található méret; {size} lett használva.',
      noName: 'Nem található lénynév.',
      missing: 'Nem található a statblokkban: {field}.',
      profileMissing:
        'A(z) „{name}” lapsablon segédanyaga nem található, így csak a CGen_ attribútumok íródtak.',
      profileLines: 'Nem értelmezhető sorok a(z) „{name}” lapsablonban: {lines}',
      pressParse:
        'Pathfinder Community lap: nyiss meg minden új naplót, menj az NPC fülre, és nyomd meg a „Parse” gombot, hogy a lap kitöltődjön a statblokk mezőiből. Hagyd bejelölve a „Manual Recalc after Parse” opciót: a lap újraszámolása fél kockával számolja újra az életerőpontokat, és elveszíti a statblokk összegét.',
    },
    errors: {
      gmOnly: 'Ezt a parancsot csak a KM használhatja.',
      unknownCommand: 'Ismeretlen parancs: {command}',
      unknownCommandHint: 'A parancsok listájához írd be: {command}',
      badSetting: 'Érvénytelen beállítás vagy érték: {key} {value}',
      badSettingHint: 'A beállítások megnyitása: {command}',
      selectTokens: 'Előbb jelölj ki egy vagy több tokent.',
      noStatblock: 'Nem található statblokk a KM-jegyzetében.',
      noStatblockHandout: 'Nem található statblokk a jegyzeteiben vagy a KM-jegyzeteiben.',
      noHandout: 'Nincs „{name}” nevű segédanyag.',
      noTemplate: 'Nincs „{name}” nevű beépített lapsablon. Válassz ezek közül: {sheets}',
      templateExists: 'A(z) „{name}” segédanyag már létezik. Adj más nevet a sablonodnak.',
      handoutName: 'Add meg a segédanyag nevét a --from-handout után.',
      noPlayer: 'Nincs „{name}” nevű játékos.',
      notLinked: 'A token nem képvisel naplót.',
      notCreatureGen: 'A naplót nem a CreatureGen készítette.',
      noCharacter: 'Ez a napló már nem létezik.',
      notYours: 'Nem te irányítod ezt a lényt.',
      noCreatureData: 'Ebben a naplóban nincsenek CreatureGen 2 adatok.',
      noCreatureDataHint: 'Jelöld ki a tokenjét, és írd be: {command} az újraépítéshez.',
      unknownAction: 'Ismeretlen lényművelet: {action}',
      noSuchAttack: 'Ennek a lénynek nincs ilyen támadása.',
      noFlavour: 'Ennek a lénynek nincs leírása.',
    },
    help: {
      import:
        'Importálja a statblokkot minden kijelölt token KM-jegyzetéből: naplót készít, és beállítja a tokent. Ha nincs kijelölés, a menüt mutatja.',
      name: 'Ezt a nevet adja az új naplónak (csak egy token esetén).',
      player: 'A lényt ennek a játékosnak készíti: az ő naplójába kerül, és ő irányítja.',
      fromHandout:
        'Egy segédanyagban lévő statblokkot importál. Egy kijelölt tokent is beállít hozzá.',
      update:
        'Újraépíti a kijelölt tokenek naplóit a szerkesztett statblokkjaikból, megtartva minden napló nevét, hivatkozásait és a saját képességeidet.',
      menu: 'Megmutatja a menüt.',
      config: 'Megmutatja a beállításokat, vagy módosít egyet.',
      template:
        'Átmásol egy beépített lapsablont (pf1-roll20 vagy pf1-community) egy szerkeszthető segédanyagba, és kiválasztja a beállításokban.',
      check:
        'Ellenőrzi a lapsablont anélkül, hogy bármit írna: a játék saját karakterein, kijelölt tokeneknél pedig a statblokkjaik által írandó értékeken. A teljes jelentés a „CreatureGen - Check” segédanyagba kerül.',
      deck: 'Újraépíti a Súgó és a Parancspult segédanyagot.',
      help: 'Megmutatja ezt a listát.',
      act: 'Ezt futtatják a lény képességei. Nem kell begépelned.',
    },
    deck: {
      importTitle: 'Importálás',
      importDesc: 'Jelölj ki olyan tokeneket, amelyek KM-jegyzetében statblokk van.',
      updateTitle: 'Frissítés',
      updateDesc: 'Jelölj ki olyan tokeneket, amelyek naplójában szerkesztetted a statblokkot.',
      templatesTitle: 'Lapsablonok',
      templatesDesc:
        'Másold le a beépített sablont a módosításhoz, vagy ellenőrizd a kiválasztottat úgy, hogy semmi sem íródik.',
      menuTitle: 'Menü és beállítások',
      menuDesc: 'A menü, a beállítások és a parancslista.',
      footer: 'Minden el van magyarázva a(z) „{help}” segédanyagban.',
    },
    handout: {
      subtitle: 'Pathfinder statblokkokból harcra kész tokenek • v{version}',
      intro:
        'A CreatureGen beolvas egy Pathfinder (első kiadás) statblokkot, naplót készít az attribútumaival és képességeivel, és beállítja a tokenjét: név, életerőpontok, védelmi osztály, méret és látás.',
      quickStart: {
        title: 'Gyors kezdés',
        steps: [
          'Másolj ki egy statblokkot az Archives of Nethysből, egy PDF-ből vagy a Hero Labből, a névsortól lefelé.',
          'Tegyél egy tokent a térképre, nyisd meg a beállításait, és illeszd be a statblokkot a KM-jegyzetébe.',
          'Jelöld ki a tokent, és írd be: !creaturegen.',
          'Használd a token képességeit: Kezd., Szív., Refl., Akar., Támadás, Képzetts., Varázsl. és Különl.',
        ],
        shared:
          'Jelölj ki több tokent, hogy egyszerre importáld mindet. Az azonos lényhez tartozó tokenek egy közös naplón osztoznak, és mindegyik megtartja a saját életerőpontjait. Egy közös napló frissítése az összes tokenjénél megváltoztatja azt. Hogy hogyan legyenek közösek a naplók, a beállításokban, az Azonos nevű tokenek pontnál módosíthatod.',
      },
      statblocks: {
        title: 'Statblokkok',
        items: [
          'A statblokknak a névsorral és annak CR-értékével kell kezdődnie, például „Troll CR 5”. A névsor feletti szöveg a lény leírásaként megmarad.',
          'Az Archives of Nethys, a d20pfsrd, a Paizo PDF-ek és a Hero Lab elrendezését is beolvassa, kis- és nagybetűvel egyaránt (DEFENSE vagy Defense).',
          'A PDF vagy a Hero Lab által tördelt sorokat újra összefűzi.',
          'A KM-jegyzet lehet sima szöveg, formázott szöveg vagy kódként formázott szöveg.',
          'A statblokk segédanyagból is jöhet: a !creaturegen --from-handout, utána a segédanyag nevével, a segédanyag jegyzetét olvassa be, vagy ha az üres, a KM-jegyzetét.',
        ],
      },
      commands: {
        title: 'Parancsok',
        command: 'Parancs',
        does: 'Mit csinál',
      },
      abilities: {
        title: 'A lény képességei',
        intro:
          'Minden képesség egy rövid Mod parancs, amely az azonosítójával nevezi meg a naplót, így a napló nyugodtan átnevezhető. A Mod dob a kockákkal, és megrajzolja a kártyát.',
        items: [
          'A Kezd. kezdeményezést dob, és a kijelölt tokeneket a körsorrendhez adja.',
          'A Szív., Refl. és Akar. mentődobást dob, alatta a feltételes bónuszokkal.',
          'A Támadás felsorolja a támadási lehetőségeket. Egyet választva annak minden támadása dobódik, sebzéssel, kritikus fenyegetésekkel, megerősítő dobásokkal és kritikus sebzéssel.',
          'A Képzetts. felsorolja a képzettségeket és tulajdonságpróbákat, az adottságokat pedig a szabályokhoz linkeli.',
          'A Varázsl. felsorol minden varázslatblokkot szabálylinkekkel és NF-ekkel, összpontosítás- és varázslószint-próbákkal.',
          'A Különl. felsorolja az aurákat, különleges támadásokat, védelmeket és tulajdonságokat, valamint minden különleges képesség szövegét.',
          'Az Értékek összefoglalót mutat; a Leírás mindenkinek megmutatja a leírást.',
        ],
      },
      settings: {
        title: 'Beállítások',
        setting: 'Beállítás',
        default: 'Alapérték',
        does: 'Mit csinál',
        rows: {
          language: 'A kártyák, képességnevek és segédanyagok nyelve.',
          hpBar: 'Az életerőpontokat mutató sáv, vagy egyik sem.',
          acBar: 'A védelmi osztályt mutató sáv, vagy egyik sem.',
          hitPoints:
            'A statblokk életerőpontjai, vagy dobás minden tokenre, a naplóból később kihúzott tokeneket is beleértve.',
          playersSeeHp: 'A játékosok láthatják az életerőpont-sávot.',
          showName: 'Megmutatja a lény nevét a tokenje alatt.',
          resize: 'A tokent a lény helyfoglalása vagy mérete szerint méretezi.',
          vision:
            'Látást ad a tokennek, az érzékeiből vett sötétlátással. A félhomálylátás 200%-ra állítja a fényszorzóját, így bármilyen fénynél kétszer olyan messzire lát.',
          defaultToken: 'Elmenti a tokent a napló alapértelmezett tokenjeként.',
          shareJournals:
            'Az azonos lényhez tartozó tokenek közös naplón osztoznak-e. match: ha a név és a statblokk is egyezik. name: egy napló névenként; az első napló marad, és a más statblokkú token ebből lesz beállítva. never: minden tokennek saját napló.',
          rollsTo: 'A dobások suttogva a KM-hez mennek, vagy mindenki látja őket.',
          cardStyle: 'Teljes támadáskártyák, vagy támadásonként egy sor.',
          critConfirm: 'Kritikus fenyegetésnél megerősítő dobást tesz.',
          links: 'Hová mutatnak a varázslat-, adottság- és képzettségnevek linkjei.',
          profile:
            'Melyik karakterlap saját mezőit töltse ki még: egy beépített sablon, vagy a saját sablon segédanyagod.',
          showReadyMessage:
            'Az API-homokozó minden indulásakor rövid kártyát suttog a KM-nek Menü, Súgó és Beállítások gombokkal.',
        },
      },
      profiles: {
        title: 'Lapsablonok',
        intro:
          'A CreatureGen mindig megírja a CGen_ attribútumait, amelyeket a képességei bármely lappal használnak. Egy lapsablon a karakterlap saját mezőit is kitölti. Válassz egyet a beállításokban, a Lapsablon pontnál:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): közvetlenül kitölti az NJK-lapot, és NJK-ként jelöli a naplót.',
          'Pathfinder Community (pf1-community): kitölti az NJK statblokk-importálási mezőit. Nyisd meg a napló NPC fülét, és nyomd meg a „Parse” gombot az összegek kiszámításához. A CreatureGen bejelöli a „Manual Recalc after Parse” opciót, mert a lap újraszámolása fél kockával számolja újra az életerőpontokat, és elveszíti a statblokk összegét. Ugyanez történik, ha később megnyomod a lap saját „Recalc” gombját.',
        ],
        custom:
          'Egy sablon módosításához vagy egy másik lap kitöltéséhez készíts sajátot: nyomd meg a menüben a Lapsablon testreszabása gombot, vagy írd be: !creaturegen template pf1-roll20 Saját lap. Ez egy „{prefix}” kezdetű segédanyagot készít, utána a sablon nevével. Minden sor egy lénymező, egy egyenlőségjel és a lap attribútuma:',
        rules:
          'A |max hozzáadásával egy attribútum maximumát írhatod. Az idézőjeles érték változatlanul íródik. Az első sorban álló „extends” egy beépített sablonból indul, és ugyanarra az attribútumra vonatkozó későbbi sor felülírja a korábbit. A „skip” kihagy egy attribútumot. A skill:Stealth egyetlen képzettség bónusza; a lény által nem birtokolt képzettséget érintetlenül hagyja. A # jellel kezdődő sorok megjegyzések.',
        check:
          'Ha importálás előtt tesztelnél egy sablont, nyomd meg a menüben a Lapsablon ellenőrzése gombot, vagy írd be: !creaturegen check. Ez semmit sem ír. Összeveti a sablont azoknak a karaktereknek az attribútumaival, amelyeket nem a CreatureGen készített, és jelzi azokat a neveket, amelyek egyiken sincsenek meg, a lap által képlettel számolt mezőket, valamint a jobban illő beépített sablont. Előbb jelölj ki tokeneket, hogy lásd a statblokkjaik által írandó összes értéket, és hogy mit változtatna egy frissítés.',
        fields: 'Lénymezők:',
      },
      languages: {
        title: 'Nyelvek',
        body: 'A nyelvet a {command} <code> paranccsal választhatod ki.',
        switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
        colCode: 'Kód',
        colName: 'Nyelv',
        colNative: 'Saját név',
      },
      upgrading: {
        title: 'Frissítés az 1.32-ről',
        items: [
          'Az 1.32 által készített naplók megtartják a CGen_ attribútumaikat, így az ezeket használó makrók továbbra is működnek.',
          'Jelölj ki egy 1.32-es tokent, és írd be: !creaturegen --update, hogy régi képességeit az újakra cseréld. A saját magad által hozzáadott képességek megmaradnak.',
          'A régi kapcsolók továbbra is működnek: -name, -player és -help. A -set-design és a -set-attack most a beállításokra mutat.',
          'A cgen_tmp.js és a cgen_confirm.js már nem kell: a kritikus megerősítés beépített.',
        ],
      },
      troubleshooting: {
        title: 'Hibaelhárítás',
        items: [
          'Nem található statblokk: a KM-jegyzetnek a lény névsorával és CR-értékével kell kezdődnie. Ellenőrizd, hogy a beillesztés megtartotta-e a sortöréseket.',
          'Hiányzik egy szakasz a kártyákról: lehet, hogy a statblokk olyan címsort használ, amelyet a CreatureGen nem ismer. Jelöld ki a tokent, és futtasd a !creaturegen check parancsot, hogy lásd, mit olvasott be.',
          'A lap saját mezői üresek maradnak: válassz lapsablont a beállításokban, majd frissítsd a naplót a !creaturegen --update paranccsal. Futtasd a !creaturegen check parancsot, hogy összevesd a sablont a játékod lapjaival.',
          'Hibásak az összegek a Pathfinder Community lapon: nyomd meg a „Parse” gombot az NPC fülön, bejelölt „Manual Recalc after Parse” opcióval.',
        ],
      },
      credits: {
        title: 'Közreműködők',
        original: 'Írta',
        maintainer: 'A 2. verziót készítette',
        fixes: 'Későbbi javítások: Dan Power (a CGen_ előtag, 2016) és Riley D. (2017).',
        ogl: 'A Pathfinder statblokkok az Open Game Licence (nyílt játéklicenc) alá tartozó Open Game Content részei; a Pathfinder a Paizo Inc. védjegye.',
      },
      footer: 'A gombok a(z) „{deck}” segédanyagban vannak.',
    },
  };

  var localeIt = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Impostazioni',
      help: 'CreatureGen - Comandi',
      import: 'CreatureGen - Importazione',
    },
    ready: {
      body: 'CreatureGen {version} è pronto.',
      hint: "Per vedere un breve riquadro di avvio ogni volta che parte la sandbox dell'API, attiva «{setting}» nelle Impostazioni.",
    },
    menu: {
      intro:
        'Incolla il blocco statistiche Pathfinder nelle note del GM di un token, seleziona il token e poi importalo.',
      version: 'Versione {version}',
      settingsTitle: 'Impostazioni e aiuto',
    },
    sections: {
      general: 'Generale',
      token: 'Token',
      cards: 'Tiri e riquadri',
    },
    settings: {
      language: 'Lingua',
      hpBar: 'Barra dei punti ferita',
      acBar: 'Barra della Classe Armatura',
      hitPoints: 'Punti ferita',
      playersSeeHp: 'I giocatori vedono i punti ferita',
      showName: 'Mostra il nome del token',
      resize: 'Dimensiona i token sulla creatura',
      vision: 'Dai la visione ai token',
      defaultToken: 'Imposta il token predefinito',
      shareJournals: 'Token con lo stesso nome',
      rollsTo: 'I tiri vanno a',
      cardStyle: 'Riquadri di attacco',
      critConfirm: 'Tira le conferme dei critici',
      links: 'Collegamenti alle regole',
      profile: 'Modello di scheda',
      showReadyMessage: 'Mostra il messaggio di pronto al caricamento',
    },
    choices: {
      bar: {
        bar: 'Barra {bar}',
        none: 'Nessuna',
      },
      hitPoints: {
        average: 'Media (come indicato)',
        roll: 'Tira per ogni token',
      },
      shareJournals: {
        match: 'Condividi se il blocco statistiche corrisponde',
        name: 'Un diario per nome',
        never: 'Un diario per ogni token',
      },
      rollsTo: {
        gm: 'Il GM',
        public: 'Tutti',
      },
      cardStyle: {
        full: 'Complete',
        compact: 'Compatte',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Disattivati',
      },
      profile: {
        none: 'Nessuno (solo attributi CGen_)',
        custom: '{name} (dispensa)',
      },
    },
    buttons: {
      on: 'Sì',
      off: 'No',
      menu: 'Menu',
      back: 'Indietro',
      settings: 'Impostazioni',
      help: 'Comandi',
      helpHandout: 'Dispensa di aiuto',
      importSelected: 'Importa i token selezionati',
      copyTemplate: 'Personalizza un modello di scheda',
      check: 'Verifica il modello di scheda',
      checkReport: 'Rapporto di verifica completo',
      importNamed: 'Importa con un nome',
      importHandout: 'Importa da una dispensa',
      update: 'Aggiorna i diari selezionati',
      showPlayers: 'Mostra ai giocatori',
      hideReady: 'Nascondi al caricamento',
    },
    check: {
      title: 'Verifica del modello di scheda',
      noTemplate:
        'Nessun modello di scheda è scelto, quindi vengono scritti solo gli attributi CGen_. Funzionano con qualsiasi scheda.',
      template: 'Modello: {name} ({count} attributi).',
      missing:
        'La dispensa del modello «{name}» manca, quindi le importazioni scrivono solo gli attributi CGen_. Scegli un altro modello o crea di nuovo la dispensa.',
      sheets: 'Confrontato con {count} personaggi non creati da CreatureGen.',
      found: 'Quei personaggi usano la scheda {names}.',
      wrongSheet:
        'Questo modello è per la scheda {name}, ma i personaggi della partita usano la scheda {found}. Scegli il modello {found} ({key}) o uno basato su di esso.',
      couldUse:
        'Per compilare la loro scheda oltre agli attributi CGen_, scegli il modello {name} ({key}).',
      noSheets:
        'Non ci sono altri personaggi con cui confrontare. Crea un personaggio con la tua scheda (un PNG, se la scheda lo prevede), aprilo una volta e verifica di nuovo.',
      share: 'Il {share}% degli attributi del modello è presente su quei personaggi.',
      unseen:
        '{count} attributi non sono su nessuno di quei personaggi: {names}. Una scheda crea alcuni attributi solo quando il loro campo viene usato la prima volta, ma controlla che non siano refusi o nomi di un’altra scheda.',
      formulas:
        'Questi attributi contengono una formula della scheda, che un valore scritto sostituisce: {names}.',
      suggest:
        'Il modello {name} ({key}) corrisponde meglio alle schede di questa partita: il {share}% dei suoi attributi è presente.',
      selectHint:
        'Seleziona dei token con blocchi statistiche per vedere cosa scriverebbe ciascuno. Una verifica non scrive nulla.',
      values: '{count} valori',
      noValues: 'blocco statistiche letto; verrebbero scritti solo gli attributi CGen_',
      empty: '{count} vuoti (non nel blocco statistiche)',
      wouldMake: 'un’importazione creerebbe un diario',
      wouldJoin: 'un’importazione lo collegherebbe al diario {name}',
      wouldJoinDiffers:
        'un’importazione lo collegherebbe al diario {name}, il cui blocco statistiche è diverso',
      moreTokens: 'E altri {count} token: vedi il rapporto completo.',
      skipped: '{count} abilità che non ha lasciate invariate',
      changes: 'un aggiornamento ne cambierebbe {count}',
      sections: {
        problems: 'Da controllare ({count})',
        template: 'Modello',
        sheets: 'Le schede della partita',
        tokens: 'Token selezionati (prova a vuoto)',
      },
      more: 'e altri {count}',
      problems: 'Cose da controllare: {count}. Non è stato scritto nulla.',
      clean: 'Nessun problema trovato. Non è stato scritto nulla.',
      footer:
        'Creato da !creaturegen check. È una prova a vuoto: nessun personaggio è stato modificato. Eseguilo di nuovo per aggiornare questa dispensa.',
      was: 'era {value}',
      columns: {
        attribute: 'Attributo',
        field: 'Campo della creatura',
        value: 'Valore',
        status: 'Note',
      },
      status: {
        ok: 'nuovo',
        change: 'cambia',
        empty: 'vuoto',
        skipped: 'lasciato invariato',
        unseen: 'non sulle schede della partita',
        formula: 'sostituisce una formula della scheda',
      },
    },
    prompts: {
      name: 'Nome della creatura',
      handout: 'Nome della dispensa',
      template: 'Scheda di partenza',
      templateName: 'Nome del tuo modello',
      templateDefault: 'La mia scheda',
    },
    abilities: {
      init: 'Iniz',
      fort: 'Temp',
      ref: 'Rifl',
      will: 'Vol',
      attacks: 'Attacchi',
      skills: 'Abilità',
      spells: 'Incantesimi',
      specials: 'Speciali',
      statblock: 'Profilo',
      describe: 'Descrivi',
    },
    cards: {
      initTitle: '{name}: iniziativa',
      init: 'Iniziativa',
      fortTitle: '{name}: tiro salvezza su Tempra',
      refTitle: '{name}: tiro salvezza su Riflessi',
      willTitle: '{name}: tiro salvezza su Volontà',
      fort: 'Temp',
      ref: 'Rifl',
      will: 'Vol',
      attacksTitle: '{name}: attacchi',
      meleeTitle: '{name}: mischia',
      rangedTitle: '{name}: distanza',
      melee: 'Mischia',
      ranged: 'Distanza',
      maneuvers: 'Manovre in combattimento',
      cmbTitle: '{name}: manovra in combattimento',
      cmb: 'BMC',
      cmd: 'DMC',
      bab: 'BAB',
      cr: 'GS',
      xp: 'PE',
      perception: 'Percezione',
      attack: 'Attacco',
      damage: 'Danni',
      confirm: 'Conferma critico',
      critDamage: 'Danni da critico (×{multi})',
      threat: '(minaccia di critico)',
      natural1: '(1 naturale)',
      touch: 'contatto',
      flatFooted: 'colto alla sprovvista',
      plus: 'più',
      for: 'danni',
      or: 'o',
      skillsTitle: '{name}: abilità',
      skillTitle: '{name}: {skill}',
      noSkills: 'Nessuna abilità indicata.',
      racialModifiers: 'Modificatori razziali',
      abilityChecks: 'Prove di caratteristica',
      checkTitle: '{name}: prova di {ability}',
      str: 'For',
      dex: 'Des',
      con: 'Cos',
      int: 'Int',
      wis: 'Sag',
      cha: 'Car',
      feats: 'Talenti',
      spellsTitle: '{name}: incantesimi',
      cl: 'LI {cl}',
      concentration: 'Concentrazione',
      concentrationTitle: '{name}: concentrazione',
      clCheck: 'Prova di livello dell’incantatore',
      clCheckTitle: '{name}: prova di livello dell’incantatore',
      specialsTitle: '{name}: capacità speciali',
      aura: 'Aura',
      specialAttacks: 'Attacchi speciali',
      defensiveAbilities: 'Capacità difensive',
      dr: 'RD',
      immune: 'Immunità',
      resist: 'Resistenze',
      sr: 'RI',
      weaknesses: 'Debolezze',
      regeneration: 'Rigenerazione',
      fastHealing: 'Guarigione rapida',
      sq: 'QS',
      specialAbilities: 'Capacità speciali',
      senses: 'Sensi',
      defense: 'Difesa',
      offense: 'Attacco',
      statistics: 'Statistiche',
      ac: 'CA',
      hp: 'pf',
      saves: 'Tiri salvezza',
      speed: 'Velocità',
      space: 'Spazio; portata',
      abilities: 'Caratteristiche',
      combat: 'Combattimento',
      languages: 'Linguaggi',
    },
    messages: {
      readyHint:
        'Incolla il blocco statistiche Pathfinder nelle note del GM di un token, seleziona il token e digita {command}.',
      legacyState:
        'Le impostazioni lasciate da CreatureGen 1.32 sono state rimosse. Gli stili dei riquadri ora sono un’impostazione.',
      addedToTurnOrder: 'Aggiunti all’ordine dei turni: {count}.',
      importSummary: 'Creati o aggiornati: {made}. Non riusciti: {failed}.',
      importSummaryLinked:
        'Creati: {made}. Collegati a un diario esistente: {linked}. Non riusciti: {failed}.',
      linked: '(collegato al diario esistente)',
      linkedDiffers:
        'Il blocco statistiche di questo token è diverso da quello del diario, quindi non è stato usato. Per cambiare il diario, modifica il blocco statistiche nelle sue note del GM e aggiornalo.',
      updated: '(aggiornato)',
      unnamedToken: 'Token senza nome',
      legacyDesign:
        'Gli stili dei riquadri della 1.32 non esistono più. Scegli riquadri di attacco completi o compatte nelle impostazioni: {command}',
      debugGone:
        'Il registro di debug della 1.32 non esiste più. I problemi vengono scritti nella console delle Mod.',
      handoutsRebuilt: 'Le dispense di aiuto e del Pannello comandi sono state ricreate.',
      templateMade:
        'Creata la dispensa «{name}» dal modello {sheet} e scelta nelle impostazioni. Togli il commento alle righe che vuoi e modificale: le righe successive sostituiscono quelle precedenti.',
      templateNotes: [
        'Questo modello parte da uno integrato (la riga extends qui sotto).',
        'Per cambiare dove va un valore, copia la sua riga sotto la riga extends senza il # e cambia l’attributo.',
        'Per escludere un attributo, aggiungi: skip attributo',
        'Un valore tra virgolette viene scritto così com’è: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Nessuna taglia trovata; è stata usata {size}.',
      noName: 'Nessun nome della creatura trovato.',
      missing: 'Non trovato nel blocco statistiche: {field}.',
      profileMissing:
        'La dispensa del modello di scheda per «{name}» non è stata trovata, quindi sono stati scritti solo gli attributi CGen_.',
      profileLines: 'Righe del modello di scheda «{name}» non comprese: {lines}',
      pressParse:
        'Scheda Pathfinder Community: apri ogni nuovo diario, vai alla sua sezione NPC e premi “Parse” per compilare la scheda dai campi del blocco statistiche. Lascia selezionato “Manual Recalc after Parse”: il ricalcolo della scheda ricalcola i punti ferita a metà dadi e perde il totale del blocco statistiche.',
    },
    errors: {
      gmOnly: 'Solo il GM può usare questo comando.',
      unknownCommand: 'Comando sconosciuto: {command}',
      unknownCommandHint: 'Digita {command} per un elenco dei comandi.',
      badSetting: 'Questa impostazione o questo valore non è valido: {key} {value}',
      badSettingHint: 'Apri le impostazioni con {command}.',
      selectTokens: 'Seleziona prima uno o più token.',
      noStatblock: 'Nessun blocco statistiche trovato nelle sue note del GM.',
      noStatblockHandout: 'Nessun blocco statistiche trovato nelle sue note o note del GM.',
      noHandout: 'Nessuna dispensa si chiama «{name}».',
      noTemplate:
        'Non c’è nessun modello di scheda integrato chiamato «{name}». Scegline uno tra: {sheets}',
      templateExists: 'La dispensa «{name}» esiste già. Dai un altro nome al tuo modello.',
      handoutName: 'Indica il nome della dispensa dopo --from-handout.',
      noPlayer: 'Nessun giocatore si chiama «{name}».',
      notLinked: 'Il token non rappresenta un diario.',
      notCreatureGen: 'Il diario non è stato creato da CreatureGen.',
      noCharacter: 'Quel diario non esiste più.',
      notYours: 'Non controlli quella creatura.',
      noCreatureData: 'Questo diario non ha dati di CreatureGen 2.',
      noCreatureDataHint: 'Seleziona il suo token e digita {command} per ricrearlo.',
      unknownAction: 'Azione della creatura sconosciuta: {action}',
      noSuchAttack: 'Quell’attacco non è su questa creatura.',
      noFlavour: 'Questa creatura non ha una descrizione.',
    },
    help: {
      import:
        'Importa il blocco statistiche nelle note del GM di ogni token selezionato: crea un diario e prepara il token. Senza nulla di selezionato, mostra il menu.',
      name: 'Dà questo nome al nuovo diario (un solo token).',
      player: 'Crea la creatura per questo giocatore: va nel suo diario e la controlla lui.',
      fromHandout:
        'Importa il blocco statistiche da una dispensa. Anche un token selezionato viene preparato per esso.',
      update:
        'Ricrea i diari dei token selezionati dai loro blocchi statistiche modificati, mantenendo il nome di ogni diario, i collegamenti e le tue capacità.',
      menu: 'Mostra il menu.',
      config: 'Mostra le impostazioni o ne cambia una.',
      template:
        'Copia un modello di scheda integrato (pf1-roll20 o pf1-community) in una dispensa che puoi modificare e lo sceglie nelle impostazioni.',
      check:
        'Verifica il modello di scheda senza scrivere nulla: confrontandolo con i personaggi della partita e, per i token selezionati, con i valori che i loro blocchi statistiche scriverebbero. Il rapporto completo va nella dispensa «CreatureGen - Check».',
      deck: 'Ricrea le dispense di aiuto e del Pannello comandi.',
      help: 'Mostra questo elenco.',
      act: 'Ciò che eseguono le capacità di una creatura. Non serve digitarlo.',
    },
    deck: {
      importTitle: 'Importa',
      importDesc: 'Seleziona dei token con un blocco statistiche nelle note del GM.',
      updateTitle: 'Aggiorna',
      updateDesc: 'Seleziona dei token di cui hai modificato il blocco statistiche nel diario.',
      templatesTitle: 'Modelli di scheda',
      templatesDesc:
        'Copia un modello integrato per modificarlo, o verifica quello scelto senza scrivere nulla.',
      menuTitle: 'Menu e impostazioni',
      menuDesc: 'Il menu, le impostazioni e l’elenco dei comandi.',
      footer: 'Tutto è spiegato nella dispensa «{help}».',
    },
    handout: {
      subtitle: 'Dai blocchi statistiche Pathfinder a token pronti al combattimento • v{version}',
      intro:
        'CreatureGen legge un blocco statistiche Pathfinder (prima edizione), crea un diario con i suoi attributi e le sue capacità e prepara il suo token: nome, punti ferita, Classe Armatura, taglia e visione.',
      quickStart: {
        title: 'Avvio rapido',
        steps: [
          'Copia un blocco statistiche, da Archives of Nethys, da un PDF o da Hero Lab, dalla riga del nome in giù.',
          'Metti un token sulla mappa, apri le sue impostazioni e incolla il blocco statistiche nelle sue note del GM.',
          'Seleziona il token e digita !creaturegen.',
          'Usa le capacità del token: Iniz, Temp, Rifl, Vol, Attacchi, Abilità, Incantesimi e Speciali.',
        ],
        shared:
          'Seleziona più token per importarli tutti insieme. I token della stessa creatura condividono un solo diario, e ognuno mantiene i propri punti ferita. Aggiornare un diario condiviso lo cambia per tutti i suoi token. L’impostazione “Token con lo stesso nome” cambia il modo in cui i diari vengono condivisi.',
      },
      statblocks: {
        title: 'Blocchi statistiche',
        items: [
          'Il blocco statistiche deve iniziare con la riga del nome e il suo GS (CR), per esempio «Troll CR 5». Il testo sopra la riga del nome viene conservato come descrizione della creatura.',
          'Vengono letti i formati di Archives of Nethys, d20pfsrd, dei PDF Paizo e di Hero Lab, in maiuscolo o minuscolo (DEFENSE o Defense).',
          'Le righe spezzate da un PDF o da Hero Lab vengono ricongiunte.',
          'Le note del GM possono essere testo semplice, testo formattato o formattate come codice.',
          'Un blocco statistiche può arrivare anche da una dispensa: !creaturegen --from-handout seguito dal suo nome legge le note della dispensa, oppure le sue note del GM.',
        ],
      },
      commands: {
        title: 'Comandi',
        command: 'Comando',
        does: 'Cosa fa',
      },
      abilities: {
        title: 'Le capacità della creatura',
        intro:
          'Ogni capacità è un breve comando della Mod che indica il diario tramite il suo ID, quindi rinominare il diario non crea problemi. La Mod tira i dadi e disegna il riquadro.',
        items: [
          'Iniz tira l’iniziativa e aggiunge i token selezionati all’ordine dei turni.',
          'Temp, Rifl e Vol tirano i tiri salvezza, con gli eventuali bonus condizionali mostrati sotto.',
          'Attacchi elenca ogni opzione di attacco. Sceglierne una tira ogni attacco che contiene, con danni, minacce di critico, tiri di conferma e danni da critico.',
          'Abilità elenca le abilità e le prove di caratteristica e collega i talenti alle regole.',
          'Incantesimi elenca ogni blocco di incantesimi con collegamenti alle regole e CD, con prove di concentrazione e di livello dell’incantatore.',
          'Speciali elenca aure, attacchi speciali, difese e qualità, e il testo di ogni capacità speciale.',
          'Profilo mostra un riepilogo; Descrivi mostra la descrizione a tutti.',
        ],
      },
      settings: {
        title: 'Impostazioni',
        setting: 'Impostazione',
        default: 'Predefinito',
        does: 'Cosa fa',
        rows: {
          language: 'Lingua per riquadri, nomi delle capacità e dispense.',
          hpBar: 'La barra che mostra i punti ferita, o nessuna.',
          acBar: 'La barra che mostra la Classe Armatura, o nessuna.',
          hitPoints:
            'Usa i punti ferita del blocco statistiche o tirali per ogni token, compresi i token trascinati dal diario in seguito.',
          playersSeeHp: 'Permette ai giocatori di vedere la barra dei punti ferita.',
          showName: 'Mostra il nome della creatura sotto il suo token.',
          resize: 'Dimensiona il token in base allo spazio o alla taglia della creatura.',
          vision:
            'Dà la visione al token, con la scurovisione dai suoi sensi. La visione crepuscolare porta il suo moltiplicatore di luce al 200%, così vede due volte più lontano con qualsiasi luce.',
          defaultToken: 'Salva il token come token predefinito del diario.',
          shareJournals:
            'Se i token della stessa creatura condividono un solo diario. match: quando il nome e il blocco statistiche corrispondono. name: un diario per nome; si mantiene il primo diario, e un token con un altro blocco statistiche viene preparato a partire da quello. never: un diario per ogni token.',
          rollsTo: 'Se i tiri vengono sussurrati al GM o mostrati a tutti.',
          cardStyle: 'Riquadri di attacco completi o una riga per attacco.',
          critConfirm: 'Tira una conferma su una minaccia di critico.',
          links: 'Dove portano i collegamenti dei nomi di incantesimi, talenti e abilità.',
          profile:
            'Quali campi di una scheda del personaggio compilare in più: un modello integrato o la tua dispensa con un modello.',
          showReadyMessage:
            "Sussurra al GM un breve riquadro con i pulsanti Menu, Aiuto e Impostazioni ogni volta che parte la sandbox dell'API.",
        },
      },
      profiles: {
        title: 'Modelli di scheda',
        intro:
          'CreatureGen scrive sempre i suoi attributi CGen_, che le sue capacità usano con qualsiasi scheda. Un modello di scheda compila anche i campi propri di una scheda del personaggio. Scegline uno in Modello di scheda nelle impostazioni:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): compila direttamente la scheda PNG e segna il diario come PNG.',
          'Pathfinder Community (pf1-community): compila i campi di importazione del blocco statistiche NPC. Apri la sezione NPC del diario e premi “Parse” per calcolare i totali. CreatureGen seleziona “Manual Recalc after Parse”, perché il ricalcolo della scheda ricalcola i punti ferita a metà dadi e perde il totale del blocco statistiche. Premere più tardi il pulsante “Recalc” della scheda stessa ha lo stesso effetto.',
        ],
        custom:
          'Per modificare un modello, o per compilare un’altra scheda, creane uno tuo: premi Personalizza un modello di scheda nel menu, oppure digita !creaturegen template pf1-roll20 La mia scheda. Crea una dispensa chiamata «{prefix}» seguito dal suo nome. Ogni riga è un campo della creatura, un segno di uguale e l’attributo della scheda:',
        rules:
          'Aggiungi |max per scrivere il massimo di un attributo. Un valore tra virgolette viene scritto così com’è. «extends» nella prima riga parte da un modello integrato, e una riga successiva per lo stesso attributo sostituisce una precedente. «skip» esclude un attributo. skill:Stealth è il bonus di una singola abilità; un’abilità che la creatura non possiede resta invariata. Le righe che iniziano con # sono note.',
        check:
          'Per provare un modello prima di importare, premi Verifica il modello di scheda nel menu, oppure digita !creaturegen check. Non scrive nulla. Confronta il modello con gli attributi dei personaggi non creati da CreatureGen e segnala i nomi che nessuno di essi ha, i campi che la scheda calcola con una formula e un modello integrato più adatto. Seleziona prima dei token per vedere ogni valore che i loro blocchi statistiche scriverebbero e cosa cambierebbe un aggiornamento.',
        fields: 'Campi della creatura:',
      },
      languages: {
        title: 'Lingue',
        body: 'Scegli la lingua con {command} <code>.',
        switch: 'Fai clic su un codice per passare a quella lingua.',
        colCode: 'Codice',
        colName: 'Lingua',
        colNative: 'Nome nativo',
      },
      upgrading: {
        title: 'Aggiornare dalla 1.32',
        items: [
          'I diari creati dalla 1.32 mantengono i loro attributi CGen_, quindi le macro che li usano funzionano ancora.',
          'Seleziona un token della 1.32 e digita !creaturegen --update per sostituire le sue vecchie capacità con quelle nuove. Le capacità che hai aggiunto tu vengono mantenute.',
          'Le vecchie opzioni funzionano ancora: -name, -player e -help. -set-design e -set-attack ora rimandano alle impostazioni.',
          'cgen_tmp.js e cgen_confirm.js non servono più: la conferma dei critici è integrata.',
        ],
      },
      troubleshooting: {
        title: 'Risoluzione dei problemi',
        items: [
          'Nessun blocco statistiche trovato: le note del GM devono iniziare con la riga del nome della creatura e il GS. Controlla che l’incolla abbia mantenuto gli a capo.',
          'Manca una sezione nei riquadri: il blocco statistiche potrebbe usare un’intestazione che CreatureGen non conosce. Seleziona il token ed esegui !creaturegen check per vedere cosa è stato letto.',
          'I campi propri della scheda restano vuoti: scegli un modello di scheda nelle impostazioni, poi aggiorna il diario con !creaturegen --update. Esegui !creaturegen check per confrontare il modello con le schede della tua partita.',
          'I totali della scheda Pathfinder Community sono sbagliati: premi “Parse” nella sezione NPC con “Manual Recalc after Parse” selezionato.',
        ],
      },
      credits: {
        title: 'Riconoscimenti',
        original: 'Scritto da',
        maintainer: 'Versione 2 di',
        fixes: 'Correzioni successive di Dan Power (il prefisso CGen_, 2016) e Riley D. (2017).',
        ogl: 'I blocchi statistiche di Pathfinder sono Open Game Content secondo la Open Game Licence; Pathfinder è un marchio di Paizo Inc.',
      },
      footer: 'I pulsanti sono nella dispensa «{deck}».',
    },
  };

  var localeJa = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - 設定',
      help: 'CreatureGen - コマンド',
      import: 'CreatureGen - インポート',
    },
    ready: {
      body: 'CreatureGen {version} の準備ができました。',
      hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    menu: {
      intro:
        'Pathfinder のデータ・ブロックをトークンの GM メモに貼り付け、トークンを選択してからインポートしてください。',
      version: 'バージョン {version}',
      settingsTitle: '設定とヘルプ',
    },
    sections: {
      general: '全般',
      token: 'トークン',
      cards: 'ロールとカード',
    },
    settings: {
      language: '言語',
      hpBar: 'ヒット・ポイントのバー',
      acBar: 'アーマー・クラスのバー',
      hitPoints: 'ヒット・ポイント',
      playersSeeHp: 'プレイヤーにヒット・ポイントを表示',
      showName: 'トークン名を表示',
      resize: 'トークンをクリーチャーのサイズに合わせる',
      vision: 'トークンに視覚を与える',
      defaultToken: 'デフォルト・トークンに設定',
      shareJournals: '同じ名前のトークン',
      rollsTo: 'ロールの送り先',
      cardStyle: '攻撃カード',
      critConfirm: 'クリティカル確定ロールを行う',
      links: 'ルールへのリンク',
      profile: 'シートテンプレート',
      showReadyMessage: '起動時に準備完了を表示',
    },
    choices: {
      bar: {
        bar: 'バー {bar}',
        none: 'なし',
      },
      hitPoints: {
        average: '平均値（記載どおり）',
        roll: 'トークンごとにロール',
      },
      shareJournals: {
        match: 'データ・ブロックが一致すれば共有',
        name: '名前ごとに 1 つのジャーナル',
        never: 'トークンごとにジャーナル',
      },
      rollsTo: {
        gm: 'GM',
        public: '全員',
      },
      cardStyle: {
        full: '詳細',
        compact: '簡潔',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'オフ',
      },
      profile: {
        none: 'なし（CGen_ 属性のみ）',
        custom: '{name}（ハンドアウト）',
      },
    },
    buttons: {
      on: 'オン',
      off: 'オフ',
      menu: 'メニュー',
      back: '戻る',
      settings: '設定',
      help: 'コマンド',
      helpHandout: 'ヘルプ・ハンドアウト',
      importSelected: '選択したトークンをインポート',
      copyTemplate: 'シートテンプレートをカスタマイズ',
      check: 'シートテンプレートを確認',
      checkReport: '確認レポート全文',
      importNamed: '名前を付けてインポート',
      importHandout: 'ハンドアウトからインポート',
      update: '選択したジャーナルを更新',
      showPlayers: 'プレイヤーに見せる',
      hideReady: '起動時に隠す',
    },
    check: {
      title: 'シートテンプレートの確認',
      noTemplate:
        'シートテンプレートが選ばれていないため、CGen_ 属性だけが書き込まれます。これはどのシートでも動作します。',
      template: 'テンプレート：{name}（属性 {count} 個）。',
      missing:
        'テンプレートのハンドアウト「{name}」が見つからないため、インポートでは CGen_ 属性だけが書き込まれます。別のテンプレートを選ぶか、ハンドアウトを作り直してください。',
      sheets: 'CreatureGen が作成していないキャラクター {count} 体と比較しました。',
      found: 'それらのキャラクターは {names} シートを使っています。',
      wrongSheet:
        'このテンプレートは {name} シート用ですが、このゲームのキャラクターは {found} シートを使っています。{found} のテンプレート（{key}）か、それを元にしたテンプレートを選んでください。',
      couldUse:
        'CGen_ 属性に加えてそのシートも埋めるには、{name} テンプレート（{key}）を選んでください。',
      noSheets:
        '比較できる他のキャラクターがいません。お使いのシートでキャラクターを 1 体作り（NPC 用があれば NPC で）、一度開いてから再度確認してください。',
      share: 'テンプレートの属性のうち {share}% がそれらのキャラクターにあります。',
      unseen:
        '{count} 個の属性がそれらのどのキャラクターにもありません：{names}。シートによっては欄を最初に使ったときに属性を作るものもありますが、入力ミスや別のシートの名前でないか確認してください。',
      formulas: '次の属性にはシートの計算式が入っており、書き込んだ値で置き換えられます：{names}。',
      suggest:
        '{name} テンプレート（{key}）の方がこのゲームのシートによく合います：その属性の {share}% が存在します。',
      selectHint:
        'データ・ブロックのあるトークンを選択すると、それぞれが何を書き込むかを表示します。確認では何も書き込みません。',
      values: '値 {count} 個',
      noValues: 'データ・ブロックを読み取りました。CGen_ 属性だけが書き込まれます',
      empty: '空欄 {count} 個（データ・ブロックにない）',
      wouldMake: 'インポートするとジャーナルを作成します',
      wouldJoin: 'インポートするとジャーナル「{name}」にリンクします',
      wouldJoinDiffers:
        'インポートするとジャーナル「{name}」にリンクします（データ・ブロックが異なります）',
      moreTokens: 'ほかに {count} 個のトークン：レポート全文を見てください。',
      skipped: 'クリーチャーが持たない技能 {count} 個はそのまま',
      changes: '更新すると {count} 個が変わります',
      sections: {
        problems: '要確認（{count}）',
        template: 'テンプレート',
        sheets: 'このゲームのシート',
        tokens: '選択したトークン（試行）',
      },
      more: 'ほか {count} 個',
      problems: '確認すべき点：{count}。何も書き込んでいません。',
      clean: '問題は見つかりませんでした。何も書き込んでいません。',
      footer:
        '!creaturegen check により作成。これは試行で、キャラクターには何も変更を加えていません。このハンドアウトを更新するにはもう一度実行してください。',
      was: '以前は {value}',
      columns: {
        attribute: '属性',
        field: 'クリーチャーの項目',
        value: '値',
        status: '備考',
      },
      status: {
        ok: '新規',
        change: '変更',
        empty: '空欄',
        skipped: 'そのまま',
        unseen: 'このゲームのシートにない',
        formula: 'シートの計算式を置き換える',
      },
    },
    prompts: {
      name: 'クリーチャーの名前',
      handout: 'ハンドアウト名',
      template: '元にするシート',
      templateName: 'テンプレートの名前',
      templateDefault: 'マイシート',
    },
    abilities: {
      init: 'イニシ',
      fort: '頑健',
      ref: '反応',
      will: '意志',
      attacks: '攻撃',
      skills: '技能',
      spells: '呪文',
      specials: '特殊',
      statblock: 'データ',
      describe: '描写',
    },
    cards: {
      initTitle: '{name}：イニシアチブ',
      init: 'イニシアチブ',
      fortTitle: '{name}：頑健セーヴ',
      refTitle: '{name}：反応セーヴ',
      willTitle: '{name}：意志セーヴ',
      fort: '頑健',
      ref: '反応',
      will: '意志',
      attacksTitle: '{name}：攻撃',
      meleeTitle: '{name}：近接',
      rangedTitle: '{name}：遠隔',
      melee: '近接',
      ranged: '遠隔',
      maneuvers: '戦技',
      cmbTitle: '{name}：戦技',
      cmb: '戦技ボーナス',
      cmd: '戦技防御値',
      bab: '基本攻撃ボーナス',
      cr: '脅威度',
      xp: '経験点',
      perception: '知覚',
      attack: '攻撃',
      damage: 'ダメージ',
      confirm: 'クリティカル確定',
      critDamage: 'クリティカル・ダメージ（×{multi}）',
      threat: '（クリティカル可能域）',
      natural1: '（出目 1）',
      touch: '接触',
      flatFooted: '立ちすくみ',
      plus: 'さらに',
      for: '→',
      or: 'または',
      skillsTitle: '{name}：技能',
      skillTitle: '{name}：{skill}',
      noSkills: '技能の記載はありません。',
      racialModifiers: '種族修正',
      abilityChecks: '能力値判定',
      checkTitle: '{name}：{ability}判定',
      str: '筋力',
      dex: '敏捷力',
      con: '耐久力',
      int: '知力',
      wis: '判断力',
      cha: '魅力',
      feats: '特技',
      spellsTitle: '{name}：呪文',
      cl: '術者レベル {cl}',
      concentration: '精神集中',
      concentrationTitle: '{name}：精神集中',
      clCheck: '術者レベル判定',
      clCheckTitle: '{name}：術者レベル判定',
      specialsTitle: '{name}：特殊能力',
      aura: 'オーラ',
      specialAttacks: '特殊攻撃',
      defensiveAbilities: '防御的能力',
      dr: 'DR',
      immune: '完全耐性',
      resist: '抵抗',
      sr: 'SR',
      weaknesses: '弱点',
      regeneration: '再生',
      fastHealing: '高速治癒',
      sq: 'その他の特殊能力',
      specialAbilities: '特殊能力',
      senses: '感覚',
      defense: '防御データ',
      offense: '攻撃データ',
      statistics: '一般データ',
      ac: 'AC',
      hp: 'hp',
      saves: 'セーヴ',
      speed: '移動速度',
      space: '接敵面；間合い',
      abilities: '能力値',
      combat: '戦闘',
      languages: '言語',
    },
    messages: {
      readyHint:
        'Pathfinder のデータ・ブロックをトークンの GM メモに貼り付け、トークンを選択して {command} と入力してください。',
      legacyState:
        'CreatureGen 1.32 が残した設定を削除しました。カードのデザインは設定項目になりました。',
      addedToTurnOrder: 'ターン順に追加：{count}。',
      importSummary: '作成または更新：{made}。失敗：{failed}。',
      importSummaryLinked: '作成：{made}。既存のジャーナルにリンク：{linked}。失敗：{failed}。',
      linked: '（既存のジャーナルにリンク）',
      linkedDiffers:
        'このトークンのデータ・ブロックはジャーナルのものと異なるため、使われませんでした。ジャーナルを変更するには、その GM メモのデータ・ブロックを編集してから更新してください。',
      updated: '（更新）',
      unnamedToken: '名前のないトークン',
      legacyDesign:
        '1.32 のカード・デザインは廃止されました。設定で詳細または簡潔な攻撃カードを選んでください：{command}',
      debugGone: '1.32 のデバッグ・ログは廃止されました。問題は Mod コンソールに書き出されます。',
      handoutsRebuilt: 'ヘルプと コマンドデッキ のハンドアウトを作り直しました。',
      templateMade:
        '{sheet} テンプレートからハンドアウト「{name}」を作成し、設定で選択しました。使いたい行のコメントを外して変更してください：後の行が前の行を置き換えます。',
      templateNotes: [
        'このテンプレートは組み込みテンプレートを元にしています（下の extends 行）。',
        '値の書き込み先を変えるには、その行を # を外して extends 行の下にコピーし、属性を変更してください。',
        '属性を除外するには次を追加します：skip 属性',
        '引用符で囲んだ値はそのまま書き込まれます："1" = npc',
      ],
    },
    warnings: {
      noSize: 'サイズが見つからないため、{size} を使いました。',
      noName: 'クリーチャー名が見つかりません。',
      missing: 'データ・ブロックに見つかりません：{field}。',
      profileMissing:
        '「{name}」のシートテンプレートのハンドアウトが見つからないため、CGen_ 属性だけを書き込みました。',
      profileLines: 'シートテンプレート「{name}」の解釈できなかった行：{lines}',
      pressParse:
        'Pathfinder Community シート：新しいジャーナルをそれぞれ開き、NPC タブで「Parse」を押して、データ・ブロックの欄からシートを埋めてください。「Manual Recalc after Parse」はチェックしたままにしてください：シートの再計算ではヒット・ポイントがダイスの半分で計算し直され、データ・ブロックの合計が失われます。',
    },
    errors: {
      gmOnly: 'このコマンドは GM だけが使えます。',
      unknownCommand: '不明なコマンド：{command}',
      unknownCommandHint: 'コマンドの一覧は {command} と入力してください。',
      badSetting: 'その設定または値は無効です：{key} {value}',
      badSettingHint: '{command} で設定を開いてください。',
      selectTokens: '先にトークンを 1 つ以上選択してください。',
      noStatblock: 'GM メモにデータ・ブロックが見つかりませんでした。',
      noStatblockHandout: 'メモまたは GM メモにデータ・ブロックが見つかりませんでした。',
      noHandout: '「{name}」という名前のハンドアウトはありません。',
      noTemplate:
        '「{name}」という組み込みシートテンプレートはありません。次から選んでください：{sheets}',
      templateExists:
        'ハンドアウト「{name}」はすでにあります。テンプレートに別の名前を付けてください。',
      handoutName: '--from-handout の後にハンドアウト名を指定してください。',
      noPlayer: '「{name}」という名前のプレイヤーはいません。',
      notLinked: 'このトークンはジャーナルを表していません。',
      notCreatureGen: 'このジャーナルは CreatureGen が作成したものではありません。',
      noCharacter: 'そのジャーナルはもう存在しません。',
      notYours: 'あなたはそのクリーチャーを操作できません。',
      noCreatureData: 'このジャーナルには CreatureGen 2 のデータがありません。',
      noCreatureDataHint: 'そのトークンを選択して {command} と入力すると作り直します。',
      unknownAction: '不明なクリーチャーのアクション：{action}',
      noSuchAttack: 'その攻撃はこのクリーチャーにありません。',
      noFlavour: 'このクリーチャーには描写がありません。',
    },
    help: {
      import:
        '選択した各トークンの GM メモにあるデータ・ブロックをインポートします：ジャーナルを作成し、トークンを設定します。何も選択していなければメニューを表示します。',
      name: '新しいジャーナルにこの名前を付けます（トークン 1 つのみ）。',
      player:
        'このプレイヤー用にクリーチャーを作成します：そのプレイヤーのジャーナルに入り、プレイヤーが操作します。',
      fromHandout:
        'ハンドアウトにあるデータ・ブロックをインポートします。選択したトークンもあわせて設定されます。',
      update:
        '選択したトークンのジャーナルを、編集したデータ・ブロックから作り直します。各ジャーナルの名前、リンク、自分で追加した能力は残ります。',
      menu: 'メニューを表示します。',
      config: '設定を表示するか、1 つ変更します。',
      template:
        '組み込みシートテンプレート（pf1-roll20 または pf1-community）を編集できるハンドアウトにコピーし、設定で選択します。',
      check:
        '何も書き込まずにシートテンプレートを確認します：ゲーム内のキャラクターと比較し、選択したトークンについてはデータ・ブロックが書き込む値を示します。レポート全文は「CreatureGen - Check」ハンドアウトに入ります。',
      deck: 'ヘルプと コマンドデッキ のハンドアウトを作り直します。',
      help: 'この一覧を表示します。',
      act: 'クリーチャーの能力が実行するもの。入力する必要はありません。',
    },
    deck: {
      importTitle: 'インポート',
      importDesc: 'GM メモにデータ・ブロックのあるトークンを選択してください。',
      updateTitle: '更新',
      updateDesc: 'ジャーナルのデータ・ブロックを編集したトークンを選択してください。',
      templatesTitle: 'シートテンプレート',
      templatesDesc:
        '組み込みテンプレートをコピーして変更するか、何も書き込まずに選択中のテンプレートを確認します。',
      menuTitle: 'メニューと設定',
      menuDesc: 'メニュー、設定、コマンド一覧。',
      footer: 'すべての説明は「{help}」ハンドアウトにあります。',
    },
    handout: {
      subtitle: 'Pathfinder のデータ・ブロックを戦闘準備済みのトークンに • v{version}',
      intro:
        'CreatureGen は Pathfinder（第 1 版）のデータ・ブロックを読み取り、その属性と能力を持つジャーナルを作成し、トークンを設定します：名前、ヒット・ポイント、アーマー・クラス、サイズ、視覚。',
      quickStart: {
        title: 'クイック・スタート',
        steps: [
          'Archives of Nethys、PDF、Hero Lab などから、データ・ブロックを名前の行から下までコピーします。',
          'マップにトークンを置き、その設定を開いて、GM メモにデータ・ブロックを貼り付けます。',
          'トークンを選択して !creaturegen と入力します。',
          'トークンの能力を使います：イニシ、頑健、反応、意志、攻撃、技能、呪文、特殊。',
        ],
        shared:
          '複数のトークンを選択すると、まとめてインポートできます。同じクリーチャーのトークンは 1 つのジャーナルを共有し、ヒット・ポイントはトークンごとに持ちます。共有ジャーナルを更新すると、そのすべてのトークンに反映されます。ジャーナルの共有方法は設定の「同じ名前のトークン」で変えられます。',
      },
      statblocks: {
        title: 'データ・ブロック',
        items: [
          'データ・ブロックは名前の行とその脅威度（CR）から始まっている必要があります（例：「Troll CR 5」）。名前の行より上のテキストはクリーチャーの説明として残ります。',
          'Archives of Nethys、d20pfsrd、Paizo の PDF、Hero Lab のレイアウトを、大文字・小文字を問わず（DEFENSE または Defense）読み取ります。',
          'PDF や Hero Lab で折り返された行は 1 行につなぎ直します。',
          'GM メモはプレーン・テキスト、リッチ・テキスト、コード書式のいずれでもかまいません。',
          'データ・ブロックはハンドアウトから読み込むこともできます：!creaturegen --from-handout に続けてハンドアウトの名前を入力すると、そのハンドアウトのメモを、なければ GM メモを読み取ります。',
        ],
      },
      commands: {
        title: 'コマンド',
        command: 'コマンド',
        does: '機能',
      },
      abilities: {
        title: 'クリーチャーの能力',
        intro:
          '各能力はジャーナルを ID で指定する短い Mod コマンドなので、ジャーナルの名前を変えても問題ありません。Mod がダイスを振り、カードを表示します。',
        items: [
          'イニシはイニシアチブをロールし、選択したトークンをターン順に追加します。',
          '頑健、反応、意志はセーヴをロールし、条件付きボーナスがあれば下に表示します。',
          '攻撃は各攻撃オプションを一覧表示します。1 つ選ぶとそれに含まれるすべての攻撃を、ダメージ、クリティカル可能域、確定ロール、クリティカル・ダメージとともにロールします。',
          '技能は技能と能力値判定を一覧表示し、特技をルールにリンクします。',
          '呪文は各呪文ブロックをルールへのリンクと DC 付きで一覧表示し、精神集中と術者レベル判定も行えます。',
          '特殊はオーラ、特殊攻撃、防御、その他の特殊能力と、各特殊能力の説明文を一覧表示します。',
          'データは概要を表示し、描写は説明を全員に表示します。',
        ],
      },
      settings: {
        title: '設定',
        setting: '設定',
        default: 'デフォルト',
        does: '機能',
        rows: {
          language: 'カード、能力名、ハンドアウトの言語。',
          hpBar: 'ヒット・ポイントを表示するバー、またはなし。',
          acBar: 'アーマー・クラスを表示するバー、またはなし。',
          hitPoints:
            'データ・ブロックのヒット・ポイントを使うか、トークンごとにロールします。後でジャーナルからドラッグしたトークンも含みます。',
          playersSeeHp: 'プレイヤーにヒット・ポイントのバーを見せます。',
          showName: 'クリーチャーの名前をトークンの下に表示します。',
          resize: 'クリーチャーの接敵面またはサイズからトークンの大きさを決めます。',
          vision:
            'トークンに視覚を与え、感覚に暗視があれば暗視も与えます。夜目があれば光の倍率を200%にし、どんな光でも2倍遠くまで見えるようにします。',
          defaultToken: 'トークンをジャーナルのデフォルト・トークンとして保存します。',
          shareJournals:
            '同じクリーチャーのトークンが 1 つのジャーナルを共有するかどうか。match：名前とデータ・ブロックが一致するとき。name：名前ごとに 1 つのジャーナル。最初のジャーナルが残り、別のデータ・ブロックを持つトークンはそれを元に設定されます。never：トークンごとにジャーナル。',
          rollsTo: 'ロールを GM に秘密で送るか、全員に表示するか。',
          cardStyle: '詳細な攻撃カードか、攻撃ごとに 1 行か。',
          critConfirm: 'クリティカル可能域で確定ロールを行います。',
          links: '呪文、特技、技能の名前のリンク先。',
          profile:
            'あわせて埋めるキャラクター・シート固有の欄：組み込みテンプレート、または自作のテンプレート・ハンドアウト。',
          showReadyMessage:
            'API サンドボックスが起動するたびに、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にささやきます。',
        },
      },
      profiles: {
        title: 'シートテンプレート',
        intro:
          'CreatureGen は常に CGen_ 属性を書き込み、その能力はどのシートでもこれを使います。シートテンプレートはキャラクター・シート固有の欄も埋めます。設定の「シートテンプレート」で選んでください：',
        builtIn: [
          'Pathfinder by Roll20（pf1-roll20）：NPC シートを直接埋め、ジャーナルを NPC として設定します。',
          'Pathfinder Community（pf1-community）：NPC のデータ・ブロック取り込み欄を埋めます。ジャーナルの NPC タブを開いて「Parse」を押すと合計が計算されます。CreatureGen は「Manual Recalc after Parse」にチェックを入れます。シートの再計算ではヒット・ポイントがダイスの半分で計算し直され、データ・ブロックの合計が失われるためです。後でシート自体の「Recalc」ボタンを押しても同じことが起こります。',
        ],
        custom:
          'テンプレートを変更したり別のシートを埋めたりするには、自分のテンプレートを作ります：メニューで「シートテンプレートをカスタマイズ」を押すか、!creaturegen template pf1-roll20 マイシート と入力します。「{prefix}」に続けてその名前を付けたハンドアウトが作られます。各行はクリーチャーの項目、等号、シートの属性です：',
        rules:
          '|max を付けると属性の最大値に書き込みます。引用符で囲んだ値はそのまま書き込まれます。1 行目の「extends」は組み込みテンプレートを元にし、同じ属性の後の行は前の行を置き換えます。「skip」は属性を除外します。skill:Stealth は 1 つの技能のボーナスです。クリーチャーが持っていない技能はそのままにします。# で始まる行はメモです。',
        check:
          'インポートの前にテンプレートを試すには、メニューで「シートテンプレートを確認」を押すか、!creaturegen check と入力します。何も書き込みません。テンプレートを CreatureGen が作成していないキャラクターの属性と比較し、どのキャラクターにもない名前、シートが計算式で求める欄、より合う組み込みテンプレートを指摘します。先にトークンを選択しておくと、そのデータ・ブロックが書き込むすべての値と、更新で何が変わるかを表示します。',
        fields: 'クリーチャーの項目：',
      },
      languages: {
        title: '言語',
        body: '{command} <code> で言語を選びます。',
        switch: 'コードをクリックするとその言語に切り替わります。',
        colCode: 'コード',
        colName: '言語',
        colNative: '現地語名',
      },
      upgrading: {
        title: '1.32 からのアップグレード',
        items: [
          '1.32 で作成したジャーナルは CGen_ 属性を保持するので、それを使うマクロは引き続き動作します。',
          '1.32 のトークンを選択して !creaturegen --update と入力すると、古い能力が新しいものに置き換わります。自分で追加した能力は残ります。',
          '古いオプションも引き続き使えます：-name、-player、-help。-set-design と -set-attack は設定を案内するようになりました。',
          'cgen_tmp.js と cgen_confirm.js は不要になりました：クリティカル確定ロールは組み込まれています。',
        ],
      },
      troubleshooting: {
        title: 'トラブルシューティング',
        items: [
          'データ・ブロックが見つからない：GM メモはクリーチャーの名前の行と脅威度（CR）から始まっている必要があります。貼り付けで改行が保たれているか確認してください。',
          'カードにセクションが表示されない：CreatureGen が知らない見出しをデータ・ブロックが使っている可能性があります。トークンを選択して !creaturegen check を実行すると、何が読み取られたかを確認できます。',
          'シート固有の欄が空のまま：設定でシートテンプレートを選び、!creaturegen --update でジャーナルを更新してください。!creaturegen check を実行すると、テンプレートをゲームのシートと比較できます。',
          'Pathfinder Community シートの合計が正しくない：「Manual Recalc after Parse」にチェックを入れた状態で、NPC タブの「Parse」を押してください。',
        ],
      },
      credits: {
        title: 'クレジット',
        original: '作者',
        maintainer: 'バージョン 2 の作者',
        fixes: 'その後の修正：Dan Power（CGen_ 接頭辞、2016 年）、Riley D.（2017 年）。',
        ogl: 'Pathfinder のデータ・ブロックは Open Game Licence（オープン・ゲーム・ライセンス）に基づくオープン・ゲーム・コンテントです。Pathfinder は Paizo Inc. の商標です。',
      },
      footer: 'ボタンは「{deck}」ハンドアウトにあります。',
    },
  };

  var localeKo = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - 설정',
      help: 'CreatureGen - 명령어',
      import: 'CreatureGen - 가져오기',
    },
    ready: {
      body: 'CreatureGen {version} 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    menu: {
      intro: 'Pathfinder 능력치 블록을 토큰의 GM 메모에 붙여넣고, 토큰을 선택한 뒤 가져오세요.',
      version: '버전 {version}',
      settingsTitle: '설정 및 도움말',
    },
    sections: {
      general: '일반',
      token: '토큰',
      cards: '굴림과 카드',
    },
    settings: {
      language: '언어',
      hpBar: '히트 포인트 막대',
      acBar: '방어도 막대',
      hitPoints: '히트 포인트',
      playersSeeHp: '플레이어에게 히트 포인트 표시',
      showName: '토큰 이름 표시',
      resize: '토큰 크기를 크리처에 맞춤',
      vision: '토큰에 시야 부여',
      defaultToken: '기본 토큰으로 설정',
      shareJournals: '같은 이름의 토큰',
      rollsTo: '굴림 대상',
      cardStyle: '공격 카드',
      critConfirm: '치명타 확정 굴림',
      links: '규칙 링크',
      profile: '시트 템플릿',
      showReadyMessage: '시작 시 준비 메시지',
    },
    choices: {
      bar: {
        bar: '막대 {bar}',
        none: '없음',
      },
      hitPoints: {
        average: '평균 (적힌 대로)',
        roll: '토큰마다 굴림',
      },
      shareJournals: {
        match: '능력치 블록이 같으면 공유',
        name: '이름마다 저널 하나',
        never: '토큰마다 저널 하나',
      },
      rollsTo: {
        gm: 'GM',
        public: '모두',
      },
      cardStyle: {
        full: '전체',
        compact: '간단',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: '끔',
      },
      profile: {
        none: '없음 (CGen_ 속성만)',
        custom: '{name} (핸드아웃)',
      },
    },
    buttons: {
      on: '켬',
      off: '끔',
      menu: '메뉴',
      back: '뒤로',
      settings: '설정',
      help: '명령어',
      helpHandout: '도움말 핸드아웃',
      importSelected: '선택한 토큰 가져오기',
      copyTemplate: '시트 템플릿 사용자 지정',
      check: '시트 템플릿 확인',
      checkReport: '전체 확인 보고서',
      importNamed: '이름을 붙여 가져오기',
      importHandout: '핸드아웃에서 가져오기',
      update: '선택한 저널 업데이트',
      showPlayers: '플레이어에게 보이기',
      hideReady: '시작 시 숨기기',
    },
    check: {
      title: '시트 템플릿 확인',
      noTemplate:
        '선택한 시트 템플릿이 없으므로 CGen_ 속성만 기록됩니다. 이 속성은 어떤 시트에서도 작동합니다.',
      template: '템플릿: {name} (속성 {count}개).',
      missing:
        '템플릿 핸드아웃 “{name}”이(가) 없으므로 가져오기는 CGen_ 속성만 기록합니다. 다른 템플릿을 선택하거나 핸드아웃을 다시 만드세요.',
      sheets: 'CreatureGen이 만들지 않은 캐릭터 {count}명과 비교했습니다.',
      found: '그 캐릭터들은 {names} 시트를 사용합니다.',
      wrongSheet:
        '이 템플릿은 {name} 시트용이지만, 이 게임의 캐릭터들은 {found} 시트를 사용합니다. {found} 템플릿({key})이나 그것을 바탕으로 한 템플릿을 선택하세요.',
      couldUse: 'CGen_ 속성과 함께 그 시트도 채우려면 {name} 템플릿({key})을 선택하세요.',
      noSheets:
        '비교할 다른 캐릭터가 없습니다. 사용하는 시트로 캐릭터를 하나 만들고(NPC 시트가 있다면 NPC로), 한 번 연 다음 다시 확인하세요.',
      share: '템플릿 속성의 {share}%가 그 캐릭터들에 있습니다.',
      unseen:
        '속성 {count}개가 그 캐릭터들 어디에도 없습니다: {names}. 일부 시트는 해당 칸을 처음 사용할 때만 속성을 만들지만, 오타나 다른 시트의 이름이 아닌지 확인하세요.',
      formulas: '다음 속성에는 시트 계산식이 들어 있으며, 기록된 값이 이를 대체합니다: {names}.',
      suggest:
        '{name} 템플릿({key})이 이 게임의 시트와 더 잘 맞습니다: 그 속성의 {share}%가 있습니다.',
      selectHint:
        '능력치 블록이 있는 토큰을 선택하면 각각 무엇을 기록할지 보여 줍니다. 확인은 아무것도 기록하지 않습니다.',
      values: '값 {count}개',
      noValues: '능력치 블록을 읽음. CGen_ 속성만 기록됨',
      empty: '빈 값 {count}개 (능력치 블록에 없음)',
      wouldMake: '가져오면 저널을 만듦',
      wouldJoin: '가져오면 저널 {name}에 연결함',
      wouldJoinDiffers: '가져오면 저널 {name}에 연결함 (능력치 블록이 다름)',
      moreTokens: '그 밖에 토큰 {count}개: 전체 보고서를 보세요.',
      skipped: '크리처에게 없는 기술 {count}개는 그대로 둠',
      changes: '업데이트하면 {count}개가 바뀜',
      sections: {
        problems: '확인할 것 ({count})',
        template: '템플릿',
        sheets: '이 게임의 시트',
        tokens: '선택한 토큰 (시험 실행)',
      },
      more: '외 {count}개',
      problems: '확인할 것: {count}. 아무것도 기록하지 않았습니다.',
      clean: '문제가 없습니다. 아무것도 기록하지 않았습니다.',
      footer:
        '!creaturegen check로 만들었습니다. 시험 실행이므로 캐릭터는 아무것도 바뀌지 않았습니다. 이 핸드아웃을 새로 고치려면 다시 실행하세요.',
      was: '이전 값 {value}',
      columns: {
        attribute: '속성',
        field: '크리처 항목',
        value: '값',
        status: '비고',
      },
      status: {
        ok: '새 값',
        change: '바뀜',
        empty: '비어 있음',
        skipped: '그대로 둠',
        unseen: '이 게임의 시트에 없음',
        formula: '시트 계산식을 대체함',
      },
    },
    prompts: {
      name: '크리처 이름',
      handout: '핸드아웃 이름',
      template: '시작할 시트',
      templateName: '템플릿 이름',
      templateDefault: '내 시트',
    },
    abilities: {
      init: '우선권',
      fort: '인내',
      ref: '반사',
      will: '의지',
      attacks: '공격',
      skills: '기술',
      spells: '주문',
      specials: '특수',
      statblock: '능력치 블록',
      describe: '묘사',
    },
    cards: {
      initTitle: '{name}: 우선권',
      init: '우선권',
      fortTitle: '{name}: 인내 내성',
      refTitle: '{name}: 반사 내성',
      willTitle: '{name}: 의지 내성',
      fort: '인내',
      ref: '반사',
      will: '의지',
      attacksTitle: '{name}: 공격',
      meleeTitle: '{name}: 근접',
      rangedTitle: '{name}: 원거리',
      melee: '근접',
      ranged: '원거리',
      maneuvers: '전투 기동',
      cmbTitle: '{name}: 전투 기동',
      cmb: '전투기동 보너스',
      cmd: '전투기동 방어도',
      bab: '기본 공격 보너스',
      cr: '도전 지수',
      xp: '경험치',
      perception: '지각',
      attack: '공격',
      damage: '피해',
      confirm: '치명타 확정',
      critDamage: '치명타 피해 (×{multi})',
      threat: '(치명타 위협)',
      natural1: '(1이 나옴)',
      touch: '접촉',
      flatFooted: '무방비',
      plus: '추가',
      for: '→',
      or: '또는',
      skillsTitle: '{name}: 기술',
      skillTitle: '{name}: {skill}',
      noSkills: '기술 목록이 없습니다.',
      racialModifiers: '종족 보정치',
      abilityChecks: '능력치 판정',
      checkTitle: '{name}: {ability} 판정',
      str: '근력',
      dex: '민첩',
      con: '건강',
      int: '지능',
      wis: '지혜',
      cha: '매력',
      feats: '재주',
      spellsTitle: '{name}: 주문',
      cl: '시전자 레벨 {cl}',
      concentration: '집중',
      concentrationTitle: '{name}: 집중',
      clCheck: '시전자 레벨 판정',
      clCheckTitle: '{name}: 시전자 레벨 판정',
      specialsTitle: '{name}: 특수 능력',
      aura: '오라',
      specialAttacks: '특수 공격',
      defensiveAbilities: '방어 능력',
      dr: '피해 감소',
      immune: '면역',
      resist: '저항',
      sr: '주문 저항',
      weaknesses: '약점',
      regeneration: '재생',
      fastHealing: '빠른 치유',
      sq: '특수 성질',
      specialAbilities: '특수 능력',
      senses: '감각',
      defense: '방어',
      offense: '공격',
      statistics: '통계',
      ac: '방어도',
      hp: 'HP',
      saves: '내성',
      speed: '이동 속도',
      space: '공간; 간격',
      abilities: '능력치',
      combat: '전투',
      languages: '언어',
    },
    messages: {
      readyHint:
        'Pathfinder 능력치 블록을 토큰의 GM 메모에 붙여넣고, 토큰을 선택한 뒤 {command}을(를) 입력하세요.',
      legacyState:
        'CreatureGen 1.32가 남긴 설정을 제거했습니다. 카드 디자인은 이제 설정 항목입니다.',
      addedToTurnOrder: '턴 순서에 추가: {count}.',
      importSummary: '만들거나 업데이트함: {made}. 실패: {failed}.',
      importSummaryLinked: '만듦: {made}. 기존 저널에 연결함: {linked}. 실패: {failed}.',
      linked: '(기존 저널에 연결됨)',
      linkedDiffers:
        '이 토큰의 능력치 블록이 저널의 것과 달라서 사용하지 않았습니다. 저널을 바꾸려면 저널의 GM 메모에 있는 능력치 블록을 편집한 뒤 업데이트하세요.',
      updated: '(업데이트됨)',
      unnamedToken: '이름 없는 토큰',
      legacyDesign:
        '1.32의 카드 디자인은 없어졌습니다. 설정에서 전체 또는 간단 공격 카드를 선택하세요: {command}',
      debugGone: '1.32의 디버그 로그는 없어졌습니다. 문제는 Mod 콘솔에 기록됩니다.',
      handoutsRebuilt: '도움말과 명령 덱 핸드아웃을 다시 만들었습니다.',
      templateMade:
        '{sheet} 템플릿으로 핸드아웃 “{name}”을(를) 만들고 설정에서 선택했습니다. 원하는 줄의 주석을 풀고 바꾸세요: 뒤의 줄이 앞의 줄을 대체합니다.',
      templateNotes: [
        '이 템플릿은 내장 템플릿에서 시작합니다(아래 extends 줄).',
        '값이 기록될 곳을 바꾸려면, 그 줄을 # 없이 extends 줄 아래에 복사하고 속성을 바꾸세요.',
        '속성을 빼려면 다음을 추가하세요: skip 속성',
        '따옴표 안의 값은 그대로 기록됩니다: "1" = npc',
      ],
    },
    warnings: {
      noSize: '크기를 찾지 못해 {size}을(를) 사용했습니다.',
      noName: '크리처 이름을 찾지 못했습니다.',
      missing: '능력치 블록에서 찾지 못함: {field}.',
      profileMissing: '“{name}”의 시트 템플릿 핸드아웃을 찾지 못해 CGen_ 속성만 기록했습니다.',
      profileLines: '시트 템플릿 “{name}”에서 이해하지 못한 줄: {lines}',
      pressParse:
        'Pathfinder Community 시트: 새 저널을 각각 열고 NPC 탭에서 “Parse”를 눌러 능력치 블록 칸으로 시트를 채우세요. “Manual Recalc after Parse”는 체크한 채로 두세요: 시트의 재계산은 히트 포인트를 주사위 절반으로 다시 계산하여 능력치 블록의 합계를 잃습니다.',
    },
    errors: {
      gmOnly: 'GM만 이 명령어를 사용할 수 있습니다.',
      unknownCommand: '알 수 없는 명령어: {command}',
      unknownCommandHint: '명령어 목록을 보려면 {command}을(를) 입력하세요.',
      badSetting: '올바르지 않은 설정 또는 값입니다: {key} {value}',
      badSettingHint: '{command}(으)로 설정을 여세요.',
      selectTokens: '먼저 토큰을 하나 이상 선택하세요.',
      noStatblock: 'GM 메모에서 능력치 블록을 찾지 못했습니다.',
      noStatblockHandout: '메모나 GM 메모에서 능력치 블록을 찾지 못했습니다.',
      noHandout: '“{name}”(이)라는 핸드아웃이 없습니다.',
      noTemplate: '“{name}”(이)라는 내장 시트 템플릿이 없습니다. 다음 중에서 선택하세요: {sheets}',
      templateExists: '핸드아웃 “{name}”이(가) 이미 있습니다. 템플릿에 다른 이름을 붙이세요.',
      handoutName: '--from-handout 뒤에 핸드아웃 이름을 적으세요.',
      noPlayer: '“{name}”(이)라는 플레이어가 없습니다.',
      notLinked: '이 토큰은 저널을 나타내지 않습니다.',
      notCreatureGen: '이 저널은 CreatureGen이 만든 것이 아닙니다.',
      noCharacter: '그 저널은 더 이상 없습니다.',
      notYours: '그 크리처를 조종할 수 없습니다.',
      noCreatureData: '이 저널에는 CreatureGen 2 데이터가 없습니다.',
      noCreatureDataHint: '토큰을 선택하고 {command}을(를) 입력하면 다시 만듭니다.',
      unknownAction: '알 수 없는 크리처 행동: {action}',
      noSuchAttack: '그 공격은 이 크리처에 없습니다.',
      noFlavour: '이 크리처에는 묘사가 없습니다.',
    },
    help: {
      import:
        '선택한 각 토큰의 GM 메모에 있는 능력치 블록을 가져옵니다: 저널을 만들고 토큰을 설정합니다. 아무것도 선택하지 않으면 메뉴를 보여 줍니다.',
      name: '새 저널에 이 이름을 붙입니다(토큰 하나만).',
      player:
        '이 플레이어를 위해 크리처를 만듭니다: 플레이어의 저널에 들어가고 플레이어가 조종합니다.',
      fromHandout: '핸드아웃의 능력치 블록을 가져옵니다. 선택한 토큰도 함께 설정됩니다.',
      update:
        '선택한 토큰의 저널을 편집한 능력치 블록으로 다시 만들며, 각 저널의 이름, 링크, 직접 추가한 능력은 유지합니다.',
      menu: '메뉴를 보여 줍니다.',
      config: '설정을 보여 주거나 하나를 바꿉니다.',
      template:
        '내장 시트 템플릿(pf1-roll20 또는 pf1-community)을 편집할 수 있는 핸드아웃으로 복사하고 설정에서 선택합니다.',
      check:
        '아무것도 기록하지 않고 시트 템플릿을 확인합니다: 게임의 캐릭터들과 비교하고, 선택한 토큰은 능력치 블록이 기록할 값을 보여 줍니다. 전체 보고서는 “CreatureGen - Check” 핸드아웃에 들어갑니다.',
      deck: '도움말과 명령 덱 핸드아웃을 다시 만듭니다.',
      help: '이 목록을 보여 줍니다.',
      act: '크리처의 능력이 실행하는 명령어입니다. 직접 입력할 필요는 없습니다.',
    },
    deck: {
      importTitle: '가져오기',
      importDesc: 'GM 메모에 능력치 블록이 있는 토큰을 선택하세요.',
      updateTitle: '업데이트',
      updateDesc: '저널의 능력치 블록을 편집한 토큰을 선택하세요.',
      templatesTitle: '시트 템플릿',
      templatesDesc:
        '내장 템플릿을 복사해 변경하거나, 아무것도 기록하지 않고 선택한 템플릿을 확인합니다.',
      menuTitle: '메뉴와 설정',
      menuDesc: '메뉴, 설정, 명령어 목록.',
      footer: '모든 설명은 “{help}” 핸드아웃에 있습니다.',
    },
    handout: {
      subtitle: 'Pathfinder 능력치 블록을 전투 준비된 토큰으로 • v{version}',
      intro:
        'CreatureGen은 Pathfinder(1판) 능력치 블록을 읽어 그 속성과 능력을 담은 저널을 만들고, 토큰을 설정합니다: 이름, 히트 포인트, 방어도, 크기, 시야.',
      quickStart: {
        title: '빠른 시작',
        steps: [
          'Archives of Nethys, PDF, Hero Lab 등에서 능력치 블록을 이름 줄부터 아래로 복사합니다.',
          '맵에 토큰을 놓고 설정을 연 다음 GM 메모에 능력치 블록을 붙여넣습니다.',
          '토큰을 선택하고 !creaturegen을 입력합니다.',
          '토큰의 능력을 사용합니다: 우선권, 인내, 반사, 의지, 공격, 기술, 주문, 특수.',
        ],
        shared:
          '토큰을 여러 개 선택하면 한 번에 모두 가져옵니다. 같은 크리처의 토큰은 저널 하나를 공유하고, 히트 포인트는 토큰마다 따로 가집니다. 공유된 저널을 업데이트하면 그 모든 토큰에 적용됩니다. 저널을 공유하는 방식은 설정의 “같은 이름의 토큰”에서 바꿉니다.',
      },
      statblocks: {
        title: '능력치 블록',
        items: [
          '능력치 블록은 이름 줄과 그 도전 지수(CR)로 시작해야 합니다. 예: “Troll CR 5”. 이름 줄 위의 텍스트는 크리처의 설명으로 보존됩니다.',
          'Archives of Nethys, d20pfsrd, Paizo PDF, Hero Lab 레이아웃을 대소문자에 관계없이(DEFENSE 또는 Defense) 읽습니다.',
          'PDF나 Hero Lab이 줄 바꿈한 줄은 다시 하나로 합칩니다.',
          'GM 메모는 일반 텍스트, 서식 있는 텍스트, 코드 서식 중 어느 것이든 됩니다.',
          '능력치 블록은 핸드아웃에서 가져올 수도 있습니다: !creaturegen --from-handout 뒤에 핸드아웃 이름을 붙이면 그 핸드아웃의 메모를, 없으면 GM 메모를 읽습니다.',
        ],
      },
      commands: {
        title: '명령어',
        command: '명령어',
        does: '기능',
      },
      abilities: {
        title: '크리처의 능력',
        intro:
          '각 능력은 저널을 ID로 가리키는 짧은 Mod 명령어이므로 저널 이름을 바꿔도 안전합니다. Mod가 주사위를 굴리고 카드를 그립니다.',
        items: [
          '우선권은 우선권을 굴리고 선택한 토큰을 턴 순서에 추가합니다.',
          '인내, 반사, 의지는 내성을 굴리며, 조건부 보너스가 있으면 아래에 보여 줍니다.',
          '공격은 각 공격 선택지를 나열합니다. 하나를 고르면 그 안의 모든 공격을 피해, 치명타 위협, 확정 굴림, 치명타 피해와 함께 굴립니다.',
          '기술은 기술과 능력치 판정을 나열하고 재주를 규칙에 링크합니다.',
          '주문은 각 주문 블록을 규칙 링크와 DC와 함께 나열하고, 집중과 시전자 레벨 판정도 제공합니다.',
          '특수는 오라, 특수 공격, 방어, 특수 성질과 각 특수 능력의 설명을 나열합니다.',
          '능력치 블록은 요약을 보여 주고, 묘사는 설명을 모두에게 보여 줍니다.',
        ],
      },
      settings: {
        title: '설정',
        setting: '설정',
        default: '기본값',
        does: '기능',
        rows: {
          language: '카드, 능력 이름, 핸드아웃의 언어.',
          hpBar: '히트 포인트를 보여 주는 막대, 또는 없음.',
          acBar: '방어도를 보여 주는 막대, 또는 없음.',
          hitPoints:
            '능력치 블록의 히트 포인트를 쓰거나, 나중에 저널에서 끌어 온 토큰을 포함해 토큰마다 굴립니다.',
          playersSeeHp: '플레이어가 히트 포인트 막대를 볼 수 있게 합니다.',
          showName: '크리처의 이름을 토큰 아래에 보여 줍니다.',
          resize: '크리처의 공간이나 크기에 따라 토큰 크기를 정합니다.',
          vision:
            '토큰에 시야를 주고, 감각에 따라 암시야도 줍니다. 저광 시야가 있으면 빛 배율을 200%로 설정해 어떤 빛에서도 두 배 멀리 봅니다.',
          defaultToken: '토큰을 저널의 기본 토큰으로 저장합니다.',
          shareJournals:
            '같은 크리처의 토큰이 저널 하나를 공유할지 여부. match: 이름과 능력치 블록이 같을 때. name: 이름마다 저널 하나. 첫 저널을 유지하고, 다른 능력치 블록을 가진 토큰은 그 저널로 설정합니다. never: 토큰마다 저널 하나.',
          rollsTo: '굴림을 GM에게 귓속말로 보낼지, 모두에게 보일지.',
          cardStyle: '전체 공격 카드, 또는 공격당 한 줄.',
          critConfirm: '치명타 위협 시 확정 굴림을 합니다.',
          links: '주문, 재주, 기술 이름이 연결되는 곳.',
          profile: '함께 채울 캐릭터 시트 고유의 칸: 내장 템플릿 또는 직접 만든 템플릿 핸드아웃.',
          showReadyMessage:
            'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
        },
      },
      profiles: {
        title: '시트 템플릿',
        intro:
          'CreatureGen은 항상 CGen_ 속성을 기록하며, 그 능력은 어떤 시트에서든 이 속성을 사용합니다. 시트 템플릿은 캐릭터 시트 고유의 칸도 채웁니다. 설정의 “시트 템플릿”에서 선택하세요:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): NPC 시트를 직접 채우고 저널을 NPC로 표시합니다.',
          'Pathfinder Community (pf1-community): NPC 능력치 블록 가져오기 칸을 채웁니다. 저널의 NPC 탭을 열고 “Parse”를 눌러 합계를 계산하세요. CreatureGen은 “Manual Recalc after Parse”를 체크합니다. 시트의 재계산은 히트 포인트를 주사위 절반으로 다시 계산하여 능력치 블록의 합계를 잃기 때문입니다. 나중에 시트 자체의 “Recalc” 버튼을 눌러도 같은 일이 일어납니다.',
        ],
        custom:
          '템플릿을 바꾸거나 다른 시트를 채우려면 직접 만드세요: 메뉴에서 “시트 템플릿 사용자 지정”을 누르거나 !creaturegen template pf1-roll20 내 시트 를 입력합니다. “{prefix}” 뒤에 그 이름이 붙은 핸드아웃이 만들어집니다. 각 줄은 크리처 항목, 등호, 시트의 속성으로 이루어집니다:',
        rules:
          '|max를 붙이면 속성의 최댓값에 기록합니다. 따옴표 안의 값은 그대로 기록됩니다. 첫 줄의 “extends”는 내장 템플릿에서 시작하며, 같은 속성에 대한 뒤의 줄이 앞의 줄을 대체합니다. “skip”은 속성을 뺍니다. skill:Stealth는 기술 하나의 보너스이며, 크리처에게 없는 기술은 그대로 둡니다. #으로 시작하는 줄은 메모입니다.',
        check:
          '가져오기 전에 템플릿을 시험하려면 메뉴에서 “시트 템플릿 확인”을 누르거나 !creaturegen check를 입력합니다. 아무것도 기록하지 않습니다. 템플릿을 CreatureGen이 만들지 않은 캐릭터의 속성과 비교하여, 어느 캐릭터에도 없는 이름, 시트가 계산식으로 구하는 칸, 더 잘 맞는 내장 템플릿을 알려 줍니다. 먼저 토큰을 선택하면 능력치 블록이 기록할 모든 값과 업데이트로 바뀔 내용을 볼 수 있습니다.',
        fields: '크리처 항목:',
      },
      languages: {
        title: '언어',
        body: '{command} <code>로 언어를 고르세요.',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
        colCode: '코드',
        colName: '언어',
        colNative: '고유 이름',
      },
      upgrading: {
        title: '1.32에서 업그레이드',
        items: [
          '1.32로 만든 저널은 CGen_ 속성을 유지하므로, 이를 쓰는 매크로는 계속 작동합니다.',
          '1.32 토큰을 선택하고 !creaturegen --update를 입력하면 예전 능력이 새 능력으로 바뀝니다. 직접 추가한 능력은 유지됩니다.',
          '예전 옵션도 계속 작동합니다: -name, -player, -help. -set-design과 -set-attack은 이제 설정으로 안내합니다.',
          'cgen_tmp.js와 cgen_confirm.js는 더 이상 필요 없습니다: 치명타 확정이 내장되어 있습니다.',
        ],
      },
      troubleshooting: {
        title: '문제 해결',
        items: [
          '능력치 블록을 찾지 못함: GM 메모는 크리처의 이름 줄과 도전 지수(CR)로 시작해야 합니다. 붙여넣을 때 줄 바꿈이 유지되었는지 확인하세요.',
          '카드에 섹션이 빠짐: 능력치 블록이 CreatureGen이 모르는 제목을 쓰고 있을 수 있습니다. 토큰을 선택하고 !creaturegen check를 실행하면 무엇을 읽었는지 볼 수 있습니다.',
          '시트 고유의 칸이 비어 있음: 설정에서 시트 템플릿을 고른 다음 !creaturegen --update로 저널을 업데이트하세요. !creaturegen check를 실행하면 템플릿을 게임의 시트와 비교할 수 있습니다.',
          'Pathfinder Community 시트의 합계가 틀림: “Manual Recalc after Parse”를 체크한 상태에서 NPC 탭의 “Parse”를 누르세요.',
        ],
      },
      credits: {
        title: '제작',
        original: '원작자',
        maintainer: '버전 2 제작',
        fixes: '이후 수정: Dan Power(CGen_ 접두사, 2016년), Riley D.(2017년).',
        ogl: 'Pathfinder 능력치 블록은 Open Game Licence(오픈 게임 라이선스)에 따른 오픈 게임 콘텐츠입니다. Pathfinder는 Paizo Inc.의 상표입니다.',
      },
      footer: '버튼은 “{deck}” 핸드아웃에 있습니다.',
    },
  };

  var localePl = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Ustawienia',
      help: 'CreatureGen - Polecenia',
      import: 'CreatureGen - Import',
    },
    ready: {
      body: 'CreatureGen {version} jest gotowy.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    menu: {
      intro:
        'Wklej blok statystyk Pathfinder do notatek MG żetonu, zaznacz żeton, a potem go zaimportuj.',
      version: 'Wersja {version}',
      settingsTitle: 'Ustawienia i pomoc',
    },
    sections: {
      general: 'Ogólne',
      token: 'Żetony',
      cards: 'Rzuty i karty',
    },
    settings: {
      language: 'Język',
      hpBar: 'Pasek punktów wytrzymałości',
      acBar: 'Pasek Klasy Pancerza',
      hitPoints: 'Punkty wytrzymałości',
      playersSeeHp: 'Gracze widzą punkty wytrzymałości',
      showName: 'Pokazuj nazwę żetonu',
      resize: 'Dopasuj rozmiar żetonów do stwora',
      vision: 'Nadaj żetonom widzenie',
      defaultToken: 'Ustaw domyślny żeton',
      shareJournals: 'Żetony o tej samej nazwie',
      rollsTo: 'Rzuty trafiają do',
      cardStyle: 'Karty ataków',
      critConfirm: 'Rzucaj na potwierdzenie krytyków',
      links: 'Odnośniki do zasad',
      profile: 'Szablon karty',
      showReadyMessage: 'Pokazuj komunikat gotowości przy wczytaniu',
    },
    choices: {
      bar: {
        bar: 'Pasek {bar}',
        none: 'Brak',
      },
      hitPoints: {
        average: 'Średnia (jak w opisie)',
        roll: 'Rzut dla każdego żetonu',
      },
      shareJournals: {
        match: 'Wspólny, gdy blok statystyk się zgadza',
        name: 'Jeden dziennik na nazwę',
        never: 'Dziennik dla każdego żetonu',
      },
      rollsTo: {
        gm: 'Mistrz Gry',
        public: 'Wszyscy',
      },
      cardStyle: {
        full: 'Pełne',
        compact: 'Zwięzłe',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Wyłączone',
      },
      profile: {
        none: 'Brak (tylko atrybuty CGen_)',
        custom: '{name} (materiał)',
      },
    },
    buttons: {
      on: 'Wł.',
      off: 'Wył.',
      menu: 'Menu',
      back: 'Wstecz',
      settings: 'Ustawienia',
      help: 'Polecenia',
      helpHandout: 'Materiał z pomocą',
      importSelected: 'Importuj zaznaczone żetony',
      copyTemplate: 'Dostosuj szablon karty',
      check: 'Sprawdź szablon karty',
      checkReport: 'Pełny raport ze sprawdzenia',
      importNamed: 'Importuj z nazwą',
      importHandout: 'Importuj z materiału',
      update: 'Aktualizuj zaznaczone dzienniki',
      showPlayers: 'Pokaż graczom',
      hideReady: 'Ukryj przy wczytaniu',
    },
    check: {
      title: 'Sprawdzenie szablonu karty',
      noTemplate:
        'Nie wybrano szablonu karty, więc zapisywane są tylko atrybuty CGen_. Działają z każdą kartą.',
      template: 'Szablon: {name} (atrybutów: {count}).',
      missing:
        'Brakuje materiału szablonu „{name}”, więc import zapisuje tylko atrybuty CGen_. Wybierz inny szablon albo utwórz materiał ponownie.',
      sheets: 'Porównano z postaciami, których nie utworzył CreatureGen: {count}.',
      found: 'Te postacie używają karty {names}.',
      wrongSheet:
        'Ten szablon jest dla karty {name}, ale postacie w tej grze używają karty {found}. Wybierz szablon {found} ({key}) albo oparty na nim.',
      couldUse: 'Aby wypełniać ich kartę oprócz atrybutów CGen_, wybierz szablon {name} ({key}).',
      noSheets:
        'Nie ma innych postaci do porównania. Utwórz jedną postać na swojej karcie (BN, jeśli karta go ma), otwórz ją raz i sprawdź ponownie.',
      share: '{share}% atrybutów szablonu występuje na tych postaciach.',
      unseen:
        'Atrybutów, których nie ma na żadnej z tych postaci: {count}: {names}. Karta tworzy niektóre atrybuty dopiero przy pierwszym użyciu pola, ale sprawdź, czy to nie literówki lub nazwy z innej karty.',
      formulas: 'Te atrybuty zawierają formułę karty, którą zapisana wartość zastąpi: {names}.',
      suggest:
        'Szablon {name} ({key}) lepiej pasuje do kart w tej grze: jest tu {share}% jego atrybutów.',
      selectHint:
        'Zaznacz żetony z blokami statystyk, aby zobaczyć, co każdy by zapisał. Sprawdzenie niczego nie zapisuje.',
      values: 'wartości: {count}',
      noValues: 'blok statystyk odczytany; zostałyby zapisane tylko atrybuty CGen_',
      empty: 'puste: {count} (brak w bloku statystyk)',
      wouldMake: 'import utworzyłby dziennik',
      wouldJoin: 'import połączyłby go z dziennikiem {name}',
      wouldJoinDiffers:
        'import połączyłby go z dziennikiem {name}, którego blok statystyk się różni',
      moreTokens: 'Oraz kolejne żetony: {count}. Zobacz pełny raport.',
      skipped: 'pominięte umiejętności, których karta nie ma: {count}',
      changes: 'aktualizacja zmieniłaby: {count}',
      sections: {
        problems: 'Do sprawdzenia ({count})',
        template: 'Szablon',
        sheets: 'Karty w tej grze',
        tokens: 'Zaznaczone żetony (próba na sucho)',
      },
      more: 'i jeszcze {count}',
      problems: 'Rzeczy do sprawdzenia: {count}. Niczego nie zapisano.',
      clean: 'Nie znaleziono problemów. Niczego nie zapisano.',
      footer:
        'Utworzone przez !creaturegen check. To próba na sucho: na postaciach nic nie zmieniono. Uruchom ponownie, aby odświeżyć ten materiał.',
      was: 'było {value}',
      columns: {
        attribute: 'Atrybut',
        field: 'Pole stwora',
        value: 'Wartość',
        status: 'Uwagi',
      },
      status: {
        ok: 'nowe',
        change: 'zmienia',
        empty: 'puste',
        skipped: 'pominięte',
        unseen: 'brak na kartach w tej grze',
        formula: 'zastępuje formułę karty',
      },
    },
    prompts: {
      name: 'Nazwa stwora',
      handout: 'Nazwa materiału',
      template: 'Karta wyjściowa',
      templateName: 'Nazwa twojego szablonu',
      templateDefault: 'Moja karta',
    },
    abilities: {
      init: 'Inic',
      fort: 'Wytr',
      ref: 'Ref',
      will: 'Wola',
      attacks: 'Ataki',
      skills: 'Umiejętn.',
      spells: 'Czary',
      specials: 'Specjalne',
      statblock: 'Statystyki',
      describe: 'Opis',
    },
    cards: {
      initTitle: '{name}: inicjatywa',
      init: 'Inicjatywa',
      fortTitle: '{name}: rzut obronny na Wytrwałość',
      refTitle: '{name}: rzut obronny na Refleks',
      willTitle: '{name}: rzut obronny na Wolę',
      fort: 'Wytr',
      ref: 'Ref',
      will: 'Wola',
      attacksTitle: '{name}: ataki',
      meleeTitle: '{name}: wręcz',
      rangedTitle: '{name}: dystansowe',
      melee: 'Wręcz',
      ranged: 'Dystansowe',
      maneuvers: 'Manewry bojowe',
      cmbTitle: '{name}: manewr bojowy',
      cmb: 'BMB',
      cmd: 'OMB',
      bab: 'BAB',
      cr: 'SW',
      xp: 'PD',
      perception: 'Percepcja',
      attack: 'Atak',
      damage: 'Obrażenia',
      confirm: 'Potwierdzenie krytyka',
      critDamage: 'Obrażenia krytyczne (×{multi})',
      threat: '(zagrożenie krytyczne)',
      natural1: '(naturalna 1)',
      touch: 'dotyk',
      flatFooted: 'nieprzygotowany',
      plus: 'oraz',
      for: 'obrażenia',
      or: 'lub',
      skillsTitle: '{name}: umiejętności',
      skillTitle: '{name}: {skill}',
      noSkills: 'Brak umiejętności.',
      racialModifiers: 'Modyfikatory rasowe',
      abilityChecks: 'Testy atrybutów',
      checkTitle: '{name}: test {ability}',
      str: 'Sił',
      dex: 'Zr',
      con: 'Kon',
      int: 'Int',
      wis: 'Mdr',
      cha: 'Cha',
      feats: 'Atuty',
      spellsTitle: '{name}: czary',
      cl: 'PC {cl}',
      concentration: 'Koncentracja',
      concentrationTitle: '{name}: koncentracja',
      clCheck: 'Test poziomu czarującego',
      clCheckTitle: '{name}: test poziomu czarującego',
      specialsTitle: '{name}: zdolności specjalne',
      aura: 'Aura',
      specialAttacks: 'Ataki specjalne',
      defensiveAbilities: 'Zdolności obronne',
      dr: 'RO',
      immune: 'Niewrażliwość',
      resist: 'Odporność',
      sr: 'OC',
      weaknesses: 'Słabości',
      regeneration: 'Regeneracja',
      fastHealing: 'Szybkie leczenie',
      sq: 'CS',
      specialAbilities: 'Zdolności specjalne',
      senses: 'Zmysły',
      defense: 'Obrona',
      offense: 'Atak',
      statistics: 'Statystyki',
      ac: 'KP',
      hp: 'PW',
      saves: 'Rzuty obronne',
      speed: 'Szybkość',
      space: 'Przestrzeń; zasięg',
      abilities: 'Atrybuty',
      combat: 'Walka',
      languages: 'Języki',
    },
    messages: {
      readyHint:
        'Wklej blok statystyk Pathfinder do notatek MG żetonu, zaznacz żeton i wpisz {command}.',
      legacyState:
        'Usunięto ustawienia pozostawione przez CreatureGen 1.32. Wygląd kart jest teraz ustawieniem.',
      addedToTurnOrder: 'Dodano do kolejności tur: {count}.',
      importSummary: 'Utworzono lub zaktualizowano: {made}. Nieudane: {failed}.',
      importSummaryLinked:
        'Utworzono: {made}. Połączono z istniejącym dziennikiem: {linked}. Nieudane: {failed}.',
      linked: '(połączono z istniejącym dziennikiem)',
      linkedDiffers:
        'Blok statystyk tego żetonu różni się od bloku statystyk dziennika, więc nie został użyty. Aby zmienić dziennik, edytuj blok statystyk w jego notatkach MG i zaktualizuj dziennik.',
      updated: '(zaktualizowano)',
      unnamedToken: 'Żeton bez nazwy',
      legacyDesign:
        'Wyglądy kart z wersji 1.32 zniknęły. Wybierz pełne lub zwięzłe karty ataków w ustawieniach: {command}',
      debugGone:
        'Dziennik debugowania z wersji 1.32 zniknął. Problemy są zapisywane w konsoli Mod.',
      handoutsRebuilt: 'Materiały pomocy i panelu poleceń zostały utworzone od nowa.',
      templateMade:
        'Utworzono materiał „{name}” z szablonu {sheet} i wybrano go w ustawieniach. Odkomentuj i zmień wybrane wiersze: późniejsze wiersze zastępują wcześniejsze.',
      templateNotes: [
        'Ten szablon zaczyna od wbudowanego (wiersz extends poniżej).',
        'Aby zmienić, dokąd trafia wartość, skopiuj jej wiersz pod wiersz extends bez znaku # i zmień atrybut.',
        'Aby pominąć atrybut, dodaj: skip atrybut',
        'Wartość w cudzysłowie jest zapisywana dosłownie: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Nie znaleziono rozmiaru; użyto {size}.',
      noName: 'Nie znaleziono nazwy stwora.',
      missing: 'Nie znaleziono w bloku statystyk: {field}.',
      profileMissing:
        'Nie znaleziono materiału szablonu karty dla „{name}”, więc zapisano tylko atrybuty CGen_.',
      profileLines: 'Niezrozumiałe wiersze w szablonie karty „{name}”: {lines}',
      pressParse:
        'Karta Pathfinder Community: otwórz każdy nowy dziennik, przejdź do zakładki NPC i naciśnij „Parse”, aby wypełnić kartę z pól bloku statystyk. Pozostaw zaznaczone „Manual Recalc after Parse”: przeliczenie karty liczy punkty wytrzymałości od nowa według połowy kości i gubi sumę z bloku statystyk.',
    },
    errors: {
      gmOnly: 'Tylko MG może używać tego polecenia.',
      unknownCommand: 'Nieznane polecenie: {command}',
      unknownCommandHint: 'Wpisz {command}, aby zobaczyć listę poleceń.',
      badSetting: 'To ustawienie lub wartość jest nieprawidłowe: {key} {value}',
      badSettingHint: 'Otwórz ustawienia poleceniem {command}.',
      selectTokens: 'Najpierw zaznacz jeden lub więcej żetonów.',
      noStatblock: 'W notatkach MG nie znaleziono bloku statystyk.',
      noStatblockHandout: 'W notatkach ani w notatkach MG nie znaleziono bloku statystyk.',
      noHandout: 'Nie ma materiału o nazwie „{name}”.',
      noTemplate: 'Nie ma wbudowanego szablonu karty o nazwie „{name}”. Wybierz jeden z: {sheets}',
      templateExists: 'Materiał „{name}” już istnieje. Nadaj swojemu szablonowi inną nazwę.',
      handoutName: 'Podaj nazwę materiału po --from-handout.',
      noPlayer: 'Nie ma gracza o nazwie „{name}”.',
      notLinked: 'Ten żeton nie reprezentuje dziennika.',
      notCreatureGen: 'Ten dziennik nie został utworzony przez CreatureGen.',
      noCharacter: 'Ten dziennik już nie istnieje.',
      notYours: 'Nie kontrolujesz tego stwora.',
      noCreatureData: 'Ten dziennik nie ma danych CreatureGen 2.',
      noCreatureDataHint: 'Zaznacz jego żeton i wpisz {command}, aby go odtworzyć.',
      unknownAction: 'Nieznana akcja stwora: {action}',
      noSuchAttack: 'Tego ataku nie ma u tego stwora.',
      noFlavour: 'Ten stwór nie ma opisu.',
    },
    help: {
      import:
        'Importuje blok statystyk z notatek MG każdego zaznaczonego żetonu: tworzy dziennik i konfiguruje żeton. Gdy nic nie jest zaznaczone, pokazuje menu.',
      name: 'Nadaje nowemu dziennikowi tę nazwę (tylko jeden żeton).',
      player: 'Tworzy stwora dla tego gracza: trafia do jego dziennika, a gracz go kontroluje.',
      fromHandout:
        'Importuje blok statystyk z materiału. Zaznaczony żeton również zostaje dla niego skonfigurowany.',
      update:
        'Odtwarza dzienniki zaznaczonych żetonów z ich edytowanych bloków statystyk, zachowując nazwę każdego dziennika, odnośniki i twoje własne zdolności.',
      menu: 'Pokazuje menu.',
      config: 'Pokazuje ustawienia albo zmienia jedno z nich.',
      template:
        'Kopiuje wbudowany szablon karty (pf1-roll20 lub pf1-community) do materiału, który możesz zmieniać, i wybiera go w ustawieniach.',
      check:
        'Sprawdza szablon karty bez zapisywania czegokolwiek: porównuje go z postaciami w grze, a dla zaznaczonych żetonów pokazuje wartości, które zapisałyby ich bloki statystyk. Pełny raport trafia do materiału „CreatureGen - Check”.',
      deck: 'Tworzy od nowa materiały pomocy i panelu poleceń.',
      help: 'Pokazuje tę listę.',
      act: 'To, co uruchamiają zdolności stwora. Nie trzeba tego wpisywać.',
    },
    deck: {
      importTitle: 'Import',
      importDesc: 'Zaznacz żetony z blokiem statystyk w notatkach MG.',
      updateTitle: 'Aktualizacja',
      updateDesc: 'Zaznacz żetony, których bloki statystyk w dziennikach edytowałeś.',
      templatesTitle: 'Szablony karty',
      templatesDesc:
        'Skopiuj wbudowany szablon, aby go zmienić, albo sprawdź wybrany bez zapisywania czegokolwiek.',
      menuTitle: 'Menu i ustawienia',
      menuDesc: 'Menu, ustawienia i lista poleceń.',
      footer: 'Wszystko jest wyjaśnione w materiale „{help}”.',
    },
    handout: {
      subtitle: 'Z bloków statystyk Pathfinder do żetonów gotowych do walki • v{version}',
      intro:
        'CreatureGen odczytuje blok statystyk Pathfinder (pierwsza edycja), tworzy dziennik z jego atrybutami i zdolnościami oraz konfiguruje żeton: nazwę, punkty wytrzymałości, Klasę Pancerza, rozmiar i widzenie.',
      quickStart: {
        title: 'Szybki start',
        steps: [
          'Skopiuj blok statystyk z Archives of Nethys, pliku PDF lub Hero Lab, od wiersza z nazwą w dół.',
          'Połóż żeton na mapie, otwórz jego ustawienia i wklej blok statystyk do notatek MG.',
          'Zaznacz żeton i wpisz !creaturegen.',
          'Używaj zdolności żetonu: Inic, Wytr, Ref, Wola, Ataki, Umiejętn., Czary i Specjalne.',
        ],
        shared:
          'Zaznacz kilka żetonów, aby zaimportować je wszystkie naraz. Żetony tego samego stwora mają wspólny dziennik, a każdy zachowuje własne punkty wytrzymałości. Aktualizacja wspólnego dziennika zmienia go dla wszystkich jego żetonów. Sposób współdzielenia dzienników zmienisz w pozycji Żetony o tej samej nazwie w ustawieniach.',
      },
      statblocks: {
        title: 'Bloki statystyk',
        items: [
          'Blok statystyk musi zaczynać się od wiersza z nazwą i SW (CR), na przykład „Troll CR 5”. Tekst nad wierszem z nazwą zostaje zachowany jako opis stwora.',
          'Odczytywane są układy z Archives of Nethys, d20pfsrd, plików PDF Paizo i Hero Lab, niezależnie od wielkości liter (DEFENSE lub Defense).',
          'Wiersze zawinięte przez plik PDF lub Hero Lab są z powrotem łączone.',
          'Notatki MG mogą być zwykłym tekstem, tekstem sformatowanym lub sformatowane jako kod.',
          'Blok statystyk może też pochodzić z materiału: !creaturegen --from-handout, a po nim nazwa materiału, odczytuje jego notatki, a jeśli ich nie ma, jego notatki MG.',
        ],
      },
      commands: {
        title: 'Polecenia',
        command: 'Polecenie',
        does: 'Co robi',
      },
      abilities: {
        title: 'Zdolności stwora',
        intro:
          'Każda zdolność to krótkie polecenie Mod, które wskazuje dziennik po jego ID, więc zmiana nazwy dziennika jest bezpieczna. Mod rzuca kośćmi i rysuje kartę.',
        items: [
          'Inic rzuca na inicjatywę i dodaje zaznaczone żetony do kolejności tur.',
          'Wytr, Ref i Wola rzucają rzuty obronne, a poniżej pokazują ewentualne premie warunkowe.',
          'Ataki wymieniają każdą opcję ataku. Wybranie jednej rzuca każdy atak w niej, z obrażeniami, zagrożeniami krytycznymi, rzutami na potwierdzenie i obrażeniami krytycznymi.',
          'Umiejętn. wymieniają umiejętności i testy atrybutów oraz łączą atuty z zasadami.',
          'Czary wymieniają każdy blok czarów z odnośnikami do zasad i ST, wraz z testami koncentracji i poziomu czarującego.',
          'Specjalne wymieniają aury, ataki specjalne, obrony i cechy oraz tekst każdej zdolności specjalnej.',
          'Statystyki pokazują podsumowanie; Opis pokazuje opis wszystkim.',
        ],
      },
      settings: {
        title: 'Ustawienia',
        setting: 'Ustawienie',
        default: 'Domyślnie',
        does: 'Co robi',
        rows: {
          language: 'Język kart, nazw zdolności i materiałów.',
          hpBar: 'Pasek pokazujący punkty wytrzymałości albo żaden.',
          acBar: 'Pasek pokazujący Klasę Pancerza albo żaden.',
          hitPoints:
            'Używa punktów wytrzymałości z bloku statystyk albo rzuca na nie dla każdego żetonu, także dla żetonów przeciągniętych później z dziennika.',
          playersSeeHp: 'Pozwala graczom widzieć pasek punktów wytrzymałości.',
          showName: 'Pokazuje nazwę stwora pod jego żetonem.',
          resize: 'Ustala rozmiar żetonu według przestrzeni lub rozmiaru stwora.',
          vision:
            'Nadaje żetonowi widzenie, z widzeniem w ciemności według jego zmysłów. Widzenie w słabym świetle ustawia jego mnożnik światła na 200%, więc przy każdym świetle widzi dwa razy dalej.',
          defaultToken: 'Zapisuje żeton jako domyślny żeton dziennika.',
          shareJournals:
            'Czy żetony tego samego stwora mają wspólny dziennik. match: gdy nazwa i blok statystyk się zgadzają. name: jeden dziennik na nazwę; pierwszy dziennik zostaje zachowany, a żeton z innym blokiem statystyk jest konfigurowany według niego. never: dziennik dla każdego żetonu.',
          rollsTo: 'Czy rzuty są szeptane do MG, czy pokazywane wszystkim.',
          cardStyle: 'Pełne karty ataków albo jeden wiersz na atak.',
          critConfirm: 'Rzuca na potwierdzenie przy zagrożeniu krytycznym.',
          links: 'Dokąd prowadzą odnośniki z nazw czarów, atutów i umiejętności.',
          profile:
            'Które pola karty postaci wypełniać dodatkowo: wbudowany szablon albo twój własny materiał z szablonem.',
          showReadyMessage:
            'Przy każdym uruchomieniu piaskownicy API szepcze MG krótką kartę z przyciskami Menu, Pomoc i Ustawienia.',
        },
      },
      profiles: {
        title: 'Szablony kart',
        intro:
          'CreatureGen zawsze zapisuje swoje atrybuty CGen_, których jego zdolności używają z każdą kartą. Szablon karty wypełnia też własne pola karty postaci. Wybierz go w pozycji Szablon karty w ustawieniach:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): wypełnia bezpośrednio kartę BN i oznacza dziennik jako BN.',
          'Pathfinder Community (pf1-community): wypełnia pola importu bloku statystyk NPC. Otwórz zakładkę NPC dziennika i naciśnij „Parse”, aby obliczyć sumy. CreatureGen zaznacza „Manual Recalc after Parse”, ponieważ przeliczenie karty liczy punkty wytrzymałości od nowa według połowy kości i gubi sumę z bloku statystyk. Późniejsze naciśnięcie własnego przycisku „Recalc” karty działa tak samo.',
        ],
        custom:
          'Aby zmienić szablon albo wypełniać inną kartę, utwórz własny: naciśnij Dostosuj szablon karty w menu albo wpisz !creaturegen template pf1-roll20 Moja karta. Powstaje materiał o nazwie „{prefix}”, po której następuje jego nazwa. Każdy wiersz to pole stwora, znak równości i atrybut karty:',
        rules:
          'Dodaj |max, aby zapisać maksimum atrybutu. Wartość w cudzysłowie jest zapisywana dosłownie. „extends” w pierwszym wierszu zaczyna od wbudowanego szablonu, a późniejszy wiersz dla tego samego atrybutu zastępuje wcześniejszy. „skip” pomija atrybut. skill:Stealth to premia jednej umiejętności; umiejętność, której stwór nie ma, pozostaje nietknięta. Wiersze zaczynające się od # to notatki.',
        check:
          'Aby przetestować szablon przed importem, naciśnij Sprawdź szablon karty w menu albo wpisz !creaturegen check. Niczego nie zapisuje. Porównuje szablon z atrybutami postaci, których nie utworzył CreatureGen, i wskazuje nazwy, których żadna z nich nie ma, pola, które karta oblicza formułą, oraz wbudowany szablon, który pasuje lepiej. Najpierw zaznacz żetony, aby zobaczyć każdą wartość, którą zapisałyby ich bloki statystyk, i co zmieniłaby aktualizacja.',
        fields: 'Pola stwora:',
      },
      languages: {
        title: 'Języki',
        body: 'Wybierz język poleceniem {command} <code>.',
        switch: 'Kliknij kod, aby przełączyć na ten język.',
        colCode: 'Kod',
        colName: 'Język',
        colNative: 'Nazwa rodzima',
      },
      upgrading: {
        title: 'Aktualizacja z wersji 1.32',
        items: [
          'Dzienniki utworzone przez wersję 1.32 zachowują atrybuty CGen_, więc korzystające z nich makra nadal działają.',
          'Zaznacz żeton z wersji 1.32 i wpisz !creaturegen --update, aby zastąpić jego stare zdolności nowymi. Zdolności dodane przez ciebie zostają zachowane.',
          'Stare opcje nadal działają: -name, -player i -help. -set-design i -set-attack kierują teraz do ustawień.',
          'cgen_tmp.js i cgen_confirm.js nie są już potrzebne: potwierdzanie krytyków jest wbudowane.',
        ],
      },
      troubleshooting: {
        title: 'Rozwiązywanie problemów',
        items: [
          'Nie znaleziono bloku statystyk: notatki MG muszą zaczynać się od wiersza z nazwą stwora i jego SW. Sprawdź, czy przy wklejaniu zachowały się podziały wierszy.',
          'Na kartach brakuje sekcji: blok statystyk może używać nagłówka, którego CreatureGen nie zna. Zaznacz żeton i uruchom !creaturegen check, aby zobaczyć, co zostało odczytane.',
          'Własne pola karty pozostają puste: wybierz szablon karty w ustawieniach, a potem zaktualizuj dziennik poleceniem !creaturegen --update. Uruchom !creaturegen check, aby porównać szablon z kartami w twojej grze.',
          'Sumy na karcie Pathfinder Community są błędne: naciśnij „Parse” w zakładce NPC przy zaznaczonym „Manual Recalc after Parse”.',
        ],
      },
      credits: {
        title: 'Twórcy',
        original: 'Autor',
        maintainer: 'Wersja 2:',
        fixes: 'Późniejsze poprawki: Dan Power (przedrostek CGen_, 2016) i Riley D. (2017).',
        ogl: 'Bloki statystyk Pathfinder to Open Game Content na licencji Open Game Licence; Pathfinder jest znakiem towarowym Paizo Inc.',
      },
      footer: 'Przyciski znajdują się w materiale „{deck}”.',
    },
  };

  var localePtPT = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Definições',
      help: 'CreatureGen - Comandos',
      import: 'CreatureGen - Importar',
    },
    ready: {
      body: 'CreatureGen {version} está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
    },
    menu: {
      intro:
        'Cole um bloco de estatísticas de Pathfinder nas notas do Mestre de um token, selecione o token e importe-o.',
      version: 'Versão {version}',
      settingsTitle: 'Definições e ajuda',
    },
    sections: {
      general: 'Geral',
      token: 'Tokens',
      cards: 'Lançamentos e cartões',
    },
    settings: {
      language: 'Idioma',
      hpBar: 'Barra de pontos de vida',
      acBar: 'Barra de Classe de Armadura',
      hitPoints: 'Pontos de vida',
      playersSeeHp: 'Os jogadores veem os pontos de vida',
      showName: 'Mostrar o nome do token',
      resize: 'Dimensionar os tokens à criatura',
      vision: 'Dar visão aos tokens',
      defaultToken: 'Definir o token predefinido',
      shareJournals: 'Tokens com o mesmo nome',
      rollsTo: 'Os lançamentos vão para',
      cardStyle: 'Cartões de ataque',
      critConfirm: 'Lançar confirmações de crítico',
      links: 'Ligações às regras',
      profile: 'Modelo de ficha',
      showReadyMessage: 'Mostrar a mensagem de pronto ao carregar',
    },
    choices: {
      bar: {
        bar: 'Barra {bar}',
        none: 'Nenhuma',
      },
      hitPoints: {
        average: 'Média (tal como escrito)',
        roll: 'Lançar para cada token',
      },
      shareJournals: {
        match: 'Partilhar se o bloco coincidir',
        name: 'Um diário por nome',
        never: 'Um diário para cada token',
      },
      rollsTo: {
        gm: 'O Mestre',
        public: 'Todos',
      },
      cardStyle: {
        full: 'Completos',
        compact: 'Compactos',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Desligadas',
      },
      profile: {
        none: 'Nenhum (apenas atributos CGen_)',
        custom: '{name} (folheto)',
      },
    },
    buttons: {
      on: 'Ligado',
      off: 'Desligado',
      menu: 'Menu',
      back: 'Voltar',
      settings: 'Definições',
      help: 'Comandos',
      helpHandout: 'Folheto de ajuda',
      importSelected: 'Importar os tokens selecionados',
      copyTemplate: 'Personalizar um modelo de ficha',
      check: 'Verificar o modelo de ficha',
      checkReport: 'Relatório completo',
      importNamed: 'Importar com um nome',
      importHandout: 'Importar de um folheto',
      update: 'Atualizar os diários selecionados',
      showPlayers: 'Mostrar aos jogadores',
      hideReady: 'Ocultar ao carregar',
    },
    check: {
      title: 'Verificação do modelo de ficha',
      noTemplate:
        'Não está escolhido nenhum modelo de ficha, por isso só são escritos os atributos CGen_. Funcionam com qualquer ficha.',
      template: 'Modelo: {name} ({count} atributos).',
      missing:
        'Falta o folheto do modelo «{name}», por isso as importações escrevem apenas os atributos CGen_. Escolha outro modelo ou volte a criar o folheto.',
      sheets: 'Comparado com {count} personagens que não foram criadas pelo CreatureGen.',
      found: 'Essas personagens usam a ficha {names}.',
      wrongSheet:
        'Este modelo destina-se à ficha {name}, mas as personagens do jogo usam a ficha {found}. Escolha o modelo {found} ({key}) ou um baseado nele.',
      couldUse:
        'Para preencher também a ficha delas, além dos atributos CGen_, escolha o modelo {name} ({key}).',
      noSheets:
        'Não há outras personagens com que comparar. Crie uma personagem com a sua ficha (uma PNJ, se a ficha o permitir), abra-a uma vez e volte a verificar.',
      share: '{share}% dos atributos do modelo estão nessas personagens.',
      unseen:
        '{count} atributos não estão em nenhuma dessas personagens: {names}. Uma ficha só cria alguns atributos quando o respetivo campo é usado pela primeira vez, mas verifique se há gralhas ou nomes de outra ficha.',
      formulas:
        'Estes atributos contêm uma fórmula da ficha, que um valor escrito substitui: {names}.',
      suggest:
        'O modelo {name} ({key}) adequa-se melhor às fichas deste jogo: {share}% dos seus atributos estão lá.',
      selectHint:
        'Selecione tokens com blocos de estatísticas para ver o que cada um escreveria. Uma verificação não escreve nada.',
      values: '{count} valores',
      noValues: 'bloco de estatísticas lido; só seriam escritos os atributos CGen_',
      empty: '{count} vazios (não constam do bloco de estatísticas)',
      wouldMake: 'uma importação criaria um diário',
      wouldJoin: 'uma importação ligaria o token ao diário {name}',
      wouldJoinDiffers:
        'uma importação ligaria o token ao diário {name}, cujo bloco de estatísticas é diferente',
      moreTokens: 'E mais {count} tokens: consulte o relatório completo.',
      skipped: '{count} perícias que lhe faltam, deixadas como estão',
      changes: 'uma atualização alteraria {count}',
      sections: {
        problems: 'A rever ({count})',
        template: 'Modelo',
        sheets: 'As fichas do jogo',
        tokens: 'Tokens selecionados (simulação)',
      },
      more: 'e mais {count}',
      problems: 'Pontos a rever: {count}. Nada foi escrito.',
      clean: 'Não foram encontrados problemas. Nada foi escrito.',
      footer:
        'Criado por !creaturegen check. É uma simulação: nada foi alterado nas personagens. Execute-o novamente para atualizar este folheto.',
      was: 'era {value}',
      columns: {
        attribute: 'Atributo',
        field: 'Campo da criatura',
        value: 'Valor',
        status: 'Notas',
      },
      status: {
        ok: 'novo',
        change: 'altera',
        empty: 'vazio',
        skipped: 'deixado como está',
        unseen: 'não consta das fichas do jogo',
        formula: 'substitui uma fórmula da ficha',
      },
    },
    prompts: {
      name: 'Nome da criatura',
      handout: 'Nome do folheto',
      template: 'Ficha de partida',
      templateName: 'Nome do seu modelo',
      templateDefault: 'A minha ficha',
    },
    abilities: {
      init: 'Inic',
      fort: 'Fort',
      ref: 'Ref',
      will: 'Von',
      attacks: 'Ataques',
      skills: 'Perícias',
      spells: 'Feitiços',
      specials: 'Especiais',
      statblock: 'Estatísticas',
      describe: 'Descrever',
    },
    cards: {
      initTitle: '{name}: iniciativa',
      init: 'Iniciativa',
      fortTitle: '{name}: salvaguarda de Fortitude',
      refTitle: '{name}: salvaguarda de Reflexos',
      willTitle: '{name}: salvaguarda de Vontade',
      fort: 'Fort',
      ref: 'Ref',
      will: 'Von',
      attacksTitle: '{name}: ataques',
      meleeTitle: '{name}: corpo a corpo',
      rangedTitle: '{name}: à distância',
      melee: 'Corpo a corpo',
      ranged: 'À distância',
      maneuvers: 'Manobras de combate',
      cmbTitle: '{name}: manobra de combate',
      cmb: 'BMC',
      cmd: 'DMC',
      bab: 'BBA',
      cr: 'ND',
      xp: 'XP',
      perception: 'Perceção',
      attack: 'Ataque',
      damage: 'Dano',
      confirm: 'Confirmar crítico',
      critDamage: 'Dano crítico (×{multi})',
      threat: '(ameaça de crítico)',
      natural1: '(1 natural)',
      touch: 'toque',
      flatFooted: 'desprevenido',
      plus: 'mais',
      for: 'dano',
      or: 'ou',
      skillsTitle: '{name}: perícias',
      skillTitle: '{name}: {skill}',
      noSkills: 'Não há perícias indicadas.',
      racialModifiers: 'Modificadores raciais',
      abilityChecks: 'Testes de característica',
      checkTitle: '{name}: teste de {ability}',
      str: 'For',
      dex: 'Des',
      con: 'Con',
      int: 'Int',
      wis: 'Sab',
      cha: 'Car',
      feats: 'Talentos',
      spellsTitle: '{name}: feitiços',
      cl: 'NC {cl}',
      concentration: 'Concentração',
      concentrationTitle: '{name}: concentração',
      clCheck: 'Teste de nível de conjurador',
      clCheckTitle: '{name}: teste de nível de conjurador',
      specialsTitle: '{name}: capacidades especiais',
      aura: 'Aura',
      specialAttacks: 'Ataques especiais',
      defensiveAbilities: 'Capacidades defensivas',
      dr: 'RD',
      immune: 'Imune',
      resist: 'Resistência',
      sr: 'RM',
      weaknesses: 'Fraquezas',
      regeneration: 'Regeneração',
      fastHealing: 'Cura rápida',
      sq: 'QE',
      specialAbilities: 'Capacidades especiais',
      senses: 'Sentidos',
      defense: 'Defesa',
      offense: 'Ofensiva',
      statistics: 'Estatísticas',
      ac: 'CA',
      hp: 'PV',
      saves: 'Salvaguardas',
      speed: 'Deslocação',
      space: 'Espaço; alcance',
      abilities: 'Características',
      combat: 'Combate',
      languages: 'Idiomas',
    },
    messages: {
      readyHint:
        'Cole um bloco de estatísticas de Pathfinder nas notas do Mestre de um token, selecione o token e escreva {command}.',
      legacyState:
        'As definições deixadas pelo CreatureGen 1.32 foram removidas. Os estilos de cartão passaram a ser uma definição.',
      addedToTurnOrder: 'Adicionados à ordem de turnos: {count}.',
      importSummary: 'Criados ou atualizados: {made}. Falhados: {failed}.',
      importSummaryLinked:
        'Criados: {made}. Ligados a um diário existente: {linked}. Falhados: {failed}.',
      linked: '(ligado ao diário existente)',
      linkedDiffers:
        'O bloco de estatísticas deste token difere do bloco do diário, por isso não foi usado. Para alterar o diário, edite o bloco de estatísticas nas notas do Mestre e atualize-o.',
      updated: '(atualizado)',
      unnamedToken: 'Token sem nome',
      legacyDesign:
        'Os estilos de cartão da 1.32 deixaram de existir. Escolha cartões de ataque completos ou compactos nas definições: {command}',
      debugGone:
        'O registo de depuração da 1.32 deixou de existir. Os problemas são escritos na consola do Mod.',
      handoutsRebuilt: 'Os folhetos de Ajuda e do Painel de comandos foram reconstruídos.',
      templateMade:
        'Foi criado o folheto «{name}» a partir do modelo {sheet}, e foi escolhido nas definições. Retire o comentário das linhas que quiser e altere-as: as linhas posteriores substituem as anteriores.',
      templateNotes: [
        'Este modelo parte de um modelo incorporado (a linha extends abaixo).',
        'Para mudar o destino de um valor, copie a respetiva linha para baixo da linha extends, sem o #, e altere o atributo.',
        'Para excluir um atributo, acrescente: skip atributo',
        'Um valor entre aspas é escrito tal como está: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Não foi encontrado o tamanho; foi usado {size}.',
      noName: 'Não foi encontrado o nome da criatura.',
      missing: 'Não encontrado no bloco de estatísticas: {field}.',
      profileMissing:
        'O folheto do modelo de ficha de «{name}» não foi encontrado, por isso só foram escritos os atributos CGen_.',
      profileLines: 'Linhas do modelo de ficha «{name}» que não foram compreendidas: {lines}',
      pressParse:
        'Ficha Pathfinder Community: abra cada novo diário, vá ao separador NPC e carregue em «Parse» para preencher a ficha a partir dos campos do bloco de estatísticas. Deixe «Manual Recalc after Parse» assinalado: o recálculo da ficha volta a calcular os pontos de vida com metade dos dados e perde o total do bloco de estatísticas.',
    },
    errors: {
      gmOnly: 'Só o Mestre pode utilizar este comando.',
      unknownCommand: 'Comando desconhecido: {command}',
      unknownCommandHint: 'Escreva {command} para ver uma lista de comandos.',
      badSetting: 'Essa definição ou valor não é válido: {key} {value}',
      badSettingHint: 'Abra as definições com {command}.',
      selectTokens: 'Selecione primeiro um ou mais tokens.',
      noStatblock: 'Não foi encontrado nenhum bloco de estatísticas nas notas do Mestre.',
      noStatblockHandout:
        'Não foi encontrado nenhum bloco de estatísticas nas notas nem nas notas do Mestre.',
      noHandout: 'Não há nenhum folheto chamado «{name}».',
      noTemplate:
        'Não existe nenhum modelo de ficha incorporado chamado «{name}». Escolha um destes: {sheets}',
      templateExists: 'O folheto «{name}» já existe. Dê outro nome ao seu modelo.',
      handoutName: 'Indique o nome do folheto a seguir a --from-handout.',
      noPlayer: 'Não há nenhum jogador chamado «{name}».',
      notLinked: 'O token não representa nenhum diário.',
      notCreatureGen: 'O diário não foi criado pelo CreatureGen.',
      noCharacter: 'Esse diário já não existe.',
      notYours: 'Não controla essa criatura.',
      noCreatureData: 'Este diário não tem dados do CreatureGen 2.',
      noCreatureDataHint: 'Selecione o respetivo token e escreva {command} para o reconstruir.',
      unknownAction: 'Ação de criatura desconhecida: {action}',
      noSuchAttack: 'Esse ataque não pertence a esta criatura.',
      noFlavour: 'Esta criatura não tem descrição.',
    },
    help: {
      import:
        'Importa o bloco de estatísticas das notas do Mestre de cada token selecionado: cria um diário e prepara o token. Sem nada selecionado, mostra o menu.',
      name: 'Dá este nome ao novo diário (apenas um token).',
      player: 'Cria a criatura para este jogador: fica no diário dele e é ele quem a controla.',
      fromHandout:
        'Importa o bloco de estatísticas de um folheto. Um token selecionado também é preparado para ela.',
      update:
        'Reconstrói os diários dos tokens selecionados a partir dos blocos de estatísticas editados, mantendo o nome, as ligações e as suas próprias ações de cada diário.',
      menu: 'Mostra o menu.',
      config: 'Mostra as definições ou altera uma delas.',
      template:
        'Copia um modelo de ficha incorporado (pf1-roll20 ou pf1-community) para um folheto que pode alterar, e escolhe-o nas definições.',
      check:
        'Verifica o modelo de ficha sem escrever nada: em comparação com as próprias personagens do jogo e, para os tokens selecionados, com os valores que os respetivos blocos de estatísticas escreveriam. O relatório completo vai para o folheto «CreatureGen - Check».',
      deck: 'Reconstrói os folhetos de Ajuda e do Painel de comandos.',
      help: 'Mostra esta lista.',
      act: 'O que as ações de uma criatura executam. Não é preciso escrevê-lo.',
    },
    deck: {
      importTitle: 'Importar',
      importDesc: 'Selecione tokens com um bloco de estatísticas nas notas do Mestre.',
      updateTitle: 'Atualizar',
      updateDesc: 'Selecione tokens cujos blocos de estatísticas do diário tenha editado.',
      templatesTitle: 'Modelos de ficha',
      templatesDesc:
        'Copie um modelo incorporado para o alterar, ou verifique o escolhido sem escrever nada.',
      menuTitle: 'Menu e definições',
      menuDesc: 'O menu, as definições e a lista de comandos.',
      footer: 'Está tudo explicado no folheto «{help}».',
    },
    handout: {
      subtitle:
        'De blocos de estatísticas de Pathfinder a tokens prontos para o combate • v{version}',
      intro:
        'O CreatureGen lê um bloco de estatísticas de Pathfinder (primeira edição), cria um diário com os seus atributos e ações, e prepara o respetivo token: nome, pontos de vida, Classe de Armadura, tamanho e visão.',
      quickStart: {
        title: 'Início rápido',
        steps: [
          'Copie um bloco de estatísticas do Archives of Nethys, de um PDF ou do Hero Lab, a partir da linha do nome.',
          'Coloque um token no mapa, abra as definições dele e cole o bloco de estatísticas nas notas do Mestre.',
          'Selecione o token e escreva !creaturegen.',
          'Utilize as ações do token: Inic, Fort, Ref, Von, Ataques, Perícias, Feitiços e Especiais.',
        ],
        shared:
          'Selecione vários tokens para os importar todos de uma vez. Os tokens da mesma criatura partilham um único diário, e cada um mantém os seus próprios pontos de vida. Atualizar um diário partilhado altera-o para todos os seus tokens. A definição «Tokens com o mesmo nome» altera a forma como os diários são partilhados.',
      },
      statblocks: {
        title: 'Blocos de estatísticas',
        items: [
          'O bloco de estatísticas tem de começar pela linha do nome e o respetivo ND (CR), por exemplo «Troll CR 5». O texto acima da linha do nome é guardado como descrição da criatura.',
          'São lidos os formatos do Archives of Nethys, do d20pfsrd, dos PDF da Paizo e do Hero Lab, em maiúsculas ou minúsculas (DEFENSE ou Defense).',
          'As linhas quebradas por um PDF ou pelo Hero Lab voltam a ser unidas.',
          'As notas do Mestre podem ser texto simples, texto formatado ou formatadas como código.',
          'Um bloco de estatísticas também pode vir de um folheto: !creaturegen --from-handout seguido do nome do folheto lê as notas do folheto ou, na falta delas, as notas do Mestre.',
        ],
      },
      commands: {
        title: 'Comandos',
        command: 'Comando',
        does: 'O que faz',
      },
      abilities: {
        title: 'As ações da criatura',
        intro:
          'Cada ação é um comando curto do Mod que identifica o diário pelo seu ID, por isso pode mudar o nome do diário à vontade. O Mod lança os dados e desenha o cartão.',
        items: [
          'Inic lança a iniciativa e adiciona os tokens selecionados à ordem de turnos.',
          'Fort, Ref e Von lançam salvaguardas, com os eventuais bónus condicionais indicados por baixo.',
          'Ataques apresenta cada opção de ataque. Ao escolher uma, são lançados todos os seus ataques, com dano, ameaças de crítico, lançamentos de confirmação e dano crítico.',
          'Perícias apresenta as perícias e os testes de característica, e liga os talentos às regras.',
          'Feitiços apresenta cada bloco de feitiços com ligações às regras e CD, com testes de concentração e de nível de conjurador.',
          'Especiais apresenta auras, ataques especiais, defesas e qualidades, e o texto de cada capacidade especial.',
          'Estatísticas mostra um resumo; Descrever mostra a descrição a todos.',
        ],
      },
      settings: {
        title: 'Definições',
        setting: 'Definição',
        default: 'Predefinição',
        does: 'O que faz',
        rows: {
          language: 'Idioma dos cartões, dos nomes das ações e dos folhetos.',
          hpBar: 'A barra que mostra os pontos de vida, ou nenhuma.',
          acBar: 'A barra que mostra a Classe de Armadura, ou nenhuma.',
          hitPoints:
            'Usa os pontos de vida do bloco de estatísticas ou lança-os para cada token, incluindo tokens arrastados mais tarde a partir do diário.',
          playersSeeHp: 'Permite que os jogadores vejam a barra de pontos de vida.',
          showName: 'Mostra o nome da criatura por baixo do token.',
          resize: 'Dimensiona o token de acordo com o espaço ou o tamanho da criatura.',
          vision:
            'Dá visão ao token, com visão no escuro de acordo com os seus sentidos. A visão na penumbra define o seu multiplicador de luz para 200%, pelo que vê o dobro da distância com qualquer luz.',
          defaultToken: 'Guarda o token como token predefinido do diário.',
          shareJournals:
            'Se os tokens da mesma criatura partilham um único diário. match: quando o nome e o bloco de estatísticas coincidem. name: um diário por nome; mantém-se o primeiro diário, e um token com outro bloco de estatísticas é configurado a partir dele. never: um diário para cada token.',
          rollsTo: 'Se os lançamentos são sussurrados ao Mestre ou mostrados a todos.',
          cardStyle: 'Cartões de ataque completos, ou uma linha por ataque.',
          critConfirm: 'Lança uma confirmação numa ameaça de crítico.',
          links: 'Para onde apontam as ligações dos nomes de feitiços, talentos e perícias.',
          profile:
            'Que campos próprios de uma ficha de personagem preencher também: um modelo incorporado ou o seu próprio folheto de modelo.',
          showReadyMessage:
            'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
        },
      },
      profiles: {
        title: 'Modelos de ficha',
        intro:
          'O CreatureGen escreve sempre os seus atributos CGen_, que as suas ações usam com qualquer ficha. Um modelo de ficha preenche também os campos próprios de uma ficha de personagem. Escolha um em Modelo de ficha, nas definições:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): preenche diretamente a ficha de PNJ e marca o diário como PNJ.',
          'Pathfinder Community (pf1-community): preenche os campos de importação do bloco de estatísticas de PNJ. Abra o separador NPC do diário e carregue em «Parse» para calcular os totais. O CreatureGen assinala «Manual Recalc after Parse», porque o recálculo da ficha volta a calcular os pontos de vida com metade dos dados e perde o total do bloco de estatísticas. Carregar mais tarde no próprio botão «Recalc» da ficha tem o mesmo efeito.',
        ],
        custom:
          'Para alterar um modelo, ou para preencher outra ficha, crie o seu: carregue em Personalizar um modelo de ficha no menu ou escreva !creaturegen template pf1-roll20 A minha ficha. É criado um folheto chamado «{prefix}» seguido do respetivo nome. Cada linha é um campo da criatura, um sinal de igual e o atributo da ficha:',
        rules:
          'Acrescente |max para escrever o máximo de um atributo. Um valor entre aspas é escrito tal como está. «extends» na primeira linha parte de um modelo incorporado, e uma linha posterior para o mesmo atributo substitui uma anterior. «skip» exclui um atributo. skill:Stealth é o bónus de uma perícia; uma perícia que a criatura não tenha fica intacta. As linhas que começam por # são notas.',
        check:
          'Para testar um modelo antes de importar, carregue em Verificar o modelo de ficha no menu ou escreva !creaturegen check. Não escreve nada. Compara o modelo com os atributos das personagens que não foram criadas pelo CreatureGen e assinala nomes que nenhuma delas tem, campos que a ficha calcula com uma fórmula e um modelo incorporado que se adeque melhor. Selecione primeiro tokens para ver todos os valores que os respetivos blocos de estatísticas escreveriam e o que uma atualização alteraria.',
        fields: 'Campos da criatura:',
      },
      languages: {
        title: 'Idiomas',
        body: 'Escolha o idioma com {command} <código>.',
        switch: 'Clique num código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
      },
      upgrading: {
        title: 'Atualizar a partir da 1.32',
        items: [
          'Os diários criados pela 1.32 mantêm os seus atributos CGen_, por isso as macros que os utilizam continuam a funcionar.',
          'Selecione um token da 1.32 e escreva !creaturegen --update para substituir as ações antigas pelas novas. As ações que tiver acrescentado são mantidas.',
          'As opções antigas continuam a funcionar: -name, -player e -help. -set-design e -set-attack remetem agora para as definições.',
          'cgen_tmp.js e cgen_confirm.js deixaram de ser necessários: a confirmação de críticos está incorporada.',
        ],
      },
      troubleshooting: {
        title: 'Resolução de problemas',
        items: [
          'Não foi encontrado nenhum bloco de estatísticas: as notas do Mestre têm de começar pela linha do nome e o ND da criatura. Verifique se a colagem manteve as quebras de linha.',
          'Falta uma secção nos cartões: o bloco de estatísticas pode usar um título que o CreatureGen não conhece. Selecione o token e execute !creaturegen check para ver o que foi lido.',
          'Os campos próprios da ficha ficam vazios: escolha um modelo de ficha nas definições e depois atualize o diário com !creaturegen --update. Execute !creaturegen check para comparar o modelo com as fichas do seu jogo.',
          'Os totais da ficha Pathfinder Community estão errados: carregue em «Parse» no separador NPC com «Manual Recalc after Parse» assinalado.',
        ],
      },
      credits: {
        title: 'Créditos',
        original: 'Escrito por',
        maintainer: 'Versão 2 por',
        fixes: 'Correções posteriores de Dan Power (o prefixo CGen_, 2016) e Riley D. (2017).',
        ogl: 'Os blocos de estatísticas de Pathfinder são Conteúdo de Jogo Aberto ao abrigo da Open Game Licence (Licença de Jogo Aberto); Pathfinder é uma marca comercial da Paizo Inc.',
      },
      footer: 'Os botões estão no folheto «{deck}».',
    },
  };

  var localePtBR = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Configurações',
      help: 'CreatureGen - Comandos',
      import: 'CreatureGen - Importar',
    },
    ready: {
      body: 'CreatureGen {version} está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que o sandbox da API iniciar, ative "{setting}" em Configurações.',
    },
    menu: {
      intro:
        'Cole um bloco de estatísticas de Pathfinder nas notas do Mestre de um token, selecione o token e importe.',
      version: 'Versão {version}',
      settingsTitle: 'Configurações e ajuda',
    },
    sections: {
      general: 'Geral',
      token: 'Tokens',
      cards: 'Rolagens e cartões',
    },
    settings: {
      language: 'Idioma',
      hpBar: 'Barra de pontos de vida',
      acBar: 'Barra de Classe de Armadura',
      hitPoints: 'Pontos de vida',
      playersSeeHp: 'Jogadores veem os pontos de vida',
      showName: 'Mostrar nome do token',
      resize: 'Ajustar tokens ao tamanho da criatura',
      vision: 'Dar visão aos tokens',
      defaultToken: 'Definir o token padrão',
      shareJournals: 'Tokens com o mesmo nome',
      rollsTo: 'Rolagens vão para',
      cardStyle: 'Cartões de ataque',
      critConfirm: 'Rolar confirmações de crítico',
      links: 'Links das regras',
      profile: 'Modelo de ficha',
      showReadyMessage: 'Mostrar a mensagem de pronto ao carregar',
    },
    choices: {
      bar: {
        bar: 'Barra {bar}',
        none: 'Nenhuma',
      },
      hitPoints: {
        average: 'Média (como está escrito)',
        roll: 'Rolar para cada token',
      },
      shareJournals: {
        match: 'Compartilhar se o bloco for igual',
        name: 'Um diário por nome',
        never: 'Um diário para cada token',
      },
      rollsTo: {
        gm: 'O Mestre',
        public: 'Todos',
      },
      cardStyle: {
        full: 'Completos',
        compact: 'Compactos',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Desativados',
      },
      profile: {
        none: 'Nenhum (só atributos CGen_)',
        custom: '{name} (folheto)',
      },
    },
    buttons: {
      on: 'Ativado',
      off: 'Desativado',
      menu: 'Menu',
      back: 'Voltar',
      settings: 'Configurações',
      help: 'Comandos',
      helpHandout: 'Folheto de ajuda',
      importSelected: 'Importar tokens selecionados',
      copyTemplate: 'Personalizar um modelo de ficha',
      check: 'Verificar o modelo de ficha',
      checkReport: 'Relatório completo',
      importNamed: 'Importar com um nome',
      importHandout: 'Importar de um folheto',
      update: 'Atualizar diários selecionados',
      showPlayers: 'Mostrar aos jogadores',
      hideReady: 'Ocultar ao carregar',
    },
    check: {
      title: 'Verificação do modelo de ficha',
      noTemplate:
        'Nenhum modelo de ficha foi escolhido, então só os atributos CGen_ são gravados. Eles funcionam com qualquer ficha.',
      template: 'Modelo: {name} ({count} atributos).',
      missing:
        'O folheto de modelo “{name}” está faltando, então as importações gravam só os atributos CGen_. Escolha outro modelo ou crie o folheto de novo.',
      sheets: 'Comparado com {count} personagens que o CreatureGen não criou.',
      found: 'Esses personagens usam a ficha {names}.',
      wrongSheet:
        'Este modelo é para a ficha {name}, mas os personagens do jogo usam a ficha {found}. Escolha o modelo {found} ({key}) ou um baseado nele.',
      couldUse:
        'Para preencher também a ficha deles, além dos atributos CGen_, escolha o modelo {name} ({key}).',
      noSheets:
        'Não há outros personagens para comparar. Crie um personagem com a sua ficha (um PdM, se ela tiver), abra-o uma vez e verifique de novo.',
      share: '{share}% dos atributos do modelo estão nesses personagens.',
      unseen:
        '{count} atributos não estão em nenhum desses personagens: {names}. Uma ficha cria alguns atributos só quando o campo é usado pela primeira vez, mas confira se há erros de digitação ou nomes de outra ficha.',
      formulas:
        'Estes atributos contêm uma fórmula da ficha, que um valor gravado substitui: {names}.',
      suggest:
        'O modelo {name} ({key}) combina melhor com as fichas deste jogo: {share}% dos atributos dele estão lá.',
      selectHint:
        'Selecione tokens com blocos de estatísticas para ver o que cada um gravaria. Uma verificação não grava nada.',
      values: '{count} valores',
      noValues: 'bloco de estatísticas lido; só os atributos CGen_ seriam gravados',
      empty: '{count} vazios (não estão no bloco de estatísticas)',
      wouldMake: 'uma importação criaria um diário',
      wouldJoin: 'uma importação vincularia o token ao diário {name}',
      wouldJoinDiffers:
        'uma importação vincularia o token ao diário {name}, cujo bloco de estatísticas é diferente',
      moreTokens: 'E mais {count} tokens: veja o relatório completo.',
      skipped: '{count} perícias que ela não tem, mantidas como estão',
      changes: 'uma atualização mudaria {count}',
      sections: {
        problems: 'Para conferir ({count})',
        template: 'Modelo',
        sheets: 'As fichas do jogo',
        tokens: 'Tokens selecionados (simulação)',
      },
      more: 'e mais {count}',
      problems: 'Itens para conferir: {count}. Nada foi gravado.',
      clean: 'Nenhum problema encontrado. Nada foi gravado.',
      footer:
        'Criado por !creaturegen check. É uma simulação: nada foi alterado nos personagens. Rode de novo para atualizar este folheto.',
      was: 'era {value}',
      columns: {
        attribute: 'Atributo',
        field: 'Campo da criatura',
        value: 'Valor',
        status: 'Observações',
      },
      status: {
        ok: 'novo',
        change: 'muda',
        empty: 'vazio',
        skipped: 'mantido',
        unseen: 'não está nas fichas do jogo',
        formula: 'substitui uma fórmula da ficha',
      },
    },
    prompts: {
      name: 'Nome da criatura',
      handout: 'Nome do folheto',
      template: 'Ficha de partida',
      templateName: 'Nome do seu modelo',
      templateDefault: 'Minha ficha',
    },
    abilities: {
      init: 'Inic',
      fort: 'Fort',
      ref: 'Ref',
      will: 'Von',
      attacks: 'Ataques',
      skills: 'Perícias',
      spells: 'Magias',
      specials: 'Especiais',
      statblock: 'Estatísticas',
      describe: 'Descrever',
    },
    cards: {
      initTitle: '{name}: iniciativa',
      init: 'Iniciativa',
      fortTitle: '{name}: teste de Fortitude',
      refTitle: '{name}: teste de Reflexos',
      willTitle: '{name}: teste de Vontade',
      fort: 'Fort',
      ref: 'Ref',
      will: 'Von',
      attacksTitle: '{name}: ataques',
      meleeTitle: '{name}: corpo a corpo',
      rangedTitle: '{name}: à distância',
      melee: 'Corpo a corpo',
      ranged: 'À distância',
      maneuvers: 'Manobras de combate',
      cmbTitle: '{name}: manobra de combate',
      cmb: 'BMC',
      cmd: 'DMC',
      bab: 'BBA',
      cr: 'ND',
      xp: 'XP',
      perception: 'Percepção',
      attack: 'Ataque',
      damage: 'Dano',
      confirm: 'Confirmar crítico',
      critDamage: 'Dano crítico (×{multi})',
      threat: '(ameaça de crítico)',
      natural1: '(1 natural)',
      touch: 'toque',
      flatFooted: 'desprevenido',
      plus: 'mais',
      for: 'dano',
      or: 'ou',
      skillsTitle: '{name}: perícias',
      skillTitle: '{name}: {skill}',
      noSkills: 'Nenhuma perícia listada.',
      racialModifiers: 'Modificadores raciais',
      abilityChecks: 'Testes de habilidade',
      checkTitle: '{name}: teste de {ability}',
      str: 'For',
      dex: 'Des',
      con: 'Con',
      int: 'Int',
      wis: 'Sab',
      cha: 'Car',
      feats: 'Talentos',
      spellsTitle: '{name}: magias',
      cl: 'NC {cl}',
      concentration: 'Concentração',
      concentrationTitle: '{name}: concentração',
      clCheck: 'Teste de nível de conjurador',
      clCheckTitle: '{name}: teste de nível de conjurador',
      specialsTitle: '{name}: habilidades especiais',
      aura: 'Aura',
      specialAttacks: 'Ataques especiais',
      defensiveAbilities: 'Habilidades defensivas',
      dr: 'RD',
      immune: 'Imune',
      resist: 'Resistência',
      sr: 'RM',
      weaknesses: 'Fraquezas',
      regeneration: 'Regeneração',
      fastHealing: 'Cura acelerada',
      sq: 'QE',
      specialAbilities: 'Habilidades especiais',
      senses: 'Sentidos',
      defense: 'Defesa',
      offense: 'Ofensiva',
      statistics: 'Estatísticas',
      ac: 'CA',
      hp: 'PV',
      saves: 'Testes de resistência',
      speed: 'Deslocamento',
      space: 'Espaço; alcance',
      abilities: 'Habilidades',
      combat: 'Combate',
      languages: 'Idiomas',
    },
    messages: {
      readyHint:
        'Cole um bloco de estatísticas de Pathfinder nas notas do Mestre de um token, selecione o token e digite {command}.',
      legacyState:
        'As configurações deixadas pelo CreatureGen 1.32 foram removidas. Os designs de cartão agora são uma configuração.',
      addedToTurnOrder: 'Adicionados à ordem de turno: {count}.',
      importSummary: 'Criados ou atualizados: {made}. Com falha: {failed}.',
      importSummaryLinked:
        'Criados: {made}. Vinculados a um diário existente: {linked}. Com falha: {failed}.',
      linked: '(vinculado ao diário existente)',
      linkedDiffers:
        'O bloco de estatísticas deste token é diferente do bloco do diário, então ele não foi usado. Para mudar o diário, edite o bloco de estatísticas nas notas do Mestre e atualize-o.',
      updated: '(atualizado)',
      unnamedToken: 'Token sem nome',
      legacyDesign:
        'Os designs de cartão da 1.32 não existem mais. Escolha cartões de ataque completos ou compactos nas configurações: {command}',
      debugGone:
        'O registro de depuração da 1.32 não existe mais. Os problemas são gravados no console do Mod.',
      handoutsRebuilt: 'Os folhetos de Ajuda e do Painel de comandos foram recriados.',
      templateMade:
        'O folheto “{name}” foi criado a partir do modelo {sheet} e escolhido nas configurações. Descomente e altere as linhas que quiser: linhas posteriores substituem as anteriores.',
      templateNotes: [
        'Este modelo parte de um modelo embutido (a linha extends abaixo).',
        'Para mudar para onde vai um valor, copie a linha dele abaixo da linha extends, sem o #, e mude o atributo.',
        'Para deixar um atributo de fora, adicione: skip atributo',
        'Um valor entre aspas é gravado do jeito que está: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Nenhum tamanho encontrado; foi usado {size}.',
      noName: 'Nenhum nome de criatura encontrado.',
      missing: 'Não encontrado no bloco de estatísticas: {field}.',
      profileMissing:
        'O folheto de modelo de ficha de “{name}” não foi encontrado, então só os atributos CGen_ foram gravados.',
      profileLines: 'Linhas do modelo de ficha “{name}” que não foram entendidas: {lines}',
      pressParse:
        'Ficha Pathfinder Community: abra cada novo diário, vá até a aba NPC e clique em “Parse” para preencher a ficha a partir dos campos do bloco de estatísticas. Deixe “Manual Recalc after Parse” marcado: o recálculo da ficha calcula de novo os pontos de vida com metade dos dados e perde o total do bloco de estatísticas.',
    },
    errors: {
      gmOnly: 'Só o Mestre pode usar este comando.',
      unknownCommand: 'Comando desconhecido: {command}',
      unknownCommandHint: 'Digite {command} para ver uma lista de comandos.',
      badSetting: 'Essa configuração ou valor não é válido: {key} {value}',
      badSettingHint: 'Abra as configurações com {command}.',
      selectTokens: 'Selecione um ou mais tokens primeiro.',
      noStatblock: 'Nenhum bloco de estatísticas foi encontrado nas notas do Mestre.',
      noStatblockHandout:
        'Nenhum bloco de estatísticas foi encontrado nas notas nem nas notas do Mestre.',
      noHandout: 'Nenhum folheto se chama “{name}”.',
      noTemplate:
        'Não existe um modelo de ficha embutido chamado “{name}”. Escolha um destes: {sheets}',
      templateExists: 'O folheto “{name}” já existe. Dê outro nome ao seu modelo.',
      handoutName: 'Informe o nome do folheto depois de --from-handout.',
      noPlayer: 'Nenhum jogador se chama “{name}”.',
      notLinked: 'O token não representa um diário.',
      notCreatureGen: 'O diário não foi criado pelo CreatureGen.',
      noCharacter: 'Esse diário não existe mais.',
      notYours: 'Você não controla essa criatura.',
      noCreatureData: 'Este diário não tem dados do CreatureGen 2.',
      noCreatureDataHint: 'Selecione o token dele e digite {command} para recriá-lo.',
      unknownAction: 'Ação de criatura desconhecida: {action}',
      noSuchAttack: 'Esse ataque não está nesta criatura.',
      noFlavour: 'Esta criatura não tem descrição.',
    },
    help: {
      import:
        'Importa o bloco de estatísticas das notas do Mestre de cada token selecionado: cria um diário e configura o token. Sem nada selecionado, mostra o menu.',
      name: 'Dá este nome ao novo diário (só um token).',
      player: 'Cria a criatura para este jogador: ela vai para o diário dele e ele a controla.',
      fromHandout:
        'Importa o bloco de estatísticas de um folheto. Um token selecionado também é configurado para ela.',
      update:
        'Recria os diários dos tokens selecionados a partir dos blocos de estatísticas editados, mantendo o nome, os links e as suas próprias ações de cada diário.',
      menu: 'Mostra o menu.',
      config: 'Mostra as configurações ou altera uma delas.',
      template:
        'Copia um modelo de ficha embutido (pf1-roll20 ou pf1-community) para um folheto que você pode alterar e o escolhe nas configurações.',
      check:
        'Verifica o modelo de ficha sem gravar nada: comparando com os próprios personagens do jogo e, para os tokens selecionados, com os valores que os blocos de estatísticas deles gravariam. O relatório completo vai para o folheto “CreatureGen - Check”.',
      deck: 'Recria os folhetos de Ajuda e do Painel de comandos.',
      help: 'Mostra esta lista.',
      act: 'O que as ações de uma criatura executam. Você não precisa digitar.',
    },
    deck: {
      importTitle: 'Importar',
      importDesc: 'Selecione tokens com um bloco de estatísticas nas notas do Mestre.',
      updateTitle: 'Atualizar',
      updateDesc: 'Selecione tokens cujos blocos de estatísticas do diário você editou.',
      templatesTitle: 'Modelos de ficha',
      templatesDesc:
        'Copie um modelo embutido para alterá-lo, ou verifique o escolhido sem gravar nada.',
      menuTitle: 'Menu e configurações',
      menuDesc: 'O menu, as configurações e a lista de comandos.',
      footer: 'Tudo está explicado no folheto “{help}”.',
    },
    handout: {
      subtitle:
        'De blocos de estatísticas de Pathfinder a tokens prontos para o combate • v{version}',
      intro:
        'O CreatureGen lê um bloco de estatísticas de Pathfinder (primeira edição), cria um diário com os atributos e ações dele e configura o token: nome, pontos de vida, Classe de Armadura, tamanho e visão.',
      quickStart: {
        title: 'Início rápido',
        steps: [
          'Copie um bloco de estatísticas do Archives of Nethys, de um PDF ou do Hero Lab, da linha do nome para baixo.',
          'Coloque um token no mapa, abra as configurações dele e cole o bloco de estatísticas nas notas do Mestre.',
          'Selecione o token e digite !creaturegen.',
          'Use as ações do token: Inic, Fort, Ref, Von, Ataques, Perícias, Magias e Especiais.',
        ],
        shared:
          'Selecione vários tokens para importar todos de uma vez. Os tokens da mesma criatura compartilham um único diário, e cada um mantém seus próprios pontos de vida. Atualizar um diário compartilhado o altera para todos os seus tokens. A configuração “Tokens com o mesmo nome” muda como os diários são compartilhados.',
      },
      statblocks: {
        title: 'Blocos de estatísticas',
        items: [
          'O bloco de estatísticas precisa começar pela linha do nome e o ND (CR), por exemplo “Troll CR 5”. O texto acima da linha do nome é mantido como descrição da criatura.',
          'São lidos os formatos do Archives of Nethys, do d20pfsrd, dos PDFs da Paizo e do Hero Lab, em maiúsculas ou minúsculas (DEFENSE ou Defense).',
          'Linhas quebradas por um PDF ou pelo Hero Lab são unidas de novo.',
          'As notas do Mestre podem ser texto simples, texto formatado ou formatadas como código.',
          'Um bloco de estatísticas também pode vir de um folheto: !creaturegen --from-handout seguido do nome do folheto lê as notas do folheto ou, se não houver, as notas do Mestre.',
        ],
      },
      commands: {
        title: 'Comandos',
        command: 'Comando',
        does: 'O que faz',
      },
      abilities: {
        title: 'As ações da criatura',
        intro:
          'Cada ação é um comando curto do Mod que identifica o diário pelo ID, então renomear o diário não causa problemas. O Mod rola os dados e monta o cartão.',
        items: [
          'Inic rola a iniciativa e adiciona os tokens selecionados à ordem de turno.',
          'Fort, Ref e Von rolam testes de resistência, com os bônus condicionais mostrados abaixo.',
          'Ataques lista cada opção de ataque. Escolher uma rola todos os ataques dela, com dano, ameaças de crítico, rolagens de confirmação e dano crítico.',
          'Perícias lista as perícias e os testes de habilidade, e liga os talentos às regras.',
          'Magias lista cada bloco de magias com links das regras e CDs, com testes de concentração e de nível de conjurador.',
          'Especiais lista auras, ataques especiais, defesas e qualidades, e o texto de cada habilidade especial.',
          'Estatísticas mostra um resumo; Descrever mostra a descrição para todos.',
        ],
      },
      settings: {
        title: 'Configurações',
        setting: 'Configuração',
        default: 'Padrão',
        does: 'O que faz',
        rows: {
          language: 'Idioma dos cartões, dos nomes das ações e dos folhetos.',
          hpBar: 'A barra que mostra os pontos de vida, ou nenhuma.',
          acBar: 'A barra que mostra a Classe de Armadura, ou nenhuma.',
          hitPoints:
            'Usa os pontos de vida do bloco de estatísticas ou rola para cada token, inclusive tokens arrastados do diário depois.',
          playersSeeHp: 'Deixa os jogadores verem a barra de pontos de vida.',
          showName: 'Mostra o nome da criatura embaixo do token.',
          resize: 'Ajusta o tamanho do token pelo espaço ou tamanho da criatura.',
          vision:
            'Dá visão ao token, com visão no escuro a partir dos sentidos dele. Visão na penumbra ajusta o multiplicador de luz dele para 200%, então ele enxerga o dobro da distância com qualquer luz.',
          defaultToken: 'Salva o token como token padrão do diário.',
          shareJournals:
            'Se os tokens da mesma criatura compartilham um único diário. match: quando o nome e o bloco de estatísticas são iguais. name: um diário por nome; o primeiro diário é mantido, e um token com outro bloco de estatísticas é configurado a partir dele. never: um diário para cada token.',
          rollsTo: 'Se as rolagens são sussurradas para o Mestre ou mostradas a todos.',
          cardStyle: 'Cartões de ataque completos ou uma linha por ataque.',
          critConfirm: 'Rola uma confirmação numa ameaça de crítico.',
          links: 'Para onde apontam os links dos nomes de magias, talentos e perícias.',
          profile:
            'Quais campos próprios de uma ficha de personagem preencher também: um modelo embutido ou o seu próprio folheto de modelo.',
          showReadyMessage:
            'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Configurações sempre que o sandbox da API inicia.',
        },
      },
      profiles: {
        title: 'Modelos de ficha',
        intro:
          'O CreatureGen sempre grava os atributos CGen_, que as ações dele usam com qualquer ficha. Um modelo de ficha também preenche os campos próprios de uma ficha de personagem. Escolha um em Modelo de ficha, nas configurações:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): preenche a ficha de PdM diretamente e marca o diário como PdM.',
          'Pathfinder Community (pf1-community): preenche os campos de importação de bloco de estatísticas do PdM. Abra a aba NPC do diário e clique em “Parse” para calcular os totais. O CreatureGen marca “Manual Recalc after Parse”, porque o recálculo da ficha calcula de novo os pontos de vida com metade dos dados e perde o total do bloco de estatísticas. Clicar depois no próprio botão “Recalc” da ficha tem o mesmo efeito.',
        ],
        custom:
          'Para mudar um modelo, ou para preencher outra ficha, crie o seu: clique em Personalizar um modelo de ficha no menu ou digite !creaturegen template pf1-roll20 Minha ficha. Isso cria um folheto chamado “{prefix}” seguido do nome dele. Cada linha é um campo da criatura, um sinal de igual e o atributo da ficha:',
        rules:
          'Adicione |max para gravar o máximo de um atributo. Um valor entre aspas é gravado do jeito que está. “extends” na primeira linha parte de um modelo embutido, e uma linha posterior para o mesmo atributo substitui a anterior. “skip” deixa um atributo de fora. skill:Stealth é o bônus de uma perícia; uma perícia que a criatura não tem não é alterada. Linhas que começam com # são observações.',
        check:
          'Para testar um modelo antes de importar, clique em Verificar o modelo de ficha no menu ou digite !creaturegen check. Não grava nada. Compara o modelo com os atributos dos personagens que o CreatureGen não criou e aponta nomes que nenhum deles tem, campos que a ficha calcula com uma fórmula e um modelo embutido que se encaixe melhor. Selecione tokens antes para ver todos os valores que os blocos de estatísticas deles gravariam e o que uma atualização mudaria.',
        fields: 'Campos da criatura:',
      },
      languages: {
        title: 'Idiomas',
        body: 'Escolha o idioma com {command} <código>.',
        switch: 'Clique em um código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
      },
      upgrading: {
        title: 'Atualizando da 1.32',
        items: [
          'Diários criados pela 1.32 mantêm os atributos CGen_, então as macros que os usam continuam funcionando.',
          'Selecione um token da 1.32 e digite !creaturegen --update para substituir as ações antigas pelas novas. As ações que você mesmo adicionou são mantidas.',
          'As opções antigas ainda funcionam: -name, -player e -help. -set-design e -set-attack agora levam às configurações.',
          'cgen_tmp.js e cgen_confirm.js não são mais necessários: a confirmação de crítico já vem embutida.',
        ],
      },
      troubleshooting: {
        title: 'Solução de problemas',
        items: [
          'Nenhum bloco de estatísticas foi encontrado: as notas do Mestre precisam começar pela linha do nome e o ND da criatura. Verifique se a colagem manteve as quebras de linha.',
          'Falta uma seção nos cartões: o bloco de estatísticas pode usar um título que o CreatureGen não conhece. Selecione o token e execute !creaturegen check para ver o que foi lido.',
          'Os campos próprios da ficha ficam vazios: escolha um modelo de ficha nas configurações e depois atualize o diário com !creaturegen --update. Execute !creaturegen check para comparar o modelo com as fichas do seu jogo.',
          'Os totais da ficha Pathfinder Community estão errados: clique em “Parse” na aba NPC com “Manual Recalc after Parse” marcado.',
        ],
      },
      credits: {
        title: 'Créditos',
        original: 'Escrito por',
        maintainer: 'Versão 2 por',
        fixes: 'Correções posteriores de Dan Power (o prefixo CGen_, 2016) e Riley D. (2017).',
        ogl: 'Os blocos de estatísticas de Pathfinder são Conteúdo de Jogo Aberto sob a Open Game Licence (Licença de Jogo Aberto); Pathfinder é uma marca registrada da Paizo Inc.',
      },
      footer: 'Os botões estão no folheto “{deck}”.',
    },
  };

  var localeRu = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Настройки',
      help: 'CreatureGen - Команды',
      import: 'CreatureGen - Импорт',
    },
    ready: {
      body: 'CreatureGen {version} готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
    menu: {
      intro:
        'Вставьте блок характеристик Pathfinder в заметки мастера у токена, выделите токен и импортируйте его.',
      version: 'Версия {version}',
      settingsTitle: 'Настройки и справка',
    },
    sections: {
      general: 'Общие',
      token: 'Токены',
      cards: 'Броски и карточки',
    },
    settings: {
      language: 'Язык',
      hpBar: 'Полоса хитов',
      acBar: 'Полоса КД',
      hitPoints: 'Хиты',
      playersSeeHp: 'Игроки видят хиты',
      showName: 'Показывать имя токена',
      resize: 'Токены по размеру существа',
      vision: 'Давать токенам зрение',
      defaultToken: 'Задавать токен по умолчанию',
      shareJournals: 'Токены с одним именем',
      rollsTo: 'Кому видны броски',
      cardStyle: 'Карточки атак',
      critConfirm: 'Бросать подтверждение крита',
      links: 'Ссылки на правила',
      profile: 'Шаблон листа',
      showReadyMessage: 'Сообщение о готовности',
    },
    choices: {
      bar: {
        bar: 'Полоса {bar}',
        none: 'Нет',
      },
      hitPoints: {
        average: 'Среднее (как написано)',
        roll: 'Бросок для каждого токена',
      },
      shareJournals: {
        match: 'Общий, если блок характеристик совпадает',
        name: 'Один журнал на имя',
        never: 'Журнал для каждого токена',
      },
      rollsTo: {
        gm: 'Мастеру',
        public: 'Всем',
      },
      cardStyle: {
        full: 'Полные',
        compact: 'Компактные',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Выкл',
      },
      profile: {
        none: 'Нет (только атрибуты CGen_)',
        custom: '{name} (раздаточный материал)',
      },
    },
    buttons: {
      on: 'Вкл',
      off: 'Выкл',
      menu: 'Меню',
      back: 'Назад',
      settings: 'Настройки',
      help: 'Команды',
      helpHandout: 'Раздаточный материал справки',
      importSelected: 'Импорт выделенных токенов',
      copyTemplate: 'Настроить шаблон листа',
      check: 'Проверить шаблон листа',
      checkReport: 'Полный отчёт',
      importNamed: 'Импорт с именем',
      importHandout: 'Импорт из раздаточного материала',
      update: 'Обновить выделенные журналы',
      showPlayers: 'Показать игрокам',
      hideReady: 'Скрыть при загрузке',
    },
    check: {
      title: 'Проверка шаблона листа',
      noTemplate:
        'Шаблон листа не выбран, поэтому записываются только атрибуты CGen_. Они работают с любым листом.',
      template: 'Шаблон: {name} (атрибутов: {count}).',
      missing:
        'Раздаточный материал шаблона «{name}» отсутствует, поэтому при импорте записываются только атрибуты CGen_. Выберите другой шаблон или создайте раздаточный материал заново.',
      sheets: 'Сравнение с персонажами, созданными не CreatureGen: {count}.',
      found: 'Эти персонажи используют лист {names}.',
      wrongSheet:
        'Этот шаблон предназначен для листа {name}, но персонажи игры используют лист {found}. Выберите шаблон {found} ({key}) или основанный на нём.',
      couldUse:
        'Чтобы заполнять их лист вместе с атрибутами CGen_, выберите шаблон {name} ({key}).',
      noSheets:
        'Сравнивать не с кем: других персонажей нет. Создайте одного персонажа со своим листом (НИП, если в листе он есть), откройте его один раз и проверьте снова.',
      share: '{share}% атрибутов шаблона есть у этих персонажей.',
      unseen:
        'Атрибутов, которых нет ни у одного из этих персонажей: {count} — {names}. Лист создаёт некоторые атрибуты только при первом использовании поля, но проверьте их на опечатки или имена из другого листа.',
      formulas: 'В этих атрибутах формула листа, и записанное значение её заменит: {names}.',
      suggest:
        'Шаблон {name} ({key}) лучше подходит к листам этой игры: там есть {share}% его атрибутов.',
      selectHint:
        'Выделите токены с блоками характеристик, чтобы увидеть, что запишет каждый. Проверка ничего не записывает.',
      values: 'значений: {count}',
      noValues: 'блок характеристик прочитан; были бы записаны только атрибуты CGen_',
      empty: 'пустых: {count} (нет в блоке характеристик)',
      wouldMake: 'импорт создал бы журнал',
      wouldJoin: 'импорт связал бы его с журналом {name}',
      wouldJoinDiffers:
        'импорт связал бы его с журналом {name}, блок характеристик которого отличается',
      moreTokens: 'И ещё токенов: {count}. Смотрите полный отчёт.',
      skipped: 'отсутствующих у существа навыков не тронуто: {count}',
      changes: 'обновление изменило бы: {count}',
      sections: {
        problems: 'Обратить внимание ({count})',
        template: 'Шаблон',
        sheets: 'Листы игры',
        tokens: 'Выделенные токены (пробный прогон)',
      },
      more: 'и ещё {count}',
      problems: 'На что обратить внимание: {count}. Ничего не записано.',
      clean: 'Проблем не найдено. Ничего не записано.',
      footer:
        'Создано командой !creaturegen check. Это пробный прогон: в персонажах ничего не изменено. Запустите снова, чтобы обновить этот раздаточный материал.',
      was: 'было {value}',
      columns: {
        attribute: 'Атрибут',
        field: 'Поле существа',
        value: 'Значение',
        status: 'Примечания',
      },
      status: {
        ok: 'новое',
        change: 'изменится',
        empty: 'пусто',
        skipped: 'не тронуто',
        unseen: 'нет в листах игры',
        formula: 'заменит формулу листа',
      },
    },
    prompts: {
      name: 'Имя существа',
      handout: 'Название раздаточного материала',
      template: 'Исходный лист',
      templateName: 'Название вашего шаблона',
      templateDefault: 'Мой лист',
    },
    abilities: {
      init: 'Иниц',
      fort: 'Стойк',
      ref: 'Реак',
      will: 'Воля',
      attacks: 'Атаки',
      skills: 'Навыки',
      spells: 'Заклинания',
      specials: 'Особое',
      statblock: 'Статблок',
      describe: 'Описание',
    },
    cards: {
      initTitle: '{name}: инициатива',
      init: 'Инициатива',
      fortTitle: '{name}: спасбросок Стойкости',
      refTitle: '{name}: спасбросок Реакции',
      willTitle: '{name}: спасбросок Воли',
      fort: 'Стойк',
      ref: 'Реак',
      will: 'Воля',
      attacksTitle: '{name}: атаки',
      meleeTitle: '{name}: ближний бой',
      rangedTitle: '{name}: дальний бой',
      melee: 'Ближний бой',
      ranged: 'Дальний бой',
      maneuvers: 'Боевые манёвры',
      cmbTitle: '{name}: боевой манёвр',
      cmb: 'БМ',
      cmd: 'ЗБМ',
      bab: 'ББА',
      cr: 'ПО',
      xp: 'Опыт',
      perception: 'Внимательность',
      attack: 'Атака',
      damage: 'Урон',
      confirm: 'Подтверждение крита',
      critDamage: 'Критический урон (×{multi})',
      threat: '(угроза крита)',
      natural1: '(выпала 1)',
      touch: 'касание',
      flatFooted: 'застигнутый врасплох',
      plus: 'плюс',
      for: 'урон',
      or: 'или',
      skillsTitle: '{name}: навыки',
      skillTitle: '{name}: {skill}',
      noSkills: 'Навыки не указаны.',
      racialModifiers: 'Расовые модификаторы',
      abilityChecks: 'Проверки характеристик',
      checkTitle: '{name}: проверка {ability}',
      str: 'Сил',
      dex: 'Лов',
      con: 'Тел',
      int: 'Инт',
      wis: 'Мдр',
      cha: 'Хар',
      feats: 'Черты',
      spellsTitle: '{name}: заклинания',
      cl: 'УЗ {cl}',
      concentration: 'Концентрация',
      concentrationTitle: '{name}: концентрация',
      clCheck: 'Проверка уровня заклинателя',
      clCheckTitle: '{name}: проверка уровня заклинателя',
      specialsTitle: '{name}: особые способности',
      aura: 'Аура',
      specialAttacks: 'Особые атаки',
      defensiveAbilities: 'Защитные способности',
      dr: 'СУ',
      immune: 'Иммунитет',
      resist: 'Сопротивление',
      sr: 'СМ',
      weaknesses: 'Уязвимости',
      regeneration: 'Регенерация',
      fastHealing: 'Быстрое лечение',
      sq: 'ОК',
      specialAbilities: 'Особые способности',
      senses: 'Чувства',
      defense: 'Защита',
      offense: 'Нападение',
      statistics: 'Параметры',
      ac: 'КД',
      hp: 'хиты',
      saves: 'Спасброски',
      speed: 'Скорость',
      space: 'Пространство; досягаемость',
      abilities: 'Характеристики',
      combat: 'Бой',
      languages: 'Языки',
    },
    messages: {
      readyHint:
        'Вставьте блок характеристик Pathfinder в заметки мастера у токена, выделите токен и введите {command}.',
      legacyState:
        'Настройки, оставшиеся от CreatureGen 1.32, удалены. Оформление карточек теперь задаётся в настройках.',
      addedToTurnOrder: 'Добавлено в порядок ходов: {count}.',
      importSummary: 'Создано или обновлено: {made}. Не удалось: {failed}.',
      importSummaryLinked:
        'Создано: {made}. Связано с уже существующим журналом: {linked}. Не удалось: {failed}.',
      linked: '(связан с уже существующим журналом)',
      linkedDiffers:
        'Блок характеристик этого токена отличается от блока характеристик журнала, поэтому он не использован. Чтобы изменить журнал, отредактируйте блок характеристик в его заметках мастера и обновите журнал.',
      updated: '(обновлено)',
      unnamedToken: 'Безымянный токен',
      legacyDesign:
        'Оформления карточек из 1.32 больше нет. Выберите полные или компактные карточки атак в настройках: {command}',
      debugGone: 'Журнала отладки из 1.32 больше нет. Проблемы записываются в консоль Mod.',
      handoutsRebuilt: 'Раздаточные материалы справки и панели команд пересозданы.',
      templateMade:
        'Создан раздаточный материал «{name}» на основе шаблона {sheet}, и он выбран в настройках. Раскомментируйте и измените нужные строки: более поздние строки заменяют более ранние.',
      templateNotes: [
        'Этот шаблон основан на встроенном (строка extends ниже).',
        'Чтобы изменить, куда идёт значение, скопируйте его строку ниже строки extends без # и измените атрибут.',
        'Чтобы пропустить атрибут, добавьте: skip атрибут',
        'Значение в кавычках записывается как есть: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Размер не найден; использован {size}.',
      noName: 'Имя существа не найдено.',
      missing: 'Не найдено в блоке характеристик: {field}.',
      profileMissing:
        'Раздаточный материал шаблона листа для «{name}» не найден, поэтому записаны только атрибуты CGen_.',
      profileLines: 'Непонятые строки в шаблоне листа «{name}»: {lines}',
      pressParse:
        'Лист Pathfinder Community: откройте каждый новый журнал, перейдите на вкладку NPC и нажмите «Parse», чтобы заполнить лист из полей блока характеристик. Оставьте флажок «Manual Recalc after Parse»: пересчёт листа заново считает хиты по половине костей и теряет итог из блока характеристик.',
    },
    errors: {
      gmOnly: 'Эту команду может использовать только мастер.',
      unknownCommand: 'Неизвестная команда: {command}',
      unknownCommandHint: 'Введите {command}, чтобы увидеть список команд.',
      badSetting: 'Недопустимая настройка или значение: {key} {value}',
      badSettingHint: 'Откройте настройки командой {command}.',
      selectTokens: 'Сначала выделите один или несколько токенов.',
      noStatblock: 'В заметках мастера не найден блок характеристик.',
      noStatblockHandout: 'Ни в заметках, ни в заметках мастера не найден блок характеристик.',
      noHandout: 'Раздаточного материала с названием «{name}» нет.',
      noTemplate: 'Встроенного шаблона листа «{name}» нет. Выберите один из: {sheets}',
      templateExists:
        'Раздаточный материал «{name}» уже существует. Дайте шаблону другое название.',
      handoutName: 'Укажите название раздаточного материала после --from-handout.',
      noPlayer: 'Игрока с именем «{name}» нет.',
      notLinked: 'Токен не представляет ни один журнал.',
      notCreatureGen: 'Этот журнал создан не CreatureGen.',
      noCharacter: 'Этого журнала больше нет.',
      notYours: 'Вы не управляете этим существом.',
      noCreatureData: 'В этом журнале нет данных CreatureGen 2.',
      noCreatureDataHint: 'Выделите его токен и введите {command}, чтобы пересоздать журнал.',
      unknownAction: 'Неизвестное действие существа: {action}',
      noSuchAttack: 'У этого существа нет такой атаки.',
      noFlavour: 'У этого существа нет описания.',
    },
    help: {
      import:
        'Импортирует блок характеристик из заметок мастера каждого выделенного токена: создаёт журнал и настраивает токен. Если ничего не выделено, показывает меню.',
      name: 'Даёт новому журналу это имя (только для одного токена).',
      player: 'Создаёт существо для этого игрока: оно попадает в его журнал, и он им управляет.',
      fromHandout:
        'Импортирует блок характеристик из раздаточного материала. Выделенный токен тоже настраивается для него.',
      update:
        'Пересоздаёт журналы выделенных токенов по отредактированным блокам характеристик, сохраняя имя каждого журнала, ссылки и ваши собственные способности.',
      menu: 'Показывает меню.',
      config: 'Показывает настройки или меняет одну из них.',
      template:
        'Копирует встроенный шаблон листа (pf1-roll20 или pf1-community) в раздаточный материал, который можно менять, и выбирает его в настройках.',
      check:
        'Проверяет шаблон листа, ничего не записывая: по собственным персонажам игры и, для выделенных токенов, по значениям, которые записали бы их блоки характеристик. Полный отчёт попадает в раздаточный материал «CreatureGen - Check».',
      deck: 'Пересоздаёт раздаточные материалы справки и панели команд.',
      help: 'Показывает этот список.',
      act: 'То, что запускают способности существа. Вводить вручную не нужно.',
    },
    deck: {
      importTitle: 'Импорт',
      importDesc: 'Выделите токены с блоком характеристик в заметках мастера.',
      updateTitle: 'Обновление',
      updateDesc: 'Выделите токены, у журналов которых вы отредактировали блоки характеристик.',
      templatesTitle: 'Шаблоны листа',
      templatesDesc:
        'Скопируйте встроенный шаблон, чтобы изменить его, или проверьте выбранный, ничего не записывая.',
      menuTitle: 'Меню и настройки',
      menuDesc: 'Меню, настройки и список команд.',
      footer: 'Всё объясняется в раздаточном материале «{help}».',
    },
    handout: {
      subtitle: 'Блоки характеристик Pathfinder в готовые к бою токены • v{version}',
      intro:
        'CreatureGen читает блок характеристик Pathfinder (первой редакции), создаёт журнал с его атрибутами и способностями и настраивает токен: имя, хиты, КД, размер и зрение.',
      quickStart: {
        title: 'Быстрый старт',
        steps: [
          'Скопируйте блок характеристик из Archives of Nethys, PDF или Hero Lab, начиная со строки с именем.',
          'Поместите токен на карту, откройте его настройки и вставьте блок характеристик в заметки мастера.',
          'Выделите токен и введите !creaturegen.',
          'Используйте способности токена: Иниц, Стойк, Реак, Воля, Атаки, Навыки, Заклинания и Особое.',
        ],
        shared:
          'Выделите несколько токенов, чтобы импортировать их все сразу. Токены одного существа используют общий журнал, и у каждого остаются свои хиты. Обновление общего журнала меняет его для всех его токенов. Пункт Токены с одним именем в настройках задаёт, как журналы становятся общими.',
      },
      statblocks: {
        title: 'Блоки характеристик',
        items: [
          'Блок характеристик должен начинаться со строки с именем и показателем опасности (CR), например «Troll CR 5». Текст над строкой с именем сохраняется как описание существа.',
          'Читаются форматы Archives of Nethys, d20pfsrd, PDF от Paizo и Hero Lab, в любом регистре (DEFENSE или Defense).',
          'Строки, разорванные PDF или Hero Lab, снова соединяются.',
          'Заметки мастера могут быть обычным текстом, форматированным текстом или оформлены как код.',
          'Блок характеристик можно взять и из раздаточного материала: !creaturegen --from-handout и его название читает его заметки, а если их нет — его заметки мастера.',
        ],
      },
      commands: {
        title: 'Команды',
        command: 'Команда',
        does: 'Что делает',
      },
      abilities: {
        title: 'Способности существа',
        intro:
          'Каждая способность — короткая команда Mod, которая указывает журнал по его ID, так что журнал можно спокойно переименовывать. Mod бросает кости и рисует карточку.',
        items: [
          'Иниц бросает инициативу и добавляет выделенные токены в порядок ходов.',
          'Стойк, Реак и Воля бросают спасброски и показывают ниже условные бонусы, если они есть.',
          'Атаки перечисляет варианты атаки. Выбор варианта бросает все его атаки: урон, угрозы крита, броски подтверждения и критический урон.',
          'Навыки перечисляет навыки и проверки характеристик и связывает черты с правилами.',
          'Заклинания перечисляет каждый блок заклинаний со ссылками на правила и СЛ, с проверками концентрации и уровня заклинателя.',
          'Особое перечисляет ауры, особые атаки, защиты и качества, а также текст каждой особой способности.',
          'Статблок показывает сводку; Описание показывает описание всем.',
        ],
      },
      settings: {
        title: 'Настройки',
        setting: 'Настройка',
        default: 'По умолчанию',
        does: 'Что делает',
        rows: {
          language: 'Язык карточек, названий способностей и раздаточных материалов.',
          hpBar: 'Полоса, показывающая хиты, или никакая.',
          acBar: 'Полоса, показывающая КД, или никакая.',
          hitPoints:
            'Брать хиты из блока характеристик или бросать их для каждого токена, включая токены, позже перетащенные из журнала.',
          playersSeeHp: 'Позволяет игрокам видеть полосу хитов.',
          showName: 'Показывает имя существа под его токеном.',
          resize: 'Задаёт размер токена по пространству или размеру существа.',
          vision:
            'Даёт токену зрение, с тёмным зрением из его чувств. Сумеречное зрение ставит его множитель света на 200%, и он видит вдвое дальше при любом свете.',
          defaultToken: 'Сохраняет токен как токен журнала по умолчанию.',
          shareJournals:
            'Используют ли токены одного существа общий журнал. match: когда совпадают имя и блок характеристик. name: один журнал на имя; первый журнал сохраняется, а токен с другим блоком характеристик настраивается по нему. never: журнал для каждого токена.',
          rollsTo: 'Шепчутся ли броски мастеру или показываются всем.',
          cardStyle: 'Полные карточки атак или одна строка на атаку.',
          critConfirm: 'Бросает подтверждение при угрозе крита.',
          links: 'Куда ведут ссылки с названий заклинаний, черт и навыков.',
          profile:
            'Какие собственные поля листа персонажа заполнять дополнительно: встроенный шаблон или ваш раздаточный материал шаблона.',
          showReadyMessage:
            'При каждом запуске песочницы API шепчет мастеру короткую карточку с кнопками Меню, Справка и Настройки.',
        },
      },
      profiles: {
        title: 'Шаблоны листов',
        intro:
          'CreatureGen всегда записывает свои атрибуты CGen_, которые его способности используют с любым листом. Шаблон листа дополнительно заполняет собственные поля листа персонажа. Выберите его в пункте Шаблон листа в настройках:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): заполняет лист НИП напрямую и помечает журнал как НИП.',
          'Pathfinder Community (pf1-community): заполняет поля импорта блока характеристик НИП. Откройте вкладку NPC журнала и нажмите «Parse», чтобы рассчитать итоги. CreatureGen ставит флажок «Manual Recalc after Parse», потому что пересчёт листа заново считает хиты по половине костей и теряет итог из блока характеристик. Если позже нажать собственную кнопку «Recalc» листа, произойдёт то же самое.',
        ],
        custom:
          'Чтобы изменить шаблон или заполнять другой лист, создайте свой: нажмите Настроить шаблон листа в меню или введите !creaturegen template pf1-roll20 Мой лист. Будет создан раздаточный материал с названием «{prefix}» и именем шаблона. Каждая строка — это поле существа, знак равенства и атрибут листа:',
        rules:
          'Добавьте |max, чтобы записать максимум атрибута. Значение в кавычках записывается как есть. «extends» в первой строке берёт за основу встроенный шаблон, а более поздняя строка для того же атрибута заменяет более раннюю. «skip» пропускает атрибут. skill:Stealth — бонус одного навыка; навык, которого у существа нет, остаётся нетронутым. Строки, начинающиеся с #, — примечания.',
        check:
          'Чтобы проверить шаблон до импорта, нажмите Проверить шаблон листа в меню или введите !creaturegen check. Проверка ничего не записывает. Она сравнивает шаблон с атрибутами персонажей, созданных не CreatureGen, и указывает имена, которых нет ни у кого из них, поля, которые лист рассчитывает формулой, и встроенный шаблон, который подходит лучше. Сначала выделите токены, чтобы увидеть все значения, которые запишут их блоки характеристик, и что изменит обновление.',
        fields: 'Поля существа:',
      },
      languages: {
        title: 'Языки',
        body: 'Выберите язык командой {command} <code>.',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
        colCode: 'Код',
        colName: 'Язык',
        colNative: 'Родное название',
      },
      upgrading: {
        title: 'Переход с 1.32',
        items: [
          'Журналы, созданные 1.32, сохраняют свои атрибуты CGen_, поэтому макросы, которые их используют, продолжают работать.',
          'Выделите токен из 1.32 и введите !creaturegen --update, чтобы заменить его старые способности новыми. Способности, добавленные вами, сохраняются.',
          'Старые параметры по-прежнему работают: -name, -player и -help. -set-design и -set-attack теперь ведут к настройкам.',
          'cgen_tmp.js и cgen_confirm.js больше не нужны: подтверждение крита встроено.',
        ],
      },
      troubleshooting: {
        title: 'Устранение неполадок',
        items: [
          'Блок характеристик не найден: заметки мастера должны начинаться со строки с именем существа и его показателем опасности (CR). Проверьте, сохранились ли при вставке переносы строк.',
          'На карточках не хватает раздела: возможно, в блоке характеристик есть заголовок, которого CreatureGen не знает. Выделите токен и выполните !creaturegen check, чтобы увидеть, что было прочитано.',
          'Собственные поля листа остаются пустыми: выберите шаблон листа в настройках, затем обновите журнал командой !creaturegen --update. Выполните !creaturegen check, чтобы сравнить шаблон с листами вашей игры.',
          'Итоги на листе Pathfinder Community неверны: нажмите «Parse» на вкладке NPC с отмеченным флажком «Manual Recalc after Parse».',
        ],
      },
      credits: {
        title: 'Авторы',
        original: 'Автор',
        maintainer: 'Версия 2:',
        fixes: 'Последующие исправления: Dan Power (префикс CGen_, 2016) и Riley D. (2017).',
        ogl: 'Блоки характеристик Pathfinder — открытый игровой контент по лицензии Open Game Licence (Открытая игровая лицензия); Pathfinder — товарный знак Paizo Inc.',
      },
      footer: 'Кнопки находятся в раздаточном материале «{deck}».',
    },
  };

  var localeEs = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Ajustes',
      help: 'CreatureGen - Comandos',
      import: 'CreatureGen - Importar',
    },
    ready: {
      body: 'CreatureGen {version} está listo.',
      hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
    },
    menu: {
      intro:
        'Pega un bloque de estadísticas de Pathfinder en las notas del DJ de una ficha, selecciona la ficha e impórtala.',
      version: 'Versión {version}',
      settingsTitle: 'Ajustes y ayuda',
    },
    sections: {
      general: 'General',
      token: 'Fichas',
      cards: 'Tiradas y tarjetas',
    },
    settings: {
      language: 'Idioma',
      hpBar: 'Barra de puntos de golpe',
      acBar: 'Barra de Clase de Armadura',
      hitPoints: 'Puntos de golpe',
      playersSeeHp: 'Los jugadores ven los puntos de golpe',
      showName: 'Mostrar el nombre de la ficha',
      resize: 'Ajustar las fichas al tamaño de la criatura',
      vision: 'Dar visión a las fichas',
      defaultToken: 'Fijar la ficha predeterminada',
      shareJournals: 'Fichas con el mismo nombre',
      rollsTo: 'Las tiradas van a',
      cardStyle: 'Tarjetas de ataque',
      critConfirm: 'Tirar confirmaciones de crítico',
      links: 'Enlaces a reglas',
      profile: 'Plantilla de hoja',
      showReadyMessage: 'Mostrar el mensaje de listo al cargar',
    },
    choices: {
      bar: {
        bar: 'Barra {bar}',
        none: 'Ninguna',
      },
      hitPoints: {
        average: 'Media (como está escrito)',
        roll: 'Tirar para cada ficha',
      },
      shareJournals: {
        match: 'Compartir si el bloque coincide',
        name: 'Una entrada por nombre',
        never: 'Una entrada para cada ficha',
      },
      rollsTo: {
        gm: 'El DJ',
        public: 'Todos',
      },
      cardStyle: {
        full: 'Completas',
        compact: 'Compactas',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Desactivados',
      },
      profile: {
        none: 'Ninguna (solo atributos CGen_)',
        custom: '{name} (documento)',
      },
    },
    buttons: {
      on: 'Sí',
      off: 'No',
      menu: 'Menú',
      back: 'Atrás',
      settings: 'Ajustes',
      help: 'Comandos',
      helpHandout: 'Documento de ayuda',
      importSelected: 'Importar fichas seleccionadas',
      copyTemplate: 'Personalizar una plantilla de hoja',
      check: 'Comprobar la plantilla de hoja',
      checkReport: 'Informe completo',
      importNamed: 'Importar con un nombre',
      importHandout: 'Importar desde un documento',
      update: 'Actualizar entradas seleccionadas',
      showPlayers: 'Mostrar a los jugadores',
      hideReady: 'Ocultar al cargar',
    },
    check: {
      title: 'Comprobación de la plantilla de hoja',
      noTemplate:
        'No hay ninguna plantilla de hoja elegida, así que solo se escriben los atributos CGen_. Funcionan con cualquier hoja.',
      template: 'Plantilla: {name} ({count} atributos).',
      missing:
        'Falta el documento de plantilla «{name}», así que las importaciones solo escriben los atributos CGen_. Elige otra plantilla o vuelve a crear el documento.',
      sheets: 'Comparada con {count} personajes que no creó CreatureGen.',
      found: 'Esos personajes usan la hoja {names}.',
      wrongSheet:
        'Esta plantilla es para la hoja {name}, pero los personajes de la partida usan la hoja {found}. Elige la plantilla {found} ({key}) u otra basada en ella.',
      couldUse:
        'Para rellenar también su hoja, además de los atributos CGen_, elige la plantilla {name} ({key}).',
      noSheets:
        'No hay otros personajes con los que comparar. Crea un personaje con tu hoja (un PNJ si la hoja lo permite), ábrelo una vez y vuelve a comprobar.',
      share: 'El {share} % de los atributos de la plantilla están en esos personajes.',
      unseen:
        '{count} atributos no están en ninguno de esos personajes: {names}. Una hoja crea algunos atributos solo cuando su campo se usa por primera vez, pero revisa si hay erratas o nombres de otra hoja.',
      formulas:
        'Estos atributos contienen una fórmula de la hoja, que un valor escrito sustituye: {names}.',
      suggest:
        'La plantilla {name} ({key}) encaja mejor con las hojas de esta partida: el {share} % de sus atributos están en ellas.',
      selectHint:
        'Selecciona fichas con bloques de estadísticas para ver qué escribiría cada una. Una comprobación no escribe nada.',
      values: '{count} valores',
      noValues: 'bloque de estadísticas leído; solo se escribirían los atributos CGen_',
      empty: '{count} vacíos (no están en el bloque de estadísticas)',
      wouldMake: 'una importación crearía una entrada del diario',
      wouldJoin: 'una importación la vincularía a la entrada {name}',
      wouldJoinDiffers:
        'una importación la vincularía a la entrada {name}, cuyo bloque de estadísticas es distinto',
      moreTokens: 'Y {count} fichas más: consulta el informe completo.',
      skipped: '{count} habilidades que no tiene, sin tocar',
      changes: 'una actualización cambiaría {count}',
      sections: {
        problems: 'Para revisar ({count})',
        template: 'Plantilla',
        sheets: 'Las hojas de la partida',
        tokens: 'Fichas seleccionadas (simulación)',
      },
      more: 'y {count} más',
      problems: 'Cosas que revisar: {count}. No se ha escrito nada.',
      clean: 'No se han encontrado problemas. No se ha escrito nada.',
      footer:
        'Creado por !creaturegen check. Es una simulación: no se ha cambiado nada en los personajes. Vuelve a ejecutarlo para actualizar este documento.',
      was: 'antes {value}',
      columns: {
        attribute: 'Atributo',
        field: 'Campo de la criatura',
        value: 'Valor',
        status: 'Notas',
      },
      status: {
        ok: 'nuevo',
        change: 'cambia',
        empty: 'vacío',
        skipped: 'sin tocar',
        unseen: 'no está en las hojas de la partida',
        formula: 'sustituye una fórmula de la hoja',
      },
    },
    prompts: {
      name: 'Nombre de la criatura',
      handout: 'Nombre del documento',
      template: 'Hoja de partida',
      templateName: 'Nombre de tu plantilla',
      templateDefault: 'Mi hoja',
    },
    abilities: {
      init: 'Inic',
      fort: 'Fort',
      ref: 'Ref',
      will: 'Vol',
      attacks: 'Ataques',
      skills: 'Habilidades',
      spells: 'Conjuros',
      specials: 'Especiales',
      statblock: 'Estadísticas',
      describe: 'Describir',
    },
    cards: {
      initTitle: '{name}: iniciativa',
      init: 'Iniciativa',
      fortTitle: '{name}: salvación de Fortaleza',
      refTitle: '{name}: salvación de Reflejos',
      willTitle: '{name}: salvación de Voluntad',
      fort: 'Fort',
      ref: 'Ref',
      will: 'Vol',
      attacksTitle: '{name}: ataques',
      meleeTitle: '{name}: cuerpo a cuerpo',
      rangedTitle: '{name}: a distancia',
      melee: 'Cuerpo a cuerpo',
      ranged: 'A distancia',
      maneuvers: 'Maniobras de combate',
      cmbTitle: '{name}: maniobra de combate',
      cmb: 'BMC',
      cmd: 'DMC',
      bab: 'BAB',
      cr: 'VD',
      xp: 'PX',
      perception: 'Percepción',
      attack: 'Ataque',
      damage: 'Daño',
      confirm: 'Confirmar crítico',
      critDamage: 'Daño crítico (×{multi})',
      threat: '(amenaza de crítico)',
      natural1: '(1 natural)',
      touch: 'toque',
      flatFooted: 'desprevenido',
      plus: 'más',
      for: 'daño',
      or: 'o',
      skillsTitle: '{name}: habilidades',
      skillTitle: '{name}: {skill}',
      noSkills: 'No hay habilidades en la lista.',
      racialModifiers: 'Modificadores raciales',
      abilityChecks: 'Pruebas de característica',
      checkTitle: '{name}: prueba de {ability}',
      str: 'Fue',
      dex: 'Des',
      con: 'Con',
      int: 'Int',
      wis: 'Sab',
      cha: 'Car',
      feats: 'Dotes',
      spellsTitle: '{name}: conjuros',
      cl: 'NL {cl}',
      concentration: 'Concentración',
      concentrationTitle: '{name}: concentración',
      clCheck: 'Prueba de nivel de lanzador',
      clCheckTitle: '{name}: prueba de nivel de lanzador',
      specialsTitle: '{name}: aptitudes especiales',
      aura: 'Aura',
      specialAttacks: 'Ataques especiales',
      defensiveAbilities: 'Aptitudes defensivas',
      dr: 'RD',
      immune: 'Inmune',
      resist: 'Resistencia',
      sr: 'RC',
      weaknesses: 'Debilidades',
      regeneration: 'Regeneración',
      fastHealing: 'Curación rápida',
      sq: 'CE',
      specialAbilities: 'Aptitudes especiales',
      senses: 'Sentidos',
      defense: 'Defensa',
      offense: 'Ofensiva',
      statistics: 'Estadísticas',
      ac: 'CA',
      hp: 'pg',
      saves: 'Tiradas de salvación',
      speed: 'Velocidad',
      space: 'Espacio; alcance',
      abilities: 'Características',
      combat: 'Combate',
      languages: 'Idiomas',
    },
    messages: {
      readyHint:
        'Pega un bloque de estadísticas de Pathfinder en las notas del DJ de una ficha, selecciona la ficha y escribe {command}.',
      legacyState:
        'Se han eliminado los ajustes que dejó CreatureGen 1.32. Los diseños de tarjeta ahora son un ajuste.',
      addedToTurnOrder: 'Añadidas al orden de turno: {count}.',
      importSummary: 'Creadas o actualizadas: {made}. Fallidas: {failed}.',
      importSummaryLinked:
        'Creadas: {made}. Vinculadas a una entrada existente: {linked}. Fallidas: {failed}.',
      linked: '(vinculada a la entrada existente)',
      linkedDiffers:
        'El bloque de estadísticas de esta ficha es distinto del de la entrada del diario, así que no se ha usado. Para cambiar la entrada, edita el bloque de estadísticas en sus notas del DJ y actualízala.',
      updated: '(actualizada)',
      unnamedToken: 'Ficha sin nombre',
      legacyDesign:
        'Los diseños de tarjeta de 1.32 ya no existen. Elige tarjetas de ataque completas o compactas en los ajustes: {command}',
      debugGone:
        'El registro de depuración de 1.32 ya no existe. Los problemas se escriben en la consola de Mod.',
      handoutsRebuilt: 'Se han rehecho los documentos de Ayuda y del Panel de comandos.',
      templateMade:
        'Se ha creado el documento «{name}» a partir de la plantilla {sheet} y se ha elegido en los ajustes. Quita el comentario de las líneas que quieras y cámbialas: las líneas posteriores sustituyen a las anteriores.',
      templateNotes: [
        'Esta plantilla parte de una integrada (la línea extends de abajo).',
        'Para cambiar adónde va un valor, copia su línea debajo de la línea extends sin el # y cambia el atributo.',
        'Para omitir un atributo, añade: skip atributo',
        'Un valor entre comillas se escribe tal cual: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'No se ha encontrado el tamaño; se ha usado {size}.',
      noName: 'No se ha encontrado el nombre de la criatura.',
      missing: 'No está en el bloque de estadísticas: {field}.',
      profileMissing:
        'No se ha encontrado el documento de plantilla de hoja de «{name}», así que solo se han escrito los atributos CGen_.',
      profileLines: 'Líneas de la plantilla de hoja «{name}» que no se han entendido: {lines}',
      pressParse:
        'Hoja Pathfinder Community: abre cada entrada nueva del diario, ve a su pestaña NPC y pulsa «Parse» para rellenar la hoja con los campos del bloque de estadísticas. Deja marcada la casilla «Manual Recalc after Parse»: el recálculo de la hoja vuelve a calcular los puntos de golpe con la mitad de los dados y pierde el total del bloque de estadísticas.',
    },
    errors: {
      gmOnly: 'Solo el DJ puede usar este comando.',
      unknownCommand: 'Comando desconocido: {command}',
      unknownCommandHint: 'Escribe {command} para ver una lista de comandos.',
      badSetting: 'Ese ajuste o valor no es válido: {key} {value}',
      badSettingHint: 'Abre los ajustes con {command}.',
      selectTokens: 'Selecciona primero una o más fichas.',
      noStatblock: 'No se ha encontrado ningún bloque de estadísticas en sus notas del DJ.',
      noStatblockHandout:
        'No se ha encontrado ningún bloque de estadísticas en sus notas ni en sus notas del DJ.',
      noHandout: 'No hay ningún documento llamado «{name}».',
      noTemplate:
        'No hay ninguna plantilla de hoja integrada llamada «{name}». Elige una de estas: {sheets}',
      templateExists: 'El documento «{name}» ya existe. Dale otro nombre a tu plantilla.',
      handoutName: 'Indica el nombre del documento después de --from-handout.',
      noPlayer: 'No hay ningún jugador llamado «{name}».',
      notLinked: 'La ficha no representa ninguna entrada del diario.',
      notCreatureGen: 'Esta entrada del diario no la ha creado CreatureGen.',
      noCharacter: 'Esa entrada del diario ya no existe.',
      notYours: 'No controlas esa criatura.',
      noCreatureData: 'Esta entrada del diario no tiene datos de CreatureGen 2.',
      noCreatureDataHint: 'Selecciona su ficha y escribe {command} para reconstruirla.',
      unknownAction: 'Acción de criatura desconocida: {action}',
      noSuchAttack: 'Esa criatura no tiene ese ataque.',
      noFlavour: 'Esta criatura no tiene descripción.',
    },
    help: {
      import:
        'Importa el bloque de estadísticas de las notas del DJ de cada ficha seleccionada: crea una entrada en el diario y prepara la ficha. Sin nada seleccionado, muestra el menú.',
      name: 'Da este nombre a la nueva entrada del diario (solo una ficha).',
      player: 'Crea la criatura para este jugador: va a su diario y la controla él.',
      fromHandout:
        'Importa el bloque de estadísticas de un documento. Si hay una ficha seleccionada, también la prepara.',
      update:
        'Reconstruye las entradas del diario de las fichas seleccionadas a partir de sus bloques de estadísticas editados, y conserva el nombre, los enlaces y tus propias acciones de cada entrada.',
      menu: 'Muestra el menú.',
      config: 'Muestra los ajustes o cambia uno.',
      template:
        'Copia una plantilla de hoja integrada (pf1-roll20 o pf1-community) en un documento que puedes cambiar, y la elige en los ajustes.',
      check:
        'Comprueba la plantilla de hoja sin escribir nada: frente a los propios personajes de la partida y, para las fichas seleccionadas, frente a los valores que escribirían sus bloques de estadísticas. El informe completo va al documento «CreatureGen - Check».',
      deck: 'Reconstruye los documentos de Ayuda y del Panel de comandos.',
      help: 'Muestra esta lista.',
      act: 'Lo que ejecutan las acciones de una criatura. No hace falta escribirlo.',
    },
    deck: {
      importTitle: 'Importar',
      importDesc: 'Selecciona fichas con un bloque de estadísticas en sus notas del DJ.',
      updateTitle: 'Actualizar',
      updateDesc: 'Selecciona fichas cuyo bloque de estadísticas del diario hayas editado.',
      templatesTitle: 'Plantillas de hoja',
      templatesDesc:
        'Copia una plantilla integrada para cambiarla, o comprueba la elegida sin escribir nada.',
      menuTitle: 'Menú y ajustes',
      menuDesc: 'El menú, los ajustes y la lista de comandos.',
      footer: 'Todo se explica en el documento «{help}».',
    },
    handout: {
      subtitle:
        'De bloques de estadísticas de Pathfinder a fichas listas para el combate • v{version}',
      intro:
        'CreatureGen lee un bloque de estadísticas de Pathfinder (primera edición), crea una entrada en el diario con sus atributos y acciones, y prepara su ficha: nombre, puntos de golpe, Clase de Armadura, tamaño y visión.',
      quickStart: {
        title: 'Inicio rápido',
        steps: [
          'Copia un bloque de estadísticas de Archives of Nethys, de un PDF o de Hero Lab, desde la línea del nombre hacia abajo.',
          'Pon una ficha en el mapa, abre su configuración y pega el bloque de estadísticas en sus notas del DJ.',
          'Selecciona la ficha y escribe !creaturegen.',
          'Usa las acciones de la ficha: Inic, Fort, Ref, Vol, Ataques, Habilidades, Conjuros y Especiales.',
        ],
        shared:
          'Selecciona varias fichas para importarlas todas a la vez. Las fichas de una misma criatura comparten una sola entrada del diario, y cada una conserva sus propios puntos de golpe. Actualizar una entrada compartida la cambia para todas sus fichas. El ajuste «Fichas con el mismo nombre» cambia cómo se comparten las entradas.',
      },
      statblocks: {
        title: 'Bloques de estadísticas',
        items: [
          'El bloque de estadísticas debe empezar por la línea del nombre y su VD (CR), por ejemplo «Troll CR 5». El texto que haya encima de la línea del nombre se guarda como descripción de la criatura.',
          'Se leen los formatos de Archives of Nethys, d20pfsrd, los PDF de Paizo y Hero Lab, en mayúsculas o minúsculas (DEFENSE o Defense).',
          'Las líneas cortadas por un PDF o por Hero Lab se vuelven a unir.',
          'Las notas del DJ pueden ser texto sin formato, texto enriquecido o tener formato de código.',
          'Un bloque de estadísticas también puede venir de un documento: !creaturegen --from-handout seguido de su nombre lee las notas del documento o, si no las hay, sus notas del DJ.',
        ],
      },
      commands: {
        title: 'Comandos',
        command: 'Comando',
        does: 'Qué hace',
      },
      abilities: {
        title: 'Las acciones de la criatura',
        intro:
          'Cada acción es un comando de Mod corto que nombra la entrada del diario por su ID, así que cambiarle el nombre es seguro. El Mod tira los dados y dibuja la tarjeta.',
        items: [
          'Inic tira la iniciativa y añade las fichas seleccionadas al orden de turno.',
          'Fort, Ref y Vol tiran salvaciones, con los bonificadores condicionales mostrados debajo.',
          'Ataques muestra cada opción de ataque. Al elegir una se tiran todos sus ataques, con daño, amenazas de crítico, tiradas de confirmación y daño crítico.',
          'Habilidades muestra las habilidades y las pruebas de característica, y enlaza las dotes con las reglas.',
          'Conjuros muestra cada bloque de conjuros con enlaces a las reglas y CD, con pruebas de concentración y de nivel de lanzador.',
          'Especiales muestra auras, ataques especiales, defensas y cualidades, y el texto de cada aptitud especial.',
          'Estadísticas muestra un resumen; Describir muestra la descripción a todos.',
        ],
      },
      settings: {
        title: 'Ajustes',
        setting: 'Ajuste',
        default: 'Predeterminado',
        does: 'Qué hace',
        rows: {
          language: 'Idioma de las tarjetas, los nombres de las acciones y los documentos.',
          hpBar: 'La barra que muestra los puntos de golpe, o ninguna.',
          acBar: 'La barra que muestra la Clase de Armadura, o ninguna.',
          hitPoints:
            'Usa los puntos de golpe del bloque de estadísticas o los tira para cada ficha, incluidas las que se arrastren después desde el diario.',
          playersSeeHp: 'Permite a los jugadores ver la barra de puntos de golpe.',
          showName: 'Muestra el nombre de la criatura bajo su ficha.',
          resize: 'Ajusta la ficha al espacio o al tamaño de la criatura.',
          vision:
            'Da visión a la ficha, con visión en la oscuridad según sus sentidos. La visión en la penumbra pone su multiplicador de luz al 200 %, así que ve el doble de lejos con cualquier luz.',
          defaultToken: 'Guarda la ficha como ficha predeterminada de la entrada del diario.',
          shareJournals:
            'Si las fichas de una misma criatura comparten una sola entrada del diario. match: cuando el nombre y el bloque de estadísticas coinciden. name: una entrada por nombre; se conserva la primera entrada y una ficha con otro bloque de estadísticas se prepara a partir de ella. never: una entrada para cada ficha.',
          rollsTo: 'Si las tiradas se susurran al DJ o se muestran a todos.',
          cardStyle: 'Tarjetas de ataque completas o una línea por ataque.',
          critConfirm: 'Tira una confirmación ante una amenaza de crítico.',
          links: 'Adónde enlazan los nombres de conjuros, dotes y habilidades.',
          profile:
            'Qué campos propios de una hoja de personaje rellenar también: una plantilla integrada o tu propio documento de plantilla.',
          showReadyMessage:
            'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Ajustes cada vez que se inicia el sandbox de la API.',
        },
      },
      profiles: {
        title: 'Plantillas de hoja',
        intro:
          'CreatureGen siempre escribe sus atributos CGen_, que sus acciones usan con cualquier hoja. Una plantilla de hoja rellena además los campos propios de una hoja de personaje. Elige una en Plantilla de hoja, en los ajustes:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): rellena directamente la hoja de PNJ y marca la entrada del diario como PNJ.',
          'Pathfinder Community (pf1-community): rellena los campos de importación de bloque de estadísticas del PNJ. Abre la pestaña NPC de la entrada y pulsa «Parse» para calcular los totales. CreatureGen marca «Manual Recalc after Parse», porque el recálculo de la hoja vuelve a calcular los puntos de golpe con la mitad de los dados y pierde el total del bloque de estadísticas. Pulsar más tarde el propio botón «Recalc» de la hoja tiene el mismo efecto.',
        ],
        custom:
          'Para cambiar una plantilla, o para rellenar otra hoja, crea la tuya: pulsa Personalizar una plantilla de hoja en el menú o escribe !creaturegen template pf1-roll20 Mi hoja. Se crea un documento llamado «{prefix}» seguido de su nombre. Cada línea es un campo de la criatura, un signo igual y el atributo de la hoja:',
        rules:
          'Añade |max para escribir el máximo de un atributo. Un valor entre comillas se escribe tal cual. «extends» en la primera línea parte de una plantilla integrada, y una línea posterior para el mismo atributo sustituye a una anterior. «skip» omite un atributo. skill:Stealth es el bonificador de una habilidad; una habilidad que la criatura no tenga no se toca. Las líneas que empiezan por # son notas.',
        check:
          'Para probar una plantilla antes de importar, pulsa Comprobar la plantilla de hoja en el menú o escribe !creaturegen check. No escribe nada. Compara la plantilla con los atributos de los personajes que no creó CreatureGen, y señala los nombres que no tiene ninguno, los campos que la hoja calcula con una fórmula y una plantilla integrada que encaje mejor. Selecciona fichas antes para ver todos los valores que escribirían sus bloques de estadísticas y lo que cambiaría una actualización.',
        fields: 'Campos de la criatura:',
      },
      languages: {
        title: 'Idiomas',
        body: 'Elige el idioma con {command} <code>.',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nombre nativo',
      },
      upgrading: {
        title: 'Actualizar desde 1.32',
        items: [
          'Las entradas del diario creadas con 1.32 conservan sus atributos CGen_, así que las macros que los usan siguen funcionando.',
          'Selecciona una ficha de 1.32 y escribe !creaturegen --update para sustituir sus acciones antiguas por las nuevas. Las acciones que añadiste tú se conservan.',
          'Las opciones antiguas siguen funcionando: -name, -player y -help. -set-design y -set-attack ahora llevan a los ajustes.',
          'cgen_tmp.js y cgen_confirm.js ya no hacen falta: la confirmación de críticos está integrada.',
        ],
      },
      troubleshooting: {
        title: 'Solución de problemas',
        items: [
          'No se encontró ningún bloque de estadísticas: las notas del DJ deben empezar por la línea del nombre y el VD de la criatura. Comprueba que al pegar se conservaron los saltos de línea.',
          'Falta una sección en las tarjetas: puede que el bloque de estadísticas use un encabezado que CreatureGen no conoce. Selecciona la ficha y ejecuta !creaturegen check para ver qué se leyó.',
          'Los campos propios de la hoja se quedan vacíos: elige una plantilla de hoja en los ajustes y luego actualiza la entrada del diario con !creaturegen --update. Ejecuta !creaturegen check para comparar la plantilla con las hojas de tu partida.',
          'Los totales de la hoja Pathfinder Community son incorrectos: pulsa «Parse» en la pestaña NPC con «Manual Recalc after Parse» marcado.',
        ],
      },
      credits: {
        title: 'Créditos',
        original: 'Escrito por',
        maintainer: 'Versión 2 por',
        fixes: 'Correcciones posteriores de Dan Power (el prefijo CGen_, 2016) y Riley D. (2017).',
        ogl: 'Los bloques de estadísticas de Pathfinder son Contenido de Juego Abierto bajo la Open Game Licence (Licencia de Juego Abierto); Pathfinder es una marca registrada de Paizo Inc.',
      },
      footer: 'Los botones están en el documento «{deck}».',
    },
  };

  var localeSv = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Inställningar',
      help: 'CreatureGen - Kommandon',
      import: 'CreatureGen - Import',
    },
    ready: {
      body: 'CreatureGen {version} är redo.',
      hint: 'Slå på "{setting}" under Inställningar för att se ett litet klar-kort varje gång API-sandlådan startar.',
    },
    menu: {
      intro:
        'Klistra in ett statblock för Pathfinder i en tokens SL-anteckningar, markera token och importera den.',
      version: 'Version {version}',
      settingsTitle: 'Inställningar och hjälp',
    },
    sections: {
      general: 'Allmänt',
      token: 'Tokens',
      cards: 'Slag och kort',
    },
    settings: {
      language: 'Språk',
      hpBar: 'Stapel för kroppspoäng',
      acBar: 'Stapel för rustningsklass',
      hitPoints: 'Kroppspoäng',
      playersSeeHp: 'Spelarna ser kroppspoäng',
      showName: 'Visa tokens namn',
      resize: 'Anpassa tokens storlek efter varelsen',
      vision: 'Ge tokens syn',
      defaultToken: 'Ange standardtoken',
      shareJournals: 'Tokens med samma namn',
      rollsTo: 'Slag går till',
      cardStyle: 'Attackkort',
      critConfirm: 'Slå bekräftelse av kritiska träffar',
      links: 'Regellänkar',
      profile: 'Arkmall',
      showReadyMessage: 'Visa klar-meddelandet vid laddning',
    },
    choices: {
      bar: {
        bar: 'Stapel {bar}',
        none: 'Ingen',
      },
      hitPoints: {
        average: 'Medel (som skrivet)',
        roll: 'Slå för varje token',
      },
      shareJournals: {
        match: 'Dela när statblocket stämmer',
        name: 'En journal per namn',
        never: 'En journal för varje token',
      },
      rollsTo: {
        gm: 'SL',
        public: 'Alla',
      },
      cardStyle: {
        full: 'Fullständiga',
        compact: 'Kompakta',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Av',
      },
      profile: {
        none: 'Ingen (bara CGen_-attribut)',
        custom: '{name} (handout)',
      },
    },
    buttons: {
      on: 'På',
      off: 'Av',
      menu: 'Meny',
      back: 'Tillbaka',
      settings: 'Inställningar',
      help: 'Kommandon',
      helpHandout: 'Hjälp-handout',
      importSelected: 'Importera markerade tokens',
      copyTemplate: 'Anpassa en arkmall',
      check: 'Kontrollera arkmallen',
      checkReport: 'Fullständig kontrollrapport',
      importNamed: 'Importera med ett namn',
      importHandout: 'Importera från en handout',
      update: 'Uppdatera markerade journaler',
      showPlayers: 'Visa för spelarna',
      hideReady: 'Dölj vid laddning',
    },
    check: {
      title: 'Kontroll av arkmall',
      noTemplate:
        'Ingen arkmall är vald, så bara CGen_-attributen skrivs. De fungerar med alla ark.',
      template: 'Mall: {name} ({count} attribut).',
      missing:
        'Mallhandouten ”{name}” saknas, så importer skriver bara CGen_-attributen. Välj en annan mall eller skapa handouten igen.',
      sheets: 'Jämfört med {count} rollpersoner som CreatureGen inte skapade.',
      found: 'De rollpersonerna använder arket {names}.',
      wrongSheet:
        'Den här mallen är för arket {name}, men spelets rollpersoner använder arket {found}. Välj mallen {found} ({key}) eller en som bygger på den.',
      couldUse: 'Välj mallen {name} ({key}) för att fylla i deras ark utöver CGen_-attributen.',
      noSheets:
        'Det finns inga andra rollpersoner att jämföra med. Skapa en rollperson med ditt ark (en SLP om arket har det), öppna den en gång och kontrollera igen.',
      share: '{share} % av mallens attribut finns på de rollpersonerna.',
      unseen:
        '{count} attribut finns inte på någon av de rollpersonerna: {names}. Ett ark skapar vissa attribut först när fältet används, men kontrollera dessa efter stavfel eller namn från ett annat ark.',
      formulas: 'Dessa attribut innehåller en arkformel som ett skrivet värde ersätter: {names}.',
      suggest:
        'Mallen {name} ({key}) passar bättre till spelets ark: {share} % av dess attribut finns där.',
      selectHint:
        'Markera tokens med statblock för att se vad var och en skulle skriva. En kontroll skriver ingenting.',
      values: '{count} värden',
      noValues: 'statblock läst; bara CGen_-attributen skulle skrivas',
      empty: '{count} tomma (inte i statblocket)',
      wouldMake: 'en import skulle skapa en journal',
      wouldJoin: 'en import skulle länka den till journalen {name}',
      wouldJoinDiffers:
        'en import skulle länka den till journalen {name}, vars statblock skiljer sig',
      moreTokens: 'Och {count} tokens till: se den fullständiga rapporten.',
      skipped: '{count} färdigheter som arket saknar lämnas orörda',
      changes: 'en uppdatering skulle ändra {count}',
      sections: {
        problems: 'Att titta på ({count})',
        template: 'Mall',
        sheets: 'Spelets ark',
        tokens: 'Markerade tokens (provkörning)',
      },
      more: 'och {count} till',
      problems: 'Saker att titta på: {count}. Ingenting skrevs.',
      clean: 'Inga problem hittades. Ingenting skrevs.',
      footer:
        'Skapad av !creaturegen check. Det är en provkörning: ingenting på rollpersonerna ändrades. Kör den igen för att uppdatera handouten.',
      was: 'var {value}',
      columns: {
        attribute: 'Attribut',
        field: 'Varelsefält',
        value: 'Värde',
        status: 'Anteckningar',
      },
      status: {
        ok: 'nytt',
        change: 'ändras',
        empty: 'tomt',
        skipped: 'lämnas orört',
        unseen: 'inte på spelets ark',
        formula: 'ersätter en arkformel',
      },
    },
    prompts: {
      name: 'Namn på varelsen',
      handout: 'Handoutens namn',
      template: 'Ark att utgå från',
      templateName: 'Namn på din mall',
      templateDefault: 'Mitt ark',
    },
    abilities: {
      init: 'Init',
      fort: 'Tål',
      ref: 'Ref',
      will: 'Vilja',
      attacks: 'Attacker',
      skills: 'Färdigheter',
      spells: 'Besvärjelser',
      specials: 'Särskilt',
      statblock: 'Statblock',
      describe: 'Beskriv',
    },
    cards: {
      initTitle: '{name}: initiativ',
      init: 'Initiativ',
      fortTitle: '{name}: räddningsslag för tålighet',
      refTitle: '{name}: räddningsslag för reflexer',
      willTitle: '{name}: räddningsslag för vilja',
      fort: 'Tål',
      ref: 'Ref',
      will: 'Vilja',
      attacksTitle: '{name}: attacker',
      meleeTitle: '{name}: närstrid',
      rangedTitle: '{name}: avståndsstrid',
      melee: 'Närstrid',
      ranged: 'Avstånd',
      maneuvers: 'Stridsmanövrer',
      cmbTitle: '{name}: stridsmanöver',
      cmb: 'CMB',
      cmd: 'CMD',
      bab: 'BAB',
      cr: 'CR',
      xp: 'XP',
      perception: 'Uppmärksamhet',
      attack: 'Attack',
      damage: 'Skada',
      confirm: 'Bekräfta kritisk träff',
      critDamage: 'Kritisk skada (×{multi})',
      threat: '(hot om kritisk träff)',
      natural1: '(naturlig 1:a)',
      touch: 'beröring',
      flatFooted: 'oförberedd',
      plus: 'plus',
      for: 'skada',
      or: 'eller',
      skillsTitle: '{name}: färdigheter',
      skillTitle: '{name}: {skill}',
      noSkills: 'Inga färdigheter angivna.',
      racialModifiers: 'Rasmodifierare',
      abilityChecks: 'Grundegenskapsslag',
      checkTitle: '{name}: slag för {ability}',
      str: 'Sty',
      dex: 'Smi',
      con: 'Fys',
      int: 'Int',
      wis: 'Vis',
      cha: 'Kar',
      feats: 'Talanger',
      spellsTitle: '{name}: besvärjelser',
      cl: 'BN {cl}',
      concentration: 'Koncentration',
      concentrationTitle: '{name}: koncentration',
      clCheck: 'Slag för besvärjarnivå',
      clCheckTitle: '{name}: slag för besvärjarnivå',
      specialsTitle: '{name}: särskilda förmågor',
      aura: 'Aura',
      specialAttacks: 'Särskilda attacker',
      defensiveAbilities: 'Försvarsförmågor',
      dr: 'DR',
      immune: 'Immun',
      resist: 'Motstånd',
      sr: 'SR',
      weaknesses: 'Svagheter',
      regeneration: 'Regeneration',
      fastHealing: 'Snabb läkning',
      sq: 'SQ',
      specialAbilities: 'Särskilda förmågor',
      senses: 'Sinnen',
      defense: 'Försvar',
      offense: 'Anfall',
      statistics: 'Statistik',
      ac: 'RK',
      hp: 'KP',
      saves: 'Räddningsslag',
      speed: 'Förflyttning',
      space: 'Utrymme; räckvidd',
      abilities: 'Grundegenskaper',
      combat: 'Strid',
      languages: 'Språk',
    },
    messages: {
      readyHint:
        'Klistra in ett statblock för Pathfinder i en tokens SL-anteckningar, markera token och skriv {command}.',
      legacyState:
        'Inställningar som CreatureGen 1.32 lämnat kvar togs bort. Kortdesign är nu en inställning.',
      addedToTurnOrder: 'Tillagda i turordningen: {count}.',
      importSummary: 'Skapade eller uppdaterade: {made}. Misslyckade: {failed}.',
      importSummaryLinked:
        'Skapade: {made}. Länkade till en befintlig journal: {linked}. Misslyckade: {failed}.',
      linked: '(länkad till den befintliga journalen)',
      linkedDiffers:
        'Den här tokens statblock skiljer sig från journalens, så det användes inte. Om du vill ändra journalen redigerar du statblocket i dess SL-anteckningar och uppdaterar den.',
      updated: '(uppdaterad)',
      unnamedToken: 'Namnlös token',
      legacyDesign:
        'Kortdesignerna från 1.32 är borta. Välj fullständiga eller kompakta attackkort i inställningarna: {command}',
      debugGone: 'Felsökningsloggen från 1.32 är borta. Problem skrivs till Mod-konsolen.',
      handoutsRebuilt: 'Handoutsen Hjälp och Kommandopanel byggdes om.',
      templateMade:
        'Skapade handouten ”{name}” från mallen {sheet} och valde den i inställningarna. Avkommentera och ändra de rader du vill: senare rader ersätter tidigare.',
      templateNotes: [
        'Den här mallen utgår från en inbyggd mall (raden extends nedan).',
        'För att ändra vart ett värde går, kopiera dess rad under raden extends utan # och ändra attributet.',
        'För att utelämna ett attribut, lägg till: skip attribut',
        'Ett värde inom citattecken skrivs som det är: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Ingen storlek hittades; {size} användes.',
      noName: 'Inget namn på varelsen hittades.',
      missing: 'Hittades inte i statblocket: {field}.',
      profileMissing:
        'Arkmallshandouten för ”{name}” hittades inte, så bara CGen_-attribut skrevs.',
      profileLines: 'Rader i arkmallen ”{name}” som inte förstods: {lines}',
      pressParse:
        'Arket Pathfinder Community: öppna varje ny journal, gå till fliken NPC och tryck på ”Parse” för att fylla i arket från statblocksfälten. Låt ”Manual Recalc after Parse” vara ikryssad: arkets omräkning räknar ut kroppspoängen igen med halva tärningar och tappar statblockets summa.',
    },
    errors: {
      gmOnly: 'Bara SL kan använda det här kommandot.',
      unknownCommand: 'Okänt kommando: {command}',
      unknownCommandHint: 'Skriv {command} för en lista över kommandon.',
      badSetting: 'Den inställningen eller det värdet är inte giltigt: {key} {value}',
      badSettingHint: 'Öppna inställningarna med {command}.',
      selectTokens: 'Markera en eller flera tokens först.',
      noStatblock: 'Inget statblock hittades i dess SL-anteckningar.',
      noStatblockHandout: 'Inget statblock hittades i dess anteckningar eller SL-anteckningar.',
      noHandout: 'Ingen handout heter ”{name}”.',
      noTemplate: 'Det finns ingen inbyggd arkmall som heter ”{name}”. Välj en av: {sheets}',
      templateExists: 'Handouten ”{name}” finns redan. Ge din mall ett annat namn.',
      handoutName: 'Ange handoutens namn efter --from-handout.',
      noPlayer: 'Ingen spelare heter ”{name}”.',
      notLinked: 'Token representerar ingen journal.',
      notCreatureGen: 'Journalen skapades inte av CreatureGen.',
      noCharacter: 'Den journalen finns inte längre.',
      notYours: 'Du kontrollerar inte den varelsen.',
      noCreatureData: 'Den här journalen har inga data från CreatureGen 2.',
      noCreatureDataHint: 'Markera dess token och skriv {command} för att bygga om den.',
      unknownAction: 'Okänd varelsehandling: {action}',
      noSuchAttack: 'Den attacken finns inte på den här varelsen.',
      noFlavour: 'Den här varelsen har ingen beskrivning.',
    },
    help: {
      import:
        'Importerar statblocket i varje markerad tokens SL-anteckningar: skapar en journal och ställer in token. Utan markering visas menyn.',
      name: 'Ger den nya journalen det här namnet (bara en token).',
      player:
        'Skapar varelsen åt den här spelaren: den hamnar i spelarens journal och spelaren kontrollerar den.',
      fromHandout:
        'Importerar statblocket i en handout. En markerad token ställs också in för det.',
      update:
        'Bygger om de markerade tokens journaler från deras redigerade statblock och behåller varje journals namn, länkar och dina egna förmågor.',
      menu: 'Visar menyn.',
      config: 'Visar inställningarna eller ändrar en.',
      template:
        'Kopierar en inbyggd arkmall (pf1-roll20 eller pf1-community) till en handout som du kan ändra och väljer den i inställningarna.',
      check:
        'Kontrollerar arkmallen utan att skriva något: mot spelets egna rollpersoner och, för markerade tokens, de värden deras statblock skulle skriva. Den fullständiga rapporten hamnar i handouten ”CreatureGen - Check”.',
      deck: 'Bygger om handoutsen Hjälp och Kommandopanel.',
      help: 'Visar den här listan.',
      act: 'Det som en varelses förmågor kör. Du behöver inte skriva det.',
    },
    deck: {
      importTitle: 'Import',
      importDesc: 'Markera tokens med ett statblock i SL-anteckningarna.',
      updateTitle: 'Uppdatera',
      updateDesc: 'Markera tokens vars journalers statblock du har redigerat.',
      templatesTitle: 'Arkmallar',
      templatesDesc:
        'Kopiera en inbyggd mall för att ändra den, eller kontrollera den valda utan att skriva något.',
      menuTitle: 'Meny och inställningar',
      menuDesc: 'Menyn, inställningarna och kommandolistan.',
      footer: 'Allt förklaras i handouten ”{help}”.',
    },
    handout: {
      subtitle: 'Statblock för Pathfinder till stridsklara tokens • v{version}',
      intro:
        'CreatureGen läser ett statblock för Pathfinder (första utgåvan) och skapar en journal med dess attribut och förmågor, och ställer in dess token: namn, kroppspoäng, rustningsklass, storlek och syn.',
      quickStart: {
        title: 'Snabbstart',
        steps: [
          'Kopiera ett statblock från Archives of Nethys, en PDF eller Hero Lab, från namnraden och nedåt.',
          'Lägg en token på kartan, öppna dess inställningar och klistra in statblocket i SL-anteckningarna.',
          'Markera token och skriv !creaturegen.',
          'Använd tokens förmågor: Init, Tål, Ref, Vilja, Attacker, Färdigheter, Besvärjelser och Särskilt.',
        ],
        shared:
          'Markera flera tokens för att importera alla på en gång. Tokens för samma varelse delar en journal, och varje token behåller sina egna kroppspoäng. Att uppdatera en delad journal ändrar den för alla dess tokens. Inställningen Tokens med samma namn styr hur journaler delas.',
      },
      statblocks: {
        title: 'Statblock',
        items: [
          'Statblocket måste börja med namnraden och dess utmaningsgrad (CR), till exempel ”Troll CR 5”. Text ovanför namnraden sparas som varelsens beskrivning.',
          'Upplägg från Archives of Nethys, d20pfsrd, Paizos PDF:er och Hero Lab läses, med stora eller små bokstäver (DEFENSE eller Defense).',
          'Rader som brutits av en PDF eller Hero Lab fogas ihop igen.',
          'SL-anteckningarna kan vara vanlig text, formaterad text eller formaterade som kod.',
          'Ett statblock kan också komma från en handout: !creaturegen --from-handout följt av dess namn läser handoutens anteckningar, annars dess SL-anteckningar.',
        ],
      },
      commands: {
        title: 'Kommandon',
        command: 'Kommando',
        does: 'Vad det gör',
      },
      abilities: {
        title: 'Varelsens förmågor',
        intro:
          'Varje förmåga är ett kort Mod-kommando som anger journalen med dess ID, så det är säkert att byta namn på journalen. Mod slår tärningarna och ritar kortet.',
        items: [
          'Init slår initiativ och lägger till de markerade tokens i turordningen.',
          'Tål, Ref och Vilja slår räddningsslag och visar eventuella villkorade bonusar nedanför.',
          'Attacker listar varje attackalternativ. Väljer du ett slås varje attack i det, med skada, hot om kritisk träff, bekräftelseslag och kritisk skada.',
          'Färdigheter listar färdigheterna och grundegenskapsslagen och länkar talangerna till reglerna.',
          'Besvärjelser listar varje besvärjelseblock med regellänkar och SG, med slag för koncentration och besvärjarnivå.',
          'Särskilt listar auror, särskilda attacker, försvar och egenskaper, och texten för varje särskild förmåga.',
          'Statblock visar en sammanfattning; Beskriv visar beskrivningen för alla.',
        ],
      },
      settings: {
        title: 'Inställningar',
        setting: 'Inställning',
        default: 'Standard',
        does: 'Vad den gör',
        rows: {
          language: 'Språk för kort, förmågenamn och handouts.',
          hpBar: 'Stapeln som visar kroppspoäng, eller ingen.',
          acBar: 'Stapeln som visar rustningsklass, eller ingen.',
          hitPoints:
            'Använd statblockets kroppspoäng eller slå dem för varje token, även för tokens som dras från journalen senare.',
          playersSeeHp: 'Låter spelarna se stapeln för kroppspoäng.',
          showName: 'Visar varelsens namn under dess token.',
          resize: 'Anpassar tokens storlek efter varelsens utrymme eller storlek.',
          vision:
            'Ger token syn, med mörkersyn från dess sinnen. Skymningssyn sätter dess ljusmultiplikator till 200 %, så att den ser dubbelt så långt i allt ljus.',
          defaultToken: 'Sparar token som journalens standardtoken.',
          shareJournals:
            'Om tokens för samma varelse delar en journal. match: när namnet och statblocket stämmer. name: en journal per namn; den första journalen behålls, och en token med ett annat statblock ställs in utifrån den. never: en journal för varje token.',
          rollsTo: 'Om slag viskas till SL eller visas för alla.',
          cardStyle: 'Fullständiga attackkort eller en rad per attack.',
          critConfirm: 'Slår en bekräftelse vid hot om kritisk träff.',
          links: 'Vart namn på besvärjelser, talanger och färdigheter länkar.',
          profile:
            'Vilket rollpersonsarks egna fält som också ska fyllas i: en inbyggd mall eller din egen mallhandout.',
          showReadyMessage:
            'Viskar ett litet kort med knapparna Meny, Hjälp och Inställningar till SL varje gång API-sandlådan startar.',
        },
      },
      profiles: {
        title: 'Arkmallar',
        intro:
          'CreatureGen skriver alltid sina CGen_-attribut, som dess förmågor använder med alla ark. En arkmall fyller också i ett rollpersonsarks egna fält. Välj en under Arkmall i inställningarna:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): fyller i NPC-arket direkt och markerar journalen som en SLP.',
          'Pathfinder Community (pf1-community): fyller i importfälten för NPC-statblocket. Öppna journalens flik NPC och tryck på ”Parse” för att räkna ut summorna. CreatureGen kryssar i ”Manual Recalc after Parse”, eftersom arkets omräkning räknar ut kroppspoängen igen med halva tärningar och tappar statblockets summa. Att senare trycka på arkets egen knapp ”Recalc” gör samma sak.',
        ],
        custom:
          'För att ändra en mall, eller fylla i ett annat ark, skapa en egen: tryck på Anpassa en arkmall i menyn eller skriv !creaturegen template pf1-roll20 Mitt ark. Det skapar en handout som heter ”{prefix}” följt av dess namn. Varje rad är ett varelsefält, ett likhetstecken och arkets attribut:',
        rules:
          'Lägg till |max för att skriva ett attributs maxvärde. Ett värde inom citattecken skrivs som det är. ”extends” på första raden utgår från en inbyggd mall, och en senare rad för samma attribut ersätter en tidigare. ”skip” utelämnar ett attribut. skill:Stealth är bonusen för en färdighet; en färdighet som varelsen inte har lämnas orörd. Rader som börjar med # är anteckningar.',
        check:
          'För att testa en mall före import, tryck på Kontrollera arkmallen i menyn eller skriv !creaturegen check. Den skriver ingenting. Den jämför mallen med attributen på rollpersoner som CreatureGen inte skapade och pekar ut namn som ingen av dem har, fält som arket räknar ut med en formel och en inbyggd mall som passar bättre. Markera tokens först för att se varje värde deras statblock skulle skriva och vad en uppdatering skulle ändra.',
        fields: 'Varelsefält:',
      },
      languages: {
        title: 'Språk',
        body: 'Välj språk med {command} <kod>.',
        switch: 'Klicka på en kod för att byta till det språket.',
        colCode: 'Kod',
        colName: 'Språk',
        colNative: 'Eget namn',
      },
      upgrading: {
        title: 'Uppgradera från 1.32',
        items: [
          'Journaler skapade av 1.32 behåller sina CGen_-attribut, så makron som använder dem fungerar fortfarande.',
          'Markera en token från 1.32 och skriv !creaturegen --update för att ersätta dess gamla förmågor med de nya. Förmågor du själv lagt till behålls.',
          'De gamla alternativen fungerar fortfarande: -name, -player och -help. -set-design och -set-attack pekar nu på inställningarna.',
          'cgen_tmp.js och cgen_confirm.js behövs inte längre: bekräftelse av kritiska träffar är inbyggd.',
        ],
      },
      troubleshooting: {
        title: 'Felsökning',
        items: [
          'Inget statblock hittades: SL-anteckningarna måste börja med varelsens namnrad och utmaningsgrad (CR). Kontrollera att radbrytningarna fanns kvar när du klistrade in.',
          'Ett avsnitt saknas på korten: statblocket kanske använder en rubrik som CreatureGen inte känner till. Markera token och kör !creaturegen check för att se vad som lästes.',
          'Arkets egna fält förblir tomma: välj en arkmall i inställningarna och uppdatera sedan journalen med !creaturegen --update. Kör !creaturegen check för att jämföra mallen med spelets ark.',
          'Summorna på Pathfinder Community-arket är fel: tryck på ”Parse” på fliken NPC med ”Manual Recalc after Parse” ikryssad.',
        ],
      },
      credits: {
        title: 'Tack till',
        original: 'Skriven av',
        maintainer: 'Version 2 av',
        fixes: 'Senare rättningar av Dan Power (prefixet CGen_, 2016) och Riley D. (2017).',
        ogl: 'Statblock för Pathfinder är Open Game Content enligt Open Game Licence; Pathfinder är ett varumärke som tillhör Paizo Inc.',
      },
      footer: 'Knapparna finns i handouten ”{deck}”.',
    },
  };

  var localeTr = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Ayarlar',
      help: 'CreatureGen - Komutlar',
      import: 'CreatureGen - İçe aktarma',
    },
    ready: {
      body: 'CreatureGen {version} hazır.',
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
    },
    menu: {
      intro:
        'Bir Pathfinder istatistik bloğunu bir token’ın GM notlarına yapıştırın, token’ı seçin ve içe aktarın.',
      version: 'Sürüm {version}',
      settingsTitle: 'Ayarlar ve yardım',
    },
    sections: {
      general: 'Genel',
      token: 'Token’lar',
      cards: 'Zarlar ve kartlar',
    },
    settings: {
      language: 'Dil',
      hpBar: 'Can puanı çubuğu',
      acBar: 'Zırh Sınıfı çubuğu',
      hitPoints: 'Can puanı',
      playersSeeHp: 'Oyuncular can puanını görür',
      showName: 'Token adını göster',
      resize: 'Token’ları yaratığa göre boyutlandır',
      vision: 'Token’lara görüş ver',
      defaultToken: 'Varsayılan token’ı ayarla',
      shareJournals: 'Aynı adlı token’lar',
      rollsTo: 'Zarlar kime gider',
      cardStyle: 'Saldırı kartları',
      critConfirm: 'Kritik doğrulama zarı at',
      links: 'Kural bağlantıları',
      profile: 'Sayfa şablonu',
      showReadyMessage: 'Yüklemede hazır mesajı',
    },
    choices: {
      bar: {
        bar: 'Çubuk {bar}',
        none: 'Yok',
      },
      hitPoints: {
        average: 'Ortalama (yazıldığı gibi)',
        roll: 'Her token için zar at',
      },
      shareJournals: {
        match: 'İstatistik bloğu eşleşirse paylaş',
        name: 'Her ad için bir günlük kaydı',
        never: 'Her token için bir günlük kaydı',
      },
      rollsTo: {
        gm: 'GM',
        public: 'Herkes',
      },
      cardStyle: {
        full: 'Tam',
        compact: 'Kompakt',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Kapalı',
      },
      profile: {
        none: 'Yok (yalnızca CGen_ öznitelikleri)',
        custom: '{name} (belge)',
      },
    },
    buttons: {
      on: 'Açık',
      off: 'Kapalı',
      menu: 'Menü',
      back: 'Geri',
      settings: 'Ayarlar',
      help: 'Komutlar',
      helpHandout: 'Yardım belgesi',
      importSelected: 'Seçili token’ları içe aktar',
      copyTemplate: 'Sayfa şablonunu özelleştir',
      check: 'Sayfa şablonunu denetle',
      checkReport: 'Tam denetim raporu',
      importNamed: 'Bir adla içe aktar',
      importHandout: 'Bir belgeden içe aktar',
      update: 'Seçili günlük kayıtlarını güncelle',
      showPlayers: 'Oyunculara göster',
      hideReady: 'Yüklemede gizle',
    },
    check: {
      title: 'Sayfa şablonu denetimi',
      noTemplate:
        'Hiçbir sayfa şablonu seçilmedi, bu yüzden yalnızca CGen_ öznitelikleri yazılır. Bunlar her sayfayla çalışır.',
      template: 'Şablon: {name} ({count} öznitelik).',
      missing:
        '“{name}” şablon belgesi eksik, bu yüzden içe aktarmalar yalnızca CGen_ özniteliklerini yazar. Başka bir şablon seçin ya da belgeyi yeniden oluşturun.',
      sheets: 'CreatureGen’in oluşturmadığı {count} karakterle karşılaştırıldı.',
      found: 'Bu karakterler {names} sayfasını kullanıyor.',
      wrongSheet:
        'Bu şablon {name} sayfası için, ancak oyunun karakterleri {found} sayfasını kullanıyor. {found} şablonunu ({key}) ya da ona dayanan bir şablonu seçin.',
      couldUse:
        'CGen_ özniteliklerinin yanı sıra onların sayfasını da doldurmak için {name} şablonunu ({key}) seçin.',
      noSheets:
        'Karşılaştırılacak başka karakter yok. Sayfanızla bir karakter oluşturun (sayfada varsa bir NPC), bir kez açın ve yeniden denetleyin.',
      share: 'Şablonun özniteliklerinin %{share} kadarı bu karakterlerde var.',
      unseen:
        '{count} öznitelik bu karakterlerin hiçbirinde yok: {names}. Bir sayfa bazı öznitelikleri ancak alanı ilk kullanıldığında oluşturur, ama bunları yazım hatalarına ya da başka bir sayfanın adlarına karşı denetleyin.',
      formulas:
        'Bu öznitelikler, yazılan bir değerin yerini alacağı bir sayfa formülü içeriyor: {names}.',
      suggest:
        '{name} şablonu ({key}) bu oyunun sayfalarına daha iyi uyuyor: özniteliklerinin %{share} kadarı orada.',
      selectHint:
        'Her birinin ne yazacağını görmek için istatistik bloğu olan token’ları seçin. Denetim hiçbir şey yazmaz.',
      values: '{count} değer',
      noValues: 'istatistik bloğu okundu; yalnızca CGen_ öznitelikleri yazılırdı',
      empty: '{count} boş (istatistik bloğunda yok)',
      wouldMake: 'bir içe aktarma bir günlük kaydı oluştururdu',
      wouldJoin: 'bir içe aktarma onu {name} günlük kaydına bağlardı',
      wouldJoinDiffers:
        'bir içe aktarma onu istatistik bloğu farklı olan {name} günlük kaydına bağlardı',
      moreTokens: 'Ve {count} token daha: tam rapora bakın.',
      skipped: 'yaratıkta olmayan {count} beceri olduğu gibi bırakıldı',
      changes: 'bir güncelleme {count} değeri değiştirirdi',
      sections: {
        problems: 'Bakılacaklar ({count})',
        template: 'Şablon',
        sheets: 'Oyunun sayfaları',
        tokens: 'Seçili token’lar (deneme)',
      },
      more: 've {count} tane daha',
      problems: 'Bakılacak şeyler: {count}. Hiçbir şey yazılmadı.',
      clean: 'Sorun bulunmadı. Hiçbir şey yazılmadı.',
      footer:
        '!creaturegen check tarafından oluşturuldu. Bu bir denemedir: karakterlerde hiçbir şey değiştirilmedi. Bu belgeyi yenilemek için yeniden çalıştırın.',
      was: 'önceden {value}',
      columns: {
        attribute: 'Öznitelik',
        field: 'Yaratık alanı',
        value: 'Değer',
        status: 'Notlar',
      },
      status: {
        ok: 'yeni',
        change: 'değişir',
        empty: 'boş',
        skipped: 'olduğu gibi bırakıldı',
        unseen: 'oyunun sayfalarında yok',
        formula: 'bir sayfa formülünün yerini alır',
      },
    },
    prompts: {
      name: 'Yaratığın adı',
      handout: 'Belge adı',
      template: 'Başlangıç sayfası',
      templateName: 'Şablonunuzun adı',
      templateDefault: 'Sayfam',
    },
    abilities: {
      init: 'İnis',
      fort: 'Day',
      ref: 'Ref',
      will: 'İrade',
      attacks: 'Saldırılar',
      skills: 'Beceriler',
      spells: 'Büyüler',
      specials: 'Özel',
      statblock: 'İstatistik',
      describe: 'Betimle',
    },
    cards: {
      initTitle: '{name}: inisiyatif',
      init: 'İnisiyatif',
      fortTitle: '{name}: Dayanıklılık kurtarması',
      refTitle: '{name}: Refleks kurtarması',
      willTitle: '{name}: İrade kurtarması',
      fort: 'Day',
      ref: 'Ref',
      will: 'İrade',
      attacksTitle: '{name}: saldırılar',
      meleeTitle: '{name}: yakın dövüş',
      rangedTitle: '{name}: menzilli',
      melee: 'Yakın dövüş',
      ranged: 'Menzilli',
      maneuvers: 'Savaş manevraları',
      cmbTitle: '{name}: savaş manevrası',
      cmb: 'SMB',
      cmd: 'SMS',
      bab: 'TSB',
      cr: 'CR',
      xp: 'TP',
      perception: 'Algı',
      attack: 'Saldırı',
      damage: 'Hasar',
      confirm: 'Kritiği doğrula',
      critDamage: 'Kritik hasar (×{multi})',
      threat: '(kritik tehdidi)',
      natural1: '(doğal 1)',
      touch: 'dokunma',
      flatFooted: 'hazırlıksız',
      plus: 'artı',
      for: 'hasar',
      or: 'veya',
      skillsTitle: '{name}: beceriler',
      skillTitle: '{name}: {skill}',
      noSkills: 'Listelenmiş beceri yok.',
      racialModifiers: 'Irk değiştiricileri',
      abilityChecks: 'Yetenek sınamaları',
      checkTitle: '{name}: {ability} sınaması',
      str: 'Güç',
      dex: 'Çev',
      con: 'Bün',
      int: 'Zek',
      wis: 'Bil',
      cha: 'Kar',
      feats: 'Hünerler',
      spellsTitle: '{name}: büyüler',
      cl: 'BS {cl}',
      concentration: 'Konsantrasyon',
      concentrationTitle: '{name}: konsantrasyon',
      clCheck: 'Büyücü seviyesi sınaması',
      clCheckTitle: '{name}: büyücü seviyesi sınaması',
      specialsTitle: '{name}: özel yetenekler',
      aura: 'Aura',
      specialAttacks: 'Özel saldırılar',
      defensiveAbilities: 'Savunma yetenekleri',
      dr: 'HA',
      immune: 'Bağışık',
      resist: 'Direnç',
      sr: 'BD',
      weaknesses: 'Zayıflıklar',
      regeneration: 'Yenilenme',
      fastHealing: 'Hızlı iyileşme',
      sq: 'ÖN',
      specialAbilities: 'Özel yetenekler',
      senses: 'Duyular',
      defense: 'Savunma',
      offense: 'Saldırı',
      statistics: 'İstatistikler',
      ac: 'ZS',
      hp: 'CP',
      saves: 'Kurtarmalar',
      speed: 'Hız',
      space: 'Alan; erişim',
      abilities: 'Yetenek puanları',
      combat: 'Savaş',
      languages: 'Diller',
    },
    messages: {
      readyHint:
        'Bir Pathfinder istatistik bloğunu bir token’ın GM notlarına yapıştırın, token’ı seçin ve {command} yazın.',
      legacyState:
        'CreatureGen 1.32’den kalan ayarlar kaldırıldı. Kart tasarımları artık bir ayardır.',
      addedToTurnOrder: 'Sıra düzenine eklendi: {count}.',
      importSummary: 'Oluşturulan veya güncellenen: {made}. Başarısız: {failed}.',
      importSummaryLinked:
        'Oluşturulan: {made}. Var olan bir günlük kaydına bağlanan: {linked}. Başarısız: {failed}.',
      linked: '(var olan günlük kaydına bağlandı)',
      linkedDiffers:
        'Bu token’ın istatistik bloğu günlük kaydınınkinden farklı, bu yüzden kullanılmadı. Günlük kaydını değiştirmek için GM notlarındaki istatistik bloğunu düzenleyin ve kaydı güncelleyin.',
      updated: '(güncellendi)',
      unnamedToken: 'Adsız token',
      legacyDesign:
        '1.32’nin kart tasarımları kaldırıldı. Ayarlardan tam veya kompakt saldırı kartlarını seçin: {command}',
      debugGone: '1.32’nin hata ayıklama günlüğü kaldırıldı. Sorunlar Mod konsoluna yazılır.',
      handoutsRebuilt: 'Yardım ve Komut Paneli belgeleri yeniden oluşturuldu.',
      templateMade:
        '{sheet} şablonundan “{name}” belgesi oluşturuldu ve ayarlarda seçildi. İstediğiniz satırların yorumunu kaldırıp değiştirin: sonraki satırlar öncekilerin yerini alır.',
      templateNotes: [
        'Bu şablon yerleşik bir şablondan başlar (aşağıdaki extends satırı).',
        'Bir değerin nereye gideceğini değiştirmek için satırını # olmadan extends satırının altına kopyalayın ve özniteliği değiştirin.',
        'Bir özniteliği dışarıda bırakmak için şunu ekleyin: skip öznitelik',
        'Tırnak içindeki bir değer olduğu gibi yazılır: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Boyut bulunamadı; {size} kullanıldı.',
      noName: 'Yaratık adı bulunamadı.',
      missing: 'İstatistik bloğunda bulunamadı: {field}.',
      profileMissing:
        '“{name}” için sayfa şablonu belgesi bulunamadı, bu yüzden yalnızca CGen_ öznitelikleri yazıldı.',
      profileLines: '“{name}” sayfa şablonunda anlaşılamayan satırlar: {lines}',
      pressParse:
        'Pathfinder Community sayfası: her yeni günlük kaydını açın, NPC sekmesine gidin ve istatistik bloğu alanlarından sayfayı doldurmak için “Parse” düğmesine basın. “Manual Recalc after Parse” işaretli kalsın: sayfanın yeniden hesaplaması can puanını yarım zarla yeniden hesaplar ve istatistik bloğundaki toplamı kaybeder.',
    },
    errors: {
      gmOnly: 'Bu komutu yalnızca GM kullanabilir.',
      unknownCommand: 'Bilinmeyen komut: {command}',
      unknownCommandHint: 'Komut listesi için {command} yazın.',
      badSetting: 'Bu ayar veya değer geçerli değil: {key} {value}',
      badSettingHint: 'Ayarları {command} ile açın.',
      selectTokens: 'Önce bir veya daha fazla token seçin.',
      noStatblock: 'GM notlarında istatistik bloğu bulunamadı.',
      noStatblockHandout: 'Notlarında veya GM notlarında istatistik bloğu bulunamadı.',
      noHandout: '“{name}” adlı bir belge yok.',
      noTemplate: '“{name}” adlı yerleşik bir sayfa şablonu yok. Şunlardan birini seçin: {sheets}',
      templateExists: '“{name}” belgesi zaten var. Şablonunuza başka bir ad verin.',
      handoutName: '--from-handout ifadesinden sonra belgenin adını yazın.',
      noPlayer: '“{name}” adlı bir oyuncu yok.',
      notLinked: 'Token bir günlük kaydını temsil etmiyor.',
      notCreatureGen: 'Günlük kaydı CreatureGen tarafından oluşturulmadı.',
      noCharacter: 'Bu günlük kaydı artık yok.',
      notYours: 'Bu yaratığı siz kontrol etmiyorsunuz.',
      noCreatureData: 'Bu günlük kaydında CreatureGen 2 verisi yok.',
      noCreatureDataHint: 'Yeniden oluşturmak için token’ını seçip {command} yazın.',
      unknownAction: 'Bilinmeyen yaratık eylemi: {action}',
      noSuchAttack: 'Bu saldırı bu yaratıkta yok.',
      noFlavour: 'Bu yaratığın betimlemesi yok.',
    },
    help: {
      import:
        'Seçili her token’ın GM notlarındaki istatistik bloğunu içe aktarır: bir günlük kaydı oluşturur ve token’ı ayarlar. Hiçbir şey seçili değilse menüyü gösterir.',
      name: 'Yeni günlük kaydına bu adı verir (yalnızca tek token).',
      player:
        'Yaratığı bu oyuncu için oluşturur: oyuncunun günlüğüne girer ve onu oyuncu kontrol eder.',
      fromHandout:
        'Bir belgedeki istatistik bloğunu içe aktarır. Seçili bir token da onun için ayarlanır.',
      update:
        'Seçili token’ların günlük kayıtlarını düzenlenmiş istatistik bloklarından yeniden oluşturur; her kaydın adını, bağlantılarını ve kendi yeteneklerinizi korur.',
      menu: 'Menüyü gösterir.',
      config: 'Ayarları gösterir ya da birini değiştirir.',
      template:
        'Yerleşik bir sayfa şablonunu (pf1-roll20 veya pf1-community) değiştirebileceğiniz bir belgeye kopyalar ve ayarlarda seçer.',
      check:
        'Sayfa şablonunu hiçbir şey yazmadan denetler: oyunun kendi karakterlerine karşı ve seçili token’lar için istatistik bloklarının yazacağı değerlere göre. Tam rapor “CreatureGen - Check” belgesine yazılır.',
      deck: 'Yardım ve Komut Paneli belgelerini yeniden oluşturur.',
      help: 'Bu listeyi gösterir.',
      act: 'Bir yaratığın yeteneklerinin çalıştırdığı komut. Bunu yazmanız gerekmez.',
    },
    deck: {
      importTitle: 'İçe aktar',
      importDesc: 'GM notlarında istatistik bloğu olan token’ları seçin.',
      updateTitle: 'Güncelle',
      updateDesc: 'Günlük kayıtlarının istatistik bloklarını düzenlediğiniz token’ları seçin.',
      templatesTitle: 'Sayfa şablonları',
      templatesDesc:
        'Değiştirmek için yerleşik bir şablonu kopyalayın ya da hiçbir şey yazmadan seçili şablonu denetleyin.',
      menuTitle: 'Menü ve ayarlar',
      menuDesc: 'Menü, ayarlar ve komut listesi.',
      footer: 'Her şey “{help}” belgesinde açıklanıyor.',
    },
    handout: {
      subtitle: 'Pathfinder istatistik bloklarından savaşa hazır token’lar • v{version}',
      intro:
        'CreatureGen bir Pathfinder (birinci sürüm) istatistik bloğunu okur, öznitelikleri ve yetenekleriyle bir günlük kaydı oluşturur ve token’ını ayarlar: ad, can puanı, Zırh Sınıfı, boyut ve görüş.',
      quickStart: {
        title: 'Hızlı başlangıç',
        steps: [
          'Archives of Nethys’ten, bir PDF’ten veya Hero Lab’den bir istatistik bloğunu ad satırından aşağıya doğru kopyalayın.',
          'Haritaya bir token koyun, ayarlarını açın ve istatistik bloğunu GM notlarına yapıştırın.',
          'Token’ı seçin ve !creaturegen yazın.',
          'Token’ın yeteneklerini kullanın: İnis, Day, Ref, İrade, Saldırılar, Beceriler, Büyüler ve Özel.',
        ],
        shared:
          'Hepsini bir kerede içe aktarmak için birkaç token seçin. Aynı yaratığın token’ları tek bir günlük kaydını paylaşır ve her biri kendi can puanını korur. Paylaşılan bir günlük kaydını güncellemek onu tüm token’ları için değiştirir. Ayarlardaki “Aynı adlı token’lar” günlük kayıtlarının nasıl paylaşılacağını belirler.',
      },
      statblocks: {
        title: 'İstatistik blokları',
        items: [
          'İstatistik bloğu ad satırı ve meydan okuma derecesiyle (CR) başlamalıdır, örneğin “Troll CR 5”. Ad satırının üstündeki metin yaratığın betimlemesi olarak saklanır.',
          'Archives of Nethys, d20pfsrd, Paizo PDF’leri ve Hero Lab düzenleri büyük ya da küçük harfle (DEFENSE veya Defense) okunur.',
          'Bir PDF’in veya Hero Lab’in böldüğü satırlar yeniden birleştirilir.',
          'GM notları düz metin, zengin metin ya da kod biçiminde olabilir.',
          'Bir istatistik bloğu bir belgeden de gelebilir: !creaturegen --from-handout ve ardından belgenin adı, belgenin notlarını, yoksa GM notlarını okur.',
        ],
      },
      commands: {
        title: 'Komutlar',
        command: 'Komut',
        does: 'Ne yapar',
      },
      abilities: {
        title: 'Yaratığın yetenekleri',
        intro:
          'Her yetenek, günlük kaydını kimliğiyle (ID) belirten kısa bir Mod komutudur, bu yüzden kaydı yeniden adlandırmak güvenlidir. Mod zarları atar ve kartı çizer.',
        items: [
          'İnis inisiyatif atar ve seçili token’ları sıra düzenine ekler.',
          'Day, Ref ve İrade kurtarma zarı atar; koşullu bonuslar altta gösterilir.',
          'Saldırılar her saldırı seçeneğini listeler. Birini seçmek içindeki her saldırıyı hasar, kritik tehditleri, doğrulama zarları ve kritik hasarla birlikte atar.',
          'Beceriler becerileri ve yetenek sınamalarını listeler ve hünerleri kurallara bağlar.',
          'Büyüler her büyü bloğunu kural bağlantıları ve ZD’lerle, konsantrasyon ve büyücü seviyesi sınamalarıyla birlikte listeler.',
          'Özel auraları, özel saldırıları, savunmaları ve nitelikleri ve her özel yeteneğin metnini listeler.',
          'İstatistik bir özet gösterir; Betimle betimlemeyi herkese gösterir.',
        ],
      },
      settings: {
        title: 'Ayarlar',
        setting: 'Ayar',
        default: 'Varsayılan',
        does: 'Ne yapar',
        rows: {
          language: 'Kartlar, yetenek adları ve belgeler için dil.',
          hpBar: 'Can puanını gösteren çubuk ya da hiçbiri.',
          acBar: 'Zırh Sınıfını gösteren çubuk ya da hiçbiri.',
          hitPoints:
            'İstatistik bloğundaki can puanını kullanın ya da sonradan günlükten sürüklenenler dahil her token için zar atın.',
          playersSeeHp: 'Oyuncuların can puanı çubuğunu görmesini sağlar.',
          showName: 'Yaratığın adını token’ının altında gösterir.',
          resize: 'Token’ı yaratığın alanına veya boyutuna göre boyutlandırır.',
          vision:
            'Token’a duyularından gelen karanlık görüşle birlikte görüş verir. Loş ışık görüşü ışık çarpanını %200 yapar; böylece her ışıkta iki kat uzağı görür.',
          defaultToken: 'Token’ı günlük kaydının varsayılan token’ı olarak kaydeder.',
          shareJournals:
            'Aynı yaratığın token’larının tek bir günlük kaydını paylaşıp paylaşmayacağı. match: ad ve istatistik bloğu eşleştiğinde. name: her ad için bir günlük kaydı; ilk günlük kaydı korunur ve istatistik bloğu farklı olan bir token ondan ayarlanır. never: her token için bir günlük kaydı.',
          rollsTo: 'Zarların GM’e fısıldanması ya da herkese gösterilmesi.',
          cardStyle: 'Tam saldırı kartları ya da saldırı başına tek satır.',
          critConfirm: 'Kritik tehditte doğrulama zarı atar.',
          links: 'Büyü, hüner ve beceri adlarının nereye bağlandığı.',
          profile:
            'Hangi karakter sayfasının kendi alanlarının da doldurulacağı: yerleşik bir şablon ya da kendi şablon belgeniz.',
          showReadyMessage:
            "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmeli kısa bir kart fısıldar.",
        },
      },
      profiles: {
        title: 'Sayfa şablonları',
        intro:
          'CreatureGen her zaman CGen_ özniteliklerini yazar; yetenekleri bunları her sayfayla kullanır. Bir sayfa şablonu ayrıca karakter sayfasının kendi alanlarını doldurur. Ayarlarda Sayfa şablonu altından birini seçin:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): NPC sayfasını doğrudan doldurur ve günlük kaydını NPC olarak işaretler.',
          'Pathfinder Community (pf1-community): NPC istatistik bloğu içe aktarma alanlarını doldurur. Toplamları hesaplamak için günlük kaydının NPC sekmesini açın ve “Parse” düğmesine basın. CreatureGen “Manual Recalc after Parse” kutusunu işaretler, çünkü sayfanın yeniden hesaplaması can puanını yarım zarla yeniden hesaplar ve istatistik bloğundaki toplamı kaybeder. Sonradan sayfanın kendi “Recalc” düğmesine basmak da aynı sonucu verir.',
        ],
        custom:
          'Bir şablonu değiştirmek ya da başka bir sayfayı doldurmak için kendinizinkini oluşturun: menüde “Sayfa şablonunu özelleştir” düğmesine basın ya da !creaturegen template pf1-roll20 Sayfam yazın. Bu, “{prefix}” ve ardından adından oluşan bir belge oluşturur. Her satır bir yaratık alanı, bir eşittir işareti ve sayfanın özniteliğidir:',
        rules:
          'Bir özniteliğin en yüksek değerini yazmak için |max ekleyin. Tırnak içindeki bir değer olduğu gibi yazılır. İlk satırdaki “extends” yerleşik bir şablondan başlar ve aynı öznitelik için sonraki bir satır öncekinin yerini alır. “skip” bir özniteliği dışarıda bırakır. skill:Stealth tek bir becerinin bonusudur; yaratıkta olmayan bir beceriye dokunulmaz. # ile başlayan satırlar nottur.',
        check:
          'İçe aktarmadan önce bir şablonu sınamak için menüde “Sayfa şablonunu denetle” düğmesine basın ya da !creaturegen check yazın. Hiçbir şey yazmaz. Şablonu CreatureGen’in oluşturmadığı karakterlerdeki özniteliklerle karşılaştırır; hiçbirinde olmayan adları, sayfanın formülle hesapladığı alanları ve daha iyi uyan yerleşik bir şablonu belirtir. İstatistik bloklarının yazacağı her değeri ve bir güncellemenin neyi değiştireceğini görmek için önce token’ları seçin.',
        fields: 'Yaratık alanları:',
      },
      languages: {
        title: 'Diller',
        body: 'Dili {command} <code> ile seçin.',
        switch: 'O dile geçmek için bir koda tıklayın.',
        colCode: 'Kod',
        colName: 'Dil',
        colNative: 'Yerel ad',
      },
      upgrading: {
        title: '1.32’den yükseltme',
        items: [
          '1.32 ile oluşturulan günlük kayıtları CGen_ özniteliklerini korur, bu yüzden onları kullanan makrolar çalışmaya devam eder.',
          'Bir 1.32 token’ı seçin ve eski yeteneklerini yenileriyle değiştirmek için !creaturegen --update yazın. Kendi eklediğiniz yetenekler korunur.',
          'Eski seçenekler hâlâ çalışır: -name, -player ve -help. -set-design ve -set-attack artık ayarlara yönlendirir.',
          'cgen_tmp.js ve cgen_confirm.js artık gerekmez: kritik doğrulama yerleşiktir.',
        ],
      },
      troubleshooting: {
        title: 'Sorun giderme',
        items: [
          'İstatistik bloğu bulunamadı: GM notları yaratığın ad satırı ve meydan okuma derecesiyle (CR) başlamalıdır. Yapıştırırken satır sonlarının korunduğunu denetleyin.',
          'Kartlarda bir bölüm eksik: istatistik bloğu CreatureGen’in tanımadığı bir başlık kullanıyor olabilir. Token’ı seçin ve neyin okunduğunu görmek için !creaturegen check çalıştırın.',
          'Sayfanın kendi alanları boş kalıyor: ayarlarda bir sayfa şablonu seçin, ardından günlük kaydını !creaturegen --update ile güncelleyin. Şablonu oyununuzdaki sayfalarla karşılaştırmak için !creaturegen check çalıştırın.',
          'Pathfinder Community sayfasındaki toplamlar yanlış: “Manual Recalc after Parse” işaretliyken NPC sekmesinde “Parse” düğmesine basın.',
        ],
      },
      credits: {
        title: 'Emeği geçenler',
        original: 'Yazan',
        maintainer: 'Sürüm 2’yi hazırlayan',
        fixes: 'Sonraki düzeltmeler: Dan Power (CGen_ öneki, 2016) ve Riley D. (2017).',
        ogl: 'Pathfinder istatistik blokları Open Game Licence (Açık Oyun Lisansı) kapsamında Open Game Content’tir; Pathfinder, Paizo Inc. şirketinin ticari markasıdır.',
      },
      footer: 'Düğmeler “{deck}” belgesinde.',
    },
  };

  var localeUk = {
    titles: {
      menu: 'CreatureGen',
      settings: 'CreatureGen - Налаштування',
      help: 'CreatureGen - Команди',
      import: 'CreatureGen - Імпорт',
    },
    ready: {
      body: 'CreatureGen {version} готовий.',
      hint: 'Щоб бачити коротку картку готовності під час кожного запуску пісочниці API, увімкніть «{setting}» у Налаштуваннях.',
    },
    menu: {
      intro:
        'Вставте статблок Pathfinder у нотатки майстра токена, виберіть токен і імпортуйте його.',
      version: 'Версія {version}',
      settingsTitle: 'Налаштування й довідка',
    },
    sections: {
      general: 'Загальне',
      token: 'Токени',
      cards: 'Кидки й картки',
    },
    settings: {
      language: 'Мова',
      hpBar: 'Смуга очок здоровʼя',
      acBar: 'Смуга класу броні',
      hitPoints: 'Очки здоровʼя',
      playersSeeHp: 'Гравці бачать очки здоровʼя',
      showName: 'Показувати імʼя токена',
      resize: 'Розмір токенів за істотою',
      vision: 'Дати токенам зір',
      defaultToken: 'Задати типовий токен',
      shareJournals: 'Токени з однаковим іменем',
      rollsTo: 'Кидки бачить',
      cardStyle: 'Картки атак',
      critConfirm: 'Кидати підтвердження критів',
      links: 'Посилання на правила',
      profile: 'Шаблон аркуша',
      showReadyMessage: 'Повідомлення про готовність',
    },
    choices: {
      bar: {
        bar: 'Смуга {bar}',
        none: 'Немає',
      },
      hitPoints: {
        average: 'Середнє (як написано)',
        roll: 'Кидок для кожного токена',
      },
      shareJournals: {
        match: 'Спільний, якщо статблок збігається',
        name: 'Один журнал на імʼя',
        never: 'Журнал для кожного токена',
      },
      rollsTo: {
        gm: 'Майстер',
        public: 'Усі',
      },
      cardStyle: {
        full: 'Повні',
        compact: 'Компактні',
      },
      links: {
        aon: 'Archives of Nethys',
        d20pfsrd: 'd20pfsrd',
        off: 'Вимк.',
      },
      profile: {
        none: 'Немає (лише атрибути CGen_)',
        custom: '{name} (роздатковий матеріал)',
      },
    },
    buttons: {
      on: 'Увімк.',
      off: 'Вимк.',
      menu: 'Меню',
      back: 'Назад',
      settings: 'Налаштування',
      help: 'Команди',
      helpHandout: 'Роздатковий матеріал із довідкою',
      importSelected: 'Імпортувати вибрані токени',
      copyTemplate: 'Налаштувати шаблон аркуша',
      check: 'Перевірити шаблон аркуша',
      checkReport: 'Повний звіт перевірки',
      importNamed: 'Імпортувати з іменем',
      importHandout: 'Імпортувати з роздаткового матеріалу',
      update: 'Оновити вибрані журнали',
      showPlayers: 'Показати гравцям',
      hideReady: 'Сховати під час запуску',
    },
    check: {
      title: 'Перевірка шаблону аркуша',
      noTemplate:
        'Шаблон аркуша не вибрано, тому записуються лише атрибути CGen_. Вони працюють з будь-яким аркушем.',
      template: 'Шаблон: {name} (атрибутів: {count}).',
      missing:
        'Роздаткового матеріалу шаблону «{name}» немає, тому імпорт записує лише атрибути CGen_. Виберіть інший шаблон або створіть роздатковий матеріал знову.',
      sheets: 'Порівняно з персонажами, яких не створив CreatureGen: {count}.',
      found: 'Ці персонажі використовують аркуш {names}.',
      wrongSheet:
        'Цей шаблон призначено для аркуша {name}, але персонажі гри використовують аркуш {found}. Виберіть шаблон {found} ({key}) або заснований на ньому.',
      couldUse:
        'Щоб заповнювати їхній аркуш на додачу до атрибутів CGen_, виберіть шаблон {name} ({key}).',
      noSheets:
        'Немає інших персонажів для порівняння. Створіть одного персонажа зі своїм аркушем (NPC, якщо аркуш його має), відкрийте його один раз і перевірте знову.',
      share: '{share}% атрибутів шаблону є в цих персонажів.',
      unseen:
        'Атрибутів, яких немає в жодного з цих персонажів: {count} — {names}. Аркуш створює деякі атрибути лише під час першого використання поля, але перевірте їх на помилки або назви з іншого аркуша.',
      formulas: 'Ці атрибути містять формулу аркуша, яку замінить записане значення: {names}.',
      suggest:
        'Шаблон {name} ({key}) краще підходить до аркушів цієї гри: там є {share}% його атрибутів.',
      selectHint:
        'Виберіть токени зі статблоками, щоб побачити, що записав би кожен. Перевірка нічого не записує.',
      values: 'значень: {count}',
      noValues: 'статблок прочитано; записано було б лише атрибути CGen_',
      empty: 'порожніх: {count} (немає в статблоці)',
      wouldMake: 'імпорт створив би журнал',
      wouldJoin: 'імпорт повʼязав би його з журналом {name}',
      wouldJoinDiffers: 'імпорт повʼязав би його з журналом {name}, статблок якого відрізняється',
      moreTokens: 'І ще токенів: {count}. Дивіться повний звіт.',
      skipped: 'навичок, яких немає в істоти, не зачеплено: {count}',
      changes: 'оновлення змінило б: {count}',
      sections: {
        problems: 'Варто переглянути ({count})',
        template: 'Шаблон',
        sheets: 'Аркуші гри',
        tokens: 'Вибрані токени (пробний запуск)',
      },
      more: 'і ще {count}',
      problems: 'Варто переглянути: {count}. Нічого не записано.',
      clean: 'Проблем не знайдено. Нічого не записано.',
      footer:
        'Створено командою !creaturegen check. Це пробний запуск: у персонажах нічого не змінено. Запустіть її знову, щоб оновити цей роздатковий матеріал.',
      was: 'було {value}',
      columns: {
        attribute: 'Атрибут',
        field: 'Поле істоти',
        value: 'Значення',
        status: 'Примітки',
      },
      status: {
        ok: 'нове',
        change: 'зміниться',
        empty: 'порожнє',
        skipped: 'не зачеплено',
        unseen: 'немає на аркушах гри',
        formula: 'замінює формулу аркуша',
      },
    },
    prompts: {
      name: 'Імʼя істоти',
      handout: 'Назва роздаткового матеріалу',
      template: 'Аркуш для початку',
      templateName: 'Назва вашого шаблону',
      templateDefault: 'Мій аркуш',
    },
    abilities: {
      init: 'Ініц',
      fort: 'Стійк',
      ref: 'Реак',
      will: 'Воля',
      attacks: 'Атаки',
      skills: 'Навички',
      spells: 'Закляття',
      specials: 'Особливе',
      statblock: 'Статблок',
      describe: 'Опис',
    },
    cards: {
      initTitle: '{name}: ініціатива',
      init: 'Ініціатива',
      fortTitle: '{name}: рятівний кидок Стійкості',
      refTitle: '{name}: рятівний кидок Реакції',
      willTitle: '{name}: рятівний кидок Волі',
      fort: 'Стійк',
      ref: 'Реак',
      will: 'Воля',
      attacksTitle: '{name}: атаки',
      meleeTitle: '{name}: ближній бій',
      rangedTitle: '{name}: дальній бій',
      melee: 'Ближній бій',
      ranged: 'Дальній бій',
      maneuvers: 'Бойові маневри',
      cmbTitle: '{name}: бойовий маневр',
      cmb: 'БМ',
      cmd: 'ЗБМ',
      bab: 'ББА',
      cr: 'РН',
      xp: 'Досвід',
      perception: 'Уважність',
      attack: 'Атака',
      damage: 'Шкода',
      confirm: 'Підтвердити крит',
      critDamage: 'Критична шкода (×{multi})',
      threat: '(загроза криту)',
      natural1: '(випала 1)',
      touch: 'дотик',
      flatFooted: 'зненацька',
      plus: 'плюс',
      for: 'шкода',
      or: 'або',
      skillsTitle: '{name}: навички',
      skillTitle: '{name}: {skill}',
      noSkills: 'Навичок не вказано.',
      racialModifiers: 'Расові модифікатори',
      abilityChecks: 'Перевірки характеристик',
      checkTitle: '{name}: перевірка {ability}',
      str: 'Сил',
      dex: 'Спр',
      con: 'Вит',
      int: 'Інт',
      wis: 'Мдр',
      cha: 'Хар',
      feats: 'Риси',
      spellsTitle: '{name}: закляття',
      cl: 'РЗ {cl}',
      concentration: 'Концентрація',
      concentrationTitle: '{name}: концентрація',
      clCheck: 'Перевірка рівня заклинача',
      clCheckTitle: '{name}: перевірка рівня заклинача',
      specialsTitle: '{name}: особливі здібності',
      aura: 'Аура',
      specialAttacks: 'Особливі атаки',
      defensiveAbilities: 'Захисні здібності',
      dr: 'ЗШ',
      immune: 'Імунітет',
      resist: 'Опір',
      sr: 'ОМ',
      weaknesses: 'Вразливості',
      regeneration: 'Регенерація',
      fastHealing: 'Швидке зцілення',
      sq: 'ОЯ',
      specialAbilities: 'Особливі здібності',
      senses: 'Чуття',
      defense: 'Захист',
      offense: 'Напад',
      statistics: 'Показники',
      ac: 'КБ',
      hp: 'ОЗ',
      saves: 'Рятівні кидки',
      speed: 'Швидкість',
      space: 'Простір; досяжність',
      abilities: 'Характеристики',
      combat: 'Бій',
      languages: 'Мови',
    },
    messages: {
      readyHint:
        'Вставте статблок Pathfinder у нотатки майстра токена, виберіть токен і введіть {command}.',
      legacyState:
        'Налаштування, залишені CreatureGen 1.32, видалено. Вигляд карток тепер задається в налаштуваннях.',
      addedToTurnOrder: 'Додано до порядку ходів: {count}.',
      importSummary: 'Створено або оновлено: {made}. Не вдалося: {failed}.',
      importSummaryLinked:
        'Створено: {made}. Повʼязано з наявним журналом: {linked}. Не вдалося: {failed}.',
      linked: '(повʼязано з наявним журналом)',
      linkedDiffers:
        'Статблок цього токена відрізняється від статблока журналу, тому його не використано. Щоб змінити журнал, відредагуйте статблок у його нотатках майстра і оновіть журнал.',
      updated: '(оновлено)',
      unnamedToken: 'Токен без імені',
      legacyDesign:
        'Вигляду карток із 1.32 більше немає. Виберіть повні або компактні картки атак у налаштуваннях: {command}',
      debugGone: 'Журналу налагодження з 1.32 більше немає. Проблеми записуються в консоль Mod.',
      handoutsRebuilt: 'Роздаткові матеріали довідки та панелі команд створено заново.',
      templateMade:
        'Створено роздатковий матеріал «{name}» із шаблону {sheet} і вибрано його в налаштуваннях. Розкоментуйте та змініть потрібні рядки: пізніші рядки замінюють попередні.',
      templateNotes: [
        'Цей шаблон починається з вбудованого (рядок extends нижче).',
        'Щоб змінити, куди йде значення, скопіюйте його рядок під рядок extends без # і змініть атрибут.',
        'Щоб пропустити атрибут, додайте: skip атрибут',
        'Значення в лапках записується як є: "1" = npc',
      ],
    },
    warnings: {
      noSize: 'Розмір не знайдено; використано {size}.',
      noName: 'Імʼя істоти не знайдено.',
      missing: 'Не знайдено в статблоці: {field}.',
      profileMissing:
        'Роздатковий матеріал шаблону аркуша для «{name}» не знайдено, тому записано лише атрибути CGen_.',
      profileLines: 'Незрозумілі рядки в шаблоні аркуша «{name}»: {lines}',
      pressParse:
        'Аркуш Pathfinder Community: відкрийте кожен новий журнал, перейдіть на вкладку NPC і натисніть «Parse», щоб заповнити аркуш із полів статблока. Залиште позначку «Manual Recalc after Parse»: перерахунок аркуша знову обчислює очки здоровʼя за половиною кубиків і втрачає підсумок статблока.',
    },
    errors: {
      gmOnly: 'Лише майстер може використовувати цю команду.',
      unknownCommand: 'Невідома команда: {command}',
      unknownCommandHint: 'Введіть {command}, щоб побачити список команд.',
      badSetting: 'Це налаштування або значення недійсне: {key} {value}',
      badSettingHint: 'Відкрийте налаштування командою {command}.',
      selectTokens: 'Спершу виберіть один або кілька токенів.',
      noStatblock: 'У нотатках майстра не знайдено статблока.',
      noStatblockHandout: 'У нотатках або нотатках майстра не знайдено статблока.',
      noHandout: 'Немає роздаткового матеріалу з назвою «{name}».',
      noTemplate: 'Немає вбудованого шаблону аркуша з назвою «{name}». Виберіть один із: {sheets}',
      templateExists: 'Роздатковий матеріал «{name}» уже існує. Дайте своєму шаблону іншу назву.',
      handoutName: 'Укажіть назву роздаткового матеріалу після --from-handout.',
      noPlayer: 'Немає гравця з імʼям «{name}».',
      notLinked: 'Токен не представляє журнал.',
      notCreatureGen: 'Цей журнал створено не CreatureGen.',
      noCharacter: 'Цього журналу більше не існує.',
      notYours: 'Ви не керуєте цією істотою.',
      noCreatureData: 'У цьому журналі немає даних CreatureGen 2.',
      noCreatureDataHint: 'Виберіть його токен і введіть {command}, щоб створити його заново.',
      unknownAction: 'Невідома дія істоти: {action}',
      noSuchAttack: 'У цієї істоти немає такої атаки.',
      noFlavour: 'Ця істота не має опису.',
    },
    help: {
      import:
        'Імпортує статблок із нотаток майстра кожного вибраного токена: створює журнал і налаштовує токен. Якщо нічого не вибрано, показує меню.',
      name: 'Дає новому журналу це імʼя (лише один токен).',
      player: 'Створює істоту для цього гравця: вона потрапляє в його журнал, і він нею керує.',
      fromHandout:
        'Імпортує статблок із роздаткового матеріалу. Вибраний токен також налаштовується для нього.',
      update:
        'Створює заново журнали вибраних токенів з їхніх відредагованих статблоків, зберігаючи імʼя кожного журналу, посилання та ваші власні здібності.',
      menu: 'Показує меню.',
      config: 'Показує налаштування або змінює одне з них.',
      template:
        'Копіює вбудований шаблон аркуша (pf1-roll20 або pf1-community) у роздатковий матеріал, який можна змінювати, і вибирає його в налаштуваннях.',
      check:
        'Перевіряє шаблон аркуша, нічого не записуючи: порівнює з власними персонажами гри та, для вибраних токенів, показує значення, які записали б їхні статблоки. Повний звіт потрапляє в роздатковий матеріал «CreatureGen - Check».',
      deck: 'Створює заново роздаткові матеріали довідки та панелі команд.',
      help: 'Показує цей список.',
      act: 'Те, що запускають здібності істоти. Вводити це не потрібно.',
    },
    deck: {
      importTitle: 'Імпорт',
      importDesc: 'Виберіть токени зі статблоком у нотатках майстра.',
      updateTitle: 'Оновлення',
      updateDesc: 'Виберіть токени, статблоки журналів яких ви відредагували.',
      templatesTitle: 'Шаблони аркуша',
      templatesDesc:
        'Скопіюйте вбудований шаблон, щоб змінити його, або перевірте вибраний, нічого не записуючи.',
      menuTitle: 'Меню й налаштування',
      menuDesc: 'Меню, налаштування та список команд.',
      footer: 'Усе пояснено в роздатковому матеріалі «{help}».',
    },
    handout: {
      subtitle: 'Статблоки Pathfinder у готові до бою токени • v{version}',
      intro:
        'CreatureGen читає статблок Pathfinder (першої редакції), створює журнал з його атрибутами та здібностями й налаштовує його токен: імʼя, очки здоровʼя, клас броні, розмір і зір.',
      quickStart: {
        title: 'Швидкий старт',
        steps: [
          'Скопіюйте статблок з Archives of Nethys, PDF чи Hero Lab, від рядка з іменем донизу.',
          'Покладіть токен на мапу, відкрийте його налаштування й вставте статблок у нотатки майстра.',
          'Виберіть токен і введіть !creaturegen.',
          'Користуйтеся здібностями токена: Ініц, Стійк, Реак, Воля, Атаки, Навички, Закляття та Особливе.',
        ],
        shared:
          'Виберіть кілька токенів, щоб імпортувати їх усі разом. Токени однієї істоти мають спільний журнал, і кожен зберігає власні очки здоровʼя. Оновлення спільного журналу змінює його для всіх його токенів. Пункт «Токени з однаковим іменем» у налаштуваннях змінює, як журнали стають спільними.',
      },
      statblocks: {
        title: 'Статблоки',
        items: [
          'Статблок має починатися з рядка з іменем і рівнем небезпеки (CR), наприклад «Troll CR 5». Текст над рядком з іменем зберігається як опис істоти.',
          'Читаються формати Archives of Nethys, d20pfsrd, PDF від Paizo та Hero Lab, у будь-якому регістрі (DEFENSE або Defense).',
          'Рядки, розірвані PDF чи Hero Lab, знову зʼєднуються.',
          'Нотатки майстра можуть бути звичайним текстом, форматованим текстом або оформлені як код.',
          'Статблок можна взяти й з роздаткового матеріалу: !creaturegen --from-handout і його назва читає його нотатки, а якщо їх немає — його нотатки майстра.',
        ],
      },
      commands: {
        title: 'Команди',
        command: 'Команда',
        does: 'Що робить',
      },
      abilities: {
        title: 'Здібності істоти',
        intro:
          'Кожна здібність — коротка команда Mod, що вказує журнал за його ID, тож перейменовувати журнал безпечно. Mod кидає кубики й малює картку.',
        items: [
          'Ініц кидає ініціативу й додає вибрані токени до порядку ходів.',
          'Стійк, Реак і Воля кидають рятівні кидки й показують нижче умовні бонуси, якщо вони є.',
          'Атаки показує кожен варіант атаки. Вибір варіанта кидає кожну атаку в ньому зі шкодою, загрозами криту, кидками підтвердження та критичною шкодою.',
          'Навички показує навички й перевірки характеристик і повʼязує риси з правилами.',
          'Закляття показує кожен блок заклять із посиланнями на правила та СК, з перевірками концентрації та рівня заклинача.',
          'Особливе показує аури, особливі атаки, захисти та якості, а також текст кожної особливої здібності.',
          'Статблок показує підсумок; Опис показує опис усім.',
        ],
      },
      settings: {
        title: 'Налаштування',
        setting: 'Налаштування',
        default: 'Типово',
        does: 'Що робить',
        rows: {
          language: 'Мова карток, назв здібностей і роздаткових матеріалів.',
          hpBar: 'Смуга, що показує очки здоровʼя, або жодна.',
          acBar: 'Смуга, що показує клас броні, або жодна.',
          hitPoints:
            'Використовувати очки здоровʼя зі статблока або кидати їх для кожного токена, зокрема для токенів, пізніше перетягнутих із журналу.',
          playersSeeHp: 'Дозволяє гравцям бачити смугу очок здоровʼя.',
          showName: 'Показує імʼя істоти під її токеном.',
          resize: 'Задає розмір токена за простором або розміром істоти.',
          vision:
            'Дає токену зір, з темним зором з його чуттів. Сутінковий зір встановлює йому множник світла 200%, тож він бачить удвічі далі за будь-якого світла.',
          defaultToken: 'Зберігає токен як типовий токен журналу.',
          shareJournals:
            'Чи мають токени однієї істоти спільний журнал. match: коли збігаються імʼя і статблок. name: один журнал на імʼя; перший журнал зберігається, а токен з іншим статблоком налаштовується за ним. never: журнал для кожного токена.',
          rollsTo: 'Чи кидки шепочуться майстрові, чи показуються всім.',
          cardStyle: 'Повні картки атак або один рядок на атаку.',
          critConfirm: 'Кидає підтвердження при загрозі криту.',
          links: 'Куди ведуть посилання з назв заклять, рис і навичок.',
          profile:
            'Власні поля якого аркуша персонажа також заповнювати: вбудований шаблон або ваш власний роздатковий матеріал шаблону.',
          showReadyMessage:
            'Під час кожного запуску пісочниці API шепоче майстрові коротку картку з кнопками Меню, Довідка та Налаштування.',
        },
      },
      profiles: {
        title: 'Шаблони аркушів',
        intro:
          'CreatureGen завжди записує свої атрибути CGen_, які його здібності використовують з будь-яким аркушем. Шаблон аркуша також заповнює власні поля аркуша персонажа. Виберіть шаблон у пункті «Шаблон аркуша» в налаштуваннях:',
        builtIn: [
          'Pathfinder by Roll20 (pf1-roll20): заповнює аркуш NPC напряму й позначає журнал як NPC.',
          'Pathfinder Community (pf1-community): заповнює поля імпорту статблока NPC. Відкрийте вкладку NPC журналу й натисніть «Parse», щоб обчислити підсумки. CreatureGen ставить позначку «Manual Recalc after Parse», бо перерахунок аркуша знову обчислює очки здоровʼя за половиною кубиків і втрачає підсумок статблока. Якщо пізніше натиснути власну кнопку «Recalc» аркуша, станеться те саме.',
        ],
        custom:
          'Щоб змінити шаблон або заповнювати інший аркуш, створіть власний: натисніть «Налаштувати шаблон аркуша» в меню або введіть !creaturegen template pf1-roll20 Мій аркуш. Це створить роздатковий матеріал із назвою «{prefix}» і далі її назвою. Кожен рядок — це поле істоти, знак рівності та атрибут аркуша:',
        rules:
          'Додайте |max, щоб записати максимум атрибута. Значення в лапках записується як є. «extends» у першому рядку починає з вбудованого шаблону, а пізніший рядок для того самого атрибута замінює попередній. «skip» пропускає атрибут. skill:Stealth — бонус однієї навички; навичку, якої в істоти немає, не змінюють. Рядки, що починаються з #, — примітки.',
        check:
          'Щоб перевірити шаблон перед імпортом, натисніть «Перевірити шаблон аркуша» в меню або введіть !creaturegen check. Вона нічого не записує. Вона порівнює шаблон з атрибутами персонажів, яких не створив CreatureGen, і вказує на назви, яких немає в жодного з них, поля, які аркуш обчислює формулою, і вбудований шаблон, що підходить краще. Спершу виберіть токени, щоб побачити кожне значення, яке записали б їхні статблоки, і що змінило б оновлення.',
        fields: 'Поля істоти:',
      },
      languages: {
        title: 'Мови',
        body: 'Виберіть мову командою {command} <code>.',
        switch: 'Натисніть код, щоб перейти на цю мову.',
        colCode: 'Код',
        colName: 'Мова',
        colNative: 'Рідна назва',
      },
      upgrading: {
        title: 'Оновлення з 1.32',
        items: [
          'Журнали, створені 1.32, зберігають свої атрибути CGen_, тож макроси, що їх використовують, і далі працюють.',
          'Виберіть токен із 1.32 і введіть !creaturegen --update, щоб замінити його старі здібності новими. Здібності, які ви додали самі, зберігаються.',
          'Старі параметри й далі працюють: -name, -player і -help. -set-design і -set-attack тепер відсилають до налаштувань.',
          'cgen_tmp.js і cgen_confirm.js більше не потрібні: підтвердження критів вбудоване.',
        ],
      },
      troubleshooting: {
        title: 'Усунення несправностей',
        items: [
          'Статблок не знайдено: нотатки майстра мають починатися з рядка з іменем істоти та її рівнем небезпеки (CR). Перевірте, чи збереглися під час вставлення розриви рядків.',
          'На картках бракує розділу: можливо, статблок використовує заголовок, якого CreatureGen не знає. Виберіть токен і виконайте !creaturegen check, щоб побачити, що було прочитано.',
          'Власні поля аркуша лишаються порожніми: виберіть шаблон аркуша в налаштуваннях, потім оновіть журнал командою !creaturegen --update. Виконайте !creaturegen check, щоб порівняти шаблон з аркушами вашої гри.',
          'Підсумки на аркуші Pathfinder Community неправильні: натисніть «Parse» на вкладці NPC з позначкою «Manual Recalc after Parse».',
        ],
      },
      credits: {
        title: 'Подяки',
        original: 'Автор:',
        maintainer: 'Версія 2:',
        fixes: 'Подальші виправлення: Dan Power (префікс CGen_, 2016) і Riley D. (2017).',
        ogl: 'Статблоки Pathfinder є Open Game Content за ліцензією Open Game Licence (Відкрита ігрова ліцензія); Pathfinder — торгова марка Paizo Inc.',
      },
      footer: 'Кнопки є в роздатковому матеріалі «{deck}».',
    },
  };

  const DEFAULT_LOCALE = 'en-US';

  const LOCALE_DEFINITIONS = Object.freeze([
    {
      code: 'af',
      name: 'Afrikaans',
      direction: 'ltr',
      translationFile: 'locale/af.js',
      flag: '🇿🇦',
      flagLabel: 'Flag of South Africa',
    },
    {
      code: 'ca',
      name: 'Catalan',
      nativeName: 'Català',
      direction: 'ltr',
      translationFile: 'locale/ca.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'zh-TW',
      name: 'Chinese (Traditional)',
      nativeName: '正體中文',
      direction: 'ltr',
      translationFile: 'locale/zh-TW.js',
      aliases: ['zh'],
      flag: '🇹🇼',
      flagLabel: 'Flag of Taiwan',
    },
    {
      code: 'cs',
      name: 'Czech',
      nativeName: 'Čeština',
      direction: 'ltr',
      translationFile: 'locale/cs.js',
      flag: '🇨🇿',
      flagLabel: 'Flag of Czechia',
    },
    {
      code: 'da',
      name: 'Danish',
      nativeName: 'Dansk',
      direction: 'ltr',
      translationFile: 'locale/da.js',
      flag: '🇩🇰',
      flagLabel: 'Flag of Denmark',
    },
    {
      code: 'nl',
      name: 'Dutch',
      nativeName: 'Nederlands',
      direction: 'ltr',
      translationFile: 'locale/nl.js',
      flag: '🇳🇱',
      flagLabel: 'Flag of the Netherlands',
    },
    {
      code: 'en-US',
      name: 'English',
      nativeName: 'English',
      direction: 'ltr',
      translationFile: 'locale/en-US.js',
      aliases: ['en'],
      flag: '🇺🇸',
      flagLabel: 'Flag of the United States',
    },
    {
      code: 'fi',
      name: 'Finnish',
      nativeName: 'Suomeksi',
      direction: 'ltr',
      translationFile: 'locale/fi.js',
      flag: '🇫🇮',
      flagLabel: 'Flag of Finland',
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Français',
      direction: 'ltr',
      translationFile: 'locale/fr.js',
      flag: '🇫🇷',
      flagLabel: 'Flag of France',
    },
    {
      code: 'de',
      name: 'German',
      nativeName: 'Deutsch',
      direction: 'ltr',
      translationFile: 'locale/de.js',
      flag: '🇩🇪',
      flagLabel: 'Flag of Germany',
    },
    {
      code: 'el',
      name: 'Greek',
      nativeName: 'Ελληνικά',
      direction: 'ltr',
      translationFile: 'locale/el.js',
      flag: '🇬🇷',
      flagLabel: 'Flag of Greece',
    },
    {
      code: 'he',
      name: 'Hebrew',
      nativeName: 'עברית',
      direction: 'rtl',
      translationFile: 'locale/he.js',
      flag: '🇮🇱',
      flagLabel: 'Flag of Israel',
    },
    {
      code: 'hu',
      name: 'Hungarian',
      nativeName: 'Magyar',
      direction: 'ltr',
      translationFile: 'locale/hu.js',
      flag: '🇭🇺',
      flagLabel: 'Flag of Hungary',
    },
    {
      code: 'it',
      name: 'Italian',
      nativeName: 'Italiano',
      direction: 'ltr',
      translationFile: 'locale/it.js',
      flag: '🇮🇹',
      flagLabel: 'Flag of Italy',
    },
    {
      code: 'ja',
      name: 'Japanese',
      nativeName: '日本語',
      direction: 'ltr',
      translationFile: 'locale/ja.js',
      flag: '🇯🇵',
      flagLabel: 'Flag of Japan',
    },
    {
      code: 'ko',
      name: 'Korean',
      nativeName: '한국어',
      direction: 'ltr',
      translationFile: 'locale/ko.js',
      flag: '🇰🇷',
      flagLabel: 'Flag of South Korea',
    },
    {
      code: 'pl',
      name: 'Polish',
      nativeName: 'Polski',
      direction: 'ltr',
      translationFile: 'locale/pl.js',
      flag: '🇵🇱',
      flagLabel: 'Flag of Poland',
    },
    {
      code: 'pt-PT',
      name: 'Portuguese (Portugal)',
      nativeName: 'Português - Portugal',
      direction: 'ltr',
      translationFile: 'locale/pt-PT.js',
      aliases: ['pt'],
      flag: '🇵🇹',
      flagLabel: 'Flag of Portugal',
    },
    {
      code: 'pt-BR',
      name: 'Portuguese (Brazil)',
      nativeName: 'Português - Brasil',
      direction: 'ltr',
      translationFile: 'locale/pt-BR.js',
      flag: '🇧🇷',
      flagLabel: 'Flag of Brazil',
    },
    {
      code: 'ru',
      name: 'Russian',
      nativeName: 'Русский',
      direction: 'ltr',
      translationFile: 'locale/ru.js',
      flag: '🇷🇺',
      flagLabel: 'Flag of Russia',
    },
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Español',
      direction: 'ltr',
      translationFile: 'locale/es.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'sv',
      name: 'Swedish',
      nativeName: 'Svenska',
      direction: 'ltr',
      translationFile: 'locale/sv.js',
      flag: '🇸🇪',
      flagLabel: 'Flag of Sweden',
    },
    {
      code: 'tr',
      name: 'Turkish',
      nativeName: 'Türkçe',
      direction: 'ltr',
      translationFile: 'locale/tr.js',
      flag: '🇹🇷',
      flagLabel: 'Flag of Turkey',
    },
    {
      code: 'uk',
      name: 'Ukrainian',
      nativeName: 'Українська',
      direction: 'ltr',
      translationFile: 'locale/uk.js',
      flag: '🇺🇦',
      flagLabel: 'Flag of Ukraine',
    },
  ]);

  const SUPPORTED_LOCALES = Object.freeze(LOCALE_DEFINITIONS.map(({ code }) => code));
  const VALID_LOCALES = new Set(SUPPORTED_LOCALES);
  const LOCALE_ALIASES = Object.freeze(
    LOCALE_DEFINITIONS.reduce((aliases, locale) => {
      for (const alias of locale.aliases || []) {
        aliases[alias] = locale.code;
      }
      return aliases;
    }, {})
  );
  const LOCALE_LABELS = Object.freeze(
    LOCALE_DEFINITIONS.reduce((labels, locale) => {
      const displayName = locale.nativeName
        ? `${locale.code} - ${locale.name} (${locale.nativeName})`
        : `${locale.code} - ${locale.name}`;
      labels[locale.code] = displayName;
      return labels;
    }, {})
  );
  SUPPORTED_LOCALES.map((code) => LOCALE_LABELS[code]).join(' / ');

  const TRANSLATIONS = {
    af: localeAf,
    ca: localeCa,
    'zh-TW': localeZhTW,
    cs: localeCs,
    da: localeDa,
    nl: localeNl,
    'en-US': localeEnUS,
    fi: localeFi,
    fr: localeFr,
    de: localeDe,
    el: localeEl,
    he: localeHe,
    hu: localeHu,
    it: localeIt,
    ja: localeJa,
    ko: localeKo,
    pl: localePl,
    'pt-PT': localePtPT,
    'pt-BR': localePtBR,
    ru: localeRu,
    es: localeEs,
    sv: localeSv,
    tr: localeTr,
    uk: localeUk,
  };

  /**
   * Returns the canonical locale for a supported locale string or alias.
   * Matching is case-insensitive after exact matches are checked.
   *
   * @param {string} lang Locale string or alias (e.g. 'en', 'fr', 'zh-TW').
   * @returns {string} Canonical locale code, or an empty string when unsupported.
   */
  function normalizeLocale(lang) {
    const s = typeof lang === 'string' ? lang.trim() : '';
    if (VALID_LOCALES.has(s)) {
      return s;
    }
    if (Object.hasOwn(LOCALE_ALIASES, s)) {
      return LOCALE_ALIASES[s];
    }
    const normalized = s.toLowerCase();
    const found = Array.from(VALID_LOCALES).find((locale) => locale.toLowerCase() === normalized);
    return (
      found ||
      Object.entries(LOCALE_ALIASES).find(([alias]) => alias.toLowerCase() === normalized)?.[1] ||
      ''
    );
  }

  /**
   * Returns a valid canonical locale, falling back to the default when unsupported.
   *
   * @param {string} lang Locale string to validate.
   * @returns {string} Validated canonical locale.
   */
  function getLocale(lang) {
    return normalizeLocale(lang) || DEFAULT_LOCALE;
  }

  /**
   * Navigates a nested object following dot-separated key path segments.
   *
   * @param {object} obj Root object.
   * @param {string[]} parts Key path segments.
   * @returns {*} Value at the path, or undefined.
   */
  function getNestedValue(obj, parts) {
    let current = obj;
    for (const part of parts) {
      if (current == null || typeof current !== 'object') {
        return undefined;
      }
      current = current[part];
    }
    return current;
  }

  /**
   * Returns the raw translated value (string, array or object) for a key,
   * falling back to en-US when the key is missing in the requested locale.
   *
   * @param {string} key Dot-separated translation key.
   * @param {string} locale Locale code.
   * @returns {*} Raw value, or undefined when not found.
   */
  function tRaw(key, locale) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    const value = getNestedValue(TRANSLATIONS[lang], parts);
    return value === undefined && lang !== DEFAULT_LOCALE
      ? getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts)
      : value;
  }

  /**
   * Says whether a locale is written from right to left.
   *
   * @param {string} locale Locale code.
   * @returns {boolean} True for a right-to-left locale.
   */
  function isRtl(locale) {
    const lang = getLocale(locale);
    return LOCALE_DEFINITIONS.find((d) => d.code === lang)?.direction === 'rtl';
  }

  /**
   * Returns the text direction CSS for a locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getDirectionStyle(locale) {
    return isRtl(locale) ? 'direction:rtl;text-align:right;' : '';
  }

  // Keeps a block of English, such as a creature's own text, left to right.
  const LTR_BLOCK_STYLE = 'direction:ltr;text-align:left;';

  // Keeps code left to right inside right-to-left text.
  const LTR_CODE_STYLE = `${LTR_BLOCK_STYLE}unicode-bidi:embed;display:inline-block;`;

  // A chat command, with the plain words and options after it.
  const COMMAND_IN_TEXT = /(![a-z][\w-]*(?: -{0,2}[a-z][\w-]*)*)/i;

  // An option such as --update (not a hyphen inside a word).
  const OPTION_IN_TEXT = /(?<![\p{L}\p{N}])--?[a-z][\w-]*/giu;

  // A bonus such as +3 (not a range such as 19-20). Right to left would show
  // its sign on the wrong side; an invisible left-to-right mark stops that.
  const BONUS_IN_TEXT = /(?<![\p{L}\p{N}])[+-]\d/gu;

  /**
   * Returns the CSS that keeps a block of English left to right in a
   * right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getEnglishDirectionStyle(locale) {
    return isRtl(locale) ? LTR_BLOCK_STYLE : '';
  }

  /**
   * Keeps a piece of English left to right inside right-to-left text, with
   * invisible isolate marks, so it works in button labels and escaped text too.
   * Other languages get it back unchanged.
   *
   * @param {string} text Text or inline HTML.
   * @param {string} locale Locale code.
   * @returns {string} The same text, marked for a right-to-left locale.
   */
  function isolateEnglish(text, locale) {
    return text && isRtl(locale) ? `\u2066${text}\u2069` : text;
  }

  /**
   * Returns the CSS that keeps code left to right in a right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getCodeDirectionStyle(locale) {
    return isRtl(locale) ? LTR_CODE_STYLE : '';
  }

  /**
   * Keeps the commands, options and bonuses in a piece of text left to right.
   *
   * @param {string} text Text between two tags.
   * @returns {string} HTML.
   */
  function ltrSpans(text) {
    const ltr = (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`;
    // split keeps the commands it splits on, at the odd places
    return text
      .split(COMMAND_IN_TEXT)
      .map((part, i) =>
        i % 2
          ? ltr(part)
          : part.replaceAll(OPTION_IN_TEXT, ltr).replaceAll(BONUS_IN_TEXT, '\u200E$&')
      )
      .join('');
  }

  /**
   * Keeps the chat commands and bonuses shown in a message or handout left to
   * right, so a right-to-left language does not move a command's "!" or a
   * bonus's "+" to its far end. Other languages get the HTML back unchanged.
   *
   * @param {string} html Trusted HTML.
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function keepCodeLtr(html, locale) {
    if (!isRtl(locale)) {
      return html;
    }
    // Only text is searched: a tag holds the commands of links
    const [start, ...rest] = html.split('<');
    let inCode = false;
    const parts = rest.map((part) => {
      const end = part.indexOf('>');
      const tag = part.slice(0, end);
      const text = part.slice(end + 1);
      if (/^\/?code\b/.test(tag)) {
        inCode = !tag.startsWith('/');
      }
      const opened = tag === 'code' ? `code style="${LTR_CODE_STYLE}"` : tag;
      return `<${opened}>${inCode ? text : ltrSpans(text)}`;
    });
    return ltrSpans(start) + parts.join('');
  }

  /**
   * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
   * Falls back to en-US when the key is missing in the requested locale.
   * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
   *
   * @param {string} key Dot-separated translation key (e.g. 'errors.noTokensSelected').
   * @param {string} locale Locale code.
   * @param {object} [vars] Interpolation variables mapped to {placeholder} names.
   * @returns {string} Translated and interpolated string. Returns the key when not found.
   */
  function t(key, locale, vars = {}) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    let value = getNestedValue(TRANSLATIONS[lang], parts);

    if (value === undefined && lang !== DEFAULT_LOCALE) {
      value = getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts);
    }

    if (typeof value !== 'string') {
      return key;
    }

    return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
  }

  // What a creature's journal holds: its CGen_ attributes and its abilities.
  // Pure: nothing here touches Roll20, so the tests can check it directly.

  /**
   * Lists the CGen_ attributes for a creature. The names are 1.32's, so macros
   * written against them keep working; bonuses are written with their sign
   * ("+3") as 1.32 wrote them.
   *
   * @param {object} creature Parsed creature.
   * @param {number} hp Hit points to give it (average or rolled).
   * @returns {{name: string, current: string|number, max?: string|number}[]} Attributes.
   */
  function attributePlan(creature, hp) {
    const f = (field) => fieldValue(creature, field);
    const both = (name, value) => ({ name, current: value, max: value });
    return [
      { name: ATTR_MARK, current: 'true' },
      { name: 'CGen_name', current: f('name') },
      { name: 'CGen_CR', current: f('cr') },
      { name: 'CGen_xp', current: f('xp') },
      both('CGen_Size', f('size')),
      { name: 'CGen_Type', current: f('type') },
      { name: 'CGen_Alignment', current: f('alignment') },
      both('CGen_Init', signed(f('init'))),
      { name: 'CGen_Perception', current: signed(Number(f('perception')) || 0) },
      both('CGen_Str', f('str')),
      both('CGen_Dex', f('dex')),
      both('CGen_Con', f('con')),
      both('CGen_Int', f('int')),
      both('CGen_Wis', f('wis')),
      both('CGen_Cha', f('cha')),
      both('CGen_Base Atk', signed(f('bab'))),
      both('CGen_CMB', signed(f('cmb'))),
      both('CGen_CMD', f('cmd')),
      both('CGen_AC', f('ac')),
      both('CGen_touch', f('touch')),
      both('CGen_flat-footed', f('flatFooted')),
      both('CGen_hp', hp),
      both('CGen_Fort', signed(f('fort'))),
      both('CGen_Ref', signed(f('ref'))),
      both('CGen_Will', signed(f('will'))),
      { name: 'CGen_Speed', current: f('speed') },
      { name: 'CGen_SR', current: f('sr') },
      { name: 'CGen_DR', current: f('dr') },
      { name: ATTR_DATA, current: JSON.stringify(creature) },
    ];
  }

  /**
   * Lists the abilities for a creature. Each is a short Mod command naming the
   * character by its ID, so renaming the journal breaks nothing (1.32's
   * abilities called each other by name).
   *
   * @param {object} creature Parsed creature.
   * @param {string} charId Character ID.
   * @param {string} lang Locale for the ability names.
   * @returns {{name: string, action: string, istokenaction: boolean}[]} Abilities.
   */
  function abilityPlan(creature, charId, lang) {
    const act = (what) => `${COMMAND} act ${charId} ${what}`;
    const list = [
      { key: 'init', what: 'init' },
      { key: 'fort', what: 'save fort' },
      { key: 'ref', what: 'save ref' },
      { key: 'will', what: 'save will' },
    ];
    if (creature.melee.length || creature.ranged.length) {
      list.push({ key: 'attacks', what: 'attacks' });
    }
    list.push({ key: 'skills', what: 'skills' });
    if (creature.spellBlocks.length) {
      list.push({ key: 'spells', what: 'spells' });
    }
    if (
      creature.specialAbilities.length ||
      creature.specialAttacks.length ||
      creature.defensive.abilities.length ||
      creature.sq.length
    ) {
      list.push({ key: 'specials', what: 'specials' });
    }
    list.push({ key: 'statblock', what: 'statblock' });
    if (creature.flavour) {
      list.push({ key: 'describe', what: 'describe' });
    }
    return list.map(({ key, what }) => ({
      name: t(`abilities.${key}`, lang),
      action: act(what),
      istokenaction: true,
    }));
  }

  // Ability names 1.32 made. --update removes these from an old journal before
  // adding the new abilities. Names a GM gave their own abilities are unlikely
  // to match these.
  const LEGACY_ABILITY = [
    /^(?:INIT|F|R|W|ATK|RNG|CMB|CL|Attacks|Skills|Feats|SQ|Defenses|Abilities|Specials|Items|Gear|Tactics)$/,
    /^(?:ATK(?:\[[A-Z]\])?|RNG(?:\[[A-Z]\])?|SK|SP|SA|Gear|Tactics)[-_]/,
  ];

  /**
   * Says whether an ability name is one 1.32 made.
   *
   * @param {string} name Ability name.
   * @returns {boolean} True for a 1.32 ability.
   */
  function isLegacyAbility(name) {
    return LEGACY_ABILITY.some((re) => re.test(name));
  }

  // Making and rebuilding a creature's journal: the character, its attributes,
  // its abilities, its notes, and the sheet profile's attributes.

  /**
   * Sets an attribute on a character, making it when missing.
   *
   * @param {string} charId Character ID.
   * @param {string} name Attribute name.
   * @param {string|number|undefined} current Current value, left alone when undefined.
   * @param {string|number} [max] Maximum, left alone when undefined.
   * @returns {object} The attribute.
   */
  function setAttribute(charId, name, current, max) {
    const [found] = findObjs({ _type: 'attribute', _characterid: charId, name });
    const values = {};
    if (current !== undefined) {
      values.current = current ?? '';
    }
    if (max !== undefined) {
      values.max = max ?? '';
    }
    if (found) {
      found.set(values);
      return found;
    }
    return createObj('attribute', { characterid: charId, name, current: '', ...values });
  }

  /**
   * Reads the creature stored on a character by CreatureGen 2.
   *
   * @param {string} charId Character ID.
   * @returns {object|null} Parsed creature, or null when the character has none.
   */
  function storedCreature(charId) {
    const [attr] = findObjs({ _type: 'attribute', _characterid: charId, name: ATTR_DATA });
    if (!attr) {
      return null;
    }
    try {
      const creature = JSON.parse(toText(attr.get('current')));
      return isRecord(creature) && creature.name !== undefined ? creature : null;
    } catch {
      return null;
    }
  }

  /**
   * Says whether CreatureGen (any version) made a character.
   *
   * @param {string} charId Character ID.
   * @returns {boolean} True when it did.
   */
  function isCreatureGenCharacter(charId) {
    return findObjs({ _type: 'attribute', _characterid: charId, name: ATTR_MARK }).length > 0;
  }

  /**
   * Turns statblock text into HTML for the GM notes, one paragraph per line.
   *
   * @param {string[]} lines Statblock lines.
   * @returns {string} HTML.
   */
  function statblockHtml(lines) {
    return lines.map((l) => `<p>${escapeHtml(l)}</p>`).join('');
  }

  /**
   * Builds the bio: the flavour text and the statblock's source.
   *
   * @param {object} creature Parsed creature.
   * @returns {string} HTML.
   */
  function bioHtml(creature) {
    const parts = [];
    if (creature.flavour) {
      parts.push(`<p><em>${escapeHtml(creature.flavour)}</em></p>`);
    }
    const line = [creature.alignment, creature.size, creature.type].filter(Boolean).join(' ');
    if (line) {
      parts.push(`<p>${escapeHtml(line)}</p>`);
    }
    if (creature.source) {
      parts.push(`<p>${escapeHtml(creature.source)}</p>`);
    }
    return parts.join('');
  }

  /**
   * Works out the hit points a new creature gets.
   *
   * @param {object} creature Parsed creature.
   * @param {object} settings Mod settings.
   * @returns {number|null} Hit points.
   */
  function hitPointsFor(creature, settings) {
    if (settings.hitPoints === 'roll') {
      const rolled = rollHitPoints(creature);
      if (rolled !== null) {
        return rolled;
      }
    }
    return creature.hp.hp;
  }

  /**
   * Writes the attributes, abilities and profile fields onto a character,
   * removing the abilities this Mod made before (its own, listed in the old
   * data, or 1.32's by name). Abilities the GM added are kept.
   *
   * @param {object} character Roll20 character.
   * @param {object} creature Parsed creature.
   * @param {{hp: number|null, lang: string, profile: object[]}} options Hit points, ability-name locale and profile mapping.
   * @returns {{abilities: string[]}} The names of the abilities made.
   */
  function fillCharacter(character, creature, { hp, lang, profile = [] }) {
    const charId = character.id;
    const old = storedCreature(charId);
    const oldNames = new Set(Array.isArray(old?.meta?.abilities) ? old.meta.abilities : []);
    const legacy = !old && isCreatureGenCharacter(charId);
    for (const ability of findObjs({ _type: 'ability', _characterid: charId })) {
      const name = toText(ability.get('name'));
      if (oldNames.has(name) || (legacy && isLegacyAbility(name))) {
        ability.remove();
      }
    }
    const abilities = abilityPlan(creature, charId, lang);
    const stored = { ...creature, meta: { abilities: abilities.map((a) => a.name) } };
    for (const attr of attributePlan(stored, hp ?? '')) {
      setAttribute(charId, attr.name, attr.current, attr.max);
    }
    for (const ability of abilities) {
      createObj('ability', { characterid: charId, ...ability });
    }
    for (const mapping of profile) {
      writeMapping(charId, creature, mapping, hp);
    }
    return { abilities: abilities.map((a) => a.name) };
  }

  /**
   * Writes one sheet template mapping onto a character.
   *
   * @param {string} charId Character ID.
   * @param {object} creature Parsed creature.
   * @param {{field: string, attribute: string, max: boolean, value?: string}} mapping Mapping.
   * @param {number|null} hp Hit points chosen for the import.
   * @returns {void}
   */
  function writeMapping(charId, creature, { field, attribute, max, value: fixed }, hp) {
    let value = fixed;
    if (value === undefined) {
      value = field === 'hp' && hp !== null ? hp : fieldValue(creature, field);
    }
    if (value === undefined) {
      // A skill the creature does not have: clear it if an earlier import
      // wrote it, otherwise leave the sheet's attribute alone.
      if (!findObjs({ _type: 'attribute', _characterid: charId, name: attribute }).length) {
        return;
      }
      value = '';
    }
    // Sheets keep text: the Pathfinder Community sheet's Parse stops at a
    // number where it expects text (fort_compendium 11, not "11").
    value = String(value ?? '');
    if (max) {
      setAttribute(charId, attribute, undefined, value);
    } else {
      setAttribute(charId, attribute, value);
    }
  }

  /**
   * Makes a new character for a creature.
   *
   * @param {object} creature Parsed creature.
   * @param {string[]} lines The statblock's lines, kept in the GM notes for --update.
   * @param {{name?: string, playerId?: string, avatar?: string, hp: number|null, lang: string, profile: object[]}} options Options.
   * @returns {object} Roll20 character.
   */
  function createCharacter(creature, lines, options) {
    const named = { ...creature, name: options.name || creature.name };
    const character = createObj('character', {
      name: named.name,
      inplayerjournals: options.playerId || '',
      controlledby: options.playerId || '',
      ...(options.avatar ? { avatar: options.avatar } : {}),
    });
    character.set('gmnotes', statblockHtml(lines));
    character.set('bio', bioHtml(named));
    fillCharacter(character, named, options);
    return character;
  }

  // Persistent state: state.CreatureGen. Settings, and a few notices.

  /**
   * Returns a fresh, empty state.
   *
   * @returns {object} State.
   */
  function createDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      version: SCRIPT_VERSION,
      settings: { ...DEFAULT_SETTINGS },
      notices: { useroptions: {}, legacyMigrated: false },
    };
  }

  /**
   * Cleans a stored state, filling in anything missing.
   *
   * @param {*} raw Stored state.
   * @returns {{state: object, fresh: boolean}} Clean state, and whether it is new.
   */
  function migrateState(raw) {
    const base = createDefaultState();
    if (!isRecord(raw)) {
      return { state: base, fresh: true };
    }
    const clean = {
      ...base,
      settings: { ...base.settings, ...(isRecord(raw.settings) ? raw.settings : {}) },
      notices: { ...base.notices, ...(isRecord(raw.notices) ? raw.notices : {}) },
    };
    // Anything a hand edit broke goes back to its default.
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      const checked = checkSetting(key, clean.settings[key]);
      clean.settings[key] = checked.ok ? checked.value : DEFAULT_SETTINGS[key];
    }
    for (const key of Object.keys(clean.settings)) {
      if (!(key in DEFAULT_SETTINGS)) {
        delete clean.settings[key];
      }
    }
    return { state: clean, fresh: false };
  }

  /**
   * Drops the state keys 1.32 left behind. They named card designs that are
   * gone, so nothing in them is kept.
   *
   * @param {object} store The Roll20 state object.
   * @returns {string[]} Keys dropped.
   */
  function dropLegacyState(store) {
    const dropped = [];
    for (const key of LEGACY_STATE_KEYS) {
      if (key in store) {
        delete store[key];
        dropped.push(key);
      }
    }
    return dropped;
  }

  /**
   * Loads and cleans state.CreatureGen.
   *
   * @returns {{fresh: boolean, legacy: string[]}} Whether this is a new install, and the 1.32 keys dropped.
   */
  function initialiseState() {
    const { state: clean, fresh } = migrateState(state[STATE_KEY]);
    clean.version = SCRIPT_VERSION;
    state[STATE_KEY] = clean;
    const legacy = dropLegacyState(state);
    return { fresh, legacy };
  }

  /**
   * Returns the persistent state, creating it when missing.
   *
   * @returns {object} State branch.
   */
  function getState() {
    if (!isRecord(state[STATE_KEY]) || state[STATE_KEY].schemaVersion !== SCHEMA_VERSION) {
      initialiseState();
    }
    return state[STATE_KEY];
  }

  /**
   * Returns the settings.
   *
   * @returns {object} Settings.
   */
  function getSettings() {
    return getState().settings;
  }

  /**
   * Returns the GM's language.
   *
   * @returns {string} Locale code.
   */
  function getLang() {
    return getLocale(getSettings().language);
  }

  /**
   * Checks a sheet template's name: "none", a built-in template's key, or the
   * name of a template handout (without its prefix).
   *
   * @param {*} value Proposed name.
   * @returns {{ok: boolean, value?: string}} The clean name when accepted.
   */
  function checkProfile(value) {
    const v = toText(value);
    if (!v || v.toLowerCase() === 'none') {
      return { ok: true, value: 'none' };
    }
    return v.length <= 80 && !isBuiltInName(v) ? { ok: true, value: v } : { ok: false };
  }

  /**
   * Checks and cleans a setting value.
   *
   * @param {string} key Setting name.
   * @param {*} value Proposed value.
   * @returns {{ok: boolean, value?: *}} The clean value when accepted.
   */
  function checkSetting(key, value) {
    if (!(key in DEFAULT_SETTINGS)) {
      return { ok: false };
    }
    if (key === 'language') {
      const locale = normalizeLocale(value);
      return locale ? { ok: true, value: locale } : { ok: false };
    }
    if (BOOLEAN_SETTINGS.includes(key)) {
      const b = parseBoolean(value);
      return b === null ? { ok: false } : { ok: true, value: b };
    }
    if (key in SETTING_CHOICES) {
      const v = toText(value)
        .toLowerCase()
        .replace(/^bar\s*/, '');
      return SETTING_CHOICES[key].includes(v) ? { ok: true, value: v } : { ok: false };
    }
    if (key === 'profile') {
      return checkProfile(value);
    }
    return { ok: false };
  }

  /**
   * Changes a setting after checking its value.
   *
   * @param {string} key Setting name.
   * @param {*} value New value.
   * @returns {boolean} True when the value was accepted.
   */
  function setSetting(key, value) {
    const checked = checkSetting(key, value);
    if (!checked.ok) {
      return false;
    }
    getSettings()[key] = checked.value;
    return true;
  }

  /**
   * Finds the One-Click useroptions branch for this Mod. Roll20 keys it by the
   * lower-cased script name.
   *
   * @returns {object|null} The options, or null when there are none.
   */
  function oneClickOptions() {
    if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
      return null;
    }
    const key = Object.keys(globalconfig).find(
      (k) => k.toLowerCase().replaceAll(/[^a-z]/g, '') === 'creaturegen'
    );
    const branch = key ? globalconfig[key] : null;
    if (!isRecord(branch)) {
      return null;
    }
    return isRecord(branch.useroptions) ? branch.useroptions : branch;
  }

  /**
   * Applies the One-Click useroptions the GM has changed since they were last
   * applied, so settings changed in chat survive a restart.
   *
   * @returns {string[]} Options applied.
   */
  function applyGlobalConfig() {
    const options = oneClickOptions();
    if (!options) {
      return [];
    }
    const s = getState();
    const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
    const changed = [];
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      if (!(key in options)) {
        continue;
      }
      // An unticked checkbox arrives as false or ''; a ticked one as its value string.
      const unticked = options[key] === false || options[key] === '';
      const raw = unticked && BOOLEAN_SETTINGS.includes(key) ? 'off' : options[key];
      if (raw === applied[key]) {
        continue;
      }
      applied[key] = raw;
      if (toText(raw) !== '' && setSetting(key, raw)) {
        changed.push(key);
      }
    }
    s.notices.useroptions = applied;
    return changed;
  }

  // Pieces of the creature cards: roll results, rule links and rows.

  /**
   * Shows a roll result as a box, with the dice in its tooltip.
   *
   * @param {{total: number, expr: string, detail: string}} roll Roll result.
   * @param {'threat'|'crit'|'fumble'|''} [mark] How to mark it.
   * @returns {string} HTML.
   */
  function rollBox(roll, mark = '') {
    const border =
      { threat: COLOR_THREAT, crit: COLOR_CRIT, fumble: COLOR_FUMBLE }[mark] || COLOR_BORDER;
    const style = [
      'display:inline-block',
      'min-width:1.8em',
      'padding:0 4px',
      'text-align:center',
      'font-weight:bold',
      `background:${COLOR_ROLL_BG}`,
      `color:${COLOR_TEXT}`,
      `border:2px solid ${border}`,
      'border-radius:3px',
    ].join(';');
    const title = `${roll.expr} = ${roll.detail}`;
    return `<span title="${escapeHtml(title)}" style="${style}">${roll.total}</span>`;
  }

  /**
   * Builds a row of a creature card: a label, then values.
   *
   * @param {string} labelHtml Label (trusted HTML).
   * @param {string} valueHtml Value (trusted HTML).
   * @returns {string} HTML.
   */
  function cardRow(labelHtml, valueHtml) {
    // The value sits at the far edge from its label
    const valueAlign = isRtl(getLang()) ? 'left' : 'right';
    return [
      '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
      `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:top">${labelHtml}</td>`,
      `<td style="text-align:${valueAlign};vertical-align:top">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
  }

  /**
   * Builds a small grey note line.
   *
   * @param {string} text Text (escaped here).
   * @returns {string} HTML.
   */
  function noteLine(text) {
    return `<div style="color:${COLOR_MUTED};font-size:0.85em">${escapeHtml(text)}</div>`;
  }

  /**
   * Builds a paragraph of the statblock's own text, which is always English.
   *
   * @param {string} text Text (escaped here).
   * @param {string} [tag=''] A tag to put round the text, such as 'em'.
   * @returns {string} HTML.
   */
  function englishText(text, tag = '') {
    const direction = getEnglishDirectionStyle(getLang());
    const style = direction && ` style="${direction}"`;
    const inner = tag ? `<${tag}>${escapeHtml(text)}</${tag}>` : escapeHtml(text);
    return `<div${style}>${inner}</div>`;
  }

  /**
   * Builds a labelled paragraph: "<b>Label</b> text".
   *
   * @param {string} label Label (escaped here).
   * @param {string} html Text (trusted HTML).
   * @returns {string} HTML.
   */
  function labelled(label, html) {
    return `<div style="margin:2px 0"><strong style="color:${COLOR_ACCENT}">${escapeHtml(label)}</strong> ${html}</div>`;
  }

  // Metamagic words a statblock puts before a spell's name. Elemental, persistent
  // and silent are left out: they begin real spells (silent image).
  const METAMAGIC_WORDS = [
    'bouncing',
    'dazing',
    'disruptive',
    'ectoplasmic',
    'empowered',
    'enlarged',
    'extended',
    'focused',
    'heightened',
    'intensified',
    'lingering',
    'maximized',
    'merciful',
    'quickened',
    'reach',
    'rime',
    'selective',
    'sickening',
    'still',
    'thanatopic',
    'thundering',
    'toppling',
    'widened',
  ];
  const METAMAGIC = new RegExp(String.raw`^(?:(?:${METAMAGIC_WORDS.join('|')})\s+)+`, 'i');

  /**
   * Links a rule's name to the chosen reference site.
   *
   * @param {string} name Spell, feat or skill name.
   * @param {'spell'|'feat'|'skill'|'search'} kind What it is.
   * @param {string} site Setting: 'aon', 'd20pfsrd' or 'off'.
   * @returns {string} HTML: a link, or the name alone.
   */
  function ruleLink(name, kind, site) {
    const base = LINK_SITES[site]?.[kind];
    const text = escapeHtml(name);
    if (!base) {
      return text;
    }
    // Skills: "Knowledge (local)" is listed under "Knowledge". Spells: a
    // metamagic word ("maximized fireball") is not part of the spell's name.
    let target = name;
    if (kind === 'skill') {
      const open = name.indexOf('(');
      target = open === -1 ? name : name.slice(0, open).trimEnd();
    } else if (kind === 'spell') {
      target = name.replace(METAMAGIC, '');
    }
    const url = `${base}${encodeURIComponent(target.trim()).replaceAll('%20', '+')}`;
    return `<a href="${escapeHtml(url)}" style="color:${COLOR_ACCENT};text-decoration:underline">${text}</a>`;
  }

  // Shared look of the Mod's handouts and chat sections. The Help handout, the
  // Command Deck and the Check handout are built from the same page, header and
  // section styles, and chat cards use the same section band, so every heading
  // looks alike wherever it appears.

  // The section band: a dark band in small capitals, in the accent colour, with
  // a bar on the left. Each place adds its own size and margins. The font is
  // set because Roll20 gives handout headings a font without small capitals.
  const SECTION_BAND = `font-family:Arial,sans-serif;background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};line-height:1.4;`;

  const HANDOUT_STYLE = {
    outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
    header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
    h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
    subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
    h2: `${SECTION_BAND}margin:16px 0 6px 0;font-size:1.15em;`,
    h3: `color:${COLOR_ACCENT};margin:12px 0 4px 0;font-size:1em;font-weight:bold;`,
    p: `color:${COLOR_TEXT};margin:6px 0;`,
    li: `color:${COLOR_TEXT};margin:3px 0;`,
    table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
    th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
    td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
    // Roll20 gives handout code a light background of its own, so set one here
    code: `font-family:monospace;color:#d9c2ff;background:${COLOR_HEADER_BG};border:1px solid ${COLOR_BORDER};border-radius:3px;padding:1px 5px;white-space:pre-wrap;`,
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
    btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
    section: `${SECTION_BAND}margin:12px 0 4px 0;`,
    desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
  };

  /**
   * Builds a handout table.
   *
   * @param {string[]} headings Column headings (escaped here).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @returns {string} HTML string.
   */
  function handoutTable(headings, rows) {
    const s = HANDOUT_STYLE;
    const th = isRtl(getLang()) ? `${s.th}text-align:right;` : s.th;
    const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
    const body = rows
      .map((cells) => '<tr>' + cells.map((c) => `<td style="${s.td}">${c}</td>`).join('') + '</tr>')
      .join('');
    return `<table style="${s.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Builds a section heading for a handout.
   *
   * @param {string} text Heading text (escaped here).
   * @returns {string} HTML string.
   */
  function handoutSection(text) {
    return `<h2 style="${HANDOUT_STYLE.h2}">${escapeHtml(text)}</h2>`;
  }

  /**
   * Builds a handout's header band: the title, then the subtitle. The Mod's icon
   * is the handout's journal avatar, which Roll20 already shows above the notes.
   *
   * @param {string} title Title text (escaped here).
   * @param {string} subtitle Subtitle text (escaped here).
   * @returns {string} HTML string.
   */
  function handoutHeader(title, subtitle) {
    const s = HANDOUT_STYLE;
    return `<div style="${s.header}"><h1 style="${s.h1}">${escapeHtml(title)}</h1><p style="${s.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  /**
   * Builds a whole handout: the header band with the Mod's name and a subtitle,
   * the body, and a footer.
   *
   * @param {string} lang Locale code (for right-to-left languages).
   * @param {string} subtitle Subtitle text (escaped here).
   * @param {string} body Body HTML (trusted).
   * @param {string} [footer] Footer text (escaped here).
   * @returns {string} HTML string.
   */
  function handoutPage(lang, subtitle, body, footer = '') {
    const s = HANDOUT_STYLE;
    const html = `<div style="${s.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, subtitle)}
    ${body}
    ${footer ? `<div style="${s.footer}">${escapeHtml(footer)}</div>` : ''}
  </div>`;
    return keepCodeLtr(html, lang);
  }

  const CHAT_CARD_STYLE = [
    'width:100%',
    'border-radius:4px',
    'box-shadow:1px 1px 3px rgba(0,0,0,0.4)',
    'text-align:left',
    'margin:2px auto',
    `border:1px solid ${COLOR_BORDER}`,
    `color:${COLOR_TEXT}`,
    `background-image:-webkit-linear-gradient(135deg,${COLOR_CARD_BG_TOP} 0%,${COLOR_CARD_BG_BOTTOM} 100%)`,
    `background-color:${COLOR_CARD_BG_BOTTOM}`,
    'overflow:hidden',
  ].join(';');

  const CHAT_HEADER_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_HEADER_TEXT}`,
    'padding:4px 8px',
    `border-bottom:2px solid ${COLOR_ACCENT}`,
    'font-variant:small-caps',
    'font-weight:bold',
    'font-size:1.05em',
    'text-align:center',
    'letter-spacing:0.05em',
  ].join(';');

  const CHAT_CONTENT_STYLE = 'padding:5px 8px;line-height:1.5';

  // The Mod's icon at the left of every card header (house style).
  const CHAT_ICON_STYLE =
    'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

  // Small print under an item or at the foot of a card.
  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

  // Section headers look the same in chat cards, the Help handout and the
  // Command Deck: the shared section band, a little smaller in chat.
  const SECTION_LABEL_STYLE = `${SECTION_BAND}margin:8px 0 4px 0;font-size:1.05em;`;

  const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0`;

  /**
   * Adds the text direction of the language in use to a box's style. It goes
   * last, because it has to win over a card's own text-align.
   *
   * @param {string} style CSS declarations.
   * @returns {string} The same CSS, with the direction for a right-to-left language.
   */
  function directed(style) {
    const direction = getDirectionStyle(getLang());
    return direction ? `${style};${direction}` : style;
  }

  /**
   * Returns the whisper target for a player: "gm" for a GM or a Mod's command,
   * else the player's quoted name.
   *
   * Double quotes are stripped so the name is safe inside /w "name".
   *
   * @param {string} [playerId] Roll20 player ID.
   * @returns {string} Whisper target text.
   */
  function whisperTarget(playerId) {
    const player = playerId && playerId !== 'API' ? getObj('player', playerId) : null;
    if (!player || (typeof playerIsGM === 'function' && playerIsGM(playerId))) {
      return 'gm';
    }
    return `"${String(player.get('displayname') || playerId).replaceAll('"', '')}"`;
  }

  /**
   * Sends a styled card whispered to a player, or to every GM when no player is given.
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} title Card header text.
   * @param {string|string[]} content HTML body content.
   * @returns {void}
   */
  function whisper(playerId, title, content) {
    const body = Array.isArray(content) ? content.join('') : content;
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${buildCard(title, body)}`, null, {
      noarchive: true,
    });
  }

  /**
   * Sends an error whispered to a player (or every GM).
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} message What went wrong.
   * @param {string} [hint] How to fix it.
   * @returns {void}
   */
  function whisperError(playerId, message, hint) {
    const style = [
      `background:${COLOR_ERROR_BG}`,
      `color:${COLOR_ERROR_TEXT}`,
      `border:1px solid ${COLOR_ERROR_BORDER}`,
      'padding:4px 8px',
      'border-radius:4px',
      'font-size:0.95em',
    ].join(';');
    const hintHtml = hint
      ? `<div style="margin-top:3px;font-size:0.9em">${escapeHtml(hint)}</div>`
      : '';
    const html = keepCodeLtr(
      `<div style="${directed(style)}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`,
      getLang()
    );
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
  }

  /**
   * Builds a styled chat card.
   *
   * @param {string} title Header text (escaped).
   * @param {string} body Body HTML (trusted).
   * @returns {string} HTML string.
   */
  function buildCard(title, body) {
    const icon = HANDOUT_ICON
      ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`
      : '';
    const html = [
      `<div style="${directed(CHAT_CARD_STYLE)}">`,
      `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, getLang());
  }

  // Aligned buttons (house rule, 2026-12-09, Blood and Honor's method): every
  // button in a grid or a column of rows has the same width and height and
  // lines up with its neighbours. Each button is a one-cell table with a set
  // height, inside a cell of a fixed width: labels wrap instead of widening a
  // button, the height is set from the longest label so a wrapped label does
  // not leave the other buttons shorter, and a row made taller by its label
  // does not stretch the button.

  // Usable width of a chat card's body; the usual character width at the
  // buttons' font size (lower-case letters and digits, measured in Roll20,
  // rounded up); and the border and padding around a button's text. Used to
  // guess how many lines a label needs.
  const CHAT_BODY_PX = 250;
  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;

  // The width of the button column in rows of a label and a button.
  const VALUE_BUTTON_PX = 120;

  // Rows and grids use the same spacing, so their buttons share a right-hand edge.
  const BUTTON_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

  /**
   * Describes a button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label (a flag).
   * @returns {{label: string, command: string, primary: boolean, prefixHtml: string}} Button.
   */
  function button(label, command, options = {}) {
    return {
      label: String(label),
      command,
      primary: Boolean(options.primary),
      prefixHtml: options.prefixHtml || '',
    };
  }

  /**
   * Guesses a character's width in pixels in a chat button (Roll20's Proxima
   * Nova at 12.3 px, measured in the browser; rounded up a little).
   *
   * @param {string} c One character.
   * @returns {number} Width in pixels.
   */
  function charWidth(c) {
    if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/.test(c)) {
      return 12.5;
    }
    if (/[ijlI.,:;'!|]/.test(c)) {
      return 3;
    }
    if (/[\sftr()[\]\-1]/.test(c)) {
      return 4.2;
    }
    if (/[mwMWOQ%≤✕@]/.test(c)) {
      return 10.5;
    }
    if (/[A-Z]/.test(c)) {
      return 8.8;
    }
    return CHAR_PX;
  }

  /**
   * Guesses how many lines a label takes in a button whose text area is
   * `room` pixels wide, wrapping between words as the browser does (and inside
   * a word that is longer than a line).
   *
   * @param {string} text Label.
   * @param {number} room Text width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function textLines(text, room) {
    const space = charWidth(' ');
    let lines = 1;
    let used = 0;
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const width = Array.from(word).reduce((sum, c) => sum + charWidth(c), 0);
      const needed = used ? used + space + width : width;
      if (needed <= room) {
        used = needed;
      } else if (width <= room) {
        lines += used ? 1 : 0;
        used = width;
      } else {
        lines += (used ? 1 : 0) + Math.ceil(width / room) - 1;
        used = width % room;
      }
    }
    return lines;
  }

  /**
   * Guesses how many lines the longest label needs in a button of a given width.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
   * @param {number} widthPx Button width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function buttonLines(buttons, widthPx) {
    const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
    const lines = buttons
      .filter(Boolean)
      .map((b) => textLines(b.label, b.prefixHtml ? room - 14 : room));
    return Math.max(1, ...lines);
  }

  /**
   * Draws one button as a table cell. The link is transparent and has no
   * border, so Roll20's own style for command links never shows.
   *
   * @param {object} b Button from button().
   * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
   * @returns {string} HTML table cell.
   */
  function buttonCell(b, { lines, width = '', colspan = 1 }) {
    const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
    const cell = [
      `background:${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BG}`,
      `border:1px solid ${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BORDER}`,
      'border-radius:3px',
      'padding:0',
      'text-align:center',
      'vertical-align:middle',
      `height:${height}em`,
    ].join(';');
    const anchor = [
      `color:${b.primary ? COLOR_BUTTON_TEXT : COLOR_TEXT}`,
      'background:transparent',
      'border:none',
      'display:block',
      'padding:1px 4px',
      'text-decoration:none',
      'font-size:0.9em',
      b.primary ? 'font-weight:bold' : '',
      `line-height:${BUTTON_LINE_EM}`,
      'white-space:normal',
      'overflow-wrap:anywhere',
    ]
      .filter(Boolean)
      .join(';');
    const span = colspan > 1 ? ` colspan="${colspan}"` : '';
    const outer = [
      'padding:0',
      'border:none',
      'vertical-align:middle',
      width ? `width:${width}` : '',
    ]
      .filter(Boolean)
      .join(';');
    // The button is a one-cell table of its own, so a row made taller by a
    // wrapped label does not stretch it.
    return [
      `<td${span} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr>`,
      `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
      '</tr></table></td>',
    ].join('');
  }

  /**
   * Lays buttons out in equal columns, every button the same size. A single
   * button left over on the last row takes the whole row; other short rows
   * keep the column widths.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
   * @param {number} [columns=2] Buttons per row.
   * @param {number} [widthPx=CHAT_BODY_PX] Width the grid has, to work out the height.
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2, widthPx = CHAT_BODY_PX) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) {
      return '';
    }
    const lines = buttonLines(list, widthPx / columns);
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        rows.push(`<tr>${buttonCell(row[0], { lines, colspan: columns })}</tr>`);
        continue;
      }
      const cells = row.map((b) => buttonCell(b, { lines, width }));
      while (cells.length < columns) {
        cells.push(`<td style="width:${width};border:none"></td>`);
      }
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
  }

  /**
   * Builds rows of a label with a button in a fixed-width column at the
   * right-hand edge, so the buttons of every row form one straight column of
   * one width and height.
   *
   * @param {Array<{label: string, button: object}>} rows Label text (escaped) and a button from button().
   * @param {{lines?: number}} [layout] Height in lines (worked out from the labels when left out).
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    const lines =
      layout.lines ||
      buttonLines(
        rows.map((r) => r.button),
        VALUE_BUTTON_PX
      );
    const layoutCell = { lines, width: VALUE_BUTTON_PX + 'px' };
    const body = rows.map(
      (row) =>
        `<tr><td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${escapeHtml(row.label)}</td>${buttonCell(row.button, layoutCell)}</tr>`
    );
    return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
  }

  /**
   * Builds a line of small print.
   *
   * @param {string} text Text (escaped).
   * @returns {string} HTML string.
   */
  function buildNote(text) {
    return `<div style="${NOTE_STYLE}">${escapeHtml(text)}</div>`;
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
   * Builds a locale's flag as a Twemoji image. Roll20 on Windows shows emoji
   * flags as letter pairs, so the flag is drawn from an SVG instead.
   *
   * @param {object} locale Locale metadata.
   * @returns {string} Trusted flag HTML, or an empty string when there is no flag.
   */
  function buildLocaleFlag(locale) {
    const label = escapeHtml(locale?.flagLabel || locale?.name || '');
    const url = flagAssetUrl(locale?.flag);
    if (!url) {
      return '';
    }
    return `<img src="${escapeHtml(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  }

  /**
   * Builds a section label.
   *
   * @param {string} text Label text.
   * @returns {string} HTML string.
   */
  function buildSectionLabel(text) {
    return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
  }

  /**
   * Builds a horizontal divider.
   *
   * @returns {string} HTML string.
   */
  function buildDivider() {
    return `<hr style="${DIVIDER_STYLE}">`;
  }

  // Rolling dice with Roll20, so results are Roll20's own (and the dice show
  // in its roll history), then reading them back to build a card.

  /**
   * @typedef {object} RollResult
   * @property {string} expr The expression rolled.
   * @property {number} total Total.
   * @property {number|null} natural The first die's face (the d20 of an attack or save).
   * @property {string} detail The dice as rolled, such as "(14)+11".
   */

  /**
   * Describes the dice of one inline roll as text: "(3+5)+4".
   *
   * @param {object} inline One entry of a message's inlinerolls.
   * @returns {{detail: string, natural: number|null}} Text, and the first die's face.
   */
  function describeInline(inline) {
    const parts = [];
    let natural = null;
    for (const roll of inline?.results?.rolls || []) {
      if (roll.type === 'R') {
        const faces = (roll.results || []).filter((r) => !r.d).map((r) => r.v);
        if (natural === null && faces.length) {
          natural = faces[0];
        }
        parts.push(`(${faces.join('+')})`);
      } else if (roll.type === 'M') {
        parts.push(String(roll.expr));
      }
    }
    return { detail: parts.join(''), natural };
  }

  /**
   * Works out which inline roll belongs to each [[ ]] of a message. Roll20 does
   * not keep the text's order in inlinerolls: the message content says which
   * one is where ("$[[0]] $[[2]] $[[1]]").
   *
   * @param {string} content The rolled message's content.
   * @param {number} count How many rolls were sent.
   * @returns {number[]} The inlinerolls index of each roll, in the order sent.
   */
  function inlineOrder(content, count) {
    const found = [...String(content ?? '').matchAll(/\$\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));
    return found.length === count ? found : Array.from({ length: count }, (_, i) => i);
  }

  /**
   * Rolls a list of dice expressions in one message and gives their results in
   * the same order.
   *
   * @param {string[]} exprs Expressions such as "1d20+11".
   * @returns {Promise<RollResult[]>} Results.
   */
  function rollAll(exprs) {
    if (!exprs.length) {
      return Promise.resolve([]);
    }
    const text = exprs.map((e) => `[[${e}]]`).join(' ');
    return new Promise((resolve) => {
      sendChat(SCRIPT_NAME, text, (ops) => {
        const inline = ops?.[0]?.inlinerolls || [];
        const order = inlineOrder(ops?.[0]?.content, exprs.length);
        resolve(
          exprs.map((expr, i) => {
            const roll = inline[order[i]];
            const { detail, natural } = describeInline(roll);
            return { expr, total: Number(roll?.results?.total ?? 0), natural, detail };
          })
        );
      });
    });
  }

  /**
   * Writes "1d20" plus a bonus as an expression: "1d20+5", "1d20-1".
   *
   * @param {string} dice Dice.
   * @param {number} bonus Bonus.
   * @returns {string} Expression.
   */
  function withBonus(dice, bonus) {
    const n = Number(bonus) || 0;
    if (n === 0) {
      return dice;
    }
    return n > 0 ? `${dice}+${n}` : `${dice}${n}`;
  }

  /**
   * Repeats damage dice for a critical hit: the dice and modifiers are rolled
   * (multiplier - 1) more times, as the rules multiply them.
   *
   * @param {string} dice Damage expression, such as "1d8+4".
   * @param {number} multi Critical multiplier.
   * @returns {string} The extra expression for the critical ("1d8+4+1d8+4" for ×3), or "" for none.
   */
  function critExtra(dice, multi) {
    const times = Math.max(0, (Number(multi) || 2) - 1);
    return Array.from({ length: times }, () => `(${dice})`).join('+');
  }

  // What a creature's abilities do: `!creaturegen act <character ID> <what>`.
  // Each one rolls with Roll20 and draws a card, or shows a menu card.

  const SAVES = ['fort', 'ref', 'will'];
  const ABILITIES$1 = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

  // The ability a caster's spells key off, by class. Spell-like abilities and
  // anything not listed use Charisma.
  const CASTING_ABILITY = [
    [/\b(?:wizard|magus|witch|alchemist|arcanist|investigator|psychic)\b/i, 'int'],
    [/\b(?:cleric|druid|ranger|inquisitor|shaman|warpriest|hunter|medium|occultist)\b/i, 'wis'],
  ];

  /**
   * Works out a spell block's concentration bonus. The statblock's own figure
   * is used when it gives one; else caster level plus the casting ability's
   * modifier.
   *
   * @param {object} block Spell block.
   * @param {object} creature Parsed creature.
   * @returns {number|null} Bonus, or null when the caster level is unknown.
   */
  function concentrationFor(block, creature) {
    if (typeof block.concentration === 'number') {
      return block.concentration;
    }
    if (typeof block.cl !== 'number') {
      return null;
    }
    let ability = 'cha';
    if (block.kind !== 'sla') {
      for (const [re, a] of CASTING_ABILITY) {
        if (re.test(block.caster)) {
          ability = a;
          break;
        }
      }
    }
    return block.cl + abilityMod(creature.abilities[ability]);
  }

  /**
   * Says whether a player may use a character's abilities: the GM, or a
   * player the character is controlled by.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {object} character Roll20 character.
   * @returns {boolean} True when allowed.
   */
  function canAct(playerId, character) {
    if (isGm(playerId)) {
      return true;
    }
    const owners = new Set(toText(character.get('controlledby')).split(','));
    return owners.has(playerId) || owners.has('all');
  }

  /**
   * Sends a creature card: a roll goes where the "Rolls go to" setting says,
   * anything else to the player who asked.
   *
   * @param {object} ctx Action context.
   * @param {string} title Card title.
   * @param {string[]} body Card body.
   * @param {{roll?: boolean, everyone?: boolean}} [how] A roll, or a card for everyone.
   * @returns {void}
   */
  function send(ctx, title, body, how = {}) {
    const card = buildCard(title, body.join(''));
    const as = `character|${ctx.character.id}`;
    const everyone = how.everyone || (how.roll && getSettings().rollsTo === 'public');
    if (everyone) {
      sendChat(as, card);
      return;
    }
    if (how.roll) {
      sendChat(as, `/w gm ${card}`);
      if (!isGm(ctx.playerId)) {
        whisperTo(ctx.playerId, as, card);
      }
      return;
    }
    whisperTo(ctx.playerId, as, card);
  }

  /**
   * Whispers a card to a player (or to the GM for a Mod's command).
   *
   * @param {string} playerId Roll20 player ID.
   * @param {string} as Who the message is from.
   * @param {string} card Card HTML.
   * @returns {void}
   */
  function whisperTo(playerId, as, card) {
    sendChat(as, `/w ${whisperTarget(playerId)} ${card}`, null, { noarchive: true });
  }

  /**
   * Builds a button that runs another action on the same creature.
   *
   * @param {object} ctx Action context.
   * @param {string} label Label.
   * @param {string} what Action and its arguments.
   * @returns {object} Button from button().
   */
  function actButton(ctx, label, what) {
    return button(label, `${COMMAND} act ${ctx.character.id} ${what}`);
  }

  /**
   * Adds tokens to the turn order, or changes their place in it.
   *
   * @param {string[]} tokenIds Token IDs.
   * @param {number} pr Initiative.
   * @returns {number} How many tokens were added or changed.
   */
  function addToTurnOrder(tokenIds, pr) {
    if (!tokenIds.length) {
      return 0;
    }
    let order = [];
    try {
      order = JSON.parse(toText(Campaign().get('turnorder')) || '[]');
    } catch {
      order = [];
    }
    if (!Array.isArray(order)) {
      order = [];
    }
    for (const id of tokenIds) {
      const token = getObj('graphic', id);
      const entry = order.find((e) => e?.id === id);
      if (entry) {
        entry.pr = pr;
      } else {
        order.push({ id, pr, custom: '', _pageid: token ? token.get('_pageid') : '' });
      }
    }
    Campaign().set('turnorder', JSON.stringify(order));
    return tokenIds.length;
  }

  /**
   * Lists the selected tokens that stand for a character.
   *
   * @param {object} ctx Action context.
   * @returns {string[]} Token IDs.
   */
  function selectedTokens$1(ctx) {
    return (ctx.msg.selected || [])
      .filter((s) => s._type === 'graphic')
      .map((s) => getObj('graphic', s._id))
      .filter((g) => g && g.get('represents') === ctx.character.id)
      .map((g) => g.id);
  }

  /**
   * Rolls one d20 test and sends its card.
   *
   * @param {object} ctx Action context.
   * @param {string} title Card title.
   * @param {string} label Row label.
   * @param {number} bonus Bonus.
   * @param {string[]} [notes] Notes shown under the roll.
   * @returns {Promise<object>} The roll.
   */
  async function d20Card(ctx, title, label, bonus, notes = []) {
    const [roll] = await rollAll([withBonus('1d20', bonus)]);
    const mark = { 20: 'crit', 1: 'fumble' }[roll.natural] || '';
    send(
      ctx,
      title,
      [
        cardRow(`${escapeHtml(label)} (${signed(bonus)})`, rollBox(roll, mark)),
        ...notes.filter(Boolean).map((note) => noteLine(isolateEnglish(note, ctx.lang))),
      ],
      { roll: true }
    );
    return roll;
  }

  /**
   * Builds the swings of one attack option: every attack, every count and every
   * iterative bonus.
   *
   * @param {object[]} option Attacks in the option.
   * @returns {{attack: object, label: string, bonus: number|null}[]} Swings.
   */
  function swingsOf(option) {
    const swings = [];
    for (const attack of option) {
      const count = Math.max(1, attack.count || 1);
      for (let n = 1; n <= count; n += 1) {
        const bonuses = attack.bonuses.length ? attack.bonuses : [null];
        bonuses.forEach((bonus) => {
          const label = count > 1 ? `${attack.name} ${n}` : attack.name;
          swings.push({ attack, label, bonus });
        });
      }
    }
    return swings;
  }

  /**
   * Plans the rolls of an attack option. Every expression goes into one
   * message: attack, confirm, damage, the critical's extra damage, then each
   * rider's dice.
   *
   * @param {object[]} option Attacks in the option.
   * @returns {{exprs: string[], plan: object[]}} Expressions and the plan per swing.
   */
  function planSwings(option) {
    const exprs = [];
    const add = (expr) => exprs.push(expr) - 1;
    const plan = swingsOf(option).map((swing) => {
      const dmg = swing.attack.damage;
      const p = { swing, dice: isDice(dmg.dice) ? dmg.dice : '' };
      if (swing.bonus !== null) {
        p.atk = add(withBonus('1d20', swing.bonus));
        p.confirm = add(withBonus('1d20', swing.bonus));
      }
      if (p.dice) {
        p.dmg = add(p.dice);
        const extra = critExtra(p.dice, dmg.crit.multi);
        p.crit = extra ? add(extra) : null;
      }
      p.extras = dmg.extra.map((e) => ({ ...e, i: isDice(e.dice) ? add(e.dice) : null }));
      return p;
    });
    return { exprs, plan };
  }

  /**
   * Picks the roll box mark for an attack roll.
   *
   * @param {boolean} threat A critical threat.
   * @param {boolean} fumble A natural 1.
   * @returns {string} Mark.
   */
  function attackMark(threat, fumble) {
    if (threat) {
      return 'threat';
    }
    return fumble ? 'fumble' : '';
  }

  /**
   * Builds the damage text of one swing: its roll and type, then its riders.
   *
   * @param {object} p Swing plan.
   * @param {object[]} rolls Rolls.
   * @returns {string} HTML.
   */
  function damageHtml(p, rolls) {
    const dmg = p.swing.attack.damage;
    let main = escapeHtml(dmg.dice || '');
    if (p.dice) {
      const type = dmg.type ? ' ' + escapeHtml(dmg.type) : '';
      main = rollBox(rolls[p.dmg]) + type;
    }
    const extras = p.extras
      .map((e) => {
        if (e.i === null) {
          return '+' + escapeHtml(`${e.dice} ${e.type}`);
        }
        return `+${rollBox(rolls[e.i])} ${escapeHtml(e.type)}`;
      })
      .join(' ');
    return `${main} ${extras}`;
  }

  /**
   * Builds the confirmation and critical damage rows of a threat.
   *
   * @param {object} p Swing plan.
   * @param {object[]} rolls Rolls.
   * @param {object} settings Settings.
   * @param {string} lang Language.
   * @returns {string[]} Rows.
   */
  function critRows(p, rolls, settings, lang) {
    const dmg = p.swing.attack.damage;
    const rows = [];
    if (settings.critConfirm) {
      rows.push(cardRow(escapeHtml(t('cards.confirm', lang)), rollBox(rolls[p.confirm], 'threat')));
    }
    if (p.dice && p.crit !== null && p.crit !== undefined) {
      const total = rolls[p.dmg].total + rolls[p.crit].total;
      const box = rollBox(
        { ...rolls[p.crit], total, detail: `${rolls[p.dmg].total} + ${rolls[p.crit].detail}` },
        'crit'
      );
      rows.push(
        cardRow(escapeHtml(t('cards.critDamage', lang, { multi: dmg.crit.multi || 2 })), box)
      );
    }
    return rows;
  }

  /**
   * Builds the card rows of one swing in the full card style.
   *
   * @param {object} p Swing plan.
   * @param {object|null} atk Attack roll.
   * @param {string} mark Roll box mark.
   * @param {string} damage Damage HTML.
   * @param {string} lang Language.
   * @returns {string[]} Rows.
   */
  function fullSwingRows(p, atk, mark, damage, lang) {
    const { swing } = p;
    const touch = swing.attack.touch ? `(${escapeHtml(t('cards.touch', lang))})` : '';
    const rows = [labelled(isolateEnglish(swing.label, lang), touch)];
    if (atk) {
      const noteKey = { threat: 'cards.threat', fumble: 'cards.natural1' }[mark];
      const note = noteKey ? ' ' + escapeHtml(t(noteKey, lang)) : '';
      rows.push(
        cardRow(
          `${escapeHtml(t('cards.attack', lang))} (${signed(swing.bonus)})${note}`,
          rollBox(atk, mark)
        )
      );
    }
    rows.push(cardRow(escapeHtml(t('cards.damage', lang)), damage));
    return rows;
  }

  /**
   * Builds the card rows of one swing.
   *
   * @param {object} p Swing plan.
   * @param {object[]} rolls Rolls.
   * @param {object} settings Settings.
   * @param {string} lang Language.
   * @param {boolean} first The first swing on the card.
   * @returns {string[]} Rows.
   */
  function swingRows(p, rolls, settings, lang, first) {
    const { swing } = p;
    const dmg = swing.attack.damage;
    const atk = p.atk === undefined ? null : rolls[p.atk];
    const threat = !!atk && atk.natural !== null && atk.natural >= (dmg.crit.range || 20);
    const fumble = !!atk && atk.natural === 1;
    const mark = attackMark(threat, fumble);
    const damage = isolateEnglish(damageHtml(p, rolls), lang);
    const rows = [];
    if (settings.cardStyle === 'compact') {
      const touch = swing.attack.touch ? ` (${t('cards.touch', lang)})` : '';
      const hit = atk ? rollBox(atk, mark) + ' ' : '';
      rows.push(
        cardRow(
          escapeHtml(isolateEnglish(swing.label, lang) + touch),
          `${hit}${t('cards.for', lang)} ${damage}`
        )
      );
    } else {
      if (!first) {
        rows.push(buildDivider());
      }
      rows.push(...fullSwingRows(p, atk, mark, damage, lang));
    }
    if (threat) {
      rows.push(...critRows(p, rolls, settings, lang));
    }
    if (dmg.effects.length) {
      rows.push(
        noteLine(`${t('cards.plus', lang)} ${isolateEnglish(dmg.effects.join(', '), lang)}`)
      );
    }
    return rows;
  }

  /**
   * Rolls an attack option (a full attack, or one attack) and sends its card.
   *
   * @param {object} ctx Action context.
   * @param {'melee'|'ranged'} kind Melee or ranged.
   * @param {number} index Which option.
   * @returns {Promise<void>}
   */
  async function attack(ctx, kind, index) {
    const { creature, lang } = ctx;
    const option = creature[kind][index];
    if (!option) {
      whisperError(ctx.playerId, t('errors.noSuchAttack', lang));
      return;
    }
    const settings = getSettings();
    const { exprs, plan } = planSwings(option);
    const rolls = await rollAll(exprs);
    const body = [];
    for (const p of plan) {
      body.push(...swingRows(p, rolls, settings, lang, body.length === 0));
    }
    const title = t(kind === 'melee' ? 'cards.meleeTitle' : 'cards.rangedTitle', lang, {
      name: creature.name,
    });
    send(ctx, title, body, { roll: true });
  }

  /**
   * Describes an attack option on a button: "2 claws +11, bite +6".
   *
   * @param {object[]} option Attacks.
   * @returns {string} Text.
   */
  function optionLabel(option) {
    return option
      .map((a) => {
        const count = a.count > 1 ? `${a.count} ` : '';
        const bonus = a.bonuses.length ? ` ${a.bonuses.map(signed).join('/')}` : '';
        return `${count}${a.name}${bonus}`;
      })
      .join(', ');
  }

  // The kinds of attack `act <id> atk <kind>` takes.
  const ATTACK_KINDS = new Map([
    ['m', 'melee'],
    ['melee', 'melee'],
    ['r', 'ranged'],
    ['ranged', 'ranged'],
  ]);

  // The actions, by the word after the character ID.
  const ACTIONS = {
    async init(ctx) {
      const { creature, lang } = ctx;
      const roll = await d20Card(
        ctx,
        t('cards.initTitle', lang, { name: creature.name }),
        t('cards.init', lang),
        creature.init ?? 0
      );
      const added = addToTurnOrder(selectedTokens$1(ctx), roll.total);
      if (added) {
        whisperTo(
          ctx.playerId,
          'CreatureGen',
          buildCard(creature.name, noteLine(t('messages.addedToTurnOrder', lang, { count: added })))
        );
      }
    },
    async save(ctx, [which]) {
      const { creature, lang } = ctx;
      const key = toText(which).toLowerCase();
      if (!SAVES.includes(key)) {
        whisperError(
          ctx.playerId,
          t('errors.unknownAction', lang, { action: `save ${which ?? ''}`.trim() })
        );
        return;
      }
      const save = creature.saves[key];
      await d20Card(
        ctx,
        t(`cards.${key}Title`, lang, { name: creature.name }),
        t(`cards.${key}`, lang),
        save.value ?? 0,
        [save.riders, creature.saves.riders]
      );
    },
    async attacks(ctx) {
      const { creature, lang } = ctx;
      const body = [];
      for (const kind of ['melee', 'ranged']) {
        if (!creature[kind].length) {
          continue;
        }
        body.push(
          buildSectionLabel(t(`cards.${kind}`, lang)),
          // One column: an attack's label is long
          buildButtonGrid(
            creature[kind].map((option, i) =>
              actButton(ctx, isolateEnglish(optionLabel(option), lang), `atk ${kind} ${i}`)
            ),
            1
          )
        );
      }
      const cmd = `${t('cards.cmd', lang)} ${creature.cmd.value ?? '—'}${wrapIf(creature.cmd.riders)}`;
      body.push(
        buildSectionLabel(t('cards.maneuvers', lang)),
        buildButtonGrid(
          [actButton(ctx, `${t('cards.cmb', lang)} ${signed(creature.cmb.value ?? 0)}`, 'cmb')],
          1
        ),
        noteLine(isolateEnglish(cmd, lang))
      );
      if (creature.specialAttacks.length) {
        body.push(
          noteLine(
            `${t('cards.specialAttacks', lang)}: ${isolateEnglish(listText(creature.specialAttacks), lang)}`
          )
        );
      }
      send(ctx, t('cards.attacksTitle', lang, { name: creature.name }), body);
    },
    async atk(ctx, [kind, index]) {
      const k = ATTACK_KINDS.get(toText(kind).toLowerCase());
      if (!k) {
        whisperError(ctx.playerId, t('errors.noSuchAttack', ctx.lang));
        return;
      }
      await attack(ctx, k, Number(index) || 0);
    },
    async cmb(ctx) {
      const { creature, lang } = ctx;
      await d20Card(
        ctx,
        t('cards.cmbTitle', lang, { name: creature.name }),
        t('cards.cmb', lang),
        creature.cmb.value ?? 0,
        [creature.cmb.riders]
      );
    },
    async skills(ctx) {
      const { creature, lang } = ctx;
      const site = getSettings().links;
      const body = [
        buildButtonGrid(
          creature.skills.map((skill, i) =>
            actButton(ctx, `${skill.name} ${signed(skill.bonus)}`, `skill ${i}`)
          )
        ),
      ];
      if (!creature.skills.length) {
        body.push(noteLine(t('cards.noSkills', lang)));
      }
      if (creature.racialModifiers) {
        body.push(
          noteLine(
            `${t('cards.racialModifiers', lang)}: ${isolateEnglish(creature.racialModifiers, lang)}`
          )
        );
      }
      body.push(
        buildSectionLabel(t('cards.abilityChecks', lang)),
        buildButtonGrid(
          ABILITIES$1.filter((a) => typeof creature.abilities[a] === 'number').map((a) =>
            actButton(
              ctx,
              `${t('cards.' + a, lang)} ${signed(abilityMod(creature.abilities[a]))}`,
              `check ${a}`
            )
          ),
          3
        )
      );
      if (creature.feats.length) {
        body.push(
          buildSectionLabel(t('cards.feats', lang)),
          `<div>${creature.feats.map((f) => ruleLink(f.name, 'feat', site) + wrapIf(escapeHtml(f.riders || ''))).join(', ')}</div>`
        );
      }
      send(ctx, t('cards.skillsTitle', lang, { name: creature.name }), body);
    },
    async skill(ctx, [index]) {
      const { creature, lang } = ctx;
      const skill = creature.skills[Number(index)];
      if (!skill) {
        whisperError(
          ctx.playerId,
          t('errors.unknownAction', lang, { action: `skill ${index ?? ''}`.trim() })
        );
        return;
      }
      await d20Card(
        ctx,
        t('cards.skillTitle', lang, { name: creature.name, skill: skill.name }),
        skill.name,
        skill.bonus,
        [skill.riders]
      );
    },
    async check(ctx, [ability]) {
      const { creature, lang } = ctx;
      const a = toText(ability).toLowerCase();
      if (!ABILITIES$1.includes(a) || typeof creature.abilities[a] !== 'number') {
        whisperError(
          ctx.playerId,
          t('errors.unknownAction', lang, { action: `check ${ability ?? ''}`.trim() })
        );
        return;
      }
      const label = t(`cards.${a}`, lang);
      await d20Card(
        ctx,
        t('cards.checkTitle', lang, { name: creature.name, ability: label }),
        label,
        abilityMod(creature.abilities[a])
      );
    },
    async spells(ctx) {
      const { creature, lang } = ctx;
      const site = getSettings().links;
      const body = [];
      creature.spellBlocks.forEach((block, b) => {
        if (b) {
          body.push(buildDivider());
        }
        const heading = [block.caster, block.label].filter(Boolean).join(' ');
        const conc = concentrationFor(block, creature);
        const bits = [];
        if (typeof block.cl === 'number') {
          bits.push(t('cards.cl', lang, { cl: block.cl }));
        }
        if (conc !== null) {
          bits.push(`${t('cards.concentration', lang)} ${signed(conc)}`);
        }
        body.push(buildSectionLabel(heading + wrapIf(bits.join('; '), ' (', ')')));
        for (const level of block.levels) {
          const spells = level.spells
            .map((s) => ruleLink(s.name, 'spell', site) + wrapIf(escapeHtml(s.riders || '')))
            .join(', ');
          body.push(labelled(isolateEnglish(level.level, lang), isolateEnglish(spells, lang)));
        }
        for (const line of block.extra) {
          body.push(noteLine(isolateEnglish(line, lang)));
        }
        body.push(
          buildButtonGrid([
            conc === null ? '' : actButton(ctx, t('cards.concentration', lang), `conc ${b}`),
            typeof block.cl === 'number' ? actButton(ctx, t('cards.clCheck', lang), `cl ${b}`) : '',
          ])
        );
      });
      send(ctx, t('cards.spellsTitle', lang, { name: creature.name }), body);
    },
    async conc(ctx, [index]) {
      const { creature, lang } = ctx;
      const block = creature.spellBlocks[Number(index ?? 0)];
      const conc = block ? concentrationFor(block, creature) : null;
      if (conc === null) {
        whisperError(
          ctx.playerId,
          t('errors.unknownAction', lang, { action: `conc ${index ?? ''}`.trim() })
        );
        return;
      }
      await d20Card(
        ctx,
        t('cards.concentrationTitle', lang, { name: creature.name }),
        t('cards.concentration', lang),
        conc
      );
    },
    async cl(ctx, [index]) {
      const { creature, lang } = ctx;
      const block = creature.spellBlocks[Number(index ?? 0)];
      if (!block || typeof block.cl !== 'number') {
        whisperError(
          ctx.playerId,
          t('errors.unknownAction', lang, { action: `cl ${index ?? ''}`.trim() })
        );
        return;
      }
      await d20Card(
        ctx,
        t('cards.clCheckTitle', lang, { name: creature.name }),
        t('cards.clCheck', lang),
        block.cl
      );
    },
    async specials(ctx) {
      const { creature, lang } = ctx;
      const d = creature.defensive;
      const body = [];
      const rows = [
        ['aura', listText(creature.aura)],
        ['specialAttacks', listText(creature.specialAttacks)],
        ['defensiveAbilities', listText(d.abilities)],
        ['dr', d.dr],
        ['immune', listText(d.immune)],
        ['resist', listText(d.resist)],
        ['sr', d.sr],
        ['weaknesses', listText(d.weaknesses)],
        ['regeneration', d.regeneration],
        ['fastHealing', d.fastHealing],
        ['sq', listText(creature.sq)],
      ];
      for (const [key, text] of rows) {
        if (text) {
          body.push(labelled(t(`cards.${key}`, lang), isolateEnglish(escapeHtml(text), lang)));
        }
      }
      if (creature.specialAbilities.length) {
        body.push(
          buildSectionLabel(t('cards.specialAbilities', lang)),
          buildButtonGrid(
            creature.specialAbilities.map((sa, i) =>
              actButton(ctx, sa.name + wrapIf(sa.kind, ' (', ')'), `sa ${i}`)
            )
          )
        );
      }
      send(ctx, t('cards.specialsTitle', lang, { name: creature.name }), body);
    },
    async sa(ctx, [index, show]) {
      const { creature, lang } = ctx;
      const sa = creature.specialAbilities[Number(index)];
      if (!sa) {
        whisperError(
          ctx.playerId,
          t('errors.unknownAction', lang, { action: `sa ${index ?? ''}`.trim() })
        );
        return;
      }
      const everyone = toText(show).toLowerCase() === 'show';
      const body = [englishText(sa.text)];
      if (!everyone && isGm(ctx.playerId)) {
        body.push(
          buildButtonGrid([actButton(ctx, t('buttons.showPlayers', lang), `sa ${index} show`)])
        );
      }
      send(ctx, sa.name + wrapIf(sa.kind, ' (', ')'), body, { everyone });
    },
    async describe(ctx) {
      const { creature, lang } = ctx;
      if (!creature.flavour) {
        whisperError(ctx.playerId, t('errors.noFlavour', lang));
        return;
      }
      send(ctx, creature.name, [englishText(creature.flavour, 'em')], {
        everyone: true,
      });
    },
    async statblock(ctx) {
      const { creature, lang } = ctx;
      const c = creature;
      const line = (key, text) =>
        text || text === 0 ? labelled(t(`cards.${key}`, lang), escapeHtml(String(text))) : '';
      const english = (text) => isolateEnglish(text, lang);
      const body = [
        noteLine(
          [
            c.cr ? `${t('cards.cr', lang)} ${c.cr}` : '',
            c.xp ? `${t('cards.xp', lang)} ${c.xp}` : '',
          ]
            .filter(Boolean)
            .join(' · ')
        ),
        noteLine(english([c.alignment, c.size, c.type].filter(Boolean).join(' '))),
        line('init', signed(c.init ?? 0)),
        line(
          'senses',
          english(
            [
              listText(c.senses),
              c.perception !== null ? `${t('cards.perception', lang)} ${signed(c.perception)}` : '',
            ]
              .filter(Boolean)
              .join('; ')
          )
        ),
        buildSectionLabel(t('cards.defense', lang)),
        line(
          'ac',
          [
            c.ac.ac,
            c.ac.touch !== null ? `${t('cards.touch', lang)} ${c.ac.touch}` : '',
            c.ac.flatFooted !== null ? `${t('cards.flatFooted', lang)} ${c.ac.flatFooted}` : '',
          ]
            .filter((x) => x !== '' && x !== null)
            .join(', ')
        ),
        line(
          'hp',
          english(
            [c.hp.hp, c.hp.dice ? `(${c.hp.dice})` : '', c.hp.extra].filter(Boolean).join(' ')
          )
        ),
        line(
          'saves',
          SAVES.map((s) => `${t('cards.' + s, lang)} ${signed(c.saves[s].value ?? 0)}`).join(', ')
        ),
        buildSectionLabel(t('cards.offense', lang)),
        line('speed', english(listText(c.speed))),
        line('melee', c.melee.map((o) => english(optionLabel(o))).join(` ${t('cards.or', lang)} `)),
        line(
          'ranged',
          c.ranged.map((o) => english(optionLabel(o))).join(` ${t('cards.or', lang)} `)
        ),
        line('space', english([c.space, c.reach].filter(Boolean).join('; '))),
        buildSectionLabel(t('cards.statistics', lang)),
        line(
          'abilities',
          ABILITIES$1.map((a) => `${t('cards.' + a, lang)} ${c.abilities[a] ?? '—'}`).join(', ')
        ),
        line(
          'combat',
          english(
            `${t('cards.bab', lang)} ${signed(c.bab ?? 0)}; ${t('cards.cmb', lang)} ${signed(c.cmb.value ?? 0)}; ${t('cards.cmd', lang)} ${c.cmd.value ?? '—'}`
          )
        ),
        line('languages', english(c.languages)),
      ];
      send(ctx, c.name, body);
    },
  };

  // Old names some menus may still use.
  ACTIONS.attack = ACTIONS.atk;
  ACTIONS.concentration = ACTIONS.conc;

  /**
   * Runs `!creaturegen act <character ID> <what> [arguments]`.
   *
   * @param {object} msg Chat message.
   * @param {string[]} words Words after "act".
   * @returns {Promise<void>}
   */
  async function runAction(msg, words) {
    const lang = getLang();
    const [charId, what, ...args] = words;
    const character = charId ? getObj('character', charId) : null;
    if (!character) {
      whisperError(msg.playerid, t('errors.noCharacter', lang));
      return;
    }
    if (!canAct(msg.playerid, character)) {
      whisperError(msg.playerid, t('errors.notYours', lang));
      return;
    }
    const creature = storedCreature(character.id);
    if (!creature) {
      whisperError(
        msg.playerid,
        t('errors.noCreatureData', lang),
        t('errors.noCreatureDataHint', lang, { command: `${COMMAND} --update` })
      );
      return;
    }
    // Only the Mod's own actions: players can type names every object has, such as "constructor".
    const action = toText(what).toLowerCase();
    const fn = Object.hasOwn(ACTIONS, action) ? ACTIONS[action] : null;
    if (!fn) {
      whisperError(msg.playerid, t('errors.unknownAction', lang, { action: toText(what) }));
      return;
    }
    await fn({ msg, playerId: msg.playerid, character, creature, lang }, args);
  }

  // Turning pasted statblock text into clean lines.
  //
  // A statblock reaches the Mod in one of several shapes:
  // - token GM notes from before 2018: escape()d text with <br> between lines;
  // - token GM notes from the rich-text editor: HTML paragraphs, sometimes
  //   escape()d as well, with entities such as &nbsp; and &amp;;
  // - GM notes formatted as "code": one <pre> block with real line breaks;
  // - handout or character notes: HTML;
  // - plain text with line breaks.
  // All of them end as an array of trimmed, non-empty lines of plain text with
  // the dashes and signs the parser expects.

  const NAMED_ENTITIES = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    ndash: '–',
    mdash: '—',
    minus: '−',
    times: '×',
    lsquo: '‘',
    rsquo: '’',
    ldquo: '“',
    rdquo: '”',
    hellip: '…',
    frac12: '½',
    frac14: '¼',
    frac34: '¾',
    deg: '°',
    shy: '',
  };

  // Tags that end a line where they open or close.
  const BLOCK_TAG = /<\/?(?:p|div|br|li|ul|ol|h[1-6]|tr|table|pre|blockquote|hr)\b[^>]*>/gi;

  /**
   * Undoes escape() and percent-encoding when the text is encoded.
   *
   * @param {string} text Raw text.
   * @returns {string} Decoded text.
   */
  function decodeEscapes(text) {
    // Encoded GM notes have no raw spaces or angle brackets, only %20 and %3C.
    const looksEncoded = /%(?:[0-9A-F]{2}|u[0-9A-F]{4})/i.test(text) && !/[ <>]/.test(text);
    if (!looksEncoded) {
      return text;
    }
    // escape() writes %uXXXX, which decodeURIComponent cannot read; %XX is
    // one Latin-1 character, as unescape() reads it.
    return text.replaceAll(/%u([0-9a-f]{4})|%([0-9a-f]{2})/gi, (_, wide, byte) =>
      String.fromCodePoint(Number.parseInt(wide ?? byte, 16))
    );
  }

  /**
   * Decodes HTML entities.
   *
   * @param {string} text Text with entities.
   * @returns {string} Decoded text.
   */
  function decodeEntities(text) {
    return text.replaceAll(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (whole, code) => {
      if (code[0] === '#') {
        const n =
          code[1] === 'x' || code[1] === 'X'
            ? Number.parseInt(code.slice(2), 16)
            : Number(code.slice(1));
        return Number.isFinite(n) && n > 0 ? String.fromCodePoint(n) : whole;
      }
      const name = code.toLowerCase();
      return Object.hasOwn(NAMED_ENTITIES, name) ? NAMED_ENTITIES[name] : whole;
    });
  }

  /**
   * Normalises the characters statblocks use in many spellings.
   *
   * - Minus signs and en dashes become "-" ("Perception –1", "19–20").
   * - Em dashes stay: they separate spell levels from spells ("3rd—fireball").
   * - "x" or "X" straight after a slash or before a number in a critical
   *   multiplier becomes "×" ("/x3").
   * - Curly quotes become straight; non-breaking and odd spaces become spaces.
   * - Footnote stars and invisible characters go.
   *
   * @param {string} line One line.
   * @returns {string} Normalised line.
   */
  function normaliseLine(line) {
    return line
      .replaceAll(/[  -   　\t]/g, ' ')
      .replaceAll(/[​-‍⁠﻿­]/g, '')
      .replaceAll(/[‐-–−﹣－]/g, '-')
      .replaceAll('―', '—')
      .replaceAll(/[‘’‛′]/g, "'")
      .replaceAll(/[“”‟″]/g, '"')
      .replaceAll(/\/\s*[xX](?=\d)/g, '/×')
      .replaceAll(/\(\s*[xX](?=\d)/g, '(×')
      .replaceAll('*', '')
      .replaceAll(/ {2,}/g, ' ')
      .trim();
  }

  /**
   * Removes HTML tags: everything from a "<" to the next ">".
   *
   * @param {string} text Text.
   * @returns {string} Text without tags.
   */
  function stripTags(text) {
    let out = '';
    let at = 0;
    for (;;) {
      const open = text.indexOf('<', at);
      const close = open === -1 ? -1 : text.indexOf('>', open);
      if (close === -1) {
        return out + text.slice(at);
      }
      out += text.slice(at, open);
      at = close + 1;
    }
  }

  /**
   * Turns pasted statblock text (any of the shapes above) into lines.
   *
   * @param {string} raw GM notes, handout notes or plain text.
   * @returns {string[]} Trimmed, non-empty, normalised lines.
   */
  function toLines(raw) {
    let text = decodeEscapes(String(raw ?? ''));
    text = text
      .replaceAll(/\r\n?/g, '\n')
      .replaceAll(/<!--[\s\S]*?-->/g, '')
      .replaceAll(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
      .replaceAll(BLOCK_TAG, '\n');
    text = stripTags(text);
    text = decodeEntities(text);
    return text
      .split('\n')
      .map(normaliseLine)
      .filter((line) => line !== '');
  }

  // Built-in sheet templates: where each supported sheet keeps a creature's
  // values. They use the same text as a custom template handout (see
  // profiles.js), so a GM can copy one into a handout and change it.
  //
  // Pathfinder by Roll20: its NPC fields are plain values (its sheet workers
  // skip recalculation when npc is 1), so the template writes them directly,
  // and sets the flags its "Create an NPC" button sets. Without npc = 1 the
  // sheet clears hp, hp_max and sr the first time it is opened.
  //
  // Pathfinder Community: its totals are worked out by its sheet workers, which
  // cannot run from a Mod. The template fills the sheet's statblock import
  // fields instead; the GM opens the sheet and presses its Parse button.

  const PF_ROLL20_SKILLS = [
    ['Acrobatics', 'acrobatics'],
    ['Appraise', 'appraise'],
    ['Bluff', 'bluff'],
    ['Climb', 'climb'],
    ['Craft', 'craft'],
    ['Diplomacy', 'diplomacy'],
    ['Disable Device', 'disable_device'],
    ['Disguise', 'disguise'],
    ['Escape Artist', 'escape_artist'],
    ['Fly', 'fly'],
    ['Handle Animal', 'handle_animal'],
    ['Heal', 'heal'],
    ['Intimidate', 'intimidate'],
    ['Knowledge (arcana)', 'knowledge_arcana'],
    ['Knowledge (dungeoneering)', 'knowledge_dungeoneering'],
    ['Knowledge (engineering)', 'knowledge_engineering'],
    ['Knowledge (geography)', 'knowledge_geography'],
    ['Knowledge (history)', 'knowledge_history'],
    ['Knowledge (local)', 'knowledge_local'],
    ['Knowledge (nature)', 'knowledge_nature'],
    ['Knowledge (nobility)', 'knowledge_nobility'],
    ['Knowledge (planes)', 'knowledge_planes'],
    ['Knowledge (religion)', 'knowledge_religion'],
    ['Linguistics', 'linguistics'],
    ['Perform', 'perform'],
    ['Profession', 'profession'],
    ['Ride', 'ride'],
    ['Sense Motive', 'sense_motive'],
    ['Sleight of Hand', 'sleight_of_hand'],
    ['Spellcraft', 'spellcraft'],
    ['Stealth', 'stealth'],
    ['Survival', 'survival'],
    ['Swim', 'swim'],
    ['Use Magic Device', 'use_magic_device'],
  ];

  const PF_ROLL20 = `# Pathfinder by Roll20, NPC sheet
"1" = npc
"completed" = l1mancer_status
"0" = mancer_confirm_flag
cr = npc_cr
mr = npc_mr
xp = xp
alignment = npc_alignment
sizeLower = size
type = npc_type
init = initiative
senses = senses
perception = perception
aura = aura
ac = ac
touch = ac_touch
flatFooted = ac_flatfooted
hp = hp
hp = hp|max
hitDice = hd
hpDice = hd_roll
hpNotes = hp_notes
fort = fortitude
ref = reflex
will = will
saveNotes = saves_modifiers
defensiveAbilities = defensive_abilities
dr = npc_dr
sr = sr
immune = immune
resist = resist
weaknesses = weaknesses
speed = npc_speed
space = space
reach = reach
str = strength
dex = dexterity
con = constitution
int = intelligence
wis = wisdom
cha = charisma
strMod = strength_mod
dexMod = dexterity_mod
conMod = constitution_mod
intMod = intelligence_mod
wisMod = wisdom_mod
chaMod = charisma_mod
bab = bab
cmb = cmb_mod
cmd = cmd_mod
${PF_ROLL20_SKILLS.map(([skill, attr]) => `skill:${skill} = ${attr}`).join('\n')}
racialModifiers = skills_racial_modifiers
languages = languages
sq = sq
environment = environment
organization = organization
treasure = treasure`;

  const PF_COMMUNITY = `# Pathfinder Community: fills the NPC statblock import fields.
# Open the sheet and press Parse to work out the totals.
"1" = is_npc
# Ticks "Manual Recalc after Parse": the sheet's own recalc works hit
# points out again at half dice and loses the statblock's total.
"1" = npc_parse_no_recalc
cr = cr_compendium
xp = xp_compendium
alignment = alignment
size = size_compendium
type = type_compendium
init = init_compendium
senses = senses_compendium
aura = npc-aura
acLine = ac_compendium
hpLine = npc_hp_compendium
fort = fort_compendium
ref = ref_compendium
will = will_compendium
dr = dr_compendium
sr = sr_compendium
defensiveAbilities = npc-defensive-abilities
immune = immunities
resist = resistances
weaknesses = weaknesses
speed = speed_compendium
space = space_compendium
reach = reach_compendium
meleeText = npc-melee-attacks-text
rangedText = npc-ranged-attacks-text
specialAttacks = npc-special-attacks
spellLikeText = npc-spellike-ability-text
spellsKnownText = npc-spells-known-text
spellsPreparedText = npc-spells-prepared_compendium
str = str_compendium
dex = dex_compendium
con = con_compendium
int = int_compendium
wis = wis_compendium
cha = cha_compendium
bab = bab_compendium
cmb = cmb_compendium
cmd = cmd_compendium
classes = class_compendium
feats = npc-feats-text
skills = skills_compendium
racialModifiers = racial_mods_compendium
languages = languages
sq = SQ_compendium
environment = environment
organization = organization
treasure = other_items_treasure`;

  // The built-in templates, by the key the settings store. Names are the
  // sheets' own names, so they are not translated. A note is a warnings key
  // added to the import report. The signature lists attributes the sheet makes
  // on every character it opens (seen live, December 2026), which the check
  // uses to tell which sheet a game's characters have.
  const TEMPLATES = Object.freeze({
    'pf1-roll20': {
      name: 'Pathfinder by Roll20',
      text: PF_ROLL20,
      signature: ['kingmaker_tab', 'l1mancer_status'],
    },
    'pf1-community': {
      name: 'Pathfinder Community',
      text: PF_COMMUNITY,
      note: 'pressParse',
      signature: ['PFSheet_Version'],
    },
  });

  /**
   * Finds a built-in template by its key. Names every object has, such as
   * "constructor", are not templates.
   *
   * @param {string} key Template key.
   * @returns {object|null} Template, or null when there is none.
   */
  function builtInTemplate(key) {
    return Object.hasOwn(TEMPLATES, key) ? TEMPLATES[key] : null;
  }

  // Sheet templates ("profiles"): where a creature's values go on a character
  // sheet, as well as the CGen_ attributes CreatureGen always writes.
  //
  // A template is a built-in one (templates.js) or a handout called
  // "CreatureGen Profile: <name>". Its text has one line per mapping:
  //
  //   hp = hp                    a creature field, then the sheet's attribute
  //   hp = hp|max                |max writes the attribute's maximum
  //   skill:Stealth = stealth    one skill's bonus
  //   "1" = npc                  a fixed value in quotes
  //   extends pf1-roll20         start from a built-in template (first line)
  //   skip npc_dr                leave out an attribute an earlier line wrote
  //
  // A later line for the same attribute replaces an earlier one, so a handout
  // that extends a built-in template only needs the lines it changes. Lines
  // starting with # or // are notes.

  /**
   * @typedef {object} Mapping
   * @property {string} field Creature field ('' for a fixed value).
   * @property {string} attribute Sheet attribute.
   * @property {boolean} max True to write the attribute's maximum.
   * @property {string} [value] The fixed value, for a quoted line.
   */

  /**
   * Finds a built-in template's key from its key or its sheet name.
   *
   * @param {string} name Key ("pf1-roll20") or name ("Pathfinder by Roll20").
   * @returns {string|null} Key, or null when there is no such template.
   */
  function templateKey(name) {
    const wanted = toText(name).trim().toLowerCase();
    return (
      Object.keys(TEMPLATES).find(
        (k) => k === wanted || TEMPLATES[k].name.toLowerCase() === wanted
      ) || null
    );
  }

  /**
   * Says whether a field name is one a template can use.
   *
   * @param {string} field Field name.
   * @returns {boolean} True when it is.
   */
  function isField(field) {
    return Object.hasOwn(FIELDS, field) || /^skill:.+/i.test(field);
  }

  /**
   * Puts a mapping into a list, replacing any earlier one for the same
   * attribute (and the same current or max).
   *
   * @param {Mapping[]} map Mappings so far.
   * @param {Mapping} entry New mapping.
   * @returns {void}
   */
  function put(map, entry) {
    const at = map.findIndex(
      (m) => m.attribute.toLowerCase() === entry.attribute.toLowerCase() && m.max === entry.max
    );
    if (at >= 0) {
      map.splice(at, 1);
    }
    map.push(entry);
  }

  // The separators between the two sides of a mapping line.
  const SEPARATORS = ['->', '=', ':', '→'];

  /**
   * Reads an "extends <template>" line.
   *
   * @param {string} line Line.
   * @returns {string|null} The template named, or null when it is not such a line.
   */
  function extendsTarget(line) {
    if (!/^extends\b/i.test(line)) {
      return null;
    }
    // "extends pf1-roll20" or "extends: pf1-roll20", with a space before the name.
    const after = line.slice('extends'.length);
    const trimmed = after.trimStart();
    const rest = trimmed.startsWith(':') ? trimmed.slice(1) : after;
    const target = rest.trim();
    return /^\s/.test(rest) && target ? target : null;
  }

  /**
   * Reads a "skip <attribute>[|max]" line.
   *
   * @param {string} line Line.
   * @returns {{attribute: string, max: boolean}|null} What to leave out, or null.
   */
  function skipTarget(line) {
    const m = /^skip\s([^|]+)(\|\s*max)?$/i.exec(line);
    if (!m) {
      return null;
    }
    return { attribute: m[1].trim().toLowerCase(), max: !!m[2] };
  }

  /**
   * Finds where the left side of a mapping line ends: a quoted value, a
   * "skill:<name>" field or a field name.
   *
   * @param {string} line Line.
   * @returns {number} The index after the left side, or -1.
   */
  function leftSideEnd(line) {
    const quote = line[0];
    if (quote === '"' || quote === "'") {
      return line.indexOf(quote, 1) + 1 || -1;
    }
    if (/^skill:/i.test(line)) {
      // The skill's name runs up to the first separator.
      const at = Math.min(
        ...SEPARATORS.map((sep) => line.indexOf(sep, 'skill:'.length + 1)).filter((n) => n >= 0)
      );
      const name = line.slice('skill:'.length, at);
      return Number.isFinite(at) && !/[=:→]/.test(name) ? at : -1;
    }
    return /^[A-Za-z]+/.exec(line)?.[0].length ?? -1;
  }

  /**
   * Reads a mapping line: "<field> = <attribute>[|max]", with =, :, -> or →.
   *
   * @param {string} line Line.
   * @returns {{left: string, attribute: string, max: boolean}|null} Its parts, or null.
   */
  function mappingParts(line) {
    const end = leftSideEnd(line);
    if (end <= 0) {
      return null;
    }
    const rest = line.slice(end).trimStart();
    const sep = SEPARATORS.find((x) => rest.startsWith(x));
    if (!sep) {
      return null;
    }
    let right = rest.slice(sep.length);
    const max = /\|\s*max$/i.exec(right);
    if (max) {
      right = right.slice(0, max.index);
    }
    const attribute = right.trim();
    if (!attribute || right.includes('|')) {
      return null;
    }
    return { left: line.slice(0, end).trim(), attribute, max: !!max };
  }

  /**
   * Starts the mappings from a built-in template. Only the first line may do
   * this; anywhere else the line is not understood.
   *
   * @param {string} line Line.
   * @param {string} target The template named.
   * @param {{map: Mapping[], unknown: string[], extends: string|null}} out Mappings so far.
   * @returns {void}
   */
  function readExtends(line, target, out) {
    const key = templateKey(target);
    if (key && !out.extends && !out.map.length) {
      out.extends = key;
      out.map.push(...readProfile(TEMPLATES[key].text).map);
    } else {
      out.unknown.push(line);
    }
  }

  /**
   * Reads one line of a template into the mappings so far.
   *
   * @param {string} line Line.
   * @param {{map: Mapping[], unknown: string[], extends: string|null}} out Mappings so far.
   * @returns {void}
   */
  function readProfileLine(line, out) {
    const { map } = out;
    const ext = extendsTarget(line);
    if (ext !== null) {
      readExtends(line, ext, out);
      return;
    }
    const skip = skipTarget(line);
    if (skip) {
      for (let i = map.length - 1; i >= 0; i--) {
        if (map[i].attribute.toLowerCase() === skip.attribute && map[i].max === skip.max) {
          map.splice(i, 1);
        }
      }
      return;
    }
    const m = mappingParts(line);
    const entry = m && { field: '', attribute: m.attribute, max: m.max };
    if (m && /^["']/.test(m.left)) {
      entry.value = m.left.slice(1, -1);
    } else if (m && isField(m.left)) {
      entry.field = m.left;
    } else {
      out.unknown.push(line);
      return;
    }
    put(map, entry);
  }

  /**
   * Reads a template's text.
   *
   * @param {string} text Handout notes (HTML or plain text), or a built-in template.
   * @returns {{map: Mapping[], unknown: string[], extends: string|null}} The mappings, lines that were not understood, and the built-in template it extends.
   */
  function readProfile(text) {
    const out = { map: [], unknown: [], extends: null };
    for (const line of toLines(text)) {
      if (line && !/^(?:#|\/\/)/.test(line)) {
        readProfileLine(line, out);
      }
    }
    return out;
  }

  /**
   * Finds a template handout.
   *
   * @param {string} name Template name (without the prefix).
   * @returns {object|null} Roll20 handout.
   */
  function findProfileHandout(name) {
    const wanted = `${PROFILE_HANDOUT_PREFIX}${toText(name)}`.toLowerCase();
    return (
      findObjs({ _type: 'handout' }).find((h) => toText(h.get('name')).toLowerCase() === wanted) ||
      null
    );
  }

  /**
   * Loads the chosen template: "none", a built-in key, or a handout's name.
   *
   * @param {string} name Setting value.
   * @returns {Promise<{map: Mapping[], unknown: string[], missing: boolean}>} The mappings; missing is true when the handout is not there.
   */
  async function loadProfile(name) {
    if (!name || name === 'none') {
      return { map: [], unknown: [], missing: false };
    }
    const builtIn = builtInTemplate(name);
    if (builtIn) {
      return { ...readProfile(builtIn.text), missing: false };
    }
    const handout = findProfileHandout(name);
    if (!handout) {
      return { map: [], unknown: [], missing: true };
    }
    const text = await readField(handout, 'notes');
    return { ...readProfile(text), missing: false };
  }

  /**
   * Writes the notes of a new template handout that extends a built-in
   * template: the "extends" line, then every line of the template as a note,
   * ready to uncomment and change.
   *
   * @param {string} key Built-in template key.
   * @param {string[]} intro Notes for the top of the handout.
   * @returns {string} Handout HTML.
   */
  function templateHandoutHtml(key, intro) {
    const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const lines = [
      ...(Array.isArray(intro) ? intro : [])
        .map(toText)
        .filter(Boolean)
        .map((l) => `# ${l}`),
      `extends ${key}`,
      '',
      ...TEMPLATES[key].text.split('\n').map((l) => (l.startsWith('#') ? l : `# ${l}`)),
    ];
    return lines.map((l) => `<p>${esc(l) || '<br>'}</p>`).join('');
  }

  // Setting up a creature's token: name, bars, size and vision.

  /**
   * Reads a Space in feet: "10 ft.", "2-1/2 ft.", "1/2 ft.".
   *
   * @param {string} space Space text.
   * @returns {number} Feet, 0 when there is none.
   */
  function spaceFeet(space) {
    const text = String(space || '');
    const unit = /ft|feet|'/i.exec(text);
    if (!unit) {
      return 0;
    }
    // Read the number back from the unit: "10", "2-1/2", "2 1/2" or "1/2".
    const last = trailingDigits(text.slice(0, unit.index).trimEnd());
    if (!last.digits) {
      return 0;
    }
    const top = last.before.endsWith('/') ? trailingDigits(last.before.slice(0, -1)) : null;
    if (!top?.digits) {
      return Number(last.digits);
    }
    const { whole, numerator } = splitWhole(top.before, top.digits);
    return (whole ? Number(whole) : 0) + Number(numerator) / Number(last.digits);
  }

  /**
   * Splits the digits at the end of text from the text before them.
   *
   * @param {string} text Text.
   * @returns {{digits: string, before: string}} The digits ('' for none) and the rest.
   */
  function trailingDigits(text) {
    let i = text.length;
    while (i > 0 && text[i - 1] >= '0' && text[i - 1] <= '9') {
      i--;
    }
    return { digits: text.slice(i), before: text.slice(0, i) };
  }

  /**
   * Finds the whole number before a fraction's numerator: "2-1/2", "2 1/2".
   * With nothing between them ("21/2", a lost hyphen) the last digit is the
   * numerator, as 1.32 read it.
   *
   * @param {string} before Text before the numerator.
   * @param {string} numerator The numerator's digits.
   * @returns {{whole: string, numerator: string}} Whole number ('' for none) and numerator.
   */
  function splitWhole(before, numerator) {
    // The numerator's digits run back to the first non-digit, so only a gap
    // can stand between it and a whole number.
    if (!/[\s-]$/.test(before)) {
      return leadingSplit(numerator);
    }
    // Up to one hyphen between spaces: "2 - 1/2".
    const trimmed = before.trimEnd();
    const dashless = trimmed.endsWith('-') ? trimmed.slice(0, -1).trimEnd() : trimmed;
    return { whole: trailingDigits(dashless).digits, numerator };
  }

  /**
   * Splits a numerator with no gap before it: "21" → whole 2, numerator 1.
   *
   * @param {string} numerator The numerator's digits.
   * @returns {{whole: string, numerator: string}} Whole number and numerator.
   */
  function leadingSplit(numerator) {
    if (numerator.length < 2) {
      return { whole: '', numerator };
    }
    return { whole: numerator.slice(0, -1), numerator: numerator.slice(-1) };
  }

  /**
   * Works out how many squares wide a creature is: from its Space when the
   * statblock gives one, else from its size.
   *
   * @param {object} creature Parsed creature.
   * @returns {number} Squares (0.5 for creatures that share a square).
   */
  function squaresFor(creature) {
    const ft = spaceFeet(creature.space);
    if (ft > 0) {
      return Math.max(0.5, ft / 5);
    }
    return SIZE_SQUARES[creature.size] || 1;
  }

  /**
   * Works out the token changes for a creature.
   *
   * @param {object} creature Parsed creature.
   * @param {object} settings Mod settings.
   * @param {{charId?: string, hp?: number}} [extra] Character to link, and hit points (the creature's own when left out).
   * @returns {object} Token attributes to set.
   */
  function tokenPlan(creature, settings, extra = {}) {
    const changes = {};
    if (extra.charId) {
      changes.represents = extra.charId;
    }
    changes.name = creature.name;
    changes.showname = !!settings.showName;
    const hp = extra.hp ?? creature.hp.hp;
    if (settings.hpBar !== 'none' && typeof hp === 'number') {
      const bar = `bar${settings.hpBar}`;
      changes[`${bar}_value`] = hp;
      changes[`${bar}_max`] = hp;
      changes[`${bar}_link`] = '';
      changes[`showplayers_${bar}`] = !!settings.playersSeeHp;
    }
    if (settings.acBar !== 'none' && settings.acBar !== settings.hpBar) {
      const bar = `bar${settings.acBar}`;
      changes[`${bar}_value`] = creature.ac.ac ?? '';
      changes[`${bar}_max`] = '';
      changes[`${bar}_link`] = '';
      changes[`showplayers_${bar}`] = false;
    }
    if (settings.resize) {
      const px = Math.round(squaresFor(creature) * CELL_PX);
      changes.width = px;
      changes.height = px;
    }
    if (settings.vision) {
      // Updated Dynamic Lighting. 1.32 set light_hassight, which only the old
      // lighting reads; it is set too, for games still on it.
      changes.has_bright_light_vision = true;
      changes.light_hassight = true;
      const range = darkvision(creature);
      if (range > 0) {
        changes.has_night_vision = true;
        changes.night_vision_distance = range;
      }
      if (lowLight(creature)) {
        // Low-light vision sees twice as far by any light: Updated Dynamic
        // Lighting's Light Multiplier at 200%, and the old lighting's at 2.
        changes.light_sensitivity_multiplier = 200;
        changes.light_multiplier = 2;
      }
    }
    return changes;
  }

  /**
   * Sets a token up for a creature.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} creature Parsed creature.
   * @param {object} settings Mod settings.
   * @param {{charId?: string, hp?: number}} [extra] Character to link, and hit points.
   * @returns {void}
   */
  function setUpToken(token, creature, settings, extra = {}) {
    token.set(tokenPlan(creature, settings, extra));
  }

  // Small text tools the statblock parser shares.

  /**
   * Splits text on separators that are not inside brackets.
   *
   * @param {string} text Text.
   * @param {string} [separators=','] Characters to split on.
   * @returns {string[]} Trimmed, non-empty parts.
   */
  function splitTopLevel(text, separators = ',') {
    const parts = [];
    let depth = 0;
    let start = 0;
    const s = String(text ?? '');
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '(' || c === '[') {
        depth++;
      } else if ((c === ')' || c === ']') && depth > 0) {
        depth--;
      } else if (depth === 0 && separators.includes(c)) {
        parts.push(s.slice(start, i));
        start = i + 1;
      }
    }
    parts.push(s.slice(start));
    return parts.map((p) => p.trim()).filter((p) => p !== '');
  }

  /**
   * Splits text on a word ("or", "and") that is not inside brackets.
   *
   * @param {string} text Text.
   * @param {string} word Whole word to split on.
   * @returns {string[]} Trimmed, non-empty parts.
   */
  function splitOnWord(text, word) {
    const parts = [];
    let depth = 0;
    let start = 0;
    const s = String(text ?? '');
    const re = new RegExp(String.raw`^\b${word}\b`);
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '(' || c === '[') {
        depth++;
      } else if ((c === ')' || c === ']') && depth > 0) {
        depth--;
      } else if (depth === 0 && (i === 0 || /\s/.test(s[i - 1])) && re.test(s.slice(i))) {
        parts.push(s.slice(start, i));
        start = i + word.length;
      }
    }
    parts.push(s.slice(start));
    return parts.map((p) => p.trim()).filter((p) => p !== '');
  }

  /**
   * Escapes text for use inside a regular expression.
   *
   * @param {string} text Text.
   * @returns {string} Escaped text.
   */
  function escapeRegExp(text) {
    return String(text).replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  }

  /**
   * Finds a labelled field in lines: the text after the label up to the next
   * top-level ";" (or the end of the line). The label must start the line or
   * follow a ";" or ",", and be a whole word.
   *
   * @param {string[]} lines Lines to search, in order.
   * @param {string} label Label, such as "Senses" or "DR".
   * @param {object} [options] Options.
   * @param {string} [options.until=';'] Characters that end the field.
   * @param {boolean} [options.anywhere=false] Also accept the label in the middle of a line after a space.
   * @returns {string|null} Field text (trimmed), or null when absent.
   */
  function findField(lines, label, { until = ';', anywhere = false } = {}) {
    const lead = anywhere ? String.raw`(?:^|[;,]\s*|\s)` : String.raw`(?:^|[;,]\s*)`;
    const re = new RegExp(String.raw`${lead}${escapeRegExp(label)}(?![\w-])`);
    for (const line of lines) {
      const m = re.exec(line);
      if (!m) {
        continue;
      }
      return firstTopLevel(line.slice(m.index + m[0].length), until).trim();
    }
    return null;
  }

  /**
   * Returns text up to the first top-level separator.
   *
   * @param {string} text Text.
   * @param {string} separators Characters that end it.
   * @returns {string} Text before the separator.
   */
  function firstTopLevel(text, separators) {
    let depth = 0;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '(' || c === '[') {
        depth++;
      } else if ((c === ')' || c === ']') && depth > 0) {
        depth--;
      } else if (depth === 0 && separators.includes(c)) {
        return text.slice(0, i);
      }
    }
    return text;
  }

  /**
   * Reads the first signed number in text ("+5", "-1", "12").
   *
   * @param {string} text Text.
   * @returns {number|null} The number, or null.
   */
  function readNumber(text) {
    const s = String(text ?? '');
    const at = s.search(/\d/);
    if (at === -1) {
      return null;
    }
    const digits = /^\d+/.exec(s.slice(at))[0];
    // A sign may stand before the number, with spaces between: "- 5".
    let k = at;
    while (k > 0 && /\s/.test(s[k - 1])) {
      k--;
    }
    return Number((s[k - 1] === '-' ? '-' : '') + digits);
  }

  /**
   * Reads a whole number written with thousands separators ("19,200").
   *
   * @param {string} text Text.
   * @returns {number|null} The number, or null.
   */
  function readCount(text) {
    const m = /\d[\d,]*/.exec(String(text ?? ''));
    return m ? Number(m[0].replaceAll(',', '')) : null;
  }

  /**
   * Splits an item ("darkvision 60 ft." or "change shape (alter self)") into
   * its name and the text in brackets after it.
   *
   * @param {string} text Item text.
   * @returns {{name: string, riders: string}} Name and riders ('' when none).
   */
  function splitItem(text) {
    const s = String(text ?? '').trim();
    const i = s.indexOf('(');
    if (i <= 0) {
      return { name: s, riders: '' };
    }
    return { name: s.slice(0, i).trim(), riders: s.slice(i).trim() };
  }

  /**
   * Splits a comma list into items with riders.
   *
   * @param {string|null} text List text.
   * @returns {{name: string, riders: string}[]} Items.
   */
  function readItems(text) {
    if (!text) {
      return [];
    }
    return splitTopLevel(text, ',;').map(splitItem);
  }

  // Source superscripts left on names by copying from the PRD or PDFs:
  // "Power AttackAPG", "fireballUM", "mage armorD".
  const SUPERSCRIPTS = [
    'APG',
    'ARG',
    'ACG',
    'UM',
    'UC',
    'UE',
    'UI',
    'OA',
    'TG',
    'MC',
    'B1',
    'B2',
    'B3',
    'B4',
    'B5',
    'B6',
    'MA',
    'ISM',
    'ISWG',
  ];

  /**
   * Removes a source superscript or domain mark stuck to the end of a name
   * ("fireballUM" to "fireball", "cure light woundsD" to "cure light wounds").
   *
   * @param {string} name Name.
   * @returns {string} Clean name.
   */
  function cleanName(name) {
    let s = String(name ?? '').trim();
    for (const tag of SUPERSCRIPTS) {
      if (s.length > tag.length + 2 && s.endsWith(tag) && /[a-z)]$/.test(s.slice(0, -tag.length))) {
        return s.slice(0, -tag.length).trim();
      }
    }
    // Domain and bloodline spells are marked with a lone capital D or B.
    if (/[a-z][DB]$/.test(s)) {
      s = s.slice(0, -1);
    }
    return s.trim();
  }

  // Reading Melee and Ranged lines into attacks.
  //
  // A line holds one or more attack options separated by "or"; each option is
  // a list of attacks made together, separated by commas (and sometimes "and"):
  //
  //   Melee +1 longsword +10/+5 (1d8+4/19-20), bite +4 (1d6+1 plus grab) or slam +9 (1d4+3)
  //
  // Each attack has an optional count ("2 claws"), a name, one bonus per
  // iterative attack ("+10/+5"), "touch" for touch attacks, and damage in
  // brackets: dice, critical range and multiplier, a damage type, and riders
  // after "plus" (more damage, or a named effect such as grab or poison).

  const NUMBER_WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, eight: 8 };

  /**
   * Strips a word from the end of text when a space comes before it.
   *
   * @param {string} text Text.
   * @param {string[]} words Words.
   * @returns {string|null} The text before the space, or null when it does not end with one of the words.
   */
  function stripLastWord(text, words) {
    const word = words.find((w) => text.endsWith(w) && /\s/.test(text[text.length - w.length - 1]));
    return word ? text.slice(0, -word.length).trimEnd() : null;
  }

  /**
   * Finds the attack bonus group at the end of an attack's text (before its
   * damage bracket): "+10/+5", "+5 touch", "+10 melee" ("sting +10 melee
   * (1d6+4)", as some copies write it), "+5 ranged touch".
   *
   * @param {string} head Trimmed attack text before the bracket.
   * @returns {{index: number, bonuses: string, touch: boolean}|null} Where the bonuses start, the bonuses, and whether it is a touch attack.
   */
  function findBonusGroup(head) {
    let rest = stripLastWord(head, ['melee', 'ranged']) ?? head;
    const touchless = stripLastWord(rest, ['touch']);
    const touch = touchless !== null;
    if (touch) {
      rest = stripLastWord(touchless, ['melee', 'ranged']) ?? touchless;
    }
    // Read the bonuses back from the end: "+10", then " / +5" and so on.
    let start = -1;
    let at = rest.length;
    for (;;) {
      let i = at;
      while (i > 0 && /\d/.test(rest[i - 1])) {
        i--;
      }
      if (i === at || i === 0 || !'+-'.includes(rest[i - 1])) {
        break;
      }
      start = i - 1;
      const before = rest.slice(0, start).trimEnd();
      if (!before.endsWith('/')) {
        break;
      }
      at = before.slice(0, -1).trimEnd().length;
    }
    if (start === -1) {
      return null;
    }
    return { index: start, bonuses: rest.slice(start), touch };
  }

  /**
   * Reads a damage expression's dice and modifier: "2d6+4", "1d8-1", "5".
   *
   * @param {string} text Text that starts with the expression.
   * @returns {{dice: string, rest: string}|null} Expression and the text after it.
   */
  function readDiceExpression(text) {
    const m = /^\s*(\d+(?:d\d+)?(?:\s*[+-]\s*\d+(?:d\d+)?)*)/.exec(text);
    if (!m) {
      return null;
    }
    return { dice: m[1].replaceAll(/\s+/g, ''), rest: text.slice(m[0].length) };
  }

  /**
   * Reads the critical part after damage dice: "/19-20", "/×3", "/18-20/×3".
   *
   * @param {string} text Text after the dice.
   * @returns {{range: number, multi: number, rest: string}} Threat range start, multiplier and the text after.
   */
  function readCritical(text) {
    let range = 20;
    let multi = 2;
    let rest = text;
    for (;;) {
      const r = /^\s*\/\s*(\d+)\s*-\s*20\b/.exec(rest);
      if (r) {
        range = Number(r[1]);
        rest = rest.slice(r[0].length);
        continue;
      }
      const x = /^\s*\/\s*×\s*(\d+)/.exec(rest);
      if (x) {
        multi = Number(x[1]);
        rest = rest.slice(x[0].length);
        continue;
      }
      return { range, multi, rest };
    }
  }

  /**
   * Reads the text in an attack's damage bracket.
   *
   * @param {string} text Bracket text without the brackets.
   * @returns {{dice: string, type: string, crit: {range: number, multi: number}, extra: {dice: string, type: string}[], effects: string[]}} Damage.
   */
  function readDamage(text) {
    const parts = splitOnWord(text, 'plus');
    const main = parts.shift() || '';
    const damage = { dice: '', type: '', crit: { range: 20, multi: 2 }, extra: [], effects: [] };
    const expr = readDiceExpression(main);
    if (expr) {
      damage.dice = expr.dice;
      const crit = readCritical(expr.rest);
      damage.crit = { range: crit.range, multi: crit.multi };
      damage.type = crit.rest.replace(/^[\s,]+/, '').trim();
      // A critical part can also follow the type: "1d6 fire/19-20".
      const slash = damage.type.indexOf('/');
      if (slash !== -1) {
        const late = readCritical(damage.type.slice(slash));
        damage.crit = { range: late.range, multi: late.multi };
        damage.type = damage.type.slice(0, slash).trim();
      }
    } else if (main.trim()) {
      // No dice: the bracket names an effect only ("grab", "swallow whole").
      damage.effects.push(main.trim());
    }
    for (const part of parts) {
      for (const piece of splitOnWord(part, 'and').flatMap((p) => splitTopLevel(p, ','))) {
        const more = readDiceExpression(piece);
        if (more && /\dd\d/.test(more.dice)) {
          damage.extra.push({ dice: more.dice, type: more.rest.trim() });
        } else {
          damage.effects.push(piece.trim());
        }
      }
    }
    return damage;
  }

  /**
   * Reads a bracket to its matching close (or the end of the text).
   *
   * @param {string} raw Text.
   * @param {number} open Index of the "(".
   * @returns {string} Trimmed text inside the bracket.
   */
  function bracketText(raw, open) {
    let depth = 0;
    for (let i = open; i < raw.length; i++) {
      if (raw[i] === '(') {
        depth++;
      } else if (raw[i] === ')') {
        depth--;
        if (depth === 0) {
          return raw.slice(open + 1, i).trim();
        }
      }
    }
    return raw.slice(open + 1).trim();
  }

  /**
   * Reads one attack: "2 claws +11 (1d6+1)", "+1 longsword +10/+5 (1d8+4/19-20)",
   * "touch +5 (1d8+5 plus paralyzing touch)", "swarm (2d6)".
   *
   * @param {string} text Attack text.
   * @returns {object|null} Attack, or null when nothing can be read.
   */
  function readAttack(text) {
    const raw = String(text ?? '').trim();
    if (!raw) {
      return null;
    }
    const open = raw.indexOf('(');
    const head = (open === -1 ? raw : raw.slice(0, open)).trim();
    const bracket = open === -1 ? '' : bracketText(raw, open);

    let name = head;
    let bonuses = [];
    let touch = false;
    const m = findBonusGroup(head);
    // The bonus must follow a name; a leading "+1" is part of the weapon name.
    if (m && m.index > 0) {
      name = head.slice(0, m.index).trim();
      bonuses = m.bonuses.split('/').map((b) => Number(b.replaceAll(/\s+/g, '')));
      touch = m.touch;
    }

    let count = 1;
    const c = /^(\d+|two|three|four|five|six|eight)\s+(?=[a-z])/i.exec(name);
    if (c) {
      count = NUMBER_WORDS[c[1].toLowerCase()] || Number(c[1]);
      name = name.slice(c[0].length);
    }
    name = cleanName(name) || 'attack';
    const damage = bracket ? readDamage(bracket) : readDamage('');
    return { name, count, bonuses, touch, damage, text: raw };
  }

  /**
   * Reads a Melee or Ranged line's value into attack options.
   *
   * @param {string|null} text Line value after "Melee" or "Ranged".
   * @returns {object[][]} Options; each a list of attacks made together.
   */
  function readAttackLine(text) {
    if (!text) {
      return [];
    }
    return splitOnWord(text, 'or')
      .map((option) =>
        splitOnWord(option, 'and')
          .flatMap((p) => splitTopLevel(p, ','))
          .map(readAttack)
          .filter(Boolean)
      )
      .filter((option) => option.length > 0);
  }

  // Spell level lines: "3rd—", "0 (at will)—", "At will—", "1/day—",
  // "Constant—", "3 rounds/day—". A hyphen counts as the dash only when no
  // digit follows, so "1-2 brown bears" is not a level.

  // The level labels, in the order they are tried.
  const LEVEL_LABELS = [
    /^\d+(?:st|nd|rd|th)?/i,
    /^at will/i,
    /^constant/i,
    /^\d+\/(?:day|week|month|year|hour|round|minute)/i,
    /^\d+ (?:rounds?|minutes?|hours?)\/day/i,
  ];

  // Line starts that also mark a level when lines are joined: "1/bloodrage".
  const LOOSE_LEVEL_LABELS = [...LEVEL_LABELS, /^1\/[a-z]+/i];

  /**
   * Skips white space.
   *
   * @param {string} text Text.
   * @param {number} from Where to start.
   * @returns {number} The index of the first other character.
   */
  function skipSpace(text, from) {
    let i = from;
    while (i < text.length && /\s/.test(text[i])) {
      i++;
    }
    return i;
  }

  /**
   * Reads what follows a level label: an optional bracket, then the dash.
   *
   * @param {string} line Line.
   * @param {number} from The index after the label.
   * @returns {{labelEnd: number, rest: string}|null} Where the label (with its bracket) ends and the text after the dash, or null.
   */
  function afterLabel(line, from) {
    let labelEnd = from;
    let i = skipSpace(line, from);
    if (line[i] === '(') {
      const close = line.indexOf(')', i);
      if (close >= 0) {
        labelEnd = close + 1;
        i = skipSpace(line, labelEnd);
      }
    }
    const dash = line[i] === '—' || (line[i] === '-' && !/\d/.test(line[i + 1] ?? ''));
    return dash ? { labelEnd, rest: line.slice(i + 1) } : null;
  }

  /**
   * Reads the start of a spell level line.
   *
   * @param {string} line Line.
   * @param {boolean} [loose] Also accept "1/<word>" labels.
   * @returns {{label: string, rest: string}|null} The level label (with any bracket) and the text after the dash, or null.
   */
  function readLevelStart(line, loose = false) {
    for (const re of loose ? LOOSE_LEVEL_LABELS : LEVEL_LABELS) {
      const m = re.exec(line);
      const after = m && afterLabel(line, m[0].length);
      if (after) {
        return { label: line.slice(0, after.labelEnd), rest: after.rest };
      }
    }
    return null;
  }

  /**
   * Reads a spell level line with spells after the dash.
   *
   * @param {string} line Line.
   * @returns {{label: string, spells: string}|null} Level label and the spell list, or null.
   */
  function readLevelLine(line) {
    const start = readLevelStart(line);
    const spells = start ? start.rest.trimStart() : '';
    return spells ? { label: start.label, spells } : null;
  }

  // Finding a statblock's sections and putting wrapped lines back together.
  //
  // Statblocks are divided by headings: DEFENSE, OFFENSE, TACTICS, STATISTICS,
  // SPECIAL ABILITIES, ECOLOGY. Copies differ in case ("Defense" on Archives of
  // Nethys, "DEFENSE" in the PRD and on d20pfsrd), spelling ("Defence") and in
  // extra words ("BASE STATISTICS"). Text copied from PDFs and Hero Lab wraps
  // long lines; the parser wants one entry per line, so wrapped lines are
  // joined to the line they belong to.

  // Heading text (lower case, without trailing punctuation) to section key.
  const HEADINGS = {
    defense: 'defense',
    defence: 'defense',
    offense: 'offense',
    offence: 'offense',
    tactics: 'tactics',
    statistics: 'statistics',
    'base statistics': 'baseStatistics',
    'special abilities': 'specialAbilities',
    ecology: 'ecology',
    description: 'description',
  };

  /**
   * Returns the section key when a line is a section heading.
   *
   * @param {string} line Line.
   * @returns {string|null} Section key, or null.
   */
  function headingKey(line) {
    const text = line.toLowerCase();
    let end = text.length;
    while (end > 0 && /[:.\s]/.test(text[end - 1])) {
      end--;
    }
    const heading = text.slice(0, end).trim();
    return Object.hasOwn(HEADINGS, heading) ? HEADINGS[heading] : null;
  }

  // Labels that start a line of their own in each section. A line starting with
  // anything else may be the wrapped tail of the line before it.
  const LINE_LABELS = [
    'XP',
    'Init',
    'Senses',
    'Aura',
    'AC',
    'hp',
    'HP',
    'Fort',
    'Defensive Abilities',
    'DR',
    'Immune',
    'Resist',
    'SR',
    'Weaknesses',
    'Weakness',
    'Speed',
    'Melee',
    'Ranged',
    'Space',
    'Special Attacks',
    'Spell-Like Abilities',
    'Spells Known',
    'Spells Prepared',
    'Extracts Prepared',
    'Psychic Magic',
    'Kineticist Wild Talents',
    'Domains',
    'Domain',
    'Bloodline',
    'Opposition Schools',
    'Patron',
    'Mystery',
    'Curse',
    'Before Combat',
    'During Combat',
    'Morale',
    'Base Statistics',
    'Str',
    'Base Atk',
    'Feats',
    'Skills',
    'Racial Modifiers',
    'Languages',
    'SQ',
    'Combat Gear',
    'Other Gear',
    'Gear',
    'Environment',
    'Organization',
    'Treasure',
    'Source',
  ];

  const escapeLabel = (l) => l.replaceAll(/[.*+?^${}()|[\]\\-]/g, String.raw`\$&`);
  const LABEL_START = new RegExp(String.raw`^(?:${LINE_LABELS.map(escapeLabel).join('|')})\b`);

  // A spell block heading, with or without a class before it:
  // "Sorcerer Spells Known (CL 8th)", "Domain Spell-Like Abilities (CL 6th)".
  const SPELL_BLOCK_START =
    /^[a-z' ()-]{0,40}?\b(?:Spell-Like Abilities|Spells Known|Spells Prepared|Extracts Prepared|Psychic Magic)\b/i;

  // The name line: "Succubus CR 7".
  const NAME_CR = /\bCR\s+(?:\d+\/\d+|\d+|—|-)\s*(?:\/\s*MR\s*\d+)?$/;

  // A special ability paragraph: "Energy Drain (Su) A succubus ...".
  const SPECIAL_ABILITY_START = /^[A-Z][^()]{0,60}\((?:Ex|Su|Sp|Ex, Su|Su, Sp)\)/;

  /**
   * Says whether a line starts a statblock entry of its own.
   *
   * @param {string} line Line.
   * @param {string} section Section key the line is in.
   * @returns {boolean} True when the line is not a wrapped tail.
   */
  function startsEntry(line, section) {
    if (
      headingKey(line) ||
      LABEL_START.test(line) ||
      readLevelStart(line, true) !== null ||
      SPELL_BLOCK_START.test(line)
    ) {
      return true;
    }
    return section === 'specialAbilities' && SPECIAL_ABILITY_START.test(line);
  }

  /**
   * Says whether a line in an attack section is a further attack written on a
   * line of its own, as Hero Lab does ("Bite +2 (1d4)").
   *
   * @param {string} line Line.
   * @returns {boolean} True for an attack line.
   */
  function isAttackLine(line) {
    // Hero Lab starts each one with a capital ("Bite +2 (1d4)", "+1 Longsword
    // +5 (...)"); the wrapped tail of a long line usually does not.
    return /^(?:[+-]\d+\s+)?[A-Z][^(]*?\s[+-]\d+(?:\/[+-]\d+)*\s*(?:touch\s*)?\(/.test(line);
  }

  /**
   * Splits lines into sections and joins wrapped lines.
   *
   * The header runs from the first line to the first heading. In the header and
   * in every section a line that does not start an entry is joined to the line
   * before it, except that the header's first lines (name, flavour text, CR,
   * class and type lines) are left alone. In the offense section a separate
   * attack line after Melee or Ranged is joined with " or ", as an alternative
   * attack.
   *
   * @param {string[]} lines Clean lines.
   * @returns {{sections: Record<string,string[]>, order: string[]}} Lines by section, and the sections in the order found.
   */
  function splitSections(lines) {
    const sections = { header: [] };
    const order = ['header'];
    let current = 'header';
    let headerDone = false;
    let lastLabel = '';
    for (const line of lines) {
      const key = headingKey(line);
      if (key) {
        current = key;
        headerDone = true;
        if (!sections[current]) {
          sections[current] = [];
          order.push(current);
        }
        lastLabel = '';
        continue;
      }
      const list = sections[current];
      const previous = list.length ? list.at(-1) : null;
      lastLabel = LABEL_START.exec(line)?.[0] || lastLabel;
      // The header holds free text (name, flavour, class lines) before Init.
      const freeText = current === 'header' && !headerDone && !/\bInit\b/.test(list.join('\n'));
      if (previous !== null && continues(line, previous, current, freeText)) {
        list[list.length - 1] = joinLines(previous, line, current, lastLabel);
      } else {
        list.push(line);
      }
    }
    return { sections, order };
  }

  /**
   * Says whether a line carries on the line before it.
   *
   * @param {string} line Line.
   * @param {string} previous The line before.
   * @param {string} section Section key.
   * @param {boolean} freeText The header's free text, before Init.
   * @returns {boolean} True for a wrapped tail.
   */
  function continues(line, previous, section, freeText) {
    if (startsEntry(line, section)) {
      return false;
    }
    if (!freeText) {
      return true;
    }
    // In the free text a line is only a wrapped tail when it plainly carries
    // on: the line before ends with a comma or open bracket, or this one
    // starts in lower case ("CE Medium outsider (chaotic, demon, evil," /
    // "extraplanar)").
    return !NAME_CR.test(line) && (/[,(]$|\b(?:and|or)$/.test(previous) || /^[a-z)]/.test(line));
  }

  /**
   * Joins a wrapped line onto the line before it. In the offense section a
   * separate attack line after Melee or Ranged is joined with " or ", as an
   * alternative attack.
   *
   * @param {string} previous The line before.
   * @param {string} line Wrapped line.
   * @param {string} section Section key.
   * @param {string} lastLabel The last line label seen.
   * @returns {string} The joined line.
   */
  function joinLines(previous, line, section, lastLabel) {
    if (
      section === 'offense' &&
      (lastLabel === 'Melee' || lastLabel === 'Ranged') &&
      isAttackLine(line) &&
      !/[,(]$|\b(?:and|or|plus)$/.test(previous)
    ) {
      return `${previous} or ${line}`;
    }
    if (/[a-z]-$/.test(previous) && /^[a-z]/.test(line)) {
      // A word broken with a hyphen at the end of a PDF line: "fire-" "ball".
      return previous.slice(0, -1) + line;
    }
    return `${previous} ${line}`;
  }

  // Reading spell blocks: spell-like abilities, spells known, spells prepared,
  // extracts and psychic magic.
  //
  //   Spell-Like Abilities (CL 12th)
  //   Constant—detect good, tongues
  //   At will—charm monster (DC 22), suggestion (DC 21)
  //   1/day—dominate person (DC 23)
  //
  //   Cleric Spells Prepared (CL 6th; concentration +9)
  //   3rd—dispel magic, magic vestment, prayerD
  //   0 (at will)—bleed (DC 13), guidance
  //   D Domain spell; Domains Death, Evil
  //
  // The block heading is matched without regard to case ("Spell-like
  // Abilities" is common), and a level line may use an em dash or a hyphen.

  const BLOCK_WORDS =
    /\b(spell-like abilities|spells known|spells prepared|extracts prepared|psychic magic|formulae known|extracts known)\b/i;

  /**
   * Reads a spell block heading: "Sorcerer Spells Known (CL 8th; concentration
   * +12)", with anything after a colon.
   *
   * @param {string} line Line.
   * @returns {{caster: string, label: string, bracket: string, tail: string}|null} Its parts, or null when it is not a heading.
   */
  function readBlockHeading(line) {
    const m = BLOCK_WORDS.exec(line);
    if (!m) {
      return null;
    }
    let rest = line.slice(m.index + m[0].length).trimStart();
    let bracket = '';
    const close = rest.startsWith('(') ? rest.indexOf(')') : -1;
    if (close !== -1) {
      bracket = rest.slice(1, close);
      rest = rest.slice(close + 1).trimStart();
    }
    if (rest.startsWith(':')) {
      rest = rest.slice(1).trimStart();
    }
    return { caster: line.slice(0, m.index), label: m[1], bracket, tail: rest };
  }

  /**
   * Says what kind of block a heading starts.
   *
   * @param {string} label Heading words, such as "Spell-Like Abilities".
   * @returns {'sla'|'psychic'|'spells'} Kind.
   */
  function blockKind(label) {
    if (/spell-like/i.test(label)) {
      return 'sla';
    }
    return /psychic/i.test(label) ? 'psychic' : 'spells';
  }

  /**
   * Starts a spell block from its heading.
   *
   * @param {{caster: string, label: string, bracket: string, tail: string}} heading Heading.
   * @returns {object} Block.
   */
  function newBlock(heading) {
    const bracket = readBlockBracket(heading.bracket);
    const { label } = heading;
    const block = {
      kind: blockKind(label),
      caster: heading.caster.trim(),
      label: label.replace(/^./, (c) => c.toUpperCase()).replace(/-like/i, '-Like'),
      cl: bracket.cl,
      concentration: bracket.concentration,
      notes: bracket.notes,
      levels: [],
      extra: [],
    };
    // A level written on the same line as the heading (rare).
    const level = heading.tail && readLevelLine(heading.tail.trim());
    if (level) {
      block.levels.push(readLevel(level));
    }
    return block;
  }

  // Lines that belong to a spell block but list no spells.
  const NOTE_LINE =
    /^(?:D |B |Domain|Domains|Bloodline|Opposition Schools|Patron|Mystery|Curse|S |M |Spirit|Spirit Animal|Inquisition|Mythic)/;

  /**
   * Reads the bracket after a block heading: "CL 12th; concentration +20".
   *
   * @param {string} text Bracket text.
   * @returns {{cl: number|null, concentration: number|null, notes: string}} Caster level, concentration bonus and any other text.
   */
  function readBlockBracket(text) {
    const parts = splitTopLevel(text || '', ';,');
    let cl = null;
    let concentration = null;
    const notes = [];
    for (const part of parts) {
      if (/^CL\b/i.test(part)) {
        cl = readNumber(part);
      } else if (/^concentration\b/i.test(part)) {
        concentration = readNumber(part);
      } else {
        notes.push(part);
      }
    }
    return { cl, concentration, notes: notes.join('; ') };
  }

  /**
   * Reads one spell entry: "fireball (DC 19)", "wall of ice (2)",
   * "summon (level 3, 1 babau 50%)", "magic missile (3, DC 15)".
   *
   * @param {string} text Entry.
   * @returns {{name: string, riders: string, count: number}} Spell.
   */
  function readSpell(text) {
    const s = text.trim();
    const i = s.indexOf('(');
    const name = cleanName(i > 0 ? s.slice(0, i) : s);
    const riders = i > 0 ? s.slice(i).trim() : '';
    const count = /^\((\d+)(?:[,)])/.exec(riders);
    return { name, riders, count: count ? Number(count[1]) : 1 };
  }

  /**
   * Finds every spell block in a list of lines.
   *
   * @param {string[]} lines Lines (the offense section, or the whole statblock).
   * @returns {object[]} Blocks: {kind, caster, label, cl, concentration, notes, levels: [{level, spells}]}.
   */
  function readSpellBlocks(lines) {
    const blocks = [];
    let block = null;
    for (const line of lines) {
      const heading = readBlockHeading(line);
      const level = readLevelLine(line);
      if (heading && !level) {
        block = newBlock(heading);
        blocks.push(block);
        continue;
      }
      if (!block) {
        continue;
      }
      if (level) {
        block.levels.push(readLevel(level));
      } else if (NOTE_LINE.test(line)) {
        block.extra.push(line);
      } else {
        block = null;
      }
    }
    return blocks.filter((b) => b.levels.length > 0);
  }

  /**
   * Builds a level entry from a level line.
   *
   * @param {{label: string, spells: string}} m The line's level label and spells.
   * @returns {{level: string, spells: object[]}} Level.
   */
  function readLevel(m) {
    const level = m.label
      .trim()
      .replace(/^at will/i, 'At will')
      .replace(/^constant/i, 'Constant');
    return {
      level,
      spells: splitTopLevel(m.spells, ',')
        .map(readSpell)
        .filter((s) => s.name),
    };
  }

  // Reading a Pathfinder 1e statblock into a creature.
  //
  // parseStatblock() is pure: it takes the pasted text and returns a plain
  // object (the creature model) with everything the Mod builds from. Nothing
  // here touches Roll20. Fields that are not in the statblock are null or
  // empty; problems are listed in `warnings` as translation keys with values.

  const SIZES = [
    'Fine',
    'Diminutive',
    'Tiny',
    'Small',
    'Medium',
    'Large',
    'Huge',
    'Gargantuan',
    'Colossal',
  ];

  const ALIGNMENTS =
    '(?:LG|NG|CG|LN|N|CN|LE|NE|CE|Any alignment|any alignment|Any|Always [A-Za-z ]+?|Usually [A-Za-z ]+?)';
  const TYPE_LINE = new RegExp(String.raw`^${ALIGNMENTS}\s+(${SIZES.join('|')})\s+(.+)$`, 'i');

  // What follows "CR" on the name line: "7", "1/2", "—", "20/MR 10".
  const CR_VALUE = /^(\d+\/\d+|\d+|—|-)(?:\s*\/\s*MR\s*(\d+))?$/i;

  /**
   * Reads the name line: "Succubus CR 7", "Lich CR 12/MR 3".
   *
   * @param {string} line Line.
   * @returns {{name: string, cr: string, mr: string|undefined}|null} Its parts, or null when it is not a name line.
   */
  function readNameLine(line) {
    const crWord = /\sCR\s/gi;
    for (let m = crWord.exec(line); m; m = crWord.exec(line)) {
      const name = line.slice(0, m.index).trimEnd();
      const value = CR_VALUE.exec(line.slice(m.index + m[0].length).trim());
      if (name && value) {
        return { name, cr: value[1], mr: value[2] };
      }
      crWord.lastIndex = m.index + 1;
    }
    return null;
  }

  const ABILITIES = ['Str', 'Dex', 'Con', 'Int', 'Wis', 'Cha'];

  /**
   * Returns the lines of the named sections in order, or every line when the
   * statblock has none of those sections (some NPC blocks have no headings).
   *
   * @param {Record<string,string[]>} sections Lines by section.
   * @param {string[]} keys Section keys to search.
   * @returns {string[]} Lines.
   */
  function linesOf(sections, keys) {
    const found = keys.filter((k) => sections[k]);
    if (found.length === 0) {
      return Object.values(sections).flat();
    }
    return found.flatMap((k) => sections[k]);
  }

  /**
   * Reads a value with an optional bracketed rider: "+11 (+15 grapple)".
   *
   * @param {string|null} text Field text.
   * @returns {{value: number|null, riders: string}|null} Value and riders, or null.
   */
  function readValueWithRiders(text) {
    if (text === null || text === undefined) {
      return null;
    }
    const { name, riders } = splitItem(text);
    return { value: /—|^-$|^–$/.test(name.trim()) ? null : readNumber(name), riders };
  }

  /**
   * Reads the header: name, CR, XP, flavour text, class and type lines.
   *
   * @param {string[]} header Header lines.
   * @returns {object} Header fields.
   */
  function readHeader(header) {
    const out = {
      name: '',
      cr: '',
      mr: null,
      xp: null,
      flavour: '',
      source: '',
      classes: '',
      alignment: '',
      size: '',
      type: '',
    };
    let nameIndex = header.findIndex((l) => readNameLine(l));
    if (nameIndex >= 0) {
      const m = readNameLine(header[nameIndex]);
      out.name = m.name.trim();
      out.cr = m.cr === '-' ? '—' : m.cr;
      out.mr = m.mr ? Number(m.mr) : null;
    } else {
      nameIndex = 0;
      out.name = header[0] || '';
    }
    // Text above the name line: a page title and the description sentence(s).
    out.flavour = header
      .slice(0, nameIndex)
      .filter((l) => /[.!?]$/.test(l) && l.split(' ').length > 4)
      .join(' ');
    const typeIndex = header.findIndex((l, i) => i > nameIndex && TYPE_LINE.test(l));
    const between = header.slice(nameIndex + 1, typeIndex >= 0 ? typeIndex : nameIndex + 1);
    for (const line of between) {
      readHeaderLine(line, out);
    }
    if (typeIndex >= 0) {
      Object.assign(out, readTypeLine(header[typeIndex]));
    }
    return out;
  }

  /**
   * Reads a header line between the name and type lines: XP, source or class.
   *
   * @param {string} line Line.
   * @param {object} out Header fields so far.
   * @returns {void}
   */
  function readHeaderLine(line, out) {
    if (/^XP\b/.test(line)) {
      out.xp = readCount(line);
    } else if (/^Source\b/.test(line)) {
      out.source = line.replace(/^Source\s*/, '');
    } else if (!/^Init\b/.test(line)) {
      out.classes = out.classes ? `${out.classes}; ${line}` : line;
    }
  }

  /**
   * Reads the type line: "CE Medium outsider (chaotic, demon, evil)".
   *
   * @param {string} line Line.
   * @returns {{size: string, alignment: string, type: string}} Its parts.
   */
  function readTypeLine(line) {
    const m = TYPE_LINE.exec(line);
    return {
      size: SIZES.find((s) => s.toLowerCase() === m[1].toLowerCase()) || '',
      alignment: line.slice(0, line.toLowerCase().indexOf(m[1].toLowerCase())).trim(),
      type: m[2].trim(),
    };
  }

  /**
   * Reads the "Name (Ex) text" entries of the special abilities section.
   *
   * @param {string[]} lines Section lines.
   * @returns {{name: string, kind: string, text: string}[]} Special abilities.
   */
  function readSpecialAbilities(lines) {
    const out = [];
    for (const line of lines) {
      const sa = readSpecialAbilityStart(line);
      if (sa) {
        out.push(sa);
      } else if (out.length) {
        out.at(-1).text += ` ${line}`;
      }
    }
    return out;
  }

  /**
   * Reads the start of a special ability: "Energy Drain (Su) A succubus...".
   * The name is up to 60 characters, before the first bracket.
   *
   * @param {string} line Line.
   * @returns {{name: string, kind: string, text: string}|null} Its parts, or null.
   */
  function readSpecialAbilityStart(line) {
    const open = line.indexOf('(');
    const name = line.slice(0, Math.max(open, 0)).trimEnd();
    if (open === -1 || !name || name.length > 60 || name.includes(')')) {
      return null;
    }
    const m = /^((?:Ex|Su|Sp)(?:,\s*(?:Ex|Su|Sp))*)\)(.*)$/.exec(line.slice(open + 1));
    if (!m) {
      return null;
    }
    return { name: name.trim(), kind: m[1].replaceAll(/\s+/g, ''), text: m[2].trim() };
  }

  /**
   * Returns the text inside a bracket that ends the text: "... (+3 Dex,
   * +7 natural)" → "+3 Dex, +7 natural".
   *
   * @param {string} text Text.
   * @returns {string} The bracket's text, or "" when the text does not end with one.
   */
  function closingBracket(text) {
    const t = text.trimEnd();
    if (!t.endsWith(')')) {
      return '';
    }
    // The first "(" after any earlier ")".
    const open = t.indexOf('(', t.lastIndexOf(')', t.length - 2) + 1);
    return open === -1 ? '' : t.slice(open + 1, -1);
  }

  /**
   * Splits text on the word "plus" with spaces round it, as
   * `split(/\s+plus\s+/)` does.
   *
   * @param {string} text Text.
   * @returns {string[]} Parts.
   */
  function splitOnPlus(text) {
    const parts = [];
    let rest = text;
    for (let m = /\splus\s/.exec(rest); m; m = /\splus\s/.exec(rest)) {
      parts.push(rest.slice(0, m.index).trimEnd());
      rest = rest.slice(m.index + m[0].length).trimStart();
    }
    parts.push(rest);
    return parts;
  }

  /**
   * Reads the hp field: "111 (11d6+55 plus 15 false life); regeneration 5".
   *
   * @param {string|null} text Field text.
   * @returns {{hp: number|null, dice: string, extra: string}} Hit points, dice and anything else.
   */
  function readHitPoints(text) {
    const lead = text ? /^\d+/.exec(text) : null;
    if (!lead) {
      return { hp: null, dice: '', extra: '' };
    }
    let rest = text.slice(lead[0].length).trimStart();
    let dice = '';
    const close = rest.startsWith('(') ? rest.indexOf(')') : -1;
    if (close !== -1) {
      dice = rest.slice(1, close);
      rest = rest.slice(close + 1).trimStart();
    }
    // "111 (11d6+55 plus 15 false life)": the dice, then anything after "plus".
    const [hpDice, ...hpPlus] = splitOnPlus(dice);
    return {
      hp: Number(lead[0]),
      dice: hpDice.trim(),
      extra: [hpPlus.length ? `plus ${hpPlus.join(' plus ')}` : '', rest.trim()]
        .filter(Boolean)
        .join(' '),
    };
  }

  /**
   * Reads a skill: "Stealth +10 (+14 in forests)", "Knowledge (arcana) +12".
   *
   * @param {string} full Skill text.
   * @returns {{name: string, bonus: number|null, riders: string}} Skill.
   */
  function readSkill(full) {
    // The first bonus followed by nothing or by a bracket only.
    for (const m of full.matchAll(/[+-]\d+/g)) {
      const after = full.slice(m.index + m[0].length).trim();
      if (after === '' || (after.startsWith('(') && after.endsWith(')'))) {
        return { name: full.slice(0, m.index).trim(), bonus: Number(m[0]), riders: after };
      }
    }
    return { name: full.trim(), bonus: null, riders: '' };
  }

  /**
   * Reads the AC line: "AC 20, touch 13, flat-footed 17 (+3 Dex, +7 natural)".
   *
   * @param {string|null} text AC field text (after "AC").
   * @returns {{ac: number|null, touch: number|null, flatFooted: number|null, details: string}} Armour class.
   */
  function readArmourClass(text) {
    if (!text) {
      return { ac: null, touch: null, flatFooted: null, details: '' };
    }
    const parts = splitTopLevel(text, ',');
    const ac = readNumber(parts[0]);
    const touchPart = parts.find((p) => /^touch\b/i.test(p));
    const ffPart = parts.find((p) => /^flat-?footed\b/i.test(p));
    const details = closingBracket(text);
    return {
      ac,
      touch: touchPart ? readNumber(touchPart) : null,
      flatFooted: ffPart ? readNumber(ffPart) : null,
      details,
    };
  }

  /**
   * Reads a statblock.
   *
   * @param {string} raw Statblock text (plain, HTML or escaped GM notes).
   * @returns {object} Creature model.
   */
  function parseStatblock(raw) {
    const lines = toLines(raw);
    const { sections } = splitSections(lines);
    const header = sections.header || [];
    const top = readHeader(header);
    const warnings = [];

    const headerLines = linesOf(sections, ['header']);
    const defense = linesOf(sections, ['defense']);
    const offense = linesOf(sections, ['offense']);
    const stats = linesOf(sections, ['statistics', 'baseStatistics']);
    const all = lines;

    // Init line: "Init +3; Senses darkvision 60 ft., detect good; Perception +21".
    const init = readNumber(findField(headerLines, 'Init') ?? findField(all, 'Init'));
    const sensesText = findField(headerLines, 'Senses');
    const senses = readItems(sensesText);
    const perceptionField = findField(headerLines, 'Perception');
    const auraText = findField(headerLines, 'Aura');

    // Defense.
    const ac = readArmourClass(findField(defense, 'AC', { until: ';' }));
    const hpText = findField(defense, 'hp') ?? findField(defense, 'HP');
    const hp = readHitPoints(hpText);
    const saveLine =
      defense.find((l) => /^Fort\b/.test(l)) || all.find((l) => /^Fort\b/.test(l)) || '';
    const [saveMain, ...saveRest] = splitTopLevel(saveLine, ';');
    const saveField = (label) => {
      const f = findField([saveMain || ''], label, { until: ',' });
      return f === null ? null : readValueWithRiders(f);
    };
    const saves = {
      fort: saveField('Fort'),
      ref: saveField('Ref'),
      will: saveField('Will'),
      riders: saveRest.join('; '),
    };
    const regenerationText =
      findField(defense, 'regeneration', { anywhere: true }) ??
      findField(headerLines, 'regeneration', { anywhere: true });
    const fastHealingText =
      findField(defense, 'fast healing', { anywhere: true }) ??
      findField(headerLines, 'fast healing', { anywhere: true });
    const defensive = {
      abilities: readItems(findField(defense, 'Defensive Abilities')),
      dr: findField(defense, 'DR') || '',
      sr: findField(defense, 'SR') || '',
      immune: readItems(findField(defense, 'Immune')),
      resist: readItems(findField(defense, 'Resist')),
      weaknesses: readItems(findField(defense, 'Weaknesses') ?? findField(defense, 'Weakness')),
      regeneration: regenerationText || '',
      fastHealing: fastHealingText || '',
    };

    // Offense.
    const melee = readAttackLine(findField(offense, 'Melee', { until: '' }));
    const ranged = readAttackLine(findField(offense, 'Ranged', { until: '' }));
    const spaceText = findField(offense, 'Space', { until: ',;' });
    const reachText = findField(offense, 'Reach');
    const specialAttacks = readItems(findField(offense, 'Special Attacks', { until: '' }));
    const spellBlocks = readSpellBlocks(offense.length ? offense : all);

    // Tactics.
    const tacticsLines = sections.tactics || [];
    const tactics = {
      before: findField(tacticsLines, 'Before Combat', { until: '' }) || '',
      during: findField(tacticsLines, 'During Combat', { until: '' }) || '',
      morale: findField(tacticsLines, 'Morale', { until: '' }) || '',
    };

    // Statistics.
    const scoreLine =
      stats.find((l) => /^Str\b/.test(l)) || all.find((l) => /^Str\b/.test(l)) || '';
    const abilities = {};
    for (const name of ABILITIES) {
      const f = findField([scoreLine], name, { until: ',;' });
      abilities[name.toLowerCase()] = f === null || /^[—-]/.test(f) ? null : readNumber(f);
    }
    const babText = findField(stats, 'Base Atk');
    const cmb = readValueWithRiders(findField(stats, 'CMB'));
    const cmd = readValueWithRiders(findField(stats, 'CMD'));
    const skillsText = findField(stats, 'Skills');
    const skills = readItems(skillsText).map(({ name, riders }) => {
      // "Knowledge (arcana) +12" keeps its bracket as part of the name.
      return readSkill(riders ? `${name} ${riders}` : name);
    });
    const perception =
      readNumber(perceptionField) ??
      skills.find((s) => /^Perception$/i.test(s.name))?.bonus ??
      null;

    const creature = {
      ...top,
      init,
      senses,
      perception,
      aura: readItems(auraText),
      ac,
      hp,
      saves,
      defensive,
      speed: readItems(findField(offense, 'Speed')),
      melee,
      ranged,
      space: spaceText || '',
      reach: reachText || '',
      specialAttacks,
      spellBlocks,
      tactics,
      abilities,
      bab: babText === null ? null : readNumber(babText),
      cmb,
      cmd,
      feats: readItems(findField(stats, 'Feats')),
      skills,
      racialModifiers: findField(stats, 'Racial Modifiers') || '',
      languages: findField(stats, 'Languages', { until: '' }) || '',
      sq: readItems(findField(stats, 'SQ')),
      gear: {
        combat: readItems(findField(stats, 'Combat Gear')),
        other: readItems(findField(stats, 'Other Gear')),
        gear: readItems(findField(stats, 'Gear')),
      },
      specialAbilities: readSpecialAbilities(sections.specialAbilities || []),
      ecology: {
        environment: findField(sections.ecology || [], 'Environment', { until: '' }) || '',
        organization: findField(sections.ecology || [], 'Organization', { until: '' }) || '',
        treasure: findField(sections.ecology || [], 'Treasure', { until: '' }) || '',
      },
      warnings,
    };

    if (!creature.size) {
      creature.size = sizeFromSpace(creature.space) || 'Medium';
      warnings.push({ key: 'warnings.noSize', vars: { size: creature.size } });
    }
    if (!creature.name) {
      warnings.push({ key: 'warnings.noName', vars: {} });
    }
    if (creature.hp.hp === null) {
      warnings.push({ key: 'warnings.missing', vars: { field: 'hp' } });
    }
    if (creature.ac.ac === null) {
      warnings.push({ key: 'warnings.missing', vars: { field: 'AC' } });
    }
    if (!saveLine) {
      warnings.push({ key: 'warnings.missing', vars: { field: 'Fort, Ref, Will' } });
    }
    if (!scoreLine) {
      warnings.push({ key: 'warnings.missing', vars: { field: 'Str, Dex, Con, Int, Wis, Cha' } });
    }
    return creature;
  }

  /**
   * Guesses a size from the space a creature takes up.
   *
   * @param {string} space Space text ("10 ft.").
   * @returns {string} Size, or '' when unknown.
   */
  function sizeFromSpace(space) {
    const ft = readNumber(space);
    if (ft === null) {
      return '';
    }
    if (ft >= 30) {
      return 'Colossal';
    }
    return { 20: 'Gargantuan', 15: 'Huge', 10: 'Large', 5: 'Medium' }[ft] || '';
  }

  // Importing statblocks: from tokens' GM notes, from a handout, and rebuilding
  // a journal from its edited statblock (--update). Several tokens are done one
  // at a time, and one bad statblock does not stop the rest. Tokens for the
  // same creature share one journal, as the shareJournals setting says.

  // A library image Roll20 lets a Mod use as an avatar.
  const LIBRARY_IMAGE = /^https:\/\/(?:s3\.amazonaws\.com\/)?files\.d20\.io\/images\//i;

  /**
   * Waits a moment, so a long batch gives the sandbox room.
   *
   * @param {number} ms Milliseconds.
   * @returns {Promise<void>}
   */
  function pause(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Runs a task for each item, one at a time, catching each failure.
   *
   * @param {object[]} items Items.
   * @param {(item: object) => Promise<object>} task Task; returns a result line.
   * @returns {Promise<object[]>} Results: {ok, ...} for each item.
   */
  async function runQueue(items, task) {
    const results = [];
    for (const item of items) {
      try {
        results.push(await task(item));
      } catch (e) {
        log(`${SCRIPT_NAME}: import failed: ${e?.stack || e}`);
        results.push({
          ok: false,
          label: toText(item?.get?.('name')),
          error: String(e?.message || e),
        });
      }
      if (items.length > 1) {
        await pause(QUEUE_GAP_MS);
      }
    }
    return results;
  }

  /**
   * Turns a parser warning into text.
   *
   * @param {{key: string, vars: object}} warning Warning.
   * @param {string} lang Locale.
   * @returns {string} Text.
   */
  function warningText(warning, lang) {
    return t(warning.key, lang, warning.vars || {});
  }

  /**
   * Parses statblock text, refusing text with no creature in it.
   *
   * @param {string} raw Statblock text as stored (escaped, HTML or plain).
   * @returns {{creature: object|null, lines: string[]}} The creature (null when there is none) and its lines.
   */
  function readStatblock(raw) {
    const lines = toLines(raw);
    if (!lines.length) {
      return { creature: null, lines };
    }
    const creature = parseStatblock(raw);
    // A name alone is not a statblock: it needs hit points, an AC or a CR too.
    const noName = creature.warnings.some((w) => w.key === 'warnings.noName');
    const empty = creature.hp.hp === null && creature.ac.ac === null && !creature.cr;
    return { creature: noName || empty ? null : creature, lines };
  }

  /**
   * Makes a journal from one token's GM notes and sets the token up.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} options {name, playerId, profile, lang, known}.
   * @returns {Promise<object>} Result.
   */
  async function importToken(token, options) {
    const { creature, lines } = readStatblock(token.get('gmnotes'));
    const label = toText(token.get('name')) || t('messages.unnamedToken', options.lang);
    if (!creature) {
      return { ok: false, label, error: t('errors.noStatblock', options.lang) };
    }
    return makeCreature(creature, lines, options, token);
  }

  /**
   * Turns statblock lines into one string, to compare two statblocks.
   *
   * @param {string[]} lines Statblock lines.
   * @returns {string} Key.
   */
  function linesKey(lines) {
    return lines.join('\n');
  }

  /**
   * Finds the journal a new token for this creature should share, as the
   * shareJournals setting says. Only journals CreatureGen 2 made for the same
   * player, and not archived, are shared; the oldest comes first.
   *
   * @param {string} name The creature's name (or the name chosen with --name).
   * @param {string[]} lines The token's statblock lines.
   * @param {{playerId?: string, mode: string, known?: Map<string, string>}} options Player, setting value, and the statblocks already read in this run (journal ID to key).
   * @returns {Promise<{character: object, differs: boolean}|null>} The journal, and whether its statblock differs from the token's; null for a new journal.
   */
  async function findSharedJournal(name, lines, options) {
    if (options.mode === 'never') {
      return null;
    }
    const wanted = toText(name).trim().toLowerCase();
    if (!wanted) {
      return null;
    }
    const player = toText(options.playerId);
    const key = linesKey(lines);
    const candidates = findObjs({ _type: 'character' }).filter(
      (c) =>
        toText(c.get('name')).trim().toLowerCase() === wanted &&
        toText(c.get('controlledby')) === player &&
        !c.get('archived') &&
        isCreatureGenCharacter(c.id) &&
        storedCreature(c.id)
    );
    for (const character of candidates) {
      let theirs = options.known?.get(character.id);
      if (theirs === undefined) {
        theirs = linesKey(readStatblock(await readField(character, 'gmnotes')).lines);
        options.known?.set(character.id, theirs);
      }
      const differs = theirs !== key;
      if (options.mode === 'name' || !differs) {
        return { character, differs };
      }
    }
    return null;
  }

  /**
   * Sets a token up for a journal it shares: from the journal's creature, with
   * its own hit points. The journal and its default token are left alone.
   *
   * @param {object} character Roll20 character.
   * @param {object} token Roll20 graphic, or null.
   * @param {object} settings Mod settings.
   * @param {string} [playerId] The player it is for.
   * @returns {void}
   */
  function joinJournal(character, token, settings, playerId) {
    if (!token) {
      return;
    }
    const creature = { ...storedCreature(character.id), name: character.get('name') };
    setUpToken(token, creature, settings, {
      charId: character.id,
      hp: hitPointsFor(creature, settings),
    });
    if (playerId) {
      token.set('controlledby', playerId);
    }
  }

  /**
   * Makes a journal from a parsed creature, or finds the journal it shares,
   * and sets a token up when one is given.
   *
   * @param {object} creature Parsed creature.
   * @param {string[]} lines Statblock lines.
   * @param {object} options {name, playerId, profile, lang, known}.
   * @param {object} [token] Roll20 graphic.
   * @returns {Promise<object>} Result.
   */
  async function makeCreature(creature, lines, options, token) {
    const settings = getSettings();
    const shared = await findSharedJournal(options.name || creature.name, lines, {
      playerId: options.playerId,
      mode: settings.shareJournals,
      known: options.known,
    });
    if (shared) {
      joinJournal(shared.character, token, settings, options.playerId);
      return {
        ok: true,
        label: shared.character.get('name'),
        charId: shared.character.id,
        warnings: [],
        linked: true,
        differs: shared.differs,
      };
    }
    const hp = hitPointsFor(creature, settings);
    const img = token ? toText(token.get('imgsrc')) : '';
    const character = createCharacter(creature, lines, {
      name: options.name,
      playerId: options.playerId,
      avatar: LIBRARY_IMAGE.test(img) ? img : '',
      hp,
      lang: options.lang,
      profile: options.profile,
    });
    options.known?.set(character.id, linesKey(lines));
    if (token) {
      setUpToken(token, { ...creature, name: character.get('name') }, settings, {
        charId: character.id,
        hp,
      });
      if (options.playerId) {
        token.set('controlledby', options.playerId);
      }
      if (settings.defaultToken && typeof setDefaultTokenForCharacter === 'function') {
        setDefaultTokenForCharacter(character, token);
      }
    }
    return {
      ok: true,
      label: character.get('name'),
      charId: character.id,
      warnings: creature.warnings,
    };
  }

  /**
   * Rebuilds a token's journal from the statblock in the journal's GM notes
   * (or, for a 1.32 journal without one, the token's). The journal keeps its
   * ID, name, links and the abilities the GM added; the token keeps its
   * current hit points.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} options {profile, lang}.
   * @returns {Promise<object>} Result.
   */
  async function updateToken(token, options) {
    const label = toText(token.get('name')) || t('messages.unnamedToken', options.lang);
    const character = getObj('character', toText(token.get('represents')));
    if (!character) {
      return { ok: false, label, error: t('errors.notLinked', options.lang) };
    }
    if (!isCreatureGenCharacter(character.id)) {
      return { ok: false, label, error: t('errors.notCreatureGen', options.lang) };
    }
    let read = readStatblock(await readField(character, 'gmnotes'));
    if (!read.creature) {
      read = readStatblock(token.get('gmnotes'));
      if (read.creature) {
        character.set('gmnotes', statblockHtml(read.lines));
      }
    }
    if (!read.creature) {
      return { ok: false, label, error: t('errors.noStatblock', options.lang) };
    }
    const creature = { ...read.creature, name: character.get('name') };
    const settings = getSettings();
    const hp = creature.hp.hp;
    fillCharacter(character, creature, { hp, lang: options.lang, profile: options.profile });
    const bar = settings.hpBar === 'none' ? null : `bar${settings.hpBar}_value`;
    // A wounded token keeps its hit points; one at full health stays at full.
    const before = bar ? Number(token.get(bar)) : Number.NaN;
    const beforeMax = bar ? Number(token.get(bar.replace('_value', '_max'))) : Number.NaN;
    const wasFull = Number.isFinite(beforeMax) && before >= beforeMax;
    setUpToken(token, creature, settings, { charId: character.id, hp });
    if (
      bar &&
      !wasFull &&
      Number.isFinite(before) &&
      typeof hp === 'number' &&
      before <= hp &&
      toText(token.get(bar)) !== ''
    ) {
      token.set(bar, before);
    }
    return {
      ok: true,
      label: character.get('name'),
      charId: character.id,
      warnings: creature.warnings,
      updated: true,
    };
  }

  /**
   * Sends the summary of a batch to the player who asked.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {object[]} results Results.
   * @param {string} lang Locale.
   * @param {string[]} [notes] Notes shown first.
   * @returns {void}
   */
  function report(playerId, results, lang, notes = []) {
    const body = notes.map(noteLine);
    for (const r of results) {
      if (r.ok) {
        const link = `<a href="http://journal.roll20.net/character/${escapeHtml(r.charId)}" style="color:${COLOR_SUCCESS}">${escapeHtml(r.label)}</a>`;
        let note = '';
        if (r.updated) {
          note = ` ${escapeHtml(t('messages.updated', lang))}`;
        } else if (r.linked) {
          note = ` ${escapeHtml(t('messages.linked', lang))}`;
        }
        body.push(`<div>✔ ${link}${note}</div>`);
        if (r.differs) {
          body.push(noteLine(t('messages.linkedDiffers', lang)));
        }
        for (const w of r.warnings || []) {
          body.push(noteLine(warningText(w, lang)));
        }
      } else {
        body.push(
          `<div style="color:${COLOR_FAILURE}">✘ ${escapeHtml(r.label)}: ${escapeHtml(r.error)}</div>`
        );
      }
    }
    const done = results.filter((r) => r.ok).length;
    const linked = results.filter((r) => r.linked).length;
    const failed = results.length - done;
    body.push(
      buildDivider(),
      noteLine(
        linked
          ? t('messages.importSummaryLinked', lang, { made: done - linked, linked, failed })
          : t('messages.importSummary', lang, { made: done, failed })
      )
    );
    const target = whisperTarget(playerId);
    sendChat(
      SCRIPT_NAME,
      `/w ${target} ${buildCard(t('titles.import', lang), body.join(''))}`,
      null,
      { noarchive: true }
    );
  }

  /**
   * Loads the chosen sheet profile, warning when its handout is missing or has
   * lines it cannot read.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {string} lang Locale.
   * @returns {Promise<{map: object[], notes: string[]}>} Mapping and notes for the report.
   */
  async function profileFor(playerId, lang) {
    const name = getSettings().profile;
    const profile = await loadProfile(name);
    const notes = [];
    if (profile.missing) {
      notes.push(t('warnings.profileMissing', lang, { name }));
    }
    if (profile.unknown.length) {
      notes.push(
        t('warnings.profileLines', lang, { name, lines: profile.unknown.slice(0, 5).join('; ') })
      );
    }
    const sheet = builtInTemplate(name) || builtInTemplate(profile.extends);
    if (sheet?.note) {
      notes.push(t(`warnings.${sheet.note}`, lang));
    }
    return { map: profile.map, notes };
  }

  /**
   * Imports the statblocks in the given tokens' GM notes.
   *
   * @param {string} playerId Roll20 player ID of who asked.
   * @param {object[]} tokens Roll20 graphics.
   * @param {{name?: string, playerId?: string}} options Name for the creature, and the player it is for.
   * @returns {Promise<object[]>} Results.
   */
  async function importTokens(playerId, tokens, options = {}) {
    const lang = getLang();
    const profile = await profileFor(playerId, lang);
    const known = new Map();
    const results = await runQueue(tokens, (token) =>
      importToken(token, { ...options, profile: profile.map, lang, known })
    );
    report(playerId, results, lang, profile.notes);
    return results;
  }

  /**
   * Rebuilds the journals of the given tokens.
   *
   * @param {string} playerId Roll20 player ID of who asked.
   * @param {object[]} tokens Roll20 graphics.
   * @returns {Promise<object[]>} Results.
   */
  async function updateTokens(playerId, tokens) {
    const lang = getLang();
    const profile = await profileFor(playerId, lang);
    const results = await runQueue(tokens, (token) =>
      updateToken(token, { profile: profile.map, lang })
    );
    report(playerId, results, lang, profile.notes);
    return results;
  }

  /**
   * Imports the statblock in a handout. When one token is selected it is set
   * up for the creature too.
   *
   * @param {string} playerId Roll20 player ID of who asked.
   * @param {string} handoutName Handout name (without regard to case).
   * @param {object[]} tokens Selected tokens.
   * @param {{name?: string, playerId?: string}} options Name for the creature, and the player it is for.
   * @returns {Promise<object[]>} Results.
   */
  async function importHandout(playerId, handoutName, tokens, options = {}) {
    const lang = getLang();
    const wanted = toText(handoutName).toLowerCase();
    const handout = findObjs({ _type: 'handout' }).find(
      (h) => toText(h.get('name')).toLowerCase() === wanted
    );
    if (!handout) {
      whisperError(playerId, t('errors.noHandout', lang, { name: handoutName }));
      return [];
    }
    const profile = await profileFor(playerId, lang);
    const results = await runQueue([handout], async () => {
      let { creature, lines } = readStatblock(await readField(handout, 'notes'));
      if (!creature) {
        ({ creature, lines } = readStatblock(await readField(handout, 'gmnotes')));
      }
      if (!creature) {
        return {
          ok: false,
          label: handout.get('name'),
          error: t('errors.noStatblockHandout', lang),
        };
      }
      return makeCreature(
        creature,
        lines,
        { ...options, profile: profile.map, lang, known: new Map() },
        tokens.length === 1 ? tokens[0] : null
      );
    });
    report(playerId, results, lang, profile.notes);
    return results;
  }

  /**
   * Sets up a token dragged from a CreatureGen journal: rolls its own hit
   * points when the Hit points setting is "roll", and fills its bars when they
   * are empty.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} creature The journal's creature.
   * @returns {void}
   */
  function onCreatureTokenAdded(token, creature) {
    const settings = getSettings();
    if (settings.hpBar === 'none') {
      return;
    }
    const bar = `bar${settings.hpBar}`;
    const empty = toText(token.get(`${bar}_value`)) === '';
    if (settings.hitPoints !== 'roll' && !empty) {
      return;
    }
    const hp = hitPointsFor(creature, settings);
    if (typeof hp === 'number') {
      token.set({ [`${bar}_value`]: hp, [`${bar}_max`]: hp, [`${bar}_link`]: '' });
    }
  }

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
  function isFormula(value) {
    return /@\{|\[\[/.test(toText(value));
  }

  /**
   * Collects the attributes of the characters CreatureGen did not make.
   *
   * @returns {{characters: number, attrs: Map<string, {name: string, formula: boolean}>}} Attribute names (lower case) and whether each holds a formula.
   */
  function surveySheets() {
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
  function matchShare(map, attrs) {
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
  function betterTemplate(attrs, chosen, current) {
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
  function dryRun(creature, map, charId) {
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
      parts.push(
        handoutSection(t('check.sections.sheets', lang)),
        ...report.lines.map((l) => p(l))
      );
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
    report.templateLines.push(
      t('check.template', lang, { name: chosen, count: profile.map.length })
    );
    if (profile.unknown.length) {
      report.warn.push(
        t('warnings.profileLines', lang, { name, lines: profile.unknown.join('; ') })
      );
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
    const target = builtInTemplate(name) ? name : profile.extends;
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
      `<div style="color:${colour};font-weight:bold;font-size:0.9em">${verdict}</div>`,
      buildButtonGrid([
        handout
          ? button(
              t('buttons.checkReport', lang),
              `http://journal.roll20.net/handout/${handout.id}`
            )
          : '',
        button(t('buttons.back', lang), `${COMMAND} menu`),
      ])
    );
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
  async function runCheck(playerId, tokens, lang) {
    const name = getSettings().profile;
    const chosen = name === 'none' ? null : builtInTemplate(name)?.name || name;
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

  // Journal handouts: the Help handout and the Command Deck. Both are rebuilt on
  // every start and when the language changes, so they always match the
  // installed version.

  const STYLE = HANDOUT_STYLE;
  const table = handoutTable;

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
   * Builds the command that copies a built-in sheet template into a handout,
   * with queries for the template and the new handout's name.
   *
   * @param {string} lang Locale.
   * @returns {string} Command.
   */
  function templateCommand(lang) {
    const sheets = Object.entries(TEMPLATES)
      .map(([key, def]) => `${queryText(def.name)},${key}`)
      .join('|');
    return `${COMMAND} template ?{${queryText(t('prompts.template', lang))}|${sheets}} ?{${queryText(t('prompts.templateName', lang))}|${queryText(t('prompts.templateDefault', lang))}}`;
  }

  /**
   * Builds a list from a translated array.
   *
   * @param {*} items Translated value (an array of strings).
   * @param {boolean} [ordered=false] Use a numbered list.
   * @returns {string} HTML string.
   */
  function list(items, ordered = false) {
    const tag = ordered ? 'ol' : 'ul';
    const lis = (Array.isArray(items) ? items : [])
      .map((item) => `<li style="${STYLE.li}">${escapeHtml(item)}</li>`)
      .join('');
    return `<${tag}>${lis}</${tag}>`;
  }

  /**
   * Builds a link.
   *
   * @param {string} url URL.
   * @param {string} label Link text.
   * @returns {string} HTML anchor.
   */
  function link(url, label) {
    return `<a href="${escapeHtml(url)}" style="${STYLE.link}">${escapeHtml(label)}</a>`;
  }

  // Aligned buttons: the Command Deck's groups are grids of three equal
  // columns (the handout body is about 460 px wide), and every language button
  // in the Help handout has one width.
  const HANDOUT_BODY_PX = 460;
  const DECK_COLUMNS = 3;
  const LOCALE_BUTTON_LAYOUT =
    'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap;';

  /**
   * Builds a language's switch button for the Help handout's Languages table:
   * its flag and code, highlighted for the language in use.
   *
   * @param {object} locale Locale metadata.
   * @param {string} current Code of the language in use.
   * @returns {string} HTML anchor.
   */
  function buildLocaleButton(locale, current) {
    const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
    const command = `${COMMAND} config language ${locale.code}`;
    // One width for every code, so the buttons form a straight column.
    return `<a href="${escapeHtml(command)}" style="${style}${LOCALE_BUTTON_LAYOUT}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
  }

  /**
   * Builds the Help handout's Languages table: Code (a switch button), the
   * English name and the native name.
   *
   * @param {string} lang Locale in use.
   * @returns {string} HTML table.
   */
  function languagesTable(lang) {
    return table(
      [
        t('handout.languages.colCode', lang),
        t('handout.languages.colName', lang),
        t('handout.languages.colNative', lang),
      ],
      LOCALE_DEFINITIONS.map((l) => [
        buildLocaleButton(l, lang),
        escapeHtml(l.name),
        escapeHtml(l.nativeName || l.name),
      ])
    );
  }

  /**
   * Builds the Help handout HTML.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML string.
   */
  function buildHelpHtml(locale) {
    const lang = getLocale(locale);
    const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
    const raw = (key) => tRaw(`handout.${key}`, lang);
    const p = (html) => `<p style="${STYLE.p}">${html}</p>`;
    const h2 = (key) => `<h2 style="${STYLE.h2}">${h(key)}</h2>`;
    const code = (text) =>
      `<code style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</code>`;
    const commands = table(
      [t('handout.commands.command', lang), t('handout.commands.does', lang)],
      COMMAND_LIST.map(([args, key]) => [
        code(`${COMMAND} ${args}`.trim()),
        escapeHtml(t(`help.${key}`, lang)),
      ])
    );
    const settings = table(
      [
        t('handout.settings.setting', lang),
        t('handout.settings.default', lang),
        t('handout.settings.does', lang),
      ],
      Object.keys(DEFAULT_SETTINGS).map((key) => [
        `${escapeHtml(t('settings.' + key, lang))}<br>${code(key)}`,
        code(String(DEFAULT_SETTINGS[key])),
        escapeHtml(t(`handout.settings.rows.${key}`, lang)),
      ])
    );
    const fields = Object.keys(FIELDS)
      .map((f) => code(f))
      .join(', ');
    const languagesIntro = [
      h('languages.body', { command: COMMAND + ' config language' }),
      h('languages.switch'),
    ].join(' ');
    const o = AUTHOR_LINKS.original;
    const m = AUTHOR_LINKS.maintainer;
    const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, t('handout.subtitle', lang, { version: SCRIPT_VERSION }))}
    ${p(h('intro'))}
    ${h2('quickStart.title')}
    ${list(raw('quickStart.steps'), true)}
    ${p(h('quickStart.shared'))}
    ${h2('statblocks.title')}
    ${list(raw('statblocks.items'))}
    ${h2('commands.title')}
    ${commands}
    ${h2('abilities.title')}
    ${p(h('abilities.intro'))}
    ${list(raw('abilities.items'))}
    ${h2('settings.title')}
    ${settings}
    ${h2('profiles.title')}
    ${p(h('profiles.intro'))}
    ${list(raw('profiles.builtIn'))}
    ${p(h('profiles.custom', { prefix: PROFILE_HANDOUT_PREFIX }))}
    <pre style="${STYLE.code}${getEnglishDirectionStyle(lang)}">extends pf1-roll20
hp = hp|max
"1" = npc
skill:Stealth = stealth
skip npc_dr</pre>
    ${p(h('profiles.rules'))}
    ${p(`${h('profiles.fields')} ${fields}`)}
    ${p(h('profiles.check'))}
    ${h2('languages.title')}
    ${p(languagesIntro)}
    ${languagesTable(lang)}
    ${h2('upgrading.title')}
    ${list(raw('upgrading.items'))}
    ${h2('troubleshooting.title')}
    ${list(raw('troubleshooting.items'))}
    ${h2('credits.title')}
    ${p(`${h('credits.original')} ${link(o.thread, o.name)} · ${link(o.github, 'GitHub')}`)}
    ${p(`${h('credits.maintainer')} ${link(m.profile, m.name)} · ${link(m.github, 'GitHub')}`)}
    ${p(h('credits.fixes'))}
    ${p(h('credits.ogl'))}
    <div style="${STYLE.footer}">${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
  </div>`;
    return keepCodeLtr(html, lang);
  }

  /**
   * Builds the Command Deck handout HTML.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML string.
   */
  function buildDeckHtml(locale) {
    const lang = getLocale(locale);
    const tr = (key, vars) => t(key, lang, vars);
    const btnRaw = (key, command, dark = false) =>
      button(tr('buttons.' + key), command, { primary: !dark });
    const btn = (key, cmd, dark = false) => btnRaw(key, (COMMAND + ' ' + cmd).trim(), dark);
    const group = (titleKey, descKey, buttons) =>
      `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, HANDOUT_BODY_PX)}`;
    const q = (key) => `?{${tr(key).replaceAll(/[|,{}]/g, ' ')}}`;

    const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${DECK_TITLE} • v${SCRIPT_VERSION}`)}
    ${group('deck.importTitle', 'deck.importDesc', [btn('importSelected', ''), btn('importNamed', `--name ${q('prompts.name')}`, true), btn('importHandout', `--from-handout ${q('prompts.handout')}`, true)])}
    ${group('deck.updateTitle', 'deck.updateDesc', [btn('update', '--update')])}
    ${group('deck.templatesTitle', 'deck.templatesDesc', [btnRaw('copyTemplate', templateCommand(lang), true), btn('check', 'check', true)])}
    ${group('deck.menuTitle', 'deck.menuDesc', [btn('menu', 'menu'), btn('settings', 'config', true), btn('help', 'help', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
    return keepCodeLtr(html, lang);
  }

  /**
   * Creates or updates a handout, removing duplicates with the same name. When
   * the Mod has a journal icon the handout gets it, and it is put back on older
   * handouts that have no icon or another one.
   *
   * @param {string} name Handout name.
   * @param {string} html Handout notes HTML.
   * @returns {void}
   */
  function upsertHandout(name, html) {
    const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
    const handout =
      primary || createObj('handout', HANDOUT_ICON ? { name, avatar: HANDOUT_ICON } : { name });
    if (!handout) {
      return;
    }
    handout.set({ inplayerjournals: '', controlledby: '' });
    if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', html);
    for (const dup of duplicates) {
      dup.remove();
    }
  }

  /**
   * Finds the address that opens the Help handout from a chat button.
   *
   * @returns {string} Journal link, or '' when the handout does not exist.
   */
  function helpHandoutLink() {
    const [handout] = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME });
    return handout ? `http://journal.roll20.net/handout/${handout.id}` : '';
  }

  /**
   * Creates or refreshes the Help and Command Deck handouts in the GM's language.
   *
   * @returns {void}
   */
  function installHandouts() {
    const lang = getLang();
    upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
    upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
  }

  // Chat cards: the main menu, settings and help.

  // The settings card's sections and what is in each.
  const SETTING_SECTIONS = [
    ['general', ['language', 'profile', 'showReadyMessage']],
    [
      'token',
      [
        'hpBar',
        'acBar',
        'hitPoints',
        'playersSeeHp',
        'showName',
        'resize',
        'vision',
        'defaultToken',
        'shareJournals',
      ],
    ],
    ['cards', ['rollsTo', 'cardStyle', 'critConfirm', 'links']],
  ];

  /**
   * Lists the profile handouts in the game.
   *
   * @returns {string[]} Profile names.
   */
  function profileNames() {
    const prefix = PROFILE_HANDOUT_PREFIX.toLowerCase();
    return findObjs({ _type: 'handout' })
      .map((h) => toText(h.get('name')))
      .filter((n) => n.toLowerCase().startsWith(prefix))
      .map((n) => n.slice(PROFILE_HANDOUT_PREFIX.length).trim())
      .filter(Boolean);
  }

  /**
   * Describes a setting's value.
   *
   * @param {string} key Setting.
   * @param {*} value Value.
   * @param {string} lang Locale.
   * @returns {string} Text.
   */
  function describeValue(key, value, lang) {
    if (BOOLEAN_SETTINGS.includes(key)) {
      return t(value ? 'buttons.on' : 'buttons.off', lang);
    }
    if (key === 'hpBar' || key === 'acBar') {
      return value === 'none'
        ? t('choices.bar.none', lang)
        : t('choices.bar.bar', lang, { bar: value });
    }
    if (key in SETTING_CHOICES) {
      return t(`choices.${key}.${value}`, lang);
    }
    if (key === 'profile') {
      if (value === 'none') {
        return t('choices.profile.none', lang);
      }
      return (
        builtInTemplate(value)?.name || t('choices.profile.custom', lang, { name: toText(value) })
      );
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
      return `${set} ${value ? 'off' : 'on'}`;
    }
    if (key in SETTING_CHOICES) {
      const options = SETTING_CHOICES[key]
        .map((v) => `${queryText(describeValue(key, v, lang))},${v}`)
        .join('|');
      return `${set} ?{${label}|${options}}`;
    }
    if (key === 'profile') {
      const options = ['none', ...Object.keys(TEMPLATES), ...profileNames()]
        .map((v) => `${queryText(describeValue(key, v, lang))},${queryText(v)}`)
        .join('|');
      return `${set} ?{${label}|${options}}`;
    }
    if (key === 'language') {
      const options = LOCALE_DEFINITIONS.map(
        (d) => `${queryText(d.nativeName || d.name)},${d.code}`
      ).join('|');
      return `${set} ?{${label}|${options}}`;
    }
    return set;
  }

  /**
   * Sends the main menu.
   *
   * @param {string} playerId GM's player ID.
   * @returns {void}
   */
  function showMenu(playerId) {
    const lang = getLang();
    const help = helpHandoutLink();
    const handoutQuery = `?{${queryText(t('prompts.handout', lang))}}`;
    whisper(playerId, t('titles.menu', lang), [
      noteLine(t('menu.intro', lang)),
      buildSectionLabel(t('deck.importTitle', lang)),
      buildButtonGrid([
        button(t('buttons.importSelected', lang), COMMAND, { primary: true }),
        button(
          t('buttons.importNamed', lang),
          `${COMMAND} --name ?{${queryText(t('prompts.name', lang))}}`
        ),
        button(t('buttons.importHandout', lang), `${COMMAND} --from-handout ${handoutQuery}`),
      ]),
      buildSectionLabel(t('deck.updateTitle', lang)),
      buildButtonGrid([button(t('buttons.update', lang), `${COMMAND} --update`)]),
      buildSectionLabel(t('deck.templatesTitle', lang)),
      buildButtonGrid([
        button(t('buttons.copyTemplate', lang), templateCommand(lang)),
        button(t('buttons.check', lang), `${COMMAND} check`),
      ]),
      buildSectionLabel(t('menu.settingsTitle', lang)),
      buildButtonGrid([
        button(t('buttons.settings', lang), `${COMMAND} config`),
        button(t('buttons.help', lang), `${COMMAND} help`),
        help ? button(t('buttons.helpHandout', lang), help) : '',
      ]),
      buildDivider(),
      noteLine(t('menu.version', lang, { version: SCRIPT_VERSION })),
    ]);
  }

  /**
   * Sends the settings card.
   *
   * @param {string} playerId GM's player ID.
   * @returns {void}
   */
  function showSettings(playerId) {
    const lang = getLang();
    const s = getSettings();
    const valueButton = (key) =>
      button(describeValue(key, s[key], lang), settingCommand(key, s[key], lang));
    // One height for every value button in the card, so they form one column
    const lines = buttonLines(
      SETTING_SECTIONS.flatMap(([, keys]) => keys.map(valueButton)),
      VALUE_BUTTON_PX
    );
    const parts = SETTING_SECTIONS.flatMap(([section, keys]) => [
      buildSectionLabel(t(`sections.${section}`, lang)),
      buildButtonRows(
        keys.map((key) => ({ label: t(`settings.${key}`, lang), button: valueButton(key) })),
        { lines }
      ),
    ]);
    parts.push(
      buildDivider(),
      buildButtonGrid([button(t('buttons.back', lang), `${COMMAND} menu`, { primary: true })])
    );
    whisper(playerId, t('titles.settings', lang), parts);
  }

  /**
   * Sends the help card: every command, and a link to the Help handout.
   *
   * @param {string} playerId GM's player ID.
   * @returns {void}
   */
  function showHelp(playerId) {
    const lang = getLang();
    const help = helpHandoutLink();
    const parts = [buildSectionLabel(t('handout.commands.title', lang))];
    for (const [args, key] of COMMAND_LIST) {
      const command = (COMMAND + ' ' + args).trim().replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      parts.push(
        `<div style="margin:3px 0"><code>${command}</code></div>`,
        noteLine(t(`help.${key}`, lang))
      );
    }
    parts.push(
      buildDivider(),
      buildButtonGrid([
        help ? button(t('buttons.helpHandout', lang), help) : '',
        button(t('buttons.back', lang), `${COMMAND} menu`, { primary: true }),
      ])
    );
    whisper(playerId, t('titles.help', lang), parts);
  }

  // Chat commands: !creaturegen and its options. 1.32's dash options
  // (-name, -player, -help, -set-design, -set-attack, -dmesg) still work.

  // 1.32's options and what each means now.
  const LEGACY_OPTIONS = {
    name: 'name',
    player: 'player',
    help: 'help',
    'set-design': 'set-design',
    'set-attack': 'set-attack',
    dmesg: 'debug',
  };

  /**
   * Copies a built-in sheet template into a new handout the GM can change, and
   * chooses it in the settings.
   *
   * @param {string} playerId GM's player ID.
   * @param {string[]} args The template's key or sheet name, then the handout's name.
   * @param {string} lang Locale.
   * @returns {void}
   */
  function copyTemplate(playerId, args, lang) {
    const sheets = Object.keys(TEMPLATES).join(', ');
    const key = templateKey(args[0]);
    if (!key) {
      whisperError(playerId, t('errors.noTemplate', lang, { name: toText(args[0]), sheets }));
      return;
    }
    const name = args.slice(1).join(' ').trim() || TEMPLATES[key].name;
    // A name the setting would refuse must not leave a handout behind
    if (!checkSetting('profile', name).ok) {
      whisperError(playerId, t('errors.badSetting', lang, { key: 'profile', value: name }));
      return;
    }
    if (findProfileHandout(name)) {
      whisperError(
        playerId,
        t('errors.templateExists', lang, { name: `${PROFILE_HANDOUT_PREFIX}${name}` })
      );
      return;
    }
    const handout = createObj('handout', {
      name: `${PROFILE_HANDOUT_PREFIX}${name}`,
      ...(HANDOUT_ICON ? { avatar: HANDOUT_ICON } : {}),
    });
    handout.set('notes', templateHandoutHtml(key, tRaw('messages.templateNotes', lang)));
    setSetting('profile', name);
    whisper(
      playerId,
      t('titles.menu', lang),
      noteLine(
        t('messages.templateMade', lang, {
          name: `${PROFILE_HANDOUT_PREFIX}${name}`,
          sheet: TEMPLATES[key].name,
        })
      )
    );
  }

  /**
   * Splits a command line into words and options. An option's value runs to
   * the next option, so names may hold spaces: `--name Goblin Boss --player Sam`.
   * 1.32's single-dash options are read the same way.
   *
   * @param {string} content Message text.
   * @returns {{command: string, words: string[], options: Record<string, string>}} Parts.
   */
  function parseCommand(content) {
    const text = toText(content);
    const [command = '', ...rest] = text.split(/\s+/);
    const tail = rest.join(' ');
    // Everything before the first option is plain words.
    const first = tail.search(/(?:^|\s)--?[a-z][a-z-]*(?=\s|$)/i);
    const head = first < 0 ? tail : tail.slice(0, first);
    const words = head.split(/\s+/).filter(Boolean);
    const options = {};
    if (first >= 0) {
      const re = /(?:^|\s)(--?)([a-z][a-z-]*)(?=\s|$)/gi;
      const found = [...tail.slice(first).matchAll(re)];
      const body = tail.slice(first);
      found.forEach((m, i) => {
        const start = m.index + m[0].length;
        const end = i + 1 < found.length ? found[i + 1].index : body.length;
        let name = m[2].toLowerCase();
        if (m[1] === '-') {
          name = Object.hasOwn(LEGACY_OPTIONS, name) ? LEGACY_OPTIONS[name] : name;
        }
        options[name] = body.slice(start, end).trim();
      });
    }
    return { command: command.toLowerCase(), words, options };
  }

  /**
   * Lists the selected tokens.
   *
   * @param {object} msg Chat message.
   * @returns {object[]} Roll20 graphics.
   */
  function selectedTokens(msg) {
    return (msg.selected || [])
      .filter((s) => s._type === 'graphic')
      .map((s) => getObj('graphic', s._id))
      .filter(isToken);
  }

  /**
   * Handles `config <key> <value>`.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {string[]} words Words after "config".
   * @param {string} lang Locale.
   * @returns {void}
   */
  function changeSetting(playerId, words, lang) {
    const [rawKey, ...valueWords] = words;
    const key = Object.keys(DEFAULT_SETTINGS).find(
      (k) => k.toLowerCase() === toText(rawKey).toLowerCase()
    );
    const value = valueWords.join(' ');
    if (!key || !setSetting(key, value)) {
      whisperError(
        playerId,
        t('errors.badSetting', lang, { key: toText(rawKey), value }),
        t('errors.badSettingHint', lang, { command: `${COMMAND} config` })
      );
      return;
    }
    if (key === 'language') {
      installHandouts();
    }
    showSettings(playerId);
  }

  /**
   * Answers the help option and 1.32's retired options.
   *
   * @param {string} playerId GM's player ID.
   * @param {string} sub First word.
   * @param {object} options Options.
   * @param {string} lang Locale.
   * @returns {boolean} True when the command was answered.
   */
  function answerOption(playerId, sub, options, lang) {
    if ('help' in options || sub === 'help') {
      showHelp(playerId);
    } else if ('set-design' in options || 'set-attack' in options) {
      whisper(
        playerId,
        t('titles.menu', lang),
        noteLine(t('messages.legacyDesign', lang, { command: `${COMMAND} config` }))
      );
    } else if ('debug' in options || sub === 'debug') {
      whisper(playerId, t('titles.menu', lang), noteLine(t('messages.debugGone', lang)));
    } else {
      return false;
    }
    return true;
  }

  /**
   * Runs a command word other than an import.
   *
   * @param {object} msg Roll20 chat message.
   * @param {string[]} words Words after the command.
   * @param {string} lang Locale.
   * @returns {Promise<boolean>} True when the command was run; false for an import.
   */
  async function runSubcommand(msg, words, lang) {
    const playerId = msg.playerid;
    switch (toText(words[0]).toLowerCase()) {
      case 'menu':
        showMenu(playerId);
        return true;
      case 'settings':
      case 'config':
        if (words.length > 1) {
          changeSetting(playerId, words.slice(1), lang);
        } else {
          showSettings(playerId);
        }
        return true;
      case 'template':
        copyTemplate(playerId, words.slice(1), lang);
        return true;
      case 'check':
        await runCheck(playerId, selectedTokens(msg), lang);
        return true;
      case 'deck':
      case 'handouts':
        installHandouts();
        whisper(playerId, t('titles.menu', lang), noteLine(t('messages.handoutsRebuilt', lang)));
        return true;
      case '':
        return false;
      default:
        whisperError(
          playerId,
          t('errors.unknownCommand', lang, { command: `${COMMAND} ${words.join(' ')}` }),
          t('errors.unknownCommandHint', lang, { command: `${COMMAND} help` })
        );
        return true;
    }
  }

  /**
   * Imports the selected tokens, a handout's statblock, or updates tokens, as
   * the options say.
   *
   * @param {object} msg Roll20 chat message.
   * @param {object} options Options.
   * @param {string} lang Locale.
   * @returns {Promise<void>}
   */
  async function runImport(msg, options, lang) {
    const playerId = msg.playerid;
    let forPlayer = '';
    if (options.player) {
      const player = findPlayer(options.player);
      if (!player) {
        whisperError(playerId, t('errors.noPlayer', lang, { name: options.player }));
        return;
      }
      forPlayer = player.id;
    }
    const importOptions = { name: options.name || '', playerId: forPlayer };
    const tokens = selectedTokens(msg);
    if ('update' in options) {
      if (tokens.length) {
        await updateTokens(playerId, tokens);
      } else {
        whisperError(playerId, t('errors.selectTokens', lang));
      }
      return;
    }
    if ('from-handout' in options || 'handout' in options) {
      const name = options['from-handout'] ?? options.handout;
      if (name) {
        await importHandout(playerId, name, tokens, importOptions);
      } else {
        whisperError(playerId, t('errors.handoutName', lang));
      }
      return;
    }
    if (!tokens.length) {
      showMenu(playerId);
      return;
    }
    // A name given for several tokens would give them all one name.
    if (importOptions.name && tokens.length > 1) {
      importOptions.name = '';
    }
    await importTokens(playerId, tokens, importOptions);
  }

  /**
   * Handles a chat message.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {Promise<void>}
   */
  async function handleChat(msg) {
    if (msg.type !== 'api') {
      return;
    }
    const raw = toText(msg.content).split(/\s+/);
    if (raw[0].toLowerCase() !== COMMAND) {
      return;
    }
    // Creatures' own abilities: the GM or the player who controls the creature.
    // Read before options, as character IDs start with a dash.
    if (toText(raw[1]).toLowerCase() === 'act') {
      await runAction(msg, raw.slice(2));
      return;
    }
    const { words, options } = parseCommand(msg.content);
    const lang = getLang();
    const playerId = msg.playerid;
    if (!isGm(playerId)) {
      whisperError(playerId, t('errors.gmOnly', lang));
      return;
    }
    if (answerOption(playerId, toText(words[0]).toLowerCase(), options, lang)) {
      return;
    }
    if (await runSubcommand(msg, words, lang)) {
      return;
    }
    await runImport(msg, options, lang);
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern for
  // MidNiteShadow7's Mods: off by default; Menu, Help, Settings and
  // Hide-at-load buttons.

  /**
   * Returns a button that opens the Help handout, or runs `help` when the
   * handout is missing.
   *
   * @param {string} lang Locale.
   * @returns {object} Button from button().
   */
  function helpButton(lang) {
    const link = helpHandoutLink();
    return link
      ? button(t('buttons.helpHandout', lang), link)
      : button(t('buttons.help', lang), `${COMMAND} help`);
  }

  /**
   * Builds the ready card's body.
   *
   * @param {string} lang Locale.
   * @returns {string[]} HTML parts.
   */
  function buildReadyBody(lang) {
    return [
      `<div style="font-weight:bold">${escapeHtml(t('ready.body', lang, { version: SCRIPT_VERSION }))}</div>`,
      buildButtonGrid([
        button(t('buttons.menu', lang), `${COMMAND} menu`, { primary: true }),
        helpButton(lang),
        button(t('buttons.settings', lang), `${COMMAND} config`),
        button(t('buttons.hideReady', lang), `${COMMAND} config showReadyMessage off`),
      ]),
    ];
  }

  /**
   * Builds the welcome card's body: what to do first, the buttons, and how to
   * turn the ready card on.
   *
   * @param {string} lang Locale.
   * @param {boolean} legacy True when 1.32's settings were removed.
   * @returns {string[]} HTML parts.
   */
  function buildWelcomeBody(lang, legacy) {
    return [
      `<div style="font-weight:bold">${escapeHtml(t('ready.body', lang, { version: SCRIPT_VERSION }))}</div>`,
      `<div>${escapeHtml(t('messages.readyHint', lang, { command: COMMAND }))}</div>`,
      legacy ? `<div>${escapeHtml(t('messages.legacyState', lang))}</div>` : '',
      buildButtonGrid([
        button(t('buttons.menu', lang), `${COMMAND} menu`, { primary: true }),
        button(t('buttons.importSelected', lang), COMMAND, { primary: true }),
        helpButton(lang),
        button(t('buttons.settings', lang), `${COMMAND} config`),
      ]),
      buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) })),
    ];
  }

  /**
   * Whispers the GM the welcome card on a first install (or the first start
   * after 1.32), or the ready card when the setting is on. Called once at the
   * end of start-up, after the handouts are made, so the Help button can open
   * the Help handout.
   *
   * @param {boolean} fresh True the first time the Mod runs in a game.
   * @param {string[]} legacy 1.32 state keys dropped.
   * @returns {'welcome'|'ready'|''} Which card was sent.
   */
  function sendStartMessage(fresh, legacy) {
    const lang = getLang();
    if (fresh || legacy.length > 0) {
      whisper(null, t('titles.menu', lang), buildWelcomeBody(lang, legacy.length > 0));
      return 'welcome';
    }
    if (getSettings().showReadyMessage) {
      whisper(null, t('titles.menu', lang), buildReadyBody(lang));
      return 'ready';
    }
    return '';
  }

  // CreatureGen: start-up, event wiring and the public CreatureGen object.
  //
  // Copyright (C) 2015 Ken L. and contributors; (C) 2026 MidNiteShadow7.
  // SPDX-License-Identifier: GPL-3.0-or-later. See LICENSE.

  let started = false;

  /**
   * Wraps an event handler so one failure is logged instead of stopping the
   * sandbox. Handlers that return a promise have their failures logged too.
   *
   * @param {string} label Where the failure happened.
   * @param {Function} fn Handler.
   * @returns {Function} Wrapped handler.
   */
  function guarded(label, fn) {
    return (...args) => {
      try {
        const result = fn(...args);
        if (result && typeof result.catch === 'function') {
          result.catch((e) => log(`${SCRIPT_NAME}: ${label} failed: ${e?.stack || e}`));
        }
        return result;
      } catch (e) {
        log(`${SCRIPT_NAME}: ${label} failed: ${e?.stack || e}`);
        return undefined;
      }
    };
  }

  /**
   * Looks at a token just added to the map. A journal dragged on gets its
   * represents a moment after the event (1.32 read it at once and missed it),
   * so the token is looked at after a short delay.
   *
   * @param {object} graphic Roll20 graphic.
   * @returns {void}
   */
  function handleAddGraphic(graphic) {
    setTimeout(
      guarded('add:graphic', () => {
        const token = getObj('graphic', graphic.id);
        if (!isToken(token)) {
          return;
        }
        const charId = toText(token.get('represents'));
        const creature = charId ? storedCreature(charId) : null;
        if (creature) {
          onCreatureTokenAdded(token, creature);
        }
      }),
      ADD_GRAPHIC_DELAY_MS
    );
  }

  /**
   * The public CreatureGen object, for other Mods.
   */
  const api = {
    version: SCRIPT_VERSION,
    /**
     * Reads a statblock without touching the game.
     *
     * @param {string} text Statblock text (plain, HTML or escaped GM notes).
     * @returns {object|null} The parsed creature, or null when the text has none.
     */
    parse: (text) => {
      try {
        return readStatblock(toText(text)).creature;
      } catch (e) {
        log(`${SCRIPT_NAME}: parse() failed: ${e?.stack || e}`);
        return null;
      }
    },
    /**
     * Returns the creature stored on a CreatureGen journal.
     *
     * @param {string} charId Character ID.
     * @returns {object|null} The parsed creature.
     */
    creature: (charId) => {
      try {
        return storedCreature(toText(charId));
      } catch {
        return null;
      }
    },
  };

  /**
   * Starts CreatureGen once Roll20 is ready.
   *
   * @returns {void}
   */
  function start() {
    if (started) {
      return;
    }
    started = true;
    const { fresh, legacy } = initialiseState();
    applyGlobalConfig();
    on('chat:message', guarded('chat:message', handleChat));
    on('add:graphic', guarded('add:graphic', handleAddGraphic));
    installHandouts();
    let sandbox = '';
    try {
      sandbox = toText(Campaign().sandboxVersion);
    } catch {
      sandbox = '';
    }
    log(
      `-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=- ${wrapIf(sandbox, 'Mod Script Sandbox v')}`
    );
    sendStartMessage(fresh, legacy);
  }

  on('ready', start);

  globalThis.CreatureGen = api;
})();
