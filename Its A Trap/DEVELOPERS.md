# It's a Trap! — Developer Guide

## Project Layout

| Path                      | Purpose                                                                  |
| ------------------------- | ------------------------------------------------------------------------ |
| `src/`                    | ES module source. `src/index.js` is the Rollup entry point.              |
| `src/locales/locale/*.js` | Translations. `en-US.js` is the source.                                  |
| `src/systems/*.js`        | The built-in trap themes, one per game system.                           |
| `tests/`                  | Node test runner suites (`*.test.mjs`), the Roll20 API stub and helpers. |
| `scripts/`                | Build, version bump, locale sync, locale check and coverage scripts.     |
| `ItsATrap.js`             | Generated bundle for the One-Click library. Do not edit.                 |
| `<version>/ItsATrap.js`   | Generated snapshot of this version (`4.1.0/`, and `4.0.0/` released).    |
| `2.0/` to `3.13.3/`       | Earlier releases by Ada Lindberg and The Aaron. Never edit them.         |
| `script.json`             | One-Click metadata and useroptions.                                      |

## Building and Testing

```bash
npm install
npm run build -- --no-bump   # build without changing the version
npm test
npm run coverage             # test coverage of src/, written to coverage/lcov.info for SonarQube
npm run format
```

`npm run build` with no arguments bumps the patch version first; pass `--no-bump` while working, or a version (`npm run build -- 4.0.1`) to release. The build writes `ItsATrap.js` and `<version>/ItsATrap.js`. The script name contains an apostrophe, so `rollup.config.js` replaces `'__SCRIPT_NAME__'` with a JSON-quoted string.

Rollup reports two circular imports (`activation.js` ↔ `companions.js`, `activation.js` ↔ `trapEffect.js`). They only cross at call time, never at load, so they are safe.

Translations: edit `en-US.js`, translate the changed keys, then run `node scripts/check-locale.mjs` (all locales) or `node scripts/check-locale.mjs de fr` (some). It checks keys, array lengths, placeholders, `--flags`, the ID keywords, and that `prompts.*` contain no `|`, `,`, `{` or `}` (they become Roll20 query prompts). `tests/locales.test.mjs` fails on English left in a locale (unless listed as rightly the same) and on words for token, Command Deck, handout and GM other than those of the shared glossary (`mod-standardisation/shared-glossary.md`). The trap themes' texts are under `themes.*`: read them with `themeText`, `themeLabel` and the other helpers in `themes.js` when they are shown, and keep saved and compared values in English.

## Module Responsibilities

