# Customizable Roll Listener — Mod File Map

A quick reference for where to find each feature in the source.

## Entry Point & Startup

| Task                                   | File           | Key function            |
| -------------------------------------- | -------------- | ----------------------- |
| Roll20 event registration              | `src/index.js` | `registerEventHandlers` |
| Startup, migration, handouts, greeting | `src/index.js` | `checkInstall`          |
| Public API (`CRL.*`)                   | `src/index.js` | `publishApi`            |
| Chat dispatch (commands, then listen)  | `src/index.js` | `handleChat`            |
| Welcome, ready card, start-up notices  | `src/ready.js` | `sendStartMessage`      |

## Commands & Menus

| Task                                  | File              | Key function                                             |
| ------------------------------------- | ----------------- | -------------------------------------------------------- |
| Recognise `!crl`, GM check            | `src/commands.js` | `handleCommand`                                          |
| Restore inline rolls / templates      | `src/commands.js` | `restoreCommandText`                                     |
| Split sub-command, target and options | `src/commands.js` | `parseArguments`                                         |
| Route `!crl` sub-commands             | `src/commands.js` | `routeCommand`                                           |
| Validate options on a copy            | `src/commands.js` | `applyOptions`                                           |
| Create / edit / delete                | `src/commands.js` | `createListener`, `editListener`, `removeListener`       |
| Commands typed with `\\` separators   | `src/commands.js` | `commandLines`                                           |
| Menus and cards                       | `src/commands.js` | `showMainMenu`, `showListener`, `showConfig`, `showHelp` |
| Change buttons and their queries      | `src/commands.js` | `changeCommand`, `textQuery`, `choiceQuery`              |
| Global settings                       | `src/commands.js` | `changeConfig`                                           |
| Version 1 syntax                      | `src/legacy.js`   | `isLegacyCommand`, `parseLegacyCommand`                  |
| Run version 1 actions                 | `src/commands.js` | `routeLegacy`                                            |
| Let every listener check API commands | `src/commands.js` | `commandAllowApi`                                        |

## Listening

| Task                              | File            | Key function                                       |
| --------------------------------- | --------------- | -------------------------------------------------- |
| Check a message against listeners | `src/listen.js` | `handleChatMessage`                                |
| Ignore CRL's own messages         | `src/listen.js` | `isOwnMessage`                                     |
| Loop protection                   | `src/listen.js` | `stopLoop` (with `recordFire` in `src/actions.js`) |
| Inspector                         | `src/listen.js` | `setInspector`, `sendInspection`                   |
| Test button                       | `src/listen.js` | `testListener`                                     |
| Observers for other mods          | `src/listen.js` | `addObserver`                                      |
| API command hint for upgrades     | `src/listen.js` | `hintApiCommands`                                  |

## Message Analysis & Matching

| Task                                    | File             | Key function                      |
| --------------------------------------- | ---------------- | --------------------------------- |
| Describe a chat message                 | `src/analyse.js` | `analyseMessage`                  |
| Describe a roll (dice, tables, targets) | `src/analyse.js` | `describeRoll`, `collectPart`     |
| Roll template fields                    | `src/analyse.js` | `parseTemplateFields`             |
| Dice a 2014 sheet does not keep         | `src/analyse.js` | `markUnkeptRolls`                 |
| Beacon roll cards (D&D 2024)            | `src/beacon.js`  | `isBeaconCard`, `parseBeaconCard` |
| Replace `$[[n]]` with results           | `src/analyse.js` | `expandMarkers`                   |
| Match a listener                        | `src/match.js`   | `matchListener`                   |
| Text terms and `##`                     | `src/match.js`   | `compileTerm`, `matchText`        |
| Comparisons and die sizes               | `src/match.js`   | `parseComparison`, `parseDice`    |
| Invalid regular expressions             | `src/match.js`   | `findInvalidTerm`                 |

## Running Commands

| Task                          | File                  | Key function                   |
| ----------------------------- | --------------------- | ------------------------------ |
| Placeholder values            | `src/actions.js`      | `buildPlaceholderValues`       |
| Which character rolled        | `src/actions.js`      | `rollerCharacterId`            |
| Replace placeholders          | `src/placeholders.js` | `fillPlaceholders`             |
| Draw and hide buttons         | `src/buttons.js`      | `renderMessage`, `pressButton` |
| Whispers a GM would get twice | `src/actions.js`      | `repeatedWhispers`             |
| Split into chat messages      | `src/actions.js`      | `splitCommands`                |
| Who commands are sent as      | `src/actions.js`      | `resolveSpeaker`               |
| Cooldown and firing history   | `src/actions.js`      | `isCoolingDown`, `recordFire`  |
| Send                          | `src/actions.js`      | `runCommands`                  |

