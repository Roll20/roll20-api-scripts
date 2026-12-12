# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) from version 2.0.0. Versions 1.0 to 1.3 were numbered by Ada Lindberg.

## [2.1.0] - 2026-12-09

Map pins and whole areas as hidden locations, GM reticles for hidden places, explorer tokens, and the house look shared by MidNiteShadow7's Mods.

### Added

- **Map pins as hidden locations.** Mark Location takes map pins as well as tokens. While its hex is covered a pin is visible to the GM only; when the hex is revealed the pin is shown again and its title is announced.
- **Area locations.** A location token that covers several hexes, such as a village or a forest, is hidden under all of them, and revealing any one of them uncovers the whole area with one announcement.
- **Hidden places** (`!hexploration place <name>`, Hidden Place button): names the selected hexes and draws a red reticle over each on the GM layer. When a place is found it is announced, and its reticle turns grey and stays for the GM. An empty name removes the places; Reset Page removes them too.
- **Explorer tokens** (`!hexploration explorer`, `!hexploration explorer off`): a house, wagon, ship or party marker reveals hexes like a character token, whatever it represents and whoever controls it, from the token layer or the map layer.
- The Status card counts area locations, hidden places, found places and explorers.
- **Ready message.** The first start whispers the GM a welcome card with Menu, Command Deck, Help and Settings buttons. Later starts stay quiet unless the new **Show the ready message at load** setting (`showReadyMessage`, off by default, also a One-Click checkbox) is on; the ready card has Menu, Help, Settings and Hide at load buttons. Upgraded games get no welcome card. Upgrade and forgotten-hex notices are still always shown.
- **Language buttons** in the Help handout: click a language's code in the Languages table to switch to it.
- The README shows the how-to video and lists the languages.

### Changed

- Chat cards and handouts use the look shared by MidNiteShadow7's Mods: dark slate cards with Hexploration's gold accent, the Mod's icon in each card header, buttons laid out in even columns, and a small one-line box for confirmations instead of a whole card.
- Every button in a card or handout is the same size as its neighbours and lines up with them: menus and the Command Deck use even columns with one button height, and each setting's value is a button of one fixed width in a single column (long values wrap inside it).
- The Languages table starts with the language code (with its flag), then the English and native names.
- The translations in all 23 other languages have been read through and corrected: game terms, the word for a hex, the same name for each thing in buttons, settings and the Help handout, and Help paragraphs that read naturally. Token, Command Deck, handout and GM use the same word in each language as MidNiteShadow7's other Mods.
- A button label whose longest word would not fit, such as German "Einstellungen" in the menu, is drawn a little smaller so the word stays whole.
- The Help and Command Deck handouts are named in the GM's language, such as "Hexploration - Hilfe", and renamed when the language changes. The Command Deck's title is translated too.

### Fixed

- A hidden location token taken from the map layer goes back to the map layer when it is found or unmarked. It used to come back on the token layer.
- The Reset Page confirmation and the Help handout no longer say that hidden locations always go back to the token layer.
- Hexes are always filed under the right cell after the grid moves, so a token uncovers the hex it steps onto. Rescan moved hexes one at a time, so a run of hexes shifted one way was blocked by its own neighbours, and swapped hexes were never put right. If tokens uncover the hex next door on a page, click Rescan once.
- Calibrate no longer gives every hex on the page a new row and column when the page's grid has been moved with Roll20's map alignment.
- Undo Last Fill, area locations and found hidden places keep working after a rescan or calibration re-files their hexes.
- The names of built-in JavaScript properties, such as `constructor`, are no longer accepted as languages.
- In Hebrew, chat cards, warnings and errors read from right to left, with values and buttons on the left. Commands, colours and English names stay left to right, in chat and in the handouts.
- A Calibrate that fails no longer removes the calibration the page already had.
- `!hexploration set constructor x` says the setting is unknown, rather than that its value is not valid.
- A Fill, Inverse Fill or Conceal that cannot go ahead, because it would need too many hexes or its shapes cover none, no longer deletes the drawn shapes.
- Deleting a hex by hand also brings its hidden location token or pin out of hiding and removes its hidden place's reticle. Locations you have already shown or moved, and anything another hex uses, are left alone.

## [2.0.3] - 2026-11-01

Other Mods can send Hexploration commands.

### Changed

- The Help handout says that other Mods can send these commands, in all 24 languages.

### Fixed

- Commands sent by other Mods, such as a ScriptCards `--@hexploration|` call, are no longer ignored. Roll20 sends them from the player "API", which is not a GM. Their replies are whispered to the GM.

## [2.0.2] - 2026-10-30

Naming a hex no longer stops Jumpgate drawing the tabletop, undo keeps hidden locations, and every translation was proofread.

### Changed

- The help handout and README explain that Jumpgate draws the GM layer below the foreground layer, so name labels only show over covered hexes when Hex Layer is set to the token layer.

### Fixed

