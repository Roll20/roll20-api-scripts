# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-09

GMEyesOnly gets the house look shared by MidNiteShadow7's Mods: an optional ready message, language buttons in the Help handout and the Mod icon on every chat card.

### Added

- **Ready message**: a new setting, **Show the ready message at load** (off by default, also on the Mod's page in the API Scripts screen), whispers the GM a short card with Menu, Help, Settings and Hide at load buttons each time the API sandbox starts. The first-install welcome card now has Help and Settings buttons too.
- **Language buttons** in the Help handout: each code in the Languages table switches GMEyesOnly to that language; the language in use is highlighted.
- Every button in chat cards and handouts is the same size as its neighbours and lines up with them: menus are grids of equal columns, the settings buttons form one fixed-width column, and long values wrap inside the button.
- The GMEyesOnly icon at the left of every chat card's header (handouts already show it as their Journal icon).
- Every language was read through again: game terms follow each language's official D&D 5e and Pathfinder 2e books where they exist, each thing has one name throughout, the Help paragraphs read naturally, and button labels have no words long enough to break in the middle.
- Each language now uses one word for token, Command Deck, handout and GM, the same word as MidNiteShadow7's other Mods (for example German "SL", French "Panneau de commandes", Catalan "fitxa").
- The how-to video in the README.

### Fixed

- Unticking a checkbox on the Mod's page in the API Scripts screen now turns that setting off (an unticked box came through empty and was ignored).
- Chat cards, one-line messages and errors now read from right to left in Hebrew: values sit opposite their labels, handout headings start on the right, and commands, dice and signed numbers keep their order. Other languages are unchanged.
- `!eyesonly set language` now refuses names built into JavaScript, such as `constructor`, as it does other unknown languages.
- The **Back** button on the last two steps of the roll menu showed as `[object Object]`. It is a button again, and goes back one step.
- Game system names (such as "D&D 5e (2014 and 2024)") and Pathfinder 2e Lore skills ("Lore: Sailing") were shown in English in every language. They are now translated.
- In languages with longer words, such as German and Russian, the Secret Rolls Log's last column ran off the edge of the handout. Its cells are now narrower, so all seven columns fit.

## [1.0.0] - 2026-12-07

First release.

### Added

- **Secret roll menus** (`!eyesonly`): who → kind of roll → roll → options (Normal, Advantage, Disadvantage, + modifier; Secret or Super-secret). Players roll for characters they control; a player with several characters gets a button for each. Only the GM is asked for a DC.
- **Roll20's own secret card** for every roll (a real `/sr` or `/ssr`), with one short GM line for what it cannot show (DC, pass or fail, death save count, group roll, Reveal). In games on Roll20's Legacy client, where secret rolls do not show, GMEyesOnly sends its own card.
- **Secret roll check** (`!eyesonly check`): a macro button run in the GM's own browser tells whether the game's client has secret rolls; secret rolls typed by hand also prove it.
- **System packs**: D&D 5e (2014 and 2024 sheets, one pack: the 2024 sheet answers the 2014 names through `getSheetItem`), Pathfinder 2e (with every Lore row, flat checks and recovery checks) and Generic dice. Outcome models for d20 against a DC, Pathfinder 2e degrees, flat checks, roll-over and roll-under targets, and D&D 5e death saves.
- **Group rolls** from the GM-only Party handout, with a tick box per player character (controlled by a player, or a player character on its D&D sheet), one group card with pass or fail, and reveals per row, to each player (with one summary for the GM) or to all. The party's game system comes from the first ticked character that has one.
- **Reveal** and **Re-roll** for any roll, and the GM-only **Secret Rolls Log** handout, including rolls typed by hand.
- **Death saves**: counted and written to the sheet (setting), with DeathTracker prompts for the dying and `!eyesonly deathsaves`.
- **Dice trays**: Super-Secret (GM) and Secret (players, when allowed) handouts laid out like Roll20's Dice Roller.
- **Trap triggers**: tokens that roll super-secretly for a character who stops on them, once per character, once only, or every time; TokenMod moves are seen.
- **API** for other Mods: `GMEyesOnly.roll`, `onRoll`, `reveal`, `secretRollSupport`, `rolls`.
- Help and Command Deck handouts with the GMEyesOnly icon in the Journal; menus, cards and handouts in 24 languages, with one-line messages styled to read in Roll20's light and dark themes.