## State & Storage

| Task                                   | File           | Key function                                     |
| -------------------------------------- | -------------- | ------------------------------------------------ |
| Schema upgrade (incl. version 1 state) | `src/state.js` | `initialiseState`                                |
| Settings and One-Click options         | `src/state.js` | `setConfigValue`, `applyGlobalConfig`            |
| Listener defaults and cleaning         | `src/state.js` | `normaliseListener`                              |
| Version 1 rules                        | `src/state.js` | `convertV1Rules`                                 |
| Rules in ability descriptions          | `src/state.js` | `parseStoredRules`, `serialiseRules`             |
| Listener records and order             | `src/state.js` | `getListeners`, `putListener`, `moveListener`    |
| Store character                        | `src/store.js` | `getStoreCharacter`, `prepareStoreCharacter`     |
| Reconcile abilities on startup         | `src/store.js` | `syncListeners`, `adoptAbility`                  |
| Mirror rules into a description        | `src/store.js` | `mirrorRules`                                    |
| Journal edits and deletions            | `src/store.js` | `handleAbilityChanged`, `handleAbilityDestroyed` |

## Handouts, Chat & Text

| Task                        | File                          | Key function                                                                             |
| --------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------- |
| Help handout                | `src/journals.js`             | `buildHelpHtml`                                                                          |
| Command Deck handout        | `src/journals.js`             | `buildDeckHtml`                                                                          |
| Create / refresh handouts   | `src/journals.js`             | `installHandouts`                                                                        |
| Chat cards and buttons      | `src/chat.js`                 | `whisper`, `buildCard`, `buildButton`, `buildButtonGrid`, `buildButtonRows`, `buildCode` |
| Errors and warnings         | `src/chat.js`                 | `whisperError`, `whisperWarning`                                                         |
| Translations                | `src/i18n.js`                 | `t`, `tRaw`, `getLocale`                                                                 |
| Right to left (Hebrew)      | `src/i18n.js`                 | `isRtl`, `getDirectionStyle`, `keepCodeLtr`                                              |
| Names, icon, settings order | `src/constants.js`            | —                                                                                        |
| Escaping and small helpers  | `src/utils.js`                | `escapeHtml`, `escapeAttr`, `stripTags`, `splitList`                                     |
| English text                | `src/locales/locale/en-US.js` | —                                                                                        |

## Tests

| Suite                        | Covers                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `tests/beacon.test.mjs`      | D&D 2024 (Beacon) roll cards captured from a live game (`fixtures/`).                                                          |
| `tests/text.test.mjs`        | Text helpers that read chat content in one pass: template fields, tags, speaker names, embedded data.                          |
| `tests/match.test.mjs`       | Analysis and matching: crits, fumbles, dropped dice, targets, text, tables, filters.                                           |
| `tests/parse.test.mjs`       | Command parsing, version 1 syntax and rules, placeholders, translation keys.                                                   |
| `tests/characterid.test.mjs` | The `${characterid}` placeholder, and rolls a 2014 sheet sends as the player.                                                  |
| `tests/buttons.test.mjs`     | Button style, hidden buttons, `${playerid}`, `${rollid}`, and the second whisper a GM no longer gets.                          |
| `tests/crl.test.mjs`         | The built bundle end to end in `tests/roll20-stub.mjs`.                                                                        |
| `tests/edge.test.mjs`        | The built bundle with odd input: refusals, stale buttons, damaged saved data, failures inside Roll20, odd dice.                |
| `tests/locales.test.mjs`     | Every locale: every text, the same placeholders and commands, nothing left in English by mistake, the shared glossary's words. |
| `tests/scripts.test.mjs`     | The locale sync script (on made-up locales, `fake-locales.mjs`) and the coverage report.                                       |
| `tests/tools.test.mjs`       | The build and version scripts, kept to a temporary folder by `script-sandbox.mjs`.                                             |
| `tests/coverage.test.mjs`    | The coverage report from end to end, on a stand-in Mod (`coverage-sandbox.mjs`).                                               |

## Scripts

| Script                     | Does                                                                                    |
| -------------------------- | --------------------------------------------------------------------------------------- |
| `scripts/build.mjs`        | Builds `CRL.js` and the version folder copy with Rollup.                                |
| `scripts/bump-version.mjs` | Raises the version in `script.json` and `package.json`.                                 |
| `scripts/sync-locales.mjs` | Translates missing or reworded keys into every locale (same file in every Mod).         |
| `scripts/check-locale.mjs` | Lists what is wrong with each locale against English (`npm run check-locales`).         |
| `scripts/coverage.mjs`     | Runs the tests and writes `coverage/lcov.info` for SonarQube (with `coverage-lib.mjs`). |
