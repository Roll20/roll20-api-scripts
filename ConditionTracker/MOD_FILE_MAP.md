# Condition Tracker Mod File Map

This file provides a developer-focused inventory of files in the `ConditionTracker` mod folder.

Scope notes:

| Item                        | Notes                      |
| --------------------------- | -------------------------- |
| Versioned build directories | Summarized as `<version>`. |
| `node_modules`              | Intentionally excluded.    |

## Top-Level Files

### Documentation

| File              | Purpose                                                                         |
| ----------------- | ------------------------------------------------------------------------------- |
| `CHANGELOG.md`    | Release notes and version history.                                              |
| `DEVELOPERS.md`   | Contributor workflow, build process, and release update guidance.               |
| `README.md`       | User-facing documentation, command usage, configuration, and behavior overview. |
| `TESTING.md`      | Manual test checklist for validating behavior in Roll20.                        |
| `MOD_FILE_MAP.md` | This developer file inventory and purpose map.                                  |

### Metadata and Config

| File                | Purpose                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `.gitattributes`    | Repository-local line-ending policy for generated and source text files.                                                        |
| `.gitignore`        | Ignore rules for local build artifacts and dependencies.                                                                        |
| `script.json`       | Roll20 One-Click metadata: script version, options, permissions, and dependencies.                                              |
| `package.json`      | NPM metadata and scripts (`build`, `set-version`, `watch`, `test`, `coverage`, `format`, `sync-locales`, `regenerate-locales`). |
| `package-lock.json` | Locked dependency graph for reproducible installs.                                                                              |
| `rollup.config.js`  | Build config for bundling, metadata injection, and generated output formatting.                                                 |

### Scripts

| Pattern                         | Purpose                                                                      |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `ConditionTracker.js`           | Generated bundle for Roll20 API sandbox deployment.                          |
| `<version>/ConditionTracker.js` | Versioned generated bundle output (for example `1.0.0/ConditionTracker.js`). |
| `compare.cjs`                   | Local comparison helper for diffing generated bundles and metadata objects.  |

## Build Scripts

| File                                | Purpose                                                                                                                    |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `scripts/build.mjs`                 | Build runner: bumps or sets the version (unless `--no-bump`), runs Rollup and writes root plus versioned output artifacts. |
| `scripts/bump-version.mjs`          | Version helper that either auto-bumps the trailing numeric segment or sets an explicit version.                            |
| `scripts/add-saved-locale-keys.mjs` | Migration/helper script used to seed saved-effects translation keys across locale files.                                   |
| `scripts/fix-applied-by-value.mjs`  | Follow-up helper script used to repair locale rows after scripted translation-key insertion.                               |
| `scripts/sync-locales.mjs`          | Locale parity/pruning tool for keeping translated files aligned with the English source.                                   |

## Source Modules (`src`)

