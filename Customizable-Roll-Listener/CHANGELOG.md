# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) from version 2.0.0; versions 1.0 and 1.1 used two-part numbers.

## [2.4.0] - 2027-01-01

### Added

- **Button style** (`!crl config buttonStyle crl`, or `--buttons crl` for one listener) draws the `[label](!command)` buttons in listener commands in CRL's dark style. Roll20's pink stays the default. Thanks to Keith Curtis for the idea.
- **Hide button commands** (`!crl config hideButtonCommands on`, or `--hide on` for one listener) lets the GM keep the command behind a button, and any damage total in it, out of the players' sight. The button carries only a code, and CRL keeps the command. Whispers to `gm` are not changed.
- A `${playerid}` placeholder: the ID of the player who rolled.
- A `${rollid}` placeholder: a code that is new each time the listener triggers. SmartAoE 1.5.0 uses it (`--once|${rollid}`) to let only the first of several buttons place an effect.

### Fixed

- A GM who rolls no longer gets the same button twice from a listener that whispers it to `${player}` and to `gm`. The whisper to the player is left out when the one to `gm` says the same or has the same buttons.

## [2.3.0] - 2026-12-28

### Added

- A `${characterid}` placeholder: the ID of the character who rolled, so a command can pass the right character to another Mod when two share a name. Rolls clicked on the D&D 2014 and 2024 sheets carry the ID. A typed macro or token action on the 2014 sheet gives only a name, so it is filled in when one character has that name, or when the player who rolled controls only one of them; otherwise it is left empty.

### Fixed

- Rolls from the D&D 5E by Roll20 (2014) sheet are recognised as the character's, not the player's. Unless the player speaks as the character, Roll20 sends the roll under the player's name, and the sheet writes the character's name after the template, where CRL did not look. `${character}` and `--who` now use the character for every roll from that sheet, and macros and token actions also fill in `${characterid}`.

## [2.2.0] - 2026-12-13

Customizable Roll Listener gets the house look shared by MidNiteShadow7's Mods (an optional ready message, language buttons in the Help handout and the Mod icon on every chat card), and checks only the d20 a D&D 5E (2014) sheet keeps.

### Added

- A welcome card on first install, with Menu, New Listener, Help and Settings buttons.
- A "Show the ready message at load" setting (`!crl config showReadyMessage on`, or the One-Click checkbox). When it is on, the GM gets a short ready card each time the API sandbox starts, with Menu, Help, Settings and Hide at load buttons. It is off by default; start-up notices, such as listeners restored from the store character, still reach the GM.
- In the Help handout's Languages table, each language code is a button that switches CRL to that language.
- `!crl allowapi` lets every listener that skips API commands check them in one go, for games with many listeners upgraded by 2.0.0 to 2.1.0. It names the listeners first and asks before changing them; the API command hint offers it as a **Fix All Listeners** button when more than one listener skips API commands.

### Changed

- Chat cards use the dark-slate house colours shared by MidNiteShadow7's Mods, with the Mod icon in the title bar, so they read the same in Roll20's light and dark modes. Short confirmations are one-line messages, and menus use button grids.
- Every button lines up with its neighbours. Menus use grids of equal columns, with a single leftover button across the whole row; rows with a label and a button (listener card, settings) keep all their buttons in one fixed-width column; buttons side by side share one height, and long labels wrap inside the button. The Command Deck uses the same grids, and the language buttons in the Help handout fill their column.
- The Help and Command Deck handouts drop the dice emoji from their headers; the Mod icon is the journal avatar.
- The CHANGELOG follows Keep a Changelog 2.0.0.
- Every translation was read and corrected by hand: official D&D 5e terms where the game has been translated, one word for each thing across chat, menus and handouts, Help paragraphs that read naturally, and query prompts without commas. The Help handout's "Any game (built in)" row is translated too.
- Every language now uses the same word for token, Command Deck, handout and GM as the other Mods by the same author (Swedish "SL", French "Panneau de commandes", Spanish "documento" and so on).

