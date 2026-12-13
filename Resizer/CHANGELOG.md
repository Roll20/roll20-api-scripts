# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-13

Resizer gets the house look shared by MidNiteShadow7's Mods: an optional ready message, language buttons in the Help handout and the Resizer icon on every chat card.

### Added

- **Ready message**: a new setting, **Show the ready message at load** (`showReadyMessage`, off by default, also a checkbox on the Mod's page in the API Scripts screen), whispers the GM a short card with Menu, Help, Settings and Hide at load buttons each time the API sandbox starts.
- **Language buttons** in the Help handout: each code in the Languages table switches Resizer to that language; the language in use is highlighted.
- The Resizer icon at the left of every chat card's header (handouts already show it as their Journal icon).
- The how-to video and a Languages section in the README.

### Changed

- Resizer says nothing at start-up after its first install unless the ready message is turned on. The first start (or the first after replacing 0.0.9) still whispers a welcome card, now with Menu, Command Deck, Help and Settings buttons. 1.0.0 whispered "Resizer is ready." at every start.
- Chat cards and handouts use the dark-slate colours shared by MidNiteShadow7's Mods, keeping Resizer's teal accent; short confirmations are a one-line box instead of a whole card.
- Every button in the chat cards and the Command Deck lines up with its neighbours: menu buttons sit in grids of equal columns, settings and page-picker buttons form one column of a fixed width, and every button in a card or handout is the same height, set by its longest label (guessed from Roll20's measured font widths, wrapping by word); long labels wrap inside the button and are never cut short, and a label beside a button can wrap without stretching it. The language buttons in the Help handout share one width.
- The Help and Command Deck handouts take their names in Resizer's language (German: **Resizer - Hilfe**), and so does the welcome card's Command Deck button. Changing the language renames them where they are in the Journal.
- Every translation was read through and corrected: creature sizes use each language's official D&D 5e words where there are some, the Help handout reads naturally, and the same thing has the same name in chat, menus and handouts. Token, Command Deck, handout and GM use the same word in each language as the other Mods.
- The Help handout's Languages table lists Code (with its flag) first, then Language and Native name; handout titles lose their ✦ marks.

### Fixed

- **Calibrate** works on maps turned 90° or 270°, as the Help handout says. It refused them, with a message that those angles were fine.
- **Fit to page** works on graphics turned 90° or 270°. It fitted the shape they had before they were turned, so a map came out stretched, sticking out past two edges of the page and short of the other two; with `--keep-ratio` it came out too big or too small.
- In Hebrew, chat cards, one-line messages, warnings and errors read from right to left, as the handouts did. Sentences mixing Hebrew with numbers or English came out in the wrong order. Commands and sizes in the text, in chat and in the handouts, stay left to right, and the Help handout's table headings sit over their columns.
- The **Centre** button's question offers "Across only". That choice read "Squares across the box", which is Calibrate's question.
- A changed setting is named as the Settings card names it, in the GM's language: "Keep token size when zooming is now On." It showed the setting's code name and raw value, such as "language is now he".
- A label whose longest word does not fit its button, such as German "Einstellungen" in the menu's footer, is drawn a little smaller so the word stays whole. It broke in the middle of the word.
- `!resizer set language` with a language Resizer does not have is refused. It switched to English.
- `!resizer constructor`, and other words every JavaScript object knows, answer "Unknown command". They got no answer, or "Something went wrong".

## [1.0.0] - 2026-11-04

A full rewrite by MidNiteShadow7 of Robin Kuiper's Resizer 0.0.9, which had not been updated since 2018 and did not know about Jumpgate. Every 0.0.9 command still works, and a renamed command is kept.

### Added

- **Zoom** with factors such as `2`, `0.5`, `150%`, `1/2` or `to 140` (cell size in pixels), and `--keep-tokens` (or the **Keep token size when zooming** setting) to move tokens without resizing them.
- **Calibrate**: fit a map to the grid from a rectangle drawn over some of the map's own squares, or from its square size in pixels; `--fit-page` also sizes the page to the map.
- **Creature sizes**: `size tiny` … `size gargantuan`, in the page's grid cells.
- Sizes in pixels, grid cells or page units for `size` and `page`.
- **Batch zoom** over several pages with `--pages` or the **Pick pages** card, undone in one step.
- **History** card and `history clear`.
- `--ids` so other Mods can name objects; commands from other Mods are accepted and answered to the GM.
- Chat menu in the house style, **Resizer - Help** and **Resizer - Command Deck** handouts, settings card, and 24 languages.
- Public API: `Resizer.zoomPage`, `Resizer.undo`, `Resizer.history` and `Resizer.onZoom`, so Mods that store page positions can follow a zoom.

### Changed

- The main menu replaces 0.0.9's separate size, help and config cards. `!rsz` also works.
- 0.0.9's first-start config card is gone; `set command <name>` renames the command.

### Fixed

- Scaling a page (now **zoom**) moves and scales Jumpgate drawings (`pathv2`), dynamic lighting walls, doors and windows with the map. 0.0.9 only knew Legacy drawings, so in Jumpgate the walls stayed where they were and no longer matched the map.
- Zooming keeps the distance per cell. 0.0.9 multiplied the page's scale (5 ft per cell became 10 ft), changing what every ruler, aura and light meant.
- `scale 2 up` grows the page and `scale 2 down` shrinks it. 0.0.9 read the direction word twice, so both shrank the page.
- Legacy drawings are drawn again at their new size. Jumpgate ignores a Mod's change to a Legacy drawing's scale (it resets it on the next load), so 0.0.9's scaled drawings moved but kept their old length.
- A zoomed page keeps its new grid cell size. Straight after a Mod changes a page, Jumpgate can save the page back with its old cell size, which doubled every distance; Resizer now puts it right.
- The grid cell size comes from each page's snapping increment, and the Jumpgate grid offset is scaled with the page. 0.0.9 assumed 70 px cells for `page`, `fit` and `center`.
- **Fit** with keep ratio centres the graphic on the page; 0.0.9 left it in the top-left corner.
- **Undo** works for every change and keeps the last 10 in the game's state. 0.0.9 could only undo the last resize, kept it in variables lost on a sandbox restart, and could crash or change the wrong object.
- **Centre** sends one reply, not one per selected graphic.
- Page sizes stored as text (as on hex pages) are read correctly.
- Errors and empty selections get a clear message instead of nothing or "contact the developer". The help button no longer links to a GitHub page that has gone.

## [0.0.9] - 2018-04-17

Robin Kuiper's last release, and the version published in the One-Click library until 1.0.0.

### Added

- `!resizer center [h] [v]` and a **Center selected Graphics** menu button, to centre the selected graphics across, down or both.

### Changed

- 2018-04-24: the script was given its `0.0.9/` version folder for the One-Click library. 2018-05-03: links in the script header updated.

## [0.0.8] - 2018-04-16

Only GMs can use Resizer.

### Fixed

- Only GMs can use the commands; 0.0.7 answered anyone.

## [0.0.7] - 2018-04-15

Fit to page can keep a graphic's shape.

### Added

- `!resizer fit keep_ratio` and a keep/deny question on the **Make selected fit to page** button, to fit a graphic to the page without stretching it.

## [0.0.6] - 2018-04-15

First release by Robin Kuiper.

### Added

- Resize the selected graphics (`!resizer <width> <height>`) and show their sizes (`!resizer`).
- Show or resize the page in units or pixels (`!resizer page [<width> <height> [pixels]]`).
- Scale a whole page with everything on it (`!resizer scale <amount> up|down`), with an undo button.
- Fit the selected graphics to the page (`!resizer fit`).
- A chat menu, a help card and a config card with a renameable command.