| File                              | Purpose                                                                                                                                                                                                                            |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/index.js`                    | Runtime entrypoint. Registers Roll20 event handlers and coordinates install, turn updates, and cleanup flows.                                                                                                                      |
| `src/constants.js`                | Central constant definitions (commands, defaults, condition sets, metadata placeholders).                                                                                                                                          |
| `src/state.js`                    | Persistent state schema and helpers for config, runtime bookkeeping, and active condition lists.                                                                                                                                   |
| `src/commands.js`                 | Command routing and top-level operations: apply/remove, prompt UI, report-token, config, help, and zero-HP actions.                                                                                                                |
| `src/parser.js`                   | Tokenizes chat command strings and collects flag arguments.                                                                                                                                                                        |
| `src/validation.js`               | Input validation and normalization for command arguments and config values.                                                                                                                                                        |
| `src/conditions.js`               | Condition normalization and message/display text composition for apply/remove output.                                                                                                                                              |
| `src/durations.js`                | Duration parsing and decrement/expiry logic.                                                                                                                                                                                       |
| `src/presets.js`                  | One-click effect presets (for example Help) that pre-fill wizard arguments.                                                                                                                                                        |
| `src/customConditions.js`         | The GM's own conditions: their state, names and default durations.                                                                                                                                                                 |
| `src/customConditionsCommands.js` | The Custom Conditions cards (`--custom`, `--custom add`, `edit` and `delete`).                                                                                                                                                     |
| `src/turnOrder.js`                | Turn Tracker row creation, insertion/update/removal, signatures, migration, and lookup helpers.                                                                                                                                    |
| `src/removal.js`                  | Unified condition removal pipeline with row removal, marker cleanup, and messaging.                                                                                                                                                |
| `src/cleanup.js`                  | Manual reconciliation for stale/orphaned state and Turn Tracker rows.                                                                                                                                                              |
| `src/markers.js`                  | Marker application/removal helpers with safety checks for shared marker usage.                                                                                                                                                     |
| `src/macros.js`                   | Macro install/update/reinstall logic for GM convenience macros.                                                                                                                                                                    |
| `src/api.js`                      | The `ConditionTracker` object for other Mods: `apply`, `remove`, `getConditions` (and `addCondition`), `observe`, and the saved-effect functions `applySaved`, `updateSaved`, `getSaved`, `removeSaved` and `refreshSavedEffects`. |
| `src/chat.js`                     | Chat rendering primitives in the house style: cards, lines, tables, buttons, button grids, notes, warnings/errors, and whispers (not archived).                                                                                    |
| `src/ready.js`                    | The welcome message after installing and the optional ready message at each start (`showReadyMessage`).                                                                                                                            |
| `src/i18n.js`                     | Locale normalization, translation lookup, fallback handling, locale direction, and localized language names.                                                                                                                       |
| `src/locales/`                    | Locale metadata and one translation module per supported Roll20 account language.                                                                                                                                                  |
| `src/systems/`                    | Game-system profiles (condition sets, markers, and labels) and system registry exports.                                                                                                                                            |
| `src/handout.js`                  | Generates and installs/updates the localized in-game help handout.                                                                                                                                                                 |
| `src/savedEffects.js`             | Saved-effects state CRUD helpers and combat snooze lifecycle utilities.                                                                                                                                                            |
| `src/savedEffectsCommands.js`     | Saved-effects command handlers, menus/wizards, promotion flow, and GM reminder processing.                                                                                                                                         |
| `src/lifecycle.js`                | The one place every condition and saved effect starts, changes and ends: queues the events of a command (`runBatch`) and sends them to the triggers and to `observe` handlers when it is done.                                     |
| `src/triggers.js`                 | The Triggers handout: making it, reading its `[Condition]` blocks, reporting lines it cannot read, filling in placeholders and sending the commands.                                                                               |
| `src/triggersCommands.js`         | The Triggers wizard (`--triggers`, `--trigger ...`, `--trigger-line`).                                                                                                                                                             |
| `src/records.js`                  | Character ids on records, the copies the API hands out (`publicRecord`, `publicSaved`) and saved effects as lifecycle records.                                                                                                     |
| `src/savedSync.js`                | Carries saved effects into and out of the Turn Tracker (`syncSavedEffects`), their markers outside combat, and combat end.                                                                                                         |
| `src/exhaustion.js`               | The rules summary of each Exhaustion level under the 2024, 2014 or homebrew rules.                                                                                                                                                 |
| `src/utils.js`                    | Shared utility helpers (text conversion, JSON parsing, object lookups, player/GM helpers).                                                                                                                                         |
| `tests/roll20-stub.mjs`           | A stubbed Roll20 sandbox that loads the built `ConditionTracker.js` in a Node `vm` context.                                                                                                                                        |
| `scripts/coverage*.mjs`           | The line coverage report of `npm run coverage`.                                                                                                                                                                                    |
| `tests/game.mjs`                  | The game most tests start from, and helpers to play it.                                                                                                                                                                            |
| `tests/fake-translate.mjs`        | Stands in for the translation service when `sync-locales.mjs` is tested.                                                                                                                                                           |
| `tests/*.test.mjs`                | Node tests run with `npm test`.                                                                                                                                                                                                    |
