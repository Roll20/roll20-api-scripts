# It's a Trap! — Testing Guide

## Automated Tests

```bash
npm run build -- --no-bump
npm test
node scripts/check-locale.mjs
```

60 tests run the built `ItsATrap.js` (and the D&D 5E theme) in a Node `vm` sandbox with a stubbed Roll20 API (`tests/roll20-stub.mjs`). The stub loads the repository's real Vector Math, Matrix Math, Path Math 1.7.1, Token Collisions 1.7 and HTML Builder, and underscore, so collisions use the same code as the game. It supports both Legacy `path` and Jumpgate `pathv2`, inline dice (`queueRolls` fixes die results), `getAttrByName`, `getSheetItem` and chat callbacks.

| Suite                 | Covers                                                                                                                                                                                                                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core.test.mjs`       | Triggers on lines and token areas, stopping, flying, delays (and restart), once-per-activation effects, targets and "Run it when", chains and loops, reveal with artwork, re-arm, reset detection, recreate, broken GM notes and restore, inbound activation and its guards, events, 3.x commands and globals. |
| `trapmaker.test.mjs`  | Every TrapMaker property, validation and refusal messages, selected lines and shapes (closed and filled), scenery, settings, handouts, languages.                                                                                                                                                              |
| `companions.test.mjs` | TaskAutomation once per activation, Condition Tracker with and without an API, linked locks and margins, missing companions.                                                                                                                                                                                   |
| `theme5e.test.mjs`    | Sheet detection, typed damage, 3.x traps, the blighted bulb, steps that need a hit, `saveFailed` actions, TrapMaker steps, the 2024 sheet through `getSheetItem`, unreadable sheets, passive search.                                                                                                           |

The stub can't show what is drawn, what players see, or how Jumpgate's own tools build paths, so run the live checks before release.

## Live Tests

Use the Playwright harness (`P:/Code/Dnd-Roll20/playwright-tests`) in a copy of **Mod Test Lab** on Jumpgate with sandbox v1.5, with the Walls Lab page, a 2014-sheet character and a player account. Install Token Collisions, Path Math, Vector Math, Matrix Math, HTML Builder, TokenMod, the built `ItsATrap.js` and `ItsATrap_theme_5E_Generic/4.0.0/TrapTheme.js`.

### Checklist

- [ ] Install: the console shows the version banner and the GM gets "It's a Trap! is ready."; the TrapMaker macro, Help and Command Deck handouts appear, GM only; every Deck button works.
- [ ] A 3.13 game upgraded in place: old traps still go off, the old macro is replaced, `!ItsATrap_trapCreationWizard_showMenu` still opens TrapMaker.
- [ ] Trigger lines drawn with Jumpgate's line and freehand tools; activation shapes drawn with the rectangle, ellipse and polygon tools (filled), and refused when not filled.
- [ ] A token moved by drag and by waypoints stops at the centre and at the edge; a delayed trap doesn't stop it.
- [ ] Damaged GM notes: paste broken JSON into a trap's GM notes; the GM gets the named error and **Restore last good settings** works.
- [ ] Sound, FX, KABOOM and area of effect play once with three victims.
- [ ] The rope bridge (EXAMPLES.md): side change, re-arm puts it back.
- [ ] Reveal artwork shows to players while the trap stays armed; re-arm hides it.
- [ ] Passive detection past a wall is blocked; reset detection lets the character spot it again.
- [ ] Delay survives restarting the sandbox; `restartDelayed` ask, activate and drop.
- [ ] 5E theme on the 2014 sheet: attack, save, half damage, the blighted bulb, hidden saves whispered to the GM.
- [ ] 5E theme on the 2024 sheet (Experimental sandbox): confirm `getSheetItem` returns AC, save bonuses and passive Perception under the 2014 names.
- [ ] TaskAutomation task starts once; Locksmith-linked lock through `ItsATrap.lockPickFailed` from the console.
- [ ] Change language to `de` and `ja`, rebuild handouts, check prompts open without breaking.
