// ————— SAVES & INLINE ROLLS —————

/** The named saves of --saveFormula. type marks the saves that Evasion can count for (evasion.js). */
export const saveList = {
  '5estr': {
    name: 'STR Save',
    formula: '[[d20 + ([[d0 + @{strength_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_str_save}*@{npc}) [NPC]]]',
  },
  '5edex': {
    name: 'DEX Save',
    type: 'dex',
    formula: '[[d20 + ([[d0 + @{dexterity_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_dex_save}*@{npc}) [NPC]]]',
  },
  '5econ': {
    name: 'CON Save',
    formula:
      '[[d20 + ([[d0 + @{constitution_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_con_save}*@{npc}) [NPC]]]',
  },
  '5eint': {
    name: 'INT Save',
    formula:
      '[[d20 + ([[d0 + @{intelligence_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_int_save}*@{npc}) [NPC]]]',
  },
  '5ewis': {
    name: 'WIS Save',
    formula: '[[d20 + ([[d0 + @{wisdom_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_wis_save}*@{npc}) [NPC]]]',
  },
  '5echa': {
    name: 'CHA Save',
    formula: '[[d20 + ([[d0 + @{charisma_save_bonus}@{pbd_safe}]]*(1-@{npc})) [PC] + (@{npc_cha_save}*@{npc}) [NPC]]]',
  },
  pf1fort: {
    name: 'FORT Save',
    formula: '[[1d20+@{fortitude}[MOD]+(@{saves_condition})[CONDITION]+@{rollmod_save}[QUERY]]]',
  },
  pf1ref: {
    name: 'REF Save',
    type: 'ref',
    formula: '[[1d20+@{reflex}[MOD]+(@{saves_condition})[CONDITION]+@{rollmod_save}[QUERY]]]',
  },
  pf1will: {
    name: 'WILL Save',
    formula: '[[1d20+@{will}[MOD]+(@{saves_condition})[CONDITION]+@{rollmod_save}[QUERY]]]',
  },
  pf2fort: {
    name: 'FORT Save',
    formula:
      '[[1d20cs20cf1 + [@{saving_throws_fortitude_proficiency_display}] (@{saving_throws_fortitude})[@{text_modifier}] + (@{query_roll_bonus})[@{text_bonus}]]]',
  },
  pf2ref: {
    name: 'REF Save',
    formula:
      '[[1d20cs20cf1 + [@{saving_throws_reflex_proficiency_display}] (@{saving_throws_reflex})[@{text_modifier}] + (@{query_roll_bonus})[@{text_bonus}]]]',
  },
  pf2will: {
    name: 'WILL Save',
    formula:
      '[[1d20cs20cf1 + [@{saving_throws_will_proficiency_display}] (@{saving_throws_will})[@{text_modifier}] + (@{query_roll_bonus})[@{text_bonus}]]]',
  },
  pfcfort: {
    name: 'FORT Save',
    formula:
      '[[1d20+@{total-Fort}[tot]+@{Fort-ability-mod}[mod]+@{Fort-trait}[trait]+@{Fort-resist}[res]+@{Fort-misc-mod}[misc]+@{saves-cond}[cond]+@{buff_Fort-total}[buff1]+@{buff_saves-total}[buff2]]]',
  },
  pfcref: {
    name: 'REF Save',
    type: 'ref',
    formula:
      '[[1d20+@{total-Ref}[tot]+@{Ref-ability-mod}[mod]+@{Ref-trait}[trait]+@{Ref-resist}[res]+@{Ref-misc-mod}[misc]+@{saves-cond}[cond]+@{buff_Ref-total}[buff1]+@{buff_saves-total}[buff2]]]',
  },
  pfcwill: {
    name: 'WILL Save',
    formula:
      '[[1d20+@{total-Will}[tot]+@{Will-ability-mod}[mod]+@{Will-trait}[trait]+@{Will-resist}[res]+@{Will-misc-mod}[misc]+@{saves-cond}[cond]+@{buff_Will-total}[buff1]+@{buff_saves-total}[buff2]]]',
  },
  custom: {
    name: '',
    formula: '',
  },
};
/**
 * Escapes characters that Roll20 chat would otherwise read as HTML, roll or macro syntax, replacing them with HTML
 * entities.
 *
 * @param {string} str - Text to escape.
 * @param {boolean} [weak] - If true, leave '<' and '>' unescaped.
 * @returns {string} The escaped text.
 */
