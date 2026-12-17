# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-13

SyncPage gets the house look shared by MidNiteShadow7's Mods: an optional ready message, language buttons in the Help handout, the SyncPage icon on every chat card and buttons that line up. Every translation was reviewed, Hebrew cards read from right to left, and names holding dice rolls or other chat syntax show as plain text.

### Added

- **Show the ready message at load** setting, off by default (also a One-Click checkbox). When it is on, each sandbox start whispers the GM a ready card with **Menu**, **Help**, **Settings** and **Hide at load** buttons. A first install gets a welcome card once, with **Menu**, **Make a group from this page**, **Help** and **Settings**.
- Click a code in the Languages table of the **SyncPage - Help** handout to switch to that language; the language in use is highlighted.
- The SyncPage icon in the header of every chat card.
- The How-To video and a table of the 24 languages in the README.

### Changed

- Chat cards and handouts use the dark-slate colours shared by MidNiteShadow7's Mods, so they read the same in Roll20's light and dark modes. SyncPage keeps its purple accent and buttons.
- Short replies, such as confirmations and the page a player is on, are a one-line message instead of a whole card.
- Buttons in chat cards and handouts are the same size and line up: equal columns, one height for every button of a grid (the settings card uses one height throughout), and long labels such as page and group names wrap inside the button instead of being cut short with "…". Buttons beside a label (Restore in the recycle bin, Copy and Keep here for unmatched objects) sit in columns of fixed width. The Command Deck uses the same grid, and the language codes in the Help handout share one width.
- The Languages tables in the Help handout and the README are in the order Code, Language, Native name.
- Every translation was read and corrected: game and Roll20 terms, one word for each thing, and Help handout paragraphs that read naturally. Each language now uses the same word for token, Command Deck, handout and GM as MidNiteShadow7's other Mods, and the Command Deck handout's heading is translated.
- The chat commands, cards, repair, upgrade and state checks are split into smaller functions, with no change in behaviour.

### Fixed

- Unticking **Mirror page settings** on the Mod's One-Click settings page did not turn it off: Roll20 sends an unticked box as an empty string, which was ignored.
- In Hebrew, chat cards, one-line messages, warnings and errors now read from right to left, as the handouts did. Before, sentences mixing Hebrew with numbers or English came out in the wrong order. Commands shown in the text, in chat and in the Help handout, stay left to right, and the Help handout's table headings sit over their columns.
- Dice rolls, macros and other chat syntax in the names of objects, pages, groups and players show as plain text in SyncPage's cards and buttons. Before, Roll20 acted on them: a text reading `[[1d6]]` was rolled each time a card showed it.
- The **Add this page to a group** button finds a group whose name has a comma, a quotation mark or a vertical bar in it.
- A button label whose longest word did not fit its button broke in the middle of the word, such as German "Einstellungen". Such a label is now drawn a little smaller so the word stays whole.
- `!syncpage set language` refuses names built into JavaScript, such as `constructor`, as it does any other unknown language.

## [1.0.0] - 2026-11-18

A full rewrite by MidNiteShadow7 of Robin Kuiper's SyncPage 0.1.9, which had not changed since 2018. The 0.1 set-up is carried over and `!sync` still works.

### Added

