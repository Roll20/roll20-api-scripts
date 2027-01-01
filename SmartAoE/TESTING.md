# SmartAoE Manual Testing

This checklist validates `SmartAoE.js` in a live Roll20 game before release. Run it after every change to the root script; the `X.Y.Z/SmartAoE.js` snapshot must be byte-identical to the root copy before you start. Test in a **Jumpgate** game and, if possible, a **legacy** game.

Before the live checks, build and run the Node tests in the SmartAoE folder: `npm install`, `npm run build -- --no-bump`, then `npm test`.

## Setup

1. Install **libInline** and paste `SmartAoE.js` into the game's Mod (API) Scripts (or install both from the One-Click library). Disable any other copy of SmartAoE.
2. Restart the sandbox and open the API console.
3. On a square-grid page, on the Objects layer, place:
   - a token linked to a **player-controlled** character (a PC);
   - a token linked to an **NPC** character, with HP in bar 1;
   - optionally a second NPC a few squares away (to check the AoE edge).
4. Have a GM chat open, and if possible a player who controls the PC.

## Install and handout

1. Restart the sandbox.
   - Expected: The console logs `SmartAoE v1.5.0 initialized.` and no errors. On a fresh game an `AoEControlToken` character (with CW, CCW, Trigger-ALL, Trigger-Target token actions) and a GM `AoEGenerator` macro are created.
2. Open the Journal.
   - Expected: A **SmartAoE — Help & Reference** handout exists, is not shown to players, shows v1.5.0, has the SmartAoE icon as its journal avatar (once, not in the notes) and these sections: Overview, Quick start, Spell templates, Commands, !smartaoe parameters, Examples, Grid rules by game system, Other scripts, Tips & known limitations, Settings, Languages, Credits.
3. Run `!smarthelp`.
   - Expected: A whisper with a link that opens the handout; no second handout is created.
4. On a fresh game, the first start whispers the GM a welcome card; a second restart says nothing. Run `!smartaoe set showReadyMessage on` and restart: a ready card with Menu, Help, Settings and Hide at load. Check both cards in Roll20's light and dark themes.
5. Run `!smartaoe set language fr`.
   - Expected: The handout is rebuilt in French and `fr` is highlighted in its Languages table; clicking `en-US` there switches back. As a player, `!smartaoe set language de` is refused.
6. Run `!smartaoe set language he`, then `!smartaoe menu`, `!smartaoe set`, a trigger and `!smarthelp`.
   - Expected: Cards, messages, the results card and the handout read from right to left; commands, `--parameters` and damage such as `12 / 6` keep their own order. The handout is renamed into Hebrew, not doubled. `!smartaoe set language constructor` is refused. Set the language back to `en-US`.

## Spell templates

1. Run `!smartaoe spells`.
   - Expected: A menu of the 2024 spells with Tasha's. `!smartaoe spells 2014` lists Call Lightning and not Word of Radiance.
2. Select the PC and click Fireball.
   - Expected: A floating 20-ft circle with Fireball as the card title. Trigger it on the NPC: it is removed after the trigger.
3. Run `!smartaoe spell spiritGuardians --dc|13 --saveFormula|5eWIS` with the PC selected.
   - Expected: A 15-ft area round the PC that follows it and stays after a trigger.
4. Run `!smartaoe spells macro`.
   - Expected: An AoESpells token action that opens the menu; running it again updates it.
5. From the menu, click Clear links and answer NO, then again with YES.
   - Expected: NO leaves the AoEs linked; YES clears them.
6. Run `!smartaoe shapes`.
   - Expected: A card of equal buttons, four to a row, for the same shapes as the AoEGenerator macro; each draws its shape for the selected token.

## Creating and triggering AoEs

1. Select the NPC and run `!smartaoe {{ --aoeType|circle, float --radius|10ft }}`.
   - Expected: A control token (reticle) appears; moving it draws the red squares of a 10 ft circle.
   - Before moving it, run `!smarttrigger <controlTokenID>`. Expected: A whisper to move the control token first (before 1.0.1: "Cannot read properties of undefined (reading 'x')").
2. Select the control token and run `!smarttrigger` (or the Trigger-ALL token action).
   - Expected: A results card listing the creatures inside. For a spell template with nothing added, the roll, P/F and damage are dashes and a line says how to add a save and damage (before 1.2.2: 0, F and 0).
