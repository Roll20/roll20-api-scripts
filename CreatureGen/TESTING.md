# CreatureGen — Testing Guide

## Automated Tests

```bash
npm run build -- --no-bump
npm test
node scripts/check-locale.mjs
```

- **`tests/parse.test.mjs`** runs the parser over the 29 Archives of Nethys statblocks in `tests/statblocks/` and compares each result with `expected/`. It also reads each statblock in six shapes: plain, escaped, rich text, code, capitals in the headings and PDF-wrapped lines.
- **`tests/creaturegen.test.mjs`** runs the built bundle in a stub of the Roll20 sandbox. It covers start-up (the welcome and ready cards), importing (tokens, handouts, names, players, batches), shared journals in each `shareJournals` mode, every ability card, rolled hit points, `--update` and 1.32 journals, both built-in sheet templates and custom template handouts, `template`, `check`, the settings and menus, the handouts (journal icon, language buttons), buttons lined up in grids and fixed-width rows, One-Click options, a background and text colour on every message and handout (light and dark themes), and an import, attack card, check and handouts in each of the 24 languages, and low-light vision. The stub returns inline rolls in reverse order, as Roll20 can, so the cards must match rolls to their markers.
- **`tests/edges.test.mjs`** covers failed imports, damaged data, unusual or badly copied statblocks, and the start-up repairs.
- **`tests/tools.test.mjs`** (including the translation check: missing keys, changed placeholders, English left in, and words the shared glossary replaces) and **`tests/coverage.test.mjs`** run the developer scripts for real, kept to a temporary folder by `script-sandbox.mjs` and `coverage-sandbox.mjs`.
- **`tests/units.test.mjs`** covers the pure helpers: command reading, 1.32's option names, attack options, concentration, rolls, rule links, token sizes, the template language and state clean-up.

`npm run baseline` runs 1.32 over the same corpus in a stub (`tests/legacy/baseline-1.32/`), to compare what it read with what 2.0.0 reads.

## Live Tests

Live tests are run in two games, both Jumpgate with sandbox v1.5:

- **Mod Test Lab – CreatureGen** (22284166): the Pathfinder by Roll20 sheet. The **Creatures** page holds the 29 corpus statblocks as tokens. A temporary `CGProbe` script is installed beside CreatureGen.
- **Mod Test Lab – CreatureGen PF Community** (22285795): a copy of the first, with the Pathfinder Community sheet, a sheet-made character **Sheet NPC**, and the 32 imported creatures.

### Checklist

Checked on 6 and 7 December 2026 unless marked otherwise.

- [x] Install `CreatureGen.js`; the console shows `-=> CreatureGen v2.0.0 … <=-` and no errors from CreatureGen.
- [x] Select all 29 corpus tokens and type `!creaturegen`: 29 made, 0 failed.
- [x] Tokens: name, hit points in bar 1 and Armour Class in bar 3, size (Large to 2 squares, Tiny shrunk), darkvision 60 where the senses give it, default token set.
- [x] Journals: avatar, the statblock in the GM notes, the description in the bio, the `CGen_` attributes.
- [x] Token action buttons: Init (adds to the turn order), Fort, Ref, Will, Attacks, Skills, Spells, Specials, Statblock and Describe all draw their cards.
- [x] Attack cards: the right dice on each roll (after the inline-roll order fix), critical threats, confirmations and critical damage.
- [x] Spell and feat links open the right Archives of Nethys pages, metamagic spells included.
- [x] Concentration and caster level checks.
- [x] `--update` after editing a statblock's hit points: the change is read, the token keeps its current hit points, and an ability added by hand is kept.
- [x] `--from-handout`.
- [x] Rolled hit points: three Goblins dragged from the journal got 4, 11 and 9.
- [x] Settings card, Help and Command Deck handouts, journal icon on both handouts.
- [x] `!creaturegen template pf1-roll20 Live test` makes the handout and chooses it; `skip` and a fixed value are honoured on `--update`.
- [x] **Pathfinder by Roll20:** the Troll opens as a filled NPC sheet with no creation prompt: CR, XP, size, type, init, senses, AC/touch/flat-footed, hp 63/63, HD, saves, speed, space, reach, abilities, BAB/CMB/CMD and skills.
- [x] **Pathfinder Community:** before Parse every import field is filled. Parse with **Manual Recalc after Parse** ticked gives the statblock's own totals and attack rows (Owlbear: AC 15/10/14, HP 47, Fort 10, Ref 5, Will 2, 2 claws +8, bite +8).
- [x] `!creaturegen check`: in 22284166 it recognises the Pathfinder by Roll20 sheet with no problems; in 22285795 `pf1-roll20` warns that the game uses the Pathfinder Community sheet; with 32 tokens selected it shows 8 lines, "And 24 more tokens", and writes the **CreatureGen - Check** handout.
- [ ] A player's view: abilities of a creature the player controls work, and one they don't control is refused.
- [ ] One-Click options set on the Mod page are applied once at start-up. _Not possible until the Mod is in the One-Click library: a pasted script has no options. Covered by the automated suite._
- [x] Another language: menus, cards and handouts change, and both handouts are rebuilt. _Checked for 2.1.0, see below._

