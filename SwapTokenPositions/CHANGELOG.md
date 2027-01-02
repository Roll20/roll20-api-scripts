# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/2.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.2.0] - 2027-01-02

SwapTokenPositions stops whispering a ready card at every start, and gets the house look shared by MidNiteShadow7's Mods: a menu, handouts, 24 languages and matching cards. Every 2.1.0 command still works, and saved settings are kept.

### Added

- **Menu** (`--menu`) with buttons for a swap, an instant swap and every preset.
- **Settings card** with a button for every setting, and `--set <setting> <value>` to change one.
- **Use a preset** button, and `--set preset <name>`, to save a preset for every swap. They never swap tokens, whatever is selected.
- **Help** and **Command Deck** handouts, rebuilt at each start or with `--rebuild-handouts`.
- **24 languages**, chosen in the settings, on the Mod's page in the API Scripts screen, or from the Help handout. Hebrew reads from right to left.
- **Ready message** setting, **Show the ready message at load** (`showReadyMessage`, off by default).
- The Mod's icon on every chat card, and as the handouts' Journal icon.
- A welcome card, shown once after installing or upgrading.

### Changed

- The Mod says nothing at start-up after its welcome card, unless the ready message is turned on. 2.1.0 whispered "MOD READY" at every start.
- Chat cards use the dark-slate colours shared by MidNiteShadow7's Mods, and short confirmations are a one-line box.
- `--save` works without selecting tokens.

### Fixed

- The options on the Mod's page in the API Scripts screen are used. They were never read. A setting already changed in chat wins over them the first time.
- A time that is not a number, or is below 0, is refused with a message.
- When one token is deleted during a swap, the other goes back to where it started, on its own layer. It stopped part-way, or stayed on the GM layer in a hidden swap.
- Players no longer see the tokens come back in their old places and slide across in a hidden swap, such as the Transporter preset. Hidden tokens now stay hidden for at least 1.2 seconds after they move, so these swaps take about a second longer. A longer wait you set is kept as it is.
- Hidden travel hides the tokens when no effect or wait is set. It was ignored.
- The `SwapTokens` macro is visible to every player. It was visible only to the GM who made it.
- Token and player names holding chat syntax, such as `[[1d6]]`, are shown as written.
- The documentation says when `--swap-delay` waits: after travelling, before the swap.

## [2.1.0] - 2026-05-19 · [Milestone](https://github.com/steverobertsuk/roll20-api-scripts/milestone/4)

### Added

- Explicit token targeting via `--token1 <id|name>` and `--token2 <id|name>` flags.
  - Both flags must be provided together; omitting one produces a clear usage error.
  - Each input resolves by token ID first, then by token name on the active page.
  - Ambiguous name matches (multiple tokens with the same name) are rejected with guidance to use a token ID.
  - Cross-page explicit pairs are rejected the same as cross-page selection pairs.
- `parseFreeStringFlag` parser utility to handle quoted (space-containing) and unquoted string values.
- Explicit token access control via three new GM-only management commands (take effect immediately, no `--save` required):
  - `--token-input-access <gm-only|all-players|selected-users>` — sets who may use `--token1` and `--token2`.
  - `--token-input-users <id|name,...>` — replaces the allow-list with the specified players (resolved by ID then display name).
  - `--token-input-users-remove <id|name,...>` — removes specific players from the allow-list.
  - Default mode is `gm-only`. The GM is always permitted regardless of mode.
  - `--show-settings` now includes `Token Input Access` and (in `selected-users` mode) `Token Input Users`.
- `parseCommaListFlag` parser utility for comma-separated quoted and bare values.

### Changed

- Build process now automatically syncs `package.json` version from `script.json` on each build.
- Build process now auto-increments the trailing build number on pre-release versions (e.g. `2.1.0.beta.0` → `2.1.0.beta.1`) so the version is always up to date after each `npm run build`. Release versions (`major.minor.patch`) are not auto-incremented.
- Versioned archive folder now uses the base semver (`major.minor.patch`) rather than the full pre-release string, so pre-release builds update the same folder in place.

## [2.0.0] - 2026-04-24

### Added

- New staged FX pipeline with explicit origin, travel, and destination phases.
- New FX flags: `--origin-fx`, `--travel-fx`, `--destination-fx`.
- New timing flags: `--origin-time`, `--travel-time`, `--destination-time`, `--swap-delay`, `--destination-delay`.
- New travel visibility flag: `--travel-mode` with values `normal` and `invisible`.
- Preset system with `portal`, `lightning`, `shadow`, `fire`, `magic`, `transport`, and `none`.
- `--instant` flag to force immediate swap.
- Backward-compatibility parsing for legacy flags with deprecation warnings.
- Modular multi-file source structure under `src/`.
- Local build tooling (`rollup`) to generate single-file artifacts for Roll20.
- Build banner metadata in generated output, including build timestamp.
- Explicit same-page validation for selected tokens before swap.
- Delayed pipeline safety checks that cancel gracefully if tokens disappear mid-sequence.

### Changed

- Refactored internal architecture from a monolithic file to source modules with a generated bundle.
- Replaced the v1 mode-centric flow (`--mode` + repeated beam cycle) with a staged pipeline (`origin -> travel -> swap -> destination`) driven by stage FX and timing flags.

### Deprecated

- `--mode` (mapped for compatibility: `beams` -> `--preset lightning`, `transport` -> `--preset transport`)
- `--duration` (replaced by `--swap-delay`)
- `--beam-fx` (replaced by `--travel-fx`)
- `--burst-fx` (replaced by `--destination-fx`)

## [1.0.0] - 2026-04-21

### Added

- Arcane-themed styled messaging for whispers and announcements.
- Persistent state management for GM settings (saves between sessions).
- One-time override support for duration, animation mode, and FX types.
- New `--install-macro` command to automatically create a "SwapTokens" macro.
- "Beams" and "transport" animation modes with customizable beam FX.
- "Transport" animation mode for immediate magical relocation.
- New `none` option for beam and burst FX to allow for silent, instantaneous swaps.
- Strict selection validation with clear feedback on required token counts.
- Silent management commands (Help/Settings) that don't require token selection.
- Improved whisper delivery using reliable player display name resolution.

### Fixed

- None - initial release does not have any reported issues.
