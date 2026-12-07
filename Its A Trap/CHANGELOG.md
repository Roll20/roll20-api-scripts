# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Changes up to 3.13.3 are in Ada Lindberg's notes in the version folders and the 3.x README in the repository history.

## [4.0.0] - 2026-12-07

A rewrite of Ada Lindberg's It's a Trap! 3.13 for Jumpgate, built from ES modules into one file. 3.x traps, themes, macros and calling Mods keep working.

### Added

- One command, `!itsatrap`, with a menu, a trap list, a page check, delayed traps, settings and help. The 3.x commands still work.
- **Re-arm**: hides again what the trap revealed, switches it back on and undoes scenery. **Reset detection** lets characters spot a trap again.
- **Recreate**: a trap deleted after it went off can be made again.
- **Scenery**: hide, show or turn other tokens to another side when the trap goes off (the broken rope bridge), undone on re-arm.
- Action targets (each victim, once, the token that set it off, the trap, chosen tokens) and "Run it when" (hit, missed, failed or made the save, affected).
- Outcome events: `ItsATrap.on('activated' | 'outcome', fn)`, with the steps and typed damage from the theme.
- Inbound activation for Mods: `ItsATrap.activate()`, `rearm()`, `resetDetection()`, and `!itsatrap activate | rearm | reset` from Mods, with loop and duplicate guards.
- Companions: TaskAutomation tasks, Condition Tracker conditions (Condition Tracker 1.3.0), Combat Encounter Director token commands (1.0.4), Locksmith-linked locks (`ItsATrap.lockPickFailed`, called by Locksmith 1.0.2), ScriptCards through API commands.
- `ItsATrap.checkDice()` for themes, to refuse dice expressions Roll20 can't roll.
- Settings card and One-Click options: language, trap theme, announcer, indicator and its colour, chain depth, outcome timeout, diagnostics, delayed traps after a restart.
- Help and Command Deck handouts, and 24 languages.
- **Built-in trap themes**, chosen with the **Trap theme** setting: D&D 5E, Pathfinder, Starfinder, D&D 3.5, Gamma World 7E, Roleplaying is Magic 4E, Burn Bryte and World of Darkness (classic). **Auto** (the default) still uses a theme Mod that is installed, as in 3.x, and otherwise the built-in theme whose saved settings the game has. Each built-in theme reports its results, so actions can wait for a hit, a miss or a save.
- The built-in **D&D 5E** theme, from the D&D 5E Generic theme Mod:
  - The D&D 2024 sheet (through `getSheetItem`) alongside the 2014, Community, Shaped and custom sheets.
  - Damage types (`2d6 acid + 1d6 necrotic`), each rolled and reported on its own.
  - Ordered steps: an attack, then a save that runs only on a hit, and so on.
  - Natural 20s always hit and natural 1s always miss; a sheet that can't be read reports an error instead of a miss.

### Changed

- The TrapMaker macro sends `!itsatrap trapmaker` and is created for every GM.

### Removed

- The old `ItsATrap_trapCreationWizard` macro.
- The separate trap theme Mods for It's a Trap! 3 (D&D 5E Generic, 5E OGL, 5E Shaped, Pathfinder, Pathfinder Simple, Starfinder, D&D 3.5, Gamma World 7E, Roleplaying is Magic 4E, Burn Bryte, World of Darkness Classic), from this repository and One-Click. Their themes are built in.

### Fixed

- "ERROR: invalid TrapEffect JSON" no longer breaks a trap or the sandbox. The error names the trap, the last settings that read correctly are kept, and TrapMaker offers to restore them.
- Sound, special FX, TokenMod and API commands, KABOOM, areas of effect and chained traps ran once per victim; they now run once per activation. Commands that use `VICTIM_ID` still run per victim.
- A trap with a delay stopped the token that set it off; it no longer does. The wait is saved and survives a sandbox restart.
- Chained traps could loop forever; a trap already in the chain is skipped, and **maxChainDepth** caps long chains.
- Selected lines and shapes on the Jumpgate drawing tools (`pathv2`) work as triggers and activation areas.
- Shapes for the activation area must be filled and closed, and are checked when you pick them.
- Revealing a trap with reveal artwork kept the trap hidden but disarmed it; the trap now stays armed.
- Several TrapMaker prompts broke on commas and braces in their values.

[4.0.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/4.0.0
