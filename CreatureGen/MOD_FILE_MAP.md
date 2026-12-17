# CreatureGen — Mod File Map

A quick reference for where to find each feature in the source.

## Entry Point & Startup

| Task                               | File           | Key function                                             |
| ---------------------------------- | -------------- | -------------------------------------------------------- |
| Roll20 event registration, startup | `src/index.js` | `start`                                                  |
| Welcome and ready cards            | `src/ready.js` | `sendStartMessage`, `buildWelcomeBody`, `buildReadyBody` |
| Journal dragged onto the map       | `src/index.js` | `handleAddGraphic`                                       |
| Public API (`CreatureGen.*`)       | `src/index.js` | `api`                                                    |
| State set-up and clean-up          | `src/state.js` | `initialiseState`, `migrateState`                        |
| 1.32's state keys                  | `src/state.js` | `dropLegacyState`                                        |
| One-Click options                  | `src/state.js` | `applyGlobalConfig`                                      |

## Reading a Statblock

| Task                                         | File                    | Key function                                 |
| -------------------------------------------- | ----------------------- | -------------------------------------------- |
| GM notes or handout text to clean lines      | `src/input.js`          | `toLines`, `decodeEntities`                  |
| Statblock text to a creature (with warnings) | `src/importer.js`       | `readStatblock`                              |
| Lines to the creature model                  | `src/parse/index.js`    | `parseStatblock`                             |
| Name line, CR, XP, size, type                | `src/parse/index.js`    | `readHeader`                                 |
| Armour Class line                            | `src/parse/index.js`    | `readArmourClass`                            |
| Section headings, wrapped lines              | `src/parse/sections.js` | `splitSections`, `headingKey`                |
| Melee and ranged attacks                     | `src/parse/attacks.js`  | `readAttackLine`, `readAttack`, `readDamage` |
| Spells and spell-like abilities              | `src/parse/spells.js`   | `readSpellBlocks`                            |
| Spell level lines ("3rd—", "1/day—")         | `src/parse/levels.js`   | `readLevelLine`, `readLevelStart`            |
| Shared text helpers                          | `src/parse/text.js`     | `splitTopLevel`, `findField`, `readItems`    |

## Making Journals and Tokens

| Task                                   | File                     | Key function                            |
| -------------------------------------- | ------------------------ | --------------------------------------- |
| Import selected tokens, one at a time  | `src/importer.js`        | `importTokens`, `runQueue`              |
| Share a journal between tokens         | `src/importer.js`        | `findSharedJournal`, `joinJournal`      |
| Import from a handout                  | `src/importer.js`        | `importHandout`                         |
| `--update`                             | `src/importer.js`        | `updateTokens`                          |
| Token dragged from a journal           | `src/importer.js`        | `onCreatureTokenAdded`                  |
| Import report and template warnings    | `src/importer.js`        | `report`, `profileFor`                  |
| New journal                            | `src/build/character.js` | `createCharacter`                       |
| Attributes, abilities, template fields | `src/build/character.js` | `fillCharacter`                         |
| `CGen_` attributes and ability list    | `src/build/plan.js`      | `attributePlan`, `abilityPlan`          |
| 1.32's abilities                       | `src/build/plan.js`      | `isLegacyAbility`                       |
| Hit points (average or rolled)         | `src/build/character.js` | `hitPointsFor`                          |
| Token: name, bars, size, vision        | `src/build/token.js`     | `tokenPlan`, `setUpToken`, `squaresFor` |

## Sheet Templates

| Task                                    | File                     | Key function                         |
| --------------------------------------- | ------------------------ | ------------------------------------ |
| Built-in templates and sheet signatures | `src/build/templates.js` | `TEMPLATES`                          |
| Creature fields a template can name     | `src/build/fields.js`    | `FIELDS`, `fieldValue`               |
| Reading a template                      | `src/build/profiles.js`  | `readProfile`, `templateKey`         |
| Finding the chosen template             | `src/build/profiles.js`  | `loadProfile`, `findProfileHandout`  |
| Copying a template into a handout       | `src/build/profiles.js`  | `templateHandoutHtml`                |
| `!creaturegen check`                    | `src/check.js`           | `runCheck`, `surveySheets`, `dryRun` |
| Choosing a better template              | `src/check.js`           | `matchShare`, `betterTemplate`       |
| **CreatureGen - Check** handout         | `src/check.js`           | `writeCheckHandout`                  |

## The Creature's Abilities

| Task                                 | File             | Key function                          |
| ------------------------------------ | ---------------- | ------------------------------------- |
| Routing `act <id> <action>`          | `src/actions.js` | `runAction`, `canAct`                 |
| Initiative and the turn order        | `src/actions.js` | `addToTurnOrder`                      |
| Saves, checks and other d20 rolls    | `src/actions.js` | `d20Card`                             |
| Attacks, criticals and confirmations | `src/actions.js` | `attack`, `swingsOf`                  |
| Concentration                        | `src/actions.js` | `concentrationFor`                    |
| Rolling and matching inline rolls    | `src/roll.js`    | `rollAll`, `inlineOrder`, `critExtra` |
| Card rows, roll boxes and rule links | `src/cards.js`   | `cardRow`, `rollBox`, `ruleLink`      |
| Dice expressions                     | `src/dice.js`    | `diceTerms`, `rollDice`               |

## Commands, Menus and Handouts

| Task                              | File                  | Key function                                                                        |
| --------------------------------- | --------------------- | ----------------------------------------------------------------------------------- |
| Parse and route commands          | `src/commands.js`     | `parseCommand`, `handleChat`                                                        |
| Menu and settings cards           | `src/menu.js`         | `showMenu`, `showSettings`, `showHelp`                                              |
| Command list                      | `src/constants.js`    | `COMMAND_LIST`                                                                      |
| Settings and their limits         | `src/state.js`        | `checkSetting`, `setSetting`                                                        |
| Help and Command Deck             | `src/journals.js`     | `buildHelpHtml`, `buildDeckHtml`, `buildLocaleButton`, `installHandouts`            |
| Chat cards and buttons            | `src/chat.js`         | `whisper`, `buildCard`, `buildLine`, `button`, `buildButtonGrid`, `buildButtonRows` |
| Shared handout and section styles | `src/styles.js`       | `HANDOUT_STYLE`, `SECTION_BAND`, `handoutHeader`, `handoutPage`                     |
| Text in each language             | `src/locales/locale/` | `en-US.js` is the source                                                            |

## Tests

| Task                                                   | File                            |
| ------------------------------------------------------ | ------------------------------- |
| Roll20 sandbox stub                                    | `tests/roll20-stub.mjs`         |
| Token and statblock builders                           | `tests/helpers.mjs`             |
| Statblock layouts (escaped, rich text, code, PDF wrap) | `tests/statblock-variants.mjs`  |
| Parser over the corpus                                 | `tests/parse.test.mjs`          |
| The Mod in the sandbox stub                            | `tests/creaturegen.test.mjs`    |
| Pure helpers                                           | `tests/units.test.mjs`          |
| Coverage report and translation check                  | `tests/scripts.test.mjs`        |
| Line coverage for SonarQube (`npm run coverage`)       | `scripts/coverage.mjs`          |
| Rewriting the expected results                         | `tests/update-expected.mjs`     |
| 1.32 over the corpus                                   | `tests/legacy/baseline-132.mjs` |
