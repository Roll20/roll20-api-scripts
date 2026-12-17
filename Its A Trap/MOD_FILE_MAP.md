# It's a Trap! — Mod File Map

A quick reference for where to find each feature in the source.

## Startup and Commands

| Task                                            | File              | Key function                                                                    |
| ----------------------------------------------- | ----------------- | ------------------------------------------------------------------------------- |
| Event registration, startup                     | `src/index.js`    | `start`                                                                         |
| Public API and 3.x globals                      | `src/index.js`    | `api` object                                                                    |
| State and settings                              | `src/state.js`    | `initialiseState`, `setSetting`, `applyGlobalConfig`                            |
| Chat command routing                            | `src/commands.js` | `handleChat`                                                                    |
| Menu, trap list, check, pending, settings, help | `src/menu.js`     | `showMenu`, `showTraps`, `showCheck`, `showPending`, `showSettings`, `showHelp` |
| Help and Command Deck handouts                  | `src/journals.js` | `installHandouts`                                                               |
| Welcome and ready cards at start                | `src/ready.js`    | `sendStartMessage`                                                              |

## Trap Settings

| Task                           | File                                | Key function                                                        |
| ------------------------------ | ----------------------------------- | ------------------------------------------------------------------- |
| Read, validate, write GM notes | `src/config.js`                     | `readConfig`, `validateConfig`, `writeConfig`                       |
| Last good settings             | `src/config.js`, `src/trapmaker.js` | `restoreLastGood`, `restoreSettings`                                |
| TrapMaker card and edits       | `src/trapmaker.js`                  | `showTrapMaker`, `setProperty`, `changeScenery`, `setThemeProperty` |
| Query prompts                  | `src/queries.js`                    | `query`, `pair`, `option`                                           |
| Finding traps                  | `src/traps.js`                      | `findTrap`, `getTrapsOnPage`, `isArmed`                             |

## Triggering and Activation

| Task                                           | File                | Key function                                                                                |
| ---------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------- |
| Token moves and collisions                     | `src/movement.js`   | `handleMove`, `getTrapCollisions`                                                           |
| Lines, shapes, areas, sight                    | `src/geometry.js`   | `segmentsOf`, `tokenInArea`, `checkTriggerSelection`, `checkAreaSelection`, `filterInSight` |
| Activation, delays, pending                    | `src/activation.js` | `activate`, `firePending`, `dropPending`, `resumePending`                                   |
| Victims                                        | `src/activation.js` | `getVictims`                                                                                |
| Theme results and "Run it when"                | `src/activation.js` | `reportOutcomeFor`, `whenMatches`                                                           |
| Sound, FX, AoE, KABOOM, TokenMod, API commands | `src/effects.js`    | `playSound`, `playFx`, `runTokenMod`, `runCommands`, `commandVars`                          |
| Scenery                                        | `src/scenery.js`    | `runScenery`, `resetScenery`, `setSide`                                                     |
| Events                                         | `src/events.js`     | `addListener`, `emit`                                                                       |
| Companions                                     | `src/companions.js` | `startTask`, `applyCondition`, `lockPickFailed`                                             |

## Detection, Reveal and Re-arm

| Task                         | File               | Key function                       |
| ---------------------------- | ------------------ | ---------------------------------- |
| Passive search, spotted mark | `src/detection.js` | `checkPassiveSearch`, `noticeTrap` |
| Reset detection              | `src/detection.js` | `resetDetection`                   |
| Reveal and undo              | `src/reveal.js`    | `revealTrap`, `undoReveals`        |
| Re-arm, recreate             | `src/rearm.js`     | `rearm`, `recreate`                |
| Page check                   | `src/checks.js`    | `checkTrap`                        |

## Themes

| Task                                  | File                   | Key function                                                                                     |
| ------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------ |
| Theme base classes and default theme  | `src/themes.js`        | `TrapTheme`, `D20TrapTheme`, `D20TrapTheme4E`, `registerDefaultTheme`, `themeText`, `themeLabel` |
| Theme registry and Trap theme setting | `src/registry.js`      | `registerTheme`, `getTheme`, `loadBuiltinTheme`                                                  |
| Built-in themes list                  | `src/builtins.js`      | `useChosenTheme`                                                                                 |
| What themes receive                   | `src/trapEffect.js`    | `TrapEffect`, `reportOutcome`                                                                    |
| Dice checks                           | `src/dice.js`          | `checkDice`, `rollExpression`                                                                    |
| D&D 5E theme                          | `src/systems/dnd5e.js` | `TrapTheme5EGeneric`, `parseDamage`, `runSteps`                                                  |
| Other built-in themes                 | `src/systems/*.js`     | each theme's `activateEffect`, `passiveSearch`                                                   |
