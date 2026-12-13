# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Dates for 0.1.9 to 0.1.14 are the dates of the commits that added each version to the Roll20 Mod repository.

## [1.2.0] - 2026-12-13

Concentration gets the house look shared by MidNiteShadow7's Mods: an optional ready message, language buttons in the Help handout, the Concentration icon on every chat card and aligned buttons. Every translation was reviewed, and Hebrew cards read from right to left.

### Added

- **Show the ready message at load** setting (`showReadyMessage`, off by default, also a One-Click checkbox): a short card at each sandbox start with Menu, Help, Status and **Hide at load** buttons.
- A welcome card on first install, with Menu, Status, Help and Command Deck buttons and a note on how to turn on the ready card.
- The language codes in the Help handout's Languages table are buttons that switch Concentration to that language.
- The Concentration icon in the header of every chat card.
- The how-to video in the README.

### Changed

- Chat cards and handouts use the dark-slate colours shared by MidNiteShadow7's Mods, keeping Concentration's amber accent. Every chat message and handout sets its own background and text colour, so it reads the same in Roll20's light and dark modes.
- Later sandbox starts no longer whisper a greeting; upgrade and catch-up notes at start-up are one-line messages. The welcome card replaces the settings menu that the first start used to show.
- Every button lines up with its neighbours: settings, status and advantage rows end in one fixed-width column, other buttons sit in grids of equal columns, and every button on a card (or in the Command Deck) has the same height. Long values stay inside their button. The language codes in the Help handout share one width.
- Handout headers show the plain title; the icon stays as the handouts' journal avatar.
- The README's Languages section has a table of every language, with its code and native name.
- Code tidied to clear every SonarQube finding: smaller functions, and linear regular expressions for D&D 2024 spell and caster names and for Debug Mode notes.

### Fixed

- Every translation reviewed and rewritten, twice. The 1.1.0 machine translations had mistakes such as German "Gleichstrom" (direct current) for DC, "Constitution" as a country's constitution, "Roll" as a paper roll and "save" as saving a file. Each language now uses its own D&D terms (for example SG, DD or CD for DC), one form of address throughout, and the exact button and setting names wherever the text mentions them.
- In Hebrew, whole chat cards, one-line messages, warnings and errors now read from right to left; before, only the body of a card did. Values and buttons sit opposite their labels, and commands and signed numbers such as +3 stay left to right, in chat and in the Help handout.
- The Language setting refuses names built into JavaScript, such as `constructor`, as it does any other unknown language.
- The second review fixed Hungarian and Ukrainian words for casting a spell that meant "bewitch" and "create", Greek "exorcist" for caster, Italian using the same word for chat cards and character sheets, and Command Deck shown untranslated in French, Italian and Spanish (the handout keeps its English name). Help paragraphs that read word for word from English were rewritten.
- Each language uses the same word for token, Command Deck, handout and GM as the other MidNiteShadow7 Mods, for example German "Token" instead of "Spielstein", Italian "GM" instead of "Master", Swedish "SL" and Hebrew "מנחה" instead of "GM", and Polish "materiał" and Hungarian "segédanyag" for a handout (their old words also meant GM notes). German and Dutch keep "Command Deck" in English. Catalan now calls a character sheet "full de personatge", since "fitxa" is its word for a token.
- A long word in a narrow button, such as German "Einstellungen" or the attribute constitution_save_mod, is drawn a little smaller so that it stays whole; before, it broke in the middle. Chinese, Japanese and Korean labels, which wrap between letters, are unchanged.
- `!concentration end` with a name built into JavaScript, such as `constructor`, now says that the token is not concentrating; before, it announced that "Object" had stopped.

## [1.1.0] - 2026-11-21

Brings Concentration up to the standard of the other Mods maintained by MidNiteShadow7. Version 1.0 settings, macros and commands keep working.

### Added

- End messages: "is no longer concentrating on …", "loses concentration on …" after a failed save, and "drops to 0 hit points and loses concentration on …".
- Spell switching: naming a different spell, or casting another concentration spell from a sheet, switches to it and says so.
- Putting the marker on or taking it off by hand starts or ends concentration, with a message.
- **End at 0 HP** setting (on by default): concentration ends without a save at 0 hit points.
- Save DCs stop at 30, as in the 2024 rules.
- `end` and `status` commands, with End buttons on the status card; `help` and `journal`.
- **Concentration - Help** and **Concentration - Command Deck** handouts (GM only).
- Custom token markers can be the Status Marker; changing it moves the marker on concentrating tokens.
- Commands from other Mods (playerid `API`) are accepted, and a `globalThis.Concentration` API (`isConcentrating`, `spellOf`, `start`, `end`, `list`).
- Translations into 24 languages, with a **Language** setting.
- D&D 2024 spell cards use the message's character ID when Roll20 provides it.
- Deleting a concentrating token ends its concentration; new linked tokens of a concentrating character get the marker; pasted marked tokens are tracked.

### Changed

