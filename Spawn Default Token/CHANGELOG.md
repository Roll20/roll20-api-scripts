# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/).
Versions use David M.'s two-part `0.x` numbering, not Semantic Versioning: each release adds one to the second number.

Dates for 0.0 to 0.26 are the dates of the commits that added each version to the Roll20 Mod repository. Several versions were released in one pull request, so some share a date. Entries for 0.0 to 0.26 come from David M.'s commit messages and the code in each version's folder.

## [0.28] - 2026-12-13

Spawning works on pages without a grid, Updated Dynamic Lighting tokens show their light, and many placement and option bugs are fixed. The script was reworked into small functions and is now covered by automated tests.

### Added

- **`!Spawn --help`** whispers a short card with the common options and links to the README and the forum thread. It needs no selected token.
- **`!Spawn --settings`** (GM only) shows and changes Spawn's one setting, **Show the ready message at load** (off by default, kept in the game's state). `--settings|showReadyMessage on` or `off` changes it directly.
- **A welcome card** for the GM the first time the API sandbox starts after installing or upgrading, with Help and Settings buttons. With the setting on, a short ready card with Help, Settings and Hide at load buttons follows every start.
- **The Mod's icon** at the left of every card's header.

### Changed

- Errors and warnings are whispered in coloured boxes, red for errors and amber for warnings, in the same style as MidNiteShadow7's other Mods. They read the same in Roll20's light and dark themes.
- Text typed into a command, such as a character's name, is shown as written in Spawn's replies: HTML in it is no longer run.
- Tokens that would be off the page are no longer skipped silently: the caller is told how many were not spawned.
- `--placement` names may be written in any case (`Row`, `GRID 3`).
- Error messages name the right option and list every option and placement.

### Fixed

- **Pages without a grid:** tokens spawned on top of each other, and `--size` made them 0 by 0. A page with its grid turned off now uses 70-pixel squares, one Roll20 unit.
- **Updated Dynamic Lighting:** spawned tokens could stay dark until a light or vision setting was changed by hand. After each spawn, Spawn turns the token's light and vision switches off and on again so that Roll20 draws them.
- The edge of the page was worked out from the grid size, so on a page with a 2-unit grid tokens could not spawn in its right or bottom half, and on a half-unit grid they could spawn off it.
- An `--offset` from a non-square origin token (for example 1×3) moved the spawn point by the token's width instead of its height.
- With two or more origin tokens of different sizes and no `--force`, the later tokens were placed using another token's size.
- `--placement|Row` and other placement names in capitals were treated as `stack`.
- `--placement|grid 0` stopped the Mod sandbox.
- `--rotation|0` was rejected.
- `--resizeSource` and `--resizeTarget` did nothing when only the width or only the height changed, stopped the sandbox when a size was not a number, and deleted the resized token when `--expand` was told to delete the spawned tokens.
- `--side` with a side the token does not have gave an unhandled exception. It now says how many sides the token has. Sides stored URL-encoded are read correctly.
- A character with no default token gave "Unexpected end of JSON input" once for every token. Spawn now says the character has no default token.
- An option with no value, such as `--name` on its own, gave an unhandled exception.
- An unknown option named like a built-in JavaScript property, such as `--constructor`, was not reported.
- "Cannot re-use the api chat button" was whispered twice.
- `{{` and `}}` were left in commands whose lines were separated by plain line breaks.
- Other commands starting with `!Spawn`, such as `!SpawnSomething`, were treated as Spawn commands.
- `--offset` accepted up to 3,500 squares, although its error message gives 50 as the most. A larger offset is now refused.
- A command with the word `memento` in it, such as `!Spawn --name|memento`, gave an unhandled exception when no token was selected. It now asks for a token.
- The line offset recorded in `API_Meta` was wrong.

## [0.27] - 2026-12-07

Other Mods can run Spawn, and the bugs reported on the forum since 0.26 are fixed. Maintained by MidNiteShadow7 from this version on.

### Added

- **`--ids|tokenID,tokenID…`** names the origin tokens instead of the selected ones, so other Mods can run Spawn: a Mod's message has no selected tokens. Separate the IDs with commas or spaces. Only the GM or another Mod may use it; a player is told so and nothing is spawned. Example, as an It's a Trap! trap's API command: `!Spawn --name|Goblin --ids|TARGET_ID`.
- **A warning when two or more characters have the name given in `--name`.** Spawn still uses one of them, and tells the GM to rename the others to choose which.

### Changed

- **Breaking:** Without `--size`, tokens spawn at the default token's own size (an Ogre's 2×2 default token spawns at 2×2). Before, they always spawned at 1×1. Add `--size|1` to keep the old size.
- Replies to commands sent by other Mods are whispered to the GM.
- An `--ability` run by a command from another Mod is sent as "SpawnAPI", because a Mod has no player name to speak as.
- `--name` first looks for an exact match (ignoring case), then for a character whose name only differs by spaces at either end.

### Fixed

