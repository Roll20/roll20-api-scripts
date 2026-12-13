# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [5.1.0] - 2026-12-13

Followers in single file keep room for tokens bigger than a square, TokenController gets the house look shared by MidNiteShadow7's Mods, Hebrew reads from right to left, and every translation has been corrected and rewritten.

### Added

- **Show the ready message at load** setting (`showReadyMessage`, off by default, also a One-Click checkbox): when on, the GM gets a short ready card each time the API sandbox starts, with Menu, Help, Settings and Hide at load buttons. The first install gets a welcome card once, with Menu, Examples, Help and Settings buttons.
- The Languages table of the **TokenController - Help** handout has a button for each language: click a code to switch TokenController to that language. The table's introduction says so, and that the words you type stay in English in every language.
- The README shows the how-to video and lists the languages.

### Changed

- The ready message no longer appears at every sandbox start unless the new setting is on. Notices about an upgrade from version 4 or patrols that were dropped still appear.
- Chat cards and handouts use the look shared by MidNiteShadow7's Mods: the TokenController icon in every card header, the same dark-slate colours with TokenController's own amber accent, section labels that match the handouts, and buttons of equal height. Each message sets its own background and text colour, so it reads the same in Roll20's light and dark modes.
- Buttons line up and share one size in every chat card and in the Command Deck and Help handouts. Menu buttons sit in a grid of equal columns, and a button left on its own on the last row takes the whole row. In the settings and route cards, and the menu's route list, each button has a fixed width with the same right edge, so they form one straight column; long values wrap inside the button instead of widening it or being cut short. Every button in a card has the same height, set from its longest label. The language buttons in the Help handout are all the same width.
- Each language now uses one word for token, Command Deck, handout and GM, the same word as MidNiteShadow7's other Mods: for example "token" in Portuguese (not "ficha"), "πιόνι" in Greek, "SL" in German and "мастер" in Russian. German and Dutch keep the name Command Deck. The handouts keep their English names, so existing games find them as before.

### Fixed

- Single file left followers bigger than a square overlapping the token in front: each follower stood one step behind, whatever its size, so a column of 2 × 1 wagons or cars drove into each other. Each follower now stays far enough back along the leader's path to clear the token in front, by half the longer side of each, so a wagon two squares long stays two squares behind another. One-square tokens still follow one step behind, as before.
- The Single file follow mode was translated as a computer file (for example "Fichier unique" or "Einzelne Datei") in most languages. It now uses each language's word for walking in a line, such as "File indienne" and "Gänsemarsch". Traditional Chinese also had Hex as "hexadecimal", and its Status and Export buttons as "social standing" and "exit".
- In Hebrew, chat cards, warnings and errors now read from right to left, as the handouts did. Before, sentences mixing Hebrew with numbers or English came out in the wrong order, and labels, values and buttons sat on the wrong sides. Commands, options and step codes stay left to right, in chat and in the handouts, as do the recording card's arrows, so left is still on the left. The Help handout's table headings line up with their columns.
- Translated text told you to type words that did not work: commands (German `!tokencontroller fügt` in place of `add`), route options, and the values of settings. Every language now gives the words TokenController reads, such as `pause`, `step` and `ignore`, with their meaning in brackets.
- In Hebrew, Polish and Ukrainian, the Undo and Cancel buttons on the recording card had the same label.
- Record and Save had the same label in Finnish, and Unlock and Open in Finnish, French and Hebrew.
- The choices of the **Turn Tokens** setting were mistranslated: "Art faces left", for example, came out as "Art faces left over" in German, and "Art faces right" as "Art is right" in Czech.
- The name of the **Turn Tokens** setting was mistranslated in eleven languages: Portuguese and Russian, for example, read as tokens for a turn in a round. The handout now calls it by the same name as Settings in every language.
- Many other buttons, settings and headings were mistranslated, such as a Save button that said "rescue" or "economise" in seven languages, a Hex grid that said "curse" in Polish and "witch" in Korean, and a German Menu button that said "food menu". Every short label has been read in context and corrected in all 23 translations, and the Help handout uses the same names.
- `!tokencontroller set language` refuses names built into JavaScript, such as `constructor`, which set the language to something that is not one. Route options and `#id`s refuse them too.
- Some text was still in English in every language: the placeholders in the command list (such as `<route>` and `<new name>`), the option or setting a warning about a wrong value names, and the names of the example routes. They are now translated; example routes already added keep their names, and `examples` does not add them again in another language.
- Long labels broke in the middle of a word in narrow menu buttons, such as German "Einstellungen". A label whose longest word does not fit is now drawn a little smaller, so the word stays whole. Labels too long even then have a shorter name, such as Russian "Закрепить" for Lock.
- The Help handout, the command descriptions, setting descriptions, hints and messages read as word-for-word machine translation in every language, with errors such as hex grids called "hexadecimal", "ticks" translated as the insect and followers as social-media subscribers. They have been rewritten to read naturally in all 23 translations, with one word for each thing and the same button and setting names as the menus. Typed command words and the "(draft)" suffix of old drafts stay in English.

