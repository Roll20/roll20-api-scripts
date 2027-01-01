# SmartAoE — Developer Guide

## Project Layout

```
SmartAoE/
├── SmartAoE.js           built bundle (do not edit)
├── 1.5.0/SmartAoE.js     the same build, kept per version
├── script.json           Mod Library metadata (version written by the build)
├── src/                  source modules (see MOD_FILE_MAP.md)
├── tests/                Node tests
└── scripts/              build, version bump, check-locale and sync-locales
```

Versions before 1.1.0 were one hand-edited file. In 1.1.0 it was split into modules along its old section headings, then tidied and fixed with the golden master below as a safety net (see the CHANGELOG).

## Build and Tests

```
npm install
npm run build -- --no-bump   # bundle into SmartAoE.js and <version>/SmartAoE.js
npm test                     # every test in tests/
npm run coverage             # the tests with line coverage of src/, into coverage/lcov.info for SonarQube
npm run format               # Prettier, using .prettierrc
```

`npm run build` with no flag bumps the patch version first (`scripts/bump-version.mjs`); while a version is unreleased, always build with `--no-bump`. The bundle is an IIFE named `SmartAoEMod`; the public API is published as `globalThis.SmartAoE` (`ObserveTokenChange`, `ZeroHPMarkers`), which HealthColors reads.

Every piece of text is in `src/locales/locale/en-US.js`. After changing it, translate the changed keys into the other 23 files and run `node scripts/check-locale.mjs` (it checks keys, placeholders, `--flags` and commands against English). `node scripts/sync-locales.mjs` fills missing keys by machine translation and drops keys English no longer has; `--keys a.b,c.d` translates reworded keys again and `--dry-run` lists what it would do. `tests/locales.test.mjs` fails on English left in a translation, lost typed words, Hebrew vowel points, a word wider than its button or column, and words for token, handout or GM other than the shared glossary's (mod-standardisation/shared-glossary.md). The golden master in `tests/golden/scenarios.json` records the chat, state and objects of 58 scenarios: `npm run record-golden` re-records it after a deliberate change, and `node tests/golden-diff.mjs [filter]` shows what changed.

The tests load the built bundle in a `vm` context with stubbed Roll20 globals, so build before testing.

## State Structure

`state.SmartAoE` holds `version` (the schema version), `config` (the settings: `language`, `spellRules`, `spellSlots`, `showReadyMessage`, `controlTokColor`, `aoeLayer`, `resultsTo`, `damageTo`, `useTokenMod`, `defaultParameters`), `giveBack` (the offers to give back what an AoE cost), `notices` (`installed`, and the One-Click values last applied in `useroptions`) and `links`: one entry per AoE, with its type, origin and control token IDs, the path IDs of its squares, the page, and every option given to `!smartaoe` (saves, damage, markers, sounds and so on). See `makeAoELink` in `links.js`. A link's `squares` are the centres of the squares it covers, drawn or not; hits are decided from them (`squaresOf`). `results` holds the last 30 results cards (`cards`, and the `next` number), each with its targets' damage, markers and what applying them changed, for Apply and Undo (`applied.js`). `removed` maps each token taken off the board at 0 HP to the layer it was on (`removed.js`), and `evasion` holds who has Evasion, by `characters`, `tokens` and `markers` (`evasion.js`). `once` holds the last 200 `--once` IDs that placed an AoE (`once.js`). `resetLinks` clears only the links.
