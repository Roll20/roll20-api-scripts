# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Ada Lindberg wrote versions 2.0 to 3.13.1; later changes and contributions by others are credited in their entries. The entries up to 3.13.3 are rebuilt from the version folders, the commit history and the update notes in the 3.x README.

## [4.1.0] - 2026-12-13

It's a Trap! gets the house look shared by MidNiteShadow7's Mods (an optional ready message and language buttons in the Help handout), trap themes in the game's language with every translation reviewed, right-to-left Hebrew cards, many bug fixes in the built-in themes, and a code-quality pass.

### Added

- **Show the ready message at load** setting (`showReadyMessage`, off by default, also a One-Click checkbox): each time the API sandbox starts, the GM gets a short card with Menu, Help, Settings and Hide at load buttons.
- The welcome card on the first start, or after an upgrade from 3.x, has Menu, TrapMaker, Help and Settings buttons and says how to turn on the ready card.
- In the Help handout's Languages table, each language code is a button that switches to that language.
- The It's a Trap! icon in the header of every chat card, and as the journal icon of the Help and Command Deck handouts.
- The How-To video in the README.

### Changed

- Chat cards and handouts use the dark-slate colours shared by MidNiteShadow7's Mods, keeping It's a Trap!'s purple accent and buttons. Primary and secondary buttons are the same height.
- Buttons are the same size and line up in every chat card and the Command Deck. Menus are grids of equal columns, and a single last button spans the row. TrapMaker and Settings have their buttons in one fixed-width column. Long labels wrap inside the button, and the buttons of a grid or column share one height. The Help handout's language codes are buttons of one size, and button grids in handouts have no frame round them.
- The Languages table, in the Help handout and the README, lists Code (with its flag), Language and Native name, in that order.
- Spawn Default Token 0.27 or later accepts commands from Mods, so a trap's API command can spawn creatures: `!Spawn --name|Goblin --ids|TARGET_ID`.
- The trap themes speak the game's language: their TrapMaker rows, choices, chat cards, whispers and errors now come from the translations, and change as soon as the language does. Choices are still saved in English, so traps made before keep working.
- The separate trap theme Mods for It's a Trap! 3 (D&D 5E Generic, 5E OGL, 5E Shaped, Pathfinder, Pathfinder Simple, Starfinder, D&D 3.5, Gamma World 7E, Roleplaying is Magic 4E, Burn Bryte, World of Darkness Classic) stay in One-Click, and their descriptions now say they are for It's a Trap! 3.x only. It's a Trap! 4 builds their themes in.
- Every translation has been read through and corrected, using each game's official terms where they exist.
- Each language uses one word for token, Command Deck, handout and GM, the same in every MidNiteShadow7 Mod (German SL, for example). The Command Deck's heading is now in the game's language; the handout keeps its name.
- Smaller functions throughout, for a clean SonarQube report, with characterisation tests that hold every theme's message, the TrapMaker card and every command's output unchanged.

### Fixed

