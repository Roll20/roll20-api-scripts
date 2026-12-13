# Resizer — Testing Guide

## Automated Tests

```bash
npm run build -- --no-bump
npm test
```

These cover the geometry of every object kind, zoom factors, fit and centre, calibration (including the Jumpgate grid offset), the 0.0.9 state upgrade and commands, and end-to-end zoom, undo, batch, calibrate, resize, settings and handout scenarios against a stubbed Roll20 API. They cannot check what Roll20 draws, so run the checklist below in a real game before release.

---

## Test Game

A Jumpgate copy of the Mod Test Lab ("Mod Test Lab - Resizer") with pages Walls Lab (walls, one-way and see-through walls, a door, a window, a Legacy wall, text labels), Battle Map, Coast, Docks, Market, Hex (V) and Hex (H). Run the checks on copies of pages you can afford to change, and finish each with **Undo**.

---

## Results for 1.1.0 (9 December 2026, Jumpgate, sandbox v1.5, game 22183322)

Installed into the game's `ResizerV1Test.js` script over 1.0.0 and driven over CDP from a signed-in GM profile.

- Welcome card on the first start after updating from 1.0.0: icon, "Resizer 1.1.0 is ready.", Menu, Command Deck, Help and Settings in a two-column grid, and the hint. **Command Deck** and **Help** open their handouts.
- Handouts: journal icon as the avatar, plain header (no ✦), v1.1.0. In the Help handout's Languages table, Code (flag and code) comes first; clicking **fr** switches to French and the open handout updates live with **fr** highlighted. `set language en-US` switches back.
- Settings card: the **Show the ready message at load** row toggles Off → On with a one-line confirmation. After a sandbox restart the ready card appears (Menu, Help, Settings, Hide at load); **Hide at load** turns it off, and the next restart says nothing.
- Dark mode (`localStorage.colorTheme = 'dark'`): menu, history, help and settings cards, error boxes, one-line confirmations, and the Help and Command Deck handouts all read correctly; light mode was checked through the cards above.
- `zoom 2` on Battle Map: 70 → 140 px cells, still 5 ft, 11 objects moved; `undo` puts it back, and it still holds 12 s later (page guard). `calibrate --cell 35 --ids <map>` doubles the map; `size large --ids <map>`; both undone exactly.
- Aligned buttons (later the same day, light and dark mode): menu, settings, page picker and history cards, plus the Command Deck and Help handouts. Every button in a card is one height (menu and page picker 42 px, settings and history 26 px); the settings and page-picker buttons form one 110 px column; no label overflows its button. The first try showed Roll20's own pink chat-button background on the links inside the cells, so links now set `background:transparent;border:none`. The handout button tables show no frame (`border:none`); the language buttons share one width.
- Bug fixes (10 December 2026): `calibrate --cell 35`, with and without `--fit-page`, on the Battle Map turned 90° and 270° doubles it on the page (2100 × 1400 becomes 4200 × 2800, the page 40 × 60 units) and undoes exactly; 45° is still refused. `set language klingon` is refused and the language stays; `constructor` and `__proto__` answer "Unknown command". Calibrating a turned map from a drawn box is covered by unit tests only. `fit` on the same map turned 90° and 270° fills the 2100 × 1400 page (before the fix it covered 1400 × 2100); `fit --keep-ratio` gives 933 × 1400, the biggest that fits; 0° and 180° are unchanged and every undo is exact.
- Hebrew (11 December 2026, light and dark mode): the menu, help, settings, page picker and history cards, a one-line message and two errors all run right to left, with sizes and commands left to right (`2100 × 1400 px`, `!resizer help`, `--ids`, `×2`). In both handouts text runs right to left and code left to right; flags no longer touch the language codes. The same cards in English are unchanged.
- Centre (11 December 2026): the menu's **Centre** button offers "Both ways", "Across only" and "Down only" in English, German and Hebrew, and **Calibrate** still asks "Squares across the box".
- Translations (12 December 2026): German, Hebrew, Japanese, French, Russian and back to English. Each language renames the two handouts in place (German "Resizer - Hilfe", Hebrew "Resizer - עזרה", Japanese "Resizer - ヘルプ"); the menu, settings and help cards and the German Help and Japanese Command Deck handouts read correctly; "„Sprache“ steht jetzt auf Deutsch." replaces "language is now de"; German "Einstellungen" in the menu's footer is drawn smaller and stays whole.
- Shared glossary (12 December 2026): German, Hebrew, Italian and Japanese, then back to English. The handouts were renamed in place (Italian "Resizer - Pannello comandi", Japanese "Resizer - コマンドデッキ"); the Italian Command Deck's labels fit their buttons and no Latin-script label broke inside a word.
- Not live-tested: the One-Click checkbox (this game runs Resizer as its own script, so it has no useroptions); covered by unit tests.

## Results (4 November 2026, Jumpgate, sandbox v1.5, game 22183322)

