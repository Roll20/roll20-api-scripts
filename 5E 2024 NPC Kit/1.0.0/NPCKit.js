// NPC Kit — NPC generator for Roll20 games using the 2024 fifth-edition character sheet
// Paste into any game's Mod Scripts, then type in chat (GM):  !npc install
// Creates a GM macro "NPC" (the generator) and a GM token action "NPC-Copy" (copy any character as a template).
// Quick NPCs are stat blocks (NPC layout) that work with the GM Kit Monster card. Detailed NPCs are full class builds.
// Every NPC gets a generated description in Bio & Info and a secret in the GM notes.
// Version 1.0.0
//
// Your own content: in another script of the same game, at its top level (not inside on('ready')), set
//   var KitHooks = KitHooks || {}; KitHooks.npcData = { classes: {…}, species: {…}, roles: {…}, backgrounds: {…},
//     subfeats: { wizard: [[level, 'Name', 'Summary'], …] }, spells: { wizard: [[cantrips], [level 1], …] }, names: { elf: { man: […], woman: […], x: […], last: […] } },
//     subclasses: { wizard: { 'Subclass name': [[level, 'Feature', 'Summary'], …] } }, roleBg: { noble: 'backgroundKey' } };
// subclasses adds more subclasses to a class (offered on the ▾ subclass row); roleBg picks the background for a role;
// spellsAdd: { wizard: [[cantrips], [level 1], …] } adds spells to a class's lists (spells replaces them).
// Each entry uses the same shape as the kit's own tables below and is added to them (or replaces one with the same key).
//
// This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of
// the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the
// Creative Commons Attribution 4.0 International License, available at
// https://creativecommons.org/licenses/by/4.0/legalcode.

