# Condition Tracker Developer Guide

This guide is for contributors who want to edit source files and regenerate the bundled script used by Roll20.

## What You Need

- Node.js 20.x LTS recommended
- npm
- Git
- A code editor

Check your versions:

```bash
node -v
npm -v
git --version
```

## Project Layout

- `src/` is the source of truth for script logic.
- `src/locales/locale/<locale>.js` contains one translation module per supported locale.
- `src/locales/metadata.js` defines supported locale codes, display names, aliases, direction, flag labels, and source file references.
- `ConditionTracker.js` is generated output.
- `<version>/ConditionTracker.js` is generated output for release/version tracking.
- `script.json` controls script metadata and the versioned output folder name.
- [MOD_FILE_MAP.md](MOD_FILE_MAP.md) is the complete developer inventory of project files and module responsibilities.

Do not hand-edit generated bundle files.

## First-Time Setup

From the `ConditionTracker` directory:

```bash
npm install
```

## Build Commands

One-time build:

```bash
npm run build
```

Each `npm run build` increments the trailing number of the version in `script.json` before bundling (e.g. `1.4.0` → `1.4.1`) and puts the old version at the front of `previousversions`. To build without changing the version (for example while a version is unreleased):

```bash
npm run build -- --no-bump
```

To set a specific version and build:

```bash
npm run build -- 1.5.0
```

Tests with line coverage of `src/` and `scripts/`, written to `coverage/lcov.info` (ignored by git) for SonarQube:

```bash
npm run coverage
```

Watch mode:

```bash
npm run watch
```

Watch mode does **not** auto-bump the version.

The build bundles `src/index.js` and writes both root and versioned output files.

The build does not regenerate locale files. Run `npm run sync-locales` for incremental locale updates or `npm run regenerate-locales` to retranslate everything. Both commands support targeting a single locale with `-- --locale=<code>` or a positional locale argument (for example `npm run sync-locales -- --locale=es` or `npm run regenerate-locales uk`).

Both commands prompt for confirmation before making translation requests. Use `-- --yes` (or `-y`) to skip the prompt in automated/non-interactive runs.

Estimated timing shown before confirmation:

- Sync mode: usually several minutes. Estimated minimum is `4 x number of targeted locales`; estimated maximum is `7 x targeted locales that still need translation`.
- Regenerate mode: `30-60` minutes per targeted locale.

Format source and docs:

```bash
npm run format
```

## Contributor Workflow

1. Edit files in `src/`.
2. Run `npm run format`.
3. Run `npm run build`.
4. Paste `ConditionTracker.js` into Roll20 and restart the sandbox.
5. Run the smoke and regression checks in `TESTING.md`.
6. Commit source, docs, metadata, and generated artifacts together.

## Locale Updates

When adding or editing translations:

1. If the locale is incomplete, run `npm run sync-locales` first. Use `npm run regenerate-locales` when you want every string refreshed, or target one locale with `-- --locale=<code>` or a positional locale argument. Add `-- --yes` if you need to skip the confirmation prompt.
2. Update the relevant file under `src/locales/locale/`.
3. Keep translation keys aligned with `src/locales/locale/en-US.js`, which is the fallback when a key is missing.
4. For incorrect translated output, edit the matching section:
   - `conditions`, `condNames`, and `templates` for Turn Tracker text and apply/remove announcements.
   - `ui` for chat cards, menus, buttons, warnings, config, and help messages.
   - `handout` for the generated help handout and help-card tables that reuse handout content.
   - `languageNames` for the available-translations list when that locale is active.
5. Update `src/locales/metadata.js` only if the locale list, aliases, text direction, flag label, or translation file path changes.
6. Use the shared word for token, handout and GM listed in `GLOSSARY` in `tests/translations.test.mjs`, inflected as the language needs; the test fails on any other word. Leave commands, `--options`, `{placeholders}` and macro names in English.
7. Run `npm run format`, `npm test` and `npm run build`.
8. In Roll20, verify `!condition-tracker --config language <locale>`, `!condition-tracker --help`, and `!condition-tracker --reinstall-handout`.

