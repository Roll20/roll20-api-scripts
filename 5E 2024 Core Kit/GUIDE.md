# 5E 2024 Macro Kits for Roll20 — Guide

Eight mod scripts that give every character in a Roll20 game ready-made, clickable macros for the 2024 fifth edition rules. They track action use with token dots, track class resources on a token bar, light tokens with torches, and give each caster a spellbook. The GM Kit adds monster action buttons and GM tools, the NPC Kit makes complete NPC character sheets, the Place Kit names villages, towns, cities and kingdoms and turns them into journal handouts, and the Effects Kit plays every attack and spell on the map, with sound.

| Plugin | What it gives you | Install command |
|---|---|---|
| **Core Kit** (`CoreKit.js`) | Everything any character can do or carry: a per-character ⚔️ Attacks button (own weapons, magic bonus, Extra Attack, Fighting Style, class extras), 38 weapons, all actions, gear, potions, conditions, saves, camp and rests, light sources, end turn, plus token buttons on every token | `!corekit install` |
| **Class Kits** (`ClassKit.js`) | Feature cards for all 12 classes, levels 1–20, one subclass each, with the class resource on bar 3 | `!classkit install all` |
| **Spell Kit** (`SpellKit.js`) | 72 spell cards (cantrips to level 3) with upcasting, concentration markers and token light, plus a Spellbook button showing each character's own spells | `!spellkit install` |
| **GM Kit** (`GMKit.js`) | GM only: a Monster token button with one button per stat-block action (attacks roll vs AC with damage and Deduct HP), group saves and checks for monsters, party status, XP split, a loot generator with a Party Stash handout and treasure chests on the map, and a GM Tools menu that pins your own macros | `!gmkit install` |
| **NPC Kit** (`NPCKit.js`) | GM only: an NPC generator that makes a new character sheet in one card, either a Quick NPC (stat block with CR that works with the Monster card) or a Detailed NPC (full class build with spells, gear and coins), with realistic options, custom entry and random for every choice, a generated description in Bio and a secret in GM notes; also copies any character or compendium monster as a varied template | `!npc install` |
| **Place Kit** (`PlaceKit.js`) | GM only: names for hamlets, villages, towns, cities, capitals, kingdoms, regions and landmarks in two clicks (pick a size, pick one of 5 names), turned into a journal handout with what players may see and a rumour, secret and trouble in the GM notes; optional label on the map, and buttons to make the innkeeper or ruler with the NPC Kit | `!place install` |
| **Effects Kit** (`EffectsKit.js`) | Visual and sound effects for attacks and spells, seen by everyone on the page: fire bolts and arrows fly from the attacker and explode on the target, misses fly on to the wall behind or fizzle, melee hits burst, heals glow, Fireball bursts where it was aimed. Hit or miss comes from the card's own roll against the target's AC. Works with GM Kit monsters and Core Kit and Spell Kit cards; sounds play from Jukebox tracks with set names | `!fx install` |
| **Table Helper** (`TableHelper.js`) | GM only: turn order help (add selected tokens at an initiative, next turn, stop), clears each token's action dots when its turn starts, Concentration check reminders when a concentrating token takes damage, Short and Long Rest resets, and session start/end notes with a recap | `!th install` |

The eight are independent: you can install any one alone. They work best together, because the Core Kit's **Bonus** button lists each character's class features (Class Kits) and Bonus Action spells (Spell Kit). The kits share these through a small `KitHooks` object, so load order doesn't matter.

**Step by step:** [HOW-TO-GM.md](HOW-TO-GM.md) walks a GM from an empty game to the end of a session, with a list of common problems. [PLAYERS.md](PLAYERS.md) is a short page to share with your players. This guide is the full reference.

---

## 1. Requirements

