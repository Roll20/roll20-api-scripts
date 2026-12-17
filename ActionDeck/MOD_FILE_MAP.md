# ActionDeck: file map

| File                                                    | What it holds                                                                                                           |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `ActionDeck.js`                                         | The built Mod. Generated; do not edit.                                                                                  |
| `1.0.0/ActionDeck.js`                                   | The same build, kept per version.                                                                                       |
| `script.json`                                           | Roll20 One-Click details.                                                                                               |
| `src/index.js`                                          | Start-up, event wiring, keeping decks in step with the sheet, the public `ActionDeck` object.                           |
| `src/constants.js`                                      | Names, limits, settings and their choices, colours.                                                                     |
| `src/state.js`                                          | `state.ActionDeck`: settings, decks, macros, undo list, loaded packs, converted rows.                                   |
| `src/commands.js`                                       | `!actiondeck` and its sub-commands.                                                                                     |
| `src/menu.js`                                           | Chat menus: main menu, deck wizard, settings, packs, macros.                                                            |
| `src/deck.js`                                           | The deck model: entries, their names and buttons, adding, scanning, removing and undo.                                  |
| `src/render.js`                                         | Drawing a deck into its handout, sharing it, the journal-folder check.                                                  |
| `src/steps.js`                                          | What a press does: post a card, use ammunition, change a counter.                                                       |
| `src/layout.js`                                         | Building a card from one of the sheet's rolls.                                                                          |
| `src/resolve.js`                                        | Reading `@{...}` references, lifting prompts, reading roll-template pairs.                                              |
| `src/maths.js`                                          | Working out dice-free nested rolls.                                                                                     |
| `src/sheet.js`                                          | Attributes, repeating rows, who controls a character.                                                                   |
| `src/packs.js`                                          | Choosing a pack; writing packs to and loading them from handouts.                                                       |
| `src/packs/pf2e-roll20.js`                              | The Pathfinder Second Edition by Roll20 pack.                                                                           |
| `src/packs/pf2e-roll20.rolls.js`                        | That sheet's roll button text. Generated from the sheet.                                                                |
| `src/packs/pf2e-roll20.defaults.js`                     | That sheet's starting row field values. Generated from the sheet.                                                       |
| `src/packs/generic.js`                                  | The pack for any other sheet.                                                                                           |
| `src/convert.js`                                        | Row conversions and putting rows back.                                                                                  |
| `src/template.js`                                       | Row templates: finding and replacing `%%…%%` placeholders. Pure text; shared with RowForge.                             |
| `src/templates.js`                                      | Row templates: masters, making a row, re-applying, deleting, adopting a row as a master.                                |
| `src/templatecommands.js`                               | Row templates: `!actiondeck templates`, `!actiondeck template ...` and their menus.                                     |
| `src/macros.js`                                         | Making macros and token actions from deck buttons.                                                                      |
| `src/outcome.js`                                        | Targets: judging a roll against a target's defence once Roll20 has made it.                                             |
| `src/shared.js`                                         | Shared decks that belong to no character.                                                                               |
| `src/journals.js`                                       | The Help handout, with its language buttons.                                                                            |
| `src/ready.js`                                          | The welcome card (first install) and the ready card at load (setting `showReadyMessage`).                               |
| `src/chat.js`                                           | Chat cards, buttons and whispers.                                                                                       |
| `src/i18n.js`, `src/locales/`                           | Translations, the built-in packs' words (`packWord`) and right-to-left Hebrew. `locale/en-US.js` is the source.         |
| `src/utils.js`                                          | Small helpers.                                                                                                          |
| `tests/roll20-stub.mjs`                                 | A stand-in Roll20 sandbox.                                                                                              |
| `tests/helpers.mjs`                                     | The test game and readers for decks and cards.                                                                          |
| `tests/fixtures/pf2e-character.json`                    | A cut-down Pathfinder character.                                                                                        |
| `tests/actiondeck.test.mjs`                             | Decks, strike cards, prompts, ammunition, counters, macros.                                                             |
| `tests/kinds.test.mjs`                                  | Spells, alchemy, actions, checks, NPCs, undo, packs, conversion, sharing, sync, folders.                                |
| `tests/more.test.mjs`                                   | Copying a deck, section-wide settings, shared decks, targets and outcomes.                                              |
| `tests/templates.test.mjs`                              | Row templates: placeholders, create, wizard, re-apply, delete, adopt, pack defaults.                                    |
| `tests/templatecalc.test.mjs`                           | Row templates: calculations, attributes, fields written once.                                                           |
| `tests/templateoptions.test.mjs`                        | Row templates: calculations kept in a master's options, bare names, `%%field:name%%`.                                   |
| `tests/units.test.mjs`                                  | Pure helpers loaded from `src/`: command parsing, calculations, placeholders, state migration.                          |
| `tests/house.test.mjs`                                  | The house look: welcome and ready cards, One-Click checkbox, icon, language buttons, light and dark themes.             |
| `tests/features.test.mjs`                               | Changing buttons, counters and ammunition in the wizard, the macro list, game events, sums.                             |
| `tests/refusals.test.mjs`                               | Commands that name something missing or not the player's: each says why and changes nothing.                            |
| `tests/load.test.mjs`                                   | How much ActionDeck asks of Roll20 at once: decks drawn one at a time.                                                  |
| `tests/rtl.test.mjs`                                    | Hebrew cards, messages and handouts from right to left.                                                                 |
| `tests/packwords.test.mjs`                              | The built-in packs' words in other languages; saved words stay English.                                                 |
| `tests/tools.test.mjs`                                  | The locale checker, English left in translations, the shared glossary words, coverage helpers.                          |
| `tests/scripts.test.mjs`, `tests/script-sandbox.mjs`    | The translator, build and version bump, run in a temporary folder.                                                      |
| `tests/coverage.test.mjs`, `tests/coverage-sandbox.mjs` | The coverage report from end to end.                                                                                    |
| `scripts/`                                              | Build, version bump, coverage (`coverage.mjs`, `coverage-lib.mjs`), locale checker and translator (`sync-locales.mjs`). |