## Saved Effects Architecture

The saved-effects feature is split into two source files to keep state CRUD separate from command/UI concerns.

### `src/savedEffects.js` — State layer

Owns all reads and writes to `state.ConditionTracker.savedEffects`, a plain object of buckets: a token-scoped effect is kept under its `targetTokenId`, a character-scoped one under `char:<targetCharacterId>` (`bucketKey`). `migrateSavedEffects()` runs at start-up: it gives effects saved before 1.5.0 the new fields (token scope, not shown in combat) and moves any effect to the bucket its scope says. Each value is an array of saved-effect records with this shape:

```js
{
  id,               // "ct_<8-char hex>" — unique across all effects
  visibility,       // "public" | "masked" | "gm"
  condition,        // condition type string (e.g. "Curse", "Disease")
  other,            // free-form description
  targetTokenId,    // Roll20 token id of the affected token
  targetCharacterId,
  sourceTokenId,
  scope,            // "character" | "token"
  sourceCharacterId,
  publicLabel,      // shown to players in masked mode
  gmLabel,          // full GM-only description
  summary,          // rules summary shown on the card (Exhaustion has its own)
  recovery,         // how it ends, for the GM
  gmNotes,
  level,            // 0, or 1-6 for Exhaustion
  showInCombat,     // carried into the Turn Tracker in combat
  showMarkerOutside,
  marker,           // overrides the condition's marker; "@level" is added
  ownedMarkerTokens, // tokens whose marker this effect put on outside combat
  reference,        // another Mod's own reference
  origin,           // the Mod that added it
  snooze,           // null | { scope, snoozedOnTurnKey, roundsRemaining }
  lastReminderTurnKey,
  createdAt,
  updatedAt,
}
```

Key exported functions: `createSavedEffect`, `getSavedEffectsForToken` (its token's effects and its character's), `getSavedEffectsForCharacter`, `getTokenScopedEffects`, `getAllSavedEffects`, `findSavedEffect`, `addSavedEffect`, `updateSavedEffect` (moves the record when its scope changes), `removeSavedEffect`, `removeSavedEffectsForToken` (token scope only), `effectMarker`, `isMarkerNeededBySavedEffect`, `migrateSavedEffects`, `clearCombatSnoozes`.

### `src/savedEffectsCommands.js` — Command and UI layer

Handles all `--saved` sub-commands and the GM reminder system.

- `handleSaved(msg, args)` — main dispatcher; parses the subcommand from `args.saved`
- `showSavedMenu(playerId, tokenId, tokenName)` — lists saved effects with inline action buttons
- `processSavedEffectReminders(tokenId, tokenName, turnKey)` — called from `handleTurnOrderChange()` in `index.js` each time a new token reaches the top of initiative; suppresses duplicates via `shouldShowReminder()`

- `addSaved(spec, {fromApi})`, `updateSaved(id, changes)`, `setSavedLevel`, `endSaved(id, reason)` and `findSavedFor(filter)` — the operations the wizard and the API share. Adding Exhaustion to a creature that has it raises its level. A change to `other` or `level` sends a `change` event; level 0 ends the effect as `recovered`.

**Promotion** shows a saved effect in the Turn Tracker now, through `promoteSaved()` in `savedSync.js`, which reuses the effect's carried row when it has one. `savedEffectsCommands.js` must not import `commands.js` (which imports `handleSaved`).

### `src/savedSync.js` — Turn Tracker rows and markers

