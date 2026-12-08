# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.4] - 2026-12-07

### Added

- **`--ids`**: every command that works on selected tokens also takes token IDs (`!ced reveal --ids id1,id2`), in place of the selection.
- **Commands from other Mods**: It's a Trap!, TaskAutomation, ScriptCards and other Mods can send the token commands (`scale`, `boss`, `reinforce`, `layer`, `hide`, `reveal`, `position`, `encounter`, `reset`, `blood`) with `--ids`. Replies go to the GM. Settings, handouts and menus still only answer a GM, and players still can't use any command.
- Automated tests for commands from other Mods.

## [1.0.3] - 2026-12-06

Nothing changes for games without Blood and Honor.

### Added

- **Works with the Blood and Honor Mod** (1.0 or later), which leaves blood on the map as tokens are wounded. `!ced reset page`, `!ced reset all` and `!ced encounter load` can now clear that blood, so a fight starts again on a clean floor. `!ced reset selected` leaves blood alone. An encounter clears the page it was saved on.
- A **Clear blood** setting (`!ced config clear-blood ask|always|off`, also a One-Click option): _ask_ (the default) adds a **Clear blood** button with the count to the reset and load cards, _always_ clears it and reports how much was removed, _off_ leaves it. The setting and its buttons are only shown when Blood and Honor is installed.
- `!ced blood clear page` and `!ced blood clear all` clear the blood directly; a **Clear blood** button is added to Reset & Recovery in the Command Deck.
- Automated tests (`npm test`) for the above.

## [1.0.2] - 2026-11-04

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

Technical details of this release are in `DEVELOPERS.md`.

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