- **Named sync groups**, made from the menu or with `group create` / `group add`, stored by page ID so renaming a page is safe. Any number of pages per group, with a source page as the reference.
- **Pairing**: a page made with Roll20's Duplicate Page is matched object by object (marketplace art kept), and anything missing is copied. Objects that match nothing are handled by a setting: ask, copy or leave.
- **Per-copy hiding** kept in state, in two modes: GM layer, or remove and recreate (nothing left for players to find; turn order kept).
- **Players card**: who is on which page, buttons to move each player (split party), gather everyone and restore the layout, and a show/hide grid for selected tokens.
- **Repair** with a preview, **Pause/Resume**, **Undo** and a **Recycle bin** per group.
- Settings, each with every option, globally and per group: delete mode, hide mode, leftovers, new objects, token properties and page settings kept per page, layers not synced, page settings on/off, repair on start, player card, recycle bin size, language.
- TokenMod changes are mirrored; a public API (`getGroup`, `getLinked`, `notify`, `isHidden`, `onSync`, `repair`) for other Mods.
- A **chat menu** (`!syncpage`) and cards for a group, its players, the settings, Status, the recycle bin and repair reports, laid out like the handouts: section headings and buttons in even columns. **Ask** cards whisper a choice when a delete would spread (Delete everywhere, Keep the others, Undo) and when a joining page has objects that match nothing (Copy, Keep here, Copy all, Keep all here).
- With **Who may open the player card** set to Players too, a player who types `!syncpage` is told which page they are on.
- **SyncPage - Help** and **SyncPage - Command Deck** handouts, in 24 languages, with the SyncPage icon in the Journal (also added to handouts made before). One-Click options for every setting.

### Changed

- The main command is `!syncpage`; `!sync` and 0.1's custom command still work.
- State lives in `state.SyncPage`; 0.1's `state.SYNCPAGE` is read once and left in place.
- **True Copy** is gone: Roll20's Duplicate Page does it better.

### Fixed

- Jumpgate drawings and walls (`pathv2`), doors and windows were never mirrored.
- An object made on any page was copied to every page whose name contained that page's name ("Town" → "Town Hall", "Old Town"), even with no `_synced` pages at all.
- Deleting anything on a page that was not synced threw an error in the API console.
- Every sandbox start emptied and rebuilt every copy, so object IDs changed (turn order, TokenHome and other Mods lost track), hides on copies were lost and players' tokens were recreated.
- Links were wiped on every start (`setDefaults` checked the wrong key), so with Reload Refresh off nothing stayed linked.
- The original page was found with `split('_')`, so "Forest_Road_synced" linked to "Forest", and names were matched case-sensitively.
- When the original page was missing, syncing stopped until the next restart.
- Show/Hide wrote the text "undefined" into GM Notes, and moved the source token's layer as well as the copies'.
- A token whose picture could not be copied crashed the copy, or got a placeholder picture.
- Page settings went only from the original to one `_synced` page, missed every Jumpgate lighting setting, and archiving the original archived the copy.
- Read-only properties were passed to `createObj`, and GM Notes were never copied.
- Changes made by other Mods were never mirrored and could not be repaired.
- Renaming a page to end in `_synced` wiped and rebuilt it without warning.

## [0.1.9] - 2018-04-29

By Robin Kuiper. The only version released in the Roll20 Mod library.

### Added

- **True Copy** (a config option, on by default): when a page is duplicated, every token, drawing and text on the original is copied onto the page whose name ends in "(Copy)".

### Fixed

- Later fixes in the Roll20 repository, with no change of version: the script.json config was corrected (Jeffrey Lamb, 2018-05-08), and misplaced entries and wrong types in script.json were fixed (Aaron C. Meadows, 2021-02-05).

## [0.1.8] - 2018-04-28

By Robin Kuiper. The first beta, on Robin's GitHub only.

### Added

- Show and hide tokens per page: **Show Here**, **Hide Here**, **Show on Other pages** and **Hide on Other pages** in the `!sync` menu, stored as flags in the token's GM Notes. "Here" flags win over "other pages" flags.
- **Reload Refresh** (on by default): rebuild every synced page when the sandbox starts.

### Changed

- Help menu changed; the folder was renamed from "SyncPage - WIP" to "SyncPage".

## [0.1.0] - 2018-04-25

By Robin Kuiper. Work in progress, on Robin's GitHub only ("SyncPage - WIP").

### Added

- A page named like another page with `_synced` added is kept in step with it: tokens and text created, changed or removed on one are done on the other, and the original's page settings are copied.
- Drawings (paths) were added on 2018-04-26.
- A config menu (`!sync config`) to change the command, and `!sync reset`.
