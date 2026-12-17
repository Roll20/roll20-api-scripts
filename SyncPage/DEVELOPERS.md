# SyncPage — Developer Guide

## Project Layout

| Path                      | Purpose                                                                  |
| ------------------------- | ------------------------------------------------------------------------ |
| `src/`                    | ES module source. `src/index.js` is the Rollup entry point.              |
| `src/locales/locale/*.js` | Translations. `en-US.js` is the source; the others are reviewed by hand. |
| `tests/`                  | Node test runner suites (`*.test.mjs`) and the Roll20 API stub.          |
| `scripts/`                | Build, version bump and locale sync scripts.                             |
| `SyncPage.js`             | Generated bundle for the One-Click library. Do not edit.                 |
| `<version>/SyncPage.js`   | Generated snapshot for each released version.                            |
| `0.1.9/`                  | Robin Kuiper's original release. Never edit it.                          |
| `script.json`             | One-Click metadata and useroptions.                                      |

## Building and Testing

```bash
npm install
npm run build -- --no-bump   # build without changing the version
npm test
npm run coverage             # tests with line coverage of src/, writes coverage/lcov.info for SonarQube
npm run format
```

`npm run build` with no arguments bumps the patch version first; pass `--no-bump` while working, or an explicit version (`npm run build -- 1.0.1`) to release. The build writes both `SyncPage.js` and `<version>/SyncPage.js`.

