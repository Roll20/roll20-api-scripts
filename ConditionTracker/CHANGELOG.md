# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.7.0] - Unreleased

### Added

- **Any number of rounds for spells, abilities and other effects.** The wizard's last step has a second button, **Enter effect details (Number of rounds)**, that lets you type how many rounds the effect lasts, such as 100. Before, the list stopped at 10 rounds.
- The Help handout's Duration Options mention typed round counts, in all 23 languages too.

## [1.6.0] - 2026-12-22

Condition Tracker can now hold your own conditions beside the built-in ones, and D&D 5e gets the two that were missing from its wizard: Deafened and Exhaustion.

### Added

- **Custom conditions.** `--custom`, or the **Custom Conditions** button in the menu and the wizard, lists your own conditions, with buttons to add, change and delete them. Each has a name, and can have an emoji, a status marker and a default duration; with a default duration the wizard does not ask for one. They work like the built-in ones: in every wizard, as saved effects, in triggers and in commands. They are kept when the game system changes or the settings are reset, and deleting one leaves the creatures that have it alone.
- **Deafened** in D&D 5e, with the `edge-crack` marker and a `markerDeafened` One-Click option.
- **Exhaustion** in the D&D 5e wizard. It asks only who gains it, then adds a level as a saved effect. Before, it could be added only from the Saved Effects menu.
- The Help handout has a Custom Conditions section, and everything new is translated into all 23 languages.

### Fixed

- **New Trigger** works for conditions of more than one word, such as Mortally Wounded in Cyberpunk Red. Before, it wrote a header that Condition Tracker could not read.
- In English, a condition the current game system does not have, such as one applied before the system was changed, is announced by its name rather than as "affects".

## [1.5.0] - 2026-12-17

Condition Tracker can now run other Mods' commands when conditions start, change and end, and saved effects last between sessions: on the character or on one token, in and out of combat, with Exhaustion levels in D&D 5e.

### Added