3. In Jumpgate, click one of the red squares (not the reticle) to select it, then run `!smarttrigger`.
   - Expected: The AoE still triggers (no "Cannot read properties of undefined" error).
4. Run `!smarttrigger <controlTokenID>` with nothing selected, then `!smarttrigger <controlTokenID> nosuchtoken`.
   - Expected: The first triggers everything in the AoE; the second whispers "Unable to find a target token…".
5. On a page of 10 x 10 squares, make a 60 ft `5econe` and move its control token all round the caster, page corners included.
   - Expected: The cone is redrawn every time and the sandbox keeps running (before 1.1.2: "Cannot read properties of undefined (reading 'x')"). The outline starts at the caster and goes round the covered squares, with no box or extra line (before 1.2.1 it was drawn to one side).
6. Set the page to 18.5 x 12.5 squares, then make a `5econe` and move its control token.
   - Expected: The covered squares line up with the map's grid (before 1.1.2 they were half a square off).
7. Drag a control token by its centre several times without reselecting anything, then draw a second AoE that overlaps it and move that one too.
   - Expected: Each drag picks up the control token, never a square; both control tokens stay above both AoEs' squares. In Jumpgate wait a second after each draw; the very first drag of a new AoE picks up the control token too (before 1.2.2 it picked up the first square).
8. Trigger an AoE with `--autoApply|true` on a normal token and one on the GM layer, then run `!smartaoe spell nonsense`.
   - Expected: The results, the GM's results, the damage and the error are all cards of the same width with the icon in the header; the error has a red line and light red text. Check them in Roll20's light and dark themes.
9. Run `!smarttrigger` with nothing selected.
   - Expected: A whisper asking you to select a control token; no error.
10. Delete the control token.
    - Expected: All its squares disappear.
11. Repeat with `--aoeType|5econe --origin|nearest, face` and use the CW / CCW token actions.
    - Expected: The cone's origin moves around the caster's corners and faces. Only that AoE is redrawn.
12. On a caster larger than one square, create `--aoeType|circle --radius|10ft --origin|nearest` and move the control token around.
    - Expected: The squares along every edge of the circle are drawn, whichever corner is the origin.
13. `--aoeType|circle, float --radius|2ft` with the control token in the middle of a square.
    - Expected: That one square is drawn (before 1.0.0, nothing was drawn).
14. Create two AoEs from the same caster (titles A and B, damage `[[11]]` and `[[22]]`), move both control tokens, then run `!smarttrigger <casterTokenID>`.
    - Expected: Two cards, A with 11 and B with 22 only.
15. `!smartpinggm <tokenID>` and `!smartpinggm nosuchtoken`.
    - Expected: A GM ping on the token; then a whisper that the token doesn't exist.

## Damage and healing

Use `--affectsCaster|true --autoApply|true --instant|true --noSave|true` on an AoE centred on the NPC unless stated otherwise.

1. `--damageFormula1|10 --damageFormula2|[[2*3]]`
   - Expected: The card shows two damage columns (10 and 6) and 16 damage is applied.
2. `--damageFormula2|5 --damageType2|cold` (no formula 1)
   - Expected: The card shows "Dmg:5cold" and 5 damage is applied.
3. `--damageFormula1|8 --damageType1|slashing --damageFormula2|6 --damageType2|fire --damageFormula3|10 --damageType3|cold --damageFormula4|4 --damageType4|poison` on an NPC with resistance to cold and immunity to poison
   - Expected: Two rows of two damage rolls, and 8 / 6 / 5 / 0 for the NPC. Hovering over the damage names the resistance and the immunity. In Hebrew the amounts still read left to right.
4. `--damageFormula1|[[ {2d6,3d6}kh1 ]]` and `--damageFormula1|[[8d6>4]]`
   - Expected: The rolls are evaluated as written (no `&#123;` or broken totals).
5. `--damageFormula1|-30`
   - Expected: "Healed … by 30".
6. `--damageFormula1|-500`
   - Expected: HP stops at max and the message ends "(@Max)".
7. `--saveFormula|<<1d20>> --dc|1 --damageFormula1|[[2*10]] --conditionPass|blue` (no `--noSave`)
   - Expected: Pass, 10 damage (half), and the `blue` marker is added with no stray commas in the token's markers.
