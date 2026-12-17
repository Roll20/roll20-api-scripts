# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) from 1.0.0. Versions 0.1 to 0.8.2 keep their authors' own numbering.

## [1.1.0] - 2026-12-13

Blood and Honor gets the house look shared by MidNiteShadow7's Mods: a welcome card and an optional ready message, language buttons in the Help handout and the Mod icon on every chat card.

### Added

- **Show the ready message at load** (`showReadyMessage`, off by default): a short card each time the Mod starts, with the version and Menu, Help, Settings and **Hide at load** buttons. It is also a One-Click option.
- A first install gets a welcome card once: what the Mod does, Menu, Status, Help and Settings buttons, and how to turn the ready message on.
- The codes in the Help handout's Languages table are buttons that switch the Mod to that language.
- The Mod's icon is shown before the title of every chat card.
- The README links the how-to video and lists every language.

### Changed

- Chat cards and handouts use the dark-slate layout shared by MidNiteShadow7's Mods, keeping Blood and Honor's purple accent and buttons.
- Every button in a chat card or handout is the same size as its neighbours and lines up with them: menu buttons sit in grids of equal columns, the settings, levels, amounts and images cards keep their buttons in straight columns of one width and height, and the Command Deck and the language buttons follow suit. Long values wrap inside the button instead of widening it, and button grids in handouts have no frame round them.
- The Languages table reads Code (with flag), Language, Own name, as in every Mod.
- **Message at start-up** (`startupMessage`) is replaced by **Show the ready message at load**. A game upgraded from 1.0.0 keeps its choice and does not get the welcome card.
- Code tidied to clear every SonarQube finding; cards and handouts are unchanged apart from the points above.
- Every text in the 23 translations was read again and corrected: game terms as players use them, one word for each thing across chat, menus and the Help handout, Help paragraphs rewritten to read naturally, and button labels without words long enough to break in the middle. The Command Deck's subtitle is now translated too. Token, Command Deck, handout and GM use one word for each language, the same in every Mod.

### Fixed

- An unticked One-Click checkbox, which Roll20 sends as an empty string, left its setting on. It now turns the setting off.
- `!blood config language` with a language Blood and Honor does not have switched the game to English. It is now refused, and the language stays as it was; the One-Click option works the same way.
- Names built into JavaScript, such as `constructor`, were taken for languages and blood colours. They are now refused too.
- In Hebrew, chat cards, warnings and errors now read from right to left, as the handouts did, with labels on the right and values and buttons on the left. Commands shown in the text, in chat and in the Help handout, stay left to right.
- The script that fills in translations (for developers) now drops texts English no longer has even when there is nothing to translate, and no longer flattens a group whose only key is `value`.

## [1.0.0] - 2026-12-06

A full rewrite by MidNiteShadow7 of John C.'s Blood and Honor 0.8.2, which had not changed since 2015 and was taken out of the Roll20 library in 2019. Nothing needs to be edited in the script any more.

### Added

- One command, `!blood`, with a chat menu and cards for settings, levels, amounts, images and status.
- **Blood levels** by share of maximum hit points (50% light, 30% moderate, 10% heavy, pool at 0), one to five of them, and **amounts** that say what light, moderate and heavy mean.
- **Who bleeds**: everyone, players, NPCs or chosen tokens, with bleed and colour rules kept for each character.
- Eight named blood colours and any hex colour, as a default and for each character.
- Each of the nine images can be replaced with the GM's own, restored or switched off, and further images added, by selecting a graphic on the map.
- Every mark is turned to a random angle, so the same image looks different each time.
- Clearing by page, around the selected tokens or everywhere; undo for the last hit or move; a cap for each page; an optional lifetime; pages switched off one at a time.
- `!blood front` brings blood back in front of a map image laid after it.
- `!blood spatter`, `pool` and `trail` lay blood by hand.
- **DeathTracker 1.0** integration: shared hit point bar, the first level can follow its Bloodied threshold, and the pool can wait until a token is marked dead.
- **Blood and Honor - Help** and **Blood and Honor - Command Deck** handouts, in 24 languages, with the Mod's icon in the Journal.
- A start-up card for the GM with the version and buttons for the menu, the settings and the Help handout; **Message at start-up** switches it off.
- A map image that has no place in a page's draw order (a page nobody has opened yet) is given one behind the blood, so blood laid there can be seen when the page is opened.
- One-Click options for every setting.
- A public API: `BloodAndHonor.spatter`, `pool`, `trail`, `check`, `clear`, `count` and `isEnabled`.