- A D&D 2024 card that only mentions concentration in its text can start concentration but no longer counts as casting a concentration spell over an existing one. Repeated cards for the current spell are ignored.
- New chat cards in the same style as the other Mods, with the settings as buttons in one card.
- `reset` asks for confirmation and keeps who is concentrating.
- Source split into ES modules under `src/`, bundled with Rollup; Node tests run the bundle against a Roll20 stub.
- `docs/` folded into `README.md`, `TESTING.md` and `DEVELOPERS.md`.

### Fixed

- Ending concentration posted nothing, so the last line in chat was often the earlier "is now concentrating on …" message, which read as if ending had started it again. Every way concentration ends now says so, and on which spell.
- Players clicking a reminder's Roll or Advantage button started or ended concentration on whatever token they had selected instead of rolling. The buttons now roll for the GM and the token's players.
- Damage was compared as text, so a bar going from 10 to 9 was not seen as damage. Bar values are compared as numbers.
- The One-Click settings on the Mod's page were never read. They now apply on startup when changed.
- Changing the HP Bar needed a restart.
- A failed save on one goblin took the marker off every token made from the same sheet. Unlinked tokens now concentrate on their own.
- Send Reminder To `character` whispered to the first word of the token's name. Whispers now go to the character by its full name, with a copy to the GM.
- 5e OGL spell cards that list `charname` before `name` gave the caster's name as the spell.
- Damage dealt by other Mods, such as AlterBars, called for no save, because Roll20 raises no event when a Mod changes a token bar. Concentration now checks the hit points of everyone concentrating shortly after each Mod command, and when a linked hit point attribute changes.

### Security

- Spell cards only start concentration for characters the sender controls (or from the GM and other Mods); version 1.0 let anyone mark any character by posting a card with its name.

## [1.0.0] - 2026-05-23

MidNiteShadow7's first version: D&D 2024 (Beacon) spell detection, Support Mode and safer save buttons.

### Added

- Dedicated legacy and Beacon spell-detection paths.
- Support Mode for debug output with two levels:
  - Basic: short support-friendly diagnostics.
  - Detailed: structured diagnostics for troubleshooting.
- Pending roll ID flow for Roll and Advantage buttons.
- Pending roll cleanup for expired entries.
- Guarded CON save modifier lookup helper.
- Documentation set for compatibility and testing:
  - `docs/beacon-compatibility.md`
  - `docs/troubleshooting.md`
  - `docs/testing-checklist.md`

### Changed

- Updated script and package versioning to `1.0.0`.
- Hardened Beacon matching heuristics for concentration spell cards.
- Improved character resolution using character ID first, then exact-name fallback.
- Preferred represented tokens on the caster's current page before global fallback.
- Refreshed README and metadata for current Roll20/Beacon behavior.
- Refactored API input handling into dedicated parse/dispatch helpers.
- Refactored HP-loss concentration flow into focused reminder/button/tracking helpers.
- Added JSDoc typedefs and function docs for core detection, command, roll, and config flows.

### Fixed

- Fixed selected-token manual toggle whisper targeting for character mode.
- Prevented brittle regex indexing assumptions on unmatched spell content.
- Improved marker-change loop protection using tracking keys.
- Added safer marker removal behavior for represented and unlinked tokens.
- Improved handling of missing or expired pending roll IDs.

### Security

- Validates API command and config input values before applying state changes.
- Escapes dynamic chat-rendered values to reduce markup injection risk.

## [0.2.0] - 2024-06-02

Works with D&D 2024 (Beacon) sheets.

### Changed

- Updated script behavior to work with Beacon sheets.

## [0.1.14] - 2018-10-11

Advantage with automatic saves, and a fix for very high damage.

### Changed

- Updated autoroll advantage behavior.

### Fixed

- Fixed crash when processing very high damage values.

## [0.1.13] - 2018-10-10

Optional automatic saves with advantage, and a roll button when saves are not automatic.

### Added

- Optional autoroll with advantage.
- Optional roll button when autoroll is disabled.

## [0.1.12] - 2018-05-14

A spell name after the command, and players can use it for their own characters.

### Added

- `!concentration` accepts an additional spell-name argument.
- Players can use `!concentration` for characters they control.

## [0.1.11] - 2018-05-10

The command toggles the marker on the selected tokens.

### Changed

- `!concentration` with selected tokens toggles the concentration status marker.

## [0.1.10] - 2018-05-09

A failed automatic save takes the marker off.

### Fixed

- When autoroll is enabled and the save fails, the concentration marker is removed automatically.

## [0.1.9] - 2018-05-08

Optional automatic saves.

### Added

- Optional auto-roll saves.

## [0.1.8] - 2018-05-01

A bug fix.

### Fixed

- Bugfix.

## [0.1.7] - 2018-04-28

The marker comes off every token of the character.

### Fixed

- Removes status marker from all represented objects when concentration is removed.

## [0.1.5] - 2018-04-25

The spell-cast save reminder goes to the right player.

### Fixed

- Correct whisper target on spell-cast concentration check.
