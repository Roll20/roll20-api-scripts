# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-13

Combat Encounter Director gets the house look shared by MidNiteShadow7's Mods: the Mod icon on its cards, a welcome card and an optional ready message, and language buttons in the Command Deck.

### Added

- **Welcome card**: on first install the GM is whispered one card with **Menu**, **Command Deck**, **Help** and **Settings** buttons.
- **Show the ready message at load** (`!ced config ready-message on|off`, the Config section of the Command Deck, or a One-Click checkbox; off by default): a short ready card at each sandbox start, with the same buttons and **Hide at load**.
- The Languages table in the Command Deck's Config section: click a code to switch to that language.
- The how-to video and a Languages table in the README.
- Tests for the cards, the settings, One-Click options, the icon and the colours, and for the rewritten name and image helpers.

### Changed

- Chat cards and handouts use the colours shared by MidNiteShadow7's Mods (dark slate card and header) and keep CED's red accent. Every chat card shows the Combat Encounter Director icon; the handouts show it as their Journal avatar.
- Buttons in every chat card and in the Command Deck are the same size and line up: they sit in grids of equal columns (a button left over on its own takes the whole row), every button on a card is as tall as the one with the longest label, and long labels wrap inside the button rather than being cut short. Saved encounters list their Load and Delete buttons in fixed-width columns, and the language codes in the Languages table are all one width.
- The sandbox no longer whispers every GM a Script Ready card and the quick menu at each start (see the ready message above).
- The quick menu names the Command Deck handout by its real name.
- The configuration hint lists the real setting names in every language.
- The Status handout is named in the GM's language, such as **Combat Encounter Director - État** in French, and is renamed when the language changes. It and the Command Deck are still found under their English names and the Command Deck's name from before 1.0.2, so existing games keep their handouts.
- Translations use the same word for token, Command Deck, handout and GM as MidNiteShadow7's other Mods, in every language. The Command Deck's label and button are translated (German and Dutch keep "Command Deck"); its handout keeps the name **Combat Encounter Director - Command Deck** in every language, so saved games still find it.
- The `!director` warning now says plainly that another Mod uses `!director`, and asks you to change your macros to `!ced`.

### Fixed

- One-Click options were applied again at every sandbox start, so a bar, language or blood setting changed in chat went back at the next restart. Now an option is applied only when it changes in One-Click.
- Commands on the Help card set their own colour, so they read in Roll20's light and dark themes.
- Name enumeration, image addresses and time-zone names are read without regular expressions that could be slow on long input.
- Words that mean something to JavaScript, such as `constructor` and `__proto__`, are refused like any other wrong word. `!ced scale` and `!ced reinforce` did nothing or gave an error, `!ced layer` tried to move the tokens, and `!ced config language` took them as languages. A saved encounter can't be called `__proto__`.
- Only `!ced` and `!director` as whole words are commands. Anything that began with them ran too: `!cedhide` hid the selected tokens, and another Mod's `!cedric` got an error card.
- Hints in 23 languages told the GM to type translated commands and words that did not work, such as `!ced encuentro salvar`. They now give the real ones.
- Labels and messages in 23 languages were translated out of context: AC was alternating current or air conditioning, HP horsepower, Custom a tradition, Party a festival or a political party, and Clear the adjective. They now use each language's own D&D terms, and the same word for the same thing in chat and handouts.
- The warning that another Mod uses `!director` said `!ced`.
- Text that was still in English in every language is translated: the party and boss preset names, the Help card's command list, "Error:" and "Example:" on error cards, "[deleted]" and the first line of the Status report, and the boss value "Set to 1". Preset names in the Boss Tools description match the buttons. Typed commands and preset words are unchanged.
- The error cards for a wrong HP percentage, AC modifier or duplicate count gave the example twice ("Example: 150Example: !ced scale hp 150"); they now give the full command once.
- Some paragraphs in German, Greek, Hungarian, Japanese and Turkish read like translated English; they are rewritten.
- The Russian Scaling tab of the Command Deck broke its word in the middle; it is now "Масштаб". A test draws every menu in every language and fails when a word is wider than its button.
- The Status report shows the time zone UTC as "UTC", not "CUT".
- Hebrew reads from right to left in every chat card, warning, error and handout. Labels and values swap sides, and commands, names and numbers such as `+2` stay left to right. Two Hebrew hints showed a translated command, which didn't work; they now show the real one.

## [1.0.4] - 2026-12-07

Other Mods can now send CED's token commands, naming tokens by ID.

### Added

- **`--ids`**: every command that works on selected tokens also takes token IDs (`!ced reveal --ids id1,id2`), in place of the selection.
- **Commands from other Mods**: It's a Trap!, TaskAutomation, ScriptCards and other Mods can send the token commands (`scale`, `boss`, `reinforce`, `layer`, `hide`, `reveal`, `position`, `encounter`, `reset`, `blood`) with `--ids`. Replies go to the GM. Settings, handouts and menus still only answer a GM, and players still can't use any command.
- Automated tests for commands from other Mods.

## [1.0.3] - 2026-12-06

Works with the Blood and Honor Mod. Nothing changes for games without it.

### Added