A saved effect shown in combat gets a **carried** row under each of its tokens in the Turn Tracker: an active record with `carried: true`, `savedEffectId` and `markerOwned`, which sends no lifecycle events and which 0 HP handling leaves alone. `syncSavedEffects({report, restoreHidden})` works out the rows there should be (`wantedRows`), drops the carried rows that should not be there, refreshes the rest, adds the missing ones and removes duplicates, so it can run at any time: at start-up, after any change to who is in the Turn Tracker, and after every saved-effect operation. It whispers the GM a summary when rows are added.

Two runtime maps, keyed `effectId|tokenId`, hold what lasts only for the combat: `hiddenSavedRows` (rows the GM deleted by hand; `--saved sync` clears it) and `promotedSavedRows` (rows shown with another visibility). `endCombat()` clears both and drops every carried row when the Turn Tracker is emptied.

`updateOutsideMarkers(effect)` puts an effect's marker on its tokens outside combat, or takes it away, and keeps `ownedMarkerTokens` so a marker the token already had is never removed. `markers.js` compares markers without their `@number`, so a numbered Exhaustion marker and a condition's marker of the same base are shared.

### `src/exhaustion.js`

`exhaustionSummary(level, locale)` returns what a level of Exhaustion does under `config.exhaustionRules` (2024: D20 tests and Speed fall by 2 and 5 per level; 2014: the six steps; homebrew: `config.exhaustionHomebrew` with `{level}` filled in). `effectSummary(effect, locale)` is the text a card shows.

**Snooze logic** (`shouldShowReminder`):

- `scope: "turn"` — stores the current turn key; clears when the key changes.
- `scope: "rounds"` — stores a remaining-rounds counter; decrements each new-first-turn tick.
- `scope: "combat"` — persists until `clearCombatSnoozes()` is called when the Turn Tracker empties.

### Integration points

| Location                                 | What was added                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `src/state.js` `ensureState()`           | Initializes `savedEffects: {}` on first run                                                            |
| `src/index.js` `handleTurnOrderChange()` | Calls `processSavedEffectReminders` on new-first-turn; calls `clearCombatSnoozes` when tracker empties |
| `src/index.js` `handleTokenDestroy()`    | Ends the token-scoped effects (`tokenDeleted`) and drops the token's carried rows                      |
| `src/index.js` `checkInstall()`          | Runs `migrateSavedEffects`, `loadTriggers`, `syncSavedEffects` and `refreshOutsideMarkers`             |
| `src/commands.js` `routeCommand()`       | Routes `args.saved` to `handleSaved`                                                                   |
| `src/commands.js` `showMenu()`           | Adds Saved Effects button to the main menu                                                             |
| `src/macros.js`                          | Adds `ConditionTrackerSaved` to `MACRO_DEFINITIONS`                                                    |

## Lifecycle, Triggers and Observers

Every way a condition or saved effect starts, changes or ends calls `conditionStarted`, `conditionChanged` or `conditionEnded` in `src/lifecycle.js`, with a `reason` (`applied`, `api`, `reapplied`, `replaced`, `expired`, `removed`, `used`, `zeroHp`, `rowDeleted`, `tokenDeleted`, `cleanup`, `recovered`, `updated`). Carried rows send nothing: their saved effect does.

Events are queued, not sent at once. Each chat message and Roll20 event handler runs inside `runBatch()`, and `flushEvents()` sends the queue when the handler is done, so triggers and observers see the final state (for example, after a reapply has ended the old record and started the new one). Each event goes first to `runTriggers()` in `src/triggers.js`, then to every `observe()` handler, each in its own `try`/`catch`, with a frozen payload `{type, reason, kind, condition, previous?, origin}`.

**Loop guard.** Each event carries a depth. An event raised while a trigger or observer is running is one step deeper than the event being sent, and so is one raised within `TRIGGER_CHAIN_MS` (3 s) after triggers sent commands, since those reach other Mods as later chat messages, unless the GM's own command started the batch. Past `MAX_TRIGGER_DEPTH` (3) the event's triggers and observers are not run and the GM is told once per GM command.

### `src/triggers.js`

