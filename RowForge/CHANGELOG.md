# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-13

First version, not yet released: rows made from master rows kept on a template character's sheet, re-applied when a master changes, with the house look shared by MidNiteShadow7's Mods.

### Added

- A master row, typed into any repeating section of a template character's sheet, is copied to another character as a new row with one button.
- Field text is read from and written to the sheet directly and never passes through chat, so Roll20 codes arrive unchanged.
- Placeholders in master fields: `%%row%%`, `%%name%%`, `%%character%%`, `%%characterid%%`, `%%ask:Label%%` (typed or chosen answers, asked once per label) and `%%pick:section%%` (a row chosen by name from the target character, or one of its fields).
- `%%attr:name%%` reads an attribute of the target character and `%%calc:…%%` works out a sum from the character's attributes and the row's own fields, so a master can give a new row numbers the sheet would normally calculate. Calculations are kept in the master's options (`--calc`, `--calc-from`, `--calc-store`), where the sheet cannot overwrite them, and can be typed in chat with bare names. `%%field:name%%` brings in another field of the new row.
- A master can name new rows from a pattern, such as the name of the chosen row.
- Every row remembers its master and answers on the row itself. Re-apply pushes a changed master to every row made from it, with a preview. Fields changed on the sheet since are left alone unless overwriting is asked for.
- Fields can be marked as written once (never re-applied) or never copied, for the whole game or for one master.
- `adopt` turns an existing row into a master, swapping references by position for placeholders.
- `attach` links an existing row to a master; `forget` unlinks one; `delete` removes a row RowForge made.
- Chat menu with a Create button per master for the selected token, a card per master with its options and rows, a list of rows made with Re-apply, Forget and Delete buttons, and an Undo button on every new row.
- Settings: the template character, the master name prefix, the fields that hold a row's name, and the fields never copied or written once.
- Only the GM can use RowForge; other Mods can send its commands. A Help handout with a worked example, and a public `RowForge` object for other Mods.
- The row template format is written down in `TEMPLATE_FORMAT.md` for other Mods to follow.
- A welcome card on first install, and a ready card at each sandbox start when `showReadyMessage` is on (off by default; also a One-Click checkbox).
- Chat cards in the house look shared by MidNiteShadow7's Mods: dark slate cards with RowForge's orange accent, set to read the same in Roll20's light and dark themes, with buttons of one size that line up.
- The RowForge icon in every chat-card header and as the Help handout's journal icon.