### Changed

- **Breaking:** `!clearblood` is replaced by `!blood clear`.
- Blood graphics are named "Blood" and carry a `BloodAndHonor:` note; 0.8's blood (note `blood`) is removed by `!blood clear --sweep`.
- The chance of blood is set by the amounts, in place of 0.8's "share of hit points missing".

### Fixed

- No blood appeared until image addresses were pasted into the script. Six spatter images and three pool images are now included.
- Hit points were only read from bar 3. The bar is now a setting, and on Auto follows DeathTracker or HealthColors.
- An empty bar, or one that did not hold a number, was compared as text and could bleed or pool. Such bars are now left alone.
- A token already at 0 laid another pool each time its bar changed. A pool is laid once for each fall to 0.
- A trail was one drop at the place the token stopped, with a two-second pause shared by every token. Drops now follow the path the token took, waypoints included, and each token has its own pause.
- Blood was always sized for a 70-pixel token. Sizes now follow the token and the page's grid.
- `bloodcolor_purple`, `bloodcolor_blue` and `bloodcolor_orange` gave blue, cyan and yellow. Each name now gives its own colour.
- `!clearblood` moved the blood to the top-left corner for the GM to delete by hand. `!blood clear` removes it.
- Any player could clear the blood unless the script was edited. Players now cannot unless the GM allows it.
- Hit points changed by other Mods were missed. Changes by TokenMod and SmartAoE are seen at once, and bars set quietly by Mods such as AlterBars are looked at again after each Mod command.

## [0.8.2] - 2015-10-07

### Fixed

- The Aaron: `randomInteger()` is always given a number, so a text hit point value no longer stops the script.

## [0.8.1] - 2015-09-28

### Changed

- The Aaron: the `isGM` module is no longer needed; `playerIsGM()` is used in its place.

### Fixed

- The Aaron: patched for `createObj()` after Roll20 changed the sandbox, and for a `randomInteger()` crash.

## [0.8] - 2015-01-08

### Fixed

- A misplaced bracket in 0.7 that stopped the script loading.
- The GM check for `!clearblood`.

## [0.7] - 2015-01-08

First version in the Roll20 script library, with a wiki page.

### Added

- A two-second pause between trail drops, so a long move does not flood the map.

### Changed

- Spatter size now grows with the size of the hit.

## [0.6] - 2015-01-07

Versions 0.1 to 0.6, this one included, were published as revisions of John C.'s gist between 5 and 7 January 2015.

### Added

- `!clearblood` can be limited to the GM with The Aaron's `isGM` module (`useIsGM`).

## [0.5] - 2015-01-07

### Added

- `!clearblood`, which moves all blood to the top-left corner of the map for removal.

### Changed

- Handlers are registered on `ready`.

## [0.4] - 2015-01-05

### Added

- `noblood` in a token's GM notes stops every kind of blood for it.

### Fixed

- A token at 0 hit points lays a pool only, not a spatter as well.

## [0.3] - 2015-01-05

### Changed

- A longer wait before new blood is brought to the front.

### Fixed

- Spatters are laid only when hit points go down, not when a token is healed.

## [0.2] - 2015-01-05

### Changed

- Only tokens on the Token layer bleed.

## [0.1] - 2015-01-05

First release by John C. (SplenectomY). Images had to be pasted into the script, and hit points were read from bar 3.

### Added

- Spatters at half hit points, a pool at 0 and a trail when a wounded token moves.
- `bloodcolor_` words in GM notes.

[1.0.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/1.0.0
[0.8.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.8.2
[0.8.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.8.1
[0.8]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.8
[0.7]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.7
[0.6]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.6
[0.5]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.5
[0.4]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.4
[0.3]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.3
[0.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.2
[0.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/Blood-and-Honor/0.1