8. `--saveFormula|5eDEX --dc|15 --damageFormula1|[[2*10]]`
   - Expected: A save is rolled and includes the character's DEX save bonus (2014 and 2024 sheets).
9. `--noSave|false --saveFormula|<<1d20>> --dc|10 --damageFormula1|10`
   - Expected: A normal save is rolled (before 1.0.0, `--noSave|false` broke the save formula).
10. `--damageFormula1|[[2d6]]` with **no** `--saveFormula` and **no** `--noSave`
    - Expected: The card is posted and the full damage is applied, as with `--noSave|true` (before 1.0.0 the trigger silently did nothing).
11. `--saveFormula|5eDEX --dc|13+4 --damageFormula1|10`, then the same with `--dc|13*2`
    - Expected: The first uses DC 17 (before 1.5.0, 13). The second is refused with a message, and no AoE is placed.
12. On a Pathfinder sheet, or with `reflex`, `saves_condition` and `rollmod_save` attributes on two characters: `--saveFormula|pf1REF --dc|15 --damageFormula1|10`
    - Expected: Each target rolls its own d20 and adds its own Reflex bonus.
13. Two targets, `--saveFormula|[[1d1+22]] --dc|15 --damageFormula1|10 --conditionPass|green --conditionFail|red`, then the same with `[[1d1+5]]`
    - Expected: Both targets show 23, P, 5 damage and the green marker, then 6, F, 10 damage and the red marker (before 1.5.0 both always failed).

## D&D 2024 (Beacon) sheet