### Fixed

- Listeners upgraded from version 1 check API commands again. Version 1 checked every message, so a listener could react to a macro line such as `!splay fireballsound`; versions 2.0.0 to 2.1.0 converted listeners to skip API commands, and those listeners stopped firing without a warning. Listeners converted now, and those made with the version 1 `!crl \\create` command, check every message type. For games upgraded by 2.0.0 to 2.1.0, the first time a listener would have matched an API command, CRL whispers the GM a button that lets it check API commands. Reported on the Roll20 forum.
- Rolls from the D&D 5E by Roll20 (2014) sheet check only the d20 the sheet keeps. The sheet always rolls two (`r1` and `r2`), so a hidden `r2` on a normal roll, the lower die with advantage or the higher die with disadvantage could set off a crit or fumble listener. With the sheet's "always roll advantage" setting both still count, because the player chooses. The inspector marks the roll that was not kept.
- `--results` with a name built into JavaScript, such as `constructor`, was accepted, and the new listener then fired on every message. It is now refused like any other unknown roll result. A saved listener whose roll results are all unusable is switched off, so it cannot fire on everything; choose its roll results and turn it back on.
- `!crl config language` and the One-Click option refuse those names too, instead of saving a language CRL does not have.
- In Hebrew, chat cards, one-line messages, warnings and errors now read from right to left, as the handouts did. Before, sentences mixing Hebrew with numbers or English came out in the wrong order. Commands, options and other code, in chat and in the handouts, stay left to right, and the Help handout's table headings sit above their columns' text.
- Listener names, options and settings typed in chat no longer match names built into JavaScript. `!crl show constructor` and `!crl test constructor` failed with an error, `!crl disable constructor` and `!crl delete constructor confirm` claimed to work, `--constructor` was accepted and `!crl config constructor x` answered with JavaScript code; all are now refused as unknown. A listener that really has such a name works.
- A `${field:…}` placeholder with one of those names gives an empty value instead of JavaScript code, and a roll template field with one of those names can be matched and used.

## [2.1.0] - 2026-11-01

Listeners can filter on roll template fields and exclude text.

### Added

- `--fields` filters on roll template fields, such as `--fields subcategory=Attack && title~sword` to trigger only on D&D 2024 attack cards for swords. `=` and `!=` compare the whole value, `~` and `!~` look for text in it (a regular expression with `--regex on`), and case is ignored. The inspector lists each message's fields and says when a field does not match. Asked for by Pak on Discord.
- `--exclude` stops a listener when any of its pieces of text appears, such as `--text sword --exclude dagger`. It is searched like `--text`, and the inspector says when excluded text was found. Suggested by Pak on Discord.

### Changed

- The README and Help handout explain that `success` and `fail` need a target written into the roll, such as `1d20>15`, so they never trigger on D&D sheet attacks, saves and checks (use `--total` for an AC or DC), and that `--text` also searches the raw content the inspector shows, which for a Beacon card is its HTML.
- The inspector shortens embedded images in the raw content to their type. The weapon icon on a D&D 2024 attack card used up most of the 3,000 characters shown, hiding attributes such as `data-rollSubcategory`.

## [2.0.1] - 2026-11-01

Commands sent by other Mods work again.

### Changed

- The Help handout says that other Mods can send these commands, in all 24 languages.

### Fixed

- Commands sent by other Mods, such as a ScriptCards `--@crl|` call, are no longer refused with "Only a GM can use Customizable Roll Listener". Roll20 sends them from the player "API", which is not a GM. Their replies are whispered to the GM.

## [2.0.0] - 2026-10-29

A full rewrite by MidNiteShadow7 of Scott C.'s Customizable Roll Listener, which was reported as working on some chat output but not all, especially since Beacon sheets arrived, and is no longer supported.

### Added

