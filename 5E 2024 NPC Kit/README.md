# 5E 2024 NPC Kit

An NPC generator for games using the 2024 fifth-edition character sheet. One chat card makes a new, working character sheet in your journal: a **Quick NPC** (a stat block for the guard who turns up mid-session) or a **Detailed NPC** (a full class build, like a player character). Every NPC gets a generated description, and a secret only the GM sees.

## Contents
- **🧑 NPC generator** (the GM-only **NPC** macro, or `!npc`). One card shows every choice and what will be used. Each row has **▾** realistic options, **✏️** your own words and **🎲** random. **✅ Create NPC** fills anything you didn't pick at random.
  - **Kind:** ⚡ Quick (stat block, NPC layout) or 📜 Detailed (full class build, player layout).
  - **Role:** guard, soldier, knight, noble, merchant, priest, healer, cultist, bandit, thief, scholar, mage, hunter, sailor, innkeeper, adventurer, assassin, entertainer, monastery monk, commoner, or your own. The role suggests the class (★), level, equipment, alignment and clothes.
  - **Level** 1–20. Quick NPCs show the challenge rating it becomes (level 1 → CR 1/8 … level 20 → CR 17).
  - **Class:** the 12 classes (and a commoner for Quick NPCs), or your own class name using the rules of a class you pick. Detailed NPCs also get a **subclass** (one per class; you can rename it).
  - **Species:** the 9 SRD species, or your own. **Size** follows the species and asks when it can be Small or Medium.
  - **Name** (from name lists for each species), **gender**, **age**, **alignment**, **equipment** (poor · standard · fine · magic), **attitude** to the party, and whether players can see it in the journal (GM only by default).
- **⚡ Quick NPC:** challenge rating, XP, proficiency bonus, ability scores, saves, skills, senses, languages, resistances, AC with its armor, HP with its hit dice, Multiattack, one attack per weapon, the class's key features as actions and traits, species traits (such as a Dragonborn's Breath Weapon with its save DC), and for casters one 2024-style **Spellcasting** action (at will / 2 per day / 1 per day) plus their damaging cantrips as attacks. Works with the GM Kit's **Monster** card.
- **📜 Detailed NPC:** species, size, background (Acolyte, Criminal, Sage or Soldier, picked to fit the role), class with one level per level gained, subclass, Ability Score Improvements, HP for every level, hit dice, saving throw, skill (with Expertise), tool, weapon and armor proficiencies, class, subclass and species features, class resources (Rage, Focus Points, Channel Divinity…), spellcasting with spell slots (full, half and Pact Magic, plus Mystic Arcanum), cantrips and prepared spells, weapons as attacks, armor, gear, coins and magic items.
- **Description** in **Bio & Info:** height, build, hair, eyes, skin or scales, a distinguishing mark, clothes that fit the role and wealth; a trait, ideal, bond and flaw; voice and manner; what they want right now. The **secret** and attitude go in the **GM notes** only.
- **🧬 Copy as template** (the GM-only **NPC-Copy** token button, or `!npc copy`): select any character's token, such as a monster from the compendium, and get an independent copy with a new name and description, two ability scores changed by 1, and HP rerolled for stat blocks.
- **Result card:** 📜 Open sheet · 🧍 Place token · 🔁 New description · 💰 Loot (GM Kit) · 🗑️ Delete (asks first).

**Step by step:** [HOW-TO-GM.md](../5E%202024%20Core%20Kit/HOW-TO-GM.md) for GMs, [PLAYERS.md](../5E%202024%20Core%20Kit/PLAYERS.md) to share with players, and [GUIDE.md](../5E%202024%20Core%20Kit/GUIDE.md) for all eight scripts.

## Install
1. Add `NPCKit.js` as a new mod script and save. The console shows `NPC Kit ready`.
2. In chat, as GM, type `!npc install`.
   With several kits in the game, `!kits` shows the welcome card and `!kits install` installs every kit present in one go.

This creates two GM-only macros: **NPC** (put it on your macro bar) and **NPC-Copy** (a token button).

## Commands (GM only)
- `!npc` — the generator card (keeps your choices until you create). `!npc new quick` / `!npc new detailed` — start over at random.
- `!npc set <field> <value>`, `!npc roll <field>` — what the card's buttons send. Fields: kind, role, level, cls, sub, species, size, name, gender, age, align, equip, attitude, vis.
- `!npc create` — make the NPC. `!npc quick <role> [name]` — a Quick NPC in one step, e.g. `!npc quick guard` or `!npc quick innkeeper Maren Greaves`.
- `!npc copy` — copy the selected token's character.
- `!npc token <character id>` — place a token for an NPC the kit made (next to the selected token, or in the middle of the players' page).
- `!npc tokenimg` — use the selected token's picture for new NPC tokens. `!npc tokenimg clear` forgets it.
- `!npc desc <character id>` — new description. `!npc delete <character id> Yes` — delete the NPC and its tokens.
- `!npc install` — create or update the macros.

## Needs
- Roll20 Pro.
- The D&D 2024 character sheet by Roll20.
- Pairs with the **GM Kit** (a 🧑 NPCs row in GM Tools, Monster cards, loot), the **Spell Kit** (spell details on Detailed NPC sheets) and the **Place Kit** (place handouts use the NPC Kit's names; their 🧑 innkeeper and 👑 ruler buttons make that person with the matching species and gender), but doesn't need them.

## Limits
- Tokens need a picture from your own Roll20 library (marketplace pictures can't be placed by scripts). Copies reuse the original token's picture; otherwise set one with `!npc tokenimg`.
- Quick NPCs take the CR from the kit's own level table, not the official encounter maths. Check boss NPCs against your plans.
- Detailed NPCs take Ability Score Improvements, not feats, and one SRD subclass per class.
- Spell entries show their casting time, range and text when the Spell Kit knows the spell; other spells show only their name and level.
- Copied monsters keep their stat block; if a changed ability score affects an attack, check that attack on the sheet.
- Add your own classes, extra subclasses (picked from the ▾ on the Subclass row), species, backgrounds, spells or names from another script with `KitHooks.npcData` (see the comment at the top of NPCKit.js).

## Changelog
### 1.0.0
- First release.

## Credits
Author: Emclusive. Code licence: MIT.
This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd, licensed under the Creative Commons Attribution 4.0 International License (https://creativecommons.org/licenses/by/4.0/legalcode). Names, descriptions and feature summaries are the kit's own.
