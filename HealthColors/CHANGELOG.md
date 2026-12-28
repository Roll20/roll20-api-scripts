# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Dates for 1.2.0 to 1.6.1 are the dates of the commits that added each version to the Roll20 Mod repository.

## [2.6.2] - Unreleased

### Fixed

- **Auto** and **Auto Border** keep the ring square on square tokens. Mods can't see the shape of a token's artwork, so set Aura 1 to Square once in the token's Roll20 settings. Before, Auto changed it back to Circle. Tokens you haven't set to Square look the same as before.
- The README and Help handout no longer say that Square needs a bigger radius. It draws a thin ring at the default 0.35, like Circle.

## [2.6.1] - 2026-12-23

### Changed

- `!aura off` takes HealthColors' aura or tint off every token, and `!aura on` puts the health colours back straight away. Before, turning it off left the last colours on every token.
- **Refresh All** (`!aura forceall`) while HealthColors is off takes its colours off every token. Before, it did nothing.

### Fixed

- In aura mode, HealthColors no longer clears the token tint. Before, it set the tint to transparent each time it drew Aura 1 and whenever the tint changed, so a tint from the GM, TokenMod or a Condition Tracker trigger vanished at once. Switching from tint mode to aura mode still clears the tint HealthColors had set.

## [2.6.0] - 2026-12-13

HealthColors gets the house look shared by MidNiteShadow7's Mods, speaks 24 languages, gains an optional ready message and fixes fourteen bugs, most of them long-standing.

### Added

- **24 languages.** The menu, every message and the Help handout can be shown in Afrikaans, Catalan, Chinese (Traditional), Czech, Danish, Dutch, English, Finnish, French, German, Greek, Hebrew, Hungarian, Italian, Japanese, Korean, Polish, Portuguese (Portugal and Brazil), Russian, Spanish, Swedish, Turkish or Ukrainian. Choose with the new **Language** row in the menu, `!aura set language <code>`, the One-Click **Language** option, or the code buttons in the Help handout's new **Languages** table.
- **`!aura set <setting> <value>`** changes one setting by its One-Click option name, with the same checks as the One-Click dialog (for example `!aura set language fr` or `!aura set showReadyMessage on`).
- **A welcome card on first start** with Menu, Refresh All, Help and Update Selected buttons. After that, a short **ready card** (Menu, Help, Refresh All and **Hide at load**) appears at each sandbox start only when the new **showReadyMessage** setting is on (off by default; menu row **Ready message at load**, One-Click checkbox).
- The Help handout has **Languages** and **Credits** sections, and shows the language and ready-message settings under Current settings.
- A Node test harness that loads the built script into a stubbed Roll20 sandbox (`npm test`), and the GMEyesOnly build layout: the script is now built from `src/` modules with Rollup (`npm run build`), with `set-version`, `watch`, `format`, `sync-locales` and `regenerate-locales` scripts.

### Changed

- **House look.** Chat messages, the GM menu, the `!aura settings` snapshot and the Help handout use the dark slate style shared by MidNiteShadow7's Mods, with the HealthColors icon on every card header and as the handout's journal avatar. Every message and the handout set their own background and text colour, so they read the same in Roll20's light and dark themes. Short status messages are one-line boxes; warnings and errors are amber and red boxes.
- **Buttons line up.** In the menu every button has the same width and right edge, and a long value wraps inside its button instead of widening it or being cut short. Button grids have equal columns, and every button in a card is as tall as the one with the longest label. The Heal/Hurt buttons in `!aura listfx`, the Dying/Stable buttons in `!aura deathsaves markers` and the language buttons in the Help handout line up from row to row. The death-save tools (Sync Selected, Markers) are a full-width pair under their label.
- The old "Script Ready" whisper at every start is replaced by the welcome card and the optional ready card. The API console start-up line is unchanged.
- Existing Help handouts get the journal icon at start-up.
- A player who is not a GM is told so in a red box whispered to their own name.

### Fixed

