// Spell Kit — D&D 5e (2024 rules) spell cards and per-character spellbooks for Roll20
// Paste into any game's Mod Scripts, then type in chat (GM):  !spellkit install
// Creates a character "Spell-Kit" (all players can use it) holding one ability per spell, built from four
// templates (spell attack, saving throw, healing, buff/utility), plus a "Spellbook" token button on every token.
// Spellbooks: select a token, click Spellbook. Add spells by name; names not in the kit can link a game's
// own campaign macros (start with # to force that). Books are stored in the script's state, not on sheets.
// Reads @{selected|spell_attack_bonus}, spell_save_dc, pb and level (D&D 5E 2024 sheet).
// Needs TokenMod for the dots, concentration marker, light and HP buttons.
// Version 1.1.1
//
// This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of
// the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the
// Creative Commons Attribution 4.0 International License, available at
// https://creativecommons.org/licenses/by/4.0/legalcode.

var KitHooks = KitHooks || {}; // shared by the Core, Class and Spell Kits (each adds its own functions)
on('ready', function () {
  'use strict';
  var KIT = 'Spell-Kit';
  var L = '@{selected|level}';
  var SA = '@{selected|spell_attack_bonus}', DC = '@{selected|spell_save_dc}', MOD = '(@{selected|spell_save_dc} - 8 - @{selected|pb})';  // the sheet's spellcasting_ability reads "3+" and rolls as 0
  var ROLL = '?{Roll Type|Normal,1d20|Advantage,2d20kh1|Disadvantage,2d20kl1}';
  var SEL = '!token-mod --ignore-selected --ids @{selected|token_id} --set ';
  var SHEETNOTE = ' <i>(a sheet-linked HP bar won’t change: add it on the sheet)</i>';
  var DEDUCT = '[💥 Deduct HP](!token-mod --ignore-selected --ids @{target|token_id} --set bar1_value|-&#91;&#91;floor&#40;&#63;{Damage Dealt&#124;0&#125;*&#63;{Modifier&#124;Normal,1&#124;Resistance,0.5&#124;Vulnerability,2&#124;Immunity,0&#125;&#41;&#93;&#93;)';
  var DEDUCT_BTN = '[💥 Deduct HP](!token-mod --ignore-selected --ids &#64;{target|token_id} --set bar1_value|-&#91;&#91;floor&#40;&#63;{Damage Dealt&#124;0&#125;*&#63;{Modifier&#124;Normal,1&#124;Half — saved,0.5&#124;Resistance,0.5&#124;Vulnerability,2&#124;Immunity,0&#125;&#41;&#93;&#93;)';
  var HEAL = '[💚 Heal target](!token-mod --ignore-selected --ids &#64;{target|token_id} --set bar1_value|+&#91;&#91;&#63;{Healing&#124;0&#125;&#93;&#93;!)' + SHEETNOTE;
  var DOT = { A: ['blue', '🔵 Action'], B: ['brown', '🟤 Bonus Action'], R: ['purple', '🟣 Reaction'], M: ['', 'Longer casting time (no dot)'] };
  var CASTNAME = { A: 'Action', B: 'Bonus Action', R: 'Reaction', M: '1 minute or more' };
  var CLS = { Bd: 'Bard', Cl: 'Cleric', Dr: 'Druid', Pa: 'Paladin', Ra: 'Ranger', So: 'Sorcerer', Wa: 'Warlock', Wi: 'Wizard' };
  var LIGHTON = 'emits_bright_light|yes bright_light_distance|20 emits_low_light|yes low_light_distance|20 light_color|#fff2b3';
  var LIGHTOFF = 'emits_bright_light|no emits_low_light|no bright_light_distance|0 low_light_distance|0 light_color|transparent';

  function step(t) { return '{floor(' + L + '/' + t + '),1}kl1'; }
  var TIER = '(1 + ' + step(5) + ' + ' + step(11) + ' + ' + step(17) + ')';      // cantrip multiplier
  function card(title, fields) {
    return '/w gm &{template:default} {{name=' + title + '}} ' +
      fields.map(function (f) { return '{{' + f[0] + '=' + f[1] + '}}'; }).join(' ').replace(/\]\]\]\]/g, ']] ]]');
  }
  function slotQ(lvl) { var o = []; for (var i = lvl; i <= 9; i++) o.push(i); return '?{Spell slot level|' + o.join('|') + '}'; }
  // dice('3d6', '1d6', 1) -> inline roll that scales with slot (leveled) or character level (cantrip)
  function dice(base, up, lvl, extra) {
    var m = /^(\d+)d(\d+)$/.exec(base), n = m[1], d = m[2], count;
    if (lvl === 0) count = n + ' * ' + TIER;
    else if (up) count = n + ' + ' + /^(\d+)/.exec(up)[1] + ' * (' + slotQ(lvl) + ' - ' + lvl + ')';
    else count = n;
    return '[[ [[' + count + ']]d' + d + (extra ? ' + ' + extra : '') + ' ]]';
  }

  // ---------------- Spell data ----------------
  // [name, level, cast A/B/R/M, kind atk/save/auto/heal/buff, classes, options]
  // options: range, area, dur, conc, dmg, type, up (dice per slot above), save, half, effect, upText, rows, rowLabel,
  //          mod (add spellcasting modifier to damage), light, trigger, target
  var S = [
    // Cantrips
    ['Acid Splash', 0, 'A', 'save', 'So Wi', { range: '60 ft', area: '5-ft-radius Sphere', save: 'DEX', dmg: '1d6', type: 'Acid', half: 0 }],
    ['Chill Touch', 0, 'A', 'atk', 'So Wa Wi', { range: 'Touch (melee spell attack)', dmg: '1d10', type: 'Necrotic', effect: 'The target can’t regain HP until the end of your next turn.' }],
    ['Eldritch Blast', 0, 'A', 'atk', 'Wa', { range: '120 ft', dmg: '1d10', type: 'Force', beams: 1, effect: 'Beams: [[' + TIER + ']]. Each beam is its own attack; aim them at one or several targets.' }],
    ['Fire Bolt', 0, 'A', 'atk', 'So Wi', { range: '120 ft', dmg: '1d10', type: 'Fire', effect: 'A flammable object that isn’t worn or carried catches fire.' }],
    ['Guidance', 0, 'A', 'buff', 'Cl Dr', { range: 'Touch', dur: '1 minute', conc: 1, effect: 'Choose a skill. The willing creature adds 1d4 to ability checks using that skill.' }],
    ['Light', 0, 'A', 'buff', 'Bd Cl So Wi', { range: 'Touch', dur: '1 hour', light: 1, effect: 'An object sheds Bright Light 20 ft and Dim Light 20 ft more. (This card lights your token.)' }],
    ['Mage Hand', 0, 'A', 'buff', 'Bd So Wa Wi', { range: '30 ft', dur: '1 minute', effect: 'A spectral hand within range can manipulate objects, open doors or carry up to 10 lb. Magic action to control it. Can’t attack or activate magic items.' }],
    ['Minor Illusion', 0, 'A', 'buff', 'Bd So Wa Wi', { range: '30 ft', dur: '1 minute', effect: 'A sound, or an image of an object no larger than a 5-ft cube. A creature can study it with an Investigation check against your DC [[' + DC + ']] to see through it.' }],
    ['Poison Spray', 0, 'A', 'atk', 'Dr So Wa Wi', { range: '30 ft', dmg: '1d12', type: 'Poison' }],
    ['Prestidigitation', 0, 'A', 'buff', 'Bd So Wa Wi', { range: '10 ft', dur: 'Up to 1 hour', effect: 'A minor trick: a harmless sensory effect, light or snuff a small flame, clean or soil an object, chill/warm/flavor food, a small mark or a trinket illusion.' }],
    ['Produce Flame', 0, 'B', 'atk', 'Dr', { range: '60 ft (hurled)', dmg: '1d8', type: 'Fire', light: 1, effect: 'A flame in your hand sheds Bright Light 20 ft + Dim 20 ft for 10 minutes. Hurling it is a Magic action (ranged spell attack), which ends the spell.', extraBtn: '[🔵 Hurled it (Magic action)](' + SEL + 'statusmarkers|blue)' }],
    ['Ray of Frost', 0, 'A', 'atk', 'So Wi', { range: '60 ft', dmg: '1d8', type: 'Cold', effect: 'Its Speed drops by 10 ft until the start of your next turn.' }],
    ['Resistance', 0, 'A', 'buff', 'Cl Dr', { range: 'Touch', dur: '1 minute', conc: 1, effect: 'Choose a damage type. Once per turn, when the creature takes that damage, it reduces the damage by 1d4.' }],
    ['Sacred Flame', 0, 'A', 'save', 'Cl', { range: '60 ft', save: 'DEX', dmg: '1d8', type: 'Radiant', half: 0, effect: 'The target gains no benefit from Half or Three-Quarters Cover.' }],
    ['Shillelagh', 0, 'B', 'buff', 'Dr', { range: 'Self', dur: '1 minute', effect: 'Your Club or Quarterstaff uses your spellcasting ability (+[[' + MOD + ']]) for attack and damage rolls, its damage die becomes d8 (d10 at level 5, d12 at 11, 2d6 at 17), and it can deal Force damage.' }],
    ['Shocking Grasp', 0, 'A', 'atk', 'So Wi', { range: 'Touch (melee spell attack)', dmg: '1d8', type: 'Lightning', effect: 'The target can’t make Opportunity Attacks until the start of its next turn.' }],
    ['Spare the Dying', 0, 'A', 'buff', 'Cl Dr', { range: '15 ft (30 at level 5, 60 at 11, 120 at 17)', effect: 'A creature with 0 HP becomes Stable.' }],
    ['Thaumaturgy', 0, 'A', 'buff', 'Cl', { range: '30 ft', dur: 'Up to 1 minute', effect: 'A minor wonder: booming voice, flickering flames, tremors, a sound, doors flying open, or altered eyes.' }],
    ['Druidcraft', 0, 'A', 'buff', 'Dr', { range: '30 ft', effect: 'A small nature effect: predict the weather, make a flower bloom, a harmless sensory effect, or light/snuff a small flame.' }],
    ['Vicious Mockery', 0, 'A', 'save', 'Bd', { range: '60 ft', save: 'WIS', dmg: '1d6', type: 'Psychic', half: 0, effect: 'On a failed save it also has Disadvantage on its next attack roll before the end of its next turn.' }],

    // Level 1
    ['Bless', 1, 'A', 'buff', 'Cl Pa', { range: '30 ft', dur: '1 minute', conc: 1, effect: 'Up to 3 creatures add 1d4 to attack rolls and saving throws.', upText: '+1 creature per slot level above 1.' }],
    ['Burning Hands', 1, 'A', 'save', 'So Wi', { area: '15-ft Cone', save: 'DEX', dmg: '3d6', up: '1d6', type: 'Fire', half: 1, effect: 'Unattended flammable objects catch fire.' }],
    ['Charm Person', 1, 'A', 'save', 'Bd Dr So Wa Wi', { range: '30 ft', save: 'WIS', dur: '1 hour', effect: 'A Humanoid is Charmed until the spell ends or you or your allies damage it. It has Advantage on the save if you’re fighting it. It knows it was charmed afterwards.', upText: '+1 creature per slot level above 1.' }],
    ['Command', 1, 'A', 'save', 'Bd Cl Pa', { range: '60 ft', save: 'WIS', effect: 'On a fail it follows a one-word command on its next turn: Approach, Drop, Flee, Grovel or Halt.', upText: '+1 creature per slot level above 1.' }],
    ['Cure Wounds', 1, 'A', 'heal', 'Bd Cl Dr Pa Ra', { range: 'Touch', dmg: '2d8', up: '2d8' }],
    ['Detect Magic', 1, 'A', 'buff', 'Bd Cl Dr Pa Ra So Wi', { range: 'Self (30 ft)', dur: '10 minutes', conc: 1, effect: 'Sense magic within 30 ft; use an action to see a faint aura around magic things and learn their school. Can be a Ritual.' }],
    ['Faerie Fire', 1, 'A', 'save', 'Bd Dr', { range: '60 ft', area: '20-ft Cube', save: 'DEX', dur: '1 minute', conc: 1, effect: 'On a fail it sheds Dim Light 10 ft, can’t benefit from Invisible, and attack rolls against it have Advantage.' }],
    ['Guiding Bolt', 1, 'A', 'atk', 'Cl', { range: '120 ft', dmg: '4d6', up: '1d6', type: 'Radiant', effect: 'On a hit, the next attack roll against the target before the end of your next turn has Advantage.' }],
    ['Healing Word', 1, 'B', 'heal', 'Bd Cl Dr', { range: '60 ft', dmg: '2d4', up: '2d4' }],
    ['Hellish Rebuke', 1, 'R', 'save', 'Wa', { range: '60 ft', trigger: 'A creature you can see damages you.', save: 'DEX', dmg: '2d10', up: '1d10', type: 'Fire', half: 1 }],
    ['Heroism', 1, 'A', 'buff', 'Bd Pa', { range: 'Touch', dur: '1 minute', conc: 1, effect: 'The creature is immune to Frightened and gains [[' + MOD + ']] temporary HP at the start of each of its turns.', upText: '+1 creature per slot level above 1.' }],
    ['Hunters Mark', 1, 'B', 'buff', 'Ra', { name: 'Hunter’s Mark', range: '90 ft', dur: '1 hour', conc: 1, effect: 'Your weapon hits against the target deal [[1d6]] extra Force damage, and you have Advantage on Perception and Survival checks to find it. If it drops to 0 HP, move the mark as a Bonus Action.' }],
    ['Inflict Wounds', 1, 'A', 'save', 'Cl', { range: 'Touch', save: 'CON', dmg: '2d10', up: '1d10', type: 'Necrotic', half: 1 }],
    ['Mage Armor', 1, 'A', 'buff', 'So Wi', { range: 'Touch', dur: '8 hours', effect: 'A creature not wearing armor has a base AC of 13 + its DEX modifier.' }],
    ['Magic Missile', 1, 'A', 'auto', 'So Wi', { range: '120 ft', dmg: '1d4', type: 'Force', rows: 4, rowLabel: 'Dart', effect: 'Darts: 3 + 1 per slot level above 1 (= [[2 + ' + slotQ(1) + ']]). Every dart hits; spread them as you like. Rows past your dart count don’t count.' }],
    ['Shield', 1, 'R', 'buff', 'So Wi', { trigger: 'You are hit by an attack roll or targeted by Magic Missile.', dur: 'Until the start of your next turn', effect: '+5 AC, including against the triggering attack, and no damage from Magic Missile.' }],
    ['Shield of Faith', 1, 'B', 'buff', 'Cl Pa', { range: '60 ft', dur: '10 minutes', conc: 1, effect: 'A creature gains +2 AC.' }],
    ['Sleep', 1, 'A', 'save', 'Bd So Wi', { range: '60 ft', area: '5-ft-radius Sphere', save: 'WIS', dur: '1 minute', conc: 1, effect: 'On a fail it is Incapacitated until the end of its next turn, then repeats the save; a second fail makes it Unconscious for the duration (ends if it takes damage or someone uses an action to wake it). Creatures immune to Exhaustion or that don’t sleep succeed automatically.' }],
    ['Thunderwave', 1, 'A', 'save', 'Bd Dr So Wi', { area: '15-ft Cube from you', save: 'CON', dmg: '2d8', up: '1d8', type: 'Thunder', half: 1, effect: 'On a fail it is also pushed 10 ft away. The boom is audible 300 ft away.' }],
    ['Entangle', 1, 'A', 'save', 'Dr Ra', { range: '90 ft', area: '20-ft Square', save: 'STR', dur: '1 minute', conc: 1, effect: 'The area is Difficult Terrain. On a fail a creature is Restrained; it can use an action to make a STR (Athletics) check against your DC to escape.' }],
    ['Chromatic Orb', 1, 'A', 'atk', 'So Wi', { range: '90 ft', dmg: '3d8', up: '1d8', type: '(Acid, Cold, Fire, Lightning, Poison or Thunder — your choice)', effect: 'If two or more d8s show the same number, the orb can leap to another creature within 30 ft (new attack roll), up to once per slot level.' }],
    ['Feather Fall', 1, 'R', 'buff', 'Bd So Wi', { range: '60 ft', trigger: 'You or a creature within 60 ft falls.', dur: '1 minute', effect: 'Up to 5 falling creatures descend 60 ft per round and take no falling damage.' }],
    ['Fog Cloud', 1, 'A', 'buff', 'Dr Ra So Wi', { range: '120 ft', dur: '1 hour', conc: 1, effect: 'A 20-ft-radius Sphere of fog is Heavily Obscured.', upText: '+20 ft radius per slot level above 1.' }],
    ['Sanctuary', 1, 'B', 'buff', 'Cl', { range: '30 ft', dur: '1 minute', effect: 'Anyone targeting the creature with an attack or harmful spell makes a WIS save (DC [[' + DC + ']]) or must pick a new target. Ends if the warded creature attacks, deals damage or casts a spell on an enemy.' }],
    ['Protection from Evil and Good', 1, 'A', 'buff', 'Cl Pa Wa Wi', { range: 'Touch', dur: '10 minutes', conc: 1, effect: 'Against Aberrations, Celestials, Elementals, Fey, Fiends and Undead: their attacks have Disadvantage, and the creature can’t be Charmed, Frightened or possessed by them.' }],

    // Level 2
    ['Aid', 2, 'A', 'buff', 'Bd Cl Dr Pa Ra', { range: '30 ft', dur: '8 hours', effect: 'Up to 3 creatures increase their HP maximum and current HP by [[5 * (' + slotQ(2) + ' - 1)]].' }],
    ['Blur', 2, 'A', 'buff', 'So Wi', { range: 'Self', dur: '1 minute', conc: 1, effect: 'Attack rolls against you have Disadvantage (not from attackers that don’t rely on sight).' }],
    ['Darkness', 2, 'A', 'buff', 'So Wa Wi', { range: '60 ft', dur: '10 minutes', conc: 1, effect: 'A 15-ft-radius Sphere of magical darkness. Darkvision can’t see through it, and nonmagical light can’t light it.' }],
    ['Hold Person', 2, 'A', 'save', 'Bd Cl Dr So Wa Wi', { range: '60 ft', save: 'WIS', dur: '1 minute', conc: 1, effect: 'A Humanoid is Paralyzed. It repeats the save at the end of each of its turns.', upText: '+1 creature per slot level above 2.' }],
    ['Invisibility', 2, 'A', 'buff', 'Bd So Wa Wi', { range: 'Touch', dur: '1 hour', conc: 1, effect: 'The creature is Invisible until it makes an attack roll, deals damage or casts a spell.', upText: '+1 creature per slot level above 2.' }],
    ['Lesser Restoration', 2, 'B', 'buff', 'Bd Cl Dr Pa Ra', { range: 'Touch', effect: 'End one condition on the creature: Blinded, Deafened, Paralyzed or Poisoned.' }],
    ['Mirror Image', 2, 'A', 'buff', 'So Wa Wi', { range: 'Self', dur: '1 minute', effect: 'Three illusory duplicates. When an attack would hit you, roll a d6 for each duplicate left: on any 3+, a duplicate is hit and destroyed instead.' }],
    ['Misty Step', 2, 'B', 'buff', 'So Wa Wi', { range: 'Self', effect: 'Teleport up to 30 ft to an unoccupied space you can see.' }],
    ['Moonbeam', 2, 'A', 'save', 'Dr', { range: '120 ft', area: '5-ft-radius, 40-ft-high Cylinder', save: 'CON', dmg: '2d10', up: '1d10', type: 'Radiant', half: 1, dur: '1 minute', conc: 1, effect: 'Damage when a creature enters the beam or starts its turn there (once per turn); shapechangers have Disadvantage. Bonus Action: move the beam up to 60 ft.' }],
    ['Scorching Ray', 2, 'A', 'atk', 'So Wi', { range: '120 ft', dmg: '2d6', type: 'Fire', rows: 4, rowLabel: 'Ray', effect: 'Rays: 3 + 1 per slot level above 2 (= [[1 + ' + slotQ(2) + ']]). Each is its own attack. Rows past your ray count don’t count.' }],
    ['Shatter', 2, 'A', 'save', 'Bd So Wa Wi', { range: '60 ft', area: '10-ft-radius Sphere', save: 'CON', dmg: '3d8', up: '1d8', type: 'Thunder', half: 1, effect: 'Constructs have Disadvantage on the save. Unattended nonmagical objects take the damage too.' }],
    ['Spiritual Weapon', 2, 'B', 'atk', 'Cl', { range: '60 ft (melee spell attack)', dmg: '1d8', up: '1d8', type: 'Force', mod: 1, dur: '1 minute', conc: 1, effect: 'On later turns, a Bonus Action moves the weapon up to 20 ft and attacks again (use this card again).' }],
    ['Web', 2, 'A', 'save', 'So Wi', { range: '60 ft', area: '20-ft Cube', save: 'DEX', dur: '1 hour', conc: 1, effect: 'Difficult Terrain and Lightly Obscured. On a fail (or entering it) a creature is Restrained; it can use an action for a STR (Athletics) check against your DC to escape. Fire burns away 5-ft cubes.' }],
    ['Flaming Sphere', 2, 'A', 'save', 'Dr Wi', { range: '60 ft', save: 'DEX', dmg: '2d6', up: '1d6', type: 'Fire', half: 1, dur: '1 minute', conc: 1, effect: 'A creature ending its turn within 5 ft of the sphere makes the save. Bonus Action: move it up to 30 ft; ramming a creature forces the save.' }],
    ['Enhance Ability', 2, 'A', 'buff', 'Bd Cl Dr Ra So Wi', { range: 'Touch', dur: '1 hour', conc: 1, effect: 'Choose an ability: the creature has Advantage on ability checks using it.', upText: '+1 creature per slot level above 2.' }],
    ['Silence', 2, 'A', 'buff', 'Bd Cl Ra', { range: '120 ft', dur: '10 minutes', conc: 1, effect: 'A 20-ft-radius Sphere: no sound, creatures inside are Deafened and immune to Thunder damage, and spells with Verbal components can’t be cast there. Can be a Ritual.' }],

    // Level 3
    ['Counterspell', 3, 'R', 'save', 'So Wa Wi', { range: '60 ft', trigger: 'You see a creature within 60 ft casting a spell.', save: 'CON', effect: 'On a fail the spell dissipates with no effect and the action used to cast it is wasted (a slot isn’t expended).' }],
    ['Dispel Magic', 3, 'A', 'buff', 'Bd Cl Dr Pa Ra So Wa Wi', { range: '120 ft', effect: 'End spells of level 3 or lower on one creature, object or effect. For each higher-level spell, make a spellcasting ability check against DC 10 + its level: [[1d20 + ' + MOD + ']].', upText: 'Automatically ends spells of a level up to the slot used.' }],
    ['Fireball', 3, 'A', 'save', 'So Wi', { range: '150 ft', area: '20-ft-radius Sphere', save: 'DEX', dmg: '8d6', up: '1d6', type: 'Fire', half: 1, effect: 'Unattended flammable objects catch fire.' }],
    ['Fly', 3, 'A', 'buff', 'So Wa Wi', { range: 'Touch', dur: '10 minutes', conc: 1, effect: 'The creature gains a Fly Speed of 60 ft and can hover.', upText: '+1 creature per slot level above 3.' }],
    ['Haste', 3, 'A', 'buff', 'So Wi', { range: '30 ft', dur: '1 minute', conc: 1, effect: '+2 AC, Advantage on DEX saves, Speed doubled, and one extra action each turn (Attack with one attack only, Dash, Disengage, Hide or Utilize). When it ends, the creature can’t move or act until after its next turn.' }],
    ['Hypnotic Pattern', 3, 'A', 'save', 'Bd So Wa Wi', { range: '120 ft', area: '30-ft Cube', save: 'WIS', dur: '1 minute', conc: 1, effect: 'On a fail it is Charmed, Incapacitated and has Speed 0. Ends if it takes damage or someone uses an action to shake it awake.' }],
    ['Lightning Bolt', 3, 'A', 'save', 'So Wi', { area: '100-ft-long, 5-ft-wide Line', save: 'DEX', dmg: '8d6', up: '1d6', type: 'Lightning', half: 1 }],
    ['Mass Healing Word', 3, 'B', 'heal', 'Bd Cl', { range: '60 ft (up to 6 creatures)', dmg: '2d4', up: '1d4' }],
    ['Revivify', 3, 'A', 'buff', 'Cl Dr Pa Ra', { range: 'Touch', effect: 'A creature that died within the last minute returns to life with 1 HP. Needs a diamond worth 300+ GP, which the spell consumes.' }],
    ['Spirit Guardians', 3, 'A', 'save', 'Cl', { area: '15-ft Emanation', save: 'WIS', dmg: '3d8', up: '1d8', type: 'Radiant (or Necrotic)', half: 1, dur: '10 minutes', conc: 1, effect: 'Enemies have half Speed in the area. Damage when an enemy enters it or ends its turn there (once per turn).' }],
    ['Slow', 3, 'A', 'save', 'So Wi', { range: '120 ft', area: '40-ft Cube, up to 6 creatures', save: 'WIS', dur: '1 minute', conc: 1, effect: 'On a fail: −2 AC and DEX saves, half Speed, no Reactions, only an action or a Bonus Action each turn, one attack only. It repeats the save at the end of each of its turns.' }]
  ];

  // ---------------- Content packs ----------------
  // A pack is a separate mod script holding a game's own spells (for example from books the GM owns):
  //   var SpellKitPacks = SpellKitPacks || []; SpellKitPacks.push({ name: 'House Spells', spells: [ rows like S ] });
  // Pack rows are added after the built-in spells; a built-in spell with the same name wins.
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  var PACKS = (typeof SpellKitPacks !== 'undefined' && SpellKitPacks) || [], packInfo = [];
  (function () {
    var have = {}; S.forEach(function (s) { have[norm(s[0])] = 1; });
    PACKS.forEach(function (p) {
      var added = 0;
      (p.spells || []).forEach(function (r) {
        if (!r || have[norm(r[0])] || typeof r[1] !== 'number' || !DOT[r[2]]) return;
        r[5] = r[5] || {}; r[5].src = r[5].src || p.name;
        S.push(r); have[norm(r[0])] = 1; added++;
      });
      packInfo.push(p.name + ' (' + added + ')');
    });
  })();

  // ---------------- Build spell cards ----------------
  // Effects Kit: one extra line on each damaging or healing spell card (does nothing without the Effects Kit).
  // Attack spells reuse the card's target; save, area, dart and healing spells ask once where to aim. The caster is the selected token.
  function fxLine(kind, o) {
    // Range forms: '120 ft', '1 action · 60 ft' (number anywhere), '1 mile', 'Touch…' or '… Self (melee…' (a melee touch).
    var R = String(o.range || ''), m = /(\d+)\s*ft/.exec(R), mi = /(\d+)\s*mile/.exec(R), melee = /^Touch|Self \(melee/i.test(R.replace(/^.*·\s*/, ''));
    var ty = String(o.type || '').toLowerCase().split(/[^a-z]/)[0] || '-', rng = m ? +m[1] : mi ? +mi[1] * 5280 : 0, AIM = '@{target|Aim at|token_id}';
    if (kind === 'heal') return '\n!fx card heal - 0 - sel @{target|Heal who|token_id}';
    if (!o.type) return '';
    if (kind === 'atk') return '\n!fx card ' + (melee ? 'melee' : 'missile') + ' ' + ty + ' ' + rng + ' - sel @{target|token_id}';
    if (kind === 'auto') return '\n!fx card darts ' + ty + ' ' + rng + ' - sel ' + AIM;
    if (kind !== 'save') return '';
    if (!o.area) return '\n!fx card target ' + ty + ' ' + rng + ' - sel ' + AIM;
    var n = parseInt(o.area, 10) || 10, k = (/(Cone|Sphere|Line|Cube|Cylinder|Emanation)/i.exec(o.area) || [, 'Sphere'])[1].toLowerCase();
    var self = /from you|Emanation/i.test(o.area) || (!o.range && k !== 'cone' && k !== 'line');
    var shape = self ? 'self' + n : k === 'cylinder' ? 'cyl' + n : k === 'cube' ? 'sphere' + Math.round(n / 2) : k + n;
    return '\n!fx card area ' + ty + ' ' + rng + ' ' + shape + ' sel ' + (self ? 'sel' : AIM);
  }
  // Buff spells that land on a creature: a button asks which one and marks it (the condition it gives, else the spell-effect marker).
  var SCOND = { Blinded: 'bleeding-eye', Charmed: 'chained-heart', Deafened: 'edge-crack', Frightened: 'screaming', Grappled: 'grab', Incapacitated: 'interdiction', Invisible: 'ninja-mask',
    Paralyzed: 'padlock', Petrified: 'white-tower', Poisoned: 'chemical-bolt', Prone: 'arrowed', Restrained: 'fishing-net', Stunned: 'pummeled', Unconscious: 'sleepy' };
  function buffMark(o) {
    var R = String(o.range || '').replace(/^.*·\s*/, ''), e = String(o.effect || ''), re = new RegExp('\\b(' + Object.keys(SCOND).join('|') + ')\\b', 'g'), m;
    if (!R || /^Self/i.test(R) || o.area || !o.dur || /^Instantaneous/i.test(o.dur)) return '';
    if (/^(An? (sound|object|spectral|minor|small)\b|An? \d+-f(oo)?t)/i.test(e)) return '';
    while ((m = re.exec(e))) if (!/(immune to|can.t be|cannot be|isn.t|aren.t|against being|suppress(es)?|not)\s+(the\s+)?$/i.test(e.slice(0, m.index))) return SCOND[m[1]];
    return 'aura';
  }
  var TGTMK = '!token-mod --ignore-selected --ids &#64;{target|token_id} --set statusmarkers|';
  function idOf(name) { return name.replace(/[^A-Za-z0-9 ]/g, '').trim().replace(/\s+/g, '-'); }
  var list = [], byNorm = {}, byLevel = {};
  // "!kitroll" effects key: delivery:type:range (area spells keep their own "!fx card area" line).
  function fxKeyS(kind, o) {
    var R = String(o.range || ''), m = /(\d+)\s*ft/.exec(R), mi = /(\d+)\s*mile/.exec(R), melee = /^Touch|Self \(melee/i.test(R.replace(/^.*·\s*/, ''));
    var ty = String(o.type || '').toLowerCase().split(/[^a-z]/)[0], rng = m ? +m[1] : mi ? +mi[1] * 5280 : 0;
    if (kind === 'heal') return 'heal::0';
    if (!ty || (kind === 'save' && o.area)) return '';
    return (kind === 'atk' ? (melee ? 'melee' : 'missile') : kind === 'auto' ? 'darts' : 'target') + ':' + ty + ':' + rng;
  }
  var RES = {}, SPINFO = {};
  S.forEach(function (s) {
    var name = s[5].name || s[0], lvl = s[1], cast = s[2], kind = s[3], o = s[5], id = idOf(s[0]);
    var classes = s[4].split(' ').map(function (c) { return CLS[c] || c; }).join(', ');
    var head = (lvl ? 'Level ' + lvl : 'Cantrip') + ' · ' + CASTNAME[cast] + (o.range ? ' · ' + o.range : '') + (o.dur ? ' · ' + o.dur : '') + (o.conc ? ' · Concentration' : '');
    var f = [['Spell', head], ['Classes', classes]];
    if (o.src) f.push(['Source', o.src]);
    if (o.trigger) f.push(['Trigger', o.trigger]);
    if (o.area) f.push(['Area', o.area]);
    var dmgType = ' ' + (o.type || '');
    if (kind === 'atk') {
      f.push(['1. Target', '@{target|token_name}'], ['2. Target AC', '@{target|bar2}']);
      if (o.rows || o.beams) {
        var rows = o.rows || 4;
        for (var i = 1; i <= rows; i++) {
          var lab = o.beams ? 'Beam ' + i + (i > 1 ? ' (level ' + [0, 0, 5, 11, 17][i] + '+)' : '') : (o.rowLabel + ' ' + i);
          f.push([lab, 'Attack [[' + ROLL + ' + ' + SA + ']] · Damage ' + (o.beams ? '[[1d10]]' : dice(o.dmg, '', 1)) + dmgType]);
        }
      } else {
        f.push(['3. Spell Attack', '[[' + ROLL + ' + ' + SA + ']]'], ['4. Damage', dice(o.dmg, o.up, lvl, o.mod ? MOD : '') + dmgType]);
      }
      f.push(['Critical Hit', 'On a 20, roll the damage dice twice.']);
      if (o.effect) f.push(['Effect', o.effect]);
      f.push(['Apply Damage', DEDUCT]);
    } else if (kind === 'auto') {
      for (var j = 1; j <= o.rows; j++) f.push([o.rowLabel + ' ' + j, '[[1d4 + 1]]' + dmgType]);
      if (o.effect) f.push(['Effect', o.effect]);
      f.push(['Apply Damage', DEDUCT_BTN + ' <i>(click a target when asked)</i>']);
    } else if (kind === 'save') {
      f.push(['Save', o.save + ' save, DC [[' + DC + ']]']);
      if (o.dmg) f.push(['Damage', dice(o.dmg, o.up, lvl) + dmgType + (o.half ? ' — half on a success' : ' — none on a success')]);
      if (o.effect) f.push(['Effect', o.effect]);
      if (o.dmg) f.push(['Apply Damage', DEDUCT_BTN + ' <i>(once per creature; pick Half for those who saved)</i>']);
    } else if (kind === 'heal') {
      f.push(['Healing', dice(o.dmg, o.up, lvl, MOD) + ' HP'], ['Apply Healing', HEAL]);
    } else {
      if (o.effect) f.push(['Effect', o.effect]);
    }
    if (o.upText) f.push(['Higher levels', o.upText]);
    if (lvl) f.push(['Slot', 'Level ' + slotQ(lvl) + ' — taken from your tracked slots (🔮 in the Spellbook).']);
    var dot = DOT[cast], marks = [];
    if (dot[0]) marks.push(dot[0]);
    if (o.conc) marks.push('stopwatch');
    var undo = marks.length ? ' [↩️ Undo](' + SEL + 'statusmarkers|' + marks.map(function (m) { return '-' + m; }).join('|') + ')' : '';
    var btns = [];
    if (o.conc) btns.push('[⏱️ Drop concentration](' + SEL + 'statusmarkers|-stopwatch)');
    if (o.light) btns.push('[🌑 Put the light out](' + SEL + LIGHTOFF + ')');
    if (o.extraBtn) btns.push(o.extraBtn);
    var bmk = kind === 'buff' ? buffMark(o) : '';
    if (bmk) btns.push('[🏷️ Mark a creature](' + TGTMK + bmk + ') [❎ Unmark](' + TGTMK + '-' + bmk + ')');
    if (btns.length) f.push(['Options', btns.join(' ')]);
    f.push(['⏱️ Used', dot[1] + undo]);
    var act = card('✨ ' + name, f) + fxLine(kind, o);
    if (lvl) act += '\n!spellkit spend @{selected|character_id} ' + slotQ(lvl) + ' @{selected|level} @{selected|class}';   // same query name: asked once
    var set = marks.map(function (m) { return 'statusmarkers|' + m; });
    if (o.light) set.push(LIGHTON);
    if (set.length) act += '\n!token-mod --set ' + set.join(' ');
    // With the Core Kit: attack, save, dart and healing spells send their rolls in one "!kitroll" line instead (RES), and the
    // resolver posts the card (SPINFO holds its text). Without it, install keeps the card above.
    if (kind === 'atk' || kind === 'auto' || kind === 'save' || kind === 'heal') {
      var noDmgSave = kind === 'save' && !o.dmg, KEEP = { Spell: 1, Classes: 1, Source: 1, Trigger: 1, Area: 1, Effect: !noDmgSave, 'Higher levels': 1, Slot: 1, Options: 1, '⏱️ Used': 1 };
      // rep: a pack spell whose short text leaves out its repeat save ('end' or 'start' of each of the creature's turns).
      var repTxt = o.rep ? ' It repeats the save at the ' + (o.rep === 'start' ? 'start' : 'end') + ' of each of its turns.' : '';
      SPINFO[id] = { title: '✨ ' + name, rows: f.filter(function (x) { return KEEP[x[0]]; }).map(function (x) { return x[0] === 'Effect' && repTxt ? [x[0], x[1] + repTxt] : x; }),
        onFail: noDmgSave ? (o.effect || '') + repTxt : undefined, onSave: noDmgSave ? 'No effect.' : undefined };
      var ty = String(o.type || '').replace(/[()\[\]|—]/g, '').trim().replace(/[\s,]+/g, '-'), fk = fxKeyS(kind, o), line;
      if (kind === 'atk') {
        var many = o.rows || o.beams, cnt = o.beams ? TIER : many ? ((/\(= \[\[(.*?)\]\]\)/.exec(o.effect || '') || [])[1] || '') : '';
        var dm = o.beams ? '[[1d10]]' : many ? dice(o.dmg, '', 1) : dice(o.dmg, o.up, lvl, o.mod ? MOD : ''), cm = o.beams ? '[[1d10]]' : many ? dice(o.dmg, '', 1) : dice(o.dmg, o.up, lvl);
        line = 'atk @{selected|token_id} @{target|token_id} atk=[[' + ROLL + ' + ' + SA + ']] dmg=' + dm + ':' + ty + ' crit=' + cm + ':' + ty + (cnt ? ' n=[[' + cnt + ']]' : '');
      } else if (kind === 'auto') {
        line = 'auto @{selected|token_id} @{target|token_id} n=[[' + ((/\(= \[\[(.*?)\]\]\)/.exec(o.effect || '') || [])[1] || '3') + ']] dmg=[[1d4 + 1]]:' + ty;
      } else if (kind === 'save') {
        line = 'save @{selected|token_id} @{target|' + (o.area ? 'First creature|' : '') + 'token_id} dc=[[' + DC + ']] ab=' + o.save + (o.half ? ' half=1' : '') + (o.area ? ' area=1' : '') + (o.dmg ? ' dmg=' + dice(o.dmg, o.up, lvl) + ':' + ty : '');
      } else line = 'heal @{selected|token_id} @{target|Heal who|token_id} heal=' + dice(o.dmg, o.up, lvl, MOD);
      RES[id] = '!kitroll ' + line + ' ref=spell:' + id + (fk ? ' fx=' + fk : '') + (kind === 'save' && o.area ? fxLine(kind, o) : '') + act.slice(act.indexOf('\n!spellkit spend') >= 0 ? act.indexOf('\n!spellkit spend') : act.indexOf('\n!token-mod') >= 0 ? act.indexOf('\n!token-mod') : act.length);
    }
    list.push({ name: id, action: act });
    byNorm[norm(s[0])] = { id: id, name: name, lvl: lvl, cast: s[2] };
    if (o.name) byNorm[norm(o.name)] = byNorm[norm(s[0])];
    (byLevel[lvl] = byLevel[lvl] || []).push('[' + name + '](~' + KIT + '|' + id + ')');
  });
  var LVLNAME = function (l) { return l === 0 ? 'Cantrips' : 'Level ' + l; };
  Object.keys(byLevel).forEach(function (l) {
    list.push({ name: 'Catalog-' + l, action: card('📚 All spells — ' + LVLNAME(+l), [[LVLNAME(+l), byLevel[l].join(' ')]]) });
  });
  list.push({ name: 'Catalog', action: card('📚 Spell Kit — all spells', Object.keys(byLevel).map(function (l) {
    return [LVLNAME(+l), byLevel[l].length + ' spells [Open](~' + KIT + '|Catalog-' + l + ')'];
  }).concat([['Your book', 'Select your token and click the Spellbook button.']])) });

  // ---------------- Spellbooks ----------------
  function books() { state.SpellKit = state.SpellKit || {}; state.SpellKit.books = state.SpellKit.books || {}; return state.SpellKit.books; }
  function canEdit(playerid, ch) {
    if (playerIsGM(playerid)) return true;
    var cb = (ch.get('controlledby') || '').split(',');
    return cb.indexOf('all') !== -1 || cb.indexOf(playerid) !== -1;
  }
  function whisperTo(msg) { return playerIsGM(msg.playerid) ? 'gm' : '"' + (getObj('player', msg.playerid).get('_displayname') || msg.who).replace(/"/g, '') + '"'; }
  function reply(msg, text) { sendChat('Spell Kit', '/w ' + whisperTo(msg) + ' ' + text, null, { noarchive: true }); }
  function resolve(raw) {
    var t = raw.trim(); if (!t) return null;
    var forceMacro = t.charAt(0) === '#'; if (forceMacro) t = t.slice(1);
    var n = norm(t);
    if (!forceMacro && byNorm[n]) return { key: 's:' + byNorm[n].id, label: byNorm[n].name };
    var mac = findObjs({ _type: 'macro' }).filter(function (m) { return norm(m.get('name')) === n; })[0];
    if (mac) return { key: 'm:' + mac.get('name'), label: mac.get('name') };
    return { bad: t };
  }
  function showBook(msg, ch) {
    var b = books()[ch.id] || [], groups = {}, own = [];
    b.forEach(function (k) {
      if (k.indexOf('s:') === 0) {
        var sp = null; Object.keys(byNorm).some(function (n) { if (byNorm[n].id === k.slice(2)) { sp = byNorm[n]; return true; } return false; });
        if (sp) (groups[sp.lvl] = groups[sp.lvl] || []).push('[' + sp.name + '](~' + KIT + '|' + sp.id + ')');
      } else own.push('[' + k.slice(2) + '](!&#13;#' + k.slice(2) + ')');
    });
    var rows = Object.keys(groups).sort(function (a, c) { return a - c; }).map(function (l) { return '{{' + LVLNAME(+l) + '=' + groups[l].join(' ') + '}}'; }).join(' ');
    if (own.length) rows += ' {{Your macros=' + own.join(' ') + '}}';
    if (!b.length) rows = '{{Empty=No spells yet. Click ✏️ Add.}}';
    var sr = slotRec(ch.id);
    if (sr.max.some(function (x) { return x; }) || b.length) rows += ' {{🔮 Slots=' + slotLine(sr) + ' [Manage](!spellkit slots ' + ch.id + ')}}';
    var edit = '[✏️ Add](!spellkit learn ' + ch.id + ' &#63;{Spells to add, separated by commas&#125;) [➖ Remove](!spellkit forget ' + ch.id + ' &#63;{Spells to remove, separated by commas&#125;) [📚 All spells](~' + KIT + '|Catalog)';
    reply(msg, '&{template:default} {{name=📜 ' + ch.get('name') + ' — Spellbook}} ' + rows + ' {{Edit=' + edit + '}}');
  }
  function charFromSelected(msg) {
    var s = (msg.selected || [])[0], g = s && getObj('graphic', s._id), id = g && g.get('represents');
    return id ? getObj('character', id) : null;
  }

  // ---------------- Spell slots ----------------
  // Kept in the script's storage (state.SpellKit.slots[charId]); Roll20 blocks scripts from the 2024 sheet's own slot boxes.
  // Maximums come from class and level (the sheet's level and class are passed in by the cards and the Spellbook button,
  // or the Class Kit's per-class levels for multiclass characters). Warlock Pact Magic stays on bar 3 (Class Kit).
  var FULLC = { bard: 1, cleric: 1, druid: 1, sorcerer: 1, wizard: 1 }, HALFC = { paladin: 1, ranger: 1 };
  var SLOTS = [[], [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
    [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
    [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1]];
  function slotStore() { state.SpellKit = state.SpellKit || {}; state.SpellKit.slots = state.SpellKit.slots || {}; return state.SpellKit.slots; }
  function casterLevel(cid, level, clsText) {
    var lv = state.ClassKit && state.ClassKit.levels && state.ClassKit.levels[cid], full = 0, half = 0;
    if (!lv) {
      lv = {}; var found = String(clsText || '').toLowerCase().match(/[a-z]+/g) || [];
      found = found.filter(function (c) { return FULLC[c] || HALFC[c] || c === 'warlock' || /^(barbarian|fighter|monk|rogue)$/.test(c); });
      if (found.length) lv[found[0]] = +level || 0;   // one class: all levels in it (multiclass: set class levels in Class Kits)
    }
    Object.keys(lv).forEach(function (c) { if (FULLC[c]) full += lv[c]; else if (HALFC[c]) half += lv[c]; });
    return Math.min(20, full + Math.ceil(half / 2));
  }
  function slotRec(cid, level, clsText) {
    var st = slotStore(), r = st[cid] = st[cid] || { max: [0, 0, 0, 0, 0, 0, 0, 0, 0], used: [0, 0, 0, 0, 0, 0, 0, 0, 0], auto: true };
    if (r.auto && (level !== undefined || state.ClassKit)) {
      if (level !== undefined) { r.level = level; r.cls = clsText; }
      var cl = casterLevel(cid, r.level, r.clsSet || r.cls), t = SLOTS[cl] || [];
      for (var i = 0; i < 9; i++) { r.max[i] = t[i] || 0; r.used[i] = Math.min(r.used[i], r.max[i]); }
    }
    return r;
  }
  function slotLine(r) {
    var p = []; for (var i = 0; i < 9; i++) if (r.max[i]) p.push('L' + (i + 1) + ' ' + (r.max[i] - r.used[i]) + '/' + r.max[i]);
    return p.length ? p.join(' · ') : 'none found (class missing on the sheet? Manage → 🧙 Set class)';
  }
  function showSlots(msg, ch) {
    var r = slotRec(ch.id), base = '!spellkit slots ' + ch.id + ' ', f = [];
    for (var i = 0; i < 9; i++) if (r.max[i]) {
      var left = r.max[i] - r.used[i];
      f.push(['Level ' + (i + 1), new Array(left + 1).join('●') + new Array(r.used[i] + 1).join('○') + ' ' + left + '/' + r.max[i] + ' [➖](' + base + 'use ' + (i + 1) + ') [➕](' + base + 'gain ' + (i + 1) + ')']);
    }
    if (!f.length) f.push(['Slots', 'None found for this class and level. If the sheet doesn’t show your class, pick it with 🧙 Set class, or type the slots with ⚙️ Set.']);
    f.push(['Class', (r.clsSet ? 'Set to ' + r.clsSet + '. ' : '') + '[🧙 Set class](' + base + 'class &#63;{Spellcasting class&#124;Bard&#124;Cleric&#124;Druid&#124;Paladin&#124;Ranger&#124;Sorcerer&#124;Wizard&#125;) <i>(multiclass: set class levels in Class Kits)</i>']);
    f.push(['Rest', '[🛏️ Long Rest: refill](' + base + 'rest)']);
    f.push(['Maximums', (r.auto ? 'Worked out from class and level. ' : 'Set by hand. ') + '[⚙️ Set](' + base + 'set &#63;{Slots per level from 1st, for example 4 3 2&#125;) [🔄 Auto](' + base + 'auto)']);
    reply(msg, '&{template:default} {{name=🔮 ' + ch.get('name') + ' — Spell slots}} ' + f.map(function (x) { return '{{' + x[0] + '=' + x[1] + '}}'; }).join(' '));
  }

  // ---------------- Installer ----------------
  var BOOKCMD = '!spellkit book @{selected|level} @{selected|class}';   // passes level and class for the slot table
  function install(playerid) {
    var ch = findObjs({ _type: 'character', name: KIT })[0];
    if (!ch) ch = createObj('character', { name: KIT, controlledby: 'all', inplayerjournals: 'all' });
    var made = 0, updated = 0, useRes = typeof KitHooks.resolve === 'function';   // the Core Kit resolves cards against their target
    list.forEach(function (a0) {
      var a = { name: a0.name, action: useRes && RES[a0.name] ? RES[a0.name] : a0.action };
      var ex = findObjs({ _type: 'ability', _characterid: ch.id, name: a.name })[0];
      if (ex) { if (ex.get('action') !== a.action) { ex.set('action', a.action); updated++; } }
      else { createObj('ability', { characterid: ch.id, name: a.name, action: a.action, istokenaction: false }); made++; }
    });
    state.SpellKit = state.SpellKit || {};
    var m = state.SpellKit.macro && getObj('macro', state.SpellKit.macro), note = 'Spellbook token button on every token.';
    if (!m) {
      if (findObjs({ _type: 'macro', name: 'Spellbook' }).length) note = 'Skipped the Spellbook button: your game already has a macro with that name.';
      else { m = createObj('macro', { playerid: playerid, name: 'Spellbook', action: BOOKCMD, visibleto: 'all', istokenaction: true }); state.SpellKit.macro = m.id; }
    } else m.set({ action: BOOKCMD, istokenaction: true, visibleto: 'all' });
    sendChat('Spell Kit', '/w gm &{template:default} {{name=✨ Spell Kit installed}} {{Spells=' + S.length + ' (' + list.length + ' abilities: ' + made + ' new, ' + updated + ' updated)}} {{Button=' + note + '}} {{Catalog=[📚 All spells](~' + KIT + '|Catalog)}}');
  }

  // For the Core Kit's resolver: the card text of a resolved spell card (rows filled with the caster's values).
  KitHooks.cardInfo = KitHooks.cardInfo || {};
  KitHooks.cardInfo.spell = function (id, tokId) {
    var inf = SPINFO[id], tok = getObj('graphic', tokId);
    if (!inf) return null;
    return { title: inf.title, rows: KitHooks.infoRows ? KitHooks.infoRows(inf.rows, tok) : inf.rows, onFail: inf.onFail, onSave: inf.onSave };
  };

  // For the NPC Kit: casting details by spell name (Detailed NPC sheets show them on each Spell).
  KitHooks.spellData = {};
  S.forEach(function (s) {
    var o = s[5] || {};
    KitHooks.spellData[s[0]] = { castingTime: CASTNAME[s[2]] || 'Action', range: o.range || '', duration: o.dur || '', concentration: !!o.conc || /Concentration/i.test(o.dur || ''),
      description: [o.trigger ? 'Trigger: ' + o.trigger : '', o.area ? 'Area: ' + o.area + '.' : '', o.save ? o.save + ' saving throw.' : '', o.dmg ? o.dmg + ' ' + (o.type || '') + ' damage.' : '', o.effect || '', o.up ? 'Higher levels: ' + o.up : '']
        .filter(Boolean).join(' ').replace(/\[\[[^\]]*\]\]/g, 'scaling') };
  });

  // For the Core Kit's Bonus Actions card: this character's Bonus Action spells, and the class picked with 🧙 Set class.
  KitHooks.spells = function (cid) {
    var b = books()[cid] || [], out = [];
    b.forEach(function (k) {
      if (k.indexOf('s:') !== 0) return;
      var sp = null; Object.keys(byNorm).some(function (n) { if (byNorm[n].id === k.slice(2)) { sp = byNorm[n]; return true; } return false; });
      if (sp && sp.cast === 'B') out.push('[' + sp.name + '](~' + KIT + '|' + sp.id + ')');
    });
    return { bonus: out, count: b.length, hasOwn: b.some(function (k) { return k.indexOf('m:') === 0; }), cls: (slotStore()[cid] || {}).clsSet || '' };
  };

  // Registers this kit for !kits (see the shared block below).
  var KIT_KEY = 'spell';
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
    if (msg.type !== 'api' || !/^!spellkit(\s|$)/.test(msg.content)) return;
    var parts = msg.content.split(/\s+/), cmd = (parts[1] || '').toLowerCase();
    if (cmd === 'install') { if (playerIsGM(msg.playerid)) install(msg.playerid); return; }
    if (cmd === 'book') {
      var ch = charFromSelected(msg);
      if (!ch) { reply(msg, 'Select your character’s token first (it must be linked to a character), then click Spellbook.'); return; }
      if (parts[2] !== undefined && /^\d+$/.test(parts[2])) slotRec(ch.id, +parts[2], parts.slice(3).join(' '));
      showBook(msg, ch); return;
    }
    if (cmd === 'spend' || cmd === 'slots') {
      var sc = getObj('character', parts[2] || '');
      if (!sc) { reply(msg, 'Character not found.'); return; }
      if (!canEdit(msg.playerid, sc)) { reply(msg, 'You can only change spell slots of characters you control.'); return; }
      if (cmd === 'spend') {   // !spellkit spend <id> <slot level> <sheet level> <sheet class...>  (sent by the spell cards)
        var n = parseInt(parts[3], 10), sr = slotRec(sc.id, /^\d+$/.test(parts[4] || '') ? +parts[4] : undefined, parts.slice(5).join(' '));
        if (!(n >= 1 && n <= 9)) return;
        if (!sr.max.some(function (x) { return x; })) { reply(msg, '🔮 Spell slots aren’t tracked for ' + sc.get('name') + ' (none found for this class and level). [⚙️ Set them](!spellkit slots ' + sc.id + ')'); return; }
        if (sr.used[n - 1] >= sr.max[n - 1]) { reply(msg, '⚠️ <b>' + sc.get('name') + ' has no level ' + n + ' slots left.</b> Left: ' + slotLine(sr) + ' [🔮 Slots](!spellkit slots ' + sc.id + ')'); return; }
        sr.used[n - 1]++;
        reply(msg, '🔮 Level ' + n + ' slot used. Left: ' + slotLine(sr) + ' [🔮 Slots](!spellkit slots ' + sc.id + ')');
        return;
      }
      var sub = (parts[3] || '').toLowerCase(), v = parseInt(parts[4], 10), r = slotRec(sc.id);
      if (sub === 'use' && v >= 1 && v <= 9 && r.used[v - 1] < r.max[v - 1]) r.used[v - 1]++;
      else if (sub === 'gain' && v >= 1 && v <= 9 && r.used[v - 1] > 0) r.used[v - 1]--;
      else if (sub === 'rest') { r.used = [0, 0, 0, 0, 0, 0, 0, 0, 0]; if (parts[4] === 'quiet') { if (r.max.some(function (x) { return x; })) reply(msg, '🔮 ' + sc.get('name') + ': spell slots refilled (' + slotLine(r) + ').'); return; } }
      else if (sub === 'set') {
        var nums = parts.slice(4).join(' ').match(/\d+/g) || [];
        r.auto = false; for (var i = 0; i < 9; i++) { r.max[i] = Math.min(9, +(nums[i] || 0)); r.used[i] = Math.min(r.used[i], r.max[i]); }
      } else if (sub === 'auto') { r.auto = true; slotRec(sc.id); }
      else if (sub === 'class' && /^[a-z]+$/i.test(parts[4] || '')) { r.clsSet = parts[4].toLowerCase(); r.auto = true; slotRec(sc.id); }
      showSlots(msg, sc); return;
    }
    if (cmd === 'learn' || cmd === 'forget') {
      var c = getObj('character', parts[2]);
      if (!c) { reply(msg, 'Character not found.'); return; }
      if (!canEdit(msg.playerid, c)) { reply(msg, 'You can only edit spellbooks of characters you control.'); return; }
      var names = parts.slice(3).join(' ').split(','), b = books()[c.id] = books()[c.id] || [], bad = [];
      names.forEach(function (nm) {
        if (cmd === 'forget') {   // remove every entry with this name: kit spell and own macro (typing # in chat runs the macro instead)
          var n = norm(nm.replace(/^\s*#/, '')), before = b.length; if (!n) return;
          for (var j = b.length - 1; j >= 0; j--) {
            var k = b[j], kn = k.indexOf('s:') === 0 ? norm(k.slice(2).replace(/-/g, ' ')) : norm(k.slice(2));
            if (kn === n || (k.indexOf('s:') === 0 && byNorm[n] && byNorm[n].id === k.slice(2))) b.splice(j, 1);
          }
          if (b.length === before) bad.push(nm.trim());
          return;
        }
        var r = resolve(nm); if (!r) return;
        if (r.bad) { bad.push(r.bad); return; }
        var i = b.indexOf(r.key);
        if (cmd === 'learn' && i === -1) b.push(r.key);
        if (cmd === 'forget' && i !== -1) b.splice(i, 1);
      });
      if (bad.length) reply(msg, 'Not found in the Spell Kit or your macros: <b>' + bad.join(', ') + '</b>. (Spells outside the free rules can be your own campaign macros — create one, then add it by its name.)');
      showBook(msg, c); return;
    }
    if (playerIsGM(msg.playerid)) sendChat('Spell Kit', '/w gm <b>!spellkit install</b> creates or updates the Spell-Kit character (' + S.length + ' spells) and the Spellbook token button. Players: select a token and click Spellbook.');
  });

  log('Spell Kit ready (' + S.length + ' spells' + (packInfo.length ? '; packs: ' + packInfo.join(', ') : '') + '). Type !spellkit install');
});
