# 5E 2024 Class Kits

Clickable feature cards for all 12 fifth-edition (2024 rules) classes, levels 1–20. Each kit scales with the character's level and tracks the class resource on token bar 3.

## Contents (114 macros)
- **Classes:** Barbarian, Bard, Cleric, Druid, Fighter, Monk, Paladin, Ranger, Rogue, Sorcerer, Warlock, Wizard.
- **Subclasses:** one each (Berserker, Lore, Life, Land, Champion, Open Hand, Devotion, Hunter, Thief, Draconic, Fiend, Evoker).
- **Per class:**
  - a menu
  - a card for each feature you use
  - a 📖 card listing the always-on features
  - a 🔧 Setup card that fills bar 3 for your level, with Short and Long Rest buttons
- **Scales on its own:** Martial Arts die, Sneak Attack, Rage damage and uses, Bardic die, Divine Spark, Channel Divinity and Wild Shape uses, Focus, Sorcery Points, Pact slots, save DCs, and more.
- **With the Core Kit installed:** features that roll against a creature post one resolved card: Martial Arts, Flurry of Blows and Pact of the Blade roll against its AC; Stunning Strike, Divine Spark, Land's Aid, Quivering Palm, Hurl Through Hell, Turn Undead, Abjure Foes and Intimidating Presence roll its save (with 🎯 Next creature for groups); extra-damage features (Divine Smite, Sneak Attack, Divine Strike and others) show the damage with a 💥 Deduct and a Critical hit button. Run `!kits install` again after adding the Core Kit.
- **Resources:** cards that cost the resource take it automatically. ↩️ Undo gives it back and removes the action dot.

**Step by step:** [HOW-TO-GM.md](../5E%202024%20Core%20Kit/HOW-TO-GM.md) for GMs, [PLAYERS.md](../5E%202024%20Core%20Kit/PLAYERS.md) to share with players, and [GUIDE.md](../5E%202024%20Core%20Kit/GUIDE.md) for all eight scripts.

## Install
1. Install **TokenMod**.
2. Add `ClassKit.js` as a new mod script and save.
3. In chat, as GM, type `!classkit install all`, or name classes, e.g. `!classkit install monk sorcerer`.
   With several kits in the game, `!kits` shows the welcome card and `!kits install` installs every kit present in one go.
4. Each player selects their token, clicks **Class-Kits → their class → 🔧 Setup → Fill bar 3**, and repeats this after leveling up.

This creates **Kit-&lt;Class&gt;** characters (all players can use them) and a **Class-Kits** token button on every token.

## Needs
- Roll20 Pro.
- TokenMod.
- The D&D 5E 2024 character sheet. Level is read from `@{selected|level}`.
- Pairs with **5E 2024 Core Kit**, but doesn't require it.

## Limits
- Kits use total character level unless the character sets class levels. Multiclass: click **Class-Kits → ⚙️ Set class levels** and type for example `monk 3 sorcerer 2` (or `clear`). The kit then makes personal copies of those classes' cards with your class level built in, and Class-Kits shows "Your classes". The Core Kit's Rage, Martial Arts and Sneak Attack use the same levels. Command: `!classkit levels <character id> monk 3 sorcerer 2`. Players can set it for characters they control.
- Only the subclasses from the free rules are included.
- Heal buttons can't change 2024-sheet-linked HP bars.
- Bar 3 isn't synced with the sheet's own counters.

## Changelog
### 1.1.1 (2026-12-13)
- **Rules (2024):** Bardic Inspiration is rolled when the creature fails a D20 Test, and can turn it into a success.

### 1.1.0 (2026-12-13)
- **New:** Turn Undead, Abjure Foes and Intimidating Presence roll the target's save with the Core Kit and mark the condition.

### 1.0.0
- First release.

## Credits
Author: Emclusive. Code licence: MIT.

This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
