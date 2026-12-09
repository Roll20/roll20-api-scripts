# 5E 2024 Macro Kits — How-to for GMs

Step-by-step walkthroughs for running a game with the kits, from an empty game to the end of a session. For every command and option, see [GUIDE.md](GUIDE.md) and each kit's README. For a page to share with your players, see [PLAYERS.md](PLAYERS.md).

**Contents**
1. [What you need](#1-what-you-need)
2. [Set up a new game](#2-set-up-a-new-game)
3. [Your players' first session](#3-your-players-first-session)
4. [Run a session](#4-run-a-session)
5. [Prepare between sessions](#5-prepare-between-sessions)
6. [Set up effects and sounds](#6-set-up-effects-and-sounds)
7. [When something doesn't work](#7-when-something-doesnt-work)

---

## 1. What you need

### For the game

| Need | Who needs it | Why |
|---|---|---|
| **Roll20 Pro** | The GM who creates the game | Only Pro games can run mod scripts. Players can have free accounts. |
| **D&D 5E 2024 sheet by Roll20** | The game (pick it when you create it) | The cards read stats from this sheet. The Place Kit and Effects Kit work with any sheet. |
| **TokenMod** by The Aaron | The Core, Class and Spell Kits | It sets the action dots, bar 3, token light and HP. Install it from the Roll20 script library. |

### What each kit needs

| Kit | Needs TokenMod | Needs the 2024 sheet | Works better with |
|---|---|---|---|
| Core Kit | Yes | Yes | Class Kits and Spell Kit (they fill the **Bonus** card), Effects Kit (attacks play on the map) |
| Class Kits | Yes | Yes | Core Kit (Bonus card, Rage, Martial Arts and Sneak Attack use the class levels) |
| Spell Kit | Yes | Yes | Core Kit (Bonus card, Long Rest refills slots), Class Kits (multiclass slots), Effects Kit |
| GM Kit | No | For Monster cards and group rolls | NPC Kit and Place Kit (extra rows in GM Tools), Effects Kit (monster attacks play on the map) |
| NPC Kit | No | Yes | Spell Kit (spell details on Detailed NPCs), GM Kit (Monster card, loot), Place Kit |
| Place Kit | No | No | NPC Kit (🧑 innkeeper and 👑 ruler buttons), GM Kit (💰 shop loot, GM Tools row) |
| Effects Kit | No | No | GM Kit, Core Kit, Spell Kit. On its own it only plays its test buttons. |
| Table Helper | No | No | Core Kit (End-Turn sends `!th endturn`; dots it clears are the Core Kit's) |

Every kit works alone, and they can be added in any order. No other mod scripts are needed.

### Game settings some features use

- **Dynamic Lighting** on the page: needed for **Torch** and other lights, and for misses to hit a **wall**. Lights are hidden while **Daylight Mode** is on.
- **Jukebox tracks** with set names: needed only for sounds (section 6).
- **Pictures in your own Roll20 library:** needed for NPC tokens and your own chest picture. Scripts can't place marketplace pictures.
- **End-Turn** also sends `!th endturn`. Table Helper answers it (next turn, dots cleared). Without Table Helper it does nothing.

---

## 2. Set up a new game

1. **Create the game** on Roll20 and pick the **D&D 5E 2024** character sheet.
2. Open **Settings → Mod (API) Scripts**.
3. **Add TokenMod:** pick it in the library dropdown and click **Add Script**.
4. **Add the kits:** click **New Script**, name it `CoreKit.js`, paste the file's contents and click **Save Script**. Do the same for each kit you want.
5. **Check the console** at the bottom of the scripts page. Each kit prints a line such as `Core Kit ready (169 macros)`. If a red error shows instead, see section 7.
6. **Open the game.** A **🎲 Macro Kits — welcome** card is whispered to you. It shows ✅ for each kit found and warns if TokenMod is missing.
7. Click **📦 Install all** on the card (or type `!kits install`). A closing card lists what to put on your macro bar and what players do next.


8. **Put the GM macros on your macro bar:** open the **Collection** tab and tick **In Bar** for **GM-Tools**, **NPC**, **Places**, **Effects** and **Turns** (only the kits you installed).
9. **Make the player characters** on the 2024 sheet. On each one's **Edit** page, set **Can be edited & controlled by** to that player.
10. **Set up each player's token:**
    - Drag the character onto the map, open the token's settings and set **Represents character** to that character.
    - **Bar 1:** hit points. **Bar 2:** Armor Class (cards read the target's AC from here). **Bar 3:** leave it empty; the Class Kits fill it.
    - Save, then on the character's **Edit** page click **Use selected token** so new copies come out set up the same way.
11. **Set up monster tokens** the same way: drag the monster from the compendium, set **bar 1** to its HP (not linked to the sheet, so the HP buttons can change it) and **bar 2** to its AC.

The kits are now ready. When a new version comes out, paste it over the old script, save, and run `!kits install` again. Nothing is duplicated and players' own macros are never touched.

---

## 3. Your players' first session

Give your players [PLAYERS.md](PLAYERS.md), or walk through it together. Each player does this once, with their token selected:

1. **Class resource:** **Class-Kits → their class → 🔧 Setup → Fill bar 3 for my level.** Multiclass characters first click **⚙️ Set class levels** and type for example `monk 3 sorcerer 2`.
2. **Weapons:** **Attacks → ⚙️ Setup.** Add each weapon they carry, with its magic bonus and whether they're proficient, their attacks per action, Fighting Style and class extras.
3. **Spells (casters):** **Spellbook → ✏️ Add** and type their spells, separated by commas. You can do it for them with `!spellkit learn <character id> Fire Bolt, Shield`.
4. **Check:** click **Saves** and roll one, so everyone sees the cards work.

The token buttons (Actions, Attacks, Bonus, Saves, Potions, Torch, Camp, End-Turn, Class-Kits, Spellbook) show above any selected token. Players don't need anything on their macro bar.

---

## 4. Run a session

### Before you start

- Click **GM-Tools** for everything in one menu.
- **🧑‍🤝‍🧑 Party status** shows every player token on the players' page with HP and AC, so you can spot a missing bar before the fight.
- With Table Helper: click **Turns → 📜 Session start**. At the end, **🏁 Session end** asks for a recap for the players and your own notes and saves both in the session log handout.

### Start a fight

1. With Table Helper, click **Turns → ⚔️ Start** first. It opens the Turn Tracker, clears old dots and tells players to roll.
2. **Initiative:** each player clicks **Actions → ⏱️ Initiative**. It rolls from their sheet and adds them to the Turn Tracker.
3. Add the monsters: with Table Helper, select them and click **Turns → ➕ Add selected** (type their Initiative). Without it, use Roll20's own tools (select the tokens, right-click → **Add Turn**).
4. With Table Helper, click **⏭️ Next** to begin. Each new turn clears that token's dots, and a concentrating token that takes damage gets a Concentration save reminder. **🏁 Stop** ends the fight.

### A monster's turn

1. Select the monster token and click its **Monster** token button. The card shows its AC, HP, speeds and one button per action.
2. Click an attack, pick Normal, Advantage or Disadvantage, then click the target. The card says ✅ Hit, ❌ Miss or 💥 Critical and rolls the damage.
3. Click **💥 Deduct** to take the damage off the target's HP bar (choose Resistance, Vulnerability or Immunity if needed). For a player character on the 2024 sheet the card shows the number instead, and the player changes their HP on the sheet.
4. Click **⏹️ End turn** to clear the monster's dots.


- **Several monsters at once:** select them all before clicking **Monster**.
- **A spell or breath weapon that asks for a save:** select the targets that are monsters and use **🎲 Group save** in GM Tools. Players roll their own saves with **Saves**.
- **A monster drops:** click **💀 Defeated**. It sets HP to 0, adds the dead marker and offers **Roll its loot**.

### A player's turn

Players attack with **Attacks**, cast with **Spellbook** and act with **Actions**. Their cards ask them to click a target and give a **💥 Deduct HP** button that works on monster tokens. Dots show what they've used:

| Dot | Means |
|---|---|
| 🔵 blue | Action used |
| 🟤 brown | Bonus Action used |
| 🟣 purple | Reaction used |
| 🟡 yellow | Action Surge used |

They click **End-Turn** when they're done, which clears their dots.

### After the fight

1. **XP:** select the defeated monsters and click **🏆 XP for selected** in GM Tools. It posts each character's share. Players add it to their sheets.
2. **Loot:** click **💰 Loot generator** in GM Tools. Pick **👤 Loot for selected monsters**, or a **💰 Treasure hoard** for a big find, and the battle difficulty.
   - **🔁** rerolls one line, **📣 Show players** posts it to everyone.
   - **➕ Add to stash** puts it in the **🎒 Party Stash** handout, which every player can read.
   - **⚖️ Split coins** shares the coins between the characters.
   - **🧰 Chest on the map** hides a chest where the selected token stands. Click **👁️ Reveal**, and when a player's token moves next to it, chat offers an **Open** button.
3. **Rest:** players click **Camp → Short Rest** (Hit Dice) or **Long Rest** (clears dots, offers to refill bar 3 and refills spell slots).

---

## 5. Prepare between sessions

### Make an NPC

- **Quick NPC** (a stat block for a guard or a shopkeeper): type `!npc`, keep **⚡ Quick**, click **🎲 Reroll all** until you like it, then **✅ Create NPC**. In one step: `!npc quick guard`.
- **Detailed NPC** (a full class build with spells and gear, like a player character): `!npc`, click **📜 Detailed**, then pick a role, level, class and species with **▾**, type your own with **✏️**, or leave them random.
- **From a monster:** select any token (for example a compendium monster) and click **NPC-Copy**. You get a separate copy with a new name and description.
- The result card has **🧍 Place token**. Tokens need a picture from your own library: select a token with your picture and type `!npc tokenimg` once.
- The NPC's secret and attitude go in the sheet's **GM notes**, so players never see them.


### Make a place

1. Click **Places** (or type `!place`) and pick a size, for example **🏡 Village**.
2. Click one of the 5 names, or **🔄** for 5 more. A handout is made at once, hidden from players.
3. From the result card: **📍 Label on map**, **👁️ Show to players** when they arrive, **🧑 The innkeeper** or **👑 The ruler** to make that NPC (with the NPC Kit).


**⚙️ Options** keeps a region's names alike: a tone, a shared ending or a first letter.

### Plan loot ahead

Use a **🎚️ Preset** (Common to Legendary) or **🛠️ Custom** budget in the loot menu, and **➕ Add to stash** only when the party finds it.

---

## 6. Set up effects and sounds

1. Add `EffectsKit.js` and run `!kits install`. If the Core Kit or Spell Kit was installed before, this also gives their cards the effect line.
2. **Walls:** turn on Dynamic Lighting and draw walls on the map. A missed arrow or spell flies on and bursts on the first wall; with no wall it fizzles at the end of its range. `!fx walls` counts the walls on the players' page.
3. **Test:** type `!fx`, click a test button and pick two tokens.



4. **Sounds (optional):** in the Jukebox, add any sound and rename it to one of the kit's names, for example `fx-fire-hit` or `fx-arrow-travel`. The full list of 24 names is in the Effects Kit README. Roll20's free **BattleBards** tracks are a good start.
5. **📋 Track names** on the Effects card shows ✅ or ❌ for each name. Set each track's loudness with its own Jukebox slider, and all of them at once with `!fx volume 50`.

Players' effects start from the token they have selected when they click a card. Save, area and healing spells ask them for one more click ("Aim at" or "Heal who") so the effect lands in the right place.

---

## 7. When something doesn't work

| What happens | Why, and what to do |
|---|---|
| No welcome card | Type `!kits`. If nothing answers, check the scripts page console for each kit's `ready` line. |
| A red error in the console, and no kit answers | One script's error stops all of them. Read the error, fix or remove that script, and click **Restart API Sandbox**. |
| Dots, bar 3, Torch or HP buttons do nothing | TokenMod is missing. Add it from the script library. The welcome card warns about this. |
| A card shows an error or blank numbers | The token isn't linked to a character (**Represents character**), no token was selected, or the game doesn't use the 2024 sheet. |
| 💥 Deduct HP doesn't change a player's HP | Roll20 doesn't let scripts change characters on the 2024 sheet. The player changes HP on their sheet. It works on monster tokens. |
| The target's AC is missing | Put the AC in the target token's **bar 2**. |
| Torch gives no light | Turn on Dynamic Lighting for the page and turn off Daylight Mode. |
| A player can't save their Attacks setup or Spellbook | They can only change characters they control. Check **Can be edited & controlled by** on the character. |
| The installer says it skipped a macro | You already have a macro with that name. Rename yours and run `!kits install` again. |
| No effect plays | The player had no token selected, effects are off in `!fx`, or it's the very first time that look is used in the game (Roll20 is still making it). Try again. |
| No sound | The Jukebox track name doesn't match. Check **📋 Track names** in `!fx`. |
| 🧍 Place token says it needs a picture | Select a token with a picture you uploaded to your own library and type `!npc tokenimg` once. Marketplace pictures can't be used by scripts. |
| A spell isn't in the Spell Kit | The kit has the free-rules spells up to level 3. Make a campaign macro with the spell's name and add it to the Spellbook; the book links it. |
| A monster's attack bonus looks wrong | The kit uses proficiency + STR or DEX + the stat block's extra bonus, like the sheet. Check odd monsters against their stat block once. |
| The bar 3 number and the sheet's counter differ | Scripts can't write to the 2024 sheet, so bar 3 is the tracker. Use bar 3. |