- **Triggers.** Chat commands for other Mods, sent when a condition or saved effect starts, changes or ends: tick Bless on a character sheet with ChatSetAttr, tint a token with TokenMod, or play a sound. They are kept in the GM-only **Condition Tracker: Triggers** handout, one `[Condition]` block each, and filled in with placeholders such as `{target.char}` and `{reason}`. `{gm}` is the GM's player id, for TokenMod, which ignores `--ids` in another Mod's command unless it has `--api-as {gm}`. `--triggers` opens a wizard to add, test and delete them. End lines wait for the last of the same condition on a creature (`triggersLastOut`), reapplying a condition sends nothing, and a chain of triggers stops after 3 steps. The handout is not read while players can see or edit it. New settings `triggers` and `triggersLastOut`, both on by default and One-Click options too.
- **Saved effects that last.** A saved effect is kept on the character, so it follows the hero to every map and token, or on one token. New effects go on the character when a player controls it, otherwise on the token.
- Saved effects show in combat: each one set to do so gets a row under each of its tokens while they are in the Turn Tracker. The rows leave when combat ends and come back with the next one, and survive rerolls, reopening the Turn Tracker and sandbox restarts. A row deleted by hand hides that effect for the rest of the combat. `--saved sync` brings everything up to date and shows what changed, and `--saved party-combat on|off` shows every player character's effects at once.
- A saved effect can keep its marker on its tokens outside combat (`--outside on`). A character's effect marks a new token of that character as soon as it is dragged onto a map or linked to the character.
- A rules summary, a recovery note and GM notes on each saved effect, shown on its card. `--saved announce` tells the players about a public or masked one.
- **Exhaustion** in D&D 5e: one levelled saved effect per creature, from 1 to 6. Adding it again raises the level; `--saved level` raises, lowers or sets it, and level 0 ends it as recovered. Its card shows the 2024, 2014 or homebrew rules for its level (new settings `exhaustionRules`, a One-Click option, and `exhaustionHomebrew`), and its marker (`snail` by default) shows the level as a number. It is public unless another visibility is given.
- `--saved recover` ends a saved effect as recovered, so triggers can tell a cure from a removal.
- For Mod authors: `observe(handler)` for start, change and end events of conditions and saved effects, and `applySaved`, `updateSaved`, `getSaved`, `removeSaved` and `refreshSavedEffects`. `apiVersion` is now 2. Records carry the character ids of their source, subject and target.
- The Help handout has new Saved Effects and Triggers sections, and the settings card shows the triggers.
- Everything new in 1.5.0 (triggers, saved effects, Exhaustion and the Help handout's new sections) is translated into all 23 languages.

### Changed

- Every way a condition starts or ends now goes through one place, so triggers and observers see each of them: applied, expired, removed, used, replaced, 0 HP, its row deleted, its token deleted and cleanup.
- Deleting a token ends the saved effects kept on it. Saved effects kept on its character stay.
- Promoting a saved effect reuses its row in the Turn Tracker when it already has one.
- Clearing conditions at 0 HP leaves saved effects' rows alone.

### Fixed

- A defeated NPC moved to the map layer, by **Move to Map Layer** or `moveDefeatedNpcsToMap`, now comes to the front of that layer. Before, it could land behind the page's map image and seem to vanish, as if it had gone to the GM layer.
- A saved effect's `--marker` given when adding it is now kept.

## [1.4.0] - 2026-12-13

Condition Tracker gets the house look shared by MidNiteShadow7's Mods, an optional ready message, language buttons in the Help handout, translations corrected in all 23 languages, and can move defeated NPCs to the map layer by itself.

### Added

- **Move defeated NPCs to the map layer by themselves.** With the new `moveDefeatedNpcsToMap` setting on, an NPC that drops to 0 HP has its conditions ended, leaves the Turn Tracker and moves to the map layer without the GM being asked. The GM gets a whisper saying so, with a button to turn the setting off. PCs are never moved. The setting is off by default, so the GM is still asked first.
- A welcome message once after installing, with Menu, Open Wizard, Help and Settings buttons. A game upgraded from an older version does not get it.
- A ready message at each start, with Menu, Help and Settings buttons, behind the new `showReadyMessage` setting (off by default).
- Both new settings are One-Click options too.
- Each code in the Help handout's Available Translations table is a button that switches the Mod to that language.
- Node tests against a stubbed Roll20 sandbox (`npm test`), and `npm run coverage` for a line coverage report that SonarQube reads.

### Changed

- Chat cards and the Help handout use the house look shared by MidNiteShadow7's Mods. Every card sets its own background and text colour, so it reads the same in Roll20's light and dark themes. Chat cards carry the Mod's icon in their header.
- Every button in a chat card is the same size as its neighbours and lines up with them: menus and wizard steps use grids of equal columns, and buttons beside text sit in one fixed-width column. Long labels wrap inside the button, and the buttons of a row share one height. The language buttons in the Help handout share one width.
- The Help handout uses the Mod's icon as its journal picture instead of a logo in the page.
- The Available Translations table now has Code, Language and Native name columns.
- Each language uses one word for token, handout and GM, the same as in MidNiteShadow7's other Mods (for example jeton, document and MJ in French).
- GM whispers are no longer kept in the chat archive.
- The sandbox no longer whispers a ready card and the main menu to every GM at each start.
- `npm run build` bumps the patch version before it builds; `npm run build -- --no-bump` builds the version already set. The old `prebuild` step is gone.

### Fixed

- Settings and markers changed in chat no longer go back to the Mod's One-Click settings each time the sandbox restarts. A One-Click setting is now used only when it has changed since it was last used. Before, every restart put back every One-Click value, and a game system set there also reset every custom marker.
- The Quick Start and For Mod Authors tables in the Help handout now show their column headings. The headings were translated into every language but never added to the tables.
- Each row of those tables is now closed properly, so the HTML is valid.
- The Help handout's tables in the other 23 languages were out of step with English. Settings sat beside the wrong descriptions, some commands were repeated or missing, and some command words were translated into ones the Mod does not accept (for example `--Speisekarte` for `--menu`). Each row now matches its English row.
- 18 translated strings in Afrikaans, Danish, Finnish, Dutch, Portuguese, Russian and Turkish carried invisible zero-width characters left by the translator. They are removed.
- `--config marker-clear` now clears a condition's marker, and it stays cleared. Before, the game system's default marker came straight back when the setting was saved.
- Deleting a condition's Turn Tracker row straight after applying it now ends the condition at once and removes its marker. Before, it stayed active until the next change to the Turn Tracker.
- `--config language` refuses JavaScript's built-in names, such as `constructor`, as it does any other language it does not have. Before, it accepted them and switched the game to English.
- In a language other than English, a condition is announced once, in the game's language. Before, it was announced again in English. `--lang` still adds a second announcement.
- Text with an apostrophe or a lone quotation mark, such as `Bane's Hex`, can be typed in the wizard. Before, the mark was lost and swallowed what came after it, so the effect had no duration and never ended.
- A token with no name is announced by its character's name, as the wizard shows it, when all players can see or control that character. Otherwise it is still "Unnamed Token".
- `--saved add` refuses a condition that does not exist. Before, it saved it when a visibility or label was given too.
- The translations have been corrected throughout, in all 23 languages. Many labels, above all condition names, had been translated out of context: Stable was a horse's stable in French, and Dying was "dyeing" in Greek. Conditions now use the game's published names where we know of one, and the same thing has the same name in the buttons, chat and the Help handout.
- A second reading of every translation chose the names players use for the rarer conditions, rewrote Help handout paragraphs that read like English, and gave long button labels words that wrap between them. Before, German, Danish, Swedish, Russian, Greek and Afrikaans broke some labels in the middle of a word.
- The role in "token not found" warnings, the classification details (type, source and reason), the "(none)" marker in the settings and the Generic / Other game system are now translated. Before, they were always in English.
- In Hebrew, commands in the menus and the Help handout showed their "!" or "--" at the wrong end, also inside sentences. They now read left to right.
- In languages other than English, conditions outside D&D 5e are announced with a whole sentence in that language. Before, an English verb was put in the middle of it.
- Names of conditions in the saved effects wizard, marker picker and reports, and what a game system calls spells and abilities (such as Power in D&D 4e), are now translated.
- The Duration label in the apply summary and the Remove button in the menus were always in English. They are now translated.
- Giving Help again refreshes the Help a condition already has, even when it was given under the old translation of its name. Before, the retranslated name in six languages added a second Help.
- Long setting names and values wrap inside the settings table, and chat tables no longer run past the edge of the card.
- `npm run sync-locales` keeps a group whose only key is `value`. Before, it turned the group into plain text.

### Removed

- The unused `src/handout.html` template and the build step that tried to inline it. No released version used it: the handout is built in `src/handout.js`, so the Mod is unchanged.

## [1.3.0] - 2026-12-06

### Added

- **An API for other Mods.** `ConditionTracker.apply`, `remove` and `getConditions` let a trap, a task or a card add and remove conditions. Before, a Mod could not: the chat command only accepts GMs. A condition added this way is announced in chat and gets its Turn Tracker row and marker, as if the GM had applied it.
- Each record keeps the caller's `reference` and `origin`, so a Mod can remove its own conditions (`remove({ reference })`).
- `ConditionTracker.addCondition` is the same as `apply`, for It's a Trap! 4.0.
- A **For Mod Authors** section in the Help handout, in every language.

## [1.2.0] - 2026-10-05

### Added

- **Any-attacker Advantage / Disadvantage (`--attacker any`)**: record effects that apply to whoever attacks a target (Help, Faerie Fire, Dodge) instead of to one named creature. `--source` is the creature granting it, the Turn Tracker row sits under the target, and the marker goes on the target. Row text reads `🍀 Next attack vs Goblin has advantage — Help (Owl)` or `🍀 Attacks vs Goblin have advantage — Faerie Fire (Wizard)`.
- **Reason label (`--reason <text>`)**: optional label for Advantage / Disadvantage shown in the row and chat (for example `Help`).
- **Single-use tracking (`--once true|false`)**: marks an Advantage / Disadvantage as used up by the next attack. The row shows `1×` in the pr column and the GM gets a **Mark as Used** button in the apply summary and the removal menu.
- **`--used <condition-id>`**: removes a single-use effect and announces it as used rather than removed.
- **`Start of source next turn` duration**: expires as soon as the source token's next turn begins, matching Help, Dodge, and similar effects.
- **Presets (`--preset help`)**: the Help preset pre-fills any-attacker Advantage, single use, the `Help` reason, and the start-of-turn duration, so the GM only picks the helper and the creature being attacked. Presets are listed at the top of the wizard's condition step for systems that support the effect type.
- A `src/presets.js` module holds the preset definitions.

### Changed

- The Advantage / Disadvantage wizard now asks **Who has advantage?** (with an **Any attacker** option), **Granted by (optional)**, **Against whom?**, and **How many attacks?** instead of the generic Subject / Source / Target prompts.
- Advantage / Disadvantage held by one creature now places its marker on that creature (the source) rather than on the creature being attacked.
- Re-applying an identical effect now refreshes it (the old row is replaced and the duration restarts) instead of being rejected as a duplicate.
- Turn-anchored durations show `⏳` in the Turn Tracker pr column instead of a bare number; round counts still show the rounds remaining.
- The handout and help card describe the new options; other locales fall back to English for the new strings until `npm run sync-locales` is run.

### Fixed

- The wizard dropped the chosen subject at the duration and details steps, so it never reached the Turn Tracker row. The subject is now carried through, and into macros created from the apply summary.
- Corrupted templates in the `de`, `af`, `it`, `pl`, and `ko` locales printed literal mask tokens (for example `PLATZHALTER0TOKEN`) in apply announcements and rows.
- The standard-conditions handout heading showed `D&D 5e` in every non-English locale regardless of the active game system.
- The Spanish macro-reinstalled message listed only two of the five macros.
- Self-targeted condition rows were missing their emoji.
- `scripts/sync-locales.mjs` no longer sends placeholder-only strings for translation and rejects any translation that loses a placeholder, keeping the English text instead. This was the cause of the corrupted locale templates.

## [1.1.0] - 2026-05-15

Issues closed in this release are on the [1.1.0 milestone](https://github.com/steverobertsuk/roll20-api-scripts/milestone/3).

### Added

- **Persistent Effects System (Saved Effects)**: Store long-term conditions (curses, diseases, poisons, hidden debuffs) in script state outside the Turn Tracker. Saved effects persist across sessions and can be optionally promoted into the Turn Tracker when combat begins ([#7](https://github.com/steverobertsuk/roll20-api-scripts/issues/7), [#14](https://github.com/steverobertsuk/roll20-api-scripts/issues/14)).
  - **Three visibility modes**: `public` (full label visible in Turn Tracker and chat), `masked` (vague public label shown to players; full details whispered to GM), and `gm` (no Turn Tracker row; GM-whisper only when affected token reaches the top of initiative).
  - **`!condition-tracker --saved` commands**: `--saved` (view list), `--saved add` (guided wizard), `--saved edit <id>`, `--saved remove <id>`, `--saved promote <id> --visibility public|masked|gm`, `--saved snooze <id> --scope turn|rounds|combat --rounds <n>`, `--saved snooze-clear <id>`.
  - **GM reminder system**: When a token with `gm` or `masked` saved effects reaches the top of the Turn Tracker, the GM receives a whispered reminder listing hidden effects with inline action buttons. Duplicate reminders within the same turn are suppressed via a stable turn-key.
  - **Snooze controls**: Suppress GM reminders for this turn, 1 round, 3 rounds, or the remainder of the current combat. Combat snoozes are automatically cleared when the Turn Tracker empties.
  - **Saved promotion**: Copies (does not move) a saved effect into the Turn Tracker. Public and masked entries create visible tracker rows; GM-only entries confirm stored tracking without creating a row.
  - **Token-deletion cleanup**: Removing a token from the board now prunes all associated saved effects in addition to active tracked conditions.
- **Marker picker (`--config marker-pick`)**: Added `!condition-tracker --config marker-pick <condition>` which whispers a visual card showing every campaign token marker as a 28×28 icon button. Clicking any button immediately sets that marker for the given condition — no need to look up marker names manually. The currently configured marker is highlighted in the picker. ([#16](https://github.com/steverobertsuk/roll20-api-scripts/issues/16)).
- **Marker clear (`--config marker-clear`)**: Added `!condition-tracker --config marker-clear <condition>` to remove a custom marker mapping for a condition, restoring the system default or leaving the slot unset.
- **Custom marketplace marker support**: `--config marker` now resolves custom marketplace marker names (e.g. `005-Unconscious`) to their full `name::id` tag format automatically via `Campaign().get('token_markers')`. Passing the full `name::id` tag form directly is also supported.
- **Full locale support**: All 24 supported languages updated with new translation keys across the 1.1.0 feature set, including saved effects UI, commands, and help handout.
- **`!condition-tracker --report-token` command**: Added GM-only per-token condition reporting for selected tokens, including conditions applied to and conditions sourced by each token ([#8](https://github.com/steverobertsuk/roll20-api-scripts/issues/8)).
- **Multi-system condition profiles**: Added game-system-driven condition lists and default marker mappings with `gameSystem` configuration support (including `dnd5e`, `dnd4e`, `dnd35`, `pathfinder1e`, `pathfinder2e`, `starfinder`, and many additional systems) ([#9](https://github.com/steverobertsuk/roll20-api-scripts/issues/9)).
- **Name-based token references in direct apply commands**: `--source`, `--target`, and `--subject` now accept token ids, exact token names, exact linked character names, and unique partial name matches ([#10](https://github.com/steverobertsuk/roll20-api-scripts/issues/10)).
- **`ConditionTrackerSaved` and `ConditionTrackerClassify` macros**: Auto-installed for all GM players alongside the wizard, multi-target, and report-token macros ([#12](https://github.com/steverobertsuk/roll20-api-scripts/issues/12)).
- **Actor Classification System**: Cross-system token classification engine that reliably identifies PCs, NPCs, and ignored tokens in a deterministic order ([#11](https://github.com/steverobertsuk/roll20-api-scripts/issues/11)).
  - Detection order: token-level state override → character `ct_mod_actor_type` attribute → unlinked-token eligibility check → game-system sheet adapter → generic NPC attribute scan → `controlledby` fallback.
  - Unlinked tokens (map pins, spell templates, scenery) are classified as `ignored` by default and excluded from the wizard token picker.
  - Game-system adapters for `dnd5e`, `dnd4e`, `dnd35`, `pathfinder1e`, `pathfinder2e`, and `starfinder` read the sheet's native NPC attribute for automatic detection.
  - Generic NPC attribute scan checks `npc`, `is_npc`, `npcflag`, `sheet_type`, and `character_type` as a fallback for unsupported sheets.
- **`!condition-tracker --classify` command**: Explicitly override a token's actor type for selected tokens ([#13](https://github.com/steverobertsuk/roll20-api-scripts/issues/13)).
  - `--classify pc|npc|ignored` — mark selected tokens permanently.
  - `--classify auto` — remove the override and restore automatic detection.
  - `--classify show` — diagnostic whisper showing classification, source, and reason for each selected token.
  - `--scope character` (default) — writes the override to the character's `ct_mod_actor_type` attribute; persists across all tokens that share the character sheet.
  - `--scope token` — writes a token-level override to script state; useful for unlinked tokens or per-token overrides on shared sheets.

### Changed

- Name resolution for direct token references is now case-insensitive and exact-match-first, with partial matching used as a fallback.
- Ambiguous name matches now return a clear guidance message listing candidate tokens and recommending a more specific name or token id.
- Help and handout content now include copy-ready examples for name-based direct apply usage.
- `isPlayerToken()` now delegates entirely to the new `classifyToken()` engine, applying override and adapter logic consistently everywhere the function is called (wizard token picker, zero-HP cleanup prompts, token-change events).
- The wizard token picker now excludes `ignored` tokens. Previously, unlinked tokens with names appeared in the NPC column; they are now hidden unless explicitly classified as `pc` or `npc`.
- Added `enablePostApplyMacroButtons` configuration support to optionally show macro-creation action buttons in post-apply GM whispers.
- Build pipeline now runs a `prebuild` version bump step (`scripts/bump-version.mjs`) that auto-increments the trailing numeric segment in `script.json` (e.g. `1.1.0.beta-3.4` → `1.1.0.beta-3.5`; plain semver falls back to patch increment). To set an explicit version use `npm run set-version -- <version>` and then build via `node scripts/build.mjs` to skip the auto-bump.
- `scripts/build.mjs` now synchronizes `package.json` version to `script.json` before bundling, keeping package metadata aligned with release metadata.
- Build output formatting is now integrated into the build step: the primary generated bundle is formatted once with Prettier, then copied into the versioned release folder.
- Watch-mode rebuilds now use the same post-build formatting and versioned-copy behavior for consistent generated artifacts.

## [1.0.0] - 2026-04-30

### Added

- Initial release of Condition Tracker with token-focused condition and custom-effect tracking for Roll20 Turn Tracker.
- Guided GM workflows: interactive wizard (`--prompt`), multi-target wizard (`--multi-target`), and menu-driven controls for apply/remove/help/config.
- Rich effect modeling: standard conditions plus custom effect types (Spell, Ability, Advantage, Disadvantage, Other) with duplicate prevention and per-target tracking.
- Turn-order integration: stable custom rows, grouped source-based rows for advantage/disadvantage, tracked durations (until removed, end-of-turn anchors, numeric rounds), and efficient row insertion/update handling.
- Automatic lifecycle cleanup: expiry-based removal, zero-HP cleanup prompts/actions, proactive token-deletion pruning (`destroy:graphic`), and manual reconciliation for orphaned/stale entries.
- Marker system: configurable per-condition marker mapping with safe marker application/removal logic that avoids removing markers still required by other active conditions.
- GM tooling: auto-installed `ConditionTrackerWizard` and `ConditionTrackerMultiTarget` macros, plus reinstall support for macros and localized handout content.
- Internationalization support: localized chat/wizard/help/handout content for Roll20 account languages: `af`, `ca`, `zh-TW`, `cs`, `da`, `nl`, `en-US`, `fi`, `fr`, `de`, `el`, `he`, `hu`, `it`, `ja`, `ko`, `pl`, `pt-PT`, `pt-BR`, `ru`, `es`, `sv`, `tr`, and `uk`.
- Locale aliases for common two-letter input: `en` resolves to `en-US`, `zh` resolves to `zh-TW`, and `pt` resolves to `pt-PT`.
- Hebrew right-to-left rendering for chat cards, help tables, and the generated handout.
- Available-translations reference in chat help, invalid-locale warnings, and the generated handout, including accessible flag images and localized language names where available.
- Configuration surface: GM options for marker usage, icon mode, subject prompt bypass, health bar monitoring, marker overrides, and language.
- Performance-focused foundations: precomputed condition-anchor lookups and batch turn-row cleanup passes to reduce repeated rescans in larger combats.
- Developer-ready modular architecture (`src/`) with Rollup build pipeline and generated release artifacts.

[1.3.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/ConditionTracker/1.3.0
[1.2.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/ConditionTracker/1.2.0
[1.1.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/ConditionTracker/1.1.0
[1.0.0]: https://github.com/Roll20/roll20-api-scripts/tree/master/ConditionTracker/1.0.0