- The handout is `Condition Tracker: Triggers` (kept in English in every language; found by stored id, then by name). It is made at start-up with commented-out examples, and read again on `change:handout`. `notesToLines` turns its HTML into lines and `linesToNotes` writes one `<p>` per line.
- `parseTriggerLines` groups lines into blocks under `[Condition]` headers (`resolveHeader` accepts condition names in every locale, `Name: text` and `*`), and reports lines it cannot read (`unknownCondition`, `notTrigger`, `noHeader`, `notApiCommand`). A block's key is a hash of its header (`blockKey`), which the wizard's buttons use.
- `loadTriggers()` refuses a handout players can see or edit (`isPlayerVisible`) and whispers why.
- `runTriggers(event)` skips everything when `config.triggers` is off, the handout was refused, or the reason is `replaced` or `reapplied`. End lines wait for the last of the same condition on the same creature when `triggersLastOut` is on. `fillPlaceholders` fills in only the known placeholders, and a line with an empty one is not sent (`whisperSkipped`). Commands are sent as the Mod with `noarchive`.

### `src/triggersCommands.js`

The wizard: `--triggers` shows the status and one card per block; `--trigger new|delete|delete-line|test|placeholders|reload` and the GM-only `--trigger-line <key> <event> <command>` (read from the raw message, so the command keeps its own `--options`) change the handout through `editLines()`, which reads it, changes its lines, writes it back and shows the wizard again.

## Updating Version Metadata

If behavior changes for a release:

1. Update `CHANGELOG.md`.
2. Run `npm run build -- <version>` (sets `script.json` and `package.json` together, then builds). Use `npm run build -- --no-bump` for later builds of the same version.
3. Confirm output appears in the new version folder.

## Source File Guide

### Core Module: `src/index.js`

Entry point that registers Roll20 event handlers and coordinates install, turn updates, saved-effect reminders, and token cleanup.

### Actor Classification: `src/actorClassification.js`

Determines token type (pc, npc, ignored, unknown) for condition tracking purposes.

**Key exports:**

- `classifyToken(token)` — Main classification function; applies detection in priority order
- `getExplicitClassification(token)` — Checks state and character overrides
- `classifyAutomatically(token)` — Runs adapter → generic → controlledby detection
- `classifyTokenDetail(token, tokenName)` — Returns detailed diagnosis for `--classify show`
- `setCharacterOverrideAttr()` / `clearCharacterOverrideAttr()` — Manage `ct_mod_actor_type` character attribute

**Detection order:**

1. Token-level state override
2. Character `ct_mod_actor_type` attribute
3. Automatic eligibility (ignores objects layer and unlinked tokens)
4. Game-system adapter (e.g., dnd5e `npc` attribute)
5. Generic NPC attributes (fallback scan for common attribute names)
6. Character `controlledby` field

### Chat Output: `src/chat.js`

Formats and sends chat messages to players and GMs.

**Utilities:**

- `whisper(playerId, title, body)` — Private message to a player
- `whisperGms(title, body)` — Private message to all GMs
- `whisperWarning()`, `whisperError()` — Styled error/warning messages
- `announce(message)`, `announceHtml(html)` — Public chat messages
- `buildBox(title, lines)` — Styled box for lists and tables
- `buildButton(label, command)` — Generates clickable chat buttons
- `htmlTable(headers, rows)` — Generates formatted HTML tables

Handles color theming, HTML escaping, and Roll20 chat API.

### Command Routing & Menus: `src/commands.js`

Implements all `!condition-tracker` command handling and menu/wizard rendering.

**Major handlers:**

