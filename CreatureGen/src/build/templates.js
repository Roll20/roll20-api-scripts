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
export const TEMPLATES = Object.freeze({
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
export function builtInTemplate(key) {
  return Object.hasOwn(TEMPLATES, key) ? TEMPLATES[key] : null;
}
