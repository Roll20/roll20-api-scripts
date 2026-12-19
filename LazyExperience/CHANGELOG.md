# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.0] - 2026-12-19

Start a new campaign at session 1 in the same game.

### Added

- **New campaign**: `!lazyxp reset campaign`, or **New Campaign** on the Command Deck, takes the session number back to 1 and clears unpaid XP, bonuses, carried-over XP and absences. It asks first. The old Session Log is kept as a handout with the date in its name, and level-up notices start again from the first level. The settings, the party and the XP on the character sheets stay as they are. Suggested by FFR.

### Changed

- `!lazyxp reset` followed by a word it doesn't know is now refused. It used to reset the settings, so a mistyped `reset session` lost them. `!lazyxp reset` on its own still resets the settings.

## [1.2.0] - 2026-12-13

LazyExperience gets non-earners (familiars, pets, steeds and followers that gain no XP) and the house look shared by MidNiteShadow7's Mods.

### Added

- **Non-earners**: `!lazyxp noxp` marks the selected characters (or `--ids`) as party members that gain no XP, such as familiars, pets, steeds and followers; `!lazyxp earn` turns them back. They stay in the party, take no share of creature or session XP, are skipped by `bonus`, `give` and `add` (with a warning), and are not counted for the average party level. The Party card shows them as **(no XP)** with **Earns XP** and **Leave Out** buttons, and the Command Deck has **No XP** and **Earns XP** buttons. Suggested by Keith Curtis.
- **No-XP tags** (`nonEarnerTags`): characters with one of these journal tags gain no XP without being marked. The defaults are `noxp, familiar, pet, steed, mount, follower`, and **Earns XP** overrides a tag for one character. The setting is on the settings card and in the One-Click options; blank turns tags off.
- **Ready message**: a new setting, **Show the ready message at load** (off by default, also on the Mod's page in the API Scripts screen), whispers the GM a short card with Menu, Help, Settings and Hide at load buttons each time the API sandbox starts. The first-install welcome card has Menu, Party, Help and Settings buttons.
- **Language buttons** in the Help handout: each code in the Languages table switches LazyExperience to that language; the language in use is highlighted.
- The LazyExperience icon at the left of every chat card's header (handouts already show it as their Journal icon).
- A **General** group in the settings card, with the language and the ready message.

### Changed

- Chat cards, menus and one-line messages use the same look as MidNiteShadow7's other Mods, readable in Roll20's light and dark themes. Buttons are the same size and line up: menu buttons sit in grids of equal columns, the buttons beside settings and party members fill one column with the same width and right edge (long values wrap inside), buttons in a row share one height, the Command Deck is a grid, and the language codes in the Help handout share one width.
- **Ignore** on a defeat's prompt now replies that no XP was added and that **Add** and **Other Amount** still work until the session ends. The warning for a defeat that can't be added says why.
- The Languages table in the Help handout lists Code, Language and Native name, in that order.
- All 23 translations were read through and corrected: game terms follow each language's official edition where there is one, button and setting names quoted in the handout match the buttons, and the Help handout reads naturally. The names of the game system choices that are not a sheet's name (such as _Custom fields_) and the Command Deck's heading are now translated.
- Every translation uses the same word for token, Command Deck, handout and GM as MidNiteShadow7's other Mods, such as "SL" and "Token" in German and "jeton", "document" and "MJ" in French. In Catalan the character sheet is now "full", so it no longer shares the word "fitxa" with tokens.
- Game-system names (such as Savage Worlds, Shadowrun and Call of Cthulhu) and the Command Deck handout's heading are now translated.

### Fixed

- Unticking a checkbox on the Mod's page in the API Scripts screen now turns that setting off (an unticked box came through empty and was read as ticked).
- `!lazyxp add` with a negative amount while XP is paid instantly is refused with a warning; it used to drop the XP carried over from earlier awards.
- Shares on the Party card are rounded to two decimal places.
- **Other Amount** with more than 10,000,000 XP said the XP was added, added nothing and closed the defeat. It is now refused with a message that gives the limit, and the defeat stays open. `add`, `bonus`, `give` and `kill --xp` give the same message.
- **Undo** after switching to instant payout during a session could take back an older award that wasn't paid yet. It now only takes back the latest award, and says so when that one has been paid.
- `!lazyxp lang` with a name built into JavaScript, such as `toString`, was accepted as a language. It is now refused.
- **Hebrew**: cards, warnings and errors in chat now read from right to left, values sit at the left-hand edge, and the headings of the handouts' tables line up with their columns. Commands, signed amounts such as `+50` and level ranges such as `14+` are no longer turned round.
- **Hebrew**: setting values named in a sentence, such as `end` or `party, players or manual`, now read left to right.
- `!lazyxp share 0,5` is now taken as half a share, as many languages write it; it used to be refused. Translations for languages that use a decimal comma now write the example share as 0,5.

## [1.1.0] - 2026-11-19

Pathfinder 1E XP tracks, and the next-level boxes are read where Roll20 keeps them.

### Added

- The **Pathfinder 1E track** setting (`pf1Track`): fast, medium or slow, or tracks that change by level, such as `fast 1-3, medium 4-13, slow 14+`. A character advances on the track for the level they are on now. The XP for the next level is written to the sheet's next-level box after each award, so the sheet and the level-up notices agree. `sheet` reads the box as the GM types it instead. The settings card has a track button and a **Mixed** button for tracks by level, and there's a One-Click option.

### Changed

- On Pathfinder 1E sheets the next-level box is now written by the Mod, from the medium track unless the setting says otherwise. Set **Pathfinder 1E track** to `sheet` to keep typing it yourself.
- `!lazyxp show` uses the same XP for the next level as the level-up notices.

### Fixed

- The next-level boxes on the Pathfinder 1E (both sheets) and Starfinder sheets were never read. Roll20 keeps them as the max of the XP attribute, not as attributes of their own, so the level tables were always used.

## [1.0.0] - 2026-11-19

A rewrite of Robin Kuiper's 0.1.14. Existing games are upgraded automatically.

### Added

- Game-system profiles, picked per character from its sheet. Each was tested in Roll20 except where noted, and the README lists them under Supported sheets:
  - D&D 5E 2024 (Beacon, read and written with `getSheetItem`/`setSheetItem`)
  - D&D 5E 2014 and 5e Shaped
  - Pathfinder 1E (Roll20 and Community) and Pathfinder 2E
  - Starfinder, Old-School Essentials, Dungeon Crawl Classics and Dungeon World
  - WFRP 4E (XP ledger rows; partly supported, as the sheet does not recalculate its totals), Shadowrun 5E/6E (karma) and Cypher
  - Savage Worlds, 13th Age, Cosmere (not tested) and Call of Cthulhu, which have no XP: awards are refused with a warning
  - A custom profile with your own field names and level table
- Roll20's own party (Jumpgate's Party Member) as the roster, falling back to characters controlled by players. `party add`/`remove` ticks Party Member from chat.
- Defeated creatures, noticed in the same way as HealthColors:
  - the HP bar dropping to 0 (on the token, on its linked attribute, or through TokenMod)
  - the defeated marker (built-in or custom)
  - DeathTracker 1.0's dead status

  The GM is asked first, or the XP is added automatically. Creature XP comes from the sheet's XP value, the challenge rating, or (Pathfinder 2E) the level difference.

