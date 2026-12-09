// Core Kit installer — D&D 5e (2024 rules) library macros for Roll20
// Paste into any game's Mod Scripts, then type in chat (GM):  !corekit install
// Creates/updates a character "Core Kit" (all players can use it) holding every macro as an ability,
// plus a campaign macro "Core-Kit" that opens the main menu. Running install again updates in place.
// Needs TokenMod for the HP buttons and action dots (both are optional — the cards work without it).
// Rules text is short summaries in plain words, based on the free 2024 rules (SRD 5.2).
// Players: select a token, click Attacks — ⚙️ Setup picks weapons, magic bonus, attacks per action,
// Fighting Style and class extras (Rage, Sneak Attack, Martial Arts, Smite, Hunter's Mark), stored per character.
// Version 1.0.0
//
// This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of
// the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the
// Creative Commons Attribution 4.0 International License, available at
// https://creativecommons.org/licenses/by/4.0/legalcode.

var KitHooks = KitHooks || {}; // shared by the Core, Class and Spell Kits (each adds its own functions)
on('ready', function () {
  'use strict';
  var KIT = 'Core-Kit'; // no spaces: chat buttons (~Name|Ability) break on spaces
  var P = '!token-mod --ignore-selected --ids @{selected|token_id} --set statusmarkers|';
  var ROLL = '?{Roll Type|Normal,1d20|Advantage,2d20kh1|Disadvantage,2d20kl1}';
  var STR = '@{selected|strength_mod|0}', DEX = '@{selected|dexterity_mod|0}', PB = '@{selected|pb|0}';
  var FIN = '?{Ability for this attack|DEX,' + DEX + '|STR,' + STR + '}';
  var DEDUCT = '[💥 Deduct HP](!token-mod --ignore-selected --ids @{target|token_id} --set bar1_value|-&#91;&#91;floor&#40;&#63;{Damage Dealt&#124;0&#125;*&#63;{Modifier&#124;Normal,1&#124;Resistance,0.5&#124;Vulnerability,2&#124;Immunity,0&#125;&#41;&#93;&#93;)';
  var HEAL = '[💚 Heal HP](!token-mod --ignore-selected --ids @{target|token_id} --set bar1_value|+&#91;&#91;&#63;{Healing&#124;0&#125;&#93;&#93;!) <i>(a sheet-linked HP bar won’t change: add it on the sheet)</i>';
  var DOT = { blue: '🔵 Action', brown: '🟤 Bonus Action', purple: '🟣 Reaction' };

  function card(title, fields) {
    return '/w gm &{template:default} {{name=' + title + '}} ' +
      fields.map(function (f) { return '{{' + f[0] + '=' + f[1] + '}}'; }).join(' ');
  }
  function used(color, extra) {
    if (!color) return ['⏱️ Used', extra || 'Free'];
    return ['⏱️ Used', DOT[color] + ' [↩️ Undo](' + P + '-' + color + ')' + (extra || '')];
  }
  function auto(color) { return color ? '\n!token-mod --set statusmarkers|' + color : ''; }
  // Effects Kit: one extra line on each attack card (does nothing without the Effects Kit). The attacker is the selected token.
  function fxw(w) {
    if (!w) return '\n!fx card melee bludgeoning 0 - sel @{target|token_id}';
    var r = /(\d+)\/(\d+) ft/.exec(w[6]);
    return '\n!fx card ' + (w[10] ? 'melee' : 'missile') + ' ' + w[5].toLowerCase() + ' ' + (r ? r[2] : 0) + ' - sel @{target|token_id}';
  }
  function dc(mod) { return '[[8 + ' + mod + ' + ' + PB + ']]'; }
  function btn(label, ability) { return '[' + label + '](~' + KIT + '|' + ability + ')'; }

  var list = [];
  function add(name, action) { list.push({ name: name, action: action }); }

  // ---------------- Weapons ----------------
  var MASTERY = {
    Cleave: function () { return 'On a hit, make one more attack roll with it against a second creature within 5 ft of the first and within your reach. No ability modifier on that damage unless negative. Once per turn.'; },
    Graze: function (m, t) { return 'If you miss, the target still takes [[' + m + ']] ' + t + ' damage (if the modifier is positive).'; },
    Nick: function () { return 'The Light extra attack can be part of the Attack action instead of a Bonus Action. Once per turn.'; },
    Push: function () { return 'On a hit, push the target (Large or smaller) up to 10 ft straight away from you.'; },
    Sap: function () { return 'On a hit, the target has Disadvantage on its next attack roll before the start of your next turn.'; },
    Slow: function () { return 'On a hit that deals damage, the target’s Speed drops by 10 ft until the start of your next turn (doesn’t stack).'; },
    Topple: function (m) { return 'On a hit, the target makes a CON save DC [[8 + ' + m + ' + ' + PB + ']] or falls Prone.'; },
    Vex: function () { return 'On a hit that deals damage, you have Advantage on your next attack roll against that creature before the end of your next turn.'; }
  };
  // [ability name, label, emoji, category, damage, type, properties, STR|DEX|FIN, mastery, versatile, melee?, light?]
  var W = [
    ['Club', 'Club', '🏏', 'Simple melee', '1d4', 'Bludgeoning', 'Light', 'STR', 'Slow', '', 1, 1],
    ['Dagger', 'Dagger', '🗡️', 'Simple melee', '1d4', 'Piercing', 'Finesse, Light, Thrown (20/60 ft)', 'FIN', 'Nick', '', 1, 1],
    ['Greatclub', 'Greatclub', '🏏', 'Simple melee', '1d8', 'Bludgeoning', 'Two-Handed', 'STR', 'Push', '', 1, 0],
    ['Handaxe', 'Handaxe', '🪓', 'Simple melee', '1d6', 'Slashing', 'Light, Thrown (20/60 ft)', 'STR', 'Vex', '', 1, 1],
    ['Javelin', 'Javelin', '🔱', 'Simple melee', '1d6', 'Piercing', 'Thrown (30/120 ft)', 'STR', 'Slow', '', 1, 0],
    ['Light-Hammer', 'Light Hammer', '🔨', 'Simple melee', '1d4', 'Bludgeoning', 'Light, Thrown (20/60 ft)', 'STR', 'Nick', '', 1, 1],
    ['Mace', 'Mace', '🔨', 'Simple melee', '1d6', 'Bludgeoning', '—', 'STR', 'Sap', '', 1, 0],
    ['Quarterstaff', 'Quarterstaff', '🦯', 'Simple melee', '1d6', 'Bludgeoning', 'Versatile (1d8)', 'STR', 'Topple', '1d8', 1, 0],
    ['Sickle', 'Sickle', '🌙', 'Simple melee', '1d4', 'Slashing', 'Light', 'STR', 'Nick', '', 1, 1],
    ['Spear', 'Spear', '🔱', 'Simple melee', '1d6', 'Piercing', 'Thrown (20/60 ft), Versatile (1d8)', 'STR', 'Sap', '1d8', 1, 0],
    ['Dart', 'Dart', '🎯', 'Simple ranged', '1d4', 'Piercing', 'Finesse, Thrown (20/60 ft)', 'FIN', 'Vex', '', 0, 0],
    ['Light-Crossbow', 'Light Crossbow', '🏹', 'Simple ranged', '1d8', 'Piercing', 'Ammunition (80/320 ft), Loading, Two-Handed', 'DEX', 'Slow', '', 0, 0],
    ['Shortbow', 'Shortbow', '🏹', 'Simple ranged', '1d6', 'Piercing', 'Ammunition (80/320 ft), Two-Handed', 'DEX', 'Vex', '', 0, 0],
    ['Sling', 'Sling', '🪨', 'Simple ranged', '1d4', 'Bludgeoning', 'Ammunition (30/120 ft)', 'DEX', 'Slow', '', 0, 0],
    ['Battleaxe', 'Battleaxe', '🪓', 'Martial melee', '1d8', 'Slashing', 'Versatile (1d10)', 'STR', 'Topple', '1d10', 1, 0],
    ['Flail', 'Flail', '⛓️', 'Martial melee', '1d8', 'Bludgeoning', '—', 'STR', 'Sap', '', 1, 0],
    ['Glaive', 'Glaive', '⚔️', 'Martial melee', '1d10', 'Slashing', 'Heavy, Reach, Two-Handed', 'STR', 'Graze', '', 1, 0],
    ['Greataxe', 'Greataxe', '🪓', 'Martial melee', '1d12', 'Slashing', 'Heavy, Two-Handed', 'STR', 'Cleave', '', 1, 0],
    ['Greatsword', 'Greatsword', '⚔️', 'Martial melee', '2d6', 'Slashing', 'Heavy, Two-Handed', 'STR', 'Graze', '', 1, 0],
    ['Halberd', 'Halberd', '⚔️', 'Martial melee', '1d10', 'Slashing', 'Heavy, Reach, Two-Handed', 'STR', 'Cleave', '', 1, 0],
    ['Lance', 'Lance', '🏇', 'Martial melee', '1d10', 'Piercing', 'Heavy, Reach, Two-Handed (unless mounted)', 'STR', 'Topple', '', 1, 0],
    ['Longsword', 'Longsword', '⚔️', 'Martial melee', '1d8', 'Slashing', 'Versatile (1d10)', 'STR', 'Sap', '1d10', 1, 0],
    ['Maul', 'Maul', '🔨', 'Martial melee', '2d6', 'Bludgeoning', 'Heavy, Two-Handed', 'STR', 'Topple', '', 1, 0],
    ['Morningstar', 'Morningstar', '⭐', 'Martial melee', '1d8', 'Piercing', '—', 'STR', 'Sap', '', 1, 0],
    ['Pike', 'Pike', '🔱', 'Martial melee', '1d10', 'Piercing', 'Heavy, Reach, Two-Handed', 'STR', 'Push', '', 1, 0],
    ['Rapier', 'Rapier', '🤺', 'Martial melee', '1d8', 'Piercing', 'Finesse', 'FIN', 'Vex', '', 1, 0],
    ['Scimitar', 'Scimitar', '🌙', 'Martial melee', '1d6', 'Slashing', 'Finesse, Light', 'FIN', 'Nick', '', 1, 1],
    ['Shortsword', 'Shortsword', '🗡️', 'Martial melee', '1d6', 'Piercing', 'Finesse, Light', 'FIN', 'Vex', '', 1, 1],
    ['Trident', 'Trident', '🔱', 'Martial melee', '1d8', 'Piercing', 'Thrown (20/60 ft), Versatile (1d10)', 'STR', 'Topple', '1d10', 1, 0],
    ['Warhammer', 'Warhammer', '🔨', 'Martial melee', '1d8', 'Bludgeoning', 'Versatile (1d10)', 'STR', 'Push', '1d10', 1, 0],
    ['War-Pick', 'War Pick', '⛏️', 'Martial melee', '1d8', 'Piercing', 'Versatile (1d10)', 'STR', 'Sap', '1d10', 1, 0],
    ['Whip', 'Whip', '🪢', 'Martial melee', '1d4', 'Slashing', 'Finesse, Reach', 'FIN', 'Slow', '', 1, 0],
    ['Blowgun', 'Blowgun', '🎐', 'Martial ranged', '1', 'Piercing', 'Ammunition (25/100 ft), Loading', 'DEX', 'Vex', '', 0, 0],
    ['Hand-Crossbow', 'Hand Crossbow', '🏹', 'Martial ranged', '1d6', 'Piercing', 'Ammunition (30/120 ft), Light, Loading', 'DEX', 'Vex', '', 0, 1],
    ['Heavy-Crossbow', 'Heavy Crossbow', '🏹', 'Martial ranged', '1d10', 'Piercing', 'Ammunition (100/400 ft), Heavy, Loading, Two-Handed', 'DEX', 'Push', '', 0, 0],
    ['Longbow', 'Longbow', '🏹', 'Martial ranged', '1d8', 'Piercing', 'Ammunition (150/600 ft), Heavy, Two-Handed', 'DEX', 'Slow', '', 0, 0],
    ['Musket', 'Musket', '🔫', 'Martial ranged', '1d12', 'Piercing', 'Ammunition (40/120 ft), Loading, Two-Handed', 'DEX', 'Slow', '', 0, 0],
    ['Pistol', 'Pistol', '🔫', 'Martial ranged', '1d10', 'Piercing', 'Ammunition (30/90 ft), Loading', 'DEX', 'Vex', '', 0, 0]
  ];
  // ---------------- Content packs ----------------
  // A pack is a separate mod script adding a game's own weapons and gear (for example from books the GM owns):
  //   var CoreKitPacks = CoreKitPacks || [];
  //   CoreKitPacks.push({ name: 'House Arms', weapons: [ rows like W, plus optional 13th item { src, fields: [[label, text]] } ],
  //                       gear: [ [ability name, title, dot colour or '', [[label, text], ...]] ] });
  // Ability names use letters, digits and hyphens only. A built-in weapon with the same name wins.
  var PACKS = (typeof CoreKitPacks !== 'undefined' && CoreKitPacks) || [], packInfo = [], PG = [];
  (function () {
    var have = {}; W.forEach(function (w) { have[w[0]] = 1; });
    PACKS.forEach(function (p) {
      var nw = 0, ng = 0;
      (p.weapons || []).forEach(function (w) {
        if (!w || have[w[0]] || !/^[A-Za-z0-9-]+$/.test(w[0]) || !/^\d+d\d+$/.test(w[4]) || ['STR', 'DEX', 'FIN'].indexOf(w[7]) === -1) return;
        w[12] = w[12] || {}; w[12].src = w[12].src || p.name;
        W.push(w); have[w[0]] = 1; nw++;
      });
      (p.gear || []).forEach(function (g) {
        if (!g || have['g:' + g[0]] || !/^[A-Za-z0-9-]+$/.test(g[0]) || !g[3]) return;
        g[4] = g[4] || p.name; PG.push(g); have['g:' + g[0]] = 1; ng++;
      });
      packInfo.push(p.name + ' (' + nw + ' weapons, ' + ng + ' gear)');
    });
  })();
  function packFields(w) { return (w && w[12] && w[12].fields) || []; }

  // One question covers magic bonus and proficiency: value = magic (0-3) + 10 if not proficient
  var WQ = '?{Weapon bonus|Proficient,0|Proficient +1 weapon,1|Proficient +2 weapon,2|Proficient +3 weapon,3|Not proficient,10|Not proficient +1 weapon,11|Not proficient +2 weapon,12|Not proficient +3 weapon,13}';
  var WQ_ATK = ' + (' + WQ + ' % 10) + ' + PB + ' * (1 - floor(' + WQ + ' / 10))', WQ_DMG = ' + (' + WQ + ' % 10)';
  var CRIT = ['Critical Hit', 'On a 20, roll all the damage dice twice (Sneak Attack, Smite and similar dice too).'];
  var byCat = {};
  W.forEach(function (w) {
    var m = w[7] === 'STR' ? STR : (w[7] === 'DEX' ? DEX : FIN);
    var f = [
      ['Weapon', w[3] + ' · ' + w[6]],
      ['1. Target', '@{target|token_name}'],
      ['2. Target AC', '@{target|bar2}'],
      ['3. Attack', '[[' + ROLL + ' + ' + m + WQ_ATK + ']]'],
      ['4. Damage', '[[' + w[4] + ' + ' + m + WQ_DMG + ']] ' + w[5]]
    ];
    if (w[9]) f.push(['Two-handed', '[[' + w[9] + ' + ' + m + WQ_DMG + ']] ' + w[5]]);
    if (w[12] && w[12].src) f.splice(1, 0, ['Source', w[12].src]);
    f = f.concat(packFields(w));
    f.push(CRIT);
    if (MASTERY[w[8]]) f.push(['Mastery: ' + w[8], MASTERY[w[8]](m, w[5]) + ' <i>(only with the Weapon Mastery feature)</i>']);
    f.push(['Note', 'One attack. With Extra Attack, click again or use ⚔️ Attacks (your own weapons, all attacks at once).' + (w[11] ? ' Light: after attacking with a Light weapon, you can attack with a different Light weapon as a Bonus Action — no ability modifier on its damage unless negative.' : '')]);
    f.push(['5. Apply Damage', DEDUCT]);
    f.push(used('blue', (w[10] ? ' [🟣 Was a reaction](' + P + '-blue|purple)' : '') + (w[11] ? ' [🟤 Was the Light bonus attack](' + P + 'brown)' : '')));
    add(w[0], card(w[2] + ' ' + w[1], f) + auto('blue') + fxw(w));
    (byCat[w[3]] = byCat[w[3]] || []).push(btn(w[1], w[0]));
  });
  add('Menu-Weapons', card('🗡️ Weapons', Object.keys(byCat).map(function (c) { return [c, byCat[c].join(' ')]; })));

  // ---------------- Ability checks and skills ----------------
  // One ability per check (Check-<Skill>), grouped by ability in Menu-Checks. Action cards link the checks they use.
  var ABIL = [['Strength', 'STR', ['Athletics']], ['Dexterity', 'DEX', ['Acrobatics', 'Sleight of Hand', 'Stealth']], ['Constitution', 'CON', []],
    ['Intelligence', 'INT', ['Arcana', 'History', 'Investigation', 'Nature', 'Religion']], ['Wisdom', 'WIS', ['Animal Handling', 'Insight', 'Medicine', 'Perception', 'Survival']],
    ['Charisma', 'CHA', ['Deception', 'Intimidation', 'Performance', 'Persuasion']]];
  function cid(s) { return 'Check-' + s.replace(/ /g, '-'); }
  function chk(s) { return btn(s, cid(s)); }
  function chks(arr) { return arr.map(chk).join(' '); }
  var checkRows = [];
  ABIL.forEach(function (ab) {
    add(cid(ab[0]), card('🎯 ' + ab[0] + ' check', [['Roll', '[[' + ROLL + ' + @{selected|' + ab[0].toLowerCase() + '_mod|0}]]'], ['Who', '@{selected|token_name}']]));
    ab[2].forEach(function (s) {
      add(cid(s), card('🎯 ' + s + ' (' + ab[1] + ')', [['Roll', '[[' + ROLL + ' + @{selected|' + s.toLowerCase().replace(/ /g, '_') + '_bonus|0}]]'], ['Who', '@{selected|token_name}']]));
    });
    checkRows.push([ab[1], btn(ab[0], cid(ab[0])) + (ab[2].length ? ' · ' + chks(ab[2]) : '')]);
  });
  add('Initiative', card('⏱️ Initiative', [['Roll', '[[' + ROLL + ' + @{selected|initiative_bonus|0} &{tracker}]]'], ['Who', '@{selected|token_name} <i>(added to the Turn Tracker)</i>']]));
  add('Menu-Checks', card('🎯 Checks', checkRows.concat([
    ['Other', btn('⏱️ Initiative', 'Initiative') + ' ' + btn('🎲 Saving throws', 'Menu-Saves')],
    ['Tip', 'Select your token first. Skills use the bonus from your sheet; plain ability checks use the modifier.']
  ])));

  // ---------------- Actions ----------------
  var A = [
    ['Attack', '⚔️ Attack', 'blue', [['Effect', 'Make one attack with a weapon or an Unarmed Strike (more if you have Extra Attack). You can equip or unequip one weapon as part of each attack.'], ['Tip', 'Use the weapon buttons for the actual roll.']]],
    ['Dash', '🏃 Dash', 'blue', [['Effect', 'Gain extra movement equal to your Speed for this turn.']]],
    ['Disengage', '🚪 Disengage', 'blue', [['Effect', 'Your movement doesn’t provoke Opportunity Attacks for the rest of this turn.']]],
    ['Dodge', '🛡️ Dodge', 'blue', [['Effect', 'Until the start of your next turn: attacks against you have Disadvantage if you can see the attacker, and you have Advantage on DEX saves.'], ['Ends early', 'If you are Incapacitated or your Speed is 0.']]],
    ['Help', '🤝 Help', 'blue', [['Ability check', 'An ally gets Advantage on their next check with a skill or tool you are proficient in, before your next turn.'], ['Attack', 'Or: distract an enemy within 5 ft — the next attack roll by an ally against it has Advantage, before your next turn.']]],
    ['Hide', '🥷 Hide', 'blue', [['Requirement', 'Heavily Obscured or behind Three-Quarters/Total Cover, out of any enemy’s line of sight.'], ['Roll', chk('Stealth') + ' against DC 15'], ['On success', 'You have the Invisible condition. Your total is the DC to find you. Ends if you make noise, attack, cast a spell with a Verbal component, or an enemy finds you.']]],
    ['Influence', '🗣️ Influence', 'blue', [['Effect', 'Try to change a creature’s attitude or get it to do something: CHA (Deception, Intimidation, Performance or Persuasion) or WIS (Animal Handling). The DM sets the DC.'], ['Roll', chks(['Deception', 'Intimidation', 'Performance', 'Persuasion', 'Animal Handling'])]]],
    ['Magic', '✨ Magic', 'blue', [['Effect', 'Cast a spell with a casting time of an action, use a magic item, or use a magical feature that needs the Magic action.']]],
    ['Ready', '⏳ Ready', 'blue', [['Effect', 'Pick a trigger and an action (or movement). When the trigger happens before your next turn, you can use your Reaction to do it.'], ['Spells', 'A readied spell is cast now and held with Concentration until released.']]],
    ['Search', '🔍 Search', 'blue', [['Effect', 'WIS check to notice or discern something: Insight, Medicine, Perception or Survival.'], ['Roll', chks(['Insight', 'Medicine', 'Perception', 'Survival'])]]],
    ['Study', '📚 Study', 'blue', [['Effect', 'INT check to recall or work something out: Arcana, History, Investigation, Nature or Religion.'], ['Roll', chks(['Arcana', 'History', 'Investigation', 'Nature', 'Religion'])]]],
    ['Utilize', '🔧 Utilize', 'blue', [['Effect', 'Use a nonmagical object that needs an action (pull a lever, light a lamp from a tinderbox, apply a healer’s kit…).']]],
    ['Grapple', '🤼 Grapple', 'blue', [['Use', 'Replaces one attack of the Attack action (an Unarmed Strike option). Target within reach, no more than one size larger, and you need a free hand.'], ['Save', 'Target makes a STR or DEX save (its choice) DC ' + dc(STR) + ' or has the Grappled condition.'], ['Escape', 'The target can use an action to make a STR (Athletics) or DEX (Acrobatics) check against the same DC.']]],
    ['Shove', '💨 Shove', 'blue', [['Use', 'Replaces one attack of the Attack action (an Unarmed Strike option). Target within reach, no more than one size larger.'], ['Save', 'Target makes a STR or DEX save (its choice) DC ' + dc(STR) + ' or you push it 5 ft away or knock it Prone.']]],
    ['Escape-Grapple', '🔓 Escape a Grapple', 'blue', [['Roll', chks(['Athletics', 'Acrobatics']) + ' against the grappler’s escape DC'], ['On success', 'You are no longer Grappled.']]],
    ['Opportunity-Attack', '⚡ Opportunity Attack', 'purple', [['Trigger', 'A creature you can see leaves your reach using its movement (not if it Disengaged, teleported or was moved without using its movement).'], ['Effect', 'Make one melee attack against it. Use your weapon button, then press “Was a reaction” on its card.']]],
    ['Two-Weapon-Fighting', '🗡️🗡️ Two-Weapon Fighting', 'brown', [['When', 'After you take the Attack action and attack with a Light weapon.'], ['Effect', 'Attack with a different Light weapon you are holding. No ability modifier on its damage unless negative (unless a feature says otherwise).'], ['Tip', 'Use that weapon’s button and press “Was the Light bonus attack”.']]],
    ['Improvised-Weapon', '🪑 Improvised Weapon', 'blue', [['1. Target', '@{target|token_name}'], ['2. Target AC', '@{target|bar2}'], ['3. Attack', '[[' + ROLL + ' + ' + STR + ']] <i>(no proficiency unless it’s like a real weapon)</i>'], ['4. Damage', '[[1d4 + ' + STR + ']] (type fits the object)'], ['Thrown', 'Range 20/60 ft.'], ['5. Apply Damage', DEDUCT]]],
    ['Stand-Up', '🧍 Stand Up', '', [['Effect', 'Leaving the Prone condition costs half your Speed. You can’t stand up if your Speed is 0.']]],
    ['Interact', '✋ Interact with an Object', '', [['Effect', 'Once per turn, for free during your move or action: draw or sheathe a weapon, open a door, pick up an item… A second interaction needs the Utilize action.']]]
  ];
  add('Unarmed-Strike', card('👊 Unarmed Strike', [
    ['1. Target', '@{target|token_name}'], ['2. Target AC', '@{target|bar2}'],
    ['3. Attack', '[[' + ROLL + ' + ' + STR + ' + ' + PB + ']]'],
    ['4. Damage', '[[1 + ' + STR + ']] Bludgeoning'],
    ['Or instead', btn('🤼 Grapple', 'Grapple') + ' ' + btn('💨 Shove', 'Shove') + ' (DC ' + dc(STR) + ')'],
    ['5. Apply Damage', DEDUCT],
    used('blue', ' [🟣 Was a reaction](' + P + '-blue|purple)')
  ]) + auto('blue') + fxw(null));
  var actLabel = {};
  A.forEach(function (a) {
    var f = a[3].slice();
    f.push(used(a[2], a[2] ? '' : 'Free'));
    if (!a[2]) f[f.length - 1] = ['⏱️ Used', 'Free'];
    add(a[0], card(a[1], f) + auto(a[2]) + (a[0] === 'Improvised-Weapon' ? fxw(['', '', '', '', '', 'Bludgeoning', '(20/60 ft)', '', '', '', 1]) : ''));
    actLabel[a[0]] = a[1];
  });
  actLabel['Unarmed-Strike'] = '👊 Unarmed Strike';
  function abtns(ids) { return ids.map(function (id) { return btn(actLabel[id], id); }).join(' '); }
  add('Menu-Actions', card('⚔️ Actions', [
    ['🔵 Actions', abtns(['Attack', 'Dash', 'Disengage', 'Dodge', 'Help', 'Hide', 'Influence', 'Magic', 'Ready', 'Search', 'Study', 'Utilize'])],
    ['👊 Instead of an attack', abtns(['Unarmed-Strike', 'Grapple', 'Shove', 'Improvised-Weapon']) + ' · ' + abtns(['Escape-Grapple'])],
    ['🟤🟣 Bonus & Reactions', abtns(['Two-Weapon-Fighting', 'Opportunity-Attack']) + ' [🟤 My bonus actions](!corekit bonus)'],
    ['✋ Free', abtns(['Interact', 'Stand-Up'])],
    ['🎯 Rolls', btn('🎯 Checks & skills', 'Menu-Checks') + ' ' + btn('🎲 Saves', 'Menu-Saves') + ' ' + btn('⏱️ Initiative', 'Initiative')],
    ['Attacks', '[⚔️ My attacks](!corekit attacks) ' + btn('🗡️ All weapons', 'Menu-Weapons')],
    ['Tip', 'Select your token first. Each action marks 🔵 on your token; ↩️ Undo removes it.']
  ]));

  // ---------------- Gear ----------------
  var DCDEX = 'DEX save DC ' + dc(DEX);
  var G = [
    ['Acid', '🧪 Acid (vial)', 'blue', [['Use', 'Replace one attack of the Attack action: throw it at a creature or object you can see within 20 ft.'], ['1. Target', '@{target|token_name}'], ['2. Save', DCDEX], ['3. On a fail', '[[2d6]] Acid'], ['4. Apply Damage', DEDUCT]]],
    ['Alchemists-Fire', '🔥 Alchemist’s Fire', 'blue', [['Use', 'Replace one attack of the Attack action: throw it at a creature or object you can see within 20 ft.'], ['1. Target', '@{target|token_name}'], ['2. Save', DCDEX], ['3. On a fail', '[[1d4]] Fire and the target is Burning: [[1d4]] Fire at the start of each of its turns until someone uses an action to put it out.'], ['4. Apply Damage', DEDUCT]]],
    ['Holy-Water', '💧 Holy Water', 'blue', [['Use', 'Replace one attack of the Attack action: throw it at a creature you can see within 20 ft.'], ['1. Target', '@{target|token_name}'], ['2. Save', DCDEX], ['3. On a fail', '[[2d8]] Radiant — only if the target is a Fiend or Undead.'], ['4. Apply Damage', DEDUCT]]],
    ['Oil', '🛢️ Oil (flask)', 'blue', [['Throw', 'Replace one attack of the Attack action: throw it at a creature within 20 ft. ' + DCDEX + ' or it is covered in oil — if it takes Fire damage within 1 minute, it takes 5 extra Fire damage.'], ['Pour', 'Or Utilize: pour a 5-ft-square puddle. If lit, it burns for 2 rounds: 5 Fire to anyone entering or ending a turn there.'], ['1. Target', '@{target|token_name}'], ['2. Apply Damage', DEDUCT]]],
    ['Net', '🕸️ Net', 'blue', [['Use', 'Replace one attack of the Attack action: target a Large or smaller creature within 15 ft.'], ['1. Target', '@{target|token_name}'], ['2. Save', DCDEX + ' or Restrained.'], ['Escape', 'The target (or someone next to it) uses an action: DC 10 STR (Athletics) check. Dealing 5 Slashing damage to the net (AC 10) also frees it.']]],
    ['Ball-Bearings', '⚪ Ball Bearings', 'blue', [['Use', 'Utilize: spill them over a 10-ft square within 10 ft.'], ['Effect', 'A creature entering the area makes a DC 10 DEX save or falls Prone.']]],
    ['Caltrops', '📌 Caltrops', 'blue', [['Use', 'Utilize: spread them over a 5-ft square within 5 ft.'], ['Effect', 'A creature entering the area makes a DC 15 DEX save or takes 1 Piercing damage and its Speed drops to 0 until the start of its next turn.']]],
    ['Hunting-Trap', '🪤 Hunting Trap', 'blue', [['Use', 'Utilize: set it.'], ['Effect', 'A creature stepping on it makes a DC 13 DEX save or takes [[1d4]] Piercing and its Speed is 0 until it escapes.'], ['Escape', 'Action: DC 13 STR (Athletics) check. Each failed try deals 1 Piercing.']]],
    ['Healers-Kit', '🩹 Healer’s Kit', 'blue', [['Use', 'Utilize: stabilize a creature at 0 HP without a Medicine check. 10 uses.']]],
    ['Antitoxin', '🧴 Antitoxin', 'brown', [['Use', 'Bonus Action: drink it.'], ['Effect', 'Advantage on saves to avoid or end the Poisoned condition for 1 hour.']]],
    ['Basic-Poison', '☠️ Poison (vial)', 'brown', [['Use', 'Bonus Action: coat one weapon or up to 3 pieces of ammunition.'], ['Effect', 'A creature taking Piercing or Slashing damage from it takes [[1d4]] extra Poison damage. Lasts 1 minute or until it deals its damage.']]],
    ['Crowbar', '🔩 Crowbar', '', [['Effect', 'Advantage on STR checks where leverage helps (forcing doors, lifting lids).']]],
    ['Light-Sources', '💡 Light Sources', '', [['Candle', 'Bright 5 ft + dim 5 ft, 1 hour'], ['Torch', 'Bright 20 ft + dim 20 ft, 1 hour'], ['Lamp', 'Bright 15 ft + dim 30 ft, 6 hours per flask of oil'], ['Bullseye Lantern', 'Bright 60-ft cone + dim 60 ft, 6 hours per flask'], ['Hooded Lantern', 'Bright 30 ft + dim 30 ft (hooded: dim 5 ft), 6 hours per flask']]],
    ['Spell-Scroll', '📜 Spell Scroll', 'blue', [['Use', 'Read it to cast the spell it holds, using the spell’s casting time (usually the Magic action). It must be on your class’s spell list.'], ['After', 'The scroll crumbles to dust.']]]
  ];
  var gearBtns = [];
  G.forEach(function (g) {
    var f = g[3].slice();
    f.push(g[2] ? used(g[2]) : ['⏱️ Used', 'Free / varies']);
    add(g[0], card(g[1], f) + auto(g[2]));
    gearBtns.push(btn(g[1], g[0]));
  });
  var packGearBtns = [];
  PG.forEach(function (g) {
    var f = g[3].slice();
    if (g[4]) f.unshift(['Source', g[4]]);
    f.push(g[2] ? used(g[2]) : ['⏱️ Used', 'Free / varies']);
    add(g[0], card(g[1], f) + auto(g[2]));
    packGearBtns.push(btn(g[1], g[0]));
  });
  add('Menu-Gear', card('🎒 Gear', [['Combat', gearBtns.slice(0, 5).join(' ')], ['Traps & tools', gearBtns.slice(5, 9).join(' ')], ['Other', gearBtns.slice(9).join(' ')]]
    .concat(packGearBtns.length ? [['From packs', packGearBtns.join(' ')]] : [])));

  // ---------------- Potions (2024: drinking or giving a potion is a Bonus Action) ----------------
  var PO = [
    ['Potion-Healing', '❤️ Potion of Healing', [['Heals', '[[2d4 + 2]] HP']], 1],
    ['Potion-Greater-Healing', '❤️ Greater Healing', [['Heals', '[[4d4 + 4]] HP']], 1],
    ['Potion-Superior-Healing', '❤️ Superior Healing', [['Heals', '[[8d4 + 8]] HP']], 1],
    ['Potion-Supreme-Healing', '❤️ Supreme Healing', [['Heals', '[[10d4 + 20]] HP']], 1],
    ['Potion-Climbing', '🧗 Potion of Climbing', [['Effect', 'For 1 hour: Climb Speed equal to your Speed, and Advantage on STR (Athletics) checks to climb.']], 0],
    ['Potion-Fire-Breath', '🐉 Potion of Fire Breath', [['Effect', 'For 1 hour, up to 3 times: as a Bonus Action, breathe fire at a target within 30 ft — DC 13 DEX save, [[4d6]] Fire on a fail, half on a success.'], ['Apply Damage', DEDUCT]], 0],
    ['Potion-Heroism', '🦸 Potion of Heroism', [['Effect', 'For 1 hour: 10 temporary HP, and you are under the effect of Bless (add 1d4 to attack rolls and saves) without needing Concentration.']], 0],
    ['Potion-Invisibility', '👻 Potion of Invisibility', [['Effect', 'For 1 hour you have the Invisible condition. It ends early if you make an attack roll, deal damage or cast a spell.']], 0],
    ['Potion-Resistance', '🛡️ Potion of Resistance', [['Effect', 'For 1 hour you have Resistance to one damage type (set by the potion).']], 0],
    ['Potion-Speed', '⚡ Potion of Speed', [['Effect', 'For 1 minute you get the effects of Haste, without needing Concentration.']], 0],
    ['Potion-Water-Breathing', '🫧 Potion of Water Breathing', [['Effect', 'You can breathe underwater for 24 hours.']], 0]
  ];
  var potBtns = [];
  PO.forEach(function (p) {
    var f = [['Use', 'Bonus Action: drink it, or give it to a creature within 5 ft.']];
    if (p[3]) { f.push(['1. Drinker', '@{target|token_name}']); }
    f = f.concat(p[2]);
    if (p[3]) f.push(['2. Apply Healing', HEAL]);
    f.push(used('brown'));
    add(p[0], card(p[1], f) + auto('brown'));
    potBtns.push(btn(p[1].replace('Potion of ', ''), p[0]));
  });
  add('Menu-Potions', card('🧪 Potions', [['Healing', potBtns.slice(0, 4).join(' ')], ['Other', potBtns.slice(4).join(' ')]]));

  // ---------------- Conditions (with marker buttons) ----------------
  var C = [
    ['Blinded', '🙈', 'bleeding-eye', 'You can’t see and automatically fail checks that need sight. Attacks against you have Advantage; your attacks have Disadvantage.'],
    ['Charmed', '💕', 'chained-heart', 'You can’t attack the charmer or target it with harmful abilities or magic. The charmer has Advantage on checks to interact with you socially.'],
    ['Deafened', '🙉', 'edge-crack', 'You can’t hear and automatically fail checks that need hearing.'],
    ['Exhaustion', '😩', 'half-haze', 'Cumulative levels 1–6. Each level: −2 to every D20 Test and −5 ft Speed. Level 6 = death. A Long Rest removes 1 level. (Put the level number on the marker.)'],
    ['Frightened', '😱', 'screaming', 'Disadvantage on ability checks and attack rolls while the source of fear is in sight. You can’t willingly move closer to it.'],
    ['Grappled', '🤼', 'grab', 'Speed 0. Disadvantage on attacks against anyone other than the grappler. The grappler can move you with it (costs it extra movement unless you are much smaller).'],
    ['Incapacitated', '🚫', 'interdiction', 'No actions, Bonus Actions or Reactions. Concentration ends. You can’t speak. Disadvantage on Initiative if Incapacitated when it’s rolled.'],
    ['Invisible', '👻', 'ninja-mask', 'Advantage on Initiative. Effects that need to see you don’t affect you unless the source can see you. Attacks against you have Disadvantage; your attacks have Advantage (unless the other side can see you).'],
    ['Paralyzed', '🧊', 'padlock', 'Incapacitated, Speed 0. Automatically fail STR and DEX saves. Attacks against you have Advantage; hits from within 5 ft are Critical Hits.'],
    ['Petrified', '🗿', 'white-tower', 'Turned to stone: Incapacitated, Speed 0. Attacks against you have Advantage. Automatically fail STR and DEX saves. Resistance to all damage, immune to Poisoned.'],
    ['Poisoned', '🤢', 'chemical-bolt', 'Disadvantage on attack rolls and ability checks.'],
    ['Prone', '🛌', 'arrowed', 'You can only crawl or spend half your Speed to stand up. Disadvantage on your attacks. Attacks against you have Advantage from within 5 ft, Disadvantage from farther away.'],
    ['Restrained', '🕸️', 'fishing-net', 'Speed 0. Attacks against you have Advantage; your attacks have Disadvantage. Disadvantage on DEX saves.'],
    ['Stunned', '💫', 'pummeled', 'Incapacitated. Automatically fail STR and DEX saves. Attacks against you have Advantage.'],
    ['Unconscious', '😴', 'sleepy', 'Incapacitated and Prone; you drop what you hold. Speed 0. Automatically fail STR and DEX saves. Attacks against you have Advantage; hits from within 5 ft are Critical Hits.']
  ];
  var condBtns = [];
  C.forEach(function (c) {
    var tgt = '!token-mod --ignore-selected --ids &#64;{target|token_id} --set statusmarkers|';
    add('Cond-' + c[0], card(c[1] + ' ' + c[0], [
      ['Effect', c[3]],
      ['Marker', '[🎯 Put on a token](' + tgt + c[2] + ') [❌ Take it off](' + tgt + '-' + c[2] + ')']
    ]));
    condBtns.push(btn(c[1] + ' ' + c[0], 'Cond-' + c[0]));
  });
  add('Menu-Conditions', card('😵 Conditions', [['Conditions', condBtns.join(' ')], ['Markers', 'Each card can put its marker on a token (click the token when asked).']]));

  // ---------------- Rules helpers ----------------
  add('Death-Save', card('💀 Death Saving Throw', [
    ['Roll', '[[1d20]]'],
    ['Result', '10 or higher = success · 9 or lower = failure · 1 = two failures · 20 = regain 1 HP'],
    ['Track', 'Three successes: stable. Three failures: dead. Taking damage at 0 HP = one failure (a Critical Hit = two).']
  ]));
  add('Falling', card('🪂 Falling', [
    ['Height', '?{Fall height in feet|10} ft'],
    ['Damage', '[[ [[{floor(?{Fall height in feet|10}/10),20}kl1]]d6 ]] Bludgeoning'],
    ['Then', 'You land Prone unless you avoid all the damage.'],
    ['1. Target', '@{target|token_name}'], ['2. Apply Damage', DEDUCT]
  ]));
  add('Jumping', card('🦘 Jumping', [
    ['Long jump', 'Up to your Strength score in feet with a 10-ft run-up; half that from standing.'],
    ['High jump', '[[{3 + ' + STR + ',0}kh1]] ft with a 10-ft run-up; half that from standing.'],
    ['Note', 'Each foot jumped costs a foot of movement.']
  ]));
  add('Holding-Breath', card('🫁 Holding Your Breath', [
    ['You can hold it for', '[[{1 + @{selected|constitution_mod|0},0.5}kh1]] minute(s)'],
    ['When you run out', 'You gain 1 Exhaustion level at the end of each of your turns until you can breathe again.']
  ]));

  // ---------------- Light sources (turn on the token's dynamic lighting) ----------------
  var SELS = '!token-mod --ignore-selected --ids @{selected|token_id} --set ';
  var DARK = 'emits_bright_light|no emits_low_light|no bright_light_distance|0 low_light_distance|0 light_color|transparent';
  var OUTBTN = '[🌑 Put it out](' + SELS + DARK + ')';
  function lightOn(b, d) {
    return (b ? 'emits_bright_light|yes bright_light_distance|' + b : 'emits_bright_light|no bright_light_distance|0') +
      ' emits_low_light|yes low_light_distance|' + d + ' light_color|#ffb347';
  }
  var LIGHTS = [
    ['Torch', '🔥 Torch', 20, 20, '1 hour', [['As a weapon', 'Improvised weapon; on a hit it deals 1 Fire damage.']]],
    ['Lamp', '🪔 Lamp', 15, 30, '6 hours per flask of oil', []],
    ['Hooded-Lantern', '🏮 Hooded Lantern', 30, 30, '6 hours per flask of oil', [['Hood', '[🏮 Lower the hood (dim 5 ft)](' + SELS + lightOn(0, 5) + ') [🏮 Raise it](' + SELS + lightOn(30, 30) + ')']]],
    ['Bullseye-Lantern', '🔦 Bullseye Lantern', 60, 60, '6 hours per flask of oil', [['Note', 'Really a 60-ft cone; the token lights all around it.']]],
    ['Candle', '🕯️ Candle', 5, 5, '1 hour', []]
  ];
  var lightBtns = [];
  LIGHTS.forEach(function (l) {
    add(l[0], card(l[1] + ' — lit', [
      ['Light', 'Bright light ' + l[2] + ' ft, dim light ' + l[3] + ' ft beyond that. Burns ' + l[4] + '.'],
      ['Lighting it', 'Bonus Action with a Tinderbox (an action without one, using another flame).']
    ].concat(l[5]).concat([
      ['Token', 'Your token now gives off this light (needs Dynamic Lighting on the page; it won’t show in Daylight Mode). ' + OUTBTN],
      used('brown')
    ])) + auto('brown') + '\n!token-mod --set ' + lightOn(l[2], l[3]));
    lightBtns.push(btn(l[1], l[0]));
  });
  add('Light-Out', card('🌑 Light out', [['Token', 'Your token no longer gives off light.'], ['⏱️ Used', 'Free']]) + '\n!token-mod --set ' + DARK);
  add('Menu-Light', card('🔥 Light', [['Light a…', lightBtns.join(' ')], ['Put out', btn('🌑 Put out my light', 'Light-Out')], ['Table', btn('💡 All light sources', 'Light-Sources')]]));

  // ---------------- Bonus actions ----------------
  // Everyone's rows. The personal card (!corekit bonus) puts the character's class features and spells above these.
  var BONUS_ANY = [
    ['Items', btn('🧪 Drink or give a potion', 'Menu-Potions') + ' ' + btn('🧴 Antitoxin', 'Antitoxin') + ' ' + btn('☠️ Poison a weapon', 'Basic-Poison') + ' ' + btn('🔥 Light a torch', 'Torch')],
    ['Fighting', btn('🗡️🗡️ Light weapon attack', 'Two-Weapon-Fighting') + ' <i>(after attacking with a Light weapon)</i>'],
    ['Rules', 'One Bonus Action per turn, and only when a feature, spell or item gives you one. After casting a spell as a Bonus Action, you can’t cast another spell with a spell slot that turn. Grapple and Shove are part of the Attack action (Unarmed Strike), not Bonus Actions.']
  ];
  add('Menu-Bonus', card('🟤 Bonus Actions', [
    ['Yours', '[🟤 My class and spell bonus actions](!corekit bonus)'],
    ['Spells', 'Any spell with a Bonus Action casting time.']
  ].concat(BONUS_ANY)));

  // ---------------- Saving throws ----------------
  var SAVES = ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'];
  add('Menu-Saves', card('🎲 Saving Throws', [
    ['Save', SAVES.map(function (s) { return btn(s, 'Save-' + s); }).join(' ')],
    ['At 0 HP', btn('💀 Death Save', 'Death-Save')]
  ]));
  SAVES.forEach(function (s) {
    add('Save-' + s, card('🎲 ' + s + ' save', [
      ['Who', '@{selected|token_name}'],
      ['Roll', '[[' + ROLL + ' + @{selected|' + s.toLowerCase() + '_save_bonus}]]'],
      ['Remember', 'Exhaustion: −2 per level. Bless, Resistance, Aura of Protection and similar are not included.']
    ]));
  });

  // ---------------- Camp & rests ----------------
  add('Short-Rest', card('☕ Short Rest (1 hour)', [
    ['Hit Dice left', '@{selected|hit_dice} of @{selected|hit_dice_max} <i>(from the sheet)</i>'],
    ['Spend', '?{How many Hit Dice|1} × d?{Hit Die size|d8 (Bard Cleric Druid Monk Rogue Warlock),8|d6 (Sorcerer Wizard),6|d10 (Fighter Paladin Ranger),10|d12 (Barbarian),12}'],
    ['HP regained', '[[?{How many Hit Dice|1}d?{Hit Die size|d8 (Bard Cleric Druid Monk Rogue Warlock),8|d6 (Sorcerer Wizard),6|d10 (Fighter Paladin Ranger),10|d12 (Barbarian),12} + ?{How many Hit Dice|1} * @{selected|constitution_mod|0}]]'],
    ['Then', 'Update HP and Hit Dice on your sheet. Class resources: open your class kit’s 🔧 Setup for the Short Rest button.'],
    ['Apply Healing', '[💚 Heal me](' + SELS + 'bar1_value|+&#91;&#91;&#63;{Healing&#124;0&#125;&#93;&#93;!) <i>(a sheet-linked HP bar won’t change: add it on the sheet)</i>']
  ]));
  add('Long-Rest', card('🛏️ Long Rest (8 hours)', [
    ['You regain', 'All HP, all spent Hit Dice, and spell slots and features that come back on a Long Rest. Exhaustion goes down by 1.'],
    ['Rules', 'At least 6 hours of sleep, no more than 2 hours of light activity. Interrupted by 1 hour of walking, fighting or casting: no benefit. Once per 24 hours.'],
    ['Token', 'Action dots cleared. [🔋 Refill bar 3](' + SELS + 'bar3_value|@{selected|bar3|max}) [🌑 Put out light](' + SELS + DARK + ')'],
    ['Then', 'Update HP and Hit Dice on your sheet. Spell slots tracked by the Spell Kit refill on their own.']
  ]) + '\n!token-mod --set statusmarkers|-blue|-brown|-purple|-yellow' +
    '\n!spellkit slots @{selected|character_id} rest quiet');   // ignored if the Spell Kit isn't installed
  add('Watch', card('👁️ Keep Watch', [
    ['Passive Perception', '@{selected|passive_wisdom} <i>(what you notice without trying)</i>'],
    ['Active look', '[[' + ROLL + ' + @{selected|perception_bonus}]] Perception']
  ]));
  add('Forage', card('🍄 Forage', [
    ['Survival', '[[' + ROLL + ' + @{selected|survival_bonus}]]'],
    ['Note', 'The DM sets the DC from the terrain. Travel pace may give Disadvantage (fast) or let you forage (slow).']
  ]));
  add('Camp', card('🏕️ Camp', [
    ['Rest', btn('☕ Short Rest', 'Short-Rest') + ' ' + btn('🛏️ Long Rest', 'Long-Rest')],
    ['Keep watch', 'Passive Perception @{selected|passive_wisdom} · ' + btn('👁️ Look around', 'Watch')],
    ['Supplies', btn('🍄 Forage', 'Forage') + ' ' + btn('🔥 Light', 'Menu-Light')]
  ]));

  // ---------------- End of turn ----------------
  add('End-Turn', '&{template:default} {{name=⏳ @{selected|token_name} ends their turn}} {{Dots=Action, Bonus Action, Reaction and Action Surge dots cleared.}}' +
    '\n!token-mod --set statusmarkers|-blue|-brown|-purple|-yellow\n!th endturn');

  // ---------------- Main menu ----------------
  add('Menu', card('📚 Core Kit', [
    ['Combat', '[⚔️ My attacks](!corekit attacks) ' + btn('⚔️ Actions', 'Menu-Actions') + ' ' + btn('🟤 Bonus Actions', 'Menu-Bonus') + ' ' + btn('🗡️ Weapons', 'Menu-Weapons') + ' ' + btn('⏳ End Turn', 'End-Turn')],
    ['Items', btn('🎒 Gear', 'Menu-Gear') + ' ' + btn('🧪 Potions', 'Menu-Potions') + ' ' + btn('🔥 Light', 'Menu-Light')],
    ['Rolls', btn('🎯 Checks & skills', 'Menu-Checks') + ' ' + btn('🎲 Saves', 'Menu-Saves') + ' ' + btn('🏕️ Camp & rests', 'Camp')],
    ['Rules', btn('😵 Conditions', 'Menu-Conditions') + ' ' + btn('💀 Death Save', 'Death-Save') + ' ' + btn('🪂 Falling', 'Falling') + ' ' + btn('🦘 Jumping', 'Jumping') + ' ' + btn('🫁 Breath', 'Holding-Breath')],
    ['Tip', 'Select your token first. Attack cards ask you to click a target.']
  ]));

  // ---------------- Personal attacks (per-character setup) ----------------
  // Stored in state.CoreKit.arms[characterId] — sheets can't be written to.
  // { w: [[weaponId, magicBonus, proficient]], n: attacks per Attack action, style: none|archery|gwf|twf,
  //   r: { rage, sneak, ma, smite, hm }, extra: '1d6 Necrotic' }
  var L = '@{selected|level}';
  function step(t) { return '{floor(' + L + '/' + t + '),1}kl1'; }
  function sum(base, ts, inc) { return '(' + base + ts.map(function (t) { return ' + ' + (inc || 1) + '*' + step(t); }).join('') + ')'; }
  var BEST = '{' + STR + ', ' + DEX + '}kh1';                 // better of STR / DEX
  var MADIE = sum('6', [5, 11, 17], 2);                        // Martial Arts die size
  var RAGEDMG = sum('2', [9, 16]);                             // Rage damage bonus
  var STYLES = { none: 'None', archery: 'Archery (+2 to hit with ranged weapons)', gwf: 'Great Weapon Fighting (1s and 2s on damage dice count as 3)', twf: 'Two-Weapon Fighting (add your modifier to the Light bonus attack)' };
  var RIDERS = { rage: '😤 Rage damage', sneak: '🗡️ Sneak Attack', ma: '👊 Martial Arts (Monk)', smite: '⚡ Divine Smite', hm: '🎯 Hunter’s Mark' };
  var WBY = {}; W.forEach(function (w) { WBY[w[0]] = w; });

  function arms(id) {
    state.CoreKit = state.CoreKit || {}; state.CoreKit.arms = state.CoreKit.arms || {};
    var a = state.CoreKit.arms[id] = state.CoreKit.arms[id] || {};
    a.w = a.w || []; a.n = a.n || 1; a.style = a.style || 'none'; a.r = a.r || {}; a.extra = a.extra || '';
    return a;
  }
  // Each character's attack cards are kept as abilities on the Core-Kit character, named Atk-<charId>-<n>.
  // (Roll20 strips long button links from script-sent messages, so the menu links to these instead.)
  function syncAttackAbilities(ch) {
    var kit = findObjs({ _type: 'character', name: KIT })[0];
    if (!kit) return null;
    CUR = ch.id;
    var a = arms(ch.id), prefix = 'Atk-' + ch.id + '-', want = {}, out = [];
    a.w.forEach(function (e, i) { if (WBY[e[0]]) { var pc = personalCard(a, e, false); want[prefix + i] = pc.macro; out.push([pc.label, prefix + i]); } });
    want[prefix + 'U'] = personalCard(a, null, true).macro;
    findObjs({ _type: 'ability', _characterid: kit.id }).forEach(function (ab) {
      var n = ab.get('name');
      if (n.indexOf(prefix) !== 0) return;
      if (want[n] === undefined) ab.remove();
      else { if (ab.get('action') !== want[n]) ab.set('action', want[n]); delete want[n]; }
    });
    Object.keys(want).forEach(function (n) { createObj('ability', { characterid: kit.id, name: n, action: want[n], istokenaction: false }); });
    return { weapons: out, unarmed: prefix + 'U' };
  }
  // Multiclass: class levels stored by the Class Kit (state.ClassKit.levels) replace total level for that class's riders.
  var CUR = null;
  function classL(cls, s) { var lv = state.ClassKit && state.ClassKit.levels && state.ClassKit.levels[CUR]; return lv && lv[cls] ? s.split(L).join(String(lv[cls])) : s; }
  function gwfDice(d) {
    var mm = /^(\d+)d(\d+)$/.exec(d); if (!mm) return d;
    var g = []; for (var i = 0; i < +mm[1]; i++) g.push('{1d' + mm[2] + ', 3d1}kh1');   // 3d1, not 3: Roll20 rejects a plain number inside a {..} group
    return g.join(' + ');
  }
  function hasProp(w, p) { return w[6].indexOf(p) !== -1; }
  function isMonkWeapon(w) { return w[3] === 'Simple melee' && !hasProp(w, 'Two-Handed') && !hasProp(w, 'Heavy') || (w[3] === 'Martial melee' && hasProp(w, 'Light')); }
  function extraRow(a) {
    var m = /^\s*(\d+d\d+(?:\s*[+-]\s*\d+)?)\s*(.*)$/.exec(a.extra || '');
    return m ? ['➕ Extra on hit', '[[' + m[1] + ']] ' + m[2]] : null;
  }

  function personalCard(a, ent, unarmed) {
    var w = unarmed ? null : WBY[ent[0]], bonus = unarmed ? 0 : +ent[1], prof = unarmed ? 1 : +ent[2];
    var melee = unarmed || w[10], ranged = !melee, r = a.r;
    var monk = r.ma && (unarmed || isMonkWeapon(w));
    var raging = r.rage && melee;
    var m;
    if (raging) m = STR;
    else if (monk || (w && w[7] === 'FIN')) m = BEST;
    else if (unarmed || w[7] === 'STR') m = STR;
    else m = DEX;
    var die;
    if (unarmed) die = monk ? '1d[[' + classL('monk', MADIE) + ']]' : '1';
    else {
      die = w[9] ? '?{Grip for the ' + w[1] + '|One hand,' + w[4] + '|Two hands,' + w[9] + '}' : w[4];
      var ds = /^1d(\d+)$/.exec(w[4]), dv = /^1d(\d+)$/.exec(w[9] || '');
      // Roll20 can't nest a {..}kl1 group inside a {..}kh1 group, so the die size is its own inline roll first
      if (monk && ds) die = '1d[[{[[' + classL('monk', MADIE) + ']], ' + (dv ? '?{Grip for the ' + w[1] + '|One hand,' + ds[1] + '|Two hands,' + dv[1] + '}' : ds[1]) + '}kh1]]';
    }
    // Great Weapon Fighting: each damage die becomes {1dX, 3d1}kh1, so a 1 or 2 counts as 3 (two-handed melee only).
    // Not with the Martial Arts die: that is already a {..}kh1 group and Roll20 rejects nested groups.
    var gwf = a.style === 'gwf' && melee && w && !monk && (hasProp(w, 'Two-Handed') || w[9]);
    if (gwf) die = w[9] ? '?{Grip for the ' + w[1] + '|One hand,' + w[4] + '|Two hands,' + gwfDice(w[9]).replace(/,/g, '&#44;').replace(/}/g, '&#125;') + '}' : gwfDice(w[4]);
    var hit = ' + ' + m + (prof ? ' + ' + PB : '') + (bonus ? ' + ' + bonus : '') + (a.style === 'archery' && ranged ? ' + 2' : '');
    // Rage damage is its own inline roll; the question only picks 1 or 0 (a formula inside a query answer would end the query at its first } ).
    var dmgAdd = ' + ' + m + (bonus ? ' + ' + bonus : '') + (raging ? ' + ?{Are you raging|Yes,1|No,0} * [[' + classL('barbarian', RAGEDMG) + ']]' : '');
    var type = unarmed ? 'Bludgeoning' : w[5];
    var title = unarmed ? '👊 Unarmed Strike' : w[2] + ' ' + w[1] + (bonus ? ' +' + bonus : '');
    var f = [
      ['Who', '@{selected|token_name}' + (unarmed ? '' : ' · ' + w[3] + ' · ' + w[6])],
      ['Target', '@{target|token_name} · AC @{target|bar2}']
    ];
    for (var i = 1; i <= a.n; i++) {
      f.push([a.n > 1 ? 'Attack ' + i : 'Attack', '🎯 [[' + ROLL + hit + ']] → 💥 [[ ' + die + dmgAdd + ' ]] ' + type]);
    }
    if (w && w[11]) {
      f.push(['🟤 Light bonus attack', '🎯 [[' + ROLL + hit + ']] → 💥 [[ ' + w[4] + (a.style === 'twf' ? ' + ' + m : '') + (bonus ? ' + ' + bonus : '') + ' ]] ' + type +
        ' <i>(with a different Light weapon)</i> [🟤 Mark it](' + P + 'brown)']);
    }
    if (r.sneak && (unarmed ? false : (w[7] === 'FIN' || ranged))) f.push(['🗡️ Sneak Attack', '[[ [[ceil(' + classL('rogue', L) + '/2)]]d6 ]] ' + type + ' <i>(once per turn, on one hit with Advantage or an ally next to the target)</i>']);
    if (r.hm) f.push(['🎯 Hunter’s Mark', '[[1d6]] Force on each hit <i>(only against your marked target)</i>']);
    var ex = extraRow(a); if (ex) f.push(ex);
    if (r.smite && melee) f.push(['⚡ Divine Smite', '[Smite after a hit](~Kit-Paladin|Divine-Smite) <i>(Class Kits)</i>']);
    if (gwf) f.push(['Great Weapon Fighting', 'Built in: any 1 or 2 on a weapon damage die counts as 3' + (w[9] ? ' (Two hands grip only).' : '.')]);
    else if (a.style === 'gwf' && melee && w && (hasProp(w, 'Two-Handed') || w[9])) f.push(['Great Weapon Fighting', 'Two-handed: count any 1 or 2 on the damage dice as a 3 (not built in with the Martial Arts die).']);
    if (raging) f.push(['😤 Rage', 'Damage bonus only while raging, on Strength attacks.']);
    if (unarmed) f.push(['Or instead', btn('🤼 Grapple', 'Grapple') + ' ' + btn('💨 Shove', 'Shove') + ' (DC ' + dc(STR) + ')']);
    if (w && MASTERY[w[8]]) f.push(['Mastery: ' + w[8], MASTERY[w[8]](m, w[5]) + ' <i>(Weapon Mastery feature)</i>']);
    if (w) f = f.concat(packFields(w));
    if (!prof) f.push(['Not proficient', 'No proficiency bonus on the attack roll.']);
    f.push(CRIT);
    f.push(['Apply Damage', DEDUCT + ' <i>(once per target)</i>']);
    f.push(used('blue', melee ? ' [🟣 Was a reaction](' + P + '-blue|purple)' : ''));
    return { label: title, macro: card(title, f) + auto('blue') + fxw(unarmed ? null : w) };
  }

  function canEdit(playerid, ch) {
    if (playerIsGM(playerid)) return true;
    var cb = (ch.get('controlledby') || '').split(',');
    return cb.indexOf('all') !== -1 || cb.indexOf(playerid) !== -1;
  }
  function whisperTo(msg) {
    if (playerIsGM(msg.playerid)) return 'gm';
    var p = getObj('player', msg.playerid);
    return '"' + ((p && p.get('_displayname')) || msg.who).replace(/"/g, '') + '"';
  }
  function reply(msg, text) { sendChat('Core Kit', '/w ' + whisperTo(msg) + ' ' + text, null, { noarchive: true }); }
  function charFromSelected(msg) {
    var s = (msg.selected || [])[0], g = s && getObj('graphic', s._id), id = g && g.get('represents');
    return id ? getObj('character', id) : null;
  }

  // Personal Bonus Actions card. Class features come from the Class Kits and spells from the Spell Kit (KitHooks), when installed.
  function showBonus(msg, ch, level, clsText) {
    var f = [], sp = KitHooks.spells ? KitHooks.spells(ch.id) : null;
    if (!level || !/^\d+$/.test(level)) level = getAttrByName(ch.id, 'level') || '';
    var cls = (clsText || '').trim() || getAttrByName(ch.id, 'class') || (sp && sp.cls) || '';
    if (KitHooks.classBonus) {
      var rows = KitHooks.classBonus(ch.id, level, cls);
      if (rows.length) f = f.concat(rows);
      else f.push(['Your class', 'None found on the sheet. Monsters: see the stat block. Player characters: [⚙️ Set class levels](!classkit levels ' + ch.id + ' &#63;{Class levels, for example sorcerer 3&#125;)']);
    } else f.push(['Your class', 'Class features need the Class Kits.']);
    if (sp && sp.count) f.push(['🪄 Spells', (sp.bonus.length ? sp.bonus.join(' ') : 'None in your Spellbook.') + (sp.hasOwn ? ' <i>Your own spell macros may have some too.</i>' : '')]);
    else if (!sp) f.push(['🪄 Spells', 'Any spell with a Bonus Action casting time.']);
    reply(msg, card('🟤 Bonus Actions — ' + ch.get('name'), f.concat(BONUS_ANY)).slice(6)); // card() starts with "/w gm "; reply() whispers to the clicker
  }

  function showAttacks(msg, ch) {
    var a = arms(ch.id), s = syncAttackAbilities(ch);
    if (!s) { reply(msg, 'The Core Kit isn’t installed yet: the GM types <b>!corekit install</b>.'); return; }
    var btns = s.weapons.map(function (x) { return btn(x[0], x[1]); });
    var rows = '{{Weapons=' + (btns.length ? btns.join(' ') : '<i>None set up yet — click ⚙️ Setup.</i>') + '}} ' +
      '{{Unarmed=' + btn('👊 Unarmed Strike', s.unarmed) + ' ' + btn('🤼 Grapple', 'Grapple') + ' ' + btn('💨 Shove', 'Shove') + '}} ' +
      '{{Each click=' + a.n + ' attack' + (a.n > 1 ? 's' : '') + ' (one Attack action)}} ' +
      '{{More=' + btn('⚡ Opportunity Attack', 'Opportunity-Attack') + ' ' + btn('🪑 Improvised', 'Improvised-Weapon') + ' ' + btn('🗡️ All weapons', 'Menu-Weapons') + '}} ' +
      '{{Edit=[⚙️ Setup](!corekit armsetup ' + ch.id + ')}}';
    reply(msg, '&{template:default} {{name=⚔️ ' + ch.get('name') + ' — Attacks}} ' + rows);
  }

  function showSetup(msg, ch) {
    var a = arms(ch.id), id = ch.id, base = '!corekit arms ' + id + ' ';
    var wl = a.w.map(function (e, i) {
      var w = WBY[e[0]]; if (!w) return '';
      return w[1] + (+e[1] ? ' +' + e[1] : '') + (+e[2] ? '' : ' (not proficient)') + ' [➖](' + base + 'remove ' + i + ')';
    }).filter(Boolean).join(' · ');
    var wq = '&#63;{Weapon&#124;' + W.map(function (w) { return w[1] + ',' + w[0]; }).join('&#124;') + '&#125;';
    var add = '[➕ Add weapon](' + base + 'add ' + wq + ' &#63;{Magic bonus&#124;None,0&#124;+1,1&#124;+2,2&#124;+3,3&#125; &#63;{Proficient with it?&#124;Yes,1&#124;No,0&#125;)';
    var n = [1, 2, 3, 4].map(function (k) { return '[' + (a.n === k ? '✅' : '') + k + '](' + base + 'n ' + k + ')'; }).join(' ');
    var st = Object.keys(STYLES).map(function (k) { return '[' + (a.style === k ? '✅ ' : '') + STYLES[k].split(' (')[0] + '](' + base + 'style ' + k + ')'; }).join(' ');
    var rd = Object.keys(RIDERS).map(function (k) { return '[' + (a.r[k] ? '✅ ' : '⬜ ') + RIDERS[k] + '](' + base + 'rider ' + k + ')'; }).join(' ');
    var ex = (a.extra ? a.extra + ' ' : '') + '[✏️ Set](' + base + 'extra &#63;{Extra damage on every hit: dice and type&#124;' + (a.extra || 'none') + '&#125;)';
    reply(msg, '&{template:default} {{name=⚙️ ' + ch.get('name') + ' — Attack setup}} ' +
      '{{Weapons=' + (wl || '<i>none</i>') + '<br>' + add + '}} ' +
      '{{Attacks per action=' + n + '<br><i>Extra Attack: 2 at level 5 (Barbarian, Fighter, Monk, Paladin, Ranger). Fighter: 3 at 11, 4 at 20.</i>}} ' +
      '{{Fighting Style=' + st + '}} ' +
      '{{Class extras=' + rd + '}} ' +
      '{{Extra damage=' + ex + '<br><i>For magic weapons or spells that add damage to every hit, e.g. 1d6 Necrotic. Type none to clear.</i>}} ' +
      '{{Done=[⚔️ My attacks](!corekit attacks ' + id + ')}}');
  }

  function armsCommand(msg, parts) {
    var ch = getObj('character', parts[2]);
    if (!ch) { reply(msg, 'Character not found.'); return; }
    if (!canEdit(msg.playerid, ch)) { reply(msg, 'You can only set up attacks for characters you control.'); return; }
    var a = arms(ch.id), sub = (parts[3] || '').toLowerCase(), v = parts.slice(4);
    if (sub === 'add' && WBY[v[0]]) a.w.push([v[0], Math.max(0, Math.min(3, parseInt(v[1], 10) || 0)), v[2] === '0' ? 0 : 1]);
    else if (sub === 'remove') { var i = parseInt(v[0], 10); if (a.w[i]) a.w.splice(i, 1); }
    else if (sub === 'n') a.n = Math.max(1, Math.min(4, parseInt(v[0], 10) || 1));
    else if (sub === 'style' && STYLES[v[0]]) a.style = v[0];
    else if (sub === 'rider' && RIDERS[v[0]]) a.r[v[0]] = !a.r[v[0]];
    else if (sub === 'extra') { var t = v.join(' ').trim(); a.extra = (/^none$/i.test(t) || !/^\d+d\d+/.test(t)) ? '' : t.replace(/[^\w +\-]/g, ''); }
    syncAttackAbilities(ch);
    showSetup(msg, ch);
  }

  // Token-action buttons shown on every token (campaign macros visible to all players)
  var TOOLBAR = [['Actions', 'Menu-Actions'], ['Attacks', null, '!corekit attacks'], ['Bonus', null, '!corekit bonus @{selected|character_id} @{selected|level} @{selected|class}'], ['Saves', 'Menu-Saves'], ['Potions', 'Menu-Potions'], ['Torch', 'Menu-Light'], ['Camp', 'Camp'], ['End-Turn', 'End-Turn']];

  // ---------------- Installer ----------------
  function install(playerid) {
    var ch = findObjs({ _type: 'character', name: KIT })[0];
    if (!ch) ch = createObj('character', { name: KIT, controlledby: 'all', inplayerjournals: 'all' });
    var made = 0, updated = 0;
    list.forEach(function (a) {
      var ex = findObjs({ _type: 'ability', _characterid: ch.id, name: a.name })[0];
      if (ex) { if (ex.get('action') !== a.action) { ex.set('action', a.action); updated++; } }
      else { createObj('ability', { characterid: ch.id, name: a.name, action: a.action, istokenaction: false }); made++; }
    });
    var mac = findObjs({ _type: 'macro', name: 'Core-Kit' })[0];
    if (!mac) createObj('macro', { playerid: playerid, name: 'Core-Kit', action: '%{' + KIT + '|Menu}', visibleto: 'all', istokenaction: false });
    var tb = toolbar(playerid, state.CoreKit.toolbarOn !== false);
    sendChat('Core Kit', '/w gm &{template:default} {{name=📚 Core Kit installed}} {{Abilities=' + list.length + ' (' + made + ' new, ' + updated + ' updated)}} {{Token buttons=' + tb + '}} {{Open it=Run the Core-Kit macro (Collection tab), or open the Core-Kit character}} {{Menu=[📚 Open the menu](~' + KIT + '|Menu)}}');
  }

  // Creates/updates the toolbar macros. Only touches macros this script created (ids kept in state),
  // so a game's own macro with the same name is left alone and reported.
  function toolbar(playerid, on) {
    state.CoreKit = state.CoreKit || {};
    state.CoreKit.toolbar = state.CoreKit.toolbar || {};
    state.CoreKit.toolbarOn = on;
    var done = [], skipped = [];
    TOOLBAR.forEach(function (t) {
      var action = t[2] || '%{' + KIT + '|' + t[1] + '}';
      var m = state.CoreKit.toolbar[t[0]] && getObj('macro', state.CoreKit.toolbar[t[0]]);
      if (!m) {
        if (findObjs({ _type: 'macro', name: t[0] }).length) { skipped.push(t[0]); return; }
        if (!playerid) return;
        m = createObj('macro', { playerid: playerid, name: t[0], action: action, visibleto: 'all', istokenaction: on });
        state.CoreKit.toolbar[t[0]] = m.id;
      } else m.set({ action: action, istokenaction: on, visibleto: 'all' });
      done.push(t[0]);
    });
    return (on ? 'On: ' : 'Off: ') + done.join(', ') + (skipped.length ? ' · Skipped (your game already has a macro with that name): ' + skipped.join(', ') : '');
  }

  // Registers this kit for !kits (see the shared block below).
  var KIT_KEY = 'core';
  KitHooks.kits = KitHooks.kits || {};
  KitHooks.kits[KIT_KEY] = { install: install };
  // ==== Kits shared block (identical in every kit; answers !kits, !kits install and welcomes a new GM) ====
  // Every kit registers itself in KitHooks.kits; the first present kit in KITS_ALL order answers, so the GM gets one reply.
  var KITS_ALL = [
    ['fx', 'Effects Kit', 'EffectsKit.js', 'attacks and spells play on the map, with sound', 'Effects', ''],
    ['core', 'Core Kit', 'CoreKit.js', 'attacks, actions, gear, conditions, rests and token buttons for every character', '', 'Attacks → ⚙️ Setup: add your weapons'],
    ['class', 'Class Kits', 'ClassKit.js', 'feature cards for all 12 classes, with the class resource on bar 3', '', 'Class-Kits → your class → 🔧 Setup → Fill bar 3'],
    ['spell', 'Spell Kit', 'SpellKit.js', 'spell cards with upcasting, and a Spellbook for each caster', '', 'Spellbook → ✏️ Add: your spells'],
    ['gm', 'GM Kit', 'GMKit.js', 'monster action buttons, group saves, party status, XP, loot and the GM Tools menu', 'GM-Tools', ''],
    ['npc', 'NPC Kit', 'NPCKit.js', 'complete NPC character sheets in one card', 'NPC', ''],
    ['place', 'Place Kit', 'PlaceKit.js', 'names for villages, towns, cities and kingdoms, as journal handouts', 'Places', ''],
    ['th', 'Table Helper', 'TableHelper.js', 'turn order help, dots cleared each turn, concentration checks and session notes', 'Turns', '']
  ];
  function kitsLeader() {
    for (var i = 0; i < KITS_ALL.length; i++) if (KitHooks.kits[KITS_ALL[i][0]]) return KITS_ALL[i][0] === KIT_KEY;
    return false;
  }
  function kitsSend(body) { sendChat('Macro Kits', '/w gm &{template:default} ' + body); }
  function kitsNext() {
    var k = KitHooks.kits, bar = [], pl = [];
    KITS_ALL.forEach(function (r) { if (k[r[0]] && r[4]) bar.push(r[4]); if (k[r[0]] && r[5]) pl.push(r[5]); });
    return (bar.length ? ' {{Macro bar=Put ' + bar.join(' · ') + ' on your macro bar}}' : '') +
      (pl.length ? ' {{Players=Each player selects their token, then:<br>' + pl.join('<br>') + '}}' : '') +
      ' {{Guide=GUIDE.md has every step, with short GIFs. Type !kits to see this card again.}}';
  }
  function kitsCard() {
    var k = KitHooks.kits, rows = KITS_ALL.map(function (r) {
      return k[r[0]] ? '✅ ' + r[1] + ' — ' + r[3] : '⬜ ' + r[1] + ' — not installed. Add ' + r[2] + ': ' + r[3];
    });
    return '{{name=🎲 Macro Kits — welcome}} {{Kits=' + rows.join('<br>') + '}}' +
      (typeof TokenMod === 'undefined' ? ' {{⚠️ TokenMod=Missing. Add TokenMod from the Mod library, or the dots, bars, light and HP buttons do nothing.}}' : '') +
      ' {{Start=[📦 Install all](!kits install)}}' + kitsNext();
  }
  function kitsInstallAll(pid) {
    var k = KitHooks.kits, done = [], bad = [];
    KITS_ALL.forEach(function (r) {
      if (!k[r[0]]) return;
      try { k[r[0]].install(pid); done.push(r[1]); } catch (e) { bad.push(r[1] + ': ' + (e && e.message ? e.message : e)); }
    });
    kitsSend('{{name=🎲 Macro Kits installed}} {{Done=' + (done.join(', ') || 'none') + '}}' + (bad.length ? ' {{Failed=' + bad.join('<br>') + '}}' : '') + kitsNext());
  }
  function kitsWelcome() {
    var s = state.Kits = state.Kits || {};
    // Welcomes again whenever the set of kits changes (a GM pasting scripts one by one sees each new kit).
    var have = KITS_ALL.filter(function (r) { return KitHooks.kits[r[0]]; }).map(function (r) { return r[0]; }).join(',');
    if (s.welcomed === have || !kitsLeader()) return;
    var gmOn = findObjs({ _type: 'player' }).some(function (p) { return p.get('_online') && playerIsGM(p.id); });
    if (!gmOn) return;
    s.welcomed = have;
    kitsSend(kitsCard());
  }
  setTimeout(kitsWelcome, 3000);
  on('change:player:_online', function (p) { if (p.get('_online') && playerIsGM(p.id)) setTimeout(kitsWelcome, 2000); });
  on('chat:message', function (msg) {
    if (msg.type !== 'api' || !/^!kits(\s|$)/i.test(msg.content) || !kitsLeader() || !playerIsGM(msg.playerid)) return;
    if (/^!kits\s+install\b/i.test(msg.content)) kitsInstallAll(msg.playerid); else kitsSend(kitsCard());
  });
  // ==== end Kits shared block

  on('chat:message', function (msg) {
    if (msg.type !== 'api' || !/^!corekit(\s|$)/.test(msg.content)) return;
    var parts = msg.content.split(/\s+/), sub = (parts[1] || '').toLowerCase();
    state.CoreKit = state.CoreKit || {};
    // Player commands: personal attacks
    if (sub === 'attacks' || sub === 'armsetup') {
      var ch = parts[2] ? getObj('character', parts[2]) : charFromSelected(msg);
      if (!ch) { reply(msg, 'Select your character’s token first (it must be linked to a character), then click Attacks.'); return; }
      if (sub === 'armsetup' && !canEdit(msg.playerid, ch)) { reply(msg, 'You can only set up attacks for characters you control.'); return; }
      if (sub === 'attacks') showAttacks(msg, ch); else showSetup(msg, ch);
      return;
    }
    if (sub === 'arms') { armsCommand(msg, parts); return; }
    if (sub === 'bonus') {
      var bc = getObj('character', parts[2] || '') || charFromSelected(msg);
      if (!bc) { reply(msg, 'Select your character’s token first (it must be linked to a character). For everyone’s bonus actions open the Core Kit menu.'); return; }
      showBonus(msg, bc, parts[3], parts.slice(4).join(' '));
      return;
    }
    if (!playerIsGM(msg.playerid)) return;
    var args = msg.content.toLowerCase().split(/\s+/), cmd = args[1] || '';
    if (cmd === 'install') install(msg.playerid);
    else if (cmd === 'toolbar' && (args[2] === 'on' || args[2] === 'off')) {
      sendChat('Core Kit', '/w gm Token buttons — ' + toolbar(msg.playerid, args[2] === 'on'));
    } else sendChat('Core Kit', '/w gm <b>!corekit install</b> creates or updates the Core Kit character (' + list.length + ' macros) and the token buttons. <b>!corekit toolbar on</b> / <b>off</b> shows or hides the token buttons on every token. Players: select a token and click <b>Attacks</b> (⚙️ Setup picks weapons, magic bonus, Extra Attack, Fighting Style and class extras).');
  });

  log('Core Kit ready (' + list.length + ' macros' + (packInfo.length ? '; packs: ' + packInfo.join(', ') : '') + '). Type !corekit install');
});