- `ItsATrap.checkDice()` refused valid Roll20 dice with the `ro` (reroll once), `sa` (sort) and `!p` (penetrating) modifiers.
- World of Darkness (classic): "Attack Sucesses" now reads "Attack Successes".
- The Traps on this page, Trap check and Delayed traps cards showed the buttons in place of each trap's name. The name is back.
- A fresh checkout failed to build: two source files had capitals in their names but were imported in lower case.
- With the trap theme set to None, a theme button on an older TrapMaker card reported "modifyTrapProperty is not a function". It now leaves the trap unchanged and asks you to choose a theme in Settings.
- A language It's a Trap! doesn't have, such as `!itsatrap lang klingon`, switched the game to English. It is now refused, and the language stays as it was. The same goes for the One-Click option.
- Names built into JavaScript, such as `constructor`, were taken for languages. They are now refused too.
- In Hebrew, chat cards, warnings and errors run from right to left, so sentences that mix Hebrew with numbers or English come out in the right order. Values sit on the left of their labels, and commands, names and distances keep their own order. The Help handout's table headings sit on the right, and flags no longer cover the language codes. Other languages are unchanged.
- In Hebrew, the trap themes' cards run right to left too.
- TrapMaker showed an unset trap type as the English "trap"; it now shows the word in the game's language.
- Trap headings and save names in capitals follow the language: Turkish keeps the dot on İ and Greek drops its accents.
- D&D 5E: a damage type in a step can be written in any alphabet, such as `2d6 ácido` or `1d4 κρύο`; it had to be in plain Latin letters.
- Burn Bryte: the "Oh Hit:" row of a trap's card now reads "On Hit:".
- Pathfinder: the custom sheet rows for CMD and Perception were labelled "Will" and "Spot".
- World of Darkness (classic): a roll that could not be worked out stopped with an error in place of saying so.
- Burn Bryte: deleting any token crashed the Mod sandbox.
- Burn Bryte: passive Perception never worked. It now reads the Perception die from the sheet, including for a character whose skills have never been edited.
- `!itsatrap set-setting` with a name built into JavaScript, such as `constructor`, was accepted as a setting. It is now refused like any other unknown setting.
- At start-up the GM was told that Token Collisions and Path Math were not installed when they were. TokenMod and ScriptCards were missed in the same way, so the menu left them out of Other Mods and TrapMaker could hide its TokenMod row.
- World of Darkness (classic) and Burn Bryte: a token with no character moving near a trap whispered a "trap theme failed" error.
- Pathfinder: when no character sheet could be detected, moving near a trap with a spot DC whispered a "trap theme failed" error. Trap Spotter is now skipped, and passive Perception, when turned on, asks you to set the sheet.
- Pathfinder: when Trap Spotter couldn't read a character's Perception, the GM was told "charToken is not defined". The message now names the character.
- Pathfinder, Starfinder and D&D 3.5: a trap with no attack or saving throw showed "MISS!" against everyone it affected. So did Gamma World, and theme Mods built on the D&D 4E base theme, when a trap made no attack roll.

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
- Trap messages set their text colours as well as their backgrounds, so they read in Roll20's light and dark modes. A save shown only to the GM is boxed like the trap message (`gmRow` in `TrapTheme.css`).
- Matrix Math is listed as a dependency, as Token Collisions and Path Math need it.
- No longer marked as conflicting with Blood and Honor. Blood and Honor 1.0 leaves its blood on the Map layer, which traps ignore.

### Removed

- The old `ItsATrap_trapCreationWizard` macro.

### Fixed

- "ERROR: invalid TrapEffect JSON" no longer breaks a trap or the sandbox. The error names the trap, the last settings that read correctly are kept, and TrapMaker offers to restore them.
- Sound, special FX, TokenMod and API commands, KABOOM, areas of effect and chained traps ran once per victim; they now run once per activation. Commands that use `VICTIM_ID` still run per victim.
- A trap with a delay stopped the token that set it off; it no longer does. The wait is saved and survives a sandbox restart.
- Chained traps could loop forever; a trap already in the chain is skipped, and **maxChainDepth** caps long chains.
- Selected lines and shapes on the Jumpgate drawing tools (`pathv2`) work as triggers and activation areas.
- Shapes for the activation area must be filled and closed, and are checked when you pick them.
- Revealing a trap with reveal artwork kept the trap hidden but disarmed it; the trap now stays armed.
- Several TrapMaker prompts broke on commas and braces in their values.

## [3.13.3] - 2024-12-06

Changes by The Aaron (Aaron C. Meadows). He first put them in the 3.13.2 folder and moved them to 3.13.3 the same day.

### Added

- Support for Jumpgate's drawing tools: trigger paths and activation-area shapes drawn as `pathv2` objects are found, measured for passive search and revealed, and the temporary line used to place an Areas of Effect graphic is a `pathv2` on Jumpgate games. Needs Path Math 1.7 and Token Collisions 1.7.
- `API_Meta` information, so the sandbox can report errors against the script's own line numbers. It gives the version as 3.13.2 by mistake.