- Fair splits: absent characters (with an Absent share), per-character shares, bonus XP and `give`. XP that doesn't divide evenly carries over.
- Level-up notices from each system's level table or next-level field, sent once per level.
- The LazyExperience - Session Log handout, newest session first, and per-player whispers of each character's XP at the end of a session.
- Help and Command Deck handouts, chat menus for the session, party, settings and status, 24 languages, One-Click options and a public API for other Mods.

### Changed

- The main command is now `!lazyxp` (and `!lazyexperience`). `!xp` still works unless EasyExperience or ExperienceTracker, which also use it, is installed. A custom command from 0.1 keeps working.
- Characters controlled only by "All players" (such as helper tokens) no longer share XP.
- Sheets are updated by default on new installs; upgraded games keep their setting.

### Fixed

- Nothing was written to D&D 2024 sheets.
- Adding XP to a character controlled by "all" or by several players crashed the Mod.
- Characters controlled by "all" were counted once for every player.
- Refreshing characters left gaps in the list, so some characters were skipped.
- Instant XP wasn't rounded and divided by zero when nobody was active. Text in an XP box became NaN.
- The defeated prompt could appear twice, and appeared for player characters.
- Whispers went to the first word of a character's name.
- The player card always showed 0 XP. The help listed two commands, and `show` was titled Help.

## [0.1.14] - 2020-04-20

Bug fixes by The Aaron.

### Fixed

- XP from sheets and chat is read as a number, so text such as "1,800" or a blank field no longer breaks the sum when sheets are updated.
- Code tidy-ups found by a linter: each `case` in the command handler has its own block, missing semicolons were added, unused variables removed, and the other Mods it calls (TokenMod, DeathTracker, StatusInfo) are declared as globals.

## [0.1.13] - 2018-10-10

A bug fix by Robin Kuiper.

### Fixed

- Giving XP to a character no longer crashes when its token is not controlled by a player; the GM is told instead.

## [0.1.12] - 2018-05-08

StatusInfo support and bug fixes by Robin Kuiper.

### Added

- Works with StatusInfo: the dead marker set by StatusInfo is noticed.

### Fixed

- The dead-marker check now looks only at the configured marker, so other marker changes no longer trigger it.
- Refreshing players no longer crashes when a player has left the game, and removed players are really removed.

### Changed

- Patreon and PayPal links added to the header.

## [0.1.11] - 2018-04-20

Character lookup changes and a bug fix by Robin Kuiper.

### Changed

- Characters are found by who controls them, including characters controlled by "All players", rather than by journal access.
- Chat cards are no longer kept in the chat archive.

### Fixed

- Giving XP straight away (Give XP Instant) no longer fails.

## [0.1.7] - 2018-04-17

First release in the Roll20 Mod library.

### Added

- First release in the Roll20 Mod library: a session XP pool, divided between active players' characters, with a config menu, per-player and per-character settings, extra players and optional sheet updates.
- Earlier builds (from 0.1.5, 2018-04-16) were in Robin Kuiper's own repository and already offered to add a creature's XP when DeathTracker or TokenMod put the dead marker on its token.
