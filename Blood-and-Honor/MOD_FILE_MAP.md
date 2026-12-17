# Blood and Honor — Mod File Map

A quick reference for where to find each feature in the source.

## Entry Point & Startup

| Task                               | File           | Key function                      |
| ---------------------------------- | -------------- | --------------------------------- |
| Roll20 event registration, startup | `src/index.js` | `start`                           |
| Welcome and ready cards            | `src/ready.js` | `sendStartMessage`                |
| Token change (hit points or move)  | `src/index.js` | `handleTokenChange`               |
| Public API (`BloodAndHonor.*`)     | `src/index.js` | `api`                             |
| State set-up and clean-up          | `src/state.js` | `initialiseState`, `migrateState` |
| One-Click options                  | `src/state.js` | `applyGlobalConfig`               |

## Deciding to Bleed

| Task                                | File              | Key function                    |
| ----------------------------------- | ----------------- | ------------------------------- |
| Hit points changed: spatter or pool | `src/triggers.js` | `judgeHp`                       |
| Token moved: trail                  | `src/triggers.js` | `judgeMove`, `trailAlong`       |
| The path of the last move           | `src/triggers.js` | `parseLastMove`, `lastPath`     |
| Which level a token is in           | `src/triggers.js` | `activeLevels`, `levelFor`      |
| Handling each change once           | `src/triggers.js` | `seenHp`, `noteHp`              |
| Which bar, and reading it           | `src/hp.js`       | `hpBar`, `readHp`, `previousHp` |
| Who bleeds                          | `src/rules.js`    | `bleeds`, `isPlayerToken`       |
| Blood colour for a token            | `src/rules.js`    | `colourFor`                     |
| Chance and random amounts           | `src/dice.js`     | `chance`, `rollBetween`         |

## Blood on the Map

| Task                             | File              | Key function                                                 |
| -------------------------------- | ----------------- | ------------------------------------------------------------ |
| Make a blood graphic             | `src/decals.js`   | `layDecal`                                                   |
| Spatter and pool at a token      | `src/triggers.js` | `spatterAt`, `poolAt`                                        |
| Choose an image                  | `src/images.js`   | `pickImage`, `candidates`                                    |
| Replace, add and reset images    | `src/images.js`   | `addExtraImage`, `resetImages`; `setImage` in `src/state.js` |
| Tint for a colour                | `src/utils.js`    | `parseColour`, `greyTint`                                    |
| Clear blood                      | `src/decals.js`   | `clearBlood`                                                 |
| Undo the last hit or move        | `src/decals.js`   | `undoLast`                                                   |
| Page cap                         | `src/decals.js`   | `enforceCap`                                                 |
| Lifetime                         | `src/decals.js`   | `sweepLifetime`, `startLifetimeTimer`                        |
| Bring blood in front of the map  | `src/decals.js`   | `resurface`, `scheduleResurface`, `anchorMapImages`          |
| Blood deleted by hand, page gone | `src/decals.js`   | `forgetDecal`, `forgetPage`                                  |

## Other Mods

| Task                              | File                 | Key function                    |
| --------------------------------- | -------------------- | ------------------------------- |
| Find another Mod                  | `src/integration.js` | `modObject`, `modsFound`        |
| Shared hit point bar              | `src/integration.js` | `sharedHpBar`                   |
| DeathTracker's Bloodied threshold | `src/integration.js` | `deathTrackerBloodied`          |
| Pool when DeathTracker says dead  | `src/triggers.js`    | `onDeathTrackerStatus`          |
| TokenMod and SmartAoE changes     | `src/integration.js` | `observeOtherMods`              |
| Bars set quietly (AlterBars)      | `src/watch.js`       | `handleApiCommand`, `checkBars` |
| Linked attribute changed          | `src/watch.js`       | `handleAttributeChange`         |

## Commands, Menus and Handouts

| Task                        | File                  | Key function                                                                                    |
| --------------------------- | --------------------- | ----------------------------------------------------------------------------------------------- |
| Parse and route `!blood`    | `src/commands.js`     | `parseCommand`, `handleChat`                                                                    |
| Menu and cards              | `src/menu.js`         | `showMenu`, `showSettings`, `showLevels`, `showAmounts`, `showImages`, `showStatus`, `showHelp` |
| Command list                | `src/menu.js`         | `COMMAND_LIST`                                                                                  |
| Settings and their limits   | `src/state.js`        | `checkSetting`, `setSetting`                                                                    |
| Levels and amounts as typed | `src/state.js`        | `parseLevels`, `parseAmount`                                                                    |
| Rules for a character       | `src/state.js`        | `getRule`, `setRule`                                                                            |
| Pages switched off          | `src/state.js`        | `isPageOff`, `setPageOff`                                                                       |
| Help and Command Deck       | `src/journals.js`     | handout builders                                                                                |
| Chat cards and buttons      | `src/chat.js`         | `whisper`, `button`, `buildButtonGrid`, `buildButtonRows`                                       |
| Text in each language       | `src/locales/locale/` | `en-US.js` is the source                                                                        |

## Tests

| Task                   | File                           |
| ---------------------- | ------------------------------ |
| Roll20 sandbox stub    | `tests/roll20-stub.mjs`        |
| Token and Mod builders | `tests/helpers.mjs`            |
| The suite              | `tests/bloodandhonor.test.mjs` |
| Refusals and replies   | `tests/replies.test.mjs`       |
| Right-to-left Hebrew   | `tests/rtl.test.mjs`           |
| Upkeep, damaged data   | `tests/upkeep.test.mjs`        |
| Translations, glossary | `tests/locales.test.mjs`       |
| Locale and coverage    | `tests/scripts.test.mjs`       |
| Developer scripts      | `tests/tools.test.mjs`         |
