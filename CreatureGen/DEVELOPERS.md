# CreatureGen — Developer Guide

## Project Layout

| Path                       | Purpose                                                                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/`                     | ES module source. `src/index.js` is the Rollup entry point.                                                                                                      |
| `src/parse/`               | The statblock parser: pure functions, no Roll20 calls.                                                                                                           |
| `src/build/`               | Making journals, attributes, abilities and tokens; sheet templates.                                                                                              |
| `src/locales/locale/*.js`  | Translations. `en-US.js` is the source; the others follow it.                                                                                                    |
| `tests/`                   | Node test runner suites (`*.test.mjs`), helpers, the Roll20 stub and the corpus.                                                                                 |
| `tests/statblocks/`        | 29 statblocks from the Archives of Nethys (Open Game Content), and `expected/`.                                                                                  |
| `tests/legacy/`            | 1.32 run in a stub over the corpus, for comparison (`npm run baseline`).                                                                                         |
| `scripts/`                 | Build, version bump, coverage and locale check/sync scripts.                                                                                                     |
| `CreatureGen.js`           | Generated bundle for the One-Click library. Do not edit.                                                                                                         |
| `<version>/CreatureGen.js` | Generated snapshot for each released version.                                                                                                                    |
| `1.0/` … `1.32/`           | Ken L.'s releases (`cgen.js`, `cgen_confirm.js`), as published. Never edit them. Each also has a `CreatureGen.js`: the two files joined, for `previousversions`. |
| `script.json`              | One-Click metadata and useroptions.                                                                                                                              |
| `LICENSE`                  | The GNU General Public License version 3. CreatureGen is GPL-3.0-or-later.                                                                                       |
| `tests/statblocks/OGL.md`  | The Open Game License notice for the test statblocks.                                                                                                            |

`1.32/` is Riley D.'s 2017 copy of 1.32 with Dan Power's `CGen_` prefix, the version Ken's forum thread links to. Ken's `cgen_tmp.js` (chat-card art, not under the GPL) is deliberately left out. `script.json` lists 1.0 to 1.32 in `previousversions`; Roll20 needs the same file name in every version folder, so each holds a `CreatureGen.js` made of Ken's `cgen.js` and `cgen_confirm.js`, unchanged, under a one-line note. They are history: in today's Roll20 they crash on import, as 1.32 does.

**Licence:** Ken released CreatureGen under the GPL version 3 or later, and 2.0.0 ports his parser, so it stays GPL-3.0-or-later even though the repository's README describes its scripts as MIT. The build puts the copyright and licence notice at the top of `CreatureGen.js` (the banner in `rollup.config.js`).

## Building and Testing

```bash
npm install
npm run build -- --no-bump   # build without changing the version
npm test
npm run coverage             # tests with line coverage, writes coverage/lcov.info for SonarQube
npm run format
node scripts/check-locale.mjs
```

`npm run build` with no arguments bumps the patch version first; pass `--no-bump` while working, or an explicit version to release. The build writes both `CreatureGen.js` and `<version>/CreatureGen.js`. The sandbox tests run the built bundle, so build before testing.

`node tests/update-expected.mjs` rewrites `tests/statblocks/expected/` from the current parser. Read the diff before keeping it.

## Module Responsibilities

| Module               | Responsibility                                                                                                                          |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `index.js`           | Start-up, event registration, guarded handlers and the global `CreatureGen` object.                                                     |
| `input.js`           | GM notes and handout text to clean lines: entities, escapes, `<p>`/`<br>`/`<pre>`, dashes and signs.                                    |
| `parse/index.js`     | `parseStatblock`: lines to the creature model (name, CR, size, defence, offence, statistics, ecology, specials).                        |
| `parse/sections.js`  | Finds the section headings in any case and splits the statblock; joins wrapped lines.                                                   |
| `parse/attacks.js`   | Melee and ranged lines: options, "2 claws", iterative bonuses, damage, criticals and riders.                                            |
| `parse/spells.js`    | Spell and spell-like ability blocks: caster level, concentration, levels, DCs and uses.                                                 |
| `parse/levels.js`    | Spell level lines ("3rd—", "0 (at will)—", "1/day—"), shared by the section splitter and the spell reader.                              |
| `parse/text.js`      | Shared parsing helpers: splitting at the top level, numbers, counts, names.                                                             |
| `build/character.js` | Making and rebuilding a journal: attributes, abilities, notes, and the sheet template's attributes.                                     |
| `build/plan.js`      | Which `CGen_` attributes and abilities a creature gets; recognising 1.32's abilities.                                                   |
| `build/fields.js`    | The creature fields that sheet templates can name (`FIELDS`, `fieldValue`).                                                             |
| `build/templates.js` | The built-in sheet templates, written in the template language, with each sheet's signature attributes.                                 |
| `build/profiles.js`  | Reading a template (`readProfile`), finding its handout and making one from a built-in template.                                        |
| `build/token.js`     | The token: name, bars, size from space or size, vision and darkvision, default token.                                                   |
| `importer.js`        | Import, `--from-handout` and `--update`, one token at a time; tokens dragged from the journal.                                          |
| `actions.js`         | What the abilities do: initiative, saves, attacks, skills, spells, specials, statblock and describe cards.                              |
| `roll.js`            | Rolling through `sendChat` and matching the results to the order they were written in.                                                  |
| `cards.js`           | Card pieces: roll boxes, rows, notes and rule links.                                                                                    |
| `check.js`           | `!creaturegen check`: the sheet survey, the dry run and the **CreatureGen - Check** handout.                                            |
| `commands.js`        | `!creaturegen` parsing (1.32's single-dash options included) and routing.                                                               |
| `menu.js`            | Chat cards: menu, settings, command list.                                                                                               |
| `ready.js`           | The welcome card (first start) and the ready card (`showReadyMessage`).                                                                 |
| `journals.js`        | Help and Command Deck handouts, with the Help handout's language buttons.                                                               |
| `state.js`           | Persistent state, setting validation, One-Click options, removal of 1.32's state keys.                                                  |
| `dice.js`            | Dice expressions and rolled hit points.                                                                                                 |
| `chat.js`            | Chat cards with the Mod icon, one-line messages, aligned buttons (`button`, `buildButtonGrid`, `buildButtonRows`), whispers and errors. |
| `i18n.js`            | Translation lookup (`t`, `tRaw`), locale normalisation and text direction.                                                              |
| `constants.js`       | Build placeholders, the command, defaults, choices, colours, link sites and timings.                                                    |
| `utils.js`           | Small helpers: escaping, number parsing, players, GM checks.                                                                            |

## State

`state.CreatureGen`:

```js
{
  schemaVersion: 1,
  version: '2.1.0',
  settings: { language, hpBar, acBar, hitPoints, playersSeeHp, showName, resize, vision,
              defaultToken, shareJournals, rollsTo, cardStyle, critConfirm, links, profile,
              showReadyMessage },
  notices: { useroptions: {}, legacyMigrated: false },
}
```

`migrateState` fills in anything missing, puts broken settings back to their defaults and drops unknown keys. 1.32's `state.cgen_design` and `state.cgen_attack` are removed once, with a note to the GM.

## Journals

- An import first looks for a journal to share (`findSharedJournal` in `importer.js`): a CreatureGen 2 journal with the creature's name (ignoring case), for the same player, not archived, and, with `shareJournals` at `match`, the same statblock lines. The oldest match wins. A batch keeps the statblocks it has made or read in a map, so it never reads back GM notes it has just written. A token that joins is set up from the journal's stored creature with its own hit points, and the default token is left alone. `check` asks the same function, and remembers the journals the earlier tokens would make.
- Every journal gets the `CGen_` attributes listed in `build/plan.js`, with the same names as 1.32's, so existing macros keep working. `CGen_CGEN` marks a journal CreatureGen made (1.32 set it to `true` too).
- `CGen_data` holds the parsed creature as JSON, with `meta.abilities` naming the abilities CreatureGen made. The abilities read it, so they never depend on the sheet.
- Each ability is `!creaturegen act <character ID> <action>`. A rename changes nothing.
- The statblock is kept in the journal's GM notes, one paragraph per line, for `--update`. The text above the name line goes into the bio.
- `--update` removes only the abilities listed in the old `CGen_data`, or 1.32's by name (`isLegacyAbility`), and keeps the rest.

## Sheet Templates

A template is a list of lines read by `readProfile`:

- `field = attribute`, or `field = attribute|max` for the maximum;
- `skill:<Name> = attribute`;
- `"value" = attribute` for a fixed value;
- `extends <key or sheet name>` on the first line only;
- `skip attribute[|max]`;
- `#` starts a note. A later line for the same attribute and max replaces an earlier one.

Built-in templates live in `build/templates.js` as `{ name, text, note?, signature }`. `signature` lists attributes that only that sheet makes; `check.js` uses them to recognise the game's sheet. `note` names a warning shown after an import (`pressParse` for Pathfinder Community).

`fillCharacter` writes every template value as **text**. The Pathfinder Community sheet's Parse treats its import fields as text and stops at the first number.

To add a built-in template: add an entry to `TEMPLATES`, list it in the Help handout's `profiles.builtIn`, and add a test that reads it without unknown lines.

## Public API

```js
CreatureGen.version; // '2.1.0'
CreatureGen.parse(text); // the creature model, or null; touches nothing in the game
CreatureGen.creature(characterId); // the creature stored on a CreatureGen journal, or null
```

`parse` accepts plain text, HTML or escaped GM notes, as the importer does. The model's shape is what `tests/statblocks/expected/*.json` holds.

## Platform Notes (Jumpgate, sandbox v1.5, December 2026)

- `createObj('character')` results have no `obj.changed`. 1.32's `fixNewObject` read it and crashed every import.
- Token GM notes from the rich-text editor are HTML paragraphs, sometimes `escape()`d as well; older notes are escaped text with `<br>`; "code" formatting gives one `<pre>`. `input.js` handles them all.
- Roll20 does not return a message's `inlinerolls` in the text's order: four rolls came back as `$[[0]] $[[2]] $[[1]] $[[3]]`. `inlineOrder` follows the `$[[n]]` markers. The test stub stores rolls backwards so the tests catch a regression.
- A journal dragged onto the map gets its `represents` and bars after `add:graphic`, so the token is looked at after `ADD_GRAPHIC_DELAY_MS`.
- Vision uses the Updated Dynamic Lighting fields (`has_bright_light_vision`, `has_night_vision`, `night_vision_distance`); `light_hassight` alone does nothing in Jumpgate. Low-light vision sets the token's Light Multiplier, `light_sensitivity_multiplier`, to 200 (Updated Dynamic Lighting), and `light_multiplier` to 2 for the old lighting.
- **Pathfinder by Roll20 sheet (v1.303):** its workers cannot run in the Mod sandbox (`getTranslationByKey('str-u')` fails at start), so a Mod must write totals, not inputs. With `npc` = 1 the sheet's recalculations leave the character alone; without it, the first open zeroes `hp`, `hp_max` and `sr` and shows the creation prompt unless `l1mancer_status` = `completed`. The template sets both, as the sheet's "Create an NPC" button does.
- **Pathfinder Community sheet (v1.84):** a Mod cannot press its Parse button, so the GM does. Parse needs text values. Its recalc after Parse works out NPC hit points again at the "auto HP" percentage (half dice by default) while keeping Parse's correction to the statblock's total, so the total comes out wrong (Troll 63 → 42). The sheet's first-open set-up resets that percentage on new characters, so the template ticks `npc_parse_no_recalc` ("Manual Recalc after Parse") instead. Its attack rows are `repeating_weapon`.
- A browser profile copied for automation can show a character's attributes as they were when it first loaded them, and the Community sheet then makes its defaults again. Judge sheet contents in a fresh browser.
- A Mod with a syntax error stops the whole sandbox, and the console shows nothing. The scripts page's console stops updating while it sits in a background tab.
- The handouts' journal icon (`HANDOUT_ICON_PATH` in `constants.js`) is a 100 px copy of the Mod's icon in MidNiteShadow7's Roll20 library. Roll20 stores a handout's icon as `max.webp` with a number added, so the check for an icon already set matches the `/images/<id>/<key>/` path.

## Translations

`en-US.js` is the source. After changing English text, translate the changed keys in every other locale and run `node scripts/check-locale.mjs`. It checks that every key is present, that array lengths match, that placeholders (`{name}`), flags (`--update`), `!creaturegen` and `CGen_` names are kept, that `prompts.*` has no characters that break Roll20 queries, that nothing is left in English (the `SAME` list holds words that really are the same in a language), and that no translation uses another word for token, Command Deck, handout or GM than the one in the shared glossary that all MidNiteShadow7 Mods follow (`OTHER_WORDS`). README changes must be carried into the `handout` section, which builds the Help handout.

Statblock keywords stay English: the parser reads English statblocks.
