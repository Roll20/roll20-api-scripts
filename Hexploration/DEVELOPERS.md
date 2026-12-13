# Hexploration — Developer Guide

## Project Layout

| Path                        | Purpose                                                                   |
| --------------------------- | ------------------------------------------------------------------------- |
| `src/`                      | ES module source. `src/index.js` is the Rollup entry point.               |
| `src/locales/locale/*.js`   | Translations. `en-US.js` is the source; the others are generated.         |
| `tests/`                    | Node test runner suites (`*.test.mjs`) and the Roll20 API stub.           |
| `scripts/`                  | Build, version bump and locale sync scripts.                              |
| `Hexploration.js`           | Generated bundle for the One-Click library. Do not edit.                  |
| `<version>/Hexploration.js` | Generated snapshot for each released version.                             |
| `1.0/` … `1.3/`             | Ada Lindberg's original releases, kept for the One-Click version history. |
| `script.json`               | One-Click metadata and useroptions.                                       |

## Module Responsibilities

| Module         | Responsibility                                                                                  |
| -------------- | ----------------------------------------------------------------------------------------------- |
| `index.js`     | Event registration, startup (`checkInstall`), public `Hexploration` API, TokenMod observer.     |
| `commands.js`  | `!hexploration` and v1 command parsing and routing, chat menus and cards.                       |
| `constants.js` | Build placeholders, command names, defaults, limits and colours.                                |
| `state.js`     | Persistent state, config validation, v1 migration, hex records and the in-memory path index.    |
| `grid.js`      | Pure hex geometry: offset/cube conversion, pixel lookup, distance, lines, ranges, calibration.  |
| `polygon.js`   | Pure path maths: Legacy `path` and Jumpgate `pathv2` to page-space rings, point-in-polygon.     |
| `paths.js`     | Roll20 path I/O for both path types, hex drawing and layer fallback.                            |
| `context.js`   | Builds a page's grid (with calibration) and the page context used by commands.                  |
| `hexes.js`     | Fill, inverse fill, conceal, reset, undo, rescan, calibrate and startup pruning.                |
| `reveal.js`    | Which tokens reveal, route and footprint calculation, line of sight, glimpse and announcements. |
| `locations.js` | Named hexes, GM labels, hidden location tokens and pending locations.                           |
| `cover.js`     | Hides player-visible names, bars and auras of tokens under covered hexes, and restores them.    |
| `journals.js`  | Help and Command Deck handouts, named in the GM's language.                                     |
| `ready.js`     | The welcome card on first install and the optional ready card at each start.                    |
| `buttons.js`   | Aligned buttons for cards and handouts: one size per table, long words shrunk to stay whole.    |
| `chat.js`      | Chat cards, buttons, whispers and errors.                                                       |
| `i18n.js`      | Translation lookup (`t`, `tRaw`), locale normalisation and text direction.                      |
| `utils.js`     | Small helpers: HTML escaping, parsing, colour validation, engine detection, batching.           |

`grid.js` and `polygon.js` must stay free of Roll20 globals so they can be unit tested directly.

## State Structure

`state.Hexploration`:

```js
{
  schemaVersion: 2,
  version: '2.0.3',
  config: { language, hexLayer, fillColor, strokeColor, labelColor, glimpseColor,
            strokeWidth, maxDistance, revealDistance, lineOfSight, revealPath,
            revealBy, revealMode, announce, pingDiscoveries },
  pages: {
    [pageId]: {
      hexes: { 'row,col': { id, type, row, col, name?, nameId?, iconId?, maxDistance?, glimpsed? } },
      settings: { /* per-page overrides, PAGE_SETTING_KEYS only */ },
      calibration: null | { colStep, rowStep, originX, originY },
    },
  },
  pendingLocations: { [tokenId]: pageId },
  coveredTokens: { [tokenId]: { pageId, saved: { showplayers_name, showplayers_bar1, … } } },
  lastFill: null | { pageId, kind, time, created: [{ key, id }], restyled: [{ key, id, ... }], icons: [...], sources: [...] },
  notices: { useroptions: { /* last applied One-Click values */ } },
}
```

The path ID → hex lookup is an in-memory `Map` rebuilt from `pages` on first use, so it can never drift from the stored hexes.

### v1 migration

v1 stored `pageHexes[pageId]['row,col'] = { id, name, nameId, iconId, maxDistance }`, a parallel `hexIdMap`, and a flat `config`. `migrateState()` converts this on startup, keeping the v1 colours, border width and reveal distance (v1 defaulted to 0). Hex keys keep the same meaning because Legacy grid spacing is unchanged.

