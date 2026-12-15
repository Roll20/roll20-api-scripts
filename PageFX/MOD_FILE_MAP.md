# PageFX — Mod File Map

A quick reference for where to find each feature in the source.

## Entry Point & Startup

| Task                               | File             | Key function                                             |
| ---------------------------------- | ---------------- | -------------------------------------------------------- |
| Roll20 event registration, startup | `src/index.js`   | `checkInstall`, `registerEventHandlers`                  |
| Public API (`PageFX.*`)            | `src/index.js`   | `publishApi`                                             |
| Rate warnings and effect problems  | `src/index.js`   | `installSchedulerHooks`                                  |
| Version 1 tokens taken over        | `src/effects.js` | `adoptToken`, `rescanTokens`                             |
| Version 1 GM Notes and bars        | `src/state.js`   | `readV`, `effectFromV`                                   |
| State cleaning                     | `src/state.js`   | `migrateState`, `cleanEffect`                            |
| One-Click options                  | `src/state.js`   | `applyGlobalConfig`, `useroptionValue`                   |
| Welcome and ready cards            | `src/ready.js`   | `sendStartMessage`, `buildReadyBody`, `buildWelcomeBody` |

## Running Effects

| Task                                                | File               | Key function                                           |
| --------------------------------------------------- | ------------------ | ------------------------------------------------------ |
| Live pages (ribbon, split, preview)                 | `src/pages.js`     | `computeLivePages`, `getLivePages`                     |
| Watching for page changes                           | `src/scheduler.js` | `watchLivePages`, `syncEffects`                        |
| Starting and stopping                               | `src/scheduler.js` | `startEffect`, `stopEffect`, `refreshEffect`           |
| One spawn per layer tick                            | `src/scheduler.js` | `tick`, `queue`                                        |
| Per-page spawn cap                                  | `src/scheduler.js` | `takeSpawnBudget`                                      |
| No-effect areas when spawning                       | `src/scheduler.js` | `nullAreasOn`                                          |
| Spawn now                                           | `src/scheduler.js` | `fireOnce`                                             |
| Areas, random points, beam ends                     | `src/geometry.js`  | `tokenArea`, `randomPointIn`, `beamEnd`                |
| Beam end of an aimed layer                          | `src/scheduler.js` | `beamEndFor`                                           |
| Targets: token, area, nearest player, trigger token | `src/targets.js`   | `targetPoint`, `nearestPlayerToken`, `setTriggerToken` |
| Time between spawns                                 | `src/geometry.js`  | `nextDelay`                                            |

## Effects and FX

| Task                              | File             | Key function                                                          |
| --------------------------------- | ---------------- | --------------------------------------------------------------------- |
| Make, release and edit effects    | `src/effects.js` | `createEffect`, `releaseEffect`, `markEdited`                         |
| Area and no-effect areas          | `src/effects.js` | `setArea`, `createNullArea`, `removeNullArea`                         |
| Reticle anchors                   | `src/effects.js` | `createAnchorToken`, `useReticle`                                     |
| Token moves, copies and deletes   | `src/effects.js` | `handleGraphicChange`, `handleGraphicAdded`, `handleGraphicDestroyed` |
| Parsing what the GM types         | `src/fx.js`      | `parseFxSpec`                                                         |
| Filling in custom FX definitions  | `src/fx.js`      | `completeDefinition`, `normaliseDefinition`                           |
| PageFX's own and shared custom FX | `src/fx.js`      | `ensureOwnedFx`, `pruneOwnedFx`, `sharedKey`, `pruneSharedFx`         |
| Spawning                          | `src/fx.js`      | `resolveFx`, `spawn`                                                  |

## Presets and Triggers

| Task                     | File              | Key function                                        |
| ------------------------ | ----------------- | --------------------------------------------------- |
| Preset library and packs | `src/presets.js`  | `BUILTIN_PRESETS`, `PRESET_PACKS`                   |
| Applying presets         | `src/presets.js`  | `getPreset`, `presetLayers`                         |
| Presets from other Mods  | `src/presets.js`  | `registerPreset`                                    |
| Turn order and rounds    | `src/triggers.js` | `readTurnChange`, `roundMatches`, `handleTurnOrder` |
| Enter and leave          | `src/triggers.js` | `checkToken`, `handleTokenMoved`, `primeInside`     |
| Adding triggers          | `src/commands.js` | `handleTriggerAdd`, `parseTriggerOptions`           |
| Trigger cleaning         | `src/state.js`    | `cleanTrigger`                                      |

## Chat and Handouts

| Task                    | File                          | Key function                                                                              |
| ----------------------- | ----------------------------- | ----------------------------------------------------------------------------------------- |
| Command parsing         | `src/commands.js`             | `handleInput`, `parseArgs`, `parseTriggerOptions`, `parseTarget`                          |
| Chat style              | `src/chat.js`                 | `buildCard`, `buildLine`, `whisperLine`, `buildButtonGrid`                                |
| Cards                   | `src/menu.js`                 | `showMainMenu`, `showEffectCard`, `showPresets`, `showSettings`, `showStatus`             |
| Roll query buttons      | `src/menu.js`                 | `query`, `queryOption`                                                                    |
| Settings                | `src/state.js`                | `setSetting`, `getSettings`                                                               |
| Handouts                | `src/journals.js`             | `installHandouts`, `buildHelpHtml`, `buildDeckHtml`, `handoutHeader`, `buildLocaleButton` |
| Strings                 | `src/locales/locale/en-US.js` |                                                                                           |
| Translated placeholders | `src/i18n.js`                 | `localiseArgs`                                                                            |
| Hebrew text direction   | `src/i18n.js`                 | `isRtl`, `keepCodeLtr`                                                                    |
| Long words in buttons   | `src/chat.js`                 | `labelScale`                                                                              |
| Translation checks      | `tests/locales.test.mjs`      | `SAME_AS_ENGLISH`, `GLOSSARY`                                                             |
