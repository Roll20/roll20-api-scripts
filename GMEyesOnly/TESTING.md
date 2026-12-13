# GMEyesOnly — Testing Guide

## Automated Tests

```
npm run build -- --no-bump
npm test
node scripts/check-locale.mjs
```

`npm run coverage` runs the same tests with line coverage of `src/`. The test files:

- `features.test.mjs`: death saves and DeathTracker, triggers, the party, re-rolls, the API, translated game system and Lore names, the Log's narrow cells, and errors from commands, sheets and Roll20.
- `menu.test.mjs`: the roll menu's Back button at each step, in all 24 languages.
- `rtl.test.mjs`: right-to-left cards and handouts in Hebrew, and which language names can be chosen.
- `locales.test.mjs`: every language has every text with English's placeholders, nothing is left in English by mistake, and the shared glossary's words are used.
- `scripts.test.mjs`, `tools.test.mjs`, `coverage.test.mjs`: the developer scripts (locale check, translator, build, version bump, coverage report), each run for real in a temporary folder.
- `gmeyesonly.test.mjs` covers: player and GM rolls, which card the GM gets for each support status, NPC values, advantage, player limits on super-secret rolls and on other people's characters, the several-characters chooser, group rolls (quiet and with Roll20 cards, ticking, no death saves), D&D death saves on the 2014 and 2024 sheets (with DeathTracker), reveals, typed rolls, the check macro, plain dice, PF2 degrees, triggers, trays, the log, the API, player characters found by their sheet, a sheetless helper not setting the party's system, DCs asked only of the GM, the group reveal summary, handout icons given at start-up, the welcome and ready cards (off by default), the Mod icon on chat cards (and only as the avatar on handouts), the Help handout's language buttons, lined-up buttons (cell-drawn, one height per grid or column, the fixed-width settings column), unticked One-Click checkboxes, that every chat message and handout sets its own background and text colour (light and dark themes), and that no menu or handout shows a missing text key.

## Live Tests (23 November 2026)

Run with Playwright on profile copies in `P:/Code/Dnd-Roll20/.eo-auth`, spec `playwright-tests/tests/tools/zz-eyesonly-live.spec.ts` (git-ignored), output `playwright-tests/reports/probe/eo-live-*`.

**New client: Mod Test Lab - PageFX (22181951).**

| Step                                                          | Result                                                                                                                                                                                                              |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Check button                                                  | Roll20 card "1d1[GMEyesOnly check]"; GMEyesOnly records **yes** and removes the macro                                                                                                                               |
| Player `roll skill stealth --dc 15` (controls two characters) | Chooser with a button per character; Roll20 card "1d20+7[Stealth]", then one GM line "Seraphina Tealeaf · Stealth · DC 15 = 22 · Success (+7)" with Reveal; the player gets "You have sent a secret roll to the GM" |
| Player menu: character → Saves → Wisdom save → Advantage      | Roll20 card `2d20kh1[Wisdom save]`; no extra GM line (no DC)                                                                                                                                                        |
| Player `dice 2d6 --ssr`                                       | Sent as `/sr` (players may not roll super-secret by default)                                                                                                                                                        |
| GM `group skill perception --dc 12`                           | Group card with total and outcome per character                                                                                                                                                                     |
| Reveal to each player                                         | Player gets "Secret Roll Revealed" with total, DC and outcome                                                                                                                                                       |
| `group other death`                                           | Refused: death saves are for the dying                                                                                                                                                                              |
| Player types `/sr 1d20+4`                                     | Logged                                                                                                                                                                                                              |

**Legacy client: Mod Test Lab (22172105).**

| Step                                | Result                                                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Player `roll skill stealth --dc 15` | No Roll20 card (Legacy); GMEyesOnly's own card with total, DC, outcome and the Check note; player confirmation whispered |
| Check button                        | Roll20: "Unrecognized command: /sr 1d1[GMEyesOnly check]"; **Legacy client** button records **no**                       |
| GM group roll, player dice          | GMEyesOnly's own cards                                                                                                   |

**Latest engine: Mod Demo – GMEyesOnly (22283443), 6 and 7 December 2026.** GMEyesOnly, DeathTracker and PlaywrightHarness only; also the how-to video's recording.