### Fixed

- A collision with no trap attached no longer stops the trap check with an error.

## [3.13.2] - 2024-10-25

Changes by The Aaron (Aaron C. Meadows).

### Fixed

- Works on sandboxes where Roll20 objects passed to events can't take extra properties. The one-second guard for newly placed tokens (3.7.1) now keeps its own list instead of marking the token.

## [3.13.1] - 2020-06-29

Detection Message renamed, and TrapMaker errors reach the GM in chat.

### Changed

- The Passive Detection Message property is now called Detection Message.

### Fixed

- Running the TrapMaker macro with no token selected whispers the GM that a token must be selected. Other TrapMaker errors also go to GM chat instead of only the API console.

## [3.13] - 2020-06-22

Traps with no trigger area, and a message for passive detection.

### Added

- Trigger Area can be `none`: the trap then goes off only when another trap sets it off or when it is activated by hand.
- Passive Detection Message property: the message shown when a character notices the trap by passive detection.

## [3.12] - 2020-06-15

Victim character names and escaped characters in API commands.

### Added

- `VICTIM_CHAR_NAME` in an API command is replaced by the name of the victim's character.
- API commands can contain escaped `\[`, `\]`, `\{`, `\}` and `\@`, which are unescaped when the command runs, so inline rolls and attribute calls can be stored without Roll20 processing them. Line breaks and tabs in a command become spaces, and spaces just inside `[[ ]]` are removed.

### Fixed

- A trigger path or activation-area shape that had been deleted made the trap fail. The GM is now told which trap needs its Trigger Area or Activation Area set again.

## [3.11] - 2020-06-01

Detection DC properties renamed, and the D&D 4E attack and defence set together.

### Changed

- D20 themes: the detection DC properties are now called Perception DC and Passive Perception DC.
- D&D 4E themes: attack bonus and defence are set together in one Attack Roll property, shown as "+5 vs ref".

### Fixed

- Defences for the D&D 4E theme. Released with saving throw fixes and character sheet detection for the D&D 3.5, Pathfinder and Starfinder theme Mods.

## [3.10.1] - 2020-05-18

Chat fixes: TrapMaker menus go to the GM, and GM-only messages come from the script.

### Fixed

- Chat problems: TrapMaker menus are whispered to the GM role instead of to the display name of whoever opened them.
- GM-only messages (delay notices, trap notes, hidden saves, theme errors) come from "Its A Trap! script" instead of the announcer, and errors point to the API console. Public messages still use the announcer, which falls back to Admiral Ackbar when it is not set.

## [3.10] - 2020-05-05

The menu macro becomes TrapMaker, with its properties renamed and regrouped.

### Changed

- The menu macro is now called TrapMaker and is no longer a token action. Old `ItsATrap_trapCreationWizard` macros are deleted, and the GM is asked to show TrapMaker in the macro bar.
- TrapMaker properties renamed, combined and reordered. For example: Reveal the Trap? holds reveal when activated, reveal when spotted and the reveal layer; Activation Area (self, burst or selected shapes) replaces Trap Shape and Blast Distance; Trigger Area offers self as rectangle, self as circle or selected lines; Stops Tokens At becomes Trigger Collision; GM Notes becomes Secret Notes; Destroyable becomes Delete after Activation?; Other Traps Triggered becomes Chained Trap IDs.
- 5E themes: the saving throw, save DC and hide-save properties are grouped as one property.

### Removed

- The "add selected" and "remove selected" options for shapes, lines, chained traps and ignored tokens. Only "set selected" remains.

## [3.9.4] - 2019-08-20

TrapMaker shows unset properties clearly, and traps with no shape stop tokens again.

### Fixed

- TrapMaker shows `-`, `none` or the default for unset properties instead of blanks or "undefined".
- Since 3.9.2, traps with no shape set didn't stop tokens at their centre; they do again.
- D20 themes no longer show an empty hit or miss line when the trap has neither an attack nor a save.

## [3.9.3] - 2019-08-06

