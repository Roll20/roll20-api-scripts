# 5E 2024 GM Kit

GM tools for games using the 2024 fifth-edition character sheet: monster action buttons built from each monster's own stat block, group rolls for monsters, HP buttons, party status, an XP split, and one **GM Tools** menu for everything (including your own macros).

## Contents
- **👹 Monster card** (the GM-only **Monster** token button; works on several selected tokens at once):
  - AC, HP (from the token), speeds, CR, proficiency bonus and XP.
  - Multiattack text, then one button per **Action**, **Bonus Action**, **Reaction** and **Legendary Action**, and the monster's traits.
  - **Attacks:** pick Normal / Advantage / Disadvantage, click a target. The kit rolls, compares with the target's AC and says ✅ Hit, ❌ Miss or 💥 Critical (natural 20; natural 1 always misses). It rolls each damage type (crits double the dice) and gives a **💥 Deduct** button with the total and a Resistance / Vulnerability / Immunity choice.
  - **Other actions:** the description, the save DC and ability pulled out of the text, damage dice as rolls, and a Deduct HP button.
  - Marks 🔵 / 🟤 / 🟣 on the monster's token. **⏹️ End turn** clears them; **💀 Defeated** sets HP to 0 and adds the dead marker.
- **With the Core Kit installed,** Monster and My Sheet attacks and 🎯 save buttons post the same resolved card as every kit (Hit / Miss or Saved / Failed, damage, 💥 Deduct). The GM's monster cards stay whispered.
- **🧙 My Sheet** (the **My-Sheet** token button, for players too): the same card for a player's own character, whispered to them: AC, HP, speed, level and proficiency bonus, then every attack, action, bonus action, reaction and feature on their 2024 sheet. Saving-throw spells and items are 🎯 buttons with the DC: click a target and the kit rolls its save (bonus from its 2024 sheet), says Saved or Failed and rolls the damage (half on a save when the spell says so). Their attack, save and action cards and the 💥 Deduct line go to everyone; only the GM sees the target's HP. Players can only open it for characters they control.
- **Player Deduct buttons** work once each, and only for damage a card offered. A save entry deals half damage on a success only when its success text says so, or its description says half the damage.
- **🎲 Group save / 🎯 Group check** for all selected monsters, with their own bonuses (proficiency and Expertise from the stat block).
- **💥 Damage / 💚 Heal a target** (changes bar 1).
- **🧑‍🤝‍🧑 Party status:** every player-controlled token on the players' page, with HP (bar 1, coloured by how hurt) and AC (bar 2).
- **🏆 XP:** select the defeated monsters; the kit adds their XP (by CR, or the sheet's custom XP) and posts each character's share.
- **💰 Loot generator** (`!gmkit loot`, or 💰 in GM Tools):
  - **Battle difficulty:** Low 🟢 · Moderate 🟡 · High 🟠 · Deadly 🔴. Harder fights give more coins and push magic item rarity up, so a lone guard doesn't drop boss loot.
  - **👤 Loot for selected monsters:** uses each monster's CR. **💀 Defeated** also offers a "Roll its loot" button.
  - **💰 Treasure hoard:** pick the strongest monster's CR band and the difficulty.
  - **🎚️ Presets:** Common · Uncommon · Rare · Epic · Legendary / Unique (always includes one named, unique legendary item and a plot hook).
  - **🛠️ Custom:** a gold budget, how many magic items, lowest and highest rarity, a category, and whether the rest becomes coins.
  - Item rarity also follows the party's level (read from the character sheets, or set it yourself).
  - Results: coins, gems and art with a short description, SRD magic items with a one-line summary, gear and trinkets, and sometimes a plot hook. **🔁** rerolls one line; **🔁 Reroll all**, **📣 Show players**.
- **🎒 Party Stash:** a handout every player can read. **➕ Add to stash** puts a loot roll in it; ✋ gives an item to a character (noted in the handout), 🗑️ removes it.
- **⚖️ Split coins:** shares a roll's coins (or the stash's) between the party's characters; whatever can't be split goes to the stash.
- **🧰 Chest on the map:** puts a treasure marker where the selected token stands, hidden on the GM layer. **👁️ Reveal** it; when a player's token moves next to it, chat offers an **Open** button and the loot is shown to everyone. Use your own chest picture with ⚙️ *Set from selected token* (it must be uploaded to your library).
- **🧑 NPCs:** with the NPC Kit installed, GM Tools also shows New NPC, Quick guard and Copy selected.
- **🏘️ Places:** with the Place Kit installed, GM Tools also shows Places, Village, Town and City.
- **✨ Effects:** with the Effects Kit installed, every Monster card attack plays its effect on the map (a hit bursts on the target; a ranged miss flies on to the wall behind), and GM Tools shows effects and sounds on or off and a test button.
- **📌 Your macros:** GM Tools shows your own campaign macros by category. Common names (Combat-Manager, Next-Turn, Session-Start…) are pinned automatically if they exist.

