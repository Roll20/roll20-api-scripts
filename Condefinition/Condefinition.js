// Script:   Condefinition
// By:       Keith Curtis
// Contact:  https://app.roll20.net/users/162065/keithcurtis
// Changelog
// 1.1.0 Configuration can now be done from the help handout: click Configure to pick
//       markers from every marker in the game, rename entries, edit search code, and add,
//       duplicate or delete entries. Presets keep an archived backup that can be restored.
//       Hand edits to the Condefinitions handout take effect without a reload.
//       New command form !condef --option; all earlier commands still work.
//       Fixes: report finds Condition Sync and custom markers; whispers reach the right
//       player; saving throw button without GroupCheck rolls a save, not a check;
//       custom concentration markers are recognized; configuration commands are GM-only.
//       The concentration check can watch bar 1, 2 or 3. Condefinitions and help handouts
//       are GM-only. Typos fixed in two Easy to Read marker names.

/* globals libTokenMarkers, TokenMod, SmartAoE, GroupCheck, ApplyDamage */

const Condefinition = (() => {
    'use strict';

    // Config

    const scriptName = 'Condefinition';
    const version = '1.1.0';
    const schemaVersion = 1;
    const DEBUG = false;

    const DATA_HANDOUT = 'Condefinitions';
    const BACKUP_HANDOUT = 'Condefinitions (backup)';
    const HELP_HANDOUT = 'Help: Condefinition';
    const HELP_AVATAR = 'https://files.d20.io/images/470559564/QxDbBYEhr6jLMSpm0x42lg/original.png?1767857147';
    const DEFAULT_CONCENTRATION_MARKER = 'death-zone';

    // Condition Sync: handout entry name -> marker name supplied by the D&D 2024 sheet
    const SHEET_MARKER_MAP = {
        blinded: 'sheet-blinded', charmed: 'sheet-charmed', custom: 'sheet-custom',
        deafened: 'sheet-deafened', exhausted: 'sheet-exhausted', exhaustion: 'sheet-exhausted',
        frightened: 'sheet-frightened', grappled: 'sheet-grappled', incapacitated: 'sheet-incapacitated',
        invisible: 'sheet-invisible', paralyzed: 'sheet-paralyzed', petrified: 'sheet-petrified',
        poisoned: 'sheet-poisoned', prone: 'sheet-prone', restrained: 'sheet-restrained',
        stunned: 'sheet-stunned', unconscious: 'sheet-unconscious'
    };

    const PRESETS = {
        generic2014: 'Default markers, 2014 rules',
        generic2024: 'Default markers, 2024 rules',
        easy2014: 'Easy to Read markers, 2014 rules',
        easy2024: 'Easy to Read markers, 2024 rules',
        sheet: 'Condition Sync marker names'
    };

    // Condition data (definitions and default handout contents)

    const definitions2014 = [
        ["concentrating", "Some Spells require you to maintain Concentration in order to keep their magic active. If you lose concentra⁠tion, such a spell ends.<BR>If a spell must be maintained with Concentration, that fact appears in its Duration entry, and the spell specifies how long you can conce⁠ntrate on it. You can end Concentration at any time (no Action required).<BR>Normal activity, such as moving and Attacking, doesn’t interfere with Concentration. The following factors can break concentration:<BR>• Casting another spell that requires Concentration. You lose concentr⁠ation on a spell if you cast another spell that requires conc⁠entration. You can’t concentrate on two Spells at once.<BR>• Taking Damage. Whenever you take damage while you are concentrating on a spell, you must make a Constitution saving throw to maintain your Concentration. The DC equals 10 or half the damage you take, whichever number is higher. If you take damage from multiple sources, such as an arrow and a dragon’s breath, you make a separate saving throw for each source of damage.<BR>• Being Incapacitated or killed. You lose Concentration on a spell if you are incap⁠acitated or if you die.<BR>• The DM might also decide that certain environmental phenomena, such as a wave Crashing over you while you’re on a storm-tossed ship, require you to succeed on a DC 10 Constitution saving throw to maintain Concentration on a spell."],
        ["blinded", "• A blinded creature can’t see and automatically fails any ability check that requires sight.<BR>• Attack rolls against the creature have advantage, and the creature’s attack rolls have disadvantage."],
        ["charmed", "A charmed creature can’t attack the charmer or target the charmer with harmful bilities or magical Effects.<BR>The charmer has advantage on any ability check to interact socially with the creature."],
        ["deafened", "A deafened creature can’t hear and automatically fails any ability check that requires hearing."],
        ["exhaustion", "Some special ablities and environmental hazards, such as starvation and the long-term effects of freezing or scorching temperatures, can lead to a spcial condition called exhaustion. Exhaustion is measured in six levels. An Effect can give a creature one or more levels of exhaustion, as specified in the effect’s description.<BR><BR><table><thead><tr><th>Lvl&nbsp;</th><th>Effect</th></tr></thead><tbody><tr><td>1</td><td>Disadvantage on Ability Checks</td></tr><tr><td>2</td><td>Speed halved</td></tr><tr><td>3</td><td>Disadvantage on attack rolls and Saving Throws<br></td></tr><tr><td>4</td><td>Hit point maximum halved</td></tr><tr><td>5</td><td>Speed reduced to 0</td></tr><tr><td>6</td><td>Death</td></tr></tbody></table><BR>If an already exhausted creature suffers another effect that causes exhaustion, its current level of exhaustion increases by the amount specified in the effect’s description.<BR><BR>A creature suffers the effect of its current level of exhaustion as well as all lower levels. For example, a creature suffering level 2 exhaustion has its speed halved and has disadvantage on Ability Checks.<BR><BR>An Effect that removes exhaustion reduces its level as specified in the effect’s description, with all exhaustion Effects Ending if a creature’s exhaustion level is reduced below 1.<BR><BR>Finishing a Long Rest reduces a creature’s exhaustion level by 1, provided that the creature has also ingested some food and drink. Also, being raised from the dead reduces a creature's exhaustion level by 1."],
        ["frightened", "A frightened creature has disadvantage on Ability Checks and attack rolls while the source of its fear is within Line of Sight.<BR>The creature can’t willingly move closer to the source of its fear."],
        ["grappled", "A grappled creature’s speed becomes 0, and it can’t benefit from any bonus to its speed.<BR>The condition ends if the grappler is <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>incapacitated</a>.<BR>The condition also ends if an Effect removes the grappled creature from the reach of the Grappler or Grappling Effect, such as when a creature is hurled away by the thunderwave spell."],
        ["incapacitated", "An incapacitated creature can’t take actions or reactions."],
        ["invisible", "An invisible creature is impossible to see without the aid of magic or a spcial sense. For the purpose of hiding, the creature is heavily obscured. The creature’s location can be detected by any noise it makes or any tracks it leaves.<BR>Attack rolls against the creature have disadvantage, and the creature’s Attack rolls have advantage."],
        ["paralyzed", "A paralyzed creature is <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>incapacitated</a> and can’t move or speak.<BR>The creature automatically fails Strength and Dexterity Saving Throws.<BR>Attack rolls against the creature have advantage.<BR>Any Attack that hits the creature is a critical hit if the attacker is within 5 feet of the creature."],
        ["petrified", "A petrified creature is transformed, along with any nonmagical object it is wearing or carrying, into a solid inanimate substance (usually stone). Its weight increases by a factor of ten, and it ceases aging.<BR>The creature is <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>incapacitated</a>, can’t move or speak, and is unaware of its surroundings.<BR>Attack rolls against the creature have advantage.<BR>The creature automatically fails Strength and Dexterity Saving Throws.<BR>The creature has Resistance to all damage.<BR>The creature is immune to poison and disease, although a poison or disease already in its system is suspended, not neutralized."],
        ["poisoned", "A poisoned creature has disadvantage on attack rolls and Ability Checks."],
        ["prone", "A prone creature’s only Movement option is to crawl, unless it stands up and thereby ends the condition.<BR>The creature has disadvantage on attack rolls. <BR>An attack roll against the creature has advantage<BR>if the attacker is within 5 feet of the creature.Otherwise, the attack roll has disadvantage."],
        ["restrained", "A restrained creature’s speed becomes 0, and it can’t benefit from any bonus to its speed.<BR>Attack rolls against the creature have advantage, and the creature’s Attack rolls have disadvantage.<BR>The creature has disadvantage on Dexterity Saving Throws."],
        ["stunned", "A stunned creature is <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>incapacitated</a>, can’t move, and can speak only falteringly.<BR>The creature automatically fails Strength and Dexterity Saving Throws.<BR>Attack rolls against the creature have advantage."],
        ["unconscious", "An unconscious creature is <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>incapacitated</a>, can’t move or speak, and is unaware of its surroundings<BR>The creature drops whatever it’s holding and falls prone.<BR>The creature automatically fails Strength and Dexterity Saving Throws.<BR>Attack rolls against the creature have advantage.<BR>Any Attack that hits the creature is a critical hit if the attacker is within 5 feet of the creature."],
        ["dead", "A dead creature is an object.<BR>Most GMs have a monster die the instant it drops to 0 Hit Points, rather than having it fall Unconscious and make death Saving Throws.<BR>Mighty Villains and Special nonplayer Characters are Common exceptions; the GM might have them fall Unconscious and follow the same rules as player Characters."],
        ["bardic-inspiration", "Once within the next 10 minutes, the creature can roll the die and add the number rolled to one ability check, Attack roll, or saving throw it makes. The creature can wait until after it rolls The D20 before deciding to use the Bardic Inspiration die, but must decide before the DM says whether the roll succeeds or fails."],
        ["bloodied", "Bloodied is not an official term, but usually determines the effectiveness of a Swarm. It is the point at which a creature reaches half their full hit points. The DM may reveal this to the players as an indicator of how strong the monster currently is."],
        ["confused", "Not a true condition, but can represent the effect of the confusion spell.<BR>An affected target can’t take reactions and must roll a d10 at the start of each of its turns to determine its behavior for that turn.<BR>d10   Behavior<BR>1   The creature uses all its Movement to move in a random direction. To determine the direction, roll a d8 and assign a direction to each die face. The creature doesn't take an Action this turn.<BR>2-6  The creature doesn't move or take ACTIONS this turn.<BR>7-8 The creature uses its Action to make a melee Attack against a randomly determined creature within its reach. If there is no creature within its reach, the creature does nothing this turn.<BR>9-10 The creature can act and move normally."],
        ["full-cover", "A target with total cover can’t be targeted directly by an Attack or a spell, although some Spells can reach such a target by including it in an area of Effect. A target has total cover if it is completely concealed by an obstacle.<BR><BR>Walls, trees, Creatures, and other Obstacles can provide cover during Combat, making a target more difficult to harm. A target can benefit from cover only when an Attack or other Effect originates on the opposite side of the cover.<BR>There are three degrees of cover. If a target is behind multiple sources of cover, only the most protective degree of cover applies; the degrees aren’t added together. For example, if a target is behind a creature that gives half cover and a tree trunk that gives three-quarters cover, the target has three-quarters cover."],
        ["three-quarter-cover", "A target with three-quarters cover has a +5 bonus to AC and Dexterity Saving Throws. A target has three-quarters cover if about three-quarters of it is covered by an obstacle. The obstacle might be a portcullis, an arrow slit, or a thick tree trunk.<BR><BR>Walls, trees, Creatures, and other Obstacles can provide cover during Combat, making a target more difficult to harm. A target can benefit from cover only when an Attack or other Effect originates on the opposite side of the cover.<BR>There are three degrees of cover. If a target is behind multiple sources of cover, only the most protective degree of cover applies; the degrees aren’t added together. For example, if a target is behind a creature that gives half cover and a tree trunk that gives three-quarters cover, the target has three-quarters cover."],
        ["half-cover", "A target with half cover has a +2 bonus to AC and Dexterity Saving Throws. A target has half cover if an obstacle blocks at least half of its body. The obstacle might be a low wall, a large piece of furniture, a narrow tree trunk, or a creature, whether that creature is an enemy or a friend.<BR><BR>Walls, trees, Creatures, and other Obstacles can provide cover during Combat, making a target more difficult to harm. A target can benefit from cover only when an Attack or other Effect originates on the opposite side of the cover.<BR>There are three degrees of cover. If a target is behind multiple sources of cover, only the most protective degree of cover applies; the degrees aren’t added together. For example, if a target is behind a creature that gives half cover and a tree trunk that gives three-quarters cover, the target has three-quarters cover."],
        ["diseased", "See the entry on <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='https://app.roll20.net/compendium/dnd5e/Rules%3ADiseases?sharedCompendium=4665985#toc_1'>Diseases</a> in the Compendium"],
        ["ethereal", "Border Ethereal<BR>From the Border Ethereal, a Traveler can see into whatever plane it overlaps, but that plane appears muted and indistinct, its colors blurring into each other and its edges turning fuzzy. Ethereal denizens watch the plane as though peering through distorted and frosted glass, and can’t see anything beyond 30 feet into the other plane. Conversely, the Ethereal Plane is usually Invisible to those on the overlapped planes, except with the aid of magic.<BR>Normally, Creatures in the Border Ethereal can’t Attack Creatures on the overlapped plane, and vice versa. A Traveler on the Ethereal Plane is Invisible and utterly silent to someone on the overlapped plane, and solid Objects on the overlapped plane don’t hamper the Movement of a creature in the Border Ethereal. The exceptions are certain Magical Effects (including anything made of Magical force) and living beings. This makes the Ethereal Plane ideal for reconnaissance, spying on opponents, and moving around without being detected. The Ethereal Plane also disobeys the laws of gravity; a creature there can move up and down as easily as walking."],
        ["flying", "Flying Creatures enjoy many benefits of mobility, but they must also deal with the danger of Falling. If a flying creature is knocked prone, has its speed reduced to 0, or is otherwise deprived of the ability to move, the creature falls, unless it has the ability to hover or it is being held aloft by magic, such as by the fly spell."],
        ["haste", "The target’s speed is doubled, it gains a +2 bonus to AC, it has advantage on Dexterity Saving Throws, and it gains an additional Action on each of its turns. That Action can be used only to take the Attack (one weapon attac⁠k only), Dash, Disengage, Hide, or Use an Object Action.<BR>When the spell ends, the target can’t move or take actions until after its next turn, as a wave of lethargy sweeps over it."],
        ["hexed", "Until the spell ends, you deal an extra 1d6 necrotic damage to the target whenever you hit it with an Attack. Also, choose one ability when you cast the spell. The target has disadvantage on Ability Checks made with the chosen ability.<BR>If the target drops to 0 Hit Points before this spell ends, you can use a bonus Action on a subsequent turn of yours to curse a new creature.<BR>A Remove Curse cast on the target ends this spell early."],
        ["hexblade-curse", "As a Bonus Action, choose one creature you can see within 30 feet of you. The target is Cursed for 1 minute. The curse ends early if the target dies, you die, or you are Incapacitated. Until the curse ends, you gain the following benefits:<BR>You gain a bonus to Damage Rolls against the Cursed target. The bonus equals your Proficiency Bonus.<BR>Any Attack roll you make against the Cursed target is a critical hit on a roll of 19 or 20 on The D20.<BR>If the Cursed target dies, you regain Hit Points equal to your Warlock level + your Charisma modifier (minimum of 1 hit point).<BR>You can’t use this feature again until you finish a short or Long Rest."],
        ["hidden", "Combatants often try to Escape their foes’ notice by Hiding, casting the Invisibility spell, or lurking in darkne⁠ss.<BR>When you Attack a target that you can’t see, you have disadvantage on the at⁠tack roll. This is true whether you’re guessing the target’s Location or you’re targeting a creature you can hear but not see. If the target isn’t in the Location you targeted, you automatically miss, but the DM typically just says that the att⁠ack missed, not whether you guessed the target’s Location correctl<BR>When a creature can’t see you, you have advantage on Attack rolls against it. If you are hidden—both unseen and unheard—when you make an at⁠tack, you give away your Location when the att⁠ack hits or misses."],
        ["TempHP", "Temporary Hit Points aren’t actual hit points; they are a buffer against damage, a pool of Hit Points that protect you from injury.<BR>When you have temporary Hit Points and take damage, the temporary Hit Points are lost first, and any leftover damage carries over to your normal Hit Points. For example, if you have 5 temporary Hit Points and take 7 damage, you lose the temporary Hit Points and then take 2 damage.<BR>Because temporary Hit Points are separate from your actual Hit Points, they can exceed your hit point maximum. A character can, therefore, be at full Hit Points and receive temporary Hit Points.<BR>Healing can’t restore temporary Hit Points, and they can’t be added together. If you have temporary Hit Points and receive more of them, you decide whether to keep the ones you have or to gain the new ones. For example, if a spell grants you 12 temporary Hit Points when you already have 10, you can have 12 or 10, not 22.<BR>If you have 0 Hit Points, receiving temporary Hit Points doesn’t restore you to consciousness or stabilize you. They can still absorb damage directed at you while you’re in that state, but only true Healing can save you.<BR>Unless a feature that grants you temporary Hit Points has a Duration, they last until they’re depleted or you finish a Long Rest."],
        ["favored", "Concentration.<BR>The first time on each of your turns that you hit the Favored enemy and deal damage to it, including when you mark it, you can increase that damage by 1d4.<BR>You can use this feature to mark a Favored enemy a number of times equal to your Proficiency bonus, and you regain all expended uses when you finish a Long Rest.<BR>This feature's extra damage increases when you reach certain levels in this class: to 1d6 at 6th Level and to 1d8 at 14th level."],
        ["marked", "You deal an extra 1d6 damage to the target whenever you hit it with a weapon Attack, and you have advantage on any Wisdom (Perception) or Wis⁠dom (Survival) check you make to find it. If the target drops to 0 Hit Points before this spell ends, you can use a bonus Action on a subsequent turn of yours to mark a new creature<BR><b>At Higher Levels.</b> When you cast this spell using a spell slot of 3rd or 4th Level, you can maintain your Concentration on the spell for up to 8 hours. When you use a spell slot of 5th Level or higher, you can maintain your concentr⁠ation on the spell for up to 24 hours."],
        ["raging", "While raging, you gain the following benefits if you aren’t wearing heavy armor:<BR>• You have advantage on Strength checks and Strength Saving Throws.<BR>• When you make a melee weapon Attack using Strength, you gain a bonus to the damage roll that increases as you gain levels as a Barbarian, as shown in the Rage Damage column of the Barbarian table.<BR• You have Resistance to bludgeoning, piercing, and slashing damage.<BR>If you are able to cast Spells, you can’t cast them or concentrate on them while raging.<BR>Your rage lasts for 1 minute. It ends early if you are knocked Unconscious or if Your Turn ends and you haven’t attacked a Hostile creature since your last turn or taken damage since then. You can also end your rage on Your Turn as a bonus Action.<BR>Once you have raged the number of times shown for your Barbarian level in the Rages column of the Barbarian table, you must finish a Long Rest before you can rage again."],
        ["slowed", "An affected target’s speed is halved, it takes a −2 penalty to AC and Dexterity Saving Throws, and it can’t use reactions. On its turn, it can use either an Action or a bonus Action, not both. Regardless of the creature’s Abilities or magic items, it can’t make more than one melee or ranged Attack during its turn.<BR>If the creature attempts to Cast a Spell with a Casting Time of 1 Action, roll a d20. On an 11 or higher, the spell doesn’t take Effect until the creature’s next turn, and the creature must use its Action on that turn to complete the spell. If it can’t, the spell is wasted.<BR>A creature affected by this spell makes another Wisdom saving throw at the end of each of its turns. On a successful save, the Effect ends for it."],
        ["Torch", "A torch burns for 1 hour, providing bright light in a 20-foot radius and dim light for an additional 20 feet. If you make a melee Attack with a burning torch and hit, it deals 1 fire damage."],
        ["dying", "<b>Falling Unconscious</b><BR>If damage reduces you to 0 Hit Points and fails to kill you, you fall Unconscious (see Conditions ). This unconsciousness ends if you regain any Hit Points.<BR><b>Death Saving Throws</b><BR>Whenever you start Your Turn with 0 Hit Points, you must make a Special saving throw, called a death saving throw, to determine whether you creep closer to death or hang onto life. Unlike other Saving Throws, this one isn’t tied to any ability score. You are in the hands of fate now, aided only by Spells and Features that improve your chances of succeeding on a saving throw.<BR>Roll a d20: If the roll is 10 or higher, you succeed. Otherwise, you fail. A success or failure has no Effect by itself. On your third success, you become stable (see below). On your third failure, you die. The successes and failures don’t need to be consecutive; keep track of both until you collect three of a kind. The number of both is reset to zero when you regain any Hit Points or become stable.<BR>Rolling 1 or 20: When you make a death saving throw and roll a 1 on The D20, it counts as two failures. If you roll a 20 on The D20, you regain 1 hit point.<BR>Damage at 0 Hit Points: If you take any damage while you have 0 Hit Points, you suffer a death saving throw failure. If the damage is from a critical hit, you suffer two failures instead. If the damage equals or exceeds your hit point maximum, you suffer Instant Death."],
        ["burrowing", "A monster that has a burrowing speed can use that speed to move through sand, earth, mud, or ice. A monster can’t burrow through solid rock unless it has a Special trait that allows it to do so."],
        ["dodging", "Until the start of your next turn, any Attack roll made against you has disadvantage if you can see the attacker, and you make Dexterity Saving Throws with advantage. You lose this benefit if you are Incapacitated or if your speed drops to 0."],
        ["inspiration", "If you have Inspiration, you can expend it when you make an Attack roll, saving throw, or ability check. Spending your Inspiration gives you advantage on that roll.<BR>Additionally, if you have Inspiration, you can reward another player for good Roleplaying, clever thinking, or simply doing something exciting in the game. When another player character does something that really contributes to the story in a fun and interesting way, you can give up your Inspiration to give that character Inspiration."],
        ["TemporaryHP", "Temporary Hit Points aren’t actual hit points; they are a buffer against damage, a pool of Hit Points that protect you from injury.<BR>When you have temporary Hit Points and take damage, the temporary Hit Points are lost first, and any leftover damage carries over to your normal Hit Points. For example, if you have 5 temporary Hit Points and take 7 damage, you lose the temporary Hit Points and then take 2 damage.<BR>Because temporary Hit Points are separate from your actual Hit Points, they can exceed your hit point maximum. A character can, therefore, be at full Hit Points and receive temporary Hit Points.<BR>Healing can’t restore temporary Hit Points, and they can’t be added together. If you have temporary Hit Points and receive more of them, you decide whether to keep the ones you have or to gain the new ones. For example, if a spell grants you 12 temporary Hit Points when you already have 10, you can have 12 or 10, not 22.<BR>If you have 0 Hit Points, receiving temporary Hit Points doesn’t restore you to consciousness or stabilize you. They can still absorb damage directed at you while you’re in that state, but only true Healing can save you.<BR>Unless a feature that grants you temporary Hit Points has a Duration, they last until they’re depleted or you finish a Long Rest."]
    ];

    const definitions2024 = [
        ["concentrating", "Some spells and other effects require Concentration to remain active, as specified in their descriptions. If the effect’s creator loses Concentration, the effect ends. If the effect has a maximum duration, the effect’s description specifies how long the creator can concentrate on it: up to 1 minute, 1 hour, or some other duration. The creator can end Concentration at any time (no action required). The following factors break Concentration.<br>Another Concentration Effect. You lose Concentration on an effect the moment you start casting a spell that requires Concentration or activate another effect that requires Concentration.<br>Damage. If you take damage, you must succeed on a Constitution saving throw to maintain Concentration. The DC equals 10 or half the damage taken (round down), whichever number is higher, up to a maximum DC of 30.<br>Incapacitated or Dead. Your Concentration ends if you have the Incapacitated condition or you die."],
        ["blinded", "While you have the Blinded condition, you experience the following effects.<BR><b>Can’t See.</b> You can’t see and automatically fail any ability check that requires sight.<BR><b>Attacks Affected.</b> Attack rolls against you have Advantage, and your attack rolls have Disadvantage."],
        ["charmed", "While you have the Charmed condition, you experience the following effects.<BR><BR><b>Can’t Harm the Charmer.</b> You can’t attack the charmer or target the charmer with damaging abilities or magical effects.<BR><BR><b>Social Advantage.</b> The charmer has Advantage on any ability check to interact with you socially."],
        ["deafened", "While you have the Deafened condition, you experience the following effect.<BR><BR><b>Can’t Hear.</b> You can’t hear and automatically fail any ability check that requires hearing."],
        ["exhaustion", "While you have the Exhaustion condition, you experience the following effects.<BR><BR><b>Exhaustion Levels.</b> This condition is cumulative. Each time you receive it, you gain 1 Exhaustion level. You die if your Exhaustion level is 6.<BR><BR><b>D20 Tests Affected.</b> When you make a D20 Test, the roll is reduced by 2 times your Exhaustion level.<BR><BR><b>Speed Reduced.</b> Your Speed is reduced by a number of feet equal to 5 times your Exhaustion level.<BR><BR><b>Removing Exhaustion Levels.</b> Finishing a Long Rest removes 1 of your Exhaustion levels. When your Exhaustion level reaches 0, the condition ends."],
        ["frightened", "While you have the Frightened condition, you experience the following effects.<BR><BR><b>Ability Checks and Attacks Affected.</b> You have Disadvantage on ability checks and attack rolls while the source of fear is within line of sight.<BR><BR><b>Can’t Approach.</b> You can’t willingly move closer to the source of fear."],
        ["grappled", "While you have the Grappled condition, you experience the following effects.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> You have Disadvantage on attack rolls against any target other than the grappler.<BR><BR><b>Movable.</b> The grappler can drag or carry you when it moves, but every foot of movement costs it 1 extra foot unless you are Tiny or two or more sizes smaller than it."],
        ["incapacitated", "While you have the Incapacitated condition, you experience the following effects.<BR><BR><b>Inactive.</b> You can’t take any action, Bonus Action, or Reaction.<BR><BR><b>No Concentration.</b> Your Concentration is broken.<BR><BR><b>Speechless.</b> You can’t speak.<BR><BR><b>Surprised.</b> If you’re Incapacitated when you roll Initiative, you have Disadvantage on the roll."],
        ["invisible", "While you have the Invisible condition, you experience the following effects.<BR><BR><b>Surprise.</b> If you’re Invisible when you roll Initiative, you have Advantage on the roll.<BR><BR><b>Concealed.</b> You aren’t affected by any effect that requires its target to be seen unless the effect’s creator can somehow see you. Any equipment you are wearing or carrying is also concealed.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Disadvantage, and your attack rolls have Advantage. If a creature can somehow see you, you don’t gain this benefit against that creature."],
        ["paralyzed", "While you have the Paralyzed condition, you experience the following effects.<BR><BR><b>Incapacitated.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> condition.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.<BR><BR><b>Automatic Critical Hits.</b> Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you."],
        ["petrified", "While you have the Petrified condition, you experience the following effects.<BR><BR><b>Turned to Inanimate Substance.</b> You are transformed, along with any nonmagical objects you are wearing and carrying, into a solid inanimate substance (usually stone). Your weight increases by a factor of ten, and you cease aging.<BR><BR><b>Incapacitated.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> condition.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Resist Damage.</b> You have Resistance to all damage.<BR><BR><b>Poison Immunity.</b> You have Immunity to the Poisoned condition."],
        ["poisoned", "While you have the Poisoned condition, you experience the following effect.<BR><BR><b>Ability Checks and Attacks Affected.</b> You have Disadvantage on attack rolls and ability checks."],
        ["prone", "While you have the Prone condition, you experience the following effects.<BR><BR><b>Restricted Movement.</b> Your only movement options are to crawl or to spend an amount of movement equal to half your Speed (round down) to right yourself and thereby end the condition. If your Speed is 0, you can’t right yourself.<BR><BR><b>Attacks Affected.</b> You have Disadvantage on attack rolls. An attack roll against you has Advantage if the attacker is within 5 feet of you. Otherwise, that attack roll has Disadvantage."],
        ["restrained", "While you have the Restrained condition, you experience the following effects.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage, and your attack rolls have Disadvantage.<BR><BR><b>Saving Throws Affected.</b> You have Disadvantage on Dexterity saving throws."],
        ["stunned", "While you have the Stunned condition, you experience the following effects.<BR><BR><b>Incapacitated.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> condition.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage."],
        ["unconscious", "While you have the Unconscious condition, you experience the following effects.<BR><BR><b>Inert.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> and <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef prone'>Prone</a> conditions, and you drop whatever you’re holding. When this condition ends, you remain Prone.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Automatic Critical Hits.</b> Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you.<BR><BR><b>Unaware.</b> You’re unaware of your surroundings."],
        ["dead", "A dead creature has no Hit Points and can’t regain them unless it is first revived by magic such as the Raise Dead or Revivify spell. When such a spell is cast, the spirit knows who is casting it and can refuse. The spirit of a dead creature has left the body and departed for the Outer Planes, and reviving the creature requires calling the spirit back.<BR>If the creature returns to life, the revival effect determines the creature’s current Hit Points. Unless otherwise stated, the creature returns to life with any conditions, magical contagions, or curses that were affecting it at death if the durations of those effects are still ongoing. If the creature died with any Exhaustion levels, it returns with 1 fewer level. If the creature had Attunement to one or more magic items, it is no longer attuned to them."],
        ["bardic-inspiration", "Once within the next 10 minutes, the creature can roll the die and add the number rolled to one ability check, Attack roll, or saving throw it makes. The creature can wait until after it rolls The D20 before deciding to use the Bardic Inspiration die, but must decide before the DM says whether the roll succeeds or fails."],
        ["bloodied", "A creature is Bloodied while it has half its Hit Points or fewer remaining. Usually determines the effectiveness of a Swarm. It is the point at which a creature reaches half their full hit points. The DM may reveal this to the players as an indicator of how strong the monster currently is."],
        ["confused", "Not a true condition, but can represent the effect of the confusion spell.<BR>An affected target can’t take reactions and must roll 1d10 at the start of each of its turns to determine its behavior for that turn, consulting the table below.<BR>1d10 - Behavior for the Turn<BR>1 - The target doesn't take an action, and it uses all its movement to move. Roll 1d4 for the direction: 1, north; 2, east; 3, south; or 4, west. <BR>2-6 - The target doesn't move or take actions. <BR>7-8 - The target doesn't move, and it takes the Attack action to make one melee attack against a random creature within reach. If none are within reach, the target takes no action.<BR>9-10 - The target chooses its behavior. At the end of each of its turns, an affected target repeats the save, ending the spell on itself on a success."],
        ["full-cover", "Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree."],
        ["three-quarter-cover", "Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree."],
        ["half-cover", "Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree."],
        ["diseased", "See the entry on <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='https://app.roll20.net/compendium/dnd5e/Rules%3ADiseases?sharedCompendium=4665985#toc_1'>Diseases</a> in the Compendium"],
        ["ethereal", "Border Ethereal<BR>From the Border Ethereal, a traveler can see into whatever plane it overlaps, but that plane appears grayish and indistinct, its colors blurring into each other and its edges turning fuzzy, limiting visibility to 30 feet into the other plane. Conversely, the Ethereal Plane is usually imperceptible to those on the overlapped planes, except with the aid of magic.<BR>Normally, creatures in the Border Ethereal can’t attack creatures on the overlapped plane, and vice versa. A traveler on the Ethereal Plane is imperceptible to someone on the overlapped plane, and solid objects on the overlapped plane don’t hamper the movement of a creature in the Border Ethereal. The exceptions are certain magical effects (including anything made of magical force) and living beings. This makes the Ethereal Plane ideal for scouting, spying on opponents, and moving around without being detected. The Ethereal Plane also disobeys the laws of gravity; a creature there can freely move in any direction.<BR>Deep Ethereal<BR>To reach the Deep Ethereal, one typically needs a Plane Shift spell, a Gate spell, or a magical portal. Visitors to the Deep Ethereal are engulfed by roiling mist. Scattered throughout the plane are curtains of vaporous color, and passing through a curtain leads a traveler to a region of the Border Ethereal connected to a specific Inner Plane, the Material Plane, the Feywild, or the Shadowfell. The color of the curtain indicates the plane whose Border Ethereal the curtain conceals; see the Ethereal Curtains table. The curtains are also distinguishable by texture and temperature, each one reflecting something of the nature of the plane beyond."],
        ["flying", "A variety of effects allow a creature to fly. While flying, you fall if you have the Incapacitated or Prone condition or your Fly Speed is reduced to 0. You can stay aloft in those circumstances if you can hover."],
        ["haste", "The target’s speed is doubled, it gains a +2 bonus to AC, it has advantage on Dexterity Saving Throws, and it gains an additional Action on each of its turns. That Action can be used only to take the Attack (one weapon attac⁠k only), Dash, Disengage, Hide, or Use an Object Action.<BR>When the spell ends, the target can’t move or take actions until after its next turn, as a wave of lethargy sweeps over it."],
        ["hexed", "You place a curse on a creature that you can see within range. Until the spell ends, you deal an extra 1d6 Necrotic damage to the target whenever you hit it with an attack roll. Also, choose one ability when you cast the spell. The target has Disadvantage on ability checks made with the chosen ability.<BR>If the target drops to 0 Hit Points before this spell ends, you can take a Bonus Action on a later turn to curse a new creature."],
        ["hexblade-curse", "As a Bonus Action, choose one creature you can see within 30 feet of you. The target is Cursed for 1 minute. The curse ends early if the target dies, you die, or you are Incapacitated. Until the curse ends, you gain the following benefits:<BR>You gain a bonus to Damage Rolls against the Cursed target. The bonus equals your Proficiency Bonus.<BR>Any Attack roll you make against the Cursed target is a critical hit on a roll of 19 or 20 on The D20.<BR>If the Cursed target dies, you regain Hit Points equal to your Warlock level + your Charisma modifier (minimum of 1 hit point).<BR>You can’t use this feature again until you finish a short or Long Rest."],
        ["hidden", "With the Hide action, you try to conceal yourself. To do so, you must succeed on a DC 15 Dexterity (Stealth) check while you’re Heavily Obscured or behind Three-Quarters Cover or Total Cover, and you must be out of any enemy’s line of sight; if you can see a creature, you can discern whether it can see you.<BR>On a successful check, you have the Invisible condition. Make note of your check’s total, which is the DC for a creature to find you with a Wisdom (Perception) check.<BR>The condition ends on you immediately after any of the following occurs: you make a sound louder than a whisper, an enemy finds you, you make an attack roll, or you cast a spell with a Verbal component."],
        ["TempHP", "Temporary Hit Points aren’t actual hit points; they are a buffer against damage, a pool of Hit Points that protect you from injury.<BR>When you have temporary Hit Points and take damage, the temporary Hit Points are lost first, and any leftover damage carries over to your normal Hit Points. For example, if you have 5 temporary Hit Points and take 7 damage, you lose the temporary Hit Points and then take 2 damage.<BR>Because temporary Hit Points are separate from your actual Hit Points, they can exceed your hit point maximum. A character can, therefore, be at full Hit Points and receive temporary Hit Points.<BR>Healing can’t restore temporary Hit Points, and they can’t be added together. If you have temporary Hit Points and receive more of them, you decide whether to keep the ones you have or to gain the new ones. For example, if a spell grants you 12 temporary Hit Points when you already have 10, you can have 12 or 10, not 22.<BR>If you have 0 Hit Points, receiving temporary Hit Points doesn’t restore you to consciousness or stabilize you. They can still absorb damage directed at you while you’re in that state, but only true Healing can save you.<BR>Unless a feature that grants you temporary Hit Points has a Duration, they last until they’re depleted or you finish a Long Rest."],
        ["favored", "Concentration.<BR>The first time on each of your turns that you hit the Favored enemy and deal damage to it, including when you mark it, you can increase that damage by 1d4.<BR>You can use this feature to mark a Favored enemy a number of times equal to your Proficiency bonus, and you regain all expended uses when you finish a Long Rest.<BR>This feature's extra damage increases when you reach certain levels in this class: to 1d6 at 6th Level and to 1d8 at 14th level."],
        ["marked", "You magically mark one creature you can see within range as your quarry. Until the spell ends, you deal an extra 1d6 Force damage to the target whenever you hit it with an attack roll. You also have Advantage on any Wisdom (Perception or Survival) check you make to find it.<BR>If the target drops to 0 Hit Points before this spell ends, you can take a Bonus Action to move the mark to a new creature you can see within range.<BR>Using a Higher-Level Spell Slot. Your Concentration can last longer with a spell slot of level 3–4 (up to 8 hours) or 5+ (up to 24 hours)."],
        ["raging", "While active, your Rage follows the rules below.<BR>Damage Resistance. You have Resistance to Bludgeoning, Piercing, and Slashing damage.<BR>Rage Damage. When you make an attack using Strength—with either a weapon or an Unarmed Strike—and deal damage to the target, you gain a bonus to the damage that increases as you gain levels as a Barbarian, as shown in the Rage Damage column of the Barbarian Features table.<BR>Strength Advantage. You have Advantage on Strength checks and Strength saving throws.<BR>No Concentration or Spells. You can’t maintain Concentration, and you can’t cast spells.<BR>Duration. The Rage lasts until the end of your next turn, and it ends early if you don Heavy armor or have the Incapacitated condition. If your Rage is still active on your next turn, you can extend the Rage for another round by doing one of the following:<BR>Make an attack roll against an enemy.<BR>Force an enemy to make a saving throw.<BR>Take a Bonus Action to extend your Rage."],
        ["slowed", "Each target must succeed on a Wisdom saving throw or be affected by this spell for the duration.<BR>An affected target’s Speed is halved, it takes a −2 penalty to AC and Dexterity saving throws, and it can’t take Reactions. On its turns, it can take either an action or a Bonus Action, not both, and it can make only one attack if it takes the Attack action. If it casts a spell with a Somatic component, there is a 25 percent chance the spell fails as a result of the target making the spell’s gestures too slowly.<BR>An affected target repeats the save at the end of each of its turns, ending the spell on itself on a success."],
        ["Torch", "A Torch burns for 1 hour, casting Bright Light in a 20-foot radius and Dim Light for an additional 20 feet. When you take the Attack action, you can attack with the Torch, using it as a Simple Melee weapon. On a hit, the target takes 1 Fire damage."],
        ["dying", "When a creature drops to 0 Hit Points, it either dies outright or falls unconscious, as explained below.<BR>Instant Death<BR>Here are the main ways a creature can die instantly.<BR>Monster Death.<BR>A monster dies the instant it drops to 0 Hit Points, although a Dungeon Master can ignore this rule for an individual monster and treat it like a character.<BR>Hit Point Maximum of 0.<BR>A creature dies if its Hit Point maximum reaches 0. Certain effects drain life energy, reducing a creature’s Hit Point maximum.<BR>Massive Damage.<BR>When damage reduces a character to 0 Hit Points and damage remains, the character dies if the remainder equals or exceeds their Hit Point maximum. For example, if your character has a Hit Point maximum of 12, currently has 6 Hit Points, and takes 18 damage, the character drops to 0 Hit Points, but 12 damage remains. The character then dies, since 12 equals their Hit Point maximum.<BR>Character Demise<BR>If your character dies, others might find a magical way to revive your character, such as with the Raise Dead spell. Or talk with the DM about making a new character to join the group.<BR>Falling<BR>Unconscious<BR>If you reach 0 Hit Points and don’t die instantly, you have the Unconscious condition until you regain any Hit Points, and you now face making Death Saving Throws (see below).<BR>Knocking Out a Creature<BR>When you would reduce a creature to 0 Hit Points with a melee attack, you can instead reduce the creature to 1 Hit Point and give it the Unconscious condition. It then starts a Short Rest, at the end of which that condition ends on it. The condition ends early if the creature regains any Hit Points or if someone takes an action to administer first aid to it, making a successful DC 10 Wisdom (Medicine) check.<BR>Death Saving Throws<BR>Whenever you start your turn with 0 Hit Points, you must make a Death Saving Throw to determine whether you creep closer to death or hang on to life. Unlike other saving throws, this one isn’t tied to an ability score. You’re in the hands of fate now.<BR>Three Successes/Failures.<BR>Roll 1d20. If the roll is 10 or higher, you succeed. Otherwise, you fail. A success or failure has no effect by itself. On your third success, you become Stable. On your third failure, you die.<BR>The successes and failures don’t need to be consecutive; keep track of both until you collect three of a kind. The number of both is reset to zero when you regain any Hit Points or become Stable.<BR>Rolling a 1 or 20.<BR>When you roll a 1 on the d20 for a Death Saving Throw, you suffer two failures. If you roll a 20 on the d20, you regain 1 Hit Point.<BR>Damage at 0 Hit Points.<BR>If you take any damage while you have 0 Hit Points, you suffer a Death Saving Throw failure. If the damage is from a Critical Hit, you suffer two failures instead. If the damage equals or exceeds your Hit Point maximum, you die.<BR>Stabilizing a Character<BR>You can take the Help action to try to stabilize a creature with 0 Hit Points, which requires a successful DC 10 Wisdom (Medicine) check.<BR>A Stable creature doesn’t make Death Saving Throws even though it has 0 Hit Points, but it still has the Unconscious condition. If the creature takes damage, it stops being Stable and starts making Death Saving Throws again. A Stable creature that isn’t healed regains 1 Hit Point after 1d4 hours."],
        ["burrowing", "A creature that has a Burrow Speed can use that speed to move through sand, earth, mud, or ice. The creature can’t burrow through solid rock unless the creature has a trait that allows it to do so. See also “Speed."],
        ["dodging", "If you take the Dodge action, you gain the following benefits: until the start of your next turn, any attack roll made against you has Disadvantage if you can see the attacker, and you make Dexterity saving throws with Advantage.<BR>You lose these benefits if you have the Incapacitated condition or if your Speed is 0."],
        ["inspiration", "If you (a player character) have Heroic Inspiration, you can expend it to reroll any die immediately after rolling it, and you must use the new roll.<BR>If you gain Heroic Inspiration but already have it, it’s lost unless you give it to a player character who lacks it."],
        ["TemporaryHP", "Temporary Hit Points aren’t actual hit points; they are a buffer against damage, a pool of Hit Points that protect you from injury.<BR>When you have temporary Hit Points and take damage, the temporary Hit Points are lost first, and any leftover damage carries over to your normal Hit Points. For example, if you have 5 temporary Hit Points and take 7 damage, you lose the temporary Hit Points and then take 2 damage.<BR>Because temporary Hit Points are separate from your actual Hit Points, they can exceed your hit point maximum. A character can, therefore, be at full Hit Points and receive temporary Hit Points.<BR>Healing can’t restore temporary Hit Points, and they can’t be added together. If you have temporary Hit Points and receive more of them, you decide whether to keep the ones you have or to gain the new ones. For example, if a spell grants you 12 temporary Hit Points when you already have 10, you can have 12 or 10, not 22.<BR>If you have 0 Hit Points, receiving temporary Hit Points doesn’t restore you to consciousness or stabilize you. They can still absorb damage directed at you while you’re in that state, but only true Healing can save you.<BR>Unless a feature that grants you temporary Hit Points has a Duration, they last until they’re depleted or you finish a Long Rest."]
    ];


    const defaultConditionsArray = [
        ["concentrating",
            /concentration check|concentration=1/i,
            "Some spells and other effects require Concentration to remain active, as specified in their descriptions. If the effect’s creator loses Concentration, the effect ends. If the effect has a maximum duration, the effect’s description specifies how long the creator can concentrate on it: up to 1 minute, 1 hour, or some other duration. The creator can end Concentration at any time (no action required). The following factors break Concentration.<br>Another Concentration Effect. You lose Concentration on an effect the moment you start casting a spell that requires Concentration or activate another effect that requires Concentration.<br>Damage. If you take damage, you must succeed on a Constitution saving throw to maintain Concentration. The DC equals 10 or half the damage taken (round down), whichever number is higher, up to a maximum DC of 30.<br>Incapacitated or Dead. Your Concentration ends if you have the Incapacitated condition or you die.",
            `death-zone`
        ],
        ["blinded",
            /(be|and|is|magically|become|becomes|is either|has the) blinded|blinded condition/i,
            "While you have the Blinded condition, you experience the following effects.<BR><b>Can’t See.</b> You can’t see and automatically fail any ability check that requires sight.<BR><b>Attacks Affected.</b> Attack rolls against you have Advantage, and your attack rolls have Disadvantage.",
            `bleeding-eye`
        ],
        [
            "charmed",
            /(be|and|is|magically|become|becomes) charmed|charmed condition/i,
            "While you have the Charmed condition, you experience the following effects.<BR><BR><b>Can’t Harm the Charmer.</b> You can’t attack the charmer or target the charmer with damaging abilities or magical effects.<BR><BR><b>Social Advantage.</b> The charmer has Advantage on any ability check to interact with you socially.",
            `chained-heart`
        ],
        [
            "deafened",
            /(be|and|is|magically|become|becomes) deafened|deafened condition/i,
            "While you have the Deafened condition, you experience the following effect.<BR><BR><b>Can’t Hear.</b> You can’t hear and automatically fail any ability check that requires hearing.",
            `overdrive`
        ],
        [
            "exhaustion",
            /(be|and|is|magically|become|becomes) exhausted|(of|magical) exhaustion|exhausted condition/i,
            "While you have the Exhaustion condition, you experience the following effects.<BR><BR><b>Exhaustion Levels.</b> This condition is cumulative. Each time you receive it, you gain 1 Exhaustion level. You die if your Exhaustion level is 6.<BR><BR><b>D20 Tests Affected.</b> When you make a D20 Test, the roll is reduced by 2 times your Exhaustion level.<BR><BR><b>Speed Reduced.</b> Your Speed is reduced by a number of feet equal to 5 times your Exhaustion level.<BR><BR><b>Removing Exhaustion Levels.</b> Finishing a Long Rest removes 1 of your Exhaustion levels. When your Exhaustion level reaches 0, the condition ends.",
            `half-haze`
        ],
        [
            "frightened",
            /(be|and|is|magically|become|becomes) frightened|frightened condition/i,
            "While you have the Frightened condition, you experience the following effects.<BR><BR><b>Ability Checks and Attacks Affected.</b> You have Disadvantage on ability checks and attack rolls while the source of fear is within line of sight.<BR><BR><b>Can’t Approach.</b> You can’t willingly move closer to the source of fear.",
            `screaming`
        ],
        [
            "grappled",
            /(be|and|is|magically|becomes|considered) grappled|grappled condition/i,
            "While you have the Grappled condition, you experience the following effects.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> You have Disadvantage on attack rolls against any target other than the grappler.<BR><BR><b>Movable.</b> The grappler can drag or carry you when it moves, but every foot of movement costs it 1 extra foot unless you are Tiny or two or more sizes smaller than it.",
            `grab`
        ],
        [
            "incapacitated",
            /(be|and|is|magically|become|becomes) incapacitated|incapacitated condition/i,
            "While you have the Incapacitated condition, you experience the following effects.<BR><BR><b>Inactive.</b> You can’t take any action, Bonus Action, or Reaction.<BR><BR><b>No Concentration.</b> Your Concentration is broken.<BR><BR><b>Speechless.</b> You can’t speak.<BR><BR><b>Surprised.</b> If you’re Incapacitated when you roll Initiative, you have Disadvantage on the roll.",
            `interdiction`
        ],
        [
            "invisible",
            /(be|and|is|magically|become|becomes) invisible|invisible condition/i,
            "While you have the Invisible condition, you experience the following effects.<BR><BR><b>Surprise.</b> If you’re Invisible when you roll Initiative, you have Advantage on the roll.<BR><BR><b>Concealed.</b> You aren’t affected by any effect that requires its target to be seen unless the effect’s creator can somehow see you. Any equipment you are wearing or carrying is also concealed.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Disadvantage, and your attack rolls have Advantage. If a creature can somehow see you, you don’t gain this benefit against that creature.",
            `ninja-mask`
        ],
        [
            "paralyzed",
            /(be|and|is|magically|become|becomes) paralyzed|paralyzed condition/i,
            "While you have the Paralyzed condition, you experience the following effects.<BR><BR><b>Incapacitated.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> condition.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.<BR><BR><b>Automatic Critical Hits.</b> Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you.",
            `aura`
        ],
        [
            "petrified",
            /(be|and|is|magically|become|becomes|becoming) petrified|(turns to|turning to) stone|petrified condition/i,
            "While you have the Petrified condition, you experience the following effects.<BR><BR><b>Turned to Inanimate Substance.</b> You are transformed, along with any nonmagical objects you are wearing and carrying, into a solid inanimate substance (usually stone). Your weight increases by a factor of ten, and you cease aging.<BR><BR><b>Incapacitated.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> condition.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Resist Damage.</b> You have Resistance to all damage.<BR><BR><b>Poison Immunity.</b> You have Immunity to the Poisoned condition.",
            `chemical-bolt`
        ],
        [
            "poisoned",
            /(be|and|is|magically|become|becomes) poisoned|poisoned condition/i,
            "While you have the Poisoned condition, you experience the following effect.<BR><BR><b>Ability Checks and Attacks Affected.</b> You have Disadvantage on attack rolls and ability checks.",
            'skull'
        ],
        [
            "prone",
            /(be|and|is|magically|become|becomes|knocked|fall|falls) prone|prone condition/i,
            "While you have the Prone condition, you experience the following effects.<BR><BR><b>Restricted Movement.</b> Your only movement options are to crawl or to spend an amount of movement equal to half your Speed (round down) to right yourself and thereby end the condition. If your Speed is 0, you can’t right yourself.<BR><BR><b>Attacks Affected.</b> You have Disadvantage on attack rolls. An attack roll against you has Advantage if the attacker is within 5 feet of you. Otherwise, that attack roll has Disadvantage.",
            `back-pain`
        ],
        [
            "restrained",
            /(be|and|is|magically|become|becomes) restrained|restrained condition/i,
            "While you have the Restrained condition, you experience the following effects.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage, and your attack rolls have Disadvantage.<BR><BR><b>Saving Throws Affected.</b> You have Disadvantage on Dexterity saving throws.",
            `cobweb`
        ],
        [
            "stunned",
            /(be|and|is|magically|become|becomes) stunned|stunned condition/i,
            "While you have the Stunned condition, you experience the following effects.<BR><BR><b>Incapacitated.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> condition.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.",
            `broken-skull`
        ],
        [
            "unconscious",
            /(be|and|is|magically|become|becomes) unconscious|unconscious condition/i,
            "While you have the Unconscious condition, you experience the following effects.<BR><BR><b>Inert.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> and <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef prone'>Prone</a> conditions, and you drop whatever you’re holding. When this condition ends, you remain Prone.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Automatic Critical Hits.</b> Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you.<BR><BR><b>Unaware.</b> You’re unaware of your surroundings.",
            `sleepy`
        ],
        [
            "dead",
            /nonmatching string to prevent accidental triggering/i,
            "A dead creature has no Hit Points and can’t regain them unless it is first revived by magic such as the Raise Dead or Revivify spell. When such a spell is cast, the spirit knows who is casting it and can refuse. The spirit of a dead creature has left the body and departed for the Outer Planes, and reviving the creature requires calling the spirit back.<BR>If the creature returns to life, the revival effect determines the creature’s current Hit Points. Unless otherwise stated, the creature returns to life with any conditions, magical contagions, or curses that were affecting it at death if the durations of those effects are still ongoing. If the creature died with any Exhaustion levels, it returns with 1 fewer level. If the creature had Attunement to one or more magic items, it is no longer attuned to them.",
            `dead`
        ],
        [
            "bardic-inspiration",
            /You can inspire others through stirring words or music/i,
            "Once within the next 10 minutes, the creature can roll the die and add the number rolled to one ability check, Attack roll, or saving throw it makes. The creature can wait until after it rolls The D20 before deciding to use the Bardic Inspiration die, but must decide before the DM says whether the roll succeeds or fails.",
            `black-flag`
        ],
        [
            "bloodied",
            /nonmatching string to prevent accidental triggering/i,
            "A creature is Bloodied while it has half its Hit Points or fewer remaining. Usually determines the effectiveness of a Swarm. It is the point at which a creature reaches half their full hit points. The DM may reveal this to the players as an indicator of how strong the monster currently is.",
            `pummeled`
        ],
        [
            "confused",
            /spawning delusions and provoking uncontrolled action/i,
            "Not a true condition, but can represent the effect of the confusion spell.<BR>An affected target can’t take reactions and must roll 1d10 at the start of each of its turns to determine its behavior for that turn, consulting the table below.<BR>1d10 - Behavior for the Turn<BR>1 - The target doesn't take an action, and it uses all its movement to move. Roll 1d4 for the direction: 1, north; 2, east; 3, south; or 4, west. <BR>2-6 - The target doesn't move or take actions. <BR>7-8 - The target doesn't move, and it takes the Attack action to make one melee attack against a random creature within reach. If none are within reach, the target takes no action.<BR>9-10 - The target chooses its behavior. At the end of each of its turns, an affected target repeats the save, ending the spell on itself on a success.",
            `rolling-bomb`
        ],
        [
            "full-cover",
            /nonmatching string to prevent accidental triggering/i,
            "Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree.",
            `bolt-shield`
        ],
        [
            "three-quarter-cover",
            /nonmatching string to prevent accidental triggering/i,
            "Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree.",
            `broken-shield`
        ],
        [
            "half-cover",
            /nonmatching string to prevent accidental triggering/i,
            "Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree.",
            `broken-shield`
        ],
        [
            "diseased",
            /nonmatching string to prevent accidental triggering/i,
            "See the entry on <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='https://app.roll20.net/compendium/dnd5e/Rules%3ADiseases?sharedCompendium=4665985#toc_1'>Diseases</a> in the Compendium",
            `radioactive`
        ],
        [
            "ethereal",
            /ethereal/i,
            "Border Ethereal<BR>From the Border Ethereal, a traveler can see into whatever plane it overlaps, but that plane appears grayish and indistinct, its colors blurring into each other and its edges turning fuzzy, limiting visibility to 30 feet into the other plane. Conversely, the Ethereal Plane is usually imperceptible to those on the overlapped planes, except with the aid of magic.<BR>Normally, creatures in the Border Ethereal can’t attack creatures on the overlapped plane, and vice versa. A traveler on the Ethereal Plane is imperceptible to someone on the overlapped plane, and solid objects on the overlapped plane don’t hamper the movement of a creature in the Border Ethereal. The exceptions are certain magical effects (including anything made of magical force) and living beings. This makes the Ethereal Plane ideal for scouting, spying on opponents, and moving around without being detected. The Ethereal Plane also disobeys the laws of gravity; a creature there can freely move in any direction.<BR>Deep Ethereal<BR>To reach the Deep Ethereal, one typically needs a Plane Shift spell, a Gate spell, or a magical portal. Visitors to the Deep Ethereal are engulfed by roiling mist. Scattered throughout the plane are curtains of vaporous color, and passing through a curtain leads a traveler to a region of the Border Ethereal connected to a specific Inner Plane, the Material Plane, the Feywild, or the Shadowfell. The color of the curtain indicates the plane whose Border Ethereal the curtain conceals; see the Ethereal Curtains table. The curtains are also distinguishable by texture and temperature, each one reflecting something of the nature of the plane beyond.",
            `angel-outfit`
        ],
        [
            "flying",
            /nonmatching string to prevent accidental triggering/i,
            "A variety of effects allow a creature to fly. While flying, you fall if you have the Incapacitated or Prone condition or your Fly Speed is reduced to 0. You can stay aloft in those circumstances if you can hover.",
            `fluffy-wing`
        ],
        [
            "haste",
            /as a wave of lethargy sweeps over it/i,
            "The target’s speed is doubled, it gains a +2 bonus to AC, it has advantage on Dexterity Saving Throws, and it gains an additional Action on each of its turns. That Action can be used only to take the Attack (one weapon attac⁠k only), Dash, Disengage, Hide, or Use an Object Action.<BR>When the spell ends, the target can’t move or take actions until after its next turn, as a wave of lethargy sweeps over it.",
            `stopwatch`
        ],
        [
            "hexed",
            /You place a curse on a creature that you can see within range/i,
            "You place a curse on a creature that you can see within range. Until the spell ends, you deal an extra 1d6 Necrotic damage to the target whenever you hit it with an attack roll. Also, choose one ability when you cast the spell. The target has Disadvantage on ability checks made with the chosen ability.<BR>If the target drops to 0 Hit Points before this spell ends, you can take a Bonus Action on a later turn to curse a new creature.",
            `lightning-helix`
        ],
        [
            "hexblade-curse",
            /Starting at 1st Level, you gain the ability to place a baleful curse on someone/i,
            "As a Bonus Action, choose one creature you can see within 30 feet of you. The target is Cursed for 1 minute. The curse ends early if the target dies, you die, or you are Incapacitated. Until the curse ends, you gain the following benefits:<BR>You gain a bonus to Damage Rolls against the Cursed target. The bonus equals your Proficiency Bonus.<BR>Any Attack roll you make against the Cursed target is a critical hit on a roll of 19 or 20 on The D20.<BR>If the Cursed target dies, you regain Hit Points equal to your Warlock level + your Charisma modifier (minimum of 1 hit point).<BR>You can’t use this feature again until you finish a short or Long Rest.",
            `all-for-one`
        ],
        [
            "hidden",
            /nonmatching string to prevent accidental triggering/i,
            "With the Hide action, you try to conceal yourself. To do so, you must succeed on a DC 15 Dexterity (Stealth) check while you’re Heavily Obscured or behind Three-Quarters Cover or Total Cover, and you must be out of any enemy’s line of sight; if you can see a creature, you can discern whether it can see you.<BR>On a successful check, you have the Invisible condition. Make note of your check’s total, which is the DC for a creature to find you with a Wisdom (Perception) check.<BR>The condition ends on you immediately after any of the following occurs: you make a sound louder than a whisper, an enemy finds you, you make an attack roll, or you cast a spell with a Verbal component.",
            `ninja-mask`
        ],
        [
            "TempHP",
            /nonmatching string to prevent accidental triggering/i,
            "Temporary Hit Points aren’t actual hit points; they are a buffer against damage, a pool of Hit Points that protect you from injury.<BR>When you have temporary Hit Points and take damage, the temporary Hit Points are lost first, and any leftover damage carries over to your normal Hit Points. For example, if you have 5 temporary Hit Points and take 7 damage, you lose the temporary Hit Points and then take 2 damage.<BR>Because temporary Hit Points are separate from your actual Hit Points, they can exceed your hit point maximum. A character can, therefore, be at full Hit Points and receive temporary Hit Points.<BR>Healing can’t restore temporary Hit Points, and they can’t be added together. If you have temporary Hit Points and receive more of them, you decide whether to keep the ones you have or to gain the new ones. For example, if a spell grants you 12 temporary Hit Points when you already have 10, you can have 12 or 10, not 22.<BR>If you have 0 Hit Points, receiving temporary Hit Points doesn’t restore you to consciousness or stabilize you. They can still absorb damage directed at you while you’re in that state, but only true Healing can save you.<BR>Unless a feature that grants you temporary Hit Points has a Duration, they last until they’re depleted or you finish a Long Rest.",
            `broken-heart`
        ],
        [
            "favored",
            /mystical bond with Nature to mark the target as your Favored enemy/i,
            "Concentration.<BR>The first time on each of your turns that you hit the Favored enemy and deal damage to it, including when you mark it, you can increase that damage by 1d4.<BR>You can use this feature to mark a Favored enemy a number of times equal to your Proficiency bonus, and you regain all expended uses when you finish a Long Rest.<BR>This feature's extra damage increases when you reach certain levels in this class: to 1d6 at 6th Level and to 1d8 at 14th level.",
            `archery-target`
        ],
        [
            "marked",
            /(mystically mark it as your quarry|You magically mark one creature you can see within range as your quarry)/i,
            "You magically mark one creature you can see within range as your quarry. Until the spell ends, you deal an extra 1d6 Force damage to the target whenever you hit it with an attack roll. You also have Advantage on any Wisdom (Perception or Survival) check you make to find it.<BR>If the target drops to 0 Hit Points before this spell ends, you can take a Bonus Action to move the mark to a new creature you can see within range.<BR>Using a Higher-Level Spell Slot. Your Concentration can last longer with a spell slot of level 3–4 (up to 8 hours) or 5+ (up to 24 hours).",
            `archery-target`
        ],
        [
            "raging",
            /On your turn, you can enter a rage as a Bonus Action/i,
            "While active, your Rage follows the rules below.<BR>Damage Resistance. You have Resistance to Bludgeoning, Piercing, and Slashing damage.<BR>Rage Damage. When you make an attack using Strength—with either a weapon or an Unarmed Strike—and deal damage to the target, you gain a bonus to the damage that increases as you gain levels as a Barbarian, as shown in the Rage Damage column of the Barbarian Features table.<BR>Strength Advantage. You have Advantage on Strength checks and Strength saving throws.<BR>No Concentration or Spells. You can’t maintain Concentration, and you can’t cast spells.<BR>Duration. The Rage lasts until the end of your next turn, and it ends early if you don Heavy armor or have the Incapacitated condition. If your Rage is still active on your next turn, you can extend the Rage for another round by doing one of the following:<BR>Make an attack roll against an enemy.<BR>Force an enemy to make a saving throw.<BR>Take a Bonus Action to extend your Rage.",
            `strong`
        ],
        [
            "slowed",
            /You alter time around up to six creatures of your choice/i,
            "Each target must succeed on a Wisdom saving throw or be affected by this spell for the duration.<BR>An affected target’s Speed is halved, it takes a −2 penalty to AC and Dexterity saving throws, and it can’t take Reactions. On its turns, it can take either an action or a Bonus Action, not both, and it can make only one attack if it takes the Attack action. If it casts a spell with a Somatic component, there is a 25 percent chance the spell fails as a result of the target making the spell’s gestures too slowly.<BR>An affected target repeats the save at the end of each of its turns, ending the spell on itself on a success.",
            `snail`
        ],
        [
            "Torch",
            /nonmatching string to prevent accidental triggering/i,
            "A Torch burns for 1 hour, casting Bright Light in a 20-foot radius and Dim Light for an additional 20 feet. When you take the Attack action, you can attack with the Torch, using it as a Simple Melee weapon. On a hit, the target takes 1 Fire damage.",
            `frozen-orb`
        ],
        [
            "dying",
            /nonmatching string to prevent accidental triggering/i,
            "When a creature drops to 0 Hit Points, it either dies outright or falls unconscious, as explained below.<BR>Instant Death<BR>Here are the main ways a creature can die instantly.<BR>Monster Death.<BR>A monster dies the instant it drops to 0 Hit Points, although a Dungeon Master can ignore this rule for an individual monster and treat it like a character.<BR>Hit Point Maximum of 0.<BR>A creature dies if its Hit Point maximum reaches 0. Certain effects drain life energy, reducing a creature’s Hit Point maximum.<BR>Massive Damage.<BR>When damage reduces a character to 0 Hit Points and damage remains, the character dies if the remainder equals or exceeds their Hit Point maximum. For example, if your character has a Hit Point maximum of 12, currently has 6 Hit Points, and takes 18 damage, the character drops to 0 Hit Points, but 12 damage remains. The character then dies, since 12 equals their Hit Point maximum.<BR>Character Demise<BR>If your character dies, others might find a magical way to revive your character, such as with the Raise Dead spell. Or talk with the DM about making a new character to join the group.<BR>Falling<BR>Unconscious<BR>If you reach 0 Hit Points and don’t die instantly, you have the Unconscious condition until you regain any Hit Points, and you now face making Death Saving Throws (see below).<BR>Knocking Out a Creature<BR>When you would reduce a creature to 0 Hit Points with a melee attack, you can instead reduce the creature to 1 Hit Point and give it the Unconscious condition. It then starts a Short Rest, at the end of which that condition ends on it. The condition ends early if the creature regains any Hit Points or if someone takes an action to administer first aid to it, making a successful DC 10 Wisdom (Medicine) check.<BR>Death Saving Throws<BR>Whenever you start your turn with 0 Hit Points, you must make a Death Saving Throw to determine whether you creep closer to death or hang on to life. Unlike other saving throws, this one isn’t tied to an ability score. You’re in the hands of fate now.<BR>Three Successes/Failures.<BR>Roll 1d20. If the roll is 10 or higher, you succeed. Otherwise, you fail. A success or failure has no effect by itself. On your third success, you become Stable. On your third failure, you die.<BR>The successes and failures don’t need to be consecutive; keep track of both until you collect three of a kind. The number of both is reset to zero when you regain any Hit Points or become Stable.<BR>Rolling a 1 or 20.<BR>When you roll a 1 on the d20 for a Death Saving Throw, you suffer two failures. If you roll a 20 on the d20, you regain 1 Hit Point.<BR>Damage at 0 Hit Points.<BR>If you take any damage while you have 0 Hit Points, you suffer a Death Saving Throw failure. If the damage is from a Critical Hit, you suffer two failures instead. If the damage equals or exceeds your Hit Point maximum, you die.<BR>Stabilizing a Character<BR>You can take the Help action to try to stabilize a creature with 0 Hit Points, which requires a successful DC 10 Wisdom (Medicine) check.<BR>A Stable creature doesn’t make Death Saving Throws even though it has 0 Hit Points, but it still has the Unconscious condition. If the creature takes damage, it stops being Stable and starts making Death Saving Throws again. A Stable creature that isn’t healed regains 1 Hit Point after 1d4 hours.",
            `death-zone`
        ],
        [
            "burrowing",
            /nonmatching string to prevent accidental triggering/i,
            "A creature that has a Burrow Speed can use that speed to move through sand, earth, mud, or ice. The creature can’t burrow through solid rock unless the creature has a trait that allows it to do so. See also “Speed.",
            `edge-crack`
        ],
        [
            "dodging",
            /nonmatching string to prevent accidental triggering/i,
            "If you take the Dodge action, you gain the following benefits: until the start of your next turn, any attack roll made against you has Disadvantage if you can see the attacker, and you make Dexterity saving throws with Advantage.<BR>You lose these benefits if you have the Incapacitated condition or if your Speed is 0.",
            `tread`
        ],
        [
            "inspiration",
            /nonmatching string to prevent accidental triggering/i,
            "If you (a player character) have Heroic Inspiration, you can expend it to reroll any die immediately after rolling it, and you must use the new roll.<BR>If you gain Heroic Inspiration but already have it, it’s lost unless you give it to a player character who lacks it.",
            `flying-flag`
        ],
        [
            "TemporaryHP",
            /nonmatching string to prevent accidental triggering/i,
            "Temporary Hit Points aren’t actual hit points; they are a buffer against damage, a pool of Hit Points that protect you from injury.<BR>When you have temporary Hit Points and take damage, the temporary Hit Points are lost first, and any leftover damage carries over to your normal Hit Points. For example, if you have 5 temporary Hit Points and take 7 damage, you lose the temporary Hit Points and then take 2 damage.<BR>Because temporary Hit Points are separate from your actual Hit Points, they can exceed your hit point maximum. A character can, therefore, be at full Hit Points and receive temporary Hit Points.<BR>Healing can’t restore temporary Hit Points, and they can’t be added together. If you have temporary Hit Points and receive more of them, you decide whether to keep the ones you have or to gain the new ones. For example, if a spell grants you 12 temporary Hit Points when you already have 10, you can have 12 or 10, not 22.<BR>If you have 0 Hit Points, receiving temporary Hit Points doesn’t restore you to consciousness or stabilize you. They can still absorb damage directed at you while you’re in that state, but only true Healing can save you.<BR>Unless a feature that grants you temporary Hit Points has a Duration, they last until they’re depleted or you finish a Long Rest.",
            `broken-heart`
        ]



    ]
    // END SET STATUS CONDITIONS OR TOKEN MARKERS


    const defaultConditionsArray_EasyToRead = [
        ["concentrating",
            /concentration check|concentration=1/i,
            "Some spells and other effects require Concentration to remain active, as specified in their descriptions. If the effect’s creator loses Concentration, the effect ends. If the effect has a maximum duration, the effect’s description specifies how long the creator can concentrate on it: up to 1 minute, 1 hour, or some other duration. The creator can end Concentration at any time (no action required). The following factors break Concentration.<BR>Another Concentration Effect. You lose Concentration on an effect the moment you start casting a spell that requires Concentration or activate another effect that requires Concentration.<BR>Damage. If you take damage, you must succeed on a Constitution saving throw to maintain Concentration. The DC equals 10 or half the damage taken (round down), whichever number is higher, up to a maximum DC of 30.<BR>Incapacitated or Dead. Your Concentration ends if you have the Incapacitated condition or you die.",
            `Concentrating`
        ],
        ["blinded",
            /(be|and|is|magically|become|becomes|is either|has the) blinded|blinded condition/i,
            "While you have the Blinded condition, you experience the following effects.<BR><b>Can’t See.</b> You can’t see and automatically fail any ability check that requires sight.<BR><b>Attacks Affected.</b> Attack rolls against you have Advantage, and your attack rolls have Disadvantage.",
            `Blinded`
        ],
        [
            "charmed",
            /(be|and|is|magically|become|becomes) charmed|charmed condition/i,
            "While you have the Charmed condition, you experience the following effects.<BR><BR><b>Can’t Harm the Charmer.</b> You can’t attack the charmer or target the charmer with damaging abilities or magical effects.<BR><BR><b>Social Advantage.</b> The charmer has Advantage on any ability check to interact with you socially.",
            `Charmed`
        ],
        [
            "deafened",
            /(be|and|is|magically|become|becomes) deafened|deafened condition/i,
            "While you have the Deafened condition, you experience the following effect.<BR><BR><b>Can’t Hear.</b> You can’t hear and automatically fail any ability check that requires hearing.",
            `Deafened`
        ],
        [
            "exhausted",
            /(be|and|is|magically|become|becomes) exhausted|(of|magical) exhaustion|exhausted condition/i,
            "While you have the Exhaustion condition, you experience the following effects.<BR><BR><b>Exhaustion Levels.</b> This condition is cumulative. Each time you receive it, you gain 1 Exhaustion level. You die if your Exhaustion level is 6.<BR><BR><b>D20 Tests Affected.</b> When you make a D20 Test, the roll is reduced by 2 times your Exhaustion level.<BR><BR><b>Speed Reduced.</b> Your Speed is reduced by a number of feet equal to 5 times your Exhaustion level.<BR><BR><b>Removing Exhaustion Levels.</b> Finishing a Long Rest removes 1 of your Exhaustion levels. When your Exhaustion level reaches 0, the condition ends.",
            `Exhausted`
        ],
        [
            "frightened",
            /(be|and|is|magically|become|becomes) frightened|frightened condition/i,
            "While you have the Frightened condition, you experience the following effects.<BR><BR><b>Ability Checks and Attacks Affected.</b> You have Disadvantage on ability checks and attack rolls while the source of fear is within line of sight.<BR><BR><b>Can’t Approach.</b> You can’t willingly move closer to the source of fear.",
            `Frightened`
        ],
        [
            "grappled",
            /(be|and|is|magically|becomes|considered) grappled|grappled condition/i,
            "While you have the Grappled condition, you experience the following effects.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> You have Disadvantage on attack rolls against any target other than the grappler.<BR><BR><b>Movable.</b> The grappler can drag or carry you when it moves, but every foot of movement costs it 1 extra foot unless you are Tiny or two or more sizes smaller than it.",
            `Grappled`
        ],
        [
            "incapacitated",
            /(be|and|is|magically|become|becomes) incapacitated|incapacitated condition/i,
            "While you have the Incapacitated condition, you experience the following effects.<BR><BR><b>Inactive.</b> You can’t take any action, Bonus Action, or Reaction.<BR><BR><b>No Concentration.</b> Your Concentration is broken.<BR><BR><b>Speechless.</b> You can’t speak.<BR><BR><b>Surprised.</b> If you’re Incapacitated when you roll Initiative, you have Disadvantage on the roll.",
            `Incapacitated`
        ],
        [
            "invisible",
            /(be|and|is|magically|become|becomes) invisible|invisible condition/i,
            "While you have the Invisible condition, you experience the following effects.<BR><BR><b>Surprise.</b> If you’re Invisible when you roll Initiative, you have Advantage on the roll.<BR><BR><b>Concealed.</b> You aren’t affected by any effect that requires its target to be seen unless the effect’s creator can somehow see you. Any equipment you are wearing or carrying is also concealed.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Disadvantage, and your attack rolls have Advantage. If a creature can somehow see you, you don’t gain this benefit against that creature.",
            `Invisible`
        ],
        [
            "paralyzed",
            /(be|and|is|magically|become|becomes) paralyzed|paralyzed condition/i,
            "While you have the Paralyzed condition, you experience the following effects.<BR><BR><b>Incapacitated.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> condition.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.<BR><BR><b>Automatic Critical Hits.</b> Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you.",
            `Paralyzed`
        ],
        [
            "petrified",
            /(be|and|is|magically|become|becomes|becoming) petrified|(turns to|turning to) stone|petrified condition/i,
            "While you have the Petrified condition, you experience the following effects.<BR><BR><b>Turned to Inanimate Substance.</b> You are transformed, along with any nonmagical objects you are wearing and carrying, into a solid inanimate substance (usually stone). Your weight increases by a factor of ten, and you cease aging.<BR><BR><b>Incapacitated.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> condition.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Resist Damage.</b> You have Resistance to all damage.<BR><BR><b>Poison Immunity.</b> You have Immunity to the Poisoned condition.",
            `Petrified`
        ],
        [
            "poisoned",
            /(be|and|is|magically|become|becomes) poisoned|poisoned condition/i,
            "While you have the Poisoned condition, you experience the following effect.<BR><BR><b>Ability Checks and Attacks Affected.</b> You have Disadvantage on attack rolls and ability checks.",
            'Poisoned'
        ],
        [
            "prone",
            /(be|and|is|magically|become|becomes|knocked|fall|falls) prone|prone condition/i,
            "While you have the Prone condition, you experience the following effects.<BR><BR><b>Restricted Movement.</b> Your only movement options are to crawl or to spend an amount of movement equal to half your Speed (round down) to right yourself and thereby end the condition. If your Speed is 0, you can’t right yourself.<BR><BR><b>Attacks Affected.</b> You have Disadvantage on attack rolls. An attack roll against you has Advantage if the attacker is within 5 feet of you. Otherwise, that attack roll has Disadvantage.",
            `Prone`
        ],
        [
            "restrained",
            /(be|and|is|magically|become|becomes) restrained|restrained condition/i,
            "While you have the Restrained condition, you experience the following effects.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage, and your attack rolls have Disadvantage.<BR><BR><b>Saving Throws Affected.</b> You have Disadvantage on Dexterity saving throws.",
            `Restrained`
        ],
        [
            "stunned",
            /(be|and|is|magically|become|becomes) stunned|stunned condition/i,
            "While you have the Stunned condition, you experience the following effects.<BR><BR><b>Incapacitated.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> condition.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.",
            `Stunned`
        ],
        [
            "unconscious",
            /(be|and|is|magically|become|becomes) unconscious|unconscious condition/i,
            "While you have the Unconscious condition, you experience the following effects.<BR><BR><b>Inert.</b> You have the <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef incapacitated'>Incapacitated</a> and <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='!condef prone'>Prone</a> conditions, and you drop whatever you’re holding. When this condition ends, you remain Prone.<BR><BR><b>Speed 0.</b> Your Speed is 0 and can’t increase.<BR><BR><b>Attacks Affected.</b> Attack rolls against you have Advantage.<BR><BR><b>Saving Throws Affected.</b> You automatically fail Strength and Dexterity saving throws.<BR><BR><b>Automatic Critical Hits.</b> Any attack roll that hits you is a Critical Hit if the attacker is within 5 feet of you.<BR><BR><b>Unaware.</b> You’re unaware of your surroundings.",
            `Unconscious`
        ],
        [
            "dead",
            /nonmatching string to prevent accidental triggering/i,
            "A dead creature has no Hit Points and can’t regain them unless it is first revived by magic such as the Raise Dead or Revivify spell. When such a spell is cast, the spirit knows who is casting it and can refuse. The spirit of a dead creature has left the body and departed for the Outer Planes, and reviving the creature requires calling the spirit back.<BR>If the creature returns to life, the revival effect determines the creature’s current Hit Points. Unless otherwise stated, the creature returns to life with any conditions, magical contagions, or curses that were affecting it at death if the durations of those effects are still ongoing. If the creature died with any Exhaustion levels, it returns with 1 fewer level. If the creature had Attunement to one or more magic items, it is no longer attuned to them.",
            `dead`
        ],
        [
            "bardic-inspiration",
            /You can inspire others through stirring words or music/i,
            "Once within the next 10 minutes, the creature can roll the die and add the number rolled to one ability check, Attack roll, or saving throw it makes. The creature can wait until after it rolls The D20 before deciding to use the Bardic Inspiration die, but must decide before the DM says whether the roll succeeds or fails.",
            `Bardic`
        ],
        [
            "bloodied",
            /nonmatching string to prevent accidental triggering/i,
            "A creature is Bloodied while it has half its Hit Points or fewer remaining. Usually determines the effectiveness of a Swarm. It is the point at which a creature reaches half their full hit points. The DM may reveal this to the players as an indicator of how strong the monster currently is.",
            `Bloodied`
        ],
        [
            "confused",
            /spawning delusions and provoking uncontrolled action/i,
            "Not a true condition, but can represent the effect of the confusion spell.<BR>An affected target can’t take reactions and must roll 1d10 at the start of each of its turns to determine its behavior for that turn, consulting the table below.<BR>1d10 - Behavior for the Turn<BR>1 - The target doesn't take an action, and it uses all its movement to move. Roll 1d4 for the direction: 1, north; 2, east; 3, south; or 4, west. <BR>2-6 - The target doesn't move or take actions. <BR>7-8 - The target doesn't move, and it takes the Attack action to make one melee attack against a random creature within reach. If none are within reach, the target takes no action.<BR>9-10 - The target chooses its behavior. At the end of each of its turns, an affected target repeats the save, ending the spell on itself on a success.",
            `Confused`
        ],
        [
            "full-cover",
            /nonmatching string to prevent accidental triggering/i,
            "Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree.",
            //          `death-zone`
            `Cover`
        ],
        [
            "three-quarter-cover",
            /nonmatching string to prevent accidental triggering/i,
            "Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree.",
            `ThreeQuarterCover`
        ],
        [
            "half-cover",
            /nonmatching string to prevent accidental triggering/i,
            "Cover provides a degree of protection to a target behind it. There are three degrees of cover, each of which provides a different benefit to a target: Half Cover (+2 bonus to AC and Dexterity saving throws), Three-Quarters Cover (+5 bonus to AC and Dexterity saving throws), and Total Cover (can’t be targeted directly). If behind more than one degree of cover, a target benefits only from the most protective degree.",
            `HalfCover`
        ],
        [
            "diseased",
            /nonmatching string to prevent accidental triggering/i,
            "See the entry on <a style='background-color: transparent;padding: 0px;color: #702c91;display: inline-block;border: none;' href='https://app.roll20.net/compendium/dnd5e/Rules%3ADiseases?sharedCompendium=4665985#toc_1'>Diseases</a> in the Compendium",
            `Diseased`
        ],
        [
            "ethereal",
            /ethereal/i,
            "Border Ethereal<BR>From the Border Ethereal, a traveler can see into whatever plane it overlaps, but that plane appears grayish and indistinct, its colors blurring into each other and its edges turning fuzzy, limiting visibility to 30 feet into the other plane. Conversely, the Ethereal Plane is usually imperceptible to those on the overlapped planes, except with the aid of magic.<BR>Normally, creatures in the Border Ethereal can’t attack creatures on the overlapped plane, and vice versa. A traveler on the Ethereal Plane is imperceptible to someone on the overlapped plane, and solid objects on the overlapped plane don’t hamper the movement of a creature in the Border Ethereal. The exceptions are certain magical effects (including anything made of magical force) and living beings. This makes the Ethereal Plane ideal for scouting, spying on opponents, and moving around without being detected. The Ethereal Plane also disobeys the laws of gravity; a creature there can freely move in any direction.<BR>Deep Ethereal<BR>To reach the Deep Ethereal, one typically needs a Plane Shift spell, a Gate spell, or a magical portal. Visitors to the Deep Ethereal are engulfed by roiling mist. Scattered throughout the plane are curtains of vaporous color, and passing through a curtain leads a traveler to a region of the Border Ethereal connected to a specific Inner Plane, the Material Plane, the Feywild, or the Shadowfell. The color of the curtain indicates the plane whose Border Ethereal the curtain conceals; see the Ethereal Curtains table. The curtains are also distinguishable by texture and temperature, each one reflecting something of the nature of the plane beyond.",
            `Ethereal`
        ],
        [
            "flying",
            /nonmatching string to prevent accidental triggering/i,
            "A variety of effects allow a creature to fly. While flying, you fall if you have the Incapacitated or Prone condition or your Fly Speed is reduced to 0. You can stay aloft in those circumstances if you can hover.",
            `Flying`
        ],
        [
            "haste",
            /as a wave of lethargy sweeps over it/i,
            "The target’s speed is doubled, it gains a +2 bonus to AC, it has advantage on Dexterity Saving Throws, and it gains an additional Action on each of its turns. That Action can be used only to take the Attack (one weapon attac⁠k only), Dash, Disengage, Hide, or Use an Object Action.<BR>When the spell ends, the target can’t move or take actions until after its next turn, as a wave of lethargy sweeps over it.",
            `Haste`
        ],
        [
            "hexed",
            /You place a curse on a creature that you can see within range/i,
            "You place a curse on a creature that you can see within range. Until the spell ends, you deal an extra 1d6 Necrotic damage to the target whenever you hit it with an attack roll. Also, choose one ability when you cast the spell. The target has Disadvantage on ability checks made with the chosen ability.<BR>If the target drops to 0 Hit Points before this spell ends, you can take a Bonus Action on a later turn to curse a new creature.",
            `Hexed`
        ],
        [
            "hexblade-curse",
            /Starting at 1st Level, you gain the ability to place a baleful curse on someone/i,
            "As a Bonus Action, choose one creature you can see within 30 feet of you. The target is Cursed for 1 minute. The curse ends early if the target dies, you die, or you are Incapacitated. Until the curse ends, you gain the following benefits:<BR>You gain a bonus to Damage Rolls against the Cursed target. The bonus equals your Proficiency Bonus.<BR>Any Attack roll you make against the Cursed target is a critical hit on a roll of 19 or 20 on The D20.<BR>If the Cursed target dies, you regain Hit Points equal to your Warlock level + your Charisma modifier (minimum of 1 hit point).<BR>You can’t use this feature again until you finish a short or Long Rest.",
            `Hexed2`
        ],
        [
            "hidden",
            /nonmatching string to prevent accidental triggering/i,
            "With the Hide action, you try to conceal yourself. To do so, you must succeed on a DC 15 Dexterity (Stealth) check while you’re Heavily Obscured or behind Three-Quarters Cover or Total Cover, and you must be out of any enemy’s line of sight; if you can see a creature, you can discern whether it can see you.<BR>On a successful check, you have the Invisible condition. Make note of your check’s total, which is the DC for a creature to find you with a Wisdom (Perception) check.<BR>The condition ends on you immediately after any of the following occurs: you make a sound louder than a whisper, an enemy finds you, you make an attack roll, or you cast a spell with a Verbal component.",
            `Hidden`
        ],
        [
            "TempHP",
            /nonmatching string to prevent accidental triggering/i,
            "Temporary Hit Points aren’t actual hit points; they are a buffer against damage, a pool of Hit Points that protect you from injury.<BR>When you have temporary Hit Points and take damage, the temporary Hit Points are lost first, and any leftover damage carries over to your normal Hit Points. For example, if you have 5 temporary Hit Points and take 7 damage, you lose the temporary Hit Points and then take 2 damage.<BR>Because temporary Hit Points are separate from your actual Hit Points, they can exceed your hit point maximum. A character can, therefore, be at full Hit Points and receive temporary Hit Points.<BR>Healing can’t restore temporary Hit Points, and they can’t be added together. If you have temporary Hit Points and receive more of them, you decide whether to keep the ones you have or to gain the new ones. For example, if a spell grants you 12 temporary Hit Points when you already have 10, you can have 12 or 10, not 22.<BR>If you have 0 Hit Points, receiving temporary Hit Points doesn’t restore you to consciousness or stabilize you. They can still absorb damage directed at you while you’re in that state, but only true Healing can save you.<BR>Unless a feature that grants you temporary Hit Points has a Duration, they last until they’re depleted or you finish a Long Rest.",
            `TempHP`
        ],
        [
            "favored",
            /mystical bond with Nature to mark the target as your Favored enemy/i,
            "Concentration.<BR>The first time on each of your turns that you hit the Favored enemy and deal damage to it, including when you mark it, you can increase that damage by 1d4.<BR>You can use this feature to mark a Favored enemy a number of times equal to your Proficiency bonus, and you regain all expended uses when you finish a Long Rest.<BR>This feature's extra damage increases when you reach certain levels in this class: to 1d6 at 6th Level and to 1d8 at 14th level.",
            `Marked`
        ],
        [
            "marked",
            /(mystically mark it as your quarry|You magically mark one creature you can see within range as your quarry)/i,
            "You magically mark one creature you can see within range as your quarry. Until the spell ends, you deal an extra 1d6 Force damage to the target whenever you hit it with an attack roll. You also have Advantage on any Wisdom (Perception or Survival) check you make to find it.<BR>If the target drops to 0 Hit Points before this spell ends, you can take a Bonus Action to move the mark to a new creature you can see within range.<BR>Using a Higher-Level Spell Slot. Your Concentration can last longer with a spell slot of level 3–4 (up to 8 hours) or 5+ (up to 24 hours).",
            `Marked2`
        ],
        [
            "raging",
            /On your turn, you can enter a rage as a Bonus Action/i,
            "While active, your Rage follows the rules below.<BR>Damage Resistance. You have Resistance to Bludgeoning, Piercing, and Slashing damage.<BR>Rage Damage. When you make an attack using Strength—with either a weapon or an Unarmed Strike—and deal damage to the target, you gain a bonus to the damage that increases as you gain levels as a Barbarian, as shown in the Rage Damage column of the Barbarian Features table.<BR>Strength Advantage. You have Advantage on Strength checks and Strength saving throws.<BR>No Concentration or Spells. You can’t maintain Concentration, and you can’t cast spells.<BR>Duration. The Rage lasts until the end of your next turn, and it ends early if you don Heavy armor or have the Incapacitated condition. If your Rage is still active on your next turn, you can extend the Rage for another round by doing one of the following:<BR>Make an attack roll against an enemy.<BR>Force an enemy to make a saving throw.<BR>Take a Bonus Action to extend your Rage.",
            `Raging`
        ],
        [
            "slowed",
            /You alter time around up to six creatures of your choice/i,
            "Each target must succeed on a Wisdom saving throw or be affected by this spell for the duration.<BR>An affected target’s Speed is halved, it takes a −2 penalty to AC and Dexterity saving throws, and it can’t take Reactions. On its turns, it can take either an action or a Bonus Action, not both, and it can make only one attack if it takes the Attack action. If it casts a spell with a Somatic component, there is a 25 percent chance the spell fails as a result of the target making the spell’s gestures too slowly.<BR>An affected target repeats the save at the end of each of its turns, ending the spell on itself on a success.",
            `Slow`
        ],
        [
            "Torch",
            /nonmatching string to prevent accidental triggering/i,
            "A Torch burns for 1 hour, casting Bright Light in a 20-foot radius and Dim Light for an additional 20 feet. When you take the Attack action, you can attack with the Torch, using it as a Simple Melee weapon. On a hit, the target takes 1 Fire damage.",
            `Torch`
        ],
        [
            "dying",
            /nonmatching string to prevent accidental triggering/i,
            "When a creature drops to 0 Hit Points, it either dies outright or falls unconscious, as explained below.<BR>Instant Death<BR>Here are the main ways a creature can die instantly.<BR>Monster Death.<BR>A monster dies the instant it drops to 0 Hit Points, although a Dungeon Master can ignore this rule for an individual monster and treat it like a character.<BR>Hit Point Maximum of 0.<BR>A creature dies if its Hit Point maximum reaches 0. Certain effects drain life energy, reducing a creature’s Hit Point maximum.<BR>Massive Damage.<BR>When damage reduces a character to 0 Hit Points and damage remains, the character dies if the remainder equals or exceeds their Hit Point maximum. For example, if your character has a Hit Point maximum of 12, currently has 6 Hit Points, and takes 18 damage, the character drops to 0 Hit Points, but 12 damage remains. The character then dies, since 12 equals their Hit Point maximum.<BR>Character Demise<BR>If your character dies, others might find a magical way to revive your character, such as with the Raise Dead spell. Or talk with the DM about making a new character to join the group.<BR>Falling<BR>Unconscious<BR>If you reach 0 Hit Points and don’t die instantly, you have the Unconscious condition until you regain any Hit Points, and you now face making Death Saving Throws (see below).<BR>Knocking Out a Creature<BR>When you would reduce a creature to 0 Hit Points with a melee attack, you can instead reduce the creature to 1 Hit Point and give it the Unconscious condition. It then starts a Short Rest, at the end of which that condition ends on it. The condition ends early if the creature regains any Hit Points or if someone takes an action to administer first aid to it, making a successful DC 10 Wisdom (Medicine) check.<BR>Death Saving Throws<BR>Whenever you start your turn with 0 Hit Points, you must make a Death Saving Throw to determine whether you creep closer to death or hang on to life. Unlike other saving throws, this one isn’t tied to an ability score. You’re in the hands of fate now.<BR>Three Successes/Failures.<BR>Roll 1d20. If the roll is 10 or higher, you succeed. Otherwise, you fail. A success or failure has no effect by itself. On your third success, you become Stable. On your third failure, you die.<BR>The successes and failures don’t need to be consecutive; keep track of both until you collect three of a kind. The number of both is reset to zero when you regain any Hit Points or become Stable.<BR>Rolling a 1 or 20.<BR>When you roll a 1 on the d20 for a Death Saving Throw, you suffer two failures. If you roll a 20 on the d20, you regain 1 Hit Point.<BR>Damage at 0 Hit Points.<BR>If you take any damage while you have 0 Hit Points, you suffer a Death Saving Throw failure. If the damage is from a Critical Hit, you suffer two failures instead. If the damage equals or exceeds your Hit Point maximum, you die.<BR>Stabilizing a Character<BR>You can take the Help action to try to stabilize a creature with 0 Hit Points, which requires a successful DC 10 Wisdom (Medicine) check.<BR>A Stable creature doesn’t make Death Saving Throws even though it has 0 Hit Points, but it still has the Unconscious condition. If the creature takes damage, it stops being Stable and starts making Death Saving Throws again. A Stable creature that isn’t healed regains 1 Hit Point after 1d4 hours.",
            `Dying`
        ],
        [
            "burrowing",
            /nonmatching string to prevent accidental triggering/i,
            "A creature that has a Burrow Speed can use that speed to move through sand, earth, mud, or ice. The creature can’t burrow through solid rock unless the creature has a trait that allows it to do so. See also “Speed.",
            `Burrowing`
        ],
        [
            "dodging",
            /nonmatching string to prevent accidental triggering/i,
            "If you take the Dodge action, you gain the following benefits: until the start of your next turn, any attack roll made against you has Disadvantage if you can see the attacker, and you make Dexterity saving throws with Advantage.<BR>You lose these benefits if you have the Incapacitated condition or if your Speed is 0.",
            `Dodging`
        ],
        [
            "inspiration",
            /nonmatching string to prevent accidental triggering/i,
            "If you (a player character) have Heroic Inspiration, you can expend it to reroll any die immediately after rolling it, and you must use the new roll.<BR>If you gain Heroic Inspiration but already have it, it’s lost unless you give it to a player character who lacks it.",
            `Inspiration`
        ],
        [
            "TemporaryHP",
            /nonmatching string to prevent accidental triggering/i,
            "Temporary Hit Points aren’t actual hit points; they are a buffer against damage, a pool of Hit Points that protect you from injury.<BR>When you have temporary Hit Points and take damage, the temporary Hit Points are lost first, and any leftover damage carries over to your normal Hit Points. For example, if you have 5 temporary Hit Points and take 7 damage, you lose the temporary Hit Points and then take 2 damage.<BR>Because temporary Hit Points are separate from your actual Hit Points, they can exceed your hit point maximum. A character can, therefore, be at full Hit Points and receive temporary Hit Points.<BR>Healing can’t restore temporary Hit Points, and they can’t be added together. If you have temporary Hit Points and receive more of them, you decide whether to keep the ones you have or to gain the new ones. For example, if a spell grants you 12 temporary Hit Points when you already have 10, you can have 12 or 10, not 22.<BR>If you have 0 Hit Points, receiving temporary Hit Points doesn’t restore you to consciousness or stabilize you. They can still absorb damage directed at you while you’re in that state, but only true Healing can save you.<BR>Unless a feature that grants you temporary Hit Points has a Duration, they last until they’re depleted or you finish a Long Rest.",
            `TempHP2`
        ]



    ]

    // CSS. Chat card styles are unchanged from 1.0.x so cards look the same.

    const CSS = {
        button: 'background-color:#702c91; border-style:none;border-radius:0px 0px 0px 0px; margin:3px 2px 3px 0px; text-decoration:none;display:inline-block;color:#e6e6e6; font-family:Arial; font-size:13px;	padding:0px 7px',
        publicButton: 'background-color:#702c91; border-style:none;border-radius:10px 0px 0px 10px; margin:3px 2px 3px 3px; text-decoration:none;display:inline-block;color:#e6e6e6; font-family:Arial; font-size:13px;	padding:0px 3px',
        markerButton: 'background-color:#702c91; border-style:none;border-radius:0px 10px 10px 0px; margin:3px 3px 3px 0px; text-decoration:none;display:inline-block;color:#e6e6e6; font-family:Arial; font-size:13px;	padding:0px 3px',
        saveButton: 'background-color:#ce0f69; border-width:0px;border-radius:13px; margin:3px; text-transform:capitalize;text-decoration:none;display:inline-block;color:#fff; font-family:Arial; font-size:13px;	padding:0px 7px',
        groupSaveButton: 'background-color:#ce0f69; border-width:0px;border-radius:13px 0px 0px 13px; margin:3px 1px 3px 3px; text-transform:capitalize;text-decoration:none;display:inline-block;color:#fff; font-family:Arial; font-size:13px;	padding:0px 7px',
        applyDamageButton: 'background-color:#ce0f69; border-width:0px;border-radius:0px 13px 13px 0px; margin:3px 3px 3px 1px; text-transform:capitalize;text-decoration:none;display:inline-block;color:#fff; font-family:Arial; font-size:13px;	padding:0px 7px',
        simpleButton: 'background-color:#702c91 !important; border-style:none !important;border-radius:2px; margin:3px 2px 3px 0px; text-decoration:none;display:inline-block;color:#e6e6e6 !important; font-family:Arial; font-size:13px;	padding:0px 7px',
        conditionName: 'background-color:#702c91; border-style:none;border-radius:6px 6px 0px 0px; margin:-8px -8px 3px -8px; font-weight:bold;text-transform:capitalize;text-decoration:none;display:block;text-align:center;color:#e6e6e6; font-family:Arial; font-size:13px;	padding:0px 7px',
        report: 'display: block; background-color:#aaa; border-radius:6px; text-decoration:none;color:#111; font-family:Arial; font-size:13px; padding: 8px;',
        buttonBox: 'position:relative;left: -5px; top: -30px; margin-bottom: -34px; min-height:30px; border: solid 1px #444; border-radius:4px; background-color:#000; color:#ddd; display:block',
        buttonBoxUnshifted: 'position:relative;left: -5px; min-height:30px; border: solid 1px #444; border-radius:4px; background-color:#000;display:block',
        reportName: 'font-weight:bold; margin: 0px 2px 0px 3px; color:#ddd',

        // Help handout panel ("gray mode")
        panel: 'background-color:#9a9a9a; border:1px solid #555; border-radius:4px; padding:4px; color:#000000; font-family:Arial; font-size:13px;',
        headerBar: 'background-color:#3a3a3a; color:#eeeeee; padding:4px 6px; border-radius:3px; margin-bottom:4px; overflow:hidden;',
        headerTitle: 'float:left; font-weight:bold; font-size:15px; color:#eeeeee; line-height:22px;',
        headerButtons: 'float:right;',
        tab: 'display:inline-block; background-color:#666666 !important; color:#eeeeee !important; border:1px solid #222 !important; border-radius:3px; padding:1px 8px; margin-left:3px; text-decoration:none; font-size:13px;',
        tabActive: 'display:inline-block; background-color:#d6d6d6 !important; color:#000000 !important; border:1px solid #222 !important; border-radius:3px; padding:1px 8px; margin-left:3px; text-decoration:none; font-size:13px; font-weight:bold;',
        section: 'background-color:#d6d6d6; border:1px solid #777; border-radius:3px; padding:4px 6px; margin:4px 0px; color:#000000;',
        sectionTitle: 'font-weight:bold; color:#000000; margin-bottom:3px;',
        uiButton: 'display:inline-block; background-color:#555555 !important; color:#ffffff !important; border:1px solid #333 !important; border-radius:3px; padding:1px 6px; margin:2px 3px 2px 0px; text-decoration:none; font-size:12px;',
        uiButtonOn: 'display:inline-block; background-color:#702c91 !important; color:#ffffff !important; border:1px solid #333 !important; border-radius:3px; padding:1px 6px; margin:2px 3px 2px 0px; text-decoration:none; font-size:12px;',
        uiButtonDanger: 'display:inline-block; background-color:#8a2a2a !important; color:#ffffff !important; border:1px solid #333 !important; border-radius:3px; padding:1px 6px; margin:2px 3px 2px 0px; text-decoration:none; font-size:12px;',
        table: 'width:100%; border-collapse:collapse; background-color:#d6d6d6; color:#000000;',
        th: 'background-color:#3a3a3a; color:#eeeeee; text-align:left; padding:3px 4px; font-size:12px;',
        td: 'border-top:1px solid #999; padding:3px 4px; vertical-align:top; font-size:12px; color:#000000;',
        tdNarrow: 'border-top:1px solid #999; padding:3px 4px; vertical-align:top; font-size:12px; width:1%; text-align:center; color:#000000;',
        plainLink: 'color:#000000 !important; background-color:transparent !important; border:none !important; padding:0px; text-decoration:underline;',
        code: 'font-family:monospace; font-size:11px; color:#000000; word-break:break-all;',
        markerLink: 'display:inline-block; background-color:transparent !important; border:none !important; padding:0px; text-decoration:none;',
        markerName: 'font-size:10px; color:#333333; word-break:break-all;',
        problem: 'color:#7a0000; margin:2px 0px;',
        pickerCell: 'float:left; width:64px; height:58px; margin:2px; padding:2px; text-align:center; border:1px solid #999; border-radius:3px; background-color:#eeeeee; overflow:hidden;',
        pickerCellCurrent: 'float:left; width:64px; height:58px; margin:2px; padding:1px; text-align:center; border:2px solid #702c91; border-radius:3px; background-color:#ffffff; overflow:hidden;',
        clear: 'clear:both;',
        whisperCard: 'background-color:#d6d6d6; border:1px solid #555; border-radius:4px; padding:4px 6px; color:#000000; font-family:Arial; font-size:13px;',
        whisperTitle: 'background-color:#3a3a3a; color:#eeeeee; font-weight:bold; padding:2px 6px; margin:-4px -6px 4px -6px; border-radius:3px 3px 0px 0px;'
    };

    const printChar = '<span style="font-family: pictos">w</span>';

    // Logger

    const Logger = {
        log: (m) => log(`${scriptName} | ${m}`),
        debug: (m) => { if (DEBUG) log(`${scriptName} [DEBUG] | ${m}`); },
        error: (m) => log(`${scriptName} [ERROR] | ${m}`)
    };

    // State

    const State = {
        initialize: () => {
            const s = state[scriptName];
            if (!s || s.version !== schemaVersion) {
                Logger.log(`Updating schema to v${schemaVersion}`);
                state[scriptName] = {
                    version: schemaVersion,
                    helpMode: 'help',
                    pickerEntry: '',
                    concentrationBar: 'bar1',
                    gmOnlyMigrated: false
                };
            }
        },
        get: () => state[scriptName]
    };

    // Utilities

    const esc = (s) => String(s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const decodeEntities = (s) => String(s)
        .replace(/&#(\d+);/g, (m, n) => String.fromCharCode(parseInt(n, 10)))
        .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

    // Values that went through a button href may carry %3A for colons
    const decodeValue = (s) => decodeEntities(String(s || '')).replace(/%3A/gi, ':').trim();

    // Text placed in a handout href: no colons (Roll20 drops such links), no quotes
    const hrefSafe = (s) => String(s).replace(/:/g, '%3A').replace(/"/g, '&quot;');

    // Default text for a ?{} query inside a handout href. Double-encoded so the href
    // reaches Roll20 holding numeric entities, as a chat button would.
    const queryDefault = (s) => String(s).replace(/[&|}{,@%[\]:"<>?]/g, (c) => `&amp;#${c.charCodeAt(0)};`);

    const stripHTML = (s) => String(s)
        .replace(/<BR\s*\/?>/gi, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    const titleText = (s) => esc(decodeEntities(stripHTML(s)));

    const getPlayerName = (playerid) => {
        if (!playerid || playerid === 'API') return 'gm';
        const p = getObj('player', playerid);
        return p ? p.get('_displayname') : 'gm';
    };

    const isGMorAPI = (playerid) => playerid === 'API' || playerIsGM(playerid);

    // Marker names on a token, lowercased, with ::id and @number removed
    const tokenMarkerNames = (token) => (token.get('statusmarkers') || '')
        .split(',')
        .filter(s => s.length)
        .map(s => s.replace(/@\d+$/, '').split('::')[0].toLowerCase());

    const markerKey = (marker) => String(marker || '').replace(/;;.*$/, '').split('::')[0].trim().toLowerCase();

    const getHandout = (name) => findObjs({ _type: 'handout', name })[0];

    const handoutURL = (h) => (h ? `https://journal.roll20.net/handout/${h.id}` : '');

    // Journal links need an inner span or Roll20 forces its own link color
    const journalButton = (label, h, style = CSS.uiButton, title = '') =>
        h ? `<a href="${handoutURL(h)}" style="${style}"${title ? ` title="${esc(title)}"` : ''}><span style="color:#ffffff;">${label}</span></a>` : '';

    const cmdButton = (label, href, style = CSS.uiButton, title = '') =>
        `<a href="${href}" style="${style}"${title ? ` title="${esc(title)}"` : ''}>${label}</a>`;

    const hasLib = () => 'undefined' !== typeof libTokenMarkers &&
        !['getStatus', 'getStatuses', 'getOrderedList'].find(k => 'function' !== typeof libTokenMarkers[k]);

    // True only if a marker with exactly this name exists in the game
    const markerExists = (marker) => {
        if (!marker || !marker.length || !hasLib()) return false;
        const match = /(@\d+$|:)/.exec(marker);
        const key = marker.slice(0, match ? match.index : marker.length);
        const status = libTokenMarkers.getStatus(key);
        return !!status && status.getName() === marker;
    };

    const markerImage = (marker, height = 12) => {
        if (!hasLib() || !marker) return '';
        const status = libTokenMarkers.getStatus(String(marker).replace(/;;.*$/, '').split('::')[0]);
        if (status && status.url && status.url.length) {
            return `<img src="${status.url}" style="margin-top:-1px; height:${height}px;">`;
        }
        return '';
    };

    // Marker image for the Configure table and picker, colored dot for color markers
    const markerHTML = (status, size = 20) => {
        if (status && status.url && status.url.length) {
            return `<img src="${status.url}" style="height:${size}px; width:${size}px;">`;
        }
        if (status && typeof status.getHTML === 'function') {
            try { return status.getHTML(size / 20); } catch (e) { /* fall through */ }
        }
        return `<span style="font-family:pictos; font-size:${size - 4}px; color:#333;">L</span>`;
    };

    const has2024Sheet = () => {
        const markers = hasLib() ? libTokenMarkers.getOrderedList() : [];
        if (markers.find(m => /^sheet-/i.test(m.getName()))) return true;
        return !!findObjs({ _type: 'character' }).find(c => /dnd2024/i.test(c.get('charactersheetname') || ''));
    };

    const hasEasyToRead = () => markerExists('Hexed3');

    // Output

    const Output = {
        raw: (speaker, text) => {
            if (/@\{/.test(text)) Logger.error('Outgoing message contains a raw @{ reference');
            sendChat(speaker, text, null, { noarchive: true });
        },
        // Whisper by player id; never by msg.who
        whisper: (playerid, html, speaker = '') => {
            Output.raw(speaker, `/w "${getPlayerName(playerid)}" ${html}`);
        },
        whisperGM: (html, speaker = '') => Output.raw(speaker, `/w gm ${html}`),
        public: (html, speaker = '') => Output.raw(speaker, html),
        card: (playerid, title, body) => {
            Output.whisper(playerid, `<div style="${CSS.whisperCard}"><div style="${CSS.whisperTitle}">${title}</div>${body}</div>`, scriptName);
        }
    };

    // Condition data: parse, serialize, load, save

    let conditionsArray = [];
    let concentrationMarker = DEFAULT_CONCENTRATION_MARKER;
    let loadProblems = [];

    const updateConcentrationMarker = () => {
        const entry = conditionsArray.find(([k]) => String(k).toLowerCase() === 'concentrating');
        concentrationMarker = (entry && entry[3]) ? entry[3] : DEFAULT_CONCENTRATION_MARKER;
    };

    // Same block format as 1.0.x; returns entries plus any problems found
    const deserialize = (notes) => {
        const problems = [];
        const text = decodeEntities(String(notes || '')
            .replace(/^\s*<pre[^>]*>/i, '')
            .replace(/<\/pre>\s*$/i, ''));
        const blocks = text.split(/\r?\n\s*\r?\n/).map(b => b.trim()).filter(b => b.length);
        const entries = [];
        blocks.forEach((block, i) => {
            const lines = block.split(/\r?\n/);
            if (lines.length !== 4) {
                problems.push({ type: 'lines', text: `Entry ${i + 1} ("${lines[0]}") has ${lines.length} lines instead of 4 and is ignored.` });
                return;
            }
            const [key, regexStr, description, label] = lines.map(l => l.replace(/\s+$/, ''));
            const m = regexStr.match(/^\/(.+)\/([gimsuy]*)$/);
            let regex = /.^/;
            let regexOK = false;
            if (m) {
                try { regex = new RegExp(m[1], m[2]); regexOK = true; } catch (e) { /* reported below */ }
            }
            if (!regexOK) problems.push({ type: 'regex', name: key, text: `"${key}": the search code (line 2) is not a valid regular expression.` });
            entries.push([key, regex, description, label.trim()]);
        });
        return { entries, problems };
    };

    const serialize = (entries) => {
        const content = entries.map(([key, regex, description, label]) => `${key}\n${regex.toString()}\n${description}\n${label}`).join('\n\n');
        return `<pre>${content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`;
    };

    const validate = (entries) => {
        const problems = [];
        const seen = {};
        entries.forEach(([key, , , label]) => {
            const k = String(key).toLowerCase();
            if (seen[k]) problems.push({ type: 'duplicate', name: key, text: `"${key}" appears more than once.` });
            seen[k] = true;
            if (!label || !label.length) {
                problems.push({ type: 'marker', name: key, text: `"${key}" has no marker name (line 4).` });
            } else if (hasLib() && !/^sheet-/i.test(label) && !markerExists(label.replace(/;;.*$/, '').split('::')[0])) {
                problems.push({ type: 'marker', name: key, text: `"${key}": no marker named "${label}" exists in this game.` });
            }
        });
        if (!entries.find(([k]) => String(k).toLowerCase() === 'concentrating')) {
            problems.push({ type: 'concentrating', text: `There is no "concentrating" entry. Concentration checks use the default marker (${DEFAULT_CONCENTRATION_MARKER}).` });
        }
        return problems;
    };

    const getProblems = () => loadProblems.concat(validate(conditionsArray));

    const mergeDescriptions = (originalArray, newConditions) => originalArray.map(([key, regex, desc, marker]) => {
        const match = newConditions.find(d => d[0] === key);
        return [key, regex, match ? match[1] : desc, marker];
    });

    // Write entries to the handout and use them right away (no read-back)
    const saveConditions = (entries) => {
        let h = getHandout(DATA_HANDOUT);
        if (!h) h = createObj('handout', { name: DATA_HANDOUT, inplayerjournals: '', archived: false });
        h.set({ notes: serialize(entries) });
        conditionsArray = entries;
        loadProblems = [];
        updateConcentrationMarker();
        HelpHandout.refreshIfConfig();
    };

    const loadConditions = (callback) => {
        const h = getHandout(DATA_HANDOUT);
        if (!h) {
            Logger.log(`Handout '${DATA_HANDOUT}' not found. Creating it with the default configuration.`);
            saveConditions(defaultConditionsArray.map(e => e.slice()));
            if (callback) callback();
            return;
        }
        h.get('notes', (notes) => {
            const { entries, problems } = deserialize(notes);
            if (entries.length) {
                conditionsArray = entries;
            } else {
                Logger.error(`No valid conditions found in '${DATA_HANDOUT}'.`);
            }
            loadProblems = problems;
            updateConcentrationMarker();
            if (callback) callback();
        });
    };

    const findEntry = (name) => {
        const n = String(name || '');
        return conditionsArray.find(([k]) => k === n) || conditionsArray.find(([k]) => String(k).toLowerCase() === n.toLowerCase());
    };

    const validName = (name) => /^[A-Za-z0-9_-]+$/.test(name);

    // Copies the live handout to the archived backup, then runs next()
    const backup = (next) => {
        const live = getHandout(DATA_HANDOUT);
        if (!live) { next(); return; }
        live.get('notes', (notes) => {
            let b = getHandout(BACKUP_HANDOUT);
            if (!b) b = createObj('handout', { name: BACKUP_HANDOUT, inplayerjournals: '', archived: true });
            b.set({ notes: notes || '', archived: true, inplayerjournals: '' });
            next();
        });
    };

    // Chat card buttons (unchanged look)

    const makeButton = (conditionName, descriptionText, tokenMarker, tokenID) => {
        let tmLabel = '<span style="font-family: pictos">L</span>';
        const img = markerImage(tokenMarker);
        if (img) tmLabel = img;
        const title = titleText(descriptionText);
        const ids = tokenID ? ` --ignore-selected --ids ${tokenID}` : '';
        return `<div style="display:inline-block"><a href="!pcondef ${conditionName}" title="${title}" style="${CSS.publicButton}">${printChar}</a><a href="!condef ${conditionName}" title="${title}" style="${CSS.button}">${conditionName}</a><a href="!condef-toggle ${tokenMarker}${ids}" style="${CSS.markerButton}">${tmLabel}</a></div>`;
    };

    // Help handout (Help and Configure modes)

    const HelpHandout = (() => {

        const getOrCreate = () => {
            let h = getHandout(HELP_HANDOUT);
            if (!h) h = createObj('handout', { name: HELP_HANDOUT, inplayerjournals: '', archived: false });
            if (h.get('avatar') !== HELP_AVATAR) h.set({ avatar: HELP_AVATAR });
            return h;
        };

        const header = (mode) => `<div style="${CSS.headerBar}">` +
            `<div style="${CSS.headerTitle}">Condefinition <span style="font-weight:normal; font-size:11px;">v${version}</span></div>` +
            `<div style="${CSS.headerButtons}">` +
            cmdButton('Help', '!condef --mode help', mode === 'help' ? CSS.tabActive : CSS.tab) +
            cmdButton('Configure', '!condef --mode config', mode === 'config' ? CSS.tabActive : CSS.tab) +
            `</div></div>`;

        const helpBody = () => {
            const dataLink = journalButton('Condefinitions handout', getHandout(DATA_HANDOUT));
            return `<h2>Condefinition</h2>` +
            `<h3>What it does</h3>` +
            `<p>Condefinition reads incoming roll templates and looks for imposed conditions and saving throws. It displays buttons in chat that let you apply the matching token marker, define the condition, track concentration, roll saving throws, and apply damage from effects that call for a saving throw.</p>` +
            `<ul>` +
            `<li>If the roll template contains a saving throw, a button rolls that save for a target. With <b>GroupCheck</b> installed it runs a GroupCheck save. With <b><a href="https://app.roll20.net/forum/post/3631602/script-groupcheck-roll-checks-saves-et-cetera-for-many-tokens-at-once/?pageforid=4359153#post-4359153">Apply Damage</a></b> also installed, it walks through the save and applies damage.</li>` +
            `<li>If the roll template imposes a condition, a button defines it. Cross-references in a definition become links. Hover over the button to read the text, or send it to yourself or to everyone.</li>` +
            `<li>The marker part of the button toggles the condition's marker on selected tokens. This needs <b>TokenMod</b> and <b>libTokenMarkers</b>.</li>` +
            `<li>Besides the official conditions, it tracks common effects that benefit from markers, such as Raging, Hunter's Mark and Hexblade's Curse.</li>` +
            `<li>The Concentrating marker also tracks concentration and prompts for a Constitution save when the token takes damage.</li>` +
            `<li>Works on Jumpgate with the 2014 and 2024 D&amp;D 5e sheets.</li>` +
            `</ul>` +
            `<h3>What it can't do</h3>` +
            `<ul>` +
            `<li>It is built for GMs running NPCs. Players see buttons for their own rolls, but not every feature is available to them.</li>` +
            `<li>Conditions are tracked by token marker, not on the character sheet, so each goblin can have its own conditions. The exception is Condition Sync on the 2024 sheet (see Configuration).</li>` +
            `<li>Some condition wording may be missed, especially in content that doesn't follow the official style.</li>` +
            `<li>Buttons and definitions are whispered to whoever made the roll, and to the GM.</li>` +
            `</ul>` +
            `<h3>Helper scripts</h3>` +
            `<ul><li>Required: <b>TokenMod</b>, <b>libTokenMarkers</b></li><li>Recommended: <b>GroupCheck</b>, <b>Apply Damage</b></li></ul>` +
            `<h2>Operation</h2>` +
            `<h3>Buttons</h3>` +
            `<p>Each condition button has three parts. The middle part whispers the definition to you. The word balloon on the left posts the definition to everyone. The marker on the right toggles that marker on all selected tokens.</p>` +
            `<p><img src="https://files.d20.io/images/442935594/yOS7eoRAux8WyT5rvSFaLg/original.png?1748567284"></p>` +
            `<h3>List all condition definitions</h3>` +
            `<p>Type <code>!condef --all</code> to show buttons for all official conditions. The script tracks more effects than these.</p>` +
            `<p><img src="https://files.d20.io/images/442933995/z7UHtU9JRZgfR0p0vx_H4g/original.png?1748566537"></p>` +
            `<h3>Concentration</h3>` +
            `<p>When a token with the Concentrating marker loses hit points, the script posts a button for the Constitution save with the right DC (half the damage, minimum 10, maximum 30). The hit point bar it watches is set in Configure mode (bar 1 by default). This needs <b>GroupCheck</b> configured for your sheet.</p>` +
            `<p><img src="https://files.d20.io/images/442936255/oTJKREx0B8Dwp5TQ6VGxyg/original.png?1748567553"></p>` +
            `<h3>Report</h3>` +
            `<p>Select any number of tokens and type <code>!condef --report</code>. Each selected token gets a row of buttons for its tracked conditions. The marker buttons in a report affect only that token, and it does not need to be selected.</p>` +
            `<p><img src="https://files.d20.io/images/442937172/myYkaSLzPA8hqYG9xKlu_g/original.png?1748568068"></p>` +
            `<h3>Abilities that force saving throws</h3>` +
            `<p>This needs <b>GroupCheck</b> and <b>Apply Damage</b>, and the spell or feature must be sent to chat with its description. The left half of the button rolls the save for all selected tokens; the right half walks through applying damage. It works with a mix of 2014 and 2024 tokens.</p>` +
            `<p><img src="https://files.d20.io/images/442940114/kWl_PCGDYV8f_9cs_jw_Yw/original.png?1748569736"></p>` +
            `<p><img src="https://files.d20.io/images/442941123/VzdgD5qvSLHRqwKBX2rXNw/original.png?1748570402"></p>` +
            `<h2>Configuration</h2>` +
            `<p>Click <b>Configure</b> at the top of this handout. Each condition is a row:</p>` +
            `<ul>` +
            `<li><b>Marker:</b> click the marker image to choose from every marker in the game: Roll20's defaults, your custom sets, and the 2024 sheet markers.</li>` +
            `<li><b>Name:</b> click to rename. Names are one word (letters, numbers, - and _).</li>` +
            `<li><b>Description:</b> edit these in the ${dataLink || 'Condefinitions handout'}; Roll20's prompt box is too small for long text.</li>` +
            `<li><b>Search code:</b> the regular expression that finds the condition in chat. Click to edit. Invalid code is rejected.</li>` +
            `<li><b>Duplicate</b> and <b>Delete</b> each entry, or <b>Add Entry</b> at the bottom.</li>` +
            `</ul>` +
            `<p>Changes take effect immediately.</p>` +
            `<h3>Presets</h3>` +
            `<p>Presets replace the configuration with a default set: Roll20's default markers or the Easy to Read marker set (shown only if installed), with 2014 or 2024 definitions. Before any preset, the current configuration is copied to an archived handout called "${BACKUP_HANDOUT}". <b>Restore Backup</b> swaps it back.</p>` +
            `<h3>Condition Sync (2024 sheet)</h3>` +
            `<p>Condition Sync keeps sheet conditions and token markers in step. It uses marker names such as <code>sheet-blinded</code>. The <b>Condition Sync marker names</b> preset changes the marker of the 16 synced conditions to those names and leaves everything else alone.</p>` +
            `<h3>Editing the handout directly</h3>` +
            `<p>Advanced users can edit the ${dataLink || 'Condefinitions handout'} by hand. Each entry is four lines, separated by an empty line:</p>` +
            `<ol><li>The condition name</li><li>The search code (regular expression)</li><li>The definition, all on one line; simple HTML is allowed</li><li>The token marker name</li></ol>` +
            `<p>The text must be plain text inside a code block (the Code style in the editor). Changes are picked up when the handout is saved. If they are not, click <b>Reload from Handout</b> in Configure mode. Keep a copy before making large changes.</p>` +
            `<p><img src="https://files.d20.io/images/442943259/dwGOgHA6nb3a8fRJIat8Dw/original.png?1748571846"></p>` +
            `<h2>Commands</h2>` +
            `<ul>` +
            `<li><code>!condef --help</code> / <code>!condef --config</code>: open this handout in Help or Configure mode</li>` +
            `<li><code>!condef &lt;name&gt;</code>: whisper a definition; <code>!condef --define &lt;name&gt; --public</code> posts it to everyone</li>` +
            `<li><code>!condef --all</code>: buttons for all official conditions</li>` +
            `<li><code>!condef --report</code>: condition buttons for the selected tokens</li>` +
            `<li><code>!condef --toggle &lt;marker&gt; [--ids id,id]</code>: toggle a marker on the given or selected tokens</li>` +
            `<li><code>!condef --reload</code>: reload from the Condefinitions handout</li>` +
            `</ul>` +
            `<p>The 1.0 commands (<code>!pcondef</code>, <code>!condef-all</code>, <code>!condef-report</code>, <code>!condef-toggle</code>, <code>!condef-config</code>, <code>!condef-help</code>, the reset commands, <code>!condef-sheetmarkers</code>, <code>!condef-loadconditions</code>) still work.</p>`;
        };

        const presetButton = (key) => cmdButton(PRESETS[key],
            `!condef --preset ${key} --confirm ?{Replace the current configuration? A backup is kept.|No|Yes}`);

        const configBody = () => {
            const s = State.get();
            const dataHandout = getHandout(DATA_HANDOUT);
            const sheet = has2024Sheet();
            let html = '';

            // Marker picker, when open
            if (s.pickerEntry && findEntry(s.pickerEntry)) html += pickerPanel(findEntry(s.pickerEntry), sheet);

            // Problems
            const problems = getProblems();
            if (problems.length) {
                html += `<div style="${CSS.section}"><div style="${CSS.sectionTitle}">Problems</div>` +
                    problems.map(p => {
                        let fix = '';
                        if (p.name && p.type === 'marker') fix = cmdButton('Fix', `!condef --picker ${hrefSafe(p.name)}`);
                        if (p.name && p.type === 'regex' && findEntry(p.name)) fix = cmdButton('Fix', regexHref(findEntry(p.name)));
                        if (p.name && p.type === 'duplicate') fix = cmdButton('Rename', renameHref(p.name));
                        return `<div style="${CSS.problem}">${esc(p.text)} ${fix}</div>`;
                    }).join('') + `</div>`;
            }

            // Presets
            html += `<div style="${CSS.section}"><div style="${CSS.sectionTitle}">Presets</div>` +
                presetButton('generic2014') + presetButton('generic2024') +
                (hasEasyToRead() ? presetButton('easy2014') + presetButton('easy2024') : '') +
                (sheet ? presetButton('sheet') : '') +
                `<br>` +
                (getHandout(BACKUP_HANDOUT) ? cmdButton('Restore Backup', '!condef --restore --confirm ?{Swap the backup and the current configuration?|No|Yes}') : '') +
                cmdButton('Reload from Handout', '!condef --reload') +
                journalButton('Open Condefinitions Handout', dataHandout) +
                `</div>`;

            // Settings
            html += `<div style="${CSS.section}"><div style="${CSS.sectionTitle}">Settings</div>` +
                `Concentration check watches: ` +
                ['bar1', 'bar2', 'bar3'].map(b => cmdButton(b.replace('bar', 'Bar '), `!condef --bar ${b}`, s.concentrationBar === b ? CSS.uiButtonOn : CSS.uiButton)).join('') +
                `</div>`;

            // Condition table
            html += `<table style="${CSS.table}"><tr>` +
                `<th style="${CSS.th}">Marker</th><th style="${CSS.th}">Name</th><th style="${CSS.th}">Description</th><th style="${CSS.th}">Search code</th><th style="${CSS.th}"></th></tr>` +
                conditionsArray.map(entry => conditionRow(entry, dataHandout)).join('') +
                `</table>` +
                `<div style="margin-top:4px;">${cmdButton('Add Entry', '!condef --add --value ?{Name for the new entry (one word)}')}</div>`;

            return html;
        };

        const renameHref = (name) => `!condef --rename ${hrefSafe(name)} --value ?{New name (one word)|${queryDefault(name)}}`;
        const regexHref = ([name, regex]) => `!condef --regex ${hrefSafe(name)} --value ?{Search code (regular expression)|${queryDefault(regex.toString())}}`;

        const conditionRow = (entry, dataHandout) => {
            const [name, regex, description, marker] = entry;
            const status = (hasLib() && marker) ? libTokenMarkers.getStatus(marker.replace(/;;.*$/, '').split('::')[0]) : null;
            const found = marker && (markerExists(marker.replace(/;;.*$/, '').split('::')[0]) || /^sheet-/i.test(marker));
            const plain = decodeEntities(stripHTML(description));
            const short = plain.length > 80 ? `${plain.slice(0, 80)}…` : plain;
            const isConc = String(name).toLowerCase() === 'concentrating';
            const deleteQuery = isConc
                ? `?{Delete ${queryDefault(name)}? Concentration tracking will use the default marker.|No|Yes}`
                : `?{Delete ${queryDefault(name)}?|No|Yes}`;
            return `<tr>` +
                `<td style="${CSS.tdNarrow}"><a href="!condef --picker ${hrefSafe(name)}" style="${CSS.markerLink}" title="Choose a marker">${found ? markerHTML(status) : markerHTML(null)}</a><div style="${CSS.markerName}">${esc(marker || '(none)')}</div></td>` +
                `<td style="${CSS.td}"><a href="${renameHref(name)}" style="${CSS.plainLink}" title="Rename">${esc(name)}</a></td>` +
                `<td style="${CSS.td}" title="${esc(plain)}">${esc(short)} ${journalButton('Edit', dataHandout, CSS.uiButton, 'Edit descriptions in the Condefinitions handout')}</td>` +
                `<td style="${CSS.td}"><a href="${regexHref(entry)}" style="${CSS.plainLink}" title="Edit search code"><span style="${CSS.code}">${esc(regex.toString())}</span></a></td>` +
                `<td style="${CSS.tdNarrow}">` +
                cmdButton('Duplicate', `!condef --duplicate ${hrefSafe(name)}`) +
                cmdButton('Delete', `!condef --delete ${hrefSafe(name)} --confirm ${deleteQuery}`, CSS.uiButtonDanger) +
                `</td></tr>`;
        };

        const pickerPanel = (entry, sheet) => {
            const [name, , , current] = entry;
            const cur = markerKey(current);
            const list = hasLib() ? libTokenMarkers.getOrderedList() : [];
            const groups = { sheet: [], custom: [], defaults: [] };
            const counts = {};
            list.forEach(m => {
                const n = m.getName();
                counts[n.toLowerCase()] = (counts[n.toLowerCase()] || 0) + 1;
                if (/^sheet-/i.test(n)) groups.sheet.push(m);
                else if (/::/.test(m.getTag() || '')) groups.custom.push(m);
                else groups.defaults.push(m);
            });
            const cell = (m) => {
                const n = m.getName();
                const style = n.toLowerCase() === cur ? CSS.pickerCellCurrent : CSS.pickerCell;
                const dup = counts[n.toLowerCase()] > 1 ? `<div style="${CSS.problem}; font-size:9px;">duplicate name</div>` : '';
                return `<div style="${style}"><a href="!condef --setmarker ${hrefSafe(name)} --value ${hrefSafe(n)}" style="${CSS.markerLink}" title="${esc(n)}">${markerHTML(m, 24)}</a><div style="${CSS.markerName}">${esc(n)}</div>${dup}</div>`;
            };
            const group = (title, arr) => arr.length
                ? `<div style="${CSS.sectionTitle}; margin-top:4px;">${title}</div>${arr.map(cell).join('')}<div style="${CSS.clear}"></div>`
                : '';
            return `<div style="${CSS.section}"><div style="${CSS.sectionTitle}">Choose a marker for "${esc(name)}" ${cmdButton('Cancel', '!condef --picker')}</div>` +
                (sheet ? group('2024 sheet markers', groups.sheet) : '') +
                group('Custom markers', groups.custom) +
                group('Roll20 default markers', groups.defaults) +
                (list.length ? '' : `<div style="${CSS.problem}">libTokenMarkers is not installed, so markers can't be listed.</div>`) +
                `</div>`;
        };

        const render = () => {
            const h = getOrCreate();
            const mode = State.get().helpMode === 'config' ? 'config' : 'help';
            const body = mode === 'config' ? configBody() : helpBody();
            h.set({ notes: `<div style="${CSS.panel}">${header(mode)}${mode === 'config' ? body : `<div style="background-color:#ffffff; color:#000000; padding:6px; border-radius:3px;">${body}</div>`}</div>` });
            return h;
        };

        const refreshIfConfig = () => {
            if (State.get() && State.get().helpMode === 'config') render();
        };

        return { render, refreshIfConfig, getOrCreate };
    })();

    // Concentration

    const concentrationCheck = (obj, prev) => {
        const bar = `${State.get().concentrationBar || 'bar1'}_value`;
        const markers = tokenMarkerNames(obj);
        const key = markerKey(concentrationMarker);
        if (!(markers.includes(key) || obj.get(`status_${concentrationMarker}`))) return;
        const before = parseFloat(prev[bar]);
        const after = parseFloat(obj.get(bar));
        if (isNaN(before) || isNaN(after) || after >= before) return;
        const dc = Math.min(30, Math.max(10, Math.floor((before - after) / 2)));
        Output.raw('gm', `! &{template:spell} {{name=Concentration}}{{savedc=${dc}}} {{description=Make a DC ${dc} Constitution saving throw}}{{Concentration=1}}`);
    };

    // Parser. --value takes the rest of the line as-is, so it must come last.

    const Parser = {
        parse: (content) => {
            let text = content.trim();
            let value = null;
            const vi = text.search(/\s--value(\s|$)/);
            if (vi >= 0) {
                value = text.slice(vi).replace(/^\s--value\s?/, '');
                text = text.slice(0, vi);
            }
            const tokens = text.split(/\s+/);
            const command = tokens.shift();
            const args = {};
            const positional = [];
            let key = null;
            tokens.forEach(t => {
                if (/^--/.test(t)) {
                    key = t.replace(/^--/, '').toLowerCase();
                    args[key] = true;
                } else if (key) {
                    args[key] = args[key] === true ? t : `${args[key]} ${t}`;
                } else {
                    positional.push(t);
                }
            });
            if (value !== null) args.value = value;
            return { command, args, positional };
        }
    };

    // Commands

    const Commands = {

        root: (msg, parsed) => {
            const { args, positional } = parsed;
            const pid = msg.playerid;
            const gmOnly = (fn) => { if (isGMorAPI(pid)) fn(); };

            if (args.mode) return gmOnly(() => Commands.setMode(args.mode === 'config' ? 'config' : 'help'));
            if (args.help) return gmOnly(() => Commands.open(pid, 'help'));
            if (args.config) return gmOnly(() => Commands.open(pid, 'config'));
            if (args.all) return Commands.all();
            if (args.report) return Commands.report(msg);
            if (args.toggle) return Commands.toggle(msg, args.toggle === true ? '' : args.toggle, args.ids);
            if (args.define) return Commands.define(msg, args.define === true ? '' : args.define, !!args.public);
            if (args.preset) return gmOnly(() => Commands.preset(pid, String(args.preset), args.confirm));
            if (args.restore) return gmOnly(() => Commands.restore(args.confirm));
            if (args.reload) return gmOnly(() => Commands.reload(pid));
            if (args.bar) return gmOnly(() => Commands.setBar(String(args.bar)));
            if (args.picker) return gmOnly(() => Commands.picker(args.picker === true ? '' : decodeValue(args.picker)));
            if (args.setmarker) return gmOnly(() => Commands.setMarker(decodeValue(args.setmarker), decodeValue(args.value)));
            if (args.rename) return gmOnly(() => Commands.rename(pid, decodeValue(args.rename), decodeValue(args.value)));
            if (args.regex) return gmOnly(() => Commands.setRegex(pid, decodeValue(args.regex), decodeValue(args.value)));
            if (args.duplicate) return gmOnly(() => Commands.duplicate(decodeValue(args.duplicate)));
            if (args.delete) return gmOnly(() => Commands.remove(decodeValue(args.delete), args.confirm));
            if (args.add) return gmOnly(() => Commands.add(pid, decodeValue(args.value)));
            if (args.cancel) return;

            if (positional.length) {
                const name = positional.join(' ');
                // 1.0 help text said "!condef help" / "!condef config"
                if (!findEntry(name) && /^(help|config)$/i.test(name)) {
                    return gmOnly(() => Commands.open(pid, name.toLowerCase() === 'config' ? 'config' : 'help'));
                }
                return Commands.define(msg, name, false);
            }

            // Bare !condef
            return gmOnly(() => Output.card(pid, 'Condefinition',
                `${journalButton('Open Help', HelpHandout.getOrCreate())} ${cmdButton('Configure', '!condef --config', CSS.uiButton)}`));
        },

        setMode: (mode) => {
            State.get().helpMode = mode;
            State.get().pickerEntry = '';
            HelpHandout.render();
        },

        open: (pid, mode) => {
            State.get().helpMode = mode;
            State.get().pickerEntry = '';
            const h = HelpHandout.render();
            const n = mode === 'config' ? getProblems().length : 0;
            Output.card(pid, 'Condefinition',
                `${journalButton(mode === 'config' ? 'Open Configure Mode' : 'Open Help', h)}` +
                (n ? `<div style="${CSS.problem}">The configuration has ${n} problem${n === 1 ? '' : 's'}, listed in the handout.</div>` : ''));
        },

        all: () => {
            Output.raw('gm', '! &{template:noecho} {{description= blinded condition charmed condition deafened condition exhausted condition frightened condition grappled condition incapacitated condition invisible condition paralyzed condition petrified condition poisoned condition prone condition restrained condition stunned condition unconscious condition concentration check}}');
        },

        define: (msg, name, isPublic) => {
            const entry = findEntry(name);
            if (!entry) return;
            const [entryName, , description] = entry;
            const command = isPublic ? '!pcondef' : '!condef';
            const text = isPublic ? description.replace(/href='!condef /g, `href='${command} `) : description;
            const html = `<div style="${CSS.report}"><div style="${CSS.conditionName}">${entryName} </div>${text.replace(/&lt;/g, '<').replace(/&gt;/g, '>')}</div>`;
            if (isPublic) Output.public(html);
            else Output.whisper(msg.playerid, html);
        },

        report: (msg) => {
            if (!msg.selected || !msg.selected.length) {
                Output.whisper(msg.playerid, `<div style="${CSS.report}">Select one or more tokens with conditions on them.</div>`, scriptName);
                return;
            }
            msg.selected.forEach(sel => {
                const tok = getObj('graphic', sel._id);
                if (!tok) return;
                const name = tok.get('name') || 'unnamed token';
                const onToken = tokenMarkerNames(tok);
                const buttons = conditionsArray
                    .filter(([, , , marker]) => marker && onToken.includes(markerKey(marker)))
                    .map(([n, , d, marker]) => makeButton(n, d, marker, tok.id))
                    .join('');
                const body = buttons || `<span style="color:#ddd; margin-left:6px;">No tracked conditions.</span>`;
                Output.whisper(msg.playerid, `<div style="${CSS.buttonBox}"><span style="${CSS.reportName}">${esc(name)}</span>${body}</div>`);
            });
        },

        // ids may be comma or space separated; given ids replace the selection
        toggle: (msg, marker, idsArg) => {
            const m = String(marker || '').trim();
            if (!m) return;
            let ids = [];
            if (idsArg && idsArg !== true) ids = String(idsArg).split(/[\s,]+/).filter(Boolean);
            else if (msg.selected && msg.selected.length) ids = msg.selected.map(o => o._id);
            if (ids.length) {
                Output.raw('', `!token-mod --api-as ${msg.playerid} --ignore-selected --set statusmarkers|!${m} --ids ${ids.join(' ')}`);
            } else {
                Output.whisper(msg.playerid, `<div style="${CSS.buttonBoxUnshifted}"><a style="${CSS.button}" href="!token-mod --set statusmarkers|!${m} --ids &#64;{target|token_id}">No token is selected.<BR>Click here to pick a target.</a></div>`);
            }
        },

        // confirm: "Yes" runs it; missing (typed legacy command) whispers a confirm card
        preset: (pid, key, confirm) => {
            if (!PRESETS[key]) return;
            if (confirm === undefined) {
                Output.card(pid, 'Condefinition',
                    `Apply the preset "${PRESETS[key]}"? This replaces the current configuration. A backup is kept.<br>` +
                    cmdButton('Confirm', `!condef --preset ${key} --confirm Yes`) + cmdButton('Cancel', '!condef --cancel'));
                return;
            }
            if (String(confirm).toLowerCase() !== 'yes') return;
            let entries;
            switch (key) {
                case 'generic2014': entries = mergeDescriptions(defaultConditionsArray, definitions2014); break;
                case 'generic2024': entries = mergeDescriptions(defaultConditionsArray, definitions2024); break;
                case 'easy2014': entries = mergeDescriptions(defaultConditionsArray_EasyToRead, definitions2014); break;
                case 'easy2024': entries = mergeDescriptions(defaultConditionsArray_EasyToRead, definitions2024); break;
                case 'sheet':
                    entries = conditionsArray.map(([k, r, d, m]) => {
                        const mapped = SHEET_MARKER_MAP[String(k).trim().toLowerCase()];
                        return [k, r, d, mapped || m];
                    });
                    break;
            }
            State.get().pickerEntry = '';
            backup(() => saveConditions(entries));
        },

        restore: (confirm) => {
            if (String(confirm).toLowerCase() !== 'yes') return;
            const b = getHandout(BACKUP_HANDOUT);
            const live = getHandout(DATA_HANDOUT);
            if (!b || !live) return;
            b.get('notes', (backupNotes) => {
                live.get('notes', (liveNotes) => {
                    const { entries, problems } = deserialize(backupNotes);
                    if (!entries.length) return;
                    b.set({ notes: liveNotes || '' });
                    live.set({ notes: backupNotes });
                    conditionsArray = entries;
                    loadProblems = problems;
                    updateConcentrationMarker();
                    HelpHandout.refreshIfConfig();
                });
            });
        },

        reload: (pid) => {
            loadConditions(() => HelpHandout.refreshIfConfig());
        },

        setBar: (bar) => {
            if (!/^bar[123]$/.test(bar)) return;
            State.get().concentrationBar = bar;
            HelpHandout.refreshIfConfig();
        },

        picker: (name) => {
            State.get().pickerEntry = (name && findEntry(name)) ? findEntry(name)[0] : '';
            HelpHandout.refreshIfConfig();
        },

        setMarker: (name, marker) => {
            const entry = findEntry(name);
            if (!entry || !marker) return;
            State.get().pickerEntry = '';
            saveConditions(conditionsArray.map(e => e === entry ? [e[0], e[1], e[2], marker] : e));
        },

        rename: (pid, name, newName) => {
            const entry = findEntry(name);
            if (!entry || !newName || newName === entry[0]) return;
            if (!validName(newName)) {
                Output.card(pid, 'Condefinition', `"${esc(newName)}" can't be used. Names are one word: letters, numbers, - and _.`);
                return;
            }
            const clash = findEntry(newName);
            if (clash && clash !== entry) {
                Output.card(pid, 'Condefinition', `There is already an entry named "${esc(clash[0])}".`);
                return;
            }
            saveConditions(conditionsArray.map(e => e === entry ? [newName, e[1], e[2], e[3]] : e));
        },

        setRegex: (pid, name, regexText) => {
            const entry = findEntry(name);
            if (!entry || !regexText) return;
            const m = regexText.match(/^\/(.+)\/([gimsuy]*)$/);
            let regex = null;
            try { regex = m ? new RegExp(m[1], m[2]) : new RegExp(regexText, 'i'); } catch (e) { regex = null; }
            if (!regex) {
                Output.card(pid, 'Condefinition', `That search code is not a valid regular expression. "${esc(entry[0])}" was not changed.`);
                return;
            }
            saveConditions(conditionsArray.map(e => e === entry ? [e[0], regex, e[2], e[3]] : e));
        },

        duplicate: (name) => {
            const entry = findEntry(name);
            if (!entry) return;
            let n = `${entry[0]}-copy`;
            let i = 2;
            while (findEntry(n)) n = `${entry[0]}-copy${i++}`;
            const out = [];
            conditionsArray.forEach(e => { out.push(e); if (e === entry) out.push([n, e[1], e[2], e[3]]); });
            saveConditions(out);
        },

        remove: (name, confirm) => {
            const entry = findEntry(name);
            if (!entry || String(confirm).toLowerCase() !== 'yes') return;
            if (State.get().pickerEntry === entry[0]) State.get().pickerEntry = '';
            saveConditions(conditionsArray.filter(e => e !== entry));
        },

        add: (pid, name) => {
            if (!name) return;
            if (!validName(name)) {
                Output.card(pid, 'Condefinition', `"${esc(name)}" can't be used. Names are one word: letters, numbers, - and _.`);
                return;
            }
            if (findEntry(name)) {
                Output.card(pid, 'Condefinition', `There is already an entry named "${esc(findEntry(name)[0])}".`);
                return;
            }
            const safe = name.replace(/[-]/g, '[- ]?');
            State.get().pickerEntry = name;
            saveConditions(conditionsArray.concat([[name, new RegExp(`\\b${safe}\\b`, 'i'), 'Edit this description in the Condefinitions handout.', '']]));
        }
    };

    // Legacy 1.0 commands, matched exactly

    const legacy = (msg, command, rest) => {
        const pid = msg.playerid;
        switch (command) {
            case '!pcondef': return Commands.define(msg, rest.trim(), true);
            case '!condef-all': return Commands.all();
            case '!condef-report': return Commands.report(msg);
            case '!condef-toggle': {
                // "<marker> [--ignore-selected --ids <id>]"
                const idsMatch = rest.match(/--ids\s+(.+)$/);
                const marker = rest.replace(/--ignore-selected/g, '').replace(/--ids\s+.+$/, '').trim();
                return Commands.toggle(msg, marker, idsMatch ? idsMatch[1] : undefined);
            }
            case '!condef-config': return isGMorAPI(pid) && Commands.open(pid, 'config');
            case '!condef-help': return isGMorAPI(pid) && Commands.open(pid, 'help');
            case '!condef-generic2014': return isGMorAPI(pid) && Commands.preset(pid, 'generic2014');
            case '!condef-generic2024': return isGMorAPI(pid) && Commands.preset(pid, 'generic2024');
            case '!condef-easy2014': return isGMorAPI(pid) && Commands.preset(pid, 'easy2014');
            case '!condef-easy2024': return isGMorAPI(pid) && Commands.preset(pid, 'easy2024');
            case '!condef-sheetmarkers': return isGMorAPI(pid) && Commands.preset(pid, 'sheet');
            case '!condef-loadconditions': return isGMorAPI(pid) && Commands.reload(pid);
        }
    };

    const LEGACY = ['!pcondef', '!condef-all', '!condef-report', '!condef-toggle', '!condef-config', '!condef-help',
        '!condef-generic2014', '!condef-generic2024', '!condef-easy2014', '!condef-easy2024',
        '!condef-sheetmarkers', '!condef-loadconditions'];

    // Roll template listener (behavior unchanged from 1.0.x apart from whisper targets)

    const handleRollTemplate = (msg) => {
        const isTemplate = (undefined !== msg.rolltemplate && /npcfullatk|npcdmg|npcaction|traits|atkdmg|spell|condefinitions|spelloutput|noecho/.test(msg.rolltemplate)) ||
            /dnd-2024/.test(msg.content);
        if (!isTemplate) return;

        let saveAbility = '';
        let theAbility = '';
        let saveDC = '';
        let conCheck = '';
        const saveMatches = msg.content.match(/DC\s(\d\d)\s(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)\ssaving throw/i);
        if (msg.rolltemplate !== 'spell' && msg.rolltemplate !== 'atkdmg' && null !== saveMatches && saveMatches.length === 3) {
            saveDC = saveMatches[1];
            saveAbility = saveMatches[2];
        }
        if (msg.rolltemplate === 'spell' || msg.rolltemplate === 'atkdmg' || msg.rolltemplate === 'spelloutput' || /dnd-2024 dnd-2024--/.test(msg.content)) {
            const a = msg.content.match(/(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)\ssav(e|ing throw)/i);
            saveAbility = a ? (a[1] || '') : '';
            const d = ((msg.rolltemplate === 'spell' || msg.rolltemplate === 'spelloutput') ? msg.content.match(/{{savedc=(\d+)}}/) : msg.content.match(/{{mod=DC(\d+)}}/)) || msg.content.match(/DC\s(\d+)/);
            saveDC = d ? (d[1] || '') : '';
            conCheck = (msg.rolltemplate === 'spell' && /{{name=Concentration/.test(msg.content)) ? 'Concentration Check' : '';
        }
        if (saveAbility) {
            theAbility = saveAbility.replace(/Strength/i, 'str').replace(/Dexterity/i, 'dex').replace(/Constitution/i, 'con')
                .replace(/Intelligence/i, 'int').replace(/Wisdom/i, 'wis').replace(/Charisma/i, 'cha');
        }

        let saveButton = '';
        if (/(str|dex|con|int|wis|cha)/.test(theAbility)) {
            // "<ability>_save" works for 2014 and 2024 sheets, PCs and NPCs
            saveButton = `<a href="!&#13;&#37;{target|${saveAbility.toLowerCase()}_save}" style="${CSS.saveButton}">DC${saveDC} ${theAbility}</a> <span style = "color:#fff">${conCheck}</span>`;
            if (typeof GroupCheck !== 'undefined') {
                const ability = saveAbility.charAt(0).toUpperCase() + saveAbility.slice(1);
                saveButton = `<a href="!group-check --${ability} Save" style="${CSS.groupSaveButton}">DC${saveDC} ${theAbility}</a> <span style = "color:#fff">${conCheck}</span>`;
                if (typeof ApplyDamage !== 'undefined' && conCheck !== 'Concentration Check') {
                    saveButton += `<a href="!group-check --hideformula --public --${ability} Save --process --subheader vs DC ${saveDC} --button ApplyDamage !apply-damage ~dmg &#63;{Damage} ~type &#63;{Damage on Save|Half,half|None,none} ~DC ${saveDC}  ~saves RESULTS(,) ~ids IDS(,)" style="${CSS.applyDamageButton}">Dmg</a>`;
                }
            }
        }

        const buttons = conditionsArray
            .filter(([name, regex]) => undefined !== name && regex && regex.test && (regex.lastIndex = 0, regex.test(msg.content)))
            .map(([name, , description, marker]) => makeButton(name, description, marker))
            .join('');

        const senderIsGM = msg.playerid === 'API' || playerIsGM(msg.playerid);
        const gmSaveButton = saveButton;
        if (!senderIsGM) saveButton = '';

        if (buttons.length || saveButton.length) {
            Output.whisper(msg.playerid, `<div style="${CSS.buttonBox}">${saveButton}${buttons}</div>`);
            // A player's roll also goes to the GM, with the save button
            if (!senderIsGM && msg.rolltemplate !== 'noecho' && conCheck !== 'Concentration Check') {
                Output.whisperGM(`<div style="${CSS.buttonBox}">${gmSaveButton}${buttons}</div>`);
            }
        }
    };

    // Input

    const handleInput = (msg) => {
        if (msg.type === 'api') {
            const content = msg.content.trim();
            const first = content.split(/\s+/)[0];
            try {
                if (first === '!condef') {
                    Commands.root(msg, Parser.parse(content));
                    return;
                }
                if (LEGACY.includes(first)) {
                    legacy(msg, first, content.slice(first.length));
                    return;
                }
            } catch (e) {
                Logger.error(e.stack || e);
                Output.whisper(msg.playerid, `<div style="${CSS.report}">Condefinition error: ${esc(e.message || e)}</div>`, scriptName);
                return;
            }
        }
        try {
            handleRollTemplate(msg);
        } catch (e) {
            Logger.error(e.stack || e);
        }
    };

    // Hand edits to the Condefinitions handout reload after a short pause
    let reloadTimer = null;
    const handleHandoutChange = (obj) => {
        if (obj.get('name') !== DATA_HANDOUT) return;
        clearTimeout(reloadTimer);
        reloadTimer = setTimeout(() => loadConditions(() => HelpHandout.refreshIfConfig()), 1000);
    };

    // Events

    const registerEventHandlers = () => {
        on('chat:message', handleInput);
        on('change:graphic', (obj, prev) => {
            const bar = `${State.get().concentrationBar || 'bar1'}_value`;
            if (obj.get(bar) !== prev[bar]) concentrationCheck(obj, prev);
        });
        on('change:handout', handleHandoutChange);
        if ('undefined' !== typeof TokenMod && TokenMod.ObserveTokenChange) TokenMod.ObserveTokenChange(concentrationCheck);
        if ('undefined' !== typeof SmartAoE && SmartAoE.ObserveTokenChange) SmartAoE.ObserveTokenChange(concentrationCheck);
    };

    // Init

    const migrateVisibility = () => {
        const s = State.get();
        if (s.gmOnlyMigrated) return;
        [DATA_HANDOUT, HELP_HANDOUT].forEach(n => {
            const h = getHandout(n);
            if (h) h.set({ inplayerjournals: '' });
        });
        s.gmOnlyMigrated = true;
    };

    on('ready', () => {
        if (!hasLib()) {
            sendChat('', '/w gm <div style="color:red;font-weight:bold;border:2px solid red;background-color:black;border-radius:1em;padding:1em;">Missing dependency: libTokenMarkers.<br>You can install this on your Mod Page with One-Click install.</div>');
            return;
        }
        State.initialize();
        State.get().pickerEntry = '';
        migrateVisibility();
        loadConditions(() => {
            HelpHandout.render();
            Logger.log(`v${version} is ready. Command is !condef --help`);
        });
        registerEventHandlers();
    });

    return {
        version
    };

})();