Sound prompt fixes.

### Fixed

- The Sound prompt lists jukebox tracks in alphabetical order, and tracks whose names contain special characters can be chosen.

## [3.9.2] - 2019-07-23

The first attempt (2019-07-09) was reverted the same day by Cassie Levett of Roll20 because it broke older theme versions in One-Click. It was released again on 2019-07-23.

### Added

- An "External script properties" section in TrapMaker for Areas of Effect, KABOOM and TokenMod.
- The Areas of Effect property offers a list of saved effects, and the Sound property a list of jukebox tracks.
- Other Traps Triggered can be set, added to or reduced from selected trap tokens instead of typed names.

### Changed

- Only traps shaped as a circle or rectangle move a token to their centre; path-shaped traps don't.

### Fixed

- Areas of Effect graphics failed to appear with newer versions of Areas of Effect.

## [3.9.1] - 2019-06-25

Sheet reading moves to Character Sheet Utils.

### Changed

- Needs Character Sheet Utils. The sheet-reading helpers moved out of `TrapTheme` into that script.
- The Activate Trap button in TrapMaker passes the trap's ID, so the trap no longer has to be selected.
- The startup line in the API console shows the version.

## [3.9] - 2018-10-28

Delayed traps.

### Added

- Delay Activation property: the trap's effect happens the given number of seconds after it is set off. While it waits the trap shows the interdiction marker, and the GM is whispered who set it off and when it will go off.

## [3.8] - 2018-02-02

Ignored tokens, and adding or removing trigger paths.

### Added

- Ignore Tokens property: chosen tokens neither set off the trap nor are affected by it.
- Trap Shape and Set Trigger can add or remove selected paths as well as replace them.

### Fixed

- A deleted trigger path no longer makes the trap token itself the trigger; the missing path is skipped.

## [3.7.4] - 2018-02-02

The square shape becomes rectangle, and new traps get sensible defaults.

### Changed

- The `square` trap shape is now called `rectangle`; `square` still works.
- Opening TrapMaker on a token that is not yet a trap names it "A cunning trap" and sets a rectangle shape that stops tokens at the centre. Existing traps keep their settings.

## [3.7.3] - 2018-01-25

Themes cope with missing repeating rows.

### Fixed

- Themes reading an attribute from a repeating section no longer fail when the row or one of its fields is missing.

## [3.7.2] - 2018-01-04

Victims for traps set off by trigger paths.

### Fixed

- Traps set off by trigger paths could have no victims when they had no blast area (Aura 1).

## [3.7.1] - 2017-12-08

Newly placed tokens no longer set off traps.

### Fixed

- A token newly placed on the map can't set off traps for its first second. Dropping a character's default token sometimes set off traps as though it had moved.
- Released with Pathfinder theme 3.4.1, which fixed Trap Spotter working only for the first character.

The fix was also written into the 3.7 folder, so the 3.7 and 3.7.1 files are identical.

## [3.7] - 2017-11-14

Paths as activation areas, destroyable traps and several API commands per trap.

### Added

- Paths can be a trap's activation area (Trap Shape `paths`): lines, and polygons with a fill colour.
- Passive search notices activation paths, and they are revealed with the trap.
- Destroyable property: the trap is deleted after it goes off.
- Several API commands per trap, separated by `;;`.

### Changed

- D20 themes don't allow a trap to have both an attack roll and a saving throw: setting one clears the other.

## [3.6] - 2017-04-14

Passive search covers trigger paths.

### Changed

- The passive search distance also applies to the trap's trigger paths.
- Noticing a trap by passive search also reveals its trigger paths.

## [3.5.2] - 2017-04-07

Debug logging removed.

### Removed

- Debug logging in TrapMaker. Otherwise unchanged.

## [3.5.1] - 2017-03-06

Themes read repeating rows and autocalculated attributes.

### Fixed

- Themes can read attributes from repeating rows (`section/nameField/name/valueField`, such as `skills/name/perception/total`) and force autocalculated attributes to work out their value. This was meant for 3.5 but was missing from its built script.