Use a game with the D&D 2024 sheet on Mod Script Sandbox v1.5: a PC caster with spell slots and a Fire Giant (fire immunity) on bar 1. Run the macro from the [Beacon forum report](https://app.roll20.net/forum/post/12842711/script-update-smartaoe/?pageforid=12843607#post-12843607) (Fireball with `--resource|lvl3_slots_expended, 1, Level 3 slots, lvl3_slots_total`, `--saveformula|<<2d20kh1 + a{dexterity_save_bonus}>>` and the `npc_*` resist/vulnerable/immunity attributes).

1. Cast it with the PC selected.
   - Expected: "Level 3 slots: 1 used. Now 1 of N used.", and the sheet shows one more 3rd-level slot used. If the sheet won't let scripts change them: "Could not update …" and no AoE is drawn.
   - Cast until every slot is used, then once more. Expected: "Not enough Level 3 slots! … used = N of N" and no AoE is drawn.
   - Without the limit (`--resource|lvl3_slots_expended`) and no slots used. Expected: it counts up to `lvl3_slots_total` as above, with `lvl3_slots_expended` as the name (before 1.0.1: "Not enough lvl3_slots_expended!").
2. Trigger it over the Fire Giant.
   - Expected: The save includes the giant's DEX save bonus, the giant is listed as immune, and its HP doesn't change.
   - Give the giant an empty legacy `npc_immunities` attribute object (e.g. a one-off Mod script running `createObj('attribute', { characterid: '<giant character id>', name: 'npc_immunities', current: '' })`) and trigger again. Expected: still immune (before 1.0.1 the empty attribute hid the sheet's "Fire").
   - Give a 2014 NPC `npc_resistances` of `cold; bludgeoning, piercing, and slashing from nonmagical attacks` and hit it with a bludgeoning AoE, then a cold one. Expected: no **R** for bludgeoning (before 1.0.1 it resisted), **R** for cold.
   - Add a 2024 creature with the Magic Resistance trait (e.g. a Yuan-ti Infiltrator) to the area and trigger again. Expected: two saves are rolled for it, the lower one greyed out, and its R/V/I column shows **A** (before 1.0.1 it rolled once).
3. Repeat 1–2 in a 2014-sheet game.
   - Expected: Same results as before 1.0.0 (`lvl3_slots_expended` counts down without a limit); no "No attribute or sheet field found" errors in the API console.

## Markers and removal

1. Set the NPC to 10 HP, then deal 20 damage with `--zeroHPmarker|pummeled`.
   - Expected: The token gets `pummeled`. With HealthColors installed, it does **not** also get a Red X.
2. Heal it with `--damageFormula1|-30 --zeroHPmarker|pummeled`.
   - Expected: `pummeled` (and any `pummeled@N`) is removed.
3. On a spare token with 5 HP (not linked to a sheet), deal 10 damage with `--removeAtZero|true`.
   - Expected: The token goes to the back of the map layer and the GM gets a card with Delete and Bring back; nearby tokens are untouched. Bring back returns it to its layer at 0 HP; Delete removes it for good; `!smartaoe removed` lists the tokens still waiting.
4. `--conditionFail|red, blue, red` on a token that already has `red@2`.
   - Expected: Only `blue` is added; `red@2` is untouched.

## Apply all, Undo and Evasion

1. Trigger an AoE with a save over two NPCs, without `--autoApply`. Click one target's damage and type another number, then click **Apply all**.
   - Expected: Both lose HP, one by the number you typed. The message has Undo for each and Undo all.
2. Deal 3 more damage to one of them by hand, then click **Undo all**.
   - Expected: The HP and markers go back, except for the 3 damage. Apply all works again.
3. As a player who did not cast it, click Apply all.
   - Expected: A whisper says that only the GM and the caster can.
4. Select an NPC, run `!smartaoe evasion` and click **Evasion** under "Only the selected tokens". Trigger an AoE with `--saveFormula|5eDEX`, once with `--dc|-50` and once with `--dc|99`.
   - Expected: No damage, then half damage, with "Evasion" under the name.

5. Give an NPC resistance to fire. Trigger an AoE with `--damageFormula1|32 --damageType1|fire --saveFormula|5eDEX --dc|-50`, and hover over its damage on the card. Repeat with `--autoApply|true`, and with `--dc|99` on a creature with no resistance.
   - Expected: "32 fire → 16 (resistance) → 8 (save passed)", followed by the text about changing the damage; with `--autoApply` the explanation alone. The creature that takes all 32 has no explanation.

## One square and --size

1. Draw `--aoeType|square, float` with `--size|5ft`, `--size|10ft` and `--size|15ft` in turn, and move each control token.
   - Expected: 1, 4 and 9 squares. The 5 ft and 15 ft areas centre on a square, the 10 ft area on a grid intersection.
2. Draw a cone with `--size|15ft`.
   - Expected: A message says that --size is for circles and squares.

## Control token colour

1. Run `!smartaoe set`, click the **Control token colour** button and pick cyan. Draw an AoE from the shapes menu and one with `!smartaoe`.
   - Expected: Both control tokens are cyan and easy to see over the red squares.
2. Draw one with `--controlTokColor|yellow`, then one with `--controlTokColor|mauve`.
   - Expected: The first is yellow. The second is not drawn, and a message lists the colours.
3. Set the colour back to Default.
   - Expected: The next control token is the original red one.

## AoE layer

1. In a Jumpgate game with **AoE layer** on Automatic, draw a 30 ft square over a creature and click the creature.
   - Expected: The creature is selected and keeps its colours. The squares show above the map image, for the GM and for players.
2. Set **AoE layer** to Tokens and draw it again.
   - Expected: The squares lie over the creature.
3. Set it to Foreground and draw it again. Click the creature, then the control token.
   - Expected: The squares lie over both, and both can be selected. Roll20 fades the outline and the squares over tokens the viewer controls.
4. In a Legacy game, draw one on Automatic, then set Foreground and draw two more.
   - Expected: The first is on the token layer. The others are on the map layer, and the GM is told once that only Jumpgate games have a Foreground layer.
   - Some games (Mod Test Lab is one) report `_release: jumpgate` but load the Legacy client: `JUMPGATE_ENABLED` is false in the browser console and there is no FORE button. A Mod can't tell, so Foreground areas are drawn but can't be seen.
5. Set it back to Automatic.

## Image, outline and default parameters

1. Draw a floating circle with `--aoeImage|<address of an image in your library>` and move the control token.
   - Expected: One image, sized to the circle, follows the control token under the creatures. Triggering hits the creatures inside. Deleting the control token deletes the image.
2. Repeat with `--outlineOnly|true` instead of the image.
   - Expected: Only the outline is drawn; triggering hits the same creatures.
3. Run `!smartaoe set defaultParameters --aoeLayer|map`, then draw a shape from `!smartaoe shapes` and a spell template.
   - Expected: Both are drawn on the map layer. `!smartaoe set defaultParameters none` puts it back.

## Trigger-Target and stale links

1. Create a persistent (non-instant) AoE over the NPC and run `!smartquery <NPC token id>`.
   - Expected: Only the AoEs covering that token trigger, for that token only.
2. Delete one of the AoE's squares by hand, then run `!smartquery` again.
   - Expected: Still works (before 1.0.0 this failed with "Cannot read properties of undefined (reading 'get')").
3. Run `!smartclearcache`.
   - Expected: Stored links are cleared; existing drawings stay.

## Walls

On a page with dynamic lighting walls, draw two rooms side by side, divided by a wall with a door in it. Put an NPC in each room, close to the dividing wall.

1. Select the PC and run `!smartaoe {{ --aoeType|circle, float --radius|20ft --blockedBy|walls }}`, then move the control token into the first room, next to the wall.
   - Expected: Squares on the far side of the wall are not drawn. Triggering lists only the NPC in the first room.
2. Open the door, nudge the control token, and trigger again.
   - Expected: Squares seen through the doorway are drawn, and the second NPC is hit if it stands in one.
3. Repeat with `--blockedBy|walls, spread` and the door closed, with the control token near the end of a wall that does not reach the outer wall.
   - Expected: The AoE flows round the end of the wall, but no further than its radius.
4. Repeat with a 30 ft `5econe` from a caster standing against a wall, aimed along the wall.
   - Expected: The cone is drawn on the caster's side of the wall only.
5. Repeat steps 1 and 2 in a Legacy game (walls drawn as `path` on the Dynamic Lighting layer).
   - Expected: The same results.
6. Run an AoE without `--blockedBy`.
   - Expected: Walls are ignored, as before.

## Who sees the results

1. As a player, cast and trigger an AoE with `--whisperAll|gm`.
   - Expected: The player sees no card. The GM gets one card with every target. Apply, Undo and changed damage are whispered to the GM.
2. Remove `--whisperAll`, set **Results go to** to The GM only, and repeat with a typed command, a spell template and a shape.
   - Expected: The same each time. With The caster's player, the card is whispered to that player; with Everyone it is public.

## Several buttons for one effect

1. With CRL 2.4.0, make a listener that whispers the same SmartAoE button, with `--once|${rollid}`, to `"${player}"` and to `gm`. Roll as a player. Click the player's button, then the GM's.
   - Expected: One AoE. The GM is told that the button is no longer available. The next roll's buttons work.
2. Repeat with `--hide on`, and click the GM's button first.
   - Expected: One AoE. The player is told.

## Spell slots

Do this as a player, on a D&D 2014 character and on a 2024 one.

1. Run `!smartaoe spell fireball --slot|3`.
   - Expected: One level 3 slot is marked off the sheet, and a whisper says so.
2. Run `!smartaoe spell fireball --slot|ask`, and choose Level 4. Click the same button again.
   - Expected: One level 4 slot is spent and one AoE is made. The second click is told that the question is too old.
3. Delete the control token before you trigger the AoE, then click **Give back the slot** twice.
   - Expected: The slot comes back once.
4. As the GM, turn on **Spell slots**. As the player, open `!smartaoe spells` and click Fireball, then Sword Burst (list `all`).
   - Expected: Fireball asks for a level from 3 to 9 or No slot. Sword Burst doesn't ask.
5. Trigger an AoE that spent a slot, then remove it.
   - Expected: No offer to give the slot back.

## Damage through TokenMod

Install TokenMod, ScriptCards and HealthColors. Set `listen_to_tokenmod` to `1` on the `ScriptCards_Triggers` character, and give it a `change:graphic` ability that prints the token's old and new bar 1 and bar 4 values.

1. Turn on **Damage through TokenMod**. Trigger an AoE with `--bar|4,1` over two creatures, one with temporary HP in bar 4, and click **Apply all**.
   - Expected: The trigger's card appears once for each creature, with the right old and new values. HealthColors plays its effect once.
2. Click **Undo all**.
   - Expected: The bars and markers go back, and the trigger runs once more for each creature.
3. Repeat with a player clicking the buttons, with a creature whose bar 1 is linked to its sheet, and with `--removeAtZero|true`.
   - Expected: The same.
4. Disable TokenMod and apply damage.
   - Expected: The damage is applied, and the GM is told once that TokenMod isn't installed.

## Damage to NPCs only

Do this on the D&D 2014 sheet and on the 2024 one, with an NPC and a player character that has hit points in bar 1.

1. Set **Apply damage to** to NPCs only. Trigger an AoE with `--conditionFail|red` and a DC nobody makes over both, and click **Apply all**.
   - Expected: The player character's row says "Not applied automatically". The NPC loses hit points, both get the marker, and the message offers Apply for the player character and Undo for the NPC.
2. As the player, click **Apply** beside the player character, then **Undo**.
   - Expected: The hit points change once and come back, and the marker goes.
3. Repeat step 1 with `--autoApply|true`, with a healing AoE, and with **Damage through TokenMod** on.
   - Expected: The same.
4. With NPCs only, trigger an AoE with `--damageTo|everyone`. With Everyone, trigger one with `--damageTo|npcs`.
   - Expected: `--damageTo` wins each time.
5. On the 2024 sheet, drag a monster from the compendium onto the map, don't open its sheet, and repeat step 1.
   - Expected: It takes damage like any NPC.

6. On the Pathfinder by Roll20, Pathfinder Community and Pathfinder Second Edition sheets, repeat step 1 with a character set to NPC on its sheet and a player character that no player controls.
   - Expected: Only the NPC loses hit points.

## Hit points linked to the sheet

1. On a D&D 2024 character whose hit points have been changed on the sheet before, link bar 1 of its token to `hp`. Trigger an AoE over it, click **Apply**, then **Undo**. Repeat with a healing AoE.
   - Expected: The bar and the sheet change together, and both still show the new value after a few seconds (before 1.5.0, only the bar changed).
2. Repeat with **Damage through TokenMod** on.
   - Expected: The same (before 1.5.0, the bar often went back to its old value).
3. Repeat with a character whose hit points have never been changed on its sheet.
   - Expected: Only the bar changes, and the API console says that the sheet was not changed.
4. Repeat steps 1 and 2 on a D&D 2014 sheet.
   - Expected: The bar and the sheet change together.

## Calls from other Mods

1. From another Mod, send `!smartaoe` with `--selectedID` and a `--playerID` that is not a player's, then with neither.
   - Expected: No AoE. The GM alone is whispered what is wrong each time (before 1.5.0, everyone saw "Cannot read properties of undefined" the first time).
2. Repeat with a real player's ID and a `--dc|13*2`.
   - Expected: The message about the DC is whispered to that player.

## Global damage modifiers

1. On a D&D 2014 character add two Global Damage Modifiers with different damage types and tick one. Trigger an AoE with `--damageFormula1|[[1d10]] --globalDamage|true`.
   - Expected: The card shows two damage rolls: the AoE's own and the ticked modifier. Untick it and trigger again: only the first.

## Calls from other scripts

1. From a ScriptCards or other script, call `!smartaoe` with `--selectedID|<id> --playerID|<id> --aoeColor|#00ff0050`.
   - Expected: The AoE uses the colour passed (before 1.0.0 the player's colour always replaced it).
2. Repeat with `--playerID|` left blank.
   - Expected: No AoE. Only the GM is told that no player has that ID.
3. With HealthColors installed, damage a token through SmartAoE.
   - Expected: HealthColors re-colours the token straight away (`SmartAoE.ObserveTokenChange`), and `SmartAoE.ZeroHPMarkers()` lists the 0 HP markers used.
4. With SelectManager installed and the PC selected, run `!forselected smartaoe {{ --aoeType|circle, float --radius|20ft --damageFormula1|[[8d6]] }}`.
   - Expected: A whisper says inline roll 1 has no result and suggests `<<…>>`; no "reading 'total'" error (before 1.0.3 it crashed).
5. Repeat with `--damageFormula1|<<8d6>>`, then trigger the AoE over the NPC.
   - Expected: The AoE is drawn and the card shows 8d6 damage.

## Error reporting

1. Cause an error (e.g. `!smarttrigger` on a token id that is not an AoE).
   - Expected: A short error whisper in chat and the full stack trace in the API console (`SmartAoE error: …`).