var KitHooks = KitHooks || {}; // shared by the kits
on('ready', function () {
  'use strict';
  // ---------------- Helpers ----------------
  function st() { state.NPCKit = state.NPCKit || { draft: null, img: '', made: {} }; state.NPCKit.made = state.NPCKit.made || {}; return state.NPCKit; }
  function d(n) { return randomInteger(n); }
  function pick(a) { return a[d(a.length) - 1]; }
  function between(a, b) { return a + d(b - a + 1) - 1; }
  function chance(p) { return d(1000) <= Math.round(p * 1000); }
  function clean(s) { return String(s === undefined ? '' : s).replace(/[{}]/g, '').replace(/\|/g, '/').replace(/\r?\n/g, '<br>'); }
  function q(s) { return String(s).replace(/,/g, '&#44;').replace(/\|/g, '&#124;').replace(/\}/g, '&#125;').replace(/[()]/g, ''); }
  function card(title, fields) { return '&{template:default} {{name=' + title + '}} ' + fields.map(function (f) { return '{{' + f[0] + '=' + f[1] + '}}'; }).join(' '); }
  function gm(text) { sendChat('NPC Kit', '/w gm ' + text, null, { noarchive: true }); }
  function mod(s) { return Math.floor((s - 10) / 2); }
  function sign(n) { return n >= 0 ? '+' + n : String(n); }
  function cap(s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); }
  function uid() { var c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-', s = ''; for (var i = 0; i < 21; i++) s += c[d(c.length) - 1]; return s; }
  function vf(n) { return { flatValue: n }; }
  function ent(type, extra) {
    var e = { _enabled: true, _id: uid(), childIDs: '[]', label: '', name: '', parentID: '', shortID: uid().slice(0, 9), source: '', type: type };
    Object.keys(extra || {}).forEach(function (k) { e[k] = extra[k]; });
    return e;
  }
  function cleanImg(src) {
    var m = String(src || '').match(/(.*\/images\/.*)(thumb|med|original|max)([^?]*)(\?[^?]+)?$/);
    return m ? m[1] + 'thumb' + m[3] + (m[4] || '?' + Math.round(Math.random() * 9999999)) : '';
  }
  var X = KitHooks.npcData || {}; // extra content from another script (the private pack in the GM's own game)
  function merge(base, extra) { Object.keys(extra || {}).forEach(function (k) { base[k] = extra[k]; }); return base; }

  // ---------------- Rules data (SRD 5.2) ----------------
  var ABS = ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'];
  var AB3 = { STR: 'Strength', DEX: 'Dexterity', CON: 'Constitution', INT: 'Intelligence', WIS: 'Wisdom', CHA: 'Charisma' };
  var XP = { '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900, '8': 3900, '9': 5000, '10': 5900,
    '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000, '17': 18000 };
  // Quick NPCs: the kit's own level → challenge rating table.
  var CR_OF = [null, '1/8', '1/4', '1/2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17'];
  function crNum(t) { if (/^\d+\/\d+$/.test(t)) { var p = t.split('/'); return +p[0] / +p[1]; } return +t || 0; }
  function pbForCr(t) { var c = crNum(t); return c < 5 ? 2 : Math.min(9, 2 + Math.ceil((c - 4) / 4)); }
  function pbForLevel(l) { return 2 + Math.floor((l - 1) / 4); }

  // Weapons: [dice count, die, damage type, kind (m melee, f finesse, r ranged, t thrown melee, ft finesse thrown), range, two-handed]
  var WEAPONS = {
    'Club': [1, 4, 'Bludgeoning', 'm'], 'Dagger': [1, 4, 'Piercing', 'ft', '20/60 ft'], 'Handaxe': [1, 6, 'Slashing', 't', '20/60 ft'], 'Javelin': [1, 6, 'Piercing', 't', '30/120 ft'],
    'Mace': [1, 6, 'Bludgeoning', 'm'], 'Quarterstaff': [1, 6, 'Bludgeoning', 'm'], 'Spear': [1, 6, 'Piercing', 't', '20/60 ft'], 'Sling': [1, 4, 'Bludgeoning', 'r', '30/120 ft'],
    'Dart': [1, 4, 'Piercing', 'ft', '20/60 ft'], 'Light Crossbow': [1, 8, 'Piercing', 'r', '80/320 ft', 1], 'Shortbow': [1, 6, 'Piercing', 'r', '80/320 ft', 1],
    'Battleaxe': [1, 8, 'Slashing', 'm'], 'Greataxe': [1, 12, 'Slashing', 'm', '', 1], 'Greatsword': [2, 6, 'Slashing', 'm', '', 1], 'Longsword': [1, 8, 'Slashing', 'm'],
    'Rapier': [1, 8, 'Piercing', 'f'], 'Scimitar': [1, 6, 'Slashing', 'f'], 'Shortsword': [1, 6, 'Piercing', 'f'], 'Warhammer': [1, 8, 'Bludgeoning', 'm'],
    'Morningstar': [1, 8, 'Piercing', 'm'], 'Heavy Crossbow': [1, 10, 'Piercing', 'r', '100/400 ft', 1], 'Longbow': [1, 8, 'Piercing', 'r', '150/600 ft', 1],
    'Hand Crossbow': [1, 6, 'Piercing', 'r', '30/120 ft'], 'Glaive': [1, 10, 'Slashing', 'm', '', 1], 'Maul': [2, 6, 'Bludgeoning', 'm', '', 1]
  };
  // Armor: [base AC, max DEX bonus (99 = no limit, 0 = none), kind]
  var ARMOR = { 'Padded Armor': [11, 99, 'light'], 'Leather Armor': [11, 99, 'light'], 'Studded Leather Armor': [12, 99, 'light'], 'Hide Armor': [12, 2, 'medium'],
    'Chain Shirt': [13, 2, 'medium'], 'Scale Mail': [14, 2, 'medium'], 'Breastplate': [14, 2, 'medium'], 'Half Plate Armor': [15, 2, 'medium'],
    'Ring Mail': [14, 0, 'heavy'], 'Chain Mail': [16, 0, 'heavy'], 'Splint Armor': [17, 0, 'heavy'], 'Plate Armor': [18, 0, 'heavy'] };
  var ARMOR_BY = { // by armor kind and equipment level: poor, standard, fine, magic
    light: ['Leather Armor', 'Leather Armor', 'Studded Leather Armor', 'Studded Leather Armor'],
    medium: ['Hide Armor', 'Scale Mail', 'Breastplate', 'Half Plate Armor'],
    heavy: ['Ring Mail', 'Chain Mail', 'Splint Armor', 'Plate Armor'] };
  var EQUIP = ['poor', 'standard', 'fine', 'magic'];

  // Classes. pri: ability priority. arm: light/medium/heavy/none/monk/barb. shield: chance. caster: [type, ability]. multi: levels that add an attack.
  // feats: [level, name, kind (trait/action/bonus/reaction), summary] — the kit's own short summaries.
  var CLASSES = merge({
    barbarian: { name: 'Barbarian', die: 12, pri: ['STR', 'CON', 'DEX', 'WIS', 'CHA', 'INT'], saves: ['STR', 'CON'], arm: 'barb', shield: 0.3, sets: [['Greataxe', 'Handaxe'], ['Battleaxe', 'Javelin']], multi: [5],
      skills: ['Athletics', 'Intimidation', 'Survival', 'Perception'], sub: 'Path of the Berserker',
      feats: [[1, 'Rage', 'bonus', 'Rages for up to 10 minutes: Resistance to Bludgeoning, Piercing and Slashing damage, Advantage on Strength checks and saves, and extra damage on Strength attacks (+2; +3 at level 9; +4 at 16).'],
        [2, 'Reckless Attack', 'trait', 'Can attack with Advantage on Strength attacks this turn; attacks against it have Advantage until its next turn.'],
        [7, 'Feral Instinct', 'trait', 'Advantage on Initiative rolls.'], [11, 'Relentless Rage', 'trait', 'When reduced to 0 HP while raging, a DC 10 Constitution save (DC rises by 5 each use) drops it to its level ×2 HP instead.']] },
    bard: { name: 'Bard', die: 8, pri: ['CHA', 'DEX', 'CON', 'WIS', 'INT', 'STR'], saves: ['DEX', 'CHA'], arm: 'light', shield: 0, sets: [['Rapier', 'Hand Crossbow'], ['Shortsword', 'Shortbow']], caster: ['full', 'CHA'],
      skills: ['Performance', 'Persuasion', 'Deception', 'Insight', 'History'], sub: 'College of Lore',
      feats: [[1, 'Bardic Inspiration', 'bonus', 'Gives an ally within 60 feet an inspiration die (d6; d8 at level 5, d10 at 10, d12 at 15) to add to a d20 roll. Uses: Charisma modifier per Long Rest.'],
        [6, 'Countercharm', 'reaction', 'Rerolls an ally’s failed save against being Charmed or Frightened, with Advantage.']] },
    cleric: { name: 'Cleric', die: 8, pri: ['WIS', 'CON', 'STR', 'DEX', 'CHA', 'INT'], saves: ['WIS', 'CHA'], arm: 'medium', shield: 0.8, sets: [['Mace', 'Light Crossbow'], ['Warhammer', 'Javelin']], caster: ['full', 'WIS'],
      skills: ['Religion', 'Insight', 'Medicine', 'Persuasion'], sub: 'Life Domain',
      feats: [[2, 'Channel Divinity: Turn Undead', 'action', 'Each Undead within 30 feet must succeed on a Wisdom saving throw or be Frightened and flee for 1 minute. Wisdom Saving Throw: DC {dc}.'],
        [2, 'Channel Divinity: Divine Spark', 'action', 'Heals a creature within 30 feet or deals Necrotic or Radiant damage: Constitution saving throw DC {dc}, half on a success. ({spark}) Radiant damage.']] },
    druid: { name: 'Druid', die: 8, pri: ['WIS', 'CON', 'DEX', 'INT', 'CHA', 'STR'], saves: ['INT', 'WIS'], arm: 'light', shield: 0.5, sets: [['Quarterstaff', 'Sling'], ['Scimitar', 'Dart']], caster: ['full', 'WIS'],
      skills: ['Nature', 'Survival', 'Animal Handling', 'Medicine'], sub: 'Circle of the Land', langs: ['Druidic'],
      feats: [[2, 'Wild Shape', 'bonus', 'Turns into a Beast it has seen for up to an hour (CR 1/4; CR 1/2 at level 4, CR 1 at 8). Twice per Short Rest.']] },
    fighter: { name: 'Fighter', die: 10, pri: ['STR', 'CON', 'DEX', 'WIS', 'CHA', 'INT'], saves: ['STR', 'CON'], arm: 'heavy', shield: 0.5, sets: [['Longsword', 'Heavy Crossbow'], ['Greatsword', 'Longbow'], ['Warhammer', 'Javelin'], ['Glaive', 'Light Crossbow']], multi: [5, 11, 20],
      skills: ['Athletics', 'Perception', 'Intimidation', 'Survival'], sub: 'Champion',
      feats: [[1, 'Second Wind', 'bonus', 'Regains 1d10 + its level in HP. Twice per Short Rest (more at higher levels).'],
        [2, 'Action Surge', 'trait', 'Once per Short Rest, takes one extra action on its turn (twice at level 17).'],
        [9, 'Indomitable', 'trait', 'Rerolls a failed saving throw, adding its level. Once per Long Rest (more at higher levels).']] },
    monk: { name: 'Monk', die: 8, pri: ['DEX', 'WIS', 'CON', 'STR', 'CHA', 'INT'], saves: ['STR', 'DEX'], arm: 'monk', shield: 0, sets: [['Shortsword', 'Dart'], ['Quarterstaff', 'Dart']], multi: [5], unarmed: true,
      skills: ['Acrobatics', 'Insight', 'Stealth', 'Athletics'], sub: 'Warrior of the Open Hand',
      feats: [[1, 'Martial Arts', 'bonus', 'Makes one Unarmed Strike as a Bonus Action.'], [2, 'Flurry of Blows', 'bonus', 'Spends 1 Focus Point to make two Unarmed Strikes as a Bonus Action.'],
        [3, 'Deflect Attacks', 'reaction', 'Reduces the damage of an attack that hits it by 1d10 + its DEX modifier + its level.'], [7, 'Evasion', 'trait', 'Takes no damage on a successful Dexterity save for half damage, and half on a failure.'],
        [5, 'Stunning Strike', 'trait', 'Once per turn on a hit, spends 1 Focus Point: the target makes a Constitution save (DC {dc}) or is Stunned until the start of the monk’s next turn.']] },
    paladin: { name: 'Paladin', die: 10, pri: ['STR', 'CHA', 'CON', 'WIS', 'DEX', 'INT'], saves: ['WIS', 'CHA'], arm: 'heavy', shield: 0.8, sets: [['Longsword', 'Javelin'], ['Greatsword', 'Javelin'], ['Warhammer', 'Javelin']], multi: [5], caster: ['half', 'CHA'],
      skills: ['Athletics', 'Persuasion', 'Religion', 'Insight'], sub: 'Oath of Devotion',
      feats: [[1, 'Lay on Hands', 'bonus', 'Restores HP from a pool of {loh} HP, or spends 5 to cure the Poisoned condition.'],
        [2, 'Divine Smite', 'trait', 'Once per turn on a melee hit, expends a spell slot for an extra 2d8 Radiant damage (+1d8 per slot level above 1).'],
        [6, 'Aura of Protection', 'trait', 'It and allies within 10 feet add {chamod} to saving throws.']] },
    ranger: { name: 'Ranger', die: 10, pri: ['DEX', 'WIS', 'CON', 'STR', 'INT', 'CHA'], saves: ['STR', 'DEX'], arm: 'medium', shield: 0.2, sets: [['Longbow', 'Shortsword'], ['Shortbow', 'Scimitar']], multi: [5], caster: ['half', 'WIS'],
      skills: ['Survival', 'Perception', 'Stealth', 'Nature'], sub: 'Hunter',
      feats: [[1, 'Favored Enemy', 'trait', 'Always has Hunter’s Mark prepared and can cast it a few times per Long Rest without a slot: +1d6 Force damage on hits against the marked creature.'],
        [6, 'Roving', 'trait', 'Speed +10 feet, and Climb and Swim Speeds equal to its Speed.']] },
    rogue: { name: 'Rogue', die: 8, pri: ['DEX', 'CON', 'INT', 'WIS', 'CHA', 'STR'], saves: ['DEX', 'INT'], arm: 'light', shield: 0, sets: [['Shortsword', 'Shortbow'], ['Rapier', 'Hand Crossbow'], ['Dagger', 'Dagger']],
      skills: ['Stealth', 'Sleight of Hand', 'Deception', 'Perception', 'Acrobatics'], sub: 'Thief', langs: ['Thieves’ Cant'],
      feats: [[1, 'Sneak Attack', 'trait', 'Once per turn, deals an extra {sneak}d6 damage with a Finesse or ranged weapon if it has Advantage or an ally is next to the target.'],
        [2, 'Cunning Action', 'bonus', 'Takes the Dash, Disengage or Hide action as a Bonus Action.'], [5, 'Uncanny Dodge', 'reaction', 'Halves the damage of an attack that hits it.'],
        [7, 'Evasion', 'trait', 'Takes no damage on a successful Dexterity save for half damage, and half on a failure.']] },
    sorcerer: { name: 'Sorcerer', die: 6, pri: ['CHA', 'CON', 'DEX', 'WIS', 'INT', 'STR'], saves: ['CON', 'CHA'], arm: 'none', shield: 0, sets: [['Dagger', 'Light Crossbow'], ['Quarterstaff', 'Dagger']], caster: ['full', 'CHA'],
      skills: ['Arcana', 'Deception', 'Persuasion', 'Insight'], sub: 'Draconic Sorcery',
      feats: [[1, 'Innate Sorcery', 'bonus', 'For 1 minute, its spell save DC rises by 1 and it has Advantage on spell attacks. Twice per Long Rest.'],
        [2, 'Metamagic', 'trait', 'Spends Sorcery Points to change spells, e.g. Quickened Spell (cast as a Bonus Action) or Twinned Spell.']] },
    warlock: { name: 'Warlock', die: 8, pri: ['CHA', 'CON', 'DEX', 'WIS', 'INT', 'STR'], saves: ['WIS', 'CHA'], arm: 'light', shield: 0, sets: [['Dagger', 'Light Crossbow'], ['Scimitar', 'Dagger']], caster: ['pact', 'CHA'],
      skills: ['Deception', 'Arcana', 'Intimidation', 'Religion'], sub: 'Fiend Patron',
      feats: [[1, 'Eldritch Invocations', 'trait', 'Agonizing Blast (adds its Charisma modifier to Eldritch Blast damage) and Pact of the Tome or Blade.'],
        [3, 'Dark One’s Blessing', 'trait', 'When it reduces an enemy to 0 HP, it gains Temporary HP equal to its CHA modifier + level.']] },
    wizard: { name: 'Wizard', die: 6, pri: ['INT', 'CON', 'DEX', 'WIS', 'CHA', 'STR'], saves: ['INT', 'WIS'], arm: 'none', shield: 0, sets: [['Quarterstaff', 'Dagger'], ['Dagger', 'Light Crossbow']], caster: ['full', 'INT'],
      skills: ['Arcana', 'History', 'Investigation', 'Insight'], sub: 'Evoker', mageArmor: true,
      feats: [[1, 'Arcane Recovery', 'trait', 'Once per day, regains expended spell slots during a Short Rest.'],
        [6, 'Sculpt Spells', 'trait', 'Allies can automatically succeed on saves against its evocation spells and take no damage.']] },
    commoner: { name: 'Commoner', die: 8, pri: ['CON', 'STR', 'DEX', 'WIS', 'CHA', 'INT'], saves: [], arm: 'none', shield: 0, sets: [['Club', 'Sling'], ['Dagger', 'Dagger']], quickOnly: true,
      skills: ['Animal Handling', 'Perception'], feats: [] }
  }, X.classes);
  var CLASS_KEYS = Object.keys(CLASSES);

  // Species. size: allowed sizes. dv: darkvision feet.
  var SPECIES = merge({
    dragonborn: { name: 'Dragonborn', res: '{element}', size: ['Medium'], speed: 30, dv: 60, langs: ['Draconic'], hgt: [72, 80], age: 0.9,
      traits: [['Draconic Ancestry', 'trait', 'Resistance to {element} damage.'], ['Breath Weapon', 'action', 'Exhales {element} energy in a 15-foot Cone. Dexterity Saving Throw: DC {cdc}, each creature in the area. Failure: ({breath}) {element} damage; half on a success. Proficiency bonus times per Long Rest.']] },
    dwarf: { name: 'Dwarf', res: 'Poison', size: ['Medium'], speed: 30, dv: 120, langs: ['Dwarvish'], hgt: [48, 60], age: 4.2, hpPerLevel: 1,
      traits: [['Dwarven Resilience', 'trait', 'Resistance to Poison damage; Advantage on saves to avoid or end the Poisoned condition.'], ['Stonecunning', 'trait', 'Can sense tremors through stone for 10 minutes, Proficiency bonus times per Long Rest.']] },
    elf: { name: 'Elf', size: ['Medium'], speed: 30, dv: 60, langs: ['Elvish'], hgt: [60, 74], age: 8, skill: 'Perception',
      traits: [['Fey Ancestry', 'trait', 'Advantage on saves to avoid or end the Charmed condition.'], ['Trance', 'trait', 'Needs only 4 hours of trance instead of sleep, and can’t be put to sleep by magic.']] },
    gnome: { name: 'Gnome', size: ['Small'], speed: 30, dv: 60, langs: ['Gnomish'], hgt: [36, 48], age: 4.5,
      traits: [['Gnomish Cunning', 'trait', 'Advantage on Intelligence, Wisdom and Charisma saving throws.']] },
    goliath: { name: 'Goliath', size: ['Medium'], speed: 35, dv: 0, langs: ['Giant'], hgt: [84, 96], age: 0.9,
      traits: [['Powerful Build', 'trait', 'Advantage on checks to end the Grappled condition; counts as one size larger for carrying.'], ['Stone’s Endurance', 'reaction', 'Reduces damage it takes by 1d12 + its Constitution modifier. Proficiency bonus times per Long Rest.']] },
    halfling: { name: 'Halfling', size: ['Small'], speed: 30, dv: 0, langs: [], hgt: [32, 40], age: 1.6,
      traits: [['Brave', 'trait', 'Advantage on saves to avoid or end the Frightened condition.'], ['Luck', 'trait', 'Rerolls a 1 on a d20 Test and must use the new roll.'], ['Halfling Nimbleness', 'trait', 'Can move through the space of any creature larger than it.']] },
    human: { name: 'Human', size: ['Medium', 'Small'], speed: 30, dv: 0, langs: [], hgt: [60, 76], age: 1, extraSkill: true,
      traits: [['Resourceful', 'trait', 'Gains Heroic Inspiration after a Long Rest.'], ['Skillful', 'trait', 'Proficient in one extra skill.']] },
    orc: { name: 'Orc', size: ['Medium'], speed: 30, dv: 120, langs: ['Orc'], hgt: [72, 84], age: 0.85,
      traits: [['Adrenaline Rush', 'bonus', 'Takes the Dash action and gains Temporary HP equal to its Proficiency bonus. Proficiency bonus times per Short Rest.'], ['Relentless Endurance', 'trait', 'Once per Long Rest, when reduced to 0 HP but not killed, it drops to 1 HP instead.']] },
    tiefling: { name: 'Tiefling', res: 'Fire', size: ['Medium', 'Small'], speed: 30, dv: 60, langs: ['Infernal'], hgt: [60, 74], age: 1,
      traits: [['Fiendish Legacy', 'trait', 'Resistance to Fire damage; knows the Fire Bolt cantrip and later Hellish Rebuke and Darkness.'], ['Otherworldly Presence', 'trait', 'Knows the Thaumaturgy cantrip.']] }
  }, X.species);
  var SPECIES_KEYS = Object.keys(SPECIES);
  var ELEMENTS = ['Fire', 'Cold', 'Lightning', 'Acid', 'Poison'];

  // Roles: likely classes, level range, equipment, skills, alignment lean, clothes.
  var ROLES = merge({
    guard: { name: 'Guard', cls: ['fighter'], lv: [1, 3], eq: 1, sk: ['Perception'], al: 'lawful', wear: 'a watch tabard over mail' },
    soldier: { name: 'Soldier', cls: ['fighter', 'fighter', 'ranger'], lv: [2, 5], eq: 1, sk: ['Athletics'], al: 'lawful', wear: 'a soldier’s uniform with a unit badge' },
    knight: { name: 'Knight', cls: ['fighter', 'paladin'], lv: [5, 9], eq: 2, sk: ['Athletics', 'Persuasion'], al: 'lawful', wear: 'polished armor with a house crest' },
    noble: { name: 'Noble', cls: ['bard', 'fighter', 'paladin', 'rogue'], lv: [2, 6], eq: 2, sk: ['Persuasion', 'History'], al: 'any', wear: 'rich clothes and a signet ring' },
    merchant: { name: 'Merchant', cls: ['rogue', 'bard', 'commoner'], lv: [1, 3], eq: 2, sk: ['Persuasion', 'Insight'], al: 'neutral', wear: 'a merchant’s fine doublet with a coin purse' },
    priest: { name: 'Priest', cls: ['cleric'], lv: [3, 7], eq: 1, sk: ['Religion', 'Insight'], al: 'good', wear: 'priestly vestments with a holy symbol' },
    healer: { name: 'Healer', cls: ['cleric', 'druid'], lv: [1, 5], eq: 1, sk: ['Medicine'], al: 'good', wear: 'a plain robe with bundles of herbs' },
    cultist: { name: 'Cultist', cls: ['warlock', 'cleric'], lv: [1, 5], eq: 0, sk: ['Deception', 'Religion'], al: 'evil', wear: 'a hooded robe stitched with strange symbols' },
    bandit: { name: 'Bandit', cls: ['rogue', 'fighter', 'barbarian'], lv: [1, 4], eq: 0, sk: ['Intimidation', 'Stealth'], al: 'chaotic', wear: 'patched leathers and a scarf over the face' },
    thief: { name: 'Thief', cls: ['rogue'], lv: [2, 6], eq: 1, sk: ['Stealth', 'Sleight of Hand'], al: 'chaotic', wear: 'a dark cloak with many hidden pockets' },
    scholar: { name: 'Scholar', cls: ['wizard'], lv: [1, 5], eq: 1, sk: ['Arcana', 'History'], al: 'neutral', wear: 'ink-stained robes and spectacles' },
    mage: { name: 'Mage', cls: ['wizard', 'sorcerer', 'warlock'], lv: [5, 11], eq: 2, sk: ['Arcana'], al: 'any', wear: 'a robe embroidered with stars' },
    hunter: { name: 'Hunter', cls: ['ranger', 'druid'], lv: [2, 6], eq: 1, sk: ['Survival', 'Nature'], al: 'neutral', wear: 'hunting leathers and a fur mantle' },
    sailor: { name: 'Sailor', cls: ['fighter', 'rogue'], lv: [1, 4], eq: 1, sk: ['Athletics', 'Perception'], al: 'chaotic', wear: 'a salt-stained coat and a knitted cap' },
    innkeeper: { name: 'Innkeeper', cls: ['commoner', 'fighter', 'bard'], lv: [1, 3], eq: 1, sk: ['Insight', 'Persuasion'], al: 'good', wear: 'an apron over plain clothes' },
    adventurer: { name: 'Adventurer', cls: ['fighter', 'rogue', 'wizard', 'cleric', 'ranger', 'paladin', 'bard', 'barbarian', 'monk', 'druid', 'sorcerer', 'warlock'], lv: [3, 10], eq: 2, sk: ['Perception'], al: 'any', wear: 'travel-worn adventuring gear' },
    assassin: { name: 'Assassin', cls: ['rogue', 'monk'], lv: [7, 13], eq: 2, sk: ['Stealth', 'Deception'], al: 'evil', wear: 'dark, close-fitting clothes' },
    entertainer: { name: 'Entertainer', cls: ['bard'], lv: [1, 5], eq: 1, sk: ['Performance', 'Acrobatics'], al: 'chaotic', wear: 'bright, eye-catching clothes' },
    monk: { name: 'Monastery monk', cls: ['monk'], lv: [2, 8], eq: 1, sk: ['Religion', 'Insight'], al: 'lawful', wear: 'simple wrapped robes' },
    commoner: { name: 'Commoner', cls: ['commoner'], lv: [1, 1], eq: 0, sk: ['Animal Handling'], al: 'any', wear: 'plain homespun clothes' }
  }, X.roles);
  var ROLE_KEYS = Object.keys(ROLES);

  var ALIGN = { lawful: ['Lawful Good', 'Lawful Neutral', 'Lawful Neutral', 'Lawful Evil'], good: ['Lawful Good', 'Neutral Good', 'Neutral Good', 'Chaotic Good'],
    neutral: ['Neutral', 'Neutral', 'Lawful Neutral', 'Neutral Good'], evil: ['Lawful Evil', 'Neutral Evil', 'Chaotic Evil'], chaotic: ['Chaotic Neutral', 'Chaotic Good', 'Chaotic Neutral', 'Chaotic Evil'],
    any: ['Lawful Good', 'Neutral Good', 'Chaotic Good', 'Lawful Neutral', 'Neutral', 'Chaotic Neutral', 'Lawful Evil', 'Neutral Evil', 'Chaotic Evil'] };
  var ALL_ALIGN = ALIGN.any;
  var AGES = ['young', 'adult', 'middle-aged', 'old', 'venerable'], AGE_YEARS = [[16, 20], [21, 39], [40, 59], [60, 79], [80, 95]];
  var GENDERS = ['man', 'woman', 'nonbinary person'];
  var ATTITUDES = ['friendly', 'neutral', 'wary', 'hostile'];

  // Spell lists by class and spell level (SRD names; private pack can add more).
  var SPELLS = merge({
    wizard: [['Fire Bolt', 'Ray of Frost', 'Mage Hand', 'Light', 'Prestidigitation', 'Minor Illusion'], ['Magic Missile', 'Shield', 'Mage Armor', 'Burning Hands', 'Sleep', 'Detect Magic', 'Thunderwave'],
      ['Misty Step', 'Scorching Ray', 'Invisibility', 'Hold Person', 'Web', 'Mirror Image'], ['Fireball', 'Counterspell', 'Lightning Bolt', 'Fly', 'Dispel Magic'], ['Greater Invisibility', 'Ice Storm', 'Polymorph', 'Dimension Door'],
      ['Cone of Cold', 'Wall of Force', 'Hold Monster'], ['Chain Lightning', 'Globe of Invulnerability', 'Disintegrate'], ['Teleport', 'Finger of Death', 'Prismatic Spray'], ['Power Word Stun', 'Mind Blank'], ['Time Stop', 'Meteor Swarm', 'Power Word Kill']],
    sorcerer: [['Fire Bolt', 'Shocking Grasp', 'Mage Hand', 'Light', 'Prestidigitation'], ['Magic Missile', 'Shield', 'Burning Hands', 'Sleep', 'Charm Person'], ['Misty Step', 'Scorching Ray', 'Hold Person', 'Mirror Image'],
      ['Fireball', 'Lightning Bolt', 'Haste', 'Counterspell'], ['Greater Invisibility', 'Dimension Door', 'Banishment'], ['Cone of Cold', 'Hold Monster'], ['Chain Lightning', 'Disintegrate'], ['Finger of Death', 'Delayed Blast Fireball'], ['Sunburst', 'Power Word Stun'], ['Meteor Swarm', 'Wish']],
    warlock: [['Eldritch Blast', 'Mage Hand', 'Minor Illusion', 'Prestidigitation'], ['Charm Person', 'Hellish Rebuke', 'Protection from Evil and Good', 'Expeditious Retreat'], ['Hold Person', 'Invisibility', 'Misty Step', 'Darkness'],
      ['Counterspell', 'Fly', 'Hypnotic Pattern', 'Vampiric Touch'], ['Banishment', 'Dimension Door', 'Blight'], ['Hold Monster', 'Scrying'], ['Circle of Death', 'Eyebite'], ['Finger of Death', 'Plane Shift'], ['Demiplane', 'Power Word Stun'], ['Power Word Kill', 'Foresight']],
    cleric: [['Sacred Flame', 'Guidance', 'Light', 'Thaumaturgy', 'Spare the Dying'], ['Cure Wounds', 'Bless', 'Guiding Bolt', 'Shield of Faith', 'Healing Word', 'Command', 'Sanctuary'], ['Spiritual Weapon', 'Hold Person', 'Lesser Restoration', 'Silence', 'Aid'],
      ['Spirit Guardians', 'Revivify', 'Dispel Magic', 'Mass Healing Word', 'Remove Curse'], ['Guardian of Faith', 'Banishment', 'Death Ward', 'Freedom of Movement'], ['Flame Strike', 'Mass Cure Wounds', 'Greater Restoration', 'Raise Dead'],
      ['Heal', 'Harm', 'Blade Barrier'], ['Fire Storm', 'Regenerate', 'Resurrection'], ['Holy Aura', 'Earthquake'], ['Mass Heal', 'Gate']],
    druid: [['Produce Flame', 'Druidcraft', 'Guidance', 'Shillelagh'], ['Cure Wounds', 'Entangle', 'Thunderwave', 'Faerie Fire', 'Goodberry', 'Healing Word'], ['Moonbeam', 'Barkskin', 'Pass without Trace', 'Spike Growth', 'Flaming Sphere'],
      ['Call Lightning', 'Plant Growth', 'Conjure Animals', 'Sleet Storm'], ['Ice Storm', 'Polymorph', 'Stoneskin', 'Wall of Fire'], ['Insect Plague', 'Mass Cure Wounds', 'Tree Stride'], ['Sunbeam', 'Heal', 'Wall of Thorns'], ['Fire Storm', 'Regenerate'], ['Earthquake', 'Sunburst'], ['Storm of Vengeance', 'Shapechange']],
    bard: [['Vicious Mockery', 'Minor Illusion', 'Mage Hand', 'Light'], ['Healing Word', 'Charm Person', 'Faerie Fire', 'Thunderwave', 'Sleep', 'Hideous Laughter'], ['Hold Person', 'Invisibility', 'Shatter', 'Suggestion', 'Calm Emotions'],
      ['Hypnotic Pattern', 'Fear', 'Dispel Magic', 'Bestow Curse'], ['Greater Invisibility', 'Confusion', 'Polymorph', 'Dimension Door'], ['Hold Monster', 'Dominate Person', 'Mass Cure Wounds'], ['Mass Suggestion', 'Irresistible Dance', 'Eyebite'],
      ['Etherealness', 'Regenerate', 'Teleport'], ['Power Word Stun', 'Befuddlement'], ['Power Word Kill', 'Foresight']],
    paladin: [[], ['Bless', 'Cure Wounds', 'Shield of Faith', 'Command', 'Divine Favor', 'Heroism'], ['Aid', 'Magic Weapon', 'Find Steed', 'Lesser Restoration'], ['Revivify', 'Dispel Magic', 'Remove Curse', 'Daylight'], ['Banishment', 'Death Ward'], ['Dispel Evil and Good', 'Raise Dead']],
    ranger: [[], ['Hunter’s Mark', 'Cure Wounds', 'Goodberry', 'Fog Cloud', 'Longstrider'], ['Pass without Trace', 'Spike Growth', 'Lesser Restoration', 'Silence'], ['Conjure Animals', 'Protection from Energy', 'Water Breathing'], ['Freedom of Movement', 'Stoneskin'], ['Commune with Nature', 'Tree Stride']]
  }, X.spells);
  // spellsAdd: { class: [[cantrips], [level 1], …] } adds names to the lists above instead of replacing them.
  Object.keys(X.spellsAdd || {}).forEach(function (k) { var L = SPELLS[k] = SPELLS[k] || []; X.spellsAdd[k].forEach(function (names, i) { L[i] = L[i] || []; names.forEach(function (n) { if (L[i].indexOf(n) < 0) L[i].push(n); }); }); });
  // Damaging cantrips: [attack type (ranged/melee spell attack, or save ability), die, damage type, extra]
  var CANTRIP_DMG = { 'Fire Bolt': ['Ranged', 10, 'Fire', '120 ft'], 'Ray of Frost': ['Ranged', 8, 'Cold', '60 ft'], 'Shocking Grasp': ['Melee', 8, 'Lightning', 'Touch'],
    'Eldritch Blast': ['Ranged', 10, 'Force', '120 ft'], 'Produce Flame': ['Ranged', 8, 'Fire', '60 ft'], 'Sacred Flame': ['Dexterity', 8, 'Radiant', '60 ft'], 'Vicious Mockery': ['Wisdom', 6, 'Psychic', '60 ft'] };

  // ---------------- Names and description tables (the kit's own) ----------------
  var NAMES = merge({
    human: { man: ['Aldric', 'Bram', 'Cedric', 'Doran', 'Edmund', 'Garrick', 'Hal', 'Jory', 'Marten', 'Osric', 'Piers', 'Roland', 'Tomas', 'Wendel'],
      woman: ['Adela', 'Brenna', 'Cora', 'Elise', 'Greta', 'Hilde', 'Isolde', 'Jessa', 'Liesel', 'Maren', 'Nell', 'Rosalind', 'Tamsin', 'Wynne'],
      x: ['Ash', 'Briar', 'Lark', 'Rowan', 'Sage', 'Wren'], last: ['Ashford', 'Blackwood', 'Carver', 'Dunmore', 'Fairweather', 'Greaves', 'Hollins', 'Marsh', 'Redfern', 'Stone', 'Thatcher', 'Underhill', 'Vance', 'Whitlock'] },
    dwarf: { man: ['Brokk', 'Dhurrin', 'Gromli', 'Haldrek', 'Korvak', 'Mordrin', 'Osgar', 'Thorvald', 'Ulgrim', 'Vongrim'], woman: ['Ardis', 'Brunhild', 'Dagrun', 'Eskja', 'Gerda', 'Hildra', 'Kettra', 'Runa', 'Sigrid', 'Thyra'],
      x: ['Brask', 'Odrin', 'Torva'], last: ['Ironmantle', 'Stonebeard', 'Deepdelver', 'Hammerfall', 'Goldvein', 'Anvilborn', 'Coppertongue', 'Frostforge', 'Ashbrow', 'Cragsplitter'] },
    elf: { man: ['Aeroth', 'Caelir', 'Elandor', 'Faelan', 'Ilyndor', 'Lorvien', 'Sarethil', 'Thalion', 'Vaelis', 'Yrindel'], woman: ['Aerin', 'Celestra', 'Elowen', 'Faeryl', 'Ilsabet', 'Lithiel', 'Miravel', 'Naerith', 'Sylwen', 'Ythria'],
      x: ['Arenthil', 'Sylvar', 'Elarin'], last: ['Moonwhisper', 'Silverbough', 'Dawnsong', 'Starweaver', 'Leafshadow', 'Windrunner', 'Brightwater', 'Nightbloom'] },
    gnome: { man: ['Bimble', 'Dabbin', 'Fizzwick', 'Gribbin', 'Nobbin', 'Orbo', 'Pockle', 'Tibbit', 'Wizzle', 'Zigby'], woman: ['Bella', 'Dimma', 'Fennika', 'Jinny', 'Lolla', 'Mirrow', 'Nixie', 'Pippa', 'Tinsy', 'Wenna'],
      x: ['Pip', 'Tink', 'Quill'], last: ['Cogwhistle', 'Gearspring', 'Puddlefoot', 'Sparkfinger', 'Tumbletop', 'Brassbutton', 'Fiddlecrank', 'Thistledown'] },
    halfling: { man: ['Bramble', 'Corbin', 'Dunstan', 'Fennick', 'Hobb', 'Wilcot', 'Marlo', 'Barnaby', 'Rollo', 'Tobin'], woman: ['Amaryll', 'Bettony', 'Clover', 'Daisy', 'Elsie', 'Marigold', 'Peony', 'Primrose', 'Rosie', 'Tilly'],
      x: ['Jem', 'Tansy', 'Fen'], last: ['Applebrook', 'Butterwick', 'Cobblefoot', 'Goodcask', 'Hearthstone', 'Kettlewhistle', 'Meadowsweet', 'Puddingham', 'Thistlewood'] },
    dragonborn: { man: ['Arvakh', 'Brakkar', 'Durgash', 'Ghorvan', 'Kalrex', 'Morthak', 'Nazrith', 'Rhazen', 'Torvex', 'Vyrkas'], woman: ['Asrith', 'Bezka', 'Draxa', 'Isskara', 'Kethra', 'Myrrix', 'Saphra', 'Thessa', 'Vorra', 'Zyrka'],
      x: ['Vrak', 'Zessa', 'Orrin'], last: ['Ashscale', 'Brightclaw', 'Emberhorn', 'Flamecrest', 'Ironwing', 'Stormfang', 'Thunderhide', 'Vexmantle'] },
    goliath: { man: ['Agruk', 'Borak', 'Druun', 'Gothar', 'Kavan', 'Murok', 'Tharan', 'Vurak'], woman: ['Ama', 'Bekka', 'Ilra', 'Keela', 'Noru', 'Onka', 'Sefa', 'Tova'],
      x: ['Rook', 'Sky', 'Flint'], last: ['Stonefist', 'Cloudpeak', 'Hillstrider', 'Rockhewer', 'Skywatcher', 'Snowmantle'] },
    orc: { man: ['Brug', 'Durzog', 'Gorrak', 'Grumsh', 'Karg', 'Mogdar', 'Ruzag', 'Throk', 'Urgash', 'Zurn'], woman: ['Bazra', 'Druuna', 'Ghora', 'Kesha', 'Mogra', 'Ruka', 'Shara', 'Ulma', 'Vasha', 'Yazga'],
      x: ['Grask', 'Urza'], last: ['Bonebreaker', 'Skullsplitter', 'Ashtusk', 'Ironhide', 'Redfang', 'Grimjaw'] },
    tiefling: { man: ['Azrael', 'Baltheus', 'Corvax', 'Dravos', 'Malachar', 'Orpheon', 'Sethis', 'Zarek'], woman: ['Azura', 'Belphine', 'Carys', 'Dessia', 'Lilith', 'Morwen', 'Nyssa', 'Seraphel'],
      x: ['Ember', 'Vigil', 'Solace', 'Riddle', 'Mercy', 'Lament'], last: ['Ashborne', 'Embervale', 'Nightshade', 'Cinder', 'Duskmantle', ''] }
  }, X.names);
  var HAIR = ['black', 'dark brown', 'chestnut', 'auburn', 'copper-red', 'sandy blond', 'ash blond', 'silver-grey', 'white'];
  var HAIR_STYLE = ['cropped short', 'in a long braid', 'shaved at the sides', 'tied back', 'wild and unkempt', 'in neat curls', 'thinning on top', 'in many small braids', 'hidden under a hood'];
  var EYES = ['grey', 'green', 'hazel', 'brown', 'amber', 'pale blue', 'dark', 'deep blue'];
  var SKIN = { def: ['pale', 'fair', 'olive', 'tan', 'brown', 'dark brown', 'ruddy', 'freckled'], orc: ['grey-green', 'olive-green', 'ash-grey', 'mottled green'],
    tiefling: ['crimson', 'plum', 'ash-grey', 'bronze', 'pale lilac', 'deep blue'], goliath: ['stone-grey with dark mottling', 'pale grey with blue veining', 'tan with dark patches'],
    dragonborn: { Fire: ['red', 'brass'], Cold: ['white', 'silver'], Lightning: ['blue', 'bronze'], Acid: ['black', 'copper'], Poison: ['green'] } };
  var TIEF_EYES = ['solid gold', 'solid black', 'glowing red', 'silver'];
  var BUILD = { martial: ['broad-shouldered', 'muscular', 'wiry', 'stocky', 'lean', 'scarred and weathered'], caster: ['slender', 'thin', 'soft-bodied', 'stooped', 'graceful', 'gaunt'], other: ['plump', 'average-built', 'lanky', 'sturdy', 'slight'] };
  var MARKS = ['a scar across one cheek', 'a missing finger', 'a crooked nose', 'a snake tattoo on the neck', 'a gold tooth', 'an eyepatch', 'burn scars on both hands', 'ink-stained fingers',
    'a notched ear', 'a slight limp', 'freckles everywhere', 'a pierced eyebrow', 'a nervous tic in one eye', 'a beautiful singing voice', 'a fresh bruise', 'a ritual scar on the brow', 'a well-kept moustache', 'calloused hands'];
  var QUALITY = ['threadbare', 'practical', 'well-tailored', 'finely made'];
  var TRAITS = ['laughs too loudly at their own jokes', 'never forgets a face', 'is suspicious of magic', 'collects small trinkets', 'speaks bluntly', 'is endlessly curious',
    'is always hungry', 'counts everything', 'quotes old proverbs', 'is fiercely loyal to friends', 'hates being interrupted', 'is calm in a crisis', 'gossips about everyone', 'is polite to a fault',
    'gets lost in daydreams', 'distrusts strangers', 'loves a good wager', 'hums while working', 'is easily flattered', 'apologises constantly'];
  var IDEALS = { good: ['Charity: helping the needy comes first.', 'Protection: the weak deserve a shield.', 'Mercy: everyone deserves a second chance.'],
    evil: ['Power: the strong take what they want.', 'Greed: gold is the only true friend.', 'Revenge: old wrongs must be paid in blood.'],
    lawful: ['Order: rules keep everyone safe.', 'Duty: a promise is a promise.', 'Tradition: the old ways are the right ways.'],
    chaotic: ['Freedom: no one should wear chains.', 'Change: the world must be shaken up.', 'Independence: trust only yourself.'],
    neutral: ['Balance: too much of anything is dangerous.', 'Knowledge: understanding matters more than judging.', 'Live and let live.'] };
  var BONDS = ['protects a younger sibling', 'owes a debt to a crime boss', 'serves a temple that saved their life', 'is searching for a lost parent', 'guards a family heirloom',
    'is loyal to an old commander', 'loves someone who doesn’t know it', 'wants to restore their family’s name', 'swore an oath to a dying friend', 'is devoted to their hometown', 'keeps a promise to a mentor', 'cares for an old dog'];
  var FLAWS = ['drinks too much', 'can’t resist a pretty trinket', 'lies when cornered', 'is a coward when it counts', 'holds grudges forever', 'trusts the wrong people', 'is arrogant about their skills',
    'gambles away their pay', 'panics around the sea', 'can’t keep a secret', 'takes bribes', 'has a violent temper'];
  var VOICE = ['a deep, slow drawl', 'a quick, clipped voice', 'a soft whisper', 'a booming voice', 'a thick regional accent', 'a nasal, whiny tone', 'a melodic lilt', 'a gravelly rasp', 'a stammer when nervous', 'a formal, precise way of speaking'];
  var MANNER = ['taps fingers on everything', 'avoids eye contact', 'stands too close', 'cracks knuckles', 'chews on a pipe stem', 'tugs at an ear', 'paces while talking', 'keeps one hand on a weapon', 'fiddles with a coin', 'winks a lot'];
  var WANTS = ['wants to leave town before trouble arrives', 'wants a rival humiliated', 'wants to find a missing friend', 'wants enough coin to buy a farm', 'wants to be respected',
    'wants to learn a forbidden secret', 'wants revenge on a bandit gang', 'wants a quiet life', 'wants to prove their worth to a superior', 'wants to sell something suspicious'];
  var EPITHETS = ['Mudfoot', 'One-Eye', 'Scar', 'Grim', 'Old', 'Big', 'Little', 'Quick', 'Crooked', 'Red', 'Ashen', 'Hollow', 'Grinning', 'Limping', 'Loud', 'Silent'];
  var MONSTER_LOOKS = ['moves with a twitchy, restless energy', 'is covered in old battle scars', 'wears a necklace of small bones', 'has unusually bright eyes', 'carries a crude totem', 'is missing a chunk of one ear', 'smells strongly of the swamp', 'has a strange, lopsided gait', 'wears scraps of stolen armor', 'is larger than others of its kind'];
  var SECRETS = ['is secretly working for a rival faction', 'stole the money they live on', 'is the heir to a fallen noble house', 'has a bounty on their head in another city',
    'is under a curse that worsens each full moon', 'knows where a hidden treasure is buried', 'murdered someone years ago', 'is a spy for the local thieves’ guild', 'is not who they claim to be',
    'made a pact with a fiend', 'is hiding a wanted fugitive at home', 'can hear the dead whisper'];

  // ---------------- The draft (wizard state) ----------------
  function alignFor(role) { return pick(ALIGN[(ROLES[role] || {}).al || 'any'] || ALL_ALIGN); }
  function nameFor(sp, g) {
    var N = NAMES[sp] || NAMES.human, first = pick(g === 'man' ? N.man : g === 'woman' ? N.woman : (N.x || N.man).concat(N.man.slice(0, 2)));
    var last = pick(N.last || ['']);
    return (first + (last ? ' ' + last : '')).trim();
  }
  function rollField(D, f) {
    var R = ROLES[D.role] || ROLES.adventurer;
    if (f === 'role') D.role = pick(ROLE_KEYS.filter(function (k) { return k !== 'commoner'; }));
    if (f === 'level') D.level = between(R.lv[0], R.lv[1]);
    if (f === 'cls') { var cs = R.cls.filter(function (c) { return CLASSES[c] && !(D.kind === 'detailed' && CLASSES[c].quickOnly); }); D.cls = pick(cs.length ? cs : ['fighter']); D.clsName = ''; }
    if (f === 'species') D.species = chance(0.45) ? 'human' : pick(SPECIES_KEYS);
    if (f === 'size') D.size = pick((SPECIES[D.species] || SPECIES.human).size);
    if (f === 'gender') D.gender = chance(0.06) ? GENDERS[2] : pick(GENDERS.slice(0, 2));
    if (f === 'name') D.name = nameFor(D.species, D.gender);
    if (f === 'age') D.age = pick(['young', 'adult', 'adult', 'adult', 'middle-aged', 'middle-aged', 'old', 'venerable']);
    if (f === 'align') D.align = alignFor(D.role);
    if (f === 'equip') D.equip = EQUIP[Math.max(0, Math.min(3, R.eq + (chance(0.2) ? 1 : 0) - (chance(0.15) ? 1 : 0)))];
    if (f === 'sub') { D.subKey = pick(subsOf(D.cls).length ? subsOf(D.cls) : ['']); D.sub = ''; }
    if (f === 'attitude') D.attitude = pick(['friendly', 'neutral', 'neutral', 'wary', D.role === 'bandit' || D.role === 'cultist' || D.role === 'assassin' ? 'hostile' : 'neutral']);
  }
  var ORDER = ['role', 'level', 'cls', 'sub', 'species', 'size', 'gender', 'name', 'age', 'align', 'equip', 'attitude'];
  // Changing one field rerolls the fields that depend on it.
  var CASCADE = { role: ['level', 'cls', 'sub', 'align', 'equip', 'attitude'], cls: ['sub'], species: ['size', 'name'], gender: ['name'] };
  function newDraft(kind, role) {
    var D = { kind: kind || 'quick', vis: 'gm', sub: '' };
    if (role && ROLES[role]) D.role = role; else rollField(D, 'role');
    ORDER.slice(1).forEach(function (f) { rollField(D, f); });
    st().draft = D;
    return D;
  }

  // ---------------- Wizard card ----------------
  function opts(label, list) { return '&#63;{' + label + '&#124;' + list.map(function (o) { return q(o[0]) + '&#44;' + o[1]; }).join('&#124;') + '&#125;'; }
  function row(field, value, choose, custom) {
    return '<b>' + value + '</b> ' + (choose ? '[▾](!npc set ' + field + ' ' + choose + ')' : '') + (custom ? ' [✏️](!npc set ' + field + ' &#63;{' + custom + '&#125;)' : '') + ' [🎲](!npc roll ' + field + ')';
  }
  function draftCard() {
    var D = st().draft || newDraft();
    var C = CLASSES[D.cls] || CLASSES.fighter, S = SPECIES[D.species] || SPECIES.human, R = ROLES[D.role] || ROLES.adventurer;
    var clsList = CLASS_KEYS.filter(function (k) { return !(D.kind === 'detailed' && CLASSES[k].quickOnly); });
    clsList.sort(function (a, b) { return (R.cls.indexOf(a) < 0 ? 1 : 0) - (R.cls.indexOf(b) < 0 ? 1 : 0); });
    var lv = []; for (var i = 1; i <= 20; i++) lv.push([String(i) + (D.kind === 'quick' ? ' · CR ' + CR_OF[i] : ''), i]);
    lv.sort(function (a, b) { var r = R.lv; var ia = a[1] >= r[0] && a[1] <= r[1], ib = b[1] >= r[0] && b[1] <= r[1]; return (ia ? 0 : 1) - (ib ? 0 : 1) || a[1] - b[1]; });
    var f = [
      ['Kind', (D.kind === 'quick' ? '<b>⚡ Quick NPC</b> (stat block) · [📜 Detailed](!npc set kind detailed)' : '[⚡ Quick](!npc set kind quick) · <b>📜 Detailed NPC</b> (full class build)')],
      ['Role', row('role', ROLES[D.role] ? ROLES[D.role].name : clean(D.role), opts('Role', ROLE_KEYS.map(function (k) { return [ROLES[k].name, k]; })), 'Custom role - rules use Adventurer')],
      ['Level', row('level', D.level + (D.kind === 'quick' ? ' <i>(CR ' + CR_OF[D.level] + ')</i>' : ''), opts('Level', lv), '')],
      ['Class', row('cls', clean(D.clsName || C.name), opts('Class', clsList.map(function (k) { return [CLASSES[k].name + (R.cls.indexOf(k) >= 0 ? ' ★' : ''), k]; })), 'Class name shown on the sheet - rules stay ' + C.name)]
    ];
    var subs = subsOf(CLASSES[D.cls] ? D.cls : 'fighter');
    if (D.kind === 'detailed' && C.sub) f.push(['Subclass', subs.length > 1 ?
      row('sub', clean(D.sub || D.subKey || C.sub), opts('Subclass', subs.map(function (s) { return [s, s]; })), '').replace('[🎲]', '[✏️](!npc set subname &#63;{Subclass name&#125;) [🎲]') :
      '<b>' + clean(D.sub || C.sub) + '</b> [✏️](!npc set subname &#63;{Subclass name&#125;)']);
    f.push(['Species', row('species', SPECIES[D.species] ? S.name : clean(D.species), opts('Species', SPECIES_KEYS.map(function (k) { return [SPECIES[k].name, k]; })), 'Custom species - rules use Human')]);
    f.push(['Size', '<b>' + D.size + '</b>' + (S.size.length > 1 ? ' [▾](!npc set size ' + opts('Size', S.size.map(function (s) { return [s, s]; })) + ')' : '')]);
    f.push(['Name', row('name', clean(D.name), '', 'Name')]);
    f.push(['Gender', row('gender', cap(D.gender), opts('Gender', GENDERS.map(function (g) { return [cap(g), g.replace(/ /g, '_')]; })), 'Gender')]);
    f.push(['Age', row('age', cap(D.age), opts('Age', AGES.map(function (a) { return [cap(a), a]; })), '')]);
    f.push(['Alignment', row('align', D.align, opts('Alignment', ALL_ALIGN.concat(['Unaligned']).map(function (a) { return [a, a.replace(/ /g, '_')]; })), '')]);
    f.push(['Equipment', row('equip', cap(D.equip), opts('Equipment', [['Poor', 'poor'], ['Standard', 'standard'], ['Fine', 'fine'], ['Magic - adds magic items', 'magic']]), '')]);
    f.push(['Attitude', row('attitude', cap(D.attitude), opts('Attitude to the party', ATTITUDES.map(function (a) { return [cap(a), a]; })), '')]);
    f.push(['Journal', D.vis === 'gm' ? '<b>GM only</b> · [Players can see](!npc set vis all)' : '[GM only](!npc set vis gm) · <b>Players can see</b>']);
    f.push(['Make', '[✅ Create NPC](!npc create) [🎲 Reroll all](!npc new ' + D.kind + ')']);
    f.push(['Tip', '▾ pick from realistic options (★ = fits the role) · ✏️ type your own · 🎲 random. Changing the role or species rerolls what depends on it.']);
    gm(card('🧑 NPC generator', f));
  }
  function setField(D, f, val) {
    val = String(val || '').trim();
    if (!val) return;
    if (f === 'kind') { D.kind = val === 'detailed' ? 'detailed' : 'quick'; if (D.kind === 'detailed' && CLASSES[D.cls] && CLASSES[D.cls].quickOnly) rollField(D, 'cls'); return; }
    if (f === 'vis') { D.vis = val === 'all' ? 'all' : 'gm'; return; }
    if (f === 'level') { D.level = Math.max(1, Math.min(20, parseInt(val, 10) || 1)); return; }
    if (f === 'cls') { if (CLASSES[val]) { D.cls = val; D.clsName = ''; D.sub = ''; D.subKey = ''; } else D.clsName = val; return; }
    // sub: a subclass from the list (its features are used); any other text, or subname, only renames it on the sheet.
    if (f === 'sub') { if (subsOf(D.cls).indexOf(val) >= 0) { D.subKey = val; D.sub = ''; } else D.sub = val; return; }
    if (f === 'subname') { D.sub = val; return; }
    if (f === 'gender' || f === 'align') val = val.replace(/_/g, ' ');
    if (f === 'role' && !ROLES[val]) { D.role = val; (CASCADE.role || []).forEach(function (x) { rollField(D, x); }); return; }
    if (f === 'species' && !SPECIES[val]) { D.species = val; D.size = 'Medium'; D.name = nameFor('human', D.gender); return; }
    D[f] = val;
    (CASCADE[f] || []).forEach(function (x) { rollField(D, x); });
  }

  // ---------------- Shared build parts ----------------
  function abilityScores(C, level, detailed) {
    var arr = [15, 14, 13, 12, 10, 8], sc = {};
    C.pri.forEach(function (a, i) { sc[AB3[a]] = arr[i]; });
    sc[AB3[C.pri[0]]] += 2; sc[AB3[C.pri[1]]] += 1;
    [4, 8, 12, 16, 19].forEach(function (l) { if (level >= l) { var a = AB3[C.pri[0]]; if (sc[a] < 20) sc[a] = Math.min(20, sc[a] + 2); else { var b = AB3[C.pri[1]]; sc[b] = Math.min(20, sc[b] + 2); } } });
    if (!detailed) ABS.forEach(function (a) { if (chance(0.3)) sc[a] += pick([-1, 1]); });
    return sc;
  }
  function armorFor(C, eqI, sc) {
    var dex = mod(sc.Dexterity), out = { name: '', ac: 10 + dex, shield: false, note: '' };
    if (C.arm === 'barb') { out.ac = 10 + dex + mod(sc.Constitution); out.note = 'Unarmored Defense'; }
    else if (C.arm === 'monk') { out.ac = 10 + dex + mod(sc.Wisdom); out.note = 'Unarmored Defense'; }
    else if (C.arm === 'none') { if (C.mageArmor) { out.ac = 13 + dex; out.note = 'Mage Armor'; } }
    else if (C.arm) {
      out.name = ARMOR_BY[C.arm][eqI];
      var A = ARMOR[out.name]; out.ac = A[0] + Math.min(dex, A[1]); out.note = out.name;
      if (eqI === 3) { var plus = 1; out.ac += plus; out.name = '+' + plus + ' ' + out.name; out.note = out.name; }
    }
    if (C.shield && chance(C.shield)) { out.shield = true; out.ac += 2; out.note += (out.note ? ', ' : '') + 'Shield'; }
    return out;
  }
  function magicPlus(level) { return level >= 17 ? 3 : level >= 11 ? 2 : 1; }
  // An Attack integrant with its Damage child. The sheet adds proficiency + STR (melee) or DEX (ranged); attack.bonus corrects for finesse or spell attacks.
  function attackPair(add, o) {
    var atk = add(ent('Attack', { _reach: false, _reachText: o.range ? '' : '', actionType: o.actionType || 'Action', attack: { bonus: o.bonus || 0, proficiencyLevel: 'Proficient', type: o.type }, name: o.name, range: o.range || '' }));
    var kids = (o.dmg || []).map(function (x) {
      return add(ent('Damage', { _bonus: x.bonus || 0, _diceCount: x.n, ability: 'none', critDiceSize: '', damageType: x.type, diceSize: 'd' + x.size, name: o.name + ' Damage', overrideCrit: false, parentID: atk._id }))._id;
    });
    atk.childIDs = JSON.stringify(kids);
    return atk;
  }
  function weaponAttack(add, wname, sc, level, magic, actionType) {
    var W = WEAPONS[wname]; if (!W) return null;
    var str = mod(sc.Strength), dex = mod(sc.Dexterity), kind = W[3];
    var useDex = kind === 'r' || ((kind === 'f' || kind === 'ft') && dex > str);
    var abil = useDex ? dex : str, type = kind === 'r' ? 'Ranged' : 'Melee';
    var plus = magic ? magicPlus(level) : 0;
    var bonus = (type === 'Melee' ? abil - str : abil - dex) + plus;
    var name = (plus ? '+' + plus + ' ' : '') + wname + (kind === 't' || kind === 'ft' ? '' : '');
    return attackPair(add, { name: name, type: type, bonus: bonus, range: W[4] || '', actionType: actionType, dmg: [{ n: W[0], size: W[1], type: W[2], bonus: abil + plus }] });
  }
  function fillText(t, ctx) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return ctx[k] !== undefined ? ctx[k] : m; }); }
  function casterInfo(C, level) {
    if (!C.caster) return null;
    var t = C.caster[0], max = t === 'full' ? Math.min(9, Math.ceil(level / 2)) : t === 'half' ? (level >= 17 ? 5 : level >= 13 ? 4 : level >= 9 ? 3 : level >= 5 ? 2 : 1) : Math.min(5, Math.ceil(level / 2));
    return { type: t, ab: AB3[C.caster[1]], max: max };
  }
  function cantripDice(level) { return level >= 17 ? 4 : level >= 11 ? 3 : level >= 5 ? 2 : 1; }
  function sample(list, n) { var a = list.slice(), out = []; while (a.length && out.length < n) out.push(a.splice(d(a.length) - 1, 1)[0]); return out; }

  // ---------------- Description ----------------
  function describe(D, C, S) {
    var sp = SPECIES[D.species] ? D.species : 'human', SS = SPECIES[sp];
    var small = D.size === 'Small' && sp !== 'gnome' && sp !== 'halfling';
    var h = small ? between(36, 48) : between(SS.hgt[0], SS.hgt[1]);
    var ht = Math.floor(h / 12) + '′' + (h % 12) + '″';
    var martial = ['barbarian', 'fighter', 'paladin', 'ranger', 'monk'].indexOf(D.cls) >= 0, caster = ['wizard', 'sorcerer', 'warlock', 'cleric', 'druid', 'bard'].indexOf(D.cls) >= 0;
    var build = pick(martial ? BUILD.martial : caster ? BUILD.caster : BUILD.other);
    var ageIdx = Math.max(0, AGES.indexOf(D.age)), yrs = AGE_YEARS[ageIdx].map(function (y) { return Math.round(y * (SS.age || 1)); });
    var years = between(yrs[0], yrs[1]);
    var skin, hair, eyes = pick(EYES);
    if (sp === 'dragonborn') { skin = pick(SKIN.dragonborn[D.element] || ['bronze']) + ' scales'; hair = 'a crest of ' + pick(['short horns', 'swept-back horns', 'bony frills']); }
    else {
      skin = pick(SKIN[sp] || SKIN.def) + ' skin';
      var hc = ageIdx >= 3 ? pick(['silver-grey', 'white', 'iron-grey']) : pick(HAIR);
      hair = (sp === 'goliath' && chance(0.6)) ? 'a bald head' : hc + ' hair ' + pick(HAIR_STYLE);
      if (sp === 'dwarf' && D.gender !== 'woman') hair += ' and a ' + pick(['braided', 'forked', 'bushy', 'neatly trimmed']) + ' beard';
      if (sp === 'tiefling') { eyes = pick(TIEF_EYES); hair += ', ' + pick(['curling ram horns', 'straight black horns', 'small nubs of horns', 'long swept-back horns']) + ' and a ' + pick(['restless', 'long', 'forked']) + ' tail'; }
      if (sp === 'orc') hair += ', with ' + pick(['small tusks', 'prominent tusks', 'one broken tusk']);
      if (sp === 'elf') hair += ', with ' + pick(['long', 'delicate', 'sharply pointed']) + ' ears';
    }
    var R = ROLES[D.role] || { name: clean(D.role), wear: 'practical travelling clothes' };
    var eqI = Math.max(0, EQUIP.indexOf(D.equip));
    var looks = cap(ht + ', ' + build + ', with ' + hair + ', ' + eyes + ' eyes and ' + skin + '. ' + cap(pick(MARKS)) + '. Wears ' + QUALITY[eqI] + ' clothes: ' + R.wear + '.');
    var axis = /Good/.test(D.align) ? 'good' : /Evil/.test(D.align) ? 'evil' : /Lawful/.test(D.align) ? 'lawful' : /Chaotic/.test(D.align) ? 'chaotic' : 'neutral';
    var tr = pick(TRAITS);
    if (D.monster) { // a copied monster: no human-style body details
      var mb = pick(BUILD.martial.concat(BUILD.other));
      looks = cap(D.size.toLowerCase() + ' ' + clean(D.species).toLowerCase() + ', ' + mb + ', with ' + pick(MARKS) + '. ' + cap(pick(MONSTER_LOOKS)) + '.');
      return { line: cap(D.age) + ' ' + clean(D.species).toLowerCase() + ', ' + mb + '; ' + tr + '.', looks: looks, years: 0,
        trait: cap(tr) + '.', ideal: pick(IDEALS[axis]), bond: cap(pick(BONDS)) + '.', flaw: cap(pick(FLAWS)) + '.',
        voice: cap(pick(VOICE)) + '; ' + pick(MANNER) + '.', want: cap(pick(WANTS)) + '.', secret: cap(pick(SECRETS)) + '.' };
    }
    return {
      line: cap(D.age) + ' ' + (SPECIES[D.species] ? SS.name.toLowerCase() : clean(D.species)) + ' ' + D.gender + ' (' + years + ' years), ' + ht + ', ' + build + '; ' + tr + '.',
      looks: looks, years: years,
      trait: cap(tr) + '.', ideal: pick(IDEALS[axis]), bond: cap(pick(BONDS)) + '.', flaw: cap(pick(FLAWS)) + '.',
      voice: cap(pick(VOICE)) + '; ' + pick(MANNER) + '.', want: cap(pick(WANTS)) + '.', secret: cap(pick(SECRETS)) + '.'
    };
  }
  function bioHtml(D, desc, title) {
    return '<h3>' + clean(D.name) + '</h3><p><i>' + clean(title) + '</i></p>' +
      '<h4>Appearance</h4><p>' + clean(desc.looks) + '</p>' +
      '<h4>Personality</h4><ul><li><b>Trait:</b> ' + clean(desc.trait) + '</li><li><b>Ideal:</b> ' + clean(desc.ideal) + '</li><li><b>Bond:</b> ' + clean(desc.bond) + '</li><li><b>Flaw:</b> ' + clean(desc.flaw) + '</li></ul>' +
      '<h4>Voice &amp; manner</h4><p>' + clean(desc.voice) + '</p><h4>Right now</h4><p>' + clean(desc.want) + '</p>';
  }
  function gmHtml(D, desc) {
    return '<p><b>Secret:</b> ' + clean(desc.secret) + '</p><p><b>Attitude to the party:</b> ' + cap(D.attitude) + '</p><p><i>Made by the NPC Kit.</i></p>';
  }

  // ---------------- Quick NPC (stat block) ----------------
  function buildQuick(D) {
    var C = CLASSES[D.cls] || CLASSES.fighter, S = SPECIES[D.species] || SPECIES.human, R = ROLES[D.role] || ROLES.adventurer;
    var L = D.level, cr = CR_OF[L], pb = pbForCr(cr), eqI = Math.max(0, EQUIP.indexOf(D.equip));
    var I = {}, add = function (e) { I[e._id] = e; return e; };
    var sc = abilityScores(C, L, false);
    ABS.forEach(function (a) { add(ent('Ability Score', { ability: a, calculation: 'Set Base', label: 'NPC Kit', valueFormula: vf(sc[a]) })); });
    var con = mod(sc.Constitution), avg = C.die / 2 + 1, hpPer = (S.hpPerLevel || 0);
    var hp = Math.max(1, C.die + (L - 1) * avg + L * (con + hpPer));
    add(ent('Hit Points', { calculation: 'Set Value', hitpointType: 'Maximum', isFixed: false, isTemp: false, valueFormula: vf(hp) }));
    var A = armorFor(C, eqI, sc);
    add(ent('Armor Class', { calculation: 'Set Base', defaultAbility: false, label: A.note || 'Natural', valueFormula: vf(A.ac) }));
    var speed = S.speed + (C === CLASSES.monk && L >= 2 ? (L >= 18 ? 30 : L >= 14 ? 25 : L >= 10 ? 20 : L >= 6 ? 15 : 10) : 0) + (C === CLASSES.barbarian && L >= 5 ? 10 : 0);
    add(ent('Speed', { calculation: 'Set Base', name: 'Walk', speed: 'Walk', valueFormula: vf(speed) }));
    if (S.dv) add(ent('Sense', { calculation: 'Set Base', ignoreValue: false, name: 'Darkvision', valueFormula: vf(S.dv) }));
    add(ent('Size', { name: D.size, sizeValue: D.size, source: 'Species' }));
    add(ent('Species', { name: SPECIES[D.species] ? S.name : clean(D.species), preventSubspecies: false }));
    add(ent('Class', { name: (D.clsName || C.name) + ' ' + L }));
    ['Common'].concat(S.langs || [], C.langs || []).forEach(function (l) { add(ent('Language', { name: l })); });
    (C.saves || []).forEach(function (s) { add(ent('Proficiency', { category: 'Saving Throw', increaseIfAlreadyAt: false, name: 'Saving Throw Proficiency', notes: '', proficiency: AB3[s], proficiencyLevel: 'Proficient', rollAbility: 'Query Attribute' })); });
    var skills = sample(C.skills || [], 2).concat(R.sk || []);
    if (S.skill) skills.push(S.skill);
    if (S.extraSkill) skills.push(pick(['Perception', 'Insight', 'Athletics', 'Persuasion']));
    skills.filter(function (s, i) { return skills.indexOf(s) === i; }).forEach(function (s) {
      add(ent('Proficiency', { category: 'Skill', increaseIfAlreadyAt: false, name: 'Skill Proficiency', notes: '', proficiency: s, proficiencyLevel: (C === CLASSES.rogue || C === CLASSES.bard) && L >= 6 && s === skills[0] ? 'Expertise' : 'Proficient', rollAbility: 'Query Attribute' }));
    });
    // Context for feature text
    var cm = casterInfo(C, L), spellMod = cm ? mod(sc[cm.ab]) : 0;
    var dc = 8 + pb + (cm ? spellMod : mod(sc[AB3[C.pri[0]]])), cdc = 8 + pb + con;
    D.element = D.element || pick(ELEMENTS);
    var ctx = { dc: dc, cdc: cdc, sneak: Math.ceil(L / 2), loh: 5 * L, chamod: sign(Math.max(1, mod(sc.Charisma))), element: D.element,
      breath: (L >= 17 ? 4 : L >= 11 ? 3 : L >= 5 ? 2 : 1) + 'd10', spark: (L >= 18 ? 4 : L >= 13 ? 3 : L >= 7 ? 2 : 1) + 'd8' };
    if (S.res) { var rs = fillText(S.res, ctx); add(ent('Defense', { damage: rs, defense: 'Resistance', name: rs + ' Resistance', source: 'Species' })); }
    // Weapons
    var set = pick(C.sets), magic = eqI === 3, gear = [];
    var melee = weaponAttack(add, set[0], sc, L, magic);
    gear.push((magic ? '+' + magicPlus(L) + ' ' : '') + set[0]);
    if (set[1] && set[1] !== set[0]) { weaponAttack(add, set[1], sc, L, false); gear.push(set[1]); }
    if (C.unarmed) {
      var md = L >= 17 ? 12 : L >= 11 ? 10 : L >= 5 ? 8 : 6, dexm = mod(sc.Dexterity), strm = mod(sc.Strength), best = Math.max(dexm, strm);
      attackPair(add, { name: 'Unarmed Strike', type: 'Melee', bonus: best - strm, dmg: [{ n: 1, size: md, type: 'Bludgeoning', bonus: best }] });
    }
    var extra = (C.multi || []).filter(function (l) { return L >= l; }).length;
    if (extra) add(ent('Action', { actionType: 'Action', description: 'Makes ' + ['', 'two', 'three', 'four'][extra + 1 > 3 ? 3 : extra] + ' attacks with its ' + set[0] + (C.unarmed ? ' or Unarmed Strike' : '') + '.', excludeFamilialResources: false, name: 'Multiattack' }));
    if (A.name) gear.push(A.name); if (A.shield) gear.push('Shield');
    // Class and species features
    var KIND = { action: 'Action', bonus: 'Bonus Action', reaction: 'Reaction' };
    (C.feats || []).filter(function (f) { return L >= f[0]; }).forEach(function (f) {
      var txt = fillText(f[3], ctx);
      if (KIND[f[2]]) add(ent('Action', { actionType: KIND[f[2]], description: txt, excludeFamilialResources: false, name: f[1] }));
      else add(ent('Features', { name: f[1], description: txt, source: 'Class' }));
    });
    (S.traits || []).forEach(function (t) {
      var txt = fillText(t[2], ctx);
      if (KIND[t[1]]) add(ent('Action', { actionType: KIND[t[1]], description: txt, excludeFamilialResources: false, name: t[0] }));
      else add(ent('Features', { name: t[0], description: txt, source: 'Species' }));
    });
    // Spellcasting (2024 stat-block style)
    if (cm) {
      var list = SPELLS[D.cls] || [], atkB = pb + spellMod;
      var nC = list[0] && list[0].length ? 2 + (L >= 4 ? 1 : 0) + (L >= 10 ? 1 : 0) : 0;
      var cantrips = sample(list[0] || [], nC);
      var dmgC = cantrips.filter(function (c) { return CANTRIP_DMG[c]; });
      if (list[0] && list[0].length && !dmgC.length) { var dc0 = (list[0] || []).filter(function (c) { return CANTRIP_DMG[c]; })[0]; if (dc0) { cantrips.push(dc0); dmgC.push(dc0); } }
      var two = [], one = [];
      for (var lvl = 1; lvl <= cm.max; lvl++) {
        var pool = list[lvl] || [];
        if (lvl === cm.max && cm.max > 1) one = one.concat(sample(pool, cm.max >= 6 ? 1 : 2));
        else two = two.concat(sample(pool, lvl >= cm.max - 1 ? 1 : 2));
      }
      if (cm.max === 1) { two = two.concat(one); one = []; }
      if (cm.type === 'pact' && L >= 11) for (var ma = 6; ma <= Math.min(9, 5 + Math.ceil((L - 10) / 2)); ma++) one = one.concat(sample(list[ma] || [], 1));
      var txt = 'Casts one of the following spells, using ' + cm.ab + ' as the spellcasting ability (spell save DC ' + (8 + atkB) + ', ' + sign(atkB) + ' to hit with spell attacks):';
      if (cantrips.length) txt += '\nAt will: ' + cantrips.join(', ');
      if (two.length) txt += '\n2/day each: ' + two.join(', ');
      if (one.length) txt += '\n1/day each: ' + one.join(', ');
      add(ent('Action', { actionType: 'Action', description: txt, excludeFamilialResources: false, name: 'Spellcasting' }));
      dmgC.forEach(function (c) {
        var K = CANTRIP_DMG[c], n = cantripDice(L), agon = c === 'Eldritch Blast' ? spellMod : 0;
        if (K[0] === 'Ranged' || K[0] === 'Melee') {
          var base = K[0] === 'Ranged' ? mod(sc.Dexterity) : mod(sc.Strength);
          var nm = c === 'Eldritch Blast' && n > 1 ? c + ' x' + n + ' beams' : c;
          attackPair(add, { name: nm, type: K[0], bonus: spellMod - base, range: K[3], dmg: [{ n: c === 'Eldritch Blast' ? 1 : n, size: K[1], type: K[2], bonus: agon }] });
        } else {
          add(ent('Action', { actionType: 'Action', name: c, excludeFamilialResources: false, description: K[0] + ' Saving Throw: DC ' + (8 + atkB) + ', one creature within ' + K[3] + '. Failure: (' + n + 'd' + K[1] + ') ' + K[2] + ' damage.' }));
        }
      });
    }
    if (eqI === 3) gear.push(pick(['Potion of Healing', 'Potion of Greater Healing', 'Ring of Protection', 'Cloak of Protection', 'Boots of Elvenkind']));
    var store = {
      integrants: { integrants: I }, hitpoints: { currentHP: hp },
      about: { aboutTabApperancesDisplayOrder: '[]', aboutTabCharacteristicsDisplayOrder: '[]', characteristics: { alignment: D.align, size: D.size } },
      character: { createdWithBuilder: false, creatureType: 'Humanoid', pronouns: '' },
      npc: { acNotes: A.note, challengeRating: cr, customXP: '', gear: gear.join(', '), habitat: '', legendaryActionSummary: '', mythicActionSummary: '', rollHP: L + 'd' + C.die + (L * (con + hpPer) ? sign(L * (con + hpPer)) : ''), treasure: '' }
    };
    return { store: store, appState: 'npc', hp: hp, ac: A.ac, sum: 'CR ' + cr + ' · ' + (D.clsName || C.name) + ' ' + L, xp: XP[cr] || 0 };
  }

  // ---------------- Detailed NPC (player layout) ----------------
  // Subclass features (SRD 5.2 subclasses; short summaries in the kit's own words): [level, name, summary]
  var SUBFEATS = merge({
    barbarian: [[3, 'Frenzy', 'While raging and using Reckless Attack, the first Strength hit each turn deals extra damage: a number of d6s equal to its Rage Damage bonus.'], [6, 'Mindless Rage', 'Immune to the Charmed and Frightened conditions while raging.'],
      [10, 'Retaliation', 'When a creature within 5 feet damages it, it can use its Reaction to make a melee attack against that creature.'], [14, 'Intimidating Presence', 'As a Bonus Action, frightens enemies within 30 feet that fail a Wisdom save.']],
    bard: [[3, 'Cutting Words', 'As a Reaction, spends a Bardic Inspiration die to subtract it from a creature’s attack roll, damage roll or ability check.'], [3, 'Bonus Proficiencies', 'Proficient in three extra skills.'],
      [6, 'Magical Discoveries', 'Learns two spells from any class’s list; they are always prepared.'], [14, 'Peerless Skill', 'Adds a Bardic Inspiration die to a failed ability check or attack roll.']],
    cleric: [[3, 'Disciple of Life', 'Healing spells restore extra HP equal to 2 + the spell’s level.'], [3, 'Preserve Life', 'Channel Divinity: shares out HP equal to 5 × its level among creatures within 30 feet (up to half their maximum).'],
      [6, 'Blessed Healer', 'Regains HP itself when it heals another creature with a spell.'], [17, 'Supreme Healing', 'Healing dice always roll their maximum.']],
    druid: [[3, 'Land’s Aid', 'Channels Wild Shape into a burst of thorny energy: damages enemies and heals an ally in a 10-foot Sphere.'], [6, 'Natural Recovery', 'Recovers some spell slots on a Short Rest once per Long Rest.'],
      [10, 'Nature’s Ward', 'Immune to the Poisoned condition and resistant to one damage type tied to its land.'], [14, 'Nature’s Sanctuary', 'Creates a protective grove that shelters allies.']],
    fighter: [[3, 'Improved Critical', 'Scores a Critical Hit on a 19 or 20.'], [3, 'Remarkable Athlete', 'Advantage on Initiative and Strength (Athletics) checks.'], [7, 'Additional Fighting Style', 'Gains a second Fighting Style.'],
      [10, 'Heroic Warrior', 'Gains Heroic Inspiration at the start of its turn if it has none.'], [15, 'Superior Critical', 'Scores a Critical Hit on an 18–20.'], [18, 'Survivor', 'Regains HP each turn while Bloodied, and has Advantage on Death Saving Throws.']],
    monk: [[3, 'Open Hand Technique', 'Flurry of Blows hits can knock a target Prone, push it 15 feet, or stop its Reactions.'], [6, 'Wholeness of Body', 'Heals itself as a Bonus Action a few times per Long Rest.'],
      [11, 'Fleet Step', 'Can take Step of the Wind right after another Bonus Action.'], [17, 'Quivering Palm', 'Sets deadly vibrations in a creature it hits; it can later end them for heavy Force damage on a failed Constitution save.']],
    paladin: [[3, 'Sacred Weapon', 'Channel Divinity: adds its Charisma modifier to attack rolls with one weapon for 10 minutes; the weapon sheds light.'], [7, 'Aura of Devotion', 'It and allies in its aura can’t be Charmed.'],
      [15, 'Smite of Protection', 'Divine Smite grants Half Cover to allies in its aura.'], [20, 'Holy Nimbus', 'Radiates sunlight that damages enemies and grants Advantage on saves against fiends and undead.']],
    ranger: [[3, 'Hunter’s Prey', 'Colossus Slayer: once per turn, +1d8 damage against a creature below its HP maximum.'], [3, 'Hunter’s Lore', 'Knows the Immunities, Resistances and Vulnerabilities of its Hunter’s Mark target.'],
      [7, 'Defensive Tactics', 'Escape the Horde: Opportunity Attacks against it have Disadvantage.'], [11, 'Superior Hunter’s Prey', 'Hunter’s Mark damage also hits a second creature nearby.'], [15, 'Superior Hunter’s Defense', 'Takes half damage from one attack as a Reaction and gains resistance to that type.']],
    rogue: [[3, 'Fast Hands', 'Cunning Action can also Use an Object or make a Sleight of Hand check.'], [3, 'Second-Story Work', 'Climb Speed equal to its Speed; jumps farther.'], [9, 'Supreme Sneak', 'Advantage on Stealth checks if it moves no more than half its Speed.'],
      [13, 'Use Magic Device', 'Ignores class and species requirements on magic items and can attune to more of them.'], [17, 'Thief’s Reflexes', 'Takes two turns in the first round of combat.']],
    sorcerer: [[3, 'Draconic Resilience', 'HP maximum +1 per Sorcerer level; while unarmored, AC is 10 + DEX + CHA modifiers.'], [6, 'Elemental Affinity', 'Resistance to one damage type and adds its CHA modifier to damage of that type.'],
      [14, 'Dragon Wings', 'Sprouts wings: Fly Speed 60 feet for an hour.'], [18, 'Dragon Companion', 'Can call a draconic spirit to fight at its side.']],
    warlock: [[6, 'Dark One’s Own Luck', 'Adds 1d10 to an ability check or saving throw a few times per Long Rest.'], [10, 'Fiendish Resilience', 'Picks a damage type to resist after each rest.'], [14, 'Hurl Through Hell', 'Sends a creature it hits on a terrifying trip through the lower planes for heavy Psychic damage.']],
    wizard: [[3, 'Evocation Savant', 'Adds evocation spells to its spellbook more cheaply.'], [3, 'Potent Cantrip', 'Creatures that succeed on a save against its damaging cantrips still take half damage.'],
      [10, 'Empowered Evocation', 'Adds its INT modifier to the damage of its evocation spells.'], [14, 'Overchannel', 'Deals maximum damage with a spell of level 1–5, at a cost.']]
  }, X.subfeats);
  // Extra class features the Detailed sheet lists (passive ones the Quick stat block leaves out).
  var MOREFEATS = {
    barbarian: [[1, 'Unarmored Defense', 'AC is 10 + DEX + CON modifiers while not wearing armor.'], [1, 'Weapon Mastery', 'Uses the mastery property of two kinds of weapons.'], [3, 'Primal Knowledge', 'Gains one more skill proficiency; can use Strength for some checks while raging.'], [5, 'Extra Attack', 'Attacks twice when taking the Attack action.'], [5, 'Fast Movement', 'Speed +10 feet while not wearing Heavy armor.'], [9, 'Brutal Strike', 'Trades Reckless Attack’s Advantage for an extra 1d10 damage and a special effect.'], [15, 'Persistent Rage', 'Rage only ends early if it chooses to end it or falls Unconscious.'], [18, 'Indomitable Might', 'Strength checks and saves use at least its Strength score.'], [20, 'Primal Champion', 'Strength and Constitution scores increase by 4, to a maximum of 25.']],
    bard: [[1, 'Spellcasting', 'Casts bard spells using Charisma.'], [2, 'Expertise', 'Doubles its proficiency bonus for two skills.'], [2, 'Jack of All Trades', 'Adds half its proficiency bonus to checks it isn’t proficient in.'], [5, 'Font of Inspiration', 'Regains Bardic Inspiration on a Short Rest.'], [10, 'Magical Secrets', 'Can prepare spells from the cleric, druid and wizard lists.'], [18, 'Superior Inspiration', 'Regains Bardic Inspiration when rolling Initiative with few left.'], [20, 'Words of Creation', 'Always has Power Word Heal and Power Word Kill prepared.']],
    cleric: [[1, 'Spellcasting', 'Casts cleric spells using Wisdom.'], [1, 'Divine Order', 'Protector (Heavy armor and martial weapons) or Thaumaturge (an extra cantrip).'], [5, 'Sear Undead', 'Turn Undead also deals Radiant damage.'], [7, 'Blessed Strikes', 'Adds 1d8 Radiant damage to a weapon hit or a cantrip once per turn.'], [10, 'Divine Intervention', 'Casts a cleric spell of level 5 or lower without a slot once per Long Rest.'], [20, 'Greater Divine Intervention', 'Can cast Wish through Divine Intervention.']],
    druid: [[1, 'Spellcasting', 'Casts druid spells using Wisdom.'], [1, 'Primal Order', 'Magician (an extra cantrip) or Warden (Medium armor and martial weapons).'], [2, 'Wild Companion', 'Can cast Find Familiar by spending a Wild Shape use.'], [5, 'Wild Resurgence', 'Trades spell slots and Wild Shape uses for each other.'], [7, 'Elemental Fury', 'Adds extra elemental damage to cantrips or weapon hits.'], [18, 'Beast Spells', 'Can cast spells while in Wild Shape.'], [20, 'Archdruid', 'Regains Wild Shape uses and stays young.']],
    fighter: [[1, 'Fighting Style', 'A combat speciality, such as Defense or Great Weapon Fighting.'], [1, 'Weapon Mastery', 'Uses the mastery property of three kinds of weapons.'], [2, 'Tactical Mind', 'Spends a Second Wind use to add 1d10 to a failed ability check.'], [5, 'Extra Attack', 'Attacks twice when taking the Attack action (three times at 11, four at 20).'], [5, 'Tactical Shift', 'Moves half its Speed without provoking when it uses Second Wind.'], [13, 'Studied Attacks', 'Has Advantage on its next attack against a creature it missed.']],
    monk: [[1, 'Unarmored Defense', 'AC is 10 + DEX + WIS modifiers while not wearing armor or a Shield.'], [2, 'Monk’s Focus', 'Focus Points fuel Flurry of Blows, Patient Defense and Step of the Wind.'], [2, 'Unarmored Movement', 'Speed increases while not wearing armor.'], [2, 'Uncanny Metabolism', 'Regains all Focus Points and heals when rolling Initiative, once per Long Rest.'], [4, 'Slow Fall', 'Reduces falling damage.'], [5, 'Extra Attack', 'Attacks twice when taking the Attack action.'], [6, 'Empowered Strikes', 'Unarmed Strikes can deal Force damage.'], [9, 'Acrobatic Movement', 'Moves along vertical surfaces and across liquids.'], [10, 'Heightened Focus', 'Flurry, Patient Defense and Step of the Wind get stronger.'], [13, 'Deflect Energy', 'Deflect Attacks works against any damage type.'], [14, 'Disciplined Survivor', 'Proficient in all saving throws.'], [15, 'Perfect Focus', 'Regains Focus Points when rolling Initiative with few left.'], [18, 'Superior Defense', 'Spends Focus Points for resistance to most damage for a minute.'], [20, 'Body and Mind', 'Dexterity and Wisdom scores increase by 4.']],
    paladin: [[1, 'Spellcasting', 'Casts paladin spells using Charisma.'], [1, 'Weapon Mastery', 'Uses the mastery property of two kinds of weapons.'], [2, 'Fighting Style', 'A combat speciality, such as Defense or Blessed Warrior.'], [3, 'Channel Divinity', 'Divine Sense and its oath’s option, a few times per rest.'], [5, 'Extra Attack', 'Attacks twice when taking the Attack action.'], [5, 'Faithful Steed', 'Always has Find Steed prepared.'], [9, 'Abjure Foes', 'Channel Divinity frightens nearby enemies.'], [10, 'Aura of Courage', 'It and allies in its aura can’t be Frightened.'], [11, 'Radiant Strikes', 'Melee weapon hits deal an extra 1d8 Radiant damage.'], [14, 'Restoring Touch', 'Lay on Hands can also remove conditions.'], [18, 'Aura Expansion', 'Its auras reach 30 feet.']],
    ranger: [[1, 'Spellcasting', 'Casts ranger spells using Wisdom.'], [1, 'Weapon Mastery', 'Uses the mastery property of two kinds of weapons.'], [2, 'Deft Explorer', 'Expertise in one skill and two extra languages.'], [2, 'Fighting Style', 'A combat speciality, such as Archery.'], [5, 'Extra Attack', 'Attacks twice when taking the Attack action.'], [9, 'Expertise', 'Expertise in two more skills.'], [10, 'Tireless', 'Gains Temporary HP and reduces Exhaustion on a Short Rest.'], [13, 'Relentless Hunter', 'Damage can’t break its Concentration on Hunter’s Mark.'], [14, 'Nature’s Veil', 'Turns Invisible briefly as a Bonus Action.'], [17, 'Precise Hunter', 'Advantage on attacks against its marked creature.'], [18, 'Feral Senses', 'Blindsight 30 feet.'], [20, 'Foe Slayer', 'Hunter’s Mark damage die becomes a d10.']],
    rogue: [[1, 'Expertise', 'Doubles its proficiency bonus for two skills.'], [1, 'Weapon Mastery', 'Uses the mastery property of two kinds of weapons.'], [3, 'Steady Aim', 'Gives itself Advantage on its next attack if it doesn’t move.'], [5, 'Cunning Strike', 'Trades Sneak Attack dice for effects like Poison or Trip.'], [11, 'Reliable Talent', 'Treats d20 rolls of 9 or lower as 10 on proficient checks.'], [14, 'Devious Strikes', 'More Cunning Strike options: Daze, Knock Out, Obscure.'], [15, 'Slippery Mind', 'Proficient in Wisdom and Charisma saving throws.'], [18, 'Elusive', 'Attack rolls against it can’t have Advantage.'], [20, 'Stroke of Luck', 'Turns a failed d20 Test into a 20 once per Short Rest.']],
    sorcerer: [[1, 'Spellcasting', 'Casts sorcerer spells using Charisma.'], [2, 'Font of Magic', 'Turns Sorcery Points into spell slots and back.'], [5, 'Sorcerous Restoration', 'Regains some Sorcery Points on a Short Rest.'], [7, 'Sorcery Incarnate', 'Can use Innate Sorcery by spending Sorcery Points and apply two Metamagic options.'], [20, 'Arcane Apotheosis', 'Uses one Metamagic option per turn for free while Innate Sorcery is active.']],
    warlock: [[1, 'Pact Magic', 'Casts warlock spells using Charisma; its few spell slots recover on a Short Rest.'], [2, 'Magical Cunning', 'Recovers half its Pact Magic slots once per Long Rest.'], [9, 'Contact Patron', 'Can cast Contact Other Plane to reach its patron.'], [11, 'Mystic Arcanum', 'Casts one spell of each high level once per Long Rest.'], [20, 'Eldritch Master', 'Magical Cunning recovers all its Pact Magic slots.']],
    wizard: [[1, 'Spellcasting', 'Casts wizard spells from its spellbook using Intelligence.'], [1, 'Ritual Adept', 'Casts ritual spells from its spellbook without preparing them.'], [2, 'Scholar', 'Expertise in one knowledge skill.'], [5, 'Memorize Spell', 'Swaps one prepared spell on a Short Rest.'], [18, 'Spell Mastery', 'Casts one level 1 and one level 2 spell at will.'], [20, 'Signature Spells', 'Two level 3 spells always prepared, each castable once per Short Rest without a slot.']]
  };
  var BACKGROUNDS = merge({
    acolyte: { name: 'Acolyte', skills: ['Insight', 'Religion'], tool: 'Calligrapher’s Supplies', desc: 'Served in a temple, learning its rites and the ways of the faithful.' },
    criminal: { name: 'Criminal', skills: ['Sleight of Hand', 'Stealth'], tool: 'Thieves’ Tools', desc: 'Made a living in the shadows, among pickpockets, smugglers and fences.' },
    sage: { name: 'Sage', skills: ['Arcana', 'History'], tool: 'Calligrapher’s Supplies', desc: 'Spent years among books and scrolls, studying lore and old secrets.' },
    soldier: { name: 'Soldier', skills: ['Athletics', 'Intimidation'], tool: 'Gaming Set', desc: 'Trained and served in an army, a city watch or a mercenary company.' }
  }, X.backgrounds);
  var ROLE_BG = { priest: 'acolyte', healer: 'acolyte', cultist: 'acolyte', monk: 'acolyte', bandit: 'criminal', thief: 'criminal', assassin: 'criminal', sailor: 'criminal',
    scholar: 'sage', mage: 'sage', guard: 'soldier', soldier: 'soldier', knight: 'soldier', hunter: 'soldier' };
  merge(ROLE_BG, X.roleBg); // the private pack can map roles to its own backgrounds
  // Subclasses: each class's SRD one, then any the pack adds in X.subclasses[class] = { 'Name': [[level, 'Feature', 'Summary'], …] }.
  function subsOf(key) { var C = CLASSES[key], out = C && C.sub ? [C.sub] : []; Object.keys((X.subclasses || {})[key] || {}).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); }); return out; }
  function subFeats(key, name) { var p = ((X.subclasses || {})[key] || {})[name]; return p || ((CLASSES[key] && name === CLASSES[key].sub) ? SUBFEATS[key] || [] : []); }
  var FULL_SLOTS = [[], [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1],
    [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1]];
  var PREPARED = { full: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22], sorcerer: [2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
    pact: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15], half: [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15] };
  var CANTRIPS = { bard: 2, cleric: 3, druid: 2, sorcerer: 4, warlock: 2, wizard: 3 };
  function step(L, list) { var n = 0; list.forEach(function (l) { if (L >= l) n++; }); return n; }
  // Class resources: [name, max, short rest?]
  function resources(key, L, sc) {
    var cha = Math.max(1, mod(sc.Charisma)), out = [];
    if (key === 'barbarian') out.push(['Rage', [2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6][L - 1], true]);
    if (key === 'bard') out.push(['Bardic Inspiration', cha, L >= 5]);
    if (key === 'cleric' && L >= 2) out.push(['Channel Divinity', L >= 18 ? 4 : L >= 6 ? 3 : 2, true]);
    if (key === 'druid' && L >= 2) out.push(['Wild Shape', L >= 17 ? 4 : L >= 6 ? 3 : 2, true]);
    if (key === 'fighter') { out.push(['Second Wind', L >= 10 ? 4 : L >= 4 ? 3 : 2, true]); if (L >= 2) out.push(['Action Surge', L >= 17 ? 2 : 1, true]); if (L >= 9) out.push(['Indomitable', L >= 17 ? 3 : L >= 13 ? 2 : 1, false]); }
    if (key === 'monk' && L >= 2) out.push(['Focus Points', L, true]);
    if (key === 'paladin') { out.push(['Lay on Hands', 5 * L, false]); if (L >= 3) out.push(['Channel Divinity', L >= 11 ? 3 : 2, true]); }
    if (key === 'ranger') out.push(['Favored Enemy', [2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6][L - 1], false]);
    if (key === 'sorcerer') { out.push(['Innate Sorcery', 2, false]); if (L >= 2) out.push(['Sorcery Points', L, false]); }
    if (key === 'wizard') out.push(['Arcane Recovery', 1, false]);
    return out;
  }
  function spellInfo(name, level) {
    var norm = function (s) { return String(s).toLowerCase().replace(/[’']/g, ''); }, SD = KitHooks.spellData || {};
    var K = SD[name] || SD[Object.keys(SD).filter(function (k) { return norm(k) === norm(name); })[0]] || {};
    return { school: K.school || '', castingTime: K.castingTime || 'Action', range: K.range || '', duration: K.duration || '', concentration: !!K.concentration,
      components: K.components || { verbal: true, somatic: true }, description: K.description || ('See the ' + name + ' spell (SRD 5.2).'), level: level };
  }
  function buildDetailed(D) {
    var key = CLASSES[D.cls] && !CLASSES[D.cls].quickOnly ? D.cls : 'fighter';
    var C = CLASSES[key], S = SPECIES[D.species] || SPECIES.human, L = D.level, pb = pbForLevel(L), eqI = Math.max(0, EQUIP.indexOf(D.equip));
    var I = {}, add = function (e) { I[e._id] = e; return e; };
    var cname = D.clsName || C.name, subKey = D.subKey && subsOf(key).indexOf(D.subKey) >= 0 ? D.subKey : C.sub, subName = D.sub || subKey || '';
    var sc = abilityScores(C, L, true);
    ABS.forEach(function (a) { add(ent('Ability Score', { ability: a, calculation: 'Set Base', label: 'NPC Kit', valueFormula: vf(sc[a]) })); });
    // Class, levels, subclass
    var cls = add(ent('Class', { name: cname, source: 'Custom' })), sub = null;
    if (L >= 3 && subName) sub = add(ent('Subclass', { name: subName, parentID: cls._id, source: 'Class', sourceID: cls._id }));
    for (var lv = 1; lv <= L; lv++) add(ent('Class Level', { classID: cls._id, level: lv, name: cname, parentID: cls._id, source: 'Class', subClassID: sub && lv >= 3 ? sub._id : '', totalLevel: lv }));
    var draconic = key === 'sorcerer' && sub && /Draconic/i.test(subName);
    // Hit points: max die at level 1, then the average, plus CON each level
    var con = mod(sc.Constitution), avg = C.die / 2 + 1, perL = (S.hpPerLevel || 0) + (draconic ? 1 : 0);
    add(ent('Hit Points', { calculation: 'Modify', hitpointType: 'Maximum', isFixed: true, isTemp: false, label: 'Hit Points - Max - Level 1', name: 'Hit Points - Max - Level 1', source: 'Class', valueFormula: { ability: { add: true, name: 'Constitution' }, flatValue: C.die } }));
    for (lv = 2; lv <= L; lv++) add(ent('Hit Points', { calculation: 'Modify', hitpointType: 'Maximum', isFixed: false, isTemp: false, label: 'Hit Points - Average - Level ' + lv, name: 'Hit Points - Average - Level ' + lv, source: 'Class', valueFormula: { ability: { add: true, name: 'Constitution' }, flatValue: avg } }));
    if (perL) add(ent('Hit Points', { calculation: 'Modify', hitpointType: 'Maximum', isFixed: false, isTemp: false, name: 'Hit Points - Species and features', source: 'Species', valueFormula: vf(perL * L) }));
    var hp = C.die + (L - 1) * avg + L * (con + perL);
    add(ent('Hit Dice', { ability: 'Constitution', classID: cls._id, dieCount: L, dieSize: C.die, name: cname + ' Hit Dice', recovery: 'Long', source: 'Class' }));
    // Armor class
    var A = armorFor(C, eqI, sc);
    if (draconic && !A.name) { A.ac = 10 + mod(sc.Dexterity) + mod(sc.Charisma) + (A.shield ? 2 : 0); A.note = 'Draconic Resilience'; }
    // The player layout adds the DEX modifier to a Set Base AC, so store the AC without it.
    add(ent('Armor Class', { calculation: 'Set Base', defaultAbility: false, label: A.note || 'Unarmored', name: (A.note || 'Unarmored') + ' AC', valueFormula: vf(A.ac - mod(sc.Dexterity)) }));
    // Species, size, background, speed, senses, languages
    add(ent('Species', { name: SPECIES[D.species] ? S.name : clean(D.species), preventSubspecies: false }));
    add(ent('Size', { name: D.size, sizeValue: D.size, source: 'Species' }));
    var bgKey = ROLE_BG[D.role] || pick(Object.keys(BACKGROUNDS)), BG = BACKGROUNDS[bgKey] || BACKGROUNDS.soldier;
    add(ent('Background', { name: BG.name, description: BG.desc, source: 'Custom' }));
    var speed = S.speed + (key === 'monk' && L >= 2 && !A.name ? (L >= 18 ? 30 : L >= 14 ? 25 : L >= 10 ? 20 : L >= 6 ? 15 : 10) : 0) + (key === 'barbarian' && L >= 5 ? 10 : 0) + (key === 'ranger' && L >= 6 ? 10 : 0);
    add(ent('Speed', { calculation: 'Set Base', name: 'Walk', speed: 'Walk', valueFormula: vf(speed) }));
    if (S.dv) add(ent('Sense', { calculation: 'Set Base', ignoreValue: false, name: 'Darkvision', valueFormula: vf(S.dv) }));
    ['Common'].concat(S.langs || [], C.langs || []).forEach(function (l) { add(ent('Language', { name: l })); });
    D.element = D.element || pick(ELEMENTS);
    if (S.res) { var rs = S.res.replace('{element}', D.element); add(ent('Defense', { damage: rs, defense: 'Resistance', name: rs + ' Resistance', source: 'Species' })); }
    // Proficiencies
    function prof(cat, what, src, lvl) { add(ent('Proficiency', { category: cat, increaseIfAlreadyAt: false, name: what + ' Proficiency', notes: '', proficiency: what, proficiencyLevel: lvl || 'Proficient', rollAbility: 'Query Attribute', source: src })); }
    (C.saves || []).forEach(function (s) { prof('Saving Throw', AB3[s], 'Class'); });
    var expertise = { rogue: L >= 6 ? 4 : 2, bard: L >= 9 ? 4 : L >= 2 ? 2 : 0, ranger: L >= 9 ? 3 : L >= 2 ? 1 : 0, wizard: L >= 2 ? 1 : 0 }[key] || 0;
    var skills = BG.skills.slice();
    sample((C.skills || []).filter(function (s) { return skills.indexOf(s) < 0; }), key === 'rogue' ? 4 : key === 'bard' || key === 'ranger' ? 3 : 2).forEach(function (s) { skills.push(s); });
    if (S.skill && skills.indexOf(S.skill) < 0) skills.push(S.skill);
    if (S.extraSkill) { var ex = ['Perception', 'Insight', 'Athletics', 'Persuasion', 'Survival'].filter(function (s) { return skills.indexOf(s) < 0; }); if (ex.length) skills.push(pick(ex)); }
    skills.forEach(function (s, i) { prof('Skill', s, i < 2 ? 'Background' : 'Class', i >= 2 && i < 2 + expertise ? 'Expertise' : 'Proficient'); });
    if (BG.tool) prof('Tool', BG.tool, 'Background');
    var martial = ['barbarian', 'fighter', 'paladin', 'ranger'].indexOf(key) >= 0;
    prof('Weapon', 'Simple', 'Class'); if (martial) prof('Weapon', 'Martial', 'Class');
    var armorProf = { barbarian: ['Light', 'Medium', 'Shield'], bard: ['Light'], cleric: ['Light', 'Medium', 'Shield'], druid: ['Light', 'Shield'], fighter: ['Light', 'Medium', 'Heavy', 'Shield'],
      paladin: ['Light', 'Medium', 'Heavy', 'Shield'], ranger: ['Light', 'Medium', 'Shield'], rogue: ['Light'], warlock: ['Light'] }[key] || [];
    armorProf.forEach(function (a) { prof('Armor', a, 'Class'); });
    // Features: class (quick ones + passive ones), subclass, species, ASIs
    var cm = casterInfo(C, L), spellMod = cm ? mod(sc[cm.ab]) : 0;
    var ctx = { dc: 8 + pb + (cm ? spellMod : mod(sc[AB3[C.pri[0]]])), cdc: 8 + pb + con, sneak: Math.ceil(L / 2), loh: 5 * L, chamod: sign(Math.max(1, mod(sc.Charisma))), element: D.element,
      breath: (L >= 17 ? 4 : L >= 11 ? 3 : L >= 5 ? 2 : 1) + 'd10', spark: (L >= 18 ? 4 : L >= 13 ? 3 : L >= 7 ? 2 : 1) + 'd8' };
    var KIND = { action: 'Action', bonus: 'Bonus Action', reaction: 'Reaction' };
    function feat(name, desc, src, kind) {
      add(ent('Features', { name: name, description: desc, source: src }));
      if (KIND[kind]) add(ent('Action', { actionType: KIND[kind], description: desc, excludeFamilialResources: false, name: name }));
    }
    var seen = cm ? { Spellcasting: 1 } : {};
    (MOREFEATS[key] || []).concat(C.feats || []).filter(function (f) { return L >= f[0]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (f) {
      if (seen[f[1]]) return; seen[f[1]] = 1;
      feat(f[1], fillText(f[f.length - 1], ctx), 'Class', f.length > 3 ? f[2] : 'trait');
    });
    if (sub) subFeats(key, subKey).filter(function (f) { return L >= f[0] && !seen[f[1]]; }).forEach(function (f) { seen[f[1]] = 1; feat(f[1], f[2], 'Class', /Reaction/.test(f[2]) && /As a Reaction/.test(f[2]) ? 'reaction' : 'trait'); });
    (S.traits || []).forEach(function (t) { feat(t[0], fillText(t[2], ctx), 'Species', t[1]); });
    [4, 8, 12, 16, 19].filter(function (l) { return L >= l; }).forEach(function (l) { add(ent('Features', { name: 'Ability Score Improvement (level ' + l + ')', description: 'Raised ' + C.pri[0] + ' (or ' + C.pri[1] + ' once ' + C.pri[0] + ' reached 20).', source: 'Class' })); });
    // Resources
    resources(key, L, sc).forEach(function (r) {
      var rr = { 'Long Rest': { type: 'Full' } }; if (r[2]) rr['Short Rest'] = { type: 'Full' };
      add(ent('Resource', { maxValueFormula: vf(r[1]), name: r[0], recoveryRate: rr, source: 'Class', value: r[1] }));
    });
    // Weapons and attacks
    var set = pick(C.sets), magic = eqI === 3, items = [];
    weaponAttack(add, set[0], sc, L, magic);
    items.push([(magic ? '+' + magicPlus(L) + ' ' : '') + set[0], set[0], 1]);
    if (set[1] && set[1] !== set[0]) { weaponAttack(add, set[1], sc, L, false); items.push([set[1], set[1], set[1] === 'Dagger' || set[1] === 'Dart' || set[1] === 'Javelin' || set[1] === 'Handaxe' ? 4 : 1]); }
    if (C.unarmed) {
      var md = L >= 17 ? 12 : L >= 11 ? 10 : L >= 5 ? 8 : 6, best = Math.max(mod(sc.Dexterity), mod(sc.Strength));
      attackPair(add, { name: 'Unarmed Strike (Martial Arts)', type: 'Melee', bonus: best - mod(sc.Strength), dmg: [{ n: 1, size: md, type: 'Bludgeoning', bonus: best }] });
    }
    // Spellcasting
    if (cm) {
      var sf = add(ent('Features', { name: 'Spellcasting', description: 'Casts ' + C.name.toLowerCase() + ' spells using ' + cm.ab + ' (save DC ' + (8 + pb + spellMod) + ', ' + sign(pb + spellMod) + ' to hit).', source: 'Class' }));
      add(ent('Spellcasting', { ability: cm.ab, casterType: cm.type === 'half' ? 'half' : cm.type === 'pact' ? 'pact' : 'full', name: cname, overviewDisplay: true, parentID: sf._id, source: 'Class', sourceID: cls._id }));
      var slots = cm.type === 'full' ? FULL_SLOTS[L] : cm.type === 'half' ? FULL_SLOTS[Math.ceil(L / 2)] : null;
      if (slots) slots.forEach(function (n, i) { add(ent('Spell Slot', { _slotType: 'full', calculation: 'Set Base', name: cname + ' Level ' + (i + 1) + ' Spell Slots', parentID: sf._id, source: 'Class', spellLevel: i + 1, valueFormula: vf(n) })); });
      else add(ent('Spell Slot', { _slotType: 'pact', calculation: 'Set Base', name: cname + ' Pact Magic Slots', parentID: sf._id, source: 'Class', spellLevel: cm.max, valueFormula: vf(L >= 17 ? 4 : L >= 11 ? 3 : L >= 2 ? 2 : 1) }));
      var list = SPELLS[key] || [], nPrep = (PREPARED[key === 'sorcerer' ? 'sorcerer' : cm.type] || PREPARED.full)[L - 1];
      add(ent('Prepared Spell Slot', { calculation: 'Modify', name: cname + ' Spells Prepared', parentID: sf._id, source: 'Class', valueFormula: vf(nPrep) }));
      var nCan = CANTRIPS[key] ? CANTRIPS[key] + step(L, [4, 10]) : 0;
      var cantrips = sample(list[0] || [], nCan), dmgC = cantrips.filter(function (c) { return CANTRIP_DMG[c]; });
      if (nCan && !dmgC.length) { var dc0 = (list[0] || []).filter(function (c) { return CANTRIP_DMG[c]; })[0]; if (dc0) { cantrips[cantrips.length - 1] = dc0; dmgC = [dc0]; } }
      var pool = []; for (var sl = 1; sl <= cm.max; sl++) (list[sl] || []).forEach(function (n) { pool.push([n, sl]); });
      if (key === 'ranger' && !pool.some(function (p) { return /Hunter/.test(p[0]); })) pool.unshift(['Hunter’s Mark', 1]);
      var chosen = sample(pool, nPrep);
      if (key === 'ranger' && !chosen.some(function (p) { return /Hunter/.test(p[0]); })) chosen[0] = ['Hunter’s Mark', 1];
      if (key === 'warlock' && L >= 11) for (var ma = 6; ma <= Math.min(9, 5 + Math.ceil((L - 10) / 2)); ma++) sample(list[ma] || [], 1).forEach(function (n) { chosen.push([n, ma, 'arcanum']); });
      cantrips.map(function (n) { return [n, 0]; }).concat(chosen).forEach(function (p) {
        var info = spellInfo(p[0], p[1]);
        add(ent('Spell', { _prepared: true, alwaysPrepared: p[1] === 0 || p[2] === 'arcanum', castingTime: info.castingTime, components: info.components, concentration: info.concentration,
          description: info.description + (p[2] ? ' (Mystic Arcanum: once per Long Rest without a slot.)' : ''), duration: info.duration, level: p[1], name: p[0], parentID: sf._id, range: info.range,
          school: info.school, source: 'Class', sourceID: cls._id }));
      });
      dmgC.forEach(function (c) {
        var K = CANTRIP_DMG[c], n = cantripDice(L), agon = c === 'Eldritch Blast' ? spellMod : 0;
        if (K[0] === 'Ranged' || K[0] === 'Melee') {
          var base = K[0] === 'Ranged' ? mod(sc.Dexterity) : mod(sc.Strength);
          attackPair(add, { name: c === 'Eldritch Blast' && n > 1 ? c + ' x' + n + ' beams' : c, type: K[0], bonus: spellMod - base, range: K[3], dmg: [{ n: c === 'Eldritch Blast' ? 1 : n, size: K[1], type: K[2], bonus: agon }] });
        } else add(ent('Action', { actionType: 'Action', name: c, excludeFamilialResources: false, description: K[0] + ' Saving Throw: DC ' + (8 + pb + spellMod) + ', one creature within ' + K[3] + '. Failure: (' + n + 'd' + K[1] + ') ' + K[2] + ' damage.' }));
      });
    }
    // Inventory and money
    function item(name, extra) { add(ent('Item', merge({ cost: '', description: '', equipData: { equippable: false, equipped: false }, quantity: 1, rarity: '', weight: 0, name: name, source: 'Item' }, extra || {}))); }
    items.forEach(function (it) {
      var W = WEAPONS[it[1]];
      item(it[0], { quantity: it[2], rarity: /^\+/.test(it[0]) ? ['', 'Uncommon', 'Rare', 'Very Rare'][magicPlus(L)] : '', equipData: { equippable: true, equipped: true },
        weaponData: { category: W[3] === 'r' ? 'Ranged' : 'Melee', training: ['Club', 'Dagger', 'Handaxe', 'Javelin', 'Mace', 'Quarterstaff', 'Spear', 'Sling', 'Dart', 'Light Crossbow', 'Shortbow'].indexOf(it[1]) >= 0 ? 'Simple' : 'Martial', type: it[1] } });
    });
    if (A.name) item(A.name, { equipData: { equippable: true, equipped: true }, rarity: /^\+/.test(A.name) ? 'Rare' : '' });
    if (A.shield) item('Shield', { equipData: { equippable: true, equipped: true } });
    var gear = { cleric: 'Holy Symbol', paladin: 'Holy Symbol', druid: 'Druidic Focus', wizard: 'Spellbook', sorcerer: 'Arcane Focus', warlock: 'Arcane Focus', bard: 'Musical Instrument', rogue: 'Thieves’ Tools' }[key];
    if (gear) item(gear);
    ['Backpack', 'Bedroll', 'Waterskin', 'Rations (5 days)'].forEach(function (g) { item(g); });
    var magicItems = [];
    if (magic) {
      var mi = ['Potion of Healing'].concat(L >= 5 ? ['Potion of Greater Healing', 'Cloak of Protection', 'Boots of Elvenkind', 'Bag of Holding'] : [], L >= 9 ? ['Ring of Protection', 'Cloak of Displacement'] : [], cm ? ['Wand of Magic Missiles'] : []);
      magicItems = sample(mi, L >= 11 ? 3 : L >= 5 ? 2 : 1);
      magicItems.forEach(function (m) { item(m, { rarity: /Greater|Cloak of Protection|Boots|Bag|Ring|Wand/.test(m) ? 'Uncommon' : /Displacement/.test(m) ? 'Rare' : 'Common', equipData: { equippable: !/Potion/.test(m), equipped: !/Potion/.test(m) } }); });
    }
    var gp = [d(6), 5 + d(10) + 3 * L, 10 * L + d(20), 30 * L + d(50)][eqI], coins = { copper: d(20) - 1, silver: d(12) - 1, electrum: 0, gold: gp, platinum: eqI >= 2 && L >= 5 ? d(L) : 0 };
    Object.keys(coins).forEach(function (k) { var e = ent('Currency', { conversion: { target: '' }, name: cap(k), value: coins[k] }); e._id = k; add(e); });
    var store = {
      integrants: { integrants: I }, hitpoints: { currentHP: hp },
      about: { aboutTabApperancesDisplayOrder: '[]', aboutTabCharacteristicsDisplayOrder: '[]', characteristics: { alignment: D.align, size: D.size } },
      character: { createdWithBuilder: false, creatureType: 'Humanoid', pronouns: { man: 'He/Him', woman: 'She/Her' }[D.gender] || 'They/Them' }
    };
    return { store: store, appState: 'sheet', hp: hp, ac: A.ac, sum: cname + ' ' + L + (sub ? ' (' + subName + ')' : '') + ' · ' + BG.name + (magicItems.length ? ' · ' + magicItems.join(', ') : '') };
  }

  // ---------------- Create, copy, delete, tokens ----------------
  function makeCharacter(D, built) {
    var ch = createObj('character', { name: D.name, inplayerjournals: D.vis === 'all' ? 'all' : '', controlledby: '' });
    createObj('attribute', { _characterid: ch.id, name: 'store', current: built.store });
    createObj('attribute', { _characterid: ch.id, name: 'appState', current: built.appState });
    createObj('attribute', { _characterid: ch.id, name: 'sheetVersion', current: 27 });
    return ch;
  }
  function titleOf(D) { if (D.monster) return clean(D.species) + ' · ' + D.align; var C = CLASSES[D.cls] || CLASSES.fighter, S = SPECIES[D.species]; return (S ? S.name : clean(D.species)) + ' ' + (D.clsName || C.name) + ' ' + D.level + ' · ' + (ROLES[D.role] ? ROLES[D.role].name : clean(D.role)) + ' · ' + D.align; }
  function writeDesc(ch, D) {
    var C = CLASSES[D.cls] || CLASSES.fighter, S = SPECIES[D.species] || SPECIES.human, desc = describe(D, C, S);
    ch.set('bio', bioHtml(D, desc, titleOf(D)));
    ch.set('gmnotes', gmHtml(D, desc));
    return desc;
  }
  function resultCard(ch, D, built, desc, note) {
    st().made[ch.id] = { draft: JSON.parse(JSON.stringify(D)), hp: built.hp, ac: built.ac, img: D.img || '' };
    gm(card('🧑 ' + clean(D.name), [
      ['Made', (D.kind === 'detailed' ? '📜 Detailed' : '⚡ Quick') + ' NPC · ' + clean(built.sum)],
      ['AC / HP', '🛡️ ' + built.ac + ' · ❤️ ' + built.hp],
      ['Looks', clean(desc.line)],
      note ? ['Note', note] : ['Secret', '<i>in the GM notes</i>'],
      ['Do', '[📜 Open sheet](http://journal.roll20.net/character/' + ch.id + ') [🧍 Place token](!npc token ' + ch.id + ') [🔁 New description](!npc desc ' + ch.id + ') [💰 Loot](!gmkit loot tier ' + (['common', 'uncommon', 'rare', 'epic'][Math.max(0, EQUIP.indexOf(D.equip))] || 'common') + ') [🗑️ Delete](!npc delete ' + ch.id + ' &#63;{Delete ' + q(clean(D.name)) + ' for good?&#124;No&#124;Yes&#125;)'],
      ['Next', '[🧑 Another NPC](!npc new ' + D.kind + ')']
    ]));
  }
  function create() {
    var D = st().draft || newDraft();
    var built = D.kind === 'detailed' ? buildDetailed(D) : buildQuick(D);
    var ch = makeCharacter(D, built), desc = writeDesc(ch, D);
    resultCard(ch, D, built, desc);
    st().draft = null;
  }

  function copyNpc(msg) {
    var t = (msg.selected || []).map(function (s) { return getObj('graphic', s._id); }).filter(Boolean)[0];
    var src = t && t.get('represents') && getObj('character', t.get('represents'));
    if (!src) { gm('Select a token that represents a character (a monster from the compendium works well), then run <b>!npc copy</b>.'); return; }
    var attrs = findObjs({ _type: 'attribute', _characterid: src.id });
    var storeA = attrs.filter(function (a) { return a.get('name') === 'store'; })[0];
    if (!storeA) { gm('That character doesn’t use the 2024 sheet, so it can’t be copied.'); return; }
    var s = storeA.get('current'); s = typeof s === 'string' ? JSON.parse(s) : JSON.parse(JSON.stringify(s));
    var E = (s.integrants && s.integrants.integrants) || {}, list = Object.keys(E).map(function (k) { return E[k]; });
    var spE = list.filter(function (e) { return e.type === 'Species'; })[0], clE = list.filter(function (e) { return e.type === 'Class'; })[0];
    var spKey = SPECIES_KEYS.filter(function (k) { return spE && new RegExp(SPECIES[k].name, 'i').test(spE.name || ''); })[0];
    var ctype = (s.character && s.character.creatureType) || '';
    // A humanoid with no species (e.g. a compendium Guard) is treated as human; anything else is a monster.
    var monster = !spKey && !(/humanoid/i.test(ctype) && !(spE && spE.name));
    var D = { kind: getAttrByName(src.id, 'appState') === 'npc' ? 'quick' : 'detailed', role: 'adventurer', species: spKey || (monster ? ((spE && spE.name) || clean(src.get('name'))) : 'human'),
      cls: 'fighter', clsName: (clE && clE.name) || 'Creature', level: 1, vis: 'gm', monster: monster };
    rollField(D, 'gender'); rollField(D, 'age'); rollField(D, 'equip'); rollField(D, 'attitude');
    D.name = monster ? pick(EPITHETS) + ' the ' + clean(src.get('name')) : nameFor(D.species, D.gender);
    D.align = (s.about && s.about.characteristics && s.about.characteristics.alignment) || alignFor('adventurer');
    D.size = (s.about && s.about.characteristics && s.about.characteristics.size) || 'Medium';
    // Vary two ability scores by ±1 (the base entries only).
    var abE = list.filter(function (e) { return e.type === 'Ability Score' && /Set Base/.test(e.calculation || '') && e.valueFormula && typeof e.valueFormula.flatValue === 'number'; });
    sample(abE, 2).forEach(function (e) { e.valueFormula.flatValue = Math.max(1, Math.min(30, e.valueFormula.flatValue + pick([-1, 1]))); });
    var hpE = list.filter(function (e) { return e.type === 'Hit Points' && e.hitpointType === 'Maximum' && e.calculation === 'Set Value'; })[0];
    var hp = hpE && hpE.valueFormula ? hpE.valueFormula.flatValue : (s.hitpoints && s.hitpoints.currentHP) || 0;
    if (D.kind === 'quick' && s.npc && /^(\d+)d(\d+)([+-]\d+)?$/.test(String(s.npc.rollHP || '').replace(/\s/g, ''))) {
      var m = String(s.npc.rollHP).replace(/\s/g, '').match(/^(\d+)d(\d+)([+-]\d+)?$/), r = 0;
      for (var i = 0; i < +m[1]; i++) r += d(+m[2]);
      hp = Math.max(1, r + (parseInt(m[3], 10) || 0));
      if (hpE) hpE.valueFormula.flatValue = hp;
    }
    s.hitpoints = s.hitpoints || {}; s.hitpoints.currentHP = hp;
    var ch = createObj('character', { name: D.name, inplayerjournals: '', controlledby: '', avatar: cleanImg(src.get('avatar')) || '' });
    createObj('attribute', { _characterid: ch.id, name: 'store', current: s });
    attrs.forEach(function (a) {
      var n = a.get('name');
      if (n === 'store' || n === 'charactersheetname') return;
      try { createObj('attribute', { _characterid: ch.id, name: n, current: a.get('current'), max: a.get('max') }); } catch (e) { log('NPC Kit copy skipped ' + n); }
    });
    D.img = cleanImg(t.get('imgsrc'));
    var desc = writeDesc(ch, D);
    var ac = 0; list.forEach(function (e) { if (e.type === 'Armor Class' && /Base/.test(e.calculation || '') && e.valueFormula) ac = Math.max(ac, e.valueFormula.flatValue || 0); });
    resultCard(ch, D, { hp: hp, ac: ac || '?', sum: 'copy of ' + clean(src.get('name')) }, desc, 'Two ability scores changed by 1' + (D.kind === 'quick' ? ', HP rerolled' : '') + '. Check the sheet’s attacks if Strength or Dexterity moved.');
  }
  function placeToken(cid, msg) {
    var ch = getObj('character', cid), info = st().made[cid] || {};
    if (!ch) { gm('That NPC no longer exists.'); return; }
    var img = info.img || st().img;
    if (!img) { gm('Tokens need a picture from your own library. Select any token with a picture you uploaded and run <b>!npc tokenimg</b> once; copies reuse the original token’s picture.'); return; }
    var sel = (msg.selected || []).map(function (s) { return getObj('graphic', s._id); }).filter(Boolean)[0];
    var page = sel ? sel.get('pageid') : Campaign().get('playerpageid'), pg = getObj('page', page);
    var left = sel ? sel.get('left') + 70 : 70 * Math.floor((pg ? pg.get('width') : 20) / 2) + 35, top = sel ? sel.get('top') : 70 * Math.floor((pg ? pg.get('height') : 20) / 2) + 35;
    var D = info.draft || {}, sz = D.size === 'Small' ? 70 : 70;
    var tok = createObj('graphic', { subtype: 'token', pageid: page, imgsrc: img, left: left, top: top, width: sz, height: sz, layer: 'objects', name: ch.get('name'), represents: cid, showname: true,
      bar1_value: info.hp || '', bar1_max: info.hp || '', bar2_value: info.ac || '' });
    if (!tok) { gm('Roll20 refused that picture (marketplace pictures can’t be used by scripts). Set one from your own library with <b>!npc tokenimg</b>.'); return; }
    if (typeof setDefaultTokenForCharacter === 'function') setDefaultTokenForCharacter(ch, tok);
    gm('🧍 ' + clean(ch.get('name')) + ' placed' + (sel ? ' next to the selected token.' : ' in the middle of the players’ page.') + ' Bar 1 = HP, bar 2 = AC.');
  }

  // ---------------- Install and commands ----------------
  function install(playerid) {
    var made = [];
    [['NPC', '!npc', false], ['NPC-Copy', '!npc copy', true]].forEach(function (m) {
      var ex = findObjs({ _type: 'macro', name: m[0] })[0];
      if (ex) { ex.set({ action: m[1], istokenaction: m[2] }); made.push(m[0] + ' (updated)'); }
      else { createObj('macro', { playerid: playerid, name: m[0], action: m[1], istokenaction: m[2], visibleto: '' }); made.push(m[0]); }
    });
    gm(card('🧑 NPC Kit installed', [['Macros', made.join(', ') + ' — GM only'], ['Open', '[🧑 NPC generator](!npc)'], ['Copy', 'Select any character’s token and click its NPC-Copy button.']]));
  }
  KitHooks.npcMenu = function () { return '[🧑 New NPC](!npc) [⚡ Quick guard](!npc quick guard) [🧬 Copy selected](!npc copy)'; };
  function givenNames() { var s = st(); s.given = s.given || {}; var k = Object.keys(s.given); if (k.length > 300) k.slice(0, 100).forEach(function (x) { delete s.given[x]; }); return s.given; } // names handed to other kits: name -> species and gender, so an NPC made later from that name matches
  KitHooks.npcName = function (sp, g) { sp = SPECIES[sp] ? sp : (chance(0.6) ? 'human' : pick(SPECIES_KEYS)); g = g || pick(['man', 'woman']); var nm = nameFor(sp, g); givenNames()[nm] = { sp: sp, g: g }; return nm; };

  // Registers this kit for !kits (see the shared block below).
  var KIT_KEY = 'npc';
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
    if (msg.type !== 'api' || !/^!npc(\s|$)/.test(msg.content) || !playerIsGM(msg.playerid)) return;
    var p = msg.content.trim().split(/\s+/), sub = (p[1] || '').toLowerCase(), D = st().draft;
    if (!sub) { if (!D) newDraft(); draftCard(); }
    else if (sub === 'new') { newDraft(p[2] === 'detailed' ? 'detailed' : 'quick'); draftCard(); }
    else if (sub === 'set') { if (!D) D = newDraft(); setField(D, p[2], p.slice(3).join(' ')); draftCard(); }
    else if (sub === 'roll') { if (!D) D = newDraft(); rollField(D, p[2]); (CASCADE[p[2]] || []).forEach(function (x) { rollField(D, x); }); draftCard(); }
    else if (sub === 'create') create();
    else if (sub === 'quick') {
      var qd = newDraft('quick', p[2]);
      if (p.length > 3) { qd.name = clean(p.slice(3).join(' ')).slice(0, 60); var gv = givenNames()[qd.name]; if (gv) { qd.species = gv.sp; qd.gender = gv.g; rollField(qd, 'size'); rollField(qd, 'age'); } }
      create();
    }
    else if (sub === 'copy') copyNpc(msg);
    else if (sub === 'desc') { var ch = getObj('character', p[2]), info = st().made[p[2]]; if (ch && info) { var ds = writeDesc(ch, info.draft); gm('🔁 New description for ' + clean(ch.get('name')) + ': ' + clean(ds.line)); } else gm('That NPC wasn’t made by this kit (or was deleted).'); }
    else if (sub === 'token') placeToken(p[2], msg);
    else if (sub === 'tokenimg' && p[2] === 'clear') { st().img = ''; gm('🧍 Default NPC token picture cleared.'); }
    else if (sub === 'tokenimg') { var t = (msg.selected || []).map(function (s) { return getObj('graphic', s._id); }).filter(Boolean)[0], src = t && cleanImg(t.get('imgsrc')); if (!src || /marketplace/.test(src)) gm('Select a token whose picture you uploaded to your own library.'); else { st().img = src; gm('🧍 Default NPC token picture saved.'); } }
    else if (sub === 'delete') {
      if (p[3] !== 'Yes') return;
      var c2 = getObj('character', p[2]);
      if (!c2) { gm('Already gone.'); return; }
      var nm = c2.get('name');
      findObjs({ _type: 'graphic', represents: p[2] }).forEach(function (g) { g.remove(); });
      c2.remove(); delete st().made[p[2]];
      gm('🗑️ ' + clean(nm) + ' deleted.');
    }
    else if (sub === 'install') install(msg.playerid);
    else gm('NPC Kit: <b>!npc</b> opens the generator, <b>!npc copy</b> copies the selected token’s character, <b>!npc install</b> creates the macros.');
  });

  log('NPC Kit ready. Type !npc install');
});