## [3.5] - 2017-02-22

KABOOM and TokenMod integration.

### Added

- KABOOM integration: a trap can set off a KABOOM explosion or implosion, with power, radius, type and scatter. Needs KABOOM by PaprikaCC.
- TokenMod integration: a trap can apply TokenMod changes to each affected token. Needs TokenMod by The Aaron.
- TrapMaker shows the Areas of Effect, KABOOM and TokenMod properties only when those scripts are installed.

### Fixed

- Trap messages for traps with no target (for example ones set off by hand) no longer fail; the Target line is left out.
- The script no longer fails when Areas of Effect isn't installed.

## [3.4] - 2017-01-27

Areas of Effect integration and a D&D 4E base theme.

### Added

- Areas of Effect integration: a trap can spawn an Areas of Effect graphic, placed on the map layer.
- A D&D 4E base theme, used by the new D&D 4E trap theme.
- `ItsATrap.getSearchDistance()` and `TrapTheme.getSheetRepeatingRow()` for theme authors.

### Changed

- It's a Trap! uses whichever trap theme Mod is installed.
- The default theme names the trap's targets in its messages.
- Revealed traps on the objects layer no longer set off other traps.

### Removed

- The `theme` One-Click option.

### Fixed

- A soft crash when a trap played a sound.
- Flying tokens set off traps meant only for tokens on the ground.
- Padding in trap messages.

## [3.3] - 2016-12-30

Polygon trigger paths.

### Added

- Set Trigger property: a trap is set off by its own token or by closed polygon paths on the GM layer.

### Changed

- TrapMaker groups related properties together, and some are renamed.

### Fixed

- Collisions at the corners of polygon triggers.

## [3.2] - 2016-12-18

Free-text trap types.

### Changed

- The trap's Type property is free text instead of a fixed list.

### Fixed

- Passive search messages said "notices a undefined" for traps with no type.

## [3.1] - 2016-11-23

Trap types, reveal layers and TrapMaker tooltips.

### Added

- Type property: a trap can be a trap, a secret door or another hidden secret, and messages use that word.
- Each trap can be revealed to its own layer (the map layer by default).
- Activation messages say who the trap targets.
- Tooltips on TrapMaker properties.

### Changed

- Opening the trap menu for a token makes it a trap.

### Deprecated

- The `revealTrapsToMap` One-Click option, replaced by each trap's reveal layer.

## [3.0] - 2016-10-23

Work started as 2.8 on 2016-10-21 and was renumbered 3.0 before release.

### Added

- A chat menu for setting up traps, opened with the `ItsATrap_trapCreationWizard` token macro, so the trap JSON no longer has to be written by hand. It has an Activate Trap button.
- Traps can be disabled: they don't go off but can still be spotted.
- An option to reveal a trap when it is spotted. With the disable option this makes hidden things that aren't traps, such as secret doors.
- `TrapTheme` and `TrapEffect` classes for theme authors.

### Changed

- Themes written for 2.x don't work with 3.x; use the 3.x trap themes.

### Fixed

- The `revealTrapsToMap` option.
- The GM Only option.

## [2.7] - 2016-09-20

Search distance, chained traps and a manual activation macro.

### Added

- `searchDist`: the furthest a character can be from a trap to spot it by passive search, measured from token edges.
- `triggers`: names or IDs of other traps this trap sets off.
- An `ItsATrap_manuallyActivateTrap` token macro, created for each GM, to set off the selected traps by hand.

### Fixed

- Traps with GM notes failed because of a misspelt variable ("accouncer") from 2.6.
- The announcer had no default when the script was installed without One-Click.

## [2.6] - 2016-09-17

The announcer option and shared helpers for themes.

### Added

- An `announcer` One-Click option for the name trap messages are sent under (Admiral Ackbar by default).
- A `TrapThemeHelper` object with shared functions for theme authors, including styled D20 attack and save results.

### Changed

- The default theme's message box uses the shared style.

## [2.5] - 2016-07-18