- **Works with the Blood and Honor Mod** (1.0 or later), which leaves blood on the map as tokens are wounded. `!ced reset page`, `!ced reset all` and `!ced encounter load` can now clear that blood, so a fight starts again on a clean floor. `!ced reset selected` leaves blood alone. An encounter clears the page it was saved on.
- A **Clear blood** setting (`!ced config clear-blood ask|always|off`, also a One-Click option): _ask_ (the default) adds a **Clear blood** button with the count to the reset and load cards, _always_ clears it and reports how much was removed, _off_ leaves it. The setting and its buttons are only shown when Blood and Honor is installed.
- `!ced blood clear page` and `!ced blood clear all` clear the blood directly; a **Clear blood** button is added to Reset & Recovery in the Command Deck.
- Automated tests (`npm test`) for the above.

## [1.0.2] - 2026-11-04

A Language drop-down and a preset reference in the Command Deck, and damage scaling removed.

### Added

- The Config section of the Command Deck now has a **Language** button, which opens a drop-down of all 24 languages, and a table of the languages available (flag and code, English name, native name), as in the other MidNite Shadow mods. Its description already said the language could be chosen there.
- README: a Languages section, and the language setting in the configuration table.
- A Preset Reference at the end of the README and of the Command Deck (All and Scaling tabs): tables of every party and boss preset, with what each changes and a worked example (a 40 HP, AC 15 monster). The deck builds its tables from the preset data, so they always match.

### Removed

- **Damage scaling.** The damage percentage never changed anything on the token or in rolls; it was only a number in the status report, and users took it to be calculated from the monster's damage. Presets and boss tiers now scale HP and AC only. `!ced scale damage`, the Damage % buttons on the Command Deck and the Dmg column of the Status handout are gone; `!ced scale damage` now explains that it was removed. Damage values saved by earlier versions are cleared from tokens and saved encounters when the Mod starts.

### Changed

- The Command Deck and Status handouts now look like CED's chat replies: the same card, title bar, buttons and label/value rows. The Status handout's tables no longer pick up Roll20's handout table borders and white background, and minions show their hit points as "= 1" instead of "-999%".

### Fixed

- Auto-number Selected (`!ced reinforce enumerate`) now understands names Roll20's own Advanced Transform > Enumerate Tokens has numbered, such as "Goblin 3 (1)". Before, it kept "(1)" as part of the name and gave "Goblin 3 (1) 1".
- Changing the language with `!ced config language` now rewrites the Command Deck in that language straight away. Before, only chat replies changed until the deck was next rebuilt.

## [1.0.1] - 2026-06-15

The command is now `!ced`. Technical details of this release are in `DEVELOPERS.md`.

### Added

- Legacy command compatibility for `!director` when no conflicting Director mod is detected.

### Changed

- Primary command changed from `!director` to `!ced` to avoid command collisions.
- Localized help and error hints now reference `!ced` in command examples.
- Command Deck and Status handouts now consistently render with the intended dark theme.
- One-Click language configuration is now a select list with all supported locale options.

### Fixed

- If a conflicting Director mod is installed, using `!director` now warns the GM to use `!ced`.

## [1.0.0] - 2026-06-09

Initial release.

### Added

- **Party scaling** — scale HP, AC, and damage by party-size presets (Solo through Massive Table) or custom percentages.
- **Boss tools** — Minion, Elite, Boss, and Legendary presets applied to selected tokens.
- **Reinforcements** — duplicate selected tokens ×2 / ×3 / ×5 / custom with auto-positioning; auto-enumerate selected tokens.
- **Battlefield control** — move selected tokens to Token / GM / Map layer; hide and reveal shortcuts.
- **Position saving** — save and restore token positions per-token.
- **Encounter templates** — save/load/delete named encounter snapshots (positions, layers, HP/AC values).
- **Reset & recovery** — restore any modified token to its original values (selected, page, or all).
- **Status reporting** — generate an HTML status report in the Combat Encounter Director - Status journal; filter by selected or changed tokens.
- **Journal control panel** — all features accessible via the Combat Encounter Director handout with one-click action buttons.
- **Configuration** — configurable HP bar (bar1/bar2/bar3) and AC bar (bar1/bar2/bar3/none) via `!ced config` or Roll20 One-Click useroptions.
- **Internationalisation** — full i18n system with `t(key, locale, vars)` lookup; 24 supported locales (af, ca, zh-TW, cs, da, nl, en-US, fi, fr, de, el, he, hu, it, ja, ko, pl, pt-PT, pt-BR, ru, es, sv, tr, uk); active language configurable at runtime via `!ced config language <code>` or the One-Click `language` useroption; falls back to `en-US` for any missing key.
- **Locale sync script** — `npm run sync-locales` / `npm run regenerate-locales` using Google Translate with placeholder masking to translate all locale files automatically.

[1.0.3]: https://github.com/Roll20/roll20-api-scripts/tree/master/CombatEncounterDirector/1.0.3
[1.0.2]: https://github.com/Roll20/roll20-api-scripts/tree/master/CombatEncounterDirector/1.0.2
[1.0.1]: https://github.com/Roll20/roll20-api-scripts/tree/master/CombatEncounterDirector/1.0.1
[1.0.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/CombatEncounterDirector/1.0.0