- **Above max HP the colour is blue again.** Since 2.0.0 the health percentage was capped at 100 before choosing the colour, so temporary HP showed the healthy colour instead of the documented blue (a regression from 1.7.1).
- **An unticked One-Click checkbox now turns its setting off.** Roll20 sends an unticked checkbox as an empty string, which HealthColors skipped, so a checkbox could never be turned off from the One-Click dialog once it had been on.
- **Only `!aura` itself is answered.** Commands that merely started with `!aura` (such as `!auras` or `!aurafoo`) were taken as `!aura`.
- **The "you must be a GM" reply reaches the player.** It was whispered to an unquoted display name, which failed for names with spaces.
- **A death-sound list with spaces after the commas works.** `Thud, Bang` looked for a track called " Bang".
- **`HealthColors.update(token)` without a previous snapshot no longer throws.**
- **Chat input echoed back to the GM is escaped**, so a value such as `@{selected|hp}` in `!aura bar`, a death-save field list, a marker tag or the `attrs` filter is shown instead of being run.
- **Hebrew reads from right to left in chat.** Cards, messages, warnings and errors had no text direction, so sentences mixing Hebrew with numbers or English came out in the wrong order. Labels now sit on the right with their buttons on the left, and commands in the text stay left to right, in chat and in the Help handout.
- **`!aura set` refuses a bad value.** It kept the old value but replied as if the new one had been set (`!aura set auraBar bar9` said "auraBar is now bar1"). It now says the value cannot be used, lists the values there are and says what the setting still is. An unknown palette in `!aura palette` is refused the same way.
- **JavaScript's built-in names are refused as palettes and death-save fields.** `!aura palette constructor` or `!aura deathsaves success constructor` was accepted, and then stopped the script at the next HP change or death-save check. A name like that already saved no longer does any harm.
- **A radius can be typed with a decimal comma.** `!aura size 0,35` set a radius of 0; it now means 0.35, as the Help handout writes it in many languages.
- **Short commands refuse a bad value too.** `!aura size -3`, `!aura opacity 0`, `!aura a1shape triangle`, `!aura a1tint red`, `!aura perc 150 50`, `!aura gmpc maybe` and the like kept the setting without a word (and some announced a token update). They now say what was wrong, what can be used and what the setting still is, as `!aura set` does.
- **A language HealthColors does not have is refused.** `!aura set language klingon` kept the language but replied as if it had been set; it now says the language is unknown and lists the codes to choose from. Names built into JavaScript, such as `constructor`, are refused too; they were taken as languages.
- **An unknown `!aura` option says so** instead of announcing a token update, changing nothing and showing the menu.

## [2.5.0] - 2026-11-04

HealthColors and DeathTracker share one choice of who handles death saves, health colours and hurt and heal effects.

### Added

- **Who handles what, shared with DeathTracker.** HealthColors and DeathTracker 1.0 or later can both do three things: track death saves with the dying, stable and dead markers, colour tokens by health, and play hurt and heal effects. A new **Who handles what** section at the top of the `!aura` menu, and `!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>`, choose which Mod does each, or neither. The choice is stored once (`state.ModOwners`) and DeathTracker's settings show and change the same values, so the two Mods always agree; changing it in either refreshes both Mods' tokens.
- At first, with DeathTracker installed, DeathTracker handles death saves and HealthColors the colours and effects. Without DeathTracker, HealthColors handles all three. DeathTracker 0.1 is not affected.
- When HealthColors does not handle death saves it adds no dead (Red X), dying or stable marker of its own and its Death Save Integration stays idle (no field watching, no polling; `!aura deathsaves sync` says who handles them). When it does not handle colours it adds no aura or tint and takes its own off; when it does not handle effects it plays no heal or hurt FX. The death sound and nameplates are always HealthColors'.
- The GM menu, the help handout (command table and the DeathTracker integration, marked _detected_ or _not installed_) and the startup log show who handles what. The public API gains `HealthColors.ownersChanged()`, which DeathTracker calls after a change.

## [2.4.0] - 2026-10-25

All six Roll20 aura shapes, aura opacity and a player lock, a redesigned GM menu and a GM-only Help handout.

### Added

