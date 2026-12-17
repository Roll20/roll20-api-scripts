# 5E 2024 Spell Kit

Clickable spell cards for fifth-edition (2024 rules) casters, plus a 📜 **Spellbook** button on every token that shows only that character's spells.

## Contents (72 spells)
- **Spells:** cantrips and levels 1–3 from the free rules (SRD 5.2), covering every caster class.
- **With the Core Kit installed, spells resolve against their target:** attack spells roll against its AC (Hit / Miss / Critical); save spells roll its saving throw for it (Saved / Failed) and apply full, half or no damage; darts always hit. Area spells roll the damage once, and **🎯 Next creature** rolls each other creature's save against it. Rays, beams and darts get **🎯 Next** for each one. Without the Core Kit, the four templates below are used.
- **Buff spells that land on a creature** (Bless, Hunter's Mark, Invisibility, Haste…) have a 🏷️ **Mark a creature** button: click it, click the creature, and it gets the marker (Invisible for Invisibility, the ✨ spell-effect marker otherwise). ❎ Unmark takes it off.
- **Four card templates:**
  - **Spell attack:** click a target, see its AC, roll with Normal / Advantage / Disadvantage, damage, and a 💥 Deduct HP button.
  - **Saving throw:** save type and DC, damage (half or none on a success), and a Deduct HP button with a "Half — saved" option.
  - **Healing:** dice plus your spellcasting modifier, and a 💚 Heal button.
  - **Utility:** effect, duration and concentration.
  - Magic Missile, Scorching Ray and Eldritch Blast show one row per dart, ray or beam.
- **Scaling:** leveled spells ask for the slot level and add the upcast dice. Cantrips scale at character levels 5, 11 and 17.
- **Automatic tracking:**
  - Casting marks 🔵 Action, 🟤 Bonus Action or 🟣 Reaction.
  - Concentration spells add the ⏱️ stopwatch marker, and have a Drop concentration button.
  - ↩️ Undo removes both.
  - **Light** and **Produce Flame** light the token, with a Put the light out button.
- **Catalog:** 📚 All spells, by level.

**Step by step:** [HOW-TO-GM.md](../5E%202024%20Core%20Kit/HOW-TO-GM.md) for GMs, [PLAYERS.md](../5E%202024%20Core%20Kit/PLAYERS.md) to share with players, and [GUIDE.md](../5E%202024%20Core%20Kit/GUIDE.md) for all eight scripts.

## Install
1. Install **TokenMod**.
2. Add `SpellKit.js` as a new mod script and save. The console shows `Spell Kit ready (72 spells)`.
3. In chat, as GM, type `!spellkit install`.
   With several kits in the game, `!kits` shows the welcome card and `!kits install` installs every kit present in one go.

This creates a **Spell-Kit** character (all players can use it) and a **Spellbook** token button on every token. If the game already has a macro called Spellbook, the script leaves it alone and says so.

## Spellbooks
- Select your token and click **Spellbook**. You get a whispered menu of your spells, grouped by level.
- **✏️ Add:** type spell names separated by commas.
  - The kit's spells are used first.
  - A name that isn't in the kit links a **campaign macro** of that name, so a game's own spells (for example from a rulebook you own) can sit in the same book.
  - Start a name with `#` to force your macro even when the kit has the spell.
- **➖ Remove:** type names. Every entry with that name goes, whether it's the kit's spell or your macro. Typing `#` in chat can run the macro instead of passing the name, so leave it out here.
- Players can edit books of characters they control. The GM can edit any book.
- Books are kept in the script's own storage, not on the sheet.

## Spell slots
- The Spellbook shows **🔮 Slots** (for example `L1 3/4 · L2 1/2`). Click **Manage** for a card with ➖ / ➕ per level.
- Casting a leveled spell from a card uses one slot of the level you pick and says what is left. With none left it warns you instead.
- Maximums are worked out from class and level (full casters, and half casters for Paladin and Ranger). Multiclass characters use the class levels set in **Class Kits**.
- If the sheet doesn't show your class, click **🧙 Set class**. For Warlocks or anything unusual, type the slots with **⚙️ Set** (for example `4 3 2`). **🔄 Auto** goes back to the worked-out values.
- **🛏️ Long Rest: refill** fills them up. The Core Kit **Long Rest** does this for you.
- Slots are kept in the script's storage, not on the sheet, so tick the sheet too if you use both.

## Content packs (your own spells)
A pack is a separate mod script that adds spells to the kit. Use it for spells from books you own in your own game. Don't publish packs made from non-free books.

```js
var SpellKitPacks = SpellKitPacks || [];
SpellKitPacks.push({ name: 'House Spells', spells: [
  // [name, level (0 = cantrip), cast A/B/R/M, kind atk/save/heal/buff, classes, options]
  ['Frost Lance', 1, 'A', 'atk', 'So Wi', { range: '90 ft', dmg: '2d8', type: 'Cold', up: '1d8', effect: 'Its Speed drops by 10 ft.' }],
  ['Dread Pulse', 2, 'A', 'save', 'Wa', { range: 'Self', area: '10-ft Emanation', save: 'WIS', dmg: '3d6', type: 'Psychic', half: 1, conc: 1, dur: '1 minute' }]
] });
```

- **Cast:** A = Action, B = Bonus Action, R = Reaction (add `trigger`), M = 1 minute or more.
- **Classes:** Bd Cl Dr Pa Ra So Wa Wi, or any other class name written in full (for example `Artificer`).
- **Options:**
  - `range`, `area`, `dur`, `conc` (1), `effect`, `upText`.
  - `dmg` (`NdM`) and `type`.
  - `up`: dice added per slot above the spell's level. Cantrips scale on their own.
  - `rep`: `'end'` or `'start'` when a failed save is repeated at the end or start of each of the creature's turns (with the Core Kit, the save then rolls itself).
  - `save` (`STR`…`CHA`) and `half` (1 = half on a success).
  - `src`: the source shown on the card (defaults to the pack name).
- Load order doesn't matter. The console shows `packs: House Spells (2)`. Run `!spellkit install` again after adding a pack.
- A kit spell with the same name wins. Pack rows with an unknown cast code or level are skipped.

## Commands
- `!spellkit install` (GM): create or update. Safe to re-run.
- `!spellkit book`: open the selected token's spellbook.
- `!spellkit slots <character id> [use 1 | gain 1 | rest | set 4 3 2 | auto | class sorcerer]`: the slots card and its buttons.
- `!spellkit spend <character id> <slot level>`: what a spell card sends when you cast. Uses one slot.
- `!spellkit learn <character id> Fire Bolt, Shield, …` and `!spellkit forget <character id> …`: what the Add and Remove buttons send. Use them to set up books for players.

## Needs
- Roll20 Pro.
- TokenMod.
- The D&D 5E 2024 character sheet. Cards read `spell_attack_bonus`, `spell_save_dc`, `pb` and `level` from the selected token.
- Pairs with the **5E 2024 Core Kit**, **Class Kits** and **NPC Kit** (Detailed NPCs show this kit's casting time, range and text on their spells), but doesn't need them.
- Pairs with the **5E Effects Kit**: damaging and healing spell cards send one extra hidden line, so the spell plays on the map (a fire bolt flies and explodes, Fireball bursts where you aim). Because of that line, save, area and healing spell cards ask for one target ("Aim at" or "Heal who"), with or without the Effects Kit; without it the line does nothing.

## Limits
- **Slots aren't written to the sheet.** Roll20 blocks scripts from writing to 2024-sheet characters, so the kit keeps its own count. Pact Magic slots (Warlock) need ⚙️ Set, and the kit refills them only on a Long Rest: use ➕ after a Short Rest.
- Heal and Deduct HP buttons can't change HP bars linked to a 2024 sheet. They work on monster tokens.
- Only spells of level 3 and lower are built in. Spells outside the free rules aren't included: add them with a content pack, or link your own macros.
- The spellcasting modifier is worked out as save DC − 8 − proficiency bonus. That's because the sheet's own `spellcasting_ability` value doesn't roll correctly.
- Multiclass characters use total level for cantrip scaling, and a single save DC.

## Changelog
### 1.1.1 (2026-12-13)
- **Rules (2024):** Command is on the Bard list.
- **Fixed:** built-in concentration spells now report concentration to the other kits.

### 1.1.0 (2026-12-13)
- **New:** spell cards resolve against the target with the Core Kit (attack, save, half damage, Deduct).
- **New:** buff spells get 🏷️ Mark a creature / ❎ Unmark buttons; packs can set `rep` for spells whose save repeats.

### 1.0.0
- First release.

## Credits
Author: Emclusive. Code licence: MIT.

This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