## Hex Geometry

Hexes use offset coordinates `[row, col]`, matching v1's keys:

- **Hex (V)** (`grid_type: 'hex'`): pointy-top hexes, odd rows shifted right by half a column.
- **Hex (H)** (`grid_type: 'hexr'`): flat-top hexes, odd columns shifted down by half a row.

The grid is a regular hex lattice scaled by `colStep` and `rowStep`, so conversion, rounding, distance and line drawing are done exactly in cube coordinates for both Legacy's stretched hexes and Jumpgate's regular ones.

| Profile  | Hex (V) colStep / rowStep / origin | Hex (H) colStep / rowStep / origin |
| -------- | ---------------------------------- | ---------------------------------- |
| Legacy   | 75.199 / 66.966 / (37.5, 44)       | 69.585 / 79.689 / (47, 40.5)       |
| Jumpgate | 70 / 60.622 / (35, 40.415)         | 60.622 / 70 / (40.415, 35)         |

Legacy values are v1's measurements. Jumpgate values come from the Jumpgate client's hex grid: regular hexes 70 px across the flats (corner radius 70/√3), with the first hex's bounding box at the page's top-left corner. Jumpgate pages also have `grid_offset_x` / `grid_offset_y` (set by the map alignment tool); the x offset moves the grid right and the y offset moves it **up** (Jumpgate's engine y axis points up). Per-page calibration overrides all four values.

Calibration leaves the origin where it falls instead of wrapping it into the first cell: hexes are stored by row and column, so a wrapped origin would renumber the whole page. When hexes do change cells, `rescanPage()` works out every new key first and then moves them together (`settleKeys()`), and translates the keys held by area links and found places. Undo finds a fill's hexes by path ID, so it needs no translation.

All values are multiplied by the page's `snapping_increment` (1 when snapping is off).

## Paths in Jumpgate and Legacy

- Jumpgate draws `pathv2` (`shape`, `points`, `x`, `y`, `rotation`). Points are relative to their bounding box, which is centred on `x`,`y`. `rec` and `eli` store two corner points.
- Legacy draws `path` (`_path`, `left`, `top`, `width`, `height`, `scaleX`, `scaleY`, `rotation`). `_path` may contain `M`, `L`, `Q` and `C` commands and the `mapWidth`/`mapHeight` placeholders.
- The engine is read from `Campaign().get('_release')` (falling back to `release`).
- Hexes are drawn as closed six-point `pol` paths (`pathv2`) or `M`/`L` paths (`path`).
- `destroy:pathv2` is only registered in Jumpgate games, after `ready`.

## Build System

```bash
npm install
npm run build                  # bump patch version, then build
npm run build -- 2.1.0         # set an explicit version, then build
npm run build -- --no-bump     # rebuild without changing the version
npm test                       # unit and end-to-end tests (build first)
npm run coverage               # tests with line coverage of src/, writes coverage/lcov.info for SonarQube
npm run format
```

`scripts/build.mjs` writes `Hexploration.js` and `<version>/Hexploration.js`. `rollup.config.js` replaces `__SCRIPT_NAME__`, `__BUILD_VERSION__` and `__BUILD_DATE__` in `constants.js` and wraps the bundle in `const HexplorationMod = (() => { … })();`. The public API is published on `globalThis.Hexploration` from `index.js`.

### Versioning

`scripts/bump-version.mjs` updates `script.json` and `package.json` and keeps the last five stable versions in `previousversions`. Prerelease versions are never added to the history.

## Tests

- `tests/grid.test.mjs` and `tests/polygon.test.mjs` import the pure modules directly.
- `tests/hexploration.test.mjs` loads the built bundle into `tests/roll20-stub.mjs`, a minimal Roll20 sandbox (objects, events, chat, timers), and drives real commands and token moves. It fails if the Mod logs an error.
- `tests/trouble.test.mjs` covers what can go wrong: commands that cannot work, objects that have gone and Roll20 refusing to make things.
- `tests/rtl.test.mjs` checks the cards and handouts in Hebrew, and that other languages get no text direction.
- `tests/locales.test.mjs` checks every translation: no missing texts, the same placeholders as English, nothing left in English by mistake, the shared words for token, Command Deck, handout and GM, and no vowel points in Hebrew.
- `tests/buttons.test.mjs` checks the button sizes; `tests/utils.test.mjs` the small helpers; `tests/coverage.test.mjs` the coverage gate.
- `tests/tools.test.mjs` and `tests/coverage-report.test.mjs` run the scripts in `scripts/`, kept to a temporary folder by `tests/script-sandbox.mjs` and `tests/coverage-sandbox.mjs`. One of them checks that both copies of the built Mod are what `src/` builds.

The stub does not reproduce Roll20 rendering, layer behaviour or permissions; use `TESTING.md` in a real game for those.

## Internationalisation (i18n)

- `t(key, locale, vars)` returns a string with `{placeholder}` interpolation; `tRaw` returns arrays and objects (used for handout lists). Both fall back to en-US.
- Hebrew is written from right to left. `chat.js` sends every message through `buildBox`, which adds the direction and calls `keepCodeLtr` so commands and colours keep their order; `t` puts invisible left-to-right marks round English placeholder values. A cell with its own `text-align` needs `isRtl`. Other languages come out unchanged.
- Add new keys to `src/locales/locale/en-US.js` only, then run:

```bash
npm run sync-locales                                   # translate strings missing from any locale
npm run sync-locales -- --keys handout.commands.intro  # translate reworded keys again (comma-separated)
npm run sync-locales -- --dry-run                      # list what would be translated, without changes
npm run sync-locales -- --locale=fr                    # one locale
npm run sync-locales -- --untranslated                 # also re-send strings still identical to English
npm run regenerate-locales                             # re-translate everything (slow)
```

- Strings a locale already has are left alone, even when they match English, because many are meant to (grid names, command words, product names). `--untranslated` re-sends those, so check its result line by line.
- After rewording an English string, run `--keys` with its key path (array items by index, e.g. `handout.quickStart.steps.2`); otherwise the old translations stay.
- Four locales are translated at once (`--concurrency=N`, `1` for one at a time). The script slows down and retries when Google asks it to, and asks before starting unless given `--yes`.
- It uses Google Translate's free endpoint (no key needed), masks `{placeholders}`, `--options` and `&lt;…&gt;`, keeps English when a placeholder does not survive, and formats files with the Mod's Prettier settings.
- Review the machine translations before a release.
- `scripts/sync-locales.mjs` is the same file in every Mod in this repository; copy changes to the others.
- Use the words in `mod-standardisation/shared-glossary.md` for token, Command Deck, handout and GM, the same in every Mod. `tests/locales.test.mjs` lists the words they replaced; add to its `SAME_AS_ENGLISH` table any text that is rightly the same as English.
- The handouts are named `Hexploration - ` plus the `buttons.help` and `buttons.deck` texts. If you change either, add the old name to `FORMER_DECK_NAMES` (or a help equivalent) in `journals.js` so existing handouts are still found and renamed.
- Keep `Hex (V)` and `Hex (H)` in English: they are Roll20's own grid names, and the translator turns "hex" into hexadecimal, witch or spell.

## Adding a New Command

1. Add a handler in `commands.js` and a `case` in `routeCommand`.
2. Add `help.<key>` (and any `messages.`, `errors.`, `hints.` keys) to `en-US.js`.
3. Add it to `showHelp`, the handout command table in `journals.js`, the README and `MOD_FILE_MAP.md`.
4. Add a button to the menu and Command Deck if it is a common action.
5. Add an end-to-end test.

## Coding Standards

- Modern JavaScript (ES2020+), strict mode via the Rollup IIFE wrapper.
- Prettier: single quotes, trailing commas (ES5), 100-character lines.
- JSDoc on every function.
- Functional style; no classes.
- One concern per module; no circular imports (`context.js` exists to keep `hexes.js` and `locations.js` independent).
- All user-facing errors whisper the problem and how to fix it. Stack traces go to the API console only.
- Everything a GM types is validated; everything shown in chat or handouts is HTML-escaped.
- Event handlers are wrapped so an exception is logged rather than stopping the sandbox. Batched work catches per item, because an exception in a timer callback would stop the sandbox.

## Roll20 API Notes

- `state.Hexploration` is the only persistent storage.
- API changes do not raise `change:` events, so moves made by other Mods are invisible. TokenMod's `ObserveTokenChange` is used when present; other Mods can call `Hexploration.revealAround`.
- `lastmove` holds the start point and waypoints of the latest drag. It is only trusted when it starts at the token's previous position.
- Creating an object on an unsupported layer may silently put it elsewhere, so the created object's layer is checked after `createObj`.
- Large fills are drawn `BATCH_SIZE` hexes per event-loop turn.
- Roll20 draws nameplates, bars and auras above the foreground layer, so `cover.js` switches a covered token's `showplayers_*` flags off and saves them in `coveredTokens`. Pages are refreshed after every fill, reveal, undo, rescan, calibration and hand-deleted hex; single tokens on move, layer change and `add:graphic`.