- **All six Roll20 aura shapes** — Roll20's September 2026 update added Hex, Circle Border, Square Border and Hex Border auras alongside Circle and Square. `!aura a1shape` (and the GM menu prompt) now offers all six, plus three HealthColors choices: **Auto** (Hex on hex-grid pages once the radius is at least one grid cell, Circle otherwise — Roll20 draws hex auras in whole cells, so a smaller radius would be invisible), **Auto Border** (the outline versions) and **Keep** (never change a token's shape). Two-word shapes can be typed with or without the space or with `-`/`_` (`Circle Border`, `circleborder`, `circle-border`).
- `!aura opacity <1-100>` (menu: **Aura 1 Opacity %**) makes the Aura 1 health ring see-through by adding an alpha channel to its colour (e.g. `#ffff0080` at 50 %). Default `100` keeps the existing solid ring.
- `!aura lock` (menu: **Lock Aura 1 (players)**, default on) turns off the token's _players can edit Aura 1_ option while HealthColors manages the ring, so controlling players can't change it by accident.
- The health bar can now be **bar 4** (`!aura bar 4`, One-Click `auraBar` = `bar4`) for games that set _Maximum Token Bubbles/Bars_ to 4.
- One-Click options `auraOpacity` and `auraLockPlayers`; `Aura1Shape` and `Aura2Shape` list the new shapes.
- **Redesigned GM menu** (`!aura`): an action bar with **Update Selected** (`!aura update`), **Refresh All** and **Post Settings**; settings grouped into titled sections (General, Tracking & markers, Nameplates as a GM/Players × PCs/NPCs grid, Aura 1 ring, Effects & sound, Death Save Integration, Reference values); aligned label/control rows; dark text on a light background instead of white-on-gradient; colour swatches on colour settings; long death-save field lists summarised ("3 fields") with the full list as a tooltip; and a footer with Open Help / Rebuild Help. The `!aura settings` snapshot is built from the same code, so it always matches the menu.
- **Help handout** — a GM-only **HealthColors — Help & Reference** handout is created in the Journal. It has a command list (from the same list the script uses), aura shapes & appearance, colour palettes with swatches, an attribute reference (`USECOLOR`/`USEBLOOD`/`USEHEAL`), optional integrations (Death Save Integration, TokenMod, attribute scripts, One-Click options, the script API), tips & troubleshooting and a **Current settings** table. It is rebuilt each time the script loads and after every setting change. `!aura handout` rebuilds it on demand, and a new **Help** row in the GM menu has **Open Handout** and **Rebuild** buttons. Its colours read in both Roll20 light and dark mode.

### Changed

- **The Aura 1 shape setting is now applied to tokens.** Before 2.4.0 it was only shown in the menu. In aura mode HealthColors now writes the token's `aura1_options` (Roll20 keeps `aura1_square` in sync). New installs default to **Auto**.
- **Upgrade migration:** an existing game whose Aura 1 Shape is still the old default `Circle` is switched to `Keep` on first load, so upgrading never reshapes auras set by hand. Any other stored shape was a deliberate choice and is now applied.
- Switching to tint mode releases Aura 1: the ring is cleared, its shape returns to Roll20's default Circle (unless Shape is `Keep`) and players can edit it again.
- Changing the Aura 1 radius, shape, opacity or player lock now refreshes every token straight away instead of waiting for the next HP change.
- Aura 1 Color and the Aura 2 Radius/Shape/Color rows are now labelled **Reference values (not applied to tokens)** in the menu, settings snapshot, README and One-Click descriptions. Aura 2 Shape accepts any of the six Roll20 shapes.
- README: new **Help Handout**, **Attribute Reference** (now including `USECOLOR`) and **Optional Integrations** sections (Death Save Integration moved under it, plus TokenMod, attribute scripts, One-Click and the script API); the palette list is now a table with hex values, and Tips & Troubleshooting covers the 2.4.0 changes.
- Aura radii are labelled in page units rather than feet, since Roll20 measures auras in the page's own units.
- `script.json` declares the extra properties now used: `graphic.aura1_options`, `graphic.aura1_square`, `graphic.playersedit_aura1`, `graphic.bar4_*` and `page.grid_type`.

### Fixed

- **Restored the SmartAoE integration** that was dropped in the v2.0.0 rewrite. HealthColors 1.7.1 registered with `SmartAoE.ObserveTokenChange`; v2 only kept TokenMod's hook, so area damage or healing applied by SmartAoE (which Roll20 does not report as a token change) left health colours and dead markers stale. HealthColors now hooks into SmartAoE when it is installed, logs which scripts it observes at startup, and the help handout shows whether TokenMod and SmartAoE are detected.
- **SmartAoE's 0 HP marker takes precedence** (including `--instant` AoEs, via SmartAoE 1.0.0's `ZeroHPMarkers()`; found in live testing that instant AoEs are deleted before their damage lands): when a token at 0 HP carries the `zeroHPmarker` of a SmartAoE AoE, HealthColors adds no dead marker (the death sound still plays) and, with Death Save Integration, no dying marker; stable/dead death-save results still show. HealthColors never removes SmartAoE's marker. The rule is off when SmartAoE isn't installed.
- `!aura update` with nothing selected (or with a drawing selected) no longer throws an error; it whispers a reminder to select a token, and lists the tokens it updated.
- Fixed TokenMod changes being processed twice (double FX) after `!aura reset`: the observer was registered again each time the install check ran. Observers are now registered once per sandbox start.
- Fixed the health aura or tint being lost after the token settings dialog is saved. Saving the dialog can overwrite an aura HealthColors applied while it was open; because HP, size and bar linkage hadn't changed, the token was skipped. Changes to the Aura 1 radius, colour, shape (`aura1_options` / `aura1_square`) and visibility, or the tint, now make HealthColors re-apply its colour.