- `routeCommand(msg, args)` — dispatches sub-commands
- `handleApply()` / `handleRemove()` — apply and remove active conditions
- `handleConfig()` / `handleClassify()` — configuration and actor classification controls
- `showPromptUi()` / `showMenu()` / `showHelp()` — GM chat UI entry points
- `handleReportToken()` — per-token condition/source report
- `handleCreateMacroLast()` — creates a GM macro from the last successful apply payload; triggered by the **Create Macro** buttons in the apply confirmation whisper when `enablePostApplyMacroButtons` is enabled
- `removeExpiredConditions()` — turn-based expiry cleanup

Also contains zero-HP action handlers and reinstall command handlers for macros/handout. When `moveDefeatedNpcsToMap` is on, `promptZeroHpConditionRemoval()` skips the prompt for an NPC and calls `defeatNpc()`, which ends its conditions, removes its Turn Tracker row and moves the token to the map layer.

Boolean settings are listed once in `BOOLEAN_SETTINGS` (`src/state.js`); `mergeConfig()` and `applyGlobalConfig()` read that list, and `BOOLEAN_CONFIG_OPTIONS` in `commands.js` maps each chat option name to its setting.

### Start-up messages: `src/ready.js`

`sendStartMessage()` whispers the welcome message once (it records `state.ConditionTracker.notices.installed`), then on later starts the ready message only when `showReadyMessage` is on.

### Chat style: `src/chat.js`

The house style shared by MidNiteShadow7's Mods. Every card and line starts with a box that sets its own background and `color:`, so it reads the same in Roll20's light and dark themes; a test checks this for every chat message and the Help handout. Whispers are sent with `noarchive`.

