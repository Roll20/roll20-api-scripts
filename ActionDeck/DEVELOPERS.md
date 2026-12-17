# ActionDeck: developer notes

## Build and test

```bash
npm install
```

```bash
npm run build -- --no-bump
```

```bash
npm test
```

```bash
npm run coverage
```

`npm run coverage` runs the tests and writes their line coverage of `src/` to `coverage/lcov.info` (ignored by git), which the SonarQube scan reads.

`ActionDeck.js` and `1.0.0/ActionDeck.js` are generated from `src/` by Rollup. Never edit them. `npm run build` with no arguments bumps the patch version first; use `--no-bump` until 1.0.0 is released.

## How it fits together

1. **State** (`state.ActionDeck`) holds the settings, one deck per character (a list of entries), the macros ActionDeck made, the undo list, loaded packs and converted rows. A deck's handout is only a drawing of its state.
2. **Packs** describe a character sheet as data. `packFor(characterId)` picks one.
3. **Deck buttons** are worked out from an entry and its pack by `entryButtons()` in `deck.js`. The handout, the chat view and macros all use that one list, so they always send the same commands.
4. **A press** arrives as `!actiondeck use <character> <entry> [--v <button>] [--q <key>|<answer>]`. `steps.js` checks who pressed, `layout.js` builds the card and `sendChat` posts it.

## Why ActionDeck resolves everything itself

Found by testing in a live game (Jumpgate, sandbox v1.5):

- A Mod's `sendChat` cannot fire a sheet roll (`%{Character|repeating_..._ATTACK}` gives "Unable to find sheet action").
- A Mod's `sendChat` cannot resolve `@{Character|repeating_<section>_<row id>_<field>}`. Nothing is posted and the console logs `{}`.
- A Mod cannot ask a `?{...}` prompt.
- A Mod's message fails when a nested roll comes straight after a `[`, as in `[[1t[[[{0,0}>1]]Name]]]`.

So `resolve.js` replaces every `@{...}` itself, `deck.js` lifts each prompt into the button's link (keyed by the prompt's name, as Roll20 asks once per name), and `maths.js` works out dice-free nested rolls before sending. Sheet rolls that must stay sheet rolls (critical damage, Initiative) are direct `~character|roll` links in the handout, which Roll20 runs as the player who clicked.

## Roll-template text

`parsePairs()` in `resolve.js` reads `{{key=value}}` pairs the way Roll20 does: a value ends at the first `}}` that is not inside a single `{...}` (so `^{attack}}}` keeps its brace), text between pairs is ignored, and a key given twice keeps its last value. That is what makes template text typed into a sheet field behave as it does on the sheet's own roll.

## Targets and outcomes

A Mod cannot see the result of a roll it sends. So a card with a target carries an extra pair, `{{actiondeck=<tag>}}`, which roll templates ignore. Roll20 makes the rolls and delivers the finished message to `chat:message` with `inlinerolls`; `outcome.js` finds the tag, reads the roll named by the pack's `outcome.roll`, and compares its total with the target's `outcome.defence` attribute. The target's token ID comes from `@{target|token_id}` in the button's link.

## Writing a pack

A pack is a plain object. `src/packs/pf2e-roll20.js` is the model.