Translations: edit `en-US.js`, then `npm run sync-locales -- --dry-run` to see what would change and `npm run sync-locales -- --keys a.b,c.d` to re-translate reworded keys. Every locale was read and corrected by hand in December 2026, so proofread anything new rather than re-translating whole files. Each language uses the shared glossary's one word for token, Command Deck, handout and GM (`mod-standardisation/shared-glossary.md`), the same in every MidNiteShadow7 Mod. `tests/locales.test.mjs` fails on a missing text, a changed placeholder or command, English left in a translation (apart from names and each language's reviewed `SAME` words), another word for one of the four glossary terms (Roll20's own names for GM Notes and status markers are allowed) and Hebrew vowel points. Saved values and handout names stay English: only labels are translated.

## Module Responsibilities

| Module          | Responsibility                                                                                                                |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `index.js`      | Startup, event registration, TokenMod observer, repair on start, the global `SyncPage` object.                                |
| `sync.js`       | `add`/`change`/`destroy` handlers, the add debounce, delete modes, page settings, `notify`, `onSync`, jobs.                   |
| `pair.js`       | Joining a page: adopting the source's objects, pairing by fingerprint and by character, leftovers.                            |
| `repair.js`     | `repairGroup`: drift, missing copies, source deletes, objects made while not watching, page settings.                         |
| `visibility.js` | Per-copy hide and show (GM layer or remove), hidden snapshots, turn order for recreated copies.                               |
| `copy.js`       | Reading properties, image clean-up, creating and updating copies, fingerprints, drift.                                        |
| `echo.js`       | The echo guard: values SyncPage wrote, so the client's re-save of doors and pages is ignored.                                 |
| `groups.js`     | Groups, pages, links and the reverse index (object ID → group and link), pruning.                                             |
| `players.js`    | Split party (`playerspecificpages`), moving players, saving and restoring the layout.                                         |
| `recycle.js`    | Recycle bin entries and restoring them.                                                                                       |
| `requests.js`   | Pending button requests: short IDs in buttons, data in state, single use, expiry.                                             |
| `migrate.js`    | Carrying over a 0.1 set-up: `_synced` pages, old links, GM Notes flags, custom command.                                       |
| `commands.js`   | `!syncpage` parsing and routing: a table of handlers, one small function per command.                                         |
| `ready.js`      | The first-install welcome card and the optional ready card at sandbox start (`showReadyMessage`).                             |
| `menu.js`       | Chat cards: menu, group, players, settings, status, recycle bin, repair report, help; the command list.                       |
| `journals.js`   | Help and Command Deck handouts, their icon (journal avatar) and the language buttons in the Help handout.                     |
| `state.js`      | Persistent state, the settings table's checking and group overrides, One-Click options, the coerce pass.                      |
| `chat.js`       | Chat cards (with the Mod icon), one-line messages, notes, section headings, button grids, whispers, errors.                   |
| `i18n.js`       | Translation lookup (`t`, `tRaw`), locale normalisation and text direction (right-to-left cards, commands kept left to right). |
| `constants.js`  | Build placeholders, commands, object types, property sets, the `SETTINGS` table, timings and colours.                         |
| `utils.js`      | Small helpers: escaping, parsing, IDs, value comparison.                                                                      |

Buttons line up (house method, from Blood and Honor): buttons are described with `button(label, command, options)` (`buildButton` / `buildSecondaryButton` are shortcuts) and drawn by `buildButtonGrid(buttons, columns, widthPx, lines)` (equal columns; a single leftover spans the row) or `buildButtonRows(rows, widths)` (a label, then buttons in fixed-pixel columns at the right). Each button is a one-cell table with a set height inside a cell of a fixed width, because Roll20 strips `box-sizing` and flex from chat and handouts, so a link cannot fill a cell exactly; the inner table means a row made taller by a wrapped label does not stretch the button. Its height comes from the longest label (`buttonLines`, which wraps by word using character widths measured in Roll20), so every button of a grid has one height; pass `lines` to share one height across several grids (the settings, players and show/hide cards do). Labels wrap and are never cut short. A label whose longest word is wider than its button is drawn smaller (`labelScale`, down to three quarters) so the word stays whole; Chinese, Japanese and Korean labels wrap between characters and keep their size. A `command` of `''` draws a "you are here" cell with no link; `colour` gives a cell its own colour (the show/hide cells). The Command Deck uses the same grid at `HANDOUT_BODY_PX`; every table and cell round a button sets `border:none` because Roll20's handout styles draw a white frame round them otherwise.

## Chat Text

Every name or text from the game that SyncPage shows in chat goes through `escapeForChat` (`utils.js`), which writes Roll20's chat syntax (`[[ ]]`, `@{ }`, `%{ }`, `#`, `?{ }` and so on) as HTML entities, so a page called `[[1d6]]` is shown, not rolled. Names shown inside a roll query use `queryName`, which swaps those characters for full-width look-alikes. Where a query's answer would have to be such a name, the option answers with the group's ID instead, or the query has no default (`isPlainName`). In Hebrew, `keepCodeLtr` (`i18n.js`) wraps commands and setting names so they read left to right inside right-to-left text.

## State

`state.SyncPage`:

```
{
  schemaVersion, version,
  settings: { <setting>: value },                     // from the SETTINGS table
  groups: {
    <groupId>: {
      id, name, source, pages: [source, …],
      overrides: { <group setting>: value },
      links: { <linkId>: { type, objects: { <pageId>: <objId> }, print } },
      hidden: { <linkId>: { <pageId>: { layer, snapshot?: { props, turns } } } },
      layout: { <playerId>: <pageId> },
      recycle: [ { id, at, reason, items: [ { linkId, pageId, type, props, hidden } ] } ],
      repairLog: { at, drifted, recreated, removed, dropped, mirrored, leftovers, pageSettings },
      pageOnly: [ <objId> ],
      paused,
    },
  },
  gm: { <playerId>: { lastGroup, lastPages } },
  requests: { <requestId>: { kind, gm, at, payload } },
  aliases: [ '!custom' ],
  notices: { useroptions, migrated, trueCopy, installed },
}
```

The reverse index (object ID → group and link) is kept in memory and rebuilt on start, so state stays small. `cleanState` coerces every field on start, so a hand-edited or half-written state still loads.

## Platform Notes (Jumpgate, sandbox v1.5, checked 4 November 2026)

- `createObj` and `set()` raise no events for the Mod that made them. But the client saves doors and pages again about a second after an API change, which arrives as `change:door` / `change:page`. `echo.js` drops events whose values match what SyncPage wrote.
- A Legacy path's shape reads back as the read-only `_path` but must be written as `path`.
- Roll20's Duplicate Page fires `add:*` for every object on the new page, gives drawings to the GM (`controlledby`) and recolours doors and windows. Fingerprints and drift checks ignore those keys.
- Jumpgate lights are graphics (`/images/editor/torch.svg`).
- `playerspecificpages` is `false` when no one is split, else an object. Clear it to `false` before writing a new object, or Roll20 does not notice.
- `createObj('graphic')` only takes library images (as `thumb`); marketplace images return nothing.
