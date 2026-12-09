# Blood and Honor — Testing Guide

## Automated Tests

```bash
npm run build -- --no-bump
npm test
node scripts/check-locale.mjs
```

The suite runs the built bundle in a stub of the Roll20 sandbox. It covers every 0.8 defect fixed in 1.0.0, the levels and amounts, spatter, pool and trail rules, who bleeds, colours and GM-notes words, images, clearing, undo, the page cap, the lifetime, bringing blood to the front, the watch for quiet bar changes, DeathTracker, TokenMod and SmartAoE integration, every command, the handouts, One-Click options and the public API.

## Live Tests

Live tests are run in **Mod Test Lab - Blood And Honor** (22282257), a copy of Mod Test Lab: Jumpgate, sandbox v1.5, with HealthColors, DeathTracker 1.0, Combat Encounter Director 1.0.3, TokenMod, SmartAoE and AlterBars installed. The **Battle Map** page has the goblins and the ogre used below.

### Checklist

Checked on 6 December 2026 unless marked otherwise.

- [x] Install `BloodAndHonor.js`; the console shows `-=> Blood and Honor v1.0.0 … <=-` and no errors.
- [x] `!blood status` names the hit point bar and where it came from (HealthColors here) and lists the Mods found.
- [x] Token bar edited by hand to half or less → spatter under the token, on the Map layer, in front of the map image.
- [x] TokenMod `--set bar1_value|-5` → spatter.
- [x] AlterBars damage → spatter within a few seconds, with the GM on a page that is not the players' page.
- [x] To 0 → one pool, sized to the token (the ogre's is larger).
- [x] Move a wounded token → drops along the path.
- [x] `!blood set colour green` on a goblin → its blood is green; every named colour looks right.
- [x] Menu, Settings, Levels, Amounts, Images and Status cards render and their buttons work.
- [x] `!blood undo`, `!blood clear selected`, `!blood clear page` remove what they say and report the count.
- [x] Drag with waypoints (hold `Q`, or right-click while dragging): drops follow each leg.
- [x] DeathTracker 1.0 installed: Auto follows its bar; **Start at DeathTracker's Bloodied** works; **Lay the pool** = _When dead_ waits for a PC's third failed death save.
- [x] Open a page for the first time after blood was laid on it: the blood is in front of the map.
- [x] Player view: blood is seen; `!blood clear` is refused until **Players may clear blood** is on; then clears their page only.
- [x] Lifetime of 1 minute: blood goes on its own.
- [x] Page cap of 10: oldest trail drops go first.
- [x] Replace `spatter1` with a selected graphic; add a further image; reset.
- [x] Journal: **Blood and Honor - Help** and **- Command Deck** exist, neither visible to players; every Command Deck button works; change the language and both are rebuilt.
- [ ] One-Click options set on the Mod page are applied once at start-up. _Not possible until the Mod is in the One-Click library: a pasted script has no options. Covered by the automated suite._
- [x] Coming from 0.8: blood left by 0.8.2 is removed by `!blood clear --sweep`.
- [x] A game owned by someone else: the default images are laid (they are in MidNiteShadow7's library). _Checked in a game created by another account, with MidNiteShadow7 as a GM: spatters and pools were laid by hand, every image loaded and showed in front of the map. The Mod, its blood and its handouts were removed afterwards._
- [x] Combat Encounter Director 1.0.3: `!ced reset page` offers **Clear blood (n)** and the button clears it; with _Always_, `!ced reset all` clears and reports the count.
- [x] Combat Encounter Director 1.0.3: loading an encounter clears the page it was saved on.
- [x] Start-up: the GM is whispered **Blood and Honor is ready** with the version and Menu, Settings and Help handout buttons; the Help button opens the handout. With **Message at start-up** off, nothing is shown.
- [x] `!blood status`: **Blood by page** lists each page's count, with a note below saying what is counted and the most a page keeps.

### Notes from the live tests

- Blood laid on a page nobody had opened was hidden behind the map image: the image had no place in the page's draw order and was drawn over everything that had. 1.0.0 now gives such an image a place at the back before laying blood (`anchorMapImages`). Checked on the Tavern page, never opened before.
- Player view was checked with dynamic lighting off on the page, so the map could be seen without a token with sight.
- 0.8 blood was made by a probe script exactly as 0.8.2 makes it (GM notes `blood`, no name, Map layer): `!blood clear page` left it, `!blood clear page --sweep` removed it.
- DeathTracker: with its Bloodied threshold at 70%, a goblin at 60% bled with **Start at DeathTracker's Bloodied** on and did not with it off. With **Lay the pool** = _When dead_, a PC at 0 with two failed death saves had no pool; the third failure laid it.