- **A command sent by another Mod crashed the whole Mod sandbox** with "Cannot read properties of undefined (reading 'who')", stopping every Mod in the game until it was restarted. Mod messages come from player "API", which has no player object: looking it up failed, and the error handler then failed too. This was the "reading 'who'" error reported on the forum.
- `--tokenProps` on/off values such as `showname:0`, `showname:false` or `showname:no` turned the property **on**, because any text that was not empty counted as true. `false`, `no`, `off`, `0` and an empty value now turn it off; `true`, `yes`, `1` and other values turn it on.
- `%comma%` in `--tokenProps` only became a comma the first time it was used in a value. Every `%comma%` now does.
- A colon in a `--tokenProps` value cut the value short, so `gmnotes`, `tooltip` and custom status markers (`name::id`) containing `:` lost the rest. A value now runs from the first colon to the next comma.
- Six `--tokenProps` properties could not be used, because their names in the list of allowed properties began with a space: `limit_field_of_vision_center`, `limit_field_of_vision_total`, `has_limit_field_of_night_vision`, `limit_field_of_night_vision_center`, `limit_field_of_night_vision_total` and `has_directional_bright_light`.
- A character whose name had a space at either end in the Journal could not be found by `--name`.

## [0.26] - 2023-02-06

### Fixed

- The line offset recorded in `API_Meta`, used to report the right line number in errors.

## [0.25] - 2022-03-15

### Added

- `--targets|#, text` takes optional text to show on the **Select Targets** button. Write `%comma%` for a comma in the text.

## [0.24] - 2022-01-12

### Added

- `--tokenProps|prop:value,prop:value…` sets token properties on the spawned tokens.
- `--controlledby|names or IDs` sets who controls the character being spawned; start the list with `+` to add to the current list instead of replacing it.

## [0.23] - 2021-11-24

### Added

- `--tooltip|text` sets the spawned tokens' tooltip.

## [0.22] - 2021-09-15

### Fixed

- The `--bar1`, `--bar2` and `--bar3` overrides.

## [0.21] - 2021-06-10

### Fixed

- Spawned tokens now work with the TokenNameNumber Mod.

## [0.20] - 2021-06-07

### Added

- `API_Meta` line-offset reporting.

### Fixed

- Placement on pages whose grid is not the usual 70 pixels (a cell width other than 1).

## [0.19] - 2021-04-14

### Added

- `--tokenName|name` gives the spawned tokens a name other than the character's.

## [0.18] - 2021-04-04

### Added

- `--isDrawing|true` spawns tokens as drawings.

### Changed

- `--size` accepts a single number for square tokens (`--size|2` is the same as `--size|2,2`).

## [0.17] - 2021-03-15

### Added

- `--layer|objects, map or gm` spawns the tokens on a chosen layer.

## [0.16] - 2021-03-13

### Added

- `--rotation|angle` (or `random`) turns the spawned tokens.

## [0.15] - 2021-03-12

### Added

- `--placement|random #` places the tokens in random squares of a # by # grid.
- `--expand|frames,delay,true` deletes the spawned token when the animation ends, for spell effects.

### Removed

- The limit of 20 tokens per origin for `--qty`.

## [0.14] - 2021-03-05

### Added

- `--deleteSource` and `--deleteTarget` delete the selected or target tokens after spawning.
- `--resizeSource` and `--resizeTarget` animate the selected or target tokens to a new size, deleting them if a size is 0.

### Fixed

- Error handling while reading the command options (2021-03-06).

## [0.13] - 2021-02-13

### Fixed

- Light and vision settings on spawned tokens.

## [0.12] - 2021-01-10

### Added

- `KeepLink` after a `--bar1`, `--bar2` or `--bar3` value keeps the bar linked to the sheet.

## [0.11] - 2021-01-01

### Changed

- Improved error handling and messages.

## [0.10] - 2020-12-31

### Changed

- Tokens spawn on the same layer as the origin token.

## [0.9] - 2020-09-04

### Added

- `--expand|frames,delay` animates spawned tokens growing from nothing to full size.

## [0.8] - 2020-09-02

### Added

- `--bar1`, `--bar2` and `--bar3` set the spawned tokens' bar values.

## [0.7] - 2020-08-25

### Added

- `--placement|cross #`, a `+` pattern starting # squares above the origin.

## [0.6] - 2020-08-24

### Fixed

- Some default tokens did not spawn correctly (0.2 to 0.6).

## [0.5] - 2020-08-24

### Added

- `--fx|type-colour` plays an effect at each origin point.

## [0.4] - 2020-08-24

### Fixed

- Some default tokens did not spawn correctly.

## [0.3] - 2020-08-24

### Fixed

- Some default tokens did not spawn correctly.

## [0.2] - 2020-08-24

### Fixed

- Some default tokens did not spawn correctly.

## [0.1] - 2020-08-10

The first version in the Roll20 One-Click library (the same code as 0.0).

## [0.0] - 2020-08-10

First release by David M.

### Added

- `!Spawn --name|character` spawns the character's default token at each selected token.
- `--targets` to spawn at target tokens, `--qty`, `--offset`, `--size`, `--side`, `--order`, `--light`, `--mook`, `--force`, `--sheet` and `--ability`.
- `--placement` options `stack`, `row`, `column`, `surround`, `grid #` and `burst #`.

[0.27]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.27
[0.26]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.26
[0.25]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.25
[0.24]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.24
[0.23]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.23
[0.22]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.22
[0.21]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.21
[0.20]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.20
[0.19]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.19
[0.18]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.18
[0.17]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.17
[0.16]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.16
[0.15]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.15
[0.14]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.14
[0.13]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.13
[0.12]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.12
[0.11]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.11
[0.10]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.10
[0.9]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.9
[0.8]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.8
[0.7]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.7
[0.6]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.6
[0.5]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.5
[0.4]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.4
[0.3]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.3
[0.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.2
[0.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.1
[0.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/Spawn%20Default%20Token/0.0