| Check                                                                                                                                                                                                 | Result |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Walls Lab `zoom 2 --pages Walls Lab`: map, tokens, text, walls (all three kinds), the room's walls, door, window and the Legacy wall line up with the art at ×2, drawn straight away without a reload | Passed |
| `undo` after that zoom: every object's geometry identical to before (22 objects compared)                                                                                                             | Passed |
| Menu **Zoom page** button: Jumpgate's "Macro Options" dialogs for the factor and tokens; **Keep their size** kept tokens at 70 px while the map doubled                                               | Passed |
| Menu **Undo: …** button                                                                                                                                                                               | Passed |
| Calibrate on Coast: map shrunk to 80 % (56 px squares) and offset; box over 5 × 3 squares; map back to 2100 × 1400 with its corner on a grid line; box deleted; undo brought both back                | Passed |
| Calibrate on a page with grid offset 30, 20: map corner moved to (30, −20); a dragged token snapped to x ≡ 65, y ≡ 15 (mod 70), confirming the offset directions                                      | Passed |
| Real canvas selection: `size large` on a clicked token; the menu listed it as 140 × 140 px (2 × 2 cells)                                                                                              | Passed |
| Page picker: ticked Docks and Market, **Zoom ticked pages** ×0.5 zoomed both; one undo restored both                                                                                                  | Passed |
| `zoom 1.5 --pages Hex (H)`: hexes drawn 1.5 × larger; undo restored the page                                                                                                                          | Passed |
| Command Deck handout buttons (Zoom ×2)                                                                                                                                                                | Passed |
| 0.0.9 upgrade: state `{config:{command:'rs'}}`, restart: "Upgraded from Resizer 0.0.9" greeting, `!rs page` works                                                                                     | Passed |
| `_lastpage` follows the GM's page change in the page drawer, so the menu and typed commands act on the page the GM is on                                                                              | Passed |

Platform facts found while testing are in `DEVELOPERS.md` (Legacy paths are redrawn; grid offset directions; the GM's client can save a page's old cell size back).

### Playwright (6 November 2026, same game)

`playwright-tests/tests/resizer/resizer.spec.ts` automates the menu, zoom ×2 with an object-by-object undo check, the Zoom page button with Keep their size, `size large`, calibrate from a 4 × 2 box, the page picker batch, `scale 2 down` and history: 8 of 8 passed. It needs PlaywrightHarness 1.8.0 or newer. Run it from `playwright-tests` with `ROLL20_GAME_ID=22183322` (and `PW_PROFILE_DIR` for a copied profile):

```bash
npx playwright test tests/resizer
```

The first runs found that the GM's Jumpgate client saved the old cell size back over 2 of 4 zooms (new width, old `snapping_increment`). With the page guard, 6 zooms and 6 undos in a row all kept the right cell size.

---

## Checklist

### Setup

- [ ] Install `Resizer.js` and save. The API console shows `-=> Resizer v1.1.0 … <=-`.
- [ ] A new install whispers the GM the welcome card (Menu, Command Deck, Help, Settings); a restart says nothing.
- [ ] With **Show the ready message at load** on (settings card or the One-Click checkbox), a restart whispers the ready card; **Hide at load** turns it off; unticking the One-Click box turns it off.
- [ ] The Help handout's Languages table: clicking a code switches language and moves the highlight.
- [ ] Cards and handouts read correctly in Roll20's light and dark modes (Settings > Accessibility).
- [ ] The Journal has **Resizer - Help** and **Resizer - Command Deck**, neither visible to players.

### Zoom

- [ ] `!resizer zoom 2` on a page with a map, tokens, text, Jumpgate walls of every kind, a door, a window and a Legacy wall: everything lines up at twice the size; `scale_number` unchanged.
- [ ] A token's light and vision still reach the same distance in feet.
- [ ] `undo` puts every object back exactly.
- [ ] `zoom 0.5`, `150%`, `1/2`, `to 140`; `zoom 1` and `zoom banana` are refused.
- [ ] `--keep-tokens` and the **Keep token size** setting; `--scale-tokens` overrides it.
- [ ] A page with a grid offset keeps the map on the grid after a zoom.
- [ ] Hex (V) and Hex (H): tokens still sit in their hexes.

### Batch

- [ ] Page picker: tick two pages, **Zoom ticked pages**, one undo restores both.
- [ ] `zoom 2 --pages Town, Docks`; an unknown name is reported.

### Calibrate

- [ ] Map with its own grid, box over several squares: squares match the page grid, box deleted; undo restores both.
- [ ] `--keep-box`, `--fit-page`, `--cell <px>`.
- [ ] Rotated map and missing box or map are explained.

### Selection

- [ ] Menu with tokens selected lists their sizes.
- [ ] **Resize**, **Creature size**, **Fit to page**, **Centre** from the menu; `--ids` from another Mod.

### Settings and upgrade

- [ ] Language change rebuilds the handouts; Hebrew shows right to left.
- [ ] `set command rs` makes `!rs` work and the handouts use it.
- [ ] Install 0.0.9, rename its command, replace it with 1.0: the renamed command and the 0.0.9 commands work.
