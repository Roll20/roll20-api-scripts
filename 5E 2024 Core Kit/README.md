# 5E 2024 Core Kit

Ready-made macros for everything any fifth-edition (2024 rules) character can do or carry. Install it once and every token in the game gets a button bar.

## Contents (130 macros)
- **Weapons:** all 38 weapons. Each card has properties and Mastery, a Normal / Advantage / Disadvantage roll, a STR or DEX choice for Finesse weapons, two-handed Versatile damage, a Deduct HP button with a Resistance option, and "Was a reaction" and "Was the Light bonus attack" buttons.
- **⚔️ Attacks, per character:** select your token and click **Attacks**, then **⚙️ Setup**:
  - Weapons you carry, each with a magic bonus (+1/+2/+3) and whether you're proficient.
  - Attacks per Attack action (1–4, for Extra Attack). One click rolls all of them.
  - Fighting Style: Archery (+2 to hit, ranged), Great Weapon Fighting (built into the damage: any 1 or 2 on a two-handed weapon die counts as 3), Two-Weapon Fighting (modifier on the Light bonus attack).
  - Class extras:
    - Rage damage
    - Sneak Attack, on Finesse or ranged weapons
    - Martial Arts: the bigger of the Martial Arts die and the weapon die, plus the better of STR or DEX, on Monk weapons and Unarmed Strike
    - Divine Smite button
    - Hunter's Mark
  - Extra damage on every hit, for example `1d6 Necrotic`.
  - Versatile weapons ask for one or two hands. Light weapons show the bonus attack.
  - The setup is kept per character in the script's storage. The cards are kept as `Atk-<character id>-<n>` abilities on the Core-Kit character.
- **Generic weapon cards** for anyone without a setup ask one question that covers the magic bonus and proficiency.
- **Actions** (the **Actions** token button): one card grouped as 🔵 Actions, 👊 Instead of an attack, 🟤🟣 Bonus & Reactions, ✋ Free and 🎯 Rolls. Actions that need a check offer their 2024 skills as roll buttons (Search: Insight, Medicine, Perception, Survival; Study: Arcana, History, Investigation, Nature, Religion; Influence; Hide: Stealth vs DC 15; Escape a Grapple). Includes:
  - the 12 standard actions
  - Grapple and Shove (DC worked out for you), Escape a Grapple
  - Unarmed Strike, Improvised Weapon
  - Opportunity Attack, Two-Weapon Fighting
  - Stand Up, Interact with an Object
- **Bonus Actions:** the **Bonus** token button whispers a card for the selected character: their class's Bonus Action features up to their level (with the Class Kits), the Bonus Action spells in their Spellbook (with the Spell Kit), and the ones anyone can take (potions, Antitoxin, poison, torch, Light weapon attack). It also states the 2024 limits: one per turn, no second slot spell after a Bonus Action spell, and Grapple and Shove are part of the Attack action.
- **Gear:**
  - Acid, Alchemist's Fire, Holy Water (save DC worked out for you)
  - Oil, Net, Ball Bearings, Caltrops, Hunting Trap, Healer's Kit
  - Antitoxin, Poison, Crowbar, Spell Scroll
- **Light sources:** Torch, Lamp, Hooded Lantern, Bullseye Lantern and Candle. Each one **lights the token with dynamic lighting**, and there's a Put out button.
- **Potions:** the four Healing potions plus seven common ones. Drinking is a Bonus Action.
- **Checks & skills:** all 18 skills grouped by ability, the six plain ability checks and Initiative (added to the Turn Tracker), read from the sheet.
- **Saving throws:** all six, read from the sheet.
- **Camp:** Short Rest (Hit Dice), Long Rest (also refills Spell Kit slots), Keep Watch, Forage.
- **Conditions:** 15 cards with buttons to add or remove a token marker.
- **Rules helpers:** Death Save, Falling, Jumping, Holding Your Breath.
- **End-Turn:** clears the action dots and advances the tracker if Table Helper is installed.

Every card marks the token automatically: 🔵 Action, 🟤 Bonus Action, 🟣 Reaction. ↩️ Undo removes the dot.