export const htmlReplace = (str, weak) => {
  const entities = {
    '<': 'lt',
    '>': 'gt',
    "'": '#39',
    '@': '#64',
    '{': '#123',
    '|': '#124',
    '}': '#125',
    '[': '#91',
    '"': 'quot',
    ']': '#93',
    '*': '#42',
    '&': 'amp',
  };
  const regExp = weak ? /['"@{|}[*&\]]/g : /[<>'"@{|}[*&\]]/g;
  return str.replace(regExp, (c) => '&' + entities[c] + ';');
};

/**
 * Renders a rolled expression as a Roll20-style inline-roll span showing the total, with a hover tooltip of the
 * formula and dice. The border colour marks a crit (green), fumble (red) or both (blue).
 *
 * @param {object} roll - Inline roll from msg.inlinerolls (needs expression and results).
 * @param {boolean} hideformula - If true, omit the tooltip so the formula is hidden.
 * @returns {string} HTML <span> for the inline roll.
 */
export const makeInlineroll = (roll, hideformula) => {
  const boundary = (results) => {
    switch (detectCritical(results)) {
      case 'crit':
        return ';border:2px solid #3FB315';
      case 'mixed':
        return ';border:2px solid #4A57ED';
      case 'fumble':
        return ';border:2px solid #B31515';
      default:
        return '';
    }
  };
  const background = 'background-color: #FEF68E';
  return (
    '<span ' +
    (hideformula
      ? ''
      : `class="showtip tipsy" title="Rolling ${htmlReplace(roll.expression)} = ${rollToText(roll.results)}" `) +
    `style="display:inline-block;min-width:1em;color:#000000;font-size:1.2em;font-weight:bold;padding:0 3px;vertical-align:middle;${background}; ` +
    `cursor:${hideformula ? 'default' : 'help'}${boundary(roll.results)}">${roll.results.total || '0'}</span>`
  );
};
/**
 * Recursively converts a Roll20 roll result tree into tooltip text, wrapping individual dice in crit/fumble styled
 * spans.
 *
 * @param {object} roll - Roll20 roll result node (type 'R' dice, 'M' math, 'V' roll set, 'G' group).
 * @returns {string} Text/HTML describing the roll; '' for unknown node types.
 */
export const rollToText = (roll) => {
  switch (roll.type) {
    case 'R': {
      const c = roll.mods?.customCrit || [
          {
            comp: '==',
            point: roll.sides,
          },
        ],
        f = roll.mods?.customFumble || [
          {
            comp: '==',
            point: 1,
          },
        ],
        styledRolls = roll.results.map((r) => {
          let style = '';
          if (rollIsCrit(r.v, c[0].comp, c[0].point)) {
            style = ' critsuccess';
          } else if (rollIsCrit(r.v, f[0].comp, f[0].point)) {
            style = ' critfail';
          }
          return `<span class='basicdiceroll${style}'>${r.v}</span>`;
        });
      return `(${styledRolls.join('+')})`;
    }
    case 'M':
      return roll.expr
        .toString()
        .replaceAll(/([+-])/g, '$1 ')
        .replaceAll('*', '&' + 'ast' + ';');
    case 'V':
      return roll.rolls.map(rollToText).join(' ');
    case 'G':
      return `'(${roll.rolls.map((a) => a.map(rollToText).join(' ')).join(' ')})`;
    default:
      return '';
  }
};
/**
 * Recursively checks a Roll20 roll result tree for critical successes and fumbles, honouring custom crit/fumble
 * ranges (cs/cf).
 *
 * @param {object} roll - Roll20 roll result node.
 * @returns {('crit'|'fumble'|'mixed'|false)} 'mixed' if both occur, 'crit' or 'fumble' if only one does, otherwise
 *   false.
 */
export const detectCritical = (roll) => {
  let s = [];
  if (roll.type === 'V') s = (roll.rolls || []).map(detectCritical);
  if (roll.type === 'G') s = (roll.rolls || []).flat(Infinity).map(detectCritical);
  if (roll.type === 'R') {
    const crit = roll.mods?.customCrit || [
      {
        comp: '==',
        point: roll.sides || 0,
      },
    ];
    const fumble = roll.mods?.customFumble || [
      {
        comp: '==',
        point: 1,
      },
    ];
    if (roll.results.some((r) => rollIsCrit(r.v, crit[0].comp, crit[0].point))) s.push('crit');
    if (roll.results.some((r) => rollIsCrit(r.v, fumble[0].comp, fumble[0].point))) s.push('fumble');
  }
  const c = s.includes('crit'),
    f = s.includes('fumble'),
    m = s.includes('mixed') || (c && f);
  if (m) return 'mixed';
  if (c) return 'crit';
  return f ? 'fumble' : false;
};
/**
 * Compares one die value against a crit/fumble threshold.
 *
 * @param {number} value - Die result.
 * @param {string} comp - Comparison operator: '==', '<=' or '>='.
 * @param {number} point - Threshold value.
 * @returns {boolean|undefined} Result of the comparison; undefined for an unknown operator.
 */
export const rollIsCrit = (value, comp, point) => {
  switch (comp) {
    case '==':
      return value == point;
    case '<=':
      return value <= point;
    case '>=':
      return value >= point;
  }
};
