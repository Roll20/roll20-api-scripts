# It's a Trap! — Trap Themes

A trap theme adds your game system's rules. It rolls the trap's attacks and saving throws against each victim's character sheet, shows the result in chat, tells It's a Trap! what happened, and lets characters spot traps with passive searches.

## Choosing a theme

It's a Trap! has eight themes built in. Choose one with the **Trap theme** setting: the **Trap theme** button on the settings card (`!itsatrap settings`), or the One-Click option.

| Setting       | Theme                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `auto`        | A theme Mod you installed yourself; without one, the theme your game used in 3.x. The default. |
| `none`        | No rules: traps only show their message.                                                       |
| `dnd5e`       | [D&D 5E](#dd-5e): the 2014 and 2024 sheets, Community, Shaped, or your own attribute names.    |
| `pathfinder`  | [Pathfinder](#pathfinder)                                                                      |
| `starfinder`  | [Starfinder](#starfinder)                                                                      |
| `dnd35`       | [D&D 3.5](#dd-35)                                                                              |
| `gammaworld7` | [Gamma World 7E](#gamma-world-7e)                                                              |
| `rim4`        | [Roleplaying is Magic 4E](#roleplaying-is-magic-4e)                                            |
| `burnbryte`   | [Burn Bryte](#burn-bryte)                                                                      |
| `wodclassic`  | [World of Darkness (classic)](#world-of-darkness-classic)                                      |

A built-in theme is only started when it is chosen, so the others add nothing to your game. A theme's own settings appear in TrapMaker under **Theme**. Its game-wide choices, such as the character sheet, are kept when you switch themes and back.

### Moving from a theme Mod

The separate theme Mods written for It's a Trap! 3 (**It's a Trap! - D&D 5E Generic** and the rest) are for It's a Trap! 3.x only: 4.0 and later don't need them, though they stay in One-Click for 3.x games. Choose the built-in theme for your game, and remove the theme Mod from your game. The built-in themes read the same saved settings, so your traps and sheet choice carry over.

Until you choose, `auto` keeps a theme Mod that is still installed, as in 3.x. Once the theme Mod is gone, `auto` uses the built-in theme whose saved settings your game has (D&D 5E, Pathfinder, Starfinder, D&D 3.5, Burn Bryte or World of Darkness). Gamma World 7E and Roleplaying is Magic 4E save nothing, so choose those yourself. A built-in choice always wins over an installed theme Mod.

Games that used the 5E OGL, 5E Shaped or Pathfinder (Simple) theme Mods should choose `dnd5e` or `pathfinder`.

## Results

Every built-in theme tells It's a Trap! each victim's result, so actions can wait for it with "Run it when" (see [Actions](README.md#actions)):

| Theme                           | Result                                                                           |
| ------------------------------- | -------------------------------------------------------------------------------- |
| D&D 5E                          | `hit`, `miss`, `saveFailed` or `savePassed` for every step, with typed damage.   |
| Pathfinder, Starfinder, D&D 3.5 | `hit` or `miss` for an attack, `saveFailed` or `savePassed` for a save.          |
| Gamma World 7E                  | `hit` or `miss`, with the damage.                                                |
| Roleplaying is Magic 4E         | `saveFailed` when the victim fails the skill check, `savePassed` when they pass. |
| Burn Bryte, World of Darkness   | `affected`: these traps don't roll against the victim.                           |

A trap with no attack or save reports `affected`. A sheet that can't be read reports `error`, and the GM is told why.

Theme Mods written for It's a Trap! 3 roll and show their result in chat but don't report it. With them, set "Run it when" to _always_: actions that wait for a result never run, and the **outcome** event says `unavailable` once **outcomeTimeout** seconds have passed.

## D&D 5E

Runs traps by D&D 5th edition rules: attacks against AC, saving throws, damage by type, and ordered steps.

### Sheets

The theme looks at your game to decide which sheet it uses:

| Sheet                       | Detected by                                       |
| --------------------------- | ------------------------------------------------- |
| D&D 2024                    | the sheet's `store` attribute                     |
| D&D 2014 (D&D 5E by Roll20) | the sheet's `appliedUpdates` attribute            |
| Community                   | its `strength_save_prof` (and similar) attributes |
| Shaped                      | the `character_sheet` attribute                   |

To choose the sheet yourself, open any trap in TrapMaker and set **Character Sheet**. The choice applies to the whole game. Choose **custom** to enter your own attribute names for AC, the six saving throws, Perception and passive Perception.

The D&D 2024 sheet is read through Roll20's `getSheetItem`, which needs the Experimental API server.

### Properties

| Property                                               | What it does                                                                              |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Character Sheet                                        | The sheet your game uses. Leave it on Auto-detect unless the detection is wrong.          |
| Attack Bonus, Damage, Miss - Half Damage, Saving Throw | One attack or one save, as in 3.x. Damage can include types: `1d8 piercing + 1d4 poison`. |
| Add Step                                               | Adds a step. Steps run in order for each victim (see below).                              |
| Remove Step                                            | Removes a step by its number.                                                             |
| Passive Detection DC                                   | The passive Perception a character needs to spot the trap.                                |

**Add Step** asks for these. The first time you add a step, the trap's single attack or save becomes step 1.

| Prompt                  | What it means                                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| Step                    | `attack` (rolls against AC), `save` (the victim makes a saving throw) or `damage` (always applies) |
| Runs                    | `always`, or only after the step before had a `hit`, `miss`, `saveFailed` or `savePassed`          |
| Attack bonus or save DC | the trap's attack bonus, or the DC of the save                                                     |
| Save ability            | `str`, `dex`, `con`, `int`, `wis` or `cha`, for a save                                             |
| Damage                  | dice and type, such as `2d6 acid + 1d6 necrotic`                                                   |
| On a miss or a save     | `none`, or `half` for half damage (rounded down)                                                   |
| Hide the save result    | `yes` whispers the save to the GM only                                                             |

A natural 20 always hits and a natural 1 always misses. A dice expression Roll20 can't roll is refused when you enter it.

### Example: the blighted bulb

A blighted bulb bursts when touched. It makes an attack (+5) that deals `2d6 acid + 1d6 necrotic`. A creature it hits must then make a DC 13 Constitution save, taking `2d6 poison` on a failure or half on a success.

1. Make the trap in TrapMaker.
2. **Add Step**: `attack`, `always`, `5`, (any ability), `2d6 acid + 1d6 necrotic`, `none`, `no`.
3. **Add Step**: `save`, `hit`, `13`, `con`, `2d6 poison`, `half`, `no`.

To mark the creature as poisoned on a failed save, set the trap's **Condition** (with Condition Tracker), or give it an API command for `VICTIM_ID`, and set "Run it when" to _Failed the save_.

### What it reports

For each victim: `outcome` (the last step's result), `steps` (every step's result in order), `damage` (a list of `{ amount, type }`), `roll`, `ac`, `save` and `dc` (the last attack or save) and `details` (the chat text of each step). The theme doesn't change hit points or apply resistances; a Mod listening for the **outcome** event can.

## Pathfinder

Attacks against AC, touch AC or CMD, and Fortitude, Reflex and Will saves. **Character Sheet** is detected (Roll20, Community or Simple) or set by hand; **custom** lets you name the attributes. **Enable Passive Perception?** turns on passive searches, which use Perception and honour the rogue's Trap Spotter talent.

Properties: Character Sheet, Enable Passive Perception?, Attack Roll (bonus and AC type), Damage, Miss - Half Damage, Saving Throw, Passive Perception DC.

## Starfinder

Attacks against KAC, EAC, AC vs combat maneuvers, starship AC or starship TL, and Fortitude, Reflex and Will saves. **Character Sheet** is detected (Roll20 or Simple) or set by hand; **custom** lets you name the attributes.

## D&D 3.5

Attacks against AC or touch AC, and Fortitude, Reflex and Will saves; passive searches use Spot. **Character Sheet** is detected (Diana P., Adventure Pack or Black Company) or set by hand; **custom** lets you name the attributes.

## Gamma World 7E

Attacks against AC, Fortitude, Reflex or Will on the Gamma World 7E sheet, with damage, and passive Perception.

## Roleplaying is Magic 4E

Skill checks against a difficulty on the Roleplaying is Magic 4E sheet. Needs the **Roleplaying is Magic 4E Dice** Mod; the GM is warned when it is missing.

## Burn Bryte

Shows the attack complexity and what happens on a hit, and makes passive Perception checks. Set **On Hit** to `prompt` to roll a line from a rollable table named `Failure-Prompts`; other traps don't need the table.

## World of Darkness (classic)

Rolls the trap's attack and damage dice pools (successes on 6 or more), and passive Perception + Alertness checks. Set the game's sheet in TrapMaker under **Theme**: **Character Sheet** (Changeling: The Dreaming, Demon: The Fallen, Mage: The Ascension, Vampire: The Masquerade or Werewolf: The Apocalypse), or **Other** with the **Perception Attribute** and **Alertness Attribute** names. These were One-Click options in the separate theme Mod; its One-Click values are still read until you set them here.

## Credits

Ada Lindberg wrote all eight themes for It's a Trap! 3. MidNiteShadow7 wrote the D&D 5E theme's 4.0 changes and built the themes into It's a Trap! 4.0.
