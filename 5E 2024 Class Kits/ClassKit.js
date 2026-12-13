// Class Kits installer — D&D 5e (2024 rules) class feature macros for Roll20
// Paste into any game's Mod Scripts, then type in chat (GM):
//   !classkit install all            (or)   !classkit install monk sorcerer
// Each class becomes a character "Kit-<Class>" (all players can use it) holding its features as abilities,
// plus a campaign macro "Class-Kits" with a button per installed kit. Running install again updates in place.
// Level comes from the sheet's total level (@{selected|level}). Multiclass characters set their class levels (Class-Kits > Set class levels)
// and get personal copies of their class cards with those levels written in.
// The class's main resource lives on token bar 3 (each kit has a Setup card). Needs TokenMod for buttons and dots.
// Rules text is short summaries in plain words, based on the free 2024 rules (SRD 5.2), one subclass per class.
// Version 1.1.0
//
// This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of
// the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the
// Creative Commons Attribution 4.0 International License, available at
// https://creativecommons.org/licenses/by/4.0/legalcode.

var KitHooks = KitHooks || {}; // shared by the Core, Class and Spell Kits (each adds its own functions)
on('ready', function () {
  'use strict';
  var L = '@{selected|level}';
  var STR = '@{selected|strength_mod|0}', DEX = '@{selected|dexterity_mod|0}', CON = '@{selected|constitution_mod|0}';
  var INT = '@{selected|intelligence_mod|0}', WIS = '@{selected|wisdom_mod|0}', CHA = '@{selected|charisma_mod|0}', PB = '@{selected|pb|0}';
  var ROLL = '?{Roll Type|Normal,1d20|Advantage,2d20kh1|Disadvantage,2d20kl1}';
  var SEL = '!token-mod --ignore-selected --ids @{selected|token_id} --set ';
  var TGT = '!token-mod --ignore-selected --ids @{target|token_id} --set ';
  var TGTB = '!token-mod --ignore-selected --ids &#64;{target|token_id} --set '; // target asked when the button is clicked
  var DEDUCT = '[💥 Deduct HP](' + TGT + 'bar1_value|-&#91;&#91;floor&#40;&#63;{Damage Dealt&#124;0&#125;*&#63;{Modifier&#124;Normal,1&#124;Resistance,0.5&#124;Vulnerability,2&#124;Immunity,0&#125;&#41;&#93;&#93;)';
  // Roll20 blocks scripts from 2024-sheet characters, so these can't change an HP bar linked to such a sheet.
  var SHEETNOTE = ' <i>(a sheet-linked HP bar won’t change: add it on the sheet)</i>';
  var HEAL = '[💚 Heal target](' + TGT + 'bar1_value|+&#91;&#91;&#63;{Healing&#124;0&#125;&#93;&#93;!)' + SHEETNOTE;
  var HEALME = '[💚 Heal me](' + SEL + 'bar1_value|+&#91;&#91;&#63;{Healing&#124;0&#125;&#93;&#93;!)' + SHEETNOTE;
  var DOT = { blue: '🔵 Action', brown: '🟤 Bonus Action', purple: '🟣 Reaction', yellow: '🟡 Action Surge' };

  function step(t) { return '{floor(' + L + '/' + t + '),1}kl1'; }          // 1 once level >= t, else 0
  function sum(base, ts, inc) {
    return '(' + base + ts.map(function (t) { return ' + ' + (inc || 1) + '*' + step(t); }).join('') + ')';
  }
  function esc(s) { return s.replace(/[()\[\]{}|@]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function dc(m) { return '[[8 + ' + m + ' + ' + PB + ']]'; }
  function atk(m) { return '[[' + ROLL + ' + ' + m + ' + ' + PB + ']]'; }
  function minus(n, label) { return '[' + label + '](' + SEL + 'bar3_value|-' + n + '!)'; }
  function plus(n, label) { return '[' + label + '](' + SEL + 'bar3_value|+' + n + '!)'; }
  function full(label) { return '[' + label + '](' + SEL + 'bar3_value|@{selected|bar3|max})'; }
  function onTarget(marker, label) { return '[' + label + '](' + TGTB + 'statusmarkers|' + marker + ')'; }
  function card(title, fields) {
    return '/w gm &{template:default} {{name=' + title + '}} ' +
      fields.map(function (f) { return '{{' + f[0] + '=' + f[1] + '}}'; }).join(' ').replace(/\]\]\]\]/g, ']] ]]');
  }

  // Shared scaling values
  var MAD = '[[' + sum('6', [5, 11, 17], 2) + ']]';                         // Martial Arts die size
  var MAM = '{' + DEX + ', ' + STR + ' }kh1';                                // better of DEX/STR
  var RAGE = sum('2', [9, 16]);                                              // Rage damage bonus
  var BD = '[[' + sum('6', [5, 10, 15], 2) + ']]';                          // Bardic Inspiration die size (d12 at 15; no nested {..} groups — Roll20 rejects them)

  // ---------------- Class data ----------------
  // feature: [abilityName, label, level, dot, fields, options]
  // options: sub (subclass feature), target, deduct, heal, healme, spend (n from bar 3), btns [..], marker, cmd, used
  var K = {};

  K.barbarian = { name: 'Barbarian', icon: '🪓', sub: 'Path of the Berserker',
    res: { name: 'Rage', max: sum('2', [3, 6, 12, 17]), short: 'one', note: 'Regain 1 Rage on a Short Rest, all on a Long Rest.' },
    f: [
      ['Rage', '😤 Rage', 1, 'brown', [
        ['Effect', 'Up to 10 minutes, not in Heavy armor: Resistance to Bludgeoning, Piercing and Slashing; Advantage on STR checks and STR saves; +[[' + RAGE + ']] damage on hits with STR weapons or Unarmed Strikes. No spellcasting or Concentration.'],
        ['Keeping it', 'Lasts until the end of your next turn, and keeps going each turn you attack an enemy, force an enemy to save, or spend a Bonus Action to extend it.'],
        ['Level 7', 'Instinctive Pounce: as part of entering Rage, move up to half your Speed.']
      ], { spend: 1, marker: 'strong', btns: ['[😌 End Rage](' + SEL + 'statusmarkers|-strong)'] }],
      ['Reckless-Attack', '⚠️ Reckless Attack', 2, '', [
        ['Effect', 'On your first attack roll of your turn: Advantage on STR attack rolls until the start of your next turn — but attack rolls against you have Advantage too.']
      ], { marker: 'skull', btns: ['[Clear the reminder](' + SEL + 'statusmarkers|-skull)'] }],
      ['Brutal-Strike', '💥 Brutal Strike', 9, '', [
        ['When', 'You use Reckless Attack: give up Advantage on one STR attack. If it hits:'],
        ['Extra damage', '[[ [[1 + ' + step(17) + ']]d10 ]] (weapon’s type)'],
        ['Pick one', 'Forceful Blow: push the target 15 ft away, then you may move half your Speed toward it without provoking. · Hamstring Blow: its Speed drops 15 ft until the start of your next turn.'],
        ['Level 13 adds', 'Staggering Blow: Disadvantage on its next save and it can’t make Opportunity Attacks until the start of your next turn. · Sundering Blow: the next attack roll by someone else against it before your next turn gets +5.'],
        ['Level 17', 'Pick two different effects.']
      ], { target: 1, deduct: 1 }],
      ['Relentless-Rage', '🔥 Relentless Rage', 11, '', [
        ['When', 'You drop to 0 HP while raging and don’t die outright.'],
        ['Save', 'CON save DC 10, +5 each time after the first (resets on a Short or Long Rest).'],
        ['On a success', 'Your HP become [[2 * ' + L + ']].']
      ], { btns: ['[Set my HP](' + SEL + 'bar1_value|' + esc('[[2 * ' + L + ']]') + ')' + SHEETNOTE] }],
      ['Persistent-Rage', '♾️ Persistent Rage', 15, '', [
        ['Effect', 'When you roll Initiative, regain all expended Rages (once per Long Rest). Your Rage lasts 10 minutes without needing to be extended.']
      ], { btns: [full('🔋 Refill Rages')] }],
      ['Frenzy', '🌪️ Frenzy', 3, '', [
        ['When', 'While raging, you use Reckless Attack.'],
        ['Effect', 'The first target you hit with a STR attack this turn takes [[ [[' + RAGE + ']]d6 ]] extra damage (same type).']
      ], { sub: 1, target: 1, deduct: 1 }],
      ['Retaliation', '↩️ Retaliation', 10, 'purple', [
        ['Trigger', 'A creature within 5 ft damages you.'],
        ['Effect', 'Make one melee attack against it with a weapon or Unarmed Strike (use your weapon card).']
      ], { sub: 1 }],
      ['Intimidating-Presence', '😱 Intimidating Presence', 14, 'brown', [
        ['Effect', 'Each creature of your choice in a 30-ft Emanation makes a WIS save DC ' + dc(STR) + ' or is Frightened for 1 minute (it repeats the save at the end of each of its turns).'],
        ['Uses', 'Once per Long Rest, or spend a Rage to use it again.']
      ], { sub: 1, btns: [minus(1, '🔋 Spend a Rage')] }]
    ],
    notes: [
      ['1', 'Unarmored Defense: AC 10 + DEX + CON (shield allowed). Weapon Mastery.'],
      ['2', 'Danger Sense: Advantage on DEX saves unless Incapacitated.'],
      ['3', 'Primal Knowledge: one more skill; while raging, use STR for Acrobatics, Intimidation, Perception, Stealth and Survival checks.'],
      ['5', 'Extra Attack. Fast Movement: +10 ft Speed without Heavy armor.'],
      ['6 (Berserker)', 'Mindless Rage: immune to Charmed and Frightened while raging (ends them when you rage).'],
      ['7', 'Feral Instinct: Advantage on Initiative.'],
      ['18 / 20', 'Indomitable Might: a STR check or save below your STR score uses the score instead. Primal Champion: STR and CON +4 (max 25).']
    ] };

  K.bard = { name: 'Bard', icon: '🎻', sub: 'College of Lore',
    res: { name: 'Bardic Inspiration', max: '{' + CHA + ',1}kh1', short: 'all', note: 'Long Rest refills. From level 5 (Font of Inspiration) a Short Rest refills too.' },
    f: [
      ['Bardic-Inspiration', '🎶 Bardic Inspiration', 1, 'brown', [
        ['Effect', 'A creature within 60 ft (not you) gets a d' + BD + '. Once within the next hour, when it fails a D20 Test, it can roll the die and add it, which may turn the failure into a success.'],
        ['The die', '[[1d' + BD + ']] (if you roll it for them)']
      ], { target: 1, spend: 1 }],
      ['Font-of-Inspiration', '⛲ Font of Inspiration', 5, '', [
        ['Effect', 'Short Rests refill Bardic Inspiration. You can also spend a spell slot (no action) to regain one use.']
      ], { btns: [plus(1, '🔋 +1 use (spent a slot)')] }],
      ['Countercharm', '🛡️ Countercharm', 7, 'purple', [
        ['Trigger', 'A creature within 30 ft fails a save against Charmed or Frightened.'],
        ['Effect', 'It rerolls the save with Advantage.']
      ]],
      ['Superior-Inspiration', '🌟 Superior Inspiration', 18, '', [
        ['Effect', 'When you roll Initiative, regain uses until you have 2.']
      ], { btns: ['[🔋 Set to 2](' + SEL + 'bar3_value|2)'] }],
      ['Cutting-Words', '✂️ Cutting Words', 3, 'purple', [
        ['Trigger', 'A creature within 60 ft makes a damage roll, or succeeds on an ability check or attack roll.'],
        ['Effect', 'Subtract [[1d' + BD + ']] from that roll.']
      ], { sub: 1, spend: 1 }],
      ['Peerless-Skill', '🎯 Peerless Skill', 14, '', [
        ['When', 'You fail an ability check or attack roll.'],
        ['Effect', 'Add [[1d' + BD + ']]. If it still fails, the use isn’t spent.']
      ], { sub: 1, btns: [minus(1, '🔋 It worked: spend 1')] }]
    ],
    notes: [
      ['1', 'Spellcasting (CHA). Spell save DC ' + dc(CHA) + '.'],
      ['2', 'Expertise in two skills (two more at 9). Jack of All Trades: half Proficiency Bonus on checks you aren’t proficient in.'],
      ['3 (Lore)', 'Three extra skill proficiencies.'],
      ['6 (Lore)', 'Magical Discoveries: two spells from the Cleric, Druid or Wizard lists.'],
      ['10', 'Magical Secrets: prepare spells from the Cleric, Druid and Wizard lists too.'],
      ['20', 'Words of Creation: Power Word Heal and Power Word Kill always prepared; can target a second creature within 10 ft.']
    ] };

  var DS = '[[ [[' + sum('1', [7, 13, 18]) + ']]d8 + ' + WIS + ' ]]';
  K.cleric = { name: 'Cleric', icon: '⛪', sub: 'Life Domain',
    res: { name: 'Channel Divinity', max: sum('0', [2, 2, 6, 18]), short: 'one', note: 'Regain 1 use on a Short Rest, all on a Long Rest.' },
    f: [
      ['Divine-Spark', '✨ Divine Spark', 2, 'blue', [
        ['Effect', 'Point your holy symbol at a creature within 30 ft. Either it regains the amount below, or it makes a CON save DC ' + dc(WIS) + ' and takes it as Radiant or Necrotic damage (half on a success).'],
        ['Amount', DS]
      ], { target: 1, spend: 1, deduct: 1, heal: 1 }],
      ['Turn-Undead', '☀️ Turn Undead', 2, 'blue', [
        ['Effect', 'Each Undead of your choice within 30 ft makes a WIS save DC ' + dc(WIS) + ' or is Frightened and Incapacitated for 1 minute, moving away from you. Ends early if it takes damage.'],
        ['Level 5 — Sear Undead', 'Each Undead that failed also takes [[ [[{' + WIS + ',1}kh1]]d6 ]] Radiant.']
      ], { spend: 1 }],
      ['Divine-Strike', '⚡ Blessed Strikes: Divine Strike', 7, '', [
        ['When', 'Once on each of your turns, you hit with a weapon attack.'],
        ['Extra damage', '[[ [[1 + ' + step(14) + ']]d8 ]] Radiant or Necrotic'],
        ['Note', 'If you chose Potent Spellcasting instead: add WIS ([[' + WIS + ']]) to Cleric cantrip damage.']
      ], { target: 1, deduct: 1 }],
      ['Divine-Intervention', '🙏 Divine Intervention', 10, 'blue', [
        ['Effect', 'Cast any Cleric spell of level 5 or lower without a slot or Material components. Once per Long Rest.'],
        ['Level 20', 'Greater Divine Intervention: it can be Wish. Afterwards you can’t use Divine Intervention for 2d4 Long Rests.']
      ]],
      ['Preserve-Life', '💖 Preserve Life', 3, 'blue', [
        ['Effect', 'Restore up to [[5 * ' + L + ']] HP, divided among Bloodied creatures within 30 ft. No one can go above half its HP maximum this way.']
      ], { sub: 1, spend: 1, heal: 1, target: 1 }]
    ],
    notes: [
      ['1', 'Spellcasting (WIS). Spell save DC ' + dc(WIS) + '. Divine Order: Protector (martial weapons, Heavy armor) or Thaumaturge (extra cantrip, WIS bonus to Arcana and Religion).'],
      ['3 (Life)', 'Disciple of Life: a healing spell cast with a slot restores 2 + slot level extra HP.'],
      ['6 (Life)', 'Blessed Healer: when you heal someone else with a slot, you regain 2 + slot level HP.'],
      ['14', 'Improved Blessed Strikes: Divine Strike becomes 2d8, or Potent Spellcasting also gives temporary HP.'],
      ['17 (Life)', 'Supreme Healing: healing dice always roll their maximum.']
    ] };

  var LA = '[[ [[' + sum('2', [10, 14]) + ']]d6 ]]';
  K.druid = { name: 'Druid', icon: '🌿', sub: 'Circle of the Land',
    res: { name: 'Wild Shape', max: sum('0', [2, 2, 6, 17]), short: 'one', note: 'Regain 1 use on a Short Rest, all on a Long Rest.' },
    f: [
      ['Wild-Shape', '🐺 Wild Shape', 2, 'brown', [
        ['Effect', 'Take the shape of a Beast you know: up to CR 1/4 without Fly Speed (level 2), CR 1/2 without Fly Speed (4), CR 1 (8).'],
        ['Temp HP', '[[' + L + ']]'],
        ['Lasts', '[[floor(' + L + '/2)]] hours, or until you leave it (Bonus Action), are Incapacitated or die. You can’t cast spells, but Concentration continues.']
      ], { spend: 1 }],
      ['Wild-Companion', '🦉 Wild Companion', 2, 'blue', [
        ['Effect', 'Spend a Wild Shape use or a spell slot to cast Find Familiar without Material components. The familiar is a Fey and leaves at your next Long Rest.']
      ], { btns: [minus(1, '🔋 Used Wild Shape for it')] }],
      ['Wild-Resurgence', '🔄 Wild Resurgence', 5, '', [
        ['Slot → use', 'Once per turn, if you have no Wild Shape uses left, spend a spell slot to regain one.'],
        ['Use → slot', 'Once per Long Rest, spend a Wild Shape use to regain a level 1 spell slot.']
      ], { btns: [plus(1, '🔋 +1 use'), minus(1, '🔋 −1 use')] }],
      ['Primal-Strike', '🌩️ Elemental Fury: Primal Strike', 7, '', [
        ['When', 'Once per turn, you hit with a weapon or a Beast form attack.'],
        ['Extra damage', '[[ [[1 + ' + step(15) + ']]d8 ]] Cold, Fire, Lightning or Thunder'],
        ['Note', 'If you chose Potent Spellcasting instead: add WIS ([[' + WIS + ']]) to Druid cantrip damage.']
      ], { target: 1, deduct: 1 }],
      ['Lands-Aid', '🌱 Land’s Aid', 3, 'blue', [
        ['Area', '10-ft-radius Sphere within 60 ft.'],
        ['Harm', 'Each creature of your choice there makes a CON save DC ' + dc(WIS) + ': ' + LA + ' Necrotic, half on a success.'],
        ['Help', 'One creature of your choice there regains ' + LA + ' HP.']
      ], { sub: 1, spend: 1, target: 1, deduct: 1, heal: 1 }],
      ['Natural-Recovery', '🍃 Natural Recovery', 6, '', [
        ['Slots', 'During a Short Rest, recover spell slots with a combined level up to [[ceil(' + L + '/2)]] (none level 6+). Once per Long Rest.'],
        ['Free spell', 'Cast one prepared Circle spell without a slot, once per Long Rest.']
      ], { sub: 1 }],
      ['Natures-Sanctuary', '🌳 Nature’s Sanctuary', 14, 'blue', [
        ['Effect', 'A 15-ft Cube of spectral trees appears within 120 ft for 1 minute. You and your allies have Half Cover in it and Resistance to your current land’s damage type. Bonus Action: move it up to 60 ft.']
      ], { sub: 1, spend: 1 }]
    ],
    notes: [
      ['1', 'Spellcasting (WIS). Spell save DC ' + dc(WIS) + '. Druidic. Primal Order: Magician (extra cantrip, WIS bonus to Arcana and Nature) or Warden (martial weapons, Medium armor).'],
      ['3 (Land)', 'Circle Spells by land type: Arid, Polar, Temperate or Tropical (change on a Long Rest).'],
      ['10 (Land)', 'Nature’s Ward: immune to Poisoned, Resistance to your land’s damage type.'],
      ['18', 'Beast Spells: cast spells in Wild Shape (no costly Material components).'],
      ['20', 'Archdruid: when you roll Initiative with no Wild Shape uses, regain one. Turn Wild Shape uses into spell slots.']
    ] };

  K.fighter = { name: 'Fighter', icon: '🛡️', sub: 'Champion',
    res: { name: 'Second Wind', max: sum('2', [4, 10]), short: 'one', note: 'Regain 1 use on a Short Rest, all on a Long Rest.' },
    f: [
      ['Second-Wind', '💨 Second Wind', 1, 'brown', [
        ['Heal', '[[1d10 + ' + L + ']] HP'],
        ['Level 5', 'Tactical Shift: you can also move up to half your Speed without provoking Opportunity Attacks.']
      ], { spend: 1, healme: 1 }],
      ['Action-Surge', '⚡ Action Surge', 2, 'yellow', [
        ['Effect', 'Take one extra action this turn (not the Magic action).'],
        ['Uses', 'Once per Short or Long Rest. Twice from level 17, but only once per turn.']
      ]],
      ['Tactical-Mind', '🧠 Tactical Mind', 2, '', [
        ['When', 'You fail an ability check.'],
        ['Effect', 'Spend a Second Wind use to add [[1d10]]. If it still fails, the use isn’t spent.']
      ], { btns: [minus(1, '🔋 It worked: spend 1')] }],
      ['Indomitable', '🗿 Indomitable', 9, '', [
        ['Effect', 'Reroll a failed save with a +[[' + L + ']] bonus, and use the new roll.'],
        ['Uses', 'Once per Long Rest (twice at 13, three times at 17).']
      ]],
      ['Survivor', '❤️‍🩹 Survivor: Heroic Rally', 18, '', [
        ['When', 'Start of each of your turns, if you are Bloodied and have at least 1 HP.'],
        ['Heal', '[[5 + ' + CON + ']] HP'],
        ['Also', 'Defy Death: Advantage on Death Saving Throws; a roll of 18–20 counts as a 20.']
      ], { sub: 1, healme: 1 }]
    ],
    notes: [
      ['1', 'Fighting Style. Weapon Mastery (3 weapons, more later).'],
      ['5', 'Extra Attack (three attacks at 11, four at 20).'],
      ['9', 'Tactical Master: with a weapon you have Mastery in, swap its property for Push, Sap or Slow on an attack.'],
      ['13', 'Studied Attacks: when you miss, you have Advantage on your next attack roll against that creature before the end of your next turn.'],
      ['3 (Champion)', 'Improved Critical: crit on 19–20. Remarkable Athlete: Advantage on Initiative and Athletics; after a crit, move half your Speed without provoking.'],
      ['7 / 10 / 15 (Champion)', 'Extra Fighting Style. Heroic Warrior: in combat, gain Heroic Inspiration at the start of your turn if you have none. Superior Critical: crit on 18–20.']
    ] };

  var MADMG = '[[1d' + MAD + ' + ' + MAM + ']]';
  K.monk = { name: 'Monk', icon: '🥋', sub: 'Warrior of the Open Hand',
    res: { name: 'Focus', max: L + ' * ' + step(2), short: 'all', note: 'Short or Long Rest refills all Focus Points.' },
    f: [
      ['Martial-Arts', '👊 Martial Arts Strike', 1, 'brown', [
        ['When', 'Bonus Action Unarmed Strike (after any action, in the 2024 rules).'],
        ['Attack', atk(MAM)], ['Damage', MADMG + ' Bludgeoning (Force from level 6)']
      ], { target: 1, deduct: 1 }],
      ['Flurry-of-Blows', '🌀 Flurry of Blows', 2, 'brown', [
        ['Strike 1', 'Attack ' + atk(MAM) + ' · Damage ' + MADMG],
        ['Strike 2', 'Attack ' + atk(MAM) + ' · Damage ' + MADMG],
        ['Strike 3 (level 10+)', 'Attack ' + atk(MAM) + ' · Damage ' + MADMG]
      ], { target: 1, spend: 1, deduct: 1 }],
      ['Patient-Defense', '🧘 Patient Defense', 2, 'brown', [
        ['Free', 'Take the Disengage action.'],
        ['1 Focus', 'Disengage and Dodge. Level 10: also gain [[2d' + MAD + ']] temporary HP.']
      ], { btns: [minus(1, '🔋 Spend 1 Focus')] }],
      ['Step-of-the-Wind', '💨 Step of the Wind', 2, 'brown', [
        ['Free', 'Take the Dash action.'],
        ['1 Focus', 'Disengage and Dash, and your jump distance doubles this turn. Level 10: bring one willing Large or smaller creature within 5 ft along.']
      ], { btns: [minus(1, '🔋 Spend 1 Focus')] }],
      ['Uncanny-Metabolism', '♻️ Uncanny Metabolism', 2, '', [
        ['When', 'You roll Initiative. Once per Long Rest.'],
        ['Effect', 'Regain all Focus Points (done) and [[1d' + MAD + ' + ' + L + ']] HP.']
      ], { healme: 1, cmd: '!token-mod --set bar3_value|@{selected|bar3|max}' }],
      ['Deflect-Attacks', '🤚 Deflect Attacks', 3, 'purple', [
        ['Trigger', 'An attack roll hits you for Bludgeoning, Piercing or Slashing damage (any type from level 13).'],
        ['Reduce by', '[[1d10 + ' + DEX + ' + ' + L + ']]'],
        ['Redirect', 'If that brings it to 0, spend 1 Focus: a creature within 5 ft (melee) or 60 ft (ranged) makes a DEX save DC ' + dc(WIS) + ' or takes [[2d' + MAD + ' + ' + MAM + ']] of that damage type.']
      ], { btns: [minus(1, '🔋 Redirect: spend 1 Focus')] }],
      ['Slow-Fall', '🪶 Slow Fall', 4, 'purple', [
        ['Effect', 'When you fall, reduce the damage by [[5 * ' + L + ']].']
      ]],
      ['Stunning-Strike', '💫 Stunning Strike', 5, '', [
        ['When', 'Once per turn, you hit with a Monk weapon or Unarmed Strike.'],
        ['Save', 'CON save DC ' + dc(WIS) + ' or Stunned until the start of your next turn.'],
        ['On a success', 'Its Speed is halved and the next attack roll against it before then has Advantage.']
      ], { target: 1, spend: 1, btns: [onTarget('pummeled', '💫 Mark Stunned'), '[❌ Unmark](' + TGTB + 'statusmarkers|-pummeled)'] }],
      ['Disciplined-Survivor', '🛡️ Disciplined Survivor', 14, '', [
        ['Effect', 'Proficient in all saves. When you fail a save, spend 1 Focus to reroll it (use the new roll).']
      ], { btns: [minus(1, '🔋 Reroll: spend 1 Focus')] }],
      ['Perfect-Focus', '🎯 Perfect Focus', 15, '', [
        ['Effect', 'When you roll Initiative without using Uncanny Metabolism and have 3 Focus or fewer, regain up to 4.']
      ], { btns: ['[🔋 Set to 4](' + SEL + 'bar3_value|4)'] }],
      ['Superior-Defense', '🧱 Superior Defense', 18, '', [
        ['When', 'Start of your turn.'],
        ['Effect', 'Resistance to all damage except Force for 1 minute (ends if Incapacitated).']
      ], { spend: 3 }],
      ['Open-Hand-Technique', '✋ Open Hand Technique', 3, '', [
        ['When', 'You hit with a Flurry of Blows strike. Pick one:'],
        ['Addle', 'It can’t make Opportunity Attacks until the start of its next turn.'],
        ['Push', 'STR save DC ' + dc(WIS) + ' or pushed up to 15 ft away.'],
        ['Topple', 'DEX save DC ' + dc(WIS) + ' or Prone.']
      ], { sub: 1, btns: [onTarget('arrowed', '🛌 Mark Prone')] }],
      ['Wholeness-of-Body', '💚 Wholeness of Body', 6, 'brown', [
        ['Heal', '[[{1d' + MAD + ' + ' + WIS + ',1}kh1]] HP'],
        ['Uses', 'WIS modifier times per Long Rest (minimum 1).'],
        ['Level 11', 'Fleet Step: when you take a Bonus Action other than Step of the Wind, you can also use Step of the Wind.']
      ], { sub: 1, healme: 1 }],
      ['Quivering-Palm', '☯️ Quivering Palm', 17, '', [
        ['Set', 'When you hit with an Unarmed Strike, start vibrations in the target (last [[' + L + ']] days). Only one creature at a time.'],
        ['End', 'When you take the Attack action, give up one attack to end them: CON save DC ' + dc(WIS) + ', [[10d12]] Force, half on a success.']
      ], { sub: 1, target: 1, spend: 4, deduct: 1 }]
    ],
    notes: [
      ['1', 'Unarmored Defense: AC 10 + DEX + WIS. Martial Arts die d' + MAD + ', DEX for Unarmed Strikes and Monk weapons.'],
      ['2', 'Unarmored Movement: +[[' + sum('10', [6, 10, 14, 18], 5) + ']] ft Speed.'],
      ['5 / 6 / 7', 'Extra Attack. Empowered Strikes: Unarmed Strikes can deal Force. Evasion.'],
      ['9 / 10', 'Acrobatic Movement (walk on walls and water). Heightened Focus (see Flurry, Patient Defense, Step). Self-Restoration: end Charmed, Frightened or Poisoned at end of turn; no exhaustion from skipping food and drink.'],
      ['20', 'Body and Mind: DEX and WIS +4 (max 25).']
    ] };

  var SMITE = '[[ [[?{Spell slot level|1|2|3|4|5} + 1 + ?{Fiend or Undead?|No,0|Yes,1}]]d8 ]]';
  K.paladin = { name: 'Paladin', icon: '⚜️', sub: 'Oath of Devotion',
    res: { name: 'Lay on Hands pool', max: '5 * ' + L, short: 'none', note: 'The pool refills on a Long Rest.' },
    f: [
      ['Lay-on-Hands', '🙌 Lay on Hands', 1, 'brown', [
        ['Pool spent', '?{HP to spend from the pool|5} HP (pool max [[5 * ' + L + ']])'],
        ['Or', 'Spend 5 to remove Poisoned. Level 14 (Restoring Touch): 5 each to remove Blinded, Charmed, Deafened, Frightened, Paralyzed or Stunned.']
      ], { target: 1, btns: ['[💚 Heal target](' + TGT + 'bar1_value|+?{HP to spend from the pool|5}!)' + SHEETNOTE],
        cmd: '!token-mod --set bar3_value|-?{HP to spend from the pool|5}!', refund: '?{HP to spend from the pool|5}' }],
      ['Divine-Smite', '⚡ Divine Smite', 2, 'brown', [
        ['When', 'Right after you hit with a melee weapon or Unarmed Strike. Spend a spell slot (free once per Long Rest).'],
        ['Damage', SMITE + ' Radiant']
      ], { target: 1, deduct: 1 }],
      ['Divine-Sense', '👁️ Divine Sense', 3, 'brown', [
        ['Cost', 'One Channel Divinity use (2 per rest, 3 from level 11; regain 1 on a Short Rest).'],
        ['Effect', 'For 10 minutes, sense Celestials, Fiends and Undead within 60 ft, and places that are consecrated or desecrated.']
      ]],
      ['Abjure-Foes', '🚫 Abjure Foes', 9, 'blue', [
        ['Cost', 'One Channel Divinity use.'],
        ['Effect', 'Up to [[{' + CHA + ',1}kh1]] creatures within 60 ft make a WIS save DC ' + dc(CHA) + ' or are Frightened for 1 minute or until they take damage. While Frightened, each can only move, or take one action, or one Bonus Action on its turn.']
      ]],
      ['Radiant-Strikes', '☀️ Radiant Strikes', 11, '', [
        ['Effect', 'Every hit with a melee weapon or Unarmed Strike deals [[1d8]] extra Radiant.']
      ], { target: 1, deduct: 1 }],
      ['Sacred-Weapon', '🗡️ Sacred Weapon', 3, '', [
        ['Cost', 'One Channel Divinity use, as you take the Attack action.'],
        ['Effect', 'For 10 minutes, one weapon adds +[[{' + CHA + ',1}kh1]] to attack rolls, can deal Radiant damage, and sheds Bright Light 20 ft.']
      ], { sub: 1 }],
      ['Holy-Nimbus', '😇 Holy Nimbus', 20, 'brown', [
        ['Effect', 'For 10 minutes: your aura is Bright Light, enemies starting their turn in it take [[' + CHA + ' + ' + PB + ']] Radiant, and you have Advantage on saves against Fiends and Undead. Once per Long Rest, or spend a level 5 slot.']
      ], { sub: 1 }]
    ],
    notes: [
      ['1', 'Spellcasting (CHA). Spell save DC ' + dc(CHA) + '. Weapon Mastery.'],
      ['2', 'Fighting Style. Paladin’s Smite: Divine Smite always prepared, one free cast per Long Rest.'],
      ['5', 'Extra Attack. Faithful Steed: Find Steed always prepared, one free cast per Long Rest.'],
      ['6', 'Aura of Protection: you and allies within 10 ft (30 ft at 18) add +[[{' + CHA + ',1}kh1]] to saves.'],
      ['7 / 10', 'Aura of Devotion: you and allies in the aura are immune to Charmed. Aura of Courage: immune to Frightened.'],
      ['15 (Devotion)', 'Smite of Protection: when you cast Divine Smite, your aura gives Half Cover until your next turn.']
    ] };

  K.ranger = { name: 'Ranger', icon: '🏹', sub: 'Hunter',
    res: { name: 'Free Hunter’s Marks', max: sum('2', [5, 9, 13, 17]), short: 'none', note: 'Free casts of Hunter’s Mark come back on a Long Rest.' },
    f: [
      ['Hunters-Mark', '🎯 Hunter’s Mark', 1, 'brown', [
        ['Effect', 'Mark a creature within 90 ft: +1d6 Force on your weapon hits against it (d10 from level 20), and Advantage on Perception and Survival checks to find it. Concentration, up to 1 hour.'],
        ['Move it', 'When the target drops to 0 HP, move the mark to a new creature as a Bonus Action.'],
        ['Cost', 'A free cast (Favored Enemy) or a spell slot.']
      ], { target: 1, marker: 'stopwatch', btns: [minus(1, '🔋 Free cast: spend 1'), onTarget('archery-target', '🎯 Mark the target')] }],
      ['Hunters-Mark-Damage', '🎯 Hunter’s Mark damage', 1, '', [
        ['Extra damage', '[[1d[[6 + 4 * ' + step(20) + ']]]] Force']
      ], { target: 1, deduct: 1 }],
      ['Tireless', '🔋 Tireless', 10, 'blue', [
        ['Effect', 'Gain [[1d8 + ' + WIS + ']] temporary HP. WIS modifier times per Long Rest.'],
        ['Also', 'A Short Rest removes 1 Exhaustion level.']
      ]],
      ['Natures-Veil', '🍂 Nature’s Veil', 14, 'brown', [
        ['Effect', 'You are Invisible until the end of your next turn. WIS modifier times per Long Rest.']
      ], { marker: 'ninja-mask', btns: ['[❌ Visible again](' + SEL + 'statusmarkers|-ninja-mask)'] }],
      ['Colossus-Slayer', '🗡️ Colossus Slayer', 3, '', [
        ['When', 'Once per turn, you hit a creature that is missing any of its HP.'],
        ['Extra damage', '[[1d8]]'],
        ['Or instead: Horde Breaker', 'Once per turn, attack a different creature within 5 ft of your first target with the same weapon.']
      ], { sub: 1, target: 1, deduct: 1 }],
      ['Superior-Hunters-Defense', '🛡️ Superior Hunter’s Defense', 15, 'purple', [
        ['Effect', 'When you take damage, you gain Resistance to it and any other damage of that type until the end of the turn.']
      ], { sub: 1 }]
    ],
    notes: [
      ['1', 'Spellcasting (WIS). Spell save DC ' + dc(WIS) + '. Weapon Mastery.'],
      ['2', 'Deft Explorer (Expertise + 2 languages). Fighting Style.'],
      ['5 / 6', 'Extra Attack. Roving: +10 ft Speed, Climb and Swim Speed equal to Speed.'],
      ['9 / 13', 'Expertise in two more skills. Relentless Hunter: damage can’t break your Concentration on Hunter’s Mark.'],
      ['17 / 18 / 20', 'Precise Hunter: Advantage on attacks against your marked target. Feral Senses: Blindsight 30 ft. Foe Slayer: Hunter’s Mark die becomes d10.'],
      ['Hunter', '3: Hunter’s Lore (know the marked creature’s immunities, resistances, vulnerabilities). 7: Escape the Horde (Opportunity Attacks against you have Disadvantage) or Multiattack Defense. 11: Superior Hunter’s Prey (once per turn, Hunter’s Mark damage also hits another creature within 30 ft).']
    ] };

  K.rogue = { name: 'Rogue', icon: '🗝️', sub: 'Thief', res: null,
    f: [
      ['Sneak-Attack', '🗡️ Sneak Attack', 1, '', [
        ['When', 'Once per turn, a hit with a Finesse or Ranged weapon, if you have Advantage, or an ally is within 5 ft of the target (and you don’t have Disadvantage).'],
        ['Extra damage', '[[ [[ceil(' + L + '/2)]]d6 ]] (weapon’s type)'],
        ['Level 5+', '[⚔️ Cunning Strike options](~Kit-Rogue|Cunning-Strike)']
      ], { target: 1, deduct: 1 }],
      ['Cunning-Action', '🏃 Cunning Action', 2, 'brown', [
        ['Effect', 'Dash, Disengage or Hide as a Bonus Action.'],
        ['Thief 3 — Fast Hands', 'Or a Sleight of Hand check, or the Utilize action, or use a magic item that takes a Magic action.']
      ]],
      ['Steady-Aim', '🔭 Steady Aim', 3, 'brown', [
        ['Requirement', 'You haven’t moved this turn.'],
        ['Effect', 'Advantage on your next attack roll this turn. Your Speed is 0 until the end of the turn.']
      ]],
      ['Cunning-Strike', '⚔️ Cunning Strike', 5, '', [
        ['How', 'When you deal Sneak Attack damage, remove dice to add an effect. Save DC ' + dc(DEX) + '. Two effects from level 11.'],
        ['Poison (1d6)', 'Needs a Poisoner’s Kit. CON save or Poisoned for 1 minute (save again at the end of each of its turns).'],
        ['Trip (1d6)', 'Large or smaller: DEX save or Prone.'],
        ['Withdraw (1d6)', 'Right after the attack, move half your Speed without provoking.'],
        ['Level 14: Daze (2d6)', 'CON save or on its next turn it can only move, or take an action, or a Bonus Action.'],
        ['Level 14: Knock Out (6d6)', 'CON save or Unconscious for 1 minute or until it takes damage (save again at the end of each of its turns).'],
        ['Level 14: Obscure (3d6)', 'DEX save or Blinded until the end of its next turn.'],
        ['Thief 9: Stealth Attack (1d6)', 'If you are Invisible from Hide, this attack doesn’t end it if you end the turn behind Three-Quarters or Total Cover.']
      ], { btns: [onTarget('arrowed', '🛌 Mark Prone'), onTarget('chemical-bolt', '🤢 Mark Poisoned')] }],
      ['Uncanny-Dodge', '🤸 Uncanny Dodge', 5, 'purple', [
        ['Effect', 'When an attacker you can see hits you with an attack roll, halve the damage.']
      ]],
      ['Stroke-of-Luck', '🍀 Stroke of Luck', 20, '', [
        ['Effect', 'Turn a failed D20 Test into a 20. Once per Short or Long Rest.']
      ]]
    ],
    notes: [
      ['1', 'Expertise (2 skills, 2 more at 6). Thieves’ Cant. Weapon Mastery.'],
      ['7', 'Evasion. Reliable Talent: on a check you are proficient in, a d20 of 9 or lower counts as 10.'],
      ['15 / 18', 'Slippery Mind: proficient in WIS and CHA saves. Elusive: no attack roll has Advantage against you unless you are Incapacitated.'],
      ['Thief', '3: Second-Story Work (Climb Speed; jump with DEX). 13: Use Magic Device (ignore class rules on items; extra attunement; scrolls). 17: Thief’s Reflexes (two turns in the first round of combat).']
    ] };

  var FONT = function (n) { return '[+' + n + '](' + SEL + 'bar3_value|+' + n + '!)'; };
  var MAKE = function (lvl, n) { return '[' + lvl + ' (−' + n + ')](' + SEL + 'bar3_value|-' + n + '! statusmarkers|brown)'; };
  var MM = function (name, n, extra) { return '[' + name + ' −' + n + '](' + SEL + 'bar3_value|-' + n + '!' + (extra || '') + ')'; };
  K.sorcerer = { name: 'Sorcerer', icon: '🔮', sub: 'Draconic Sorcery',
    res: { name: 'Sorcery Points', max: L + ' * ' + step(2), short: 'none', note: 'Long Rest refills. Level 5: Sorcerous Restoration on a Short Rest.' },
    f: [
      ['Innate-Sorcery', '⚡ Innate Sorcery', 1, 'brown', [
        ['Effect', 'For 1 minute: +1 to your spell save DC (now [[9 + ' + CHA + ' + ' + PB + ']]) and Advantage on Sorcerer spell attack rolls. Twice per Long Rest.'],
        ['Level 7 — Sorcery Incarnate', 'With no uses left, spend 2 Sorcery Points to use it. While active, you can use up to two Metamagic options on each spell.'],
        ['Level 20', 'Arcane Apotheosis: while it is active, one Metamagic per turn costs no points.']
      ], { marker: 'lightning-helix', btns: [minus(2, '🔋 Sorcery Incarnate: spend 2'), '[⏹️ Ended](' + SEL + 'statusmarkers|-lightning-helix)'] }],
      ['Font-of-Magic', '⛲ Font of Magic', 2, '', [
        ['Slot → points (free)', 'Gain points equal to the slot’s level: ' + [1, 2, 3, 4, 5].map(FONT).join(' ')],
        ['Points → slot (Bonus Action)', MAKE('1st', 2) + ' ' + MAKE('2nd', 3) + ' ' + MAKE('3rd', 5) + ' ' + MAKE('4th', 6) + ' ' + MAKE('5th', 7) + ' — the slot vanishes at your next Long Rest.'],
        ['Points left now', '@{selected|bar3} of @{selected|bar3|max}']
      ], { ba: 1 }],
      ['Metamagic', '🪄 Metamagic', 2, '', [
        ['Careful (1)', 'Up to CHA-modifier creatures automatically succeed on the spell’s save (and take no damage if they’d take half).'],
        ['Distant (1)', 'Double the range, or Touch becomes 30 ft.'],
        ['Empowered (1)', 'Reroll up to CHA-modifier damage dice.'],
        ['Extended (1)', 'Double the duration (max 24 hours); Advantage on Concentration saves for it.'],
        ['Heightened (2)', 'One target has Disadvantage on its saves against the spell.'],
        ['Quickened (2)', 'Casting time of an action becomes a Bonus Action (not if you already cast a level 1+ spell this turn).'],
        ['Seeking (1)', 'Reroll a missed spell attack roll.'],
        ['Subtle (1)', 'No Verbal, Somatic or non-costly Material components.'],
        ['Transmuted (1)', 'Change the damage type to Acid, Cold, Fire, Lightning, Poison or Thunder (from one of those).'],
        ['Twinned (1)', 'A spell that can target one more creature when cast at a higher level gets +1 effective slot level.'],
        ['Spend', MM('1 point', 1) + ' ' + MM('2 points', 2) + ' ' + MM('Quickened', 2, ' statusmarkers|-blue|brown')]
      ]],
      ['Sorcerous-Restoration', '☕ Sorcerous Restoration', 5, '', [
        ['Effect', 'On a Short Rest, regain up to [[floor(' + L + '/2)]] Sorcery Points. Once per Long Rest.']
      ], { btns: ['[🔋 Regain them](' + SEL + 'bar3_value|+' + esc('[[floor(' + L + '/2)]]') + '!)'] }],
      ['Elemental-Affinity', '🔥 Elemental Affinity', 6, '', [
        ['Effect', 'Pick a damage type (Acid, Cold, Fire, Lightning or Poison): Resistance to it, and add +[[' + CHA + ']] to one damage roll of a Sorcerer spell of that type.']
      ], { sub: 1 }],
      ['Dragon-Wings', '🐉 Dragon Wings', 14, 'brown', [
        ['Effect', 'Fly Speed 60 ft for 1 hour or until you dismiss them. Once per Long Rest, or spend 3 Sorcery Points.']
      ], { sub: 1, marker: 'fluffy-wing', btns: [minus(3, '🔋 Spend 3 points'), '[⏹️ Wings away](' + SEL + 'statusmarkers|-fluffy-wing)'] }]
    ],
    notes: [
      ['1', 'Spellcasting (CHA). Spell save DC ' + dc(CHA) + ', spell attack +[[' + CHA + ' + ' + PB + ']].'],
      ['3 (Draconic)', 'Draconic Resilience: +1 HP per Sorcerer level; unarmored AC 10 + DEX + CHA. Draconic Spells always prepared.'],
      ['10 / 17', 'More Metamagic options.'],
      ['18 (Draconic)', 'Dragon Companion: Summon Dragon always prepared; once per Long Rest cast it without a slot, and then it needs no Concentration (1 minute).']
    ] };

  var PACTLVL = '[[{ceil(' + L + '/2),5}kl1]]';
  K.warlock = { name: 'Warlock', icon: '👁️', sub: 'Fiend Patron',
    res: { name: 'Pact slots', max: sum('1', [2, 11, 17]), short: 'all', note: 'Pact Magic slots all come back on a Short or Long Rest.' },
    f: [
      ['Pact-Slot', '🔮 Cast with a Pact slot', 1, '', [
        ['Slot level', PACTLVL + ' (all your Pact slots are this level)'],
        ['Note', 'Mark the spell’s own action with the spell card (step 3) or the Actions menu.']
      ], { spend: 1 }],
      ['Magical-Cunning', '🕯️ Magical Cunning', 2, '', [
        ['Effect', '1-minute rite: regain expended Pact slots, up to half your maximum (round up). Once per Long Rest. Level 20 (Eldritch Master): regain all.']
      ], { btns: ['[🔋 Regain half](' + SEL + 'bar3_value|+' + esc('[[ceil(@{selected|bar3|max}/2)]]') + '!)', full('🔋 Regain all (20)')] }],
      ['Pact-Weapon', '⚔️ Pact of the Blade attack', 1, 'blue', [
        ['Needs', 'The Pact of the Blade invocation.'],
        ['Attack', atk(CHA)],
        ['Damage', '[[?{Weapon damage die|1d8|1d6|1d10|1d12|2d6} + ' + CHA + ']] (weapon’s type, or Necrotic, Psychic or Radiant)']
      ], { target: 1, deduct: 1, used: ' [🟣 Was a reaction](' + SEL + 'statusmarkers|-blue|purple)' }],
      ['Dark-Ones-Blessing', '🔥 Dark One’s Blessing', 3, '', [
        ['When', 'You, or someone within 10 ft of you, reduce an enemy to 0 HP.'],
        ['Effect', 'Gain [[{' + CHA + ' + ' + L + ',1}kh1]] temporary HP.']
      ], { sub: 1 }],
      ['Dark-Ones-Own-Luck', '🍀 Dark One’s Own Luck', 6, '', [
        ['Effect', 'Add [[1d10]] to an ability check or save you just made (once per roll). CHA modifier times per Long Rest.']
      ], { sub: 1 }],
      ['Hurl-Through-Hell', '🌋 Hurl Through Hell', 14, '', [
        ['When', 'Once per turn, you hit a creature with an attack roll.'],
        ['Save', 'CHA save DC ' + dc(CHA) + ' or it vanishes through the lower planes until the end of your next turn, Incapacitated, and takes [[8d10]] Psychic if it isn’t a Fiend.'],
        ['Uses', 'Once per Long Rest, or spend a Pact slot.']
      ], { sub: 1, target: 1, deduct: 1, btns: [minus(1, '🔋 Spend a Pact slot')] }]
    ],
    notes: [
      ['1', 'Pact Magic (CHA). Spell save DC ' + dc(CHA) + '. Eldritch Invocations.'],
      ['9', 'Contact Patron: Contact Other Plane always prepared, one free cast per Long Rest (you auto-succeed on its save).'],
      ['10 (Fiend)', 'Fiendish Resilience: pick a damage type after each rest (not Force) and gain Resistance to it.'],
      ['11+', 'Mystic Arcanum: one free spell each of level 6 (11), 7 (13), 8 (15), 9 (17) per Long Rest.']
    ] };

  K.wizard = { name: 'Wizard', icon: '📘', sub: 'Evoker', res: null,
    f: [
      ['Arcane-Recovery', '📖 Arcane Recovery', 1, '', [
        ['Effect', 'During a Short Rest, recover spell slots with a combined level up to [[ceil(' + L + '/2)]] (none level 6+). Once per Long Rest.']
      ]],
      ['Sculpt-Spells', '🧊 Sculpt Spells', 6, '', [
        ['Effect', 'When you cast an Evocation spell, choose [[1 + ?{Spell level|1}]] creatures you can see: they automatically succeed on its save and take no damage if they’d take half.']
      ], { sub: 1 }],
      ['Empowered-Evocation', '💥 Empowered Evocation', 10, '', [
        ['Effect', 'Add +[[' + INT + ']] to one damage roll of a Wizard Evocation spell.']
      ], { sub: 1 }],
      ['Overchannel', '⚡ Overchannel', 14, '', [
        ['Effect', 'A level 1–5 Wizard damage spell deals maximum damage. The first use per Long Rest is free.'],
        ['Backlash', '[[ [[?{Spell level|1} * (1 + ?{Times used before since your Long Rest|0}) * {?{Times used before since your Long Rest|0},1}kl1]]d12 ]] Necrotic to you (ignores Resistance and Immunity).']
      ], { sub: 1 }]
    ],
    notes: [
      ['1', 'Spellcasting (INT). Spell save DC ' + dc(INT) + ', spell attack +[[' + INT + ' + ' + PB + ']]. Ritual Adept.'],
      ['2', 'Scholar: Expertise in Arcana, History, Investigation, Medicine, Nature or Religion.'],
      ['3 (Evoker)', 'Evocation Savant. Potent Cantrip: a damage cantrip that misses or is saved against still deals half damage.'],
      ['5', 'Memorize Spell: on a Short Rest, swap one prepared spell.'],
      ['18 / 20', 'Spell Mastery: one level 1 and one level 2 spell at will. Signature Spells: two level 3 spells, one free cast each per Short or Long Rest.']
    ] };

  // ---------------- Resolved cards (with the Core Kit) ----------------
  // Features that roll against a creature: kind, the !kitroll keys, rows the resolver replaces, and the save outcomes.
  var KR = {
    'Brutal-Strike': { kind: 'dmg', keys: 'dmg=[[ [[1 + ' + step(17) + ']]d10 ]]:Weapon crit=[[ [[1 + ' + step(17) + ']]d10 ]]:Weapon', drop: ['Extra damage'] },
    'Frenzy': { kind: 'dmg', keys: 'dmg=[[ [[' + RAGE + ']]d6 ]]:Weapon crit=[[ [[' + RAGE + ']]d6 ]]:Weapon', drop: ['Effect'],
      rows: [['Effect', 'The first target you hit with a STR attack this turn takes this extra damage (same type).']] },
    'Divine-Spark': { kind: 'save', keys: 'dc=' + dc(WIS) + ' ab=CON half=1 dmg=' + DS + ':Radiant-or-Necrotic', drop: ['Effect', 'Amount'],
      rows: [['Or heal', 'Instead of the save, the creature regains the amount rolled: use 💚 Heal target.']] },
    'Divine-Strike': { kind: 'dmg', keys: 'dmg=[[ [[1 + ' + step(14) + ']]d8 ]]:Radiant-or-Necrotic crit=[[ [[1 + ' + step(14) + ']]d8 ]]:Radiant-or-Necrotic', drop: ['Extra damage'] },
    'Primal-Strike': { kind: 'dmg', keys: 'dmg=[[ [[1 + ' + step(15) + ']]d8 ]]:Cold-Fire-Lightning-or-Thunder crit=[[ [[1 + ' + step(15) + ']]d8 ]]:Cold-Fire-Lightning-or-Thunder', drop: ['Extra damage'] },
    'Lands-Aid': { kind: 'save', keys: 'dc=' + dc(WIS) + ' ab=CON half=1 area=1 dmg=' + LA + ':Necrotic', drop: ['Harm', 'Help'],
      rows: [['Help', 'One creature of your choice there regains HP equal to the damage rolled: use 💚 Heal target.']] },
    'Martial-Arts': { kind: 'atk', keys: 'atk=' + atk(MAM) + ' dmg=' + MADMG + ':Bludgeoning crit=[[1d' + MAD + ']]:Bludgeoning', drop: ['Attack', 'Damage'] },
    'Flurry-of-Blows': { kind: 'atk', keys: 'atk=' + atk(MAM) + ' dmg=' + MADMG + ':Bludgeoning crit=[[1d' + MAD + ']]:Bludgeoning n=[[2 + ' + step(10) + ']]', drop: ['Strike 1', 'Strike 2', 'Strike 3 (level 10+)'],
      rows: [['Strikes', '2 (3 from level 10): use 🎯 Next for each one.']] },
    'Stunning-Strike': { kind: 'save', keys: 'dc=' + dc(WIS) + ' ab=CON', drop: ['Save', 'On a success'],
      fail: 'Stunned until the start of your next turn.', ok: 'Its Speed is halved and the next attack roll against it before then has Advantage.' },
    'Quivering-Palm': { kind: 'save', keys: 'dc=' + dc(WIS) + ' ab=CON half=1 dmg=[[10d12]]:Force', drop: ['End'],
      rows: [['End', 'When you take the Attack action, give up one attack to end the vibrations.']] },
    'Divine-Smite': { kind: 'dmg', keys: 'dmg=' + SMITE + ':Radiant crit=' + SMITE + ':Radiant', drop: ['Damage'] },
    'Radiant-Strikes': { kind: 'dmg', keys: 'dmg=[[1d8]]:Radiant crit=[[1d8]]:Radiant', drop: ['Effect'], rows: [['Effect', 'Every hit with a melee weapon or Unarmed Strike deals 1d8 extra Radiant.']] },
    'Hunters-Mark-Damage': { kind: 'dmg', keys: 'dmg=[[1d[[6 + 4 * ' + step(20) + ']] ]]:Force crit=[[1d[[6 + 4 * ' + step(20) + ']] ]]:Force', drop: ['Extra damage'] },
    'Colossus-Slayer': { kind: 'dmg', keys: 'dmg=[[1d8]]:Weapon crit=[[1d8]]:Weapon', drop: ['Extra damage'] },
    'Sneak-Attack': { kind: 'dmg', keys: 'dmg=[[ [[ceil(' + L + '/2)]]d6 ]]:Weapon crit=[[ [[ceil(' + L + '/2)]]d6 ]]:Weapon', drop: ['Extra damage'] },
    'Pact-Weapon': { kind: 'atk', keys: 'atk=' + atk(CHA) + ' dmg=[[?{Weapon damage die|1d8|1d6|1d10|1d12|2d6} + ' + CHA + ']]:Weapon crit=[[?{Weapon damage die|1d8|1d6|1d10|1d12|2d6}]]:Weapon', drop: ['Attack', 'Damage'] },
    'Turn-Undead': { kind: 'save', keys: 'dc=' + dc(WIS) + ' ab=WIS area=1', drop: ['Effect', 'Level 5 — Sear Undead'],
      rows: [['Who', 'Each Undead of your choice within 30 ft: use 🎯 Next creature for each.'], ['Level 5 — Sear Undead', 'Each Undead that fails also takes your WIS modifier (min 1) d6 Radiant.']],
      fail: 'Frightened and Incapacitated for 1 minute, moving away from you. Ends early if it takes damage.', ok: 'No effect.' },
    'Abjure-Foes': { kind: 'save', keys: 'dc=' + dc(CHA) + ' ab=WIS area=1', drop: ['Effect'],
      rows: [['Who', 'Up to your CHA modifier (min 1) creatures within 60 ft: use 🎯 Next creature for each.']],
      fail: 'Frightened for 1 minute or until it takes damage. While Frightened, it can only move, or take one action, or one Bonus Action on its turn.', ok: 'No effect.' },
    'Intimidating-Presence': { kind: 'save', keys: 'dc=' + dc(STR) + ' ab=WIS area=1', drop: ['Effect'],
      rows: [['Who', 'Each creature of your choice in a 30-ft Emanation: use 🎯 Next creature for each.']],
      fail: 'Frightened for 1 minute (it repeats the save at the end of each of its turns).', ok: 'No effect.' },
    'Hurl-Through-Hell': { kind: 'save', keys: 'dc=' + dc(CHA) + ' ab=CHA dmg=[[8d10]]:Psychic', drop: ['Save'],
      fail: 'It vanishes through the lower planes until the end of your next turn, Incapacitated, and takes the Psychic damage if it isn’t a Fiend.', ok: 'Nothing happens.' }
  };
  var CKINFO = {};
  KitHooks.cardInfo = KitHooks.cardInfo || {};
  KitHooks.cardInfo['class'] = function (id, tokId) {
    if (!CKINFO[id]) Object.keys(K).forEach(function (k) { build(k); });   // fills CKINFO
    var inf = CKINFO[id], tok = getObj('graphic', tokId);
    if (!inf) return null;
    return { title: inf.title, rows: KitHooks.infoRows ? KitHooks.infoRows(inf.rows, tok) : inf.rows, onFail: inf.onFail, onSave: inf.onSave };
  };

  // ---------------- Build abilities ----------------
  function build(key) {
    var k = K[key], kit = 'Kit-' + k.name, out = [];
    var btn = function (label, id) { return '[' + label + '](~' + kit + '|' + id + ')'; };
    var core = [], sub = [];
    k.f.forEach(function (f) {
      var id = f[0], label = f[1], lvl = f[2], dot = f[3], o = f[5] || {};
      var fl = [['Feature', k.name + (o.sub ? ' — ' + k.sub : '') + ', level ' + lvl + '+']];
      if (o.target) fl.push(['Target', '@{target|token_name}']);
      fl = fl.concat(f[4]);
      if (o.deduct) fl.push(['Apply Damage', DEDUCT]);
      if (o.heal) fl.push(['Apply Healing', HEAL]);
      if (o.healme) fl.push(['Apply Healing', HEALME]);
      if (o.spend) fl.push(['🔋 ' + k.res.name + ' left', '[[@{selected|bar3} - ' + o.spend + ']] of @{selected|bar3|max}']);
      else if (o.refund) fl.push(['🔋 ' + k.res.name + ' left', '[[@{selected|bar3} - ' + o.refund + ']] of @{selected|bar3|max}']);
      if (o.btns) fl.push(['Options', o.btns.join(' ')]);
      var undo = [];
      if (dot) undo.push('-' + dot);
      var undoBar = o.spend ? ' bar3_value|+' + o.spend + '!' : (o.refund ? ' bar3_value|+' + o.refund + '!' : '');
      var used = dot ? DOT[dot] : 'Free';
      if (dot || undoBar) used += ' [↩️ Undo](' + SEL + (dot ? 'statusmarkers|-' + dot : '') + undoBar + ')';
      fl.push(['⏱️ Used', used + (o.used || '')]);
      var act = card(label, fl);
      var set = [];
      if (dot) set.push('statusmarkers|' + dot);
      if (o.marker) set.push('statusmarkers|' + o.marker);
      if (o.spend) set.push('bar3_value|-' + o.spend + '!');
      if (set.length) act += '\n!token-mod --set ' + set.join(' ');
      if (o.cmd) act += '\n' + o.cmd;
      // With the Core Kit: features that roll against a creature send one "!kitroll" line; the resolver posts the card (CKINFO).
      var kr = KR[id];
      if (kr) {
        var drop = {}; (kr.drop || []).concat(['Target', 'Apply Damage']).forEach(function (d) { drop[d] = 1; });
        CKINFO[id] = { title: label, rows: fl.filter(function (x) { return !drop[x[0]]; }).concat(kr.rows || []), onFail: kr.fail, onSave: kr.ok };
        if (typeof KitHooks.resolve === 'function') act = '!kitroll ' + kr.kind + ' @{selected|token_id} @{target|token_id} ' + kr.keys + ' ref=class:' + id + act.slice(act.indexOf('\n') >= 0 ? act.indexOf('\n') : act.length);
      }
      out.push({ name: id, action: act });
      (o.sub ? sub : core).push({ lvl: lvl, b: btn(label + ' (' + lvl + ')', id) });
    });
    var byLvl = function (a, b) { return a.lvl - b.lvl; };
    out.push({ name: 'Notes', action: card('📖 ' + k.name + ' — always-on features', k.notes.map(function (n) { return ['Level ' + n[0], n[1]]; })) });
    var menu = [['Your level', '[[' + L + ']] (from the sheet)'],
      [k.name, core.sort(byLvl).map(function (x) { return x.b; }).join(' ')],
      [k.sub, sub.length ? sub.sort(byLvl).map(function (x) { return x.b; }).join(' ') : 'All always-on: see ' + btn('📖 Always-on features', 'Notes')],
      ['More', btn('📖 Always-on features', 'Notes') + (k.res ? ' ' + btn('🔧 Setup & rests', 'Setup') : '')]];
    if (k.res) {
      var mx = esc('[[' + k.res.max + ']]');
      var shortBtn = k.res.short === 'one' ? plus(1, '☕ Short Rest (+1)') : (k.res.short === 'all' ? full('☕ Short Rest (refill)') : '');
      out.push({ name: 'Setup', action: card('🔧 ' + k.name + ' — ' + k.res.name, [
        ['Bar 3', 'Holds your ' + k.res.name + '. At your level: [[' + k.res.max + ']].'],
        ['Now', '@{selected|bar3} of @{selected|bar3|max}'],
        ['Set up', '[🔧 Fill bar 3 for my level](' + SEL + 'bar3_max|' + mx + ' bar3_value|' + mx + ')'],
        ['Rests', full('🛏️ Long Rest (refill)') + (shortBtn ? ' ' + shortBtn : '')],
        ['Rule', k.res.note],
        ['Tip', 'Redo the setup each time you level up.']
      ]) });
      menu.splice(1, 0, ['🔋 ' + k.res.name, '@{selected|bar3} of @{selected|bar3|max}']);
    }
    out.push({ name: 'Menu', action: card(k.icon + ' ' + k.name + ' Kit', menu.concat([['Tip', 'Select your token first. (N) = level needed.']])) });
    return out;
  }

  // ---------------- Installer ----------------
  function install(keys, playerid) {
    var report = [];
    keys.forEach(function (key) {
      var name = 'Kit-' + K[key].name;
      var ch = findObjs({ _type: 'character', name: name })[0];
      if (!ch) ch = createObj('character', { name: name, controlledby: 'all', inplayerjournals: 'all' });
      var made = 0, updated = 0, list = build(key);
      list.forEach(function (a) {
        var ex = findObjs({ _type: 'ability', _characterid: ch.id, name: a.name })[0];
        if (ex) { if (ex.get('action') !== a.action) { ex.set('action', a.action); updated++; } }
        else { createObj('ability', { characterid: ch.id, name: a.name, action: a.action, istokenaction: false }); made++; }
      });
      report.push(K[key].name + ' ' + list.length + ' (' + made + ' new, ' + updated + ' updated)');
    });
    var mac = findObjs({ _type: 'macro', name: 'Class-Kits' })[0];
    // Shown as a token-action button on every token. The script answers with the kit list (personal kits for multiclass characters).
    if (mac) mac.set({ action: '!classkit kits', istokenaction: true, visibleto: 'all' });
    else createObj('macro', { playerid: playerid, name: 'Class-Kits', action: '!classkit kits', visibleto: 'all', istokenaction: true });
    var n = 0; Object.keys(levels()).forEach(function (cid) { if (getObj('character', cid)) { syncPersonal(cid); n++; } });
    sendChat('Class Kits', '/w gm &{template:default} {{name=📚 Class Kits installed}} {{Done=' + report.join('<br>') + '}}' + (n ? ' {{Multiclass=' + n + ' character(s) with class levels updated}}' : '') + ' {{Open=Click Class-Kits on a token}}');
  }

  // ---------------- Multiclass: class levels per character ----------------
  // The 2024 sheet only exposes total level, so a character can store levels per class (state.ClassKit.levels).
  // For each of those classes the kit keeps personal copies of its abilities, named <ability>-<character id>,
  // with the class level written in instead of @{selected|level}. The Core Kit reads the same levels.
  function levels() { state.ClassKit = state.ClassKit || {}; state.ClassKit.levels = state.ClassKit.levels || {}; return state.ClassKit.levels; }
  function syncPersonal(cid) {
    var lv = levels()[cid] || {};
    Object.keys(K).forEach(function (key) {
      var kit = 'Kit-' + K[key].name, ch = findObjs({ _type: 'character', name: kit })[0];
      if (!ch) return;
      var mine = findObjs({ _type: 'ability', _characterid: ch.id }).filter(function (a) { return a.get('name').slice(-cid.length - 1) === '-' + cid; });
      if (!lv[key]) { mine.forEach(function (a) { a.remove(); }); return; }
      var list = build(key), names = list.map(function (a) { return a.name; }), want = {};
      list.forEach(function (a) {
        var act = a.action.split(L).join(String(lv[key])).replace('(from the sheet)', '(your ' + K[key].name + ' level)');
        names.forEach(function (nm) { act = act.split('(~' + kit + '|' + nm + ')').join('(~' + kit + '|' + nm + '-' + cid + ')'); });
        want[a.name + '-' + cid] = act;
      });
      mine.forEach(function (a) { if (!want[a.get('name')]) a.remove(); });
      Object.keys(want).forEach(function (nm) {
        var ex = findObjs({ _type: 'ability', _characterid: ch.id, name: nm })[0];
        if (ex) { if (ex.get('action') !== want[nm]) ex.set('action', want[nm]); }
        else createObj('ability', { characterid: ch.id, name: nm, action: want[nm], istokenaction: false });
      });
    });
  }
  function canEdit(playerid, ch) {
    if (playerIsGM(playerid)) return true;
    var cb = (ch.get('controlledby') || '').split(',');
    return cb.indexOf('all') !== -1 || cb.indexOf(playerid) !== -1;
  }
  function whisperTo(msg) { return playerIsGM(msg.playerid) ? 'gm' : '"' + (getObj('player', msg.playerid).get('_displayname') || msg.who).replace(/"/g, '') + '"'; }
  function reply(msg, text) { sendChat('Class Kits', '/w ' + whisperTo(msg) + ' ' + text, null, { noarchive: true }); }
  function charFromSelected(msg) {
    var s = (msg.selected || [])[0], t = s && getObj('graphic', s._id);
    return t && t.get('represents') ? getObj('character', t.get('represents')) : null;
  }
  function installed() { return Object.keys(K).filter(function (key) { return findObjs({ _type: 'character', name: 'Kit-' + K[key].name }).length; }); }
  function showKits(msg, ch) {
    var lv = ch ? (levels()[ch.id] || {}) : {}, mine = Object.keys(lv).filter(function (k) { return K[k]; });
    var f = [];
    if (mine.length) f.push(['Your classes', mine.map(function (key) { return '[' + K[key].icon + ' ' + K[key].name + ' ' + lv[key] + '](~Kit-' + K[key].name + '|Menu-' + ch.id + ')'; }).join(' ')]);
    f.push([mine.length ? 'All kits' : 'Kits', installed().map(function (key) { return '[' + K[key].icon + ' ' + K[key].name + '](~Kit-' + K[key].name + '|Menu)'; }).join(' ')]);
    if (ch) f.push(['Multiclass', (mine.length ? mine.map(function (k) { return K[k].name + ' ' + lv[k]; }).join(' / ') + ' ' : 'Kits use your total level. ') + '[⚙️ Set class levels](!classkit levels ' + ch.id + ' &#63;{Class levels, for example monk 3 sorcerer 2 &#40;or clear&#41;&#125;)']);
    else f.push(['Tip', 'Select your token first.']);
    reply(msg, card('📚 Class Kits' + (ch ? ' — ' + ch.get('name') : ''), f));
  }

  // For the Core Kit's Bonus Actions card: [row label, buttons] per class, with the class's Bonus Action features up to its level.
  // Uses stored class levels if set, otherwise the first class name found in clsText with the whole character level.
  KitHooks.classBonus = function (cid, level, clsText) {
    var lv = levels()[cid] || {}, mine = {}, personal = false;
    Object.keys(lv).forEach(function (k) { if (K[k]) { mine[k] = lv[k]; personal = true; } });
    if (!personal) {
      var w = String(clsText || '').toLowerCase().match(/[a-z]+/g) || [];
      for (var i = 0; i < w.length; i++) if (K[w[i]]) { mine[w[i]] = Math.max(1, Math.min(20, parseInt(level, 10) || 1)); break; }
    }
    return Object.keys(mine).map(function (key) {
      var k = K[key], kit = 'Kit-' + k.name, n = mine[key], core = [], sub = [];
      if (!findObjs({ _type: 'character', name: kit }).length) return [k.icon + ' ' + k.name + ' ' + n, 'Kit not installed (GM: !classkit install ' + key + ').'];
      k.f.forEach(function (f) {
        var o = f[5] || {};
        if (f[2] > n || (f[3] !== 'brown' && !o.ba)) return;
        (o.sub ? sub : core).push('[' + f[1] + '](~' + kit + '|' + f[0] + (personal ? '-' + cid : '') + ')');
      });
      var t = core.length ? core.join(' ') : 'None at this level.';
      if (sub.length) t += '<br><i>' + k.sub + ':</i> ' + sub.join(' ');
      return [k.icon + ' ' + k.name + ' ' + n, t];
    });
  };

  // Registers this kit for !kits (see the shared block below).
  var KIT_KEY = 'class';
  KitHooks.kits = KitHooks.kits || {};
  KitHooks.kits[KIT_KEY] = { install: function (pid) { install(Object.keys(K), pid); } };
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
    if (msg.type !== 'api' || !/^!classkit(\s|$)/.test(msg.content)) return;
    var parts = msg.content.split(/\s+/);
    if (parts[1] === 'kits') { showKits(msg, charFromSelected(msg)); return; }
    if (parts[1] === 'levels') {
      var c = getObj('character', parts[2] || '');
      if (!c) { reply(msg, 'Character not found.'); return; }
      if (!canEdit(msg.playerid, c)) { reply(msg, 'You can only set class levels for characters you control.'); return; }
      var rest = parts.slice(3).join(' ').toLowerCase(), lv = {}, bad = [];
      if (!/^\s*(clear|none)?\s*$/.test(rest)) {
        var re = /([a-z]+)\s*(\d+)/g, m;
        while ((m = re.exec(rest))) { if (K[m[1]] && +m[2] >= 1 && +m[2] <= 20) lv[m[1]] = +m[2]; else bad.push(m[0]); }
        if (!Object.keys(lv).length) { reply(msg, 'Write class levels like <b>monk 3 sorcerer 2</b>, or <b>clear</b>. Classes: ' + Object.keys(K).join(', ')); return; }
      }
      if (Object.keys(lv).length) levels()[c.id] = lv; else delete levels()[c.id];
      syncPersonal(c.id);
      if (bad.length) reply(msg, 'Ignored: ' + bad.join(', ') + ' (unknown class or level outside 1-20).');
      showKits(msg, c);
      return;
    }
    if (!playerIsGM(msg.playerid)) return;
    var args = msg.content.toLowerCase().split(/\s+/).slice(1);
    if (args[0] === 'install') {
      var keys = args.slice(1);
      if (!keys.length || keys.indexOf('all') !== -1) keys = Object.keys(K);
      var bad = keys.filter(function (k) { return !K[k]; });
      if (bad.length) { sendChat('Class Kits', '/w gm Unknown class: ' + bad.join(', ') + '. Classes: ' + Object.keys(K).join(', ')); return; }
      install(keys, msg.playerid);
    } else {
      sendChat('Class Kits', '/w gm Type <b>!classkit install all</b> or e.g. <b>!classkit install monk sorcerer</b>. Classes: ' + Object.keys(K).join(', '));
    }
  });

  log('Class Kits ready (' + Object.keys(K).length + ' classes). Type !classkit install all');
});