## [2.3.0] - 2026-10-06

Heal and hurt effects can be any built-in or custom effect, and every setting can be set in the One-Click install dialog.

### Added

- **Selectable heal/hurt effects** — `!aura heal <effect>` and `!aura hurt <effect>` now accept a Roll20 built-in effect name (e.g. `glow-holy`, `explode-blood`, `splatter-blood`) or a custom FX name/id from the campaign's Effects menu, as well as the existing 6-digit hex colour. `!aura heal default` / `!aura hurt default` restore the shipped colours. ([#5](https://github.com/steverobertsuk/roll20-api-scripts/issues/5))
- Added `!aura listfx` (and a **List FX** button in the GM menu) that lists the campaign's custom FX with their ids and one-click **Heal** / **Hurt** set buttons, plus a reference of the built-in `<type>-<colour>` effect names — restoring the `LISTFX` helper from the 1.7.1 forum build.
- Added a per-character `USEHEAL` attribute mirroring `USEBLOOD`: `DEFAULT` (use the global setting), `OFF`/`NO` (no heal FX for that character), a hex colour, or a comma-separated list of built-in and/or custom effect names.
- The GM menu and `!aura settings` snapshot now show the chosen heal/hurt effect (colour swatch for hex values, the effect name otherwise).
- **One-Click install options** — every setting (bar, aura/tint, palette, thresholds, PC/NPC toggles, nameplates, aura display values, FX, death sound, Death Save Integration) can now be set from the Roll20 One-Click install dialog via `useroptions`. Options are applied on first install and whenever the dialog is saved again (tracked in `state.HealthColors.globalconfigCache.lastsaved`), so in-game `!aura` changes are not overwritten on every restart. `!aura reset` / `!aura reset-all` return to the One-Click values.
- `script.json` now declares the objects and properties the script reads and writes at property level (`graphic.*`, `character.*`, `attribute.*`, `custfx.*`, `jukeboxtrack.*`, `Campaign.token_markers`).

### Changed

- `USEBLOOD` now accepts Roll20 built-in effect names alongside custom FX names and hex colours. `OFF`/`NO` keep their long-standing meaning of disabling all HealthColors FX for that character and are now matched case-insensitively.
- Unknown effect names given to `!aura heal` / `!aura hurt` are rejected with a GM warning instead of being silently ignored, and the previous setting is kept.
- A configured custom FX that no longer exists (global setting or character attribute) now whispers the GM once per setting change rather than on every HP change; the API log still records every fallback. The warning names the setting or attribute to fix.
- Built-in effects are spawned by name with Roll20's own renderer, so they play at Roll20's fixed size and are not scaled by token size or damage amount. Custom FX and colour bursts keep the existing scaling.
- Updated the Death Save Integration sandbox guidance for Roll20's September 2026 rename: "Experimental" is now **Mod Script Sandbox v1.5** and "Default" is **v1.0**. The script now reads the running version from `Campaign().sandboxVersion`, logs it at startup, reports it in `!aura deathsaves debug`, and only shows the Beacon sheet note in the GM menu and the one-time GM whisper when the game is on v1.0 (or the version cannot be determined).

### Fixed

- Fixed newly placed tokens staying uncoloured until a setting was toggled (reported on the Roll20 forum with the 5e Shaped sheet, where HP max is calculated by the sheet after the token exists). A token change that only altered the health bar's max, its attribute link, or the token's character was treated as "nothing relevant changed" and skipped, and the `change:attribute` listener ignored changes to an attribute's max. Both paths now re-evaluate the token (silently, with no FX) so the aura or tint appears as soon as the bar becomes usable.

## [2.2.1] - 2026-07-03

Death Save Integration works with D&D 2024 (Beacon) sheets and gains sync and debug tools.

### Added

- Added `!aura deathsaves sync` to force an immediate death-save marker reconciliation for selected PCs after imports, sheet changes, or missed updates.
- Added a one-time GM warning when a watched PC's death saves are not stored as legacy attributes. This calls out the Experimental (Jumpgate) sandbox requirement for live Beacon/D&D 2024 death-save reads and explains the failure mode on the Default sandbox.
- Expanded `!aura deathsaves debug` so it now reports resolved watched-field values, sheet-item API availability, the selected character's legacy-attribute count, how many watched fields are stored as legacy attributes, and a Beacon/sandbox compatibility warning when none are.
- Documented the Experimental (Jumpgate) sandbox requirement for Beacon/D&D 2024 death-save syncing in the README, including the known silently-reverting Roll20 dropdown issue.