- Chat menus with a card per listener and buttons to change every setting, and a **Command Deck** handout.
- **Help** handout, and documentation (README, TESTING, DEVELOPERS, MOD_FILE_MAP), including how to find a sheet's roll template names, the templates of common sheets and links to Roll20's roll template articles.
- New `!crl <command> --option value` syntax. Listeners can be named by name or ID.
- Filters for message types, speakers / characters (including the character in the roll template) and players.
- Roll checks for totals and natural die results (`>=15`, `<=2`, `19-20`), and a choice of which dice to check.
- Placeholders in commands: `${who}`, `${character}`, `${player}`, `${template}`, `${total}`, `${natural}`, `${result}`, `${expression}`, `${table}`, `${listener}` and `${field:name}`.
- Commands can be sent as CRL or as the character who rolled, per listener or as a setting.
- Per-listener on/off switch, cooldown, ordering and "stop after this one".
- `!crl inspect`: explains the next chat message (type, template and fields, every roll with its dice, the text listeners search) and why each listener did or did not trigger. Useful for Beacon sheets such as D&D 2024.
- `!crl test`: runs a listener's commands with sample values.
- Option to ignore chat sent by other mods.
- Listener rules are mirrored into each ability's description, so listeners survive copying the game.
- Public API for other mods: `CRL.analyse`, `CRL.matches`, `CRL.onMatch`.
- Translations into 23 languages, chosen with a language setting.

### Changed

- Text matching ignores upper and lower case.
- `fail` means a target roll with no successes.
- Version 1 listeners are converted automatically; the version 1 `\\create`, `\\edit`, `\\delete`, `\\config` and `\\set` commands still work.
- Source split into ES modules under `src/`, bundled with Rollup and tested with the Node test runner.

### Fixed

- Listeners with a roll result (`roll=critical` and so on) no longer fail with "CRL ERROR ||| Ability: … was not parseable". Version 1 crashed on any roll containing a modifier, a group or a comment, and on text without `##`, then skipped the listener and logged the error on every chat message.
- A roll result without text now checks the rolls. Version 1 skipped the check, so such listeners triggered on every message using the template.
- `##` finds inline rolls at any position. Version 1 only found the first ten (`$[[0]]` to `$[[9]]`), so long roll templates were missed, and only converted the first `##` in each piece of text.
- Text is plain text unless a listener asks for a regular expression. Version 1 used it as a regular expression, so text containing `(`, `+`, `?`, `.` and similar characters silently matched something else.
- Dropped dice (advantage, disadvantage, `kh`/`kl`) and rerolled dice no longer count as crits or fumbles.
- Damage dice rolling their highest face are no longer crits when a d20 was rolled (configurable per listener).
- A roll exactly on its target is a success and not also a failure.
- Rollable table results can be matched as text.
- `/roll` results (`rollresult` and `gmrollresult` messages) are read.
- Rolls from Beacon sheets such as D&D 2024 are read: they arrive as `advancedroll` roll cards with no inline rolls or template name, so CRL reads the template, character, title and each roll from the card.
- Inline rolls and roll templates typed into a `!crl` command are kept in the listener's commands instead of being rolled once and lost.
- Multi-line commands are sent one message per line, as a macro would be, instead of as one message.
- Malformed commands, missing listeners and commands from other mods no longer crash the Mod sandbox; problems are whispered to the GM with a hint.
- CRL no longer reacts to its own menus, and a listener that keeps triggering itself is switched off instead of looping.
- Listener names may contain commas, and any field can be cleared.
- GM cards never spill into public chat. Roll20 whispers only the first line of a message and posts the rest publicly, so listener cards with multi-line commands and the inspector's extra message data used to leak; cards are now kept on one line.
- Menus no longer go missing: text shown in chat has `@{…}`, `%{…}`, `[[…]]` and `?{…}` encoded, because Roll20 drops a mod's whole message when it cannot resolve them.
- The help no longer says that `\\config` deletes a listener.
- Upgrading no longer wipes the mod's state when the schema changes.

## [1.1] - 2020-07-20

Crit and fumble matching fixed.

### Fixed

- Fixed crit and fumble matching (The Aaron).

## [1.0] - 2016-11-17

First release.

### Added

- First release by Scott C.
