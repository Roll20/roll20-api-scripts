// Script:   Glossary
// By:       Keith Curtis
// Contact:  https://app.roll20.net/users/162065/keithcurtis
// Changelog
// 1.0.0 First release. Watches chat for D&D 2024 rules terms and keeps a short list of the
//       latest ones for each player. Whispers a term's definition when clicked, with an A-Z list
//       and a search. Builds an editable GM handout from the SRD 5.2.1 Rules Glossary plus weapon
//       properties and masteries, with links to related Sage Advice rulings. Configuration menu
//       for which terms are detected, player access, sharing to chat and list sizes.

const Glossary = (() => {
  'use strict';

  // Config
  const scriptName = 'Glossary';
  const version = '1.0.0';
  const lastUpdate = 1796054212;
  const schemaVersion = 0.2;
  const DEBUG = false;

  const COMMANDS = ['!gloss', '!glossary'];
  const CMD = '!gloss';
  const HANDOUT_NAME = 'Glossary';
  const HELP_NAME = 'Help: Glossary';
  const HELP_AVATAR = 'https://files.d20.io/images/470559564/QxDbBYEhr6jLMSpm0x42lg/original.png?1767857147';
  const HISTORY_MAX = 50;
  const MENU_SIZE = 10;
  const CONFIRM_MS = 120000;
  const PREVIEW_CHARS = 180;
  const GEAR = '\u2699\uFE0E';
  const TRASH = '<span style="font-family:pictos;">#</span>';
  const RECENT_HITS = 10;
  const CHANGED_SHOWN = 15;

  const DEFAULT_ENTRIES = [["Ability Check","","",0,"<p>An ability check is a D20 Test that represents using one of the six abilities—or a specific skill associated with an ability—to overcome a challenge. <em>See also</em> “Playing the Game” (“D20 Tests” and “Proficiency”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-AbilityChecks3\">Rolling a 1 on an ability check</a></p>"],["Ability Score and Modifier","","",0,"<p>A creature has six ability scores—Strength, Dexterity, Constitution, Intelligence, Wisdom, and Charisma—each of which has a corresponding modifier. Add the modifier when you make a D20 Test with the corresponding ability or when a rule asks you to do so. <em>See also</em> “Playing the Game” (“The Six Abilities”).</p>"],["Action","","",0,"<p>On your turn, you can take one action. Choose which action to take from those below or from the special actions provided by your features. <em>See also</em> “Playing the Game” (“Actions”). These actions are defined elsewhere in this glossary:</p><ul><li>Attack</li><li>Dash</li><li>Disengage</li><li>Dodge</li><li>Help</li><li>Hide</li><li>Influence</li><li>Magic</li><li>Ready</li><li>Search</li><li>Study</li><li>Utilize</li></ul><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat3\">Bonus Actions and actions</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellCastingTime1\">Spells per turn</a></p>"],["Advantage","","",1,"<p>If you have Advantage on a D20 Test, roll two d20s, and use the higher roll. A roll can’t be affected by more than one Advantage, and Advantage and Disadvantage on the same roll cancel each other. <em>See also</em> “Playing the Game” (“D20 Tests”).</p>"],["Adventure","","",0,"<p>An adventure is a series of encounters. A story emerges through playing them. <em>See also</em> “Encounter.”</p>"],["Alignment","","",0,"<p>A creature’s alignment broadly describes its ethical attitudes and ideals. Alignment is a combination of two factors: one identifies morality (good, evil, or neutral), and the other describes attitudes toward order (lawful, chaotic, or neutral). These factors allow for nine possible combinations, such as Lawful Good and Neutral Evil. <em>See also</em> “Character Creation” (“Create Your Character”).</p>"],["Ally","","",0,"<p>A creature is your ally if it is a member of your adventuring party, your friend, on your side in combat, or a creature that the rules or the GM designates as your ally.</p>"],["Ammunition","Weapon Property","",1,"<p>You can use a weapon that has the Ammunition property to make a ranged attack only if you have ammunition to fire from it. The type of ammunition required is specified with the weapon’s range. Each attack expends one piece of ammunition. Drawing the ammunition is part of the attack (you need a free hand to load a one-handed weapon). After a fight, you can spend 1 minute to recover half the ammunition (round down) you used in the fight; the rest is lost.</p>"],["Area of Effect","","",0,"<p>The descriptions of many spells and other features specify that they have an area of effect, which typically has one of six shapes. These shapes are defined elsewhere in this glossary:</p><ul><li>Cone</li><li>Cube</li><li>Cylinder</li><li>Emanation</li><li>Line</li><li>Sphere</li></ul><p>An area of effect has a point of origin, a location from which the effect’s energy erupts. The rules for each shape specify how to position its point of origin. If all straight lines extending from the point of origin to a location in the area of effect are blocked, that location isn’t included in the area of effect. To block a line, an obstruction must provide Total Cover. <em>See also</em> “Cover.”</p><p>If the creator of an area of effect places it at an unseen point and an obstruction—such as a wall—is between the creator and that point, the point of origin comes into being on the near side of the obstruction.</p>"],["Armor Class","","",0,"<p>An Armor Class (AC) is the target number for an attack roll. AC represents how difficult it is to hit a target.</p><p>Your base AC calculation is 10 plus your Dexterity modifier. If a rule gives you another base AC calculation, you choose which calculation to use; you can’t use more than one. <em>See also</em> “Attack Roll.”</p>"],["Armor Training","","",1,"<p>Armor training allows you to use armor of a certain category without the following drawbacks. If you wear Light, Medium, or Heavy armor and lack training with it, you have Disadvantage on any D20 Test that involves Strength or Dexterity, and you can’t cast spells. If you use a Shield and lack training with it, you don’t gain its AC bonus. <em>See also</em> “Disadvantage” and “Equipment” (“Armor”).</p>"],["Attack","Action","",0,"<p>When you take the Attack action, you can make one attack roll with a weapon or an Unarmed Strike.</p><p><strong>Equipping and Unequipping Weapons.</strong> You can either equip or unequip one weapon when you make an attack as part of this action. You do so either before or after the attack. If you equip a weapon before an attack, you don’t need to use it for that attack. Equipping a weapon includes drawing it from a sheath or picking it up. Unequipping a weapon includes sheathing, stowing, or dropping it.</p><p><strong>Moving between Attacks.</strong> If you move on your turn and have a feature, such as Extra Attack, that gives you more than one attack as part of the Attack action, you can use some or all of that movement to move between those attacks.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack4\">Spell attacks in the Attack action</a></p>"],["Attack Roll","","",0,"<p>An attack roll is a D20 Test that represents making an attack with a weapon, an Unarmed Strike, or a spell. <em>See also</em> “Playing the Game” (“D20 Tests”).</p>"],["Attitude","","",0,"<p>A monster has a starting attitude toward a player character: Friendly, Hostile, or Indifferent. <em>See also</em> “Friendly,” “Hostile,” “Indifferent,” and “Influence.”</p>"],["Attunement","","Attune, Attuned",1,"<p>Some magic items require a creature to form a bond—called Attunement—with them before the creature can use an item’s magical properties. A creature can have Attunement with no more than three magic items at a time. <em>See also</em> “Equipment” (“Magic Items”).</p>"],["Blinded","Condition","",1,"<p>While you have the Blinded condition, you experience the following effects.</p><p><strong>Can’t See.</strong> You can’t see and automatically fail any ability check that requires sight.</p><p><strong>Attacks Affected.</strong> Attack rolls against you have Advantage, and your attack rolls have Disadvantage.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat17\">Opportunity Attacks while Blinded</a></p>"],["Blindsight","","",1,"<p>If you have Blindsight, you can see within a specific range without relying on physical sight. Within that range, you can see anything that isn’t behind Total Cover even if you have the Blinded condition or are in Darkness. Moreover, in that range, you can see something that has the Invisible condition.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring1\">Hidden from Blindsight or Truesight</a></p>"],["Bloodied","","",1,"<p>A creature is Bloodied while it has half its Hit Points or fewer remaining.</p>"],["Bonus Action","","Bonus Actions",1,"<p>A Bonus Action is a special action that you can take on the same turn that you take an action. You can’t take more than one Bonus Action on a turn, and you have a Bonus Action to take only if a rule explicitly says so. <em>See also</em> “Playing the Game” (“Actions”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat3\">Bonus Actions and actions</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat8\">Two Bonus Action Dashes</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellCastingTime1\">Spells per turn</a></p>"],["Breaking Objects","","",1,"<p>Objects can be harmed by attacks and by some spells, using the rules below. If an object is exceedingly fragile, the GM may allow a creature to break it automatically with the Attack or Utilize action.</p><p><strong>Armor Class.</strong> The Object Armor Class table suggests ACs for various substances.</p><p><strong>Object Armor Class</strong></p><table><thead><tr><th>AC</th><th>Substance</th></tr></thead><tbody><tr><td>11</td><td>Cloth, paper, rope</td></tr><tr><td>13</td><td>Crystal, glass, ice</td></tr><tr><td>15</td><td>Wood</td></tr><tr><td>17</td><td>Stone</td></tr><tr><td>19</td><td>Iron, steel</td></tr><tr><td>21</td><td>Mithral</td></tr><tr><td>23</td><td>Adamantine</td></tr></tbody></table><p><strong>Hit Points.</strong> An object is destroyed when it has 0 Hit Points. The Object Hit Points table suggests Hit Points for fragile and resilient objects that are Large or smaller. To track Hit Points for a Huge or Gargantuan object, divide it into Large or smaller sections, and track each section’s Hit Points separately. The GM determines whether destroying part of an object causes the whole thing to collapse.</p><p><strong>Object Hit Points</strong></p><table><thead><tr><th>Size</th><th>Fragile</th><th>Resilient</th></tr></thead><tbody><tr><td>Tiny (bottle, lock)</td><td>2 (1d4)</td><td>5 (2d4)</td></tr><tr><td>Small (chest, lute)</td><td>3 (1d6)</td><td>10 (3d6)</td></tr><tr><td>Medium (barrel, chandelier)</td><td>4 (1d8)</td><td>18 (4d8)</td></tr><tr><td>Large (cart, dining table)</td><td>5 (1d10)</td><td>27 (5d10)</td></tr></tbody></table><p><strong>Damage Types and Objects.</strong> Objects have Immunity to Poison and Psychic damage. The GM might decide that some damage types are more or less effective against an object. For example, Bludgeoning damage works well for smashing things but not for cutting. Paper or cloth objects might have Vulnerability to Fire damage.</p><p><strong>Damage Threshold.</strong> Big objects, such as castle walls, often have extra resilience represented by a damage threshold. <em>See also</em> “Damage Threshold.”</p><p><strong>No Ability Scores.</strong> An object lacks ability scores unless a rule assigns scores to the object. Without ability scores, an object can’t make ability checks, and it fails all saving throws.</p>"],["Bright Light","","",1,"<p>Bright Light is normal illumination. <em>See also</em> “Playing the Game” (“Exploration”).</p>"],["Burning","Hazard","",1,"<p>A burning creature or object takes 1d4 Fire damage at the start of each of its turns. As an action, you can extinguish fire on yourself by giving yourself the Prone condition and rolling on the ground. The fire also goes out if it is doused, submerged, or suffocated.</p>"],["Burrow Speed","","",1,"<p>A creature that has a Burrow Speed can use that speed to move through sand, earth, mud, or ice. The creature can’t burrow through solid rock unless the creature has a trait that allows it to do so. <em>See also</em> “Speed.”</p>"],["Campaign","","",0,"<p>A campaign is a series of adventures. <em>See also</em> “Adventure.”</p>"],["Cantrip","","Cantrips",1,"<p>A cantrip is a level 0 spell, which is cast without a spell slot. <em>See also</em> “Spells.”</p>"],["Carrying Capacity","","",1,"<p>Your size and Strength score determine the maximum weight in pounds that you can carry, as shown in the Carrying Capacity table. The table also shows the maximum weight you can drag, lift, or push.</p><p>While dragging, lifting, or pushing weight in excess of the maximum weight you can carry, your Speed can be no more than 5 feet.</p><p><strong>Carrying Capacity</strong></p><table><thead><tr><th>Creature Size</th><th>Carry</th><th>Drag/Lift/Push</th></tr></thead><tbody><tr><td>Tiny</td><td>Str. × 7.5 lb.</td><td>Str. × 15 lb.</td></tr><tr><td>Small/Medium</td><td>Str. × 15 lb.</td><td>Str. × 30 lb.</td></tr><tr><td>Large</td><td>Str. × 30 lb.</td><td>Str. × 60 lb.</td></tr><tr><td>Huge</td><td>Str. × 60 lb.</td><td>Str. × 120 lb.</td></tr><tr><td>Gargantuan</td><td>Str. × 120 lb.</td><td>Str. × 240 lb.</td></tr></tbody></table>"],["Challenge Rating","","",0,"<p>Challenge Rating (CR) summarizes the threat a monster poses to a group of four player characters. Compare a monster’s CR to the characters’ level. If the CR is higher, the monster is likely a danger. If the CR is lower, the monster likely poses little threat. But circumstances and the number of player characters can significantly alter how threatening a monster is in actual play. “Gameplay Toolbox” (“Combat Encounters”) provides guidance to the GM on using CR while planning potential combat encounters. <em>See also</em> “Stat Block.”</p>"],["Character Sheet","","",0,"<p>A character sheet is a paper or digital record that you use to track your character’s information. <em>See also</em> “Character Creation.”</p>"],["Charmed","Condition","",1,"<p>While you have the Charmed condition, you experience the following effects.</p><p><strong>Can’t Harm the Charmer.</strong> You can’t attack the charmer or target the charmer with damaging abilities or magical effects.</p><p><strong>Social Advantage.</strong> The charmer has Advantage on any ability check to interact with you socially.</p>"],["Cleave","Weapon Mastery","",1,"<p>If you hit a creature with a melee attack roll using this weapon, you can make a melee attack roll with the weapon against a second creature within 5 feet of the first that is also within your reach. On a hit, the second creature takes the weapon’s damage, but don’t add your ability modifier to that damage unless that modifier is negative. You can make this extra attack only once per turn.</p>"],["Climb Speed","","",1,"<p>A Climb Speed can be used in place of Speed to traverse a vertical surface without expending the extra movement normally associated with climbing. <em>See also</em> “Climbing” and “Speed.”</p>"],["Climbing","","",1,"<p>While you’re climbing, each foot of movement costs 1 extra foot (2 extra feet in Difficult Terrain). You ignore this extra cost if you have a Climb Speed and use it to climb.</p><p>At the GM’s option, climbing a slippery surface or one with few handholds might require a successful DC 15 Strength (Athletics) check.</p>"],["Concentration","","",1,"<p>Some spells and other effects require Concentration to remain active, as specified in their descriptions. If the effect’s creator loses Concentration, the effect ends. If the effect has a maximum duration, the effect’s description specifies how long the creator can concentrate on it: up to 1 minute, 1 hour, or some other duration. The creator can end Concentration at any time (no action required). The following factors break Concentration.</p><p><strong>Another Concentration Effect.</strong> You lose Concentration on an effect the moment you start casting a spell that requires Concentration or activate another effect that requires Concentration.</p><p><strong>Damage.</strong> If you take damage, you must succeed on a Constitution saving throw to maintain Concentration. The DC equals 10 or half the damage taken (round down), whichever number is higher, up to a maximum DC of 30.</p><p><strong>Incapacitated or Dead.</strong> Your Concentration ends if you have the Incapacitated condition or you die.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellCastingTime3\">Concentration when casting as a Ritual</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellDuration1\">Concentration and line of sight</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellDuration2\">Concentration saves with Temporary HP</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-MagicItems3\">Potions and Concentration</a></p>"],["Condition","","",0,"<p>A condition is a temporary game state. The definition of a condition says how it affects its recipient, and various rules define how to end a condition. This glossary defines these conditions:</p><ul><li>Blinded</li><li>Charmed</li><li>Deafened</li><li>Exhaustion</li><li>Frightened</li><li>Grappled</li><li>Incapacitated</li><li>Invisible</li><li>Paralyzed</li><li>Petrified</li><li>Poisoned</li><li>Prone</li><li>Restrained</li><li>Stunned</li><li>Unconscious</li></ul><p>A condition doesn’t stack with itself; a recipient either has a condition or doesn’t. The Exhaustion condition is an exception to that rule.</p>"],["Cone","Area of Effect","",1,"<p>A Cone is an area of effect that extends in straight lines from a point of origin in a direction its creator chooses. A Cone’s width at any point along its length is equal to that point’s distance from the point of origin. For example, a Cone is 15 feet wide at a point along its length that is 15 feet from the point of origin. The effect that creates a Cone specifies its maximum length.</p><p>A Cone’s point of origin isn’t included in the area of effect unless its creator decides otherwise.</p>"],["Cover","","Half Cover, Three-Quarters Cover, Total Cover",1,"<p>Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree. <em>See also</em> “Playing the Game” (“Combat”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat22\">Ranged target in melee</a></p>"],["Crawling","","",1,"<p>While you’re crawling, each foot of movement costs 1 extra foot (2 extra feet in Difficult Terrain). <em>See also</em> “Speed.”</p>"],["Creature","","",0,"<p>Any being in the game, including a player’s character, is a creature. <em>See also</em> “Creature Type.”</p>"],["Creature Type","","",0,"<p>Every creature, including every player character, has a tag in the rules that identifies the type of creature it is. Most player characters are of the Humanoid type. These are the game’s creature types:</p><ul><li>Aberration</li><li>Beast</li><li>Celestial</li><li>Construct</li><li>Dragon</li><li>Elemental</li><li>Fey</li><li>Fiend</li><li>Giant</li><li>Humanoid</li><li>Monstrosity</li><li>Ooze</li><li>Plant</li><li>Undead</li></ul><p>The types don’t have rules themselves, but some rules in the game affect creatures of certain types in different ways.</p>"],["Critical Hit","","Critical Hits",1,"<p>If you roll a 20 on the d20 for an attack roll, you score a Critical Hit, and the attack hits regardless of any modifiers or the target’s AC. A Critical Hit lets you roll extra dice for the attack’s damage against the target. Roll all of the attack’s damage dice twice and add them together. Then add any relevant modifiers. <em>See also</em> “Playing the Game” (“Damage and Healing”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-AbilityChecks2\">Critical Hits on ability checks</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack2\">Critical Hits with spell attacks</a></p>"],["Cube","Area of Effect","",1,"<p>A Cube is an area of effect that extends in straight lines from a point of origin located anywhere on a face of the Cube. The effect that creates a Cube specifies its size, which is the length of each side.</p><p>A Cube’s point of origin isn’t included in the area of effect unless its creator decides otherwise.</p>"],["Curses","","Curse, Cursed",1,"<p>Some game effects curse a creature or an object. The effect that confers a curse defines what the curse does. Curses can be removed by the <em>Remove Curse</em> and <em>Greater Restoration</em> spells or other magic that explicitly ends curses.</p>"],["Cylinder","Area of Effect","",1,"<p>A Cylinder is an area of effect that extends in straight lines from a point of origin located at the center of the circular top or bottom of the Cylinder. The effect that creates a Cylinder specifies the radius of the Cylinder’s base and the Cylinder’s height.</p><p>A Cylinder’s point of origin is included in the area of effect.</p>"],["D20 Test","","",0,"<p>D20 Tests encompass the three main d20 rolls of the game: ability checks, attack rolls, and saving throws. If something in the game affects D20 Tests, it affects all three of these rolls. The GM determines whether a D20 Test is warranted in a given circumstance. <em>See also</em> “Playing the Game” (“D20 Tests”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-AbilityChecks1\">Attacks and saves as ability checks</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-AbilityChecks3\">Rolling a 1 on an ability check</a></p>"],["Damage","","",0,"<p>Damage represents harm that causes a creature or an object to lose Hit Points.</p>"],["Damage Roll","","",0,"<p>A damage roll is a die roll, adjusted by any applicable modifiers, that deals damage to a target. <em>See also</em> “Playing the Game” (“Damage and Healing”).</p>"],["Damage Threshold","","",1,"<p>A creature or an object that has a damage threshold has Immunity to all damage unless it takes an amount of damage from a single attack or effect equal to or greater than its damage threshold, in which case it takes that entire instance of damage. Any damage that fails to meet or exceed the damage threshold is superficial and doesn’t reduce Hit Points. For example, if an object has a damage threshold of 10, the object takes no damage if 9 damage is dealt to it, since that damage fails to exceed the threshold. If the same object is dealt 11 damage, it takes all of that damage.</p>"],["Damage Types","","",0,"<p>Attacks and other harmful effects deal different types of damage. Damage types have no rules of their own, but other rules, such as Resistance, rely on the types. The Damage Types table offers examples to help a GM assign a type to a new effect.</p><p><strong>Damage Types</strong></p><table><thead><tr><th>Type</th><th>Examples</th></tr></thead><tbody><tr><td>Acid</td><td>Corrosive liquids, digestive enzymes</td></tr><tr><td>Bludgeoning</td><td>Blunt objects, constriction, falling</td></tr><tr><td>Cold</td><td>Freezing water, icy blasts</td></tr><tr><td>Fire</td><td>Flames, unbearable heat</td></tr><tr><td>Force</td><td>Pure magical energy</td></tr><tr><td>Lightning</td><td>Electricity</td></tr><tr><td>Necrotic</td><td>Life-draining energy</td></tr><tr><td>Piercing</td><td>Fangs, puncturing objects</td></tr><tr><td>Poison</td><td>Toxic gas, venom</td></tr><tr><td>Psychic</td><td>Mind-rending energy</td></tr><tr><td>Radiant</td><td>Holy energy, searing radiation</td></tr><tr><td>Slashing</td><td>Claws, cutting objects</td></tr><tr><td>Thunder</td><td>Concussive sound</td></tr></tbody></table>"],["Darkness","","",1,"<p>An area of Darkness is Heavily Obscured. <em>See also</em> “Heavily Obscured” and “Playing the Game” (“Exploration”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring3\">Magical Darkness and Darkvision</a></p>"],["Darkvision","","",1,"<p>If you have Darkvision, you can see in Dim Light within a specified range as if it were Bright Light and in Darkness within that range as if it were Dim Light. You discern colors in that Darkness only as shades of gray. <em>See also</em> “Playing the Game” (“Exploration”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring3\">Magical Darkness and Darkvision</a></p>"],["Dash","Action","",1,"<p>When you take the Dash action, you gain extra movement for the current turn. The increase equals your Speed after applying any modifiers. With a Speed of 30 feet, for example, you can move up to 60 feet on your turn if you Dash. If your Speed of 30 feet is reduced to 15 feet, you can move up to 30 feet this turn if you Dash.</p><p>If you have a special speed, such as a Fly Speed or Swim Speed, you can use that speed instead of your Speed when you take this action. You choose which speed to use each time you take it. <em>See also</em> “Speed.”</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat7\">Dashing more than once</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat8\">Two Bonus Action Dashes</a></p>"],["Dead","","",1,"<p>A dead creature has no Hit Points and can’t regain them unless it is first revived by magic such as the <em>Raise Dead</em> or <em>Revivify</em> spell. When such a spell is cast, the spirit knows who is casting it and can refuse. The spirit of a dead creature has left the body and departed for the Outer Planes, and reviving the creature requires calling the spirit back.</p><p>If the creature returns to life, the revival effect determines the creature’s current Hit Points. Unless otherwise stated, the creature returns to life with any conditions, magical contagions, or curses that were affecting it at death if the durations of those effects are still ongoing. If the creature died with any Exhaustion levels, it returns with 1 fewer level. If the creature had Attunement to one or more magic items, it is no longer attuned to them.</p>"],["Deafened","Condition","",1,"<p>While you have the Deafened condition, you experience the following effect.</p><p><strong>Can’t Hear.</strong> You can’t hear and automatically fail any ability check that requires hearing.</p>"],["Death Saving Throw","","Death Saving Throws, Death Save, Death Saves",1,"<p>A player character must make a Death Saving Throw (also called a Death Save) if they start their turn with 0 Hit Points. <em>See also</em> “Playing the Game” (“Damage and Healing”).</p>"],["Dehydration","Hazard","",1,"<p>A creature requires an amount of water per day based on its size, as shown in the Water Needs per Day table. A creature that drinks less than half the required water for a day gains 1 Exhaustion level at the day’s end. Exhaustion caused by dehydration can’t be removed until the creature drinks the full amount of water required for a day. <em>See also</em> “Exhaustion.”</p><p><strong>Water Needs per Day</strong></p><table><thead><tr><th>Size</th><th>Water</th></tr></thead><tbody><tr><td>Tiny</td><td>1/4 gallon</td></tr><tr><td>Small</td><td>1 gallon</td></tr><tr><td>Medium</td><td>1 gallon</td></tr><tr><td>Large</td><td>4 gallons</td></tr><tr><td>Huge</td><td>16 gallons</td></tr><tr><td>Gargantuan</td><td>64 gallons</td></tr></tbody></table>"],["Difficult Terrain","","",1,"<p>If a space is Difficult Terrain, every foot of movement in that space costs 1 extra foot. For example, moving 5 feet through Difficult Terrain costs 10 feet of movement. Difficult Terrain isn’t cumulative; either a space is Difficult Terrain or it isn’t.</p><p>A space is Difficult Terrain if the space contains any of the following or something similar:</p><ul><li>A creature that isn’t Tiny or your ally</li><li>Furniture that is sized for creatures of your size or larger</li><li>Heavy snow, ice, rubble, or undergrowth</li><li>Liquid that’s between shin- and waist-deep</li><li>A narrow opening sized for a creature one size smaller than you</li><li>A slope of 20 degrees or more</li></ul>"],["Difficulty Class","","",0,"<p>A Difficulty Class (DC) is the target number for an ability check or a saving throw. <em>See also</em> “Playing the Game” (“D20 Tests”).</p>"],["Dim Light","","",1,"<p>An area with Dim Light is Lightly Obscured. <em>See also</em> “Lightly Obscured” and “Playing the Game” (“Exploration”).</p>"],["Disadvantage","","",1,"<p>If you have Disadvantage on a D20 Test, roll two d20s and use the lower roll. A roll can’t be affected by more than one Disadvantage, and Advantage and Disadvantage on the same roll cancel each other. <em>See also</em> “Playing the Game” (“D20 Tests”).</p>"],["Disengage","Action","",1,"<p>If you take the Disengage action, your movement doesn’t provoke Opportunity Attacks for the rest of the current turn.</p>"],["Dodge","Action","",1,"<p>If you take the Dodge action, you gain the following benefits: until the start of your next turn, any attack roll made against you has Disadvantage if you can see the attacker, and you make Dexterity saving throws with Advantage.</p><p>You lose these benefits if you have the Incapacitated condition or if your Speed is 0.</p>"],["Emanation","Area of Effect","",1,"<p>An Emanation is an area of effect that extends in straight lines from a creature or an object in all directions. The effect that creates an Emanation specifies the distance it extends.</p><p>An Emanation moves with the creature or object that is its origin unless it is an instantaneous or a stationary effect.</p><p>An Emanation’s origin (creature or object) isn’t included in the area of effect unless its creator decides otherwise.</p>"],["Encounter","","",0,"<p>An encounter is a scene in an adventure that is part of at least one of the game’s three pillars: social interaction, exploration, or combat. <em>See also</em> “Playing the Game” (“Social Interaction,” “Exploration,” and “Combat”).</p>"],["Enemy","","",0,"<p>A creature is your enemy if it fights against you in combat, actively works to harm you, or is designated as your enemy by the rules or GM.</p>"],["Exhaustion","Condition","Exhausted",1,"<p>While you have the Exhaustion condition, you experience the following effects.</p><p><strong>Exhaustion Levels.</strong> This condition is cumulative. Each time you receive it, you gain 1 Exhaustion level. You die if your Exhaustion level is 6.</p><p><strong>D20 Tests Affected.</strong> When you make a D20 Test, the roll is reduced by 2 times your Exhaustion level.</p><p><strong>Speed Reduced.</strong> Your Speed is reduced by a number of feet equal to 5 times your Exhaustion level.</p><p><strong>Removing Exhaustion Levels.</strong> Finishing a Long Rest removes 1 of your Exhaustion levels. When your Exhaustion level reaches 0, the condition ends.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring7\">Reducing Exhaustion</a></p>"],["Experience Points","","",0,"<p>As they overcome challenges and complete adventures, characters earn Experience Points (XP), which are awarded by the Game Master. When a character’s XP total crosses certain thresholds, the character’s level increases. <em>See also</em> “Level Advancement.”</p>"],["Expertise","","",1,"<p>Expertise is a feature that enhances your use of a skill proficiency. When you make an ability check with a skill proficiency in which you have Expertise, your Proficiency Bonus is doubled for that check unless the bonus is doubled by another feature.</p><p>If you gain Expertise, you gain it in one skill in which you have proficiency. You can’t have Expertise in the same skill proficiency more than once.</p><p><em>See also</em> “Playing the Game” (“Proficiency”).</p>"],["Falling","Hazard","",1,"<p>A creature that falls takes 1d6 Bludgeoning damage at the end of the fall for every 10 feet it fell, to a maximum of 20d6. When the creature lands, it has the Prone condition unless it avoids taking any damage from the fall.</p><p>A creature that falls into water or another liquid can use its Reaction to make a DC 15 Strength (Athletics) or Dexterity (Acrobatics) check to hit the surface head or feet first. On a successful check, any damage resulting from the fall is halved.</p>"],["Finesse","Weapon Property","",1,"<p>When making an attack with a Finesse weapon, use your choice of your Strength or Dexterity modifier for the attack and damage rolls. You must use the same modifier for both rolls.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Monk1\">Martial Arts and Finesse</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Monsters3\">Monster Dexterity attacks and Finesse</a></p>"],["Fly Speed","","",1,"<p>A Fly Speed can be used to travel through the air. While you have a Fly Speed, you can stay aloft until you land, fall, or die. <em>See also</em> “Flying” and “Speed.”</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat4\">Flying without Hover</a></p>"],["Flying","","",1,"<p>A variety of effects allow a creature to fly. While flying, you fall if you have the Incapacitated or Prone condition or your Fly Speed is reduced to 0. You can stay aloft in those circumstances if you can hover. <em>See also</em> “Falling” and “Fly Speed.”</p>"],["Friendly","Attitude","",1,"<p>A Friendly creature views you favorably. You have Advantage on an ability check to influence a Friendly creature. <em>See also</em> “Influence.”</p>"],["Frightened","Condition","",1,"<p>While you have the Frightened condition, you experience the following effects.</p><p><strong>Ability Checks and Attacks Affected.</strong> You have Disadvantage on ability checks and attack rolls while the source of fear is within line of sight.</p><p><strong>Can’t Approach.</strong> You can’t willingly move closer to the source of fear.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring9\">Frightened by an unseen source</a></p>"],["Grappled","Condition","",1,"<p>While you have the Grappled condition, you experience the following effects.</p><p><strong>Speed 0.</strong> Your Speed is 0 and can’t increase.</p><p><strong>Attacks Affected.</strong> You have Disadvantage on attack rolls against any target other than the grappler.</p><p><strong>Movable.</strong> The grappler can drag or carry you when it moves, but every foot of movement costs it 1 extra foot unless you are Tiny or two or more sizes smaller than it.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat19\">Attacking while Grappled</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat21\">Grappler falling Prone</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Monsters7\">Burrowing with a Grappled target</a></p>"],["Grappling","","Grapple, Grapples",1,"<p>A creature can grapple another creature. Characters typically grapple by using an Unarmed Strike. Many monsters have special attacks that allow them to quickly grapple prey. However a grapple is initiated, it follows these rules. <em>See also</em> “Unarmed Strike” and “Grappled.”</p><p><strong>Grappled Condition.</strong> Successfully grappling a creature gives it the Grappled condition.</p><p><strong>One Grapple per Hand.</strong> A creature must have a hand free to grapple another creature. Some stat blocks and game effects allow a creature to grapple using a tentacle, a maw, or another body part. Whatever part a grappler uses, it can grapple only one creature at a time with that part, and the grappler can’t use that part to target another creature unless it ends the grapple.</p><p><strong>Ending a Grapple.</strong> A Grappled creature can use its action to make a Strength (Athletics) or Dexterity (Acrobatics) check against the grapple’s escape DC, ending the condition on itself on a success. The condition also ends if the grappler has the Incapacitated condition or if the distance between the Grappled target and the grappler exceeds the grapple’s range. In addition, the grappler can release the target at any time (no action required).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat18\">Grapple or shove as an Opportunity Attack</a></p>"],["Graze","Weapon Mastery","",1,"<p>If your attack roll with this weapon misses a creature, you can deal damage to that creature equal to the ability modifier you used to make the attack roll. This damage is the same type dealt by the weapon, and the damage can be increased only by increasing the ability modifier.</p>"],["Hazard","","",0,"<p>A hazard is an environmental danger. <em>See also</em> “Burning,” “Dehydration,” “Falling,” “Malnutrition,” and “Suffocation.”</p>"],["Healing","","",0,"<p>Healing is how you regain Hit Points. <em>See also</em> “Playing the Game” (“Damage and Healing”).</p>"],["Heavily Obscured","","",1,"<p>You have the Blinded condition while trying to see something in a Heavily Obscured space. <em>See also</em> “Blinded,” “Darkness,” and “Playing the Game” (“Exploration”).</p>"],["Heavy","Weapon Property","",0,"<p>You have Disadvantage on attack rolls with a Heavy weapon if it’s a Melee weapon and your Strength score isn’t at least 13 or if it’s a Ranged weapon and your Dexterity score isn’t at least 13.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Feat-DualWielder1\">Two Heavy weapons</a></p>"],["Help","Action","",1,"<p>When you take the Help action, you do one of the following.</p><p><strong>Assist an Ability Check.</strong> Choose one of your skill or tool proficiencies and one ally who is near enough for you to assist verbally or physically when they make an ability check. That ally has Advantage on the next ability check they make with the chosen skill or tool. This benefit expires if the ally doesn’t use it before the start of your next turn. The GM has final say on whether your assistance is possible.</p><p><strong>Assist an Attack Roll.</strong> You momentarily distract an enemy within 5 feet of you, giving Advantage to the next attack roll by one of your allies against that enemy. This benefit expires at the start of your next turn.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat9\">Help action and staying close</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Spells-FindFamiliar1\">Familiar using Help</a></p>"],["Heroic Inspiration","","",1,"<p>If you (a player character) have Heroic Inspiration, you can expend it to reroll any die immediately after rolling it, and you must use the new roll.</p><p>If you gain Heroic Inspiration but already have it, it’s lost unless you give it to a player character who lacks it.</p>"],["Hide","Action","",1,"<p>With the Hide action, you try to hide yourself. To do so, you must succeed on a DC 15 Dexterity (Stealth) check while you’re Heavily Obscured or behind Three-Quarters Cover or Total Cover, and you must be out of any enemy’s line of sight; if you can see a creature, you can discern whether it can see you.</p><p>On a successful check, you have the Invisible condition while hidden. Make note of your check’s total, which is the DC for a creature to find you with a Wisdom (Perception) check.</p><p>You stop being hidden immediately after any of the following occurs: you make a sound louder than a whisper, an enemy finds you, you make an attack roll, or you cast a spell with a Verbal component.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring1\">Hidden from Blindsight or Truesight</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat10\">Hiding again after attacking</a></p>"],["High Jump","","",1,"<p>When you make a High Jump, you leap into the air a number of feet equal to 3 plus your Strength modifier (minimum of 0 feet) if you move at least 10 feet on foot immediately before the jump. When you make a standing High Jump, you can jump only half that distance. Either way, each foot of the jump costs a foot of movement.</p><p>You can extend your arms half your height above yourself during the jump. Thus, you can reach a distance equal to the height of the jump plus 1½ times your height.</p>"],["Hit Point Dice","","Hit Point Die, Hit Dice",1,"<p>Hit Point Dice, or Hit Dice for short, help determine a player character’s Hit Point maximum, as explained in “Character Creation.” Most monsters also have Hit Dice. A creature can spend Hit Dice during a Short Rest to regain Hit Points. <em>See also</em> “Short Rest.”</p>"],["Hit Points","","",0,"<p>Hit Points (HP) are a measure of how difficult it is to kill or destroy a creature or an object. Damage reduces Hit Points, and healing restores them. You can’t have more Hit Points than your Hit Point maximum, and you can’t have less than 0. <em>See also</em> “Breaking Objects” and “Playing the Game” (“Damage and Healing”).</p>"],["Hostile","Attitude","",1,"<p>A Hostile creature views you unfavorably. You have Disadvantage on an ability check to influence a Hostile creature. <em>See also</em> “Influence.”</p>"],["Hover","","",1,"<p>Some creatures can hover, as noted in their stat blocks, and some spells and other effects grant the ability to hover. Hovering while flying prevents you from falling in certain circumstances. <em>See also</em> “Flying.”</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat4\">Flying without Hover</a></p>"],["Illusions","","Illusion",1,"<p>Spells and other effects sometimes create magical illusions. Such an effect defines what the illusion does and which senses or mental faculties it deceives.</p><p>If an illusion manifests in space, the illusion is insubstantial and weightless, yet it seems to be affected by the environment as if the illusion were real unless the effect that created it specifies otherwise. For example, a visual illusion of a creature casts shadows and reflections, and wind appears to affect the illusory creature. Similarly, an audible illusion echoes in an echoey space.</p>"],["Immunity","","Immune",1,"<p>If you have Immunity to a damage type or a condition, it doesn’t affect you in any way.</p>"],["Improvised Weapons","","Improvised Weapon",1,"<p>An improvised weapon is an object wielded as a makeshift weapon, such as broken glass, a table leg, or a frying pan. A Simple or Martial weapon also counts as an improvised weapon if it’s wielded in a way contrary to its design; if you use a Ranged weapon to make a melee attack or throw a Melee weapon that lacks the Thrown property, the weapon counts as an improvised weapon. An improvised weapon follows the rules below.</p><p><strong>Proficiency.</strong> Don’t add your Proficiency Bonus to attack rolls with an improvised weapon.</p><p><strong>Damage.</strong> On a hit, the weapon deals 1d4 damage of a type the GM thinks is appropriate for the object.</p><p><strong>Range.</strong> If you throw the weapon, it has a normal range of 20 feet and a long range of 60 feet.</p><p><strong>Weapon Equivalents.</strong> If an improvised weapon resembles a Simple or Martial weapon, the GM may say it functions as that weapon and uses that weapon’s rules. For example, the GM could treat a table leg as a Club.</p>"],["Incapacitated","Condition","",1,"<p>While you have the Incapacitated condition, you experience the following effects.</p><p><strong>Inactive.</strong> You can’t take any action, Bonus Action, or Reaction.</p><p><strong>No Concentration.</strong> Your Concentration is broken.</p><p><strong>Speechless.</strong> You can’t speak.</p><p><strong>Surprised.</strong> If you’re Incapacitated when you roll Initiative, you have Disadvantage on the roll.</p>"],["Indifferent","Attitude","",1,"<p>An Indifferent creature has no desire to help or hinder you. Indifferent is the default attitude of a monster. <em>See also</em> “Influence.”</p>"],["Influence","Action","",1,"<p>With the Influence action, you urge a monster to do something. Describe or roleplay how you’re communicating with the monster. Are you trying to deceive, intimidate, amuse, or gently persuade? The GM then determines whether the monster feels willing, unwilling, or hesitant due to your interaction; this determination establishes whether an ability check is necessary, as explained below.</p><p><strong>Willing.</strong> If your urging aligns with the monster’s desires, no ability check is necessary; the monster fulfills your request in a way it prefers.</p><p><strong>Unwilling.</strong> If your urging is repugnant to the monster or counter to its alignment, no ability check is necessary; it doesn’t comply.</p><p><strong>Hesitant.</strong> If you urge the monster to do something that it is hesitant to do, you must make an ability check, which is affected by the monster’s attitude: Indifferent, Friendly, or Hostile, each of which is defined in this glossary. The Influence Checks table suggests which ability check to make based on how you’re interacting with the monster. The GM chooses the check, which has a default DC equal to 15 or the monster’s Intelligence score, whichever is higher. On a successful check, the monster does as urged. On a failed check, you must wait 24 hours (or a duration set by the GM) before urging it in the same way again.</p><p><strong>Influence Checks</strong></p><table><thead><tr><th>Ability Check</th><th>Interaction</th></tr></thead><tbody><tr><td>Charisma (Deception)</td><td>Deceiving a monster that understands you</td></tr><tr><td>Charisma (Intimidation)</td><td>Intimidating a monster</td></tr><tr><td>Charisma (Performance)</td><td>Amusing a monster</td></tr><tr><td>Charisma (Persuasion)</td><td>Persuading a monster that understands you</td></tr><tr><td>Wisdom (Animal Handling)</td><td>Gently coaxing a Beast or Monstrosity</td></tr></tbody></table>"],["Initiative","","",0,"<p>Initiative determines the order of turns during combat. The combat rules in “Playing the Game” explain how to roll Initiative.</p><p>Sometimes a GM might have combatants use their Initiative scores instead of rolling Initiative. Your Initiative score equals 10 plus your Dexterity modifier. If you have Advantage on Initiative rolls, increase your Initiative score by 5. If you have Disadvantage on those rolls, decrease that score by 5. <em>See also</em> “Playing the Game” (“Combat”).</p>"],["Invisible","Condition","Invisibility",1,"<p>While you have the Invisible condition, you experience the following effects.</p><p><strong>Surprise.</strong> If you’re Invisible when you roll Initiative, you have Advantage on the roll.</p><p><strong>Concealed.</strong> You aren’t affected by any effect that requires its target to be seen unless the effect’s creator can somehow see you. Any equipment you are wearing or carrying is also concealed.</p><p><strong>Attacks Affected.</strong> Attack rolls against you have Disadvantage, and your attack rolls have Advantage. If a creature can somehow see you, you don’t gain this benefit against that creature.</p>"],["Jumping","","",1,"<p>When you jump, you make either a Long Jump (horizontal) or a High Jump (vertical). <em>See also</em> “Long Jump” and “High Jump.”</p>"],["Knocking Out a Creature","","Knock Out, Knocked Out",1,"<p>When you would reduce a creature to 0 Hit Points with a melee attack, you can instead reduce the creature to 1 Hit Point. The creature then has the Unconscious condition and starts a Short Rest.</p><p>The creature remains Unconscious until it regains any Hit Points or until someone uses an action to administer first aid to it, which requires a successful DC 10 Wisdom (Medicine) check.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat25\">Knocking out with a melee spell attack</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack1\">Touch spells and knocking out</a></p>"],["Light","Weapon Property","",0,"<p>When you take the Attack action on your turn and attack with a Light weapon, you can make one extra attack as a Bonus Action later on the same turn. That extra attack must be made with a different Light weapon, and you don’t add your ability modifier to the extra attack’s damage unless that modifier is negative. For example, you can attack with a Shortsword in one hand and a Dagger in the other using the Attack action and a Bonus Action, but you don’t add your Strength or Dexterity modifier to the damage roll of the Bonus Action unless that modifier is negative.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat27\">Light weapon and drawing a second weapon</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Feat-CrossbowExpert1\">Hand Crossbow as a Bonus Action</a></p>"],["Lightly Obscured","","",1,"<p>You have Disadvantage on Wisdom (Perception) checks to see something in a Lightly Obscured space. <em>See also</em> “Dim Light” and “Playing the Game” (“Exploration”).</p>"],["Line","Area of Effect","",1,"<p>A Line is an area of effect that extends from a point of origin in a straight path along its length and covers an area defined by its width. The effect that creates a Line specifies its length and width.</p><p>A Line’s point of origin isn’t included in the area of effect unless its creator decides otherwise.</p>"],["Loading","Weapon Property","",1,"<p>You can fire only one piece of ammunition from a Loading weapon when you use an action, a Bonus Action, or a Reaction to fire it, regardless of the number of attacks you can normally make.</p>"],["Long Jump","","",1,"<p>When you make a Long Jump, you leap horizontally a number of feet up to your Strength score if you move at least 10 feet immediately before the jump. When you make a standing Long Jump, you can leap only half that distance. Either way, each foot you jump costs a foot of movement.</p><p>If you land in Difficult Terrain, you must succeed on a DC 10 Dexterity (Acrobatics) check or have the Prone condition.</p><p>This Long Jump rule assumes that the height of the jump doesn’t matter, such as a jump across a stream or chasm. At your GM’s option, you must succeed on a DC 10 Strength (Athletics) check to clear a low obstacle (no taller than a quarter of the jump’s distance), such as a hedge or low wall. Otherwise, you hit the obstacle.</p>"],["Long Rest","","Long Rests",1,"<p>A Long Rest is a period of extended downtime—at least 8 hours—available to any creature. During a Long Rest, you sleep for at least 6 hours and perform no more than 2 hours of light activity, such as reading, talking, eating, or standing watch.</p><p>During sleep, you have the Unconscious condition. After you finish a Long Rest, you must wait at least 16 hours before starting another one.</p><p><strong>Benefits of the Rest.</strong> To start a Long Rest, you must have at least 1 Hit Point. When you finish the rest, you gain the following benefits:</p><ul><li><strong>Regain All HP.</strong> You regain all lost Hit Points and all spent Hit Point Dice. If your Hit Point maximum was reduced, it returns to normal.</li><li><strong>Ability Scores Restored.</strong> If any of your ability scores were reduced, they return to normal.</li><li><strong>Exhaustion Reduced.</strong> If you have the Exhaustion condition, its level decreases by 1.</li><li><strong>Special Feature.</strong> Some features are recharged by a Long Rest. If you have such a feature, it recharges in the way specified in its description.</li></ul><p><strong>Interrupting the Rest.</strong> A Long Rest is stopped by the following interruptions:</p><ul><li>Rolling Initiative</li><li>Casting a spell other than a cantrip</li><li>Taking any damage</li><li>1 hour of walking or other physical exertion</li></ul><p>If you rested at least 1 hour before the interruption, you gain the benefits of a Short Rest. <em>See also</em> “Short Rest.”</p><p>You can resume a Long Rest immediately after an interruption. If you do so, the rest requires 1 additional hour per interruption to finish.</p>"],["Magic","Action","",0,"<p>When you take the Magic action, you cast a spell that has a casting time of an action or use a feature or magic item that requires a Magic action to be activated.</p><p>If you cast a spell that has a casting time of 1 minute or longer, you must take the Magic action on each turn of that casting, and you must maintain Concentration while you do so. If your Concentration is broken, the spell fails, but you don’t expend a spell slot. <em>See also</em> “Concentration.”</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack4\">Spell attacks in the Attack action</a></p>"],["Magical Effect","","",0,"<p>An effect is magical if it is created by a spell, a magic item, or a phenomenon that a rule labels as magical.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring6\">Telling whether something is magical</a></p>"],["Malnutrition","Hazard","",1,"<p>A creature needs an amount of food per day based on its size, as shown in the Food Needs per Day table. A creature that eats but consumes less than half the required food for a day must succeed on a DC 10 Constitution saving throw or gain 1 Exhaustion level at the day’s end. A creature that eats nothing for 5 days automatically gains 1 Exhaustion level at the end of the fifth day as well as an additional level at the end of each subsequent day without food.</p><p>Exhaustion caused by malnutrition can’t be removed until the creature eats the full amount of food required for a day. <em>See also</em> “Exhaustion.”</p><p><strong>Food Needs per Day</strong></p><table><thead><tr><th>Size</th><th>Food</th></tr></thead><tbody><tr><td>Tiny</td><td>1/4 pound</td></tr><tr><td>Small</td><td>1 pound</td></tr><tr><td>Medium</td><td>1 pound</td></tr><tr><td>Large</td><td>4 pounds</td></tr><tr><td>Huge</td><td>16 pounds</td></tr><tr><td>Gargantuan</td><td>64 pounds</td></tr></tbody></table>"],["Monster","","",0,"<p>A monster is a creature controlled by the GM, even if the creature is benevolent. <em>See also</em> “Creature” and “NPC.”</p>"],["Nick","Weapon Mastery","",1,"<p>When you make the extra attack of the Light property, you can make it as part of the Attack action instead of as a Bonus Action. You can make this extra attack only once per turn.</p>"],["Nonplayer Character","","",0,"<p>A nonplayer character (NPC) is a monster that has a personal name and a distinct personality. <em>See also</em> “Monster.”</p>"],["Object","","",0,"<p>An object is a nonliving, distinct thing. Composite things, like buildings, comprise more than one object. <em>See also</em> “Breaking Objects.”</p>"],["Occupied Space","","",1,"<p>A space is occupied if a creature is in it or if it is completely filled by objects.</p>"],["Opportunity Attacks","","Opportunity Attack",1,"<p>You can make an Opportunity Attack when a creature that you can see leaves your reach using its action, its Bonus Action, its Reaction, or one of its speeds. To make the Opportunity Attack, take a Reaction to make one melee attack with a weapon or an Unarmed Strike against the provoking creature. The attack occurs right before the creature leaves your reach. <em>See also</em> “Playing the Game” (“Combat”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat2\">Readied action and Opportunity Attacks</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat16\">Reach weapons and Opportunity Attacks</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat17\">Opportunity Attacks while Blinded</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat18\">Grapple or shove as an Opportunity Attack</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack5\">Melee spell attack as an Opportunity Attack</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Monsters1\">Monster actions for Opportunity Attacks</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Monsters8\">Several Opportunity Attacks at once</a></p>"],["Paralyzed","Condition","",1,"<p>While you have the Paralyzed condition, you experience the following effects.</p><p><strong>Incapacitated.</strong> You have the Incapacitated condition.</p><p><strong>Speed 0.</strong> Your Speed is 0 and can’t increase.</p><p><strong>Saving Throws Affected.</strong> You automatically fail Strength and Dexterity saving throws.</p><p><strong>Attacks Affected.</strong> Attack rolls against you have Advantage.</p><p><strong>Automatic Critical Hits.</strong> Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you.</p>"],["Passive Perception","","",1,"<p>Passive Perception is a score that reflects a creature’s general awareness of its surroundings. The GM uses this score when determining whether a creature notices something without consciously making a Wisdom (Perception) check.</p><p>A creature’s Passive Perception equals 10 plus the creature’s Wisdom (Perception) check bonus. If the creature has Advantage on such checks, increase the score by 5. If the creature has Disadvantage on them, decrease the score by 5. For example, a level 1 character with a Wisdom of 15 and proficiency in Perception has a Passive Perception of 14 (10 + 2 + 2). If that character has Advantage on Wisdom (Perception) checks, the score becomes 19.</p>"],["Per Day","","",0,"<p>If a rule says you can use something a certain number of times per day, that means you must finish a Long Rest to use it again after you run out of uses.</p>"],["Petrified","Condition","",1,"<p>While you have the Petrified condition, you experience the following effects.</p><p><strong>Turned to Inanimate Substance.</strong> You are transformed, along with any nonmagical objects you are wearing and carrying, into a solid inanimate substance (usually stone). Your weight increases by a factor of ten, and you cease aging.</p><p><strong>Incapacitated.</strong> You have the Incapacitated condition.</p><p><strong>Speed 0.</strong> Your Speed is 0 and can’t increase.</p><p><strong>Attacks Affected.</strong> Attack rolls against you have Advantage.</p><p><strong>Saving Throws Affected.</strong> You automatically fail Strength and Dexterity saving throws.</p><p><strong>Resist Damage.</strong> You have Resistance to all damage.</p><p><strong>Poison Immunity.</strong> You have Immunity to the Poisoned condition.</p>"],["Player Character","","",0,"<p>A player character is a character controlled by a player. <em>See also</em> “Character Creation.”</p>"],["Poisoned","Condition","",1,"<p>While you have the Poisoned condition, you experience the following effect.</p><p><strong>Ability Checks and Attacks Affected.</strong> You have Disadvantage on attack rolls and ability checks.</p>"],["Possession","","Possessed",1,"<p>Some effects cause a creature to be possessed by another creature or entity. A possessing effect defines how the possession operates. Possession can be prevented by the <em>Protection from Evil and Good</em> spell and ended by the <em>Dispel Evil and Good</em> spell.</p>"],["Proficiency","","",0,"<p>If you have proficiency with something, you can add your Proficiency Bonus to any D20 Test you make using that thing. A creature might have proficiency in a skill or saving throw or with a weapon or tool. <em>See also</em> “Playing the Game” (“Proficiency”).</p>"],["Prone","Condition","",1,"<p>While you have the Prone condition, you experience the following effects.</p><p><strong>Restricted Movement.</strong> Your only movement options are to crawl or to spend an amount of movement equal to half your Speed (round down) to right yourself and thereby end the condition. If your Speed is 0, you can’t right yourself.</p><p><strong>Attacks Affected.</strong> You have Disadvantage on attack rolls. An attack roll against you has Advantage if the attacker is within 5 feet of you. Otherwise, that attack roll has Disadvantage.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat5\">Moving through a Prone enemy</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat21\">Grappler falling Prone</a></p>"],["Push","Weapon Mastery","",1,"<p>If you hit a creature with this weapon, you can push the creature up to 10 feet straight away from yourself if it is Large or smaller.</p>"],["Range","Weapon Property","",0,"<p>A Range weapon has a range in parentheses after the Ammunition or Thrown property. The range lists two numbers. The first is the weapon’s normal range in feet, and the second is the weapon’s long range. When attacking a target beyond normal range, you have Disadvantage on the attack roll. You can’t attack a target beyond the long range.</p>"],["Reach","","",0,"<p>A creature has a reach of 5 feet unless a rule says otherwise.</p><p><strong>Weapon Property.</strong> A Reach weapon adds 5 feet to your reach when you attack with it, as well as when determining your reach for Opportunity Attacks with it.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat16\">Reach weapons and Opportunity Attacks</a></p>"],["Reaction","","Reactions",1,"<p>A Reaction is a special action taken in response to a trigger defined in the Reaction’s description. You can take a Reaction on another creature’s turn, and if you take it on your turn, you can do so even if you also take an action, a Bonus Action, or both. Once you take a Reaction, you can’t take another one until the start of your next turn. The Opportunity Attack is a Reaction available to all creatures. <em>See also</em> “Opportunity Attacks” and “Playing the Game” (“Actions”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat2\">Readied action and Opportunity Attacks</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellCastingTime2\">Reaction spells on your turn</a></p>"],["Ready","Action","Readied",1,"<p>You take the Ready action to wait for a particular circumstance before you act. To do so, you take this action on your turn, which lets you act by taking a Reaction before the start of your next turn.</p><p>First, you decide what perceivable circumstance will trigger your Reaction. Then, you choose the action you will take in response to that trigger, or you choose to move up to your Speed in response to it. Examples include “If the cultist steps on the trapdoor, I’ll pull the lever that opens it,” and “If the zombie steps next to me, I move away.”</p><p>When the trigger occurs, you can either take your Reaction right after the trigger finishes or ignore the trigger.</p><p>When you Ready a spell, you cast it as normal (expending any resources used to cast it) but hold its energy, which you release with your Reaction when the trigger occurs. To be readied, a spell must have a casting time of an action, and holding on to the spell’s magic requires Concentration, which you can maintain up to the start of your next turn. If your Concentration is broken, the spell dissipates without taking effect.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat1\">Delaying your turn</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat2\">Readied action and Opportunity Attacks</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat11\">Readied damage and movement</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat12\">Readied attack with Charger</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat13\">Range for readied actions</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat14\">Readied spells and spell slots</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat15\">Readied action during Multiattack</a></p>"],["Resistance","","",1,"<p>If you have Resistance to a damage type, damage of that type is halved against you (round down). Resistance is applied only once to an instance of damage. <em>See also</em> “Playing the Game” (“Damage and Healing”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat23\">Resistance reducing damage to 0</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat24\">Resistance after a successful save</a></p>"],["Restrained","Condition","",1,"<p>While you have the Restrained condition, you experience the following effects.</p><p><strong>Speed 0.</strong> Your Speed is 0 and can’t increase.</p><p><strong>Attacks Affected.</strong> Attack rolls against you have Advantage, and your attack rolls have Disadvantage.</p><p><strong>Saving Throws Affected.</strong> You have Disadvantage on Dexterity saving throws.</p>"],["Ritual","","Rituals",1,"<p>If you have a spell prepared that has the Ritual tag, you can cast that spell as a Ritual. The Ritual version of a spell takes 10 minutes longer to cast than normal. It also doesn’t expend a spell slot, which means the ritual version of a spell can’t be cast at a higher level. <em>See also</em> “Spells.”</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellGeneral4\">Ritual and normal versions of a spell</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellCastingTime3\">Concentration when casting as a Ritual</a></p>"],["Round Down","","",0,"<p>Whenever you divide or multiply a number in the game, round down if you end up with a fraction, even if the fraction is one-half or greater. Some rules make an exception and tell you to round up.</p>"],["Sap","Weapon Mastery","",1,"<p>If you hit a creature with this weapon, that creature has Disadvantage on its next attack roll before the start of your next turn.</p>"],["Save","","",0,"<p>Save is another name for a saving throw. <em>See also</em> “Saving Throw.”</p>"],["Saving Throw","","",0,"<p>A saving throw—also called a save—represents an attempt to avoid or resist a threat. You normally make a saving throw only when a rule requires you to do so, but you can decide to fail the save without rolling. The result of a save is detailed in the effect that allowed it. If a target is forced to make a save and lacks the ability score used by it, the target automatically fails. <em>See also</em> “Playing the Game” (“D20 Tests”).</p>"],["Search","Action","",1,"<p>When you take the Search action, you make a Wisdom check to discern something that isn’t obvious. The Search table suggests which skills are applicable when you take this action, depending on what you’re trying to detect.</p><p><strong>Search</strong></p><table><thead><tr><th>Skill</th><th>Thing to Detect</th></tr></thead><tbody><tr><td>Insight</td><td>Creature’s state of mind</td></tr><tr><td>Medicine</td><td>Creature’s ailment or cause of death</td></tr><tr><td>Perception</td><td>Concealed creature or object</td></tr><tr><td>Survival</td><td>Tracks or food</td></tr></tbody></table>"],["Shape-Shifting","","Shape-Shift, Shape-Shifts",1,"<p>If an effect, such as Wild Shape or the <em>Polymorph</em> spell, lets you shape-shift, its description specifies what happens to you. Unless that description says otherwise, any ongoing effects on you—conditions, spells, curses, and the like—carry over from one form to the other. You revert to your true form if you die.</p>"],["Short Rest","","Short Rests",1,"<p>A Short Rest is a 1-hour period of downtime, during which a creature does nothing more strenuous than reading, talking, eating, or standing watch. To start a Short Rest, you must have at least 1 Hit Point.</p><p><strong>Benefits of the Rest.</strong> When you finish the rest, you gain the following benefits:</p><ul><li><strong>Spend Hit Point Dice.</strong> You can spend one or more of your Hit Point Dice to regain Hit Points. For each Hit Point Die you spend in this way, roll the die and add your Constitution modifier to it. You regain Hit Points equal to the total (minimum of 1 Hit Point). You can decide to spend an additional Hit Point Die after each roll.</li><li><strong>Special Feature.</strong> Some features are recharged by a Short Rest. If you have such a feature, it recharges in the way specified in its description.</li></ul><p><strong>Interrupting the Rest.</strong> A Short Rest is stopped by the following interruptions:</p><ul><li>Rolling Initiative</li><li>Casting a spell other than a cantrip</li><li>Taking any damage</li></ul><p>An interrupted Short Rest confers no benefits.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring4\">Short Rests per day</a></p>"],["Simultaneous Effects","","",1,"<p>If two or more things happen at the same time on a turn, the person at the game table—player or GM—whose turn it is decides the order in which those things happen. For example, if two effects occur at the start of a player character’s turn, the player decides which of the effects happens first.</p>"],["Size","","",0,"<p>A creature or an object belongs to a size category: Tiny, Small, Medium, Large, Huge, or Gargantuan. A creature’s size determines how much space the creature occupies in combat. An object’s size affects its Hit Points. <em>See also</em> “Breaking Objects” and “Playing the Game” (“Combat”).</p>"],["Skill","","",0,"<p>A skill is an area of specialization associated with an ability check. If you have proficiency in a skill, you can add your Proficiency Bonus when you make an ability check associated with that skill. <em>See also</em> “Playing the Game” (“Proficiency”).</p>"],["Slow","Weapon Mastery","",1,"<p>If you hit a creature with this weapon and deal damage to it, you can reduce its Speed by 10 feet until the start of your next turn. If the creature is hit more than once by weapons that have this property, the Speed reduction doesn’t exceed 10 feet.</p>"],["Speed","","",0,"<p>A creature has a Speed, which is the distance in feet the creature can cover when it moves on its turn. <em>See also</em> “Climbing,” “Crawling,” “Flying,” “Jumping,” “Swimming” and “Playing the Game” (“Combat”).</p><p><strong>Special Speeds.</strong> Some creatures have special speeds, such as a Burrow Speed, Climb Speed, Fly Speed, or Swim Speed, each of which is defined in this glossary. If you have more than one speed, choose which one to use when you move; you can switch between the speeds during your move. Whenever you switch, subtract the distance already moved from the new speed. The result determines how much farther you can move. If the result is 0 or less, you can’t use the new speed during the current move. For example, if you have a Speed of 30 and a Fly Speed of 40, you could fly 10 feet, walk 10 feet, and leap into the air to fly 20 feet more.</p><p><strong>Changes to Your Speeds.</strong> If an effect increases or decreases your Speed for a time, any special speed you have increases or decreases by an equal amount for the same duration. For example, if your Speed is reduced to 0 and you have a Climb Speed, your Climb Speed is also reduced to 0. Similarly, if your Speed is halved and you have a Fly Speed, your Fly Speed is also halved.</p>"],["Spell","","",0,"<p>A spell is a magical effect that has the characteristics described in “Spells.”</p>"],["Spell Attack","","",0,"<p>A spell attack is an attack roll made as part of a spell or another magical effect. <em>See also</em> “Spells” (“Casting Spells”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack1\">Touch spells and knocking out</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack2\">Critical Hits with spell attacks</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack3\">Choosing targets for multi-attack spells</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack4\">Spell attacks in the Attack action</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellAttack5\">Melee spell attack as an Opportunity Attack</a></p>"],["Spellcasting Focus","","",1,"<p>A Spellcasting Focus is an object that certain creatures can use in place of a spell’s Material components if those materials aren’t consumed by the spell and don’t have a cost specified. Some classes allow its members to use certain types of Spellcasting Focuses. <em>See also</em> “Spells” (“Casting Spells”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellComponents2\">Focus for consumed components</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellComponents3\">Handling a Spellcasting Focus</a></p>"],["Sphere","Area of Effect","",1,"<p>A Sphere is an area of effect that extends in straight lines from a point of origin outward in all directions. The effect that creates a Sphere specifies the distance it extends as the radius of the Sphere.</p><p>A Sphere’s point of origin is included in the Sphere’s area of effect.</p>"],["Stable","","",1,"<p>A creature is Stable if it has 0 Hit Points but isn’t required to make Death Saving Throws. <em>See also</em> “Playing the Game” (“Damage and Healing”).</p>"],["Stat Block","","",0,"<p>A stat block contains the game statistics of a monster. Each stat block includes the following information presented after the monster’s name.</p><p><strong>Size.</strong> A monster is Tiny, Small, Medium, Large, Huge, or Gargantuan. <em>See also</em> “Size.”</p><p><strong>Creature Type.</strong> This entry notes the family of beings a monster belongs to, along with any descriptive tags. <em>See also</em> “Creature Type.”</p><p><strong>Alignment.</strong> An alignment is suggested for the monster, with the GM determining its actual alignment. <em>See also</em> “Alignment.”</p><p><strong>AC, Initiative, and HP.</strong> These entries give the monster’s Armor Class, Initiative, and Hit Points, which are detailed in “Playing the Game.” In parentheses after the Hit Points, the monster’s Hit Point Dice are provided, along with the contribution of its Constitution, if any, to its Hit Points. Following the Initiative modifier is an Initiative score. Some creatures that are created by magic lack Hit Dice and Initiative information.</p><p><strong>Speed.</strong> Here the monster’s Speed is provided, along with any special speeds. <em>See also</em> “Burrow Speed,” “Climb Speed,” “Fly Speed,” and “Swim Speed.”</p><p><strong>Ability Scores.</strong> A table provides the monster’s ability scores, modifiers, and saving throw modifiers, all of which are detailed in “Playing the Game.”</p><p><strong>Skills.</strong> This entry lists the monster’s skill proficiencies, if any. <em>See also</em> “Playing the Game” (“Proficiency”).</p><p><strong>Resistances and Vulnerabilities.</strong> These entries list the monster’s Resistances and Vulnerabilities, if any. <em>See also</em> “Resistance” and “Vulnerability.”</p><p><strong>Immunities.</strong> This section lists the monster’s damage and condition Immunities, if any. <em>See also</em> “Immunity.”</p><p><strong>Gear.</strong> If the monster has any equipment that can be given away or retrieved, it’s listed in this entry.</p><p><strong>Senses.</strong> This entry lists the monster’s special senses, such as Darkvision, and its Passive Perception. <em>See also</em> “Passive Perception.”</p><p><strong>Languages.</strong> This entry lists any languages the monster knows.</p><p><strong>CR.</strong> Challenge Rating summarizes the threat a monster poses and is detailed in “Monsters.” The Experience Points characters receive for defeating a monster and its Proficiency Bonus follow. Some creatures that are created by magic have no CR. <em>See also</em> “Challenge Rating” and “Experience Points.”</p><p><strong>Traits.</strong> The monster’s traits, if any, are features that are active at all times or in certain situations.</p><p><strong>Actions.</strong> The monster can take these actions in addition to those detailed in this glossary. <em>See also</em> “Playing the Game” (“Actions”).</p><p><strong>Bonus Actions.</strong> If the monster has Bonus Action options, they are listed in this section.</p><p><strong>Reactions.</strong> If the monster can take special Reactions, those are listed in this section.</p><p><strong>Attack Notation.</strong> The entry for a monster’s attack starts by identifying whether the attack is a melee or a ranged attack and then provides the attack roll’s bonus, its reach or range, and what happens on a hit. An attack is against one target unless its entry says otherwise.</p><p><strong>Saving Throw Effect Notation.</strong> If an effect forces a saving throw, the effect’s entry starts by identifying the kind of saving throw required and then provides the save’s DC, a description of which creatures must make the save, and what happens on a failed or a successful save.</p><p><strong>Damage Notation.</strong> A stat block usually provides both a static number and a die expression for each instance of damage. For example, an attack might deal 4 (1d4 + 2) damage on a hit. The GM determines whether you use the static number or the die expression in parentheses; you don’t use both.</p>"],["Study","Action","",1,"<p>When you take the Study action, you make an Intelligence check to study your memory, a book, a clue, or another source of knowledge and call to mind an important piece of information about it.</p><p>The Areas of Knowledge table suggests which skills are applicable to various areas of knowledge.</p><p><strong>Areas of Knowledge</strong></p><table><thead><tr><th>Skill</th><th>Areas</th></tr></thead><tbody><tr><td>Arcana</td><td>Spells, magic items, eldritch symbols, magical traditions, planes of existence, and certain creatures (Aberrations, Constructs, Elementals, Fey, and Monstrosities)</td></tr><tr><td>History</td><td>Historic events and people, ancient civilizations, wars, and certain creatures (Giants and Humanoids)</td></tr><tr><td>Investigation</td><td>Traps, ciphers, riddles, and gadgetry</td></tr><tr><td>Nature</td><td>Terrain, flora, weather, and certain creatures (Beasts, Dragons, Oozes, and Plants)</td></tr><tr><td>Religion</td><td>Deities, religious hierarchies and rites, holy symbols, cults, and certain creatures (Celestials, Fiends, and Undead)</td></tr></tbody></table>"],["Stunned","Condition","",1,"<p>While you have the Stunned condition, you experience the following effects.</p><p><strong>Incapacitated.</strong> You have the Incapacitated condition.</p><p><strong>Saving Throws Affected.</strong> You automatically fail Strength and Dexterity saving throws.</p><p><strong>Attacks Affected.</strong> Attack rolls against you have Advantage.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring2\">Stunned and movement</a></p>"],["Suffocation","Hazard","Suffocating",1,"<p>A creature can hold its breath for a number of minutes equal to 1 plus its Constitution modifier (minimum of 30 seconds) before suffocation begins. When a creature runs out of breath or is choking, it gains 1 Exhaustion level at the end of each of its turns. When a creature can breathe again, it removes all levels of Exhaustion it gained from suffocating.</p>"],["Surprise","","",1,"<p>If a creature is caught unawares by the start of combat, that creature is surprised, which causes it to have Disadvantage on its Initiative roll. <em>See also</em> “Playing the Game” (“Combat”).</p>"],["Swim Speed","","",1,"<p>A Swim Speed can be used to swim without expending the extra movement normally associated with swimming. <em>See also</em> “Swimming” and “Speed.”</p>"],["Swimming","","",1,"<p>While you’re swimming, each foot of movement costs 1 extra foot (2 extra feet in Difficult Terrain). You ignore this extra cost if you have a Swim Speed and use it to swim. At the GM’s option, moving any distance in rough water might require a successful DC 15 Strength (Athletics) check.</p>"],["Target","","",0,"<p>A target is the creature or object targeted by an attack roll, forced to make a saving throw by an effect, or selected to receive the effects of a spell or another phenomenon.</p>"],["Telepathy","","",1,"<p>Telepathy is a magical ability that allows a creature to communicate mentally with another creature within a specified range. Unless a rule states otherwise, the contacted creature doesn’t need to share a language with the telepath to understand this communication, but the contacted creature must be able to understand at least one language or be telepathic itself to understand.</p><p>A telepath doesn’t need to see a contacted creature, and the telepath can start or end the telepathic contact at any time (no action required). Telepathic contact can’t be initiated and is immediately broken if either the telepath or the other creature has the Incapacitated condition. Telepathic contact is also broken if the contacted creature is no longer within the telepathy’s range or if the telepath contacts a different creature within range.</p><p>A creature without telepathy can receive telepathic messages but can’t initiate a telepathic conversation. Once a telepathic conversation starts, the non-telepath can communicate mentally to the telepath until the telepathic connection ends.</p>"],["Teleportation","","Teleport, Teleports",1,"<p>Teleportation is a special kind of magical transportation. If you teleport, you disappear and reappear elsewhere instantly, without moving through the intervening space. This transportation doesn’t expend movement unless a rule tells you otherwise, and teleportation never provokes Opportunity Attacks.</p><p>When you teleport, all the equipment you’re wearing and carrying teleports with you. If you’re touching another creature when you teleport, that creature doesn’t teleport with you unless the teleportation effect says otherwise.</p><p>If the destination space of your teleportation is occupied by another creature or blocked by a solid obstacle, you instead appear in the nearest unoccupied space of your choice.</p><p>The description of a teleportation effect tells you if you must see the teleportation’s destination.</p>"],["Temporary Hit Points","","Temp HP",1,"<p>Temporary Hit Points are granted by certain effects and act as a buffer against losing real Hit Points. <em>See also</em> “Playing the Game” (“Damage and Healing”).</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-SpellDuration2\">Concentration saves with Temporary HP</a></p>"],["Thrown","Weapon Property","",1,"<p>If a weapon has the Thrown property, you can throw the weapon to make a ranged attack, and you can draw that weapon as part of the attack. If the weapon is a Melee weapon, use the same ability modifier for the attack and damage rolls that you use for a melee attack with that weapon.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Feat-Archery1\">Archery with thrown melee weapons</a> · <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-MagicItems7\">Returning thrown magic weapons</a></p>"],["Topple","Weapon Mastery","",1,"<p>If you hit a creature with this weapon, you can force the creature to make a Constitution saving throw (DC 8 plus the ability modifier used to make the attack roll and your Proficiency Bonus). On a failed save, the creature has the Prone condition.</p>"],["Tremorsense","","",1,"<p>A creature with Tremorsense can pinpoint the location of creatures and moving objects within a specific range, provided that the creature with Tremorsense and anything it is detecting are both in contact with the same surface (such as the ground, a wall, or a ceiling) or the same liquid.</p><p>Tremorsense can’t detect creatures or objects in the air, and it doesn’t count as a form of sight.</p>"],["Truesight","","",1,"<p>If you have Truesight, your vision is enhanced within a specified range. Within that range, your vision pierces through the following:</p><ul><li><strong>Darkness.</strong> You can see in normal and magical Darkness.</li><li><strong>Invisibility.</strong> You see creatures and objects that have the Invisible condition.</li><li><strong>Visual Illusions.</strong> Visual illusions appear transparent to you, and you automatically succeed on saving throws against them.</li><li><strong>Transformations.</strong> You discern the true form of any creature or object you see that has been transformed by magic.</li><li><strong>Ethereal Plane.</strong> You see into the Ethereal Plane.</li></ul><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Adventuring1\">Hidden from Blindsight or Truesight</a></p>"],["Two-Handed","Weapon Property","",1,"<p>A Two-Handed weapon requires two hands when you attack with it.</p>"],["Unarmed Strike","","Unarmed Strikes",1,"<p>Instead of using a weapon to make a melee attack, you can use a punch, kick, headbutt, or similar forceful blow. In game terms, this is an Unarmed Strike—a melee attack that involves you using your body to damage, grapple, or shove a target within 5 feet of you.</p><p>Whenever you use your Unarmed Strike, choose one of the following options for its effect.</p><p><strong>Damage.</strong> You make an attack roll against the target. Your bonus to the roll equals your Strength modifier plus your Proficiency Bonus. On a hit, the target takes Bludgeoning damage equal to 1 plus your Strength modifier.</p><p><strong>Grapple.</strong> The target must succeed on a Strength or Dexterity saving throw (it chooses which), or it has the Grappled condition. The DC for the saving throw and any escape attempts equals 8 plus your Strength modifier and Proficiency Bonus. This grapple is possible only if the target is no more than one size larger than you and if you have a hand free to grab it. <em>See also</em> “Grappling.”</p><p><strong>Shove.</strong> The target must succeed on a Strength or Dexterity saving throw (it chooses which), or you either push it 5 feet away or cause it to have the Prone condition. The DC for the saving throw equals 8 plus your Strength modifier and Proficiency Bonus. This shove is possible only if the target is no more than one size larger than you.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat18\">Grapple or shove as an Opportunity Attack</a></p>"],["Unconscious","Condition","",1,"<p>While you have the Unconscious condition, you experience the following effects.</p><p><strong>Inert.</strong> You have the Incapacitated and Prone conditions, and you drop whatever you’re holding. When this condition ends, you remain Prone.</p><p><strong>Speed 0.</strong> Your Speed is 0 and can’t increase.</p><p><strong>Attacks Affected.</strong> Attack rolls against you have Advantage.</p><p><strong>Saving Throws Affected.</strong> You automatically fail Strength and Dexterity saving throws.</p><p><strong>Automatic Critical Hits.</strong> Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you.</p><p><strong>Unaware.</strong> You’re unaware of your surroundings.</p><p>Sage Advice: <a href=\"https://www.dndbeyond.com/sources/dnd/sae/sage-advice-compendium#SAC-Combat25\">Knocking out with a melee spell attack</a></p>"],["Unoccupied Space","","",1,"<p>A space is unoccupied if no creatures are in it and it isn’t completely filled by objects.</p>"],["Utilize","Action","",1,"<p>You normally interact with an object while doing something else, such as when you draw a sword as part of the Attack action. When an object requires an action for its use, you take the Utilize action.</p>"],["Versatile","Weapon Property","",1,"<p>A Versatile weapon can be used with one or two hands. A damage value in parentheses appears with the property. The weapon deals that damage when used with two hands to make a melee attack.</p>"],["Vex","Weapon Mastery","",1,"<p>If you hit a creature with this weapon and deal damage to the creature, you have Advantage on your next attack roll against that creature before the end of your next turn.</p>"],["Vulnerability","","Vulnerable",1,"<p>If you have Vulnerability to a damage type, damage of that type is doubled against you. Vulnerability is applied only once to an instance of damage. <em>See also</em> “Playing the Game” (“Damage and Healing”).</p>"],["Weapon","","",0,"<p>A weapon is an object that is in the Simple or Martial weapon category. <em>See also</em> “Equipment” (“Weapons”).</p>"],["Weapon Attack","","",0,"<p>A weapon attack is an attack roll made with a weapon. <em>See also</em> “Weapon.”</p>"]];
  const DEFAULT_ATTRIBUTION = "This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.";

  // CSS (raw style text, no style="" wrapper)
  const CSS = {
    box: 'display:block;background-color:#aaa;border-radius:6px;text-decoration:none;color:#111;font-family:Arial;font-size:13px;padding:8px;',
    head: 'background-color:#702c91;border-style:none;border-radius:6px 6px 0px 0px;margin:-8px -8px 6px -8px;font-weight:bold;text-decoration:none;display:block;text-align:center;color:#e6e6e6;font-family:Arial;font-size:13px;padding:0px 7px;',
    headCat: 'font-weight:normal;font-size:11px;color:#e6e6e6;',
    icon: 'float:right;background-color:transparent !important;border:none !important;padding:0px 0px 0px 7px !important;margin:0px;color:#e6e6e6 !important;font-weight:bold;text-decoration:none;font-family:Arial;font-size:13px;',
    body: '',
    foot: 'margin:8px -8px -8px -8px;padding:3px 8px 4px 8px;background-color:#8f8f8f;border-radius:0px 0px 6px 6px;',
    termRow: 'padding:3px 2px;',
    termRowNext: 'padding:3px 2px;border-top:1px solid #999;',
    termLink: 'background-color:transparent !important;border:none !important;padding:0px !important;color:#4a1c60 !important;font-weight:bold;text-decoration:none;display:inline;',
    panel: 'display:block;border:1px solid #555;padding:3px;border-radius:4px;background-color:#bbb;margin:0px 0px 3px 0px;',
    note: 'color:#333;font-size:12px;',
    button: 'background-color:#702c91 !important;border-style:none !important;border:none !important;border-radius:2px;margin:3px 2px 3px 0px;text-decoration:none;display:inline-block;color:#e6e6e6 !important;font-family:Arial;font-size:13px;padding:0px 7px;',
    buttonOff: 'background-color:#777 !important;border-style:none !important;border:none !important;border-radius:2px;margin:3px 2px 3px 0px;text-decoration:none;display:inline-block;color:#e6e6e6 !important;font-family:Arial;font-size:13px;padding:0px 7px;',
    mini: 'background-color:#702c91 !important;border:none !important;border-radius:2px;margin:1px 0px 1px 2px;text-decoration:none;display:inline-block;color:#e6e6e6 !important;font-family:Arial;font-size:12px;padding:0px 5px;',
    miniOff: 'background-color:#777 !important;border:none !important;border-radius:2px;margin:1px 0px 1px 2px;text-decoration:none;display:inline-block;color:#e6e6e6 !important;font-family:Arial;font-size:12px;padding:0px 5px;',
    rowTable: 'width:100%;border-collapse:collapse;margin:2px 0px;',
    rowName: 'padding:2px 0px;vertical-align:middle;',
    rowNameNext: 'padding:2px 0px;vertical-align:middle;border-top:1px solid #999;',
    rowBtns: 'padding:2px 0px;vertical-align:middle;text-align:right;',
    rowBtnsNext: 'padding:2px 0px;vertical-align:middle;text-align:right;border-top:1px solid #999;',
    inlineLink: 'background-color:transparent !important;padding:0px !important;color:#702c91 !important;display:inline;border:none !important;',
    warn: 'color:#7a0000;font-weight:bold;',
    sage: 'margin:6px 0px 0px 0px;padding:4px 0px 0px 0px;border-top:1px solid #999;font-size:12px;',
    sageLink: 'background-color:transparent !important;padding:0px !important;color:#702c91 !important;display:inline;border:none !important;',
    p: 'margin:0px 0px 6px 0px;',
    ul: 'margin:0px 0px 6px 0px;padding-left:16px;',
    ol: 'margin:0px 0px 6px 0px;padding-left:16px;',
    li: 'margin:0px 0px 2px 0px;',
    table: 'width:100%;border-collapse:collapse;margin:0px 0px 6px 0px;font-size:12px;',
    tr: '',
    th: 'text-align:left;border-bottom:1px solid #702c91;padding:2px 4px;',
    td: 'border-bottom:1px solid #999;padding:2px 4px;vertical-align:top;'
  };

  // Logger
  const Logger = {
    log: (msg) => log(`${scriptName} | ${msg}`),
    debug: (msg) => { if (DEBUG) log(`${scriptName} [DEBUG] | ${msg}`); },
    error: (msg) => log(`${scriptName} [ERROR] | ${msg}`)
  };

  // State: config, handout id, detection history
  const State = {
    fresh: () => ({
      version: schemaVersion,
      config: { caps: true, players: true, playerShare: false, menuSize: MENU_SIZE, hitsSize: RECENT_HITS },
      handoutId: '',
      helpId: '',
      history: [],
      changed: []
    }),
    initialize: () => {
      const st = state[scriptName];
      if (!st) { state[scriptName] = State.fresh(); return; }
      if (st.version === schemaVersion) return;
      Logger.log(`Updating Schema to v${schemaVersion}`);
      switch (st.version) {
        case 0.1:
          st.changed = [];
          if (st.helpId === undefined) st.helpId = '';
          st.version = schemaVersion;
          break;
        default:
          state[scriptName] = State.fresh();
          break;
      }
    },
    get: () => state[scriptName],
    config: () => state[scriptName].config,
    menuSize: () => State.config().menuSize || MENU_SIZE,
    hitsSize: () => State.config().hitsSize || RECENT_HITS
  };

  // Text utilities
  const Text = {
    escapeHTML: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;'),
    decode: (s) => String(s)
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(parseInt(n, 10)))
      .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&quot;/gi, '"').replace(/&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
      .replace(/&amp;/gi, '&'),
    stripTags: (s) => String(s).replace(/<[^>]*>/g, ' '),
    plain: (s) => Text.decode(Text.stripTags(s)).replace(/\s+/g, ' ').trim(),
    escapeRegex: (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    normalize: (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim(),
    queryLabel: (s) => String(s).replace(/[|,}{]/g, ' ').replace(/\s+/g, ' ').trim(),
    firstSentence: (html) => {
      const t = Text.plain(html);
      const m = t.match(/^(.+?[.!?])(\s|$)/);
      let s = m ? m[1] : t;
      if (s.length > PREVIEW_CHARS) s = `${s.slice(0, PREVIEW_CHARS - 1).trim()}…`;
      return s;
    }
  };

  const Data = {
    terms: [],
    byKey: {},
    patterns: {},
    matcher: null,
    loaded: false,
    issues: [],

    parseNotes: (notes) => {
      const html = String(notes || '');
      const heads = [];
      const re = /<h3\b[^>]*>([\s\S]*?)<\/h3>/gi;
      let m;
      while ((m = re.exec(html))) heads.push({ title: m[1], start: m.index, end: re.lastIndex });
      Data.issues = [];
      return heads.map((h, i) => {
        const raw = html.slice(h.end, i + 1 < heads.length ? heads[i + 1].start : html.length);
        const title = Text.plain(h.title);
        const tm = title.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
        const name = (tm ? tm[1] : title).trim();
        const cat = tm ? tm[2].trim() : '';
        if (!name) {
          Data.issues.push(`A Heading 3 with no text (entry ${i + 1}); it was skipped.`);
          return null;
        }
        const meta = Data.parseMeta(raw);
        const sage = Data.parseSage(meta.html);
        if (sage.paragraphs && !sage.links.length) Data.issues.push(`${name}: the Sage Advice paragraph has no working links.`);
        if (!Text.plain(sage.html)) Data.issues.push(`${name}: no definition text.`);
        return { name, cat, variants: meta.variants, on: meta.on, html: sage.html, sage: sage.links, key: Text.normalize(name) };
      }).filter(Boolean);
    },

    parseMeta: (raw) => {
      const blockRe = /^\s*<(p|div)\b[^>]*>([\s\S]*?)<\/\1>/i;
      const isFlag = (s) => /^(on|off)$/i.test(Text.plain(s));
      const lines = [];
      let rest = raw;
      for (let b = 0; b < 2 && lines.length < 2; b++) {
        const bm = rest.match(blockRe);
        if (!bm) break;
        rest = rest.slice(bm[0].length);
        const parts = bm[2].split(/<br\s*\/?>/i);
        parts.forEach((part, idx) => lines.push({ text: part, tail: idx === parts.length - 1 ? '' : parts.slice(idx + 1).join('<br>'), last: idx === parts.length - 1, restAfter: rest }));
      }
      const finish = (variantsLine, flagLine) => {
        const leftover = flagLine.tail && Text.plain(flagLine.tail) ? `<p>${flagLine.tail}</p>` : '';
        return {
          variants: variantsLine ? Text.plain(variantsLine.text).split(',').map(s => s.trim()).filter(Boolean) : [],
          on: Text.plain(flagLine.text).toLowerCase() === 'on',
          html: (leftover + flagLine.restAfter).replace(/<p>\s*<\/p>/gi, '').trim()
        };
      };
      if (lines[0] && isFlag(lines[0].text)) return finish(null, lines[0]);
      if (lines[1] && isFlag(lines[1].text)) return finish(lines[0], lines[1]);
      return { variants: [], on: true, html: raw.replace(/<p>\s*<\/p>/gi, '').trim() };
    },

    parseSage: (html) => {
      const links = [];
      let paragraphs = 0;
      const paraRe = /<p\b[^>]*>\s*(?:<(?:strong|b|em|i|span)\b[^>]*>\s*)*Sage Advice:?[\s\S]*?<\/p>/gi;
      const stripped = html.replace(paraRe, (para) => {
        paragraphs++;
        const aRe = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        let m;
        while ((m = aRe.exec(para))) {
          const href = Text.decode(m[1]).trim();
          const label = Text.plain(m[2]);
          if (/^https?:\/\//i.test(href) && label) links.push({ href, label });
        }
        return '';
      });
      return { html: stripped.trim(), links, paragraphs };
    },

    build: (terms) => {
      Data.terms = terms.slice().sort((a, b) => a.name.localeCompare(b.name));
      Data.byKey = {};
      Data.patterns = {};
      Data.terms.forEach(t => {
        if (Data.byKey[t.key]) Data.issues.push(`"${t.name}" appears more than once; the first entry is used.`);
        else Data.byKey[t.key] = t;
      });
      Object.values(Data.byKey).forEach(t => {
        if (!t.on) return;
        [t.name, ...t.variants].forEach(p => {
          const n = Text.normalize(p);
          if (!n) return;
          if (Data.patterns[n] && Data.patterns[n] !== t.key) {
            Data.issues.push(`"${p}" is listed for both ${Data.byKey[Data.patterns[n]].name} and ${t.name}; ${Data.byKey[Data.patterns[n]].name} is used.`);
            return;
          }
          Data.patterns[n] = t.key;
        });
      });
      const alts = Object.keys(Data.patterns).sort((a, b) => b.length - a.length)
        .map(p => Text.escapeRegex(p).replace(/ /g, '\\s+'));
      Data.matcher = alts.length ? new RegExp(`(?<![A-Za-z0-9])(?:${alts.join('|')})(?![A-Za-z0-9])`, 'gi') : null;
      Data.loaded = true;
      Logger.debug(`Built ${Data.terms.length} terms, ${alts.length} patterns.`);
    },

    find: (name) => {
      const n = Text.normalize(Text.decode(name || ''));
      if (Data.byKey[n]) return Data.byKey[n];
      const q = Text.normalize(Text.queryLabel(n));
      return Data.terms.find(t => Text.normalize(Text.queryLabel(t.name)) === q) || null;
    },

    detectingCount: () => Object.values(Data.byKey).filter(t => t.on).length
  };

  const buildDefaultNotes = () => {
    const parts = [`<p><em>${Text.escapeHTML(DEFAULT_ATTRIBUTION)}</em></p>`];
    DEFAULT_ENTRIES.forEach(([name, cat, variants, on, html]) => {
      parts.push(`<h3>${Text.escapeHTML(name)}${cat ? ` (${Text.escapeHTML(cat)})` : ''}</h3>`);
      if (variants) parts.push(`<p>${Text.escapeHTML(variants)}</p>`);
      parts.push(`<p>${on ? 'on' : 'off'}</p>`);
      parts.push(html);
    });
    return parts.join('');
  };

  const DEFAULT_FLAGS = (() => {
    const m = {};
    DEFAULT_ENTRIES.forEach(([name, , , on]) => { m[Text.normalize(name)] = !!on; });
    return m;
  })();
  const hasDefault = (key) => Object.prototype.hasOwnProperty.call(DEFAULT_FLAGS, key);

  // Glossary handout
  const Handout = {
    get: () => {
      const st = State.get();
      let h = st.handoutId && getObj('handout', st.handoutId);
      if (!h) {
        h = findObjs({ type: 'handout', name: HANDOUT_NAME })[0];
        st.handoutId = h ? h.id : '';
      }
      return h || null;
    },

    create: () => {
      const h = createObj('handout', { name: HANDOUT_NAME, inplayerjournals: '', archived: false });
      const notes = buildDefaultNotes();
      h.set('notes', notes);
      State.get().handoutId = h.id;
      Data.build(Data.parseNotes(notes));
      Logger.log(`Created "${HANDOUT_NAME}" handout with ${Data.terms.length} terms.`);
      return h;
    },

    load: (done, report) => {
      const existing = Handout.get();
      if (!existing) {
        const created = Handout.create();
        if (done) done(created);
        return;
      }
      const h = existing;
      h.get('notes', (notes) => {
        try {
          const terms = Data.parseNotes(notes === 'null' ? '' : notes);
          if (!terms.length) Data.issues.push(`No Heading 3 entries were found in "${h.get('name')}".`);
          Data.build(terms);
          if (report !== false) Lint.report(false);
          if (done) done(h);
        } catch (e) {
          Logger.error(`Handout parse failed: ${e.message}`);
        }
      });
    },

    setFlags: (flags, done) => {
      const h = Handout.get();
      if (!h) return;
      h.get('notes', (notes) => {
        try {
          let html = String(notes === 'null' ? '' : notes || '');
          const heads = [];
          const re = /<h3\b[^>]*>([\s\S]*?)<\/h3>/gi;
          let m;
          while ((m = re.exec(html))) heads.push({ title: m[1], end: re.lastIndex });
          for (let i = heads.length - 1; i >= 0; i--) {
            const hd = heads[i];
            const key = Text.normalize(Handout.termName(hd.title));
            if (!Object.prototype.hasOwnProperty.call(flags, key)) continue;
            const start = hd.end;
            const end = i + 1 < heads.length ? html.lastIndexOf('<h3', heads[i + 1].end - 1) : html.length;
            html = html.slice(0, start) + Handout.setFlagInBody(html.slice(start, end), flags[key]) + html.slice(end);
          }
          h.set('notes', html);
          Data.build(Data.parseNotes(html));
          if (done) done();
        } catch (e) {
          Logger.error(`Handout update failed: ${e.message}`);
        }
      });
    },

    termName: (titleHtml) => {
      const title = Text.plain(titleHtml);
      const tm = title.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
      return (tm ? tm[1] : title).trim();
    },

    setFlagInBody: (raw, on) => {
      const word = on ? 'on' : 'off';
      const blockRe = /^(\s*<(p|div)\b[^>]*>)([\s\S]*?)(<\/\2>)/i;
      const isFlag = (x) => x !== undefined && /^(on|off)$/i.test(Text.plain(x));
      const m1 = raw.match(blockRe);
      if (m1) {
        const parts = m1[3].split(/(<br\s*\/?>)/i);
        const idx = [0, 2].find(i => isFlag(parts[i]));
        if (idx !== undefined) {
          parts[idx] = word;
          return m1[1] + parts.join('') + m1[4] + raw.slice(m1[0].length);
        }
        if (parts.length === 1) {
          const rest = raw.slice(m1[0].length);
          const m2 = rest.match(blockRe);
          if (m2) {
            const p2 = m2[3].split(/(<br\s*\/?>)/i);
            if (isFlag(p2[0])) {
              p2[0] = word;
              return m1[0] + m2[1] + p2.join('') + m2[4] + rest.slice(m2[0].length);
            }
          }
        }
      }
      return `<p>${word}</p>` + raw;
    },

    rebuild: () => {
      const h = Handout.get();
      if (!h) return Handout.create();
      const notes = buildDefaultNotes();
      h.set('notes', notes);
      Data.build(Data.parseNotes(notes));
      return h;
    }
  };

  let lastIssueKey = '';
  const Lint = {
    list: () => {
      const shown = Data.issues.slice(0, 20).map(i => `<li style="${CSS.li}">${Text.escapeHTML(i)}</li>`).join('');
      const more = Data.issues.length > 20 ? `<div style="${CSS.note}">…and ${Data.issues.length - 20} more.</div>` : '';
      return `<ul style="${CSS.ul}">${shown}</ul>${more}`;
    },
    report: (force) => {
      const key = Data.issues.join('|');
      if (!key) { lastIssueKey = ''; return; }
      if (!force && key === lastIssueKey) return;
      lastIssueKey = key;
      const h = Handout.get();
      Output.whisper('API', Output.card('Glossary handout', '',
        `<b>${Data.issues.length} problem${Data.issues.length === 1 ? '' : 's'} reading the handout:</b>${Lint.list()}`,
        h ? Output.journalButton('Handout', `http://journal.roll20.net/handout/${h.id}`) : ''));
    }
  };

  // Detection and history
  const Detect = {
    visibleText: (msg) => {
      let t = String(msg.content || '');
      if (msg.rolltemplate) t = t.replace(/\{\{[^=}]*=/g, ' ').replace(/\{\{|\}\}/g, ' ');
      t = t.replace(/\$\[\[\d+\]\]/g, ' ')
        .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]*>/g, ' ');
      return Text.decode(t);
    },

    audience: (msg) => {
      if (msg.type === 'whisper' || msg.target) {
        const ids = new Set();
        if (msg.playerid && msg.playerid !== 'API') ids.add(msg.playerid);
        String(msg.target || '').split(',').map(s => s.trim())
          .filter(s => s && s.toLowerCase() !== 'gm').forEach(id => ids.add(id));
        return [...ids].sort().join(',');
      }
      if (/^gm/i.test(msg.type)) return '';
      return 'all';
    },

    scan: (text) => {
      if (!Data.matcher) return [];
      const caps = State.config().caps;
      const keys = [];
      Data.matcher.lastIndex = 0;
      let m;
      while ((m = Data.matcher.exec(text))) {
        const word = m[0];
        if (caps && word[0] !== word[0].toUpperCase()) continue;
        const key = Data.patterns[Text.normalize(word)];
        if (key && !keys.includes(key)) keys.push(key);
      }
      return keys;
    },

    record: (keys, aud) => {
      const h = State.get().history;
      keys.slice().reverse().forEach(k => {
        const i = h.findIndex(e => e.k === k && e.a === aud);
        if (i >= 0) h.splice(i, 1);
        h.push({ k, a: aud });
      });
      while (h.length > HISTORY_MAX) h.shift();
    },

    recentFor: (playerid, limit) => {
      const max = limit || State.menuSize();
      const gm = playerIsGM(playerid) || playerid === 'API';
      const out = [];
      const h = State.get().history;
      for (let i = h.length - 1; i >= 0 && out.length < max; i--) {
        const e = h[i];
        const seen = gm || e.a === 'all' || e.a.split(',').includes(playerid);
        if (seen && Data.byKey[e.k] && !out.includes(e.k)) out.push(e.k);
      }
      return out.map(k => Data.byKey[k]);
    },

    handleMessage: (msg) => {
      if (!Data.loaded || msg.type === 'api' || /rollresult$/.test(msg.type)) return;
      if (msg.who === scriptName) return;
      const keys = Detect.scan(Detect.visibleText(msg));
      if (keys.length) Detect.record(keys, Detect.audience(msg));
    }
  };

  // Output
  const Output = {
    whisperName: (playerid) => {
      const p = getObj('player', playerid);
      return p ? p.get('_displayname').replace(/"/g, "'") : 'gm';
    },
    guard: (html) => {
      if (html.includes('@{')) Logger.error('Outgoing message contains "@{" and will fail; escape it as &#64;.');
    },
    whisper: (playerid, html) => {
      Output.guard(html);
      sendChat(scriptName, `/w "${Output.whisperName(playerid)}" ${html}`, null, { noarchive: true });
    },
    broadcast: (html) => {
      Output.guard(html);
      sendChat(scriptName, html);
    },
    button: (label, cmd, style, title) =>
      `<a href="${Text.escapeHTML(cmd)}" style="${style || CSS.button}"${title ? ` title="${Text.escapeHTML(title)}"` : ''}>${label}</a>`,
    journalButton: (label, url, style) =>
      `<a href="${url}" style="${style || CSS.button}"><span style="color:#e6e6e6;">${label}</span></a>`,
    gmIcons: () => {
      const helpId = State.get().helpId;
      return Output.button(GEAR, `${CMD} --config`, CSS.icon, 'Configuration') +
        (helpId ? `<a href="http://journal.roll20.net/handout/${helpId}" style="${CSS.icon}" title="Help"><span style="color:#e6e6e6;">?</span></a>` : '');
    },
    card: (title, sub, body, foot, icons) =>
      `<div style="${CSS.box}"><div style="${CSS.head}">${icons || ''}${title}${sub ? ` <span style="${CSS.headCat}">${sub}</span>` : ''}</div>` +
      `<div>${body}</div>${foot ? `<div style="${CSS.foot}">${foot}</div>` : ''}</div>`
  };

  const condefInstalled = () => {
    try { if (typeof API_Meta !== 'undefined' && API_Meta.Condefinition) return true; } catch (e) { }
    try { return typeof Condefinition !== 'undefined'; } catch (e) { return false; }
  };

  // Rendering
  const Render = {
    termCmd: (t) => `${CMD} --term ${t.name}`,

    definition: (t) => {
      let h = t.html.replace(/<(p|ul|ol|li|table|tr|th|td)(\s[^>]*)?>/gi, (m, tag, attrs) =>
        (attrs && /style\s*=/i.test(attrs)) ? m : `<${tag}${attrs || ''} style="${CSS[tag.toLowerCase()]}">`);
      h = h.replace(/“([^“”<]+?)([,.]?)”/g, (m, name, punct) => {
        const ref = Data.find(name);
        return (ref && ref.key !== t.key)
          ? `“${Output.button(name, Render.termCmd(ref), CSS.inlineLink)}${punct}”` : m;
      });
      h = h.replace(/(<li\b[^>]*>)([^<]+)(<\/li>)/gi, (m, a, text, b) => {
        const ref = Data.find(Text.decode(text));
        return (ref && ref.key !== t.key) ? `${a}${Output.button(text, Render.termCmd(ref), CSS.inlineLink)}${b}` : m;
      });
      h = h.replace(/@/g, '&#64;');
      return h;
    },

    sageNote: (t) => (t.sage && t.sage.length)
      ? `<div style="${CSS.sage}"><b>Sage Advice</b>` + t.sage.map(l =>
          `<br><a href="${Text.escapeHTML(l.href)}" style="${CSS.sageLink}" title="Opens the Sage Advice Compendium on D&amp;D Beyond">${Text.escapeHTML(l.label)}</a>`).join('') + '</div>'
      : '',

    card: (t, gm, shared) => {
      const foot = shared ? '' :
        Output.button('Menu', CMD, CSS.button) + ((gm || State.config().playerShare) ? Output.button('Share to chat', `${CMD} --share ${t.name}`) : '');
      return Output.card(Text.escapeHTML(t.name), t.cat ? Text.escapeHTML(t.cat) : '', Render.definition(t) + Render.sageNote(t), foot);
    },

    rows: (terms) => terms.map((t, i) => `<div style="${i ? CSS.termRowNext : CSS.termRow}">` +
      Output.button(Text.escapeHTML(t.name), Render.termCmd(t), CSS.termLink, Text.firstSentence(t.html)) + '</div>').join(''),

    // term list card (Find results)
    list: (sub, terms, gm, empty) => Output.card('Glossary', sub,
      terms.length ? Render.rows(terms) : `<div style="${CSS.note}">${empty}</div>`,
      Output.button('A–Z', `${CMD} --index`) + Render.findButton() + Output.button('Menu', CMD), gm ? Output.gmIcons() : ''),

    findButton: () => Output.button('Find', `${CMD} --find ?{Find a term}`, CSS.button, 'Search term names and their other forms'),

    menu: (playerid) => {
      const gm = playerIsGM(playerid);
      const recent = Detect.recentFor(playerid);
      const rows = recent.length
        ? Render.rows(recent)
        : `<div style="${CSS.note}">No glossary terms have come up in chat yet.</div>`;
      let foot = Output.button('A–Z', `${CMD} --index`) + Render.findButton() +
        (condefInstalled() ? Output.button('Conditions', '!condef-report', CSS.button, 'Condefinition: report the conditions on the selected tokens') : '');
      if (gm) {
        const h = Handout.get();
        foot += (h ? Output.journalButton('Handout', `http://journal.roll20.net/handout/${h.id}`) : '') +
          Output.button('Reload', `${CMD} --reload`, CSS.button, 'Re-read the Glossary handout') +
          Output.button('Clear list', `${CMD} --clear`, CSS.button, 'Empty the recent-terms list');
      }
      return Output.card('Glossary', '', rows, foot, gm ? Output.gmIcons() : '');
    },

    config: (showAll) => {
      const caps = State.config().caps;
      const all = showAll ? ' --all' : '';
      const nameCell = (t) => Output.button(Text.escapeHTML(t.name), Render.termCmd(t), CSS.termLink, `Show the ${t.name} definition`);
      const rows = (list, btns) => `<table style="${CSS.rowTable}">` + list.map((t, i) =>
        `<tr><td style="${i ? CSS.rowNameNext : CSS.rowName}">${nameCell(t)}</td><td style="${i ? CSS.rowBtnsNext : CSS.rowBtns}">${btns(t)}</td></tr>`).join('') + '</table>';

      const changed = State.get().changed;
      const recent = Detect.recentFor('API', HISTORY_MAX).filter(t => t.on && !changed.includes(t.key)).slice(0, State.hitsSize());
      const sec1 = recent.length
        ? rows(recent, t => Output.button('✕', `${CMD} --off ${t.name}${all}`, CSS.mini, `Stop detecting ${t.name} in chat. Sets its handout entry to off.`))
        : `<div style="${CSS.note}">No recent hits.</div>`;

      const changedTerms = changed.slice().reverse().map(k => Data.byKey[k]).filter(Boolean);
      const shown = showAll ? changedTerms : changedTerms.slice(0, CHANGED_SHOWN);
      let sec2 = changedTerms.length
        ? rows(shown, t =>
            Output.button('✓', `${CMD} --on ${t.name}${all}`, t.on ? CSS.mini : CSS.miniOff, `Detect ${t.name} in chat again. Sets its handout entry to on.`) +
            Output.button('✕', `${CMD} --off ${t.name}${all}`, t.on ? CSS.miniOff : CSS.mini, `Stop detecting ${t.name} in chat. Sets its handout entry to off.`) +
            (hasDefault(t.key) ? Output.button('↺', `${CMD} --reset ${t.name}${all}`, CSS.mini,
              `Restore the default setting for ${t.name} (${DEFAULT_FLAGS[t.key] ? 'on' : 'off'}) and remove it from this list.`) : '') +
            Output.button(TRASH, `${CMD} --remove ${t.name}${all}`, CSS.mini, `Remove ${t.name} from this list. Its on/off setting doesn't change.`))
        : `<div style="${CSS.note}">No changed terms.</div>`;
      if (!showAll && changedTerms.length > CHANGED_SHOWN) {
        sec2 += Output.button(`Show all (${changedTerms.length})…`, `${CMD} --config --all`, CSS.mini, 'List every changed term');
      }
      if (changedTerms.length) {
        sec2 += '<br>' + Output.button('↺ All', `${CMD} --resetall${all}`, CSS.mini,
            'Restore the default setting for every term in this list, and clear the list. Homebrew terms aren\'t changed.') +
          Output.button(`${TRASH} All`, `${CMD} --removeall${all}`, CSS.mini, 'Clear this list. No settings change.');
      }

      const players = State.config().players !== false;
      const pshare = !!State.config().playerShare;
      const body = `<div style="${CSS.panel}"><b>Recent hits</b>${sec1}</div>` +
        `<div style="${CSS.panel}"><b>Changed</b>${sec2}</div>` +
        `<div style="${CSS.panel}"><b>Capital letters</b><br>` +
        `<span style="${CSS.note}">On: a word is detected only when it starts with a capital letter, as rules terms do ("the Prone condition"). Off: any case is detected.</span><br>` +
        Output.button('On', `${CMD} --caps on${all}`, caps ? CSS.button : CSS.buttonOff) +
        Output.button('Off', `${CMD} --caps off${all}`, caps ? CSS.buttonOff : CSS.button) + '</div>' +
        `<div style="${CSS.panel}"><b>Player access</b><br>` +
        `<span style="${CSS.note}">On: players can open the menu and definitions. Off: only the GM can; player commands get no reply. Detection continues either way.</span><br>` +
        Output.button('On', `${CMD} --players on${all}`, players ? CSS.button : CSS.buttonOff, 'Let players use Glossary') +
        Output.button('Off', `${CMD} --players off${all}`, players ? CSS.buttonOff : CSS.button, 'Glossary is for the GM only') + '</div>' +
        `<div style="${CSS.panel}"><b>Players can share</b><br>` +
        `<span style="${CSS.note}">On: definition cards whispered to players have a Share to chat button.</span><br>` +
        Output.button('On', `${CMD} --playershare on${all}`, pshare ? CSS.button : CSS.buttonOff, 'Players can post definitions to everyone') +
        Output.button('Off', `${CMD} --playershare off${all}`, pshare ? CSS.buttonOff : CSS.button, 'Only the GM can post definitions to everyone') + '</div>' +
        `<div style="${CSS.panel}"><b>List sizes</b><br>` +
        Output.button(`Menu: ${State.menuSize()}`, `${CMD} --menusize ?{Terms in the recent-terms menu (1-25)|${State.menuSize()}}${all}`, CSS.button,
          'Number of terms in the recent-terms menu') +
        Output.button(`Recent hits: ${State.hitsSize()}`, `${CMD} --hits ?{Terms in Recent hits (1-25)|${State.hitsSize()}}${all}`, CSS.button,
          'Number of terms in the Recent hits list on this menu') + '</div>' +
        `<div style="${CSS.panel}"><b>Glossary handout</b><br>` +
        `<span style="${CSS.note}">Rebuild replaces the whole handout with the default text bundled in this script version. You confirm on the next card.</span><br>` +
        Output.button('Rebuild', `${CMD} --rebuild`, CSS.button,
          `Restore the "${HANDOUT_NAME}" handout to the default text. All edits and homebrew entries are lost.`) + '</div>';
      return Output.card('Glossary', 'Configuration', body, Output.button('Menu', CMD), Output.gmIcons());
    },

    index: (gm) => {
      const labels = Data.terms.map(t => Text.queryLabel(t.name)).filter(Boolean);
      const query = `${CMD} --term ?{Term|${labels.join('|')}}`;
      const body = `<div style="${CSS.note}">${Data.terms.length} terms.</div>` +
        Output.button('Choose a term', query);
      return Output.card('Glossary', 'A–Z', body, Render.findButton() + Output.button('Menu', CMD), gm ? Output.gmIcons() : '');
    }
  };

  // Help handout
  const Help = {
    buildText: (id) => {
      const link = (head) => `http://journal.roll20.net/handout/${id}/#${encodeURIComponent(head)}`;
      return [
        `<p>Glossary watches chat for rules terms and keeps a short list of the ones that came up. Anyone can open the list and read a term's definition, whispered to them alone.</p>`,
        `<p><a href="${link('For Players')}">For Players</a> · <a href="${link('For the GM')}">For the GM</a> · <a href="${link('The Glossary Handout')}">The Glossary Handout</a> · <a href="${link('Commands')}">Commands</a></p>`,
        `<h2>For Players</h2>`,
        `<p>Click the Glossary macro (the GM sets it up) or type <code>!gloss</code>. You get a whispered menu of the latest terms that appeared in messages you could see (10 by default), newest first. Hover a term to see its first sentence; click it to get the full definition. References to other entries inside a definition are links too.</p>`,
        `<p><strong>Find</strong> asks for a few letters and lists every term whose name or other forms contain them; if only one matches, its definition opens directly. If the Condefinition script is installed, a <strong>Conditions</strong> button runs its report on the selected tokens.</p>` +
        `<p><strong>A–Z</strong> opens a second, small menu with a <strong>Choose a term</strong> button. That button shows a dropdown of every term in the glossary.</p>`,
        `<h2>For the GM</h2>`,
        `<p>The GM menu adds buttons to open the Glossary handout, reload it after editing, and clear the recent-terms list. In the title bar, <strong>?</strong> opens this help and the gear opens the configuration menu. Definition cards whispered to the GM have a <strong>Share to chat</strong> button that posts the definition for everyone.</p>`,
        `<p><strong>Configuration menu.</strong> <em>Recent hits</em> lists the latest terms detected in chat that you haven't changed here; ✕ stops a term being detected. <em>Changed</em> lists the terms you've switched from this menu, newest first: ✓ and ✕ switch detection on and off (the highlighted one is the current setting), ↺ restores the default setting and removes the term from the list, and the trash can removes it from the list without changing it. <em>↺ All</em> and <em>trash All</em> do the same for the whole list; homebrew terms have no default, so reset skips them. These buttons change only the entry's on/off line in the handout. The list shows the latest ${CHANGED_SHOWN}; <em>Show all</em> lists the rest.</p>` +
        `<p><strong>Players can share</strong> (configuration menu) adds the Share to chat button to players' definition cards. <strong>List sizes</strong> sets how many terms the recent-terms menu and Recent hits show (1 to 25).</p>` +
        `<p><strong>Handout problems.</strong> When the script reads the handout and finds something it can't use (a heading with no text, the same term twice, a form listed under two terms, an entry with no text, or a Sage Advice paragraph with no links), it whispers the GM a list. Reload shows the list too.</p>` +
        `<p><strong>Player access</strong> (configuration menu). When off, only the GM can use Glossary: player commands and clicks get no reply. Detection continues, so the GM's lists stay current.</p>` +
        `<p><strong>Capital letters</strong> (configuration menu). The 2024 rules capitalize their terms ("the Prone condition"). With this on (the default), a word is detected only when it starts with a capital letter, which avoids matches like "prone to anger". Turn it off to detect any case.</p>`,
        `<p><strong>Who sees what.</strong> Each detected term is stored with who could see the message: everyone, or the sender and recipients of a whisper. A player's menu only lists terms from messages that player could see. The GM sees all of them.</p>`,
        `<p><strong>What is scanned.</strong> All chat: players, other scripts, and character sheet roll templates. Only visible text counts: HTML tags, button addresses, roll template field names, inline roll formulas and API commands are skipped, as is Glossary's own output.</p>`,
        `<h2>The Glossary Handout</h2>`,
        `<p>On first run the script creates a GM-only handout named "${HANDOUT_NAME}" with the Rules Glossary from the System Reference Document 5.2.1, plus the weapon properties and weapon masteries from its Equipment chapter. After that, the handout is the source of the definitions: edit it, add homebrew terms or delete entries, then click Reload (the script also reloads by itself when the handout changes).</p>`,
        `<p>Each entry is:</p>`,
        `<ul><li>a Heading 3 line with the term, and optionally its category in parentheses: <code>Grappled (Condition)</code></li>` +
        `<li>optionally, a line of other forms to detect, separated by commas: <code>Grapple, Grapples</code></li>` +
        `<li>a line reading <code>on</code> or <code>off</code>: whether the term is detected in chat</li>` +
        `<li>the definition, up to the next Heading 3</li></ul>`,
        `<p><strong>Sage Advice.</strong> An entry can end with a paragraph starting <code>Sage Advice:</code> followed by links. The script shows those links in a small note under the definition card. The default entries link to rulings in the Sage Advice Compendium on D&amp;D Beyond that clarify that rule; Roll20 asks for confirmation before opening an outside site. You can add, change or remove these links in the handout, including on homebrew entries.</p>` +
        `<p><strong>Tip: rules as map pins.</strong> Every term has its own Heading 3 in the Glossary handout, so you can drag a heading onto the map as a pin. For example, put the Breaking Objects rules beside a heavy door the party may need to batter down.</p>` +
        `<p>A term set to off still appears in the A–Z list. If the on/off line is missing, the term is on. Generic terms such as Action, Attack, Creature and Target start off, because they appear in nearly every message.</p>`,
        `<h2>Commands</h2>`,
        `<ul><li><code>!gloss</code> or <code>!glossary</code>: the recent-terms menu</li>` +
        `<li><code>!gloss --term Name</code>: whisper a definition</li>` +
        `<li><code>!gloss --index</code>: the A–Z menu</li>` +
        `<li><code>!gloss --find text</code>: list terms containing the text</li>` +
        `<li><code>!gloss --share Name</code> (GM): post a definition to everyone</li>` +
        `<li><code>!gloss --reload</code> (GM): re-read the handout</li>` +
        `<li><code>!gloss --clear</code> (GM): empty the recent-terms history</li>` +
        `<li><code>!gloss --config</code> (GM): the configuration menu</li>` +
        `<li><code>!gloss --caps on</code> / <code>off</code> (GM): the capital-letter rule</li>` +
        `<li><code>!gloss --players on</code> / <code>off</code> (GM): player access</li>` +
        `<li><code>!gloss --playershare on</code> / <code>off</code> (GM): players can share</li>` +
        `<li><code>!gloss --menusize N</code>, <code>--hits N</code> (GM): list sizes</li>` +
        `<li><code>!gloss --on Name</code> / <code>--off Name</code> (GM): switch detection for a term</li>` +
        `<li><code>!gloss --reset Name</code>, <code>--resetall</code> (GM): restore default on/off settings</li>` +
        `<li><code>!gloss --remove Name</code>, <code>--removeall</code> (GM): clear terms from the Changed list</li>` +
        `<li><code>!gloss --rebuild</code> (GM, also the Rebuild button in the configuration menu): restore the handout to the default SRD text, after a confirmation. All edits to the handout are lost.</li>` +
        `<li><code>!gloss --help</code> (GM): this handout</li></ul>`,
        `<h2>Tip for Mod Scripters</h2>`,
        `<p>Other scripts can read definitions from the Glossary handout with <code>Glossary.getTerm(name)</code>. It returns the term's name, category, definition HTML, whether it is detected in chat, and its Sage Advice links, or null if the term isn't in the handout. Because it reads the handout, a GM's edits show up in your script too.</p>`,
        `<pre>if (typeof Glossary !== 'undefined') {\n  const t = Glossary.getTerm('Prone');\n  if (t) sendChat('', '/w gm ' + t.html);\n}</pre>`,
        `<p><em>${Text.escapeHTML(DEFAULT_ATTRIBUTION)}</em></p>`
      ].join('');
    },

    ensure: () => {
      const st = State.get();
      let h = (st.helpId && getObj('handout', st.helpId)) || findObjs({ type: 'handout', name: HELP_NAME })[0];
      if (!h) h = createObj('handout', { name: HELP_NAME, inplayerjournals: '', archived: false });
      h.set('avatar', HELP_AVATAR);
      h.set('notes', Help.buildText(h.id));
      st.helpId = h.id;
      return h;
    },

    show: (playerid) => {
      const h = Help.ensure();
      const link = `http://journal.roll20.net/handout/${h.id}`;
      Output.whisper(playerid, Output.card('Glossary Help', '', Output.journalButton('Open Help Handout', link)));
    }
  };

  // Commands
  let pendingRebuild = null;

  const Commands = {
    root: (msg, parsed) => {
      const { args } = parsed;
      const pid = msg.playerid;
      const gm = playerIsGM(pid) || pid === 'API';
      const gmOnly = [...(State.config().playerShare ? [] : ['share']), 'playershare', 'menusize', 'hits', 'reload', 'clear', 'caps', 'players', 'config', 'rebuild', 'help', 'on', 'off', 'reset', 'remove', 'resetall', 'removeall'];
      if (!gm && State.config().players === false) return;
      const used = gmOnly.find(k => args[k] !== undefined);
      if (used && !gm) return Output.whisper(pid, Output.card('Glossary', '', `The --${used} option is for the GM.`));

      if (!Data.loaded) {
        return Handout.load(() => Commands.root(msg, parsed));
      }

      if (args.term !== undefined) return Commands.term(pid, args.term, gm);
      if (args.index) return Output.whisper(pid, Render.index(gm));
      const flagAction = ['on', 'off', 'reset', 'remove', 'resetall', 'removeall'].find(k => args[k] !== undefined);
      if (flagAction) return Commands.flag(pid, flagAction, args[flagAction], !!args.all);
      if (args.config) return Output.whisper(pid, Render.config(!!args.all));
      if (args.share !== undefined) return Commands.share(pid, args.share);
      if (args.reload) return Commands.reload(pid);
      if (args.clear) { State.get().history = []; return Output.whisper(pid, Render.menu(pid)); }
      if (args.caps !== undefined) return Commands.caps(pid, args.caps);
      if (args.players !== undefined) return Commands.players(pid, args.players);
      if (args.playershare !== undefined) return Commands.setting(pid, 'playerShare', args.playershare, !!args.all);
      if (args.menusize !== undefined) return Commands.size(pid, 'menuSize', args.menusize, !!args.all);
      if (args.hits !== undefined) return Commands.size(pid, 'hitsSize', args.hits, !!args.all);
      if (args.find !== undefined) return Commands.find(pid, args.find, gm);
      if (args.rebuild) return Commands.rebuild(pid, args.confirm);
      if (args.help) return Help.show(pid);
      return Output.whisper(pid, Render.menu(pid));
    },

    term: (pid, name, gm) => {
      const t = typeof name === 'string' && Data.find(name);
      if (!t) {
        return Output.whisper(pid, Output.card('Glossary', '',
          `No glossary entry named "${Text.escapeHTML(name === true ? '' : name)}".`, Output.button('A–Z', `${CMD} --index`)));
      }
      Output.whisper(pid, Render.card(t, gm, false));
    },

    share: (pid, name) => {
      const t = typeof name === 'string' && Data.find(name);
      if (!t) return Commands.term(pid, name, true);
      Output.broadcast(Render.card(t, false, true));
    },

    reload: (pid) => {
      Handout.load((h) => {
        lastIssueKey = Data.issues.join('|');
        Output.whisper(pid, Output.card('Glossary', '',
          `Reloaded "${Text.escapeHTML(h.get('name'))}": ${Data.terms.length} terms, ${Data.detectingCount()} detected in chat.` +
          (Data.issues.length ? `<br><b>${Data.issues.length} problem${Data.issues.length === 1 ? '' : 's'}:</b>${Lint.list()}` : '')));
      }, false);
    },

    flag: (pid, action, name, showAll) => {
      const st = State.get();
      const show = () => Output.whisper(pid, Render.config(showAll));
      const mark = (key) => { st.changed = st.changed.filter(k => k !== key); st.changed.push(key); };
      const unmark = (key) => { st.changed = st.changed.filter(k => k !== key); };

      if (action === 'removeall') { st.changed = []; return show(); }
      if (action === 'resetall') {
        const flags = {};
        st.changed.filter(hasDefault).forEach(k => { flags[k] = DEFAULT_FLAGS[k]; });
        st.changed = st.changed.filter(k => !hasDefault(k));
        return Object.keys(flags).length ? Handout.setFlags(flags, show) : show();
      }
      const t = typeof name === 'string' && Data.find(name);
      if (!t) return Commands.term(pid, name, true);
      if (action === 'remove') { unmark(t.key); return show(); }
      if (action === 'reset') {
        if (!hasDefault(t.key)) return show();
        unmark(t.key);
        return Handout.setFlags({ [t.key]: DEFAULT_FLAGS[t.key] }, show);
      }
      mark(t.key);
      return Handout.setFlags({ [t.key]: action === 'on' }, show);
    },

    setting: (pid, key, value, showAll) => {
      const v = String(value).toLowerCase();
      if (v === 'on' || v === 'off') State.config()[key] = v === 'on';
      Output.whisper(pid, Render.config(showAll));
    },

    size: (pid, key, value, showAll) => {
      const n = parseInt(value, 10);
      if (Number.isInteger(n) && n >= 1 && n <= 25) State.config()[key] = n;
      Output.whisper(pid, Render.config(showAll));
    },

    find: (pid, text, gm) => {
      const q = Text.normalize(typeof text === 'string' ? Text.decode(text) : '');
      if (!q) return Output.whisper(pid, Render.index(gm));
      const hits = Data.terms.filter(t => t.key.includes(q) || t.variants.some(v => Text.normalize(v).includes(q)));
      if (hits.length === 1) return Output.whisper(pid, Render.card(hits[0], gm, false));
      Output.whisper(pid, Render.list(`Find: ${Text.escapeHTML(text)}`, hits, gm,
        `No terms contain "${Text.escapeHTML(text)}".`));
    },

    players: (pid, value) => {
      const v = String(value).toLowerCase();
      if (v !== 'on' && v !== 'off') {
        return Output.whisper(pid, Output.card('Glossary', '', 'Use <code>--players on</code> or <code>--players off</code>.'));
      }
      State.config().players = v === 'on';
      Output.whisper(pid, Render.config(false));
    },

    caps: (pid, value) => {
      const v = String(value).toLowerCase();
      if (v !== 'on' && v !== 'off') {
        return Output.whisper(pid, Output.card('Glossary', '', 'Use <code>--caps on</code> or <code>--caps off</code>.'));
      }
      State.config().caps = v === 'on';
      Output.whisper(pid, Render.config(false));
    },

    rebuild: (pid, code) => {
      if (code && code !== true && pendingRebuild && pendingRebuild.code === code && Date.now() < pendingRebuild.expires) {
        pendingRebuild = null;
        const h = Handout.rebuild();
        return Output.whisper(pid, Output.card('Glossary', '',
          `Restored "${Text.escapeHTML(h.get('name'))}" to the default SRD 5.2.1 text: ${Data.terms.length} terms.`));
      }
      if (code && code !== true) {
        return Output.whisper(pid, Output.card('Glossary', '', 'That confirmation has expired. Run <code>!gloss --rebuild</code> again.'));
      }
      const newCode = Math.random().toString(36).slice(2, 8);
      pendingRebuild = { code: newCode, expires: Date.now() + CONFIRM_MS };
      Output.whisper(pid, Output.card('Glossary', 'Rebuild',
        `<div style="${CSS.warn}">This replaces the whole "${HANDOUT_NAME}" handout with the default SRD 5.2.1 text. All edits and homebrew entries are lost.</div>` +
        `<div style="${CSS.note}">The button below works for 2 minutes.</div>`,
        Output.button('Confirm rebuild', `${CMD} --rebuild --confirm ${newCode}`) + Output.button('Cancel', CMD, CSS.button)));
    }
  };

  const Parser = {
    parse: (content) => {
      const tokens = content.trim().split(/\s+/);
      const command = tokens.shift();
      const args = {};
      let currentKey = null;
      tokens.forEach(token => {
        if (token.startsWith('--')) {
          currentKey = token.replace(/^--/, '');
          args[currentKey] = true;
          return;
        }
        if (currentKey) {
          if (token.includes('|')) {
            const [k, ...rest] = token.split('|');
            args[currentKey] = rest.join('|') || k;
          } else if (args[currentKey] === true) {
            args[currentKey] = token;
          } else {
            args[currentKey] += ` ${token}`;
          }
        }
      });
      return { command, args };
    }
  };

  // Input
  const handleInput = (msg) => {
    try {
      if (msg.type === 'api') {
        const first = msg.content.trim().split(/\s+/)[0].toLowerCase();
        if (!COMMANDS.includes(first)) return;
        Commands.root(msg, Parser.parse(msg.content));
        return;
      }
      Detect.handleMessage(msg);
    } catch (e) {
      Logger.error(e.stack || e.message);
      if (msg.type === 'api' && msg.playerid) {
        Output.whisper(msg.playerid, Output.card('Glossary', '', `Error: ${Text.escapeHTML(e.message)}`));
      }
    }
  };

  let reloadTimer = null;
  const handleHandoutChange = (obj) => {
    if (obj.id !== State.get().handoutId) return;
    clearTimeout(reloadTimer);
    reloadTimer = setTimeout(() => Handout.load(), 500);
  };

  const handleHandoutDestroy = (obj) => {
    if (obj.id !== State.get().handoutId) return;
    State.get().handoutId = '';
    Data.loaded = false;
  };

  const registerEventHandlers = () => {
    on('chat:message', handleInput);
    on('change:handout', handleHandoutChange);
    on('destroy:handout', handleHandoutDestroy);
  };

  const checkInstall = () => {
    Logger.log(`v${version} [${new Date(lastUpdate * 1000)}]`);
    State.initialize();
    Help.ensure();
    Handout.load(() => Logger.log(`${Data.terms.length} terms loaded, ${Data.detectingCount()} detected in chat.`));
    return true;
  };

  on('ready', () => {
    if (checkInstall()) registerEventHandlers();
  });

  return {
    getTerm: (name) => {
      const t = Data.find(name);
      return t ? { name: t.name, category: t.cat, html: t.html, detected: t.on, sageAdvice: (t.sage || []).slice() } : null;
    }
  };

})();
