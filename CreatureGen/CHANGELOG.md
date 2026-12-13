# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) from 2.0.0. Versions 1.0 to 1.32 keep Ken L.'s own numbering, and their dates are those of his commits.

## [2.1.0] - 2026-12-13

Tokens for the same creature share one journal, and CreatureGen gets the house look shared by MidNiteShadow7's Mods: an optional ready message, language buttons in the Help handout and the Mod icon on every chat card. Creatures with low-light vision see twice as far, and every translation has been corrected.

### Added

- **Same-name tokens** setting (`shareJournals`): `match` (the default) shares one journal between tokens with the same name and statblock, `name` keeps one journal per name (the first journal is kept), and `never` makes a journal for each token as 2.0.0 did.
- `!creaturegen check` says whether an import would make a journal or link a token to one.
- A welcome card on the first start, with buttons for the menu, importing, the Help handout and the settings.
- **Show the ready message at load** setting (`showReadyMessage`, off by default, also a One-Click option): a short card with Menu, Help, Settings and **Hide at load** buttons each time the API sandbox starts.
- A Languages section in the Help handout: click a language's code to switch to it.
- The Mod's icon in the header of every chat card (handouts show it as their journal icon).
- The how-to video and a Languages table in the README.
- Tokens for creatures with low-light vision get a Light Multiplier of 200% (2 in the old lighting), so they see twice as far by any light, as the Pathfinder rule says. 2.0.0 read low-light vision but did not use it.
- The statblock card's CR, XP, BAB, CMB, CMD and Perception labels are translated.

### Changed

- Tokens for the same creature now share one journal instead of each getting its own, so a group of goblins no longer fills the Journal. Each token keeps its own hit points. 1.32 refused a second journal with the same name; 2.0.0 made one for every token.
- Chat cards and handouts use the dark slate colours shared by MidNiteShadow7's Mods, keeping CreatureGen's purple accent and buttons. Every button in a chat card or handout now lines up with its neighbours: menu, action and Command Deck buttons sit in grids of equal columns, the settings card's buttons share one width, height and right edge, and long values wrap inside the button instead of widening it or being cut short.
- The **Start-up message** setting (`startupMessage`, on by default) is replaced by **Show the ready message at load**, off by default.
- The statblock reader no longer uses regular expressions that could backtrack on long lines; it reads statblocks exactly as before.
- Every translation was reread and corrected, using the official Pathfinder terms where a published translation exists, and the Help handout's paragraphs were rewritten to read naturally.
- Each translation uses one word for token, Command Deck, handout and GM, the same word as every other MidNiteShadow7 Mod in that language.

### Fixed

- Importing a token that already had a journal made another journal and left the first without a token.
- An unticked One-Click checkbox that Roll20 sends as an empty string left the setting on.
- `!creaturegen config language` with a language CreatureGen does not have switched the game to English. It is now refused, and the language stays as it was; the One-Click option does the same. Names built into JavaScript, such as `constructor`, were taken as languages and left every card without its text.
- `!creaturegen act` with a name built into JavaScript, such as `constructor`, did nothing or logged an error. It now gets the usual "unknown creature action" answer.
- `!creaturegen config profile` and `!creaturegen template` took names built into JavaScript, such as `constructor`, as sheet template names. They are now refused, as is a template name too long to choose, which left a handout behind.
- In Hebrew, chat cards, warnings and errors now read from right to left, as the handouts did. Before, sentences mixing Hebrew with numbers or English came out in the wrong order. Commands in chat and the handouts, bonuses such as +3, and the creature's own English text stay left to right.

## [2.0.0] - 2026-12-07

A full rewrite by MidNiteShadow7 of Ken L.'s CreatureGen 1.32, which had not changed since 2016 apart from Riley D.'s 2017 fix, and was never in the Roll20 library. The parser was ported module by module and tested against 29 statblocks from the Archives of Nethys before anything was changed.

### Added