### Changed

- Refined the Death Save Integration introduced in 2.2.0 so watch, sync, and debug flows now use alias-aware field resolution (`succ`/`success`, `fail`/`failure`) before evaluating marker state, improving compatibility across sheet variants without changing the GM-facing configuration model.
- Added a lightweight 3-second polling pass for downed PCs so death-save markers stay current even on sheets that do not emit usable legacy `change:attribute` events.
- Updated the fallback resolver to prefer Jumpgate `getSheetItem` reads for non-legacy death-save fields, while retaining the chat-parser probe only as a legacy-sandbox fallback.

### Fixed

- Fixed D&D 2024 / Beacon death-save syncing when equivalent sheet field names differ from the configured defaults by resolving configured watches through alias-aware lookups and probing only the still-unresolved aliases.
- Fixed repeated Roll20 parser errors from fallback death-save probes by removing character-id references (`@{<id>|attr}`) and using safe character-name probes instead.
- Fixed repeated startup and sync errors caused by asking Roll20 for death-save field names the current game sheet does not define. The resolver now keeps a persisted game-wide field-name status cache (`state.HealthColors.dsFieldStatus`) so proven-good names are reused, rejected names are not retried, and the cache is cleared automatically when the GM reconfigures death-save fields or manually resyncs after a sheet change.

## [2.2.0] - 2026-06-29