Buttons line up (house rule, Blood and Honor's method). `buildButton` and `buildSecondaryButton` return trusted HTML that also carries a button description. The card lays them out: consecutive button lines become one `buildButtonGrid` (two equal columns, or one when a label is longer than 26 characters; a single leftover spans the row), and `htmlTable` draws button cells at one fixed width per column (120 px beside text, 34 px for icon buttons such as 🗑, equal shares when every cell is a button). The table cell draws the button, so a row's buttons share one height, set from the longest label; labels wrap and are never cut short. Pass buttons as lines or cells, not as `__trustedHtml` strings, or they fall back to inline buttons. A test checks that every chat button is a fixed-size cell and that each row's buttons share one height.

### Conditions: `src/conditions.js`

Condition type definitions, system profiles, and condition metadata.

**Key exports:**

- `isCustomEffectType(condition)` — Checks if condition is a custom/free-form type
- `isCustomTextCondition(condition)` — Checks if a custom type requires free text
- `getCanonicalCondition(value)` — Canonical condition id normalization
- `buildDisplayText()`, `buildApplyMessage()`, `buildRemovalMessage()` — localized output builders

Contains logic for condition aliases, templates, and system-specific condition lists.

### Configuration & State: `src/state.js`

Manages script state and persistent configuration.

**State structure:**

```
state.ConditionTracker = {
  gameSystem,           // Active game system id
  language,             // Active locale code
  globalconfig,         // User settings (markers, health bars, etc.)
  activeConditions,     // Turn order conditions by token id
  savedEffects,         // Saved effect records by token id
  tokenOverrides,       // Actor type overrides by token id
  turnRuntime,          // Runtime state (current turn, turn key, etc.)
}
```

**Key exports:**

- `getConfig()` — Returns current game system and locale
- `getActiveConditions()` — Returns all Turn Tracker conditions
- `getActorTokenOverride(tokenId)` — Retrieves token-level actor type override
- `ensureState()` — Initializes state on first run
- `applyGlobalConfig(obj)` — Applies user settings from one-click config

### Duration Tracking: `src/durations.js`

Interprets and decrements condition durations.

**Duration types:**

- `untilRemoved` — Persists until manually removed
- `turnEnd` — Expires when the anchor token's turn count reaches zero
- `rounds` — Counts down on target-anchor turn ticks
- `turnStart` — Expires when the anchor token's next turn begins

Exports parser/build helpers (`parseDuration`, `createTurnEndDuration`, `createTurnStartDuration`, `createRoundDuration`) plus `decrementDuration(condition, endedTurnTokenId)` and `expiresAtTurnStart(condition, startedTurnTokenId)`.

### Presets: `src/presets.js`

One-click effect presets (currently `help`). A preset names a condition type and the wizard arguments to pre-fill; `handlePreset()` in `commands.js` expands it and hands off to the normal wizard, so a preset only needs an entry here plus its `ui.preset.<id>` label and reason strings. `getPresetsForProfile()` hides presets whose condition type the active game system does not offer.

### Custom conditions: `src/customConditions.js` and `src/customConditionsCommands.js`

The GM's own conditions, kept in `state.ConditionTracker.customConditions` as `{name, emoji, duration}`. The name is also the canonical condition. Markers are in `config.markers` like every other condition's; `defaultMarkers(gameSystem)` in `state.js` carries them over when the markers are reset.

- `offeredConditions()` in `conditions.js` returns the conditions to offer, `{standard, custom}`. Use it, not `profile.STANDARD_CONDITIONS`, wherever a GM picks a condition. A custom condition the game system has one of its own for is left out.
- `getCanonicalCondition()` finds them last, so built-in names always win.
- They have no verb, so `getNamedEffect()` announces them by name. The same goes for a deleted one that a creature still has.
- `isUsableName()` keeps out what would break a chat button, a Roll20 query or a `[Trigger]` header.
- `defaultDuration()` fills in a duration for the wizard and direct commands. `ConditionTracker.apply()` does not use it.

### Advantage / Disadvantage records

Active records for these types carry extra fields: `anyAttacker` (applies to whoever attacks the target; `sourceTokenId` is then the granter), `once` (single use), `reason` (label), and `markerTokenId` (the token carrying the marker; records without it fall back to `targetTokenId`).

### Help & Installation: `src/handout.js`

Generates and manages the built-in help handout.

**Functions:**

- `installHandout()` — Creates or updates the help handout in the campaign
- `buildHandoutContent()` — Generates HTML from locale strings

Driven by `npm run regenerate-locales` for locale updates.

### Localization: `src/i18n.js`

Translation system and locale management.

**Key exports:**

- `t(key, locale, substitutions)` — Translation lookup with optional substitutions
- `tRaw(key, locale)` — Raw lookup for structured translation nodes
- `normalizeLocale(code)` — Resolves locale aliases
- `getConditionLocalData(condition)` — Returns translated condition metadata
- `getLocalizedLanguageName()` / `isRtlLocale()` — locale-name and direction helpers. In a right-to-left language, chat commands are wrapped in a left-to-right `code` style, and `src/handout.js` puts left-to-right marks (U+200E) round commands and options inside handout sentences, because Roll20 strips span styles and isolate marks from handouts.

Imports locale modules from `src/locales/locale/<code>.js` on demand. Supports fallback to en-US when keys are missing.

### Macros: `src/macros.js`

Installs and reconciles GM macros.

**Default macros:**

- `ConditionTrackerWizard` — Opens prompt wizard
- `ConditionTrackerMultiTarget` — Opens multi-target flow
- `ConditionTrackerReportToken` — Runs token report
- `ConditionTrackerSaved` — Opens saved effects menu for current token
- `ConditionTrackerClassify` — Opens actor classification diagnostics

Macro definitions stored in `MACRO_DEFINITIONS` object.

### Status Markers: `src/markers.js`

Manages token status markers (icons) that display conditions visually.

**Key exports:**

- `getTokenMarkers(token)` — Fetches all markers currently on a token
- `containsMarker(markers, marker)` — Checks if marker is in use
- `removeMarkerIfUnused(token, marker)` — Removes marker only if no conditions use it

Handles marker-to-condition mappings and prevents accidental marker removal.

### Parsing: `src/parser.js`

Parses chat message text and command arguments.

**Exports:**

- `parseCommand(content)` — Parses message content into canonical args
- `tokenize(text)` — Splits text into quoted/unquoted tokens
- `collectFlags(tokens)` — Converts CLI-style tokens to argument object

Handles quoted values, multi-word values, and partial key matching.

### Condition Removal: `src/removal.js`

Handles active-condition removal side effects and reporting.

**Functions:**

- `removeConditionById(conditionId, options)` — Removes one active condition and associated row/marker state
- `whisperRemoval(...)` — GM-facing removal details

Formats removal messages and handles both public and private announcements.

### Saved Effects: `src/savedEffects.js`

State layer for persistent/between-combat effects.

**Key exports:**

- `createSavedEffect(data)` — Creates a new saved effect record
- `getSavedEffectsForToken(tokenId)` — Retrieves all saved effects for a token
- `addSavedEffect()`, `updateSavedEffect()`, `removeSavedEffect()` — CRUD operations
- `clearCombatSnoozes()` — Called when Turn Tracker empties to reset snooze counters

Manages visibility (public/masked/gm) and snooze scope (turn/rounds/combat).

### Saved Effects UI: `src/savedEffectsCommands.js`

Command and UI layer for saved effects feature.

**Key handlers:**

- `handleSaved(msg, args)` — Main dispatcher for `--saved` sub-commands
- `showSavedMenu(playerId, tokenId, tokenName)` — Lists saved effects with action buttons
- `processSavedEffectReminders(tokenId, tokenName, turnKey)` — Checks snooze conditions and reminds GM

Integrates with Turn Tracker tick events and coordinate with `src/savedEffects.js` for data access.

### Turn Order Management: `src/turnOrder.js`

Manages condition rows in the Roll20 Turn Tracker (initiative list).

**Key exports:**

- `getTurnOrder()` — Fetches current Turn Tracker rows
- `updateConditionRow(condition)` — Syncs a row from a condition record
- `insertConditionRow()` / `insertConditionRows()` — Adds new condition rows beneath anchors
- `removeConditionRows(conditionIds)` — Removes condition rows
- `getCurrentTurnTokenId()` — Gets the token id of the top Turn Tracker row
- `migrateTurnOrderRows()` — Called on startup to clean up stale rows from previous runs

Handles row id parsing, condition anchoring (to source or target), and row bookkeeping.

### Utilities: `src/utils.js`

General-purpose helper functions.

**Key exports:**

- `toText(value)` — Coerces values to string safely (handles undefined, null, objects)
- `normalizeKey(text)` — Normalizes text for case-insensitive matching
- `queryObjects(criteria)` — Wrapper around Roll20 `findObjs()`
- `getGraphicToken(tokenId)` — Fetches a graphic token by id
- `getTokenName(token)` — Returns display name for a token
- `getGmPlayerIds()` — Returns all GM player ids
- `escapeHtml(text)` — HTML-safe escaping

Reduces repetitive Roll20 API patterns.

### Input Validation: `src/validation.js`

Validates user input for commands and config.

**Key exports:**

- `resolveTokenReference(rawRef, role, locale)` — id/name/partial token resolution
- `validateApplyArgs(args)` — apply-command validation and normalization
- `validateMarkerConfig()`, `validateBoolean()`, `validateHealthBar()` — config validators
- `validateGameSystem()`, `validateLocale()` — system and locale validators

Returns error messages when validation fails.

### Game Systems: `src/systems/`

System-specific profiles for different game systems.

**Each system profile includes:**

- NPC detection attribute names
- Condition definitions and templates
- System-specific UI defaults
- Translations keyed to system id

**Profiles included:**

- `dnd5e.js` — D&D 5e via Shaped Sheet and Roll20 Official
- `pathfinder2e.js` — Pathfinder 2e
- Plus others for dnd4e, starfinder, cypher, etc.

Loaded via `getSystemProfile(systemId)` from `src/systems/index.js`.
