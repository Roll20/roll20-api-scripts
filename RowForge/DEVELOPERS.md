# RowForge: developer notes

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

`RowForge.js` and `1.0.0/RowForge.js` are generated from `src/` by Rollup. Never edit them. `npm run build` with no arguments bumps the patch version first; use `--no-bump` until 1.0.0 is released.

`npm run coverage` runs the tests with line coverage of `src/` and `scripts/` and writes `coverage/lcov.info`, which git ignores and the local SonarQube scan reads.

## Renaming the Mod

The name is read from `script.json` at build time. `SCRIPT_NAME` gives the state key, the global object's name, the Help handout's name and, in lower case, the command word. To rename: change `name` and `script` in `script.json`, rename the folder and the built files, and replace the word in the docs, the locale file and the tests.

Two attribute names do **not** follow the Mod's name: `rowforge` and `rowforge_master`. They belong to the template format (`TEMPLATE_FORMAT.md`), which other Mods follow, so changing them would cut existing rows off from their masters.

## How it fits together

1. **Nothing but settings is kept in state.** A master is a row on a sheet; its options are in the `rowforge_master` attribute of that row; what made a row is in that row's `rowforge` attribute. So masters and rows survive a game copy (which changes character IDs) and travel with a character.
2. **`template.js`** is pure text work: `scanValues()` lists what a set of values asks for, `renderValue()` replaces placeholders, `createAdopter()` swaps a hand-typed row's references for placeholders.
3. **`forge.js`** does the sheet work: `createRow()`, `reapplyRow()`, `attachRow()`, `adoptRow()`, `trackedRows()`.
4. **`menu.js`** builds the Create button for a master and a target. Each `%%ask:...%%` becomes a Roll20 `?{...}` query in the button's link and each `%%pick:...%%` a drop-down of the target's rows, so one click asks everything and the answers arrive as `--a Label|answer` and `--p section|rowId`.

## Why text never passes through chat

A field value is read with `attribute.get('current')` and written with `setWithWorker`. Only the answers travel through chat, as the result of Roll20 queries. This is the whole point of the Mod: `}} {{`, `@{...}`, `[[...]]`, `%{...}` and `>` in a field value would be expanded or mangled in a chat command.

## Writing a row

`writeField()` in `forge.js` creates each attribute empty and then sets it with `setWithWorker`, because sheet workers do not run for `createObj`. The tracking attribute is written with a plain `set`.

Do not rely on the workers. In live testing on the Pathfinder Second Edition by Roll20 sheet the sheet's workers do start when a Mod sets an attribute with `setWithWorker`, but they stop with an error before writing anything: `TypeError: Cannot read properties of undefined (reading 'trained')` inside Roll20's own `getTranslationByKey`, called from the sheet's `calcProficiencyDisplay`. The Mod sandbox (v1.5) has no translations loaded for the sheet, so any worker that asks for a translated word fails. The error is in the Mod console. That sheet's built-in roll text also differs from what its workers write. That is why `skipFields` is empty by default, and why `onceFields` exists: a field the sheet calculates is written once so the row is complete, then left to the sheet.

## Re-apply and hand-made changes

A master's calculations live in its options (`calc`, field name to text), not in its row: `masterFields()` puts each one in place of what the row holds, so everything downstream (what a master asks, making a row, re-applying) sees one list of fields. They are kept out of the row because the sheet overwrites calculated fields with the template character's own numbers when a master is edited in the browser.

`createRow()` stores a hash of every value it writes (`applied`). `reapplyRow()` writes a field only when the row's value is empty, or still has the stored hash; otherwise the field was changed on the sheet and is reported as kept. `--force` skips that check. Written-once fields are left out of a re-apply altogether.

## Row positions

`listRows()` in `sheet.js` orders rows as Roll20 does for `$n`: the IDs in `_reporder_repeating_<section>` first, then the rest in the order their attributes were created. `adopt` depends on this to recognise a row's references to itself.

## Chat pitfalls

- Sheet text shown in a menu goes through `escapeForChat()`, which also escapes `*` (Roll20 reads `*text*` as italics).
- A query with one option is shown by Roll20 as a text box, so `createCommand()` in `menu.js` uses a lone row without asking.
- Query option labels go through `escapeQueryLabel()`.

## Languages

`src/locales/metadata.js` lists the languages; only English is there. To add one, add its definition, its file under `src/locales/locale/` and its import in `src/locales/index.js`.
