// What a creature's abilities do: `!creaturegen act <character ID> <what>`.
// Each one rolls with Roll20 and draws a card, or shows a menu card.

import { cardRow, englishText, labelled, noteLine, rollBox, ruleLink } from './cards.js';
import {
  button,
  buildButtonGrid,
  buildCard,
  buildDivider,
  buildSectionLabel,
  whisperError,
  whisperTarget,
} from './chat.js';
import { COMMAND } from './constants.js';
import { listText } from './build/fields.js';
import { storedCreature } from './build/character.js';
import { isDice } from './dice.js';
import { isolateEnglish, t } from './i18n.js';
import { critExtra, rollAll, withBonus } from './roll.js';
import { getLang, getSettings } from './state.js';
import { abilityMod, escapeHtml, isGm, signed, toText, wrapIf } from './utils.js';

const SAVES = ['fort', 'ref', 'will'];
const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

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
export function concentrationFor(block, creature) {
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
export function canAct(playerId, character) {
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
export function addToTurnOrder(tokenIds, pr) {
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
function selectedTokens(ctx) {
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
export function swingsOf(option) {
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
    rows.push(noteLine(`${t('cards.plus', lang)} ${isolateEnglish(dmg.effects.join(', '), lang)}`));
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
export function optionLabel(option) {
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
    const added = addToTurnOrder(selectedTokens(ctx), roll.total);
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
        ABILITIES.filter((a) => typeof creature.abilities[a] === 'number').map((a) =>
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
    if (!ABILITIES.includes(a) || typeof creature.abilities[a] !== 'number') {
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
        [c.cr ? `${t('cards.cr', lang)} ${c.cr}` : '', c.xp ? `${t('cards.xp', lang)} ${c.xp}` : '']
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
        english([c.hp.hp, c.hp.dice ? `(${c.hp.dice})` : '', c.hp.extra].filter(Boolean).join(' '))
      ),
      line(
        'saves',
        SAVES.map((s) => `${t('cards.' + s, lang)} ${signed(c.saves[s].value ?? 0)}`).join(', ')
      ),
      buildSectionLabel(t('cards.offense', lang)),
      line('speed', english(listText(c.speed))),
      line('melee', c.melee.map((o) => english(optionLabel(o))).join(` ${t('cards.or', lang)} `)),
      line('ranged', c.ranged.map((o) => english(optionLabel(o))).join(` ${t('cards.or', lang)} `)),
      line('space', english([c.space, c.reach].filter(Boolean).join('; '))),
      buildSectionLabel(t('cards.statistics', lang)),
      line(
        'abilities',
        ABILITIES.map((a) => `${t('cards.' + a, lang)} ${c.abilities[a] ?? '—'}`).join(', ')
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
export async function runAction(msg, words) {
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