| Step                                           | Result                                                                                  |
| ---------------------------------------------- | --------------------------------------------------------------------------------------- |
| Trigger, PC token dragged by hand onto it      | Super-secret save and GM card, once per character; an NPC moved onto it is ignored      |
| PC dropped to 0 with DeathTracker              | GM gets the dying prompt; the secret death save is ticked on the sheet and counted      |
| Super-Secret tray (GM), Secret tray (player)   | One click rolls; the player's tray appears in their Journal when the setting is on      |
| Group roll, Reveal to each player              | Each player sees only their own roll; the GM gets one summary                           |
| Player's "sent to the GM" line, GM extras line | Readable in Roll20's light and dark themes                                              |
| Handout icons                                  | Every GMEyesOnly handout shows the purple icon, including ones made before it was added |

Roll20 redraws an open handout without its icon when a Mod rewrites it (the Party handout after a tick, for example); closing and reopening the handout brings the icon back.

**1.1.0: Mod Test Lab - PageFX (22181951), 9 December 2026.** Spec `playwright-tests/tests/tools/zz-eyesonly-v110.spec.ts` (git-ignored), screenshots in `playwright-tests/reports/probe/eo110/`.

| Step                                                          | Result                                                                                                                                                                                                                         |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `!eyesonly status`                                            | Card from 1.1.0 with the icon in its header                                                                                                                                                                                    |
| `set showReadyMessage on`, sandbox restarted (light and dark) | "GMEyesOnly 1.1.0 is ready." card with Menu, Help, Settings, Hide at load; readable in both themes                                                                                                                             |
| Ready card's **Help**                                         | Opens the GMEyesOnly - Help handout                                                                                                                                                                                            |
| Help handout's **fr** button                                  | Settings menu and Help handout in French; **fr** highlighted; **en-US** switches back                                                                                                                                          |
| **Hide at load**, sandbox restarted                           | Settings show it Off; no ready card at the next start                                                                                                                                                                          |
| Journal list                                                  | Every GMEyesOnly handout shows the purple icon beside its name                                                                                                                                                                 |
| Buttons lined up                                              | Settings (English and French) form one 120 px column; menu, check, group card and handout grids have equal columns and heights; language codes and Reveal columns are one size; no frames round handout grids (light and dark) |

**Translation round: Mod Demo – GMEyesOnly (22283443), 11 to 12 December 2026.** Spec `zz-eyesonly-hebrew.spec.ts` (git-ignored), screenshots in `playwright-tests/reports/probe/eo110/hebrew/`, light theme. Each pass first checks that the browser is in game 22283443.

| Step                                            | Result                                                                                                                        |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Hebrew                                          | Cards, menus, settings, status and handouts read from right to left; commands and dice keep their order                       |
| Back button                                     | Goes back one step from roll and options                                                                                      |
| German, Japanese, French, Russian, Hebrew       | Menus, cards, settings, status, a roll, a group roll, and the Help, Log and Dice Tray handouts fit; all seven Log columns fit |
| Shared glossary words (German, Hebrew, Russian) | Labels still fit; the game was put back to English                                                                            |

Not yet tested live: the PF2 sheet, the 2014 sheet, Roll20's notification sound and 3D dice for Mod rolls.

## Manual Checklist

1. Install in a game on the new client; `!eyesonly check`; click **Check secret rolls**: "Secret rolls work in this game".
2. Select a PC token; **Roll for selected** → Skills → Stealth → Normal (Secret): Roll20's card only.
3. Same with a DC (`!eyesonly set askDc always`): one GM line with the outcome and Reveal.
4. As a player: `!eyesonly`, roll a save; the player sees only "You have sent a secret roll to the GM".
5. `!eyesonly party`: untick one PC, click Perception; the group card leaves them out.
6. Reduce a PC to 0 HP with DeathTracker installed: the GM gets a death save button; the sheet's boxes tick.
7. Put a token on the GM layer, `!eyesonly trigger set save dex --dc 13`; drag a PC token onto it: a super-secret roll and a GM card.
8. `!eyesonly tray`: click 3d6 on the Super-Secret tray; turn on **Players get the Secret Dice Tray** and check a player sees it.
9. In a game on the Legacy client: the GM gets GMEyesOnly's own card for every roll; the check's **Legacy client** button records it.