## [5.0.1] - 2026-11-01

Features and a fix from user feedback. There are no breaking changes: new settings are off until you turn them on.

### Added

- **Stop Markers** setting: a list of status markers separated by semicolons (for example `dead;red`). A patrolling token that gets one leaves its route, so dead guards stop marching after a fight; **Stop Marker Action** chooses whether it stays where it is or goes back to where it started. Marked tokens stop following, followers of a marked leader stop too, and marked tokens cannot be started. Markers are checked on every scheduler tick, even while patrols are paused for combat, so markers added by other Mods count.
- **`--ids`** for `start`, `stop`, `reset`, `lock`, `unlock` and `remove`: act on the tokens with the given IDs (separated by semicolons, commas or spaces) instead of the selection, so other Mods can control tokens. `remove --ids` takes tokens off their routes and never removes a route.
- **Walls** setting and per-route `walls` option: patrols can wait at, or turn back from, dynamic lighting walls (Jumpgate `pathv2` and Legacy `path` drawings on the walls layer) and closed doors and windows, instead of walking through them. Open doors and windows let tokens through, and followers wait rather than cross a wall. A route set to `ignore` still walks through walls, for ghosts. **Wall Check** chooses whether a token's centre or its whole width must stay clear, and **One-Way Walls** and **See-Through Walls** whether those kinds block.
- **Bounce areas** (`bounce <name>` and a **Bounce Area** button): tokens wander inside a selected closed drawing, travelling in straight lines and bouncing off its edges, and off walls, like a ball in Pong.

### Fixed

- Commands sent by other Mods (for example a ScriptCards `--@tc|` call) were refused with "Only the GM can use TokenController", because Roll20 sends them from the player "API". They are now accepted, and their replies are whispered to the GM.
- `!tc set <setting> <value>` changed nothing: `!tc` runs version 4 commands, where `set` edits a route, so `!tc set stopMarkers dead;red` answered that there was no route called "stopMarkers". `!tc set` now changes a setting when the first word is a setting's name and no route has that name. Likewise `!tc combat on` and `off` switch combat, instead of toggling Combat Behaviour as version 4's `!tc combat` does.

## [5.0.0] - 2026-10-30

A full rewrite by MidNiteShadow7 of Developesque's TokenController, which was reported as not working in Jumpgate and no longer supported.

### Added