Shared announcements, GM-only messages and stopping options.

### Added

- `ItsATrap.announceTrap()`, which handles messages, sounds, special FX and API commands for themes.
- `gmOnly`: the trap's message is shown only to the GM.
- `stopAt`: the trap stops a token at its centre, at its edge or not at all. A token can set off several traps in one move when they don't stop it.

### Changed

- Traps are checked only when a token's movement changes.

### Fixed

- Some Unicode characters in GM notes broke the trap.
- Formatting was stripped from GM notes that weren't JSON.

## [2.4] - 2016-05-23

Beam FX, revealing to the map layer and areas of effect.

### Added

- Offset and direction for beam-like special FX.
- A `revealTrapsToMap` One-Click option that reveals traps on the map layer instead of the objects layer.
- Areas of effect: Aura 1 sets an area around the trap, and every token in it, in line of sight, is affected.

## [2.3] - 2016-04-28

Special FX and GM notes.

### Added

- `fx`: special FX when the trap goes off, by built-in name, custom FX name or FX definition.
- `notes`: trap notes whispered to the GM when the trap goes off.

## [2.2] - 2016-04-22

Trap themes, sounds, API commands and passive searching.

### Added

- Trap themes for system-specific automation, chosen with the `theme` One-Click option. The default theme is Admiral Ackbar's "IT'S A TRAP!!!" box.
- `sound`: a jukebox track played when the trap goes off.
- `api`: an API command run when the trap goes off, with `TRAP_ID` and `VICTIM_ID` replaced by the IDs.
- Passive search through themes. Walls block it, and a noticed trap is marked with a yellow circle and a ping.

### Changed

- Marked as conflicting with Blood and Honor.

## [2.1] - 2016-04-21

Custom trap messages.

### Added

- Custom trap messages in the trap's GM notes, with inline rolls. A message starting with `!` is sent as an API command.
- GM notes can hold JSON with a `message` property.
- `ItsATrap` exposes its functions to other scripts.

## [2.0] - 2016-03-15

Ada Lindberg first added It's a Trap! to the repository on 2015-01-21, already numbered 2.0, at the root of the Mod folder. The 2.0 folder was made on 2016-03-15 when One-Click support arrived. This entry covers both.

### Added

- Traps are tokens on the GM layer with the cobweb marker. A token on the objects layer that crosses one at any point of its move, waypoints included, sets it off and is moved to the trap's centre, and Admiral Ackbar announces it in chat.
- Traps with the bleeding eye marker are revealed on the objects layer when they go off.
- Flying tokens (wing or angel marker) set off only traps that also have one of those markers.
- The trap's name in the announcement (2015-09-07).
- One-Click support (2016-03-15).
- README lists Token Collisions and Vector Math as required scripts (The Aaron, 2015-02-11; links corrected by Brian, 2015-03-04).

### Changed

- Traps work on every page, not only the page the players are on (2016-04-07).

### Fixed

- A token on a different page from the trap could set it off (2015-09-07).

[4.1.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/4.1.0
[4.0.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/4.0.0
[3.13.3]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.13.3
[3.13.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.13.2
[3.13.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.13.1
[3.13]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.13
[3.12]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.12
[3.11]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.11
[3.10.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.10.1
[3.10]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.10
[3.9.4]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.9.4
[3.9.3]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.9.3
[3.9.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.9.2
[3.9.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.9.1
[3.9]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.9
[3.8]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.8
[3.7.4]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.7.4
[3.7.3]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.7.3
[3.7.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.7.2
[3.7.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.7.1
[3.7]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.7
[3.6]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.6
[3.5.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.5.2
[3.5.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.5.1
[3.5]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.5
[3.4]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.4
[3.3]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.3
[3.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.2
[3.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.1
[3.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/3.0
[2.7]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/2.7
[2.6]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/2.6
[2.5]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/2.5
[2.4]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/2.4
[2.3]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/2.3
[2.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/2.2
[2.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/2.1
[2.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/Its%20A%20Trap/2.0
