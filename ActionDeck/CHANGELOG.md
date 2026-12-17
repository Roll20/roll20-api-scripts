# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-13

First version, not yet released: a journal handout of one-press action buttons for each character, with the house look shared by MidNiteShadow7's Mods.

### Added

- A journal handout of buttons, a deck, for each character, shared with the GM and the players who control it.
- Buttons for strikes, spells, cantrips, focus spells, bombs, elixirs, poisons, actions, lore skills and items on the sheet. Each posts a card built from the live sheet, or fires the sheet's own roll, with second attack, third attack, damage and critical damage buttons where they apply.
- Buttons for skills, saves, abilities, Perception and Initiative.
- Counters with − and + buttons, and command buttons.
- Ammunition used on each press, from another item or from the item's own count.
- Prompts found in sheet values are asked when the button is pressed.
- Roll-template text typed into sheet fields is honoured or stripped.
- Any deck button can become a macro or a token action.
- Chat wizard to create decks, scan a sheet, and add, edit, move and remove buttons, with Undo.
- Packs describe a character sheet as data and can be written to a handout, changed and loaded back. Pathfinder Second Edition by Roll20 (player characters and NPCs) and a generic pack are built in.
- Row recipes rewrite a sheet row so the sheet's own roll posts a changed card, and can be undone.
- GM settings for who changes decks, who sees them, who makes macros, card visibility and more.
- New rows on the sheet are offered to the GM as buttons, added, or ignored, as set.
- An attack button can ask for a target and say whether it was a critical miss, miss, hit or critical hit, without showing the target's defence.
- A deck can be copied to another character, and one button's settings applied to its whole section.
- Shared decks of command buttons for the GM or the whole party.
- Row templates: make a new sheet row from a master row on a template character, from a command or the wizard, with every field filled in and Roll20 codes left exactly as typed. Placeholders ask for values and for a row to pair with; the new row can get a deck button straight away; each row remembers its master and answers, so a changed master can be re-applied to every row made from it. An existing row can be adopted as a master. A master can work out numbers with `%%calc:…%%` and `%%attr:…%%`, and can list fields a re-apply never touches. Its calculations can be kept in its options (`--calc`, `--calc-from`, `--calc-store`), where the sheet cannot overwrite them, and typed in chat with bare names; `%%field:name%%` brings in another field of the new row. The format is shared with the RowForge Mod.
- Menus and the Help handout in 24 languages, including the built-in packs' button, section, skill and result names. Each language uses the same word for token, handout and GM as MidNiteShadow7's other Mods.
- Hebrew cards, messages and handouts read from right to left, with commands, sums and English kept left to right.
- The house look shared by MidNiteShadow7's Mods: the ActionDeck icon on every chat card and handout, the shared card colours with ActionDeck's purple accent, and messages that read in Roll20's light and dark themes.
- Buttons of one size, lined up in columns, in chat cards, menus, the settings card and deck handouts.
- Decks are drawn one at a time, and the sheet's starting values are read once, so redrawing many decks does not make Roll20 stop the sandbox.
- A command that names something missing, or something the player may not touch, says why and changes nothing; names of JavaScript's built-in properties are refused.
- A welcome card on first install, and a ready card at each sandbox start when the setting **Show the ready message at load** (`showReadyMessage`, off by default, also a One-Click checkbox) is on.
- Language buttons in the Help handout: each code in the Languages table switches to that language. The Help handout is in the GM's journal only; players get the command list from `!actiondeck help`.