- **Roll20 Pro**, the paid tier that allows mod scripts. It is needed only by the GM who creates the game.
- **TokenMod** by The Aaron, from the Roll20 script library. The Core, Class and Spell Kits use it for the dots, bar 3, lighting and HP buttons. Without it, their cards still show and roll, but those buttons do nothing. The GM, NPC, Place and Effects Kits don't need it.
- **Character sheet:** built and tested on the **D&D 5E 2024** sheet by Roll20. The cards read these sheet values:
  - `level`, `pb`
  - `strength_mod` … `charisma_mod`
  - `strength_save_bonus` … `charisma_save_bonus`
  - `hit_dice`, `hit_dice_max`
  - `passive_wisdom`, `perception_bonus`, `survival_bonus`
  - `spell_attack_bonus`, `spell_save_dc` (Spell Kit)
  - On other sheets, cards that use a missing value show an error in chat.
- **No other mod scripts are needed.** End-Turn also sends `!th endturn`; Table Helper answers it (advances the turn order and clears dots). Without Table Helper it does nothing.

### What each kit needs

| Kit | TokenMod | 2024 sheet | Works better with |
|---|---|---|---|
| Core Kit | Yes | Yes | Class Kits and Spell Kit (they fill the **Bonus** card), Effects Kit (attacks play on the map) |
| Class Kits | Yes | Yes | Core Kit (Bonus card; Rage, Martial Arts and Sneak Attack use the class levels) |
| Spell Kit | Yes | Yes | Core Kit (Bonus card, Long Rest refills slots), Class Kits (multiclass slots), Effects Kit |
| GM Kit | No | For Monster cards and group rolls | NPC Kit and Place Kit (extra rows in GM Tools), Effects Kit (monster attacks play on the map) |
| NPC Kit | No | Yes | Spell Kit (spell details on Detailed NPCs), GM Kit (Monster card, loot), Place Kit |
| Place Kit | No | No | NPC Kit (🧑 innkeeper and 👑 ruler buttons), GM Kit (💰 shop loot, GM Tools row) |
| Effects Kit | No | No | GM Kit, Core Kit, Spell Kit. On its own it only plays its test buttons. |
| Table Helper | No | No | Core Kit (End-Turn sends `!th endturn`; dots it clears are the Core Kit's) |

**Game settings some features use:** Dynamic Lighting (Torch and other lights; walls for missed attacks to hit), Jukebox tracks with set names (sounds), and pictures uploaded to your own library (NPC tokens, your own chest picture).

## 2. Installing in a game

1. Open the game's **Settings → Mod (API) Scripts**.
2. Install **TokenMod** from the library dropdown.
3. Click **New Script**, name it `CoreKit.js`, paste the file's contents and click **Save Script**. Do the same for `ClassKit.js`, `SpellKit.js`, `GMKit.js`, `NPCKit.js`, `PlaceKit.js`, `EffectsKit.js` and `TableHelper.js`.
4. Check the output console for these lines:
   - `Core Kit ready (169 macros)`
   - `Class Kits ready (12 classes)`
   - `Spell Kit ready (72 spells)`
   - `GM Kit ready`
   - `NPC Kit ready`
   - `Place Kit ready`
   - `Effects Kit ready`
   - `Table Helper ready. Type !th install`
5. Open the game as GM. A **🎲 Macro Kits — welcome** card is whispered to you: ✅ for each kit found, ⬜ with the file name for each one missing, and a warning if TokenMod is not installed. Click **📦 Install all** (or type `!kits install`). Every kit present installs in one go, then a closing card lists what to put on the macro bar and what players do next. Type `!kits` any time to see the welcome card again; it also comes back by itself when you add or remove a kit.


   To install one kit alone, type its own command instead:
   - `!corekit install`
   - `!classkit install all`, or only the classes at your table, e.g. `!classkit install monk sorcerer`
   - `!spellkit install`
   - `!gmkit install` (then put **GM-Tools** on your macro bar)
   - `!npc install` (then put **NPC** on your macro bar)
   - `!place install` (then put **Places** on your macro bar)
   - `!fx install` (then put **Effects** on your macro bar). For sounds, add Jukebox tracks named as in the Effects Kit README (`fx-fire-travel`, `fx-fire-hit`…); missing ones are skipped.
   - `!th install` (then put **Turns** on your macro bar)
6. Each player selects their token and clicks **Class-Kits → their class → 🔧 Setup → Fill bar 3 for my level**.
7. Each player clicks **Attacks → ⚙️ Setup** and adds their weapons, attacks per action, Fighting Style and class extras.
8. Casters click **Spellbook → ✏️ Add** and type their spells, or the GM sets them up with `!spellkit learn`.

### What the installers create

- **A character called Core-Kit**, one called **Kit-&lt;Class&gt;** for each class you install, and one called **Spell-Kit**. All players can use them, and every macro is one of their abilities.
- **Campaign macros, visible to everyone, shown as token buttons on every token:**
  - **Attacks**, **Bonus**, **Saves**, **Potions**, **Torch**, **Camp**, **End-Turn** (from Core Kit)
  - **Class-Kits** (from Class Kits)
  - **Spellbook** (from Spell Kit)
  - **Core-Kit**, which opens the full menu from the Collection tab.
- The installers only touch what they created. If the game already has a macro with one of those names, the installer leaves it alone and tells you it skipped it.

### Updating

Paste the new script version over the old one and save. Then run `!kits install` again (or that kit's own install command). Abilities are updated in place, nothing is duplicated, and characters' own macros are never touched.

If you add the Effects Kit to a game that already has the Core Kit or Spell Kit, run `!kits install` once more, so their attack and spell cards get the extra effect line.

### Removing

Delete the Core-Kit, Kit-* and Spell-Kit characters and the toolbar macros, then delete the scripts. `!corekit toolbar off` hides the token buttons without deleting anything.

## 3. GM commands

| Command | Does |
|---|---|
| `!kits` | The welcome card: which kits are in the game, a TokenMod check and the 📦 Install all button |
| `!kits install` | Installs or updates every kit present, in order, then shows what to do next |
| `!corekit install` | Creates or updates the Core-Kit character and the token buttons |
| `!corekit attacks` | (players too) The selected character's Attacks menu. ⚙️ Setup is inside it |
| `!corekit toolbar on` / `off` | Shows or hides Actions, Attacks, Bonus, Saves, Potions, Torch, Camp and End-Turn on every token |
| `!corekit bonus [character id]` | The Bonus Actions card for that character (or the selected token). Players can use it too |
| `!classkit install all` | Creates or updates all 12 class kits and the Class-Kits button |
| `!classkit install monk wizard …` | Only those classes. Valid names: barbarian, bard, cleric, druid, fighter, monk, paladin, ranger, rogue, sorcerer, warlock, wizard |
| `!classkit kits` | (players too) What the Class-Kits token button sends: the kit list, with "Your classes" for a multiclass character |
| `!classkit levels <character id> monk 3 sorcerer 2` | (players too, own characters) Sets class levels for a multiclass character and builds their personal class cards. `clear` removes them |
| `!spellkit install` | Creates or updates the Spell-Kit character and the Spellbook button |
| `!spellkit learn <character id> Fire Bolt, Shield, …` | Adds spells to that character's book. A name not in the kit links the campaign macro of that name; start it with `#` to force the macro |
| `!spellkit forget <character id> …` | Removes every book entry with those names, kit spell or own macro. Leave out `#`: in chat it runs the macro |
| `!spellkit slots <character id>` plus `use 1`, `gain 1`, `rest`, `set 4 3 2`, `auto` or `class wizard` | Shows or changes that character's tracked spell slots |
| `!gmkit` | GM Tools menu: monsters, HP, party, XP and your pinned macros. See the GM Kit README for every command |
| `!gmkit monster` | Monster card for the selected tokens (also the GM-only **Monster** token button) |
| `!gmkit loot` | Loot generator: by monster CR and battle difficulty, hoards, Common…Legendary presets, custom budgets. `!gmkit stash` opens the Party Stash |
| `!npc` | NPC generator card: Quick or Detailed NPC, role, level, class, species, name and more. `!npc quick guard` makes one in a single step; `!npc copy` copies the selected token's character. See the NPC Kit README for every command |
| `!place` | Place menu: one button per size, then 5 names to pick from; the picked name becomes a hidden handout with a result card (label on map, show to players, new details, innkeeper or ruler NPC, delete). `!place village` jumps straight to 5 village names. See the Place Kit README for every command |
| `!fx` | Effects card: effects and sounds on or off, speed, volume, test buttons (pick two tokens), the Jukebox track names with ✅ found or ❌ missing, and a wall count. See the Effects Kit README for every command |
| `!th` | Table Helper menu (also the GM-only **Turns** macro): start combat, add the selected tokens at an initiative, next turn, stop, Short or Long Rest, session start and end |
| `!th start` / `!th add 15` / `!th next` / `!th stop` | Turn order: start (opens the tracker, clears dots and asks for Initiative), add the selected tokens at initiative 15 (the current turn stays on top), next turn (clears the new token's dots), stop |
| `!th endturn` | (players too) Moves on only if a selected token is the one whose turn it is. Core Kit's End-Turn sends it |
| `!th rest short` / `!th rest long` | Clears the action dots on the page; a Long Rest also ends Concentration |
| `!th session-start` / `!th session-end --recap <text> --notes <text>` / `!th recap` | Session notes: a recap players can read and GM-only notes, saved in a session log handout; `!th recap` shows the last recap |
| `!corekit` / `!classkit` / `!spellkit` | Shows help in chat |

**A monster attacks:** select the monster token, click **Monster**, click an attack and pick the target.


**A quick NPC:** `!npc`, 🎲 Reroll all until you like it, ✅ Create NPC.


**A village:** `!place`, 🏡 Village, pick a name. The handout is GM only until you click 👁️ Show to players.


**Effects:** `!fx` opens the Effects card. Its test buttons play an effect between two tokens. A missed missile flies on until it hits a wall.



## 4. How players use it

- **Select your token first.** Every card reads your stats from the selected token's sheet.
- **⚔️ Attacks:** the fastest way to attack. Set it up once with ⚙️ Setup:
  - Choose your weapons, with magic bonus and proficiency, and your attacks per action (2 with Extra Attack).
  - Choose your Fighting Style and class extras: Rage, Sneak Attack, Martial Arts, Divine Smite, Hunter's Mark.
  - Add any extra damage on every hit.
  - Each weapon button then rolls all your attacks at once, with every bonus included. Monk weapons use the bigger of the Martial Arts die and the weapon die.

- **Token buttons:** Actions (with 🎯 Checks & skills), Attacks, Bonus, Saves, Potions, Torch, Camp, End-Turn, Class-Kits and Spellbook appear above any selected token.
- **Attack and damage cards** ask you to click a target. They then show its name and AC (from bar 2), roll with Normal, Advantage or Disadvantage, and give a **💥 Deduct HP** button with a Resistance or Vulnerability option.
- **Action dots** are added automatically when you use something:

  | Dot | Means |
  |---|---|
  | 🔵 blue | Action used |
  | 🟤 brown | Bonus Action used |
  | 🟣 purple | Reaction used |
  | 🟡 yellow | Action Surge used |

  - **↩️ Undo** on a card removes its dot, and gives back the resource it spent.
  - Melee attacks have a **🟣 Was a reaction** button for Opportunity Attacks.
  - **End-Turn** clears all four dots.
- **Class resources on bar 3:** the class's 🔧 Setup card fills bar 3 for your level, and has Short and Long Rest buttons. Redo it when you level up.

  | Class | Bar 3 holds | Short Rest | Long Rest |
  |---|---|---|---|
  | Barbarian | Rage | +1 | all |
  | Bard | Bardic Inspiration | all (level 5+) | all |
  | Cleric | Channel Divinity | +1 | all |
  | Druid | Wild Shape | +1 | all |
  | Fighter | Second Wind | +1 | all |
  | Monk | Focus | all | all |
  | Paladin | Lay on Hands pool | — | all |
  | Ranger | free Hunter's Marks | — | all |
  | Sorcerer | Sorcery Points | Sorcerous Restoration | all |
  | Warlock | Pact slots | all | all |
  | Rogue, Wizard | (none) | | |

  Cards that cost the resource take it automatically and show what's left. Optional costs get a button.
- **Torch** lights the token itself. It turns on the token's dynamic lighting, for example 20 ft bright and 20 ft dim for a torch, and 🌑 Put it out turns it off. The page needs **Dynamic Lighting** on, and the light is hidden while **Daylight Mode** is on.
- **Spells:** click **Spellbook** for a menu of your own spells.
  - Leveled spells ask for the slot level and add the upcast dice. Cantrips scale at levels 5, 11 and 17.
  - Attack spells ask for a target. Save spells show the DC, and their Deduct HP button has a "Half — saved" option.
  - Save, area and healing spells also ask for one target ("Aim at" or "Heal who"): the spot where the Effects Kit plays the spell. Pick the main target or the middle of the area.
  - Concentration spells add the ⏱️ stopwatch marker. Light and Produce Flame light your token.
  - **Spell slots:** the Spellbook shows 🔮 Slots, and casting a leveled spell uses one of the level you pick (it warns when none are left). Click **Manage** for ➖ / ➕, 🧙 Set class (if the sheet shows no class), ⚙️ Set and 🔄 Auto. The Core Kit Long Rest refills them. The count is the kit's own, not the sheet's.
- **Camp:**
  - Short Rest rolls Hit Dice (pick how many and the die size) and adds your CON.
  - Long Rest clears your dots and offers to refill bar 3.
  - Keep Watch shows passive Perception, and Forage rolls Survival.

## 5. Known limits

- **HP buttons can't change player characters on the 2024 sheet.** Roll20 blocks mod scripts from writing to 2024-sheet characters. So 💥 Deduct HP and 💚 Heal only work on tokens whose HP bar isn't linked to such a sheet, such as most monster tokens. For player characters, the card shows the number and the player changes HP on the sheet. The heal buttons say this on the card.
- **Level is total character level** unless a multiclass character sets class levels (Class-Kits → ⚙️ Set class levels, e.g. `monk 3 sorcerer 2`). The 2024 sheet has no per-class level attributes, so the kits keep these in their own storage and build personal copies of that character's class cards.
- **One subclass per class**, the one in the free rules. Others can't be included without copying the paid rulebooks.
- **Bar 3 isn't synced with the sheet's own counters**, because Roll20 blocks that. Treat bar 3 as the tracker.
- **Cards are whispered to the GM.** The player who clicked sees them too, and the rest of the table doesn't.
- **Spell slots are counted by the Spell Kit, not written to the sheet**, because Roll20 blocks writing to it. Warlock Pact slots need ⚙️ Set and a manual ➕ after a Short Rest. Only spells of level 3 and lower are built in. Add others with a content pack (section 6).
- **The sheet's `spellcasting_ability` value reads "3+"** and rolls as 0. So the Spell Kit works out the modifier as `spell_save_dc − 8 − pb`.
- **Effects need a selected token.** Player effects start from the token the player has selected when clicking the card; with none selected, the card works as usual and no effect plays. Sounds only play for tracks that exist in the Jukebox.

## 6. Conventions, for anyone extending the kits

- **Cards** use `&{template:default}`, starting with `/w gm`.
- **Dots** are set with `!token-mod --set statusmarkers|<colour>` on the selected token. They are set and never toggled, so running a card twice doesn't remove the dot.
- **Targeting:**
  - A target picked when the card is clicked uses `@{target|…}` directly.
  - A target picked when a button inside the card is clicked uses `&#64;{target|token_id}`.
- **Chat buttons:**
  - Inside a chat button, escape `[ ] ( ) { } | ?` as HTML entities. Rolls and queries written that way run when the button is clicked, not when the card is posted.
  - A literal `(` or `)` inside a button link, even in a query label, ends the link early. Use another character, or `&#40;` and `&#41;`.
  - **Roll20 strips long button links from messages a script sends.** So per-character cards are stored as abilities (`Atk-<character id>-<n>` on Core-Kit) and the menus link to them.
  - **A plain number can't be an item in a `{…}` group**: `{1d6, 3}kh1` silently fails to post, so write `{1d6, 3d1}kh1`. Inside a query answer, escape `,` as `&#44;` and `}` as `&#125;`, or the answer ends early.
  - **Roll20 rejects a `{…}` group nested inside another `{…}` group** (for example `{floor(level/5),1}kl1` inside `{…, 8}kh1`), and the whole message silently fails to post. Wrap the inner part in its own `[[ ]]` roll first.
  - A button that runs another ability: `[Label](~Character-Name|Ability)`. Character names can't contain spaces, which is why the characters are called Core-Kit and Kit-Monk.
- **Level scaling** uses `{floor(@{selected|level}/N),1}kl1`, which equals 1 from level N up. Adding these together gives step tables, for example Rage uses = 2 + steps at 3, 6, 12 and 17.
- **Content** lives in data tables near the top of each script. To add a weapon, a feature or a potion, add a row and re-run install.
- **Core Kit content packs:** the same idea for weapons and gear: `var CoreKitPacks = CoreKitPacks || []; CoreKitPacks.push({ name: 'House Arms', weapons: [ rows ], gear: [ rows ] });`. See the Core Kit README for the row format. One private script can hold both a SpellKitPacks and a CoreKitPacks block.
- **Spell Kit content packs:** a separate script can add spells without touching SpellKit.js: `var SpellKitPacks = SpellKitPacks || []; SpellKitPacks.push({ name: 'House Spells', spells: [ rows ] });`. The rows use the same format as the kit's own table (see the Spell Kit README). Packs are read on `ready`, so load order doesn't matter. A built-in spell of the same name wins. Keep packs built from books you bought private: they are for your own game, not for publishing.
- **Shared hooks:** each kit starts with `var KitHooks = KitHooks || {};` and adds functions inside `on('ready')`: `KitHooks.classBonus(charId, level, classText)` (Class Kits) returns card rows, and `KitHooks.spells(charId)` (Spell Kit) returns the book's Bonus Action spells. The Core Kit calls them only if they exist. A new class feature shows on the Bonus card when its dot is `'brown'`, or with the option `{ ba: 1 }` (used for Font of Magic, whose card is free but has a Bonus Action button).
- **Don't use backticks or `${`** in the scripts. They were written to be pasted through tools that break on them.

## 7. Publishing

### Licence and credit (required)

The rules text is short paraphrase based on **SRD 5.2**, which is released under **CC-BY-4.0**. That licence lets you share and sell work based on it, but only if you include this exact credit. It is already in each script's header, and it must also go in your README or store page:

> This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

- Don't add text copied from the paid rulebooks. That includes non-SRD subclasses, feats and spells. The Spell Kit's macro linking and content packs let each game add those itself, privately.
- **Naming:** "Dungeons & Dragons" and "D&D" are trademarks, and the CC licence doesn't cover them. Use a neutral name such as "5E 2024 Core Kit", and say it is "compatible with fifth edition" rather than putting D&D in the title.
- **Your own code licence:** choose one, for example MIT. Roll20's community repository expects scripts to be shareable.

### Option A: Roll20 one-click library

This is the community repo, `Roll20/roll20-api-scripts` on GitHub. Each script is a folder:

```
CoreKit/
  script.json        ← metadata (template included in this release folder)
  CoreKit.js         ← current version
  1.0.0/CoreKit.js   ← copy per released version
  README.md
```

1. Fork the repo.
2. Add the folder, fill in `authors` and `roll20userid` in `script.json`, and open a pull request.
3. When you release a new version:
   - add a new version folder
   - bump `version`
   - move the old number into `previousversions`

Roll20 reviews and merges. After that, GMs can install your script from the dropdown.

### Option B: share directly

Publish the `.js` file and README on GitHub, a forum post or a store page. GMs paste it in as in section 2.

### Before release, check

- Fill in your name in `script.json` and the README.
- Test in a fresh game with only TokenMod installed.
- Test from a player account, not only as GM.
- Test a level 1 and a level 5 character. So far, only level 3 has been tested in play.
