# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-13

InspirationTracker gets the house look shared by MidNiteShadow7's Mods: an optional ready message, language buttons in the Help handout and the Mod icon on every chat card.

### Added

- **Ready message**: a new setting, **Show the ready message at load** (off by default, also on the Mod's page in the API Scripts screen), whispers the GM a short card with Menu, Help, Settings and Hide at load buttons each time the API sandbox starts.
- **Welcome card** on first install, with Menu, Party, Help and Settings buttons, and what was kept from 0.1.x when upgrading from it.
- **Language buttons** in the Help handout: each code in the Languages table switches InspirationTracker to that language; the language in use is highlighted.
- The InspirationTracker icon at the left of every chat card's header (handouts already show it as their Journal icon).
- The how-to video and a Languages table in the README.
- In Hebrew, chat cards and handouts read from right to left.

### Changed

- Cards and handouts use the dark slate colours shared by MidNiteShadow7's Mods, keeping InspirationTracker's gold accent and purple buttons.
- Short confirmations, such as inspiration taken away, sheets synced or a spend with its Undo button, are one-line messages instead of whole cards.
- The Mod no longer whispers the GM a card at every start; turn on **Show the ready message at load** to keep one.
- The settings card has a Start-up group for the new setting.
- Buttons are the same size and line up. Each button is drawn by its table cell, so every button in a row has the same height, set from the longest label on the card. Setting and pool buttons form one fixed-width column at the right, and long values wrap inside the button rather than being cut short. Button grids have equal columns. The Command Deck's buttons sit in a grid of four, and the Help handout's language buttons share one width.
- Every translation has been read through and corrected, with shorter labels for buttons that broke in the middle of a word.
- Each language now uses the same word for token, Command Deck, handout and GM as MidNiteShadow7's other Mods, and the Command Deck's heading is translated (German and Dutch keep Command Deck). In Catalan a token is now a fitxa and a character sheet a full.
- Announcement cards no longer show the inspiration picture from 0.1.x beside the text; the icon in the card's header takes its place.

### Fixed

- Unticking **Players see the party overview** (or any checkbox) on the Mod's page in the API Scripts screen now turns that setting off. An unticked box came through empty and was ignored, so the setting stayed on.
- When a character's sheet refuses a change, the choice to pass Heroic Inspiration on, and the GM's **Undo** button, can now be used again. They were used up by the failed try.
- In Hebrew, sentences mixing Hebrew with numbers or English came out in the wrong order. Values and buttons now sit on the left, opposite their labels, commands stay left to right, and the Help handout's table headings sit over their columns.
- Long commands in the Help handout now wrap. They pushed their descriptions out of the dark box, where light mode showed them as pale text on white.
- `!inspiration set language` no longer accepts words such as `constructor`, which are not languages.
- A points pool can now be named in Greek, Cyrillic, Hebrew, Japanese, Korean, Chinese or any other script. Such names were refused, as only Latin letters and digits counted. Existing pools keep their IDs.

## [1.0.0] - 2026-11-19

A rewrite by MidNiteShadow7 of Robin Kuiper's InspirationTracker, which was reported as not working with the D&D 2024 sheet.

### Added

- **Player spending**: players spend inspiration for characters they control with a **Spend** button or the **Inspiration** token action (`!inspiration macro`). The GM is told who spent it, with an **Undo** button. Clearing the box on a sheet or taking the marker off a token counts as a spend too.
- **Heroic Inspiration wording**: characters on the 2024 rules say Heroic Inspiration, those on the 2014 rules say Inspiration, following each D&D 2024 sheet's rules setting. The **Wording** setting can force either.
- **Passing it on (2024 rules)**: a character who would gain Heroic Inspiration while having it can give it to a party member who does not have it.
- **Party overview** (`!inspiration party`) with Give, Remove and Spend buttons, and `party add` / `party remove` to change who is in it. Players can be allowed to see it.
- **Points pools**: set **Tracking** to **Points pool** to track inspiration as points that build up and are spent a few at a time, with `give`, `remove` and `spend <points>`, and **Boost** (`boost <bonus>`) to spend points for a bonus to a roll at the pool's cost per +1. The points are kept in the sheet's resource box that has the pool's name, or in a plain attribute, so pools work on any sheet; the Party card says which for each character. The GM can rename the default pool and add more (`!inspiration pools`), for hero points, luck and the like, used with `--pool <name>`.
- **Custom token markers**: any marker from the game's marker sets, stored by tag, or **None** for no marker on tokens. The sheet's inspiration box and each points pool have a marker of their own; a pool starts with none.
- `give`, `remove`, `toggle`, `spend`, `undo`, `sync`, `status`, `set`, `reset`, `help` and `journal rebuild` commands, and `--ids` to act on tokens or characters by ID.
- Settings for who sees announcements, player spending, the player overview and passing on.
- Help and Command Deck handouts, and menus, messages and handouts in 24 languages.
- Chat cards laid out like the handouts: section headings, settings grouped by subject, buttons in even columns, and a block for each character with its buttons underneath.
- Commands from other Mods, and an API: `InspirationTracker.give`, `spend`, `remove`, `isInspired`, `points`, `givePoints`, `spendPoints` and `ObserveTokenChange`.

### Changed

- The command is always `!inspiration`. A command name chosen in 0.1.x keeps working alongside it.
- Settings live in `state.InspirationTracker`. The marker, special effect and effect type are copied from 0.1.x, whose state is left in place.

### Fixed

- Inspiration on the D&D Fifth Edition (5E & 5.5E, 2024) sheet is now read and written. 0.1.4 looked for an `inspiration` attribute with `findObjs`, which cannot see Beacon sheets, so every toggle answered "Could not find attribute named: inspiration", markers added by hand never reached the sheet, and ticking the box on the sheet never showed the marker. The 2024 sheet is now read and written with `getSheetItem` and `setSheetItem`, and changes on the sheet are noticed through its `store` attribute.
- A 2014 OGL character whose Inspiration box had never been ticked has no `inspiration` attribute yet; giving it inspiration now creates the attribute instead of failing.
- Tokens on every page get the marker and the special effect, and the effect plays on the page the token is on.
- The marker list was fixed in the code; it now comes from the game's own token marker sets.

## [0.1.4] - 2018-04-29

Robin Kuiper. Adding the marker by hand or with TokenMod gives inspiration; optional special effect; `!inspiration` toggles inspiration on the selected tokens.

## [0.1.2] - 2018-04-28

Robin Kuiper. Fixed an error when giving inspiration.
