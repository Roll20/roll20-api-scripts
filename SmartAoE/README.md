# SmartAoE

**SmartAoE** is a Roll20 Mod (API) script for drawing areas of effect on gridded maps and resolving them consistently. Place a control token, aim it at any angle, and SmartAoE decides which squares and creatures are inside using fixed coverage thresholds, so there is no more arguing over the square that is "barely" covered. It can also roll saving throws, apply damage (with resistances, vulnerabilities and immunities), add condition markers and post a results card to chat.

Full original documentation: [Roll20 wiki – SmartAoE](https://wiki.roll20.net/SmartAoE) · Discussion: [Roll20 forum thread](https://app.roll20.net/forum/post/10485883/script-smartaoe-graphical-interface-for-implementing-aoes-on-gridded-maps/?pageforid=10485883#post-10485883)

---

## Features

- **Spell templates**: ready-made shapes for about 60 common area spells and attacks from the 2014 and 2024 _Player's Handbooks_ and _Tasha's Cauldron of Everything_, from a chat menu or an **AoESpells** macro. See [Spell templates](#spell-templates).
- **Shapes**: line, square, circle, wall and cones (any angle, Pathfinder `PFcone`, or the 5e triangle `5econe`), plus Pathfinder-style `PFcircle`. Squares and circles can be attached to the caster or float freely.
- **Consistent coverage rules**: a grid square counts when at least `--minGridArea` of it is covered, and a token counts when at least `--minTokArea` of it is inside the AoE. See [Grid rules by game system](#grid-rules-by-game-system) for D&D 2014 and 2024, Pathfinder and other systems.
- **Walls**: with `--blockedBy|walls` an AoE stops at dynamic lighting walls and closed doors and windows, so a fireball no longer reaches the next room; `--blockedBy|walls, spread` also lets it flow round corners.
- **Interactive placement**: move the control token to aim; cones can rotate their origin around the caster's corners and faces.
- **Saves and damage**: per-target saving throws (5e shorthands built in), up to ten damage formulas with damage types, a rule for successful saves (half damage by default) and resistance/vulnerability/immunity checks. 5e Magic Resistance is detected and the save is rolled with advantage. Works with both the 2014 and the 2024 (Beacon) D&D sheets.
- **Markers**: status markers for passed saves, failed saves, 0 HP and the caster.
- **Apply now or later**: apply damage and markers automatically, all at once from **Apply all**, or target by target. Change a target's damage first, and **Undo** it afterwards. See [Applying, changing and undoing results](#applying-changing-and-undoing-results).
- **Your choice of who sees results and who takes damage**: send results to everyone, the caster's player or the GM only, and apply damage to everyone or to NPCs only. See [Settings](#settings) and [Damage to NPCs only](#damage-to-npcs-only).
- **Evasion and Improved Evasion**: set who has it once, and saves take it into account. See [Evasion](#evasion).
- **Your own image**: show a fireball picture instead of coloured squares. See [Your own image](#your-own-image).
- **Extras**: particle FX on affected squares, jukebox sounds, turn-order entries, tooltips, resource (spell slot) costs, whisper options and a fully styleable results card.
- **Spell slots**: a spell template can ask which slot to use and mark it off the D&D sheet, with a button to give it back if the area was never triggered. See [Spell slots](#spell-slots).
- **Menu, settings and 24 languages**: `!smartaoe menu`, a settings card, and menus, messages, cards and the Help handout in your language. See [Settings](#settings) and [Languages](#languages).
- **Other scripts**: exposes `SmartAoE.ObserveTokenChange` so scripts such as HealthColors can react to the token changes SmartAoE makes.

---

## Installation

1. Install **SmartAoE** from the Roll20 One-Click library (this also installs its dependency, **libInline**), or paste `SmartAoE.js` into **Game Settings → Mod (API) Scripts** with libInline installed.
2. Restart the sandbox. On first start SmartAoE creates:
   - an **`AoEControlToken`** character with a reticle token and a set of ready-made abilities (squares, circles, PF circles, cones, lines and walls of common sizes, plus caster-centred versions);
   - token actions on that character: **CW**, **CCW**, **Trigger-ALL** and **Trigger-Target**;
   - a GM collection macro **`AoEGenerator`** that whispers a chat menu of those abilities;
   - a GM-only **SmartAoE — Help & Reference** handout in the Journal (its name is in your language; rebuilt on every start; `!smarthelp` rebuilds it and whispers a link).
3. SmartAoE whispers the GM a welcome card the first time it starts. After that it says nothing at start-up unless **Show the ready message at load** is on; the ready card's **Hide at load** button turns it off again.

If the red control token is hard to see over your maps or areas, pick another colour with the **Control token colour** setting (`!smartaoe set controlTokColor cyan`), or for one AoE with `--controlTokColor|cyan`. To use your own control token image, edit the `AoEControlToken` character's default token, or create another character and pass its name with `--controlTokName`.

---

## Spell templates

Spell templates are ready-made shapes for common area spells and attacks from the 2014 and 2024 _Player's Handbooks_ and _Tasha's Cauldron of Everything_. They give only the name, shape and size: add the save, damage and markers your game needs as parameters after the name.

- Select the caster's token and run `!smartaoe spells` (or click **Spell templates** in `!smartaoe menu`) for a menu of the spells in the **Spell rules** setting's book, with Tasha's. `!smartaoe spells 2014`, `2024`, `tce` or `all` shows another list.
- `!smartaoe spells macro` makes an **AoESpells** macro for you, shown as a token action, that opens the menu.
- `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire` draws one with your own parameters. Names are matched without spaces or case, so `!smartaoe spell cone of cold` works too.
- With nothing added, the results card shows only who is inside the area, with dashes instead of rolls. The same goes for the plain shapes of `!smartaoe shapes`.
- With **Spell rules** set to 2024, every template uses `--minGridArea|0.5` (a square counts when half of it is covered); with 2014 only spheres do, as in the 2014 _Dungeon Master's Guide_. Sizes that changed between the books, such as _Sleep_, follow the setting.
- Areas marked ⟳ last: their control token stays after a trigger so you can use Trigger-Target (`!smartquery`) for a creature that enters the area or starts its turn there. Others use `--instant|true` and are removed once triggered; add `--instant|false` to keep one.
- Spheres and cubes float (move the control token to place them). Emanations, such as _Spirit Guardians_, move with the caster.

Fireball as a template is the same as:

```
!smartaoe {{
  --aoeType|circle, float
  --radius|20ft
  --minGridArea|0.5
  --fx|burst-fire
  --title|Fireball
  --instant|true
}}
```

| Spell                           | Shape                     | Books              | Command                                  |
| :------------------------------ | :------------------------ | :----------------- | :--------------------------------------- |
| Sword Burst                     | 5 ft around the caster    | Tasha’s            | `!smartaoe spell swordBurst`             |
| Word of Radiance                | 5 ft around the caster    | PHB 2024           | `!smartaoe spell wordOfRadiance`         |
| Dragonborn Breath Weapon (cone) | 15-ft cone                | PHB 2014, PHB 2024 | `!smartaoe spell breathCone`             |
| Dragonborn Breath Weapon (line) | 30-ft line                | PHB 2014, PHB 2024 | `!smartaoe spell breathLine`             |
| Burning Hands                   | 15-ft cone                | PHB 2014, PHB 2024 | `!smartaoe spell burningHands`           |
| Color Spray                     | 15-ft cone                | PHB 2014, PHB 2024 | `!smartaoe spell colorSpray`             |
| Thunderwave                     | 15-ft cube                | PHB 2014, PHB 2024 | `!smartaoe spell thunderwave`            |
| Faerie Fire                     | 20-ft cube                | PHB 2014, PHB 2024 | `!smartaoe spell faerieFire`             |
| Entangle ⟳                      | 20-ft cube                | PHB 2014, PHB 2024 | `!smartaoe spell entangle`               |
| Grease ⟳                        | 10-ft cube                | PHB 2014, PHB 2024 | `!smartaoe spell grease`                 |
| Fog Cloud ⟳                     | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell fogCloud`               |
| Sleep                           | 5-ft radius (2014: 20 ft) | PHB 2014, PHB 2024 | `!smartaoe spell sleep`                  |
| Arms of Hadar                   | 10 ft around the caster   | PHB 2014, PHB 2024 | `!smartaoe spell armsOfHadar`            |
| Shatter                         | 10-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell shatter`                |
| Darkness ⟳                      | 15-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell darkness`               |
| Silence ⟳                       | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell silence`                |
| Spike Growth ⟳                  | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell spikeGrowth`            |
| Web ⟳                           | 20-ft cube                | PHB 2014, PHB 2024 | `!smartaoe spell web`                    |
| Cloud of Daggers ⟳              | 5-ft cube                 | PHB 2014, PHB 2024 | `!smartaoe spell cloudOfDaggers`         |
| Moonbeam ⟳                      | 5-ft radius               | PHB 2014, PHB 2024 | `!smartaoe spell moonbeam`               |
| Gust of Wind ⟳                  | 60-ft line, 10 ft wide    | PHB 2014, PHB 2024 | `!smartaoe spell gustOfWind`             |
| Calm Emotions                   | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell calmEmotions`           |
| Dragon's Breath                 | 15-ft cone                | PHB 2024           | `!smartaoe spell dragonsBreath`          |
| Tasha's Caustic Brew            | 30-ft line                | Tasha’s            | `!smartaoe spell causticBrew`            |
| Fireball                        | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell fireball`               |
| Lightning Bolt                  | 100-ft line               | PHB 2014, PHB 2024 | `!smartaoe spell lightningBolt`          |
| Hypnotic Pattern                | 30-ft cube                | PHB 2014, PHB 2024 | `!smartaoe spell hypnoticPattern`        |
| Fear                            | 30-ft cone                | PHB 2014, PHB 2024 | `!smartaoe spell fear`                   |
| Slow                            | 40-ft cube                | PHB 2014, PHB 2024 | `!smartaoe spell slow`                   |
| Stinking Cloud ⟳                | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell stinkingCloud`          |
| Spirit Guardians ⟳              | 15 ft around the caster   | PHB 2014, PHB 2024 | `!smartaoe spell spiritGuardians`        |
| Sleet Storm ⟳                   | 40-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell sleetStorm`             |
| Hunger of Hadar ⟳               | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell hungerOfHadar`          |
| Call Lightning ⟳                | 5-ft radius               | PHB 2014           | `!smartaoe spell callLightning`          |
| Conjure Barrage                 | 60-ft cone                | PHB 2014           | `!smartaoe spell conjureBarrage`         |
| Spirit Shroud ⟳                 | 10 ft around the caster   | Tasha’s            | `!smartaoe spell spiritShroud`           |
| Eldritch Cannon: Flamethrower   | 15-ft cone                | Tasha’s            | `!smartaoe spell eldritchCannonFlame`    |
| Explosive Cannon: Detonate      | 20-ft radius              | Tasha’s            | `!smartaoe spell eldritchCannonDetonate` |
| Ice Storm                       | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell iceStorm`               |
| Evard's Black Tentacles ⟳       | 20-ft cube                | PHB 2014, PHB 2024 | `!smartaoe spell blackTentacles`         |
| Confusion                       | 10-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell confusion`              |
| Vitriolic Sphere                | 20-ft radius              | PHB 2024           | `!smartaoe spell vitriolicSphere`        |
| Synaptic Static                 | 20-ft radius              | PHB 2024           | `!smartaoe spell synapticStatic`         |
| Cloudkill ⟳                     | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell cloudkill`              |
| Cone of Cold                    | 60-ft cone                | PHB 2014, PHB 2024 | `!smartaoe spell coneOfCold`             |
| Insect Plague ⟳                 | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell insectPlague`           |
| Flame Strike                    | 10-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell flameStrike`            |
| Mass Cure Wounds                | 30-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell massCureWounds`         |
| Destructive Wave                | 30 ft around the caster   | PHB 2014, PHB 2024 | `!smartaoe spell destructiveWave`        |
| Conjure Volley                  | 40-ft radius              | PHB 2014           | `!smartaoe spell conjureVolley`          |
| Jallarzi's Storm of Radiance ⟳  | 10-ft radius              | PHB 2024           | `!smartaoe spell jallarzisStorm`         |
| Yolande's Regal Presence ⟳      | 10 ft around the caster   | PHB 2024           | `!smartaoe spell yolandesPresence`       |
| Circle of Death                 | 60-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell circleOfDeath`          |
| Sunbeam                         | 60-ft line                | PHB 2014, PHB 2024 | `!smartaoe spell sunbeam`                |
| Prismatic Spray                 | 60-ft cone                | PHB 2014, PHB 2024 | `!smartaoe spell prismaticSpray`         |
| Incendiary Cloud ⟳              | 20-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell incendiaryCloud`        |
| Sunburst                        | 60-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell sunburst`               |
| Earthquake ⟳                    | 100-ft radius             | PHB 2014, PHB 2024 | `!smartaoe spell earthquake`             |
| Meteor Swarm                    | 40-ft radius              | PHB 2014, PHB 2024 | `!smartaoe spell meteorSwarm`            |

### Spell slots

A spell template can mark a spell slot off the caster's D&D 5e sheet, 2014 or 2024. The slot is spent when the area is placed.

- `!smartaoe spell fireball --slot|3` spends a level 3 slot. If there is none left, nothing is drawn and you are told.
- `!smartaoe spell fireball --slot|ask` whispers a card with a button for each level the spell can be cast at, and **No slot**.
- Turn on the **Spell slots** setting (`!smartaoe set spellSlots on`) and every spell in the spell templates menu asks when you click it. A typed command still spends a slot only with `--slot` or `--resource`.
- Cantrips and class or species features (_Sword Burst_, _Word of Radiance_, the Dragonborn breath weapons and the Eldritch Cannons) don't use a slot, so they never ask. _Dragon's Breath_ doesn't either: it is cast on a creature that then breathes several times for one slot.
- **Giving it back:** if the area is removed before it was triggered, the caster is whispered a **Give back the slot** button. It works once. Nothing is given back without a click, because a lasting area such as _Darkness_ is removed when its spell ends too. Whatever `--resource` spent is offered back in the same way. Undo on the results card doesn't give a slot back.
- SmartAoE doesn't see spells cast from the sheet. If the sheet has marked the slot already, choose **No slot**.
- **Pact Magic, 2014 sheet:** the sheet doesn't add a Warlock's slots itself and has no separate name for them. If you've added them to its ordinary spell slots, `--slot` spends them. If you keep count in its Class Resource, use `--resource|class_resource`.
- **Pact Magic, 2024 sheet:** neither `--slot` nor `--resource` can spend these slots, because the sheet gives Mods no name for them. Mark them off on the sheet.

---

## Settings

| Setting                        | Default   | What it does                                                                                                                 |
| :----------------------------- | :-------- | :--------------------------------------------------------------------------------------------------------------------------- |
| Language                       | en-US     | Menus, messages, chat cards and the Help handout (24 languages)                                                              |
| Spell rules                    | 2024      | Which _Player's Handbook_ the spell templates follow: the list, sizes that changed and the grid rule                         |
| Spell slots                    | Off       | Every spell in the spell templates menu asks which spell slot to spend (see [Spell slots](#spell-slots))                     |
| Show the ready message at load | Off       | A short GM card with Menu, Help and Settings at each start                                                                   |
| Control token colour           | Default   | Colour of SmartAoE's own control token (the reticle), for every AoE                                                          |
| AoE layer                      | Automatic | Layer that AoEs are drawn on: Automatic, Map, Tokens or Foreground (see below)                                               |
| Results go to                  | Everyone  | Who sees the results: Everyone, The caster's player or The GM only (see below)                                               |
| Apply damage to                | Everyone  | Whose hit points Apply all and `--autoApply` change: Everyone or NPCs only (see [Damage to NPCs only](#damage-to-npcs-only)) |
| Damage through TokenMod        | Off       | Applies damage, healing and markers with a `!token-mod` command (see [Damage through TokenMod](#damage-through-tokenmod))    |
| Default parameters             | None      | Parameters added to every spell template and shape button                                                                    |

Change them with `!smartaoe set` (a card with a button for each), `!smartaoe set <setting> <value>`, or on the Mod's page in the API Scripts screen. Only the GM can change them.

**AoE layer** is where the squares, outline or image of every AoE are drawn (`!smartaoe set aoeLayer auto`, `map`, `tokens` or `foreground`). `--aoeLayer` chooses for one AoE.

- **Automatic**: the map layer in Jumpgate games, and the token layer in Legacy games.
- **Map**: below the creatures, so they keep their colours and are easy to click. Large creatures hide the squares under them, and map-layer art placed later can cover the area.
- **Tokens**: over the creatures in Jumpgate, where the squares are often picked up instead of them.
- **Foreground**: above the creatures, in Jumpgate games only. Creatures and the control token are tinted by its colour. Roll20 fades squares, outlines and images there for whoever controls a token under them, so the area looks paler around their own tokens and the control token. In a Legacy game the map layer is used instead. Some games tell Mods they are Jumpgate while they are open in Legacy, and there a Foreground area can't be seen: choose Map.

**Results go to** is who sees the results card and its damage, Apply and Undo messages (`!smartaoe set resultsTo everyone`, `caster` or `gm`). It covers every AoE, commands typed in full included. `--whisperAll` chooses for one AoE.

- **Everyone**: the card is public.
- **The caster's player**: whispered to the player who cast the AoE.
- **The GM only**: one card with every target, for the GM alone. Players see nothing when they trigger an AoE and can't use the card's buttons, so tell them that you have the results. The AoE itself stays visible on the map, and so does any damage the GM applies to a token's bars that players can see.

Whichever you choose, tokens on the GM layer are only ever shown to the GM.

**Default parameters** are added to every spell template and to every button of the shapes menu, for example `--aoeLayer|map --aoeColor|player`. They replace a template's own parameters, and parameters you type after a template's name replace them. A `!smartaoe` command typed in full, or in a macro of your own, is left as it is. Set them from the settings card, with `!smartaoe set defaultParameters --aoeLayer|map` (`none` clears them), or on the Mod's page. They can't hold inline rolls: write a roll as `<<8d6>>`.

---

## Languages

Menus, messages, chat cards and the Help handout come in 24 languages. Choose one with **Language** in the settings, `!smartaoe set language <code>`, or by clicking its code in the Languages table of the **SmartAoE — Help & Reference** handout. Switching renames the handout into the new language rather than making another. Hebrew cards, messages and the handout read from right to left. Commands, `--parameters` and spell names stay in English.

| Code       | Language              | Native name          |
| ---------- | --------------------- | -------------------- |
| 🇿🇦 `af`    | Afrikaans             | Afrikaans            |
| 🇪🇸 `ca`    | Catalan               | Català               |
| 🇹🇼 `zh-TW` | Chinese (Traditional) | 正體中文             |
| 🇨🇿 `cs`    | Czech                 | Čeština              |
| 🇩🇰 `da`    | Danish                | Dansk                |
| 🇳🇱 `nl`    | Dutch                 | Nederlands           |
| 🇺🇸 `en-US` | English               | English              |
| 🇫🇮 `fi`    | Finnish               | Suomeksi             |
| 🇫🇷 `fr`    | French                | Français             |
| 🇩🇪 `de`    | German                | Deutsch              |
| 🇬🇷 `el`    | Greek                 | Ελληνικά             |
| 🇮🇱 `he`    | Hebrew                | עברית                |
| 🇭🇺 `hu`    | Hungarian             | Magyar               |
| 🇮🇹 `it`    | Italian               | Italiano             |
| 🇯🇵 `ja`    | Japanese              | 日本語               |
| 🇰🇷 `ko`    | Korean                | 한국어               |
| 🇵🇱 `pl`    | Polish                | Polski               |
| 🇵🇹 `pt-PT` | Portuguese (Portugal) | Português - Portugal |
| 🇧🇷 `pt-BR` | Portuguese (Brazil)   | Português - Brasil   |
| 🇷🇺 `ru`    | Russian               | Русский              |
| 🇪🇸 `es`    | Spanish               | Español              |
| 🇸🇪 `sv`    | Swedish               | Svenska              |
| 🇹🇷 `tr`    | Turkish               | Türkçe               |
| 🇺🇦 `uk`    | Ukrainian             | Українська           |

---

## How it works

1. Select the caster's token and run `!smartaoe` (from the `AoEGenerator` menu, an ability or your own macro).
2. SmartAoE places a control token linked to the caster and draws the AoE. Move the control token to aim; for cones and lines the AoE runs from the caster towards the control token.
3. Trigger the AoE with `!smarttrigger` (or the **Trigger-ALL** token action). Saves are rolled, FX play and a results card is posted.
4. With `--autoApply|true`, damage and markers are applied at once. Otherwise the card has an **Apply all** button, and each row has a button for that target alone. See [Applying, changing and undoing results](#applying-changing-and-undoing-results).
5. Delete the control token (or use `--instant`) to remove the AoE.

Results for tokens on the GM layer are always whispered to the GM.

### Applying, changing and undoing results

- **Apply all** applies every result on the card that has not been applied yet. Hidden targets are on the GM's own card, with their own button.
- **See why the damage is lower or higher:** hover over a target's damage on the card. It shows what was rolled and each thing that changed it, in order, such as "32 fire → 16 (resistance) → 8 (save passed)". It covers vulnerability, resistance, immunity, the save and Evasion. A target that takes exactly what was rolled has no explanation.
- **Change the damage:** click a target's damage on the card and type another amount (a minus number heals), or `x` to leave the target out of Apply all. Do this before you apply it.
- **Undo:** every damage message has an Undo button for each target, and **Undo all** when there are several. Undo puts back the hit points in each bar, the markers, and a token removed at 0 HP. Damage or healing the target took afterwards is kept. It works with `--autoApply` too. A `--casterCondition` marker or a spent `--resource` is not undone.
- **Who can click:** the GM and the player who cast the AoE can use Apply all, Undo and change the damage. As before, anyone can click the button of a single visible target. Only the GM can use the buttons for hidden targets.
- SmartAoE keeps the results of the last 30 cards; the buttons of an older card say so. Buttons on cards posted before 1.2.0 still work, without Undo.

### Damage to NPCs only

If your players take damage off their own hit points, set **Apply damage to** to NPCs only (`!smartaoe set damageTo npcs`), or add `--damageTo|npcs` to one AoE. `--damageTo|everyone` does the opposite for one AoE. The setting is Everyone unless you change it, and it covers every AoE, commands typed in full included.

- **Player characters** still roll their save, and the card shows their damage with "Not applied automatically" under the name. **Apply all** and `--autoApply` leave their hit points alone, and the 0 HP marker and `--removeAtZero` with them.
- **Markers** from `--conditionFail` and `--conditionPass` are still put on player characters. **Undo all** takes them off again.
- **To apply it after all,** click the badge on the character's row, or **Apply** beside the character in the message that follows. Undo then works as for anyone else.
- **Healing** waits in the same way as damage.
- **NPCs** are treated as before.

Who is a player character:

- **D&D 5e (2014) by Roll20:** any character whose sheet isn't set to NPC (`npc` is 0).
- **D&D 5e (2024) by Roll20:** any character without the NPC sheet or a challenge rating.
- **Pathfinder by Roll20 and Pathfinder Community:** any character whose sheet isn't set to NPC (`npc` or `is_npc` is 0).
- **Pathfinder Second Edition by Roll20:** any character whose sheet type isn't NPC.
- **Any other sheet:** `npc` or `is_npc` if the sheet has it, and otherwise any character that a player controls. A character that no player controls, or only the GM, counts as an NPC.

A monster built on a player character sheet counts as a player character. Use `--damageTo|everyone` for it, or its own Apply button.

### Evasion

SmartAoE can apply **Evasion** and **Improved Evasion** for you. The GM sets who has it with `!smartaoe evasion` (or **Evasion** in the menu):

- for **every token of a character**;
- for **only the selected tokens**, which wins over the character's setting (for one named goblin, or to switch it off);
- by **token marker**: a token has Evasion while it wears the marker.

| Save                   | Evasion: passed | Evasion: failed | Improved Evasion: failed |
| :--------------------- | :-------------- | :-------------- | :----------------------- |
| Dexterity (D&D 5e)     | No damage       | Half damage     | Half damage              |
| Reflex (Pathfinder 1e) | No damage       | Full damage     | Half damage              |

It counts when the save halves the damage (`--damageSaveRule|*0.5`, the default) and is `5eDEX`, `pf1REF` or `pfcREF`. For a save formula of your own, add `--saveType|dex` or `--saveType|ref`. `--evasion|false` turns it off for one AoE, and `--evasion|true` makes it count whatever the save is. The results card shows **Evasion** under the target's name when it was used.

With **Condition Tracker** 1.3.0 or later installed, a condition that stops Evasion is taken into account: Incapacitated, Paralyzed, Petrified, Stunned or Unconscious under the 2024 rules (the 2014 rules have no such limit), and Helpless, Paralyzed, Petrified, Unconscious or Asleep in Pathfinder.

---

## Commands

| Command                                              | Description                                                                                                                                                                                        |
| :--------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `!smartaoe {{ --param\|value … }}`                   | Create an AoE for the selected token (or `--selectedID`). Parameters are listed below.                                                                                                             |
| `!smartaoe menu`                                     | Whisper the menu: spell templates, plain shapes, Help and Settings, and for the GM, buttons to make the AoESpells macro and to clear the AoE links.                                                |
| `!smartaoe spells [2014\|2024\|tce\|all\|macro]`     | Whisper the spell templates menu for the Spell rules setting (or another list). `macro` makes or updates the **AoESpells** macro that opens it.                                                    |
| `!smartaoe spell <name> [--param\|value …]`          | Draw a spell template for the selected token. Parameters after the name are added to it, and can change its own.                                                                                   |
| `!smartaoe shapes`                                   | Whisper the plain shapes menu (the same as the AoEGenerator macro).                                                                                                                                |
| `!smartaoe set [setting value]`                      | Whisper the settings card, or change a setting (GM only). `!smartaoe set reset` puts every setting back to its default.                                                                            |
| `!smartaoe evasion`                                  | Whisper the Evasion card: set which characters, tokens or token markers have Evasion or Improved Evasion (GM only). See [Evasion](#evasion).                                                       |
| `!smartaoe removed`                                  | List the tokens that `--removeAtZero` took off the board, to delete them or bring them back (GM only).                                                                                             |
| `!smartaoe help`                                     | The same as `!smarthelp`.                                                                                                                                                                          |
| `!smarttrigger [controlTokenID]`                     | Trigger the selected control token's AoE (or the one whose id is given) on everything inside it. Selecting one of the AoE's squares instead of the control token also works.                       |
| `!smartquery <token_id>`                             | Trigger only the AoEs that overlap the given token's square, e.g. `!smartquery @{target\|Choose a Target\|token_id}` for start/end-of-turn effects.                                                |
| `!smartrotateorigin cw\|ccw`                         | Move a cone's origin to the next corner/face of the caster, clockwise or anticlockwise.                                                                                                            |
| `!smartremove`                                       | Remove all AoEs linked to the selected token (or the one whose ID is given), with their control tokens. A caster's own token stays.                                                                |
| `!smartclearcache`                                   | Clear every AoE link stored for the campaign (tokens and drawings are left in place; settings are kept). Use only if the stored links are corrupted. The menu's button asks you to type YES first. |
| `!smarthelp`                                         | Rebuild the GM-only **SmartAoE — Help & Reference** handout and whisper a link to it.                                                                                                              |
| `!smartapply …`                                      | Used by the buttons on the results card and the damage messages. Not normally typed by hand.                                                                                                       |
| `!smartpingall <tokenID>` / `!smartpinggm <tokenID>` | Used by the results card's token pictures: ping the token and move the view there, for everyone or (on the GM layer) for the GM only. With a token selected, the id can be left out.               |

---

## `!smartaoe` parameters

Parameters are case-insensitive. Boolean options accept `true`/`yes`/`1` (and `false`/`no`/`0`).

### Shape and placement

| Parameter             | Values                                                                                                                                                                                                                                                                                                           | Default                                      |
| :-------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------- |
| `--aoeType`           | `line`, `square`, `circle`, `PFcircle`, `wall`, `cone[, angle]`, `PFcone`, `5econe`. Add `, float` to squares and circles to detach them from the caster.                                                                                                                                                        | `line`                                       |
| `--radius`            | Number with units (`30ft`, `6u`), a bare number for pixels, or `variable` (no fixed size: the AoE reaches to wherever the control token is).                                                                                                                                                                     | `variable`                                   |
| `--size`              | Full width of a circle or square, with units: `5ft` is one square on a 5 ft grid, and so is `1u`. `--radius` is half the width, so `--radius\|5ft` makes a 10 ft square. An odd number of squares is centred on a square, an even number on a grid intersection.                                                 | None                                         |
| `--width`             | Wall thickness, in units or pixels (`wall` only).                                                                                                                                                                                                                                                                | 1 square                                     |
| `--origin`            | `center`, `nearest` (closest corner) or `nearest, face` (corners and sides).                                                                                                                                                                                                                                     | `center`                                     |
| `--offset`            | `x, y` offset of the AoE origin from the caster, in grid squares (used for effects that start away from the caster, e.g. a wall).                                                                                                                                                                                | `0, 0`                                       |
| `--forceIntersection` | Snap the control token to grid intersections.                                                                                                                                                                                                                                                                    | Automatic for large floating squares/circles |
| `--minGridArea`       | Fraction (0–1) of a grid square that must be covered for it to count.                                                                                                                                                                                                                                            | `0.01`                                       |
| `--minTokArea`        | Fraction (0–1) of a token that must be inside for it to count.                                                                                                                                                                                                                                                   | `0.01`                                       |
| `--instant`           | Delete the control token as soon as the AoE is triggered.                                                                                                                                                                                                                                                        | `false`                                      |
| `--affectsCaster`     | Let the caster's own token be affected.                                                                                                                                                                                                                                                                          | `false`                                      |
| `--blockedBy`         | `walls`: squares that no straight line from the point of origin can reach past a dynamic lighting wall, or a closed door or window, are left out (open doors and windows let the AoE through). `walls, spread`: the AoE also flows round corners, as far as its reach. `none`: walls are ignored.                | `none`                                       |
| `--aoeLayer`          | Layer to draw on: `objects`/`token`, `gm`, `map` or `foreground` (Jumpgate only).                                                                                                                                                                                                                                | The **AoE layer** setting                    |
| `--selectedID`        | Token or character ID of the caster, so nothing has to be selected. A character ID finds that character's token on your page; if there are several, select the one to use. Blank uses the selected token.                                                                                                        | Selected token                               |
| `--playerID`          | Player who may control the control token (for calls from other scripts).                                                                                                                                                                                                                                         | Calling player                               |
| `--once`              | An ID that only one AoE can be made with. When several buttons offer the same effect, give them the same ID: the first click places it, and later ones are told that the button is no longer available. CRL's `${rollid}` is one for each roll. A failed try doesn't use it up. The last 200 IDs are remembered. | None                                         |

### Control token

| Parameter           | Values                                                                                                                                                                                                        | Default                              |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------- |
| `--controlTokName`  | Character whose default token is used, or `self` to use the caster as the control token.                                                                                                                      | `AoEControlToken`                    |
| `--controlTokSize`  | Control token size in squares.                                                                                                                                                                                | `1`                                  |
| `--controlTokSide`  | Side number for a multi-sided (rollable table) token.                                                                                                                                                         | Default side                         |
| `--controlTokColor` | Colour of SmartAoE's own control token: `default`, `red`, `blue`, `cyan`, `green`, `yellow`, `orange`, `purple`, `pink`, `white`, `black`. Another character's token (`--controlTokName`) keeps its own look. | The **Control token colour** setting |
| `--isDrawing`       | Set the control token's _is drawing_ flag (also set by `--forceIntersection`).                                                                                                                                | `false`                              |
| `--tooltip`         | Tooltip text for the control token.                                                                                                                                                                           | None                                 |

### Appearance and sound

| Parameter                                                        | Values                                                                                                                                     | Default     |
| :--------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- | :---------- |
| `--aoeColor`                                                     | Fill colour `#RRGGBBAA`, or `player` for the player's colour.                                                                              | `#ff000050` |
| `--aoeOutlineColor`                                              | Outline colour `#RRGGBB`, or `player`.                                                                                                     | `#ff0000`   |
| `--gridColor`                                                    | Grid-line colour `#RRGGBBAA` (alpha `00` hides the lines).                                                                                 | `#000000`   |
| `--outlineOnly`                                                  | Draw only the outline, without the squares. The same creatures are hit.                                                                    | `false`     |
| `--aoeImage`                                                     | Address of an image to show in place of the squares, under the creatures. Circles and squares only. See [Your own image](#your-own-image). | None        |
| `--fx`                                                           | Roll20 effect `<type>-<colour>` (e.g. `burn-fire`) spawned on each affected square when triggered.                                         | None        |
| `--spawnSound`, `--moveSound`, `--triggerSound`, `--deleteSound` | Jukebox track names played on spawn, move, trigger and delete.                                                                             | None        |
| `--turnorder`                                                    | `name, value, formula, linked` — add a turn-order entry, optionally linked to the control token.                                           | Linked      |

### Your own image

`--aoeImage` shows one picture in place of the coloured squares, sized to the AoE's true shape:

```text
!smartaoe {{
  --aoeType|circle, float
  --radius|20ft
  --aoeImage|https://files.d20.io/images/…/thumb.png?…
}}
```

Roll20 only lets Mods use images from a Roll20 library. Upload the image to your library, drag it onto a character's avatar or a handout, then right-click it there and copy the image address. It starts with `https://files.d20.io/images/`. Images from other sites and from the Marketplace are refused.

### Saves

| Parameter       | Values                                                                                                                                                                                                                                                                                                                             | Default             |
| :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------ |
| `--dc`          | Save DC; a roll equal to or above it succeeds. A number, a sum such as `13+4`, an inline roll, or the name of a value on the caster's sheet, such as `--dc\|spell_save_dc`. A sum is what `--dc\|13+@{selected\|intelligence_mod}` sends. A blank or 0, or anything else that isn't a plain sum, is refused when a save is rolled. | `0`                 |
| `--saveFormula` | A [named save](#named-saves) such as `5eDEX` or `pf1REF`, or a formula of your own. Write it with `<<…>>` instead of `[[…]]` and `a{…}` instead of `@{…}`, e.g. `<<1d20 + a{dexterity_save_bonus}>>`, to [roll for each target](#named-saves).                                                                                     | None                |
| `--noSave`      | No saving throw (for healing or unavoidable effects). If neither `--saveFormula` nor `--noSave` is given, the AoE is treated as no save.                                                                                                                                                                                           | `false`             |
| `--saveType`    | `dex`, `ref` or `other`: what a custom `--saveFormula` rolls, for [Evasion](#evasion).                                                                                                                                                                                                                                             | From the named save |
| `--evasion`     | `true` or `false` decides whether Evasion counts for this AoE, whatever the save.                                                                                                                                                                                                                                                  | Automatic           |
| `--ignore`      | `attrName, value` — characters whose attribute has that value are left out of the results.                                                                                                                                                                                                                                         | None                |

#### Named saves

`--saveFormula` knows the saves of these sheets. Each target rolls its own save, with the bonus from its own sheet. Upper or lower case doesn't matter.

| Sheet                                | Names                                                |
| :----------------------------------- | :--------------------------------------------------- |
| D&D 5e (2014 and 2024)               | `5eSTR`, `5eDEX`, `5eCON`, `5eINT`, `5eWIS`, `5eCHA` |
| Pathfinder by Roll20 (first edition) | `pf1FORT`, `pf1REF`, `pf1WILL`                       |
| Pathfinder Community (first edition) | `pfcFORT`, `pfcREF`, `pfcWILL`                       |
| Pathfinder Second Edition by Roll20  | `pf2FORT`, `pf2REF`, `pf2WILL`                       |

For any other sheet or save, write a formula with `<<…>>` and `a{…}`, such as `<<1d20 + a{reflex}>>`.

**Don't use `[[…]]` in `--saveFormula`.** Roll20 rolls it once, before SmartAoE sees it, so every target gets the same result. `@{selected|…}` is filled in then too, so it is the caster's bonus and not the target's.

### Damage and healing

| Parameter                                            | Values                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Default                                                    |
| :--------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------- |
| `--damageFormula1` to `--damageFormula10`            | A number, an inline roll (rolled once for all targets) or `<<…>>` (rolled per target). Up to ten formulas, each a number or a roll independently; any of them can be used on its own. Negative damage heals (a plain negative number such as `-5` is fine).                                                                                                                                                                                                                                                                                  | None                                                       |
| `--damageType1` to `--damageType10`                  | Damage type of each formula, checked against resistances etc.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | None                                                       |
| `--damageSaveRule`                                   | Operation applied to damage on a successful save.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `*0.5`                                                     |
| `--bar`                                              | Bar(s) to change, e.g. `1` or `3,1` (temporary HP in bar 3 first, then bar 1). Damage left over on one bar carries to the next; healing fills each bar to its max before moving on.                                                                                                                                                                                                                                                                                                                                                          | `1`                                                        |
| `--autoApply`                                        | Apply damage and markers immediately instead of from the chat buttons.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `false`                                                    |
| `--damageTo`                                         | `npcs` or `everyone` — whose hit points Apply all and `--autoApply` change, for damage and healing. Left out, the **Apply damage to** setting decides. See [Damage to NPCs only](#damage-to-npcs-only).                                                                                                                                                                                                                                                                                                                                      | The setting                                                |
| `--resistAttr`, `--vulnerableAttr`, `--immunityAttr` | Attribute(s) listing the target's resistances, vulnerabilities and immunities. AoEs count as magical, so damage types only resisted "from nonmagical attacks" (2014 stat blocks) are ignored.                                                                                                                                                                                                                                                                                                                                                | `npc_resistances`, `npc_vulnerabilities`, `npc_immunities` |
| `--resistanceRule`, `--vulnerableRule`               | Operation applied for a resistance / vulnerability. Immunity always applies `*0`.                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `*0.5`, `*2`                                               |
| `--resource`                                         | `attrName, cost, alias, limit` — spend a resource (e.g. a spell slot) of the caster; the AoE is blocked if there is not enough. Without a limit the value counts **down** (slots left, as on the 2014 sheet). With a limit it counts **up** (slots used) and may not pass the limit: a number, `max` (the resource's own max) or another attribute, e.g. `lvl3_slots_expended, 1, Level 3 slots, lvl3_slots_total` on the 2024 sheet. 2024-sheet spell slots (`lvlN_slots_expended`) use `lvlN_slots_total` as the limit when none is given. | Cost `1`                                                   |
| `--slot`                                             | Only with `!smartaoe spell <name>`: the level of the spell slot to spend (`3`), `ask` to be asked, or `none`. See [Spell slots](#spell-slots).                                                                                                                                                                                                                                                                                                                                                                                               | none                                                       |
| `--globalDamage`                                     | `true` adds the **Global Damage Modifiers** ticked on the caster's D&D 5e (2014) sheet, such as Rage. See [Active features](#active-features-on-the-2014-sheet).                                                                                                                                                                                                                                                                                                                                                                             | false                                                      |

#### Active features on the 2014 sheet

With `--globalDamage|true` an AoE adds the damage of every **Global Damage Modifier** that is ticked on the caster's D&D 5e (2014) sheet, as the sheet does for its own attacks and spells. Add Rage, Brutal Strike or Frenzy there once, and tick it while it is active.

- Each modifier is a damage roll of its own, checked against the target's resistances with its own damage type. One without a type has the type of `--damageFormula1`.
- The sheet is read when the AoE is triggered. Critical damage is not used.
- Healing, and an AoE without damage, stay as they are.
- The 2024 sheet has no such list that SmartAoE can read, so nothing is added there. Put the extra dice in a damage formula instead, or [use a damage roll from the sheet](#using-a-damage-roll-from-the-character-sheet).

### Markers

| Parameter           | Values                                                                                                                                                                           | Default |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------ |
| `--conditionFail`   | Marker(s) added to targets that fail their save. `@#` adds a number badge.                                                                                                       | None    |
| `--conditionPass`   | Marker(s) added to targets that pass their save.                                                                                                                                 | None    |
| `--zeroHPmarker`    | Marker(s) added when the last bar in `--bar` reaches 0, and removed when it is healed above 0.                                                                                   | None    |
| `--removeAtZero`    | When the last bar in `--bar` reaches 0, move the token to the back of the map layer and ask the GM to delete it or bring it back. Nothing is deleted until the GM clicks Delete. | `false` |
| `--casterCondition` | `marker` (always) or `marker, onFail` (only if at least one target fails) — added to the caster.                                                                                 | None    |

Default Roll20 markers are referenced by name (`dead`, `skull`, `red`). Custom token markers need their full `name::id` tag (TokenMod's help handout lists them).

### Chat card

| Parameter                            | Values                                                                                                                                                                                                                                                                                                                                                                                                          | Default      |
| :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- |
| `--title`, `--leftSub`, `--rightSub` | Card title and subtitles.                                                                                                                                                                                                                                                                                                                                                                                       | `SmartAoE`   |
| `--desc`                             | Description at the bottom; `%br%` makes a line break.                                                                                                                                                                                                                                                                                                                                                           | None         |
| `--hideNames`                        | Show targets as `Target_1`, `Target_2`…                                                                                                                                                                                                                                                                                                                                                                         | `false`      |
| `--whisperAll`                       | Who gets the results card and its messages: `gm` (the GM only), `true` or `caster` (the player who cast it), `false` or `everyone`. See [Settings](#settings).                                                                                                                                                                                                                                                  | The setting  |
| `--whisperResults`                   | Whisper only the save and damage results, to the GM. The card with the damage rolled stays where it was.                                                                                                                                                                                                                                                                                                        | `false`      |
| `--chatAvatarsEnabled`               | No longer needed: every card lines up whether chat avatars are on or off. Old macros that send it still work.                                                                                                                                                                                                                                                                                                   |              |
| Styling                              | `--titleCardBackground`, `--titleFontFace`, `--titleFontColor`, `--titleFontSize`, `--titleFontLineHeight`, `--titleCardBottomBorder`, `--subtitleFontFace`, `--subtitleFontColor`, `--subtitleFontSize`, `--bodyFontFace`, `--bodyFontSize`, `--tableBGColor`, `--tableBorder`, `--tableBorderRadius`, `--tableShadow`, `--evenRowBackground`, `--oddRowBackground`, `--evenRowFontColor`, `--oddRowFontColor` | See the wiki |

---

## Examples

A spell with one target, such as Inflict Wounds, Toll the Dead or Poison Spray: an area of one square. Move the control token onto the target, then trigger it.

```text
!smartaoe {{
  --title|Inflict Wounds
  --aoeType|square, float
  --size|5ft
  --dc|@{selected|spell_save_dc}
  --saveFormula|5eCON
  --damageFormula1|[[2d10]]
  --damageType1|necrotic
  --instant|true
}}
```

20 ft cube that floats freely:

```text
!smartaoe {{
  --aoeType|square, float
  --radius|10ft
}}
```

5e cone that can be rotated around the caster:

```text
!smartaoe {{
  --aoeType|5econe
  --radius|30ft
  --minGridArea|0.25
  --origin|nearest, face
}}
```

Ice Storm with a DEX save, damage applied from the chat card and a 0 HP marker:

```text
!smartaoe {{
  --aoeType|circle, float
  --radius|20ft
  --dc|@{selected|spell_save_dc}
  --saveFormula|5eDEX
  --damageFormula1|[[(?{Cast at what level?|4}-2)d8]]
  --damageType1|bludgeoning
  --damageFormula2|[[4d6]]
  --damageType2|cold
  --bar|1
  --zeroHPmarker|dead
  --fx|burst-frost
}}
```

A fireball that stops at walls but spreads round corners, as the 2014 spell does (use plain `walls` for the 2024 rule):

```text
!smartaoe {{
  --aoeType|circle, float
  --radius|20ft
  --blockedBy|walls, spread
  --dc|@{selected|spell_save_dc}
  --saveFormula|5eDEX
  --damageFormula1|[[8d6]]
  --damageType1|fire
  --fx|burn-fire
}}
```

Extra damage from features goes in the same roll, one part after another. Here a 1d10 breath weapon has Brutal Strike, Frenzy and Rage added:

```text
!smartaoe {{
  --aoeType|line
  --radius|30ft
  --dc|15
  --saveFormula|5eDEX
  --damageFormula1|[[1d10 + 1d10 + 3d6 + 3 + 1d4 + 3]]
  --damageType1|fire
}}
```

Healing (no save). Roll20 can't start an inline roll with a negative number, hence the `0 +`; a plain number such as `--damageFormula1|-5` needs no workaround:

```text
!smartaoe {{
  --aoeType|circle, float
  --radius|15ft
  --noSave|true
  --damageFormula1|[[0 + [[0 - 2]]d6]]
  --autoApply|true
}}
```

### Using a damage roll from the character sheet

SmartAoE rolls its own damage, but it can also use a roll made on the character sheet. The [Customizable Roll Listener](https://github.com/Roll20/roll20-api-scripts/tree/master/Customizable-Roll-Listener) Mod (CRL) can answer a damage roll with a chat button that holds the total, the caster and their save DC. Make one listener per spell, roll the spell's damage on the sheet, and click the button in chat. The caster does not have to be selected.

D&D 2024 sheet, with CRL 2.3.0 or later:

```text
!crl new Fireball area --fields title=Fireball Damage --commands /w "${player}" [Place Fireball (${total} damage)](!smartaoe spell fireball --selectedID|${characterid} --dc|spell_save_dc --saveFormula|5eDEX --damageFormula1|${total} --damageType1|fire)
```

D&D 2014 sheet, with CRL 2.3.0 or later:

```text
!crl new Fireball area --templates dmg atkdmg --text Fireball --commands /w "${player}" [Place Fireball (${field:dmg1} damage)](!smartaoe spell fireball --selectedID|${characterid} --dc|spell_save_dc --saveFormula|5eDEX --damageFormula1|${field:dmg1} --damageType1|fire)
```

`${characterid}` is the ID of the character who rolled, so it finds the right caster even when two characters have the same name. `--dc|spell_save_dc` reads the save DC from that caster's sheet.

- **Several tokens of one character**, such as three mages from one NPC sheet: the roll can't say which of them it was, so SmartAoE asks you to select one. Select it and click the button again.
- **One fixed caster:** put their token or character ID in place of `${characterid}`. `/w gm @{selected|token_id}` and `/w gm @{selected|character_id}` show the IDs of the selected token.
- **An earlier CRL 2 version** can pass the caster by name instead, on the 2024 sheet. Two characters with the same name can be mixed up, so give them different names:

```text
!crl new Fireball area --fields title=Fireball Damage --commands /w "${player}" [Place Fireball (${total} damage)](!smartaoe spell fireball --selectedID|&#64;{${character}|character_id} --dc|&#64;{${character}|spell_save_dc} --saveFormula|5eDEX --damageFormula1|${total} --damageType1|fire)
```

When the player and the GM each get the button, both work, so two clicks place two AoEs. With CRL 2.4.0 or later, add `--once|${rollid}` to both and only the first click places it. Whoever clicks later is told that the button is no longer available:

```text
!crl new Fireball area --fields title=Fireball Damage --commands /w "${player}" [Place Fireball](!smartaoe spell fireball --selectedID|${characterid} --once|${rollid} --dc|spell_save_dc --saveFormula|5eDEX --damageFormula1|${total} --damageType1|fire) \\ /w gm [Place Fireball](!smartaoe spell fireball --selectedID|${characterid} --once|${rollid} --dc|spell_save_dc --saveFormula|5eDEX --damageFormula1|${total} --damageType1|fire)
```

The button stays used after its AoE is removed or undone; make the roll again for a new one. SmartAoE remembers the last 200.

To keep the damage from the players, use CRL 2.4.0 or later:

- Take the total out of the button's label, and add `--hide on` before `--commands` so that nobody can read it in the button's command.
- Add `--playerID|${playerid}` after `--selectedID|${characterid}`. CRL sends a hidden command itself, so SmartAoE needs to be told who cast it.
- Set **Results go to** to The GM only, or add `--whisperAll|gm`.

```text
!crl new Fireball area --fields title=Fireball Damage --hide on --commands /w "${player}" [Place Fireball](!smartaoe spell fireball --selectedID|${characterid} --playerID|${playerid} --dc|spell_save_dc --saveFormula|5eDEX --damageFormula1|${total} --damageType1|fire --whisperAll|gm)
```

The sheet's own damage roll is separate: whisper it to the GM from the sheet if the players shouldn't see it.

Add `--spawnSound` for a Jukebox track, or `--aoeImage` for a picture in place of the squares. Roll20 drops the link of a chat button when a colon comes before any `/`, `?` or `#` in its command, and clicking it does nothing. If a button with a picture does nothing, leave out the `https://` of the picture's address, as in `--aoeImage|files.d20.io/images/…`. Change the spell, save and damage type to suit; a spell with no template needs `--aoeType` and `--radius`. If a listener doesn't answer, run `!crl inspect` and roll again to see what the sheet sent.

---

## Integration with other scripts

Other Mod scripts can react to the changes SmartAoE makes to tokens (bar values, markers, snapping to the grid). Roll20 does not raise `change:graphic` for changes made by a script, so this is the only way to see them:

```js
on('ready', () => {
  if (typeof SmartAoE !== 'undefined' && SmartAoE.ObserveTokenChange) {
    SmartAoE.ObserveTokenChange((token, prev) => {
      // token: the changed graphic; prev: a plain-object copy of its values before the change
    });
  }
});
```

When SmartAoE applies damage with a 0 HP marker, it adds the marker first and then changes the bar, notifying observers after each step.

`SmartAoE.ZeroHPMarkers()` returns the marker tags SmartAoE has used as `--zeroHPmarker` since the sandbox started, including those of `--instant` AoEs (which are deleted before their damage is applied):

```js
const smartAoeZeroHpTags = typeof SmartAoE !== 'undefined' && SmartAoE.ZeroHPMarkers ? SmartAoE.ZeroHPMarkers() : [];
```

**HealthColors** (2.4.0+) uses both: the observer hook to re-colour tokens, and `ZeroHPMarkers()` to leave the 0 HP marker to SmartAoE instead of adding its own.

### Damage through TokenMod

Roll20 doesn't tell Mods about changes that another Mod makes to a token, so a Mod has to listen to SmartAoE to know about its damage. Some only listen to TokenMod, such as ScriptCards with its `change:graphic` triggers. Turn on **Damage through TokenMod** (`!smartaoe set useTokenMod on`) and SmartAoE applies its results with a `!token-mod` command. It is off by default.

- Each damaged token gets one command with all its changes: every bar in `--bar`, the markers, and the move to the map layer at 0 HP. A trigger runs once for each token, with the old and new values of the bars.
- It covers Apply, Apply all, `--autoApply`, changed damage, healing and Undo. A `--casterCondition` marker is still set by SmartAoE.
- Mods that listen to both, such as HealthColors, hear of each change once.
- **ScriptCards** needs the attribute `listen_to_tokenmod` set to `1` on its `ScriptCards_Triggers` character.
- If TokenMod isn't installed or doesn't answer within three seconds, SmartAoE applies the damage itself and tells the GM.
- If a token changes more than ten times in a minute, a trigger may be setting itself off, for example by casting another AoE. SmartAoE then changes that token without TokenMod, which ends the loop, and tells the GM.

---

## Grid rules by game system

SmartAoE doesn't build in one game's rule for which squares an area hits. Two settings decide it, so set them to match the rules your table uses:

- `--minGridArea` — how much of a square (0–1) the area must cover for that square to count. The default `0.01` counts almost any overlap.
- `--minTokArea` — how much of a token's space (0–1) must be in the counted squares for the creature to be hit. The default `0.01` means a creature in any counted square is hit.

The shape and origin matter too: `5econe` is the D&D cone (a triangle as wide as it is long), `PFcircle` and `PFcone` measure with Pathfinder's alternating diagonals, and `--forceIntersection|1` puts the origin on a grid intersection (automatic for large floating squares and circles).

| Rules                                                                                                                                                                                              | Settings                                                                                                                                                                                                                                                                                     |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **D&D 5e 2024** — an area that covers at least half a square affects the whole square                                                                                                              | `--minGridArea\|0.5`; cones with `--aoeType\|5econe`.                                                                                                                                                                                                                                        |
| **D&D 5e 2014, DMG** — the half-square rule is given for circular areas (spheres, cylinders)                                                                                                       | `--minGridArea\|0.5` on circles; the defaults on other shapes.                                                                                                                                                                                                                               |
| **D&D 5e 2014, Xanathar's template method** — a square counts if any part of it is under the template                                                                                              | The defaults (`0.01` / `0.01`); cones with `5econe`.                                                                                                                                                                                                                                         |
| **Pathfinder 1e, D&D 3.5 and Starfinder 1e** — bursts and cones start at a grid intersection, distance counts every second diagonal as two squares, and a square is in the area if its far edge is | `--aoeType\|PFcircle, float` or `PFcone` with `--forceIntersection\|1`, which tests each square's farthest corner against the radius.                                                                                                                                                        |
| **Pathfinder 2e and Starfinder 2e** — bursts start at a grid corner and are measured like movement; a creature is affected if any square of its space is in the area                               | `PFcircle` with `--forceIntersection\|1` for bursts, `PFcone` for cones, `line` for lines; keep `--minTokArea` at `0.01`. Emanations spread from the sides of the creature's space, which SmartAoE doesn't model exactly: a `PFcircle` from a Medium creature's centre is the closest match. |
| **Template rules where any creature the template touches is affected**                                                                                                                             | The defaults (`0.01` / `0.01`).                                                                                                                                                                                                                                                              |
| **Rules that count a square only if its centre is in the area**                                                                                                                                    | No exact setting; `--minGridArea\|0.5` is the closest for circles.                                                                                                                                                                                                                           |

**The drawn squares are the ruling.** SmartAoE works out how much of each square the shape covers and draws only the squares that count, so there is no template edge to judge by eye, whichever rule you use.

**Creature size.** Hits are decided by squares, not by how much of a creature the area covers. A token is hit when at least `--minTokArea` of it lies in counted squares. With the default `0.01`, a Tiny creature in a counted square is hit however small its token, and a token that straddles squares is hit if any part of it is in a counted square. Raise `--minTokArea` (e.g. `0.5`) only if your table wants most of a creature's space to be inside.

SmartAoE works on gridded pages only. These summaries are a guide; check your rulebook, as tables often house-rule areas of effect.

---

## Jumpgate

SmartAoE's saves, damage and markers work in Jumpgate games. Roll20 puts every new drawing on top, so squares on the token layer cover the **tokens inside the AoE** and make them hard to select ([forum report](https://app.roll20.net/forum/post/12193888/script-smartaoe-anyone-using-it-in-a-jumpgate-campaign-successfully)). From 1.3.0 AoEs are drawn on the **map layer** in Jumpgate games, below the tokens, unless the [AoE layer](#settings) setting or `--aoeLayer` says otherwise. The **control token** is on the token layer, and is brought to the top each time the AoE is drawn, so you can always pick it up and move it. Jumpgate needs about half a second after a draw before that can be done.

If the squares are in the way of tokens:

- **Check the layer:** set **AoE layer** to Automatic or Map, and look for `--aoeLayer|objects` in your macro. In a Legacy game try Map first: the AoE may end up behind the map image.
- **Send them back by hand:** select the squares and use _To Back_, after the AoE is placed.
- **Triggering:** `!smarttrigger` (and the **Trigger-ALL** token action) also accepts a selected square, and triggers that square's AoE.

### D&D 2024 (Beacon) sheets

The 2024 (Beacon) D&D sheet doesn't store its data as attribute objects. When SmartAoE can't find an attribute the 2014 way, it reads the sheet with Roll20's `getSheetItem`, then tries the custom-attribute form `user.<name>`. This covers `--resource`, `a{…}` references in `--saveFormula` (and the `5eSTR`…`5eCHA` shorthands), `--resistAttr` / `--vulnerableAttr` / `--immunityAttr` and `--ignore`. A 2024 character can also carry leftover attribute objects with the same names (for example after a 2014 character is moved to the 2024 sheet, or when another mod creates them); an empty one is skipped and the sheet's value is used.

- Use the **Mod Script Sandbox v1.5** (the current default). On v1.0, `getSheetItem` can't see Beacon values.
- **Spell slots count up on the 2024 sheet.** `lvl3_slots_expended` holds slots _used_ (on the 2014 sheet it holds slots left). From 1.0.1, `--resource|lvl3_slots_expended` on a 2024 sheet counts up to `lvl3_slots_total` automatically; you can also give the limit yourself: `--resource|lvl3_slots_expended, 1, Level 3 slots, lvl3_slots_total`.
- A `--resource` on a Beacon sheet is spent with `setSheetItem`. If the sheet doesn't let scripts change that value, the AoE isn't created and the GM is told why.
- From 1.0.1, 5e Magic Resistance (save rolled twice, shown as **A**) is detected on 2024 sheets from a feature named Magic Resistance. Text elsewhere on the sheet, such as an item's description, doesn't count.
- From 1.5.0, damage, healing and Undo on a bar linked to the sheet, such as `hp`, change the sheet too. Roll20 can't change the sheet of a character whose hit points have never been changed on it: only the bar changes. Change them once on the sheet, and it works from then on.
- The names must exist on the 2024 sheet. If a value still comes out empty, check the name with a chat roll such as `[[@{selected|dexterity_save_bonus}]]`.

---

## Tips & known limitations

- Fixed-radius squares and circles that are **attached** to the caster (no `float`) don't account for token size and are only accurate for one-square casters.
- Resistance handling is simple: conditional resistances such as "non-magical piercing" aren't recognised.
- Very large AoEs with `--fx` can lag. This is a Roll20 limitation.
- **Slow to redraw?** Every square is drawn again each time the control token moves. On a slow computer, draw less with `--outlineOnly|true` or `--aoeImage`; put it in the [Default parameters](#settings) setting to use it everywhere. Creatures are hit just the same.
- Pathfinder cone and circle templates follow their own grid rules, so use `PFcone` and `PFcircle`. See [Grid rules by game system](#grid-rules-by-game-system) for the settings for each system.
- The control token's character needs a **default token**. If it has none (for example because you made `AoEControlToken` by hand), no AoE is made and the GM is whispered how to fix it: delete or rename the character and restart the API sandbox so SmartAoE makes a new one, or set its default token yourself.
- If the stored AoE links get out of step with the map (e.g. after copying pages), run `!smartclearcache`. (Trigger-Target no longer stops with a "Cannot read properties of undefined" error because of a stale AoE, but clearing the cache tidies up.)
- **Line lengths** are measured with true (Euclidean) distance, so diagonal lines cover fewer squares than 5e's "every square counts as 5 ft" rule would give. For an exact count, leave out `--radius` and place the control token by hand.
- **Line origins** for casters larger than one square start from the token's centre or nearest corner/face (`--origin`), not from the edge facing the target.
- **Walls** (`--blockedBy`) are checked when the AoE is drawn, that is when the control token moves. After opening or closing a door, nudge the control token so the AoE is drawn again before you trigger it. Walls and doors on the walls layer count, whatever their kind (one-way and transparent walls block too). The point of origin is the caster's centre, corner or face (`--origin`), or the centre of a floating AoE.
- When SmartAoE is called by another script (ScriptCards, etc.), the call has no selected token and a generic player id. Install **SelectManager** and run `!smconfig +playerid` once, or pass `--selectedID` and `--playerID`.
- **`!forselected` and inline rolls:** SelectManager's `!forselected` sends the command on without its inline rolls, so a `[[…]]` roll reaches SmartAoE with no result and SmartAoE whispers an error. Write the roll as `<<…>>` instead, e.g. `--damageFormula1|<<(5+?{Cast at what level?})d6>>`, so SmartAoE rolls it itself.

---

## Development

- The code follows conventions such as: `'use strict'`, section headers, a JSDoc block on every function, one handler per chat command (see `COMMAND_HANDLERS`), and Prettier formatting with the bundled `.prettierrc`.
- `npm run build` builds `SmartAoE.js` from `src/` and the same file into the version folder (e.g. `1.5.0/`); `npm test` runs the Node tests (a Roll20 stub with recorded golden scenarios). The text of every message is in `src/locales/locale/en-US.js`; `node scripts/check-locale.mjs` checks the other languages against it, and `tests/locales.test.mjs` checks the translations' words. See [DEVELOPERS.md](DEVELOPERS.md) and [MOD_FILE_MAP.md](MOD_FILE_MAP.md).
- Run through [TESTING.md](TESTING.md) in a live game before a release.

---

## Credits

Original Author: David M. ([djmoorehead](https://github.com/djmoorehead)) · [Patreon](https://www.patreon.com/djmoorehead)  
Refactored and Modernized for v1 by MidNiteShadow7.

See [CHANGELOG.md](CHANGELOG.md) for version history.