| Key                  | Meaning                                                                                                                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`, `name`         | ID (letters, digits, `-`, `_`) and display name.                                                                                                                                                                                                 |
| `detect`             | Attribute names; a character with any of them is on this sheet.                                                                                                                                                                                  |
| `whisperAttr`        | Attribute holding `/w gm` when the sheet whispers rolls.                                                                                                                                                                                         |
| `npc`                | `{ attr, value }`: when the attribute has the value, buttons use their `npcRoll`.                                                                                                                                                                |
| `rolls`              | The text of the sheet's roll buttons, keyed `"<section>\|<roll name>"`; an empty section for rolls of the character as a whole.                                                                                                                  |
| `defaults`           | Starting values of row fields, by section. Every field the sheet defines in a section should be listed, even when empty: a name listed here is read from the row, never from the character.                                                      |
| `sections`           | Repeating sections: `label`, `group`, `nameField`, `buttons`, and optionally `scan`, `ammo`, `quantityField`.                                                                                                                                    |
| `sections.*.buttons` | `{ id, label, roll }` plus `npcRoll`, `sheet` (always the sheet's own roll), `when` (row field that must be set), `free` (uses no ammunition). One must have `id: 'main'`.                                                                       |
| `checks`             | Rolls of the character as a whole: `{ label, group, sheet }`, keyed by roll name.                                                                                                                                                                |
| `items`              | Where counted items live: `{ section, nameField, quantityField }`.                                                                                                                                                                               |
| `resources`          | Counters: `{ label, min, max }` or `maxFromSheet`. `scanResources` lists those a new deck gets.                                                                                                                                                  |
| `templates`          | Row templates: `{ skip, nameFields }`. `skip` lists field patterns left for the sheet to fill in (`*` for any run of characters; `[]` copies everything); `nameFields` the fields that can hold a row's name in sections the pack does not list. |
| `recipes`            | Row conversions: `{ label, sections, fields }`. Field text can use `<<old:field>>`, `<<row>>`, `<<section>>`, `<<character>>`.                                                                                                                   |

### Refreshing the Pathfinder pack after a sheet update

`pf2e-roll20.rolls.js` and `pf2e-roll20.defaults.js` were read from the sheet in a running game. Open a character sheet, and in the sheet's frame read:

- every `button[type=roll]`: its `name` (without `roll_`), the `data-groupname` of its `.repcontainer` if it is in one, and its `value`;
- inside each `fieldset[class*="repeating_"]`, every `attr_` input, select and textarea with its starting value.

## Row templates

`template.js` is the placeholder code and touches nothing in Roll20; `templates.js` reads and writes sheets; `templatecommands.js` is chat. The format is RowForge's (`RowForge/TEMPLATE_FORMAT.md` in that Mod's folder), and the attribute names are the format's whatever Mod wrote them: `repeating_<section>_<row>_rowforge` holds what made a row (master, name, answers, a hash of each value written) and `repeating_<section>_<master row>_rowforge_master` a master's options. Nothing is kept in `state.ActionDeck` except the two settings, so rows made by either Mod can be re-applied by the other.

A master's calculations can live in its options (`calc`, field name to text) instead of its row: `masterFields()` in `templates.js` puts each one in place of what the row holds, so everything downstream (what a master asks, making a row, the preview, re-applying) sees one list of fields. They are kept out of the row because the Pathfinder sheet overwrites calculated fields with the template character's own numbers when a master is edited in the browser. `src/template.js` is RowForge's file under ActionDeck's own heading: when the format changes, copy the body again.

Found by testing in a live game:

- The Pathfinder Second Edition by Roll20 sheet does not recalculate a row a Mod has written, with `setWithWorker` or with ChatSetAttr; its worker throws in the sandbox (`TypeError ... reading 'trained'`). The roll formulas it stores in a row are not the ones in its HTML (the stored first attack includes the row's "other" modifier, the built-in one does not). So that pack's `templates.skip` is empty.
- Roll20 drops a chat button whose link holds a word, a colon and another word (`pick:bombs`, `%%ask:Name%%`): it reads the link as an address of an unknown kind. A colon followed by a space, and `%%` alone, are fine. So buttons send `--name ask` and `--name from <section>`, and `queryText()` writes colons inside prompts as `&#58;`.
- Roll20 reads row IDs without regard to case, and splits attribute names on `_`. `newRowId()` makes IDs with no `_` that never repeat an earlier one in any case.
- Objects a Mod creates raise no `add:` events, so a row made from a master is not offered to the GM a second time by the new-row sync.

## Translations

`src/locales/locale/en-US.js` is the source. Text used inside a prompt must not contain `,`, `|`, `{` or `}`. `npm run sync-locales` (`scripts/sync-locales.mjs`) adds missing keys to the other languages and drops keys English no longer has.

The built-in packs' words (button, section, check, counter and result names) are translated by `packWord()` in `src/i18n.js`: it camel-cases the English text and looks it up under `packWords` ("Melee strikes" is `packWords.meleeStrikes`). Text with no entry, such as a row name or a GM's own pack, is shown as it is. Saved decks, packs and macro names keep the English; only what is shown changes.

Every language uses the shared glossary's word for token, handout and GM (`mod-standardisation/shared-glossary.md`), the same in all of MidNiteShadow7's Mods. `tests/tools.test.mjs` fails when a language uses another of those words, leaves English text in place by mistake, or loses a key or placeholder.

Hebrew reads from right to left. `buildCard`, `buildLine`, `whisperWarning`, `whisperError` and the handouts set the direction, and pass their finished HTML through `keepCodeLtr` (`src/i18n.js`), which keeps commands, sums and English left to right. It relies on `<` and `>` being escaped in text and attributes. A style that names a side goes through `sideStyle`. Other languages get nothing added.

## Conventions

- One command word, `!actiondeck`. No aliases.
- Sheet text shown in chat goes through `escapeForChat()`; text in handouts through `escapeHtml()`.
- Every event handler is wrapped by `guarded()` in `index.js`, so one failure is logged and the sandbox keeps running.
- Every Mod-run step checks that the player controls the character, whatever the handout shows.
- Roll20 stops a sandbox that stays busy too long, and each `getAttrByName` takes it several milliseconds. Decks are drawn one at a time with a pause between them, and a sheet's starting values are read once (`tests/load.test.mjs`).