Optional Death Save Integration shows dying, stable and dead markers for player characters at 0 HP. ([Milestone](https://github.com/steverobertsuk/roll20-api-scripts/milestone/8))

### Added

- **Death Save Integration** (Optional) — an off-by-default feature that distinguishes **dying** (configurable marker, default `skull`), **stable** (green marker, 3 successes), and **dead** (Red X, 3 failures) for player characters at 0 HP. NPCs are unaffected and keep the standard dead Red X.
  - Automatic death-save tracking for supported sheets, so a checked or updated death-save value updates the token marker without any macro or manual refresh.
  - Death Save Integration now appears in both the interactive `!aura` GM menu and the read-only `!aura settings` snapshot, with `!aura deathsaves` commands for enabling, watching, and configuring markers.
  - Marker validation now warns the GM when the configured dying or stable marker tag does not exist in the current campaign.

### Fixed

- Upgrading from the interim PC dying marker build now preserves existing dying-marker settings.

## [2.1.4] - 2026-06-15

HP changed by other scripts through the linked attribute now updates colours, and the 1.7.1 API names are back. ([Milestone](https://github.com/steverobertsuk/roll20-api-scripts/milestone/7))

### Fixed

- Fixed HealthColors not responding when HP is changed by an external script (e.g. AlterBars) that modifies the character attribute linked to a token bar rather than the token bar directly. Roll20 fires `change:graphic` too late in this path — `prev.bar1_value` already reflects the new value, so the early-return guard blocked every update. Added a dedicated `change:attribute` listener (`registerAttributeListener`) that fires reliably with genuine old/new values, verifies the token's bar is actually linked to the changed attribute, constructs a correct `fakePrev`, and calls `handleToken` with the real delta so aura/tint and dead-status update correctly.
- Fixed duplicate particle FX spawning when both the `change:attribute` and `change:graphic` listeners fire for the same HP change. The `recentAttrFires` Set tracks tokens recently handled by the attribute listener; the `change:graphic` wrapper (`handleTokenChange`) passes `update='YES'` for those tokens to suppress the redundant FX, and the marker is cleared after a 250 ms deduplication window.
- Fixed TokenMod's observer receiving the raw `handleToken` instead of `handleTokenChange`, causing TokenMod-triggered HP changes to bypass FX deduplication entirely.
- Fixed a race condition in `applyAttrHpChange` where two rapid HP changes within the 50 ms propagation window could cause the first timeout to overwrite the bar value already set by the second change. At timeout fire time the live bar value is now compared three ways: if it matches `newVal` Roll20 already propagated it (skip the set); if it matches neither `oldVal` nor `newVal` a concurrent change has landed (bail entirely); only if it still equals `oldVal` is the bar written.
- Fixed `add:graphic` handler: corrected from `change:graphic` to `add:graphic` in `registerEventHandlers` and added a null guard so the delayed token lookup safely handles tokens deleted before the 400 ms fires.
- Restored legacy public API aliases from v1.7.1 while keeping v2 camelCase exports. `HealthColors` now exposes both: `gmWhisper`/`GMW`, `update`/`Update`, `checkInstall`/`CheckInstall`, and `registerEventHandlers`/`RegisterEventHandlers`.
- Improved compatibility with AlterBars/PowerCards macro-driven HP updates that call `HealthColors.Update(Target, Previous)` using external token snapshots.
- Hardened previous-value handling for external updates by tolerating both object-style (`prev[bar + '_value']`) and Roll20 getter-style (`prev.get(bar + '_value')`) lookups, and by safely proceeding with tint/aura, name visibility, and dead-marker updates when previous HP is missing or invalid.
- Updated FX/death-comparison gating so missing/invalid previous HP no longer aborts visual health updates; only delta-based FX/death transition comparisons are skipped when no reliable previous value is available.

### Changed

- Bootstrap/public export cleanup: introduced a single `publicApi` object for `HealthColors`, assigned it to `globalThis.HealthColors`, and returned it from the module IIFE so exported aliases and ready-time initialization stay in one canonical place.
- Extracted four input-normalization helpers (`normalizePercent`, `normalizePositiveNumber`, `normalizeYesNoOff`, `normalizeTrackName`) and applied them throughout `handleInput`, replacing ad-hoc inline validation with consistent, tested helpers.
- JSDoc corrections: `applyDeadStatus.prevValue` type widened to `{number|string}`; `toggleBtn` and `boolPill` background-color descriptions corrected from green/red to blue/red (the true/false button background is `#6FAEC7`, not green); `registerEventHandlers` bullet list updated to name `handleTokenChange` and `add:graphic` correctly.

## [2.1.3] - 2026-05-22

Blank USEBLOOD values and invalid `!aura` settings are handled safely. ([Milestone](https://github.com/steverobertsuk/roll20-api-scripts/milestone/6))

### Fixed

- Fixed HealthColors treating an empty or whitespace-only `USEBLOOD` value as a custom FX name. The script now trims and validates the attribute before FX lookup, so fetched/imported characters with a blank override fall back to the default hurt FX instead of whispering a missing custom FX warning.
- Hardened `!aura` setting validation for the remaining editable values. Percentage thresholds now reject invalid input, heal/hurt colors require valid hex values, yes/no/off settings are normalized, and blank death sound names no longer overwrite the previous value.

## [2.1.2] - 2026-05-17

Tint mode no longer wipes a hand-placed Aura 1, and switching modes refreshes every token cleanly. ([Milestone](https://github.com/steverobertsuk/roll20-api-scripts/milestone/5))

### Fixed

- Fixed Aura 1 being reset to transparent/zero radius in tint mode when a token's HP changed. `clearAuras` was unconditionally zeroing `aura1_color` and `aura1_radius` even though HealthColors never writes to Aura 1 in tint mode, causing any manually-placed Aura 1 to be wiped on every health update. Aura 1 is now left untouched when tint mode is active. ([#17](https://github.com/steverobertsuk/roll20-api-scripts/issues/17))
- Fixed incomplete token refresh when toggling between aura and tint modes. The previous approach ran a separate aura1 cleanup pass followed by the async drain queue, which could interleave with the `change:graphic` events the cleanup itself triggered. Replaced with a single `modeSwitch` drain queue that clears aura1 and re-evaluates each token in one atomic step per token, ensuring all tokens transition cleanly in both directions.

## [2.1.1] - 2026-05-07

Fixes to the aura threshold, the settings menu and missing custom effects; 1.7.1 is added as a previous version. ([Milestone](https://github.com/steverobertsuk/roll20-api-scripts/milestone/1))

### Added

- Added version 1.7.1 (sourced from the Roll20 forums, never previously submitted to the GitHub repository) so it appears as a selectable previous version in the Roll20 Mod Script Console.

### Fixed

- Fixed aura visibility threshold (`Percentage PC/NPC`): tokens at or above the configured HP threshold were incorrectly shown a green default aura instead of having the aura hidden. Changed comparison from `>=` to `>` and replaced `applyDefaultAura()` with `clearAuras()` in the above-threshold branch so the aura correctly disappears when a token's HP is not below the threshold. Also added a guard so a threshold of `0` clears the aura rather than treating it as "always show". ([#1](https://github.com/steverobertsuk/roll20-api-scripts/issues/1))
- Fixed `!aura` settings menu after a change: clicking a button and submitting the dialog caused a non-interactive read-only panel (using `<span>` pills) to appear in public chat instead of re-displaying the interactive GM-whispered menu. Root cause was `handleInput` calling `showSettingsInGameChat()` on every setting change instead of `showMenu()`. The interactive GM menu is now always shown after a change; the read-only public snapshot remains available via the explicit `!aura settings` command. ([#3](https://github.com/steverobertsuk/roll20-api-scripts/issues/3), [#4](https://github.com/steverobertsuk/roll20-api-scripts/issues/4))
- Fixed `!aura perc` not refreshing tokens already on the map: changing the HP threshold now immediately re-evaluates all existing tokens via `menuForceUpdate()`, so tokens that were visible under the old threshold are correctly cleared (or revealed) without requiring a token move.
- Fixed "No FX with name" GM whisper appearing repeatedly when a character's `USEBLOOD` attribute is set to a custom custfx name that no longer exists in the campaign (e.g. after a campaign reset or character import). The error message now identifies the character by name so the GM knows which `USEBLOOD` attribute to correct. The script also falls back to `-DefaultHurt` so a visual effect still plays instead of silently doing nothing. ([#2](https://github.com/steverobertsuk/roll20-api-scripts/issues/2))

### Changed

- Removed orphaned `applyDefaultAura` function — it was superseded by `clearAuras()` in the threshold fix but never deleted.
- Removed unused `changedSetting` variable from `handleInput` — it was assigned in ~20 places but never read, as `showMenu()` was always called unconditionally at the end of the function.
- Token refresh progress messages updated: sender changed from a hardcoded string to `SCRIPT_NAME`; text changed from `"Fixing N Tokens"` / `"Finished Fixing Tokens"` to `"Refreshing N Tokens"` / `"Finished Refreshing Tokens"`.
- `handleInput` command dispatch refactored — 27 switch cases reduced to 5 dispatch-table lookups (`TOGGLES`, `STRINGS`, `FLOATS`, `SHAPES`, `HEXES`) plus a 13-case switch for commands with unique behaviour, removing ~100 lines of repetitive boilerplate.
- `showSettingsInGameChat` refactored to reduce cognitive complexity: extracted `boolPill` and `namePill` module-level helpers (read-only counterparts to the existing `toggleBtn`/`nameBtn`), replacing 8 repeated inline ternary expressions and an inline `pickNameStyle` closure.
- JSDoc corrections: removed stale `@param [update]` from `applyAuraAndDead` (parameter was removed in an earlier refactor); corrected `spawnDefaultFxById` description which falsely claimed to tighten particle profile settings; corrected `boolPill` description (background colour, not text colour); corrected `registerEventHandlers` listing `change:token` instead of `change:graphic`; documented the missing British/American colour-key variants on `FX_PARAM_DEFAULTS`; removed stale `pColor` return-type entry from `resolveTypeConfig`.

## [2.1.0] - 2026-05-01

Colour palettes, including one for colour-blind players.

### Added

- Added a palette system for health colors with `default` and `colorblind` options.
- Added `!aura palette ?{Palette|default|colorblind}` command and matching menu control (palette switching forces existing tokens to refresh immediately).

### Changed

- Switched health color mapping from a fixed red/green calculation to palette-based low/mid/high interpolation.
- Added an explicit `dead` color stop to each palette and mapped exactly 0% HP to black (`#000000`).
- Updated default `AuraSize` from `0.7` to `0.35` and aligned docs/menu wording to describe radius in feet from token edge.
- Updated menu/settings output to include the active palette.

### Fixed

- Fixed dead-state visuals at 0 HP so dead color behavior remains consistent.
- Fixed missed updates when tokens are resized by treating width/height changes as a visual refresh trigger.

## [2.0.1] - 2026-04-20

Tokens below 0 HP are marked dead and coloured consistently.

### Fixed

- Corrected behavior for tokens with health below zero to ensure the "dead" marker is applied consistently.
- Clamped negative health values to zero for accurate color mapping and consistent visual feedback.
- Refactored `applyAuraAndDead` to separate dead-marker logic from aura updates, ensuring proper handling of edge cases.

### Changed

- Updated `percentToHex` to normalize input values, preventing invalid color calculations.
- Improved code readability and maintainability by restructuring health percentage calculations.

## [2.0.0] - 2026-04-08

Major modernization and stability refactor of the entire script, consolidating performance improvements, critical bug fixes, and new user control features. This version represents a complete overhaul from the v1.6.x series.

### Added

- **Respect Manual Overrides** — the script now only updates visual properties (Aura 1) when a token's internal health bar actually changes. This allows for manual customization of colors, radii, and shapes via the token settings dialog without script interference during movement.
- **Persistent Default Auras** — tokens at 100% health now default to a clean **Green** Aura 1 (at the configured `AuraSize`) to indicate stability.
- **JSDoc Documentation** — every function is now fully documented with parameter types, return values, and behavioral descriptions to improve maintainability.
- **Centralized Configuration** — all default state values, FX definitions, and internal parameters are now managed via unified constants.
- **FX Recovery Commands** — added `!aura reset-fx` (rebuild default heal/hurt custom FX objects) and `!aura reset-all` (restore all settings to defaults + rebuild default FX + force update).
- **Public Settings Snapshot** — added `!aura settings` to post a read-only settings panel to game chat on demand.
- **Aura Detail Commands** — added `!aura a1shape`, `!aura a1tint`, `!aura a2size`, `!aura a2shape`, and `!aura a2tint` to adjust displayed Aura 1/Aura 2 detail values from chat.

### Changed

- **`_` (Underscore) dependency** — no longer required.
- **`buttonColor` function** — legacy function completely removed after
  verifying no external or internal dependencies; superseded by `nameBtn`.
- **Tautological FX condition** `(UseBlood !== "OFF" || UseBlood !== "NO")`.
- **`!aura on/off` semantics** — now explicitly sets global enabled state instead of toggling on `on`.
- **Schema version** — bumped to `1.1.0` to reflect incremental state/data migration changes in the v2.0.0 line.

### Fixed

- Consistent casing for `checkInstall` and `handleToken` throughout.
- Initialization of `OneOff` state key to prevent `undefined` collisions.
- Corrected logic in `playDeath` to ensure jukebox tracks are properly stopped before restarting.
- Page scale calculation and aura radius math standardized for better precision.
- Heal and hurt FX color assignment now resolves `startColour`/`startColor` and `endColour`/`endColor` consistently, preventing gray/white fallback artifacts.
- Default heal/hurt FX random color channels are explicitly neutralized during spawn preparation to preserve configured color fidelity.
- Added a fallback spawn path that updates and triggers default custom FX by id (`spawnFx`) when definition-based spawning renders colors inconsistently.
- Tuned default heal/hurt particle profile values for clearer saturation and reduced washed-out appearance in experimental sandboxes.
- `!aura bar` now validates `1|2|3`, whispers confirmation on change, and immediately runs a full sync to apply the new bar selection.
- Tokens with no `max` value on the configured bar now have aura/tint cleared, preventing stale health indicators.
- Configuration output now explicitly includes Aura 2 detail rows in both the GM menu and public settings snapshot.
- Prevented duplicate settings output: setting-changing commands re-display the GM menu instead of posting to both GM and public chat.
- Aura 2 output values are now sourced from state-backed defaults (`Aura2Size`, `Aura2Shape`, `Aura2Color`) instead of hardcoded labels.
- Added Aura 1 Shape/Tint rows to settings output and backed them with default state values (`Aura1Shape`, `Aura1Color`).
- Default heal/hurt custom FX definitions are now synchronized proactively on install/reset and when FX colors change, preventing delayed/stale visual updates after color edits or token lifecycle events.

## [1.7.1] - 2025-02-16

Surok's forum edit: a List FX menu and simpler heal and hurt effects.

> **Note:** This version was sourced from a [Roll20 forum post](https://app.roll20.net/forum/permalink/12236299/) by [Surok](https://app.roll20.net/users/335573). It was never submitted to the Roll20 GitHub API scripts repository.

### Added

- Added `LISTFX` command/button that displays a graphical menu listing custom FX objects with their IDs.

### Changed

- Updated FX effects: damage/healing FX now use the simpler DeathTracker approach — damage uses the `HurtFX` type (default `splatter-blood`) and healing uses the `HealFX` type (default `glow-holy`).

## [1.6.1] - 2020-08-24

Maintenance release.

### Fixed

- Bug fixes and minor state schema updates.

## [1.6.0] - 2019-02-19

Per-character hurt effects.

### Added

- Added per-character `USEBLOOD` attribute support for custom FX colours and named custom FX overrides.

## [1.5.1] - 2017-04-13

Per-character opt-out from health colours.

### Added

- Added `USECOLOR` per-character attribute to disable aura/tint on individual tokens.

## [1.4.1] - 2017-03-21

Heal effects.

### Added

- Added heal FX support (`-DefaultHeal` custom FX, `HealFX` colour setting).

## [1.3.2] - 2017-03-11

Aura size and one-off tokens.

### Added

- Aura size setting (`AuraSize`) and `OneOff` mode added.

## [1.3.1] - 2017-03-08

A death sound.

### Added

- Death sound FX (`auraDeadFX`) introduced.

## [1.3.0] - 2017-03-08

Separate PC and NPC settings.

### Added

- NPC/PC split for dead marker and aura percentage threshold.

## [1.2.0] - 2017-02-27

First public release.

### Added

- Initial public release. Basic red-to-green aura/tint health indicator with GM menu via `!aura`.
