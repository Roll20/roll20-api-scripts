# HealthColors — Developer Guide

## Project Layout

```
HealthColors/
├── HealthColors.js          built bundle (do not edit)
├── 2.6.0/HealthColors.js    the same build, kept per version
├── script.json              Mod Library metadata (version written by the build)
├── src/                     source modules (see MOD_FILE_MAP.md)
│   └── locales/locale/      one file per language; en-US.js is the source
├── tests/                   Node tests, the Roll20 stub and a preview renderer
└── scripts/                 build, version bump, locale sync and check
```

The root `HealthColors.js` and the version folder's copy are written together by the build and must stay byte-identical in every commit.

## Build and Tests

```
npm install
npm run build -- --no-bump   # bundle into HealthColors.js and 2.6.0/HealthColors.js
npm test                     # node --test tests/*.test.mjs
npm run coverage             # the tests with line coverage of src/ and scripts/, written to coverage/lcov.info for SonarQube
node scripts/check-locale.mjs   # every translation against en-US
npm run format               # Prettier over the sources, tests, scripts and docs
```

`npm run build` without `--no-bump` raises the patch version first (see `scripts/bump-version.mjs`, which keeps the whole `previousversions` history in `script.json`, newest first). Use `--no-bump` while a version is unreleased. Rollup prints circular-import warnings (install ↔ one-click ↔ effects ↔ health ↔ refresh); they are harmless, because the modules only call each other at run time.

`tests/roll20-stub.mjs` loads the built bundle in a `vm` context and fakes Roll20: objects with `get`/`set`, `findObjs` (with `caseInsensitive`), `sendChat`, the effect functions (recorded in `api.fx`), `Campaign()` with `token_markers` and `sandboxVersion`, `playerIsGM`, handouts, jukebox tracks and `globalconfig`. Build before testing. `node tests/render-preview.mjs <out.html> [language]` writes the menu, a few chat cards and the Help handout to one page, on a light and a dark background, for a quick look in a browser.

## State Structure

`state.HealthColors` holds every setting in `DEFAULTS` (src/defaults.js) plus:

| Key                 | What it holds                                                   |
| ------------------- | --------------------------------------------------------------- |
| `schemaVersion`     | `1.1.0`; a different value resets the state                     |
| `globalconfigCache` | `{lastsaved}` of the One-Click options last applied             |
| `notices`           | One-off flags; `installed` once the welcome card has been shown |
| `auraShapeApplied`  | Set once the 2.4.0 shape migration has run                      |
| `dsAttrWatch`       | Death-save watch snapshots by character ID                      |
| `dsAttrWatchActive` | Which characters are being watched                              |
| `dsFieldStatus`     | Which death-save field names this game's sheet answers          |

`state.ModOwners` (`deathSaves`, `colours`, `effects`: `HealthColors`, `DeathTracker` or `off`) is shared with DeathTracker 1.0 or later. Both Mods read it through the same rules (src/owners.js), and each calls the other's `ownersChanged()` after a change.

## Who Handles What with DeathTracker

`ownsArea(area)` decides whether HealthColors handles death saves, colours or effects. With DeathTracker installed and nothing chosen, DeathTracker handles death saves and HealthColors the colours and effects; without DeathTracker, HealthColors handles all three. `DeathTracker.isManagingDeathSaves` tells HealthColors that DeathTracker 1.0+ is present. Keep this arrangement working when changing either Mod.

## Internationalisation

All text is in `src/locales/locale/en-US.js`. Code reads it with `tr(key, vars)` (plain text) and `rich(key, vars)` (HTML: the text is escaped, `**bold**` becomes `<strong>`, values are escaped for chat so `@{…}` and `[[…]]` are shown, not run) from src/text.js; `richList` does the same for arrays. Translations were made with Claude, as for the other MidNiteShadow7 Mods: translate only changed keys, then run `node scripts/check-locale.mjs` (same keys, array lengths, `{placeholders}`, `--flags`, `!aura`, `**bold**`; no `| , { }` in `prompts.*`, which are Roll20 query labels). `scripts/sync-locales.mjs` is the house Google-translate fallback. Technical words (attribute names, effect names, marker tags, setting names, Mod names) stay in English in every language. `tests/locales.test.mjs` fails on a missing text, changed `{placeholders}`, a text left in English (its `SAME` list holds the words a language spells as English does) and on a word for token, handout or GM other than the one in the shared glossary that every Mod uses (`mod-standardisation/shared-glossary.md`; the test's `GLOSSARY` and `AVOID` tables).

## House Look

Colours are the `COLOR_*` roles in src/constants.js (the shared dark slate; HealthColors' own accent is `#76add6` with button `#2e6f96`). Chat goes through src/chat.js: `buildCard` (header with the 18 px icon), `gmWhisper`, `gmLine` (one-line message), `gmWarning`, `gmError`, `playerError`, `buildButton` (a lone button in a line of text), `button`, `buildButtonGrid`, `buildButtonRows`, `buildTable`, `buildNote` and `buildSectionLabel`. Every box takes the text direction of the language in use (`directed`), and `keepCodeLtr` (src/i18n.js) keeps commands left to right in Hebrew; wrap a range, pair or quoted value in `ltr` (src/text.js) when its order matters.

Buttons follow the house rule that neighbours are the same size and line up, with Blood and Honor's method (Steve's choice). A button is described with `button(labelHtml, command, {tone, swatch, title})` (tones: primary, secondary, off, neutral; no command makes a read-only value for `!aura settings`), and the table cell draws it, so every button in a row shares one height. `buildButtonRows` puts a label beside buttons in a fixed column of `VALUE_BUTTON_PX` (one button, or two sharing it), so every row has the same right-hand edge; `buildButtonGrid` makes equal columns, and a single leftover button spans the row. The height comes from the longest label (`buttonLines`), worked out once per card: the menu's sections return rows (`row()`) and grids (`grid()`), and `renderPanel` in src/menu.js gives them all one height. Long labels wrap inside the fixed width; they are never cut short. In a table, give the button column a fixed width (`buildTable(headers, rows, widths)`, `handoutTable(headings, rows, widths)`) and pass the same `lines` to each row's grid. The Help handout's styles are `STYLE` in src/handout.js; its header has no icon, because the icon is the handout's journal avatar. Every chat message and the handout set their own background and text colour, so they read in Roll20's light and dark themes; a unit test checks this.

The start-up message is in src/ready.js: the welcome card on first start (`notices.installed`), then the ready card only when `showReadyMessage` is on (off by default).

## Coding Standards

Prettier (single quotes, 120 columns, trailing commas), JSDoc on every function, every GM whisper sent with `noarchive`, and every other Mod looked up at use time through `globalThis`.
