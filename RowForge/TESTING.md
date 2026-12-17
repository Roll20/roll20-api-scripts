# RowForge: testing

## Automated tests

```bash
npm run build -- --no-bump
```

```bash
npm test
```

```bash
npm run coverage
```

The tests load the built `RowForge.js` into a stand-in sandbox (`tests/roll20-stub.mjs`). Build first: the tests run the built file, not `src/`. `npm run coverage` runs the same tests against a source-mapped build and writes `coverage/lcov.info` for the local SonarQube scan.

The build and version scripts are tested for real (`tests/build.test.mjs`): `tests/write-elsewhere.mjs` sends everything they write to a temporary folder, so the Mod's own files are never changed.

## Checks in a live game

These cannot be tested outside Roll20. Use a game on a sheet that keeps its rows as attributes (tested: Pathfinder Second Edition by Roll20), Jumpgate, Mod sandbox v1.5, with a template character and one other character that has a token.

1. Select the template character's token, type `!rowforge` and press **Use the selected token as the template character**.
2. `!rowforge adopt --row <character>|<section>|<row name> --as Master Test --link <linked section>`: a master appears on the template character with `%%row%%` and `%%pick:...%%` where the positions were. The original row is unchanged.
3. Select the other character's token, type `!rowforge`: each master has a **Create** button.
4. Press **Create** on a master that asks and picks: Roll20 asks each question once, and the pick lists that character's rows by name.
5. Open the sheet: the new row is at the end of its section, with every code as typed in the master and IDs where the placeholders were.
6. Roll the new row from the sheet and roll the row it was modelled on: the cards have the same parts.
7. Change a field of the master on the sheet. **Details**, **Preview re-apply**: the field is listed and nothing changes. **Re-apply to all**: the row changes.
8. Change a field of the row on the sheet and a different field of the master, then re-apply: the master's change arrives and the field changed on the row is listed as left alone. **Overwrite hand-made changes too** replaces it.
9. Set a written-once list with `!rowforge master --master <master> --once <field>`, change that field in the master, re-apply with `--force`: the row's field is not touched.
10. `!rowforge master --master <master> --calc <field>|%%calc:level+2%%` and make a row: the field holds the number for that character, and **Details** lists the calculation. Edit another field of the master on the sheet, make a second row: the calculation still works. Put `%%calc:@{weapon}+1%%` (a name that holds text) in a field: the row is not made and the reply names the field.
11. `!rowforge rows`: the row is listed under its master. **Forget** unlinks it; **Delete** (on another row) removes it from the sheet.
12. `!rowforge attach` an old hand-typed row to a master, preview a re-apply, and check that `delete` refuses it.
13. As a player, type `!rowforge`: refused.
14. Open the **RowForge - Help** handout and check it matches the README.
15. Check the Mod console for errors after each step.

## Found in live testing (2026-11-11)

- On the Pathfinder Second Edition by Roll20 sheet the sheet's workers do start when a Mod sets an attribute with `setWithWorker`, but they stop with an error before writing anything: `TypeError: Cannot read properties of undefined (reading 'trained')` inside Roll20's own `getTranslationByKey`, called from the sheet's `calcProficiencyDisplay`. The Mod sandbox (v1.5) has no translations loaded for the sheet, so any worker that asks for a translated word fails. The error is in the Mod console. ChatSetAttr is affected in the same way. That is why every field is copied by default. Checked again on 2026-11-12 by changing one field at a time on a test row (rank to untrained, item bonus, damage type off, damage dice, agile): each change starts the worker and each fails, on a different translated word (`'b'`, then `'CIRCUMSTANCE'`), so no order of writes from a Mod makes the sheet recalculate a row.
- `%%...%%` text survives Roll20's chat in a command and in a button link.
- Roll20's chat shows `*_display, *_roll` with the middle in italics, so replies escape asterisks.
- Roll20 shows a query with a single option as a text box, so a pick with one row to choose uses it without asking.

## Known limits

- Numbers the sheet calculates per character arrive as they stand in the master unless the master uses `%%calc:…%%`. A calculated number is right when the row is made; later changes are left to the sheet.
- Beacon sheets are not supported.