- Naming a hex no longer stops Jumpgate drawing the tabletop. Name labels were made without a font, which Jumpgate cannot draw, so Roll20 showed "Something Went Wrong" until the page was refreshed, and again whenever the page was opened. Labels now use Arial, and labels made by 2.0.0 and 2.0.1 are given the font on startup or when the page is rescanned.
- Undoing a fill no longer forgets the locations it hid. A token marked with Mark Location went back to the token layer as an ordinary token, so the next fill covered it without hiding it, and finding it was not announced.
- Translations: "hex" had been translated as hexadecimal, witch, spell or magic in several languages, some messages were partly left in English, and a few said the opposite of the English. All 23 translations were proofread; each language now uses one word for hex, and the `!hexploration set language` command in the help is no longer translated.

## [2.0.1] - 2026-10-30

Glimpse and see-through hex colours work in Jumpgate.

### Changed

- The README lists the colour formats the settings accept and explains how they are used in Jumpgate.
- The help handout, settings descriptions and README explain how Hex Reveal Distance and Line of Sight work together, with a mountain range example. Neither makes a difference with the default Sight Distance of 1, and Hex Reveal Distance only applies to hexes filled after it is set.

### Fixed

- Glimpse works in Jumpgate. Jumpgate ignores `rgb()` and `rgba()` colours on drawn shapes, so glimpsed hexes kept their solid fill. Fill, border and glimpse colours are now converted to `#rrggbb` or `#rrggbbaa` for Jumpgate hexes, so `rgba()` fill colours make see-through hexes too. Hexes left solid by 2.0.0 are repainted the next time a token sees them.
- The colour swatches on the settings card show colours with transparency. Roll20 chat dropped `#rrggbbaa` colours and `rgb()` colours with a fourth value, leaving the swatch empty.

## [2.0.0] - 2026-10-29

A full rewrite by MidNiteShadow7 of Ada Lindberg's Hexploration, which no longer worked in Jumpgate games.

### Added

- Legacy support continues alongside Jumpgate; the engine is detected automatically.
- Hex Layer setting: draw on the foreground layer (above tokens) or the token layer. Auto tries the foreground layer first and falls back to the token layer.
- Reveal Along Path: the whole route a token is dragged along is revealed, including waypoints.
- Large tokens reveal every hex they cover.
- Tokens That Reveal setting: player tokens (default), character tokens (the version 1 behaviour) or all tokens.
- Glimpse reveal mode: hexes within sight turn see-through and clear when entered.
- Line of Sight can be switched off.
- Mark Location and Unmark commands for hidden location tokens. The version 1 `white-tower` marker still works.
- Announce Discoveries (everyone, GM only, off) and Ping Discoveries settings.
- Hide Covered Tokens: player-visible names, bars and auras of tokens under covered hexes are switched off until they are uncovered, because Roll20 draws them above the hexes.
- Reveal and Conceal for selected hexes, shapes and tokens; Reveal Page; Reset Page; Explore.
- Undo for the last fill, inverse fill or conceal, including the shapes it used.
- Per-page overrides for the reveal settings.
- Rescan: rebuilds a page's hex list after a page or game is copied, re-linking name labels and location tokens.
- Calibrate: lines the hex grid up with tokens snapped to hex centres.
- Status card for the current page.
- Help and Command Deck handouts in the Journal.
- 24 languages.
- `Hexploration.revealAround(token)` API for other Mods, and automatic support for tokens moved by TokenMod.
- Hex Layer, Tokens That Reveal and Language on the One-Click settings page.

### Changed

- Primary command is now `!hexploration` with subcommands. The version 1 `!hexploration_*` commands still work.
- No longer depends on PathMath, MatrixMath, Vector Math or HTML Builder.
- New installs default to dark hexes with a sight distance of 1. Upgraded games keep their settings.
- Version 1 state is migrated automatically; hexes whose paths no longer exist are forgotten on startup.
- Rebuilt with Rollup and Prettier; source split into ES modules with unit and end-to-end tests.

### Fixed

- Works in Jumpgate: shapes drawn in Jumpgate (`pathv2`) can be filled, hexes are drawn as `pathv2`, and deleted Jumpgate hexes are forgotten.
- Hexes line up with Jumpgate's regular hex grid. Legacy pages keep the exact version 1 spacing so existing maps stay aligned.
- Hexes on the far right and bottom of the page are now covered by Inverse Fill.
- A token near the edge of a hex is now placed in the correct hex.
- Moving a token on the GM layer, or a monster controlled only by the GM, no longer reveals the map.
- Tokens dragged quickly across the map no longer skip the hexes in between.
- Bar, marker and other non-movement changes no longer trigger reveals.
- No more crashes when a hex, its label or its icon was deleted by hand, when Name Hex is used on something that is not a hex, or when Fill is used with a token selected.
- Location names are HTML-escaped in chat.
- Players can no longer run the commands; they are GM only.
- Large fills are drawn in batches so they do not trip the API's long-running script watchdog.

## [1.3] - 2019-03-19

Fixed a couple of state bugs.

## [1.2] - 2018-10-26

Maximum reveal distance, line-of-sight enforcement and icons for hexes.

## [1.1] - 2018-04-05

Chat menu, hex colours, reveal distance, named hexes and inverse fill.

## [1.0] - 2018-03-13

Initial release.