### 2.1.0: shared journals

Checked on 9 December 2026 in Mod Demo – CreatureGen (22286864, Pathfinder by Roll20 sheet) with a temporary Playwright script, using goblins renamed "Zz Goblin".

- [x] Four goblins with the same statblock: one journal, four linked tokens, each with its own bars (6/6, unlinked); the report says "Made: 1. Linked to a journal already there: 3."
- [x] A goblin with 11 hit points: a journal of its own with `match`; linked to the first journal with the "differs" note and 6 hit points with `name`; two goblins gave two journals with `never`.
- [x] Rolled hit points: three tokens sharing a journal got 4, 8 and 6.
- [x] Importing an imported token again: linked back to its journal, no new journal.
- [x] `!creaturegen check`: "an import would link it to the journal Zz Goblin", and "…, whose statblock differs" for the 11-hit-point goblin.
- [x] `--update` on one token of a shared journal runs and keeps the link. _A changed statblock reaching every token is covered by the automated suite only: the game had no probe Mod to edit the journal's GM notes._
- [ ] Dragging the shared journal onto the map. _Unchanged from 2.0.0 and covered by the automated suite; not checked live._

### 2.1.0: look, languages and low-light vision

Checked in 22286864.

- [x] 9 December: the ready card, menu, settings, cards and the Help, Command Deck and Check handouts in the light and dark themes; the Help handout's language buttons; **Hide at load**.
- [x] 11 December: Hebrew cards read right to left, with commands and bonuses left to right (CMD 22).
- [x] 12 December: German, Hebrew, Japanese, French and Russian menus, settings, statblock cards and Help handout; buttons break no word. A basilisk's token got darkvision 60, Light Multiplier 200 and the old lighting's multiplier 2.
- [x] 12 December: the shared glossary's words in German, Hebrew and Russian, in the menu, settings, help card and both handouts.

### Notes from the live tests

- Roll20 returned four inline rolls as `$[[0]] $[[2]] $[[1]] $[[3]]`, so an Ogre's greatclub showed d20 damage. Rolls are now matched by their markers.
- The Pathfinder Community sheet's Parse failed (AC 11, HP 0, no attacks) while CreatureGen wrote some fields as numbers; it needs text. Its recalc after Parse then halved hit points (Young Red Dragon 115 → 54), which is why the template ticks **Manual Recalc after Parse**. Both were reproduced by running the sheet's own workers in Node.
- Characters opened in a browser profile copied for automation showed stale attribute lists, and the Community sheet made its defaults again on each open (the Ogre has three copies). Check sheets in a fresh browser.