- One script in place of three: `cgen_tmp.js` and `cgen_confirm.js` are no longer needed.
- A chat menu and settings cards, with One-Click options for every setting.
- Abilities are short Mod commands that name the journal by its ID. The Mod rolls the dice and draws the cards.
- **Init** adds the selected tokens to the turn order.
- **Attacks** rolls every attack in an option, including "2 claws" and iterative attacks, with critical threats, confirmation rolls and critical damage. Full or compact attack cards are a setting.
- **Describe** shows the text above the statblock's name line to everyone; the text is also kept in the journal's bio.
- `CGen_xp`, from the statblock's XP line.
- `!creaturegen --from-handout <name>` imports a statblock from a handout.
- `!creaturegen --update` rebuilds a journal from its edited statblock, keeping its name, its tokens' links and the GM's own abilities. It also converts journals made by 1.32.
- **Sheet templates** fill a character sheet's own fields as well as the `CGen_` attributes. They are built in for Pathfinder by Roll20 (`pf1-roll20`) and Pathfinder Community (`pf1-community`), or written by the GM in a `CreatureGen Template: <name>` handout. Templates support `extends`, `skip`, fixed values, `skill:<name>` and `|max`.
- `!creaturegen template <sheet> [name]` copies a built-in template into a handout to change.
- `!creaturegen check` tests the sheet template without writing anything. It compares the template with the game's own characters, names attributes no sheet has, fields the sheet works out with a formula, and a better-fitting template. For selected tokens it lists every value an import would write and what an update would change. The full report goes in the **CreatureGen - Check** handout.
- Settings for the hit point and Armour Class bars, average or rolled hit points, whether players see hit points, the token's name, its size, its vision, the default token, who sees rolls, critical confirmation and rule links.
- Token vision for Jumpgate and Updated Dynamic Lighting, with darkvision from the statblock's senses.
- Rule links to the Archives of Nethys (default) or d20pfsrd. Metamagic spells link to the spell itself.
- **CreatureGen - Help** and **CreatureGen - Command Deck** handouts, with the Mod's icon in the Journal.
- Menus, cards, ability names and handouts in 24 languages.
- A start-up card for the GM; **Start-up message** switches it off.
- A public API: `CreatureGen.parse(text)` and `CreatureGen.creature(charId)`.

### Changed

- **Breaking:** the chat-card art from `cgen_tmp.js` is gone, and with it `-set-design` and `-set-attack`, which now point to the attack-card setting. The art was not under the GPL and its addresses no longer load.
- Rule links point to the Archives of Nethys or d20pfsrd, in place of the Paizo PRD and a Google search.
- `-name`, `-player`, `-help` and `-dmesg` still work; the new forms are `--name`, `--player`, `help` and the Mod console.
- 1.32's `state.cgen_design` and `state.cgen_attack` are read once and removed.

### Fixed

- Every import crashed in new games ("Cannot read properties of undefined") because `fixNewObject` read `obj.changed`. The workaround is gone.
- A statblock pasted into the rich-text GM notes (every game since 2018) collapsed into one line and could not be read. GM notes are now read in any shape: rich text, escaped text, code blocks and plain text.
- Accented letters, fractions, dashes, `×` and HTML entities came through as junk.
- Every chat card showed broken images: the art was on an address that now refuses requests.
- Tokens got no vision in Jumpgate and Updated Dynamic Lighting.
- A journal dragged onto the map was sometimes not sized or filled, because its link arrived after the event.
- Renaming a journal broke its abilities, which called each other by name.
- Journals were named in lower case ("goblin warrior 1").
- Spell-like abilities and other sections were missed when their heading was in another case.
- Lines wrapped by Hero Lab and PDFs lost everything after the first line.
- Whispers to a player whose name has spaces failed.
- A failed import in a batch could leave the Mod "BUSY" until it was restarted. Each token is now imported on its own.
- Roll20 returns inline rolls out of order, so attack and damage results could be swapped on cards. Results now follow the order they were written in.

## [1.32] - 2015-09-26

Ken L.'s last version, with Dan Power's and Riley D.'s later fixes.

### Added

- Summoning: `-player <name>` makes the creature for a player.
- 2016-07-08, Dan Power: the `CGen_` prefix on every attribute, so that they no longer clash with character sheets.

### Changed

- Refactoring.

### Fixed

- 2017-01-19, Riley D.: a guard in `fixNewObject` (the version linked from Ken's forum thread).

## [1.31] - 2015-09-19

A fix for single tokens.

### Fixed

- A single token left the Mod "BUSY".

## [1.3] - 2015-09-19

Sizing and batches.

### Added

- Tokens are sized when the journal is dragged onto the map, and several tokens can be imported at once.

## [1.25] - 2015-06-08

Fast healing, auras and better weapon names.

### Added

- Fast healing and auras.

### Changed

- "and" and "or" in weapon attacks must be whole words, so an "orc double axe" is read correctly.

## [1.21] - 2015-03-24

A skills fix.

### Fixed

- The Perception check broke all skill parsing.

## [1.2] - 2015-03-23

Small fixes.

### Fixed

- Quality-of-life fixes.

## [1.01] - 2015-03-03

Regeneration.

### Added

- Regeneration.

## [1.0] - 2015-03-02

First release by Ken L.

### Added

- A Pathfinder statblock in a token's GM notes becomes a journal with attributes and ability macros, and the token gets its name, hit points and Armour Class.
