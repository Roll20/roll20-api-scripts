# GMEyesOnly — Testing Guide

## Automated Tests

```
npm run build -- --no-bump
npm test
node scripts/check-locale.mjs
```

`tests/gmeyesonly.test.mjs` covers: player and GM rolls, which card the GM gets for each support status, NPC values, advantage, player limits on super-secret rolls and on other people's characters, the several-characters chooser, group rolls (quiet and with Roll20 cards, ticking, no death saves), D&D death saves on the 2014 and 2024 sheets (with DeathTracker), reveals, typed rolls, the check macro, plain dice, PF2 degrees, triggers, trays, the log, the API, and that no menu or handout shows a missing text key.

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

Not yet tested live: trap triggers with a token dragged by hand, death saves with DeathTracker installed, the PF2 sheet, dice tray clicks, the 2014 sheet, Roll20's notification sound and 3D dice for Mod rolls.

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