| Module                                     | Responsibility                                                                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.js`                                 | Startup, event registration, macro and handout install, dependency warnings, the global `ItsATrap` object and 3.x globals.                                               |
| `commands.js`                              | `!itsatrap` parsing and routing; legacy 3.x commands; which commands Mods may send.                                                                                      |
| `menu.js`                                  | Chat cards: menu, trap list, page check, delayed traps, settings, help.                                                                                                  |
| `trapmaker.js`                             | TrapMaker card and every property edit, with validation before save.                                                                                                     |
| `queries.js`                               | Roll20 query building (`?{…}`) with safe separators.                                                                                                                     |
| `config.js`                                | Reading and writing trap settings in GM notes; last good settings; validation.                                                                                           |
| `traps.js`                                 | Finding traps; armed, disabled and naming.                                                                                                                               |
| `movement.js`                              | Token moves: collisions with trigger areas and lines, stopping tokens.                                                                                                   |
| `geometry.js`                              | Legacy `path` and Jumpgate `pathv2`, shapes, areas, distances, sight past walls.                                                                                         |
| `activation.js`                            | Activations: victims, delays and pending activations, once-per-activation effects, per-target theme calls, outcomes, chains.                                             |
| `trapEffect.js`                            | `TrapEffect`, the 3.x object themes receive, plus `reportOutcome`.                                                                                                       |
| `effects.js`                               | Sound, FX, areas of effect, KABOOM, TokenMod, API commands and keywords.                                                                                                 |
| `scenery.js`                               | Hide, show and side changes on other tokens, and undoing them.                                                                                                           |
| `reveal.js`                                | Moving traps, artwork and trigger geometry to visible layers, and back.                                                                                                  |
| `detection.js`                             | Passive searches, spotted marks, reset detection.                                                                                                                        |
| `rearm.js`                                 | Re-arm and recreate.                                                                                                                                                     |
| `companions.js`                            | TaskAutomation, Condition Tracker and Locksmith adapters.                                                                                                                |
| `events.js`                                | `activated` and `outcome` listeners.                                                                                                                                     |
| `themes.js`                                | `TrapTheme`, `D20TrapTheme`, `D20TrapTheme4E`, the default theme, `reportD20`, `reportPlain`, and the themes' translated texts (`themeText`, `themeLabel`, `themeCaps`). |
| `registry.js`                              | Theme registration and the Trap theme setting: Auto, None or a built-in theme, installed when first chosen.                                                              |
| `builtins.js`, `systems/*.js`              | The eight built-in themes and the Mods they need; `useChosenTheme` at start-up and when the setting changes.                                                             |
| `dice.js`                                  | Dice expression checks and rolls.                                                                                                                                        |
| `checks.js`                                | `!itsatrap check`: missing lines, shapes and tokens.                                                                                                                     |
| `state.js`                                 | Persistent state, settings, One-Click options, recent activations.                                                                                                       |
| `journals.js`                              | Help and Command Deck handouts.                                                                                                                                          |
| `ready.js`                                 | The welcome card and the optional ready card at start (`showReadyMessage`).                                                                                              |
| `chat.js`, `announce.js`, `diagnostics.js` | Cards, whispers, the 3.x `Chat` object, problem reports.                                                                                                                 |
| `i18n.js`, `constants.js`, `utils.js`      | Translation lookup, constants, helpers.                                                                                                                                  |

## Trap Settings

Each trap keeps its settings as JSON in its GM notes, as 3.x did, so going back to 3.13 still reads them. 4.0 adds fields (`scenery`, `apiTarget`, `apiWhen`, `tokenModTarget`, `revealArt`, `task`, `condition`, `locks`, `steps` for the 5E theme) and never renames 3.x ones. `readConfig` decodes HTML-escaped notes, accepts the 3.x shapes, and falls back to the last good settings in state when the JSON is broken.

## State

`state.ItsATrap` (the 3.x key, so `noticedTraps` and `userOptions` stay where 3.x looks):

```
{
  schemaVersion, version,
  settings: { language, theme, announcer, indicator, indicatorColour, maxChainDepth, outcomeTimeout, diagnostics, restartDelayed, showReadyMessage },
  noticedTraps: { <trapId>: true },
  userOptions: { announcer, revealTrapsToMap },   // 3.x
  lastGood: { <trapId>: '<json>' },
  indicators: { <trapId>: [<pathId>] },
  reveals: { <trapId>: [{ id, type, layer, via }] },
  disarmed: { <trapId>: { by, at } },              // switched off by the Mod (delay), not by the GM
  scenery: { <trapId>: { <tokenId>: <before> } },
  pending: { <activationId>: { trapId, at, ... } },
  deleted: { <trapId>: <token copy> },
  recent: [ <activation> ],
  notices: {},
}
```

## Built-in Themes

`src/systems/` holds Ada Lindberg's 3.x themes (Pathfinder 3.6.1, Starfinder 3.1, D&D 3.5 3.2, Gamma World 7E 3.1.1, Roleplaying is Magic 4E 3.1.1, Burn Bryte 3.0, World of Darkness classic 3.0.1) and the D&D 5E theme 4.0. Each file exports `install({ on, ItsATrap, globalconfig })` wrapping the theme's original code, so it stays close to the published theme Mod. `registry.js` runs it the first time the **Trap theme** setting names it: the theme's `on('ready')` handler runs at once, other events go to Roll20's `on`, and `ItsATrap.registerTheme` hands the instance back instead of making it current. The setting decides which theme `getTheme()` returns; `auto` keeps the 3.x rule (the last theme a Mod registered); with none registered it uses the built-in theme whose 3.x state key the game has (`legacyThemeId`), so a game whose theme Mod was removed keeps its rules. The separate theme Mods stay in the repository and One-Click for It's a Trap! 3.x games; their descriptions say they are for 3.x only.

Changes from the published Mods:

- Every theme reports its result: the d20 themes through `reportD20`, the others through `reportPlain` (`affected`, or `saveFailed`/`savePassed` for the Roleplaying is Magic skill check), and `error` when a roll fails.
- The update notices whispered on first start are gone.
- Burn Bryte only needs its `Failure-Prompts` table when **On Hit** is `prompt`.
- World of Darkness takes its sheet and attribute names as TrapMaker properties (`wodcSheet`, `wodcPerception`, `wodcAlertness`), stored in `state.itsatrapthemewodc.useroptions`, and falls back to the theme Mod's One-Click options.

Each theme keeps its 3.x state key (`TrapTheme5EGeneric`, `itsatrapthemepathfinder`, `itsatrapthemestarfinder`, `TrapThemeDnD3_5`, `itsatrapthemeburnbryte`, `itsatrapthemewodc`), so a game moving from the theme Mod keeps its sheet choice. To add a theme, add a module to `src/systems/`, register it in `builtins.js`, add its ID to `THEME_CHOICES` in `constants.js`, `settingValues.theme` in every locale, and `script.json`'s `theme` option.

## Theme Contract

A theme is an object with `name`, `activateEffect(effect)`, `passiveSearch(trap, charToken)`, `getThemeProperties(trap)` and `modifyTrapProperty(trap, argv)`, registered with `ItsATrap.registerTheme`. 3.x themes satisfy it unchanged.

- `activateEffect` is called once per victim (and once with no victim for traps with none). `effect.victim`, `effect.victimId` and `effect.trapId` describe the target.
- Report the result with `effect.reportOutcome({ outcome, steps, damage: [{ amount, type }], roll, ac, save, dc, details })`. `outcome` is one of `hit`, `miss`, `saveFailed`, `savePassed`, `affected`, `error`. A theme that never reports leaves `unavailable` after **outcomeTimeout** seconds; actions that wait for a result then don't run.
- Call `effect.announce(html)` to show the result; It's a Trap! adds the message and runs once-per-activation effects.
- Use `ItsATrap.checkDice(text)` to validate dice in `modifyTrapProperty`, and throw an `Error` with a readable message to refuse a value: TrapMaker shows it and keeps the old settings.
- `D20TrapTheme` gives attacks, saves, half damage and passive Perception for d20 systems; subclass it and override `getAC`, `getPassivePerception`, `getSaveBonus` and `getThemeProperties`.

## Inbound Activation

`ItsATrap.activate(trap, { source, triggerToken, force, immediate, origin })` returns `{ ok, activationId, delayed? }` or `{ ok: false, reason }` (`notFound`, `notATrap`, `disabled`, `loop`, `tooDeep`). Chat commands from Mods (`playerid === 'API'`) may only `activate`, `rearm` and `reset`. A trap already in the current chain is refused (`loop`).

## Companion Integration

| Mod                       | How                                                                                                                                         | Status                                                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TaskAutomation            | `TaskAutomation.start(definitionId, { params, bindings })`, once per activation ID                                                          | Works. The task must run as a GM service (TaskAutomation refuses to start other tasks from a Mod), and TaskAutomation ignores chat commands sent by Mods.                        |
| Condition Tracker         | `ConditionTracker.apply({ sourceId, targetId, condition, duration, reference, origin })` (falls back to `addCondition`)                     | Works with Condition Tracker 1.3.0 or later; a refusal (`{ ok: false, error }`) is reported to the GM. Earlier versions have no API: saved settings are kept and the GM is told. |
| Locksmith                 | Locksmith (or any Mod) calls `ItsATrap.lockPickFailed({ lockId, tokenId, total, dc, reason })`; armed traps only, `total` and `dc` optional | Works with Locksmith 1.0.2 or later, which calls it on every failed pick (`reason` for unpickable and magic-sealed locks). Scripts and other Mods can call it too.               |
| ScriptCards, TokenMod     | API commands and TokenMod arguments with keywords                                                                                           | Works.                                                                                                                                                                           |
| Combat Encounter Director | API command `!ced <command> --ids TARGET_ID`                                                                                                | Works with 1.0.4 or later, which accepts its token commands from Mods.                                                                                                           |
| Spawn Default Token       | API command `!Spawn --name\|<character> --ids\|TARGET_ID`                                                                                   | Works with 0.27 or later, which accepts `--ids` from Mods (a Mod's message has no selected tokens).                                                                              |
