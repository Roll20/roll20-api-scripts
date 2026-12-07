# It's a Trap! - D&D 5E Generic

A trap theme for **It's a Trap!** that runs traps by D&D 5th edition rules. It rolls a trap's attacks and saving throws against each victim's character sheet, rolls the damage by type, and tells It's a Trap! what happened, so that actions on the trap can wait for a hit, a miss, a failed save or a passed save.

Version 4.0.0 needs It's a Trap! 4.0.0 or later.

## What's new in 4.0.0

- **Both D&D sheets.** The D&D 2014 sheet and the D&D 2024 sheet are detected on their own. The Community and Shaped sheets still work, and you can name the attributes of any other sheet.
- **Damage types.** Write damage as dice and a type, such as `2d6 acid + 1d6 necrotic`. Each type is rolled and reported on its own, so resistances are easy to apply.
- **Ordered steps.** A trap can make an attack, then ask for a saving throw, and each step can depend on the one before. The blighted bulb below is the example.
- **Checked dice.** A dice expression that Roll20 can't roll is refused when you enter it, not when the trap goes off.
- **Clear outcomes.** It's a Trap! receives the outcome of every step and the damage by type, so other Mods and the trap's own actions can respond.
- **Readable errors.** If a sheet can't be read (a blank AC, say), the GM is told which value was missing and the trap reports an error rather than a miss.

Traps made with 3.x (one attack or one save, and one damage expression) work as before.

## Sheets

The theme looks at your game to decide which sheet it uses:

| Sheet                       | Detected by                                       |
| --------------------------- | ------------------------------------------------- |
| D&D 2024                    | the sheet's `store` attribute                     |
| D&D 2014 (D&D 5E by Roll20) | the sheet's `appliedUpdates` attribute            |
| Community                   | its `strength_save_prof` (and similar) attributes |
| Shaped                      | the `character_sheet` attribute                   |

To choose the sheet yourself, open any trap in TrapMaker and set **Character Sheet**. The choice applies to the whole game. Choose **custom** to enter your own attribute names for AC, the six saving throws, Perception and passive Perception.

The D&D 2024 sheet is read through Roll20's `getSheetItem`, which needs the Experimental API server.

## Theme properties

These appear in TrapMaker under the theme's section.

### Character Sheet

The sheet your game uses. Leave it on Auto-detect unless the detection is wrong.

### Attack Bonus, Damage, Miss - Half Damage, Saving Throw

The 3.x properties, for a trap with one attack or one save. Damage can now include types: `1d8 piercing + 1d4 poison`.

### Add Step

Adds a step to the trap. Steps run in order for each victim. The first time you add a step, the trap's 3.x attack or save becomes step 1.

| Prompt                  | What it means                                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| Step                    | `attack` (rolls against AC), `save` (the victim makes a saving throw) or `damage` (always applies) |
| Runs                    | `always`, or only after the step before had a `hit`, `miss`, `saveFailed` or `savePassed`          |
| Attack bonus or save DC | the trap's attack bonus, or the DC of the save                                                     |
| Save ability            | `str`, `dex`, `con`, `int`, `wis` or `cha`, for a save                                             |
| Damage                  | dice and type, such as `2d6 acid + 1d6 necrotic`                                                   |
| On a miss or a save     | `none`, or `half` for half damage (rounded down)                                                   |
| Hide the save result    | `yes` whispers the save to the GM only                                                             |

A natural 20 always hits and a natural 1 always misses.

### Remove Step

Removes a step by its number.

### Passive Detection DC

The passive Perception a character needs to spot the trap.

## Example: the blighted bulb

A blighted bulb bursts when touched. It makes an attack (+5) that deals `2d6 acid + 1d6 necrotic`. A creature it hits must then make a DC 13 Constitution save, taking `2d6 poison` on a failure or half on a success.

1. Make the trap in TrapMaker.
2. **Add Step**: `attack`, `always`, `5`, (any ability), `2d6 acid + 1d6 necrotic`, `none`, `no`.
3. **Add Step**: `save`, `hit`, `13`, `con`, `2d6 poison`, `half`, `no`.

To mark the creature as poisoned on a failed save, give the trap an API command that applies the condition to `VICTIM_ID`, and answer **Run it when** with "Failed the save".

## What the theme reports

For each victim, It's a Trap! receives:

- `outcome`: the last step's result (`hit`, `miss`, `savePassed`, `saveFailed`, `affected` or `error`)
- `steps`: every step's result in order
- `damage`: a list of `{ amount, type }`
- `roll`, `ac`, `save`, `dc`: the last attack or save
- `details`: the chat text of each step

The theme does not change hit points or apply resistances. Pair it with a Mod that does, listening for It's a Trap!'s `outcome` event.

## Credits

Ada Lindberg wrote the original theme. MidNiteShadow7 wrote version 4.0.0.
