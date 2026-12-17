# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-13

First release of A.D.A.M. (Animated Direction And Movement): directional movement, facing, states and animated token sides for any token, from chat, menus, macros or journal buttons.

### Added

- Directional token movement (`!adam --move <direction>`) for all 8 compass directions; a move never takes a token off its page.
- Token facing/rotation without movement (`!adam --face <direction>`).
- Token state management (`!adam --state <state>`): idle, combat, walk, dash, sneak, rage, spellcasting, help.
- Action alias (`!adam --action <action>`) maps common action names to states.
- Whispered control deck menu (`!adam --menu`) with the token's state, facing and profile, compass buttons to move and face, and state buttons.
- Animated token profile support — maps state + facing direction to rollable token side numbers.
- In-chat profile management: `create`, `edit-side`, `rename`, `delete`, `assign`, `remove`, `list`, `show`.
- Profile creation modes: `gm-only` (default), `gm-approved` (draft/review/approve/reject workflow), `all-users`.
- GM configuration (`!adam --config`) for grid size (10 to 1000 pixels), move distance (1 to 20 squares), auto-facing, humour, language, profile creation mode and the ready message, with switch buttons for the on/off settings; values out of range or unknown are refused with a message saying what is allowed.
- One-Click options for grid size, move distance, auto-face, humour, language and the ready message; each is applied when it changes, so later chat changes are kept.
- GM-only **ADAM - Help** handout with every command, the settings and a Languages table whose codes switch the language; the A.D.A.M. icon is its journal avatar.
- Welcome card on first install (Menu, Install macro, Help, Settings) and an optional ready card at each sandbox start (Menu, Help, Settings, Hide at load), set with "Show the ready message at load" (off by default).
- Chat cards, one-line messages and errors in the house style of MidNiteShadow7's Mods, with the A.D.A.M. icon, readable in Roll20's light and dark themes; whispers are not archived.
- Buttons the same size and lined up: every button is drawn by its table cell, so the buttons of a grid (menu, compass, ready and help cards) share one width and one height set from the longest label; the settings values and switches form one fixed-width column at the right; long labels wrap and are never cut short; the Help handout's language buttons share one width.
- Chat messages, the command reference and the Help handout in 24 languages, each using the same words for token, handout and GM as MidNiteShadow7's other Mods; the typed commands stay in English and are shown as code in every language.
- Hebrew chat cards and Help handout read right to left; the compass, the English easter eggs and the commands stay left to right.
- Easter eggs: movement pattern detection, state spam responses, escalating no-token messages.
- SIMON easter egg alias (`!simon says <command>`) with "...and don't call me Simon!" response after a command that worked.
- `!adam --help`, `!adam --version`, `!adam --credits`.
- `!adam --install-macro` creates a shared `ADAM-Menu` macro.
- Journal Command Deck compatible — all commands work from journal buttons.
- Damaged saved data does not stop A.D.A.M.: settings of no use get their defaults, unreadable profiles and drafts are skipped, token records are repaired, the API console says what was found, and anything replaced is kept in `state.ADAM.damaged`.
