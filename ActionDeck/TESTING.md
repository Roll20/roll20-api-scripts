# ActionDeck: testing

## Automated tests

```bash
npm run build -- --no-bump
```

```bash
npm test
```

The tests load the built `ActionDeck.js` into a stand-in sandbox (`tests/roll20-stub.mjs`) holding a cut-down Pathfinder Second Edition character (`tests/fixtures/pf2e-character.json`). Build first: the tests run the built file, not `src/`.

## Checks in a live game

These cannot be tested outside Roll20. Use a game on the Pathfinder Second Edition by Roll20 sheet, Jumpgate, Mod sandbox v1.5, with a second account as a player who controls one character.

### As the GM

1. Select a character's token, type `!actiondeck`, press **Create deck**, then **Open deck**.
2. Press **Strike** on a ranged strike: a card is posted as the character, matching the sheet's own roll.
3. Press **#2**, **#3**, **Dmg** and **Crit**: each posts the matching roll.
4. On a strike whose fields refer to a drop-down prompt, press **Strike**: the prompt appears once and its answer is in the card.
5. **Edit** a ranged strike, choose its ammunition, press **Strike**: the item count goes down by 1 and shows on the deck. **Dmg** uses none.
6. Press + and − on Hero Points: the sheet changes and the open handout updates.
7. **Add a button**: add a cantrip with an attack, a spell with a save, a focus spell, a bomb, an elixir, a poison, an action, Perception, Fortitude, a skill and Initiative. Press each.
8. Set a bomb to use its own count and press **Throw**: its quantity goes down.
9. Remove a button, then **Undo remove**: it returns to its place.
10. **Create an Action Deck Macro**: make a macro and a token action, and run both.
11. `!actiondeck pack list`: write the Pathfinder pack to a handout, change a button label in it, load it, and see the label on the decks. Remove the loaded pack.
12. **Edit** a strike and press **Convert row**, roll from the sheet, then **Put row back**: the fields are as they were.
13. Change something with ChatSetAttr that a deck shows: the deck updates.
14. Add a strike on the sheet: the GM is asked whether to add a button.
15. **Edit** a strike and set **Ask for a target** to Yes. Press **Strike** and click a token: the card is posted and the GM is told hit or miss, with no defence number shown.
16. **Copy to...** another character with some of the same attacks: matching buttons arrive and the rest are listed.
17. `!actiondeck shared`: make a shared deck, add a command button, show it to all players, then delete it.
18. Create a deck for an NPC and press a strike.
19. Row templates. On a spare character add a ranged strike named `Master Bomb` whose traits field holds `}} {{info10_name=Traits}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}`. Type `!actiondeck templates`, choose that character, select another character's token (one with bombs and a deck) and press **Create**: pick a bomb and answer Yes to the deck button. The new strike is on the sheet with the template text intact and the bomb's row ID in it, rolls from the sheet, and has a button on the deck.
20. Change a field of the master, open **Details** and press **Preview re-apply**, then **Re-apply to all rows**: the row changes. Change a field of the row by hand, change the master again, and re-apply: the hand change is left alone until **Overwrite hand changes** is pressed.
21. `!actiondeck template rows`, then **Delete** beside the row: it leaves the sheet and the deck.
22. Give the master a calculation in its options: `!actiondeck template master --master <master> --calc weapon_strike|%%calc:weapon_ability+weapon_proficiency+weapon_item%%`. **Details** lists it under **Fields the master works out**. Make a row on a character of another level: its attack total is that character's, not the template character's. Edit the master on the sheet, make another row: the total is still worked out. Make the same row with RowForge and compare the two.
23. Check the Mod console for errors after each step.

### As the player

1. The character's deck is in the journal, with no Edit button, and other characters' decks are not.
2. Buttons, counters and the macro button work.
3. `!actiondeck add <character> ...` and `!actiondeck show <another character>` are refused.

### House look (9 December 2026)

Checked with Playwright in game 22201231 (Jumpgate, sandbox v1.5), spec `playwright-tests/tests/tools/zz-actiondeck-v100.spec.ts` (git-ignored), screenshots in `playwright-tests/reports/probe/ad100/`.

| Step                                              | Result                                                                                                                  |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `!actiondeck`, `settings`, `deck Kon`, `show Kon` | Icon in each card header; readable in the light and dark themes                                                         |
| Settings card                                     | Every button one width and height in one column; long values ("GM and controlling players") wrap inside                 |
| Main menu, deck menu, deck in chat                | Grid buttons in equal columns; Manage and Edit buttons line up                                                          |
| `set showReadyMessage on`, sandbox restarted      | "ActionDeck 1.0.0 is ready." card with Menu, Help, Settings, Hide at load                                               |
| Deck handout, Help handout                        | Deck buttons one size; language codes one size, the current one highlighted; both readable in the light and dark themes |
| Help handout's **fr** code                        | Settings card and Help handout in French; `set language en-US` switches back                                            |

Roll20's chat drops `display:flex`, `box-sizing` and `align-items` from inline styles, so each chat button is a one-cell table of a set height inside a fixed-width cell (Blood and Honor's method), sized from the longest label once per card. Roll20's handout styles draw a white frame round every table and cell, so every button table and cell sets `border:none`. A deck handout row of five buttons fits inside the card at 4.4em a button (checked in light and dark).

### Translations (12 December 2026)

Checked with Playwright in game 22201231, spec `playwright-tests/tests/tools/zz-actiondeck-langs.spec.ts` (git-ignored): German, Hebrew, Japanese, French, Polish and Finnish. In each, the menu, a deck menu, the add menu, a deck in chat, the deck handout and the Help handout are translated, including the built-in packs' words; no button label breaks inside a word; Hebrew runs right to left. The game is put back to English at the end.

## Known limits

- A Mod cannot put handouts into journal folders; the GM drags decks in once.
- Changes made by Mods other than ChatSetAttr show on the next redraw.
- Initiative and critical damage are always the sheet's own rolls.