## Content packs (your own weapons and gear)
A pack is a separate mod script that adds weapons and gear to the kit, for example from books you own. Keep packs made from non-free books private to your game.

```js
var CoreKitPacks = CoreKitPacks || [];
CoreKitPacks.push({ name: 'House Arms', weapons: [
  // [ability name, label, emoji, category, damage, type, properties, STR|DEX|FIN, mastery, versatile die, melee 1/0, light 1/0, { fields }]
  ['Hand-Crossbow-Plus', 'Heavy Hand Crossbow', '🏹', 'House weapons', '1d8', 'Piercing', 'Ammunition (30/120 ft), Light, Loading', 'DEX', 'Vex', '', 0, 1,
    { fields: [['Note', 'Made by the gnomes of Brassvale.']] }]
], gear: [
  // [ability name, title, dot colour (blue/brown/purple or ''), [[label, text], ...]]
  ['Flash-Powder', '✨ Flash Powder', 'blue', [['Use', 'Throw up to 20 ft.'], ['Save', 'CON save DC 12 or Blinded until the end of its next turn.']]]
] });
```

- Ability names use letters, digits and hyphens only. The damage must be one dice expression, such as `2d8`.
- A mastery the kit doesn't know is left off the card.
- Pack weapons appear in the weapon menu under their category, in ⚙️ Setup's Add weapon list, and on the personal Attacks cards. Pack gear appears in 🎒 Gear under "From packs".
- Load order doesn't matter. The console shows `packs: House Arms (1 weapons, 1 gear)`. Run `!corekit install` again after adding a pack.

**Step by step:** [HOW-TO-GM.md](HOW-TO-GM.md) for GMs, [PLAYERS.md](PLAYERS.md) to share with players, and [GUIDE.md](GUIDE.md) for all eight scripts.

## Install
1. Install **TokenMod** from the script library.
2. Add `CoreKit.js` as a new mod script and save.
3. In chat, as GM, type `!corekit install`.
   With several kits in the game, `!kits` shows the welcome card and `!kits install` installs every kit present in one go.

This creates a **Core-Kit** character (all players can use it), a **Core-Kit** menu macro, and token buttons on every token: **Actions, Attacks, Bonus, Saves, Potions, Torch, Camp, End-Turn**.

## Commands (GM)
- `!corekit install`: create or update. Safe to re-run.
- `!corekit toolbar on|off`: show or hide the token buttons.

## Needs
- Roll20 Pro (mod scripts).
- TokenMod.
- The D&D 5E 2024 character sheet, which provides the attribute names used.
- Pairs with the **5E Effects Kit**: each weapon and unarmed attack card sends one extra hidden line, so the attack plays on the map (arrows fly, misses hit the wall behind). Without the Effects Kit the line does nothing.

## Limits
- Roll20 blocks scripts from writing to 2024-sheet characters. So Deduct HP and Heal buttons only change HP bars that aren't linked to a sheet (monsters). Players change their own HP on the sheet.
- Torch light needs Dynamic Lighting on, and is hidden in Daylight Mode.
- Great Weapon Fighting is built in for two-handed melee weapons (and Versatile ones when you pick Two hands). With the Martial Arts die it stays a reminder, because Roll20 can't nest those dice groups.
- Only Fighting Styles from the free rules are included. Use "Extra damage" for others.
- Rage damage, the Martial Arts die and Sneak Attack use total character level, or the class level when the character has set class levels in the Class Kits (Class-Kits → ⚙️ Set class levels).

## Players' commands
- `!corekit attacks`: your Attacks menu (the Attacks token button).
- `!corekit armsetup <character id>`: the setup card.
- `!corekit arms <character id> add <Weapon> <magic 0-3> <proficient 1/0>`, plus `remove <n>`, `n <1-4>`, `style none|archery|gwf|twf`, `rider rage|sneak|ma|smite|hm` and `extra <dice type>|none`. The setup card's buttons send these.
- Players can only change characters they control. The GM can change any character.

## Credits
Author: Emclusive. Code licence: MIT.

This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