**Step by step:** [HOW-TO-GM.md](../5E%202024%20Core%20Kit/HOW-TO-GM.md) for GMs, [PLAYERS.md](../5E%202024%20Core%20Kit/PLAYERS.md) to share with players, and [GUIDE.md](../5E%202024%20Core%20Kit/GUIDE.md) for all eight scripts.

## Install
1. Add `GMKit.js` as a new mod script and save. The console shows `GM Kit ready`.
2. In chat, as GM, type `!gmkit install`.
   With several kits in the game, `!kits` shows the welcome card and `!kits install` installs every kit present in one go.

This creates two GM-only macros, **GM-Tools** (put it on your macro bar) and **Monster** (a token button), and the **My-Sheet** token button for everyone. Nothing is written to character sheets.

## Commands (GM only)
- Players: `!gmkit sheet` — My Sheet card for their selected token. Its buttons (`!gmkit atk`, `!gmkit sv`, `!gmkit use`, `!gmkit hurt`) work for players on characters they control.
- `!gmkit` — GM Tools menu. `!gmkit install` — create or update the macros.
- `!gmkit monster` — Monster card for the selected tokens.
- `!gmkit save sel Dexterity`, `!gmkit check sel Stealth` — group rolls for the selected tokens.
- `!gmkit hurt <token id> <amount> [multiplier]`, `!gmkit heal <token id> <amount>`.
- `!gmkit party`, `!gmkit xp [characters sharing]`, `!gmkit endturn sel`, `!gmkit defeat sel`.
- `!gmkit loot` — loot menu. `!gmkit loot ind Deadly`, `!gmkit loot hoard 1 High` (CR band 0–3), `!gmkit loot tier rare`, `!gmkit loot custom 5000 3 1 2 W 1` (budget, items, lowest and highest rarity 0–4, category W/A/P/S/R/D/O or any, coins 1/0), `!gmkit loot level 5|auto`.
- `!gmkit stash` — Party Stash. `!gmkit stash split [characters]`.
- `!gmkit pin Category Macro-Name …`, `!gmkit unpin Macro-Name …` — choose which of your macros GM Tools shows.

## Needs
- Roll20 Pro.
- The D&D 2024 character sheet for monster cards and group rolls (other tokens still work with the HP, party and XP tools).
- Pairs with the **Core**, **Class**, **Spell**, **NPC**, **Place** and **Effects Kits**, but doesn’t need them. No other scripts required.

## Limits
- Attack bonus = proficiency + STR (melee) or DEX (ranged) + the stat block's extra bonus — the same formula the sheet uses. Check odd monsters against the stat block once.
- The target's AC is read from its sheet when you click (`@{target|ac}`); targets need a character sheet.
- Sheet-linked HP bars (player characters on the 2024 sheet) can't be changed by scripts; the kit says so.
- XP goes to chat; players add it to their own sheets.
- Loot can't be written into 2024 character sheets; players copy what they take from the Party Stash.
- The coin, gem and art amounts are the kit's own formulas (not the official treasure tables, which aren't in the SRD). Magic items are from SRD 5.2.
- Add your own items, coin amounts, gem names or art objects from another script with `KitHooks.lootData` (see the comment in GMKit.js).

## Changelog
### 1.2.0 (2026-12-13)
- **Fixed:** player Deduct buttons work once each, and only for damage a card offered.
- **Fixed:** "Immunity ×0" now deals no damage (it used to deal full damage); negative damage and healing are ignored; the modifier is at most double.
- **Fixed:** a save entry deals half damage on a success only when its success text says so, or its description says half the damage ("half its Speed" no longer counts).
- **Fixed:** My Sheet works for a summon the player controls on the token itself.
- Deduct buttons trigger the Table Helper's concentration check.

### 1.1.0 (2026-12-12)
- **New: 🧙 My Sheet** for players: their own character's card, attacks and saves.
- With the Core Kit installed, Monster and My Sheet attacks and saves post resolved cards.

### 1.0.0
- First release.

## Credits
Author: Emclusive. Code licence: MIT.

This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
