# SwapTokenPositions — Developer Guide

## Project Layout

| Path                              | Purpose                                                         |
| --------------------------------- | --------------------------------------------------------------- |
| `src/`                            | ES module source. `src/index.js` is the Rollup entry point.     |
| `src/locales/locale/*.js`         | Translations. `en-US.js` is the source.                         |
| `tests/`                          | Node test runner suites (`*.test.mjs`) and the Roll20 API stub. |
| `scripts/`                        | Build, version bump, locale and test coverage scripts.          |
| `SwapTokenPositions.js`           | Generated bundle for the One-Click library. Do not edit.        |
| `<version>/SwapTokenPositions.js` | Generated snapshot for each released version.                   |
| `script.json`                     | One-Click metadata and useroptions.                             |

## Building and Testing

```bash
npm install
npm run build -- --no-bump   # or npm run build -- 2.2.1 to set a version
npm test
npm run coverage             # tests with line coverage, writes coverage/lcov.info for SonarQube
```

`npm run build` with no arguments bumps the patch version first. The build writes `SwapTokenPositions.js` and `<version>/SwapTokenPositions.js`; keep them identical in every commit.

See [MOD_FILE_MAP.md](MOD_FILE_MAP.md) for what each source file does.

## How a Swap Works

`buildSwapConfig` works out the look: saved settings, then a preset, then version 1 options, then the other options. `executeSwapPipeline` runs it:

1. **Origin**: an effect at both tokens, then `originTime`.
2. **Travel**: the beam is drawn again every 350 ms for `travelTime`, because Roll20 cannot set how long a beam lasts. In `normal` mode the tokens move in steps of about 120 ms; in `invisible` mode they wait on the GM layer.
3. **Swap**: after `swapDelay`, each token is set to the other's position. In `normal` mode the result is checked.
4. **Destination**: after `destinationTime` plus `destinationDelay`, an effect at both tokens. In `invisible` mode the tokens come back to their layer first, and the wait is at least `HIDDEN_MOVE_MS`: a player's screen still slides a token for about 0.85 seconds after a move the player could not see.

Every delayed step looks the tokens up again, so a token deleted on the way cancels the swap. The one that is left goes back to its starting position, and in `invisible` mode to its layer, `HIDDEN_MOVE_MS` later if it had moved (`returnSurvivor` in `src/swap.js`).

## State

Settings sit at the top level of `state.SwapTokenPositions`, as they have since 1.0.0, next to `version` and `notices`:

- `notices.installed`: the welcome card has been shown.
- `notices.useroptions`: the One-Click values last seen. Roll20 sends them at every start, so only a changed one is applied.

## Translations

Every user-facing string is in `src/locales/locale/en-US.js`. After adding or rewording one, update all 23 translations. `node scripts/check-locale.mjs [codes]` checks for missing keys, changed placeholders and text left in English (`SAME_AS_ENGLISH` lists the words a language really keeps).

Token, Command Deck, handout and GM use one word per language across all of MidNiteShadow7's Mods; `tests/locales.test.mjs` fails if a language uses another.

## Release Checklist

1. Update `CHANGELOG.md`, `README.md` and the Help handout strings together.
2. `npm run build -- <version>` and `npm test`.
3. Check `script.json` (`version`, `previousversions`, `modifies`).
4. Run the manual checks in `TESTING.md` in a Roll20 game.