- Works in Jumpgate and Legacy games; the engine is detected automatically. No longer needs HTML Builder.
- Routes can be made from drawings on the map (Jumpgate `pathv2` and Legacy `path`: lines, polygons, freehand, rectangles and ellipses).
- Routes can be recorded by moving a token with buttons or by dragging it, following Roll20 waypoints. On square grids recordings become editable step codes.
- Diagonal steps (`UL`, `UR`, `DL`, `DR`), steps without a number (one cell) and counted waits (`W3`) in step codes.
- Square, hex (V and H), isometric, dimetric and gridless pages, with a `calibrate` command for maps whose grid does not line up.
- Movement setting: one cell per step (smooth) or a whole step at once (as version 4).
- Each route runs at its own interval exactly; version 4 rounded route intervals to multiples of the global tick.
- Combat Detection setting (turn tracker, GM switch or both) and Combat Behaviour setting (pause, move each turn or keep moving), with Combat On/Off buttons.
- Lock Mode setting: Roll20's own position lock, undoing moves, or holding still; and a Lock Marker setting.
- Follow Mode setting: single file or formation. Leaders can be chosen with the Leader button or by name, so `@{target}` is no longer needed. Followers move with tokens dragged by hand, patrolling tokens and tokens moved by TokenMod.
- Dragging a patrolling token carries the patrol on from there (or stops it, if preferred).
- Pause All and Resume.
- Rename, show and per-route option buttons; removing a route asks first.
- Turn Tokens supports token art facing any direction.
- Status card showing what the Mod is doing and how it sees the current page's grid.
- Public API for other Mods: `TokenController.ObserveTokenChange`, `start`, `stop`, `reset` and `routeOf`. Moves are passed to Hexploration v2 so patrols reveal hexes.
- Help and Command Deck handouts in the Journal.
- 24 languages.

### Changed

- The main command is `!tokencontroller`. `!tc` and `!token-control` still accept every version 4 command.
- A token follows one route at a time; starting another route replaces the first.
- Version 4 state is migrated on startup: paths, patrols, locks, followers, unfinished drafts and settings are kept.
- The default interval for new games is 2 seconds, moving one cell per step.

### Fixed

- One-Click installs work again. Version 4.0.1 was published without its `4.0.1/` folder, so installing it failed; the `4.0.0/` folder had also been overwritten with later code. Both folders now hold the code that was released under those numbers.
- Changing anything on a patrolling token (a bar, a marker, its name) no longer takes it off its route.
- Back-and-forth (non-cycling) routes walk back exactly the way they came. Version 4 skipped the last and first steps on the way back, so tokens drifted further away on every lap.
- Out-of-bounds checks use the token's centre and the page's current size. Version 4 treated the centre as the top-left corner and remembered each page's size the first time it was used, so tokens near the right or bottom edge, or on resized pages, could only move in some directions. Steps off the page are now skipped without the token losing its place on the route.
- The cell size comes from each page's grid (including cell sizes other than 1 and Jumpgate grid offsets) instead of one global Pixels Per Unit setting.
- Reset on a single path's row only resets that path's tokens, and puts tokens back on the layer they started on instead of always the token layer.
- A fixed start on another page reports the problem instead of failing silently (the API cannot move tokens between pages).
- `!tc list` without arguments no longer throws an error. Path names with spaces work everywhere, including the menu buttons and drafts.
- Paths made only of waits or stealth toggles, such as the built-in `S` Blinker, can be added.
- The usage guide handout is GM-only. Version 4 created it visible to every player and rewrote it on every restart.
- Lock no longer takes over the red status marker or teleports locked tokens every tick.
- Combat detection no longer misses the first creature added to the turn order, and is remembered across API restarts.
- Followers no longer stack on top of the leader when it patrols, and a token can no longer be made to follow itself or follow in a circle.
- Chat is no longer flooded: actions get a short whispered reply instead of the whole menu, and menus are not stored in the chat archive.
- Errors are reported to the GM with a hint, and logged to the API console without stopping the sandbox.

## [4.0.1] - 2026-02-22

Metascript support: event handlers are registered when the game is ready. (The `4.0.1/` folder was missing from the release, so One-Click installs of this version failed until 5.0.0.)

## [4.0.0] - 2026-02-10

Bug fixes and safety improvements, plus the features its code labels 4.1.0 and 4.2.0: fixed start per path, live tick changes, stale token clean-up, sub-step movement, per-path interval, run once, duplicate, export and import, maximum tokens, cycle toggle, random start step and bounds warnings.

## [3.0.0] - 2025-03-27

Pixel unit size fix, rotate tokens, combat detection and combat patrol, rebuilt following, stealth toggle.

## [2.2.0] - 2022-07-27

Paths reverse automatically at the end.

## [2.1.3] - 2022-01-25

Pixels Per Unit setting.

## [2.1.1] - 2022-01-24

Path builder and reversals.

## [1.0.0] - 2022-01-24

First release.
