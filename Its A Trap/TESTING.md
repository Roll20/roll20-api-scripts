# It's a Trap! — Testing Guide

## Automated Tests

```bash
npm run build -- --no-bump
npm test
node scripts/check-locale.mjs
```

| Suite                                        | Covers                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core.test.mjs`                              | Triggers on lines and token areas, stopping, flying, delays (and restart), once-per-activation effects, targets and "Run it when", chains and loops, reveal with artwork, re-arm, reset detection, recreate, broken GM notes and restore, inbound activation and its guards, events, 3.x commands and globals. |
| `trapmaker.test.mjs`                         | Every TrapMaker property, validation and refusal messages, selected lines and shapes (closed and filled), scenery, settings, handouts, languages.                                                                                                                                                              |
| `companions.test.mjs`                        | TaskAutomation once per activation, Condition Tracker with and without an API, linked locks, margins, attempts with no roll and traps that are not armed, missing companions.                                                                                                                                  |
| `theme5e.test.mjs`                           | Sheet detection, typed damage, 3.x traps, the blighted bulb, steps that need a hit, `saveFailed` actions, TrapMaker steps, the 2024 sheet through `getSheetItem`, unreadable sheets, passive search.                                                                                                           |
| `systems.test.mjs`                           | Every built-in theme against its sheet and its result, Auto, None and built-in precedence, only the chosen theme installed, a missing Mod warning, World of Darkness TrapMaker settings, the fresh-game hint.                                                                                                  |
| `house.test.mjs`                             | The welcome and ready cards, the ready-message setting and its One-Click checkbox, the language buttons in the Help handout, and that every message and handout sets its own background and text colour (light and dark themes).                                                                               |
| `snapshots.test.mjs`                         | Characterisation snapshots (`tests/snapshots/output.json`): every built-in theme's trap message, the TrapMaker card, every TrapMaker property change and every command's reply. Run with `UPDATE_SNAPSHOTS=1` to record them again after a deliberate change.                                                  |
| `sheets.test.mjs`                            | The sheet each built-in theme finds, every kind of attack, attribute names of the GM's own, Trap Spotter and passive searches, D&D 5E steps and refusals.                                                                                                                                                      |
| `effects.test.mjs`                           | Sound, special effects, Areas of Effect, KABOOM, TokenMod and commands, `TrapEffect` and the theme classes as 3.x themes use them.                                                                                                                                                                             |
| `trouble.test.mjs`                           | Refused activations, delays across a restart, deleted lines and tokens, damaged saved data, companion Mods that fail, commands that name nothing, sight and distance.                                                                                                                                          |
| `language.test.mjs`                          | Language codes, aliases and old settings that are accepted, and the ones refused (unknown codes, JavaScript built-in names).                                                                                                                                                                                   |
| `locales.test.mjs`                           | No English left in a translation by mistake, and the shared glossary words for token, Command Deck, handout and GM.                                                                                                                                                                                            |
| `themelanguage.test.mjs`                     | The built-in themes in German: every text they show comes from the locales, while saved values stay English.                                                                                                                                                                                                   |
| `coverage.test.mjs`                          | The coverage report counts only lines that start a statement.                                                                                                                                                                                                                                                  |
| `rtl.test.mjs`                               | Cards and handouts from right to left in Hebrew, and unchanged in other languages.                                                                                                                                                                                                                             |
| `tools.test.mjs`, `coverage-script.test.mjs` | The developer scripts (build, version bump, translator, locale check, coverage), run in a temporary folder.                                                                                                                                                                                                    |

## In-Game Tests

Run these in a Jumpgate game before a release, with a GM and a player account, a page with walls, and characters on the 2014 and 2024 D&D sheets. Install Token Collisions, Path Math, Vector Math, Matrix Math, HTML Builder, Character Sheet Utils, TokenMod and `ItsATrap.js`, and set **Trap theme** to D&D 5E.

- [ ] Install: the console shows the version banner and the GM gets the welcome card (later starts are quiet unless **Show the ready message at load** is on); the TrapMaker macro, Help and Command Deck handouts appear, GM only; every Deck button works.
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
- [ ] 5E theme on the 2024 sheet: `getSheetItem` returns AC, save bonuses and passive Perception under the 2014 names.
- [ ] A fresh game: the ready card asks for a trap theme; choosing one on the settings card takes effect at once.
- [ ] Each other built-in theme, on its own sheet: an attack or save rolls and shows in chat, and "Run it when" actions follow the result (Pathfinder, Starfinder, D&D 3.5, Gamma World 7E, Roleplaying is Magic 4E with its Dice Mod, Burn Bryte, World of Darkness).
- [ ] Auto with a 3.x theme Mod installed: the Mod's theme runs; choosing a built-in theme takes over without removing the Mod.
- [ ] Auto after removing a 3.x D&D 5E theme Mod: the built-in D&D 5E theme runs with the game's sheet choice.
- [ ] Roleplaying is Magic 4E chosen without its Dice Mod: the GM is warned.
- [ ] TaskAutomation: a task starts once per activation.
- [ ] Condition Tracker 1.3.0: a failed save adds the condition, its Turn Tracker row and marker, and it ends when the rounds run out.
- [ ] Combat Encounter Director 1.0.4: `!ced reveal --ids TARGET_ID` brings hidden tokens onto the token layer.
- [ ] Locksmith 1.0.2: Thieves' Tools picks by the GM and by a player set off only the armed traps whose margin they failed by; unpickable and magic-sealed locks set off only margin 0 traps; a revealed trap is left alone; an unlocked door sets off nothing; no DC or margin is shown in chat.
- [ ] Change language to `de`, `he` and `ja`: menus, TrapMaker with a theme's rows, a trap's card and the handouts are translated, Hebrew reads right to left, prompts open without breaking and buttons don't break mid-word; then back to `en-US`.
